// 客人 SVG 的共用零件
export const INK = '#3B2340';
export const f = n => +(+n).toFixed(1);

export const P = (d, fill = 'none', sw = 0, stroke = INK, extra = '') =>
  `<path d="${d}" fill="${fill}"${sw ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
export const L = (d, sw = 3, stroke = INK, extra = '') => P(d, 'none', sw, stroke, extra);
export const C = (x, y, r, fill, sw = 0, stroke = INK, extra = '') =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}"${sw ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
export const E = (x, y, rx, ry, fill, sw = 0, stroke = INK, extra = '') =>
  `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${sw ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra}/>`;
export const G = (t, s) => `<g transform="${t}">${s}</g>`;
export const mirror = s => G('translate(200 0) scale(-1 1)', s);

// ---------- 手 ----------
// 以手腕為原點、手指朝上。先畫整組外框再填色，得到聯集輪廓。
const SHAPES = {
  open: [['c', 0, -10, 10.5], ['l', -7, -13, -11, -25, 6.5], ['l', -2.5, -16, -3.5, -30, 7], ['l', 3.5, -16, 5, -29, 7], ['l', 8, -12, 12.5, -23, 6.5], ['l', -7, -7, -17, -14, 7.5]],
  fist: [['c', 0, -10, 12], ['l', -6, -17, 6, -17, 9]],
  thumb: [['c', 0, -10, 12], ['l', -5, -17, -7, -32, 9.5]],
  v: [['c', 0, -9, 11.5], ['l', -4, -15, -11, -33, 7.5], ['l', 3, -15, 9, -34, 7.5]],
  point: [['c', 0, -10, 11.5], ['l', -4, -16, -4, -34, 8]],
};
export function hand(kind, x, y, rot, skin, shade, flip = false) {
  const s = SHAPES[kind];
  const pass = out => s.map(p => p[0] === 'c'
    ? C(p[1], p[2], p[3] + (out ? 3.3 : 0), out ? INK : skin)
    : L(`M${p[1]} ${p[2]}L${p[3]} ${p[4]}`, p[5] + (out ? 6.6 : 0), out ? INK : skin)).join('');
  let d = '';
  if (kind === 'fist') d = L('M-6 -14Q-6 -10 -5 -9M0 -14Q0 -10 1 -9M6 -14Q6 -11 7 -10', 2.2) + L('M-11 -6Q-3 -1 6 -6', 2.6);
  if (kind === 'thumb') d = L('M0 -15Q9 -16 10 -13M1 -8Q9 -9 11 -6M0 -2Q6 -2 8 0', 2.2) + L('M-9 -18Q-4 -16 -1 -18', 2);
  if (kind === 'v') d = L('M-9 -8Q0 -4 6 -12', 2.6) + L('M0 -15Q0 -12 1 -10', 2);
  if (kind === 'point') d = L('M1 -16Q9 -17 10 -13M2 -9Q9 -10 10 -7', 2.2) + L('M-10 -8Q-3 -3 4 -8', 2.4);
  if (kind === 'open') d = L('M-5 -6Q0 -2 6 -7', 2, shade);
  return G(`translate(${x} ${y}) rotate(${rot})${flip ? ' scale(-1 1)' : ''}`, pass(true) + pass(false) + E(-3, -12, 3.5, 4.5, '#fff', 0, INK, ' opacity=".28"') + d);
}

// 一段圓頭粗線當手臂
export const limb = (d, w, fill, shade) =>
  L(d, w + 9, INK) + L(d, w, fill) + (shade ? G('translate(2.5 3)', L(d, w * 0.34, shade, ' opacity=".75"')) : '');

// 手臂：s 肩、e 肘、w 腕。o.short 時前臂露出皮膚。
export function arm(s, e, w, o) {
  const { sleeve, sleeveD, skin, skinD, width = 22 } = o;
  const upper = `M${s[0]} ${s[1]}Q${f((s[0] + e[0]) / 2 + (e[0] < 100 ? -5 : 5))} ${f((s[1] + e[1]) / 2)} ${e[0]} ${e[1]}`;
  const fore = `M${e[0]} ${e[1]}L${w[0]} ${w[1]}`;
  if (o.short) {
    const m = [f(s[0] + (e[0] - s[0]) * .72), f(s[1] + (e[1] - s[1]) * .72)];
    const sl = `M${s[0]} ${s[1]}L${m[0]} ${m[1]}`;
    return limb(`M${m[0]} ${m[1]}L${e[0]} ${e[1]}L${w[0]} ${w[1]}`, width - 7, skin, skinD) + limb(sl, width, sleeve, sleeveD);
  }
  const k = 0.8;
  const cx = f(e[0] + (w[0] - e[0]) * k), cy = f(e[1] + (w[1] - e[1]) * k);
  const len = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1;
  const nx = -(w[1] - e[1]) / len * (width / 2), ny = (w[0] - e[0]) / len * (width / 2);
  const all = upper + `L${cx} ${cy}`;
  return limb(fore, width - 9, skin) + limb(all, width, sleeve, sleeveD) +
    L(`M${f(cx + nx)} ${f(cy + ny)}L${f(cx - nx)} ${f(cy - ny)}`, 3.5);
}

// ---------- 臉 ----------
export function eyes(state, o) {
  const { y, dx = 21, r = 8.5, ry = r * 1.18, cx = 100, iris = INK, lash = false, shifty = false, skinD } = o;
  let s = '';
  for (const side of [-1, 1]) {
    const x = cx + side * dx;
    if (state === 'ok') {
      const ix = shifty ? x + 3.6 : x;
      if (shifty) {
        s += E(x, y, r + 1, ry * .72, '#fff', 3) + C(ix, y + .5, r * .6, INK) + C(ix - 2, y - 2, 1.8, '#fff');
        s += L(`M${x - r - 2} ${y - ry * .62}Q${x} ${y - ry * .95} ${x + r + 2} ${y - ry * .62}`, 4);
      } else {
        s += E(x, y, r, ry, iris, 2.5) + C(x, y + ry * .15, r * .55, INK) +
          C(x - r * .3, y - ry * .38, r * .36, '#fff') + C(x + r * .34, y + ry * .42, r * .18, '#fff');
      }
      if (lash) s += L(`M${x + side * r * .6} ${y - ry * .75}l${side * 6} -4M${x + side * r * .95} ${y - ry * .25}l${side * 6} -1.5`, 2.8);
    } else if (state === 'happy') {
      s += L(`M${x - r - 1.5} ${y + 3}Q${x} ${y - ry - 4} ${x + r + 1.5} ${y + 3}`, 5);
      if (lash) s += L(`M${x + side * (r + 1)} ${y + 2}l${side * 6} -2`, 3);
    } else {
      // 生氣：上眼瞼斜切的兇眼
      const inY = y - 1, outY = y - ry * .75;
      const xi = x - side * (r + 1.5), xo = x + side * (r + 1.5);
      s += P(`M${xi} ${inY}L${xo} ${outY}Q${xo} ${y + ry * .8} ${x} ${y + ry * .8}Q${xi} ${y + ry * .7} ${xi} ${inY}Z`, '#fff', 3);
      s += C(x - side * 1.5 + (shifty ? 2.5 : 0), y + 1.5, r * .48, INK) + L(`M${xi} ${inY}L${xo} ${outY}`, 4.5);
    }
  }
  return s;
}

export function brows(state, o) {
  const { y, dx = 21, cx = 100, w = 11, th = 4.5, col = INK } = o;
  let s = '';
  for (const side of [-1, 1]) {
    const x = cx + side * dx;
    if (state === 'ok') s += L(`M${x - w} ${y + 1}Q${x} ${y - 5} ${x + w} ${y + 1}`, th, col);
    else if (state === 'happy') s += L(`M${x - w} ${y - 3}Q${x} ${y - 11} ${x + w} ${y - 3}`, th, col);
    else s += L(`M${x - side * (w + 1)} ${y + 8}Q${x} ${y + 1} ${x + side * (w + 2)} ${y - 5}`, th + 2, col);
  }
  return s;
}

export const teethGapMouth = (state, x, y) => {
  if (state === 'ok') return P(`M${x - 14} ${y - 3}Q${x} ${y + 17} ${x + 14} ${y - 3}Q${x} ${y + 2} ${x - 14} ${y - 3}Z`, '#8E2F43', 3) +
    P(`M${x - 9} ${y - .8}h6v5.500h-6zM${x + 4} ${y - .8}h5v5h-5z`, '#fff', 1.5);
  if (state === 'happy') return P(`M${x - 19} ${y - 6}Q${x} ${y - 1} ${x + 19} ${y - 6}Q${x + 16} ${y + 21} ${x} ${y + 21}Q${x - 16} ${y + 21} ${x - 19} ${y - 6}Z`, '#8E2F43', 3.2) +
    E(x, y + 15, 10, 4.500, '#F27D7D') + P(`M${x - 12} ${y - 4}h7v7h-7zM${x + 4} ${y - 4}h8v7h-8z`, '#fff', 1.8);
  return P(`M${x - 15} ${y + 10}Q${x - 12} ${y - 7} ${x} ${y - 7}Q${x + 12} ${y - 7} ${x + 15} ${y + 10}Q${x} ${y + 4} ${x - 15} ${y + 10}Z`, '#8E2F43', 3.2) +
    P(`M${x - 8} ${y - 5}h5v6h-5zM${x + 3} ${y - 5}h5v5h-5z`, '#fff', 1.5);
};

export function mouth(state, x, y, o = {}) {
  const w = o.w || 1;
  const X = n => f(x + n * w);
  if (state === 'ok') return L(`M${X(-12)} ${y - 1}Q${X(0)} ${y + 11} ${X(12)} ${y - 1}`, 3.6) + L(`M${X(-13)} ${y - 3}l-2 3M${X(13)} ${y - 3}l2 3`, 2);
  if (state === 'happy') return P(`M${X(-18)} ${y - 5}Q${X(0)} ${y} ${X(18)} ${y - 5}Q${X(16)} ${y + 20} ${X(0)} ${y + 20}Q${X(-16)} ${y + 20} ${X(-18)} ${y - 5}Z`, '#8E2F43', 3.2) +
    P(`M${X(-15)} ${y - 2.5}Q${X(0)} ${y + 1.5} ${X(15)} ${y - 2.5}L${X(13)} ${y + 3}Q${X(0)} ${y + 6} ${X(-13)} ${y + 3}Z`, '#fff') +
    P(`M${X(-10)} ${y + 16}Q${X(0)} ${y + 6} ${X(10)} ${y + 16}Q${X(0)} ${y + 21} ${X(-10)} ${y + 16}Z`, '#F27D7D');
  // mad：咬牙
  return P(`M${X(-15)} ${y + 9}Q${X(-14)} ${y - 5} ${X(0)} ${y - 5}Q${X(14)} ${y - 5} ${X(15)} ${y + 9}Q${X(0)} ${y + 5} ${X(-15)} ${y + 9}Z`, '#fff', 3.4) +
    L(`M${X(-13)} ${y + 2.5}Q${X(0)} ${y} ${X(13)} ${y + 2.5}M${X(-6)} ${y - 4}V${y + 6}M${X(6)} ${y - 4}V${y + 6}`, 1.8);
}

export function cheeks(state, o) {
  const { y, dx = 36, cx = 100 } = o;
  let s = '';
  for (const side of [-1, 1]) {
    const x = cx + side * dx;
    if (state === 'happy') s += E(x, y, 12.5, 8, '#FF6F7D', 0, INK, ' opacity=".62"') + L(`M${x - 6} ${y + 3}l3 -6M${x} ${y + 3}l3 -6M${x + 6} ${y + 3}l3 -6`, 1.8, '#C73B55');
    else if (state === 'ok') s += E(x, y, 9, 5.5, '#FF8A80', 0, INK, ' opacity=".45"');
  }
  return s;
}

// ---------- 情緒特效 ----------
export const vein = (x, y) => {
  const d = 'M-11 -3Q-4 -4 -3 -11M3 -11Q4 -4 11 -3M11 3Q4 4 3 11M-3 11Q-4 4 -11 3';
  return G(`translate(${x} ${y}) rotate(8)`, L(d, 8.5, '#fff') + L(d, 4.5, '#D62F34'));
};
export const steam = (x, y, flip = false) => G(`translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}`,
  P('M0 8C-8 8 -10 -2 -2 -3C-3 -11 9 -13 11 -5C18 -8 22 2 15 5C16 12 3 14 0 8Z', '#fff', 2.8));
export const spark = (x, y, r, col = '#FFD042') =>
  P(`M${x} ${y - r}Q${x + r * .2} ${y - r * .2} ${x + r} ${y}Q${x + r * .2} ${y + r * .2} ${x} ${y + r}Q${x - r * .2} ${y + r * .2} ${x - r} ${y}Q${x - r * .2} ${y - r * .2} ${x} ${y - r}Z`, col, 2.5);
export const heart = (x, y, r, col = '#FF6F91') => G(`translate(${x} ${y})`,
  P(`M0 ${r}C${-r * 1.6} 0 ${-r} ${-r * 1.3} 0 ${-r * .4}C${r} ${-r * 1.3} ${r * 1.6} 0 0 ${r}Z`, col, 2.5));
