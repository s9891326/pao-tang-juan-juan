"""把 score.py 算成 MP3。用法：python render.py <語音資料夾> <輸出資料夾>
需要 numpy scipy pyworld lameenc（Python 3.12）。語音由 voice.ps1 產生。"""
import sys, json, os
import numpy as np, pyworld as pw, lameenc
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
from score import SONG, BPM, SHOW

VOX, OUT = sys.argv[1], sys.argv[2]
SR, B = 44100, 60 / BPM
BARS = sum(s[1] for s in SONG)
N = int(BARS * 4 * B * SR)
rnd = np.random.default_rng(7)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def filt(x, f, kind='low', o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x)
class Track:
    def __init__(self): self.a = np.zeros((N, 2))
    def put(self, x, t, vol=1, pan=0):                  # 超過結尾的尾音繞回開頭，循環時不斷
        i = (int(t * SR) + np.arange(len(x))) % N
        self.a[i, 0] += x * vol * np.sqrt((1 - pan) / 2); self.a[i, 1] += x * vol * np.sqrt((1 + pan) / 2)
def env(n, a, d, r=0.03):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d) * np.clip((n / SR - t) / r, 0, 1)
def saw(f, n, det=0):
    p = (np.cumsum(np.broadcast_to(f * 2 ** (det / 1200), n)) / SR + rnd.random()) % 1
    return 2 * p - 1

# ---- 鼓與樂器 ----
tt = np.arange(int(.35 * SR)) / SR
KICK = np.sin(2 * np.pi * (48 * tt + 9 * (1 - np.exp(-tt * 28)))) * np.exp(-tt * 11)
cn = rnd.standard_normal(int(.22 * SR)); ct = np.arange(len(cn)) / SR
CLAP = filt(cn, [900, 5200], 'band') * (np.exp(-ct * 26) + .8 * np.exp(-np.abs(ct - .012) * 300) + .6 * np.exp(-np.abs(ct - .024) * 300))
hn = filt(rnd.standard_normal(int(.18 * SR)), 7500, 'high'); ht = np.arange(len(hn)) / SR
HAT, OPEN = hn * np.exp(-ht * 70), hn * np.exp(-ht * 18)
def drum(f, d=.16):                                    # 手鼓
    t = np.arange(int(d * SR)) / SR; return np.sin(2 * np.pi * (f * t + f * .02 * (1 - np.exp(-t * 60)))) * np.exp(-t * 22)
def bass(m, d): n = int(d * SR); return filt(saw(hz(m), n) * .6 + np.sign(saw(hz(m), n)) * .3, 620) * env(n, .005, .4) + np.sin(2 * np.pi * hz(m) * np.arange(n) / SR) * env(n, .005, .5) * .7
def pluck(m, d=.3): n = int(d * SR); return filt(saw(hz(m), n, 6) + saw(hz(m), n, -6), 3200) * env(n, .003, .09)
def reed(m, d):                                         # 嗩吶感的主奏
    n = int(d * SR); t = np.arange(n) / SR
    f = hz(m) * 2 ** ((.22 * np.sin(2 * np.pi * 5.8 * t) * np.clip((t - .12) / .1, 0, 1) - .6 * np.exp(-t * 45)) / 12)
    x = saw(f, n, 7) + saw(f, n, -7)
    return (filt(x, [700, 4200], 'band') + .3 * filt(x, 1200)) * np.minimum(1, t / .012) * np.clip((d - t) / .04, 0, 1)
def bell(m, d=.7): n = int(d * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * hz(m) * t + 1.6 * np.sin(2 * np.pi * hz(m) * 3.5 * t) * np.exp(-t * 9))) * env(n, .002, .2)
CH = {'Am': (45, [57, 60, 64]), 'F': (41, [57, 60, 65]), 'G': (43, [55, 59, 62]), 'E': (40, [56, 59, 64]), 'Dm': (38, [57, 62, 65])}
HOOK = [(0, 81, .5), (.5, 80, .5), (1, 81, .5), (1.5, 76, 1), (2.5, 77, .5), (3, 76, .5), (3.5, 74, .5),
        (4, 72, .5), (4.5, 74, .5), (5, 76, .5), (5.5, 72, 1), (6.5, 69, 1.2)]

# ---- 人聲 ----
def load(voice, ch, cache={}):
    k = voice + ch
    if k not in cache:
        r, x = wavfile.read(f'{VOX}/{voice}-{ord(ch)}.wav'); x = x.astype(float) / 32768
        f0, t = pw.harvest(x, r, f0_floor=70, f0_ceil=600); sp = pw.cheaptrick(x, f0, t, r); ap = pw.d4c(x, f0, t, r)
        fr = np.array([np.sqrt(np.mean(x[max(0, int((q - .005) * r)):int((q + .005) * r) + 1] ** 2)) for q in t])
        loud = np.where(fr > fr.max() * .015)[0]; s, e = loud[0], loud[-1]
        vo = np.where((f0 > 0) & (fr > fr.max() * .15))[0]
        v0 = vo[0]; v1 = max(vo[-1], v0 + 12)
        cache[k] = (sp, ap, s, v0, min(v1, e if e > v0 + 12 else v1), r)
    return cache[k]
def sing(voice, ch, m, dur, prev=None, det=0):
    """回傳 (聲音, 母音開始前的長度)。子音照原速，母音拉長到音符長度，音高換成旋律。"""
    sp, ap, s, v0, v1, r = load(voice, ch)
    s = max(s, v0 - 30); pre = np.arange(s, v0)
    nb = max(8, int(dur / .005)); body = v1 - v0; a = min(int(body * .35), nb // 3); z = min(int(body * .3), nb // 3)
    mid = np.linspace(a, body - z, nb - a - z)
    idx = np.concatenate([pre, v0 + np.arange(a), v0 + mid, v0 + np.arange(body - z, body)]) if nb > a + z else np.concatenate([pre, np.linspace(v0, v1, nb)])
    lo = np.clip(np.floor(idx).astype(int), 0, len(sp) - 2); w = (idx - lo)[:, None]
    S = np.exp(np.log(sp[lo]) * (1 - w) + np.log(sp[lo + 1]) * w); A = ap[lo] * (1 - w) + ap[lo + 1] * w
    tb = np.arange(len(idx) - len(pre)) * .005
    semi = np.full(len(tb), float(m)) + det / 100
    if prev: semi += np.clip(prev - m, -4, 4) * np.exp(-tb / .022)
    semi += .28 * np.sin(2 * np.pi * 5.6 * tb) * np.clip((tb - .22) / .15, 0, 1)
    A[len(pre):] = np.minimum(A[len(pre):], np.linspace(.02, .55, A.shape[1]) ** 1.2 + .001)   # 補掉氣泡音
    f0 = np.concatenate([np.zeros(len(pre)), hz(semi)])
    y = pw.synthesize(f0, np.ascontiguousarray(S), np.ascontiguousarray(A), r, 5.0)
    body_y = y[int(len(pre) * .005 * r):]; y = y / (np.sqrt(np.mean(body_y ** 2)) + 1e-6) * .16
    k = int((len(pre) * .005 + .012) * r); g = np.ones(len(y)); g[:k] = 2.3; g[k:k + 160] = np.linspace(2.3, 1, len(g[k:k + 160])); y *= g   # 子音加強
    y *= np.clip(np.arange(len(y))[::-1] / (.035 * r), 0, 1)
    return resample_poly(y, 441, r // 100), len(pre) * .005

kick, drums, music, lead, vox, wet = (Track() for _ in range(6))
lyrics, bar = [], 0
last = {}
def vocal(voice, notes, t0, tr, octv, vol, pan, det=0):
    prev = None
    for ch, say, m, d in notes:
        if ch:
            y, pre = sing(voice, say, m + tr + octv, d * B * .95, prev, det)
            vox.put(y, (t0 - pre) % (N / SR), vol, pan); prev = m + tr + octv
        else: prev = None
        t0 += d * B
for name, bars, chords, words, tr, part in SONG:
    chords = chords.split(); T0 = bar * 4 * B; hot = name in ('chorus', 'intro', 'break', 'outro')
    for b in range(bars):
        t = T0 + b * 4 * B; root, tri = CH[chords[b]]; root += tr; tri = [x + tr for x in tri]
        fill = b == bars - 1
        for q in range(4):
            if name != 'pre' or b < 2 or fill: kick.put(KICK, t + q * B, .85)
            if q % 2 and name != 'pre': drums.put(CLAP, t + q * B, .42, .05)
            drums.put(OPEN if hot else HAT, t + (q + .5) * B, .16 if hot else .2, .25)
            for k in (0, .25, .75): drums.put(HAT, t + (q + k) * B, .07, -.3)
        for q, f in ((0, 190), (.75, 260), (1.5, 260), (2.25, 190), (2.75, 260), (3.5, 320)): drums.put(drum(f), t + q * B, .28, -.25)
        if fill or (name == 'pre' and b >= 2):
            for k in range(8 if name == 'pre' else 4): drums.put(CLAP, t + (4 - (k + 1) * (.5 if name == 'pre' else .25)) * B, .12 + .03 * (8 - k), .1)
        for q in range(4):
            music.put(bass(root - 12 if root > 43 else root, B * .42), t + (q + .5) * B, .42)
            if name != 'pre': music.put(bass(root - 12 if root > 43 else root, B * .22), t + (q + .25 * (q % 2) + .0) * B, .22)
            for k, x in enumerate(tri): music.put(pluck(x + 12), t + (q + .5) * B, .11, (k - 1) * .5)
        if hot:
            arp = tri + [tri[0] + 12]
            for k in range(8): music.put(bell(arp[k % 4] + 24, .4), t + k * .5 * B, .05, .6 if k % 2 else -.6)
    if name in ('intro', 'break', 'outro'):
        for rep in range(2):
            for q, m, d in HOOK:
                if rep and q >= 4: continue
                lead.put(reed(m + tr, d * B * .95), T0 + (rep * 8 + q) * B, .3)
    for i, ln in enumerate(words):
        if not ln: continue
        text, notes = ln; t0 = T0 + i * 8 * B
        marks, q = [], t0
        for ch, _, m, d in notes:
            if ch: marks.append(round(q, 3))
            q += d * B
        lyrics.append({'t': round(marks[0], 3), 'show': SHOW.get(text, text), 'at': marks})
        if part in ('f', 'both'): vocal('Yating', notes, t0, tr, -12, .9, -.12)
        if part == 'both': vocal('Yating', notes, t0 + .012, tr, -12, .4, .5, 9); vocal('Zhiwei', notes, t0, tr, -24, .6, .2)
        if part == 'm': vocal('Zhiwei', notes, t0, tr, -24, 1.15, 0)
        if part == 'call':                               # 男聲問、女聲答
            k = max(j for j, x in enumerate(notes) if not x[0] and j < len(notes) - 1)
            ask = notes[:k]; d = sum(x[3] for x in ask)
            vocal('Zhiwei', ask, t0, tr, -24, 1.1, -.1)
            ans = notes[k:]; vocal('Yating', ans, t0 + d * B, tr, -12, .9, .15); vocal('Yating', ans, t0 + d * B + .015, tr, -12, .5, -.5, 12)
        q = t0                                           # 器樂版用主奏吹旋律；人聲版只墊很小聲
        for ch, _, m, d in notes:
            if ch: wet.put(reed(m + tr, d * B * .9), q, .2)
            q += d * B
    bar += bars

# ---- 混音 ----
q = (np.arange(N) / SR) % B; duck = (1 - .55 * np.exp(-q / .09))[:, None]
ir = rnd.standard_normal((int(1.1 * SR), 2)) * np.exp(-np.arange(int(1.1 * SR)) / SR * 5.5)[:, None]; ir = filt(ir.T, [350, 6000], 'band').T; ir /= np.sqrt((ir ** 2).sum(0))
def reverb(x):
    y = np.stack([fftconvolve(x[:, c], ir[:, c]) for c in (0, 1)], 1); o = y[:N].copy(); k = len(y) - N; o[:k] += y[N:]; return o
band = kick.a + drums.a + music.a * duck + lead.a + .25 * reverb(lead.a + music.a * .4)
v = filt(vox.a.T, 130, 'high').T; v = v + .7 * filt(v.T, 2600, 'high').T
rms = np.sqrt(np.convolve((v ** 2).mean(1), np.ones(2205) / 2205, 'same')) + 1e-5
v *= np.minimum(1, (.12 / rms) ** .45)[:, None]
echo = np.roll(v, int(.75 * B * SR), 0)[:, ::-1] * .14
v = v + .16 * reverb(v) + echo
os.makedirs(OUT, exist_ok=True)
def write(name, x, kbps):
    x = np.tanh(x / np.percentile(np.abs(x), 99.7) * .95) * .92
    e = lameenc.Encoder(); e.set_bit_rate(kbps); e.set_in_sample_rate(SR); e.set_channels(2); e.set_quality(2); e.silence()
    d = e.encode((x * 32767).astype(np.int16).tobytes()) + e.flush()
    open(f'{OUT}/{name}.mp3', 'wb').write(d); print(name, len(d) // 1024, 'KB', round(len(x) / SR, 1), 's')
write('theme', band * .56 + v * 1.8 + wet.a * .12, 128)
write('shop', band * .8 + wet.a * 1.0 + .25 * reverb(wet.a), 96)
open(f'{OUT}/lyrics.json', 'w', encoding='utf8').write(json.dumps(lyrics, ensure_ascii=False, separators=(',', ':')))

# ---- 檢查：人聲音準 ----
mono = resample_poly(vox.a.sum(1)[:int(40 * SR)], 160, 441); f, t = pw.harvest(mono, 16000, f0_floor=90, f0_ceil=700)
ok = tot = 0; t0 = 4 * 4 * B
for text, notes in SONG[1][3]:
    for ch, _, m, d in notes:
        if ch:
            seg = f[(t > t0 + d * B * .35) & (t < t0 + d * B * .8)]; seg = seg[seg > 0]
            tot += 1; ok += len(seg) > 0 and abs(12 * np.log2(np.median(seg) / hz(m - 12))) < .5
        t0 += d * B
print(f'第一段主歌音準：{ok}/{tot}', '人聲/伴奏 dB', round(20 * np.log10(np.sqrt((v[int(8*SR):int(20*SR)] ** 2).mean()) * 1.55 / (np.sqrt((band[int(8*SR):int(20*SR)] ** 2).mean()) * .62)), 1))
