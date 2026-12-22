function fields(x, keys) {
  if (
    !x ||
    typeof x !== "object" ||
    Array.isArray(x) ||
    Object.keys(x).some((k) => !keys.includes(k))
  )
    throw Error("Invalid editorial fields");
}
function text(x) {
  if (typeof x !== "string" || !x.trim() || x.length > 1200) throw Error("Invalid editorial text");
  return x;
}
export function editorialPlan(kind, input, preserve, density = {}, constraints = {}) {
  if (!["document", "slides"].includes(kind))
    throw Error("Editorial planning requires document or slides");
  const slides = kind === "slides";
  if (input === undefined)
    return {
      status: "interpret",
      purpose: slides
        ? "Infer the audience, delivery setting and change in understanding across frames."
        : "Infer what the reader needs to find, follow, decide or complete.",
      preserve,
    };
  fields(input, ["decision", "evidence", "identity", "question", "rows", "unit", "next"]);
  const { decision, evidence, identity, question = "explain", rows = [], unit, next } = input;
  text(decision);
  text(next);
  if (!Array.isArray(evidence) || !evidence.length || evidence.length > 40)
    throw Error("Supply bounded evidence");
  const purpose = slides
    ? "Carry the decision and supporting claims across the presentation."
    : "Keep the decision, qualifications and next action easy to locate.";
  const ids = new Set();
  const facts = Array.from(evidence, (f) => {
    fields(f, ["id", "text", "qualification", "priority"]);
    const id = text(f.id).trim();
    if (ids.has(id) || !["lead", "support"].includes(f.priority))
      throw Error("Invalid evidence id or priority");
    ids.add(id);
    return { id, text: text(f.text), qualification: text(f.qualification), priority: f.priority };
  });
  if (!facts.some((f) => f.priority === "lead")) throw Error("Identify decisive evidence");
  if (identity !== undefined) {
    const keys = ["heading", "body", "ink", "accent"];
    fields(identity, keys);
    keys.forEach((k) => text(identity[k]));
  }
  const forms = new Map([
    ["lookup", "table"],
    ["compare", "bar"],
    ["trend", "line"],
    ["process", "ordered steps"],
    ["explain", "text"],
  ]);
  if (!forms.has(question) || !Array.isArray(rows) || rows.length > 200)
    throw Error("Invalid question or rows");
  const numeric = ["compare", "trend", "lookup"].includes(question);
  if (numeric) {
    text(unit);
    if (!rows.length) throw Error("Supply values");
  } else if (rows.length || unit !== undefined) throw Error("Select a quantitative question");
  const seen = new Set();
  const values = Array.from(rows, (row) => {
    fields(row, ["label", "value"]);
    const name = text(row.label).trim();
    if (seen.has(name) || !(row.value === null || Number.isFinite(row.value)))
      throw Error("Invalid or duplicate row");
    seen.add(name);
    return { label: name, value: row.value };
  });
  const form =
    numeric &&
    (values.filter((r) => r.value !== null).length < 2 || (!slides && question === "compare"))
      ? "table"
      : forms.get(question);
  const lead = facts.filter((f) => f.priority === "lead").map((f) => f.id);
  const support = facts.filter((f) => f.priority === "support").map((f) => f.id);
  const sequence = preserve
    ? []
    : slides
      ? [
          { role: "decision", text: decision },
          ...[...lead, ...support].map((id) => ({ role: "claim", ids: [id] })),
          { role: "action", text: next },
        ]
      : [
          { role: "summary", text: decision, ids: lead },
          ...(support.length ? [{ role: "reference", ids: support }] : []),
          { role: "action", text: next },
        ];
  // Keep the original beats available. Only trial grouping for short, related material.
  const fixed =
    preserve || constraints.locked || constraints.existingSystem || density.selected === "current";
  const pair =
    !fixed &&
    slides &&
    lead.length === 1 &&
    support.length === 1 &&
    !constraints.crowding &&
    !constraints.regions &&
    density.selected !== "roomier" &&
    values.length <= 5 &&
    values.every((r) => r.label.length <= 24) &&
    decision.length <= 70 &&
    next.length <= 100 &&
    facts.every((f) => f.text.length + f.qualification.length <= 150);
  const trial = fixed
    ? undefined
    : {
        emphasis: numeric
          ? "Use the evidence as the focal point. Align units and values and distinguish the decisive comparison with text and brand emphasis."
          : "Use the decisive wording as the focal point. Keep conditions beside the claim.",
        treatment: slides
          ? "Contrast the evidence view with a clear decision view. Keep labels clear of marks and axes."
          : "Set a legible reading measure and align the action with the evidence. Give reference rows room to scan.",
        ...(pair
          ? {
              groups: [
                [0, 1],
                [2, 3],
              ],
            }
          : {}),
        verify:
          "Compare actual renders against the original sequence. Reject grouping if it obscures a condition, strains reading size or changes the speaking order.",
      };
  return {
    ...(trial ? { trial } : {}),
    status: preserve ? "preserve" : "proposed",
    purpose,
    identity: structuredClone(identity),
    decision,
    next,
    facts,
    sequence,
    ...(preserve
      ? {}
      : {
          sequenceUse:
            "Baseline for the decision brief. Keep all outcomes, exact figures and qualifications. Follow the selected reading order where unlocked. Recheck grouping indices if the order changes.",
        }),
    display: {
      form,
      question,
      unit,
      rows: values,
      missing: "Label missing data and leave line gaps",
    },
    checks: [
      "Reconcile source IDs and adjacent qualifications",
      "Render before and after longer headings, extra rows and changed values",
      "Verify fonts, contrast, units and editability",
    ],
  };
}
