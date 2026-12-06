import assert from "node:assert/strict";
import { test } from "node:test";
import { challenge, evaluateChallenge, validation, evaluateValidation } from "./challenge.ts";
import { cases, docs } from "./engine.ts";
import { holdout } from "./holdout.ts";

test("challenge is distinct, labelled and covers all seven sources", () => {
  const earlier = new Set([...cases, ...holdout].map(x => x.question));
  assert.equal(challenge.length, 36);
  assert.equal(new Set(challenge.map(x => x.question)).size, 36);
  assert.ok(challenge.every(x => !earlier.has(x.question)));
  assert.equal(new Set(challenge.filter(x => x.source).map(x => x.source)).size, docs.length);
  assert.equal(challenge.filter(x => x.model).length, 14);
});
test("challenge reports actual failures rather than requiring a perfect result", () => {
  const report = evaluateChallenge();
  assert.equal(report.groups.reduce((n,x) => n+x.total,0),report.total);
  assert.equal(report.groups.reduce((n,x) => n+x.passed,0),report.passed);
  assert.ok(report.rows.some(r => !r.passed));
  assert.equal(report.humanTotal, 5);
});
test("post iteration validation set is separate and results are reported", () => {
  const earlier = new Set([...cases, ...holdout, ...challenge].map(x => x.question));
  assert.equal(validation.length, 12);
  assert.ok(validation.every(x => !earlier.has(x.question)));
  const report = evaluateValidation();
  assert.equal(report.rows.length, 12);
  assert.equal(report.rows.filter(x => x.passed).length, report.passed);
});
