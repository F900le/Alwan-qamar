const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'), args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await p.waitForFunction(() => window.__ready);
  const out = {};
  for (const r of ['home', 'clothes', 'hair', 'nails', 'makeup']) {
    await p.evaluate(r => { if (r === 'home') goHome(true); else openRoom(r); GUIDE.seen = { color: 9, nails: 9, hair: 9, makeup: 9, clothes: 9, photo: 9 }; window.__frames = 0; if (r === 'home') { const o = window.drawFigure; window.drawFigure = (...a) => { __frames++; return o(...a); }; } else { const R = ROOMS[r], o = R.draw; R.draw = function (...a) { __frames++; return o.apply(this, a); }; } }, r);
    await p.waitForTimeout(500); await p.evaluate(() => { window.__frames = 0; });
    await p.waitForTimeout(12000);
    out[r] = await p.evaluate(() => __frames);
  }
  console.log('frames drawn in 12 s idle (60 fps would be 720):', JSON.stringify(out), errs);
  await b.close();
})();
