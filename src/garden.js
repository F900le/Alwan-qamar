
// ===================================================================
//  garden.js — «حديقة قمر»: what she makes grows in front of her house. Every new drawing plants a
//  flower in its main colour, every learning game won brings a butterfly, and some finished pages
//  come alive: her own coloured cat walks along the garden, her butterfly flies round the roof, her
//  fish swims in a bowl. Drawn inside the house picture (house units, 1000 × 720), so it fits every
//  screen. State: localStorage 'qamar-garden'; the cut-outs: IndexedDB 'pages', key 'friend:<page>'
//  (both travel in the parents' backup file).
// ===================================================================
// flowerbed slots: a front and a back row along the house's base, with a path in the middle for
// the fish bowl and her own flower; filled from the path outwards
const FLOWER_SLOTS = (() => {
  const s = [];
  [160, 205, 250, 295, 340, 380, 620, 660, 705, 750, 795, 840].forEach(x => s.push([x, 724]));
  [182, 228, 274, 320, 362, 638, 680, 726, 772, 818].forEach(x => s.push([x, 704]));
  return s.sort((a, b) => Math.abs(a[0] - 500) - Math.abs(b[0] - 500) || b[1] - a[1]);
})();
let GARDEN = { flowers: [], flies: [], friends: [], seen: 0, n: 0 };
try { const g = JSON.parse(localStorage.getItem('qamar-garden') || 'null'); if (g && typeof g === 'object') GARDEN = Object.assign(GARDEN, g); } catch {}
function saveGarden() { try { localStorage.setItem('qamar-garden', JSON.stringify(GARDEN)); } catch {} }
// page → how it lives in the garden: [kind, height in house units, which way the picture faces (1 right, -1 left, 0 front)]
const FRIENDS = {
  '01-cat': ['walk', 76, 0], '02-dog': ['walk', 76, -1], '03-fish': ['swim', 34, -1], '04-lion': ['walk', 78, 0],
  '05-elephant': ['walk', 80, 0], '06-duck': ['float', 62, -1], '07-turtle': ['crawl', 46, 1], '08-butterfly': ['fly', 60, 0],
  '09-rabbit': ['hop', 70, 0], '10-bear': ['walk', 78, 0], '15-flower': ['plant', 80, 0], '16-car': ['drive', 54, 1],
};
const GARDEN_SAY = { friend: 'شوفي! رسمتك تلعب في الحديقة!', flower: 'شوفي! طلعت وردة جديدة في الحديقة!', fly: 'شوفي! جات فراشة للحديقة!' };
// what a friend says when she taps it: the same lines as the animals game
const FRIEND_SAY = {
  '01-cat': 'القطة تقول: مياو!', '02-dog': 'الكلب يقول: هو هو!', '03-fish': 'السمكة تسبح في البحر!', '04-lion': 'الأسد يقول: غرررر!',
  '05-elephant': 'الفيل عنده خرطوم طويل!', '06-duck': 'البطة تقول: كواك كواك!', '07-turtle': 'السلحفاة تمشي شوي شوي!',
  '08-butterfly': 'الفراشة تطير!', '09-rabbit': 'الأرنب ينط ينط!', '10-bear': 'الدب يحب العسل!', '15-flower': 'وردة', '16-car': 'سيارة',
};
const shadeHex = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); };

// ---------- from a finished page: its main colour, and (for some pages) a cut-out of her drawing ----------
const CUT_S = 4, CUT_W = Math.floor(1240 / CUT_S), CUT_H = Math.floor(H / CUT_S);   // the page without its example box, at a quarter
function cutMask() {   // 1 = the paper around the drawing: reached from the edge without crossing a black line
  const bg = new Uint8Array(CUT_W * CUT_H), st = [];
  const push = (x, y) => { const i = y * CUT_W + x; if (!bg[i] && !barrier[y * CUT_S * W + x * CUT_S]) { bg[i] = 1; st.push(i); } };
  for (let x = 0; x < CUT_W; x++) { push(x, 0); push(x, CUT_H - 1); }
  for (let y = 0; y < CUT_H; y++) { push(0, y); push(CUT_W - 1, y); }
  while (st.length) { const i = st.pop(), x = i % CUT_W, y = (i / CUT_W) | 0; if (x > 0) push(x - 1, y); if (x < CUT_W - 1) push(x + 1, y); if (y > 0) push(x, y - 1); if (y < CUT_H - 1) push(x, y + 1); }
  return bg;
}
function quarterOf(...layers) {
  const c = document.createElement('canvas'); c.width = CUT_W; c.height = CUT_H;
  const x = c.getContext('2d', { willReadFrequently: true });
  for (const l of layers) { if (l === '#fff') { x.fillStyle = '#fff'; x.fillRect(0, 0, CUT_W, CUT_H); } else x.drawImage(l, 0, 0, CUT_W * CUT_S, CUT_H * CUT_S, 0, 0, CUT_W, CUT_H); }
  return [c, x];
}
function mainColour(bg, lined) {
  const [, x] = quarterOf(paint), d = x.getImageData(0, 0, CUT_W, CUT_H).data, votes = new Map();
  for (let i = 0; i < CUT_W * CUT_H; i++) {
    if (lined && bg[i]) continue; const k = i * 4; if (d[k + 3] < 200) continue;
    const [h, s, l] = rgbHsl(d[k], d[k + 1], d[k + 2]); if (l > 90 || l < 12 || s < 20) continue;
    const key = Math.round(h / 15) % 24, v = votes.get(key) || [0, 0, 0, 0]; v[0]++; v[1] += d[k]; v[2] += d[k + 1]; v[3] += d[k + 2]; votes.set(key, v);
  }
  let best = null; for (const v of votes.values()) if (!best || v[0] > best[0]) best = v;
  return best && '#' + [best[1], best[2], best[3]].map(t => Math.round(t / best[0]).toString(16).padStart(2, '0')).join('');
}
async function friendCut(bg) {
  const [c, x] = quarterOf('#fff', paint, overlay), img = x.getImageData(0, 0, CUT_W, CUT_H), d = img.data;
  let x0 = CUT_W, y0 = CUT_H, x1 = -1, y1 = -1;
  for (let i = 0; i < CUT_W * CUT_H; i++) {
    if (bg[i]) { d[i * 4 + 3] = 0; continue; }
    const px = i % CUT_W, py = (i / CUT_W) | 0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
  }
  if (x1 < 0) return null;
  x.putImageData(img, 0, 0);
  x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1);
  const w = Math.min(CUT_W - x0, x1 - x0 + 2), h = Math.min(CUT_H - y0, y1 - y0 + 2), o = document.createElement('canvas'); o.width = w; o.height = h;
  o.getContext('2d').drawImage(c, x0, y0, w, h, 0, 0, w, h);
  const blob = await new Promise(r => o.toBlob(r, 'image/png'));
  return blob && { blob, box: { x: x0 * CUT_S, y: y0 * CUT_S, w: w * CUT_S, h: h * CUT_S } };
}
// called by gallery.js whenever a drawing is finished (fresh = a new memory, not the same one finished better)
async function gardenOnWork(pg, fresh) {
  try {
    const lined = pg.shapes.length > 0, bg = cutMask();
    if (fresh) plantFlower(mainColour(bg, lined) || '#F48FB1');
    if (!FRIENDS[pg.name]) return;
    const cut = await friendCut(bg); if (!cut) return;
    await dbPut('friend:' + pg.name, cut.blob);
    if (friendUrls[pg.name]) { URL.revokeObjectURL(friendUrls[pg.name]); delete friendUrls[pg.name]; }
    const had = GARDEN.friends.some(f => f.p === pg.name);
    if (fresh || !had) {
      GARDEN.friends = GARDEN.friends.filter(f => f.p !== pg.name); GARDEN.friends.push({ p: pg.name, t: Date.now() });
      if (GARDEN.friends.length > 8) GARDEN.friends.shift();
      saveGarden(); scheduleAlive(cut, pg.name);
    }
  } catch {}
}
function plantFlower(c) {
  const s = (GARDEN.n || 0) % FLOWER_SLOTS.length; GARDEN.n = (GARDEN.n || 0) + 1;
  GARDEN.flowers = GARDEN.flowers.filter(f => f.s !== s);
  GARDEN.flowers.push({ c, t: Date.now(), s, k: Math.floor(Math.random() * 3) }); saveGarden();
}
function gardenAddFly(c) { GARDEN.flies.push({ c: c || '#F48FB1', t: Date.now() }); if (GARDEN.flies.length > 3) GARDEN.flies.shift(); saveGarden(); }

// ---------- the moment a drawing comes alive (in the colouring room, after the party) ----------
function scheduleAlive(cut, name) {
  const url = URL.createObjectURL(cut.blob); let tries = 0;
  const go = () => {
    if (PAGES[page].name !== name || tabNow() !== 'color' || !document.getElementById('bed').hidden) { URL.revokeObjectURL(url); return; }   // she moved on: the garden shows it later
    if ((performance.now() < clipEnd || cheerShowing() || dialogOpen() || document.querySelector('.stk-fly')) && tries++ < 20) { setTimeout(go, 700); return; }
    aliveShow(url, cut.box);
  };
  setTimeout(go, 5600);
}
function aliveShow(url, box) {
  const r = paint.getBoundingClientRect(), k = r.width / W, el = document.createElement('img');
  el.className = 'alive'; el.alt = ''; el.src = url;
  const L = r.left + box.x * k, T = r.top + box.y * k, w = box.w * k, h = box.h * k;
  Object.assign(el.style, { left: L + 'px', top: T + 'px', width: w + 'px', height: h + 'px' });
  document.body.appendChild(el);
  const dx = innerWidth * .1 - (L + w / 2), dy = -(T + h * .9);   // up and away, towards the house
  el.animate([
    { transform: 'translate(0,0) scale(1) rotate(0deg)' },
    { transform: 'translate(0,-5%) scale(1.06) rotate(-6deg)', offset: .12 },
    { transform: 'translate(0,0) scale(1) rotate(6deg)', offset: .24 },
    { transform: 'translate(0,-12%) scale(1.08) rotate(-4deg)', offset: .38 },
    { transform: `translate(${dx * .35}px,${dy * .45}px) scale(.8) rotate(8deg)`, offset: .7 },
    { transform: `translate(${dx}px,${dy}px) scale(.35) rotate(-10deg)`, opacity: 1, offset: .95 },
    { transform: `translate(${dx}px,${dy}px) scale(.3)`, opacity: 0 },
  ], { duration: 3600, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => { el.remove(); URL.revokeObjectURL(url); };
  sfx('magic', .4) || chime();
  setTimeout(() => sayClip('رسمتك صارت حيّة! راحت للحديقة!', 2), 300);
}

// ---------- drawing the garden (inside the house picture) ----------
const friendUrls = {};
async function friendUrl(p) {
  if (friendUrls[p]) return friendUrls[p];
  const b = await dbGet('friend:' + p); if (!b) return null;
  return (friendUrls[p] = URL.createObjectURL(b));
}
function flowerSvg(f) {   // drawn with its foot at (0,0)
  const tall = f.s % 3 === 0 ? 6 : f.s % 3 === 1 ? 0 : 3, h = (FLOWER_SLOTS[f.s][1] > 714 ? 46 : 38) + tall, dk = shadeHex(f.c, -.3);
  let head = '';
  if (f.k === 1) head = `<path d="M-11 ${-h + 1}q0-17 11-20q11 3 11 20q-11 9-22 0z" fill="${f.c}" stroke="${dk}" stroke-width="2"/><path d="M-4 ${-h - 13}l4 9l4-9" fill="none" stroke="${dk}" stroke-width="1.6"/>`;
  else if (f.k === 2) { for (let i = 0; i < 5; i++) head += `<ellipse cx="0" cy="-9" rx="6.5" ry="9" fill="${f.c}" stroke="${dk}" stroke-width="1.6" transform="translate(0 ${-h}) rotate(${i * 72})"/>`; head += `<circle cx="0" cy="${-h}" r="5" fill="#FFFFFF" stroke="${dk}" stroke-width="1.4"/>`; }
  else { for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; head += `<circle cx="${(Math.cos(a) * 9).toFixed(1)}" cy="${(-h + Math.sin(a) * 9).toFixed(1)}" r="7" fill="${f.c}" stroke="${dk}" stroke-width="1.6"/>`; } head += `<circle cx="0" cy="${-h}" r="6" fill="#FFD54F" stroke="#F9A825" stroke-width="1.6"/>`; }
  return `<path d="M0 0V${-h + 4}" stroke="#43A047" stroke-width="4" stroke-linecap="round"/><path d="M0 ${-h * .35}q-15-3-17-14q13 0 17 10z" fill="#66BB6A"/><path d="M0 ${-h * .5}q15-3 17-14q-13 0-17 10z" fill="#66BB6A"/>${head}`;
}
const flySvg = c => { const dk = shadeHex(c, -.35); return `<g class="wings"><ellipse cx="-10" cy="-6" rx="10" ry="9" fill="${c}" stroke="${dk}" stroke-width="1.6"/><ellipse cx="10" cy="-6" rx="10" ry="9" fill="${c}" stroke="${dk}" stroke-width="1.6"/><ellipse cx="-7" cy="7" rx="7" ry="6" fill="${c}" stroke="${dk}" stroke-width="1.6"/><ellipse cx="7" cy="7" rx="7" ry="6" fill="${c}" stroke="${dk}" stroke-width="1.6"/><circle cx="-10" cy="-7" r="2.6" fill="#FFFFFF" opacity=".8"/><circle cx="10" cy="-7" r="2.6" fill="#FFFFFF" opacity=".8"/></g><rect x="-2" y="-11" width="4" height="21" rx="2" fill="#5D4037"/>`; };
const FLY_PATH = [[120, 300], [210, 170], [360, 70], [520, 20], [690, 60], [830, 160], [910, 300], [780, 250], [620, 150], [450, 120], [300, 190], [180, 260], [120, 300]];
let gardenSvg = null;
async function drawGarden(revealAfter = Infinity) {
  const house = document.querySelector('#home .house'); if (!house) return;
  // her friends: the newest of each kind of place, at most four walking about
  const shown = [], walkers = [];
  let bowl = null, plant = null, flyer = null;
  for (const f of GARDEN.friends.slice().reverse()) {
    const d = FRIENDS[f.p]; if (!d) continue; const url = await friendUrl(f.p); if (!url) continue;
    const it = { ...f, kind: d[0], h: d[1], face: d[2], url };
    if (d[0] === 'swim') { if (!bowl) bowl = it; } else if (d[0] === 'plant') { if (!plant) plant = it; } else if (d[0] === 'fly') { if (!flyer) flyer = it; } else if (walkers.length < 4) walkers.push(it);
  }
  for (const it of [plant, bowl, flyer, ...walkers]) if (it) shown.push(it);
  const imgSize = it => new Promise(res => { const i = new Image(); i.onload = () => res(i.naturalWidth / Math.max(1, i.naturalHeight)); i.onerror = () => res(1); i.src = it.url; });
  for (const it of shown) it.ar = await imgSize(it);
  const img = (it, h) => { const w = Math.round(h * it.ar); return `<image href="${it.url}" xlink:href="${it.url}" x="${-w / 2}" y="${-h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`; };
  let m = `<svg class="garden" viewBox="0 0 1000 720" preserveAspectRatio="none" xmlns:xlink="http://www.w3.org/1999/xlink" aria-hidden="true">`;
  m += `<g class="path"><ellipse cx="500" cy="700" rx="15" ry="5" fill="#E9DDD0" stroke="#BCA58E" stroke-width="2"/><ellipse cx="503" cy="713" rx="16" ry="5.5" fill="#E9DDD0" stroke="#BCA58E" stroke-width="2"/><ellipse cx="498" cy="727" rx="17" ry="6" fill="#E9DDD0" stroke="#BCA58E" stroke-width="2"/></g>`;
  const fl = GARDEN.flowers.slice().sort((a, b) => FLOWER_SLOTS[a.s][1] - FLOWER_SLOTS[b.s][1]);   // back row first
  const flower = f => { const [x, y] = FLOWER_SLOTS[f.s]; return `<g transform="translate(${x} ${y})"><g class="fl${f.t > revealAfter ? ' new' : ''}">${flowerSvg(f)}</g></g>`; };
  m += fl.filter(f => FLOWER_SLOTS[f.s][1] < 714).map(flower).join('');
  if (plant) m += `<g transform="translate(440 714)"><g class="fr plant${plant.t > revealAfter ? ' new' : ''}" data-p="${plant.p}">${img(plant, plant.h)}</g></g>`;
  m += fl.filter(f => FLOWER_SLOTS[f.s][1] >= 714).map(flower).join('');
  if (bowl) m += `<g transform="translate(560 732)"><g class="bowl${bowl.t > revealAfter ? ' new' : ''}" data-p="${bowl.p}"><path d="M-40 -42a40 40 0 1 0 80 0z" fill="#4FC3F7" opacity=".5"/><g class="swim">${img(bowl, bowl.h)}</g><circle cx="0" cy="-40" r="40" fill="#E1F5FE" fill-opacity=".25" stroke="#81D4FA" stroke-width="3"/><ellipse cx="0" cy="-78" rx="22" ry="5" fill="none" stroke="#81D4FA" stroke-width="3"/><path d="M-24 -60a28 28 0 0 1 10-12" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".8"/></g></g>`;
  walkers.forEach((it, i) => { m += `<g class="fr walk" data-i="${i}" data-p="${it.p}"><g class="bob${it.t > revealAfter ? ' new' : ''}">${img(it, it.h)}</g></g>`; });
  GARDEN.flies.forEach((f, i) => { m += `<g class="fly" data-i="${i}"><g class="flap${f.t > revealAfter ? ' new' : ''}">${flySvg(f.c)}</g></g>`; });
  if (flyer) m += `<g class="fly mine" data-i="3"><g class="flap${flyer.t > revealAfter ? ' new' : ''}">${img(flyer, flyer.h)}</g></g>`;
  m += `</svg>`;
  const tmp = document.createElement('div'); tmp.innerHTML = m; const svg = tmp.firstChild;
  if (gardenSvg && gardenSvg.parentNode) gardenSvg.replaceWith(svg); else house.appendChild(svg);
  gardenSvg = svg; svg.addEventListener('pointerdown', gardenTap);
  gardenAnimate(svg, walkers, bowl, plant);
}
function gardenAnimate(svg, walkers, bowl, plant) {
  if (!svg.animate) return;
  const loop = (el, frames, ms, extra = {}) => el && el.animate && el.animate(frames, { duration: ms, iterations: Infinity, ...extra });
  const SPEED = { walk: 24000, crawl: 44000, hop: 19000, drive: 11000, float: 32000 };
  svg.querySelectorAll('.fr.walk').forEach(g => {
    const it = walkers[+g.dataset.i], i = +g.dataset.i, x1 = 175 + i * 38, x2 = 825 - i * 30, y = 730 + (i % 2) * 4, f = it.face;
    const sc = dir => (f === 0 ? 1 : dir * f), at = (x, d) => `translate(${x}px,${y}px) scale(${sc(d)},1)`;
    loop(g, [{ transform: at(x1, 1) }, { transform: at(x2, 1), offset: .49 }, { transform: at(x2, -1), offset: .5 }, { transform: at(x1, -1), offset: .99 }, { transform: at(x1, 1) }],
      SPEED[it.kind] || 24000, { delay: -(i * 7300 + 2100), easing: 'linear' });
    const b = g.firstElementChild;
    if (it.kind === 'hop') loop(b, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-20px)', offset: .45, easing: 'ease-in' }, { transform: 'translateY(0px)', offset: .9 }, { transform: 'translateY(0px)' }], 700, { easing: 'ease-out' });
    else if (it.kind === 'float') loop(b, [{ transform: 'rotate(-4deg)' }, { transform: 'rotate(4deg)' }], 1800, { direction: 'alternate', easing: 'ease-in-out' });
    else if (it.kind === 'drive') loop(b, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-1.5px)' }], 260, { direction: 'alternate' });
    else loop(b, [{ transform: 'translateY(0px) rotate(-2deg)' }, { transform: 'translateY(-3px) rotate(0deg)' }, { transform: 'translateY(0px) rotate(2deg)' }], it.kind === 'crawl' ? 1400 : 760, { direction: 'alternate', easing: 'ease-in-out' });
  });
  svg.querySelectorAll('.fly').forEach(g => {
    const i = +g.dataset.i, ox = i * 22 - 20, oy = -i * 16;
    loop(g, FLY_PATH.map(([x, y]) => ({ transform: `translate(${x + ox}px,${y + oy}px)` })), 26000 + i * 5000, { delay: -(i * 9000), easing: 'ease-in-out' });
    loop(g.firstElementChild, [{ transform: 'scale(1,1)' }, { transform: 'scale(.45,1)' }], 300, { direction: 'alternate', easing: 'ease-in-out' });
  });
  if (bowl) loop(svg.querySelector('.bowl .swim'), [{ transform: 'translate(-16px,-34px) scale(-1,1)' }, { transform: 'translate(16px,-30px) scale(-1,1)', offset: .48 }, { transform: 'translate(16px,-30px) scale(1,1)', offset: .5 }, { transform: 'translate(-16px,-34px) scale(1,1)', offset: .98 }, { transform: 'translate(-16px,-34px) scale(-1,1)' }], 7000, { easing: 'ease-in-out' });
  if (plant) loop(svg.querySelector('.fr.plant'), [{ transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }], 2600, { direction: 'alternate', easing: 'ease-in-out' });
  // what is new grows in front of her eyes
  svg.querySelectorAll('.new').forEach((g, i) => {
    g.animate([{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(0)', opacity: 0, offset: .35 }, { transform: 'scale(1.25)', opacity: 1, offset: .75 }, { transform: 'scale(1)', opacity: 1 }], { duration: 1500 + i * 120, easing: 'ease-out', composite: 'add' });
  });
}
function gardenTap(e) {
  const g = e.target.closest && e.target.closest('.fl, .fr, .bowl'); if (!g) return;
  e.preventDefault();
  if (g.classList.contains('fl')) { g.animate && g.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-16deg)' }, { transform: 'rotate(11deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(0deg)' }], { duration: 650, composite: 'add' }); pop(700 + Math.random() * 500); return; }
  const target = g.classList.contains('bowl') ? g.querySelector('.swim') : g.classList.contains('plant') ? g : g.firstElementChild;
  target && target.animate && target.animate([{ transform: 'translateY(0px)' }, { transform: 'translateY(-26px)' }, { transform: 'translateY(0px)' }], { duration: 520, easing: 'ease-out', composite: 'add' });
  pop(900); const line = FRIEND_SAY[g.dataset.p]; if (line) sayClip(line, 1);
}
// the home screen shows: draw it, and let what is new since last time grow (and Lulu point it out)
let gardenBusy = false, gardenNews = null;
async function gardenOnHome(quiet) {
  if (gardenBusy) return null; gardenBusy = true;
  try {
    const home = document.getElementById('home'), seen = GARDEN.seen || 0;
    const items = [...GARDEN.flowers.map(f => ['flower', f.t]), ...GARDEN.flies.map(f => ['fly', f.t]), ...GARDEN.friends.map(f => ['friend', f.t])];
    if (home.hidden) { await drawGarden(); return null; }   // she is in a room: it waits for her
    await drawGarden(seen);
    const news = items.filter(([, t]) => t > seen); if (!news.length) return null;
    GARDEN.seen = Math.max(...items.map(([, t]) => t)); saveGarden();
    const kind = news.some(n => n[0] === 'friend') ? 'friend' : news.some(n => n[0] === 'flower') ? 'flower' : 'fly';
    if (!quiet && document.getElementById('bed').hidden) setTimeout(() => { if (!home.hidden && performance.now() > clipEnd) sayClip(GARDEN_SAY[kind], 2); }, 1100);
    return kind;
  } catch { return null; } finally { gardenBusy = false; }
}
window.gardenStarted = false;
setTimeout(() => gardenOnHome(true).then(k => { gardenNews = k; window.gardenStarted = true; }), 0);   // at opening the sound is still locked: greet.js says it
