
// ===================================================================
//  world.js — the home world («C»: one sun, one ground, soft depth). Everything here is drawn as SVG
//  strings, without filters, so it stays light on the iPad. Kept inside one object (WORLD) so none of
//  its small helper names can clash with the rest of the game. Coordinates: the world is a fixed
//  canvas (1180×820 landscape, 820×1180 portrait, plus phone-shaped 660×1340 and 1476×720) that house.js scales to the screen; the house keeps
//  its own 1000×720 units, so the six rooms stay exactly where they always were.
// ===================================================================
var WORLD = (function () {
  var N = function (v) { return Math.round(v * 10) / 10; };
  function RNG(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var gi = 0, D = [], GC = {};
  function begin() { D = []; GC = {}; }
  function svg(vb, body, cls, extra) { return '<svg class="' + cls + '" viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg"' + (extra || '') + ' aria-hidden="true"><defs>' + D.join('') + '</defs>' + body + '</svg>'; }
  function at(o) { var s = ''; for (var k in o) if (o[k] != null) s += ' ' + k + '="' + o[k] + '"'; return s; }
  function stops(a) { return a.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : '') + '/>'; }).join(''); }
  function gid() { return 'wg' + (++gi); }
  function LG(x1, y1, x2, y2, s) { var id = gid(); D.push('<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse"' + at({ x1: N(x1), y1: N(y1), x2: N(x2), y2: N(y2) }) + '>' + stops(s) + '</linearGradient>'); return 'url(#' + id + ')'; }
  function RG(cx, cy, r, s, sy) { var id = gid(); var tf = sy && sy != 1 ? ' gradientTransform="translate(' + N(cx) + ' ' + N(cy) + ') scale(1 ' + sy + ') translate(' + N(-cx) + ' ' + N(-cy) + ')"' : ''; D.push('<radialGradient id="' + id + '" gradientUnits="userSpaceOnUse"' + at({ cx: N(cx), cy: N(cy), r: N(r) }) + tf + '>' + stops(s) + '</radialGradient>'); return 'url(#' + id + ')'; }
  function LB(a, b, c) { var k = a + b + c; if (GC[k]) return GC[k]; var id = gid(); D.push('<linearGradient id="' + id + '" x1=".85" y1="0" x2=".15" y2="1">' + stops([[0, a], [.55, b], [1, c]]) + '</linearGradient>'); return GC[k] = 'url(#' + id + ')'; }
  function P(d, f, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (x || '') + '/>'; }
  function E(cx, cy, rx, ry, f, x) { return '<ellipse cx="' + N(cx) + '" cy="' + N(cy) + '" rx="' + N(rx) + '" ry="' + N(ry) + '" fill="' + (f || 'none') + '"' + (x || '') + '/>'; }
  function Ci(cx, cy, r, f, x) { return '<circle cx="' + N(cx) + '" cy="' + N(cy) + '" r="' + N(r) + '" fill="' + (f || 'none') + '"' + (x || '') + '/>'; }
  function Rc(x, y, w, h, r, f, ex) { return '<rect x="' + N(x) + '" y="' + N(y) + '" width="' + N(w) + '" height="' + N(h) + '"' + (r ? ' rx="' + N(r) + '"' : '') + ' fill="' + (f || 'none') + '"' + (ex || '') + '/>'; }
  function G(cls, s, x) { return '<g' + (cls ? ' class="' + cls + '"' : '') + (x || '') + '>' + s + '</g>'; }
  function St(c, w, o) { return ' stroke="' + c + '" stroke-width="' + N(w) + '" stroke-linecap="round" stroke-linejoin="round"' + (o != null ? ' stroke-opacity="' + o + '"' : ''); }
  function Op(o) { return ' opacity="' + o + '"'; }
  function Tf(x, y, s, r, sx) { return ' transform="translate(' + N(x) + ' ' + N(y) + ')' + (r ? ' rotate(' + r + ')' : '') + (sx != null ? ' scale(' + sx + ' ' + s + ')' : (s != null && s != 1 ? ' scale(' + s + ')' : '')) + '"'; }
  function hx(c) { c = c.replace('#', ''); return [parseInt(c.substr(0, 2), 16), parseInt(c.substr(2, 2), 16), parseInt(c.substr(4, 2), 16)]; }
  function rgb(a) { return '#' + a.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function mix(a, b, t) { a = hx(a); b = hx(b); return rgb([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); }
  function dk(c, t) { return mix(c, '#3A1E14', t); }
  function lt(c, t) { return mix(c, '#FFFFFF', t); }
  function sm(p, c, t) { t = t == null ? 1 : t; var n = p.length, d = 'M' + N(p[0][0]) + ' ' + N(p[0][1]); var m = c ? n : n - 1; for (var i = 0; i < m; i++) { var p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n]; if (!c) { if (i == 0) p0 = p1; if (i == n - 2) p3 = p2; } d += 'C' + N(p1[0] + (p2[0] - p0[0]) / 6 * t) + ' ' + N(p1[1] + (p2[1] - p0[1]) / 6 * t) + ' ' + N(p2[0] - (p3[0] - p1[0]) / 6 * t) + ' ' + N(p2[1] - (p3[1] - p1[1]) / 6 * t) + ' ' + N(p2[0]) + ' ' + N(p2[1]); } return d + (c ? 'Z' : ''); }
  function poly(p) { return 'M' + p.map(function (q) { return N(q[0]) + ' ' + N(q[1]); }).join('L') + 'Z'; }
  function el(cx, cy, rx, ry, n) { n = n || 18; var p = []; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return p; }
  function xf(p, dx, dy, s, rot) { var c = Math.cos((rot || 0) * Math.PI / 180), si = Math.sin((rot || 0) * Math.PI / 180); s = s == null ? 1 : s; return p.map(function (q) { var x = q[0] * s, y = q[1] * s; return [x * c - y * si + dx, x * si + y * c + dy]; }); }
  function rr(x, y, w, h, r) { var k = .29 * r; return [[x + r, y], [x + w / 2, y], [x + w - r, y], [x + w - k, y + k], [x + w, y + r], [x + w, y + h / 2], [x + w, y + h - r], [x + w - k, y + h - k], [x + w - r, y + h], [x + w / 2, y + h], [x + r, y + h], [x + k, y + h - k], [x, y + h - r], [x, y + h / 2], [x, y + r], [x + k, y + k]]; }
  function star4(cx, cy, r, k) { k = k || .26; var p = []; for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4 - Math.PI / 2, d = i % 2 ? r * k : r; p.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]); } return poly(p); }
  function star5(cx, cy, r) { var p = []; for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? r * .46 : r; p.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]); } return sm(p, 1, .25); }
  // one shape, the «C» way: soft light from the upper right, an outline in its own darker colour
  function paint(p, base, o) { o = o || {}; var d = o.poly ? poly(p) : sm(p, 1, o.t); return P(d, o.flat ? base : LB(lt(base, o.l == null ? .25 : o.l), base, dk(base, o.k == null ? .07 : o.k)), o.sw === 0 ? '' : St(o.ln || dk(base, .34), o.sw || 2.2)); }
  function ln(p, c, w, o) { return P(p.length > 2 ? sm(p, 0) : 'M' + N(p[0][0]) + ' ' + N(p[0][1]) + 'L' + N(p[1][0]) + ' ' + N(p[1][1]), 'none', St(c, w, o)); }
  function sparkle(x, y, r, c, o) { return P(star4(x, y, r), c || '#FFF6C9', o == null ? '' : Op(o)); }
  function glow(cx, cy, rx, ry, c, a) { a = a == null ? .55 : a; return E(cx, cy, rx, ry, RG(cx, cy, rx, [[0, c, a], [.6, c, a * .35], [1, c, 0]], ry / rx)); }
  function softShadow(cx, cy, rx, ry, a) { return E(cx, cy, rx, ry, RG(cx, cy, rx, [[0, '#3A1E14', a], [.6, '#3A1E14', a * .5], [1, '#3A1E14', 0]], ry / rx)); }
  var WOOD = '#EBC08E', ROOF = '#F48FB1';

  // ---------- pieces ----------
  function cloudArt(c, sh) { var b = [[0, 0, 34], [30, -16, 28], [58, 0, 24], [-30, 6, 24], [16, 8, 28], [-8, -20, 22]], g = ''; b.forEach(function (q) { g += Ci(q[0], q[1] + 5, q[2], sh); }); b.forEach(function (q) { g += Ci(q[0], q[1], q[2], c); }); return g; }
  function hills(x0, x1, y0, amp, n, seed, bottom) { var r = RNG(seed), p = []; for (var i = 0; i <= n; i++) p.push([x0 + i * (x1 - x0) / n, y0 + (r() - .5) * amp * 2]); return 'M' + N(x0) + ' ' + N(bottom) + sm(p, 0).replace(/^M/, 'L') + 'L' + N(x1) + ' ' + N(bottom) + 'Z'; }
  function tuft(x, y, s, c) { return P('M' + N(x - 7 * s) + ' ' + N(y) + 'Q' + N(x - 6 * s) + ' ' + N(y - 9 * s) + ' ' + N(x - 9 * s) + ' ' + N(y - 15 * s) + 'Q' + N(x - 2 * s) + ' ' + N(y - 9 * s) + ' ' + N(x) + ' ' + N(y - 4 * s) + 'Q' + N(x + 2 * s) + ' ' + N(y - 13 * s) + ' ' + N(x + 8 * s) + ' ' + N(y - 17 * s) + 'Q' + N(x + 6 * s) + ' ' + N(y - 8 * s) + ' ' + N(x + 7 * s) + ' ' + N(y) + 'Z', c); }
  function smallTree(x, y, s, c) { return G('', paint(rr(-6, -70, 12, 74, 6), '#B98A63', { sw: 1.5 }) + paint(el(0, -92, 34, 36, 16), c, { l: .3, k: .12, sw: 2 }) + E(10, -102, 14, 12, lt(c, .35), Op(.55)), Tf(x, y, s)); }
  function bigTree(x, y, s, base) {
    var g = softShadow(10, 4, 120, 16, .18), cl = [[-60, -430, 78], [20, -470, 86], [96, -420, 74], [-20, -360, 70], [70, -350, 66], [130, -380, 52]], ol = dk(base, .3);
    g += paint([[-28, 0], [-15, -60], [-11, -200], [-12, -300], [8, -300], [13, -200], [19, -60], [36, 0], [10, 6], [-10, 6]], '#B98A63', { sw: 2, l: .25, ln: '#946645' });
    g += paint([[0, -250], [50, -320], [70, -330], [66, -316], [14, -232]], '#B98A63', { sw: 2, ln: '#946645' }) + paint([[-8, -270], [-60, -330], [-72, -334], [-64, -320], [-14, -252]], '#B98A63', { sw: 2, ln: '#946645' });
    cl.forEach(function (c) { g += Ci(c[0], c[1], c[2] + 2.4, ol); }); cl.forEach(function (c) { g += Ci(c[0], c[1], c[2], base); });
    cl.forEach(function (c) { g += E(c[0] - c[2] * .28, c[1] + c[2] * .3, c[2] * .62, c[2] * .5, dk(base, .2), Op(.22)); });
    cl.forEach(function (c) { g += E(c[0] + c[2] * .3, c[1] - c[2] * .34, c[2] * .42, c[2] * .3, lt(base, .45), Op(.38)); });
    return G('tree', g, Tf(x, y, s));
  }
  function flowerHead(c, h, k) {
    var g = '';
    if (k === 1) g += paint([[-12, -h - 2], [-13, -h - 17], [-6, -h - 12], [0, -h - 20], [6, -h - 12], [13, -h - 17], [12, -h - 2], [0, -h + 6]], c, { sw: 1.6, l: .32 });
    else if (k === 0) { for (var j = 0; j < 6; j++) { var a = j * Math.PI / 3; g += paint(el(Math.cos(a) * 8.5, -h + Math.sin(a) * 8.5, 7, 7, 10), c, { sw: 1.4, l: .3 }); } g += paint(el(0, -h, 5.6, 5.6, 10), '#FFD24D', { sw: 1.2, ln: '#E0A82E' }); }
    else { for (var i = 0; i < 5; i++) g += paint(xf(el(0, -9.5, 7.2, 10, 12), 0, -h, 1, i * 72), c, { sw: 1.4, l: .3 }); g += paint(el(0, -h, 5.6, 5.6, 10), '#FFD24D', { sw: 1.2, ln: '#E0A82E' }); }
    return g;
  }
  // a flower with its foot at (0,0): stem, two leaves, a head (kind 0/1/2) in her colour
  function flower(c, h, k) { h = h || 46; return ln([[0, 0], [2, -h * .5], [0, -h + 4]], '#5FA875', 3.2) + paint(xf(el(0, 0, 9, 4.5, 10), 8, -h * .42, 1, -28), '#6DB985', { sw: 1.2 }) + paint(xf(el(0, 0, 8, 4, 10), -8, -h * .3, 1, 28), '#6DB985', { sw: 1.2 }) + flowerHead(c, h, k == null ? 2 : k); }
  function butterfly(c) { return paint(xf(el(0, 0, 13, 10, 12), -11, -6, 1, -25), c, { sw: 1.6 }) + paint(xf(el(0, 0, 13, 10, 12), 11, -6, 1, 25), c, { sw: 1.6 }) + paint(xf(el(0, 0, 9, 7, 10), -8, 8, 1, 20), lt(c, .25), { sw: 1.4 }) + paint(xf(el(0, 0, 9, 7, 10), 8, 8, 1, -20), lt(c, .25), { sw: 1.4 }) + Rc(-2.2, -12, 4.4, 24, 2.2, '#5D4037') + ln([[0, -12], [-5, -20]], '#5D4037', 1.5) + ln([[0, -12], [5, -20]], '#5D4037', 1.5); }
  function balloon(x, y, s, c, sx, sy) { return G('', ln([[0, 46], [-4, 80], [sx * .5, (sy + 80) * .5], [sx, sy]], '#A1887F', 1.8, .9) + paint(el(0, 0, 32, 38, 20), c, { l: .4, k: .12, sw: 2 }) + paint([[-5, 38], [5, 38], [6, 46], [-6, 46]], dk(c, .1), { sw: 1.4, poly: 1 }) + E(11, -15, 7, 11, '#fff', Op(.55) + ' transform="rotate(-25 11 -15)"'), Tf(x, y, s)); }
  // the porch with its door: the old «يلا نتجهز» button, now the way into the house. Units: world px,
  // relative to the house's left wall top corner.
  function porchArt(lamp) {
    var g = paint(rr(-92, 158, 98, 142, 4), '#FFF3E2', { sw: 1.6, ln: '#E5CFAF', l: .2, k: .1 });
    g += '<g class="w-glow">' + glow(-46, 250, 90, 110, '#FFE38A', .6) + '</g>';
    g += P('M-76 300L-76 228A30 30 0 0 1 -16 228L-16 300Z', LG(-16, 200, -76, 300, [[0, '#F59BBE'], [1, '#E36A98']]), St('#C2457A', 2.2));
    g += Rc(-68, 252, 44, 18, 5, 'none', St('#C2457A', 1.6, .5)) + Rc(-68, 276, 44, 18, 5, 'none', St('#C2457A', 1.6, .5));
    g += Ci(-46, 228, 13, '#FFF6EA', St('#C2457A', 2)) + P('M-50 221L-50 235L-39 228Z', '#EC6A9A');
    g += Ci(-23, 268, 3.6, '#FFD24D', St('#D59A1E', 1.2));
    g += P('M-108 166L-46 126L16 166Z', LG(16, 126, -108, 166, [[0, '#FBB3CC'], [1, '#E9799F']]), St('#FFF6EA', 7));
    g += ln([[-86, 176], [-86, 186]], '#8D6E63', 2) + paint(rr(-92, 186, 13, 19, 5), '#FFF3CC', { sw: 1.4, ln: '#B98A63' }) + '<g class="w-lamp">' + glow(-86, 196, 60, 60, '#FFE38A', .75) + '</g>';
    g += paint(rr(-82, 170, 72, 22, 10), '#FFF8EE', { sw: 1.4, ln: '#DCC2A0' });
    g += paint(rr(-102, 296, 112, 11, 5), '#E9DAC6', { sw: 1.4 });
    return g;
  }
  function easelArt() {
    var g = '', W = '#C99566';
    g += softShadow(0, 76, 40, 7, .2) + ln([[-30, 70], [-10, -46]], dk(W, .1), 6) + ln([[30, 70], [10, -46]], dk(W, .1), 6) + ln([[0, -50], [0, 76]], dk(W, .25), 5) + paint(rr(-40, 18, 80, 8, 4), W, { sw: 1.4 });
    g += paint(rr(-46, -58, 92, 78, 8), '#E7B47C', { l: .35, sw: 2 }) + paint(rr(-37, -49, 74, 60, 4), '#FFF9EE', { sw: 1.2, ln: '#E3CBA8', flat: 1 });
    g += '<image class="w-thumb" x="-37" y="-49" width="74" height="60" preserveAspectRatio="xMidYMid slice" style="display:none"/>';
    g += '<g class="w-new">' + sparkle(44, -62, 10) + sparkle(-46, -40, 6) + '</g>';
    return g;
  }
  function bookArt() {
    var g = softShadow(0, 66, 56, 9, .2), S = '#C99566';
    g += Rc(-48, 36, 96, 30, 0, S, St(dk(S, .34), 1.6)) + E(0, 36, 48, 13, LG(0, 23, 0, 49, [[0, '#E6B98A'], [1, '#D4A273']]), St(dk(S, .34), 1.6)) + E(0, 36, 30, 8, 'none', St(dk(S, .25), 1.2, .6));
    var b = paint(rr(-40, -54, 80, 96, 9), '#F28DB2', { l: .3, sw: 2.2 }) + paint(rr(-40, -54, 14, 96, 7), dk('#F28DB2', .14), { sw: 0, flat: 1 }) + paint(rr(38, -50, 6, 88, 3), '#FFF6EA', { sw: 1.2 });
    b += paint(el(6, -8, 21, 21, 14), '#FFFFFF', { sw: 1.6, ln: '#E8B4C8' }) + P(star5(6, -9, 15), '#FFC93C', St('#E0A21E', 1.6)) + sparkle(26, -40, 6, '#fff', .9);
    g += G('', b, Tf(0, 2, .82));
    g += '<g class="w-new">' + P(star5(30, -50, 11), '#FFD54F', St('#E0A21E', 1.4)) + sparkle(44, -62, 8) + sparkle(14, -66, 5) + '</g>';
    return g;
  }
  function keyArt() { return Ci(0, 0, 22, '#FFF8EE', Op(.82) + St('#E8D9C6', 1.5)) + Ci(-6, -1, 6.5, 'none', St('#A1887F', 3)) + ln([[1, -1], [12, -1], [12, 5]], '#A1887F', 3) + ln([[7.5, -1], [7.5, 4]], '#A1887F', 3); }
  function sunArt() { return Ci(0, 0, 44, LG(38, -36, -32, 44, [[0, '#FFF1A8'], [1, '#FFD35C']])) + Ci(0, 0, 52, 'none', St('#FFF6D6', 4, .6)); }
  function bush(x, y, s) {
    var base = '#79C597', ol = dk(base, .3), cl = [[-34, -22, 26], [0, -36, 34], [34, -20, 26], [-10, -14, 22], [22, -10, 18]], g = '';
    cl.forEach(function (c) { g += Ci(c[0], c[1], c[2] + 2.6, ol); }); cl.forEach(function (c) { g += Ci(c[0], c[1], c[2], base); });
    g += E(8, -48, 16, 10, lt(base, .45), Op(.45));
    [[-30, -30, '#F48FB1'], [-6, -50, '#FFFFFF'], [18, -34, '#F48FB1'], [36, -24, '#FFF59D'], [-18, -18, '#FFFFFF']].forEach(function (q) { g += Ci(q[0], q[1], 5, q[2], St(dk(q[2], .3), 1.2)) + Ci(q[0], q[1], 2, '#FFB300'); });
    return G('', g, Tf(x, y, 1, 0, s));
  }

  // ---------- the house, in its 1000 × 720 units (rooms at ROOM_POS, 280 × 206) ----------
  function houseFrame(roomPos) {
    begin(); var g = '';
    g += softShadow(470, 708, 540, 34, .24);
    g += G('chimney', paint(rr(740, 58, 58, 118, 6), '#F2A3AE', { sw: 3.4 }) + paint(rr(728, 46, 82, 22, 9), '#FFF1E2', { sw: 3 }) + ln([[744, 92], [794, 92]], dk('#F2A3AE', .2), 2.4, .6) + ln([[744, 126], [794, 126]], dk('#F2A3AE', .2), 2.4, .6) + ln([[769, 92], [769, 126]], dk('#F2A3AE', .2), 2.4, .6));
    g += '<g class="smoke" fill="#FFFFFF"><circle cx="772" cy="38" r="10"/><circle cx="788" cy="22" r="13"/><circle cx="806" cy="6" r="15"/></g>';
    g += paint(rr(50, 188, 900, 464, 6), WOOD, { sw: 4.4, ln: dk(WOOD, .32), l: .3, k: .1 });
    for (var k in roomPos) { var p = roomPos[k]; g += Rc(p[0] - 4, p[1] - 4, 288, 214, 3, '#B7834F'); }
    g += Rc(52, 412, 896, 3, 0, '#FFF1DA', Op(.8)) + Rc(52, 634, 896, 3, 0, '#FFF1DA', Op(.8));
    g += paint(rr(34, 646, 932, 58, 14), '#E9DAC6', { sw: 3.4, l: .3, k: .1 }) + E(110, 676, 30, 9, dk('#E9DAC6', .1), Op(.6)) + E(330, 679, 40, 9, dk('#E9DAC6', .1), Op(.6)) + E(590, 675, 34, 9, dk('#E9DAC6', .1), Op(.6)) + E(820, 678, 38, 9, dk('#E9DAC6', .1), Op(.6));
    var roof = 'M14 206L486 26Q500 19 514 26L986 206Z', rf = '';
    rf += P('M14 216L486 36Q500 29 514 36L986 216', 'none', St(dk(ROOF, .35), 8, .35));
    rf += P(roof, LG(986, 14, 14, 206, [[0, lt(ROOF, .35)], [.5, ROOF], [1, dk(ROOF, .08)]]));
    var cid = gid(); D.push('<clipPath id="' + cid + '"><path d="' + roof + '"/></clipPath>');
    var sc = ''; for (var y = 52, r = 0; y < 214; y += 23, r++) { var d = ''; for (var x = (r % 2) * 16 - 16; x < 1010; x += 32) d += 'M' + x + ' ' + y + 'a16 16 0 0 0 32 0'; sc += P(d, 'none', St(dk(ROOF, .22), 3, .5)); }
    rf += G('', sc, ' clip-path="url(#' + cid + ')"');
    rf += P('M520 30L970 198', 'none', St('#FFFFFF', 6, .35));
    rf += P('M4 214L486 22Q500 14 514 22L996 214', 'none', St('#FFF6EA', 15));
    g += G('roof', rf);
    g += Ci(500, 128, 54, '#FFF6EA', St(dk('#FFF6EA', .25), 2.4)) + Ci(500, 128, 44, RG(488, 114, 54, [[0, '#5C6BC0'], [1, '#283593']]));
    g += '<g class="moon"><circle cx="492" cy="132" r="22" fill="#FFE07A"/><circle cx="503" cy="124" r="19.5" fill="#3343A7"/></g>';
    g += G('stars', sparkle(519, 147, 6, '#FFF3B0') + sparkle(479, 106, 4.5, '#FFF3B0') + sparkle(522, 110, 3.6, '#FFF3B0'));
    g += bush(46, 702, 1) + bush(954, 702, -1);
    return svg('0 0 1000 720', g, 'frame', ' preserveAspectRatio="none"');
  }
  // the light on the rooms: shade under the eaves and on the left wall, the sun from the right; at dusk
  // a warm lamp in each room. Three groups, faded by #home[data-time].
  function houseLight(roomPos) {
    begin(); var day = '', dusk = '', night = '';
    for (var k in roomPos) {
      var x = roomPos[k][0], y = roomPos[k][1], w = 280, h = 206;
      day += Rc(x, y, w, 62, 0, LG(0, y, 0, y + 62, [[0, '#3A1E14', .3], [1, '#3A1E14', 0]])) + Rc(x, y, 84, h, 0, LG(x, 0, x + 84, 0, [[0, '#3A1E14', .15], [1, '#3A1E14', 0]])) + Rc(x, y + h - 22, w, 22, 0, LG(0, y + h, 0, y + h - 22, [[0, '#3A1E14', .12], [1, '#3A1E14', 0]])) + Rc(x, y, w, h, 0, RG(x + w, y, w * .9, [[0, '#FFF6DC', .22], [1, '#FFF6DC', 0]]));
      var lamp = Rc(x, y, w, h, 0, RG(x + w * .5, y + h * .32, w * .62, [[0, '#FFE2A0', .55], [.55, '#FFD58A', .18], [1, '#FFD58A', 0]], .85));
      dusk += Rc(x, y, w, h, 0, '#272657', Op(.12)) + lamp;
      night += Rc(x, y, w, h, 0, '#1B1A45', Op(.14)) + lamp + lamp;
    }
    day += Rc(50, 206, 900, 52, 0, LG(0, 206, 0, 258, [[0, '#3A1E14', .26], [1, '#3A1E14', 0]]));
    var win = glow(500, 128, 120, 120, '#FFE7A6', .7);
    return svg('0 0 1000 720', G('t-day', day) + G('t-dusk', dusk + win) + G('t-night', night + win), 'light', ' preserveAspectRatio="none"');
  }

  // ---------- where everything stands (world px) ----------
  var LAY = {
    land: { w: 1180, h: 820, house: [494, 179, .643], girl: [290, 742, 370], lulu: [462, 792, .62], hello: [205, 76], sun: [1062, 96], clouds: [[300, 118, 1.15], [640, 72, .72], [1012, 236, .62]],
      porch: [526, 300], game: [112, 524, 1], works: [920, 716, .95], album: [1046, 746, 1], lawn: 560, grass: 640, horizon: 470,
      path: [[610, 794, 64, 18], [572, 744, 54, 15], [548, 703, 45, 13], [530, 668, 37, 11], [516, 640, 30, 9], [500, 617, 26, 7.5]], stone: [462, 794], tree: [96, 706, .9] },
    port: { w: 820, h: 1180, house: [150, 300, .62], girl: [250, 1090, 380], lulu: [440, 1150, .62], hello: [410, 210], sun: [700, 96], clouds: [[190, 118, .9], [500, 64, .6]],
      porch: [181, 417], game: [700, 860, 1], works: [560, 1004, .95], album: [700, 1084, 1], lawn: 690, grass: 760, horizon: 640,
      path: [[318, 1150, 62, 18], [292, 1060, 54, 15], [262, 975, 46, 13], [226, 895, 40, 11], [190, 828, 33, 9.5], [160, 772, 27, 8], [140, 735, 22, 6.5]], stone: [440, 1152], post: [700, 990] },
    // a phone standing up: the house fills the width, the lawn below is deep enough for a big girl
    tall: { w: 660, h: 1340, house: [78, 236, .565], girl: [190, 1222, 505], lulu: [430, 1272, .7], hello: [330, 150], sun: [565, 82], clouds: [[120, 100, .8], [400, 56, .55]],
      porch: [106, 342], game: [560, 820, 1], works: [430, 1010, .95], album: [575, 1140, 1], lawn: 590, grass: 655, horizon: 533,
      path: [[330, 1300, 60, 17], [296, 1214, 53, 15], [258, 1134, 46, 13], [214, 1060, 40, 11], [168, 992, 34, 9.5], [126, 930, 29, 8], [92, 876, 25, 7], [68, 830, 21, 6], [54, 790, 17, 5.5], [48, 756, 14, 5], [50, 728, 12, 4.5]], stone: [430, 1274], post: [560, 950] },
    // a phone lying down (and very wide windows): the house takes most of the height
    wide: { w: 1476, h: 720, house: [540, 120, .7], girl: [315, 704, 360], lulu: [452, 716, .56], hello: [240, 64], sun: [1390, 80], clouds: [[420, 90, .9], [800, 50, .6], [1180, 70, .55]],
      porch: [575, 252], game: [118, 420, .95], works: [1290, 540, .95], album: [1404, 644, 1], lawn: 540, grass: 622, horizon: 454,
      path: [[590, 712, 54, 15], [562, 676, 44, 12], [540, 648, 36, 10], [524, 626, 29, 8]], stone: [452, 718], tree: [92, 690, .78] }
  };
  function sky(o) {
    begin(); var L = LAY[o], W = L.w, X0 = -1600, X1 = W + 1600, Y0 = -1600, hz = L.horizon + 90;
    var g = '';
    g += G('t-day', Rc(X0, Y0, X1 - X0, hz - Y0 + 400, 0, LG(0, 0, 0, hz, [[0, '#A9D6F3'], [.6, '#DCEFF5'], [1, '#FFF1DC']])) + glow(L.sun[0], L.sun[1], 260, 260, '#FFF4C6', .95));
    var dz = Rc(X0, Y0, X1 - X0, hz - Y0 + 400, 0, LG(0, 0, 0, hz, [[0, '#6F78C4'], [.55, '#C99BC6'], [1, '#FFC9A0']])) + glow(W * .84, L.horizon, 300, 220, '#FFB36B', .75) + Ci(W * .84, L.horizon + 8, 48, '#FFB87A', Op(.95));
    g += G('t-dusk', dz);
    var nt = Rc(X0, Y0, X1 - X0, hz - Y0 + 400, 0, LG(0, 0, 0, hz, [[0, '#1E2357'], [.6, '#38397A'], [1, '#6B5C98']])) + glow(L.sun[0] - 20, L.sun[1] + 16, 150, 150, '#FFF1B8', .35) + Ci(L.sun[0] - 20, L.sun[1] + 16, 40, '#FFF0B0') + Ci(L.sun[0] - 2, L.sun[1] + 4, 36, '#262A5F');
    var r = RNG(90); for (var i = 0; i < 46; i++) nt += sparkle(-300 + r() * (W + 600), 20 + r() * (L.horizon - 160), 2 + r() * 4, '#FFF6D8', .4 + r() * .5);
    g += G('t-night', nt);
    return svg('0 0 ' + W + ' ' + L.h, g, 'w-sky', ' preserveAspectRatio="none" style="overflow:visible"');
  }
  function terrain(o) {
    begin(); var L = LAY[o], W = L.w, H = L.h, X0 = -1600, X1 = W + 1600, g = '';
    g += P(hills(X0, X1, L.horizon, 26, 40, 3, L.horizon + 200), LG(0, L.horizon - 40, 0, L.horizon + 90, [[0, '#D3ECDD'], [1, '#C2E3CF']]));
    var hz0 = L.horizon;
    if (L.tree) g += smallTree(120, hz0 + 50, .55, '#A5D8B7') + smallTree(160, hz0 + 58, .45, '#A5D8B7') + smallTree(W - 30, hz0 + 30, .5, '#A5D8B7');
    else g += smallTree(60, hz0 + 40, .5, '#A5D8B7') + smallTree(W - 50, hz0 + 30, .45, '#A5D8B7');
    g += P(hills(X0, X1, L.horizon + 50, 18, 34, 9, L.horizon + 260), LG(0, L.horizon + 20, 0, L.horizon + 130, [[0, '#BDE3C8'], [1, '#ACD9BA']]));
    g += P('M' + X0 + ' ' + (L.lawn + 6) + 'Q' + (W * .25) + ' ' + (L.lawn - 20) + ' ' + (W * .5) + ' ' + (L.lawn - 8) + 'T' + X1 + ' ' + (L.lawn - 10) + 'L' + X1 + ' ' + (H + 1600) + 'L' + X0 + ' ' + (H + 1600) + 'Z', LG(0, L.lawn - 15, 0, H, [[0, '#CFF0C6'], [.45, '#ADE0A7'], [1, '#93D296']]));
    var r = RNG(77); for (var i = 0; i < 60; i++) { var x = -60 + r() * (W + 120), y = L.grass - 40 + r() * (H - L.grass + 60); g += tuft(x, y, .7 + (y - L.grass) / 300, '#86C98F'); }
    L.path.forEach(function (q) { g += E(q[0] - 3, q[1] + 4, q[2], q[3], '#E2CBA7') + E(q[0], q[1], q[2], q[3], '#F6E8D1') + E(q[0] + q[2] * .2, q[1] - q[3] * .3, q[2] * .45, q[3] * .3, '#fff', Op(.35)); });
    g += softShadow(L.stone[0] - 4, L.stone[1] + 4, 58, 11, .2) + paint(el(L.stone[0], L.stone[1], 54, 16, 18), '#C7D9C5', { sw: 1.6, ln: '#9DB69A', l: .4 });
    if (L.tree) g += bigTree(L.tree[0], L.tree[1], L.tree[2], '#79C597');
    if (L.post) g += softShadow(L.post[0] - 6, L.post[1] + 4, 30, 8, .2) + paint(rr(L.post[0] - 8, L.post[1] - 60, 16, 64, 6), '#B98A63', { sw: 1.8, ln: '#946645' });
    return svg('0 0 ' + W + ' ' + H, g, 'w-terrain', ' preserveAspectRatio="none" style="overflow:visible"');
  }
  function obj(vb, body) { return svg(vb, body, 'w-art', ' style="overflow:visible"'); }
  return {
    LAY: LAY,
    houseFrame: houseFrame, houseLight: houseLight, sky: sky, terrain: terrain,
    porch: function () { begin(); return obj('-112 120 118 190', porchArt()); },
    balloons: function () { begin(); return obj('-80 -134 160 250', G('w-sway', balloon(-38, -40, 1, '#7EC8F2', 40, 150) + balloon(38, -34, 1, '#F7A8C4', -36, 144) + balloon(0, -80, 1.08, '#FFD861', 2, 170))); },
    easel: function () { begin(); return obj('-56 -70 112 152', easelArt()); },
    book: function () { begin(); return obj('-60 -72 120 146', bookArt()); },
    key: function () { begin(); return obj('-24 -24 48 48', keyArt()); },
    sun: function () { begin(); return obj('-60 -60 120 120', sunArt()); },
    cloud: function () { begin(); return obj('-66 -56 160 106', cloudArt('#FFFFFF', '#E7E4F4')); },
    crescent: function () { begin(); return obj('-20 -20 40 40', Ci(-2, 2, 15, '#FFD54F', St('#E0A21E', 1.6)) + Ci(6, -4, 13, '#FFFAF2')); },
    // garden pieces (in house units: a world pixel is ≈1.55 house units on the iPad)
    flower: function (c, h, k) { return G('', flower(c, h / 1.5, k), ' transform="scale(1.5)"'); },
    fly: function (c) { return G('', butterfly(c), ' transform="scale(1.05)"'); },
    stool: function () { return softShadow(-4, 50, 50, 8, .2) + paint(rr(-30, 12, 9, 38, 4), dk('#D9A36F', .15), { sw: 1.4 }) + paint(rr(21, 12, 9, 38, 4), dk('#D9A36F', .15), { sw: 1.4 }) + paint(rr(-40, 0, 80, 16, 6), '#D9A36F', { sw: 2 }); },
    gardenDefs: function () { var s = D.join(''); return s; },
    begin: begin,
    // small drawn effects for the home surprises (no emoji)
    fxHeart: function () { begin(); return obj('-20 -20 40 40', P('M0 14C-16 2 -20 -6 -14 -12C-9 -17 -3 -14 0 -9C3 -14 9 -17 14 -12C20 -6 16 2 0 14Z', '#F48FB1', St('#C2185B', 2))); },
    fxStar: function () { begin(); return obj('-20 -20 40 40', P(star4(0, 0, 18, .3), '#FFE07A', St('#E0A21E', 1.4))); },
    fxFly: function (c) { begin(); return obj('-26 -26 52 52', butterfly(c || '#B39DDB')); },
    flowerPop: function (c, k) { begin(); return obj('-26 -86 52 92', flower(c, 64, k)); }
  };
})();
