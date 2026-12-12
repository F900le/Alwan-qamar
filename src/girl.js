
// ===================================================================
//  the girl: hair room + makeup room
// ===================================================================
const HAIR_COLORS = ['#2B1B14', '#5D3A1A', '#8B5A2B', '#C68E53', '#F2D16B', '#C1440E', '#F06292', '#9C27B0', '#4FC3F7', 'rainbow'];
const EYE_COLORS = ['#6D4C41', '#1E88E5', '#43A047', '#8D6E63', '#7E57C2', '#EC407A', '#26C6DA'];
const SHADOW_COLORS = ['#F48FB1', '#CE93D8', '#90CAF9', '#A5D6A7', '#FFE082', '#B0BEC5', '#FF8A65'];
const LIP_COLORS = ['#F06292', '#E91E63', '#F44336', '#FF7043', '#BA68C8', '#FFB300', '#8D6E63'];
const BLUSH_COLORS = ['#F8BBD0', '#F48FB1', '#FFAB91', '#CE93D8'];
const FACE_GEMS = ['⭐', '💖', '✨', '🌸', '💎', '🦋'];
const HAIR_ACC = ['🎀', '🌸', '⭐', '🦋', '👑', '🌺'];
const FACE_ACC = ['👑', '👓', '🕶️', '💎', '🎀'];
const HAIR_STYLES = ['loose', 'pigtails', 'ponytail', 'braids', 'bun', 'curly'];
const EYE_L = [532, 432], EYE_R = [668, 432], CHEEK_L = [508, 514], CHEEK_R = [692, 514], MOUTH = [600, 562], EAR_L = [402, 440], EAR_R = [798, 440];

function newHair() { return { style: 'loose', color: '#5D3A1A', len: { l: 1, r: 1 }, bangs: 1, frizz: 1, wash: 0, clean: 0, wet: 0, acc: [], styled: 0, colored: 0 }; }
function newFace() {
  const dirt = [[515, 500], [685, 500], [600, 315], [585, 612], [520, 352]].map(([x, y]) => ({ x: x + (Math.random() - .5) * 16, y: y + (Math.random() - .5) * 16, r: 16 + Math.random() * 7, o: 1, seed: Math.random() * 10 }));
  return { dirt, shadow: { l: null, r: null }, lashes: { l: 0, r: 0 }, lips: null, blush: { l: 0, r: 0 }, blushColor: '#F48FB1', eye: '#6D4C41', gems: [], glasses: null, ear: null, crown: null };
}
let G = loadJSON('qamar-girl', null);
if (!G || (!G.people && (!G.hair || !G.face))) G = { hair: newHair(), face: newFace(), said: {} };
// ---------- salon customers: Qamar, three animals, Mum & Dad (each keeps its own hair and makeup) ----------
const CUSTOMERS = ['girl', 'cat', 'bunny', 'lion', 'dad', 'mom'];
const KIND = { girl: 'girl', cat: 'cat', bunny: 'bunny', lion: 'lion', dad: 'photo', mom: 'photo' };
const FUR = { cat: ['#F6B26B', '#C47A36'], bunny: ['#FFFFFF', '#D7CCC8'], lion: ['#F2C27B', '#C48A3C'] };
function newPerson(k) {
  const hair = newHair(), face = newFace();
  if (k === 'cat') { Object.assign(hair, { color: '#D9853B', len: { l: .55, r: .55 }, bangs: .85 }); face.eye = '#7CB342'; }
  if (k === 'bunny') { Object.assign(hair, { style: 'curly', color: '#EFE3D3', len: { l: .45, r: .45 }, bangs: .7 }); face.eye = '#EC407A'; }
  if (k === 'lion') { Object.assign(hair, { style: 'curly', color: '#B5652B', len: { l: 1, r: 1 }, bangs: 1 }); face.eye = '#8D6E63'; }
  if (k === 'dad') { Object.assign(hair, { color: '#2B1B14', len: { l: .2, r: .2 }, bangs: .5, frizz: 0 }); face.dirt = []; }
  if (k === 'mom') { Object.assign(hair, { color: '#2B1B14', len: { l: .8, r: .8 }, bangs: .6, frizz: 0 }); face.dirt = []; }
  return { hair, face, said: {} };
}
if (!G.people) { G.people = { girl: { hair: G.hair, face: G.face } }; G._said = G.said || {}; delete G.hair; delete G.face; delete G.said; }
for (const k of CUSTOMERS) if (!G.people[k]) G.people[k] = newPerson(k);
if (!G._said) G._said = {};
G.cur = 'girl';   // every visit to the salon starts with Qamar herself
Object.defineProperty(G, 'hair', { get() { return this.people[this.cur].hair; }, set(v) { this.people[this.cur].hair = v; }, enumerable: false, configurable: true });
Object.defineProperty(G, 'face', { get() { return this.people[this.cur].face; }, set(v) { this.people[this.cur].face = v; }, enumerable: false, configurable: true });
Object.defineProperty(G, 'said', { get() { return this.cur === 'girl' ? this._said : (this.people[this.cur].said || (this.people[this.cur].said = {})); }, set(v) { if (this.cur === 'girl') this._said = v; else this.people[this.cur].said = v; }, enumerable: false, configurable: true });
function asGirl(fn) { const k = G.cur; G.cur = 'girl'; try { return fn(); } finally { G.cur = k; } }
function custKind() { return KIND[G.cur] || 'girl'; }
// Mum's and Dad's faces: photos chosen on the device, kept only here
const FACE_IMG = {};
function loadFaceImg(k) { try { const u = localStorage.getItem('qamar-face-' + k); if (!u) { delete FACE_IMG[k]; return; } const im = new Image(); im.onload = () => { redraw(); if (window.custRefresh) custRefresh(); }; im.src = u; FACE_IMG[k] = im; } catch {} }
loadFaceImg('dad'); loadFaceImg('mom');
function faceImg(k) { const im = FACE_IMG[k]; return im && im.complete && im.naturalWidth ? im : null; }
function saveGirl() { saveSoon('qamar-girl', () => G); }

let hairPath = null;
function hairCol(c, col, y0, y1) { return col === 'rainbow' ? fancyFill(c, 'rainbow', 0, y0, 0, y1) : col; }
// face shapes: half width, top, chin, how fast the cheeks narrow, how full the jaw is
const FACE_SHAPES = { round: { w: 205, top: 165, bot: 655, cheek: 1, chin: 1 }, oval: { w: 180, top: 152, bot: 676, cheek: .96, chin: .84 }, heart: { w: 214, top: 170, bot: 664, cheek: .8, chin: .4 }, wide: { w: 222, top: 174, bot: 646, cheek: 1.06, chin: 1.26 } };
function faceShape() { const k = custKind(); if (k === 'photo') return FACE_SHAPES.oval; if (k === 'lion') return FACE_SHAPES.wide; if (k !== 'girl') return FACE_SHAPES.round; return FACE_SHAPES[(G.who && G.who.face) || 'round'] || FACE_SHAPES.round; }
function headPath(p) {
  const f = faceShape(), w = f.w;
  p.moveTo(600, f.top); p.bezierCurveTo(600 + w * .66, f.top, 600 + w, 280, 600 + w, 410);
  p.bezierCurveTo(600 + w * f.cheek, 530, 600 + w * .61 * f.chin, 650, 600, f.bot);
  p.bezierCurveTo(600 - w * .61 * f.chin, 650, 600 - w * f.cheek, 530, 600 - w, 410);
  p.bezierCurveTo(600 - w, 280, 600 - w * .66, f.top, 600, f.top); p.closePath();
}
const FRIZZ = Array.from({ length: 26 }, (_, i) => ({ a: Math.PI * (1.02 + i * 0.96 / 25), s: (i * 7919) % 13 / 13, l: 18 + (i * 31) % 17 }));

// draws the girl in her own coordinates (face centre about 600,410)
function drawGirl(c, t, opt = {}) {
  const H = G.hair, F = G.face, hc = H.color;
  const L = (opt.thumb || opt.hit || c === hitCtx) ? null : opt.sleep ? SLEEP_L : lifeState(t);
  const kind = custKind(), fur = FUR[G.cur], skinKeep = fur ? [SKIN, SKIN_EDGE] : null;
  if (fur) { SKIN = fur[0]; SKIN_EDGE = fur[1]; }
  const moved = !!(L && (L.dx || L.dy || L.rot || L.sx !== 1 || L.sy !== 1));
  if (moved) { const py = opt.body ? 1390 : 760; c.save(); c.translate(600 + L.dx, py + L.dy); c.rotate(L.rot); c.scale(L.sx, L.sy); c.translate(-600, -py); }
  const hDark = hc === 'rainbow' ? '#7B1FA2' : darken(hc, .38), hLight = hc === 'rainbow' ? '#FFFFFF' : lighten(hc, .4);
  const path = new Path2D(); if (!opt.thumb) hairPath = path;
  const shape = (build, y0, y1, extra) => { const p = new Path2D(); build(p); c.fillStyle = hairCol(c, hc, y0, y1); c.fill(p); c.lineWidth = 3; c.strokeStyle = hDark; c.globalAlpha = .45; c.stroke(p); c.globalAlpha = 1; path.addPath(p); if (extra) extra(p); };
  const lenY = s => 430 + 350 * (s < 0 ? H.len.l : H.len.r);
  // how far the hair ends swing (comb, dryer wind, head movement), and the bangs fluttering
  const swing = s => L ? (s < 0 ? SWAY.l.x : SWAY.r.x) : 0, flut = L ? SWAY.fl : 0;
  c.lineJoin = 'round'; c.lineCap = 'round';
  // ---- back hair ----
  if (H.style === 'loose' || H.style === 'curly') {
    for (const s of [-1, 1]) {
      const yE = lenY(s), o = swing(s);
      shape(p => {
        p.moveTo(600, 150); p.bezierCurveTo(600 + s * 150, 150, 600 + s * 238, 260, 600 + s * 238, 430);
        p.bezierCurveTo(600 + s * 246 + o * .25, 520, 600 + s * 248 + o * .75, yE - 80, 600 + s * 222 + o, yE);
        for (let k = 0; k < 3; k++) { const xa = 600 + s * (222 - k * 74) + o, xb = 600 + s * (222 - (k + 1) * 74) + o; p.quadraticCurveTo((xa + xb) / 2, yE + 22, xb, yE); }
        p.lineTo(600 + o * .6, yE); p.closePath();
      }, 150, yE);
      if (H.style === 'curly') for (let k = 0; k < 9; k++) {
        const u = k / 8, yy = 300 + (yE - 300) * u, xx = 600 + s * (236 + 10 * Math.sin(k * 2.1)) + o * Math.pow(u, 1.3);
        shape(p => { p.arc(xx, yy, 34, 0, Math.PI * 2); }, yy - 34, yy + 34);
        if (k > 2) shape(p => { p.arc(600 + s * (150 - (k % 3) * 40) + o, yE - 10 + (k % 2) * 16, 30, 0, Math.PI * 2); }, yE - 40, yE + 40);
      }
    }
  } else {
    shape(p => { p.ellipse(600, 400, 224, 252, 0, 0, Math.PI * 2); }, 150, 650);
  }
  if (H.style === 'ponytail') {
    const yE = 200 + 380 * H.len.r, o = swing(1);
    shape(p => { p.moveTo(690, 160); p.bezierCurveTo(900, 90, 1000 + o * .4, 300, 950 + o, yE); p.bezierCurveTo(930 + o, yE + 46, 850 + o, yE + 30, 848 + o * .9, yE - 20); p.bezierCurveTo(890 + o * .4, 300, 830, 230, 740, 240); p.closePath(); }, 150, yE);
    c.strokeStyle = hLight; c.globalAlpha = .35; c.lineWidth = 8; c.beginPath(); c.moveTo(800, 190); c.bezierCurveTo(900, 180, 930 + o * .4, 320, 905 + o * .9, yE - 60); c.stroke(); c.globalAlpha = 1;
  }
  if (opt.between) opt.between();
  // ---- neck, dress ----
  if (!opt.body && opt.cape) drawCape(c);
  else if (!opt.body && !opt.bed) {
  c.fillStyle = SKIN; c.fillRect(558, 600, 84, 125);
  const ng = c.createLinearGradient(0, 600, 0, 668); ng.addColorStop(0, mixA(SKIN, SKIN_EDGE, 1, .45)); ng.addColorStop(1, mixA(SKIN, SKIN_EDGE, 1, 0)); c.fillStyle = ng; c.fillRect(558, 600, 84, 70);
  c.beginPath(); c.moveTo(452, 800); c.lineTo(452, 738); c.quadraticCurveTo(468, 690, 556, 680); c.quadraticCurveTo(600, 702, 644, 680); c.quadraticCurveTo(732, 690, 748, 738); c.lineTo(748, 800); c.closePath();
  const dg = c.createLinearGradient(452, 680, 748, 800); dg.addColorStop(0, '#F8BBD0'); dg.addColorStop(1, '#F06292'); c.fillStyle = dg; c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(570, 692, 26, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(630, 692, 26, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#E91E63'; c.beginPath(); c.arc(600, 700, 9, 0, Math.PI * 2); c.fill();
  }
  // ---- pigtails / braids hang beside the head, in front of the shoulders ----
  if (H.style === 'pigtails') for (const s of [-1, 1]) {
    const x0 = 600 + s * 212, y0 = 392, y1 = y0 + 330 * (s < 0 ? H.len.l : H.len.r), o = swing(s);
    shape(p => { p.moveTo(x0, y0 - 34); p.bezierCurveTo(x0 + s * 124 + o * .15, y0 + 30, x0 + s * 112 + o * .75, y1 - 70, x0 + s * 44 + o, y1); p.bezierCurveTo(x0 + s * 12 + o, y1 + 26, x0 - s * 44 + o * .75, y1 - 40, x0 - s * 34 + o * .2, y0 + 60); p.closePath(); }, y0, y1);
    c.strokeStyle = hLight; c.globalAlpha = .4; c.lineWidth = 6; c.beginPath(); c.moveTo(x0 + s * 50, y0 + 60); c.quadraticCurveTo(x0 + s * 80 + o * .5, (y0 + y1) / 2, x0 + s * 48 + o * .85, y1 - 60); c.stroke(); c.globalAlpha = 1;
    c.fillStyle = '#FF4081'; c.beginPath(); c.arc(x0, y0, 18, 0, Math.PI * 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(x0 - 5, y0 - 6, 6, 0, Math.PI * 2); c.fill();
  }
  if (H.style === 'braids') for (const s of [-1, 1]) {
    const x0 = 600 + s * 206, len = s < 0 ? H.len.l : H.len.r, n = Math.max(2, Math.round(9 * len));
    const o = swing(s);
    for (let k = 0; k < n; k++) { const yy = 400 + k * 34, xx = x0 + s * (k % 2 ? 14 : -2) + o * Math.pow(k / Math.max(1, n - 1), 1.2); shape(p => { p.ellipse(xx, yy, 31, 25, 0, 0, Math.PI * 2); }, yy - 25, yy + 25); c.strokeStyle = hDark; c.globalAlpha = .35; c.lineWidth = 2; c.beginPath(); c.arc(xx, yy, 18, Math.PI * .2, Math.PI * .8); c.stroke(); c.globalAlpha = 1; }
    const yb = 400 + (n - 1) * 34 + 30; c.fillStyle = '#FF4081'; c.beginPath(); c.ellipse(x0 + s * 6 + o, yb, 20, 8, 0, 0, Math.PI * 2); c.fill(); emojiAt(c, '🎀', x0 + s * 6 + o, yb + 4, 34);
  }
  // ---- ears (people only; animals have theirs on top of the head) ----
  if (kind === 'girl') for (const s of [-1, 1]) {
    const ex = 600 + s * (faceShape().w - 7), ey = 440;
    c.fillStyle = SKIN; c.beginPath(); c.ellipse(ex, ey, 24, 36, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = mixA(SKIN, SKIN_EDGE, 1, .5); c.lineWidth = 2.5; c.stroke();
    c.fillStyle = mixA(SKIN, SKIN_EDGE, 1, .3); c.beginPath(); c.ellipse(ex + s * 2, ey + 4, 12, 20, 0, 0, Math.PI * 2); c.fill();
    if (F.ear) { c.fillStyle = F.ear; c.beginPath(); c.arc(ex, ey + 44, 9, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#FFE082'; c.lineWidth = 3; c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(ex - 3, ey + 41, 3, 0, Math.PI * 2); c.fill(); }
  }
  // ---- head ----
  const hp = new Path2D(); headPath(hp);
  if (kind === 'photo') {
    const im = faceImg(G.cur), f = faceShape(); c.save(); c.clip(hp);
    if (im) c.drawImage(im, 600 - f.w, f.top, f.w * 2, f.bot - f.top); else { c.fillStyle = '#ECEFF1'; c.fill(hp); emojiAt(c, '📷', 600, 420, 130); }
    c.restore(); c.strokeStyle = 'rgba(60,40,30,.25)'; c.lineWidth = 3; c.stroke(hp);
  } else {
    const fg = c.createRadialGradient(575, 380, 40, 600, 420, 300); fg.addColorStop(0, lighten(SKIN, .22)); fg.addColorStop(.6, SKIN); fg.addColorStop(1, mix(SKIN, SKIN_EDGE, .35));
    c.fillStyle = fg; c.fill(hp); c.strokeStyle = mixA(SKIN, SKIN_EDGE, 1, .4); c.lineWidth = 3; c.stroke(hp);
  }
  c.save(); c.clip(hp);
  // face dirt (for the wash)
  for (const d of F.dirt) {
    if (d.o <= 0.02) continue;
    const mud = LOOK.skin >= 3 ? '201,176,138' : '112,66,34';
    for (let k = 0; k < 3; k++) { const a = d.seed + k * 1.6, px = d.x + Math.cos(a) * d.r * .4, py = d.y + Math.sin(a) * d.r * .35, rr = d.r * (0.7 + 0.12 * k); const g = c.createRadialGradient(px, py, 1, px, py, rr); g.addColorStop(0, `rgba(${mud},${0.34 * d.o})`); g.addColorStop(1, `rgba(${mud},0)`); c.fillStyle = g; c.beginPath(); c.arc(px, py, rr, 0, Math.PI * 2); c.fill(); }
  }
  // cheeks
  if (kind === 'lion') { c.fillStyle = '#FBE3B8'; c.beginPath(); c.ellipse(600, 522, 86, 62, 0, 0, Math.PI * 2); c.fill(); }
  for (const [s, cx, cy] of [['l', ...CHEEK_L], ['r', ...CHEEK_R]]) {
    if (kind === 'photo' && !(F.blush[s] > 0)) continue;
    const al = .14 + .5 * F.blush[s], col = F.blush[s] > 0 ? F.blushColor : '#F48FB1', [r, g, b] = hexToRgb(col);
    const bg = c.createRadialGradient(cx, cy, 2, cx, cy, 52); bg.addColorStop(0, `rgba(${r},${g},${b},${al})`); bg.addColorStop(1, `rgba(${r},${g},${b},0)`); c.fillStyle = bg; c.beginPath(); c.arc(cx, cy, 52, 0, Math.PI * 2); c.fill();
  }
  c.restore();
  // ---- eyes, brows, nose, mouth ----
  if (kind !== 'photo') {
    drawEye(c, EYE_L[0], EYE_L[1], -1, 'l', L); drawEye(c, EYE_R[0], EYE_R[1], 1, 'r', L);
    if (kind === 'girl') {
      c.strokeStyle = hc === 'rainbow' ? '#5D3A1A' : darken(hc, .2); c.lineWidth = 8; c.lineCap = 'round';
      const bw = L ? L.brow : 0;
      for (const [ex, ey, s] of [[...EYE_L, -1], [...EYE_R, 1]]) { c.beginPath(); c.moveTo(ex - 44, ey - 66 + bw * .6); c.quadraticCurveTo(ex + s * 4, ey - 90 + bw, ex + 44, ey - 70 + bw * .6); c.stroke(); }
      c.strokeStyle = mixA(SKIN, SKIN_EDGE, 1, .5); c.lineWidth = 3.5; c.beginPath(); c.moveTo(589, 478); c.quadraticCurveTo(600, 500, 611, 478); c.stroke();
      drawMouth(c, L);
    } else drawAnimalFace(c, kind, L);
  }
  // ---- front hair ----
  const yB = 248 + 92 * H.bangs;
  if (H.style === 'bun' || H.style === 'ponytail') {
    shape(p => { p.moveTo(394, 420); p.bezierCurveTo(384, 230, 470, 140, 600, 140); p.bezierCurveTo(730, 140, 816, 230, 806, 420); p.lineTo(806, 330); p.quadraticCurveTo(700, 268, 600, 262); p.quadraticCurveTo(500, 268, 394, 330); p.closePath(); }, 140, 420);
    c.strokeStyle = hDark; c.globalAlpha = .4; c.lineWidth = 3; c.beginPath(); c.moveTo(600, 150); c.quadraticCurveTo(596, 220, 600, 262); c.stroke(); c.globalAlpha = 1;
    if (H.style === 'bun') { shape(p => { p.arc(600, 150, 70, 0, Math.PI * 2); }, 80, 220); c.strokeStyle = hDark; c.globalAlpha = .35; c.lineWidth = 3; for (const k of [-30, 0, 30]) { c.beginPath(); c.arc(600 + k, 150, 48, Math.PI * .9, Math.PI * 1.9); c.stroke(); } c.globalAlpha = 1; c.fillStyle = '#FF4081'; c.beginPath(); c.ellipse(600, 212, 48, 13, 0, 0, Math.PI * 2); c.fill(); }
    else { c.fillStyle = '#FF4081'; c.beginPath(); c.ellipse(738, 205, 20, 30, -.7, 0, Math.PI * 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(732, 196, 6, 0, Math.PI * 2); c.fill(); }
  } else {
    shape(p => {
      p.moveTo(394, 420); p.bezierCurveTo(384, 230, 470, 140, 600, 140); p.bezierCurveTo(730, 140, 816, 230, 806, 420); p.lineTo(806, 380);
      if (H.style === 'curly') { p.quadraticCurveTo(806, yB - 40, 760, yB); for (let k = 0; k < 7; k++) p.arc(730 - k * 48, yB, 26, 0, Math.PI, false); p.quadraticCurveTo(396, yB - 40, 394, 380); }
      else { p.quadraticCurveTo(802, yB - 36, 745, yB); const xs = [745, 672, 600, 528, 455], tt = performance.now(); for (let k = 0; k < 4; k++) p.quadraticCurveTo((xs[k] + xs[k + 1]) / 2, yB + 30 + flut * 9 * Math.sin(tt * .045 + k * 1.7), xs[k + 1], yB + flut * 4 * Math.sin(tt * .05 + k)); p.quadraticCurveTo(398, yB - 36, 394, 380); }
      p.closePath();
    }, 140, yB);
    if (H.style === 'loose' || H.style === 'curly') for (const s of [-1, 1]) {
      const yS = Math.min(740, 400 + 300 * (s < 0 ? H.len.l : H.len.r)), o = swing(s);
      shape(p => { p.moveTo(600 + s * 202, 318); p.bezierCurveTo(600 + s * 244, 420, 600 + s * 252 + o * .6, yS - 80, 600 + s * 216 + o, yS); p.bezierCurveTo(600 + s * 200 + o, yS + 10, 600 + s * 180 + o * .8, yS - 40, 600 + s * 186 + o * .55, yS - 120); p.bezierCurveTo(600 + s * 190 + o * .3, 520, 600 + s * 170, 420, 600 + s * 162, 340); p.closePath(); }, 318, yS);
    }
  }
  // shine (clean or wet) and the top highlight
  { const al = .22 + (H.clean ? .2 : 0) + .3 * H.wet, [lr, lg, lb] = hexToRgb(hLight === '#FFFFFF' ? '#FFFFFF' : hLight); c.save(); c.translate(560, 208); c.rotate(-.18); const sg = c.createRadialGradient(0, 0, 4, 0, 0, 130); sg.addColorStop(0, `rgba(${lr},${lg},${lb},${al})`); sg.addColorStop(1, `rgba(${lr},${lg},${lb},0)`); c.fillStyle = sg; c.beginPath(); c.ellipse(0, 0, 130, 34, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
  // frizz: little strands sticking out until she combs them
  if (H.frizz > 0.02) {
    c.strokeStyle = hDark; c.lineWidth = 3; c.globalAlpha = Math.min(1, H.frizz) * .85;
    for (const fz of FRIZZ) { const x0 = 600 + Math.cos(fz.a) * 232, y0 = 410 + Math.sin(fz.a) * 258, dx = Math.cos(fz.a), dy = Math.sin(fz.a), l = fz.l * H.frizz; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + dx * l * .5 - dy * 10 * (fz.s - .5), y0 + dy * l * .5 + dx * 10 * (fz.s - .5), x0 + dx * l, y0 + dy * l); c.quadraticCurveTo(x0 + dx * l * 1.2 + dy * 8, y0 + dy * l * 1.2 - dx * 8, x0 + dx * l * 1.5, y0 + dy * l * 1.5); c.stroke(); }
    c.globalAlpha = 1;
  }
  if (H.wet > 0 && !opt.thumb && Math.random() < .25) sParts.push({ k: 'drop', x: 380 + Math.random() * 440, y: 300 + Math.random() * 200, vx: 0, vy: 2, g: .15, t0: t, life: 700 });
  if (kind === 'cat' || kind === 'bunny' || kind === 'lion') drawAnimalEars(c, kind);
  // ---- accessories ----
  for (const a of H.acc) emojiAt(c, a.e, a.x, a.y, 66);
  if (F.crown && !opt.noCrown) emojiAt(c, F.crown, 600, 128, 118);
  if (F.glasses === '👓' || F.glasses === '🕶️') {
    c.lineWidth = 6; c.strokeStyle = '#3E2723'; c.fillStyle = F.glasses === '🕶️' ? 'rgba(40,30,60,.8)' : 'rgba(180,220,255,.18)';
    for (const [ex, ey] of [EYE_L, EYE_R]) { rrect(c, ex - 52, ey - 44, 104, 86, 30); c.fill(); c.stroke(); }
    c.beginPath(); c.moveTo(584, 420); c.quadraticCurveTo(600, 408, 616, 420); c.stroke(); c.beginPath(); c.moveTo(480, 426); c.lineTo(424, 420); c.moveTo(720, 426); c.lineTo(776, 420); c.stroke();
  }
  for (const g of F.gems) emojiAt(c, g.e, g.x, g.y, 38);
  if (opt.after) opt.after();
  if (moved) c.restore();
  if (skinKeep) { SKIN = skinKeep[0]; SKIN_EDGE = skinKeep[1]; }
}
// animal faces: a nose, a little mouth (or the usual mouth when she pulls a face or wears lipstick), whiskers
function drawAnimalFace(c, kind, L) {
  const F = G.face;
  if ((L && L.mouth) || F.lips) drawMouth(c, L);
  if (kind === 'bunny') {
    c.fillStyle = '#F48FB1'; c.beginPath(); c.ellipse(600, 492, 15, 10, 0, 0, Math.PI * 2); c.fill();
    if (!(L && L.mouth) && !F.lips) {
      c.strokeStyle = '#8D6E63'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(600, 502); c.lineTo(600, 514); c.moveTo(600, 514); c.quadraticCurveTo(588, 528, 574, 518); c.moveTo(600, 514); c.quadraticCurveTo(612, 528, 626, 518); c.stroke();
      c.fillStyle = '#FFFFFF'; c.strokeStyle = '#BCAAA4'; c.lineWidth = 2.5; for (const x of [588, 600]) { rrect(c, x, 516, 12, 18, 3); c.fill(); c.stroke(); }
    }
  } else {
    c.fillStyle = kind === 'lion' ? '#5D4037' : '#F06292'; c.beginPath(); c.moveTo(584, 484); c.quadraticCurveTo(600, 478, 616, 484); c.quadraticCurveTo(606, 500, 600, 504); c.quadraticCurveTo(594, 500, 584, 484); c.fill();
    if (!(L && L.mouth) && !F.lips) { c.strokeStyle = kind === 'lion' ? '#5D4037' : '#8D5A3B'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(600, 504); c.lineTo(600, 514); c.moveTo(600, 514); c.quadraticCurveTo(586, 532, 568, 518); c.moveTo(600, 514); c.quadraticCurveTo(614, 532, 632, 518); c.stroke(); }
  }
  c.strokeStyle = kind === 'bunny' ? 'rgba(141,110,99,.55)' : 'rgba(93,64,55,.6)'; c.lineWidth = 3; c.lineCap = 'round';
  for (const s of [-1, 1]) for (const [y0, y1] of [[512, 494], [524, 528], [536, 562]]) { c.beginPath(); c.moveTo(600 + s * 58, y0); c.lineTo(600 + s * (kind === 'bunny' ? 150 : 190), y1); c.stroke(); }
  if (kind === 'lion') { c.fillStyle = '#8D6E63'; for (const [x, y] of [[566, 520], [556, 534], [634, 520], [644, 534]]) { c.beginPath(); c.arc(x, y, 3.5, 0, Math.PI * 2); c.fill(); } }
}
// animal ears, on top of everything on the head
function drawAnimalEars(c, kind) {
  c.lineJoin = 'round';
  for (const s of [-1, 1]) {
    c.save(); c.translate(600, 0); c.scale(s, 1); c.translate(-600, 0);
    if (kind === 'cat') {
      c.fillStyle = SKIN; c.strokeStyle = SKIN_EDGE; c.lineWidth = 5; c.beginPath(); c.moveTo(428, 262); c.quadraticCurveTo(424, 160, 452, 92); c.quadraticCurveTo(520, 128, 566, 184); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#F8BBD0'; c.beginPath(); c.moveTo(456, 236); c.quadraticCurveTo(452, 170, 468, 128); c.quadraticCurveTo(512, 154, 538, 188); c.closePath(); c.fill();
    } else if (kind === 'bunny') {
      c.save(); c.translate(530, 112); c.rotate(-.16);
      c.fillStyle = SKIN; c.strokeStyle = SKIN_EDGE; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, 40, 118, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#F8BBD0'; c.beginPath(); c.ellipse(0, 8, 21, 92, 0, 0, Math.PI * 2); c.fill(); c.restore();
    } else {
      c.fillStyle = SKIN; c.strokeStyle = SKIN_EDGE; c.lineWidth = 5; c.beginPath(); c.arc(446, 206, 44, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#E3A86A'; c.beginPath(); c.arc(446, 210, 24, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }
}
// the salon cape (hair room): a band around the neck with a snap, falling wide over the chair
function drawCape(c) {
  c.fillStyle = SKIN; c.fillRect(558, 600, 84, 100);
  const ng = c.createLinearGradient(0, 600, 0, 668); ng.addColorStop(0, mixA(SKIN, SKIN_EDGE, 1, .45)); ng.addColorStop(1, mixA(SKIN, SKIN_EDGE, 1, 0)); c.fillStyle = ng; c.fillRect(558, 600, 84, 70);
  const cp = new Path2D(); cp.moveTo(546, 668); cp.bezierCurveTo(470, 676, 404, 702, 376, 760); cp.lineTo(356, 822); cp.lineTo(844, 822); cp.lineTo(824, 760); cp.bezierCurveTo(796, 702, 730, 676, 654, 668); cp.quadraticCurveTo(600, 684, 546, 668); cp.closePath();
  const g = c.createLinearGradient(360, 670, 840, 822); g.addColorStop(0, '#8EDCD2'); g.addColorStop(1, '#4DB6AC'); c.fillStyle = g; c.fill(cp);
  c.save(); c.clip(cp);
  c.fillStyle = 'rgba(255,255,255,.8)'; for (const [x, y] of [[430, 760], [505, 716], [585, 780], [662, 728], [742, 772], [808, 806], [470, 806], [700, 806], [560, 734]]) { c.beginPath(); starPath5(c, x, y, 9); c.fill(); }
  c.strokeStyle = 'rgba(0,95,85,.25)'; c.lineWidth = 4; for (const [x0, x1] of [[520, 468], [600, 604], [680, 736]]) { c.beginPath(); c.moveTo(x0, 700); c.quadraticCurveTo((x0 + x1) / 2 + 10, 760, x1, 822); c.stroke(); }
  c.restore();
  c.strokeStyle = '#26A69A'; c.lineWidth = 3; c.stroke(cp);
  c.fillStyle = '#FFFFFF'; rrect(c, 538, 655, 124, 26, 13); c.fill(); c.strokeStyle = '#B2DFDB'; c.lineWidth = 2.5; c.stroke();
  c.fillStyle = '#F06292'; c.beginPath(); c.arc(600, 668, 7.5, 0, Math.PI * 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(598, 666, 2.5, 0, Math.PI * 2); c.fill();
}
function drawEye(c, ex, ey, s, side, L) {
  const F = G.face, sh = F.shadow[side], la = F.lashes[side];
  const kind = L ? L.eyes : 'open', fa = F.fade ? F.fade[side] : 1;
  if (sh && fa < 1) drawDrips(c, ex, ey, sh, fa);
  if (kind !== 'open' || (L && L.open < .5)) { drawShutEye(c, ex, ey, s, side, kind === 'open' ? 'closed' : kind); return; }
  const px = L ? L.lx * 11 : 0, py = L ? L.ly * 8 : 0;
  if (sh) { c.save(); c.beginPath(); c.ellipse(ex, ey - 6, 60, 50, 0, Math.PI, 0); c.closePath(); c.clip(); const [r, g, b] = hexToRgb(sh); const gr = c.createRadialGradient(ex, ey - 12, 4, ex, ey - 12, 64); gr.addColorStop(0, `rgba(${r},${g},${b},${.85 * fa})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); c.fillStyle = gr; c.fillRect(ex - 70, ey - 70, 140, 70); c.restore(); }
  c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, ey, 40, 42, 0, 0, Math.PI * 2); c.fill();
  const tg = c.createLinearGradient(0, ey - 42, 0, ey - 10); tg.addColorStop(0, 'rgba(0,0,0,.18)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = tg; c.beginPath(); c.ellipse(ex, ey, 40, 42, 0, 0, Math.PI * 2); c.fill();
  c.save(); c.beginPath(); c.ellipse(ex, ey, 40, 42, 0, 0, Math.PI * 2); c.clip();
  const ix = ex + px, iy = ey + py;
  const ic = F.eye, g = c.createRadialGradient(ix - 6, iy - 4, 3, ix, iy + 2, 27); g.addColorStop(0, lighten(ic, .45)); g.addColorStop(.7, ic); g.addColorStop(1, darken(ic, .45));
  c.fillStyle = g; c.beginPath(); c.arc(ix, iy + 2, 26, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#1a1212'; c.beginPath(); c.arc(ix, iy + 3, 12, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(ix - 9, iy - 7, 7, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(ix + 9, iy + 9, 3.5, 0, Math.PI * 2); c.fill();
  c.restore();
  c.strokeStyle = '#2A1A1A'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.ellipse(ex, ey, 41, 43, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
  const n = 2 + la * 2, len = 11 + la * 8;
  for (let i = 0; i < n; i++) { const a = s < 0 ? Math.PI * (1.06 + i * 0.09) : Math.PI * (1.94 - i * 0.09); const qx = ex + 41 * Math.cos(a), qy = ey + 43 * Math.sin(a), dx = Math.cos(a) * len * 1.1, dy = Math.sin(a) * len - 4; c.lineWidth = 3.5; c.beginPath(); c.moveTo(qx, qy); c.quadraticCurveTo(qx + dx * .6, qy + dy * .5 - 4, qx + dx, qy + dy); c.stroke(); }
  c.globalAlpha = .35; c.lineWidth = 2.5; c.beginPath(); c.ellipse(ex, ey, 40, 42, 0, Math.PI * .15, Math.PI * .85); c.stroke(); c.globalAlpha = 1;
}
// eyeshadow running down the cheeks while it is being washed off
function drawDrips(c, ex, ey, col, fa) {
  const [r, g, b] = hexToRgb(col), a = Math.min(.7, (1 - fa) * 1.6) * Math.min(1, fa * 3 + .2);
  c.strokeStyle = `rgba(${r},${g},${b},${a})`; c.lineCap = 'round';
  for (const [dx, w, len] of [[-18, 7, 70], [6, 6, 48], [24, 5, 30]]) {
    const L2 = len * (1 - fa) * 1.4 + 6; c.lineWidth = w; c.beginPath(); c.moveTo(ex + dx, ey + 30); c.quadraticCurveTo(ex + dx - 3, ey + 30 + L2 * .5, ex + dx + 1, ey + 30 + L2); c.stroke();
    c.fillStyle = `rgba(${r},${g},${b},${a})`; c.beginPath(); c.arc(ex + dx + 1, ey + 30 + L2, w * .75, 0, Math.PI * 2); c.fill();
  }
}
// closed eyes: 'closed' (soft, for a blink, shampoo, eyeshadow), 'happy' (^ ^), 'squeeze' (> <)
function drawShutEye(c, ex, ey, s, side, kind) {
  const F = G.face, sh = F.shadow[side], la = F.lashes[side], fa = F.fade ? F.fade[side] : 1;
  if (sh) { const [r, g, b] = hexToRgb(sh); const gr = c.createRadialGradient(ex, ey - 4, 4, ex, ey - 4, 54); gr.addColorStop(0, `rgba(${r},${g},${b},${.9 * fa})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); c.fillStyle = gr; c.beginPath(); c.ellipse(ex, ey - 4, 56, 40, 0, Math.PI, 0); c.quadraticCurveTo(ex, ey + 22, ex - 56, ey - 4); c.fill(); }
  c.strokeStyle = '#2A1A1A'; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 7;
  if (kind === 'happy') {
    c.beginPath(); c.moveTo(ex - 36, ey + 10); c.quadraticCurveTo(ex, ey - 26, ex + 36, ey + 10); c.stroke();
    c.lineWidth = 3.5; const ox = ex - s * 34; c.beginPath(); c.moveTo(ox, ey + 4); c.lineTo(ox - s * 12, ey - 4); c.stroke();
  } else if (kind === 'squeeze') {
    const tip = ex - s * 18;   // points toward the nose
    c.beginPath(); c.moveTo(ex + s * 26, ey - 18); c.lineTo(tip, ey + 2); c.lineTo(ex + s * 26, ey + 20); c.stroke();
  } else {
    c.beginPath(); c.moveTo(ex - 40, ey + 2); c.quadraticCurveTo(ex, ey + 20, ex + 40, ey + 2); c.stroke();
    const n = 2 + la * 2, len = 9 + la * 6; c.lineWidth = 3.5;
    for (let i = 0; i < n; i++) { const u = .58 + i * .11, qx = ex - 40 + 80 * (s < 0 ? 1 - u : u), qy = ey + 2 + 18 * 4 * u * (1 - u) * .9, dx = (s < 0 ? -1 : 1) * (3 + i * 2), dy = len; c.beginPath(); c.moveTo(qx, qy); c.lineTo(qx + dx, qy + dy * .9); c.stroke(); }
  }
}
function drawMouth(c, L) {
  const F = G.face, m = L && L.mouth, lip = F.lips || '#D9827E';
  if (m === 'laugh' || m === 'ah') {
    const p = new Path2D();
    if (m === 'laugh') { p.moveTo(548, 548); p.quadraticCurveTo(600, 560, 652, 548); p.bezierCurveTo(648, 590, 626, 612, 600, 612); p.bezierCurveTo(574, 612, 552, 590, 548, 548); }
    else p.ellipse(600, 574, 24, 32, 0, 0, Math.PI * 2);
    p.closePath();
    c.fillStyle = '#8E2B3C'; c.fill(p);
    c.save(); c.clip(p); c.fillStyle = '#F48FB1'; c.beginPath(); c.ellipse(600, m === 'laugh' ? 606 : 600, 30, 16, 0, 0, Math.PI * 2); c.fill();
    if (m === 'laugh') { c.fillStyle = '#FFFFFF'; c.fillRect(540, 540, 120, 18); }
    c.restore();
    c.strokeStyle = F.lips ? F.lips : '#C86A68'; c.lineWidth = F.lips ? 7 : 4.5; c.stroke(p);
    return;
  }
  if (m === 'o') { c.fillStyle = '#8E2B3C'; c.beginPath(); c.ellipse(600, 572, 16, 20, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = lip; c.lineWidth = 7; c.stroke(); return; }
  if (m === 'pout') {
    c.fillStyle = lip; c.beginPath(); c.ellipse(600, 566, 25, 19, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = darken(lip, .35); c.lineWidth = 3; c.stroke(); c.beginPath(); c.moveTo(584, 566); c.quadraticCurveTo(600, 572, 616, 566); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(592, 558, 7, 4, -.3, 0, Math.PI * 2); c.fill(); return;
  }
  if (m === 'brr') {
    const j = Math.sin(performance.now() * .09) * 3;
    c.fillStyle = '#FFFFFF'; rrect(c, 566 + j, 552, 68, 28, 10); c.fill(); c.strokeStyle = '#C86A68'; c.lineWidth = 4; c.stroke();
    c.strokeStyle = '#B0A0A0'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(570 + j, 566); for (let k = 0; k < 7; k++) c.lineTo(576 + j + k * 9, k % 2 ? 562 : 570); c.stroke();
    return;
  }
  if (F.lips) {
    c.save(); c.globalAlpha = F.fade ? F.fade.lips : 1;
    c.fillStyle = F.lips; c.beginPath(); c.moveTo(553, 553); c.quadraticCurveTo(574, 536, 600, 547); c.quadraticCurveTo(626, 536, 647, 553); c.quadraticCurveTo(600, 606, 553, 553); c.closePath(); c.fill();
    c.strokeStyle = darken(F.lips, .35); c.lineWidth = 2.5; c.stroke();
    c.strokeStyle = darken(F.lips, .45); c.lineWidth = 3; c.beginPath(); c.moveTo(560, 555); c.quadraticCurveTo(600, 572, 640, 555); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(586, 578, 14, 6, -.2, 0, Math.PI * 2); c.fill();
    c.restore();
  } else {
    c.fillStyle = 'rgba(232,160,154,.55)'; c.beginPath(); c.moveTo(556, 552); c.quadraticCurveTo(600, 598, 644, 552); c.quadraticCurveTo(600, 564, 556, 552); c.closePath(); c.fill();
    c.strokeStyle = '#C86A68'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(556, 552); c.quadraticCurveTo(600, 598, 644, 552); c.stroke();
  }
}
function onHair(gx, gy) { return !!hairPath && hitCtx.isPointInPath(hairPath, gx, gy); }
function onFace(gx, gy) { const p = new Path2D(); headPath(p); return hitCtx.isPointInPath(p, gx, gy); }
function styleThumb(style) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 120; const c = cv.getContext('2d');
  const H = G.hair, save = { style: H.style, len: { ...H.len }, bangs: H.bangs, frizz: H.frizz, acc: H.acc };
  Object.assign(H, { style, len: { l: .75, r: .75 }, bangs: 1, frizz: 0, acc: [] });
  c.fillStyle = '#FFF8FC'; c.fillRect(0, 0, 120, 120);
  c.setTransform(120 / 600, 0, 0, 120 / 600, 0, 0); c.translate(-300, -90);
  drawGirl(c, 0, { thumb: true });
  Object.assign(H, save);
  return cv;
}
const combSvg = '<svg viewBox="0 0 100 100"><g transform="rotate(-30 50 50)"><rect x="12" y="30" width="76" height="18" rx="8" fill="#CE93D8" stroke="#6A1B9A" stroke-width="4"/><g stroke="#6A1B9A" stroke-width="4" stroke-linecap="round"><path d="M22 48 v24 M32 48 v24 M42 48 v24 M52 48 v24 M62 48 v24 M72 48 v24"/></g></g></svg>';
const shadowSvg = '<svg viewBox="0 0 100 100"><ellipse cx="50" cy="58" rx="34" ry="20" fill="#fff" stroke="#333" stroke-width="4"/><circle cx="50" cy="58" r="12" fill="#6D4C41"/><circle cx="50" cy="58" r="5" fill="#111"/><path d="M14 52 Q50 8 86 52" fill="#CE93D8" opacity=".9"/><path d="M14 56 Q50 30 86 56" fill="none" stroke="#333" stroke-width="4" stroke-linecap="round"/></svg>';
const lashSvg = '<svg viewBox="0 0 100 100"><ellipse cx="50" cy="60" rx="34" ry="20" fill="#fff" stroke="#333" stroke-width="4"/><circle cx="50" cy="60" r="12" fill="#1E88E5"/><circle cx="50" cy="60" r="5" fill="#111"/><g stroke="#222" stroke-width="4" stroke-linecap="round"><path d="M22 48 L12 30 M34 42 L28 22 M50 40 L50 18 M66 42 L72 22 M78 48 L88 30"/></g></svg>';

// ---------- hair room ----------
defineRoom('hair', {
  tab: 'hair', tool: 'wash', accPick: '🎀',
  enter() { drawGirl(hitCtx, 0); },
  tools: [{ id: 'wash', name: 'غسيل' }, { id: 'dryer', name: 'مجفف' }, { id: 'comb', name: 'مشط' }, { id: 'cut', name: 'قص' }, { id: 'oil', name: 'زيت' }, { id: 'style', name: 'تسريحة' }, { id: 'color', icon: 'haircolor', name: 'لون' }, { id: 'acc', icon: 'bow', name: 'زينة' }],
  bottom() {
    if (this.tool === 'style') return HAIR_STYLES.map(s => ({ type: 'thumb', value: s, canvas: styleThumb(s), on: s === G.hair.style }));
    if (this.tool === 'color') return HAIR_COLORS.map(c => ({ type: 'color', value: c, on: c === G.hair.color }));
    if (this.tool === 'acc') return HAIR_ACC.map(e => ({ type: 'emoji', value: e, on: e === this.accPick }));
    return [];
  },
  pick(it) {
    const H = G.hair;
    if (this.tool === 'style') { H.style = it.value; H.styled = 1; snd.tada(); lifeReact('happy'); sparkleAt(600, 250, '✨', 10); cheer(G, 'style', 'واو! تسريحة حلوة مرة!'); }
    else if (this.tool === 'color') { H.color = it.value; H.colored = 1; pop(880); lifeReact('wow'); sparkleAt(600, 220, '🌈', 6); }
    else if (this.tool === 'acc') { this.accPick = it.value; pop(820); }
    saveGirl(); this.done();
  },
  buildSide() { sideBtn({ id: 'customer', name: 'الزبون' }, openCust); if (G.cur === 'girl') sideBtn({ id: 'who', name: 'شخصيتي' }, openWho); spacer(); sideBtn({ id: 'newhair', icon: 'reset', name: 'شعر جديد' }, () => askKid(() => { G.hair = G.cur === 'girl' ? newHair() : newPerson(G.cur).hair; saveGirl(); setSTool('wash'); star('👧'); pop(500); setTimeout(() => pop(800), 120); redraw(); })); },
  draw(c, t) { drawBg(c, 'hair'); drawGirl(c, t, { cape: true }); },
  animating() { return G.hair.wet > 0 || dryerOn || swayBusy(); },
  down(x, y) {
    const before = JSON.stringify(G.hair) + (G.face.crown || '');
    if (this.tool === 'dryer') dryerOn = true; this.use(x, y, true);
    // a tap that does nothing tickles her
    if ((onHair(x, y) || onFace(x, y)) && !['wash', 'dryer', 'comb'].includes(this.tool) && before === JSON.stringify(G.hair) + (G.face.crown || '')) lifeReact('giggle');
  },
  move(x, y, e, a) { if (this.tool === 'comb' && a && onHair(x, y)) swayComb(x < 600 ? 'l' : 'r', x - a.x); this.use(x, y, false); },
  up(e, left) { if (!left) dryerOn = false; saveGirl(); },
  use(x, y, isDown) {
    const H = G.hair, t0 = performance.now(), tool = this.tool, hair = onHair(x, y);
    if (tool === 'wash') {
      if (hair) { if (isDown || t0 - (this.washT || 0) > 1500) lifeReact('shiver'); this.washT = t0; lifeEyesSoft('closed', 500); washMakeup(.012); H.wash = Math.min(60, (H.wash || 0) + 1); if (Math.random() < .7) sParts.push({ k: 'bubble', x: x + (Math.random() - .5) * 60, y: y + (Math.random() - .5) * 50, vx: (Math.random() - .5) * .8, vy: -.6 - Math.random(), r: 8 + Math.random() * 16, t0, life: 900 }); throttled(snd.bubble, 70); if (H.wash >= 45 && !H.clean) { H.clean = 1; H.wet = 1; cheer(G, 'wash', 'واو! شعرك صار يلمع!', '🫧'); } }
    } else if (tool === 'dryer') {
      for (let k = 0; k < 2; k++) sParts.push({ k: 'wind', x: x - 60 + Math.random() * 30, y: y + (Math.random() - .5) * 80, vx: 3 + Math.random() * 2, vy: -.4, t0, life: 600 });
      throttled(snd.wind, 100);
      if (hair || Math.hypot(x - 600, y - 420) < 330) { lifeEyesSoft('happy', 450); swayWind(); }
      if (H.wet > 0 && hair) { H.wet = Math.max(0, H.wet - 0.03); if (H.wet === 0) { sparkleAt(600, 250, '✨', 8); chime(); } }
    } else if (tool === 'comb') {
      if (hair) { if (H.frizz > 0) { H.frizz = Math.max(0, H.frizz - 0.03); if (H.frizz === 0) { sparkleAt(600, 220, '✨', 10); lifeReact('happy'); cheer(G, 'comb', 'شعرك ناعم وحلو يا قموري!'); } } throttled(snd.comb, 110); if (Math.random() < .3) sparkleAt(x, y, '✨', 1); }
    } else if (tool === 'cut' && isDown) {
      if (!hair) return;
      const col = H.color === 'rainbow' ? '#9C27B0' : H.color;
      if (y < 345 && Math.abs(x - 600) < 190 && H.bangs > .55) { H.bangs = .5; }
      else { const s = x < 600 ? 'l' : 'r'; if (H.len[s] <= .22) return; H.len[s] = Math.max(.2, H.len[s] - .25); }
      snd.snip(); lifeReact('wow'); for (let k = 0; k < 7; k++) sParts.push({ k: 'hair', c: col, x: x + (Math.random() - .5) * 60, y: y + 10, vx: (Math.random() - .5) * 2, vy: 1 + Math.random() * 2, g: .25, t0, life: 1300 });
      cheer(G, 'cut', 'يا سلام! قصة شعر جديدة!', '✂️');
    } else if (tool === 'oil') {
      // growth oil: rub it in and the hair grows back
      if (hair || Math.hypot(x - 600, y - 420) < 300) {
        const sd = x < 600 ? 'l' : 'r'; let grew = false;
        if (H.len[sd] < 1) { H.len[sd] = Math.min(1, H.len[sd] + .012); grew = true; }
        if (y < 360 && Math.abs(x - 600) < 220 && H.bangs < 1) { H.bangs = Math.min(1, H.bangs + .015); grew = true; }
        if (Math.random() < .5) sParts.push({ k: 'drop', c: '#FFD54F', x: x + (Math.random() - .5) * 40, y: y + 10, vx: (Math.random() - .5) * .6, vy: 1.5, g: .12, t0, life: 700 });
        if (grew) { throttled(snd.squish, 160); if (Math.random() < .25) sparkleAt(x, y, '✨', 1); }
        if (H.len.l >= 1 && H.len.r >= 1 && H.bangs >= 1 && grew) { sparkleAt(600, 300, '✨', 12); lifeReact('happy'); chime(); }
      }
    } else if (tool === 'acc' && isDown) {
      const near = H.acc.findIndex(a => Math.hypot(a.x - x, a.y - y) < 40);
      if (near >= 0) { H.acc.splice(near, 1); pop(400); }
      else if (hair || (y < 200 && Math.abs(x - 600) < 260)) { if (this.accPick === '👑') { G.face.crown = G.face.crown ? null : '👑'; if (G.face.crown) cheer(G, 'crown', 'واو! صرتي أميرة يا قموري!', '👑'); } else H.acc.push({ e: this.accPick, x, y }); snd.gem(); sparkleAt(x, y, '✨', 4); lifeReact('happy'); }
    }
    this.done();
  },
  done() {
    const H = G.hair;
    if (H.clean && H.wet === 0 && H.frizz === 0 && H.styled && (H.acc.length || G.face.crown) && !G.said.hairAll) { G.said.hairAll = 1; setTimeout(() => celebrate({ show: 'شعرك يجنن!', say: 'واو! شعرك يجنن يا قموري!' }), 400); }
  },
  hint() {
    const H = G.hair;
    if (!H.clean) return 'wash'; if (H.wet > 0) return 'dryer'; if (H.frizz > 0.02) return 'comb'; if (!H.styled) return 'style'; if (!H.colored) return 'color'; if (!H.acc.length && !G.face.crown) return 'acc'; return null;
  },
});

// ---------- water takes the makeup off: the eyeshadow runs, the lipstick and blush fade, gems pop off ----------
function washMakeup(k) { const F = G.face, fd = F.fade || (F.fade = { l: 1, r: 1, lips: 1 }); for (const sd of ['l', 'r']) if (F.shadow[sd]) { fd[sd] = Math.max(.35, fd[sd] - k); } }
function washMakeupAt(gx, gy, px, py) {
  const F = G.face, fd = F.fade || (F.fade = { l: 1, r: 1, lips: 1 });
  for (const [sd, [ex, ey], [cx, cy]] of [['l', EYE_L, CHEEK_L], ['r', EYE_R, CHEEK_R]]) {
    if (F.shadow[sd] && Math.hypot(gx - ex, gy - ey - 10) < 95) { fd[sd] = Math.max(0, fd[sd] - .045); if (fd[sd] <= 0) { F.shadow[sd] = null; fd[sd] = 1; } }
    if (F.blush[sd] > 0 && Math.hypot(gx - cx, gy - cy) < 90) F.blush[sd] = Math.max(0, F.blush[sd] - .04);
  }
  if (F.lips && Math.hypot(gx - MOUTH[0], gy - MOUTH[1]) < 90) { fd.lips = Math.max(0, fd.lips - .045); if (fd.lips <= 0) { F.lips = null; fd.lips = 1; } }
  const g = F.gems.findIndex(m => Math.hypot(m.x - gx, m.y - gy) < 46); if (g >= 0) { F.gems.splice(g, 1); sparkleAt(px, py, '✨', 4); pop(500); }
}

// ---------- makeup room ----------
const MZ = 1.5, MTX = 600 - 600 * MZ, MTY = 415 - 440 * MZ;
const MAKEUP_TOOLS = [{ id: 'wash', icon: 'soap', name: 'غسيل' }, { id: 'shadow', name: 'ظل عيون' }, { id: 'lashes', name: 'رموش' }, { id: 'eyes', name: 'لون العيون' }, { id: 'lips', name: 'شفايف' }, { id: 'blush', name: 'خدود' }, { id: 'gems', icon: 'gem', name: 'فصوص' }, { id: 'acc', icon: 'crown', name: 'زينة' }];
defineRoom('makeup', {
  enter() { drawGirl(hitCtx, 0); },
  tab: 'makeup', tool: 'wash', shadowPick: SHADOW_COLORS[0], eyePick: EYE_COLORS[1], lipPick: LIP_COLORS[0], blushPick: BLUSH_COLORS[1], gemPick: FACE_GEMS[0], accPick: FACE_ACC[0],
  get tools() { return custKind() === 'photo' ? MAKEUP_TOOLS.filter(t => ['wash', 'blush', 'gems', 'acc'].includes(t.id)) : MAKEUP_TOOLS; },
  bottom() {
    const T = this.tool;
    if (T === 'shadow') return SHADOW_COLORS.map(c => ({ type: 'color', value: c, on: c === this.shadowPick }));
    if (T === 'eyes') return EYE_COLORS.map(c => ({ type: 'color', value: c, on: c === this.eyePick }));
    if (T === 'lips') return LIP_COLORS.map(c => ({ type: 'color', value: c, on: c === this.lipPick }));
    if (T === 'blush') return BLUSH_COLORS.map(c => ({ type: 'color', value: c, on: c === this.blushPick }));
    if (T === 'gems') return FACE_GEMS.map(e => ({ type: 'emoji', value: e, on: e === this.gemPick }));
    if (T === 'acc') return FACE_ACC.map(e => ({ type: 'emoji', value: e, on: e === this.accPick }));
    return [];
  },
  pick(it) { const T = this.tool; if (T === 'shadow') this.shadowPick = it.value; else if (T === 'eyes') this.eyePick = it.value; else if (T === 'lips') this.lipPick = it.value; else if (T === 'blush') this.blushPick = it.value; else if (T === 'gems') this.gemPick = it.value; else if (T === 'acc') this.accPick = it.value; pop(880); },
  buildSide() { sideBtn({ id: 'customer', name: 'الزبون' }, openCust); if (G.cur === 'girl') sideBtn({ id: 'who', name: 'شخصيتي' }, openWho); spacer(); sideBtn({ id: 'newface', icon: 'reset', name: 'وجه جديد' }, () => askKid(() => { G.face = G.cur === 'girl' ? newFace() : newPerson(G.cur).face; saveGirl(); setSTool('wash'); star('🧖‍♀️'); pop(500); setTimeout(() => pop(800), 120); redraw(); })); },
  toGirl(x, y) { return [(x - MTX) / MZ, (y - MTY) / MZ]; },
  draw(c, t) { drawBg(c, 'makeup'); if (this.lampOff) dimRoom(c); c.translate(MTX, MTY); c.scale(MZ, MZ); drawGirl(c, t); drawMirrorFrame(c); },
  eyeAt(gx, gy) { if (Math.hypot(gx - EYE_L[0], gy - EYE_L[1] + 10) < 78) return 'l'; if (Math.hypot(gx - EYE_R[0], gy - EYE_R[1] + 10) < 78) return 'r'; return null; },
  cheekAt(gx, gy) { if (Math.hypot(gx - CHEEK_L[0], gy - CHEEK_L[1]) < 72) return 'l'; if (Math.hypot(gx - CHEEK_R[0], gy - CHEEK_R[1]) < 72) return 'r'; return null; },
  onMouth(gx, gy) { return Math.abs(gx - MOUTH[0]) < 80 && Math.abs(gy - MOUTH[1] - 8) < 52; },
  down(x, y) {
    const before = JSON.stringify(G.face) + JSON.stringify(G.hair.acc), [gx, gy] = this.toGirl(x, y);
    this.use(x, y, true);
    if (onFace(gx, gy) && before === JSON.stringify(G.face) + JSON.stringify(G.hair.acc)) lifeReact('giggle');
  },
  move(x, y) { this.use(x, y, false); },
  up() { saveGirl(); },
  use(x, y, isDown) {
    const F = G.face, [gx, gy] = this.toGirl(x, y), T = this.tool, t0 = performance.now();
    if (T === 'wash') {
      let hit = false;
      for (const d of F.dirt) if (d.o > 0 && Math.hypot(gx - d.x, gy - d.y) < d.r + 30) { d.o = Math.max(0, d.o - 0.09); hit = true; }
      if (onFace(gx, gy)) lifeEyesSoft('closed', 500);
      if (onFace(gx, gy) && Math.random() < .6) sParts.push({ k: 'bubble', x: x + (Math.random() - .5) * 50, y: y + (Math.random() - .5) * 40, vx: (Math.random() - .5) * .8, vy: -.6 - Math.random(), r: 8 + Math.random() * 14, t0, life: 900 });
      if (hit) throttled(snd.bubble, 70);
      if (onFace(gx, gy)) washMakeupAt(gx, gy, x, y);
      if (F.dirt.every(d => d.o <= 0.05)) { F.dirt.forEach(d => d.o = 0); cheer(G, 'faceClean', 'واو! وجهك صار نظيف ويلمع!', '🫧'); }
      return;
    }
    if (!isDown) return;
    const eye = this.eyeAt(gx, gy), cheek = this.cheekAt(gx, gy);
    if (T === 'shadow') { if (eye) { F.shadow[eye] = this.shadowPick; if (F.fade) F.fade[eye] = 1; snd.dab(); lifeEyes('closed', 900); sparkleAt(x, y, '✨', 4); if (F.shadow.l && F.shadow.r) cheer(G, 'shadow', 'واو! عيونك تجنن!', '👁️'); } }
    else if (T === 'lashes') { if (eye) { F.lashes[eye] = Math.min(2, F.lashes[eye] + 1); snd.click(); lifeReact('flutter'); sparkleAt(x, y, '✨', 3); } }
    else if (T === 'eyes') { if (eye) { F.eye = this.eyePick; snd.gem(); lifeReact('wow'); sparkleAt(x, y, '👁️', 2); } }
    else if (T === 'lips') { if (this.onMouth(gx, gy)) { F.lips = this.lipPick; if (F.fade) F.fade.lips = 1; snd.kiss(); lifeReact('pout'); sparkleAt(x, y, '💋', 4); cheer(G, 'lips', 'يا حلوة! شفايفك وردية!', '💄'); } }
    else if (T === 'blush') { if (cheek) { F.blush[cheek] = Math.min(1, F.blush[cheek] + .5); F.blushColor = this.blushPick; snd.dab(); if (!LIFE.sneezed || Math.random() < .25) { LIFE.sneezed = 1; setTimeout(() => lifeReact('sneeze'), 250); } sparkleAt(x, y, '🌸', 3); if (F.blush.l >= .5 && F.blush.r >= .5) cheer(G, 'blush', 'خدودك وردية وحلوة!', '🌸'); } }
    else if (T === 'gems') {
      const near = F.gems.findIndex(g => Math.hypot(g.x - gx, g.y - gy) < 30);
      if (near >= 0) { F.gems.splice(near, 1); pop(400); }
      else if (onFace(gx, gy) && F.gems.length < 10) { F.gems.push({ e: this.gemPick, x: gx, y: gy }); snd.gem(); lifeReact('wow'); sparkleAt(x, y, '✨', 3); }
    }
    else if (T === 'acc') {
      const a = this.accPick;
      if (a === '👑') { F.crown = F.crown ? null : '👑'; if (F.crown) cheer(G, 'crown', 'واو! صرتي أميرة يا قموري!', '👑'); }
      else if (a === '👓' || a === '🕶️') { F.glasses = F.glasses === a ? null : a; }
      else if (a === '💎') { F.ear = F.ear ? null : ['#E91E63', '#4FC3F7', '#81C784', '#FFD54F'][Math.floor(Math.random() * 4)]; }
      else if (a === '🎀') { const near = G.hair.acc.findIndex(k => Math.hypot(k.x - gx, k.y - gy) < 40); if (near >= 0) G.hair.acc.splice(near, 1); else G.hair.acc.push({ e: '🎀', x: Math.max(420, Math.min(780, gx)), y: Math.min(gy, 330) }); }
      snd.gem(); sparkleAt(x, y, '✨', 5); lifeReact('happy');
    }
    if (F.shadow.l && F.shadow.r && F.lips && F.blush.l >= .5 && F.blush.r >= .5 && !G.said.makeupAll) { G.said.makeupAll = 1; setTimeout(() => celebrate({ show: 'أحلى أميرة!', say: 'ما شاء الله عليك! أحلى أميرة في الدنيا!' }), 400); }
  },
  hint() {
    const F = G.face;
    if (custKind() === 'photo') { if (F.blush.l < .5 || F.blush.r < .5) return 'blush'; if (!F.gems.length) return 'gems'; if (!F.crown) return 'acc'; return null; }
    if (F.dirt.some(d => d.o > .05)) return 'wash'; if (!F.shadow.l || !F.shadow.r) return 'shadow'; if (F.lashes.l < 1 || F.lashes.r < 1) return 'lashes'; if (!F.lips) return 'lips'; if (F.blush.l < .5 || F.blush.r < .5) return 'blush'; if (!F.gems.length) return 'gems'; if (!F.crown) return 'acc'; return null;
  },
});

// ---------- the character dialog: skin tone (shared with the hand) + face shape ----------
const whoEl = document.getElementById('who'), whoSkins = document.getElementById('whoSkins'), whoFaces = document.getElementById('whoFaces');
SKINS.forEach(([fill, edge], i) => {
  const b = document.createElement('button'); b.className = 'lsw'; b.style.background = fill; b.style.borderColor = edge;
  b.innerHTML = `<svg viewBox="0 0 60 60"><circle cx="22" cy="26" r="4" fill="#3E2723"/><circle cx="38" cy="26" r="4" fill="#3E2723"/><path d="M20 38 Q30 48 40 38" fill="none" stroke="#C86A68" stroke-width="3" stroke-linecap="round"/></svg>`;
  b.onpointerdown = e => { e.preventDefault(); LOOK.skin = i; applyLook(); markLook(); markWho(); saveSalon(); pop(700 + i * 60); redraw(); };
  whoSkins.appendChild(b);
});
const FACE_LIST = [['round', 'دائري'], ['oval', 'بيضاوي'], ['heart', 'قلب'], ['wide', 'ممتلئ']];
FACE_LIST.forEach(([id, name]) => {
  const b = document.createElement('button'); b.className = 'lbuild'; b.title = name; const f = FACE_SHAPES[id], w = f.w;
  const d = `M600 ${f.top} C${600 + w * .66} ${f.top} ${600 + w} 280 ${600 + w} 410 C${600 + w * f.cheek} 530 ${600 + w * .61 * f.chin} 650 600 ${f.bot} C${600 - w * .61 * f.chin} 650 ${600 - w * f.cheek} 530 ${600 - w} 410 C${600 - w} 280 ${600 - w * .66} ${f.top} 600 ${f.top} Z`;
  b.innerHTML = `<svg viewBox="370 130 460 560"><path d="${d}" fill="#F6C9A8" stroke="#C98B6B" stroke-width="10"/><circle cx="532" cy="432" r="22" fill="#3E2723"/><circle cx="668" cy="432" r="22" fill="#3E2723"/><path d="M556 552 Q600 600 644 552" fill="none" stroke="#C86A68" stroke-width="12" stroke-linecap="round"/></svg>`;
  b.onpointerdown = e => { e.preventDefault(); G.who.face = id; saveGirl(); markWho(); pop(560 + FACE_LIST.findIndex(k => k[0] === id) * 90); if (room && room.enter) room.enter(); redraw(); };
  whoFaces.appendChild(b);
});
function markWho() { whoSkins.querySelectorAll('.lsw').forEach((b, i) => b.classList.toggle('on', i === LOOK.skin)); whoFaces.querySelectorAll('.lbuild').forEach((b, i) => b.classList.toggle('on', FACE_LIST[i][0] === ((G.who && G.who.face) || 'round'))); }
function openWho() { markWho(); whoEl.hidden = false; pop(800); }
document.getElementById('whoOk').onclick = () => { whoEl.hidden = true; pop(1000); };
whoEl.addEventListener('pointerdown', e => { if (e.target === whoEl) whoEl.hidden = true; });


