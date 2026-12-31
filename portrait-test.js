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
  for (let a of ["mode0", "gender0", "arena0", "reap", "quick"])
    await p.click("[data-a=" + a + "]");
  await p.waitForFunction(() =>
    document.querySelector("#score").textContent.includes("00:01"),
  );

  await p.keyboard.down("w");
  await wait(960);
  await p.keyboard.up("w");
  await p.keyboard.press("e");
  await p.keyboard.down("s");
  await wait(260);
  await p.keyboard.up("s");
  await p.mouse.move(660, 500);
  for (let i = 0; i < 4; i++) {
    await p.mouse.wheel(0, -250);
    await wait(140);
  }
  await wait(300);
  await shot("retrato");
  console.log(await p.locator("main").innerText());
} finally {
  await b.close();
}
