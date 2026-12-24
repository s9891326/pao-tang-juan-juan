import { P, C, path, line, circ, ell, rect, at, spark, leaf, bunch, peanut, scoop, teaCup, melonCup, ballsBag, goldBall } from './icons-lib.mjs';

// 餅皮堆
const sheet = (y, top) =>
  path(`M5 ${y}C5 ${y - 16} 25 ${y - 24} 48 ${y - 24}C73 ${y - 24} 91 ${y - 15} 91 ${y}C91 ${y + 15} 71 ${y + 23} 47 ${y + 23}C23 ${y + 23} 5 ${y + 15} 5 ${y}Z`, top);
const skin = sheet(65, C.toast) + sheet(54, '#F5DDB0') + sheet(42, C.skin) +
  ell(30, 36, 6, 4, C.toast, 0) + ell(60, 30, 4.5, 3, C.toast, 0) + ell(66, 48, 7, 4.5, C.toast, 0) + ell(42, 51, 4, 2.6, C.toast, 0) +
  circ(48, 37, 2.2, C.pea[0], 0) + circ(73, 38, 2, C.pea[0], 0) + line('M15 39Q21 28 38 24', '#fff', 4);

// 花生糖粉碗
const powder =
  path('M11 51C15 45 22 46 26 36C32 30 36 20 48 17C60 20 63 31 70 36C74 45 82 45 85 51Z', C.pea[2]) +
  path('M48 19C58 22 62 32 69 37C73 45 79 45 83 49H55C62 38 55 28 48 19Z', C.pea[0], 0) +
  [[36, 38, 3.5], [48, 29, 3], [58, 43, 3.8], [28, 47, 2.6], [45, 45, 2.4], [68, 47, 2.4]].map(([x, y, r]) => circ(x, y, r, C.pea[1], 0)).join('') +
  circ(41, 30, 2, '#fff', 0) +
  path('M7 50H89C89 72 74 88 48 88C22 88 7 72 7 50Z', C.mint[0]) +
  path('M87 55C84 74 70 86 50 86C68 80 78 68 80 55Z', C.mint[1], 0) +
  line('M16 63Q48 74 80 63', C.red[0], 5) + line('M17 58Q20 70 28 77', '#fff', 4) +
  rect(5, 46, 86, 9, 4.5, C.mint[2]) +
  peanut(80, 76, 0.6, 38);

const taro = scoop(48, 49, 1.3, C.taro, circ(10, -6, 2.6, C.taro[1], 0) + circ(2, 4, 2, C.taro[2], 0) + circ(18, 3, 2.2, C.taro[1], 0));
const pineapple = scoop(43, 48, 1.22, C.pine, circ(-4, 2, 2.4, C.pine[2], 0) + circ(9, -8, 2, C.pine[1], 0)) +
  at(69, 68, 1,
    path('M-24 -10H24C24 9 13 20 0 20C-13 20 -24 9 -24 -10Z', '#C98A1B') +
    path('M-18 -10H18C18 5 10 13 0 13C-10 13 -18 5 -18 -10Z', C.pine[2], 2.5) +
    line('M0 -9V12M-2 -9L-13 5M2 -9L13 5', '#E5A51E', 2.5) +
    path('M-6 -10Q0 -2 6 -10Z', C.cream, 2) +
    line('M-19 8l4 -3M-8 16l2 -4M8 16l-2 -4M19 8l-4 -3', '#8A5229', 2), -24);
const peanutIce = scoop(43, 45, 1.22, ['#B9773A', '#8A5229', '#E0A864'],
  [[4, -17], [15, -4], [-8, -2], [3, 8], [-19, 5], [19, 9]].map(([x, y], i) => ell(x, y, 3.6, 2.8, C.pea[2], 0, `transform="rotate(${i * 37} ${x} ${y})"`)).join('')) +
  peanut(70, 66, 1.15, 40, 3.5);

const cilantro = bunch(48, 51, 0.99);

const mochiOne = (x, y, r) => ell(x, y, r, r * 0.86, '#FFFDF8') +
  path(`M${x + r - 3} ${y - 2}Q${x + r - 4} ${y + r * 0.75} ${x - r * 0.5} ${y + r * 0.7}Q${x + r * 0.5} ${y + r * 0.45} ${x + r - 3} ${y - 2}Z`, '#DED6EA', 0) +
  ell(x - r * 0.35, y - r * 0.35, r * 0.25, r * 0.16, '#fff', 0) +
  circ(x - 6, y + 2, 2.2, P, 0) + circ(x + 6, y + 2, 2.2, P, 0) + line(`M${x - 2.5} ${y + 6}Q${x} ${y + 9} ${x + 2.5} ${y + 6}`, P, 2) +
  ell(x - 11, y + 7, 3.2, 2, '#F8B4AC', 0) + ell(x + 11, y + 7, 3.2, 2, '#F8B4AC', 0);
const mochi = ell(48, 76, 43, 13, C.cil[0]) + line('M15 76H81', C.cil[2], 3) +
  mochiOne(48, 32, 24) + mochiOne(27, 61, 23) + mochiOne(69, 61, 23);

// 煉乳罐傾倒
const milk =
  ell(28, 85, 21, 7, C.cream) +
  at(59, 35, 0.84,
    rect(-27, -24, 54, 50, 6, C.steel[0], 4.2) +
    path('M-27 -12H27V15H-27Z', C.red[0], 3.6) + path('M-27 4H27V15H-27Z', C.red[1], 0) +
    ell(0, 1.5, 14, 12, C.cream, 3.6) + at(0, 1.5, 1, path('M0 -9C6 -2 8 1 8 4C8 12 -8 12 -8 4C-8 1 -6 -2 0 -9Z', C.pine[0], 2.8), 115) +
    rect(-29, -28, 58, 9, 4, C.steel[2], 4.2) + rect(-29, 21, 58, 9, 4, C.steel[2], 4.2) +
    line('M-21 -8V11', '#fff', 4.5), -115) +
  path('M52 58C40 54 24 58 24 70C24 78 26 80 23 85Q29 89 35 85C32 80 33 75 33 71C34 65 42 65 49 68Q55 66 52 58Z', C.cream, 3.2) +
  line('M29 70Q30 63 40 61', '#fff', 2.5) + spark(79, 77, 9, C.pine[0], 2.5);

const balls = ballsBag(48, 49, 1.1);
const tea = teaCup(49, 51, 0.95);
const melon = melonCup(49, 51, 0.95);
const nocilantro = bunch(48, 50, 0.92) +
  `<circle cx="48" cy="48" r="39" fill="none" stroke="${P}" stroke-width="14"/>` + line('M21 21L75 75', P, 14) +
  `<circle cx="48" cy="48" r="39" fill="none" stroke="${C.red[0]}" stroke-width="8"/>` + line('M21 21L75 75', C.red[0], 8) +
  line('M15 37A35 35 0 0 1 35 15', C.red[2], 2.5);

export const ing = { skin, powder, taro, pineapple, peanut: peanutIce, cilantro, mochi, milk, balls, tea, melon, nocilantro };
