# The musical and toy sounds of the game, made from scratch so they all sit in C major with the music.
import numpy as np, subprocess, os, sys
SR=44100; rng=np.random.default_rng(7); OUT=sys.argv[1] if len(sys.argv)>1 else '../assets/sfx'; os.makedirs(OUT,exist_ok=True)
T=lambda d: np.arange(int(d*SR))/SR
def env(n,a=.003,d=.3,p=5): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t*p/d)
def f(m): return 440*2**((m-69)/12)
def mal(m,d=.6,v=1,bright=1): # soft mallet: marimba with a little bell
    t=T(d); F=f(m); return v*(np.sin(2*np.pi*F*t)*env(len(t),.002,d,5)+.32*bright*np.sin(2*np.pi*F*3.98*t)*env(len(t),.001,d*.35,6)+.12*bright*np.sin(2*np.pi*F*9.6*t)*env(len(t),.001,.08,6))
def bell(m,d=1.2,v=1): t=T(d); F=f(m); return v*sum(a*np.sin(2*np.pi*F*k*t+p)*env(len(t),.002,d/q,5) for k,a,q,p in [(1,.6,1,0),(2.0,.25,1.5,1),(3.01,.14,2,2),(4.2,.1,3,.5),(5.4,.07,4,1.4)])
def mix(L,total=None): # [(start, signal)]
    n=max(int(s*SR)+len(x) for s,x in L); y=np.zeros(n if total is None else int(total*SR))
    for s,x in L: i=int(s*SR); k=min(len(x),len(y)-i); y[i:i+k]+=x[:k]
    return y
def rev(x,wet=.25,d=1.1,pre=.012): # small soft room
    n=int(d*SR); ir=rng.standard_normal(n)*np.exp(-np.arange(n)/SR*6.2/d); k=np.exp(-np.arange(200)/14.); ir=np.convolve(ir,k/k.sum(),'same'); L=len(x)+n+int(pre*SR); N=1<<int(np.ceil(np.log2(L))); w=np.fft.irfft(np.fft.rfft(x,N)*np.fft.rfft(np.r_[np.zeros(int(pre*SR)),ir],N))[:L]; w*=np.abs(x).max()/max(1e-9,np.abs(w).max()); return np.r_[x,np.zeros(L-len(x))]*(1-wet*.4)+w*wet
def bp(x,lo,hi):
    X=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/SR); g=1/(1+(lo/np.maximum(q,1))**4)/(1+(q/hi)**4); return np.fft.irfft(X*np.sqrt(g),len(x))
def sweep(f0,f1,d,shape=1.,a=.004): t=T(d); u=(t/d)**shape; F=f0*(f1/f0)**u; return np.sin(2*np.pi*np.cumsum(F)/SR)*np.minimum(1,t/a)*np.minimum(1,(d-t)/min(.03,d*.4))
def noise(d): return rng.standard_normal(int(d*SR))
def moving(d,F,bw=1.2,parts=24): # noise through a gliding band: whooshes
    t=T(d); y=np.zeros(len(t))
    for i in range(parts): r=2**((i/(parts-1)-.5)*bw); ph=2*np.pi*np.cumsum(F(t/d)*r)/SR; y+=np.sin(ph+rng.uniform(0,6.28)+.9*np.cumsum(rng.standard_normal(len(t)))*.02)*np.exp(-((i/(parts-1)-.5)*2.4)**2)
    return y/parts*3
def save(n,x,lvl=-16,peak=.89,hz=None):
    x=np.asarray(x,float); x=x-x.mean(); k=int(.004*SR); x[-k:]*=np.linspace(1,0,k); x/=max(1e-9,np.abs(x).max()); rms=np.sqrt((x**2).mean()); x*=min(peak,10**(lvl/20)/max(rms,1e-6)); p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-ar','32000','-b:a','64k',f'{OUT}/{n}.mp3'],stdin=subprocess.PIPE); p.communicate(x.astype(np.float32).tobytes())
def pop(F,d=.16,snap=1.): # a balloon: a crack of air, then a tiny hollow body
    n=noise(d); t=T(d); return 1.1*bp(n,700,9000)*np.exp(-t*95)*snap+.9*sweep(F*2.6,F*.7,d,.35)*np.exp(-t*34)+.35*bp(n,250,1200)*np.exp(-t*42)
S={}
S['pop1']=pop(330); S['pop2']=pop(430,.13,.55); S['pop3']=pop(260,.18,.8)
S['bigpop']=rev(mix([(0,1.5*pop(150,.4,1.2)),(0,.9*sweep(120,45,.5,.5)*np.exp(-T(.5)*7)),(.05,.5*bell(84,1.2)),(.12,.5*bell(88,1.2)),(.19,.5*bell(91,1.4))]),.3)
S['select']=rev(mix([(0,mal(72,.35)),(.075,mal(79,.5))]),.14,.6); S['tap']=mix([(0,.8*pop(520,.09,.12)),(0,.5*mal(84,.16))]); S['place']=rev(mix([(0,mal(60,.4)),(.0,.4*bp(noise(.05),400,2500)*np.exp(-T(.05)*90)),(.07,.6*mal(67,.4))]),.12,.5)
S['pick']=mix([(0,.8*sweep(420,900,.09,.7)*np.exp(-T(.09)*9)),(.04,.5*mal(81,.25))]); S['nope']=rev(mix([(0,mal(55,.3,1,.4)),(.16,mal(52,.42,1,.4))]),.12,.5)
S['good']=rev(mix([(0,mal(76,.4)),(.07,mal(79,.4)),(.14,mal(84,.7)),(.14,.4*bell(96,.9))]),.22,.9)
S['chime']=rev(mix([(i*.085,.8*bell(m,1.3)) for i,m in enumerate([79,84,88,91])]),.3,1.2)
S['win']=rev(mix([(0,mal(67,.4)),(0,.6*mal(72,.4)),(.13,mal(72,.4)),(.13,.6*mal(76,.4)),(.26,mal(76,.4)),(.26,.6*mal(79,.4)),(.42,1.1*mal(84,1.2)),(.42,.8*mal(79,1.2)),(.42,.7*mal(76,1.2)),(.42,.6*bell(96,1.6)),(.52,.35*bell(100,1.4)),(.62,.35*bell(103,1.4))]),.28,1.2)
S['sparkle']=rev(mix([(i*.045+rng.uniform(0,.02),rng.uniform(.3,.7)*bell(int(m),.7)) for i,m in enumerate(rng.choice([88,91,93,96,98,100,103],11))]),.35,1.0)
S['magic']=rev(mix([(i*.05,(.35+.5*np.sin(i/27*3.14))*bell(m,.9)) for i,m in enumerate([72,74,76,79,81,84,86,88,91,93,96,98,100,103,105,103,100,98,96,98,100,103,105,108,110,112,115])]+[(0,.16*moving(1.5,lambda u:900*4**u,1.6)*np.sin(np.pi*T(1.5)/1.5))]),.4,1.5)
S['alive']=rev(mix([(0,.5*sweep(260,1050,.32,1.2)),(.3,mal(84,.7)),(.3,.8*mal(79,.7)),(.3,.7*mal(88,.7)),(.36,.5*bell(96,1.2)),(.44,.4*bell(100,1.2)),(.52,.4*bell(103,1.2))]),.3,1.1)
S['whoosh']=moving(.42,lambda u:380*(5.5**np.sin(np.pi*np.minimum(1,u*.95))),1.5)*np.sin(np.pi*T(.42)/.42)**1.4
S['click']=mix([(0,bp(noise(.03),1500,7000)*np.exp(-T(.03)*220)),(.05,.7*bp(noise(.03),900,5000)*np.exp(-T(.03)*240))]); S['snap']=rev(mix([(0,1.2*bp(noise(.045),900,6500)*np.exp(-T(.045)*150)),(0,.9*mal(67,.25)),(.05,.7*mal(79,.4))]),.12,.4)
t=T(.62); S['boing']=np.sin(2*np.pi*np.cumsum(190*(1+.85*np.exp(-t*3.2)*np.sin(2*np.pi*(17-9*t)*t))+60*t)/SR)*np.exp(-t*5.2)*np.minimum(1,t/.004)+.25*np.sin(2*np.pi*np.cumsum(380*(1+.85*np.exp(-t*3.2)*np.sin(2*np.pi*(17-9*t)*t)))/SR)*np.exp(-t*7)
S['hop']=sweep(300,760,.17,.75)*np.exp(-T(.17)*5)+.25*sweep(600,1520,.17,.75)*np.exp(-T(.17)*8)
S['plop']=mix([(0,sweep(620,170,.12,.55)*np.exp(-T(.12)*13)),(.035,.5*sweep(240,540,.08,.8)*np.exp(-T(.08)*14)),(0,.35*bp(noise(.07),180,900)*np.exp(-T(.07)*55))]); S['dip']=mix([(0,.8*sweep(300,680,.09,.8)*np.exp(-T(.09)*12)),(.05,.8*sweep(760,300,.1,.6)*np.exp(-T(.1)*14)),(.0,.3*bp(noise(.12),500,3000)*np.exp(-T(.12)*30))])
t=T(.95); S['fall']=np.sin(2*np.pi*np.cumsum(1500*(.27**(t/.95))*(1+.012*np.sin(2*np.pi*7*t)))/SR)*np.minimum(1,t/.05)*np.minimum(1,(.95-t)/.12)*(.6+.4*t)
t=T(.3); S['pump']=(np.sign(np.sin(2*np.pi*np.cumsum(210*(1+1.3*(t/.3)**1.4)*(1+.05*np.sin(2*np.pi*31*t)))/SR))*.12+np.sin(2*np.pi*np.cumsum(420*(1+1.3*(t/.3)**1.4))/SR)*.5)*np.sin(np.pi*t/.3)**.7+.25*bp(noise(.3),800,4000)*np.sin(np.pi*t/.3)
S['inflate']=mix([(0,.8*np.concatenate([S['pump'][:int(.28*SR)]*.6]*1)),(.1,.7*sweep(180,820,.6,1.1)),(.1,.3*moving(.6,lambda u:500*3**u,1.4)*np.sin(np.pi*T(.6)/.6))])
t=T(.12); S['step']=bp(noise(.12),120,900)*np.exp(-t*48)*np.minimum(1,t/.004)+.3*bp(noise(.12),1500,5000)*np.exp(-t*70)
for i,(F,m) in enumerate([(1900,64),(1600,67),(1300,72)]): n=[(rng.uniform(0,.09+i*.05),rng.uniform(.4,1)*bp(noise(.022),F*.7,8500)*np.exp(-T(.022)*260)) for _ in range(5+i*5)]; S['crack%d'%(i+1)]=mix(n+[(0,.7*mal(m-12,.18,1,.6))])
S['hatch']=rev(mix([(rng.uniform(0,.12),rng.uniform(.4,1)*bp(noise(.03),1200,8500)*np.exp(-T(.03)*200)) for _ in range(14)]+[(.04,1.0*pop(300,.2,.6))]+[(.1+i*.06,.7*bell(m,1.1)) for i,m in enumerate([79,84,88,91,96])]),.28,1.0)
S['shutter']=mix([(0,bp(noise(.028),1200,8000)*np.exp(-T(.028)*190)),(.07,1.1*bp(noise(.05),700,6000)*np.exp(-T(.05)*110)),(.08,.3*mal(91,.3))])
S['blow']=bp(noise(.34),300,2600)*np.sin(np.pi*np.minimum(1,T(.34)/.34))**.8*np.exp(-T(.34)*4); S['flame']=mix([(0,.6*moving(.35,lambda u:300*5**u,1.8)*np.sin(np.pi*T(.35)/.35)),(.1,.5*bell(91,.6))])
S['splat']=mix([(0,bp(noise(.18),150,1800)*np.exp(-T(.18)*26)),(0,.9*sweep(330,110,.14,.5)*np.exp(-T(.14)*12)),(.09,.5*sweep(520,240,.09,.6)*np.exp(-T(.09)*16))])
if __name__=='__main__':
    LV={'win':-15,'tap':-22,'step':-24,'click':-20,'pick':-20,'whoosh':-21,'fall':-22,'nope':-19,'sparkle':-20,'magic':-18}
    for k,x in S.items(): save(k,x,LV.get(k,-17))
    print(len(S),'sounds')
