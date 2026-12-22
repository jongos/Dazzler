import test from "node:test";
import assert from "node:assert/strict";
import { compareViews, countPages, proof } from "../skills/dazzler-frontend/scripts/proof.mjs";
test("Screen repetition without rejecting shared brand", () => {
  const a = { structure: "MAIN/H1/TABLE", font: "Arial", ink: "#123", surface: "#fff" };
  assert.equal(compareViews(a, a).reviewStructure, true);
  assert.equal(compareViews(a, { ...a, structure: "MAIN/FIGURE" }).reviewStructure, false);
  assert.equal(compareViews({}, {}).reviewStructure, false);
});
test("Unknown or inconsistent print evidence stays unknown", async () => {
  const data = Buffer.from("/Type /Pages /Count 2 >> /Type /Page /Type /Page");
  assert.equal(countPages(data), 2);
  assert.equal(countPages(data.subarray(0, -10)), null);
  assert.equal(countPages(Buffer.from("missing")), null);
  await assert.rejects(proof("missing", 0), /Expected/);
});

test(
  "Rendered experience distinguishes control location, page surface and uncertain evidence",
  { skip: process.env.DAZZLER_BROWSER !== "chrome" },
  async (t) => {
    const { mkdtemp, writeFile, unlink, rmdir } = await import("node:fs/promises");
    const { tmpdir } = await import("node:os");
    const { join } = await import("node:path");
    const folder = await mkdtemp(join(tmpdir(), "dazzler-experience-"));
    const file = join(folder, "check.html");
    t.after(async () => {
      await unlink(file);
      await rmdir(folder);
    });
    const check = async (html) => {
      await writeFile(
        file,
        "<!doctype html><style>body{background:white;color:black}button{background:black;color:white}</style>" +
          html,
      );
      return proof(file);
    };
    const header = await check(
      "<header><button disabled>Back</button><button>Next</button></header><main><h1>Start</h1></main>",
    );
    for (const v of header.views) {
      assert.equal(v.layout.firstMainControl, null);
      assert.ok(v.layout.firstControl);
      assert.equal(v.perception.availableControls, 1);
      assert.equal(v.signature.surface, "rgb(255, 255, 255)");
    }
    const mixed = await check(
      '<label for="x">Name</label><input aria-label="Email"><div style="height:70px"></div><input id="x">',
    );
    assert.equal(mixed.status, "investigate");
    assert.equal(mixed.views[0].perception.groupWarnings.length, 1);
    const safe = await check(
      '<label>Name<input></label><div style="background:linear-gradient(red,blue)">Unknown</div>',
    );
    assert.equal(safe.views[0].perception.groupWarnings.length, 0);
    assert.equal(safe.status, "incomplete");
  },
);

test("Paired proof separates geometry from branding and holds missing evidence", async () => {
  const { screenPair } = await import("../skills/dazzler-frontend/scripts/proof.mjs");
  const make = (sha256, offset = 0, n = 4) => ({
    sha256,
    status: "visual-review-required",
    views: [390, 1440].map((width) => ({
      width,
      layout: {
        landmarks: Array.from({ length: n }, (_, i) => ({
          role: "p",
          box: [offset, 20 * i, 35, 10],
        })),
      },
    })),
  });
  const a = make("a");
  assert.equal(screenPair(a, a).status, "duplicate");
  assert.equal(screenPair(a, make("b", 1)).status, "reconsider");
  assert.equal(screenPair(a, make("b", 40)).status, "compare");
  assert.equal(screenPair(a, make("b", 0, 2)).status, "incomplete");
  assert.equal(screenPair(a, { ...make("b", 40), status: "investigate" }).status, "repair");
});

test("Small caption differences do not hide a repeated title and illustration", async () => {
  const { compareLayouts } = await import("../skills/dazzler-frontend/scripts/proof.mjs");
  const view = (left, extra) => ({
    layout: {
      landmarks: [
        { role: "h1", box: [4, 25, 42, 30] },
        { role: "svg", box: [left, 18, 50, 69] },
        ...extra,
      ],
    },
  });
  const caption = { role: "p", box: [4, 70, 20, 10] };
  assert.equal(compareLayouts(view(46, []), view(42, [caption])), "similar");
  assert.equal(compareLayouts(view(46, [caption]), view(2, [caption])), "different");
});
