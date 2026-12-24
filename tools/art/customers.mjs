// 產生 assets/cust 的 30 個客人 SVG：node tools/art/customers.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { INK } from './customers-lib.mjs';
import { chars } from './customers-chars.mjs';

const out = fileURLToPath(new URL('../../assets/cust/', import.meta.url));
mkdirSync(out, { recursive: true });
for (const [id, c] of Object.entries(chars)) {
  for (const state of ['ok', 'happy', 'mad']) {
    const pre = `cust-${id}-${state}`;
    let red = '';
    if (state === 'mad') {
      const [cx, cy, rx, ry] = c.flushAt;
      red = `<defs><radialGradient id="${pre}-red"><stop offset="0" stop-color="#F0342B" stop-opacity=".62"/><stop offset=".65" stop-color="#F0342B" stop-opacity=".42"/><stop offset="1" stop-color="#F0342B" stop-opacity="0"/></radialGradient></defs>` +
        `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${pre}-red)"/>`;
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 260" width="200" height="260" fill="none" stroke-linejoin="round" stroke-linecap="round">${c.draw(state, red)}</svg>\n`;
    writeFileSync(`${out}${id}-${state}.svg`, svg);
  }
}
console.log('ok', Object.keys(chars).length * 3, INK);
