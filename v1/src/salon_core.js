// ===================================================================
//  صالون قمر — core: rooms framework, the hand, nails, nail art
// ===================================================================
const salonEl = document.getElementById('salon'), sCanvas = document.getElementById('sCanvas');
const SW = 1800, SH = 1200, SS = 1.5;
sCanvas.width = SW; sCanvas.height = SH;
const sx = sCanvas.getContext('2d');
const sToolsEl = document.getElementById('sTools'), sBottomEl = document.getElementById('sPolish'), sSideEl = document.getElementById('sSide'), sTabsEl = null;
const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
const hitCtx = document.createElement('canvas').getContext('2d');

// ---------- colours ----------
const SKINS = [['#FCE6D6', '#D8A68A'], ['#F6C9A8', '#C98B6B'], ['#E3AE80', '#B07A50'], ['#C68A5C', '#8E5A35'], ['#9A6240', '#68402A'], ['#6B4228', '#3F2516']];
const BUILDS = [{ off: -7 }, { off: 0 }, { off: 11 }];   // thin / normal / chubby
let SKIN = SKINS[1][0], SKIN_EDGE = SKINS[1][1];
function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function rgbStr(a) { return `rgb(${a.map(Math.round).join(',')})`; }
function toHex(a) { return '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
function mix(a, b, t) { const A = hexToRgb(a), B = hexToRgb(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); }
function mixA(a, b, t, al) { const A = hexToRgb(a), B = hexToRgb(b); return `rgba(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')},${al})`; }
function darken(h, t) { return mix(h, '#000000', t); }
function lighten(h, t) { return mix(h, '#ffffff', t); }
const POLISH = ['#F06292', '#E91E63', '#F44336', '#FF9800', '#FFD54F', '#81C784', '#4FC3F7', '#3F51B5', '#BA68C8', '#7B1FA2', 'gold', 'rainbow'];
const RAINBOW = ['#F44336', '#FF9800', '#FFEB3B', '#4CAF50', '#2196F3', '#9C27B0'];
function fancyFill(ctx, c, x0, y0, x1, y1) {
  if (c === 'rainbow') { const g = ctx.createLinearGradient(x0, y0, x1, y1); RAINBOW.forEach((k, i) => g.addColorStop(i / 5, k)); return g; }
  if (c === 'gold') { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#FFF3B0'); g.addColorStop(.5, '#F2C14E'); g.addColorStop(1, '#C8901A'); return g; }
  return c;
}
function swatchBg(c) { return c === 'rainbow' ? 'conic-gradient(#F44336,#FF9800,#FFEB3B,#8BC34A,#4FC3F7,#1E63D6,#9C27B0,#F44336)' : c === 'gold' ? 'linear-gradient(135deg,#FFF3B0,#F2C14E,#C8901A)' : c; }
function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); }
function emojiAt(c, e, x, y, size) { c.font = `${size}px ${EMOJI_FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e, x, y); }

// ---------- saved state ----------
function loadJSON(k, def) { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v || def; } catch { return def; } }
const saveTimers = {};
function saveSoon(key, get, ms = 800) { clearTimeout(saveTimers[key]); saveTimers[key] = setTimeout(() => { try { localStorage.setItem(key, JSON.stringify(get())); } catch {} }, ms); }
let LOOK = loadJSON('qamar-look', null);

// ---------- sounds ----------
function noiseBurst(dur, freq, q, vol, type = 'bandpass') {
  const a = audio(); if (!a) return;
  const n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), ch = buf.getChannelData(0);
  for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = buf; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
  s.connect(f).connect(g).connect(a.destination); s.start();
}
// real recordings first (see sfx() in the page), the old synthesized sound when a recording isn't loaded yet
const rnd = (a, b) => a + Math.random() * (b - a);
const snd = {
  snip: () => { inHand.snipAt = performance.now(); if (sfx('snip', .9, rnd(.94, 1.06))) return; noiseBurst(.05, 4200, 2, .5); setTimeout(() => noiseBurst(.04, 3000, 3, .4), 60); },
  bubble: () => tone(600 + Math.random() * 500, 0, .08, 'sine', .07),
  file: () => sfx('file', .55, rnd(.85, 1.15)) || noiseBurst(.09, 2500, 1.2, .18),
  squish: () => { if (sfx('fizz', .45, rnd(.8, 1.2))) return; tone(220, 0, .12, 'sine', .1); noiseBurst(.08, 900, 1, .12, 'lowpass'); },
  squeeze: () => sfx('squeeze', .7) || snd.squish(),
  polish: () => { sfx('brush', .5, rnd(.9, 1.1)); tone(880, 0, .18, 'sine', .1); tone(1320, .07, .25, 'sine', .08); },
  gem: () => { tone(1568, 0, .15, 'triangle', .09); tone(2093, .06, .25, 'sine', .07); },
  ring: () => { if (sfx('harp', .45, 1.1)) return; tone(1760, 0, .5, 'sine', .08); tone(2637, 0, .4, 'sine', .05); },
  comb: () => sfx('comb', .5, rnd(.9, 1.1)) || noiseBurst(.07, 1800, .8, .1, 'highpass'),
  wind: () => { if (!inHand.loop) noiseBurst(.12, 500, .5, .07, 'lowpass'); },
  click: () => tone(1200, 0, .06, 'square', .04),
  kiss: () => { tone(900, 0, .08, 'sine', .1); tone(1500, .05, .12, 'sine', .08); },
  dab: () => { sfx('brush', .3, rnd(1.2, 1.4)); tone(500 + Math.random() * 200, 0, .1, 'sine', .08); },
  brush: () => sfx('brush', .35, rnd(1, 1.3)) || noiseBurst(.06, 3000, 1, .06, 'highpass'),
  tada: () => { [660, 880, 1320].forEach((f, i) => tone(f, i * .08, .3, 'triangle', .08)); sfx('sparkle', .3); },
  cloth: () => { if (sfx('cloth', .7, rnd(.9, 1.1))) return; noiseBurst(.18, 900, .6, .12, 'lowpass'); tone(520, .05, .12, 'sine', .05); },
  shutter: () => { if (sfx('shutter', .9)) return; noiseBurst(.05, 2500, 1, .22, 'bandpass'); tone(180, 0, .06, 'square', .12); setTimeout(() => noiseBurst(.07, 1800, 1, .18, 'bandpass'), 90); },
};
let lastSnd = 0;
function throttled(fn, ms = 90) { const n = performance.now(); if (n - lastSnd > ms) { lastSnd = n; fn(); } }

// ---------- particles ----------
let sParts = [];
function sparkleAt(x, y, e = '✨', n = 6) { const t0 = performance.now(); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 1.5 + Math.random() * 3; sParts.push({ e, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, g: .06, r: 22 + Math.random() * 14, t0, life: 900 }); } }
function drawParts(c, t) {
  sParts = sParts.filter(p => t - p.t0 < p.life);
  for (const p of sParts) {
    p.vy += p.g || 0; p.x += p.vx; p.y += p.vy; if (p.wob) p.x += Math.sin((t - p.t0) / 130) * p.wob;
    const a = 1 - (t - p.t0) / p.life; c.globalAlpha = Math.max(0, a);
    if (p.k === 'bubble') { c.strokeStyle = '#81D4FA'; c.lineWidth = 3; c.fillStyle = 'rgba(225,245,254,.6)'; c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill(); c.stroke(); }
    else if (p.k === 'clip') { c.save(); c.translate(p.x, p.y); c.rotate((t - p.t0) / 120); c.strokeStyle = '#FFF8EC'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 16, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.strokeStyle = '#E5A8A0'; c.lineWidth = 2; c.stroke(); c.restore(); }
    else if (p.k === 'hair') { c.strokeStyle = p.c; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.quadraticCurveTo(p.x + 10, p.y + 12, p.x + 2, p.y + 26); c.stroke(); }
    else if (p.k === 'wind') { c.strokeStyle = '#B3E5FC'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.quadraticCurveTo(p.x + 20, p.y - 10, p.x + 40, p.y); c.stroke(); }
    else if (p.k === 'dust') { const [r, g, b] = hexToRgb(p.c); const gr = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); gr.addColorStop(0, `rgba(${r},${g},${b},.75)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); c.fillStyle = gr; c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill(); }
    else if (p.k === 'cotton' || p.k === 'cream') { const g = c.createRadialGradient(p.x - 6, p.y - 6, 2, p.x, p.y, p.r); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, p.k === 'cream' ? '#FCE4EC' : '#ECE3E6'); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill(); }
    else if (p.k === 'drop') { c.fillStyle = p.c || '#B3E5FC'; c.beginPath(); c.ellipse(p.x, p.y, 5, 8, 0, 0, Math.PI * 2); c.fill(); }
    else { emojiAt(c, p.e, p.x, p.y, p.r); }
    c.globalAlpha = 1;
  }
}
function cheer(st, key, text, show) { if (st.said[key]) return; st.said[key] = 1; chime(); setTimeout(() => say(text), 150); if (show) star(show); }

// ---------- rooms framework ----------
const ROOMS = {}; let room = null, roomId = null, salonRaf = 0;
function defineRoom(id, def) { def.id = id; def.sel = def.sel || {}; ROOMS[id] = def; }
function makeBtn(def) {
  const b = document.createElement('button'); b.className = 'btn'; b.dataset.tool = def.id; b.title = def.name || '';
  b.innerHTML = ICONS[def.icon || def.id] || def.svg || `<span class="emo-ico">${def.ico}</span>`;
  return b;
}
function buildTools() {
  sToolsEl.innerHTML = '';
  for (const t of room.tools) { const b = makeBtn(t); b.onpointerdown = e => { e.preventDefault(); setSTool(t.id); pop(620); }; sToolsEl.appendChild(b); }
  markTool();
}
function setSTool(id) { room.tool = id; markTool(); buildBottom(); room.onTool && room.onTool(id); updateHint(); redraw(); }
function markTool() { sToolsEl.querySelectorAll('.btn').forEach(b => b.classList.toggle('on', b.dataset.tool === room.tool && b.dataset.tool !== 'home')); }
function buildBottom() {
  sBottomEl.innerHTML = '';
  const list = (room.bottom && room.bottom()) || [];
  for (const it of list) {
    const b = document.createElement('button');
    if (it.type === 'color') { b.className = 'psw'; b.style.background = swatchBg(it.value); b.dataset.c = it.value; }
    else if (it.type === 'emoji') { b.className = 'opt'; b.textContent = it.label || it.value; }
    else if (it.type === 'thumb') { b.className = 'thumb2'; b.appendChild(it.canvas); }
    b.classList.toggle('on', !!it.on);
    b.onpointerdown = e => { e.preventDefault(); room.pick(it); buildBottom(); updateHint(); redraw(); };
    sBottomEl.appendChild(b);
  }
}
function sideBtn(def, onTap) { const b = makeBtn(def); b.onclick = onTap; sSideEl.appendChild(b); return b; }
function spacer() { const d = document.createElement('div'); d.className = 'spacer'; sSideEl.appendChild(d); }
function buildSide() {
  sSideEl.innerHTML = '';
  const h = makeBtn({ id: 'home', icon: 'home', name: 'البيت' }); h.className = 'btn home-btn'; h.onpointerdown = e => { e.preventDefault(); goHome(); }; sSideEl.appendChild(h);
  room.buildSide && room.buildSide();
  if (window.onBuildSide) onBuildSide();
}
function updateHint() {
  const next = room.hint ? room.hint() : null;
  sToolsEl.querySelectorAll('.btn').forEach(b => b.classList.toggle('hint', b.dataset.tool === next));
  sSideEl.querySelectorAll('.btn').forEach(b => b.classList.toggle('hint', b.dataset.tool === next));
}
function markTabs() { salonEl.dataset.room = room.tab || roomId; }
function showRoom(id, arg) {
  if (room && room.leave) room.leave();
  if (id !== 'hair' && id !== 'makeup') G.cur = 'girl';
  roomId = id; room = ROOMS[id];
  if (room.enter) room.enter(arg);
  buildTools(); buildBottom(); buildSide(); markTabs(); updateHint(); fitSalon(); redraw();
  if (room.tab) { try { localStorage.setItem('kidcolor-room', room.tab); } catch {} }
  if (window.onRoomShown) onRoomShown(room.tab || id, id);
}
function drawRoom() {
  const t = performance.now();
  sx.setTransform(SS, 0, 0, SS, 0, 0);
  room.draw(sx, t);
  sx.setTransform(SS, 0, 0, SS, 0, 0);
  drawFx(sx, t);
  drawParts(sx, t);
  drawInHand(sx, t);
  sx.setTransform(1, 0, 0, 1, 0, 0);
  room.after && room.after();
  const anim = sParts.length || FX.length || inHand.spec || (room.animating && room.animating(t)) || lifeBusy(t);
  salonRaf = anim && !salonEl.hidden ? requestAnimationFrame(drawRoom) : 0;
}
function redraw() { if (!salonRaf && !salonEl.hidden) salonRaf = requestAnimationFrame(drawRoom); }
function toPage(e) { const r = sCanvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1200, (e.clientY - r.top) / r.height * 800]; }
const sActive = new Map();
sCanvas.addEventListener('pointerdown', e => {
  e.preventDefault(); try { sCanvas.setPointerCapture(e.pointerId); } catch {}
  const [x, y] = toPage(e); sActive.set(e.pointerId, { x, y });
  inHandStart(x, y); lifeLookPage(x, y); surpriseAt(roomId, x, y);
  room.down && room.down(x, y, e); updateHint(); redraw();
});
sCanvas.addEventListener('pointermove', e => {
  const a = sActive.get(e.pointerId); if (!a) return;
  const [x, y] = toPage(e); inHandMove(x, y); lifeLookPage(x, y); room.move && room.move(x, y, e, a); a.x = x; a.y = y; redraw();
});
const sEnd = e => { if (!sActive.has(e.pointerId)) return; sActive.delete(e.pointerId); if (!sActive.size) inHandEnd(); room.up && room.up(e, sActive.size); updateHint(); redraw(); };

// ---------- the tool in her hand: the real tool sits under the finger and works there ----------
// [icon, tip x, tip y (0..100 inside the icon), rotation in degrees, size in page units, motion]
const IN_HAND = {
  nails: { sponge: ['sponge', 50, 52, -12, 150, 'rub'], clipper: ['scissors'], file: ['file', 50, 50, 0, 165, 'file'], cream: ['cream', 64, 8, 150, 150, 'dab'], polish: ['brush2', 20, 88, 0, 150, 'dab'], dryer: ['dryer', 92, 42, 0, 175, 'blow'], gem: ['gem', 50, 55, 0, 90, 'pop'], ring: ['ring', 50, 60, 0, 100, 'pop'] },
  nailart: { brush: ['brush2', 20, 88, 0, 150, 'dab'] },
  hair: { wash: ['wash', 32, 62, 0, 175, 'rub'], dryer: ['dryer', 92, 42, 0, 195, 'blow'], comb: ['comb', 50, 50, 0, 175, 'file'], cut: ['scissors'], oil: ['oil', 50, 8, 160, 150, 'rub'] },
  makeup: { wash: ['soap', 50, 56, -10, 150, 'rub'], shadow: ['brush2', 20, 88, 0, 140, 'dab'], lashes: ['brush2', 20, 88, 0, 140, 'dab'], lips: ['lipstick'], blush: ['brush2', 20, 88, 0, 155, 'dab'], gems: ['gem', 50, 55, 0, 80, 'pop'] },
};
const inHand = { on: false, x: 0, y: 0, t0: 0, end: 0, moveAt: 0, tapAt: 0, snipAt: -1e9, spec: null, color: null, loop: null };
const inHandImgs = {};
function inHandImg(id) {
  if (inHandImgs[id]) return inHandImgs[id];
  // the icons repeat some attributes (fine inside the page, not in an image), so let the HTML parser tidy them first
  const box = document.createElement('div'); box.innerHTML = ICONS[id] || '<svg></svg>';
  const el = box.firstElementChild; el.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); el.setAttribute('width', 240); el.setAttribute('height', 240);
  const im = new Image(); im.onload = () => redraw(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(el));
  return inHandImgs[id] = im;
}
function inHandColor() {
  const T = room.tool;
  if (roomId === 'nails' && T === 'polish') return ROOMS.nails.polishColor;
  if (roomId === 'nailart' && T === 'brush') return ROOMS.nailart.color;
  if (roomId === 'makeup') return T === 'shadow' ? room.shadowPick : T === 'blush' ? room.blushPick : T === 'lips' ? room.lipPick : T === 'lashes' ? '#222222' : null;
  return null;
}
function inHandStart(x, y) {
  const spec = (IN_HAND[roomId] || {})[room.tool];
  if (inHand.loop) { inHand.loop(); inHand.loop = null; }
  if (!spec) { inHand.spec = null; inHand.on = false; return; }
  const now = performance.now();
  Object.assign(inHand, { on: true, x, y, t0: now, tapAt: now, moveAt: 0, spec, color: inHandColor() });
  if (room.tool === 'dryer') inHand.loop = sfxLoop('dryer', .32);
  else if (roomId === 'hair' && room.tool === 'wash') inHand.loop = sfxLoop('water', .5);
  Object.values(IN_HAND).forEach(r => Object.values(r).forEach(s => { if (s.length > 1) inHandImg(s[0]); }));
}
function inHandMove(x, y) { if (!inHand.on) return; if (Math.hypot(x - inHand.x, y - inHand.y) > 1.5) inHand.moveAt = performance.now(); inHand.x = x; inHand.y = y; }
function inHandEnd() { if (!inHand.on) return; inHand.on = false; inHand.end = performance.now(); if (inHand.loop) { inHand.loop(); inHand.loop = null; } }
function drawScissors(c, t) {
  const dt = t - inHand.snipAt, open = .42;
  const th = dt < 70 ? open * (1 - dt / 70) : dt < 230 ? open * (dt - 70) / 160 : open;
  c.rotate(.5); c.translate(0, -70);
  for (const sg of [-1, 1]) {
    c.save(); c.rotate(sg * th / 2);
    const g = c.createLinearGradient(-8, 0, 8, 0); g.addColorStop(0, '#CFD8DC'); g.addColorStop(.5, '#FFFFFF'); g.addColorStop(1, '#90A4AE');
    c.beginPath(); c.moveTo(-7 * sg, -4); c.lineTo(7 * sg, -6); c.quadraticCurveTo(5 * sg, 40, 1 * sg, 70); c.lineTo(-1.5 * sg, 70); c.quadraticCurveTo(-6 * sg, 36, -7 * sg, -4); c.closePath();
    c.fillStyle = g; c.fill(); c.strokeStyle = '#546E7A'; c.lineWidth = 2.5; c.lineJoin = 'round'; c.stroke();
    c.strokeStyle = '#546E7A'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-2 * sg, -6); c.lineTo(-14 * sg, -30); c.stroke();
    c.strokeStyle = '#EC407A'; c.lineWidth = 9; c.beginPath(); c.ellipse(-20 * sg, -48, 14, 19, sg * .35, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.beginPath(); c.ellipse(-20 * sg, -48, 14, 19, sg * .35, 3.6, 4.6); c.stroke();
    c.restore();
  }
  c.fillStyle = '#78909C'; c.beginPath(); c.arc(0, 0, 5, 0, Math.PI * 2); c.fill(); c.fillStyle = '#ECEFF1'; c.beginPath(); c.arc(-1, -1, 2, 0, Math.PI * 2); c.fill();
}
function drawLipstick(c, t, color) {
  const p = Math.max(0, 1 - (t - inHand.tapAt) / 220); c.rotate(.55); c.translate(0, 6 * Math.sin(p * Math.PI));
  c.fillStyle = fancyFill(c, color || '#E91E63', -10, -40, 10, 0); c.beginPath(); c.moveTo(-10, -40); c.lineTo(-10, -12); c.quadraticCurveTo(-8, 2, 4, 0); c.quadraticCurveTo(10, -4, 10, -16); c.lineTo(10, -40); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.stroke();
  const g = c.createLinearGradient(-14, 0, 14, 0); g.addColorStop(0, '#FFE082'); g.addColorStop(.5, '#FFF8E1'); g.addColorStop(1, '#C8901A');
  rrect(c, -14, -64, 28, 26, 4); c.fillStyle = g; c.fill(); c.strokeStyle = '#8D6E63'; c.lineWidth = 2; c.stroke();
  rrect(c, -16, -118, 32, 56, 8); c.fillStyle = '#AD1457'; c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.35)'; rrect(c, -11, -112, 6, 44, 3); c.fill();
}
function drawInHand(c, t) {
  const spec = inHand.spec; if (!spec) return;
  let a = 1; if (!inHand.on) { a = 1 - (t - inHand.end) / 260; if (a <= 0) { inHand.spec = null; return; } }
  const big = Math.max(1, Math.min(1.6, 650 / Math.max(1, sCanvas.clientWidth)));
  c.save(); c.globalAlpha = a; c.translate(inHand.x, inHand.y); c.scale(big, big);
  c.shadowColor = 'rgba(60,20,40,.28)'; c.shadowBlur = 10; c.shadowOffsetY = 6;
  if (spec[0] === 'scissors') { drawScissors(c, t); c.restore(); return; }
  if (spec[0] === 'lipstick') { drawLipstick(c, t, inHand.color); c.restore(); return; }
  const [id, ax, ay, rot, size, kind] = spec, k = (t - inHand.t0) / 1000, moving = t - inHand.moveAt < 140;
  let dx = 0, dy = 0, r = rot * Math.PI / 180, s = 1;
  if (kind === 'rub' && moving) { r += Math.sin(k * 60) * .12; s = 1 + Math.sin(k * 60) * .05; }
  if (kind === 'file' && moving) dx = Math.sin(k * 50) * 10;
  if (kind === 'blow') { dx = Math.sin(k * 120) * 1.6; dy = Math.cos(k * 97) * 1.6; }
  if (kind === 'dab' || kind === 'pop') { const p = Math.max(0, 1 - (t - inHand.tapAt) / 220); s = 1 - .14 * Math.sin(p * Math.PI); }
  c.translate(dx, dy); c.rotate(r); c.scale(s, s);
  const im = inHandImg(id), sc = size / 100;
  if (im.complete && im.naturalWidth) c.drawImage(im, -ax * sc, -ay * sc, size, size);
  c.shadowColor = 'transparent';
  if (inHand.color) { c.fillStyle = fancyFill(c, inHand.color, -10, -12, 10, 12); c.beginPath(); c.ellipse(0, 0, 9, 11, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 1.5; c.stroke(); }
  c.restore();
}
sCanvas.addEventListener('pointerup', sEnd); sCanvas.addEventListener('pointercancel', sEnd);

// pastel pattern backgrounds (one cached canvas per room)
function patternBg(base, cols) {
  const cv = document.createElement('canvas'); cv.width = SW; cv.height = SH; const x = cv.getContext('2d'); x.setTransform(SS, 0, 0, SS, 0, 0);
  x.fillStyle = base; x.fillRect(0, 0, 1200, 800);
  let k = 0;
  for (let row = 0; row < 9; row++) for (let col = 0; col < 13; col++) {
    const px = col * 100 + (row % 2) * 50 + 20, py = row * 95 + 30, kind = (row * 3 + col) % 3, cc = cols[k++ % cols.length];
    x.save(); x.translate(px, py); x.rotate(((row * 7 + col * 3) % 9 - 4) * 0.06); x.strokeStyle = cc; x.lineWidth = 3.5; x.lineJoin = 'round'; x.lineCap = 'round'; x.globalAlpha = .8;
    x.beginPath();
    if (kind === 0) { x.moveTo(0, 10); x.bezierCurveTo(-22, -4, -12, -22, 0, -10); x.bezierCurveTo(12, -22, 22, -4, 0, 10); }
    else if (kind === 1) { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 14; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); }
    else { x.moveTo(0, 0); x.quadraticCurveTo(-16, -14, -18, 0); x.quadraticCurveTo(-16, 14, 0, 0); x.quadraticCurveTo(16, -14, 18, 0); x.quadraticCurveTo(16, 14, 0, 0); x.moveTo(-3, 2); x.lineTo(-7, 13); x.moveTo(3, 2); x.lineTo(7, 13); }
    x.stroke(); x.restore();
  }
  return cv;
}
const BG = {};
function bgFor(id) {
  if (!BG[id]) BG[id] = sceneBg(id) || (id === 'clothes' ? patternBg('#EEF6FF', ['#BBDEFB', '#F8BBD0', '#C8E6C9', '#FFE0B2']) : id === 'hair' ? patternBg('#F4EEFF', ['#D1C4E9', '#B2EBF2', '#F8BBD0', '#FFE0B2']) : id === 'makeup' ? patternBg('#FFF0F6', ['#F8BBD0', '#FFE0B2', '#E1BEE7', '#B2DFDB']) : patternBg('#FFF5F9', ['#F8BBD0', '#B2EBF2', '#E1BEE7', '#FFE0B2', '#C8E6C9']));
  return BG[id];
}
function drawBg(c, id) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bgFor(id), 0, 0); c.setTransform(SS, 0, 0, SS, 0, 0); }

// ===================================================================
//  the hand (traced from a realistic reference) + 3-D lighting
// ===================================================================
// Geometry measured from a real hand: the exact silhouette, and for every finger the axis,
// the fingertip, and the width at the tip, the middle and the base. The nail is placed from the
// same numbers (centred on the axis, 80% of the tip width), so it always sits on the finger.
const FINGERS = HAND_GEOM.fingers.map(f => ({ name: f.name }));
const PALM = { x: 560, y: 690 };
let OUTLINE = [], handPath2D = null;
function applyLook() {
  const sk = SKINS[LOOK.skin] || SKINS[1], b = BUILDS[LOOK.build] || BUILDS[1];
  SKIN = sk[0]; SKIN_EDGE = sk[1];
  const pts = HAND_GEOM.outline, n = pts.length;
  OUTLINE = pts.map((p, i) => {
    if (i === 0) return [p[0] - b.off, p[1]]; if (i === n - 1) return [p[0] + b.off, p[1]];
    const a = pts[i - 1], c = pts[i + 1], tx = c[0] - a[0], ty = c[1] - a[1], l = Math.hypot(tx, ty) || 1;
    return [p[0] + ty / l * b.off, p[1] - tx / l * b.off];
  });
  FINGERS.forEach((f, i) => {
    const g = HAND_GEOM.fingers[i], [bx, by] = g.b, [tx, ty] = g.t;
    const L = Math.hypot(tx - bx, ty - by); f.dx = (tx - bx) / L; f.dy = (ty - by) / L;
    f.bx = bx; f.by = by; f.len = L;
    f.w = g.wt + b.off * 2; f.wm = g.wm + b.off * 2;
    f.tx = tx + f.dx * b.off * 0.5; f.ty = ty + f.dy * b.off * 0.5;           // the end of the fingertip
    f.nl = f.w * 1.12; f.nw = f.w * 0.74;                                   // nail bed length, nail width (measured from the photo)
    f.nx = f.tx - f.dx * f.nl * 0.5; f.ny = f.ty - f.dy * f.nl * 0.5;       // centre of the nail bed
    f.ex = f.tx - f.dx * f.w * 0.45; f.ey = f.ty - f.dy * f.w * 0.45;       // centre of the fingertip pad
  });
  handPath2D = new Path2D(); traceOutline(handPath2D);
  handCache = null;
}
function traceOutline(ctx) {
  const P = OUTLINE, n = P.length;
  ctx.moveTo(P[0][0], P[0][1]);
  for (let i = 0; i < n - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n - 1, i + 2)];
    ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  ctx.lineTo(P[n - 1][0], 830); ctx.lineTo(P[0][0], 830); ctx.closePath();
}
function fillHand(ctx) { ctx.beginPath(); traceOutline(ctx); ctx.fill(); }
let handCache = null;
function mkCanvas() { const c = document.createElement('canvas'); c.width = SW; c.height = SH; const x = c.getContext('2d'); x.setTransform(SS, 0, 0, SS, 0, 0); return [c, x]; }
// Every pixel of the hand is lit from its distance to the edge: the middle of a finger is "high",
// the edge is "low", so the fingers round off like real cylinders, the gaps between them sink
// into shadow and a warm light falls from the top left. No seams: it is one shape.
function buildHand() {
  const W2 = 900, H2 = 600, s2 = W2 / 1200;
  const mc = document.createElement('canvas'); mc.width = W2; mc.height = H2;
  const mx = mc.getContext('2d', { willReadFrequently: true });
  mx.setTransform(s2, 0, 0, s2, 0, 0); mx.fillStyle = '#fff'; fillHand(mx);
  const alpha = mx.getImageData(0, 0, W2, H2).data;
  const N = W2 * H2, d = new Float32Array(N);
  for (let i = 0; i < N; i++) d[i] = alpha[i * 4 + 3] > 127 ? 1e9 : 0;
  for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) {
    const i = y * W2 + x; let v = d[i]; if (!v) continue;
    if (x > 0) { const l = d[i - 1] + 3; if (l < v) v = l; }
    if (y > 0) { const u = d[i - W2] + 3; if (u < v) v = u; if (x > 0) { const ul = d[i - W2 - 1] + 4; if (ul < v) v = ul; } if (x < W2 - 1) { const ur = d[i - W2 + 1] + 4; if (ur < v) v = ur; } }
    d[i] = v;
  }
  for (let y = H2 - 1; y >= 0; y--) for (let x = W2 - 1; x >= 0; x--) {
    const i = y * W2 + x; let v = d[i]; if (!v) continue;
    if (x < W2 - 1) { const r = d[i + 1] + 3; if (r < v) v = r; }
    if (y < H2 - 1) { const dn = d[i + W2] + 3; if (dn < v) v = dn; if (x > 0) { const dl = d[i + W2 - 1] + 4; if (dl < v) v = dl; } if (x < W2 - 1) { const dr = d[i + W2 + 1] + 4; if (dr < v) v = dr; } }
    d[i] = v;
  }
  // a finger is a flattened cylinder: round over the outer R pixels, flat on top (the back of the hand is flat too)
  const R = 34 * 3; let h = new Float32Array(N);
  for (let i = 0; i < N; i++) { const t = Math.min(1, d[i] / R); h[i] = Math.sqrt(1 - (1 - t) * (1 - t)); }
  // the distance field is stepped, so soften the height map (two box blurs) before lighting it
  const tmp = new Float32Array(N);
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < H2; y++) { const row = y * W2; let acc = 0; for (let x = -3; x <= 3; x++) acc += h[row + Math.max(0, Math.min(W2 - 1, x))]; for (let x = 0; x < W2; x++) { tmp[row + x] = acc / 7; acc += h[row + Math.min(W2 - 1, x + 4)] - h[row + Math.max(0, x - 3)]; } }
    for (let x = 0; x < W2; x++) { let acc = 0; for (let y = -3; y <= 3; y++) acc += tmp[Math.max(0, Math.min(H2 - 1, y)) * W2 + x]; for (let y = 0; y < H2; y++) { h[y * W2 + x] = acc / 7; acc += tmp[Math.min(H2 - 1, y + 4) * W2 + x] - tmp[Math.max(0, y - 3) * W2 + x]; } }
  }
  const out = mx.createImageData(W2, H2), o = out.data;
  const B = hexToRgb(SKIN), E = hexToRgb(SKIN_EDGE);
  let Lx = -0.42, Ly = -0.5, Lz = 0.76; { const l = Math.hypot(Lx, Ly, Lz); Lx /= l; Ly /= l; Lz /= l; }
  let Hx = Lx, Hy = Ly, Hz = Lz + 1; { const l = Math.hypot(Hx, Hy, Hz); Hx /= l; Hy /= l; Hz /= l; }
  const K = 17, AMB = 0.46, flat = AMB + (1 - AMB) * Lz;
  for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) {
    const i = y * W2 + x, a = alpha[i * 4 + 3]; if (!a) continue;
    const hl = x > 0 ? h[i - 1] : 0, hr = x < W2 - 1 ? h[i + 1] : 0, hu = y > 0 ? h[i - W2] : 0, hd = y < H2 - 1 ? h[i + W2] : 0;
    let nx = -(hr - hl) * 0.5 * K, ny = -(hd - hu) * 0.5 * K, nz = 1;
    const nl = Math.sqrt(nx * nx + ny * ny + 1); nx /= nl; ny /= nl; nz /= nl;
    const diff = Math.max(0, nx * Lx + ny * Ly + nz * Lz);
    const spec = Math.pow(Math.max(0, nx * Hx + ny * Hy + nz * Hz), 40) * 0.1;
    const s = (AMB + (1 - AMB) * diff) / flat, ao = 0.84 + 0.16 * h[i];
    for (let ch = 0; ch < 3; ch++) {
      let v = s < 1 ? E[ch] + (B[ch] - E[ch]) * s : B[ch] + (255 - B[ch]) * Math.min(1, (s - 1) * 0.6);
      v = v * ao + spec * 255;
      if (ch === 0) v += (1 - h[i]) * 10;        // a touch of warmth where the skin is thin
      o[i * 4 + ch] = v > 255 ? 255 : v;
    }
    o[i * 4 + 3] = a;
  }
  mx.setTransform(1, 0, 0, 1, 0, 0); mx.putImageData(out, 0, 0);
  const [mask, mk] = mkCanvas(); mk.fillStyle = '#fff'; fillHand(mk);
  const [hc, x] = mkCanvas();
  // soft shadow on the table (only outside the hand)
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.shadowColor = 'rgba(120,50,70,.32)'; x.shadowBlur = 48; x.shadowOffsetY = 26; x.shadowOffsetX = 12; x.drawImage(mask, 0, 0);
  x.shadowColor = 'transparent'; x.globalCompositeOperation = 'destination-out'; x.drawImage(mask, 0, 0); x.restore();
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(mc, 0, 0, SW, SH); x.restore();
  x.globalCompositeOperation = 'source-atop';
  // fingertips a little pinker, joints with fine creases, soft knuckles, faint tendons on the back of the hand
  for (const f of FINGERS) {
    const tg = x.createRadialGradient(f.ex, f.ey, 2, f.ex, f.ey, f.w * 0.75);
    tg.addColorStop(0, 'rgba(255,150,140,.14)'); tg.addColorStop(1, 'rgba(255,150,140,0)'); x.fillStyle = tg; x.fillRect(f.ex - f.w, f.ey - f.w, f.w * 2, f.w * 2);
    const nx = -f.dy, ny = f.dx, joints = f.name === 'thumb' ? [[0.45, 3]] : [[0.42, 3], [0.72, 2]];
    x.lineCap = 'round';
    for (const [k, cnt] of joints) for (let j = 0; j < cnt; j++) {
      const px = f.bx + f.dx * (f.len * k + (j - (cnt - 1) / 2) * 8), py = f.by + f.dy * (f.len * k + (j - (cnt - 1) / 2) * 8), hw = f.wm * (0.27 - Math.abs(j - (cnt - 1) / 2) * 0.05);
      x.strokeStyle = mixA(SKIN, SKIN_EDGE, 1, j === Math.floor(cnt / 2) ? .42 : .26); x.lineWidth = j === Math.floor(cnt / 2) ? 2.4 : 1.7;
      x.beginPath(); x.moveTo(px + nx * hw, py + ny * hw); x.quadraticCurveTo(px - f.dx * 6, py - f.dy * 6, px - nx * hw, py - ny * hw); x.stroke();
      // the skin is a touch lighter just above each crease, like a real joint
      x.strokeStyle = 'rgba(255,255,255,.16)'; x.lineWidth = 2; x.beginPath(); x.moveTo(px + nx * hw * .8 + f.dx * 3, py + ny * hw * .8 + f.dy * 3); x.quadraticCurveTo(px - f.dx * 3, py - f.dy * 3, px - nx * hw * .8 + f.dx * 3, py - ny * hw * .8 + f.dy * 3); x.stroke();
    }
    if (f.name !== 'thumb') {
      const kx = f.bx + f.dx * f.len * 0.04, ky = f.by + f.dy * f.len * 0.04;
      const kg = x.createRadialGradient(kx, ky, 2, kx, ky, f.wm * 0.6); kg.addColorStop(0, 'rgba(255,255,255,.13)'); kg.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = kg; x.fillRect(kx - f.wm, ky - f.wm, f.wm * 2, f.wm * 2);
      const sx = f.bx - f.dx * f.len * 0.1, sy = f.by - f.dy * f.len * 0.1;
      const sg = x.createRadialGradient(sx, sy, 2, sx, sy, f.wm * 0.55); sg.addColorStop(0, mixA(SKIN, SKIN_EDGE, 1, .16)); sg.addColorStop(1, mixA(SKIN, SKIN_EDGE, 1, 0));
      x.fillStyle = sg; x.fillRect(sx - f.wm, sy - f.wm, f.wm * 2, f.wm * 2);
    }
    if (f.name !== 'thumb') {
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.shadowColor = 'rgba(255,255,255,.17)'; x.shadowBlur = 22; x.shadowOffsetX = 10000; x.strokeStyle = '#000'; x.lineWidth = 14; x.lineCap = 'round';
      x.beginPath(); x.moveTo((f.bx - f.dx * 20) * SS - 10000, (f.by - f.dy * 20) * SS); x.lineTo((f.bx * 0.35 + PALM.x * 0.65) * SS - 10000, (f.by * 0.35 + 790 * 0.65) * SS); x.stroke(); x.restore();
    }
  }
  x.globalCompositeOperation = 'source-over';
  handCache = hc;
}

// ---------- nails ----------
const NAIL = '#FFE9E4', NAIL_EDGE = '#E5A8A0';
const NAIL_EXT = 0.46;                                   // how far the free edge grows past the fingertip (× finger width)
function nailExt(f, n) { return n.ext * f.w * NAIL_EXT; }
// a "squoval" nail like the photo: straight sides, a squared free edge with soft corners, a U at the cuticle
function nailShape(c, r, top, bot) {
  const k = r * 0.5, rb = r * 0.94;
  if (c.beginPath) c.beginPath();
  c.moveTo(-rb, bot - 6); c.lineTo(-r, top + k);
  c.quadraticCurveTo(-r, top + 2, -r + k, top); c.quadraticCurveTo(0, top - 3, r - k, top); c.quadraticCurveTo(r, top + 2, r, top + k);
  c.lineTo(rb, bot - 6); c.quadraticCurveTo(rb, bot + 6, 0, bot + 7); c.quadraticCurveTo(-rb, bot + 6, -rb, bot - 6); c.closePath();
}
// draws a nail in a local frame where -y points to the fingertip
function paintNail(c, n, r, top, bot, ext, i, t, art, opt = {}) {
  const nw = 2 * r, nl = bot - top;
  c.save(); c.shadowColor = 'rgba(120,50,40,.25)'; c.shadowBlur = opt.big ? 18 : 6; c.shadowOffsetY = opt.big ? 6 : 2; nailShape(c, r, top, bot); c.fillStyle = '#F2CFC6'; c.fill(); c.restore();
  c.save(); nailShape(c, r, top, bot); c.clip();
  if (n.color) {
    c.fillStyle = fancyFill(c, n.color, -r, top, r, bot); c.fillRect(-r - 2, top - 4, nw + 4, nl + 20);
    const sg = c.createLinearGradient(-r, 0, r, 0); sg.addColorStop(0, 'rgba(0,0,0,.22)'); sg.addColorStop(.3, 'rgba(0,0,0,0)'); sg.addColorStop(.75, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.25)');
    c.fillStyle = sg; c.fillRect(-r - 2, top - 4, nw + 4, nl + 20);
  } else {
    const ng = c.createLinearGradient(-r, 0, r, 0); ng.addColorStop(0, '#E9B3A9'); ng.addColorStop(.35, '#F8D9D2'); ng.addColorStop(.7, '#F6D3CB'); ng.addColorStop(1, '#E3A99F');
    c.fillStyle = ng; c.fillRect(-r - 2, top - 4, nw + 4, nl + 20);
    c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(0, bot + 2, r * 0.6, nl * 0.17, 0, Math.PI, 0); c.fill();
    const smile = top + Math.max(ext, 6) + r * 0.35;
    const wg = c.createLinearGradient(0, top, 0, smile); wg.addColorStop(0, '#FFFFFF'); wg.addColorStop(1, '#F5EFEA');
    c.fillStyle = wg; c.beginPath(); c.moveTo(-nw, top - 4); c.lineTo(nw, top - 4); c.lineTo(nw, smile - 4); c.quadraticCurveTo(0, smile + 10, -nw, smile - 4); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(160,110,100,.18)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-r, smile - 4); c.quadraticCurveTo(0, smile + 10, r, smile - 4); c.stroke();
  }
  if (art) c.drawImage(art, -r, top, nw, bot + 7 - top);
  const hg = c.createLinearGradient(-r, 0, r * 0.2, 0); hg.addColorStop(0, 'rgba(255,255,255,0)'); hg.addColorStop(.45, n.color ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.4)'); hg.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = hg; c.beginPath(); c.ellipse(-r * 0.3, (top + bot) / 2, r * 0.22, (bot - top) * 0.38, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(r * 0.25, top + r * 0.8, r * 0.12, r * 0.08, 0, 0, Math.PI * 2); c.fill();
  if (n.wet > 0) { c.globalAlpha = 0.2 + 0.18 * Math.sin(t / 160 + i); c.fillStyle = '#fff'; c.fillRect(-nw, top - 4, nw * 2, nl + ext + 20); c.globalAlpha = 1; }
  c.restore();
  c.strokeStyle = mixA(SKIN, SKIN_EDGE, 1, .55); c.lineWidth = opt.big ? 5 : 2.5; c.beginPath(); c.moveTo(-r - 1, bot - 6); c.quadraticCurveTo(-r, bot + 8, 0, bot + 9); c.quadraticCurveTo(r, bot + 8, r + 1, bot - 6); c.stroke();
  nailShape(c, r, top, bot); c.strokeStyle = n.color ? 'rgba(0,0,0,.18)' : 'rgba(200,130,120,.45)'; c.lineWidth = opt.big ? 3 : 1.6; c.stroke();
  if (n.filed >= 1 && !opt.big) { c.fillStyle = 'rgba(255,255,255,.95)'; c.font = '20px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('✦', r * 0.35, top + r * 0.9); }
  if (n.gems) for (const g of n.gems) emojiAt(c, g.e, g.x * nw * 0.35, g.y * nl * 0.35, opt.big ? 70 : 28);
}
function drawNail(c, f, n, i, t) {
  const nw = f.nw, nl = f.nl, ext = nailExt(f, n), r = nw / 2;
  c.save(); c.translate(f.nx, f.ny); c.rotate(Math.atan2(f.dy, f.dx) + Math.PI / 2);
  paintNail(c, n, r, -nl / 2 - ext, nl / 2 - 4, ext, i, t, artCv[i]);
  c.restore();
}

// ---------- nail art: targets to copy, one small canvas of art per nail ----------
const AW = 300, AH = 420;
const ART_POOL = [
  { base: '#F06292', pat: 'dots', pc: '#FFFFFF', st: ['🌸'] },
  { base: '#F44336', pat: null, st: ['💖', '💖'] },
  { base: '#BA68C8', pat: 'stripes', pc: '#FFFFFF', st: ['⭐'] },
  { base: '#FFD54F', pat: 'dots', pc: '#F44336', st: ['🍓'] },
  { base: '#4FC3F7', pat: 'glitter', pc: '#FFFFFF', st: ['🦋'] },
  { base: 'rainbow', pat: null, st: ['🦄'] },
  { base: 'gold', pat: 'hearts', pc: '#E91E63', st: ['💎'] },
  { base: '#81C784', pat: null, st: ['🐞', '🌼'] },
  { base: '#FF9800', pat: 'stripes', pc: '#FFFFFF', st: ['🍭'] },
  { base: '#E91E63', pat: 'glitter', pc: '#FFF59D', st: ['👑'] },
  { base: '#3F51B5', pat: 'dots', pc: '#FFFFFF', st: ['🌙', '⭐'] },
  { base: '#7B1FA2', pat: 'hearts', pc: '#F8BBD0', st: ['🎀'] },
];
const ART_STICKERS = ['🌸', '💖', '⭐', '🦋', '🍓', '🦄', '💎', '🐞', '🌼', '🍭', '👑', '🌙', '🎀', '🌈'];
const PAT_COLORS = ['#FFFFFF', '#F8BBD0', '#FFF59D', ...POLISH.slice(0, 9)];
const artCv = [], artCtx = [];
for (let i = 0; i < 5; i++) { const c = document.createElement('canvas'); c.width = AW; c.height = AH; artCv.push(c); artCtx.push(c.getContext('2d', { willReadFrequently: true })); }
function seeded(seed) { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
function heartPath(c, x, y, s) { c.moveTo(x, y + s); c.bezierCurveTo(x - s * 1.6, y - s * .2, x - s * .9, y - s * 1.5, x, y - s * .5); c.bezierCurveTo(x + s * .9, y - s * 1.5, x + s * 1.6, y - s * .2, x, y + s); }
function starPath(c, x, y, s) { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? s * .35 : s; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); }
function drawPattern(ctx, kind, color, rnd = Math.random) {
  ctx.save(); ctx.fillStyle = color; ctx.strokeStyle = color;
  if (kind === 'dots') { for (let y = 34, row = 0; y < AH; y += 56, row++) for (let x = row % 2 ? 54 : 28; x < AW; x += 52) { ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill(); } }
  else if (kind === 'stripes') { ctx.lineWidth = 18; ctx.lineCap = 'round'; for (let i = -440; i < 340; i += 58) { ctx.beginPath(); ctx.moveTo(i, -10); ctx.lineTo(i + 440, AH + 10); ctx.stroke(); } }
  else if (kind === 'hearts') { for (let y = 40, row = 0; y < AH; y += 62, row++) for (let x = row % 2 ? 60 : 30; x < AW; x += 60) { ctx.beginPath(); heartPath(ctx, x, y, 13); ctx.fill(); } }
  else if (kind === 'glitter') { for (let i = 0; i < 90; i++) { const x = rnd() * AW, y = rnd() * AH, s = 4 + rnd() * 10; ctx.globalAlpha = .55 + rnd() * .45; ctx.fillStyle = rnd() < .6 ? color : '#FFFFFF'; ctx.beginPath(); starPath(ctx, x, y, s); ctx.fill(); } }
  ctx.restore();
}
function drawSticker(ctx, e, x, y) { ctx.save(); emojiAt(ctx, e, x, y, 74); ctx.restore(); }
const targetCache = {};
function targetArt(idx) {
  if (targetCache[idx]) return targetCache[idx];
  const T = ART_POOL[idx], cv = document.createElement('canvas'); cv.width = AW; cv.height = AH; const c = cv.getContext('2d');
  if (T.pat) drawPattern(c, T.pat, T.pc, seeded(idx + 7));
  const pos = T.st.length === 1 ? [[150, 160]] : [[150, 110], [150, 290]];
  T.st.forEach((e, k) => drawSticker(c, e, pos[k][0], pos[k][1]));
  return targetCache[idx] = cv;
}
function artMatch(i) {
  const n = S.nails[i], T = ART_POOL[S.targets[i]];
  const baseOk = n.color === T.base, patOk = !T.pat || n.art.pats.includes(T.pat), stOk = T.st.every(e => n.art.stickers.some(s => s.e === e));
  return { baseOk, patOk, stOk, all: baseOk && patOk && stOk };
}
function saveArt(i) { saveTimers['art' + i] && clearTimeout(saveTimers['art' + i]); saveTimers['art' + i] = setTimeout(() => { try { localStorage.setItem('qamar-nailpng-' + i, artCv[i].toDataURL('image/png')); } catch {} }, 900); }
function loadArt(i) { try { const u = localStorage.getItem('qamar-nailpng-' + i); if (!u) return; const im = new Image(); im.onload = () => { artCtx[i].drawImage(im, 0, 0); redraw(); }; im.src = u; } catch {} }
function clearArt(i) { artCtx[i].clearRect(0, 0, AW, AH); S.nails[i].art = { pats: [], stickers: [], matched: false }; try { localStorage.removeItem('qamar-nailpng-' + i); } catch {} }
function pickTargets() { const pool = ART_POOL.map((_, k) => k); const out = []; while (out.length < 5) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); return out; }

// ---------- the hand's state ----------
let S = null;
function newHandState() {
  const dirt = [];
  const spots = [[447, 697], [585, 719], [359, 736], [518, 631], [315, 433], [458, 345], [670, 367], [188, 560], [909, 689]];
  for (const [x, y] of spots) dirt.push({ x: x + (Math.random() - .5) * 30, y: y + (Math.random() - .5) * 30, r: 26 + Math.random() * 18, o: 1, seed: Math.random() * 10 });
  return { dirt, cream: [], creamUsed: 0, nails: FINGERS.map(() => ({ ext: 1, filed: 0, color: null, wet: 0, gems: [], ring: null, art: { pats: [], stickers: [], matched: false } })), said: {}, targets: pickTargets() };
}
S = loadJSON('qamar-salon', null);
if (!S || !S.nails || S.nails.length !== 5) S = newHandState();
if (!LOOK) LOOK = S.look || { skin: 1, build: 1 };
if (!S.targets) S.targets = pickTargets();
S.nails.forEach(n => { if (!n.art) n.art = { pats: [], stickers: [], matched: false }; });
for (let i = 0; i < 5; i++) loadArt(i);
function saveSalon() { saveSoon('qamar-salon', () => S); saveSoon('qamar-look', () => LOOK); }
applyLook();

// ---------- nails room ----------
function nailAt(x, y) {
  let best = -1, bd = 1e9;
  FINGERS.forEach((f, i) => {
    const ext = nailExt(f, S.nails[i]);
    const d = distSeg(x, y, f.nx - f.dx * f.nl * 0.3, f.ny - f.dy * f.nl * 0.3, f.tx + f.dx * ext, f.ty + f.dy * ext);
    if (d < f.w * 0.62 && d < bd) { bd = d; best = i; }
  });
  return best;
}
function distSeg(px, py, ax, ay, bx, by) { const vx = bx - ax, vy = by - ay, l = vx * vx + vy * vy, t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / l)); return Math.hypot(px - ax - vx * t, py - ay - vy * t); }
function fingerAt(x, y) { let best = -1, bd = 1e9; FINGERS.forEach((f, i) => { const d = distSeg(x, y, f.bx, f.by, f.ex, f.ey); if (d < f.w * 0.6 && d < bd) { bd = d; best = i; } }); return best; }
function onHand(x, y) { return !!handPath2D && hitCtx.isPointInPath(handPath2D, x, y); }
let dryerOn = false;
function drawTargetCard(c, t, hot) {
  const X = 862, Y = 26, Wd = 312, Hd = 150;
  c.save();
  c.shadowColor = 'rgba(150,40,90,.25)'; c.shadowBlur = 16; c.shadowOffsetY = 6;
  rrect(c, X, Y, Wd, Hd, 26); c.fillStyle = '#fff'; c.fill(); c.shadowColor = 'transparent';
  rrect(c, X + 9, Y + 9, Wd - 18, Hd - 18, 20); c.strokeStyle = hot ? '#EC407A' : '#F8BBD0'; c.lineWidth = 5; c.setLineDash([2, 9]); c.lineCap = 'round'; c.stroke(); c.setLineDash([]);
  if (hot) { c.globalAlpha = .55 + .45 * Math.abs(Math.sin(t / 400)); rrect(c, X + 9, Y + 9, Wd - 18, Hd - 18, 20); c.strokeStyle = '#EC407A'; c.lineWidth = 3; c.stroke(); c.globalAlpha = 1; }
  for (let k = 0; k < 5; k++) {
    const i = 4 - k, T = ART_POOL[S.targets[i]], cx = X + 46 + k * 55, cy = Y + 78;
    c.save(); c.translate(cx, cy);
    paintNail(c, { color: T.base, ext: 1, wet: 0, filed: 0, gems: [] }, 17, -36, 28, 10, i, t, targetArt(S.targets[i]));
    c.restore();
    if (S.nails[i].art.matched) { c.fillStyle = '#4CAF50'; c.beginPath(); c.arc(cx + 14, cy - 34, 11, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx + 8, cy - 34); c.lineTo(cx + 13, cy - 29); c.lineTo(cx + 21, cy - 39); c.stroke(); }
  }
  c.restore();
}
function drawHand(c, t) {
  if (!handCache) buildHand();
  c.save(); c.scale(1 / SS, 1 / SS); c.drawImage(handCache, 0, 0); c.restore();
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const soft = Math.min(1, S.creamUsed / 30);
  if (soft > 0) { const g = c.createRadialGradient(PALM.x, PALM.y - 40, 10, PALM.x, PALM.y - 40, 300); g.addColorStop(0, `rgba(255,255,255,${0.3 * soft})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(PALM.x, PALM.y - 40, 300, 300, 0, 0, Math.PI * 2); c.fill(); }
  FINGERS.forEach((f, i) => {
    const r = S.nails[i].ring; if (!r) return;
    const k = f.name === 'thumb' ? 0.35 : 0.3, px = f.bx + f.dx * f.len * k, py = f.by + f.dy * f.len * k, nx = -f.dy, ny = f.dx, h = f.w * 0.56;
    c.lineCap = 'round';
    c.strokeStyle = '#C79100'; c.lineWidth = 17; c.beginPath(); c.moveTo(px + nx * h, py + ny * h); c.lineTo(px - nx * h, py - ny * h); c.stroke();
    c.strokeStyle = '#FFD54F'; c.lineWidth = 11; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(px + nx * h * .8 - f.dx * 3, py + ny * h * .8 - f.dy * 3); c.lineTo(px - nx * h * .8 - f.dx * 3, py - ny * h * .8 - f.dy * 3); c.stroke();
    const gg = c.createRadialGradient(px - 4, py - 4, 2, px, py, 16); gg.addColorStop(0, '#fff'); gg.addColorStop(.35, r); gg.addColorStop(1, darken(r, .35));
    c.fillStyle = gg; c.strokeStyle = '#FFE082'; c.lineWidth = 4; c.beginPath(); c.arc(px, py, 15, 0, Math.PI * 2); c.fill(); c.stroke();
  });
  FINGERS.forEach((f, i) => drawNail(c, f, S.nails[i], i, t));
  for (const d of S.dirt) {
    if (d.o <= 0.02) continue;
    const mud = LOOK.skin >= 3 ? '201,176,138' : '125,95,70';
    for (let k = 0; k < 4; k++) {
      const a = d.seed + k * 1.6, px = d.x + Math.cos(a) * d.r * .4, py = d.y + Math.sin(a) * d.r * .35, rr = d.r * (0.7 + 0.12 * (k % 3));
      const g = c.createRadialGradient(px, py, 1, px, py, rr); g.addColorStop(0, `rgba(${mud},${0.55 * d.o})`); g.addColorStop(.6, `rgba(${mud},${0.32 * d.o})`); g.addColorStop(1, `rgba(${mud},0)`);
      c.fillStyle = g; c.beginPath(); c.arc(px, py, rr, 0, Math.PI * 2); c.fill();
    }
  }
  S.cream = S.cream.filter(b => t - b.t < 2600);
  for (const b of S.cream) {
    const a = 1 - (t - b.t) / 2600;
    c.globalAlpha = Math.min(1, a * 1.4); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(b.x, b.y, b.r * (0.7 + 0.3 * a), 0, Math.PI * 2); c.fill();
    c.globalAlpha = a * .6; c.fillStyle = '#FCE4EC'; c.beginPath(); c.arc(b.x - b.r * .25, b.y - b.r * .25, b.r * .35, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
  }
}
function updateNailBar() {
  const bar = document.getElementById('sNails'); if (!bar) return;
  S.nails.forEach((n, i) => { const el = bar.children[i]; if (!el) return; el.style.background = n.color ? swatchBg(n.color) : ''; el.style.borderColor = n.color ? '#fff' : ''; });
}
const NAIL_TOOLS = [
  { id: 'sponge', ico: '🧽', name: 'إسفنجة' }, { id: 'clipper', ico: '✂️', name: 'قص' },
  { id: 'file', name: 'مبرد' },
  { id: 'cream', ico: '🧴', name: 'كريم' }, { id: 'polish', ico: '💅', name: 'مناكير' }, { id: 'dryer', ico: '💨', name: 'مجفف' },
  { id: 'art', name: 'رسم' }, { id: 'gem', name: 'زينة' }, { id: 'ring', name: 'خاتم' },
];
defineRoom('nails', {
  tab: 'nails', tool: 'sponge', tools: NAIL_TOOLS, polishColor: POLISH[0],
  bottom() { return ['polish', 'art'].includes(this.tool) ? POLISH.map(c => ({ type: 'color', value: c, on: c === this.polishColor })) : []; },
  pick(it) { this.polishColor = it.value; if (this.tool !== 'art') this.tool = 'polish'; markTool(); pop(880); },
  buildSide() {
    const bar = document.createElement('div'); bar.id = 'sNails'; for (let i = 0; i < 5; i++) bar.appendChild(document.createElement('i')); sSideEl.appendChild(bar);
    spacer();
    sideBtn({ id: 'look', name: 'شكل اليد' }, openLook);
    sideBtn({ id: 'newhand', icon: 'reset', name: 'يد جديدة' }, () => askKid(() => { S = newHandState(); for (let i = 0; i < 5; i++) clearArt(i); sParts = []; saveSalon(); setSTool('sponge'); star('🖐️'); pop(500); setTimeout(() => pop(800), 120); redraw(); }));
    updateNailBar();
  },
  draw(c, t) {
    drawBg(c, 'nails');
    const a = lifeHandAngle(t); if (a) { c.save(); c.translate(560, 980); c.rotate(a); c.translate(-560, -980); }
    drawHand(c, t); if (a) c.restore();
    drawTargetCard(c, t, this.tool === 'art');
  },
  after() { updateNailBar(); },
  animating() { return S.cream.length || S.nails.some(n => n.wet > 0) || dryerOn; },
  down(x, y) {
    const snap = () => JSON.stringify(S.nails) + S.dirt.map(d => d.o.toFixed(2)).join() + S.creamUsed, before = snap();
    if (this.tool === 'dryer') dryerOn = true; if (this.tool === 'cream' && onHand(x, y)) snd.squeeze(); this.use(x, y, true);
    // a tap that does nothing tickles the hand
    if (onHand(x, y) && this.tool !== 'dryer' && this.tool !== 'art' && before === snap()) lifeReact('wiggle');
  },
  move(x, y) { this.use(x, y, false); },
  up(e, left) { if (!left) dryerOn = false; saveSalon(); },
  use(x, y, isDown) {
    const t0 = performance.now(), tool = this.tool;
    if (tool === 'sponge') {
      let hit = false;
      for (const d of S.dirt) if (d.o > 0 && Math.hypot(x - d.x, y - d.y) < d.r + 34) { d.o = Math.max(0, d.o - 0.09); hit = true; }
      if (onHand(x, y) && Math.random() < .6) sParts.push({ k: 'bubble', x: x + (Math.random() - .5) * 50, y: y + (Math.random() - .5) * 40, vx: (Math.random() - .5) * .8, vy: -.6 - Math.random(), r: 8 + Math.random() * 14, t0, life: 900 });
      if (hit) throttled(snd.bubble, 70);
      if (S.dirt.every(d => d.o <= 0.05)) { S.dirt.forEach(d => d.o = 0); cheer(S, 'clean', 'واو! صارت يدك نظيفة!', '🫧'); }
    } else if (tool === 'clipper') {
      const i = nailAt(x, y);
      if (i >= 0 && S.nails[i].ext > 0.3) {
        const f = FINGERS[i], n = S.nails[i], tipx = f.tx + f.dx * nailExt(f, n), tipy = f.ty + f.dy * nailExt(f, n);
        n.ext = 0.1; snd.snip();
        sParts.push({ k: 'clip', x: tipx, y: tipy, vx: (Math.random() - .5) * 3, vy: -2, g: .35, t0, life: 1400 });
        if (S.nails.every(m => m.ext <= 0.3)) cheer(S, 'clip', 'شاطرة! قصيتي أظافرك كلها!', '✂️');
      }
    } else if (tool === 'file') {
      const i = nailAt(x, y);
      if (i >= 0) {
        const n = S.nails[i]; n.filed = Math.min(1, n.filed + 0.08); throttled(snd.file, 110);
        if (n.filed >= 1 && !n.filedDone) { n.filedDone = 1; sparkleAt(FINGERS[i].ex, FINGERS[i].ey); chime(); }
        if (S.nails.every(m => m.filed >= 1)) cheer(S, 'file', 'يا سلام! أظافر ناعمة ولامعة!');
      }
    } else if (tool === 'cream') {
      if (onHand(x, y)) {
        const last = S.cream[S.cream.length - 1];
        if (isDown || !last || Math.hypot(x - last.x, y - last.y) > 22) { S.cream.push({ x, y, r: 20 + Math.random() * 14, t: t0 }); S.creamUsed++; throttled(snd.squish, 140); }
        if (S.creamUsed > 30) cheer(S, 'cream', 'يدك ناعمة مرة يا قموري!', '🧴');
      }
    } else if (tool === 'polish' && isDown) {
      const i = nailAt(x, y);
      if (i >= 0) {
        const n = S.nails[i]; n.color = this.polishColor; n.wet = 1; snd.polish(); sparkleAt(FINGERS[i].nx, FINGERS[i].ny, '✨', 4);
        if (S.nails.every(m => m.color) && !S.said.party) { S.said.party = 1; setTimeout(() => celebrate({ show: 'أظافر تجنن!', say: 'واو! أظافرك تجنن يا قموري! إنتي أحلى بنت!' }), 500); }
        saveSalon();
      }
    } else if (tool === 'dryer') {
      for (let k = 0; k < 2; k++) sParts.push({ k: 'wind', x: x - 60 + Math.random() * 30, y: y + (Math.random() - .5) * 80, vx: 3 + Math.random() * 2, vy: -.4, t0, life: 600 });
      FINGERS.forEach((f, i) => { const n = S.nails[i]; if (n.wet > 0 && Math.hypot(x - f.nx, y - f.ny) < 170) { n.wet = Math.max(0, n.wet - 0.05); if (n.wet === 0) { sparkleAt(f.nx, f.ny, '✨', 5); chime(); } } });
      throttled(snd.wind, 100);
      if (S.nails.every(n => n.color && n.wet === 0)) cheer(S, 'dry', 'نشفت المناكير! حلوة مرة!', '💨');
    } else if (tool === 'art' && isDown) {
      const i = nailAt(x, y);
      if (i >= 0) { pop(900); setTimeout(() => pop(1300), 80); showRoom('nailart', i); }
    } else if (tool === 'gem' && isDown) {
      const i = nailAt(x, y);
      if (i >= 0 && S.nails[i].gems.length < 3) {
        const f = FINGERS[i], ang = Math.atan2(f.dy, f.dx) + Math.PI / 2, lx = x - f.nx, ly = y - f.ny;
        const rx = (lx * Math.cos(-ang) - ly * Math.sin(-ang)) / (f.nw * 0.35), ry = (lx * Math.sin(-ang) + ly * Math.cos(-ang)) / (f.nl * 0.35);
        S.nails[i].gems.push({ e: ['⭐', '💖', '🌸', '💎', '🦋', '✨'][Math.floor(Math.random() * 6)], x: Math.max(-1, Math.min(1, rx)), y: Math.max(-1.6, Math.min(1, ry)) });
        snd.gem(); sparkleAt(x, y, '✨', 3); saveSalon();
      }
    } else if (tool === 'ring' && isDown) {
      const i = fingerAt(x, y) >= 0 ? fingerAt(x, y) : nailAt(x, y);
      if (i >= 0) { const n = S.nails[i]; n.ring = n.ring ? null : ['#E91E63', '#4FC3F7', '#81C784', '#BA68C8', '#FFD54F'][Math.floor(Math.random() * 5)]; if (n.ring) { snd.ring(); sparkleAt(FINGERS[i].bx + FINGERS[i].dx * FINGERS[i].len * .3, FINGERS[i].by + FINGERS[i].dy * FINGERS[i].len * .3, '💫', 4); } else pop(400); saveSalon(); }
    }
  },
  hint() {
    if (S.dirt.some(d => d.o > 0.05)) return 'sponge';
    if (S.nails.some(n => n.ext > 0.3)) return 'clipper';
    if (S.nails.some(n => n.filed < 1)) return 'file';
    if (S.creamUsed < 30) return 'cream';
    if (S.nails.some(n => !n.color)) return 'polish';
    if (S.nails.some(n => n.wet > 0)) return 'dryer';
    if (S.nails.some(n => !n.art.matched)) return 'art';
    if (S.nails.every(n => !n.gems.length)) return 'gem';
    if (S.nails.every(n => !n.ring)) return 'ring';
    return null;
  },
});

// ---------- nail art zoom: one nail, big, with the design to copy beside it ----------
const ZX = 400, ZY = 400, ZK = 1.58;
const bigNailPath = new Path2D(); nailShape(bigNailPath, 150, -210, 203);
const ART_TOOLS = [
  { id: 'polish', name: 'لون' }, { id: 'brush', icon: 'brush2', name: 'قلم' },
  { id: 'dots', svg: '<svg viewBox="0 0 100 100"><rect x="14" y="14" width="72" height="72" rx="20" fill="#F8BBD0"/><circle cx="32" cy="34" r="9" fill="#fff"/><circle cx="62" cy="34" r="9" fill="#fff"/><circle cx="47" cy="58" r="9" fill="#fff"/><circle cx="30" cy="76" r="7" fill="#fff"/><circle cx="66" cy="76" r="7" fill="#fff"/></svg>', name: 'نقط' },
  { id: 'stripes', svg: '<svg viewBox="0 0 100 100"><rect x="14" y="14" width="72" height="72" rx="20" fill="#CE93D8"/><g stroke="#fff" stroke-width="9" stroke-linecap="round"><path d="M20 70 L50 20 M38 86 L80 24 M62 90 L86 56"/></g></svg>', name: 'خطوط' },
  { id: 'hearts', svg: '<svg viewBox="0 0 100 100"><rect x="14" y="14" width="72" height="72" rx="20" fill="#FFF59D"/><g fill="#E91E63"><path d="M34 44 c-8-10-22 0-12 12 l12 12 l12-12 c10-12-4-22-12-12z"/><path d="M66 60 c-7-9-19 0-10 10 l10 10 l10-10 c9-10-3-19-10-10z"/></g></svg>', name: 'قلوب' },
  { id: 'glitter', name: 'لمعة' }, { id: 'sticker', icon: 'flower', name: 'ستكرات' },
  { id: 'undo', name: 'تراجع' }, { id: 'clear', icon: 'sponge', name: 'مسح' },
];
defineRoom('nailart', {
  tab: 'nails', tool: 'polish', tools: ART_TOOLS, i: 0, color: '#FFFFFF', sticker: ART_STICKERS[0], undo: [], last: null,
  enter(i) { this.i = i; this.undo = []; this.tool = 'polish'; this.color = ART_POOL[S.targets[i]].pc || '#FFFFFF'; this.sticker = ART_POOL[S.targets[i]].st[0]; },
  bottom() {
    if (this.tool === 'polish') return POLISH.map(c => ({ type: 'color', value: c, on: c === ROOMS.nails.polishColor }));
    if (['brush', 'dots', 'stripes', 'hearts', 'glitter'].includes(this.tool)) return PAT_COLORS.map(c => ({ type: 'color', value: c, on: c === this.color }));
    if (this.tool === 'sticker') return ART_STICKERS.map(e => ({ type: 'emoji', value: e, on: e === this.sticker }));
    return [];
  },
  pick(it) { if (this.tool === 'polish') ROOMS.nails.polishColor = it.value; else if (it.type === 'emoji') this.sticker = it.value; else this.color = it.value; pop(880); },
  onTool(id) {
    if (id === 'undo') { const u = this.undo.pop(); if (u) { artCtx[this.i].putImageData(u.img, 0, 0); S.nails[this.i].art = u.art; S.nails[this.i].color = u.color; pop(330); saveArt(this.i); saveSalon(); } this.tool = this.undo.length ? 'brush' : 'polish'; markTool(); buildBottom(); }
    if (id === 'clear') { this.snap(); clearArt(this.i); pop(300); setTimeout(() => pop(600), 100); star('✨'); saveSalon(); this.tool = 'polish'; markTool(); buildBottom(); }
  },
  buildSide() {
    const b = sideBtn({ id: 'back', name: 'رجوع' }, () => { pop(700); showRoom('nails'); setSTool('art'); }); b.style.background = '#E3F2FD';
    spacer();
    sideBtn({ id: 'next', icon: 'nextnail', name: 'الظفر الثاني' }, () => { const order = [1, 2, 3, 4, 0, 1, 2, 3, 4]; let nxt = order[this.i + 1]; for (let k = 0; k < 5; k++) { const c = order[this.i + 1 + k]; if (!S.nails[c].art.matched) { nxt = c; break; } } pop(900); showRoom('nailart', nxt); });
  },
  snap() { this.undo.push({ img: artCtx[this.i].getImageData(0, 0, AW, AH), art: JSON.parse(JSON.stringify(S.nails[this.i].art)), color: S.nails[this.i].color }); if (this.undo.length > 8) this.undo.shift(); },
  toArt(x, y) { return [(x - ZX) / ZK, (y - ZY) / ZK]; },
  inNail(lx, ly) { return hitCtx.isPointInPath(bigNailPath, lx, ly); },
  down(x, y) {
    const [lx, ly] = this.toArt(x, y); if (!this.inNail(lx, ly)) return;
    const i = this.i, n = S.nails[i], ax = lx + 150, ay = ly + 210, tool = this.tool;
    if (tool === 'polish') { this.snap(); n.color = ROOMS.nails.polishColor; n.wet = 0; snd.polish(); sparkleAt(x, y, '✨', 4); }
    else if (tool === 'brush') { this.snap(); this.last = [ax, ay]; this.stroke(ax, ay); }
    else if (['dots', 'stripes', 'hearts', 'glitter'].includes(tool)) { this.snap(); this.clipArt(() => drawPattern(artCtx[i], tool, this.color)); if (!n.art.pats.includes(tool)) n.art.pats.push(tool); snd.tada(); sparkleAt(x, y, '✨', 8); }
    else if (tool === 'sticker') { this.snap(); drawSticker(artCtx[i], this.sticker, ax, ay); n.art.stickers.push({ e: this.sticker, x: ax, y: ay }); snd.gem(); sparkleAt(x, y, '✨', 4); }
    else return;
    this.changed();
  },
  move(x, y) {
    if (this.tool !== 'brush' || !this.last) return;
    const [lx, ly] = this.toArt(x, y); const ax = lx + 150, ay = ly + 210;
    this.stroke(ax, ay); throttled(snd.brush, 120);
  },
  up() { if (this.last) { this.last = null; this.changed(); } },
  clipArt(fn) { const c = artCtx[this.i]; c.save(); c.translate(150, 210); nailShape(c, 150, -210, 203); c.clip(); c.translate(-150, -210); fn(); c.restore(); },
  stroke(ax, ay) {
    const c = artCtx[this.i], [px, py] = this.last;
    this.clipArt(() => { c.strokeStyle = this.color; c.lineWidth = 22; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(px, py); c.lineTo(ax + 0.01, ay); c.stroke(); });
    this.last = [ax, ay];
  },
  changed() {
    const i = this.i, n = S.nails[i], m = artMatch(i);
    if (m.all && !n.art.matched) {
      n.art.matched = true; sparkleAt(ZX, ZY, '⭐', 16); sparkleAt(990, 380, '✨', 10); snd.tada();
      if (S.nails.every(k => k.art.matched)) { if (!S.said.artAll) { S.said.artAll = 1; setTimeout(() => celebrate({ show: 'كل الأظافر تجنن!', say: 'واو! كل أظافرك صارت تجنن!' }), 400); } }
      else { setTimeout(() => say('شاطرة! سويتي زيها بالضبط!'), 250); }
    }
    saveArt(i); saveSalon(); updateHint();
  },
  hint() {
    const m = artMatch(this.i), T = ART_POOL[S.targets[this.i]];
    if (m.all) return 'back';
    if (!m.baseOk) return 'polish';
    if (!m.patOk) return T.pat;
    return 'sticker';
  },
  draw(c, t) {
    drawBg(c, 'nailart');
    const i = this.i, n = S.nails[i], T = ART_POOL[S.targets[i]], m = artMatch(i);
    // the fingertip, big
    c.save(); c.translate(ZX, ZY); c.scale(ZK, ZK);
    const g = c.createLinearGradient(-200, 0, 200, 0); g.addColorStop(0, mix(SKIN, SKIN_EDGE, .45)); g.addColorStop(.3, SKIN); g.addColorStop(.75, SKIN); g.addColorStop(1, mix(SKIN, SKIN_EDGE, .6));
    c.save(); c.shadowColor = 'rgba(120,50,70,.3)'; c.shadowBlur = 30; c.shadowOffsetY = 14; rrect(c, -195, -330, 390, 700, 170); c.fillStyle = g; c.fill(); c.restore();
    c.strokeStyle = mixA(SKIN, SKIN_EDGE, 1, .5); c.lineWidth = 2; c.lineCap = 'round';
    for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(-120 + j * 6, 300 + j * 14); c.quadraticCurveTo(0, 318 + j * 14, 120 - j * 6, 300 + j * 14); c.stroke(); }
    paintNail(c, n, 150, -210, 203, n.ext > .3 ? 110 : 20, i, t, artCv[i], { big: true });
    c.restore();
    // the design to copy
    const X = 760, Y = 40, Wd = 400, Hd = 720;
    c.save(); c.shadowColor = 'rgba(150,40,90,.22)'; c.shadowBlur = 18; c.shadowOffsetY = 6; rrect(c, X, Y, Wd, Hd, 30); c.fillStyle = '#fff'; c.fill(); c.restore();
    rrect(c, X + 10, Y + 10, Wd - 20, Hd - 20, 24); c.strokeStyle = m.all ? '#4CAF50' : '#F8BBD0'; c.lineWidth = 5; c.setLineDash([2, 9]); c.lineCap = 'round'; c.stroke(); c.setLineDash([]);
    emojiAt(c, m.all ? '🎉' : '👀', X + Wd / 2, Y + 62, 54);
    c.save(); c.translate(X + Wd / 2, Y + 400); c.scale(.78, .78);
    paintNail(c, { color: T.base, ext: 1, wet: 0, filed: 0, gems: [] }, 150, -210, 203, 110, i, t, targetArt(S.targets[i]), { big: true });
    c.restore();
    // which steps are done: colour · pattern · stickers
    const steps = [[m.baseOk, '💅'], [T.pat ? m.patOk : true, T.pat ? { dots: '⚪', stripes: '〰️', hearts: '💕', glitter: '✨' }[T.pat] : '✨'], [m.stOk, T.st[0]]];
    steps.forEach(([ok, e], k) => { const cx = X + 80 + k * 120, cy = Y + Hd - 62; c.beginPath(); c.arc(cx, cy, 34, 0, Math.PI * 2); c.fillStyle = ok ? '#C8F7C5' : '#FFF3F8'; c.fill(); c.strokeStyle = ok ? '#4CAF50' : '#F8BBD0'; c.lineWidth = 4; c.stroke(); emojiAt(c, e, cx, cy, 34); if (ok) { c.fillStyle = '#4CAF50'; c.beginPath(); c.arc(cx + 24, cy - 24, 12, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx + 18, cy - 24); c.lineTo(cx + 23, cy - 19); c.lineTo(cx + 31, cy - 30); c.stroke(); } });
    if (m.all) { c.globalAlpha = .6 + .4 * Math.abs(Math.sin(t / 300)); emojiAt(c, '⭐', ZX - 230, ZY - 300, 60); emojiAt(c, '⭐', ZX + 240, ZY - 260, 60); emojiAt(c, '✨', ZX + 250, ZY + 300, 56); c.globalAlpha = 1; }
  },
  animating(t) { return S.nails[this.i].art.matched; },
});

// ---------- the look panel (skin tone + hand build) ----------
const lookEl = document.getElementById('look');
const skinRow = document.getElementById('lookSkins'), buildRow = document.getElementById('lookBuilds');
SKINS.forEach(([fill, edge], i) => {
  const b = document.createElement('button'); b.className = 'lsw'; b.style.background = fill; b.style.borderColor = edge;
  b.onpointerdown = e => { e.preventDefault(); LOOK.skin = i; applyLook(); markLook(); saveSalon(); pop(700 + i * 60); redraw(); };
  skinRow.appendChild(b);
});
BUILDS.forEach((bd, i) => {
  const b = document.createElement('button'); b.className = 'lbuild';
  const w = [9, 12, 16][i], pw = [20, 23, 27][i];
  b.innerHTML = `<svg viewBox="0 0 80 80"><g fill="#F6C9A8" stroke="#C98B6B" stroke-width="3" stroke-linecap="round"><ellipse cx="40" cy="54" rx="${pw}" ry="18"/></g><g stroke="#C98B6B" stroke-linecap="round" stroke-width="${w + 4}"><path d="M28 44 L24 20 M37 40 L36 13 M46 41 L48 15 M54 46 L58 25 M22 56 L10 46"/></g><g stroke="#F6C9A8" stroke-linecap="round" stroke-width="${w}"><path d="M28 44 L24 20 M37 40 L36 13 M46 41 L48 15 M54 46 L58 25 M22 56 L10 46"/></g><ellipse cx="40" cy="54" rx="${pw - 3}" ry="15" fill="#F6C9A8"/></svg>`;
  b.onpointerdown = e => { e.preventDefault(); LOOK.build = i; applyLook(); markLook(); saveSalon(); pop([520, 660, 440][i]); redraw(); };
  buildRow.appendChild(b);
});
function markLook() { skinRow.querySelectorAll('.lsw').forEach((b, i) => b.classList.toggle('on', i === LOOK.skin)); buildRow.querySelectorAll('.lbuild').forEach((b, i) => b.classList.toggle('on', i === LOOK.build)); }
function openLook() { markLook(); lookEl.hidden = false; pop(800); }
document.getElementById('lookOk').onclick = () => { lookEl.hidden = true; pop(1000); };
lookEl.addEventListener('pointerdown', e => { if (e.target === lookEl) lookEl.hidden = true; });

// ---------- opening, closing, fitting ----------
function fitSalon() {
  fitScale();
  const st = document.getElementById('sStage'), cs = getComputedStyle(st), bd = document.getElementById('sBoard');
  const w = st.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), h = st.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const portrait = matchMedia('(orientation: portrait)').matches;
  for (const el of [sToolsEl, sSideEl]) { el.style.zoom = 1; if (!portrait) { const need = el.scrollHeight, have = el.clientHeight; if (need > have + 1) el.style.zoom = Math.max(.5, have / need); } }
  const bw = Math.max(60, Math.min(w, h * 1.5)); bd.style.width = bw + 'px'; bd.style.height = bw / 1.5 + 'px';
}
// the portrait scale is chosen for both screens at once, so the salon is measured even while it is closed
function measureSalonK(search) {
  const wasHidden = salonEl.hidden;
  if (wasHidden) { salonEl.hidden = false; salonEl.style.visibility = 'hidden'; }
  const built = !!sToolsEl.children.length, keepRoom = room, keepId = roomId, keepTool = ROOMS.nails.tool;
  if (!built) { room = ROOMS.nails; roomId = 'nails'; ROOMS.nails.tool = 'polish'; buildTools(); buildBottom(); buildSide(); }
  const k = search(salonEl, ['sTools', 'sPolish', 'sSide'].map(i => document.getElementById(i)), document.getElementById('sStage'));
  if (!built) { sToolsEl.innerHTML = ''; sBottomEl.innerHTML = ''; sSideEl.innerHTML = ''; room = keepRoom; roomId = keepId; ROOMS.nails.tool = keepTool; }
  if (wasHidden) { salonEl.hidden = true; salonEl.style.visibility = ''; }
  return k;
}
function openSalon(which) {
  salonEl.hidden = false;
  let last = which; if (!last) { try { last = localStorage.getItem('kidcolor-room'); } catch {} }
  if (!last || !ROOMS[last] || last === 'color') last = 'nails';
  showRoom(last); pop(700); setTimeout(() => pop(1050), 110);
}
function closeSalon() { goHome(); }
window.salonReady = true; fitBoard();
addEventListener('resize', () => { if (!salonEl.hidden) { fitSalon(); redraw(); } });
if (window.ResizeObserver) new ResizeObserver(() => { if (!salonEl.hidden) fitSalon(); }).observe(document.getElementById('sStage'));
