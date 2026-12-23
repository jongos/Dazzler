import { inspectStructure, neutral, losses } from "./structural.mjs";
import { compareStyle, usedFonts } from "./range.mjs";
import { inspectCopy } from "./clarity.mjs";
import { mirror } from "./continuity.mjs";
import { paintedText, slideLines } from "./paint.mjs";
import { observe } from "./experience.mjs";
import { readLimited } from "./runtime.mjs";
import { inspect } from "./browser.cjs";
import * as engine from "./vendor/color-engine.mjs";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import path from "node:path";

export function compareViews(a, b) {
  const repeated = ["structure", "font", "surface", "ink"].filter((k) => a[k] && a[k] === b[k]);
  return {
    ...compareStyle(a, b),
    repeated,
    reviewStructure: repeated.includes("structure") && repeated.length >= 3,
  };
}
export function countPages(bytes) {
  // Only Chrome-generated PDFs. Reject an inconsistent or compressed page tree.
  const s = bytes.toString("latin1");
  const pages = (s.match(/\/Type\s*\/Page\b/g) || []).length;
  const counts = [...s.matchAll(/\/Type\s*\/Pages\b[^>]*?\/Count\s+(\d+)/g)].map((m) =>
    Number(m[1]),
  );
  return pages && Math.max(...counts) === pages ? pages : null;
}
async function openBrowser() {
  const load = process.env.DAZZLER_NODE_MODULES
    ? createRequire(path.resolve(process.env.DAZZLER_NODE_MODULES, "_runtime.cjs"))
    : createRequire(import.meta.url);
  const { chromium } = load("playwright");
  return chromium.launch({
    chromiumSandbox: true,
    ...(process.env.DAZZLER_BROWSER === "chrome" ? { channel: "chrome" } : {}),
  });
}
export async function proof(
  file,
  expected,
  prior,
  capture,
  slides = false,
  shared,
  fit = false,
  wire = false,
) {
  if (expected !== undefined && (!Number.isInteger(expected) || expected < 1 || expected > 200))
    throw Error("Expected 1-200 pages");
  const source = await readLimited(file);
  const browser = shared ?? (await openBrowser());
  try {
    const errors = [];
    let pages = null;
    const views = await Promise.all(
      [
        ...(fit
          ? [
              [320, 800],
              [768, 1024],
              [1024, 768],
              [1920, 1080],
            ]
          : []),
        [390, 844],
        [1440, 900],
      ].map(async ([width, height]) => {
        const ctx = await browser.newContext({
          viewport: { width, height },
          serviceWorkers: "block",
          acceptDownloads: false,
          reducedMotion: "reduce",
        });
        const url = "https://preview.invalid/index.html";
        let blocked = 0;
        await ctx.route("**/*", (route) =>
          route.request().url() === url
            ? route.fulfill({
                body: source,
                contentType: "text/html; charset=utf-8",
                headers: {
                  "Content-Security-Policy":
                    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'",
                },
              })
            : (blocked++, route.abort()),
        );
        const p = await ctx.newPage();
        p.on("pageerror", () => errors.push(width));
        p.on("popup", (popup) => popup.close().catch(() => {}));
        await p.goto(url, { timeout: 12000 });
        await p.evaluate(() =>
          Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]),
        );
        if (fit) {
          const { measureHeading } = await import("./fit-heading.mjs");
          const measurement = await p.evaluate(measureHeading);
          await ctx.close();
          return { width, measurement };
        }
        const report = await inspect(p, engine);
        const layout = await p.evaluate(() => {
          const box = (e) => {
            const r = e.getBoundingClientRect();
            return [Math.round(r.top), Math.round(r.bottom)];
          };
          const visible = (sel) =>
            Array.from(document.querySelectorAll(sel)).filter(
              (e) =>
                e.getClientRects().length &&
                e.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
            );
          const first = visible("main button,main a[href],main input,main select")[0];
          const h = visible("h1,h2")[0];
          const landmarks = [];
          const region = document.querySelector("main,[role=main]") ?? document.body;
          for (const node of region.querySelectorAll(
            "h1,h2,h3,p,figure,img,svg,table,form,article,button,li,canvas",
          )) {
            if (landmarks.length >= 16) break;
            const r = node.getBoundingClientRect();
            if (
              r.width < 24 ||
              r.height < 10 ||
              r.top >= innerHeight ||
              r.bottom <= 0 ||
              r.left >= innerWidth ||
              r.right <= 0 ||
              !node.checkVisibility({ opacityProperty: true, visibilityProperty: true })
            )
              continue;
            landmarks.push({
              role: node.tagName.toLowerCase(),
              box: [
                r.left / innerWidth,
                r.top / innerHeight,
                r.width / innerWidth,
                r.height / innerHeight,
              ].map((x) => Math.round(x * 100)),
            });
          }
          const structure = visible("main,section,article,aside,figure,form,table,svg,h1,h2")
            .slice(0, 12)
            .map((e) => e.tagName)
            .join("/");
          return {
            type: h
              ? [h, region]
                  .map((el) => {
                    const cs = getComputedStyle(el);
                    return [
                      cs.fontFamily.split(",")[0].slice(0, 64),
                      cs.fontWeight,
                      cs.fontStyle,
                    ].join("/");
                  })
                  .join("|")
              : null,
            trial: (() => {
              if (
                h?.tagName !== "H1" ||
                document.querySelectorAll("h1").length !== 1 ||
                Array.from(h.children).some((e) => e.tagName !== "BR")
              )
                return null;
              const cs = getComputedStyle(h),
                text = h.innerText.trim();
              if (
                !text ||
                text.length > 140 ||
                cs.fontStyle !== "normal" ||
                parseFloat(cs.fontSize) < 24 ||
                cs.backgroundClip === "text"
              )
                return null;
              let paper = null;
              for (let node = h; node; node = node.parentElement) {
                const s = getComputedStyle(node);
                if (s.backgroundImage !== "none" || s.opacity !== "1") break;
                if (s.backgroundColor !== "rgba(0, 0, 0, 0)") {
                  if (s.backgroundColor.startsWith("rgb(")) paper = s.backgroundColor;
                  break;
                }
              }
              const swatches = [
                document.querySelector("main button,button"),
                h,
                document.body,
                ...Array.from(
                  document.querySelectorAll(
                    "header, main a, main [role=img], figure, svg [fill], main div",
                  ),
                ).slice(0, 48),
              ]
                .filter(Boolean)
                .flatMap((e) => {
                  const c = getComputedStyle(e);
                  return [c.backgroundColor, c.color, c.fill].filter(Boolean);
                });
              const accent = swatches
                .filter((s) => s.startsWith("rgb("))
                .map((s) => s.match(/[0-9]+/g).map(Number))
                .find((a) => a.length === 3 && Math.max(...a) - Math.min(...a) > 32);
              return {
                anchor: accent
                  ? "#" + accent.map((n) => n.toString(16).padStart(2, "0")).join("")
                  : null,
                reading: (() => {
                  const p = visible("main p,article p,p,button")[0];
                  if (!p || p.tagName !== "P" || p.children.length) return null;
                  const style = getComputedStyle(p);
                  if (
                    style.fontWeight !== "400" ||
                    style.fontStyle !== "normal" ||
                    /monospace|Consolas|Courier/i.test(style.fontFamily)
                  )
                    return null;
                  return p.innerText.trim().slice(0, 350);
                })(),
                chart:
                  !!document.querySelector("table,[role=img],canvas,figure") &&
                  !document.querySelector("button:not([aria-pressed]),input,select"),
                text,
                weight: Number(cs.fontWeight),
                paper,
                ink: cs.color,
                tool: !!document.querySelector("button,input,select,table"),
                compact: h.scrollHeight > parseFloat(cs.fontSize) * 1.65,
              };
            })(),
            landmarks,
            structure,
            heading: h ? box(h) : null,
            firstControl: first ? box(first) : null,
            height: document.documentElement.scrollHeight,
          };
        });
        // Keep sampled copy out of serialized reports.
        const trial = layout.trial;
        delete layout.trial;
        Object.defineProperty(layout, "trial", { value: trial });
        const perception = await p.evaluate(observe);
        layout.firstMainControl = layout.firstControl;
        layout.firstControl = perception.firstVisibleControl ?? layout.firstMainControl;
        const paint = await paintedText(p, capture && ((png) => capture(width, png)));
        const signature = {
          type: layout.type,
          fonts: await usedFonts(p),
          palette: paint.palette,
          structure: layout.structure,
          font: report.brand.fonts[0]?.[0],
          ink: report.brand.colors[0]?.[0],
          surface: perception.surface,
        };
        const failures = report.findings.filter(
          (f) => f.severity === "error" || f.check.includes("clipped"),
        );
        const v = {
          width,
          height,
          layout,
          perception,
          copy: await p.evaluate(inspectCopy),
          paint,
          signature,
          repeat: prior?.views?.find((v) => v.width === width)?.signature
            ? compareViews(signature, prior.views.find((v) => v.width === width).signature)
            : undefined,
          overflow: report.overflow,
          contrastFlags: report.findings.filter((f) => f.check === "text-contrast").length,
          failures: failures.length,
          sample: failures.slice(0, 6),
          unchecked: report.texts.filter((t) => t.status === "not-checked").length,
          truncated: report.truncated,
          blocked,
        };
        if (expected && width === 1440)
          pages = countPages(
            await p.pdf({
              format: "A4",
              preferCSSPageSize: true,
              printBackground: true,
              timeout: 12000,
            }),
          );
        v.structure = await inspectStructure(
          p,
          wire && capture && ((png) => capture(width + "-mono", png)),
        );
        v.blocked = blocked;
        if (slides && expected) {
          v.slides = await slideLines(
            p,
            expected,
            capture && ((png, i) => capture(width + "-slide" + i, png)),
          );
          v.blocked = blocked;
        }
        await ctx.close();
        return v;
      }),
    );
    if (fit) return { views, errors };
    for (const v of views)
      v.structure.responsive = losses(views.find((x) => x !== v)?.structure, v.structure);
    return {
      sha256: createHash("sha256").update(source).digest("hex"),
      views,
      pages,
      expected,
      errors: errors.length,
      status:
        errors.length ||
        views.some(
          (v) =>
            v.structure.failures.length ||
            v.structure.responsive.length ||
            v.slides?.smallText.length ||
            v.slides?.overlaps.length ||
            v.paint.issues.length ||
            v.overflow ||
            v.failures ||
            v.perception.groupWarnings.length,
        ) ||
        (expected && pages !== expected)
          ? "investigate"
          : views.some(
                (v) =>
                  v.structure.limited ||
                  v.slides?.limited ||
                  v.paint.limited ||
                  v.truncated ||
                  v.unchecked ||
                  v.blocked ||
                  v.perception.limited,
              )
            ? "incomplete"
            : "visual-review-required",
    };
  } finally {
    if (!shared) await browser.close();
  }
}
// Compare role and geometry independently of palette and DOM wrappers.
export function compareLayouts(a, b) {
  const x = a.layout.landmarks,
    y = b.layout.landmarks;
  // Compare dominant anchors before counting small secondary labels.
  function anchors(items) {
    const title = items.find((e) => e.role === "h1");
    const visual = items
      .filter(
        (e) =>
          ["figure", "svg", "img", "canvas", "table", "form"].includes(e.role) &&
          e.box[2] >= 25 &&
          e.box[3] >= 20,
      )
      .sort((u, v) => v.box[2] * v.box[3] - u.box[2] * u.box[3])[0];
    if (!title || !visual) return null;
    return [title, visual].map((e) => e.box);
  }
  const left = anchors(x),
    right = anchors(y);
  if (left && right && left.every((box, i) => box.every((v, j) => Math.abs(v - right[i][j]) <= 12)))
    return "similar";
  if (Math.min(x.length, y.length) < 3) return "insufficient";
  // One-to-one matching prevents a repeated row being counted twice.
  const assigned = new Map();
  function fit(item, seen) {
    for (const candidate of y) {
      if (
        seen.has(candidate) ||
        candidate.role !== item.role ||
        !candidate.box.every((v, i) => Math.abs(v - item.box[i]) <= 6)
      )
        continue;
      seen.add(candidate);
      if (!assigned.has(candidate) || fit(assigned.get(candidate), seen)) {
        assigned.set(candidate, item);
        return true;
      }
    }
    return false;
  }
  const count = x.filter((item) => fit(item, new Set())).length;
  return count / Math.max(x.length, y.length) >= 0.8 ? "similar" : "different";
}
export function screenPair(a, b) {
  const layouts = [...new Set([...a.views, ...b.views].map((v) => v.width))].map((width) => {
    const v = a.views.find((x) => x.width === width),
      w = b.views.find((x) => x.width === width);
    if (!v || !w) return { width, similarity: "insufficient", neutral: "insufficient" };
    const same = mirror(v, w);
    const differences = [
      ...new Set([...losses(v.structure, w.structure), ...losses(w.structure, v.structure)]),
    ];
    return {
      width,
      similarity: same ? "similar" : compareLayouts(v, w),
      mirrored: same,
      style: compareStyle(v.signature, w.signature),
      ...(v.structure || w.structure
        ? { neutral: neutral(v.structure, w.structure), differences }
        : {}),
    };
  });
  const status =
    a.sha256 === b.sha256
      ? "duplicate"
      : [a, b].some((r) => r.status === "investigate")
        ? "repair"
        : [a, b].some((r) => r.status !== "visual-review-required")
          ? "incomplete"
          : layouts.some((l) => l.differences?.length)
            ? "repair"
            : layouts.some((l) => l.similarity === "similar" || l.neutral === "similar")
              ? "reconsider"
              : !layouts.length ||
                  layouts.some(
                    (l) => l.similarity === "insufficient" || l.neutral === "insufficient",
                  )
                ? "incomplete"
                : "compare";
  return { status, layouts, verified: false };
}
export async function proofPair(left, right, expected, capture, slides = false, wire = false) {
  const browser = await openBrowser();
  try {
    const [a, b] = await Promise.all(
      [left, right].map((file, i) =>
        proof(
          file,
          expected,
          undefined,
          capture && ((w, png) => capture(i ? "B" : "A", w, png)),
          slides,
          browser,
          false,
          wire,
        ),
      ),
    );
    return { ...screenPair(a, b), previews: [a, b] };
  } finally {
    await browser.close();
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] === "--pair") {
    const [a, b, count] = process.argv.slice(3);
    if (!a || !b) throw Error("Use --pair A.html B.html [pages]");
    const result = await proofPair(a, b, count === undefined ? undefined : Number(count));
    console.log(JSON.stringify(result));
    if (result.status !== "compare") process.exitCode = 1;
  } else {
    const [file, count, previous] = process.argv.slice(2);
    const result = await proof(
      file,
      count && count !== "-" ? Number(count) : undefined,
      previous
        ? JSON.parse((await readLimited(previous, 100000)).toString("utf8").replace(/^\uFEFF/, ""))
        : undefined,
    );
    console.log(JSON.stringify(result));
    if (result.status === "investigate") process.exitCode = 1;
  }
}
