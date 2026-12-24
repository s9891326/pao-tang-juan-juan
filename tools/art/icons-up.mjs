import { P, C, n, path, line, circ, ell, rect, at, spark, leaf, peanut, goldBall, planer, mascot } from './icons-lib.mjs';

const shaving = (x, y, s, rot) => at(x, y, s, path('M-11 4C-13 -9 9 -12 11 -1C12 8 1 10 -1 3C1 6 7 5 6 0C3 -7 -8 -4 -5 6Z', C.pea[2], 3 / s), rot);
const blade = planer(47, 46, 1.06) + shaving(20, 78, 1, -10) + shaving(42, 84, 0.8, 30) +
  spark(79, 17, 13, C.pine[0], 2.5) + spark(16, 22, 8, C.pine[0], 2.5) + spark(83, 72, 9, C.pine[0], 2.5);

const bladeP = 'M0 -6C-13 -12 -15 -29 -2 -30C11 -31 12 -16 4 -5Z';
const fan = path('M42 66H54L57 83H39Z', C.mint[1]) + rect(23, 80, 50, 12, 6, C.mint[0]) +
  circ(40, 86, 2.5, C.red[0], 0) + circ(48, 86, 2.5, C.pine[0], 0) + circ(56, 86, 2.5, C.cream, 0) +
  circ(48, 39, 35, '#EAF7F3', 4) +
  at(48, 39, 1, [0, 120, 240].map((a) => `<g transform="rotate(${a + 20})">${path(bladeP, C.mint[1], 3)}</g>`).join('')) +
  `<circle cx="48" cy="39" r="35" fill="none" stroke="${P}" stroke-width="7"/><circle cx="48" cy="39" r="35" fill="none" stroke="${C.mint[0]}" stroke-width="2.5"/>` +
  line('M48 6V72M15 39H81M25 16L71 62M71 16L25 62', P, 1.8, 'opacity=".55"') +
  circ(48, 39, 9, C.red[0]) + circ(45, 36, 2.5, '#fff', 0) +
  line('M84 14Q91 19 92 28M5 52Q6 60 11 66', C.mint[1], 4);

const fryer = path('M6 49H18V61H9Q5 58 6 49Z', C.wood[1]) + path('M90 49H78V61H87Q91 58 90 49Z', C.wood[1]) +
  path('M13 46H83C83 72 70 86 48 86C26 86 13 72 13 46Z', '#5D5470') +
  path('M80 51C78 70 66 83 50 84C66 77 72 66 73 51Z', '#463B5A', 0) + line('M19 58Q22 70 31 77', '#A79DBB', 4) +
  ell(48, 46, 38, 15, C.steel[0]) + ell(48, 46, 31, 10.5, C.pine[0], 3) +
  path('M22 48Q34 58 52 56Q70 55 76 48Q70 57 48 57Q28 57 22 48Z', C.pine[1], 0) +
  goldBall(34, 43, 10) + goldBall(60, 45, 11) + goldBall(48, 37, 9.5) +
  circ(23, 46, 2.5, C.pine[2], 0) + circ(73, 44, 3, C.pine[2], 0) +
  line('M30 25Q24 18 30 12Q34 8 31 4M50 23Q44 16 50 10M68 26Q62 19 68 13Q72 9 69 5', P, 7) +
  line('M30 25Q24 18 30 12Q34 8 31 4M50 23Q44 16 50 10M68 26Q62 19 68 13Q72 9 69 5', '#fff', 2.6) +
  path('M30 86Q33 93 39 88Q42 95 48 90Q54 95 57 88Q63 93 66 86Q56 89 48 89Q40 89 30 86Z', '#FF8A34', 2.5);

const barrel = (x, col) => at(x, 0, 1,
  rect(-19, 18, 38, 52, 7, col[0]) + path('M7 20H17V63Q17 68 12 68H7Z', col[1], 0) +
  rect(-21, 30, 42, 6, 3, C.steel[0], 3) + rect(-21, 56, 42, 6, 3, C.steel[0], 3) +
  path('M-20 20Q-18 9 0 9Q18 9 20 20Z', C.steel[2]) + circ(0, 8, 4.5, C.red[0], 3) +
  line('M-12 40V52', col[2], 4.5) +
  rect(-5, 63, 10, 10, 2, C.steel[0], 3) + rect(-8, 60, 16, 5, 2, C.red[0], 2.5));
const drink = rect(5, 74, 86, 8, 3, C.wood[0]) + line('M14 82V91M82 82V91', P, 9) + line('M14 82V90M82 82V90', C.wood[1], 3.5) +
  barrel(26, ['#4E7F43', '#33592F', '#86B86A']) + barrel(70, ['#E29A32', '#B9701C', '#FFCB6B']);

const oneBoard = (dy, rot, fill, side) => at(48, 48 + dy, 1,
  rect(-41, -15, 82, 36, 9, side) + rect(-41, -21, 82, 34, 9, fill) +
  circ(31, -4, 4.5, C.cream, 3) + line('M-30 -11Q-10 -16 8 -10M-32 2Q-14 -2 2 3M10 4H20', side, 2.6), rot);
const board = oneBoard(17, 5, C.wood[0], C.wood[1]) + oneBoard(-15, -10, '#EBC58C', C.wood[0]) + spark(83, 15, 9, C.pine[0], 2.5);

const recipe =
  path('M15 13Q15 7 21 7H78Q83 7 83 12V81Q83 89 75 89H21Q15 89 15 83Z', C.cream) +
  line('M24 83H80', C.toast, 2.5) +
  path('M13 12Q13 6 19 6H73Q78 6 78 11V74Q78 79 73 79H19Q13 79 13 73Z', C.red[0]) +
  path('M13 12Q13 6 19 6H25V79H19Q13 79 13 73Z', C.red[1], 3) +
  line('M13 22H25M13 40H25M13 58H25', C.cream, 3) +
  rect(33, 16, 37, 52, 6, C.pine[2], 3) + peanut(51.5, 42, 1.12, 28, 3) +
  path('M59 79H71V93L65 88L59 93Z', C.pine[0], 3) + line('M31 12H60', C.red[2], 3);

const neon = (d, col, w = 5) => line(d, col, w + 5, 'opacity=".35"') + line(d, col, w) + line(d, '#fff', 1.4);
const sign = line('M27 4V16M69 4V16', P, 5) +
  rect(5, 14, 86, 72, 14, '#3B2340', 4) + rect(10, 19, 76, 62, 10, '#57346A', 0) +
  neon('M17 25H79Q81 25 81 29V71Q81 75 77 75H19Q15 75 15 71V29Q15 25 19 25', '#FF6FA5', 3) +
  neon('M31 43C29 58 32 68 34 68H60C64 68 66 58 64 43', C.pine[0], 4.5) +
  neon('M31 43Q40 50 49 44Q57 38 64 43', C.pine[0], 3.5) +
  neon('M34 42C31 28 43 27 47 31C52 26 64 29 61 40', '#C69BFF', 4) +
  neon('M57 30Q62 23 70 26Q68 34 61 34', '#7DF08A', 3) +
  line('M40 55V57M55 55V57M43 61Q48 65 52 61', '#FFF4DC', 3.5) +
  spark(12, 11, 9, C.pine[0], 2.5) + spark(86, 87, 8, C.pine[0], 2.5);

const stool =
  path('M22 32L11 85Q10 90 15 90H24Q28 90 29 85L36 40ZM74 32L85 85Q86 90 81 90H72Q68 90 67 85L60 40Z', C.red[0]) +
  path('M40 36L37 76H46L47 40ZM56 36L59 76H50L49 40Z', C.red[1], 3) +
  path('M24 61Q48 68 72 61L74 69Q48 77 22 69Z', C.red[0], 3) +
  path('M14 23H82L79 37Q48 47 17 37Z', C.red[1]) +
  ell(48, 22, 36, 15, C.red[0]) + ell(48, 21, 26, 9.5, 'none', 2.5) + ell(48, 21, 8, 3.5, C.red[1], 2.5) +
  line('M19 19Q24 12 37 10', C.red[2], 4) + line('M17 80L22 55', C.red[2], 3.5);

export const up = { blade, fan, fryer, drink, board, recipe, sign, stool };
