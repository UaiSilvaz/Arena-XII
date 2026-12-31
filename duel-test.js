import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { build } from "esbuild";
let b = await chromium.launch({
  channel: "chrome",
  args: [
    "--enable-unsafe-swiftshader",
    "--disable-background-timer-throttling",
    "--disable-renderer-backgrounding",
    "--disable-backgrounding-occluded-windows",
  ],
});
let url = process.argv[2];
if (!url)
  await build({
    stdin: {
      contents:
        readFileSync("main.js", "utf8") + "\nwindow.qa=()=>({g,selected})",
      resolveDir: process.cwd(),
    },
    bundle: true,
    outfile: "duel-qa.js",
  });
let pages = [],
  errors = [];
try {
  for (let i = 0; i < 2; i++) {
    let p = await b.newPage({ viewport: { width: 980, height: 680 } });
    pages.push(p);
    p.on("pageerror", (e) => {
      errors.push(e);
      console.log(e.message);
    });
    p.on("console", (m) => {
      if (m.type() === "error")
        console.log(m.location().url.split("?")[0], m.text().slice(0, 200));
    });
    if (!url)
      await p.route("http://localhost/**", (r) =>
        r.fulfill({
          path: r.request().url().endsWith("bundle.js")
            ? "duel-qa.js"
            : r.request().url().split("/").at(-1),
        }),
      );
    await p.goto(url || "http://localhost/index.html", { timeout: 60000 });
    if (i === 0) {
      await p.click("[data-a=settings]");
      await p.selectOption("#scarcity", "high");
      await p.check("#friendly");
      await p.click("[data-a=close]");
    }
    await p.click("[data-a=online]");
  }
  let [h, j] = pages;
  await h.click("[data-a=host]");
  let key = await h.locator("#roomCode").innerText({ timeout: 20000 });
  console.log("Sala pronta");
  await j.fill("#invite", key);
  await j.click("[data-a=join]");
  await Promise.all(
    pages.map((p) =>
      p.waitForFunction(
        () => document.querySelector("#score")?.textContent.includes("00:01"),
        null,
        { timeout: 50000 },
      ),
    ),
  );
  console.log("Ambos online");
  if (!url) {
    for (let p of pages) {
      assert.deepEqual(
        await p.evaluate(() => [qa().g.supplyFactor, qa().g.friendlyFire]),
        [0.6, true],
      );
      await p.evaluate(() => {
        let { g } = qa(),
          run = g.step.bind(g);
        window.record = {};
        g.step = (...args) => {
          run(...args);
          let tick = Math.round(g.time * 30);
          if (tick % 30 === 0)
            record[tick] = g.players.map((p) => [
              p.x,
              p.z,
              p.hp,
              p.crouch || false,
              p.jump,
            ]);
        };
      });
    }
  }
  await j.keyboard.down("a");
  await h.keyboard.down("w");
  await h.waitForTimeout(950);
  await j.keyboard.up("a");
  await h.keyboard.up("w");
  await j.keyboard.press("c");
  await h.keyboard.press("j");
  await h.waitForTimeout(3000);
  for (let [i, p] of pages.entries()) {
    console.log(
      await p.locator("#score").textContent(),
      (await p.locator(".stats").textContent()).slice(0, 35),
    );
    await p.screenshot({ path: "duelo" + i + ".jpg", quality: 90 });
    assert.match(await p.locator("#score").textContent(), /Online/);
  }
  if (!url) {
    let [a, b] = await Promise.all(
      pages.map((p) => p.evaluate(() => ({ id: qa().selected.id, record }))),
    );
    let ticks = Object.keys(a.record).filter((t) => b.record[t]);
    console.log(ticks, a.id, b.id);
    assert(ticks.length >= 2);
    for (let t of ticks) assert.deepEqual(a.record[t], b.record[t]);
    assert(a.record[ticks.at(-1)][b.id][3]);
    console.log("Estados sincronizados");
  }
  await j.close();
  await h.waitForFunction(
    () => !document.querySelector("#score")?.textContent.includes("Online"),
    null,
    { timeout: 30000 },
  );
  console.log("Continuação local OK");
  assert(!errors.length);
} catch (e) {
  for (let p of pages)
    if (!p.isClosed())
      console.log((await p.locator("body").innerText()).slice(-380));
  throw e;
} finally {
  await b.close();
}
