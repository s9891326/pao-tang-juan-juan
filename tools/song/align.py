# 用語音辨識的時間，把正式歌詞逐字對上：align.py song.flac out.json
import sys,re,json,soundfile as sf
from math import gcd
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
from pypinyin import lazy_pinyin
from difflib import SequenceMatcher
import zhconv
x,r=sf.read(sys.argv[1]); g=gcd(r,16000)
seg,_=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=8).transcribe(resample_poly(x.mean(1),16000//g,r//g).astype('float32'),language='zh',beam_size=5,word_timestamps=True,condition_on_previous_text=False)
W=[]
for s in seg:
    for w in s.words:
        c=re.findall(r'[\u4e00-\u9fff]',w.word)
        for i,ch in enumerate(c): W.append((lazy_pinyin(ch)[0],w.start+(w.end-w.start)*i/len(c)))
soft=lambda p:re.sub(r'^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])','',p) or p
lines=[l.strip() for l in open('D:/aiGame/pao-tang-juan-juan/tools/song/lyrics.txt',encoding='utf8') if l.strip() and l[0]!='[']
C=[(li,ch) for li,l in enumerate(lines) for ch in l if '\u4e00'<=ch<='\u9fff']; A=[soft(lazy_pinyin(c)[0]) for _,c in C]
sm=SequenceMatcher(None,A,[soft(p) for p,_ in W],autojunk=False); t=[None]*len(C)
for a,b,n in sm.get_matching_blocks():
    for k in range(n): t[a+k]=W[b+k][1]
hit=sum(v is not None for v in t); known=[(i,v) for i,v in enumerate(t) if v is not None]
for i in range(len(t)):
    if t[i] is None:
        a=max((k for k in known if k[0]<i),default=None); b=min((k for k in known if k[0]>i),default=None)
        t[i]=a[1]+(b[1]-a[1])*(i-a[0])/(b[0]-a[0]) if a and b else (a[1]+.25*(i-a[0]) if a else max(0,b[1]-.25*(b[0]-i)))
out=[]
for li,l in enumerate(lines):
    at=[round(t[i],2) for i,(k,_) in enumerate(C) if k==li]; out.append({'t':at[0],'show':zhconv.convert(l,'zh-tw').replace('，','　').replace('刨糖卷','刨糖捲'),'at':at})
json.dump(out,open(sys.argv[2],'w',encoding='utf8'),ensure_ascii=False,separators=(',',':')); print('對上',hit,'/',len(C)); [print(o['t'],o['show']) for o in out]
