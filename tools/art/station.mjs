// node tools/art/station.mjs  →  assets/station/*.svg
import { C, rng, n, s, path, line, ell, circ, rect, g, tr, lin, rad, clip, save, blob, smooth, peanut, cilantro, sparkle, scoop, ball } from './station-lib.mjs';

// ---------- 花生糖磚 ----------
{
  const R = rng(11);
  const front = 'M4 36H216V106Q216 115 206 115H14Q4 115 4 106Z';
  const top = 'M4 36L15 10Q17 5 25 5H195Q203 5 205 10L216 36Z';
  const nuts = [];
  // 側面：等距抖動，上下密度一致
  for (let row = 0; row < 6; row++) for (let col = 0; col < 12; col++) {
    const x = 8 + col * 18.6 + (row % 2) * 9 + R.r(-3.5, 3.5), y = 42 + row * 13.6 + R.r(-2.5, 2.5);
    nuts.push(peanut(x, y, R.r(4.6, 6), R.r(-55, 55), R.pick(['#F3C982', '#EDB868', '#FAD99A', '#E2A454']), 1.5, '#8A4E1E'));
  }
  for (let i = 0; i < 90; i++) nuts.push(circ(R.r(8, 212), R.r(38, 114), R.r(.8, 2), { fill: R.pick(['#FFE7B5', '#8A4E1E', '#F3C982']) }));
  const topNuts = [];
  for (let row = 0; row < 3; row++) for (let col = 0; col < 12; col++) {
    const x = 20 + col * 16.4 + (row % 2) * 8 + R.r(-3, 3), y = 11 + row * 9.5 + R.r(-1.5, 1.5);
    topNuts.push(peanut(x, y, R.r(3.6, 4.8), R.r(-30, 30), R.pick(['#FBDCA0', '#F5CB82', '#FFE7B5']), 1.2, '#B06F2C'));
  }
  save('station/block.svg', 220, 120, [
    path(front, { fill: '#C27C31' }),
    g({ 'clip-path': 'url(#station-block-f)' }, nuts,
      rect(4, 30, 16, 90, 0, { fill: '#fff', opacity: .16 }), rect(24, 30, 5, 90, 0, { fill: '#fff', opacity: .22 }),
      rect(188, 30, 30, 90, 0, { fill: '#5A2A10', opacity: .24 }),
      rect(120, 30, 9, 90, 0, { fill: '#FFF3C8', opacity: .14 })),
    path(top, { fill: '#E5A24C' }),
    g({ 'clip-path': 'url(#station-block-t)' }, topNuts,
      path('M38 36L62 5H86L62 36Z', { fill: '#fff', opacity: .28 }), path('M70 36L94 5H101L77 36Z', { fill: '#fff', opacity: .25 }),
      path('M160 36L180 5H216V36Z', { fill: '#B4661F', opacity: .15 })),
    path(front, s('none', 5)), path(top, s('none', 5)),
    line('M9 37H211', '#FFE3A8', 3),
    sparkle(30, 20, 9), sparkle(178, 50, 7), sparkle(52, 80, 5), sparkle(198, 14, 5),
  ], clip('station-block-f', path(front, {})) + clip('station-block-t', path(top, {})));
}

// ---------- 刨刀 ----------
{
  const body = 'M8 40Q8 33 16 33H114Q123 33 123 41L121 64Q121 69 115 69H15Q9 69 9 63Z';
  save('station/planer.svg', 130, 80, [
    // 刀片上端（斜插穿過刨身）
    path('M73 8L91 14L80 40L63 34Z', s('#C9D3DF', 3.5)),
    path('M76 12L82 14L72 35L68 34Z', { fill: '#F4F8FC' }),
    // 前把手
    path('M26 34C22 26 16 22 20 15C24 8 36 8 40 15C44 22 38 26 36 34Z', s(C.wood, 4)),
    path('M23 17C25 12 31 11 34 13C28 14 26 18 27 23C23 22 22 20 23 17Z', { fill: '#E2A567' }),
    // 後把手
    path('M98 34C96 22 100 8 110 7C119 6 123 13 118 19C113 24 114 29 116 34Z', s(C.wood, 4)),
    line('M103 27C102 19 105 12 111 11', '#E2A567', 3.5),
    path(body, { fill: C.wood }),
    path('M9 58H122L121 64Q121 69 115 69H15Q9 69 9 63Z', { fill: C.woodD }),
    path('M13 37H118V43H13Z', { fill: '#DC9B5B' }),
    line('M18 49C32 47 40 52 54 50M84 52C94 49 104 53 114 50M20 55C30 54 34 56 42 55', C.woodD, 2),
    ell(100, 46, 4, 2.6, s('#8A5229', 0)),
    path(body, s('none', 5)),
    // 刀口與壓鐵
    path('M63 33L83 33L75 54L56 54Z', s('#8A5229', 3)),
    path('M72 17L86 22L73 54L60 54Z', s('#AEBACA', 3)),
    path('M75 21L79 22L68 49L64 49Z', { fill: '#E8EEF5' }),
    circ(74, 34, 3.4, s('#FFC93C', 2)),
    // 底部刀刃（貼齊 y=76）
    path('M30 69H104L98 76H14Z', s('#DCE4EE', 3)),
    line('M30 72H88', '#FFFFFF', 2),
    sparkle(24, 72, 6, '#fff'), sparkle(84, 13, 5),
  ]);
}

// ---------- 不鏽鋼淺盤 ----------
{
  const outer = 'M19 5H231Q240 5 241 13L246 62Q247 75 233 75H17Q3 75 4 62L9 13Q10 5 19 5Z';
  const inner = 'M28 14H222Q229 14 230 21L233 52Q234 60 224 60H26Q16 60 17 52L20 21Q21 14 28 14Z';
  save('station/tray.svg', 250, 80, [
    path(outer, s('url(#station-tray-o)', 5)),
    line('M8 62Q9 70 19 70H231Q241 70 242 62', '#8794A8', 3),
    line('M14 56L17 16Q18 10 24 10H226', '#FFFFFF', 3),
    path(inner, s('url(#station-tray-i)', 3)),
    path('M21 22Q22 17 28 17H222Q228 17 229 22L229 27Q228 23 220 23H30Q23 23 21 29Z', { fill: '#7E8BA0', opacity: .55 }),
    path('M52 58L78 26H96L70 58Z', { fill: '#fff', opacity: .35 }), path('M80 58L104 27H110L87 58Z', { fill: '#fff', opacity: .3 }),
    line('M30 55H220', '#F4F8FC', 2.5),
    sparkle(225, 67, 6), sparkle(33, 20, 5),
  ], lin('station-tray-o', [[0, '#EEF3F8'], [.7, '#C3CDDA'], [1, '#9DA9BC']]) + lin('station-tray-i', [[0, '#9EABBE'], [.45, '#C6D0DC'], [1, '#DFE6EE']]));
}

// ---------- 花生糖粉小山 ----------
{
  const R = rng(5);
  const d = 'M7 57C3 57 3 52 10 50C24 46 34 39 47 30C58 22 68 26 78 17C86 8 96 4 108 5C122 6 128 16 139 20C150 24 159 19 170 29C181 39 190 45 201 50C208 53 207 57 202 57Z';
  const bits = [];
  for (let i = 0; i < 260; i++) bits.push(circ(R.r(8, 202), R.r(8, 56), R.r(.7, 1.9), { fill: R.pick(['#F9DCA0', '#FFEDC2', '#B8722F', '#E7AE5C', '#9C5B24']) }));
  for (let i = 0; i < 17; i++) bits.push(peanut(R.r(34, 176), R.r(24, 50), R.r(2.4, 3.6), R.r(-60, 60), '#FBDCA0', 1, '#9C5B24'));
  save('station/powder.svg', 210, 60, [
    path(d, { fill: '#E2A452' }),
    g({ 'clip-path': 'url(#station-powder-c)' },
      path('M108 5C122 16 112 27 134 34C154 40 150 50 172 57H210V0Z', { fill: '#C98538' }),
      path('M47 30C58 22 68 26 78 17C86 8 96 4 108 5C94 12 90 23 76 30C64 36 52 36 34 42Z', { fill: '#F5C77D' }),
      path('M0 50Q105 43 210 50V60H0Z', { fill: '#B97830', opacity: .35 }),
      bits),
    path(d, s('none', 4.5)),
    sparkle(80, 22, 6), sparkle(138, 30, 4.5),
  ], clip('station-powder-c', path(d, {})));
}

// ---------- 砧板 ----------
{
  const face = rect(6, 6, 238, 116, 24, { fill: '#EBC187' });
  const R = rng(3);
  const grain = [];
  for (let i = 0; i < 9; i++) {
    const y = 17 + i * 12 + R.r(-2, 2), x = R.r(16, 60), e = R.r(160, 232);
    grain.push(line(`M${n(x)} ${n(y)}C${n(x + 40)} ${n(y - R.r(1, 5))} ${n(e - 60)} ${n(y + R.r(1, 6))} ${n(e)} ${n(y)}`, '#D9A86A', R.r(1.4, 2.4), { opacity: .75 }));
  }
  save('station/board.svg', 250, 140, [
    rect(5, 14, 240, 121, 25, s(C.wood, 5)),
    line('M24 128H226', C.woodD, 4),
    face,
    g({ 'clip-path': 'url(#station-board-c)' },
      rect(6, 44, 238, 38, 0, { fill: '#F2CD97' }),
      grain,
      ell(52, 96, 9, 3.4, s('#D9A86A', 2, '#C28D50')),
      line('M150 40l26 -5M162 100l30 4M92 55l18 2', '#FBE3B6', 2)),
    rect(6, 6, 238, 116, 24, s('none', 5)),
    line('M13 98V30Q14 13 32 13H210', '#FDEAC4', 4),
    circ(224, 64, 8, s(C.woodD, 3)), line('M218 63Q224 56 230 63', '#5C3418', 2),
  ], clip('station-board-c', face));
}

// ---------- 潤餅皮 ----------
{
  const R = rng(21);
  const d = blob(110, 62, 104, 56, R, .022, 26);
  const spots = [];
  // 焦斑：集中在外圈
  for (let i = 0; i < 26; i++) {
    const a = R.r(0, Math.PI * 2), k = R.r(.38, .88);
    const x = 110 + Math.cos(a) * 100 * k, y = 62 + Math.sin(a) * 53 * k;
    const rr = R.r(2.2, 6.5);
    spots.push(path(blob(x, y, rr, rr * .62, R, .35, 7), { fill: C.spot, opacity: .85 }));
    if (i % 3 === 0) spots.push(path(blob(x + 1, y, rr * .45, rr * .3, R, .3, 6), { fill: '#C9955A', opacity: .8 }));
  }
  for (let i = 0; i < 60; i++) spots.push(circ(R.r(20, 200), R.r(16, 108), R.r(.6, 1.3), { fill: '#E9CB97' }));
  save('station/skin.svg', 220, 124, [
    path(d, { fill: C.skin }),
    g({ 'clip-path': 'url(#station-skin-c)' },
      ell(110, 62, 104, 56, { fill: 'none', stroke: '#F1D8A8', 'stroke-width': 13 }),
      ell(84, 44, 58, 26, { fill: '#FFF8E4' }),
      spots,
      line('M38 36Q58 18 96 14M168 98Q184 90 193 80', '#FFFDF2', 3.5),
      line('M24 70Q34 66 38 74M180 36Q190 40 188 48M96 108Q108 102 122 107', '#E8C691', 2)),
    path(d, s('none', 4)),
  ], clip('station-skin-c', path(d, {})));
}

// ---------- 鋪料層（不超出 cx110 cy62 rx86 ry42） ----------
const inE = (x, y, rx = 86, ry = 42) => ((x - 110) / rx) ** 2 + ((y - 62) / ry) ** 2 <= 1;
function scatter(R, count, rx, ry, make) {
  const out = [];
  while (out.length < count) {
    const x = R.r(110 - rx, 110 + rx), y = R.r(62 - ry, 62 + ry);
    if (inE(x, y, rx, ry)) out.push(make(x, y));
  }
  return out;
}
{
  const R = rng(31);
  save('station/lay-powder1.svg', 220, 124, [
    path(blob(110, 62, 70, 32, R, .1, 18), { fill: '#E7AE5C', opacity: .4 }),
    path(blob(104, 60, 50, 22, R, .15, 14), { fill: '#DC9C48', opacity: .35 }),
    scatter(R, 210, 80, 38, (x, y) => circ(x, y, R.r(.7, 1.8), { fill: R.pick(['#D9984A', '#C07E32', '#E9B567', '#A9652A']) })),
    scatter(R, 14, 70, 32, (x, y) => peanut(x, y, R.r(1.8, 2.6), R.r(-60, 60), '#F3C982', .8)),
  ]);
}
{
  const R = rng(32);
  save('station/lay-powder2.svg', 220, 124, [
    path(blob(110, 63, 80, 38.5, R, .045, 26), { fill: '#A9652A' }),
    path(blob(110, 61, 78, 36.5, R, .045, 24), { fill: '#DB9844' }),
    path(blob(99, 55, 52, 22, R, .12, 16), { fill: '#EDB766' }),
    path(blob(130, 72, 34, 14, R, .2, 12), { fill: '#E9AD59' }),
    scatter(R, 270, 80, 38, (x, y) => circ(x, y, R.r(.8, 2.1), { fill: R.pick(['#FFE7B5', '#F9D08C', '#B06A28', '#C9842F']) })),
    scatter(R, 38, 72, 33, (x, y) => peanut(x, y, R.r(2.4, 3.8), R.r(-60, 60), R.pick(['#FBDCA0', '#F3C982']), 1.1, '#9C5B24')),
    sparkle(72, 48, 5), sparkle(146, 76, 4), sparkle(126, 40, 3.5),
  ]);
}
{
  // 香菜：四周散落，中央留空
  const R = rng(33);
  const leaves = [[42, 56, -60, 19], [56, 40, -25, 18], [58, 80, -120, 20], [80, 32, 10, 17], [84, 93, 165, 17], [112, 31, -5, 16], [116, 96, 185, 16], [140, 33, 30, 18], [144, 90, 145, 19], [164, 45, 55, 19], [164, 76, 115, 18], [180, 62, 85, 17], [44, 70, -100, 15]];
  const out = leaves.map(([x, y, a, sz]) => {
    const rd = a * Math.PI / 180;
    // 原點在葉柄，往回退半片讓葉心落在指定點
    return cilantro(x - Math.sin(rd) * sz * .45, y + Math.cos(rd) * sz * .45, sz, a, 1.7, '#2F6B35');
  });
  for (const [x, y, a] of [[66, 62, -80], [155, 61, 95], [97, 34, 0], [127, 91, 170], [68, 87, -140], [160, 82, 130]])
    out.push(cilantro(x, y, 8, a, 1.3, '#2F6B35'));
  save('station/lay-cilantro.svg', 220, 124, out);
}
{
  const out = [[46, 62, 13], [76, 37, 12.5], [146, 37, 12.5], [176, 62, 13], [110, 89, 13]].map(([x, y, r], i) => {
    const R = rng(40 + i);
    const d = blob(x, y, r, r * .82, R, .04, 9);
    return [path(d, { fill: '#FFFDF6' }),
      path(`M${n(x + r * .9)} ${n(y - 2)}C${n(x + r)} ${n(y + r * .7)} ${n(x - r * .2)} ${n(y + r)} ${n(x - r * .8)} ${n(y + r * .4)}C${x} ${n(y + r * .55)} ${n(x + r * .7)} ${n(y + r * .35)} ${n(x + r * .9)} ${n(y - 2)}Z`, { fill: '#E7DCEB' }),
      path(d, s('none', 2.8)),
      ell(x - r * .35, y - r * .32, r * .26, r * .16, { fill: '#fff' }),
      circ(x + r * .15, y - r * .05, 1, { fill: '#D8CBDD' }), circ(x - r * .1, y + r * .25, .9, { fill: '#D8CBDD' })];
  });
  save('station/lay-mochi.svg', 220, 124, out);
}
{
  const d = 'M46 51C64 29 76 34 74 52C72 74 66 92 82 91C97 89 92 48 101 34C110 23 118 33 114 52C110 74 109 93 124 91C139 88 130 49 140 38C150 29 158 39 154 54C150 72 158 82 172 70';
  save('station/lay-milk.svg', 220, 124, [
    line(d, '#D2AA6A', 8.5), line(d, '#FFF9E8', 5.5), line(d, '#FFFFFF', 1.8, { transform: 'translate(-1 -1.2)' }),
    circ(172, 70, 4.6, s('#FFF9E8', 1.6, '#D2AA6A')), circ(46, 51, 3.6, s('#FFF9E8', 1.6, '#D2AA6A')),
    circ(63, 74, 2.6, s('#FFF9E8', 1.4, '#D2AA6A')), circ(166, 46, 2.2, s('#FFF9E8', 1.4, '#D2AA6A')),
  ]);
}

// ---------- 冰淇淋球 ----------
for (const f of ['taro', 'pineapple', 'peanut']) save(`station/scoop-${f}.svg`, 66, 62, scoop(f));

// ---------- 花生捲 ----------
{
  const R = rng(51);
  const body = 'M30 16C70 11 120 13 160 10C176 9 184 20 190 34C196 52 188 76 164 80C122 84 72 80 30 78C14 77 6 64 6 47C6 30 14 18 30 16Z';
  const spots = [];
  for (let i = 0; i < 16; i++) {
    const rr = R.r(2, 6);
    spots.push(path(blob(R.r(76, 148), R.r(18, 74), rr, rr * .6, R, .35, 7), { fill: C.spot, opacity: .85 }));
  }
  const paper = 'M32 15Q52 14 74 14L80 22L72 29L80 37L72 45L80 53L72 61L80 69L73 81Q50 81 30 79C14 78 5 64 5 47C5 29 14 17 32 15Z';
  const stripes = [];
  for (let x = -10; x < 100; x += 20) stripes.push(path(`M${x + 16} 8H${x + 26}L${x + 6} 88H${x - 4}Z`, { fill: C.red }));
  // 右端切面
  const cut = [
    ell(163, 45, 31, 36, s(C.skin, 4.5)),
    ell(164, 45, 25.5, 30, s('#E2A452', 0)),
  ];
  for (let i = 0; i < 40; i++) {
    const a = R.r(0, 6.28), k = R.r(.82, .96);
    cut.push(circ(164 + Math.cos(a) * 25 * k, 45 + Math.sin(a) * 29 * k, R.r(.8, 1.7), { fill: R.pick(['#FFE7B5', '#9C5B24']) }));
  }
  cut.push(
    path(blob(164, 45, 20, 24, R, .05, 12), s('#FFF4DC', 2, '#E3BE86')),
    path('M148 38C150 24 166 20 176 28C172 38 160 40 158 48C152 50 147 46 148 38Z', s(C.taro, 2, C.taroD)),
    path('M178 34C186 46 184 62 172 66C166 62 170 54 166 48C168 40 172 36 178 34Z', s(C.pine, 2, '#DE9416')),
    path('M148 52C156 48 166 54 168 66C158 72 150 64 148 52Z', s(C.nut, 2, C.nutD)),
    path('M152 34C154 29 160 27 165 28', s('none', 2.2, C.taroL)),
    cilantro(166, 52, 15, -30, 1.6, '#2F6B35'), cilantro(161, 52, 13, 70, 1.6, '#2F6B35'), cilantro(166, 52, 11, -100, 1.5, '#2F6B35'),
    circ(153, 30, 1.6, { fill: '#fff' }),
  );
  save('station/roll.svg', 200, 90, [
    path(body, { fill: C.skin }),
    g({ 'clip-path': 'url(#station-roll-b)' },
      rect(0, 58, 200, 30, 0, { fill: '#EFD29E' }),
      rect(0, 20, 200, 9, 4, { fill: '#FFF9E8' }), spots,
      line('M84 66C104 60 126 68 142 62', '#D9AE72', 2.5)),
    path(body, s('none', 5)),
    // 紙套
    path(paper, { fill: '#FFF9F0' }),
    g({ 'clip-path': 'url(#station-roll-p)' }, stripes,
      rect(0, 62, 100, 24, 0, { fill: '#5A1E30', opacity: .16 }), rect(10, 21, 64, 6, 3, { fill: '#fff', opacity: .55 })),
    path(paper, s('none', 4.5)),
    cut,
    sparkle(98, 26, 5),
  ], clip('station-roll-b', path(body, {})) + clip('station-roll-p', path(paper, {})));
}

// ---------- 油鍋 ----------
{
  const R = rng(61);
  const bubbles = [];
  for (let i = 0; i < 34; i++) {
    const a = R.r(0, 6.28), k = R.r(.55, .93);
    const x = 105 + Math.cos(a) * 80 * k, y = 58 + Math.sin(a) * 35 * k, r = R.r(1.3, 4);
    bubbles.push(circ(x, y, r, s('#FFD65C', 1.2, '#C9801A')), circ(x - r * .3, y - r * .35, r * .3, { fill: '#FFF8D0' }));
  }
  save('station/pot.svg', 210, 130, [
    // 雙耳
    path('M20 50C4 48 3 70 12 74L26 74L28 64L15 64C13 60 15 58 22 59Z', s('#8B93A8', 4.5)),
    path('M190 50C206 48 207 70 198 74L184 74L182 64L195 64C197 60 195 58 188 59Z', s('#8B93A8', 4.5)),
    path('M10 58C12 96 40 126 105 126C170 126 198 96 200 58Z', s('url(#station-pot-b)', 5)),
    line('M24 86C36 106 58 116 82 119', '#C3CAD9', 5), line('M180 92Q174 100 166 105', '#8F98AF', 3),
    ell(105, 58, 96, 48, s('#AEB6C8', 5)),
    line('M16 52C24 26 64 13 105 13C140 13 172 22 188 37', '#EEF2FA', 4),
    ell(105, 58, 87, 41, s('#4A455C', 3)),
    ell(105, 58, 84, 38, { fill: 'url(#station-pot-oil)' }),
    path('M24 50C36 30 68 22 105 22C138 22 168 29 183 43C160 34 135 31 105 31C70 31 42 37 24 50Z', { fill: '#C9801A', opacity: .55 }),
    ell(68, 45, 24, 7, { fill: '#FFF3B0', opacity: .75, transform: 'rotate(-13 68 45)' }),
    line('M118 86Q146 83 164 72', '#FFF0A0', 3.5),
    bubbles,
    circ(34, 100, 3, s('#E3E8F2', 1.5)), circ(176, 100, 3, s('#E3E8F2', 1.5)),
    sparkle(30, 34, 6),
  ], lin('station-pot-b', [[0, '#7E869C'], [.3, '#A9B1C4'], [.75, '#666E86'], [1, '#50566E']], 0, 0, 1, 0)
    + rad('station-pot-oil', [[0, '#FFD34A'], [.65, '#F7B52C'], [1, '#D98A16']], .42, .45, .6));
}

// ---------- 地瓜球（鍋中份） ----------
const POS = [[24, 27, 15.5], [56, 25, 15], [15, 44, 11.5], [65, 43, 14], [39, 43, 16]];
{
  const ring = POS.map(([x, y, r]) => ell(x, y + r * .6, r * 1.08, r * .55, s('none', 2, '#FFF0A0', { opacity: .9 })));
  save('station/balls-raw.svg', 84, 64, [ring, POS.map(([x, y, r], i) => ball(x, y, r * .9, 'raw', 70 + i, 2.8))]);
  save('station/balls-done.svg', 84, 64, [
    ring, POS.map(([x, y, r], i) => ball(x, y, r * 1.04, 'done', 80 + i, 2.8)),
    sparkle(73, 12, 7.5, '#FFFBE0', 1.4, '#CF7A18'), sparkle(8, 13, 5.5, '#FFFBE0', 1.4, '#CF7A18'),
  ]);
  const smoke = d => [line(d, C.plum, 6.5), line(d, '#B9AFC2', 3.4)];
  save('station/balls-burnt.svg', 84, 64, [
    POS.map(([x, y, r], i) => ball(x, y + 3, r * .93, 'burnt', 90 + i, 2.8)),
    smoke('M22 19C15 14 27 11 21 4'), smoke('M43 25C35 19 49 14 42 5'), smoke('M64 18C58 13 70 11 65 5'),
  ]);
}
{
  const bag = 'M9 34L15 31L21 35L28 31L36 35L44 31L51 35L58 31L63 34L66 71Q67 76 61 76H11Q5 76 6 71Z';
  save('station/balls-bag.svg', 72, 80, [
    path('M11 33L14 19Q36 24 58 19L61 33Z', s('#B98A52', 3.5)),
    ball(21, 27, 11.5, 'done', 101, 2.8), ball(50, 27, 11.5, 'done', 102, 2.8), ball(36, 17, 12.5, 'done', 103, 2.8),
    ball(34, 34, 11, 'done', 104, 2.8),
    path(bag, { fill: '#D9AD72' }),
    path('M52 36L58 31L63 34L66 71Q67 76 61 76H52Z', { fill: '#BD8C52' }),
    path('M12 37L17 35L15 72H10Z', { fill: '#EFCB95' }),
    path(bag, s('none', 4)),
    line('M52 37V74', '#9C6E3A', 2),
    // 紙袋上的紅色花生章
    circ(32, 57, 12.5, s('#FFF4DC', 2.5, C.red)),
    path('M27 51C31 47 37 50 36 54C41 56 42 63 37 65C32 67 29 63 30 60C25 59 23 54 27 51Z', s(C.nut, 2)),
    circ(30, 53.5, 1.4, { fill: C.nutL }),
    sparkle(61, 12, 6, '#FFFBE0', 1.3, '#CF7A18'),
  ]);
}

// ---------- 飲料桶 ----------
{
  const barrel = (cx, key, liquid, dark, light, icon) => {
    const body = `M${cx - 43} 30Q${cx - 46} 62 ${cx - 41} 88Q${cx - 39} 98 ${cx - 28} 98H${cx + 28}Q${cx + 39} 98 ${cx + 41} 88Q${cx + 46} 62 ${cx + 43} 30Z`;
    return [
      // 桶身：玻璃內看得到飲料
      path(body, { fill: '#D8EFEA' }),
      path(`M${cx - 43.5} 38Q${cx - 22} 34 ${cx} 38T${cx + 43.5} 38Q${cx + 46} 66 ${cx + 41} 88Q${cx + 39} 98 ${cx + 28} 98H${cx - 28}Q${cx - 39} 98 ${cx - 41} 88Q${cx - 46} 66 ${cx - 43.5} 38Z`, { fill: liquid }),
      path(`M${cx + 24} 39H${cx + 43.5}Q${cx + 46} 66 ${cx + 41} 88Q${cx + 39} 98 ${cx + 28} 98H${cx + 16}Q${cx + 32} 80 ${cx + 24} 39Z`, { fill: dark }),
      line(`M${cx - 43} 38Q${cx - 22} 34 ${cx} 38T${cx + 43} 38`, light, 3),
      path(body, s('none', 5)),
      line(`M${cx - 34} 44Q${cx - 37} 64 ${cx - 33} 85`, '#FFFFFF', 5.5, { opacity: .7 }),
      line(`M${cx - 24} 44V56`, '#FFFFFF', 2.5, { opacity: .7 }),
      // 標牌
      circ(cx, 63, 17, s(C.cream, 3)), icon,
      // 蓋子
      path(`M${cx - 46} 30Q${cx - 46} 20 ${cx - 32} 17Q${cx} 9 ${cx + 32} 17Q${cx + 46} 20 ${cx + 46} 30Z`, s('#C9D2E0', 4.5)),
      line(`M${cx - 37} 24Q${cx - 24} 17 ${cx - 2} 16`, '#FFFFFF', 3.5),
      path(`M${cx - 9} 14V10Q${cx - 9} 5 ${cx} 5Q${cx + 9} 5 ${cx + 9} 10V14Z`, s(C.red, 3.5)),
      rect(cx - 46, 27, 92, 7, 3.5, s('#9AA5BA', 3)),
      // 水龍頭（出水口 y=118）
      path(`M${cx - 6} 100V111Q${cx - 6} 118 ${cx} 118Q${cx + 6} 118 ${cx + 6} 111V100Z`, s('#E4C062', 3.5)),
      rect(cx - 12, 96, 24, 11, 4, s('#FFC93C', 3.5)),
      path(`M${cx - 3} 96V91H${cx - 9}V86H${cx + 9}V91H${cx + 3}V96Z`, s(C.red, 3)),
      line(`M${cx - 7} 100H${cx + 4}`, '#FFF0B0', 2),
    ];
  };
  save('station/drink-machine.svg', 210, 130, [
    // 木架
    path('M8 108L6 126H20L24 108ZM202 108L204 126H190L186 108ZM101 108L99 126H111L109 108Z', s(C.woodD, 3.5)),
    rect(4, 99, 202, 12, 5, s(C.wood, 4.5)),
    line('M12 103H198', '#DC9B5B', 3),
    barrel(55, 'tea', '#2F5B36', '#1E3F2B', '#6FA05A', [
      cilantroLike(55, 74),
    ]),
    barrel(155, 'melon', '#D88A1E', '#A9601A', '#FFC65A', [melonIcon(155, 63)]),
  ]);
  function cilantroLike(x, y) {
    // 青草茶：兩片薄荷葉
    return g({ transform: tr(x, y) },
      path('M0 0C-14 -1 -15 -14 -12 -19C-2 -18 3 -10 0 0Z', s(C.leaf, 2.5)),
      path('M1 1C1 -11 8 -16 14 -16C16 -7 10 1 1 1Z', s(C.leafL, 2.5)),
      line('M0 0L-8 -13M1 1L10 -10', '#D4F2B0', 1.6));
  }
  function melonIcon(x, y) {
    // 冬瓜
    return g({ transform: tr(x, y, -28) },
      rect(-13, -8, 26, 17, 8.5, s('#7FBF6A', 2.5)),
      line('M-7 -4H5M-9 1H-4M2 3H8', '#CDE9B8', 2),
      path('M12 -1q5 -1 5 -6', s('none', 2.5, C.woodD)));
  }
}

// ---------- 杯子 ----------
{
  const cup = 'M7 22H53L46 77Q45 81 40 81H20Q15 81 14 77Z';
  const straw = [
    path('M31 42L40 5Q41 3 44 3.5L47 4.5Q49 5.5 48 8L39 43Z', s('#FFF9F0', 2.8)),
    path('M38.5 11L46.5 13L45 19L37 17ZM35.5 23L43.5 25L42 31L34 29Z', { fill: C.red }),
  ];
  const front = [
    path(cup, s('none', 3.8)),
    rect(4, 18.5, 52, 7, 3.5, s('#EAF7FA', 3)),
    line('M14 31L19 72', '#FFFFFF', 4, { opacity: .85 }),
    line('M44 66L42 74', '#FFFFFF', 2.5, { opacity: .7 }),
  ];
  const ribs = line('M16 66H44M16.8 72H43.2', '#FFFFFF', 1.6, { opacity: .45 });
  save('station/cup-empty.svg', 60, 84, [
    path(cup, { fill: '#DDF1F4', opacity: .55 }), ell(30, 76, 13, 3, { fill: '#B8DCE4', opacity: .7 }),
    line('M46 34L42 68', '#B8DCE4', 3), path('M31 42L25 74L33 74L39 43Z', s('#FFF9F0', 2.8, C.plum, { opacity: .75 })), straw, ribs, front,
  ]);
  const liquid = 'M9.5 33Q20 30 30 33T50.5 33L45 77Q44.5 79.5 40 79.5H20Q15.5 79.5 15 77Z';
  const base = [path(cup, { fill: '#DDF1F4', opacity: .6 }), straw];
  save('station/cup-tea.svg', 60, 84, [
    base,
    path(liquid, { fill: '#38522A' }),
    path('M39 33.5Q45 32 50.5 33L45 77Q44.5 79.5 40 79.5H36Q42 62 39 33.5Z', { fill: '#26391F' }),
    line('M10 33Q20 30 30 33T50 33', '#8DB35C', 3.5),
    line('M36 36L33 48', '#FFF9F0', 3, { opacity: .28 }),
    ribs, front,
    // 薄荷葉
    path('M21 30C9 30 6 20 7 13C18 13 24 20 21 30Z', s(C.leafL, 2.6)),
    path('M22 30C19 20 25 14 33 14C35 23 30 30 22 30Z', s(C.leaf, 2.6)),
    line('M21 29L11 17M22 29L29 19', '#E2FAC4', 1.5),
    circ(23, 55, 2, { fill: '#8DB35C' }), circ(33, 68, 1.5, { fill: '#8DB35C' }),
  ]);
  const ice = (x, y, a) => g({ transform: tr(x, y, a) },
    rect(-7.5, -7.5, 15, 15, 4, s('#FFE7AE', 2.2, '#B8721A')), line('M-4 1V-4H1', '#FFFFFF', 2.4));
  save('station/cup-melon.svg', 60, 84, [
    base,
    path(liquid, { fill: '#EC9A1E' }),
    path('M39 33.5Q45 32 50.5 33L45 77Q44.5 79.5 40 79.5H36Q42 62 39 33.5Z', { fill: '#C6730F' }),
    line('M10 33Q20 30 30 33T50 33', '#FFD36B', 3.5),
    ice(22, 33, -14), ice(38, 36, 18), ice(26, 49, 22),
    circ(36, 62, 2, { fill: '#FFD36B' }), circ(25, 68, 1.4, { fill: '#FFD36B' }),
    ribs, front,
  ]);
}
