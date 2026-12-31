import * as T from "three";
import { actor, animate } from "./survivors.js";
import { catalog, tags, sync } from "./inventory.js";
import { model } from "./gear.js";
import { draw } from "./game.js";
import { palette, names } from "./director.js";
const photos = {};
function rig(canvas, w, h) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setSize(w, h, false);
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-2, 2, 2, -2, 0.01, 32);
  cam.position.set(0, 1.8, 10);
  cam.lookAt(0, 1.8, 0);
  let light = new T.DirectionalLight(0xffefdb, 2.8);
  light.position.set(4, 7, 4);
  scene.add(light, new T.HemisphereLight(0xffffff, 0xb4c0d3, 2.35));
  return { renderer, scene, cam };
}
export function icons() {
  if (photos.bow) return photos;
  const canvas = document.createElement("canvas"),
    { renderer, scene, cam } = rig(canvas, 88, 88);
  for (let id of tags) {
    const item = model(id, id === "quiver" ? 5 : 0);
    item.rotation.z = -0.63;
    item.rotation.y = 0.43;
    const box = new T.Box3().setFromObject(item),
      size = box.getSize(new T.Vector3()),
      center = box.getCenter(new T.Vector3());
    let k = 3.45 / Math.max(size.x, size.y);
    item.scale.multiplyScalar(k);
    item.position.copy(center).multiplyScalar(-k);
    item.position.y += 1.8;
    scene.add(item);
    renderer.render(scene, cam);
    photos[id] = canvas.toDataURL();
    item.removeFromParent();
  }
  renderer.dispose();
  renderer.forceContextLoss();
  return photos;
}
export function studio(modal) {
  const canvas = modal.querySelector("canvas"),
    { renderer, scene, cam } = rig(canvas, 530, 530);
  const tex = (sel) => {
    let t = new T.Texture(document.querySelector(sel));
    t.colorSpace = T.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };
  let faces = tex("#portraitAtlas"),
    fabric = tex("#fabric"),
    pool = draw(),
    p,
    a;
  const $ = (s) => modal.querySelector(s);
  function choose() {
    if (a) {
      a.root.removeFromParent();
      a.root.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
    }
    let id = +$("#wardrobe").value;
    p = pool[id];
    p.studio = true;
    p.x = p.z = 0;
    p.alt = 0;
    p.outfit = palette[id];
    p.wet = 0;
    p.gear = [];
    a = actor(p, faces, fabric);
    scene.add(a.root);
    equip();
  }
  function equip() {
    let key = $("#try").value,
      d = catalog[key];
    p.gear = d
      ? [
          {
            key,
            qty: 1,
            fill: 0,
            slot: d.hand_slot || d.stow_slots[0] || "hand_r",
          },
        ]
      : [];
    if (key === "quiver")
      p.gear.push({ key: "arrows", slot: "shaft", qty: 8, fill: 0 });
    sync(p);
  }
  $("#wardrobe").onchange = choose;
  $("#try").onchange = equip;
  choose();
  let previous = 0;
  function tick(now) {
    if (!modal.open || !canvas.isConnected) {
      renderer.dispose();
      renderer.forceContextLoss();
      return;
    }
    let t = now / 1000,
      dt = Math.min(0.06, t - previous);
    previous = t;
    let pose = +$("#pose").value;
    p.angle = +$("#rotate").value * 0.017453;
    a.turn = p.angle;
    p.vz = pose === 1 ? 4 : pose === 2 ? 8 : 0;
    p.running = pose === 2;
    p.moving = !!p.vz;
    p.step += dt * p.vz * 2;
    p.crouch = pose === 3;
    p.scramble = pose === 4;
    p.swim = pose === 5;
    p.motionTime = pose === 6 ? t - (t % 1.18) : null;
    p.guard = pose === 7;
    p.sleeping = pose === 8;
    p.wet = p.swim ? 1 : 0;
    animate(a, p, t, dt);
    a.ring.visible = false;
    cam.zoom = Number($("#zoomStudio").value);
    cam.position.y = 1.8 + Math.max(0, cam.zoom - 1) * 1.36;
    cam.updateProjectionMatrix();
    renderer.render(scene, cam);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
export function studioHtml() {
  return (
    '<div class="studio"><canvas></canvas><div><label>Traje<select id="wardrobe">' +
    palette
      .map(
        (o, i) =>
          '<option value="' +
          i +
          '">' +
          names[i >> 1] +
          (i % 2 ? " • F" : " • M") +
          "</option>",
      )
      .join("") +
    '</select></label><label>Item<select id="try"><option value="">Sem equipamento</option>' +
    tags
      .map((k) => '<option value="' + k + '">' + catalog[k].name + "</option>")
      .join("") +
    '</select></label><label>Movimento<select id="pose">' +
    [
      "Parado",
      "Caminhada",
      "Corrida",
      "Agachamento",
      "Escalada",
      "Natação",
      "Ataque",
      "Guarda",
      "Repouso",
    ]
      .map((v, i) => '<option value="' + i + '">' + v + "</option>")
      .join("") +
    '</select></label><label>Ângulo<input type="range" id="rotate" min="-180" max="180" value="0"></label><label>Zoom<input type="range" id="zoomStudio" min=".6" max="2" step=".05" value="1"></label></div></div>'
  );
}
