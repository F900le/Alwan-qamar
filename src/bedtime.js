
// ===================================================================
//  bedtime.js — the parents choose how long Qamar may play; a minute before, Lulu yawns;
//  then the girl and Lulu fall asleep under the moon and only a grown-up can wake the game
// ===================================================================
const BED = loadJSON('qamar-bed', null) || { min: 0, used: 0, day: '', asleep: 0, warned: 0 };
function saveBed() { saveSoon('qamar-bed', () => BED, 100); }
(function newDay() {
  const d = new Date().toDateString();
  if (BED.asleep && Date.now() - BED.asleep > 6 * 3600e3) { BED.asleep = 0; BED.used = 0; BED.warned = 0; }
  if (BED.day !== d) { BED.day = d; if (!BED.asleep) { BED.used = 0; BED.warned = 0; } }
  saveBed();
})();
const bedEl = document.getElementById('bed'), bedCv = document.getElementById('bedCv'), bedCtx = bedCv.getContext('2d');
let bedRaf = 0, bedT0 = 0, lullabyStop = null, bedStoryTimer = 0;
setInterval(() => {
  if (document.hidden || BED.asleep || !BED.min) return;
  BED.used += 5;
  if (BED.used >= BED.min * 60 - 120) worldTime('dusk');
  if (!BED.warned && BED.used >= BED.min * 60 - 60) { BED.warned = 1; bedWarn(); }
  if (BED.used >= BED.min * 60) goToBed();
  saveBed();
}, 5000);
function bedWarn() {
  luluEl.classList.add('yawn'); setTimeout(() => luluEl.classList.remove('yawn'), 2600); star('🌙');
  if (typeof luluUp === 'function') luluUp(3000);
  setTimeout(() => sayClip('قرّب وقت النوم!', 2), 400);
}
function goToBed() {
  worldTime('night');
  BED.asleep = Date.now(); saveBed();
  inHandEnd(); dryerOn = false; if (typeof stageStop === 'function') stageStop(); if (typeof closeColorGame === 'function') closeColorGame(true);
  ['look', 'who', 'ask', 'parents', 'pages', 'photoView', 'album', 'cust', 'works', 'workView'].forEach(id => { const d = document.getElementById(id); if (d) d.hidden = true; });
  bedEl.hidden = false; bedT0 = performance.now(); fitBed(); if (!bedRaf) bedRaf = requestAnimationFrame(bedLoop);
  setTimeout(() => sayClip('تصبحين على خير يا قمر', 2), 900);
  // the parents' recorded story (bedvoice.js) comes first, then the music box
  clearTimeout(bedStoryTimer);
  const music = () => { if (!bedEl.hidden && !lullabyStop) lullabyStop = lullaby(); };
  if (bvMeta() && !MUTED) bedStoryTimer = setTimeout(async () => { if (bedEl.hidden) return; if (!(await bvPlayNow(music))) music(); }, 3400);
  else music();
}
function wakeUp() { worldTime('day'); BED.asleep = 0; BED.used = 0; BED.warned = 0; saveBed(); bedEl.hidden = true; clearTimeout(bedStoryTimer); bvStop(); if (lullabyStop) lullabyStop(); lullabyStop = null; pop(900); }
document.getElementById('bedLock').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); openGate(wakeUp); });
bedEl.addEventListener('pointerdown', e => {   // a touch makes a star twinkle, nothing else
  if (e.target.closest('#bedLock')) return; e.preventDefault();
  const r = bedEl.getBoundingClientRect(), s = document.createElement('i'); s.className = 'bedstar'; s.textContent = '✨'; s.style.left = (e.clientX - r.left) + 'px'; s.style.top = (e.clientY - r.top) + 'px'; bedEl.appendChild(s);
  s.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: 'translate(-50%,-160%) scale(1.1)', opacity: 0 }], { duration: 1200, fill: 'forwards' }).onfinish = () => s.remove();
  tone(1568 + Math.random() * 600, 0, .5, 'sine', .04);
});
function fitBed() { const d = Math.min(2, devicePixelRatio || 1); bedCv.width = Math.round(innerWidth * d); bedCv.height = Math.round(innerHeight * d); }
addEventListener('resize', () => { if (!bedEl.hidden) fitBed(); });
// a music box plays "twinkle twinkle" once, softly
function lullaby() {
  const a = audio(); if (!a || MUTED) return null;
  const N = { C: 523, D: 587, E: 659, F: 698, G: 784, A: 880 }, tune = 'CCGGAAG-FFEEDDC-GGFFEED-GGFFEED-CCGGAAG-FFEEDDC-';
  const g = a.createGain(); g.gain.value = .8; g.connect(a.destination); const t0 = a.currentTime + .6;
  [...tune].forEach((ch, i) => { if (ch === '-') return; const f = N[ch], t = t0 + i * .52; for (const [mul, v] of [[1, .07], [2, .025], [4, .01]]) { const o = a.createOscillator(), e = a.createGain(); o.type = 'sine'; o.frequency.value = f * mul; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v, t + .01); e.gain.exponentialRampToValueAtTime(.0008, t + 1.4); o.connect(e).connect(g); o.start(t); o.stop(t + 1.5); } });
  return () => { try { g.gain.setTargetAtTime(0, a.currentTime, .1); } catch {} };
}
// ---------- the night scene ----------
function bedLoop() {
  bedRaf = 0; if (bedEl.hidden) return;
  const t = performance.now(); drawBed(bedCtx, t);
  if (t - bedT0 < 90000) bedRaf = requestAnimationFrame(bedLoop);   // after a while it stays still
}
const BED_STARS = Array.from({ length: 70 }, (_, i) => ({ x: (i * 173) % 1200, y: (i * 97) % 520, r: 1.2 + (i % 4) * .7, p: i * .7 }));
function drawBed(c, t) {
  const Wc = bedCv.width, Hc = bedCv.height, k = Math.max(Wc / 1200, Hc / 800);
  c.setTransform(1, 0, 0, 1, 0, 0);
  const bg = c.createLinearGradient(0, 0, 0, Hc); bg.addColorStop(0, '#141B45'); bg.addColorStop(1, '#2E3B7C'); c.fillStyle = bg; c.fillRect(0, 0, Wc, Hc);
  c.setTransform(k, 0, 0, k, (Wc - 1200 * k) / 2, (Hc - 800 * k) / 2);
  // stars on the wall + the window with the moon
  for (const s of BED_STARS) { c.globalAlpha = .35 + .35 * Math.sin(t / 700 + s.p); c.fillStyle = '#FFF9C4'; c.beginPath(); c.arc(s.x, s.y, s.r, 0, Math.PI * 2); c.fill(); }
  c.globalAlpha = 1;
  c.fillStyle = '#0B1033'; rrect(c, 110, 70, 400, 340, 26); c.fill(); c.strokeStyle = '#C5CAE9'; c.lineWidth = 12; c.stroke();
  glow(c, 300, 220, 160, '#FFF59D', .35);
  c.fillStyle = '#FFE082'; c.beginPath(); c.arc(300, 220, 78, 0, Math.PI * 2); c.fill(); c.fillStyle = '#0B1033'; c.beginPath(); c.arc(336, 196, 70, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#B07A00'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(250, 214); c.quadraticCurveTo(262, 226, 274, 214); c.stroke(); c.beginPath(); c.moveTo(262, 262); c.quadraticCurveTo(274, 270, 286, 260); c.stroke();
  c.fillStyle = '#FFFFFF'; for (const [x, y, r] of [[170, 120, 4], [440, 140, 3], [420, 330, 4], [180, 340, 3], [470, 250, 2.5]]) { c.globalAlpha = .5 + .5 * Math.sin(t / 400 + x); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); } c.globalAlpha = 1;
  c.strokeStyle = '#C5CAE9'; c.lineWidth = 8; c.beginPath(); c.moveTo(310, 70); c.lineTo(310, 410); c.moveTo(110, 240); c.lineTo(510, 240); c.stroke();
  c.fillStyle = '#7E57C2'; for (const s of [-1, 1]) { const x0 = s < 0 ? 86 : 534; c.beginPath(); c.moveTo(x0, 50); c.quadraticCurveTo(x0 - s * 60, 230, x0 - s * 14, 430); c.lineTo(x0 + s * 24, 430); c.lineTo(x0 + s * 24, 50); c.closePath(); c.fill(); }
  // the bed: headboard, pillow, the girl asleep, the blanket, Lulu curled up at her feet
  c.fillStyle = '#F48FB1'; c.beginPath(); c.moveTo(560, 620); c.lineTo(560, 330); c.quadraticCurveTo(560, 250, 640, 250); c.lineTo(1040, 250); c.quadraticCurveTo(1120, 250, 1120, 330); c.lineTo(1120, 620); c.closePath(); c.fill();
  c.strokeStyle = '#C2185B'; c.lineWidth = 6; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(660 + i * 120, 300, 10, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(840, 470, 210, 74, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#E1E5F5'; c.lineWidth = 4; c.stroke();
  c.save(); c.translate(840, 450); c.scale(.42, .42); c.translate(-600, -430); asGirl(() => drawGirl(c, t, { sleep: true, bed: true })); c.restore();
  const bl = c.createLinearGradient(0, 520, 0, 800); bl.addColorStop(0, '#F8BBD0'); bl.addColorStop(1, '#F48FB1');
  c.fillStyle = bl; c.beginPath(); c.moveTo(540, 820); c.lineTo(560, 560); c.quadraticCurveTo(840, 520, 1120, 560); c.lineTo(1150, 820); c.closePath(); c.fill();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(560, 560); c.quadraticCurveTo(840, 520, 1120, 560); c.lineTo(1122, 590); c.quadraticCurveTo(840, 552, 558, 590); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.7)'; for (const [x, y] of [[640, 660], [760, 720], [900, 650], [1040, 700], [700, 780], [980, 780]]) { c.beginPath(); starPath5(c, x, y, 14); c.fill(); }
  // Lulu asleep, curled up
  c.save(); c.translate(1010, 610);
  c.fillStyle = '#FFBE7B'; c.strokeStyle = '#8D5A2B'; c.lineWidth = 4;
  c.beginPath(); c.ellipse(0, 0, 70, 42, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(60, 10); c.quadraticCurveTo(100, 40, 40, 44); c.quadraticCurveTo(10, 46, -20, 40); c.stroke();
  c.beginPath(); c.arc(-48, -10, 34, 0, Math.PI * 2); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-74, -30); c.lineTo(-80, -62); c.lineTo(-56, -42); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-36, -40); c.lineTo(-24, -68); c.lineTo(-18, -36); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = '#3E2723'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-66, -8); c.quadraticCurveTo(-60, -2, -54, -8); c.moveTo(-42, -8); c.quadraticCurveTo(-36, -2, -30, -8); c.stroke();
  c.fillStyle = '#F06292'; c.beginPath(); c.moveTo(-50, 4); c.lineTo(-44, 4); c.lineTo(-47, 8); c.closePath(); c.fill();
  c.restore();
  // Zzz
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFFFFF';
  for (let i = 0; i < 3; i++) { const u = ((t - bedT0) / 2400 + i / 3) % 1; c.globalAlpha = Math.sin(u * Math.PI); c.font = `bold ${26 + u * 30}px "Segoe UI", sans-serif`; c.fillText('Z', 930 + u * 70 + Math.sin(u * 6) * 8, 360 - u * 150); c.font = `bold ${18 + u * 20}px "Segoe UI", sans-serif`; c.fillText('z', 980 + u * 40, 560 - u * 110); }
  c.globalAlpha = 1;
  c.font = 'bold 54px "Segoe UI", Tahoma, sans-serif'; c.fillStyle = '#FFF9C4'; c.direction = 'rtl'; c.fillText('تصبحين على خير يا قمر 🌙', 840, 160);
}
// the girl asleep: eyes closed, still
const SLEEP_L = { eyes: 'closed', open: 1, lx: 0, ly: 0, mouth: null, dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, brow: 0, wave: false };
// the parents' setting
const bedSeg = document.getElementById('bedSeg');
function markBedSeg() { bedSeg.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.v === BED.min)); }
bedSeg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { BED.min = +b.dataset.v; BED.used = 0; BED.warned = 0; worldTime('day'); saveBed(); markBedSeg(); pop(800); }));
markBedSeg();
if (BED.asleep) setTimeout(goToBed, 300);
if (!BED.asleep && BED.min && BED.used >= BED.min * 60 - 120) worldTime('dusk');   // opened again close to bedtime: the evening is already here
