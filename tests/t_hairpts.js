const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'), args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } });
  await p.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await p.waitForFunction(() => window.__ready);
  console.log(await p.evaluate(() => { openRoom('hair'); const out = []; for (let y = 120; y <= 700; y += 40) { let row = ''; for (let x = 300; x <= 900; x += 30) row += onHair(x, y) ? '#' : '.'; out.push(y + ' ' + row); } return out.join('\n'); }));
  await b.close();
})();
