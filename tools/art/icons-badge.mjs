import { P, C, n, path, line, circ, ell, rect, at, spark, leaf, bunch, peanut, scoop, flame, crown, star, goldBall, mascot, roll, planer } from './icons-lib.mjs';

const TIER = { bronze: ['#D08A52', '#A5643A', '#EDB98A'], silver: ['#B9C4D6', '#8593AD', '#E1E7F1'], gold: ['#FFC93C', '#D9961A', '#FFE593'] };
function cap(t) {
  const [base, dark, light] = TIER[t];
  const N = 22, pt = (r, a) => `${n(64 + r * Math.cos(a))} ${n(64 + r * Math.sin(a))}`;
  let d = `M${pt(55, -Math.PI / 2 - Math.PI / N)}`;
  for (let i = 0; i < N; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / N;
    d += `Q${pt(63.5, a)} ${pt(55, a + Math.PI / N)}`;
  }
  return path(d + 'Z', base, 4.5) + circ(64, 64, 50, dark, 0) + circ(64, 64, 46, light, 2.5) +
    line('M24 56A41 41 0 0 1 56 24', '#fff', 4, 'opacity=".75"') + line('M16 44A52 52 0 0 1 30 27', '#fff', 3, 'opacity=".6"');
}

const calendar = (x, y, s) => at(x, y, s,
  rect(-30, -26, 60, 56, 7, C.cream) + path('M-30 -10V-19Q-30 -26 -23 -26H23Q30 -26 30 -19V-10Z', C.red[0]) +
  line('M-16 -33V-20M16 -33V-20', P, 7) +
  [0, 1, 2].map((i) => [0, 1].map((j) => rect(-21 + i * 16, -2 + j * 14, 10, 8, 2, C.toast, 0)).join('')).join(''));

// 銅
const first = spark(30, 36, 9, C.pine[0], 2.5) + spark(98, 96, 8, C.pine[0], 2.5) + roll(63, 68, 1.1, 3.5, -22) +
  path('M68 20H84V42L76 36L68 42Z', C.red[0], 3) + star(76, 27, 6.5, C.pine[0], 2, null, null);

const slip = (x, y, rot, mark) => at(x, y, 1,
  path('M-24 -30H24V28L18 33L12 28L6 33L0 28L-6 33L-12 28L-18 33L-24 28Z', C.cream) + mark, rot);
const serve50 = slip(55, 63, -15, '') + slip(68, 60, 9, '') + slip(63, 66, -2,
  line('M-15 -17H13M-15 -5H15M-15 7H3', '#9A86A8', 4)) +
  rect(50, 25, 26, 13, 4, C.red[0], 3) + circ(83, 84, 17, C.cil[0]) + line('M75 84L81 90L92 77', P, 10) + line('M75 84L81 90L92 77', '#fff', 5);

const combo10 = flame(64, 63, 1.4) + spark(32, 40, 7, '#fff', 2.5) + spark(98, 46, 9, '#fff', 2.5);

const sun = (x, y) => [0, 45, 90, 135, 180, 225, 270, 315].map((a) => at(x, y, 1, path('M-5 -17L0 -27L5 -17Z', '#FF9A35', 2.5), a)).join('') +
  circ(x, y, 15, C.pine[0]) + circ(x - 5, y - 1, 2, P, 0) + circ(x + 5, y - 1, 2, P, 0) + line(`M${x - 5} ${y + 5}Q${x} ${y + 10} ${x + 5} ${y + 5}`, P, 2.5);
const day5 = calendar(55, 70, 1.02) + sun(86, 45);

const burntBall = (x, y, r) => goldBall(x, y, r, ['#4A3540', '#2E2029', '#8A7380'], 3.5) +
  line(`M${x - 7} ${y + 6}l6 -4l2 6l7 -3`, '#E4574A', 2.5);
const smoke = 'M46 44Q36 34 45 27Q50 22 46 16M66 38Q56 29 65 22M84 46Q76 37 84 31Q89 26 86 20';
const burnt = line(smoke, P, 10) + line(smoke, '#F4F0F6', 4.5) +
  burntBall(46, 72, 18) + burntBall(83, 73, 17) + burntBall(64, 89, 17) +
  line('M55 62l5 5M60 62l-5 5M71 62l5 5M76 62l-5 5', P, 0) + burntBall(64, 59, 17) +
  line('M55 53l7 6M62 53l-7 6M69 53l7 6M76 53l-7 6', '#fff', 3) ;

const orange = '#F39A3D', orangeD = '#C9701F';
const broom = at(88, 62, 1,
  line('M0 -38V8', P, 10) + line('M0 -38V8', C.wood[2], 4) +
  path('M-10 8H10L17 36Q10 33 6 39Q0 33 -5 39Q-10 33 -16 36Z', C.pine[0]) +
  line('M-5 19L-8 30M2 19V31M8 19L10 29', C.pine[1], 2.5) + rect(-11, 6, 22, 8, 3, C.red[0], 3), 22);
const catHead = at(52, 70, 1,
  path('M-27 -8L-28 -34L-9 -23Q0 -26 9 -23L28 -34L27 -8Q33 3 28 12Q20 28 0 28Q-20 28 -28 12Q-33 3 -27 -8Z', orange) +
  path('M-23 -27L-22 -16L-14 -22ZM23 -27L22 -16L14 -22Z', '#F8A7A0', 0) +
  line('M-7 -23L-5 -15M0 -24V-14M7 -23L5 -15M-29 3L-22 4M29 3L22 4', orangeD, 4) +
  ell(0, 13, 17, 11, C.cream, 0) +
  path('M-18 -5Q-11 -12 -4 -3Q-11 2 -18 -5ZM18 -5Q11 -12 4 -3Q11 2 18 -5Z', C.pine[0], 2.5) +
  circ(-10, -4.5, 2.3, P, 0) + circ(10, -4.5, 2.3, P, 0) +
  path('M-4 6H4L0 11Z', C.red[0], 2) + line('M-10 15Q-5 19 0 12Q5 19 10 15', P, 2.6) +
  line('M-19 10L-36 7M-19 15L-34 19M19 10L34 7M19 15L33 19', P, 2));
const cat = broom + catHead;

const hand = at(64, 36, 1,
  path('M-13 -22H13V-4H-13Z', C.taro[1], 3) +
  path('M-14 -6H14Q19 6 15 14Q13 22 8 18L7 10Q4 20 -1 17L-2 10Q-5 20 -10 17L-11 9Q-17 16 -19 8Q-19 0 -14 -6Z', '#F6C7A0'));
const thief = at(64, 77, 1,
  path('M-24 -16Q-22 -35 0 -35Q22 -35 24 -16L27 2H-27Z', '#6F8F7A') +
  path('M-25 -10H25L26 -1H-26Z', '#4C6656', 2.5) +
  path('M-27 -1Q0 -9 27 -1L39 16Q30 23 20 14Q0 7 -20 14Q-30 23 -39 16Z', '#86A891') +
  circ(-10, 17, 3.5, P, 0) + circ(10, 17, 3.5, P, 0) + line('M-15 11L-5 14M15 11L5 14', P, 2.5) +
  path('M27 18Q31 25 27 27Q23 25 27 18Z', '#8FD3F4', 2)) + hand +
  line('M33 46L42 51M31 60H40M95 46L86 51M97 60H88', P, 3.5);

const pkplay = planer(64, 68, 0.9, 3.5, 42) + planer(64, 68, 0.9, 3.5, -42) + spark(64, 34, 12, C.pine[0], 2.5);

// 銀
const person = (x, y, s, col, hair) => at(x, y, s,
  path('M-15 34V18Q-15 5 0 5Q15 5 15 18V34Z', col, 3.5 / s) + circ(0, -8, 13, '#F6C7A0', 3.5 / s) +
  path('M-13 -9Q-14 -23 0 -22Q14 -23 13 -9Q6 -10 2 -15Q-4 -8 -13 -9Z', hair, 2.5 / s) +
  circ(-5, -5, 1.8, P, 0) + circ(5, -5, 1.8, P, 0) + line('M-4 0Q0 3 4 0', P, 2 / s));
const serve300 = person(92, 50, 0.72, C.taro[0], '#7A4A2E') + person(73, 59, 0.9, C.pine[0], '#3B2340') + person(46, 69, 1.12, C.red[0], '#8A5229') +
  path('M84 82L96 90L84 98V93H74V87H84Z', C.cil[2], 2.5);

const lantern = (x, y, s) => at(x, y, s,
  line('M0 -30V-20', P, 3.5 / s) + ell(0, 0, 18, 19, C.red[0], 3.5 / s) +
  line('M-7 -17Q-14 0 -7 17M7 -17Q14 0 7 17M0 -19V19', C.pine[0], 2 / s) +
  rect(-10, -23, 20, 7, 2, C.pine[0], 3 / s) + rect(-10, 16, 20, 7, 2, C.pine[0], 3 / s) +
  line('M-4 24V34M0 24V37M4 24V34', C.pine[1], 2.5 / s));
const day10 = calendar(54, 69, 1.0) + lantern(89, 53, 0.95);

const rays = (col, r1 = 30, r2 = 43, cy = 64) => Array.from({ length: 10 }, (_, i) => {
  const a = (i * Math.PI) / 5 - Math.PI / 2;
  return line(`M${n(64 + r1 * Math.cos(a))} ${n(cy + r1 * Math.sin(a))}L${n(64 + r2 * Math.cos(a))} ${n(cy + r2 * Math.sin(a))}`, col, 5);
}).join('');
const crispy = circ(64, 64, 37, '#FFF6C9', 0) + rays('#F0A620', 33, 43) + goldBall(64, 64, 27, ['#FFC02E', '#E08A12', '#FFF0B0'], 4) +
  circ(57, 66, 3, P, 0) + circ(73, 66, 3, P, 0) + line('M59 74Q65 80 71 74', P, 3) + spark(85, 41, 10, '#fff', 2.5) + spark(41, 87, 7, '#fff', 2.5);

const shave = path('M19 84Q17 70 30 67L44 66Q52 46 68 50Q76 52 78 60L74 49L72 40Q68 31 76 29L88 27Q97 29 95 39Q92 43 87 42L93 63Q100 82 84 92Q70 100 46 94L24 96Q18 94 19 84Z', '#F6C7A0') +
  path('M91 67Q94 82 82 89Q68 96 48 91Q76 88 91 67Z', '#DE9F75', 0) + line('M51 64Q60 52 72 60M72 40H86', '#B9734F', 3) +
  planer(46, 39, 0.64, 3.2, -10) + spark(100, 56, 8, '#fff', 2.5);

const shield = (fill, d) => path(d, fill);
const noC = shield(C.steel[0], 'M64 23Q80 33 101 33Q101 82 64 105Q27 82 27 33Q48 33 64 23Z') +
  path('M64 32Q77 40 93 41Q91 76 64 95Q37 76 35 41Q51 40 64 32Z', C.red[0], 2.5) +
  path('M64 33Q77 40 92 41Q90 76 64 94Z', C.red[1], 0) +
  leaf(64, 61, 1.55, 0, 3.5) + line('M64 76V84', C.cil[2], 5) +
  line('M42 42L86 84', P, 11) + line('M42 42L86 84', '#fff', 5);

const bouquet = bunch(64, 58, 0.98) +
  path('M37 62Q50 72 64 66Q78 72 91 62L70 104Q64 108 58 104Z', C.taro[2]) +
  path('M91 62L70 104Q67 106 64 106L72 70Q82 70 91 62Z', C.taro[0], 0) +
  path('M64 80Q52 70 46 77Q45 87 64 82Q83 87 82 77Q76 70 64 80ZM62 82L54 96L61 94L64 84L68 95L74 95L66 82Z', C.red[0], 3) + circ(64, 81, 4, C.red[1], 2.5) +
  [[34, 46], [94, 48], [64, 24]].map(([x, y]) => circ(x, y, 5, '#fff', 2.5) + circ(x, y, 1.8, C.pine[0], 0)).join('');

const heartAt = (x, y, s, rot = 0) => at(x, y, s, path('M0 13C-9 7 -15 2 -15 -5C-15 -15 -4 -16 0 -8C4 -16 15 -15 15 -5C15 2 9 7 0 13Z', C.red[0], 3 / s) + circ(-8, -6, 2.5, C.red[2], 0), rot);
const influencer = at(56, 66, 1,
  rect(-23, -40, 46, 80, 9, '#5D5470') + rect(-17, -30, 34, 58, 3, '#BDE7F5', 2.5) +
  line('M-6 -35H6', P, 3) + circ(0, 34, 3, C.cream, 0) + heartAt(0, -2, 0.95), -10) +
  heartAt(91, 43, 1.05, 14) + heartAt(94, 74, 0.7, -8) + heartAt(85, 94, 0.5, 10);

const perfect = [[64, 37, 16], [37, 57, 14.5], [91, 57, 14.5], [48, 87, 14.5], [80, 87, 14.5]].map(([x, y, r]) => star(x, y, r, C.pine[0], 3.2)).join('') +
  spark(64, 66, 11, '#fff', 2.5);

const cupG = (x, y, s) => at(x, y, s,
  line('M-10 -9H-17Q-17 5 -6 6M10 -9H17Q17 5 6 6', P, 8) + line('M-10 -9H-17Q-17 5 -6 6M10 -9H17Q17 5 6 6', C.pine[0], 3) +
  rect(-3.5, 8, 7, 9, 1, C.pine[1], 3 / s) + path('M-12 -15H12V-4Q12 10 0 10Q-12 10 -12 -4Z', C.pine[0], 3.5 / s) +
  rect(-10, 15, 20, 7, 2, C.wood[0], 3 / s) + line('M-6 -10V-3', '#fff', 3 / s));
const pkwin = mascot(52, 72, 0.98) +
  line('M69 76Q81 72 87 60', P, 10) + line('M69 76Q81 72 87 60', C.skin, 4) + cupG(89, 46, 1.02) +
  spark(95, 83, 8, '#fff', 2.5) + spark(76, 24, 8, '#fff', 2.5);

// 金
const combo25 = flame(62, 62, 1.5) +
  path('M82 36L57 72H71L63 101L96 60H80L93 36Z', C.pine[0], 4) + line('M82 43L70 62', '#fff', 3) +
  spark(26, 54, 8, '#fff', 2.5);

const fw = (x, y, r, col) => Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4;
  const d = `M${n(x + r * 0.45 * Math.cos(a))} ${n(y + r * 0.45 * Math.sin(a))}L${n(x + r * Math.cos(a))} ${n(y + r * Math.sin(a))}`;
  return line(d, P, 7) + line(d, col, 3.5);
}).join('') + circ(x, y, 3.5, col, 2);
const roof = (y, w, col) => path(`M${64 - w} ${y - 7}Q${64 - w + 9} ${y} ${64 - w + 18} ${y - 10}H${64 + w - 18}Q${64 + w - 9} ${y} ${64 + w} ${y - 7}Q${64 + w - 4} ${y + 8} ${64 + w - 12} ${y + 8}H${64 - w + 12}Q${64 - w + 4} ${y + 8} ${64 - w} ${y - 7}Z`, col, 3.5);
const day15 = fw(38, 40, 15, C.red[0]) + fw(91, 38, 16, C.taro[0]) + fw(65, 27, 10, C.cil[0]) +
  rect(42, 74, 44, 27, 2, C.cream) + rect(56, 82, 16, 19, 7, C.wood[1], 3) + line('M48 76V100M80 76V100', C.red[0], 5) +
  roof(70, 38, C.red[0]) + rect(51, 54, 26, 10, 2, C.cream, 3) + roof(51, 28, '#4BAF8C') + circ(64, 38, 4, C.pine[0], 2.5);

const wing = (flip) => `<g transform="translate(64 0)${flip ? ' scale(-1 1)' : ''}">` +
  path('M12 58C20 34 34 28 50 27Q49 36 41 38Q50 39 47 48Q41 50 36 49Q44 53 39 61Q32 63 27 60Q31 66 25 71Q17 72 12 68Z', '#FFFFFF') +
  line('M22 56Q30 45 39 40M22 63Q27 58 33 55', '#B9C4D6', 3) + '</g>';
const speed = wing(false) + wing(true) +
  path('M52 100V86Q42 77 40 66Q40 59 46 61L52 70V46Q52 39 58 39Q63 39 63 46V41Q63 34 69 34Q75 34 75 41V45Q76 39 81 40Q86 41 86 47V76Q85 85 78 89V100Z', '#F6C7A0') +
  line('M63 46V62M75 45V62', P, 3) + rect(48, 93, 34, 11, 4, C.red[0]) +
  line('M26 80H38M30 91H42M90 80H102M86 91H98', P, 4);

const gcoin = (x, y) => ell(x, y + 5, 18, 8, C.pine[1], 3) + ell(x, y, 18, 8, C.pine[0], 3) + ell(x, y, 10, 4, C.pine[2], 0);
const rich = [[38, 92], [64, 94], [90, 92], [38, 81], [64, 83], [90, 81], [50, 72], [78, 72], [50, 61], [77, 63], [63, 51]].map(([x, y]) => gcoin(x, y)).join('') +
  circ(64, 36, 14, C.pine[0], 3.5) + peanut(64, 36, 0.55, 30, 2) + spark(33, 48, 10, '#fff', 2.5) + spark(95, 54, 8, '#fff', 2.5) + spark(86, 29, 6, '#fff', 2);

const upgrades = circ(64, 64, 42, '#FFF8D4', 0) + rays('#F0A620', 37, 44) +
  circ(47, 92, 8, C.wood[1]) + circ(81, 92, 8, C.wood[1]) + circ(47, 92, 2.2, C.cream, 0) + circ(81, 92, 2.2, C.cream, 0) +
  line('M40 52V72M88 52V72', P, 4.5) + rect(34, 70, 60, 20, 5, C.mint[0]) + path('M37 83H91V86Q91 88 88 88H40Q37 88 37 86Z', C.mint[1], 0) +
  circ(52, 68, 8, C.taro[0], 3) + circ(68, 68, 8, C.pine[0], 3) + rect(56, 76, 16, 9, 3, C.cream, 2.5) +
  path('M38 34H90L98 51H30Z', C.cream) + path('M47 35.5H57L55 51H42ZM71 35.5H81L86 51H73Z', C.red[0], 0) + path('M38 34H90L98 51H30Z', 'none') +
  path('M30 51H47Q47 60 38.5 60Q30 60 30 51ZM64 51H81Q81 60 72.5 60Q64 60 64 51Z', C.red[0], 3) +
  path('M47 51H64Q64 60 55.5 60Q47 60 47 51ZM81 51H98Q98 60 89.5 60Q81 60 81 51Z', C.cream, 3) +
  star(64, 25, 10, C.pine[0], 3);

const inf = 'M64 88C54 76 36 76 36 88C36 100 54 100 64 88C74 76 92 76 92 88C92 100 74 100 64 88Z';
const endless = circ(64, 64, 45, '#4A3A78', 0) +
  path('M66 24C48 25 39 37 40 49C41 63 54 71 68 69C77 68 85 62 88 55C78 59 66 54 63 45C60 36 61 29 66 24Z', C.pine[2]) +
  circ(49, 50, 3.5, C.pine[0], 0) + circ(59, 62, 2.5, C.pine[0], 0) +
  line(inf, P, 13) + line(inf, '#7DE3F4', 6) +
  spark(84, 37, 10, '#fff', 0) + spark(96, 61, 5, '#fff', 0) + spark(31, 68, 6, '#fff', 0);

const pkking = mascot(64, 74, 1.04) + crown(64, 32, 0.78, 3.5) + spark(27, 55, 10, '#fff', 2.5) + spark(101, 55, 10, '#fff', 2.5) + spark(98, 87, 6, '#fff', 2);

const bronze = { first, serve50, combo10, day5, burnt, cat, thief, pkplay };
const silver = { serve300, day10, crispy, shave, nocilantro: noC, cilantro: bouquet, influencer, perfect, pkwin };
const gold = { combo25, day15, speed, rich, upgrades, endless, pkking };
export const badge = Object.fromEntries([['bronze', bronze], ['silver', silver], ['gold', gold]]
  .flatMap(([t, set]) => Object.entries(set).map(([k, v]) => [k, cap(t) + v])));
