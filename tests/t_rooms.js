const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'), args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await p.waitForFunction(() => window.__ready);
  for (const r of (process.argv[2] || 'nails,nailart,hair,makeup,clothes,color').split(',')) {
    await p.evaluate(r => { if (r === 'nailart') { openRoom('nails'); showRoom('nailart', 2); } else openRoom(r); }, r);
    await p.waitForTimeout(700); await p.screenshot({ path: `shots/R_${r}.png` });
  }
  console.log(errs);
  await b.close();
})();
