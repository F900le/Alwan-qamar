// This batch: «ذكرياتي» dates/months/thumbnails and the save button behind the grown-ups' number;
// no sticker party at bedtime; the garden (a flower per drawing, a butterfly per game won) and the
// drawings that come alive; the learning games; Lulu's greeting; the parents' bedtime recording.
const { chromium } = require('playwright-core');
const path = require('path');
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const URL = 'file://' + path.resolve(__dirname, '../dist/index.html');
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const ctx = await b.newContext({ viewport: { width: 1180, height: 820 } });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_CONNECTION_REFUSED/.test(m.text())) errs.push('console: ' + m.text()); });
  await p.goto(URL); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(800);
  await p.mouse.click(5, 5); await p.waitForTimeout(300);   // the first touch (wakes the sound engine)
  const R = {};
  await p.evaluate(() => { GUIDE.seen = { color: 9, nails: 9, hair: 9, makeup: 9, clothes: 9, photo: 9 }; });

  // 1. the cat page finished: a flower in her colour, and her cat comes alive
  await p.evaluate(async () => { openRoom('color'); await showPage(PAGES.findIndex(x => x.name === '01-cat')); });
  await p.waitForTimeout(700);
  await p.evaluate(() => { regions.forEach(r => { const g = r.cells[(r.cells.length / 2) | 0]; fillAt((g % GW) * GS + GS / 2, ((g / GW) | 0) * GS + GS / 2, rgbHex(...r.target)); }); scheduleSave(); });
  await p.waitForTimeout(2800);
  R.cat = await p.evaluate(async () => ({ celebrated, flowers: GARDEN.flowers.length, colour: GARDEN.flowers[0] && GARDEN.flowers[0].c, friends: GARDEN.friends.map(f => f.p).join(','), sprite: !!(await dbGet('friend:01-cat')) }));
  let alive = false; for (let i = 0; i < 24 && !alive; i++) { await p.waitForTimeout(500); alive = await p.evaluate(() => !!document.querySelector('img.alive')); }
  R.cat.alive = alive;
  if (alive) await p.screenshot({ path: 'shots/w_alive.png' });
  await p.waitForTimeout(3800);
  // the butterfly too (a flyer), and the fish (the bowl)
  for (const n of ['08-butterfly', '03-fish', '09-rabbit']) {
    await p.evaluate(async n => { await showPage(PAGES.findIndex(x => x.name === n)); }, n); await p.waitForTimeout(600);
    await p.evaluate(() => { regions.forEach(r => { const g = r.cells[(r.cells.length / 2) | 0]; fillAt((g % GW) * GS + GS / 2, ((g / GW) | 0) * GS + GS / 2, rgbHex(...r.target)); }); scheduleSave(); }); await p.waitForTimeout(2800);
  }
  // 2. home: the garden draws them, new things grow
  await p.evaluate(() => goHome(true)); await p.waitForTimeout(1600);
  R.garden = await p.evaluate(() => { const g = document.querySelector('#home .house .garden'); return g && { flowers: g.querySelectorAll('.fl').length, walkers: g.querySelectorAll('.fr.walk').length, bowl: !!g.querySelector('.bowl image'), flyer: !!g.querySelector('.fly.mine image'), grew: g.querySelectorAll('.new').length, seenUpdated: GARDEN.seen > 0 }; });
  await p.waitForTimeout(1400);
  await p.screenshot({ path: 'shots/w_garden.png' });
  // tapping a flower / a friend does not open a room
  await p.evaluate(() => { const f = document.querySelector('#home .garden .fl'); f.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });
  await p.waitForTimeout(300);
  R.garden.stillHome = await p.evaluate(() => !document.getElementById('home').hidden);
  // friends stay below the rooms (never cover a room button)
  R.garden.belowRooms = await p.evaluate(() => {
    const rooms = [...document.querySelectorAll('#home .house .room')].map(r => r.getBoundingClientRect()), lowest = Math.max(...rooms.map(r => r.bottom));
    return [...document.querySelectorAll('#home .garden .fl, #home .garden .fr.walk')].every(e => e.getBoundingClientRect().top >= lowest - 3);
  });

  // 3. «ذكرياتي»: months, day numbers, small copies, the date under a memory; saving asks the grown-ups
  await p.locator('#worksBtn').dispatchEvent('pointerdown'); await p.waitForTimeout(1200);
  R.works = await p.evaluate(async () => ({ months: [...document.querySelectorAll('#works .wmonth')].map(e => e.textContent), tiles: document.querySelectorAll('#works .wgrid button').length, days: document.querySelectorAll('#works .wgrid .day').length, thumbs: (await worksAll()).every(w => w.thumb) }));
  await p.locator('#works .wgrid button').first().dispatchEvent('pointerdown'); await p.waitForTimeout(500);
  R.works.date = await p.evaluate(() => document.querySelector('#workView .wdate').textContent);
  await p.click('#workShare'); await p.waitForTimeout(300);
  R.works.gate = await p.evaluate(() => gate.classList.contains('show'));
  await p.evaluate(() => { for (const d of gateCode) gateKey(d); }); await p.waitForTimeout(600);
  R.works.open = await p.evaluate(() => workShareEl.classList.contains('open') && workSaveOpen > performance.now());
  await p.evaluate(() => { document.getElementById('workView').hidden = true; closeWorks(); });

  // 4. the learning games
  await p.locator('#gameBtn').dispatchEvent('pointerdown'); await p.waitForTimeout(600);
  R.games = { pick: await p.evaluate(() => !cgPick.hidden && cgPick.querySelectorAll('button').length) };
  for (const kind of ['shapes', 'animals', 'sizes']) {
    await p.locator(`#cgame .cg-pick button[data-g="${kind}"]`).dispatchEvent('pointerdown'); await p.waitForTimeout(1500);
    const first = await p.evaluate(() => ({ items: cgRow.children.length, q: CG.target.q, sq: cgRow.querySelectorAll('.sq').length }));
    const wrong = await p.evaluate(() => [...cgRow.querySelectorAll('.cg-b')].findIndex(x => x.dataset.k !== CG.target.key));
    for (let k = 0; k < 2; k++) { await p.locator('#cgame .cg-b').nth(wrong).dispatchEvent('pointerdown'); await p.waitForTimeout(350); }
    first.glow = await p.evaluate(() => cgRow.querySelectorAll('.glow').length === 1 && cgRow.querySelector('.glow').dataset.k === CG.target.key);
    for (let round = 0; round < 5; round++) {
      const ok = await p.evaluate(() => [...cgRow.querySelectorAll('.cg-b')].findIndex(x => x.dataset.k === CG.target.key && !x.classList.contains('popped')));
      await p.locator('#cgame .cg-b').nth(ok).dispatchEvent('pointerdown'); await p.waitForTimeout(300); await p.waitForFunction(() => !CG || !CG.busy, null, { timeout: 9000 }); await p.waitForTimeout(200);
    }
    await p.waitForFunction(() => !cgPick.hidden, null, { timeout: 9000 }).catch(() => {});
    first.win = await p.evaluate(() => ({ cheer: document.querySelector('#cheer .big').textContent, pickAgain: !cgPick.hidden }));
    R.games[kind] = first;
  }
  R.games.flies = await p.evaluate(() => GARDEN.flies.length);
  R.games.found = await p.evaluate(() => ['game:shapes', 'game:animals', 'game:sizes'].every(k => STK.found[k]));
  await p.locator('#cgHome').dispatchEvent('pointerdown'); await p.waitForTimeout(1600);
  R.games.flyShown = await p.evaluate(() => document.querySelectorAll('#home .garden .fly:not(.mine)').length);

  // 5. no sticker party at bedtime: a celebration just before bed
  await p.evaluate(() => { STK.seen = STK.have.length; updateAlbumBadge(); celebrate(); setTimeout(goToBed, 600); });
  await p.waitForTimeout(6500);
  R.bed = await p.evaluate(() => ({ asleep: !document.getElementById('bed').hidden, fly: !!document.querySelector('.stk-fly'), waiting: STK.have.length - STK.seen }));
  await p.evaluate(() => wakeUp()); await p.waitForTimeout(400);

  // 6. the parents record a bedtime story (fake microphone), it plays at bedtime before the music box
  await p.evaluate(() => { document.getElementById('parentsBtn').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); for (const d of gateCode) gateKey(d); });
  await p.waitForTimeout(400);
  R.voice = { before: await p.evaluate(() => document.getElementById('bvMsg').textContent) };
  await p.click('#bvRec'); await p.waitForTimeout(2600);
  R.voice.recording = await p.evaluate(() => document.getElementById('bvMsg').textContent);
  await p.click('#bvRec'); await p.waitForTimeout(900);
  R.voice.saved = await p.evaluate(async () => ({ meta: bvMeta(), blob: !!(await dbGet('voice:bedtime')), msg: document.getElementById('bvMsg').textContent }));
  await p.evaluate(() => document.getElementById('parentsOk').click());
  await p.evaluate(() => goToBed()); await p.waitForTimeout(4600);
  R.voice.playsAtBed = await p.evaluate(() => !!bvSrc && !lullabyStop);
  await p.evaluate(() => wakeUp()); await p.waitForTimeout(300);
  R.voice.stopped = await p.evaluate(() => !bvSrc);

  // 7. Lulu remembers: a fresh opening greets on the first touch (lines stubbed until they are recorded)
  const q = await ctx.newPage(); q.on('pageerror', e => errs.push('greet: ' + e.message));
  await q.goto(URL); await q.waitForFunction(() => window.__ready); await q.waitForTimeout(600);
  await q.evaluate(() => { window.__chain = []; for (const t of ['صباح الخير يا قمر!', 'مساء الخير يا قمر!', 'اشتقت لك يا قمر!']) clipBuffers[t] = clipBuffers[t] || { duration: 1 }; window.sayChain = l => __chain.push(l); });
  await q.mouse.click(600, 790); await q.waitForTimeout(1800);   // the lawn
  R.greet = await q.evaluate(() => ({ said: __chain, done: greetDone }));
  R.errs = errs;
  console.log(JSON.stringify(R, null, 1)); await b.close();
})();
