// A 組美術共用零件（場景與工作台）
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'assets');
export const C = {
  plum: '#3B2340', taro: '#9B7BD4', taroD: '#7453B0', taroL: '#C9B4F0',
  nut: '#D9984A', nutD: '#A9652A', nutL: '#F3C982',
  mint: '#A9DCC8', mintD: '#6DB59D', leaf: '#4FA34A', leafL: '#8FD06B',
  pine: '#FFD042', cream: '#FFF4DC', red: '#E4574A', wood: '#B9783F', woodD: '#8A5229',
  skin: '#FBEBCB', spot: '#E3BE86', white: '#FFFFFF',
};

export function rng(seed) {
  let a = seed >>> 0;
  const f = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.r = (lo, hi) => lo + f() * (hi - lo);
  f.pick = arr => arr[Math.floor(f() * arr.length)];
  return f;
}

export const n = v => +v.toFixed(1);
const attrs = o => Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== false)
  .map(([k, v]) => ` ${k}="${typeof v === 'number' ? n(v) : v}"`).join('');

// 樣式簡寫：s(fill, strokeWidth, strokeColor, extra)
export const s = (fill, w = 0, stroke = C.plum, extra = {}) =>
  ({ fill, ...(w ? { stroke, 'stroke-width': w } : {}), ...extra });

export const path = (d, o) => `<path d="${d}"${attrs(o)}/>`;
export const line = (d, stroke, w, extra = {}) => path(d, { fill: 'none', stroke, 'stroke-width': w, ...extra });
export const ell = (cx, cy, rx, ry, o) => `<ellipse${attrs({ cx, cy, rx, ry, ...o })}/>`;
export const circ = (cx, cy, r, o) => `<circle${attrs({ cx, cy, r, ...o })}/>`;
export const rect = (x, y, width, height, rx, o) => `<rect${attrs({ x, y, width, height, rx: rx || undefined, ...o })}/>`;
export const g = (o, ...kids) => `<g${attrs(o)}>${kids.flat(9).join('')}</g>`;
export const tr = (x, y, rot = 0, sx = 1, sy = sx) =>
  `translate(${n(x)} ${n(y)})${rot ? ` rotate(${n(rot)})` : ''}${sx !== 1 || sy !== 1 ? ` scale(${+sx.toFixed(3)} ${+sy.toFixed(3)})` : ''}`;
export const lin = (id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
export const rad = (id, stops, cx = 0.5, cy = 0.5, r = 0.5) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
export const clip = (id, inner) => `<clipPath id="${id}">${inner}</clipPath>`;

let reuse = null, reusePrefix = '';
export function startReuse(prefix) { reuse = new Map(); reusePrefix = prefix; }
export function use(key, make, transform) {
  if (!reuse.has(key)) {
    const map = reuse; reuse = null;
    const svg = make();
    reuse = map;
    reuse.set(key, { id: `${reusePrefix}-u${reuse.size}`, svg });
  }
  return `<use href="#${reuse.get(key).id}" transform="${transform.replace(/\) /g, ')').replace(/scale\((\S+) \1\)/, 'scale($1)')}"/>`;
}

// ---- 壓縮：路徑改相對座標、相鄰同樣式合併成群組 ----
const num = v => String(+v.toFixed(1)).replace(/^(-?)0\./, '$1.');
const join_ = arr => arr.reduce((a, v) => { const t = num(v); return a + (a && !/[a-zA-Z]$/.test(a) && t[0] !== '-' ? ' ' : '') + t; }, '');
function relPath(d) {
  if (/[aAsSmlhvcqt]/.test(d)) return d; // 已是相對指令者保持原樣
  const toks = d.match(/[MLHVCQTZ]|-?\d*\.?\d+/g);
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, out = '', last = '';
  const r = v => Math.round(v * 10) / 10, take = () => r(+toks[i++]);
  const emit = (c, vals) => {
    const body = join_(vals);
    if (c === last && c !== 'm') out += (body[0] === '-' ? '' : ' ') + body; else out += c + body;
    last = c;
  };
  while (i < toks.length) {
    if (/[A-Z]/.test(toks[i])) cmd = toks[i++];
    if (cmd === 'Z') { out += 'z'; last = 'z'; x = sx; y = sy; continue; }
    if (cmd === 'H') { const nx = take(); emit('h', [nx - x]); x = nx; continue; }
    if (cmd === 'V') { const ny = take(); emit('v', [ny - y]); y = ny; continue; }
    const pairs = { M: 1, L: 1, T: 1, Q: 2, C: 3 }[cmd], vals = [];
    let nx = x, ny = y;
    for (let k = 0; k < pairs; k++) { nx = take(); ny = take(); vals.push(nx - x, ny - y); }
    if (cmd === 'M') { out += 'M' + join_([nx, ny]); last = 'M'; sx = nx; sy = ny; cmd = 'L'; }
    else emit(cmd.toLowerCase(), vals);
    x = nx; y = ny;
  }
  return out;
}
const HOIST = ['fill', 'stroke', 'stroke-width'];
function hoist(svg) {
  const parts = svg.split(/(<[^>]+>)/).filter(Boolean);
  const styleOf = t => /^<(path|rect|circle|ellipse)\b.*\/>$/.test(t)
    ? HOIST.map(a => (t.match(new RegExp(` ${a}="[^"]*"`)) || [''])[0]).join('') : '';
  let out = '';
  for (let i = 0; i < parts.length;) {
    const st = styleOf(parts[i]);
    let j = i + 1;
    while (st && j < parts.length && styleOf(parts[j]) === st) j++;
    const run = parts.slice(i, j);
    if (st && run.length > 1 && st.length * (run.length - 1) > 7) out += `<g${st}>` + run.map(t => HOIST.reduce((a, k) => a.replace(new RegExp(` ${k}="[^"]*"`), ''), t)).join('') + '</g>';
    else out += run.join('');
    i = j;
  }
  return out;
}
export const compact = svg => hoist(svg.replace(/ d="([^"]*)"/g, (_, d) => ` d="${relPath(d).replace(/ -/g, '-')}"`).replace(/<g transform="translate\(0 0\)">/g, '<g>').replace(/#FFFFFF/g, '#fff'));

export function save(rel, w, h, body, defs = '') {
  if (reuse) { defs += [...reuse.values()].map(v => `<g id="${v.id}">${v.svg}</g>`).join(''); reuse = null; }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" stroke-linejoin="round" stroke-linecap="round">${defs ? `<defs>${defs}</defs>` : ''}${[body].flat(9).join('')}</svg>\n`;
  const out = compact(svg);
  const file = join(ROOT, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, out);
  const size = Buffer.byteLength(out);
  console.log(rel.padEnd(30), (size / 1024).toFixed(1) + 'KB', size > 40000 ? '  !!! 超過 40KB' : '');
}

// 不規則圓滑封閉曲線
export function blob(cx, cy, rx, ry, R, jit = 0.08, pts = 10, rot = 0) {
  const P = [];
  for (let i = 0; i < pts; i++) {
    const a = rot + (i / pts) * Math.PI * 2;
    const k = 1 + (R() - 0.5) * 2 * jit;
    P.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return smooth(P);
}
export function smooth(P) {
  const L = P.length;
  let d = `M${n(P[0][0])} ${n(P[0][1])}`;
  for (let i = 0; i < L; i++) {
    const p0 = P[(i - 1 + L) % L], p1 = P[i], p2 = P[(i + 1) % L], p3 = P[(i + 2) % L];
    d += `C${n(p1[0] + (p2[0] - p0[0]) / 6)} ${n(p1[1] + (p2[1] - p0[1]) / 6)} ${n(p2[0] - (p3[0] - p1[0]) / 6)} ${n(p2[1] - (p3[1] - p1[1]) / 6)} ${n(p2[0])} ${n(p2[1])}`;
  }
  return d + 'Z';
}

// 一顆花生仁
export function peanut(x, y, r, rot, fill = C.nutL, sw = 1.6, stroke = C.nutD) {
  if (reuse) return use(`nut${fill}${sw}${stroke}`, () => rawPeanut(0, 0, 5, 0, fill, sw, stroke), tr(x, y, Math.round(rot), r / 5));
  return rawPeanut(x, y, r, rot, fill, sw, stroke);
}
function rawPeanut(x, y, r, rot, fill, sw, stroke) {
  return g({ transform: tr(x, y, rot) },
    ell(0, 0, r * 1.35, r, s(fill, sw, stroke)),
    line(`M${n(-r * .8)} ${n(-r * .35)}Q0 ${n(-r * .8)} ${n(r * .7)} ${n(-r * .4)}`, '#FFF0C4', Math.max(1, r * .28)));
}

// 一片香菜葉（三裂、鋸齒），原點在葉柄
export function cilantro(x, y, size, rot, sw = 2, stroke = C.plum) {
  const k = size / 20;
  if (reuse) {
    const w = +(sw / k).toFixed(1);
    return use(`leaf${w}${stroke}`, () => rawLeaf(0, 0, 20, 0, w, stroke), tr(x, y, Math.round(rot), k));
  }
  return rawLeaf(x, y, size, rot, sw, stroke);
}
function rawLeaf(x, y, size, rot, sw, stroke) {
  const k = size / 20;
  const d = 'M0 0C-3 -3 -10 -2 -12 -6C-9 -7 -12 -11 -10 -13C-7 -12 -6 -14 -5 -12C-9 -17 -5 -20 -3 -18C-3 -23 3 -23 3 -18C6 -21 10 -17 5 -12C7 -14 8 -12 10 -13C13 -11 9 -8 12 -6C10 -2 3 -3 0 0Z';
  return g({ transform: tr(x, y, rot, k) },
    path(d, s(C.leaf, sw / k, stroke)),
    path('M-1 -3C-3 -7 -8 -6 -9 -8C-6 -9 -7 -11 -5 -10L-2 -9C-5 -15 -3 -17 -1 -15C0 -20 3 -17 2 -14Z', { fill: C.leafL }),
    line('M0 4L0 -8M0 -8L-6 -9M0 -8L1 -16M0 -6L6 -9', '#C8EFA0', 1.4 / k));
}

export function sparkle(x, y, r, fill = '#FFFFFF', sw = 0, stroke = C.plum) {
  if (reuse) return use(`star${fill}${sw}${stroke}`, () => rawStar(0, 0, 10, fill, sw, stroke), tr(x, y, 0, r / 10));
  return rawStar(x, y, r, fill, sw, stroke);
}
function rawStar(x, y, r, fill, sw, stroke) {
  const k = r * 0.22;
  return path(`M${n(x)} ${n(y - r)}Q${n(x + k)} ${n(y - k)} ${n(x + r)} ${n(y)}Q${n(x + k)} ${n(y + k)} ${n(x)} ${n(y + r)}Q${n(x - k)} ${n(y + k)} ${n(x - r)} ${n(y)}Q${n(x - k)} ${n(y - k)} ${n(x)} ${n(y - r)}Z`, s(fill, sw, stroke));
}

// 冰淇淋球。以 66x62 為基準，原點左上
export const FLAVORS = {
  taro: { base: '#9B7BD4', dark: '#7453B0', light: '#C9B4F0', bit: ['#6A489F', '#DCCBFA', '#7453B0'] },
  pineapple: { base: '#FFD042', dark: '#E9A11C', light: '#FFEC8E', bit: ['#FFF6B8', '#F2A81D', '#FFF1A0'] },
  peanut: { base: '#C98E50', dark: '#94592A', light: '#E9BD7E', bit: ['#7A431C', '#FFE0A3', '#A9652A'] },
};
export function scoop(flavor, x = 0, y = 0, k = 1, sw = 3.8, seed = 7) {
  if (reuse) return use(`scoop-${flavor}`, () => rawScoop(flavor, 0, 0, 1, 3.8, 7), tr(x, y, 0, k));
  return rawScoop(flavor, x, y, k, sw, seed);
}
function rawScoop(flavor, x, y, k, sw, seed) {
  const f = FLAVORS[flavor], R = rng(seed + flavor.length);
  const body = 'M8 45C3 43 3 37 7 34C6 18 17 5 33 5C49 5 60 18 59 34C63 37 63 43 58 45C61 50 57 55 51 53C49 58 42 59 38 56C35 60 27 59 25 55C20 59 13 57 13 53C8 55 4 50 8 45Z';
  const out = [
    path(body, { fill: f.base }),
    path('M59 34C63 37 63 43 58 45C61 50 57 55 51 53C49 58 42 59 38 56C35 60 27 59 25 55C20 59 13 57 13 53C8 55 4 50 8 45C16 49 22 44 28 47C38 50 49 46 51 38C55 30 52 18 46 10C55 15 60 24 59 34Z', { fill: f.dark }),
    path('M12 30C12 18 21 10 32 10C37 10 40 13 37 16C30 16 23 19 21 27C19 33 12 36 12 30Z', { fill: f.light }),
    line('M8 43C14 38 18 46 25 43C31 39 36 47 43 43C49 39 53 44 58 42', f.dark, 2.4),
    line('M10 41C15 37 19 43 25 40M31 41C36 43 40 41 43 40', f.light, 2),
  ];
  if (flavor === 'taro') {
    for (let i = 0; i < 16; i++) out.push(circ(R.r(13, 53), R.r(16, 52), R.r(.9, 2.1), { fill: R.pick(f.bit) }));
    out.push(line('M22 30C28 24 40 24 46 31', f.light, 2.6), line('M26 35C31 31 39 32 42 36', f.dark, 2.2));
  } else if (flavor === 'pineapple') {
    [[22, 28, 20], [40, 20, -15], [45, 36, 40], [27, 49, -30], [46, 49, 10], [15, 40, 60]].forEach(([px, py, a]) =>
      out.push(g({ transform: tr(px, py, a) }, path('M-4 -2L3 -4L5 2L-2 4Z', s('#FFF4AE', 1.3, '#DE9416')))));
    out.push(line('M24 39C30 34 38 35 42 39', f.light, 2.4));
  } else {
    [[22, 27, 20], [39, 18, -20], [47, 33, 50], [33, 36, -40], [20, 48, 15], [41, 50, -10], [52, 44, 70]].forEach(([px, py, a]) =>
      out.push(g({ transform: tr(px, py, a) }, path('M-4 -2Q0 -5 4 -2Q5 2 1 3Q-4 3 -4 -2Z', s('#F6D595', 1.3, '#7A431C')))));
    for (let i = 0; i < 18; i++) out.push(circ(R.r(12, 54), R.r(14, 53), R.r(.7, 1.6), { fill: R.pick(f.bit) }));
  }
  out.push(path(body, s('none', sw / Math.max(k, .8))),
    ell(21, 18, 5.5, 3.4, { fill: '#fff', opacity: .92, transform: 'rotate(-38 21 18)' }),
    circ(15.5, 26, 1.8, { fill: '#fff', opacity: .9 }));
  return x || y || k !== 1 ? g({ transform: tr(x, y, 0, k) }, out) : out.join('');
}

// 地瓜球
export function ball(x, y, r, kind, seed, sw = 3) {
  const R = rng(seed);
  const P = {
    raw: ['#FBE9A6', '#E9CB72', '#FFF8D6'],
    done: ['#F6AE2D', '#CF7A18', '#FFD873'],
    burnt: ['#4E342C', '#2C1B1B', '#7A5446'],
  }[kind];
  const d = blob(x, y, r, r * (kind === 'raw' ? .94 : 1), R, kind === 'burnt' ? .09 : .025, kind === 'burnt' ? 11 : 8);
  const out = [path(d, { fill: P[0] }),
    path(`M${n(x + r * .9)} ${n(y - r * .35)}C${n(x + r * 1.15)} ${n(y + r * .55)} ${n(x + r * .35)} ${n(y + r * 1.1)} ${n(x - r * .65)} ${n(y + r * .7)}C${n(x + r * .15)} ${n(y + r * .65)} ${n(x + r * .75)} ${n(y + r * .2)} ${n(x + r * .9)} ${n(y - r * .35)}Z`, { fill: P[1] }),
    path(d, s('none', sw))];
  if (kind === 'done') {
    out.push(ell(x - r * .35, y - r * .42, r * .36, r * .22, { fill: '#FFF6C8', transform: `rotate(-35 ${n(x - r * .35)} ${n(y - r * .42)})` }),
      circ(x - r * .62, y - r * .02, r * .09, { fill: '#FFF6C8' }),
      line(`M${n(x - r * .3)} ${n(y + r * .55)}Q${n(x + r * .25)} ${n(y + r * .66)} ${n(x + r * .56)} ${n(y + r * .3)}`, P[2], r * .12));
  } else if (kind === 'raw') {
    out.push(ell(x - r * .35, y - r * .4, r * .28, r * .17, { fill: '#FFFDF0', transform: `rotate(-35 ${n(x - r * .35)} ${n(y - r * .4)})` }));
    for (let i = 0; i < 6; i++) out.push(circ(x + R.r(-.55, .55) * r, y + R.r(-.45, .6) * r, r * .065, { fill: '#D9B45E' }));
  } else {
    out.push(line(`M${n(x - r * .5)} ${n(y - r * .1)}l${n(r * .35)} ${n(r * .2)}l${n(r * .1)} ${n(r * .35)}M${n(x + r * .1)} ${n(y - r * .5)}l${n(r * .12)} ${n(r * .35)}l${n(r * .35)} ${n(r * .1)}`, '#1D1012', 1.8),
      line(`M${n(x - r * .58)} ${n(y - r * .35)}Q${n(x - r * .4)} ${n(y - r * .65)} ${n(x - r * .1)} ${n(y - r * .66)}`, '#A9807A', r * .13),
      circ(x + r * .15, y + r * .35, r * .08, { fill: '#D9633A' }));
  }
  return out.join('');
}
