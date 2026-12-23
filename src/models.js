// Reads the baked models (build/models.bin) into geometries. A geometry is shared by every copy of a model.
import * as THREE from 'three';
let H = null, B = null; const geos = {}, pats = {};
export function setModels(head, buf) { H = head; B = buf; }
export const has = n => !!H[n];
export const info = n => H[n]; export const geoms = () => geos; // for the tests: which model is this geometry?
const uz = z => (z >>> 1) ^ -(z & 1);
export function geo(n) { // undo bake.mjs pack(): byte planes of steps → vertices
  if (geos[n]) return geos[n]; const h = H[n]; if (!h) throw new Error('no model ' + n); let o = h.at; const g = new THREE.BufferGeometry(), nv = h.nv, by = new Uint8Array(B);
  const P = new Float32Array(nv * 3); for (let k = 0; k < 3; k++) { let p = 0; for (let i = 0; i < nv; i++) { p += uz(by[o + i] | by[o + nv + i] << 8); P[i * 3 + k] = p / 8191 * h.sz[k] + h.lo[k]; } o += nv * 2; }
  const pl = (T, st, k) => { let p = 0; for (let i = 0; i < nv; i++) { p = p + uz(by[o + i]) & 255; T[i * st + k] = p; } o += nv; };
  const ox = new Uint8Array(nv * 2); pl(ox, 2, 0); pl(ox, 2, 1); const N = new Int8Array(nv * 4); for (let i = 0; i < nv; i++) { let x = ox[i * 2] / 127.5 - 1, y = ox[i * 2 + 1] / 127.5 - 1, z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const a = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1), b = (1 - Math.abs(x)) * (y >= 0 ? 1 : -1); x = a; y = b; } const l = 127 / (Math.hypot(x, y, z) || 1); N[i * 4] = Math.round(x * l); N[i * 4 + 1] = Math.round(y * l); N[i * 4 + 2] = Math.round(z * l); }
  const Cl = new Uint8Array(nv * 4); for (let k = 0; k < 4; k++) pl(Cl, 4, k); for (let i = 3; i < Cl.length; i += 4) Cl[i] = Math.min(255, Cl[i] + 3);
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(N, 4), 3, 0, true)); g.setAttribute('col', new THREE.BufferAttribute(Cl, 4, true));
  if (h.sk) { const S = new Uint8Array(nv * 4); for (let k = 0; k < 4; k++) pl(S, 4, k); g.setAttribute('skin', new THREE.BufferAttribute(S, 4, false)); }
  const I = new Uint16Array(h.ni); let nx = 0, q = o; for (let i = 0; i < h.ni; i++) { let c = 0, s = 0, b; do { b = by[q++]; c |= (b & 127) << s; s += 7; } while (b & 128); I[i] = nx - c; if (c === 0) nx++; } o += h.nx; g.setIndex(new THREE.BufferAttribute(I, 1)); const cut = (T, n) => { const a = new T(B.slice(o, o + n * T.BYTES_PER_ELEMENT)); o += n * T.BYTES_PER_ELEMENT; return a; };
  if (h.pt) { pats[n] = {}; for (const q of h.pt) { const a = new THREE.BufferGeometry(); a.setAttribute('position', new THREE.BufferAttribute(cut(Float32Array, q.nv * 3), 3)); const m3 = cut(Int8Array, q.nv * 3), m4 = new Float32Array(q.nv * 3); for (let i = 0; i < m4.length; i++) m4[i] = m3[i] / 127; a.setAttribute('normal', new THREE.BufferAttribute(m4, 3)); const u = cut(Uint8Array, q.nv * 2), U = new Float32Array(q.nv * 2); for (let i = 0; i < U.length; i++) U[i] = u[i] / 255; a.setAttribute('uv', new THREE.BufferAttribute(U, 2)); a.setIndex(new THREE.BufferAttribute(cut(Uint16Array, q.ni), 1)); pats[n][q.n] = a; } }
  g.boundingBox = new THREE.Box3(new THREE.Vector3(...h.lo), new THREE.Vector3(h.lo[0] + h.sz[0], h.lo[1] + h.sz[1], h.lo[2] + h.sz[2])); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere());
  return geos[n] = g;
}
export const patches = n => { geo(n); return pats[n] || {}; };
