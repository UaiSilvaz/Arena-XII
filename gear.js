import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { catalog, weapons } from "./inventory.js";
const steel = 0xb4c6cd,
  edge = 0xe4eeeb,
  gold = 0xd2a45b,
  oak = 0x885436,
  hide = 0x512e22,
  rubber = 0x23242a,
  canvas = 0x616953,
  red = 0x982d22;
const cache = new Map();
export function model(id, n = 0) {
  let key = id + ":" + n;
  if (cache.has(key)) return cache.get(key).clone();
  let root = new T.Group(),
    bins = new Map();
  root.name = id;
  function part(geometry, color, x = 0, y = 0, z = 0, angle = 0, s = 1) {
    geometry.scale(1, 1, s);
    geometry.rotateZ(angle);
    geometry.translate(x, y, z);
    if (!bins.has(color)) bins.set(color, []);
    bins.get(color).push(geometry.index ? geometry.toNonIndexed() : geometry);
  }
  function form(c, profile, x = 0, y = 0, z = 0, a = 0, s = 1) {
    let points = profile.map(([h, r]) => new T.Vector2(r, h));
    part(new T.LatheGeometry(points, 14), c, x, y, z, a, s);
  }
  function rod(c, r, y, h, x = 0, z = 0, ang = 0, s = 1) {
    form(
      c,
      [
        [0, 0],
        [0, r * 0.78],
        [h * 0.08, r],
        [h * 0.86, r],
        [h, r * 0.85],
        [h, 0],
      ],
      x,
      y,
      z,
      ang,
      s,
    );
  }
  function cord(c, r, pts) {
    part(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v))),
        Math.max(8, pts.length * 2),
        r,
        6,
      ),
      c,
    );
  }
  function blade(c, pts, depth = 0.031, z = 0) {
    let shape = new T.Shape(pts.map((v) => new T.Vector2(...v)));
    part(
      new T.ExtrudeGeometry(shape, {
        depth,
        bevelThickness: 0.009,
        bevelSize: 0.009,
        bevelSegments: 2,
      }),
      c,
      0,
      0,
      z - depth / 2,
    );
  }
  function grip(r = 0.046) {
    rod(hide, r, -0.23, 0.49);
    for (let k = 0; k < 9; k++)
      rod(
        k === 8 || k === 0 ? gold : rubber,
        r * 1.08,
        k * 0.057 - 0.234,
        0.017,
      );
  }
  function arrow(x, y, z, h) {
    rod(oak, 0.011, y, h, x, z);
    rod(edge, 0.023, y + h - 0.125, 0.12, x, z, 0, 0.38);
  }
  const kind = weapons[id];
  if (id === "bow") {
    cord(oak, 0.038, [
      [0.11, -1.42, 0],
      [0, -1.32, 0],
      [-0.16, -1, 0],
      [-0.23, -0.51, 0],
      [0, 0, 0],
      [-0.23, 0.51, 0],
      [-0.16, 1, 0],
      [0, 1.32, 0],
      [0.11, 1.42, 0],
    ]);
    cord(edge, 0.008, [
      [0.11, -1.42, 0],
      [0.22, 0, 0],
      [0.11, 1.42, 0],
    ]);
    grip(0.052);
  } else if (id === "quiver") {
    form(
      hide,
      [
        [0, 0],
        [0, 0.12],
        [0.09, 0.143],
        [0.72, 0.153],
        [0.9, 0.18],
        [0.91, 0.146],
        [0.74, 0.125],
      ],
      0,
      -0.44,
    );
    for (let y of [-0.42, 0.19, 0.4]) rod(oak, 0.174, y, 0.046);
    for (let j = 0; j < n; j++)
      arrow(
        0.102 * Math.sin(j * 2.4),
        -0.29,
        0.1 * Math.cos(j * 2.4),
        1.02 + (j % 4) * 0.048,
      );
  } else if (id.endsWith("_pack")) {
    let l = id === "large_pack" ? 1 : 0.79;
    form(
      canvas,
      [
        [-0.58, 0],
        [-0.55, 0.253],
        [-0.45, 0.347],
        [-0.2, 0.372],
        [0.16, 0.366],
        [0.37, 0.346],
        [0.48, 0.276],
        [0.5, 0],
      ],
      0,
      0,
      0,
      0,
      0.71,
    );
    rod(0x838773, 0.358, 0.29, 0.234, 0, -0.04, 0, 0.81);
    for (let side of [-1, 1]) {
      rod(0x74785a, 0.13, -0.435, 0.514, side * 0.317, -0.09);
      cord(rubber, 0.027, [
        [side * 0.19, -0.51, -0.13],
        [side * 0.19, -0.2, -0.264],
        [side * 0.2, 0.33, -0.285],
        [side * 0.18, 0.47, -0.23],
        [side * 0.214, 0.41, 0.24],
        [side * 0.23, 0.09, 0.6],
        [side * 0.23, -0.13, 0.57],
        [side * 0.245, -0.314, 0.14],
      ]);
      rod(gold, 0.044, 0.067, 0.053, side * 0.19, -0.286, 0, 0.45);
    }
    rod(0x434d39, 0.237, -0.427, 0.453, 0, -0.219, 0, 0.48);
    for (let j = 0; j < 4; j++)
      cord(canvas, 0.011, [
        [-0.17, -0.36 + j * 0.092, -0.292],
        [0, -0.31 + j * 0.092, -0.34],
        [0.17, -0.36 + j * 0.092, -0.292],
      ]);
    root.scale.setScalar(l);
  } else if (["trident", "spear"].includes(id)) {
    rod(oak, 0.034, -1.15, 2.87);
    grip();
    rod(gold, 0.058, 1.44, 0.22);
    rod(gold, 0.05, -1.16, 0.104);
    for (let k of id === "trident" ? [-1, 0, 1] : [0]) {
      let x = k * 0.172,
        y = k ? 1.92 : 2.12;
      cord(gold, 0.029, [
        [0, 1.54, 0],
        [x, 1.66, 0],
        [x, y, 0],
      ]);
      blade(steel, [
        [x - 0.053, y - 0.05],
        [x, y + 0.19],
        [x + 0.053, y - 0.05],
        [x, y],
      ]);
    }
  } else if (["battle_axe", "hatchet", "sickle"].includes(id)) {
    rod(oak, 0.05, -0.32, 1.68);
    grip(0.056);
    if (id === "sickle")
      blade(steel, [
        [0, 1.1],
        [0.28, 1.12],
        [0.47, 0.93],
        [0.42, 0.62],
        [0.21, 0.47],
        [0.34, 0.72],
        [0.32, 0.88],
        [0, 0.93],
      ]);
    else {
      blade(
        steel,
        [
          [-0.14, 1.06],
          [0.04, 1.05],
          [0.36, 0.827],
          [0.481, 0.99],
          [0.52, 1.22],
          [0.51, 1.46],
          [0.13, 1.31],
          [-0.14, 1.3],
        ],
        0.088,
      );
      blade(
        edge,
        [
          [0.36, 0.827],
          [0.48, 0.99],
          [0.52, 1.22],
          [0.51, 1.46],
          [0.421, 1.4],
          [0.408, 1.05],
          [0.31, 0.89],
        ],
        0.098,
      );
    }
    if (id !== "battle_axe") root.scale.setScalar(0.62);
  } else if (id === "nunchaku") {
    for (let k = 0; k < 2; k++) {
      rod(rubber, 0.053, -0.32, 0.78, k * 0.19);
      for (let y of [-0.325, 0.415]) rod(gold, 0.055, y, 0.042, k * 0.19);
    }
    cord(steel, 0.014, [
      [0, 0.46, 0],
      [0.02, 0.58, 0],
      [0.14, 0.61, 0],
      [0.19, 0.46, 0],
    ]);
  } else if (id === "spiked_club") {
    grip();
    form(rubber, [
      [0.18, 0.04],
      [0.75, 0.084],
      [1.06, 0.135],
      [1.32, 0.135],
      [1.41, 0.05],
      [1.43, 0],
    ]);
    for (let k = 0; k < 3; k++)
      for (let side of [-1, 1])
        form(
          steel,
          [
            [0, 0.051],
            [0.17, 0.001],
          ],
          side * 0.088,
          0.92 + k * 0.188,
          0,
          -side * 1.34,
        );
  } else if (id === "shield") {
    form(oak, [
      [-0.09, 0],
      [-0.07, 0.38],
      [0, 0.59],
      [0.06, 0.57],
      [0.12, 0.32],
      [0.17, 0],
    ]);
    part(new T.TorusGeometry(0.55, 0.038, 8, 32).rotateX(Math.PI / 2), steel);
    rod(steel, 0.135, 0.12, 0.09);
    root.children.forEach((m) => (m.rotation.x = 1.57));
  } else if (id === "slingshot") {
    grip();
    for (let s of [-1, 1])
      cord(oak, 0.029, [
        [0, 0.1, 0],
        [s * 0.096, 0.21, 0],
        [s * 0.13, 0.41, 0],
      ]);
    cord(hide, 0.013, [
      [-0.13, 0.405, 0],
      [0, 0.39, 0.145],
      [0.13, 0.405, 0],
    ]);
  } else if (id === "net") {
    for (let i = -4; i <= 4; i++) {
      let d = i * 0.075;
      cord(oak, 0.009, [
        [d, -0.48, 0],
        [d, 0.4, 0.07],
      ]);
      cord(oak, 0.009, [
        [-0.31, d, 0],
        [0.31, d, 0.05],
      ]);
    }
  } else if (id === "blowgun" || id === "spile") {
    rod(steel, 0.032, -0.29, 1.64);
    grip();
    rod(gold, 0.048, 1.265, 0.082);
    if (id === "spile") root.scale.setScalar(0.22);
  } else if (kind) {
    let h = {
      knife: 0.49,
      dagger: 0.61,
      longsword: 1.72,
      shortsword: 1.14,
      sai: 0.74,
    }[id];
    grip();
    let w = id === "sai" ? 0.028 : 0.071;
    blade(steel, [
      [-w, 0.18],
      [-w, h * 0.83],
      [0, h + 0.15],
      [w, h * 0.83],
      [w, 0.18],
    ]);
    blade(
      edge,
      [
        [-0.012, 0.22],
        [0, h + 0.1],
        [0.014, 0.22],
      ],
      0.046,
    );
    for (let s of [-1, 1])
      cord(id === "sai" ? steel : gold, 0.024, [
        [0, 0.216, 0],
        [s * 0.095, 0.21, 0],
        [s * 0.17, id === "sai" ? 0.42 : 0.18, 0],
        [s * 0.206, id === "sai" ? 0.46 : 0.155, 0],
      ]);
    rod(steel, 0.067, -0.29, 0.082);
  } else if (id === "arrows" || id === "game_darts") {
    for (let i = 0; i < 3; i++)
      arrow((i - 1) * 0.055, -0.416, 0, id === "arrows" ? 1 : 0.59);
  } else if (id === "rope" || id === "wire") {
    for (let k = 0; k < 5; k++)
      part(
        new T.TorusGeometry(0.174, 0.018, 7, 25),
        id === "rope" ? oak : steel,
        0,
        k * 0.009,
        k * 0.026,
      );
    rod(hide, 0.04, 0.113, 0.119, 0, 0.053);
  } else if (id === "canteen") {
    form(
      0x59624a,
      [
        [-0.26, 0],
        [-0.25, 0.122],
        [-0.21, 0.16],
        [0.137, 0.16],
        [0.21, 0.061],
        [0.24, 0.051],
      ],
      0,
      0,
      0,
      0,
      0.65,
    );
    rod(steel, 0.062, 0.21, 0.083);
    rod(hide, 0.166, -0.134, 0.062, 0, 0, 0, 0.68);
  } else if (id === "torch" || id === "binoculars") {
    for (let x of id === "torch" ? [0] : [-0.077, 0.077]) {
      form(
        rubber,
        [
          [-0.19, 0.05],
          [-0.04, 0.052],
          [0.06, 0.067],
          [0.11, 0.093],
          [0.19, 0.09],
        ],
        x,
      );
      rod(steel, 0.089, 0.18, 0.023, x);
      rod(0x5b91ac, 0.069, 0.201, 0.014, x);
    }
  } else if (id === "stones") {
    for (const [x, y, z] of [
      [-0.08, -0.04, 0],
      [0.08, -0.05, 0.015],
      [0, 0.049, -0.02],
    ]) {
      form(
        0x696762,
        [
          [-0.062, 0],
          [-0.052, 0.085],
          [-0.01, 0.096],
          [0.021, 0.092],
          [0.058, 0.058],
          [0.068, 0],
        ],
        x,
        y,
        z,
        x * 2,
        0.83,
      );
    }
  } else if (id === "bandage") {
    form(0xe0d7bf, [
      [-0.1, 0.04],
      [-0.1, 0.123],
      [-0.096, 0.13],
      [0.096, 0.13],
      [0.1, 0.123],
      [0.1, 0.04],
      [-0.1, 0.04],
    ]);
    for (let y of [-0.077, -0.021, 0.023, 0.068])
      rod(0xc8bca5, 0.131, y, 0.004);
    blade(
      0xe0d7bf,
      [
        [0.056, -0.1],
        [0.218, -0.104],
        [0.26, 0.081],
        [0.051, 0.095],
      ],
      0.005,
      0.112,
    );
  } else if (id === "food") {
    form(0xaa3e26, [
      [-0.13, 0],
      [-0.145, 0.066],
      [-0.11, 0.114],
      [-0.015, 0.148],
      [0.069, 0.158],
      [0.126, 0.125],
      [0.137, 0.068],
      [0.092, 0],
    ]);
    cord(hide, 0.013, [
      [0, 0.101, 0],
      [0.012, 0.16, 0],
      [0.035, 0.199, 0],
    ]);
    blade(
      0x526b30,
      [
        [0.014, 0.152],
        [-0.05, 0.203],
        [-0.125, 0.202],
        [-0.06, 0.153],
      ],
      0.006,
    );
  } else if (id === "rations_extra") {
    for (let x of [-0.093, 0.093]) {
      form(
        0x8d6139,
        [
          [-0.215, 0],
          [-0.193, 0.094],
          [-0.159, 0.081],
          [0.159, 0.081],
          [0.193, 0.094],
          [0.215, 0],
        ],
        x,
        0,
        0,
        0,
        0.57,
      );
      for (let y of [-0.187, 0.174]) rod(gold, 0.094, y, 0.014, x, 0, 0, 0.57);
      rod(canvas, 0.086, -0.064, 0.126, x, 0, 0, 0.57);
    }
  } else {
    let color = {
      medkit: red,
      tarp: canvas,
      sleeping_bag: 0x394936,
    }[id];
    let h = id === "sleeping_bag" ? 0.7 : 0.37;
    rod(color, 0.196, -h / 2, h, 0, 0, 0, 0.65);
    for (let y of [-1, 1]) rod(hide, 0.202, y * h * 0.3, 0.027, 0, 0, 0, 0.65);
    if (id === "medkit") {
      rod(edge, 0.023, -0.09, 0.18, 0, -0.13);
      rod(edge, 0.023, 0, 0.18, 0.09, -0.13, 1.57);
    }
  }
  for (let [c, geos] of bins) {
    let metal = [gold, edge, steel].includes(c);
    let geo = mergeGeometries(geos);
    let m = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({
        color: c,
        roughness: metal ? 0.34 : 0.84,
        metalness: metal ? 0.51 : 0.025,
        side: T.DoubleSide,
      }),
    );
    if (id === "shield") m.rotation.x = 1.57;
    root.add(m);
  }
  cache.set(key, root);
  return root.clone();
}
const anchors = {
  hand_r: [0, -0.133, 0.05],
  hand_l: [0, -0.133, 0.05],
  back_pack: [0, 2.2, -0.424],
  back_quiver: [0.44, 2.28, -0.397],
  back_weapon: [-0.42, 1.97, -0.45],
  belt_l: [0.394, 1.53, 0.087],
  belt_r: [-0.395, 1.53, 0.087],
  pack_side_l: [0.426, 1.89, -0.6],
  pack_side_r: [-0.426, 1.89, -0.6],
};
export function dress(a, p, t, strike) {
  if (a.version !== p.revision) {
    a.version = p.revision;
    for (let obj of a.equipment || []) obj.removeFromParent();
    a.equipment = [];
    for (let item of p.gear) {
      let s = item.slot;
      if (!anchors[s]) continue;
      let hand = s.startsWith("hand");
      let obj = model(item.key, item.key === "quiver" ? p.arrowCount : 0);
      let parent = hand ? a.hands[s === "hand_l" ? 1 : 0] : a.body;
      obj.position.set(...anchors[s]);
      obj.userData = { slot: s, key: item.key, held: hand };
      if (!hand && s !== "back_pack") {
        if (s === "back_weapon") {
          obj.rotation.z = 0.55;
          obj.rotation.x = 0.1;
          obj.position.z = p.gear.some((o) => o.slot === "back_pack")
            ? -0.81
            : -0.346;
        } else if (s === "back_quiver") obj.rotation.z = -0.24;
        else {
          obj.scale.multiplyScalar(0.71);
          if (weapons[item.key]) obj.rotation.z = 2.83;
        }
      }
      parent.add(obj);
      a.equipment.push(obj);
    }
  }
  for (let obj of a.equipment)
    if (obj.userData.held) {
      let id = obj.userData.key;
      obj.visible = !p.tree && !p.scramble && !p.swim;
      const pose =
        {
          trident: 1.62,
          spear: 1.66,
          shield: 1.52,
          dagger: 2.33,
          knife: 2.19,
          longsword: 1.35,
          shortsword: 1.75,
          battle_axe: 1.4,
          hatchet: 1.86,
          spiked_club: 1.54,
          sickle: 1.86,
          net: 2.1,
          sai: 1.82,
          nunchaku: 1.31,
          slingshot: 1.41,
          bow: 0.76,
          blowgun: 2.08,
        }[id] || 1.7;
      obj.rotation.set(
        pose - strike * (id === "bow" ? 0.38 : 0.13),
        id === "bow" ? 1.35 : 0,
        (id === "bow" ? -0.42 : 0.06) +
          Math.sin(t * 4 + p.id) * 0.044 +
          strike * (catalog[id].mass_kg * 0.14),
      );
    }
}
