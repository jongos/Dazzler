import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, readFile, unlink, rmdir } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { dashboard } from "../skills/dazzler-frontend/scripts/dashboard.mjs";
import { inspectCopy } from "../skills/dazzler-frontend/scripts/clarity.mjs";
import { paintedText } from "../skills/dazzler-frontend/scripts/paint.mjs";
import { finish, launch } from "../skills/dazzler-frontend/scripts/studio-check.mjs";
const chrome = { skip: process.env.DAZZLER_BROWSER !== "chrome" };
test("New UI receives a paired check and validated preferences only on request", async () => {
  assert.match(launch({ direction: "new" }).verification, /--original/);
  assert.doesNotMatch(launch({ intent: "audit", direction: "new" }).verification, /--original/);
  assert.equal(launch({}).communication, undefined);
  assert.throws(() => launch({ communication: { length: "never" } }));
  assert.throws(() => launch({ communication: { unknown: true } }));
  await assert.rejects(finish(["a.html", "b.html"]), /trusted previews/);
});
test(
  "Rendered copy signals distinguish redundant explanation from protected facts without logging content",
  chrome,
  async (t) => {
    const { chromium } = await import("playwright");
    const browser = await chromium.launch({ channel: "chrome", chromiumSandbox: true });
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.setContent(
      '<main><h1>API Keys</h1><p>Manage your API keys</p><p data-preserve>Manage your API keys</p><p role="alert">API keys required</p><small hidden>Secret details</small><button>Create Key</button></main>',
    );
    const r = await page.evaluate(inspectCopy);
    assert.deepEqual(
      r.findings.map((x) => x.reason),
      ["heading restated"],
    );
    assert.equal(r.words, 15);
    assert.ok(r.linesBeforeAction >= 3);
    assert.equal(r.controls, 1);
    assert.doesNotMatch(JSON.stringify(r), /API|secret/i);
    await page.setContent("<main><p>条件を確認してください</p><p>الإعدادات</p></main>");
    const other = await page.evaluate(inspectCopy);
    await page.setContent(
      '<main><button>Book</button><p style="margin-top:1300px">Late cancellation $30</p></main>',
    );
    assert.equal(
      (await page.evaluate(inspectCopy)).findings[0].reason,
      "check consequence below action",
    );
    assert.ok(other.words >= 2);
    assert.equal(other.linesBeforeAction, null);
    await page.setContent("<main>" + "<span>Item</span>".repeat(1000) + "</main>");
    assert.equal((await page.evaluate(inspectCopy)).limited, true);
  },
);
test(
  "Detect localized title loss over artwork even when most letters remain legible",
  chrome,
  async (t) => {
    const { chromium } = await import("playwright");
    const browser = await chromium.launch({ channel: "chrome", chromiumSandbox: true });
    t.after(() => browser.close());
    const page = await browser.newPage();
    await page.setContent(
      "<style>body{margin:0}h1{margin:0;font:900 80px/1 Arial;color:black;background:linear-gradient(to right,black 64px,white 64px)}</style><h1>HEADLINES</h1>",
    );
    const r = await paintedText(page);
    assert.ok(r.issues.some((x) => x.reason.includes("localized")));
    await page.addStyleTag({ content: "h1{background:white}" });
    assert.deepEqual((await paintedText(page)).issues, []);
  },
);
test(
  "Communication controls round trip without changing default token settings",
  chrome,
  async (t) => {
    const { chromium } = await import("playwright");
    const browser = await chromium.launch({ channel: "chrome", chromiumSandbox: true });
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: 320, height: 740 } });
    await page.setContent(dashboard());
    await page.locator("summary").click();
    await page.locator("#length").selectOption("Brief");
    await page.locator("#guidance").selectOption("Hints");
    const saved = () =>
      page.locator("#save").evaluate((a) => JSON.parse(decodeURIComponent(a.href.split(",")[1])));
    assert.deepEqual(launch({ communication: (await saved()).communication }).communication, {
      length: "Brief",
      guidance: "Hints",
    });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.locator("#clear").click();
    assert.equal((await saved()).communication, undefined);
  },
);
test(
  "Final verification binds all revisions and preserves an unresolved comparison",
  chrome,
  async (t) => {
    const dir = await mkdtemp(join(tmpdir(), "dazzler-review-")),
      out = join(dir, "views");
    const a = join(dir, "a.html"),
      b = join(dir, "b.html");
    await writeFile(a, "<h1>Entry</h1>");
    await writeFile(b, "<h1>New Revision</h1>");
    const r = await finish([a, a, b], undefined, out, false, true);
    const receipt = join(out, "verification.json");
    t.after(async () => {
      for (const f of [a, b, receipt, ...r.pair.captures, ...r.output.captures]) await unlink(f);
      for (const d of [join(out, "pair"), join(out, "final"), out, dir]) await rmdir(d);
    });
    const saved = JSON.parse(await readFile(receipt, "utf8"));
    assert.equal(saved.hold, true);
    assert.equal(saved.comparison, "duplicate");
    assert.notEqual(saved.hash, saved.previews[0]);
    assert.equal(saved.hash, r.output.outputs[0].hash);
  },
);
