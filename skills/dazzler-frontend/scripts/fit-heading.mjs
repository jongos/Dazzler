import { readLimited } from "./runtime.mjs";
import { writeFile } from "node:fs/promises";
import { proof } from "./proof.mjs";

// Runs in the existing restricted preview context. Only a single plain display title is eligible.
export function measureHeading() {
  const root = document.documentElement;
  const h = document.querySelector("h1");
  const overflow = () => Math.max(0, root.scrollWidth - innerWidth);
  if (
    !h ||
    document.querySelectorAll("h1").length !== 1 ||
    h.querySelector(":not(span,br)") ||
    !h.clientWidth
  )
    return null;
  const s = getComputedStyle(h),
    size = parseFloat(s.fontSize);
  const before = overflow(),
    tight = parseFloat(s.letterSpacing) / size <= -0.04 && parseInt(s.fontWeight) >= 800;
  const spill = () =>
    [h, ...h.querySelectorAll("span")].some(
      (e) => e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 1,
    );
  const over = spill();
  if (s.writingMode !== "horizontal-tb") return null;
  if (size < 32) return over ? null : { before, changed: false };
  if (!tight && !over) return { before, changed: false };
  const dots = [...h.querySelectorAll("span span")];
  const nested =
    dots.length === 1 &&
    getComputedStyle(dots[0]).display === "inline" &&
    parseFloat(getComputedStyle(dots[0]).marginLeft) > 0 &&
    /^[.!?]+$/.test(dots[0].textContent.trim());
  if (nested) dots[0].style.setProperty("margin-left", "0", "important");
  const short = parseFloat(s.lineHeight) / size < 0.95;
  if (tight) h.style.setProperty("letter-spacing", "-.015em", "important");
  if (short) h.style.setProperty("line-height", "1", "important");
  let lo = 32,
    hi = size;
  const fits = (n) => {
    h.style.setProperty("font-size", n + "px", "important");
    return !spill() && overflow() === 0;
  };
  if (!fits(lo)) return { before, unsupported: true };
  if (fits(hi)) lo = hi;
  else
    for (let i = 0; i < 10; i++) {
      const n = (lo + hi) / 2;
      if (fits(n)) lo = n;
      else hi = n;
    }
  return {
    before,
    changed: true,
    tight,
    nested,
    size,
    cap: Math.max(32, Math.floor(lo * 0.98)),
    short,
  };
}
export async function fitHeading(file, destination) {
  if (!/\.html?$/i.test(file) || !/\.html?$/i.test(destination))
    throw Error("Use trusted standalone HTML and a new HTML path");
  const source = (await readLimited(file)).toString("utf8");
  if (!/<\/head\s*>/i.test(source)) throw Error("Explicit head required");
  const { views, errors } = await proof(
    file,
    undefined,
    undefined,
    undefined,
    false,
    undefined,
    true,
  );
  const hits = views.filter((v) => v.measurement?.changed);
  if (
    errors.length ||
    !hits.length ||
    views.some((v) => !v.measurement || v.measurement.unsupported)
  )
    throw Error("No safe automatic heading repair. Inspect the layout manually.");
  const spacing = hits.some((v) => v.measurement.tight) ? "letter-spacing:-.015em!important;" : "";
  const ratio = Math.min(...hits.map((v) => (100 * v.measurement.cap) / v.width));
  const cap = Math.max(...hits.map((v) => v.measurement.cap));
  const size = hits.some((v) => v.measurement.cap < v.measurement.size * 0.97)
    ? "font-size:clamp(32px," + ratio.toFixed(3) + "vw," + cap + "px)!important;"
    : "";
  const css =
    "h1{overflow-wrap:anywhere!important;" +
    spacing +
    size +
    (hits.some((v) => v.measurement.short) ? "line-height:1!important;" : "") +
    "}" +
    (hits.some((v) => v.measurement.nested) ? "h1 span span{margin-left:0!important}" : "");
  const result = source.replace(/<\/head\s*>/i, "<style>" + css + "</style></head>");
  await writeFile(destination, result, { flag: "wx" });
  const replay = await proof(destination, undefined, undefined, undefined, false, undefined, true);
  const unresolved =
    replay.errors.length > 0 ||
    replay.views.some(
      (v) =>
        !v.measurement ||
        v.measurement.before ||
        v.measurement.unsupported ||
        v.measurement.changed,
    );
  const checked = await proof(destination);
  return {
    before: views.map((v) => [v.width, v.measurement.before]),
    after: replay.views.map((v) => [v.width, v.measurement?.before]),
    status: unresolved ? "investigate" : checked.status,
    hold: unresolved || checked.status !== "visual-review-required",
  };
}

// A screen-only reading view for simple slide decks. Print and desktop rules stay intact.
export async function reflowSlides(file, destination, count, previous) {
  if (
    ![file, destination].every((f) => /\.html?$/i.test(f)) ||
    !Number.isInteger(count) ||
    count < 2 ||
    count > 12
  )
    throw Error("Expected HTML and 2-12 slides");
  const source = (await readLimited(file)).toString("utf8");
  if (
    !/<\/head\s*>/i.test(source) ||
    !/<main\b/i.test(source) ||
    (source.match(/<section\b[^>]*\bclass=["']slide(?:\s|["'])/gi) ?? []).length !== count
  )
    throw Error("Unsupported slide structure");
  const prior = previous ?? (await proof(file, count, undefined, undefined, true));
  const mobile = prior.views[0];
  if (!mobile.overflow && !mobile.slides.overlaps.length && !mobile.slides.smallText.length)
    throw Error("No mobile repair indicated");
  const style = `<style>@media screen and (max-width: 759px){
 main:has(>section.slide){width:100%!important;min-width:0!important;margin:0 auto!important;box-sizing:border-box}
 main>section.slide{box-sizing:border-box;aspect-ratio:auto!important;min-width:0!important;height:auto!important;max-height:none!important;padding:5vw!important;overflow:visible!important}
 main>section.slide :is(h1,h2){font-size:clamp(32px,9vw,55px)!important;line-height:1.06!important;letter-spacing:-.015em!important;margin-block:1rem!important}
 main>section.slide>:is(svg,footer,.foot){position:static!important;transform:none!important;width:100%!important;height:auto!important;margin-block:1rem!important}
 main>section.slide>svg{max-height:35vh!important}
 main>section.slide>:is(div,section,article):not([aria-hidden=true]){grid-template-columns:minmax(0,1fr)!important;gap:1rem!important}
 main>section.slide>div[aria-hidden=true]{position:relative!important;inset:auto!important;width:100%!important;height:32vw!important;overflow:clip}
 main>section.slide>:is(header,footer){flex-wrap:wrap;gap:.5rem}
 main>section.slide li:has(>span:first-child:nth-last-child(2)){grid-template-columns:auto minmax(0,1fr)!important;column-gap:.75rem!important}
 main>section.slide>p{width:auto!important}
 main>section.slide :is(header,footer,header span,footer span,small,li b,div>strong,.caption,.eyebrow){font-size:.875rem!important;line-height:1.35!important}
 main>section.slide>:is(.layout,.split,.ask){grid-template-columns:minmax(0,1fr)!important;flex-direction:column!important;gap:1rem!important}
 main>section.slide :is(.number){font-size:3.5rem!important;line-height:1!important;letter-spacing:normal!important}
 main>section.slide :is(p,li,.step){font-size:1rem!important;line-height:1.4!important}
 main>section.slide :is(small,.foot){font-size:.8rem!important;line-height:1.3!important;flex-wrap:wrap}
}</style>`;
  await writeFile(destination, source.replace(/<\/head\s*>/i, style + "</head>"), { flag: "wx" });
  const after = await proof(destination, count, undefined, undefined, true);
  return {
    status: after.status,
    hold: after.status !== "visual-review-required",
    pages: after.pages,
    views: after.views.map((v) => ({ width: v.width, overflow: v.overflow, slides: v.slides })),
  };
}
