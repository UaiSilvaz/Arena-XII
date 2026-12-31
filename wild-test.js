import { spawn } from "./inventory.js";
import { seedGame } from "./game.js";
seedGame(827132);
import { Game, draw, dist } from "./game.js";
import assert from "node:assert/strict";
for (let index = 0; index < 3; index++) {
  let roster = draw(index === 2 ? 48 : 24),
    p = roster[3],
    q = roster[6],
    g = new Game(roster, p, 1800, () => {}, index);
  const tick = (n = 1) => {
    for (let i = 0; i < n; i++) g.step(1 / 30);
  };
  const move = (o, x = 0, z = 0) => {
    Object.assign(p, { x: o.x + x, z: o.z + z, vx: 0, vz: 0 });
    tick();
  };
  let tree = g.objects.find((o) => o.type === "pine");
  move(tree, 0, tree.r + 0.55);
  g.climb(p);
  tick(35);
  assert(p.lift > 3 && p.hidden);
  g.climb(p);
  tick(21);
  assert.equal(p.lift, 0);
  let b = g.bushes.at(-1);
  move(b);
  p.crouch = true;
  tick();
  assert(p.hidden);
  p.crouch = false;
  tick();
  assert(!p.hidden);
  let rock = g.objects.find((o) => o.type === "rock");
  let a = { x: rock.x - rock.r - 1, z: rock.z },
    t = { x: rock.x + rock.r + 1, z: rock.z };
  assert.equal(g.canSee(a, t), false);
  let c = g.caves[0];
  move(c, 0, 1);
  for (let j = 0; j < 300; j++) g.step(1 / 30, { z: -1 });
  assert(!p.cave && p.z < g.caves[1].z);
  p.vx = p.vz = 0;
  move({ x: 0, z: 0 });
  g.jump(p);
  tick(10);
  assert(p.height > 1.5);
  tick(14);
  assert.equal(p.height, 0);
  g.time = 20;
  let fire = g.swarms[0];
  fire.x = 0;
  fire.z = 0;
  tick(3);
  assert(p.burn && p.hp < 100);
  let r = g.rivers[0];
  move(
    Array.from({ length: 80 }, (_, i) => g.world(g.channel(r, i), i)).find(
      (pt) => g.region(pt) === "Rio",
    ),
  );
  assert(p.swim && !p.burn);
  let energy = p.en;
  tick(6);
  assert(p.en < energy);
  move({ x: 0, z: 0 });
  g.damage(p, 18, { ...q, weapon: 1 });
  assert(p.bleed > 0);
  g.take(p, spawn(g, p, "bandage"));
  g.use(p, 6);
  assert.equal(p.bleed, 0);
  console.log(g.arena.name, g.loot.length, "itens", g.caves.length, "cavernas");
}
{
  const players = draw(),
    p = players[0],
    q = players[1],
    g = new Game(players, p, 1800, () => {}, 1);
  g.time = 24;
  g.take(p, spawn(g, p, "battle_axe"));
  p.angle = 0;
  q.x = p.x;
  q.z = p.z + 1.7;
  q.think = 2;
  q.goal = q;
  g.attack(p);
  assert(p.pending);
  assert.equal(q.hp, 100);
  for (let i = 0; i < 9; i++) g.step(1 / 30);
  assert(q.hp < 100 && q.bleed > 0);
  console.log("Dano sincronizado");
}
