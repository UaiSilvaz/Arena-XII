import { gallery } from "./gallery.js";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { underground, widthAt, alt } from "./land.js";
const tau = 2 * Math.PI;
const frac = (n) => n - Math.floor(n);
function random(seed) {
  let k = seed;
  return () => frac(Math.sin(++k * 3456.17) * 18493.34);
}
// Jagged, stratified rock sections. Use just the stone region of the atlas.
export function crag(x, y, z, w, h, d, rng, shade, moss = 0) {
  const points = [],
    uv = [],
    colors = [],
    indices = [];
  const sides = 11,
    phase = rng() * tau,
    tilt = rng() * 0.65 - 0.325;
  const offsets = Array.from({ length: sides }, () => 0.77 + 0.33 * rng());
  for (const [level, size] of [
    [-0.26, 0.68],
    [0.12, 1],
    [0.59, 0.96],
    [0.88, 0.65],
    [1, 0.21],
    [1.03, 0],
  ]) {
    for (let j = 0; j <= sides; j++) {
      const i = j % sides,
        theta = phase + (i * tau) / sides;
      const radius =
        size * offsets[i] * (1 + 0.13 * Math.sin(theta * 3 + level * 12));
      const xx = Math.cos(theta) * radius,
        zz = Math.sin(theta) * radius;
      points.push(
        x + w * (xx + level * tilt),
        y + h * (level + 0.105 * Math.sin(theta * 3 + phase) * size),
        z + d * zz,
      );
      uv.push((j / sides) * 1.34 + 0.06 * xx, level * 0.84 + 0.12 * zz);
      const c = new T.Color(shade).multiplyScalar(0.58 + 0.49 * level);
      if (level > 0.78 && moss) c.lerp(new T.Color(0x7a9b49), moss);
      colors.push(c.r, c.g, c.b);
      const n = points.length / 3 - 1;
      if (j && n > sides + 1)
        indices.push(n - sides - 2, n - 1, n, n - sides - 2, n, n - sides - 1);
    }
  }
  let g = new T.BufferGeometry();
  for (let [name, data, n] of [
    ["position", points, 3],
    ["color", colors, 3],
    ["uv", uv, 2],
  ])
    g.setAttribute(name, new T.Float32BufferAttribute(data, n));
  g.setIndex(indices);
  const out = g.toNonIndexed();
  g.dispose();
  out.computeVertexNormals();
  // Per-face planar mapping on the dominant axis avoids pinched UVs at the crown.
  const p = out.attributes.position,
    n = out.attributes.normal,
    coords = out.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)),
      ay = Math.abs(n.getY(i)),
      az = Math.abs(n.getZ(i));
    coords.setXY(
      i,
      0.27 * (ax > az && ax > ay ? p.getZ(i) : p.getX(i)),
      0.27 * (ay > ax && ay > az ? p.getZ(i) : p.getY(i)),
    );
  }
  return out;
}
function cluster(group, rocks, map) {
  const geo = mergeGeometries(rocks);
  for (const g of rocks) g.dispose();
  const mat = new T.MeshStandardMaterial({
    map,
    vertexColors: true,
    color: 0xa3b3c3,
    side: T.DoubleSide,
    roughness: 0.96,
  });
  const obj = new T.Mesh(geo, mat);
  group.add(obj);
  return obj;
}
function lamp(group, x, y, z) {
  const lantern = new T.Group();
  lantern.position.set(x, y, z);
  group.add(lantern);
  const light = new T.Mesh(
    new T.CylinderGeometry(0.085, 0.1, 0.32, 7),
    new T.MeshBasicMaterial({ color: 0xffe2a0 }),
  );
  lantern.add(light);
  const iron = new T.MeshStandardMaterial({
    color: 0x473829,
    metalness: 0.54,
    roughness: 0.36,
  });
  for (let s of [-1, 1]) {
    let cap = new T.Mesh(new T.CylinderGeometry(0.088, 0.16, 0.11, 8), iron);
    cap.position.y = s * 0.197;
    lantern.add(cap);
    let wire = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 0.4, 5), iron);
    wire.position.x = s * 0.087;
    lantern.add(wire);
  }
  return lantern;
}
export function createCaverns(v, g, map, strip, surface, stone) {
  v.portals = [];
  v.cells = [];
  for (const m of g.caves) {
    const group = new T.Group(),
      rng = random(119 + m.id * 79),
      s = m.sign;
    group.position.set(m.x, 0, m.z);
    v.scene.add(group);
    const masonry = [];
    for (const side of [-1, 1]) {
      for (let i = 0; i < 12; i++) {
        const x = side * (3.92 + 1.05 * (i % 4) + 0.45 * rng()),
          z = s * (0.48 - Math.floor(i / 4) * 1.46 - 0.76 * rng());
        const h = (i % 4 === 0 ? 3.8 : 2.65 - (i % 4) * 0.4) + rng() * 1.1;
        masonry.push(
          crag(
            x,
            alt(g, m.x + x, m.z + z) - 0.3,
            z,
            1.14 + rng() * 0.42,
            h,
            1.62,
            rng,
            0xdcd4ba,
            0.37,
          ),
        );
      }
      for (let i = 0; i < 34; i++) {
        let size = 0.06 + 0.44 * rng(),
          x = side * (3.05 + rng() * 4.77),
          z = s * (rng() * 4.7 - 1.05);
        masonry.push(
          crag(
            x,
            alt(g, m.x + x, m.z + z),
            z,
            size,
            size * (0.65 + rng()),
            size * 0.84,
            rng,
            0xdcd9c4,
            0.32,
          ),
        );
      }
    }
    cluster(group, masonry, stone);
    const lintel = new T.Group();
    group.add(lintel);
    let top = [];
    for (let j = -4; j <= 4; j++)
      for (let k = 0; k < 3; k++) {
        const x = j * 0.86;
        top.push(
          crag(
            x,
            3.76 - 0.075 * x * x + 0.16 * k,
            -s * (0.91 + k * 1.34),
            1.28,
            1.55 + rng() * 1.44,
            1.62,
            rng,
            0xd2cfb3,
            0.35,
          ),
        );
      }
    cluster(lintel, top, stone);
    // Recessed arch with a gradient into the passage, behind the actual threshold.
    const dark = new T.MeshBasicMaterial({
      vertexColors: true,
      side: T.DoubleSide,
    });
    const throat = strip(
      lintel,
      (u, t) => {
        const theta = Math.PI * u;
        return [
          3.75 * Math.cos(theta) * (1 - 0.35 * t),
          -0.12 + 4.8 * Math.pow(Math.sin(theta), 0.67) * (1 - 0.45 * t),
          -s * (0.68 + t * 4.4),
        ];
      },
      dark,
      14,
      22,
    );
    const colors = [];
    for (let n = 0; n < throat.geometry.attributes.position.count; n++) {
      let a = 1 - Math.floor(n / 23) / 14;
      colors.push(0.043 * a * a, 0.058 * a * a, 0.064 * a * a);
    }
    throat.geometry.setAttribute(
      "color",
      new T.Float32BufferAttribute(colors, 3),
    );
    const back = strip(
      lintel,
      (u, t) => [(u - 0.5) * 6.66, 4.43 * t - 0.1, -s * 3.7],
      new T.MeshBasicMaterial({ color: 0x0d151d, side: T.DoubleSide }),
      2,
      2,
    );
    const paving = strip(
      group,
      (u, t) => {
        let x = (u - 0.5) * 7,
          z = (t * 7 - 4) * s;
        return [x, 0.043 + alt(g, m.x + x, m.z + z), z];
      },
      new T.MeshBasicMaterial({
        map,
        transparent: true,
        depthWrite: false,
        vertexColors: true,
        side: T.DoubleSide,
      }),
      24,
      16,
    );
    const col = [],
      uv = paving.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      let u = uv.getX(i),
        t = 1 - uv.getY(i),
        k = Math.min(1, Math.max(0, (t - 0.34) * 2.2));
      uv.setXY(i, 0.26 + u * 0.48, 0.31 + t * 0.34);
      const blend = Math.min(1, (1 - t) * 3.3, Math.min(u, 1 - u) * 8);
      col.push(
        0.032 + k * 1.3,
        0.038 + k * 1.03,
        0.05 + k * 0.75,
        Math.max(0, blend),
      );
    }
    paving.geometry.setAttribute("color", new T.Float32BufferAttribute(col, 4));
    lamp(group, sideLamp(m) * 2.72, 1.56, s * 1.23);
    lintel.userData.weight = new T.Vector2();
    veil(lintel, lintel.userData.weight, true);
    v.portals.push({ m, group, lintel, paving });
  }
  for (const c of g.tunnels) {
    const group = new T.Group(),
      rng = random(882 + c.id * 221);
    group.position.set(c.x, 0, c.z);
    v.scene.add(group);
    v.cells.push(group);
    let floor = surface(0xcad4d8);
    floor.map = map;
    const path = strip(
      group,
      (u, t) => {
        let z = t * 44 - 22;
        return [
          (u - 0.5) * widthAt(c, c.z + z) * 2,
          underground(c, c.z + z) + 0.012,
          z,
        ];
      },
      floor,
      132,
      24,
    );
    const uv = path.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      const x = path.geometry.attributes.position.getX(i),
        z = path.geometry.attributes.position.getZ(i);
      uv.setXY(
        i,
        0.5 + x * 0.047,
        0.2 + 0.57 * Math.abs((((z + 22) * 0.068) % 2) - 1),
      );
    }
    // Carry the tunnel floor past the threshold with a broken feathered edge.
    for (const sign of [-1, 1]) {
      const spill = strip(
        group,
        (u, t) => {
          const z = sign * (21.85 + 3.95 * t);
          return [(u - 0.5) * 6.55, 0.033, z];
        },
        new T.MeshStandardMaterial({
          map,
          transparent: true,
          depthWrite: false,
          side: T.DoubleSide,
          vertexColors: true,
        }),
        12,
        24,
      );
      const colors = [],
        uv = spill.geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        const u = uv.getX(i),
          t = 1 - uv.getY(i);
        colors.push(
          0.58,
          0.66,
          0.73,
          Math.max(
            0,
            Math.min(1, 1.14 - t * 1.43 + 0.13 * Math.sin(u * 24) * t),
          ),
        );
        uv.setXY(i, 0.19 + 0.62 * u, 0.75 - 0.21 * t);
      }
      spill.geometry.setAttribute(
        "color",
        new T.Float32BufferAttribute(colors, 4),
      );
    }
    let rocks = [];
    for (let side of [-1, 1]) {
      let mat = surface(0x889399);
      mat.map = stone;
      const wall = strip(
        group,
        (u, t) => {
          const z = t * 44 - 22;
          return [
            side * (widthAt(c, c.z + z) + u * 14),
            underground(c, c.z + z) +
              Math.pow(u, 0.52) * (7.35 + 0.65 * Math.sin(z * 1.5)),
            z,
          ];
        },
        mat,
        132,
        26,
      );
      const uv = wall.geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++)
        uv.setXY(i, uv.getX(i) * 2.4, uv.getY(i) * 5.9);
      for (let j = 0; j < 60; j++) {
        const z = (rng() - 0.5) * 42,
          sz = 0.44 + 1.24 * rng(),
          x = side * (widthAt(c, c.z + z) + sz * 0.63);
        rocks.push(
          crag(
            x,
            underground(c, c.z + z) - 0.34,
            z,
            sz,
            0.7 + rng() * 3.9,
            sz,
            rng,
            0xaebbc6,
            0.08,
          ),
        );
      }
      for (let j = 0; j < 114; j++) {
        const z = (rng() - 0.5) * 42,
          sz = 0.037 + 0.19 * rng(),
          x = side * (widthAt(c, c.z + z) - rng() * 1.29);
        rocks.push(
          crag(
            x,
            underground(c, c.z + z),
            z,
            sz,
            0.68 * sz,
            sz * 0.81,
            rng,
            0xbac2bf,
          ),
        );
      }
      for (let j = -15; j <= 15; j += 10) {
        lamp(
          group,
          side * (widthAt(c, c.z + j) - 0.61),
          underground(c, c.z + j) + 1.36,
          j,
        );
      }
    }
    cluster(group, rocks, stone);
    gallery(group, c, rng, stone);
    const stream = surface(0x295c5f, 0.24, 0.21);
    stream.transparent = true;
    stream.opacity = 0.75;
    strip(
      group,
      (u, t) => {
        const z =
          -7.55 + t * 3.12 + 0.16 * Math.sin(u * 26) + 0.12 * Math.cos(11 * u);
        return [
          (u - 0.5) * widthAt(c, c.z + z) * 2.11,
          underground(c, c.z + z) + 0.074 + 0.027 * Math.cos(u * 38 + t * 22),
          z,
        ];
      },
      stream,
      22,
      64,
    );
  }
  const lights = (v.caveLights = []);
  for (let i = 0; i < 4; i++) {
    const l = new T.PointLight(i === 3 ? 0x53b7d6 : 0xff9a42, 0, 8, 1.68);
    lights.push(l);
    v.scene.add(l);
  }
}
function sideLamp(m) {
  return m.sign > 0 ? -1 : 1;
}
// Use the same screen-space coverage on both layers of the cutaway. This
// preserves depth testing on hair, roots and rocks, including in reverse.
export const coverage = `
float coverage(){return fract(52.982 * fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));}
`;
export function veil(group, weight, inverse = false) {
  const materials = new Set();
  group.traverse((o) => {
    if (!o.material || materials.has(o.material)) return;
    const mat = o.material;
    materials.add(mat);
    mat.customProgramCacheKey = () => (inverse ? "portal" : "passage");
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.cut = { value: weight };
      shader.fragmentShader =
        coverage +
        "uniform vec2 cut;\n" +
        shader.fragmentShader.replace(
          "#include <clipping_planes_fragment>",
          "#include <clipping_planes_fragment>\nif(coverage()" +
            (inverse ? "<" : ">=") +
            "cut.x)discard;",
        );
    };
  });
}
export function passage(g, f, overview) {
  if (overview) return { depth: 0 };
  const m =
    !f.cave &&
    g.caves.find(
      (m) =>
        Math.abs(f.x - m.x) < 4.1 &&
        (f.z - m.z) * m.sign >= 0 &&
        (f.z - m.z) * m.sign < 3.7,
    );
  const chamber = f.cave || m?.tunnel;
  if (!chamber) return { depth: 0 };
  const advance = 22 - Math.abs(f.z - chamber.z);
  const smooth = (x) => {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  };
  const depth =
    smooth((advance + 3.7) / 4.1) *
    (m ? smooth((4.1 - Math.abs(f.x - m.x)) / 1.25) : 1);
  return { chamber, depth };
}
export function cavernFrame(v, g, f, room, overview) {
  let lamps = [];
  for (const { m, group, lintel, paving } of v.portals) {
    const x = f.x - m.x,
      z = f.z - m.z;
    group.visible =
      (!room || (m.tunnel === room && Math.abs(z) < 8)) &&
      (overview || (Math.abs(x) < 95 && Math.abs(z) < 95));
    paving.visible = true;
    // Fade the cobbled apron out on the underground side of the threshold.
    const reveal = m.tunnel === v.openRoom ? v.cut.x : 0;
    if (paving.userData.inside !== reveal) {
      paving.userData.inside = reveal;
      const color = paving.geometry.attributes.color;
      for (let j = 0; j < color.count; j++) {
        let t = Math.floor(j / 17) / 24,
          u = (j % 17) / 16;
        color.setW(
          j,
          Math.max(
            0,
            Math.min(
              1,
              (1 - t) * 3.3,
              Math.min(u, 1 - u) * 8,
              1 - reveal + reveal * Math.min(1, Math.max(0, (t - 0.56) * 35)),
            ),
          ),
        );
      }
      color.needsUpdate = true;
    }
    const weight = m.tunnel === v.openRoom ? v.cut.x : 0;
    lintel.userData.weight.x = weight;
    lintel.visible =
      weight < 1 &&
      !(Math.abs(x) < 5.8 && z < (m.sign === 1 ? -0.15 : 0.95) && z > -9);
    if ((!room || room === m.tunnel) && !overview && x * x + z * z < 144)
      lamps.push([m.x + sideLamp(m) * 2.72, 1.56, m.z + m.sign * 1.23]);
  }
  if (room)
    for (let j = -15; j <= 15; j += 10)
      for (let s of [-1, 1]) {
        const z = room.z + j;
        lamps.push([
          room.x + s * (widthAt(room, z) - 0.61),
          underground(room, z) + 1.36,
          z,
        ]);
      }
  const dist = ([x, y, z]) => (x - f.x) ** 2 + (z - f.z) ** 2;
  lamps.sort((a, b) => dist(a) - dist(b));
  v.caveLights.forEach((l, i) => {
    let point =
      i === 3 ? (room ? [room.x, -4.25, room.z - 6] : null) : lamps[i];
    l.intensity = point
      ? i === 3
        ? 42
        : 20 + Math.sin(g.time * 5 + i) * 0.75
      : 0;
    if (point) l.position.set(...point);
  });
}
