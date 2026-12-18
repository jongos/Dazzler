import { planWorkflow } from "../skills/dazzler-frontend/scripts/workflow.mjs";
import { readFileSync } from "node:fs";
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
const bytes = (name) =>
  Buffer.byteLength(
    readFileSync(new URL("../skills/dazzler-frontend/" + name, import.meta.url), "utf8").replaceAll(
      "\r\n",
      "\n",
    ),
  );
const cost = (refs) =>
  bytes("SKILL.md") + refs.reduce((sum, name) => sum + bytes("references/" + name), 0);
let initial = 0,
  full = 0;
for (const task of cases) {
  const p = planWorkflow(task);
  const a = cost(p.execution.initial),
    b = cost(p.references);
  initial += a;
  full += b;
  console.log(task.kind ?? "interface", p.execution.level, a, b);
}
console.log({ initial, full, reductionPercent: Math.round(100 * (1 - initial / full)) });
