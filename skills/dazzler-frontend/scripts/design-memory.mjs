// Project-local hints. Keep authority with the approved source and current task.
import { createHash, randomBytes } from "node:crypto";
import { lstat, realpath, mkdir, open, rename, unlink } from "node:fs/promises";
import path from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";
import { readLimited } from "./runtime.mjs";

const hash = (...parts) => createHash("sha256").update(JSON.stringify(parts)).digest("hex");
const digest = (v) => typeof v === "string" && /^[0-9a-f]{64}$/.test(v);
const exact = (o, keys) =>
  o &&
  typeof o === "object" &&
  !Array.isArray(o) &&
  Object.keys(o).length === keys.length &&
  keys.every((k) => Object.hasOwn(o, k));
const dirName = ".dazzler-local",
  limit = 12;
const sources = ["DESIGN.md", "MASTER.md", "design-system.json", "tokens.css", "components.json"];
const media = [
  "interface",
  "website",
  "application",
  "document",
  "slides",
  "chart",
  "illustration",
];
const medium = (t) => t.composition?.medium ?? t.kind ?? "interface";
const segment = (t) => hash(medium(t), t.composition?.activity ?? "");
const normalize = (v) =>
  [
    ...new Set(
      v
        .normalize("NFKC")
        .toLowerCase()
        .match(/[\p{L}\p{N}]+/gu) ?? [],
    ),
  ].join(" ");
const axis = (state, i, v) => hash(state.salt, i, normalize(v));
function valid(state, root) {
  return (
    exact(state, ["schema", "project", "salt", "approved", "recent"]) &&
    state.schema === 1 &&
    digest(state.salt) &&
    state.project === hash(root, state.salt) &&
    Array.isArray(state.approved) &&
    state.approved.length <= media.length &&
    new Set(state.approved.map((a) => a.medium)).size === state.approved.length &&
    state.approved.every(
      (a) => exact(a, ["medium", "source"]) && media.includes(a.medium) && digest(a.source),
    ) &&
    Array.isArray(state.recent) &&
    state.recent.length <= limit &&
    state.recent.every(
      (r) =>
        exact(r, ["segment", "shape", "receipt"]) &&
        digest(r.receipt) &&
        digest(r.segment) &&
        Array.isArray(r.shape) &&
        [3, 5].includes(r.shape.length) &&
        r.shape.every(digest),
    )
  );
}
async function stat(file) {
  try {
    return await lstat(file);
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
    return null;
  }
}
async function regular(file, bytes) {
  const info = await stat(file);
  if (!info) return null;
  if (!info.isFile() || info.nlink !== 1 || info.size > bytes) throw Error("Unsafe local evidence");
  return await readLimited(file, bytes);
}
async function fingerprint(root) {
  const parts = [];
  for (const file of sources) {
    const data = await regular(path.join(root, file), 196608);
    if (data?.length && file === "MASTER.md" && parts.some(([f]) => f === "DESIGN.md")) return null;
    if (data?.length) parts.push([file, createHash("sha256").update(data).digest("hex")]);
  }
  return parts.length
    ? {
        combined: hash(...parts),
        includes: (revision) => parts.some(([, value]) => value === revision),
      }
    : null;
}
async function location(directory) {
  const root = path.resolve(directory);
  if (
    root === homedir() ||
    root === path.parse(root).root ||
    root.startsWith("\\\\") ||
    (await realpath(root)) !== root
  )
    throw Error("Use a local project");
  const skill = await realpath(fileURLToPath(new URL("../", import.meta.url)));
  if (path.basename(path.dirname(skill)) === "skills" && root === path.dirname(path.dirname(skill)))
    throw Error("No memory in the skill checkout");
  const relative = path.relative(skill, root);
  if (
    !relative ||
    (!relative.startsWith(".." + path.sep) && relative !== ".." && !path.isAbsolute(relative))
  )
    throw Error("Outside skill only");
  const dir = path.join(root, dirName),
    info = await stat(dir);
  if (info && (!info.isDirectory() || (await realpath(dir)) !== dir))
    throw Error("Unlinked project storage required");
  return { root, dir, file: path.join(dir, "memory.json"), exists: !!info };
}
async function checkGuard(place) {
  const guard = await regular(path.join(place.dir, ".gitignore"), 32);
  if (guard?.toString() !== "*\n") throw Error("Unmanaged directory");
}
async function readState(place) {
  if (!place.exists) return null;
  await checkGuard(place);
  const data = await regular(place.file, 16384);
  if (!data) return null;
  const state = JSON.parse(data);
  if (!valid(state, place.root)) throw Error("Ignore incompatible memory");
  return state;
}

// No automatic discovery outside the working root, and no raw records in plans.
export async function projectMemory(directory = process.cwd()) {
  if (process.env.DAZZLER_MEMORY === "off") return;
  try {
    const place = await location(directory);
    const state = await readState(place);
    if (!state) return;
    const cache = new Map();
    function recent(task) {
      const id = segment(task);
      if (!cache.has(id))
        cache.set(
          id,
          state.recent.filter((r) => r.segment === id).map((r) => r.shape),
        );
      return cache.get(id);
    }
    const source = state.approved.length ? await fingerprint(place.root) : null;
    return {
      matches(task) {
        return (
          !!source &&
          state.approved.some(
            (a) => a.medium === medium(task) && a.source === hash(state.salt, source.combined),
          )
        );
      },
      repeats(task, shape) {
        const tags = shape.map((v, i) => axis(state, i, v));
        return recent(task).some((s) => tags.filter((v, i) => s[i] === v).length >= 2);
      },
      distance(task, values, free) {
        const tags = values.map((v, i) => axis(state, i, v));
        return Math.min(
          Infinity,
          ...recent(task).map((s) =>
            tags.reduce(
              (n, v, i) => n + (free[i] && i < s.length && s[i] !== v ? (i < 3 ? 2 : 1) : 0),
              0,
            ),
          ),
        );
      },
    };
  } catch {
    return { unavailable: true };
  }
}

export function checkShape(memory, task, finalShape) {
  if (!observed(finalShape)) throw Error("Provide the rendered roles");
  return {
    status: memory?.unavailable
      ? "unavailable"
      : memory?.repeats?.(task, finalShape.slice(0, 3))
        ? "inspect-repetition"
        : "no-match",
    verified: false,
  };
}

function observed(finalShape) {
  if (finalShape !== undefined) {
    if (
      !Array.isArray(finalShape) ||
      ![3, 5].includes(finalShape.length) ||
      !finalShape.every((x) => typeof x === "string" && x.length <= 100 && normalize(x))
    )
      throw Error("Expected three or five observed roles");
    return finalShape;
  }
  return null;
}

async function create(file, data) {
  const handle = await open(file, "wx", 0o600);
  try {
    await handle.writeFile(data);
    await handle.sync();
  } finally {
    await handle.close();
  }
}
async function store(directory, task, roles, approved, report) {
  let place = await location(directory);
  const source = approved ? await fingerprint(place.root) : null;
  if (approved && !source?.includes(task.record.revision)) return "skipped";
  if (!source && !roles) return "skipped";
  if (!place.exists) {
    await mkdir(place.dir, { mode: 0o700 });
    await create(path.join(place.dir, ".gitignore"), "*\n");
    place = await location(directory);
  }
  await checkGuard(place);
  const lock = path.join(place.dir, "write.lock");
  const handle = await open(lock, "wx", 0o600);
  try {
    const salt = randomBytes(32).toString("hex");
    const state = (await readState(place)) ?? {
      schema: 1,
      project: hash(place.root, salt),
      salt,
      approved: [],
      recent: [],
    };
    const before = JSON.stringify(state);
    if (source) {
      if ((await fingerprint(place.root))?.combined !== source.combined) return "unavailable";
      const m = medium(task);
      state.approved = state.approved.filter((a) => a.medium !== m);
      state.approved.push({ medium: m, source: hash(state.salt, source.combined) });
    }
    if (roles) {
      // A history-dependent tie can flip on reassessment. One target revision gets one entry.
      const receipt = hash(state.salt, segment(task), report.target, report.revision);
      if (state.recent.some((r) => r.receipt === receipt)) return "unchanged";
      const item = {
        segment: segment(task),
        receipt,
        shape: roles.map((v, i) => axis(state, i, v)),
      };
      state.recent = [
        item,
        ...state.recent.filter(
          (r) =>
            r.segment !== item.segment ||
            r.shape.slice(0, 3).join() !== item.shape.slice(0, 3).join(),
        ),
      ].slice(0, limit);
    }
    if (!valid(state, place.root)) throw Error("Invalid state");
    if (JSON.stringify(state) === before) return "unchanged";
    const temp = path.join(place.dir, randomBytes(12).toString("hex") + ".tmp");
    await create(temp, JSON.stringify(state) + "\n");
    try {
      if (!(await location(directory)).exists) throw Error("Project changed");
      await rename(temp, place.file);
    } catch (e) {
      await unlink(temp);
      throw e;
    }
    return "saved";
  } finally {
    await handle.close();
    await unlink(lock);
  }
}

// Only the assessed final artifact can contribute. Never save previews or prompts.
export async function remember(directory, report, plan, finalShape) {
  const t = plan.task;
  const provided = observed(finalShape);
  if (
    process.env.DAZZLER_MEMORY === "off" ||
    report.status !== "evidence-complete" ||
    plan.readOnly ||
    t.scope !== "substantial" ||
    t.delivery === "draft"
  )
    return "skipped";
  const approved =
    t.record &&
    !t.record.changes.length &&
    plan.execution.reuse.action === "reuse" &&
    !plan.execution.explore;
  let roles = null;
  if (plan.execution.explore) {
    const c = plan.creative;
    if (["revise", "interpret", "tie"].includes(c?.status)) return "skipped";
    roles =
      provided ??
      (c?.status === "preferred" && c.revision === report.revision
        ? t.creative.reviews.find((r) => r.id === c.preferred)?.shape
        : null);
  }
  if (!approved && !roles) return "skipped";
  if (roles?.some((x) => !normalize(x))) return "skipped";
  try {
    return await store(directory, t, roles, approved, report);
  } catch {
    return "unavailable";
  }
}
