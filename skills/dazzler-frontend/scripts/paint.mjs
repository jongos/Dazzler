/** Compare painted text with black and white control renders of the same glyphs. */
export async function paintedText(page, capture) {
  const selector = "h1,h2,h1 span,h2 span,[role=heading],button,main p,label,main a";
  const regions = await page.evaluate(
    (sel) =>
      Array.from(document.querySelectorAll(sel))
        .slice(0, 120)
        .flatMap((e, i) => {
          const b = e.getBoundingClientRect();
          if (
            !e.textContent.trim() ||
            b.width < 1 ||
            b.height < 1 ||
            b.top >= innerHeight ||
            b.left >= innerWidth ||
            b.bottom <= 0 ||
            b.right <= 0 ||
            !e.checkVisibility({ visibilityProperty: true })
          )
            return [];
          const s = getComputedStyle(e);
          const size = parseFloat(s.fontSize);
          const tight =
            size >= 36 &&
            parseFloat(s.letterSpacing) / size <= (size >= 96 ? -0.04 : -0.05) &&
            (parseInt(s.fontWeight) >= 800 || parseFloat(s.webkitTextStrokeWidth) > 0);
          return [
            {
              i,
              tight,
              tag: e.tagName,
              x: Math.max(0, Math.floor(b.left)),
              y: Math.max(0, Math.floor(b.top)),
              right: Math.min(innerWidth, Math.ceil(b.right)),
              bottom: Math.min(innerHeight, Math.ceil(b.bottom)),
            },
          ];
        }),
    selector,
  );
  const actual = await page.screenshot({ animations: "disabled", timeout: 8000 });
  if (capture) await capture(actual);
  if (!regions.length) return { tested: 0, issues: [], limited: true };
  const shots = [actual.toString("base64")];
  for (const color of ["black", "white", "transparent"]) {
    const style = color
      ? `:is(${selector}),:is(${selector}) *{-webkit-text-fill-color:${color}!important;-webkit-text-stroke-color:${color}!important;text-shadow:none!important;transition:none!important}`
      : "";
    shots.push(
      (await page.screenshot({ style, animations: "disabled", timeout: 8000 })).toString("base64"),
    );
  }
  return page.evaluate(
    async ({ shots, regions }) => {
      const canvas = document.createElement("canvas");
      canvas.width = innerWidth;
      canvas.height = innerHeight;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      const [actual, dark, light, back] = await Promise.all(
        shots.map(async (data) => {
          const img = new Image();
          img.src = "data:image/png;base64," + data;
          await img.decode();
          ctx.drawImage(img, 0, 0);
          return ctx.getImageData(0, 0, innerWidth, innerHeight).data;
        }),
      );
      // Use the already decoded screenshot. Separate neutral surfaces from chromatic accents.
      // Stringified in the browser by Playwright, so this function must have no imports.
      function palettePixels(pixels, width, height) {
        const bins = Array(15).fill(0);
        let samples = 0;
        for (let y = 3; y < height; y += 7)
          for (let x = 3; x < width; x += 7) {
            const i = (y * width + x) * 4;
            const r = pixels[i],
              g = pixels[i + 1],
              b = pixels[i + 2];
            const top = Math.max(r, g, b),
              delta = top - Math.min(r, g, b);
            if (delta < 28) bins[12 + (top < 85 ? 0 : top < 175 ? 1 : 2)]++;
            else {
              const hue =
                top === r ? (g - b) / delta : top === g ? 2 + (b - r) / delta : 4 + (r - g) / delta;
              bins[(Math.round(hue * 2) + 12) % 12]++;
            }
            samples++;
          }
        return samples ? bins.map((n) => Math.round((n * 10000) / samples)) : null;
      }

      const palette = palettePixels(actual, innerWidth, innerHeight);
      let tested = 0;
      const issues = [];
      for (const { i, tight, tag, x, y, right, bottom } of regions.slice(0, 24)) {
        const patches = new Map();
        let total = 0,
          faint = 0;
        for (let v = y; v < bottom; v++)
          for (let u = x; u < right; u++) {
            const k = 4 * (v * innerWidth + u);
            if (light[k] - dark[k] < 160) continue;
            total++;
            const weak =
              Math.max(
                Math.abs(actual[k] - back[k]),
                Math.abs(actual[k + 1] - back[k + 1]),
                Math.abs(actual[k + 2] - back[k + 2]),
              ) < 40;
            if (weak) faint++;
            if (/^H/.test(tag)) {
              const cell = (v >> 5) * Math.ceil(innerWidth / 32) + (u >> 5);
              const patch = patches.get(cell) ?? [0, 0];
              patch[0]++;
              if (weak) patch[1]++;
              patches.set(cell, patch);
            }
          }
        if (total < 20) {
          if (/^H/.test(tag)) issues.push({ i, tag, reason: "no measurable glyphs" });
          continue;
        }
        tested++;
        if (tight && total / ((right - x) * (bottom - y)) > 0.2)
          issues.push({
            i,
            tag,
            reason: "dense glyphs with tight tracking — inspect letter separation",
          });
        if (
          faint / total <= 0.35 &&
          [...patches.values()].some(([pixels, lost]) => pixels >= 45 && lost / pixels >= 0.7)
        )
          issues.push({ i, tag, reason: "localized loss of lettering against background" });
        if (faint / total > 0.35)
          issues.push({
            i,
            tag,
            reason: "weak painted separation",
            fraction: +(faint / total).toFixed(2),
          });
      }
      return { tested, issues, palette, limited: regions.length > 24 || tested === 0 };
    },
    { shots, regions },
  );
}

// Bound the scan to visible text lines. Touching line boxes alone are not a collision.
export async function slideLines(page, count, capture) {
  const states = [];
  for (let slide = 1; slide <= Math.min(count, 12); slide++) {
    if (slide > 1) {
      const next = page.getByRole("button", { name: /^next\b/i });
      if ((await next.count()) !== 1 || !(await next.isEnabled())) break;
      try {
        await next.click({ timeout: 1500 });
      } catch {
        break;
      }
      await page.waitForTimeout(300);
    }
    const state = await page.evaluate(() => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const tiny = new Set(),
        lines = [],
        hits = [];
      let node,
        n = 0;
      while ((node = walker.nextNode())) {
        if (++n > 1200 || lines.length >= 300) break;
        const e = node.parentElement;
        if (
          !node.data.trim() ||
          e.closest("svg,script,style") ||
          !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })
        )
          continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) {
          if (lines.length >= 300) break;
          if (
            r.width < 4 ||
            r.height < 4 ||
            r.bottom <= 0 ||
            r.top >= innerHeight ||
            r.right <= 0 ||
            r.left >= innerWidth
          )
            continue;
          // Range height reflects CSS scaling, unlike the computed font size.
          if (r.height < 10 && node.data.trim().length >= 8) tiny.add(n);
          for (const l of lines) {
            if (hits.length >= 3) break;
            if (
              l.n !== n &&
              Math.min(l.r.right, r.right) - Math.max(l.r.left, r.left) > 6 &&
              Math.min(l.r.bottom, r.bottom) - Math.max(l.r.top, r.top) >
                0.32 * Math.min(r.height, l.r.height)
            )
              hits.push([l.n, n]);
          }
          lines.push({ r, n });
        }
      }
      return {
        hits,
        tiny: tiny.size,
        limited: n > 1200 || lines.length >= 300 || !lines.length,
        text: document.body.innerText.slice(0, 12000),
      };
    });
    if (capture && slide > 1)
      await capture(await page.screenshot({ animations: "disabled", timeout: 8000 }), slide);
    states.push(state);
  }
  return {
    seen: states.length,
    limited:
      states.length < count ||
      new Set(states.map((s) => s.text)).size !== count ||
      states.some((s) => s.limited),
    smallText: states.flatMap((s, i) => (s.tiny >= 2 ? [{ slide: i + 1, nodes: s.tiny }] : [])),
    overlaps: states.flatMap((s, i) => (s.hits.length ? [{ slide: i + 1, lines: s.hits }] : [])),
  };
}
