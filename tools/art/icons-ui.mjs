import { P, C, n, path, line, circ, ell, rect, at, spark, leaf, peanut, flame, crown, star, mascot } from './icons-lib.mjs';

const coin = circ(32, 32, 27, C.pine[1]) + circ(32, 30.5, 22, C.pine[0], 2.5) +
  peanut(32, 31, 0.95, 32, 2.8) + line('M15 27A18 18 0 0 1 27 13.5', '#fff', 3.5) + spark(49, 15, 7);

const heart = path('M32 57C14 45 5 35 5 23C5 13 12 7 20 7C26 7 30 10 32 15C34 10 38 7 44 7C52 7 59 13 59 23C59 35 50 45 32 57Z', C.red[0]) +
  path('M56 23C56 36 44 47 32 55C28 52 24 50 21 47C38 47 52 36 53 16Q56 19 56 23Z', C.red[1], 0) +
  ell(17, 18, 7, 5, C.red[2], 0, 'transform="rotate(-40 17 18)"') + circ(13.5, 27, 2.3, C.red[2], 0);

const starOn = star(32, 34, 29);
const starOff = star(32, 34, 29, '#B8B4C0', 3.5, '#8D8898', '#E2E0E8');

const clock = line('M15 51L9 58M49 51L55 58', P, 6) +
  circ(14, 14, 8, C.red[0]) + circ(50, 14, 8, C.red[0]) +
  circ(32, 33, 25, C.red[0]) + circ(32, 33, 18, C.cream, 2.5) +
  line('M32 21V33L41 38', P, 4) + circ(32, 33, 3, C.red[0], 2) + line('M12 27A21 21 0 0 1 19 17', C.red[2], 3);

const trash = rect(23, 5, 18, 10, 4, C.mint[1]) +
  path('M12 20H52L48 55Q47 60 42 60H22Q17 60 16 55Z', C.mint[0]) +
  path('M41 21H50.5L46.5 55Q46 58 40 58Z', C.mint[1], 0) +
  line('M23 28L25 51M32 28V51M41 28L39 51', P, 3.5) +
  rect(7, 12, 50, 10, 5, C.mint[0]) + line('M13 17H26', '#fff', 3);

const lock = line('M18 32V20C18 2 46 2 46 20V32', P, 13) + line('M18 32V20C18 2 46 2 46 20V32', C.steel[0], 6) +
  rect(9, 28, 46, 32, 8, C.pine[0]) + path('M10 47H54V52Q54 58 47 58H17Q10 58 10 52Z', C.pine[1], 0) +
  rect(9, 28, 46, 32, 8, 'none') + circ(32, 41, 6, P, 0) + path('M29 43L27 53H37L35 43Z', P, 0) + line('M15 35H23', '#fff', 3.5);

const trophy = line('M18 13H8C6 27 13 34 23 34M46 13H56C58 27 51 34 41 34', P, 10) +
  line('M18 13H8C6 27 13 34 23 34M46 13H56C58 27 51 34 41 34', C.pine[0], 4) +
  rect(27, 36, 10, 14, 2, C.pine[1]) +
  path('M15 6H49V20C49 34 41 42 32 42C23 42 15 34 15 20Z', C.pine[0]) +
  path('M40 8H47V20C47 31 41 39 34 40C40 32 41 22 40 8Z', C.pine[1], 0) +
  rect(17, 48, 30, 12, 3, C.wood[0]) + rect(25, 51, 14, 5, 2, C.pine[2], 0) +
  star(30, 21, 8.5, C.cream, 2, null, null) + line('M20 11V20', '#fff', 3);

let teeth = [];
for (let i = 0; i < 8; i++) {
  const a = (i * Math.PI) / 4;
  for (const [d, r] of [[-0.25, 21], [-0.15, 28], [0.15, 28], [0.25, 21]])
    teeth.push(`${n(32 + r * Math.cos(a + d))} ${n(32 + r * Math.sin(a + d))}`);
}
const gear = path(`M${teeth.join('L')}Z`, C.steel[0]) + circ(32, 32, 16, C.steel[2], 0) + circ(32, 32, 9, C.taro[1]) +
  line('M17 27A16 16 0 0 1 27 17', '#fff', 3.5);

const speaker = path('M6 23H17L32 9Q36 6 36 11V53Q36 58 32 55L17 41H6Q4 41 4 38V26Q4 23 6 23Z', C.mint[0]) +
  path('M7 33H17L34 49V53Q34 55 32 53L18 39H7Z', C.mint[1], 0) + line('M10 28H17', '#fff', 3);
const waves = 'M43 23Q50 32 43 41M50 14Q64 32 50 50';
const sound = speaker + line(waves, P, 10) + line(waves, C.pine[0], 4);
const cross = 'M43 24L58 40M58 24L43 40';
const mute = speaker + line(cross, P, 12) + line(cross, C.red[0], 5.5);

const home = rect(43, 9, 9, 16, 2, C.wood[0]) +
  path('M13 30H51V55Q51 59 47 59H17Q13 59 13 55Z', C.cream) +
  path('M41 33H49V55Q49 57 46 57H41Z', C.toast, 0) +
  rect(26, 40, 13, 19, 3, C.mint[1]) + circ(35.5, 50, 1.6, P, 0) +
  path('M4 31L29 7Q32 4.5 35 7L60 31Q61 36 55 36L32 17L9 36Q3 36 4 31Z', C.red[0]) + line('M11 30L28 13', C.red[2], 3);

const pause = [11, 37].map((x) => rect(x, 7, 16, 50, 7, C.pine[0]) + rect(x + 9, 11, 4, 42, 2, C.pine[1], 0) + line(`M${x + 5} 14V26`, '#fff', 3.5)).join('');

const crownI = crown(32, 34, 0.87);
const fire = flame(32, 32.5, 0.97);

const shop = circ(17, 53, 7.5, C.wood[1]) + circ(47, 53, 7.5, C.wood[1]) + circ(17, 53, 2, C.cream, 0) + circ(47, 53, 2, C.cream, 0) +
  line('M11 23V37M53 23V37', P, 4) +
  rect(6, 34, 52, 17, 4, C.mint[0]) + path('M9 45H55V46Q55 49 52 49H12Q9 49 9 46Z', C.mint[1], 0) +
  circ(32, 33, 7, C.taro[0], 3) + rect(22, 39, 20, 8, 3, C.cream, 2.5) +
  path('M10 6H54L60 21H4Z', C.cream) +
  path('M17 7.5H25L23 21H13ZM39 7.5H47L51 21H41Z', C.red[0], 0) +
  path('M10 6H54L60 21H4Z', 'none') +
  path('M4 21H18Q18 28 11 28Q4 28 4 21ZM32 21H46Q46 28 39 28Q32 28 32 21Z', C.red[0], 3) +
  path('M18 21H32Q32 28 25 28Q18 28 18 21ZM46 21H60Q60 28 53 28Q46 28 46 21Z', C.cream, 3);

const bolt = path('M37 4L11 36H27L21 60L54 24H36L47 4Z', C.pine[0]) +
  path('M45 6L33 27H47L26 50L31 32H36L30 30Z', C.pine[1], 0, 'opacity=".7"') +
  path('M37 4L11 36H27L21 60L54 24H36L47 4Z', 'none') + line('M36 10L22 28', '#fff', 3.5);

const moon = path('M38 6C20 7 6 19 6 34C6 49 18 59 33 59C45 59 55 52 58 41C50 45 38 44 31 37C23 28 26 14 38 6Z', C.pine[2]) +
  path('M54 45C50 53 42 57 33 57C24 57 16 53 12 47C26 54 42 53 54 45Z', C.pine[0], 0) +
  circ(16, 34, 3.5, C.pine[1], 0) + circ(24, 46, 2.5, C.pine[1], 0) + spark(46, 17, 10, C.cream, 2.5) + spark(56, 32, 5.5, C.cream, 2);

const favicon = mascot(32, 39.5, 0.66, 3);

// 老花磚：80px 磚，2x2；所有跨邊元素皆對稱繪製
const petal = 'M0 -5C-9 -12 -8 -23 0 -28C8 -23 9 -12 0 -5Z';
let tile = `<rect width="160" height="160" fill="#B7E2D0"/>`;
for (const cx of [0, 80, 160]) for (const cy of [0, 80, 160]) {
  tile += `<circle cx="${cx}" cy="${cy}" r="22" fill="#AFDDCA"/><circle cx="${cx}" cy="${cy}" r="14" fill="none" stroke="#C3E8D9" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="5" fill="#C3E8D9"/>`;
}
for (const cx of [40, 120]) for (const cy of [40, 120]) {
  tile += at(cx, cy, 1, [0, 90, 180, 270].map((a) => `<path d="${petal}" transform="rotate(${a})" fill="#C6E9DA"/>`).join('') +
    [45, 135, 225, 315].map((a) => `<path d="M0 -8Q-6 -17 0 -23Q6 -17 0 -8Z" transform="rotate(${a})" fill="#AAD9C5"/>`).join('') +
    `<circle r="6" fill="#D0EDE0"/><circle r="2.5" fill="#AAD9C5"/>`);
}
for (const v of [0, 80, 160]) tile += `<path d="M${v} 0V160M0 ${v}H160" fill="none" stroke="#C7E9DB" stroke-width="2" stroke-linecap="butt"/>`;

export const ui = { coin, heart, star: starOn, 'star-off': starOff, clock, trash, lock, trophy, gear, sound, mute, home, pause,
  crown: crownI, fire, shop, bolt, moon, favicon, pattern: tile };
