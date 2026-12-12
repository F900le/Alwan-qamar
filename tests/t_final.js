const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'), args: ['--no-sandbox'] });
  const errs = [];
  // iPad landscape: photo after a shot, hair after a short cut
  let p = await b.newPage({ viewport: { width: 1180, height: 820 } }); p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await p.waitForFunction(() => window.__ready);
  await p.evaluate(() => { openRoom('photo'); ROOMS.photo.shoot(); }); await p.waitForTimeout(1000); await p.screenshot({ path: 'shots/F_countdown.png' });
  await p.waitForTimeout(2600); await p.screenshot({ path: 'shots/F_photo.png' });
  await p.evaluate(() => { openRoom('hair'); G.hair.len = { l: .3, r: .3 }; G.hair.style = 'loose'; G.hair.bangs = .5; redraw(); }); await p.waitForTimeout(500); await p.screenshot({ path: 'shots/F_hairshort.png' });
  await p.close();
  // phone landscape: hair and makeup rooms
  p = await b.newPage({ viewport: { width: 915, height: 412 }, deviceScaleFactor: 2 }); p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await p.waitForFunction(() => window.__ready);
  await p.evaluate(() => openRoom('makeup')); await p.waitForTimeout(600); await p.screenshot({ path: 'shots/F_pl_makeup.png' });
  await p.evaluate(() => openRoom('clothes')); await p.waitForTimeout(600); await p.screenshot({ path: 'shots/F_pl_clothes.png' });
  console.log(errs); await b.close();
})();
