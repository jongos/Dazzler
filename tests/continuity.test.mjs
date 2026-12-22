import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, readFile, unlink, rmdir } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { check } from "../skills/dazzler-frontend/scripts/studio-check.mjs";
import { mirror, continuity, repairKind } from "../skills/dazzler-frontend/scripts/continuity.mjs";
import { dashboard } from "../skills/dazzler-frontend/scripts/dashboard.mjs";
import { resolveRefinement } from "../skills/dazzler-frontend/scripts/refinement.mjs";

test("Mirrors do not count as a new hierarchy and lost actions need attention", () => {
  const view = {
    width: 390,
    height: 700,
    layout: {
      landmarks: [
        { role: "h1", box: [0, 10, 150, 60] },
        { role: "svg", box: [200, 10, 150, 100] },
      ],
      firstMainControl: [130, 180],
    },
  };
  const b = structuredClone(view);
  b.layout.landmarks[0].box[0] = 200;
  b.layout.landmarks[1].box[0] = 0;
  assert.ok(mirror(view, b));
  b.layout.firstMainControl = [720, 780];
  b.layout.landmarks[1].box[1] = 100;
  assert.ok(!mirror(view, b));
  assert.equal(continuity({ views: [view] }, { views: [b] }).length, 2);
  assert.equal(repairKind({ views: [{ blocked: true }] }, false), null);
});
const browserOnly = { skip: process.env.DAZZLER_BROWSER !== "chrome" };
test("Local sliders export only named settings and reset to automatic", browserOnly, async () => {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({ viewport: { width: 320, height: 740 } });
    await p.setContent(dashboard());
    const settings = () =>
      p.locator("#save").evaluate((a) => JSON.parse(decodeURIComponent(a.href.split(",")[1])));
    assert.equal(resolveRefinement(await settings()).active, false);
    await p.locator("#density").press("End");
    assert.deepEqual(await settings(), { variance: "auto", density: 10, motion: "auto" });
    assert.equal(await p.evaluate(() => document.body.scrollWidth <= innerWidth), true);
    await p.locator("#clear").click();
    assert.equal(resolveRefinement(await settings()).active, false);
  } finally {
    await browser.close();
  }
});
test(
  "Original previews trigger an independent repair without replacing a source",
  browserOnly,
  async (t) => {
    const dir = await mkdtemp(join(tmpdir(), "pair-")),
      a = join(dir, "a.html"),
      b = join(dir, "b.html"),
      out = join(dir, "out");
    const html =
      '<!doctype html><head><meta name="viewport" content="width=device-width"><style>body{background:white;color:black}h1{font:900 22vw/.8 Arial;letter-spacing:-.075em}</style></head><body><main><h1>REGISTER</h1><p>Tickets</p></main></body>';
    await writeFile(a, html);
    await writeFile(b, "<!doctype html><main><p>Tickets</p><h1>Entry</h1></main>");
    const r = await check([a, b], undefined, out, false, true);
    t.after(async () => {
      for (const path of [a, b, ...r.captures, ...r.candidates.map((x) => x.path).filter(Boolean)])
        await unlink(path);
      await rmdir(out);
      await rmdir(dir);
    });
    assert.equal(r.hold, true);
    assert.equal(r.candidates[0].status, "inspect");
    assert.equal(await readFile(a, "utf8"), html);
    assert.deepEqual((await check([a])).candidates, []);
    const locked = join(dir, "locked");
    const l = await check([a, b], undefined, locked, false, true, false);
    for (const path of l.captures) await unlink(path);
    await rmdir(locked);
    assert.deepEqual(l.candidates, []);
  },
);
import { launch } from "../skills/dazzler-frontend/scripts/studio-check.mjs";
test("Participation requires an explicit mode and does not expose internal options", () => {
  assert.equal(launch({}).participation, undefined);
  for (const participation of ["dashboard", "questionnaire"]) {
    const r = launch({ participation });
    assert.equal(r.participation, participation);
    assert.equal(r.directions, undefined);
  }
  assert.throws(() => launch({ participation: "guess" }));
});

test(
  "Slide repair keeps mobile text readable without accepting missing coverage",
  browserOnly,
  async (t) => {
    const dir = await mkdtemp(join(tmpdir(), "readable-")),
      a = join(dir, "a.html"),
      out = join(dir, "out");
    await writeFile(
      a,
      '<!doctype html><head><meta name="viewport" content="width=device-width"><style>@media(max-width:650px){header span{font-size:7px}}@media print{.slide{display:block!important;break-after:page}button{display:none}}</style></head><body><main><section class="slide" id="one"><header><span>First part</span> <span>Second part</span></header></section><section class="slide" id="two" hidden>Second</section><button onclick="one.hidden=true;two.hidden=false">Next</button></main></body>',
    );
    const r = await check([a], 2, out, true, false, true);
    t.after(async () => {
      for (const path of [a, ...r.captures, ...r.candidates.map((x) => x.path).filter(Boolean)])
        await unlink(path);
      await rmdir(out);
      await rmdir(dir);
    });
    assert.equal(r.hold, true);
    assert.deepEqual(r.candidates[0].repairs, []);
    if (r.candidates[0].coverage === "incomplete") assert.equal(r.candidates[0].status, "blocked");
  },
);
