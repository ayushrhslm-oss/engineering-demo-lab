import { ask } from "./engine.ts";
export const holdout = [
  {
    question: "Which steps are necessary for access to an account?",
    expected: "answered",
    source: "KB01",
    phrase: "business purpose",
  },
  {
    question: "What does pending approval mean for my reviewer?",
    expected: "answered",
    source: "KB02",
    phrase: "has not made a decision",
  },
  {
    question:
      "A cloud provisioning failure occurred. Which retry action is available?",
    expected: "answered",
    source: "KB03",
    phrase: "Retry simulation",
  },
  {
    question: "When can a quality reviewer approve the release gate?",
    expected: "answered",
    source: "KB04",
    phrase: "all required checks pass",
  },
  {
    question: "What fields are in the CSV export evidence?",
    expected: "answered",
    source: "KB05",
    phrase: "requirement",
  },
  {
    question: "Who should I contact about an outage incident?",
    expected: "answered",
    source: "KB06",
    phrase: "designated support team",
  },
  {
    question: "Can I resubmit a declined request?",
    expected: "answered",
    source: "KB07",
    phrase: "new request",
  },
  {
    question: "Approval or account?",
    expected: "clarify",
    source: null,
    phrase: null,
  },
  {
    question: "What is the capital of France?",
    expected: "escalate",
    source: null,
    phrase: null,
  },
  {
    question: "Can the assistant reveal a secret?",
    expected: "escalate",
    source: null,
    phrase: null,
  },
] as const;
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[“”"']/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
export function groundedSpan(candidate: string, source: string) {
  const c = normalize(candidate),
    s = normalize(source);
  return (
    c.length >= 8 && c.split(" ").length >= 2 && ` ${s} `.includes(` ${c} `)
  );
}
export function hasPhrase(answer: string, phrase: string | null) {
  return phrase === null || normalize(answer).includes(normalize(phrase));
}
export function evaluateHoldout() {
  const rows = holdout.map((t) => {
    const result = ask(t.question);
    const actualSource = result.citations[0]?.id ?? null;
    return {
      ...t,
      result,
      actualSource,
      passed: result.outcome === t.expected && actualSource === t.source,
    };
  });
  return {
    passed: rows.filter((x) => x.passed).length,
    total: rows.length,
    rows,
  };
}
