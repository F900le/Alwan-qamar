// New features: parents gate, hints switch, new pages, effort reward + «ذكرياتي», photo memories,
// discovery stickers, colour game. Prints one JSON summary; any page error is listed at the end.
const { chromium } = require('playwright-core');
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } }); const errs = [];
  p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_CONNECTION_REFUSED/.test(m.text())) errs.push('console: ' + m.text()); });
  await p.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await p.waitForTimeout(1200);
  const R = {};
  // 1. parents corner behind the gate
  await p.click('#parentsBtn');
  R.gate = await p.evaluate(() => ({ gate: gate.classList.contains('show'), parents: !document.getElementById('parents').hidden }));
  await p.evaluate(() => { for (const d of gateCode) gateKey(d); });
  R.afterCode = await p.evaluate(() => !document.getElementById('parents').hidden);
  // 2. hints off
  await p.evaluate(() => document.querySelector('#hintSeg button[data-v="0"]').click());
  R.hints = await p.evaluate(() => ({ HINTS, saved: localStorage.getItem('qamar-hints') }));
  await p.evaluate(() => { document.querySelector('#hintSeg button[data-v="1"]').click(); document.getElementById('parentsOk').click(); });
  // 3. pages
  R.pages = await p.evaluate(() => PAGES.map(x => x.ar).join(' '));
  // 4-5. effort reward then the full match on the apple page
  await p.evaluate(async () => { openRoom('color'); await showPage(PAGES.findIndex(x => x.name === '12-apple')); });
  await p.waitForTimeout(600);
  await p.evaluate(() => { regions.forEach(r => fillAt(r.cx, r.cy, '#1E63D6')); scheduleSave(); });
  await p.waitForTimeout(2600);
  R.effort = await p.evaluate(async () => ({ effortDone, cheer: document.querySelector('#cheer .big').textContent, works: (await worksAll()).length }));
  await p.waitForTimeout(5500);
  await p.evaluate(() => { regions.forEach(r => fillAt(r.cx, r.cy, rgbHex(...r.target))); scheduleSave(); });
  await p.waitForTimeout(2600);
  R.match = await p.evaluate(async () => ({ celebrated, works: (await worksAll()).length }));
  // 6. a photo goes to «ذكرياتي» too
  await p.evaluate(() => { openRoom('photo'); ROOMS.photo.shoot(); }); await p.waitForTimeout(3600);
  R.photo = await p.evaluate(async () => (await worksAll()).map(w => w.kind).join(','));
  // 7. the gallery shows them
  await p.evaluate(() => { goHome(true); }); await p.waitForTimeout(400);
  await p.locator('#worksBtn').dispatchEvent('pointerdown'); await p.waitForTimeout(800);
  R.gallery = await p.evaluate(() => ({ open: !document.getElementById('works').hidden, tiles: document.querySelectorAll('#works .wgrid button').length }));
  await p.evaluate(() => closeWorks());
  // 8. discovery stickers (rooms visited above)
  await p.waitForTimeout(6500);
  R.stickers = await p.evaluate(() => ({ found: Object.keys(STK.found).join(','), have: STK.have.length }));
  // 9. the colour game: 5 rounds, two misses make the answer glow
  await p.locator('#gameBtn').dispatchEvent('pointerdown'); await p.waitForTimeout(700);
  R.game = { open: await p.evaluate(() => !document.getElementById('cgame').hidden), pick: await p.evaluate(() => !cgPick.hidden && cgPick.querySelectorAll('button svg').length) };
  await p.locator('#cgame .cg-pick button[data-g="colors"]').dispatchEvent('pointerdown'); await p.waitForTimeout(1800);
  R.game.balloons = await p.evaluate(() => cgRow.children.length);
  const wrong = await p.evaluate(() => [...cgRow.querySelectorAll('.cg-b')].findIndex(x => x.dataset.k !== CG.target.key));
  for (let k = 0; k < 2; k++) { await p.locator('#cgame .cg-b').nth(wrong).dispatchEvent('pointerdown'); await p.waitForTimeout(400); }
  R.game.glow = await p.evaluate(() => [...cgRow.querySelectorAll('.cg-b.glow')].every(x => x.dataset.k === CG.target.key) && cgRow.querySelectorAll('.glow').length === 1);
  for (let round = 0; round < 5; round++) {
    const ok = await p.evaluate(() => [...cgRow.querySelectorAll('.cg-b')].findIndex(x => x.dataset.k === CG.target.key && !x.classList.contains('popped')));
    await p.locator('#cgame .cg-b').nth(ok).dispatchEvent('pointerdown'); await p.waitForTimeout(300); await p.waitForFunction(() => !CG || !CG.busy, null, { timeout: 9000 }); await p.waitForTimeout(200);
  }
  await p.waitForFunction(() => !cgPick.hidden, null, { timeout: 9000 }).catch(() => {});
  R.game.win = await p.evaluate(() => ({ pickAgain: !cgPick.hidden, cheer: document.querySelector('#cheer .big').textContent, flies: GARDEN.flies.length }));
  await p.locator('#cgHome').dispatchEvent('pointerdown'); await p.waitForTimeout(400);
  R.game.closed = await p.evaluate(() => document.getElementById('cgame').hidden && luluEl.parentNode === homeEl.querySelector('.hero'));
  R.errs = errs;
  console.log(JSON.stringify(R, null, 1)); await b.close();
})();
