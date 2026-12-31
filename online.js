import { Peer } from "peerjs";
const prefix = "axii-galleries5-";
const code = () =>
  Array.from(
    crypto.getRandomValues(new Uint8Array(8)),
    (x) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[x % 32],
  ).join("");
export const command = (a) =>
  typeof a === "string" &&
  /^(jump|climb|crouch|item[0-9]{1,7}|drop[0-9]{1,7}|rest|skill|take|ally|use[0-7])$/.test(
    a,
  );
function controls(v) {
  let axis = (n) => (n === 1 || n === -1 ? n : 0);
  return {
    x: axis(v?.x),
    z: axis(v?.z),
    run: !!v?.run,
    attack: !!v?.attack,
    heavy: !!v?.heavy,
    guard: !!v?.guard,
    dodge: !!v?.dodge,
    dive: !!v?.dive,
    aim: Number.isFinite(v?.aim) ? v.aim : null,
  };
}
function actions(a) {
  return Array.isArray(a) ? a.slice(0, 8).filter(command) : [];
}
export class Room {
  constructor(key, options, status, start, lost) {
    this.host = !key;
    this.key = key || code();
    this.seed =
      1 + (crypto.getRandomValues(new Uint32Array(1))[0] % 2000000000);
    this.local = [];
    this.other = [];
    this.frames = [];
    this.input = {};
    const peer = (this.peer = this.host
      ? new Peer(prefix + this.key)
      : new Peer());
    const fail = () => {
      if (!this.ended) {
        this.stop();
        lost();
      }
    };
    let setup = (conn) => {
      if (this.link) {
        conn.close();
        return;
      }
      this.link = conn;
      clearTimeout(this.timer);
      this.timer = setTimeout(fail, 35000);
      conn.on("error", fail);
      conn.on("close", fail);
      conn.on("open", () => {
        if (this.ended) return;
        status("Preparando a arena…");
        if (this.host) {
          this.options = { ...options, seed: this.seed };
          conn.send({ game: this.options });
          start(this.options);
        }
      });
      conn.on("data", (m) => {
        if (this.ended || !m || typeof m !== "object") return;
        this.heard = performance.now();
        this.missed = 0;
        if (m.ping) return;
        if (!this.ready) {
          if (this.host) {
            if (!m.ready) return;
          } else {
            let o = m.game;
            if (
              !o ||
              !Number.isInteger(o.index) ||
              o.index < 0 ||
              o.index >= 18 ||
              ![900, 1800, 2700, 3600].includes(o.duration) ||
              !Number.isInteger(o.seed) ||
              o.seed < 1 ||
              o.seed > 2000000000
            )
              return fail();
            this.options = o;
            start(o);
            conn.send({ ready: true });
          }
          clearTimeout(this.timer);
          this.ready = true;
          // Initializing WebGL and uploading textures can block the event loop.
          // Allow queued data to run before treating a delayed timer as a lost peer.
          this.heard = performance.now();
          this.ping = setInterval(() => {
            if (!conn.open) return fail();
            if (performance.now() - this.heard > 12000 && ++this.missed >= 3)
              return fail();
            conn.send({ ping: true });
          }, 1200);
          return;
        }
        if (this.host) {
          this.input = controls(m.input);
          if (this.other.length < 8) this.other.push(...actions(m.actions));
        } else if (
          Number.isInteger(m.n) &&
          m.n >= 0 &&
          m.n <= 8 &&
          Number.isFinite(m.count)
        ) {
          if (this.frames.length > 900) return fail();
          this.frames.push({
            n: m.n,
            count: m.count,
            a: controls(m.a),
            b: controls(m.b),
            x: actions(m.x),
            y: actions(m.y),
          });
        }
      });
    };
    this.timer = setTimeout(fail, 24000);
    peer.on("error", (e) => {
      if (!this.ready) fail();
    });
    peer.on("connection", (c) => (this.host ? setup(c) : c.close()));
    peer.on("open", () => {
      if (this.ended) return;
      if (this.host) {
        clearTimeout(this.timer);
        status("Envie este código para a outra pessoa", this.key);
      } else
        setup(
          peer.connect(prefix + this.key, {
            serialization: "json",
            reliable: true,
          }),
        );
    });
  }
  tick(input, n, count) {
    if (!this.ready || !this.link?.open) return [];
    if (!this.host) {
      let sig = JSON.stringify(input);
      if (this.local.length || sig !== this.last) {
        this.last = sig;
        this.link.send({ input, actions: this.local.splice(0, 8) });
      }
      return this.frames.splice(0, 60);
    }
    if (!n && count <= 0 && this.running) return [];
    this.running = count <= 0;
    let f = {
      n,
      count,
      a: controls(input),
      b: this.input,
      x: this.local.splice(0, 8),
      y: this.other.splice(0, 8),
    };
    this.link.send(f);
    return [f];
  }
  stop() {
    this.ended = true;
    clearInterval(this.ping);
    clearTimeout(this.timer);
    this.peer.destroy();
  }
}
