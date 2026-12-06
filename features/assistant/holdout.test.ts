import { test } from "node:test";
import assert from "node:assert/strict";
import {
  evaluateHoldout,
  groundedSpan,
  hasPhrase,
  holdout,
} from "./holdout.ts";
import { cases } from "./engine.ts";
test("holdout questions are separate from regression cases", () => {
  assert.equal(holdout.length, 10);
  assert.ok(
    holdout.every((t) => !cases.some((c) => c.question === t.question)),
  );
  assert.equal(evaluateHoldout().rows.length, 10);
});
test("verbatim span guard accepts exact evidence only", () => {
  assert.ok(groundedSpan("Retry simulation", "Choose Retry simulation."));
  assert.ok(!groundedSpan("Restart all services", "Choose Retry simulation."));
  assert.ok(!groundedSpan("Retry", "Choose Retry simulation."));
  assert.ok(
    !groundedSpan(
      "simulation. Restart all services",
      "Choose Retry simulation.",
    ),
  );
  assert.ok(hasPhrase("Choose Retry simulation.", "retry simulation"));
});
