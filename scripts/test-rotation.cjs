const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("fs"),
  path = require("path");
const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "dhr-case-"));
process.env.FSA_PREVIEW_DB = path.join(tmp, "check.db");
async function run() {
  const { dev } = await import("astro");
  const server = await dev({
    server: { host: "127.0.0.1", port: 4364 },
    devToolbar: { enabled: false },
    logLevel: "error",
  });
  const origin = "http://127.0.0.1:" + server.address.port,
    audit = origin + "/pdoom",
    board = origin + "/last-24-hours";
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
      acceptDownloads: true,
    });
    const page = await context.newPage();
    page.setDefaultTimeout(7000);
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await context.addInitScript(() => {
      window.drawn = [];
      const txt = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText = function (s, ...args) {
        if (this.canvas.height === 1350) window.drawn.push(s);
        return txt.call(this, s, ...args);
      };
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: async (data) => (window.shared = data),
      });
    });
    const ready = () => page.waitForSelector("#box button");
    const start = async (p = page) => {
      await p.click("#box button");
      await p.waitForSelector("#box button.alt");
    };
    const ask = async (p = page) => p.locator("#box > p").first().innerText();
    const choose = async (n, p = page) => {
      await p.locator("#box button.alt").nth(n).click();
      await p.waitForFunction(
        () =>
          document.querySelector("#headline") === document.activeElement ||
          document.querySelector("#alias"),
      );
    };
    await page.goto(audit);
    await ready();
    const prompts = [],
      jokes = [];
    for (let n = 0; n < 27; n++) {
      if (n === 2 || n === 6) await page.reload();
      if (n === 4) {
        const tab = await context.newPage();
        await tab.goto(audit);
        await start(tab);
        prompts.push(await ask(tab));
        await choose(1, tab);
        prompts.push(await ask(tab));
        await choose(2, tab);
        prompts.push(await ask(tab));
        await choose(1, tab);
        await tab.waitForSelector("#save[href]");
        await tab.close();
      }
      const ix = [Math.floor(n / 9), Math.floor(n / 3) % 3, n % 3];
      await start();
      for (let i = 0; i < 3; i++) {
        prompts.push(await ask());
        if (n === 0 && i === 0) {
          const link = page.locator("footer a[target=_blank]");
          assert.equal(
            await link.getAttribute("href"),
            "https://www.youtube.com/@DepartmentOfHumanRetention",
          );
          assert.match(await link.getAttribute("rel"), /noopener noreferrer/);
          await page.route("https://www.youtube.com/**", (route) =>
            route.fulfill({ body: "Channel" }),
          );
          const [pop] = await Promise.all([
            page.waitForEvent("popup"),
            link.click(),
          ]);
          await pop.close();
          assert.equal(await ask(), prompts[0]);
        }
        await choose(ix[i]);
      }
      await page.waitForSelector('#save[href^="data:image/png"]');
      const score =
        (10.25 * ix[0] + 22.25 * ix[1] + 17.5 * ix[2]).toFixed(1) + "%";
      const role = (await page.innerText("#box > small:first-child")).split(
        " • ",
      )[1];
      const joke = await ask();
      assert.notEqual(joke, jokes.at(-1));
      jokes.push(joke);
      assert.equal(
        await page.evaluate(
          () =>
            document.querySelector("#box small").textContent.split("%")[0] +
            "%",
        ),
        score,
      );
      await page.evaluate(() => (window.drawn = []));
      await page.fill("#alias", "Test name");
      const card = await page.evaluate(() =>
        window.drawn.join(" ").replace(/\s+/g, " "),
      );
      await page.click("#send");
      const share = await page.evaluate(() => window.shared);
      for (const word of [score, joke, role]) {
        assert(share.text.includes(word), word + " missing from share");
        assert(
          card.includes(word) || word === score,
          word + " missing from card",
        );
      }
      assert.equal(share.url, audit);
      assert(!share.text.includes("Test name"));
      assert(card.includes("Test name"));
      assert.equal(
        await page.locator("footer small").innerText(),
        "A work of satire.",
      );
      if ([0, 16, 26].includes(n)) {
        const [download] = await Promise.all([
          page.waitForEvent("download"),
          page.click("#save"),
        ]);
        const file = path.join(tmp, "verdict.png");
        await download.saveAs(file);
        const png = await require("sharp")(file)
          .png()
          .toBuffer({ resolveWithObject: true });
        assert.deepEqual([png.info.width, png.info.height], [1080, 1350]);
        if (n === 16) fs.copyFileSync(file, "../proof/scorecard.png");
        await page.click("#bridge");
        await page.waitForSelector("dialog[open]");
        assert.equal(page.url(), board);
        assert.equal(await page.inputValue("[name=alias]"), "");
        await page.keyboard.press("Escape");
        await page.click("#back");
        await ready();
      } else await page.click('button:has-text("RE-AUDIT")');
    }
    assert.equal(new Set(prompts.slice(0, 30)).size, 30);
    assert(
      prompts.slice(30, 33).every((x) => !prompts.slice(27, 30).includes(x)),
    );
    console.log(
      "27 scores and combinations, 30 unique prompts, rollover, consecutive jokes, role, card, nickname, popup, reload, tab, handoffs and three PNG downloads passed",
    );
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await start();
    const first = await ask();
    await page.reload();
    await start();
    assert.notEqual(await ask(), first);
    await choose(0);
    assert.match(await ask(), /power goes out/);
    await page.addInitScript(() =>
      Object.defineProperty(window, "localStorage", {
        get() {
          throw Error("blocked");
        },
      }),
    );
    await page.reload();
    await start();
    assert.equal(await ask(), first);
    for (const x of [1, 2, 2]) await choose(x);
    const low = await ask();
    await page.click('button:has-text("RE-AUDIT")');
    await start();
    assert.notEqual(await ask(), first);
    await page.reload();
    await start();
    for (const x of [2, 2, 2]) await choose(x);
    assert.notEqual(await ask(), low);
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "share", {
        value: undefined,
        configurable: true,
      });
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText: async (t) => (window.copied = t) },
      });
    });
    await page.reload();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await page.waitForSelector("#box button.alt");
    for (const x of [1, 2, 1]) await choose(x);
    await page.click("#send");
    assert((await page.evaluate(() => window.copied)).includes(audit));
    await page.route("**/api/declarations", (route) => route.abort(), {
      times: 1,
    });
    await page.goto(board);
    await page.click("#retry");
    await page.waitForSelector("article");
    await page.locator('article button:has-text("Share")').first().click();
    assert((await page.evaluate(() => window.copied)).endsWith(board));
    await page.goto(origin);
    await page.waitForSelector(
      'astro-island:not([ssr]) [aria-label="Open menu"]',
    );
    await page.waitForSelector('footer a[href="/pdoom"]');
    await page.click('[aria-label="Open menu"]');
    await page.waitForSelector('.pilot-links a[href="/last-24-hours"]');
    assert.deepEqual(errors, []);
    console.log(
      "Interrupted audit, blocked storage, 89.8/100 differentiation, keyboard, clipboard, retry, example URL, Journal menu and footer passed",
    );
  } finally {
    await browser.close();
    await server.stop();
    fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 3 });
  }
}
run().then(
  () => process.exit(0),
  (e) => {
    console.error(e);
    process.exit(1);
  },
);
