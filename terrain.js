import { tile } from "./biome.js";
import * as T from "three";
import { TAU, R, rnd, pick } from "./game.js";
export const grass = new Image();
grass.src = document.querySelector("#grass").src;
export const extent = R + 5;
function texture(canvas) {
  let map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return new T.MeshBasicMaterial({ map, transparent: true });
}
export function ground(g) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 4096;
  let c = canvas.getContext("2d");
  c.translate(2048, 2048);
  c.scale(2048 / extent, 2048 / extent);
  function disk(x, z, r, col) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, z, r, 0, TAU);
    c.fill();
  }
  function fade(x, z, r, col) {
    let grad = c.createRadialGradient(x, z, 0, x, z, r);
    grad.addColorStop(0, col);
    grad.addColorStop(1, "transparent");
    disk(x, z, r, grad);
  }
  c.fillStyle = "#30664d";
  c.fillRect(-250, -250, 500, 500);
  if (grass.naturalWidth)
    for (let x = -250; x < 250; x += 32)
      for (let z = -250; z < 250; z += 32) {
        c.save();
        c.translate(x + 16, z + 16);
        c.scale((x + 250) % 64 ? 1 : -1, (z + 250) % 64 ? 1 : -1);
        c.drawImage(grass, -16.08, -16.08, 32.16, 32.16);
        c.restore();
      }
  c.fillStyle = {
    "Vale do Rio": "#113d566b",
    "Mata Nebulosa": "#21345498",
    "Bosque Rubro": "#713325ad",
  }[g.biome];
  c.fillRect(-250, -250, 500, 500);
  for (let i = 0; i < 870; i++)
    fade(
      rnd(-250, 250),
      rnd(-250, 250),
      rnd(5, 27),
      pick(["#08284390", "#19304870", "#93c34855", "#4aae8d45"]),
    );
  for (let i = 0; i < g.arena.paths; i++) {
    c.save();
    c.rotate((i * TAU) / g.arena.paths + g.rotation);
    let phase = rnd(0, TAU);
    for (let z = 22; z < R; z += 0.65) {
      let x = Math.sin(phase + z / 18) * 6;
      disk(x, z, rnd(2, 4), "#bda47317");
      if (Math.random() < 0.55) {
        c.save();
        c.translate(x + rnd(-2, 2), z);
        c.rotate(rnd(-0.6, 0.6));
        let w = rnd(0.3, 1.4);
        c.fillStyle = "#30403866";
        c.fillRect(0, 0.12, w, 0.57);
        c.fillStyle = pick(["#9d97759c", "#beb08485", "#90907880"]);
        c.fillRect(0, 0, w, 0.56);
        c.restore();
      }
    }
    c.restore();
  }
  for (let o of g.zones) {
    let { x, z, r, type } = o,
      l = type === "Lava",
      t = type === "Espinhos";
    fade(x, z, r * 1.65, l ? "#c03b1a" : t ? "#622779" : "#10272b");
    disk(x, z, r + 0.5, l ? "#482635" : "#143b37");
    disk(x, z, r, l ? "#ff5116" : t ? "#502456" : "#21594c");
    for (let j = 0; j < r * 23; j++) {
      let a = rnd(0, TAU),
        d = Math.sqrt(Math.random()) * r,
        b = x + Math.sin(a) * d,
        v = z + Math.cos(a) * d;
      disk(
        b,
        v,
        rnd(0.35, 1.7),
        l
          ? pick(["#ffc21a", "#f7370b", "#ff7811"])
          : t
            ? pick(["#5b326a", "#934475", "#2b304a"])
            : "#3d7b57",
      );
      if (l)
        disk(b, v, rnd(0.22, 1.16), pick(["#85262d", "#a72c22", "#4f2431"]));
    }
  }
  c.save();
  c.rotate(g.rotation);
  for (let r of g.rivers) {
    for (let [w, col] of [
      [3, "#122b3280"],
      [1.4, "#7d7863"],
      [0.6, "#87d5b8"],
      [0, "#308c9b"],
      [-1, "#1c7894"],
      [-2.3, "#195573"],
    ]) {
      c.beginPath();
      for (let v = -260; v <= 260; v++)
        c.lineTo(g.channel(r, v) + r.width + w, v);
      for (let v = 260; v >= -260; v--)
        c.lineTo(g.channel(r, v) - r.width - w, v);
      c.closePath();
      c.fillStyle = col;
      c.fill();
    }
    for (let j = 0; j < 2600; j++) {
      let v = rnd(-246, 246),
        u = rnd(-r.width, r.width);
      c.beginPath();
      c.moveTo(g.channel(r, v) + u, v);
      v += rnd(0.4, 3);
      c.lineTo(g.channel(r, v) + u, v);
      c.lineWidth = rnd(0.06, 0.28);
      c.strokeStyle = "#76e7ef44";
      c.stroke();
    }
  }
  for (let b of g.bridges) {
    let u = g.channel(b.r, b.t),
      w = b.r.width + 3.76;
    c.fillStyle = "#392a23";
    c.fillRect(u - w, b.t - 3, 2 * w, 6);
    for (let i = -w; i < w; i += 0.73) {
      c.fillStyle = pick(["#976043", "#b17c4d", "#a46b40"]);
      c.fillRect(u + i, b.t - 2.93, 0.68, 5.86);
    }
  }
  c.restore();
  for (let o of g.objects) {
    let k = o.type === "pine" ? 3 : 1.7;
    fade(o.x - 1, o.z + 1, k * o.r * 2, "#041928d9");
    disk(o.x - 0.63, o.z + 0.63, k * o.r, "#0c182c6e");
  }
  c.fillStyle = g.tint;
  c.globalAlpha = [3, 5, 6, 7, 12].includes(g.mapId) ? 0.63 : 0.24;
  c.fillRect(-250, -250, 500, 500);
  c.globalAlpha = 1;
  if (g.lake) {
    let { x, z, r } = g.lake;
    disk(x, z, r + 1.6, "#968962");
    disk(x, z, r, g.mapId === 6 ? "#91bfd5" : "#135674");
    disk(x, z, r - 2, g.mapId === 6 ? "#aed3e3" : "#18637e");
    if (g.mapId === 1) {
      disk(0, 0, 30, "#766949");
      c.save();
      c.beginPath();
      c.arc(0, 0, 30, 0, TAU);
      c.clip();
      c.globalAlpha = 0.76;
      for (let i = -3; i < 3; i++)
        for (let j = -3; j < 3; j++)
          c.drawImage(tile(2).image, 10 * i, 10 * j, 10, 10);
      c.restore();
      c.save();
      for (let k = 0; k < 12; k++) {
        c.rotate(Math.PI / 6);
        c.fillStyle = "#a59877";
        c.fillRect(-2, 28, 4, 36);
        c.fillStyle = "#c7cc9b";
        c.fillRect(-0.1, 31, 0.2, 32);
      }
      c.restore();
    }
  }
  for (let o of g.structures) {
    c.fillStyle = g.mapId === 2 ? "#627238" : "#666462";
    c.fillRect(o.x - 5, o.z - 5, 10, 10);
  }
  for (const p of g.starts) fade(p.x - 0.44, p.z + 0.4, 1.85, "#091825a2");
  if (g.mapId === 1) {
    for (let j = 0; j < 1900; j++) {
      const a = j * 2.4,
        r = 62.2 + 2.8 * Math.sin(j * 544) ** 2;
      fade(
        Math.sin(a) * r,
        Math.cos(a) * r,
        1.5,
        j % 3 ? "#d8cda591" : "#978a6a98",
      );
    }
  }
  if (g.mapId === 2 || g.mapId === 3) {
    c.save();
    c.globalAlpha = 0.72;
    for (let j = 0; j < 28; j++)
      fade(
        Math.cos(2.4 * j) * 38,
        Math.sin(2.4 * j) * 38,
        11,
        g.mapId === 2 ? "#99934aab" : "#9375538b",
      );
    c.restore();
  }
  for (const m of g.caves) {
    fade(m.x, m.z, 9, "#2e241de6");
    for (const side of [-1, 1])
      fade(m.x + side * 4.5, m.z - m.sign * 1.7, 5.4, "#0a1112fc");
    for (let i = 0; i < 44; i++)
      fade(
        m.x + Math.sin(i * 4.56) * 2.62,
        m.z + m.sign * (i * 0.17 - 1),
        1.51,
        "#a8926c2d",
      );
  }
  g.map = document.createElement("canvas");
  g.map.width = g.map.height = 320;
  g.map.getContext("2d").drawImage(canvas, 0, 0, 320, 320);
  let m = texture(canvas);
  m.vertexColors = true;
  const detail = tile(0),
    stone = tile(1),
    soil = tile(2);
  m.onBeforeCompile = (shader) => {
    shader.uniforms.detail = { value: detail };
    shader.uniforms.soil = { value: soil };
    shader.uniforms.stone = { value: stone };
    shader.vertexShader =
      "attribute float grade;varying float steep; varying vec3 terrainPoint;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n terrainPoint=position;steep=grade;",
      );
    shader.fragmentShader =
      "varying float steep;varying vec3 terrainPoint;uniform sampler2D stone;\n" +
      shader.fragmentShader;
    shader.fragmentShader =
      "uniform sampler2D detail;uniform sampler2D soil;\n" +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `#include <map_fragment>
 vec2 wp=terrainPoint.xy;
 vec2 st=mat2(.8,.6,-.6,.8)*wp;
 vec3 old=diffuseColor.rgb;
 vec2 warp=vec2(sin(st.x*.56+st.y*.31),sin(st.y*.65+st.x*.27));
 vec3 grassTile=texture2D(detail,(wp+warp*.25)*.131).rgb;
 vec3 soilTile=texture2D(soil,st*.135+warp*.036).rgb;
 float brush=texture2D(detail,st*.039).g;
 float shade=smoothstep(.004,.14,old.g);
 float path=1.-smoothstep(-.012,.026,old.g-old.r+brush*.022);
 vec3 earth=mix(grassTile*vec3(.84,1.08,.85),soilTile*vec3(1.33,1.24,1.11),clamp(path*.94+brush*.57,0.,1.));
 float land=(1.-smoothstep(.001,.04,old.b-old.g))*smoothstep(-.015,.014,old.g-old.r+.025);
 vec3 turf=earth*vec3(.91,1.13,1.03)*(.35+.91*shade)*vColor.rgb;
 diffuseColor.rgb=mix(old,turf,land*.86);
 float stoneWeight=smoothstep(.032,.177,steep+(grassTile.g-.17)*.086);
 vec3 cliffA=texture2D(stone,st*.092+warp*.04).rgb;
 vec3 cliffB=texture2D(stone,vec2(wp.x-wp.y*.45,terrainPoint.z)*.171).rgb;
 vec3 cliff=mix(cliffA,cliffB,.26+.22*smoothstep(.05,.35,steep));
 vec3 rockLight=cliff*vec3(.86,.91,.95)*vColor.rgb;
 diffuseColor.rgb=mix(diffuseColor.rgb,rockLight,.91*stoneWeight);
 ${g.mapId === 2 ? "float snow=smoothstep(17.,29.,terrainPoint.z+3.*brush);diffuseColor.rgb=mix(diffuseColor.rgb,vColor.rgb*vec3(.68,.8,.9),snow);diffuseColor.rgb*=vec3(1.16,1.09,.94);" : g.mapId === 3 ? "diffuseColor.rgb=mix(diffuseColor.rgb,soilTile*vec3(1.23,1.07,.93),1.-smoothstep(39.,49.,length(wp)));" : ""}`,
      );
  };
  return m;
}
export function plaza(g) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 2048;
  let c = canvas.getContext("2d");
  c.translate(1024, 1024);
  c.scale(36, 36);
  function circle(r, col, width = 0, x = 0, y = 0) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    if (width) {
      c.strokeStyle = col;
      c.lineWidth = width;
      c.stroke();
    } else {
      c.fillStyle = col;
      c.fill();
    }
  }
  // Grounded start fields take their base from the continuous landscape.
  if (g.mapId <= 3) {
    const stadium = g.mapId === 3;
    if (stadium) {
      circle(27.7, "#b99e7d");
      c.save();
      c.beginPath();
      c.arc(0, 0, 27.7, 0, TAU);
      c.clip();
      c.globalAlpha = 0.58;
      for (let i = -3; i < 3; i++)
        for (let j = -3; j < 3; j++)
          c.drawImage(tile(2).image, 10 * i, 10 * j, 10, 10);
      c.restore();
      for (let r of [7, 16, 23, 24.9, 27.3]) circle(r, "#fff1c144", 0.21);
    }
    for (const p of g.starts)
      if (g.mapId !== 1) {
        circle(1.23, "#261b1988", 0, p.x - 0.12, p.z + 0.14);
        circle(1.3, "#d5bc8542", 0.076, p.x, p.z);
      }
    const shade = c.createRadialGradient(
      -1,
      1,
      1,
      -1,
      1,
      g.mapId === 2 ? 9 : 7,
    );
    shade.addColorStop(0, "#020919cc");
    shade.addColorStop(1, "#0c172000");
    circle(10, shade);
    c.save();
    c.rotate(0.88);
    c.shadowColor = "#090e19";
    c.shadowBlur = 38;
    c.fillStyle = "#0e182969";
    c.beginPath();
    c.ellipse(0, 4, 4.15, g.mapId === 2 ? 9 : 6, 0, 0, TAU);
    c.fill();
    c.restore();
    if (g.mapId === 2)
      for (let i = 0; i < 24; i++) {
        c.rotate(TAU / 24);
        c.beginPath();
        c.ellipse(0, 14, 1, 6.6, 0, 0, TAU);
        c.fillStyle = "#1729158c";
        c.fill();
      }
    const floor = texture(canvas);
    floor.depthWrite = false;
    return floor;
  }
  circle(27.7, "#172937");
  c.save();
  c.beginPath();
  c.arc(0, 0, 27.6, 0, TAU);
  c.clip();
  c.drawImage(document.querySelector("#platform"), -27.7, -27.7, 55.4, 55.4);
  c.restore();
  const gold = "#f3c57a",
    cyan = "#bed3cd";
  for (let r of [27.5, 21.5, 7.6]) circle(r, r === 20.55 ? cyan : gold, 0.095);
  c.shadowColor = "#7ce8ef";
  c.shadowBlur = 4;
  for (let j = 0; j < g.players.length; j++) {
    c.rotate(TAU / g.players.length);
    circle(1.64, "#1b3040", 0, 0, 24);
    circle(1.59, gold, 0.09, 0, 24);
    circle(1.27, cyan, 0.045, 0, 24);
    for (let z of [7.1]) {
      c.beginPath();
      c.moveTo(0, z - 0.65);
      c.lineTo(0.34, z);
      c.lineTo(0, z + 0.65);
      c.lineTo(-0.34, z);
      c.closePath();
      c.fillStyle = j % 2 ? gold : cyan;
      c.fill();
    }
    c.beginPath();
    c.moveTo(-0.6, 24);
    c.lineTo(0, 23.3);
    c.lineTo(0.6, 24);
    c.lineTo(0, 24.7);
    c.closePath();
    c.lineWidth = 0.09;
    c.strokeStyle = gold;
    c.stroke();
  }
  c.textAlign = "center";
  c.font = "bold 4px Georgia";
  c.fillStyle = gold;
  c.fillText("XII", 0, 1.35);
  return texture(canvas);
}
