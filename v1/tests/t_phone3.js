const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'), args: ['--no-sandbox'] });
  const errs = [];
  for (const [k, w, h] of [['pl', 915, 412], ['pp', 412, 915]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 }); p.on('pageerror', e => errs.push(k + ': ' + e.message));
    await p.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(400);
    await p.evaluate(() => { STK.have = ['🦄', '🌈', '⭐']; STK.seen = 1; updateAlbumBadge(); });
    await p.screenshot({ path: `shots/Q_${k}_home.png` });
    await p.evaluate(() => document.getElementById('parentsBtn').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await p.waitForTimeout(300);
    await p.evaluate(() => { for (const d of gateCode) gateKey(d); }); await p.waitForTimeout(300);
    await p.screenshot({ path: `shots/Q_${k}_parents.png` }); await p.click('#parentsOk');
    await p.evaluate(() => { GUIDE.seen = { color: 9, nails: 9, hair: 9, makeup: 9, clothes: 9, photo: 9 }; openRoom('hair'); openCust(); }); await p.waitForTimeout(500);
    await p.screenshot({ path: `shots/Q_${k}_cust.png` });
    await p.evaluate(() => { document.getElementById('cust').hidden = true; openAlbum(); }); await p.waitForTimeout(400);
    await p.screenshot({ path: `shots/Q_${k}_album.png` });
    await p.close();
  }
  console.log(errs); await b.close();
})();
