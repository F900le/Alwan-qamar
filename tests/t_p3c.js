const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'), args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(300);
  const r = {};
  await p.evaluate(() => { GUIDE.seen = { color: 9, nails: 9, hair: 9, makeup: 9, clothes: 9, photo: 9 }; openRoom('clothes'); setSTool('dress'); ROOMS.clothes.pick({ value: 'eid' }); setSTool('bag'); ROOMS.clothes.pick({ value: 'lantern' }); });
  await p.waitForTimeout(1200); await p.screenshot({ path: 'shots/O_eid.png' });
  await p.evaluate(() => { openRoom('photo'); setSTool('scene'); ROOMS.photo.pick({ value: 'ramadan' }); }); await p.waitForTimeout(500); await p.screenshot({ path: 'shots/O_ramadan.png' });
  await p.evaluate(() => { ROOMS.photo.pick({ value: 'eid' }); }); await p.waitForTimeout(500); await p.screenshot({ path: 'shots/O_eidscene.png' });
  // stage
  await p.evaluate(() => ROOMS.photo.toggleStage()); await p.waitForTimeout(1400); await p.screenshot({ path: 'shots/O_stage1.png' });
  const at = async (x, y) => p.evaluate(([x, y]) => { const r = sCanvas.getBoundingClientRect(); return [r.left + x / 1200 * r.width, r.top + y / 800 * r.height]; }, [x, y]);
  for (let k = 0; k < 2; k++) { const [x, y] = await at(600, 400); await p.mouse.click(x, y); await p.waitForTimeout(350); }
  await p.screenshot({ path: 'shots/O_stage2.png' });
  r.stage = await p.evaluate(() => [ROOMS.photo.view, LIFE.groove]);
  await p.evaluate(() => goHome()); await p.waitForTimeout(900); r.after = await p.evaluate(() => [ROOMS.photo.view, LIFE.groove]);
  // house decorations
  await p.evaluate(() => { DECO.mode = 'ramadan'; applyDeco(); }); await p.waitForTimeout(300); await p.screenshot({ path: 'shots/O_houseR.png' });
  await p.evaluate(() => { DECO.mode = 'eid'; applyDeco(); }); await p.waitForTimeout(300); await p.screenshot({ path: 'shots/O_houseE.png' });
  r.hijri = await p.evaluate(() => hijriToday());
  await p.evaluate(() => { DECO.mode = 'auto'; applyDeco(); });
  console.log(JSON.stringify(r), errs); await b.close();
})();
