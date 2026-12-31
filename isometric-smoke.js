import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname } from "node:path";
import assert from "node:assert/strict";
import {createCollisionWorld} from "./preview-collision.js";
import {cavePassable,caveCeiling} from "./preview-world.js";
const flat=()=>0;assert.equal(cavePassable(-23,14,0,2.82,flat),false);assert.equal(cavePassable(-23,14,0,1.78,flat),false);assert.equal(cavePassable(-23,14,0,.78,flat),true);assert.ok(caveCeiling(-23,14,flat)<1.6);const caveWorld=createCollisionWorld(flat,[],.37,41.6,(x,z,y,h)=>cavePassable(x,z,y,h,flat));assert.ok(caveWorld.move(-23,24,0,-12,0,[],null,2.82).z>17);assert.ok(caveWorld.move(-23,24,0,-12,0,[],null,.78).z<14);
const testWorld=createCollisionWorld(()=>0,[{x:0,z:0,r:1,h:3}]);const blocked=testWorld.move(-3,0,6,0,0);assert.ok(blocked.x< -1.3,"swept collision must prevent tunneling");const slide=testWorld.move(-1.5,.2,1,2,0);assert.ok(slide.z>1,"slide along a collider");assert.ok(testWorld.move(-3,0,6,0,4).x>2,"vertical clearance must permit passing over low obstacles");
const root=resolve("dist");
const types={".html":"text/html",".js":"text/javascript",".png":"image/png",".jpg":"image/jpeg",".json":"application/json",".glb":"model/gltf-binary",".woff2":"font/woff2"};
const server=createServer(async(req,res)=>{try{const p=resolve(root,"."+new URL(req.url,"http://localhost").pathname);if(!p.startsWith(root+"/"))throw Error("invalid path");res.setHeader("Content-Type",types[extname(p)]||"application/octet-stream");res.end(await readFile(p))}catch{res.statusCode=404;res.end()}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
let browser;try{
browser=await chromium.launch({executablePath:process.env.CHROME_PATH||"/usr/bin/google-chrome",headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
const page=await browser.newPage({viewport:{width:1100,height:700}}),errors=[];
page.on("pageerror",e=>{errors.push(e.message);console.error("BROWSER ERROR",e.stack||e.message)});page.on("console",m=>{if(m.type()==="error"){errors.push(m.text());console.error("BROWSER CONSOLE",m.text())}});
await page.goto("http://127.0.0.1:"+server.address().port+"/isometric.html",{waitUntil:"load"});
try{await page.waitForFunction(()=>document.documentElement.dataset.arenaReady==="true",{},{timeout:45000})}catch(e){console.error("BOOT",await page.locator("#loading-text").textContent(),errors);await page.screenshot({path:"arena-demo-boot-error.png"}).catch(()=>{});throw e}
const state=()=>page.evaluate(()=>window.arenaPreview());
await page.screenshot({path:"arena-demo-third-person.png"});
await page.waitForFunction(()=>window.arenaPreview().rigged===true,{},{timeout:90000});await page.waitForFunction(()=>window.arenaPreview().wolf===true,{},{timeout:90000});await page.screenshot({path:"arena-demo-rigged-male.png"});const before=await state();assert.ok(before.rigClips>=25,"new animation clips must load");assert.ok(before.butterflies>=10,"ambient wildlife");assert.equal(before.view,1);assert.ok(before.triangles>0,"no triangles rendered");assert.equal(before.shoulderSide,1);await page.keyboard.press("q");await page.waitForFunction(()=>window.arenaPreview().shoulderSide===-1);await page.keyboard.press("q");await page.waitForFunction(()=>window.arenaPreview().shoulderSide===1);
await page.mouse.move(530,350);await page.mouse.move(610,320);await page.waitForFunction(y=>Math.abs(window.arenaPreview().cameraYaw-y)>.01,before.cameraYaw);
await page.keyboard.down("w");await page.waitForFunction(b=>Math.hypot(window.arenaPreview().x-b.x,window.arenaPreview().z-b.z)>.18,before,{timeout:25000});await page.keyboard.up("w");
const after=await state();assert.ok(Math.hypot(after.x-before.x,after.z-before.z)>.1,"movement failed");
await page.waitForFunction(()=>window.arenaPreview().travelSpeed<.1,{},{timeout:40000});await page.keyboard.down("d");await page.waitForFunction(()=>{let s=window.arenaPreview();return s.travelSpeed>.3&&Math.abs(Math.sin(s.bodyAngle-s.cameraYaw-Math.PI))>.65},{},{timeout:40000});const lateral=await state();assert.ok(Math.abs(Math.sin(lateral.bodyAngle-lateral.cameraYaw-Math.PI))>.65,"body should orient toward lateral movement");await page.keyboard.up("d");await page.waitForFunction(()=>window.arenaPreview().travelSpeed<.1,{},{timeout:25000});
await page.keyboard.press("c");await page.waitForFunction(()=>window.arenaPreview().crouch&&window.arenaPreview().animation==="Crouch_Idle_Loop",{},{timeout:25000});await page.screenshot({path:"arena-demo-crouch.png"});const crouchAt=await state();await page.waitForTimeout(500);const crouchAfter=await state();assert.ok(Math.hypot(crouchAfter.x-crouchAt.x,crouchAfter.z-crouchAt.z)<.12,"crouching alone must not move player");await page.keyboard.down("w");await page.waitForFunction(()=>window.arenaPreview().animation==="Crouch_Fwd_Loop",{},{timeout:25000});await page.keyboard.up("w");await page.keyboard.press("z");await page.waitForFunction(()=>window.arenaPreview().prone);await page.waitForTimeout(1800);await page.screenshot({path:"arena-demo-prone.png"});await page.keyboard.press("z");await page.waitForFunction(()=>!window.arenaPreview().prone&&window.arenaPreview().crouch);await page.keyboard.press("c");await page.waitForFunction(()=>!window.arenaPreview().crouch);
await page.selectOption("#gender","23");await page.waitForFunction(()=>window.arenaPreview().gender===23&&window.arenaPreview().rigged===true,{},{timeout:90000});await page.screenshot({path:"arena-demo-rigged-female.png"});
await page.click("#viewMode");await page.waitForFunction(()=>window.arenaPreview().view===2);
await page.screenshot({path:"arena-demo-first-person.png"});await page.click("#settings");await page.waitForFunction(()=>window.arenaPreview().settingsOpen===true);await page.locator("#sensitivity").evaluate(el=>{el.value="1.25";el.dispatchEvent(new Event("input",{bubbles:true}))});assert.equal(await page.locator("#sensitivityValue").textContent(),"1.25");await page.click("#closeSettings");await page.waitForFunction(()=>window.arenaPreview().settingsOpen===false);
await page.keyboard.press("Space");await page.waitForFunction(()=>window.arenaPreview().jumpY>0,{},{timeout:15000});
await page.keyboard.press("2");await page.waitForFunction(()=>window.arenaPreview().weapon==="sword");
await page.keyboard.press("f");await page.screenshot({path:"arena-demo-sword.png"});
await page.keyboard.press("3");await page.waitForFunction(()=>window.arenaPreview().weapon==="spear");await page.keyboard.press("4");await page.waitForFunction(()=>window.arenaPreview().weapon==="knife");await page.keyboard.press("5");await page.waitForFunction(()=>window.arenaPreview().weapon==="axe");await page.screenshot({path:"arena-demo-axe.png"});await page.keyboard.press("1");await page.waitForFunction(()=>window.arenaPreview().weapon==="bow");
const ammo=(await state()).ammo;await page.keyboard.down("f");await page.waitForFunction(()=>window.arenaPreview().charging===true);await page.screenshot({path:"arena-demo-charge.png"});await page.waitForTimeout(700);await page.keyboard.up("f");await page.waitForFunction(ammo=>window.arenaPreview().ammo<ammo,ammo);
await page.click("#weather");await page.waitForFunction(()=>window.arenaPreview().weather===1);await page.click("#viewMode");await page.waitForFunction(()=>window.arenaPreview().view===1);
await page.screenshot({path:"arena-demo-rain.png"});await page.waitForTimeout(200);
assert.deepEqual(errors,[]);console.log("WebGL V7 directional locomotion, idle crouch, crawl, cave clearance, combat and rig test passed",await state());
}finally{await browser?.close();await new Promise(r=>server.close(r))}
