import { chromium } from "playwright-core";
let b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.on("pageerror", console.log);
const wait = (t) => p.waitForTimeout(t),
  shot = async (n) => {
    await p.screenshot({ path: n + ".jpg", quality: 93 });
  };
try {
  await p.context().setOffline(true);
  await p.goto(new URL("./Arena XII.html", import.meta.url).href);
  for (let a of ["mode0", "gender1", "reap", "quick"])
    await p.click("[data-a=" + a + "]");
  await p.waitForFunction(() =>
    document.querySelector("#score").textContent.includes("00:01"),
  );
  await shot("start");
  await p.keyboard.press("m");
  await wait(200);
  await shot("radar");
  await p.keyboard.press("m");
  await p.keyboard.down("s");
  await wait(2180);
  await p.keyboard.up("s");
  await wait(250);
  await shot("forest");
  await p.mouse.move(660, 500);
  for (let i = 0; i < 4; i++) {
    await p.mouse.wheel(0, -250);
    await wait(140);
  }
  await wait(300);
  await shot("zoom");
  console.log(await p.locator("main").innerText());
} finally {
  await b.close();
}
