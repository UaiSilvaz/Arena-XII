import { chromium } from "playwright-core";
import { build } from "esbuild";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
await build({
  stdin: {
    contents:
      readFileSync("main.js", "utf8") +
      "\nwindow.qa=()=>({g,focus,view,act,count,selected,I})",
    resolveDir: process.cwd(),
  },
  bundle: true,
  outfile: "qa-bundle.js",
});
let b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  let p = await b.newPage({ viewport: { width: 1200, height: 750 } });
  let errors = [];
  p.on("pageerror", (e) => {
    console.error(e.message);
    errors.push(e.message);
  });
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 240));
  });
  p.setDefaultTimeout(20000);
  await p.context().setOffline(true);
  await p.addInitScript(() => {
    let connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (dest, ...args) {
      if (dest instanceof AudioDestinationNode) {
        let an = this.context.createAnalyser();
        connect.call(this, an);
        window.peak = 0;
        let buf = new Float32Array(2048);
        setInterval(() => {
          an.getFloatTimeDomainData(buf);
          window.peak = Math.max(window.peak, Math.max(...buf));
        }, 40);
      }
      return connect.call(this, dest, ...args);
    };
  });
  await p.route("**/bundle.js", (route) =>
    route.fulfill({ path: "qa-bundle.js" }),
  );
  let html = readFileSync("Arena XII.html", "utf8").replace(
    /<script>[\s\S]*?<\/script>/,
    () =>
      "<script>" +
      readFileSync("qa-bundle.js", "utf8").replaceAll(
        "</script",
        "<\\/script",
      ) +
      "</script>",
  );
  await p.route("**/Arena%20XII.html", (route) =>
    route.fulfill({ contentType: "text/html", body: html }),
  );
  await p.goto(new URL("./Arena XII.html", import.meta.url).href);

  const click = (a) =>
    p
      .locator('[data-a="' + a + '"]')
      .first()
      .click();
  const shot = async (name) => {
    await p.waitForTimeout(400);
    await p.screenshot({ path: name + ".jpg", quality: 93 });
  };
  await shot("menu-v2");
  await click("studio");
  await p.selectOption("#try", "trident");
  await shot("studio");
  await p.keyboard.press("Escape");
  await click("mode3");
  await shot("editions");
  await click("gender1");
  await click("reap");
  await shot("reaped");
  await click("quick");
  await p.waitForFunction(() => qa().g?.time > 0);
  await shot("forest-v2");
  await p.evaluate(() => {
    let { g, focus: f } = qa();
    const tree = g.objects.find(
      (o) =>
        o.type === "pine" &&
        Math.hypot(o.x, o.z) > 90 &&
        !g.block({ x: o.x, z: o.z + 2.8 }, 0.9) &&
        g.region({ x: o.x, z: o.z + 1 }) !== "Rio" &&
        g.region({ x: o.x, z: o.z + 2.8 }) !== "Rio" &&
        Math.abs(o.z) < 170 &&
        !g.caves.some((m) => Math.hypot(m.x - o.x, m.z - o.z) < 10),
    );
    Object.assign(f, { x: tree.x, z: tree.z + 2.45, vx: 0, vz: 0 });
  });
  await p.keyboard.down("w");
  await p.waitForFunction(() => qa().focus.lift > 3.5, null, { timeout: 8000 });
  await p.keyboard.up("w");
  await shot("canopy");
  await p.keyboard.down("s");
  await p.waitForFunction(() => qa().focus.lift === 0, null, { timeout: 5000 });
  await p.keyboard.up("s");
  console.log("W subiu, S desceu");
  console.log("Spawn", await p.evaluate(() => qa().focus.gear.length));
  await p.evaluate(() => {
    let { focus: p, g, I, view } = qa();
    view.zoom = 7;
    p.angle = 0;
    for (let key of [
      "large_pack",
      "quiver",
      "arrows",
      "bow",
      "canteen",
      "knife",
    ])
      g.take(p, I.spawn(g, p, key, key === "arrows" ? 8 : 1));
  });
  await p.waitForTimeout(650);
  await shot("fullgear");
  await p.keyboard.press("i");
  await shot("inventory-v2");
  await p.keyboard.press("Escape");
  await p.evaluate(() => {
    let { focus: p, g, view } = qa(),
      m = g.caves[0];
    p.x = m.x;
    p.z = m.z + 2;
    p.vx = p.vz = 0;
    view.zoom = 17;
  });
  await p.keyboard.down("w");
  await p.waitForFunction(() => !!qa().focus.cave);
  await p.waitForFunction(() => qa().focus.z < qa().focus.cave?.z + 2);
  await p.keyboard.up("w");
  await shot("passage");
  await p.keyboard.down("w");
  await p.waitForFunction(() => !qa().focus.cave);
  await p.keyboard.up("w");
  console.log(
    "Travessia",
    await p.evaluate(() => qa().focus.z - qa().g.caves[1].z),
    "audio",
    await p.evaluate(() => window.peak),
  );
  for (let [mode, id] of [
    [1, 1],
    [2, 2],
  ]) {
    await p.keyboard.press("Escape");
    await click("leave");
    await click("home");
    await click("mode" + mode);
    await click("arena" + id);
    await click("reap");
    await p.waitForFunction(() => qa().g?.time > 0);
    if (mode === 2) {
      await click("direct");
      await click("trigger5");
    }
    await click("overview");
    await shot("map" + id);
    await click("overview");
    console.log(
      "render",
      await p.evaluate(async () => {
        let start = performance.now();
        for (let i = 0; i < 180; i++) await new Promise(requestAnimationFrame);
        let { view, g } = qa();
        return {
          count: g.live,
          roster: g.players.length,
          renderScale: view.renderer.getPixelRatio(),
          fps: 180000 / (performance.now() - start),
          ...view.renderer.info.render,
        };
      }),
    );
  }
  assert.equal(errors.length, 0);
} finally {
  await b.close();
}
