// Check the shipped local editor in disposable contexts. No remote writes or template edits.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const path = require("node:path");
const templates = path.resolve(__dirname, "../skills/dazzler-frontend/assets/templates");
const origin = "https://editor.invalid";
const editor = origin + "/ui/webapp-workspace/index.html";
const original = "Draft before the change — ١٢";
const content = "مسودة ABC-123 — café 🙂\n" + "AB12".repeat(40);
(async () => {
  const browser = await chromium.launch(
    process.env.PLAYWRIGHT_CHANNEL
      ? { channel: process.env.PLAYWRIGHT_CHANNEL, chromiumSandbox: true }
      : {},
  );
  const results = [];
  try {
    for (const width of [320, 1440])
      for (const storage of ["available", "denied", "quota"]) {
        const context = await browser.newContext({
          viewport: { width, height: 900 },
          offline: true,
        });
        try {
          // A stable, intercepted origin gives Chromium a single storage partition across reloads.
          await context.route("**/*", async (route) => {
            const url = new URL(route.request().url());
            if (url.origin !== origin) return route.abort();
            if (url.pathname === "/seed")
              return route.fulfill({
                contentType: "text/html",
                body: "<!doctype html><title>Seed</title>",
              });
            if (
              !/^\/(?:ui\/webapp-workspace\/(?:index\.html|(?:styles|tokens)\.css)|fonts\/(?:[\w-]+\/)?[\w.%\-]+\.(?:css|ttf|otf|woff2?))$/.test(
                url.pathname,
              )
            )
              return route.abort();
            const resource = decodeURIComponent(url.pathname.slice(1));
            if (
              !/^[\w./\[\]-]+$/.test(resource) ||
              resource.includes("..") ||
              resource.startsWith("/")
            )
              return route.abort();
            return route.fulfill({ path: path.join(templates, resource) });
          });
          const page = await context.newPage();
          await page.goto(origin + "/seed");
          await page.evaluate(
            (value) => localStorage.setItem("dazzler-margin-draft", value),
            original,
          );
          await context.addInitScript((mode) => {
            if (mode === "available") return;
            const get = Storage.prototype.getItem,
              set = Storage.prototype.setItem;
            const fail = () => {
              throw new DOMException(
                "Synthetic storage failure",
                mode === "quota" ? "QuotaExceededError" : "SecurityError",
              );
            };
            if (mode === "denied") Storage.prototype.getItem = fail;
            Storage.prototype.setItem = fail;
            window.restoreStorage = () => {
              Storage.prototype.getItem = get;
              Storage.prototype.setItem = set;
            };
          }, storage);
          const errors = [];
          page.on("pageerror", (e) => errors.push(e.message));
          await page.goto(editor);
          await page.evaluate(() => document.fonts.ready);
          assert(
            await page.evaluate(
              () =>
                [...document.styleSheets].length === 2 &&
                document.fonts.check('17px "Work Sans"') &&
                [...document.fonts].some((f) => f.status === "loaded"),
            ),
          );
          const draft = page.locator("#draft"),
            save = page.locator("#save"),
            status = page.getByRole("status");
          if (storage !== "denied") assert.equal(await draft.inputValue(), original);
          await draft.fill(content);
          await save.evaluate((el) => {
            el.lang = "de";
            el.textContent = "Entwurf auf diesem Gerät speichern";
          });
          await draft.focus();
          await page.keyboard.press("Tab");
          assert(await save.evaluate((el) => el === document.activeElement));
          await page.keyboard.press("Enter");
          assert.equal(await draft.inputValue(), content);
          assert.match(
            await status.innerText(),
            storage === "available" ? /saved in this browser/ : /unavailable/,
          );
          assert(
            await save.evaluate((el) => {
              const r = el.getBoundingClientRect();
              return (
                r.left >= 0 &&
                r.right <= innerWidth &&
                el.scrollWidth <= el.clientWidth + 1 &&
                el.scrollHeight <= el.clientHeight + 1
              );
            }),
          );
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
          if (storage !== "available") {
            await page.evaluate(() => window.restoreStorage());
            assert.equal(
              await page.evaluate(() => localStorage.getItem("dazzler-margin-draft")),
              original,
            );
            await draft.fill(content + "!");
            assert.equal(await draft.inputValue(), content + "!");
            await draft.fill(content);
            assert.equal(await draft.inputValue(), content);
            await save.press("Enter");
            assert.match(await status.innerText(), /saved in this browser/);
          }
          assert.equal(
            await page.evaluate(() => localStorage.getItem("dazzler-margin-draft")),
            content,
          );
          await page.reload();
          if (storage === "denied") {
            assert.notEqual(await draft.inputValue(), content);
            await page.evaluate(() => window.restoreStorage());
          } else assert.equal(await draft.inputValue(), content);
          assert.equal(
            await page.evaluate(() => localStorage.getItem("dazzler-margin-draft")),
            content,
          );
          assert.deepEqual(errors, []);
          results.push({ width, storage, status: "pass" });
        } finally {
          await context.close();
        }
      }
    console.log(
      JSON.stringify({
        results,
        scope:
          "Local editor, keyboard save, translated label fit, Unicode preservation, storage failure and retry. No remote persistence or translation quality claim.",
      }),
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
