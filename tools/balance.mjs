// 用機器人跑每一天，看目標訂得合不合理。node tools/balance.mjs
import { CHALLENGES, DAYS, UPGRADES, challengeOptions, dayOptions } from '../js/data.js';
import { Game, suggest, perform } from '../js/game.js';

export function simulate(day, ups, delay, seed) {
  return play(new Game({ ...dayOptions(day, ups), seed }), delay);
}
export const challenge = (c, delay, seed) => play(new Game({ ...challengeOptions(c), seed }), delay);
function play(g, delay) {
  let next = 0.5;
  while (!g.over && g.t < 300) { g.tick(0.05); if (g.t >= next) { const s = suggest(g); perform(g, s); next = g.t + delay * (s?.act === 'shave' ? 1.4 : 1); } }
  return g;
}
const ORDER = ['blade', 'board', 'recipe', 'tray', 'sign', 'fan', 'drink', 'radio', 'fryer', 'stool', 'flyer', 'glove', 'timer', 'charm'];
if (process.argv[1].endsWith('balance.mjs')) for (const delay of [0.7, 0.95, 1.2, 1.5]) {
  const ups = {}; let coins = 0; const row = [];
  for (let d = 0; d < DAYS.length; d++) {
    const runs = Array.from({ length: 20 }, (_, s) => simulate(d, ups, delay, s * 77 + d));
    const avg = Math.round(runs.reduce((s, g) => s + g.revenue, 0) / 20);
    const lost = (runs.reduce((s, g) => s + g.lost, 0) / 20).toFixed(1);
    coins += avg;
    for (let again = true; again;) { again = false; for (const k of ORDER) { const c = UPGRADES[k].cost[ups[k] || 0]; if (c && c <= coins) { coins -= c; ups[k] = (ups[k] || 0) + 1; again = true; break; } } }
    row.push(`${avg}/${DAYS[d].goal}(${lost})`);
  }
  console.log(`動作間隔 ${delay}s:`, row.join(' '));
}
if (process.argv[1].endsWith('balance.mjs')) for (const c of CHALLENGES) console.log(c.name, [0.7, 0.95, 1.2, 1.5].map((d) => `${d}s 過關 ${Array.from({ length: 20 }, (_, s) => challenge(c, d, s * 91 + 3).won).filter(Boolean).length}/20`).join('  '));
