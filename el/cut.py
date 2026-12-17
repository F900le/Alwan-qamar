import json,subprocess,os,sys,re,glob
import numpy as np
_pcm={}
def pcm(g):
    if g not in _pcm: _pcm[g]=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i','raw/%s.mp3'%g,'-f','s16le','-ac','1','-ar','16000','-']),np.int16).astype(float)
    return _pcm[g]
def quiet(g,a,z):
    x=pcm(g); fr=320; a=max(0,a); z=min(len(x)/16000,z)
    if z-a<0.03: return (a+z)/2
    best=None
    for t in np.arange(a,z-0.02,0.01):
        i=int(t*16000); e=(x[i:i+fr]**2).mean()
        if best is None or e<best[0]-1e-9: best=(e,t+0.01)
    return best[1]

BATCHES = sys.argv[1] if len(sys.argv) > 1 else 'batches.json'; CLIPMAP = sys.argv[2] if len(sys.argv) > 2 else 'clipmap.json'; TAG = sys.argv[3] if len(sys.argv) > 3 else 'b'
B=json.load(open(BATCHES))
media={}
for f in sorted(glob.glob('status*.json')):
    for m in json.load(open(f)).get('media',[]):
        if os.path.exists('raw/%s.mp3'%m['generation_id']): media[m['generation_id']]=m
def toks(p): return p.split()
res={}; bad=[]
for bi,b in enumerate(B):
    takes=[m for m in media.values() if m['prompt'].strip()==b['prompt'].strip()]
    if not takes: print('batch',bi,'no takes'); continue
    for m in takes:
        W=[w for w in m['words'] if w.get('type','word')=='word']
        # build item token spans
        spans=[];k=0
        for line in b['prompt'].split('\n'):
            n=len(line.split()); spans.append((k,k+n)); k+=n
        if len(W)!=k: print('batch',bi,m['generation_id'],'token mismatch',len(W),k); continue
        clips=[]
        for i,(a,z) in enumerate(spans):
            ws=[w for w in W[a:z] if not re.fullmatch(r'\[.*\]',w['text'])]
            s,e=ws[0]['start'],ws[-1]['end']
            prev=W[a-1]['end'] if a>0 else 0
            nxt=W[z]['start'] if z<len(W) else m['duration_secs']
            g=m['generation_id']
            s=quiet(g,prev-0.12 if a>0 else 0,s+0.06)
            e=quiet(g,e-0.06,nxt+0.05) if z<len(W) else min(m['duration_secs'],e+0.3)
            clips.append((s,e))
        res.setdefault(bi,[]).append((m['generation_id'],clips))
json.dump(res,open('cuts.json','w'))
out={}
os.makedirs('clips',exist_ok=True)
for bi,takes in res.items():
    b=B[int(bi)]
    for i,it in enumerate(b['items']):
        durs=[c[i][1]-c[i][0] for _,c in takes]
        ok=[k for k,dd in enumerate(durs) if dd>=0.25]
        if not ok: print('BAD', bi, i, it['key'], durs); continue
        n=max(1,len(re.sub(r'[\u064B-\u0652\s!؟?.…:،]','',it['say'])))
        exp=0.3+0.11*n   # a usual length for this many letters
        j=min(ok,key=lambda k:abs(durs[k]-exp))
        gid,c=takes[j]; s,e=c[i]
        fn='clips/%s%d_%02d.mp3'%(TAG,int(bi),i)
        subprocess.run(['ffmpeg','-v','error','-y','-ss','%.3f'%s,'-to','%.3f'%e,'-i','raw/%s.mp3'%gid,
          '-af','afade=t=in:d=0.02,areverse,afade=t=in:d=0.06,areverse,loudnorm=I=-16:TP=-1.5:LRA=11',
          '-ar','24000','-ac','1','-b:a','40k',fn],check=True)
        out[it['key']]=fn
json.dump(out,open(CLIPMAP,'w'),ensure_ascii=False,indent=0)
print('clips',len(out))
