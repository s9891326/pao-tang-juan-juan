// 遊戲核心：只有規則，不碰畫面。時間單位是秒。
import { SCOOPS, PRICE, CUSTOMERS, DRINKS, FILL } from './data.js';

export const rng = (seed) => () => {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const emptyBoard = () => ({ skin: false, powder: 0, scoops: [], cilantro: false, mochi: false, milk: false, rolled: false });
export const recipeKey = (r) => [r.powder, [...r.scoops].sort().join('+'), +!!r.cilantro, +!!r.mochi, +!!r.milk].join('|');

/** 第 n 位客人與他的餐點。只由種子和編號決定，所以對戰時每個人拿到同一串。 */
export function makeOrder(seed, n, { menu, level = 0, starRate = 0.1, thiefRate = 0.08, manyRate = null }) {
  const r = rng((seed ^ Math.imul(n + 1, 0x9E3779B1)) | 0);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const flavours = SCOOPS.filter((s) => menu.has(s));
  const count = 1 + (r() < 0.35 + level * 0.04 ? 1 : 0) + (r() < level * 0.035 ? 1 : 0);
  const roll = { type: 'roll', powder: r() < 0.25 ? 2 : 1, scoops: Array.from({ length: count }, () => pick(flavours)), cilantro: r() < 0.55, mochi: false, milk: false };
  if (menu.has('mochi') && r() < 0.35) roll.mochi = true;
  if (menu.has('milk') && r() < 0.35 && !(count === 3 && roll.mochi)) roll.milk = true;
  // 一次買好幾捲一樣的：第 6 天起兩捲，第 12 天起偶爾三捲
  const many = level >= 5 && r() < (manyRate ?? 0.16 + level * 0.012) ? (level >= 11 && r() < 0.3 ? 3 : 2) : 1;
  const items = Array.from({ length: many }, () => ({ ...roll, scoops: [...roll.scoops] }));
  if (menu.has('balls') && r() < 0.42) items.push({ type: 'balls', plum: menu.has('plum') && r() < 0.5 });
  const drinks = [...DRINKS, 'mix'].filter((d) => menu.has(d));
  if (drinks.length && r() < 0.5) items.push({ type: pick(drinks), ice: menu.has('ice') && r() < 0.55 });
  let who = pick(CUSTOMERS);
  const x = r();
  if (menu.has('star') && x < starRate) who = 'star';
  else if (menu.has('thief') && x > 1 - thiefRate) who = 'thief';
  return { n, who, items: items.map((i) => ({ ...i, done: false })) };
}

export const priceOf = (it, bonus = 0) => it.type === 'roll'
  ? PRICE.base + bonus + it.powder * PRICE.powder + it.scoops.length * PRICE.scoop + (it.cilantro ? PRICE.cilantro : 0) + (it.mochi ? PRICE.mochi : 0) + (it.milk ? PRICE.milk : 0)
  : PRICE[it.type] + (it.plum ? PRICE.plum : 0);

export const CAT_TIME = 6;
const emptyCup = () => ({ tea: 0, melon: 0, ice: false, lid: false });
/** 杯子裡現在算哪一種飲料；還沒裝好就是 null */
export function drinkKind(c) {
  const sum = c.tea + c.melon;
  if (sum < FILL.min) return null;
  const m = c.melon / sum;
  return m < 0.12 ? 'tea' : m > 0.88 ? 'melon' : m >= 0.3 && m <= 0.7 ? 'mix' : 'bad';
}

/** 做得多像客人點的：1 是全對，每錯一樣少兩成，最低 0.2 */
export function rollQuality(it, b) {
  let miss = Math.abs(it.powder - b.powder);
  let extra = 0, lack = 0;
  for (const s of SCOOPS) { const d = b.scoops.filter((x) => x === s).length - it.scoops.filter((x) => x === s).length; if (d > 0) extra += d; else lack -= d; }
  miss += Math.max(extra, lack);
  for (const k of ['cilantro', 'mochi', 'milk']) if (!!it[k] !== !!b[k]) miss++;
  return Math.max(0.2, 1 - miss * 0.2);
}

export class Game {
  /** mode: day | endless | race（先做完 target 份）| timed（dur 秒內賺最多） */
  constructor({ mode = 'day', seed = 1, menu, cfg, dur = 90, gap = 8, patience = 40, level = 0, target = 0, starRate = 0.1, thiefRate = 0.08, manyRate = null, rushes = 1, challenge = null, emit = () => {} }) {
    Object.assign(this, { mode, seed, menu, cfg, dur, gap, basePatience: patience, level, target, starRate, thiefRate, manyRate, challenge, emit });
    this.shooed = 0; this.caughtN = 0; this.fastN = 0; this.won = false;
    this.pk = mode === 'race' || mode === 'timed';
    this.rand = rng(seed ^ 0x5bd1e995);
    this.t = 0; this.over = false; this.closing = false;
    this.seats = Array(cfg.seats).fill(null);
    this.queue = []; this.seatIn = 0; this.rushLeft = 0; this.rushEvery = mode === 'endless' ? 60 : rushes > 1 ? dur * 0.8 / rushes : 1e9;
    this.rushAt = mode === 'endless' ? 45 : rushes > 1 ? dur * 0.12 : dur * 0.38;
    this.nextN = 0; this.spawnIn = this.pk ? 0 : 0.6;
    this.powder = this.pk ? 3 : 0; this.acc = 0; this.block = 1; this.reload = 0;
    this.boards = Array.from({ length: cfg.boards }, emptyBoard); this.active = 0;
    this.fry = Array(cfg.fry).fill(null); this.shelf = [];
    this.cups = [null, null]; this.flow = [null, null]; this.lastCup = 0;   // 兩個龍頭各一個杯位；flow 是正在裝時的停水高度
    this.cat = null; this.catIn = (14 + this.rand() * 12) * cfg.catGap;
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
    this.flow.forEach((stop, i) => {
      if (stop == null) return;
      const c = this.cups[i];
      c[DRINKS[i]] += dt / this.cfg.pour;
      if (c.tea + c.melon >= stop) { this.flow[i] = null; this.emit('poured', { i }); }
    });
    this.seats.forEach((c, i) => c && this.tickCustomer(c, i, dt));
    if (this.over) return;
    if (this.challenge) {
      if (this.challenge.breaks?.(this)) return this.end();
      if (this.challenge.count(this) >= this.challenge.need) { this.won = true; return this.end(); }
      if (this.t >= this.dur) return this.end();
    }
    this.spawn(dt);
    this.tickCat(dt);
    if (this.mode === 'timed' && this.t >= this.dur) return this.end();
    if (this.mode === 'day' && this.t >= this.dur) {
      if (!this.closing) { this.closing = true; this.queue = []; this.emit('closing'); }
      if (this.seats.every((c) => !c)) this.end();
    }
  }
  fryState(f) { return f.t < this.cfg.fryTime ? 'raw' : f.t < this.cfg.fryTime + this.cfg.burn ? 'done' : 'burnt'; }
  // 前幾天開店和人潮都緩一點，天數愈後面愈急
  get openGap() { return this.mode === 'day' ? Math.max(1.6, this.gap - 3.5) : 1.6; }
  get rushGap() { return this.mode === 'day' ? Math.max(0.35, 0.7 - this.level * 0.035) : 0.35; }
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
    // 人潮：第二天起每天一波，無限模式每分鐘一波
    if (!this.pk && (this.level > 0 || this.mode === 'endless')) {
      if (this.rushLeft > 0) this.rushLeft -= dt;
      else if (!this.closing && this.t >= this.rushAt) { this.rushLeft = 14; this.rushAt += this.rushEvery; this.spawnIn = 0; this.emit('rush'); }
    }
    this.spawnIn -= dt; this.seatIn -= dt;
    const free = this.seats.indexOf(null);
    if (!this.pk && !this.queue.length && this.seats.every((c) => !c)) this.spawnIn = Math.min(this.spawnIn, 0.8);
    const more = !this.closing && !(this.mode === 'race' && this.nextN >= this.target);
    if (more && this.spawnIn <= 0 && (this.pk ? free >= 0 && !this.queue.length : this.queue.length < this.cfg.queue)) {
      this.queue.push(makeOrder(this.seed, this.nextN++, { menu: this.menu, level: this.level + this.ramp * 8, starRate: this.starRate, thiefRate: this.thiefRate, manyRate: this.manyRate }));
      this.spawnIn = this.pk ? 0.25 : this.nextN < 3 ? this.openGap : this.gap * this.cfg.flow * (this.rushLeft > 0 ? this.rushGap : 1) * (1 - this.ramp * 0.45) * (0.75 + this.rand() * 0.5);
    }
    if (free < 0 || !this.queue.length || this.seatIn > 0) return;
    const o = this.queue.shift();
    const max = this.basePatience * this.cfg.patience * (1 - this.ramp * 0.42) * (o.who === 'star' ? 0.68 : 1);
    this.seats[free] = { ...o, state: 'in', age: 0, patience: max, max };
    this.seatIn = 0.3;
    this.emit('arrive', { i: free, c: this.seats[free] });
  }

  /** 橘貓跳上砧板霸位：那塊砧板不能用，連點 3 下才走；太慢就吃掉上面的東西 */
  tickCat(dt) {
    if (this.pk || !this.menu.has('cat')) return;
    if (!this.cat) {
      if (this.closing || (this.catIn -= dt) > 0) return;
      const busy = this.boards.findIndex((b) => b.skin);
      this.cat = { t: 0, hp: 3, b: busy < 0 ? 0 : busy }; this.emit('cat', { b: this.cat.b }); return;
    }
    if ((this.cat.t += dt) < CAT_TIME) return;
    const { b } = this.cat; let took = null;
    if (this.boards[b].skin) { this.boards[b] = emptyBoard(); took = 'roll'; } else if (this.powder) { this.powder = Math.max(0, this.powder - 3); took = 'powder'; }
    this.catGone(); this.fixActive(); this.emit('stolen', { took, b });
  }
  catGone() { this.cat = null; this.catIn = (16 + this.rand() * 14) * this.cfg.catGap; }
  shoo() {
    if (this.over || !this.cat) return false;
    const { b } = this.cat;
    if (--this.cat.hp > 0) { this.emit('poke', { b }); return true; }
    this.catGone(); this.shooed++; this.earn(this.cfg.catPay); this.emit('shoo', { b, pay: this.cfg.catPay }); return true;
  }
  blocked(b) { return this.cat?.b === b && !this.no('貓咪霸佔砧板，先點牠趕走'); }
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
  /** 換成在第 i 塊砧板上加料 */
  select(i) {
    const b = this.boards[i];
    if (this.over || !b?.skin || b.rolled || i === this.active || this.blocked(i)) return false;
    this.active = i; this.emit('select', { b: i }); return true;
  }
  /** 把料放上第 i 塊砧板 */
  add(id, at = null) {
    if (this.over || !this.menu.has(id)) return false;
    if (id === 'skin') {
      const i = at ?? this.boards.findIndex((b, k) => !b.skin && this.cat?.b !== k);
      if (i < 0) return this.no('砧板滿了');
      if (this.blocked(i)) return false;
      if (this.boards[i].skin) return this.no('這塊砧板有東西了');
      this.boards[i].skin = true; this.active = i; this.emit('add', { id, b: i }); return true;
    }
    if (this.blocked(at ?? this.active)) return false;
    const b = this.boards[at ?? this.active];
    if (!b.skin || b.rolled) return this.no('先鋪一張餅皮');
    if (id === 'powder') {
      if (b.powder >= 2) return this.no('粉夠多了');
      if (!this.powder) return this.no('沒有花生粉了，快刨');
      this.powder--; b.powder++;
    } else if (SCOOPS.includes(id)) {
      if (b.scoops.length >= 3) return this.no('最多三球');
      b.scoops.push(id);
    } else { if (b[id]) return this.no('已經加過了'); b[id] = true; }
    if (at != null) this.active = at;
    this.emit('add', { id, b: this.active });
    return true;
  }
  no(msg) { this.emit('no', { msg }); return false; }
  roll(i) {
    const b = this.boards[i];
    if (this.over || !b?.skin || b.rolled || this.blocked(i)) return false;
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
    if (s === 'done') { if (this.shelf.length >= 4) return this.no('架子滿了'); this.shelf.push({ plum: false }); }
    this.fry[i] = null; this.emit('lift', { i, burnt: s === 'burnt' }); return true;
  }
  /** 沒指定就撒在第一份還沒撒的 */
  addPlum(k = Math.max(0, this.shelf.findIndex((b) => !b.plum))) {
    const b = this.shelf[k];
    if (this.over || !this.menu.has('plum')) return false;
    if (!b) return this.no('架上沒有地瓜球');
    if (b.plum) return this.no('已經撒過了');
    b.plum = true; this.emit('add', { id: 'plum' }); return true;
  }

  // ---- 飲料機 ----
  placeCup(i) {
    if (this.over || !this.menu.has(DRINKS[i])) return false;
    if (this.cups[i]) return this.no('這裡有杯子了');
    this.cups[i] = emptyCup(); this.lastCup = i; this.emit('cup', { i }); return true;
  }
  moveCup(i, to) {
    if (this.over || !this.cups[i] || i === to || !this.menu.has(DRINKS[to])) return false;
    if (this.cups[to]) return this.no('那邊有杯子了');
    this.flow[i] = null; this.cups[to] = this.cups[i]; this.cups[i] = null; this.lastCup = to; this.emit('cup', { i: to }); return true;
  }
  dumpCup(i) { if (this.over || !this.cups[i]) return false; this.cups[i] = null; this.flow[i] = null; this.emit('trash', {}); return true; }
  /** 點龍頭：沒杯子會自動放。有「各半」以後一下是半杯，之前一下就裝滿 */
  tap(i) {
    if (this.over || !this.menu.has(DRINKS[i]) || this.flow[i] != null) return false;
    const halves = this.menu.has('mix'), other = this.cups[1 - i];
    if (!this.cups[i]) {
      const half = halves && other && !other.lid && this.flow[1 - i] == null && other.tea + other.melon > 0 && !drinkKind(other);
      if (half) this.moveCup(1 - i, i); else this.placeCup(i);
    }
    const c = this.cups[i], sum = c.tea + c.melon;
    if (c.lid) return this.no('這杯已經蓋上了');
    if (drinkKind(c)) return this.no('這杯裝滿了');
    this.lastCup = i; this.flow[i] = halves && sum < FILL.line / 2 - 0.05 ? FILL.line / 2 : FILL.line;
    this.emit('pour', { i }); return true;
  }
  /** 沒指定杯子時，先選剛剛碰過的那杯 */
  topCup(id, i = [this.lastCup, 1 - this.lastCup].find((k) => { const c = this.cups[k]; return c && !c.lid && (id === 'ice' ? !c.ice : drinkKind(c)); }) ?? (this.cups[this.lastCup] ? this.lastCup : 1 - this.lastCup)) {
    const c = this.cups[i];
    if (this.over || !this.menu.has(id)) return false;
    if (!c) return this.no('先放一個杯子');
    if (c.lid) return this.no('已經蓋上了');
    if (id === 'ice') { if (c.ice) return this.no('已經加冰了'); c.ice = true; } else {
      if (!drinkKind(c)) return this.no('還沒裝滿');
      this.flow[i] = null; c.lid = true;
    }
    this.emit('add', { id }); return true;
  }

  // ---- 出餐 ----
  /** src: {type:'roll', b} | {type:'balls', k} | {type:'cup', i} */
  has(src) { return src.type === 'roll' ? !!this.boards[src.b]?.rolled : src.type === 'balls' ? !!this.shelf[src.k] : !!this.cups[src.i]; }
  match(src, c) {
    if (c?.state !== 'wait' || !this.has(src)) return null;
    const fits = src.type === 'roll' ? (it) => it.type === 'roll' && recipeKey(it) === recipeKey(this.boards[src.b])
      : src.type === 'balls' ? (it) => it.type === 'balls' && !!it.plum === this.shelf[src.k].plum
        : (it) => { const u = this.cups[src.i]; return drinkKind(u) === it.type && !!it.ice === u.ice && (u.lid || !this.menu.has('lid')); };
    return c.items.find((it) => !it.done && fits(it)) || null;
  }
  /** 東西不完全對時，找客人還沒拿到的同類餐點裡最像的一份 */
  closest(src, c) {
    if (c?.state !== 'wait' || !this.has(src)) return null;
    const isDrink = (it) => it.type !== 'roll' && it.type !== 'balls', u = this.cups[src.i];
    const score = src.type === 'roll' ? (it) => rollQuality(it, this.boards[src.b]) : src.type === 'balls' ? () => 0.5
      : (it) => Math.max(0.2, (drinkKind(u) === it.type ? 1 : 0.4) - (!!it.ice !== u.ice ? 0.2 : 0) - (this.menu.has('lid') && !u.lid ? 0.2 : 0));
    return c.items.filter((it) => !it.done && (src.type === 'cup' ? isDrink(it) : it.type === src.type)).map((it) => ({ it, q: score(it) })).sort((a, b) => b.q - a.q)[0] || null;
  }
  /** seat 省略時，自動送給最急的那位符合的客人 */
  deliver(src, seat = null) {
    if (this.over || !this.has(src) || (src.type === 'roll' && this.blocked(src.b))) return false;
    if (seat == null) {
      const c = this.seats.filter((x) => this.match(src, x)).sort((a, b) => a.patience / a.max - b.patience / b.max)[0];
      if (!c) return this.no('沒有人點這個');
      seat = this.seats.indexOf(c);
    }
    const c = this.seats[seat];
    if (c?.state !== 'wait') return false;
    if (src.type === 'cup') {
      const u = this.cups[src.i];
      if (!drinkKind(u)) return this.no('還沒裝滿');
      if (this.mode === 'race' && this.menu.has('lid') && !u.lid) return this.no('還沒蓋杯蓋');
      this.flow[src.i] = null;
    }
    let it = this.match(src, c), q = 1;
    if (!it) {
      const near = this.closest(src, c);
      if (!near) return this.no('他沒有點這個');
      // 搶單賽比誰先做完，所以一定要做對；其他模式做錯也收，只是錢比較少
      if (this.mode !== 'race') ({ it, q } = near);
    }
    if (!it) { this.wrong++; this.combo = 0; c.patience = Math.max(0.1, c.patience - c.max * 0.15); this.emit('wrong', { i: seat, c }); return false; }
    if (src.type === 'roll') { this.boards[src.b] = emptyBoard(); this.fixActive(); } else if (src.type === 'balls') this.shelf.splice(src.k, 1); else this.cups[src.i] = null;
    it.done = true; it.q = q;
    if (q < 1) { this.wrong++; this.combo = 0; }
    this.emit('deliver', { i: seat, c, it, q });
    if (c.items.every((x) => x.done)) this.complete(c, seat); else if (q === 1) c.patience = Math.min(c.max, c.patience + c.max * 0.15);
    return true;
  }
  complete(c, i) {
    const ratio = c.patience / c.max;
    const secs = c.age;
    const good = c.items.reduce((s, it) => s + (it.q ?? 1), 0) / c.items.length, clean = good === 1;
    c.meh = !clean;
    if (clean) this.combo++; else this.combo = 0;
    this.bestCombo = Math.max(this.bestCombo, this.combo); this.served++;
    let pay = c.items.reduce((s, it) => s + Math.round(priceOf(it, this.cfg.price) * (it.q ?? 1)), 0);
    let tip = !clean ? 0 : Math.round(pay * 0.3 * ratio * this.cfg.tip) + Math.min(this.combo - 1, 10) * this.cfg.combo;
    const fast = clean && ratio >= this.cfg.fastAt;   // 手腳快的獎勵
    if (fast) { tip += this.cfg.fastPay; this.fastN++; }
    if (c.who === 'star') { pay *= 2; tip *= 2; }
    c.age = 0;
    if (c.who === 'thief' && !this.pk) { c.state = 'flee'; c.owed = pay * 2; this.emit('flee', { i, c, secs }); }
    else { c.state = 'happy'; this.earn(pay, tip); this.emit('complete', { i, c, pay, tip, secs, fast, clean }); }
    // 無限模式太離譜會扣一顆心，不然亂丟就能一直撐下去
    if (this.mode === 'endless' && good < 0.6) { this.emit('upset', { i }); if (--this.hearts <= 0) this.end(); }
    if (this.mode === 'race' && this.served >= this.target) this.end();
  }
  earn(pay, tip = 0) { this.revenue += pay + tip; this.tips += tip; }
  catchThief(i) {
    const c = this.seats[i];
    if (c?.state !== 'flee') return false;
    c.state = 'mad'; c.age = 0; this.caughtN++; this.earn(c.owed); this.emit('caught', { i, c, pay: c.owed }); return true;
  }
}

const cupGoal = (it) => ({ tea: it.type === 'tea' ? FILL.line : it.type === 'mix' ? FILL.line / 2 : 0, melon: it.type === 'melon' ? FILL.line : it.type === 'mix' ? FILL.line / 2 : 0 });
/** 飲料的下一步；cups 裡的每杯各自對應一份還沒做的飲料 */
function suggestDrink(g, needs) {
  const left = [...needs], free = (i) => !g.cups[i] && g.menu.has(DRINKS[i]);
  for (let i = 0; i < 2; i++) {
    const c = g.cups[i];
    if (!c) continue;
    const k = c.lid ? -1 : left.findIndex((it) => { const t = cupGoal(it); return (!c.ice || it.ice) && c.tea <= t.tea + 0.12 && c.melon <= t.melon + 0.12; });
    if (k < 0) { if (needs.length) return { act: 'dump', i }; continue; }
    const it = left.splice(k, 1)[0], t = cupGoal(it);
    if (it.ice && !c.ice) return { act: 'top', id: 'ice', i };
    if (drinkKind(c) === it.type) return { act: 'top', id: 'lid', i };
    const tap = c.tea < t.tea - 0.1 ? 0 : 1;
    if (g.flow[i] == null && (tap === i || free(tap))) return { act: 'pour', i: tap };
  }
  for (const it of left) {
    const i = it.type === 'melon' ? 1 : 0;
    if (free(i)) return g.cups[1 - i] ? { act: 'cup', i } : { act: 'pour', i };
  }
  return null;
}

/** 下一步該做什麼。新手教學和測試用的機器人共用。 */
export function suggest(g) {
  if (g.cat) return { act: 'shoo' };
  const flee = g.seats.findIndex((c) => c?.state === 'flee');
  if (flee >= 0) return { act: 'catch', i: flee };
  const pouring = g.flow.findIndex((f) => f != null);
  if (pouring >= 0) return { act: 'pouring', i: pouring };
  for (let i = 0; i < g.fry.length; i++) if (g.fry[i] && g.fryState(g.fry[i]) !== 'raw' && (g.shelf.length < 4 || g.fryState(g.fry[i]) === 'burnt')) return { act: 'lift', i };
  const wait = g.seats.filter((c) => c?.state === 'wait').sort((a, b) => a.patience - b.patience);
  const ready = [...g.boards.map((_, b) => ({ type: 'roll', b })), ...g.shelf.map((_, k) => ({ type: 'balls', k })), { type: 'cup', i: 0 }, { type: 'cup', i: 1 }];
  for (const c of wait) for (const src of ready) if (g.match(src, c)) return { act: 'deliver', src, i: g.seats.indexOf(c) };
  const need = (f) => wait.flatMap((c) => c.items.filter((x) => !x.done && f(x)));
  const balls = need((x) => x.type === 'balls');
  if (balls.some((x) => x.plum)) { const k = g.shelf.findIndex((b) => !b.plum); if (k >= 0) return { act: 'plum', k }; }
  if (balls.length > g.shelf.length + g.fry.filter(Boolean).length && g.fry.includes(null)) return { act: 'fry' };
  const drink = suggestDrink(g, need((x) => x.type !== 'roll' && x.type !== 'balls'));
  if (drink) return drink;
  const made = g.boards.filter((b) => b.rolled).map(recipeKey);
  for (const c of wait) for (const it of c.items) {
    if (it.done || it.type !== 'roll') continue;
    const m = made.indexOf(recipeKey(it));
    if (m >= 0) { made.splice(m, 1); continue; }
    const b = g.boards[g.active];
    if (!b.skin || b.rolled) {
      const i = g.boards.findIndex((x) => !x.skin);
      if (i >= 0) return { act: 'add', id: 'skin', i };
      return { act: 'trash', i: g.boards.findIndex((x) => x.rolled) };
    }
    const left = [...it.scoops], i = g.active;
    const extra = b.scoops.some((s) => { const k = left.indexOf(s); if (k < 0) return true; left.splice(k, 1); return false; });
    if (extra || b.powder > it.powder || ['cilantro', 'mochi', 'milk'].some((k) => b[k] && !it[k])) return { act: 'trash', i };
    if (b.powder < it.powder) return g.powder ? { act: 'add', id: 'powder', i } : { act: 'shave' };
    if (left.length) return { act: 'add', id: left[0], i };
    for (const k of ['cilantro', 'mochi', 'milk']) if (it[k] && !b[k]) return { act: 'add', id: k, i };
    return { act: 'roll', i };
  }
  return g.powder < g.cfg.powderCap && !g.reload ? { act: 'shave', idle: true } : null;
}
export function perform(g, s, shaveDist = 400) {
  if (!s) return;
  ({
    shave: () => g.shave(shaveDist), add: () => g.add(s.id, s.i), roll: () => g.roll(s.i), trash: () => g.trash(s.i),
    fry: () => g.fryStart(), lift: () => g.fryLift(s.i), plum: () => g.addPlum(s.k),
    cup: () => g.placeCup(s.i), dump: () => g.dumpCup(s.i), top: () => g.topCup(s.id, s.i), pour: () => g.tap(s.i),
    deliver: () => g.deliver(s.src, s.i), catch: () => g.catchThief(s.i), shoo: () => g.shoo(),
  })[s.act]?.();
}
