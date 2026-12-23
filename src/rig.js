// A figure: baked body on shared bones, springy ears/tail/hair, a living face, and movements written as small functions.
import * as THREE from 'three';
import { geo, patches, info, has } from './models.js';
import { toy, skinDepth, eyeMat, mouthMat, NB } from './toy.js';
const V = THREE.Vector3, tmpM = new THREE.Matrix4(), tmpE = new THREE.Euler(), tmpQ = new THREE.Quaternion(), one = new V(1, 1, 1), t0 = new V(), t1 = new V(), t2 = new V();
const ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), cl = (v, a, b) => v < a ? a : v > b ? b : v, S = Math.sin, C = Math.cos, PI = Math.PI;
const SPRING = { earL: 1, earR: 1, tail1: 1, tail2: 1, tail3: 1 };
export class Rig {
  constructor(name, o = {}) {
    this.name = name; this.o = o; this.g = new THREE.Group(); this.in = new THREE.Group(); this.g.add(this.in); const h = info(name); this.bn = h.bones.map(b => b[0]); this.ix = {}; h.bones.forEach((b, i) => this.ix[b[0]] = i);
    this.pv = h.bones.map(b => new V(...b[1])); this.up = h.bones.map(b => b[2] ? h.bones.findIndex(q => q[0] === b[2]) : -1); this.M = h.bones.map(() => new THREE.Matrix4()); while (this.M.length < NB) this.M.push(new THREE.Matrix4());
    this.uB = { value: this.M }; this.rot = h.bones.map(() => new V()); this.tgt = h.bones.map(() => new V()); this.off = new V(); this.toff = new V(); this.sc = h.bones.map(() => 1); this.sp = h.bones.map(() => ({ x: 0, z: 0, vx: 0, vz: 0 }));
    this.meshes = {}; this.wear(name, 'body', o); this.t = Math.random() * 9; this.base = 'idle'; this.acts = []; this.mood = 'calm'; this.talk = 0; this.look = null; this.yaw = 0; this.blinkT = 1 + Math.random() * 3; this.blink = 0; this.eo = 1; this.ea = 0; this.lx = 0; this.ly = 0; this.mo = 0; this.ms = 1; this.mr = 0; this.hy = 0; this.hp = 0; this.ph = 0; this.spd = 0; this.pp = null; this.pv1 = new V(); this.sq = 0; this.sqv = 0; this.jy = 0; this.jv = 0; this.air = 0; this.sway = o.sway === undefined ? 1 : o.sway;
    const f = patches(name), hd = new THREE.Group(); hd.matrixAutoUpdate = false; this.head = hd; this.in.add(hd); this.eyes = [];
    const sz = q => { const b = q.boundingBox || (q.computeBoundingBox(), q.boundingBox); return [b.max.x - b.min.x, b.max.y - b.min.y]; };
    for (const [n, q] of Object.entries(f)) { if (n === 'brow') continue; const a = sz(q); let m; if (n[0] === 'e') { m = new THREE.Mesh(q, eyeMat([a[0], a[1]], n === 'eyeL' ? 1 : -1, o.eye || {})); this.eyes.push(m.material.uniforms.uE.value); } else { m = new THREE.Mesh(q, mouthMat([a[0], a[1]], o.mouth || {})); this.mu = m.material.uniforms.uM.value; } m.renderOrder = 2; hd.add(m); }
  }
  wear(model, slot, o = {}) { // put something on: same bones, so it moves with the body
    if (this.meshes[slot]) { if (this.meshes[slot].userData.att) this.drop(this.meshes[slot]); this.in.remove(this.meshes[slot]); this.meshes[slot].material.dispose(); delete this.meshes[slot]; } if (!model) return null;
    const m = new THREE.Mesh(geo(model), toy(Object.assign({ skin: this }, o))); m.castShadow = o.cast !== false; m.receiveShadow = true; m.customDepthMaterial = this.dm = this.dm || skinDepth(this); m.frustumCulled = false; this.in.add(m); return this.meshes[slot] = m;
  }
  attach(model, slot, bone, o = {}) { const old = this.meshes[slot]; if (old) { this.drop(old); old.material.dispose(); delete this.meshes[slot]; } if (!model) return null; const m = new THREE.Mesh(geo(model), toy(Object.assign({ tm: !!info(model).sk }, o))); m.castShadow = true; m.receiveShadow = true; this.hold(m, bone); this.meshes[slot] = m; m.userData.att = 1; return m; }
  hold(obj, bone) { obj.matrixAutoUpdate = false; obj.userData.bone = this.ix[bone]; obj.updateMatrix(); obj.userData.rest = obj.matrix.clone(); (this.held = this.held || []).push(obj); this.in.add(obj); return obj; }
  drop(obj) { this.held = (this.held || []).filter(q => q !== obj); this.in.remove(obj); }
  play(n, d = 1, o) { const a = { n, d, t: 0, o: o || {} }; this.acts = this.acts.filter(q => q.n !== n); this.acts.push(a); return a; }
  stop(n) { this.acts = n ? this.acts.filter(q => q.n !== n) : []; }
  hop(v = 3.2) { if (this.jy <= .001) { this.jv = v; this.air = 1; this.sqv -= 2; } }
  squash(v = -4) { this.sqv += v; }
  bonePos(n, out = new V()) { const i = this.ix[n]; return out.copy(this.pv[i]).applyMatrix4(this.M[i]).applyMatrix4(this.in.matrixWorld); }
  add(n, x, y, z, w = 1) { const i = this.ix[n]; if (i === undefined) return; const r = this.tgt[i]; r.x += x * w; r.y += y * w; r.z += z * w; }
  update(dt) {
    dt = Math.min(dt, .05); this.t += dt; const t = this.t; for (const r of this.tgt) r.set(0, 0, 0); this.toff.set(0, 0, 0); let mood = this.mood, talk = this.talk, eyeO = 1, chew = 0, oo = 0, smile = 1;
    (MOVES[this.base] || MOVES.idle)(this, t, 1, dt);
    this.acts = this.acts.filter(a => { a.t += dt; const p = a.t / a.d; if (p >= 1) return false; const w = Math.min(1, a.t / .16, (a.d - a.t) / .2); if (MOVES[a.n]) MOVES[a.n](this, a.t, w, dt, p, a.o); if (a.o.mood) mood = a.o.mood; return true; });
    // jump, land, squash
    if (this.air) { this.jv -= 13 * dt; this.jy += this.jv * dt; if (this.jy <= 0) { this.jy = 0; this.air = 0; this.sqv += this.jv * .9; this.jv = 0; } }
    this.sqv += (-this.sq * 190 - this.sqv * 15) * dt; this.sq += this.sqv * dt; const q = cl(this.sq + (this.air ? cl(Math.abs(this.jv) * .02, 0, .12) : 0), -.35, .35); this.in.scale.set(1 - q * .5, 1 + q, 1 - q * .5); this.in.position.y = this.jy;
    // looking at something: eyes first, then the head
    let ly = 0, lp = 0; if (this.look) { this.g.updateWorldMatrix(true, false); t0.copy(this.look.isVector3 ? this.look : this.look.getWorldPosition(t1)); this.g.worldToLocal(t0); t0.y -= this.pv[this.ix.head].y + .4; ly = Math.atan2(t0.x, Math.max(.3, t0.z)); lp = -Math.atan2(t0.y, Math.hypot(t0.x, t0.z)); ly = cl(ly, -1, 1); lp = cl(lp, -.6, .6); }
    this.hy = ease(this.hy, ly * .62, 6, dt); this.hp = ease(this.hp, lp * .6, 6, dt); this.lx = ease(this.lx, cl((ly - this.hy) * 1.6 + ly * .5, -1, 1), 16, dt); this.ly = ease(this.ly, cl(-lp * 1.6, -1, 1), 16, dt); this.add('head', this.hp, this.hy, 0);
    // bones
    const k = this.stiff || 13; for (let i = 0; i < this.bn.length; i++) { const r = this.rot[i], g = this.tgt[i]; r.x = ease(r.x, g.x, k, dt); r.y = ease(r.y, g.y, k, dt); r.z = ease(r.z, g.z, k, dt); }
    this.off.x = ease(this.off.x, this.toff.x, k, dt); this.off.y = ease(this.off.y, this.toff.y, k, dt); this.off.z = ease(this.off.z, this.toff.z, k, dt);
    for (let i = 0; i < this.bn.length; i++) { const r = this.rot[i], s = this.sp[i], u = this.up[i], p = this.pv[i], M = this.M[i]; tmpE.set(r.x + s.x, r.y, r.z + s.z, 'YXZ'); tmpQ.setFromEuler(tmpE); const sc = this.sc[i] * (this.bn[i][0] === 'a' ? 1 + cl((Math.abs(r.z) - .8) / 1.1, 0, 1) * .5 : 1); t0.set(sc, sc, sc); if (i === 1) t0.set(1 + S(t * 2.3) * .008, 1 + S(t * 2.3) * .014, 1 + S(t * 2.3) * .02); t1.copy(p); if (u < 0) t1.add(this.off); tmpM.compose(t1, tmpQ, t0); M.copy(tmpM); tmpM.makeTranslation(-p.x, -p.y, -p.z); M.multiply(tmpM); if (u >= 0) M.premultiply(this.M[u]); }
    // springs: ears, tail, hair lag behind the head
    const hi = this.ix.head; t2.copy(this.pv[hi]); t2.y += .5; t2.applyMatrix4(this.M[hi]); t2.multiply(this.in.scale); t2.y += this.jy; t2.applyQuaternion(this.g.quaternion).add(this.g.position); if (this.vel) t2.addScaledVector(this.vel, this.t); if (!this.pp || this.pp.x !== this.pp.x) this.pp = t2.clone(); t1.copy(t2).sub(this.pp).divideScalar(Math.max(dt, .004)); t0.copy(t1).sub(this.pv1).divideScalar(Math.max(dt, .004)); this.pv1.copy(t1); this.pp.copy(t2); t0.applyQuaternion(tmpQ.copy(this.g.quaternion).invert()); t0.x = cl(t0.x, -60, 60); t0.y = cl(t0.y, -60, 60); t0.z = cl(t0.z, -60, 60);
    for (const n in SPRING) { const i = this.ix[n]; if (i === undefined) continue; const s = this.sp[i], d = this.pv[i].x >= 0 ? 1 : -1, g = (n[0] === 'e' ? .55 : .8) * this.sway; s.vx += (-s.x * 120 - s.vx * 9 - t0.z * g * (n[0] === 'e' ? 1 : -1) + (n[0] === 'e' ? 0 : -t0.y * g * .3)) * dt; s.vz += (-s.z * 120 - s.vz * 9 + t0.x * g * (n[0] === 'e' ? 1 : -1) - t0.y * g * .35 * d * (n[0] === 'e' ? 1 : -1)) * dt; if (s.vx !== s.vx || s.vz !== s.vz) s.vx = s.vz = s.x = s.z = 0; s.x = cl(s.x + s.vx * dt, -.6, .6); s.z = cl(s.z + s.vz * dt, -.6, .6); }
    this.head.matrix.copy(this.M[hi]); this.head.matrixWorldNeedsUpdate = true; if (this.held) for (const o of this.held) { o.matrix.multiplyMatrices(this.M[o.userData.bone], o.userData.rest); o.matrixWorldNeedsUpdate = true; }
    // face
    this.blinkT -= dt; if (this.blinkT < 0) { this.blinkT = 1.6 + Math.random() * 3.6; if (Math.random() < .2) this.blinkT = .25; this.blink = 1; } if (this.blink > 0) { this.blink -= dt * 6.5; eyeO = Math.abs(this.blink * 2 - 1); }
    let arc = -.4, wide = 0; if (mood === 'happy') { smile = 1.15; } else if (mood === 'laugh') { eyeO = 0; arc = 1; smile = 1.25; talk = Math.max(talk, .45 + .25 * S(t * 17)); } else if (mood === 'joy') { eyeO = 0; arc = 1; smile = 1.2; } else if (mood === 'wow') { wide = 1; oo = 1; talk = Math.max(talk, .5); eyeO = Math.max(eyeO, 1); } else if (mood === 'sleep') { eyeO = 0; arc = -.8; smile = .5; } else if (mood === 'sleepy') { eyeO *= .45; smile = .5; } else if (mood === 'chew') { chew = 1; smile = .8; talk = .16 + .16 * S(t * 15); } else if (mood === 'open') { talk = 1; smile = .9; } else if (mood === 'no') { smile = -.25; } else if (mood === 'effort') { eyeO = 0; arc = -.5; smile = .6; }
    this.eo = ease(this.eo, eyeO * (wide ? 1.14 : 1), 28, dt); this.ea = ease(this.ea, arc, 20, dt); for (const e of this.eyes) e.set(this.eo, this.ea, this.lx, this.ly);
    if (this.mu) { this.mo = ease(this.mo, cl(talk, 0, 1), 26, dt); this.ms = ease(this.ms, smile, 10, dt); this.mr = ease(this.mr, oo, 14, dt); this.mu.set(this.mo < .03 ? 0 : this.mo, this.ms, (this.o.mouth && this.o.mouth.w) || 1, this.mr); }
  }
}
// ---------- movements. every one adds bone turns (x: nod, y: turn, z: lean), weighted by w
export const MOVES = {
  idle(r, t, w) { const s = S(t * 1.15), b = S(t * 2.3); r.add('hip', 0, 0, s * .025, w); r.add('chest', b * .012, s * .03, -s * .03, w); r.add('head', b * .015, S(t * .7) * .06, S(t * .9) * .04, w); r.add('armL', S(t * 1.3) * .05, 0, .10 + b * .03, w); r.add('armR', -S(t * 1.3) * .05, 0, -.10 - b * .03, w); if (r.o.tail !== 0) { r.add('tail1', 0, 0, S(t * 1.7) * .12, w); r.add('tail2', 0, 0, S(t * 1.7 - .7) * .16, w); r.add('tail3', 0, 0, S(t * 1.7 - 1.4) * .2, w); } },
  walk(r, t, w, dt) { r.ph += dt * (r.rate || 8.5); const p = r.ph, a = (r.amp || .62) * w, s = S(p); r.add('legL', s * a, 0, 0); r.add('legR', -s * a, 0, 0); r.add('armL', -s * a * .9, 0, .16); r.add('armR', s * a * .9, 0, -.16); r.toff.y += Math.abs(C(p)) * .055 * w; r.add('hip', .05, s * .1, C(p) * .05, w); r.add('chest', .02, -s * .16, -C(p) * .05, w); r.add('head', -.03, s * .06, C(p) * .04, w); if (r.o.tail !== 0) { r.add('tail1', 0, 0, S(p) * .16, w); r.add('tail2', 0, 0, S(p - .8) * .2, w); } },
  run(r, t, w, dt) { r.ph += dt * (r.rate || 14); const p = r.ph, s = S(p); r.add('legL', s * 1.05, 0, 0, w); r.add('legR', -s * 1.05, 0, 0, w); r.add('armL', -s * 1.1 - .3, 0, .35, w); r.add('armR', s * 1.1 - .3, 0, -.35, w); r.toff.y += (Math.abs(C(p)) * .13) * w; r.add('hip', .2, s * .14, 0, w); r.add('chest', .05, -s * .22, 0, w); r.add('head', -.2, s * .08, 0, w); },
  sit(r, t, w) { MOVES.idle(r, t, .7 * w); r.toff.y -= .2 * w; r.add('legL', -1.42, .18, .12, w); r.add('legR', -1.42, -.18, -.12, w); r.add('hip', -.06, 0, 0, w); },
  sleep(r, t, w) { r.add('head', .1, .12, .1 + S(t * 1.1) * .012, w); r.add('chest', S(t * 1.1) * .02, 0, 0, w); r.add('armL', -.3, 0, -.25, w); r.add('armR', -.3, 0, .25, w); },
  sway(r, t, w) { const s = S(t * 4.6); r.add('hip', 0, 0, s * .12, w); r.add('chest', 0, s * .1, s * .05, w); r.add('head', 0, 0, -s * .14, w); r.add('armL', 0, 0, .5 + s * .3, w); r.add('armR', 0, 0, -.5 + s * .3, w); r.toff.y += Math.abs(C(t * 4.6)) * .03 * w; },
  dance(r, t, w) { const b = t * 7.4, s = S(b), c2 = S(b / 2), k = Math.floor(b / (PI * 4)) % 3; r.toff.y += Math.abs(s) * .1 * w; r.add('hip', 0, c2 * .3, s * .1, w); r.add('head', 0, 0, -s * .12, w); r.add('legL', Math.max(0, s) * -.5, 0, .05, w); r.add('legR', Math.max(0, -s) * -.5, 0, -.05, w); if (k === 0) { r.add('armL', -.6, 0, 1.8 + s * .3, w); r.add('armR', -.6, 0, -1.8 + s * .3, w); } else if (k === 1) { r.add('armL', -1.3 + s * .7, 0, .1, w); r.add('armR', -1.3 - s * .7, 0, -.1, w); } else { r.add('armL', 0, 0, 1.1 + s * .7, w); r.add('armR', 0, 0, -1.1 + s * .7, w); } },
  wave(r, t, w) { r.add('armR', -.75, 0, -1.72 - S(t * 13) * .3, w); r.add('head', 0, 0, .12, w); r.add('chest', 0, 0, .07, w); },
  waveL(r, t, w) { r.add('armL', -.75, 0, 1.72 + S(t * 13) * .3, w); r.add('head', 0, 0, -.12, w); },
  cheer(r, t, w) { r.add('armL', -.5, 0, 1.9 + S(t * 16) * .22, w); r.add('armR', -.5, 0, -1.9 + S(t * 16) * .22, w); r.add('head', -.16, 0, 0, w); r.add('chest', -.06, 0, 0, w); if (r.jy === 0 && !r.air && S(t * 9) > .2) r.hop(2.6); },
  clap(r, t, w) { const s = Math.abs(S(t * 11)); r.add('armL', -1.35, -.1, -.25 - .42 * s, w); r.add('armR', -1.35, .1, .25 + .42 * s, w); r.toff.y += s * .03 * w; r.add('head', 0, 0, S(t * 5.5) * .1, w); },
  giggle(r, t, w) { const s = S(t * 24); r.toff.y += Math.abs(s) * .022 * w; r.add('chest', .09, 0, s * .03, w); r.add('head', .06, 0, S(t * 8) * .12, w); r.add('armL', -1.0, 0, -.5, w); r.add('armR', -1.0, 0, .5, w); },
  point(r, t, w, dt, p, o) { const a = o.a || 0, L = a > 0; r.add(L ? 'armL' : 'armR', o.up ? -.4 : -.2, 0, (L ? 1 : -1) * (o.up ? 1.9 : 1.05) + S(t * 9) * .08, w); r.add('head', 0, a * .3, 0, w); r.add('chest', 0, a * .15, 0, w); },
  reach(r, t, w, dt, p, o) { r.add('armL', -1.75, 0, -.1, w); r.add('armR', -1.75, 0, .1, w); r.add('head', -.12, 0, 0, w); },
  eat(r, t, w) { r.add('armL', -1.9, .3, -.55, w); r.add('armR', -1.9, -.3, .55, w); r.add('head', .05 + S(t * 15) * .03, 0, 0, w); },
  no(r, t, w) { r.add('head', 0, S(t * 11) * .4, 0, w); r.add('armL', -.9, 0, -.2 + S(t * 11) * .25, w); },
  yes(r, t, w) { r.add('head', .18 + S(t * 11) * .2, 0, 0, w); },
  wow(r, t, w) { r.add('armL', -1.5, .2, -.45, w); r.add('armR', -1.5, -.2, .45, w); r.add('head', -.14, 0, 0, w); r.add('chest', -.08, 0, 0, w); },
  shake(r, t, w) { r.add('hip', 0, S(t * 30) * .3, 0, w); r.add('head', 0, 0, S(t * 30 + 1) * .3, w); r.add('armL', 0, 0, .7, w); r.add('armR', 0, 0, -.7, w); },
  stretch(r, t, w) { r.add('armL', 0, 0, 2.6, w); r.add('armR', 0, 0, -2.6, w); r.add('head', -.3, 0, S(t * 2) * .1, w); r.add('chest', -.14, 0, 0, w); },
  shy(r, t, w) { r.add('armL', -1.7, .2, -.5, w); r.add('armR', -1.7, -.2, .5, w); r.add('head', .12, 0, .16 + S(t * 4) * .05, w); r.add('hip', 0, S(t * 4) * .2, 0, w); },
  scrub(r, t, w) { r.add('head', 0, 0, S(t * 9) * .08, w); r.add('chest', 0, S(t * 9) * .06, 0, w); r.add('armL', -.2, 0, .5, w); r.add('armR', -.2, 0, -.5, w); },
};

// a thing with a face (sun, moon, cloud, duckling…): blinks, smiles, can talk
export class Faced {
  constructor(name, o = {}) {
    this.g = new THREE.Group(); this.in = new THREE.Group(); this.g.add(this.in); this.body = new THREE.Mesh(geo(name), toy(Object.assign({ tm: !!info(name).sk }, o))); this.body.castShadow = o.cast !== false; this.body.receiveShadow = o.cast !== false; this.in.add(this.body); this.eyes = []; this.mu = null; this.t = Math.random() * 9; this.bl = 1 + Math.random() * 3; this.b = 0; this.mood = o.mood || 'calm'; this.talk = 0; this.mo = 0; this.eo = 1; this.ea = 0; this.lk = { x: 0, y: 0 }; this.lx = 0; this.ly = 0;
    for (const [n, q] of Object.entries(patches(name))) { q.computeBoundingBox(); const b = q.boundingBox, a = [b.max.x - b.min.x, b.max.y - b.min.y]; const m = new THREE.Mesh(q, n[0] === 'e' ? eyeMat(a, n === 'eyeL' ? 1 : -1, o.eye || {}) : mouthMat(a, o.mouth || {})); m.renderOrder = 2; this.in.add(m); if (n[0] === 'e') this.eyes.push(m.material.uniforms.uE.value); else this.mu = m.material.uniforms.uM.value; }
  }
  update(dt) { this.t += dt; this.bl -= dt; let e = 1, arc = -.4, tk = this.talk, oo = 0; if (this.bl < 0) { this.bl = 1.8 + Math.random() * 3.5; this.b = 1; } if (this.b > 0) { this.b -= dt * 6.5; e = Math.abs(this.b * 2 - 1); } if (this.mood === 'laugh') { e = 0; arc = 1; tk = Math.max(tk, .5 + .2 * S(this.t * 16)); } else if (this.mood === 'joy') { e = 0; arc = 1; } else if (this.mood === 'sleep') { e = 0; arc = -.8; } else if (this.mood === 'wow') { oo = 1; tk = .5; e = 1.1; }
    this.eo = ease(this.eo, e, 28, dt); this.ea = ease(this.ea, arc, 20, dt); this.lx = ease(this.lx, this.lk.x, 9, dt); this.ly = ease(this.ly, this.lk.y, 9, dt); for (const q of this.eyes) q.set(this.eo, this.ea, this.lx, this.ly); if (this.mu) { this.mo = ease(this.mo, tk, 24, dt); this.mu.set(this.mo < .03 ? 0 : this.mo, 1.1, 1, oo); } }
}
