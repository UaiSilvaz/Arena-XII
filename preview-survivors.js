import { dress } from "./gear.js";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { colors } from "./game.js";
const orb = new T.SphereGeometry(0.5, 24, 16),
  gem = new T.OctahedronGeometry(0.5),
  horn = new T.ConeGeometry(0.5, 1, 7),
  tube = new T.CylinderGeometry(0.5, 0.5, 1, 9),
  chest = new T.CylinderGeometry(0.5, 0.32, 1, 9),
  skirt = new T.CylinderGeometry(0.32, 0.5, 1, 10);
const gold = "#ffcd71",
  steel = "#ccddeb",
  dark = "#182235",
  hide = "#282328";
function batch(node) {
  const parts = [];
  node.children.slice().forEach((m) => {
    if (!m.isMesh) return;
    m.updateMatrix();
    let geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    geo.applyMatrix4(m.matrix);
    geo.deleteAttribute("uv");
    const col = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < col.length; i += 3) m.material.color.toArray(col, i);
    geo.setAttribute("color", new T.BufferAttribute(col, 3));
    parts.push(geo);
    node.remove(m);
    m.material.dispose();
  });
  let mesh = new T.Mesh(
    mergeGeometries(parts),
    new T.MeshPhongMaterial({
      vertexColors: true,
      shininess: 10,
      specular: 0x17191e,
    }),
  );
  mesh.material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 clothCoord;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nclothCoord=position;",
      );
    shader.fragmentShader =
      "varying vec3 clothCoord;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
  float grain=fract(sin(dot(floor(clothCoord*127.),vec3(15.11,19.67,12.37)))*425.73);
  float fold=sin(clothCoord.y*57.+5.*sin(clothCoord.x*3.+clothCoord.z*6.));
  diffuseColor.rgb*=.91+grain*.18+fold*.068;`,
      );
  };
  node.add(mesh);
  parts.forEach((g) => g.dispose());
}
const pack = new T.BoxGeometry();
// Front of the head: fit the original portrait onto a curved cheek/jaw profile.
// The atlas has individual landmarks for eyes, chin, and face width.
const eyes = [
  44, 47, 46, 52, 45, 49, 44, 46, 44, 46, 47, 49, 44, 47, 45, 47, 45, 47, 44,
  50, 45, 48, 46, 49,
];
const centers = [
  64, 64, 62, 61, 66, 66, 64, 61, 64, 62, 65, 67, 62, 64, 65, 64, 66, 66, 63,
  64, 65, 66, 64, 67,
];
const jaws = [
  98, 96, 98, 98, 99, 100, 98, 96, 99, 99, 99, 99, 103, 96, 100, 97, 99, 100,
  98, 96, 101, 98, 100, 99,
];
function faceMesh(id, atlas, extra) {
  let geo = new T.BufferGeometry(),
    vertices = [],
    uv = [],
    indices = [];
  const profile = [
    [2.175, 0.064, 0.211],
    [2.212, 0.157, 0.274],
    [2.294, 0.228, 0.294],
    [2.398, 0.275, 0.312],
    [2.5, 0.302, 0.306],
    [2.59, 0.299, 0.304],
    [2.71, 0.285, 0.268],
    [2.79, 0.226, 0.222],
    [2.84, 0.11, 0.133],
  ];
  for (let j = 0; j < profile.length; j++) {
    let [y, w, d] = profile[j];
    for (let i = 0; i <= 32; i++) {
      let a = (i / 32 - 0.5) * Math.PI * 1.16,
        x = Math.sin(a) * w,
        z = 0.035 + Math.cos(a) * d;
      z += 0.052 * Math.exp(-((x * x) / 0.0025 + (y - 2.398) ** 2 / 0.007));
      vertices.push(x, y, z);
      let center = extra
          ? [
              68, 64, 63, 64, 64, 67, 65, 65, 65, 65, 62, 66, 67, 64, 64, 65,
              65, 65, 67, 64, 64, 66, 65, 67,
            ][id] / 120
          : centers[id] / 120,
        half = (id % 2 ? 30 : 34) / 120;
      let u = center + half * Math.sin(a * 0.92);
      let v = extra
        ? 0.402 + (2.55 - y) * 1.1
        : (eyes[id] + ((2.55 - y) * (jaws[id] - eyes[id])) / 0.375) / 120;
      uv.push(((id % 6) + u) / 6, 1 - (Math.floor(id / 6) + v) / 4);
      if (j && i) {
        let n = j * 33 + i;
        indices.push(n - 34, n - 33, n, n - 34, n, n - 1);
      }
    }
  }
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return new T.Mesh(
    geo,
    new T.MeshStandardMaterial({
      roughness: 0.83,
      map: atlas,
      emissiveMap: atlas,
      emissive: 0x161616,
      emissiveIntensity: 0.24,
      side: T.DoubleSide,
    }),
  );
}

function group(parent, x = 0, y = 0, z = 0) {
  let g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
// Each row of the loft defines height, lateral and front-to-back radii, and center offset.
// Split front and back UV islands so the zipper and the seams follow the chest.
function garment(parent, rows, mat, zone = 2) {
  let pos = [],
    uv = [],
    idx = [],
    n = 28;
  for (let side of [0, 1]) {
    let offset = pos.length / 3;
    for (let j = 0; j < rows.length; j++) {
      let [y, w, d, z = 0] = rows[j],
        v = (y - rows[0][0]) / (rows.at(-1)[0] - rows[0][0]);
      for (let i = 0; i <= n; i++) {
        let t = i / n,
          a = Math.PI * (t - 0.5 + side),
          u = zone === 0 ? 0.5 - 0.5 * Math.cos(t * Math.PI) : t;
        let fold =
          1 + (j && j < rows.length - 1 ? 0.016 * Math.sin(a * 4 + v * 19) : 0);
        pos.push(w * Math.sin(a) * fold, y, z + d * Math.cos(a) * fold);
        uv.push(
          (zone === 0 ? side : zone % 2) * 0.5 + 0.012 + u * 0.476,
          (zone === 0 ? 0.5 : 0) + 0.015 + v * 0.47,
        );
        if (j && i) {
          let k = offset + j * (n + 1) + i;
          idx.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1);
        }
      }
    }
  }
  let geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  let mesh = new T.Mesh(geo, mat);
  parent.add(mesh);
  return mesh;
}
export function actor(p, atlas, fabric) {
  const root = new T.Group(),
    body = new T.Group(),
    d = p.d,
    k = p.id % 2,
    id = p.face % 24,
    mark = new T.Color(p.outfit.palette.shirt).lerp(
      new T.Color(colors[d]),
      0.27,
    ),
    skin =
      p.face >= 24
        ? [
            "#945944",
            "#814d39",
            "#502f26",
            "#d4956a",
            "#aa765a",
            "#c48468",
            "#ae7657",
            "#5e392c",
            "#784738",
            "#b9785c",
            "#b77555",
            "#aa775c",
            "#82472f",
            "#a66951",
            "#bd805d",
            "#44241e",
            "#996048",
            "#966349",
            "#713c26",
            "#b06d50",
            "#522e24",
            "#b47255",
            "#844b35",
            "#ab6f58",
          ][id]
        : [
            "#b97651",
            "#efbb92",
            "#c48358",
            "#d8956a",
            "#ecaa77",
            "#e6b387",
            "#6d3826",
            "#79452f",
            "#ca8655",
            "#e2a172",
            "#d79968",
            "#f0b284",
            "#c27953",
            "#ffbf96",
            "#8f492f",
            "#a76042",
            "#ce8057",
            "#ce885c",
            "#dca674",
            "#e5a376",
            "#bf7750",
            "#dda279",
            "#bd7754",
            "#7e4932",
          ][id],
    hair =
      p.face >= 24
        ? {
            3: "#916244",
            5: "#873f23",
            6: "#b88355",
            10: "#833914",
            14: "#c4976b",
            23: "#8f4d31",
          }[id] || "#211915"
        : [
            "#382219",
            "#3a2017",
            "#171212",
            "#1b1516",
            "#995c27",
            "#b37e46",
            "#22171b",
            "#271418",
            "#362119",
            "#422418",
            "#211820",
            "#211816",
            "#693817",
            "#9c431d",
            "#231617",
            "#251a19",
            "#3f281d",
            "#402721",
            "#dfb273",
            "#221a16",
            "#5f3820",
            "#524031",
            "#311d17",
            "#211716",
          ][id],
    jacket = p.outfit.palette.jacket,
    pants = p.outfit.palette.trousers,
    width = (k ? 0.8 : 0.91) * (d === 1 || d === 11 ? 1.08 : 1),
    cloth = p.outfit.palette.shirt,
    leather = p.outfit.palette.belt,
    trim = "#aba28a";
  root.add(body);
  function part(o, geo, c, x, y, z, w, h, b, roll = 0, pitch = 0) {
    let m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: c }));
    o.add(m);
    m.position.set(x, y, z);
    m.scale.set(w, h, b);
    m.rotation.set(pitch, 0, roll);
    return m;
  }
  function piece(...args) {
    return part(body, ...args);
  }

  const pivot = group(root),
    skeleton = group(root);
  skeleton.add(pivot);
  pivot.position.y = 1.665;
  pivot.add(body);
  body.position.y = -1.665;
  const suit = group(body);
  function textile(c, amount) {
    return new T.MeshStandardMaterial({
      map: fabric,
      color: new T.Color(c).multiplyScalar(amount),
      roughness: 0.87,
      side: T.DoubleSide,
    });
  }
  let coat = textile(
    new T.Color(jacket).lerp(new T.Color("#aaa7a1"), 0.23),
    9.8,
  );
  let sleeves = textile(
    new T.Color(jacket).lerp(new T.Color("#828685"), 0.18),
    7.8,
  );
  let trousers = textile(
    new T.Color(pants).lerp(new T.Color("#88877d"), 0.24),
    6.1,
  );
  let boot = textile(p.outfit.palette.boots, 7.4);
  const waist = k ? 0.273 : 0.326,
    shoulder = width * 0.49;
  garment(
    suit,
    [
      [1.55, 0.35, 0.208],
      [1.59, 0.37, 0.23],
      [1.66, 0.369, 0.225],
      [1.755, 0.333, 0.208],
      [1.78, 0.337, 0.22],
      [1.83, 0.348, 0.216],
      [1.86, 0.326, 0.203],
      [1.91, waist + 0.02, 0.206],
      [1.99, waist, 0.195],
      [2.07, waist + 0.01, 0.211],
      [2.18, waist + 0.035, 0.216],
      [2.31, shoulder * 0.9, 0.25],
      [2.435, shoulder * 0.99, k ? 0.283 : 0.262, 0.012],
      [2.56, shoulder * 1.04, 0.242],
      [2.65, shoulder, 0.209],
      [2.71, shoulder * 0.81, 0.187],
      [2.77, 0.182, 0.15],
      [2.81, 0.145, 0.141],
    ],
    coat,
    0,
  );
  garment(
    suit,
    [
      [1.405, 0.218, 0.168],
      [1.54, 0.352, 0.216],
      [1.67, 0.358, 0.217],
      [1.75, 0.315, 0.19],
    ],
    trousers,
  );
  piece(
    orb,
    new T.Color(skin).multiplyScalar(0.54),
    0,
    2.858,
    0,
    0.301,
    0.45,
    0.29,
  );
  piece(tube, leather, 0, 1.758, 0, 0.726, 0.114, 0.468);
  piece(pack, trim, 0, 1.751, 0.245, 0.156, 0.079, 0.034);
  piece(pack, cloth, 0, 1.75, 0.265, 0.101, 0.044, 0.02);
  for (let side of [-1, 1]) {
    piece(orb, leather, side * 0.333, 1.72, 0.079, 0.138, 0.216, 0.236);
    piece(pack, cloth, side * 0.335, 1.69, 0.124, 0.106, 0.157, 0.141);
    piece(pack, trim, side * 0.334, 1.705, 0.2, 0.033, 0.051, 0.018);
  }
  // Folded hood and district scarf
  for (let j = 0; j < 4; j++)
    piece(
      orb,
      j % 2 ? cloth : jacket,
      0,
      2.67 + j * 0.034,
      -0.1,
      0.72 - j * 0.061,
      0.164,
      0.574,
      j % 2 ? 0.11 : -0.11,
    );
  piece(orb, mark, 0, 2.778, 0.004, 0.431, 0.099, 0.418, -0.07);
  if (id % 3 === 0)
    piece(pack, mark, 0.128, 2.655, 0.216, 0.102, 0.29, 0.028, 0.41);
  let head = new T.Group();
  body.add(head);
  const detail = (...args) => part(head, ...args);
  detail(orb, skin, 0, 2.535, -0.049, 0.569, 0.676, 0.525);
  for (let sign of [-1, 1])
    detail(orb, skin, 0.288 * sign, 2.485, 0.001, 0.073, 0.159, 0.116);
  if (id === 12 && p.face < 24) {
    detail(orb, "#613d2d", 0, 2.704, -0.07, 0.596, 0.37, 0.543);
    detail(orb, "#654232", 0, 2.562, -0.193, 0.577, 0.419, 0.311);
  } else {
    const close = [2, 6, 14, 19, 22].includes(id);
    const length = close ? 0.068 : k ? 0.19 : 0.174;
    detail(orb, hair, 0, 2.738, -0.036, 0.634, 0.33, 0.594);
    detail(orb, hair, 0, 2.526, -0.167, 0.63, 0.557, 0.421);
    for (let i = 0; i < 46; i++) {
      let a = i * 2.4 + id,
        distance = Math.sqrt(i / 46),
        wiggle = 0.034 * Math.sin(i * 11);
      let strand = detail(
        orb,
        new T.Color(hair).multiplyScalar(0.66 + 0.58 * Math.cos(a) ** 2),
        Math.cos(a) * distance * 0.293,
        2.845 - 0.157 * distance * distance + wiggle,
        Math.sin(a) * distance * 0.26 - 0.052,
        0.127,
        length + 0.032 * Math.cos(a),
        0.169,
        -0.63 + Math.sin(a) * 0.49,
        -0.59,
      );
      strand.rotation.y = Math.sin(a) * 0.53;
    }
    for (let j = 0; j < 38; j++) {
      let a = j * 2.39,
        r = 0.2 + (0.115 * (j % 4)) / 3;
      let shade = new T.Color(hair).multiplyScalar(0.48 + (j % 5) * 0.18);
      detail(
        orb,
        shade,
        Math.sin(a) * r,
        2.736 + 0.079 * Math.sin(a * 6),
        Math.cos(a) * r - 0.046,
        0.07,
        close ? 0.172 : 0.274,
        0.103,
        Math.cos(a) * 0.68,
        -0.55,
      );
    }
    if (k || id === 14 || id === 10) {
      const braid = [5, 7, 14, 17, 23].includes(id);
      for (let j = 0; j < (braid ? 3 : 1); j++) {
        let x = braid ? (j - 1) * 0.145 : 0;
        detail(orb, hair, x, 2.63, -0.32, 0.29, 0.255, 0.31);
        for (let i = 0; i < (id === 19 ? 2 : 8); i++)
          detail(
            orb,
            new T.Color(hair).multiplyScalar(0.9 + (i % 2) * 0.33),
            x + 0.037 * Math.sin(i * 3.7),
            2.55 - i * 0.092,
            -0.39 - i * 0.047,
            (braid ? 0.141 : 0.244) - i * 0.008,
            0.182,
            0.166,
            0,
            0.32,
          );
      }
    }
  }
  batch(head);
  head.add(faceMesh(id, atlas, p.face >= 24));
  const neck = new T.Group();
  neck.position.y = 2.927;
  neck.scale.set(0.68, 0.735, 0.71);
  head.position.y = -2.28;
  neck.add(head);
  body.add(neck);

  let cape = group(body);
  let legs = [],
    knees = [],
    feet = [],
    arms = [],
    elbows = [],
    hands = [];
  for (let side of [-1, 1]) {
    let hip = group(skeleton, side * 0.181, 1.665, 0),
      knee = group(hip, 0, -0.763, 0),
      ankle = group(knee, 0, -0.731, 0);
    legs.push(hip);
    knees.push(knee);
    feet.push(ankle);
    garment(
      group(hip),
      [
        [-0.84, 0.121, 0.115],
        [-0.755, 0.141, 0.147],
        [-0.71, 0.147, 0.15],
        [-0.682, 0.145, 0.137],
        [-0.62, 0.147, 0.155],
        [-0.59, 0.156, 0.169],
        [-0.5, 0.147, 0.167],
        [-0.35, 0.166, 0.185],
        [-0.19, 0.179, 0.203],
        [-0.096, 0.178, 0.202],
        [0.055, 0.161, 0.162],
      ],
      trousers,
    );
    part(hip, tube, cloth, 0, -0.362, 0, 0.352, 0.073, 0.402);
    part(hip, orb, pants, side * 0.14, -0.352, 0.033, 0.145, 0.311, 0.253);
    part(hip, pack, leather, side * 0.193, -0.308, 0.037, 0.041, 0.082, 0.202);
    part(hip, orb, cloth, 0, -0.758, 0, 0.275, 0.28, 0.297);
    part(knee, orb, "#363939", 0, -0.035, 0.107, 0.232, 0.283, 0.123);
    part(knee, orb, "#575955", 0, -0.046, 0.153, 0.161, 0.18, 0.075);
    garment(
      group(knee),
      [
        [-0.613, 0.089, 0.105],
        [-0.502, 0.112, 0.124],
        [-0.406, 0.115, 0.133, -0.02],
        [-0.294, 0.131, 0.155, -0.033],
        [-0.227, 0.137, 0.148, -0.021],
        [-0.13, 0.126, 0.134],
        [0, 0.13, 0.126],
      ],
      trousers,
    );
    garment(
      group(knee),
      [
        [-0.755, 0.107, 0.127],
        [-0.69, 0.116, 0.126],
        [-0.59, 0.124, 0.143],
        [-0.52, 0.122, 0.153],
        [-0.46, 0.129, 0.168],
      ],
      boot,
      3,
    );
    part(knee, tube, cloth, 0, -0.465, 0, 0.272, 0.055, 0.345);
    for (let j = 0; j < 5; j++)
      part(
        knee,
        pack,
        trim,
        0,
        -0.52 - j * 0.036,
        0.143 - j * 0.004,
        0.118,
        0.012,
        0.02,
        j % 2 ? 0.13 : -0.13,
      );
    part(ankle, orb, hide, 0, -0.047, 0.091, 0.254, 0.235, 0.479);
    part(ankle, orb, "#17191c", 0, -0.12, 0.098, 0.257, 0.099, 0.496);
    part(ankle, orb, leather, 0, -0.061, 0.217, 0.242, 0.139, 0.216);
    batch(hip);
    batch(knee);
    batch(ankle);
    let upper = group(body, side * shoulder, 2.595, 0),
      fore = group(upper, 0, -0.553, 0),
      hand = group(fore, 0, -0.487, 0.006);
    arms.push(upper);
    elbows.push(fore);
    hands.push(hand);
    garment(
      group(upper),
      [
        [-0.615, 0.101, 0.098],
        [-0.55, 0.122, 0.128],
        [-0.492, 0.119, 0.118],
        [-0.46, 0.137, 0.139],
        [-0.424, 0.132, 0.12],
        [-0.31, 0.145, 0.148],
        [-0.206, 0.149, 0.152],
        [-0.081, 0.157, 0.17],
        [0.02, 0.156, 0.158],
        [0.088, 0.138, 0.133],
        [0.139, 0.086, 0.093],
        [0.155, 0.006, 0.007],
      ],
      sleeves,
    );
    part(
      upper,
      tube,
      side < 0 ? mark : cloth,
      0,
      -0.251,
      0,
      0.309,
      0.092,
      0.32,
    );
    part(upper, tube, cloth, 0, -0.515, 0, 0.268, 0.059, 0.266);
    part(upper, orb, jacket, 0, -0.546, 0, 0.227, 0.223, 0.228);
    garment(
      group(fore),
      [
        [-0.518, 0.078, 0.077],
        [-0.434, 0.089, 0.09],
        [-0.37, 0.091, 0.092],
        [-0.341, 0.108, 0.106],
        [-0.3, 0.104, 0.098],
        [-0.185, 0.118, 0.117],
        [-0.106, 0.121, 0.119],
        [0, 0.108, 0.11],
      ],
      id % 3 ? sleeves : boot,
      id % 3 ? 2 : 3,
    );
    part(fore, tube, leather, 0, -0.413, 0, 0.189, 0.116, 0.198);
    part(fore, tube, cloth, 0, -0.426, 0, 0.203, 0.051, 0.208);
    part(fore, orb, steel, side * 0.093, -0.426, 0, 0.034, 0.096, 0.094);
    part(hand, orb, hide, 0, -0.092, 0, 0.144, 0.247, 0.195);
    part(hand, orb, leather, -side * 0.063, -0.112, 0.068, 0.069, 0.151, 0.084);
    for (let j = 0; j < 4; j++)
      part(
        hand,
        orb,
        hide,
        -side * 0.01,
        -0.2,
        0.065 - j * 0.041,
        0.104,
        0.116,
        0.046,
      );
    batch(upper);
    batch(fore);
    batch(hand);
  }
  let weapons = [];
  batch(body);
  let ring = new T.Mesh(
    new T.RingGeometry(1.14, 1.19, 64),
    new T.MeshBasicMaterial({ color: 0xffe58a, side: T.DoubleSide }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.12;
  root.add(ring);
  const shadow = new T.Mesh(
    new T.CircleGeometry(1, 32),
    new T.MeshBasicMaterial({
      color: 0x040f21,
      transparent: true,
      opacity: 0.54,
    }),
  );
  shadow.position.set(-0.15, 0.065, 0.09);
  shadow.scale.set(1.05, 0.77, 1);
  shadow.rotation.x = -Math.PI / 2;
  root.add(shadow);
  skeleton.scale.set(k ? 0.949 : 1, 0.99 + 0.025 * Math.sin(id * 21), 1);
  return {
    root,
    coat,
    dry: coat.color.clone(),
    body,
    legs,
    knees,
    feet,
    arms,
    elbows,
    hands,
    head,
    neck,
    pivot,
    skeleton,
    weapons,
    ring,
    cape,
    shadow,
    turn: p.angle,
    gait: 0,
    crouched: 0,
    water: 0,
    pace: 0,
  };
}
const mix = (a, b, v) => a + (b - a) * v;
const clamp = (x) => Math.max(0, Math.min(1, x));
function damp(a, b, s) {
  return a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * s;
}
export function animate(a, p, t, dt) {
  const {
    skeleton: b,
    pivot,
    arms,
    elbows,
    knees,
    legs,
    feet,
    hands,
    root,
  } = a;
  let fade = 1 - Math.exp(-dt * 13),
    fast = 1 - Math.exp(-dt * 22),
    swim = p.swim;
  const climb =
    p.scramble || (p.tree && p.lift < 3.52) || (!p.tree && p.lift > 0.05);
  const perched = p.tree && p.lift >= 3.52;
  if (p.tree) a.trunkAngle = Math.atan2(p.tree.x - p.x, p.tree.z - p.z);
  const angle = p.tree || p.lift > 0.32 ? (a.trunkAngle ?? p.angle) : p.angle;
  a.turn = damp(a.turn, angle, fast);
  root.rotation.y = a.turn;
  root.position.set(p.x, p.alt || 0, p.z);
  const speed = p.travelSpeed ?? Math.hypot(p.vx, p.vz);
  a.gait = mix(a.gait, clamp(speed / 4.6), fade);
  a.pace = mix(a.pace, clamp((speed - 4.8) / 3.2), fade);
  a.water = mix(a.water, +!!swim, fade);
  a.crouched = mix(a.crouched, +(!!p.crouch || !!perched), fade);
  const water = a.water,
    low = a.crouched,
    run = a.pace,
    gait = a.gait;
  const dir = p.vx * Math.sin(a.turn) + p.vz * Math.cos(a.turn) < -0.4 ? -1 : 1;
  const delta = p.step - (a.lastStep ?? p.step);
  a.lastStep = p.step;
  a.phase = (a.phase ?? p.step) + delta * dir;
  const phase = a.phase,
    stride = Math.sin(phase) * gait;
  const air = p.jump > 0 ? Math.sin((Math.PI * p.jump) / 0.72) : 0;
  const breath = Math.sin(t * 2.95 + p.id);
  const duration = p.motionDuration || [0.36, 0.36, 0.59, 0.69][p.weapon];
  const u = p.motionTime != null ? clamp((t - p.motionTime) / duration) : 1;
  const hit = p.windup
    ? p.windup / duration
    : [0.36, 0.33, 0.4, 0.42][p.weapon];
  const attack = clamp(1 - Math.abs(u - hit) / (u < hit ? hit : 1 - hit));
  const strike = Math.sin(attack * Math.PI * 0.5),
    wind = Math.sin(Math.PI * clamp(u / hit));
  const slash = strike * Math.sin((u - hit) * 5.6);
  const pain = clamp((p.stagger || 0) / 0.16);
  const climbTime = p.scramble ? p.step * 1.08 : p.lift * 2.9;
  a.grip = mix(a.grip || 0, +!!climb, fade);
  const hold = a.grip;
  const pull = hold * Math.sin(climbTime * 2);
  const lean =
    low * 0.36 +
    run * 0.245 +
    gait * 0.117 +
    strike * (p.heavy ? 0.31 : 0.16) -
    wind * (p.heavy ? 0.17 : 0.04) -
    pain * 0.29;
  const elevation =
    p.height +
    0.016 * breath +
    (0.032 + 0.04 * run) * gait * Math.cos(phase * 2) +
    0.034 * pull -
    low * 0.49 -
    0.024 * gait -
    0.14 * strike;
  b.position.y = mix(elevation, -1.04 + Math.sin(t * 5) * 0.054, water);
  b.position.x = 0.036 * stride + 0.062 * hold * Math.sin(climbTime);
  b.rotation.x = 0.075 * hold + water * 1.12 + (p.dash > 0 ? 0.55 : 0);
  if (water > 0) b.position.z = -1.64 * water;
  else
    b.position.z =
      strike * (p.heavy ? 0.28 : 0.12) - wind * 0.085 - pain * 0.13;
  b.position.z += 0.53 * clamp(p.lift / 0.93);
  pivot.rotation.x = mix(lean + 0.041, -0.13, water);
  pivot.rotation.y =
    hold * 0.22 * Math.cos(climbTime) +
    (1 - hold) * stride * 0.17 +
    (p.weapon === 3
      ? -0.61 * strike
      : (p.heavy ? 1.25 : 0.94) * slash * (p.combo ? 1 : -1));
  pivot.rotation.z =
    water * 0.24 * Math.sin(t * 5) + stride * 0.045 + pain * 0.164 - (p.lateral||0)*gait*.065;
  a.neck.rotation.x =
    (p.studio ? -0.03 : -0.23) -
    pivot.rotation.x * 0.54 -
    water * 0.79 +
    breath * 0.026;
  a.neck.rotation.y =
    -pivot.rotation.y * 0.6 + Math.sin(t * 1.44 + p.id) * 0.05;
  a.cape.rotation.x = 0.062 * Math.sin(phase * 2) * gait;
  for (let i = 0; i < 2; i++) {
    let sign = i ? 1 : -1,
      h = phase + i * Math.PI;
    let cycle = t * 5.5 + i * Math.PI,
      reach = Math.sin(climbTime + i * Math.PI);
    let raised = Math.max(0, -Math.cos(h)) * gait;
    let thigh =
      Math.sin(h) * gait * (0.48 + run * 0.23) -
      0.105 -
      (0.27 + run * 0.19) * raised -
      low * 0.78;
    let knee = 0.19 + 1.07 * low + raised * (0.78 + run * 0.65);
    let arm = 0.13 - Math.sin(h) * gait * (0.5 + run * 0.39),
      elbow = -0.31 - run * 0.9 - 0.25 * gait,
      side = sign * (0.102 + 0.087 * gait);
    let yaw = 0,
      wrist = -0.08;
    if (air > 0) {
      thigh -= air * (i ? 0.98 : 0.44);
      knee += air * (i ? 0.73 : 1.22);
      arm -= air * 0.52;
      side += sign * 0.81 * air;
    }
    if (swim) {
      thigh = 0.19 * Math.sin(cycle * 2 + i * Math.PI);
      knee = 0.25 + 0.17 * Math.cos(cycle * 2 + i * Math.PI);
      arm = -1.47 - 1.46 * Math.cos(cycle);
      side = sign * (0.23 + 0.91 * Math.max(0, Math.sin(cycle)));
      elbow = -0.35 - 0.77 * Math.max(0, -Math.sin(cycle));
    } else if (p.guard) {
      arm = -0.83;
      elbow = -1.82;
      side = sign * 0.32;
      yaw = sign * 0.4;
    } else if (p.weapon === 3) {
      if (i === (p.active === "bow" ? 1 : 0)) {
        arm = mix(-0.74, -1.44, strike);
        elbow = -0.25;
        side = -0.38;
        yaw = 0.15;
      } else {
        arm = -0.52 - strike * 0.7;
        side = 0.13 + strike * 1.17;
        elbow = -0.84 - strike * 1.28;
        yaw = -strike * 0.88;
      }
    } else if (i === (p.weapon ? 0 : p.combo || 0)) {
      let heavy = p.weapon === 2 || p.heavy,
        base = p.weapon ? -0.33 : arm;
      arm =
        base - strike * (heavy ? 1.23 : 1.07) - wind * (heavy ? 1.41 : 0.56);
      elbow = mix(p.weapon ? -0.65 : elbow, -0.12, strike) - wind * 0.61;
      side += sign * (wind * 0.56 - slash * 0.48);
      yaw = sign * (slash * 0.9 - 0.31 * wind);
      wrist = -0.35 * strike;
      if (["spear", "trident", "sai"].includes(p.active)) {
        arm = -0.63 - 0.97 * strike;
        side = 0.12 * sign;
        yaw = -0.1;
        wrist = 0.41;
      }
      if (p.active === "nunchaku") {
        wrist += Math.sin(u * 12) * attack;
        side += 0.42 * strike;
      }
    } else if (p.weapon === 2 && strike > 0.01) {
      arm -= strike * 0.94;
      elbow -= strike * 0.35;
    }
    if (!climb && !swim)
      thigh += sign * (strike * (p.heavy ? 0.47 : 0.28) - wind * 0.15);
    if (hold > 0.001) {
      const flex = Math.sin(climbTime + 0.68 + i * Math.PI);
      thigh = mix(thigh, -0.91 + 0.54 * flex, hold);
      knee = mix(knee, 1.22 - 0.62 * flex, hold);
      arm = mix(arm, -2.1 - 0.68 * reach, hold);
      elbow = mix(elbow, -0.78 + 0.49 * reach, hold);
      side = mix(side, 0.26 * sign, hold);
    }
    legs[i].rotation.x = damp(legs[i].rotation.x, thigh, fast);
    const lateral=hold||swim?0:(p.lateral||0)*gait;
    legs[i].rotation.z = sign * (0.076 + 0.15 * strike + 0.16 * low) + lateral*(.12+.21*Math.cos(h));
    legs[i].rotation.y = mix(legs[i].rotation.y,lateral*.25,fast);
    knees[i].rotation.x = mix(knees[i].rotation.x, knee, fast);
    feet[i].rotation.x = mix(
      feet[i].rotation.x,
      -thigh - knee + 0.75 * raised + 0.65 * water,
      fast,
    );
    arms[i].rotation.x = damp(arms[i].rotation.x, arm, fast);
    arms[i].rotation.y = damp(arms[i].rotation.y, yaw, fast);
    arms[i].rotation.z = damp(arms[i].rotation.z, side, fast);
    elbows[i].rotation.x = mix(elbows[i].rotation.x, elbow, fast);
    hands[i].rotation.x = wrist;
  }
  dress(a, p, t, strike);
  a.coat.roughness = 0.86 - 0.48 * p.wet;
  a.coat.color
    .copy(a.dry)
    .multiplyScalar(1 - 0.34 * p.wet - (p.land === "Pântano" ? 0.19 : 0));
  if (p.concealed) a.coat.color.multiply(new T.Color(0x637941));
  if (p.sleeping) {
    pivot.rotation.x = 0.54;
    b.position.y = -0.86;
    for (let j of [0, 1]) {
      legs[j].rotation.x = -1.25;
      knees[j].rotation.x = 1.54;
    }
  }
  if (p.struggle) {
    b.rotation.x = 0.36;
    b.position.y = -1.92 + Math.sin(8 * t) * 0.16;
  }
  if (p.dive) b.position.y -= 0.45;
  if (t - p.actionAt < 0.5) {
    let k = Math.sin((t - p.actionAt) * Math.PI * 2);
    arms[0].rotation.x -= 0.86 * k;
    elbows[0].rotation.x -= 1.05 * k;
    pivot.rotation.x += 0.36 * k;
  }

  a.shadow.visible = !swim;
  a.shadow.material.opacity = 0.49 / (1 + p.height);
}
