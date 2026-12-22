# The sounds of living things and of water: cut from public-domain (CC0) recordings, or made from a synthetic throat (beasts.py)
# where there was no free recording. usage: real.py <folder with the sources>   → ../assets/sfx/*.mp3, ../assets/sfx/loops.json
import numpy as np, subprocess, sys, os, json
from beasts import *; from evolve import make
S=sys.argv[1] if len(sys.argv)>1 else '/home/claude/v2work/fx'; H=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(H,'..','assets','sfx'); E=json.load(open(os.path.join(H,'evolved.json'))); rng=np.random.default_rng(5); LOOPS={}
C1=S+'/cc0/80-CC0-creature-SFX/'; C2=S+'/cc0/80-CC0-creature-sfx-2/'; RP=S+'/cc0/80-CC0-RPG-SFX/'; WT=S+'/cc0/40-cc0-water-splash-slime-sfx/'; ES=S+'/esc/'; BK=S+'/cc0/bb - Books, Paper, Writing (Jan 2021)/'; SW=S+'/cc0/bb - Slide Whistle (Aug 2021)/'; SF=S+'/cc0/50-cc0-sci-fi-sfx/'; EL=H+'/el/'
def load(f,a=0,b=None,p=1.):
    x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-']),np.float32).astype(float); x=x[int(a*SR):int(b*SR) if b else None]
    if p!=1: n=int(len(x)/p); x=np.interp(np.arange(n)*p,np.arange(len(x)),x)
    return x
def bandf(x,lo=0,hi=0,k=2):
    X=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/SR)+1e-9
    if lo: X=X/np.sqrt(1+(lo/q)**(2*k))
    if hi: X=X/np.sqrt(1+(q/hi)**(2*k))
    return np.fft.irfft(X,len(x))
def clean(x,r=.9,nfft=1024): # take the steady background out: what is always there is not the animal
    h=nfft//4; w=np.hanning(nfft); y=np.pad(x,(nfft,nfft)); F=[np.fft.rfft(y[i:i+nfft]*w) for i in range(0,len(y)-nfft,h)]; M=np.abs(np.array(F)); nz=np.percentile(M,18,axis=0); o=np.zeros(len(y)); g0=np.ones(M.shape[1])
    for i,f in enumerate(F): g=np.maximum(.06,1-r*1.9*nz/(M[i]+1e-9)); g=np.convolve(g,np.ones(5)/5,'same'); g0=.45*g0+.55*g; o[i*h:i*h+nfft]+=np.fft.irfft(f*g0)*w
    return o[nfft:nfft+len(x)]/1.5
def fade(x,a=.006,b=.05): n=len(x); t=np.arange(n)/SR; return x*np.minimum(1,t/a)*np.minimum(1,(n/SR-t)/b).clip(0)
def put(n,x,lvl=-17,peak=-1.5,kb=56): # the loud part of every sound sits at the same level
    fr=SR//100; m=len(x)//fr; e=(x[:m*fr].reshape(m,fr)**2).mean(1); L=np.sqrt(np.sort(e)[-max(3,int(m*.35)):].mean()); y=x/L*10**(lvl/20); pk=np.abs(y).max(); lim=10**(peak/20); y=np.where(np.abs(y)>lim*.7,np.sign(y)*(lim*.7+lim*.3*np.tanh((np.abs(y)-lim*.7)/(lim*.3))),y) if pk>lim*.7 else y
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-ar','32000','-c:a','libmp3lame','-b:a',f'{kb}k',f'{OUT}/{n}.mp3'],stdin=subprocess.PIPE); p.communicate(y.astype(np.float32).tobytes()); DONE[n]=round(len(x)/SR,2)
DONE={}
def loop(n,x,L,xf=.25,**k): # one round of L seconds that closes on itself, with a little more on both sides for the mp3
    m=int(L*SR); c=int(xf*SR); y=x[:m].copy(); w=np.linspace(0,1,c); y[:c]=y[:c]*np.sqrt(w)+x[m:m+c]*np.sqrt(1-w); LOOPS[n]=round(m/SR,5); p=int(.2*SR); put(n,np.concatenate([y[-p:],y,y[:p]]),**k)
def near(L,gap): t=0; o=[]; [o.append((t,x,g)) or None for x,g in []]; return o
def row(L,gap): # sounds one after another
    o=[];t=0
    for x,g in L: o.append((t,x,g)); t+=len(x)/SR+gap
    return seq(o)
bell=lambda f,d=.5,a=1:a*np.sin(2*np.pi*f*np.arange(int(d*SR))/SR)*np.exp(-np.arange(int(d*SR))/SR*7/d)
# ---- animals: real ones first
put('cow',fade(bandf(load(ES+'3-163727-A-3.wav',0,1.9),90),.02,.35)); b1=fade(load(ES+'4-207124-A-0.wav',2.82,3.15)); b2=fade(load(ES+'4-207124-A-0.wav',3.54,3.88)); put('dog',row([(b1,1),(b2,.9)],.12)); put('meow',fade(load(ES+'5-214759-A-5.wav',.02,.86,1.12),.01,.1)); put('sheep',fade(clean(bandf(load(ES+'1-121951-A-8.wav',.72,1.84),180)),.02,.12)); put('frog',row([(fade(clean(bandf(load(ES+'5-187201-B-4.wav',.0,.62),250)),.01,.06),1),(fade(clean(bandf(load(ES+'5-187201-B-4.wav',1.82,2.42),250)),.01,.06),.9)],.06))
put('dino',fade(bandf(load(C1+'grunt_01.ogg',0,None,1.12),60,4200),.02,.2),lvl=-18)
put('duck',fade(make('duck',E['duck']))); put('chick',fade(make('chick',E['chick'])),lvl=-20); put('penguin',fade(make('goose',E['goose']))); put('rabbit',fade(rabbit()),lvl=-20)
nh=fade(load(EL+'horse_1.mp3',.6,2.1,1.4),.02,.15); nh=nh/np.abs(nh).max(); put('unicorn',seq([(0,nh,1)]+[(.45+i*.07,bell(f,.55),.2) for i,f in enumerate([1568,1976,2349,3136,3951])]))
# ---- people
put('giggle',fade(load(ES+'4-164243-A-26.wav',.02,1.2,1.1),.01,.12))
# ---- made with ElevenLabs from a description (el/): the animals no free recording was found for, and children who cheer
put('elephant',fade(load(EL+'elephant_0.mp3',.80,1.80),.015,.12)); put('camel',fade(bandf(load(EL+'camel_0.mp3',.90,2.58),60),.05,.12),lvl=-18); put('giraffe',fade(load(EL+'giraffe_1.mp3',.55,1.95),.04,.45),lvl=-19); put('horse',fade(load(EL+'horse_1.mp3',.52,2.05),.015,.3))
m=EL+'monkey_1.mp3'; put('monkey',row([(fade(load(m,.23,.85),.01,.04),1),(fade(load(m,1.02,1.58),.01,.05),1.06)],.02)); put('fox',fade(load(EL+'fox_0.mp3',.92,1.95),.005,.12)); put('lion',fade(load(EL+'lion_1.mp3',1.0,2.7),.02,.15),lvl=-18); put('bear',fade(bandf(load(EL+'bear_0.mp3',.30,1.85),60,4500),.02,.15),lvl=-19)
put('yawn',fade(load(EL+'yawn_0.mp3',1.3,2.6),.03,.2),lvl=-22); a=load(EL+'yay_0.mp3',.5,3.4); put('cheer',a*np.interp(np.arange(len(a))/SR,[0,.06,1.6,2.9],[0,1,1,0]),lvl=-19)
# ---- eating
put('crunch',row([(fade(load(C1+'eat_03.ogg')),.9),(fade(load(C1+'eat_04.ogg',0,.3)),.8)],.02),lvl=-19); put('tummy',fade(bandf(load(C1+'burble_01.ogg'),0,1800),.03,.2),lvl=-19)
# ---- water
put('splash',fade(load(WT+'splash_02.ogg'),.003,.2)); r=load(ES+'5-181766-A-10.wav'); put('rain',(r*np.interp(np.arange(len(r))/SR,[0,.4,2.4,3.6],[0,1,1,0]))[:int(3.6*SR)],lvl=-22); loop('shower',bandf(load(ES+'1-21189-A-10.wav'),350),1.9,lvl=-20); put('pour',fade(load(ES+'3-108451-A-17.wav',1.05,2.35),.03,.3),lvl=-19)
# ---- things that rub
loop('scrub',load(ES+'2-96904-A-27.wav',1.55),1.7,lvl=-21); loop('crayon',load(BK+'Mech Pencil Writing 1.wav',.6),2.2,lvl=-23); loop('brush',bandf(load(BK+'Fine Felt Writing 3.wav',.5),150,5200),2.2,lvl=-25); loop('brushhair',bandf(load(ES+'5-218196-A-27.wav',1.1,None,.8),200,4500),1.8,lvl=-23); loop('dryer',bandf(load(ES+'2-141681-A-36.wav',.3,None,1.25),160,4200),1.7,lvl=-24)
n=int(.5*SR); t=np.arange(n)/SR; nz=rng.standard_normal(n); put('cloth',bandf(nz,500,3800)*np.sin(np.pi*t/.5)**1.6*(1+.4*np.sin(2*np.pi*9*t)),lvl=-24); n=int(.55*SR); t=np.arange(n)/SR; g=np.zeros(n); [g.__setitem__(slice(int(a*SR),int(a*SR)+900),g[int(a*SR):int(a*SR)+900]+np.hanning(900)*rng.uniform(.3,1)) for a in rng.uniform(0,.5,46)]; put('rustle',bandf(rng.standard_normal(n),1800,9000)*g*np.sin(np.pi*np.minimum(1,t/.55))**.6,lvl=-21)
# ---- things that go
put('rocket',fade(load(SF+'rocket_01.ogg'),.02,.6),lvl=-18); hn=lambda d:fade(sum(np.sign(np.sin(2*np.pi*f*np.arange(int(d*SR))/SR))*.5+np.sin(2*np.pi*f*np.arange(int(d*SR))/SR) for f in (392,494)),.004,.03); v=load(ES+'3-141240-A-44.wav',.3,2.1); put('car',seq([(0,bandf(hn(.13),0,2600)/2.4,.8),(.2,bandf(hn(.2),0,2600)/2.4,.8),(.42,v/np.abs(v).max()*np.interp(np.arange(len(v))/SR,[0,.2,1.2,1.8],[0,1,1,0]),.85)]))
def toot(p,d,seed):
    rng=np.random.default_rng(seed); n=int(d*SR); t=np.arange(n)/SR; f=1-p['dr']*np.exp(-t*14)-p['dr']*.6*np.exp(-(d-t)*16); f=f*(1+p['vb']*np.sin(2*np.pi*6*t)); y=np.zeros(n)
    for i,r in enumerate((1,p['r1'],p['r2'],p['r3'])):
        ph=2*np.pi*np.cumsum(p['f']*r*f)/SR+i; y+=np.sin(ph)+p['h2']*np.sin(2*ph)+p['h3']*np.sin(3*ph)
    y/=np.abs(y).max(); z=bandf(rng.standard_normal(n),p['nlo'],p['nhi']); z/=np.abs(z).max(); y=y*(1-p['am']*np.abs(np.interp(np.arange(n)/600,np.arange(n//600+2),rng.standard_normal(n//600+2)))*.5)+z*p['nz']*.5; return y*np.minimum(1,t/.05)*np.minimum(1,(d-t)/.1)
def whistle(p): a=toot(p,p['d1'],1); b=toot(p,p['d2'],2); return seq([(0,a,1),(p['d1']+p['gp'],b,1)])
ch=lambda g:fade(bandf(rng.standard_normal(int(.13*SR)),250,3400)*np.exp(-np.arange(int(.13*SR))/SR*22),.004,.02)*g; put('train',seq([(0,whistle(E['whistle']),1)]+[(1.12+i*.17-.004*i*i,ch(1),.22 if i%4 else .34) for i in range(7)]))
json.dump(LOOPS,open(OUT+'/loops.json','w')); print(len(DONE),DONE); print(LOOPS)
