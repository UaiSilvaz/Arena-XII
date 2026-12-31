import { Game, draw, seedGame } from "./game.js";
import { alt, traverse, underground, onBridge, water } from "./land.js";
import { strike } from "./combat.js";
import { spawn } from "./inventory.js";
import assert from "node:assert/strict";
let portals = 0;
for (let index = 0; index < 18; index++) {
  seedGame(7129 + index);
  const players = draw(index === 2 ? 48 : 24),
    p = players[0];
  const g = new Game(players, p, 1800, () => {}, index);
  const h = g.heights;
  assert(
    ![...g.objects, ...g.bushes].some((o) => onBridge(g, o, o.r)),
    "obstáculo na ponte",
  );
  for (const b of g.bridges) {
    for (let u = -b.r.width - 3; u <= b.r.width + 3; u += 0.5) {
      const q = g.world(g.channel(b.r, b.t) + u, b.t);
      assert.equal(water(g, q), 0, "água na ponte");
      assert.equal(g.region(q), "Ponte");
    }
  }
  for (let i = 0; i < h.length; i++) {
    assert(Number.isFinite(h[i]));
    if (i >= 251) assert(h[i] - h[i - 251] <= 1.311, "dobra na câmera");
    if (i % 251) assert(Math.abs(h[i] - h[i - 1]) <= 2.671, "degrau lateral");
  }
  for (const m of g.caves) {
    portals++;
    assert(Math.abs(alt(g, m.x, m.z)) < 0.04, "altura da soleira");
    assert(Math.abs(underground(m.tunnel, m.z)) < 0.001);
    p.x = m.x;
    p.z = m.z + 1.05 * m.sign;
    p.jump = 0;
    p.tree = null;
    p.cave = undefined;
    let prev = alt(g, p.x, p.z);
    for (let j = 0; j < 460; j++) {
      const z = p.z;
      p.z -= m.sign * 0.1;
      traverse(g, p, p.x, z, 1 / 30);
      assert(Math.abs(p.alt - prev) < 0.17, "descontinuidade");
      if (j === 220) assert.equal(p.cave, m.tunnel);
      prev = p.alt;
    }
    assert(!p.cave);
  }
}
console.log(portals, "travessias em 18 mapas, sem inversão da superfície");
function fixture() {
  seedGame(17383);
  const players = draw(),
    [p, q] = players;
  const g = new Game(players, p, 1800, () => {}, 0);
  g.time = 27;
  p.x = q.x = 0;
  p.z = 10;
  q.z = 11.65;
  p.angle = 0;
  q.angle = Math.PI;
  g.take(p, spawn(g, p, "longsword"));
  return { p, q, g };
}
for (const strong of [false, true]) {
  const { p, q, g } = fixture();
  g.attack(p, strong);
  assert(p.pending && p.pending.strong === strong);
  assert.equal(q.hp, 100);
  g.time = p.pending.at;
  g.contact(p);
  assert(q.hp < 100 && q.forceZ > 0);
  assert.equal(q.impact.kind, strong ? "heavy" : "hit");
}
{
  const { p, q, g } = fixture();
  q.guard = true;
  q.blockStart = g.time - 0.1;
  strike(g, p, q, 24, { chain: 1 });
  assert.equal(q.hp, 100);
  assert.equal(q.impact.kind, "parry");
  assert(p.stagger > 0);
  g.attack(q);
  assert(q.pending.counter);
}
{
  const { p, q, g } = fixture();
  q.guard = true;
  q.angle = 0;
  q.blockStart = g.time - 0.08;
  strike(g, p, q, 24, { chain: 1 });
  assert(q.hp < 80);
}
{
  const { p, q, g } = fixture();
  q.guard = true;
  q.en = 16;
  strike(g, p, q, 24, { chain: 1, strong: true });
  assert.equal(q.impact.kind, "break");
  assert(!q.guard);
}
{
  const { p, q, g } = fixture();
  for (let i = 1; i <= 3; i++) {
    p.cd = 0;
    g.attack(p);
    assert.equal(p.pending.chain, i);
    g.time = p.pending.at;
    g.contact(p);
    g.time += 0.78;
  }
  assert.equal(q.impact.kind, "finish");
}
{
  const { p, q, g } = fixture();
  p.dash = -1;
  g.attack(p, true);
  g.step(1 / 30, { dodge: true });
  assert(!p.pending);
  assert.equal(q.hp, 100);
}
console.log(
  "Golpes normal e forte, aparo, contra-ataque, ataque pelas costas, guarda rompida, sequência e esquiva OK",
);
