# Cut recorded takes into one clip per line, and prove what each clip says.
# 1) split a take at its silences  2) listen to every piece with Whisper  3) match pieces to the script in order (DP)
# usage: align.py batches.json rawdir takes.json out.json      takes.json = {"<batch index>": ["file.mp3", ...]}
import sys,json,re,subprocess,os,difflib,numpy as np,sherpa_onnx
D='/home/claude/v2work/asr/sherpa-onnx-whisper-turbo/'
SR=16000
def norm(s):
    s=re.sub(r'\[[^\]]*\]','',s); s=re.sub(r'[\u064B-\u0652\u0640\u0670]','',s); s=re.sub(r'[أإآٱ]','ا',s)
    s=s.replace('ى','ي').replace('ة','ه').replace('ؤ','و').replace('ئ','ي').replace('ء','').replace('گ','ق').replace('چ','ج')
    s=re.sub(r'[^\u0621-\u064A0-9a-z]','',s.lower()); return s
_rec=None
def hear(x):
    global _rec
    if _rec is None: _rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=D+'turbo-encoder.int8.onnx',decoder=D+'turbo-decoder.int8.onnx',tokens=D+'turbo-tokens.txt',language='ar',task='transcribe',num_threads=2,tail_paddings=-1)
    a=np.concatenate([np.zeros(4800,np.float32),x,np.zeros(8000,np.float32)]); s=_rec.create_stream(); s.accept_waveform(SR,a); _rec.decode_stream(s); return s.result.text.strip()
def pcm(f): return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-']),np.float32)
def pieces(x,gap=0.20,minlen=0.12):
    fr=160; n=len(x)//fr; e=np.sqrt((x[:n*fr].reshape(n,fr)**2).mean(1)+1e-12); db=20*np.log10(e+1e-9)
    e2=np.convolve(db,np.ones(3)/3,'same'); th=max(np.percentile(db,8)+9, db.max()-46)
    on=e2>th; segs=[];i=0
    while i<n:
        if on[i]:
            j=i
            while j<n and on[j]: j+=1
            segs.append([i,j]); i=j
        else: i+=1
    m=[]
    for s in segs:
        if m and (s[0]-m[-1][1])*0.01<gap: m[-1][1]=s[1]
        else: m.append(s)
    r=[(a*0.01,b*0.01) for a,b in m if (b-a)*0.01>=minlen]
    if gap>0.1: # a long piece may hold several lines said in one breath: split it again at its short pauses
        o=[]
        for a,b in r:
            if b-a>2.6: o+=[(a+c,a+d) for c,d in pieces(x[int(a*SR):int(b*SR)],0.07,0.12)] or [(a,b)]
            else: o.append((a,b))
        r=o
    return r
def sim(a,b):
    if not a or not b: return 0
    return difflib.SequenceMatcher(None,a,b).ratio()
def match(items,heard):
    n,m=len(items),len(heard); I=[norm(t) for t in items]; H=[norm(h) for h in heard]
    INF=-1e9; S=np.full((n+1,m+1),INF); S[0,0]=0; back={}
    for i in range(n+1):
        for j in range(m+1):
            v=S[i,j]
            if v<=INF/2: continue
            if j<m and v-0.15>S[i,j+1]: S[i,j+1]=v-0.15; back[i,j+1]=(i,j,'skipseg')
            if i<n and v-0.3>S[i+1,j]: S[i+1,j]=v-0.3; back[i+1,j]=(i,j,'skipitem')
            if i<n:
                for k in range(1,9):
                    if j+k>m: break
                    q=sim(I[i],''.join(H[j:j+k])); sc=v+q-0.02*(k-1)
                    if sc>S[i+1,j+k]: S[i+1,j+k]=sc; back[i+1,j+k]=(i,j,('take',q))
    i,j=n,m; res=[None]*n
    while (i,j)!=(0,0):
        a,b,w=back[i,j]
        if isinstance(w,tuple): res[a]=(b,j,w[1])
        i,j=a,b
    return res
if __name__=='__main__':
    B=json.load(open(sys.argv[1])); raw=sys.argv[2]; T=json.load(open(sys.argv[3])); out=sys.argv[4]
    R=json.load(open(out)) if os.path.exists(out) else {}
    for bi,files in T.items():
        items=B[int(bi)]['items']
        for f in files:
            if f in R: continue
            x=pcm(os.path.join(raw,f)); segs=pieces(x); H=[hear(x[int(max(0,a-0.03)*SR):int((b+0.05)*SR)]) for a,b in segs]
            M=match([it['say'] for it in items],H); r=[]
            for it,mm in zip(items,M):
                if mm is None: r.append({'key':it['key'],'q':0}); continue
                a,b,q=mm; r.append({'key':it['key'],'q':round(q,2),'s':segs[a][0],'e':segs[b-1][1],'h':' / '.join(H[a:b]),'gap0':segs[a][0]-(segs[a-1][1] if a else 0),'gap1':(segs[b][0] if b<len(segs) else len(x)/SR)-segs[b-1][1]})
            R[f]={'batch':int(bi),'n':len(segs),'items':r}; json.dump(R,open(out,'w'),ensure_ascii=False,indent=0)
            print(bi,f,'pieces',len(segs),'items',len(items),'mean',round(sum(z['q'] for z in r)/len(r),2),'low',sum(z['q']<.6 for z in r),flush=True)
