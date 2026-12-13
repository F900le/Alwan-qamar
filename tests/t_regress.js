// regression: every room still works, labels resolve, no page errors
const { chromium } = require('playwright-core');
const CHROME = (process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome');
const ARGS = ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--disable-background-networking', '--disable-component-update', '--no-first-run'];
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ARGS });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_CONNECTION_REFUSED/.test(m.text())) errs.push('console: ' + m.text()); });
  await p.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await p.waitForFunction(() => window.__ready);
  const r = {};
  // spy on spoken labels
  await p.evaluate(() => { window.__said = []; const o = window.sayClip; window.sayClip = (t, pri) => { __said.push(t); return o(t, pri); }; });
  // coloring: fill every region with its nearest palette colour → the party
  await p.evaluate(() => openRoom('color'));
  r.color = await p.evaluate(async () => {
    await showPage(0); let fired = 0; const orig = window.celebrate; window.celebrate = c => { fired++; };
    const near = t => COLORS.reduce((a, c) => { const [r, g, bb] = hexRgb(c); const d = (r - t[0]) ** 2 + (g - t[1]) ** 2 + (bb - t[2]) ** 2; return d < a[1] ? [c, d] : a; }, ['', 1e9])[0];
    for (const rg of regions.filter(rg => !rg.optional)) { const g = rg.cells[Math.floor(rg.cells.length / 2)]; fillAt((g % GW) * GS, ((g / GW) | 0) * GS, near(rg.target)); }
    checkMatch(false); window.celebrate = orig; return fired;
  });
  // labels: tap a few buttons through real pointer events
  const tapSel = async sel => { const bb = await p.locator(sel).first().boundingBox(); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.waitForTimeout(120); };
  await tapSel('#tools .tool[data-tool="fill"]'); await p.waitForTimeout(1700); await tapSel('#colors .sw[data-c="#1E63D6"]');
  // nails
  await p.evaluate(() => openRoom('nails'));
  r.nails = await p.evaluate(() => {
    let party = 0; const orig = window.celebrate; window.celebrate = () => party++;
    const N = ROOMS.nails;
    setSTool('sponge'); S.dirt.forEach(d => { for (let k = 0; k < 14; k++) N.use(d.x, d.y, false); });
    setSTool('clipper'); FINGERS.forEach((f, i) => N.use(f.tx + f.dx * nailExt(f, S.nails[i]) * .5, f.ty + f.dy * nailExt(f, S.nails[i]) * .5, true));
    setSTool('file'); FINGERS.forEach(f => { for (let k = 0; k < 14; k++) N.use(f.nx, f.ny, false); });
    setSTool('cream'); for (let k = 0; k < 40; k++) N.use(PALM.x + (k % 8) * 25 - 100, PALM.y + Math.floor(k / 8) * 25 - 50, true);
    setSTool('polish'); FINGERS.forEach(f => N.use(f.nx, f.ny, true));
    window.celebrate = orig;
    return { clean: S.dirt.every(d => d.o === 0), clipped: S.nails.every(n => n.ext <= .3), filed: S.nails.every(n => n.filed >= 1), cream: S.creamUsed, colored: S.nails.every(n => n.color), party: S.said.party || 0 };
  });
  await p.waitForTimeout(800);
  // nail art
  r.art = await p.evaluate(() => { showRoom('nailart', 0); const A = ROOMS.nailart; A.down(ZX, ZY); setSTool('dots'); A.down(ZX, ZY); return { room: roomId, pats: S.nails[0].art.pats.slice() }; });
  // hair
  await p.evaluate(() => openRoom('hair'));
  r.hair = await p.evaluate(() => {
    const Hr = ROOMS.hair; setSTool('wash'); for (let k = 0; k < 50; k++) Hr.use(650, 235, false);
    setSTool('dryer'); dryerOn = true; for (let k = 0; k < 40; k++) Hr.use(650, 235, false); dryerOn = false;
    setSTool('comb'); for (let k = 0; k < 40; k++) Hr.use(650, 235, false);
    setSTool('style'); Hr.pick({ value: 'pigtails' }); setSTool('acc'); Hr.use(650, 235, true);
    return { clean: G.hair.clean, wet: G.hair.wet, frizz: G.hair.frizz, styled: G.hair.styled, acc: G.hair.acc.length, all: G.said.hairAll || 0 };
  });
  // makeup
  await p.evaluate(() => openRoom('makeup'));
  r.makeup = await p.evaluate(() => {
    const M = ROOMS.makeup, pt = (gx, gy) => [MTX + gx * MZ, MTY + gy * MZ];
    setSTool('wash'); G.face.dirt.forEach(d => { const [x, y] = pt(d.x, d.y); for (let k = 0; k < 14; k++) M.use(x, y, false); });
    setSTool('shadow'); M.use(...pt(EYE_L[0], EYE_L[1]), true); M.use(...pt(EYE_R[0], EYE_R[1]), true);
    setSTool('lips'); M.use(...pt(MOUTH[0], MOUTH[1]), true);
    setSTool('blush'); M.use(...pt(CHEEK_L[0], CHEEK_L[1]), true); M.use(...pt(CHEEK_R[0], CHEEK_R[1]), true);
    return { shadow: !!(G.face.shadow.l && G.face.shadow.r), lips: G.face.lips, all: G.said.makeupAll || 0 };
  });
  // clothes + photo
  await p.evaluate(() => openRoom('clothes'));
  r.clothes = await p.evaluate(() => { const C = ROOMS.clothes; setSTool('dress'); C.pick({ value: 'princess' }); setSTool('shoes'); C.pick({ value: 'boots' }); return { dress: G.outfit.dress && G.outfit.dress.id, shoes: G.outfit.shoes && G.outfit.shoes.id }; });
  await p.evaluate(() => openRoom('photo'));
  const before = await p.evaluate(() => P.album.length);
  await p.evaluate(() => ROOMS.photo.shoot()); await p.waitForTimeout(3200);
  r.photo = await p.evaluate(b0 => ({ grew: P.album.length > b0 || P.album.length === 8, view: ROOMS.photo.view }), before);
  // tool labels in a salon room through real taps
  await p.evaluate(() => openRoom('nails')); await p.waitForTimeout(300);
  await tapSel('#sTools .btn[data-tool="file"]'); await p.waitForTimeout(1700); await tapSel('#sTools .btn[data-tool="polish"]'); await p.waitForTimeout(400); await tapSel('#sPolish .psw');
  // parents corner: behind the grown-ups gate; then mute, and the TV button (no second gate)
  await p.evaluate(() => goHome()); await p.waitForTimeout(300);
  await p.evaluate(() => document.getElementById('parentsBtn').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  r.gate = await p.evaluate(() => gate.classList.contains('show') && document.getElementById('parents').hidden);
  await p.evaluate(() => { for (const d of gateCode) gateKey(d); }); await p.waitForTimeout(200);
  await p.click('#muteP'); r.muted = await p.evaluate(() => MUTED); await p.click('#muteP');
  await p.evaluate(() => { document.getElementById('tv').style.display = ''; }); await p.click('#tv'); r.tv = await p.evaluate(() => document.getElementById('airplay').classList.contains('show') || tvBusy);
  r.said = await p.evaluate(() => __said);
  console.log(JSON.stringify(r, null, 0), errs);
  await b.close();
})();
