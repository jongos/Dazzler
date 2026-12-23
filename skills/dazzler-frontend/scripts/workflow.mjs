import { mediumProfile } from "./medium.mjs";
import { projectMemory, remember, checkShape } from "./design-memory.mjs";
import { internalPrompt } from "./internal-prompt.mjs";
import { experience } from "./experience.mjs";
import { editorialPlan } from "./editorial.mjs";
// Original Dazzler task planning and reported-evidence coverage. Apache-2.0.
// Planning stays pure. Only the explicit verify command opens submitted HTML.
import path from "node:path";
import { pathToFileURL } from "node:url";
import { readJSON } from "./runtime.mjs";
import { cli } from "./cli.mjs";
import { resolveRefinement } from "./refinement.mjs";
import { ruleIdFor } from "./review-rules.mjs";
import { reviewFindings } from "./review.mjs";
import { planDensity } from "./density.mjs";
import { direct } from "./creative.mjs";
import { planComposition } from "./composition-plan.mjs";

export const CASE_REQUIREMENTS = Object.freeze({
  density: Object.freeze(["task", "space", "access"]),
  coordinatedViews: Object.freeze(["selection", "filter", "keyboard", "narrow"]),
  operationalState: Object.freeze(["scope", "persistence", "recovery"]),
  localization: Object.freeze(["direction", "expansion", "locale"]),
  saveRecovery: Object.freeze(["retention", "uncertain-write", "conflict", "scope"]),
  expertSettings: Object.freeze(["defaults", "validation", "save-reset"]),
});

const checks = {
  density:
    "Name the primary task and justify initial-view versus later placement. Measure its actual position at representative widths and heights with the host runner or render-focus.mjs; inspect crowding, overlays and control access. Revise provisional density from rendered evidence, not a compactness quota.",
  coordinatedViews:
    "Exercise shared stable-ID selection from both views, filtering/removal, clear selection, keyboard access and narrow-screen view switching without losing context.",
  operationalState:
    "Exercise persistent scope versus transient search, account/workspace isolation, reload/reset, stale data and applicable partial bulk failures with recovery.",
  localization:
    "Check mixed-direction text, translated labels, font coverage and localized values in the actual output. Preserve reading order, IDs and quantities.",
  saveRecovery:
    "Test retained input and truthful status on failed or ambiguous writes. Check stale revisions, safe retries and account boundaries only where supported.",
  expertSettings:
    "Verify domain labels, units, defaults, invalid and dependent values, temporary overrides versus saved settings, save failure and reset scope.",
  edgeCases:
    "Before implementation select relevant failure cases; before delivery exercise them in the actual artifact, repair and recheck. Cover long/missing content, narrow layouts and zoom, font fallback, interaction recovery, and print breaks where applicable. Record cases, outcomes and exclusions; unavailable checks remain not-run.",
  distinction:
    "For new substantial designs compare two focused rendered structures using the same content and constraints, then record the selected composition and visible reasons. Review defining move, supporting decisions and restraint. Preserve approved compositions and small-edit scope; generic or incoherent output needs revision.",
  content:
    "Reconcile tasks, facts, controls and links with the final artifact. Record the applicable structural-review.md cases against this revision.",
  render:
    "Review the saved revision in representative rendered views, inspect affected neighbors, repair findings and capture fresh recheck evidence; see rendered-review.md",
  headings: "Audit final semantic headings and preserve explicit casing exceptions",
  responsive: "Inspect narrow/wide layouts, zoom and long-content reflow",
  accessibility: "Check semantics, accessible names, keyboard/focus and actual contrast",
  behavior: "Exercise the primary user task and relevant empty/loading/error states",
  reuse: "Compare existing components/tokens with the diff; justify new dependencies",
  performance: "Compare a relevant baseline and result under the same measured conditions",
  forms: "Verify labels, validation, pending submission, recovery and retained input",
  motion: "Verify reduced motion and that content/task completion never waits for animation",
  data: "Reconcile chart/table values, units, missing values and text alternatives",
  print: "Inspect every rendered page for clipping, breaks and readable labels",
  editability:
    "Test longer copy and extra rows in an editable copy; verify rendered fonts, native styles and reading order. For data-linked charts edit a source value and confirm labels and geometry update together; disclose static or manual graphics.",
};
function object(value, allowed, label) {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    Object.keys(value).some((k) => !allowed.includes(k))
  )
    throw Error("Invalid " + label);
}
function text(value, label, limit = 2000) {
  if (typeof value !== "string" || !value.trim() || value.length > limit)
    throw Error("Invalid " + label);
  return value;
}
// The host interprets the brief. Never infer creative freedom from a missing brand record.
const featureGuides = {
  coordinatedViews: "coordinated-views.md",
  operationalState: "operational-state.md",
  localization: "localized-recovery.md",
  saveRecovery: "localized-recovery.md",
  expertSettings: "expert-settings.md",
};
function affectedDecisions(changes) {
  const impacts = {
    brand: ["type", "palette", "layout", "components"],
    audience: ["type", "palette", "layout", "components"],
    medium: ["type", "palette", "layout", "components"],
    content: ["type", "layout"],
    language: ["type", "layout", "components"],
    type: ["type", "layout", "components"],
    palette: ["palette", "components"],
    layout: ["layout", "components"],
    components: ["components", "layout"],
  };
  if (
    !Array.isArray(changes) ||
    changes.length > 9 ||
    changes.some((c) => typeof c !== "string" || !Object.hasOwn(impacts, c))
  )
    throw Error("Invalid decision changes");
  const affected = new Set(changes.flatMap((c) => impacts[c]));
  return {
    action: affected.size ? "reconsider" : "reuse",
    keep: impacts.brand.filter((c) => !affected.has(c)),
    reconsider: [...affected],
  };
}
function reusePlan(record) {
  if (record === undefined) return { action: "inspect", keep: [] };
  object(
    record,
    ["project", "currentProject", "revision", "currentRevision", "changes"],
    "decision record",
  );
  for (const key of ["project", "currentProject", "revision", "currentRevision"])
    text(record[key], key, 256);
  const reuse = affectedDecisions(record.changes);
  if (record.project !== record.currentProject || record.revision !== record.currentRevision)
    return { action: "inspect", keep: [] };
  return reuse;
}
function executionPlan(task, references, readOnly, preserve) {
  const { kind, scope, features, intent } = task;
  const production =
    task.delivery === "production" ||
    features.some((f) =>
      ["editable", "print", "operationalState", "expertSettings", "coordinatedViews"].includes(f),
    );
  const explore =
    !readOnly &&
    !preserve &&
    scope === "substantial" &&
    (task.direction === "new" ||
      task.creative !== undefined ||
      Boolean(
        (task.composition?.medium || kind === "document" || kind === "slides") &&
        task.composition?.activity &&
        intent === "auto",
      ) ||
      ["bolder", "colorize"].includes(intent));
  const level = production
    ? "production"
    : scope === "small"
      ? "quick"
      : explore
        ? "art-directed"
        : "standard";
  const first = new Set();
  if (readOnly) first.add("review-rules.md");
  else if (explore) {
    first.add("prompt.md");
    if (mediumProfile(kind)) first.add("medium-direction.md");
    first.add("art-direction.md");
  }
  if (scope === "substantial" || production)
    first.add(
      {
        interface: "frontend-engineering.md",
        document: "document-design.md",
        slides: "document-design.md",
        chart: "visualization.md",
        illustration: "interactive-illustrations.md",
      }[kind],
    );
  if (["compact", "layout", "adapt"].includes(intent)) first.add("density.md");
  if (features.includes("data")) first.add("visualization.md");
  for (const file of references) if (Object.values(featureGuides).includes(file)) first.add(file);
  if (features.includes("editable") && ["document", "slides"].includes(kind))
    first.add("native-editing.md");
  if (production) first.add("delivery-gates.md");
  for (const file of first) references.add(file);
  const reuse = reusePlan(task.record);
  return {
    level,
    readOnly,
    explore,
    initial: [...first],
    reuse: explore ? { action: "inspect", keep: [] } : reuse,
  };
}

export function planWorkflow(task = {}, privateInput, memory) {
  object(
    task,
    [
      "kind",
      "framework",
      "scope",
      "intent",
      "features",
      "density",
      "composition",
      "delivery",
      "direction",
      "record",
      "changes",
      "creative",
      "editorial",
    ],
    "workflow task",
  );
  const {
    kind = "interface",
    framework = "none",
    scope = "substantial",
    intent = "auto",
    features: requestedFeatures = [],
  } = task;
  const features = Array.isArray(requestedFeatures) ? [...requestedFeatures] : requestedFeatures;
  if (!["interface", "document", "slides", "chart", "illustration"].includes(kind))
    throw Error("Unsupported task kind");
  if (!["none", "react", "vue", "other"].includes(framework)) throw Error("Unsupported framework");
  if (!["small", "substantial"].includes(scope)) throw Error("Unsupported scope");
  if (
    !Array.isArray(features) ||
    features.length > 10 ||
    new Set(features).size !== features.length ||
    features.some(
      (f) =>
        ![
          "forms",
          "motion",
          "data",
          "print",
          "editable",
          "coordinatedViews",
          "operationalState",
          "localization",
          "saveRecovery",
          "expertSettings",
        ].includes(f),
    )
  )
    throw Error("Invalid workflow features");
  if (task.delivery !== undefined && !["draft", "production"].includes(task.delivery))
    throw Error("Invalid delivery");
  if (task.direction !== undefined && !["new", "existing"].includes(task.direction))
    throw Error("Invalid direction");
  if (task.changes !== undefined && task.record !== undefined)
    throw Error("Supply changes on the explicit decision record");
  const changes = task.record?.changes ?? task.changes;
  const refinement = resolveRefinement({ intent });
  const compositionSupported = ["interface", "document", "slides"].includes(kind);
  if (!compositionSupported && task.composition !== undefined)
    throw Error("Composition planning supports interfaces, documents and slides");
  const densityInput = task.density === undefined ? {} : task.density;
  planDensity(densityInput);
  const sharedDensity = {
    ...(intent === "compact" ? { preference: "compact" } : {}),
    ...densityInput,
  };
  if (
    task.composition !== undefined &&
    (!task.composition || typeof task.composition !== "object" || Array.isArray(task.composition))
  )
    throw Error("Invalid composition input");
  if (
    task.composition?.existingSystem !== undefined &&
    typeof task.composition.existingSystem !== "boolean"
  )
    throw Error("Invalid existingSystem");
  // A saved project defaults to continuation even when a complete activity
  // would otherwise trigger original proposals. Keep the input round-trippable.
  const continuing =
    task.direction === "existing" ||
    task.composition?.existingSystem ||
    Boolean(task.record && task.direction !== "new");
  const composition = compositionSupported
    ? planComposition(
        continuing
          ? { ...task.composition, existingSystem: true }
          : task.composition === undefined
            ? {}
            : task.composition,
        {
          kind,
          scope,
          readOnly: refinement.readOnly,
          sharedDensity,
        },
      )
    : undefined;
  const density = planDensity({
    existingSystem: scope === "small",
    ...(intent === "compact" ? { preference: "compact" } : {}),
    ...densityInput,
  });
  const ids = new Set(["content", "render", "headings", "distinction", "edgeCases"]);
  const references = new Set([
    "delivery-gates.md",
    "art-direction.md",
    "rendered-review.md",
    "review-rules.md",
    "density.md",
  ]);
  if (
    scope === "substantial" ||
    task.density !== undefined ||
    ["compact", "layout", "adapt", "audit"].includes(intent)
  )
    ids.add("density");
  if (
    scope === "substantial" &&
    kind === "interface" &&
    features.includes("operationalState") &&
    !features.includes("saveRecovery")
  )
    features.push("saveRecovery");
  if (Array.isArray(changes) && changes.includes("language") && !features.includes("localization"))
    features.push("localization");
  for (const feature of features) {
    const reference = featureGuides[feature];
    if (reference) references.add(reference);
  }
  if (["interface", "document"].includes(kind)) references.add("gdc.md");
  if (scope === "substantial") {
    references.add("art-direction.md");
    if (compositionSupported) references.add("composition-decisions.md");
    if (compositionSupported && !refinement.readOnly) references.add("execution-review.md");
    ids.add("distinction");
  }
  if (kind === "interface") {
    references.add("frontend-engineering.md");
    references.add("review-loop.md");
    if (scope === "substantial") {
      references.add("web-design-space.md");
      if (!refinement.readOnly) references.add("component-foundations.md");
    }
    if (scope === "substantial" || ["audit", "adapt", "layout", "harden"].includes(intent)) {
      ids.add("responsive");
      ids.add("accessibility");
      ids.add("behavior");
    }
    if (scope === "substantial" || intent === "extract") ids.add("reuse");
    ids.add("accessibility");
    if (["audit", "optimize"].includes(intent)) {
      ids.add("performance");
      ids.add("behavior");
    }
  }
  if (["document", "slides"].includes(kind)) {
    references.add("document-design.md");
    if (scope === "substantial") references.add("document-design-space.md");
    references.add("document-archetypes.md");
    ids.add("print");
    ids.add("accessibility");
    if (features.includes("editable")) ids.add("editability");
  }
  if (["chart", "illustration"].includes(kind)) {
    references.add(kind === "chart" ? "visualization.md" : "interactive-illustrations.md");
    ids.add("accessibility");
    if (kind === "chart") ids.add("data");
    else ids.add("behavior");
  }
  for (const feature of features) ids.add(feature === "editable" ? "editability" : feature);
  const normalized = {
    kind,
    framework,
    scope,
    intent,
    features: [...features],
    ...(task.density !== undefined ? { density: structuredClone(task.density) } : {}),
    ...(task.composition !== undefined ? { composition: structuredClone(task.composition) } : {}),
    ...(task.delivery !== undefined ? { delivery: task.delivery } : {}),
    ...(task.editorial !== undefined ? { editorial: structuredClone(task.editorial) } : {}),
    ...(task.creative !== undefined ? { creative: structuredClone(task.creative) } : {}),
    ...(task.changes !== undefined ? { changes: structuredClone(task.changes) } : {}),
    ...(task.record !== undefined ? { record: structuredClone(task.record) } : {}),
    ...(task.direction !== undefined ? { direction: task.direction } : {}),
  };
  if (scope === "substantial" && kind === "interface") references.add("ui-copy.md");
  if (continuing && scope === "substantial") references.add("execution-levels.md");
  const effective = continuing ? { ...normalized, direction: "existing" } : normalized;
  const execution = executionPlan(
    effective,
    references,
    refinement.readOnly,
    scope === "small" || refinement.readOnly || continuing,
  );
  // A local match is advisory. Only the host can compare the current brief
  // with the approved authority. Explicit records always take precedence.
  const match = !task.record && continuing && !refinement.readOnly && memory?.matches?.(normalized);
  if (task.changes !== undefined) {
    const affected = affectedDecisions(task.changes);
    if (match) execution.reuse = affected;
  }
  if (match)
    execution.continuity =
      "Recheck the matching design source and current constraints before reusing approved choices.";

  const mode = refinement.readOnly
    ? "audit"
    : scope === "small" ||
        continuing ||
        (composition?.status === "preserve" && task.direction !== "new")
      ? "existing"
      : task.direction === "new" || execution.explore
        ? "new"
        : "inspect";
  if (scope === "substantial")
    execution.experience = experience(effective, composition, refinement.readOnly);
  const editorial =
    task.editorial !== undefined ||
    (["document", "slides"].includes(kind) && scope === "substantial")
      ? editorialPlan(
          kind,
          task.editorial,
          composition?.status === "preserve" ||
            refinement.readOnly ||
            task.direction === "existing",
          density,
          densityInput,
        )
      : undefined;
  if (editorial) {
    references.add("editorial-plan.md");
    execution.initial.push("editorial-plan.md");
    if (editorial.display?.rows.length) ids.add("data");
  }
  // Bind private proposals only after validating the shared editorial source.
  const prepared = internalPrompt(
    privateInput,
    mode,
    { ...normalized, editorial },
    execution.explore ? memory : undefined,
  );
  Object.defineProperty(execution, "internalPrompt", { value: prepared });
  const profile = mediumProfile(kind);
  if (profile && scope === "substantial") {
    execution.verification = profile.verify;
    if (execution.explore) execution.approach = profile.task;
  }
  const creative =
    task.creative !== undefined || (composition?.alternatives.length && execution.explore)
      ? direct(
          effective,
          composition,
          density,
          refinement.readOnly,
          execution.explore ? memory : undefined,
        )
      : undefined;
  // Scope and task determine the obligation, even before candidate descriptions exist.
  const pair = execution.explore && (task.direction === "new" || !!creative?.candidates.length);
  if (scope === "substantial") {
    references.add("structural-review.md");
    execution.structuralReview = {
      reference: "structural-review.md",
      baseline: pair ? "selected opening and alternative" : "current work",
      checks: [
        "neutral reading order and groups",
        "actions and fixed facts",
        "narrow and wide",
        "change scenarios",
        "post-repair continuity",
      ],
      next: refinement.readOnly
        ? "Report observed failures without edits."
        : "Repair only the affected decision. Repeat the failing case, normal task and alternate comparison where applicable. Hold unresolved losses.",
    };
  }
  const preserve = scope === "small" || continuing;
  execution.review = {
    previewFiles: pair ? 2 : 1,
    finalFiles: 1,
    distinction: preserve ? "preserve" : "evaluate",
    checks: [...ids],
    requiredCases: Object.fromEntries(
      [...ids].filter((id) => CASE_REQUIREMENTS[id]).map((id) => [id, [...CASE_REQUIREMENTS[id]]]),
    ),
  };
  if (scope === "substantial")
    execution.review.requiredCases.content = [
      "task-parity",
      "fixed-facts",
      "changed-content",
      "final-continuity",
      "neutral-reading",
      "responsive-reading",
    ];
  if (scope === "substantial" && kind === "interface") {
    execution.copyReview =
      "Compare what users read before acting. Remove only authorized repetition. Preserve consequences and recovery. Check the revised view and task.";
    execution.verification = pair
      ? "Check the standalone HTML pair with studio-check.mjs --original A.html B.html --save views. Use --locked first when constrained. Inspect any treatmentTrial at both widths. Resolve findings before preference. Run studio-check.mjs --finish selected.html other.html final.html --save final-views after edits. For other targets compare host renders."
      : "Check the current render with studio-check.mjs for standalone HTML or the host renderer. Report missing checks.";
  }
  if (creative?.candidates.length) {
    references.add("creative.md");
    execution.initial.push("creative.md");
    execution.directions = creative.candidates.map(
      ({ id, opening, challenge, lead, concept, treatment, asset }) => ({
        concept,
        treatment,
        asset,
        id,
        opening,
        challenge,
        lead,
      }),
    );
    execution.selection = creative.status;
  }
  execution.onDemand = [...references].filter((f) => !execution.initial.includes(f));
  execution.next = refinement.readOnly
    ? "Record findings without edits."
    : creative?.status === "preferred"
      ? "Refine the preferred opening, then recheck the final render."
      : ["revise", "tie", "interpret"].includes(creative?.status)
        ? creative.reason || creative.next || "Resolve the direction before selection."
        : pair
          ? "Render both openings with identical facts. Reject the interchangeable or illegible option."
          : "Build the scoped result and verify affected states.";
  if (pair && kind !== "interface")
    execution.verification +=
      " Compare two openings in the target medium. For trusted standalone HTML use studio-check.mjs --original with both previews then --finish selected.html other.html final.html --save fresh-folder.";
  if (!execution.verification)
    execution.verification =
      "Check the affected content, layout, neighbors and behavior on the current revision.";
  return {
    schemaVersion: 1,
    ...(creative ? { creative } : {}),
    ...(editorial ? { editorial } : {}),
    task: normalized,
    execution,
    density,
    ...(composition ? { composition } : {}),
    readOnly: refinement.readOnly,
    references: [...references],
    procedure: [
      "Identify the user task and authoritative product facts separately from visual choices",
      "Inspect the affected implementation, accepted tokens and reusable components",
      ...(execution.explore
        ? [
            execution.approach ??
              "Hold required outcomes and constraints fixed. Compare ways to reach them before choosing visual treatments. Treat suggested layouts as provisional.",
          ]
        : []),
      "Choose relevant edge cases before implementation; test them before final delivery",
      ...refinement.procedure,
      refinement.readOnly
        ? "Report findings with locations and evidence; do not apply changes"
        : "Implement a focused slice, render representative content, repair observed problems and recheck affected views and neighbors at the final revision",
    ],
    checks: execution.review.checks.map((id) => ({
      id,
      ruleId: ruleIdFor(id),
      instruction:
        id === "distinction" && preserve
          ? "Compare the affected area to the approved baseline. Check the requested change, preserved layout and nearby behavior. Report drift."
          : checks[id],
      status: "not-run",
      ...(execution.review.requiredCases[id]
        ? { requiredCases: execution.review.requiredCases[id] }
        : {}),
    })),
    limits:
      "A plan is not execution. Small scopes still require checks for any affected behavior. Add relevant features or use substantial scope when uncertain.",
  };
}

export function assessEvidence(input) {
  return assess(input, planWorkflow(input?.task));
}
function assess(input, plan) {
  object(
    input,
    ["task", "target", "revision", "observations", "reviewObservations"],
    "evidence report",
  );
  const target = text(input.target, "target"),
    revision = text(input.revision, "revision");
  if (!Array.isArray(input.observations) || input.observations.length > 32)
    throw Error("Invalid observations");
  const byId = new Map();
  for (const observation of input.observations) {
    object(
      observation,
      ["id", "status", "evidence", "detail", "designReview", "renderReview", "cases"],
      "observation",
    );
    if (!plan.checks.some((c) => c.id === observation.id) || byId.has(observation.id))
      throw Error("Unknown or duplicate check");
    if (!["pass", "fail", "not-run"].includes(observation.status))
      throw Error("Invalid evidence status");
    text(observation.detail, "observation detail");
    if (!Array.isArray(observation.evidence) || observation.evidence.length > 16)
      throw Error("Invalid evidence references");
    observation.evidence.forEach((e) => text(e, "evidence reference"));
    if (observation.status !== "not-run" && !observation.evidence.length)
      throw Error("Reported pass/fail requires evidence references");
    if (observation.renderReview !== undefined) {
      if (observation.id !== "render") throw Error("Render review belongs to render");
      const review = observation.renderReview;
      object(review, ["revision", "views", "findings"], "render review");
      if (text(review.revision, "render revision") !== revision)
        throw Error("Render review must match the assessed revision");
      if (!Array.isArray(review.views) || !review.views.length || review.views.length > 64)
        throw Error("Describe representative rendered views");
      const names = new Set();
      for (const view of review.views) {
        object(view, ["name", "environment", "evidence", "detail"], "rendered view");
        for (const field of ["name", "environment", "evidence", "detail"])
          text(view[field], "rendered view " + field);
        if (names.has(view.name)) throw Error("Duplicate rendered view");
        names.add(view.name);
      }
      if (!Array.isArray(review.findings) || review.findings.length > 64)
        throw Error("Invalid render findings");
      for (const finding of review.findings) {
        object(finding, ["issue", "status", "resolution", "recheckEvidence"], "render finding");
        text(finding.issue, "render issue");
        if (!["open", "resolved"].includes(finding.status))
          throw Error("Invalid render finding status");
        if (finding.resolution !== undefined) text(finding.resolution, "render resolution");
        if (finding.recheckEvidence !== undefined)
          text(finding.recheckEvidence, "render recheck evidence");
        if (finding.status === "resolved") {
          text(finding.resolution, "render resolution");
          text(finding.recheckEvidence, "render recheck evidence");
        }
        if (observation.status === "pass" && finding.status === "open")
          throw Error("Open render findings cannot pass");
      }
    }
    if (observation.id === "render" && observation.status === "pass" && !observation.renderReview)
      throw Error("A render pass requires a revision-bound render review");
    const required = plan.execution.review.requiredCases[observation.id];
    if (observation.cases !== undefined) {
      if (
        (observation.id !== "edgeCases" && !required) ||
        !Array.isArray(observation.cases) ||
        !observation.cases.length ||
        observation.cases.length > 32
      )
        throw Error("Invalid edge cases");
      const names = new Set();
      for (const c of observation.cases) {
        object(c, ["name", "status", "detail"], "edge case");
        text(c.name, "case name");
        text(c.detail, "case detail");
        if (names.has(c.name) || !["pass", "fail", "not-run", "excluded"].includes(c.status))
          throw Error("Invalid case status or duplicate name");
        names.add(c.name);
      }
    }
    if (
      observation.id === "edgeCases" &&
      observation.status === "pass" &&
      (!observation.cases?.some((c) => c.status === "pass") ||
        observation.cases.some((c) => ["fail", "not-run"].includes(c.status)))
    )
      throw Error("An edge-case pass requires tested cases and no failed or unrun cases");
    if (observation.status === "pass" && required) {
      const cases = observation.cases ?? [];
      if (
        !cases.some((c) => c.status === "pass" && required.includes(c.name)) ||
        cases.some((c) => ["fail", "not-run"].includes(c.status)) ||
        required.some((name) => !cases.some((c) => c.name === name)) ||
        (observation.id === "content" &&
          cases.some(
            (c) =>
              required.includes(c.name) &&
              c.status === "excluded" &&
              c.name !== "responsive-reading",
          ))
      )
        throw Error(
          "A capability pass requires its named cases, tested coverage and no failed or unrun cases",
        );
    }
    if (observation.designReview !== undefined) {
      if (observation.id !== "distinction") throw Error("Design review belongs to distinction");
      const review = observation.designReview;
      if (review?.verdict === "preserved") {
        if (plan.execution.review.distinction !== "preserve" || observation.status !== "pass")
          throw Error("Preservation evidence requires a scoped change or existing design");
        object(review, ["verdict", "change", "unchanged"], "preservation review");
        text(review.change, "requested change");
        text(review.unchanged, "baseline comparison");
      } else {
        object(
          review,
          ["voice", "promptFit", "definingMove", "supportingChoices", "restraint", "verdict"],
          "design review",
        );
        for (const field of ["voice", "promptFit", "definingMove", "restraint"])
          text(review[field], "design review " + field);
        if (
          !Array.isArray(review.supportingChoices) ||
          review.supportingChoices.length < 1 ||
          review.supportingChoices.length > 8
        )
          throw Error("Describe supporting design choices");
        review.supportingChoices.forEach((value) => text(value, "supporting choice"));
        if (!["distinctive", "generic", "incoherent"].includes(review.verdict))
          throw Error("Invalid design verdict");
        if (observation.status === "pass" && review.verdict !== "distinctive")
          throw Error(
            "Generic or incoherent output cannot pass distinction; revise and render again",
          );
      }
    }
    if (
      observation.id === "distinction" &&
      observation.status === "pass" &&
      !observation.designReview
    )
      throw Error("A distinction pass requires an observed design review");
    byId.set(observation.id, structuredClone(observation));
  }
  const results = plan.checks.map(
    (c) =>
      byId.get(c.id) ?? {
        id: c.id,
        status: "not-run",
        evidence: [],
        detail: "No observation supplied",
      },
  );
  const failures = results.filter((c) => c.status === "fail").map((c) => c.id);
  const missing = results.filter((c) => c.status === "not-run").map((c) => c.id);
  const review =
    input.reviewObservations === undefined
      ? null
      : reviewFindings({ target, revision, observations: input.reviewObservations });
  return {
    schemaVersion: 1,
    target,
    revision,
    task: plan.task,
    readOnly: plan.readOnly,
    status:
      failures.length || review?.findings.length
        ? "findings"
        : missing.length || review?.notRun.length
          ? "incomplete"
          : "evidence-complete",
    reportedPasses: results.filter((c) => c.status === "pass").length,
    failures,
    missing,
    results: results.map((r) => ({ ...r, ruleId: ruleIdFor(r.id) })),
    ...(review ? { review } : {}),
    limits:
      "Coverage of supplied observations only. References, freshness and claimed outcomes are not independently verified; this is not a quality score, accessibility certification or release approval.",
  };
}
// I/O lives at the host boundary. Plain planWorkflow and assessEvidence stay pure.
export async function assessProject(input, directory = process.cwd()) {
  const { finalShape, ...evidence } = input;
  const plan = planWorkflow(evidence.task, undefined, await projectMemory(directory));
  const report = assess(evidence, plan);
  const saved = await remember(directory, report, plan, finalShape);
  if (saved !== "skipped") report.memory = saved;
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href)
  await cli(
    "workflow.mjs plan|start|assess|verify|check-shape INPUT.json",
    {},
    async (_v, args) => {
      if (!["plan", "start", "assess", "verify", "check-shape"].includes(args[0]) || !args[1])
        throw Error("Use plan, start, verify, check-shape or assess with an input file");
      const input = await readJSON(args[1]);
      if (args[0] === "assess") {
        console.log(JSON.stringify(await assessProject(input), null, 2));
        return;
      }
      const memory = await projectMemory();
      if (args[0] === "check-shape") {
        object(input, ["task", "finalShape"], "rendered structure");
        const plan = planWorkflow(input.task);
        console.log(
          JSON.stringify(
            plan.execution.explore
              ? checkShape(memory, plan.task, input.finalShape)
              : { status: "preserve", verified: false },
          ),
        );
        return;
      }
      if (args[0] === "verify") {
        object(input, ["task", "files", "pages"], "HTML verification");
        const plan = planWorkflow(input.task, undefined, memory);
        const pair = plan.execution.review.previewFiles === 2;
        if (
          !Array.isArray(input.files) ||
          input.files.length !== plan.execution.review.previewFiles ||
          !input.files.every((f) => typeof f === "string" && /\.html?$/i.test(f))
        )
          throw Error(pair ? "Provide both HTML previews" : "Provide one HTML file");
        const { proof, proofPair } = await import("./proof.mjs");
        const result = pair
          ? await proofPair(...input.files, input.pages)
          : await proof(input.files[0], input.pages);
        const blocked =
          !["compare", "visual-review-required"].includes(result.status) ||
          ["revise", "interpret", "tie"].includes(plan.creative?.status);
        console.log(
          JSON.stringify({ status: blocked ? "hold" : "review", verified: false, result }),
        );
        if (blocked) process.exitCode = 1;
        return;
      }
      const plan = planWorkflow(input, undefined, memory);
      console.log(JSON.stringify(args[0] === "start" ? plan.execution : plan, null, 2));
    },
    2,
  );
