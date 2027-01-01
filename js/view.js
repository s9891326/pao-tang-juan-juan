// 遊戲畫面與操作。舞台有橫式 1280×720 和直式 720×1280 兩種排法，整個縮放到視窗大小。
import { ING, SCOOPS, CUST_NAME } from './data.js';
import { CAT_TIME, suggest } from './game.js';
import { sfx } from './audio.js';

const A = 'assets/';
export const img = (p, cls = '') => `<img src="${A}${p}.svg" class="${cls}" alt="" draggable="false">`;
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const face = (id) => `<i class="face" style="background-image:url(${A}cust/${/^[a-z]+$/.test(id) ? id : 'granny'}-ok.svg)"></i>`;
const BINS = ['skin', 'taro', 'peanut', 'pineapple', 'strawberry', 'sesame', 'cilantro', 'mochi', 'milk'];
// 第二章才有的料，還沒解鎖就不佔位子
const LATE = ['strawberry', 'sesame'];
const TAPS = ['tea', 'melon'];
// 拿起來的東西：圖、寬度、可以放的地方。點一下會自動放，也可以拖到指定的位置
const CARRY = {
  skin: { pic: 'station/skin', w: 170, to: '.board' }, powder: { pic: 'station/spoon', w: 110, to: '.board' },
  taro: { pic: 'station/scoop-taro', w: 74, to: '.board' }, peanut: { pic: 'station/scoop-peanut', w: 74, to: '.board' }, pineapple: { pic: 'station/scoop-pineapple', w: 74, to: '.board' }, strawberry: { pic: 'station/scoop-strawberry', w: 74, to: '.board' }, sesame: { pic: 'station/scoop-sesame', w: 74, to: '.board' },
  cilantro: { pic: 'ing/cilantro', w: 84, to: '.board' }, mochi: { pic: 'ing/mochi', w: 80, to: '.board' }, milk: { pic: 'station/milkcan', w: 90, to: '.board' },
  rawballs: { pic: 'station/balls-raw', w: 90, to: '.pot' }, plum: { pic: 'station/shaker', w: 84, to: '.sball' },
  cup: { pic: 'station/cup-empty', w: 62, to: '.cupslot' }, ice: { pic: 'ing/ice', w: 66, to: '.cupslot' }, lid: { pic: 'ing/lid', w: 66, to: '.cupslot' },
};
const HINT = {
  skin: '點一下餅皮，鋪上砧板', powder: '點盤子，撒上花生粉', shave: '按住花生糖磚，左右來回刨出花生粉', roll: '料齊了！點餅皮，把它捲起來',
  deliver: '做好了！拖給客人', cilantro: '這位要加香菜', milk: '這位要加煉乳', mochi: '這位要加麻糬', shoo: '貓咪霸佔砧板！連點牠 3 下趕走', trash: '加錯料了，按砧板角落的垃圾桶重做',
  fry: '客人要地瓜球，點「生的」下鍋', lift: '炸好了，點一下撈起來', plum: '這份要梅粉，點梅粉罐', catch: '他沒付錢就想跑！快點他',
  cup: '再放一個杯子', pour: '點一下龍頭裝飲料', pouring: '裝滿會自己停，先去忙別的', ice: '這杯要加冰，點冰塊', lid: '點杯蓋，蓋起來', dump: '這杯不對，按 × 倒掉重裝',
};
const scoopPos = { 1: [[77, 22]], 2: [[46, 22], [108, 22]], 3: [[24, 24], [77, 18], [130, 24]] };

function boardHTML(b, i) {
  let h = img('station/board', 'bd');
  if (b.rolled) h += img('station/roll', 'rolled');
  else if (b.skin) {
    h += `<div class="wrap">${img('station/skin')}${b.powder ? img(`station/lay-powder${b.powder}`) : ''}${b.milk ? img('station/lay-milk') : ''}${b.mochi ? img('station/lay-mochi') : ''}`;
    (scoopPos[b.scoops.length] || []).forEach(([x, y], k) => { h += `<img src="${A}station/scoop-${b.scoops[k]}.svg" class="sc" style="left:${x}px;top:${y}px" alt="">`; });
    h += `${b.cilantro ? img('station/lay-cilantro') : ''}</div>`;
  } else h += '<span class="ph">鋪餅皮</span>';
  if (b.skin) h += `<button class="bin-x" data-act="trash" data-i="${i}" aria-label="丟掉重做">${img('ui/trash')}</button>`;
  return h;
}
function cupHTML(c, i) {
  if (!c) return '<span class="ph">放杯子</span>';
  return `<div class="cupbox"><div class="liq"><i class="tea"></i><i class="melon"></i></div>${c.ice ? img('station/cup-ice') : ''}${img('station/cup-empty')}${c.lid ? img('station/cup-lid') : ''}</div><button class="cup-x" data-act="dump" data-i="${i}" aria-label="倒掉">×</button>`;
}
function bubbleHTML(c) {
  const rolls = c.items.filter((x) => x.type === 'roll'), left = rolls.filter((x) => !x.done).length, r = rolls[0] || { scoops: [] };
  const ic = (id, n = 1) => `<span class="oi">${img(`ing/${id}`)}${n > 1 ? `<b>×${n}</b>` : ''}</span>`;
  const main = [ic('powder', r.powder)];
  for (const s of SCOOPS) { const n = r.scoops.filter((x) => x === s).length; if (n) main.push(ic(s, n)); }
  main.push(ic(r.cilantro ? 'cilantro' : 'nocilantro'));
  if (r.mochi) main.push(ic('mochi'));
  if (r.milk) main.push(ic('milk'));
  const side = c.items.filter((x) => x.type !== 'roll').map((x) => `<span class="oi side ${x.done ? 'done' : ''}">${img(`ing/${x.type}`)}${x.ice ? img('ing/ice', 'plus') : ''}${x.plum ? img('ing/plum', 'plus') : ''}</span>`).join('');
  return `${rolls.length > 1 && left ? `<div class="many">${img('station/roll')}<b>×${left}</b></div>` : ''}<div class="rec ${left ? '' : 'done'}">${main.join('')}</div>${side ? `<div class="sides">${side}</div>` : ''}`;
}

// 會臨時出現的圖先載好，第一次用到才不會閃一下空白
const PRELOAD = ['cup-empty', 'cup-ice', 'cup-lid', 'skin', 'roll', 'lay-powder1', 'lay-powder2', 'lay-cilantro', 'lay-mochi', 'lay-milk', 'scoop-taro', 'scoop-peanut', 'scoop-pineapple', 'scoop-strawberry', 'scoop-sesame', 'balls-raw', 'balls-done', 'balls-burnt', 'balls-bag', 'balls-plum'];
const kept = [];
const preload = () => { if (!kept.length) for (const n of PRELOAD) kept.push(Object.assign(new Image(), { src: `${A}station/${n}.svg` })); };

export class View {
  constructor({ root, game, title, tutorial = false, twist = '', onPause }) {
    Object.assign(this, { root, g: game, tutorial, onPause });
    this.cache = new Map(); this.pointers = new Map(); this.ac = new AbortController();
    preload();
    const g = game;
    const src = (id, pic, name, on = true) => `<button class="src ${id}" data-act="src" data-id="${id}" ${on ? '' : 'disabled'}>${on ? img(pic) : img('ui/lock', 'lk')}<span>${on ? name : '未解鎖'}</span></button>`;
    root.className = `${g.pk ? 'pk' : ''} ${twist ? `tw-${twist}` : ''}`;
    const bins = BINS.filter((id) => g.menu.has(id) || !LATE.includes(id));
    root.innerHTML = `
      <div class="bg"></div>${twist ? '<div class="sky"></div>' : ''}
      <div class="hud"><button class="hbtn" data-act="pause" aria-label="暫停">${img(g.pk ? 'ui/home' : 'ui/pause')}</button><div class="htitle">${title}</div><div class="hinfo"></div></div>
      <div class="seats">${g.seats.map((_, i) => `<div class="seat" data-act="seat" data-i="${i}"><div class="who"></div><div class="bubble"></div><div class="pat"><i></i></div><div class="fx"></div></div>`).join('')}</div>
      <div class="cat ${g.boards.length > 2 ? 'small' : ''}" data-act="shoo"><div class="cattag"><b>點我 <em>3</em> 下！</b><div class="cattime"><i></i></div></div><div class="catpic">${img('scene/cat')}</div></div>
      <div class="zone prep"><div class="boards n${g.boards.length}">${g.boards.map((_, i) => `<div class="board" data-act="board" data-i="${i}"></div>`).join('')}</div>
        <div class="bins ${bins.length > 7 ? `wide n${bins.length}` : ''}">${bins.map((id) => `<button class="ibin ${id}" data-act="src" data-id="${id}" ${g.menu.has(id) ? '' : 'disabled'}>${g.menu.has(id) ? img(`ing/${id}`) : img('ui/lock', 'lk')}<span>${g.menu.has(id) ? ING[id].name : '未解鎖'}</span></button>`).join('')}</div>
        <div class="storm"></div></div>
      <div class="zone block" data-act="shave"><div class="blk">${img('station/block')}</div>${img('station/planer', 'planer')}<div class="tray" data-act="src" data-id="powder">${img('station/tray')}${img('station/powder', 'heap')}<b class="cnt"></b></div><div class="lab">左右刨</div></div>
      <div class="zone fry ${g.menu.has('balls') ? '' : 'off'}">
        <div class="pot" data-act="pot">${img('station/pot')}<div class="slots s${g.fry.length}">${g.fry.map((_, i) => `<div class="slot" data-act="fried" data-i="${i}"></div>`).join('')}</div></div>
        <div class="srcs">${src('rawballs', 'ing/rawballs', '生的')}${src('plum', 'ing/plum', '梅粉', g.menu.has('plum'))}</div><div class="shelf"></div>${g.menu.has('balls') ? '' : `<div class="cover">${img('ui/lock')}油鍋未解鎖</div>`}</div>
      <div class="zone drk ${g.menu.has('tea') ? '' : 'off'}">${img('station/drink-machine', 'mach')}
        ${TAPS.map((d, i) => `<button class="tap ${d}" data-act="tap" data-i="${i}" aria-label="裝${ING[d].name}" ${g.menu.has(d) ? '' : 'disabled'}><span>${g.menu.has(d) ? '點我' : ''}</span></button><div class="cupslot ${d} ${g.menu.has(d) ? '' : 'none'}" data-act="cupslot" data-i="${i}"></div>`).join('')}
        <div class="srcs three">${src('cup', 'station/cupstack', '杯子')}${src('ice', 'station/icebucket', '冰塊', g.menu.has('ice'))}${src('lid', 'station/lids', '杯蓋', g.menu.has('lid'))}</div>
        ${g.menu.has('tea') ? '' : `<div class="cover">${img('ui/lock')}飲料未解鎖</div>`}</div>
      <div class="hand">${img('ui/hand')}</div>
      <div class="hintbar"></div>`;
    this.$ = (s) => root.querySelector(s);
    this.seatEls = [...root.querySelectorAll('.seat')]; this.boardEls = [...root.querySelectorAll('.board')]; this.slotEls = [...root.querySelectorAll('.slot')]; this.cupEls = [...root.querySelectorAll('.cupslot')];
    const o = { signal: this.ac.signal };
    root.addEventListener('pointerdown', (e) => this.down(e), o);
    addEventListener('pointermove', (e) => this.move(e), o);
    addEventListener('pointerup', (e) => this.up(e), o);
    addEventListener('pointercancel', (e) => this.up(e, true), o);
    addEventListener('resize', () => this.fit(), o);
    this.fit();
  }
  fit() {
    const w = innerWidth, h = innerHeight, tall = h > w;
    this.root.classList.toggle('tall', tall);
    const [sw, sh] = tall ? [720, 1280] : [1280, 720];
    this.scale = Math.min(w / sw, h / sh);
    Object.assign(this.root.style, { width: `${sw}px`, height: `${sh}px`, transform: `translate(${(w - sw * this.scale) / 2}px,${(h - sh * this.scale) / 2}px) scale(${this.scale})` });
  }
  destroy() { this.ac.abort(); this.pointers.forEach((p) => p.ghost?.remove()); this.root.innerHTML = ''; }

  // ---- 操作 ----
  shave(d, x) {
    if (!this.g.shave(d)) return;
    const now = performance.now();
    if (now - (this.lastScrape || 0) > 70) { this.lastScrape = now; sfx('scrape'); this.crumbs(x); }
    this.$('.planer').style.left = `${x * 150}px`;
  }
  crumbs(x) {
    const c = document.createElement('i'); c.className = 'crumb'; c.style.left = `${40 + x * 150 + Math.random() * 60}px`; c.style.setProperty('--dx', `${Math.random() * 40 - 20}px`);
    this.$('.block').append(c); setTimeout(() => c.remove(), 450);
  }
  down(e) {
    const el = e.target.closest('[data-act]');
    if (!el || this.locked) return;
    e.preventDefault();
    const { act, i, id } = el.dataset, g = this.g, n = +i;
    const p = { act, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY };
    if (act === 'pause') return this.onPause();
    if (act === 'leaf') { el.remove(); sfx('add'); return; }
    const cap = () => this.pointers.set(e.pointerId, p);
    if (act === 'shave') cap();
    else if (act === 'trash') g.trash(n);
    else if (act === 'dump') g.dumpCup(n);
    else if (act === 'shoo') g.shoo();
    else if (act === 'seat') { if (g.seats[n]?.state === 'flee') g.catchThief(n); else if (g.seats[n]?.state === 'wait') this.say('把做好的東西拖給客人'); }
    else if (act === 'tap') g.tap(n);
    else if (act === 'src') { p.src = id; this.grab(e, p, { ...CARRY[id], id }); }
    else if (act === 'board') {
      if (g.boards[n].rolled) this.grab(e, p, { pic: 'station/roll', w: 180, to: '.seat', src: { type: 'roll', b: n } });
      else if (!g.boards[n].skin) g.add('skin', n);
      else if (n === g.active) g.roll(n); else g.select(n);   // 點別塊是換過去，點選中的那塊才是捲起來
    } else if (act === 'fried' || act === 'pot') { const k = act === 'fried' && g.fry[n] ? n : g.fry.findIndex((f) => f && g.fryState(f) !== 'raw'); if (k >= 0) g.fryLift(k); else g.no(g.fry.some(Boolean) ? '還沒熟' : '點「生的」下鍋'); }
    else if (act === 'ball' && g.shelf[n]) this.grab(e, p, { pic: `station/balls-${g.shelf[n].plum ? 'plum' : 'bag'}`, w: 72, to: '.seat', src: { type: 'balls', k: n } });
    else if (act === 'cupslot') { const c = g.cups[n]; if (!c) g.placeCup(n); else this.grab(e, p, { html: this.cupEls[n].querySelector('.cupbox').outerHTML, w: 62, to: '.seat,.cupslot', src: { type: 'cup', i: n } }); }
  }
  /** 把東西拿起來：手指移動了才算拖，原地放開算點一下 */
  grab(e, p, c) { p.c = c; this.pointers.set(e.pointerId, p); }
  lift(p) {
    const { c } = p;
    p.ghost = document.createElement('div'); p.ghost.className = 'ghost'; p.ghost.innerHTML = c.html || img(c.pic);
    // 直式版的砧板區放大過，影子也要跟著放大
    p.ghost.style.width = `${c.w * this.scale * (this.root.classList.contains('tall') && c.to === '.board' ? 1.25 : 1)}px`;
    document.body.append(p.ghost); sfx('pick');
    this.root.querySelectorAll(c.to).forEach((x) => x.classList.add('target'));
  }
  place(e, p) {
    p.ghost.style.left = `${e.clientX}px`; p.ghost.style.top = `${e.clientY}px`;
    const t = this.under(e, p.c.to);
    if (t !== p.over) { p.over?.classList.remove('over'); t?.classList.add('over'); p.over = t; }
    return t;
  }
  under(e, sel) { return document.elementFromPoint(e.clientX, e.clientY)?.closest(sel) || null; }
  move(e) {
    const p = this.pointers.get(e.pointerId);
    if (!p || this.locked) return;
    if (p.act === 'shave') {
      const w = Math.abs(e.clientX - p.x) / this.scale + Math.abs(e.clientY - p.y) / this.scale * 0.4;
      p.x = e.clientX; p.y = e.clientY;
      const r = this.$('.block').getBoundingClientRect();
      this.shave(Math.min(w, 260), Math.max(0, Math.min(1, (e.clientX - r.left - r.width * 0.2) / (r.width * 0.6))));
      return;
    }
    if (!p.c) return;
    if (!p.ghost) { if (Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < 12) return; this.lift(p); }
    this.place(e, p);
  }
  drop(pid, p) {
    this.pointers.delete(pid); p.ghost?.remove(); p.over?.classList.remove('over');
    this.root.querySelectorAll('.target').forEach((x) => x.classList.remove('target'));
  }
  up(e, cancel) {
    const p = this.pointers.get(e.pointerId);
    if (!p) return;
    const t = p.ghost && !cancel && !this.locked ? this.under(e, p.c.to) : null, dragged = !!p.ghost;
    this.drop(e.pointerId, p);
    if (!p.c || cancel || this.locked) return;
    if (t) this.apply(p, t);
    else if (dragged) { if (p.c.to === '.board' && this.under(e, '.cat')) this.g.no('貓咪霸佔砧板，先點牠趕走'); } else if (p.src) this.tapped(p.src);
    else this.say('按住，拖給客人');
  }
  /** 點一下食材或工具 */
  tapped(id) {
    const g = this.g;
    if (id === 'rawballs') g.fryStart();
    else if (id === 'plum') g.addPlum();
    else if (id === 'cup') { const i = TAPS.findIndex((d, k) => g.menu.has(d) && !g.cups[k]); if (i < 0) g.no('杯子放滿了'); else g.placeCup(i); }
    else if (id === 'ice' || id === 'lid') g.topCup(id);
    else g.add(id);
  }
  apply({ c }, t) {
    const g = this.g, i = +t.dataset.i;
    if (c.src) return t.classList.contains('cupslot') ? i !== c.src.i && g.moveCup(c.src.i, i) : g.deliver(c.src, i);
    if (c.id === 'rawballs') return g.fryStart();
    if (c.id === 'plum') return g.addPlum(i);
    if (c.id === 'cup') return g.placeCup(i);
    if (c.id === 'ice' || c.id === 'lid') return g.topCup(c.id, i);
    return g.add(c.id, i);
  }

  // ---- 畫面 ----
  set(el, k, html) { if (this.cache.get(k) !== html) { this.cache.set(k, html); el.innerHTML = html; return true; } return false; }
  render(info) {
    const g = this.g;
    this.set(this.$('.hinfo'), 'info', info);
    g.seats.forEach((c, i) => {
      const el = this.seatEls[i];
      el.dataset.s = c ? c.state : 'none';
      if (!c) { this.set(el.querySelector('.who'), `w${i}`, ''); this.set(el.querySelector('.bubble'), `b${i}`, ''); return; }
      const f = c.patience / c.max;
      const mood = c.state === 'mad' || (c.state === 'wait' && f < 0.3) ? 'mad' : c.state === 'happy' && !c.meh ? 'happy' : 'ok';
      this.set(el.querySelector('.who'), `w${i}`, `<div class="in" data-n="${c.n}">${img(`cust/${c.who}-${mood}`)}</div>`);
      this.set(el.querySelector('.bubble'), `b${i}`, c.state === 'flee' ? '<div class="run">想溜！<br>快點他</div>' : bubbleHTML(c));
      const bar = el.querySelector('.pat i'); bar.style.transform = `scaleX(${f})`; bar.dataset.l = f > 0.6 ? 'a' : f > 0.3 ? 'b' : 'c';
    });
    g.boards.forEach((b, i) => { this.set(this.boardEls[i], `bd${i}`, boardHTML(b, i)); const making = b.skin && !b.rolled && g.boards.length > 1; this.boardEls[i].classList.toggle('active', making && i === g.active); this.boardEls[i].classList.toggle('idle', making && i !== g.active); });
    const heap = this.$('.heap'), p = g.powder / g.cfg.powderCap;
    heap.style.transform = `scale(${p ? 0.35 + 0.65 * p : 0})`;
    this.set(this.$('.cnt'), 'cnt', `${g.powder}<small>/${g.cfg.powderCap}</small>`);
    this.$('.tray').classList.toggle('empty', !g.powder);
    this.$('.blk').style.transform = g.reload ? `translateX(${g.reload > 0.6 ? -330 : -330 * g.reload / 0.6}px)` : `scaleY(${0.3 + 0.7 * g.block})`;
    g.fry.forEach((f, i) => {
      const s = f && g.fryState(f), el = this.slotEls[i];
      this.set(el, `f${i}`, f ? `${img(`station/balls-${s}`)}<div class="fb ${s}"><i></i></div>` : '');
      if (f) el.querySelector('i').style.transform = `scaleX(${s === 'raw' ? f.t / g.cfg.fryTime : s === 'done' ? 1 - (f.t - g.cfg.fryTime) / g.cfg.burn : 0})`;
    });
    this.$('.pot').classList.toggle('ready', g.fry.some((f) => f && g.fryState(f) === 'done'));
    this.set(this.$('.shelf'), 'shelf', g.shelf.length ? g.shelf.map((b, k) => `<div class="sball" data-act="ball" data-i="${k}">${img(`station/balls-${b.plum ? 'plum' : 'bag'}`)}</div>`).join('') : '<span>炸好放這</span>');
    g.cups.forEach((c, i) => {
      const el = this.cupEls[i];
      if (!g.menu.has(TAPS[i])) return;
      this.set(el, `c${i}`, cupHTML(c && { ...c, tea: 0, melon: 0 }, i));
      if (c) { const sum = c.tea + c.melon, k = Math.min(1, sum) / (sum || 1); for (const d of TAPS) el.querySelector(`.liq .${d}`).style.height = `${c[d] * k * 100}%`; }
      const tap = this.$(`.tap.${TAPS[i]}`); tap.classList.toggle('on', g.flow[i] != null);
    });
    const cat = this.$('.cat'); cat.classList.toggle('on', !!g.cat);
    if (g.cat) {
      Object.assign(cat.style, this.boardAt(g.cat.b));
      this.set(cat.querySelector('em'), 'cathp', `${g.cat.hp}`);
      cat.querySelector('.cattime i').style.transform = `scaleX(${1 - g.cat.t / CAT_TIME})`;
    }
    if (this.tutorial) this.hint();
  }
  hint() {
    const g = this.g, s = g.over ? null : suggest(g);
    let from = null, to = null, msg = '';
    if (s) {
      const board = `.board[data-i="${s.i}"]`, slot = `.cupslot[data-i="${s.i}"]`, src = s.src;
      msg = HINT[s.id] || (SCOOPS.includes(s.id) ? `點一球${ING[s.id].name}` : HINT[s.act]);
      if (s.act === 'shave' && s.idle) msg = '趁空檔先刨一些花生粉備著';
      [from, to] = {
        shave: ['.planer', '.blk'], add: [s.id === 'powder' ? '.tray' : `.ibin.${s.id}`], roll: [`${board} .wrap`], trash: [`${board} .bin-x`],
        deliver: [src?.type === 'roll' ? `.board[data-i="${src.b}"]` : src?.type === 'balls' ? `.sball[data-i="${src.k}"]` : `.cupslot[data-i="${src?.i}"]`, `.seat[data-i="${s.i}"] .who`],
        fry: ['.src.rawballs'], lift: [`.slot[data-i="${s.i}"]`], plum: ['.src.plum'], shoo: ['.cat'], catch: [`.seat[data-i="${s.i}"]`],
        cup: ['.src.cup'], top: [`.src.${s.id}`], dump: [`${slot} .cup-x`], pour: [`.tap[data-i="${s.i}"]`], pouring: [`.tap[data-i="${s.i}"]`],
      }[s.act];
    }
    this.set(this.$('.hintbar'), 'hint', msg ? `<span>${msg}</span>` : '');
    const a = from && this.$(from), b = (to && this.$(to)) || a, hand = this.$('.hand');
    hand.classList.toggle('on', !!a && !this.pointers.size);
    if (a) {
      const o = this.root.getBoundingClientRect(), at = (el) => { const q = el.getBoundingClientRect(); return [(q.left + q.width / 2 - o.left) / this.scale, (q.top + q.height / 2 - o.top) / this.scale]; };
      const [x0, y0] = at(a), [x1, y1] = at(b);
      for (const [k, v] of Object.entries({ x0, y0, x1, y1 })) hand.style.setProperty(`--${k}`, `${Math.round(v)}px`);
    }
    if (a !== this.hintEl || (a && !a.classList.contains('hint'))) { this.hintEl?.classList.remove('hint'); a?.classList.add('hint'); this.hintEl = a; }
  }
  /** 某塊砧板中心的舞台座標 */
  boardAt(b) {
    const o = this.root.getBoundingClientRect(), q = this.boardEls[b].getBoundingClientRect();
    return { left: `${Math.round((q.left + q.width / 2 - o.left) / this.scale)}px`, top: `${Math.round((q.top + q.height / 2 - o.top) / this.scale)}px` };
  }
  /** 貓離開的動畫；帶著贓物或留下賞金 */
  catRun(b, cls, html) {
    const s = document.createElement('div'); s.className = `catrun ${cls}`; s.innerHTML = `${img('scene/cat')}<b>${html}</b>`;
    Object.assign(s.style, this.boardAt(b)); this.root.append(s); setTimeout(() => s.remove(), 1300);
  }
  float(i, html, cls = '') {
    const s = document.createElement('div'); s.className = `float ${cls}`; s.innerHTML = html;
    this.seatEls[i].querySelector('.fx').append(s); setTimeout(() => s.remove(), 1200);
  }
  say(msg) {
    const old = this.$('.say'); old?.remove();
    const s = document.createElement('div'); s.className = 'say'; s.textContent = msg; this.$('.prep').append(s); setTimeout(() => s.remove(), 900);
  }
  storm(name) {
    const box = this.$('.storm'); if (!box) return;
    box.innerHTML = Array.from({ length: 15 }, () => `<img src="${A}ing/cilantro.svg" data-act="leaf" alt="" draggable="false" style="left:${Math.random() * 84 - 2}%;top:${Math.random() * 74}%;--r:${Math.random() * 360}deg;animation-delay:${Math.random() * 0.3}s">`).join('');
    this.say(`${name} 灑了一把香菜！`); sfx('storm');
    clearTimeout(this.stormT); this.stormT = setTimeout(() => { box.innerHTML = ''; }, 4200);
  }
  /** 把遊戲事件變成聲音和特效 */
  on(ev, d) {
    const map = { shaved: 'shaved', add: 'add', roll: 'roll', no: 'no', fry: 'fry', fried: 'ding', poured: 'ding', pour: 'pour', deliver: 'deliver', arrive: 'bell', complete: 'coin', caught: 'coin', lost: 'mad', wrong: 'mad', cat: 'meow', poke: 'poke', stolen: 'mad', trash: 'no', burnt: 'no', lift: 'add', flee: 'mad', shoo: 'shoo', cup: 'add', select: 'pick', rush: 'rush' };
    if (map[ev]) sfx(map[ev]);
    if (ev === 'no') this.say(d.msg);
    else if (ev === 'deliver' && d.q < 1) { sfx('meh'); this.float(d.i, `做錯了，只給 ${Math.round(d.q * 100)}%`, 'bad low'); }
    else if (ev === 'upset') this.say('做得太離譜，扣一顆心！');
    else if (ev === 'complete') this.float(d.i, d.clean === false ? `+${d.pay}` : `${d.fast ? '<small>神速！</small>' : ''}+${d.pay + d.tip}${this.g.combo > 1 ? `<small>連續 ${this.g.combo} 位</small>` : ''}`);
    else if (ev === 'caught') this.float(d.i, `抓到了 +${d.pay}`);
    else if (ev === 'escaped') this.float(d.i, '跑掉了…', 'bad');
    else if (ev === 'lost') this.float(d.i, '不等了！', 'bad');
    else if (ev === 'wrong') this.float(d.i, '不是這個！', 'bad');
    else if (ev === 'arrive' && (d.c.who === 'star' || d.c.who === 'thief')) this.float(d.i, CUST_NAME[d.c.who], 'name');
    else if (ev === 'cat') this.say('橘貓跳上砧板了！連點牠 3 下');
    else if (ev === 'poke') { const c = this.$('.catpic'); c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit'); }
    else if (ev === 'shoo') this.catRun(d.b, 'win', `趕走了 +${d.pay}`);
    else if (ev === 'stolen') this.catRun(d.b, 'lose', d.took === 'roll' ? '整份被吃掉了！' : d.took ? '打翻 3 份花生粉！' : '貓咪走了');
    else if (ev === 'rush') this.say('人潮來了！');
    else if (ev === 'closing') this.say('打烊了，把剩下的客人服務完');
  }
}
