import { structuralCandidate } from "./structural.mjs";
import { createHash } from "node:crypto";
import { communication } from "./clarity.mjs";
import { hierarchy, continuity, repairKind } from "./continuity.mjs";
import { proof, proofPair, screenPair } from "./proof.mjs";
import { projectMemory } from "./design-memory.mjs";
import { planWorkflow } from "./workflow.mjs";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createOutput, readJSON, readLimited } from "./runtime.mjs";
import { pathToFileURL } from "node:url";

// Pair identity comparisons stay in process, outside the JSON receipt.
const evidence = new WeakMap();
export function launch(task, memory) {
  if (!task || typeof task !== "object" || Array.isArray(task))
    throw Error("Invalid workflow task");
  const { participation = "automatic", communication: preferences, ...rest } = task;
  if (!["automatic", "dashboard", "questionnaire"].includes(participation))
    throw Error("Invalid participation");
  const settings = communication(preferences);
  const plan = planWorkflow(rest, undefined, memory);
  if (participation !== "automatic")
    return {
      participation,
      reference: "design-controls.md",
      next:
        participation === "dashboard"
          ? "Offer local controls before design. Fall back to the brief questionnaire."
          : "Ask once before design. Skip settled questions.",
    };
  return {
    ...(preferences !== undefined ? { communication: settings } : {}),
    ...plan.execution,
    mode: plan.execution.level,
    decision: plan.creative?.status,
    preferred: plan.creative?.preferred,
    reason: plan.creative?.reason,
    refine: plan.creative?.refine,
  };
}
// Keep a suspect render out of the delivery path even if its alternative passes.
export function disposition(r) {
  const repairs = [];
  if (r.errors) repairs.push("runtime");
  if (r.expected && r.pages !== r.expected) repairs.push("pagination");
  for (const v of r.views) {
    const add = (reason) => repairs.push(v.width + " " + reason);
    if (v.overflow) add("overflow");
    for (const test of v.structure?.failures ?? []) add("reflow " + test);
    for (const reason of v.structure?.responsive ?? []) add(reason);
    if (v.failures) add("inspect clipping/errors");
    for (const x of v.slides?.overlaps ?? []) add("slide " + x.slide + " text collision");
    for (const x of v.slides?.smallText ?? [])
      add("slide " + x.slide + " tiny text: reflow or offer readable detail without shrinking");
    if (v.paint.issues.length) add("inspect lettering");
    if (v.perception.groupWarnings.length) add("grouping");
  }
  return {
    repairs,
    stage: repairs.length
      ? "repair"
      : r.status === "visual-review-required"
        ? "inspect"
        : "incomplete",
  };
}
export async function check(
  files,
  pages,
  destination,
  slides = false,
  original = false,
  repair = original,
  wire = false,
) {
  if (repair && !destination && !original)
    throw Error("Automatic repair requires --save new-folder");
  if (original && (files.length !== 2 || !destination))
    throw Error("Original work requires two previews and --save new-folder");
  if (slides && !pages) throw Error("Provide the slide count");
  if (files.length < 1 || files.length > 2 || files.some((f) => !/[.]html?$/i.test(f)))
    throw Error("Provide one or two trusted HTML files");
  const paired = files.length === 2;
  const folder = destination === undefined ? undefined : await createOutput(destination);
  const captures = [];
  const save =
    folder &&
    (async (label, width, bytes) => {
      const file = join(folder, label + "-" + width + ".png");
      await writeFile(file, bytes, { flag: "wx" });
      captures.push(file);
    });
  const result = paired
    ? await proofPair(...files, pages, save, slides, wire)
    : await proof(
        files[0],
        pages,
        undefined,
        save && ((w, png) => save("A", w, png)),
        slides,
        undefined,
        false,
        wire,
      );
  const previews = result.previews ?? [result];
  const changed = await staleFiles(
    files,
    previews.map((r) => r.sha256),
  );
  let hold = changed || !["visual-review-required", "compare"].includes(result.status);
  const candidates = [];
  let treatmentTrial;
  if (
    original &&
    repair &&
    !changed &&
    !pages &&
    result.status !== "duplicate" &&
    !previews.some((r) => r.errors)
  ) {
    for (const [i, r] of previews.entries()) {
      if (
        r.errors ||
        r.views.some(
          (v) =>
            v.blocked ||
            v.overflow ||
            !v.layout.trial ||
            v.signature.fonts?.heading?.custom !== false,
        )
      )
        continue;
      const label = i ? "B" : "A";
      const path = join(folder, label + "-type.html");
      try {
        const { tryTreatment, appliedTrial } = await import("./treatments.mjs");
        const trial = await tryTreatment(files[i], path, r);
        if (!trial) continue;
        const revised = await proof(path, undefined, undefined, (w, png) =>
          save(label + "-type", w, png),
        );
        const changes = continuity(r, revised, previews[1 - i]);
        const applied = appliedTrial(trial, r, revised);
        const status =
          !applied || revised.status !== "visual-review-required" || changes.length
            ? "review-changes"
            : "inspect";
        treatmentTrial = {
          label,
          path,
          ...trial,
          status,
          applied,
          changes,
          hash: revised.sha256,
          repairs: disposition(revised).repairs,
          readingFonts: revised.views.map((v) => v.signature.fonts.body),
          fonts: revised.views.map((v) => v.signature.fonts.heading),
          coverage: revised.status,
        };
      } catch {
        treatmentTrial = { label, status: "unavailable" };
      }
      break;
    }
  }
  if (repair && folder && !changed) {
    for (const [i, r] of previews.entries()) {
      const group =
        i === 1 &&
        original &&
        !pages &&
        result.status === "reconsider" &&
        result.layouts.some((l) => l.neutral === "similar") &&
        r.views.every((v) => v.structure.groupTrial && !v.structure.limited);
      const kind = repairKind(r, slides) ?? (group ? "group" : null);
      if (!kind) continue;
      const label = i ? "B" : "A";
      const path = join(folder, label + "-candidate.html");
      try {
        const { fitHeading, reflowSlides } = await import("./fit-heading.mjs");
        const attempt =
          kind === "wrap" || kind === "group"
            ? await structuralCandidate(files[i], path, r.sha256, kind, r.views)
            : kind === "slides"
              ? await reflowSlides(files[i], path, pages, r)
              : await fitHeading(files[i], path);
        const revised = await proof(
          path,
          pages,
          undefined,
          (w, png) => save(label + "-candidate", w, png),
          slides,
        );
        const changes = continuity(r, revised, previews[1 - i]);
        const recheck = paired ? screenPair(previews[1 - i], revised) : undefined;
        candidates.push({
          recheck,
          label,
          path,
          kind,
          changes,
          coverage: revised.status,
          unmeasured: revised.views.reduce((n, v) => n + v.unchecked, 0),
          hash: revised.sha256,
          repairs: disposition(revised).repairs,
          status:
            attempt.hold ||
            (kind === "group" && recheck.status !== "compare") ||
            revised.status !== "visual-review-required"
              ? "blocked"
              : changes.length
                ? "review-changes"
                : "inspect",
        });
      } catch (error) {
        candidates.push({ label, kind, status: "blocked", reason: error.message });
      }
    }
  }
  const stale =
    changed ||
    (!!(treatmentTrial || candidates.length) &&
      (await staleFiles(
        files,
        previews.map((r) => r.sha256),
      )));
  hold ||= stale;
  const report = {
    hold,
    treatmentTrial,
    captures,
    comparison: paired ? result.status : "not-run",
    candidates,
    status: stale ? "stale" : result.status,
    layouts: result.layouts,
    mobileCollapse:
      result.layouts?.some((l) => l.width === 390 && l.neutral === "similar") &&
      result.layouts.some((l) => l.width === 1440 && l.neutral === "different"),
    outputs: (result.previews ?? [result]).map((r) => ({
      ...disposition(r),
      hash: r.sha256,
      pages: r.pages,
      errors: r.errors,
      views: r.views.map((v) => ({
        width: v.width,
        hierarchy: hierarchy(v),
        structure: v.structure,
        copy: v.copy,
        fonts: v.signature.fonts,
        ...(v.layout.firstMainControl?.[0] >= v.height
          ? { attention: "First main control below fold. Check the intended first task." }
          : {}),
        slides: v.slides,
        overflow: v.overflow,
        flags: v.failures,
        examples: v.sample.slice(0, 3).map((f) => [f.check, f.selector]),
        limited: v.paint.limited || v.truncated || v.perception.limited,
        paint: v.paint.issues.slice(0, 4),
        unmeasured: v.unchecked,
        blocked: v.blocked,
        groups: v.perception.groupWarnings.slice(0, 3),
      })),
    })),
    ...(result.layouts?.some((v) => v.style?.revisitTreatment)
      ? {
          treatment:
            "Check that shared color and type serve this project. Preserve locked systems. Do not count recoloring as a new composition.",
        }
      : {}),
    ...(result.status === "duplicate" || result.layouts?.some((v) => v.similarity === "similar")
      ? {
          composition:
            "Rework the alternative around a different first task or content relationship. Recompare both. Changing only scale, color or decoration is insufficient. Explain any required consistency.",
        }
      : {}),
    ...((result.previews ?? [result]).some((r) =>
      r.views.some((v) => v.overflow || v.paint.issues.some((i) => i.tag === "H1")),
    )
      ? {
          heading:
            "For an unlocked display title try --fit-heading source.html candidate.html. Inspect and recheck the candidate before adopting.",
        }
      : {}),
    ...(slides && hold
      ? {
          mobile:
            "Never expand a mobile deck beyond the viewport. Try --reflow-slides source.html candidate.html count for unlocked main > .slide sections. Verify all states.",
        }
      : {}),
    ...(previews.some((r) => r.views.some((v) => v.copy.findings.length))
      ? {
          copyReview:
            "Review flagged copy in context. Retain safeguards, labels and approved wording. Recheck after authorized edits.",
        }
      : {}),
    delivery: hold ? "blocked" : "manual-review",
    next: stale
      ? "Source changed during rendering. Rerun the current revision."
      : ["duplicate", "reconsider"].includes(result.status)
        ? "Change the entry point and grouping. Recompare unless an approved structure requires consistency."
        : hold
          ? "Do not sign off. Fix confirmed defects and rerun the selected file. Explain false alarms with render evidence. Report unresolved holds as draft."
          : "Inspect screenshots and test the journey. Confirm the visual idea belongs to this brief.",
  };
  evidence.set(report, previews);
  return report;
}
export async function staleFiles(files, hashes) {
  if (files.length !== hashes.length) return true;
  for (const [i, file] of files.entries()) {
    if (
      createHash("sha256")
        .update(await readLimited(file))
        .digest("hex") !== hashes[i]
    )
      return true;
  }
  return false;
}
// Verify the actual deliverable independently. A clean final cannot erase a skipped comparison.
export async function finish(files, pages, destination, slides = false, locked = false) {
  if (files.length !== 3 || !destination || files.some((f) => !/[.]html?$/i.test(f)))
    throw Error("Provide two trusted previews, a final HTML file and --save new-folder");
  const dir = await createOutput(destination);
  const pair = await check(
    files.slice(0, 2),
    pages,
    join(dir, "pair"),
    slides,
    true,
    !locked,
    true,
  );
  const final = await check([files[2]], pages, join(dir, "final"), slides, false, !locked, true);
  const stale = await staleFiles(
    files,
    [...pair.outputs, ...final.outputs].map((r) => r.hash),
  );
  const [selected, alternate] = evidence.get(pair);
  const [rendered] = evidence.get(final);
  const changes = continuity(selected, rendered, alternate);
  const hold = stale || pair.hold || final.hold || changes.length > 0;
  const record = {
    hold,
    stale,
    changes,
    comparison: pair.status,
    final: final.status,
    hash: final.outputs[0].hash,
    previews: pair.outputs.map((x) => x.hash),
    delivery: hold ? "blocked" : "manual-review",
  };
  await writeFile(join(dir, "verification.json"), JSON.stringify(record), { flag: "wx" });
  return { ...record, pair, output: final };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  if (args[0] === "--reflow-slides") {
    if (args.length !== 4) throw Error("Use --reflow-slides source.html candidate.html count");
    const { reflowSlides } = await import("./fit-heading.mjs");
    const result = await reflowSlides(args[1], args[2], Number(args[3]));
    console.log(JSON.stringify(result));
    if (result.hold) process.exitCode = 1;
  } else if (args[0] === "--fit-heading") {
    if (args.length !== 3) throw Error("Use --fit-heading source.html candidate.html");
    const { fitHeading } = await import("./fit-heading.mjs");
    const result = await fitHeading(args[1], args[2]);
    console.log(JSON.stringify(result));
    if (result.hold) process.exitCode = 1;
  } else if (args[0] === "start")
    console.log(JSON.stringify(launch(await readJSON(args[1]), await projectMemory())));
  else {
    const locked = args[0] === "--locked";
    if (locked) args.shift();
    const complete = args[0] === "--finish";
    if (complete) args.shift();
    const auto = args[0] === "--repair";
    if (auto) args.shift();
    const original = args[0] === "--original";
    if (original) args.shift();
    let destination;
    if (args.at(-2) === "--save") {
      destination = args.pop();
      args.pop();
    }
    const pages = /^\d+$/.test(args.at(-1)) ? Number(args.pop()) : undefined;
    const slides = args.at(-1) === "--slides";
    if (slides) args.pop();
    if (complete && (auto || original)) throw Error("Use --finish alone or with --locked");
    const missing = original && args.length === 1 && !!destination;
    const result = complete
      ? await finish(args, pages, destination, slides, locked)
      : await check(
          args,
          pages,
          destination,
          slides,
          original && !missing,
          !locked && (auto || original),
        );
    if (missing) {
      result.hold = true;
      result.delivery = "blocked";
      result.status = "missing-comparison";
      result.next =
        "Only one file was measured. Create a second real opening with the same facts and a different task layout. Re-run --original A.html B.html --save fresh-folder before selection. A single-file check cannot replace the pair.";
    }
    console.log(JSON.stringify(result));
    if (result.hold) process.exitCode = 1;
  }
}
