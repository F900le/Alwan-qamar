
// ===================================================================
//  guide.js — Lulu the kitten (the guide), spoken button names, the ghost hand that shows
//  what to do, and the "يلا نتجهز" makeover journey through the rooms
// ===================================================================

// ---------- what every button is called (spoken in Noura's voice when tapped) ----------
const SAY_ROOM = { color: 'التلوين', nails: 'الأظافر', hair: 'الشعر', makeup: 'المكياج', clothes: 'الملابس', photo: 'التصوير' };
const SAY_TOOL = {
  color: { brush: 'الفرشاة', fill: 'السطل', eraser: 'المساحة', shape: 'الأشكال', sticker: 'الملصقات', pick: 'ناخذ اللون' },
  nails: { sponge: 'الإسفنجة', clipper: 'المقص', file: 'المبرد', cream: 'الكريم', polish: 'المناكير', dryer: 'المجفف', art: 'الرسم', gem: 'الزينة', ring: 'الخاتم' },
  nailart: { polish: 'اللون', brush: 'القلم', dots: 'النقط', stripes: 'الخطوط', hearts: 'القلوب', glitter: 'اللمعة', sticker: 'الملصقات', undo: 'تراجع', clear: 'نمسح' },
  hair: { wash: 'الشامبو', dryer: 'السشوار', comb: 'المشط', cut: 'المقص', oil: 'زيت الشعر', style: 'التسريحة', color: 'الصبغة', acc: 'الزينة' },
  makeup: { wash: 'الصابون', shadow: 'ظل العيون', lashes: 'الرموش', eyes: 'لون العيون', lips: 'الروج', blush: 'الخدود', gems: 'الفصوص', acc: 'الزينة' },
  clothes: { dress: 'الفساتين', top: 'البلايز', bottom: 'البناطيل', shoes: 'الجزم', hat: 'القبعات', bag: 'الشنط', color: 'الألوان', pattern: 'النقشات' },
  photo: { scene: 'المكان', frame: 'الإطار', sticker: 'الملصقات', album: 'الألبوم' },
};
const SAY_SIDE = { customer: 'الزبون', stage: 'المسرح', home: 'البيت', look: 'شكل اليد', newhand: 'يد جديدة', who: 'شخصيتي', newhair: 'شعر جديد', newface: 'وجه جديد', random: 'مفاجأة!', newoutfit: 'من جديد', shoot: 'صوّري!', save: 'احفظي الصورة', back: 'رجوع', next: 'الظفر الثاني' };
const SAY_ID = { undo: 'تراجع', trash: 'نمسح الكل', pagesBtn: 'الصور', guide: 'داخل الخط', homeA: 'البيت', playBtn: 'يلا نتجهز!' };
const SAY_SIZE = ['صغير', 'وسط', 'كبير'];

// a colour's everyday name, so every swatch can say what it is
function colorWord(c) {
  if (!c) return null;
  if (c === 'rainbow') return 'قوس قزح'; if (c === 'gold') return 'ذهبي';
  if (c[0] !== '#' || c.length !== 7) return null;
  const n = parseInt(c.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0; if (d) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
  if (l > .93) return 'أبيض'; if (l < .14) return 'أسود';
  if (s < .14) return l > .82 ? 'أبيض' : 'رمادي';
  if (h >= 8 && h < 50 && (l < .38 || (s < .35 && l < .62))) return 'بني';
  if (h < 12 || h >= 346) return l > .72 ? 'وردي' : 'أحمر';
  if (h < 42) return l > .72 ? 'بيج' : 'برتقالي';
  if (h < 68) return 'أصفر';
  if (h < 165) return 'أخضر';
  if (h < 205) return 'سماوي';
  if (h < 248) return l < .36 ? 'كحلي' : 'أزرق';
  if (h < 292) return 'بنفسجي';
  return l > .62 ? 'وردي' : 'فوشي';
}
function screenNow() { if (!homeEl.hidden) return 'home'; if (!salonEl.hidden && room) return roomId; return 'color'; }
function tabNow() { const s = screenNow(); return s === 'nailart' ? 'nails' : s; }
function labelOf(el) {
  if (el.dataset.say) return el.dataset.say;
  if (el.id && SAY_ID[el.id]) return SAY_ID[el.id];
  if (el.classList.contains('room')) return SAY_ROOM[el.dataset.room];
  if (el.classList.contains('home-btn')) return 'البيت';
  if (el.dataset.c) return colorWord(el.dataset.c);
  if (el.classList.contains('sz')) return SAY_SIZE[[...el.parentNode.children].indexOf(el)];
  if (el.closest('#tools') && el.dataset.tool) return SAY_TOOL.color[el.dataset.tool];
  if (el.closest('#sTools') && el.dataset.tool) return (SAY_TOOL[roomId] || {})[el.dataset.tool];
  if (el.closest('#sSide') && el.dataset.tool) return el.dataset.tool === 'jnext' ? null : SAY_SIDE[el.dataset.tool];
  return null;
}
let lastLabel = '', lastLabelAt = 0;
function speakLabel(text) {
  if (!text) return; const now = performance.now();
  if (text === lastLabel && now - lastLabelAt < 1600) return;
  lastLabel = text; lastLabelAt = now;
  if (VOICE_CLIPS[text]) sayClip(text, 1); else if (typeof ttsSay === 'function') ttsSay(text, 1);   // not recorded in Lulu's voice yet: the device says it
}

// ---------- Lulu ----------
const LULU_SVG = `<svg viewBox="0 0 200 220" aria-hidden="true">
  <g class="lb-tail"><path d="M150 186 C196 182 200 128 176 112 C166 106 160 116 168 124 C182 138 176 166 146 170 Z" fill="#FFBE7B" stroke="#8D5A2B" stroke-width="5" stroke-linejoin="round"/><path d="M178 126 l10 -4 M183 145 l11 2" stroke="#F29C4A" stroke-width="6" stroke-linecap="round"/></g>
  <ellipse cx="100" cy="168" rx="58" ry="48" fill="#FFBE7B" stroke="#8D5A2B" stroke-width="5"/>
  <ellipse cx="100" cy="178" rx="33" ry="31" fill="#FFF4E4"/>
  <ellipse cx="76" cy="208" rx="19" ry="10" fill="#FFF4E4" stroke="#8D5A2B" stroke-width="4"/><ellipse cx="124" cy="208" rx="19" ry="10" fill="#FFF4E4" stroke="#8D5A2B" stroke-width="4"/>
  <ellipse cx="66" cy="180" rx="13" ry="16" fill="#FFBE7B" stroke="#8D5A2B" stroke-width="4"/>
  <g class="lb-paw"><path d="M128 150 C150 150 150 196 136 196 C124 196 122 170 128 150 Z" fill="#FFBE7B" stroke="#8D5A2B" stroke-width="4" stroke-linejoin="round"/><ellipse cx="136" cy="192" rx="11" ry="9" fill="#FFF4E4" stroke="#8D5A2B" stroke-width="3.5"/></g>
  <path d="M52 62 L42 8 L92 40 Z" fill="#FFBE7B" stroke="#8D5A2B" stroke-width="5" stroke-linejoin="round"/><path d="M57 52 L52 24 L78 41 Z" fill="#F8BBD0"/>
  <path d="M148 62 L158 8 L108 40 Z" fill="#FFBE7B" stroke="#8D5A2B" stroke-width="5" stroke-linejoin="round"/><path d="M143 52 L148 24 L122 41 Z" fill="#F8BBD0"/>
  <ellipse cx="100" cy="88" rx="62" ry="54" fill="#FFBE7B" stroke="#8D5A2B" stroke-width="5"/>
  <path d="M88 40 l2 14 M100 37 v15 M112 40 l-2 14" stroke="#F29C4A" stroke-width="6" stroke-linecap="round"/>
  <ellipse cx="100" cy="112" rx="30" ry="20" fill="#FFF4E4"/>
  <g class="lb-eyes"><ellipse cx="76" cy="90" rx="12" ry="14" fill="#3E2723"/><ellipse cx="124" cy="90" rx="12" ry="14" fill="#3E2723"/><circle cx="80" cy="85" r="4.5" fill="#fff"/><circle cx="128" cy="85" r="4.5" fill="#fff"/><circle cx="72" cy="96" r="2" fill="#fff"/><circle cx="120" cy="96" r="2" fill="#fff"/></g>
  <ellipse cx="60" cy="110" rx="10" ry="6" fill="#F48FB1" opacity=".55"/><ellipse cx="140" cy="110" rx="10" ry="6" fill="#F48FB1" opacity=".55"/>
  <path d="M94 103 L106 103 L100 110 Z" fill="#F06292" stroke="#C2185B" stroke-width="2" stroke-linejoin="round"/>
  <path class="lb-mc" d="M88 114 Q94 121 100 113 Q106 121 112 114" fill="none" stroke="#5D3A1A" stroke-width="3.5" stroke-linecap="round"/>
  <g class="lb-mo"><path d="M90 114 Q100 108 110 114 Q108 128 100 128 Q92 128 90 114 Z" fill="#C2185B" stroke="#5D3A1A" stroke-width="3" stroke-linejoin="round"/><ellipse cx="100" cy="123" rx="6" ry="3.5" fill="#F48FB1"/></g>
  <path d="M40 106 L66 108 M38 118 L66 114 M160 106 L134 108 M162 118 L134 114" stroke="#8D5A2B" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>
  <g transform="translate(140 40) rotate(18)"><path d="M0 0 C-14 -14 -30 -4 -22 8 C-30 20 -12 24 0 0 Z M0 0 C14 -14 30 -4 22 8 C30 20 12 24 0 0 Z" fill="#F06292" stroke="#AD1457" stroke-width="3" stroke-linejoin="round"/><circle r="6" fill="#E91E63" stroke="#AD1457" stroke-width="3"/></g>
</svg>`;
const luluEl = document.createElement('div'); luluEl.id = 'lulu';
luluEl.innerHTML = `<div class="lb-bubble"><i></i></div>${LULU_SVG}`;
const luluBubble = luluEl.querySelector('.lb-bubble'), luluBubbleI = luluBubble.querySelector('i');
let luluTalkTimer = 0, luluDownTimer = 0, luluBusyUntil = 0;
function luluUp(ms) { luluEl.classList.add('up'); clearTimeout(luluDownTimer); if (ms) luluDownTimer = setTimeout(luluDown, ms); }
function luluDown() { if (luluEl.classList.contains('home')) return; luluEl.classList.remove('up', 'point'); luluBubble.classList.remove('show'); }
function luluShow(iconId) { if (!iconId) { luluBubble.classList.remove('show'); return; } luluBubbleI.innerHTML = ICONS[iconId] || ''; luluBubble.classList.add('show'); }
function luluPlace() {
  const s = screenNow();
  const parent = s === 'home' ? homeEl.querySelector('.hero') : s === 'color' ? board : document.getElementById('sBoard');
  if (luluEl.parentNode !== parent) parent.appendChild(luluEl);
  luluEl.classList.toggle('home', s === 'home');
  if (s !== 'home') luluDown();
}
// Lulu moves her mouth whenever the recorded voice speaks
window.onClipPlay = (dur, pri) => {
  luluEl.classList.add('talk'); clearTimeout(luluTalkTimer);
  luluTalkTimer = setTimeout(() => luluEl.classList.remove('talk'), dur * 1000 + 80);
  if (pri >= 2) luluUp(Math.max(2600, dur * 1000 + 1400));
};
window.onCelebrate = () => { luluUp(5200); luluEl.classList.remove('jump'); void luluEl.offsetWidth; luluEl.classList.add('jump'); setTimeout(() => luluEl.classList.remove('jump'), 1700); };
luluEl.addEventListener('pointerdown', e => {
  e.preventDefault(); e.stopPropagation(); lastTouch = performance.now();
  luluUp(3200); if (!sfx('meow', .8, .95 + Math.random() * .15)) pop(1100);
  luluEl.classList.remove('jump'); void luluEl.offsetWidth; luluEl.classList.add('jump'); setTimeout(() => luluEl.classList.remove('jump'), 600);
  setTimeout(() => { if (!giveHint(true)) sayClip('مياو! أنا لولو!', 2); }, 450);
});

// ---------- the ghost hand: shows a tap on a button, then on the board ----------
const GHOST_SVG = `<svg viewBox="0 0 100 120" aria-hidden="true"><path d="M30 60 V16 a9 9 0 0 1 18 0 V50 V42 a8 8 0 0 1 16 0 V54 V48 a8 8 0 0 1 16 0 V60 V56 a7 7 0 0 1 14 0 V82 C94 104 80 116 60 116 H50 C36 116 28 108 20 96 L6 72 C2 64 12 58 18 64 L30 76 Z" fill="#fff" stroke="#5D4037" stroke-width="5" stroke-linejoin="round"/><path d="M48 50 v14 M64 54 v12 M80 60 v10" stroke="#BCAAA4" stroke-width="3.5" stroke-linecap="round"/></svg>`;
const ghostEl = document.createElement('div'); ghostEl.id = 'ghost'; ghostEl.innerHTML = GHOST_SVG; document.body.appendChild(ghostEl);
let ghostRun = 0;
function ghostStop() { ghostRun++; ghostEl.getAnimations().forEach(a => a.cancel()); ghostEl.style.opacity = 0; }
function ripple(x, y) { const r = document.createElement('div'); r.className = 'ghost-ripple'; r.style.left = x + 'px'; r.style.top = y + 'px'; document.body.appendChild(r); setTimeout(() => r.remove(), 700); }
// steps: [{ x, y, tap?: fn, rub?: true }] in screen pixels; the fingertip is at 38% / 6% of the hand
async function ghostShow(steps) {
  const run = ++ghostRun; if (!steps.length) return;
  const sz = Math.max(56, Math.min(110, innerHeight * .12)), w = sz, h = sz * 1.2, ox = w * .38, oy = h * .06;
  ghostEl.style.width = w + 'px'; ghostEl.style.height = h + 'px';
  const at = (p, s = 1) => `translate(${p.x - ox}px, ${p.y - oy}px) scale(${s})`;
  const first = steps[0], start = { x: first.x + w * .9, y: first.y + h * .9 };
  const go = (kf, ms) => run === ghostRun ? ghostEl.animate(kf, { duration: ms, easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => {}) : Promise.resolve();
  await go([{ transform: at(start), opacity: 0 }, { transform: at(first), opacity: .95 }], 650);
  for (let i = 0; i < steps.length; i++) {
    if (run !== ghostRun) return;
    const p = steps[i];
    if (i) await go([{ transform: at(steps[i - 1]), opacity: .95 }, { transform: at(p), opacity: .95 }], 700);
    if (run !== ghostRun) return;
    if (p.rub) { await go([0, 1, 2, 3, 4].map(k => ({ transform: at({ x: p.x + (k % 2 ? 22 : -22), y: p.y + (k % 2 ? 6 : -6) }), opacity: .95 })), 900); }
    else { await go([{ transform: at(p, 1) }, { transform: at(p, .82) }, { transform: at(p, 1) }], 380); ripple(p.x, p.y); }
    if (run !== ghostRun) return;
    if (p.tap) p.tap();
  }
  await go([{ opacity: .95 }, { opacity: 0 }], 400);
}
function centerOf(el) { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
function salonPt(x, y) { const r = sCanvas.getBoundingClientRect(); return { x: r.left + x / 1200 * r.width, y: r.top + y / 800 * r.height }; }
function toolButton(id) { return document.querySelector(`#sTools .btn[data-tool="${id}"]`) || document.querySelector(`#sSide .btn[data-tool="${id}"]`); }
// where on the board a tool is used, in page coordinates (null: the tool works from the bottom bar)
function useSpot(id, tool) {
  const nail = i => [FINGERS[Math.max(0, i)].nx, FINGERS[Math.max(0, i)].ny];
  if (id === 'nails') {
    if (tool === 'sponge') { const d = S.dirt.find(d => d.o > .05); return d ? [d.x, d.y] : [PALM.x, PALM.y]; }
    if (tool === 'clipper') return nail(S.nails.findIndex(n => n.ext > .3));
    if (tool === 'file') return nail(S.nails.findIndex(n => n.filed < 1));
    if (tool === 'cream') return [PALM.x, PALM.y];
    if (tool === 'polish') return nail(S.nails.findIndex(n => !n.color));
    if (tool === 'dryer') return nail(S.nails.findIndex(n => n.wet > 0));
    if (tool === 'art') return nail(S.nails.findIndex(n => !n.art.matched));
    if (tool === 'gem') return nail(1);
    if (tool === 'ring') { const f = FINGERS[3]; return [f.bx + f.dx * f.len * .3, f.by + f.dy * f.len * .3]; }
  }
  if (id === 'hair') return ['wash', 'dryer', 'comb', 'cut', 'acc'].includes(tool) ? [650, 235] : null;
  if (id === 'makeup') {
    const P2 = (gx, gy) => [MTX + gx * MZ, MTY + gy * MZ];
    if (tool === 'wash') { const d = G.face.dirt.find(d => d.o > .05); return d ? P2(d.x, d.y) : P2(600, 470); }
    if (['shadow', 'lashes', 'eyes'].includes(tool)) return P2(EYE_L[0], EYE_L[1] - 8);
    if (tool === 'lips') return P2(MOUTH[0], MOUTH[1]);
    if (tool === 'blush') return P2(CHEEK_L[0], CHEEK_L[1]);
    if (tool === 'gems') return P2(CHEEK_R[0], CHEEK_R[1] - 40);
    return null;
  }
  return null;
}
// show the next step: Lulu names the tool, the hand taps it (and really picks it), then shows where to use it
function giveHint(spoken) {
  const s = screenNow(); if (s === 'home' || s === 'color' || !room || !room.hint) return false;
  const tool = room.hint(); if (!tool) return false;
  const btn = toolButton(tool); if (!btn) return false;
  const label = (SAY_TOOL[roomId] || {})[tool] || SAY_SIDE[tool];
  luluUp(4200); luluEl.classList.add('point'); luluShow((room.tools.find(t => t.id === tool) || {}).icon || tool);
  if (spoken !== false && label) sayChain(['يلا جرّبي', label], 2);
  const steps = [{ ...centerOf(btn), tap: () => { if (room.tools.some(t => t.id === tool) && room.tool !== tool) { setSTool(tool); pop(620); } } }];
  const spot = useSpot(roomId, tool);
  if (spot) steps.push({ ...salonPt(spot[0], spot[1]), rub: ['sponge', 'wash', 'comb', 'dryer', 'cream', 'file'].includes(tool) });
  else if (sBottomEl.children.length || room.bottom) steps.push({ ...centerOf(sBottomEl) });
  ghostShow(steps);
  return true;
}

// ---------- room intros (the first visits), idle nudges ----------
const INTRO = { color: 'يلا نلوّن! اختاري لون وارسمي', nails: 'يلا نسوي أظافر حلوة! أول شي نغسل اليد', hair: 'يلا نسوي شعرك! أول شي نغسله', makeup: 'يلا نسوي مكياج! أول شي نغسل الوجه', clothes: 'يلا نلبس! اختاري فستان حلو', photo: 'يلا نتصوّر! اضغطي الكاميرا' };
const GUIDE = loadJSON('qamar-guide', { seen: {} });
// parents can switch off Lulu speaking up by herself (room intros, idle nudges, the ghost hand);
// she still helps when Qamar taps her, and the «يلا نتجهز» journey still guides
let HINTS = true; try { HINTS = localStorage.getItem('qamar-hints') !== '0'; } catch {}
let lastTouch = performance.now(), idleNudges = 0, introTimer = 0;
function introFor(tab) {
  clearTimeout(introTimer);
  introTimer = setTimeout(() => {
    if (tabNow() !== tab) return;
    sayClip(INTRO[tab], 2); luluUp(4200);
    if (tab === 'color') {
      const sw = document.querySelector('#colors .sw'); const r = paint.getBoundingClientRect();
      luluShow('brush'); ghostShow([{ ...centerOf(sw) }, { x: r.left + r.width * .45, y: r.top + r.height * .55, rub: true }]);
    } else setTimeout(() => { if (tabNow() === tab) giveHint(false); }, 1600);
  }, 900);
}
function onScreen(tab) {
  luluPlace(); ghostStop(); clearTimeout(introTimer); idleNudges = 0; lastTouch = performance.now();
  if (tab === 'home') { if (window.gardenStarted) setTimeout(() => gardenOnHome(), 0); return; }   // garden.js: what grew while she was away
  setTimeout(() => discover('room:' + tab), 0);   // first time in this room: a sticker (album.js runs after this file)
  if (J.on && tab === J.order[J.i]) {
    if (!J.intro[J.i]) { J.intro[J.i] = 1; saveJ(); introFor(tab); }
    return;
  }
  const seen = GUIDE.seen[tab] || 0;
  if (HINTS && seen < 2 && INTRO[tab]) { GUIDE.seen[tab] = seen + 1; saveSoon('qamar-guide', () => GUIDE, 200); introFor(tab); }
}
window.onRoomShown = (tab, id) => { if (id !== 'nailart') onScreen(tab); else { luluPlace(); ghostStop(); } };
document.addEventListener('pointerdown', e => {
  lastTouch = performance.now(); idleNudges = 0;
  if (e.target.closest && !e.target.closest('#lulu')) ghostStop();
  const el = e.target.closest && e.target.closest('button, .sz');
  if (el) { const t = labelOf(el); if (t) speakLabel(t); }
}, { capture: true });
function dialogOpen() { return ['look', 'who', 'ask', 'parents', 'pages', 'photoView', 'album', 'bed', 'cust', 'crop', 'works', 'workView', 'cgame'].some(id => { const d = document.getElementById(id); return d && !d.hidden; }) || gate.classList.contains('show'); }
setInterval(() => {
  if (document.hidden || dialogOpen()) return;
  const s = screenNow(), idle = performance.now() - lastTouch;
  journeyTick(s);
  if (!HINTS && !J.on) return;
  if (idle < 13000 || idleNudges >= 2 || performance.now() < luluBusyUntil) return;
  if (s === 'home') { if (idleNudges < 1) { idleNudges++; lastTouch = performance.now(); sayClip('هلا قموري! أنا لولو. يلا نلعب؟', 2); ghostShow([{ ...centerOf(document.getElementById('playBtn')) }]); const pb = document.getElementById('playBtn'); pb.classList.add('invite'); setTimeout(() => pb.classList.remove('invite'), 6000); } return; }
  if (s === 'color' || s === 'nailart') return;
  idleNudges++; lastTouch = performance.now();
  if (idleNudges === 2) sayClip('وين قموري؟ يلا نكمّل!', 2);
  giveHint(idleNudges === 1);
}, 1000);

// ---------- the journey: nails → hair → makeup → clothes → photo ----------
const J_ORDER = ['nails', 'hair', 'makeup', 'clothes', 'photo'];
const J_NEXT = { hair: 'يلا نروح للشعر!', makeup: 'يلا نروح للمكياج!', clothes: 'يلا نروح للملابس!', photo: 'يلا نروح نتصوّر!' };
let J = loadJSON('qamar-journey', null);
if (!J || !J.on || Date.now() - (J.t0 || 0) > 3 * 3600e3) J = { on: false, order: J_ORDER, i: 0, t0: 0, intro: {}, called: {} };
function saveJ() { saveSoon('qamar-journey', () => J, 100); }
function outfitChosen() { const O = G.outfit; return !!O.dress || (O.top && (O.top.id !== 'tee' || O.top.col !== '#FFFFFF')); }
function roomDone(tab) {
  if (tab === 'nails') return S.nails.every(n => n.color);
  if (tab === 'hair') { const H = G.people.girl.hair; return !!(H.clean && H.wet === 0 && H.frizz < .03 && H.styled); }
  if (tab === 'makeup') { const F = G.people.girl.face; return !!(F.shadow.l && F.shadow.r && F.lips && F.blush.l >= .5 && F.blush.r >= .5); }
  if (tab === 'clothes') return !!(outfitChosen() && G.outfit.shoes);
  if (tab === 'photo') return !!(P.album.length && P.album[0].t > J.t0);
  return false;
}
function hasProgress() { const P0 = G.people.girl; return S.nails.some(n => n.color) || P0.hair.clean || P0.face.shadow.l || P0.face.lips || outfitChosen(); }
function freshMakeover() {
  S = newHandState(); for (let i = 0; i < 5; i++) clearArt(i); sParts = [];
  G.cur = 'girl'; G.hair = newHair(); G.face = newFace(); G.outfit = newOutfit(); G.said = { photoFirst: 1 };
  saveSalon(); saveGirl();
}
function startJourney(fresh) {
  if (fresh) freshMakeover();
  J = { on: true, order: J_ORDER, i: 0, t0: Date.now(), intro: { 0: 1 }, called: {} }; saveJ();
  enterRoom('nails', () => setTimeout(() => { sayClip('يلا نتجهز! أول شي الأظافر', 2); luluUp(4000); setTimeout(() => giveHint(false), 2600); }, 350));
}
function journeyNext() {
  if (!J.on || J.i >= J.order.length - 1) return;
  J.i++; J.intro[J.i] = 1; saveJ(); sfx('magic', .35) || chime();
  showRoom(J.order[J.i]);
  setTimeout(() => { sayClip(INTRO[J.order[J.i]], 2); luluUp(4000); setTimeout(() => { if (J.on) giveHint(false); }, 2400); }, 600);
}
function cheerShowing() { return document.getElementById('cheer').classList.contains('show'); }
function journeyTick(s) {
  const btn = document.querySelector('#sSide .btn[data-tool="jnext"]');
  if (!J.on) return;
  const tab = s === 'nailart' ? 'nails' : s;
  if (tab !== J.order[J.i]) return;
  const done = roomDone(tab);
  if (btn) btn.classList.toggle('ready', done);
  if (!done || J.called[J.i] || cheerShowing() || clipBusy()) return;
  J.called[J.i] = 1; saveJ();
  if (tab === 'photo') {          // the finale
    setTimeout(() => { celebrate({ show: 'خلصنا! 🎉', say: 'خلصنا! إنتي أحلى قمر في الدنيا!' }); J.on = false; saveJ(); }, 1200);
    // and then the show: the stage opens by itself
    setTimeout(() => { if (tabNow() === 'photo' && roomId === 'photo' && ROOMS.photo.view !== 'stage' && !dialogOpen()) ROOMS.photo.toggleStage(); }, 6200);
    return;
  }
  const next = J.order[J.i + 1];
  setTimeout(() => {
    if (!J.on || tabNow() !== tab) return;
    sayClip(J_NEXT[next], 2); luluUp(4000); luluEl.classList.add('point'); luluShow('room_' + next);
    const b = document.querySelector('#sSide .btn[data-tool="jnext"]'); if (b && s !== 'nailart') ghostShow([{ ...centerOf(b) }]);
  }, 700);
}
// the glowing door to the next room, in the side column while the journey is on
window.onBuildSide = () => {
  if (!J.on) return;
  const tab = room.tab || roomId; if (roomId === 'nailart' || tab !== J.order[J.i] || J.i >= J.order.length - 1) return;
  const next = J.order[J.i + 1];
  const b = sideBtn({ id: 'jnext', icon: 'room_' + next, name: SAY_ROOM[next] }, () => journeyNext());
  b.classList.add('jnext'); b.classList.toggle('ready', roomDone(tab));
};
const playBtn = document.getElementById('playBtn');
playBtn.addEventListener('pointerdown', e => {
  e.preventDefault(); playBtn.classList.remove('bounce'); void playBtn.offsetWidth; playBtn.classList.add('bounce'); pop(700); setTimeout(() => pop(1000), 90);
  setTimeout(() => {
    if (J.on && J.i > 0) { enterRoom(J.order[J.i]); return; }
    if (hasProgress()) askKid(() => startJourney(true), () => startJourney(false));
    else startJourney(false);
  }, 220);
});

// the screen the game opened on
luluPlace();
if (!salonEl.hidden && room) { buildSide(); updateHint(); }
onScreen(tabNow());

// ---------- parents: Lulu's hints on / off ----------
const hintSeg = document.getElementById('hintSeg');
function markHintSeg() { hintSeg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === (HINTS ? '1' : '0'))); }
hintSeg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { HINTS = b.dataset.v === '1'; try { localStorage.setItem('qamar-hints', HINTS ? '1' : '0'); } catch {} if (!HINTS) ghostStop(); markHintSeg(); pop(800); }));
markHintSeg();
