// Bakes every model that changed → build/models.bin (packed) and build/models.json (where each one is)
import fs from 'fs'; import crypto from 'crypto'; import path from 'path'; import { bake } from './sdf.mjs'; import { MeshoptEncoder as ME } from 'meshoptimizer'; await ME.ready;
const here = path.dirname(new URL(import.meta.url).pathname), out = path.join(here, '../build'), cdir = path.join(out, 'cache'); fs.mkdirSync(cdir, { recursive: true });
const M = {}; for (const f of fs.readdirSync(here).filter(f => /^models_.*\.mjs$/.test(f)).sort()) Object.assign(M, (await import('./' + f)).M);
const ver = crypto.createHash('md5').update(fs.readFileSync(path.join(here, 'sdf.mjs'))).update('pack3').digest('hex').slice(0, 6), only = process.argv.slice(2);
const zz = d => (d << 1) ^ (d >> 31);
// small on the wire: vertices in drawing order, every number stored as its step from the one before, bytes in planes, then deflate
const pack = (m, o) => {
  const I = new Uint32Array(m.idx), [rm, nv] = ME.reorderMesh(I, true, true); if (nv > 65535) throw new Error('too many vertices');
  const inv = new Uint32Array(nv); for (let i = 0; i < m.nv; i++) if (rm[i] !== 0xffffffff) inv[rm[i]] = i;
  const h = { nv, ni: I.length }, lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; for (let i = 0; i < m.nv * 3; i++) { lo[i % 3] = Math.min(lo[i % 3], m.pos[i]); hi[i % 3] = Math.max(hi[i % 3], m.pos[i]); } h.lo = lo.map(v => +v.toFixed(5)); h.sz = hi.map((v, i) => +Math.max(1e-4, v - lo[i]).toFixed(5));
  const out = []; const plane = (n, f, two) => { const A = new Uint8Array(n), B = two ? new Uint8Array(n) : null; let p = 0; for (let i = 0; i < n; i++) { const v = f(i), z = two ? zz(v - p) & 0xffff : zz(((v - p + 128) & 255) - 128) & 255; p = v; A[i] = z & 255; if (two) B[i] = z >> 8; } out.push(A); if (two) out.push(B); };
  for (let k = 0; k < 3; k++) plane(nv, i => Math.round((m.pos[inv[i] * 3 + k] - h.lo[k]) / h.sz[k] * 8191), true);
  const oct = i => { let x = m.nrm[i * 3], y = m.nrm[i * 3 + 1], z = m.nrm[i * 3 + 2]; const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= s; y /= s; if (z < 0) { const a = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1), b = (1 - Math.abs(x)) * (y >= 0 ? 1 : -1); x = a; y = b; } return [Math.round((x * .5 + .5) * 255), Math.round((y * .5 + .5) * 255)]; };
  for (let k = 0; k < 2; k++) plane(nv, i => oct(inv[i])[k]); for (let k = 0; k < 4; k++) plane(nv, i => Math.round(Math.max(0, Math.min(1, m.col[inv[i] * 4 + k])) * (k === 3 ? 63 : 127)) * (k === 3 ? 4 : 2)); if (m.skin) { h.sk = 1; for (let k = 0; k < 4; k++) plane(nv, i => k === 2 || k === 3 ? Math.round(m.skin[inv[i] * 4 + k] / 5) * 5 : m.skin[inv[i] * 4 + k]); }
  let next = 0; const v = []; for (const i of I) { const c = next - i; if (i === next) next++; let z = c; while (z > 127) { v.push(z & 127 | 128); z >>= 7; } v.push(z); } h.nx = v.length; out.push(Uint8Array.from(v)); if (next !== nv) throw new Error('index order ' + next + ' ' + nv);
  if (m.patches) { h.pt = m.patches.map(q => ({ n: q.name, nv: q.pos.length / 3, ni: q.idx.length })); for (const q of m.patches) out.push(new Uint8Array(new Float32Array(q.pos).buffer), new Uint8Array(new Int8Array(q.nrm.length).map((_, i) => Math.round(q.nrm[i] * 127)).buffer), new Uint8Array(q.uv.length).map((_, i) => Math.round(q.uv[i] * 255)), new Uint8Array(new Uint16Array(q.idx).buffer)); }
  if (o.bones) h.bones = o.bones.map(b => [b.n, b.p, b.up || '']); return { h, buf: Buffer.concat(out.map(b => Buffer.from(b.buffer, b.byteOffset, b.byteLength))) };
};
const head = {}, all = []; let off = 0, tv = 0, tt = 0;
for (const [n, d] of Object.entries(M)) {
  const k = crypto.createHash('md5').update(ver + JSON.stringify([d.list, d.o])).digest('hex').slice(0, 12), fb = `${cdir}/${n}-${k}`; let r;
  if (fs.existsSync(fb + '.json') && !only.includes(n)) r = { h: JSON.parse(fs.readFileSync(fb + '.json')), buf: fs.readFileSync(fb + '.bin') };
  else { const t = Date.now(), m = bake(d.list, d.o); r = pack(m, d.o); fs.readdirSync(cdir).filter(f => f.startsWith(n + '-')).forEach(f => fs.unlinkSync(`${cdir}/${f}`)); fs.writeFileSync(fb + '.json', JSON.stringify(r.h)); fs.writeFileSync(fb + '.bin', r.buf); console.log(n.padEnd(16), 'verts', m.nv, 'tris', m.idx.length / 3, (r.buf.length / 1024).toFixed(0) + 'KB', Date.now() - t + 'ms'); }
  r.h.at = off; head[n] = r.h; all.push(r.buf); off += r.buf.length; tv += r.h.nv; tt += r.h.ni / 3;
}
fs.writeFileSync(out + '/models.bin', Buffer.concat(all)); fs.writeFileSync(out + '/models.json', JSON.stringify(head)); console.log('models', Object.keys(head).length, 'verts', tv, 'tris', tt, (off / 1048576).toFixed(2) + 'MB');
