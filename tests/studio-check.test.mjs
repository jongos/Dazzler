import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, unlink, rmdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { launch, check } from "../skills/dazzler-frontend/scripts/studio-check.mjs";

test("Keep quick edits and audits scoped and compare original directions", async () => {
  assert.equal(launch({ scope: "small" }).directions, undefined);
  assert.match(launch({ intent: "audit" }).next, /without edits/);
  const plan = launch({
    composition: { medium: "application", activity: "operate", content: ["steps"] },
    creative: { subject: "Repair desk", audience: "Dispatchers" },
  });
  assert.equal(new Set(plan.directions.map((d) => d.opening)).size, 2);
  assert.ok(
    plan.directions.every((d) => d.concept.includes("Repair desk") && d.treatment && d.asset),
  );
  await assert.rejects(check(["a.html"], undefined, "views", false, true), /two previews/);
  await assert.rejects(
    check(["a.html", "b.html"], undefined, undefined, false, true),
    /two previews/,
  );
  for (const files of [[], ["a.js"], ["a.html", "b.html", "c.html"]])
    await assert.rejects(check(files), /trusted HTML/);
});

test(
  "Paint checks catch obscured and crowded headings and clear on a fresh render",
  { skip: process.env.DAZZLER_BROWSER !== "chrome" },
  async (t) => {
    const folder = await mkdtemp(join(tmpdir(), "dazzler-paint-"));
    const file = join(folder, "opening.html");
    t.after(async () => {
      await unlink(file);
    });
    const run = async (style) => {
      await writeFile(
        file,
        "<!doctype html><style>body{color:black;background:white}h1{font:900 60px/1 Arial;width:max-content;" +
          style +
          "}</style><main><h1>MMMM</h1></main>",
      );
      return check([file]);
    };
    for (const [css, why] of [
      ["letter-spacing:-.08em", /tight tracking/],
      ["font-size:100px;letter-spacing:-.045em", /tight tracking/],
      ["-webkit-text-fill-color:#eee", /weak painted/],
      [
        "position:relative}h1:after{content:'';position:absolute;inset:0;background:white",
        /no measurable/,
      ],
    ]) {
      const r = await run(css);
      assert.equal(r.hold, true);
      for (const v of r.outputs[0].views) assert.match(JSON.stringify(v.paint), why);
    }
    await run("");
    const dest = join(folder, "captures");
    const clean = await check([file], undefined, dest);
    t.after(async () => {
      for (const path of clean.captures) await unlink(path);
      await rmdir(dest);
      await rmdir(folder);
    });
    assert.equal(clean.captures.length, 2);
    await assert.rejects(check([file], undefined, dest), /EEXIST/);
    for (const v of clean.outputs[0].views) assert.deepEqual(v.paint, []);
    assert.equal((await check([file, file])).status, "duplicate");
  },
);

test(
  "Check later slides even when the opening fits",
  { skip: process.env.DAZZLER_BROWSER !== "chrome" },
  async (t) => {
    const folder = await mkdtemp(join(tmpdir(), "dazzler-deck-")),
      file = join(folder, "slides.html");
    t.after(async () => {
      await unlink(file);
      await rmdir(folder);
    });
    await writeFile(
      file,
      `<!doctype html><style>@media(max-width:500px){p{position:absolute;top:100px;font-size:7px}}</style>
<h1>Start</h1><button onclick="document.querySelector('section').hidden=false">Next</button>
<section hidden><p>Measure this</p><p>Readout here</p></section>`,
    );
    const r = await check([file], 2, undefined, true);
    const [mobile, wide] = r.outputs[0].views;
    assert.equal(mobile.slides.seen, 2);
    assert.deepEqual(mobile.slides.smallText, [{ slide: 2, nodes: 2 }]);
    assert.deepEqual(wide.slides.smallText, []);
    assert.deepEqual(
      mobile.slides.overlaps.map((x) => x.slide),
      [2],
    );
    assert.deepEqual(wide.slides.overlaps, []);
    assert.equal(r.hold, true);
  },
);
import { disposition } from "../skills/dazzler-frontend/scripts/studio-check.mjs";

test("A good alternative cannot erase a later-slide collision or missing print page", () => {
  const r = {
    status: "investigate",
    expected: 3,
    pages: 2,
    views: [
      {
        width: 390,
        slides: { overlaps: [{ slide: 3 }] },
        paint: { issues: [] },
        perception: { groupWarnings: [] },
      },
    ],
  };
  assert.deepEqual(disposition(r), {
    stage: "repair",
    repairs: ["pagination", "390 slide 3 text collision"],
  });
  assert.equal(disposition({ views: [], status: "incomplete" }).stage, "incomplete");
});
test(
  "Check paired files in separate contexts and keep width and capture identity",
  { skip: process.env.DAZZLER_BROWSER !== "chrome" },
  async (t) => {
    const dir = await mkdtemp(join(tmpdir(), "dazzler-pair-"));
    const a = join(dir, "a.html"),
      b = join(dir, "b.html"),
      dest = join(dir, "views");
    const html =
      "<style>body{color:black;background:white}</style><main><h1>Desk</h1><p>Freight</p><button>Send</button></main>";
    await writeFile(
      a,
      html + '<script>localStorage.setItem("a","1");throw Error("broken")</script>',
    );
    await writeFile(b, html + '<script>if(localStorage.getItem("a"))throw Error("leak")</script>');
    const result = await check([a, b], undefined, dest, false, true);
    t.after(async () => {
      for (const file of [a, b, ...result.captures]) await unlink(file);
      await rmdir(dest);
      await rmdir(dir);
    });
    assert.equal(result.delivery, "blocked");
    assert.match(result.composition, /Rework/);
    assert.equal(result.status, "repair");
    assert.equal(result.outputs[0].stage, "repair");
    assert.equal(result.outputs[1].errors, 0);
    assert.equal(new Set(result.captures).size, 4);
    for (const o of result.outputs)
      assert.deepEqual(
        o.views.map((v) => v.width),
        [390, 1440],
      );
  },
);
