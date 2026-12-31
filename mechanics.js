import { Game, draw, GRACE, dist } from "./game.js";
import assert from "node:assert/strict";
for (let d = 0; d < 12; d++) {
  const players = draw(),
    p = players[2 * d],
    q = players[2 * d + 1],
    g = new Game(players, p, 1800, () => {}, 14, { shrink: true });
  assert.equal(p.face, 2 * d);
  assert.equal(q.face, 2 * d + 1);

  g.time = GRACE + 1;
  q.x = p.x + 1;
  q.z = p.z;
  p.hp = 51;
  g.cast(p);
  assert(p.skill > 0);
  assert.equal(p.apt, q.apt);
  const water = g.world(g.channel(g.rivers[0], 51), 51);
  if (g.region(water) === "Rio") {
    Object.assign(p, water);
    p.water = 10;
    g.step(1 / 30);
    assert(p.water > 10);
  }
  const lava = g.zones.find((o) => o.type === "Lava");
  p.x = lava.x;
  p.z = lava.z;
  p.immune = 0;
  p.dash = 0;
  p.shield = 0;
  let hp = p.hp;
  g.step(1 / 30);
  assert(p.hp < hp);
  g.time = 60;
  g.patrol(1 / 30);
  let drone = g.drones[0];
  assert(drone.alive);
  g.damage(drone, 43, p);
  assert(!drone.alive);
  assert(g.loot.some((l) => l.key === "small_pack" && dist(l, drone) < 0.1));
}
console.log("12 distritos verificados");
