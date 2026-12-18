#!/usr/bin/env node
// Read-only contrast and token discipline checks; no browser required.
import { readLimited } from "./runtime.mjs";
import { parseArgs } from "node:util";
import { getContrastRatio } from "./vendor/color-engine.mjs";

const PAIRS = [
  { foreground: "text", background: "background", minimum: 4.5 },
  { foreground: "text", background: "surface", minimum: 4.5 },
  { foreground: "muted", background: "background", minimum: 4.5 },
  { foreground: "onAction", background: "action", minimum: 4.5 },
];

function checkDesignSystem(system) {
  const findings = [];
  const modes = system.palette?.modes ?? {};
  for (const [mode, data] of Object.entries(modes)) {
    const tokens = data?.tokens ?? {};
    for (const pair of PAIRS) {
      const fg = tokens[pair.foreground];
      const bg = tokens[pair.background];
      if (
        ![fg, bg].every((v) => typeof v === "string" && /^#(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(v))
      ) {
        findings.push({ kind: "unmeasured", mode, ...pair });
        continue;
      }
      const ratio = getContrastRatio(fg, bg);
      if (ratio < pair.minimum) {
        findings.push({
          kind: "contrast",
          mode,
          foreground: pair.foreground,
          background: pair.background,
          ratio: Number(ratio.toFixed(3)),
          minimum: pair.minimum,
        });
      }
    }
  }
  if (!Object.keys(modes).length) throw Error("Missing palette modes");
  return findings;
}

async function scanCss(cssPath) {
  const css = (await readLimited(cssPath, 500000))
    .toString("utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "");
  const findings = [];
  const hexLiterals = css.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
  const usesVariables = /--[\w-]+/.test(css);
  if (hexLiterals.length > 8 && usesVariables) {
    findings.push({
      kind: "token-discipline",
      message: "Many raw hex values in a stylesheet that also defines CSS variables; prefer tokens",
      sampleCount: hexLiterals.length,
    });
  }
  if (/outline\s*:\s*none/.test(css) && !/:focus-visible/.test(css)) {
    findings.push({
      kind: "focus",
      message: "outline:none present without :focus-visible replacement",
    });
  }
  if (!/prefers-reduced-motion/.test(css) && /(transition|animation)/.test(css)) {
    findings.push({
      kind: "motion",
      message: "Motion styles without prefers-reduced-motion guard",
      severity: "advisory",
    });
  }
  const breakpoints = [...css.matchAll(/@media[^{]*\(\s*(?:min|max)-width\s*:\s*([^)]+)\)/g)].map(
    (match) => match[1].trim(),
  );
  return { findings, breakpoints: [...new Set(breakpoints)] };
}

async function main() {
  const {
    values: { system, css },
  } = parseArgs({
    options: {
      system: { type: "string" },
      css: { type: "string" },
    },
  });
  if (!system && !css) {
    console.error(
      "Usage: node scripts/token-self-check.mjs --system design-system.json [--css styles.css]",
    );
    process.exit(2);
  }
  const report = { status: "review-needed", rendered: false, findings: [] };
  if (system) {
    const parsed = JSON.parse((await readLimited(system)).toString("utf8"));
    report.findings.push(...checkDesignSystem(parsed));
  }
  if (css) {
    const cssReport = await scanCss(css);
    report.findings.push(...cssReport.findings);
    report.breakpoints = cssReport.breakpoints;
  }
  if (report.findings.some((item) => item.severity !== "advisory")) {
    report.status = "needs-work";
  }
  console.log(JSON.stringify(report, null, 2));
  process.exitCode = report.status === "review-needed" ? 0 : 1;
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
