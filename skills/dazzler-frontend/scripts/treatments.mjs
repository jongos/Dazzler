import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { readLimited, readJSON } from "./runtime.mjs";

import { explore } from "./colors.mjs";
import { converter, getContrastRatio, formatHex } from "./vendor/color-engine.mjs";

const lab = converter("oklab");
// Compare colors occupying distinct visual roles in the requested mode.
export function spread(palettes, mode) {
  if (!["light", "dark"].includes(mode)) throw Error("Expected light or dark");
  const roles = ["background", "surface", "text", "action", "accent"];
  const distance = (a, b) =>
    roles.reduce((sum, key, i) => {
      const x = lab(a[key]),
        y = lab(b[key]);
      return sum + [0.3, 0.18, 0.15, 0.27, 0.1][i] * Math.hypot(x.l - y.l, x.a - y.a, x.b - y.b);
    }, 0);
  const pool = palettes.filter((p) => p.status === "pass").map((p) => p.modes[mode].tokens);
  if (!pool.length) return [];
  const selected = [pool.shift()];
  while (selected.length < 3 && pool.length) {
    let best = -1,
      score = 0.035;
    for (const [i, p] of pool.entries()) {
      const d = Math.min(...selected.map((q) => distance(p, q)));
      if (d > score) {
        score = d;
        best = i;
      }
    }
    if (best < 0) break;
    selected.push(...pool.splice(best, 1));
  }
  return selected;
}
export function treatments(config) {
  const { candidates } = explore({ ...config, brief: "Local style comparison", count: 9 });
  return Object.fromEntries(["light", "dark"].map((mode) => [mode, spread(candidates, mode)]));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.length > 3) throw Error("Expected at most one palette config");
  const config = process.argv[2] ? await readJSON(process.argv[2]) : {};
  console.log(JSON.stringify(treatments(config)));
}
// Only for new trusted, unlocked, standalone previews. Preserve source and current mode.
export async function tryTreatment(source, output, report) {
  const views = report.views;
  const first = views[0].layout.trial;
  if (
    !first ||
    views.some((v) => v.layout.trial?.text !== first.text || v.layout.trial.weight !== first.weight)
  )
    return null;
  const serif = /Georgia|Times New Roman|Cambria|Garamond|Palatino/i.test(
    views[0].signature.fonts.heading.family,
  );
  const data = await readLimited(source);
  if (createHash("sha256").update(data).digest("hex") !== report.sha256) return null;
  const html = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(data);
  if (!/<\/style\s*>/i.test(html) || /@font-face|<base\b/i.test(html)) return null;
  const run = spawnSync(
    process.platform === "win32" ? "python" : "python3",
    ["-I", "-X", "utf8", fileURLToPath(new URL("./fonts.py", import.meta.url)), "trial"],
    {
      cwd: fileURLToPath(new URL(".", import.meta.url)),
      input: JSON.stringify({
        ...first,
        serif,
        reading: views.every(
          (v) =>
            v.layout.trial.reading === first.reading && v.signature.fonts.body?.custom === false,
        )
          ? first.reading
          : null,
      }),
      encoding: "utf8",
      timeout: 5000,
      windowsHide: true,
    },
  );
  if (run.status !== 0) throw Error("Local font trial unavailable");
  const face = JSON.parse(run.stdout);
  if (!face) return null;
  // Compare title inks against the existing flat surface. Never repaint the whole page.
  let ink;
  if (
    first.anchor &&
    views.every((v) => v.layout.trial.paper && v.layout.trial.ink.startsWith("rgb("))
  ) {
    const mode = lab(first.paper).l > 0.6 ? "light" : "dark";
    const sets = treatments({ seed: report.sha256, base: first.anchor })[mode];
    const choices = [
      first.anchor,
      ...sets.flatMap((p) => [p.action, p.accent, p.secondary, p.brand]),
    ];
    const distance = (c, ref) => {
      const x = lab(c),
        y = lab(ref);
      return Math.hypot(x.a - y.a, x.b - y.b);
    };
    ink = choices
      .filter(
        (c) =>
          distance(c, first.ink) > 0.05 &&
          distance(c, first.anchor) < 0.15 &&
          views.every((v) => getContrastRatio(c, v.layout.trial.paper) >= 4.5),
      )
      .sort((a, b) => distance(a, first.anchor) - distance(b, first.anchor))[0];
  }
  const css =
    face.css +
    "\nhtml body h1{font-family:" +
    JSON.stringify(face.family) +
    ", " +
    (serif ? "serif" : "sans-serif") +
    ";" +
    (ink ? "color:" + ink + ";" : "") +
    "}" +
    (face.reading ? "p{font-family:" + JSON.stringify(face.reading) + ",sans-serif}" : "");
  const bytes = Buffer.from(html.replace(/<\/style\s*>/i, (m) => m + "<style>" + css + "</style>"));
  if (bytes.length > 8000000) return null;
  await writeFile(output, bytes, { flag: "wx" });
  return { family: face.family, reading: face.reading, ink, bytes: bytes.length };
}

export function appliedTrial(trial, before, after) {
  return after.views.every((v) => {
    const sample = v.layout.trial;
    return (
      sample &&
      v.signature.fonts.heading?.custom &&
      sample.text === before.views[0].layout.trial.text &&
      (!trial.ink || formatHex(sample.ink) === trial.ink.toLowerCase()) &&
      (!trial.reading || v.signature.fonts.body?.custom)
    );
  });
}
