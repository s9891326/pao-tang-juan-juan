// 進度存在瀏覽器。讀不到或寫不進去（無痕模式）時照樣能玩。
import { ACH, CUSTOMERS, UPGRADES } from './data.js';
const KEY = 'pao-tang-juan-juan';
const fresh = () => ({ name: '', face: CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)], mute: false, vol: 0.05, music: true, coins: 0, day: 0, stars: {}, ups: {}, ach: {}, stats: {}, ch: {} });
export const save = fresh();
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch { /* 壞掉的存檔就重新開始 */ }
export const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* 忽略 */ } };

let onUnlock = () => {};
export const setUnlockHandler = (f) => { onUnlock = f; };
export function unlock(id) {
  if (save.ach[id]) return;
  save.ach[id] = Date.now(); store(); onUnlock(ACH.find((a) => a.id === id));
}
const check = () => { for (const a of ACH) if (a.stat && (save.stats[a.stat] || 0) >= a.n) unlock(a.id); };
export function bump(stat, n = 1) { save.stats[stat] = (save.stats[stat] || 0) + n; check(); }
export function best(stat, n) { if (n > (save.stats[stat] || 0)) { save.stats[stat] = n; check(); } }
export function buy(id) {
  const lv = save.ups[id] || 0, cost = UPGRADES[id].cost[lv];
  if (cost == null || cost > save.coins) return false;
  save.coins -= cost; save.ups[id] = lv + 1; bump('upgrades'); store(); return true;
}

/** 把遊戲事件換成成就統計 */
export function track(ev, d, g) {
  const s = save.stats;
  if (ev === 'shaved') bump('shaved');
  else if (ev === 'lift') { if (d.burnt) { bump('burnt'); s.crisp = 0; } else { s.crisp = (s.crisp || 0) + 1; best('crispBest', s.crisp); } }
  else if (ev === 'deliver' && d.it.type === 'roll') { bump('rolls'); if (d.q === 1) { bump(d.it.cilantro ? 'cilantro' : 'noCilantro'); if (d.it.scoops.includes('strawberry')) bump('berry'); if (d.it.scoops.includes('sesame')) bump('sesame'); } }
  else if (ev === 'complete' || ev === 'flee') {
    bump('served'); best('bestCombo', g.combo);
    if (d.c.items.filter((x) => x.type === 'roll').length > 1) bump('manyRolls');
    if (d.c.who === 'star' && !d.c.meh) bump('stars');
    if (d.secs <= 4 && !d.c.meh && d.c.items.length > 1) unlock('speed');
  } else if (ev === 'caught') bump('thieves');
  else if (ev === 'shoo') bump('cats');
  else if (ev === 'end') store();
}
