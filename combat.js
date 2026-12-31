// All combat clocks use simulation seconds. Cosmetic effects never draw game RNG.
const clamp = (x) => Math.max(0, Math.min(1, x));
export function prepare(g, p, heavy) {
  const type = p.weapon;
  const strong = !!heavy,
    counter = p.riposte > g.time && !strong && type !== 3;
  const cost = strong ? (type === 3 ? 15 : 20) : 5;
  if (p.en < cost || p.dash > 0) return;
  const chain =
    !strong && !counter && type !== 3 && p.lastHit > g.time - 1.52
      ? ((p.chain || 0) % 3) + 1
      : 1;
  const ender = chain === 3;
  const wind = counter
    ? 0.08
    : strong
      ? [0.34, 0.36, 0.46, 0.55][type]
      : [0.13, 0.12, 0.235, 0.29][type];
  const duration = wind + (strong ? 0.44 : [0.23, 0.24, 0.355, 0.4][type]);
  p.combo = 1 - (p.combo || 0);
  p.en -= cost;
  p.reveal = 3;
  p.motionTime = g.time;
  p.swing = duration;
  p.windup = wind;
  p.motionDuration = duration;
  p.heavy = strong;
  p.finisher = ender || counter;
  p.pending = {
    weapon: type,
    at: g.time + wind,
    angle: p.angle,
    strong,
    counter,
    ender,
    chain,
  };
  p.cd = Math.max(
    duration,
    (p.cdBase || 0.56) * (strong ? 1.46 : counter ? 0.74 : 1),
  );
  p.riposte = 0;
  return true;
}
function impact(g, p, kind, angle) {
  p.impact = { kind, at: g.time, angle };
}
export function strike(g, p, q, n, move, ranged = false) {
  if (q.drone) {
    g.damage(q, n, p);
    return;
  }
  if (q.dash > 0 || q.immune > 0) return;
  const theta = ranged ? move.angle : Math.atan2(q.x - p.x, q.z - p.z);
  const front = Math.cos(theta - q.angle) < -0.12;
  let defending = q.guard && front && q.en > 2;
  if (
    defending &&
    !ranged &&
    q.blockStart != null &&
    g.time - q.blockStart <= 0.185 &&
    q.en >= 6
  ) {
    q.en -= 6;
    q.riposte = g.time + 0.75;
    q.cd = 0;
    p.stagger = 0.39;
    p.pending = null;
    p.swing = 0;
    p.motionTime = null;
    p.cd = Math.max(0.5, p.cd);
    impact(g, q, "parry", theta);
    return;
  }
  let kind = move.counter
    ? "counter"
    : move.strong
      ? "heavy"
      : move.ender
        ? "finish"
        : "hit";
  if (defending) {
    q.en = Math.max(
      0,
      q.en - (move.strong ? 34 : 11) * (q.active === "shield" ? 0.55 : 1),
    );
    if (q.en === 0) {
      q.guard = defending = false;
      q.stagger = 0.43;
      kind = "break";
    } else kind = "block";
  }
  const guard = q.guard,
    hp = q.hp;
  q.guard = defending;
  g.damage(q, n, p);
  q.guard = guard;
  if (hp <= q.hp && !defending) return;
  impact(g, q, kind, theta);
  if (!ranged) {
    p.chain = move.chain;
    p.lastHit = g.time;
    const speed = defending
      ? 1.8
      : move.strong
        ? 8.4
        : move.ender || move.counter
          ? 6.1
          : 2.35;
    q.forceX = Math.sin(theta) * speed;
    q.forceZ = Math.cos(theta) * speed;
    if (!defending && (move.strong || move.ender || move.counter)) {
      q.stagger = Math.max(0.25, q.stagger || 0);
      q.pending = null;
      q.motionTime = null;
      q.swing = 0;
    }
  }
}
export function combatOverlay(c, p, t, x, y, scale, label, focus) {
  const a = Math.PI / 2 - p.angle,
    j = p.pending;
  const arc = (radius, start, end, col, width, dy = 0) => {
    c.beginPath();
    c.ellipse(x, y + dy, radius, radius * 0.707, 0, start, end);
    c.strokeStyle = col;
    c.lineWidth = width;
    c.stroke();
  };
  c.save();
  c.lineCap = "round";
  if (p.guard)
    arc(
      scale * 1.27,
      a - 1.18,
      a + 1.18,
      t - p.blockStart < 0.185 ? "#f7f4c5" : "#9cceefaa",
      3,
      -0.42 * scale,
    );
  if (p.riposte > t && p === focus)
    label("CONTRA-ATAQUE", x, y + scale * 1.52, "#90ecff", 16);
  if (j?.strong) {
    const k = clamp(1 - (j.at - t) / p.windup),
      r = scale * (p.weapon === 3 ? 3.9 : p.reach + 0.47);
    const angle = Math.PI * 0.5 - j.angle,
      spread = p.weapon === 3 ? 0.09 : 0.98;
    c.beginPath();
    c.moveTo(x, y);
    c.ellipse(x, y, r, r * 0.707, 0, angle - spread, angle + spread);
    c.closePath();
    c.fillStyle = p === focus ? "#ffdf7322" : "#df4c332e";
    c.fill();
    arc(
      r,
      angle - spread,
      angle - spread + 2 * k * spread,
      p === focus ? "#ffe58c" : "#ff7453",
      2.5,
    );
  }
  if (p.motionTime != null && p.weapon !== 3 && p.swing > 0) {
    let u = (t - p.motionTime - p.windup + 0.095) / 0.28;
    if (u > 0 && u < 1) {
      const dir = p.combo ? 1 : -1;
      const r = scale * Math.min(p.reach + (p.heavy ? 0.45 : 0), 4.8),
        trail = p.heavy ? 1.6 : 1.19;
      const color = p.finisher ? "#ffe696" : p.heavy ? "#ffb558" : "#edf8fc";
      const head = (u - 0.36) * 2.45;
      for (let i = 0; i < 13; i++) {
        const mid = a + dir * (head - i * 0.097 * trail);
        c.globalAlpha = Math.sin(u * Math.PI) * (1 - i / 13) * 0.85;
        arc(
          r * (0.96 - 0.008 * i),
          mid - 0.075,
          mid + 0.075,
          color,
          Math.max(1, scale * (p.heavy ? 0.16 : 0.09) * (1 - i / 13)),
          -scale * 0.85,
        );
      }
    }
  }
  c.restore();
  const hit = p.impact;
  if (!hit || t - hit.at > 0.58) return;
  const k = clamp((t - hit.at) / 0.35),
    block = ["block", "parry"].includes(hit.kind);
  c.save();
  c.translate(x, y - scale * 0.94);
  c.globalAlpha = 1 - k;
  c.strokeStyle = block ? "#bceaff" : "#ffcf86";
  c.lineWidth = 2;
  for (let i = 0; i < (block ? 19 : 11); i++) {
    const a = i * 2.4 + hit.angle,
      r = (0.16 + Math.sqrt(k) * (0.77 + 0.44 * Math.sin(i * 9))) * scale;
    c.beginPath();
    c.moveTo(Math.sin(a) * r, Math.cos(a) * r * 0.76 + scale * k * k * 0.52);
    c.lineTo(
      Math.sin(a) * r * 0.69,
      Math.cos(a) * r * 0.52 + scale * k * k * 0.52,
    );
    c.stroke();
  }
  c.restore();
  const note = {
    parry: "APARO",
    block: "BLOQUEIO",
    break: "GUARDA ROMPIDA",
    finish: "3º GOLPE",
    counter: "CONTRA-ATAQUE",
    heavy: "GOLPE FORTE",
  }[hit.kind];
  if (note)
    label(
      note,
      x,
      y - scale * 1.46 - 15 * k,
      block ? "#a4efff" : "#ffcb73",
      15,
    );
}
