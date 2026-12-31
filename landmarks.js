import { palms } from "./palms.js";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { tile } from "./biome.js";
const tau = 2 * Math.PI;
const alloy = (color, metalness = 0.45, roughness = 0.53) =>
  new T.MeshStandardMaterial({
    color,
    metalness,
    roughness,
    side: T.DoubleSide,
  });
// Batches share one material per finish. All variations use a local visual seed.
export function landmarks(v, g) {
  const set = new T.Group(),
    center = new T.Group();
  v.scene.add(set);
  set.add(center);
  v.landmarks = set;
  v.horn = center;
  let seed = 241 + g.mapId;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const parts = new Map();
  function add(geo, mat, group = set) {
    if (!parts.has(mat)) parts.set(mat, { shapes: [], group });
    parts.get(mat).shapes.push(geo.index ? geo.toNonIndexed() : geo);
  }
  const bronze = alloy(0xd3a461, 0.52),
    dark = alloy(0x26323a, 0.5),
    steel = alloy(0xafbfc6, 0.62),
    rock = alloy(0xc6b9a5, 0.03, 0.92);
  rock.map = tile(1);
  const clock = g.mapId === 1,
    paradise = g.mapId === 2,
    ruins = g.mapId === 3;
  for (let { x, z } of g.starts) {
    const radius = clock ? 0.92 : 1.05;
    for (const [r, y, h, m] of [
      [1, 0.032, 0.065, dark],
      [0.968, 0.069, 0.014, ruins ? rock : steel],
      [0.82, 0.078, 0.01, ruins ? bronze : dark],
    ]) {
      add(
        new T.CylinderGeometry(r * radius, r * radius, h, 32).translate(
          x,
          y,
          z,
        ),
        m,
      );
    }
    add(
      new T.TorusGeometry(radius * 0.91, 0.023, 5, 36)
        .rotateX(Math.PI / 2)
        .translate(x, 0.083, z),
      bronze,
    );
  }
  if (clock) {
    palms(v, g, set);
    const sea = new T.ShaderMaterial({
      uniforms: {
        t: v.flow,
        noiseTex: { value: tile(1) },
        fine: { value: tile(2) },
      },
      vertexShader: `varying vec2 coast;
     void main(){coast=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 coast;uniform sampler2D noiseTex,fine;uniform float t;
     void main(){
       vec2 p=coast;
       float d=length(p),a=atan(p.x,p.y);
       float side=abs(sin(a-0.5235987756*floor(a/0.5235987756+.5)))*d;
       float bank=min(min(d-30.,62.-d),side-1.82);
       vec2 sw=vec2(sin(p.y*.31+p.x*.061),sin(p.x*.34+p.y*.22));
       float w=texture2D(noiseTex,(p+sw*1.65)*.087+vec2(t*.017,t*.029)).g;
       float f=texture2D(fine,mat2(.6,.8,-.8,.6)*p*vec2(.27,.53)+vec2(-t*.044,t*.07)+.12*w).g;
       float light=sin(d*3.7-t*2.2+a*7.+w*6.)*.5+.5;
       float foam=1.-smoothstep(.0,1.85,bank+.42*light-w*1.3);
       vec3 c=mix(vec3(.009,.062,.092),vec3(.074,.34,.35),1.-smoothstep(0.,6.,bank));
       c+=vec3(.1,.22,.25)*(w+f)+smoothstep(.43,.61,w+f*.65+light*.08)*.18;
       c=mix(c,vec3(.72,.88,.84),foam*(.21+.65*light+.42*f));
       gl_FragColor=vec4(c,1.);
       #include <colorspace_fragment>
     }`,
    });
    const lagoon = new T.Mesh(new T.RingGeometry(30, 62, 240), sea);
    lagoon.rotation.x = -Math.PI / 2;
    lagoon.position.y = 0.028;
    set.add(lagoon);
    const paving = alloy(0x8a8580, 0.03, 0.85);
    paving.map = tile(1);
    for (let k = 0; k < 12; k++) {
      const a = (k * tau) / 12;
      for (let j = 0; j < 22; j++) {
        let z = 29.8 + (j + 0.5) * 1.5;
        add(
          new T.BoxGeometry(3.74, 0.14, 1.484)
            .translate(0, 0.022, z)
            .rotateY(a),
          paving,
        );
        for (const s of [-1, 1])
          add(
            new T.BoxGeometry(0.19, 0.21, 1.485)
              .translate(s * 1.78, 0.035, z)
              .rotateY(a),
            dark,
          );
      }
    }
  }
  if (paradise) {
    const cream = alloy(0xffefd7, 0.17, 0.41),
      lilac = alloy(0xaaa9c2, 0.36),
      brass = alloy(0xe0ae54, 0.39);
    for (let j = 0; j < 8; j++) {
      const theta = ((j + 0.5) * tau) / 8;
      let vs = [],
        uv = [],
        ix = [];
      for (let k = 0; k <= 24; k++) {
        let t = k / 24;
        for (let h = 0; h <= 8; h++) {
          let u = h / 4 - 1,
            a = theta + u * 0.38 * (1 - t);
          const r =
            1.77 + 4.55 * (1 - t) ** 3 + 0.54 * u * u * (1 - t) + 0.7 * t * t;
          vs.push(
            Math.sin(a) * r,
            0.14 + t * (j % 2 ? 9 : 11.5),
            Math.cos(a) * r,
          );
          uv.push(h / 8, t);
          if (k && h) {
            let n = k * 9 + h;
            ix.push(n - 10, n - 1, n, n, n - 9, n - 10);
          }
        }
      }
      const geo = new T.BufferGeometry();
      geo.setIndex(ix);
      geo.setAttribute("position", new T.Float32BufferAttribute(vs, 3));
      geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      geo.computeVertexNormals();
      add(geo, j % 2 ? lilac : cream, center);
      for (let h of [0, 8]) {
        let path = Array.from({ length: 25 }, (_, k) =>
          new T.Vector3().fromArray(vs, (k * 9 + h) * 3),
        );
        add(
          new T.TubeGeometry(new T.CatmullRomCurve3(path), 24, 0.044, 5, false),
          brass,
          center,
        );
      }
    }
    add(
      new T.CylinderGeometry(6.7, 6.92, 0.21, 8).translate(0, 0.04, 0),
      brass,
      center,
    );
    // Separate shadows, foliage, flower heads and bright petal clusters.
    const colors = [0xffcb38, 0xf77687, 0xb4a0f4, 0xeff2ed, 0xe44246, 0x8fc5ec];
    let positions = [],
      tints = [];
    const texcoords = [];
    const bloom = document.createElement("canvas");
    bloom.width = bloom.height = 96;
    const brush = bloom.getContext("2d");
    brush.translate(48, 48);
    for (let i = 0; i < 9; i++) {
      brush.rotate(tau / 9);
      const tint = brush.createLinearGradient(0, 0, 0, 44);
      tint.addColorStop(0, "#937652");
      tint.addColorStop(0.68, "#fff7ee");
      tint.addColorStop(1, "#fffff9");
      brush.fillStyle = tint;
      brush.beginPath();
      brush.ellipse(0, 23, 10, 21, 0, 0, tau);
      brush.fill();
    }
    brush.fillStyle = "#ffe29c";
    brush.beginPath();
    brush.arc(0, 0, 11, 0, tau);
    brush.fill();
    const petals = new T.CanvasTexture(bloom);
    petals.colorSpace = T.SRGBColorSpace;
    const tri = (x, y, z, r, c) => {
      const brightness = 0.65 + random() * 0.47;
      for (const [u, v] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 0],
        [1, 1],
        [0, 1],
      ]) {
        const f = 0.7 + v * 0.45;
        positions.push(
          x + (2 * u - 1) * r,
          y + (2 * v - 1) * r * 0.68,
          z - (2 * v - 1) * r * 0.73,
        );
        texcoords.push(u, v);
        tints.push(
          c.r * f * brightness,
          c.g * f * brightness,
          c.b * f * brightness,
        );
      }
    };
    for (let i = 0; i < 24; i++) {
      let a = (i * tau) / 24,
        c = new T.Color(colors[i % 6]);
      for (let j = 0; j < 390; j++) {
        let u = random(),
          r = 7.7 + u * (12.2 + 1.2 * (i % 2)),
          b = a + (random() - 0.5) * 0.142 * Math.sin(u * Math.PI) ** 0.51;
        let x = Math.sin(b) * r,
          z = Math.cos(b) * r;
        tri(x, 0.082, z, 0.19, new T.Color(0x51631a));
        tri(x, 0.19 + random() * 0.13, z, 0.085 + random() * 0.115, c);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(tints, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(texcoords, 2));
    set.add(
      new T.Mesh(
        geo,
        new T.MeshBasicMaterial({
          vertexColors: true,
          side: T.DoubleSide,
          map: petals,
          alphaTest: 0.36,
          alphaToCoverage: true,
        }),
      ),
    );
  } else if (ruins) {
    const plaster = alloy(0xd8b990, 0.02, 0.89);
    plaster.map = tile(1);
    const rust = alloy(0x674330, 0.37, 0.8);
    for (let i = 0; i < 40; i++) {
      const a = (i * tau) / 40;
      if (i % 5 === 0) continue;
      for (let j = 0; j < 5; j++)
        add(
          new T.BoxGeometry(5.68 + j * 0.17, 0.61, 1.2)
            .translate(0, 0.26 + j * 0.59, 36 + j * 1.05)
            .rotateY(a),
          plaster,
        );
      if (Math.cos(a) < 0.5) {
        for (const s of [-1, 1])
          add(
            new T.BoxGeometry(0.63, 8, 0.91)
              .translate(s * 2.94, 6.22, 40)
              .rotateY(a),
            plaster,
          );
        add(
          new T.BoxGeometry(6.36, 1, 1.1).translate(0, 10.28, 40).rotateY(a),
          rust,
        );
        for (let j = 0; j < 5; j++)
          add(
            new T.BoxGeometry(0.17, 6.9, 0.32)
              .translate(j - 2, 6.55, 40)
              .rotateY(a),
            rust,
          );
      }
    }
    for (let j = 0; j < 75; j++) {
      let s = 0.2 + random() ** 3 * 1.6;
      add(
        new T.DodecahedronGeometry(s, 0)
          .scale(1, 0.46, 0.85)
          .rotateY(j)
          .translate(random() * 10 - 5, 0.05, random() * 7 - 3.5),
        plaster,
      );
    }
    for (let j = 0; j < 9; j++)
      add(
        new T.BoxGeometry(0.44 + random() * 0.7, 5 + random() * 3, 1.32)
          .rotateX(0.34)
          .rotateZ(j % 2 ? 0.77 : -0.88)
          .translate(random() * 5 - 2.5, 1.23, random() * 3 - 1.8),
        j % 4 ? plaster : rust,
      );
  } else {
    // Folded plate shell, open toward the field. Staggered seams catch the rim light.
    const panels = [0x596875, 0x9aa5ad, 0x475363, 0xdce0da].map((c) =>
      alloy(c, clock ? 0.53 : 0.39, 0.46),
    );
    const rib = alloy(0xc9a765, 0.51);
    const point = (u, t) => {
      let a = Math.PI * (0.03 + 0.94 * u),
        r = 0.35 + 4.58 * t ** 1.72;
      return new T.Vector3(
        r * Math.cos(a) - 1.6 * Math.sin(t * 4.6),
        0.12 + Math.sin(a) * r * 1.12,
        -6.5 + 10.5 * t - 1.45 * Math.sin(a) * t,
      );
    };
    for (let j = 0; j < 9; j++) {
      for (let k = 0; k < 4; k++) {
        const p = [
          point(j / 9, k / 4),
          point(j / 9, (k + 1) / 4),
          point((j + 1) / 9, (k + 1) / 4),
          point((j + 1) / 9, k / 4),
        ];
        let geo = new T.BufferGeometry().setFromPoints([
          p[0],
          p[1],
          p[2],
          p[0],
          p[2],
          p[3],
        ]);
        geo.computeVertexNormals();
        add(geo, panels[(j * 3 + k * 2) % 4], center);
      }
    }
    const arc = Array.from({ length: 10 }, (_, j) => point(j / 9, 1));
    add(
      new T.TubeGeometry(new T.CatmullRomCurve3(arc), 32, 0.083, 5, false),
      rib,
      center,
    );
    center.rotation.y = -0.61;
  }
  for (const [material, { shapes, group }] of parts) {
    const geo = mergeGeometries(shapes);
    group.add(new T.Mesh(geo, material));
    for (const shape of shapes) shape.dispose();
  }
  // Fade just the monument while the followed tribute is under its silhouette.
  v.monument = center.children.map((o) => o.material);
}
