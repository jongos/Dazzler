// Compare host-authored design instructions, never execute or publish their text.
import { createHash } from "node:crypto";
const axes = ["lead", "structure", "journey", "material", "rhythm"];
function text(s) {
  if (typeof s !== "string" || !s.trim() || s.length > 4000)
    throw Error("Expected nonempty prompt text");
  return s.trim();
}
function fields(o, keys) {
  if (
    !o ||
    typeof o !== "object" ||
    Array.isArray(o) ||
    Object.keys(o).some((k) => !keys.includes(k))
  )
    throw Error("Invalid prompt fields");
}
function shape(o, partial = false) {
  fields(o, axes);
  const out = {};
  for (const k of axes) {
    if (partial && !Object.hasOwn(o, k)) continue;
    const tag = [...words(text(o[k]).normalize("NFKC"))].join(" ");
    if (!tag || tag.length > 100) throw Error("Invalid design axis");
    out[k] = tag;
  }
  return out;
}
function words(s) {
  return new Set(
    text(s)
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu) ?? [],
  );
}
function overlap(a, b) {
  const x = words(a),
    y = words(b);
  return [...x].filter((w) => y.has(w)).length / Math.max(1, Math.min(x.size, y.size));
}
const retry = () => ({ status: "regenerate" });
export function internalPrompt(input, mode) {
  const result = select(input, mode);
  // Accidental serialization of the private result must not expose the brief or outcome.
  Object.defineProperty(result, "toJSON", { value: () => undefined });
  return result;
}
function select(input, mode) {
  if (!["new", "existing", "audit", "inspect"].includes(mode)) throw Error("Invalid design mode");
  if (input === undefined) return { status: "prepare", mode };
  if (mode === "inspect") throw Error("Identify new or existing work first");
  fields(input, [
    "request",
    "audience",
    "task",
    "constraints",
    "baseline",
    "default",
    "history",
    "locks",
    "options",
  ]);
  const {
    request,
    audience,
    task,
    constraints,
    baseline,
    options,
    locks: rawLocks = {},
    history = [],
  } = input;
  const brief = { request: text(request), audience: text(audience), task: text(task) };
  if (!Array.isArray(constraints) || constraints.length > 64)
    throw Error("Invalid prompt constraints");
  brief.constraints = constraints.map(text);
  if (mode !== "new") {
    if (
      options !== undefined ||
      input.default !== undefined ||
      input.locks !== undefined ||
      input.history !== undefined
    )
      throw Error("Preserve the existing design");
    fields(baseline, ["evidence", "structure", "visual", "behavior", "change"]);
    const current = Object.fromEntries(
      ["evidence", "structure", "visual", "behavior"].map((k) => [k, text(baseline[k])]),
    );
    return {
      status: mode === "audit" ? "audit" : "continue",
      prompt: {
        brief,
        current,
        scope: text(baseline.change),
        instruction:
          mode === "audit"
            ? "Review only. Do not edit."
            : "Preserve current decisions outside the requested change. Compare the result with the source.",
      },
    };
  }
  if (baseline !== undefined) throw Error("Use existing direction for continuing work");
  const obvious = shape(input.default),
    locks = shape(rawLocks, true);
  if (!Array.isArray(history) || history.length > 12) throw Error("Invalid prompt history");
  const previous = history.map((h) => shape(h));
  if (!Array.isArray(options) || options.length !== 3)
    throw Error("Need exactly three prompt guidelines");
  const free = axes.filter((k) => !(k in locks));
  const distance = (a, b) =>
    free.reduce((n, k) => n + (a[k] !== b[k] ? (axes.indexOf(k) < 3 ? 2 : 1) : 0), 0);
  const guides = options.map((o) => {
    fields(o, [
      "id",
      "shape",
      "opening",
      "organization",
      "art",
      "adapt",
      "anchor",
      "checks",
      "usable",
    ]);
    const normalized = shape(o.shape);
    const guide = Object.fromEntries(
      ["id", "opening", "organization", "art", "adapt", "anchor"].map((k) => [k, text(o[k])]),
    );
    if (
      typeof o.usable !== "boolean" ||
      !Array.isArray(o.checks) ||
      o.checks.length !== constraints.length ||
      o.checks.some((v) => typeof v !== "boolean")
    )
      throw Error("Check usability and every constraint");
    return {
      ...guide,
      shape: normalized,
      eligible:
        o.usable &&
        o.checks.every(Boolean) &&
        Object.keys(locks).every((k) => normalized[k] === locks[k]),
    };
  });
  if (new Set(guides.map((g) => g.id)).size !== 3) throw Error("Duplicate prompt id");
  if (!free.length && guides.every((g) => g.eligible))
    return {
      status: "constrained",
      prompt: { brief, locks, instruction: "Honor the fixed design. Do not invent variation." },
    };
  for (const g of guides) {
    if (!g.eligible) return retry();
    if (
      !words(g.anchor).size ||
      ![brief.request, ...brief.constraints].some((s) =>
        s.toLowerCase().includes(g.anchor.toLowerCase()),
      ) ||
      ![g.opening, g.organization, g.art].join(" ").toLowerCase().includes(g.anchor.toLowerCase())
    )
      return retry();
  }
  const core = free.filter((k) => axes.indexOf(k) < 3);

  for (let i = 0; i < 3; i++)
    for (let j = 0; j < i; j++) {
      const a = guides[i],
        b = guides[j],
        diff = free.filter((k) => a.shape[k] !== b.shape[k]);
      const key = (g) => [g.opening, g.organization, g.art, g.adapt].join(" ");
      if (
        // Different shape labels alone cannot establish different organization.
        (free.includes("structure") &&
          free.includes("journey") &&
          overlap(a.organization, b.organization) >= 0.65 &&
          overlap(a.adapt, b.adapt) >= 0.65) ||
        diff.length < Math.min(4, free.length) ||
        core.filter((k) => diff.includes(k)).length < Math.min(2, core.length) ||
        (free.includes("structure") &&
          free.includes("journey") &&
          overlap(a.organization, b.organization) >= 0.85) ||
        overlap(key(a), key(b)) >= 0.8 ||
        (core.length &&
          overlap(a.opening, b.opening) >= 0.8 &&
          overlap(a.organization, b.organization) >= 0.8)
      )
        return retry();
    }
  const ranked = guides
    .map((g) => {
      const peers = guides.filter((h) => h !== g).map((h) => distance(g.shape, h.shape));
      const nearest = Math.min(...[obvious, ...previous].map((h) => distance(g.shape, h)));
      return { id: g.id, nearest, separation: Math.min(...peers), total: peers[0] + peers[1] };
    })
    .sort((a, b) => b.nearest - a.nearest || b.separation - a.separation || b.total - a.total);
  const leader = ranked[0];
  const tied = ranked.filter(
    (r) =>
      r.nearest === leader.nearest &&
      r.separation === leader.separation &&
      r.total === leader.total,
  );
  // Resolve exact ties reproducibly without rewarding input order, prose length or IDs.
  const key = (r) =>
    createHash("sha256")
      .update(
        JSON.stringify([brief, ...axes.map((k) => guides.find((g) => g.id === r.id).shape[k])]),
      )
      .digest("hex");
  const best = tied.sort((a, b) => key(a).localeCompare(key(b)))[0];
  const { eligible, ...direction } = guides.find((g) => g.id === best.id);
  return {
    status: "selected",
    prompt: {
      brief,
      direction,
      instruction:
        "Apply the shared constraints first. Implement this direction without blending alternatives. Verify against the brief.",
    },
  };
}
