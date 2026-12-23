import { fresh as privateFixture } from "./fixtures/private-direction.mjs";
import test from "node:test";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  mkdtempSync,
  rmSync,
  writeFileSync,
  existsSync,
  readFileSync,
  realpathSync,
  cpSync,
  symlinkSync,
  linkSync,
  mkdirSync,
  readdirSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { planWorkflow, assessProject } from "../skills/dazzler-frontend/scripts/workflow.mjs";
import { projectMemory } from "../skills/dazzler-frontend/scripts/design-memory.mjs";
const root = (t) => {
  // Match fs.promises.realpath when Windows supplies an 8.3 temp path.
  const dir = realpathSync.native(mkdtempSync(join(tmpdir(), "dazzler-test-")));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
};
const folder = (dir) => join(dir, ".dazzler-local");
const file = (dir) => join(folder(dir), "memory.json");
const state = (dir) => JSON.parse(readFileSync(file(dir), "utf8"));
const cli = (dir, script, command, input, env = {}) => {
  const path = fileURLToPath(
    new URL("../skills/dazzler-frontend/scripts/" + script + ".mjs", import.meta.url),
  );
  writeFileSync(join(dir, "fixture.json"), JSON.stringify(input));
  return JSON.parse(
    execFileSync(process.execPath, [path, ...(command ? [command] : []), "fixture.json"], {
      cwd: dir,
      env: { ...process.env, ...env },
      encoding: "utf8",
    }),
  );
};
function evidence(task, finalShape) {
  return {
    task,
    target: "private-target",
    revision: "r",
    finalShape,
    observations: planWorkflow(task).checks.map((c) => ({
      id: c.id,
      status: "pass",
      evidence: ["private-file"],
      detail: "synthetic observations only",
      ...(c.id === "render"
        ? {
            renderReview: {
              revision: "r",
              views: [
                {
                  name: "view",
                  environment: "fixture",
                  evidence: "private-image",
                  detail: "fixture",
                },
              ],
              findings: [],
            },
          }
        : {}),
      ...(c.requiredCases || c.id === "edgeCases"
        ? {
            cases: (c.requiredCases ?? ["long words"]).map((name) => ({
              name,
              status: "pass",
              detail: "fixture",
            })),
          }
        : {}),
      ...(c.id === "distinction"
        ? {
            designReview: {
              voice: "private-voice",
              promptFit: "fit",
              definingMove: "lead",
              supportingChoices: ["body"],
              restraint: "limited",
              verdict: "distinctive",
            },
          }
        : {}),
    })),
  };
}
function example(kind = "interface", medium = "application", activity = "operate") {
  const task = {
    kind,
    direction: "new",
    composition: {
      medium,
      activity,
      tasks: [
        { id: "test", priority: "primary", activity, goal: "Inspect", completion: "Checked" },
      ],
    },
  };
  const reviews = planWorkflow(task).creative.candidates.map(({ id, shape }, i) => ({
    id,
    shape,
    revision: "r",
    capture: "view" + i,
    reason: "Synthetic",
    completed: ["test"],
    constraintsMet: true,
    accessible: true,
    access: "adequate",
    clarity: "adequate",
    recognition: "adequate",
    expression: "adequate",
  }));
  return { ...task, creative: { reviews, revision: "r" } };
}
const fingerprint = (text) => createHash("sha256").update(text).digest("hex");
const approved = {
  direction: "existing",
  record: {
    project: "p",
    currentProject: "p",
    revision: fingerprint("private design"),
    currentRevision: fingerprint("private design"),
    changes: [],
  },
};
const fresh = { direction: "new" };
const shape = ["private-lead", "matrix", "drill", "drawing", "paced"];
test("Cross-process recall reaches route, Studio and workflow without putting history in output", async (t) => {
  const dir = root(t),
    task = example(),
    [a, b] = task.creative.reviews;
  a.access = "strong";
  const report = cli(dir, "workflow", "assess", evidence(task));
  assert.equal(report.memory, "saved");
  assert.equal(state(dir).approved.length, 0);
  assert(
    !/working object|workspace|private-|fixture|Checked|Synthetic/.test(
      readFileSync(file(dir), "utf8"),
    ),
  );
  assert.equal(readFileSync(join(folder(dir), ".gitignore"), "utf8"), "*\n");
  a.access = "adequate";
  const routed = cli(dir, "route", null, {
    workflow: { composition: task.composition, direction: "new", creative: task.creative },
  }).workflow;
  assert.equal(routed.creative.preferred, b.id);
  assert.equal(cli(dir, "studio-check", "start", task).preferred, b.id);
  const planned = cli(dir, "workflow", "plan", task);
  assert.equal(planned.creative.preferred, b.id);
  assert(!JSON.stringify(planned).includes(state(dir).salt));
  assert.equal(cli(dir, "workflow", "start", task).selection, "preferred");
  assert.equal(
    cli(dir, "workflow", "plan", task, { DAZZLER_MEMORY: "off" }).creative.status,
    "tie",
  );
  const before = readFileSync(file(dir));
  assert.equal(
    cli(dir, "workflow", "check-shape", { task, finalShape: a.shape }).status,
    "inspect-repetition",
  );
  assert.equal(
    cli(dir, "workflow", "check-shape", { task: { direction: "existing" }, finalShape: a.shape })
      .status,
    "preserve",
  );
  assert.equal(cli(dir, "workflow", "assess", evidence(task)).memory, "unchanged");
  assert.equal(
    cli(dir, "workflow", "assess", evidence(fresh, shape), { DAZZLER_MEMORY: "off" }).memory,
    undefined,
  );
  assert.deepEqual(readFileSync(file(dir)), before);
});
test("Only similarly useful structures diverge across visits, within their own medium and activity", async (t) => {
  for (const row of [
    ["interface", "website", "discover"],
    ["interface", "application", "operate"],
    ["document", "document", "read"],
    ["slides", "slides", "decide"],
  ]) {
    const dir = root(t),
      task = example(...row),
      [a, b] = task.creative.reviews;
    assert.equal(planWorkflow(task).creative.status, "tie");
    a.clarity = "strong";
    assert.equal((await assessProject(evidence(task), dir)).memory, "saved");
    const memory = await projectMemory(dir);
    const plan = () => planWorkflow(task, undefined, memory).creative;
    assert.equal(plan().preferred, a.id);
    a.clarity = "adequate";
    assert.equal(plan().preferred, b.id);
    assert.equal(plan().basis, "less repetition");
    b.accessible = false;
    assert.equal(plan().preferred, a.id);
    a.accessible = false;
    assert.equal(plan().status, "revise");
    assert.equal(
      memory.repeats({ ...task, composition: { ...task.composition, activity: "other" } }, a.shape),
      false,
    );
    assert.equal(memory.repeats({ kind: "chart" }, a.shape), false);
  }
});
test("Approval needs a matching authority, checked context and explicit continuity", async (t) => {
  const dir = root(t),
    source = join(dir, "DESIGN.md");
  assert.equal((await assessProject(evidence(approved), dir)).memory, undefined);
  writeFileSync(source, "unapproved revision");
  assert.equal((await assessProject(evidence(approved), dir)).memory, undefined);
  writeFileSync(source, "private design");
  writeFileSync(join(dir, "MASTER.md"), "competing source");
  assert.equal((await assessProject(evidence(approved), dir)).memory, undefined);
  rmSync(join(dir, "MASTER.md"));
  assert.equal((await assessProject(evidence(approved), dir)).memory, "saved");
  const local = await projectMemory(dir);
  const plan = (t, m = local) => planWorkflow(t, undefined, m);
  assert.deepEqual(state(dir).recent, []);
  const existing = { direction: "existing", changes: [] };
  assert.equal(plan(existing).execution.reuse.keep.length, 4);
  assert.equal(plan({ direction: "existing" }).execution.reuse.action, "inspect");
  assert.equal(plan({ ...existing, kind: "chart" }).execution.reuse.action, "inspect");
  assert.equal(plan({ ...fresh, changes: [] }).execution.reuse.action, "inspect");
  assert.equal(plan({ ...existing, intent: "critique" }).execution.reuse.action, "inspect");
  const translated = plan({ ...existing, changes: ["language"] });
  assert.deepEqual(translated.execution.reuse.keep, ["palette"]);
  assert(translated.execution.review.requiredCases.localization.includes("locale"));
  assert(translated.checks.every((c) => c.status === "not-run"));
  assert.deepEqual(plan({ ...existing, changes: ["brand"] }).execution.reuse.keep, []);
  assert.equal(
    plan({ ...approved, record: { ...approved.record, currentRevision: "stale" } }).execution.reuse
      .action,
    "inspect",
  );
  assert.throws(() => plan({ ...approved, changes: [] }));
  assert.throws(() => plan({ ...existing, changes: ["other"] }));
  writeFileSync(join(dir, "tokens.css"), "changed implementation");
  assert.equal(plan(existing, await projectMemory(dir)).execution.reuse.action, "inspect");
  rmSync(join(dir, "tokens.css"));
  writeFileSync(source, "changed design");
  assert.equal(plan(existing, await projectMemory(dir)).execution.reuse.action, "inspect");
  assert(!readFileSync(file(dir), "utf8").includes("private"));
});
test("Bounded history deduplicates, survives restarts and leaves approval intact", async (t) => {
  const dir = root(t);
  writeFileSync(join(dir, "tokens.css"), "private design");
  await assessProject(evidence(approved), dir);
  const visit = (i) =>
    assessProject(
      {
        ...evidence(
          fresh,
          shape.map((v) => v + i),
        ),
        target: "item-" + i,
      },
      dir,
    );
  for (let i = 0; i < 15; i++) await visit(i);
  assert.equal((await visit(14)).memory, "unchanged");
  const memory = await projectMemory(dir);
  assert.equal(state(dir).recent.length, 12);
  assert.equal(state(dir).approved.length, 1);
  assert.equal(
    memory.repeats(
      fresh,
      shape.slice(0, 3).map((v) => v + 2),
    ),
    false,
  );
  assert(
    memory.repeats(
      fresh,
      shape.slice(0, 3).map((v) => v + 3),
    ),
  );
  assert(memory.repeats(fresh, ["Private-LEAD3", "Matrix3", "other"]));
  assert(!memory.repeats(fresh, ["Private-LEAD3", "other", "else"]));
  assert(!/private-|matrix|fixture|drawing|paced/.test(readFileSync(file(dir), "utf8")));
  assert.deepEqual(readdirSync(folder(dir)).sort(), [".gitignore", "memory.json"]);
});
test("Incomplete evidence, failed checks, drafts, stale reviews and read-only work cannot teach", async (t) => {
  const dir = root(t);
  const partial = evidence(fresh, shape);
  partial.observations.pop();
  const failed = evidence(fresh, shape);
  failed.observations[0].status = "fail";
  const stale = example();
  stale.creative.reviews[0].access = "strong";
  stale.creative.revision = "old";
  stale.creative.reviews.forEach((r) => (r.revision = "old"));
  for (const input of [
    partial,
    failed,
    evidence(stale),
    evidence(example(), shape),
    ...[
      { intent: "audit" },
      { intent: "critique" },
      { scope: "small" },
      { delivery: "draft" },
      { direction: "existing" },
      { composition: { existingSystem: true } },
    ].map((o) => evidence({ ...fresh, ...o }, shape)),
  ]) {
    assert.equal((await assessProject(input, dir)).memory, undefined);
  }
  await assert.rejects(assessProject(evidence(fresh, ["invalid"]), dir), /roles/);
  assert(!existsSync(folder(dir)));
});
test("Copied, malformed, busy or oversized memory fails closed without damaging the cache", async (t) => {
  const dir = root(t),
    other = root(t);
  await assessProject(evidence(fresh, shape), dir);
  cpSync(folder(dir), folder(other), { recursive: true });
  assert.equal((await projectMemory(other)).unavailable, true);
  const before = readFileSync(file(dir));
  writeFileSync(join(folder(dir), "write.lock"), "held");
  assert.equal((await assessProject(evidence(fresh, shape), dir)).memory, "unavailable");
  assert.deepEqual(readFileSync(file(dir)), before);
  for (const bytes of ["{", "x".repeat(17000), JSON.stringify({ ...state(dir), schema: 2 })]) {
    writeFileSync(file(other), bytes);
    assert.equal((await projectMemory(other)).unavailable, true);
    assert.equal((await assessProject(evidence(fresh, shape), other)).memory, "unavailable");
    assert.equal(readFileSync(file(other), "utf8"), bytes);
  }
});
test("Linked folders and linked cache files cannot redirect persistence", async (t) => {
  const dir = root(t),
    other = root(t);
  symlinkSync(other, folder(dir), "junction");
  assert.equal((await assessProject(evidence(fresh, shape), dir)).memory, "unavailable");
  assert.deepEqual(readdirSync(other), []);
  mkdirSync(folder(other));
  writeFileSync(join(folder(other), ".gitignore"), "*\n");
  const original = join(other, "original");
  writeFileSync(original, "untouched");
  linkSync(original, file(other));
  assert.equal((await assessProject(evidence(fresh, shape), other)).memory, "unavailable");
  assert.equal(readFileSync(original, "utf8"), "untouched");
});

test("New designs recall only matching final roles across all five media", async (t) => {
  const dir = root(t);
  for (const kind of ["interface", "document", "slides", "chart", "illustration"]) {
    const task = { kind, direction: "new" };
    const before = await projectMemory(dir);
    const input = privateFixture(),
      original = planWorkflow(task, input, before);
    assert.equal(original.execution.internalPrompt.prompt.direction.id, "c");
    const roles = Object.values(input.options[2].shape);
    const result = await assessProject(evidence(task, roles), dir);
    assert.equal(result.memory, "saved");
    assert(!JSON.stringify(result).includes("transect"));
    const memory = await projectMemory(dir);
    const after = planWorkflow(task, input, memory);
    assert.equal(after.execution.internalPrompt.prompt.direction.id, "b");
    assert.deepEqual(JSON.stringify(after), JSON.stringify(original));
    assert(!JSON.stringify(state(dir)).includes("transect"));
    assert.equal(
      memory.distance(task, ["ignored", ...roles.slice(1)], [false, true, true, true, true]),
      0,
    );
    input.options[0].usable = false;
    assert.equal(planWorkflow(task, input, memory).execution.internalPrompt.status, "regenerate");
  }
});
