// 音效即時合成；音樂是 tools/song 算好的 MP3。
import { save } from './save.js';
let ctx, master, noiseBuf;
export function wakeAudio() {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      master.gain.value = save.mute ? 0 : 0.7;
    }
    if (ctx.state === 'suspended') ctx.resume();
  } catch { ctx = null; }
  syncMusic();
}
export function applyMute() { if (ctx) master.gain.value = save.mute ? 0 : 0.7; syncMusic(); }
function tone(f, len, { type = 'triangle', vol = 0.18, at = 0, to = f, out = master } = {}) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
}
function noise(len, freq, vol, { q = 1, at = 0, type = 'bandpass', out = master } = {}) {
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.5, len + 0.02);
}
const SFX = {
  scrape: () => noise(0.09, 2600 + Math.random() * 1200, 0.22, { q: 0.8 }),
  shaved: () => { noise(0.12, 5200, 0.12); tone(760, 0.07, { vol: 0.07 }); },
  add: () => tone(420, 0.1, { to: 260, vol: 0.2, type: 'sine' }),
  roll: () => { noise(0.2, 900, 0.16, { q: 0.6 }); tone(300, 0.2, { to: 620, vol: 0.14 }); },
  no: () => tone(170, 0.14, { to: 130, type: 'square', vol: 0.06 }),
  fry: () => noise(0.7, 6500, 0.16, { q: 0.4 }),
  ding: () => { tone(1320, 0.3, { type: 'sine', vol: 0.13 }); tone(1980, 0.35, { type: 'sine', vol: 0.06, at: 0.02 }); },
  pour: () => { for (let i = 0; i < 6; i++) tone(320 + i * 60, 0.07, { type: 'sine', vol: 0.07, at: i * 0.07 }); },
  deliver: () => tone(620, 0.11, { to: 880, vol: 0.16 }),
  coin: () => { tone(988, 0.09, { type: 'square', vol: 0.06 }); tone(1319, 0.28, { type: 'square', vol: 0.06, at: 0.08 }); },
  bell: () => { tone(1568, 0.5, { type: 'sine', vol: 0.09 }); tone(1175, 0.5, { type: 'sine', vol: 0.07, at: 0.12 }); },
  mad: () => { tone(260, 0.18, { type: 'sawtooth', vol: 0.07 }); tone(180, 0.32, { type: 'sawtooth', vol: 0.07, at: 0.16 }); },
  meow: () => { tone(620, 0.16, { to: 940, vol: 0.12 }); tone(940, 0.3, { to: 480, vol: 0.12, at: 0.15 }); },
  count: () => tone(660, 0.14, { type: 'square', vol: 0.07 }),
  go: () => tone(1320, 0.45, { type: 'square', vol: 0.08 }),
  ach: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.35, { at: i * 0.09, vol: 0.13 })),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.3, { at: i * 0.12, vol: 0.15 })),
  lose: () => [440, 392, 330, 262].forEach((f, i) => tone(f, 0.35, { at: i * 0.17, vol: 0.12 })),
  storm: () => noise(0.9, 1400, 0.25, { q: 0.4 }),
  click: () => tone(520, 0.06, { vol: 0.1 }),
};
export const sfx = (n) => { if (ctx && !save.mute) SFX[n]?.(); };

// 主題曲：theme 有人聲（選單），shop 是器樂版（營業中）。瀏覽器要等第一次點擊才准播放，所以 wakeAudio 會再試一次。
const tracks = {}; let want = null;
const track = (n) => (tracks[n] ||= Object.assign(new Audio(`assets/music/${n}.mp3`), { loop: true, preload: 'none', volume: n === 'theme' ? 0.55 : 0.32 }));
export function music(name, { restart = false } = {}) {
  want = name;
  for (const [n, a] of Object.entries(tracks)) if (n !== name) a.pause();
  if (!name) return;
  const a = track(name);
  if (restart) a.currentTime = 0;
  a.playbackRate = 1; a.muted = save.mute;
  if (save.music && !document.hidden) a.play().catch(() => {});
}
export const syncMusic = () => { for (const a of Object.values(tracks)) { a.muted = save.mute; if (!save.music || document.hidden) a.pause(); } if (want && save.music && !document.hidden && track(want).paused) music(want); };
export const hurry = (on) => { if (want && tracks[want]) tracks[want].playbackRate = on ? 1.12 : 1; };
export const themeTime = () => tracks.theme?.currentTime || 0;
export const seekTheme = (t) => { track('theme').currentTime = t; };
