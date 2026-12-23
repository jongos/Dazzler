// Proposals use host-interpreted facts. Only supplied render observations can select one.
const tradeoffs = {
  discover: ["recognition", "expression", "access", "clarity"],
  compare: ["clarity", "access", "recognition", "expression"],
  decide: ["clarity", "recognition", "access", "expression"],
  operate: ["access", "clarity", "recognition", "expression"],
  understand: ["clarity", "expression", "recognition", "access"],
  read: ["clarity", "access", "expression", "recognition"],
};
const shapes = {
  "browse-and-focus": ["collection", "index", "detail"],
  "guided-sequence": ["scene", "sequence", "reveal"],
  "aligned-comparison": ["criteria", "matrix", "differences"],
  "overview-and-detail": ["overview", "linked views", "detail"],
  "decision-and-evidence": ["recommendation", "argument", "evidence"],
  "alternatives-and-consequences": ["choices", "parallel paths", "consequences"],
  "work-surface-and-context": ["working object", "workspace", "context"],
  "staged-task": ["next action", "sequence", "recovery"],
  "continuous-narrative": ["opening", "flow", "conclusion"],
  "annotated-narrative": ["passage", "annotations", "evidence"],
};
const validText = (x) => typeof x === "string" && x.trim() && x.length <= 500;
const validShape = (x) => Array.isArray(x) && x.length === 3 && x.every(validText);
const match = (a, b) =>
  a.filter((v, i) => v.trim().toLowerCase() === b[i].trim().toLowerCase()).length;
function asset(content, activity, lead) {
  if (content.includes("data") && ["overview", "recommendation", "opening"].includes(lead))
    return "Show the decisive pattern first, then link to exact source values and exceptions.";
  if (content.includes("data"))
    return activity === "compare"
      ? "Align values on a shared scale with direct labels and a text equivalent."
      : "Use a labeled data graphic with units, gaps and accessible source values.";
  if (content.includes("steps"))
    return "Diagram dependencies only where sequence matters. Keep ordered text usable alone.";
  if (content.includes("images"))
    return lead === "collection"
      ? "Use consistent crops of cleared subject images for recognition."
      : "Use a cleared focal image with a purposeful crop and a text fallback.";
  if (activity === "discover")
    return "Derive an original motif from a subject detail. Omit it if it competes with navigation.";
  return "Lead with text and hierarchy. Add an annotated figure only to explain a difficult relationship.";
}
export function direct(task, composition, density, readOnly, memory) {
  const input = task.creative === undefined ? {} : task.creative;
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input) ||
    Object.keys(input).some(
      (k) => !["subject", "audience", "history", "priority", "reviews", "revision"].includes(k),
    )
  )
    throw Error("Invalid creative brief");
  const { subject, audience, history = [], priority, reviews, revision } = input;
  if (
    [subject, audience, revision].some((x) => x !== undefined && !validText(x)) ||
    !Array.isArray(history) ||
    history.length > 12 ||
    !history.every(validShape) ||
    (priority !== undefined && !tradeoffs.read.includes(priority))
  )
    throw Error("Invalid creative context");
  if (
    readOnly ||
    task.scope === "small" ||
    composition?.status === "preserve" ||
    task.direction === "existing"
  )
    return { status: "preserve", candidates: [] };
  if (!composition?.alternatives.length)
    return {
      status: "interpret",
      candidates: [],
      next: "Identify the medium and primary activity before proposing structures.",
    };
  const activity = composition.activity;
  const order = [...new Set([priority, ...tradeoffs[activity]].filter(Boolean))];
  const content = task.composition.content ?? [];
  const emphasis = {
    discover: [
      "Use the most recognizable object as the entry point. Let labels support scanning.",
      "Build anticipation through a sequence of subject details, with a clear route to the offer.",
    ],
    compare: [
      "Give shared measures equal space. Use aligned numerals and emphasize meaningful differences.",
      "Lead with the whole range, then connect the selected item to evidence and exceptions.",
    ],
    operate: [
      "Keep the working object dominant. Attach status and recovery to the controls.",
      "Stage dependent choices around the next action. Show progress and preserve previous input.",
    ],
    decide: [
      "Pair the recommendation with the deciding fact and its qualification.",
      "Contrast the costs and consequences of competing paths before the conclusion.",
    ],
    read: [
      "Let paragraph rhythm carry the argument. Signal turning points through type.",
      "Place evidence beside its passage. Preserve reading order when notes stack.",
    ],
    understand: [
      "Start with the system and identify the relationship that explains it.",
      "Reveal cause and effect one step at a time with consistent visual anchors.",
    ],
  };
  const alternatives = {
    discover: [
      "Start with a navigable collection organized by a meaningful difference.",
      "Start inside one telling detail and reveal the whole through a sequence.",
    ],
    operate: [
      "Keep the work list and its effects visible together.",
      "Put the current decision in focus with a persistent progress and recovery path.",
    ],
    decide: [
      "Lead with the recommendation and anchor it to the decisive fact.",
      "Start with competing consequences and resolve them into a decision.",
    ],
    compare: [
      "Align comparable items along one shared axis.",
      "Use a range overview linked to an exception and its context.",
    ],
    read: [
      "Make the argument continuous with typographic pauses.",
      "Pair the passage with a parallel stream of evidence.",
    ],
    understand: [
      "Show the whole system with its strongest link emphasized.",
      "Trace a single change through its effects in order.",
    ],
  };
  const familiar = (shape) =>
    history.some((previous) => match(shape, previous) >= 2) || !!memory?.repeats?.(task, shape);
  const candidates = composition.alternatives.map(({ id, relationship }, i) => {
    const shape = shapes[id];
    const repeat = familiar(shape);
    const focus =
      composition.contract.tasks.find((t) => t.priority === "primary")?.goal ?? activity;
    return {
      id,
      concept: [subject, audience, focus, relationship].filter(Boolean).join(" — "),
      shape: [...shape],
      relationship,
      lead: shape[0],
      asset: asset(content, activity, shape[0]),
      treatment: emphasis[activity][i],
      opening: alternatives[activity][i],
      challenge: repeat
        ? "Rebuild the opening around a different content relationship unless consistency is required."
        : "Check whether the opening still makes sense if the subject changes.",
      repeat,
    };
  });
  const plan = {
    status: "preview",
    subject,
    audience,
    order,
    density: density.selected,
    candidates,
    constraints: composition.requirements,
    tasks: composition.contract.tasks.map((t) => t.id),
  };
  if (reviews === undefined) return plan;
  if (!plan.tasks.length || !composition.contract.tasks.some((t) => t.priority === "primary"))
    throw Error("Define primary task before comparing previews");
  if (
    !revision ||
    !Array.isArray(reviews) ||
    reviews.length !== 2 ||
    new Set(reviews.map((r) => r?.id)).size !== 2
  )
    throw Error("Need both current previews");
  for (const r of reviews) {
    if (
      !r ||
      !candidates.some((c) => c.id === r.id) ||
      r.revision !== revision ||
      !validText(r.capture) ||
      !validText(r.reason) ||
      !validShape(r.shape) ||
      !Array.isArray(r.completed) ||
      !r.completed.every((id) => plan.tasks.includes(id)) ||
      typeof r.constraintsMet !== "boolean" ||
      typeof r.accessible !== "boolean" ||
      !order.every((k) => ["weak", "adequate", "strong"].includes(r[k]))
    )
      throw Error("Invalid or stale preview evidence");
  }
  if (reviews[0].capture.trim() === reviews[1].capture.trim())
    throw Error("Need distinct preview captures");
  const viable = reviews.filter(
    (r) =>
      r.constraintsMet &&
      r.accessible &&
      plan.tasks.every((id) => r.completed.includes(id)) &&
      r[order[0]] !== "weak" &&
      r.access !== "weak" &&
      r.clarity !== "weak",
  );
  const revise = (reason) => ({ ...plan, status: "revise", reason });
  if (!viable.length)
    return revise("Repair requirements, task access or clarity before selecting.");
  if (viable.length === 2 && match(viable[0].shape, viable[1].shape) >= 2)
    return revise(
      "The previews share the same structure. Change grouping or sequence within the remaining budget.",
    );
  const rank = (x) => ["weak", "adequate", "strong"].indexOf(x);
  const key = order.find((k) => viable.length === 2 && viable[0][k] !== viable[1][k]);
  if (key) viable.sort((a, b) => rank(b[key]) - rank(a[key]));
  const repeated = (r) => familiar(r.shape);
  if (!key && viable.length === 2) {
    if (repeated(viable[0]) === repeated(viable[1]))
      return {
        ...plan,
        status: "tie",
        reason: "Choose the simpler viable implementation and record why.",
      };
    if (repeated(viable[0])) viable.reverse();
  }
  const best = viable[0];
  return {
    ...plan,
    status: "preferred",
    preferred: best.id,
    revision,
    capture: best.capture,
    reason: best.reason,
    basis: key ?? (viable.length === 1 ? "requirements" : "less repetition"),
    refine: order.filter((k) => best[k] === "weak"),
    verified: false,
  };
}
