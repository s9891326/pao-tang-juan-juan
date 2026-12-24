// 產生 assets/{ing,ui,up,badge} 的所有 SVG： node tools/art/icons.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ing } from './icons-ing.mjs';
import { ui } from './icons-ui.mjs';
import { up } from './icons-up.mjs';
import { badge } from './icons-badge.mjs';

// 實測未置中前的留白 [左,上,右,下]；不足 3px 者在此縮放置中
const BOUNDS = {
  'ing/balls': [13, 3, 13, 0], 'ing/cilantro': [3, 2, 3, 0], 'ing/milk': [5, 1, 3, 2], 'ing/peanut': [1, 5, 5, 6],
  'ing/pineapple': [1, 8, 4, 6], 'ing/tea': [19, 0, 17, 4], 'ui/favicon': [9, 2, 9, 1],
  'ui/fire': [4, 1, 3, 1], 'ui/lock': [7, 0, 7, 2], 'ui/moon': [4, 4, 1, 3], 'ui/mute': [2, 6, 0, 6], 'ui/shop': [2, 4, 2, 1],
  'up/blade': [2, 3, 1, 3], 'up/drink': [3, 2, 3, 0], 'up/fan': [3, 0, 2, 2], 'up/fryer': [4, 0, 4, 2],
  'up/recipe': [11, 4, 11, 1], 'up/sign': [2, 1, 1, 0],
};
function fit(key, px, body) {
  const m = BOUNDS[key];
  if (!m) return body;
  const [l, t, r, b] = m, w = px - l - r, h = px - t - b, k = Math.min(1, (px - 7) / w, (px - 7) / h);
  const f = (v) => +v.toFixed(3);
  return `<g transform="translate(${f(px / 2 - k * (l + w / 2))} ${f(px / 2 - k * (t + h / 2))}) scale(${f(k)})">${body}</g>`;
}

const root = fileURLToPath(new URL('../../assets/', import.meta.url));
for (const [dir, size, set] of [['ing', 96, ing], ['ui', 64, ui], ['up', 96, up], ['badge', 128, badge]]) {
  mkdirSync(root + dir, { recursive: true });
  const s = dir === 'ui' ? null : size;
  for (const [name, body] of Object.entries(set)) {
    const px = name === 'pattern' ? 160 : (s ?? 64);
    writeFileSync(`${root}${dir}/${name}.svg`,
      `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${px} ${px}" stroke-linejoin="round" stroke-linecap="round">${fit(`${dir}/${name}`, px, body)}</svg>\n`);
  }
  console.log(dir, Object.keys(set).length);
}
