import cfg from "./arena_xii_presets_v2/equipment.json" with { type: "json" };
import profiles from "./arena_xii_presets_v2/weapons.json" with { type: "json" };
import manifest from "./arena_xii_presets_v2/asset_manifest.json" with { type: "json" };
export const catalog = Object.fromEntries(cfg.items.map((o) => [o.id, o]));
export const weapons = Object.fromEntries(
  profiles.weapons.map((o) => [o.item_id, o]),
);
export const tags = Object.keys(catalog);
if (manifest.assets.some((o) => !catalog[o.item_id]))
  throw Error("Manifesto incompatível");
const slots = cfg.slots,
  rules = cfg.inventory_rules;
export const info = (i) => catalog[i.key],
  armed = (p) =>
    p.gear.find((o) => o.slot?.startsWith("hand") && weapons[o.key]),
  find = (p, k) => p.gear.find((o) => o.key === k);
export function typeOf(k) {
  return weapons[k]
    ? weapons[k].ammo_item
      ? 3
      : weapons[k].game_stats.power >= 55
        ? 2
        : 1
    : k === "canteen"
      ? 4
      : ["food", "rations_extra"].includes(k)
        ? 5
        : ["bandage", "medkit"].includes(k)
          ? 6
          : 7;
}
export function spawn(g, at, key, qty = 1) {
  let o = {
    key,
    uid: ++g.serial,
    x: at.x,
    z: at.z,
    room: at.cave?.id,
    type: typeOf(key),
    condition: 100,
    qty,
    fill: key === "canteen" ? 1 : 0,
    children: [],
  };
  g.loot.push(o);
  return o;
}
function assign(p, o, slot) {
  o.slot = slot;
  o.parent =
    slot.startsWith("pack_") || slot === "inside"
      ? p.gear.find((q) => q.slot === "back_pack")?.uid
      : slot === "shaft"
        ? find(p, "quiver")?.uid
        : null;
}
const mass = (o) => info(o).mass_kg * o.qty + o.fill;
function fits(p, o, slot, vol, weight) {
  let used = p.gear.filter((q) => q !== o && q.slot === slot);
  return (
    used.reduce((n, q) => n + info(q).volume_l * q.qty, 0) +
      info(o).volume_l * o.qty <=
      vol + 0.00001 &&
    used.reduce((n, q) => n + mass(q), 0) + mass(o) <= weight + 0.00001
  );
}
function free(p, o, s) {
  return (
    (!slots[s]?.parent_slot ||
      p.gear.some((q) => q.slot === slots[s].parent_slot)) &&
    !p.gear.some((q) => q !== o && q.slot === s)
  );
}
function stow(p, o) {
  const id = info(o);
  let direct = id.stow_slots.find((s) => free(p, o, s));
  if (direct) return direct;
  if (id.container_l) return;
  if (o.key === "arrows" && find(p, "quiver") && fits(p, o, "shaft", 3, 2))
    return "shaft";
  if (fits(p, o, "pocket", rules.pocket_capacity_l, rules.pocket_mass_limit_kg))
    return "pocket";
  let pack = p.gear.find((i) => i.slot === "back_pack");
  if (
    pack &&
    fits(
      p,
      o,
      "inside",
      info(pack).container_l,
      info(pack).container_mass_limit_kg,
    )
  )
    return "inside";
}
export function sync(p) {
  p.revision = (p.revision || 0) + 1;
  p.bag = Array(9).fill(0);
  p.mass = 0;
  p.arrowCount = 0;
  for (let i of p.gear) {
    p.mass += mass(i);
    if (i.type === 4) p.bag[4] += i.fill;
    else if (i.type !== 7) p.bag[i.type] += i.qty;
    if (i.slot === "shaft") p.arrowCount += i.qty;
  }
  let hand = armed(p);
  p.active = hand?.key;
  p.weapon = hand?.type || 0;
  p.bag[7] = +(hand?.key === "shield");
  p.reach = hand
    ? 1.55 + weapons[hand.key].game_stats.range_rating * 0.042
    : 2.15;
  p.lamp = p.gear.some((q) => q.key === "torch" && q.slot === "hand_r");
  p.scope = p.gear.some((q) => q.key === "binoculars" && q.slot === "hand_r");
}
const say = (g, p, s) => {
  if (p === (g.local || g.human)) g.notify(s);
};
function gesture(g, p, o) {
  p.actionAt = g.time;
  p.interact = o.key;
  sync(p);
}
export function pickup(g, p, o) {
  if (
    !p.alive ||
    !o ||
    p.tree ||
    p.swim ||
    o.room !== p.cave?.id ||
    Math.hypot(o.x - p.x, o.z - p.z) > 2.7 ||
    !g.loot.includes(o)
  )
    return false;
  let slot = stow(p, o);
  if (
    !p.pending &&
    info(o).hand_slot &&
    weapons[o.key] &&
    !p.gear.some((q) => q.slot.startsWith("hand"))
  )
    slot = info(o).hand_slot;
  if (!slot) {
    say(g, p, "Sem espaço • descarte um item ou procure uma mochila");
    o.ignore = p.id;
    return false;
  }
  g.loot.splice(g.loot.indexOf(o), 1);
  assign(p, o, slot);
  p.gear.push(o, ...o.children);
  o.children = [];
  if (o.key === "quiver")
    for (let i of p.gear)
      if (i.key === "arrows" && fits(p, i, "shaft", 3, 2))
        assign(p, i, "shaft");
  gesture(g, p, o);
  say(g, p, "Coletado • " + info(o).name);
  return true;
}
export function discard(g, p, o) {
  if (!o || !p.gear.includes(o)) return;
  o.children = p.gear.filter((i) => i.parent === o.uid);
  p.gear = p.gear.filter((i) => i !== o && i.parent !== o.uid);
  Object.assign(o, {
    x: p.x,
    z: p.z,
    room: p.cave?.id,
    slot: null,
    parent: null,
    ignore: p.id,
  });
  g.loot.push(o);
  p.pending = null;
  gesture(g, p, o);
}
export function equip(g, p, o) {
  if (
    !o ||
    !p.gear.includes(o) ||
    !info(o).hand_slot ||
    p.pending ||
    p.swim ||
    p.tree
  )
    return false;
  const old = p.gear.find((i) => i.slot.startsWith("hand"));
  const prev = o.slot;
  if (old) {
    o.slot = "switch";
    let s = stow(p, old);
    if (!s) {
      o.slot = prev;
      say(g, p, "Sem encaixe para guardar o item atual");
      return false;
    }
    assign(p, old, s);
  }
  if (o !== old) assign(p, o, info(o).hand_slot);
  gesture(g, p, o);
  return true;
}
function consume(p, o) {
  if (--o.qty <= 0) p.gear.splice(p.gear.indexOf(o), 1);
  sync(p);
}
export function use(g, p, t) {
  const o =
    typeof t === "object"
      ? t
      : p.gear.find((i) => i.type === t && (t !== 4 || i.fill));
  if (!o || !p.gear.includes(o) || !p.alive) return;
  if (o.key === "net" && p.wade && p.food < 95) {
    p.food = Math.min(100, p.food + 24);
    o.condition -= 10;
    if (o.condition <= 0) consume(p, o);
    gesture(g, p, o);
    return;
  }
  if (info(o).hand_slot) return equip(g, p, o);
  if (o.type === 4) {
    if (p.fresh) {
      o.fill = 1;
      say(g, p, "Cantil reabastecido");
    } else if (o.fill > 0 && p.water < 100) {
      p.water = Math.min(100, p.water + 55);
      o.fill = 0;
    } else say(g, p, "Aproxime-se de água doce para encher o cantil");
  } else if (o.type === 5 || o.type === 6) {
    if (o.type === 6) {
      p.hp = Math.min(100, p.hp + (o.key === "medkit" ? 56 : 32));
      if (o.key === "medkit") {
        p.burn = 0;
        p.poison = 0;
      }
      p.bleed = 0;
    } else {
      p.food = Math.min(100, p.food + 55);
      if (o.unsafe && p.d !== 8 && p.d !== 10) p.poison = 7;
    }
    consume(p, o);
  } else if (
    o.key === "spile" &&
    g.nearest(p, g.objects, 3, (i) => i.type === "pine")
  )
    p.water = Math.min(100, p.water + 30);
  else if (o.key === "tarp" || o.key === "sleeping_bag") {
    p.sleeping = !p.sleeping;
  } else if (o.key === "wire") {
    g.traps.push({ x: p.x, z: p.z, cave: p.cave, p, electric: p.d === 2 });
    p.renown += 1;
    consume(p, o);
  } else return say(g, p, "Item de uso passivo ou fora de alcance");
  gesture(g, p, o);
}
export function fire(g, p) {
  const current = armed(p);
  if (!current) return 1;
  const w = weapons[current.key],
    ammo = w.ammo_item;
  if (ammo) {
    const a = find(p, ammo);
    if (!a) {
      say(g, p, "Sem munição");
      return 0;
    }
    consume(p, a);
  }
  current.condition -= p.d === 7 ? 1 : 2;
  const xp = p.experience[w.handling_skill] || 0;
  p.experience[w.handling_skill] = Math.min(0.18, xp + 0.012);
  if (current.condition <= 0) {
    p.gear.splice(p.gear.indexOf(current), 1);
    sync(p);
  }
  return (4 + w.game_stats.power * 0.252) * (1 + xp) * (0.75 + p.en * 0.0025);
}
export function populate(g, pick, rnd) {
  g.serial = 0;
  g.loot = [];
  g.traps = [];
  let pool = [
    ...g.spec.featured_loot,
    ...g.spec.featured_loot,
    ...tags,
    "food",
    "food",
    "canteen",
    "medkit",
    "small_pack",
    "bandage",
    "arrows",
    "large_pack",
  ];
  let place = (pt, k) => {
    const placed = spawn(g, pt, k, k === "arrows" ? 8 : 1);
    if (k === "food" && Math.hypot(pt.x, pt.z) > 30)
      placed.unsafe = g.mapId === 2 || Math.sin(pt.x + pt.z) > 0.68;
    if (weapons[k]?.ammo_item) {
      let v = { x: pt.x + 0.72, z: pt.z + 0.4 };
      if (k === "bow") spawn(g, { x: pt.x - 0.62, z: pt.z }, "quiver");
      spawn(g, v, weapons[k].ammo_item, k === "bow" ? 8 : 1);
    }
  };
  for (let j = 0; j < g.players.length * 0.68 * g.supplyFactor; j++) {
    let a = j * 2.4,
      d = rnd(5, 20);
    place(
      { x: d * Math.cos(a), z: d * Math.sin(a) },
      j % 4 === 0 ? pick(g.spec.featured_loot) : pick(pool),
    );
  }
  for (let c of g.tunnels)
    spawn(g, { ...c, cave: c }, pick(["bandage", "food", "canteen"]));
  for (
    let i = 0;
    i < (g.spec.edition === 10 ? 38 : g.players.length + 47) * g.supplyFactor;
    i++
  ) {
    let a = rnd(0, 6.28),
      d = rnd(31, 230),
      pt = { x: d * Math.cos(a), z: d * Math.sin(a) };
    if (!g.block(pt, 1) && !["Rio", "Lava", "Espinhos"].includes(g.region(pt)))
      place(pt, pick(pool));
  }
}
