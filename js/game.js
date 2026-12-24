// 遊戲核心：只有規則，不碰畫面。時間單位是秒。
import { SCOOPS, PRICE, CUSTOMERS, DRINKS } from './data.js';

export const rng = (seed) => () => {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const emptyBoard = () => ({ skin: false, powder: 0, scoops: [], cilantro: false, mochi: false, milk: false, rolled: false });
export const recipeKey = (r) => [r.powder, [...r.scoops].sort().join('+'), +!!r.cilantro, +!!r.mochi, +!!r.milk].join('|');

/** 第 n 位客人與他的餐點。只由種子和編號決定，所以對戰時每個人拿到同一串。 */
export function makeOrder(seed, n, { menu, level = 0, starRate = 0.1, thiefRate = 0.08 }) {
  const r = rng((seed ^ Math.imul(n + 1, 0x9E3779B1)) | 0);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const flavours = SCOOPS.filter((s) => menu.has(s));
  const count = 1 + (r() < 0.35 + level * 0.04 ? 1 : 0) + (r() < level * 0.035 ? 1 : 0);
  const roll = { type: 'roll', powder: r() < 0.25 ? 2 : 1, scoops: Array.from({ length: count }, () => pick(flavours)), cilantro: r() < 0.55, mochi: false, milk: false };
  if (menu.has('mochi') && r() < 0.35) roll.mochi = true;
  if (menu.has('milk') && r() < 0.35 && !(count === 3 && roll.mochi)) roll.milk = true;
  const items = [roll];
  if (menu.has('balls') && r() < 0.42) items.push({ type: 'balls' });
  const drinks = DRINKS.filter((d) => menu.has(d));
  if (drinks.length && r() < 0.42) items.push({ type: pick(drinks) });
  let who = pick(CUSTOMERS);
  const x = r();
  if (menu.has('star') && x < starRate) who = 'star';
  else if (menu.has('thief') && x > 1 - thiefRate) who = 'thief';
  return { n, who, items: items.map((i) => ({ ...i, done: false })) };
}

export const priceOf = (it, bonus = 0) => it.type === 'roll'
  ? PRICE.base + bonus + it.powder * PRICE.powder + it.scoops.length * PRICE.scoop + (it.cilantro ? PRICE.cilantro : 0) + (it.mochi ? PRICE.mochi : 0) + (it.milk ? PRICE.milk : 0)
  : PRICE[it.type];

export class Game {
  /** mode: day | endless | race（先做完 target 份）| timed（dur 秒內賺最多） */
  constructor({ mode = 'day', seed = 1, menu, cfg, dur = 90, gap = 8, patience = 40, level = 0, target = 0, starRate = 0.1, emit = () => {} }) {
    Object.assign(this, { mode, seed, menu, cfg, dur, gap, basePatience: patience, level, target, starRate, emit });
    this.pk = mode === 'race' || mode === 'timed';
    this.rand = rng(seed ^ 0x5bd1e995);
    this.t = 0; this.over = false; this.closing = false;
    this.seats = Array(cfg.seats).fill(null);
    this.nextN = 0; this.spawnIn = this.pk ? 0 : 0.6;
    this.powder = this.pk ? 3 : 0; this.acc = 0; this.block = 1; this.reload = 0;
    this.boards = Array.from({ length: cfg.boards }, emptyBoard); this.active = 0;
    this.fry = Array(cfg.fry).fill(null); this.balls = 0;
    this.cups = { tea: { ready: 0, t: -1 }, melon: { ready: 0, t: -1 } };
    this.cat = null; this.catIn = 18 + this.rand() * 15;
    this.revenue = 0; this.tips = 0; this.served = 0; this.lost = 0; this.wrong = 0; this.combo = 0; this.bestCombo = 0; this.hearts = 3;
  }

  // ---- 時間 ----
  tick(dt) {
    if (this.over) return;
    this.t += dt;
    if (this.reload > 0 && (this.reload -= dt) <= 0) { this.reload = 0; this.block = 1; this.emit('newblock'); }
    this.fry.forEach((f, i) => {
      if (!f) return;
      const was = this.fryState(f);
      f.t += dt;
      const now = this.fryState(f);
      if (was !== now) this.emit(now === 'done' ? 'fried' : 'burnt', { i });
    });
    for (const d of DRINKS) {
      const c = this.cups[d];
      if (c.t >= 0 && (c.t += dt) >= this.cfg.pour) { c.t = -1; c.ready++; this.emit('poured', { d }); }
    }
    this.seats.forEach((c, i) => c && this.tickCustomer(c, i, dt));
    if (this.over) return;
    this.spawn(dt);
    this.tickCat(dt);
    if (this.mode === 'timed' && this.t >= this.dur) return this.end();
    if (this.mode === 'day' && this.t >= this.dur) {
      if (!this.closing) { this.closing = true; this.emit('closing'); }
      if (this.seats.every((c) => !c)) this.end();
    }
  }
  fryState(f) { return f.t < this.cfg.fryTime ? 'raw' : f.t < this.cfg.fryTime + this.cfg.burn ? 'done' : 'burnt'; }
  get ramp() { return this.mode === 'endless' ? Math.min(1, this.t / 300) : 0; }

  tickCustomer(c, i, dt) {
    c.age += dt;
    if (c.state === 'in' && c.age >= 0.45) { c.state = 'wait'; c.age = 0; this.emit('order', { i, c }); }
    else if (c.state === 'wait') {
      c.patience = Math.max(0, c.patience - dt);
      if (!c.patience && !this.pk) {
        c.state = 'mad'; c.age = 0; this.lost++; this.combo = 0; this.emit('lost', { i, c });
        if (this.mode === 'endless' && --this.hearts <= 0) this.end();
      }
    } else if (c.state === 'flee' && c.age >= 2.4) { this.emit('escaped', { i, c }); this.seats[i] = null; }
    else if ((c.state === 'happy' || c.state === 'mad') && c.age >= (this.pk ? 0.55 : 0.9)) this.seats[i] = null;
  }

  spawn(dt) {
    if (this.closing || (this.mode === 'race' && this.nextN >= this.target)) return;
    this.spawnIn -= dt;
    if (!this.pk && this.seats.every((c) => !c)) this.spawnIn = Math.min(this.spawnIn, 0.8);
    if (this.spawnIn > 0) return;
    const i = this.seats.indexOf(null);
    if (i < 0) return;
    const level = this.level + this.ramp * 8;
    const o = makeOrder(this.seed, this.nextN++, { menu: this.menu, level, starRate: this.starRate });
    const max = this.basePatience * this.cfg.patience * (1 - this.ramp * 0.42) * (o.who === 'star' ? 0.68 : 1);
    this.seats[i] = { ...o, state: 'in', age: 0, patience: max, max };
    this.spawnIn = this.pk ? 0.25 : this.gap * (1 - this.ramp * 0.45) * (0.75 + this.rand() * 0.5);
    this.emit('arrive', { i, c: this.seats[i] });
  }

  tickCat(dt) {
    if (this.pk || !this.menu.has('cat')) return;
    if (this.cat) {
      this.cat.t += dt;
      if (this.cat.t < 3.6) return;
      const b = this.boards.findIndex((x) => x.rolled);
      let took = null;
      if (b >= 0) { this.boards[b] = emptyBoard(); this.fixActive(); took = 'roll'; } else if (this.balls) { this.balls--; took = 'balls'; }
      this.cat = null; this.emit('stolen', { took });
    } else if (!this.closing && (this.catIn -= dt) <= 0) {
      this.cat = { t: 0 }; this.catIn = 20 + this.rand() * 18; this.emit('cat');
    }
  }
  shoo() { if (!this.cat) return false; this.cat = null; this.emit('shoo'); return true; }
  end() { if (!this.over) { this.over = true; this.emit('end'); } }

  // ---- 備料 ----
  shave(dist) {
    if (this.over || this.reload > 0 || this.powder >= this.cfg.powderCap) return false;
    this.acc += dist;
    while (this.acc >= this.cfg.stroke && this.powder < this.cfg.powderCap) {
      this.acc -= this.cfg.stroke; this.powder++; this.block = Math.max(0, this.block - 0.05);
      this.emit('shaved');
      if (this.block < 0.04) { this.block = 0; this.reload = 1.2; this.acc = 0; this.emit('blockout'); break; }
    }
    if (this.powder >= this.cfg.powderCap) this.acc = 0;
    return true;
  }
  fixActive() {
    const cur = this.boards[this.active];
    if (cur.skin && !cur.rolled) return;
    const i = this.boards.findIndex((b) => b.skin && !b.rolled);
    if (i >= 0) this.active = i;
  }
  add(id) {
    if (this.over || !this.menu.has(id)) return false;
    if (id === 'skin') {
      const i = this.boards.findIndex((b) => !b.skin);
      if (i < 0) return this.no('砧板滿了');
      this.boards[i].skin = true; this.active = i; this.emit('add', { id, b: i }); return true;
    }
    const b = this.boards[this.active];
    if (!b.skin || b.rolled) return this.no('先鋪一張餅皮');
    if (id === 'powder') {
      if (b.powder >= 2) return this.no('粉夠多了');
      if (!this.powder) return this.no('沒有花生粉了，快刨');
      this.powder--; b.powder++;
    } else if (SCOOPS.includes(id)) {
      if (b.scoops.length >= 3) return this.no('最多三球');
      b.scoops.push(id);
    } else { if (b[id]) return this.no('已經加過了'); b[id] = true; }
    this.emit('add', { id, b: this.active });
    return true;
  }
  no(msg) { this.emit('no', { msg }); return false; }
  roll(i) {
    const b = this.boards[i];
    if (this.over || !b?.skin || b.rolled) return false;
    if (!b.powder) return this.no('還沒撒花生粉');
    if (!b.scoops.length) return this.no('還沒放冰淇淋');
    b.rolled = true; this.fixActive(); this.emit('roll', { b: i });
    return true;
  }
  trash(i) {
    if (this.over || !this.boards[i]?.skin) return false;
    this.boards[i] = emptyBoard(); this.fixActive(); this.emit('trash', { b: i }); return true;
  }
  fryStart() {
    if (this.over || !this.menu.has('balls')) return false;
    const i = this.fry.indexOf(null);
    if (i < 0) return this.no('油鍋滿了');
    this.fry[i] = { t: 0 }; this.emit('fry', { i }); return true;
  }
  fryLift(i) {
    const f = this.fry[i];
    if (this.over || !f) return false;
    const s = this.fryState(f);
    if (s === 'raw') return this.no('還沒熟');
    if (s === 'done') { if (this.balls >= 4) return this.no('架子滿了'); this.balls++; }
    this.fry[i] = null; this.emit('lift', { i, burnt: s === 'burnt' }); return true;
  }
  pour(d) {
    const c = this.cups[d];
    if (this.over || !this.menu.has(d) || c.t >= 0) return false;
    if (c.ready >= this.cfg.cups) return this.no('杯子放滿了');
    c.t = 0; this.emit('pour', { d }); return true;
  }

  // ---- 出餐 ----
  /** src: {type:'roll', b} | {type:'balls'} | {type:'tea'|'melon'} */
  has(src) { return src.type === 'roll' ? !!this.boards[src.b]?.rolled : src.type === 'balls' ? this.balls > 0 : this.cups[src.type].ready > 0; }
  match(src, c) {
    if (c?.state !== 'wait') return null;
    return c.items.find((it) => !it.done && it.type === src.type && (src.type !== 'roll' || recipeKey(it) === recipeKey(this.boards[src.b]))) || null;
  }
  /** seat 省略時，自動送給最急的那位符合的客人 */
  deliver(src, seat = null) {
    if (this.over || !this.has(src)) return false;
    if (seat == null) {
      const c = this.seats.filter((x) => this.match(src, x)).sort((a, b) => a.patience / a.max - b.patience / b.max)[0];
      if (!c) return this.no('沒有人點這個');
      seat = this.seats.indexOf(c);
    }
    const c = this.seats[seat];
    if (c?.state !== 'wait') return false;
    const it = this.match(src, c);
    if (!it) { this.wrong++; this.combo = 0; c.patience = Math.max(0.1, c.patience - c.max * 0.15); this.emit('wrong', { i: seat, c }); return false; }
    if (src.type === 'roll') { this.boards[src.b] = emptyBoard(); this.fixActive(); } else if (src.type === 'balls') this.balls--; else this.cups[src.type].ready--;
    it.done = true;
    this.emit('deliver', { i: seat, c, it });
    if (c.items.every((x) => x.done)) this.complete(c, seat); else c.patience = Math.min(c.max, c.patience + c.max * 0.15);
    return true;
  }
  /** 點客人：把做好的、他有點的全部送上 */
  serve(seat) {
    const c = this.seats[seat];
    if (c?.state === 'flee') return this.catchThief(seat);
    if (c?.state !== 'wait') return false;
    let any = false;
    for (const src of [...this.boards.map((_, b) => ({ type: 'roll', b })), { type: 'balls' }, { type: 'tea' }, { type: 'melon' }])
      if (c.state === 'wait' && this.has(src) && this.match(src, c)) any = this.deliver(src, seat) || any;
    return any || this.no('他點的還沒做好');
  }
  complete(c, i) {
    const ratio = c.patience / c.max;
    const secs = c.age;
    this.combo++; this.bestCombo = Math.max(this.bestCombo, this.combo); this.served++;
    let pay = c.items.reduce((s, it) => s + priceOf(it, this.cfg.price), 0);
    let tip = Math.round(pay * 0.3 * ratio * this.cfg.tip) + Math.min(this.combo - 1, 10) * 2;
    if (c.who === 'star') { pay *= 2; tip *= 2; }
    c.age = 0;
    if (c.who === 'thief' && !this.pk) { c.state = 'flee'; c.owed = pay * 2; this.emit('flee', { i, c, secs }); }
    else { c.state = 'happy'; this.earn(pay, tip); this.emit('complete', { i, c, pay, tip, secs }); }
    if (this.mode === 'race' && this.served >= this.target) this.end();
  }
  earn(pay, tip = 0) { this.revenue += pay + tip; this.tips += tip; }
  catchThief(i) {
    const c = this.seats[i];
    if (c?.state !== 'flee') return false;
    c.state = 'mad'; c.age = 0; this.earn(c.owed); this.emit('caught', { i, c, pay: c.owed }); return true;
  }
}

/** 下一步該做什麼。新手教學和測試用的機器人共用。 */
export function suggest(g) {
  if (g.cat) return { act: 'shoo' };
  const flee = g.seats.findIndex((c) => c?.state === 'flee');
  if (flee >= 0) return { act: 'serve', i: flee };
  for (let i = 0; i < g.fry.length; i++) if (g.fry[i] && g.fryState(g.fry[i]) !== 'raw' && (g.balls < 4 || g.fryState(g.fry[i]) === 'burnt')) return { act: 'lift', i };
  const wait = g.seats.filter((c) => c?.state === 'wait').sort((a, b) => a.patience - b.patience);
  for (const c of wait) for (const it of c.items) {
    if (it.done) continue;
    const src = it.type === 'roll' ? { type: 'roll', b: g.boards.findIndex((b, k) => b.rolled && g.match({ type: 'roll', b: k }, c)) } : { type: it.type };
    if (g.has(src)) return { act: 'deliver', src, i: g.seats.indexOf(c) };
  }
  const need = (type) => wait.reduce((s, c) => s + c.items.filter((x) => !x.done && x.type === type).length, 0);
  if (need('balls') > g.balls + g.fry.filter(Boolean).length && g.fry.includes(null)) return { act: 'fry' };
  for (const d of DRINKS) if (need(d) > g.cups[d].ready && g.cups[d].t < 0) return { act: 'pour', d };
  const made = g.boards.filter((b) => b.rolled).map(recipeKey);
  for (const c of wait) {
    const it = c.items[0];
    if (it.done) continue;
    const m = made.indexOf(recipeKey(it));
    if (m >= 0) { made.splice(m, 1); continue; }
    const b = g.boards[g.active];
    if (!b.skin || b.rolled) {
      if (g.boards.some((x) => !x.skin)) return { act: 'add', id: 'skin' };
      return { act: 'trash', i: g.boards.findIndex((x) => x.rolled) };
    }
    const left = [...it.scoops];
    const extra = b.scoops.some((s) => { const k = left.indexOf(s); if (k < 0) return true; left.splice(k, 1); return false; });
    if (extra || b.powder > it.powder || ['cilantro', 'mochi', 'milk'].some((k) => b[k] && !it[k])) return { act: 'trash', i: g.active };
    if (b.powder < it.powder) return g.powder ? { act: 'add', id: 'powder' } : { act: 'shave' };
    if (left.length) return { act: 'add', id: left[0] };
    for (const k of ['cilantro', 'mochi', 'milk']) if (it[k] && !b[k]) return { act: 'add', id: k };
    return { act: 'roll', i: g.active };
  }
  return g.powder < g.cfg.powderCap && !g.reload ? { act: 'shave', idle: true } : null;
}
export function perform(g, s, shaveDist = 400) {
  if (!s) return;
  if (s.act === 'shave') g.shave(shaveDist);
  else if (s.act === 'add') g.add(s.id);
  else if (s.act === 'roll') g.roll(s.i);
  else if (s.act === 'trash') g.trash(s.i);
  else if (s.act === 'fry') g.fryStart();
  else if (s.act === 'lift') g.fryLift(s.i);
  else if (s.act === 'pour') g.pour(s.d);
  else if (s.act === 'deliver') g.deliver(s.src, s.i);
  else if (s.act === 'serve') g.serve(s.i);
  else if (s.act === 'shoo') g.shoo();
}
