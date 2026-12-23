// The heart of the game: one renderer, one clock, one camera, fingers, and a scene at a time.
import * as THREE from 'three'; import { LIGHT } from './toy.js';
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const EASE = { lin: t => t, out: t => 1 - (1 - t) ** 3, in: t => t * t * t, io: t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, back: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, bounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; }, elastic: t => t === 0 || t === 1 ? t : 2 ** (-10 * t) * Math.sin((t * 10 - .75) * 2.0944) + 1 };
export const E = { t: 0, dt: 0, scene: null, W: 1, H: 1, asp: 1, tall: false, dpr: 1, paused: false, manual: false, shadows: true, frame: 0 };
let R, cam, light, ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), tv = new THREE.Vector3();
export const camera = () => cam, sun = () => light, renderer = () => R;
export function initEngine(canvas, o = {}) {
  R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.keep, stencil: false }); R.shadowMap.enabled = o.shadows !== false; R.shadowMap.type = THREE.PCFSoftShadowMap; R.autoClear = true; R.setClearColor('#bfe6ff'); E.shadows = o.shadows !== false; E.maxDpr = o.dpr || Math.min(2, window.devicePixelRatio || 1); E.dpr = E.maxDpr;
  cam = new THREE.PerspectiveCamera(30, 1, .3, 160); light = new THREE.DirectionalLight('#fff', 1); light.castShadow = true; light.shadow.mapSize.set(o.sm || 1536, o.sm || 1536); light.shadow.bias = -.0016; light.shadow.normalBias = .03; light.shadow.radius = 3; Object.assign(light.shadow.camera, { near: .5, far: 50 });
  resize(); window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 250)); if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); E.lost = true; }); canvas.addEventListener('webglcontextrestored', () => { E.lost = false; location.reload(); });
  bindFingers(canvas);
}
export function resize() { const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight); if (w === E.W && h === E.H && E.sized === E.dpr) return; E.W = w; E.H = h; E.asp = w / h; E.tall = E.asp < .95; E.sized = E.dpr; R.setPixelRatio(E.dpr); R.setSize(w, h, true); if (E.scene) { E.scene.frame(); snapCam(); if (E.scene.placed) E.scene.placed(); } }
// ---------- camera: every scene says what must be visible; the camera finds the distance for any screen
const C = { at: V3(0, 1, 0), dir: V3(0, .2, 1).normalize(), d: 10, fov: 30, cAt: V3(0, 1, 0), cDir: V3(0, .2, 1), cD: 10, shake: 0, k: 4 };
export function look(o) { // {at:[x,y,z], w, h, dir:[…], fov, k, shiftY}
  const f = o.fov || 30, th = Math.tan(f * Math.PI / 360), d = Math.max(o.h / 2 / th, o.w / 2 / (th * E.asp)); C.at.set(...o.at); C.dir.set(...(o.dir || [0, .18, 1])).normalize(); C.d = d; C.fov = f; C.k = o.k || 4; if (o.snap) snapCam();
}
export const snapCam = () => { C.cAt.copy(C.at); C.cDir.copy(C.dir); C.cD = C.d; placeCam(0); };
export const shake = a => { C.shake = Math.max(C.shake, a); };
export const camState = C;
function placeCam(dt) { const k = 1 - Math.exp(-C.k * dt); C.cAt.lerp(C.at, k); C.cDir.lerp(C.dir, k).normalize(); C.cD += (C.d - C.cD) * k; cam.fov = C.fov; cam.aspect = E.asp; cam.position.copy(C.cAt).addScaledVector(C.cDir, C.cD); if (C.shake > .001) { cam.position.x += Math.sin(E.t * 47) * C.shake * .12; cam.position.y += Math.cos(E.t * 53) * C.shake * .12; C.shake *= Math.exp(-dt * 6); } cam.lookAt(C.cAt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
export function lightAt(p, size = 9, from = [4.5, 9, 7]) { light.position.set(p[0] + from[0], p[1] + from[1], p[2] + from[2]); light.target.position.set(...p); const c = light.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.updateProjectionMatrix(); }
// ---------- helpers between screen and world
export const project = (p, out = {}) => { tv.copy(p).project(cam); out.x = (tv.x * .5 + .5) * E.W; out.y = (-tv.y * .5 + .5) * E.H; out.z = tv.z; return out; };
export const pxPerUnit = p => E.H / (2 * Math.tan(cam.fov * Math.PI / 360) * tv.copy(p).sub(cam.position).dot(cam.getWorldDirection(new THREE.Vector3())));
export const rayAt = (x, y) => { v2.set(x / E.W * 2 - 1, -(y / E.H) * 2 + 1); ray.setFromCamera(v2, cam); return ray; };
const pl = new THREE.Plane(); export const onPlane = (x, y, z0, n = V3(0, 0, 1), out = V3()) => { pl.set(n, -z0); return rayAt(x, y).ray.intersectPlane(pl, out) || out; };
// ---------- scenes
export class Scene {
  constructor() { this.s = new THREE.Scene(); this.s.add(light, light.target); this.tw = []; this.tm = []; this.things = []; this.alive = true; this.t = 0; this.idle = 0; }
  add(...o) { for (const q of o) this.s.add(q.g || q); return o[0]; }
  tick(o) { this.things.push(o); return o; } // anything with update(dt)
  untick(o) { this.things = this.things.filter(q => q !== o); }
  after(d, f) { const q = { d, f }; this.tm.push(q); return q; }
  cancel(q) { this.tm = this.tm.filter(x => x !== q); this.tw = this.tw.filter(x => x !== q); }
  tween(d, f, e = 'io') { return new Promise(res => { this.tw.push({ t: 0, d: Math.max(d, .001), f, e: EASE[e] || e, res }); }); }
  wait(d) { return new Promise(res => this.after(d, res)); } // never resolves after the scene is left
  frame() {} start() {} update() {} down() {} move() {} up() {} hint() {} again() {}
  step(dt) { this.t += dt; this.idle += dt; const m = this.tm; this.tm = []; for (const q of m) { q.d -= dt; if (q.d <= 0) q.f(); else this.tm.push(q); } const w = this.tw; this.tw = []; for (const q of w) { q.t += dt; const p = Math.min(1, q.t / q.d); q.f(q.e(p), p); if (p < 1) this.tw.push(q); else q.res(); } for (const q of this.things.slice()) q.update(dt); this.update(dt); }
  dispose() { this.alive = false; this.tw = []; this.tm = []; this.s.traverse(o => { if (o.isMesh) { if (o.userData.own && o.geometry) o.geometry.dispose(); const m = o.material; if (m) { if (m.map) m.map.dispose(); const u = m.uniforms && m.uniforms.map; if (u && u.value && u.value.dispose) u.value.dispose(); } if (o.isInstancedMesh) o.dispose(); } }); } // the shader programs stay: the next place opens without a hitch
}
export const renderNow = () => { if (!E.lost && E.scene) R.render(E.scene.s, cam); };
export function setScene(s) { const old = E.scene; E.scene = s; s.s.add(light, light.target); s.frame(); snapCam(); if (s.placed) s.placed(); if (old && !old.keep) old.dispose(); fingers.clear(); }
// ---------- fingers: many at once, never lost, never a browser gesture. A pen is a finger that also tells how hard it is pressed (pr),
// whether its other end is on the glass (er) and when the button on its side is pressed (E.onSide). Some browsers (Edge 159) take the other end for the tip: then PEN.inv, told by the helper, knows better.
export const fingers = new Map(), PEN = { at: -1e4, held: 0, inv: 0 }; const now = () => performance.now(), pen = e => e.pointerType === 'pen';
let docked = false; export function bindFingers(el, o = {}) {
  const P = e => ({ x: e.clientX, y: e.clientY, id: e.pointerId, t: E.t, el, pen: pen(e), touch: e.pointerType === 'touch', pr: pen(e) ? clamp(e.pressure || .5, 0, 1) : .5, er: pen(e) && (e.button === 5 || (e.buttons & 32) > 0 || PEN.inv > 0) });
  const block = e => { if (e.cancelable) e.preventDefault(); }, S = f => { const s = E.scene; if (s) { s.idle = 0; f(s); } }, hover = e => { E.hover = { x: e.clientX, y: e.clientY, t: now(), pen: pen(e), touch: e.pointerType === 'touch', el, er: PEN.inv }; }, side = p => { p.side = 1; if (E.onSide) E.onSide(p); };
  el.addEventListener('pointerdown', e => { block(e); if (E.onFirst) { const f = E.onFirst; f(e); } if (pen(e)) { PEN.at = now(); for (const [k, q] of fingers) if (q.touch && q.moved < 30 && E.t - q.t < .8) { fingers.delete(k); S(s => s.lost ? s.lost(q) : s.up(q)); } } else if (e.pointerType === 'touch' && now() - PEN.at < 600) return; // the hand that rests on the glass is not a finger
    try { el.setPointerCapture(e.pointerId); } catch (x) {} const p = P(e); p.x0 = p.lx = p.x; p.y0 = p.ly = p.y; p.dx = p.dy = 0; p.moved = 0; if (E.block || fingers.size > 4) return; fingers.set(e.pointerId, p); E.hover = null; if (p.pen && (e.button === 2 || (e.buttons & 2))) { side(p); p.wait = 1; S(() => {}); return; } S(s => s.down(p)); });
  const move = e => { block(e); if (pen(e)) PEN.at = now(); const p = fingers.get(e.pointerId); if (!p) return hover(e); if (p.pen && e.button === 2 && !p.side) side(p); const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : []; const L = evs.length ? evs : [e]; for (const q of L) { p.lx = p.x; p.ly = p.y; p.x = q.clientX; p.y = q.clientY; if (p.pen && q.pressure) p.pr = q.pressure; p.moved = Math.max(p.moved, Math.hypot(p.x - p.x0, p.y - p.y0)); p.dx = p.x - p.lx; p.dy = p.y - p.ly; if (p.wait) { if (p.moved < 12) continue; p.wait = 0; const { x, y } = p; p.x = p.x0; p.y = p.y0; S(s => s.down(p)); p.lx = p.x; p.ly = p.y; p.x = x; p.y = y; p.dx = x - p.lx; p.dy = y - p.ly; } S(s => s.move(p)); } }; // the side button alone draws nothing; a stroke with it held does
  const end = e => { if (pen(e)) PEN.at = now(); const p = fingers.get(e.pointerId); if (!p) return; fingers.delete(e.pointerId); p.tap = p.moved < 24 + Math.min(E.W, E.H) * .012 && E.t - p.t < .7; p.gone = e.type === 'pointercancel'; if (!p.wait) S(s => s.up(p)); if (E.onLift) E.onLift(e); };
  el.addEventListener(o.raw && 'onpointerrawupdate' in window ? 'pointerrawupdate' : 'pointermove', move); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('pointerleave', e => { if (!fingers.has(e.pointerId)) E.hover = null; });
  for (const n of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'contextmenu', 'dblclick', 'selectstart', 'dragstart']) el.addEventListener(n, block, { passive: false }); if (docked) return; docked = true;
  for (const n of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'contextmenu', 'dblclick', 'selectstart', 'dragstart']) document.addEventListener(n, e => { if (e.target === document.body) block(e); }, { passive: false });
  document.addEventListener('contextmenu', () => { if (now() - PEN.at < 700 && E.onSide) E.onSide(null); }, true); // some pens send their button this way
}
// the closest thing to the finger, with a generous reach for small hands. list: [{p: Vector3 | ()=>Vector3, r: radius in world units}]
const pj = {}; export function nearest(x, y, list, slack = 1.25, minPx = 46) { let best = null, bd = 1e9; for (const q of list) { if (q.off) continue; const p = typeof q.p === 'function' ? q.p() : q.p; if (!p) continue; project(p, pj); if (pj.z > 1) continue; const r = Math.max(minPx, q.r * pxPerUnit(p)) * slack, d = Math.hypot(pj.x - x, pj.y - y) / r; if (d < 1 && d < bd) { bd = d; best = q; } } return best; }
// ---------- the clock
let last = 0, slow = 0, cap = 0, avg = 1 / 60, trial = null; export const loops = [];
export function tick(dt, draw = true) { E.dt = dt; E.t += dt; E.frame++; LIGHT.uT.value = E.t; if (E.scene) E.scene.step(dt); for (const f of loops) f(dt); placeCam(dt); if (draw && !E.lost && !(E.scene.rest && E.scene.rest())) R.render(E.scene.s, cam); }
const setDpr = d => { E.dpr = d; resize(); };
// keep it smooth: fewer pixels on a slow device, never fewer frames. When fewer pixels change nothing, it is the browser that holds the pace (a laptop saving its battery), and the picture stays sharp.
function pace(raw) {
  if (raw > .2) return; avg += (raw - avg) * .06; if (cap && avg < cap * .7) cap = 0;
  if (trial) { trial.t += raw; if (trial.t > .3) { trial.s += raw; trial.n++; } if (trial.t > 1.4) { const q = trial; trial = null; slow = 0; if (q.s / q.n > q.was * .82) { cap = q.was; setDpr(q.dpr); } else setDpr(Math.max(1, Math.min(q.dpr - .25, 1.5))); } return; }
  if (raw > (cap ? cap * 1.45 : .0235)) slow += raw; else slow = Math.max(0, slow - raw * 2);
  if (slow > 1.6 && E.dpr > 1) { slow = 0; if (E.dpr > 1.3) { trial = { t: 0, s: 0, n: 0, was: avg, dpr: E.dpr }; setDpr(1.2); } else setDpr(1); } else if (slow > 3 && E.dpr <= 1 && light.shadow.mapSize.x > 800) { light.shadow.mapSize.set(768, 768); if (light.shadow.map) { light.shadow.map.dispose(); light.shadow.map = null; } slow = 0; }
}
export function run() { const f = t => { requestAnimationFrame(f); if (E.manual || E.paused) { last = t; return; } const raw = (t - last) / 1000; last = t; if (raw <= 0) return; tick(Math.min(raw, .05)); pace(raw); }; requestAnimationFrame(t => { last = t; f(t); }); }
