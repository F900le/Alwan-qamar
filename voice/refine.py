# For lines whose clip caught a piece of a neighbour: try every quiet point inside and keep the part that says the line best
import sys,json,subprocess,numpy as np
from align import pcm,norm,sim,hear,SR
raw,out=sys.argv[1],sys.argv[2]; keys=sys.argv[3:]; M=json.load(open(out+'/map.json')); al={}
import glob
for a in ['al_old.json','al_fix.json','al_old_b.json','al_new.json']:
    try:
        for f,r in json.load(open(a)).items():
            for z in r['items']:
                if 's' in z: al.setdefault(z['key'],[]).append((f,z))
    except FileNotFoundError: pass
for k in keys:
    best=None
    for f,z in al.get(k,[]):
        x=pcm(raw+'/'+f); a,b=z['s'],z['e']; y=x[int(a*SR):int(b*SR)]; fr=160; n=len(y)//fr; e=20*np.log10(np.sqrt((y[:n*fr].reshape(n,fr)**2).mean(1))+1e-6); e=np.convolve(e,np.ones(5)/5,'same')
        dips=[i for i in range(8,n-8) if e[i]==e[max(0,i-9):i+10].min() and e[i]<e.max()-14]; pts=[0]+[i*.01 for i in dips]+[b-a]
        for i in range(len(pts)):
            for j in range(i+1,len(pts)):
                d=pts[j]-pts[i]; ex=.28+.085*len(norm(k))
                if d<.3 or d>ex*2.2 or d<ex*.45: continue
                h=hear(y[int(pts[i]*SR):int(pts[j]*SR)]); q=sim(norm(k),norm(h))-.1*abs(np.log(d/ex))
                if best is None or q>best[0]: best=(q,f,a+pts[i],a+pts[j],h)
    q,f,s,e,h=best; s=max(0,s-.03); d=e+.05-s
    subprocess.run(['ffmpeg','-v','error','-y','-ss','%.3f'%s,'-t','%.3f'%d,'-i',raw+'/'+f,'-af','afade=t=in:d=0.015,areverse,afade=t=in:d=0.05,areverse,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=24000','-ar','24000','-ac','1','-b:a','48k',out+'/'+M[k]['f']],check=True); M[k].update(q=round(q,2),h=h,d=round(d,2)); print(k,'→',h,round(q,2),round(d,2))
json.dump(M,open(out+'/map.json','w'),ensure_ascii=False,indent=0)
