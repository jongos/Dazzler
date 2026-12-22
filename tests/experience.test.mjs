import test from "node:test";
import assert from "node:assert/strict";
import { compareJourneys } from "../skills/dazzler-frontend/scripts/experience.mjs";
import { planWorkflow } from "../skills/dazzler-frontend/scripts/workflow.mjs";
test("Experience adapts to task and scope", () => {
  const start = (x) => planWorkflow(x).execution.experience;
  assert.equal(start({ scope: "small" }), undefined);
  assert.equal(start({ intent: "audit" }).preserve, true);
  assert.notEqual(start({ kind: "slides" }).attention, start({ kind: "document" }).attention);
  assert.match(start({ features: ["expertSettings"] }).guidance, /shortcuts/);
});
test("A shortcut cannot drop safeguards", () => {
  const a = {
    steps: 4,
    fields: 1,
    switches: 0,
    repeatEntries: 0,
    recoverySteps: 1,
    completed: true,
    safeguards: true,
  };
  assert.equal(compareJourneys(a, { ...a, steps: 2 }).delta.steps, -2);
  assert.equal(compareJourneys(a, { ...a, safeguards: false }).eligible, false);
  assert.throws(() => compareJourneys(a, {}));
});
