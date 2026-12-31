import { broadcast, expedition } from "./survival.js";
import events from "./arena_xii_presets_v2/events.json" with { type: "json" };
import rules from "./arena_xii_presets_v2/match_rules.json" with { type: "json" };
import systems from "./arena_xii_presets_v2/mechanics.json" with { type: "json" };
import districts from "./arena_xii_presets_v2/districts.json" with { type: "json" };
import outfits from "./arena_xii_presets_v2/outfits.json" with { type: "json" };
import { clock, water } from "./land.js";
import { find, spawn } from "./inventory.js";
export const names = districts.districts.map((d) => d.name);
export const palette = outfits.outfits;
export const countdown = rules.start.platform_countdown_s;
export const countFor = (special) =>
  special ? rules.editions.special_48.total : rules.editions.standard.total;
export const eventNames = Object.fromEntries(
  events.events.map(({ id }, i) => [
    id,
    [
      "Serpentes",
      "Apagão",
      "Comida contaminada",
      "Pólen tóxico",
      "Feras",
      "Tremor",
      "Enchente",
      "Poeira",
      "Desabamento",
      "Incêndio",
      "Seca",
      "Teleguiadas",
      "Relógio",
      "Rotação da ilha",
      "Frente fria",
      "Nevasca",
      "Calor",
      "Maré",
      "Neblina",
      "Vapor",
      "Tempestade",
      "Cinzas",
      "Raios",
      "Chuva vermelha",
      "Névoa tóxica",
      "Primatas",
      "Onda",
      "Gaios",
    ][i],
  ]),
);
export const scarcityProfiles = systems.systems.loot.scarcity_profiles;
export function configure(g, opt, rnd) {
  const scarcity = scarcityProfiles.includes(opt.scarcity)
    ? opt.scarcity
    : "normal";
  g.supplyFactor = { low: 1.3, normal: 1, high: 0.6 }[scarcity] ?? 1;
  g.friendlyFire =
    systems.systems.combat.friendly_fire === "configurable" &&
    opt.friendlyFire === true;
  g.historyMode = !!opt.history;
  g.shrink =
    !opt.history && (opt.shrink ?? events.director.fixed_shrink_default);
  g.hour = -1;
  g.phase = 0;
  g.creatures = [];
  g.warnings = [];
  g.climate = "";
  g.nextGift = 70;
  g.tracks = [];
  g.memorial = [];
  g.record = [];
  g.nextRecord = 0;
  g.lastNight = 0;
  for (let p of g.players) {
    Object.assign(p, {
      outfit: palette[p.d * 2 + (p.id % 2)],
      apt: districts.districts[p.d],
      profile: districts.districts[p.d].swim_default,
      gear: [],
      mass: 0,
      revision: 0,
      arrowCount: 0,
      reach: 2.15,
      experience: {},
      oxygen: 100,
      alt: 0,
      temperature: 36.6,
      fatigue: 0,
      trust: 0,
      memory: [],
      renown: (p.rating || 5) + (p.d === 0 ? 3 : 0),
      fear: rnd(0, 0.5),
      wet: 0,
    });
  }
}
export function finalState(g) {
  if (
    g.historyMode &&
    g.spec.edition === 75 &&
    (g.progress >= 0.84 || g.live <= 3)
  )
    return "interrupted";
  if (g.historyMode && g.spec.edition === 74 && g.live === 2) return "pair";
  return g.live === 0 ? "draw" : g.live === 1 ? "single" : "";
}
export function signal(g, id, p, hour) {
  if (!eventNames[id] || !p) return;
  g.warnings.push({ id, x: p.x, z: p.z, hour, at: g.time + 3 });
  g.notify(
    eventNames[id] +
      (hour != null ? " • setor " + (hour || 12) : "") +
      " em 3 s",
    { warning: true },
  );
}
const zone = {
  fire: 0,
  pollen: 1,
  toxic_fog: 1,
  quake: 5,
  storm: 2,
  steam: 1,
  lightning: 2,
  collapse: 5,
};
const beasts = ["mutts", "snake_mutts", "monkey_mutts", "tracker_jackers"];
function trigger(g, e, rnd) {
  const id = e.id;
  if (id === "clock_cycle") {
    g.hour = -1;
    if (g.mapId !== 1) signal(g, "lightning", e);
    return;
  }
  if (id === "center_rotation") {
    for (let p of g.players)
      if (p.alive && Math.hypot(p.x, p.z) < 26) {
        let a = Math.PI / 6,
          x = p.x;
        p.x = x * Math.cos(a) - p.z * Math.sin(a);
        p.z = x * Math.sin(a) + p.z * Math.cos(a);
        p.angle -= a;
      }
    g.turn = (g.turn || 0) + Math.PI / 6;
    return;
  }
  if (id === "collapse") {
    let o = { x: e.x + 3, z: e.z, type: "rock", r: 2.2 };
    if (
      !g.caves.some((c) => Math.hypot(c.x - o.x, c.z - o.z) < 7) &&
      !g.block(o, o.r)
    ) {
      g.objects.push(o);
      (g.rubble ??= []).push(o);
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++) {
          let k = g.cell(o) + i + 128 * j;
          if (!g.grid.has(k)) g.grid.set(k, []);
          g.grid.get(k).push(o);
        }
    }
  }
  if (zone[id] !== undefined) {
    g.event(zone[id], e, true);
    let area = g.events.at(-1);
    if (area) {
      area.delay = 0;
      area.r = 17;
      area.sector = e.hour;
    }
  }
  if (beasts.includes(id)) {
    for (let n = 0; n < 3; n++)
      g.creatures.push({
        id,
        x: e.x + rnd(-5, 5),
        z: e.z + rnd(-5, 5),
        ttl: 48,
        cd: 1,
        sector: e.hour,
      });
    return;
  }
  if (id === "unsafe_resources")
    for (let l of g.loot) if (l.type === 5) l.unsafe = true;
  if (id === "flood" || id === "wave" || id === "tide") {
    g.surge = id;
    g.surgeAt = g.time;
    g.waveSector = e.hour;
  }
  g.climate = id;
  g.weatherUntil = g.time + 34;
}
export function sector(p) {
  return Math.floor(
    (((Math.atan2(p.x, -p.z) + Math.PI * 2 + 0.0001) % (Math.PI * 2)) * 6) /
      Math.PI,
  );
}
export const inSector = (p, h) => h == null || sector(p) === h;
export function direct(g, dt, pick, rnd) {
  let t = g.time,
    live = g.players.filter((p) => p.alive);
  if (t >= g.nextRecord) {
    g.nextRecord = t + 5;
    g.record.push([
      Math.round(t),
      ...live.map((p) => [p.id, Math.round(p.x), Math.round(p.z)]),
    ]);
  }
  if (t > g.weatherUntil) g.climate = "";
  if (g.mapId === 1) {
    let h = Math.floor(t / 300) % 12;
    if (h !== g.hour) {
      g.hour = h;
      let id =
        clock.known_sector_by_start_hour[h || 12] ||
        { 4: "jabberjays", 11: "tracker_jackers" }[h] ||
        (!g.historyMode ? pick(["jabberjays", "storm", "fog"]) : null);
      g.sectorDanger = id;
      if (id) {
        let a = ((h + 0.5) * Math.PI) / 6;
        signal(g, id, { x: Math.sin(a) * 90, z: -Math.cos(a) * 90 }, h);
      }
      if (h === 6) signal(g, "center_rotation", g.center);
    }
  } else if (t >= g.next) {
    let id = g.spec.event_ids[g.phase++ % g.spec.event_ids.length];
    signal(g, id, pick(live));
    g.next = t + rnd(36, 64);
  }
  for (let i = g.warnings.length - 1; i >= 0; i--)
    if (g.warnings[i].at <= t) trigger(g, g.warnings.splice(i, 1)[0], rnd);
  if (g.surge) {
    let phase =
      (t - g.surgeAt) /
      (g.surge === "wave" ? 14 : g.surge === "tide" ? 60 : 92);
    g.flood = Math.max(
      0,
      Math.sin(Math.min(1, phase) * Math.PI) *
        (g.surge === "flood" ? 4.2 : 2.1),
    );
    if (phase >= 1) {
      g.surge = null;
      g.flood = 0;
    }
  }
  broadcast(g, live, rnd, signal);
  for (let b of g.creatures) {
    b.ttl -= dt;
    b.cd -= dt;
    if (b.ttl <= 0) continue;
    let q = g.nearest(
      b,
      live,
      27,
      (p) => !p.cave && !p.tree && !p.hidden && inSector(p, b.sector),
    );
    if (!q) continue;
    let d = Math.hypot(q.x - b.x, q.z - b.z);
    if (d < 1.5 && b.cd <= 0) {
      g.damage(q, q.d === 9 ? 2 : 4, null, eventNames[b.id]);
      b.cd = 1.55;
      if (b.id === "tracker_jackers") q.slow = 2;
    } else if (d > 1) {
      let k = (dt * (b.id === "snake_mutts" ? 2 : 4.65)) / d;
      b.x += (q.x - b.x) * k;
      b.z += (q.z - b.z) * k;
    }
  }
  g.creatures = g.creatures.filter((b) => b.ttl > 0);
  for (let i = g.traps.length - 1; i >= 0; i--) {
    let trap = g.traps[i],
      q = g.nearest(
        trap,
        live,
        1.5,
        (p) =>
          p.alive &&
          p !== trap.p &&
          (g.friendlyFire || p !== trap.p.ally) &&
          p.cave === trap.cave,
      );
    if (q) {
      q.root = 3;
      trap.p.renown += 3;
      if (trap.electric) g.damage(q, 21, trap.p, "Descarga");
      g.traps.splice(i, 1);
    }
  }
  if (g.dark && !g.night) {
    g.memorial = g.dead.slice(0, g.dead.length - g.lastNight);
    g.lastNight = g.dead.length;
    g.projectAt = g.time;
  }
  if (!g.dark) g.night = 0;
}
export function needs(g, p, dt) {
  expedition(g, p, dt);
  let climate = g.climate;
  let ambient = p.cave
    ? 16
    : g.temp +
      (g.dark ? -9 : 0) +
      (["cold", "whiteout"].includes(climate)
        ? -17
        : climate === "heat"
          ? 15
          : 0);
  if (p.swim || p.wade || ["blood_rain", "storm"].includes(climate)) p.wet = 1;
  else p.wet = Math.max(0, p.wet - dt * 0.034);
  if (p.sleeping && (p.swim || p.moving || p.hit > 0)) p.sleeping = false;
  let shelter =
    p.cave || (p.sleeping && (find(p, "tarp") || find(p, "sleeping_bag")));
  let temp =
    36.6 + (ambient - 20) * 0.124 - p.wet * 1.2 + (p.running ? 0.68 : 0);
  if (p.d === 11 && temp < 36.6) temp = 36.6 + (temp - 36.6) * 0.54;
  p.temperature += ((shelter ? 36.6 : temp) - p.temperature) * 0.036 * dt;
  p.fatigue = Math.min(
    100,
    Math.max(
      0,
      p.fatigue +
        dt *
          (p.sleeping
            ? find(p, "sleeping_bag")
              ? -6
              : -3
            : (0.069 + (p.running ? 0.21 : 0) + p.mass * 0.009) *
              (1 - p.apt.stamina_skill * 0.24 - (p.fatigueBoost || 0))),
    ),
  );
  if (p.sleeping) p.en = Math.min(100, p.en + dt * 9);
  if (p.temperature < 32 || p.temperature > 40 || p.fatigue >= 99)
    g.damage(p, 0.74 * dt, null, "Exposição");
  if (p.sleeping && p.food > 35 && p.water > 35)
    p.hp = Math.min(100, p.hp + 0.66 * dt);
  if (
    p.ally &&
    p.d === p.ally.d &&
    p.trust > 0.55 &&
    p.ally.hp < 42 &&
    p.hp > 70 &&
    p.bag[6] &&
    Math.hypot(p.x - p.ally.x, p.z - p.ally.z) < 2.5
  ) {
    let i = p.gear.find((i) => i.type === 6);
    if (i) {
      p.gear.splice(p.gear.indexOf(i), 1);
      p.bag[6]--;
      p.revision++;
      p.mass -= i.key === "medkit" ? 0.4 : 0.6;
      p.ally.hp = Math.min(100, p.ally.hp + 30);
      p.ally.bleed = 0;
      p.renown += 4;
    }
  }
  if (p.ally) p.trust = Math.min(1, p.trust + dt * 0.003);
  if (!g.shrink && g.progress > 0.76) {
    let r = Math.max(3, (230 * (1 - g.progress)) / 0.24);
    if (Math.hypot(p.x, p.z) > r && Math.sin(g.time * 0.3 + p.id) > 0.24)
      g.damage(p, dt * 4, null, "Caçada final");
  }
  if (g.progress > 1.04 && !g.shrink)
    g.damage(p, dt * 12, null, "Exposição final");
  if (
    !p.cave &&
    g.mapId === 1 &&
    sector(p) === g.hour &&
    Math.hypot(p.x, p.z) > 32
  ) {
    if (g.hour === 4 && Math.hypot(p.x, p.z) > 62)
      p.fear = Math.min(1, p.fear + 0.04 * dt);
    if (g.hour === 2) p.poison = Math.max(p.poison, 0.25);
    if (g.hour === 1) p.slow = 0.2;
    if (g.hour === 10 && g.surge === "wave") p.en = Math.max(0, p.en - dt * 3);
  }
  if (p.fresh && p.depth > 0) p.water = Math.min(100, p.water + dt * 10);
}
export function prepareAI(g, p) {
  if (p.fatigue > 73 && !p.fight && !p.swim && g.progress < 0.77)
    p.sleeping = true;
  if (p.sleeping && p.fatigue > 21 && !p.swim && p.hit <= 0) {
    p.goal = p;
    p.fight = null;
    p.run = false;
    return true;
  }
  p.sleeping = false;
  if (
    !g.shrink &&
    g.progress > 0.76 &&
    Math.hypot(p.x, p.z) > Math.max(2, (184 * (1 - g.progress)) / 0.24) &&
    !p.fight
  ) {
    p.goal = g.center;
    p.run = true;
    return true;
  }
  return false;
}
