import maps from "./arena_xii_presets_v2/arenas.json" with { type: "json" };
import rules from "./arena_xii_presets_v2/traversal.json" with { type: "json" };
import { find } from "./inventory.js";
export const editions = [
  4,
  5,
  1,
  0,
  2,
  3,
  ...Array.from({ length: 12 }, (_, i) => i + 6),
].map((i) => maps.arenas[i]);
export const clock = maps.clock_075;
// Terrain amplitude, frequency, ambient temperature, terrain tint, trees, river width.
const climates = [
  [16, 37, 20, "#173529", 2140, 5],
  [8, 43, 31, "#125e57", 1940, 4],
  [27, 31, 24, "#c4a741", 1390, 6],
  [6, 18, 18, "#433e37", 720, 3],
  [22, 40, 17, "#33696c", 980, 11],
  [5, 23, 14, "#565763", 890, 3],
  [12, 32, -14, "#d9eaf1", 610, 6],
  [18, 27, 39, "#d39248", 330, 3],
  [31, 29, 3, "#346083", 1180, 13],
  [32, 21, 10, "#49404b", 1680, 5],
  [4, 39, 29, "#515d29", 1510, 14],
  [9, 48, 28, "#56896a", 1220, 4],
  [7, 39, 12, "#534845", 710, 4],
  [24, 26, 17, "#0b3b2e", 2090, 4],
  [26, 32, 36, "#70322a", 960, 4],
  [8, 19, 26, "#236e83", 1270, 15],
  [30, 22, 33, "#b04e2d", 640, 4],
  [10, 46, 21, "#829638", 1570, 6],
];
export const baseIndex = (i) =>
  [14].includes(i) ? 1 : [6, 8, 9, 16].includes(i) ? 2 : 0;
const clamp = (a, b, c) => Math.max(b, Math.min(c, a));
export function layoutV2(g, rnd) {
  const i = g.mapId;
  let [amp, freq, temp, tint, trees, width] = climates[i];
  Object.assign(g, {
    spec: editions[i],
    amp,
    freq,
    temp,
    tint,
    flood: 0,
    tunnels: [],
    waterH: 0,
  });
  g.arena = { ...g.arena, ...g.spec, trees };
  g.rivers = g.rivers.slice(
    0,
    [0, 10, 15].includes(i) ? 4 : [1, 3, 5, 7, 12].includes(i) ? 1 : 2,
  );
  g.rivers.forEach((r) => (r.width = width));
  g.bridges = g.bridges.filter((b) => g.rivers.includes(b.r));
  if (i !== 14) g.zones = g.zones.filter((z) => z.type !== "Lava");
  g.swarms = g.swarms.slice(0, i === 0 ? 6 : i === 2 ? 10 : 3);
  g.lake =
    i === 0
      ? { x: 46, z: -80, r: 29 }
      : i === 1
        ? { x: 0, z: 0, r: 62 }
        : i === 6
          ? { x: -55, z: 63, r: 32 }
          : null;
  g.caves = [];
  // Shared world coordinates, paired mouths facing opposite directions.
  for (
    let j = 0;
    j < 320 && g.tunnels.length < (i === 9 ? 8 : i === 3 ? 5 : 4);
    j++
  ) {
    let x = rnd(-173, 173),
      z = rnd(-164, 164),
      r = Math.hypot(x, z);
    if (
      r < (i === 1 ? 98 : 69) ||
      r > 201 ||
      g.tunnels.some((c) => Math.abs(c.x - x) < 24 && Math.abs(c.z - z) < 65)
    )
      continue;
    if (
      [-23, -10, 0, 10, 23].some(
        (h) =>
          g.river({ x, z: z + h }, 8) ||
          lakeDepth(g, x, z + h) > 0 ||
          g.zones.some((q) => Math.hypot(q.x - x, q.z - z - h) < q.r + 8),
      )
    )
      continue;
    let c = { x, z, id: g.tunnels.length * 2, length: 22 };
    g.tunnels.push(c);
    for (let sign of [1, -1])
      g.caves.push({
        x,
        z: z + sign * c.length,
        id: g.caves.length,
        tunnel: c,
        sign,
        r: 3,
      });
  }
  g.structures = [];
  if ([2, 3, 5, 11, 12, 17].includes(i)) {
    for (let j = 0; j < (i === 2 ? 17 : 10); j++) {
      let a = j * 2.4,
        r = i === 3 ? 53 : 65 + 9 * (j % 10),
        x = Math.cos(a) * r,
        z = Math.sin(a) * r;
      if (
        g.river({ x, z }, 9) ||
        g.tunnels.some((c) => Math.abs(c.x - x) < 17 && Math.abs(c.z - z) < 32)
      )
        continue;
      g.structures.push({ x, z, size: i === 2 ? 6 : 5 });
    }
  }
  bake(g);
}
export function spokeDistance(x, z) {
  const angle = Math.atan2(x, z);
  return (
    Math.abs(
      Math.sin(angle - (Math.round((angle * 6) / Math.PI) * Math.PI) / 6),
    ) * Math.hypot(x, z)
  );
}
export function lakeDepth(g, x, z) {
  if (!g.lake) return 0;
  let d = Math.hypot(x - g.lake.x, z - g.lake.z);
  if (g.mapId === 1) {
    if (d < 30 || d > 62 || spokeDistance(x, z) < 1.86) return 0;
    if (
      g.starts?.some(
        (p) =>
          Math.abs(p.x - x) < 1 && (p.x - x) ** 2 + (p.z - z) ** 2 < 0.92 ** 2,
      )
    )
      return 0;
    return clamp(Math.min(d - 30, 62 - d) * 0.47, 0, 4);
  }
  return g.mapId === 6 ? 0 : clamp((g.lake.r - d) * 0.34, 0, 3.3);
}
export function floods(g, p) {
  if (!g.flood) return false;
  if (g.surge !== "wave" || g.waveSector == null) return true;
  let a = (Math.atan2(p.x, -p.z) + Math.PI * 2) % (2 * Math.PI);
  return Math.floor((a * 6) / Math.PI) === g.waveSector;
}
export function onBridge(g, p, margin = 0) {
  for (const b of g.bridges) {
    const x = p.x - b.x,
      z = p.z - b.z;
    if (Math.abs(x) > 24 + margin || Math.abs(z) > 24 + margin) continue;
    if (
      Math.abs(x * g.cos + z * g.sin) < b.r.width + 3.95 + margin &&
      Math.abs(z * g.cos - x * g.sin) < 3.04 + margin
    )
      return true;
  }
  return false;
}
export function water(g, p) {
  if (p.cave)
    return Math.abs(p.x - p.cave.x) > 1.72 && Math.abs(p.z - p.cave.z + 6) < 1.6
      ? 0.57
      : 0;
  let d = lakeDepth(g, p.x, p.z),
    u = p.x * g.cos + p.z * g.sin,
    v = p.z * g.cos - p.x * g.sin;
  for (let r of g.rivers) {
    let gap = r.width - Math.abs(g.channel(r, v) - u);
    if (gap > 0) d = Math.max(d, Math.min(2.7, gap * 0.5));
  }
  if (d && onBridge(g, p)) d = 0;
  if (floods(g, p)) d = Math.max(d, g.flood - alt(g, p.x, p.z));
  return d;
}
const smooth = (a, b, v) => {
  let t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
function bake(g) {
  // Rounded watersheds with broken spurs. Sink valley floors into the mesh
  // instead of multiplying the entire height by sharp rectangular cutouts.
  const side = 251,
    heights = (g.heights = new Float32Array(side ** 2));
  const seed = g.rotation * 5.91,
    rugged = [4, 7, 8, 9, 14, 16].includes(g.mapId);
  const urban = [3, 5, 12].includes(g.mapId);
  const peaks = Array.from({ length: rugged ? 15 : 10 }, (_, i) => {
    const a = seed + i * 2.4,
      r = 98 + 83 * (0.5 + 0.5 * Math.sin(12.83 * i + seed));
    return [
      r * Math.sin(a),
      r * Math.cos(a),
      Math.sin(a + 0.64),
      Math.cos(a + 0.64),
      17 + 7 * Math.sin(i * 7.31 + seed),
      35 + 15 * Math.cos(i * 5.5),
      0.52 + 0.36 * Math.cos(i * 4.5 + seed),
    ];
  });
  for (let j = 0; j < side; j++)
    for (let k = 0; k < side; k++) {
      let x = 2 * k - 250,
        z = 2 * j - 250,
        d = Math.hypot(x, z),
        u = x * g.cos + z * g.sin,
        v = z * g.cos - x * g.sin;
      let a =
          u +
          5 * Math.sin(v * 0.069 + seed) +
          2.8 * Math.cos(u * 0.137 + v * 0.034),
        b = v + 6 * Math.cos(u * 0.048 - seed) + 1.8 * Math.sin(v * 0.18);
      let ridge = 0;
      for (const [px, pz, sn, cs, w, l, height] of peaks) {
        let dx = a - px,
          dz = b - pz;
        if (Math.abs(dx) > 110 || Math.abs(dz) > 110) continue;
        let f = (dx * cs - dz * sn) / w,
          h = (dx * sn + dz * cs) / l;
        ridge += Math.exp(-f * f - h * h) * height;
      }
      let rolling =
        0.2 * Math.sin(a / g.freq + seed) * Math.cos(b * 0.036) +
        0.068 * Math.sin(a * 0.093 + b * 0.038) +
        0.028 * Math.sin(b * 0.18 - a * 0.126);
      let h = g.amp * (rolling + ridge * (rugged ? 1.27 : 1.06));
      if (g.mapId === 2)
        h += 30 * Math.exp(-((x + 14) ** 2 / 3500 + (z + 143) ** 2 / 1600));
      if (urban) h *= 0.38;
      if (g.mapId === 3) h += 10 * smooth(44, 65, d);
      if (g.mapId === 16)
        h = 5 * smooth(1, 7, h) + 11 * smooth(7, 18, h) + 0.24 * h;
      let bank = 100;
      if (g.lake) bank = Math.hypot(x - g.lake.x, z - g.lake.z) - g.lake.r;
      for (let r of g.rivers)
        bank = Math.min(bank, Math.abs(u - g.channel(r, v)) - r.width);
      h =
        h * smooth(0, 26, bank) +
        0.74 * smooth(0, 5, bank) * (1 - smooth(6, 19, bank));
      h *=
        smooth(g.mapId === 3 ? 49 : 32, g.mapId === 3 ? 72 : 66, d) *
        (1 - smooth(209, 244, d));
      for (let t of g.tunnels) {
        let dx = x - t.x,
          dz = z - t.z;
        if (Math.abs(dx) > 40 || Math.abs(dz) > 52) continue;
        const radius = Math.hypot(dx / 19, dz / 31);
        const spine = (dx + 1.7 * Math.sin(0.23 * dz + seed)) / 11;
        let cap =
          (10 +
            1.5 * Math.sin(0.36 * dz) +
            0.8 * Math.cos(dx * 0.62 + dz * 0.22)) *
          Math.exp(-spine * spine) *
          (1 - smooth(6, 20, Math.abs(dz)));
        h = h * smooth(0.72, 1.7, radius) + cap;
        h *= smooth(5, 18, Math.hypot(dx, Math.abs(dz) - 22));
      }
      heights[j * side + k] = h;
    }
  // Limit the grade facing the camera so the projection never folds over.
  // Horizontal rock faces can still require scrambling.
  for (let pass = 0; pass < 2; pass++) {
    for (let z = 1; z < side; z++)
      for (let x = 0; x < side; x++) {
        let i = z * side + x;
        heights[i] = Math.min(heights[i], heights[i - side] + 1.31);
      }
    for (let z = side - 2; z >= 0; z--)
      for (let x = 0; x < side; x++) {
        let i = z * side + x;
        heights[i] = Math.min(heights[i], heights[i + side] + 1.94);
      }
    for (let x = 1; x < side; x++)
      for (let z = 0; z < side; z++) {
        let i = z * side + x;
        heights[i] = Math.min(heights[i], heights[i - 1] + 2.67);
      }
    for (let x = side - 2; x >= 0; x--)
      for (let z = 0; z < side; z++) {
        let i = z * side + x;
        heights[i] = Math.min(heights[i], heights[i + 1] + 2.67);
      }
  }
}
export function alt(g, x, z) {
  if (!g.heights) return 0;
  x = clamp((x + 250) * 0.5, 0, 249.999);
  z = clamp((z + 250) * 0.5, 0, 249.999);
  let i = (x | 0) + (z | 0) * 251,
    h = g.heights,
    a = x % 1,
    b = z % 1;
  return a + b < 1
    ? h[i] * (1 - a - b) + a * h[i + 1] + b * h[i + 251]
    : h[i + 252] * (a + b - 1) + (1 - a) * h[i + 251] + (1 - b) * h[i + 1];
}
export function underground(c, z, x = Infinity) {
  const d = z - c.z;
  return (
    -6.1 * (1 - smooth(7, 22, Math.abs(d))) -
    1.25 *
      smooth(1.5, 2.78, Math.abs(x - c.x)) *
      (1 - smooth(1.6, 6, Math.abs(d + 6)))
  );
}
export function widthAt(c, z) {
  const d = z - c.z;
  return (
    3.25 +
    (1 - smooth(14, 22, Math.abs(d))) *
      (2.1 + 1.05 * Math.cos(d * 0.36 + c.id) + 0.55 * Math.sin(d * 0.61))
  );
}
function floorHeight(g, p) {
  const d = Math.hypot(p.x, p.z);
  if (g.mapId === 1 && d > 29.8 && d < 62.5 && spokeDistance(p.x, p.z) < 1.86)
    return 0.092;
  if (
    (g.mapId === 1 ? d > 41 && d < 55 : Math.abs(d - 24) < 1.2) &&
    g.starts.some(
      (o) =>
        Math.abs(o.x - p.x) < 1.1 && (o.x - p.x) ** 2 + (o.z - p.z) ** 2 < 1.04,
    )
  )
    return 0.083;
  if (g.mapId === 2 && d < 6.65) return 0.145;
  return 0;
}
export function elevation(g, p) {
  return p.cave
    ? underground(p.cave, p.z, p.x)
    : Math.max(
        alt(g, p.x, p.z) + (onBridge(g, p) ? 0.124 : floorHeight(g, p)),
        floods(g, p) ? g.flood : -100,
      );
}
export function liquid(g, p, dt) {
  const profile = rules.water.profiles[p.profile],
    depth = water(g, p);
  if (!depth && (!p.lastShore || g.time > p.bankTime)) {
    p.lastShore = { x: p.x, z: p.z };
    p.bankTime = g.time + 0.5;
  }
  p.depth = depth;
  p.swim =
    depth >
      1.78 * (rules.water.swim_depth_ratio_of_height - (p.swim ? 0.08 : 0)) &&
    p.jump <= 0;
  p.wade = depth > 0.15 && !p.swim;
  p.struggle = p.swim && p.profile === "none";
  p.dive = p.swim && profile.dive_enabled && p.diveKey && p.oxygen > 1;
  p.oxygen = clamp(
    p.oxygen +
      dt * (p.dive ? (p.d === 3 ? -4 : -8) : p.struggle && p.en < 5 ? -15 : 20),
    0,
    100,
  );
  const source =
    depth > 0 && ![1, 8].includes(g.mapId) && g.climate !== "drought";
  const unsafe =
    source &&
    (g.mapId === 2 ||
      p.land === "Pântano" ||
      (!p.cave &&
        g.lake &&
        Math.hypot(p.x - g.lake.x, p.z - g.lake.z) < g.lake.r));
  p.raw =
    !!unsafe &&
    !(g.mapId !== 2 && find(p, "torch") && find(p, "canteen") && !p.swim);
  p.fresh = source && !p.raw;
  if (p.fresh && find(p, "canteen")?.fill === 0) {
    find(p, "canteen").fill = 1;
    p.bag[4] = 1;
    p.mass += 1;
  }
  p.drain =
    profile.stamina_drain_per_s *
    (1 + p.mass / 13) *
    (p.d === 11 && p.struggle ? 1.22 : 1);
  p.waterSpeed = profile.speed_m_s * (p.d === 3 ? 1.18 : 1);
}
export function traverse(g, p, x, z, dt) {
  let c = p.cave;
  if (!c && g.mapId === 3) {
    const radius = Math.hypot(p.x, p.z),
      a = Math.atan2(p.x, p.z);
    const side = Math.sin(a - (Math.round((a * 4) / Math.PI) * Math.PI) / 4);
    if (radius > 34.95 && radius < 41.58 && Math.abs(side) * radius > 2.6) {
      const r = Math.hypot(x, z) < 38.3 ? 34.95 : 41.58;
      // Slide around the stands toward an aisle, never cross the high row.
      if (Math.hypot(x, z) > 34.96 && Math.hypot(x, z) < 41.57) {
        const clip =
          (Math.round((a * 4) / Math.PI) * Math.PI) / 4 +
          Math.sign(side) * Math.asin(2.59 / radius);
        p.x = Math.sin(clip) * radius;
        p.z = Math.cos(clip) * radius;
      } else {
        p.x *= r / radius;
        p.z *= r / radius;
      }
    }
  }
  if (c) {
    let w = widthAt(c, p.z) - 0.46;
    p.x = clamp(p.x, c.x - w, c.x + w);
    if (Math.abs(p.z - c.z) > 22) {
      p.cave = undefined;
      p.restUntil = g.time + 55;
    }
  } else {
    for (let m of g.caves) {
      // Rounded buttresses leave a clear, walkable opening between the rocks.
      if (Math.abs(p.z - m.z) < 5 && Math.abs(p.x - m.x) < 8) {
        for (const side of [-1, 1]) {
          const dx = p.x - m.x - side * 4.42,
            dz = p.z - m.z + 1.1 * m.sign;
          const length = Math.hypot(dx, dz);
          if (length < 1.7 && length > 0) {
            p.x += dx * (1.7 / length - 1);
            p.z += dz * (1.7 / length - 1);
          }
        }
      }
      if (
        Math.abs(p.x - m.x) > 2.79 ||
        Math.abs(p.z - m.z) > 0.96 ||
        p.jump ||
        p.tree
      )
        continue;
      if (m.sign * (z - m.z) >= 0 && m.sign * (p.z - m.z) < 0) {
        p.entered = g.time;
        p.cave = m.tunnel;
        p.direction = -m.sign;
        p.shelter = g.time + 12;
        break;
      }
    }
  }
  if (!p.cave && !c) {
    let rise = alt(g, p.x, p.z) - alt(g, x, z),
      slope = Math.atan2(rise, Math.hypot(p.x - x, p.z - z) + 0.0001) * 57.3;
    p.scramble = slope > rules.mountains.walk_max_slope_deg;
    let marked =
      g.tunnels.some((q) => Math.abs(q.x - x) < 15 && Math.abs(q.z - z) < 24) ||
      g.mapId === 9 ||
      Math.sin(x * 0.05) > 0;
    if (p.scramble && ((slope > 55 && !marked) || p.en < 2)) {
      p.x = x;
      p.z = z;
      p.vx = p.vz = 0;
      p.scramble = false;
    } else if (p.scramble) {
      let k = (0.24 + 0.38 * p.apt.climb_skill) * (find(p, "rope") ? 1.23 : 1);
      p.x = x + (p.x - x) * k;
      p.z = z + (p.z - z) * k;
      p.en = Math.max(0, p.en - 8 * dt);
    } else if (slope < -54 && p.running && p.jump <= 0 && !(p.fall > g.time)) {
      p.fall = g.time + 2;
      p.stagger = 0.4;
      g.damage(p, 7, null, "Queda");
    }
  } else p.scramble = false;
  p.alt = elevation(g, p);
}
export function navigate(g, p) {
  if (p.cave) {
    p.fight = g.nearest(
      p,
      g.players,
      10,
      (q) => q.cave === p.cave && q.alive && q !== p.ally,
    );
    if (p.fight) p.goal = p.fight;
    else if (
      g.time - p.entered < 12 &&
      p.hp < 50 &&
      Math.abs(p.z - p.cave.z) < 2
    )
      p.goal = p;
    else p.goal = { x: p.cave.x, z: p.cave.z + 24 * p.direction };
    p.run = false;
    return true;
  }
  if (
    g.mapId === 1 &&
    Math.hypot(p.x, p.z) < 64 &&
    Math.hypot(p.x, p.z) > 25 &&
    p.profile !== "expert"
  ) {
    let a = (Math.round((Math.atan2(p.x, p.z) * 6) / Math.PI) * Math.PI) / 6;
    let d = Math.hypot(p.x, p.z);
    let r =
      Math.abs(Math.sin(Math.atan2(p.x, p.z) - a)) * d > 1.15
        ? d
        : g.progress > 0.76 || (g.time < 38 && p.d < 2)
          ? 22
          : 68;
    p.goal = { x: Math.sin(a) * r, z: Math.cos(a) * r };
    p.fight = null;
    return true;
  }
  if (p.depth > 0.46 && p.profile === "none") {
    if (
      p.lastShore &&
      Math.hypot(p.x - p.lastShore.x, p.z - p.lastShore.z) < 10 &&
      !water(g, p.lastShore)
    ) {
      p.goal = p.lastShore;
      p.fight = null;
      p.roam = null;
      return true;
    }
    let a = 0,
      total = Infinity;
    for (let i = 0; i < 12; i++) {
      let u = (i * Math.PI) / 6,
        dx = Math.cos(u),
        dz = Math.sin(u),
        sum = 0;
      for (let j of [2, 6, 12, 23])
        sum += water(g, { x: p.x + j * dx, z: p.z + j * dz });
      if (sum < total) {
        total = sum;
        a = u;
      }
    }
    p.goal = { x: p.x + 10 * Math.cos(a), z: p.z + 10 * Math.sin(a) };
    p.fight = null;
    return true;
  }
  if (p.hp < 55 && !(g.time < p.restUntil)) {
    let m = g.nearest(p, g.caves, 30);
    if (m) {
      p.goal = {
        x: m.x,
        z:
          m.z +
          m.sign *
            (Math.abs(p.x - m.x) > 2 || m.sign * (p.z - m.z) < -1 ? 2 : -2),
      };
      p.fight = null;
      return true;
    }
  }
  return false;
}
