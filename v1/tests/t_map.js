const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'), args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } });
  await p.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await p.waitForFunction(() => window.__ready);
  console.log(await p.evaluate(() => {
    openRoom('nails'); const out = ['nails (x 0..1200 step 40, y 0..800 step 40)'];
    for (let y = 0; y <= 800; y += 40) { let row = ''; for (let x = 0; x <= 1200; x += 40) row += onHand(x, y) ? '#' : '.'; out.push(String(y).padStart(3) + ' ' + row); }
    return out.join('\n') + '\nPALM ' + JSON.stringify(PALM) + ' fingers ' + JSON.stringify(FINGERS.map(f => [Math.round(f.nx), Math.round(f.ny)]));
  }));
  await b.close();
})();
