# Listens to every clip that goes into the game and compares it with its text. usage: check.py [min score]
import json,glob,os,sys
from align import pcm,norm,sim,hear
H=os.path.dirname(os.path.abspath(__file__)); L={k:v['t'] for k,v in json.load(open(H+'/lines.json')).items()}; I=json.load(open(H+'/../assets/voice_interim/text.json')) if os.path.exists(H+'/../assets/voice_interim/text.json') else {}
R=[]
for k,t in L.items():
    f=H+'/../assets/voice/%s.mp3'%k
    if not os.path.exists(f): f,t=H+'/../assets/voice_interim/%s.mp3'%k,I.get(k)
    if t is None or not os.path.exists(f): continue
    h=hear(pcm(f)); R.append((sim(norm(t),norm(h)),k,t,h))
lo=float(sys.argv[1]) if len(sys.argv)>1 else .75; R.sort(); print('clips',len(R),'mean %.3f'%(sum(r[0] for r in R)/len(R)),'below',lo,':',sum(r[0]<lo for r in R)); [print('%.2f'%q,k,'|',t,'|',h) for q,k,t,h in R if q<lo]
json.dump({k:[round(q,2),t,h] for q,k,t,h in R},open('/tmp/heard.json','w'),ensure_ascii=False,indent=0)
