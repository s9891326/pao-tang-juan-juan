// 遊戲資料：食材、天數、升級、成就。要調數值改這裡，改完跑 npm test。
export const SCOOPS = ['taro', 'peanut', 'pineapple'];
export const EXTRAS = ['cilantro', 'mochi', 'milk'];
export const DRINKS = ['tea', 'melon'];
export const ING = {
  skin: { name: '餅皮', key: 'A' }, powder: { name: '花生粉', key: 'S' },
  taro: { name: '芋頭冰', key: 'D' }, peanut: { name: '花生冰', key: 'F' }, pineapple: { name: '鳳梨冰', key: 'G' },
  cilantro: { name: '香菜', key: 'Z' }, mochi: { name: '麻糬', key: 'X' }, milk: { name: '煉乳', key: 'C' },
  balls: { name: '地瓜球', key: 'R' }, tea: { name: '青草茶', key: 'N' }, melon: { name: '冬瓜茶', key: 'M' },
};
export const PRICE = { base: 30, powder: 5, scoop: 10, cilantro: 5, mochi: 10, milk: 10, balls: 25, tea: 20, melon: 20 };
export const CUSTOMERS = ['granny', 'student', 'uncle', 'office', 'kid', 'tourist', 'monk', 'biker'];
export const CUST_NAME = { granny: '菜市場阿嬤', student: '放學的同學', uncle: '隔壁大叔', office: '加班上班族', kid: '缺牙弟弟', tourist: '背包客', monk: '廟裡師父', biker: '外送員', star: '美食網紅', thief: '可疑的人' };

// 每天解鎖的東西：食材 id，或 cat / star / thief 三種狀況
export const DAYS = [
  { name: '開張大吉', unlock: ['skin', 'powder', 'taro', 'peanut', 'cilantro'], note: '刨花生糖、鋪餅皮、挖冰，捲起來就能賣。' },
  { name: '鳳梨也來了', unlock: ['pineapple'], note: '新口味：鳳梨冰。' },
  { name: '來杯涼的', unlock: ['tea'], note: '青草茶上架。點一下，茶會自己裝滿。' },
  { name: '油鍋開火', unlock: ['balls', 'cat'], note: '地瓜球炸到金黃就要撈，太久會焦。還有，小心街上的橘貓。' },
  { name: '鏡頭對準了', unlock: ['star'], note: '網紅沒耐心，但付兩倍的錢。' },
  { name: '加麻糬', unlock: ['mochi'], note: '麻糬可以加進花生捲。' },
  { name: '冬瓜茶日', unlock: ['melon'], note: '第二桶飲料：冬瓜茶。' },
  { name: '有人想溜', unlock: ['thief'], note: '有人拿了就跑！趕快點他，把錢追回來。' },
  { name: '淋上煉乳', unlock: ['milk'], note: '最後一樣配料：煉乳。' },
  { name: '廟口人潮', unlock: [], note: '客人愈來愈多了。' },
  { name: '放學時間', unlock: [], note: '一群人同時肚子餓。' },
  { name: '豔陽高照', unlock: [], note: '天氣熱，大家都沒耐心。' },
  { name: '電視台來訪', unlock: [], note: '今天網紅特別多。', star: 0.3 },
  { name: '廟會前夕', unlock: [], note: '全鎮都出門了。' },
  { name: '廟會之夜', unlock: [], note: '撐過今晚，你就是老街第一捲。' },
].map((d, i) => ({
  ...d, dur: 90,
  gap: Math.max(4.6, 10.5 - i * 0.5),
  patience: Math.max(24, 48 - i * 1.7),
  goal: [300, 380, 460, 540, 640, 720, 800, 880, 950, 1020, 1080, 1130, 1250, 1300, 1400][i],
}));
export const unlockedAt = (day) => new Set(DAYS.slice(0, day + 1).flatMap((d) => d.unlock));

export const UPGRADES = {
  blade: { name: '鋒利刨刀', desc: '每刨一次出更多花生粉', cost: [200, 500, 1050] },
  fan: { name: '老牌電扇', desc: '客人更有耐心', cost: [300, 700, 1350] },
  board: { name: '第二塊砧板', desc: '可以同時做兩捲', cost: [700] },
  fryer: { name: '大油鍋', desc: '多一個炸籃，也炸得更快', cost: [400, 900] },
  drink: { name: '快速出水', desc: '飲料裝得更快、多備一杯', cost: [300, 750] },
  recipe: { name: '祖傳配方', desc: '每支花生捲多賣一些錢', cost: [450, 1050, 2100] },
  sign: { name: '霓虹招牌', desc: '小費更多', cost: [400, 900, 1800] },
  stool: { name: '加一張椅子', desc: '多接待一位客人', cost: [900] },
};
export const config = (u = {}) => {
  const l = (k) => u[k] || 0;
  return {
    stroke: [230, 165, 120, 85][l('blade')], patience: 1 + 0.14 * l('fan'), boards: 1 + l('board'),
    fry: 2 + l('fryer'), fryTime: [6, 5, 4][l('fryer')], pour: [2.4, 1.6, 0.9][l('drink')], cups: 1 + l('drink'),
    price: 6 * l('recipe'), tip: 1 + 0.4 * l('sign'), seats: 3 + l('stool'), powderCap: 8, burn: 7,
  };
};
// 對戰時大家用一樣的設備
export const PK_UPGRADES = { blade: 2, board: 1, fryer: 1, drink: 1 };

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
