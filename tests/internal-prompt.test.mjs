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

const survey = {
  composition: {
    medium: "application",
    activity: "operate",
    requirements: ["Preserve names"],
    tasks: [
      {
        id: "find",
        goal: "Locate a station",
        activity: "discover",
        priority: "primary",
        completion: "Station opened",
      },
      {
        id: "return",
        goal: "Restore search",
        activity: "operate",
        priority: "supporting",
        completion: "Prior selection restored",
      },
    ],
  },
};
function pool() {
  const model = (id, decision, object, organization, interaction, feedback) => ({
    id,
    decision,
    object,
    organization,
    interaction,
    feedback,
    agency: "Student selects a station",
    checks: [true],
    covers: ["find", "return"],
    fit: "strong",
  });
  const theses = [
    model("a", "where to visit", "bay", "area index", "browse places", "highlight location"),
    model(
      "b",
      "when to sample",
      "tide phase",
      "daily cycles",
      "choose hour",
      "expose available sites",
    ),
    model("c", "how deep", "survey point", "cross section", "trace depth", "mark water level"),
  ];
  return { ...brief, theses };
}
const ids = (p, task = survey) =>
  run(p, task)
    .theses.map((t) => t.id)
    .sort();

test("Exploration depth follows medium and existing decisions take precedence", () => {
  for (const [task, target] of [
    [survey, 7],
    [{ direction: "new", features: ["coordinatedViews"] }, 7],
    [{ composition: { medium: "website", activity: "discover" } }, 5],
    ...["slides", "document", "chart", "illustration"].map((kind) => [
      { kind, direction: "new" },
      3,
    ]),
  ]) {
    const { execution } = planWorkflow(task);
    assert.equal(execution.initial[0], "prompt.md");
    assert.equal(execution.internalPrompt.thesisTarget, target);
    assert.equal(JSON.stringify(execution).includes("thesisTarget"), false);
  }
  const record = {
    project: "s",
    currentProject: "s",
    revision: "r1",
    currentRevision: "r1",
    changes: [],
  };
  for (const patch of [
    { scope: "small" },
    { intent: "audit" },
    { direction: "existing" },
    { record, creative: {} },
    { composition: { ...survey.composition, existingSystem: true }, direction: "new" },
  ]) {
    const task = { ...survey, ...patch };
    const { execution } = planWorkflow(task);
    assert.equal(execution.explore, false);
    assert.equal(execution.internalPrompt.thesisTarget, undefined);
    assert.equal(execution.directions, undefined);
    assert.throws(() => run(pool(), task));
  }
  const saved = planWorkflow({ ...survey, record });
  assert.equal(saved.execution.reuse.keep.length, 4);
  assert.equal(saved.execution.experience.preserve, true);
  assert.deepEqual(saved.composition.alternatives, []);
  assert.deepEqual(planWorkflow(saved.task), saved);
  assert.equal(planWorkflow({ ...survey, record, direction: "new" }).execution.explore, true);
  const fixed = planWorkflow({
    direction: "new",
    composition: { ...survey.composition, existingSystem: true },
  });
  assert.doesNotMatch(fixed.execution.verification, /--original/);
  assert.equal(run(undefined, {}).mode, "inspect");
});
test("A private shortlist preserves coverage, survives reordering and hands off exactly three IDs", () => {
  const p = pool();
  const first = run(p, survey);
  assert.equal(first.status, "develop");
  assert.deepEqual(ids(p), ["a", "b", "c"]);
  p.theses.reverse();
  assert.deepEqual(run(p, survey), first);
  const expanded = { ...p, ...fresh() };
  assert.equal(run(expanded, survey).prompt.direction.thesis.object, "survey point");
  p.theses[0].fit = "adequate";
  assert.equal(run(expanded, survey).prompt.direction.id, "b");
  for (const x of [p, expanded]) {
    const plan = planWorkflow(survey, x);
    assert.equal(JSON.stringify(plan.execution.internalPrompt), undefined);
    assert.equal(JSON.stringify(plan), JSON.stringify(planWorkflow(survey)));
  }
  expanded.options[1].id = "outside";
  assert.deepEqual(run(expanded, survey), { status: "regenerate" });
  assert.throws(() => planWorkflow({ ...survey, theses: p.theses }), /Invalid/);
});
test("A profession, capitalization or visual restyle cannot replace a different workflow", () => {
  const p = pool();
  p.theses[2] = {
    ...p.theses[0],
    id: "c",
    organization: "ＡＲＥＡ INDEX!",
    principle: "library retrieval",
  };
  assert.deepEqual(run(p, survey), { status: "regenerate" });
  p.theses[2].interaction = "search nearby";
  assert.deepEqual(run(p, survey), { status: "regenerate" });
  p.theses[2].object = "island";
  assert.equal(run(p, survey).status, "develop");
  p.locks = { lead: "scene" };
  assert.deepEqual(run(p, survey), { status: "regenerate" });
  p.locks = { lead: "scene", structure: "list" };
  assert.equal(run(p, survey).status, "develop");
  p.locks.journey = "browse";
  assert.throws(() => run(p, survey), /fixed/);
});
test("The closest pair matters, with no advantage from adding an analogy or changing order", () => {
  const p = pool();
  const [a, b, c] = p.theses;
  p.theses.push({
    ...a,
    id: "d",
    organization: b.organization,
    interaction: c.interaction,
    principle: "spatial indexing",
  });
  assert.deepEqual(ids(p), ["a", "b", "c"]);
  p.theses.reverse();
  assert.deepEqual(ids(p), ["a", "b", "c"]);
  a.fit = "adequate";
  assert.deepEqual(ids(p), ["b", "c", "d"]);
});
test("Unsupported outcomes, omitted checks and malformed pools cannot earn a place", () => {
  for (const patch of [{ covers: ["find"] }, { fit: "reject" }, { checks: [false] }]) {
    const p = pool();
    p.theses[0] = { ...p.theses[0], ...patch };
    assert.deepEqual(run(p, survey), { status: "regenerate" });
    p.theses.push({ ...pool().theses[0], id: "safe" });
    assert.deepEqual(ids(p), ["b", "c", "safe"]);
  }
  for (const patch of [
    { id: "b" },
    { checks: [] },
    { checks: Array(1) },
    { covers: ["invented"] },
    { covers: Array(1) },
    { covers: ["find", "find"] },
    { decision: " " },
    { fit: "popular" },
    { score: 9 },
  ]) {
    const p = pool();
    Object.assign(p.theses[0], patch);
    assert.throws(() => run(p, survey));
  }
  assert.throws(() => run({ ...pool(), constraints: [] }, survey), /requirement/);
  for (const theses of [[], Array(3), Array(11)])
    assert.throws(() => run({ ...pool(), theses }, survey));
});

test("Ten short ideas stay private and cosmetic changes cannot rescue one action path", () => {
  const p = pool();
  const [a] = p.theses;
  for (let i = 0; i < 7; i++)
    p.theses.push({
      ...a,
      id: "extra" + i,
      fit: "adequate",
      principle: "different professional frame " + i,
    });
  assert.deepEqual(ids(p), ["a", "b", "c"]);
  const q = pool();
  q.theses[1] = {
    ...a,
    id: "b",
    agency: "host approves",
    feedback: "status changes",
    decision: "other priority",
  };
  assert.deepEqual(run(q, survey), { status: "regenerate" });
});

const mediumFields = {
  document: ["opening", "grouping", "readingPath", "evidenceLink", "navigation"],
  slides: ["hook", "argument", "progression", "proof", "transition"],
  chart: ["focus", "grouping", "comparisonPath", "annotation", "context"],
  illustration: ["focalPoint", "relationships", "viewingPath", "labels", "orientation"],
};
function mediaPool(kind) {
  const { options } = fresh();
  return {
    ...brief,
    theses: options.map((o) => ({
      id: o.id,
      fit: "strong",
      checks: o.checks,
      covers: [],
      ...Object.fromEntries(
        mediumFields[kind].map((field, i) => [
          field,
          [o.opening, o.organization, o.shape.journey, o.art, o.adapt][i],
        ]),
      ),
    })),
  };
}
test("Different media compare reader tasks before style and keep their private roles out of plans", () => {
  for (const [kind, roles] of Object.entries(mediumFields)) {
    const task = { kind, direction: "new" };
    const prepared = planWorkflow(task);
    assert.deepEqual(prepared.execution.initial.slice(0, 2), ["prompt.md", "medium-direction.md"]);
    assert.deepEqual(prepared.execution.internalPrompt.roles, roles);
    const input = mediaPool(kind);
    assert.deepEqual(ids(input, task), ["a", "b", "c"]);
    const plan = planWorkflow(task, { ...input, ...fresh() });
    const chosen = plan.execution.internalPrompt;
    assert.equal(chosen.status, "selected");
    assert.equal(chosen.prompt.direction.thesis[roles[1]], input.theses[2][roles[1]]);
    assert.equal(chosen.prompt.reading, undefined);
    assert.equal(JSON.stringify(plan), JSON.stringify(prepared));
    assert.doesNotMatch(JSON.stringify(plan), /Private marker|tide photograph/);
    const [a, b] = input.theses;
    for (const k of roles.slice(0, 3)) b[k] = a[k];
    assert.equal(run(input, task).status, "regenerate");
    b[roles[1]] = "tide ledger";
    assert.equal(run(input, task).status, "regenerate");
    b[roles[2]] = "weigh predictions";
    assert.equal(run(input, task).status, "develop");
    input.locks = { journey: "fixed" };
    assert.equal(run(input, task).status, "regenerate");
    assert.throws(() =>
      run(input, { direction: "new", kind: kind === "document" ? "slides" : "document" }),
    );
    for (const patch of [{ direction: "existing" }, { scope: "small" }, { intent: "audit" }]) {
      const locked = { ...task, ...patch };
      assert.equal(planWorkflow(locked).execution.approach, undefined);
      assert.throws(() => run(input, locked));
    }
  }
});
test("The same editorial source can support different private reading and speaking orders", () => {
  const editorial = {
    decision: "Open a tide station",
    next: "Review the readings",
    evidence: [
      {
        id: "depth",
        text: "Low water at the pier",
        qualification: "Spring only",
        priority: "lead",
      },
      {
        id: "access",
        text: "Entry by foot",
        qualification: "Closed on Fridays",
        priority: "support",
      },
    ],
    question: "compare",
    unit: "cm",
    rows: [
      { label: "A", value: 0 },
      { label: "B", value: null },
      { label: "C", value: 7 },
    ],
  };
  const original = structuredClone(editorial);
  for (const kind of ["document", "slides"]) {
    const task = { kind, direction: "new", editorial };
    const p = mediaPool(kind);
    const order = kind === "document" ? [["access"], ["depth"]] : [["depth", "access"]];
    for (const t of p.theses) t.groups = order;
    assert.equal(run(undefined, task).thesisTarget, 4);
    const plan = planWorkflow(task, { ...p, ...fresh() });
    const result = plan.execution.internalPrompt;
    assert.equal(result.status, "selected");
    const { reading } = result.prompt;
    assert.deepEqual(
      reading.groups.map((g) => g.map((f) => f.id)),
      order,
    );
    assert.deepEqual(
      reading.groups.flat().find((f) => f.id === "access"),
      editorial.evidence[1],
    );
    assert.equal(reading.decision, editorial.decision);
    assert.equal(reading.next, editorial.next);
    assert.deepEqual(reading.display.rows, editorial.rows);
    assert.equal(reading.display.unit, "cm");
    assert.deepEqual(JSON.stringify(plan), JSON.stringify(planWorkflow(task)));
    reading.groups[0][0].qualification = "changed";
    assert.deepEqual(editorial, original);
    assert.deepEqual(plan.editorial.facts, original.evidence);
    for (const groups of [
      undefined,
      [],
      [[]],
      [["depth"]],
      [["depth", "depth"]],
      [["depth", "unknown"]],
      Array(2),
    ]) {
      p.theses[0].groups = groups;
      assert.throws(() => run(p, task), /evidence/i);
    }
    p.theses[0].groups = order;
    assert.throws(() => run(p, { kind, direction: "new" }), /evidence/i);
    for (const t of p.theses) t.groups = [["depth"], ["access"]];
    const shuffled = structuredClone(p);
    const grouping = mediumFields[kind][1];
    shuffled.theses[0][grouping] = shuffled.theses[1][grouping];
    shuffled.theses[0].groups.reverse();
    assert.equal(run(shuffled, task).status, "regenerate");
    shuffled.theses[0].groups = [["access", "depth"]];
    assert.equal(run(shuffled, task).status, "develop");
    p.locks = { journey: "approved" };
    assert.equal(run(p, task).status, "develop");
    p.theses[0].groups.reverse();
    assert.throws(() => run(p, task), /evidence order/);
    p.locks = { structure: "approved" };
    assert.equal(run(p, task).status, "develop");
    p.theses[0].groups = [["depth", "access"]];
    assert.throws(() => run(p, task), /grouping/);
  }
});
