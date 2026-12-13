// Layout of the new pieces on four screen sizes: lawn buttons on the home screen must not overlap
// anything tappable, and the colour game / «ذكرياتي» / parents corner / new pages must fit.
const { chromium } = require('playwright-core');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '../dist/index.html');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--no-sandbox'] });
  const out = {}, errs = [];
  for (const [k, w, h] of [['ipadL', 1180, 820], ['ipadP', 820, 1180], ['phoneL', 915, 412], ['phoneP', 412, 915]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true });
    p.on('pageerror', e => errs.push(k + ': ' + e.message));
    await p.goto(URL); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(600);
    await p.evaluate(() => { GUIDE.seen = { color: 9, nails: 9, hair: 9, makeup: 9, clothes: 9, photo: 9 }; });
    const r = await p.evaluate(() => {
      const box = id => { const e = document.getElementById(id); if (!e || e.hidden) return null; const q = e.getBoundingClientRect(); return q.width ? [q.left, q.top, q.right, q.bottom].map(Math.round) : null; };
      const ids = ['playBtn', 'albumBtn', 'parentsBtn', 'worksBtn', 'gameBtn', 'lulu'];
      const B = Object.fromEntries(ids.map(i => [i, box(i)]));
      const hit = (a, c) => a && c && a[0] < c[2] - 2 && c[0] < a[2] - 2 && a[1] < c[3] - 2 && c[1] < a[3] - 2;
      const over = [];
      for (const a of ['worksBtn', 'gameBtn']) for (const c of ids) if (a !== c && hit(B[a], B[c])) over.push(a + '×' + c);
      const offscreen = ['worksBtn', 'gameBtn'].filter(i => B[i] && (B[i][0] < 0 || B[i][1] < 0 || B[i][2] > innerWidth || B[i][3] > innerHeight));
      return { B, over, offscreen };
    });
    await p.screenshot({ path: `shots/n/${k}_home.png` });
    // colour game
    await p.evaluate(() => openColorGame()); await p.waitForTimeout(500);
    await p.screenshot({ path: `shots/n/${k}_pick.png` });
    r.pickFits = await p.evaluate(() => [...document.querySelectorAll('#cgame .cg-pick button')].every(b => { const q = b.getBoundingClientRect(); return q.left >= 0 && q.top >= 0 && q.right <= innerWidth && q.bottom <= innerHeight; }));
    await p.evaluate(() => cgStart('colors')); await p.waitForTimeout(1500);
    r.game = await p.evaluate(() => [...document.querySelectorAll('#cgame .cg-b')].map(e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom].map(Math.round); }));
    r.gameFits = r.game.every(q => q[0] >= 0 && q[1] >= 0 && q[2] <= w && q[3] <= h);
    await p.screenshot({ path: `shots/n/${k}_game.png` });
    // force the biggest round (4 balloons)
    await p.evaluate(() => { CG.round = 4; cgRound(); }); await p.waitForTimeout(900);
    r.game4 = await p.evaluate(() => [...document.querySelectorAll('#cgame .cg-b')].map(e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom].map(Math.round); }));
    r.game4Fits = r.game4.every(q => q[0] >= 0 && q[1] >= 0 && q[2] <= w && q[3] <= h);
    await p.screenshot({ path: `shots/n/${k}_game4.png` });
    for (const kind of ['shapes', 'animals', 'sizes']) {
      await p.evaluate(kind => { cgStart(kind); }, kind); await p.waitForTimeout(1300);
      await p.evaluate(() => { CG.round = 4; cgRound(); }); await p.waitForTimeout(700);
      r[kind] = await p.evaluate(() => [...document.querySelectorAll('#cgame .cg-b')].every(e => { const q = e.getBoundingClientRect(); return q.left >= 0 && q.top >= 0 && q.right <= innerWidth && q.bottom <= innerHeight && q.width > 30; }));
      await p.screenshot({ path: `shots/n/${k}_${kind}.png` });
    }
    await p.evaluate(() => closeColorGame(true)); await p.waitForTimeout(300);
    // «ذكرياتي» with a few tiles
    await p.evaluate(async () => {
      const c = document.createElement('canvas'); c.width = 620; c.height = 600; const x = c.getContext('2d');
      for (let i = 0; i < 5; i++) { x.fillStyle = ['#F48FB1', '#90CAF9', '#FFE082', '#A5D6A7', '#CE93D8'][i]; x.fillRect(0, 0, 620, 600); x.fillStyle = '#fff'; x.beginPath(); x.arc(310, 300, 150, 0, 7); x.fill();
        const blob = await new Promise(res => c.toBlob(res, 'image/jpeg', .8)); await worksPut({ kind: i % 2 ? 'photo' : 'page', page: '01-cat', t: Date.now() - i * 1000, blob }); }
      openWorks();
    });
    await p.waitForTimeout(700); await p.screenshot({ path: `shots/n/${k}_works.png` });
    await p.evaluate(() => document.querySelector('#works .wgrid button, #works .wgrid img')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await p.waitForTimeout(500);
    await p.evaluate(() => document.querySelector('#works .wgrid button, #works .wgrid img')?.click()); await p.waitForTimeout(500);
    await p.screenshot({ path: `shots/n/${k}_workview.png` });
    await p.evaluate(() => { document.getElementById('workView').hidden = true; document.getElementById('works').hidden = true; }); await p.waitForTimeout(200);
    // parents corner fits (scrolls if needed, OK button reachable)
    await p.evaluate(() => document.getElementById('parentsBtn').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await p.waitForTimeout(300);
    await p.screenshot({ path: `shots/n/${k}_gate.png` });
    await p.evaluate(() => { for (const d of gateCode) gateKey(d); }); await p.waitForTimeout(400);
    await p.screenshot({ path: `shots/n/${k}_parents.png` });
    r.parents = await p.evaluate(() => { const c = document.querySelector('#parents .card') || document.getElementById('parents'); const q = c.getBoundingClientRect(); const ok = document.getElementById('parentsOk'); ok.scrollIntoView({ block: 'nearest' }); const o = ok.getBoundingClientRect(); return { card: [q.top, q.bottom, q.height, c.scrollHeight].map(Math.round), okVisible: o.bottom <= innerHeight && o.top >= 0 }; });
    await p.evaluate(() => document.getElementById('parentsOk').click()); await p.waitForTimeout(300);
    // new colouring page «قمر»
    await p.evaluate(() => { goHome(); openRoom('color'); }); await p.waitForTimeout(500);
    await p.evaluate(() => { const i = PAGES.findIndex(x => x.name === '17-qamar'); showPage(i); }); await p.waitForTimeout(700);
    await p.screenshot({ path: `shots/n/${k}_qamar.png` });
    out[k] = r; await p.close();
  }
  console.log(JSON.stringify(out, null, 1)); console.log('errs', errs);
  await b.close();
})();
