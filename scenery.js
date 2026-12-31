import { tile, addBiomes } from "./biome.js";
import { createCaverns, cavernFrame } from "./grotto.js";
import * as T from "three";
import { alt, underground, widthAt, elevation } from "./land.js";
import { model } from "./gear.js";
import { eventNames } from "./director.js";
export function landscape(g) {
  let geo = new T.PlaneGeometry(500, 500, 250, 250),
    pos = geo.attributes.position,
    col = [],
    grades = [];
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i),
      z = -pos.getY(i),
      y = g.heights[i];
    pos.setZ(i, y);
    let gx = (alt(g, x + 2, z) - alt(g, x - 2, z)) * 0.25,
      gz = (alt(g, x, z + 2) - alt(g, x, z - 2)) * 0.25;
    let light =
      (0.92 - 0.68 * gx + 0.49 * gz) / Math.sqrt(1 + gx * gx + gz * gz);
    grades.push(1 - 1 / Math.sqrt(1 + gx * gx + gz * gz));
    let shade = 1;
    for (const step of [5, 11, 19, 29]) {
      shade = Math.min(
        shade,
        1 -
          0.58 *
            Math.max(
              0,
              Math.min(
                1,
                (alt(g, x + 0.8 * step, z - 0.6 * step) - y) / step - 0.18,
              ),
            ),
      );
    }
    let a = (0.49 + 0.66 * Math.max(0, light)) * (shade * 0.78 + 0.22);
    col.push(a * (1 + 0.08 * light), a, a * (1.15 - 0.22 * light));
  }
  geo.setAttribute("grade", new T.Float32BufferAttribute(grades, 1));
  geo.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  return geo;
}
function strip(group, fn, material, n = 64, m = 12) {
  let geo = new T.PlaneGeometry(1, 1, m, n),
    p = geo.attributes.position;
  for (let j = 0; j <= n; j++)
    for (let k = 0; k <= m; k++) p.setXYZ(j * (m + 1) + k, ...fn(k / m, j / n));
  geo.computeVertexNormals();
  let mesh = new T.Mesh(geo, material);
  group.add(mesh);
  return mesh;
}
const surface = (color, metalness = 0, roughness = 0.8) =>
  new T.MeshStandardMaterial({
    color,
    metalness,
    roughness,
    side: T.DoubleSide,
  });
export function setup(v, g, Terrain, plaza) {
  v.tPrev = 0;
  v.ground = Terrain;
  v.plaza = plaza;
  v.ground.material.transparent = false;
  v.ground.material.onBeforeCompile = ((orig) => (shader) => {
    orig(shader);
    shader.uniforms.mouth = { value: v.mouth };
    shader.fragmentShader =
      "uniform vec4 mouth;\n" +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `#include <map_fragment>
 vec2 vpos=(vec2(vMapUv.x,1.-vMapUv.y)-.5)*500.;if(length(vpos)>246.0)discard;vec2 delta=vpos-mouth.xy;
 if(mouth.z>0.&&abs(delta.x)<10.5&&abs(delta.y)<22.0) discard;`,
      );
  })(Terrain.material.onBeforeCompile);
  v.mouth = new T.Vector4(0, 0, 0, 0);
  let map = new T.Texture(document.querySelector("#cavern"));
  map.colorSpace = T.SRGBColorSpace;
  map.needsUpdate = true;
  map.anisotropy = 4;
  createCaverns(v, g, map, strip, surface, tile(1));
  addBiomes(v, g);
  v.torch = new T.PointLight(0xffae5b, 18, 15);
  v.scene.add(v.torch);
  let sea = (v.sea = new T.Mesh(
    new T.CircleGeometry(244, 120),
    surface(0x247082, 0.28, 0.29),
  ));
  sea.material.transparent = true;
  sea.material.opacity = 0.81;
  sea.rotation.x = -Math.PI / 2;
  v.scene.add(sea);
  const horn = new T.Group();
  v.scene.add(horn);
  v.horn = horn;
  for (let j = 0; j < 11; j++)
    strip(
      horn,
      (u, t) => {
        let a = ((j + u) * 2 * Math.PI) / 11,
          r = 0.14 + 2.54 * t ** 1.45 + 0.09 * Math.sin(u * Math.PI);
        return [
          Math.cos(a) * r - 0.8 * Math.sin(t * 5),
          r + 0.06 + Math.sin(a) * r,
          -3.2 + t * 6.3,
        ];
      },
      surface(j % 2 ? 0xc09241 : 0xe2b459, 0.68, 0.32),
      15,
      3,
    );
  v.props = new Map();
  v.fauna = new Map();
}
function beast(id) {
  let animal = new T.Group(),
    skin = surface(
      id === "monkey_mutts"
        ? 0x79422b
        : id === "snake_mutts"
          ? 0x829446
          : 0x413734,
    );
  if (id === "snake_mutts") {
    strip(
      animal,
      (u, t) => [
        0.27 * Math.sin(8 * t) + 0.13 * Math.cos(u * 6.28),
        0.15 + 0.33 * t ** 4 + 0.13 * Math.sin(u * 6.28),
        2 * t - 1,
      ],
      skin,
      22,
      8,
    );
  } else {
    strip(
      animal,
      (u, t) => {
        let r = 0.42 * Math.sin(Math.PI * t) ** 0.44;
        return [
          Math.cos(u * 6.28) * r,
          0.68 + 0.29 * t + 0.11 * Math.sin(8 * t) + r * Math.sin(u * 6.28),
          2 * t - 1,
        ];
      },
      skin,
      18,
      10,
    );
    strip(
      animal,
      (u, t) => {
        let r = 0.33 * Math.sin(Math.PI * t) ** 0.58;
        return [
          Math.cos(u * 6.28) * r,
          1.16 - 0.17 * t + Math.sin(u * 6.28) * r,
          0.57 + t,
        ];
      },
      skin,
      12,
      10,
    );
    for (let s of [-1, 1])
      for (let t of [-1, 1])
        strip(
          animal,
          (u, j) => [
            s * 0.24 + 0.103 * Math.cos(u * 6.28),
            j * 0.76,
            t * 0.56 + 0.099 * Math.sin(u * 6.28) + 0.14 * Math.sin(j * 4),
          ],
          skin,
          5,
          6,
        );
  }
  if (id === "tracker_jackers") animal.scale.setScalar(0.44);
  return animal;
}
export function sceneFrame(v, g, f, room, overview, X, Y, w, h) {
  const strength = room
    ? Math.min(1, (22 - Math.abs(room.z - f.z)) / 3 + 0.34)
    : 0;
  v.mouth.set(room?.x || 0, room?.z || 0, strength, 0);
  v.banks.visible = !room && !overview;
  v.flow.value = g.time;
  cavernFrame(v, g, f, room, overview);
  v.cells.forEach((cell, i) => (cell.visible = g.tunnels[i] === room));
  v.outdoors.forEach((o) => (o.visible = !room || o === v.ground));
  v.torch.visible = !!room || !!f.lamp;
  v.torch.position.set(f.x - 2, f.alt + 4, f.z + 1);
  v.torch.intensity = (f.lamp ? 36 : 14) + Math.sin(g.time * 11);
  let wave = g.surge === "wave" && g.waveSector != null;
  if (v.isWave !== wave) {
    v.isWave = wave;
    v.sea.geometry.dispose();
    v.sea.geometry = wave
      ? new T.CircleGeometry(
          244,
          32,
          Math.PI / 2 - ((g.waveSector + 1) * Math.PI) / 6,
          Math.PI / 6,
        )
      : new T.CircleGeometry(244, 120);
  }
  v.sea.visible = !!g.flood && !room;
  v.sea.position.y = g.flood;
  v.plaza.rotation.z = g.turn || 0;
  v.horn.rotation.y = g.turn || 0;
  v.wall.visible = v.edge.visible = !room;
  v.ground.material.color.setScalar(
    room ? 1 - 0.67 * strength : g.dark ? 0.43 : 1,
  );
  for (let [o, obj] of v.props)
    if (!g.loot.includes(o)) {
      obj.removeFromParent();
      v.props.delete(o);
    }
  for (let l of g.loot) {
    let obj = v.props.get(l);
    let ok =
      !overview &&
      l.room === room?.id &&
      X(l) > -60 &&
      X(l) < w + 60 &&
      Y(l) > -60 &&
      Y(l) < h + 60;
    if (!ok) {
      if (obj) obj.visible = false;
      continue;
    }
    if (!obj) {
      obj = model(
        l.key,
        l.key === "quiver" ? l.children.reduce((a, i) => a + i.qty, 0) : 0,
      );
      v.props.set(l, obj);
      v.scene.add(obj);
      obj.rotation.set(-Math.PI / 2, 0.67, 0.52 + l.uid);
      obj.scale.multiplyScalar(l.type < 4 ? 1 : 1.48);
    }
    obj.visible = true;
    obj.position.set(
      l.x,
      (room ? underground(room, l.z, l.x) : elevation(g, l)) + 0.33,
      l.z,
    );
  }
  for (let [b, o] of v.fauna)
    if (!g.creatures.includes(b)) {
      o.removeFromParent();
      v.fauna.delete(b);
    }
  for (let b of g.creatures) {
    let obj = v.fauna.get(b);
    if (!obj) {
      obj = beast(b.id);
      v.fauna.set(b, obj);
      v.scene.add(obj);
    }
    obj.visible = !room && (overview || g.canSee(f, b));
    obj.rotation.y = Math.atan2(b.x - obj.position.x, b.z - obj.position.z);
    obj.position.set(
      b.x,
      elevation(g, b) + Math.abs(Math.sin(g.time * 10)) * 0.12,
      b.z,
    );
  }
}
export function weatherFX(c, g, f, room, w, h, X, Y, scale) {
  if (room) return;
  let s = g.climate;
  if (
    ["storm", "whiteout", "ash", "blood_rain", "dust", "pollen"].includes(s)
  ) {
    c.fillStyle =
      s === "blood_rain"
        ? "#d4312977"
        : s === "pollen"
          ? "#ffe588ab"
          : "#eefaff70";
    for (let i = 0; i < 175; i++)
      c.fillRect(
        (i * 87.66 + g.time * 63) % w,
        (Math.sin(i * 3) * 100 +
          h +
          i * 43 +
          g.time * (s === "storm" ? 450 : 80)) %
          h,
        1.7,
        s === "storm" || s === "blood_rain" ? 9 : 2,
      );
  }
  if (["fog", "dust", "whiteout", "ash", "steam"].includes(s)) {
    const fog = c.createRadialGradient(
      w / 2,
      h / 2,
      scale * 2,
      w / 2,
      h / 2,
      scale * 14,
    );
    fog.addColorStop(0, "#d5dddd00");
    fog.addColorStop(1, "#c8ddddee");
    c.fillStyle = fog;
    c.fillRect(0, 0, w, h);
  }
  for (let e of g.warnings) {
    c.strokeStyle = "#ffbe6b";
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(X(e), Y(e), scale * 15, scale * 10, 0, 0, 6.29);
    c.stroke();
  }
}
