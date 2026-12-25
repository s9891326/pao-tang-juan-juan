import sys,re,subprocess,pathlib,xml.dom.minidom as m
name,req,out=sys.argv[1],pathlib.Path(sys.argv[2]).read_text('utf8'),pathlib.Path(sys.argv[3])
out.mkdir(exist_ok=True,parents=True)
p=(pathlib.Path(__file__).parent/'style.txt').read_text('utf8')+req
r=subprocess.run(['agy','--mode','plan','--model','gemini-helium-high','--print-timeout','540s','-p',p],capture_output=True,text=True,encoding='utf8')
(out/f'raw-{name}.txt').write_text(r.stdout+'\n--ERR--\n'+r.stderr,'utf8')
n=0
for f,s in re.findall(r'=== *([\w-]+)\.svg\s*(?:```\w*\s*)?(<svg.*?</svg>)',r.stdout,re.S):
    try: m.parseString(s)
    except Exception as e: print('BAD',f,e); continue
    bad=re.findall(r'<(?:script|style|filter|foreignObject|text|image|animate)\b|\bon\w+=|href="(?!#)',s)
    if bad: print('FORBIDDEN',f,bad); continue
    (out/f'{f}.svg').write_text(s,'utf8'); n+=1; print('ok',f,len(s))
print(name,n,'files'); 
if not n: print((r.stdout+r.stderr)[:600])
