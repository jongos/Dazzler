import { readLimited } from "./runtime.mjs";
import { writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";

// Runs in the offline browser. Never click a control or edit an application to probe it.
export function measureStructure(draw) {
  const controls =
    "a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=tab],[data-dazzler-action]";
  const regions =
    "header,nav,main,article,section,aside,footer,ul,ol,form,table,figure,[role=navigation],[role=group]";
  const selector = [
    regions,
    controls,
    "h1,h2,h3,h4,p,li,tr,th,[data-dazzler-fact],[role=alert]",
  ].join(",");
  const visible = (e) =>
    e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
    e.getBoundingClientRect().width > 0 &&
    e.getBoundingClientRect().height > 0;
  const list = (d, sel) => Array.from(d.querySelectorAll(sel)).filter(visible);
  const raw = document.body.querySelectorAll("*");
  if (raw.length > 3500 || document.documentElement.outerHTML.length > 6000000)
    return { limited: true, failures: [], cases: [] };
  const entries = list(document, selector);
  const active = (e) =>
    !e.matches(":disabled") && !e.closest("[inert],[aria-disabled=true],[aria-hidden=true]");
  const label = (e) =>
    e.getAttribute("data-dazzler-action") ||
    e.getAttribute("aria-label") ||
    e
      .getAttribute("aria-labelledby")
      ?.split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent)
      .join(" ") ||
    e.labels?.[0]?.innerText ||
    (e.matches("input[type=submit],input[type=button]") ? e.value : "") ||
    e.name ||
    e.innerText ||
    e.title ||
    e.querySelector("img")?.alt ||
    "";
  const norm = (t) => t.trim().replace(/\s+/g, " ").slice(0, 512);
  const actions = entries.filter((e) => e.matches(controls) && active(e));
  const facts = entries.filter((e) => e.hasAttribute("data-dazzler-fact"));
  if (entries.length > 160) return { limited: true, failures: [], cases: [] };
  const tokens = {
    actions: actions.map((e) => [
      norm(label(e)),
      e.getAttribute("href") ??
        e.getAttribute("formaction") ??
        (e.type === "submit" ? e.form?.getAttribute("action") : null),
      e.type || e.getAttribute("role") || e.localName,
    ]),
    facts: facts.map((e) => [e.dataset.dazzlerFact, norm(e.innerText || e.textContent)]),
  };
  const out = {
    tokens,
    limited:
      actions.some((e) => label(e).length > 512) ||
      actions.some((e) => !norm(label(e))) ||
      facts.some((e) => e.innerText?.length > 512),
    cases: [],
    failures: [],
  };
  const groups = document.querySelectorAll("main > section");
  out.groupTrial =
    groups.length === 2 &&
    [...groups].every(
      (e) =>
        e.matches("main>section:has(>h2:first-child + p + button:last-child)") &&
        getComputedStyle(e).display === "block" &&
        [...e.children].every((c) => getComputedStyle(c).position === "static") &&
        e.getBoundingClientRect().width >= 300,
    );
  // A static sandbox keeps probe text, error states and missing assets away from live handlers.
  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-same-origin");
  frame.style.cssText =
    "position:fixed!important;left:-30000px!important;top:0!important;border:none!important;width:" +
    innerWidth +
    "px!important;height:" +
    innerHeight +
    "px!important;display:block!important";
  // Recreate a static document without custom-element callbacks or new remote requests.
  const docCopy = document.implementation.createHTMLDocument("");
  const clone = docCopy.importNode(document.documentElement, true);
  if (
    clone.querySelector("link[rel=stylesheet],iframe,object,embed") ||
    document.adoptedStyleSheets.length ||
    [...raw].some((e) => e.shadowRoot)
  )
    out.limited = true;
  for (const el of clone.querySelectorAll("[src],[srcset],[poster]")) {
    if (!el.getAttribute("src")?.startsWith("data:")) el.removeAttribute("src");
    el.removeAttribute("srcset");
    el.removeAttribute("poster");
  }
  clone
    .querySelectorAll("script,iframe,link,meta,base,object,embed,audio,video,source")
    .forEach((e) => e.remove());
  document.body.append(frame);
  try {
    const doc = frame.contentDocument;
    if (!doc) return { ...out, limited: true };
    const deny = doc.createElement("meta");
    deny.httpEquiv = "Content-Security-Policy";
    deny.content =
      "default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src data:; base-uri 'none'; form-action 'none'";
    doc.head.prepend(deny);
    if (!clone.querySelector("head") || !clone.querySelector("body"))
      return { ...out, limited: true };
    doc.replaceChild(doc.adoptNode(clone), doc.documentElement);
    const style = doc.createElement("style");
    style.textContent = "*,:before,:after{animation:none!important;transition:none!important}";
    doc.head.append(style);
    const all = list(doc, selector);
    if (all.length !== entries.length || all.some((e, i) => e.localName !== entries[i].localName))
      out.limited = true;
    const box = (e) => e.getBoundingClientRect();
    const clipped = (e) => {
      const c = doc.defaultView.getComputedStyle(e);
      return (
        (e.clientWidth && e.scrollWidth > e.clientWidth + 2 && !/auto|scroll/.test(c.overflowX)) ||
        (e.clientHeight && e.scrollHeight > e.clientHeight + 2 && !/auto|scroll/.test(c.overflowY))
      );
    };
    const baseline = new Set(all.filter(clipped));
    const wide = Math.max(innerWidth, doc.documentElement.scrollWidth);
    const initial = all.filter((e) => e.matches(controls));
    out.targets = [];
    const probe = (name, targets, apply) => {
      if (!targets.length) return;
      const undo = targets.map(apply);
      const issues =
        all.some((e) => !baseline.has(e) && clipped(e)) ||
        doc.documentElement.scrollWidth > wide + 2 ||
        initial.some((e) => !visible(e)) ||
        targets.some((e) =>
          [...e.children].some((n) => n.hasAttribute("data-probe") && clipped(n)),
        );
      out.cases.push(name);
      if (issues) {
        out.failures.push(name);
        if (["translation", "long-heading"].includes(name))
          for (const t of targets) {
            if (baseline.has(t) || !clipped(t)) continue;
            const el = entries[all.indexOf(t)];
            if (
              !el ||
              !["button", "p", "a", "summary", "th", "li", "h1", "h2", "h3"].includes(el.localName)
            )
              continue;
            const path = [];
            for (let n = el; n !== document.body && n && path.length < 16; n = n.parentElement)
              path.unshift(Array.prototype.indexOf.call(n.parentElement.children, n) + 1);
            if (path.length < 16) out.targets.push(path);
          }
      }
      undo.reverse().forEach((f) => f());
    };
    const pick = (sel) => all.filter((e) => e.matches(sel)).slice(0, 6);
    function extend(text) {
      return (e) => {
        const t = doc.createTextNode(text);
        e.append(t);
        return () => t.remove();
      };
    }
    probe(
      "long-heading",
      pick("h1,h2"),
      extend(" — Additional regional delivery and compliance information"),
    );
    probe(
      "translation",
      [...pick("button,summary,a[href]"), ...pick("th,li,h3,p")],
      extend(" · Zuständigkeitsprüfung \u2067تأكيد الطلب ١٢٣\u2069"),
    );
    probe(
      "more-records",
      pick("ul,ol,tbody,table")
        .filter((e) => e.querySelector("li,tr"))
        .slice(0, 2),
      (e) => {
        const row = e.querySelector("li,tr");
        const copies = Array.from({ length: 3 }, () => row.cloneNode(true));
        for (const c of copies) {
          c.removeAttribute("id");
          c.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
          row.after(c);
        }
        return () => copies.forEach((c) => c.remove());
      },
    );
    probe("missing-media", list(doc, "img,svg,canvas,picture").slice(0, 8), (e) => {
      const old = e.getAttribute("style");
      e.style.setProperty("display", "none", "important");
      return () => (old === null ? e.removeAttribute("style") : e.setAttribute("style", old));
    });
    probe("error", pick("form,main").slice(-1), (e) => {
      const a = doc.createElement("p");
      a.setAttribute("role", "alert");
      a.dataset.probe = "";
      a.textContent = "Changes pending. Check the saved version before retrying.";
      e.prepend(a);
      return () => a.remove();
    });
    // Replace branding with empty space and normalize type before measuring. Draw only anonymous geometry.
    style.textContent +=
      "*,:before,:after{color:black!important;background:none!important;box-shadow:none!important;text-shadow:none!important;font:16px/1.4 Arial!important;letter-spacing:normal!important;text-transform:none!important}::before,::after{content:none!important}img,svg,canvas,picture,[role=img],[data-dazzler-brand]{visibility:hidden!important}";
    const nodes = all.filter(visible);

    const boxes = nodes.map(box);
    const index = new Map(nodes.map((e, i) => [e, i]));
    const order = nodes
      .map((e, i) => i)
      .sort(
        (a, b) =>
          Math.round(boxes[a].top / 8) - Math.round(boxes[b].top / 8) ||
          boxes[a].left - boxes[b].left,
      );
    const last = new Map();
    out.shape = nodes.map((e, i) => {
      const parent = index.get(e.parentElement?.closest(regions)) ?? -1;
      const a = boxes[i],
        b = boxes[last.get(parent)];
      last.set(parent, i);
      const beside =
        b &&
        Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top) + 2 &&
        (b.right <= a.left + 1 || a.right <= b.left + 1);
      const role = e.matches("[role=navigation]")
        ? "nav"
        : e.matches(controls)
          ? "control"
          : e.matches(regions) && !e.matches("nav,form,table")
            ? "group"
            : e.localName;
      return [role, parent, order.indexOf(i), beside ? 1 : 0];
    });
    // Compare identities only between revisions. A different navigation order
    // across alternatives is legitimate when the same outcomes remain reachable.
    out.actionOrder = order
      .map((i) => actions.indexOf(entries[all.indexOf(nodes[i])]))
      .filter((i) => i >= 0);
    if (draw) {
      out.wireCropped = doc.documentElement.scrollHeight > 4096;
      const c = doc.createElement("canvas");
      c.width = innerWidth;
      c.height = Math.min(4096, Math.max(innerHeight, doc.documentElement.scrollHeight));
      const g = c.getContext("2d");
      g.fillStyle = "white";
      g.fillRect(0, 0, c.width, c.height);
      for (const [i, r] of boxes.entries()) {
        const role = out.shape[i][0];
        g.strokeStyle = "#777";
        g.fillStyle = "#222";
        if (role === "control") g.fillRect(r.left, r.top, r.width, r.height);
        else if (nodes[i].matches(regions)) g.strokeRect(r.left, r.top, r.width, r.height);
        else g.fillRect(r.left, r.top, Math.min(r.width, 320), role === "h1" ? 10 : 4);
      }
      out.wire = c.toDataURL().split(",")[1];
    }
    return out;
  } finally {
    frame.remove();
  }
}

export async function inspectStructure(page, save) {
  const { wire, tokens, targets, actionOrder, ...info } = await page.evaluate(
    measureStructure,
    !!save,
  );
  Object.defineProperty(info, "targets", { value: targets ?? [] });
  if (save && wire) await save(Buffer.from(wire, "base64"));
  if (tokens) {
    const inventory = {};
    for (const [k, v] of Object.entries(tokens)) {
      inventory[k] = v.map((x) => createHash("sha256").update(JSON.stringify(x)).digest("hex"));
      info[k] = v.length;
    }
    Object.defineProperty(info, "inventory", { value: inventory });
    Object.defineProperty(info, "reading", {
      value: actionOrder?.map((i) => inventory.actions[i]),
    });
  }
  return info;
}
export function losses(a, b) {
  if (!a && !b) return [];
  if (!a?.inventory || !b?.inventory) return ["unverified inventory"];
  const changed = [];
  for (const key of ["actions", "facts"]) {
    const remaining = [...b.inventory[key]];
    for (const token of a.inventory[key]) {
      const i = remaining.indexOf(token);
      if (i < 0) {
        changed.push("check missing or changed " + key);
        break;
      }
      remaining.splice(i, 1);
    }
  }
  return changed;
}
export function shiftedActions(a, b) {
  if (!a?.inventory || !b?.inventory) return false;
  // Ignore newly added controls while preserving the order of repeated ones.
  function displaced(previous, current) {
    if (!previous || !current || previous.length < 2) return false;
    let i = 0;
    for (const token of current) if (token === previous[i]) i++;
    return i !== previous.length;
  }
  return (
    !losses(a, b).length &&
    (displaced(a.inventory.actions, b.inventory.actions) || displaced(a.reading, b.reading))
  );
}
export function neutral(a, b) {
  if (
    a?.limited ||
    b?.limited ||
    !a?.shape ||
    !b?.shape ||
    Math.min(a.shape.length, b.shape.length) < 3
  )
    return "insufficient";
  // Compare the task skeleton again without supporting paragraphs. A caption alone
  // should not make an otherwise identical workflow pass.
  function core(shape) {
    const ids = new Map(
      shape
        .map((x, i) => [i, x])
        .filter(([, x]) => x[0] !== "p")
        .map(([i], j) => [i, j]),
    );
    const ranks = [...ids.keys()].map((i) => shape[i][2]).sort((x, y) => x - y);
    return [...ids.keys()].map((i) => {
      const [role, parent, order, beside] = shape[i];
      return [role, ids.get(parent) ?? -1, ranks.indexOf(order), beside];
    });
  }
  const left = core(a.shape),
    right = core(b.shape);
  return JSON.stringify(a.shape) === JSON.stringify(b.shape) ||
    (left.length >= 3 && JSON.stringify(left) === JSON.stringify(right))
    ? "similar"
    : "different";
}
export function againstPeer(before, after, peer) {
  if (!peer) return [];
  return before.views.flatMap((v) => {
    const a = v.structure,
      b = after.views.find((x) => x.width === v.width)?.structure,
      p = peer.views.find((x) => x.width === v.width)?.structure;
    return neutral(a, p) === "different" && neutral(b, p) === "similar"
      ? [v.width + " converged on alternative"]
      : [];
  });
}
export async function structuralCandidate(file, path, hash, kind, views) {
  const bytes = await readLimited(file);
  if (createHash("sha256").update(bytes).digest("hex") !== hash) throw Error("Stale source");
  const html = bytes.toString("utf8");
  if (!/<\/head\s*>/i.test(html)) throw Error("Reflow in host renderer");
  const selectors = new Set();
  for (const indices of views.flatMap((v) => v.structure.targets)) {
    if (
      !Array.isArray(indices) ||
      !indices.length ||
      indices.length > 16 ||
      !indices.every((n) => Number.isInteger(n) && n > 0)
    )
      throw Error("Invalid preview target");
    selectors.add("body" + indices.map((i) => " > :nth-child(" + i + ")").join(""));
  }
  if (kind === "wrap" && !selectors.size) throw Error("Inspect containing block in host renderer");
  const group = "main>section:has(>h2:first-child + p + button:last-child)";
  const rule =
    kind === "group"
      ? group +
        "{display:grid!important;grid-template-columns:minmax(0,1fr) fit-content(47%);align-items:center;column-gap:1em}" +
        group +
        ">h2{grid-column:1/-1}" +
        group +
        ">button{min-inline-size:0;white-space:normal;overflow-wrap:anywhere}"
      : [...selectors].join(",") +
        "{overflow-wrap:anywhere!important;white-space:normal!important;min-inline-size:0!important;max-inline-size:100%!important;block-size:auto!important}";
  const style = "<style>@media screen{" + rule + "}</style>";
  await writeFile(path, html.replace(/<\/head\s*>/i, style + "</head>"), { flag: "wx" });
  return {};
}
