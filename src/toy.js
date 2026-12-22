// The one look of the whole game: soft vinyl toys under a warm lamp. Everything solid uses toy().
import * as THREE from 'three';
export const NB = 12; // bones per figure
export const LIGHT = { // shared by every material; the world changes them with the time of day
  uSky: { value: new THREE.Color('#dfeaff') }, uGnd: { value: new THREE.Color('#ffd9c9') }, uKey: { value: new THREE.Color('#fff1d6') }, uRim: { value: new THREE.Color('#ffffff') },
  uAmb: { value: 0.62 }, uKeyI: { value: 0.62 }, uT: { value: 0 }, uFogC: { value: new THREE.Color('#cfe9ff') }, uFog: { value: new THREE.Vector2(30, 70) } };
const lin = `vec3 toLin(vec3 c){return c*(c*(c*.305306011+.682171111)+.012522878);} vec3 toS(vec3 c){c=max(c,0.);return max(1.055*pow(c,vec3(.416666667))-.055,0.);}`;
const VS = `
#include <common>
#include <shadowmap_pars_vertex>
attribute vec4 col; varying vec3 vC,vR,vN,vV; varying float vAO,vTM; uniform float uT;
#ifdef USE_INSTANCING
 #ifdef USE_INSTANCING_COLOR
 varying vec3 vI;
 #endif
#endif
#ifdef SKIN
 attribute vec4 skin; uniform mat4 uB[${NB}];
#endif
#ifdef TMASK
 attribute vec4 skin;
#endif
#ifdef PAINT
 attribute vec4 pc; varying vec4 vPC;
#endif
#ifdef SWAY
 uniform vec4 uSway;
#endif
${lin}
void main(){
 vec3 P=position,N=normal; vC=toLin(col.rgb); vAO=col.a; vR=position; vTM=0.;
 #ifdef SKIN
  mat4 m=uB[int(skin.x+.5)]*(skin.z/255.)+uB[int(skin.y+.5)]*(1.-skin.z/255.); P=(m*vec4(P,1.)).xyz; N=mat3(m)*N; vTM=skin.w/255.;
 #endif
 #ifdef TMASK
  vTM=skin.w/255.;
 #endif
 #ifdef PAINT
  vPC=vec4(toLin(pc.rgb),pc.a);
 #endif
 #ifdef USE_INSTANCING
  #ifdef USE_INSTANCING_COLOR
  vI=toLin(instanceColor);
  #endif
  #ifdef SWAY
   vec3 ip=instanceMatrix[3].xyz; float ph=ip.x*1.7+ip.z*2.3+ip.y; float b=pow(max(P.y,0.),1.5)*uSway.x; P.x+=b*(sin(uT*uSway.y+ph)+uSway.z); P.z+=b*.6*cos(uT*uSway.y*.8+ph);
  #endif
  P=(instanceMatrix*vec4(P,1.)).xyz; N=mat3(instanceMatrix)*N;
 #else
  #ifdef SWAY
   float b=pow(max(P.y,0.),1.5)*uSway.x; P.x+=b*(sin(uT*uSway.y+uSway.w)+uSway.z); P.z+=b*.6*cos(uT*uSway.y*.8+uSway.w);
  #endif
 #endif
 vec3 transformedNormal=normalize(normalMatrix*N); vN=transformedNormal; vec4 worldPosition=modelMatrix*vec4(P,1.); vec4 mv=viewMatrix*worldPosition; vV=-mv.xyz; gl_Position=projectionMatrix*mv;
 #include <shadowmap_vertex>
}`;
const FS = `
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
varying vec3 vC,vR,vN,vV; varying float vAO,vTM; uniform vec3 uSky,uGnd,uKey,uRim,uFogC,uTint,uMul,uGlow; uniform float uAmb,uKeyI,uGloss,uT,uOp,uSat; uniform vec2 uFog;
#ifdef USE_COLOR
 varying vec3 vI;
#endif
#ifdef PAINT
 varying vec4 vPC;
#endif
#ifdef PATTERN
 uniform vec3 uPatC; uniform float uPatS;
 float dots(vec2 p){p.x+=.5*mod(floor(p.y),2.);vec2 q=fract(p)-.5;return smoothstep(.27,.22,length(q));}
#endif
${lin}
void main(){
 vec3 A=vC;
 vec3 tint=uTint;
 #ifdef USE_COLOR
  #ifdef TMASK
   tint*=vI;
  #else
   A*=vI;
  #endif
 #endif
 #ifdef PATTERN
  float an=atan(vR.x,vR.z); 
  #if PATTERN==1
   float k=dots(vec2(an*1.9099*uPatS,vR.y*6.*uPatS*.8));
  #elif PATTERN==2
   float k=smoothstep(.45,.5,abs(fract(vR.y*5.*uPatS)-.5)*2.);
  #elif PATTERN==3
   float k=smoothstep(.45,.5,abs(fract(an*1.9099*uPatS)-.5)*2.);
  #else
   vec2 pp=vec2(an*1.5915*uPatS,vR.y*4.6*uPatS);pp.x+=.5*mod(floor(pp.y),2.);pp=fract(pp)-.5;float a5=atan(pp.x,pp.y);float r5=.3*(.72+.28*cos(a5*5.));float k=smoothstep(r5,r5-.06,length(pp));
  #endif
  tint=mix(tint,uPatC,k);
 #endif
 A=mix(A,tint*(.55+.45*A),vTM)*uMul;
 #ifdef PAINT
  A=mix(A,vPC.rgb,vPC.a);
 #endif
 vec3 N=normalize(vN),V=normalize(vV); 
 #ifdef DOUBLE_SIDED
  if(!gl_FrontFacing)N=-N;
 #endif
 vec3 L=directionalLights[0].direction; float nl=dot(N,L);
 float w=smoothstep(-.42,.92,nl),sh=getShadowMask(); w*=mix(1.,sh,smoothstep(-.3,.25,nl));
 vec3 Nw=inverseTransformDirection(N,viewMatrix); float up=Nw.y*.5+.5;
 vec3 ao=mix(A*.55+.12,vec3(1.),clamp(vAO*1.04,0.,1.)); 
 vec3 am=mix(uGnd,uSky,up)*uAmb*ao; vec3 c=A*(am+uKey*uKeyI*w*mix(1.,vAO,.35)*1.15);
 float t=w*(1.-w)*4.; c+=A*A*vec3(1.,.55,.42)*t*.13;
 float f=1.-max(dot(N,V),0.); f=f*f*f; c+=uRim*f*(.25+.75*up)*(A*.6+.22)*.5*(.35+.65*vAO);
 vec3 R=normalize(L+V); float s=pow(max(dot(N,R),0.),mix(14.,90.,clamp(uGloss,0.,1.))); c+=uKey*s*uGloss*(.35+.65*sh)*.55*vAO;
 c+=uGlow*(A*.7+.3);
 #ifdef SHINE
  vec3 Rf=reflect(-V,N); vec3 Rw=inverseTransformDirection(Rf,viewMatrix); float win=smoothstep(.55,.62,Rw.y)*smoothstep(.02,.1,abs(Rw.x+.25))*smoothstep(.75,.6,abs(Rw.x+.25))*step(0.,Rw.z+.4); c+=win*.35*uKey; c+=f*uSky*.35;
 #endif
 float d=length(vV); c=mix(c,uFogC,smoothstep(uFog.x,uFog.y,d)); float g=dot(c,vec3(.3,.59,.11)); c=mix(vec3(g),c,uSat);
 c=c/(1.+max(max(c.r,max(c.g,c.b))-.85,0.)*.55); gl_FragColor=vec4(toS(c),uOp);
}`;
const DVS = (sk) => sh => { sh.uniforms.uB = sk.uB; sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 skin; uniform mat4 uB[${NB}];`).replace('#include <begin_vertex>', `mat4 sm=uB[int(skin.x+.5)]*(skin.z/255.)+uB[int(skin.y+.5)]*(1.-skin.z/255.); vec3 transformed=(sm*vec4(position,1.)).xyz;`); };
const W = new THREE.Color('#ffffff');
export function toy(o = {}) {
  const u = THREE.UniformsUtils.merge([THREE.UniformsLib.lights, { uTint: { value: W.clone() }, uMul: { value: W.clone() }, uGlow: { value: new THREE.Color(0) }, uGloss: { value: o.gloss === undefined ? .22 : o.gloss }, uOp: { value: o.op === undefined ? 1 : o.op }, uSat: { value: o.sat || 1.06 } }]); Object.assign(u, LIGHT);
  const d = {}; if (o.skin) { d.SKIN = 1; u.uB = o.skin.uB; } if (o.tm) d.TMASK = 1; if (o.paint) d.PAINT = 1; if (o.pattern) { d.PATTERN = o.pattern; u.uPatC = { value: new THREE.Color(o.patC || '#ffffff') }; u.uPatS = { value: o.patS || 1 }; } if (o.shine) d.SHINE = 1; if (o.sway) { d.SWAY = 1; u.uSway = { value: new THREE.Vector4(...o.sway) }; }
  const m = new THREE.ShaderMaterial({ uniforms: u, defines: d, vertexShader: VS, fragmentShader: FS, lights: true, transparent: o.op !== undefined && o.op < 1, side: o.side || THREE.FrontSide }); m.shadowSide = THREE.BackSide;
  if (o.tint) m.uniforms.uTint.value.set(o.tint); if (o.mul) m.uniforms.uMul.value.set(o.mul); if (o.glow) m.uniforms.uGlow.value.set(o.glow);
  if (o.depthWrite === false) m.depthWrite = false; return m;
}
export function skinDepth(sk) { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.onBeforeCompile = DVS(sk); m.customProgramCacheKey = () => 'skd'; return m; }
// ---------- faces: drawn by the shader, so they stay sharp and can move freely
const FV = `varying vec2 vU; varying vec3 vN; void main(){vU=uv;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FC = `varying vec2 vU; varying vec3 vN; uniform vec3 uSky,uKey; uniform float uAmb,uKeyI; uniform vec2 uAsp;
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
vec3 lit(vec3 c){return c*clamp(dot(uSky*uAmb+uKey*uKeyI,vec3(.333))*1.0,.42,1.);}`;
const EYE = FC + `
uniform vec4 uE; uniform vec4 uIr; uniform float uSide,uStyle; // open, arc(+ happy ^ / - asleep), look x,y ; iris colour + size
void main(){ vec2 p=(vU-.5)*uAsp; float AA=fwidth(p.x)*1.2; float op=uE.x; vec2 c=p-uE.zw*uAsp*vec2(.10,.08); vec2 R=vec2(.30,.40)*uAsp.y*uIr.w; R.x*=.86; 
 float ry=max(R.y*op,.001); vec2 q=c/vec2(R.x,ry); float d=(length(q)-1.)*min(R.x,ry); float a=smoothstep(AA,-AA,d)*smoothstep(.10,.2,op);
 vec3 col=mix(vec3(.13,.07,.08),uIr.rgb,smoothstep(.15,-1.05,c.y/R.y)*smoothstep(1.15,.55,length((c+vec2(0.,R.y*.28))/R))); col=mix(col,uIr.rgb*1.35+.08,smoothstep(.55,.0,length((c+vec2(0.,R.y*.62))/(R*vec2(.8,.5))))*.75);
 vec2 h=c-vec2(-.28*R.x,.42*R.y*op); float hl=smoothstep(AA,-AA,(length(h/vec2(1.,op*.9+.1))-R.x*.36)); vec2 h2=c-vec2(.36*R.x,-.36*R.y*op); hl=max(hl,smoothstep(AA,-AA,length(h2)-R.x*.16*op)*.9); 
 float hy=c.x; col=lit(col); col=mix(col,vec3(1.),hl*step(.2,op));
 // the closed eye is a soft curved line
 float cl=smoothstep(.24,.1,op); float arc=uE.y; vec2 z=p-uE.zw*uAsp*.04; float yy=arc*(.30-2.6*z.x*z.x/uAsp.y/uAsp.y)*uAsp.y*.75; float wd=.045*uAsp.y; float dl=abs(z.y-yy+arc*.06*uAsp.y)/sqrt(1.+pow(arc*3.9*z.x/uAsp.y,2.))-wd; dl=max(dl,abs(z.x)-R.x*1.12); float la=smoothstep(AA,-AA,dl)*cl; 
 float ls=0.; if(uStyle>.5){ float s=uSide; float top=mix(.55*abs(arc)*0.,R.y*op,1.-cl); vec2 b=vec2(s*R.x*.72,(1.-cl)*R.y*op*.70+cl*(arc>0.?-.03:-.07)*uAsp.y); float t=.017*uAsp.y; ls=min(seg(c,b,b+vec2(s*.12,.075-.05*cl)*uAsp.y),min(seg(c,b+vec2(s*.02,-.09)*uAsp.y,b+vec2(s*.15,-.055)*uAsp.y),seg(c,b+vec2(-s*.07,.07)*uAsp.y,b+vec2(s*.03,.17-.06*cl)*uAsp.y)))-t; ls=smoothstep(AA,-AA,ls); }
 float al=max(a,max(la,ls)); vec3 o=mix(lit(vec3(.17,.09,.09)),col,a); gl_FragColor=vec4(o,al); if(al<.01)discard; }`;
const MOUTH = FC + `
uniform vec4 uM; uniform float uCat; uniform vec3 uLine; // open 0..1, smile -1..1, width, round 'oo'
void main(){ vec2 p=(vU-vec2(.5,.62))*uAsp; float AA=fwidth(p.x)*1.2; float W=.34*uAsp.x*uM.z*mix(1.,.55,uM.w); float x=p.x/W; float th=.016*uAsp.x;
 float sm=uM.y*.42*W; float up=mix(sm*(x*x-.35), sm*.9*(.55-abs(sin(3.14159*clamp(x,-1.,1.))))*1.,uCat); up=mix(up,sm*.2*(x*x)-.0,uM.w);
 float op=uM.x*mix(.95,1.25,uM.w)*W; float sh=sqrt(max(0.,1.-x*x)); float lo=up-op*pow(sh,mix(.9,1.,uM.w)); if(uCat>.5){float x2=x/.62;lo=up-op*sqrt(max(0.,1.-x2*x2));}
 float upr=up+uM.w*op*.6*sh; float in1=max(p.y-upr,lo-p.y); in1=max(in1,(abs(x)-1.)*W); float ins=smoothstep(AA,-AA,in1)*step(.02,uM.x);
 float slope=1.; float dl=min(abs(p.y-upr),abs(p.y-lo)); if(uM.x<.02)dl=abs(p.y-up); float gr=2.*sm/W*x; dl/=sqrt(1.+gr*gr+ (uCat>.5?1.1*uM.y*uM.y:0.)); dl=max(dl,(abs(x)-1.)*W); float ln=smoothstep(AA,-AA,dl-th);
 vec2 e=vec2(clamp(p.x,-W,W),0.); 
 vec2 tg=(p-vec2(0.,lo+op*.12))/vec2(W*.62,op*.42+.0001); vec3 c=mix(vec3(.36,.07,.12),vec3(.98,.45,.5),smoothstep(1.05,.92,length(tg))); 
 if(uCat<.5){float te=smoothstep(AA,-AA,p.y-upr)*smoothstep(-AA,AA,p.y-(upr-op*.2))*step(.3,uM.x)*step(abs(x),.72)*(1.-uM.w);c=mix(c,vec3(1.),te);}
 float al=max(ins,ln); gl_FragColor=vec4(lit(mix(c,uLine,ln)),al); if(al<.01)discard; }`;
const FL = { uSky: LIGHT.uSky, uKey: LIGHT.uKey, uAmb: LIGHT.uAmb, uKeyI: LIGHT.uKeyI };
const face = (fs, u) => new THREE.ShaderMaterial({ uniforms: Object.assign({}, FL, u), vertexShader: FV, fragmentShader: fs, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, extensions: { derivatives: true } });
export const eyeMat = (asp, side, o = {}) => face(EYE, { uAsp: { value: new THREE.Vector2(...asp) }, uE: { value: new THREE.Vector4(1, 0, 0, 0) }, uIr: { value: new THREE.Vector4(...new THREE.Color(o.iris || '#7A3E1E').convertLinearToSRGB().toArray(), o.size || 1) }, uSide: { value: side }, uStyle: { value: o.lash ? 1 : 0 } });
export const mouthMat = (asp, o = {}) => face(MOUTH, { uAsp: { value: new THREE.Vector2(...asp) }, uM: { value: new THREE.Vector4(0, 1, o.w || 1, 0) }, uCat: { value: o.cat ? 1 : 0 }, uLine: { value: new THREE.Color(o.line || '#6b2f2a').convertLinearToSRGB() } });
