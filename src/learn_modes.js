
// ===================================================================
//  learn_modes.js — the three learning games that are not «find it»:
//  نكتب — a big dotted letter or number to colour in with a finger (when most of it is coloured,
//         it fills, says its name and, for a letter, shows its picture);
//  الذاكرة — cards face down, find the two that match;
//  الجسم — the girl herself: «وين عيونها؟», «وين خشمها؟», «وين يدها؟» … touch it on her.
//  They share the engine's pace: cgModeWon() after each solved round, cgWin() at the end.
// ===================================================================
const lmStage = () => { cgStage.hidden = false; return cgStage; };
function lmCanvas(box) {
  const cv = document.createElement('canvas'), r = box.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.max(10, Math.round(r.width * dpr)); cv.height = Math.max(10, Math.round(r.height * dpr));
  cv.style.width = r.width + 'px'; cv.style.height = r.height + 'px'; box.appendChild(cv);
  return { cv, c: cv.getContext('2d'), dpr, w: r.width, h: r.height };
}
const lmXY = (cv, e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

// ---------------- نكتب: colour the letter in ----------------
const TRACE_POOL = [
  ['ق', 'م', 'ر', '١', '٢', '٣'],
  ['ق', 'م', 'ر', 'ب', 'أ', 'د', '١', '٢', '٣', '٤', '٥'],
  ['ق', 'م', 'ر', 'ب', 'أ', 'د', 'ت', 'س', 'ف', 'ك', 'ن', 'ه', 'و', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'],
  null,
];
const TR = { on: false };
CG_MODES.trace = {
  start() { TR.on = true; TR.seen = []; CG.round = 0; this.round(); },
  stop() { TR.on = false; if (TR.raf) cancelAnimationFrame(TR.raf); TR.raf = 0; },
  round() {
    if (!CG) return;
    const lv = CG.lv, pool = TRACE_POOL[lv] || LETTERS.map(l => l.ch).concat(NUM_GLYPH.slice(1));
    const wantNum = CG.round % 2 === 1, kind = pool.filter(ch => (NUM_GLYPH.indexOf(ch) > 0) === wantNum && TR.seen.indexOf(ch) < 0);
    const ch = (kind.length ? kind : pool)[Math.floor(Math.random() * (kind.length ? kind : pool).length)]; TR.seen.push(ch);
    const num = NUM_GLYPH.indexOf(ch), L = LETTER[ch];
    TR.ch = ch; TR.col = num > 0 ? NUM_COL[num] : L.col; TR.name = num > 0 ? NUMW[num] : L.n; TR.L = num > 0 ? null : L; TR.done = false; TR.idle = 0;
    lmTraceBuild(ch);
    // say what it is; the first time, how to play
    const d = cgVoice(TR.name, 2);
    if (CG.round === 0) cgLater(() => cgVoice('لوّنيه بإصبعك!', 2), d * 1000 + 250);
    const r0 = CG.round; cgLater(function again() { if (CG && TR.on && CG.round === r0 && !TR.done && TR.idle < 2) { TR.idle++; cgVoice('لوّنيه بإصبعك!', 2); cgLater(again, 10000); } }, 10000);
  },
};
// the canvas for one glyph (again after a turn of the screen, starting the colouring over)
function lmTraceBuild(ch) {
    const st = lmStage(); st.innerHTML = ''; st.className = 'cg-stage trace';
    const K = lmCanvas(st); TR.K = K;
    // the glyph, centred on its ink, about two thirds of the space
    const g = glyphFit(ch, K.w * .62, K.h * .78, 900); TR.g = g;
    const mk = () => { const x = document.createElement('canvas'); x.width = K.cv.width; x.height = K.cv.height; return x; };
    TR.mask = mk(); TR.paint = mk(); TR.tmp = mk();
    const font = `800 ${g.f * K.dpr}px QamarDisplay, 'Segoe UI', Tahoma, sans-serif`;
    TR.font = font; TR.gx = (K.w / 2 + g.dx) * K.dpr; TR.gy = (K.h / 2 + g.dy) * K.dpr;
    const draw = () => {
      const m = TR.mask.getContext('2d'); m.clearRect(0, 0, TR.mask.width, TR.mask.height); m.font = font; m.textAlign = 'center'; m.textBaseline = 'alphabetic'; m.fillStyle = '#000'; m.fillText(ch, TR.gx, TR.gy);
      // the coverage grid: which cells of the screen belong to the glyph
      const cs = Math.max(6, Math.round(12 * K.dpr)), cols = Math.ceil(TR.mask.width / cs), rows = Math.ceil(TR.mask.height / cs);
      const sm = document.createElement('canvas'); sm.width = cols; sm.height = rows; const sc = sm.getContext('2d'); sc.drawImage(TR.mask, 0, 0, cols, rows);
      const px = sc.getImageData(0, 0, cols, rows).data, cell = new Uint8Array(cols * rows); let total = 0;
      for (let i = 0; i < cols * rows; i++) if (px[i * 4 + 3] > 90) { cell[i] = 1; total++; }
      TR.cell = cell; TR.cols = cols; TR.rows = rows; TR.cs = cs; TR.total = total; TR.got = 0;
      lmTraceDraw();
    };
    if (document.fonts && document.fonts.load) document.fonts.load(font, ch).then(draw, draw); else draw();
    let last = null;
    const paintTo = (x, y) => {
      const p = TR.paint.getContext('2d'), w = Math.max(18, TR.g.f * .16) * K.dpr;
      p.strokeStyle = TR.col; p.lineWidth = w; p.lineCap = 'round'; p.lineJoin = 'round';
      p.beginPath(); p.moveTo((last ? last[0] : x) * K.dpr, (last ? last[1] : y) * K.dpr); p.lineTo(x * K.dpr, y * K.dpr); p.stroke();
      // mark the glyph's cells under the brush
      const r = w / 2 / TR.cs, cx = x * K.dpr / TR.cs, cy = y * K.dpr / TR.cs, steps = last ? Math.ceil(Math.hypot(x - last[0], y - last[1]) * K.dpr / (TR.cs * .5)) + 1 : 1;
      for (let s = 0; s < steps; s++) {
        const t = steps === 1 ? 1 : s / (steps - 1), px = last ? (last[0] + (x - last[0]) * t) * K.dpr / TR.cs : cx, py = last ? (last[1] + (y - last[1]) * t) * K.dpr / TR.cs : cy;
        for (let j = Math.floor(py - r); j <= Math.ceil(py + r); j++) for (let i = Math.floor(px - r); i <= Math.ceil(px + r); i++) {
          if (i < 0 || j < 0 || i >= TR.cols || j >= TR.rows) continue; const k = j * TR.cols + i;
          if (TR.cell[k] === 1 && (i + .5 - px) * (i + .5 - px) + (j + .5 - py) * (j + .5 - py) <= r * r) { TR.cell[k] = 2; TR.got++; }
        }
      }
      last = [x, y];
      if (!TR.raf) TR.raf = requestAnimationFrame(() => { TR.raf = 0; lmTraceDraw(); });
      if (!TR.done && TR.total && TR.got / TR.total >= .6) lmTraceDone(x, y);
    };
    K.cv.addEventListener('pointerdown', e => { e.preventDefault(); if (TR.done || !CG || CG.busy) return; try { K.cv.setPointerCapture(e.pointerId); } catch (er) {} TR.idle = 9; last = null; const [x, y] = lmXY(K.cv, e); paintTo(x, y); if (!TR.sfx) TR.sfx = sfxLoop('brush', .25); });
    K.cv.addEventListener('pointermove', e => { if (last && !TR.done) { const [x, y] = lmXY(K.cv, e); paintTo(x, y); } });
    const up = () => { last = null; if (TR.sfx) { TR.sfx(); TR.sfx = null; } };
    K.cv.addEventListener('pointerup', up); K.cv.addEventListener('pointercancel', up);
}
function lmTraceDraw() {
  const K = TR.K; if (!K) return; const c = K.c, W = K.cv.width, H = K.cv.height;
  c.clearRect(0, 0, W, H);
  // a soft paper card under the glyph
  c.font = TR.font; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.fillStyle = TR.done ? TR.col : 'rgba(255,255,255,.92)'; c.fillText(TR.ch, TR.gx, TR.gy);
  if (!TR.done) {
    const t = TR.tmp.getContext('2d'); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, W, H); t.drawImage(TR.paint, 0, 0);
    t.globalCompositeOperation = 'destination-in'; t.drawImage(TR.mask, 0, 0); t.globalCompositeOperation = 'source-over';
    c.drawImage(TR.tmp, 0, 0);
  }
  c.save(); c.lineWidth = Math.max(3, TR.g.f * .022) * K.dpr; c.strokeStyle = TR.done ? 'rgba(60,30,20,.45)' : TR.col; c.lineJoin = 'round';
  if (!TR.done && c.setLineDash) c.setLineDash([TR.g.f * .05 * K.dpr, TR.g.f * .045 * K.dpr]);
  c.strokeText(TR.ch, TR.gx, TR.gy); c.restore();
}
function lmTraceDone(x, y) {
  TR.done = true; if (TR.sfx) { TR.sfx(); TR.sfx = null; } lmTraceDraw();
  const r = TR.K.cv.getBoundingClientRect(), line = TR.L ? { t: TR.L.n + '! ' + TR.L.w + '!', parts: [TR.L.n, TR.L.w] } : TR.name;
  if (TR.L) { const q = TR.K.cv.getBoundingClientRect(), s = Math.min(q.width, q.height) * .42; cgLater(() => cgShowPic({ pic: lgPicSvg(TR.L.pic), word: TR.L.w, letter: TR.L.ch }, { left: q.left + q.width / 2 - s / 2, top: q.top + q.height / 2 - s / 2, width: s, height: s }), 500); }
  cgModeWon(r.left + x, r.top + y, TR.col, line);
}

// ---------------- الذاكرة: find the two that match ----------------
const MEM = { on: false };
CG_MODES.memory = {
  start() { MEM.on = true; CG.round = 0; this.round(); },
  stop() { MEM.on = false; },
  round() {
    if (!CG) return;
    const pairs = lvCount(CG.lv, [2, 3, 4, 6]), as = cgShuffle(CG_ANIMALS).slice(0, pairs), cards = cgShuffle(as.concat(as));
    MEM.open = []; MEM.left = pairs; MEM.lock = false;
    const st = lmStage(); st.innerHTML = ''; st.className = 'cg-stage memory';
    const back = LART.svg(`<rect x="4" y="4" width="112" height="152" rx="18" fill="#F48FB1" ${LART.E}/><rect x="14" y="14" width="92" height="132" rx="12" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 6" opacity=".8"/><path d="M60 52l9 19 21 2-16 14 5 21-19-11-19 11 5-21-16-14 21-2z" fill="#fff" opacity=".9"/>`, '0 0 120 160');
    st.innerHTML = cards.map((a, i) => `<button class="mem" data-k="${a.p}" data-i="${i}"><span class="back">${back}</span><span class="face">${cgAnimalSvg(a.p)}</span></button>`).join('');
    lmMemFit();
    st.querySelectorAll('.mem').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); lmMemTap(b); }));
    cgVoice('دوّري على اثنين مثل بعض!', 2);
  },
};
function lmMemFit() {
  const st = cgStage, bs = st.querySelectorAll('.mem'), n = bs.length, W = st.clientWidth, H = st.clientHeight; if (!n || !W) return;
  const gap = Math.max(8, Math.min(W, H) * .03), a = 120 / 160; let bw = 0;
  for (let cols = 1; cols <= n; cols++) { const rows = Math.ceil(n / cols), w = Math.min((W - (cols - 1) * gap) / cols, ((H - (rows - 1) * gap) / rows) * a); if (w > bw) bw = w; }
  st.style.setProperty('--gap', Math.floor(gap) + 'px');
  bs.forEach(b => { b.style.width = Math.floor(bw) + 'px'; b.style.height = Math.floor(bw / a) + 'px'; });
}
function lmMemTap(b) {
  if (!CG || !MEM.on || MEM.lock || b.classList.contains('open')) return;
  b.classList.add('open'); MEM.open.push(b);
  const a = CG_ANIMALS.find(x => x.p === b.dataset.k); cgVoice(a.n, 1);
  if (MEM.open.length < 2) return;
  const [x, y] = MEM.open; MEM.open = [];
  if (x.dataset.k === y.dataset.k) {
    x.classList.add('match'); y.classList.add('match'); MEM.left--;
    const r = y.getBoundingClientRect();
    if (MEM.left) { cgConfetti(r.left + r.width / 2, r.top + r.height / 2); cgLater(() => cgVoice(FRIEND_SAY[x.dataset.k] || 'برافو!', 2), 500); }
    else cgLater(() => cgModeWon(r.left + r.width / 2, r.top + r.height / 2, null, 'برافو يا قمر!'), 400);
  } else {
    CG.missAll++; MEM.lock = true;
    cgLater(() => { x.classList.remove('open'); y.classList.remove('open'); MEM.lock = false; }, 1200);
  }
}

// ---------------- الجسم: touch it on the girl ----------------
const BODY_PARTS = {
  eyes: { q: 'وين عيونها؟', n: 'العيون', at: [[532, 432, 54], [668, 432, 54]] },
  nose: { q: 'وين خشمها؟', n: 'الخشم', at: [[600, 500, 34]] },
  mouth: { q: 'وين فمها؟', n: 'الفم', at: [[600, 566, 44]] },
  hair: { q: 'وين شعرها؟', n: 'الشعر', at: [[600, 200, 120], [420, 300, 60], [780, 300, 60]] },
  cheeks: { q: 'وين خدودها؟', n: 'الخدود', at: [[500, 518, 40], [700, 518, 40]] },
  hand: { q: 'وين يدها؟', n: 'اليد', at: [[372, 1052, 74], [828, 1052, 74]] },
  foot: { q: 'وين رجلها؟', n: 'الرجل', at: [[539, 1356, 62], [661, 1356, 62], [542, 1260, 48], [658, 1260, 48]] },
};
const BODY_LV = [['eyes', 'mouth', 'hair', 'hand', 'foot'], ['eyes', 'nose', 'mouth', 'hair', 'hand', 'foot'], ['eyes', 'nose', 'mouth', 'hair', 'cheeks', 'hand', 'foot'], null];
const BD = { on: false };
CG_MODES.body = {
  start() { BD.on = true; BD.seen = []; CG.round = 0; this.round(); },
  stop() { BD.on = false; },
  round() {
    if (!CG) return;
    const pool = BODY_LV[CG.lv] || BODY_LV[2], fresh = pool.filter(k => BD.seen.indexOf(k) < 0), k = (fresh.length ? fresh : pool)[Math.floor(Math.random() * (fresh.length ? fresh : pool).length)];
    BD.seen.push(k); BD.k = k; BD.miss = 0; BD.idle = 0;
    lmBodyBuild();
    cgVoice(BODY_PARTS[k].q, 2);
    const r0 = CG.round; cgLater(function again() { if (CG && BD.on && CG.round === r0 && !CG.busy && BD.idle < 2) { BD.idle++; cgVoice(BODY_PARTS[BD.k].q, 2); cgLater(again, 11000); } }, 11000);
  },
};
function lmBodyBuild() {
  const st = lmStage(); st.innerHTML = ''; st.className = 'cg-stage body';
  const K = lmCanvas(st); BD.K = K;
  lmBodyDraw(BD.miss >= 2);
  K.cv.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); lmBodyTap(e); });
}
// the girl as on the lawn, as tall as the space allows
function lmBodyT() { const K = BD.K, s = K.h / 1330; return { s, ox: K.w / 2 - 600 * s, oy: -82 * s }; }
function lmBodyDraw(glow) {
  const K = BD.K, c = K.c, T = lmBodyT();
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, K.cv.width, K.cv.height);
  c.setTransform(T.s * K.dpr, 0, 0, T.s * K.dpr, T.ox * K.dpr, T.oy * K.dpr);
  const sg = c.createRadialGradient(600, 1392, 10, 600, 1392, 150); sg.addColorStop(0, 'rgba(40,80,30,.3)'); sg.addColorStop(1, 'rgba(40,80,30,0)');
  c.fillStyle = sg; c.beginPath(); c.ellipse(600, 1392, 150, 22, 0, 0, Math.PI * 2); c.fill();
  try { drawFigure(c, performance.now(), {}); } catch (e) {}
  if (glow) for (const [x, y, r] of BODY_PARTS[BD.k].at) { const g = c.createRadialGradient(x, y, r * .2, x, y, r * 1.3); g.addColorStop(0, 'rgba(255,245,157,.75)'); g.addColorStop(1, 'rgba(255,245,157,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 1.3, 0, Math.PI * 2); c.fill(); }
}
function lmBodyTap(e) {
  if (!CG || !BD.on || CG.busy) return;
  const K = BD.K, T = lmBodyT(), [x, y] = lmXY(K.cv, e), gx = (x - T.ox) / T.s, gy = (y - T.oy) / T.s;
  let best = null, bd = 1e9;
  for (const k in BODY_PARTS) for (const [px, py, r] of BODY_PARTS[k].at) { const d = Math.hypot(gx - px, gy - py) / r; if (d < 1 && d < bd) { bd = d; best = k; } }
  BD.idle = 9;
  if (best === BD.k) { lmBodyDraw(); const r = K.cv.getBoundingClientRect(); cgModeWon(r.left + x, r.top + y, '#F48FB1'); return; }
  if (!best) { pop(600); return; }
  const d = cgVoice(BODY_PARTS[best].n, 2); BD.miss++; CG.missAll++;
  if (BD.miss >= 2) lmBodyDraw(true);   // two misses: where it is glows
  cgLater(() => { if (CG && BD.on && !CG.busy) cgVoice(BODY_PARTS[BD.k].q, 2); }, Math.max(1300, d * 1000 + 350));
}
let lmResizeT = 0;
addEventListener('resize', () => { clearTimeout(lmResizeT); lmResizeT = setTimeout(() => { if (cgEl.hidden || !CG || CG.busy) return; if (MEM.on) lmMemFit(); if (TR.on && !TR.done && TR.ch) lmTraceBuild(TR.ch); if (BD.on && BD.K) lmBodyBuild(); }, 250); });
