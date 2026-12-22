// Sound. One voice at a time, always the line that belongs to what is on the screen; effects and music underneath.
// A line is an id from voice/lines.json. say('b_red') plays exactly that recording, and nothing else can stand in for it.
import { E, clamp, pick, rnd } from './engine.js';
let ac = null, bus = {}, an = null, buf = {}, raw = { v: {}, s: {}, m: {} }, wait = {}; export const LOG = []; // LOG: what was really played, for the tests
export const A = { mute: new Set(), on: false, music: true, speaker: null, cur: null, q: [], amp: 0, TXT: {} };
export function setSounds(v, s, m, txt, mute) { raw = { v, s, m }; A.TXT = txt; A.mute = new Set(mute || []); }
export const spoken = id => !A.mute.has(id); // is there a recording of it?
const b64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
export function unlock() { // must run inside a finger event on iPad
  if (!ac) { const K = window.AudioContext || window.webkitAudioContext; if (!K) return; ac = new K(); const g = (v, to) => { const n = ac.createGain(); n.gain.value = v; n.connect(to); return n; }; const comp = ac.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 4; comp.connect(ac.destination); bus.main = g(1, comp); bus.voice = g(1.25, bus.main); bus.sfx = g(.8, bus.main); bus.mus = g(A.music ? .3 : 0, bus.main); an = ac.createAnalyser(); an.fftSize = 256; bus.voice.connect(an);
    try { const a = document.createElement('audio'); a.setAttribute('playsinline', ''); a.loop = true; a.src = silent(); a.volume = .01; const p = a.play(); if (p) p.catch(() => {}); A.el = a; } catch (e) {} // keeps the sound on when the iPad is muted
    for (const n in raw.s) load('s', n); }
  if (ac.state !== 'running') ac.resume().catch(() => {}); A.on = true;
}
const silent = () => { const n = 2205, b = new Uint8Array(44 + n), d = new DataView(b.buffer), w = (o, s) => { for (let i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i); }; w(0, 'RIFF'); d.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 22050, true); d.setUint32(28, 22050, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); w(36, 'data'); d.setUint32(40, n, true); b.fill(128, 44); let s = ''; for (const x of b) s += String.fromCharCode(x); return 'data:audio/wav;base64,' + btoa(s); };
function load(k, n) { const id = k + ':' + n; if (buf[id]) return Promise.resolve(buf[id]); if (wait[id]) return wait[id]; const r = raw[k][n]; if (!r || !ac) return Promise.resolve(null); return wait[id] = new Promise(res => { const ok = b => { buf[id] = b; delete wait[id]; res(b); }; try { const p = ac.decodeAudioData(b64(r), ok, () => { delete wait[id]; res(null); }); if (p && p.catch) p.catch(() => {}); } catch (e) { res(null); } }); }
export const prep = (...ids) => { if (ac) for (const i of ids.flat(9)) if (i) load('v', i); };
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { ac.suspend().catch(() => {}); if (A.el) A.el.pause(); } else { ac.resume().catch(() => {}); if (A.el) { const p = A.el.play(); if (p) p.catch(() => {}); } } });
// ---------- voice. pri 0 hint (only into silence) · 1 a remark · 2 a step · 3 a moment not to cut
// named(id): the answer to her finger. It is said at once, over anything but a big moment, so what she hears is what she touched.
// tell(id): what to do now. It replaces an older instruction. One that a touch cut short comes back once, if it still holds.
const secs = id => { const b = buf['v:' + id]; if (b) return b.duration; const t = A.TXT[id] || ''; return .5 + t.length * .075; };
const state = s => s ? [s.mode, s.phase, s.step2, s.k, s.round].join() : '';
export function say(ids, o = {}) {
  ids = (Array.isArray(ids) ? ids : [ids]).filter(Boolean); const pri = o.pri === undefined ? 2 : o.pri, scene = E.scene; ids = ids.filter(spoken); if (!ids.length) return Promise.resolve(true);
  for (const i of ids) if (!(i in A.TXT)) console.error('no such line: ' + i);
  return new Promise(res => {
    const J = { ids, pri, res, scene, who: o.who, tell: o.tell, st: state(scene) }, c = A.cur; let again = null;
    if (c && ((o.cut && (c.pri <= pri || (o.touch && c.scene !== scene))) || (o.tell && c.tell))) { // out of the way
      if (o.touch && c.tell && !c.again && c.scene === scene && c.left > c.len * .35) again = { ids: c.ids, pri: 2, scene, tell: 1, again: 1, st: c.st, res() {} }; A.q = A.q.filter(x => x.pri > pri || (o.touch && x.again)); stopVoice(); if (again) A.q.push(again); }
    if (A.cur) {
      if (pri === 0 || (o.touch)) return res(false); if (A.cur.pri > pri) { if (o.drop) return res(false); A.q = A.q.filter(x => x.pri > pri); A.q.push(J); return; }
      if (A.cur.pri === pri && pri >= 2) { A.q = A.q.filter(x => x.pri > pri).concat(J); return; } stopVoice(); }
    begin(J); });
}
export const named = (ids, o) => say(ids, Object.assign({ pri: 2, cut: 1, touch: 1 }, o)), tell = (ids, o) => say(ids, Object.assign({ pri: 2, tell: 1 }, o));
function begin(J) { A.cur = J; J.n = 0; J.len = 9; nextPart(J); }
function follow() { let n; while ((n = A.q.shift())) { if (n.scene !== E.scene || (n.again && n.st !== state(E.scene))) { n.res(false); continue; } return begin(n); } }
function nextPart(J) { if (A.cur !== J) return; if (J.n >= J.ids.length) { J.src = null; A.cur = null; J.res(true); follow(); return; } const id = J.ids[J.n++]; LOG.push({ t: E.t, id, k: 'v' }); if (LOG.length > 4000) LOG.shift(); J.id = id; const go = b => { if (A.cur !== J) return; if (b && ac && ac.state === 'running') { const s = ac.createBufferSource(); s.buffer = b; s.connect(bus.voice); s.start(); J.src = s; } J.len = J.left = (b ? b.duration : secs(id)) + (J.n < J.ids.length ? .05 : .08); duck(1); }; J.left = 9; if (buf['v:' + id] || !ac || !raw.v[id]) go(buf['v:' + id]); else { load('v', id).then(go); } }
export function stopVoice(all) { const J = A.cur; if (J) { if (J.src) { try { J.src.stop(); } catch (e) {} } A.cur = null; J.res(false); } if (all) { const q = A.q; A.q = []; q.forEach(x => x.res(false)); } }
let dk = 0; const duck = v => { if (!ac || v === dk) return; dk = v; const n = ac.currentTime, to = (g, x, c) => { g.cancelScheduledValues(n); g.setTargetAtTime(x, n, c); }; to(bus.mus.gain, A.music ? (v ? .13 : .3) * (A.mv || 1) : 0, .15); to(bus.sfx.gain, v ? .46 : .8, v ? .08 : .25); }; // a word is always clearer than the music and than the animal that calls with it
let td = null; export function updateAudio(dt) { const J = A.cur; if (J) { J.left -= dt; if (J.left <= 0) nextPart(J); } if (!A.cur) duck(0); let a = 0; if (A.cur && an && ac.state === 'running') { td = td || new Uint8Array(an.fftSize); an.getByteTimeDomainData(td); let s = 0; for (let i = 0; i < td.length; i += 2) { const x = (td[i] - 128) / 128; s += x * x; } a = clamp(Math.sqrt(s / td.length * 2) * 5.5, 0, 1); } else if (A.cur) a = .3 + .3 * Math.sin(E.t * 22); A.amp += (a - A.amp) * Math.min(1, dt * 24); }
export const talking = who => A.cur ? (A.cur.who || 'lulu') === who ? A.amp : 0 : 0;
export const quiet = () => !A.cur && !A.q.length;
export const setMusic = on => { A.music = on; dk = -1; duck(0); };
// ---------- effects
const lastAt = {}; export function sfx(n, o = {}) { if (Array.isArray(n)) n = pick(n); LOG.push({ t: E.t, id: n, k: 's' }); if (LOG.length > 4000) LOG.shift(); if (!ac || ac.state !== 'running') return null; const now = ac.currentTime; if (o.gap && now - (lastAt[n] || -9) < o.gap) return null; lastAt[n] = now; const b = buf['s:' + n]; const g = ac.createGain(); g.gain.value = o.v === undefined ? 1 : o.v; g.connect(bus.sfx); if (!b) { if (SYN[n]) SYN[n](g, now + (o.at || 0), o); else if (!raw.s[n]) SYN.blip(g, now, o); return null; } const s = ac.createBufferSource(); s.buffer = b; s.loop = !!o.loop; if (o.loop && SL[n]) { s.loopStart = .1; s.loopEnd = .1 + SL[n]; } s.playbackRate.value = (o.r || 1) * (o.vary ? rnd(1 - o.vary, 1 + o.vary) : 1); s.connect(g); s.start(now + (o.at || 0), o.loop && SL[n] ? .1 : 0); return { stop(f = .2) { try { g.gain.setTargetAtTime(0, ac.currentTime, f / 3); s.stop(ac.currentTime + f * 1.5); } catch (e) {} }, vol(v) { g.gain.setTargetAtTime(v, ac.currentTime, .08); }, rate(r) { s.playbackRate.setTargetAtTime(r, ac.currentTime, .05); } }; }
// tuned notes for the xylophone and the little tunes: soft mallet, real pitch
export function note(midi, v = 1, at = 0, kind = 'bell') { LOG.push({ t: E.t, id: 'note' + midi, k: 'n' }); if (!ac || ac.state !== 'running') return; const t = ac.currentTime + at, f = 440 * 2 ** ((midi - 69) / 12), g = ac.createGain(); g.connect(bus.sfx); const P = kind === 'bell' ? [[1, .5, 1.3], [2, .16, .7], [3.98, .12, .35], [9.2, .04, .08]] : kind === 'soft' ? [[1, .34, 1.8], [2, .07, 1]] : [[1, .5, .35], [3, .12, .12]]; g.gain.value = v; for (const [m, a, d] of P) { const o = ac.createOscillator(), e = ac.createGain(); o.type = 'sine'; o.frequency.value = f * m; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(a, t + (kind === 'soft' ? .03 : .004)); e.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(e); e.connect(g); o.start(t); o.stop(t + d + .05); } }
const tone = (g, t, f0, f1, d, a = .4, type = 'sine') => { const o = ac.createOscillator(), e = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); e.gain.setValueAtTime(a, t); e.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(e); e.connect(g); o.start(t); o.stop(t + d + .02); };
const SYN = { blip: (g, t, o) => tone(g, t, 520 * (o.r || 1), 780 * (o.r || 1), .09, .2), chime: (g, t) => [76, 79, 83, 88].forEach((n, i) => note(n, .5, i * .07)) };
// ---------- music: soft loops that change with the place
let LOOPS = {}, SL = {}; export const setLoops = (m, s) => { LOOPS = m || {}; SL = s || {}; }; // the length of one round, for sounds and music that go round
let mus = null, musN = null; export async function music(n) { musN = n; if (!ac) return; if (mus && mus.n === n) return; const b = n ? await load('m', n) : null; if (musN !== n || (mus && mus.n === n)) return; if (mus) { const o = mus; mus = null; o.g.gain.setTargetAtTime(0, ac.currentTime, .5); setTimeout(() => { try { o.s.stop(); } catch (e) {} }, 2600); } if (!b) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; const len = LOOPS[n]; if (len) { const lead = Math.max(.05, (b.duration - len) / 2); s.loopStart = lead; s.loopEnd = lead + len; } s.connect(g); g.connect(bus.mus); g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(1, ac.currentTime + 1.6); s.start(0, len ? s.loopStart : 0); mus = { n, s, g }; }
export const audioInfo = () => ({ state: ac && ac.state, bufs: Object.keys(buf).length });
