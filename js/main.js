// 進入點：選單、單人流程、對戰流程。
import { DAYS, UPGRADES, ACH, CUSTOMERS, CUST_NAME, ING, PK_UPGRADES, CHAPTERS, CHALLENGES, challengeOptions, dayOptions, config, unlockedAt } from './data.js';
import { Game } from './game.js';
import { View, img, esc, face } from './view.js';
import { save, store, unlock, bump, best, buy, track, setUnlockHandler } from './save.js';
import { MUSIC_V, sfx, wakeAudio, applyMute, setVolume, music, syncMusic, hurry, themeTime, seekTheme } from './audio.js';
import { Room, MAX_PLAYERS } from './room.js';
import { makeCode, cleanCode } from './net.js';

const app = document.querySelector('#app'), play = document.querySelector('#play'), stage = document.querySelector('#stage'), modal = document.querySelector('#modal'), toasts = document.querySelector('#toasts');
const LOCAL = new URLSearchParams(location.search).get('net') === 'local';
const money = (n) => `${img('ui/coin', 'ic')}${Math.round(n).toLocaleString()}`;
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const secs = (s) => `${Math.floor(s / 60) ? `${Math.floor(s / 60)} 分 ` : ''}${(s % 60).toFixed(1)} 秒`;
let run = null, room = null, actions = {}, screen = '';

addEventListener('pointerdown', wakeAudio, true);
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-go]');
  if (!b || b.disabled) return;
  sfx('click'); actions[b.dataset.go]?.(b.dataset.v, b);
});
setUnlockHandler((a) => {
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = `${img(`badge/${a.id}`)}<div><small>成就達成</small><b>${a.name}</b><span>${a.desc}</span></div>`;
  toasts.append(t); sfx('ach'); setTimeout(() => t.classList.add('out'), 3600); setTimeout(() => t.remove(), 4100);
});
const show = (name, html, acts = {}) => { screen = name; if (!run) music('theme'); app.className = `s-${name}`; app.innerHTML = html; app.hidden = false; play.hidden = true; actions = { home, ...acts }; scrollTo(0, 0); };
const popup = (html, acts = {}) => { modal.innerHTML = `<div class="card pop" role="dialog" aria-modal="true">${html}</div>`; modal.hidden = false; Object.assign(actions, acts); };
const closePopup = () => { modal.hidden = true; modal.innerHTML = ''; };
const head = (t, right = '') => `<header class="bar"><button class="round" data-go="home" aria-label="回首頁">${img('ui/home')}</button><h1>${t}</h1><div class="right">${right}</div></header>`;
const volume = () => `<label class="vol">${img('ui/sound')}<input type="range" min="0" max="100" value="${save.mute ? 0 : Math.round(save.vol * 100)}" aria-label="音量"><output>${save.mute ? 0 : Math.round(save.vol * 100)}%</output></label>`;
document.addEventListener('input', (e) => { const v = e.target.closest('.vol'); if (v) { setVolume(+e.target.value / 100); v.querySelector('output').textContent = `${e.target.value}%`; } });
document.addEventListener('change', (e) => { if (e.target.closest('.vol')) { store(); sfx('ding'); } });
const star = (n) => [1, 2, 3].map((i) => img(i <= n ? 'ui/star' : 'ui/star-off', 'ic')).join('');

// ---- 首頁 ----
function home() {
  closePopup();
  if (room) { room.leave(); room = null; history.replaceState(null, '', location.pathname + (LOCAL ? '?net=local' : '')); }
  const got = Object.keys(save.ach).length, next = Math.min(save.day + 1, DAYS.length);
  show('home', `<div class="awning"></div>
    <section class="title"><h1 aria-label="刨糖捲捲"><span>刨</span><span>糖</span><span>捲</span><span>捲</span></h1><p>老街花生捲冰淇淋，現刨現捲</p>
      <nav class="menu">
        <button class="big solo" data-go="days">${img('ui/shop')}<b>開店營業</b><small>${save.day >= DAYS.length ? `${DAYS.length} 天全部完成` : `第 ${next} 天：${DAYS[next - 1].name}`}</small></button>
        <button class="big pk" data-go="pk">${img('ui/bolt')}<b>連線對戰</b><small>2–${MAX_PLAYERS} 人比手快</small></button>
        <button class="big end" data-go="endless">${img('ui/moon')}<b>無限模式</b><small>${save.stats.endlessBest ? `最高 ${save.stats.endlessBest} 位客人` : '氣走三位就收攤'}</small></button>
      </nav>
      <div class="sub"><button data-go="shop">${img('up/blade')}設備升級</button><button data-go="chs">${img('ui/fire')}挑戰 ${Object.keys(save.ch).length}/${CHALLENGES.length}</button><button data-go="ach">${img('ui/trophy')}成就 ${got}/${ACH.length}</button><button data-go="how">${img('ing/cilantro')}怎麼玩</button><button data-go="song">${img('ui/star')}主題曲</button><a href="../game-lobby/">${img('ui/home')}回大廳</a>
        ${volume()}</div>
    </section><div class="hero">${img('scene/hero')}</div>`,
  { days, pk: () => pkHome(), endless: () => solo({ endless: true }), shop, chs, ach, how, song });
}

function days() {
  show('days', `${head('選一天營業', `<span class="purse">${money(save.coins)}</span><button class="btn small" data-go="shop">升級</button>`)}
    ${CHAPTERS.map((C, k) => `<h2 class="chapter">${C.name}</h2><div class="days">${DAYS.map((d, i) => { if (i < C.from || i >= (CHAPTERS[k + 1]?.from ?? DAYS.length)) return ''; const ok = i <= save.day; return `<button class="day ${i === save.day ? 'now' : ''}" data-go="go" data-v="${i}" ${ok ? '' : 'disabled'}><i>${i + 1}</i><b>${ok ? d.name : '？？？'}</b><span>${ok ? (save.stars[i] ? star(save.stars[i]) : `目標 ${d.goal}`) : img('ui/lock', 'ic')}</span></button>`; }).join('')}</div>`).join('')}`,
  { go: (v) => solo({ day: +v }), shop });
}

// ---- 挑戰 ----
function chs() {
  show('chs', `${head('挑戰', `<span class="purse">${Object.keys(save.ch).length} / ${CHALLENGES.length}</span>`)}
    <div class="chs">${CHALLENGES.map((c) => `<article class="card ch"><h2>${c.name}</h2><button class="btn small" data-go="go" data-v="${c.id}">${save.ch[c.id] ? '再玩' : '挑戰'}</button><p>${c.desc}</p><small class="${save.ch[c.id] ? 'ok' : ''}">${save.ch[c.id] ? '已完成' : money(c.prize)}</small></article>`).join('')}</div>
    <p class="foot">挑戰一律用同一套設備，和你買的升級無關。隨時可以玩，不用先解鎖天數。</p>`, { go: (v) => challenge(v) });
}
function challenge(id) {
  const c = CHALLENGES.find((x) => x.id === id), again = () => challenge(id);
  const game = new Game({ ...challengeOptions(c), seed: (Math.random() * 2 ** 31) | 0 });
  begin({
    game, title: c.name, twist: c.twist, onPause: pause,
    info: () => { const n = Math.min(c.count(game), c.need); return `<span class="${game.dur - game.t < 15 ? 'hot' : ''}">${img('ui/clock', 'ic')}${mmss(Math.max(0, Math.ceil(game.dur - game.t)))}</span><span class="goal ${n >= c.need ? 'ok' : ''}"><i style="width:${n / c.need * 100}%"></i><em>${n} / ${c.need} ${c.unit}</em></span>${line3(game)}${comboTag(game)}`; },
    onEnd: () => {
      const first = game.won && !save.ch[id];
      save.coins += game.revenue + (first ? c.prize : 0); bump('earned', game.revenue);
      if (first) { save.ch[id] = Date.now(); bump('challenges'); }
      store(); stop(); chs(); sfx(game.won ? 'win' : 'lose');
      const why = c.breaks?.(game) ? (game.wrong && id === 'clean' ? '送錯了一次' : '氣走太多客人') : '時間到了';
      popup(`<small class="eyebrow">${c.name}</small><h2>${game.won ? '挑戰成功！' : why}</h2>${line('進度', `${Math.min(c.count(game), c.need)} / ${c.need} ${c.unit}`)}${line('用時', mmss(game.t))}${line('賺到', money(game.revenue))}${first ? line('首次完成獎金', money(c.prize)) : ''}<button class="btn" data-go="again">再來一次</button><button class="btn alt" data-go="back">選挑戰</button>`, { again, back: closePopup });
    },
  }).again = again;
}

function shop() {
  show('shop', `${head('設備升級', `<span class="purse">${money(save.coins)}</span><button class="btn small" data-go="days">營業</button>`)}
    <div class="ups">${Object.entries(UPGRADES).map(([id, u]) => { const lv = save.ups[id] || 0, c = u.cost[lv]; return `<article class="card up">${img(`up/${id}`)}<div><h2>${u.name} <small>${lv ? `Lv.${lv}` : ''}</small></h2><p>${u.desc}</p><div class="pips">${u.cost.map((_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div></div>
      ${c == null ? '<span class="maxed">已買齊</span>' : `<button class="btn" data-go="buy" data-v="${id}" ${c > save.coins ? 'disabled' : ''}>${money(c)}</button>`}</article>`; }).join('')}</div>
    <p class="foot">升級在營業和無限模式有效。連線對戰大家都用同一套設備。</p>`,
  { days, buy: (v) => { if (buy(v)) sfx('coin'); shop(); } });
}

function ach() {
  const got = Object.keys(save.ach).length;
  show('ach', `${head('成就', `<span class="purse">${got} / ${ACH.length}</span>`)}<div class="achs">${ACH.map((a) => { const ok = save.ach[a.id], v = Math.min(save.stats[a.stat] || 0, a.n || 1);
    return `<article class="card ach t${a.tier} ${ok ? 'ok' : ''}">${img(`badge/${a.id}`)}<div><h2>${a.name}</h2><p>${a.desc}</p>${ok ? `<small>${new Date(ok).toLocaleDateString('zh-TW')} 達成</small>` : a.stat && a.n > 1 ? `<div class="meter"><i style="width:${v / a.n * 100}%"></i></div><small>${v.toLocaleString()} / ${a.n.toLocaleString()}</small>` : '<small>尚未達成</small>'}</div></article>`; }).join('')}</div>`);
}

function how() {
  show('how', `${head('怎麼玩')}<div class="card how"><ol>
    <li>${img('station/planer')}<p><b>刨糖</b>按住花生糖磚左右來回刨，刨出花生糖粉。沒客人的時候先備著。</p></li>
    <li>${img('ing/skin')}<p><b>鋪料</b>點一下食材就會放上去。照客人泡泡裡的圖加，看清楚香菜要不要！</p></li>
    <li>${img('station/roll')}<p><b>捲起來</b>點餅皮捲好，再按住拖給客人。有兩塊砧板時，料會放到亮黃框的那塊，點另一塊就換過去。</p></li>
    <li>${img('ing/balls')}<p><b>地瓜球</b>點「生的」下鍋，金黃時點一下撈起。要梅粉的再點梅粉罐。</p></li>
    <li>${img('ing/tea')}<p><b>飲料</b>點龍頭會自動放杯子、裝滿就停。裝好拖給客人。</p></li>
    <li>${img('ing/mix')}<p><b>冰塊、各半、杯蓋</b>有冰塊圖案才加冰。各半就兩邊龍頭各點一下。最後點杯蓋。</p></li>
    <li>${img('scene/cat')}<p><b>橘貓</b>牠會跳上砧板霸位，那塊就不能用。連點 3 下趕走有賞金，太慢會被吃掉。</p></li>
    <li>${img('ui/fire')}<p><b>連續滿意</b>客人都滿意，小費愈來愈多。做錯也能送，但錯愈多錢愈少、沒有小費，連續也會重算。</p></li></ol>
    <p class="tip">新東西每天多一樣，第一次遇到時會有小手示範。</p></div>`);
}

// ---- 主題曲 ----
async function song() {
  const btn = () => (save.music && !save.mute ? '暫停' : '播放');
  show('song', `${head('主題曲')}<div class="card songbox">${img('station/roll')}<div><h2>刨糖捲捲</h2><p>原創歌詞，AI 作曲演唱。點歌詞可以跳到那一句。</p></div><button class="btn" data-go="tog">${btn()}</button></div><div class="lyr"></div>`, {
    tog: (_, b) => { if (save.mute) { save.mute = false; save.music = true; applyMute(); } else save.music = !save.music; store(); syncMusic(); b.textContent = btn(); },
    seek: (v) => { seekTheme(+v); save.music = true; save.mute = false; store(); applyMute(); app.querySelector('.songbox .btn').textContent = btn(); },
  });
  const box = app.querySelector('.lyr');
  let L; try { L = await (await fetch(`assets/music/lyrics.json?v=${MUSIC_V}`)).json(); } catch { box.textContent = '歌詞載入失敗，請重新整理。'; return; }
  box.innerHTML = L.map((l) => `<button data-go="seek" data-v="${Math.max(0, l.t - 0.15)}">${l.show.replace(/[\u4e00-\u9fff][^\u4e00-\u9fff]*/g, (c) => `<span>${c}</span>`)}</button>`).join('');
  const els = [...box.children]; let cur = -1;
  const step = () => {
    if (!box.isConnected) return;
    const t = themeTime(), i = L.findLastIndex((l) => t >= l.t - 0.2);
    if (i !== cur) { els[cur]?.classList.remove('on'); if (cur >= 0) [...els[cur].children].forEach((s) => s.classList.remove('hit')); cur = i; els[i]?.classList.add('on'); if (save.music) els[i]?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    if (i >= 0) [...els[i].children].forEach((s, k) => s.classList.toggle('hit', t >= L[i].at[k]));
    requestAnimationFrame(step);
  };
  step();
}

// ---- 遊戲執行 ----
function begin({ game, title, tutorial, twist, info, onEnd, onTick, onEvent, onPause, countdown = 0 }) {
  stop(); closePopup(); app.hidden = true; play.hidden = false;
  const me = run = { game, paused: false, last: performance.now(), hold: countdown };
  const view = me.view = new View({ root: stage, game, title, tutorial, twist, onPause });
  game.emit = (ev, d = {}) => { view.on(ev, d); track(ev, d, game); onEvent?.(ev, d); if (ev === 'end') setTimeout(() => run === me && onEnd(), 700); };
  view.locked = countdown > 0;
  let shown = null;
  const frame = () => {
    if (run !== me) return;
    const now = performance.now(); let dt = (now - me.last) / 1000; me.last = now;
    if (!me.paused) {
      if (me.hold > 0) {
        me.hold -= dt; dt = 0; const n = Math.ceil(me.hold);
        if (n !== shown) { shown = n; stage.querySelector('.count')?.remove(); if (n > 0) { stage.insertAdjacentHTML('beforeend', `<div class="count">${n}</div>`); sfx('count'); } else { sfx('go'); view.locked = false; } }
      } else {
        // 對戰時切到背景也照走，單人模式最多補 0.1 秒
        dt = Math.min(dt, game.pk ? 5 : 0.1);
        for (; dt > 0 && !game.over; dt -= 0.05) game.tick(Math.min(dt, 0.05));
      }
      onTick?.();
    }
    view.render(info());
  };
  const loop = () => { if (run !== me) return; frame(); requestAnimationFrame(loop); };
  loop();
  if (game.pk) me.bg = setInterval(() => document.hidden && frame(), 500);
  music('shop', { restart: true });
  return me;
}
function stop() { if (!run) return; clearInterval(run.bg); run.view.destroy(); run = null; music(null); }

function pause() {
  if (!run || run.paused || run.game.pk || run.game.over) return;
  run.paused = true; run.view.locked = true; music(null);
  const again = run.again;
  popup(`<h2>休息一下</h2>${volume()}<button class="btn" data-go="resume">繼續營業</button><button class="btn alt" data-go="retry">重新開始</button><button class="btn alt" data-go="music">音樂：${save.music ? '開' : '關'}</button><button class="btn alt" data-go="quit">收攤回首頁</button>`, {
    resume: () => { closePopup(); run.paused = false; run.view.locked = false; run.last = performance.now(); music('shop'); },
    retry: () => again(), quit: () => { stop(); home(); },
    music: (_, b) => { save.music = !save.music; store(); b.textContent = `音樂：${save.music ? '開' : '關'}`; },
  });
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); syncMusic(); } else { syncMusic(); wakeAudio(); room?.net.wake(); } });

const line3 = (g) => (g.queue.length ? `<span class="queue"><small>排隊</small>${g.queue.slice(0, 3).map((o) => face(o.who)).join('')}${g.queue.length > 3 ? `<small>+${g.queue.length - 3}</small>` : ''}</span>` : '');
const comboTag = (g) => (g.combo > 1 ? `<span class="combo">${img('ui/fire', 'ic')}${g.combo}</span>` : '');
function solo({ day = 0, endless = false }) {
  const again = () => solo({ day, endless }), D = DAYS[day];
  const launch = () => {
    const seed = (Math.random() * 2 ** 31) | 0;
    const game = endless ? new Game({ mode: 'endless', seed, menu: unlockedAt(Math.max(3, Math.min(save.day, DAYS.length - 1))), cfg: config(save.ups), dur: D.dur, gap: 8, patience: 42, level: 4 }) : new Game({ ...dayOptions(day, save.ups), seed });
    begin({
      game, twist: endless ? '' : D.twist, title: endless ? '無限模式' : `第 ${day + 1} 天`, tutorial: !endless && !save.stars[day] && D.unlock.length > 0, onPause: pause,
      info: () => endless ? `<span class="hearts">${[1, 2, 3].map((i) => img('ui/heart', `ic ${i > game.hearts ? 'gone' : ''}`)).join('')}</span><span>${game.served} 位</span><span>${money(game.revenue)}</span>${line3(game)}${comboTag(game)}`
        : `<span class="${game.dur - game.t < 15 ? 'hot' : ''}">${img('ui/clock', 'ic')}${game.closing ? '打烊' : mmss(Math.max(0, Math.ceil(game.dur - game.t)))}</span><span class="goal ${game.revenue >= D.goal ? 'ok' : ''}"><i style="width:${Math.min(100, game.revenue / D.goal * 100)}%"></i><em>${money(game.revenue)} / ${D.goal}</em></span>${line3(game)}${comboTag(game)}`,
      onTick: () => { const h = !endless && game.dur - game.t < 15 && !game.closing; if (h !== run?.hurried && run) { run.hurried = h; hurry(h); } },
      onEnd: () => (endless ? endlessEnd(game, again) : dayEnd(game, day, again)),
    }).again = again;
  };
  if (endless) return launch();
  app.hidden = false;
  popup(`<small class="eyebrow">第 ${day + 1} 天</small><h2>${D.name}</h2>${D.unlock.filter((u) => ING[u]).length && day ? `<div class="new">${D.unlock.filter((u) => ING[u]).map((u) => img(`ing/${u}`)).join('')}</div>` : ''}${D.unlock.includes('star') ? img('cust/star-ok', 'guest') : D.unlock.includes('thief') ? img('cust/thief-ok', 'guest') : ''}<p>${D.note}</p><p class="target">今天要賺 ${money(D.goal)}</p><button class="btn" data-go="open">開店</button><button class="btn alt" data-go="back">返回</button>`,
    { open: launch, back: () => { closePopup(); days(); } });
}
const line = (k, v) => `<div class="ln"><span>${k}</span><b>${v}</b></div>`;
function dayEnd(g, day, again) {
  const D = DAYS[day], ok = g.revenue >= D.goal, n = ok ? 1 + (g.revenue >= D.goal * 1.3) + (g.revenue >= D.goal * 1.65) : 0;
  save.coins += g.revenue; bump('earned', g.revenue);
  if (ok) { save.day = Math.max(save.day, day + 1); save.stars[day] = Math.max(save.stars[day] || 0, n); best('dayDone', save.day); if (day >= 2 && !g.lost && !g.wrong) unlock('perfect'); }
  store(); stop(); days(); sfx(ok ? 'win' : 'lose');
  popup(`<small class="eyebrow">第 ${day + 1} 天結算</small><h2>${ok ? (day === 14 ? '你是老街第一捲！' : day === DAYS.length - 1 ? '你是全台第一捲！' : '今天生意真好') : `還差 ${D.goal - g.revenue} 元`}</h2><div class="stars">${star(n)}</div>
    ${line('營業額', money(g.revenue))}${line('其中小費', money(g.tips))}${line('服務客人', `${g.served} 位`)}${line('氣走客人', `${g.lost} 位`)}${line('最多連續滿意', `${g.bestCombo} 位`)}
    ${ok ? '' : '<p>賺到的錢可以留著。去買設備，再來一次。</p>'}
    ${ok && day === 14 ? '<p>名聲傳出去了。攤車裝上輪子，明天開始全台巡迴！</p>' : ''}${ok && day < DAYS.length - 1 ? '<button class="btn" data-go="next">下一天</button>' : '<button class="btn" data-go="again">再來一次</button>'}<button class="btn alt" data-go="shop2">去升級</button><button class="btn alt" data-go="back">選天數</button>`,
  { next: () => { closePopup(); solo({ day: day + 1 }); }, again: () => { closePopup(); again(); }, shop2: () => { closePopup(); shop(); }, back: closePopup });
}
function endlessEnd(g, again) {
  const old = save.stats.endlessBest || 0; save.coins += g.revenue; bump('earned', g.revenue); best('endlessBest', g.served); store(); stop(); home(); sfx(g.served > old ? 'win' : 'lose');
  popup(`<small class="eyebrow">無限模式</small><h2>${g.served > old ? '新紀錄！' : '收攤囉'}</h2><p class="huge">${g.served}<small> 位客人</small></p>${line('撐了', mmss(g.t))}${line('賺到', money(g.revenue))}${line('最高紀錄', `${Math.max(old, g.served)} 位`)}<button class="btn" data-go="again">再來一次</button><button class="btn alt" data-go="back">回首頁</button>`, { again, back: () => { closePopup(); home(); } });
}

// ---- 連線對戰 ----
function pkHome(code = '', err = '') {
  if (room) { room.leave(); room = null; }
  const names = ['花生', '芋頭', '香菜', '鳳梨', '麻糬'];
  if (!save.name) save.name = `${names[Math.floor(Math.random() * 5)]}${Math.floor(Math.random() * 90 + 10)}`;
  show('pk', `${head('連線對戰')}<div class="card pkform"><label>你的名字<input id="nm" maxlength="10" value="${esc(save.name)}" autocomplete="off"></label>
    <div class="faces" role="radiogroup" aria-label="選角色">${CUSTOMERS.map((c) => `<button data-go="face" data-v="${c}" role="radio" aria-checked="${c === save.face}" aria-label="${CUST_NAME[c]}" class="${c === save.face ? 'on' : ''}">${face(c)}</button>`).join('')}</div>
    <button class="btn" data-go="create">開新房間</button><div class="or">或加入朋友的房間</div>
    <form class="join"><input id="cd" placeholder="6 碼房號" maxlength="8" value="${esc(code)}" autocomplete="off" autocapitalize="characters" aria-label="房號"><button class="btn alt">加入</button></form><p class="err" role="alert">${esc(err)}</p></div>`,
  { face: (v, b) => { save.face = v; store(); app.querySelectorAll('.faces button').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); }, create: () => enter(makeCode(), true) });
  app.querySelector('.join').onsubmit = (e) => { e.preventDefault(); const c = cleanCode(app.querySelector('#cd').value); if (c.length !== 6) { app.querySelector('.err').textContent = '房號是 6 碼英文和數字'; return; } enter(c, false); };
}
function enter(code, host) {
  save.name = (app.querySelector('#nm')?.value || save.name).trim().slice(0, 10) || '無名氏'; store();
  room = new Room({ code, host, name: save.name, face: save.face, local: LOCAL, onChange: roomChange, onStart: pkStart, onAttack: (p) => run?.view.storm(p.name) });
  const r = room;
  history.replaceState(null, '', `${location.pathname}?${LOCAL ? 'net=local&' : ''}room=${code}`);
  lobby(); r.open().catch(() => room === r && pkHome(code, '瀏覽器不支援連線加密，請換新版瀏覽器，並用 https 開啟。'));
  if (!host) setTimeout(() => { if (room === r && !r.found) pkHome(code, r.status ? '找不到這個房間。確認房號，或請朋友重新開房。' : '連不上連線伺服器。檢查網路後再試一次。'); }, 14000);
}
function roomChange(what) {
  if (!room) return;
  if (what === 'results') return pkResults();
  if (!run && screen === 'lobby') lobby();
  if (!run && !modal.hidden && modal.querySelector('.waiting')) pkWaiting();
}
const opts = (key, list) => list.map(([v, t]) => `<button data-go="opt" data-v="${key}:${v}" class="${String(room.set[key]) === String(v) ? 'on' : ''}" ${room.isHost ? '' : 'disabled'}>${t}</button>`).join('');
let lobbyHTML = '';
function lobby() {
  const r = room, ps = r.players, S = r.set, race = S.mode === 'race';
  const status = !r.status ? '正在連線…' : !r.found ? '正在找房間…' : r.watching ? '這一局正在進行，結束後就能加入' : ps.length < 2 ? '把房號傳給朋友，等人加入' : ps.length > MAX_PLAYERS ? `最多 ${MAX_PLAYERS} 人，請有人先離開` : r.isHost ? (r.canStart ? '大家都準備好了' : '等大家按準備') : r.me.ready ? '等房主開始' : '準備好了就按下面的按鈕';
  const html = `${head('對戰房間')}<div class="lob"><section class="card code"><small>房號</small><b>${r.code}</b><button class="btn alt small" data-go="copy">複製邀請連結</button></section>
    <section class="card plist">${ps.map((p) => `<div class="pl">${face(p.face)}<b>${esc(p.name)}${p.id === r.id ? '（你）' : ''}</b><span class="${p.ready || p.id === r.host ? 'rdy' : ''}">${p.id === r.host ? `${img('ui/crown', 'ic')}房主` : p.ready ? '準備好了' : '還沒準備'}</span></div>`).join('')}${ps.length < 2 ? '<div class="pl ghosted">等待朋友…</div>' : ''}</section>
    <section class="card opts"><div><h2>比法</h2>${opts('mode', [['race', '搶單賽'], ['timed', '限時賽']])}</div>
      <div><h2>${race ? '先做完' : '時間'}</h2>${opts('target', race ? [[5, '5 位'], [10, '10 位'], [15, '15 位'], [20, '20 位']] : [[60, '60 秒'], [90, '90 秒'], [120, '120 秒']])}</div>
      <div><h2>菜單</h2>${opts('menu', [['easy', '簡單'], ['full', '全部配料']])}</div><div><h2>搗蛋</h2>${opts('mess', [[true, '開'], [false, '關']])}</div>
      <p>${race ? '最快服務完所有客人的人贏，這裡做錯不收。' : '時間內賺最多的人贏。'}大家拿到的客人順序一樣。${S.mess ? '連續 5 位滿意，就會對其他人灑香菜。' : ''}</p></section>
    <section class="act"><p>${status}</p>${r.isHost ? `<button class="btn" data-go="start" ${r.canStart ? '' : 'disabled'}>開始比賽</button>` : `<button class="btn ${r.me.ready ? 'alt' : ''}" data-go="ready" ${r.found ? '' : 'disabled'}>${r.me.ready ? '取消準備' : '我準備好了'}</button>`}</section></div>`;
  if (screen === 'lobby' && html === lobbyHTML) return;
  lobbyHTML = html;
  show('lobby', html, {
    copy: async (_, b) => { const u = `${location.origin}${location.pathname}?${LOCAL ? 'net=local&' : ''}room=${r.code}`; try { await navigator.clipboard.writeText(u); b.textContent = '已複製'; } catch { prompt('複製這個連結傳給朋友', u); } },
    opt: (v) => { if (!r.isHost) return; const [k, x] = v.split(':'); const s = r.set = { ...r.set, [k]: k === 'target' ? +x : k === 'mess' ? x === 'true' : x }; if (k === 'mode') s.target = x === 'race' ? 10 : 90; r.beat(); lobby(); },
    ready: () => { r.me.ready = !r.me.ready; r.beat(); lobby(); }, start: () => r.start(),
  });
}
function pkStart() {
  const r = room, S = r.set, menu = unlockedAt(S.menu === 'full' ? 14 : 3); menu.delete('cat'); menu.delete('star'); menu.delete('thief');
  const game = new Game({ mode: S.mode, seed: r.seed, menu, cfg: config(PK_UPGRADES), dur: S.target, target: S.target, patience: 40, level: S.menu === 'full' ? 7 : 2 });
  const race = S.mode === 'race', round = r.round;
  const push = (done = false) => { if (room === r && r.round === round) r.update({ served: game.served, score: game.revenue, combo: game.combo, done, time: game.t }); };
  begin({
    game, countdown: 3.2, title: race ? `搶 ${S.target} 位` : '限時賽',
    onPause: () => popup('<h2>要離開對戰嗎？</h2><p>離開就算棄權，比賽會繼續。</p><button class="btn" data-go="stay">繼續比</button><button class="btn alt" data-go="quit">離開房間</button>', { stay: closePopup, quit: () => { stop(); home(); } }),
    info: () => {
      const gl = r.graceLeft;
      return `<span class="${gl != null || (!race && game.dur - game.t < 10) ? 'hot' : ''}">${img('ui/clock', 'ic')}${gl != null ? `剩 ${Math.ceil(gl)}` : mmss(race ? game.t : Math.max(0, Math.ceil(game.dur - game.t)))}</span><div class="rivals">${r.ranking().map((p) => `<div class="rv ${p.id === r.id ? 'me' : ''} ${p.done ? 'fin' : ''}">${face(p.face)}<div><em>${esc(p.name)}</em><b>${race ? `${p.served}/${S.target}` : p.score}</b></div></div>`).join('')}</div>`;
    },
    onEvent: (ev) => {
      if (ev === 'complete') { push(game.over); if (S.mess && game.combo % 5 === 0) { r.update({ atk: r.me.atk + 1 }); run?.view.say('對手的攤子下香菜雨！'); } } else if (ev === 'wrong') push();
      if (ev === 'end') push(true);
    },
    onTick: () => { if (r.graceLeft === 0 && !game.over) game.end(); },
    onEnd: () => { stop(); if (r.finished && r.round === round) pkResults(); else pkWaiting(); },
  });
}
function pkWaiting() {
  if (!room || room.finished) return;
  if (modal.hidden) { lobbyHTML = ''; lobby(); }
  popup(`<div class="waiting"></div><h2>做完了！</h2><p>等其他人結束${room.graceLeft != null ? '，最多 30 秒' : ''}…</p>${rows(room.ranking())}`);
}
const rows = (list) => `<div class="rank">${list.map((p, i) => `<div class="pl ${p.id === room.id ? 'me' : ''}"><i>${i + 1}</i>${face(p.face)}<b>${esc(p.name)}</b><span>${room.set.mode === 'race' ? (p.done && p.served >= room.set.target ? secs(p.time) : `${p.served} 位`) : `${p.score} 元`}</span></div>`).join('')}</div>`;
let counted = '';
function pkResults() {
  if (run || !room?.results) return;
  const list = room.results, pos = list.findIndex((p) => p.id === room.id), key = `${room.code}/${room.seed}`;
  if (counted !== key) { counted = key; if (list.length > 1) { bump('pkPlayed'); if (pos === 0) bump('pkWon'); store(); } sfx(pos === 0 ? 'win' : 'lose'); }
  lobbyHTML = ''; lobby();
  popup(`<small class="eyebrow">比賽結果</small><h2>${pos === 0 ? '你贏了，捲贏全場！' : `第 ${pos + 1} 名`}</h2>${pos === 0 ? img('badge/pkwin', 'guest') : ''}${rows(list)}<button class="btn" data-go="more">再比一場</button><button class="btn alt" data-go="quit">離開房間</button>`,
    { more: () => { closePopup(); if (room && !room.isHost) { room.me.ready = true; room.beat(); } lobbyHTML = ''; lobby(); }, quit: () => { closePopup(); home(); } });
}
addEventListener('pagehide', () => room?.net.send('bye'));

home();
const invited = cleanCode(new URLSearchParams(location.search).get('room'));
if (invited.length === 6) pkHome(invited);
// 給自動測試用
window.__ptjj = { get run() { return run; }, get room() { return room; }, save, solo, challenge };
