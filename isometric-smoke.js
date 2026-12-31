import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname } from "node:path";
import assert from "node:assert/strict";
const root=resolve("dist");
const types={".html":"text/html",".js":"text/javascript",".png":"image/png",".woff2":"font/woff2"};
const server=createServer(async(req,res)=>{try{const p=resolve(root,"."+new URL(req.url,"http://localhost").pathname);if(!p.startsWith(root+"/"))throw Error("invalid path");res.setHeader("Content-Type",types[extname(p)]||"application/octet-stream");res.end(await readFile(p))}catch{res.statusCode=404;res.end()}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
let browser;try{
browser=await chromium.launch({executablePath:process.env.CHROME_PATH||"/usr/bin/google-chrome",headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
await page.goto("http://127.0.0.1:"+server.address().port+"/isometric.html",{waitUntil:"load"});
await page.waitForFunction(()=>document.documentElement.dataset.arenaReady==="true",{},{timeout:90000});
await page.screenshot({path:"arena-demo.png"});
const before=await page.evaluate(()=>window.arenaPreview());assert.ok(before.triangles>0,"no triangles rendered");
await page.keyboard.down("w");await page.waitForTimeout(2400);await page.keyboard.up("w");
const after=await page.evaluate(()=>window.arenaPreview());assert.ok(Math.hypot(after.x-before.x,after.z-before.z)>.1,"movement failed");
await page.selectOption("#gender","23");await page.waitForFunction(()=>window.arenaPreview().gender===23);
await page.click("#weather");await page.waitForFunction(()=>window.arenaPreview().weather===1);
await page.click("#viewMode");await page.waitForFunction(()=>window.arenaPreview().view===1);await page.screenshot({path:"arena-demo-third-person.png"});
await page.click("#viewMode");await page.waitForFunction(()=>window.arenaPreview().view===2);await page.screenshot({path:"arena-demo-first-person.png"});
await page.keyboard.press("Space");await page.waitForFunction(()=>window.arenaPreview().jumpY>0,{},{timeout:12000});
await page.click("#viewMode");await page.waitForFunction(()=>window.arenaPreview().view===0);
await page.click("#quality");await page.waitForTimeout(500);await page.screenshot({path:"arena-demo-rain.png"});
assert.deepEqual(errors,[]);console.log("WebGL smoke test passed",after);
}finally{await browser?.close();await new Promise(r=>server.close(r))}
