const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'), args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await p.waitForFunction(() => window.__ready);
  const at = async (x, y) => p.evaluate(([x, y]) => { const r = sCanvas.getBoundingClientRect(); return [r.left + x / 1200 * r.width, r.top + y / 800 * r.height]; }, [x, y]);
  const r = {};
  await p.evaluate(() => { openRoom('hair'); GUIDE.seen = { color: 9, nails: 9, hair: 9, makeup: 9, clothes: 9, photo: 9 }; G.hair.len = { l: .25, r: .25 }; G.hair.bangs = .5; G.hair.frizz = 0; redraw(); });
  await p.waitForTimeout(500); await p.screenshot({ path: 'shots/P_short.png' });
  // oil: rub on the left side
  await p.evaluate(() => setSTool('oil'));
  let [x, y] = await at(470, 420); await p.mouse.move(x, y); await p.mouse.down();
  for (let k = 0; k < 40; k++) { await p.mouse.move(x + (k % 2 ? 25 : -25), y + (k % 3) * 8); await p.waitForTimeout(20); }
  await p.mouse.up(); r.oil = await p.evaluate(() => [G.hair.len.l.toFixed(2), G.hair.len.r.toFixed(2), G.hair.bangs.toFixed(2)]);
  await p.evaluate(() => { G.hair.len = { l: 1, r: 1 }; G.hair.bangs = 1; redraw(); });
  // comb: drag sideways across the right side
  await p.evaluate(() => setSTool('comb'));
  [x, y] = await at(760, 520); await p.mouse.move(x, y); await p.mouse.down();
  for (let k = 0; k < 8; k++) { await p.mouse.move(x + k * 14, y + k * 4); await p.waitForTimeout(16); }
  await p.waitForTimeout(30); await p.screenshot({ path: 'shots/P_comb.png' }); await p.mouse.up();
  r.sway = await p.evaluate(() => [SWAY.l.x.toFixed(1), SWAY.r.x.toFixed(1)]);
  await p.waitForTimeout(1500);
  r.settled = await p.evaluate(() => [SWAY.l.x.toFixed(2), SWAY.r.x.toFixed(2), swayBusy()]);
  // dryer at the left of the head
  await p.evaluate(() => setSTool('dryer'));
  [x, y] = await at(330, 420); await p.mouse.move(x, y); await p.mouse.down();
  for (let k = 0; k < 30; k++) { await p.mouse.move(x + (k % 2 ? 6 : -6), y); await p.waitForTimeout(20); }
  await p.screenshot({ path: 'shots/P_dryer.png' }); await p.mouse.up();
  // makeup: shadow + lips, then wash over the left eye
  await p.evaluate(() => { openRoom('makeup'); const F = G.face; F.dirt.forEach(d => d.o = 0); F.shadow = { l: '#CE93D8', r: '#CE93D8' }; F.lips = '#E91E63'; F.blush = { l: 1, r: 1 }; F.fade = { l: 1, r: 1, lips: 1 }; setSTool('wash'); redraw(); });
  await p.waitForTimeout(300);
  const P2 = (gx, gy) => p.evaluate(([gx, gy]) => [MTX + gx * MZ, MTY + gy * MZ], [gx, gy]);
  const [ex, ey] = await P2(532, 432); [x, y] = await at(ex, ey);
  await p.mouse.move(x, y); await p.mouse.down(); for (let k = 0; k < 10; k++) { await p.mouse.move(x + (k % 2 ? 20 : -20), y); await p.waitForTimeout(20); } await p.mouse.up();
  const [mx, my] = await P2(600, 562); [x, y] = await at(mx, my);
  await p.mouse.move(x, y); await p.mouse.down(); for (let k = 0; k < 8; k++) { await p.mouse.move(x + (k % 2 ? 20 : -20), y); await p.waitForTimeout(20); } await p.mouse.up();
  await p.waitForTimeout(700); await p.screenshot({ path: 'shots/P_wash.png' });
  r.wash = await p.evaluate(() => [G.face.fade.l.toFixed(2), G.face.fade.lips.toFixed(2), G.face.shadow.l, G.face.blush.l.toFixed(2)]);
  console.log(JSON.stringify(r), errs);
  await b.close();
})();
