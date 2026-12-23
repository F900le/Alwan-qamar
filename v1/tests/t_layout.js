const { chromium } = require('playwright-core');
const CHROME = (process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome');
const ARGS = ['--no-sandbox', '--disable-background-networking', '--disable-component-update', '--no-first-run'];
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ARGS });
  const out = {};
  for (const [name, w, h] of [['pp', 412, 915], ['pl', 915, 412], ['ip', 820, 1180], ['desk', 1920, 1080]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await p.waitForTimeout(1000);
    await p.screenshot({ path: `shots/L_${name}_home.png` });
    const m = await p.evaluate(() => { const b = document.getElementById('playBtn').getBoundingClientRect(), l = document.getElementById('lulu').getBoundingClientRect(), g = document.getElementById('homeGirl').getBoundingClientRect(); return { play: [b.left | 0, b.top | 0, b.width | 0, b.height | 0], lulu: [l.left | 0, l.top | 0, l.width | 0], girl: [g.width | 0, g.height | 0], overflow: document.documentElement.scrollHeight > innerHeight + 1 }; });
    await p.evaluate(() => openRoom('color')); await p.waitForTimeout(500); await p.screenshot({ path: `shots/L_${name}_color.png` });
    await p.evaluate(() => openRoom('hair')); await p.waitForTimeout(500); await p.screenshot({ path: `shots/L_${name}_hair.png` });
    out[name] = { ...m, errs };
    await p.close();
  }
  console.log(JSON.stringify(out)); await b.close();
})();
