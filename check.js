import assert from "node:assert/strict";
import { Game, draw, seedGame, lottery, dist } from "./game.js";
import { signal, direct, finalState, eventNames } from "./director.js";
import { liquid, water, alt, traverse } from "./land.js";
import { actor, animate } from "./survivors.js";
import * as I from "./inventory.js";
import { model } from "./gear.js";
import * as T from "three";
for (let size of [24, 48])
  for (let seed = 1; seed <= 1000; seed++) {
    seedGame(100003 * seed + 17);
    let a = lottery(0);
    seedGame(100003 * seed + 17);
    let b = lottery(1);
    assert.equal(a + 1, b);
    let roster = draw(size);
    assert.equal(roster[b].d, a / 2);
    assert.equal(new Set(roster.map((p) => p.name)).size, size);
    assert(roster.every((q) => q.bag.every((n) => n === 0)));
    assert.equal(new Set(roster.map((p) => p.face)).size, size);
  }
console.log("4000 composições verificadas");
let g, p, q;
for (let i = 0; i < 18; i++) {
  seedGame(216793 + i);
  let roster = draw(i === 2 ? 48 : 24);
  p = roster[0];
  g = new Game(roster, p, 1800, () => {}, i);
  assert.equal(roster.length, g.spec.participant_count);
  assert(roster.every((p) => !p.gear.length && !p.mass && !p.weapon));
  assert(g.tunnels.length >= 3);
  for (let b of g.bridges) assert(!water(g, b));
  let heights = [...g.heights];
  assert(heights.some((h) => h > 2));
  for (let j = 0; j < 35; j++) g.step(1 / 30);
  assert(g.r === 245);
}
console.log("18 layouts completos");
let players = draw(48);
p = players[0];
q = players[1];
g = new Game(players, p, 1800, () => {}, 0);
let item = (k, n) => {
  let i = I.spawn(g, p, k, n);
  assert(g.take(p, i), k);
  return i;
};
let pack = item("large_pack"),
  bow = item("bow"),
  quiver = item("quiver"),
  ammo = item("arrows", 8),
  rope = item("rope"),
  food = item("food", 5);
assert.equal(food.parent, pack.uid);
for (let j = 0; j < 20; j++) {
  assert(I.equip(g, p, bow));
  assert.equal(bow.slot, "back_weapon");
  assert(I.equip(g, p, bow));
  assert.equal(bow.slot, "hand_l");
  I.discard(g, p, bow);
  assert(g.take(p, bow));
  I.discard(g, p, pack);
  assert(pack.children.includes(rope) && pack.children.includes(food));
  assert(!p.gear.includes(food) && !p.gear.includes(rope));
  assert(g.take(p, pack));
  assert.equal(p.gear.length, 6);
  assert(!g.take(p, pack));
  assert.equal(
    new Set([...p.gear, ...g.loot].map((x) => x.uid)).size,
    p.gear.length + g.loot.length,
  );
}
g.time = 22;
g.attack(p);
g.contact(p);
assert.equal(p.arrowCount, 7);
assert.equal(g.shots.length, 1);
console.log("20 ciclos de arco e mochila, munição e conservação de objetos");
for (let k of I.tags) {
  let asset = model(k);
  assert(asset.children.length);
  asset.traverse((o) => {
    if (o.isMesh) {
      assert(o.material.isMeshStandardMaterial);
      assert(o.geometry.attributes.position.array.every(Number.isFinite));
    }
  });
}
for (let person of players) {
  let a = actor(person, new T.Texture(), new T.Texture());
  for (let gesture = 0; gesture < 9; gesture++) {
    Object.assign(person, {
      swim: gesture === 5,
      scramble: gesture === 4,
      running: gesture === 2,
      crouch: gesture === 3,
      sleeping: gesture === 8,
      vx: gesture === 2 ? 8 : 0,
      motionTime: gesture === 6 ? 2 : 0,
      guard: gesture === 7,
    });
    animate(a, person, 2.2, 0.05);
    a.root.updateMatrixWorld(true);
    a.root.traverse((o) =>
      assert(o.matrixWorld.elements.every(Number.isFinite)),
    );
  }
}
console.log(
  "35 modelos, 48 personagens × 9 poses sem transformações inválidas",
);
for (let body of [0, 6, 12]) {
  let t = players[body],
    r = g.rivers[0],
    v = Array.from({ length: 180 }, (_, i) => i - 90).find(
      (v) => g.region(g.world(g.channel(r, v), v)) === "Rio",
    );
  Object.assign(t, g.world(g.channel(r, v) + r.width - 0.5, v));
  liquid(g, t, 1 / 30);
  assert(t.wade);
  Object.assign(t, g.world(g.channel(r, v), v));
  t.diveKey = true;
  liquid(g, t, 1 / 30);
  assert(t.swim);
  assert.equal(t.struggle, body === 0);
  assert.equal(t.dive, body === 6);
  Object.assign(t, { x: 0, z: 0 });
  liquid(g, t, 1 / 30);
  assert(!t.swim);
}
for (let c of g.tunnels) {
  p.x = c.x;
  p.z = c.z + 24;
  for (let j = 0; j < 480; j++) {
    let z = p.z;
    p.z -= 0.1;
    traverse(g, p, p.x, z, 1 / 30);
    assert(dist(p, { x: c.x, z }) < 0.101);
    if (j === 239) assert(p.cave === c && p.alt < -5);
  }
  assert(!p.cave);
}
g.next = Infinity;
for (let id of Object.keys(eventNames)) {
  signal(g, id, p);
  g.time += 3.1;
  direct(
    g,
    1 / 30,
    (arr) => arr[0],
    () => 0,
  );
  assert(!g.warnings.some((e) => e.id === id));
}
console.log("Água, cavernas e 28 intervenções processadas");
for (let mode of [false, true])
  for (let id of [0, 1, 2]) {
    let a = {
      spec: { edition: [74, 75, 50][id] },
      historyMode: mode,
      live: 2,
      progress: 0.5,
    };
    assert.equal(finalState(a), mode ? ["pair", "interrupted", ""][id] : "");
  }
console.log("Histórico e livre");
const levels = ["low", "normal", "high"].map((scarcity) => {
  seedGame(314159);
  const players = draw(),
    p = players[0],
    q = players[1];
  const g = new Game(players, p, 1800, () => {}, 0, {
    scarcity,
    friendlyFire: scarcity === "high",
  });
  const n = g.loot.length;
  g.time = 24;
  g.take(p, I.spawn(g, p, "battle_axe"));
  p.angle = 0;
  q.x = p.x;
  q.z = p.z + 1.7;
  q.think = 2;
  q.goal = q;
  g.link(p, q);
  assert.equal(p.ally, q);
  g.attack(p);
  for (let i = 0; i < 9; i++) g.step(1 / 30);
  assert.equal(q.hp < 100, scarcity === "high");
  return n;
});
assert(levels[0] > levels[1] && levels[1] > levels[2]);
console.log("Escassez e fogo amigo", levels);
