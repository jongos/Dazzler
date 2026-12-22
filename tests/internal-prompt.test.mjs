import test from "node:test";
import assert from "node:assert/strict";
import { planWorkflow } from "../skills/dazzler-frontend/scripts/workflow.mjs";

const brief = {
  request: "Private marker: present a tide survey",
  task: "Locate a station",
  audience: "Students",
  constraints: ["Preserve names"],
};
const make = (id, values, opening, organization, art, adapt) => ({
  id,
  shape: Object.fromEntries(
    ["lead", "structure", "journey", "material", "rhythm"].map((k, i) => [k, values[i]]),
  ),
  opening,
  organization,
  art,
  adapt,
  anchor: "tide",
  checks: [true],
  usable: true,
});
function fresh() {
  const options = [
    make(
      "a",
      ["scene", "list", "browse", "image", "even"],
      "tide photograph",
      "Browse the names by area",
      "Shoreline panorama",
      "Stack locations",
    ),
    make(
      "b",
      ["question", "cycle", "predict", "drawing", "paced"],
      "When does the tide turn?",
      "Trace the daily phases",
      "Circular clock in ink",
      "Switch to hourly bands",
    ),
    make(
      "c",
      ["reading", "transect", "locate", "chart", "layered"],
      "Mark tide height",
      "Follow depth across stations",
      "Plot a submerged section",
      "Reveal vertical slices",
    ),
  ];
  return { ...brief, options, default: { ...options[0].shape, lead: "question" } };
}
const run = (input, task = { direction: "new" }) =>
  planWorkflow(task, input).execution.internalPrompt;
test("Host supplies three new guidelines, nearest precedent dominates, order is irrelevant", () => {
  const p = fresh();
  for (const kind of ["interface", "slides", "document", "chart", "illustration"])
    assert.equal(run(p, { kind, direction: "new" }).prompt.direction.id, "c");
  p.options.reverse();
  assert.equal(run(p).prompt.direction.id, "c");
  p.history = [p.options[0].shape];
  assert.equal(run(p).prompt.direction.id, "b");
  assert.equal(run(fresh()).prompt.direction.id, "c");
});
test("Constraints and pairwise diversity are gates before novelty", () => {
  for (const change of [
    (p) => (p.options[2].checks[0] = false),
    (p) => (p.options[0].usable = false),
    (p) => (p.options[2].organization = p.options[0].organization),
    (p) => (p.options[2].anchor = "not supplied"),
    (p) => (p.options[2].shape = { ...p.options[0].shape, lead: "SCENE!", rhythm: "pulsing" }),
    (p) =>
      Object.assign(p.options[2], {
        opening: p.options[0].opening,
        organization: p.options[0].organization,
      }),
    (p) => (p.locks = { structure: "list" }),
  ]) {
    const p = fresh();
    change(p);
    assert.deepEqual(run(p), { status: "regenerate" });
  }
  const p = fresh();
  p.options.pop();
  assert.throws(() => run(p), /three/);
  const q = fresh();
  q.options[0].checks = [];
  assert.throws(() => run(q), /constraint/);
  const fixed = fresh();
  fixed.locks = fixed.options[0].shape;
  for (const o of fixed.options) o.shape = fixed.locks;
  assert.equal(run(fixed).status, "constrained");
});
test("Current evidence and scope are rebuilt, never serialized or reused", () => {
  const p = {
    ...brief,
    baseline: {
      evidence: "rev 1",
      structure: "rows",
      visual: "blue",
      behavior: "filter",
      change: "correct the hour",
    },
  };
  const task = { direction: "existing" };
  const a = planWorkflow(task, p);
  assert.equal(JSON.stringify(a.execution.internalPrompt), undefined);
  assert.equal(a.execution.internalPrompt.prompt.current.visual, "blue");
  p.baseline.visual = "gold";
  assert.equal(run(p, task).prompt.current.visual, "gold");
  assert.equal(run(p, { intent: "audit" }).status, "audit");
  assert.throws(() => run(fresh(), task), /Preserve/);
  assert.throws(
    () => run(fresh(), { direction: "new", composition: { existingSystem: true } }),
    /Preserve/,
  );
  for (const plan of [a, planWorkflow({ direction: "new" }, fresh())])
    assert.doesNotMatch(
      JSON.stringify(plan),
      /Private marker|correct the hour|submerged section|internalPrompt/,
    );
  assert.throws(() => planWorkflow({ prompt: fresh() }), /Invalid/);
  assert.equal(run(undefined, task).status, "prepare");
});
