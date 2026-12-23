import { losses, againstPeer, neutral, shiftedActions } from "./structural.mjs";
// Use rendered relationships only. Never send a private brief to the browser.
export function hierarchy(view) {
  const items = view.layout.landmarks.filter(({ box: [, , w, h] }) => w * h >= 100);
  const role = (e) => (["img", "svg", "canvas", "figure"].includes(e.role) ? "art" : e.role);
  const main = items.filter(
    (e) => role(e) === "art" || ["table", "form", "article", "h1", "button"].includes(e.role),
  );
  const seen = new Set();
  const ordered = main
    .sort((a, b) => a.box[1] - b.box[1])
    .filter((e) => {
      if (seen.has(role(e))) return false;
      seen.add(role(e));
      return true;
    });
  const title = ordered.find((e) => role(e) === "h1");
  const art = main
    .filter((e) => role(e) === "art")
    .sort((a, b) => b.box[2] * b.box[3] - a.box[2] * a.box[3])[0];
  const control = view.layout.firstMainControl;
  const focus = control
    ? control[0] < view.height && control[1] > 0
      ? "visible"
      : "offscreen"
    : "unknown";
  if (!title || !art) return { focus, sequence: ordered.map(role), relation: "unknown" };
  const [x, y, w, h] = title.box,
    [l, t, u, v] = art.box;
  const beside =
    Math.min(y + h, t + v) - Math.max(y, t) > 0 && Math.min(x + w, l + u) - Math.max(x, l) < 2;
  return {
    focus,
    sequence: ordered.map(role),
    relation: beside ? "beside" : y < t ? "title-first" : "art-first",
    side: x < l ? "left" : "right",
    scale: [w, h, u, v],
  };
}
export function mirror(a, b) {
  const x = hierarchy(a),
    y = hierarchy(b);
  return (
    x.relation === "beside" &&
    y.relation === "beside" &&
    x.side !== y.side &&
    x.focus === y.focus &&
    x.scale.every((v, i) => Math.abs(v - y.scale[i]) <= 10) &&
    x.sequence.slice().sort().join() === y.sequence.slice().sort().join()
  );
}
export function continuity(before, after, peer) {
  const findings = [];
  for (const v of before.views) {
    const other = after.views.find((w) => w.width === v.width);
    if (!other) {
      findings.push("missing width");
      continue;
    }
    if (shiftedActions(v.structure, other.structure))
      findings.push(v.width + " review changed action order");
    for (const reason of losses(v.structure, other.structure))
      findings.push(v.width + " " + reason);
    if (
      neutral(v.structure, other.structure) === "different" &&
      v.structure?.shape?.length === other.structure?.shape?.length
    )
      findings.push(v.width + " review changed reading order or groups");
    const a = hierarchy(v),
      b = hierarchy(other);
    if (a.focus === "visible" && b.focus !== "visible")
      findings.push(v.width + " check primary action");
    if (a.relation !== b.relation || a.sequence.join() !== b.sequence.join())
      findings.push(v.width + " review changed hierarchy");
  }
  return [...findings, ...againstPeer(before, after, peer)];
}
export function repairKind(r, slides) {
  if (r.errors || r.views.some((v) => v.blocked)) return null;
  const phone = r.views.find((v) => v.width === 390);
  if (
    slides &&
    r.expected >= 2 &&
    r.expected <= 12 &&
    phone?.slides &&
    (phone.overflow || phone.slides.overlaps.length || phone.slides.smallText.length)
  )
    return "slides";
  if (
    r.views.some(
      (v) =>
        v.overflow ||
        v.paint.issues.some((i) => i.tag === "H1" && i.reason.includes("tight tracking")),
    )
  )
    return "heading";
  if (
    !slides &&
    !r.expected &&
    r.views.some((v) =>
      v.structure?.failures.some((x) => ["translation", "long-heading"].includes(x)),
    )
  )
    return "wrap";
  return null;
}
