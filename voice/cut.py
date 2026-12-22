# Cut new takes with the word times the generator returns with them (no guessing), then listen to every clip.
# usage: cut.py batches.json raw_dir words.json out_dir      words.json = {"b0_0.mp3": [[text, start, end], …]}
import sys,json,os,re,subprocess,numpy as np
from listen import pcm,norm,sim,hear,SR
B=json.load(open(sys.argv[1])); raw,W,out=sys.argv[2],json.load(open(sys.argv[3])),sys.argv[4]; os.makedirs(out,exist_ok=True); C={}; KF=out+'/heard_cache.json'; K=json.load(open(KF)) if os.path.exists(KF) else {}
def env(x):
    fr=SR//200; n=len(x)//fr; e=np.sqrt((x[:n*fr].reshape(n,fr)**2).mean(1)+1e-12); return 20*np.log10(np.convolve(e,np.ones(3)/3,'same')+1e-7)
for f,ws in sorted(W.items()):
    items=B[int(f[1:].split('_')[0])]['items']; g=[]
    for t,s,e in ws:
        if re.match(r'^\[.*\]$',t): g.append([]); continue
        if not g: g.append([])
        g[-1].append((t,s,e))
    g=[z for z in g if z]
    if len(g)!=len(items): print('!!',f,'groups',len(g),'items',len(items)); continue
    x=pcm(raw+'/'+f); E=env(x); T=len(x)/SR; top=np.percentile(E,95); q=lambda a,b:(lambda i,j:(i+int(np.argmin(E[i:j])))/200 if j>i else a)(max(0,int(a*200)),min(len(E),int(b*200)))
    cuts=[0]+[q(g[i][-1][2]-.06,g[i+1][0][1]+.06) for i in range(len(g)-1)]+[T]
    for i,(it,z) in enumerate(zip(items,g)):
        said=''.join(norm(t) for t,_,_ in z)
        if sim(said,norm(it['say']))<.9: print('!! text',f,it['key'],said)
        a,b=cuts[i],cuts[i+1]; seg=E[int(a*200):int(b*200)]; on=np.where(seg>top-34)[0]
        if len(on)==0: print('!! silent',f,it['key']); continue
        s=max(a,a+on[0]/200-.05); e=min(b,a+on[-1]/200+.12); y=x[int(s*SR):int(e*SR)]; ck='%s@%.3f-%.3f'%(f,s,e); h=K[ck] if ck in K else K.setdefault(ck,hear(y)); sc=sim(norm(it['say']),norm(h)); edge=max(E[max(0,int(s*200)-1)],E[min(len(E)-1,int(e*200))])-top
        C.setdefault(it['key'],[]).append(dict(f=f,s=round(s,3),e=round(e,3),q=round(sc,2),h=h,edge=round(float(edge),1),d=round(e-s,2),say=it['say']))
    json.dump(K,open(KF,'w'),ensure_ascii=False,indent=0); print(f,'mean %.2f'%np.mean([c['q'] for v in C.values() for c in v if c['f']==f]),flush=True)
M={}
for i,(k,v) in enumerate(sorted(C.items())):
    md=np.median([c['d'] for c in v]); v.sort(key=lambda c:-(c['q']-.15*abs(np.log(c['d']/md))-(.1 if c['edge']>-22 else 0))); c=v[0]; fn='%03d.mp3'%i
    subprocess.run(['ffmpeg','-v','error','-y','-ss','%.3f'%c['s'],'-t','%.3f'%(c['e']-c['s']),'-i',raw+'/'+c['f'],'-af','afade=t=in:d=0.012,areverse,afade=t=in:d=0.06,areverse,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=32000','-ar','32000','-ac','1','-b:a','64k',out+'/'+fn],check=True); M[k]=dict(f=fn,q=c['q'],h=c['h'],d=c['d'],src=c['f'],edge=c['edge'],all=[(c2['f'],c2['q'],c2['h']) for c2 in v])
json.dump(M,open(out+'/map.json','w'),ensure_ascii=False,indent=0); json.dump(C,open(out+'/takes.json','w'),ensure_ascii=False,indent=0)
print('clips',len(M),'mean %.3f'%np.mean([m['q'] for m in M.values()])); [print('%.2f'%m['q'],k,'|',C[k][0]['say'],'|',m['h'],'|',m['d'],'s') for k,m in sorted(M.items(),key=lambda z:z[1]['q']) if m['q']<.8]
