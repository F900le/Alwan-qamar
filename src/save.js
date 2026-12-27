// What is kept between visits, on this device only. Pictures and painted toys go to IndexedDB, the rest to localStorage.
// A save is the most precious thing in the game, so it is repaired field by field, copied into IndexedDB as it
// changes, and can be taken out as one file and put back (the grown-ups' corner). Nothing ever leaves the device.
const K = 'qamar2', BK = '__backup';
const fresh = () => ({ v: 1, met: 0, spun: 0, at: 0, friends: [], look: { hair: 'hair_long', hairC: '#6A4026', dress: 'dress_bell', dressC: '#FF86B8', pat: 0, acc: [] }, plays: {}, music: 1, voice: 1, bed: 0, used: 0, day: '', letters: [], gifts: 0, size: 1, book: { at: 0, inside: 1, col: 'red', mix: '', done: {} } });
export const SAVE = fresh();
const obj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const num = (x, d, lo, hi) => typeof x === 'number' && isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d;
const str = (x, d) => typeof x === 'string' && x.length <= 200 ? x : d;
const col = (x, d) => typeof x === 'string' && /^#[0-9a-fA-F]{6}$/.test(x) ? x : d;
const strs = (x, n) => Array.isArray(x) ? x.filter(s => typeof s === 'string' && s.length <= 200).slice(0, n) : [];
// one friend as it is kept: what it is, when it came, and where its paint or drawing lives (p, a blob key)
function friend(f) {
  if (!obj(f) || typeof f.k !== 'string' || !f.k) return null;
  const o = { id: str(f.id, ''), k: f.k.slice(0, 40), t: num(f.t, 0, 0, 9e15) };
  if (typeof f.p === 'string' && f.p) o.p = f.p.slice(0, 80);
  if (col(f.c, '')) o.c = f.c;
  if (typeof f.s === 'number' && isFinite(f.s) && f.s > 0) o.s = Math.min(3, f.s);
  return o;
}
// a save from anywhere (storage, the copy in IndexedDB, a backup file) becomes a save the game can trust:
// every field is checked on its own, so one torn field never takes the rest down with it. null: not a save at all
export function cleanSave(s) {
  if (!obj(s) || s.v !== 1) return null;
  const o = fresh(), d = fresh();
  o.met = s.met ? 1 : 0; o.spun = s.spun ? 1 : 0; o.at = Math.round(num(s.at, 0, 0, 99));
  o.friends = (Array.isArray(s.friends) ? s.friends : []).map(friend).filter(Boolean).slice(-60);
  if (obj(s.look)) { const l = s.look; o.look = { hair: str(l.hair, d.look.hair), hairC: col(l.hairC, d.look.hairC), dress: str(l.dress, d.look.dress), dressC: col(l.dressC, d.look.dressC), pat: Math.round(num(l.pat, 0, 0, 99)), acc: strs(l.acc, 12) }; }
  if (obj(s.plays)) for (const k in s.plays) if (k.length <= 40 && typeof s.plays[k] === 'number' && isFinite(s.plays[k])) o.plays[k] = Math.max(0, Math.round(s.plays[k]));
  o.music = s.music === undefined ? 1 : s.music ? 1 : 0; o.voice = s.voice === undefined ? 1 : s.voice ? 1 : 0;
  o.bed = num(s.bed, 0, 0, 24 * 60); o.used = num(s.used, 0, 0, 1e7); o.day = str(s.day, ''); o.slept = s.slept ? 1 : 0;
  o.letters = strs(s.letters, 99); o.gifts = Math.round(num(s.gifts, 0, 0, 1e6)); o.size = Math.round(num(s.size, 1, 0, 2));
  if (obj(s.book)) { const b = s.book, done = {}; if (obj(b.done)) for (const k in b.done) if (k.length <= 80 && typeof b.done[k] === 'string') done[k] = b.done[k].slice(0, 80);
    o.book = { at: Math.round(num(b.at, 0, 0, 999)), inside: b.inside === undefined ? 1 : b.inside ? 1 : 0, col: str(b.col, 'red'), mix: col(b.mix, ''), done }; }
  o.lastAn = strs(s.lastAn, 12); o.lastPaint = strs(s.lastPaint, 12); o.lastSh = strs(s.lastSh, 12);
  return o;
}
function adopt(s) { const c = cleanSave(s); if (!c) return false; for (const k in SAVE) delete SAVE[k]; Object.assign(SAVE, c); return true; }
let tm = 0, lastBk = 0;
export function save(now) {
  clearTimeout(tm);
  const f = () => { try { localStorage.setItem(K, JSON.stringify(SAVE)); } catch (e) {}
    // a second copy beside the pictures, at most once a minute: if localStorage is ever torn or wiped, this is the way back
    if (Date.now() - lastBk > 60000) { lastBk = Date.now(); putBlob(BK, { at: lastBk, save: JSON.parse(JSON.stringify(SAVE)) }); } };
  if (now) f(); else tm = setTimeout(f, 150);
}
export function loadSave() {
  let ok = false;
  try { ok = adopt(JSON.parse(localStorage.getItem(K) || 'null')); } catch (e) {}
  if (ok) save(); // keep the IndexedDB copy fresh from the first visit on
  else getBlob(BK).then(b => { // localStorage lost or torn: bring the copy back and start again on it, once
    if (b && adopt(b.save)) { try { localStorage.setItem(K, JSON.stringify(SAVE)); } catch (e) {}
      let once = false; try { once = sessionStorage.getItem(K + 'r'); sessionStorage.setItem(K + 'r', '1'); } catch (e) {}
      if (!once) location.reload(); }
  }).catch(() => {});
  return SAVE;
}
export const played = id => { if (!obj(SAVE.plays)) SAVE.plays = {}; SAVE.plays[id] = (SAVE.plays[id] || 0) + 1; save(); return SAVE.plays[id]; };
let dbp = null; const db = () => dbp = dbp || new Promise((res, rej) => { try { const r = indexedDB.open(K, 1); r.onupgradeneeded = () => { r.result.createObjectStore('blobs'); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } });
const tx = (m, f) => db().then(d => new Promise((res, rej) => { const t = d.transaction('blobs', m), q = f(t.objectStore('blobs')); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error); }));
export const putBlob = (k, v) => tx('readwrite', s => s.put(v, k)).catch(() => {}); export const getBlob = k => tx('readonly', s => s.get(k)).catch(() => null); export const delBlob = k => tx('readwrite', s => s.delete(k)).catch(() => {}); export const allBlobs = () => tx('readonly', s => s.getAllKeys()).catch(() => []);
// --- the backup file: the save and every picture and painted toy, in one JSON the grown-ups can keep anywhere ---
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
async function packBlob(v) { // what the store holds: a Blob (drawings, book pages) or raw bytes (paint on a toy)
  if (typeof Blob !== 'undefined' && v instanceof Blob) return { t: 'blob', mime: v.type || 'application/octet-stream', data: b64(new Uint8Array(await v.arrayBuffer())) };
  if (v instanceof Uint8Array) return { t: 'bytes', data: b64(v) };
  if (v instanceof ArrayBuffer) return { t: 'bytes', data: b64(new Uint8Array(v)) };
  return { t: 'json', value: v === undefined ? null : v };
}
function unpackBlob(e) { // throws on anything that is not exactly what packBlob wrote, before anything is touched
  if (!obj(e)) throw new Error('bad blob');
  if (e.t === 'blob' && typeof e.data === 'string') return new Blob([unb64(e.data)], { type: str(e.mime, 'application/octet-stream') });
  if (e.t === 'bytes' && typeof e.data === 'string') return unb64(e.data);
  if (e.t === 'json' && 'value' in e) return e.value;
  throw new Error('bad blob');
}
export async function exportBackup() {
  save(true);
  const keys = (await allBlobs()).filter(k => k !== BK), blobs = {};
  for (const k of keys) { const v = await getBlob(k); if (v !== null && v !== undefined) blobs[k] = await packBlob(v); }
  const file = { app: 'alwan-qamar', kind: 'backup', version: 1, at: new Date().toISOString(), save: cleanSave(SAVE), blobs };
  return new Blob([JSON.stringify(file)], { type: 'application/json' });
}
// strict on purpose: the whole file is checked and decoded first, and only then does it replace what is here,
// in one IndexedDB transaction, so a bad file or a failed write leaves her world exactly as it was
export async function importBackup(text) {
  let f; try { f = JSON.parse(text); } catch (e) { throw new Error('not json'); }
  if (!obj(f) || f.app !== 'alwan-qamar' || f.kind !== 'backup' || f.version !== 1 || !obj(f.blobs)) throw new Error('not a backup');
  const clean = cleanSave(f.save); if (!clean) throw new Error('bad save');
  const entries = Object.keys(f.blobs).map(k => { if (k === BK || k.length > 120) throw new Error('bad key'); return [k, unpackBlob(f.blobs[k])]; });
  await tx('readwrite', s => { s.clear(); for (const [k, v] of entries) s.put(v, k); s.put({ at: Date.now(), save: clean }, BK); });
  adopt(clean); lastBk = Date.now();
  try { localStorage.setItem(K, JSON.stringify(SAVE)); } catch (e) {}
  return { friends: SAVE.friends.length, pictures: entries.length };
}
// start again means start again: wait until the pictures are really gone before the page comes back
export function wipeSave() {
  clearTimeout(tm);
  try { localStorage.removeItem(K); } catch (e) {}
  return new Promise(res => {
    const done = () => res(true);
    const go = () => { let r; try { r = indexedDB.deleteDatabase(K); } catch (e) { return done(); }
      r.onsuccess = done; r.onerror = done; r.onblocked = () => setTimeout(done, 4000); }; // another tab may hold it; do not wait for ever
    if (dbp) dbp.then(d => { try { d.close(); } catch (e) {} dbp = null; go(); }).catch(() => { dbp = null; go(); });
    else go();
  });
}
// her drawings from the first version: read only, never written, never created if they are not there
export function oldWorks(max = 12) { return new Promise(res => { let made = false; try { const r = indexedDB.open('kidcolor'); r.onupgradeneeded = () => { made = true; r.transaction.abort(); }; r.onerror = e => { if (e && e.preventDefault) e.preventDefault(); res([]); }; r.onsuccess = () => { const d = r.result; if (made || !d.objectStoreNames.contains('works')) { d.close(); return res([]); } const out = [], q = d.transaction('works', 'readonly').objectStore('works').openCursor(null, 'prev'); q.onsuccess = () => { const c = q.result; if (c && out.length < max) { const w = c.value; if (w && (w.thumb || w.blob)) out.push({ id: w.id, t: w.t, blob: w.blob || w.thumb, thumb: w.thumb || w.blob }); c.continue(); } else { d.close(); res(out); } }; q.onerror = () => { d.close(); res(out); }; }; } catch (e) { res([]); } }); }
