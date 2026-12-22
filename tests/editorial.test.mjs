import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { planWorkflow } from "../skills/dazzler-frontend/scripts/workflow.mjs";
const editorial = JSON.parse(readFileSync(new URL("./fixtures/editorial.json", import.meta.url)));
const plan = (kind, extra = {}) => planWorkflow({ kind, editorial, ...extra });
test("A report and deck preserve the same facts with distinct structures", () => {
  const a = plan("document"),
    b = plan("slides");
  assert.deepEqual(a.editorial.facts, b.editorial.facts);
  assert.deepEqual(a.editorial.identity, b.editorial.identity);
  assert.equal(a.editorial.display.form, "table");
  assert.equal(b.editorial.display.form, "bar");
  assert.deepEqual(b.editorial.sequence[1].ids, ["demand"]);
  assert(a.checks.some((c) => c.id === "data"));
  assert.deepEqual(planWorkflow(a.task), a);
  for (const extra of [{ intent: "audit" }, { scope: "small" }, { direction: "existing" }])
    assert.deepEqual(plan("document", extra).editorial.sequence, []);
});
test("Missing data, units and evidence integrity", () => {
  const change = (x) => plan("slides", { editorial: { ...editorial, ...x } }).editorial;
  const rows = [
    { label: "April", value: 0 },
    { label: "May", value: null },
  ];
  assert.equal(change({ rows }).display.form, "table");
  assert.deepEqual(change({ rows }).display.rows, rows);
  assert.equal(
    change({ rows: [...rows, { label: "June", value: 8 }], question: "trend" }).display.form,
    "line",
  );
  for (const bad of [
    { unit: "" },
    { evidence: [editorial.evidence[1], editorial.evidence[1]] },
    { rows: [...rows, rows[0]] },
    { rows: [{ label: "x", value: Infinity }] },
  ])
    assert.throws(() => change(bad));
});

test("Trial grouping preserves all beats and respects constraints", () => {
  const { sequence, trial } = plan("slides").editorial;
  assert.deepEqual(
    trial.groups.flat().map((i) => sequence[i].role),
    ["decision", "claim", "claim", "action"],
  );
  for (const density of [
    { locked: true },
    { crowding: true },
    { preference: "comfortable" },
    { existingSystem: true },
    { regions: [{ id: "lead" }] },
  ])
    assert.equal(plan("slides", { density }).editorial.trial?.groups, undefined);
  for (const extra of [{ intent: "audit" }, { scope: "small" }, { direction: "existing" }])
    assert.equal(plan("slides", extra).editorial.trial, undefined);
  assert.equal(
    plan("slides", { editorial: { ...editorial, next: "a".repeat(101) } }).editorial.trial.groups,
    undefined,
  );
  assert.equal(plan("document").editorial.trial.groups, undefined);
});

test("Open briefs do not assume that every report is a lookup or every deck a decision", () => {
  for (const kind of ["document", "slides"]) {
    const ordinary = planWorkflow({ kind, direction: "new" });
    assert.equal(ordinary.editorial.status, "interpret");
    assert.equal(ordinary.editorial.sequence, undefined);
    assert.notEqual(ordinary.editorial.purpose, plan(kind).editorial.purpose);
    const { execution } = ordinary;
    assert.doesNotMatch(execution.experience.guidance, /advanced choices/);
    assert.ok(execution.verification);
    assert.deepEqual(planWorkflow(ordinary.task), ordinary);
    const existing = plan(kind, { direction: "existing" });
    assert.deepEqual(existing.editorial.sequence, []);
    assert.equal(existing.editorial.sequenceUse, undefined);
    assert.equal(existing.execution.approach, undefined);
    assert.throws(
      () => plan(kind, { editorial: { ...editorial, rows: Array(2) } }),
      /Invalid editorial fields/,
    );
    assert.throws(
      () => plan(kind, { editorial: { ...editorial, evidence: [editorial.evidence[1], ,] } }),
      /fields/,
    );
  }
});

test("Native reading work inherits its medium without requesting creative settings", () => {
  for (const kind of ["document", "slides"]) {
    const input = { kind, composition: { activity: "read" } };
    const plan = planWorkflow(input);
    assert.equal(plan.execution.explore, true);
    assert.equal(plan.execution.initial[1], "medium-direction.md");
    assert.deepEqual(planWorkflow(plan.task), plan);
    assert.equal(planWorkflow({ ...input, direction: "existing" }).execution.explore, false);
  }
});
