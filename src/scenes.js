
// ===================================================================
//  scenes.js — the rooms as real places: the manicure table under the hand, the salon behind
//  the chair, the vanity mirror with its bulbs, the dressing room with the wardrobe
//  (all drawn once into a cached canvas, 1200 × 800 page units)
// ===================================================================
function sceneCanvas2(draw) { const cv = document.createElement('canvas'); cv.width = SW; cv.height = SH; const c = cv.getContext('2d'); c.setTransform(SS, 0, 0, SS, 0, 0); c.lineJoin = 'round'; c.lineCap = 'round'; draw(c); return cv; }
function vgrad(c, y0, y1, stops) { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
function glow(c, x, y, r, col, a) { const [R, G, B] = hexToRgb(col); const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${R},${G},${B},${a})`); g.addColorStop(1, `rgba(${R},${G},${B},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
function softShadow(c, x, y, rx, ry, a = .16) { const g = c.createRadialGradient(x, y, 0, x, y, rx); g.addColorStop(0, `rgba(60,40,30,${a})`); g.addColorStop(1, 'rgba(60,40,30,0)'); c.save(); c.translate(x, y); c.scale(1, ry / rx); c.translate(-x, -y); c.fillStyle = g; c.beginPath(); c.arc(x, y, rx, 0, Math.PI * 2); c.fill(); c.restore(); }
function vignette(c, a = .16) { const g = c.createRadialGradient(600, 380, 260, 600, 400, 820); g.addColorStop(0, 'rgba(60,30,40,0)'); g.addColorStop(1, `rgba(60,30,40,${a})`); c.fillStyle = g; c.fillRect(0, 0, 1200, 800); }
// floors seen in perspective, vanishing towards (vx, vy)
function floorPersp(c, y0, vx, vy, fill, line, n = 14, tiles = null) {
  c.fillStyle = fill; c.fillRect(0, y0, 1200, 800 - y0);
  const rows = []; for (let r = 0, y = y0; y < 820; r++) { rows.push(y); y += 22 + r * 14; }
  const colX = (k, y) => { const u = (y - vy) / (800 - vy); return vx + (k / n - .5) * 2600 * u; };
  if (tiles) {
    for (let r = 0; r < rows.length - 1; r++) for (let k = -2; k < n + 2; k++) {
      if ((r + k) % 2) continue;
      const ya = rows[r], yb = rows[r + 1];
      c.fillStyle = tiles; c.beginPath(); c.moveTo(colX(k, ya), ya); c.lineTo(colX(k + 1, ya), ya); c.lineTo(colX(k + 1, yb), yb); c.lineTo(colX(k, yb), yb); c.closePath(); c.fill();
    }
  } else {
    c.strokeStyle = line; c.lineWidth = 2;
    for (let k = -2; k <= n + 2; k++) { c.beginPath(); c.moveTo(colX(k, y0), y0); c.lineTo(colX(k, 800), 800); c.stroke(); }
    for (let r = 1; r < rows.length; r++) for (let k = -2; k < n + 2; k++) { if ((r + k) % 3) continue; const ya = rows[r]; c.beginPath(); c.moveTo(colX(k, ya), ya); c.lineTo(colX(k + 1, ya), ya); c.stroke(); }
  }
  c.fillStyle = vgrad(c, y0, y0 + 90, [[0, 'rgba(60,40,30,.16)'], [1, 'rgba(60,40,30,0)']]); c.fillRect(0, y0, 1200, 90);
}
function baseboard(c, y) { c.fillStyle = '#FFFFFF'; c.fillRect(0, y - 14, 1200, 14); c.fillStyle = 'rgba(60,40,30,.12)'; c.fillRect(0, y - 2, 1200, 3); }
function wallPattern(c, y0, y1, kind, col) {
  c.save(); c.beginPath(); c.rect(0, y0, 1200, y1 - y0); c.clip(); c.fillStyle = col; c.strokeStyle = col;
  if (kind === 'dots') for (let y = y0 + 20, r = 0; y < y1; y += 40, r++) for (let x = (r % 2) * 20 + 10; x < 1200; x += 40) { c.beginPath(); c.arc(x, y, 4.2, 0, Math.PI * 2); c.fill(); }
  else if (kind === 'stripes') for (let x = 0; x < 1200; x += 46) c.fillRect(x, y0, 16, y1 - y0);
  else if (kind === 'diamonds') for (let y = y0 + 26, r = 0; y < y1; y += 52, r++) for (let x = (r % 2) * 26 + 13; x < 1200; x += 52) { c.beginPath(); c.moveTo(x, y - 11); c.lineTo(x + 7, y); c.lineTo(x, y + 11); c.lineTo(x - 7, y); c.closePath(); c.fill(); }
  c.restore();
}
function polishBottle(c, x, y, w, h, col, cap) {
  softShadow(c, x + w / 2 + 6, y + h + 2, w * .7, 9, .22);
  const capH = h * .42, bodyY = y + capH * .78;
  c.fillStyle = cap; rrect(c, x + w * .27, y, w * .46, capH, 6); c.fill();
  c.fillStyle = 'rgba(255,255,255,.28)'; rrect(c, x + w * .31, y + 4, w * .08, capH - 10, 3); c.fill();
  const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, darken(col, .08)); g.addColorStop(.45, lighten(col, .12)); g.addColorStop(1, darken(col, .22));
  c.fillStyle = g; rrect(c, x, bodyY, w, h - (bodyY - y), w * .28); c.fill();
  c.strokeStyle = darken(col, .35); c.lineWidth = 2.2; rrect(c, x, bodyY, w, h - (bodyY - y), w * .28); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.55)'; rrect(c, x + w * .14, bodyY + 8, w * .13, (h - (bodyY - y)) * .62, 4); c.fill();
  c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(x + w * .72, bodyY + 12, 3.5, 0, Math.PI * 2); c.fill();
}
function pottedPlant(c, x, y, s) {
  softShadow(c, x, y + 4, 70 * s, 12 * s, .2);
  const leaf = (ang, len, wid, col) => { c.save(); c.translate(x, y - 80 * s); c.rotate(ang); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(wid * s, -len * s * .5, 0, -len * s); c.quadraticCurveTo(-wid * s, -len * s * .5, 0, 0); c.fill(); c.strokeStyle = 'rgba(30,90,40,.45)'; c.lineWidth = 2.5 * s; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, -len * s * .92); c.stroke(); c.restore(); };
  [[-1.1, 150, 44, '#4CAF50'], [-.55, 190, 50, '#66BB6A'], [0, 210, 52, '#43A047'], [.55, 185, 50, '#66BB6A'], [1.05, 150, 44, '#4CAF50'], [-.25, 140, 40, '#81C784'], [.3, 135, 40, '#81C784']].forEach(([a, l, w, col]) => leaf(a, l, w, col));
  const pg = c.createLinearGradient(x - 60 * s, 0, x + 60 * s, 0); pg.addColorStop(0, '#F8A488'); pg.addColorStop(.5, '#FFC4AE'); pg.addColorStop(1, '#E98A6E');
  c.fillStyle = pg; c.beginPath(); c.moveTo(x - 62 * s, y - 92 * s); c.lineTo(x + 62 * s, y - 92 * s); c.lineTo(x + 48 * s, y); c.lineTo(x - 48 * s, y); c.closePath(); c.fill();
  c.fillStyle = '#E07A5F'; rrect(c, x - 68 * s, y - 100 * s, 136 * s, 18 * s, 6 * s); c.fill();
}

// ---------- nails: a white marble manicure table, a soft towel under the hand ----------
function sceneNails(c) {
  c.fillStyle = vgrad(c, 0, 800, [[0, '#FFFDFB'], [1, '#F5EEEB']]); c.fillRect(0, 0, 1200, 800);
  const rnd = seededRnd(21);
  for (let i = 0; i < 9; i++) {   // marble veins
    let x = rnd() * 1200, y = rnd() * 800; c.strokeStyle = `rgba(${150 + rnd() * 40},${140 + rnd() * 30},${150 + rnd() * 30},${.16 + rnd() * .16})`; c.lineWidth = 1 + rnd() * 2.4;
    c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { const nx = x + 60 + rnd() * 160, ny = y + (rnd() - .4) * 120; c.quadraticCurveTo((x + nx) / 2 + (rnd() - .5) * 60, (y + ny) / 2 + (rnd() - .5) * 60, nx, ny); x = nx; y = ny; } c.stroke();
  }
  glow(c, 180, 60, 620, '#FFFFFF', .7);
  // the towel the hand rests on
  c.save(); c.translate(600, 680); c.rotate(-.035);
  c.shadowColor = 'rgba(120,60,80,.22)'; c.shadowBlur = 26; c.shadowOffsetY = 10;
  c.fillStyle = '#F8C8D8'; rrect(c, -440, -210, 880, 440, 46); c.fill(); c.shadowColor = 'transparent';
  c.save(); rrect(c, -440, -210, 880, 440, 46); c.clip();
  for (let y = -210; y < 240; y += 7) for (let x = -440 + (y % 14 ? 3 : 0); x < 440; x += 7) { c.fillStyle = (x * 7 + y * 3) % 5 ? 'rgba(255,255,255,.16)' : 'rgba(200,90,130,.1)'; c.fillRect(x, y, 3, 3); }
  c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(-440, -168, 880, 18); c.fillRect(-440, -140, 880, 6);
  c.restore(); c.restore();
  // cotton balls in a little pink dish
  softShadow(c, 98, 112, 86, 22, .2);
  c.fillStyle = '#F8BBD0'; c.beginPath(); c.ellipse(96, 100, 82, 66, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#EC8FB0'; c.lineWidth = 4; c.stroke();
  c.fillStyle = '#FCE4EC'; c.beginPath(); c.ellipse(96, 104, 62, 48, 0, 0, Math.PI * 2); c.fill();
  for (const [x, y, r] of [[74, 92, 24], [110, 86, 22], [96, 118, 24], [124, 112, 18]]) { const g = c.createRadialGradient(x - 6, y - 8, 2, x, y, r); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#ECE3E6'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
  // a nail file lying on the table
  c.save(); c.translate(250, 54); c.rotate(.08); softShadow(c, 120, 16, 130, 12, .2); c.fillStyle = '#F48FB1'; rrect(c, 0, 0, 240, 22, 11); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; for (let k = 10; k < 230; k += 8) { c.beginPath(); c.arc(k, 11, 1.6, 0, Math.PI * 2); c.fill(); } c.restore();
  // a row of polish bottles on the right
  [['#F06292', '#4E342E'], ['#BA68C8', '#D4A017'], ['#4FC3F7', '#4E342E'], ['#FFD54F', '#4E342E'], ['#E53935', '#D4A017']].forEach(([col, cap], i) => polishBottle(c, 812 + i * 74, 236 + (i % 2) * 22, 56, 124, col, cap));
  // a tube of hand cream lying bottom-left
  c.save(); c.translate(84, 712); c.rotate(-.5); softShadow(c, 0, 18, 110, 16, .2);
  c.fillStyle = '#FFFFFF'; rrect(c, -100, -24, 170, 48, 16); c.fill(); c.strokeStyle = '#E5A3BC'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#F06292'; rrect(c, 70, -16, 34, 32, 6); c.fill(); c.fillStyle = '#F8BBD0'; rrect(c, -60, -14, 80, 28, 10); c.fill();
  c.fillStyle = '#F06292'; c.beginPath(); c.moveTo(-20, 6); c.bezierCurveTo(-34, -4, -26, -16, -20, -8); c.bezierCurveTo(-14, -16, -6, -4, -20, 6); c.fill(); c.restore();
  vignette(c, .1);
}
// nail art: the same table, much closer (soft and out of focus)
function sceneNailArt(c) {
  const base = sceneBg('nails');
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(base, 120 * SS, 90 * SS, 640 * SS, 427 * SS, 0, 0, SW, SH); c.setTransform(SS, 0, 0, SS, 0, 0);
  c.fillStyle = 'rgba(255,250,252,.32)'; c.fillRect(0, 0, 1200, 800); vignette(c, .08);
}

// ---------- hair: the salon behind her, the pink salon chair she sits in ----------
function sceneHair(c) {
  c.fillStyle = vgrad(c, 0, 640, [[0, '#F6F0FD'], [1, '#E7DCF7']]); c.fillRect(0, 0, 1200, 640);
  wallPattern(c, 0, 470, 'diamonds', 'rgba(255,255,255,.6)');
  c.fillStyle = '#FBF8FE'; c.fillRect(0, 470, 1200, 166); c.strokeStyle = 'rgba(140,110,190,.22)'; c.lineWidth = 3; for (let x = 30; x < 1200; x += 120) { c.strokeRect(x, 494, 96, 116); }
  c.fillStyle = '#E3D6F5'; c.fillRect(0, 466, 1200, 8);
  baseboard(c, 640); floorPersp(c, 640, 600, 300, '#FFFFFF', null, 14, '#D9CBF2');
  glow(c, 600, 360, 520, '#FFFFFF', .75);
  // a round clock
  softShadow(c, 112, 116, 70, 10, .12);
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(106, 96, 58, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#B39DDB'; c.lineWidth = 9; c.stroke();
  c.fillStyle = '#9575CD'; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; c.beginPath(); c.arc(106 + Math.cos(a) * 42, 96 + Math.sin(a) * 42, k % 3 ? 2.5 : 4.5, 0, Math.PI * 2); c.fill(); }
  c.strokeStyle = '#5E35B1'; c.lineWidth = 6; c.beginPath(); c.moveTo(106, 96); c.lineTo(106, 64); c.moveTo(106, 96); c.lineTo(130, 106); c.stroke(); c.fillStyle = '#F06292'; c.beginPath(); c.arc(106, 96, 6, 0, Math.PI * 2); c.fill();
  // shelf with shampoo bottles
  softShadow(c, 196, 318, 150, 10, .15);
  [[70, 206, 46, 96, '#F48FB1'], [128, 188, 50, 114, '#81D4FA'], [190, 224, 44, 78, '#FFF176'], [244, 198, 48, 104, '#CE93D8']].forEach(([x, y, w, h, col]) => {
    c.fillStyle = col; rrect(c, x, y, w, h, 12); c.fill(); c.strokeStyle = darken(col, .3); c.lineWidth = 3; c.stroke();
    c.fillStyle = '#FFFFFF'; rrect(c, x + 8, y + h * .35, w - 16, h * .32, 6); c.fill();
    c.fillStyle = darken(col, .35); c.fillRect(x + w / 2 - 6, y - 16, 12, 18); c.fillRect(x + w / 2 - 6, y - 20, 22, 8);
    c.fillStyle = 'rgba(255,255,255,.5)'; rrect(c, x + 6, y + 8, 7, h - 20, 3); c.fill();
  });
  c.fillStyle = '#FFFFFF'; rrect(c, 50, 300, 290, 14, 5); c.fill(); c.strokeStyle = '#C5B3EA'; c.lineWidth = 3; c.stroke();
  pottedPlant(c, 150, 700, 1.05);
  // window with curtains
  softShadow(c, 1024, 400, 150, 14, .12);
  c.fillStyle = vgrad(c, 96, 380, [[0, '#9ED8FA'], [1, '#E1F4FE']]); c.fillRect(912, 96, 224, 284);
  c.fillStyle = '#FFFFFF'; for (const [x, y, s] of [[960, 160, 1], [1070, 220, .8]]) { c.beginPath(); c.arc(x, y, 20 * s, 0, Math.PI * 2); c.arc(x + 24 * s, y - 8 * s, 24 * s, 0, Math.PI * 2); c.arc(x + 50 * s, y, 18 * s, 0, Math.PI * 2); c.fill(); }
  c.strokeStyle = '#FFFFFF'; c.lineWidth = 14; c.strokeRect(912, 96, 224, 284); c.lineWidth = 8; c.beginPath(); c.moveTo(1024, 96); c.lineTo(1024, 380); c.moveTo(912, 238); c.lineTo(1136, 238); c.stroke();
  c.fillStyle = '#F8BBD0'; for (const s of [-1, 1]) { const x0 = s < 0 ? 890 : 1158; c.beginPath(); c.moveTo(x0, 80); c.quadraticCurveTo(x0 - s * 70, 220, x0 - s * 20, 400); c.lineTo(x0 + s * 26, 400); c.lineTo(x0 + s * 26, 80); c.closePath(); c.fill(); c.fillStyle = '#F48FB1'; c.fillRect(x0 - s * 30 - 8, 250, 34, 12); c.fillStyle = '#F8BBD0'; }
  c.fillStyle = '#CE93D8'; rrect(c, 870, 70, 310, 16, 8); c.fill();
  // trolley with a hairdryer, brushes and sprays
  softShadow(c, 1022, 770, 120, 14, .2);
  c.strokeStyle = '#9575CD'; c.lineWidth = 8; c.beginPath(); c.moveTo(944, 480); c.lineTo(944, 750); c.moveTo(1100, 480); c.lineTo(1100, 750); c.stroke();
  for (const y of [480, 600]) { c.fillStyle = '#B39DDB'; rrect(c, 928, y, 188, 16, 6); c.fill(); }
  c.fillStyle = '#7E57C2'; c.beginPath(); c.arc(950, 760, 12, 0, Math.PI * 2); c.arc(1094, 760, 12, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#4FC3F7'; c.beginPath(); c.ellipse(978, 440, 34, 30, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#29B6F6'; rrect(c, 996, 422, 48, 26, 8); c.fill(); c.fillStyle = '#0288D1'; rrect(c, 966, 456, 22, 30, 7); c.fill(); c.fillStyle = '#E1F5FE'; c.beginPath(); c.arc(978, 440, 13, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#81C784'; rrect(c, 1060, 420, 30, 60, 8); c.fill(); c.fillStyle = '#388E3C'; c.fillRect(1068, 402, 14, 20); c.fillRect(1068, 400, 30, 8);
  c.fillStyle = '#CE93D8'; rrect(c, 950, 574, 90, 18, 6); c.fill(); c.strokeStyle = '#8E24AA'; c.lineWidth = 3; for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(958 + k * 10, 592); c.lineTo(958 + k * 10, 600); c.stroke(); }
  c.fillStyle = '#F48FB1'; rrect(c, 1052, 560, 46, 40, 8); c.fill();
  // the salon chair she sits in (pink, buttoned)
  softShadow(c, 600, 800, 330, 26, .18);
  const cg = c.createLinearGradient(330, 0, 870, 0); cg.addColorStop(0, '#E2457C'); cg.addColorStop(.5, '#F27BA3'); cg.addColorStop(1, '#D63A70');
  c.fillStyle = cg; c.beginPath(); c.moveTo(330, 820); c.lineTo(330, 640); c.quadraticCurveTo(330, 548, 430, 548); c.lineTo(770, 548); c.quadraticCurveTo(870, 548, 870, 640); c.lineTo(870, 820); c.closePath(); c.fill();
  c.strokeStyle = '#B0245C'; c.lineWidth = 5; c.stroke();
  c.fillStyle = '#B0245C'; for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { const x = 380 + k * 88 + (r % 2) * 44, y = 590 + r * 70; if (x > 850) continue; c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill(); }
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 6; c.beginPath(); c.moveTo(372, 600); c.quadraticCurveTo(380, 562, 430, 562); c.stroke();
  vignette(c, .1);
}

// ---------- makeup: her room seen through the vanity mirror (the mirror frame comes on top) ----------
function sceneMakeup(c) {
  c.fillStyle = vgrad(c, 0, 800, [[0, '#FFF3F8'], [1, '#FCDDE9']]); c.fillRect(0, 0, 1200, 800);
  wallPattern(c, 0, 800, 'dots', 'rgba(255,255,255,.85)');
  glow(c, 600, 380, 560, '#FFFFFF', .8);
  // left: a shelf with perfumes, a little heart frame
  softShadow(c, 160, 470, 120, 10, .14);
  [[86, 372, '#F8BBD0', '#E6B422'], [140, 352, '#CE93D8', '#E6B422'], [192, 384, '#FFE0B2', '#F06292']].forEach(([x, y, col, cap]) => {
    const h = 452 - y; c.fillStyle = col; rrect(c, x - 22, y, 44, h, 14); c.fill(); c.strokeStyle = darken(col, .3); c.lineWidth = 3; c.stroke();
    c.fillStyle = cap; rrect(c, x - 9, y - 22, 18, 24, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; rrect(c, x - 14, y + 8, 8, h - 20, 3); c.fill();
  });
  c.fillStyle = '#FFFFFF'; rrect(c, 50, 452, 200, 14, 5); c.fill(); c.strokeStyle = '#EFB3C8'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#FFFFFF'; rrect(c, 96, 150, 120, 120, 12); c.fill(); c.strokeStyle = '#E6B422'; c.lineWidth = 7; c.stroke();
  c.fillStyle = '#F06292'; c.beginPath(); c.moveTo(156, 244); c.bezierCurveTo(100, 206, 118, 168, 156, 192); c.bezierCurveTo(194, 168, 212, 206, 156, 244); c.fill();
  // right: a framed lipstick kiss and a wall lamp
  c.fillStyle = '#FFFFFF'; rrect(c, 990, 170, 150, 150, 10); c.fill(); c.strokeStyle = '#E6B422'; c.lineWidth = 7; c.stroke();
  c.fillStyle = '#E53935'; c.beginPath(); c.moveTo(1022, 246); c.quadraticCurveTo(1044, 216, 1064, 236); c.quadraticCurveTo(1084, 216, 1108, 246); c.quadraticCurveTo(1066, 292, 1022, 246); c.fill();
  glow(c, 1066, 500, 140, '#FFF59D', .55);
  c.fillStyle = '#E6B422'; rrect(c, 1056, 520, 20, 70, 6); c.fill();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(1024, 520); c.lineTo(1108, 520); c.lineTo(1090, 456); c.lineTo(1042, 456); c.closePath(); c.fill(); c.strokeStyle = '#F8BBD0'; c.lineWidth = 4; c.stroke();
  vignette(c, .08);
}
// the vanity mirror frame with its light bulbs, drawn over everything (cached)
let mirrorFrameCv = null;
function drawMirrorFrame(c) {
  if (!mirrorFrameCv) mirrorFrameCv = sceneCanvas2(m => {
    const T = 34;
    const fp = new Path2D(); fp.rect(0, 0, 1200, 800); rrectPath(fp, T, T, 1200 - 2 * T, 800 - 2 * T, 40);
    m.shadowColor = 'rgba(120,40,70,.28)'; m.shadowBlur = 18; m.fillStyle = vgrad(m, 0, 800, [[0, '#FFFFFF'], [1, '#FBEAF1']]); m.fill(fp, 'evenodd'); m.shadowColor = 'transparent';
    m.strokeStyle = '#E6B422'; m.lineWidth = 5; rrect(m, T, T, 1200 - 2 * T, 800 - 2 * T, 40); m.stroke();
    m.strokeStyle = 'rgba(255,255,255,.9)'; m.lineWidth = 3; rrect(m, T + 6, T + 6, 1200 - 2 * T - 12, 800 - 2 * T - 12, 36); m.stroke();
    const bulbs = []; for (let k = 0; k < 11; k++) bulbs.push([110 + k * 98, 17]); for (let k = 0; k < 7; k++) { bulbs.push([17, 110 + k * 98]); bulbs.push([1183, 110 + k * 98]); }
    for (const [x, y] of bulbs) { glow(m, x, y, 46, '#FFF59D', .5); const g = m.createRadialGradient(x - 3, y - 3, 1, x, y, 13); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#FFE98A'); m.fillStyle = g; m.beginPath(); m.arc(x, y, 12.5, 0, Math.PI * 2); m.fill(); m.strokeStyle = '#E6B422'; m.lineWidth = 2.5; m.stroke(); }
    m.strokeStyle = 'rgba(255,255,255,.55)'; m.lineWidth = 10; m.beginPath(); m.moveTo(90, 220); m.lineTo(220, 90); m.moveTo(110, 300); m.lineTo(300, 110); m.stroke();
  });
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(mirrorFrameCv, 0, 0); c.setTransform(SS, 0, 0, SS, 0, 0);
}

// ---------- clothes: the dressing room — wardrobe, long mirror, a round rug ----------
function sceneClothes(c) {
  c.fillStyle = vgrad(c, 0, 560, [[0, '#F2F8FF'], [1, '#DCEBFC']]); c.fillRect(0, 0, 1200, 560);
  wallPattern(c, 0, 400, 'stripes', 'rgba(255,255,255,.7)');
  c.fillStyle = '#FFFFFF'; c.fillRect(0, 400, 1200, 160); c.strokeStyle = 'rgba(90,130,180,.2)'; c.lineWidth = 3; for (let x = 24; x < 1200; x += 132) c.strokeRect(x, 420, 108, 118);
  c.fillStyle = '#D0E2F7'; c.fillRect(0, 396, 1200, 8);
  baseboard(c, 560); floorPersp(c, 560, 600, 250, '#E9C9A2', 'rgba(150,100,60,.28)', 12);
  glow(c, 600, 300, 520, '#FFFFFF', .7);
  // the round pink rug she stands on, and her shadow
  c.fillStyle = '#F8BBD0'; c.beginPath(); c.ellipse(600, 712, 300, 64, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#F48FB1'; c.lineWidth = 8; c.setLineDash([4, 18]); c.beginPath(); c.ellipse(600, 712, 286, 56, 0, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
  c.fillStyle = '#FCE4EC'; c.beginPath(); c.ellipse(600, 712, 190, 38, 0, 0, Math.PI * 2); c.fill();
  softShadow(c, 600, 722, 150, 20, .26);
  // the wardrobe (open) with dresses
  softShadow(c, 230, 610, 220, 18, .2);
  c.fillStyle = '#F7FAFF'; c.strokeStyle = '#A9C3E2'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(40, 70); c.lineTo(4, 90); c.lineTo(4, 580); c.lineTo(40, 604); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(420, 70); c.lineTo(456, 90); c.lineTo(456, 580); c.lineTo(420, 604); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#FFFFFF'; rrect(c, 40, 70, 380, 534, 10); c.fill(); c.stroke();
  c.fillStyle = vgrad(c, 96, 560, [[0, '#CFE1F5'], [1, '#E3EEFA']]); c.fillRect(62, 96, 336, 452);
  c.fillStyle = '#F7FAFF'; rrect(c, 28, 54, 404, 26, 8); c.fill(); c.stroke();
  c.strokeStyle = '#90A4AE'; c.lineWidth = 8; c.beginPath(); c.moveTo(70, 130); c.lineTo(390, 130); c.stroke();
  const hang = (x, col, kind, len) => {
    c.strokeStyle = '#90A4AE'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, 150); c.lineTo(x, 142); c.arc(x + 7, 138, 7, Math.PI, Math.PI * 2.1); c.moveTo(x - 26, 166); c.lineTo(x, 150); c.lineTo(x + 26, 166); c.stroke();
    c.fillStyle = col; c.strokeStyle = darken(col, .28); c.lineWidth = 3; c.beginPath();
    if (kind === 'dress') { c.moveTo(x - 20, 162); c.lineTo(x + 20, 162); c.lineTo(x + 26, 196); c.lineTo(x + 46, 160 + len); c.quadraticCurveTo(x, 172 + len, x - 46, 160 + len); c.lineTo(x - 26, 196); }
    else { c.moveTo(x - 22, 162); c.lineTo(x - 46, 184); c.lineTo(x - 34, 202); c.lineTo(x - 24, 194); c.lineTo(x - 24, 160 + len); c.lineTo(x + 24, 160 + len); c.lineTo(x + 24, 194); c.lineTo(x + 34, 202); c.lineTo(x + 46, 184); c.lineTo(x + 22, 162); c.quadraticCurveTo(x, 174, x - 22, 162); }
    c.closePath(); c.fill(); c.stroke();
    if (kind === 'dress') { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 26, 198); c.lineTo(x + 26, 198); c.stroke(); }
  };
  hang(108, '#F48FB1', 'dress', 190); hang(176, '#FFD54F', 'dress', 170); hang(240, '#64B5F6', 'shirt', 110); hang(304, '#BA68C8', 'dress', 200); hang(362, '#80CBC4', 'shirt', 100);
  c.fillStyle = '#A9C3E2'; c.fillRect(62, 470, 336, 10);
  for (const [x, col] of [[100, '#E53935'], [190, '#FFFFFF'], [290, '#F06292']]) { c.fillStyle = col; c.strokeStyle = darken(col === '#FFFFFF' ? '#B0BEC5' : col, .2); c.lineWidth = 3; for (const d of [0, 46]) { c.beginPath(); c.ellipse(x + d, 520, 22, 14, 0, 0, Math.PI * 2); c.fill(); c.stroke(); } }
  c.fillStyle = '#E6B422'; c.beginPath(); c.arc(410, 340, 7, 0, Math.PI * 2); c.arc(50, 340, 7, 0, Math.PI * 2); c.fill();
  // a sun hat on top
  c.fillStyle = '#FFE0B2'; c.strokeStyle = '#D7A86E'; c.lineWidth = 3; c.beginPath(); c.ellipse(230, 50, 70, 13, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.beginPath(); c.moveTo(186, 48); c.quadraticCurveTo(186, 6, 230, 6); c.quadraticCurveTo(274, 6, 274, 48); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#F06292'; c.fillRect(186, 34, 88, 12);
  // the long mirror on a stand
  softShadow(c, 952, 650, 110, 14, .2);
  c.strokeStyle = '#D4B26A'; c.lineWidth = 10; c.beginPath(); c.moveTo(910, 560); c.lineTo(880, 650); c.moveTo(994, 560); c.lineTo(1024, 650); c.stroke();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(952, 330, 96, 250, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#D4B26A'; c.lineWidth = 10; c.stroke();
  const mg = c.createLinearGradient(870, 90, 1040, 570); mg.addColorStop(0, '#F7FBFF'); mg.addColorStop(1, '#C3DAF2'); c.fillStyle = mg; c.beginPath(); c.ellipse(952, 330, 78, 230, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 9; c.beginPath(); c.moveTo(904, 220); c.lineTo(960, 150); c.moveTo(908, 300); c.lineTo(990, 196); c.moveTo(930, 480); c.lineTo(990, 404); c.stroke();
  // a plant in the corner
  pottedPlant(c, 1120, 640, .8);
  vignette(c, .1);
}

// ---------- the cache: one canvas per room ----------
const SCENE_CV = {};
function sceneBg(id) {
  const make = { nails: sceneNails, nailart: sceneNailArt, hair: sceneHair, makeup: sceneMakeup, clothes: sceneClothes }[id];
  if (!make) return null;
  return SCENE_CV[id] || (SCENE_CV[id] = sceneCanvas2(make));
}
