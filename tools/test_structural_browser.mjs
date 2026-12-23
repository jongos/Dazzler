// Disposable report and editor. No service, credentials or project content.
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import assert from "node:assert/strict";
import { inspectFocus } from "../skills/dazzler-frontend/scripts/render-focus.mjs";
import { inspectStructure } from "../skills/dazzler-frontend/scripts/structural.mjs";
const root = resolve(process.argv[2] ?? "dist/browser/structural");
await mkdir(root);
const browser = await chromium.launch({
  chromiumSandbox: true,
  ...(process.env.DAZZLER_BROWSER === "chrome" ? { channel: "chrome" } : {}),
});
const observations = [];
const variants = [
  "normal",
  "translation",
  "no-image",
  "more-records",
  "empty",
  "deadline-late",
  "deadline-revised",
];
function report(state) {
  const overdue = state.startsWith("deadline");

  const title =
    state === "translation"
      ? "<span lang=de>Genehmigungs&shy;übersicht für den regionalen Lieferverkehr</span> · <bdi lang=ar dir=rtl>تقرير التوزيع</bdi>"
      : "Weekly Dispatch";
  const rows = state === "more-records" ? 14 : state === "empty" ? 0 : 3;
  const detail =
    state === "translation"
      ? "<bdi dir=rtl>محطة التوزيع الشمالية ١٢</bdi> · AB-41"
      : "North Dock · AB-41";
  const due =
    '<p id="due">' +
    (overdue ? "Approval overdue · dispatch paused" : "Approval due Friday") +
    "</p>";
  const summary =
    '<p id="quantity" data-dazzler-fact="quantity">' + rows + " scheduled pickups</p>";
  return (
    '<!doctype html><html lang="en"><meta charset="utf-8"><title>Dispatch</title><style>body{font:18px/1.45 Arial;background:white;color:#19263c;margin:6vw;overflow-wrap:anywhere}main{max-width:42em;margin:auto}h1{font-size:clamp(2rem,5vw,4rem);line-height:1.05}#lead{display:flex;align-items:center;gap:1em;border-top:solid 3px}#lead p{font-size:1.55em;font-weight:bold}#due{color:#963406}#lead svg{flex:none;width:48px}li{padding:6px;border-bottom:1px solid #abb5c6}</style><main><h1>' +
    title +
    '</h1><section id="lead">' +
    (state === "no-image"
      ? ""
      : '<svg viewBox="0 0 50 50" aria-hidden="true"><path d="M0 0 H18 L48 25 L18 50 H0 L30 25Z" fill="#205ada"/></svg>') +
    summary +
    "</section>" +
    due +
    "<h2>Route Manifest</h2>" +
    (rows
      ? "<ol>" +
        Array.from({ length: rows }, (_, i) => "<li>" + detail + " · " + (i + 1) + "</li>").join(
          "",
        ) +
        "</ol>"
      : '<p id="empty">No pickups scheduled.</p>') +
    "</main></html>"
  );
}
const editor =
  '<!doctype html><label>Draft<textarea></textarea></label><button id="save">Save</button><button id="check" hidden>Check status</button><button id="merge" hidden>Review latest</button><output></output><script>' +
  'const input=document.querySelector("textarea"),statusText=document.querySelector("output");let rev=1;const service={rev:1,stored:"Initial",writes:0};window.service=service;' +
  'save.onclick=()=>{try{localStorage.setItem("draft",input.value)}catch{statusText.textContent="Local storage unavailable";return}' +
  'if(service.rev!==rev){statusText.textContent="Conflict";merge.hidden=false;return}' +
  'service.stored=input.value;service.writes++;service.rev++;if(window.lost){save.disabled=true;check.hidden=false;statusText.textContent="Save uncertain";return}rev=service.rev;statusText.textContent="Saved"};' +
  'check.onclick=()=>{if(service.stored===input.value&&service.rev===rev+1){rev=service.rev;statusText.textContent="Saved";check.hidden=true;save.disabled=false}};' +
  'merge.onclick=()=>{input.value=service.stored+" / "+input.value;rev=service.rev;merge.hidden=true;statusText.textContent="Review changes"};</script>';
try {
  for (const width of [390, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      offline: true,
      serviceWorkers: "block",
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    for (const state of variants) {
      if (state === "deadline-revised") {
        // Only revisit the lead after the prior observation misses its task requirement.
        const prior = observations.at(-1);
        assert(prior.missed);
        await page.evaluate(({ requirement, lead }) => {
          const priority = document.getElementById(requirement);
          const previous = document.getElementById(lead);
          previous.replaceWith(priority);
          document.querySelector("#lead").after(previous);
        }, prior);
      } else await page.setContent(report(state));
      const info = await inspectStructure(page);
      assert.deepEqual(info.failures, []);
      const observed = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > innerWidth,
        records: document.querySelectorAll("li").length,
        visible: [...document.querySelectorAll("h1,#due,#quantity,h2,li")].every(
          (e) => e.getBoundingClientRect().width && e.scrollWidth <= e.clientWidth + 1,
        ),
        asset: !!document.querySelector("svg"),
        mixed: !!document.querySelector("bdi[dir=rtl]"),
        empty: !!document.querySelector("#empty"),
      }));
      assert(!observed.overflow && observed.visible && !info.limited);
      assert.equal(observed.records, state === "more-records" ? 14 : state === "empty" ? 0 : 3);
      assert.equal(observed.asset, state !== "no-image");
      assert.equal(observed.mixed, state === "translation");
      assert.equal(observed.empty, state === "empty");
      const requirement = state.startsWith("deadline") ? "due" : "quantity";
      const focus = await inspectFocus(
        page,
        ["quantity", "due"].map((id) => ({
          id,
          selector: "#" + id,
          placement: "initial",
          reason: "Reader needs timing and quantity",
        })),
      );
      assert(focus.targets.every((x) => x.status === "observed"));
      const [first, second] = focus.targets.sort((a, b) => a.rect.y - b.rect.y);
      assert(parseFloat(first.font.size) > parseFloat(second.font.size));
      const missed = first.id !== requirement;
      assert.equal(missed, state === "deadline-late");
      if (state === "normal") assert.equal(info.cases.length, 5);
      const image = width + "-" + state + ".png";
      await page.screenshot({ path: join(root, image), fullPage: true });
      observations.push({
        image,
        requirement,
        lead: first.id,
        leadY: first.rect.y,
        secondaryY: second.rect.y,
        ...observed,
        missed,
        reconsider: "When approval becomes overdue or clears",
        stress: info.failures,
      });
    }
    for (const scenario of ["denied", "lost", "stale"]) {
      await page.route("https://fixture.invalid/" + scenario, (route) =>
        route.fulfill({ contentType: "text/html", body: editor }),
      );
      await page.goto("https://fixture.invalid/" + scenario);
      await page.evaluate((s) => {
        window.lost = s === "lost";
        if (s === "denied") {
          window.originalSet = Object.getOwnPropertyDescriptor(Storage.prototype, "setItem");
          Object.defineProperty(Storage.prototype, "setItem", {
            configurable: true,
            value() {
              throw new DOMException("Denied", "SecurityError");
            },
          });
        }
        if (s === "stale") {
          window.service.rev++;
          window.service.stored = "Newer";
        }
      }, scenario);
      const input = page.locator("textarea"),
        status = page.locator("output");
      await input.fill("Retain ١٢");
      await page.locator("#save").press("Enter");
      assert.equal(await input.inputValue(), "Retain ١٢");
      assert.equal(
        await status.innerText(),
        { denied: "Local storage unavailable", lost: "Save uncertain", stale: "Conflict" }[
          scenario
        ],
      );
      const before = await page.evaluate(() => window.service);
      if (scenario === "lost") {
        assert.equal(before.writes, 1);
        assert(await page.locator("#save").isDisabled());
        await page.locator("#check").press("Enter");
      } else {
        assert.equal(before.writes, 0);
        if (scenario === "stale") {
          assert.equal(before.stored, "Newer");
          await page.locator("#merge").press("Enter");
          assert.equal(await input.inputValue(), "Newer / Retain ١٢");
        } else
          await page.evaluate(() => {
            Object.defineProperty(Storage.prototype, "setItem", window.originalSet);
          });
        await page.locator("#save").press("Enter");
      }
      const after = await page.evaluate(() => window.service);
      assert.equal(after.writes, 1);
      assert.equal(after.stored, await input.inputValue());
      assert.equal(await status.innerText(), "Saved");
      observations.push({ width, scenario, confirmedEffects: after.writes });
    }
    assert.deepEqual(errors, []);
    await context.close();
  }
  await writeFile(join(root, "observations.json"), JSON.stringify(observations, null, 2));
  console.log(
    "14 report renders, two expected priority misses repaired, six offline recovery paths with one effect each.",
  );
} finally {
  await browser.close();
}
