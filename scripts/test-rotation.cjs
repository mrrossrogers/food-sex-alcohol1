const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
async function run() {
  const out =
    process.env.QA_DIR ||
    fs.mkdtempSync(path.join(require("os").tmpdir(), "pilot-"));
  fs.mkdirSync(out, { recursive: true });
  process.env.FSA_PREVIEW_DB = path.resolve(out, "board-" + Date.now() + ".db");
  const hosted = process.env.PILOT_URL;
  const server = hosted
    ? null
    : await (
        await import("astro")
      ).dev({
        server: { host: "127.0.0.1", port: 4364 },
        devToolbar: { enabled: false },
        logLevel: "error",
      });
  const url = hosted || "http://127.0.0.1:" + server.address.port + "/pdoom";
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const context = await browser.newContext({
      viewport: { width: 320, height: 800 },
      reducedMotion: "reduce",
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    page.setDefaultTimeout(9000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() => {
      // Keep the UI test's answer order predictable without shipping a QA mode.
      Math.random = () => 0.999999;
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: async (d) => (window.shared = d.text),
      });
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: async (t) => (window.copied = t) },
      });
      window.lines = [];
      const fill = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText = function (
        t,
        x,
        y,
        ...args
      ) {
        if (this.canvas.height === 1350) window.lines.push([t, y]);
        return fill.call(this, t, x, y, ...args);
      };
    });
    async function width() {
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    const shot = async (name) => {
      await width();
      await page.screenshot({
        path: path.join(out, name + ".png"),
        fullPage: true,
      });
    };
    const start = async () => {
      await page.fill("#job", "Key account manager");
      assert.equal(await page.inputValue("#field"), "sales");
      await page.press("#job", "Enter");
      await page.waitForSelector(".prompt");
    };
    await page.goto(url);
    await page.waitForSelector("#job");
    await shot("intake");
    await start();
    const first = await page.innerText(".prompt");
    assert.match(first, /holidays/);
    await page.reload();
    await start();
    assert.notEqual(await page.innerText(".prompt"), first);
    await page.click(".quiet");
    await page.fill("#job", "Teacher");
    assert.equal(await page.inputValue("#field"), "education");
    await start();
    await shot("question");
    const seen = new Set();
    for (const band of [0, 1, 2, 3, 4, 5, 0]) {
      const picks = [0, 0, 0, 0, 0].fill(2, 0, band);
      for (const i of picks) {
        const text = await page.innerText(".prompt");
        assert(!seen.has(text));
        seen.add(text);
        await page.locator("button.alt").nth(i).click();
      }
      await page.waitForSelector("#save[href]");
      assert.equal(
        await page.innerText(".big.red").then((x) => x.toLowerCase()),
        "p(doom) " + band * 20 + ".0%",
      );
      const title = await page.textContent("h2.big");
      assert.equal(title === "Cautionary Example", band === 5);
      await page.fill("#alias", "QA alias");
      await shot("band-" + band);
      const download = page.waitForEvent("download");
      await page.click("#save");
      const png = path.join(out, "notice-" + band + ".png");
      await (await download).saveAs(png);
      const buf = fs.readFileSync(png);
      assert.equal(buf.readUInt32BE(16), 1080);
      assert.equal(buf.readUInt32BE(20), 1350);
      const lines = await page.evaluate(() => window.lines);
      assert(lines.every(([, y]) => y <= 1300));
      assert(
        lines
          .map((x) => x[0])
          .join(" ")
          .includes(title),
      );
      await page.click("#share");
      const share = await page.evaluate(() => window.shared);
      assert(
        share.includes(title) &&
          share.includes(band * 20 + ".0%") &&
          share.includes(new URL(url).origin + "/pdoom"),
      );
      assert(!/QA alias|account manager|_vercel/i.test(share));
      if (band === 5) {
        await page.evaluate(() => {
          Object.defineProperty(navigator, "share", {
            value: async () => {
              throw new DOMException("cancel", "AbortError");
            },
            configurable: true,
          });
        });
        await page.click("#share");
        assert.equal(await page.evaluate(() => window.copied), undefined);
        await page.evaluate(() => {
          Object.defineProperty(navigator, "share", {
            value: undefined,
            configurable: true,
          });
        });
        await page.click("#share");
        assert.equal(await page.evaluate(() => window.copied), share);
        await page.evaluate(() =>
          Object.defineProperty(navigator, "share", {
            value: async (d) => (window.shared = d.text),
          }),
        );
      }
      if ([0, 2, 5].includes(band)) {
        const dest = await page.locator("#bridge").getAttribute("href");
        assert.equal(dest, "/last-24-hours?src=pdoom");
        const board = await page.context().newPage();
        await board.goto(new URL(dest, url).href);
        await board.waitForSelector("dialog[open]");
        assert.equal(await board.inputValue("[name=alias]"), "");
        await board.click("#cancel");
        await board.waitForSelector("#feed article");
        await board.close();
      }
      console.log("passed", band, title);
      await page.click("#again");
    }
    for (let i = 0; i < 15; i++)
      await page
        .locator("button.alt")
        .first()
        .click()
        .then(async () => {
          if (i % 5 === 4) await page.click("#again");
        });
    await page.click(".quiet");
    await page.click("#skip");
    await page.waitForSelector(".prompt");
    assert.deepEqual(errors, []);
    console.log("UI passed", out);
  } finally {
    await browser.close();
    if (server) await server.stop();
  }
}
run().then(
  () => process.exit(0),
  (e) => {
    console.error(e);
    process.exit(1);
  },
);
