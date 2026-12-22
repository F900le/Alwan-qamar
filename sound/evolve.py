# Tunes a synthetic call until a sound recogniser (AudioSet) hears the right animal in it. evolve.py duck horse … → evolved.json
import numpy as np, json, sys, time; from beasts import throat,seq,curve,SR
P={ # parameters: (low, high)
'duck':dict(f=(150,420),a=(600,1500),b=(1300,2600),c=(2400,4200),d=(.09,.26),r=(0,.7),br=(.02,.35),dr=(0,.9),ti=(.3,1.1),gap=(.05,.2),up=(.9,1.5),dn=(.6,1),bw=(80,300)),
'horse':dict(f=(500,1500),d=(1.,1.9),v=(8,16),vd=(.02,.16),am=(.1,.85),a=(800,2000),b=(1800,3600),br=(.05,.5),ro=(0,.4),ti=(.4,1.2),dr=(0,.9),st=(.5,1),pk=(1,1.7),en=(.25,.8)),
'goose':dict(f=(220,700),a=(700,1700),b=(1400,2900),c=(2600,4200),d=(.12,.42),r=(0,.7),br=(.02,.4),dr=(0,.9),ti=(.3,1.1),gap=(.08,.3),up=(.9,1.8),dn=(.6,1),bw=(80,320)),
'growl':dict(f=(60,210),d=(.7,1.3),a=(300,900),b=(800,1800),br=(.05,.6),ro=(.1,1.),av=(12,45),am=(0,.7),ti=(.4,1.1),dr=(0,1.),pk=(1,1.9),bw=(90,300)),
'yip':dict(f=(380,1300),a=(800,2200),b=(1800,3600),d=(.07,.2),r=(0,.6),br=(.05,.5),dr=(0,.9),ti=(.4,1.2),gap=(.08,.3),up=(1,2.),dn=(.4,.95),bw=(120,420)),
'chick':dict(f=(2600,5200),d=(.05,.16),up=(1,1.4),dn=(.55,1),gap=(.05,.2),h=(0,.5),w=(0,.08),wf=(20,70))}
def make(n,p,seed=0):
    if n=='duck' or n=='goose' or n=='yip':
        L=[];t=0
        for i in range(3):
            s=[1,.94,.88][i]; F=[([(0,p['a']*.75),(.35,p['a']*1.12),(1,p['a']*.8)],p['bw'],1),([(0,p['b']*.88),(.35,p['b']*1.08),(1,p['b']*.9)],p['bw']*1.4,.9)]+([(p['c'],p['bw']*2,.6)] if 'c' in p else []); x=throat(p['d']*(1.12 if i==0 else 1),[(0,p['f']*s),(.3,p['f']*p['up']*s),(1,p['f']*p['dn']*s)],F,[(0,.25),(.14,1),(.6,.9),(1,.04)],p['br'],p['r'],tilt=p['ti'],seed=seed+i,drive=p['dr']); L.append((t,x,[1,.92,.8][i])); t+=p['d']+p['gap']
        return seq(L)
    if n=='horse': f=p['f']; return throat(p['d'],[(0,f*p['st']),(.12,f*p['pk']),(.3,f*p['pk']),(.6,f*(p['pk']+p['en'])/2),(1,f*p['en'])],[([(0,p['a']*.8),(.2,p['a']*1.1),(1,p['a']*.75)],260,1),([(0,p['b']*.85),(.2,p['b']*1.05),(1,p['b']*.8)],380,.9),(3900,500,.5)],[(0,.2),(.1,1),(.55,.95),(.85,.55),(1,.03)],p['br'],p['ro'],(p['v'],p['vd']),(p['v'],p['am']),tilt=p['ti'],seed=seed,drive=p['dr'])
    if n=='growl': f=p['f']; return throat(p['d'],[(0,f*.8),(.3,f*p['pk']),(.65,f*p['pk']*.92),(1,f*.7)],[([(0,p['a']*.8),(.3,p['a']*1.3),(1,p['a']*.8)],p['bw'],1),([(0,p['b']*.9),(.3,p['b']*1.2),(1,p['b']*.9)],p['bw']*1.4,.7),(2600,400,.3)],[(0,.1),(.15,1),(.65,.95),(1,.02)],p['br'],p['ro'],(0,0),(p['av'],p['am']),tilt=p['ti'],seed=seed,drive=p['dr'])
    if n=='chick':
        L=[];t=0; r=np.random.default_rng(seed)
        for i in range(5):
            m=int(p['d']*SR); q=np.arange(m)/SR; k=r.uniform(.95,1.05); fc=curve([(0,p['f']*.85*k),(.35,p['f']*p['up']*k),(1,p['f']*p['dn']*k)],m)*(1+p['w']*np.sin(2*np.pi*p['wf']*q)); ph=2*np.pi*np.cumsum(fc)/SR; x=(np.sin(ph)+p['h']*np.sin(2*ph))*np.sin(np.pi*np.minimum(1,q/p['d']))**.7; L.append((t,x,r.uniform(.8,1))); t+=p['d']+p['gap']*r.uniform(.7,1.3)
        return seq(L)
W={'duck':['Quack','Duck'],'horse':['Neigh, whinny','Horse'],'goose':['Honk','Goose','Squawk'],'growl':['Roar','Growling','Roaring cats (lions, tigers)'],'yip':['Yip','Bark','Bow-wow','Canidae, dogs, wolves'],'chick':['Chirp, tweet','Bird','Bird vocalization, bird call, bird song']}
def score(n,x):
    from tagger import tags,rs
    y=np.concatenate([np.zeros(4000),rs(x,SR,16000),np.zeros(8000)]); p=tags(y/np.abs(y).max()*.7); w=W[n]; return p.get(w[0],0)+.5*sum(p.get(k,0) for k in w[1:]),p
def evolve(n,T=75,seed=1):
    r=np.random.default_rng(seed); D=P[n]; K=list(D); lo=np.array([D[k][0] for k in K]); hi=np.array([D[k][1] for k in K]); pop=[]; t0=time.time(); it=0
    while time.time()-t0<T:
        if len(pop)<26: v=r.uniform(0,1,len(K))
        else: a,b=pop[r.integers(0,8)][1],pop[r.integers(0,12)][1]; m=r.uniform(0,1,len(K))<.5; v=np.clip(np.where(m,a,b)+r.normal(0,.09,len(K))*(r.uniform(0,1,len(K))<.5),0,1)
        p=dict(zip(K,lo+v*(hi-lo))); x=make(n,p); s,_=score(n,x); pop.append((s,v)); pop.sort(key=lambda z:-z[0]); pop=pop[:26]; it+=1
    s,v=pop[0]; p=dict(zip(K,(lo+v*(hi-lo)).round(4).tolist())); x=make(n,p); _,q=score(n,x); print(n,it,'tries · best %.2f'%s,' '.join(f'{k}:{v:.2f}' for k,v in sorted(q.items(),key=lambda z:-z[1])[:5]),json.dumps(p),flush=True); return p
if __name__=='__main__':
    R=json.load(open('evolved.json')) if __import__('os').path.exists('evolved.json') else {}
    for n in sys.argv[1:]: R[n]=evolve(n); json.dump(R,open('evolved.json','w'),indent=0)
