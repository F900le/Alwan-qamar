// ===================================================================
//  colorgame.js — «لعبة الألوان»: balloons on the lawn; Lulu asks «وين اللون الأحمر؟».
//  The right balloon pops into confetti; a wrong one just says its own colour and Lulu asks
//  again (two misses and the right one glows). No failing, no timer. 5 rounds, then a party.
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
const CG_COUNT = [2, 2, 3, 3, 4], CG_PRAISE = ['برافو! لقيتيه!', 'صح! شاطرة!'];
const cgEl = document.getElementById('cgame'), cgRow = cgEl.querySelector('.cg-row'), cgAgain = document.getElementById('cgAgain');
let CG = null, cgTimers = [];
const cgLater = (f, ms) => { const t = setTimeout(f, ms); cgTimers.push(t); return t; };
function cgClear() { cgTimers.forEach(clearTimeout); cgTimers = []; }
function balloonSvg(c) {
  return `<svg viewBox="0 0 120 210" aria-hidden="true"><path d="M60 150 C52 168 70 178 58 196 C52 205 62 210 60 210" fill="none" stroke="#8D6E63" stroke-width="3" stroke-linecap="round"/>`
    + `<ellipse cx="60" cy="72" rx="52" ry="64" fill="${c}" stroke="rgba(60,30,20,.45)" stroke-width="3"/>`
    + `<path d="M53 136 L67 136 L60 147 Z" fill="${c}" stroke="rgba(60,30,20,.45)" stroke-width="2.5" stroke-linejoin="round"/>`
    + `<ellipse cx="40" cy="46" rx="10" ry="18" transform="rotate(25 40 46)" fill="#fff" opacity=".55"/></svg>`;
}
function openColorGame() {
  cgClear(); cgEl.hidden = false; cgAgain.hidden = true;
  cgEl.appendChild(luluEl); luluEl.classList.remove('home'); luluEl.classList.add('up');
  CG = { round: 0, miss: 0, target: null, idle: 0, busy: false };
  pop(800); setTimeout(() => pop(1100), 100);
  discover('game:colors');
  sayClip('يلا نلعب لعبة الألوان!', 2);
  cgLater(cgRound, 2400);
}
function closeColorGame(quiet) {
  cgClear(); CG = null; cgEl.hidden = true; cgRow.innerHTML = '';
  if (typeof luluPlace === 'function') luluPlace();
  if (!quiet) pop(700);
}
function cgRound() {
  if (!CG) return;
  const n = CG_COUNT[Math.min(CG.round, CG_COUNT.length - 1)];
  const pool = CG_COLORS.slice().sort(() => Math.random() - .5).slice(0, n);
  CG.target = pool[Math.floor(Math.random() * n)]; CG.miss = 0; CG.busy = false;
  cgRow.innerHTML = '';
  pool.forEach((col, i) => {
    const b = document.createElement('button'); b.className = 'cg-b'; b.style.animationDelay = (i * -.7) + 's';
    b.innerHTML = balloonSvg(col.c); b.dataset.c = col.c;
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); cgTap(b, col); });
    cgRow.appendChild(b);
  });
  cgAsk();
}
function cgAsk() { if (!CG) return; sayClip(CG.target.q, 2); luluEl.classList.add('up'); CG.idle = 0; cgIdle(); }
// nobody tapped for a while: ask again (twice at most per round)
function cgIdle() { const r = CG && CG.round; cgLater(() => { if (CG && CG.round === r && !CG.busy && CG.idle < 2) { CG.idle++; sayClip(CG.target.q, 2); cgIdle(); } }, 11000); }
function cgTap(b, col) {
  if (!CG || CG.busy) return;
  if (col === CG.target) {
    CG.busy = true; b.classList.add('popped');
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * .35, t0 = performance.now(), list = [];
    for (let i = 0; i < 22; i++) { const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 5; list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, g: .12, s: 12 + Math.random() * 12, rot: Math.random() * 6, vr: (Math.random() - .5) * .3, t0, life: 1300, c: i % 3 ? col.c : CONF[i % CONF.length] }); }
    burst(list); sfx('popper', .6) || pop(1300);
    cgLater(() => sayClip(CG_PRAISE[CG.round % CG_PRAISE.length], 2), 350);
    CG.round++;
    if (CG.round >= CG_COUNT.length) cgLater(cgWin, 1900);
    else cgLater(cgRound, 2300);
  } else {
    b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle');
    sayClip(col.n, 2); CG.miss++;
    if (CG.miss >= 2) cgRow.querySelectorAll('.cg-b').forEach(x => x.classList.toggle('glow', x.dataset.c === CG.target.c));   // two misses: the right one glows
    cgLater(() => { if (CG && !CG.busy) sayClip(CG.target.q, 2); }, 1300);
  }
}
function cgWin() {
  if (!CG) return;
  cgRow.innerHTML = '';
  celebrate({ show: 'بطلة الألوان!', say: 'كمّلنا! إنتي بطلة الألوان!' });
  cgLater(() => { if (CG) cgAgain.hidden = false; }, 3800);
}
document.getElementById('gameBtn').addEventListener('pointerdown', e => {
  e.preventDefault(); e.stopPropagation(); const g = e.currentTarget;
  g.classList.remove('bump'); void g.offsetWidth; g.classList.add('bump'); setTimeout(openColorGame, 200);
});
document.getElementById('cgHome').addEventListener('pointerdown', e => { e.preventDefault(); closeColorGame(); });
cgAgain.addEventListener('pointerdown', e => { e.preventDefault(); cgAgain.hidden = true; CG = { round: 0, miss: 0, target: null, idle: 0, busy: false }; pop(900); cgRound(); });
