const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'), args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(400);
  const bb = await p.locator('.room[data-room="hair"]').boundingBox();
  await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2);
  await p.waitForTimeout(220 + 280); await p.screenshot({ path: 'shots/Z1.png' });
  await p.waitForTimeout(250); await p.screenshot({ path: 'shots/Z2.png' });
  await p.waitForTimeout(700); await p.screenshot({ path: 'shots/Z3.png' });
  const st1 = await p.evaluate(() => [screenNow(), homeEl.hidden, getComputedStyle(homeEl).transform]);
  // back home
  const hb = await p.locator('#sSide .home-btn').boundingBox();
  await p.mouse.click(hb.x + hb.width / 2, hb.y + hb.height / 2);
  await p.waitForTimeout(200); await p.screenshot({ path: 'shots/Z4.png' });
  await p.waitForTimeout(800); await p.screenshot({ path: 'shots/Z5.png' });
  const st2 = await p.evaluate(() => [screenNow(), homeEl.hidden, homeEl.getAnimations().length]);
  // colour room from the house and back
  const cb = await p.locator('.room[data-room="color"]').boundingBox();
  await p.mouse.click(cb.x + cb.width / 2, cb.y + cb.height / 2); await p.waitForTimeout(1400);
  const st3 = await p.evaluate(() => screenNow());
  await p.mouse.click(...await p.locator('#homeA').boundingBox().then(r => [r.x + r.width / 2, r.y + r.height / 2])); await p.waitForTimeout(1200);
  const st4 = await p.evaluate(() => screenNow());
  console.log(JSON.stringify({ st1, st2, st3, st4 }), errs);
  await b.close();
})();
