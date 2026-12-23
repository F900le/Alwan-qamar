# The game's music, written and played here: four loops in C major, so the bells and bars of the games always fit on top.
# Every loop is rendered as a circle (tails wrap round), with a little lead-in and lead-out so an MP3 can loop without a click.
import numpy as np, subprocess, os
SR=32000; rng=np.random.default_rng(3); OUT='../assets/music'; f=lambda m:440*2**((m-69)/12)
def T(d): return np.arange(int(d*SR))/SR
def pluck(m,d=1.6,b=.5,v=1.): # nylon string, built from its harmonics so it is exactly in tune
    t=T(d); F=f(m); y=np.zeros(len(t)); k=1
    while k<=14 and k*F<SR*.42: y+=np.sin(np.pi*k*.21)/k**1.35*np.sin(2*np.pi*F*k*np.sqrt(1+.00011*k*k)*t+.2*k)*np.exp(-t*(1.9/d+.55*k**1.25*(F/260)**.4)); k+=1
    nz=lp(rng.standard_normal(len(t)),2600)*np.exp(-t*150)*.25
    return v*(y+nz)*np.minimum(1,t/.0015)*np.minimum(1,(d-t)/.05)*.9
def mar(m,d=.7,v=1.): t=T(d); F=f(m); return v*(np.sin(2*np.pi*F*t)*np.exp(-t*6/d)+.28*np.sin(2*np.pi*F*3.98*t)*np.exp(-t*17/d)+.08*np.sin(2*np.pi*F*9.7*t)*np.exp(-t*60))*np.minimum(1,t/.002)
def glo(m,d=1.4,v=1.): t=T(d); F=f(m); return v*(.7*np.sin(2*np.pi*F*t)*np.exp(-t*4/d)+.25*np.sin(2*np.pi*F*2.76*t)*np.exp(-t*9/d)+.12*np.sin(2*np.pi*F*5.4*t)*np.exp(-t*16/d))*np.minimum(1,t/.0015)
def box(m,d=2.2,v=1.): t=T(d); F=f(m); return v*(.6*np.sin(2*np.pi*F*t)*np.exp(-t*3.4/d)+.3*np.sin(2*np.pi*F*2*t+.3)*np.exp(-t*5/d)+.12*np.sin(2*np.pi*F*4.1*t)*np.exp(-t*11/d))*np.minimum(1,t/.003)
def bas(m,d=.5,v=1.): t=T(d); F=f(m); return v*(np.sin(2*np.pi*F*t)+.35*np.sin(4*np.pi*F*t)+.12*np.sin(6*np.pi*F*t))*np.minimum(1,t/.006)*np.exp(-t*2.6/d)*np.minimum(1,(d-t)/.03)
def pad(ms,d,v=1.): t=T(d); y=0
def pad(ms,d,v=1.):
    t=T(d); y=np.zeros(len(t))
    for m in ms:
        for dt in (-.06,.05): F=f(m+dt); y+=np.sin(2*np.pi*F*t+rng.uniform(0,6))+.22*np.sin(4*np.pi*F*t)+.07*np.sin(6*np.pi*F*t)
    a=min(.9,d*.3); return v*y/len(ms)*np.minimum(1,t/a)*np.minimum(1,(d-t)/a)
def hp(x,fc): a=np.exp(-2*np.pi*fc/SR); y=np.zeros_like(x); p=0; return x-lp(x,fc)
def lp(x,fc):
    X=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/np.sqrt(1+(q/fc)**4),len(x))
def shk(v=1.): t=T(.07); return v*hp(rng.standard_normal(len(t)),5200)*np.sin(np.pi*np.minimum(1,t/.07))**1.5*.5
def kik(v=1.): t=T(.22); return v*np.sin(2*np.pi*np.cumsum(48+75*np.exp(-t*38))/SR)*np.exp(-t*15)
def clp(v=1.): t=T(.16); x=hp(lp(rng.standard_normal(len(t)),4200),900); e=sum(np.exp(-np.maximum(0,t-d)*90)*(t>=d) for d in (0,.011,.022)); return v*x*e*.34
def wood(m,v=1.): t=T(.09); F=f(m); return v*(np.sin(2*np.pi*F*t)+.5*np.sin(2*np.pi*F*2.7*t))*np.exp(-t*55)
class Loop:
    def __init__(s,bpm,beats): s.b=60/bpm; s.n=int(round(beats*s.b*SR)); s.L=np.zeros(s.n); s.R=np.zeros(s.n); s.wL=np.zeros(s.n); s.wR=np.zeros(s.n)
    def add(s,beat,x,g=1.,pan=0.,wet=.2): # a sound that rings past the end comes round to the start
        i=int(round(beat*s.b*SR))%s.n; k=np.arange(len(x)); idx=(i+k)%s.n; l,r=np.cos((pan+1)*np.pi/4)*1.2,np.sin((pan+1)*np.pi/4)*1.2
        np.add.at(s.L,idx,x*g*l); np.add.at(s.R,idx,x*g*r); np.add.at(s.wL,idx,x*g*l*wet); np.add.at(s.wR,idx,x*g*r*wet)
    def out(s,name,lvl=-19,room=1.6):
        n=int(room*SR); o=[]
        for d,w,seed in((s.L,s.wL,1),(s.R,s.wR,2)):
            r=np.random.default_rng(seed); ir=lp(r.standard_normal(n),5200)*np.exp(-np.arange(n)/SR*6.9/room); ir/=np.sqrt((ir**2).sum()); w2=np.tile(w,2)[:len(w)+n] if n<len(w) else w; N=len(w); IR=np.zeros(N); 
            for a in range(0,n,N): IR[:len(ir[a:a+N])]+=ir[a:a+N]
            o.append(d+np.fft.irfft(np.fft.rfft(w)*np.fft.rfft(IR),N)*1.0)
        y=np.stack(o,1); y/=np.sqrt((y**2).mean()); y*=10**(lvl/20); y=np.tanh(y*1.15)/1.15; p=int(.25*SR); z=np.concatenate([y[-p:],y,y[:p]]); q=subprocess.Popen(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','72k','-joint_stereo','1',f'{OUT}/{name}.mp3'],stdin=subprocess.PIPE); q.communicate(z.astype(np.float32).tobytes()); print(name,'%.2fs'%(s.n/SR),os.path.getsize(f'{OUT}/{name}.mp3')//1024,'KB'); return s.n/SR
CH={'C':[60,64,67,72],'G':[59,62,67,71],'Am':[57,60,64,69],'F':[57,60,65,69],'Em':[59,64,67,71],'Dm':[57,62,65,69],'C7':[60,64,67,71],'F7':[57,60,64,65],'G4':[60,62,67,74]}; RT={'C':48,'G':43,'Am':45,'F':41,'Em':40,'Dm':50,'C7':48,'F7':41,'G4':43}
def mel(L,bars,fn,g,pan=0,wet=.25,oct=0,step=.5,start=0):
    for b,row in enumerate(bars):
        for i,m in enumerate(row):
            if m: L.add(start+b*len(row)*step+i*step,fn(m+oct),g*(1.12 if i==0 else .92+rng.uniform(-.05,.05)),pan,wet)
_=0; D={}
# ---- the planet: a walk in the sun
W=Loop(104,64); P=['C','G','Am','F','C','G','F','G','C','Em','F','C','F','C','G','C']
for b,c in enumerate(P):
    for bt,v,up in [(0,1,0),(1,.62,0),(1.5,.5,1),(2.5,.55,1),(3,.72,0),(3.5,.5,1)]:
        ns=CH[c][::-1] if up else CH[c]
        for j,m in enumerate(ns): W.add(b*4+bt+j*.022,pluck(m+12 if m<60 else m,1.0,.5),.16*v,-.28,.12)
    W.add(b*4,bas(RT[c],.55),.42,0,.03); W.add(b*4+2,bas(RT[c]+(7 if b%2 else 0),.45),.32,0,.03); W.add(b*4+3.5,bas(RT[c]+(12 if b%4==3 else 7),.2),.2,0,.03)
    for i in range(8): W.add(b*4+i*.5+(.02 if i%2 else 0),shk(),.10 if i%2 else .055,.35,.05)
    W.add(b*4,kik(),.32,0,.02); W.add(b*4+2,wood(79),.09,.4,.25); W.add(b*4+3.5,wood(84),.06,.45,.25)
M=[[76,_,79,_,81,79,76,_],[74,_,76,_,74,_,71,_],[72,_,76,_,81,_,79,76],[81,_,79,_,76,74,72,_],[76,_,79,_,81,79,76,_],[74,_,76,79,_,74,_,_],[72,_,74,_,76,_,69,72],[74,_,_,76,74,_,_,_],[79,_,_,76,79,_,84,_],[83,_,81,79,_,76,_,_],[81,_,_,79,81,_,84,_],[79,_,76,_,_,_,_,_],[81,_,79,_,77,_,76,_],[79,_,76,_,72,_,_,_],[74,76,_,74,_,71,_,74],[72,_,_,_,_,_,67,_]]
mel(W,M,lambda m:mar(m,.8),.36,.1,.3); mel(W,M[8:12],lambda m:glo(m,1.2),.09,.4,.5,12,start=32)
for b in (3,7,11,15): W.add(b*4+3,glo(91,1.5),.08,-.4,.6); W.add(b*4+3.25,glo(96,1.5),.06,.4,.6)
D['world']=W.out('world',-20)
# ---- games: quicker, with claps
Y=Loop(120,64); P=['C','C','F','F','G','G','C','C','Am','Am','F','F','G','G','C','G']
for b,c in enumerate(P):
    for i,(d) in enumerate([0,7,12,7]): Y.add(b*4+i,bas(RT[c]+d,.3),.38 if i%2==0 else .27,0,.03)
    for i in range(4):
        for j,m in enumerate(CH[c][1:]): Y.add(b*4+i+.5+j*.012,pluck(m+(12 if m<62 else 0),.5,.4),.15,-.3,.1)
    for i in (0,2): Y.add(b*4+i,kik(),.4,0,.02)
    for i in (1,3): Y.add(b*4+i,clp(),.3,.15,.18)
    for i in range(8): Y.add(b*4+i*.5,shk(),.085 if i%2 else .05,.4,.05)
M=[[72,_,76,79,_,76,79,_],[84,_,79,_,76,_,_,_],[77,_,81,84,_,81,84,_],[81,_,77,_,72,_,_,_],[74,_,79,83,_,79,83,_],[86,_,83,_,79,_,_,_],[84,83,81,79,_,76,79,_],[76,_,_,79,76,_,72,_],[76,_,76,_,81,_,76,_],[79,_,76,_,72,_,_,_],[77,_,77,_,81,_,77,_],[84,_,81,_,77,_,_,_],[79,_,81,83,_,86,_,83],[79,_,83,_,86,_,_,_],[84,_,79,76,_,79,84,_],[79,_,_,_,_,_,_,_]]
mel(Y,M,lambda m:mar(m,.55),.36,.08,.22); mel(Y,M[8:],lambda m:glo(m,.9),.085,.35,.4,12,start=32); mel(Y,[[_,_,_,_,_,_,m-12,_] for m in [79,76,81,77,83,79,84,76,81,72,81,77,83,79,84,83]],lambda m:mar(m,.4),.16,-.4,.3)
D['play']=Y.out('play',-20)
# ---- painting, letters, the pond: slow and open
K=Loop(80,64); P=['C7','Am','F7','G','C7','Em','F7','G4','Am','Em','F7','C7','Dm','G4','C7','G4']
for b,c in enumerate(P):
    K.add(b*4,pad([m for m in CH[c]],4*K.b+.9),.11,0,.5); K.add(b*4,bas(RT[c],1.6),.26,0,.05); K.add(b*4+2.5,bas(RT[c]+7,.8),.14,0,.05)
    for i,k in enumerate([0,1,2,3,2,1,2,1]): K.add(b*4+i*.5,pluck(CH[c][k]+12,1.9,.55),.15*(1.15 if i==0 else .85),-.25+.07*i,.35)
M=[[_,_,79,_,_,76,_,_],[_,_,76,_,_,72,_,74],[76,_,_,_,72,_,_,_],[_,_,74,_,_,71,_,_],[_,_,79,_,_,84,_,_],[83,_,_,79,_,_,_,_],[_,_,81,_,79,_,76,_],[74,_,_,_,_,_,_,_],[_,_,84,_,_,81,_,_],[83,_,_,79,_,_,_,_],[_,_,81,_,79,_,_,76],[79,_,_,_,_,_,_,_],[_,_,77,_,_,81,_,_],[79,_,_,74,_,_,_,_],[_,_,76,_,74,_,72,_],[72,_,_,_,_,_,_,_]]
mel(K,M,lambda m:box(m,2.4),.26,.2,.5); D['calm']=K.out('calm',-22,2.2)
# ---- night: a music box a long way off
Z=Loop(66,48); P=['C','F','C','G','C','F','G','C','Am','F','C','G','F','C','G','C']
for b,c in enumerate(P):
    Z.add(b*3,pad([m-12 if m>64 else m for m in CH[c]][:3],3*Z.b+1.4),.16,0,.6); Z.add(b*3,bas(RT[c],2.2),.16,0,.1)
    for i,k in enumerate([0,2,1,3,1,2]): Z.add(b*3+i*.5,box(CH[c][k]+12,2.6),.11*(1.2 if i==0 else .8),-.3+.12*i,.6)
D['sleep']=Z.out('sleep',-25,3.0)
import json; json.dump({k:round(v,4) for k,v in D.items()},open('../assets/music/loops.json','w')); print(D)
