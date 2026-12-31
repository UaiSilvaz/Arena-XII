import { draw, seedGame, Game } from "./game.js";
import assert from "node:assert/strict";
for (let i of Array.from({ length: 18 }, (_, i) => i)) {
  seedGame(12345 + i);
  let players = draw(i === 2 ? 48 : 24),
    g = new Game(players, null, i === 0 ? 1800 : 390, () => {}, i, {
      history: i < 3,
    });
  let now = performance.now();
  while (!g.outcome && g.time < g.duration + 150) g.step(1 / 30);
  console.log(
    i,
    Math.floor(g.time),
    g.outcome,
    g.live,
    Math.round(performance.now() - now),
    "ms CPU",
  );
  assert(g.outcome);
  assert.equal(new Set(g.dead.map((p) => p.id)).size, players.length - g.live);
  assert(players.every((p) => Number.isFinite(p.x + p.z + p.hp + p.alt)));
  assert(g.outcome === ["pair", "interrupted"][i] || (i > 1 && g.live <= 1));
}
