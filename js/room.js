// 對戰房間。每個人每秒廣播自己的完整狀態，房主另外廣播房間設定；漏掉一則，下一則就補上。
import { Net, uid } from './net.js';

const GONE = 9000;
export const MAX_PLAYERS = 6;

export class Room {
  constructor({ code, host, name, face, local, onChange, onStart, onAttack }) {
    Object.assign(this, { code, onChange, onStart, onAttack });
    this.id = uid();
    this.host = host ? this.id : null;
    this.me = { name, face, at: Date.now(), ready: false, round: 0, served: 0, score: 0, combo: 0, atk: 0, done: false, time: 0 };
    this.peers = new Map();
    this.set = { mode: 'race', target: 10, menu: 'easy', mess: true };
    this.round = 0; this.seed = 0; this.status = 0; this.roster = []; this.atkSeen = {};
    this.openedAt = Date.now();
    this.net = new Net({ code, id: this.id, local, onStatus: (n) => { const first = !this.status && n; this.status = n; if (first) this.beat(); onChange(); }, onMessage: (m) => this.receive(m) });
  }
  async open() { await this.net.open(); this.timer = setInterval(() => this.step(), 1000); this.beat(); }
  get isHost() { return this.host === this.id; }
  /** 依加入順序，每台裝置算出來都一樣 */
  get players() { return [{ id: this.id, ...this.me }, ...[...this.peers].map(([id, p]) => ({ id, ...p }))].sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1)); }
  get racing() { return this.round > 0 && !this.finished; }
  get found() { return this.host !== null; }
  get canStart() { return this.isHost && !this.racing && this.peers.size > 0 && this.peers.size < MAX_PLAYERS && [...this.peers.values()].every((p) => p.ready); }

  beat() {
    const d = { me: this.me };
    if (this.isHost) d.room = { round: this.round, seed: this.seed, set: this.set, roster: this.roster, racing: this.racing };
    this.net.send('b', d);
  }
  step() {
    const now = Date.now();
    let changed = false;
    for (const [id, p] of this.peers) if (now - p.seen > GONE) { this.peers.delete(id); changed = true; if (id === this.host) this.host = this.players[0].id; }
    this.beat();
    this.settle();
    if (changed) this.onChange();
  }
  receive({ from, t, d }) {
    if (t === 'bye') { if (this.peers.delete(from)) { if (from === this.host) this.host = this.players[0].id; this.settle(); this.onChange(); } return; }
    if (t !== 'b' || typeof d?.me !== 'object' || !d.me) return;
    const isNew = !this.peers.has(from);
    if (isNew && this.peers.size >= 12) return;
    const n = (v) => (Number.isFinite(v) ? v : 0);
    const m = d.me;
    const p = { name: String(m.name || '無名氏').slice(0, 10), face: String(m.face).replace(/[^a-z]/g, ''), at: n(m.at), ready: !!m.ready, round: n(m.round), served: n(m.served), score: n(m.score), combo: n(m.combo), atk: n(m.atk), done: !!m.done, time: n(m.time), seen: Date.now() };
    this.peers.set(from, p);
    if (isNew) { this.atkSeen[from] = p.atk; this.beat(); }
    if (p.atk > (this.atkSeen[from] ?? 0)) { this.atkSeen[from] = p.atk; if (this.racing && !this.me.done && p.round === this.round) this.onAttack(p); }
    if (d.room && typeof d.room === 'object') this.follow(from, d.room);
    this.settle();
    this.onChange();
  }
  follow(from, r) {
    // 兩個人都以為自己是房主時，聽比較早進房的
    if (this.isHost) { if (this.players.findIndex((p) => p.id === from) > this.players.findIndex((p) => p.id === this.id)) return; }
    this.host = from;
    const s = r.set || {};
    this.set = { mode: s.mode === 'timed' ? 'timed' : 'race', target: [5, 10, 15, 20, 60, 90, 120].includes(s.target) ? s.target : 10, menu: s.menu === 'full' ? 'full' : 'easy', mess: !!s.mess };
    if (r.round > this.round) {
      const mine = Array.isArray(r.roster) && r.roster.includes(this.id);
      if (mine && r.racing) this.begin(r.round, r.seed, r.roster);
      else if (!r.racing) this.round = r.round, this.finished = true;
    }
    this.watching = !!r.racing && !(Array.isArray(r.roster) && r.roster.includes(this.id));
  }
  start() {
    if (!this.canStart) return;
    this.begin(this.round + 1, crypto.getRandomValues(new Uint32Array(1))[0], this.players.map((p) => p.id));
    this.beat();
  }
  begin(round, seed, roster) {
    Object.assign(this, { round, seed, roster, finished: false, firstDone: 0, results: null });
    Object.assign(this.me, { round, ready: false, served: 0, score: 0, combo: 0, done: false, time: 0 });
    this.startedAt = Date.now();
    this.onStart();
  }
  update(p) { Object.assign(this.me, p); if (p.done || p.atk) this.beat(); this.settle(); }
  racers() { return this.players.filter((p) => this.roster.includes(p.id)); }
  ranking() {
    const race = this.set.mode === 'race', here = this.racers().map((p) => (p.round === this.round ? p : { ...p, served: 0, score: 0, done: false }));
    const full = (p) => race && p.done && p.served >= this.set.target;
    return here.sort((a, b) => (race ? full(b) - full(a) || (full(a) ? a.time - b.time : b.served - a.served || b.score - a.score) : b.score - a.score || b.served - a.served) || (a.id < b.id ? -1 : 1));
  }
  /** 大家都結束，這一局才定名次 */
  settle() {
    if (!this.round || this.finished) return;
    const all = this.racers().map((p) => ({ ...p, ok: p.round === this.round && p.done }));
    if (!this.firstDone && all.some((p) => p.ok)) this.firstDone = Date.now();
    if (!this.me.done) return;
    const wait = this.set.mode === 'race' ? 40000 : 12000;
    if (all.every((p) => p.ok) || Date.now() - this.firstDone > wait) { this.finished = true; this.results = this.ranking(); this.onChange('results'); }
  }
  /** 搶單賽：有人先做完之後，其他人剩幾秒 */
  get graceLeft() { return this.firstDone && this.set.mode === 'race' ? Math.max(0, 30 - (Date.now() - this.firstDone) / 1000) : null; }
  leave() { clearInterval(this.timer); this.net.send('bye').finally(() => setTimeout(() => this.net.close(), 300)); }
}
