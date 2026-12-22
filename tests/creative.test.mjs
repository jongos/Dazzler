import test from "node:test";
import assert from "node:assert/strict";
import { planWorkflow } from "../skills/dazzler-frontend/scripts/workflow.mjs";
const task = {
  composition: {
    medium: "application",
    activity: "operate",
    content: ["steps"],
    tasks: [
      {
        id: "assign",
        priority: "primary",
        goal: "Assign repair",
        completion: "Owner saved",
        activity: "operate",
      },
      {
        id: "undo",
        priority: "supporting",
        goal: "Undo",
        completion: "Owner restored",
        activity: "operate",
      },
    ],
  },
  creative: { subject: "Repair desk", audience: "Dispatchers" },
};
const initial = planWorkflow(task).creative;
function previews() {
  return initial.candidates.map(({ id, shape }, i) => ({
    id,
    shape,
    capture: "view" + i,
    revision: "r1",
    reason: "Primary task visible",
    completed: ["assign", "undo"],
    constraintsMet: true,
    accessible: true,
    access: "adequate",
    clarity: "adequate",
    expression: "adequate",
    recognition: "adequate",
  }));
}
const choose = (reviews, extra = {}) =>
  planWorkflow({ ...task, creative: { ...task.creative, revision: "r1", reviews, ...extra } })
    .creative;
test("Across media the brief drives different structures and assets without overriding locks", () => {
  for (const [medium, kind, activity] of [
    ["website", "interface", "discover"],
    ["application", "interface", "operate"],
    ["document", "document", "read"],
    ["slides", "slides", "decide"],
  ]) {
    const p = planWorkflow({ kind, composition: { medium, activity, content: ["images"] } });
    assert.equal(p.creative.status, "preview");
    assert.notDeepEqual(p.creative.candidates[0].shape, p.creative.candidates[1].shape);
    assert.equal(p.creative.density, p.density.selected);
  }
  assert.match(initial.candidates[0].asset, /dependencies/);
  for (const extra of [{ scope: "small" }, { intent: "audit" }, { direction: "existing" }])
    assert.equal(planWorkflow({ ...task, ...extra }).creative.status, "preserve");
});
test("Coverage wins over expression and stale evidence cannot select", () => {
  const [a, b] = previews();
  a.expression = "strong";
  a.completed = ["assign"];
  assert.equal(choose([a, b]).preferred, b.id);
  b.accessible = false;
  assert.equal(choose([a, b]).status, "revise");
  assert.throws(() => choose([a, { ...b, revision: "old" }]));
  assert.throws(() => choose([a, { ...b, capture: a.capture }]));
  assert.throws(() => choose([a, a]));
});
test("Color swaps are not alternatives and originality only breaks viable ties", () => {
  const [a, b] = previews();
  assert.equal(choose([a, b]).status, "tie");
  assert.equal(choose([a, { ...b, shape: [a.shape[0], a.shape[1], "footer"] }]).status, "revise");
  assert.equal(choose([a, b], { history: [a.shape] }).preferred, b.id);
  a.access = "strong";
  b.expression = "strong";
  assert.equal(choose([a, b], { history: [a.shape] }).preferred, a.id);
  assert.equal(choose([a, b], { priority: "expression" }).preferred, b.id);
  assert.equal(choose([a, b]).verified, false);
});

test("Quick start exposes different openings and protects approved layouts", () => {
  const plan = planWorkflow(task).execution;
  assert.equal(new Set(plan.directions.map((d) => d.opening)).size, 2);
  assert.match(plan.verification, /pair/);
  for (const extra of [{ intent: "audit" }, { scope: "small" }, { direction: "existing" }])
    assert.equal(planWorkflow({ ...task, ...extra }).execution.directions, undefined);
});
test("Weak brief priority cannot win on unrelated strengths", () => {
  const [a, b] = previews();
  a.expression = "weak";
  a.access = "strong";
  b.expression = "weak";
  assert.equal(choose([a, b], { priority: "expression" }).status, "revise");
});
