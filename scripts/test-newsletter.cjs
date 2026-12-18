const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
async function test() {
  const remote = process.env.PILOT_URL;
  const out = path.resolve(process.env.QA_DIR);
  fs.mkdirSync(out, { recursive: true });
  const server = remote
    ? null
    : await (
        await import("astro")
      ).dev({
        server: { host: "127.0.0.1", port: 4370 },
        devToolbar: { enabled: false },
        logLevel: "error",
      });
  const url = remote || "http://127.0.0.1:" + server.address.port + "/";
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    page.setDefaultTimeout(12000);
    page.on("pageerror", (e) => console.log(e.message.slice(0, 110)));
    page.on("requestfailed", (r) => {
      if (r.url().includes("beehiiv"))
        console.log("failed", new URL(r.url()).hostname, r.failure().errorText);
    });
    for (const route of ["/", "/last-24-hours"]) {
      const name = route === "/" ? "journal" : "board";
      await page.goto(route === "/" ? url : new URL(route, url).href, {
        waitUntil: "domcontentloaded",
      });
      const container = page.locator(".dispatch");
      await container.scrollIntoViewIfNeeded();
      await page.locator(".dispatch-form iframe").waitFor();
      assert.equal(await page.locator("[data-beehiiv-form]").count(), 1);
      for (const width of [320, 375, 430, 1440]) {
        await page.setViewportSize({ width, height: 960 });
        const frame = page.frameLocator(".dispatch-form iframe");
        const email = frame.locator("input[type=email]");
        await email.waitFor();
        await email.fill("invalid");
        assert(await email.evaluate((input) => !input.validity.valid));
        await email.fill("");
        await email.focus();
        await email.press("Tab");
        console.log(name, width, await email.boundingBox());
        const size = await page.evaluate(() => [
          document.documentElement.scrollWidth,
          innerWidth,
        ]);
        assert.equal(size[0], size[1]);
        await container.screenshot({
          path: path.join(out, name + width + ".png"),
        });
      }
      await page.reload({ waitUntil: "domcontentloaded" });
      await container.scrollIntoViewIfNeeded();
      await page.locator(".dispatch-form iframe").waitFor();
      assert.equal(await page.locator(".dispatch-form iframe").count(), 1);
    }
    await page.goBack();
    await page.locator(".dispatch-form iframe").waitFor();
    await page.goForward();
    await page.locator(".dispatch-form iframe").waitFor();
    await page.route("https://subscribe-forms.beehiiv.com/**", (r) =>
      r.abort(),
    );
    for (const p of ["/", "/last-24-hours"]) {
      await page.goto(new URL(p, url).href, { waitUntil: "domcontentloaded" });
      const fallback = page.locator(".dispatch a");
      await fallback.waitFor();
      assert.equal(
        await fallback.getAttribute("href"),
        "https://news.foodsexalcohol.com/",
      );
    }
    console.log("fallback and navigation passed");
  } finally {
    await browser.close();
    if (server) await server.stop();
  }
}
test().then(
  () => process.exit(0),
  (e) => {
    console.error(e);
    process.exit(1);
  },
);
