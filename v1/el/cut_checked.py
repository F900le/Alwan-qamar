# Take the best heard take of every line and cut it cleanly. usage: cut2.py raw_dir out_dir al1.json al2.json …   → out_dir/<n>.mp3 + map.json {key: {f, q, h}}
import sys,json,os,subprocess,numpy as np
from align import pcm,norm,SR
raw,out=sys.argv[1],sys.argv[2]; os.makedirs(out,exist_ok=True); best={}
for a in sys.argv[3:]:
    if not os.path.exists(a): continue
    for f,r in json.load(open(a)).items():
        for z in r['items']:
            if 's' not in z: continue
            n=max(1,len(norm(z['key']))); d=z['e']-z['s']; exp=.28+.085*n; pen=.12*abs(np.log(max(d,.05)/exp)); sc=z['q']-pen
            if z['key'] not in best or sc>best[z['key']][0]: best[z['key']]=(sc,f,z)
M={}
for i,(k,(sc,f,z)) in enumerate(sorted(best.items())):
    p0=min(.09,max(.02,z['gap0']*.45)); p1=min(.22,max(.03,z['gap1']*.5)); s=max(0,z['s']-p0); d=z['e']+p1-s; fn='%03d.mp3'%i
    subprocess.run(['ffmpeg','-v','error','-y','-ss','%.3f'%s,'-t','%.3f'%d,'-i',raw+'/'+f,'-af','afade=t=in:d=0.015,areverse,afade=t=in:d=%.3f,areverse,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=24000'%min(.12,p1*.8),'-ar','24000','-ac','1','-b:a','48k',out+'/'+fn],check=True); M[k]={'f':fn,'q':z['q'],'h':z['h'],'d':round(d,2),'src':f}
json.dump(M,open(out+'/map.json','w'),ensure_ascii=False,indent=0); print('clips',len(M),'below .75:',sum(v['q']<.75 for v in M.values()))
for k,v in sorted(M.items(),key=lambda x:x[1]['q']):
    if v['q']<.75: print(v['q'],'|',k,'|',v['h'],'|',v['d'])
