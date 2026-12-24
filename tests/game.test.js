import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ACH, CUSTOMERS, DAYS, ING, PK_UPGRADES, UPGRADES, config, unlockedAt } from '../js/data.js';
import { Game, makeOrder, perform, recipeKey, suggest } from '../js/game.js';
import { simulate } from '../tools/balance.mjs';

const all = unlockedAt(14);
const mk = (o = {}) => new Game({ menu: all, cfg: config(), seed: 5, ...o });
const seat = (g, recipe, extra = {}) => { g.seats[0] = { n: 0, who: 'granny', state: 'wait', age: 0, patience: 30, max: 40, items: [{ type: 'roll', powder: 1, scoops: ['taro'], cilantro: false, mochi: false, milk: false, done: false, ...recipe }], ...extra }; };

test('同樣的種子，客人和餐點完全一樣', () => {
  for (let i = 0; i < 40; i++) assert.deepEqual(makeOrder(99, i, { menu: all, level: 7 }), makeOrder(99, i, { menu: all, level: 7 }));
});
test('只會點已解鎖的東西，配料不超過六格', () => {
  for (let d = 0; d < 15; d++) for (let i = 0; i < 300; i++) {
    const m = unlockedAt(d), o = makeOrder(d, i, { menu: m, level: d }), r = o.items[0];
    for (const it of o.items.slice(1)) assert.ok(m.has(it.type));
    for (const s of r.scoops) assert.ok(m.has(s));
    assert.ok((!r.mochi || m.has('mochi')) && (!r.milk || m.has('milk')));
    assert.ok(1 + new Set(r.scoops).size + 1 + r.mochi + r.milk <= 6);
  }
});
test('做一支花生捲並送出', () => {
  const g = mk(); seat(g, {}); g.powder = 1;
  assert.equal(g.add('taro'), false); g.add('skin'); assert.equal(g.roll(0), false);
  g.add('powder'); g.add('taro'); assert.ok(g.roll(0)); assert.ok(g.deliver({ type: 'roll', b: 0 }));
  assert.equal(g.served, 1); assert.ok(g.revenue >= 45);
});
test('送錯會扣耐心、中斷連續，東西還在', () => {
  const g = mk(); seat(g, { cilantro: true }); g.combo = 4; g.boards[0] = { skin: true, powder: 1, scoops: ['taro'], rolled: true };
  assert.equal(g.deliver({ type: 'roll', b: 0 }, 0), false); assert.equal(g.combo, 0); assert.equal(g.wrong, 1); assert.ok(g.boards[0].rolled);
});
test('冰球順序不影響', () => assert.equal(recipeKey({ powder: 1, scoops: ['taro', 'peanut'] }), recipeKey({ powder: 1, scoops: ['peanut', 'taro'] })));
test('地瓜球：沒熟不能撈，太久會焦', () => {
  const g = mk(); g.fryStart(); assert.equal(g.fryLift(0), false);
  g.fry[0].t = 7; g.fryLift(0); assert.equal(g.balls, 1);
  g.fryStart(); g.fry[0].t = 60; g.fryLift(0); assert.equal(g.balls, 1);
});
test('吃霸王餐：抓到才有錢', () => {
  const g = mk(); seat(g, {}, { who: 'thief' }); g.boards[0] = { skin: true, powder: 1, scoops: ['taro'], rolled: true };
  g.serve(0); assert.equal(g.revenue, 0); g.serve(0); assert.equal(g.revenue, 90);
});
test('無限模式氣走三位就結束', () => { const g = mk({ mode: 'endless' }); while (!g.over && g.t < 600) g.tick(0.05); assert.equal(g.lost, 3); });
test('搶單賽可以打完，客人不會走掉', () => {
  for (const target of [5, 20]) {
    const g = mk({ mode: 'race', target, cfg: config(PK_UPGRADES) }); let n = 0;
    while (!g.over && g.t < 900) { g.tick(0.05); if (++n % 14 === 0) perform(g, suggest(g)); }
    assert.equal(g.served, target); assert.equal(g.lost, 0);
  }
});
test('限時賽準時結束', () => { const g = mk({ mode: 'timed', dur: 60 }); while (!g.over) g.tick(0.05); assert.ok(g.t < 60.1); });
test('每一天用普通手速加上升級都過得了關', () => {
  for (let d = 0; d < 15; d++) {
    const u = d > 9 ? { blade: 2, board: 1, fan: 1, recipe: 1 } : d > 4 ? { blade: 1, board: 1 } : {};
    const avg = [1, 2, 3, 4, 5, 6].reduce((s, x) => s + simulate(d, u, 0.7, x * 31).revenue, 0) / 6;
    assert.ok(avg >= DAYS[d].goal, `第 ${d + 1} 天 ${avg}/${DAYS[d].goal}`);
  }
});
test('需要的圖都在', () => {
  const f = [...ACH.map((a) => `badge/${a.id}`), ...Object.keys(UPGRADES).map((k) => `up/${k}`), ...Object.keys(ING).map((k) => `ing/${k}`), ...[...CUSTOMERS, 'star', 'thief'].flatMap((c) => ['ok', 'happy', 'mad'].map((m) => `cust/${c}-${m}`))];
  for (const p of f) assert.ok(existsSync(new URL(`../assets/${p}.svg`, import.meta.url)), p);
  assert.equal(new Set(ACH.map((a) => a.id)).size, ACH.length);
});
