import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { underground, widthAt } from "./land.js";
export function gallery(group, c, rng, stone) {
  const blocks = [],
    roots = [],
    gold = [];
  function masonry(x, z, y, w, d, h, shade, rotate = 0, deck = false) {
    const geom = new RoundedBoxGeometry(w, h, d, 1, 0.037);
    geom.rotateY(rotate);
    const pos = geom.attributes.position,
      uv = geom.attributes.uv;
    const colors = [],
      off = rng(),
      tint = new T.Color(shade);
    for (let i = 0; i < pos.count; i++) {
      let vx = x + pos.getX(i),
        vz = z + pos.getZ(i);
      const k = 0.67 + 0.32 * (0.5 + pos.getY(i) / h);
      colors.push(tint.r * k, tint.g * k, tint.b * k);
      uv.setXY(
        i,
        off + uv.getX(i) * w * 0.54,
        uv.getY(i) * Math.max(h, d) * 0.59,
      );
      pos.setXYZ(
        i,
        vx,
        y + pos.getY(i) + (deck ? underground(c, vz + c.z, vx + c.x) : 0),
        vz,
      );
    }
    geom.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geom.computeVertexNormals();
    blocks.push(geom);
  }
  // Worn slabs span the stream. Surface height is sampled by both physics and rendering.
  for (let j = -18; j <= 18; j++) {
    let z = -5.65 + j * 0.816;
    for (let i = -1; i <= 1; i++) {
      if (Math.abs(j) > 9 && (Math.abs(j) > 14 || (i !== 0 && rng() > 0.8)))
        continue;
      const x = i * 1.018 + (rng() - 0.5) * 0.065;
      masonry(
        x,
        z,
        -0.095 + rng() * 0.017,
        0.994,
        0.795,
        0.27,
        [0xa7a99a, 0x998a7b, 0xaba595, 0xb4ab97][Math.floor(rng() * 4)],
        0.032 * (rng() - 0.5),
        true,
      );
    }
    if (Math.abs(j) < 6) {
      for (let side of [-1, 1]) {
        masonry(side * 1.64, z, -0.22, 0.32, 0.803, 0.68, 0x737371, 0, true);
      }
    }
  }
  for (const sign of [-1, 1])
    for (let j of [-16, -10, -2, 6, 14]) {
      const x = sign * (widthAt(c, c.z + j) + 0.06),
        y = underground(c, c.z + j);
      const layers = 3 + Math.floor(rng() * 4);
      for (let k = 0; k < layers; k++) {
        masonry(
          x,
          j,
          y + 0.32 + k * 0.69,
          k === 0 ? 1.6 : 1.13,
          k === 0 ? 1.48 : 1.09,
          0.655,
          0x9aa19b,
          0.07 * rng(),
        );
      }
      masonry(
        x,
        j,
        y + 0.16 + layers * 0.69,
        1.43,
        1.36,
        0.32,
        0x9b9e90,
        0.07 * rng(),
      );
      for (let k = 0; k < 4; k++) {
        const z = j + k * 0.17,
          px = x - sign * (0.51 + 0.11 * rng());
        const path = new T.CatmullRomCurve3([
          new T.Vector3(x + sign * 2.32, y + 5.29, z - 1.67),
          new T.Vector3(x + sign * 0.62, y + 4.2, z - 0.86),
          new T.Vector3(px, y + 3.56, z - 0.54),
          new T.Vector3(px - sign * 0.22, y + 2.92, z + 0.18),
          new T.Vector3(px + sign * 0.25, y + 1.1 + rng() * 1.44, z + 0.73),
        ]);
        roots.push(
          new T.TubeGeometry(path, 10, 0.022 + 0.04 * rng(), 4, false),
        );
      }
      for (let k = 0; k < 6; k++) {
        let size = 0.12 + 0.18 * rng();
        let wick = new T.CylinderGeometry(0.035, 0.052, size, 5);
        wick.translate(
          x - sign * (0.23 + 0.35 * rng()),
          y + layers * 0.69 + 0.33 + size * 0.5,
          j - 0.52 + k * 0.2,
        );
        gold.push(wick);
      }
    }
  for (const [parts, material] of [
    [
      blocks,
      new T.MeshStandardMaterial({
        map: stone,
        vertexColors: true,
        roughness: 0.85,
      }),
    ],
    [roots, new T.MeshStandardMaterial({ color: 0x432d1f })],
    [gold, new T.MeshBasicMaterial({ color: 0xffca72 })],
  ]) {
    group.add(new T.Mesh(mergeGeometries(parts), material));
    for (let part of parts) part.dispose();
  }
}
export function atmosphere(ctx, g, f, room, w, h, X, Y, scale) {
  if (g.dark && !room) return;
  ctx.save();
  let sun = room ? { x: room.x - 1.8, z: room.z - 6 } : f;
  let x = room ? X(sun) : w * 0.28,
    y = room ? Y(sun) : h * 0.37;
  let r = room ? 5.8 * scale : w * 0.64;
  const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
  glow.addColorStop(0, room ? "#88eddf29" : "#ffe3a317");
  glow.addColorStop(1, "#b8f1e200");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  ctx.translate(x, y);
  ctx.rotate(-0.46);
  for (let k = -4; k <= 4; k++) {
    const u = (k * 0.48 + Math.sin(k * 13) * 0.35) * scale;
    let b = scale * (0.08 + 0.23 * (0.5 + 0.5 * Math.sin(k * 42)));
    const grad = ctx.createLinearGradient(u - b * 2, 0, u + b * 2, 0);
    grad.addColorStop(0, "#e7fffc00");
    grad.addColorStop(0.5, room ? "#d6ffdf11" : "#fff4c807");
    grad.addColorStop(1, "#d6ffdf00");
    ctx.fillStyle = grad;
    ctx.fillRect(u - b * 2, -h * 1.65, b * 4, h * 1.65);
  }
  ctx.restore();
  ctx.save();
  for (let i = 0; i < 45; i++) {
    const phase = i * 4.053 + g.time * 0.55;
    ctx.globalAlpha = 0.5 * (1 + Math.sin(phase)) * (room ? 0.66 : 0.36);
    ctx.fillStyle = "#fff4bb";
    ctx.beginPath();
    ctx.arc(
      x + Math.cos(i * 6.51) * r * 0.74 + Math.sin(phase) * 8,
      y + Math.sin(i * 2.44) * r * 0.64 + Math.cos(phase * 0.77) * 13,
      0.55 + 0.42 * (1 + Math.sin(i * 2.18)),
      0,
      6.29,
    );
    ctx.fill();
  }
  ctx.restore();
}
