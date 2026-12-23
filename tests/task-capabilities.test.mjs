import test from "node:test";
import assert from "node:assert/strict";
import {
  planWorkflow,
  assessEvidence,
  CASE_REQUIREMENTS,
} from "../skills/dazzler-frontend/scripts/workflow.mjs";
import { route } from "../skills/dazzler-frontend/scripts/route.mjs";
const features = [
  "coordinatedViews",
  "operationalState",
  "expertSettings",
  "localization",
  "saveRecovery",
];
test("Context-specific capabilities route to references, stable IDs and required evidence", () => {
  const plan = planWorkflow({ features, density: { activities: ["scan"] } });
  assert.equal(plan.density.selected, "tighter");
  for (const [id, ref] of [
    ["coordinatedViews", "coordinated-views.md"],
    ["operationalState", "operational-state.md"],
    ["localization", "localized-recovery.md"],
    ["saveRecovery", "localized-recovery.md"],
    ["expertSettings", "expert-settings.md"],
  ]) {
    assert(plan.references.includes(ref));
    assert(plan.checks.find((c) => c.id === id).requiredCases.length);
    assert(!planWorkflow({ scope: "small" }).references.includes(ref));
  }
  assert.equal(
    route({ workflow: { features, density: { activities: ["read"] } } }).workflow.density.selected,
    "roomier",
  );
  assert.equal(planWorkflow({ intent: "compact" }).density.selected, "tighter");
  assert.equal(
    planWorkflow({ intent: "compact", density: { locked: true } }).density.selected,
    "current",
  );
});
test("Named cases cannot conceal missing, failed, unavailable or all-excluded behavior", () => {
  for (const [id, names] of Object.entries(CASE_REQUIREMENTS)) {
    const base = { task: { features }, target: "synthetic", revision: "r1", observations: [] };
    const cases = names.map((name) => ({
      name,
      status: "pass",
      detail: "Synthetic schema test only",
    }));
    const observation = { id, status: "pass", detail: "Fixture", evidence: ["fixture-log"], cases };
    assert.doesNotThrow(() => assessEvidence({ ...base, observations: [observation] }));
    for (const broken of [
      undefined,
      cases.slice(1),
      cases.map((c) => ({ ...c, status: "excluded" })),
      [...cases.map((c) => ({ ...c, status: "excluded" })), { ...cases[0], name: "irrelevant" }],
      cases.map((c, i) => (i ? c : { ...c, status: "not-run" })),
      cases.map((c, i) => (i ? c : { ...c, status: "fail" })),
    ])
      assert.throws(() =>
        assessEvidence({ ...base, observations: [{ ...observation, cases: broken }] }),
      );
    assert.throws(() =>
      assessEvidence({ ...base, observations: [{ ...observation, cases: [...cases, cases[0]] }] }),
    );
    const unrun = assessEvidence({
      ...base,
      observations: [{ id, status: "not-run", detail: "No renderer", evidence: [] }],
    });
    assert(unrun.missing.includes(id));
  }
});

test("Explicit compact intent survives context and malformed density is rejected", () => {
  assert.equal(
    planWorkflow({ intent: "compact", density: { activities: ["read"] } }).density.selected,
    "tighter",
  );
  assert.equal(planWorkflow({ scope: "small" }).density.selected, "current");
  assert.throws(() => planWorkflow({ density: null }));
});

test("Language changes route automatically without changing the input or adding save checks", () => {
  const record = {
    project: "book",
    currentProject: "book",
    revision: "2",
    currentRevision: "2",
    changes: ["language"],
  };
  for (const kind of ["interface", "document", "slides", "chart", "illustration"]) {
    const task = { kind, scope: "small", record, features: [] };
    const plan = planWorkflow(task);
    assert.deepEqual(task.features, []);
    assert.deepEqual(plan.task.features, ["localization"]);
    assert.equal(plan.checks.find((c) => c.id === "localization").ruleId, "DZ-020");
    assert.equal(plan.execution.initial.filter((f) => f === "localized-recovery.md").length, 1);
    assert(!plan.checks.some((c) => c.id === "saveRecovery"));
    assert.deepEqual(planWorkflow(plan.task).task, plan.task);
  }
});
test("Draft checks allow scoped local evidence and keep remote work unverified", () => {
  const task = { features: ["saveRecovery"], scope: "small", intent: "audit" };
  const plan = planWorkflow(task);
  assert(plan.readOnly);
  const check = plan.checks.find((c) => c.id === "saveRecovery");
  assert.equal(check.ruleId, "DZ-021");
  assert(!plan.checks.some((c) => c.id === "localization"));
  const cases = check.requiredCases.map((name) => ({
    name,
    status: name === "retention" ? "pass" : "excluded",
    detail:
      name === "retention"
        ? "Local quota failure retained input"
        : "Single user fixture with no server or account switching",
  }));
  const observation = {
    id: check.id,
    status: "pass",
    cases,
    detail: "Local draft only",
    evidence: ["local-test.txt"],
  };
  const report = { task, target: "local", revision: "r1", observations: [observation] };
  assert(!assessEvidence(report).missing.includes(check.id));
  cases[1].status = "not-run";
  assert.throws(() => assessEvidence(report), /named cases/);
  const both = route({ workflow: { features: ["localization", "saveRecovery"] } }).workflow;
  assert.equal(both.execution.initial.filter((f) => f === "localized-recovery.md").length, 1);
});
