import assert from "node:assert/strict";
import { test } from "node:test";
import { verifiedOwnerKey, verifiedReviewer } from "./verified-policy.ts";
test("anonymous visitors cannot enter the protected workspace", async () => {
  await assert.rejects(() => verifiedOwnerKey(null), { status: 401 });
});
test("stable ownership is separated by authenticated subject", async () => {
  const a = await verifiedOwnerKey("fictional-subject-a");
  assert.match(a, /^[a-f0-9]{64}$/);
  assert.equal(a, await verifiedOwnerKey("fictional-subject-a"));
  assert.notEqual(a, await verifiedOwnerKey("fictional-subject-b"));
  assert.ok(!a.includes("fictional-subject-a"));
});
test("the verified workspace assigns its reviewer role on the server", () => {
  assert.deepEqual(verifiedReviewer({ state: "Pass" }), { state: "Pass", role: "reviewer" });
  assert.equal(verifiedReviewer({ role: "contributor" }).role, "reviewer");
});
