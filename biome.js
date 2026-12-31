import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { alt, onBridge } from "./land.js";
import { crag } from "./grotto.js";

let tiles;
export function tile(i) {
  if (!tiles) {
    let atlas = document.querySelector("#materials");
    tiles = Array.from({ length: 4 }, (_, n) => {
      let c = document.createElement("canvas"),
        w = atlas.naturalWidth / 2,
        h = atlas.naturalHeight / 2;
      c.width = w - 14;
      c.height = h - 14;
      c.getContext("2d").drawImage(
        atlas,
        (n % 2) * w + 7,
        Math.floor(n / 2) * h + 7,
        c.width,
        c.height,
        0,
        0,
        c.width,
        c.height,
      );
      const texture = new T.CanvasTexture(c);
      texture.colorSpace = T.SRGBColorSpace;
      texture.wrapS = texture.wrapT = T.MirroredRepeatWrapping;
      texture.anisotropy = 4;
      return texture;
    });
  }
  return tiles[i];
}
const fract = (n) => n - Math.floor(n);
export function addBiomes(v, g) {
  const scene = v.scene;
  let seed = g.rotation * 224;
  const rand = () => fract(Math.sin(++seed * 12.9898) * 43758.545);
  v.banks = new T.Group();
  scene.add(v.banks);
  v.flow = { value: 0 };
  const river = new T.ShaderMaterial({
    uniforms: {
      phase: v.flow,
      bed: { value: tile(1) },
      ripples: { value: tile(2) },
    },
    vertexShader: `varying vec2 base;varying vec2 worldXZ;
    void main(){ base=uv;worldXZ=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float phase;uniform sampler2D bed;uniform sampler2D ripples; varying vec2 base;varying vec2 worldXZ;
      void main(){
        if(length(worldXZ)>245.)discard;vec2 p=base;
        float foamy=texture2D(ripples,vec2(p.x*1.64,p.y*.124-phase*.083)).g;
        float flow=texture2D(bed,vec2(p.x*1.31+foamy*.135,p.y*.137-phase*.052)).g;
        float ripple=sin((p.x+.11*flow+.06*sin(p.y*.76-phase))*39.+p.y*.52-phase*1.24);
        float shore=abs(p.x)+.08*flow+.027*ripple;
        float sand=smoothstep(.78,1.05,shore);
        float sparkle=smoothstep(.27,.45,flow+.26*foamy+.075*ripple);
        vec3 surface=mix(vec3(.011,.078,.111),vec3(.051,.26,.267),smoothstep(.19,1.,shore));
        vec3 pebbles=texture2D(bed,vec2(p.x*.77,p.y*.113)).rgb;
        vec3 water=mix(surface,pebbles*vec3(.58,.81,.67),sand*.89);
        water+=vec3(.22,.42,.46)*sparkle*(.14+.6*sand);
        water+=vec3(.04,.17,.15)*(flow+foamy);
        gl_FragColor=vec4(water,1.);
        #include <colorspace_fragment>
      }`,
    side: T.DoubleSide,
  });
  for (const r of g.rivers) {
    let vs = [],
      uv = [],
      ix = [];
    for (let j = 0; j <= 500; j++) {
      let t = j - 250;
      for (const side of [-1, 1]) {
        const reach =
          r.width +
          Math.sin(t * 0.53 + r.phase) * 0.18 +
          Math.sin(t * 1.84) * 0.09;
        const q = g.world(g.channel(r, t) + side * reach, t);
        vs.push(q.x, 0.038, q.z);
        uv.push(side, t);
      }
      if (
        j &&
        !g.bridges.some((b) => b.r === r && Math.abs(t - 0.5 - b.t) < 2.6)
      ) {
        let a = 2 * j;
        ix.push(a - 2, a - 1, a, a, a - 1, a + 1);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(vs, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(ix);
    const mesh = new T.Mesh(geo, river);

    v.banks.add(mesh);
  }
  const plank = new T.MeshStandardMaterial({
    map: tile(3),
    color: 0xc3ab87,
    roughness: 0.9,
    side: T.DoubleSide,
  });
  const rope = new T.MeshStandardMaterial({ color: 0x795932, roughness: 0.93 });
  const stone = new T.MeshStandardMaterial({
    map: tile(1),
    vertexColors: true,
    color: 0xbdb5aa,
    roughness: 0.95,
    side: T.DoubleSide,
  });
  const cover = new Map();
  for (const o of g.objects) {
    if (o.type === "pine") continue;
    const { x, z, r } = o;
    const key = Math.floor(x / 33) + Math.floor(z / 33) * 50;
    if (!cover.has(key)) cover.set(key, []);
    const rocks = cover.get(key);
    const y = alt(g, x, z);
    const h = r * (1.07 + 0.47 * rand());
    rocks.push(crag(x, y - 0.17 * r, z, r, h, r * 0.92, rand, 0xabb9c5, 0.24));
    for (let n = 0; n < 3; n++) {
      const a = n * 2.1 + rand(),
        s = r * (0.25 + rand() * 0.22);
      const px = x + Math.sin(a) * r * 0.7,
        pz = z + Math.cos(a) * r * 0.7;
      rocks.push(
        crag(
          px,
          alt(g, px, pz) - 0.07,
          pz,
          s,
          s * (1.15 + rand()),
          s,
          rand,
          0xccd0c2,
          0.21,
        ),
      );
    }
  }
  for (const rocks of cover.values()) {
    let mesh = new T.Mesh(mergeGeometries(rocks), stone);
    v.banks.add(mesh);
    for (const obj of rocks) obj.dispose();
  }
  for (const b of g.bridges) {
    const span = b.r.width + 3.95;
    const group = new T.Group();
    group.position.set(b.x, 0, b.z);
    group.rotation.y = -g.rotation;
    const boards = [],
      cords = [];
    const level = (x, z) => {
      let q = g.world(g.channel(b.r, b.t) + x, b.t + z);
      return alt(g, q.x, q.z);
    };
    const count = Math.ceil((span * 2) / 0.49);
    for (let j = 0; j < count; j++) {
      let x = -span + ((j + 0.5) * 2 * span) / count;
      let board = new RoundedBoxGeometry(
        6 + rand() * 0.32,
        0.2,
        (span * 2) / count - 0.016,
        1,
        0.032,
      );
      const uv = board.attributes.uv;
      for (let i = 0; i < uv.count; i++)
        uv.setXY(
          i,
          uv.getX(i) * 1.6 + randOffset(j),
          uv.getY(i) * 0.19 + 0.1 * (j % 8),
        );
      board.rotateY(Math.PI * 0.5 + rand() * 0.009);
      const pos = board.attributes.position;
      let y = 0.022 + rand() * 0.019;
      for (let i = 0; i < pos.count; i++)
        pos.setY(i, pos.getY(i) + level(x + pos.getX(i), pos.getZ(i)) + y);
      board.translate(x, 0, 0);
      board.computeVertexNormals();
      boards.push(board.index ? board.toNonIndexed() : board);
    }
    for (const sign of [-1, 1]) {
      const z = sign * 2.97,
        steps = Math.ceil(span / 1.78);
      for (let j = 0; j <= steps; j++) {
        const x = span * ((j / steps) * 2 - 1),
          y = level(x, z);
        let post = new T.CylinderGeometry(0.112, 0.16, 1.69, 9).toNonIndexed();
        post.rotateZ(rand() * 0.12 - 0.06);
        post.translate(x, y + 0.51, z);
        boards.push(post);
        for (const h of [0.79, 0.88, 1.12]) {
          let band = new T.TorusGeometry(0.135, 0.032, 4, 12);
          band.rotateX(1.57);
          band.translate(x, y + h, z);
          cords.push(band);
        }
        if (j < steps) {
          let next = x + (2 * span) / steps;
          for (let h of [0.48, 1.08]) {
            const curve = new T.CatmullRomCurve3([
              new T.Vector3(x, y + h, z),
              new T.Vector3(
                (x + next) / 2,
                (level(next, z) + y) / 2 + h - 0.2,
                z,
              ),
              new T.Vector3(next, level(next, z) + h, z),
            ]);
            cords.push(new T.TubeGeometry(curve, 9, 0.037, 5, false));
          }
        }
      }
    }
    for (let [parts, mat] of [
      [boards, plank],
      [cords, rope],
    ]) {
      let mesh = new T.Mesh(mergeGeometries(parts), mat);
      group.add(mesh);
      for (let obj of parts) obj.dispose();
    }
    v.banks.add(group);
  }
  // Scatter batched blades and flowering plants on a grid, culled by chunk.
  const groups = new Map();
  for (let i = 0; i < 14800; i++) {
    let x = rand() * 482 - 241,
      z = rand() * 482 - 241;
    let d = Math.hypot(x, z);
    if (
      d < (g.mapId === 1 ? 65 : g.mapId === 3 ? 48 : 30) ||
      d > 243 ||
      g.region({ x, z }) === "Rio" ||
      g.river({ x, z }, 4.7) ||
      onBridge(g, { x, z }, 1.45) ||
      g.tunnels.some((t) => Math.abs(t.x - x) < 9 && Math.abs(t.z - z) < 28)
    )
      continue;
    const key = Math.floor(x / 39) + Math.floor(z / 39) * 50;
    if (!groups.has(key)) groups.set(key, { vs: [], colors: [], rocks: [] });
    let { vs, colors, rocks } = groups.get(key);
    let y = alt(g, x, z);
    let slope = Math.hypot(alt(g, x + 1, z) - y, alt(g, x, z + 1) - y);
    if (slope > 0.59 && rand() > 0.38) {
      const s = 0.6 + rand() * 1.08;
      rocks.push(
        crag(x, y - 0.36, z, s * 1.44, s * 1.05, s, rand, 0xe3e9ed, 0.17),
      );
      continue;
    }
    if ([6, 7, 12, 14].includes(g.mapId)) continue;
    const flower = rand() < 0.18;
    let c = new T.Color(rand() < 0.53 ? 0x9eab57 : 0x808548);
    let col =
      flower && rand() > 0.42 ? new T.Color(0xffcd4d) : new T.Color(0xefe9c9);
    for (let j = 0; j < 11; j++) {
      let angle = rand() * Math.PI * 2,
        w = 0.042 + rand() * 0.043,
        h = 0.16 + rand() * 0.41;
      let px = x + rand() * 0.64,
        pz = z + rand() * 0.58,
        py = alt(g, px, pz);
      let dx = Math.sin(angle) * w,
        dz = Math.cos(angle) * w;
      vs.push(
        px - dx,
        py - 0.025,
        pz - dz,
        px + dx,
        py - 0.025,
        pz + dz,
        px + dz * 3,
        py + h,
        pz - dx * 3,
      );
      colors.push(0.021, 0.047, 0.015, 0.03, 0.049, 0.012, c.r, c.g, c.b);
      if (flower && j % 4 === 0) {
        vs.push(
          px + dz * 3 - 0.061,
          py + h,
          pz - dx * 3,
          px + dz * 3 + 0.061,
          py + h,
          pz - dx * 3,
          px + dz * 3,
          py + h + 0.063,
          pz - dx * 3 + 0.057,
        );
        for (let t = 0; t < 3; t++) colors.push(col.r, col.g, col.b);
      }
    }
  }
  const blades = new T.MeshBasicMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  });
  for (const { vs, colors, rocks } of groups.values()) {
    if (vs.length) {
      let geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.Float32BufferAttribute(vs, 3));
      geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
      v.banks.add(new T.Mesh(geo, blades));
    }
    if (rocks.length) v.banks.add(new T.Mesh(mergeGeometries(rocks), stone));
  }
}
function randOffset(i) {
  return Math.sin(i * 1.44) * 0.4;
}
