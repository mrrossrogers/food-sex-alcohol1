const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite"),
  fs = require("node:fs"),
  path = require("node:path");
const dir = fs.mkdtempSync(
  path.join(require("node:os").tmpdir(), "declarations-"),
);
process.env.FSA_PREVIEW_DB = path.join(dir, "test.db");
const moderate = (...args) =>
  require("node:child_process").execFileSync(process.execPath, [
    "scripts/moderate.cjs",
    ...args,
  ]);
async function test() {
  process.env.FSA_TEST_REPLIES = "1";
  const { dev } = await import("astro");
  const server = await dev({
    server: { host: "127.0.0.1", port: 4356 },
    devToolbar: { enabled: false },
    logLevel: "error",
  });
  let browser, db;
  try {
    const origin = "http://127.0.0.1:" + server.address.port;
    const url = origin + "/last-24-hours";
    browser = await chromium.launch({ channel: "chrome" });
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on("pageerror", (e) => {
      console.error(e);
      errors.push(e.message);
    });
    page.on("response", (r) => {
      if (r.status() >= 400) console.log(r.status(), r.url());
    });
    const api = origin + "/api/declarations";
    const post = (data, source = origin) =>
      fetch(api, {
        method: "POST",
        headers: { origin: source, "content-type": "application/json" },
        body: JSON.stringify(data),
      });
    const feed = async () => (await (await fetch(api)).json()).posts;
    const input = {
      action: "post",
      alias: "Tester",
      body: "Test",
      consent: true,
    };
    assert.equal((await post(input, "https://example.org")).status, 403);
    for (const invalid of [
      { body: "" },
      { alias: "x".repeat(25) },
      { parent: "not-a-post" },
      { alias: "DHR" },
      { body: "x".repeat(281) },
      { consent: false },
      { body: " " },
    ])
      assert.equal((await post({ ...input, ...invalid })).status, 400);
    for (const width of [320, 375, 430, 1440]) {
      await page.setViewportSize({ width, height: 812 });
      if (process.env.PDOOM_FIXTURE) {
        const audit = origin + "/pdoom";
        const response = await page.goto(audit);
        assert.equal(response.status(), 200);
        assert.match(response.headers()["x-robots-tag"], /noindex/);
        await page.click("#box button");
        for (const choice of [1, 2, 1, 0, 2]) {
          await page.locator("#box button").nth(choice).click();
        }
        await page.waitForSelector('#save[href^="data:image/png"]');
        assert.match(await page.innerText("#box"), /P\(Doom\) \d+\.\d%/i);
        await page.fill("#alias", "Private test");
        assert.equal(
          await page.locator("#bridge").getAttribute("href"),
          "/last-24-hours?src=pdoom",
        );
        await page.click("#bridge");
        await page.waitForSelector("dialog[open]");
        assert.equal(await page.inputValue("[name=alias]"), "");
        assert.equal(await page.evaluate(() => document.referrer), "");
        await page.click("#cancel");
        await page.click("#back");
        await page.waitForURL(audit);
      }
      await page.goto(url);
      await page.waitForSelector("article");
      assert.equal(await page.locator("article").count(), 4);
      assert.equal(await page.isVisible("dialog"), false);
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await page.goto(url + "?src=pdoom");
      await page.waitForSelector("dialog[open]");
      await page.fill("textarea", "😂" + "a".repeat(278));
      assert(
        await page.evaluate(
          () =>
            document.querySelector("dialog").scrollWidth <=
            document.querySelector("dialog").clientWidth,
        ),
      );
      await page.click("#cancel");
      console.log(width, "passed");
    }
    await page.click("#start");
    await page.fill("textarea", "<b>Fictional</b> 🌱");
    await page.click("#submit");
    assert(await page.isVisible("dialog"));
    await page.check("#agree");
    await page.fill("[name=alias]", "DHR");
    await page.click("#submit");
    await page.waitForSelector("#error:not(:empty)");
    assert.equal(await page.inputValue("textarea"), "<b>Fictional</b> 🌱");
    await page.fill("[name=alias]", "Test");
    await page.click("#submit");
    await page.waitForSelector("#status:text('Received')");
    assert.deepEqual(await feed(), []);
    db = new DatabaseSync(process.env.FSA_PREVIEW_DB);
    const { id } = db.prepare("SELECT id FROM declarations").get();
    moderate("approve", id);
    moderate("respond", id, "A fictional reply.");
    await page.reload();
    await page.waitForSelector(".reply");
    assert.equal(
      await page.locator("article > p").innerText(),
      "<b>Fictional</b> 🌱",
    );
    await page.click("[aria-label^=Like]");
    await page.waitForSelector("[aria-label^=Like][aria-pressed=true]");
    assert.equal((await feed())[0].likes, 1);
    await page.click("[aria-label^=Like]");
    await page.waitForSelector("[aria-label^=Like][aria-pressed=false]");
    assert.equal((await feed())[0].likes, 0);
    page.once("dialog", (d) => d.accept());
    await page.click("text=Report");
    await page.waitForSelector("#status:text('Report received')");
    assert.equal(
      db.prepare("SELECT reported FROM declarations").get().reported,
      1,
    );

    await page.getByRole("button", { name: "Reply", exact: true }).click();
    await page.fill("textarea", "Synthetic visitor reply");
    await page.check("#agree");
    await page.click("#submit");
    await page.waitForSelector("dialog", { state: "hidden" });
    const child = db
      .prepare("SELECT id FROM declarations WHERE parent=?")
      .get(id).id;
    assert.equal((await feed()).length, 1);
    moderate("approve", child);
    await page.reload();
    await page.waitForSelector(".reply:has-text('Synthetic visitor reply')");
    assert.equal((await post({ ...input, parent: child })).status, 400);
    page.once("dialog", (d) => d.accept());
    await page.getByText("Report reply", { exact: true }).click();
    await page.waitForSelector("#status:text('Report received')");
    assert.equal(
      db.prepare("SELECT reported FROM declarations WHERE id=?").get(child)
        .reported,
      1,
    );
    assert.equal(
      (await post({ ...input, alias: "", body: "Newer post" })).status,
      200,
    );
    const newer = db
      .prepare("SELECT id FROM declarations WHERE state='pending'")
      .get().id;
    moderate("approve", newer);
    await page.reload();
    await page.waitForSelector("article");
    const first = async () =>
      page.locator("article").first().getAttribute("id");
    assert.equal(await first(), "post-" + newer);
    await page.locator("#post-" + id + " [aria-label^=Like]").click();
    await page.waitForSelector("[aria-label^=Like][aria-pressed=true]");
    await page.getByText("Most liked", { exact: true }).click();
    assert.equal(await first(), "post-" + id);
    await page.getByText("Department replies", { exact: true }).click();
    assert.equal(await page.locator("article").count(), 1);
    assert.equal(await first(), "post-" + id);
    moderate("respond", newer, "New response");
    await page.reload();
    await page.getByText("Department replies", { exact: true }).click();
    assert.equal(await first(), "post-" + newer);
    moderate("hide", newer);
    console.log(
      "Visitor reply, pending visibility, reporting, three sorts and anonymous alias passed",
    );
    moderate("hide", id);
    await page.goto(url + "#post-" + id);
    await page.reload();
    await page.waitForSelector("#status:text('unavailable')");
    assert.deepEqual(await feed(), []);
    delete process.env.FSA_PREVIEW_DB;
    await page.goto(url);
    await page.waitForSelector("#mode:text('PREVIEW')");
    await page.click("#start");
    assert.equal(await page.isVisible("#submit"), false);
    assert.equal((await post(input)).status, 403);
    assert.deepEqual(errors, []);
    console.log("Board checks passed");
  } finally {
    db?.close();
    await browser?.close();
    await server.stop();
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
  }
}
test().then(
  () => process.exit(0),
  (e) => {
    console.error(e);
    process.exit(1);
  },
);
