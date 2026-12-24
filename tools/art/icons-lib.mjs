// 圖示共用零件（C 組）
export const P = '#3B2340';
export const C = {
  taro: ['#9B7BD4', '#7453B0', '#C9B4F0'], pea: ['#D9984A', '#A9652A', '#F3C982'],
  pine: ['#FFD042', '#E5A51E', '#FFE88F'], cil: ['#4FA34A', '#347A38', '#8FD06B'],
  mint: ['#A9DCC8', '#6DB59D', '#D6F1E6'], red: ['#E4574A', '#B23A35', '#F6897B'],
  wood: ['#B9783F', '#8A5229', '#D9A066'], cream: '#FFF4DC', skin: '#FBEBCB', toast: '#E3BE86',
  steel: ['#C7D0DC', '#8F9BAE', '#F1F5FA'], white: '#FFFFFF',
};
export const n = (v) => Math.round(v * 100) / 100;
export const path = (d, fill, sw = 3.5, extra = '') =>
  `<path d="${d}" fill="${fill}"${sw ? ` stroke="${P}" stroke-width="${n(sw)}"` : ''} ${extra}/>`;
export const line = (d, color = P, sw = 3, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${n(sw)}" ${extra}/>`;
export const circ = (cx, cy, r, fill, sw = 3.5, extra = '') =>
  `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}"${sw ? ` stroke="${P}" stroke-width="${n(sw)}"` : ''} ${extra}/>`;
export const ell = (cx, cy, rx, ry, fill, sw = 3.5, extra = '') =>
  `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${sw ? ` stroke="${P}" stroke-width="${n(sw)}"` : ''} ${extra}/>`;
export const rect = (x, y, w, h, r, fill, sw = 3.5, extra = '') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(r)}" fill="${fill}"${sw ? ` stroke="${P}" stroke-width="${n(sw)}"` : ''} ${extra}/>`;
export const at = (x, y, s, body, rot = 0) =>
  `<g transform="translate(${n(x)} ${n(y)})${rot ? ` rotate(${rot})` : ''}${s !== 1 ? ` scale(${n(s)})` : ''}">${body}</g>`;
// 四角閃光
export const spark = (x, y, r, fill = '#FFFFFF', sw = 0) => {
  const k = r * 0.22;
  return path(`M${n(x)} ${n(y - r)}Q${n(x + k)} ${n(y - k)} ${n(x + r)} ${n(y)}Q${n(x + k)} ${n(y + k)} ${n(x)} ${n(y + r)}Q${n(x - k)} ${n(y + k)} ${n(x - r)} ${n(y)}Q${n(x - k)} ${n(y - k)} ${n(x)} ${n(y - r)}Z`, fill, sw);
};

// 以下零件皆以原點為中心；s=縮放，線寬自動補償
export function leaf(x, y, s = 1, rot = 0, sw = 3, fill = C.cil[0]) {
  const w = sw / s;
  return at(x, y, s,
    path('M0 11C-4 6 -12 9 -13 3C-19 2 -18 -7 -11 -7C-14 -15 -5 -19 0 -12C5 -19 14 -15 11 -7C18 -7 19 2 13 3C12 9 4 6 0 11Z', fill, w) +
    path('M-9 -5C-9 -12 -4 -13 -1 -8C-3 -5 -6 -4 -9 -5Z', C.cil[2], 0) +
    line('M0 9V-5M0 3L-8 -2M0 3L8 -2', C.cil[2], 2 / s), rot);
}
export function bunch(x, y, s = 1, sw = 3.5) {
  const w = sw / s;
  const stems = 'M9 38Q1 24 -1 15Q-5 -2 -22 -9M0 40Q0 20 0 -18M-10 37Q-1 24 1 15Q6 -1 22 -9';
  const tri = (cx, cy, rot, k) => at(cx, cy, k, leaf(-9, 3, 0.78, -62, w / k) + leaf(9, 3, 0.78, 62, w / k) + leaf(0, -7, 0.95, 0, w / k), rot);
  return at(x, y, s,
    line(stems, P, 4.5 + w * 1.6) + line(stems, C.cil[2], 4.5) +
    tri(-23, -12, -40, 1) + tri(23, -12, 40, 1) + tri(0, -24, 0, 1.08) +
    rect(-7.5, 13, 15, 8, 3, C.red[0], w));
}
export function peanut(x, y, s = 1, rot = 0, sw = 3) {
  const w = sw / s;
  return at(x, y, s,
    path('M0 -19C9 -19 13 -12 11 -6C10 -2 9 0 12 4C17 12 10 20 0 20C-10 20 -17 12 -12 4C-9 0 -10 -2 -11 -6C-13 -12 -9 -19 0 -19Z', C.pea[2], w) +
    line('M-5 -12L4 -3M3 -13L-5 -4M-6 6L5 15M5 5L-5 15', C.pea[0], 2.2 / s) +
    ell(-5, -11, 2.5, 4, '#fff', 0, 'opacity=".75"'), rot);
}
// 冰淇淋球：中心約 (0,0)，寬 ±33、高 -30~26
export function scoop(x, y, s, col, deco = '', sw = 3.5) {
  const w = sw / s;
  return at(x, y, s,
    path('M-28 9C-33 -13 -19 -31 0 -31C19 -31 33 -13 28 9C35 11 35 21 27 21C25 28 15 28 11 23C7 29 -5 29 -9 23C-14 29 -25 27 -27 21C-35 21 -35 11 -28 9Z', col[0], w) +
    path('M27 -6C30 1 30 6 28 9C35 11 35 21 27 21C25 28 15 28 11 23C7 29 -5 29 -9 23C-14 29 -23 28 -26 23C-6 17 20 15 27 -6Z', col[1], 0) +
    line('M-28 9Q-18 17 -9 11Q0 18 10 11Q19 17 28 9', col[1], 3 / s) +
    ell(-11, -18, 10, 6.5, col[2], 0, 'transform="rotate(-32 -11 -18)"') +
    circ(-19, -7, 2.6, col[2], 0) + deco);
}
export function flame(x, y, s = 1, sw = 3.5) {
  const w = sw / s;
  return at(x, y, s,
    path('M2 -30C6 -18 14 -15 17 -7C20 -11 20 -15 19 -18C27 -9 29 1 27 9C24 22 13 29 0 29C-15 29 -27 19 -27 5C-27 -5 -21 -11 -17 -17C-16 -11 -14 -8 -10 -6C-13 -18 -5 -27 2 -30Z', C.red[0], w) +
    path('M1 -12C4 -4 16 0 16 12C16 21 9 25 0 25C-10 25 -16 19 -16 10C-16 3 -11 0 -9 -4C-8 0 -6 3 -3 4C-5 -3 -2 -9 1 -12Z', '#FF9A35', 0) +
    path('M0 6C3 11 9 13 9 18C9 22 5 25 0 25C-6 25 -9 22 -9 17C-9 13 -3 11 0 6Z', C.pine[2], 0));
}
export function crown(x, y, s = 1, sw = 3.5) {
  const w = sw / s;
  return at(x, y, s,
    path('M-23 14L-27 -12L-12 -1L0 -19L12 -1L27 -12L23 14Z', C.pine[0], w) +
    rect(-23, 10, 46, 10, 3, C.pine[1], w) +
    circ(-27, -14, 4.5, C.red[0], w) + circ(0, -21, 4.5, C.red[0], w) + circ(27, -14, 4.5, C.red[0], w) +
    circ(0, 7, 4.5, C.taro[0], w * 0.7) + line('M-18 -2L-17 7', '#fff', 3 / s));
}
export function star(x, y, r, fill = C.pine[0], sw = 3.5, shade = C.pine[1], hi = '#fff') {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.52 : r;
    pts.push(`${n(x + q * Math.cos(a))} ${n(y + q * Math.sin(a))}`);
  }
  return path(`M${pts.join('L')}Z`, fill, sw) +
    (shade ? path(`M${pts[3]}L${pts[4]}L${pts[5]}L${pts[6]}L${pts[7]}L${n(x)} ${n(y + r * 0.2)}Z`, shade, 0, 'opacity=".55"') : '') +
    (hi ? line(`M${n(x - r * 0.3)} ${n(y - r * 0.15)}L${n(x - r * 0.08)} ${n(y - r * 0.56)}`, hi, Math.max(2, r * 0.1)) : '');
}
export function goldBall(x, y, r, col = ['#F6B93B', '#D98B1F', '#FFE08A'], sw = 3) {
  return circ(x, y, r, col[0], sw) +
    path(`M${n(x + r * 0.82)} ${n(y - r * 0.2)}A${n(r * 0.86)} ${n(r * 0.86)} 0 0 1 ${n(x - r * 0.45)} ${n(y + r * 0.74)}Q${n(x + r * 0.55)} ${n(y + r * 0.6)} ${n(x + r * 0.82)} ${n(y - r * 0.2)}Z`, col[1], 0) +
    ell(x - r * 0.33, y - r * 0.38, r * 0.3, r * 0.2, col[2], 0, `transform="rotate(-35 ${n(x - r * 0.33)} ${n(y - r * 0.38)})"`);
}
// 捲捲（直立花生捲吉祥物），約寬 ±27、高 -44~32
export function mascot(x, y, s = 1, sw = 3.5, extra = '') {
  const w = sw / s;
  return at(x, y, s,
    leaf(-17, -30, 0.95, -35, w) + leaf(17, -30, 0.95, 35, w) +
    scoop(0, -23, 0.7, C.taro, '', w) + leaf(3, -43, 0.7, 12, w) +
    path('M-27 -17Q-14 -9 0 -15Q14 -21 27 -16L25 24Q24 33 0 33Q-24 33 -25 24Z', C.skin, w) +
    path('M14 -18Q21 -19 27 -16L25 24Q24 30 13 32Q20 8 14 -18Z', C.toast, 0) +
    circ(-18, -6, 2.6, C.toast, 0) + circ(9, -8, 2, C.toast, 0) + circ(17, 18, 2.6, C.pea[0], 0) +
    circ(-10, 4, 4.2, P, 0) + circ(10, 4, 4.2, P, 0) + circ(-11.3, 2.6, 1.5, '#fff', 0) + circ(8.7, 2.6, 1.5, '#fff', 0) +
    ell(-17, 12, 4.8, 3, '#F59C90', 0) + ell(17, 12, 4.8, 3, '#F59C90', 0) +
    path('M-8 11Q0 13 8 11Q6 21 0 21Q-6 21 -8 11Z', C.red[1], 2.4 / s) + extra);
}
// 橫放花生捲（右端切面），約寬 ±40、高 ±22
export function roll(x, y, s = 1, sw = 3.5, rot = -12) {
  const w = sw / s;
  return at(x, y, s,
    path('M-32 -18H24C36 -18 36 20 24 20H-32C-44 20 -44 -18 -32 -18Z', C.skin, w) +
    path('M-38 9Q-30 16 24 14Q29 13 31 8Q31 19 24 20H-32Q-37 18 -38 9Z', C.toast, 0) +
    path('M-34 -18H-14V20H-34C-44 18 -44 -16 -34 -18Z', C.red[0], w) +
    line('M-28 -16V18M-20 -16V18', '#fff', 4 / s) +
    ell(25, 1, 11, 19, C.toast, w) + ell(25, 1, 7, 13, C.taro[0], w * 0.6) +
    circ(23, -5, 2.6, C.taro[2], 0) + leaf(33, -16, 0.55, 40, w * 0.8) + leaf(35, 12, 0.45, 120, w * 0.8) +
    circ(-4, -5, 2.4, C.pea[0], 0) + circ(9, 6, 2, C.pea[0], 0) + circ(3, 12, 1.7, C.pea[1], 0) +
    line('M-9 -12H14', '#fff', 3.5 / s), rot);
}
// 木工刨刀（側視略俯），約寬 ±40、高 ±28
export function planer(x, y, s = 1, sw = 3.5, rot = -14) {
  const w = sw / s;
  return at(x, y, s,
    path('M-9 -8L4 -30Q6 -33 10 -31L17 -27Q20 -25 18 -22L5 -3Z', C.steel[0], w) + line('M8 -26L-1 -11', '#fff', 3 / s) +
    path('M-33 -9Q-37 -22 -27 -23Q-18 -23 -19 -8Z', C.wood[1], w) +
    path('M-40 -5Q-40 -10 -35 -10H35Q40 -10 40 -5V14H-40Z', C.wood[2], w) +
    path('M-40 7H40V14H-40Z', C.wood[0], 0) + line('M-30 1Q-12 -3 0 2M13 -2Q22 0 31 -1', C.wood[0], 2.4 / s) +
    path('M-40 -5Q-40 -10 -35 -10H35Q40 -10 40 -5V14H-40Z', 'none', w) +
    rect(-40, 14, 80, 6, 2, C.steel[2], w) +
    path('M-6 19L5 19L-2 28Z', C.steel[0], w), rot);
}
// 透明飲料杯，約寬 ±27、高 -44~42
export function cup(x, y, s, liquid, inner, top = '', sw = 3.5) {
  const w = sw / s;
  return at(x, y, s,
    path('M6 -26L15 -44L23 -41L14 -24Z', C.red[0], w) +
    path('M-25 -24H25L18 36Q17 41 12 41H-12Q-17 41 -18 36Z', '#E4F4F2', w) +
    path('M-22 -14H22L16 36Q15 38 12 38H-12Q-15 38 -16 36Z', liquid[0], 0) +
    path('M9 -14H22L16 36Q15 38 9 38Z', liquid[1], 0) +
    ell(0, -14, 22, 3.5, liquid[2], 0) + inner +
    line('M-17 -7L-12 30', '#fff', 4.5 / s, 'opacity=".8"') +
    path('M-25 -24H25L18 36Q17 41 12 41H-12Q-17 41 -18 36Z', 'none', w) +
    rect(-29, -30, 58, 8, 4, C.steel[2], w) + top);
}
export const mintLeaf = (x, y, s, rot, sw = 3) => at(x, y, s,
  path('M0 12C-12 6 -11 -7 0 -15C11 -7 12 6 0 12Z', C.cil[2], sw / s) + line('M0 10V-9', C.cil[1], 2 / s), rot);
export const ice = (x, y, s, rot) => at(x, y, s, rect(-8, -8, 16, 16, 4, '#FFF3C9', 0, 'opacity=".8"') + line('M-4 2V-4H2', '#fff', 2.5 / s), rot);
export const TEA = ['#3F6B3A', '#294A2C', '#6E9A52'];
export const MELON = ['#D98A2B', '#B0641A', '#F4B453'];
export const teaCup = (x, y, s, sw) => cup(x, y, s, TEA,
  mintLeaf(-4, 8, 0.55, -40, 2) + mintLeaf(6, 22, 0.45, 50, 2), mintLeaf(-15, -36, 1, -42, sw) + mintLeaf(-4, -40, 0.85, 8, sw), sw);
export const melonCup = (x, y, s, sw) => cup(x, y, s, MELON,
  ice(-6, -6, 1.2, 15) + ice(8, 6, 1.1, -20) + ice(-4, 21, 0.9, 40),
  at(-14, -33, 1, rect(-10, -10, 20, 20, 4, '#FFE9A8', sw / s) + line('M-5 2V-5H2', '#fff', 3), -18), sw);
// 紙袋地瓜球
export function ballsBag(x, y, s, sw = 3.5) {
  const w = sw / s;
  return at(x, y, s,
    goldBall(-15, -13, 14, undefined, w) + goldBall(15, -14, 14, undefined, w) + goldBall(0, -25, 14.5, undefined, w) + goldBall(1, -7, 13, undefined, w) +
    path('M-30 -9L-21 -4L-11 -10L0 -4L11 -10L21 -4L30 -9L23 38Q22 41 19 41H-19Q-22 41 -23 38Z', '#E9C08A', w) +
    path('M15 -7L21 -4L30 -9L23 38Q22 41 19 41H12Z', '#C9965C', 0) +
    rect(-17, 7, 34, 20, 5, C.cream, w * 0.75) +
    goldBall(0, 17, 7.5, undefined, w * 0.6));
}
