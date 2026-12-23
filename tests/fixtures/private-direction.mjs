export const brief = {
  request: "Private marker: present a tide survey",
  task: "Locate a station",
  audience: "Students",
  constraints: ["Preserve names"],
};
const make = (id, values, opening, organization, art, adapt) => ({
  id,
  shape: Object.fromEntries(
    ["lead", "structure", "journey", "material", "rhythm"].map((k, i) => [k, values[i]]),
  ),
  opening,
  organization,
  art,
  adapt,
  anchor: "tide",
  checks: [true],
  usable: true,
});
export function fresh() {
  const options = [
    make(
      "a",
      ["scene", "list", "browse", "image", "even"],
      "tide photograph",
      "Browse the names by area",
      "Shoreline panorama",
      "Stack locations",
    ),
    make(
      "b",
      ["question", "cycle", "predict", "drawing", "paced"],
      "When does the tide turn?",
      "Trace the daily phases",
      "Circular clock in ink",
      "Switch to hourly bands",
    ),
    make(
      "c",
      ["reading", "transect", "locate", "chart", "layered"],
      "Mark tide height",
      "Follow depth across stations",
      "Plot a submerged section",
      "Reveal vertical slices",
    ),
  ];
  return { ...brief, options, default: { ...options[0].shape, lead: "question" } };
}
