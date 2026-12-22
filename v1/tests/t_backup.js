// Backup round trip: make some progress, export it from the parents corner, open the game in a
// fresh browser profile, import the file, and check that everything came back.
const { chromium } = require('playwright-core');
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const URL_ = 'file://' + require('path').resolve(__dirname, '../dist/index.html');
async function openParents(p) { await p.click('#parentsBtn'); await p.evaluate(() => { for (const d of gateCode) gateKey(d); }); await p.waitForTimeout(200); }
(async () => {
  const b = await chromium.launch({ executablePath: CHROME });
  const errs = [], R = {};
  // 1. some progress
  let ctx = await b.newContext({ viewport: { width: 1180, height: 820 }, acceptDownloads: true });
  let p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL_); await p.waitForTimeout(1000);
  await p.evaluate(async () => { openRoom('color'); await showPage(PAGES.findIndex(x => x.name === '15-flower')); });
  await p.waitForTimeout(500);
  await p.evaluate(() => { regions.forEach(r => fillAt(r.cx, r.cy, '#9C27B0')); scheduleSave(); });
  await p.waitForTimeout(7500);
  R.before = await p.evaluate(async () => ({ stickers: STK.have.length, works: (await worksAll()).length, page: !!(await dbGet('15-flower')) }));
  await p.evaluate(() => goHome(true)); await p.waitForTimeout(300);
  // 2. export
  await openParents(p);
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 20000 }), p.click('#bkExport')]);
  await dl.saveAs('/tmp/qamar-backup-test.json');
  const data = JSON.parse(require('fs').readFileSync('/tmp/qamar-backup-test.json', 'utf8'));
  R.file = { name: dl.suggestedFilename(), keys: Object.keys(data.ls).length, pages: Object.keys(data.pages), works: data.works.length, msg: await p.textContent('#bkMsg') };
  await ctx.close();
  // 3. a fresh profile: import
  ctx = await b.newContext({ viewport: { width: 1180, height: 820 } });
  p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL_); await p.waitForTimeout(1000);
  R.fresh = await p.evaluate(async () => ({ stickers: STK.have.length, works: (await worksAll()).length }));
  await openParents(p);
  await p.setInputFiles('#bkFile', '/tmp/qamar-backup-test.json'); await p.waitForTimeout(500);
  R.ask = await p.textContent('#bkMsg');
  await Promise.all([p.waitForEvent('load', { timeout: 20000 }), p.click('#bkMsg button:first-child')]);
  await p.waitForTimeout(1500);
  R.after = await p.evaluate(async () => ({ stickers: STK.have.length, works: (await worksAll()).length, page: !!(await dbGet('15-flower')) }));
  // 4. a file that is not ours
  require('fs').writeFileSync('/tmp/not-ours.json', '{"hello":1}');
  await openParents(p); await p.setInputFiles('#bkFile', '/tmp/not-ours.json'); await p.waitForTimeout(400);
  R.wrongFile = await p.textContent('#bkMsg');
  R.errs = errs; console.log(JSON.stringify(R, null, 1)); await b.close();
})();
