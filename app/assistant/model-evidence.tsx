"use client";
import { useEffect, useRef, useState } from "react";
import type { Result } from "../../features/assistant/engine";
import {
  groundedSpan,
  hasPhrase,
  type evaluateHoldout,
} from "../../features/assistant/holdout";
type Holdout = ReturnType<typeof evaluateHoldout>;
type WorkerResult = { text: string; loadMs: number; inferenceMs: number };
type Scored = {
  question: string;
  accepted: boolean;
  phraseMatch: boolean;
  ms: number;
};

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
    [scored, setScored] = useState<Scored[]>([]);
  const worker = useRef<Worker | null>(null),
    pending = useRef<((e: Error) => void) | null>(null),
    counter = useRef(0),
    active = useRef(false);
  useEffect(() => {
    fetch("/api/assistant/holdout")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((value) => setHoldout(value as Holdout))
      .catch(() => {});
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
  async function evaluateModel() {
    if (!holdout) return;
    setBusy(true);
    active.current = true;
    setError("");
    setScored([]);
    try {
      for (const t of holdout.rows) {
        if (!active.current) break;
        if (t.result.outcome !== "answered" || !t.result.citations[0]) continue;
        setProgress(`Evaluating ${t.question}`);
        const r = await invoke(t.question, t.result.citations[0].text);
        const accepted = groundedSpan(r.text, t.result.citations[0].text);
        if (active.current)
          setScored((prev) => [
            ...prev,
            {
              question: t.question,
              accepted,
              phraseMatch: accepted && hasPhrase(r.text, t.phrase),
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
            onClick={evaluateModel}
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
