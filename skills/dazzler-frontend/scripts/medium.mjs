// Roles describe observable changes to the work. They are not layout presets.
// Only the first three roles can establish structural independence.
const profiles = {
  document: {
    roles: ["opening", "grouping", "readingPath", "evidenceLink", "navigation"],
    task: "Compare how the reader finds, understands or completes the material. Test a dense passage as well as the opening.",
    verify:
      "Check the reading path, adjacent qualifications, page breaks, writing space and editing constraints in the intended format.",
  },
  slides: {
    roles: ["hook", "argument", "progression", "proof", "transition"],
    task: "Compare how the audience enters the subject, follows the argument and recalls the takeaway across frames.",
    verify:
      "Test the full sequence and a difficult transition at presentation size. Keep conditions visible without notes or animation.",
  },
  chart: {
    roles: ["focus", "grouping", "comparisonPath", "annotation", "context"],
    task: "Compare how a reader locates a value, compares it and checks the explanation. Keep the analytical question fixed.",
    verify:
      "Trace the same values to the source, including units, scale, uncertainty, zeros and missing data. Check the text equivalent.",
  },
  illustration: {
    roles: ["focalPoint", "relationships", "viewingPath", "labels", "orientation"],
    task: "Compare what the viewer recognizes first, how parts relate and how the eye or keyboard traces a path.",
    verify:
      "Check spatial fidelity, callouts, orientation and text alternatives. Exercise interactive regions only when present.",
  },
};
export function mediumProfile(kind) {
  const profile = profiles[kind];
  if (!Object.hasOwn(profiles, kind)) return undefined;
  return { ...profile, roles: [...profile.roles] };
}
