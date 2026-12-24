// 遊戲畫面與操作。舞台有橫式 1280×720 和直式 720×1280 兩種排法，整個縮放到視窗大小。
import { ING, SCOOPS, CUST_NAME } from './data.js';
import { suggest } from './game.js';
import { sfx } from './audio.js';

const A = 'assets/';
export const img = (p, cls = '') => `<img src="${A}${p}.svg" class="${cls}" alt="" draggable="false">`;
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const face = (id) => `<i class="face" style="background-image:url(${A}cust/${/^[a-z]+$/.test(id) ? id : 'granny'}-ok.svg)"></i>`;
const BINS = ['skin', 'powder', 'taro', 'peanut', 'pineapple', 'cilantro', 'mochi', 'milk'];
const KEYS = Object.fromEntries(Object.entries(ING).map(([id, x]) => [x.key.toLowerCase(), id]));
const HINT = {
  skin: '先拿一張餅皮鋪上砧板', powder: '撒上花生糖粉', shave: '按住花生糖磚，左右來回刨出花生粉', roll: '料齊了！點砧板，把它捲起來',
  deliver: '做好了！點花生捲送出，或拖給客人', cilantro: '這位要加香菜', shoo: '有貓！快點牠，把牠趕走', trash: '加錯料了，按砧板角落的垃圾桶重做',
  fry: '客人要地瓜球，按「下鍋」', lift: '炸好了，點油鍋撈起來', pour: '點飲料桶裝一杯', serve: '他沒付錢就想跑！快點他',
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
function bubbleHTML(c, menu) {
  const r = c.items[0];
  const ic = (id, n = 1) => `<span class="oi">${img(`ing/${id}`)}${n > 1 ? `<b>×${n}</b>` : ''}</span>`;
  const main = [ic('powder', r.powder)];
  for (const s of SCOOPS) { const n = r.scoops.filter((x) => x === s).length; if (n) main.push(ic(s, n)); }
  main.push(ic(r.cilantro ? 'cilantro' : 'nocilantro'));
  if (r.mochi) main.push(ic('mochi'));
  if (r.milk) main.push(ic('milk'));
  const side = c.items.slice(1).map((x) => `<span class="oi side ${x.done ? 'done' : ''}">${img(`ing/${x.type}`)}</span>`).join('');
  return `<div class="rec ${r.done ? 'done' : ''}">${main.join('')}</div>${side ? `<div class="sides">${side}</div>` : ''}`;
}

export class View {
  constructor({ root, game, title, tutorial = false, onPause, keyHints = matchMedia('(hover:hover) and (pointer:fine)').matches }) {
    Object.assign(this, { root, g: game, tutorial, onPause });
    this.cache = new Map(); this.pointers = new Map(); this.ac = new AbortController();
    const g = game;
    const key = (id) => (keyHints ? `<kbd>${ING[id].key}</kbd>` : '');
    root.className = g.pk ? 'pk' : '';
    root.innerHTML = `
      <div class="bg"></div>
      <div class="hud"><button class="hbtn" data-act="pause" aria-label="暫停">${img(g.pk ? 'ui/home' : 'ui/pause')}</button><div class="htitle">${title}</div><div class="hinfo"></div></div>
      <div class="seats">${g.seats.map((_, i) => `<div class="seat" data-act="seat" data-i="${i}"><div class="who"></div><div class="bubble"></div><div class="pat"><i></i></div><div class="fx"></div></div>`).join('')}</div>
      <div class="cat" data-act="shoo">${img('scene/cat')}</div>
      <div class="zone prep"><div class="boards n${g.boards.length}">${g.boards.map((_, i) => `<div class="board" data-act="board" data-i="${i}"></div>`).join('')}</div>
        <div class="bins">${BINS.map((id) => `<button class="ibin ${id}" data-act="add" data-id="${id}" ${g.menu.has(id) ? '' : 'disabled'}>${g.menu.has(id) ? img(`ing/${id}`) : img('ui/lock', 'lk')}<span>${g.menu.has(id) ? ING[id].name : '未解鎖'}</span>${g.menu.has(id) ? key(id) : ''}</button>`).join('')}</div>
        <div class="storm"></div></div>
      <div class="zone block" data-act="shave"><div class="blk">${img('station/block')}</div>${img('station/planer', 'planer')}<div class="tray">${img('station/tray')}${img('station/powder', 'heap')}<b class="cnt"></b></div><div class="lab">左右刨 ${keyHints ? '<kbd>Q</kbd>' : ''}</div></div>
      <div class="zone fry ${g.menu.has('balls') ? '' : 'off'}">
        <div class="pot" data-act="lift">${img('station/pot')}<div class="slots s${g.fry.length}">${g.fry.map(() => '<div class="slot"></div>').join('')}</div></div>
        <button class="act" data-act="fry">下鍋 ${key('balls')}</button><div class="shelf" data-act="balls"></div>${g.menu.has('balls') ? '' : `<div class="cover">${img('ui/lock')}油鍋未解鎖</div>`}</div>
      <div class="zone drk ${g.menu.has('tea') ? '' : 'off'}">${img('station/drink-machine', 'mach')}
        ${['tea', 'melon'].map((d) => `<button class="tap ${d}" data-act="pour" data-id="${d}" aria-label="裝${ING[d].name}" ${g.menu.has(d) ? '' : 'disabled'}></button><div class="cup ${d}" data-act="cup" data-id="${d}"></div><span class="dn ${d}">${g.menu.has(d) ? ING[d].name + key(d) : ''}</span>`).join('')}
        ${g.menu.has('tea') ? '' : `<div class="cover">${img('ui/lock')}飲料未解鎖</div>`}</div>
      <div class="hintbar"></div>`;
    this.$ = (s) => root.querySelector(s);
    this.seatEls = [...root.querySelectorAll('.seat')]; this.boardEls = [...root.querySelectorAll('.board')]; this.slotEls = [...root.querySelectorAll('.slot')];
    const o = { signal: this.ac.signal };
    root.addEventListener('pointerdown', (e) => this.down(e), o);
    addEventListener('pointermove', (e) => this.move(e), o);
    addEventListener('pointerup', (e) => this.up(e), o);
    addEventListener('pointercancel', (e) => this.up(e, true), o);
    addEventListener('resize', () => this.fit(), o);
    addEventListener('keydown', (e) => this.key(e), o);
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
  key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || this.locked) return;
    const k = e.key.toLowerCase(), g = this.g;
    if (k === 'escape') return this.onPause();
    if (k === 'q') { if (!e.repeat) this.shave(300, (this.keyX = (this.keyX || 0) ? 0 : 1)); return; }
    if (e.repeat) return;
    if (k === ' ') {
      e.preventDefault();
      const r = g.boards.findIndex((b) => b.rolled), b = g.boards[g.active];
      if (b.skin && !b.rolled) g.roll(g.active); else if (r >= 0) g.deliver({ type: 'roll', b: r });
    } else if (k >= '1' && k <= '4') g.serve(+k - 1);
    else if (k === 'backspace') g.trash(g.active);
    else if (k === 't') this.lift();
    else if (KEYS[k]) { const id = KEYS[k]; if (id === 'balls') g.fryStart(); else if (id === 'tea' || id === 'melon') g.pour(id); else g.add(id); }
  }
  lift() {
    const g = this.g; let any = false;
    g.fry.forEach((f, i) => { if (f && g.fryState(f) !== 'raw') any = g.fryLift(i) || any; });
    if (!any) g.no(g.fry.some(Boolean) ? '還沒熟' : '鍋子是空的');
  }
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
    if (act === 'shave') this.pointers.set(e.pointerId, p);
    else if (act === 'add') g.add(id);
    else if (act === 'trash') g.trash(n);
    else if (act === 'shoo') g.shoo();
    else if (act === 'fry') g.fryStart();
    else if (act === 'lift') this.lift();
    else if (act === 'pour') g.pour(id);
    else if (act === 'seat') g.serve(n);
    else if (act === 'board') { if (g.boards[n].rolled) this.grab(e, p, { type: 'roll', b: n }, 'station/roll'); else if (g.boards[n].skin) g.roll(n); else g.add('skin'); }
    else if (act === 'balls' && g.balls) this.grab(e, p, { type: 'balls' }, 'station/balls-bag');
    else if (act === 'cup') { if (g.cups[id].ready) this.grab(e, p, { type: id }, `station/cup-${id}`); else g.pour(id); }
  }
  grab(e, p, src, pic) { Object.assign(p, { src, pic }); this.pointers.set(e.pointerId, p); }
  move(e) {
    const p = this.pointers.get(e.pointerId);
    if (!p) return;
    if (p.act === 'shave') {
      const d = Math.abs(e.clientX - p.x) / this.scale + Math.abs(e.clientY - p.y) / this.scale * 0.4;
      p.x = e.clientX; p.y = e.clientY;
      const r = this.$('.block').getBoundingClientRect();
      this.shave(Math.min(d, 260), Math.max(0, Math.min(1, (e.clientX - r.left - r.width * 0.2) / (r.width * 0.6))));
      return;
    }
    if (!p.ghost && Math.hypot(e.clientX - p.sx, e.clientY - p.sy) > 12) {
      p.ghost = document.createElement('img'); p.ghost.src = `${A}${p.pic}.svg`; p.ghost.className = 'ghost'; document.body.append(p.ghost);
      p.ghost.style.width = `${(p.src.type === 'roll' ? 180 : 70) * this.scale}px`;
    }
    if (p.ghost) {
      p.ghost.style.left = `${e.clientX}px`; p.ghost.style.top = `${e.clientY}px`;
      const s = this.seatAt(e); this.seatEls.forEach((x, k) => x.classList.toggle('over', k === s));
    }
  }
  seatAt(e) { const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('.seat'); return el ? +el.dataset.i : -1; }
  up(e, cancel) {
    const p = this.pointers.get(e.pointerId);
    if (!p) return;
    this.pointers.delete(e.pointerId);
    this.seatEls.forEach((x) => x.classList.remove('over'));
    p.ghost?.remove();
    if (!p.src || cancel || this.locked) return;
    if (!p.ghost) this.g.deliver(p.src);
    else { const s = this.seatAt(e); if (s >= 0) this.g.deliver(p.src, s); }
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
      const mood = c.state === 'mad' || (c.state === 'wait' && f < 0.3) ? 'mad' : c.state === 'happy' ? 'happy' : 'ok';
      this.set(el.querySelector('.who'), `w${i}`, `<div class="in" data-n="${c.n}">${img(`cust/${c.who}-${mood}`)}</div>`);
      this.set(el.querySelector('.bubble'), `b${i}`, c.state === 'flee' ? '<div class="run">想溜！<br>快點他</div>' : bubbleHTML(c, g.menu));
      const bar = el.querySelector('.pat i'); bar.style.transform = `scaleX(${f})`; bar.dataset.l = f > 0.6 ? 'a' : f > 0.3 ? 'b' : 'c';
    });
    g.boards.forEach((b, i) => { this.set(this.boardEls[i], `bd${i}`, boardHTML(b, i)); this.boardEls[i].classList.toggle('active', i === g.active && b.skin && !b.rolled && g.boards.length > 1); });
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
    this.set(this.$('.shelf'), 'shelf', g.balls ? img('station/balls-bag').repeat(g.balls) : '<span>炸好放這</span>');
    for (const d of ['tea', 'melon']) if (g.menu.has(d)) {
      const c = g.cups[d], el = this.$(`.cup.${d}`), fill = c.t >= 0 ? c.t / g.cfg.pour : 0;
      this.set(el, `c${d}`, c.ready ? `${img(`station/cup-${d}`)}${c.ready > 1 ? `<b>×${c.ready}</b>` : ''}` : `${img('station/cup-empty')}${img(`station/cup-${d}`, 'fill')}`);
      const im = el.querySelector('.fill'); if (im) im.style.clipPath = `inset(${100 - fill * 100}% 0 0 0)`;
      this.$(`.tap.${d}`).classList.toggle('on', c.t >= 0);
      this.$(`.tap.${d}`).style.setProperty('--f', fill);
    }
    this.$('.cat').classList.toggle('on', !!g.cat);
    if (this.tutorial) this.hint();
  }
  hint() {
    const g = this.g, s = g.over ? null : suggest(g);
    let sel = null, msg = '';
    if (s) {
      if (s.act === 'add') { sel = `.ibin.${s.id}`; msg = HINT[s.id] || (SCOOPS.includes(s.id) ? `挖一球${ING[s.id].name}` : `加上${ING[s.id].name}`); }
      else {
        msg = s.act === 'shave' && s.idle ? '趁空檔先刨一些花生粉備著' : HINT[s.act];
        sel = { shave: '.zone.block', roll: `.board[data-i="${s.i}"]`, trash: `.board[data-i="${s.i}"] .bin-x`, deliver: s.src?.type === 'roll' ? `.board[data-i="${s.src.b}"]` : s.src?.type === 'balls' ? '.shelf' : `.cup.${s.src?.type}`, fry: '.zone.fry .act', lift: '.pot', pour: `.tap.${s.d}`, shoo: '.cat', serve: `.seat[data-i="${s.i}"]` }[s.act];
      }
    }
    this.set(this.$('.hintbar'), 'hint', msg ? `<span>${msg}</span>` : '');
    const el = sel && this.$(sel);
    if (el !== this.hintEl || (el && !el.classList.contains('hint'))) { this.hintEl?.classList.remove('hint'); el?.classList.add('hint'); this.hintEl = el; }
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
    const map = { shaved: 'shaved', add: 'add', roll: 'roll', no: 'no', fry: 'fry', fried: 'ding', poured: 'ding', pour: 'pour', deliver: 'deliver', arrive: 'bell', complete: 'coin', caught: 'coin', lost: 'mad', wrong: 'mad', cat: 'meow', stolen: 'meow', trash: 'no', burnt: 'no', lift: 'add', flee: 'mad', shoo: 'deliver' };
    if (map[ev]) sfx(map[ev]);
    if (ev === 'no') this.say(d.msg);
    else if (ev === 'complete') this.float(d.i, `+${d.pay + d.tip}${this.g.combo > 1 ? `<small>連續 ${this.g.combo} 位</small>` : ''}`);
    else if (ev === 'caught') this.float(d.i, `抓到了 +${d.pay}`);
    else if (ev === 'escaped') this.float(d.i, '跑掉了…', 'bad');
    else if (ev === 'lost') this.float(d.i, '不等了！', 'bad');
    else if (ev === 'wrong') this.float(d.i, '不是這個！', 'bad');
    else if (ev === 'arrive' && (d.c.who === 'star' || d.c.who === 'thief')) this.float(d.i, CUST_NAME[d.c.who], 'name');
    else if (ev === 'stolen' && d.took) this.say('被貓叼走了！');
    else if (ev === 'closing') this.say('打烊了，把剩下的客人服務完');
  }
}
