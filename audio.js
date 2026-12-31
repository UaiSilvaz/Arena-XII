// Physical layers: filtered transients, resonating bodies, and environmental tails.
const range = (a, b) => a + Math.random() * (b - a);
let ac,
  master,
  fx,
  reverb,
  noise,
  loops = [],
  prev = {},
  tracked = new Map(),
  next = {},
  last = 0,
  level = 0.5;
export function setVolume(v) {
  level = v;
  if (master) master.gain.setTargetAtTime(v, ac.currentTime, 0.025);
}
export function unlock(v = level) {
  setVolume(v);
  if (ac) {
    if (ac.state === "suspended") ac.resume();
    return;
  }
  if (!window.AudioContext) return;
  ac = new AudioContext();
  master = ac.createGain();
  master.gain.value = v;
  let compressor = ac.createDynamicsCompressor();
  compressor.threshold.value = -15;
  compressor.ratio.value = 5;
  master.connect(compressor);
  compressor.connect(ac.destination);
  fx = ac.createGain();
  fx.connect(master);
  let conv = ac.createConvolver();
  reverb = ac.createGain();
  reverb.gain.value = 0.06;
  let impulse = ac.createBuffer(
    2,
    Math.floor(ac.sampleRate * 2.2),
    ac.sampleRate,
  );
  for (let ch = 0; ch < 2; ch++) {
    let data = impulse.getChannelData(ch);
    for (let j = 0; j < data.length; j++)
      data[j] =
        j < 0.03 * ac.sampleRate
          ? 0
          : range(-1, 1) * Math.pow(1 - j / data.length, 4);
  }
  conv.buffer = impulse;
  fx.connect(reverb);
  reverb.connect(conv);
  conv.connect(master);
  noise = ac.createBuffer(1, ac.sampleRate * 5, ac.sampleRate);
  let n = noise.getChannelData(0);
  for (let j = 0; j < n.length; j++) n[j] = range(-1, 1);
  for (let [freq, type, q] of [
    [360, "lowpass", 0.45],
    [1450, "bandpass", 0.68],
    [135, "lowpass", 1.7],
    [72, "bandpass", 4],
    [4200, "highpass", 0.35],
    [800, "bandpass", 2.4],
    [255, "bandpass", 2.5],
  ]) {
    const src = ac.createBufferSource(),
      filter = ac.createBiquadFilter(),
      gain = ac.createGain(),
      pan = ac.createStereoPanner();
    src.buffer = noise;
    src.loop = true;
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    gain.gain.value = 0;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(pan);
    pan.connect(fx);
    src.start(0, Math.random() * 4);
    loops.push({ gain: gain.gain, pan: pan.pan, filter });
  }
}
export function quiet() {
  if (!ac) return;
  loops.forEach((o) => o.gain.setTargetAtTime(0, ac.currentTime, 0.055));
  prev = {};
  tracked.clear();
}
function layer(
  type,
  freq,
  end,
  sec,
  amp,
  pan = 0,
  delay = 0,
  attack = 0.005,
  q = 0.9,
) {
  if (!ac || !level || amp < 0.0002) return;
  let t = ac.currentTime + delay,
    src,
    g = ac.createGain(),
    p = ac.createStereoPanner(),
    f;
  if (type === "bp" || type === "lp" || type === "hp") {
    src = ac.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    f = ac.createBiquadFilter();
    f.type =
      type === "bp" ? "bandpass" : type === "lp" ? "lowpass" : "highpass";
    f.Q.value = q;
    src.connect(f);
    f.connect(g);
    src.start(t, range(0, 4));
  } else {
    src = ac.createOscillator();
    src.type = type;
    src.connect(g);
    src.start(t);
    f = src;
  }
  f.frequency.setValueAtTime(freq, t);
  f.frequency.exponentialRampToValueAtTime(end, t + sec);
  p.pan.value = Math.max(-1, Math.min(1, pan));
  g.gain.setValueAtTime(0.00001, t);
  g.gain.linearRampToValueAtTime(amp, t + attack);
  g.gain.exponentialRampToValueAtTime(0.00001, t + sec);
  g.connect(p);
  p.connect(fx);
  src.stop(t + sec + 0.03);
}
export function tone(
  f = 440,
  length = 0.13,
  end = 260,
  type = "sine",
  gain = 0.12,
) {
  if (!ac) unlock();
  layer(type, f, end, length, gain);
  layer("sine", f * 1.5, end * 1.48, length * 1.23, gain * 0.22, 0, 0.006);
  layer("bp", 1800, 820, 0.054, 0.022);
}
function effect(key, amount = 1, pan = 0) {
  const rate = range(0.91, 1.11);
  const hit = (type, start, end, dur, gain, delay = 0, atk = 0.004, q = 0.95) =>
    layer(
      type,
      start * rate,
      end * rate,
      dur / rate,
      gain * amount,
      pan,
      delay,
      atk,
      q,
    );
  switch (key) {
    case "grass":
    case "stone":
    case "wood":
    case "wet":
      let hard = key === "stone" || key === "wood";
      hit("lp", hard ? 810 : 400, 82, 0.19, 0.85);
      hit("sine", hard ? 116 : 93, 45, 0.119, 0.126);
      hit("bp", hard ? 1700 : 3700, hard ? 700 : 1600, 0.18, 0.14, 0.019);
      if (key === "wood") hit("triangle", 245, 178, 0.22, 0.066);
      if (key === "grass")
        for (let i = 0; i < 4; i++)
          hit("hp", range(2200, 6900), 920, 0.122, 0.063, i * 0.021);
      if (key === "wet") effect("splash", amount * 0.45, pan);
      break;
    case "splash":
      hit("lp", 1600, 260, 0.65, 0.75, 0, 0.06);
      hit("bp", 3650, 920, 0.56, 0.226, 0.02, 0.054);
      for (let i = 0; i < 7; i++) {
        let f = range(400, 2100);
        hit("sine", f, f * 1.8, 0.074, 0.032, i * 0.039);
      }
      break;
    case "swish":
      hit("bp", 450, 2100, 0.39, 0.34, 0, 0.077);
      hit("lp", 660, 135, 0.26, 0.46, 0, 0.069);
      break;
    case "jump":
      effect("grass", 0.72 * amount, pan);
      hit("bp", 960, 2800, 0.52, 0.18, 0, 0.084);
      break;
    case "bow":
      hit("triangle", 335, 99, 0.29, 0.19);
      hit("bp", 3100, 340, 0.16, 0.38);
      hit("sine", 705, 269, 0.185, 0.081, 0.01);
      hit("bp", 5100, 900, 0.52, 0.28, 0.026, 0.05, 4);
      break;
    case "axe":
    case "blade":
      effect("swish", amount, pan);
      for (let f of key === "axe" ? [345, 713, 1323] : [1460, 2670, 4128])
        hit("sine", f, f * 0.972, 0.36, 0.049, 0.043);
      break;
    case "impact":
      hit("sine", 160, 34, 0.33, 0.38);
      hit("lp", 930, 80, 0.36, 1.2);
      hit("bp", 2680, 350, 0.155, 0.35);
      break;
    case "block":
      for (let f of [625, 1100, 1840, 2930])
        hit("sine", f, f * 0.997, 0.55, 0.058);
      hit("bp", 2300, 980, 0.16, 0.6);
      break;
    case "fire":
      hit("hp", 5300, 800, 0.09, 0.125);
      hit("lp", 710, 85, 0.29, 0.57);
      break;
    case "wing":
      for (let i = 0; i < 4; i++)
        hit("bp", 1900, 670, 0.12, 0.198, i * 0.058, 0.022);
      break;
    case "drip":
      hit("sine", 680, 1490, 0.135, 0.077);
      hit("sine", 1020, 740, 0.36, 0.031, 0.054);
      break;
    case "gate":
      hit("sine", 49, 38, 3, 0.34, 0, 0.15);
      hit("lp", 920, 130, 2.3, 0.81, 0, 0.19);
      for (let i = 0; i < 3; i++)
        hit("triangle", 162, 121, 0.85, 0.12, 0.43 * i, 0.079);
      break;
    case "storm":
      hit("bp", 3600, 160, 0.75, 0.57);
      hit("lp", 340, 56, 2.6, 1.8, 0.04, 0.025);
      hit("sine", 72, 29, 2.4, 0.33);
      break;
    case "pickup":
      hit("bp", 1350, 530, 0.16, 0.29);
      hit("sine", 650, 770, 0.17, 0.087);
      hit("sine", 980, 1030, 0.21, 0.086, 0.079);
      break;
    case "climb":
      hit("bp", 1100, 310, 0.36, 0.26);
      hit("triangle", 228, 156, 0.23, 0.034, 0.027);
      hit("hp", 4900, 2000, 0.18, 0.045, 0.085);
      break;
    case "birds":
      for (let i = 0; i < 4; i++) {
        hit("sine", 670 + i * 110, 1320 + i * 70, 0.19, 0.17, i * 0.37);
        hit("bp", 2100, 1270, 0.31, 0.15, i * 0.37);
      }
      break;
    case "pulse":
      hit("sine", 89, 41, 0.22, 0.32);
      hit("sine", 75, 40, 0.21, 0.27, 0.21);
      break;
    case "arrow":
      hit("bp", 3500, 900, 0.32, 0.27, 0.01, 0.068, 6);
      break;
  }
}
export function cue(kind, gain = 1) {
  effect(kind, gain);
}
export function sceneSound(g, p) {
  if (!ac || !level || !p) return;
  const t = ac.currentTime;
  if (prev.id !== p.id || prev.game !== g) {
    prev = { id: p.id, game: g, time: g.time };
    tracked.clear();
    next = {};
  }
  if (t - last < 0.018) return;
  last = t;
  const dist = (o) => Math.hypot(o.x - p.x, o.z - p.z),
    pan = (o) => (o.x - p.x) / 14;
  const ready = (id, wait) => {
    if (t < (next[id] || 0)) return false;
    next[id] = t + wait;
    return true;
  };
  const loop = (i, v, s = 0) => {
    loops[i].gain.setTargetAtTime(v, t, 0.18);
    loops[i].pan.setTargetAtTime(Math.min(1, Math.max(-1, s)), t, 0.18);
  };
  let cave = !!p.cave,
    river = 0,
    lava = 0,
    lp = 0,
    wing = 0,
    wp = 0,
    drone = 0,
    dp = 0;
  reverb.gain.setTargetAtTime(cave ? 0.87 : 0.055, t, 0.12);
  if (cave !== prev.cave && prev.cave !== undefined) effect("gate", 0.33);
  if (cave && ready("water", range(1, 4))) effect("drip", 1, range(-0.8, 0.8));
  if (!cave) {
    let u = p.x * g.cos + p.z * g.sin,
      v = p.z * g.cos - p.x * g.sin;
    for (let r of g.rivers)
      river = Math.max(
        river,
        1 - Math.max(0, Math.abs(g.channel(r, v) - u) - r.width) / 17,
      );
    for (let o of [...g.zones, ...g.events, ...g.flames])
      if (o.type === "Lava" || [0, 4].includes(o.type) || o.type == null) {
        let a = 1 - Math.max(0, dist(o) - (o.r || 1)) / 19;
        if (a > lava) {
          lava = a;
          lp = pan(o);
        }
      }
    for (let o of g.swarms)
      if (1 - dist(o) / 15 > wing) {
        wing = 1 - dist(o) / 15;
        wp = pan(o);
      }
    for (let d of g.drones)
      if (1 - dist(d) / 26 > drone) {
        drone = 1 - dist(d) / 26;
        dp = pan(d);
      }
  }
  let border = g.r - Math.hypot(p.x - g.center.x, p.z - g.center.z);
  let field = g.progress < 0.1 ? 0 : Math.max(0, 1 - Math.max(0, border) / 27);
  if (g.shrink && prev.time < g.duration * 0.1 && g.time >= g.duration * 0.1)
    effect("gate");
  if (field > 0.65 && ready("perimeter", 5.3)) effect("gate", field * 0.52);
  loop(0, (cave ? 0.16 : 0.25) + 0.07 * Math.sin(t * 1.25));
  loop(1, river * 0.21);
  loop(2, lava * 0.7 + field * 0.26, lp);
  loop(3, field * (0.32 + 0.17 * Math.sin(t * 3)));
  loop(4, (p.burn > 0 ? 0.075 : 0) + lava * 0.023, lp);
  loop(5, wing * 0.14, wp);
  loop(6, drone * 0.26, dp);
  loops[6].filter.frequency.setTargetAtTime(
    260 + 30 * Math.sin(t * 17),
    t,
    0.016,
  );
  if (p.burn > 0 || lava > 0.1)
    if (ready("fire", range(0.049, 0.27)))
      effect("fire", p.burn > 0 ? 1 : lava, lp);
  if (wing && ready("wing", 0.225)) effect("wing", wing, wp);
  if (g.climate === "jabberjays" && ready("birds", 2.7))
    effect("birds", 0.9, range(-0.8, 0.8));
  if (!cave && g.creatures.some((o) => dist(o) < 12) && ready("beast", 1.64))
    effect("impact", 0.81);
  if (p.running && p.en < 44 && ready("breath", 0.6))
    layer("bp", 900, 310, 0.44, 0.15, 0, 0, 0.11, 0.6);
  if (p.hp < 32 && ready("heart", 0.88)) effect("pulse", 0.88);
  if (p.tree && p.lift < 3.54 && ready("climb", 0.24)) effect("climb");
  if (p.jump > 0 && !prev.jump) effect("jump");
  if (prev.jump && p.jump <= 0) effect(p.swim ? "splash" : "stone", 1.13);
  if (p.dash > 0 && !prev.dash) effect("swish");
  if (p.swim !== prev.swim && prev.swim !== undefined) effect("splash");
  if (p.swim && ready("swim", 0.51))
    effect("splash", p.moving ? 0.65 : 0.22, range(-0.26, 0.26));
  for (let q of g.players) {
    if (!q.alive || dist(q) > 22 || p.cave !== q.cave) continue;
    const a = q === p ? 1 : Math.max(0, 1 - dist(q) / 21) * 0.65,
      side = pan(q),
      old = tracked.get(q.id) || {};
    let foot = Math.floor(q.step / Math.PI);
    if (
      foot !== old.foot &&
      old.foot != null &&
      q.moving &&
      !q.jump &&
      !q.tree &&
      !q.swim &&
      ready("step" + q.id, 0.122)
    ) {
      const mat =
        cave || ["Central", "Serra", "Ruínas"].includes(q.land)
          ? "stone"
          : q.land === "Ponte"
            ? "wood"
            : q.land === "Pântano"
              ? "wet"
              : "grass";
      effect(mat, a * (q.running ? 0.99 : q.crouch ? 0.21 : 0.66), side);
    }
    if (q.motionTime != null && q.motionTime !== old.motion)
      effect(["swish", "blade", "axe", "bow"][q.weapon], a, side);
    if (q.hp < old.hp - 1 && ready("hurt" + q.id, 0.155))
      effect(q.guard ? "block" : "impact", a, side);
    if (q.impact && q.impact.at !== old.impact && g.time - q.impact.at < 0.25) {
      if (q.impact.kind === "parry") {
        effect("block", a * 1.28, side);
        layer("sine", 1230, 760, 0.26, a * 0.09, side);
      }
      if (["heavy", "finish", "break", "counter"].includes(q.impact.kind))
        effect("axe", a * 0.95, side);
    }
    tracked.set(q.id, {
      foot,
      motion: q.motionTime,
      hp: q.hp,
      impact: q.impact?.at,
    });
  }
  for (let s of g.shots)
    if (p.cave === s.cave && s.p !== p && dist(s) < 5 && ready("fly", 0.21))
      effect("arrow", 0.77, pan(s));
  for (let e of g.events)
    if (
      !cave &&
      [2, 5].includes(e.type) &&
      e.delay <= 0 &&
      dist(e) < 52 &&
      ready("thunder", 4)
    )
      effect("storm", Math.max(0.22, 1 - dist(e) / 60), pan(e));
  Object.assign(prev, {
    cave,
    swim: p.swim,
    jump: p.jump > 0,
    dash: p.dash > 0,
    time: g.time,
  });
}
