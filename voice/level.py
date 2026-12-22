# Brings clips whose loud part is off by more than 1.8 dB to the level of the others (bedtime lines stay a little softer). usage: level.py
import glob,os,subprocess,numpy as np
H=os.path.dirname(os.path.abspath(__file__))+'/../assets/voice/'; S2=32000
def pcm(f): return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(S2),'-']),np.float32).astype(float)
def lev(x): fr=S2//100; n=len(x)//fr; e=(x[:n*fr].reshape(n,fr)**2).mean(1); return 10*np.log10(np.sort(e)[-max(5,int(n*.35)):].mean()+1e-12)
C={os.path.basename(f)[:-4]:pcm(f) for f in sorted(glob.glob(H+'*.mp3'))}; L={k:lev(x) for k,x in C.items()}; med=float(np.median(list(L.values()))); print('median %.1f'%med)
for k,x in C.items():
    to=med-(2.5 if k.startswith('z_') else 0); d=to-L[k]
    if abs(d)<1.8: continue
    y=x*10**(d/20); lim=10**(-1.5/20); a=np.abs(y); y=np.where(a>lim*.6,np.sign(y)*(lim*.6+lim*.4*np.tanh((a-lim*.6)/(lim*.4))),y)
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(S2),'-ac','1','-i','-','-b:a','64k',H+k+'.mp3'],stdin=subprocess.PIPE); p.communicate(y.astype(np.float32).tobytes()); print(k,'%+.1f dB → %.1f'%(d,lev(y)))
