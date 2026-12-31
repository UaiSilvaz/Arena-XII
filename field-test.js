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
  let p = await b.newPage({ viewport: { width: 1080, height: 700 } });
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
  await p.goto("http://localhost/index.html");
  for (const key of ["mode0", "gender1", "reap", "quick"])
    await p
      .locator('[data-a="' + key + '"]')
      .first()
      .click({ timeout: 14000 });
  await p.waitForFunction(() => qa().g?.time > 0);
  await p.evaluate(() => {
    let { g, focus: f } = qa();
    g.step = () => {};
    qa().view.captureStep = () => {};
    qa().view.previous = null;
    g.time = 27;
    for (let p of g.players) if (p !== f) p.alive = false;
  });
  for (let name of [
    "entry",
    "back",
    "inside",
    "exit",
    "bridge",
    "bridge2",
    "bridge3",
    "ridge",
    "fight",
  ]) {
    await p.evaluate((name) => {
      let { g, focus: f, view, I } = qa(),
        t = g.tunnels[0];
      f.x = t.x;
      f.z = t.z + 27;
      f.angle = Math.PI;
      f.cave = undefined;
      f.alt = 0;
      view.zoom = 15;
      if (name === "back") {
        f.z = t.z - 25;
        f.angle = 0;
      }
      if (name === "inside" || name === "exit") {
        f.cave = t;
        f.z = t.z + (name === "inside" ? -5 : 20);
      }
      if (name.startsWith("bridge")) {
        const b = g.bridges[name === "bridge" ? 0 : name === "bridge2" ? 1 : 2];
        f.x = b.x;
        f.z = b.z;
        view.zoom = 21;
      }
      if (name === "ridge") {
        let max = -1;
        for (let i = 0; i < g.heights.length; i++) {
          if (g.heights[i] > max) {
            max = g.heights[i];
            f.x = (i % 251) * 2 - 250;
            f.z = Math.floor(i / 251) * 2 - 250;
          }
        }
        view.zoom = 44;
      }
      if (name === "fight") {
        let q = g.players.find((o) => o !== f);
        f.x = 6;
        f.z = 9;
        f.angle = -Math.PI * 0.75;
        Object.assign(q, { x: 4.3, z: 7.3, angle: 0.785, alive: true });
        g.take(f, I.spawn(g, f, "longsword"));
        g.take(q, I.spawn(g, q, "hatchet"));
        g.attack(f);
        g.time += 0.24;
        if (f.pending) g.contact(f);
        g.time += 0.06;
        view.zoom = 10;
      }
      f.alt = window.surface(g, f);
      view.actors[f.id].turn = f.angle;
      view.render(f, false);
      const at = view.groundPoint(
        innerWidth / 2,
        innerHeight / 2 + view.scale * 1.55 * 0.7071,
      );
      if (Math.abs(at.z - f.z) > 0.26) throw Error("projeção da mira");
    }, name);
    await p.waitForTimeout(160);
    await p.screenshot({ path: "field-" + name + ".jpg", quality: 92 });
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
