
// ===================================================================
//  surprises.js — little hidden surprises: tap things around the house and inside the rooms
//  (a bird in the salon window, the clock spins, the lamp goes off, butterflies, rain from a cloud…)
// ===================================================================
// ---------- small stand-in sounds ----------
function surpSound(kind) {
  if (sfx(kind, .7)) return;
  const a = audio(); if (!a || MUTED) return; const t0 = a.currentTime;
  if (kind === 'chirp') { for (let i = 0; i < 3; i++) { const o = a.createOscillator(), g = a.createGain(), s = t0 + i * .13; o.type = 'sine'; o.frequency.setValueAtTime(2600, s); o.frequency.exponentialRampToValueAtTime(4200, s + .06); o.frequency.exponentialRampToValueAtTime(3000, s + .1); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.08, s + .02); g.gain.linearRampToValueAtTime(0, s + .11); o.connect(g).connect(a.destination); o.start(s); o.stop(s + .12); } }
  else if (kind === 'tick') { for (let i = 0; i < 6; i++) tone(i % 2 ? 1400 : 1800, i * .1, .05, 'square', .04); tone(1568, .7, .6, 'sine', .1); tone(2093, .7, .8, 'sine', .06); }
  else if (kind === 'spray' || kind === 'puff') { const n = a.sampleRate * .3, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2); const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = buf; f.type = kind === 'spray' ? 'highpass' : 'lowpass'; f.frequency.value = kind === 'spray' ? 3500 : 700; g.gain.value = kind === 'spray' ? .25 : .5; s.connect(f).connect(g).connect(a.destination); s.start(t0); }
  else if (kind === 'clink') { tone(2400, 0, .25, 'sine', .07); tone(3600, .01, .2, 'sine', .04); }
  else if (kind === 'switch') { tone(900, 0, .04, 'square', .06); tone(600, .05, .05, 'square', .05); }
}

// ---------- inside the rooms (page units of the board) ----------
const FX = [];   // animations that are not simple particles: { kind, t0, dur, ... }
const SURPRISES = {
  hair: [
    { r: [904, 90, 240, 296], go: () => { FX.push({ kind: 'bird', t0: performance.now(), dur: 1900, y: 150 + Math.random() * 120 }); surpSound('chirp'); } },
    { c: [106, 96, 66], go: () => { FX.push({ kind: 'clock', t0: performance.now(), dur: 1200 }); surpSound('tick'); } },
    { r: [40, 430, 230, 280], go: (x, y) => butterflyAt(x, y - 40) },
    { r: [50, 170, 300, 140], go: (x, y) => { const t0 = performance.now(); for (let i = 0; i < 9; i++) sParts.push({ k: 'bubble', x: x + (Math.random() - .5) * 60, y: y - 30, vx: (Math.random() - .5) * .8, vy: -1 - Math.random() * 1.4, r: 8 + Math.random() * 12, t0: t0 + i * 40, life: 1300 }); snd.bubble(); } },
    { r: [920, 400, 140, 100], go: (x, y) => { const t0 = performance.now(); for (let i = 0; i < 6; i++) sParts.push({ k: 'wind', x: 1040, y: 430 + (Math.random() - .5) * 40, vx: 3 + Math.random() * 2, vy: -.3, t0, life: 600 }); snd.wind(); } },
  ],
  makeup: [
    { r: [1010, 440, 120, 160], go: () => { const R = ROOMS.makeup; R.lampOff = !R.lampOff; surpSound('switch'); } },
    { r: [86, 140, 140, 140], go: (x, y) => floatUp(x, y, '💕', 6) },
    { r: [980, 160, 170, 170], go: (x, y) => { floatUp(x, y, '💋', 5); snd.kiss(); } },
    { r: [50, 320, 200, 150], go: (x, y) => { sparkleAt(x, y - 40, '✨', 8); surpSound('spray'); } },
  ],
  clothes: [
    { r: [856, 80, 196, 500], go: () => { FX.push({ kind: 'shine', t0: performance.now(), dur: 900 }); sparkleAt(952, 200, '✨', 5); chime(); } },
    { r: [40, 60, 380, 540], go: (x, y) => { const t0 = performance.now(), e = ['🧦', '🎀', '👒', '🧣', '💍'][Math.floor(Math.random() * 5)]; sParts.push({ e, x, y, vx: (Math.random() - .5) * 5, vy: -7, g: .3, r: 58, t0, life: 1500 }); snd.cloth(); } },
    { r: [1040, 420, 160, 230], go: (x, y) => butterflyAt(x, y - 40) },
  ],
  nails: [
    { r: [800, 220, 390, 170], go: (x, y) => { const cols = ['#F06292', '#BA68C8', '#4FC3F7', '#FFD54F', '#E53935'], i = Math.max(0, Math.min(4, Math.floor((x - 812) / 74))); sparkleAt(840 + i * 74, 300, '✨', 6); FX.push({ kind: 'ring', t0: performance.now(), dur: 600, x: 840 + i * 74, y: 320, c: cols[i] }); surpSound('clink'); } },
    { r: [14, 30, 170, 140], go: () => { const t0 = performance.now(); sParts.push({ k: 'cotton', x: 100, y: 100, vx: (Math.random() - .5) * 4, vy: -9, g: .45, r: 22, t0, life: 1100 }); pop(700); } },
    { r: [0, 630, 190, 160], go: (x, y) => { const t0 = performance.now(); sParts.push({ k: 'cream', x: 150, y: 690, vx: 1.5, vy: -2, g: .1, r: 18, t0, life: 1200 }); snd.squeeze(); } },
  ],
};
function surpriseAt(id, x, y) {
  for (const s of SURPRISES[id] || []) {
    const hit = s.r ? (x >= s.r[0] && x <= s.r[0] + s.r[2] && y >= s.r[1] && y <= s.r[1] + s.r[3]) : Math.hypot(x - s.c[0], y - s.c[1]) < s.c[2];
    if (hit) { s.go(x, y); redraw(); return true; }
  }
  return false;
}
function floatUp(x, y, e, n) { const t0 = performance.now(); for (let i = 0; i < n; i++) sParts.push({ e, x: x + (Math.random() - .5) * 50, y, vx: (Math.random() - .5) * 1.2, vy: -1.6 - Math.random(), g: -.01, r: 34 + Math.random() * 16, t0: t0 + i * 90, life: 1600, wob: 1 }); pop(1100); }
function butterflyAt(x, y) { const t0 = performance.now(); sParts.push({ e: '🦋', x, y, vx: 1.6 + Math.random(), vy: -2.2, g: -.004, r: 56, t0, life: 2600, wob: 2.4 }); chime(); }
// the animations drawn over the room
function drawFx(c, t) {
  for (let i = FX.length - 1; i >= 0; i--) {
    const f = FX[i], u = (t - f.t0) / f.dur; if (u >= 1) { FX.splice(i, 1); continue; } if (u < 0) continue;
    if (f.kind === 'bird' && roomId === 'hair') {
      c.save(); c.beginPath(); c.rect(919, 103, 210, 270); c.clip();
      const x = 880 + u * 290, y = f.y - Math.sin(u * Math.PI) * 30, flap = Math.sin(t / 45);
      c.fillStyle = '#5C6BC0'; c.beginPath(); c.ellipse(x, y, 26, 16, -.1, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(x + 22, y - 8, 12, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#FFB300'; c.beginPath(); c.moveTo(x + 32, y - 9); c.lineTo(x + 44, y - 5); c.lineTo(x + 32, y - 2); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 25, y - 11, 3.5, 0, Math.PI * 2); c.fill(); c.fillStyle = '#222'; c.beginPath(); c.arc(x + 26, y - 11, 1.8, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#7986CB'; c.beginPath(); c.moveTo(x - 6, y - 4); c.lineTo(x - 22, y - 4 - 26 * flap); c.lineTo(x + 10, y - 2); c.closePath(); c.fill();
      c.fillStyle = '#3949AB'; c.beginPath(); c.moveTo(x - 24, y); c.lineTo(x - 40, y - 8); c.lineTo(x - 40, y + 8); c.closePath(); c.fill();
      c.restore();
    } else if (f.kind === 'clock' && roomId === 'hair') {
      const a = u * Math.PI * 4;
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(106, 96, 36, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#5E35B1'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(106, 96); c.lineTo(106 + Math.sin(a) * 32, 96 - Math.cos(a) * 32); c.moveTo(106, 96); c.lineTo(106 + Math.sin(a / 12) * 22, 96 - Math.cos(a / 12) * 22); c.stroke();
      c.fillStyle = '#F06292'; c.beginPath(); c.arc(106, 96, 6, 0, Math.PI * 2); c.fill();
    } else if (f.kind === 'shine' && roomId === 'clothes') {
      c.save(); c.beginPath(); c.ellipse(952, 330, 78, 230, 0, 0, Math.PI * 2); c.clip();
      const x = 800 + u * 320; c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.moveTo(x, 80); c.lineTo(x + 40, 80); c.lineTo(x - 60, 580); c.lineTo(x - 100, 580); c.closePath(); c.fill(); c.restore();
    } else if (f.kind === 'ring' && roomId === 'nails') {
      c.strokeStyle = f.c; c.globalAlpha = 1 - u; c.lineWidth = 6; c.beginPath(); c.arc(f.x, f.y, 20 + u * 60, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1;
    }
  }
}
// the makeup room with its wall lamp switched off: the room behind her goes dim
function dimRoom(c) { const g = c.createRadialGradient(600, 380, 200, 600, 400, 760); g.addColorStop(0, 'rgba(30,20,60,.22)'); g.addColorStop(1, 'rgba(30,20,60,.55)'); c.fillStyle = g; c.fillRect(0, 0, 1200, 800); }

// ---------- around the house (screen elements) ----------
function homeFx(html, x, y, frames, ms, cls = 'hfx') {
  const el = document.createElement('i'); el.className = cls; el.innerHTML = html; el.style.left = x + 'px'; el.style.top = y + 'px'; homeEl.appendChild(el);
  const a = el.animate(frames, { duration: ms, easing: 'ease-out', fill: 'forwards' }); a.onfinish = () => el.remove(); return el;
}
function homePt(e) { const r = homeEl.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
const HOUSE_SPOTS = [   // in house units (1000 × 720)
  ['chimney', 726, 40, 90, 122], ['moon', 446, 74, 108, 108], ['bushL', 0, 640, 118, 74], ['bushR', 882, 640, 118, 74],
];
function addHouseSpots() {
  const house = homeEl.querySelector('.house');
  for (const [id, x, y, w, h] of HOUSE_SPOTS) { const d = document.createElement('i'); d.className = 'hspot'; d.dataset.s = id; Object.assign(d.style, { left: x / 10 + '%', top: y / 7.2 + '%', width: w / 10 + '%', height: h / 7.2 + '%' }); house.appendChild(d); }
}
addHouseSpots();
homeEl.addEventListener('pointerdown', e => {
  const t = e.target; if (!t || !t.closest) return;
  const [x, y] = homePt(e);
  const spot = t.closest('.hspot'), sun = t.closest('.sun'), cloud = t.closest('.cloud');
  if (spot) {
    e.preventDefault(); const s = spot.dataset.s, r = spot.getBoundingClientRect(), hr = homeEl.getBoundingClientRect(), cx = r.left - hr.left + r.width / 2, cy = r.top - hr.top;
    if (s === 'chimney') { for (let i = 0; i < 4; i++) setTimeout(() => homeFx(WORLD.fxHeart(), cx + (Math.random() - .5) * 20, cy, [{ transform: 'translate(-50%,0) scale(.4)', opacity: 0 }, { transform: 'translate(-50%,-20px) scale(1)', opacity: 1, offset: .2 }, { transform: `translate(${-50 + (Math.random() - .3) * 80}%, -${90 + Math.random() * 60}px) scale(1.4)`, opacity: 0 }], 1500), i * 160); surpSound('puff'); }
    else if (s === 'moon') { const m = homeEl.querySelector('.house .moon'); if (m && m.animate) m.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-28deg) scale(1.15)' }, { transform: 'rotate(10deg)' }, { transform: 'rotate(0deg)' }], { duration: 900, easing: 'ease-in-out' }); homeEl.querySelectorAll('.house .stars circle').forEach((c, i) => c.animate && c.animate([{ opacity: 1 }, { opacity: .1 }, { opacity: 1 }], { duration: 500, delay: i * 90, iterations: 2 })); chime(); setTimeout(chime, 220); }
    else { homeFx(WORLD.fxFly(['#B39DDB', '#7EC8F2', '#F48FB1', '#FFD54F'][Math.floor(Math.random() * 4)]), cx, r.top - hr.top + r.height * .3, [{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 }, { transform: 'translate(-20%,-140%) scale(1)', opacity: 1, offset: .25 }, { transform: 'translate(40%,-260%) scale(1)', opacity: 1, offset: .55 }, { transform: 'translate(-10%,-420%) scale(.9)', opacity: 0 }], 2400, 'hfx bfly'); chime(); }
    return;
  }
  if (sun) { sun.animate && sun.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(.95)' }, { transform: 'scale(1)' }], { duration: 700 }); for (let i = 0; i < 6; i++) { const a = Math.PI * (.5 + i * .1); homeFx(WORLD.fxStar(), x + Math.cos(a) * 40, y + Math.sin(a) * 40, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: `translate(${-50 + Math.cos(a) * 240}%, ${-50 + Math.sin(a) * 240}%) scale(1)`, opacity: 0 }], 900); } tone(784, 0, .3, 'sine', .1); tone(1175, .1, .4, 'sine', .08); return; }
  if (cloud) { const r = cloud.getBoundingClientRect(), hr = homeEl.getBoundingClientRect(); for (let i = 0; i < 14; i++) { const dx = r.left - hr.left + r.width * (.15 + Math.random() * .7), dy = r.top - hr.top + r.height * .7; setTimeout(() => homeFx('', dx, dy, [{ transform: 'translateY(0)', opacity: .9 }, { transform: `translateY(${120 + Math.random() * 80}px)`, opacity: 0 }], 800, 'hfx drop'), i * 70); } sfx('water', .3) || pop(300); return; }
  // a flower pops up where she touches the grass
  const gt = parseFloat(getComputedStyle(homeEl).getPropertyValue('--gt')) || 1e9;
  if ((t === homeEl || t.classList.contains('world')) && y > gt + 10) {
    const flowers = homeEl.querySelectorAll('.flower'); if (flowers.length > 10) flowers[0].remove();
    const el = document.createElement('i'); el.className = 'flower'; el.innerHTML = WORLD.flowerPop(['#F48FB1', '#B39DDB', '#7EC8F2', '#FFD54F', '#FFAB91'][Math.floor(Math.random() * 5)], Math.floor(Math.random() * 3)); el.style.left = x + 'px'; el.style.top = y + 'px'; homeEl.appendChild(el);
    el.animate && el.animate([{ transform: 'translate(-50%,-93%) scale(0)' }, { transform: 'translate(-50%,-93%) scale(1.25)', offset: .6 }, { transform: 'translate(-50%,-93%) scale(1)' }], { duration: 450, easing: 'ease-out' });
    setTimeout(() => { if (el.animate) el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 800, fill: 'forwards' }).onfinish = () => el.remove(); else el.remove(); }, 9000);
    pop(900 + Math.random() * 300);
  }
});
