import { chromium } from "playwright-core";
import { build } from "esbuild";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const out = (
  await build({
    stdin: {
      contents:
        readFileSync("main.js", "utf8") +
        '\nimport {elevation as surface} from "./land.js";window.surface=surface;window.qa=()=>({g,focus,view,I})',
      resolveDir: process.cwd(),
    },
    write: false,
    bundle: true,
  })
).outputFiles[0].contents;
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  let p = await b.newPage({ viewport: { width: 1440, height: 864 } });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  p.on("console", (m) => {
    if (m.type() === "error") {
      errors.push(m.text());
      console.log(m.text().slice(0, 1200));
    }
  });
  await p.route("http://localhost/**", (r) =>
    r.fulfill(
      r.request().url().endsWith("/bundle.js")
        ? { body: Buffer.from(out), contentType: "application/javascript" }
        : { path: r.request().url().split("/").at(-1) },
    ),
  );
  await p.addInitScript(() => {
    Math.random = (() => {
      let k = 2841;
      return () => (k = (k * 16807) % 2147483647) / 2147483647;
    })();
  });

  for (let id of [1, 2, 3, 0]) {
    await p.goto("http://localhost/index.html", { timeout: 60000 });
    for (const key of ["mode0", "arena" + id, "gender1", "reap", "start"])
      await p
        .locator('[data-a="' + key + '"]')
        .first()
        .click({ timeout: 30000 });
    await p.waitForFunction(() => qa().view?.intro === 1);
    await p.waitForTimeout(650);
    await p.screenshot({ path: "opening-" + id + ".jpg", quality: 94 });
    console.log(
      "arena",
      id,
      await p.evaluate(() => ({
        players: qa().g.players.length,
        calls: qa().view.renderer.info.render.calls,
      })),
    );
  }
  await p.keyboard.press("w");
  await p.waitForFunction(() => !qa().g.human.alive);
  assert.equal(await p.evaluate(() => qa().g.human.reason), "Mina do pedestal");
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
