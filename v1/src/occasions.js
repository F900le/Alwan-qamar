
// ===================================================================
//  occasions.js — Ramadan and Eid: an Eid dress and a Ramadan lantern in the wardrobe, two new
//  photo backdrops, and the house dressed up for the season (by the Hijri calendar, or by hand)
// ===================================================================
// ---------- the Eid dress (a long kaftan with gold trim) ----------
WARDROBE.dress.items.push({ id: 'eid', name: 'العيد', col: '#26A69A', box: [340, 700, 520, 660], draw(c, g, hit, opt = {}) {
  for (const s of [-1, 1]) sleeveStroke(c, s, g, 'long', 66, armUp(opt, s));
  const p = new Path2D(); p.moveTo(462, 738); p.quadraticCurveTo(600, 792, 738, 738); p.lineTo(752, 745); p.quadraticCurveTo(752, 1000, 806, 1338); p.quadraticCurveTo(600, 1368, 394, 1338); p.quadraticCurveTo(448, 1000, 448, 745); p.closePath();
  part(c, p, g, [394, 730, 412, 640], hit);
  const gold = '#E6B422', goldD = '#B8860B';
  c.save(); c.clip(p);
  c.fillStyle = gold; c.fillRect(566, 820, 68, 560);
  c.fillStyle = goldD; for (let y = 860; y < 1340; y += 46) { c.beginPath(); c.moveTo(600, y - 14); c.lineTo(614, y); c.lineTo(600, y + 14); c.lineTo(586, y); c.closePath(); c.fill(); }
  c.fillStyle = gold; c.fillRect(380, 1292, 440, 50); c.fillStyle = goldD; for (let x = 400; x < 820; x += 34) { c.beginPath(); c.arc(x, 1317, 7, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = gold; c.fillRect(440, 950, 320, 30); c.fillStyle = '#FFF59D'; c.beginPath(); c.arc(600, 965, 13, 0, Math.PI * 2); c.fill();
  c.restore();
  c.strokeStyle = gold; c.lineWidth = 12; c.lineJoin = 'round'; c.beginPath(); c.moveTo(538, 752); c.lineTo(600, 838); c.lineTo(662, 752); c.stroke();
  c.fillStyle = '#FFF59D'; for (const [x, y] of [[556, 778], [600, 826], [644, 778]]) { c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill(); }
} });
// ---------- the Ramadan lantern, carried in her hand ----------
WARDROBE.bag.items.push({ id: 'lantern', name: 'فانوس', col: '#E6B422', box: [286, 1030, 160, 240], draw(c, g, hit) {
  const cx = 362, top = 1080, o = outlineOf(g.col);
  const gl = c.createRadialGradient(cx, 1166, 10, cx, 1166, 150); gl.addColorStop(0, 'rgba(255,224,130,.55)'); gl.addColorStop(1, 'rgba(255,224,130,0)'); c.fillStyle = gl; c.beginPath(); c.arc(cx, 1166, 150, 0, Math.PI * 2); c.fill();
  c.strokeStyle = o; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(372, 1040); c.quadraticCurveTo(350, 1060, cx, top - 6); c.stroke();
  c.beginPath(); c.arc(cx, top - 14, 10, 0, Math.PI * 2); c.stroke();
  const d = new Path2D(); d.moveTo(cx - 36, 1116); d.quadraticCurveTo(cx - 32, top + 4, cx, top - 4); d.quadraticCurveTo(cx + 32, top + 4, cx + 36, 1116); d.closePath(); part(c, d, g, [cx - 36, top, 72, 40], hit, { plain: true });
  const b = new Path2D(); b.moveTo(cx - 42, 1116); b.lineTo(cx + 42, 1116); b.lineTo(cx + 52, 1158); b.lineTo(cx + 42, 1214); b.lineTo(cx - 42, 1214); b.lineTo(cx - 52, 1158); b.closePath(); part(c, b, g, [cx - 52, 1116, 104, 100], hit, { plain: true });
  const panes = [['#EF5350', cx - 40, cx - 14], ['#FFF59D', cx - 12, cx + 12], ['#66BB6A', cx + 14, cx + 40]];
  for (const [col, x0, x1] of panes) { const pg = c.createLinearGradient(0, 1122, 0, 1208); pg.addColorStop(0, '#FFFDE7'); pg.addColorStop(1, col); c.fillStyle = pg; c.beginPath(); c.moveTo(x0, 1124); c.lineTo(x1, 1124); c.lineTo(x1 + (x1 > cx ? 6 : 0), 1158); c.lineTo(x1, 1206); c.lineTo(x0, 1206); c.lineTo(x0 - (x0 < cx ? 6 : 0), 1158); c.closePath(); c.fill(); }
  c.strokeStyle = o; c.lineWidth = 4; c.stroke(b);
  const ft = new Path2D(); ft.moveTo(cx - 42, 1214); ft.lineTo(cx + 42, 1214); ft.lineTo(cx + 30, 1238); ft.lineTo(cx - 30, 1238); ft.closePath(); part(c, ft, g, [cx - 42, 1214, 84, 24], hit, { plain: true });
  c.fillStyle = '#FFF8E1'; c.beginPath(); c.arc(cx, 1166, 9, 0, Math.PI * 2); c.fill();
} });
function armUp(opt, s) { return (opt.wave && s === 1) || !!opt.armsUp; }

// ---------- two new photo backdrops ----------
SCENES.push(['ramadan', '🌙'], ['eid', '🎆']);
const EXTRA_SCENES = {
  ramadan(c, h) {
    h.sky('#0D1452', '#3949AB');
    const rnd = seededRnd(11); c.fillStyle = '#FFF9C4'; for (let i = 0; i < 60; i++) { c.globalAlpha = .4 + rnd() * .6; c.beginPath(); c.arc(rnd() * 1200, rnd() * 460, 1.5 + rnd() * 2.5, 0, Math.PI * 2); c.fill(); } c.globalAlpha = 1;
    c.fillStyle = '#FFE082'; c.beginPath(); c.arc(1010, 150, 82, 0, Math.PI * 2); c.fill(); c.fillStyle = '#16206A'; c.beginPath(); c.arc(1050, 124, 74, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#1A1F5C';
    c.beginPath(); c.moveTo(140, 700); c.lineTo(140, 520); c.quadraticCurveTo(240, 380, 340, 520); c.lineTo(340, 700); c.fill();
    c.fillRect(420, 300, 46, 400); c.beginPath(); c.moveTo(410, 300); c.lineTo(443, 230); c.lineTo(476, 300); c.fill();
    c.beginPath(); c.moveTo(820, 700); c.lineTo(820, 540); c.quadraticCurveTo(900, 440, 980, 540); c.lineTo(980, 700); c.fill();
    c.fillStyle = '#FFE082'; for (const [x, y] of [[240, 380], [443, 222], [900, 446]]) { c.beginPath(); c.arc(x, y - 8, 9, 0, Math.PI * 2); c.fill(); }
    c.strokeStyle = '#FFE082'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 60); c.quadraticCurveTo(600, 200, 1200, 60); c.stroke();
    for (let i = 0; i < 9; i++) { const u = (i + .5) / 9, x = u * 1200, y = 60 + 140 * 4 * u * (1 - u) * .5 + 4 * u * (1 - u) * 70; const col = ['#EF5350', '#FFD54F', '#66BB6A', '#4FC3F7', '#BA68C8'][i % 5];
      const g = c.createRadialGradient(x, y + 44, 4, x, y + 44, 70); g.addColorStop(0, 'rgba(255,224,130,.6)'); g.addColorStop(1, 'rgba(255,224,130,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y + 44, 70, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#E6B422'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 16); c.stroke();
      c.fillStyle = '#E6B422'; c.beginPath(); c.moveTo(x - 18, y + 30); c.quadraticCurveTo(x, y + 8, x + 18, y + 30); c.fill();
      c.fillStyle = col; c.beginPath(); c.moveTo(x - 20, y + 30); c.lineTo(x + 20, y + 30); c.lineTo(x + 26, y + 48); c.lineTo(x + 20, y + 70); c.lineTo(x - 20, y + 70); c.lineTo(x - 26, y + 48); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,253,231,.7)'; c.fillRect(x - 6, y + 36, 12, 28); c.fillStyle = '#E6B422'; c.fillRect(x - 20, y + 70, 40, 8); }
    c.fillStyle = '#121850'; c.fillRect(0, 700, 1200, 100);
  },
  eid(c, h) {
    h.sky('#FFD1DC', '#FFF3E0');
    const burst = (x, y, col, r) => { c.strokeStyle = col; c.lineWidth = 5; c.lineCap = 'round'; for (let k = 0; k < 14; k++) { const a = k * Math.PI / 7; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .3, y + Math.sin(a) * r * .3); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(x + Math.cos(a) * r * 1.12, y + Math.sin(a) * r * 1.12, 5, 0, Math.PI * 2); c.fill(); } };
    burst(1030, 150, '#FFB300', 90); burst(850, 310, '#7E57C2', 60); burst(250, 360, '#F06292', 70); burst(1120, 330, '#26A69A', 45);
    c.strokeStyle = '#8D6E63'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 40); c.quadraticCurveTo(600, 150, 1200, 40); c.stroke();
    for (let i = 0; i < 16; i++) { const u = (i + .5) / 16, x = u * 1200, y = 40 + 4 * u * (1 - u) * 110 * .5 + 4 * u * (1 - u) * 28; c.fillStyle = ['#F06292', '#FFD54F', '#4FC3F7', '#81C784', '#BA68C8'][i % 5]; c.beginPath(); c.moveTo(x - 26, y); c.lineTo(x + 26, y); c.lineTo(x, y + 46); c.closePath(); c.fill(); }
    c.fillStyle = '#FFFFFF'; rrect(c, 60, 124, 360, 96, 48); c.fill(); c.strokeStyle = '#E6B422'; c.lineWidth = 8; c.stroke();
    c.fillStyle = '#C2185B'; c.font = 'bold 64px "Segoe UI", Tahoma, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl'; c.fillText('عيد مبارك', 240, 174);
    for (const [x, y, col] of [[90, 470, '#F44336'], [170, 420, '#FFD54F'], [1100, 470, '#4FC3F7'], [1030, 420, '#BA68C8']]) { c.strokeStyle = '#90A4AE'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y + 70); c.quadraticCurveTo(x + 20, y + 200, x - 10, y + 330); c.stroke(); c.fillStyle = col; c.beginPath(); c.ellipse(x, y, 50, 62, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(x - 16, y - 22, 12, 18, -.4, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#F8BBD0'; c.fillRect(0, 700, 1200, 100); c.fillStyle = '#F48FB1'; for (let x = 0; x < 1200; x += 120) c.fillRect(x + (x / 120 % 2) * 60, 700, 60, 100);
    h.flowerRow && h.flowerRow();
  },
};

// ---------- the season: Ramadan (month 9), Eid al-Fitr (10/1-3), Eid al-Adha (12/10-13) ----------
const DECO = loadJSON('qamar-deco', null) || { mode: 'auto' };
function hijriToday() {
  try {
    const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric', day: 'numeric' });
    if (f.resolvedOptions().calendar !== 'islamic-umalqura') return null;
    const parts = f.formatToParts(new Date()), num = k => parseInt((parts.find(p => p.type === k) || {}).value, 10);
    return { m: num('month'), d: num('day') };
  } catch { return null; }
}
function occasionNow() {
  if (DECO.mode === 'ramadan' || DECO.mode === 'eid') return DECO.mode;
  if (DECO.mode === 'off') return null;
  const h = hijriToday(); if (!h) return null;
  if (h.m === 9) return 'ramadan';
  if ((h.m === 10 && h.d <= 3) || (h.m === 12 && h.d >= 10 && h.d <= 13)) return 'eid';
  return null;
}
function decoSvg(kind) {
  if (kind === 'ramadan') {
    let s = '<path d="M40 222 Q500 330 960 222" fill="none" stroke="#B8860B" stroke-width="4"/>';
    for (let i = 0; i < 9; i++) {
      const u = (i + .5) / 9, x = 40 + u * 920, y = 222 + 4 * u * (1 - u) * 108 * .52 + 2, col = ['#EF5350', '#FFD54F', '#66BB6A', '#4FC3F7', '#BA68C8'][i % 5];
      s += `<circle cx="${x}" cy="${y + 36}" r="34" fill="#FFE082" opacity=".35"/><path d="M${x} ${y}v12" stroke="#B8860B" stroke-width="3"/><path d="M${x - 13} ${y + 22}Q${x} ${y + 6} ${x + 13} ${y + 22}Z" fill="#E6B422"/><path d="M${x - 15} ${y + 22}H${x + 15}L${x + 19} ${y + 36}L${x + 15} ${y + 52}H${x - 15}L${x - 19} ${y + 36}Z" fill="${col}" stroke="#B8860B" stroke-width="2"/><rect x="${x - 5}" y="${y + 27}" width="10" height="20" fill="#FFFDE7" opacity=".75"/>`;
    }
    return s;
  }
  if (kind === 'eid') {
    let s = '<path d="M40 222 Q500 312 960 222" fill="none" stroke="#8D6E63" stroke-width="3"/>';
    for (let i = 0; i < 16; i++) { const u = (i + .5) / 16, x = 40 + u * 920, y = 222 + 4 * u * (1 - u) * 90 * .52; s += `<path d="M${x - 20} ${y}H${x + 20}L${x} ${y + 34}Z" fill="${['#F06292', '#FFD54F', '#4FC3F7', '#81C784', '#BA68C8'][i % 5]}"/>`; }
    for (const [x, col] of [[30, '#F44336'], [70, '#FFD54F'], [930, '#4FC3F7'], [972, '#BA68C8']]) s += `<path d="M${x} 640 Q${x + 12} 600 ${x - 4} 560" fill="none" stroke="#90A4AE" stroke-width="2"/><ellipse cx="${x - 4}" cy="530" rx="24" ry="30" fill="${col}"/><ellipse cx="${x - 12}" cy="518" rx="6" ry="9" fill="#fff" opacity=".5"/>`;
    s += '<g transform="translate(500 -2)"><rect x="-120" y="-4" width="240" height="44" rx="22" fill="#fff" stroke="#E6B422" stroke-width="5"/><text x="0" y="27" text-anchor="middle" font-family="Segoe UI, Tahoma, sans-serif" font-weight="800" font-size="30" fill="#C2185B" direction="rtl">عيد مبارك</text></g>';
    return s;
  }
  return '';
}
function applyDeco() {
  const house = homeEl.querySelector('.house'); let el = house.querySelector('.deco');
  const kind = occasionNow();
  if (!kind) { if (el) el.remove(); return; }
  if (!el) { el = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); el.setAttribute('class', 'deco'); el.setAttribute('viewBox', '0 0 1000 720'); el.setAttribute('preserveAspectRatio', 'none'); house.appendChild(el); }
  el.innerHTML = decoSvg(kind);
}
const decoSeg = document.getElementById('decoSeg');
function markDecoSeg() { decoSeg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === DECO.mode)); }
decoSeg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { DECO.mode = b.dataset.v; saveSoon('qamar-deco', () => DECO, 100); markDecoSeg(); applyDeco(); pop(800); }));
markDecoSeg(); applyDeco();
