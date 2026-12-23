import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { planWorkflow, assessEvidence } from "../skills/dazzler-frontend/scripts/workflow.mjs";
import { resolveRefinement } from "../skills/dazzler-frontend/scripts/refinement.mjs";
import { route } from "../skills/dazzler-frontend/scripts/route.mjs";
import { launch } from "../skills/dazzler-frontend/scripts/studio-check.mjs";
import { tokens } from "../skills/dazzler-frontend/scripts/studio.mjs";

test("Workflow scope routes relevant checks without requiring unrelated runtimes", () => {
  const small = planWorkflow({ scope: "small" });
  assert(!small.checks.some((c) => c.id === "performance"));
  assert(!small.checks.some((c) => c.id === "editability"));
  const doc = planWorkflow({ kind: "document", features: ["editable", "data"] });
  for (const id of ["print", "editability", "data", "accessibility"])
    assert(doc.checks.some((c) => c.id === id));
  assert(!doc.checks.some((c) => c.id === "responsive"));
  const task = { kind: "interface", framework: "vue", scope: "small", intent: "optimize" };
  const copy = structuredClone(task);
  const performance = planWorkflow(task);
  assert(performance.checks.some((c) => c.id === "performance"));
  assert(performance.checks.some((c) => c.id === "behavior"));
  assert.deepEqual(task, copy);
  assert.deepEqual(planWorkflow(task), performance);
  assert(performance.checks.every((c) => c.status === "not-run"));
});

test("Router integrates shared intent and refuses conflicting workflow context", () => {
  assert(!Object.hasOwn(route({}), "workflow"));
  const routed = route({
    framework: "react",
    refinement: { intent: "audit" },
    workflow: { scope: "small", features: ["forms"] },
  });
  assert(routed.options.readOnly);
  assert(routed.workflow.readOnly);
  assert.equal(routed.workflow.task.framework, "react");
  assert(routed.workflow.checks.some((c) => c.id === "forms"));
  assert.throws(() => route({ workflow: { kind: "document" } }));
  assert.throws(() => route({ workflow: null }));
});

test("Audit stays read-only through routing and token generation", () => {
  assert(resolveRefinement({ intent: "audit" }).readOnly);
  assert.throws(() => resolveRefinement({ intent: "audit", motion: 2 }), /read-only/);
  assert.throws(() => tokens({ refinement: { intent: "audit" } }), /read-only/);
  for (const intent of ["layout", "adapt", "optimize", "clarify", "extract"]) {
    const result = resolveRefinement({ intent });
    assert(!result.readOnly);
    assert.equal(result.effective.motion, "auto");
    assert.equal(result.effective.density, "auto");
    assert(result.procedure.length >= 2);
  }
});

test("Evidence coverage never converts omissions, failures or malformed claims to passes", () => {
  const task = { scope: "small" };
  const input = { task, target: "settings route", revision: "fixture-r1", observations: [] };
  const empty = assessEvidence(input);
  assert.equal(empty.status, "incomplete");
  assert.equal(empty.reportedPasses, 0);
  assert.equal(empty.missing.length, planWorkflow(task).checks.length);
  const observations = planWorkflow(task).checks.map((c) => ({
    id: c.id,
    ...(c.requiredCases
      ? {
          cases: c.requiredCases.map((name) => ({
            name,
            status: "pass",
            detail: "Synthetic test only",
          })),
        }
      : {}),
    ...(c.id === "render"
      ? {
          renderReview: {
            revision: "fixture-r1",
            views: [
              {
                name: "fixture",
                environment: "Synthetic renderer 800x600",
                evidence: "fixture.png",
                detail: "Synthetic test only",
              },
            ],
            findings: [],
          },
        }
      : {}),
    ...(c.id === "edgeCases"
      ? { cases: [{ name: "long label", status: "pass", detail: "Synthetic fixture only" }] }
      : {}),
    status: "pass",
    evidence: ["fixture-review.txt"],
    detail: "Synthetic test observation, not a real artifact review",
    ...(c.id === "distinction"
      ? {
          designReview: {
            voice: "Precise editorial",
            promptFit: "Professional memo",
            definingMove: "Decision-led hierarchy",
            supportingChoices: ["Aligned numeric comparisons"],
            restraint: "Monochrome printable body",
            verdict: "distinctive",
          },
        }
      : {}),
  }));
  const complete = assessEvidence({ ...input, observations });
  assert.equal(complete.status, "evidence-complete");
  assert.match(complete.limits, /not independently verified/);
  const copy = structuredClone(observations);
  const mixed = assessEvidence({
    ...input,
    observations: [{ ...observations[0], status: "fail" }],
  });
  assert.equal(mixed.status, "findings");
  assert.equal(mixed.failures.length, 1);
  assert(mixed.missing.length > 0);
  assert.deepEqual(observations, copy);
  for (const bad of [
    [{ ...observations[0], evidence: [] }],
    [observations[0], observations[0]],
    [{ ...observations[0], id: "made-up-check" }],
    [{ ...observations[0], status: "not-applicable" }],
    [{ ...observations[0], detail: " " }],
  ])
    assert.throws(() => assessEvidence({ ...input, observations: bad }));
  assert.throws(() => assessEvidence({ ...input, revision: "" }));
  const pending = assessEvidence({
    ...input,
    observations: [
      { ...observations[0], status: "not-run", evidence: [], detail: "Runtime unavailable" },
    ],
  });
  assert.equal(pending.status, "incomplete");
});

test("Workflow inputs reject unknown fields, invalid enums and oversized or duplicate features", () => {
  for (const input of [
    null,
    [],
    { scope: "tiny" },
    { kind: "email" },
    { framework: "next" },
    { intent: "invented" },
    { features: ["forms", "forms"] },
    { features: "forms" },
    { features: ["backend"] },
    { publish: true },
  ])
    assert.throws(() => planWorkflow(input));
});

test("CLI plans and assesses local JSON without editing inputs", () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "dazzler-workflow-"));
  try {
    const file = path.join(dir, "task.json");
    writeFileSync(file, JSON.stringify({ kind: "chart" }));
    const run = (command) =>
      spawnSync(process.execPath, ["skills/dazzler-frontend/scripts/workflow.mjs", command, file], {
        encoding: "utf8",
      });
    const planned = run("plan");
    assert.equal(planned.status, 0, planned.stderr);
    assert(JSON.parse(planned.stdout).checks.some((c) => c.id === "data"));
    writeFileSync(
      file,
      JSON.stringify({
        target: "chart.svg",
        revision: "r1",
        task: { kind: "chart" },
        observations: [],
      }),
    );
    const assessed = run("assess");
    assert.equal(assessed.status, 0, assessed.stderr);
    assert.equal(JSON.parse(assessed.stdout).status, "incomplete");
    assert.notEqual(run("invented").status, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("Every format retains a distinction gate and generic claims cannot pass", () => {
  for (const kind of ["interface", "document", "slides", "chart", "illustration"])
    for (const scope of ["small", "substantial"])
      assert(planWorkflow({ kind, scope }).checks.some((c) => c.id === "distinction"));
  const base = { task: { kind: "document" }, target: "fixture memo", revision: "fixture-r2" };
  const observation = {
    id: "distinction",
    status: "pass",
    evidence: ["fixture.png"],
    detail: "Synthetic review",
  };
  assert.throws(() => assessEvidence({ ...base, observations: [observation] }), /design review/);
  const review = {
    voice: "Exacting professional",
    promptFit: "Simple memo",
    definingMove: "Decision and evidence pairing",
    supportingChoices: ["Tabular figures"],
    restraint: "No decoration",
    verdict: "generic",
  };
  assert.throws(
    () => assessEvidence({ ...base, observations: [{ ...observation, designReview: review }] }),
    /cannot pass/,
  );
  const failed = assessEvidence({
    ...base,
    observations: [{ ...observation, status: "fail", designReview: review }],
  });
  assert.equal(failed.status, "findings");
  assert(failed.failures.includes("distinction"));
  const missing = assessEvidence({ ...base, observations: [] });
  assert(missing.missing.includes("distinction"));
  for (const intent of ["audit", "critique"]) {
    const plan = planWorkflow({ intent });
    assert(plan.readOnly);
    assert(!plan.references.includes("component-foundations.md"));
  }
});

test("Every output and small edit includes an unrun edge-case gate", () => {
  for (const kind of ["interface", "document", "slides", "chart", "illustration"])
    for (const scope of ["small", "substantial"]) {
      const task = { kind, scope };
      const plan = planWorkflow(task);
      assert.equal(plan.checks.find((c) => c.id === "edgeCases").status, "not-run");
      assert(
        assessEvidence({
          task,
          target: "fixture",
          revision: "r1",
          observations: [],
        }).missing.includes("edgeCases"),
      );
    }
});

test("Edge-case claims cannot hide failures, unrun cases or all-excluded coverage", () => {
  const input = { task: {}, target: "fixture", revision: "r1", observations: [] };
  const base = { id: "edgeCases", status: "pass", evidence: ["fixture.txt"], detail: "Fixture" };
  for (const status of ["fail", "not-run", "excluded"])
    assert.throws(() =>
      assessEvidence({
        ...input,
        observations: [{ ...base, cases: [{ name: "narrow", status, detail: "Fixture" }] }],
      }),
    );
  assert.throws(() => assessEvidence({ ...input, observations: [base] }));
});

test("Component selection is scoped to substantial interfaces", () => {
  for (const framework of ["none", "react", "vue", "other"]) {
    const plan = planWorkflow({ framework });
    assert(plan.references.includes("component-foundations.md"));
    assert(plan.checks.some((c) => c.id === "reuse" && c.status === "not-run"));
  }
  for (const task of [
    { scope: "small" },
    { kind: "document" },
    { kind: "slides" },
    { kind: "chart" },
  ])
    assert(!planWorkflow(task).references.includes("component-foundations.md"));
  for (const intent of ["audit", "critique"]) {
    const plan = planWorkflow({ intent });
    assert(plan.readOnly);
    assert(!plan.references.includes("component-foundations.md"));
  }
});

test("Effort changes reading order without dropping review obligations", () => {
  for (const kind of ["interface", "document", "slides", "chart", "illustration"]) {
    const quick = planWorkflow({ kind, scope: "small" });
    assert.equal(quick.execution.level, "quick");
    assert.equal(quick.execution.initial.length, 0);
    const standard = planWorkflow({ kind });
    assert.equal(standard.execution.level, "standard");
    const creative = planWorkflow({ kind, direction: "new" });
    assert.equal(creative.execution.level, "art-directed");
    const final = planWorkflow({ kind, direction: "new", delivery: "production" });
    assert.equal(final.execution.level, "production");
    assert(final.execution.explore);
    assert.deepEqual(final.checks, standard.checks);
    assert.deepEqual(planWorkflow(final.task), final);
    assert.deepEqual(
      new Set([...final.execution.initial, ...final.execution.onDemand]),
      new Set(final.references),
    );
  }
});
test("Approved layouts and read-only tasks suppress alternatives", () => {
  const composition = { medium: "website", activity: "compare" };
  for (const task of [
    { direction: "existing", composition },
    { intent: "critique", direction: "new", composition },
    { intent: "audit", delivery: "production", composition },
  ]) {
    const p = planWorkflow(task);
    assert.equal(p.execution.explore, false);
    assert.deepEqual(p.composition.alternatives, []);
    if (task.intent) assert(p.execution.readOnly);
  }
  assert.throws(() => planWorkflow({ direction: "existing", composition: null }));
  assert.throws(() => planWorkflow({ delivery: "skip" }));
  const p = route({
    kind: "document",
    workflow: { features: ["editable"], direction: "existing" },
  }).workflow;
  assert(p.execution.initial.includes("native-editing.md"));
  assert(p.checks.some((c) => c.id === "editability"));
});

test("Reuse is scoped to confirmed records and never transfers review results", () => {
  const record = {
    project: "p",
    currentProject: "p",
    revision: "r",
    currentRevision: "r",
    changes: [],
  };
  const plan = planWorkflow({ record });
  assert.equal(plan.execution.reuse.keep.length, 4);
  assert.deepEqual(planWorkflow({ record, direction: "new" }).execution.reuse.keep, []);
  assert(plan.checks.every((c) => c.status === "not-run"));
  for (const mismatch of [{ currentProject: "other" }, { currentRevision: "other" }])
    assert.deepEqual(planWorkflow({ record: { ...record, ...mismatch } }).execution.reuse.keep, []);
  assert.deepEqual(
    route({ workflow: { record: { ...record, changes: ["language"] } } }).workflow.execution.reuse
      .keep,
    ["palette"],
  );
  assert.throws(() => planWorkflow({ record: { ...record, changes: ["unknown"] } }));
});

test("One review plan drives every automatic entry across media and scope", () => {
  for (const kind of ["interface", "document", "slides", "illustration", "chart"])
    for (const scope of ["small", "substantial"])
      for (const direction of ["existing", "new"])
        for (const intent of ["auto", "audit"]) {
          const workflow = { scope, direction };
          const task = { kind, intent, ...workflow };
          const p = planWorkflow(task);
          const start = launch(task);
          const routed = route({ kind, refinement: { intent }, workflow }).workflow;
          const count = direction === "new" && scope === "substantial" && intent === "auto" ? 2 : 1;
          assert.equal(start.review.previewFiles, count);
          assert.equal(start.review.finalFiles, 1);
          assert.equal(start.verification.includes("--original"), count === 2);
          assert.deepEqual(start.review, p.execution.review);
          assert.deepEqual(routed.execution.review, start.review);
          assert.deepEqual(
            start.review.checks,
            p.checks.map((c) => c.id),
          );
          assert.equal(start.next, p.execution.next);
          assert(!JSON.stringify(start).includes("internalPrompt"));
          assert.deepEqual([...start.initial, ...start.onDemand].sort(), [...p.references].sort());
          if (scope === "small") assert(!start.initial.includes("prompt.md"));
        }
});

test("Quick start keeps specialized cases and honors a locked composition", () => {
  const features = ["localization", "saveRecovery", "forms"];
  const task = { scope: "small", features };
  const start = launch(task);
  assert.deepEqual(start.review.requiredCases.localization, ["direction", "expansion", "locale"]);
  assert(start.review.requiredCases.saveRecovery.includes("uncertain-write"));
  assert(start.review.checks.includes("forms"));
  assert.deepEqual(route({ workflow: task }).workflow.execution.review, start.review);
  const locked = {
    direction: "new",
    composition: { existingSystem: true, medium: "website", activity: "discover" },
  };
  assert.equal(route({ workflow: locked }).workflow.execution.review.previewFiles, 1);
  assert.equal(launch(locked).review.distinction, "preserve");
});

test("Preservation evidence needs a baseline and never clears other checks", () => {
  const review = {
    verdict: "preserved",
    change: "Correct heading",
    unchanged: "Type and placement match the approved page",
  };
  const check = (task, designReview) =>
    assessEvidence({
      task,
      target: "fixture",
      revision: "r1",
      observations: [
        {
          id: "distinction",
          status: "pass",
          evidence: ["diff"],
          detail: "Heading correction",
          designReview,
        },
      ],
    });
  const result = check({ scope: "small", direction: "existing" }, review);
  assert.equal(result.status, "incomplete");
  assert.throws(() => check({ scope: "small" }, { ...review, unchanged: "" }));
  assert.throws(() => check({ direction: "new" }, review), /Preservation/);
});

test("Verifier requests two actual previews even before composition is supplied", () => {
  const temp = mkdtempSync(path.join(os.tmpdir(), "dazzler-check-"));
  try {
    const input = path.join(temp, "input.json");
    for (const [task, files, required] of [
      [{ direction: "new" }, ["one.html"], /both HTML previews/],
      [{ direction: "existing" }, ["a.html", "b.html"], /one HTML file/],
    ]) {
      writeFileSync(input, JSON.stringify({ task, files }));
      const result = spawnSync(
        process.execPath,
        ["skills/dazzler-frontend/scripts/workflow.mjs", "verify", input],
        { encoding: "utf8" },
      );
      assert.notEqual(result.status, 0);
      assert.match(result.stderr, required);
    }
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});
