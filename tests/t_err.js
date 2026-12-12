// smoke test: load the page, report errors and readiness
const { chromium } = require('playwright-core');
const CHROME = (process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome');
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await p.waitForTimeout(1500);
  console.log('ready:', await p.evaluate(() => !!window.__ready), errs);
  await p.screenshot({ path: 'shots/smoke.png' });
  await b.close();
})();
