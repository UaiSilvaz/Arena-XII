import { find, spawn } from "./inventory.js";

export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function fieldAction(g, p) {
  if (p.tree || p.swim || p.cave) return "";
  if (p.d === 3 && p.wade && p.food < 96 && !(p.nextCatch > g.time))
    return "Pescar à mão";
  if (p.crouch && (p.bush || p.wade || g.block(p, 1.1)) && !(p.paint > g.time))
    return "Aplicar lama e folhas";
  return "";
}
export function gather(g, p) {
  const item = g.nearest(p, g.loot, 2.7);
  if (item) return g.take(p, item);
  const action = fieldAction(g, p);
  if (!action) return;
  if (action === "Pescar à mão") {
    p.food = Math.min(100, p.food + 19);
    p.nextCatch = g.time + 35;
  } else p.paint = g.time + 100;
  if (p === (g.local || g.human)) g.notify(action);
}
export function technician(g, p) {
  if (p.charged) {
    g.traps.push({ x: p.x, z: p.z, cave: p.cave, p, electric: true });
    p.charged = false;
    p.renown += 2;
    return;
  }
  const mine =
    !p.cave &&
    g.mapId !== 3 &&
    g.starts.find((o) => !o.spent && distance(p, o) < 2.6);
  if (mine) {
    mine.spent = true;
    p.charged = true;
    p.skill = 3;
    return;
  }
  let count = g.traps.length;
  g.traps = g.traps.filter(
    (t) => p.cave !== t.cave || distance(t, p) > 12 || t.p === p,
  );
  if (count > g.traps.length) {
    p.charged = true;
    p.skill = 3;
  } else {
    p.skill = 0;
    if (p === (g.local || g.human))
      g.notify("Aproxime-se de uma plataforma ou armadilha");
  }
}
export function breakPact(g, p) {
  if (!p.ally) return;
  const betrayed = p.ally;
  if (betrayed.trust > 0.19 && distance(p, betrayed) < 10) {
    p.renown = Math.max(0, p.renown + (p.kills > 0 ? 2 : -3));
    betrayed.enemy = p;
    betrayed.fear = 1;
    betrayed.memory.push(p.id);
    p.truceEnd = betrayed.truceEnd = g.time + 35;
  }
  g.unlink(p);
}
export function expedition(g, p, dt) {
  const silent = p.d === 10 && (p.bush || p.land === "Floresta");
  if (p.swim || p.running || p.pending) p.paint = 0;
  p.concealed = !!(
    p.paint > g.time &&
    p.crouch &&
    !p.moving &&
    !p.pending &&
    (p.bush || p.wade || g.block(p, 1.1))
  );
  if (p.concealed) p.hidden = true;
  p.camping = p.hidden && !p.moving ? (p.camping || 0) + dt : 0;
  if (p.camping > 12) p.renown = Math.max(0, p.renown - dt * 0.32);
  if (
    p.running &&
    p.travelSpeed > 3 &&
    !p.cave &&
    !p.swim &&
    !silent &&
    !(p.printAt > g.time)
  ) {
    p.printAt = g.time + 0.26;
    g.tracks.push({
      x: p.x,
      z: p.z,
      angle: Math.atan2(p.vx, p.vz),
      at: g.time,
      wet: p.wet > 0.3 || p.wade,
      side: (p.foot = -(p.foot || 1)),
    });
    if (!(p.rustle > g.time)) {
      p.rustle = g.time + 2.4;
      g.noises.push({
        x: p.x,
        z: p.z,
        from: p.id,
        cave: p.cave,
        until: g.time + 2.4,
        birds: !!p.bush || p.land === "Floresta",
      });
    }
  }
  if (p.d === 3 && (g.temp >= 34 || p.alt > 9) && p.moving)
    p.en = Math.max(0, p.en - 3 * dt);
  if (
    p.struggle &&
    p.ally?.alive &&
    !p.ally.struggle &&
    distance(p, p.ally) < 2.8 &&
    p.ally.en > 15
  ) {
    p.waterSpeed = Math.max(p.waterSpeed, 1.4);
    p.drain = 2.5;
    p.ally.en -= dt * 3;
    if (!(p.lastRescue > g.time)) {
      p.ally.renown += 4;
      p.lastRescue = g.time + 30;
    }
  }
  if (p.raw && p.water < 24 && !p.bag[4] && p !== g.human && p !== g.remote)
    drink(g, p);
}
export function drink(g, p) {
  if (!p.raw || p.water > 96 || p.sickUntil > g.time) return false;
  p.water = Math.min(100, p.water + 35);
  p.sickUntil = g.time + 14;
  if (p.d !== 10 && p.d !== 8) {
    p.poison = Math.max(5, p.poison || 0);
    p.slow = 3;
    p.food = Math.max(0, p.food - 12);
    if (p === (g.local || g.human)) g.notify("Água contaminada • intoxicação");
  }
  return true;
}
export function broadcast(g, live, rnd, signal) {
  const t = g.time;
  while (g.tracks.length && g.tracks[0].at < t - 10) g.tracks.shift();
  if (t > g.last + 75 && t > (g.intervention || 0) && g.mapId !== 1) {
    const target = live
      .filter((o) => !o.cave)
      .sort((a, b) => b.camping - a.camping || b.renown - a.renown)[0];
    if (target) {
      signal(g, g.phase % 2 ? "fire" : "tracker_jackers", target);
      g.intervention = t + 65;
    }
  }
  if (g.cargo && t >= g.cargo.lands) {
    spawn(g, g.cargo, g.cargo.key);
    g.cargo = null;
  }
  if (t <= g.nextGift) return;
  const winner = live
    .filter((p) => !p.cave && !p.swim && !p.tree)
    .sort((a, b) => b.renown - a.renown || b.kills - a.kills)[0];
  if (!winner) {
    g.nextGift = t + 5;
    return;
  }
  const key =
    winner.hp < 70 || winner.burn > 0
      ? "medkit"
      : winner.water < 50
        ? "canteen"
        : !winner.weapon && winner.renown >= 12
          ? "knife"
          : "food";
  g.cargo = { x: winner.x, z: winner.z, lands: t + 3, key };
  const credit = Math.min(1, winner.renown / 20);
  g.nextGift = t + rnd(85, 116) - 36 * credit;
  winner.renown = Math.max(0, winner.renown - 5 + credit * 2);
  g.notify("Patrocínio • " + winner.name, { gift: true });
}
export function traceFX(c, g, f, X, Y, k, w, h) {
  c.save();
  for (const p of g.tracks) {
    let age = g.time - p.at;
    if (
      age > (p.wet ? 10 : 5) ||
      Math.abs(p.x - f.x) > 30 ||
      Math.abs(p.z - f.z) > 26
    )
      continue;
    c.save();
    c.translate(X(p), Y(p));
    c.scale(k, k * 0.707);
    c.rotate(-p.angle);
    c.fillStyle = p.wet ? "#2b1f16bb" : "#28190882";
    c.globalAlpha = 1 - age / (p.wet ? 10 : 5);
    c.beginPath();
    c.ellipse(p.side * 0.16, 0, 0.083, 0.173, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  for (const o of g.noises)
    if (o.birds && o.until > g.time) {
      const t = 2.4 - o.until + g.time;
      c.strokeStyle = "#141722";
      c.lineWidth = 2;
      for (let j = 0; j < 4; j++) {
        const x = X(o) + (j - 1.4) * k * t,
          y = Y(o) - (2 + 3 * t + Math.sin(j * 3.5)) * k;
        const up = Math.cos(16 * t + j) * k * 0.18;
        c.beginPath();
        c.moveTo(x - 0.29 * k, y - up);
        c.lineTo(x, y);
        c.lineTo(x + 0.29 * k, y - up);
        c.stroke();
      }
    }
  for (const o of g.traps)
    if (!o.cave && (o.p === f || f.d === 2) && distance(o, f) < 13) {
      c.beginPath();
      c.ellipse(X(o), Y(o), 1.5 * k, 1.06 * k, 0, 0, Math.PI * 2);
      c.strokeStyle = o.electric ? "#76dcff" : "#d29b50";
      c.stroke();
    }
  if (g.cargo) {
    const o = g.cargo,
      y = Y(o) - (o.lands - g.time) * k * 3.8,
      x = X(o);
    c.translate(x, y);
    c.scale(k, k);
    c.rotate(0.12 * Math.sin(g.time * 4));
    c.strokeStyle = "#effbffbb";
    c.lineWidth = 0.024;
    for (let j = -3; j <= 3; j++) {
      c.beginPath();
      c.moveTo(j * 0.36, -1.74);
      c.lineTo(0, 0);
      c.stroke();
    }
    for (let i = 0; i < 6; i++) {
      c.fillStyle = ["#a9b4c3", "#f7f9ff", "#cad9df"][i % 3];
      c.beginPath();
      c.ellipse(
        (i - 2.5) * 0.38,
        -1.74,
        0.245,
        0.86 - 0.072 * (i - 2.5) ** 2,
        0,
        Math.PI,
        Math.PI * 2,
      );
      c.fill();
    }
    c.fillStyle = "#78828c";
    c.fillRect(-0.24, -0.28, 0.48, 0.42);
    c.fillStyle = "#ffd686";
    c.fillRect(-0.04, -0.28, 0.08, 0.42);
  }
  c.restore();
}
