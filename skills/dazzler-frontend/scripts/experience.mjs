import { mediumProfile } from "./medium.mjs";
const modes = {
  operate: [
    "item → action → outcome",
    "precise",
    "Keep frequent controls beside the item. Defer configuration.",
  ],
  compare: [
    "differences → criteria → detail",
    "analytical",
    "Align alternatives and keep units visible.",
  ],
  decide: ["decision → evidence → conditions", "assured", "Show consequences before commitment."],
  discover: ["subject → promise → entry", "inviting", "Show meaningful choices before filters."],
  read: [
    "opening → argument → sources",
    "reflective",
    "Protect reading flow. Defer secondary navigation.",
  ],
  understand: ["question → pattern → exception", "clear", "Keep caveats beside evidence."],
};
export function experience(task, composition, readOnly) {
  const medium = mediumProfile(task.kind);
  const activity =
    composition?.activity ??
    (task.features.includes("data")
      ? "compare"
      : ({
          interface: "operate",
          document: "read",
          slides: task.editorial ? "decide" : "understand",
        }[task.kind] ?? "understand"));
  const [attention, tone, disclosure] = modes[activity] ?? modes.understand;
  return {
    attention,
    disclosure,
    provisionalTone: tone,
    audience: task.creative?.audience,
    guidance: medium
      ? "Keep the audience’s task and all source qualifications visible in the finished work."
      : task.features.includes("expertSettings")
        ? "Expose frequent controls and optional shortcuts. Keep safeguards visible."
        : "Label the first step. Reveal advanced choices on demand.",
    preserve:
      readOnly ||
      task.scope === "small" ||
      task.direction === "existing" ||
      composition?.status === "preserve" ||
      !!task.density?.locked,
    verify: medium
      ? "Compare the same task with identical content in the delivered medium. Check the opening and hardest interior or detail after repairs."
      : "Check grouping, visual load, useful facts and choices separately. Measure steps and recovery. Test first impressions independently.",
  };
}
export function observe() {
  const nodes = Array.from(document.querySelectorAll("body *")).slice(0, 3000);
  const visible = (e) => {
    const b = e.getBoundingClientRect();
    return (
      b.width > 0 &&
      b.height > 0 &&
      b.right > 0 &&
      b.left < innerWidth &&
      b.bottom > 0 &&
      b.top < innerHeight &&
      e.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    );
  };
  const shown = nodes.filter(visible);
  const selector =
    "a[href],button,input,select,textarea,summary,[contenteditable=true],[role=button],[role=link],[role=checkbox],[role=switch],[role=tab],[role=combobox]";
  const controls = shown.filter((e) => e.matches(selector));
  const enabled = controls.filter(
    (e) => !e.matches(":disabled,[aria-disabled=true]") && !e.closest("[inert]"),
  );
  const first = enabled.find((e) => e.closest("main,[role=main]")) ?? enabled[0] ?? controls[0];
  const bounds = first?.getBoundingClientRect();
  // Sample across the viewport so many small buttons cannot outweigh the canvas.
  const samples = new Map();
  for (let y = 0; y < 7; y++)
    for (let x = 0; x < 7; x++) {
      let node = document.elementFromPoint(
        ((x + 0.5) * innerWidth) / 7,
        ((y + 0.5) * innerHeight) / 7,
      );
      let color = "rgb(255, 255, 255)";
      while (node) {
        const style = getComputedStyle(node);
        if (style.backgroundImage !== "none" || style.opacity !== "1") {
          color = null;
          break;
        }
        if (style.backgroundColor !== "rgba(0, 0, 0, 0)") {
          color = style.backgroundColor.startsWith("rgb(") ? style.backgroundColor : null;
          break;
        }
        node = node.parentElement;
      }
      if (color) samples.set(color, (samples.get(color) ?? 0) + 1);
    }
  const dominant = [...samples].sort((a, b) => b[1] - a[1])[0];
  const gap = (a, b) =>
    Math.hypot(
      Math.max(0, a.left - b.right, b.left - a.right),
      Math.max(0, a.top - b.bottom, b.top - a.bottom),
    );
  const groupWarnings = [];
  const labels = shown.filter((e) => e.matches("label") && e.control && visible(e.control));
  for (const l of labels.slice(0, 80)) {
    const r = l.getBoundingClientRect(),
      own = gap(r, l.control.getBoundingClientRect());
    if (
      controls
        .slice(0, 150)
        .some(
          (e) =>
            e !== l.control &&
            e.matches("input,textarea,select") &&
            gap(r, e.getBoundingClientRect()) + 8 < own,
        )
    )
      groupWarnings.push(nodes.indexOf(l));
  }
  const text = shown.filter((e) =>
    Array.from(e.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim()),
  );
  const emphasis = text
    .map((e) => {
      const s = getComputedStyle(e);
      return {
        tag: e.tagName,
        position: nodes.indexOf(e),
        size: parseFloat(s.fontSize),
        weight: parseInt(s.fontWeight) || 400,
        top: Math.round(e.getBoundingClientRect().top),
      };
    })
    .sort((a, b) => b.size - a.size || b.weight - a.weight)
    .slice(0, 4);
  return {
    emphasis,
    firstVisibleControl: bounds ? [Math.round(bounds.top), Math.round(bounds.bottom)] : null,
    availableControls: enabled.length,
    surface: dominant?.[1] >= 25 ? dominant[0] : null,
    surfaceSamples: dominant?.[1] ?? 0,
    groupWarnings,
    visibleTextBlocks: text.length,
    visibleControls: controls.length,
    requiredFields: controls.filter((e) => e.required).length,
    visualRegions: shown.filter((e) => e.matches("article,section,aside,figure,form,table")).length,
    limited: nodes.length === 3000 || controls.length > 150 || labels.length > 80,
  };
}
export function compareJourneys(before, after) {
  const delta = {};
  for (const k of ["steps", "fields", "switches", "repeatEntries", "recoverySteps"]) {
    if (![before?.[k], after?.[k]].every((n) => Number.isSafeInteger(n) && n >= 0))
      throw Error("Missing journey counts");
    delta[k] = after[k] - before[k];
  }
  return {
    delta,
    eligible: [before, after].every((x) => x.completed === true && x.safeguards === true),
  };
}
