import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, writeFile, unlink, rmdir, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { compareStyle, paletteDistance } from "../skills/dazzler-frontend/scripts/range.mjs";
import { spread, treatments } from "../skills/dazzler-frontend/scripts/treatments.mjs";
import { staleFiles, check } from "../skills/dazzler-frontend/scripts/studio-check.mjs";
import { execFileSync } from "node:child_process";
test("Separate accent reuse from neutral coverage and CSS fallbacks", () => {
  const a = Array(15).fill(0);
  a[14] = 9500;
  a[0] = 500;
  const b = [...a];
  b[0] = 0;
  b[6] = 500;
  assert.deepEqual(paletteDistance(a, b), { surface: 0.05, accent: 1 });
  const gray = Array(15).fill(0);
  gray[14] = 10000;
  assert.equal(paletteDistance(gray, gray).accent, null);
  assert.equal(paletteDistance([], b), null);
  const fonts = { heading: { family: "Test" }, body: { family: "Reading" } };
  assert.ok(
    compareStyle({ fonts, palette: a, type: "One" }, { fonts, palette: a, type: "Two" })
      .revisitTreatment,
  );
  assert.equal(compareStyle({ type: "x" }, { type: "x" }).sameType, null);
  assert.equal(compareStyle({ fonts, palette: a }, { fonts, palette: b }).revisitTreatment, false);
});
test("Palette search honors locks and never pads its shortlist with duplicates", () => {
  const p = treatments({
    seed: "e11",
    locked: { light: { background: "#FFFFFF" }, dark: { background: "#000000" } },
  });
  assert.equal(p.light.length, 3);
  assert.ok(p.light.every((x) => x.background === "#FFFFFF"));
  assert.ok(p.dark.length && p.dark.every((x) => x.background === "#000000"));
  const f = { status: "pass", modes: { light: { tokens: p.light[0] } } };
  assert.equal(spread([f, f, { status: "fail" }], "light").length, 1);
  assert.deepEqual(spread([], "dark"), []);
});
test("A changed final cannot reuse earlier evidence", async (t) => {
  const d = await mkdtemp(join(tmpdir(), "proof-")),
    f = join(d, "proof.html");
  t.after(async () => {
    await unlink(f);
    await rmdir(d);
  });
  const hash = createHash("sha256").update("first").digest("hex");
  await writeFile(f, "first");
  assert.equal(await staleFiles([f], [hash]), false);
  await writeFile(f, "revised");
  assert.equal(await staleFiles([f], [hash]), true);
});
test(
  "Bundled single-file face reaches the browser with notices, not a fallback",
  { skip: process.env.DAZZLER_BROWSER !== "chrome" },
  async (t) => {
    const d = await mkdtemp(join(tmpdir(), "font-")),
      f = join(d, "entry.html"),
      out = join(d, "final.html");
    t.after(async () => {
      for (const path of [f, out]) await unlink(path);
      await rmdir(d);
    });
    const run = (...args) =>
      execFileSync(
        process.platform === "win32" ? "python" : "python3",
        ["skills/dazzler-frontend/scripts/fonts.py", ...args],
        { encoding: "utf8" },
      );
    const [face] = JSON.parse(
      run(
        "recommend",
        "--role",
        "heading",
        "--inline",
        "--varied",
        "--family",
        "oswald",
        "--text",
        "Display",
      ),
    );
    await writeFile(
      f,
      "<!doctype html><style>/*DAZZLER_FONT*/ h1{font:400 44px Oswald,serif}p{font-family:Arial}</style><main><h1>Display</h1><p>Sample</p></main>",
    );
    run("embed", face.id, face.file, f, out);
    assert.match(await readFile(out, "utf8"), /SIL OPEN FONT LICENSE/i);
    const r = await check([out]);
    for (const v of r.outputs[0].views) {
      assert.ok(v.fonts.heading.custom);
      assert.match(v.fonts.heading.family, /oswald/i);
      assert.equal(v.fonts.body.custom, false);
    }
  },
);
test(
  "Unlocked title trial renders an independent copy and obeys locks",
  { skip: process.env.DAZZLER_BROWSER !== "chrome" },
  async (t) => {
    const { rm } = await import("node:fs/promises");
    const dir = await mkdtemp(join(tmpdir(), "title-"));
    t.after(() => rm(dir, { recursive: true, force: true }));
    const files = ["one", "two"].map((n) => join(dir, n + ".html"));
    const page =
      "<style>body{background:#f7f7f7;color:#182727;font:20px Arial}h1{font:400 44px Georgia}</style><main><h1>Evening</h1><p>Sample</p></main>";
    await writeFile(files[0], page);
    await writeFile(files[1], page.replace("<h1>", "<div>Another opening</div><h1>"));
    const locked = await check(files, undefined, join(dir, "locked"), false, true, false);
    assert.equal(locked.treatmentTrial, undefined);
    const r = await check(files, undefined, join(dir, "free"), false, true, true);
    assert.equal(r.treatmentTrial.applied, true, JSON.stringify(r.treatmentTrial));
    assert.ok(r.treatmentTrial.fonts.every((f) => f.custom));
    assert.equal(await readFile(files[0], "utf8"), page);
    assert.ok((await readFile(r.treatmentTrial.path, "utf8")).includes("data:font/"));
  },
);
