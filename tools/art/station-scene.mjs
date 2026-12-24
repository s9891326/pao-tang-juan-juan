// node tools/art/station-scene.mjs  →  assets/scene/*.svg
import { C, rng, n, s, path, line, ell, circ, rect, g, tr, lin, rad, clip, save, blob, peanut, cilantro, sparkle, scoop, startReuse, use } from './station-lib.mjs';

const SOFT = '#9A7F96'; // 背景用的淡梅子線

// ================= 背景 =================
function background(name, W, H, edge) {
  const id = `scene-${name}`;
  startReuse(id);
  const R = rng(W + H);
  const tall = H > W;
  const out = [];
  const defs = lin(`${id}-sky`, [[0, '#BFE4E6'], [.6, '#FFF0D2'], [1, '#FFE3C4']])
    + lin(`${id}-top`, [[0, '#E9C796'], [.12, '#F5DCB2'], [1, '#EFD0A0']])
    + rad(`${id}-glow`, [[0, '#FFF3B8', .9], [1, '#FFF3B8', 0]]);

  out.push(rect(0, 0, W, edge, 0, { fill: `url(#${id}-sky)` }));
  // 雲
  for (const [x, y, k] of [[W * .22, edge * .2, 1], [W * .72, edge * .13, .8], [W * .5, edge * .3, .55]])
    out.push(g({ transform: tr(x, y, 0, k), fill: '#FFFDF4', opacity: .85 },
      ell(0, 8, 60, 16, {}), circ(-22, 0, 20, {}), circ(8, -8, 27, {}), circ(34, 3, 17, {})));

  // 遠處的廟
  const temple = (x, y, k) => {
    const roof = (yy, w, h) => [
      path(`M${-w} ${yy - 8}Q${-w * .8} ${yy + 6} ${-w * .55} ${yy + 2}H${w * .55}Q${w * .8} ${yy + 6} ${w} ${yy - 8}Q${w * .82} ${yy + 16} ${w * .7} ${yy + h}H${-w * .7}Q${-w * .82} ${yy + 16} ${-w} ${yy - 8}Z`, s('#E9A08C', 2, SOFT)),
      Array.from({ length: Math.floor(w * 1.3 / 11) }, (_, i) => line(`M${n(-w * .62 + i * 11)} ${yy + 7}l-2 ${h - 10}`, '#D7887A', 2.5)),
      path(`M${-w * .62} ${yy + 4}Q0 ${yy - 14} ${w * .62} ${yy + 4}Q0 ${yy - 3} ${-w * .62} ${yy + 4}Z`, s('#86C2AE', 2, SOFT)),
      line(`M${-w} ${yy - 8}q-8 -6 -5 -16M${w} ${yy - 8}q8 -6 5 -16`, '#86C2AE', 4),
    ];
    return g({ transform: tr(x, y, 0, k) },
      rect(-78, 30, 156, 90, 0, s('#F4C9A8', 2, SOFT)),
      [-62, -24, 24, 62].map(px => rect(px - 6, 62, 12, 70, 3, s('#E5907E', 2, SOFT))),
      path('M-14 120V86Q0 70 14 86V120Z', { fill: '#C58A80' }),
      roof(30, 110, 30),
      rect(-46, 4, 92, 24, 0, s('#F8D8B2', 2, SOFT)),
      [-26, 0, 26].map(px => circ(px, 17, 6, s('#E9B45F', 1.5, SOFT))),
      roof(-18, 74, 24),
      circ(0, -36, 8, s('#F6C65A', 2, SOFT)),
      line('M-8 -30q-18 -2 -26 -18M8 -30q18 -2 26 -18', '#86C2AE', 5));
  };

  // 老街樓房（騎樓 + 鐵窗花）
  const house = (x, y, w, wall, shade, variant) => {
    const k = [];
    k.push(rect(x, y, w, edge - y, 0, s(wall, 2, SOFT)));
    // 山牆
    k.push(path(`M${x} ${y}V${y - 14}H${n(x + w * .22)}Q${n(x + w * .3)} ${y - 40} ${n(x + w * .5)} ${y - 40}Q${n(x + w * .7)} ${y - 40} ${n(x + w * .78)} ${y - 14}H${x + w}V${y}Z`, s(wall, 2, SOFT)),
      circ(x + w / 2, y - 19, 9, s(C.cream, 2, SOFT)), peanut(x + w / 2, y - 19, 3.6, -20, '#F3C982', 1.2, SOFT),
      rect(x - 4, y - 3, w + 8, 8, 2, s(shade, 2, SOFT)));
    // 窗
    const cols = 2, ww = (w - 36) / cols;
    for (let i = 0; i < cols; i++) {
      const wx = x + 12 + i * (ww + 12), wy = y + 18, wh = 62;
      k.push(rect(wx - 4, wy - 4, ww + 8, wh + 8, 4, s(C.cream, 2, SOFT)), rect(wx, wy, ww, wh, 2, { fill: '#A9CFD0' }),
        path(`M${wx + 4} ${wy + wh}L${wx + ww * .5} ${wy}H${wx + ww * .75}L${wx + ww * .25} ${wy + wh}Z`, { fill: '#fff', opacity: .3 }));
      // 鐵窗花
      k.push(use(`grille${variant % 2}${ww}`, () => {
      const k = [], wx = 0, wy = 0;
      const bars = [];
      if (variant % 2 === 0) {
        const cx = wx + ww / 2, cy = wy + wh / 2;
        bars.push(`M${cx} ${wy}V${wy + wh}M${wx} ${cy}H${wx + ww}M${wx} ${wy}L${wx + ww} ${wy + wh}M${wx + ww} ${wy}L${wx} ${wy + wh}`);
        k.push(line(bars.join(''), '#F8FBF6', 2.5), circ(cx, cy, 11, s('none', 2.5, '#F8FBF6')), circ(cx, cy, 4, { fill: '#F8FBF6' }));
      } else {
        for (let yy = wy + 8; yy < wy + wh; yy += 22)
          for (let xx = wx; xx < wx + ww - 4; xx += ww / 3)
            bars.push(`M${n(xx)} ${yy + 7}q${n(ww / 6)} -18 ${n(ww / 3)} 0q${n(-ww / 6)} 18 ${n(-ww / 3)} 0`);
        k.push(line(bars.join(''), '#F8FBF6', 2.2));
      }
      return k.join('');
      }, tr(wx, wy)));
      k.push(rect(wx, wy, ww, wh, 2, s('none', 2.5, SOFT)), rect(wx - 6, wy + wh + 4, ww + 12, 7, 2, s(shade, 2, SOFT)));
      if ((i + variant) % 2 === 0) // 盆栽
        k.push(cilantro(wx + 12, wy + wh - 4, 13, -25, 1.2, SOFT), cilantro(wx + 16, wy + wh - 4, 15, 20, 1.2, SOFT),
          path(`M${wx + 6} ${wy + wh - 6}h18l-3 11h-12Z`, s('#E59A78', 1.8, SOFT)));
    }
    // 雨遮
    const ay = y + 100, m = Math.round(w / 24), sw = (w + 8) / m;
    for (let i = 0; i < m; i++)
      k.push(path(`M${n(x - 4 + i * sw)} ${ay}h${n(sw)}v18q${n(-sw / 2)} 12 ${n(-sw)} 0Z`, s(i % 2 ? '#FFF8EA' : (variant % 2 ? '#8FCBB9' : '#F0A097'), 1.8, SOFT)));
    // 騎樓拱與店內
    const top = ay + 30;
    k.push(path(`M${x + 14} ${edge}V${top + 26}Q${x + 14} ${top} ${x + 44} ${top}H${x + w - 44}Q${x + w - 14} ${top} ${x + w - 14} ${top + 26}V${edge}Z`, s('#D9B7A0', 2, SOFT)));
    for (let sh = 0; sh < 3; sh++) {
      const sy = top + 34 + sh * 30;
      if (sy > edge - 12) break;
      k.push(rect(x + 24, sy, w - 48, 5, 2, { fill: '#B98F7C' }));
      for (let xx = x + 32; xx < x + w - 34; xx += 26) {
        const jar = R.pick(['#F5CB82', '#C9E5D8', '#F3AFA2', '#D9CCF0', '#FFF0C4']);
        k.push(use(`jar${jar}`, () => rect(0, -16, 13, 16, 4, { fill: jar }) + rect(2, -20, 9, 5, 1.5, { fill: '#E58A7C' }), tr(xx, sy)));
      }
    }
    return k;
  };

  if (!tall) {
    const base = edge - 34;
    for (const [x, y, r] of [[500, base - 74, 34], [534, base - 58, 28], [748, base - 76, 36], [778, base - 54, 28]])
      out.push(rect(x - 4, y, 8, base - y, 2, { fill: '#B49585' }), circ(x, y, r, s('#B5DDB9', 2, SOFT)), circ(x - r * .3, y - r * .3, r * .4, { fill: '#D2EDCB' }));
    out.push(temple(640, 132, 1.05),
      rect(496, 254, 288, base - 254, 0, s('#F2CDB4', 2, SOFT)),
      path('M488 258Q496 250 500 242H780Q784 250 792 258Z', s('#E9A08C', 2, SOFT)),
      [532, 586, 694, 748].map(x => [circ(x, 296, 15, s('#FFF4DC', 2, SOFT)), line(`M${x - 15} 296h30M${x} 281v30`, SOFT, 1.8)]),
      path(`M606 ${base}V290Q640 262 674 290V${base}Z`, s('#B9837E', 2, SOFT)),
      line(`M640 278V${base}`, SOFT, 2), [630, 650].map(x => circ(x, 320, 3.5, { fill: '#F6C65A' })));
    out.push(
      house(108, 118, 226, '#FBE3C0', '#E9C49A', 0), house(334, 196, 164, '#CDE8DC', '#A9CEBF', 1),
      house(784, 190, 170, '#F9D2C4', '#E5AE9F', 0), house(954, 122, 222, '#FFEFC2', '#EBD295', 1));
  } else {
    out.push(temple(360, 196, 1.15),
      house(60, 178, 210, '#FBE3C0', '#E9C49A', 0), house(450, 188, 212, '#FFEFC2', '#EBD295', 1),
      house(270, 300, 180, '#CDE8DC', '#A9CEBF', 1));
  }
  // 霧化讓街景退後
  out.push(rect(0, 0, W, edge, 0, { fill: '#FFF7E6', opacity: .22 }));
  // 街面
  out.push(rect(0, edge - 34, W, 34, 0, s('#DCC9BC', 2, SOFT)));
  for (let x = 0; x < W; x += 72) out.push(line(`M${x + 18} ${edge - 34}L${x} ${edge - 8}`, '#C9B2A6', 2));

  // 兩側薄荷磁磚柱
  const pw = tall ? 70 : 108;
  const pillar = x => {
    const k = [rect(x, 0, pw, edge, 0, { fill: '#D7F0E6' })];
    const t = pw / (tall ? 2 : 3);
    for (let row = 0, y = 0; y < edge - 20; row++, y += t)
      for (let col = 0; col < pw / t - .1; col++) {
        const tx = x + col * t, fill = ['#B4E0CD', '#A9DCC8', '#BDE5D4'][(row * 2 + col) % 3], deco = (row + col) % 3 === 1;
        k.push(use(`tile${fill}${deco}`, () => rect(1.5, 1.5, t - 3, t - 3, 4, { fill })
          + line(`M6 15V9Q6 6 9 6H17`, '#E7F8F1', 3)
          + (deco ? sparkle(t / 2, t / 2, t * .28, '#E9F9F2') + circ(t / 2, t / 2, 2.6, { fill: '#8CCBB3' }) : ''), tr(tx, y)));
      }
    k.push(rect(x, 0, pw, edge, 0, s('none', 3, '#7FA99A')), rect(x - 6, edge - 24, pw + 12, 24, 4, s('#8CC4AF', 3, '#7FA99A')));
    return k;
  };
  out.push(pillar(-4), pillar(W - pw + 4));

  // 紅白塑膠袋一串（掛在左柱）
  const bagx = pw - 6;
  out.push(line(`M${bagx} 96v26`, SOFT, 2), circ(bagx, 96, 4, { fill: SOFT }));
  for (const [dx, dy, rot] of [[-7, 6, 9], [8, 2, -8], [1, 0, 0]])
    out.push(g({ transform: tr(bagx + dx, 118 + dy, rot) },
      path('M-9 14Q-12 -4 -4 0Q-3 6 -5 14H5Q3 6 4 0Q12 -4 9 14Q24 30 20 52Q16 60 0 58Q-16 60 -20 52Q-24 30 -9 14Z', s('#FFF6F0', 2, SOFT)),
      [-12, 0, 12].map(px => path(`M${px - 3} 22q2 -6 6 -6l1 40h-7Z`, { fill: '#F19A90' }))));

  // 上方紅白遮陽棚邊
  const m = Math.ceil(W / 66), sw = W / m;
  for (let i = 0; i < m; i++) {
    const fill = i % 2 ? '#FFF6E4' : '#EE8C80';
    out.push(path(`M${n(i * sw)} -4h${n(sw)}v34q${n(-sw / 2)} 28 ${n(-sw)} 0Z`, s(fill, 3, SOFT)),
      line(`M${n(i * sw + 8)} 6v18`, '#FFFFFF', 4, { opacity: .5 }));
  }
  out.push(rect(-4, -4, W + 8, 14, 0, s(C.woodD, 3, SOFT)));

  // 燈泡串與燈籠
  const span = tall ? W / 3 : W / 5;
  const sag = x => { const t = (x % span) / span; return 58 + 4 * t * (1 - t) * 30; };
  let wire = `M0 58`;
  for (let x = 0; x < W; x += span) wire += `Q${n(x + span / 2)} 118 ${n(x + span)} 58`;
  out.push(line(wire, '#7D6880', 2.5));
  for (let x = span / 6; x < W; x += span / 3) {
    const y = sag(x);
    out.push(use('bulb', () => circ(0, 14, 22, { fill: `url(#${id}-glow)` }) + rect(-4, -1, 8, 8, 2, { fill: '#8C7590' })
      + path('M-4 7C-14 17 -7 27 0 27C7 27 14 17 4 7Z', s('#FFE487', 2, '#C9984A')) + circ(-3, 15, 2.4, { fill: '#fff' }), tr(x, y)));
  }
  const lantern = (x, y, k) => g({ transform: tr(x, y, 0, k) },
    line('M0 -60V-32', '#7D6880', 2.5), circ(0, 0, 48, { fill: `url(#${id}-glow)` }),
    ell(0, 0, 34, 29, s('#F08273', 3, SOFT)),
    line('M-20 -22Q-32 0 -20 22M0 -28V28M20 -22Q32 0 20 22', '#D9645A', 2),
    ell(-14, -10, 7, 11, { fill: '#FFC3B2', opacity: .8 }),
    rect(-16, -36, 32, 10, 3, s('#F6C65A', 2.5, SOFT)), rect(-16, 26, 32, 10, 3, s('#F6C65A', 2.5, SOFT)),
    line('M-8 37v18M0 37v22M8 37v18', '#F6B94A', 3.5));
  const lx = tall ? 150 : 190;
  out.push(lantern(lx, 100, .85), lantern(W - lx + 10, 100, .85));

  // ---- 檯面 ----
  out.push(rect(0, edge, W, H - edge, 0, { fill: `url(#${id}-top)` }));
  const top = edge + 12;
  for (let y = top + 18, i = 0; y < H; y += 74, i++) {
    out.push(line(`M0 ${y + 56}H${W}`, '#E1BD8A', 2.5), line(`M0 ${y + 59}H${W}`, '#FBE8C6', 2));
    for (let j = 0; j < 2; j++) {
      const x = R.r(20, W - 220), yy = y + R.r(4, 44);
      out.push(line(`M${n(x)} ${n(yy)}q${n(R.r(40, 80))} ${n(R.r(-6, 6))} ${n(R.r(120, 200))} 0`, '#E6C593', 2, { opacity: .7 }));
    }
    const sx = R.r(60, W - 60);
    out.push(line(`M${n(sx)} ${y - 18}v74`, '#E1BD8A', 2));
  }
  // 檯面前緣厚邊
  out.push(rect(0, edge + 20, W, 8, 0, { fill: '#8A5229', opacity: .18 }),
    rect(-6, edge - 8, W + 12, 28, 7, s(C.wood, 4)),
    rect(0, edge + 8, W, 9, 0, { fill: C.woodD, opacity: .65 }),
    line(`M8 ${edge - 2}H${W - 8}`, '#E7B275', 4));
  for (let x = 40; x < W; x += 190)
    out.push(line(`M${x} ${edge + 5}q30 -5 70 0`, C.woodD, 2), circ(x + 120, edge + 5, 3.5, s('#F6C65A', 1.5, C.woodD)));

  save(`scene/${name}.svg`, W, H, out, defs);
}
background('bg-wide', 1280, 720, 400);
background('bg-tall', 720, 1280, 480);

// ================= 吉祥物捲捲 =================
function mascot(x, y, k) {
  const body = 'M-72 -92C-72 -112 72 -112 72 -92C78 -30 80 40 70 96C60 124 -60 124 -70 96C-80 40 -78 -30 -72 -92Z';
  const limb = (d, w = 17) => [line(d, C.plum, w + 9), line(d, '#FBEBCB', w)];
  const glove = (gx, gy, rot, thumb = 1) => g({ transform: tr(gx, gy, rot, thumb, 1) },
    path('M-14 10C-22 -2 -20 -18 -13 -20C-9 -21 -8 -16 -7 -12C-8 -26 -4 -32 1 -31C6 -30 6 -22 5 -16C7 -28 17 -28 17 -20C17 -12 14 -8 13 -5C19 -13 27 -10 25 -3C22 8 14 18 3 19C-5 20 -11 16 -14 10Z', s('#FFFFFF', 4.5)),
    line('M-6 8Q3 13 12 7', '#D9D0E0', 3));
  const shoe = (sx, flip) => g({ transform: tr(sx, 162, 0, flip, 1) },
    path('M-16 -12C-8 -18 12 -16 24 -6C36 -2 36 14 24 15H-14C-24 14 -24 -4 -16 -12Z', s(C.red, 5)),
    path('M-21 7H33Q32 15 24 15H-14Q-19 14 -21 7Z', s('#FFF4DC', 3)),
    ell(8, -7, 9, 4, { fill: '#FFA99E' }));
  return g({ transform: tr(x, y, 0, k) },
    limb('M-30 105V152', 18), limb('M30 105V152', 18), shoe(-34, -1), shoe(34, 1),
    // 頭頂：芋頭冰、鳳梨冰與香菜
    cilantro(-38, -102, 50, -46, 4), cilantro(46, -100, 46, 50, 4),
    g({ transform: tr(-72, -148) }, scoop('pineapple', 0, 0, 1.25, 4.5, 3)),
    g({ transform: tr(-6, -146) }, scoop('peanut', 0, 0, 1.2, 4.5, 5)),
    cilantro(-4, -126, 46, -8, 4),
    g({ transform: tr(-48, -168) }, scoop('taro', 0, 0, 1.45, 5, 9)),
    cilantro(34, -116, 34, 24, 3.5),
    // 右手（揮手）
    limb('M62 6C104 4 116 -24 118 -56'), glove(120, -74, 16),
    line('M150 -100q14 12 14 30M138 -112q8 3 12 8', C.plum, 5),
    // 身體（餅皮）
    path(body, { fill: C.skin }),
    path('M40 -106C62 -60 66 30 40 114C58 112 68 104 70 96C80 40 78 -30 72 -92C70 -100 56 -104 40 -106Z', { fill: '#F0CF98' }),
    path('M-60 -80C-66 -40 -66 0 -60 40C-52 30 -50 -40 -46 -82Z', { fill: '#FFF9E8' }),
    [[-38, -74, 11, 6], [44, -68, 8, 5], [56, -16, 6, 9], [-56, 24, 7, 5], [20, -82, 6, 4], [52, 26, 7, 4], [-20, 52, 8, 4]].map(([a, b, rx, ry], i) =>
      path(blob(a, b, rx, ry, rng(200 + i), .3, 7), { fill: C.spot })),
    path(body, s('none', 6)),
    // 捲邊
    path('M-72 -92C-40 -74 30 -76 72 -92C68 -82 60 -76 46 -73C10 -66 -40 -70 -72 -92Z', s('#F6DDAE', 4)),
    line('M42 -74C58 -40 58 10 48 50', '#D9AE72', 4),
    // 臉
    g({},
      line('M-46 -52q12 -11 25 -3M21 -55q13 -8 25 3', C.plum, 5),
      ell(-30, -26, 13, 18, { fill: C.plum }), ell(30, -26, 13, 18, { fill: C.plum }),
      circ(-34, -33, 6, { fill: '#fff' }), circ(26, -33, 6, { fill: '#fff' }), circ(-25, -18, 3, { fill: '#fff' }), circ(35, -18, 3, { fill: '#fff' }),
      ell(-49, -1, 14, 8.5, { fill: '#F5948A', opacity: .85 }), ell(49, -1, 14, 8.5, { fill: '#F5948A', opacity: .85 }),
      path('M-26 -4Q0 3 26 -4C24 24 12 36 0 36C-12 36 -24 24 -26 -4Z', s('#8E2F45', 5)),
      path('M-15 26C-8 15 9 15 16 26C9 35 -8 35 -15 26Z', { fill: '#F47C7C' }),
      path('M-21 -1Q0 4 21 -1L20 6Q0 11 -20 6Z', { fill: '#fff' })),
    // 紅白紙套
    path('M-75 52L-60 62L-45 52L-30 62L-15 52L0 62L15 52L30 62L45 52L60 62L75 52C75 68 73 84 70 96C60 124 -60 124 -70 96C-73 84 -75 68 -75 52Z', { fill: '#FFF9F0' }),
    [-58, -30, -2, 26, 54].map(sx => path(`M${sx - 2} 60L${sx + 10} 61L${sx + 8} ${sx > 40 || sx < -45 ? 110 : 117}L${sx - 3} ${sx > 40 || sx < -45 ? 108 : 116}Z`, { fill: C.red })),
    path('M-75 52L-60 62L-45 52L-30 62L-15 52L0 62L15 52L30 62L45 52L60 62L75 52C75 68 73 84 70 96C60 124 -60 124 -70 96C-73 84 -75 68 -75 52Z', s('none', 6)),
    // 左手（叉腰）
    limb('M-70 8C-108 20 -110 52 -76 66'), glove(-72, 68, 100, 1),
  );
}

// ================= 首頁主視覺 =================
{
  const R = rng(77);
  const out = [];
  startReuse('scene-hero');
  const defs = lin('scene-hero-front', [[0, '#C4EADB'], [1, '#8FCFB7']])
    + rad('scene-hero-glow', [[0, '#FFE88A', .95], [.6, '#FFD75A', .45], [1, '#FFD75A', 0]])
    + rad('scene-hero-back', [[0, '#FFF6D6'], [.72, '#FFEDC0'], [1, '#FFE2A8']]);

  // 後方圓形光暈與放射線（讓主視覺有舞台感）
  out.push(circ(360, 360, 346, { fill: 'url(#scene-hero-back)' }));
  for (let i = 0; i < 18; i++)
    out.push(use('ray', () => path('M0 0H344A344 344 0 0 1 341 48Z', { fill: '#fff', opacity: .38 }), `translate(360 360) rotate(${i * 20})`));
  out.push(circ(360, 360, 346, s('none', 6, '#F6CD84')));

  // 支柱
  for (const x of [112, 596]) out.push(rect(x, 180, 18, 250, 8, s(C.wood, 5)), line(`M${x + 5} 190V420`, '#E2A567', 4));

  // 攤車後方招牌板（圖案）
  out.push(rect(132, 206, 460, 190, 14, s('#FFF4DC', 5)));
  for (let i = 0; i < 4; i++)
    out.push(use(`tiles${i % 2}`, () => Array.from({ length: 11 }, (_, c) => rect(c * 40, 0, 36, 36, 6, { fill: (c + i) % 2 ? '#D3EFE3' : '#E3F5EC' })).join(''), tr(146, 220 + i * 40)));
  // 掛著的塑膠袋
  out.push(g({ transform: tr(552, 236) },
    path('M-9 14Q-12 -4 -4 0Q-3 6 -5 14H5Q3 6 4 0Q12 -4 9 14Q24 30 20 52Q16 60 0 58Q-16 60 -20 52Q-24 30 -9 14Z', s('#FFF9F4', 3.5)),
    [-12, 0, 12].map(px => path(`M${px - 3} 22q2 -6 6 -6l1 40h-7Z`, { fill: C.red }))));

  // 燈泡串
  out.push(line('M126 222Q240 270 360 232Q480 270 596 222', C.plum, 3));
  for (const [x, y] of [[166, 237], [214, 249], [266, 249], [316, 242], [404, 242], [454, 249], [506, 249], [556, 238]])
    out.push(use('bulb', () => circ(0, 11, 20, { fill: 'url(#scene-hero-glow)' }) + rect(-4, -3, 8, 8, 2, { fill: C.plum })
      + ell(0, 13, 8, 10, s('#FFE066', 2.5)) + circ(-2.5, 10, 2.2, { fill: '#fff' }), tr(x, y)));

  // 遮陽棚
  const ax = 70, aw = 580, m = 10;
  out.push(path(`M112 70Q360 46 608 70L${ax + aw} 176H${ax}Z`, { fill: '#FFF6E4' }));
  for (let i = 0; i < m; i += 2) {
    const tx = v => 112 + v * 49.6, ty = v => 70 - Math.sin(v / m * Math.PI) * 12;
    out.push(path(`M${n(tx(i))} ${n(ty(i))}L${n(tx(i + 1))} ${n(ty(i + 1))}L${ax + (i + 1) * 58} 176H${ax + i * 58}Z`, { fill: C.red }));
  }
  out.push(path(`M112 70Q360 46 608 70L${ax + aw} 176H${ax}Z`, s('none', 5)));
  out.push(path('M118 82Q200 74 250 72L246 90Q180 92 112 98Z', { fill: '#fff', opacity: .35 }));
  for (let i = 0; i < m; i++) {
    const x = ax + i * 58;
    out.push(path(`M${x} 176h58v18q-4 28 -29 28t-29 -28Z`, s(i % 2 ? '#FFF6E4' : C.red, 5)),
      line(`M${x + 11} 184v12`, i % 2 ? '#fff' : '#FF9A8C', 5));
  }
  // 棚頂圓招牌：花生
  out.push(circ(360, 62, 44, s('#FFC93C', 5)), circ(360, 62, 33, s('#FFF4DC', 3)),
    g({ transform: tr(360, 62, 35) },
      path('M0 -28C13 -28 19 -18 14 -7C12 -2 12 2 15 8C21 19 13 29 0 29C-13 29 -21 19 -15 8C-12 2 -12 -2 -14 -7C-19 -18 -13 -28 0 -28Z', s(C.nut, 4)),
      line('M-8 -18l8 6M2 -22l8 6M-9 10l10 8M0 7l9 7', C.nutD, 2.5),
      ell(-6, -17, 4, 6, { fill: C.nutL })),
    sparkle(306, 50, 11, '#FFF8C8', 2.5), sparkle(414, 80, 9, '#FFF8C8', 2.5));

  // 燈籠
  const lantern = x => [line(`M${x} 214V236`, C.plum, 3), circ(x, 268, 52, { fill: 'url(#scene-hero-glow)' }),
    ell(x, 268, 34, 30, s(C.red, 5)),
    line(`M${x - 18} 245Q${x - 32} 268 ${x - 18} 291M${x} 239V297M${x + 18} 245Q${x + 32} 268 ${x + 18} 291`, '#C13E3A', 2.5),
    ell(x - 14, 256, 7, 11, { fill: '#FF9A8C' }),
    rect(x - 16, 231, 32, 11, 3, s('#FFC93C', 3.5)), rect(x - 16, 293, 32, 11, 3, s('#FFC93C', 3.5)),
    line(`M${x - 8} 307v20M${x} 307v26M${x + 8} 307v20`, '#F2A81D', 4)];
  out.push([92, 628].map(x => use('lantern', () => lantern(0).join(''), tr(x, 0))));

  // ---- 檯面上的東西 ----
  // 冰桶（三桶看得到冰）
  const tub = (x, fl, k) => [
    g({ transform: tr(x - 31, 322 - k) }, scoop(fl, 0, 0, .96, 4.2, x)),
    g({ transform: tr(x - 12, 338 - k) }, scoop(fl, 0, 0, .78, 4.2, x + 1)),
    path(`M${x - 37} 370L${x - 31} 424H${x + 31}L${x + 37} 370Z`, s('#C9D3E0', 5)),
    path(`M${x + 12} 372H${x + 34}L${x + 28} 421H${x + 14}Z`, { fill: '#97A4BA' }),
    line(`M${x - 25} 380L${x - 22} 414`, '#F4F8FC', 6),
    rect(x - 42, 362, 84, 14, 7, s('#E8EEF6', 4.5))];
  out.push(rect(138, 390, 166, 30, 6, s(C.woodD, 5)), line('M146 398H296', '#C98A50', 4),
    g({ transform: 'translate(0 -28)' }, tub(178, 'taro', 0), tub(262, 'pineapple', 6)));

  // 大花生糖磚（發光）
  out.push(ell(416, 366, 138, 92, { fill: 'url(#scene-hero-glow)' }));
  {
    const top = 'M322 346L342 312Q345 306 354 306H478Q487 306 490 312L510 346Z';
    const front = 'M322 346H510V410Q510 420 500 420H332Q322 420 322 410Z';
    out.push(path(front, { fill: '#C27C31' }));
    const row = i => Array.from({ length: 10 }, (_, col) =>
      peanut(334 + col * 18.5 + i * 8 + R.r(-3, 3), 360 + i * 17 + R.r(-2, 2), R.r(5, 6), R.r(-50, 50), R.pick(['#F3C982', '#FAD99A', '#E2A454']), 1.6, '#8A4E1E'));
    const nuts = [];
    for (let i = 0; i < 4; i++) nuts.push(i < 2 ? g({ id: `scene-hero-row${i}` }, row(i)) : `<use href="#scene-hero-row${i - 2}" transform="translate(0 34)"/>`);
    out.push(nuts);
    out.push(rect(330, 350, 14, 66, 4, { fill: '#fff', opacity: .25 }), rect(484, 348, 25, 70, 0, { fill: '#5A2A10', opacity: .22 }),
      path(front, s('none', 5)), path(top, s('#EBAA52', 5)));
    for (let row = 0; row < 3; row++) for (let col = 0; col < 7; col++)
      out.push(peanut(358 + col * 20 + (row % 2) * 8 + R.r(-2, 2) - row * 5, 315 + row * 11, R.r(4, 5), R.r(-30, 30), R.pick(['#FBDCA0', '#FFE7B5']), 1.3, '#B06F2C'));
    out.push(path('M360 346L384 308H404L380 346Z', { fill: '#fff', opacity: .3 }), line('M328 347H504', '#FFE3A8', 3.5));
  }
  // 刨刀在糖磚上
  out.push(g({ transform: tr(428, 291, -6) },
    path('M-38 -6C-48 -20 -42 -32 -31 -32C-20 -32 -17 -20 -24 -6Z', s(C.wood, 4.5)),
    path('M26 -6C22 -20 27 -36 38 -36C48 -36 49 -24 43 -20C40 -15 42 -10 44 -6Z', s(C.wood, 4.5)),
    path('M2 -34L19 -29L8 -4L-6 -8Z', s('#DCE4EE', 3.5)),
    rect(-56, -8, 112, 28, 6, s(C.wood, 5)), rect(-52, -4, 104, 7, 3, { fill: '#E2A567' }),
    path('M-36 20H36L30 26H-44Z', s('#E9F0F8', 3.5))));
  // 刨下來的花生捲屑
  const curl = (x, y, k, rot) => g({ transform: tr(x, y, rot, k) },
    line('M-14 8C-16 -10 10 -16 14 -2C17 10 2 14 -2 6C-4 0 2 -3 6 0', C.plum, 13),
    line('M-14 8C-16 -10 10 -16 14 -2C17 10 2 14 -2 6C-4 0 2 -3 6 0', '#F6CB7C', 6.5));
  out.push([[352, 292, .95, -20], [507, 276, .8, 40], [520, 318, .6, -30]].map(([x, y, k, a]) => use('curl', () => curl(0, 0, 1, 0), tr(x, y, a, k))));
  for (let i = 0; i < 7; i++) out.push(circ(R.r(330, 530), R.r(262, 302), R.r(2, 4), s(R.pick(['#F6CB7C', '#D9984A']), 1.5, C.nutD)));
  out.push(sparkle(334, 322, 16, '#fff', 2.5), sparkle(505, 356, 13, '#fff', 2.5), sparkle(454, 396, 9), sparkle(394, 266, 10, '#FFF3A8', 2.5));

  // 香菜罐
  out.push(cilantro(552, 372, 44, -38, 3.5), cilantro(566, 372, 46, 32, 3.5), cilantro(558, 368, 54, -2, 3.5), cilantro(550, 380, 36, -68, 3.5), cilantro(568, 380, 36, 68, 3.5),
    path('M532 374H586L581 422Q580 426 574 426H544Q538 426 537 422Z', s('#E9F6F6', 4.5)),
    rect(536, 390, 46, 22, 3, s(C.mint, 3)), line('M542 380l2 6M544 416l1 4', '#fff', 4));

  // 檯面板
  out.push(rect(84, 418, 552, 34, 10, s(C.wood, 6)), line('M96 428H624', '#E7B275', 5), line('M96 444H624', C.woodD, 5));

  // 車身
  const front = 'M108 452H612L598 604Q596 618 582 618H138Q124 618 122 604Z';
  out.push(path(front, s('url(#scene-hero-front)', 6)));
  for (let i = 1; i < 9; i++) out.push(line(`M${108 + i * 56} 456L${122 + i * 53} 614`, '#7FBFA6', 3));
  for (let i = 0; i < 9; i++) out.push(line(`M${n(118 + i * 55.6)} 464l2 34`, '#E3F7EE', 5));
  // 扇形花邊
  for (let i = 0; i < 12; i++) out.push(path(`M${108 + i * 42} 452h42q-3 24 -21 24t-21 -24Z`, s(i % 2 ? '#FFF4DC' : '#FFC93C', 4)));
  // 車身右側花生徽章（吉祥物在左）
  out.push(circ(452, 540, 60, s('#FFF4DC', 6)), circ(452, 540, 48, s('#FFD042', 3)),
    g({ transform: tr(452, 540, 0, 1.18) },
      circ(0, 2, 34, s(C.skin, 4.5)), circ(0, 2, 24, s('#E2A452', 0)), circ(0, 2, 19, s(C.cream, 2, '#C9955A')),
      path('M-14 -4C-12 -16 6 -19 12 -10C6 -4 -2 -6 -5 3C-11 4 -15 2 -14 -4Z', { fill: C.taro }),
      path('M2 8C8 2 16 4 17 6C14 16 6 19 -2 17Z', { fill: C.pine }),
      cilantro(-2, 16, 18, -22, 2.5)),
    sparkle(398, 500, 10, '#fff', 2.5), sparkle(508, 578, 8, '#fff', 2.5));
  // 紙袋地瓜球與飲料（車身前的小箱）
  out.push(rect(108, 616, 512, 14, 6, s(C.woodD, 5)));
  // 車輪
  const wheel = (x) => [circ(x, 640, 54, s('#6B4A6E', 6)), circ(x, 640, 40, s(C.wood, 4)),
    Array.from({ length: 8 }, (_, i) => line(`M${x} 640L${n(x + Math.cos(i * Math.PI / 4) * 37)} ${n(640 + Math.sin(i * Math.PI / 4) * 37)}`, C.woodD, 8)),
    circ(x, 640, 14, s('#FFC93C', 4)), circ(x - 4, 636, 4, { fill: '#FFF0B0' }),
    line(`M${x - 44} 620Q${x - 34} 598 ${x - 10} 593`, '#A98AAE', 5)];
  out.push([196, 540].map(x => use('wheel', () => wheel(0).flat().join(''), tr(x, 0))));
  // 把手
  out.push(line('M606 470Q656 468 664 500', C.plum, 20), line('M606 470Q656 468 664 500', C.wood, 10), circ(664, 504, 11, s(C.red, 4.5)));

  // 小板凳上的潤餅皮與花生糖粉碗（右前）
  out.push(path('M584 620L572 686H588L600 634H636L648 686H664L652 620Z', s(C.red, 5)),
    rect(568, 604, 100, 24, 9, s(C.red, 5)), line('M578 612H646', '#FF9A8C', 5),
    [0, 1, 2, 3].map(i => ell(618 + (i % 2) * 3, 600 - i * 9, 46 - i, 12, s(C.skin, 3.5))),
    ell(600, 571, 5, 2.6, { fill: C.spot }), ell(636, 573, 5, 2.6, { fill: C.spot }));

  // 吉祥物
  out.push(mascot(198, 530, .96));

  // 漂浮裝飾
  out.push(peanut(66, 402, 11, -30, '#F3C982', 3.5, C.plum), peanut(656, 402, 9, 40, '#F3C982', 3.5, C.plum), peanut(318, 660, 9, 15, '#F3C982', 3.5, C.plum),
    cilantro(60, 470, 26, -40, 3), cilantro(380, 678, 26, 70, 3), cilantro(668, 348, 26, 30, 3),
    sparkle(48, 340, 14, '#fff', 3), sparkle(676, 450, 12, '#fff', 3), sparkle(414, 650, 15, '#fff', 3), sparkle(200, 36, 14, '#fff', 3), sparkle(520, 34, 11, '#fff', 3));

  save('scene/hero.svg', 720, 720, out, defs);
}

// ================= 偷吃的橘貓 =================
{
  const fur = '#F6A03C', dark = '#D2701F', light = '#FFC877';
  const tail = 'M126 100C146 98 150 70 138 48C130 34 132 18 142 16';
  const paw = (x, y) => [path(`M${x - 17} ${y + 10}C${x - 20} ${y - 8} ${x + 14} ${y - 10} ${x + 16} ${y + 6}Q${x + 16} ${y + 14} ${x + 6} ${y + 14}H${x - 8}Q${x - 16} ${y + 16} ${x - 17} ${y + 10}Z`, s('#FFF4DC', 4)),
    line(`M${x - 8} ${y + 6}v7M${x + 1} ${y + 6}v7`, C.plum, 2.5)];
  const body = 'M50 86C62 58 96 46 122 50C148 54 154 84 144 106C138 120 126 124 108 122L64 122C46 118 40 102 50 86Z';
  const head = 'M14 62C8 54 10 34 14 18C15 13 19 13 23 16L40 30C47 28 57 28 64 31L80 18C84 15 88 17 88 22C88 36 88 48 86 56C96 68 92 90 76 100C62 108 38 108 24 100C8 90 4 74 14 62Z';
  save('scene/cat.svg', 160, 130, [
    line(tail, C.plum, 22), line(tail, fur, 13),
    line('M142 82l-11 -3M143 58l-11 4M131 30l11 3', dark, 6),
    path(body, { fill: fur }),
    line('M98 52q4 12 -2 22M116 51q6 13 0 26M134 60q2 10 -7 20', dark, 7),
    path(body, s('none', 5)),
    // 後腿
    path('M112 88C130 76 148 92 142 112C138 122 128 124 118 122Z', s(fur, 4)),
    path('M98 122C98 112 118 108 130 114Q138 124 124 125H104Q98 126 98 122Z', s('#FFF4DC', 4)),
    paw(78, 111),
    // 頭
    path(head, { fill: fur }),
    path('M18 24L32 33Q22 40 17 46Z', { fill: '#F7A9A0' }), path('M83 24L70 34Q80 40 84 47Z', { fill: '#F7A9A0' }),
    line('M44 33l2 13M53 32v16M62 33l-2 13', dark, 5),
    line('M12 74l13 3M15 86l11 -1M87 72l-13 4M84 86l-11 -2', dark, 4.5),
    path('M26 82C30 72 44 74 49 80C54 74 68 72 72 82C74 96 62 102 49 102C36 102 24 96 26 82Z', { fill: '#FFF4DC' }),
    path(head, s('none', 5)),
    // 瞇瞇狡猾眼（瞳孔看左）
    path('M18 61L44 67C42 78 22 76 18 61Z', s('#FFE45C', 3.5)), path('M80 61L54 67C56 78 76 76 80 61Z', s('#FFE45C', 3.5)),
    ell(26, 68, 4, 5.5, { fill: C.plum }), ell(62, 70, 4, 5.5, { fill: C.plum }),
    circ(24.5, 66.5, 1.6, { fill: '#fff' }), circ(60.5, 68.5, 1.6, { fill: '#fff' }),
    line('M16 56L45 66M82 56L53 66', C.plum, 4.5),
    path('M44 80Q49 78 54 80Q52 86 49 86Q46 86 44 80Z', s('#E4574A', 2)),
    line('M49 86v4M36 89Q43 96 49 90Q55 96 66 85', C.plum, 3),
    path('M59 91L62 98L65 87Z', s('#FFFFFF', 2)),
    ell(19, 82, 6, 3.6, { fill: '#F47C6C', opacity: .7 }), ell(78, 82, 6, 3.6, { fill: '#F47C6C', opacity: .7 }),
    line('M27 85L5 82M28 91L8 97M71 84L92 78M70 90L94 92', C.plum, 2),
    line('M22 56Q26 44 36 39', light, 4),
    // 伸出去偷的前爪
    paw(24, 108),
  ]);
}
