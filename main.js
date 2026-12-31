import * as I from "./inventory.js";
import { icons, studio, studioHtml } from "./studio.js";
import { lottery } from "./game.js";
import { widthAt, editions as arenas } from "./land.js";
import {
  countdown,
  eventNames,
  signal,
  countFor,
  scarcityProfiles,
} from "./director.js";
import { gather, fieldAction, breakPact } from "./survival.js";
import { Room, command } from "./online.js";
import { seedGame } from "./game.js";
let room = null;
function leaveRoom() {
  let old = room;
  room = null;
  seedGame(0);
  old?.stop();
}
function lobby() {
  pop(
    "Duelo online",
    "<p>Dois jogadores com os demais tributos controlados pelo jogo. Os personagens são sorteados. Mantenham as abas abertas durante a partida.</p>" +
      '<div class="roomLine"><select id="arenaOnline">' +
      arenas
        .map((a, i) => '<option value="' + i + '">' + a.name + "</option>")
        .join("") +
      "</select>" +
      btn("host", "Criar sala", Users, "gold") +
      "</div>" +
      '<div class="roomLine"><input id="invite" minlength="8" maxlength="8" placeholder="Código da sala" aria-label="Código da sala" autocomplete="off">' +
      btn("join", "Entrar", ArrowRight) +
      "</div>" +
      '<p id="roomStatus">Conexão direta via WebRTC. Compartilhe o código só com quem você conhece.</p>',
  );
}
function connectRoom(host) {
  let key = host ? "" : $("#invite").value.trim().toUpperCase(),
    index = Number($("#arenaOnline").value);
  if (!host && !/^[A-Z2-9]{8}$/.test(key)) {
    $("#roomStatus").textContent = "Digite o código de oito caracteres.";
    return;
  }
  pop(
    "Duelo online",
    '<p id="roomStatus">Conectando…</p><div id="share"></div>' +
      btn("close", "Cancelar", ArrowLeft),
  );
  room = new Room(
    key,
    { index, duration, scarcity, friendlyFire },
    (label, code) => {
      $("#roomStatus").textContent = label;
      if (code)
        $("#share").innerHTML =
          '<div class="roomLine"><strong id="roomCode">' +
          code +
          "</strong>" +
          btn("copy", "Copiar") +
          "</div><p>A partida começa quando a outra pessoa entrar.</p>";
    },
    (o) => {
      modal.close();
      mode = 0;
      train = 0;
      arenaId = o.index;
      seedGame(o.seed);
      historical = false;
      shrink = false;
      roster = draw(arenas[o.index].participant_count);
      room.one = roster[o.seed % 24];
      room.two = roster[(o.seed + 3) % 24];
      selected = room.host ? room.one : room.two;
      start();
    },
    () => {
      const roomOne = room?.one;
      leaveRoom();
      if (screen === "play") {
        let bot = g.players.find(
          (p) => p !== selected && (p === g.remote || p === roomOne),
        );
        if (bot) {
          bot.think = 0;
          bot.guard = false;
        }
        g.remote = null;
        g.human = selected;
        notify("Conexão encerrada • a IA assumiu o outro personagem");
      } else
        pop(
          "Sala indisponível",
          "<p>Confira o código e a conexão dos dois jogadores. Algumas redes bloqueiam conexões diretas.</p>" +
            btn("online", "Tentar de novo", Users),
        );
    },
  );
}
function perform(p, a) {
  if (!p.alive) return;
  if (/^(item|drop|rest)/.test(a)) return itemAction(p, a);
  switch (a) {
    case "jump":
      g.jump(p);
      break;
    case "climb":
      g.climb(p);
      break;

    case "crouch":
      if (!p.tree && !p.swim) p.crouch = !p.crouch;
      break;
    case "skill":
      g.cast(p);
      break;
    case "take":
      gather(g, p);
      break;
    case "ally": {
      if (p.ally) breakPact(g, p);
      else {
        let q = g.nearest(p, roster, 7, (q) => q.alive && !q.ally);
        if (q && g.live > 2 && q.trait !== 5) g.link(p, q);
        else if (p === selected) notify("Aliança indisponível");
      }
      break;
    }
    default:
      if (a === "use0") p.weapon = 0;
      else g.use(p, Number(a.slice(3)));
  }
}
function simulate(input, dt) {
  let host = !room || room.host;
  if (room && !room.ready) {
    $(".mid").textContent = "Aguardando…";
    return;
  }
  let remaining = host ? Math.max(0, count - dt) : count;
  if (host && count <= 0) acc += dt * speed;
  let n = Math.floor(acc * 30);
  acc -= n / 30;
  let frames = room
    ? room.tick(input, n, remaining)
    : [{ a: input, n, count: remaining }];
  for (let f of frames) {
    if (Math.ceil(count) !== Math.ceil(f.count))
      tone(f.count > 0 ? 650 : 900, 0.28);
    count = f.count;
    $(".mid").textContent = count > 0 ? Math.ceil(count) : "";
    if (room) {
      g.human = room.one;
      g.remoteInput = f.b;
      for (let a of f.x) perform(room.one, a);
      for (let a of f.y) perform(room.two, a);
    }
    for (let i = 0; i < f.n && !g.outcome; i++) {
      if (!room && speed === 1 && i === f.n - 1) view.captureStep();
      g.step(1 / 30, f.a);
    }
    if (room) g.human = selected;
  }
}
import { tone, quiet, sceneSound, setVolume, unlock, cue } from "./audio.js";

let arenaId = 0,
  lastArena = -1;
import {
  Swords,
  Eye,
  SlidersHorizontal,
  ChevronRight,
  ChevronLeft,
  History,
  Volume2,
  VolumeX,
  Settings,
  Maximize,
  Minimize,
  MapPin,
  BookOpen,
  X,
  ArrowLeft,
  Dices,
  Check,
  ArrowRight,
  Heart,
  Zap,
  Droplet,
  Apple,
  Pause,
  Play,
  Users,
  Skull,
  Clock,
  Map,
  Backpack,
  FastForward,
  Shield,
  Handshake,
  Trophy,
  Crosshair,
  Radio,
  Flame,
  CloudFog,
  CloudLightning,
  Package,
  Keyboard,
  ScrollText,
} from "lucide";
import {
  Game,
  draw,
  districts,
  perks,
  traits,
  skills,
  R,
  GRACE,
  items,
  hazards,
  dist,
  rnd,
  region,
  TAU,
} from "./game.js";
import { View } from "./world.js";
const $ = (s) => document.querySelector(s),
  main = $("main"),
  modal = $("dialog");
const icon = (i) =>
  i
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      i
        .map(
          ([t, a]) =>
            "<" +
            t +
            " " +
            Object.entries(a)
              .map(([k, v]) => k + '="' + v + '"')
              .join(" ") +
            "/>",
        )
        .join("") +
      "</svg>"
    : "";
const btn = (a, txt = "", i, cls = "", title = "") =>
  '<button data-a="' +
  a +
  '" class="' +
  cls +
  '" title="' +
  title +
  '" aria-label="' +
  (title || txt) +
  '">' +
  icon(i) +
  txt +
  "</button>";
const kills = (p) => p.kills + (p.kills === 1 ? " abate" : " abates");
const pad = (n) => String(n).padStart(2, "0"),
  time = (n) => pad(Math.floor(n / 60)) + ":" + pad(Math.floor(n % 60)),
  portrait = (p) =>
    '<i class="portrait' +
    (p.face >= 24 ? " extra" : "") +
    '" style="background-position:' +
    (p.face % 6) * 20 +
    "% " +
    (Math.floor((p.face % 24) / 6) * 100) / 3 +
    '%"></i>';
const modes = ["Universo Infinito", "Espectador", "Idealizador", "Histórico"],
  modeIcons = [Swords, Eye, SlidersHorizontal, BookOpen];
let history = [],
  volume = 0.5,
  duration = 1800,
  scarcity = "normal",
  friendlyFire = false,
  mode,
  roster,
  selected,
  train,
  g,
  view,
  focus,
  speed,
  overview,
  screen,
  count,
  logs,
  toasts,
  paused = false,
  keys = {},
  mouse = {},
  lastFrame = 0,
  hudTime = 0,
  acc = 0,
  admin = -1;
try {
  history = JSON.parse(localStorage.arenaHistory || "[]");
  volume = Number(localStorage.arenaVolume ?? 0.5);
  duration = Number(localStorage.arenaDurationV2 || 1800);
  if (scarcityProfiles.includes(localStorage.arenaScarcity))
    scarcity = localStorage.arenaScarcity;
  friendlyFire = localStorage.arenaFriendly === "true";
} catch {}
function save() {
  try {
    localStorage.arenaHistory = JSON.stringify(history);
    localStorage.arenaVolume = volume;
    localStorage.arenaDurationV2 = duration;
    localStorage.arenaScarcity = scarcity;
    localStorage.arenaFriendly = friendlyFire;
  } catch {}
}
const crest =
  '<svg class="crest" viewBox="0 0 64 60" fill="currentColor"><path d="M32 1 57 47 49 44 32 13 15 44 7 47ZM32 22 42 42 36 39 32 32 28 39 22 42Z"/><path d="M1 21 11 28 14 36 5 31ZM63 21 53 28 50 36 59 31ZM1 34 9 38 6 44ZM63 34 55 38 58 44ZM6 50 27 44 32 48 37 44 58 50 40 51 32 59 24 51Z"/></svg>';
function header(back = "") {
  return (
    '<header><div class="brand">' +
    (back
      ? btn(back, "Voltar", ArrowLeft, "bare")
      : crest + '<i class="divider"></i> Edição ' + pad(history.length + 1)) +
    "</div><nav>" +
    (!back
      ? '<button class="bare" data-a="history" aria-label="Resultados">' +
        icon(History) +
        '<span class="hide">Resultados</span></button><i class="divider"></i>'
      : "") +
    btn(
      "sound",
      "",
      volume ? Volume2 : VolumeX,
      "bare",
      volume ? "Silenciar" : "Ativar áudio",
    ) +
    btn("settings", "", Settings, "bare", "Configurações") +
    btn(
      "full",
      "",
      document.fullscreenElement ? Minimize : Maximize,
      "bare",
      "Tela cheia",
    ) +
    "</nav></header>"
  );
}
function home() {
  quiet();
  leaveRoom();
  screen = "home";
  g = null;
  view?.clear();
  document.body.className = "";
  $("#sparks").innerHTML = Array.from(
    { length: 48 },
    () =>
      '<i style="left:' +
      rnd(0, 100) +
      "%;bottom:" +
      rnd(-20, 41) +
      "%;animation-delay:-" +
      rnd(0, 10) +
      's"></i>',
  ).join("");
  main.innerHTML =
    header() +
    '<svg width="0" height="0" style="position:absolute"><filter id="weather"><feTurbulence type="fractalNoise" baseFrequency=".42" numOctaves="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.85 0.19" result="grain"/><feComposite in="SourceGraphic" in2="grain" operator="in"/></filter></svg><section class="hero"><h1>ARENA<span>XII</span></h1><p class="tag">12 distritos. 18 arenas. <b>Até 48 tributos.</b></p><div class="modes"><div class="label">Modo de jogo</div>' +
    [3, 0, 1, 2]
      .map((i) => modes[i])
      .map(
        (m, i) =>
          '<button class="' +
          (i ? "" : "gold") +
          '" data-a="mode' +
          [3, 0, 1, 2][i] +
          '">' +
          icon(modeIcons[[3, 0, 1, 2][i]]) +
          m +
          icon(ChevronRight) +
          "</button>",
      )
      .join("") +
    "</div></section><footer>" +
    '<div class="flex quick">' +
    btn("online", "Duelo online", Users, "gold") +
    btn("studio", "Vestiário", Eye, "bare") +
    btn("help", "Como jogar", BookOpen, "bare") +
    "</div>" +
    '<div class="location flex"><div><small>Expansão V2</small>Sobrevivência</div>' +
    icon(MapPin) +
    "</div></footer>";
}
const originNames = {
  canon: "Referência literária",
  film: "Referência do filme",
  partial: "Reconstrução parcial",
  mentioned: "Ambiente mencionado",
  original: "Arena original",
};
let interview = -1,
  volunteer = false;
let historical = false,
  gender = 0,
  special = false,
  shrink = false,
  seed = 0,
  autoCam = true,
  nextCam = 0;
function ceremony() {
  screen = "ceremony";
  document.body.className = "sub";
  let spec = arenas[arenaId];
  main.innerHTML =
    header("home") +
    '<section class="edition"><div class="label">Expansão V2　/　' +
    (historical ? "Histórico" : modes[mode]) +
    '</div><h2>Escolha a arena</h2><div class="layout"><div class="worlds">' +
    arenas
      .map((a, i) =>
        historical && !a.edition
          ? ""
          : '<button data-a="arena' +
            i +
            '" class="' +
            (arenaId === i ? "on" : "") +
            '"><small>' +
            (a.edition ? a.edition + "ª edição" : originNames[a.origin]) +
            "</small>" +
            a.name +
            "</button>",
      )
      .join("") +
    '</div><aside><div class="label">' +
    originNames[spec.origin] +
    "</div><h3>" +
    spec.name +
    "</h3><p>" +
    spec.reference_summary +
    '</p><p class="small">' +
    spec.proposed_layout.regions.join(" • ") +
    "</p>" +
    (!mode
      ? '<div class="flex compact">' +
        ["Masculino", "Feminino"]
          .map((s, i) => btn("gender" + i, s, null, gender === i ? "on" : ""))
          .join("") +
        "</div><p>Seu distrito será sorteado na Colheita.</p>"
      : "<p>Todos os tributos serão controlados pela IA.</p>") +
    '<div class="flex wrap compact">' +
    (historical || arenaId === 2
      ? "<p>" + spec.participant_count + " tributos</p>"
      : btn("double", special ? "48 tributos" : "24 tributos", Users)) +
    (!historical
      ? btn("shrink", shrink ? "Barreira móvel" : "Limite fixo", Shield)
      : "") +
    '</div><div class="flex wrap">' +
    btn(
      "reap",
      mode ? "Iniciar transmissão" : "Realizar a Colheita",
      ArrowRight,
      "gold",
    ) +
    btn("random", "Sortear arena", Dices) +
    "</div></aside></div></section>";
}
function reap() {
  if (screen !== "ceremony") return;
  seed = 1 + (crypto.getRandomValues(new Uint32Array(1))[0] % 2000000000);
  seedGame(seed);
  const slot = lottery(gender);
  roster = draw(countFor(arenaId === 2 || (!historical && special)));
  for (let q of roster) q.rating = Math.floor(rnd(3, 11));
  interview = -1;
  volunteer = false;
  selected = roster[mode ? 0 : slot];
  train = 0;
  autoCam = true;
  nextCam = 12;
  if (mode) return start();
  screen = "choose";
  choose();
}
function choose() {
  let p = selected,
    d = p.d,
    o = arenas[arenaId],
    early = o.edition === 10;
  main.innerHTML =
    header("home") +
    '<section class="edition"><div class="label">A Colheita　/　' +
    o.name +
    '</div><div class="profileV">' +
    portrait(p) +
    '<div><div class="label">Distrito ' +
    pad(d + 1) +
    " • " +
    districts[d] +
    "</div><h2>" +
    p.name +
    "</h2><p>" +
    traits[p.trait] +
    " • " +
    perks[d] +
    " • " +
    (d === 3
      ? "Natação especializada"
      : [6, 9, 10].includes(d)
        ? "Natação básica"
        : "Sem prática de natação") +
    "</p><p>" +
    roster.length +
    " tributos • " +
    (historical && o.edition === 74
      ? "Dois vencedores"
      : historical && o.edition === 75
        ? "Edição com interrupção"
        : "Um vencedor") +
    "</p>" +
    (early
      ? "<p>Protocolo inicial • sem centro de treinamento.</p>"
      : '<div class="label">Treinamento e avaliação</div><div class="flex compact wrap">' +
        ["Combate", "Agilidade", "Patrocínio"]
          .map((k, i) => btn("train" + i, k, null, i === train ? "on" : ""))
          .join("") +
        "</div><p>Nota " +
        p.rating +
        "/12 • " +
        ["Dano +16%", "Velocidade +10%", "Mais atenção dos patrocinadores"][
          train
        ] +
        "</p>" +
        btn(
          "prologue",
          interview >= 0 ? "Estratégia confirmada" : "Viagem e entrevista",
          Radio,
          interview >= 0 ? "on" : "",
        ) +
        "<p></p>") +
    '<div class="flex wrap">' +
    btn("start", "Subir à plataforma", Play, "gold") +
    btn("quick", "Pular contagem", FastForward) +
    '</div></div></div><h3>Participantes</h3><div class="rosterV">' +
    roster
      .map(
        (q) =>
          '<div class="flex">' +
          portrait(q) +
          "<span><small>D" +
          pad(q.d + 1) +
          "</small>" +
          q.name +
          "</span></div>",
      )
      .join("") +
    "</div></section>";
}
function replay() {
  pop(
    "Retrospectiva",
    '<canvas id="replay" width="320" height="320" style="width:100%"></canvas><p id="moment"></p><input style="width:100%" id="seek" type="range" min="0" max="' +
      (g.record.length - 1) +
      '" value="0">',
  );
  const paint = () => {
    let frame = g.record[+$("#seek").value];
    if (!frame) return;
    let [t, ...people] = frame,
      c = $("#replay").getContext("2d");
    c.drawImage(g.map, 0, 0);
    for (let [id, x, z] of people) {
      c.fillStyle = id === selected.id ? "#ffc64d" : "#fff";
      c.beginPath();
      c.arc(160 + 0.64 * x, 160 + 0.64 * z, 3, 0, TAU);
      c.fill();
    }
    $("#moment").textContent = time(t) + " • " + people.length + " vivos";
  };
  $("#seek").oninput = paint;
  paint();
}
function pop(title, html) {
  quiet();
  paused = !room;
  keys = {};
  mouse = {};
  modal.innerHTML =
    '<div class="flex between"><h2>' +
    title +
    "</h2>" +
    btn("close", "", X, "bare", "Fechar") +
    "</div>" +
    html;
  if (!modal.open) modal.showModal();
}
function close() {
  if (room && screen !== "play") leaveRoom();
  modal.close();
  paused = false;
  lastFrame = performance.now();
}
modal.oncancel = (e) => {
  e.preventDefault();
  close();
};
function help() {
  pop(
    "Como jogar",
    '<div class="list"><p>Escolha o corpo. O distrito é sorteado. Nos primeiros 18 s procure equipamentos com E. Você começa com os bolsos vazios.</p>' +
      [
        ["WASD / setas", "Mover"],
        ["J", "Saltar sobre pedras baixas e espinhos"],
        ["C", "Agachar ou levantar"],
        ["T", "Subir ou descer de uma árvore"],
        ["V", "Descansar ou levantar"],
        ["B", "Mergulhar no Distrito 4"],
        ["R", "Usar técnica do distrito"],
        ["M", "Mapa da arena"],
        ["Shift / Q", "Correr / esquivar"],
        ["Clique esquerdo", "Atacar mirando com o mouse"],
        ["Espaço", "Atacar com mira automática"],
        ["X", "Golpe forte ou disparo potente com mira automática"],
        [
          "Botão direito",
          "Defenda na direção do cursor. Apare no último instante e contra-ataque com Espaço",
        ],
        ["E / I", "Coletar / abrir inventário"],
        ["1 / 2 / 3", "Água / ração / curativo"],
        ["F", "Aliar-se a alguém próximo ou romper"],
        ["Tab / Esc", "Transmissão / pausa"],
        ["Roda do mouse", "Aproximar ou afastar"],
        ["← → / M", "Trocar câmera / mapa no espectador"],
      ]
        .map(
          ([k, t]) =>
            '<div class="entry"><kbd>' +
            k +
            "</kbd><span>" +
            t +
            "</span></div>",
        )
        .join("") +
      "<p>Entre nas cavernas caminhando na direção da abertura. As duas saídas têm o mesmo número. Em água funda, apenas os distritos 4, 7, 10 e 11 conseguem nadar. Procure pontes e beba na margem. Descarte peso pelo inventário. No modo Idealizador, escolha o evento e clique no mapa ou use o painel do clima.</p></div>",
  );
}
function settings() {
  pop(
    "Configurações",
    '<div class="entry">Volume <input type="range" min="0" max="1" step=".05" value="' +
      volume +
      '" id="volume"></div><div class="entry">Duração de referência<select id="duration">' +
      [900, 1800, 2700, 3600]
        .map(
          (n) =>
            '<option value="' +
            n +
            '" ' +
            (duration === n ? "selected" : "") +
            ">" +
            n / 60 +
            " min</option>",
        )
        .join("") +
      '</select></div><div class="entry">Escassez de recursos<select id="scarcity">' +
      scarcityProfiles
        .map(
          (key) =>
            `<option value="${key}" ${key === scarcity ? "selected" : ""}>${{ low: "Baixa", normal: "Normal", high: "Alta" }[key]}</option>`,
        )
        .join("") +
      '</select></div><label class="entry">Dano entre aliados<input type="checkbox" id="friendly" ' +
      (friendlyFire ? "checked" : "") +
      "></label><p>A duração é uma referência. No duelo, valem as opções de quem criou a sala.</p>" +
      btn("close", "Concluir", Check, "gold"),
  );
  $("#scarcity").onchange = (e) => {
    scarcity = e.target.value;
    save();
  };
  $("#friendly").onchange = (e) => {
    friendlyFire = e.target.checked;
    save();
  };
  $("#volume").oninput = (e) => {
    volume = +e.target.value;
    setVolume(volume);
    save();
    syncSound();
    tone();
  };
  $("#duration").onchange = (e) => {
    duration = +e.target.value;
    save();
  };
}
function syncSound() {
  let b = $("[data-a=sound]");
  if (b) {
    b.innerHTML = icon(volume ? Volume2 : VolumeX);
    b.title = volume ? "Silenciar" : "Ativar áudio";
    b.setAttribute("aria-label", b.title);
  }
}
function past() {
  pop(
    "Resultados",
    '<div class="list">' +
      (history.length
        ? history
            .slice()
            .reverse()
            .map(
              (h) =>
                '<div class="entry">' +
                portrait(h) +
                "<div>" +
                h.name +
                " • D" +
                pad(h.d + 1) +
                '<div class="small">' +
                h.date +
                " • " +
                modes[h.mode] +
                " • " +
                time(h.time) +
                '</div></div><span class="accent">Edição ' +
                pad(h.ed) +
                "<br>" +
                (h.place ? h.place + "º lugar" : "") +
                "</span></div>",
            )
            .join("")
        : "<p>Ainda não há edições concluídas neste navegador.</p>") +
      "</div>",
  );
}
function pause() {
  pop(
    room ? "Online • partida em andamento" : "Pausa",
    "<p>" +
      modes[mode] +
      " • " +
      time(g.time) +
      " • " +
      g.live +
      ' vivos</p><div class="flex wrap">' +
      btn("close", "Continuar", Play, "gold") +
      btn("help", "Como jogar", BookOpen) +
      btn("settings", "Ajustes", Settings) +
      btn("leave", "Sair da partida", ArrowLeft) +
      "</div>",
  );
}
function broadcast() {
  pop(
    "Transmissão",
    "<p>" +
      g.live +
      " vivos • " +
      g.dead.length +
      ' eliminados</p><div class="list">' +
      (logs.join("") || "<p>Aguardando os primeiros eventos.</p>") +
      "</div>",
  );
}
function inventory() {
  let p = g.human;
  let pics = icons();
  let slots = {
    hand_r: "Mão direita",
    hand_l: "Mão esquerda",
    back_pack: "Costas",
    back_weapon: "Bandoleira",
    back_quiver: "Aljava",
    belt_l: "Cinto E",
    belt_r: "Cinto D",
    pack_side_l: "Mochila E",
    pack_side_r: "Mochila D",
    inside: "Mochila",
    pocket: "Bolso",
    shaft: "Aljava",
  };
  pop(
    "Inventário",
    "<p>" +
      p.mass.toFixed(2) +
      " kg • " +
      p.temperature.toFixed(1) +
      " °C • Fadiga " +
      Math.floor(p.fatigue) +
      '%</p><div class="list">' +
      (p.gear
        .map(
          (o) =>
            '<div class="itemV"><img src="' +
            pics[o.key] +
            '"><div>' +
            I.info(o).name +
            (o.qty > 1 ? " ×" + o.qty : "") +
            "<small>" +
            slots[o.slot] +
            " • " +
            o.condition +
            "% • " +
            (I.info(o).volume_l * o.qty).toFixed(2) +
            " L</small></div>" +
            (I.info(o).hand_slot ||
            [4, 5, 6].includes(o.type) ||
            ["sleeping_bag", "spile", "tarp", "wire"].includes(o.key)
              ? btn(
                  "item" + o.uid,
                  o.slot.startsWith("hand")
                    ? "Guardar"
                    : I.info(o).hand_slot
                      ? "Equipar"
                      : "Usar",
                )
              : "") +
            btn("drop" + o.uid, "Soltar") +
            "</div>",
        )
        .join("") ||
        "<p>Bolsos vazios. Aproxime-se de um objeto e pressione E.</p>") +
      '</div><div class="flex wrap">' +
      btn("rest", p.sleeping ? "Levantar" : "Descansar", null, "gold") +
      btn("close", "Voltar") +
      "</div>",
  );
}
function itemAction(p, a) {
  let o = p.gear.find((i) => i.uid === Number(a.replace(/\D/g, "")));
  if (a === "rest") p.sleeping = !p.sleeping;
  if (o) {
    if (a.startsWith("drop")) I.discard(g, p, o);
    else I.use(g, p, o);
  }
}
function notify(msg, e, p) {
  if (e?.sound) return;
  if (msg.startsWith("Coletado")) cue("pickup");
  if (p) {
    tone(105, 0.95, 23, "triangle", 0.65);
    tone(70, 1.4, 30, "sine", 0.7);
  } else if (e) tone(510, 0.33, 245);
  let t = p
    ? "D" +
      pad(p.d + 1) +
      " • " +
      p.name +
      " • " +
      (p.id % 2 ? "Eliminada" : "Eliminado") +
      " por " +
      p.reason
    : msg;
  logs.unshift(
    '<div class="entry">' +
      (p ? portrait(p) : "") +
      t +
      '<span class="small">' +
      time(g.time) +
      "</span></div>",
  );
  toasts.unshift({ t, p, until: performance.now() + 4600 });
  if (e?.night)
    toasts.unshift({
      t:
        "Baixas • " +
        (g.memorial.map((p) => p.name.split(" ")[0]).join(", ") || "Nenhuma"),
      until: performance.now() + 6500,
    });
}
function start(skip = false) {
  try {
    view ??= new View($("#terrain"), $("#overlay"));
  } catch (err) {
    console.error(err);
    pop(
      "Gráficos 3D",
      "<p>Ative a aceleração gráfica no navegador e abra o jogo novamente.</p>",
    );
    return;
  }
  if (!mode && !room) {
    selected.train = arenaId === 3 ? -1 : train;
    if (train === 2 && arenaId !== 3)
      selected.rating = Math.min(12, selected.rating + 4);
  }
  screen = "play";
  document.body.className = "play";
  logs = [];
  toasts = [];
  keys = {};
  mouse = {};
  admin = -1;
  lastArena = arenaId;
  g = new Game(
    roster,
    room ? room.one : mode ? null : selected,
    room ? room.options.duration : duration,
    notify,
    arenaId,
    {
      history: historical,
      shrink,
      scarcity: room ? room.options.scarcity : scarcity,
      friendlyFire: room ? room.options.friendlyFire : friendlyFire,
    },
  );
  if (room) {
    g.remote = room.two;
    g.local = g.human = selected;
  }
  if (!mode && !room && arenaId !== 3) {
    if (interview === 0) g.link(selected, roster[selected.id ^ 1]);
    if (interview === 1) selected.fatigueBoost = 0.25;
  }
  focus = selected;
  view.setup(g);
  if (room) seedGame(room.options.seed + 1);
  view.zoom = 16;
  speed = 1;
  overview = false;
  count = room || mode || skip ? 3 : countdown;
  view.intro = 1;
  g.mined = count === 60 && arenaId !== 3;
  acc = 0;
  paused = false;
  main.innerHTML =
    '<section class="hud"><div class="tl panel flex" id="score"></div><div class="tc panel" id="zone"></div><div class="tr"><div class="compact flex">' +
    btn("broadcast", "", Radio, "", "Transmissão (Tab)") +
    btn("sound", "", volume ? Volume2 : VolumeX, "", "Áudio") +
    btn("pause", "", Pause, "", "Pausa (Esc)") +
    '</div><canvas id="radar" width="320" height="320"></canvas></div><div class="toasts"></div><div class="mid"></div><div class="bl panel stats"></div><div class="bc"></div><div class="br"></div></section>';
  controls();
  lastFrame = performance.now();
  hudTime = 0;
  tone(650);
  requestAnimationFrame(loop);
}
function spectator() {
  return !g.human?.alive;
}
function controls() {
  $(".br").innerHTML = spectator()
    ? '<div class="flex compact">' +
      (room ? [] : [1, 4, 8, 16, 32])
        .map((v) => btn("speed" + v, v + "×", null, speed === v ? "on" : ""))
        .join("") +
      "</div>" +
      btn(
        "overview",
        overview ? "Seguir" : "Mapa",
        overview ? Eye : Map,
        "panel",
      )
    : '<div class="flex compact">' +
      btn("map", "M", Map, "", "Mapa do terreno") +
      btn("inv", "I", Backpack, "", "Inventário") +
      btn("ally", "F", Handshake, "", "Aliança") +
      "</div>";
  $(".bc").innerHTML = spectator()
    ? (mode === 2
        ? '<div class="flex compact wrap">' +
          btn("direct", "Ambiente", CloudLightning) +
          hazards
            .map((h, i) =>
              btn(
                "event" + i,
                h,
                [Flame, CloudFog, CloudLightning, Package, Flame, Crosshair][i],
                admin === i ? "on" : "",
              ),
            )
            .join("") +
          "</div>" +
          (admin >= 0
            ? '<div class="hint">Clique no terreno para aplicar ' +
              hazards[admin] +
              "</div>"
            : "")
        : "") +
      '<div class="flex compact">' +
      btn("auto", autoCam ? "Auto" : "Manual", Eye, autoCam ? "on" : "") +
      btn("prev", "", ChevronLeft, "", "Anterior") +
      '<select id="watch">' +
      roster
        .filter((p) => p.alive)
        .map(
          (p) =>
            '<option value="' +
            p.id +
            '" ' +
            (p === focus ? "selected" : "") +
            ">D" +
            pad(p.d + 1) +
            " • " +
            p.name +
            "</option>",
        )
        .join("") +
      "</select>" +
      btn("next", "", ChevronRight, "", "Próximo") +
      "</div>"
    : '<div id="terrainHint"></div><div id="pickup"></div><div class="compact flex" id="ability"></div><div class="flex compact" id="bag"></div><div class="hint hide">J saltar　C agachar　E coletar　Espaço atacar　X forte　Q esquivar</div>';
  if ($("#watch"))
    $("#watch").onchange = (e) => {
      autoCam = false;
      focus = roster[+e.target.value];
      overview = false;
      controls();
    };
}
function cycle(n) {
  autoCam = false;
  let list = roster.filter((p) => p.alive);
  focus = list[(list.indexOf(focus) + n + list.length) % list.length];
  overview = false;
  controls();
}
function radar() {
  let c = $("#radar").getContext("2d");
  c.clearRect(0, 0, 320, 320);
  c.drawImage(g.map, 0, 0);
  c.fillStyle = "#04101566";
  c.fillRect(0, 0, 320, 320);
  const dot = (p, r, color, stroke = false) => {
    c.beginPath();
    c.arc(160 + p.x * 0.64, 160 + p.z * 0.64, r, 0, TAU);
    c.lineWidth = 3;
    c.strokeStyle = c.fillStyle = color;
    if (stroke) c.stroke();
    else c.fill();
  };
  if (focus.cave && !spectator()) {
    c.fillStyle = "#111c23";
    c.fillRect(0, 0, 320, 320);
    let q = focus.cave;
    c.fillStyle = "#4f5b5d";
    c.strokeStyle = "#8a928b";
    c.lineWidth = 2;
    c.beginPath();
    for (let side of [-1, 1])
      for (let i = -22; i <= 22; i++) {
        const z = -side * i;
        c.lineTo(160 + side * 5.7 * widthAt(q, q.z + z), 160 + 5.7 * z);
      }
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = "#449aad";
    c.fillRect(136, 117, 48, 17);
    c.fillStyle = "#ccad79";
    c.fillRect(151, 108, 18, 38);
    c.fillStyle = "#efca84";
    c.beginPath();
    c.arc(160 + (focus.x - q.x) * 5.7, 160 + (focus.z - q.z) * 5.7, 9, 0, 6.29);
    c.fill();
    c.font = "bold 22px Cond";
    c.fillText("Galeria " + (1 + (q.id >> 1)), 32, 170);
    return;
  }
  for (let cave of g.caves) {
    dot(cave, 9, "#142231");
    c.fillStyle = "#f6dba0";
    c.font = "bold 14px Arial";
    c.textAlign = "center";
    c.fillText(
      1 + Math.floor(cave.id / 2),
      160 + cave.x * 0.64,
      165 + cave.z * 0.64,
    );
  }
  for (let b of g.swarms)
    if (spectator() || g.canSee(focus, b)) dot(b, 3, "#ffa625");
  dot(g.center, g.r * 0.64, "#eac376", true);
  g.events.forEach((e) =>
    dot(e, e.r * 0.64, e.type === 3 ? "#ffdc5e99" : "#ff583abb"),
  );
  for (let p of roster)
    if (
      p.alive &&
      p !== focus &&
      (spectator() ||
        (dist(p, focus) < (focus.d === 0 ? 65 : 36) && g.canSee(focus, p)) ||
        p === focus.ally)
    )
      dot(p, 4, p === focus.ally ? "#64f09c" : "#ff685b");
  g.drones.forEach((d) => {
    if (spectator() || dist(focus, d) < 36) dot(d, 5, "#ff9227");
  });
  dot(focus, 8, "#ffde8b");
  dot(focus, 4, "#fff");
}
function update(selector, html) {
  const el = $(selector);
  if (el.lastHTML !== html) {
    el.innerHTML = html;
    el.lastHTML = html;
  }
}
function hud() {
  let p = focus,
    out = dist(p, g.center) > g.r;
  $("#score").innerHTML =
    '<div class="rowTitle">' +
    g.live +
    ' vivos</div><i class="divider"></i>' +
    "<div><span class=accent>" +
    (room ? "Online • " : "") +
    g.arena.name +
    "</span><br>" +
    time(g.time) +
    " • " +
    (p.swim
      ? "Nadando"
      : p.tree
        ? "Na árvore"
        : p.crouch
          ? "Agachado"
          : g.region(p)) +
    "</div>";
  $("#zone").innerHTML =
    '<div class="label ' +
    (out ? "red" : "") +
    '">' +
    (count > 0
      ? g.mined
        ? "Minas ativas • aguarde o gongo"
        : "Aguarde o gongo"
      : g.mapId === 1 && g.hour >= 0 && g.time >= GRACE
        ? "Setor " +
          (g.hour || 12) +
          " • " +
          (eventNames[g.sectorDanger] || "Desconhecido") +
          " • " +
          time(300 - (g.time % 300))
        : g.time < GRACE
          ? "Coleta • combate em " + Math.ceil(GRACE - g.time) + " s"
          : out
            ? "Volte ao círculo"
            : g.shrink
              ? "Barreira • " + Math.round(g.r) + " m"
              : g.progress > 0.76
                ? "Caçada final • siga para o centro"
                : (g.dark ? "Noite" : "Dia") +
                  " • " +
                  (g.climate ? eventNames[g.climate] : g.arena.name)) +
    "</div>";
  $(".stats").innerHTML =
    '<div class="flex">' +
    portrait(p) +
    '<div><div class="rowTitle">' +
    p.name +
    "</div>D" +
    pad(p.d + 1) +
    " • " +
    (p.active ? I.catalog[p.active].name : "Punhos") +
    (p.active === "bow" ? " • " + p.arrowCount + " flechas" : "") +
    " • " +
    kills(p) +
    " • Nv. " +
    p.level +
    "</div></div>" +
    ["hp", "en", "food", "water"]
      .map(
        (k, i) =>
          '<div class="meter" title="' +
          ["Vida", "Fôlego", "Alimentação", "Hidratação"][i] +
          '">' +
          icon([Heart, Zap, Apple, Droplet][i]) +
          '<i><b style="width:' +
          p[k] +
          "%;background:" +
          ["#df5846", "#f8c367", "#9ac56d", "#64b6e8"][i] +
          '"></b></i>' +
          Math.ceil(p[k]) +
          "</div>",
      )
      .join("") +
    ("<small>" +
      p.temperature.toFixed(1) +
      " °C • Fadiga " +
      Math.floor(p.fatigue) +
      "% • " +
      p.mass.toFixed(1) +
      " kg</small>") +
    '<div class="audience">Audiência <meter min="0" max="30" value="' +
    p.renown +
    '"></meter> ' +
    Math.round(p.renown) +
    "</div>" +
    (p.ally ? "<div>Aliado • " + p.ally.name + "</div>" : "");
  if (!spectator()) {
    update(
      "#ability",
      btn(
        "skill",
        "R • " +
          (p.charged ? "Armar descarga" : skills[p.d][0]) +
          (p.skill > 0 ? " • " + Math.ceil(p.skill) + " s" : ""),
        Crosshair,
        p.skill > 0 ? "" : "gold",
        skills[p.d][1],
      ),
    );
    const pine = g.nearest(
      p,
      g.grid.get(g.cell(p)) || [],
      2.8,
      (o) => o.type === "pine",
    );
    const hint =
      count > 0
        ? ""
        : p.concealed
          ? "Camuflado • fique imóvel"
          : p.raw && !p.swim
            ? "Água imprópria • 1 para beber por sua conta"
            : p.struggle
              ? "Volte à margem!"
              : p.burn > 0
                ? "Em chamas • entre na água"
                : p.bleed > 0
                  ? "Sangramento • 3 para curativo"
                  : p.swim
                    ? "Nadando • observe o fôlego"
                    : p.tree
                      ? "Afaste-se do tronco para descer"
                      : p.sleeping
                        ? "V • levantar"
                        : p.cave
                          ? "Galeria • siga a passagem"
                          : p.scramble
                            ? "Escalando"
                            : pine
                              ? "Caminhe contra o tronco para subir"
                              : p.bush && !p.crouch
                                ? "C • Esconder-se"
                                : p.water < 22
                                  ? "Sede • procure um rio"
                                  : p.food < 22
                                    ? "Fome • procure ração"
                                    : "";
    update("#terrainHint", hint ? '<div class="hint">' + hint + "</div>" : "");
    let l = g.nearest(p, g.loot, 2.7);
    update(
      "#pickup",
      l
        ? btn(
            "take",
            "E • " +
              I.info(l).name +
              (p.d === 10 && l.unsafe ? " • TÓXICO" : ""),
            null,
            "gold",
          )
        : fieldAction(g, p)
          ? btn("take", "E • " + fieldAction(g, p), null, "gold")
          : "",
    );
    update(
      "#bag",
      [4, 5, 6]
        .map((i) => btn("use" + i, i - 3 + " • " + items[i] + " ×" + p.bag[i]))
        .join(""),
    );
  }
  toasts = toasts.filter((t) => t.until > performance.now());
  update(
    ".toasts",
    toasts
      .slice(0, 4)
      .map(
        (t) =>
          '<div class="toast ' +
          (t.p ? "out flex" : "") +
          '" style="max-width:340px">' +
          (t.p ? portrait(t.p) : "") +
          t.t +
          "</div>",
      )
      .join(""),
  );
  radar();
}
function loop(now) {
  if (screen !== "play") return;
  let dt = Math.max(0, Math.min(0.25, (now - lastFrame) / 1000));
  lastFrame = now;
  if (!paused) {
    let before = g.live;
    let k = keys,
      auto = k.Space;
    let input = {
      x: +!!(k.KeyD || k.ArrowRight) - !!(k.KeyA || k.ArrowLeft),
      z: +!!(k.KeyS || k.ArrowDown) - !!(k.KeyW || k.ArrowUp),
      attack: auto || mouse.left,
      heavy: !!k.KeyX,
      aim: mouse.left || mouse.right ? mouse.angle : null,
      guard: mouse.right,
      run: k.ShiftLeft || k.ShiftRight,
      dodge: k.KeyQ,
      dive: k.KeyB,
    };
    if (
      count > 0 &&
      selected?.alive &&
      g.mined &&
      !modal.open &&
      (input.x || input.z)
    ) {
      g.damage(selected, 9999, null, "Mina do pedestal");
    }
    simulate(modal.open ? {} : input, dt);
    if (g.outcome) {
      finish();
      return;
    }
    if (before !== g.live) {
      let killed = focus === g.human && !focus.alive;
      if (!focus.alive)
        focus =
          roster.find((p) => p.alive && p.d === selected.d) ||
          roster.find((p) => p.alive);
      if (spectator()) {
        const watch = $("#watch");
        if (!watch) controls();
        else {
          for (const opt of Array.from(watch.options))
            if (!roster[+opt.value].alive) opt.remove();
          watch.value = focus.id;
        }
      }
      if (killed)
        pop(
          selected.id % 2 ? "Você foi eliminada" : "Você foi eliminado",
          "<p>" +
            selected.place +
            "º lugar • " +
            kills(selected) +
            " • " +
            time(selected.when) +
            "</p><p>Eliminação por " +
            selected.reason +
            ". Restam " +
            g.live +
            ' participantes.</p><div class="flex wrap">' +
            btn("close", "Assistir ao final", Eye, "gold") +
            btn("home", "Menu", ArrowLeft) +
            "</div>",
        );
    }
    if (spectator() && autoCam && g.time > nextCam && !overview) {
      nextCam = g.time + 12;
      let primary = roster
        .filter((q) => q.alive)
        .sort(
          (a, b) =>
            Number(!!b.fight) - Number(!!a.fight) ||
            b.hit - a.hit ||
            b.kills - a.kills,
        )[0];
      if (primary && primary !== focus) {
        focus = primary;
        if ($("#watch")) $("#watch").value = focus.id;
      }
    }
    const wide = Math.max(0, Math.min(1, (count - 0.1) / 2.3));
    view.intro = wide * wide * (3 - 2 * wide);
    // The countdown tableau is motionless until the dolly starts. The HUD
    // and network keep ticking even while the GPU retains a single frame.
    if (
      view.intro !== 1 ||
      view.countFocus !== focus ||
      view.countOverview !== overview ||
      view.ov.width !== innerWidth ||
      view.ov.height !== innerHeight
    )
      view.smoothFrame(
        focus,
        overview,
        !room && speed === 1 ? Math.min(1, Math.max(0, acc * 30)) : 1,
      );
    view.countFocus = view.intro === 1 ? focus : null;
    view.countOverview = overview;
    if (!paused) sceneSound(g, focus);
    if (now - hudTime > 110 || before !== g.live) {
      hudTime = now;
      hud();
    }
  }
  requestAnimationFrame(loop);
}
function finish() {
  quiet();
  modal.close();
  if (room) {
    let r = room;
    room = null;
    seedGame(0);
    setTimeout(() => r.stop(), 2000);
  }
  screen = "finish";
  document.body.className = "sub";
  let left = roster.filter((p) => p.alive),
    w = left[0] || g.dead[0];
  let title = {
    pair: "Vitória conjunta",
    interrupted: "Edição interrompida",
    single: g.human === w ? "Vitória" : "Vencedor",
    draw: "Empate",
  }[g.outcome];
  let result = ["draw", "interrupted"].includes(g.outcome)
    ? "Sem vencedor"
    : left.map((q) => q.name).join(" e ");
  for (let p of left) p.place = g.outcome === "interrupted" ? null : 1;
  history.push({
    name: result,
    arena: g.arena.name,
    seed,
    d: w.d,
    face: w.face,
    mode,
    date: new Date().toLocaleDateString("pt-BR"),
    time: g.time,
    ed: history.length + 1,
    place: g.human?.place,
  });
  save();
  tone(260, 0.85, 520);
  setTimeout(() => tone(523, 1, 780), 360);
  main.innerHTML =
    header("home") +
    '<section class="page"><div class="flex winner">' +
    (left.length <= 2 ? left.map(portrait).join("") : "") +
    '<div><div class="label">' +
    title +
    " • " +
    g.arena.name +
    "</div><h2>" +
    result +
    "</h2><p>" +
    time(g.time) +
    '</p></div></div><h3 class="bottom">Classificação final ' +
    (g.human?.place ? " • Você ficou em " + g.human.place + "º" : "") +
    '</h3><div class="standings">' +
    [...left, ...g.dead]
      .map(
        (p) =>
          '<div class="entry">' +
          (p.place ? pad(p.place) + "º " : "— ") +
          portrait(p) +
          "<div>" +
          p.name +
          " • D" +
          pad(p.d + 1) +
          '<div class="small">' +
          (p.reason
            ? (p.id % 2 ? "Eliminada" : "Eliminado") + " por " + p.reason
            : "Sobrevivente") +
          "</div></div><span>" +
          kills(p) +
          "<br>" +
          time(p.when ?? g.time) +
          "</span></div>",
      )
      .join("") +
    '</div><div class="flex bottom wrap">' +
    btn("home", "Menu", ArrowLeft) +
    btn("broadcast", "Transmissão", Radio) +
    btn("replay", "Retrospectiva", Clock) +
    btn("draw", "Nova edição", Dices, "gold") +
    "</div></section>";
  window.scrollTo(0, 0);
}
function act(a) {
  let n = Number(a.match(/\d+$/)?.[0]),
    p = g?.human;
  if (room && screen === "play" && command(a)) {
    if (p?.alive && count <= 0 && room.local.length < 8) room.local.push(a);
    if (modal.open && /^(item|drop|rest|use)/.test(a)) close();
    return;
  }
  if (a === "home" || a === "close") close();
  if (a === "online") return lobby();
  if (a === "host" || a === "join") return connectRoom(a === "host");
  if (a === "copy") {
    navigator.clipboard
      ?.writeText(room.key)
      .then(() => {
        if ($("#roomStatus"))
          $("#roomStatus").textContent =
            "Código copiado. Aguardando o outro jogador…";
      })
      .catch(() => {});
    return;
  }
  switch (a.replace(/\d+$/, "")) {
    case "home":
      home();
      break;
    case "help":
      help();
      break;
    case "history":
      past();
      break;
    case "settings":
      settings();
      break;
    case "sound":
      volume = volume ? 0 : 0.5;
      setVolume(volume);
      syncSound();
      save();
      break;
    case "full":
      (document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen()
      ).catch(() => {});
      break;
    case "prologue":
      if (interview >= 0) return;
      pop(
        "Antes da arena",
        "<p>O trem parte antes do amanhecer. Na plataforma, as câmeras acompanham a despedida do Distrito " +
          pad(selected.d + 1) +
          '.</p><p>Apresentar-se no lugar da pessoa sorteada atrai patrocinadores. O distrito e o corpo permanecem os mesmos.</p><div class="flex wrap">' +
          btn("trainride0", "Aceitar sorteio") +
          btn("trainride1", "Ser voluntário", null, "gold") +
          "</div>",
      );
      break;
    case "trainride":
      volunteer = !!n;
      pop(
        "Chegada à Capital",
        "<p>O desfile termina. Seu mentor acompanha a avaliação de " +
          selected.name +
          " e anuncia a nota " +
          selected.rating +
          '/12. Agora é a sua vez diante das câmeras.</p><h3>O que você vai defender?</h3><div class="flex compact wrap">' +
          ["Meu distrito", "Minha resistência", "A confiança do público"]
            .map((v, i) => btn("answer" + i, v))
            .join("") +
          "</div>",
      );
      break;
    case "answer":
      interview = n;
      selected.rating = Math.min(
        12,
        selected.rating + (volunteer ? 1 : 0) + (n === 2 ? 2 : 0),
      );
      close();
      choose();
      break;
    case "mode":
      historical = n === 3;
      mode = historical ? 0 : n;
      arenaId = 0;
      special = false;
      shrink = false;
      ceremony();
      break;
    case "draw":
      arenaId = historical ? 0 : (lastArena + 1) % arenas.length;
      ceremony();
      break;
    case "gender":
      gender = n;
      ceremony();
      break;
    case "random":
      arenaId = Math.floor(Math.random() * (historical ? 6 : arenas.length));
      ceremony();
      break;
    case "arena":
      arenaId = n;
      ceremony();
      break;
    case "double":
      special = !special;
      ceremony();
      break;
    case "shrink":
      shrink = !shrink;
      ceremony();
      break;
    case "reap":
      reap();
      break;
    case "train":
      train = n;
      choose();
      break;
    case "quick":
      start(true);
      break;
    case "start":
      start();
      break;
    case "auto":
      autoCam = !autoCam;
      controls();
      break;
    case "direct":
      pop(
        "Intervenção",
        "<p>A intervenção ocorrerá perto de " +
          focus.name +
          '.</p><div class="flex compact wrap">' +
          Object.values(eventNames)
            .map((s, i) => btn("trigger" + i, s))
            .join("") +
          "</div>",
      );
      break;
    case "trigger":
      if (mode === 2) {
        signal(g, Object.keys(eventNames)[n], focus);
        close();
      }
      break;
    case "studio":
      pop("Vestiário", studioHtml());
      studio(modal);
      break;
    case "replay":
      replay();
      break;
    case "rest":
    case "drop":
    case "item":
      if (p?.alive && count <= 0) {
        itemAction(p, a);
        if (modal.open) inventory();
      }
      break;
    case "inv":
      if (!spectator()) inventory();
      break;
    case "broadcast":
      broadcast();
      break;
    case "pause":
      pause();
      break;
    case "leave":
      pop(
        "Sair da partida?",
        '<p>Esta edição não será salva.</p><div class="flex">' +
          btn("close", "Continuar") +
          btn("home", "Sair", ArrowLeft) +
          "</div>",
      );
      break;
    case "use":
      if (p?.alive) {
        if (!n) {
          p.weapon = 0;
        } else g.use(p, n);
        if (modal.open) inventory();
      }
      break;
    case "jump":
      if (p?.alive && count <= 0) g.jump(p);
      break;
    case "climb":
      if (p?.alive && count <= 0) g.climb(p);
      break;
    case "crouch":
      if (p?.alive && !p.tree && !p.swim) p.crouch = !p.crouch;
      break;

    case "skill":
      if (p?.alive && count <= 0 && !paused) g.cast(p);
      break;
    case "map":
      if (p?.alive) {
        radar();
        pop(
          g.arena.name,
          '<canvas width="320" height="320" style="width:100%" id="largeMap"></canvas><p>Amarelo • sua posição e limite seguro<br>Azul • rios　Laranja • lava　Roxo • espinhos<br>Números iguais • cavernas conectadas</p>',
        );
        $("#largeMap").getContext("2d").drawImage($("#radar"), 0, 0);
      }
      break;
    case "take":
      if (p?.alive && count <= 0) gather(g, p);
      break;
    case "ally":
      if (!p?.alive || count > 0) break;
      if (p.ally) breakPact(g, p);
      else {
        let q = g.nearest(p, roster, 7, (q) => q.alive && !q.ally);
        if (q && g.live > 2 && q.trait !== 5) g.link(p, q);
        else
          notify(
            q ? "Aliança recusada" : "Nenhum participante disponível a 7 m",
          );
      }
      break;
    case "speed":
      speed = n;
      controls();
      break;
    case "overview":
      overview = !overview;
      controls();
      break;
    case "event":
      admin = admin === n ? -1 : n;
      controls();
      break;
    case "prev":
      cycle(-1);
      break;
    case "next":
      cycle(1);
      break;
  }
}
document.addEventListener("click", (e) => {
  let b = e.target.closest("button");
  if (b) {
    unlock(volume);
    tone(460, 0.08, 260);
    act(b.dataset.a);
    b.blur();
  }
});
document.onfullscreenchange = () => {
  let b = $("[data-a=full]");
  if (b) b.innerHTML = icon(document.fullscreenElement ? Minimize : Maximize);
};
document.onkeydown = (e) => {
  if (modal.open) {
    if (e.code === "KeyM" && $("#largeMap")) close();
    return;
  }
  if (screen !== "play") {
    if (e.key === "Escape" && screen !== "home") act("home");
    return;
  }
  if (e.target.tagName === "SELECT" && e.key !== "Escape") return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  e.preventDefault();
  keys[e.code] = true;
  if (e.repeat) return;
  let a = {
    Escape: "pause",
    Tab: "broadcast",
    KeyI: "inv",
    KeyT: "climb",
    KeyC: "crouch",
    KeyJ: "jump",
    KeyV: "rest",
    KeyE: "take",
    KeyF: "ally",
    KeyR: "skill",
    KeyM: "map",
    Digit1: "use4",
    Digit2: "use5",
    Digit3: "use6",
  }[e.code];
  if (spectator())
    a =
      { ArrowRight: "next", ArrowLeft: "prev", KeyM: "overview" }[e.code] || a;
  if (a) act(a);
};
document.onkeyup = (e) => {
  delete keys[e.code];
};
window.onblur = () => {
  keys = {};
  mouse = {};
  if (screen === "play" && !paused && !room) pause();
};
const canvas = $("#overlay");
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.onmousemove = (e) => {
  if (!view?.groundPoint || !focus) return;
  const target = view.groundPoint(e.clientX, e.clientY, 1.24);
  mouse.angle = Math.atan2(target.x - focus.x, target.z - focus.z);
};
canvas.onmousedown = (e) => {
  if (paused || modal.open || !g) return;
  canvas.onmousemove(e);
  if (admin >= 0 && mode === 2) {
    const point = view.groundPoint(e.clientX, e.clientY);
    if (Math.hypot(point.x, point.z) > R) {
      notify("Escolha um ponto dentro da arena");
      return;
    }
    g.event(admin, point);
    admin = -1;
    controls();
  } else if (!spectator()) {
    if (e.button === 0) mouse.left = true;
    if (e.button === 2) mouse.right = true;
  }
};
document.onmouseup = (e) => {
  if (e.button === 0) mouse.left = false;
  if (e.button === 2) mouse.right = false;
};
canvas.onwheel = (e) => {
  if (view)
    view.zoom = Math.min(68, Math.max(6, view.zoom + Math.sign(e.deltaY) * 3));
};
home();
