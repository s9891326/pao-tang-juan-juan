// 遊戲資料：食材、天數、升級、成就。要調數值改這裡，改完跑 npm test。
export const SCOOPS = ['taro', 'peanut', 'pineapple'];
export const EXTRAS = ['cilantro', 'mochi', 'milk'];
export const DRINKS = ['tea', 'melon'];   // 順序＝飲料機左右兩個龍頭
export const ING = {
  skin: { name: '餅皮' }, powder: { name: '花生粉' },
  taro: { name: '芋頭冰' }, peanut: { name: '花生冰' }, pineapple: { name: '鳳梨冰' },
  cilantro: { name: '香菜' }, mochi: { name: '麻糬' }, milk: { name: '煉乳' },
  balls: { name: '地瓜球' }, plum: { name: '梅粉' },
  tea: { name: '青草茶' }, melon: { name: '冬瓜茶' }, mix: { name: '青草冬瓜' }, ice: { name: '冰塊' }, lid: { name: '杯蓋' },
};
export const PRICE = { base: 30, powder: 5, scoop: 10, cilantro: 5, mochi: 10, milk: 10, balls: 25, plum: 5, tea: 25, melon: 25, mix: 35 };
// 飲料要裝到 FILL.min 以上，超過 FILL.max 就滿出來
export const FILL = { min: 0.78, max: 1.08, line: 0.9 };
export const CUSTOMERS = ['granny', 'student', 'uncle', 'office', 'kid', 'tourist', 'monk', 'biker'];
export const CUST_NAME = { granny: '菜市場阿嬤', student: '放學的同學', uncle: '隔壁大叔', office: '加班上班族', kid: '缺牙弟弟', tourist: '背包客', monk: '廟裡師父', biker: '外送員', star: '美食網紅', thief: '可疑的人' };

// 每天解鎖的東西：食材 id，或 cat / star / thief 三種狀況。每次只多教一件事。
const GOALS = [650, 720, 700, 700, 740, 780, 810, 840, 860, 880, 920, 960, 1020, 1050, 1100];
export const DAYS = [
  { name: '開張大吉', unlock: ['skin', 'powder', 'taro', 'peanut', 'cilantro'], note: '刨花生糖，把料一樣一樣拖上砧板，最後在餅皮上橫滑一下捲起來。' },
  { name: '鳳梨也來了', unlock: ['pineapple'], note: '新口味：鳳梨冰。中午會有一波人潮，先把花生粉刨好。' },
  { name: '來杯涼的', unlock: ['tea'], note: '飲料機來了！拖一個杯子到龍頭下，按住龍頭裝到綠色區再放開。' },
  { name: '油鍋開火', unlock: ['balls', 'cat'], note: '把生地瓜球拖進油鍋，炸到金黃再拖到架上，太久會焦。橘貓會跳上砧板霸位，連點牠 3 下趕走！' },
  { name: '加冰去冰', unlock: ['ice', 'star'], note: '泡泡裡有冰塊圖案才加冰，加了就拿不出來。今天還有網紅，沒耐心但付兩倍。' },
  { name: '加麻糬', unlock: ['mochi'], note: '麻糬上架。從今天起，有人會一次買兩捲一樣的，看清楚 ×2。' },
  { name: '冬瓜茶日', unlock: ['melon'], note: '右邊的龍頭開通了：冬瓜茶。別裝錯邊。' },
  { name: '梅粉與怪客', unlock: ['plum', 'thief'], note: '拿梅粉罐在地瓜球上搖一搖。有人拿了就跑！點他，把錢追回來。' },
  { name: '外帶要封蓋', unlock: ['lid'], note: '從今天起，每杯飲料都要蓋上杯蓋才能送。蓋上就不能再加料。' },
  { name: '淋上煉乳', unlock: ['milk'], note: '拿煉乳罐在餅皮上方來回晃，淋滿為止。' },
  { name: '青草冬瓜各半', unlock: ['mix'], note: '隱藏菜單：先裝半杯青草茶，再把杯子拖到右邊，補半杯冬瓜茶。' },
  { name: '豔陽高照', unlock: [], note: '天氣熱，大家都沒耐心。' },
  { name: '電視台來訪', unlock: [], note: '今天網紅特別多。', star: 0.3 },
  { name: '廟會前夕', unlock: [], note: '全鎮都出門了。' },
  { name: '廟會之夜', unlock: [], note: '撐過今晚，你就是老街第一捲。' },
].map((d, i) => ({
  ...d, dur: 100,
  gap: Math.max(3.6, 5.6 - i * 0.16),
  patience: Math.max(46, 62 - i * 1.1),
  goal: GOALS[i],
}));
export const unlockedAt = (day) => new Set(DAYS.slice(0, day + 1).flatMap((d) => d.unlock));

export const UPGRADES = {
  blade: { name: '鋒利刨刀', desc: '每刨一次出更多花生粉', cost: [150, 350, 700, 1300, 2200] },
  tray: { name: '大粉盤', desc: '花生粉可以多備 2 份', cost: [200, 500, 1000] },
  board: { name: '加一塊砧板', desc: '可以同時多做一捲', cost: [700, 2400] },
  glove: { name: '快手手套', desc: '淋煉乳、搖梅粉、捲餅皮更省力', cost: [250, 600, 1200] },
  fryer: { name: '大油鍋', desc: '炸籃更多、炸得更快', cost: [350, 800, 1600] },
  timer: { name: '油鍋定時器', desc: '地瓜球炸好後更不容易焦', cost: [200, 450, 900] },
  drink: { name: '快速出水', desc: '龍頭出水更快，第 3 級起自動停水', cost: [250, 600, 1200, 2000] },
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
    stroke: [230, 180, 145, 115, 92, 72][l('blade')], powderCap: 8 + 2 * l('tray'), boards: 1 + l('board'), effort: 1 - 0.2 * l('glove'),
    fry: [2, 3, 4, 4][l('fryer')], fryTime: [6, 5, 4, 3][l('fryer')], burn: 7 + 3 * l('timer'),
    pour: [2.2, 1.8, 1.5, 1.2, 0.9][l('drink')], autoStop: l('drink') >= 3,
    patience: 1 + 0.1 * l('fan') + 0.06 * l('stool'), queue: 4 + l('stool'), flow: 1 - 0.1 * l('flyer'), seats: 4,
    price: 6 * l('recipe'), tip: 1 + 0.3 * l('sign'), combo: 2 + l('radio'), catGap: 1 + 0.35 * l('charm'), catPay: 15 + 10 * l('charm'),
  };
};
// 對戰時大家用一樣的設備
export const PK_UPGRADES = { blade: 3, board: 1, fryer: 1, drink: 2 };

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
  { id: 'endless', tier: 3, name: '不打烊', desc: '無限模式一次服務 60 位客人', stat: 'endlessBest', n: 60 },
  { id: 'pkking', tier: 3, name: '捲王', desc: '贏得 10 場連線對戰', stat: 'pkWon', n: 10 },
];
