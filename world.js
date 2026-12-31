import { tropical } from "./palms.js";
import { traceFX } from "./survival.js";
import { passage } from "./grotto.js";
import { atmosphere } from "./gallery.js";
import { combatOverlay } from "./combat.js";
import { model } from "./gear.js";
import { info } from "./inventory.js";
import { landscape, setup, sceneFrame, weatherFX } from "./scenery.js";
import { alt, underground } from "./land.js";
import { actor, animate } from "./survivors.js";
import { ground, plaza, extent } from "./terrain.js";
import * as T from "three";
import {
  rnd,
  pick,
  dist,
  origin,
  TAU,
  colors,
  R,
  hazards,
  items,
} from "./game.js";
const box = new T.BoxGeometry(),
  rock = new T.DodecahedronGeometry(0.5, 0),
  cone = new T.ConeGeometry(0.5, 1, 8),
  cyl = new T.CylinderGeometry(0.5, 0.5, 1, 12),
  disc = new T.CircleGeometry(1, 64);
const mats = new Map();
function mat(c) {
  if (c.isMaterial) return c;
  if (!mats.has(c))
    mats.set(
      c,
      new T.MeshStandardMaterial({
        color: c,
        flatShading: true,
        roughness: 0.95,
      }),
    );
  return mats.get(c);
}
function add(parent, shape, c, x, y, z, w, h, d, ry = 0) {
  let m = new T.Mesh(shape, mat(c));
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  m.rotation.y = ry;
  parent.add(m);
  return m;
}
export class View {
  constructor(canvas, overlay) {
    this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
    });
    this.ov = overlay;
    this.ctx = overlay.getContext("2d");
    this.cam = new T.OrthographicCamera(-25, 25, 15, -15, 0.1, 550);
    this.cam.position.set(0, 100, 100);
    this.cam.lookAt(0, 0, 0);
    this.zoom = 34;
  }
  clear() {
    if (!this.scene) return;
    this.scene.traverse((o) => {
      if (o.isInstancedMesh) o.dispose();
      if (o.geometry && ![box, rock, cone, cyl, disc].includes(o.geometry))
        o.geometry.dispose();
      if (o.material?.map) o.material.map.dispose();
      if (o.material) o.material.dispose();
    });
    mats.clear();
    this.scene = null;
  }
  setup(g) {
    this.clear();
    this.previous = null;
    this.g = g;
    this.heightBounds = Array.from({ length: 251 }, (_, i) => {
      const row = g.heights.subarray(i * 251, i * 251 + 251);
      return {
        min: i * 2 - 250 - Math.max(...row),
        max: i * 2 - 250 - Math.min(...row),
      };
    });
    this.rubbleCount = 0;
    this.scene = new T.Scene();
    let s = this.scene;
    s.background = new T.Color("#111c21");
    this.light = new T.HemisphereLight(0xfff4df, 0xbecce7, 2.33);
    s.add(this.light);
    this.sun = new T.DirectionalLight(0xffe4bc, 2.1);
    this.sun.position.set(60, 80, -40);
    s.add(this.sun);
    let plane = add(s, landscape(g), ground(g), 0, 0, 0, 1, 1, 1);
    plane.rotation.x = -Math.PI / 2;
    let floor = add(
      s,
      new T.PlaneGeometry(2048 / 36, 2048 / 36),
      plaza(g),
      0,
      0.018,
      0,
      1,
      1,
      1,
    );
    floor.rotation.x = -Math.PI / 2;
    let rim = new T.DirectionalLight(0xbaddff, 1.45);
    rim.position.set(-40, 25, 50);
    s.add(rim);
    let batches = new Map(),
      dummy = new T.Object3D();
    const bush = new T.IcosahedronGeometry(0.5, 0);
    function put(shape, col, x, y, z, w, h, d, angle = 0, roll = 0) {
      let key = shape.id + ":" + Math.floor(x / 40) + ":" + Math.floor(z / 40);
      if (!batches.has(key)) batches.set(key, { shape, b: [] });
      dummy.position.set(x, y + alt(g, x, z), z);
      dummy.scale.set(w, h, d);
      dummy.rotation.set(0, angle, roll);
      dummy.updateMatrix();
      batches.get(key).b.push([dummy.matrix.clone(), new T.Color(col)]);
    }
    const leaves = {
      "Vale do Rio": ["#0e353b", "#155349", "#216f50", "#42874d", "#86ab4d"],
      "Mata Nebulosa": ["#132537", "#113a48", "#165452", "#26756d", "#6da27a"],
      "Bosque Rubro": ["#452135", "#782e2c", "#ad4020", "#d56426", "#f4a536"],
    }[g.biome];
    this.trees = [];
    let trees = this.trees;
    function tree(x, z, h, kind) {
      let tile =
        g.biome === "Bosque Rubro"
          ? pick([3, 4, 3, 1])
          : g.biome === "Mata Nebulosa"
            ? pick([1, 5, 5, 0])
            : kind
              ? 1
              : pick([0, 2, 5]);
      trees.push({ x, z, h: Math.max(6.2, h * 1.06), tile });
    }
    for (let { x, z, r, type } of g.objects) {
      if (tropical(g, { x, z, type })) continue;
      if (type === "pine")
        tree(x, z, r * rnd(5.7, 9.7), Math.sin(z * 0.1 + x * 0.08) > 0.05);
      else
        trees.push({
          x,
          z,
          h: r * (type === "rock" ? 2.95 : rnd(2.5, 3.1)),
          kind: "rock",
          tile: 0,
          overviewOnly: true,
        });
    }
    for (let o of g.zones) {
      for (let i = 0; i < o.r * 4; i++) {
        let a = i * 2.4,
          x = o.x + Math.sin(a) * o.r,
          z = o.z + Math.cos(a) * o.r;
        if (o.type === "Lava")
          put(rock, "#412d37", x, 0.31, z, 1.45, rnd(0.65, 1.86), 1.15, a);
        if (o.type === "Espinhos")
          put(
            cone,
            "#b34c54",
            (x + o.x) / 2,
            0.72,
            (z + o.z) / 2,
            0.53,
            1.62,
            0.5,
            a,
            0.41,
          );
      }
    }
    for (let r of g.rivers)
      for (let i = 0; i < 125; i++) {
        let v = rnd(-242, 242),
          q = g.world(
            g.channel(r, v) + (i % 2 ? 1 : -1) * (r.width + rnd(0.1, 1.9)),
            v,
          );
        if (dist(q, origin) > R || g.bridges.some((b) => dist(q, b) < 12))
          continue;
        let h = rnd(0.37, 1.56);
        put(
          rock,
          pick(["#42545d", "#728784", "#526871"]),
          q.x,
          0.11,
          q.z,
          h,
          h * 0.75,
          h * 1.33,
          i,
        );
      }
    for (let i = 0; i < 288; i++) {
      let a = (i * TAU) / 288,
        x = Math.sin(a),
        z = Math.cos(a);
      put(box, "#334456", x * 247, 2.1, z * 247, 5.44, 4.4, 2.3, a);
      put(box, "#f68e3c", x * 247, 4.4, z * 247, 5.44, 0.19, 2.46, a);
      if (i % 6 === 0) {
        put(box, "#222c39", x * 247, 3, z * 247, 3, 7, 3, a);
        put(box, "#ba332d", x * 245.4, 3.6, z * 245.4, 1.65, 5, 0.15, a);
      }
    }
    for (let b of g.bushes)
      trees.push({
        ...b,
        h: b.r * 2.52,
        kind: "bush",
        tile: g.index === 1 ? 3 : 2,
      });
    this.trees.sort((a, b) => a.z - b.z);
    this.atlas = document.querySelector("#trees");
    const stoneMap = new T.Texture(document.querySelector("#platform"));
    stoneMap.offset.set(0.34, 0.34);
    stoneMap.repeat.set(0.32, 0.32);
    stoneMap.needsUpdate = true;
    const stone = new T.MeshStandardMaterial({
      map: stoneMap,
      color: new T.Color(3.5, 3.6, 3.8),
      flatShading: true,
    });
    for (let { shape, b } of batches.values()) {
      let m = new T.InstancedMesh(
        shape,
        shape === rock || shape === bush ? stone : mat("#ffffff"),
        b.length,
      );
      b.forEach(([mx, col], i) => {
        m.setMatrixAt(i, mx);
        m.setColorAt(i, col);
      });
      s.add(m);
    }
    const faces = new T.Texture(document.querySelector("#portraitAtlas"));
    faces.colorSpace = T.SRGBColorSpace;
    faces.needsUpdate = true;
    this.outdoors = s.children.filter((o) => !o.isLight);

    const fabric = new T.Texture(document.querySelector("#fabric"));
    fabric.needsUpdate = true;
    fabric.colorSpace = T.SRGBColorSpace;
    fabric.anisotropy = 4;
    let secondary = new T.Texture(document.querySelector("#extra"));
    secondary.colorSpace = T.SRGBColorSpace;
    secondary.needsUpdate = true;
    this.actors = g.players.map((p) => {
      let a = actor(p, p.face >= 24 ? secondary : faces, fabric);
      s.add(a.root);
      return a;
    });
    this.wall = add(
      s,
      new T.CylinderGeometry(1, 1, 4, 160, 1, true),
      new T.MeshBasicMaterial({
        color: 0xff4420,
        transparent: true,
        opacity: 0.33,
        side: T.DoubleSide,
      }),
      0,
      2,
      0,
      1,
      1,
      1,
    );
    this.edge = add(
      s,
      new T.RingGeometry(1, 1.003, 160),
      new T.MeshBasicMaterial({ color: 0xffad56 }),
      0,
      0.04,
      0,
      1,
      1,
      1,
    );
    this.edge.rotation.x = -Math.PI / 2;
    setup(this, g, plane, floor);
  }
  captureStep() {
    this.previous = this.g.players.map((p) => [
      p.x,
      p.z,
      p.alt,
      p.step,
      p.height,
      p.lift,
      p.cave,
    ]);
  }
  smoothFrame(f, overview, alpha) {
    if (!this.previous || alpha >= 1 || overview)
      return this.render(f, overview);
    const g = this.g,
      now = g.time;
    const old = [];
    // Interpolate presentation only. Never feed fractional poses back to the engine.
    try {
      g.time = Math.max(0, now - (1 - alpha) / 30);
      for (let i = 0; i < g.players.length; i++) {
        let p = g.players[i],
          q = this.previous[i];
        if (!p.alive || !q || Math.abs(q[0] - p.x) + Math.abs(q[1] - p.z) > 1.5)
          continue;
        old.push([p, p.x, p.z, p.alt, p.step, p.height, p.lift]);
        p.x = q[0] + (p.x - q[0]) * alpha;
        p.z = q[1] + (p.z - q[1]) * alpha;
        p.alt = q[2] + (p.alt - q[2]) * alpha;
        p.step = q[3] + (p.step - q[3]) * alpha;
        p.height = q[4] + (p.height - q[4]) * alpha;
        p.lift = q[5] + (p.lift - q[5]) * alpha;
      }
      this.render(f, overview);
    } finally {
      g.time = now;
      for (let [p, x, z, alt, step, height, lift] of old)
        Object.assign(p, { x, z, alt, step, height, lift });
    }
  }
  render(f, overview) {
    let { g, renderer, ctx: c, cam, ov } = this,
      w = innerWidth,
      h = innerHeight;
    // Keep HUD and pointer coordinates at native resolution. Change only the
    // GPU buffer after sustained load. Ignore menu stalls and scene changes.
    const now = performance.now(),
      gap = now - (this.lastDraw ?? now);
    this.lastDraw = now;
    if (gap > 0 && gap < 120 && g.time > 1 && !overview) {
      this.drawMs = (this.drawMs || 0) + gap;
      this.drawCount = (this.drawCount || 0) + 1;
      if (this.drawMs > 1950) {
        const fps = (this.drawCount * 1000) / this.drawMs;
        const ratio = renderer.getPixelRatio();
        if (fps < 47 && ratio > 0.81)
          renderer.setPixelRatio(Math.max(0.8, ratio - 0.1));
        if (fps > 58 && ratio < 1)
          renderer.setPixelRatio(Math.min(1, ratio + 0.05));
        this.drawCount = this.drawMs = 0;
      }
    }
    if (ov.width !== w || ov.height !== h) {
      ov.width = w;
      ov.height = h;
      renderer.setSize(w, h, false);
    }
    const room = overview ? null : f.cave;
    const { chamber, depth } = passage(g, f, overview);
    this.openRoom = chamber;
    this.cut.x = depth;
    let dusk = chamber
      ? Math.max(0, Math.min(1, (25.7 - Math.abs(chamber.z - f.z)) / 9))
      : 0;
    this.dusk = dusk = dusk * dusk * (3 - 2 * dusk) * depth;
    const reveal = overview ? 0 : this.intro || 0;
    let span = overview
        ? Math.max(512, (545 * h) / w)
        : this.zoom -
          Math.max(0, this.zoom - 20) * dusk +
          reveal *
            ((g.mapId === 1 ? 104 : 59) * Math.max(1, (1.52 * h) / w) -
              this.zoom),
      scale = h / span;
    this.scale = scale;
    this.focus = overview ? origin : f;
    let { x, z } = this.focus;
    if (!overview) {
      z -= 1.55 + f.lift + (f.alt || 0);
      x *= 1 - reveal;
      z *= 1 - reveal;
    }

    if (g.climate === "quake" && !overview) x += Math.sin(80 * g.time) * 0.085;
    let X = (p) => w / 2 + (p.x - x) * scale,
      Y = (p) =>
        h / 2 +
        (p.z -
          z -
          (overview
            ? 0
            : room
              ? underground(room, p.z, p.x)
              : (p.alt ?? alt(g, p.x, p.z)))) *
          scale *
          0.7071;
    // Invert the same height-aware projection for aiming and director clicks.
    this.groundPoint = (px, py, offset = 0) => {
      const wx = x + (px - w / 2) / scale,
        base = z + (py - h / 2) / (scale * 0.7071) + offset;
      if (overview) return { x: wx, z: base };
      let lo = base - 90,
        hi = base + 90;
      for (let i = 0; i < 17; i++) {
        const mid = (lo + hi) * 0.5;
        const height = room ? underground(room, mid, wx) : alt(g, wx, mid);
        if (mid - height < base) lo = mid;
        else hi = mid;
      }
      return { x: wx, z: (lo + hi) * 0.5 };
    };
    let far = overview ? 249 : 100;
    cam.position.set(x, far, z + far);
    cam.far = 740;
    cam.left = -w / 2 / scale;
    cam.right = -cam.left;
    cam.top = span / 2;
    cam.bottom = -span / 2;
    cam.updateProjectionMatrix();
    this.sun.intensity = (g.dark ? 0.28 : 2.1) * (1 - dusk) + 0.52 * dusk;
    this.light.color
      .set(g.dark ? "#a5bcee" : "#fff4df")
      .lerp(new T.Color("#b4c9df"), dusk);
    this.light.intensity = 2.33 - 1.21 * dusk;
    this.wall.position.set(g.center.x, 2, g.center.z);
    this.wall.scale.set(g.r, 1, g.r);
    this.edge.position.set(g.center.x, 0.05, g.center.z);
    this.edge.scale.setScalar(g.r);
    this.palmEye?.set(f.x, (f.alt || 0) + f.lift + 1.15, f.z);
    sceneFrame(this, g, f, room, overview, X, Y, w, h);

    let dt = Math.min(0.1, g.time - (this.tPrev || 0));
    this.tPrev = g.time;
    // A single line-of-sight check per on-screen player, shared by HUD and canopy.
    const visiblePlayers = g.players.filter(
      (p) =>
        p.alive &&
        (overview ||
          (p.cave?.id === room?.id &&
            Math.abs(X(p) - w / 2) < w / 2 + 120 &&
            Math.abs(Y(p) - h / 2) < h / 2 + 120 &&
            (reveal > 0.01 || p === f || g.human !== f || g.canSee(f, p)))),
    );
    const visible = (p) => visiblePlayers.includes(p);
    g.players.forEach((p, i) => {
      const a = this.actors[i];
      a.root.visible = !overview && visible(p);
      if (!a.root.visible) return;
      a.ring.visible = p === f;
      animate(a, p, g.time, Math.max(0, dt));
      // The ring and contact shadow follow the exact rendered triangles.
      for (const mesh of [a.ring, a.shadow]) {
        if (!mesh.visible) continue;
        const pos = mesh.geometry.attributes.position;
        const cs = Math.cos(a.turn),
          sn = Math.sin(a.turn);
        for (let j = 0; j < pos.count; j++) {
          const dx = pos.getX(j) * mesh.scale.x + mesh.position.x,
            dz = -pos.getY(j) * mesh.scale.y + mesh.position.z;
          const x = p.x + cs * dx + sn * dz,
            z = p.z + cs * dz - sn * dx;
          pos.setZ(
            j,
            (room
              ? underground(room, z, x)
              : Math.max(
                  alt(g, x, z),
                  p.alt > alt(g, p.x, p.z) + 0.01 ? p.alt : -100,
                )) - p.alt,
          );
        }
        pos.needsUpdate = true;
      }
    });
    // Rows of the regular height grid project monotonically. Submit just the
    // rows intersecting this orthographic camera, retaining a strip on either side.
    const bounds = this.heightBounds,
      half = span * 0.70711 + 3;
    let first = 0,
      last = 250;
    if (!overview) {
      while (first < 249 && bounds[first].max < z - half) first++;
      while (last > 1 && bounds[last].min > z + half) last--;
      first = Math.max(0, first - 1);
      last = Math.min(250, last + 1);
    }
    this.ground.geometry.setDrawRange(first * 1500, (last - first) * 1500);
    renderer.render(this.scene, cam);
    c.clearRect(0, 0, w, h);
    c.textAlign = "center";
    if (chamber) {
      c.globalAlpha = dusk;
      const fade = c.createLinearGradient(
        X(chamber) - 12 * scale,
        0,
        X(chamber) + 12 * scale,
        0,
      );
      for (const [at, color] of [
        [0, "#080b10"],
        [0.16, "#0b1016b0"],
        [0.31, "#12181e00"],
        [0.69, "#12181e00"],
        [0.84, "#0b1016b0"],
        [1, "#080b10"],
      ])
        fade.addColorStop(at, color);
      c.fillStyle = fade;
      c.fillRect(0, 0, w, h);
      c.globalAlpha = 1;
    }
    if (!room && !overview && !reveal) traceFX(c, g, f, X, Y, scale, w, h);
    const wilderness = document.querySelector("#wildlife");
    for (let p of g.players)
      if (p.alive && p.swim && visible(p) && !overview) {
        for (let i = 0; i < 3; i++) {
          let v = (g.time * 0.9 + i / 3) % 1;
          c.beginPath();
          c.ellipse(
            X(p) - p.vx * v * 0.24,
            Y(p) - p.vz * v * 0.2,
            scale * (0.49 + v),
            scale * (0.35 + 0.7 * v),
            0,
            0,
            TAU,
          );
          c.strokeStyle = "rgba(174,239,255," + (1 - v) * 0.8 + ")";
          c.lineWidth = 2;
          c.stroke();
        }
      }
    if (g.rubble && this.rubbleCount !== g.rubble.length) {
      for (let o of g.rubble.slice(this.rubbleCount || 0))
        this.trees.push({ ...o, kind: "rock", tile: 0, h: o.r * 2.95 });
      this.rubbleCount = g.rubble.length;
    }
    const lookX = X(f),
      lookY = Y(f) - scale * (f.height + 1.23) * 0.707;
    let atlas = this.atlas;
    for (let t of dusk >= 1 ? [] : this.trees) {
      if (t.overviewOnly && !overview) continue;
      if (Math.abs(t.x - x) > w / (2 * scale) + t.h) continue;
      let px = X(t),
        py = Y(t),
        size = t.h * scale;
      if (px < -size || py < -size || px > w + size || py > h + size) continue;
      if (!overview) {
        let near = visiblePlayers.some((p) => {
          let dy = py - Y(p) + scale * (p.height + 1.24) * 0.707;
          return (
            Math.abs(X(p) - px) < size * 0.46 + scale * 0.62 &&
            dy > -size * 0.21 - scale &&
            dy < size * 0.94 + scale * 0.65
          );
        });
        if (
          !near &&
          g.caves.some(
            (m) =>
              Math.abs(m.x - f.x) < 8 &&
              Math.abs(m.z - f.z) < 10 &&
              Math.abs(m.x - t.x) < t.h * 0.44 + 3 &&
              t.z > m.z &&
              t.z - m.z < t.h * 1.18,
          )
        )
          near = true;
        const opacity = near ? (t.kind === "bush" ? 0.32 : 0.18) : 1;
        t.alpha =
          (t.alpha ?? opacity) +
          (opacity - (t.alpha ?? opacity)) *
            (1 - Math.exp(-18 * Math.max(0, dt)));
        c.globalAlpha = t.alpha * (1 - dusk);
      }
      atlas = t.kind ? wilderness : this.atlas;
      let cols = t.kind ? 2 : 3;
      let srcW = atlas.naturalWidth / cols,
        srcH = atlas.naturalHeight / 2;
      if (
        !overview &&
        !t.kind &&
        c.globalAlpha < 0.97 &&
        !chamber &&
        Math.abs(px - lookX) < size * 0.51 + scale &&
        py > lookY - scale &&
        py < lookY + size + scale
      ) {
        // Keep the crown and trunk intact. Only fade the foliage over the body.
        const canvas = (this.mask ??= document.createElement("canvas"));
        if (!canvas.width || canvas.width !== 384) {
          canvas.width = canvas.height = 384;
        }
        const mc = canvas.getContext("2d");
        mc.clearRect(0, 0, 384, 384);
        mc.drawImage(
          atlas,
          (t.tile % cols) * srcW + 3,
          Math.floor(t.tile / cols) * srcH + 3,
          srcW - 6,
          srcH - 6,
          0,
          0,
          384,
          384,
        );
        const cx = ((lookX - px) * 384) / size + 192,
          cy = ((lookY - py) * 384) / size + 384 * 0.92;
        mc.save();
        mc.translate(cx, cy);
        mc.scale(0.72, 1);
        const r = (384 * 1.88) / t.h,
          mask = mc.createRadialGradient(0, 0, r * 0.51, 0, 0, r);
        mask.addColorStop(0, "#000");
        mask.addColorStop(1, "#0000");
        mc.globalCompositeOperation = "destination-out";
        mc.globalAlpha = 1 - c.globalAlpha;
        mc.fillStyle = mask;
        mc.fillRect(-r, -r, 2 * r, 2 * r);
        mc.restore();
        c.globalAlpha = 1;
        c.drawImage(canvas, px - size / 2, py - size * 0.92, size, size);
        continue;
      }
      c.drawImage(
        atlas,
        (t.tile % cols) * srcW + 3,
        Math.floor(t.tile / cols) * srcH + 3,
        srcW - 6,
        srcH - 6,
        px - size / 2,
        py -
          size * (t.kind === "bush" ? 0.61 : t.kind === "rock" ? 0.73 : 0.92),
        size,
        size,
      );
    }
    c.globalAlpha = 1;
    function label(txt, x, y, col = "#fff", sz = 14) {
      c.font = sz + "px Cond";
      c.lineWidth = 3;
      c.strokeStyle = "#111c";
      c.strokeText(txt, x, y);
      c.fillStyle = col;
      c.fillText(txt, x, y);
    }
    if (
      !overview &&
      g.dark &&
      g.memorial?.length &&
      g.time >= g.projectAt &&
      g.time - g.projectAt < g.memorial.length * 2.5
    ) {
      const phase = (g.time - g.projectAt) / 2.5;
      const person = g.memorial[Math.floor(phase)];
      c.save();
      c.globalAlpha = Math.min(1, Math.sin((phase % 1) * Math.PI) * 2) * 0.8;
      const face = person.face % 24;
      const source = document.querySelector(
        person.face >= 24 ? "#extra" : "#portraitAtlas",
      );
      const sw = source.naturalWidth / 6,
        sh = source.naturalHeight / 4;
      const r = Math.min(92, h * 0.116);
      const grad = c.createRadialGradient(
        w / 2,
        92 + r * 0.5,
        0,
        w / 2,
        92 + r * 0.5,
        r * 1.22,
      );
      grad.addColorStop(0, "#7eccffca");
      grad.addColorStop(1, "#5288b000");
      c.fillStyle = grad;
      c.fillRect(w / 2 - r * 1.25, 44, r * 2.5, r * 2);
      c.globalCompositeOperation = "screen";
      c.drawImage(
        source,
        (face % 6) * sw,
        Math.floor(face / 6) * sh,
        sw,
        sh,
        w / 2 - r * 0.5,
        86,
        r,
        r,
      );
      c.globalCompositeOperation = "source-over";
      label(
        person.name + " · D" + (person.d + 1),
        w * 0.5,
        105 + r,
        "#cdefff",
        16,
      );
      c.restore();
    }
    if (!overview && !reveal) atmosphere(c, g, f, room, w, h, X, Y, scale);
    weatherFX(c, g, f, room, w, h, X, Y, scale);
    if (room)
      for (let sign of [-1, 1]) {
        let m = { x: room.x, z: room.z + 22 * sign };
        label("SAÍDA", X(m), Y(m), "#fff2bd", 16);
      }

    if (!room && !overview)
      for (let m of g.caves) {
        if (dist(f, m) > 10 || Math.abs(f.x - m.x) > 6) continue;
        label(
          "GALERIA " + (1 + (m.id >> 1)) + "  " + (m.sign > 0 ? "↑" : "↓"),
          X(m) + Math.min(4.75 * scale, w * 0.26),
          Math.max(99, Y(m) - 1.6 * scale),
          "#ffe4ab",
          15,
        );
      }
    if (!overview) {
      for (let n of g.numbers) {
        if (n.cave?.id !== room?.id) continue;
        let life = g.time - n.start;
        if (life < 0.83) {
          c.globalAlpha = 1 - life;
          label(
            "−" + n.damage,
            X(n),
            Y(n) - scale * (2.36 + life * 1.8),
            n.self ? "#ff866d" : "#ffe994",
            19,
          );
          c.globalAlpha = 1;
        }
      }
      const glow = (x, y, r, col) => {
        let a = c.createRadialGradient(x, y, 0, x, y, r);
        a.addColorStop(0, col);
        a.addColorStop(1, "transparent");
        c.fillStyle = a;
        c.fillRect(x - r, y - r, 2 * r, 2 * r);
      };
      for (let o of room ? [] : g.zones)
        if (o.type === "Lava" && dist(f, o) < o.r + span * 2) {
          for (let i = 0; i < 80; i++) {
            let a = i * 2.4,
              r = Math.sqrt(i / 80) * o.r,
              phase = (g.time * 0.72 + i * 0.037) % 1;
            let px = X(o) + Math.sin(a) * scale * r,
              py = Y(o) + Math.cos(a) * scale * r * 0.7071;
            glow(px, py, scale * 1.84, "#ff4f0066");
            c.fillStyle = "#ffeb68";
            c.fillRect(
              px,
              py - scale * phase * 1.83,
              3 * (1 - phase),
              5 * (1 - phase),
            );
          }
        }
      for (let r of room ? [] : g.rivers) {
        let v0 = z * g.cos - x * g.sin;
        if (
          Math.abs(r.sign * r.offset - (x * g.cos + z * g.sin)) >
          26 + r.width + Math.hypot(w, h) / (1.3 * scale)
        )
          continue;
        for (let i = -70; i <= 70; i++) {
          let v = v0 + i * 0.5 + ((g.time * 1.8) % 1),
            pt = g.world(g.channel(r, v) + Math.sin(i * 7) * r.width * 0.94, v);
          if (
            Math.abs(X(pt) - w / 2) > w / 2 + 10 ||
            g.river(pt) !== "Rio" ||
            dist(pt, origin) > R
          )
            continue;
          c.fillStyle = "#9cf5ff73";
          c.fillRect(X(pt), Y(pt), scale * 0.32, 1.35);
        }
      }
      for (let e of g.flames)
        if (e.cave?.id === room?.id)
          glow(X(e), Y(e), scale * 1.48, "#ff7211cc");
      for (let e of g.fx) {
        if (e.cave?.id !== room?.id) continue;
        let r = e.r * scale * (1 - e.ttl * 0.94);
        c.beginPath();
        c.ellipse(X(e), Y(e), r, r * 0.7071, 0, 0, TAU);
        c.globalAlpha = e.ttl;
        c.strokeStyle = colors[e.d];
        c.lineWidth = 4;
        c.stroke();
        c.globalAlpha = 1;
      }
      if (g.dark && !room) {
        c.fillStyle = "#0a19425c";
        c.fillRect(0, 0, w, h);
      }
      let gradient = c.createRadialGradient(
        w / 2,
        h / 2,
        h * 0.25,
        w / 2,
        h / 2,
        w * 0.64,
      );
      gradient.addColorStop(0, "transparent");
      gradient.addColorStop(
        1,
        f.hit > 0 ? "#c12e23af" : g.dark ? "#061529dc" : "#051c3099",
      );
      c.fillStyle = gradient;
      c.fillRect(0, 0, w, h);
    }
    for (let e of room ? [] : g.events) {
      let rgb = [
        "245,74,32",
        "148,209,51",
        "108,182,255",
        "255,197,75",
        "255,70,8",
        "243,63,29",
      ][e.type];
      c.beginPath();
      c.ellipse(X(e), Y(e), scale * e.r, scale * e.r * 0.7071, 0, 0, TAU);
      c.strokeStyle = "rgb(" + rgb + ")";
      c.lineWidth = 2;
      c.stroke();
      c.fillStyle = "rgba(" + rgb + "," + (e.delay > 0 ? 0.08 : 0.23) + ")";
      c.fill();
      if (e.delay <= 0 && e.type !== 3) {
        c.save();
        c.clip();
        for (let j = 0; j < 35; j++) {
          let angle = j * 2.4,
            r = Math.sqrt(j / 35) * e.r * scale,
            phase =
              (g.time * (e.type === 0 || e.type >= 4 ? 1.8 : 0.62) + j * 0.36) %
              1;
          let x = X(e) + Math.sin(angle) * r,
            y = Y(e) + Math.cos(angle) * r * 0.83;
          c.globalAlpha = (1 - phase) * 0.6;
          c.fillStyle =
            e.type === 0 || e.type >= 4
              ? j % 2
                ? "#ff7724"
                : "#ffd242"
              : e.type === 1
                ? "#ccf758"
                : "#dffaff";
          c.beginPath();
          c.arc(
            x,
            y + (e.type === 2 ? 1 : -1) * phase * scale * 2,
            scale * (e.type === 1 ? 1.5 : e.type === 2 ? 0.09 : 0.33),
            0,
            TAU,
          );
          c.fill();
        }
        c.restore();
      }
      label(
        hazards[e.type].toUpperCase() +
          " " +
          (e.delay > 0 ? "em " + Math.ceil(e.delay) : Math.ceil(e.ttl)) +
          "s",
        X(e),
        Y(e) - scale * e.r * 0.65,
      );
    }
    if (!overview)
      for (let l of g.loot)
        if (
          l.room === room?.id &&
          dist(l, f) < (f.d === 10 && l.type === 5 ? 18 : 4.4) &&
          !g.players.some(
            (p) =>
              p.alive &&
              visible(p) &&
              Math.abs(X(l) - X(p)) < 36 &&
              Y(l) - Y(p) < scale * 0.57 &&
              Y(l) - Y(p) > -scale * 1.98,
          ) &&
          Math.abs(X(l) - w / 2) < w / 2 + 10 &&
          Math.abs(Y(l) - h / 2) < h / 2 + 20
        )
          label(
            f.d === 10 && l.type === 5
              ? l.unsafe
                ? "TÓXICO"
                : "Comestível"
              : info(l).name,
            X(l),
            Y(l) - 0.62 * scale,
            f.d === 10 && l.unsafe ? "#ff836b" : "#ffe8ac",
            13,
          );
    for (let d of room ? [] : g.drones) {
      let x = X(d),
        y = Y(d) - scale * (1.75 + 0.12 * Math.sin(g.time * 4));
      if (overview) {
        label("✦", x, y, "#ff8b28", 20);
        continue;
      }
      c.save();
      if (d.lock) {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(X(d.lock), Y(d.lock));
        c.strokeStyle = "#ff6040";
        c.lineWidth = 1.4;
        c.stroke();
        c.beginPath();
        c.ellipse(X(d.lock), Y(d.lock), 3.2 * scale, 2.66 * scale, 0, 0, TAU);
        c.fillStyle = "#ff331f38";
        c.fill();
        c.stroke();
      }
      c.translate(x, y);
      c.scale(scale, scale);
      c.fillStyle = "#12202c88";
      c.beginPath();
      c.ellipse(0, 1.72, 1, 0.43, 0, 0, TAU);
      c.fill();
      c.fillStyle = "#333841";
      c.fillRect(-1, -0.09, 2, 0.22);
      for (let side of [-1, 1]) {
        c.fillStyle = "#142435";
        c.fillRect(side * 0.92 - 0.16, -0.16, 0.32, 0.42);
        c.beginPath();
        c.ellipse(side * 0.92, -0.2, 0.54, 0.24, 0, 0, TAU);
        c.fillStyle = "#dce8eb7a";
        c.fill();
        c.strokeStyle = "#101823";
        c.lineWidth = 0.04;
        c.stroke();
      }
      c.fillStyle = "#151e2c";
      c.fillRect(-0.53, -0.36, 1.06, 0.81);
      c.fillStyle = "#bb844b";
      c.fillRect(-0.44, -0.37, 0.88, 0.38);
      c.fillStyle = "#f53016";
      c.fillRect(-0.2, 0.13, 0.4, 0.16);
      c.fillStyle = "#ff7346";
      c.fillRect(-0.73, -0.69, (1.46 * d.hp) / 42, 0.08);
      c.restore();
      label("DRONE", x, y - scale * 0.84, "#fed893");
    }
    for (let s of g.shots) {
      if (s.cave?.id !== room?.id) continue;
      c.beginPath();
      c.moveTo(X(s), Y(s) - scale * 0.6);
      c.lineTo(X(s) - s.vx * scale * 0.06, Y(s) - scale * (0.6 + s.vz * 0.05));
      c.lineWidth = 2;
      c.strokeStyle = "#fff4bf";
      c.stroke();
    }
    if (!room && !overview && g.index === 2) {
      let fog = c.createRadialGradient(
        w / 2,
        h / 2,
        scale * 6,
        w / 2,
        h / 2,
        scale * 21,
      );
      fog.addColorStop(0, "#bcdfef00");
      fog.addColorStop(1, "#83afc1b0");
      c.fillStyle = fog;
      c.fillRect(0, 0, w, h);
    }
    for (let swarm of room || reveal ? [] : g.swarms) {
      if (overview) {
        label("✦", X(swarm), Y(swarm), "#ff7432", 15);
        continue;
      }
      if (dist(swarm, f) > span * 2) continue;
      const t = g.time;
      for (let i = 0; i < 16; i++) {
        let a = i * 2.4 + t * (0.53 + i * 0.026),
          r = swarm.r * Math.sqrt(i / 16);
        let px = X(swarm) + Math.sin(a) * r * scale,
          py =
            Y(swarm) +
            (Math.cos(a) * r * 0.71 - 1.24 + Math.sin(t * 3 + i) * 0.54) *
              scale;
        c.save();
        c.translate(px, py);
        c.rotate(Math.cos(a) * 0.7);
        c.scale(scale * 0.35, scale * 0.35);
        c.shadowBlur = 10;
        c.shadowColor = "#ff6e0b";
        for (let side of [-1, 1]) {
          c.save();
          c.scale(side * (0.21 + 0.79 * Math.abs(Math.sin(t * 10 + i))), 1);
          c.beginPath();
          c.moveTo(0, 0);
          c.bezierCurveTo(1.6, -1.96, 1.35, 0.25, 0.39, 0.15);
          c.bezierCurveTo(0.95, 0.27, 0.75, 1.31, 0, 0.24);
          c.closePath();
          c.fillStyle = i % 3 ? "#ff9324" : "#ffdc59";
          c.strokeStyle = "#9c3113";
          c.lineWidth = 0.09;
          c.fill();
          c.stroke();
          c.restore();
        }
        c.fillStyle = "#401811";
        c.fillRect(-0.055, -0.29, 0.11, 0.8);
        c.restore();
      }
      label("Borboletas de fogo", X(swarm), Y(swarm) - 4 * scale, "#ffbe69");
    }
    for (let p of g.players)
      if (p.alive && visible(p)) {
        let px = X(p),
          py = Y(p),
          col = f === p ? "#ffda74" : p === f.ally ? "#72ffaf" : "#ff7265";
        if (overview) {
          const focus = p === f || p === f.ally;
          c.beginPath();
          c.arc(px, py, focus ? 4 : 2.4, 0, TAU);
          c.fillStyle = col;
          c.fill();
          c.lineWidth = 1;
          c.strokeStyle = "#171414";
          c.stroke();
          if (
            p === f ||
            !g.players.some(
              (o) =>
                o !== p &&
                o.alive &&
                Math.abs(X(o) - px) < 31 &&
                Math.abs(Y(o) - py) < 22,
            )
          )
            label("D" + (p.d + 1), px, py - 9, col);
          continue;
        }
        if (reveal > 0.1 && p !== f) continue;
        py -= p.height * scale * 0.707;
        if (p.burn > 0)
          for (let i = 0; i < 14; i++) {
            let a = (g.time * 1.6 + i * 0.071) % 1;
            c.fillStyle = i % 2 ? "#ff6313b3" : "#ffd833ac";
            c.beginPath();
            c.arc(
              px + Math.sin(12 * i) * scale * 0.58,
              py - scale * a * 2.2,
              (1 - a) * scale * 0.17,
              0,
              TAU,
            );
            c.fill();
          }
        combatOverlay(c, p, g.time, px, py, scale, label, f);
        py -= scale * (p.swim ? 1 : 2.84);
        if (p === f && py < 96) py = 96;
        if (p.hidden || p.bleed > 0 || p.burn > 0)
          label(
            p.burn > 0 ? "EM CHAMAS" : p.bleed > 0 ? "SANGRANDO" : "OCULTO",
            px,
            py - 25,
            p.hidden ? "#9cf5aa" : "#ff9878",
          );
        if (p.shield > 0 || p.immune > 0 || p.root > 0 || p.poison > 0)
          label(
            p.shield > 0
              ? "Proteção +" + Math.round(p.shield)
              : p.immune > 0
                ? "Protegido"
                : p.root > 0
                  ? "Preso"
                  : "Intoxicado",
            px,
            py - (p.hidden || p.bleed > 0 || p.burn > 0 ? 42 : 22),
            "#ffcd79",
          );
        c.fillStyle = "#141817";
        c.fillRect(px - 22, py, 44, 4);
        c.fillStyle = col;
        c.fillRect(px - 22, py, (44 * p.hp) / 100, 3);
        label(
          (p.guard ? "◆ " : "") +
            (p === g.human ? "VOCÊ" : p.name.split(" ")[0]) +
            " · " +
            (p.d + 1),
          px,
          py - 4,
          f === p ? col : "#fff",
        );
      }
  }
}
