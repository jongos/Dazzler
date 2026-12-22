// Runs in the isolated rendered page. Return aggregate counts and positions only.
export function inspectCopy() {
  const root = document.querySelector("main,[role=main]") || document.body;
  const findings = [];
  const blocks = [];
  const segment = new Intl.Segmenter(undefined, { granularity: "word" });
  const tokens = (s) =>
    Array.from(segment.segment(s.normalize("NFKC").toLowerCase()))
      .filter((w) => w.isWordLike)
      .map((w) => w.segment);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let words = 0,
    linesBeforeAction = 0,
    actionSeen = false,
    limited = false,
    visited = 0,
    controls = 0,
    prose = 0;
  const range = document.createRange();
  const visible = (e) =>
    e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
    !e.closest("[hidden],script,style,template");
  const operational = !!root.querySelector("button,input,select,textarea,[role=button]");
  // Flag placement, never infer consent or remove disclosures.
  const actions = [];
  const notices = [];
  const seen = new Set();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (++visited > 1800) {
      limited = true;
      break;
    }
    if (n.nodeType === 3) {
      if (!n.data.trim() || !visible(n.parentElement)) continue;
      range.selectNodeContents(n);
      const rects = [...range.getClientRects()].filter(
        (b) =>
          b.width > 1 &&
          b.height > 1 &&
          b.right > 0 &&
          b.left < innerWidth &&
          b.top < innerHeight &&
          b.bottom > 0,
      );
      if (
        /\b(?:late cancellation|cancellation fee|training required|non.refundable|cannot be undone|permanently delete)\b/i.test(
          n.data.slice(0, 512),
        )
      ) {
        const box = range.getBoundingClientRect();
        if (box.width && box.height) notices.push(box.top);
      }
      if (!rects.length) continue;
      const count = tokens(n.data.slice(0, 2048)).length;
      if (n.length > 2048) limited = true;
      words += count;
      if (n.parentElement.closest("p,figcaption,small")) prose += count;
      if (!actionSeen) for (const b of rects) seen.add(Math.round(b.top));
      continue;
    }
    const control = n.matches(
      "button,a[href],input:not([type=hidden]),select,textarea,[role=button]",
    );
    if (!control && !n.matches("h1,h2,h3,p,small,label,figcaption,[role=heading],[role=status]"))
      continue;
    const b = n.getBoundingClientRect();
    if (
      control &&
      b.width &&
      b.height &&
      !n.matches(":disabled,[aria-disabled=true]") &&
      visible(n) &&
      /\b(?:book|reserve|pay|confirm|delete|purchase)\b/i.test(n.innerText || "")
    )
      actions.push(b.top);
    if (
      b.width < 2 ||
      b.height < 2 ||
      b.bottom <= 0 ||
      b.top >= innerHeight ||
      b.left >= innerWidth ||
      b.right <= 0 ||
      !visible(n)
    )
      continue;
    if (control && !n.matches(":disabled,[aria-disabled=true]")) {
      controls++;
      actionSeen = true;
    }
    if (blocks.length >= 80) {
      limited = true;
      continue;
    }
    const text = n.innerText || "";
    if (text.length > 1024) limited = true;
    const t = tokens(text.slice(0, 1024));
    if (!t.length) continue;
    const role = n.tagName;
    const protectedText =
      !!n.closest(
        "label,legend,[role=alert],[role=status],[aria-live],blockquote,[data-preserve],pre,code",
      ) || /\d|\b(must|cannot|not|required|warning|fee|unless|never|only|may)\b/i.test(text);
    const index = blocks.length;
    const add = (reason, other) => {
      if (findings.length >= 12) limited = true;
      if (findings.length < 12)
        findings.push({ index, role, reason, other, top: Math.round(b.top) });
    };
    const key = t.join(" ");
    const terms = new Set(
      t.filter(
        (x) =>
          ![
            "a",
            "an",
            "the",
            "to",
            "your",
            "our",
            "manage",
            "view",
            "all",
            "here",
            "you",
            "can",
            "below",
            "are",
            "of",
          ].includes(x),
      ),
    );
    const heading = n.matches("h1,h2,h3,[role=heading]");
    if (!protectedText) {
      if (
        (n.matches("button,[role=button]") && t.length > 4) ||
        (heading && t.length > 5 && operational)
      )
        add("review length");
      if (!control && !heading && !n.querySelector("a,button,input")) {
        for (let i = index - 1; i >= Math.max(0, index - 8); i--) {
          const prev = blocks[i];
          if (prev.control || prev.node.contains(n) || n.contains(prev.node)) continue;
          if (key === prev.key && t.length >= 2) {
            add("repeated copy", i);
            break;
          }
          if (
            prev.heading &&
            terms.size >= 2 &&
            prev.terms.size === terms.size &&
            [...terms].every((w) => prev.terms.has(w))
          ) {
            add("heading restated", i);
            break;
          }
        }
      }
    }
    blocks.push({ node: n, key, terms, control, heading });
  }
  if (
    actions.length &&
    notices.length &&
    Math.min(...notices) > Math.max(innerHeight, Math.min(...actions) + 48)
  )
    findings.unshift({
      reason: "check consequence below action",
      top: Math.round(Math.min(...notices)),
    });
  linesBeforeAction = actionSeen ? seen.size : null;
  return { words, prose, controls, linesBeforeAction, findings, limited };
}
export const choices = {
  length: ["Brief", "Standard", "Detailed"],
  familiarity: ["New", "Regular", "Expert"],
  visibility: ["Essentials", "Balanced", "Expanded"],
  expression: ["Quiet", "Balanced", "Expressive"],
  guidance: ["Independent", "Hints", "Guided"],
};
export function communication(input = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw Error("Invalid preferences");
  for (const [key, value] of Object.entries(input))
    if (!Object.hasOwn(choices, key) || !(value === "auto" || choices[key].includes(value)))
      throw Error("Invalid communication setting");
  return { ...input };
}
