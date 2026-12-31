import { Game, draw, seedGame } from "./game.js";
import { water, liquid, spokeDistance, alt } from "./land.js";
import { gather, breakPact } from "./survival.js";
import { direct } from "./director.js";
import assert from "node:assert/strict";
const dt = 1 / 30;
function game(index, d = 0, n = 24) {
  seedGame(234 + index);
  const roster = draw(n),
    p = roster[d * 2];
  const g = new Game(roster, p, 3600, () => {}, index);
  return { roster, p, g };
}
for (const [index, d] of [
  [0, 10],
  [2, 4],
  [7, 11],
  [3, 5],
]) {
  const { g, p } = game(index, d);
  const tree = g.objects.find(
    (o) =>
      o.type === "pine" &&
      !water(g, o) &&
      !g.block({ x: o.x, z: o.z + 2.7 }, 0.8) &&
      !water(g, { x: o.x, z: o.z + 2.7 }) &&
      Math.abs(alt(g, o.x, o.z) - alt(g, o.x, o.z + 2.7)) < 0.55,
  );
  Object.assign(p, { x: tree.x, z: tree.z + 2.65 });
  for (let i = 0; i < 62; i++) g.step(dt, { z: -1 });
  assert.equal(p.tree, tree);
  assert(p.lift > 3.5 && p.hidden);
  for (let i = 0; i < 33; i++) g.step(dt, { z: 1 });
  assert(!p.tree && p.lift === 0 && p.z > tree.z + 1.5);
  assert(!g.objects.some((o) => index === 3 && Math.hypot(o.x, o.z) < 48));
}
console.log("Subida e descida somente com movimento em quatro mapas");
for (const size of [24, 48]) {
  const { g, p } = game(1, 11, size);
  for (const q of g.starts) {
    assert.equal(water(g, q), 0);
    assert(spokeDistance(q.x, q.z) > 3.99);
  }
  assert(!g.objects.some((o) => Math.hypot(o.x, o.z) < 66));
  for (let i = 0; i < 12; i++)
    for (let r = 30; r < 62; r += 0.5) {
      const a = (i * Math.PI) / 6;
      assert.equal(water(g, { x: r * Math.sin(a), z: r * Math.cos(a) }), 0);
    }
  let struggling = false;
  for (let j = 0; j < 260 && p.x > 1.5; j++) {
    g.step(dt, { x: -1 });
    struggling ||= p.struggle;
  }
  assert(struggling && p.alive && water(g, p) === 0 && p.x < 1.6);
  for (let i of [0, 299.9, 300, 600, 900, 1200, 3000, 3300]) {
    g.time = i;
    direct(
      g,
      dt,
      (a) => a[0],
      (a, b) => (a + b) / 2,
    );
    assert.equal(g.hour, Math.floor(i / 300) % 12);
  }
}
console.log(
  "24 e 48 pedestais, 12 passarelas, travessia do D12, setores de cinco minutos",
);
{
  const { g, p, roster } = game(0, 2);
  g.time = 22;
  g.cast(p);
  assert(p.charged);
  p.skill = 0;
  g.cast(p);
  assert(g.traps.some((o) => o.electric));
  const q = roster[0];
  Object.assign(q, { x: p.x, z: p.z + 1 });
  g.step(dt);
  assert(q.hp < 100 && q.root > 1);
  g.link(p, q);
  breakPact(g, p);
  assert(!p.ally && q.memory.includes(p.id));
  p.renown = 27;
  g.nextGift = g.time;
  g.step(dt);
  assert(g.cargo);
  const id = g.serial;
  for (let i = 0; i < 95; i++) g.step(dt);
  assert(!g.cargo && g.serial > id);
}
{
  const { g, p } = game(0, 3);
  Object.assign(p, { x: g.lake.x, z: g.lake.z + 28, food: 55, water: 44 });
  liquid(g, p, dt);
  assert(p.raw && p.wade);
  g.loot = [];
  gather(g, p);
  assert(p.food > 55);
  g.use(p, 4);
  assert(p.poison > 0 && p.water > 44);
  Object.assign(p, { ...g.bushes[0], crouch: true });
  g.step(dt);
  gather(g, p);
  g.step(dt);
  assert(p.concealed);
  p.crouch = false;
  g.step(dt, { x: 1, run: true });
  g.step(dt, { x: 1, run: true });
  assert(!p.concealed);
}
console.log(
  "Descarga, traição, patrocínio, pesca à mão, intoxicação e camuflagem",
);
