import * as T from "three";
import { alt } from "./land.js";
export const tropical = (g, o) =>
  g.mapId === 1 && o.type === "pine" && Math.hypot(o.x, o.z) < 98;
// A curved rachis and two rows of leaflets per frond. Build one static mesh
// per patch, with occlusion tested against the same projection as the actor.
export function palms(v, g, set) {
  const cells = new Map();
  const eye = (v.palmEye = new T.Vector3());
  const time = v.flow;
  const mat = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  });
  mat.onBeforeCompile = (s) => {
    s.uniforms.eye = { value: eye };
    s.uniforms.time = time;
    s.vertexShader =
      "uniform float time; varying vec3 xyz;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
    transformed.x+=sin(time*1.21+position.z*.63+position.x*.31)*.062*smoothstep(.04,.24,color.g);
    xyz=transformed;`,
      );
    s.fragmentShader =
      "uniform vec3 eye; varying vec3 xyz;\n" +
      s.fragmentShader.replace(
        "#include <clipping_planes_fragment>",
        `#include <clipping_planes_fragment>
     vec3 q=xyz-eye;float screenDist=length(vec2(q.x,(q.z-q.y)*.71));
     if(q.z+q.y>0. && screenDist<1.65 && fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.005837))))>smoothstep(.5,1.65,screenDist))discard;`,
      );
  };
  let seed = 94;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let o of g.objects) {
    if (!tropical(g, o)) continue;
    let key = Math.floor(o.x / 38) * 100 + Math.floor(o.z / 38);
    if (!cells.has(key)) cells.set(key, { v: [], c: [] });
    const { v: pos, c: col } = cells.get(key);
    const color = new T.Color();
    function triangle(a, b, c, tint, k) {
      color.set(tint);
      pos.push(...a, ...b, ...c);
      for (const f of [0.66, 0.93, 1.09])
        col.push(color.r * k * f, color.g * k * f, color.b * k * f);
    }
    const y = alt(g, o.x, o.z),
      h = 4.35 + 2.57 * rand(),
      lean = (rand() - 0.5) * 1.14;
    const trunk = (l, j) => {
      let t = l / 12,
        r = (0.25 + 0.18 * (1 - t) ** 3 + 0.038 * (l % 2)) * o.r;
      return [
        o.x + lean * t * t + Math.sin((j * Math.PI) / 4) * r,
        y - 0.4 + (h + 0.4) * t,
        o.z + Math.cos((j * Math.PI) / 4) * r,
      ];
    };
    for (let l = 0; l < 12; l++)
      for (let j = 0; j < 8; j++) {
        const a = trunk(l, j),
          b = trunk(l, j + 1),
          c = trunk(l + 1, j + 1),
          d = trunk(l + 1, j),
          k = 0.61 + rand() * 0.6;
        triangle(a, b, c, 0x775038, k);
        triangle(a, c, d, 0x775038, k);
      }
    const phase = rand() * 6;
    for (let j = 0; j < 13; j++) {
      let a = j * 2.4 + phase,
        dx = Math.cos(a),
        dz = Math.sin(a),
        reach = (j < 8 ? 3.2 : 1.9) + rand() * 0.8;
      const up = j < 8 ? -1.4 * rand() : 1 + rand();
      const at = (t, w = 0) => [
        o.x + lean + t * reach * dx - w * dz,
        y + h + up * t + Math.sin(t * Math.PI) * 1.18 - Math.abs(w) * 0.61,
        o.z + t * reach * dz + w * dx,
      ];
      const tint = [0x426928, 0x769333, 0x335a32, 0x507c37, 0x638e37][j % 5];
      for (let l = 0; l < 13; l++) {
        let t = l / 13;
        const r = at(t),
          b = at(t + 1.08 / 13);
        for (const side of [-1, 1]) {
          let w =
            (0.13 + 0.53 * Math.sin(t * Math.PI) ** 0.65) *
            side *
            (0.86 + rand() * 0.18);
          const p = at(t + 0.11, w),
            q = at(t + 0.16, w * 0.92);
          const k = (j < 8 ? 0.89 : 1.29) * (0.48 + t * 0.7 + rand() * 0.34);
          triangle(r, b, p, tint, k);
          triangle(b, q, p, tint, k);
        }
      }
    }
  }
  for (const { v, c } of cells.values()) {
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(v, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(c, 3));
    geo.computeVertexNormals();
    set.add(new T.Mesh(geo, mat));
  }
}
