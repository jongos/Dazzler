import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, readFile, unlink, rmdir } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fitHeading } from "../skills/dazzler-frontend/scripts/fit-heading.mjs";

test(
  "Fit an overflowing indented display title without changing its copy or hiding overflow",
  { skip: process.env.DAZZLER_BROWSER !== "chrome" },
  async (t) => {
    const folder = await mkdtemp(join(tmpdir(), "fit-title-")),
      source = join(folder, "source.html"),
      candidate = join(folder, "candidate.html");
    t.after(async () => {
      for (const file of [source, candidate]) await unlink(file);
      await rmdir(folder);
    });
    const html =
      '<!doctype html><head><meta name="viewport" content="width=device-width"><style>body{background:white;color:black}h1{font:900 22vw/.8 Arial;letter-spacing:-.075em}h1 span{display:block}h1 span:last-child{margin-left:10%}</style></head><body><main><h1><span>OFF</span><span>REGISTER<span style="display:inline">.</span></span></h1><p>Tickets</p></main></body>';
    await writeFile(source, html);
    const r = await fitHeading(source, candidate);
    assert.equal(r.before.length, 6);
    assert.ok(r.before.some(([, n]) => n > 0));
    assert.ok(r.after.every(([, n]) => n === 0));
    assert.equal(r.hold, false);
    const result = await readFile(candidate, "utf8");
    assert.equal(result.split("</head>")[1], html.split("</head>")[1]);
    assert.doesNotMatch(result, /overflow.*hidden/);
    assert.equal(await readFile(source, "utf8"), html);
    await assert.rejects(fitHeading(source, source), /EEXIST/);
  },
);

test(
  "Mobile slide repair reflows a fixed canvas without changing print count",
  { skip: process.env.DAZZLER_BROWSER !== "chrome" },
  async (t) => {
    const { reflowSlides } = await import("../skills/dazzler-frontend/scripts/fit-heading.mjs");
    const folder = await mkdtemp(join(tmpdir(), "deck-reflow-")),
      source = join(folder, "source.html"),
      candidate = join(folder, "candidate.html");
    t.after(async () => {
      for (const file of [source, candidate]) await unlink(file);
      await rmdir(folder);
    });
    await writeFile(
      source,
      `<!doctype html><head><meta name="viewport" content="width=device-width"><style>main{width:760px}@media print{.slide{display:block!important;break-after:page}button{display:none}}</style></head><body><main><section class="slide" id="first"><h1>First</h1></section><section class="slide" id="second" hidden>Second</section><button onclick="first.hidden=true;second.hidden=false">Next</button></main></body>`,
    );
    const r = await reflowSlides(source, candidate, 2);
    assert.equal(r.pages, 2);
    assert.equal(r.views[0].overflow, false);
    assert.equal(r.views[0].slides.seen, 2);
  },
);
