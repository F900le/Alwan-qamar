// screenshots of the home on four screen sizes
const { chromium } = require('playwright-core');
const sizes = { pp: [412, 915, 2.6], pl: [915, 412, 2.6], ip: [820, 1180, 2], il: [1180, 820, 2], desk: [1920, 1080, 1] };
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'), args: ['--no-sandbox'] });
  const out = {};
  for (const [k, [w, h, dpr]] of Object.entries(sizes)) {
    if (process.argv[2] && !process.argv[2].split(',').includes(k)) continue;
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr }); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await p.waitForFunction(() => window.__ready);
    await p.waitForTimeout(600);
    out[k] = await p.evaluate(() => { const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; }; return { house: r('.house'), girl: r('#homeGirl'), play: r('#playBtn'), lulu: r('#lulu'), gt: getComputedStyle(document.getElementById('home')).getPropertyValue('--gt'), over: document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight }; });
    out[k].errs = errs;
    await p.screenshot({ path: `shots/H_${k}.png` });
    await p.close();
  }
  console.log(JSON.stringify(out));
  await b.close();
})();
