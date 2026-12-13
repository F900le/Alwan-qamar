
// ===================================================================
//  colorgame.js — the balloons on the lawn open four little learning games, chosen from big
//  pictures: colours («وين اللون الأحمر؟»), shapes («وين النجمة؟»), animals («وين القطة؟», and the
//  right one tells what it says) and big and small («وين الكبير؟»). The right one pops into confetti;
//  a wrong one just says its own name and Lulu asks again (two misses and the right one glows).
//  No failing, no timer. 5 rounds, then a party, a butterfly for the garden, and the choice again.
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
const CG_GAMES = {
  colors: { count: [2, 2, 3, 3, 4], praise: ['برافو! لقيتيه!', 'صح! شاطرة!'], win: { show: 'بطلة الألوان!', say: 'كمّلنا! إنتي بطلة الألوان!' } },
  shapes: { count: [2, 2, 3, 3, 4], praise: ['صح! شاطرة!', 'برافو يا قمر!'], win: { show: 'بطلة الأشكال!', say: 'كمّلنا! إنتي بطلة الأشكال!' } },
  animals: { count: [2, 2, 3, 3, 4], praise: null, win: { show: 'بطلة الحيوانات!', say: 'كمّلنا! إنتي بطلة الحيوانات!' } },
  sizes: { count: [2, 2, 3, 2, 3], praise: ['صح! شاطرة!', 'برافو يا قمر!'], win: { show: 'شاطرة!', say: 'كمّلنا! شاطرة يا قمر!' } },
};
const CG_COUNT = CG_GAMES.colors.count;
const cgEl = document.getElementById('cgame'), cgRow = cgEl.querySelector('.cg-row'), cgPick = cgEl.querySelector('.cg-pick');
let CG = null, cgTimers = [];
const cgLater = (f, ms) => { const t = setTimeout(f, ms); cgTimers.push(t); return t; };
function cgClear() { cgTimers.forEach(clearTimeout); cgTimers = []; }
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
// the choice: four big pictures (each says its name when touched)
(function buildPick() {
  const icons = {
    colors: `<svg viewBox="0 0 120 120" aria-hidden="true"><g stroke="${cgEdge}" stroke-width="3"><ellipse cx="38" cy="50" rx="22" ry="27" fill="#EF5350"/><ellipse cx="82" cy="46" rx="22" ry="27" fill="#42A5F5"/><ellipse cx="60" cy="68" rx="22" ry="27" fill="#FFD54F"/></g><path d="M60 95q-4 10 2 20M38 77q-3 10 1 18M82 73q4 10-1 20" fill="none" stroke="#8D6E63" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    shapes: `<svg viewBox="0 0 120 120" aria-hidden="true"><g stroke="${cgEdge}" stroke-width="3" stroke-linejoin="round"><circle cx="34" cy="80" r="22" fill="#66BB6A"/><path d="M86 56L104 98H68Z" fill="#FFA726"/><path d="M60 8L68 30L92 31L73 45L80 68L60 54L40 68L47 45L28 31L52 30Z" fill="#AB47BC"/></g></svg>`,
    animals: cgAnimalSvg('01-cat'),
    sizes: `<svg viewBox="0 0 120 120" aria-hidden="true"><g stroke="${cgEdge}" stroke-width="3"><ellipse cx="44" cy="52" rx="32" ry="40" fill="#F48FB1"/><ellipse cx="98" cy="84" rx="14" ry="17" fill="#F48FB1"/></g><path d="M44 92q-4 10 2 22M98 101q-3 6 1 12" fill="none" stroke="#8D6E63" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  };
  for (const b of cgPick.querySelectorAll('button')) b.innerHTML = icons[b.dataset.g];
})();
function openColorGame() {
  cgClear(); cgEl.hidden = false; cgRow.innerHTML = ''; CG = null; cgPick.hidden = false;
  cgEl.appendChild(luluEl); luluEl.classList.remove('home'); luluEl.classList.add('up');
  pop(800); setTimeout(() => pop(1100), 100);
  discover('game:colors');
  sayClip('وش نلعب؟', 2);
}
function cgStart(kind) {
  if (!CG_GAMES[kind]) return;
  cgClear(); cgPick.hidden = true; cgRow.innerHTML = '';
  CG = { kind, round: 0, miss: 0, target: null, idle: 0, busy: false };
  discover('game:' + kind); pop(900);
  cgLater(cgRound, 1100);
}
function closeColorGame(quiet) {
  cgClear(); CG = null; cgEl.hidden = true; cgRow.innerHTML = ''; cgPick.hidden = true;
  if (typeof luluPlace === 'function') luluPlace();
  if (!quiet) { pop(700); gardenOnHome(); }   // garden.js: a butterfly may be waiting
}
// one round: what to show and which one to find
function cgItems(kind, n) {
  if (kind === 'colors') return cgShuffle(CG_COLORS).slice(0, n).map(c => ({ key: c.c, n: c.n, q: c.q, col: c.c, svg: balloonSvg(c.c) }));
  if (kind === 'shapes') { const cols = cgShuffle(CG_COLORS); return cgShuffle(CG_SHAPES).slice(0, n).map((s, i) => ({ key: s.k, n: s.n, q: s.q, col: cols[i].c, svg: cgShapeSvg(s.k, cols[i].c), cls: 'sq' })); }
  if (kind === 'animals') return cgShuffle(CG_ANIMALS).slice(0, n).map(a => ({ key: a.p, n: a.n, q: a.q, s: FRIEND_SAY[a.p], col: null, svg: cgAnimalSvg(a.p), cls: 'sq' }));
  // big and small: the same thing two or three times, in different sizes
  const sizes = n >= 3 ? CG_SIZES : [CG_SIZES[0], CG_SIZES[2]], balloon = Math.random() < .5;
  const c = cgShuffle(CG_COLORS)[0], a = cgShuffle(CG_ANIMALS)[0];
  return cgShuffle(sizes).map(z => ({ key: z.n, n: z.n, q: z.q, col: balloon ? c.c : null, z: z.z, svg: balloon ? balloonSvg(c.c) : cgAnimalSvg(a.p), cls: balloon ? '' : 'sq' }));
}
function cgRound() {
  if (!CG) return;
  const g = CG_GAMES[CG.kind], n = g.count[Math.min(CG.round, g.count.length - 1)], items = cgItems(CG.kind, n);
  const askable = items.filter(it => it.q);
  CG.target = askable[Math.floor(Math.random() * askable.length)]; CG.miss = 0; CG.busy = false;
  cgRow.innerHTML = ''; cgRow.classList.toggle('sizes', CG.kind === 'sizes');
  items.forEach((it, i) => {
    const b = document.createElement('button'); b.className = 'cg-b' + (it.cls ? ' ' + it.cls : ''); b.style.animationDelay = (i * -.7) + 's';
    if (it.z) b.style.setProperty('--z', it.z);
    b.innerHTML = it.svg; b.dataset.k = it.key;
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); cgTap(b, it); });
    cgRow.appendChild(b);
  });
  cgAsk();
}
function cgAsk() { if (!CG) return; sayClip(CG.target.q, 2); luluEl.classList.add('up'); CG.idle = 0; cgIdle(); }
// nobody tapped for a while: ask again (twice at most per round)
function cgIdle() { const r = CG && CG.round; cgLater(() => { if (CG && CG.round === r && !CG.busy && CG.idle < 2) { CG.idle++; sayClip(CG.target.q, 2); cgIdle(); } }, 11000); }
function cgTap(b, it) {
  if (!CG || CG.busy) return;
  if (it.key === CG.target.key) {
    CG.busy = true; b.classList.add('popped'); CG.col = it.col || CG.col;
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * .35, t0 = performance.now(), list = [];
    for (let i = 0; i < 22; i++) { const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 5; list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, g: .12, s: 12 + Math.random() * 12, rot: Math.random() * 6, vr: (Math.random() - .5) * .3, t0, life: 1300, c: it.col && i % 3 ? it.col : CONF[i % CONF.length] }); }
    burst(list); sfx('popper', .6) || pop(1300);
    const g = CG_GAMES[CG.kind], line = it.s || (g.praise ? g.praise[CG.round % g.praise.length] : 'صح! شاطرة!');
    cgLater(() => sayClip(line, 2), 350);
    const wait = Math.max(2300, ((clipBuffers[line] && clipBuffers[line].duration) || 1.4) * 1000 + 650);   // the next question after the praise
    CG.round++;
    if (CG.round >= g.count.length) cgLater(cgWin, wait - 400);
    else cgLater(cgRound, wait);
  } else {
    b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle');
    sayClip(it.n, 2); CG.miss++;
    if (CG.miss >= 2) cgRow.querySelectorAll('.cg-b').forEach(x => x.classList.toggle('glow', x.dataset.k === CG.target.key));   // two misses: the right one glows
    cgLater(() => { if (CG && !CG.busy) sayClip(CG.target.q, 2); }, 1300);
  }
}
function cgWin() {
  if (!CG) return;
  cgRow.innerHTML = '';
  celebrate(CG_GAMES[CG.kind].win);
  gardenAddFly(CG.col || cgShuffle(CG_COLORS)[0].c);   // garden.js: a butterfly for her garden
  cgLater(() => { if (CG) { CG = null; cgPick.hidden = false; } }, 3800);   // then the choice again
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
