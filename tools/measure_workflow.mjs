// Local synthetic planning probe. No generation, rendering or stored prompts.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { performance } from "node:perf_hooks";
const root = resolve(fileURLToPath(new URL("../skills/dazzler-frontend", import.meta.url)));
const file = (name) => readFileSync(resolve(root, name), "utf8").replaceAll("\r\n", "\n");
const { planWorkflow, assessEvidence } = await import(
  pathToFileURL(resolve(root, "scripts/workflow.mjs"))
);
const { launch } = await import(pathToFileURL(resolve(root, "scripts/studio-check.mjs")));
const cases = [
  { scope: "small" },
  { scope: "small", intent: "compact" },
  { kind: "chart" },
  { kind: "illustration" },
  { direction: "new", composition: { medium: "website", activity: "discover" } },
  { features: ["operationalState", "forms"] },
  { kind: "document", features: ["editable"] },
  { kind: "slides", direction: "new", delivery: "production" },
];
const entry = file("SKILL.md");
const common = entry.includes("private direction](references/prompt.md) every time")
  ? ["prompt.md"]
  : [];
const bytes = (refs) =>
  Buffer.byteLength(entry) +
  [...new Set([...common, ...refs])].reduce(
    (n, f) => n + Buffer.byteLength(file("references/" + f)),
    0,
  );
const samples = cases.map((task) => {
  const p = planWorkflow(task);
  return {
    kind: p.task.kind,
    level: p.execution.level,
    initial: bytes(p.execution.initial),
    full: bytes(p.references),
  };
});
const total = (key) => samples.reduce((n, s) => n + s[key], 0);
const initial = total("initial"),
  full = total("full");
const matrix = [];
for (const scope of ["small", "substantial"])
  for (const direction of ["new", "existing"])
    for (const intent of ["auto", "audit"])
      for (const composition of [undefined, { medium: "website", activity: "discover" }]) {
        const task = { scope, direction, intent, composition };
        const p = planWorkflow(task),
          start = launch(task);
        const announced = start.verification?.includes("--original") ? 2 : 1;
        const expected =
          scope === "substantial" && direction === "new" && intent === "auto" ? 2 : 1;
        // Before E.12.1 the CLI chose its file count from creative.candidates.
        const accepted =
          p.execution.review?.previewFiles ?? (p.creative?.candidates.length ? 2 : 1);
        if (accepted !== expected || announced !== expected)
          matrix.push({ task, announced, accepted, expected });
      }
const quick = [
  [],
  ["forms"],
  ["localization"],
  ["saveRecovery"],
  ["localization", "saveRecovery"],
].map((features) => launch({ scope: "small", features }));
let preserved = true;
try {
  assessEvidence({
    task: { scope: "small", direction: "existing" },
    target: "fixture",
    revision: "r1",
    observations: [
      {
        id: "distinction",
        status: "pass",
        evidence: ["diff"],
        detail: "Correction only",
        designReview: {
          verdict: "preserved",
          change: "Typo corrected",
          unchanged: "Source style and wrapping preserved",
        },
      },
    ],
  });
} catch {
  preserved = false;
}
const batches = [];
for (let i = 0; i < 11; i++) {
  const t = performance.now();
  for (let j = 0; j < 25; j++) for (const task of cases) planWorkflow(task);
  if (i) batches.push(Number((performance.now() - t).toFixed(2)));
}
console.log(
  JSON.stringify(
    {
      suite: "workflow-e121",
      runtime: process.version,
      skillHash: createHash("sha256").update(entry).digest("hex"),
      workflowHash: createHash("sha256").update(file("scripts/workflow.mjs")).digest("hex"),
      samples,
      initial,
      full,
      reductionPercent: Math.round(100 * (1 - initial / full)),
      matrixSize: 16,
      mismatches: matrix,
      quickVariants: new Set(quick.map((x) => JSON.stringify(x))).size,
      preserved,
      planningMsPer200: batches,
      peakProcessKiB: process.resourceUsage().maxRSS,
      limits:
        "Normalized reference bytes, synthetic routing and warm local planner timings only. No agent tokens, model cost, render or user preference measured.",
    },
    null,
    2,
  ),
);
