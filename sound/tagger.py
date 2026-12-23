# What does this sound like? AudioSet tagger (sherpa-onnx CED), used to check that every effect is what its name says.
import sherpa_onnx, numpy as np, subprocess, sys
import os; D=os.environ.get('TAGGER','/home/claude/v2work/fx/tag/sherpa-onnx-ced-base-audio-tagging-2024-04-19/')
SR=16000; _t=None
def T():
    global _t
    if _t is None: _t=sherpa_onnx.AudioTagging(sherpa_onnx.AudioTaggingConfig(model=sherpa_onnx.AudioTaggingModelConfig(ced=D+'model.int8.onnx',num_threads=2),labels=D+'class_labels_indices.csv',top_k=527))
    return _t
def tags(x,sr=SR): # {name: prob}
    t=T(); s=t.create_stream(); s.accept_waveform(sr,x.astype(np.float32)); return {e.name:e.prob for e in t.compute(s,527)}
def pcm(f,sr=44100): return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(sr),'-']),np.float32).copy()
def rs(x,a,b):
    if a==b: return x
    n=int(len(x)*b/a); X=np.fft.rfft(x); m=n//2+1; Y=np.zeros(m,complex); k=min(m,len(X)); Y[:k]=X[:k]; return np.fft.irfft(Y,n)*n/len(x)
def events(x,sr,gap=.12,mn=.15,mx=3.,rel=-26):
    fr=int(sr*.01); n=len(x)//fr; e=20*np.log10(np.sqrt((x[:n*fr].reshape(n,fr)**2).mean(1))+1e-7); e=np.convolve(e,np.ones(5)/5,'same'); nf=np.percentile(e,10); th=max(nf+8,e.max()+rel); on=e>th; S=[]; i=0
    while i<n:
        if on[i]:
            j=i
            while j<n and on[j]: j+=1
            S.append([i,j]); i=j
        else: i+=1
    M=[]
    for s in S:
        if M and (s[0]-M[-1][1])*.01<gap: M[-1][1]=s[1]
        else: M.append(s)
    return [(max(0,a*.01-.04),min(len(x)/sr,b*.01+.12),float(e[a:b].max()-nf)) for a,b in M if mn<=(b-a)*.01<=mx]
