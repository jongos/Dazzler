export function paletteDistance(a, b) {
  const valid = (x) =>
    Array.isArray(x) &&
    x.length === 15 &&
    x.every((v) => Number.isInteger(v) && v >= 0 && v <= 10000) &&
    Math.abs(x.reduce((s, v) => s + v, 0) - 10000) <= 8;
  if (!valid(a) || !valid(b)) return null;
  const chroma = (x) => x.slice(0, 12).reduce((s, v) => s + v, 0);
  const ca = chroma(a),
    cb = chroma(b);
  const distance = (n, da, db) =>
    Math.min(
      1,
      +(a.slice(0, n).reduce((s, v, i) => s + Math.abs(v / da - b[i] / db), 0) / 2).toFixed(3),
    );
  return {
    surface: distance(15, 10000, 10000),
    accent: Math.min(ca, cb) >= 100 ? distance(12, ca, cb) : null,
  };
}
export function compareStyle(a, b) {
  const palette = paletteDistance(a?.palette, b?.palette);
  const match = (role) =>
    a?.fonts?.[role]?.family && b?.fonts?.[role]?.family
      ? a.fonts[role].family === b.fonts[role].family
      : null;
  const sameHeading = match("heading"),
    sameBody = match("body");
  const sameType = sameHeading === null || sameBody === null ? null : sameHeading && sameBody;
  const sameCSS = a?.type && b?.type ? a.type === b.type : null;
  const similarPalette =
    palette && palette.surface <= 0.15 && palette.accent !== null && palette.accent <= 0.25;
  return {
    palette,
    sameType,
    sameCSS,
    sameHeading,
    sameBody,
    revisitTreatment: !!(similarPalette && sameType),
  };
}
// Read Chromium's actual glyph runs. Unknown coverage must not be treated as a match.
export async function usedFonts(page) {
  let session;
  try {
    session = await page.context().newCDPSession(page);
    await session.send("DOM.enable");
    await session.send("CSS.enable");
    const { root } = await session.send("DOM.getDocument");
    const faces = {};
    for (const [role, selector] of [
      ["heading", "h1,h2,[role=heading]"],
      ["body", "main p,main button,article p,p,button"],
    ]) {
      const { nodeIds } = await session.send("DOM.querySelectorAll", {
        nodeId: root.nodeId,
        selector,
      });
      for (const nodeId of nodeIds.slice(0, 8)) {
        const { fonts } = await session.send("CSS.getPlatformFontsForNode", { nodeId });
        const primary = fonts
          .filter((f) => f.glyphCount > 0)
          .sort((a, b) => b.glyphCount - a.glyphCount)[0];
        if (primary) {
          faces[role] = { family: primary.familyName.slice(0, 80), custom: primary.isCustomFont };
          break;
        }
      }
    }
    return faces;
  } catch {
    return {};
  } finally {
    await session?.detach().catch(() => {});
  }
}
