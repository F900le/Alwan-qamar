
// ===================================================================
//  shell.js — the home screen (the house) with its six rooms, the parents corner, the little
//  "start again?" question, and how the game opens (one rule everywhere: 🏠 goes home)
// ===================================================================
const homeEl = document.getElementById('home'), homeGirlCv = document.getElementById('homeGirl'), homeGirlCtx = homeGirlCv.getContext('2d');
let homeWaveUntil = 0, homeRaf = 0;
function drawHomeGirl() {
  const c = homeGirlCtx, W = homeGirlCv.width, H = homeGirlCv.height, t = performance.now();
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
  const s = H / 1322; c.setTransform(s, 0, 0, s, W / 2 - 600 * s, -88 * s);
  // her shadow on the grass
  const sg = c.createRadialGradient(600, 1392, 10, 600, 1392, 150); sg.addColorStop(0, 'rgba(40,80,30,.32)'); sg.addColorStop(1, 'rgba(40,80,30,0)');
  c.fillStyle = sg; c.beginPath(); c.ellipse(600, 1392, 150, 22, 0, 0, Math.PI * 2); c.fill();
  drawFigure(c, t, { wave: t < homeWaveUntil });
  homeRaf = 0;
  if ((t < homeWaveUntil || lifeBusy(t)) && !homeEl.hidden) homeRaf = requestAnimationFrame(drawHomeGirl);
}
function popIn(el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
function rememberRoom(id) { try { localStorage.setItem('kidcolor-room', id); localStorage.setItem('kidcolor-when', String(Date.now())); } catch {} }
// the camera flies into a room of the house, and back out to the whole house
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let zoomAnim = null;
function zoomT(id) {
  const b = homeEl.querySelector(`.room[data-room="${id}"]`); if (!b) return null;
  const f = WORLD_FIT, q = offsetIn(b, homeEl.querySelector('.world')), W = homeEl.offsetWidth, H = homeEl.offsetHeight; if (!q.w || !W) return null;
  const r = { x: f.ox + q.x * f.k, y: f.oy + q.y * f.k, w: q.w * f.k, h: q.h * f.k };
  const k = Math.max(W / r.w, H / r.h) * 1.04, cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  return `translate(${(W / 2 - k * cx).toFixed(1)}px, ${(H / 2 - k * cy).toFixed(1)}px) scale(${k.toFixed(3)})`;
}
function whoosh(up) {
  if (sfx(up ? 'whooshIn' : 'whooshOut', .5)) return;
  const a = audio(); if (!a || MUTED) return;
  const n = a.sampleRate * .5, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t0 = a.currentTime;
  src.buffer = buf; f.type = 'bandpass'; f.Q.value = 1.4;
  f.frequency.setValueAtTime(up ? 380 : 1600, t0); f.frequency.exponentialRampToValueAtTime(up ? 1700 : 360, t0 + .45);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.16, t0 + .18); g.gain.linearRampToValueAtTime(0, t0 + .48);
  src.connect(f).connect(g).connect(a.destination); src.start(t0); src.stop(t0 + .5);
}
function enterRoom(id, then) {
  const go = () => { openRoom(id, true); if (then) then(); };
  if (homeEl.hidden || reduceMotion.matches || !homeEl.animate) { go(); return; }
  if (zoomAnim) return;
  const T = zoomT(id); if (!T) { go(); return; }
  whoosh(true);
  const a = zoomAnim = homeEl.animate([{ transform: 'translate(0px, 0px) scale(1)', opacity: 1 }, { transform: T, opacity: 1, offset: .82 }, { transform: T, opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.55,.05,.7,.55)', fill: 'forwards' });
  a.onfinish = () => { zoomAnim = null; go(); a.cancel(); };
}
function goHome(noZoom) {
  const from = !noZoom && homeEl.hidden ? tabNow() : null;
  if (ROOMS.photo.view === 'stage') { ROOMS.photo.view = 'live'; stageStop(); }
  G.cur = 'girl';
  if (!salonEl.hidden) { salonEl.hidden = true; saveSalon(); }
  appEl.classList.add('under');
  homeEl.hidden = false; layoutHome(); drawHomeGirl(); rememberRoom('home');
  const T = from && !reduceMotion.matches && homeEl.animate ? zoomT(from) : null;
  if (T) { whoosh(false); homeEl.animate([{ transform: T, opacity: 0 }, { transform: T, opacity: 1, offset: .1 }, { transform: 'translate(0px, 0px) scale(1)', opacity: 1 }], { duration: 640, easing: 'cubic-bezier(.22,.7,.3,1)' }); }
  else { popIn(homeEl); pop(700); setTimeout(() => pop(520), 90); }
  if (window.onRoomShown) onRoomShown('home', 'home');
}
function arriveIn(el) { el.classList.remove('pop', 'arrive'); void el.offsetWidth; el.classList.add('arrive'); }
function openRoom(id, arrived) {
  homeEl.hidden = true; if (homeRaf) { cancelAnimationFrame(homeRaf); homeRaf = 0; }
  if (id === 'color') { salonEl.hidden = true; appEl.classList.remove('under'); fitBoard(); (arrived ? arriveIn : popIn)(appEl); if (window.onRoomShown) onRoomShown('color', 'color'); }
  else { openSalon(id); (arrived ? arriveIn : popIn)(salonEl); }
  rememberRoom(id);
}
// the six rooms of the house
homeEl.querySelectorAll('.room').forEach(b => b.addEventListener('pointerdown', e => {
  e.preventDefault(); if (zoomAnim) return;
  const id = b.dataset.room; b.classList.remove('bounce'); void b.offsetWidth; b.classList.add('bounce'); pop(640); setTimeout(() => pop(900), 80);
  setTimeout(() => enterRoom(id), 220);
}));
document.getElementById('homeA').onpointerdown = e => { e.preventDefault(); goHome(); };
// a tap on Qamar herself: she waves
homeGirlCv.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); LIFE.cool.wave = 0; lifeReact('wave'); homeWaveUntil = performance.now() + 1500; if (!homeRaf) homeRaf = requestAnimationFrame(drawHomeGirl); });
// she looks at whatever Qamar touches
homeEl.addEventListener('pointerdown', e => homeLookAt(e.clientX, e.clientY), { capture: true });
// parents corner
const parentsEl = document.getElementById('parents');
document.getElementById('parentsBtn').onpointerdown = e => { e.preventDefault(); openGate(() => { parentsEl.hidden = false; pop(500); }); };   // grown-ups only
document.getElementById('parentsOk').onclick = () => { parentsEl.hidden = true; pop(700); };
// this first version lives in v1/ under the new game: the way back (a home-screen app has no back button)
if (/\/v1\//.test(location.pathname)) { document.getElementById('newSec').hidden = false; document.getElementById('toNew').onclick = () => { if (window.parent !== window) window.parent.postMessage('qamar:new', '*'); else location.href = location.protocol === 'file:' ? '../index.html' : '../'; }; }
parentsEl.addEventListener('pointerdown', e => { if (e.target === parentsEl) parentsEl.hidden = true; });
// the little question before anything is wiped: big ✓ / ✗ (closes itself after a while)
const askEl = document.getElementById('ask'); let askYes = null, askNo = null, askTimer = 0;
function askKid(onYes, onNo) { askYes = onYes; askNo = onNo || null; askEl.hidden = false; pop(520); setTimeout(() => sayClip('تبدئين من جديد؟', 2), 250); clearTimeout(askTimer); askTimer = setTimeout(() => { askEl.hidden = true; askYes = askNo = null; }, 9000); }
document.getElementById('askYes').onpointerdown = e => { e.preventDefault(); askEl.hidden = true; clearTimeout(askTimer); const f = askYes; askYes = askNo = null; if (f) f(); };
document.getElementById('askNo').onpointerdown = e => { e.preventDefault(); askEl.hidden = true; clearTimeout(askTimer); const f = askNo; askYes = askNo = null; pop(400); if (f) f(); };
askEl.addEventListener('pointerdown', e => { if (e.target === askEl) { askEl.hidden = true; askYes = askNo = null; } });
// opening: back to the room she was in if the game was closed a moment ago, otherwise the home screen
(function start() {
  let last = 'home', when = 0; try { last = localStorage.getItem('kidcolor-room') || 'home'; when = +localStorage.getItem('kidcolor-when') || 0; } catch {}
  const recent = Date.now() - when < 10 * 60 * 1000;
  if (recent && last === 'color') openRoom('color');
  else if (recent && ROOMS[last] && last !== 'nailart') openRoom(last);
  else goHome(true);
})();
// keep "a moment ago" honest: stamp the time whenever the game goes to the background or closes
for (const ev of ['visibilitychange', 'pagehide', 'beforeunload']) addEventListener(ev, () => { if (ev !== 'visibilitychange' || document.hidden) { try { localStorage.setItem('kidcolor-when', String(Date.now())); } catch {} } });
