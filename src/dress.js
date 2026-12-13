
// ===================================================================
//  dress.js — the whole girl (body + clothes), the wardrobe room and the photo room
// ===================================================================
const CLOTH_COLORS = ['#FFFFFF', '#F06292', '#E91E63', '#F44336', '#FF9800', '#FFD54F', '#81C784', '#4FC3F7', '#1E63D6', '#BA68C8', '#7B1FA2', '#8D6E63', '#333333', 'gold', 'rainbow'];
const PATTERNS = ['none', 'dots', 'stripes', 'hearts', 'stars', 'flowers'];
const SCENES = [['park', '🌳'], ['castle', '🏰'], ['beach', '🏖️'], ['party', '🎉'], ['sky', '🌈']];
const FRAMES = [['none', '⬜'], ['hearts', '💗'], ['stars', '⭐'], ['flowers', '🌸'], ['ribbon', '🎀']];
const PHOTO_STICKERS = ['🦋', '🌸', '⭐', '🎈', '🌈', '💖', '🦄', '🐰', '🍭', '👑'];
const UNDER = { top: { id: 'tank', col: '#FFFFFF', pat: null }, bottom: { id: 'shorts', col: '#FFFFFF', pat: null } };

function newOutfit() { return { dress: null, top: { id: 'tee', col: '#FFFFFF', pat: null }, bottom: { id: 'skirt', col: '#F48FB1', pat: null }, shoes: null, hat: null, bag: null, colored: 0 }; }
if (!G.outfit) G.outfit = newOutfit();
if (!G.who) G.who = { face: 'round' };

// ---------- helpers ----------
function isLight(col) { if (col === 'gold') return true; if (col === 'rainbow') return false; const [r, g, b] = hexToRgb(col); return (r * .3 + g * .59 + b * .11) > 190; }
function outlineOf(col) { return col === 'rainbow' ? '#7B1FA2' : col === 'gold' ? '#B8860B' : darken(col, .4); }
function shadeOf(col, t) { return col === 'rainbow' ? 'rgba(0,0,0,.18)' : col === 'gold' ? '#C8901A' : darken(col, t); }
function tintOf(col, t) { return col === 'rainbow' ? 'rgba(255,255,255,.5)' : col === 'gold' ? '#FFF3B0' : lighten(col, t); }
function capsule(c, x0, y0, x1, y1, w) { c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
function seededRnd(seed) { let s = seed * 7919 + 13; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
// pattern tiles, drawn inside a clip (head space)
function clothPattern(c, pat, col, box) {
  if (!pat || pat === 'none') return;
  const pc = isLight(col) ? '#F06292' : 'rgba(255,255,255,.9)';
  const [x0, y0, w, h] = box; c.save(); c.fillStyle = pc; c.strokeStyle = pc;
  if (pat === 'dots') { for (let y = y0 + 20, row = 0; y < y0 + h; y += 44, row++) for (let x = x0 + (row % 2 ? 22 : 0); x < x0 + w; x += 44) { c.beginPath(); c.arc(x, y, 10, 0, Math.PI * 2); c.fill(); } }
  else if (pat === 'stripes') { c.lineWidth = 14; c.lineCap = 'butt'; for (let i = -h; i < w + h; i += 46) { c.beginPath(); c.moveTo(x0 + i, y0 - 4); c.lineTo(x0 + i + h, y0 + h + 4); c.stroke(); } }
  else if (pat === 'hearts') { for (let y = y0 + 26, row = 0; y < y0 + h; y += 54, row++) for (let x = x0 + (row % 2 ? 28 : 0); x < x0 + w; x += 56) { c.beginPath(); heartPath(c, x, y, 11); c.fill(); } }
  else if (pat === 'stars') { for (let y = y0 + 26, row = 0; y < y0 + h; y += 56, row++) for (let x = x0 + (row % 2 ? 30 : 0); x < x0 + w; x += 60) { c.beginPath(); starPath5(c, x, y, 13); c.fill(); } }
  else if (pat === 'flowers') { for (let y = y0 + 28, row = 0; y < y0 + h; y += 58, row++) for (let x = x0 + (row % 2 ? 30 : 0); x < x0 + w; x += 60) { for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; c.beginPath(); c.arc(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 6.5, 0, Math.PI * 2); c.fill(); } c.save(); c.fillStyle = '#FFD54F'; c.beginPath(); c.arc(x, y, 5, 0, Math.PI * 2); c.fill(); c.restore(); } }
  c.restore();
}
function starPath5(c, x, y, s) { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * .45 : s; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); }
// fill + pattern + outline of one garment part, and remember it for hit tests
function part(c, p, g, box, hit, opt = {}) {
  c.fillStyle = opt.fill || fancyFill(c, g.col, box[0], box[1], box[0] + box[2], box[1] + box[3]); c.fill(p);
  if (!opt.plain && g.pat && g.pat !== 'none') { c.save(); c.clip(p); clothPattern(c, g.pat, g.col, box); c.restore(); }
  if (!opt.noline) { c.strokeStyle = opt.line || outlineOf(g.col); c.lineWidth = opt.lw || 4; c.lineJoin = 'round'; c.stroke(p); }
  if (hit) hit.addPath(p);
}
function sleeveStroke(c, s, g, len, w, up) {
  // a sleeve follows the arm: shoulder → elbow → wrist (long) or a short cap
  const pts = armPts(s, up), S = pts[0], E = pts[1], H = pts[2];
  c.strokeStyle = outlineOf(g.col); c.lineCap = 'round'; c.lineJoin = 'round';
  const path = () => { c.beginPath(); c.moveTo(S[0], S[1]); if (len === 'long') { c.lineTo(E[0], E[1]); c.lineTo(S[0] * .15 + H[0] * .85, S[1] * .15 + H[1] * .85); } else c.lineTo(S[0] * .4 + E[0] * .6, S[1] * .4 + E[1] * .6); };
  c.lineWidth = w + 6; path(); c.stroke();
  c.strokeStyle = g.col === 'rainbow' ? '#CE93D8' : g.col === 'gold' ? '#F2C14E' : g.col; c.lineWidth = w; path(); c.stroke();
}

// ---------- the body (head space: the head sits at 600,410 and the feet at y≈1385) ----------
function armPts(s, up) { return up ? [[600 + s * 148, 765], [600 + s * 212, 690], [600 + s * 236, 585]] : [[600 + s * 148, 765], [600 + s * 200, 890], [600 + s * 222, 1005]]; }
function torsoPath(p) { p.moveTo(484, 728); p.lineTo(716, 728); p.quadraticCurveTo(748, 728, 748, 762); p.bezierCurveTo(748, 870, 722, 960, 742, 1018); p.lineTo(458, 1018); p.bezierCurveTo(478, 960, 452, 870, 452, 762); p.quadraticCurveTo(452, 728, 484, 728); p.closePath(); }
function nailFill(c, k, x, y) { const n = S.nails[k]; if (!n || !n.color) return '#F8D9D2'; return fancyFill(c, n.color, x - 8, y - 10, x + 8, y + 10); }
function drawSmallHand(c, x, y, s, up) {
  // local frame: origin at the wrist, +Y toward the fingertips, +X away from the body
  const skinEdge = mixA(SKIN, SKIN_EDGE, 1, .55), dirx = up ? s * 0.12 : s * 0.14, diry = up ? -1 : 1, L = Math.hypot(dirx, diry), ux = dirx / L, uy = diry / L;
  const os = up ? -s : s, ox = os * uy, oy = -os * ux;
  c.save(); c.transform(ox, oy, ux, uy, x, y);
  c.lineJoin = 'round'; c.lineCap = 'round';
  // thumb, on the body side, tucked behind the palm
  c.strokeStyle = skinEdge; c.lineWidth = 19; c.beginPath(); c.moveTo(-18, 14); c.lineTo(-33, 36); c.stroke();
  c.strokeStyle = SKIN; c.lineWidth = 14; c.stroke();
  // one soft silhouette: wrist → palm → four fingertips with small notches → palm → wrist (the top edge stays open, so no seam on the arm)
  const tips = [[-22.5, 86], [-7.5, 93], [7.5, 90], [22.5, 80]], r = 7.5;
  const outline = () => {
    c.beginPath(); c.moveTo(-24, -16); c.quadraticCurveTo(-33, 24, -30, 54); c.lineTo(-30, tips[0][1] - r);
    tips.forEach(([tx, ty], k) => { c.lineTo(tx - r, ty - r); c.arc(tx, ty - r, r, Math.PI, 0, true); if (k < 3) { const nx = tx + r, ny = Math.min(ty, tips[k + 1][1]) - r - 7; c.quadraticCurveTo(nx, ny + 2, nx, ny); } });
    c.lineTo(30, 54); c.quadraticCurveTo(33, 24, 24, -16);
  };
  outline(); c.closePath(); c.fillStyle = SKIN; c.fill();
  outline(); c.strokeStyle = skinEdge; c.lineWidth = 2.6; c.stroke();
  // finger lines from each notch
  c.strokeStyle = mixA(SKIN, SKIN_EDGE, 1, .35); c.lineWidth = 2;
  for (let k = 0; k < 3; k++) { const nx = tips[k][0] + r, ny = Math.min(tips[k][1], tips[k + 1][1]) - r - 7; c.beginPath(); c.moveTo(nx, ny); c.lineTo(nx, ny - 16); c.stroke(); }
  // nails
  const nail = (k, nx, ny, rot) => { c.fillStyle = nailFill(c, k, nx, ny); c.beginPath(); c.ellipse(nx, ny, 4.6, 5.4, rot, 0, Math.PI * 2); c.fill(); c.strokeStyle = 'rgba(120,60,60,.35)'; c.lineWidth = 1.2; c.stroke(); const n = S.nails[k]; if (n && n.gems && n.gems.length) { c.fillStyle = '#fff'; c.beginPath(); c.arc(nx, ny - 1, 1.8, 0, Math.PI * 2); c.fill(); } };
  tips.forEach(([tx, ty], k) => nail(k + 1, tx, ty - r - 1, 0));
  nail(0, -33, 37, -0.95);
  c.restore();
}
function drawArm(c, s, up) {
  const skinEdge = mixA(SKIN, SKIN_EDGE, 1, .55), [S0, E, H] = armPts(s, up);
  const path = () => { c.beginPath(); c.moveTo(S0[0], S0[1]); c.lineTo(E[0], E[1]); c.lineTo(H[0], H[1]); };
  c.strokeStyle = skinEdge; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 54; path(); c.stroke();
  c.strokeStyle = SKIN; c.lineWidth = 48; path(); c.stroke();
  drawSmallHand(c, H[0] + (up ? s * 6 : s * 4), H[1] + (up ? -22 : 24), s, up);
}
function drawBody(c, t, opt) {
  const O = G.outfit, hit = opt.hit, skinEdge = mixA(SKIN, SKIN_EDGE, 1, .55);
  if (O.bag && O.bag.id === 'backpack') drawItem(c, 'bag', O.bag, hit, { back: true });
  for (const s of [-1, 1]) { const x = 600 + s * 58; c.strokeStyle = skinEdge; capsule(c, x, 1010, x + s * 3, 1318, 78); c.strokeStyle = SKIN; capsule(c, x, 1010, x + s * 3, 1318, 72); }
  if (!O.dress) drawItem(c, 'bottom', O.bottom || UNDER.bottom, hit);
  if (O.shoes) drawItem(c, 'shoes', O.shoes, hit); else drawFeet(c);
  // neck + torso
  c.fillStyle = SKIN; c.fillRect(562, 600, 76, 160);
  const ng = c.createLinearGradient(0, 630, 0, 720); ng.addColorStop(0, mixA(SKIN, SKIN_EDGE, 1, .5)); ng.addColorStop(1, mixA(SKIN, SKIN_EDGE, 1, 0)); c.fillStyle = ng; c.fillRect(562, 630, 76, 90);
  const tp = new Path2D(); torsoPath(tp); c.fillStyle = SKIN; c.fill(tp); c.strokeStyle = skinEdge; c.lineWidth = 3; c.stroke(tp);
  for (const s of [-1, 1]) drawArm(c, s, armUp(opt, s));
  if (O.dress) drawItem(c, 'dress', O.dress, hit, opt); else drawItem(c, 'top', O.top || UNDER.top, hit, opt);
  if (O.bag && O.bag.id !== 'backpack') drawItem(c, 'bag', O.bag, hit, opt);
  else if (O.bag) drawItem(c, 'bag', O.bag, null, { straps: true });
}
function drawFeet(c) {
  // small rounded feet seen from the front: a touch wider at the toes, soft bottom, faint toe lines
  const skinEdge = mixA(SKIN, SKIN_EDGE, 1, .5);
  for (const s of [-1, 1]) {
    const x = 600 + s * 61;
    const path = () => { c.beginPath(); c.moveTo(x - 29, 1326); c.quadraticCurveTo(x - 50, 1366, x - 32, 1388); c.quadraticCurveTo(x, 1396, x + 32, 1388); c.quadraticCurveTo(x + 50, 1366, x + 29, 1326); };
    path(); c.closePath(); c.fillStyle = SKIN; c.fill();
    path(); c.strokeStyle = skinEdge; c.lineWidth = 2.6; c.lineJoin = 'round'; c.stroke();
    c.strokeStyle = mixA(SKIN, SKIN_EDGE, 1, .35); c.lineWidth = 2; c.lineCap = 'round';
    for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(x + k * 13 + s * 4, 1390); c.lineTo(x + k * 13 + s * 4, 1381); c.stroke(); }
    const sh = c.createLinearGradient(0, 1350, 0, 1394); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(120,60,40,.16)'); path(); c.closePath(); c.fillStyle = sh; c.fill();
  }
}
function drawHeadwear(c, opt) { const O = G.outfit; if (O.hat) drawItem(c, 'hat', O.hat, opt.hit, opt); }
function drawItem(c, cat, g, hit, opt = {}) { const it = WARDROBE[cat].items.find(i => i.id === g.id); if (it) it.draw(c, g, hit ? hit[cat] : null, opt); }

// ---------- the wardrobe ----------
const WARDROBE = {
  dress: { name: 'فستان', ico: '👗', items: [
    { id: 'aline', name: 'فستان', col: '#F06292', box: [340, 700, 520, 600], draw(c, g, hit) {
      const p = new Path2D(); p.moveTo(462, 738); p.quadraticCurveTo(600, 800, 738, 738); p.lineTo(752, 745); p.quadraticCurveTo(745, 880, 732, 975); p.quadraticCurveTo(835, 1110, 846, 1236); p.quadraticCurveTo(600, 1282, 354, 1236); p.quadraticCurveTo(365, 1110, 468, 975); p.quadraticCurveTo(455, 880, 448, 745); p.closePath();
      for (const s of [-1, 1]) { const q = new Path2D(); q.ellipse(600 + s * 168, 792, 44, 50, s * .5, 0, Math.PI * 2); part(c, q, g, [500, 740, 200, 110], hit, { plain: true }); }
      part(c, p, g, [350, 730, 500, 560], hit);
      c.fillStyle = shadeOf(g.col, .3); c.beginPath(); c.moveTo(466, 962); c.quadraticCurveTo(600, 1000, 734, 962); c.lineTo(738, 990); c.quadraticCurveTo(600, 1030, 462, 990); c.closePath(); c.fill();
      c.fillStyle = tintOf(g.col, .5); c.beginPath(); c.arc(586, 990, 12, 0, Math.PI * 2); c.arc(614, 990, 12, 0, Math.PI * 2); c.fill();
    } },
    { id: 'princess', name: 'أميرة', col: '#BA68C8', box: [280, 700, 640, 640], draw(c, g, hit) {
      for (const s of [-1, 1]) { const q = new Path2D(); q.arc(600 + s * 176, 790, 50, 0, Math.PI * 2); part(c, q, g, [500, 740, 200, 110], hit, { plain: true }); }
      const b = new Path2D(); b.moveTo(470, 760); b.quadraticCurveTo(535, 810, 600, 772); b.quadraticCurveTo(665, 810, 730, 760); b.lineTo(740, 775); b.quadraticCurveTo(735, 890, 722, 962); b.lineTo(478, 962); b.quadraticCurveTo(465, 890, 460, 775); b.closePath();
      part(c, b, g, [460, 750, 280, 220], hit);
      const sk = new Path2D(); sk.moveTo(474, 958); sk.lineTo(726, 958); sk.bezierCurveTo(770, 1080, 870, 1180, 900, 1296); sk.quadraticCurveTo(600, 1352, 300, 1296); sk.bezierCurveTo(330, 1180, 430, 1080, 474, 958); sk.closePath();
      part(c, sk, g, [300, 950, 600, 400], hit);
      c.strokeStyle = tintOf(g.col, .45); c.lineWidth = 5; c.lineCap = 'round'; for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(600 + k * 70, 990); c.quadraticCurveTo(600 + k * 150, 1150, 600 + k * 200, 1290); c.stroke(); }
      c.fillStyle = tintOf(g.col, .55); c.beginPath(); for (let x = 318; x <= 882; x += 47) c.arc(x, 1300 + Math.abs(x - 600) * -0.06, 24, 0, Math.PI * 2); c.fill();
      const rnd = seededRnd(4); c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 14; i++) { const x = 340 + rnd() * 520, y = 1000 + rnd() * 250; c.beginPath(); starPath5(c, x, y, 7 + rnd() * 6); c.fill(); }
      c.fillStyle = '#FFD54F'; c.beginPath(); c.arc(600, 968, 15, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#C8901A'; c.lineWidth = 3; c.stroke();
    } },
    { id: 'party', name: 'حفلة', col: '#4FC3F7', box: [300, 700, 600, 600], draw(c, g, hit) {
      const b = new Path2D(); b.moveTo(462, 738); b.quadraticCurveTo(600, 800, 738, 738); b.lineTo(752, 745); b.quadraticCurveTo(745, 880, 732, 962); b.lineTo(468, 962); b.quadraticCurveTo(455, 880, 448, 745); b.closePath();
      part(c, b, g, [448, 730, 304, 240], hit);
      for (const s of [-1, 1]) { const q = new Path2D(); q.ellipse(600 + s * 168, 792, 44, 50, s * .5, 0, Math.PI * 2); part(c, q, g, [500, 740, 200, 110], hit, { plain: true }); }
      const tiers = [[955, 1065, 150, 196], [1050, 1160, 188, 236], [1145, 1262, 228, 282]];
      tiers.forEach(([y0, y1, w0, w1], i) => {
        const p = new Path2D(); p.moveTo(600 - w0, y0); p.lineTo(600 + w0, y0); p.lineTo(600 + w1, y1 - 18);
        for (let k = 0; k < 8; k++) { const xa = 600 + w1 - k * w1 / 4, xb = 600 + w1 - (k + 1) * w1 / 4; p.quadraticCurveTo((xa + xb) / 2, y1 + 18, xb, y1 - 18); }
        p.closePath();
        part(c, p, g, [600 - w1, y0, w1 * 2, y1 - y0 + 20], hit, { fill: i % 2 ? tintOf(g.col, .22) : null });
      });
      c.fillStyle = '#fff'; c.beginPath(); heartPath(c, 600, 880, 22); c.fill(); c.strokeStyle = outlineOf(g.col); c.lineWidth = 3; c.stroke();
    } },
    { id: 'sun', name: 'صيفي', col: '#FFD54F', box: [340, 700, 520, 500], pat: 'flowers', draw(c, g, hit) {
      c.strokeStyle = outlineOf(g.col); c.lineWidth = 16; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(600 + s * 52, 748); c.lineTo(600 + s * 92, 812); c.stroke(); }
      c.strokeStyle = g.col === 'rainbow' ? '#CE93D8' : g.col === 'gold' ? '#F2C14E' : g.col; c.lineWidth = 11; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(600 + s * 52, 748); c.lineTo(600 + s * 92, 812); c.stroke(); }
      const p = new Path2D(); p.moveTo(482, 805); p.quadraticCurveTo(600, 840, 718, 805); p.lineTo(728, 820); p.quadraticCurveTo(730, 900, 724, 960); p.quadraticCurveTo(800, 1070, 814, 1168); p.quadraticCurveTo(600, 1205, 386, 1168); p.quadraticCurveTo(400, 1070, 476, 960); p.quadraticCurveTo(470, 900, 472, 820); p.closePath();
      part(c, p, g, [386, 800, 428, 400], hit);
      c.strokeStyle = tintOf(g.col, .5); c.lineWidth = 6; c.beginPath(); c.moveTo(478, 966); c.quadraticCurveTo(600, 1004, 722, 966); c.stroke();
    } },
    { id: 'tutu', name: 'باليه', col: '#F8BBD0', box: [300, 700, 600, 420], draw(c, g, hit) {
      c.strokeStyle = outlineOf(g.col); c.lineWidth = 14; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(600 + s * 60, 745); c.lineTo(600 + s * 98, 800); c.stroke(); }
      c.strokeStyle = g.col === 'rainbow' ? '#CE93D8' : g.col === 'gold' ? '#F2C14E' : g.col; c.lineWidth = 9; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(600 + s * 60, 745); c.lineTo(600 + s * 98, 800); c.stroke(); }
      const b = new Path2D(); b.moveTo(488, 792); b.quadraticCurveTo(600, 826, 712, 792); b.lineTo(730, 810); b.quadraticCurveTo(738, 900, 735, 985); b.lineTo(465, 985); b.quadraticCurveTo(462, 900, 470, 810); b.closePath();
      part(c, b, g, [460, 790, 280, 200], hit);
      const col = g.col === 'rainbow' ? '#F8BBD0' : g.col === 'gold' ? '#FFF3B0' : g.col;
      for (let k = 0; k < 3; k++) { const q = new Path2D(); q.ellipse(600, 1012 + k * 26, 262 - k * 10, 62, 0, 0, Math.PI * 2); c.globalAlpha = .55; part(c, q, g, [330, 950, 540, 150], hit, { fill: k === 1 ? lighten(col, .35) : col, line: 'rgba(255,255,255,.7)', lw: 3, plain: k > 0 }); c.globalAlpha = 1; }
      c.fillStyle = '#fff'; c.beginPath(); for (let x = 350; x <= 850; x += 42) c.arc(x, 1080 - Math.pow((x - 600) / 250, 2) * 20, 9, 0, Math.PI * 2); c.fill();
    } },
  ] },
  top: { name: 'بلوزة', ico: '👕', items: [
    { id: 'tee', name: 'تيشيرت', col: '#4FC3F7', box: [380, 700, 440, 340], draw(c, g, hit, opt = {}) {
      for (const s of [-1, 1]) sleeveStroke(c, s, g, 'short', 64, armUp(opt, s));
      const p = new Path2D(); p.moveTo(462, 738); p.quadraticCurveTo(600, 802, 738, 738); p.lineTo(752, 745); p.quadraticCurveTo(748, 880, 744, 1020); p.lineTo(456, 1020); p.quadraticCurveTo(452, 880, 448, 745); p.closePath();
      part(c, p, g, [448, 730, 304, 300], hit);
      c.strokeStyle = outlineOf(g.col); c.lineWidth = 4; c.beginPath(); c.moveTo(478, 752); c.quadraticCurveTo(600, 816, 722, 752); c.stroke();
    } },
    { id: 'blouse', name: 'بلوزة', col: '#F8BBD0', box: [380, 700, 440, 340], draw(c, g, hit) {
      for (const s of [-1, 1]) { const q = new Path2D(); q.arc(600 + s * 172, 792, 46, 0, Math.PI * 2); part(c, q, g, [500, 740, 200, 110], hit, { plain: true }); }
      const p = new Path2D(); p.moveTo(470, 738); p.quadraticCurveTo(600, 790, 730, 738); p.lineTo(750, 745); p.quadraticCurveTo(748, 880, 760, 1022); p.lineTo(440, 1022); p.quadraticCurveTo(452, 880, 450, 745); p.closePath();
      part(c, p, g, [440, 730, 320, 300], hit);
      c.fillStyle = '#fff'; c.strokeStyle = '#B0BEC5'; c.lineWidth = 3; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(600 + s * 10, 745); c.lineTo(600 + s * 80, 735); c.lineTo(600 + s * 40, 805); c.closePath(); c.fill(); c.stroke(); }
      for (const y of [840, 900, 960]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(600, y, 9, 0, Math.PI * 2); c.fill(); c.stroke(); }
      c.fillStyle = '#E91E63'; c.beginPath(); c.ellipse(582, 796, 18, 10, -.4, 0, Math.PI * 2); c.ellipse(618, 796, 18, 10, .4, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(600, 798, 7, 0, Math.PI * 2); c.fill();
    } },
    { id: 'hoodie', name: 'هودي', col: '#81C784', box: [360, 640, 480, 400], draw(c, g, hit, opt = {}) {
      const hood = new Path2D(); hood.ellipse(600, 712, 118, 62, 0, Math.PI, Math.PI * 2); hood.closePath(); part(c, hood, g, [480, 650, 240, 70], hit, { plain: true, fill: shadeOf(g.col, .2) });
      for (const s of [-1, 1]) sleeveStroke(c, s, g, 'long', 58, armUp(opt, s));
      const p = new Path2D(); p.moveTo(468, 738); p.quadraticCurveTo(600, 790, 732, 738); p.lineTo(752, 745); p.quadraticCurveTo(748, 880, 746, 1026); p.lineTo(454, 1026); p.quadraticCurveTo(452, 880, 448, 745); p.closePath();
      part(c, p, g, [448, 730, 304, 300], hit);
      const pk = new Path2D(); pk.moveTo(520, 905); pk.lineTo(680, 905); pk.lineTo(690, 990); pk.lineTo(510, 990); pk.closePath(); part(c, pk, g, [510, 900, 180, 100], hit, { plain: true, fill: shadeOf(g.col, .15) });
      c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(600 + s * 22, 790); c.quadraticCurveTo(600 + s * 30, 850, 600 + s * 18, 900); c.stroke(); }
      c.fillStyle = shadeOf(g.col, .25); c.fillRect(448, 1000, 304, 26);
    } },
    { id: 'sweater', name: 'كنزة', col: '#F44336', box: [360, 700, 480, 340], draw(c, g, hit, opt = {}) {
      for (const s of [-1, 1]) sleeveStroke(c, s, g, 'long', 60, armUp(opt, s));
      const p = new Path2D(); p.moveTo(470, 738); p.quadraticCurveTo(600, 782, 730, 738); p.lineTo(752, 745); p.quadraticCurveTo(748, 880, 748, 1026); p.lineTo(452, 1026); p.quadraticCurveTo(452, 880, 448, 745); p.closePath();
      part(c, p, g, [448, 730, 304, 300], hit);
      c.strokeStyle = shadeOf(g.col, .25); c.lineWidth = 3; for (let x = 460; x < 745; x += 14) { c.beginPath(); c.moveTo(x, 996); c.lineTo(x, 1024); c.stroke(); }
      c.fillStyle = '#FFF59D'; c.beginPath(); starPath5(c, 600, 880, 48); c.fill(); c.strokeStyle = '#C8901A'; c.lineWidth = 3; c.stroke();
    } },
    { id: 'tank', name: 'بدون أكمام', col: '#FFFFFF', box: [420, 700, 360, 340], draw(c, g, hit) {
      const p = new Path2D(); p.moveTo(500, 735); p.lineTo(540, 735); p.quadraticCurveTo(555, 820, 600, 826); p.quadraticCurveTo(645, 820, 660, 735); p.lineTo(700, 735); p.quadraticCurveTo(720, 800, 746, 828); p.quadraticCurveTo(748, 920, 744, 1020); p.lineTo(456, 1020); p.quadraticCurveTo(452, 920, 454, 828); p.quadraticCurveTo(480, 800, 500, 735); p.closePath();
      part(c, p, g, [454, 730, 292, 300], hit);
    } },
  ] },
  bottom: { name: 'بنطلون', ico: '👖', items: [
    { id: 'skirt', name: 'تنورة', col: '#F48FB1', box: [390, 940, 420, 230], draw(c, g, hit) {
      const p = new Path2D(); p.moveTo(474, 968); p.lineTo(726, 968); p.quadraticCurveTo(760, 1060, 790, 1146); p.quadraticCurveTo(600, 1178, 410, 1146); p.quadraticCurveTo(440, 1060, 474, 968); p.closePath();
      part(c, p, g, [410, 960, 380, 220], hit);
      c.strokeStyle = shadeOf(g.col, .25); c.lineWidth = 3; for (const k of [-2, -1, 0, 1, 2]) { c.beginPath(); c.moveTo(600 + k * 46, 990); c.lineTo(600 + k * 68, 1150); c.stroke(); }
      c.fillStyle = shadeOf(g.col, .25); c.fillRect(472, 962, 256, 22);
    } },
    { id: 'shorts', name: 'شورت', col: '#4FC3F7', box: [410, 940, 380, 200], draw(c, g, hit) {
      const p = new Path2D(); p.moveTo(470, 968); p.lineTo(730, 968); p.lineTo(748, 1118); p.lineTo(616, 1118); p.lineTo(600, 1072); p.lineTo(584, 1118); p.lineTo(452, 1118); p.closePath();
      part(c, p, g, [452, 960, 296, 160], hit);
      c.fillStyle = shadeOf(g.col, .25); c.fillRect(468, 962, 264, 20); c.strokeStyle = shadeOf(g.col, .3); c.lineWidth = 3; c.beginPath(); c.moveTo(600, 982); c.lineTo(600, 1072); c.stroke();
    } },
    { id: 'pants', name: 'بنطلون', col: '#8D6E63', box: [410, 940, 380, 420], draw(c, g, hit) {
      const p = new Path2D(); p.moveTo(470, 968); p.lineTo(730, 968); p.lineTo(742, 1338); p.lineTo(622, 1338); p.lineTo(600, 1080); p.lineTo(578, 1338); p.lineTo(458, 1338); p.closePath();
      part(c, p, g, [458, 960, 284, 380], hit);
      c.fillStyle = shadeOf(g.col, .25); c.fillRect(468, 962, 264, 20);
    } },
    { id: 'jeans', name: 'جينز', col: '#5C9BD6', box: [410, 940, 380, 420], draw(c, g, hit) {
      const p = new Path2D(); p.moveTo(470, 968); p.lineTo(730, 968); p.lineTo(742, 1338); p.lineTo(622, 1338); p.lineTo(600, 1080); p.lineTo(578, 1338); p.lineTo(458, 1338); p.closePath();
      part(c, p, g, [458, 960, 284, 380], hit);
      c.strokeStyle = '#FFE082'; c.lineWidth = 3; c.setLineDash([8, 7]); c.beginPath(); c.moveTo(480, 990); c.lineTo(720, 990); c.moveTo(600, 1000); c.lineTo(600, 1080); c.moveTo(478, 1000); c.lineTo(470, 1330); c.moveTo(722, 1000); c.lineTo(730, 1330); c.stroke(); c.setLineDash([]);
      c.strokeStyle = '#FFE082'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(600 + s * 60, 1000); c.quadraticCurveTo(600 + s * 85, 1012, 600 + s * 105, 1000); c.stroke(); }
      c.fillStyle = '#C8901A'; c.beginPath(); c.arc(600, 980, 8, 0, Math.PI * 2); c.fill();
    } },
    { id: 'leggings', name: 'ليقنز', col: '#BA68C8', box: [430, 940, 340, 430], draw(c, g, hit) {
      const p = new Path2D(); p.moveTo(474, 968); p.lineTo(726, 968); p.quadraticCurveTo(718, 1150, 700, 1348); p.lineTo(612, 1348); p.quadraticCurveTo(608, 1200, 600, 1090); p.quadraticCurveTo(592, 1200, 588, 1348); p.lineTo(500, 1348); p.quadraticCurveTo(482, 1150, 474, 968); p.closePath();
      part(c, p, g, [474, 960, 252, 390], hit);
    } },
  ] },
  shoes: { name: 'أحذية', ico: '👟', items: [
    { id: 'sneakers', name: 'رياضي', col: '#F06292', box: [480, 1300, 240, 110], draw(c, g, hit) {
      for (const s of [-1, 1]) { const x = 600 + s * 62; const p = new Path2D(); p.moveTo(x - 46, 1340); p.lineTo(x + 46, 1340); p.quadraticCurveTo(x + 52, 1385, x + 20, 1388); p.lineTo(x - 20, 1388); p.quadraticCurveTo(x - 52, 1385, x - 46, 1340); p.closePath(); part(c, p, g, [x - 50, 1335, 100, 60], hit);
        c.fillStyle = '#fff'; c.strokeStyle = '#90A4AE'; c.lineWidth = 3; rrect(c, x - 50, 1374, 100, 18, 9); c.fill(); c.stroke();
        c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); for (let k = 0; k < 3; k++) { c.moveTo(x - 16, 1346 + k * 9); c.lineTo(x + 16, 1352 + k * 9); } c.stroke(); }
    } },
    { id: 'maryjane', name: 'بناتي', col: '#E91E63', box: [480, 1300, 240, 110], draw(c, g, hit) {
      for (const s of [-1, 1]) { const x = 600 + s * 62; const p = new Path2D(); p.moveTo(x - 46, 1348); p.lineTo(x + 46, 1348); p.quadraticCurveTo(x + 52, 1388, x + 10, 1390); p.lineTo(x - 10, 1390); p.quadraticCurveTo(x - 52, 1388, x - 46, 1348); p.closePath(); part(c, p, g, [x - 50, 1340, 100, 60], hit);
        c.strokeStyle = outlineOf(g.col); c.lineWidth = 7; c.beginPath(); c.moveTo(x - 44, 1356); c.quadraticCurveTo(x, 1340, x + 44, 1356); c.stroke();
        c.fillStyle = tintOf(g.col, .5); c.beginPath(); c.ellipse(x - 12, 1362, 10, 6, -.5, 0, Math.PI * 2); c.ellipse(x + 12, 1362, 10, 6, .5, 0, Math.PI * 2); c.fill(); }
    } },
    { id: 'boots', name: 'بوت', col: '#8D6E63', box: [480, 1200, 240, 210], draw(c, g, hit) {
      for (const s of [-1, 1]) { const x = 600 + s * 61; const p = new Path2D(); p.moveTo(x - 40, 1222); p.lineTo(x + 40, 1222); p.lineTo(x + 42, 1345); p.quadraticCurveTo(x + 56, 1388, x + 16, 1390); p.lineTo(x - 16, 1390); p.quadraticCurveTo(x - 56, 1388, x - 42, 1345); p.closePath(); part(c, p, g, [x - 56, 1215, 112, 180], hit);
        c.fillStyle = tintOf(g.col, .4); rrect(c, x - 42, 1218, 84, 26, 10); c.fill(); c.fillStyle = shadeOf(g.col, .35); rrect(c, x - 48, 1376, 96, 14, 7); c.fill(); }
    } },
    { id: 'sandals', name: 'صندل', col: '#FFD54F', box: [480, 1300, 240, 110], draw(c, g, hit) {
      drawFeet(c);
      for (const s of [-1, 1]) { const x = 600 + s * 61; const p = new Path2D(); p.moveTo(x - 44, 1346); p.quadraticCurveTo(x, 1330, x + 44, 1346); p.lineTo(x + 44, 1360); p.quadraticCurveTo(x, 1344, x - 44, 1360); p.closePath(); part(c, p, g, [x - 50, 1330, 100, 40], hit, { plain: true });
        const q = new Path2D(); q.moveTo(x - 30, 1372); q.quadraticCurveTo(x, 1356, x + 30, 1372); q.lineTo(x + 30, 1384); q.quadraticCurveTo(x, 1368, x - 30, 1384); q.closePath(); part(c, q, g, [x - 50, 1350, 100, 40], hit, { plain: true });
        c.fillStyle = shadeOf(g.col, .3); rrect(c, x - 46, 1384, 92, 10, 5); c.fill(); }
    } },
    { id: 'ballet', name: 'باليرينا', col: '#F8BBD0', box: [480, 1200, 240, 210], draw(c, g, hit) {
      for (const s of [-1, 1]) { const x = 600 + s * 62;
        c.strokeStyle = g.col === 'rainbow' ? '#CE93D8' : g.col === 'gold' ? '#F2C14E' : g.col; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 30, 1350); c.lineTo(x + 32, 1300); c.lineTo(x - 32, 1260); c.lineTo(x + 30, 1225); c.moveTo(x + 30, 1350); c.lineTo(x - 32, 1300); c.lineTo(x + 32, 1260); c.lineTo(x - 30, 1225); c.stroke();
        const p = new Path2D(); p.moveTo(x - 46, 1352); p.lineTo(x + 46, 1352); p.quadraticCurveTo(x + 52, 1388, x + 12, 1390); p.lineTo(x - 12, 1390); p.quadraticCurveTo(x - 52, 1388, x - 46, 1352); p.closePath(); part(c, p, g, [x - 50, 1345, 100, 50], hit);
        c.fillStyle = SKIN; c.beginPath(); c.ellipse(x, 1352, 26, 9, 0, 0, Math.PI * 2); c.fill(); }
    } },
  ] },
  hat: { name: 'قبعة', ico: '🧢', items: [
    { id: 'cap', name: 'كاب', col: '#1E63D6', box: [380, 80, 500, 200], draw(c, g, hit) {
      const p = new Path2D(); p.moveTo(410, 236); p.bezierCurveTo(410, 120, 500, 92, 600, 92); p.bezierCurveTo(700, 92, 790, 120, 790, 236); p.closePath(); part(c, p, g, [410, 90, 380, 150], hit);
      const v = new Path2D(); v.moveTo(430, 232); v.quadraticCurveTo(600, 300, 860, 250); v.quadraticCurveTo(880, 228, 850, 216); v.quadraticCurveTo(640, 250, 430, 216); v.closePath(); part(c, v, g, [430, 210, 450, 90], hit, { plain: true, fill: shadeOf(g.col, .3) });
      c.strokeStyle = outlineOf(g.col); c.lineWidth = 3; c.beginPath(); c.moveTo(600, 95); c.lineTo(600, 232); c.stroke(); c.fillStyle = shadeOf(g.col, .3); c.beginPath(); c.arc(600, 92, 11, 0, Math.PI * 2); c.fill();
    } },
    { id: 'sunhat', name: 'قبعة شمس', col: '#FFD54F', box: [250, 70, 700, 200], draw(c, g, hit) {
      const b = new Path2D(); b.ellipse(600, 222, 330, 46, 0, 0, Math.PI * 2); part(c, b, g, [270, 176, 660, 92], hit, { plain: true, fill: shadeOf(g.col, .12) });
      const p = new Path2D(); p.moveTo(430, 228); p.bezierCurveTo(430, 110, 500, 86, 600, 86); p.bezierCurveTo(700, 86, 770, 110, 770, 228); p.closePath(); part(c, p, g, [430, 86, 340, 150], hit);
      c.fillStyle = '#E91E63'; c.beginPath(); c.ellipse(600, 208, 172, 16, 0, 0, Math.PI * 2); c.fill(); emojiAt(c, '🌸', 700, 200, 56);
    } },
    { id: 'beanie', name: 'طاقية', col: '#F06292', box: [380, 20, 440, 280], draw(c, g, hit) {
      const p = new Path2D(); p.moveTo(400, 285); p.bezierCurveTo(396, 110, 490, 78, 600, 78); p.bezierCurveTo(710, 78, 804, 110, 800, 285); p.closePath(); part(c, p, g, [400, 78, 400, 210], hit);
      const band = new Path2D(); rrectPath(band, 396, 248, 408, 48, 20); part(c, band, g, [396, 248, 408, 48], hit, { plain: true, fill: tintOf(g.col, .35) });
      c.strokeStyle = shadeOf(g.col, .2); c.lineWidth = 3; for (let x = 416; x < 790; x += 18) { c.beginPath(); c.moveTo(x, 254); c.lineTo(x + 6, 290); c.stroke(); }
      c.fillStyle = '#fff'; c.beginPath(); c.arc(600, 76, 38, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#CFD8DC'; c.lineWidth = 3; c.stroke();
    } },
    { id: 'bow', name: 'فيونكة', col: '#E91E63', box: [440, 40, 320, 200], draw(c, g, hit) {
      const p = new Path2D(); p.moveTo(600, 140); p.bezierCurveTo(540, 60, 440, 70, 470, 150); p.bezierCurveTo(450, 220, 540, 210, 600, 140); p.bezierCurveTo(660, 210, 750, 220, 730, 150); p.bezierCurveTo(760, 70, 660, 60, 600, 140); p.closePath(); part(c, p, g, [450, 60, 300, 160], hit);
      c.fillStyle = tintOf(g.col, .4); c.beginPath(); c.ellipse(520, 118, 22, 12, -.6, 0, Math.PI * 2); c.ellipse(680, 118, 22, 12, .6, 0, Math.PI * 2); c.fill();
      const k = new Path2D(); k.ellipse(600, 140, 26, 30, 0, 0, Math.PI * 2); part(c, k, g, [570, 110, 60, 60], hit, { plain: true, fill: shadeOf(g.col, .2) });
    } },
    { id: 'tiara', name: 'تاج صغير', col: '#4FC3F7', box: [420, 60, 360, 160], draw(c, g, hit) {
      const p = new Path2D(); p.moveTo(448, 200); p.quadraticCurveTo(600, 150, 752, 200); p.lineTo(740, 170); p.lineTo(690, 160); p.lineTo(672, 92); p.lineTo(636, 150); p.lineTo(600, 66); p.lineTo(564, 150); p.lineTo(528, 92); p.lineTo(510, 160); p.lineTo(460, 170); p.closePath();
      part(c, p, g, [448, 66, 304, 140], hit, { plain: true, fill: fancyFill(c, 'gold', 448, 66, 752, 206), line: '#B8860B' });
      c.fillStyle = g.col === 'rainbow' ? '#E91E63' : g.col === 'gold' ? '#fff' : g.col; for (const [x, y] of [[600, 84], [528, 108], [672, 108]]) { c.beginPath(); c.arc(x, y, 11, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); }
    } },
  ] },
  bag: { name: 'شنطة', ico: '👜', items: [
    { id: 'backpack', name: 'شنطة ظهر', col: '#7B1FA2', box: [330, 700, 540, 300], draw(c, g, hit, opt = {}) {
      if (opt.straps) { c.strokeStyle = outlineOf(g.col); c.lineWidth = 26; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(600 + s * 96, 742); c.quadraticCurveTo(600 + s * 112, 830, 600 + s * 98, 925); c.stroke(); } c.strokeStyle = g.col === 'rainbow' ? '#CE93D8' : g.col === 'gold' ? '#F2C14E' : g.col; c.lineWidth = 20; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(600 + s * 96, 742); c.quadraticCurveTo(600 + s * 112, 830, 600 + s * 98, 925); c.stroke(); } return; }
      if (!opt.back && !opt.thumb) return;
      for (const s of [-1, 1]) { const p = new Path2D(); rrectPath(p, 600 + s * 205 - 42, 780, 84, 190, 26); part(c, p, g, [600 + s * 205 - 42, 780, 84, 190], hit); c.fillStyle = shadeOf(g.col, .25); rrect(c, 600 + s * 205 - 30, 860, 60, 60, 14); c.fill(); }
      if (opt.thumb) { const p = new Path2D(); rrectPath(p, 470, 760, 260, 220, 40); part(c, p, g, [470, 760, 260, 220], null); c.fillStyle = shadeOf(g.col, .25); rrect(c, 520, 860, 160, 90, 22); c.fill(); }
    } },
    { id: 'handbag', name: 'شنطة يد', col: '#E91E63', box: [270, 960, 190, 230], draw(c, g, hit) {
      c.strokeStyle = outlineOf(g.col); c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(372, 1040); c.quadraticCurveTo(350, 1070, 362, 1105); c.stroke();
      const p = new Path2D(); rrectPath(p, 300, 1100, 124, 92, 18); part(c, p, g, [300, 1100, 124, 92], hit);
      const f = new Path2D(); f.moveTo(300, 1100); f.lineTo(424, 1100); f.lineTo(424, 1128); f.quadraticCurveTo(362, 1150, 300, 1128); f.closePath(); part(c, f, g, [300, 1100, 124, 50], hit, { plain: true, fill: shadeOf(g.col, .25) });
      c.fillStyle = '#FFD54F'; c.beginPath(); c.arc(362, 1136, 9, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#C8901A'; c.lineWidth = 2; c.stroke();
    } },
    { id: 'necklace', name: 'عقد', col: '#FFD54F', box: [510, 720, 180, 130], draw(c, g, hit) {
      const p = new Path2D(); const n = 11; for (let i = 0; i <= n; i++) { const u = i / n, x = 540 + u * 120, y = 745 + Math.sin(u * Math.PI) * 66; p.moveTo(x + 9, y); p.arc(x, y, 9, 0, Math.PI * 2); }
      part(c, p, g, [530, 740, 140, 90], hit, { plain: true, lw: 2 });
      c.fillStyle = '#E91E63'; c.beginPath(); heartPath(c, 600, 824, 14); c.fill(); c.strokeStyle = '#AD1457'; c.lineWidth = 2; c.stroke();
    } },
    { id: 'wand', name: 'عصا سحرية', col: '#F06292', box: [780, 820, 200, 220], draw(c, g, hit, opt = {}) {
      const [hx, hy] = opt.wave ? [838, 560] : [830, 1020], tx = hx + 70, ty = hy - 130;
      c.strokeStyle = '#C8901A'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx, hy); c.lineTo(tx, ty); c.stroke(); c.strokeStyle = '#FFD54F'; c.lineWidth = 7; c.stroke();
      const p = new Path2D(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 16 : 36; p.lineTo(tx + Math.cos(a) * r, ty + Math.sin(a) * r); } p.closePath();
      part(c, p, g, [tx - 40, ty - 40, 80, 80], hit, { plain: true });
      c.fillStyle = 'rgba(255,255,255,.9)'; for (const [dx, dy, r] of [[-56, -10, 6], [48, 18, 5], [-20, 50, 4], [40, -46, 5]]) { c.beginPath(); starPath5(c, tx + dx, ty + dy, r); c.fill(); }
    } },
    { id: 'balloon', name: 'بالونة', col: '#F44336', box: [820, 540, 220, 500], draw(c, g, hit, opt = {}) {
      const [hx, hy] = opt.wave ? [842, 566] : [832, 1016], bx = hx + 120, by = hy - 360;
      c.strokeStyle = '#78909C'; c.lineWidth = 3; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(bx - 40, hy - 160, bx, by + 70); c.stroke();
      const p = new Path2D(); p.ellipse(bx, by, 54, 66, 0, 0, Math.PI * 2); p.moveTo(bx - 10, by + 64); p.lineTo(bx + 10, by + 64); p.lineTo(bx, by + 78); p.closePath();
      part(c, p, g, [bx - 60, by - 70, 120, 150], hit, { plain: true });
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(bx - 20, by - 26, 12, 20, -.4, 0, Math.PI * 2); c.fill();
    } },
  ] },
};
function rrectPath(p, x, y, w, h, r) { p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.quadraticCurveTo(x + w, y, x + w, y + r); p.lineTo(x + w, y + h - r); p.quadraticCurveTo(x + w, y + h, x + w - r, y + h); p.lineTo(x + r, y + h); p.quadraticCurveTo(x, y + h, x, y + h - r); p.lineTo(x, y + r); p.quadraticCurveTo(x, y, x + r, y); p.closePath(); }
function newHit() { const h = {}; for (const k in WARDROBE) h[k] = new Path2D(); return h; }

// the whole figure (head space); opt.wave raises her right hand, opt.hit collects the garment paths
function drawFigure(c, t, opt = {}) {
  if (G.cur !== 'girl') return asGirl(() => drawFigure(c, t, opt));
  if (!opt.hit && c !== hitCtx) { const n = performance.now(); if (!opt.wave && n < LIFE.waveUntil) opt = Object.assign({}, opt, { wave: true }); if (!opt.armsUp && n < (LIFE.armsUntil || 0)) opt = Object.assign({}, opt, { armsUp: true }); }
  drawGirl(c, t, { body: true, noCrown: !!G.outfit.hat, between: () => drawBody(c, t, opt), after: () => drawHeadwear(c, opt) });
}
// a thumbnail of one garment on its own
const thumbCache = {};
function itemThumb(cat, it, g) {
  const key = cat + ':' + it.id + ':' + g.col + ':' + (g.pat || '');
  if (thumbCache[key]) return thumbCache[key];
  const cv = document.createElement('canvas'); cv.width = cv.height = 120; const c = cv.getContext('2d');
  c.fillStyle = '#FFF8FC'; c.fillRect(0, 0, 120, 120);
  const [bx, by, bw, bh] = it.box, s = Math.min(104 / bw, 104 / bh);
  c.setTransform(s, 0, 0, s, 60 - (bx + bw / 2) * s, 60 - (by + bh / 2) * s);
  if (cat === 'shoes' && it.id === 'sandals') { /* sandals draw feet themselves */ }
  it.draw(c, g, null, { thumb: true });
  return thumbCache[key] = cv;
}
function patThumb(pat, col) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 120; const c = cv.getContext('2d');
  const base = pat === 'none' ? '#F8BBD0' : col; c.fillStyle = fancyFill(c, base, 0, 0, 120, 120); rrect(c, 6, 6, 108, 108, 22); c.fill();
  c.save(); rrect(c, 6, 6, 108, 108, 22); c.clip(); c.setTransform(0.55, 0, 0, 0.55, 0, 0); clothPattern(c, pat, base, [0, 0, 220, 220]); c.restore();
  if (pat === 'none') { c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(38, 38); c.lineTo(82, 82); c.moveTo(82, 38); c.lineTo(38, 82); c.stroke(); }
  return cv;
}

// ---------- the wardrobe room ----------
const FS = 0.54, FTX = 600 - 600 * FS, FTY = 24 - 100 * FS;
let clothHit = null;
defineRoom('clothes', {
  tab: 'clothes', tool: 'dress', color: '#F06292', pat: 'dots', last: 'dress',
  tools: [{ id: 'dress', name: 'فساتين' }, { id: 'top', name: 'بلايز' }, { id: 'bottom', icon: 'pants', name: 'بناطيل' }, { id: 'shoes', name: 'أحذية' }, { id: 'hat', name: 'قبعات' }, { id: 'bag', name: 'شنط' }, { id: 'color', icon: 'paint', name: 'لون' }, { id: 'pattern', name: 'نقشة' }],
  enter() { this.redoHit(); },
  redoHit() { hitCtx.setTransform(1, 0, 0, 1, 0, 0); hitCtx.clearRect(0, 0, 10, 10); clothHit = newHit(); hitCtx.save(); hitCtx.setTransform(FS, 0, 0, FS, FTX, FTY); drawFigure(hitCtx, 0, { hit: clothHit }); hitCtx.restore(); },
  bottom() {
    const T = this.tool, O = G.outfit;
    if (WARDROBE[T]) { const list = WARDROBE[T].items.map(it => ({ type: 'thumb', value: it.id, canvas: itemThumb(T, it, (O[T] && O[T].id === it.id) ? O[T] : { col: it.col, pat: it.pat || null }), on: !!(O[T] && O[T].id === it.id) })); if (T !== 'top' && T !== 'bottom') list.push({ type: 'emoji', value: null, on: !O[T] }); else list.push({ type: 'emoji', value: null, on: !O[T] && !O.dress }); list[list.length - 1].value = 'none'; list[list.length - 1].label = '🚫'; return list; }
    if (T === 'color') return CLOTH_COLORS.map(c => ({ type: 'color', value: c, on: c === this.color }));
    if (T === 'pattern') return PATTERNS.map(p => ({ type: 'thumb', value: p, canvas: patThumb(p, this.color), on: p === this.pat }));
    return [];
  },
  pick(it) {
    const T = this.tool, O = G.outfit;
    if (WARDROBE[T]) {
      if (it.value === 'none') { O[T] = null; if (T === 'top' || T === 'bottom') O.dress = null; pop(400); }
      else { const def = WARDROBE[T].items.find(i => i.id === it.value); O[T] = { id: def.id, col: def.col, pat: def.pat || null }; if (T === 'dress') { /* a dress goes over everything */ } else if (T === 'top' || T === 'bottom') O.dress = null; this.last = T; snd.cloth(); lifeReact(T === 'shoes' ? 'hop' : (T === 'dress' || T === 'top' || T === 'bottom') ? 'twirl' : 'happy'); sparkleAt(600, T === 'hat' ? 80 : T === 'shoes' ? 740 : 420, '✨', 8); this.cheerFor(T); }
      saveGirl(); this.redoHit(); this.done();
    } else if (T === 'color') { this.color = it.value; pop(880); this.apply(this.last); }
    else if (T === 'pattern') { this.pat = it.value; pop(820); this.apply(this.last); }
  },
  cheerFor(T) { if (T === 'dress') cheer(G, 'dress', 'واو! فستانك حلو مرة!', '👗'); else if (T === 'shoes') cheer(G, 'shoes', 'يا سلام! حذاء جديد!', '👟'); else if (T === 'hat') cheer(G, 'hat', 'قبعة حلوة!', '🧢'); else if (T === 'bag') cheer(G, 'bag', 'شنطة حلوة!'); },
  apply(cat) {
    const O = G.outfit; if (!cat || !O[cat]) return;
    if (this.tool === 'color') O[cat].col = this.color; else O[cat].pat = this.pat === 'none' ? null : this.pat;
    O.colored = 1; saveGirl(); this.redoHit(); this.done(); lifeReact('wow');
  },
  buildSide() {
    sideBtn({ id: 'who', name: 'شخصيتي' }, openWho);
    spacer();
    sideBtn({ id: 'random', name: 'لبس عشوائي' }, () => { this.random(); });
    sideBtn({ id: 'newoutfit', icon: 'reset', name: 'من جديد' }, () => askKid(() => { G.outfit = newOutfit(); saveGirl(); this.redoHit(); setSTool('dress'); star('🧺'); pop(500); setTimeout(() => pop(800), 120); redraw(); }));
  },
  random() {
    const O = G.outfit, pickOf = a => a[Math.floor(Math.random() * a.length)], col = () => pickOf(CLOTH_COLORS.slice(1)), pat = () => Math.random() < .4 ? pickOf(PATTERNS.slice(1)) : null;
    const wear = cat => { const it = pickOf(WARDROBE[cat].items); return { id: it.id, col: col(), pat: pat() }; };
    if (Math.random() < .6) { O.dress = wear('dress'); } else { O.dress = null; O.top = wear('top'); O.bottom = wear('bottom'); }
    O.shoes = wear('shoes'); O.hat = Math.random() < .6 ? wear('hat') : null; O.bag = Math.random() < .6 ? wear('bag') : null; O.colored = 1;
    saveGirl(); this.redoHit(); if (room === this) { snd.tada(); lifeReact('twirl'); sparkleAt(600, 400, '✨', 16); star('🎲'); buildBottom(); updateHint(); redraw(); this.done(); }
  },
  draw(c, t) { drawBg(c, 'clothes'); c.save(); c.translate(FTX, FTY); c.scale(FS, FS); drawFigure(c, t); c.restore(); },
  itemAt(x, y) { if (!clothHit) return null; const gx = (x - FTX) / FS, gy = (y - FTY) / FS; for (const cat of ['bag', 'hat', 'dress', 'top', 'bottom', 'shoes']) { if (!G.outfit[cat]) continue; if (cat === 'dress' && !G.outfit.dress) continue; if ((cat === 'top' || cat === 'bottom') && G.outfit.dress) continue; if (hitCtx.isPointInPath(clothHit[cat], gx, gy)) return cat; } return null; },
  down(x, y) {
    const T = this.tool, cat = this.itemAt(x, y);
    if (T === 'color' || T === 'pattern') { const target = cat || this.last; if (!target || !G.outfit[target]) return; this.last = target; this.apply(target); (T === 'color' ? snd.polish : snd.tada)(); sparkleAt(x, y, '✨', 5); }
    else if (cat && WARDROBE[T] && cat !== T) { setSTool(cat); pop(700); }
    else if (cat || this.onFigure(x, y)) lifeReact('wave');
  },
  onFigure(x, y) { const gx = (x - FTX) / FS, gy = (y - FTY) / FS; return Math.abs(gx - 600) < 250 && gy > 130 && gy < 1400; },
  up() { saveGirl(); },
  done() {
    const O = G.outfit, dressed = O.dress || (O.top && O.bottom && (O.top.id !== 'tee' || O.top.col !== '#FFFFFF'));
    if (dressed && O.shoes && (O.hat || O.bag) && O.colored && !G.said.outfitAll) { G.said.outfitAll = 1; setTimeout(() => celebrate({ show: 'أحلى لبس!', say: 'ما شاء الله عليك! أحلى أميرة في الدنيا!' }), 400); }
  },
  hint() { const O = G.outfit; if (!O.dress && (!O.top || (O.top.id === 'tee' && O.top.col === '#FFFFFF'))) return 'dress'; if (!O.shoes) return 'shoes'; if (!O.hat) return 'hat'; if (!O.bag) return 'bag'; if (!O.colored) return 'color'; return null; },
});

// ---------- the photo room: the finished look, a camera, a polaroid and an album ----------
let P = loadJSON('qamar-photo', null); if (!P || !P.album) P = { scene: 'park', frame: 'hearts', stickers: [], album: [] };
function savePhotoState() { saveSoon('qamar-photo', () => ({ scene: P.scene, frame: P.frame, stickers: P.stickers, album: P.album })); }
const PS = 0.5, PTX = 600 - 600 * PS, PTY = 48 - 100 * PS;
const sceneCache = {};
function sceneCanvas(id) {
  if (sceneCache[id]) return sceneCache[id];
  const cv = document.createElement('canvas'); cv.width = SW; cv.height = SH; const c = cv.getContext('2d'); c.setTransform(SS, 0, 0, SS, 0, 0);
  const sky = (a, b) => { const g = c.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 1200, 800); };
  const cloud = (x, y, s) => { c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(x, y, 34 * s, 0, Math.PI * 2); c.arc(x + 38 * s, y - 14 * s, 42 * s, 0, Math.PI * 2); c.arc(x + 84 * s, y, 34 * s, 0, Math.PI * 2); c.arc(x + 42 * s, y + 16 * s, 36 * s, 0, Math.PI * 2); c.fill(); };
  const sun = (x, y) => { c.fillStyle = '#FFE082'; c.beginPath(); c.arc(x, y, 60, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#FFD54F'; c.lineWidth = 8; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(x + Math.cos(a) * 74, y + Math.sin(a) * 74); c.lineTo(x + Math.cos(a) * 96, y + Math.sin(a) * 96); c.stroke(); } };
  const tree = (x, y, s) => { c.fillStyle = '#8D6E63'; rrect(c, x - 14 * s, y - 90 * s, 28 * s, 100 * s, 8 * s); c.fill(); c.fillStyle = '#66BB6A'; c.beginPath(); c.arc(x, y - 120 * s, 60 * s, 0, Math.PI * 2); c.arc(x - 50 * s, y - 90 * s, 44 * s, 0, Math.PI * 2); c.arc(x + 50 * s, y - 90 * s, 44 * s, 0, Math.PI * 2); c.fill(); c.fillStyle = '#A5D6A7'; c.beginPath(); c.arc(x - 18 * s, y - 140 * s, 24 * s, 0, Math.PI * 2); c.fill(); };
  const flower = (x, y, col) => { for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; c.fillStyle = col; c.beginPath(); c.arc(x + Math.cos(a) * 10, y + Math.sin(a) * 10, 7, 0, Math.PI * 2); c.fill(); } c.fillStyle = '#FFD54F'; c.beginPath(); c.arc(x, y, 5, 0, Math.PI * 2); c.fill(); };
  if (id === 'park') {
    sky('#90CAF9', '#E3F2FD'); sun(1040, 120); cloud(150, 130, 1.1); cloud(560, 90, .8); cloud(820, 170, .7);
    c.fillStyle = '#A5D6A7'; c.beginPath(); c.ellipse(300, 760, 520, 200, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#81C784'; c.beginPath(); c.ellipse(950, 790, 560, 210, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#66BB6A'; c.fillRect(0, 640, 1200, 160);
    tree(140, 640, 1.2); tree(1060, 650, 1); tree(900, 600, .7);
    const rnd = seededRnd(3); for (let i = 0; i < 18; i++) flower(40 + rnd() * 1120, 680 + rnd() * 100, ['#F48FB1', '#FFF59D', '#CE93D8', '#fff'][i % 4]);
    c.fillStyle = '#FFF'; for (const [x, y] of [[260, 300], [900, 330]]) { c.beginPath(); c.ellipse(x, y, 14, 9, .4, 0, Math.PI * 2); c.ellipse(x + 22, y, 14, 9, -.4, 0, Math.PI * 2); c.fill(); }
  } else if (id === 'castle') {
    sky('#CE93D8', '#F8BBD0'); const rnd = seededRnd(9); c.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { c.globalAlpha = .5 + rnd() * .5; c.beginPath(); starPath5(c, rnd() * 1200, rnd() * 360, 4 + rnd() * 7); c.fill(); } c.globalAlpha = 1;
    c.fillStyle = '#FFF9C4'; c.beginPath(); c.arc(1050, 130, 58, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#B39DDB'; for (const [x, w, h] of [[180, 120, 300], [340, 90, 380], [860, 90, 380], [1020, 120, 300], [540, 120, 440]]) { c.fillRect(x, 700 - h, w, h); for (let k = 0; k < w; k += 30) c.fillRect(x + k, 700 - h - 22, 18, 22); c.fillStyle = '#9575CD'; c.beginPath(); c.moveTo(x - 10, 700 - h - 20); c.lineTo(x + w / 2, 700 - h - 120); c.lineTo(x + w + 10, 700 - h - 20); c.closePath(); c.fill(); c.fillStyle = '#B39DDB'; }
    c.fillStyle = '#B39DDB'; c.fillRect(180, 520, 960, 180); c.fillStyle = '#7E57C2'; c.beginPath(); c.moveTo(540, 700); c.lineTo(540, 600); c.arc(600, 600, 60, Math.PI, 0); c.lineTo(660, 700); c.closePath(); c.fill();
    c.fillStyle = '#FFF59D'; for (const x of [230, 380, 600, 900, 1070]) { c.beginPath(); c.arc(x, 450, 16, Math.PI, 0); c.lineTo(x + 16, 480); c.lineTo(x - 16, 480); c.closePath(); c.fill(); }
    c.fillStyle = '#F06292'; for (const [x, y] of [[240, 300], [385, 220], [600, 160], [905, 220], [1080, 300]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40, y + 10); c.lineTo(x, y + 20); c.closePath(); c.fill(); }
    c.fillStyle = '#9575CD'; c.fillRect(0, 700, 1200, 100);
  } else if (id === 'beach') {
    sky('#4FC3F7', '#B3E5FC'); sun(160, 130); cloud(700, 110, .9); cloud(1000, 180, .7);
    c.fillStyle = '#29B6F6'; c.fillRect(0, 430, 1200, 200); c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 8; i++) { c.beginPath(); c.ellipse(120 + i * 150, 500 + (i % 2) * 50, 60, 8, 0, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#FFE0B2'; c.beginPath(); c.moveTo(0, 630); c.quadraticCurveTo(600, 570, 1200, 640); c.lineTo(1200, 800); c.lineTo(0, 800); c.closePath(); c.fill();
    c.strokeStyle = '#8D6E63'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(1040, 640); c.quadraticCurveTo(1080, 400, 1010, 250); c.stroke();
    c.fillStyle = '#66BB6A'; for (const a of [-.9, -.4, .1, .6, 1.1]) { c.beginPath(); c.ellipse(1010 + Math.cos(a) * 80, 250 + Math.sin(a) * 60 - 10, 90, 26, a, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#F06292'; c.beginPath(); c.arc(220, 470, 130, Math.PI, 0); c.closePath(); c.fill(); c.fillStyle = '#fff'; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(220, 340); c.lineTo(220 + k * 60, 470); c.lineTo(220 + k * 20, 470); c.closePath(); c.fill(); } c.strokeStyle = '#8D6E63'; c.lineWidth = 8; c.beginPath(); c.moveTo(220, 470); c.lineTo(220, 660); c.stroke();
    emojiAt(c, '🐚', 400, 740, 44); emojiAt(c, '⭐', 820, 720, 44); emojiAt(c, '🦀', 980, 760, 44);
  } else if (id === 'party') {
    sky('#F48FB1', '#FCE4EC'); const rnd = seededRnd(5);
    for (let i = 0; i < 60; i++) { c.fillStyle = ['#FFD54F', '#4FC3F7', '#81C784', '#fff', '#BA68C8'][i % 5]; c.save(); c.translate(rnd() * 1200, rnd() * 800); c.rotate(rnd() * 3); c.fillRect(-7, -4, 14, 8); c.restore(); }
    c.lineWidth = 6; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(0, 60); c.quadraticCurveTo(600, 200, 1200, 60); c.stroke();
    for (let i = 0; i < 12; i++) { const u = (i + .5) / 12, x = u * 1200, y = 60 + 140 * 4 * u * (1 - u) * .5 + 4 * u * (1 - u) * 70; c.fillStyle = ['#F44336', '#FFD54F', '#4FC3F7', '#81C784', '#BA68C8'][i % 5]; c.beginPath(); c.moveTo(x - 30, y); c.lineTo(x + 30, y); c.lineTo(x, y + 52); c.closePath(); c.fill(); }
    for (const [x, y, col] of [[120, 300, '#F44336'], [200, 220, '#FFD54F'], [1060, 280, '#4FC3F7'], [1130, 200, '#81C784'], [980, 360, '#BA68C8']]) { c.strokeStyle = '#90A4AE'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y + 70); c.quadraticCurveTo(x + 20, y + 200, x - 10, y + 330); c.stroke(); c.fillStyle = col; c.beginPath(); c.ellipse(x, y, 54, 66, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(x - 18, y - 24, 12, 20, -.4, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#CE93D8'; c.fillRect(0, 700, 1200, 100); c.fillStyle = '#BA68C8'; for (let x = 0; x < 1200; x += 120) c.fillRect(x + (x / 120 % 2) * 60, 700, 60, 100);
    emojiAt(c, '🎂', 160, 660, 110); emojiAt(c, '🎁', 1040, 660, 100);
  } else if (EXTRA_SCENES[id]) { EXTRA_SCENES[id](c, { sky, cloud, sun });
  } else {
    sky('#81D4FA', '#E1F5FE');
    const cols = ['#F44336', '#FF9800', '#FFEB3B', '#4CAF50', '#2196F3', '#3F51B5', '#9C27B0'];
    cols.forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 30; c.beginPath(); c.arc(600, 760, 560 - i * 30, Math.PI, 0); c.stroke(); });
    cloud(110, 560, 1.4); cloud(900, 560, 1.4); cloud(500, 170, .9); sun(1060, 110);
    c.fillStyle = '#C5E1A5'; c.fillRect(0, 700, 1200, 100); c.fillStyle = '#AED581'; c.beginPath(); c.ellipse(600, 720, 700, 60, 0, 0, Math.PI * 2); c.fill();
    emojiAt(c, '🦋', 260, 320, 60); emojiAt(c, '🐦', 860, 300, 56);
  }
  return sceneCache[id] = cv;
}
function drawFrame(c, id, t) {
  if (!id || id === 'none') return;
  if (id === 'ribbon') { c.strokeStyle = '#F48FB1'; c.lineWidth = 26; rrect(c, 13, 13, 1174, 774, 40); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.setLineDash([14, 12]); rrect(c, 13, 13, 1174, 774, 40); c.stroke(); c.setLineDash([]); for (const [x, y] of [[40, 40], [1160, 40], [40, 760], [1160, 760]]) emojiAt(c, '🎀', x, y, 70); return; }
  const e = id === 'hearts' ? '💗' : id === 'stars' ? '⭐' : '🌸', n = 16;
  for (let i = 0; i < n; i++) { const u = (i + .5) / n, s = 42 + (i % 2) * 6; emojiAt(c, e, u * 1200, 30, s); emojiAt(c, e, u * 1200, 770, s); if (i < 10) { emojiAt(c, e, 30, 70 + u * 660, s); emojiAt(c, e, 1170, 70 + u * 660, s); } }
}
function renderPhoto(c, t) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(sceneCanvas(P.scene), 0, 0); c.setTransform(SS, 0, 0, SS, 0, 0);
  c.save(); c.translate(PTX, PTY); c.scale(PS, PS); drawFigure(c, t, { wave: true }); c.restore();
  for (const s of P.stickers) emojiAt(c, s.e, s.x, s.y, 80);
  drawFrame(c, P.frame, t);
}
let albumImgs = {};
function albumImg(url) { if (!albumImgs[url]) { const im = new Image(); im.onload = () => redraw(); im.src = url; albumImgs[url] = im; } return albumImgs[url]; }
function albumThumb(entry) {
  const cv = document.createElement('canvas'); cv.width = 120; cv.height = 120; const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 120, 120);
  const im = albumImg(entry.url); const paint = () => { c.drawImage(im, 8, 22, 104, 70); };
  if (im.complete && im.naturalWidth) paint(); else im.addEventListener('load', paint);
  return cv;
}
defineRoom('photo', {
  tab: 'photo', tool: 'scene', sticker: PHOTO_STICKERS[0], view: 'live', shot: null, shotAt: 0, count: null, flash: 0, lastSaid: 0,
  tools: [{ id: 'scene', name: 'المكان' }, { id: 'frame', name: 'إطار' }, { id: 'sticker', icon: 'starsticker', name: 'ستكرات' }, { id: 'album', name: 'الألبوم' }],
  enter() { if (this.view === 'stage') stageStop(); this.view = 'live'; this.count = null; },
  leave() { if (this.view === 'stage') { this.view = 'live'; stageStop(); } },
  onTool() { if (this.view === 'stage') { this.view = 'live'; stageStop(); this.side(); } },
  toggleStage() { if (this.view === 'stage') { this.view = 'live'; stageStop(); } else { this.view = 'stage'; this.count = null; stageStart(); } this.side(); updateHint(); redraw(); },
  bottom() {
    const T = this.tool;
    if (T === 'scene') return SCENES.map(([id, e]) => ({ type: 'emoji', value: id, label: e, on: id === P.scene }));
    if (T === 'frame') return FRAMES.map(([id, e]) => ({ type: 'emoji', value: id, label: e, on: id === P.frame }));
    if (T === 'sticker') return PHOTO_STICKERS.map(e => ({ type: 'emoji', value: e, on: e === this.sticker }));
    if (T === 'album') return P.album.map((en, i) => ({ type: 'thumb', value: i, canvas: albumThumb(en), on: this.view === 'shot' && this.shot === en }));
    return [];
  },
  pick(it) {
    const T = this.tool;
    if (T === 'scene') { P.scene = it.value; pop(700); sparkleAt(600, 400, '✨', 6); this.view = 'live'; }
    else if (T === 'frame') { P.frame = it.value; pop(760); this.view = 'live'; }
    else if (T === 'sticker') { this.sticker = it.value; pop(820); this.view = 'live'; }
    else if (T === 'album') { this.shot = P.album[it.value]; this.view = 'shot'; this.shotAt = performance.now(); pop(900); }
    savePhotoState(); this.side();
  },
  buildSide() {
    const cam = sideBtn({ id: 'shoot', name: 'صوّر' }, () => this.shoot());
    cam.style.background = '#FFF3E0';
    sideBtn({ id: 'save', name: 'احفظ الصورة' }, () => this.save());
    sideBtn({ id: 'stage', name: 'مسرح' }, () => this.toggleStage());
    spacer();
    sideBtn({ id: 'who', name: 'شخصيتي' }, openWho);
    this.side();
  },
  side() { const b = sSideEl.querySelector('[data-tool="save"]'); if (b) b.style.display = this.view === 'shot' && this.shot ? '' : 'none'; },
  shoot() {
    if (this.count) return;
    if (this.view === 'stage') stageStop();
    LIFE.pose = true; this.view = 'live'; this.count = { t0: performance.now(), n: 3 }; pop(600); this.side(); updateHint(); redraw();
  },
  capture() {
    const cv = document.createElement('canvas'); cv.width = SW; cv.height = SH; const c = cv.getContext('2d'); renderPhoto(c, performance.now());
    const small = document.createElement('canvas'); small.width = 900; small.height = 600; small.getContext('2d').drawImage(cv, 0, 0, 900, 600);
    const entry = { url: small.toDataURL('image/jpeg', .82), t: Date.now() };
    P.album.unshift(entry); while (P.album.length > 8) P.album.pop(); savePhotoState();
    if (typeof worksAddPhoto === 'function') worksAddPhoto(entry.url, entry.t);
    this.shot = entry; this.view = 'shot'; this.shotAt = performance.now(); this.file = null;
    try { cv.toBlob(b => { if (b) this.file = new File([b], 'qamar-' + new Date().toISOString().slice(0, 10) + '.jpg', { type: 'image/jpeg' }); }, 'image/jpeg', .9); } catch {}
    albumImg(entry.url);
    snd.shutter(); sparkleAt(600, 400, '⭐', 18); sparkleAt(300, 300, '✨', 8); sparkleAt(900, 300, '✨', 8);
    const says = ['الله الله! أشطر بنت في الدنيا!', 'ممتاز! شاطرة شاطرة يا قمر!', 'ما شاء الله عليك! أحلى أميرة في الدنيا!'];
    setTimeout(() => say(says[this.lastSaid++ % says.length]), 500);
    if (!G.said.photoFirst) { G.said.photoFirst = 1; setTimeout(() => celebrate({ show: 'أحلى صورة!', say: 'مبروك قموري! إنتي أشطر بنت!' }), 900); }
    this.side(); if (this.tool === 'album') buildBottom();
    setTimeout(() => { LIFE.pose = false; lifeReact('happy'); }, 700);
  },
  async save() {
    if (!this.shot) return; pop(800);
    const f = this.file;
    if (f && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: 'صورة قمر' }); star('💾'); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    showPhotoView(this.shot.url);
  },
  draw(c, t) {
    if (this.view === 'stage') { drawStage(c, t); return; }
    renderPhoto(c, t);
    if (this.count) {
      const el = t - this.count.t0, n = 3 - Math.floor(el / 700);
      if (n < 1) { this.count = null; this.flash = t; this.capture(); }
      else {
        if (n !== this.count.n) { this.count.n = n; pop(600 + (3 - n) * 200); }
        const ph = (el % 700) / 700, sc = 1.3 - ph * .4;
        c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 0, 1200, 800);
        c.save(); c.translate(600, 400); c.scale(sc, sc); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 120, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#EC407A'; c.lineWidth = 12; c.stroke();
        c.fillStyle = '#EC407A'; c.font = 'bold 150px "Segoe UI", Tahoma, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(['٣', '٢', '١'][3 - n], 0, 8); c.restore();
      }
    }
    if (this.view === 'shot' && this.shot) {
      const im = albumImg(this.shot.url), age = t - this.shotAt, k = Math.min(1, age / 600), ease = 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2);   // back-out
      c.fillStyle = 'rgba(80,20,50,.35)'; c.fillRect(0, 0, 1200, 800);
      c.save(); c.translate(600, 400); c.rotate(-.05 + .02 * Math.sin(t / 900)); c.scale(ease, ease);
      c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 40; c.shadowOffsetY = 18; c.fillStyle = '#fff'; rrect(c, -330, -300, 660, 600, 18); c.fill(); c.shadowColor = 'transparent';
      c.fillStyle = '#EEE'; c.fillRect(-300, -270, 600, 400);
      if (im.complete && im.naturalWidth) c.drawImage(im, -300, -270, 600, 400);
      c.fillStyle = '#AD1457'; c.font = 'bold 54px "Segoe UI", Tahoma, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('قمر 🌙', 0, 215);
      emojiAt(c, '💖', -270, 215, 50); emojiAt(c, '⭐', 270, 215, 50);
      c.restore();
    }
    if (this.flash && t - this.flash < 500) { c.fillStyle = `rgba(255,255,255,${1 - (t - this.flash) / 500})`; c.fillRect(0, 0, 1200, 800); }
  },
  animating(t) { return this.view === 'stage' || !!this.count || (this.flash && t - this.flash < 500) || (this.view === 'shot' && t - this.shotAt < 700); },
  down(x, y) {
    if (this.view === 'stage') { stageMove(x, y); return; }
    if (this.count) return;
    if (this.view === 'shot') { this.view = 'live'; pop(500); this.side(); return; }
    if (this.tool !== 'sticker') { const gx = (x - PTX) / PS, gy = (y - PTY) / PS; if (Math.abs(gx - 600) < 250 && gy > 130 && gy < 1400) lifeReact('wave'); return; }
    if (this.tool === 'sticker') { const near = P.stickers.findIndex(s => Math.hypot(s.x - x, s.y - y) < 44); if (near >= 0) { P.stickers.splice(near, 1); pop(400); } else if (P.stickers.length < 14) { P.stickers.push({ e: this.sticker, x, y }); snd.gem(); sparkleAt(x, y, '✨', 4); } savePhotoState(); }
  },
  hint() { if (this.view === 'shot') return 'save'; if (!P.album.length) return 'shoot'; return null; },
});
// show a photo big, for saving by hand (long press on iPad, download elsewhere)
function showPhotoView(url) {
  const v = document.getElementById('photoView'); v.querySelector('img').src = url; const a = v.querySelector('a'); a.href = url; a.download = 'qamar.jpg'; v.hidden = false;
}
document.getElementById('photoClose').onclick = () => { document.getElementById('photoView').hidden = true; pop(600); };
document.getElementById('photoView').addEventListener('pointerdown', e => { if (e.target.id === 'photoView') e.target.hidden = true; });

