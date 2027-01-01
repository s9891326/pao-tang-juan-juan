// 遊戲資料：食材、天數、升級、成就。要調數值改這裡，改完跑 npm test。
export const SCOOPS = ['taro', 'peanut', 'pineapple', 'strawberry', 'sesame'];
export const EXTRAS = ['cilantro', 'mochi', 'milk'];
export const DRINKS = ['tea', 'melon'];   // 順序＝飲料機左右兩個龍頭
export const ING = {
  skin: { name: '餅皮' }, powder: { name: '花生粉' },
  taro: { name: '芋頭冰' }, peanut: { name: '花生冰' }, pineapple: { name: '鳳梨冰' }, strawberry: { name: '草莓冰' }, sesame: { name: '芝麻冰' },
  cilantro: { name: '香菜' }, mochi: { name: '麻糬' }, milk: { name: '煉乳' },
  balls: { name: '地瓜球' }, plum: { name: '梅粉' },
  tea: { name: '青草茶' }, melon: { name: '冬瓜茶' }, mix: { name: '青草冬瓜' }, ice: { name: '冰塊' }, lid: { name: '杯蓋' },
};
export const PRICE = { base: 30, powder: 5, scoop: 10, cilantro: 5, mochi: 10, milk: 10, balls: 25, plum: 5, tea: 25, melon: 25, mix: 35 };
// 裝到 FILL.line 自動停；FILL.min 以上算裝好
export const FILL = { min: 0.78, line: 0.9 };
export const CUSTOMERS = ['granny', 'student', 'uncle', 'office', 'kid', 'tourist', 'monk', 'biker'];
export const CUST_NAME = { granny: '菜市場阿嬤', student: '放學的同學', uncle: '隔壁大叔', office: '加班上班族', kid: '缺牙弟弟', tourist: '背包客', monk: '廟裡師父', biker: '外送員', star: '美食網紅', thief: '可疑的人' };

// 每天解鎖的東西：食材 id，或 cat / star / thief 三種狀況。每次只多教一件事。
const GOALS = [500, 580, 600, 600, 650, 680, 710, 740, 760, 780, 800, 830, 870, 900, 950, 1000, 1000, 1150, 1100, 950, 1300, 1000, 1050, 1050, 1150];
export const DAYS = [
  { name: '開張大吉', unlock: ['skin', 'powder', 'taro', 'peanut', 'cilantro'], note: '刨花生糖，照泡泡把料一樣一樣點上去，點餅皮捲起來，再拖給客人。' },
  { name: '鳳梨也來了', unlock: ['pineapple'], note: '新口味：鳳梨冰。中午會有一波人潮，先把花生粉刨好。' },
  { name: '來杯涼的', unlock: ['tea'], note: '飲料機來了！點一下龍頭就會自動裝滿一杯，裝好拖給客人。' },
  { name: '油鍋開火', unlock: ['balls', 'cat'], note: '點「生的」下鍋，炸到金黃再點一下撈起，太久會焦。橘貓會跳上砧板霸位，連點牠 3 下趕走！' },
  { name: '加冰去冰', unlock: ['ice', 'star'], note: '泡泡裡有冰塊圖案才加冰，加了就拿不出來。今天還有網紅，沒耐心但付兩倍。' },
  { name: '加麻糬', unlock: ['mochi'], note: '麻糬上架。從今天起，有人會一次買兩捲一樣的，看清楚 ×2。' },
  { name: '冬瓜茶日', unlock: ['melon'], note: '右邊的龍頭開通了：冬瓜茶。別點錯邊。' },
  { name: '梅粉與怪客', unlock: ['plum', 'thief'], note: '有梅粉圖案的地瓜球，點一下梅粉罐才能送。有人拿了就跑！點他，把錢追回來。' },
  { name: '外帶要封蓋', unlock: ['lid'], note: '從今天起，每杯飲料都要蓋上杯蓋，沒蓋會被扣錢。蓋上就不能再加料。' },
  { name: '淋上煉乳', unlock: ['milk'], note: '最後一樣配料：煉乳。看清楚誰要加。' },
  { name: '青草冬瓜各半', unlock: ['mix'], note: '隱藏菜單：從今天起龍頭點一下是半杯。兩邊各點一下就是各半，同一邊點兩下是整杯。' },
  { name: '豔陽高照', unlock: [], note: '天氣熱，大家都沒耐心。' },
  { name: '電視台來訪', unlock: [], note: '今天網紅特別多。', star: 0.3 },
  { name: '廟會前夕', unlock: [], note: '全鎮都出門了。' },
  { name: '廟會之夜', unlock: [], note: '撐過今晚，你就是老街第一捲。' },
  // 第二章：全台巡迴。mod 會改當天的設備或客人，twist 是畫面上的天氣
  { name: '大湖草莓季', unlock: ['strawberry'], note: '推著攤車出門了！第一站：大湖。新口味草莓冰上架。' },
  { name: '九份下雨天', unlock: [], note: '花生粉受潮，盤子只能放平常的一半。要用多少刨多少。', twist: 'rain', mod: { powderCap: 0.5 } },
  { name: '遊覽車到了', unlock: [], note: '清境的停車場。今天有三台遊覽車，人潮會來三波。', rushes: 3 },
  { name: '西港芝麻田', unlock: ['sesame'], note: '最後一種冰：黑芝麻。和花生冰別看錯，芝麻是灰黑色的。' },
  { name: '停電的夜晚', unlock: [], note: '整條街停電。油鍋和飲料機都變慢，早點先做起來放。', twist: 'dark', mod: { pour: 1.8, fryTime: 1.7 } },
  { name: '網紅大會師', unlock: [], note: '今天將近一半是網紅。付兩倍，但耐心很短。', star: 0.45 },
  { name: '猴硐貓村', unlock: [], note: '這裡的貓比人多。顧好砧板，趕貓也有賞金。', mod: { catGap: 0.3 } },
  { name: '大胃王比賽', unlock: [], note: '大部分的客人都一次買兩三捲一樣的。', many: 0.6 },
  { name: '颱風前夕', unlock: [], note: '風大雨大，粉盤減半，想溜的人也變多了。', twist: 'rain', thief: 0.25, mod: { powderCap: 0.5 } },
  { name: '跨年第一攤', unlock: [], note: '全台灣的人都來了。四波人潮、網紅、貓咪，一次全到。', twist: 'night', rushes: 4, star: 0.2, many: 0.3, mod: { catGap: 0.6 } },
].map((d, i) => ({
  ...d, dur: 100,
  gap: i < 15 ? Math.max(3.6, 8.5 - i * 0.45) : 3.5 - (i - 15) * 0.05,
  patience: Math.max(i < 15 ? 58 : 50, 74 - i * 1.6),
  goal: GOALS[i],
}));
export const CHAPTERS = [{ name: '第一章　老街開張', from: 0 }, { name: '第二章　全台巡迴', from: 15 }];
/** 把當天的狀況套到設備上 */
export const applyMod = (cfg, mod = {}) => {
  const c = { ...cfg };
  for (const [k, v] of Object.entries(mod)) c[k] = k === 'powderCap' ? Math.max(2, Math.round(c[k] * v)) : c[k] * v;
  return c;
};
/** 某一天要交給 Game 的設定；營業和測試用的機器人共用 */
export const dayOptions = (day, ups) => {
  const D = DAYS[day];
  return { mode: 'day', menu: unlockedAt(day), cfg: applyMod(config(ups), D.mod), dur: D.dur, gap: D.gap, patience: D.patience, level: Math.min(day, 17), starRate: D.star ?? 0.1, thiefRate: D.thief ?? 0.08, manyRate: D.many ?? null, rushes: D.rushes ?? 1 };
};
export const unlockedAt = (day) => new Set(DAYS.slice(0, day + 1).flatMap((d) => d.unlock));

export const UPGRADES = {
  blade: { name: '鋒利刨刀', desc: '每刨一次出更多花生粉', cost: [150, 350, 700, 1300, 2200] },
  tray: { name: '大粉盤', desc: '花生粉可以多備 2 份', cost: [200, 500, 1000] },
  board: { name: '加一塊砧板', desc: '可以同時多做一捲', cost: [700, 2400] },
  glove: { name: '快手手套', desc: '更容易拿到「神速」，獎金也更多', cost: [250, 600, 1200] },
  fryer: { name: '大油鍋', desc: '炸籃更多、炸得更快', cost: [350, 800, 1600] },
  timer: { name: '油鍋定時器', desc: '地瓜球炸好後更不容易焦', cost: [200, 450, 900] },
  drink: { name: '快速出水', desc: '龍頭出水更快', cost: [250, 600, 1200, 2000] },
  fan: { name: '老牌電扇', desc: '客人更有耐心', cost: [250, 550, 1000, 1700, 2600] },
  stool: { name: '候位椅', desc: '隊伍排得更長，客人也更有耐心', cost: [400, 900, 1700] },
  flyer: { name: '發傳單', desc: '客人來得更快', cost: [300, 800, 1600] },
  recipe: { name: '祖傳配方', desc: '每支花生捲多賣 6 元', cost: [400, 900, 1600, 2500, 3600] },
  sign: { name: '霓虹招牌', desc: '小費更多', cost: [350, 800, 1400, 2200, 3200] },
  radio: { name: '懷舊收音機', desc: '連續滿意的加成更高', cost: [300, 800, 1600] },
  charm: { name: '貓咪零食', desc: '橘貓更少來，趕走的賞金更多', cost: [200, 500, 1000] },
};
export const config = (u = {}) => {
  const l = (k) => Math.min(u[k] || 0, UPGRADES[k].cost.length);
  return {
    stroke: [230, 180, 145, 115, 92, 72][l('blade')], powderCap: 8 + 2 * l('tray'), boards: 1 + l('board'), fastAt: 0.72 - 0.07 * l('glove'), fastPay: 10 + 5 * l('glove'),
    fry: [2, 3, 4, 4][l('fryer')], fryTime: [6, 5, 4, 3][l('fryer')], burn: 7 + 3 * l('timer'),
    pour: [2.2, 1.8, 1.5, 1.2, 0.9][l('drink')],
    patience: 1 + 0.1 * l('fan') + 0.06 * l('stool'), queue: 4 + l('stool'), flow: 1 - 0.1 * l('flyer'), seats: 5,
    price: 6 * l('recipe'), tip: 1 + 0.3 * l('sign'), combo: 2 + l('radio'), catGap: 1 + 0.35 * l('charm'), catPay: 15 + 10 * l('charm'),
  };
};
// 對戰時大家用一樣的設備
export const PK_UPGRADES = { blade: 3, board: 1, fryer: 1, drink: 2 };

// 挑戰：大家用同一套設備，和升級無關。need 是要達成的數字，count 從 Game 取目前進度；breaks 成立就立刻失敗
const CH_UPS = { blade: 2, board: 1, tray: 1, fryer: 1, drink: 2, fan: 1 };
export const CHALLENGES = [
  { id: 'clean', name: '一次都不能錯', desc: '連續做對 9 位。送錯或氣走一位就結束。', need: 9, unit: '位', count: (g) => g.served, breaks: (g) => g.wrong > 0 || g.lost > 0, day: 8, dur: 200, gap: 9, level: 5, prize: 300 },
  { id: 'one', name: '只有一塊砧板', desc: '120 秒內賺到 850 元，砧板只有一塊。', need: 850, unit: '元', count: (g) => g.revenue, day: 10, dur: 120, gap: 4, ups: { board: 0 }, prize: 300 },
  { id: 'dry', name: '現刨現賣', desc: '粉盤只放得下 2 份花生粉，服務 9 位。', need: 9, unit: '位', count: (g) => g.served, day: 10, dur: 130, gap: 4.5, level: 4, set: { powderCap: 2 }, prize: 350 },
  { id: 'cats', name: '貓貓大軍', desc: '貓咪一隻接一隻。趕走 10 隻，還要服務 5 位。', need: 15, unit: '', count: (g) => Math.min(10, g.shooed) + Math.min(5, g.served), day: 9, level: 4, dur: 130, gap: 5, set: { catGap: 0.18 }, prize: 350 },
  { id: 'police', name: '今天都是怪客', desc: '抓到 5 個想溜的人。', need: 5, unit: '人', count: (g) => g.caughtN, day: 9, dur: 130, gap: 4, level: 4, thief: 0.7, prize: 350 },
  { id: 'dark', name: '摸黑營業', desc: '全程停電，油鍋和飲料機很慢。服務 9 位。', need: 9, unit: '位', count: (g) => g.served, day: 11, level: 4, dur: 150, gap: 5, twist: 'dark', mod: { pour: 1.8, fryTime: 1.7 }, prize: 400 },
  { id: 'combo', name: '神速連發', desc: '拿到 4 次「神速」。單子簡單，點單一來就要動手。', need: 4, unit: '次', count: (g) => g.fastN, day: 2, level: 1, dur: 130, gap: 6, prize: 450 },
  { id: 'mad', name: '人潮不會停', desc: '從頭到尾都是人潮，所有配料都上。服務 8 位，氣走 5 位就失敗。', need: 8, unit: '位', count: (g) => g.served, breaks: (g) => g.lost >= 5, day: 24, level: 5, dur: 150, gap: 2.6, star: 0.15, prize: 600 },
];
export const challengeOptions = (c) => ({
  mode: 'day', menu: unlockedAt(c.day), cfg: { ...applyMod(config({ ...CH_UPS, ...c.ups }), c.mod), ...c.set },
  dur: c.dur, gap: c.gap, patience: 62, level: c.level ?? 9, starRate: c.star ?? 0.08, thiefRate: c.thief ?? 0.06, challenge: c,
});

// stat：看累計數字；其餘由事件直接解鎖
export const ACH = [
  { id: 'first', tier: 1, name: '第一捲', desc: '賣出第一支花生捲', stat: 'rolls', n: 1 },
  { id: 'serve50', tier: 1, name: '小有名氣', desc: '累計服務 50 位客人', stat: 'served', n: 50 },
  { id: 'combo10', tier: 1, name: '手感來了', desc: '連續 10 位客人都滿意', stat: 'bestCombo', n: 10 },
  { id: 'day5', tier: 1, name: '站穩腳步', desc: '完成第 5 天', stat: 'dayDone', n: 5 },
  { id: 'burnt', tier: 1, name: '炭烤地瓜球', desc: '把地瓜球炸到焦掉', stat: 'burnt', n: 1 },
  { id: 'cat', tier: 1, name: '貓咪剋星', desc: '趕走偷吃的橘貓 10 次', stat: 'cats', n: 10 },
  { id: 'thief', tier: 1, name: '別想吃霸王餐', desc: '抓到 5 個想溜的人', stat: 'thieves', n: 5 },
  { id: 'pkplay', tier: 1, name: '下戰帖', desc: '打完一場連線對戰', stat: 'pkPlayed', n: 1 },
  { id: 'serve300', tier: 2, name: '大排長龍', desc: '累計服務 300 位客人', stat: 'served', n: 300 },
  { id: 'day10', tier: 2, name: '老街名店', desc: '完成第 10 天', stat: 'dayDone', n: 10 },
  { id: 'crispy', tier: 2, name: '金黃酥脆', desc: '連續撈起 30 份沒焦的地瓜球', stat: 'crispBest', n: 30 },
  { id: 'shave', tier: 2, name: '刨到手痠', desc: '累計刨出 500 份花生粉', stat: 'shaved', n: 500 },
  { id: 'nocilantro', tier: 2, name: '香菜守門員', desc: '做對 40 支不要香菜的花生捲', stat: 'noCilantro', n: 40 },
  { id: 'cilantro', tier: 2, name: '香菜信徒', desc: '賣出 100 支加香菜的花生捲', stat: 'cilantro', n: 100 },
  { id: 'influencer', tier: 2, name: '上熱門了', desc: '讓 8 位網紅滿意離開', stat: 'stars', n: 8 },
  { id: 'perfect', tier: 2, name: '零負評', desc: '第 3 天以後，一整天沒有送錯也沒有氣走客人' },
  { id: 'pkwin', tier: 2, name: '捲贏了', desc: '贏得一場連線對戰', stat: 'pkWon', n: 1 },
  { id: 'combo25', tier: 3, name: '停不下來', desc: '連續 25 位客人都滿意', stat: 'bestCombo', n: 25 },
  { id: 'day15', tier: 3, name: '老街第一捲', desc: '完成廟會之夜', stat: 'dayDone', n: 15 },
  { id: 'speed', tier: 3, name: '神之手', desc: '客人點了兩樣以上，4 秒內全部送齊' },
  { id: 'rich', tier: 3, name: '花生大亨', desc: '累計賺到 10,000 元', stat: 'earned', n: 10000 },
  { id: 'upgrades', tier: 3, name: '全套升級', desc: '買齊所有設備', stat: 'upgrades', n: Object.values(UPGRADES).reduce((s, u) => s + u.cost.length, 0) },
  { id: 'berry', tier: 1, name: '莓完莓了', desc: '賣出 30 支有草莓冰的花生捲', stat: 'berry', n: 30 },
  { id: 'sesame', tier: 1, name: '芝麻開門', desc: '賣出 30 支有芝麻冰的花生捲', stat: 'sesame', n: 30 },
  { id: 'challenge', tier: 1, name: '接受挑戰', desc: '完成任一個挑戰', stat: 'challenges', n: 1 },
  { id: 'day20', tier: 2, name: '巡迴到一半', desc: '完成第 20 天', stat: 'dayDone', n: 20 },
  { id: 'many', tier: 2, name: '大胃王認證', desc: '服務 15 位一次買兩捲以上的客人', stat: 'manyRolls', n: 15 },
  { id: 'day25', tier: 3, name: '全台第一捲', desc: '完成跨年第一攤', stat: 'dayDone', n: 25 },
  { id: 'chall', tier: 3, name: '沒在怕的', desc: '完成全部 8 個挑戰', stat: 'challenges', n: 8 },
  { id: 'endless', tier: 3, name: '不打烊', desc: '無限模式一次服務 60 位客人', stat: 'endlessBest', n: 60 },
  { id: 'pkking', tier: 3, name: '捲王', desc: '贏得 10 場連線對戰', stat: 'pkWon', n: 10 },
];
