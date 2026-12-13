// On a touch screen (iPad / phone, top level) the export waits for a second tap, so the share sheet
// opens straight from that tap: «تصدير» → «حفظ الملف» → navigator.share({files}).
const { chromium } = require('playwright-core');
const path = require('path');
const URL = process.env.URL || 'file://' + path.resolve(__dirname, '../dist/index.html');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => {
    window.__shared = [];
    navigator.canShare = d => !!(d && d.files && d.files.length);
    navigator.share = async d => { if (!navigator.userActivation || !navigator.userActivation.isActive) throw new DOMException('no gesture', 'NotAllowedError'); window.__shared.push(d.files.map(f => [f.name, f.size, f.type])); };
  });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(400);
  const R = {};
  R.coarse = await p.evaluate(() => matchMedia('(pointer: coarse)').matches);
  await p.evaluate(() => { document.getElementById('parentsBtn').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); for (const d of gateCode) gateKey(d); });
  await p.waitForTimeout(300);
  await p.tap('#bkExport'); await p.waitForSelector('#bkSave', { timeout: 15000 });
  R.offer = await p.evaluate(() => document.getElementById('bkMsg').innerText);
  R.sharedBefore = await p.evaluate(() => __shared.length);
  await p.tap('#bkSave'); await p.waitForTimeout(600);
  R.shared = await p.evaluate(() => __shared);
  R.msg = await p.evaluate(() => document.getElementById('bkMsg').innerText);
  console.log(JSON.stringify(R, null, 1), errs);
  await b.close();
})();
