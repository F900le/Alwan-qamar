# Listens to every clip that goes into the game and compares it with its text. usage: check.py [min score]
import json,glob,os,sys
from listen import pcm,norm,sim,hear
H=os.path.dirname(os.path.abspath(__file__)); L={k:v['t'] for k,v in json.load(open(H+'/lines.json')).items()}
R=[]
for k,t in L.items():
    f=H+'/../assets/voice/%s.mp3'%k
    if not os.path.exists(f): print('no recording:',k,t); continue
    h=hear(pcm(f)); R.append((sim(norm(t),norm(h)),k,t,h))
lo=float(sys.argv[1]) if len(sys.argv)>1 else .75; R.sort(); print('clips',len(R),'mean %.3f'%(sum(r[0] for r in R)/len(R)),'below',lo,':',sum(r[0]<lo for r in R)); [print('%.2f'%q,k,'|',t,'|',h) for q,k,t,h in R if q<lo]
json.dump({k:[round(q,2),t,h] for q,k,t,h in R},open('/tmp/heard.json','w'),ensure_ascii=False,indent=0)
# the mistake that matters: does a clip say another line better than its own?
N={k:norm(t) for k,t in L.items()}; W=[]
for q,k,t,h in R:
    o=max(((sim(N[j],norm(h)),j) for j in N if N[j]!=N[k]),default=(0,'')); 
    if o[0]>q+.05: W.append((round(q,2),k,t,h,'sounds more like',round(o[0],2),o[1],L[o[1]]))
print('clips that sound more like another line:',len(W)); [print(' ',*w) for w in W]
