const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'), args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(300);
  const r = {};
  // earn: a celebration on the home screen -> sticker flies to the album
  await p.evaluate(() => { celebrate({ show: 'تجربة', say: 'x' }); }); await p.waitForTimeout(5600); await p.screenshot({ path: 'shots/A_fly.png' });
  await p.waitForTimeout(2400); r.badge = await p.evaluate(() => [STK.have.length, document.querySelector('#albumBtn .badge').textContent]);
  await p.screenshot({ path: 'shots/A_home.png' });
  await p.evaluate(() => { for (let i = 0; i < 6; i++) earnSticker(); }); await p.waitForTimeout(2800);
  const bb = await p.locator('#albumBtn').boundingBox(); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.waitForTimeout(700);
  await p.screenshot({ path: 'shots/A_album.png' }); r.seen = await p.evaluate(() => [STK.seen, STK.have.length]);
  await p.mouse.click(10, 10); await p.waitForTimeout(300);
  // parents corner with the new rows
  await p.evaluate(() => document.getElementById('parentsBtn').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await p.waitForTimeout(300);
  await p.evaluate(() => { for (const d of gateCode) gateKey(d); }); await p.waitForTimeout(300);
  await p.click('#bedSeg button[data-v="10"]'); await p.screenshot({ path: 'shots/A_parents.png' }); r.bed = await p.evaluate(() => BED.min);
  await p.click('#parentsOk');
  // bedtime: jump the clock
  await p.evaluate(() => { BED.used = 10 * 60 - 62; }); await p.waitForTimeout(5300); r.warned = await p.evaluate(() => BED.warned);
  await p.evaluate(() => { BED.used = 10 * 60 - 3; }); await p.waitForTimeout(5300); r.asleep = await p.evaluate(() => !!BED.asleep && !document.getElementById('bed').hidden);
  await p.waitForTimeout(1500); await p.screenshot({ path: 'shots/A_bed.png' });
  // wake with the grown-ups' number
  await p.click('#bedLock'); await p.waitForTimeout(300); const code = await p.evaluate(() => gateCode);
  for (const d of code) await p.click(`#gate .pad button:text-is("${d}")`); await p.waitForTimeout(400);
  r.awake = await p.evaluate(() => [!!BED.asleep, document.getElementById('bed').hidden, BED.used]);
  console.log(JSON.stringify(r), errs); await b.close();
})();
