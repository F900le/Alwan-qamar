
// ===================================================================
//  colorgame.js — the balloons on the lawn open the learning games, chosen from big pictures:
//  colours, shapes, animals, big and small, and the eleven in learn_games.js (numbers, letters,
//  writing with a finger, memory, shadows, the girl's face and hands, what comes next, which one
//  is different, what it eats, who says it, faces). The right one pops into confetti; a wrong
//  one just says its own name and Lulu asks again (two misses and the right one glows).
//  No failing, no timer. 5 rounds, then a party, a butterfly for the garden, and the choice again.
//  Each game grows with her: a clean win moves it up a level (more to choose from, closer
//  look-alikes), a hard time moves it back down, quietly. The level is kept in 'qamar-learn'.
// ===================================================================
const CG_COLORS = [
  { c: '#EF5350', n: 'أحمر', q: 'وين اللون الأحمر؟' },
  { c: '#42A5F5', n: 'أزرق', q: 'وين اللون الأزرق؟' },
  { c: '#FFD54F', n: 'أصفر', q: 'وين اللون الأصفر؟' },
  { c: '#66BB6A', n: 'أخضر', q: 'وين اللون الأخضر؟' },
  { c: '#F48FB1', n: 'وردي', q: 'وين اللون الوردي؟' },
  { c: '#FFA726', n: 'برتقالي', q: 'وين اللون البرتقالي؟' },
  { c: '#AB47BC', n: 'بنفسجي', q: 'وين اللون البنفسجي؟' },
  { c: '#8D6E63', n: 'بني', q: 'وين اللون البني؟' },
];
// four more for the higher levels
const CG_COLORS_MORE = [
  { c: '#81D4FA', n: 'سماوي', q: 'وين اللون السماوي؟' }, { c: '#9E9E9E', n: 'رمادي', q: 'وين اللون الرمادي؟' },
  { c: '#37474F', n: 'أسود', q: 'وين اللون الأسود؟' }, { c: '#FFFFFF', n: 'أبيض', q: 'وين اللون الأبيض؟' },
];
const CG_SHAPES = [
  { k: 'circle', n: 'دائرة', q: 'وين الدائرة؟' }, { k: 'square', n: 'مربع', q: 'وين المربع؟' }, { k: 'triangle', n: 'مثلث', q: 'وين المثلث؟' },
  { k: 'star', n: 'نجمة', q: 'وين النجمة؟' }, { k: 'heart', n: 'قلب', q: 'وين القلب؟' }, { k: 'moon', n: 'هلال', q: 'وين الهلال؟' },
];
const CG_ANIMALS = [
  { p: '01-cat', n: 'قطة', q: 'وين القطة؟' }, { p: '02-dog', n: 'كلب', q: 'وين الكلب؟' }, { p: '03-fish', n: 'سمكة', q: 'وين السمكة؟' },
  { p: '04-lion', n: 'أسد', q: 'وين الأسد؟' }, { p: '05-elephant', n: 'فيل', q: 'وين الفيل؟' }, { p: '06-duck', n: 'بطة', q: 'وين البطة؟' },
  { p: '07-turtle', n: 'سلحفاة', q: 'وين السلحفاة؟' }, { p: '08-butterfly', n: 'فراشة', q: 'وين الفراشة؟' }, { p: '09-rabbit', n: 'أرنب', q: 'وين الأرنب؟' },
  { p: '10-bear', n: 'دب', q: 'وين الدب؟' },
];
const CG_SIZES = [{ z: 1, n: 'كبير', q: 'وين الكبير؟' }, { z: .64, n: 'وسط' }, { z: .4, n: 'صغير', q: 'وين الصغير؟' }];
const cgEl = document.getElementById('cgame'), cgRow = cgEl.querySelector('.cg-row'), cgPick = cgEl.querySelector('.cg-pick'), cgShow = cgEl.querySelector('.cg-show'), cgStage = cgEl.querySelector('.cg-stage');
let CG = null, cgTimers = [];
const cgLater = (f, ms) => { const t = setTimeout(f, ms); cgTimers.push(t); return t; };
function cgClear() { cgTimers.forEach(clearTimeout); cgTimers = []; cgEl.querySelectorAll('.cg-pic').forEach(e => e.remove()); }
const cgShuffle = a => a.slice().sort(() => Math.random() - .5);
const cgEdge = 'rgba(60,30,20,.45)';
function balloonSvg(c) {
  return `<svg viewBox="0 0 120 210" aria-hidden="true"><path d="M60 150 C52 168 70 178 58 196 C52 205 62 210 60 210" fill="none" stroke="#8D6E63" stroke-width="3" stroke-linecap="round"/>`
    + `<ellipse cx="60" cy="72" rx="52" ry="64" fill="${c}" stroke="${cgEdge}" stroke-width="3"/>`
    + `<path d="M53 136 L67 136 L60 147 Z" fill="${c}" stroke="${cgEdge}" stroke-width="2.5" stroke-linejoin="round"/>`
    + `<ellipse cx="40" cy="46" rx="10" ry="18" transform="rotate(25 40 46)" fill="#fff" opacity=".55"/></svg>`;
}
const CG_SHAPE_D = {
  circle: '<circle cx="60" cy="60" r="48"/>',
  square: '<rect x="14" y="14" width="92" height="92" rx="12"/>',
  triangle: '<path d="M60 12L110 104H10Z"/>',
  star: '<path d="M60 8L74 44L112 46L82 70L93 107L60 86L27 107L38 70L8 46L46 44Z"/>',
  heart: '<path d="M60 106C30 84 10 66 10 42C10 24 24 12 40 12C50 12 56 18 60 26C64 18 70 12 80 12C96 12 110 24 110 42C110 66 90 84 60 106Z"/>',
  moon: '<path d="M78 10A50 50 0 1 0 110 84A40 40 0 1 1 78 10Z"/>',
};
const cgShapeSvg = (k, c) => `<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="${c}" stroke="${cgEdge}" stroke-width="4" stroke-linejoin="round">${CG_SHAPE_D[k]}</g><ellipse cx="38" cy="34" rx="9" ry="14" transform="rotate(30 38 34)" fill="#fff" opacity=".35"/></svg>`;
const cgAnimalSvg = p => { const pg = PAGES.find(x => x.name === p); return `<svg viewBox="-20 -20 640 640" aria-hidden="true"><circle cx="300" cy="300" r="306" fill="#FFFFFF" stroke="#E2B970" stroke-width="14"/>${pg ? shapeSvg(pg.shapes, true, 11) : ''}</svg>`; };

// ---------- speaking: Lulu's recording when there is one, else the device's Arabic voice ----------
let ttsOpen = false;
function ttsUnlock() { if (ttsOpen || !window.speechSynthesis) return; ttsOpen = true; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {} }
document.addEventListener('pointerup', ttsUnlock, { capture: true, passive: true });
function ttsSay(text, pri) {
  pri = pri || 2;
  if (MUTED || !text || !window.speechSynthesis) return 0;
  const now = performance.now();
  if (pri < clipPri && now < clipEnd) return 0;
  try { if (clipSrc) clipSrc.stop(); } catch (e) {}
  if (pri >= 2) clearTimeout(chainTimer);
  const dur = .6 + text.replace(/[\u064B-\u0652…؟!.,\s]/g, '').length * .095;   // a guess; the voice does not say how long it will take
  clipPri = pri; clipEnd = now + dur * 1000;
  try {
    pickVoice(); speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.rate = .9; u.pitch = 1.2; u.volume = 1;
    if (arVoice) { u.voice = arVoice; u.lang = arVoice.lang; } else u.lang = 'ar-SA';
    setTimeout(() => { try { speechSynthesis.speak(u); } catch (e) {} }, 60);   // right after cancel() some browsers drop it
  } catch (e) { return 0; }
  if (window.onClipPlay) onClipPlay(dur, pri);
  return dur;
}
// a line is a recorded text, or { t: the whole sentence, parts: recorded pieces that say it }; returns seconds
function cgVoice(line, pri) {
  if (!line) return 0; pri = pri || 2;
  const l = typeof line === 'string' ? { t: line } : line;
  if (MUTED) return 0;
  if (l.parts && l.parts.every(k => clipBuffers[k])) { sayChain(l.parts, pri); return l.parts.reduce((s, k) => s + clipBuffers[k].duration + .06, 0); }
  if (VOICE_CLIPS[l.t]) return playClip(l.t, pri) && clipBuffers[l.t] ? clipBuffers[l.t].duration : 0;
  return ttsSay(l.t, pri);
}
const cgText = line => !line ? '' : typeof line === 'string' ? line : line.t;

// ---------- how far each game has grown with her ----------
let CG_LV = loadJSON('qamar-learn', {});
function cgLv(kind) {
  let s = CG_LV[kind];
  // the first four: she has played them already (and won them all at once), so they start one step up
  if (!s && ['colors', 'shapes', 'animals', 'sizes'].indexOf(kind) >= 0 && STK.found['game:' + kind]) s = CG_LV[kind] = { lv: 1, n: 0 };
  return s ? s.lv || 0 : 0;
}
function cgLvAfter(kind, miss) {
  const s = CG_LV[kind] || (CG_LV[kind] = { lv: 0, n: 0 });
  s.n = (s.n || 0) + 1;
  if (miss <= 1 && s.lv < 3) { s.lv++; s.up = 1; }
  else if (miss >= 6 && s.lv > 0) s.lv--;
  try { localStorage.setItem('qamar-learn', JSON.stringify(CG_LV)); } catch (e) {}
}

// ---------- the games ----------
const lvCount = (lv, a) => a[Math.max(0, Math.min(a.length - 1, lv))];
const CG_GAMES = Object.assign({
  colors: { name: 'الألوان', win: { show: 'بطلة الألوان!', say: 'كمّلنا! إنتي بطلة الألوان!' }, praise: ['برافو! لقيتيه!', 'صح! شاطرة!'],
    round(lv, r) {
      const n = lvCount(lv, [[2, 2, 3, 3, 3], [3, 3, 4, 4, 4], [4, 4, 5, 5, 5], [5, 5, 6, 6, 6]])[r], pool = lv >= 2 ? CG_COLORS.concat(CG_COLORS_MORE) : CG_COLORS;
      let list;
      if (lv >= 3) {   // the closest colours together: the hardest to tell apart
        const t = cgShuffle(pool)[0], rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), d = (a, b) => { const x = rgb(a), y = rgb(b); return Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1]) + Math.abs(x[2] - y[2]); };
        list = [t].concat(pool.filter(c => c !== t).sort((a, b) => d(a.c, t.c) - d(b.c, t.c)).slice(0, n - 1));
      } else list = cgShuffle(pool).slice(0, n);
      const items = cgShuffle(list).map(c => ({ key: c.c, n: c.n, q: c.q, name: c.n, col: c.c, svg: balloonSvg(c.c) }));
      const t = items[Math.floor(Math.random() * items.length)];
      return { items, target: t, ask: t.q };
    } },
  shapes: { name: 'الأشكال', win: { show: 'بطلة الأشكال!', say: 'كمّلنا! إنتي بطلة الأشكال!' }, praise: ['صح! شاطرة!', 'برافو يا قمر!'],
    round(lv, r) {
      const n = lvCount(lv, [[2, 2, 3, 3, 3], [3, 3, 4, 4, 4], [4, 4, 5, 5, 5], [5, 5, 6, 6, 6]])[r], cols = cgShuffle(CG_COLORS);
      // from level 2 they all wear the same colour: only the shape tells them apart
      const items = cgShuffle(CG_SHAPES).slice(0, n).map((s, i) => { const c = (lv >= 2 ? cols[0] : cols[i]).c; return { key: s.k, n: s.n, q: s.q, name: s.n, col: c, svg: cgShapeSvg(s.k, c), cls: 'sq' }; });
      const t = items[Math.floor(Math.random() * items.length)];
      return { items, target: t, ask: t.q };
    } },
  animals: { name: 'الحيوانات', win: { show: 'بطلة الحيوانات!', say: 'كمّلنا! إنتي بطلة الحيوانات!' },
    round(lv, r) {
      const n = lvCount(lv, [[2, 2, 3, 3, 3], [3, 3, 4, 4, 4], [4, 4, 5, 5, 5], [5, 5, 6, 6, 6]])[r];
      const items = cgShuffle(CG_ANIMALS).slice(0, n).map(a => ({ key: a.p, n: a.n, q: a.q, name: a.n, after: FRIEND_SAY[a.p], svg: cgAnimalSvg(a.p), cls: 'sq' }));
      const t = items[Math.floor(Math.random() * items.length)];
      return { items, target: t, ask: t.q };
    } },
  sizes: { name: 'كبير وصغير', win: { show: 'شاطرة!', say: 'كمّلنا! شاطرة يا قمر!' }, praise: ['صح! شاطرة!', 'برافو يا قمر!'], layout: 'sizes',
    // big and small: the same thing two or three times, in different sizes
    round(lv, r) {
      const n = lvCount(lv, [[2, 2, 3, 2, 3], [3, 3, 3, 3, 3], [3, 3, 3, 3, 3], [3, 3, 3, 3, 3]])[r];
      const sizes = n >= 3 ? CG_SIZES : [CG_SIZES[0], CG_SIZES[2]], balloon = lv >= 3 ? false : Math.random() < .5;
      const c = cgShuffle(CG_COLORS)[0], a = cgShuffle(CG_ANIMALS)[0];
      const items = cgShuffle(sizes).map(z => ({ key: z.n, n: z.n, q: z.q, name: z.n, col: balloon ? c.c : null, z: z.z, svg: balloon ? balloonSvg(c.c) : cgAnimalSvg(a.p), cls: balloon ? '' : 'sq' }));
      const askable = items.filter(it => it.q), t = askable[Math.floor(Math.random() * askable.length)];
      return { items, target: t, ask: t.q };
    } },
}, LEARN_GAMES);
const CG_ORDER = ['colors', 'shapes', 'animals', 'sizes', 'numbers', 'letters', 'trace', 'memory', 'shadows', 'body', 'pattern', 'odd', 'food', 'who', 'faces'];
const CG_MODES = {};   // games played their own way (learn_modes.js): trace, memory, body

// ---------- the choice: big pictures, each says its name when touched ----------
(function buildPick() {
  const icons = {
    colors: `<svg viewBox="0 0 120 120" aria-hidden="true"><g stroke="${cgEdge}" stroke-width="3"><ellipse cx="38" cy="50" rx="22" ry="27" fill="#EF5350"/><ellipse cx="82" cy="46" rx="22" ry="27" fill="#42A5F5"/><ellipse cx="60" cy="68" rx="22" ry="27" fill="#FFD54F"/></g><path d="M60 95q-4 10 2 20M38 77q-3 10 1 18M82 73q4 10-1 20" fill="none" stroke="#8D6E63" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    shapes: `<svg viewBox="0 0 120 120" aria-hidden="true"><g stroke="${cgEdge}" stroke-width="3" stroke-linejoin="round"><circle cx="34" cy="80" r="22" fill="#66BB6A"/><path d="M86 56L104 98H68Z" fill="#FFA726"/><path d="M60 8L68 30L92 31L73 45L80 68L60 54L40 68L47 45L28 31L52 30Z" fill="#AB47BC"/></g></svg>`,
    animals: cgAnimalSvg('01-cat'),
    sizes: `<svg viewBox="0 0 120 120" aria-hidden="true"><g stroke="${cgEdge}" stroke-width="3"><ellipse cx="44" cy="52" rx="32" ry="40" fill="#F48FB1"/><ellipse cx="98" cy="84" rx="14" ry="17" fill="#F48FB1"/></g><path d="M44 92q-4 10 2 22M98 101q-3 6 1 12" fill="none" stroke="#8D6E63" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  };
  cgPick.innerHTML = CG_ORDER.map(k => `<button data-g="${k}" data-say="${CG_GAMES[k].name}">${icons[k] || CG_GAMES[k].icon()}</button>`).join('');
})();
// the pictures as big as the screen allows, in as many rows as they need
function cgFitPick() {
  const bs = cgPick.querySelectorAll('button'), W = cgPick.clientWidth, H = cgPick.clientHeight, n = bs.length; if (!W || !H) return;
  const gap = Math.max(10, Math.min(W, H) * .028); let best = 0;
  for (let cols = 1; cols <= n; cols++) { const rows = Math.ceil(n / cols), s = Math.min((W - (cols - 1) * gap) / cols, (H - (rows - 1) * gap - 16) / rows); if (s > best) best = s; }
  cgPick.style.setProperty('--tile', Math.floor(best) + 'px'); cgPick.style.setProperty('--gap', Math.floor(gap) + 'px');
}
addEventListener('resize', () => { if (!cgEl.hidden) { cgFitPick(); cgFit(); } });

function openColorGame() {
  cgClear(); cgModeStop(); cgEl.hidden = false; cgRow.innerHTML = ''; cgShow.innerHTML = ''; cgEl.classList.remove('has-show', 'staged'); CG = null; cgPick.hidden = false; cgFitPick();
  cgEl.appendChild(luluEl); luluEl.classList.remove('home'); luluEl.classList.add('up');
  pop(800); setTimeout(() => pop(1100), 100);
  discover('game:colors');
  sayClip('وش نلعب؟', 2);
}
function cgStart(kind) {
  if (!CG_GAMES[kind]) return;
  cgClear(); cgModeStop(); cgPick.hidden = true; cgRow.innerHTML = ''; cgShow.innerHTML = '';
  const g = CG_GAMES[kind], lv = cgLv(kind), s = CG_LV[kind], up = !!(s && s.up);
  if (up) { delete s.up; try { localStorage.setItem('qamar-learn', JSON.stringify(CG_LV)); } catch (e) {} }
  CG = { kind, lv, round: 0, miss: 0, missAll: 0, target: null, idle: 0, busy: false, st: {} };
  discover('game:' + kind); pop(900);
  // a game that grew since last time says so, once
  const d = up ? cgVoice('يلا نصعّبها شوي!', 2) : 0;
  cgLater(() => { if (g.mode) CG_MODES[g.mode].start(); else cgRound(); }, 1100 + d * 1000);
}
function closeColorGame(quiet) {
  cgClear(); cgModeStop(); CG = null; cgEl.hidden = true; cgRow.innerHTML = ''; cgShow.innerHTML = ''; cgPick.hidden = true; cgEl.classList.remove('has-show', 'staged');
  try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
  if (typeof luluPlace === 'function') luluPlace();
  if (!quiet) { pop(700); gardenOnHome(); }   // garden.js: a butterfly may be waiting
}
function cgModeStop() { for (const k in CG_MODES) if (CG_MODES[k].stop) CG_MODES[k].stop(); cgStage.innerHTML = ''; cgStage.hidden = true; }

// ---------- one round of «find it» ----------
function cgButton(it, i) {
  const b = document.createElement('button'); b.className = 'cg-b' + (it.cls ? ' ' + it.cls : ''); b.style.animationDelay = (i * -.7) + 's';
  if (it.z) b.style.setProperty('--z', it.z);
  b.innerHTML = it.svg; b.dataset.k = it.key;
  return b;
}
function cgRound() {
  if (!CG) return;
  const g = CG_GAMES[CG.kind], R = g.round(CG.lv, CG.round, CG.st);
  CG.R = R; CG.miss = 0; CG.busy = false; CG.counted = 0;
  cgRow.innerHTML = ''; cgShow.innerHTML = ''; cgRow.classList.toggle('sizes', g.layout === 'sizes');
  cgEl.classList.toggle('has-show', !!R.show);
  if (R.show) cgShow.innerHTML = R.show.map(s => s === '?' ? '<i class="cg-q"><b>؟</b></i>' : `<i class="${R.showCls || ''}">${s}</i>`).join('');
  cgShow.dataset.one = R.show && R.show.indexOf('?') >= 0 ? '1' : '';   // a row to read in order stays on one line
  if (R.count) return cgCountStart(R);
  cgChoices(R);
}
function cgChoices(R) {
  CG.target = R.target; CG.target.q = cgText(R.ask);
  R.items.forEach((it, i) => {
    const b = cgButton(it, i);
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); cgTap(b, it); });
    cgRow.appendChild(b);
  });
  cgFit(); cgAsk();
}
// counting: touch each one (Lulu counts with her), then find their number
function cgCountStart(R) {
  CG.target = null; cgEl.classList.add('has-show');
  for (let i = 0; i < R.count.n; i++) {
    const b = document.createElement('button'); b.className = 'cg-b sq cnt'; b.innerHTML = R.count.svg; b.dataset.k = 'c' + i;
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); cgCountTap(b); });
    cgShow.appendChild(b);
  }
  cgFit();
  cgVoice(R.count.ask, 2); luluEl.classList.add('up'); CG.idle = 0;
  const r = CG.round; cgLater(function again() { if (CG && CG.round === r && !CG.target && CG.idle < 2) { CG.idle++; cgVoice(R.count.ask, 2); cgLater(again, 11000); } }, 11000);
}
function cgCountTap(b) {
  if (!CG || CG.target || b.classList.contains('done')) return;
  const k = ++CG.counted; b.classList.add('done'); b.insertAdjacentHTML('beforeend', `<em>${NUM_GLYPH[k]}</em>`);
  b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle');
  pop(700 + k * 90); cgVoice(NUMW[k], 2);
  if (k === CG.R.count.n) cgLater(() => { if (CG && !CG.target) cgChoices(CG.R); }, 1300);
}
function cgAsk() { if (!CG || !CG.target) return; cgVoice(CG.R.ask, 2); luluEl.classList.add('up'); CG.idle = 0; cgIdle(); }
// nobody tapped for a while: ask again (twice at most per round)
function cgIdle() { const r = CG && CG.round; cgLater(() => { if (CG && CG.round === r && CG.target && !CG.busy && CG.idle < 2) { CG.idle++; cgVoice(CG.R.ask, 2); cgIdle(); } }, 11000); }
function cgTap(b, it) {
  if (!CG || CG.busy || !CG.target) return;
  if (it.key === CG.target.key) {
    CG.busy = true; b.classList.add('popped'); CG.col = it.col || CG.col;
    const r = b.getBoundingClientRect();
    cgConfetti(r.left + r.width / 2, r.top + r.height * .35, it.col);
    const g = CG_GAMES[CG.kind], line = it.after || (g.praise ? g.praise[CG.round % g.praise.length] : PRAISE[CG.round % PRAISE.length]);
    if (it.pic) cgShowPic(it, r);
    cgLater(() => cgVoice(line, 2), 350);
    const wait = Math.max(2300, (cgLineDur(line) || 1.4) * 1000 + 650) + (it.pic ? 500 : 0);   // the next question after the praise
    CG.round++;
    if (CG.round >= (g.rounds || 5)) cgLater(cgWin, wait - 400);
    else cgLater(cgRound, wait);
  } else {
    b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle');
    const d = cgVoice(it.name, 2); CG.miss++; CG.missAll++;
    if (CG.miss >= 2) cgRow.querySelectorAll('.cg-b').forEach(x => x.classList.toggle('glow', x.dataset.k === CG.target.key));   // two misses: the right one glows
    cgLater(() => { if (CG && !CG.busy) cgVoice(CG.R.ask, 2); }, Math.max(1300, d * 1000 + 350));
  }
}
// how long a line takes (recorded, or a guess for the device's voice)
function cgLineDur(line) {
  const l = typeof line === 'string' ? { t: line } : line;
  if (l.parts && l.parts.every(k => clipBuffers[k])) return l.parts.reduce((s, k) => s + clipBuffers[k].duration + .06, 0);
  if (clipBuffers[l.t]) return clipBuffers[l.t].duration;
  return .6 + l.t.replace(/[\u064B-\u0652…؟!.,\s]/g, '').length * .095;
}
function cgConfetti(x, y, col) {
  const t0 = performance.now(), list = [];
  for (let i = 0; i < 22; i++) { const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 5; list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, g: .12, s: 12 + Math.random() * 12, rot: Math.random() * 6, vr: (Math.random() - .5) * .3, t0, life: 1300, c: col && i % 3 ? col : CONF[i % CONF.length] }); }
  burst(list); sfx('popper', .6) || pop(1300);
}
// a letter found: its picture comes up where the letter was, with the word and the letter coloured in it
function cgShowPic(it, r) {
  const el = document.createElement('div'); el.className = 'cg-pic';
  const s = Math.min(Math.max(r.width, r.height) * 1.15, Math.min(innerWidth, innerHeight) * .4), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  el.style.width = Math.round(s) + 'px';
  el.style.left = Math.round(Math.max(8, Math.min(innerWidth - s - 8, cx - s / 2))) + 'px';
  el.style.top = Math.round(Math.max(8, Math.min(innerHeight - s * 1.3 - 8, cy - s * .6))) + 'px';
  const w = it.word || '', i = w.indexOf(it.letter);
  const word = i >= 0 ? `${w.slice(0, i)}<b>${w.slice(i, i + 1)}</b>${w.slice(i + 1)}` : w;
  el.innerHTML = `${it.pic}<span>${word}</span>`;
  cgEl.appendChild(el); cgLater(() => el.remove(), 2600);
}
// a round of a game played its own way (learn_modes.js) is solved: the same party and pace as «find it»
function cgModeWon(x, y, col, line) {
  if (!CG || CG.busy) return;
  CG.busy = true; CG.col = col || CG.col; cgConfetti(x, y, col);
  const g = CG_GAMES[CG.kind]; line = line || PRAISE[CG.round % PRAISE.length];
  cgLater(() => cgVoice(line, 2), 350);
  const wait = Math.max(2300, cgLineDur(line) * 1000 + 650);
  CG.round++;
  if (CG.round >= (g.rounds || 5)) cgLater(cgWin, wait - 400);
  else cgLater(() => { if (CG) { CG.busy = false; CG.miss = 0; CG_MODES[g.mode].round(); } }, wait);
}
function cgWin() {
  if (!CG) return;
  const g = CG_GAMES[CG.kind];
  cgLvAfter(CG.kind, CG.missAll);
  cgRow.innerHTML = ''; cgShow.innerHTML = ''; cgEl.classList.remove('has-show'); cgModeStop();
  celebrate(g.win || { show: 'شاطرة!', say: 'كمّلنا! شاطرة يا قمر!' });
  gardenAddFly(CG.col || cgShuffle(CG_COLORS)[0].c);   // garden.js: a butterfly for her garden
  cgLater(() => { if (CG) { CG = null; cgPick.hidden = false; cgFitPick(); } }, 3800);   // then the choice again
}
// the round's pictures as big as the space allows (one, two or three rows)
function cgFit() {
  const fit = (box, bs, aspect) => {
    if (!bs.length) return; const W = box.clientWidth, H = box.clientHeight; if (!W || !H) return;
    const n = bs.length, gap = Math.max(8, Math.min(W, H) * .04); let best = 0, bestW = 0;
    for (let rows = 1; rows <= (box.dataset.one ? 1 : 3); rows++) { const cols = Math.ceil(n / rows), w = Math.min((W - (cols - 1) * gap) / cols, ((H - (rows - 1) * gap) / rows) * aspect); if (w > bestW) { bestW = w; best = rows; } }
    box.style.setProperty('--gap', Math.floor(gap) + 'px');
    bs.forEach(b => { const z = parseFloat(b.style.getPropertyValue('--z')) || 1; b.style.width = Math.floor(bestW * z) + 'px'; b.style.height = Math.floor(bestW * z / aspect) + 'px'; if (b.classList.contains('cg-q')) b.style.fontSize = Math.floor(bestW * .5) + 'px'; });
  };
  const bs = [...cgRow.querySelectorAll('.cg-b')], sq = bs.length && bs.every(b => b.classList.contains('sq'));
  fit(cgRow, bs, sq ? 1 : 120 / 210);
  const ss = [...cgShow.children]; if (ss.length) fit(cgShow, ss, ss.some(x => x.querySelector('svg[viewBox="0 0 120 210"]')) ? 120 / 210 : 1);
}
document.getElementById('gameBtn').addEventListener('pointerdown', e => {
  e.preventDefault(); e.stopPropagation(); const g = e.currentTarget;
  g.classList.remove('bump'); void g.offsetWidth; g.classList.add('bump'); setTimeout(openColorGame, 200);
});
document.getElementById('cgHome').addEventListener('pointerdown', e => { e.preventDefault(); closeColorGame(); });
cgPick.addEventListener('pointerdown', e => {
  const b = e.target.closest('button[data-g]'); if (!b) return;
  e.preventDefault(); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  cgStart(b.dataset.g);
});
