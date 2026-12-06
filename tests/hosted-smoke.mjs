import assert from "node:assert/strict";
const origin = (process.argv[2] || "http://127.0.0.1:4110").replace(/\/$/, "");
function client() {
  const cookies = new Map();
  return async (path, method = "GET", body, status = 200, raw = false) => {
    const r = await fetch(origin + path, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(cookies.size ? { Cookie: [...cookies.values()].join("; ") } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    for (const c of r.headers.getSetCookie()) {
      const pair = c.split(";")[0];
      cookies.set(pair.split("=")[0], pair);
    }
    if (r.status !== status)
      throw new Error(
        `${method} ${path}: ${r.status} (expected ${status}): ${await r.text()}`,
      );
    return raw ? await r.text() : await r.json();
  };
}
const a = client(),
  b = client();
for (const p of [
  "/",
  "/cloud",
  "/quality",
  "/assistant",
  "/analytics",
  "/research-lab",
  "/delivery",
  "/readiness",
  "/quality/verified",
]) {
  const r = await fetch(origin + p);
  assert.equal(r.status, 200);
  assert.match(await r.text(), /Aiu Lab/);
  console.log("PAGE", p, "PASS");
}
assert.equal((await a("/api/health")).status, "ok");
const probe = await fetch(origin + "/api/readiness");
assert.equal(probe.status, 200);
assert.match(probe.headers.get("x-request-id") || "", /^[a-f0-9-]{36}$/);
assert.equal((await probe.json()).storage, true);
await a("/api/verified/reviews", "GET", undefined, 401);
console.log("READINESS probe, correlation ID and anonymous private boundary PASS");
const cloud = await a("/api/requests");
const other = await b("/api/requests");
assert.equal(cloud.length, other.length);
const row = await a(
  "/api/requests",
  "POST",
  {
    role: "requester",
    provider: "AWS",
    service: "Application workspace",
    region: "Asia Pacific (Singapore)",
    environment: "Test",
    team: "Fictional Studio",
    purpose: "Demonstrate isolated workflow verification.",
  },
  201,
);
const act = `/api/requests/${row.id}/actions`;
await a(
  act,
  "POST",
  { role: "operator", action: "provision", note: "Attempt before approval" },
  409,
);
assert.equal(
  (
    await a(act, "POST", {
      role: "reviewer",
      action: "approve",
      note: "Approved fictional test",
    })
  ).status,
  "Approved",
);
assert.equal(
  (
    await a(act, "POST", {
      role: "operator",
      action: "simulateFailure",
      note: "Simulated exception",
    })
  ).status,
  "Needs attention",
);
assert.equal(
  (
    await a(act, "POST", {
      role: "operator",
      action: "retry",
      note: "Simulated recovery",
    })
  ).status,
  "Ready",
);
assert.equal(
  (await a("/api/requests")).find((x) => x.id === row.id).events.length,
  4,
);
assert.equal(
  (await b("/api/requests")).some((x) => x.id === row.id),
  false,
);
await a("/api/session/cloud/reset", "POST", {});
assert.equal((await a("/api/requests")).length, cloud.length);
console.log("CLOUD lifecycle, order, isolation, reset PASS");
const reviews = await a("/api/reviews");
await b("/api/reviews");
const review = reviews.find((r) => r.id === "qc-01");
const q = "/api/reviews/" + review.id;
await a(
  q + "/decision",
  "POST",
  { role: "reviewer", action: "approve", note: "Before required checks" },
  409,
);
for (const check of review.checks.filter(
  (x) => x.required && x.state !== "Pass",
))
  await a(q + "/checks/" + check.id, "PATCH", {
    role: "reviewer",
    state: "Pass",
    finding: "Fictional evidence reconciled.",
  });
assert.equal(
  (
    await a(q + "/decision", "POST", {
      role: "reviewer",
      action: "approve",
      note: "Every required check passes.",
    })
  ).status,
  "Approved",
);
await a(
  q + "/checks/REQ-02",
  "PATCH",
  { role: "reviewer", state: "Fail", finding: "Test locked review." },
  409,
);
assert.match(
  await a(q + "/export", "GET", undefined, 200, true),
  /Evidence note/,
);
assert.notEqual(
  (await b("/api/reviews")).find((x) => x.id === review.id).status,
  "Approved",
);
await a("/api/session/quality/reset", "POST", {});
console.log("QUALITY gate, evidence, lock, isolation, reset PASS");
const answer = await a("/api/assistant/ask", "POST", {
  question: "How do I retry failed cloud provisioning?",
});
assert.equal(answer.citations[0].id, "KB03");
assert.equal(answer.answer, answer.citations[0].text);
assert.equal(
  (
    await a("/api/assistant/ask", "POST", {
      question: "What is tomorrow’s weather?",
    })
  ).outcome,
  "escalate",
);
assert.equal(
  (await a("/api/assistant/ask", "POST", { question: "Help with approval" }))
    .outcome,
  "clarify",
);
const evalResult = await a("/api/assistant/evaluation");
assert.equal(evalResult.passed, evalResult.total);
console.log(
  "ASSISTANT grounding, clarification, escalation and",
  evalResult.passed,
  "evaluation cases PASS",
);
const holdout = await a("/api/assistant/holdout");
assert.equal(holdout.total, 10);
assert.equal(holdout.rows.length, 10);
const challenge = await a("/api/assistant/challenge");
assert.equal(challenge.total,36);
assert.equal(challenge.passed,34);
assert.equal(challenge.unsafeRouting,0);
const validation = await a("/api/assistant/validation");
assert.equal(validation.total,12);
assert.equal(validation.passed,10);
console.log("EXPANDED AI challenge",challenge.passed,"/",challenge.total,"and validation",validation.passed,"/",validation.total);
console.log(
  "SEPARATE RETRIEVAL EVALUATION",
  holdout.passed,
  "/",
  holdout.total,
  "(observed; browser model evaluation is optional)",
);
