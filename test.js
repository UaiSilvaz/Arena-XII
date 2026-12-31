import { chromium } from "playwright-core";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const page = await b.newPage({ viewport: { width: 1366, height: 768 } });
page.on("pageerror", (e) => console.error(e));
page.on("console", (m) => {
  if (m.type() === "error") console.log(m.text());
});
const wait = (t) => page.waitForTimeout(t),
  shot = async (n) => {
    await wait(500);
    await page.screenshot({ path: n + ".jpg", quality: 86 });
  },
  click = (a) =>
    page
      .locator('[data-a="' + a + '"]')
      .first()
      .click({ timeout: 7000 });
try {
  await page.context().setOffline(true);
  await page.goto(new URL("./Arena XII.html", import.meta.url).href);
  await click("settings");
  await page.locator("#duration").selectOption("900");
  await click("close");
  await shot("menu");
  await click("mode0");
  await shot("sort");
  await click("gender0");
  await click("arena0");
  await click("reap");
  await click("prologue");
  await click("trainride1");
  await click("answer0");
  await shot("pick");
  await click("quick");
  await page.waitForFunction(() =>
    document.querySelector("#score").textContent.includes("00:01"),
  );
  await shot("arena");
  console.log(await page.locator("main").innerText());
  await wait(200);
  await page.keyboard.press("r");
  await page.keyboard.down("w");
  await wait(1150);
  await page.keyboard.up("w");
  await page.keyboard.press("e");
  await page.keyboard.press("i");
  await shot("bag");
  await page.keyboard.press("Escape");
  await wait(250);
  await click("pause");
  await click("leave");
  await click("home");
  await click("mode1");

  await click("arena1");
  await click("reap");
  await click("next");
  await click("speed4");
  await click("pause");
  await click("leave");
  await click("home");
  await click("mode2");

  await click("arena2");
  await click("reap");
  await click("speed32");
  await click("overview");
  await click("event0");
  await page.mouse.click(650, 285);
  await wait(3000);
  await shot("admin");
  await page.locator(".winner").waitFor({ timeout: 300000 });
  await shot("winner");
  await click("replay");
  await page.keyboard.press("Escape");
  await click("home");
  await click("history");
  await shot("history");
} finally {
  await b.close();
}
