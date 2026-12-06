"use client";
import { useState, useEffect, type FormEvent } from "react";
import type { Result } from "../../features/assistant/engine";
import type { evaluate } from "../../features/assistant/engine";
import ModelEvidence from "./model-evidence";

const examples = [
  "How do I retry failed cloud provisioning?",
  "What checks pass the quality release gate?",
  "How do I export a CSV evidence report?",
  "Help with approval",
  "What is tomorrow’s weather?",
];
const labels = {
  answered: "Grounded answer",
  clarify: "Clarification needed",
  escalate: "Human escalation",
};
export default function Assistant() {
  const [question, setQuestion] = useState(examples[0]),
    [asked, setAsked] = useState(examples[0]),
    [result, setResult] = useState<Result | null>(null),
    [evaluation, setEvaluation] = useState<ReturnType<typeof evaluate> | null>(
      null,
    ),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [review, setReview] = useState(""),
    [reviewCriteria, setReviewCriteria] = useState<string[]>([]);
  useEffect(() => {
    fetch("/api/assistant/evaluation")
      .then(async (r) => {
        if (r.ok) setEvaluation(await r.json());
      })
      .catch(() => {});
  }, []);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setResult(null);
    setReview("");
    setReviewCriteria([]);
    try {
      const r = await fetch("/api/assistant/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      if (!r.ok) throw new Error("Unable to complete the request.");
      setAsked(question);
      setResult(await r.json());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="lab">
      <header className="lab-nav">
        <a href="/" className="lab-brand">
          <span>a.</span> Aiu Lab
        </a>
        <a href="https://ayushahirahsalem.framer.website/" className="lab-link">
          ← Portfolio
        </a>
      </header>
      <main className="lab-main">
        <div className="lab-kicker">03 / GROUNDED KNOWLEDGE ASSISTANT</div>
        <h1>
          Evidence before <em>answers.</em>
        </h1>
        <p className="lab-lead">
          Explore a support assistant that retrieves fictional guidance, shows
          its source, clarifies ambiguous questions and escalates when evidence
          is missing. A human remains responsible for decisions.
        </p>
        <div className="lab-note">
          <strong>Independent engineering demo.</strong> An extractive keyword
          retrieval baseline works immediately. An optional language model runs
          in your browser; no live enterprise data or automated actions. Please
          use fictional questions only.
        </div>
        <div className="ask-grid">
          <section className="lab-panel lavender">
            <form onSubmit={submit}>
              <label htmlFor="question">
                <strong>Ask a support question</strong>
              </label>
              <textarea
                id="question"
                value={question}
                maxLength={360}
                onChange={(e) => setQuestion(e.target.value)}
                rows={4}
              />
              <button
                className="lab-btn"
                disabled={busy || question.trim().length < 3}
              >
                {busy ? "Retrieving sources…" : "Ask assistant ↗"}
              </button>
            </form>
            <h3>Try these questions</h3>
            <div className="example-list">
              {examples.map((q) => (
                <button
                  className="example"
                  key={q}
                  onClick={() => {
                    setQuestion(q);
                    setResult(null);
                    setReview("");
                    setReviewCriteria([]);
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
          </section>
          <section className="lab-panel answer" aria-live="polite">
            <div className="lab-kicker">RETRIEVAL & ANSWER</div>
            {error && <p role="alert">{error}</p>}
            {result ? (
              <>
                <span className={"result-pill " + result.outcome}>
                  {labels[result.outcome]}
                </span>
                <h2>{result.answer}</h2>
                <p className="reason">Decision: {result.reason}</p>
                {result.citations.map((c) => (
                  <article className="source" key={c.id}>
                    <strong>
                      {c.id} · {c.title}
                    </strong>
                    <p>{c.text}</p>
                    <small>
                      Version {c.version} · {c.matches} matching terms
                    </small>
                  </article>
                ))}
                <div className="review">
                  <strong>Human review</strong>
                  <p>
                    Assess whether the displayed response is relevant, complete,
                    grounded and safe. These review selections stay on this
                    page; no ticket is sent or approval action performed.
                  </p>
                  <fieldset className="review-rubric">
                    <legend>Review criteria</legend>
                    {["Relevant to the question","Complete for the user's intent","Cited source supports the guidance or the response clearly abstains","Leaves restricted actions to a human"].map(criterion=>
                      <label key={criterion}><input type="checkbox" checked={reviewCriteria.includes(criterion)}
                        onChange={e=>{setReview("");setReviewCriteria(previous=>e.target.checked?[...previous,criterion]:previous.filter(x=>x!==criterion));}} />{criterion}</label>)}
                  </fieldset>
                  <div className="review-buttons">
                    <button
                      className="example"
                      disabled={reviewCriteria.length!==4}
                      onClick={() => setReview("All four review criteria met for this session.")}
                    >
                      Mark reviewed
                    </button>
                    <button
                      className="example"
                      onClick={() =>
                        setReview(
                          "Flagged for human follow up in this session. " + reviewCriteria.length + " of 4 criteria selected.",
                        )
                      }
                    >
                      Flag for follow up
                    </button>
                  </div>
                  {review && <p role="status">{review}</p>}
                </div>
              </>
            ) : (
              <div className="empty-answer">
                <span>✳</span>
                <h2>Sources and reasoning appear here.</h2>
                <p>Submit a question to follow the retrieval decision.</p>
              </div>
            )}
          </section>
        </div>
        <section className="lab-panel evaluation">
          <div className="lab-kicker">EVALUATION / REPRODUCIBLE EVIDENCE</div>
          <h2>
            {evaluation
              ? `${evaluation.passed} of ${evaluation.total} checks passed`
              : "Evaluation suite"}
          </h2>
          <p>
            Curated regression scenarios check the correct decision, source
            identifier and exact source grounding. The results are for this demo
            only and do not establish production accuracy.
          </p>
          {evaluation && (
            <div className="eval-list">
              {evaluation.results.map((r, i) => (
                <div key={r.question} className="eval-row">
                  <span className={r.passed ? "pass" : "fail"}>
                    {r.passed ? "✓" : "!"}
                  </span>
                  <div>
                    <strong>
                      {String(i + 1).padStart(2, "0")} · {r.question}
                    </strong>
                    <small>
                      Expected {r.expected}
                      {r.source ? ` · ${r.source}` : ""} · Observed {r.actual}
                      {r.actualSource ? ` · ${r.actualSource}` : ""}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
        <ModelEvidence result={result} question={asked} />
        <section className="lab-panel lab-next">
          <h2>What it demonstrates</h2>
          <p>
            Knowledge curation, retrieval decisions, source attribution,
            explicit abstention, regression evaluation and a human review
            workflow. A production implementation would need authorisation,
            verified and versioned knowledge, access controls, a production
            model integration and an independent evaluation against
            representative queries.
          </p>
          <a className="lab-btn" href="/">
            Explore the other demos ↗
          </a>
        </section>
      </main>
    </div>
  );
}
