// Soft-toy modelling: a model is a list of rounded shapes that melt into each other. This file turns the list into a
// mesh once, at build time: surface nets, exact normals, baked shade (AO), colours, two bones per vertex, simplified.
import { MeshoptSimplifier as MS } from 'meshoptimizer';
await MS.ready;
const D2R = Math.PI / 180;
export const hex = c => typeof c === 'string' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255) : c;
const rotM = r => { // Euler XYZ in degrees → rows of the inverse rotation
  const [x, y, z] = r.map(a => a * D2R), cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z);
  const m = [cy * cz, -cy * sz, sy, sx * sy * cz + cx * sz, -sx * sy * sz + cx * cz, -sx * cy, -cx * sy * cz + sx * sz, cx * sy * sz + sx * cz, cx * cy];
  return [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
};
// ---- shapes. common options: c colour, b bone, k melt radius, cut (carve), paint (colour only), s paint softness, mx mirror
const P = (t, o, x) => Object.assign({ t }, x, o || {});
export const ball = (p, r, o) => P('ball', o, { p, r });
export const ell = (p, r, o) => P('ell', o, { p, r });
export const cap = (a, b, r1, r2, o) => P('cap', o, { a, b2: b, r1, r2 });
export const box = (p, sz, rd, o) => P('box', o, { p, sz, rd });
export const cyl = (p, r, h, rd, o) => P('cyl', o, { p, r, h, rd });
export const cone = (p, h, r1, r2, rd, o) => P('cone', o, { p, h, r1, r2, rd }); // r1 at the bottom, r2 at the top, h half height
export const tor = (p, R, r, o) => P('tor', o, { p, R, r });
export const ext = (p, fn, h, rd, o) => P('ext', o, { p, fn, h, rd }); // fn: 2D distance as JS source in x,y
export const tube = (pts, r, o) => { const n = pts.length, R = typeof r === 'function' ? r : () => r; return pts.slice(1).map((q, i) => cap(pts[i], q, R(i / (n - 1)), R((i + 1) / (n - 1)), Object.assign({ k: 0.02 }, o, Array.isArray(o && o.bs) ? { b: o.bs[Math.min(o.bs.length - 1, Math.floor(i / (n - 1) * o.bs.length))] } : {}))); };
export const STAR = (r, inner = 0.5) => `star(x,y,${r},${r * inner})`;
export const HEART = r => `heart(x/${r},y/${r})*${r}`;
const LIB = `
function star(x,y,r,rf){let an=Math.PI/5,a=Math.atan2(x,y);a=((a%(2*an))+2*an)%(2*an);a=Math.abs(a-an);const l=Math.hypot(x,y);let px=l*Math.cos(a),py=l*Math.sin(a);
 // outer tip at angle an, inner corner at 0
 const ax=rf,ay=0,bx=r*Math.cos(an),by=r*Math.sin(an);const ex=bx-ax,ey=by-ay,wx=px-ax,wy=py-ay;const t=Math.min(1,Math.max(0,(wx*ex+wy*ey)/(ex*ex+ey*ey)));const dx=wx-ex*t,dy=wy-ey*t;const s=ex*wy-ey*wx;return Math.hypot(dx,dy)*(s>0?-1:1)}
function heart(x,y){x=Math.abs(x);y=y*.95+.55;if(x+y>1){const a=x-.25,b=y-.75;return Math.hypot(a,b)-.3535534}const a=x,b=y-1,m=.5*Math.max(x+y,0),c=x-m,d=y-m;return Math.sqrt(Math.min(a*a+b*b,c*c+d*d))*Math.sign(x-y)}
function smin(a,b,k){if(k<=0)return a<b?a:b;const h=Math.max(k-Math.abs(a-b),0)/k;return (a<b?a:b)-h*h*k*.25}
function rcone(px,py,pz,ax,ay,az,bx,by,bz,r1,r2){const dx=bx-ax,dy=by-ay,dz=bz-az,l2=dx*dx+dy*dy+dz*dz,rr=r1-r2,a2=l2-rr*rr,il2=1/l2,qx=px-ax,qy=py-ay,qz=pz-az,y=qx*dx+qy*dy+qz*dz,z=y-l2;
 const ux=qx*l2-dx*y,uy=qy*l2-dy*y,uz=qz*l2-dz*y,x2=ux*ux+uy*uy+uz*uz,y2=y*y*l2,z2=z*z*l2,k=Math.sign(rr)*rr*rr*x2;
 if(Math.sign(z)*a2*z2>k)return Math.sqrt(x2+z2)*il2-r2;if(Math.sign(y)*a2*y2<k)return Math.sqrt(x2+y2)*il2-r1;return (Math.sqrt(x2*a2*il2)+y*rr)*il2-r1}
function ccone(q0,q1,h,r1,r2){const k1x=r2,k1y=h,k2x=r2-r1,k2y=2*h,cax=q0-Math.min(q0,q1<0?r1:r2),cay=Math.abs(q1)-h,t=Math.min(1,Math.max(0,((k1x-q0)*k2x+(k1y-q1)*k2y)/(k2x*k2x+k2y*k2y))),cbx=q0-k1x+k2x*t,cby=q1-k1y+k2y*t,s=(cbx<0&&cay<0)?-1:1;return s*Math.sqrt(Math.min(cax*cax+cay*cay,cbx*cbx+cby*cby))}
`;
const f = n => { const s = (+n).toFixed(6); return s[0] === '-' ? '(' + s + ')' : s; };
function code(s) {
  let L = '', X, Y, Z; const p = s.p;
  if (s.t !== 'cap') {
    L += `let X=x-${f(p[0])},Y=y-${f(p[1])},Z=z-${f(p[2])};`;
    if (s.rot) { const m = rotM(s.rot); L += `{const a=X*${f(m[0])}+Y*${f(m[1])}+Z*${f(m[2])},b=X*${f(m[3])}+Y*${f(m[4])}+Z*${f(m[5])},c=X*${f(m[6])}+Y*${f(m[7])}+Z*${f(m[8])};X=a;Y=b;Z=c}`; }
  }
  if (s.t === 'ball') return L + `d=Math.sqrt(X*X+Y*Y+Z*Z)-${f(s.r)};`;
  if (s.t === 'ell') { const [a, b, c] = s.r; return L + `{const u=X/${f(a)},v=Y/${f(b)},w=Z/${f(c)},k0=Math.sqrt(u*u+v*v+w*w)+1e-9,u1=u/${f(a)},v1=v/${f(b)},w1=w/${f(c)};d=k0<.02?-${f(Math.min(a, b, c))}:k0*(k0-1)/Math.sqrt(u1*u1+v1*v1+w1*w1)}`; }
  if (s.t === 'cap') return `d=rcone(x,y,z,${[...s.a, ...s.b2, s.r1, s.r2].map(f).join(',')});`;
  if (s.t === 'box') { const r = s.rd, [a, b, c] = s.sz; return L + `{const a=Math.abs(X)-${f(a - r)},b=Math.abs(Y)-${f(b - r)},c=Math.abs(Z)-${f(c - r)},m=Math.max(a,b,c),A=a>0?a:0,B=b>0?b:0,C=c>0?c:0;d=Math.sqrt(A*A+B*B+C*C)+(m<0?m:0)-${f(r)}}`; }
  if (s.t === 'cyl') { const r = s.rd; return L + `{const a=Math.sqrt(X*X+Z*Z)-${f(s.r - r)},b=Math.abs(Y)-${f(s.h - r)},m=Math.max(a,b),A=a>0?a:0,B=b>0?b:0;d=Math.sqrt(A*A+B*B)+(m<0?m:0)-${f(r)}}`; }
  if (s.t === 'cone') { const r = s.rd; return L + `d=ccone(Math.sqrt(X*X+Z*Z),Y,${f(s.h - r)},${f(Math.max(.001, s.r1 - r))},${f(Math.max(.001, s.r2 - r))})-${f(r)};`; }
  if (s.t === 'tor') return L + `{const q=Math.sqrt(X*X+Z*Z)-${f(s.R)};d=Math.sqrt(q*q+Y*Y)-${f(s.r)}}`;
  if (s.t === 'ext') return L + `{const e=((x,y)=>${s.fn})(X,Y)+${f(s.rd)},b=Math.abs(Z)-${f(s.h - s.rd)},m=Math.max(e,b),A=e>0?e:0,B=b>0?b:0;d=Math.sqrt(A*A+B*B)+(m<0?m:0)-${f(s.rd)}}`;
  throw new Error('shape ' + s.t);
}
const mir = (s) => { const q = Object.assign({}, s); delete q.mx; const n = v => [-v[0], v[1], v[2]]; if (q.p) q.p = n(q.p); if (q.a) { q.a = n(q.a); q.b2 = n(q.b2); } if (q.rot) q.rot = [q.rot[0], -q.rot[1], -q.rot[2]]; if (q.b && /L$/.test(q.b)) q.b = q.b.replace(/L$/, 'R'); return q; };
export const flat = l => l.flat(9).filter(Boolean).flatMap(s => s.mx ? [Object.assign({}, s, { mx: 0 }), mir(s)] : [s]);
function bounds(l) { const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; const add = (p, r) => { for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i] - r); hi[i] = Math.max(hi[i], p[i] + r); } };
  for (const s of l) { if (s.cut || s.paint) continue; if (s.t === 'cap') { add(s.a, s.r1); add(s.b2, s.r2); } else if (s.t === 'ball') add(s.p, s.r); else if (s.t === 'ell') { const m = Math.max(...s.r); if (s.rot) add(s.p, m); else for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], s.p[i] - s.r[i]); hi[i] = Math.max(hi[i], s.p[i] + s.r[i]); } }
    else if (s.t === 'box') { if (s.rot) add(s.p, Math.hypot(...s.sz)); else for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], s.p[i] - s.sz[i]); hi[i] = Math.max(hi[i], s.p[i] + s.sz[i]); } } else if (s.t === 'tor') add(s.p, s.R + s.r); else if (s.t === 'ext') add(s.p, s.size || 1); else add(s.p, Math.hypot(Math.max(s.r || 0, s.r1 || 0, s.r2 || 0), s.h)); }
  return [lo, hi]; }
export function compile(list) {
  const geo = list.filter(s => !s.paint);
  let src = LIB + 'return function(x,y,z){let D=1e9,d;';
  for (const s of geo) src += '{' + code(s) + (s.cut ? `D=-smin(-D,d,${f(s.k || 0)})` : `D=smin(D,d,${f(s.k === undefined ? 0.05 : s.k)})`) + '}';
  const F = new Function(src + 'return D}')();
  let s2 = LIB + 'return function(x,y,z,O){let d;'; list.forEach((s, i) => { s2 += '{' + code(s) + `O[${i}]=d}`; });
  const A = new Function(s2 + '}')(); return { F, A };
}
export function bake(list, o = {}) {
  list = flat(list); const { F, A } = compile(list), h = o.h || 0.03; let [lo, hi] = bounds(list); lo = lo.map(v => v - h * 2.5); hi = hi.map(v => v + h * 2.5);
  if (o.clip) for (let i = 0; i < 3; i++) { lo[i] = Math.max(lo[i], o.clip[0][i]); hi[i] = Math.min(hi[i], o.clip[1][i]); }
  const N = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / h) + 1), [nx, ny, nz] = N, V = new Float32Array(nx * ny * nz).fill(1);
  const B = 6; // blocks far from the surface are skipped
  for (let k0 = 0; k0 < nz; k0 += B) for (let j0 = 0; j0 < ny; j0 += B) for (let i0 = 0; i0 < nx; i0 += B) {
    const c = F(lo[0] + (i0 + B / 2) * h, lo[1] + (j0 + B / 2) * h, lo[2] + (k0 + B / 2) * h); const far = Math.abs(c) > h * B * 1.9;
    for (let k = k0; k < Math.min(nz, k0 + B); k++) for (let j = j0; j < Math.min(ny, j0 + B); j++) for (let i = i0; i < Math.min(nx, i0 + B); i++) V[i + nx * (j + ny * k)] = far ? c : F(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  }
  const vid = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [];
  const at = (i, j, k) => i + nx * (j + ny * k), E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = [0, 1, 2, 3, 4, 5, 6, 7].map(q => V[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]); let m = 0; for (let q = 0; q < 8; q++) if (v[q] < 0) m |= 1 << q; if (m === 0 || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0; for (const [a, b] of E) { const ia = m >> a & 1, ib = m >> b & 1; if (ia === ib) continue; const t = v[a] / (v[a] - v[b]); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    vid[at(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + sx / n) * h, lo[1] + (j + sy / n) * h, lo[2] + (k + sz / n) * h);
  }
  const quad = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (fl) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v = V[at(i, j, k)] < 0;
    if (v !== V[at(i + 1, j, k)] < 0) quad(vid[at(i, j - 1, k - 1)], vid[at(i, j, k - 1)], vid[at(i, j, k)], vid[at(i, j - 1, k)], v);
    if (v !== V[at(i, j + 1, k)] < 0) quad(vid[at(i - 1, j, k - 1)], vid[at(i - 1, j, k)], vid[at(i, j, k)], vid[at(i, j, k - 1)], v);
    if (v !== V[at(i, j, k + 1)] < 0) quad(vid[at(i - 1, j - 1, k)], vid[at(i, j - 1, k)], vid[at(i, j, k)], vid[at(i - 1, j, k)], v);
  }
  const nv = pos.length / 3, Ps = new Float32Array(pos), Nr = new Float32Array(nv * 3), Cl = new Float32Array(nv * 4), e = h * 0.35, O = new Float64Array(list.length);
  const grad = (x, y, z) => { const a = F(x + e, y, z) - F(x - e, y, z), b = F(x, y + e, z) - F(x, y - e, z), c = F(x, y, z + e) - F(x, y, z - e), l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
  const anyT = list.some(s => s.tint), bones = o.bones || [], bi = Object.fromEntries(bones.map((b, i) => [b.n || b, i])), Sk = bones.length || anyT ? new Uint8Array(nv * 4) : null, sig = o.sig || 0.07;
  const cols = list.map(s => hex(s.c || o.c || '#ffffff'));
  for (let q = 0; q < nv; q++) {
    let x = Ps[q * 3], y = Ps[q * 3 + 1], z = Ps[q * 3 + 2], g;
    for (let t = 0; t < 3; t++) { g = grad(x, y, z); let d = F(x, y, z); d = Math.max(-h * .6, Math.min(h * .6, d)); x -= g[0] * d * .9; y -= g[1] * d * .9; z -= g[2] * d * .9; }
    g = grad(x, y, z); Ps.set([x, y, z], q * 3); Nr.set(g, q * 3);
    let oc = 0, w = 1, tw = 0; for (const s of (o.ao || [0.04, 0.09, 0.17, 0.3])) { let d = F(x + g[0] * s, y + g[1] * s, z + g[2] * s); if (o.ground !== undefined) d = Math.min(d, y + g[1] * s - o.ground); oc += w * Math.max(0, Math.min(1, (s - d) / s)); tw += w; w *= .8; }
    const ao = Math.max(0, 1 - (o.aoK || 1.05) * oc / tw);
    A(x, y, z, O); let r = 0, gg = 0, b = 0, sw = 0, mn = 1e9, tm = 0; list.forEach((s, i) => { if (!s.cut && !s.paint) mn = Math.min(mn, Math.abs(O[i])); });
    list.forEach((s, i) => { if (s.cut || s.paint) return; const t = Math.exp(-(Math.abs(O[i]) - mn) / (s.cs || o.cs || 0.008)); r += cols[i][0] * t; gg += cols[i][1] * t; b += cols[i][2] * t; sw += t; if (s.tint) tm += t; }); r /= sw; gg /= sw; b /= sw; tm /= sw;
    list.forEach((s, i) => { if (s.cut && s.c) { const t = Math.max(0, Math.min(1, .5 - (O[i] - h * .4) / (h * .8))); r += (cols[i][0] - r) * t; gg += (cols[i][1] - gg) * t; b += (cols[i][2] - b) * t; } });
    list.forEach((s, i) => { if (!s.paint) return; const so = s.s || 0.02; let t = Math.max(0, Math.min(1, .5 - O[i] / so)); t = t * t * (3 - 2 * t) * (s.a === undefined || Array.isArray(s.a) ? (s.al === undefined ? 1 : s.al) : s.a); r += (cols[i][0] - r) * t; gg += (cols[i][1] - gg) * t; b += (cols[i][2] - b) * t; tm += ((s.tint ? 1 : 0) - tm) * t; });
    list.forEach((s, i) => { if (!s.top) return; const t = Math.exp(-Math.max(0, Math.abs(O[i]) - mn) / (s.cs || 0.008)); r += (cols[i][0] - r) * t; gg += (cols[i][1] - gg) * t; b += (cols[i][2] - b) * t; tm += ((s.tint ? 1 : 0) - tm) * t; });
    Cl.set([r, gg, b, ao], q * 4);
    if (Sk && !bones.length) Sk.set([0, 0, 255, Math.round(tm * 255)], q * 4); else if (Sk) { const wb = new Map(); list.forEach((s, i) => { if (s.cut || s.paint || s.b === undefined) return; const t = Math.exp(-Math.max(0, Math.abs(O[i]) - mn) / sig); const id = bi[s.b]; if (id === undefined) throw new Error('bone ' + s.b); wb.set(id, Math.max(wb.get(id) || 0, t)); });
      const top = [...wb].sort((a, b) => b[1] - a[1]).slice(0, 2); const a0 = top[0] || [0, 1], a1 = top[1] || [a0[0], 0], W = a0[1] / (a0[1] + a1[1]); Sk.set([a0[0], a1[0], Math.round(W * 255), Math.round(tm * 255)], q * 4); }
  }
  if (o.flip) for (let q = 0; q < idx.length; q += 3) { const t = idx[q]; idx[q] = idx[q + 1]; idx[q + 1] = t; }
  let I = new Uint32Array(idx); // simplify, keeping colour edges and shading
  if (o.tris !== 0 && I.length / 3 > 60) {
    const at7 = new Float32Array(nv * 7); for (let q = 0; q < nv; q++) { at7.set([Nr[q * 3], Nr[q * 3 + 1], Nr[q * 3 + 2], Cl[q * 4], Cl[q * 4 + 1], Cl[q * 4 + 2], Cl[q * 4 + 3]], q * 7); }
    const target = Math.floor((o.tris || I.length / 3 * (o.keep || .35)) * 3 / 3) * 3; const tgt = Math.min(I.length, target * (o.tris ? 1 : 1));
    let lock = null; if (o.lock !== 0) { lock = new Uint8Array(nv); const df = (a, b) => Math.abs(Cl[a * 4] - Cl[b * 4]) + Math.abs(Cl[a * 4 + 1] - Cl[b * 4 + 1]) + Math.abs(Cl[a * 4 + 2] - Cl[b * 4 + 2]) + (Sk && !bones.length ? Math.abs(Sk[a * 4 + 3] - Sk[b * 4 + 3]) / 400 : Sk ? Math.abs(Sk[a * 4 + 3] - Sk[b * 4 + 3]) / 400 : 0); // edges between two colours stay as fine as they were
      for (let q = 0; q < I.length; q += 3) for (let w = 0; w < 3; w++) { const a = I[q + w], b = I[q + (w + 1) % 3]; if (df(a, b) > (o.lk || .16)) lock[a] = lock[b] = 1; } }
    const [R] = MS.simplifyWithAttributes(I, Ps, 3, at7, 7, [.2, .2, .2, 1.1, 1.1, 1.1, .3], lock, Math.max(3, tgt - tgt % 3), o.err || 0.012); I = R;
  }
  const used = new Int32Array(nv).fill(-1); let m = 0; for (const q of I) if (used[q] < 0) used[q] = m++;
  const M = { nv: m, pos: new Float32Array(m * 3), nrm: new Float32Array(m * 3), col: new Float32Array(m * 4), skin: Sk ? new Uint8Array(m * 4) : null, idx: I.map(q => used[q]), F };
  for (let q = 0; q < nv; q++) { const t = used[q]; if (t < 0) continue; M.pos.set(Ps.subarray(q * 3, q * 3 + 3), t * 3); M.nrm.set(Nr.subarray(q * 3, q * 3 + 3), t * 3); M.col.set(Cl.subarray(q * 4, q * 4 + 4), t * 4); if (Sk) M.skin.set(Sk.subarray(q * 4, q * 4 + 4), t * 4); }
  // grow the simplified surface back a hair along the normals is not needed: vertices sit on the true surface
  if (o.face) M.patches = Object.entries(o.face).map(([n, p]) => patch(list.some(s => s.noface) ? compile(list.filter(s => !s.noface)).F : F, n, p)); return M;
}
// a small curved sheet lying on the head, facing forward, for drawn eyes and mouths
function patch(F, name, p) {
  const { x, y, w, h: hh, nx = 10, ny = 8, z0 = 1.6, off = 0.006, tilt = 0 } = p, pos = [], uv = [], nrm = [], idx = [], e = 0.004, ca = Math.cos(tilt * D2R), sa = Math.sin(tilt * D2R);
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny, ax = (u - .5) * w, ay = (v - .5) * hh, X = x + ax * ca - ay * sa, Y = y + ax * sa + ay * ca; let z = z0, d = 1; for (let t = 0; t < 90 && d > .0004; t++) { d = F(X, Y, z); z -= d * .8; if (z < -1) break; }
    const g = [F(X + e, Y, z) - F(X - e, Y, z), F(X, Y + e, z) - F(X, Y - e, z), F(X, Y, z + e) - F(X, Y, z - e)], l = Math.hypot(...g) || 1; pos.push(X + g[0] / l * off, Y + g[1] / l * off, z + g[2] / l * off); nrm.push(g[0] / l, g[1] / l, g[2] / l); uv.push(u, v); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; idx.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); }
  return { name, pos: new Float32Array(pos), nrm: new Float32Array(nrm), uv: new Float32Array(uv), idx: new Uint32Array(idx) };
}
