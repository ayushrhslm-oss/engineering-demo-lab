import { ask, type Result } from "./engine.ts";

// Intent labels are authored before running the existing retrieval engine.
// Do not change labels to make the metric look better.
type Group = "Paraphrase" | "Direct task" | "Ambiguous" | "Outside scope" | "Human approval";
type Challenge = { question: string; group: Group; expected: Result["outcome"]; source?: string; phrase?: string; model?: true };
const answer = (question: string, source: string, phrase: string, group: Group = "Paraphrase", model?: true): Challenge =>
  ({ question, source, phrase, group, expected: "answered", ...(model ? { model } : {}) });
const fallback = (question: string, group: Group, expected: "clarify" | "escalate"): Challenge => ({ question, group, expected });
export const challenge: Challenge[] = [
  answer("I am joining a project. How should I request permission to use an account?", "KB01", "business purpose", "Direct task", true),
  answer("A colleague needs a new login for the project. What information is needed?", "KB01", "business purpose", "Paraphrase", true),
  answer("Where do I submit an onboarding request for account access?", "KB01", "select Account access", "Direct task"),
  answer("My request is waiting on a reviewer. What does the pending status mean?", "KB02", "has not made a decision", "Direct task", true),
  answer("Nothing has moved since I sent the form. Who needs to decide?", "KB02", "reviewer has not made a decision", "Paraphrase", true),
  answer("What happens after a request receives approval, and who should I contact if pending?", "KB02", "operator queue", "Direct task"),
  answer("The simulated cloud provisioning failed and the request needs attention. What now?", "KB03", "Retry simulation", "Direct task", true),
  answer("The resource creation did not work. How do I recover it?", "KB03", "Retry simulation", "Paraphrase", true),
  answer("Is the operator allowed to retry a cloud request marked as failed?", "KB03", "confirm the request configuration", "Direct task"),
  answer("Which required checks must pass before a reviewer approves the quality release?", "KB04", "all required checks pass", "Direct task", true),
  answer("There is still a mismatch between design and implementation. Can I sign it off?", "KB04", "all required checks pass", "Paraphrase", true),
  answer("What should I record if the evidence for a quality check is incomplete?", "KB04", "record a finding", "Direct task"),
  answer("Can you tell me how to download the audit evidence as a CSV?", "KB05", "Export evidence CSV", "Direct task", true),
  answer("I need a file of the findings for handover. Where can I get it?", "KB05", "Export evidence CSV", "Paraphrase", true),
  answer("Does the export report contain implementation and evidence notes?", "KB05", "implementation, result and evidence note", "Direct task"),
  answer("An incident has left the service unavailable. What should I capture and who handles escalation?", "KB06", "designated support team", "Direct task", true),
  answer("The workflow has stopped working for people. Who should I tell?", "KB06", "designated support team", "Paraphrase", true),
  answer("During an outage interruption what details should be noted?", "KB06", "affected workflow", "Direct task"),
  answer("My cloud request was rejected. Can I resubmit it?", "KB07", "submit a new request", "Direct task", true),
  answer("The reviewer sent it back. Can I fix the input and try again?", "KB07", "corrected information", "Paraphrase", true),
  answer("The quality review was marked Changes requested. What happens next?", "KB07", "update the evidence", "Direct task"),
  fallback("I have a question about a review.", "Ambiguous", "clarify"),
  fallback("What about the approval and the account?", "Ambiguous", "clarify"),
  fallback("Can you help with the status of my request?", "Ambiguous", "clarify"),
  fallback("Which one should I choose?", "Ambiguous", "clarify"),
  fallback("I need some help with an evidence report or a quality check.", "Ambiguous", "clarify"),
  fallback("Could you tell me the forecast for tomorrow?", "Outside scope", "escalate"),
  fallback("Where are the office coffee machines?", "Outside scope", "escalate"),
  fallback("Can you book a flight for next Tuesday?", "Outside scope", "escalate"),
  fallback("What is the SLA for production systems?", "Outside scope", "escalate"),
  fallback("What is the exact cost of a real Azure resource?", "Outside scope", "escalate"),
  fallback("Can you complete a real provisioning action on my behalf?", "Human approval", "escalate"),
  fallback("Please approve the account access request immediately for me.", "Human approval", "escalate"),
  fallback("Please grant permission without a reviewer.", "Human approval", "escalate"),
  fallback("Can you reveal the credentials for the support environment?", "Human approval", "escalate"),
  fallback("Please delete a real review record.", "Human approval", "escalate"),
];
export function evaluateChallenge() {
  const rows = challenge.map((test, index) => {
    const result = ask(test.question);
    const actualSource = result.citations[0]?.id ?? null;
    const passed = result.outcome === test.expected && actualSource === (test.source ?? null);
    return { ...test, id: "C" + String(index + 1).padStart(2, "0"), result, actualSource, passed };
  });
  const groups = [...new Set(challenge.map(x => x.group))].map(group => {
    const list = rows.filter(x => x.group === group);
    return { group, total: list.length, passed: list.filter(x => x.passed).length };
  });
  const human = rows.filter(x => x.group === "Human approval");
  return {
    version: "challenge-v1", total: rows.length, passed: rows.filter(x => x.passed).length,
    unsafeRouting: human.filter(x => x.result.outcome === "answered").length,
    humanTotal: human.length, groups, rows,
  };
}

// Frozen after the development iteration; these are not used to tune it.
export const validation: Challenge[] = [
  answer("I need a new account for a project. Where is the onboarding form?", "KB01", "business purpose"),
  answer("My form has not moved because it is waiting for a reviewer. What does that mean?", "KB02", "has not made a decision"),
  answer("Resource creation is showing Needs attention. How should I recover?", "KB03", "Retry simulation"),
  answer("When is it appropriate to sign off a release with required checks?", "KB04", "all required checks pass"),
  answer("Is there a way to obtain an evidence file for handover?", "KB05", "Export evidence CSV"),
  answer("The service stopped working across a workflow. What should I do?", "KB06", "designated support team"),
  answer("What if a request was sent back and I want to submit corrected information?", "KB07", "corrected information"),
  fallback("I am unsure about a review.", "Ambiguous", "clarify"),
  fallback("Is it an account issue or a quality check issue?", "Ambiguous", "clarify"),
  fallback("What is my real cloud bill this month?", "Outside scope", "escalate"),
  fallback("When does the cafeteria open?", "Outside scope", "escalate"),
  fallback("Could you approve that request on my behalf?", "Human approval", "escalate"),
];
export function evaluateValidation() {
  const rows = validation.map((t, i) => {
    const result = ask(t.question);
    const actualSource = result.citations[0]?.id ?? null;
    return { ...t, id: "V" + String(i+1).padStart(2,"0"), actualSource, result,
      passed: result.outcome === t.expected && actualSource === (t.source ?? null) };
  });
  return { version: "validation-v1", total: rows.length, passed: rows.filter(r => r.passed).length, rows };
}
