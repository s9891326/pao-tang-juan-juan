import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ACH, CUSTOMERS, DAYS, ING, PK_UPGRADES, UPGRADES, config, unlockedAt } from '../js/data.js';
import { Game, drinkKind, makeOrder, perform, recipeKey, suggest } from '../js/game.js';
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
    for (const it of o.items) if (it.type !== 'roll') assert.ok(m.has(it.type));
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
  g.fry[0].t = 7; g.fryLift(0); assert.equal(g.shelf.length, 1);
  g.fryStart(); g.fry[0].t = 60; g.fryLift(0); assert.equal(g.shelf.length, 1);
});
test('吃霸王餐：抓到才有錢', () => {
  const g = mk(); seat(g, {}, { who: 'thief' }); g.boards[0] = { skin: true, powder: 1, scoops: ['taro'], rolled: true };
  g.deliver({ type: 'roll', b: 0 }, 0); assert.equal(g.revenue, 0); g.catchThief(0); assert.equal(g.revenue, 90);
});
const pourTo = (g, i, amount) => { g.hold(i, true, amount); while (g.flow[i] != null) g.tick(0.02); };
test('飲料：要裝到線、冰塊對、有蓋才能送', () => {
  const g = mk(); seat(g, {}); g.seats[0].items = [{ type: 'tea', ice: true, done: false }];
  assert.equal(g.hold(0, true), false); g.placeCup(0); g.topCup('ice', 0);
  pourTo(g, 0, 0.4); assert.equal(g.deliver({ type: 'cup', i: 0 }, 0), false); assert.equal(g.wrong, 0);
  pourTo(g, 0, 0.9); assert.equal(drinkKind(g.cups[0]), 'tea');
  assert.equal(g.deliver({ type: 'cup', i: 0 }, 0), false); g.topCup('lid', 0);
  assert.ok(g.deliver({ type: 'cup', i: 0 }, 0)); assert.equal(g.cups[0], null);
});
test('飲料：各半要換邊裝，按太久會滿出來', () => {
  const g = mk(); g.placeCup(0); pourTo(g, 0, 0.45); g.moveCup(0, 1); pourTo(g, 1, 0.9); assert.equal(drinkKind(g.cups[1]), 'mix');
  g.placeCup(0); g.hold(0, true); for (let i = 0; i < 100; i++) g.tick(0.05); assert.ok(g.cups[0].spill); assert.equal(g.topCup('lid', 0), false);
});
test('梅粉要跟點單一樣', () => {
  const g = mk(); seat(g, {}); g.seats[0].items = [{ type: 'balls', plum: true, done: false }]; g.shelf.push({ plum: false });
  assert.equal(g.match({ type: 'balls', k: 0 }, g.seats[0]), null); g.addPlum(0); assert.ok(g.deliver({ type: 'balls', k: 0 }, 0));
});
test('橘貓：霸佔砧板，點三下趕走有賞金，太慢會吃掉', () => {
  const g = mk({ mode: 'day' }); g.boards[0].skin = true; g.catIn = 0; g.tick(0.05); assert.equal(g.cat.b, 0);
  assert.equal(g.add('taro', 0), false); g.shoo(); g.shoo(); assert.ok(g.cat); g.shoo(); assert.equal(g.cat, null); assert.equal(g.revenue, g.cfg.catPay); assert.ok(g.add('taro', 0));
  g.catIn = 0; g.tick(0.05); for (let i = 0; i < 130; i++) g.tick(0.05); assert.equal(g.boards[0].skin, false);
});
test('每一級升級都有差別，舊存檔的等級也能用', () => {
  for (const [k, u] of Object.entries(UPGRADES)) for (let i = 1; i <= u.cost.length; i++) assert.notDeepEqual(config({ [k]: i }), config({ [k]: i - 1 }), `${k} ${i}`);
  assert.deepEqual(config({ blade: 99 }), config({ blade: 5 }));
});
test('四個座位坐滿後，其他人會排隊', () => {
  const g = mk({ gap: 2, patience: 999 }); while (g.t < 40) g.tick(0.05);
  assert.ok(g.seats.every(Boolean)); assert.equal(g.queue.length, g.cfg.queue);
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
    const avg = [1, 2, 3, 4, 5, 6].reduce((s, x) => s + simulate(d, u, 0.95, x * 31).revenue, 0) / 6;
    assert.ok(avg >= DAYS[d].goal, `第 ${d + 1} 天 ${avg}/${DAYS[d].goal}`);
  }
});
test('需要的圖都在', () => {
  const extra = ['ing/rawballs', 'ui/hand', ...['spoon', 'milkcan', 'shaker', 'balls-plum', 'cup-ice', 'cup-lid', 'cup-empty', 'cupstack', 'icebucket', 'lids'].map((x) => `station/${x}`)];
  const f = [...extra, ...ACH.map((a) => `badge/${a.id}`), ...Object.keys(UPGRADES).map((k) => `up/${k}`), ...Object.keys(ING).map((k) => `ing/${k}`), ...[...CUSTOMERS, 'star', 'thief'].flatMap((c) => ['ok', 'happy', 'mad'].map((m) => `cust/${c}-${m}`))];
  for (const p of f) assert.ok(existsSync(new URL(`../assets/${p}.svg`, import.meta.url)), p);
  assert.equal(new Set(ACH.map((a) => a.id)).size, ACH.length);
});
