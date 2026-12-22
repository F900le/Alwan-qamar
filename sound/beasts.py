# Animal calls made from a throat: a buzzing source, resonances that move, breath and roughness. Judged by the recogniser.
import numpy as np, sys, json
SR=44100
def curve(pts,n): # [(t,v)...] smooth
    t=np.linspace(0,1,n); a=np.array(pts,float); y=np.interp(t,a[:,0],a[:,1]); k=max(3,int(n*.03)); w=np.hanning(k); return np.convolve(np.pad(y,k,'edge'),w/w.sum(),'same')[k:-k]
def throat(d,f0,F,env,breath=.05,rough=0,vib=(0,0),am=(0,0),tilt=1.1,seed=0,drive=0,nh=60):
    rng=np.random.default_rng(seed); n=int(d*SR); t=np.arange(n)/SR; f=curve(f0,n)
    if vib[1]: f=f*(1+vib[1]*np.sin(2*np.pi*vib[0]*t+rng.uniform(0,6)))
    if rough: # slow random drift of the pitch plus a half-rate wobble: the growl in the throat
        j=rng.standard_normal(n//220+3); f=f*(1+rough*.25*np.interp(np.arange(n)/220,np.arange(len(j)),j))
    ph=2*np.pi*np.cumsum(f)/SR; y=np.zeros(n); fm=f.max()
    for k in range(1,nh+1):
        if k*fm>SR*.45: break
        y+=np.sin(k*ph+.3*k*k*.02)/k**tilt
    if rough: y*=1+rough*np.sin(ph*.5+.4)+rough*.6*np.sin(ph/3)
    y=y/np.abs(y).max(); nz=rng.standard_normal(n); y=y*(1-breath)+nz*breath*.5*(.4+.6*np.maximum(0,np.sin(ph)))
    if drive: y=np.tanh(y*(1+drive*4))/np.tanh(1+drive*4)
    # resonances, moved every 64 samples
    out=np.zeros(n); B=64
    for (fc,bw,g) in F:
        fcv=curve(fc,n) if isinstance(fc,list) else np.full(n,float(fc)); z1=z2=0.; o=np.empty(n)
        for i in range(0,n,B):
            fr=fcv[i]; r=np.exp(-np.pi*bw/SR); c=2*r*np.cos(2*np.pi*fr/SR); q=r*r; a0=(1-r)*np.sqrt(1-2*r*np.cos(4*np.pi*fr/SR)+q); x=y[i:i+B]
            for j in range(len(x)): v=a0*x[j]+c*z1-q*z2; z2=z1; z1=v; o[i+j]=v
        out+=o*g
    e=curve(env,n); 
    if am[1]: e=e*(1-am[1]*(.5+.5*np.sin(2*np.pi*am[0]*t)))
    out=out*e*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.02); return out/np.abs(out).max()
def seq(L,gap=0): # [(start, sound, gain)]
    n=max(int(s*SR)+len(x) for s,x,g in L)+400; y=np.zeros(n)
    for s,x,g in L: y[int(s*SR):int(s*SR)+len(x)]+=x*g
    return y
def quack(p=dict(f=215,a=950,b=1700,c=2800,d=.17,r=.35),k=3,seed=0):
    L=[];t=0
    for i in range(k):
        s=[1,.92,.85,.8][i]; x=throat(p['d']*(1.15 if i==0 else 1),[(0,p['f']*1.12*s),(.3,p['f']*1.2*s),(1,p['f']*.82*s)],[([(0,p['a']*.7),(.35,p['a']*1.15),(1,p['a']*.8)],130,1),([(0,p['b']*.85),(.35,p['b']*1.1),(1,p['b']*.9)],180,.9),(p['c'],260,.6)],[(0,.3),(.12,1),(.55,.9),(1,.05)],.12,p['r'],tilt=.65,seed=seed+i,drive=.3); L.append((t,x,[1,.9,.8,.7][i])); t+=p['d']+.09
    return seq(L)
def cheep(f=3700,k=4,seed=0,d=.085):
    L=[];t=0; r=np.random.default_rng(seed)
    for i in range(k):
        n=int(d*SR); q=np.arange(n)/SR; fc=curve([(0,f*.86),(.35,f*1.16),(1,f*.78)],n)*(1+r.uniform(-.04,.04)); ph=2*np.pi*np.cumsum(fc)/SR; x=(np.sin(ph)+.18*np.sin(2*ph))*np.sin(np.pi*np.minimum(1,q/d))**.7; L.append((t,x,r.uniform(.8,1))); t+=d+r.uniform(.05,.12)+(.12 if i==1 else 0)
    return seq(L)
def neigh(f=880,d=1.35,v=11,seed=0,up=1.): return throat(d,[(0,f*.75*up),(.12,f*1.25*up),(.3,f*1.3*up),(.6,f*.95*up),(.85,f*.6*up),(1,f*.42*up)],[(1150*up,260,1),(2350*up,380,.9),(3700,500,.5)],[(0,.25),(.1,1),(.55,.95),(.85,.55),(1,.03)],.14,.12,(v,.075),(v,.55),tilt=.75,seed=seed,drive=.35)
def trumpet(f=360,d=1.05,seed=0): return throat(d,[(0,f*.7),(.1,f*1.05),(.35,f*1.32),(.7,f*1.25),(1,f*.8)],[([(0,600),(.3,1000),(1,700)],200,1),([(0,1500),(.3,2100),(1,1700)],300,1),(3300,450,.7)],[(0,.2),(.08,1),(.75,.9),(1,.02)],.16,.3,(24,.012),(27,.25),tilt=.45,seed=seed,drive=.7)
def monkey(seed=0):
    oo=lambda f,s:throat(.13,[(0,f*.8),(.5,f*1.1),(1,f*.9)],[(420,110,1),(900,160,.5),(2600,300,.12)],[(0,.2),(.25,1),(.7,.9),(1,.03)],.1,.05,tilt=1.0,seed=s); aa=lambda f,s:throat(.16,[(0,f*.8),(.4,f*1.25),(1,f)],[(1000,170,1),(1650,220,.8),(3000,320,.4)],[(0,.2),(.2,1),(.7,.9),(1,.03)],.12,.15,tilt=.8,seed=s,drive=.2)
    return seq([(0,oo(430,1),.7),(.19,oo(470,2),.8),(.38,oo(520,3),.9),(.6,aa(760,4),1),(.82,aa(840,5),1),(1.04,aa(800,6),.9)])
def bear(seed=0): return throat(.95,[(0,88),(.25,112),(.6,100),(1,74)],[([(0,380),(.3,620),(1,400)],130,1),([(0,900),(.3,1150),(1,900)],190,.6),(2300,350,.18)],[(0,.1),(.15,.9),(.6,1),(1,.02)],.12,.5,(0,0),(17,.3),tilt=.85,seed=seed,drive=.5)
def penguin(seed=0):
    b=lambda f,d,s:throat(d,[(0,f*.9),(.4,f*1.12),(1,f*.85)],[(850,170,1),(1500,220,.9),(2700,320,.45)],[(0,.2),(.15,1),(.75,.9),(1,.03)],.14,.25,(0,0),(38,.6),tilt=.6,seed=s,drive=.4)
    return seq([(0,b(300,.24,1),.85),(.32,b(320,.26,2),.95),(.66,b(345,.5,3),1)])
def camel(seed=0): return throat(1.15,[(0,120),(.2,150),(.55,138),(1,95)],[([(0,420),(.35,720),(1,450)],140,1),([(0,1000),(.35,1250),(1,950)],190,.7),(2500,350,.25)],[(0,.15),(.15,1),(.7,.85),(1,.02)],.1,.4,(0,0),(20,.5),tilt=.8,seed=seed,drive=.35)
def giraffe(seed=0): return throat(.95,[(0,150),(.35,205),(.7,190),(1,150)],[(300,90,1),(1050,180,.22),(2400,300,.06)],[(0,.1),(.2,1),(.7,.9),(1,.02)],.05,.04,(5.5,.02),tilt=1.25,seed=seed)
def fox(seed=0):
    y=lambda f,s:throat(.12,[(0,f*.7),(.4,f*1.3),(1,f*.75)],[(1250,240,1),(2500,340,.8),(3900,480,.4)],[(0,.2),(.2,1),(.6,.8),(1,.02)],.16,.1,tilt=.8,seed=s,drive=.25)
    return seq([(0,y(720,1),.9),(.2,y(780,2),1),(.44,y(700,3),.85)])
def rabbit(seed=0):
    y=lambda f,d,s:throat(d,[(0,f*.8),(.5,f*1.2),(1,f*.9)],[(1900,350,1),(3600,500,.6)],[(0,.2),(.3,1),(.7,.8),(1,.02)],.06,.02,tilt=1.2,seed=s,nh=12)
    return seq([(0,y(1350,.09,1),.8),(.15,y(1550,.09,2),.95),(.34,y(1450,.13,3),.85)])
def dino(seed=0): return throat(1.0,[(0,105),(.25,190),(.55,170),(1,88)],[([(0,500),(.3,950),(1,520)],150,1),([(0,1100),(.3,1700),(1,1100)],220,.9),(2900,380,.4)],[(0,.1),(.15,1),(.65,.9),(1,.02)],.16,.45,(0,0),(29,.35),tilt=.6,seed=seed,drive=.6)
ALL=dict(duck=quack,chick=cheep,horse=neigh,elephant=trumpet,monkey=monkey,bear=bear,penguin=penguin,camel=camel,giraffe=giraffe,fox=fox,rabbit=rabbit,dino=dino)
if __name__=='__main__':
    from tagger import tags,rs
    import time
    for n,f in ALL.items():
        x=f(); y=np.concatenate([np.zeros(4000),rs(x,SR,16000),np.zeros(8000)]); p=tags(y/np.abs(y).max()*.7); print(n.ljust(9),'%.2fs'%(len(x)/SR),' '.join(f'{k}:{v:.2f}' for k,v in sorted(p.items(),key=lambda z:-z[1])[:6]))
