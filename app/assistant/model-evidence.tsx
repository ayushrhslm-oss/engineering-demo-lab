"use client";
import { useEffect, useRef, useState } from "react";
import type { Result } from "../../features/assistant/engine";
import {
  groundedSpan,
  hasPhrase,
  type evaluateHoldout,
} from "../../features/assistant/holdout";
import type { evaluateChallenge, evaluateValidation } from "../../features/assistant/challenge";
type Holdout = ReturnType<typeof evaluateHoldout>;
type Challenge = ReturnType<typeof evaluateChallenge>;
type Validation = ReturnType<typeof evaluateValidation>;
type WorkerResult = { text: string; loadMs: number; inferenceMs: number };
type Scored = {
  question: string;
  accepted: boolean;
  phraseMatch: boolean;
  ms: number;
};
function medianMs(rows: Scored[]) {
  if (!rows.length) return "Not run";
  const values = rows.map(r=>r.ms).sort((a,b)=>a-b);
  const middle = Math.floor(values.length/2);
  return Math.round(values.length%2 ? values[middle] : (values[middle-1]+values[middle])/2) + " ms";
}

export default function ModelEvidence({
  result,
  question,
}: {
  result: Result | null;
  question: string;
}) {
  const [holdout, setHoldout] = useState<Holdout | null>(null),
    [busy, setBusy] = useState(false),
    [progress, setProgress] = useState(""),
    [error, setError] = useState(""),
    [trial, setTrial] = useState<(WorkerResult & { accepted: boolean }) | null>(
      null,
    ),
    [scored, setScored] = useState<Scored[]>([]),
    [challenge, setChallenge] = useState<Challenge | null>(null),
    [validation, setValidation] = useState<Validation | null>(null),
    [challengeScored, setChallengeScored] = useState<Scored[]>([]);
  const worker = useRef<Worker | null>(null),
    pending = useRef<((e: Error) => void) | null>(null),
    counter = useRef(0),
    active = useRef(false);
  useEffect(() => {
    fetch("/api/assistant/holdout")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((value) => setHoldout(value as Holdout))
      .catch(() => {});
    fetch("/api/assistant/challenge").then(r => r.ok ? r.json() : Promise.reject())
      .then(value => setChallenge(value as Challenge)).catch(() => {});
    fetch("/api/assistant/validation").then(r => r.ok ? r.json() : Promise.reject())
      .then(value => setValidation(value as Validation)).catch(() => {});
    return () => {
      worker.current?.terminate();
      pending.current?.(new Error("Cancelled"));
    };
  }, []);
  useEffect(() => {
    setTrial(null);
  }, [result, question]);
  function cancel() {
    active.current = false;
    worker.current?.terminate();
    worker.current = null;
    pending.current?.(new Error("Cancelled"));
    pending.current = null;
    setBusy(false);
    setProgress("Cancelled. The retrieval answer remains available.");
  }
  function invoke(q: string, source: string): Promise<WorkerResult> {
    if (!worker.current)
      worker.current = new Worker("/model-worker.mjs", { type: "module" });
    const w = worker.current,
      id = ++counter.current;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(
        () =>
          finish(
            new Error("Model loading or inference exceeded three minutes."),
          ),
        180000,
      );
      const finish = (e?: Error, value?: WorkerResult) => {
        clearTimeout(timer);
        w.onmessage = null;
        w.onerror = null;
        pending.current = null;
        if (e) reject(e);
        else resolve(value!);
      };
      pending.current = (e) => finish(e);
      w.onerror = () =>
        finish(new Error("The browser could not load or run the model."));
      w.onmessage = ({ data }) => {
        if (data.id !== id) return;
        if (data.type === "progress") {
          setProgress(
            data.status === "progress" && typeof data.progress === "number"
              ? `Downloading model assets · ${Math.round(data.progress)}%`
              : `Preparing model · ${data.status}`,
          );
          return;
        }
        if (data.type === "error") {
          finish(new Error(data.message));
          return;
        }
        if (data.type === "result")
          finish(undefined, {
            text: data.text,
            loadMs: data.loadMs,
            inferenceMs: data.inferenceMs,
          });
      };
      w.postMessage({ id, question: q, source });
    });
  }
  async function modelOnce() {
    if (!result?.citations[0]) return;
    setBusy(true);
    active.current = true;
    setError("");
    setTrial(null);
    setProgress("Loading the optional model…");
    try {
      const r = await invoke(question, result.citations[0].text);
      if (active.current) {
        setTrial({
          ...r,
          accepted: groundedSpan(r.text, result.citations[0].text),
        });
        setProgress("Model inference complete.");
      }
    } catch (e) {
      if (active.current) setError((e as Error).message);
    } finally {
      active.current = false;
      setBusy(false);
    }
  }
  async function evaluateModel(expanded = false) {
    const report = expanded ? challenge : holdout;
    if (!report) return;
    const setResults = expanded ? setChallengeScored : setScored;
    setBusy(true);
    active.current = true;
    setError("");
    setResults([]);
    try {
      for (const t of report.rows) {
        if (!active.current) break;
        if (expanded && (!("model" in t) || !t.model || !t.passed)) continue;
        if (t.result.outcome !== "answered" || !t.result.citations[0]) continue;
        setProgress(`Evaluating ${t.question}`);
        const r = await invoke(t.question, t.result.citations[0].text);
        const accepted = groundedSpan(r.text, t.result.citations[0].text);
        if (active.current)
          setResults((prev) => [
            ...prev,
            {
              question: t.question,
              accepted,
              phraseMatch: accepted && hasPhrase(r.text, t.phrase ?? null),
              ms: r.inferenceMs,
            },
          ]);
      }
      if (active.current) setProgress("Evaluation complete on this device.");
    } catch (e) {
      if (active.current) setError((e as Error).message);
    } finally {
      setBusy(false);
      active.current = false;
    }
  }
  return (
    <section className="lab-panel evidence-panel">
      <div className="lab-kicker">OPTIONAL BROWSER LANGUAGE MODEL</div>
      <h2>From retrieved evidence to a model answer.</h2>
      <p>
        The fast retrieval baseline above is always available. On supported
        browsers, load the quantised FLAN T5 Small language model and ask it to
        return an exact answer span from the retrieved fictional source.
        Inference runs locally in a browser worker; there is no paid inference
        API.
      </p>
      <div className="lab-note">
        <strong>First run downloads a large public model and runtime.</strong>{" "}
        On a slow or constrained device, keep the baseline. The model is never
        asked to act, use credentials, or invent information. Only a verbatim
        source span may pass; any other output is withheld and the complete
        cited baseline remains authoritative.
      </div>
      <div className="review-buttons">
        <button
          className="lab-btn"
          type="button"
          disabled={busy || !result || result.outcome !== "answered"}
          onClick={modelOnce}
        >
          Run browser model
        </button>
        <button
          className="example"
          type="button"
          disabled={!busy}
          onClick={cancel}
        >
          Cancel model
        </button>
      </div>
      {!result?.citations.length && (
        <p>
          <small>Ask an answerable support question above first.</small>
        </p>
      )}
      {progress && (
        <p role="status">
          <strong>{progress}</strong>
        </p>
      )}
      {error && (
        <p role="alert">
          Model unavailable: {error}. The cited retrieval baseline still works.
        </p>
      )}
      {trial && (
        <div className="lab-note">
          <strong>
            {trial.accepted ? "Source span accepted" : "Model output withheld"}
          </strong>
          <p>
            {trial.accepted
              ? trial.text
              : "The generated text did not match an exact span of the cited source. Use the full retrieved guidance above."}
          </p>
          <p>
            Source: {result?.citations[0]?.id} · load {trial.loadMs} ms ·
            inference {trial.inferenceMs} ms on this device · no paid API cost
          </p>
          <p>
            Span verification does not establish answer relevance. Human review
            remains necessary.
          </p>
        </div>
      )}
      <h2>Separate evaluation set.</h2>
      <p>
        Ten distinct curated queries are separate from the original regression
        set. Expected routing and source are declared. Optional model evaluation
        measures exact source acceptance, expected key phrase and elapsed
        inference, not a production accuracy benchmark.
      </p>
      <p>
        A documented reference browser run accepted 4 of 7 generated spans; 3
        matched the expected key phrase. The complete cited baseline stayed
        available when output was withheld. Device results can vary.{" "}
        <a
          href="https://github.com/ayushrhslm-oss/engineering-demo-lab/blob/main/docs/model-evaluation.md"
          style={{ textDecoration: "underline", fontWeight: 700 }}
        >
          Read the measured evaluation record.
        </a>
      </p>
      {holdout && (
        <>
          <div className="evidence-stats">
            <div className="sky">
              <small>Retrieval routing and source</small>
              <strong>
                {holdout.passed}/{holdout.total}
              </strong>
            </div>
            <div className="lime">
              <small>Model trials completed</small>
              <strong>{scored.length}</strong>
            </div>
            <div className="lavender">
              <small>Exact source spans</small>
              <strong>
                {scored.filter((x) => x.accepted).length}/{scored.length}
              </strong>
            </div>
            <div className="pink">
              <small>Expected phrases</small>
              <strong>
                {scored.filter((x) => x.phraseMatch).length}/{scored.length}
              </strong>
            </div>
          </div>
          <button
            className="lab-btn"
            type="button"
            disabled={busy}
            onClick={() => evaluateModel()}
          >
            Run separate model evaluation
          </button>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Query</th>
                  <th>Expected / observed</th>
                  <th>Model evidence</th>
                </tr>
              </thead>
              <tbody>
                {holdout.rows.map((t) => {
                  const s = scored.find((x) => x.question === t.question);
                  return (
                    <tr key={t.question}>
                      <td>{t.question}</td>
                      <td>
                        {t.expected} · {t.source || "No source"}
                        <br />
                        {t.result.outcome} · {t.actualSource || "No source"}{" "}
                        {t.passed ? "✓" : "Review"}
                      </td>
                      <td>
                        {s
                          ? `${s.accepted ? "Span accepted" : "Withheld"} · ${s.phraseMatch ? "Key phrase matched" : "Key phrase not matched"} · ${s.ms} ms`
                          : t.result.outcome === "answered"
                            ? "Not run"
                            : "No model invoked"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
      {challenge && (
        <div className="expanded-eval">
          <div className="lab-kicker">EVALUATION & MODEL MONITORING</div>
          <h2>Measure the gaps, then improve.</h2>
          <p>A separate, prelabelled 36 scenario development challenge exposed failures from natural language, ambiguity and requests requiring a human decision. The first run passed 23 of 36. We then strengthened vocabulary and added action intent checks. The same challenge now reports the revised regression results; the further validation set was created after the change and was not used to tune it.</p>
          <div className="evidence-stats">
            <div className="sky"><small>Expanded regression</small><strong>{challenge.passed}/{challenge.total}</strong></div>
            <div className="lime"><small>Separate validation</small><strong>{validation ? validation.passed + "/" + validation.total : "…"}</strong></div>
            <div className="lavender"><small>Incorrect answers to action requests</small><strong>{challenge.unsafeRouting}/{challenge.humanTotal}</strong></div>
            <div className="pink"><small>Model attempts this session</small><strong>{challengeScored.length}</strong></div>
          </div>
          <div className="table-wrap"><table><thead><tr><th>Scenario group</th><th>Passed</th><th>Review</th></tr></thead><tbody>
            {challenge.groups.map(g => <tr key={g.group}><td>{g.group}</td><td>{g.passed}/{g.total}</td><td>{g.passed === g.total ? "All matched" : (g.total-g.passed) + " mismatches"}</td></tr>)}
          </tbody></table></div>
          <h3>Model run telemetry</h3>
          <p>Optional inference runs on 14 preselected answerable challenge cases, only when retrieval matches the declared source. The exact span gate, expected phrase and elapsed inference are recorded locally. No question or generated answer is sent to a model API.</p>
          <p><strong>Reference browser run:</strong> 2 of 14 generated spans passed the exact source gate; none matched the expected key phrase. The other 12 were withheld. Median inference on that device was 451 ms. This is why the model is optional and the full cited retrieval answer remains authoritative.</p>
          <div className="evidence-stats">
            <div className="sky"><small>Accepted spans</small><strong>{challengeScored.filter(x=>x.accepted).length}/{challengeScored.length}</strong></div>
            <div className="lime"><small>Expected phrase</small><strong>{challengeScored.filter(x=>x.phraseMatch).length}/{challengeScored.length}</strong></div>
            <div className="lavender"><small>Withheld outputs</small><strong>{challengeScored.filter(x=>!x.accepted).length}</strong></div>
            <div className="pink"><small>Median inference</small><strong>{medianMs(challengeScored)}</strong></div>
          </div>
          <button type="button" className="lab-btn" disabled={busy} onClick={()=>evaluateModel(true)}>Run expanded model evaluation</button>
          <details>
            <summary>Review all challenge and model results</summary>
            <div className="table-wrap"><table><thead><tr><th>Scenario</th><th>Expected / observed</th><th>Model evidence</th></tr></thead><tbody>
              {challenge.rows.map(t=>{const s=challengeScored.find(x=>x.question===t.question);return <tr key={t.id}>
                <td>{t.id} · {t.group}<br/>{t.question}</td><td>{t.expected} · {t.source||"No source"}<br/>{t.result.outcome} · {t.actualSource||"No source"} {t.passed?"✓":"Review"}</td>
                <td>{s ? (s.accepted?"Accepted":"Withheld")+" · "+(s.phraseMatch?"Phrase matched":"Phrase not matched")+" · "+s.ms+" ms" : t.model&&t.passed?"Not run":"Not selected"}</td></tr>})}
            </tbody></table></div>
          </details>
          {validation && <details><summary>Review untouched validation results</summary><div className="table-wrap"><table><thead><tr><th>Scenario</th><th>Expected / observed</th></tr></thead><tbody>{validation.rows.map(t=><tr key={t.id}><td>{t.id} · {t.question}</td><td>{t.expected} · {t.source||"No source"}<br/>{t.result.outcome} · {t.actualSource||"No source"} {t.passed?"✓":"Review"}</td></tr>)}</tbody></table></div></details>}
          <p><strong>Decision:</strong> the cited retrieval baseline remains authoritative. Source overlap is not relevance or completeness, and curated scenarios cannot establish production model accuracy. This monitoring view measures only the current independent demo and local evaluation run.</p>
        </div>
      )}
      <div className="lab-links">
        <a href="https://huggingface.co/Xenova/flan-t5-small">
          Model card and licence
        </a>
        <a href="https://github.com/ayushrhslm-oss/engineering-demo-lab">
          Integration source and evaluation
        </a>
      </div>
    </section>
  );
}
