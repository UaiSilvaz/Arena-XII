import { technician, drink } from "./survival.js";
import { prepare, strike } from "./combat.js";
import { actions, layout, features } from "./wild.js";
import * as I from "./inventory.js";
import {
  layoutV2,
  onBridge,
  water,
  baseIndex,
  liquid,
  traverse,
  navigate,
  lakeDepth,
  editions,
} from "./land.js";
import {
  configure,
  names,
  needs,
  prepareAI,
  direct,
  finalState,
  inSector,
} from "./director.js";
export const districts = names;
export const perks = [
  "Patrocínio",
  "Resistência",
  "Dispositivos",
  "Natação",
  "Energia",
  "Mobilidade",
  "Arvoredo",
  "Reparos",
  "Alimentos",
  "Fauna",
  "Coleta",
  "Subsolo",
];
export function lottery(gender) {
  return 2 * Math.floor(dice() * 12) + gender;
}
export const colors = [
  "#55c9ff",
  "#c1b4a3",
  "#ffd540",
  "#3f99ff",
  "#f65953",
  "#ed9356",
  "#75ce72",
  "#cf90ff",
  "#a9ce53",
  "#e58d99",
  "#55ebc4",
  "#f4bc7c",
];
export const traits = [
  "Agressivo",
  "Estrategista",
  "Sobrevivencialista",
  "Manipulador",
  "Leal",
  "Solitário",
  "Oportunista",
  "Explorador",
];
export const items = [
  "Punhos",
  "Faca",
  "Machado",
  "Arco",
  "Água",
  "Ração",
  "Curativo",
  "Colete",
  "Kit tático",
];
export const hazards = [
  "Incêndio",
  "Névoa tóxica",
  "Tempestade",
  "Suprimentos",
  "Erupção",
  "Bombardeio",
];
const first = [
  "Caio Davi Raul Breno Ícaro Theo Gael Alan Nico Vítor Alex Ravi Nilo Otávio Yuri Dante Ian Noah Kai Luan",
  "Maia Eva Luísa Nina Iris Tainá Lara Jana Jade Cora Elisa Yara Sara Lia Liz Ayla Olívia Ana Sofia Bela",
];
const last =
  "Vilar Sena Reis Cruz Vale Vidal Torres Leal Dias Alves Neves Sol Luz Braga Silva Rosa Alves Costa Lins Prado Almeida Amaral Luna Duarte".split(
    " ",
  );
let dice = Math.random;
export function seedGame(seed) {
  dice = seed
    ? () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
    : Math.random;
}
export const rnd = (a, b) => a + dice() * (b - a),
  pick = (a) => a[Math.floor(dice() * a.length)],
  dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z),
  origin = { x: 0, z: 0 },
  TAU = 2 * Math.PI;
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(rnd(0, i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function draw(count = 24) {
  const names = first.map((s, i) =>
    shuffle(
      (s + (i ? " Nara Mira Clara Ísis" : " Gil Ruan Levi Romeu")).split(" "),
    ),
  );
  return Array.from({ length: count }, (_, id) => {
    let d = (id % 24) >> 1,
      k = id % 2;
    return {
      id,
      d,
      name: names[k].pop() + " " + pick(last),
      face: id,
      skill: 0,
      ward: 0,
      speed: 0,
      slow: 0,
      root: 0,
      level: 1,
      regen: 0,
      shield: 0,
      burst: 0,
      trait: Math.floor(rnd(0, 8)),
      hp: 100,
      food: 100,
      water: 100,
      en: 100,
      bag: Array(9).fill(0),
      jump: 0,
      jumpLock: 0,
      lift: 0,
      height: 0,
      vx: 0,
      vz: 0,
      reveal: 0,
      tunnelCD: 0,
      bleed: 0,
      burn: 0,
      weapon: 0,
      kills: 0,
      alive: true,
      cd: 0,
      think: 0,
      ally: null,
      angle: 0,
      step: 0,
      hit: 0,
      dash: 0,
      guard: false,
      train: -1,
    };
  });
}
export const GRACE = 18,
  R = 245;
export const skills = [
  "Apelo ao público",
  "Postura defensiva",
  "Recuperar circuito",
  "Respirar fundo",
  "Poupar fôlego",
  "Arrancada",
  "Fôlego de escalada",
  "Reparo de emergência",
  "Racionar",
  "Afastar feras",
  "Reconhecer plantas",
  "Orientação",
].map((s, i) => [s, perks[i]]);
export const region = (p) => p.land || "Central";
function randomPoint(r, min = 0, c = origin) {
  let a = rnd(0, TAU),
    l = Math.sqrt(rnd(min * min, r * r));
  return { x: c.x + Math.sin(a) * l, z: c.z + Math.cos(a) * l };
}
export class Game {
  constructor(players, human, duration, notify, mapId = 0, opt = {}) {
    const index = baseIndex(mapId);
    this.mapId = mapId;
    Object.assign(this, actions, {
      players,
      human,
      duration,
      notify,
      time: 0,
      r: R,
      center: { x: 0, z: 0 },
      end: randomPoint(55),
      live: players.length,
      dead: [],
      objects: [],
      loot: [],
      events: [],
      shots: [],
      noises: [],
      numbers: [],
      drones: [],
      nextDrone: 58,
      next: 39,
      fx: [],
      flames: [],
      zones: [],
      bridges: [],
      runes: [],
      last: 0,
      night: 0,
    });
    this.rotation = rnd(0, TAU);
    this.cos = Math.cos(this.rotation);
    this.sin = Math.sin(this.rotation);
    layout(this, index);
    layoutV2(this, rnd);
    configure(this, opt, rnd);
    this.forest = randomPoint(142, 90);
    this.ruin = randomPoint(154, 95);
    this.starts = [];
    players.forEach((p, i) => {
      const seat = (i - (human?.id || 0) + players.length) % players.length;
      const clock = this.mapId === 1;
      const radius = clock ? (seat < 24 ? 43 : 53) : 24;
      const a = clock
        ? (Math.floor((seat % 24) / 2) * Math.PI) / 6 +
          ((seat % 2 ? -1 : 1) * 4.1) / radius
        : (TAU * seat) / players.length;
      const start = { x: Math.sin(a) * radius, z: Math.cos(a) * radius };
      this.starts.push(start);
      Object.assign(p, {
        ...start,
        escape: {
          x: Math.sin(a) * rnd(124, 154),
          z: Math.cos(a) * rnd(124, 154),
        },
        alt: 0.083,
        angle: a + Math.PI,
      });
    });
    this.grid = new Map();
    for (let i = 0; i < this.arena.trees; i++) {
      let o = randomPoint(R - 4, 29),
        k = this.region(o);
      if (
        ["Lava", "Rio", "Ponte", "Espinhos"].includes(k) ||
        (this.mapId === 1 && Math.hypot(o.x, o.z) < 66) ||
        (this.mapId === 3 && Math.hypot(o.x, o.z) < 48) ||
        (k === "Planície" && dice() < 0.47)
      )
        continue;
      o.type =
        k === "Ruínas"
          ? "wall"
          : k === "Serra" || dice() < 0.26
            ? "rock"
            : "pine";
      o.r = o.type === "pine" ? rnd(0.58, 0.96) : rnd(0.84, 2.25);
      if (
        !onBridge(this, o, o.r + 1) &&
        !this.caves.some((c) => dist(c, o) < 7.5) &&
        !this.block(o, o.r + 0.48)
      ) {
        this.objects.push(o);
        for (let i = -1; i <= 1; i++)
          for (let j = -1; j <= 1; j++) {
            let key = this.cell(o) + i + 128 * j;
            if (!this.grid.has(key)) this.grid.set(key, []);
            this.grid.get(key).push(o);
          }
      }
    }
    features(this);
    this.bushes = this.bushes
      .filter(
        (o) =>
          Math.hypot(o.x, o.z) >
          (this.mapId === 1 ? 66 : this.mapId === 3 ? 48 : 29),
      )
      .filter(
        (o) =>
          !onBridge(this, o, o.r) && !this.caves.some((c) => dist(c, o) < 6),
      );
    I.populate(this, pick, rnd);
  }
  cell(p) {
    return Math.floor(p.x / 8) + 128 * Math.floor(p.z / 8);
  }
  block(p, r) {
    return this.grid
      .get(this.cell(p))
      ?.find((o) => Math.abs(o.x - p.x) < o.r + r && dist(p, o) < o.r + r);
  }
  world(u, v) {
    return { x: u * this.cos - v * this.sin, z: u * this.sin + v * this.cos };
  }
  channel(r, t) {
    return (
      r.sign * r.offset + Math.sin(r.phase + t / 31) * 19 + Math.sin(t / 15) * 6
    );
  }
  river(p, margin = 0) {
    const u = p.x * this.cos + p.z * this.sin,
      v = p.z * this.cos - p.x * this.sin;
    let r = this.rivers.find(
      (r) => Math.abs(u - this.channel(r, v)) < r.width + margin,
    );
    if (!r) return null;
    return this.bridges.some((b) => b.r === r && Math.abs(v - b.t) < 3)
      ? "Ponte"
      : "Rio";
  }
  region(p) {
    if (p.cave) return "Caverna";
    if (onBridge(this, p)) return "Ponte";
    if (lakeDepth(this, p.x, p.z) > 0.01) return "Rio";
    if (
      this.mapId === 1 &&
      Math.hypot(p.x, p.z) >= 30 &&
      Math.hypot(p.x, p.z) < 62
    )
      return this.starts.some((o) => dist(p, o) < 0.92)
        ? "Pedestal"
        : "Passarela";
    if (this.caves.some((c) => Math.abs(c.x - p.x) < c.r && dist(p, c) < c.r))
      return "Entrada";
    if (dist(p, origin) < 28) return "Central";
    let water = this.river(p);
    if (water) return water;
    for (let o of this.zones)
      if (Math.abs(o.x - p.x) < o.r && dist(o, p) < o.r) return o.type;
    return dist(p, this.ruin) < 50
      ? "Ruínas"
      : dist(p, this.forest) < 94
        ? "Floresta"
        : p.z * this.cos - p.x * this.sin < -120
          ? "Serra"
          : "Planície";
  }
  cast(p) {
    if (!p.alive || p.skill > 0 || p.root > 0) return;
    p.skill = 45;
    if (p.d === 0) {
      p.renown += 4;
      this.nextGift = Math.min(this.nextGift, this.time + 10);
    }
    if (p.d === 1) {
      p.shield = 12;
      p.ward = 5;
    }
    if (p.d === 2) technician(this, p);
    if ([3, 4, 6].includes(p.d)) {
      p.en = Math.min(100, p.en + 22);
      p.oxygen = 100;
    }
    if (p.d === 5) p.dash = 0.29;
    if (p.d === 7)
      for (let i of p.gear) i.condition = Math.min(100, i.condition + 12);
    if (p.d === 8 && p.bag[5]) {
      this.use(p, 5);
      p.en = Math.min(100, p.en + 15);
    }
    if (p.d === 9)
      this.creatures = this.creatures.filter((o) => dist(p, o) > 12);
    if (p.d === 10)
      for (let l of this.loot)
        if (l.unsafe && dist(p, l) < 18) l.unsafe = false;
    if (p.d === 11) p.sight = this.time + 20;
    if (p === (this.local || this.human) && p.skill > 0)
      this.notify(
        p.d === 2
          ? p.charged
            ? "Circuito recuperado"
            : "Armadilha elétrica montada"
          : skills[p.d][0],
      );
  }
  drop(p, type) {
    I.spawn(
      this,
      p,
      [
        "food",
        "knife",
        "hatchet",
        "bow",
        "canteen",
        "food",
        "medkit",
        "shield",
        "small_pack",
      ][type],
    );
  }

  get progress() {
    return this.time / this.duration;
  }
  get dark() {
    return this.climate === "blackout" || (this.progress * 3) % 1 > 0.68;
  }
  event(i = pick([0, 1, 2, 3, 4, 5]), point, silent = false) {
    if (this.live < 2) return;
    let c = point || pick(this.players.filter((p) => p.alive)),
      e = {
        x: c.x,
        z: c.z,
        type: i,
        r: Math.min(i === 5 ? 7 : 13, this.r * 0.46 + 2),
        ttl: i === 3 ? 16 : i === 4 ? 28 : i === 5 ? 4 : 14,
        delay: i === 3 ? 0 : 3,
      };
    if (i === 3) {
      for (let n = 0; n < 3; n++)
        this.drop(randomPoint(4, 0, e), pick([2, 3, 4, 5, 6, 7]));
    }
    this.events.push(e);
    if (!silent) this.notify(hazards[i] + " • " + this.region(e), e);
  }
  link(a, b) {
    if (
      a.truceEnd > this.time ||
      b.truceEnd > this.time ||
      a.ally ||
      b.ally ||
      this.live <= 2 ||
      !b.alive
    )
      return;
    a.trust = b.trust = a.d === b.d ? 0.57 : 0.28;
    a.ally = b;
    b.ally = a;
    a.until = b.until =
      this.time + (a.trait === 3 || b.trait === 3 ? 18 : rnd(45, 110));
    this.notify(a.name + " e " + b.name + " formaram uma aliança");
  }
  unlink(a) {
    if (!a.ally) return;
    let b = a.ally;
    b.ally = a.ally = null;
    if (a.alive && b.alive)
      this.notify("Fim da aliança • " + a.name + " e " + b.name);
  }
  patrol(dt) {
    if (this.time >= this.nextDrone && this.progress < 0.94) {
      this.nextDrone = this.time + rnd(80, 113);
      let candidates = this.players.filter((p) => p.alive);
      let target =
        this.human?.alive && dice() < 0.42 ? this.human : pick(candidates);
      let o = randomPoint(19, 16, target);
      if (dist(o, origin) > R) o = { x: target.x * 0.93, z: target.z * 0.93 };
      this.drones.push({
        ...o,
        drone: true,
        alive: true,
        hp: 42,
        target,
        ttl: 36,
        cd: 4,
        lock: null,
      });
      this.notify("Drone de patrulha • " + this.region(o), { drone: true });
    }
    for (let d of this.drones) {
      d.ttl -= dt;
      d.cd -= dt;
      if (!d.target.alive)
        d.target = this.nearest(d, this.players, 38, (p) => p.alive);
      if (!d.target || d.ttl <= 0 || !d.alive) {
        d.alive = false;
        continue;
      }
      let q = d.target,
        l = dist(q, d);
      if (!d.lock && l > 5) {
        d.x += ((q.x - d.x) * dt * 4.6) / l;
        d.z += ((q.z - d.z) * dt * 4.6) / l;
      }
      if (
        !d.lock &&
        !q.hidden &&
        !q.cave &&
        this.canSee(d, q) &&
        l < 13 &&
        d.cd <= 1.4
      )
        d.lock = { x: q.x, z: q.z };
      if (d.lock && d.cd <= 0) {
        for (let p of this.players)
          if (p.alive && !p.cave && dist(p, d.lock) < 3.2)
            this.damage(p, 19, null, "Drone");
        d.lock = null;
        d.cd = 4.8;
      }
    }
    this.drones = this.drones.filter((d) => d.alive);
  }
  damage(p, n, k, why) {
    if (p.drone) {
      if (!p.alive) return;
      if (k && n >= 4 && k !== p && k.alive)
        k.renown = Math.min(30, k.renown + Math.min(2.5, n * 0.067));
      p.hp -= n;
      if (p.hp <= 0) {
        p.alive = false;
        this.drop(p, 8);
        this.notify("Drone derrubado • kit tático disponível");
      }
      return;
    }
    if (k && this.time < GRACE) return;
    if (
      !p.alive ||
      (this.historyMode && this.spec.edition === 74 && this.live <= 2) ||
      p.dash > 0 ||
      p.immune > 0
    )
      return;
    if (k)
      n *= (p.guard ? 0.3 : 1) * (p.bag[7] ? 0.72 : 1) * (p.d === 1 ? 0.87 : 1);
    if (k) n *= (1 + 0.07 * (k.level - 1)) * (k.burst > 0 ? 1.4 : 1);
    if (p.gear && k && p.guard && p.active === "shield") {
      let sh = I.armed(p);
      if (sh && --sh.condition <= 0) {
        p.gear.splice(p.gear.indexOf(sh), 1);
        I.sync(p);
      }
    }
    if (p.shield > 0) {
      let lost = Math.min(n, p.shield);
      p.shield -= lost;
      n -= lost;
    }
    if (n <= 0) return;
    if (p.d === 2) n *= 1.15;
    if (k && n >= 4 && k !== p && k.alive)
      k.renown = Math.min(30, k.renown + Math.min(2.5, n * 0.067));
    if (k && n > 10 && !p.guard) {
      p.shelter = this.time + 12;
      p.stagger = Math.max(p.stagger || 0, 0.16);
      if (k.weapon === 1 || k.weapon === 2) {
        p.bleed = 6;
        p.wound = k;
      }
      if (p.tree && n >= 16) {
        p.tree = null;
        if (p === (this.local || this.human))
          this.notify("Você caiu da árvore");
      }
    }
    p.hp -= n;
    if (n > 1 && this.numbers.length < 90)
      this.numbers.push({
        cave: p.cave,
        x: p.x,
        z: p.z,
        start: this.time,
        self: p === (this.local || this.human),
        damage: Math.round(n),
      });
    p.hit = 0.14;
    if (k) {
      p.enemy = k;
      if (p.memory.at(-1) !== k.id) p.memory.push(k.id);
      p.fear = Math.min(1, p.fear + 0.04);
    }
    if (p.hp > 0) return;
    p.alive = false;
    p.hp = 0;
    p.place = this.live--;
    this.last = this.time;
    this.dead.unshift(p);
    p.reason = k ? k.name : why;
    p.when = this.time;
    if (k) {
      k.kills++;
      k.renown = Math.min(30, k.renown + 3);
      k.level = Math.min(6, k.level + 1);
    }
    this.unlink(p);
    while (p.gear.length) I.discard(this, p, p.gear[0]);
    if (this.live === 2) this.players.forEach((x) => this.unlink(x));
    this.notify(p.name + " • D" + (p.d + 1) + " eliminado", null, p);
  }
  use(p, t) {
    if (t === 4 && !p.bag[4] && drink(this, p)) return;
    return I.use(this, p, t);
  }
  take(p, l) {
    return I.pickup(this, p, l);
  }
  nearest(p, list, range, ok = () => true) {
    let best = null;
    for (const q of list) {
      if (
        list === this.loot &&
        (q.room !== p.cave?.id ||
          (!p.cave &&
            range > 3 &&
            Math.abs(q.x - p.x) < range &&
            Math.abs(q.z - p.z) < range &&
            !this.canSee(p, q)))
      )
        continue;
      if (list === this.players && p.gear && p.cave !== q.cave) continue;
      if (q === p || Math.abs(q.x - p.x) > range || !ok(q)) continue;
      let d = dist(p, q);
      if (d < range) {
        range = d;
        best = q;
      }
    }
    return best;
  }
  attack(p, heavy = false) {
    if (this.time < GRACE || p.sleeping || p.scramble) return;
    if (p.riposte > this.time && p.weapon !== 3 && !heavy && p.en >= 5)
      p.guard = false;
    if (
      p.pending ||
      p.swim ||
      (p.tree && p.weapon !== 3) ||
      p.stagger > 0 ||
      p.cd > 0 ||
      p.guard ||
      p.en < 5
    )
      return;
    let t = p.weapon;
    p.cd =
      [0.56, 0.48, 0.85, 1.05][t] *
      (p.d === 2 ? 1.09 : 1) *
      (p.burst > 0 ? 0.6 : 1);
    if (p.active)
      p.cd =
        (1.3 - I.weapons[p.active].game_stats.speed * 0.009) *
        (1 + p.fatigue * 0.003);
    p.cdBase = p.cd;
    p.cd = 0;
    if (!prepare(this, p, heavy)) return;
    this.noises.push({
      x: p.x,
      z: p.z,
      cave: p.cave,
      from: p.id,
      until: this.time + 2.4,
    });
  }
  contact(p) {
    const move = p.pending,
      t = move.weapon;
    p.pending = null;
    if (
      !p.alive ||
      p.swim ||
      p.dash > 0 ||
      p.stagger > 0 ||
      p.guard ||
      p.weapon !== t
    )
      return;
    const reach = p.reach + (move.strong ? 0.47 : 0);
    let kind = p.active,
      power = kind ? I.fire(this, p) : 8;
    if (!power) return;
    let n =
      power *
      (move.counter ? 1.65 : move.strong ? 1.58 : move.ender ? 1.34 : 1) *
      (p.d === 2 && t !== 3
        ? 0.81
        : p.d < 2 && t !== 3
          ? 1.15
          : p.d === 6 && ["hatchet", "battle_axe"].includes(kind)
            ? 1.25
            : p.d === 3 && kind === "trident"
              ? 1.3
              : p.d === 11 && kind === "bow"
                ? 1.14
                : 1) *
      (p.train === 0 ? 1.16 : 1) *
      rnd(0.88, 1.12);
    let x = Math.sin(move.angle),
      z = Math.cos(move.angle);
    if (t === 3)
      this.shots.push({
        cave: p.cave,
        x: p.x,
        z: p.z,
        move,
        vx: x * (move.strong ? 40 : 32),
        vz: z * (move.strong ? 40 : 32),
        p,
        n,
        ttl: (I.weapons[kind]?.game_stats.range_rating || 95) * 0.009,
      });
    else {
      let q = this.nearest(
        p,
        this.players.concat(this.drones),
        reach,
        (q) =>
          q.alive &&
          (this.friendlyFire || p.ally !== q) &&
          !(q.height > 1.3) &&
          this.canSee(p, q) &&
          (q.x - p.x) * x + (q.z - p.z) * z >
            dist(p, q) * (move.strong ? 0.51 : 0.19),
      );
      if (q) {
        if (kind === "net") q.root = 1.7;
        strike(this, p, q, n, move);
      } else {
        let b = this.nearest(p, this.creatures, p.reach + 1);
        if (b && !p.cave) b.ttl = 0;
      }
    }
    if (p === (this.local || this.human))
      this.notify("", { sound: "attack", weapon: t });
  }
  decide(p) {
    if (navigate(this, p) || prepareAI(this, p)) return;
    if (
      p.active &&
      I.weapons[p.active].ammo_item &&
      !I.find(p, I.weapons[p.active].ammo_item)
    )
      I.discard(this, p, I.armed(p));
    const dangerBeast = this.nearest(p, this.creatures, 8);
    if (dangerBeast) {
      p.goal = { x: 2 * p.x - dangerBeast.x, z: 2 * p.z - dangerBeast.z };
      p.run = true;
      p.fight = null;
      return;
    }

    if (
      p.swim &&
      (p.en < 55 || p.goal === p || p.fight || p.rest || p.burn > 0)
    ) {
      const v = p.z * this.cos - p.x * this.sin,
        u = p.x * this.cos + p.z * this.sin;
      let r = this.rivers.find(
        (o) => Math.abs(u - this.channel(o, v)) <= o.width,
      );
      if (r) {
        let du = u - this.channel(r, v);
        if (!p.bank || dist(p, p.bank) > 34 || this.time > p.nextBank) {
          p.bank = this.world(
            this.channel(r, v) + (du > 0 ? 1 : -1) * (r.width + 5),
            v,
          );
          p.nextBank = this.time + 5;
        }
        p.goal = p.bank;
        p.fight = null;
        p.guard = false;
        p.run = false;
        return;
      }
    }
    if (p.burn > 0 && !p.swim) {
      const v = p.z * this.cos - p.x * this.sin;
      let shore = this.nearest(
        p,
        this.rivers.map((o) => this.world(this.channel(o, v), v)),
        15,
      );
      if (shore) {
        p.goal = shore;
        p.fight = null;
        p.run = true;
        return;
      }
    }

    if (this.time < GRACE && (p.d < 2 || p.d === 3 || p.id % 6 === 0)) {
      let pickUp = this.nearest(
        p,
        this.loot,
        25,
        (l) => l.type <= 3 && !p.weapon,
      );
      if (pickUp && dist(p, pickUp) < 2.5) this.take(p, pickUp);
      p.goal = pickUp || p.escape;
      return;
    }
    if (this.time < 24 && p.d >= 2 && p.d !== 3 && p.id % 6 !== 0) {
      if (p.land === "Lava" || p.land === "Espinhos") {
        let o = this.zones.find((o) => dist(o, p) < o.r);
        if (o) {
          p.goal = { x: 2 * p.x - o.x, z: 2 * p.z - o.z };
          p.run = true;
          return;
        }
      }
      p.run = false;
      p.goal = p.escape;
      if (!p.weapon) {
        let l = this.nearest(p, this.loot, 2.6, (q) => q.type < 4);
        if (l) this.take(p, l);
      }
      return;
    }
    let danger =
      this.swarms.find((o) => dist(o, p) < 6) ||
      this.zones.find(
        (o) =>
          (o.type === "Lava" || o.type === "Espinhos") &&
          dist(p, o) < o.r + 1.4,
      ) ||
      this.events.find((e) => e.type !== 3 && dist(p, e) < e.r + 2);
    let target = this.nearest(
      p,
      this.players,
      this.progress > 0.86 ? 26 : p.trait === 0 ? 15 : 9,
      (q) =>
        q.alive &&
        this.canSee(p, q) &&
        q !== p.ally &&
        (q.d !== 7 || dist(q, p) < 10 || this.live < 6),
    );
    if (
      target &&
      !p.ally &&
      !target.ally &&
      this.live > 3 &&
      target !== p.enemy &&
      !p.memory.includes(target.id) &&
      target !== this.human &&
      target !== this.remote &&
      p.trait !== 5 &&
      target.trait !== 5 &&
      dice() <
        (p.d === target.d ? 0.26 : [3, 4].includes(p.trait) ? 0.05 : 0.006)
    ) {
      this.link(p, target);
      target = null;
    }
    let drone = this.nearest(
      p,
      this.drones,
      13,
      (d) => d.alive && d.target === p,
    );
    if (drone && (!target || dist(p, target) > 6)) {
      p.goal = drone;
      p.fight = drone;
      p.guard = false;
      p.run = true;
      if (drone.lock && dist(p, drone.lock) < 3.7) {
        p.fight = null;
        p.goal = { x: p.x + 7, z: p.z + 3 };
      }
      return;
    }
    let d = target ? dist(p, target) : 999;
    let l = this.nearest(
      p,
      this.loot,
      !p.weapon || p.trait === 7 || p.food < 48 ? 38 : 19,
      (q) =>
        q.ignore !== p.id &&
        (q.type < 4
          ? !p.weapon
          : q.type === 7
            ? !I.find(p, q.key)
            : !p.bag[q.type]),
    );
    p.run = false;
    p.fight = null;
    p.guard = false;
    if ((d < 7 || (p.hp < 46 && [1, 4, 7, 8].includes(p.d))) && p.skill <= 0)
      this.cast(p);
    if (p.hp < 62 && p.cd <= 0) this.use(p, 6);
    if (p.water < 52) this.use(p, 4);
    if (p.food < 52) this.use(p, 5);
    if (l && dist(p, l) < 2.45) {
      this.take(p, l);
      l = null;
    }
    if (dist(p, this.center) > this.r - 2 && this.r > 6) {
      p.goal = this.center;
      p.run = true;
      return;
    }
    if (
      !danger &&
      !target &&
      p.hp < 67 &&
      p.food > 45 &&
      p.water > 45 &&
      this.progress < 0.76 &&
      p.bush
    ) {
      p.goal = p;
      p.sleeping = true;
      return;
    }
    if (danger && this.r > 12) {
      if (dist(p, danger) < 0.25) p.goal = randomPoint(14, 13, p);
      else p.goal = { x: p.x * 2 - danger.x, z: p.z * 2 - danger.z };
      p.run = true;
      return;
    }
    if (
      l &&
      ((!p.weapon && d > 2.5) || dist(p, l) < d * 0.6) &&
      dist(l, this.center) < this.r
    ) {
      p.goal = l;
      return;
    }
    if (
      target &&
      (this.progress > 0.86 ||
        d < 4 ||
        (p.weapon && ![2, 5, 7].includes(p.trait)) ||
        target.hp < 48)
    ) {
      if (
        this.progress < 0.85 &&
        p.hp < 54 + p.fear * 14 &&
        p.trait !== 0 &&
        p.hp < target.hp + 8 &&
        p.en > 14 &&
        this.r > 14
      ) {
        p.goal = { x: 2 * p.x - target.x, z: 2 * p.z - target.z };
        p.run = true;
        return;
      }
      p.fight = target;
      p.goal = target;
      p.guard = p.trait === 1 && p.cd > 0.3 && d < 3;
      return;
    }
    if (p.water < 50 && [1, 2, 8].includes(this.mapId) && !p.bag[4]) {
      if (I.find(p, "spile")) {
        let tree = this.nearest(p, this.objects, 17, (o) => o.type === "pine");
        if (tree) {
          p.goal = tree;
          if (dist(p, tree) < 2.8) I.use(this, p, I.find(p, "spile"));
          return;
        }
      }
    }
    if (p.water < 34 && !p.bag[4] && ![1, 2, 8].includes(this.mapId)) {
      let u = p.x * this.cos + p.z * this.sin,
        v = p.z * this.cos - p.x * this.sin;
      let dest = this.rivers
        .map((r) => this.world(this.channel(r, v), v))
        .sort((a, b) => dist(a, p) - dist(b, p))[0];
      if (dist(dest, this.center) < this.r - 3) {
        p.goal = dest;
        return;
      }
    }
    if (!target && p.hp < 55 && p.cave) {
      p.goal = p;
      return;
    }
    if (!target && p.hp < 55 && !(this.time < p.restUntil)) {
      let shelter = this.nearest(
        p,
        this.caves,
        45,
        (o) => dist(o, this.center) < this.r - 8,
      );
      if (shelter) {
        p.goal = shelter;
        return;
      }
    }
    if (!target && !p.ally && p.trait !== 5) {
      let heard = this.nearest(
        p,
        this.noises,
        22,
        (n) => n.from !== p.id && n.cave === p.cave,
      );
      if (heard) {
        p.goal =
          p.trait === 0 || p.trait === 6
            ? heard
            : { x: 2 * p.x - heard.x, z: 2 * p.z - heard.z };
        return;
      }
    }
    if (p.ally && p.id > p.ally.id && dist(p, p.ally) > 6) {
      p.goal = p.ally;
      return;
    }
    if (!p.roam || this.time > p.change) {
      p.rest = false;
      p.roam = randomPoint(this.r * 0.91, 0, this.center);
      p.change = this.time + (rnd(11, 25) * this.duration) / 300;
    }
    p.goal =
      dist(p, p.roam) > 2 && this.time < p.change - 2 && !p.rest ? p.roam : p;
    if (dist(p, p.roam) < 2) p.rest = true;
  }
  step(dt, input = {}) {
    if (this.outcome) return;
    if (this.live <= 1) {
      this.outcome = finalState(this);
      return;
    }
    this.time += dt;
    if (this.time >= GRACE && this.time - dt < GRACE)
      this.notify("Combate liberado", { start: true });
    if (this.shrink) this.patrol(dt);
    this.flutter(dt);
    while (this.noises[0]?.until < this.time) this.noises.shift();
    while (this.numbers.length && this.time - this.numbers[0].start > 1)
      this.numbers.shift();
    direct(this, dt, pick, rnd);
    let f = this.shrink
      ? Math.min(1, Math.max(0, (this.progress - 0.1) / 0.9))
      : 0;
    this.r = R - (R - 1) * f;
    this.center = { x: this.end.x * f, z: this.end.z * f };
    if (this.dark && !this.night) {
      this.night = 1;
      this.notify("Anoiteceu • " + this.memorial.length + " eliminados", {
        night: true,
      });
    }
    for (let e of this.events) {
      e.ttl -= dt;
      e.delay -= dt;
    }
    for (let list of [this.fx, this.flames])
      for (let i = list.length - 1; i >= 0; i--)
        if ((list[i].ttl -= dt) <= 0) list.splice(i, 1);
    this.events = this.events.filter((e) => e.ttl > 0);
    for (let p of this.players) {
      if (
        !p.alive ||
        (this.historyMode && this.spec.edition === 74 && this.live <= 2)
      )
        continue;
      p.cd -= dt;
      for (let key of [
        "skill",
        "ward",
        "speed",
        "slow",
        "root",
        "burst",
        "poison",
        "immune",
      ])
        if (p[key] > 0) p[key] -= dt;
      if (p.ward <= 0) p.shield = 0;
      if (p.poison > 0) this.damage(p, dt * 4, p.source);
      if (!p.alive) continue;
      liquid(this, p, dt);
      needs(this, p, dt);
      if (!p.alive) continue;
      const x0 = p.x,
        z0 = p.z;
      p.think -= dt;
      p.hit -= dt;
      p.swing = (p.swing || 0) - dt;
      p.dash -= dt;
      p.stagger = (p.stagger || 0) - dt;
      p.land = this.region(p);
      this.wild(p, dt);
      if (!p.alive) continue;
      if (p.ally && this.time > p.until) {
        if (p.trust > 0.6 && p.trait === 4)
          p.until = p.ally.until = this.time + 30;
        else this.unlink(p);
      }
      const previousGuard = p.guard;
      let heavy = false;
      let dx = 0,
        dz = 0,
        run = false,
        attack = false;
      if (p === this.human || p === this.remote) {
        const controls = p === this.remote ? this.remoteInput || {} : input;
        p.diveKey = controls.dive;
        dx = controls.x || 0;
        dz = controls.z || 0;
        run = controls.run;
        heavy = controls.heavy;
        attack = controls.attack || heavy;
        p.guard = !!controls.guard && p.en > 4 && p.stagger <= 0 && !p.pending;
        if (
          !p.swim &&
          !p.tree &&
          !p.jump &&
          controls.dodge &&
          p.en >= 25 &&
          p.dash <= -0.65
        ) {
          p.dash = 0.18;
          p.pending = null;
          p.motionTime = null;
          p.swing = 0;
          p.en -= 23;
        }
        if (controls.aim != null) p.angle = controls.aim;
        else if (attack) {
          let q = this.nearest(
            p,
            this.players.concat(this.drones),
            p.weapon === 3 ? 25 : 4,
            (q) => q.alive && p.ally !== q && this.canSee(p, q),
          );
          if (q) p.angle = Math.atan2(q.x - p.x, q.z - p.z);
        } else if (dx || dz) p.angle = Math.atan2(dx, dz);
        if (p.dash > 0 && !dx && !dz) {
          dx = Math.sin(p.angle);
          dz = Math.cos(p.angle);
        }
      } else {
        if (p.think <= 0) {
          this.decide(p);
          p.think = rnd(0.15, 0.32);
        }
        const q = p.goal;
        p.crouch = !!(p.bush && q === p);
        if (p.land === "Espinhos" && p.en > 45) this.jump(p);
        dx = q.x - p.x;
        dz = q.z - p.z;
        run = p.run;
        p.angle = Math.atan2(dx, dz);
        if (q === p) p.angle = p.restAngle ?? (p.restAngle = rnd(0, TAU));
        if (p.fight?.alive) {
          let d = dist(p, q);
          if (d < (p.weapon === 3 ? 17 : p.reach - 0.15)) {
            attack = true;
            dx = dz = 0;
          }
          heavy =
            attack &&
            p.en > 38 &&
            (q.guard || (p.id + Math.floor(this.time * 1.1)) % 5 === 0);
          if (p.weapon === 3 && attack) p.angle += rnd(-0.065, 0.065);
        }
      }
      if (
        !p.cave &&
        p !== this.remote &&
        p !== this.human &&
        this.index === 1 &&
        !p.fight &&
        (dx || dz)
      ) {
        const base = Math.atan2(dx, dz);
        if (p.land === "Lava") {
          let here = this.zones.find((o) => dist(o, p) < o.r);
          if (here) {
            dx = p.x - here.x;
            dz = p.z - here.z;
            run = true;
          }
        } else {
          const blocked = (a) =>
            this.zones.some(
              (o) =>
                o.type === "Lava" &&
                Math.abs(o.x - p.x) < o.r + 4 &&
                Math.hypot(
                  o.x - p.x - 3.3 * Math.sin(a),
                  o.z - p.z - 3.3 * Math.cos(a),
                ) <
                  o.r + 0.5,
            );
          if (blocked(base)) {
            let angles =
              p.id % 2
                ? [0.64, 1.25, 1.76, -0.76, -1.54]
                : [-0.64, -1.25, -1.76, 0.76, 1.54];
            let a =
              base + (angles.find((turn) => !blocked(base + turn)) ?? Math.PI);
            dx = Math.sin(a);
            dz = Math.cos(a);
            p.angle = a;
          }
        }
      }
      if (
        p !== this.human &&
        p !== this.remote &&
        !p.cave &&
        !p.swim &&
        !p.tree &&
        (dx || dz)
      ) {
        if (this.mapId === 3) {
          const d = dist(p, origin);
          if (
            d > 29 &&
            d < 49 &&
            p.goal &&
            (dist(p.goal, origin) - 37) * (d - 37) < 0
          ) {
            const gap =
              (Math.round((Math.atan2(p.x, p.z) * 4) / Math.PI) * Math.PI) / 4;
            const target =
              Math.abs(Math.sin(Math.atan2(p.x, p.z) - gap)) * d > 1.6
                ? d
                : d < 37
                  ? 47
                  : 30;
            dx = Math.sin(gap) * target - p.x;
            dz = Math.cos(gap) * target - p.z;
          }
        }
        const angle = Math.atan2(dx, dz);
        let steer = (a) => {
          let t = { x: p.x + Math.sin(a) * 1.52, z: p.z + Math.cos(a) * 1.52 };
          return (
            !this.block(t, 0.48) &&
            !(
              p.profile === "none" &&
              water(this, t) > 1.04 &&
              !(this.mapId === 1 && p.land === "Pedestal")
            ) &&
            this.region(t) !== "Lava"
          );
        };
        if (!steer(angle)) {
          let s = p.id % 2 ? 1 : -1;
          let turn = [0.63, -0.63, 1.2, -1.2, 1.68, -1.68, 2.45].find((t) =>
            steer(angle + t * s),
          );
          if (turn) {
            p.angle = angle + turn * s;
            dx = Math.sin(p.angle);
            dz = Math.cos(p.angle);
          }
        }
      }
      let len = Math.hypot(dx, dz),
        k = (p.land = this.region(p));
      if (p === this.human || p === this.remote) this.grip(p, dx, dz, dt);
      if (p.tree || p.lift > 0.3 || p.stagger > 0) {
        dx = dz = len = 0;
        p.vx = p.vz = 0;
      }
      run = !!(run && len && p.en > 5 && !p.crouch && !p.swim);
      p.running = run;
      p.moving = len > 0;
      if (p.pending) p.angle = p.pending.angle;
      if (p.swim || p.jump > 0 || p.pending || p.stagger > 0 || p.dash > 0)
        p.guard = false;
      if (p.guard && !previousGuard && !(p.nextBlock > this.time)) {
        p.blockStart = this.time;
        p.nextBlock = this.time + 0.68;
      }
      p.en = Math.min(
        100,
        Math.max(
          0,
          p.en +
            dt *
              (p.tree
                ? -2.9
                : p.swim
                  ? -p.drain
                  : run
                    ? -16
                    : p.guard
                      ? -7
                      : p.jump > 0
                        ? 0
                        : p.cd > 0
                          ? 2
                          : 12) *
              (p.d === 9 && run ? 0.66 : p.d < 2 && run ? 0.8 : 1),
        ),
      );
      if (p.root > 0) attack = false;
      if (p.root > 0) {
        len = 0;
        p.vx = p.vz = 0;
      }
      {
        let speed =
          (p.dash > 0
            ? 20
            : p.crouch
              ? 2.05
              : run
                ? 8.4
                : p.guard
                  ? 2.45
                  : 5.05) *
          (p.d === 5 ? 1.12 : 1) *
          (p.train === 1 ? 1.1 : 1) *
          (p.speed > 0 ? 1.5 : 1) *
          (p.slow > 0 ? 0.45 : 1) *
          ((k === "Pântano" || k === "Rio") && p.d !== 3 ? 0.57 : 1);
        speed =
          (p.swim ? p.waterSpeed : speed) *
          Math.max(
            0.42,
            1 - p.mass * 0.025 - p.fatigue * 0.002 - (p.bleed ? 0.1 : 0),
          );
        if (p.sleeping && !len) speed = 0;
        else if (len) p.sleeping = false;
        const blend =
          1 -
          Math.exp(-dt * (p.dash > 0 ? 44 : p.swim ? 4 : p.jump > 0 ? 5 : 14));
        p.vx += ((len ? (dx / len) * speed : 0) - p.vx) * blend;
        p.vz += ((len ? (dz / len) * speed : 0) - p.vz) * blend;
        const advance =
          p.pending &&
          !p.tree &&
          p.pending.weapon !== 3 &&
          p.pending.at - this.time < 0.12
            ? p.pending.strong
              ? 4.5
              : 1.65
            : 0;
        const pace = p.pending?.strong ? 0.42 : 1;
        p.x +=
          (p.vx * pace + (p.forceX || 0) + Math.sin(p.angle) * advance) * dt;
        p.z +=
          (p.vz * pace + (p.forceZ || 0) + Math.cos(p.angle) * advance) * dt;
        p.forceX = (p.forceX || 0) * 0.74;
        p.forceZ = (p.forceZ || 0) * 0.74;
        // Footfall phase is measured after collision resolution.
        let o = !p.cave && this.block(p, 0.44);
        if (o && !(o.type === "rock" && o.r < 1.2 && p.height > 1.12)) {
          let a =
            Math.atan2(p.x - o.x, p.z - o.z) +
            (p !== this.human && p !== this.remote ? 0.14 : 0);
          p.x = o.x + Math.sin(a) * (o.r + 0.45);
          p.z = o.z + Math.cos(a) * (o.r + 0.45);
        }
      }
      let rad = dist(p, origin);
      if (rad > R - 0.5) {
        p.x *= (R - 0.5) / rad;
        p.z *= (R - 0.5) / rad;
      }
      for (const other of this.players) {
        if (
          p.cave !== other.cave ||
          other === p ||
          !other.alive ||
          Math.abs(other.x - p.x) > 1
        )
          continue;
        let d = dist(other, p);
        if (d < 1 && d > 0) {
          let shift = ((1 - d) * 0.5) / d;
          p.x += (p.x - other.x) * shift;
          p.z += (p.z - other.z) * shift;
        }
      }
      traverse(this, p, x0, z0, dt);
      const travel = Math.hypot(p.x - x0, p.z - z0);
      p.travelSpeed = Math.min(10, travel / dt);
      p.step += Math.min(0.36, travel) * (p.crouch ? 2.8 : run ? 1.76 : 2.18);
      if (p.pending && this.time >= p.pending.at) this.contact(p);
      if (attack) this.attack(p, heavy);
      p.food = Math.max(
        0,
        p.food -
          ((dt * 200) / this.duration) *
            (p.d === 8 || p.d === 11 ? 0.54 : p.d < 2 ? 1.18 : 0.85),
      );
      p.water = p.fresh
        ? Math.min(100, p.water + dt * 2)
        : Math.max(
            0,
            p.water -
              ((dt * 187) / this.duration) *
                (p.d === 6 ? 0.73 : p.d < 2 ? 1.43 : 1.19),
          );
      if (p.height < 0.3 && (k === "Lava" || k === "Espinhos"))
        this.damage(p, dt * (k === "Lava" ? 17 : 6), null, k);
      if (p.swim && p.d !== 3 && !p.cave) {
        p.x -= this.sin * dt * 0.25;
        p.z += this.cos * dt * 0.25;
      }
      let boundary = dist(p, origin);
      if (boundary > R - 0.5) {
        p.x *= (R - 0.5) / boundary;
        p.z *= (R - 0.5) / boundary;
      }
      let hot = this.flames.find(
        (e) =>
          p.cave === e.cave &&
          p !== e.p &&
          (this.friendlyFire || p.ally !== e.p) &&
          dist(e, p) < 1.6,
      );
      if (hot) this.damage(p, dt * 13, hot.p);
      if (!p.food || !p.water)
        this.damage(p, dt * (!p.food && !p.water ? 1 : 0.34), null, "Exaustão");
      if (
        this.shrink &&
        (dist(p, this.center) > this.r || this.progress > 1.04)
      )
        this.damage(p, dt * (6 + 18 * f), null, "Barreira");
      for (let e of this.events)
        if (
          !p.cave &&
          inSector(p, e.sector) &&
          e.type !== 3 &&
          e.delay <= 0 &&
          dist(p, e) < e.r
        )
          this.damage(
            p,
            dt * [10, 6, 13, 0, 19, 49][e.type],
            null,
            hazards[e.type],
          );
    }
    for (let s of this.shots) {
      s.x += s.vx * dt;
      s.z += s.vz * dt;
      s.ttl -= dt;
      if (!s.cave && this.block(s, 0) && !(s.p.tree && dist(s.p, s) < 2.3)) {
        s.ttl = 0;
        continue;
      }
      let animal = !s.cave && this.nearest(s, this.creatures, 1);
      if (animal) {
        animal.ttl = 0;
        s.ttl = 0;
        continue;
      }
      let q = this.nearest(
        s,
        this.players.concat(this.drones),
        0.88,
        (q) =>
          q.alive &&
          q.cave === s.cave &&
          q !== s.p &&
          (this.friendlyFire || q !== s.p.ally) &&
          !(q.jump > 0 && q.height > 1.32),
      );
      if (q) {
        strike(
          this,
          s.p,
          q,
          s.n,
          s.move || { angle: Math.atan2(s.vx, s.vz) },
          true,
        );
        s.ttl = 0;
      }
    }
    this.shots = this.shots.filter((s) => s.ttl > 0);
    this.outcome = finalState(this);
  }
}
