import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { planWorkflow, assessEvidence } from "../skills/dazzler-frontend/scripts/workflow.mjs";
import { neutral, losses } from "../skills/dazzler-frontend/scripts/structural.mjs";
import { check, finish } from "../skills/dazzler-frontend/scripts/studio-check.mjs";
import { runReview } from "../skills/dazzler-frontend/scripts/review-loop.mjs";
const browser = {
  skip: process.env.DAZZLER_BROWSER !== "chrome" && !process.env.DAZZLER_STRUCTURE_TEST,
};
test("Substantial tasks require structural evidence across media without widening small edits", () => {
  for (const kind of ["interface", "document", "slides", "chart", "illustration"]) {
    const task = { kind, direction: "new" },
      p = planWorkflow(task);
    assert(p.execution.onDemand.includes("structural-review.md"));
    assert(!planWorkflow({ kind, scope: "small" }).execution.structuralReview);
    const cases = p.execution.review.requiredCases.content.map((name) => ({
      name,
      status: "pass",
      detail: "synthetic check",
    }));
    const input = {
      task,
      target: "fixture",
      revision: "1",
      observations: [
        { id: "content", status: "pass", cases, detail: "observed", evidence: ["sample"] },
      ],
    };
    assert.equal(assessEvidence(input).status, "incomplete");
    for (const c of cases) {
      for (const outcome of ["fail", "not-run", "excluded"]) {
        c.status = outcome;
        if (c.name === "responsive-reading" && outcome === "excluded") continue;
        assert.throws(() => assessEvidence(input));
      }
      c.status = "pass";
    }
  }
  assert(
    planWorkflow({
      features: ["operationalState"],
    }).execution.review.requiredCases.saveRecovery.includes("conflict"),
  );
});
test("Partial evidence is inconclusive. Repeated actions and facts keep multiplicity.", () => {
  assert.equal(neutral({ limited: true }, {}), "insufficient");
  const a = { inventory: { facts: ["42"], actions: ["a", "b", "b"] } };
  assert.equal(losses(a, { inventory: { facts: ["43"], actions: ["b", "a"] } }).length, 2);
  assert.deepEqual(losses(a, a), []);
  assert.equal(
    neutral(
      {
        shape: [
          ["h1", -1, 0, 0],
          ["control", -1, 1, 0],
          ["control", -1, 2, 0],
        ],
      },
      {
        shape: [
          ["h1", -1, 0, 0],
          ["p", -1, 1, 0],
          ["control", -1, 2, 0],
          ["control", -1, 3, 0],
        ],
      },
    ),
    "similar",
  );
});
async function setup(t) {
  const dir = await mkdtemp(join(tmpdir(), "dazzler-structure-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = async (name, css = "", body = base) => {
    const p = join(dir, name + ".html");
    await writeFile(
      p,
      "<!doctype html><html><head><style>body{font:16px Arial;color:black;background:white}button{background:white;color:black;font-size:16px}" +
        css +
        "</style></head><body>" +
        body +
        "</body></html>",
    );
    return p;
  };
  return { dir, file };
}
const base =
  '<main><h1>Dispatch</h1><section><h2>Ready</h2><p data-dazzler-fact="count">42 orders</p><button>Ship</button></section><section><h2>Held</h2><p>Awaiting review</p><button>Review</button></section></main>';
const skin = "main{padding:66px 34px;font:22px Georgia;color:navy}section{margin-top:52px}";
test(
  "Detect a cosmetic twin and a narrow-only collapse. Recheck an unlocked grouping trial.",
  browser,
  async (t) => {
    const { dir, file } = await setup(t);
    const a = await file("a"),
      b = await file("b", skin);
    const c = await file(
      "c",
      skin +
        "@media(min-width:800px){main{display:grid;grid-template-columns:1fr 1fr}h1{grid-column:span 2}}",
    );
    const pair = await check([a, b], undefined, join(dir, "trial"), false, true);
    assert.equal(pair.status, "reconsider");
    assert.equal(pair.candidates[0]?.kind, "group");
    assert.equal(pair.candidates[0]?.recheck?.layouts.length, 2);
    assert(pair.candidates[0].recheck.layouts.every((l) => l.neutral === "different"));
    assert(pair.hold);
    assert(!JSON.stringify(pair).includes("42 orders"));
    const narrow = await check([a, c]);
    assert(narrow.mobileCollapse);
    assert.deepEqual(
      narrow.layouts.map((l) => l.neutral),
      ["similar", "different"],
    );
    assert.deepEqual(narrow.candidates, []);
  },
);
test(
  "Lost action, changed fact and convergence hold the actual final even after a clean pair",
  browser,
  async (t) => {
    const { dir, file } = await setup(t);
    const a = await file("a");
    const alt =
      '<main><h1>Dispatch</h1><nav><button>Ship</button><button>Review</button></nav><ul><li data-dazzler-fact="count">42 orders</li><li>Awaiting review</li></ul></main>';
    const b = await file("b", skin, alt);
    const edited = await file(
      "edited",
      skin,
      alt.replace("42 orders", "43 orders").replace("<button>Review", "<button disabled>Review"),
    );
    const r = await finish([a, b, edited], undefined, join(dir, "finish"), false, true);
    assert.equal(r.comparison, "compare");
    assert.equal(r.final, "visual-review-required");
    assert(r.hold);
    for (const word of ["actions", "facts", "converged"])
      assert(r.changes.some((v) => v.includes(word)));
    assert.equal(
      [...r.pair.captures, ...r.output.captures].filter((f) => f.endsWith("-mono.png")).length,
      6,
    );
    assert(!JSON.stringify(r).includes("Awaiting review"));
    const stable = await finish([a, b, a], undefined, join(dir, "stable"), false, true);
    assert.equal(stable.hold, false);
    const swapped = await file(
      "swapped",
      "",
      base
        .replace(">Ship<", ">other<")
        .replace(">Review<", ">Ship<")
        .replace(">other<", ">Review<"),
    );
    const drift = await finish([a, b, swapped], undefined, join(dir, "drift"), false, true);
    assert(drift.hold);
    assert.equal(drift.changes.filter((x) => x.includes("action order")).length, 2);
    assert(!drift.changes.some((x) => x.includes("missing")));
    assert(!JSON.stringify(drift).includes("Ship"));
  },
);
test(
  "Translated labels trigger scoped wrap, re-render and revision comparison without changing the source",
  browser,
  async (t) => {
    const { dir, file } = await setup(t);
    const a = await file("a", "button{width:110px;white-space:nowrap;overflow:hidden}");
    const initial = await readFile(a, "utf8");
    const r = await check([a], undefined, join(dir, "review"), false, false, true);
    assert(r.hold);
    assert(r.outputs[0].views.every((v) => v.structure.failures.includes("translation")));
    assert.equal(r.candidates[0]?.status, "inspect");
    assert.equal(await readFile(a, "utf8"), initial);
    const config = {
      target: a,
      files: [a],
      revision: "one",
      task: { intent: "audit" },
      widths: [390, 1440],
    };
    const first = await runReview(config, join(dir, "first"));
    assert(first.layouts.every((l) => l.notes.length));
    await file("a", "", base.replace("<button>Review</button>", ""));
    const after = await runReview(
      { ...config, revision: "two", previous: join(dir, "first", "review-run.json") },
      join(dir, "after"),
    );
    assert(after.layouts.every((l) => l.notes.includes("Fewer actions after revision")));
    assert(
      (await readFile(join(dir, "after", "report.html"), "utf8")).includes(
        "Fewer actions after revision",
      ),
    );
  },
);
