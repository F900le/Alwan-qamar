
// ===================================================================
//  customers.js — who sits in the salon chair: Qamar, the cat, the bunny, the lion, Dad or Mum
//  (Mum's and Dad's faces are photos picked on the device, fitted into an oval, kept only here)
// ===================================================================
const custEl = document.getElementById('cust'), custRow = document.getElementById('custRow');
const CUST_SAY = { girl: 'قمر', cat: 'قطة', bunny: 'أرنب', lion: 'أسد', dad: 'بابا', mom: 'ماما' };
const CUST_NAME = { girl: 'قمر', cat: 'القطوة', bunny: 'الأرنب', lion: 'الأسد', dad: 'بابا', mom: 'ماما' };
const CUST_HI = { girl: 'هلا قموري!', cat: 'جات القطوة!', bunny: 'جا الأرنب!', lion: 'جا الأسد!', dad: 'هلا بابا!', mom: 'هلا ماما!' };
function custThumb(k, cv) {
  const c = cv.getContext('2d'), W = cv.width, s = W / 660;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, W);
  c.fillStyle = k === G.cur ? '#FFE0B2' : '#FFF8F0'; c.beginPath(); c.arc(W / 2, W / 2, W / 2, 0, Math.PI * 2); c.fill();
  const keep = G.cur; G.cur = k;
  try { c.save(); c.beginPath(); c.arc(W / 2, W / 2, W / 2 - 3, 0, Math.PI * 2); c.clip(); c.setTransform(s, 0, 0, s, W / 2 - 600 * s, W / 2 - 400 * s); drawGirl(c, 0, { thumb: true, bed: true }); c.restore(); }
  finally { G.cur = keep; }
}
function buildCust() {
  custRow.innerHTML = '';
  for (const k of CUSTOMERS) {
    const b = document.createElement('button'); b.className = 'cav' + (k === G.cur ? ' on' : ''); b.dataset.k = k; b.dataset.say = CUST_SAY[k];
    const cv = document.createElement('canvas'); cv.width = cv.height = 200; b.appendChild(cv); custThumb(k, cv);
    const n = document.createElement('span'); n.textContent = CUST_NAME[k]; b.appendChild(n);
    const photo = KIND[k] === 'photo';
    if (photo && faceImg(k)) {   // a small camera to change the photo
      const r = document.createElement('i'); r.className = 'retake'; r.innerHTML = ICONS.shoot; b.appendChild(r);
      r.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); r.dataset.armed = '1'; });
      r.addEventListener('click', e => { e.stopPropagation(); if (r.dataset.armed) pickFace(k); });
    }
    if (photo && !faceImg(k)) b.addEventListener('click', () => pickFace(k));   // the photo picker needs a real click
    else b.addEventListener('pointerdown', e => { if (e.target.closest('.retake')) return; e.preventDefault(); custEl.hidden = true; setCustomer(k); });
    custRow.appendChild(b);
  }
}
function openCust() { buildCust(); custEl.hidden = false; pop(800); setTimeout(() => sayClip('مين الزبون؟', 2), 250); }
window.custRefresh = () => { if (!custEl.hidden) buildCust(); };
custEl.addEventListener('pointerdown', e => { if (e.target === custEl) custEl.hidden = true; });
function setCustomer(k) {
  if (G.cur === k || !G.people[k]) return;
  G.cur = k; saveGirl();
  if (room && room.enter) room.enter();
  if (!room.tools.some(t => t.id === room.tool)) room.tool = room.tools[0].id;
  buildTools(); buildBottom(); buildSide(); updateHint();
  LIFE.cool = {}; lifeReact('hop'); sparkleAt(600, 320, '✨', 12);
  custSound(k); setTimeout(() => sayClip(CUST_HI[k], 2), 400); redraw();
}
function custSound(k) {
  if (k === 'cat') { sfx('meow', .8) || pop(1200); return; }
  if (sfx(k === 'bunny' ? 'squeak' : k === 'lion' ? 'roar' : 'magic', .7)) return;
  const a = audio(); if (!a || MUTED) { pop(900); return; } const t0 = a.currentTime;
  if (k === 'bunny') { for (let i = 0; i < 2; i++) { const o = a.createOscillator(), g = a.createGain(), s = t0 + i * .14; o.type = 'sine'; o.frequency.setValueAtTime(1500, s); o.frequency.exponentialRampToValueAtTime(2400, s + .08); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.1, s + .02); g.gain.linearRampToValueAtTime(0, s + .1); o.connect(g).connect(a.destination); o.start(s); o.stop(s + .12); } }
  else if (k === 'lion') { const o = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(), v = a.createOscillator(), vg = a.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(140, t0); o.frequency.linearRampToValueAtTime(95, t0 + .7); v.frequency.value = 22; vg.gain.value = 10; v.connect(vg).connect(o.frequency); f.type = 'lowpass'; f.frequency.value = 700; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.16, t0 + .12); g.gain.linearRampToValueAtTime(0, t0 + .75); o.connect(f).connect(g).connect(a.destination); o.start(t0); v.start(t0); o.stop(t0 + .8); v.stop(t0 + .8); }
  else chime();
}

// ---------- picking Mum's or Dad's photo, and fitting the face into the oval ----------
const faceFile = document.getElementById('faceFile'), cropEl = document.getElementById('crop'), cropCv = document.getElementById('cropCv'), cropCtx = cropCv.getContext('2d');
let faceFor = null, cropIm = null, cropS = 1, cropX = 0, cropY = 0, cropDrag = null;
function pickFace(k) { faceFor = k; faceFile.value = ''; faceFile.click(); }
faceFile.addEventListener('change', () => {
  const f = faceFile.files && faceFile.files[0]; if (!f) return;
  const url = URL.createObjectURL(f), im = new Image();
  im.onload = () => { cropIm = im; const W = cropCv.width, H = cropCv.height; cropS = Math.max(W / im.naturalWidth, H / im.naturalHeight); cropX = (W - im.naturalWidth * cropS) / 2; cropY = (H - im.naturalHeight * cropS) / 2; drawCrop(); custEl.hidden = true; cropEl.hidden = false; };
  im.src = url;
});
function drawCrop() { const c = cropCtx; c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, cropCv.width, cropCv.height); if (cropIm) c.drawImage(cropIm, cropX, cropY, cropIm.naturalWidth * cropS, cropIm.naturalHeight * cropS); }
function cropZoom(f) { const W = cropCv.width, H = cropCv.height; cropX = W / 2 - (W / 2 - cropX) * f; cropY = H / 2 - (H / 2 - cropY) * f; cropS *= f; drawCrop(); }
cropCv.addEventListener('pointerdown', e => { e.preventDefault(); try { cropCv.setPointerCapture(e.pointerId); } catch {} cropDrag = { x: e.clientX, y: e.clientY }; });
cropCv.addEventListener('pointermove', e => { if (!cropDrag) return; const k = cropCv.width / cropCv.getBoundingClientRect().width; cropX += (e.clientX - cropDrag.x) * k; cropY += (e.clientY - cropDrag.y) * k; cropDrag = { x: e.clientX, y: e.clientY }; drawCrop(); });
for (const ev of ['pointerup', 'pointercancel']) cropCv.addEventListener(ev, () => { cropDrag = null; });
document.getElementById('cropPlus').addEventListener('click', () => cropZoom(1.12));
document.getElementById('cropMinus').addEventListener('click', () => cropZoom(1 / 1.12));
document.getElementById('cropNo').addEventListener('click', () => { cropEl.hidden = true; pop(500); });
document.getElementById('cropOk').addEventListener('click', () => {
  try { localStorage.setItem('qamar-face-' + faceFor, cropCv.toDataURL('image/jpeg', .85)); } catch { star('⚠️'); }
  loadFaceImg(faceFor); cropEl.hidden = true; chime();
  const k = faceFor; setTimeout(() => { if (!salonEl.hidden && (roomId === 'hair' || roomId === 'makeup')) { G.cur = 'girl'; setCustomer(k); } }, 120);
});
