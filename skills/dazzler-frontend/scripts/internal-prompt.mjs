// Compare host-authored design instructions, never execute or publish their text.
import { mediumProfile } from "./medium.mjs";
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
      .normalize("NFKC")
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu) ?? [],
  );
}
function overlap(a, b) {
  const x = words(a),
    y = words(b);
  return [...x].filter((w) => y.has(w)).length / Math.max(1, Math.min(x.size, y.size));
}
// Cheap capability check before the host invests in three detailed prompts.
// The host supplies equivalent role names. Word overlap can flag repetition,
// but cannot verify a thesis, a user journey or an aesthetic judgment.

const roleAxis = {
  decision: "lead",
  object: "lead",
  organization: "structure",
  interaction: "journey",
  feedback: "journey",
  agency: "journey",
};

const productRoles = Object.keys(roleAxis);

function budget(task) {
  const medium = task.composition?.medium;
  if (task.scope === "small") return 0;
  if (task.kind && task.kind !== "interface") {
    const evidence = task.editorial?.facts?.length ?? 0;
    const tasks = task.composition?.tasks?.length ?? 0;
    return evidence > 3 || tasks > 2
      ? 5
      : evidence > 1 || tasks > 1 || task.features?.includes("data")
        ? 4
        : 3;
  }
  if (
    medium === "application" ||
    (!medium &&
      (task.composition?.activity === "operate" ||
        task.features?.some((k) =>
          ["operationalState", "coordinatedViews", "expertSettings"].includes(k),
        )))
  )
    return 7;
  return 5;
}
function checksPass(values, length) {
  if (!Array.isArray(values) || values.length !== length) throw Error("Invalid constraint checks");
  for (const v of values) if (typeof v !== "boolean") throw Error("Invalid constraint checks");
  return values.every(Boolean);
}

// Resolve the proposed reading order against the validated source. A candidate
// supplies IDs only. A fact and its qualification always travel together.
function evidenceGroups(groups, editorial) {
  if (!editorial?.facts) {
    if (groups !== undefined) throw Error("Evidence groups require editorial evidence");
    return;
  }
  if (!Array.isArray(groups) || !groups.length || groups.length > editorial.facts.length)
    throw Error("Invalid evidence groups");
  const remaining = new Map(editorial.facts.map((f) => [f.id, f]));
  const resolved = Array.from(groups, (group) => {
    if (!Array.isArray(group) || !group.length || group.length > remaining.size)
      throw Error("Invalid evidence group");
    return Array.from(group, (id) => {
      const fact = remaining.get(id);
      if (!fact) throw Error("Unknown or repeated evidence");
      remaining.delete(id);
      return fact;
    });
  });
  if (remaining.size) throw Error("Missing evidence");
  return resolved;
}

function shortlist(pool, task, brief, free) {
  if (!Array.isArray(pool) || pool.length < 3 || pool.length > 10)
    throw Error("Expected three to ten theses");
  const required = task.composition?.tasks?.map((t) => t.id) ?? [];
  const profile = mediumProfile(task.kind);
  // Keep the original host schema compatible. A pool must use one vocabulary.
  const native = profile && pool.some((item) => item && Object.hasOwn(item, profile.roles[0]));
  const roles = native ? profile.roles : productRoles;
  const axis = native
    ? Object.fromEntries(
        roles.map((k, i) => [k, ["lead", "structure", "journey", "structure", "journey"][i]]),
      )
    : roleAxis;
  const structural = native
    ? roles.slice(0, 3)
    : ["decision", "object", "organization", "interaction"];
  const unlocked = roles.filter((k) => free.includes(axis[k]));
  const ids = new Set();
  const candidates = Array.from(pool, (item) => {
    fields(item, [
      "id",
      ...roles,
      "principle",
      "checks",
      "covers",
      "fit",
      ...(native ? ["groups"] : []),
    ]);
    const id = text(item.id);
    if (ids.has(id)) throw Error("Duplicate thesis id");
    ids.add(id);
    const model = Object.fromEntries(roles.map((k) => [k, text(item[k])]));
    if (!roles.every((k) => model[k].length <= 240 && words(model[k]).size))
      throw Error("Invalid thesis role");
    if (native) {
      const groups = evidenceGroups(item.groups, task.editorial);
      if (groups) {
        model.groups = groups.map((g) => g.map((f) => f.id));
        if (
          !free.includes("journey") &&
          model.groups.flat().some((id, i) => id !== task.editorial.facts[i].id)
        )
          throw Error("Preserve the supplied evidence order");
      }
    }
    if (item.principle !== undefined) model.principle = text(item.principle);
    if (!["strong", "adequate", "reject"].includes(item.fit)) throw Error("Invalid task fit");
    const checked = checksPass(item.checks, brief.constraints.length);
    if (
      !Array.isArray(item.covers) ||
      item.covers.length > 24 ||
      !Array.from(item.covers).every((k) => required.includes(k)) ||
      new Set(item.covers).size !== item.covers.length
    )
      throw Error("Invalid task coverage");
    return {
      id,
      model,
      strong: Number(item.fit === "strong"),
      eligible: checked && item.fit !== "reject" && required.every((k) => item.covers.includes(k)),
      key: createHash("sha256")
        .update(JSON.stringify(unlocked.map((k) => model[k])))
        .digest("hex"),
    };
  })
    .filter((c) => c.eligible)
    .sort((a, b) => a.key.localeCompare(b.key));

  // Group membership and reading order can be locked independently.
  const membership = (c) =>
    JSON.stringify(c.model.groups.map((g) => JSON.stringify([...g].sort())).sort());
  if (native && task.editorial?.facts && !free.includes("structure")) {
    if (new Set(candidates.map(membership)).size > 1) throw Error("Preserve evidence grouping");
  }
  // Keep only observable distinctions on unlocked axes. Different metaphors
  // never earn credit. Cache distances once for at most 45 pairs.
  const core = axes.slice(0, 3).filter((k) => free.includes(k));
  const distances = candidates.map((a, i) =>
    candidates.slice(0, i).map((b) => {
      const differences = new Set();
      let distance = 0;
      for (const k of unlocked) {
        const similarity = overlap(a.model[k], b.model[k]);
        if (similarity >= 0.65) continue;
        if (structural.includes(k)) differences.add(axis[k]);
        distance++;
      }
      // Moving intact blocks can change the opener and apparent sequence
      // together. Count that as one move when their organization is unchanged.
      if (
        native &&
        a.model.groups &&
        free.includes("structure") &&
        !differences.has("structure") &&
        membership(a) === membership(b) &&
        JSON.stringify(a.model.groups.flat()) !== JSON.stringify(b.model.groups.flat())
      )
        return -1;
      return differences.size >= Math.min(2, core.length) ? distance : -1;
    }),
  );
  let best;
  for (let i = 2; i < candidates.length; i++)
    for (let j = 1; j < i; j++)
      for (let k = 0; k < j; k++) {
        const pairs = [distances[i][j], distances[i][k], distances[j][k]];
        if (Math.min(...pairs) < 0) continue;
        const trio = [candidates[i], candidates[j], candidates[k]];
        // Lexicographic order: task fit, weakest pair, total separation.
        const fit = trio.filter((c) => c.strong).length;
        const nearest = Math.min(...pairs);
        const total = pairs.reduce((sum, n) => sum + n, 0);
        if (
          !best ||
          fit > best.fit ||
          (fit === best.fit &&
            (nearest > best.nearest || (nearest === best.nearest && total > best.total)))
        )
          best = { trio, fit, nearest, total };
      }
  return best?.trio;
}

const retry = () => ({ status: "regenerate" });
export function internalPrompt(input, mode, context = {}, memory) {
  const result = select(input, mode, context, memory);
  // Accidental serialization of the private result must not expose the brief or outcome.
  Object.defineProperty(result, "toJSON", { value: () => undefined });
  return result;
}
function select(input, mode, context, memory) {
  if (!["new", "existing", "audit", "inspect"].includes(mode)) throw Error("Invalid design mode");
  const target = mode === "new" ? budget(context) : 0;
  const profile = mediumProfile(context.kind);
  if (input === undefined) {
    const prepare = { status: "prepare", mode };
    if (target) {
      prepare.thesisTarget = target;
      if (profile) prepare.roles = profile.roles;
    }
    return prepare;
  }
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
    "theses",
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
  brief.constraints = Array.from(constraints, text);
  if (mode !== "new") {
    if (
      input.theses !== undefined ||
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
  const locks = shape(rawLocks, true);
  if (!Array.isArray(history) || history.length > 12) throw Error("Invalid prompt history");
  const previous = Array.from(history, (h) => shape(h));
  const free = axes.filter((k) => !(k in locks));
  const core = free.filter((k) => axes.indexOf(k) < 3);
  let trio;
  if (input.theses !== undefined) {
    if (!target || !core.length) throw Error("Preserve the fixed workflow");
    const requirements = context.composition?.requirements ?? [];
    if (requirements.some((r) => !brief.constraints.includes(r.trim())))
      throw Error("Include every composition requirement in constraints");
    trio = shortlist(input.theses, context, brief, free);
    if (!trio) return retry();
    if (options === undefined)
      return { status: "develop", theses: trio.map(({ id, model }) => ({ id, ...model })) };
  }
  if (!Array.isArray(options) || options.length !== 3)
    throw Error("Need exactly three prompt guidelines");
  const obvious = shape(input.default);
  const distance = (a, b) =>
    free.reduce((n, k) => n + (a[k] !== b[k] ? (axes.indexOf(k) < 3 ? 2 : 1) : 0), 0);
  const guides = Array.from(options, (o) => {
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
    if (typeof o.usable !== "boolean") throw Error("Check usability");
    const checked = checksPass(o.checks, constraints.length);
    const thesis = trio?.find((c) => c.id === guide.id);
    return {
      ...guide,
      ...(thesis ? { thesis: thesis.model } : {}),
      shape: normalized,
      eligible:
        (!trio || thesis !== undefined) &&
        o.usable &&
        checked &&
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
      ![
        brief.request,
        ...brief.constraints,
        ...(context.editorial?.facts?.flatMap((f) => [f.text, f.qualification]) ?? []),
      ].some((s) => s.toLowerCase().includes(g.anchor.toLowerCase())) ||
      ![g.opening, g.organization, g.art].join(" ").toLowerCase().includes(g.anchor.toLowerCase())
    )
      return retry();
  }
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
      const nearest = Math.min(
        ...[obvious, ...previous].map((h) => distance(g.shape, h)),
        memory?.distance?.(
          context,
          axes.map((k) => g.shape[k]),
          axes.map((k) => free.includes(k)),
        ) ?? Infinity,
      );
      return {
        id: g.id,
        fit: trio?.find((c) => c.id === g.id)?.strong ?? 0,
        nearest,
        separation: Math.min(...peers),
        total: peers[0] + peers[1],
      };
    })
    .sort(
      (a, b) =>
        b.fit - a.fit || b.nearest - a.nearest || b.separation - a.separation || b.total - a.total,
    );
  const leader = ranked[0];
  const tied = ranked.filter(
    (r) =>
      r.fit === leader.fit &&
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
  const grouped = direction.thesis?.groups
    ? evidenceGroups(direction.thesis.groups, context.editorial)
    : undefined;
  // Never replace a public editorial plan with private selection data.
  const reading = grouped
    ? structuredClone({
        decision: context.editorial.decision,
        groups: grouped,
        display: context.editorial.display,
        next: context.editorial.next,
      })
    : undefined;
  return {
    status: "selected",
    prompt: {
      brief,
      direction,
      ...(reading ? { reading } : {}),
      instruction: profile
        ? "Follow the selected relationship. " + profile.verify
        : trio
          ? "Preserve the selected decision, grouping, action and feedback through both previews. Check all required outcomes before styling and after repair."
          : "Apply the shared constraints first. Implement this direction without blending alternatives. Verify against the brief.",
    },
  };
}
