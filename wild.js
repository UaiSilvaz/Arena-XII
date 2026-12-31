import { onBridge } from "./land.js";
import { R, TAU, dist, rnd, pick, origin } from "./game.js";
export const arenas = [
  {
    name: "Delta das Marés",
    tag: "Quatro rios • Ilhas e correntezas",
    bio: "Vale do Rio",
    paths: 5,
    trees: 1550,
    caves: 6,
    swarms: 8,
  },
  {
    name: "Caldeira Vermelha",
    tag: "Anéis de lava • Cinzas e erupções",
    bio: "Bosque Rubro",
    paths: 8,
    trees: 1260,
    caves: 8,
    swarms: 14,
  },
  {
    name: "Garganta da Névoa",
    tag: "Desfiladeiros • Túneis e neblina",
    bio: "Mata Nebulosa",
    paths: 3,
    trees: 1750,
    caves: 12,
    swarms: 10,
  },
];
export function layout(g, index) {
  const a = arenas[index];
  g.arena = a;
  g.index = index;
  g.biome = a.bio;
  g.bushes = [];
  g.caves = [];
  g.swarms = [];
  let lanes = [[-164, -73, 78, 163], [-132], [109]][index];
  g.rivers = lanes.map((n) => ({
    sign: Math.sign(n),
    offset: Math.abs(n) + rnd(-4, 4),
    phase: rnd(0, TAU),
    width: index === 0 ? rnd(9, 13) : index === 1 ? 4 : 7,
  }));
  for (let r of g.rivers) {
    let n = index === 0 && Math.abs(r.offset) > 135 ? 2 : 3;
    for (let i = 0; i < n; i++) {
      let t = (i - (n - 1) * 0.5) * 107 + rnd(-30, 30);
      g.bridges.push({ ...g.world(g.channel(r, t), t), r, t });
    }
  }
  // Passes through two broken belts of volcanic vents.
  if (index === 1)
    for (let ring of [77, 156]) {
      let n = ring === 77 ? 34 : 65,
        phase = rnd(0, TAU);
      for (let j = 0; j < n; j++) {
        if (j % 8 < 2) continue;
        let a = (TAU * j) / n + phase,
          rad = ring + Math.sin(5 * a) * 8;
        let p = g.world(Math.sin(a) * rad, Math.cos(a) * rad);
        if (!g.river(p, 12))
          g.zones.push({ ...p, type: "Lava", r: rnd(7, 11) });
      }
    }
  for (let i = 0; i < 32; i++) {
    let p = spot(49, 221),
      r = rnd(7, 14);
    if (
      g.river(p, r * 1.55) ||
      dist(p, g.end) < r + 17 ||
      g.zones.some((q) => dist(p, q) < r + q.r + 6)
    )
      continue;
    g.zones.push({
      ...p,
      r,
      type: index === 1 ? "Lava" : i % 3 === 0 ? "Espinhos" : "Pântano",
    });
  }
  for (let i = 0; i < 400 && g.caves.length < a.caves; i++) {
    let p = spot(45, 196);
    if (
      g.river(p, 11) ||
      g.zones.some((z) => dist(p, z) < z.r + 9) ||
      g.caves.some((q) => dist(p, q) < 43)
    )
      continue;
    g.caves.push({ ...p, r: 4.2, id: g.caves.length });
  }
  if (g.caves.length % 2) g.caves.pop();
  for (let i = 0; i < 230; i++) {
    let p = spot(30, 224);
    if (!g.river(p, 4) && !g.zones.some((z) => dist(p, z) < z.r + 4))
      g.bushes.push({ ...p, r: rnd(1.65, 2.65) });
  }
  for (let i = 0; i < a.swarms; i++) {
    let p = spot(38, 191);
    g.swarms.push({ ...p, home: p, phase: rnd(0, TAU), r: 3.4 });
  }
}
function spot(min, max) {
  const a = rnd(0, TAU),
    r = rnd(min, max);
  return { x: r * Math.sin(a), z: r * Math.cos(a) };
}
export function features(g) {
  function add(o) {
    if (
      (g.mapId === 1 && dist(origin, o) < 66) ||
      (g.mapId === 3 && dist(origin, o) < 49) ||
      onBridge(g, o, o.r + 1) ||
      g.caves.some((q) => dist(q, o) < 7.5) ||
      g.river(o, 2) ||
      g.block(o, o.r + 0.05)
    )
      return;
    g.objects.push(o);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        let k = g.cell(o) + i + 128 * j;
        if (!g.grid.has(k)) g.grid.set(k, []);
        g.grid.get(k).push(o);
      }
  }
  if (g.index === 2) {
    for (let lane of [-146, -63, 0, 64, 155]) {
      let phase = rnd(0, 6);
      for (let j = -205; j <= 205; j += 4.75) {
        let p = g.world(lane + Math.sin(j / 28 + phase) * 16, j);
        if (
          dist(p, origin) < 38 ||
          dist(p, origin) > 231 ||
          Math.cos(j / 11 + phase) > 0.65
        )
          continue;
        add({ ...p, r: 2.3, type: "rock" });
      }
    }
  }
  for (let b of g.structures)
    for (let j = -5; j <= 5; j += 2) {
      for (let d of [-1, 1]) {
        add({
          x: b.x + d * b.size,
          z: b.z + j,
          type: g.mapId === 2 ? "pine" : "wall",
          r: 0.92,
        });
        if (Math.abs(j) > 1)
          add({
            x: b.x + j,
            z: b.z + d * b.size,
            type: g.mapId === 2 ? "pine" : "wall",
            r: 0.92,
          });
      }
    }
  if (g.mapId === 1) {
    for (let j = 0; j < 195; j++) {
      const a = (TAU * j) / 195,
        r = 69 + 9 * Math.sin(43 * j) ** 2;
      if (Math.abs(Math.sin(6 * a)) * r > 21)
        add({ x: r * Math.sin(a), z: r * Math.cos(a), type: "pine", r: 0.89 });
    }
    return;
  }
  if (g.mapId === 3) return;
  for (let i = 0; i < 12; i++) {
    let a = (i * TAU) / 12 + 0.13;
    add({ x: Math.sin(a) * 33, z: Math.cos(a) * 33, r: 0.9, type: "pine" });
  }
  // Distribute a few accessible landmarks around the starting area.
  for (let i = 0; i < 6; i++) {
    let a = (i * TAU) / 6;
    const at = (r) => ({ x: r * Math.sin(a), z: r * Math.cos(a) });
    add({ ...at(38), r: 1.54, type: "rock" });
    g.bushes.push({ ...at(31), r: 1.9 });
  }
}
export const actions = {
  canSee(p, q) {
    if ((q.cave?.id ?? -1) !== (p.cave?.id ?? -1)) return false;
    if (p.cave) return true;
    if (q.drone || q === p || p.ally === q) return true;
    let d = dist(p, q);
    if (d < 1.6) return true;
    if ((q.cave && p.cave !== q.cave) || (p.cave && p.cave !== q.cave))
      return false;
    if (q.hidden && d > 3) return false;
    if (this.index === 2 && d > 20 && this.r > 30) return false;
    if (
      d >
      (p.scope || p.sight > this.time
        ? 65
        : this.dark && !p.lamp
          ? 13
          : ["fog", "whiteout", "dust"].includes(this.climate)
            ? 16
            : 35)
    )
      return false;
    if ((p.lift || 0) > 2) return true;
    // Sample the segment against the same spatial grid used for collisions.
    const count = Math.ceil(d / 1.15);
    for (let i = 1; i < count; i++) {
      let t = i / count,
        x = p.x + (q.x - p.x) * t,
        z = p.z + (q.z - p.z) * t;
      const cell = this.grid.get(Math.floor(x / 8) + 128 * Math.floor(z / 8));
      if (
        cell?.some(
          (o) =>
            o.type !== "pine" && (o.x - x) ** 2 + (o.z - z) ** 2 < o.r * o.r,
        )
      )
        return false;
    }
    return true;
  },
  jump(p) {
    if (
      p.jump > 0 ||
      p.swim ||
      p.root > 0 ||
      p.en < 18 ||
      p.jumpLock > 0 ||
      p.tree
    )
      return;
    p.jump = 0.72;
    p.jumpLock = 1;
    p.en -= 18;
    p.crouch = false;
  },
  // A sustained push into the trunk grabs it. Glancing blows slide past.
  grip(p, dx, dz, dt) {
    const mag = Math.hypot(dx, dz);
    if (p.tree) {
      const x = p.tree.x - p.x,
        z = p.tree.z - p.z;
      if (mag && x * dx + z * dz < 0.18 * mag * Math.hypot(x, z)) this.climb(p);
      return;
    }
    if (
      !mag ||
      p.crouch ||
      p.dash > 0 ||
      p.jump > 0 ||
      p.cave ||
      p.swim ||
      p.root > 0 ||
      p.stagger > 0 ||
      p.lift > 0 ||
      p.en < 20 ||
      p.releaseUntil > this.time
    ) {
      p.grasp = 0;
      return;
    }
    const tree = this.grid.get(this.cell(p))?.find((o) => {
      if (o.type !== "pine") return false;
      const x = o.x - p.x,
        z = o.z - p.z,
        d = Math.hypot(x, z);
      return d < o.r + 0.57 && dx * x + dz * z > 0.87 * d * mag;
    });
    p.grasp = tree ? (tree === p.gripTarget ? p.grasp : 0) + dt : 0;
    p.gripTarget = tree;
    if (p.grasp >= 0.14) this.climb(p, tree);
  },
  climb(p, contact) {
    if (p.cave) return;
    if (p.tree) {
      p.releaseUntil = this.time + 0.68;
      p.tree = null;
      return;
    }
    const tree =
      contact ||
      this.nearest(
        p,
        this.grid.get(this.cell(p)) || [],
        2.8,
        (o) => o.type === "pine",
      );
    if (!tree || p.en < 20 || p.swim || p.jump > 0 || p.root > 0) {
      if (p === (this.local || this.human))
        this.notify("Aproxime-se de uma árvore com 20 de fôlego");
      return;
    }
    p.tree = tree;
    p.grasp = 0;
    p.en -= p.d === 10 ? 8 : 15;
    p.crouch = false;
    p.vx = p.vz = 0;
    if (contact) return;
    let a = Math.atan2(p.x - tree.x, p.z - tree.z);
    p.x = tree.x + Math.sin(a) * (tree.r + 0.45);
    p.z = tree.z + Math.cos(a) * (tree.r + 0.45);
  },
  gate(p) {
    return "";
  },
  flutter(dt) {
    for (let b of this.swarms) {
      let a = this.time * 0.24 + b.phase;
      let prey = this.nearest(
        b,
        this.players,
        12,
        (p) => p.alive && !p.cave && !p.swim && !p.hidden && this.time > 18,
      );
      let x = prey ? prey.x : b.home.x + Math.sin(a) * 14,
        z = prey ? prey.z : b.home.z + Math.cos(a * 1.3) * 11;
      let l = Math.max(1, Math.hypot(x - b.x, z - b.z));
      b.x += ((x - b.x) * dt * 3.45) / l;
      b.z += ((z - b.z) * dt * 3.45) / l;
    }
  },
  wild(p, dt) {
    p.bush =
      !p.cave &&
      this.bushes.find((b) => Math.abs(b.x - p.x) < 3 && dist(b, p) < b.r);

    p.jump = Math.max(0, p.jump - dt);
    p.jumpLock -= dt;
    p.tunnelCD -= dt;
    if (p.tree && p.en <= 0) p.tree = null;
    p.lift = Math.min(
      3.55,
      Math.max(
        0,
        p.lift +
          dt *
            (p.tree
              ? 3.03 + 0.98 * p.apt.climb_skill + (p.d === 10 ? 0.92 : 0)
              : -5.75),
      ),
    );
    p.height =
      p.lift +
      (p.jump > 0 ? (1.68 * 4 * p.jump * (0.72 - p.jump)) / (0.72 * 0.72) : 0);
    p.hidden = !!(
      (p.cave || (p.crouch && p.bush) || p.lift > 2) &&
      p.cd <= 0 &&
      p.reveal <= 0
    );
    p.reveal -= dt;
    if (p.swim) p.burn = 0;
    if (
      !p.swim &&
      !p.cave &&
      this.time > 18 &&
      this.swarms.some((b) => Math.abs(p.x - b.x) < 4 && dist(b, p) < b.r)
    ) {
      if (!p.burn && p === (this.local || this.human))
        this.notify("Borboletas de fogo! Entre na água.");
      p.burn = 4.5;
    }
    if (p.burn > 0) {
      p.burn = Math.max(0, p.burn - dt);
      this.damage(p, dt * 3.4, null, "Borboletas de fogo");
    }
    if (p.swim && p.en < 1) this.damage(p, dt * 6, null, "Afogamento");
    if (p.bleed > 0) {
      p.bleed = Math.max(0, p.bleed - dt);
      this.damage(p, dt * 0.91, p.wound, "Hemorragia");
    }
    if (
      (p === this.human || p === this.remote) &&
      p.cave &&
      this.time > (p.shelter || 0) &&
      p.food > 40 &&
      p.water > 40
    )
      p.hp = Math.min(100, p.hp + dt * 0.5);
  },
};
