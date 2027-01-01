// 第二章的圖：草莓、黑芝麻兩種冰，以及新徽章。由既有的圖改色、疊零件產生，畫風才會一致。
// node tools/art/extra.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const at = (p) => new URL(`../../assets/${p}.svg`, import.meta.url);
const read = (p) => readFileSync(at(p), 'utf8');
const INK = '#3B2340';

const hsl = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
  const h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l];
};
const hex = (h, s, l) => '#' + [0, 8, 4].map((n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }).join('').toUpperCase();
/** 只換芋頭的紫色，輪廓和白色反光不動 */
const recolor = (svg, f) => svg.replace(/#[0-9A-Fa-f]{6}/g, (c) => { if (c.toUpperCase() === INK || /^#F{6}$/i.test(c)) return c; const [h, s, l] = hsl(c); return h > 240 && h < 290 ? hex(...f(s, l)) : c; });
const FLAVOUR = {
  strawberry: (s, l) => [350, Math.min(1, s * 1.5), Math.min(0.97, l * 1.02 + 0.03)],
  sesame: (s, l) => [265, s * 0.16, l * 0.62],
};
const berry = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k}) rotate(14)" stroke="${INK}" stroke-width="${3.4 / k}" stroke-linejoin="round"><path d="M0 24C-15 15 -21 1 -16 -8C-11 -15 11 -15 16 -8C21 1 15 15 0 24Z" fill="#E8384F"/><path d="M-15 -9L-7 -12L-9 -20L0 -14L9 -20L7 -12L15 -9L6 -5L0 -8L-6 -5Z" fill="#5DB04F"/><g fill="#FFE08A" stroke="none"><ellipse cx="-7" cy="2" rx="1.6" ry="2.4"/><ellipse cx="6" cy="1" rx="1.6" ry="2.4"/><ellipse cx="0" cy="9" rx="1.6" ry="2.4"/><ellipse cx="-4" cy="15" rx="1.4" ry="2"/><ellipse cx="7" cy="11" rx="1.4" ry="2"/></g></g>`;
const seeds = (list, k) => list.map(([x, y, a], i) => `<ellipse cx="${x}" cy="${y}" rx="${2.6 * k}" ry="${1.5 * k}" transform="rotate(${a} ${x} ${y})" fill="${i % 3 ? '#FFF4DC' : '#1E1626'}"/>`).join('');
const DECOR = {
  strawberry: { ing: berry(72, 70, 0.95), scoop: seeds([[24, 27, 20], [40, 17, -30], [47, 33, 60], [33, 38, 10]], 0.7) },
  sesame: { ing: seeds([[38, 30, 20], [56, 26, -40], [66, 42, 70], [30, 48, -20], [48, 42, 10], [60, 56, 35], [40, 68, -50], [70, 66, 15]], 1.35), scoop: seeds([[24, 24, 20], [38, 15, -30], [47, 29, 60], [31, 33, 10], [40, 46, -40], [20, 42, 30]], 0.95) },
};
for (const id of Object.keys(FLAVOUR)) for (const [from, to, d] of [['ing/taro', `ing/${id}`, DECOR[id].ing], ['station/scoop-taro', `station/scoop-${id}`, DECOR[id].scoop]])
  writeFileSync(at(to), recolor(read(from), FLAVOUR[id]).replaceAll('taro', id).replace(/<\/svg>\s*$/, `${d}</svg>\n`));

// ---- 徽章：沿用原本的瓶蓋外框，中間放遊戲裡的圖 ----
const frame = (tier) => read(`badge/${['', 'first', 'serve300', 'day15'][tier]}`).match(/^<svg[^>]*>(?:<path[^>]*>)(?:<circle[^>]*>){2}(?:<path[^>]*>){2}/)?.[0];
let uid = 0;
const put = (p, x, y, w, h = w, rot = 0) => {
  const pre = `x${uid++}-`, s = read(p), [, vw, vh] = s.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  const body = s.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/id="/g, `id="${pre}`).replace(/url\(#/g, `url(#${pre}`).replace(/href="#/g, `href="#${pre}`);
  const k = Math.min(w / vw, h / vh);
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k.toFixed(3)}) translate(${-vw / 2} ${-vh / 2})">${body}</g>`;
};
const BADGE = {
  berry: [1, put('ing/strawberry', 64, 64, 76)],
  sesame: [1, put('ing/sesame', 64, 64, 76)],
  challenge: [1, put('station/planer', 64, 62, 86, 86, -28) + put('ui/star', 90, 88, 34)],
  day20: [2, put('ui/shop', 62, 60, 72) + put('ui/bolt', 92, 88, 36)],
  many: [2, put('station/roll', 64, 44, 76, 76, -8) + put('station/roll', 64, 66, 76, 76, -8) + put('station/roll', 64, 88, 76, 76, -8)],
  day25: [3, put('ui/shop', 64, 72, 74) + put('ui/crown', 64, 32, 42)],
  chall: [3, put('ui/trophy', 64, 62, 72) + put('ui/star', 32, 88, 28) + put('ui/star', 96, 88, 28)],
};
for (const [id, [tier, art]] of Object.entries(BADGE)) { const f = frame(tier); if (!f) throw new Error(`外框格式變了：${id}`); writeFileSync(at(`badge/${id}`), `${f}${art}</svg>\n`); }
console.log('ok');
