// The «C» home (world.js + house.js): one world canvas scaled to the screen. On six screen shapes
// every door and object is on screen, big enough for a small finger, uncovered and wired to its own
// handler; the time of day follows the real bedtime; the easel, the album, the garden and the
// surprises show only what really happened. Exits with 1 and lists what failed.
const { chromium } = require('playwright-core');
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const ARGS = ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--disable-background-networking', '--disable-component-update', '--no-first-run'];
const URL0 = 'file://' + require('path').resolve(__dirname, '../dist/index.html');
const SIZES = { il: [1180, 820, 'land'], ip: [820, 1180, 'port'], pp: [412, 915, 'tall'], pl: [915, 412, 'wide'], desk: [1440, 900, 'land'], fhd: [1920, 1080, 'wide'] };
const ROOMS = ['color', 'nails', 'hair', 'makeup', 'clothes', 'photo'];
const BUTTONS = [...ROOMS.map(r => `#home .room[data-room="${r}"]`), '#playBtn', '#gameBtn', '#worksBtn', '#albumBtn', '#parentsBtn'];
const OTHERS = ['#homeGirl', '#lulu', '#home .sun', '#home .hspot[data-s="chimney"]', '#home .hspot[data-s="moon"]'];
const fails = [], ok = s => s, check = (cond, what) => { if (!cond) fails.push(what); return cond; };
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ARGS });
  const out = {};
  for (const [k, [w, h, want]] of Object.entries(SIZES)) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL0); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(500);
    const r = await p.evaluate(([BUTTONS, OTHERS]) => {
      const rect = s => { const e = document.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(); return { s, x: q.left, y: q.top, w: q.width, h: q.height }; };
      const hit = s => { const e = document.querySelector(s), q = e.getBoundingClientRect(), t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return !!t && (t === e || e.contains(t)); };
      return { o: WORLD_FIT.o, k: WORLD_FIT.k, btn: BUTTONS.map(rect), oth: OTHERS.map(rect), hitB: BUTTONS.map(hit), hitO: OTHERS.map(hit), hello: rect('#home .hello'), house: rect('#home .house'),
        emoji: /[\u{1F300}-\u{1FAFF}☀-➿]/u.test(document.getElementById('home').textContent), W: innerWidth, H: innerHeight };
    }, [BUTTONS, OTHERS]);
    check(r.o === want, `${k}: layout ${r.o}, wanted ${want}`);
    const inView = q => q.x >= -1 && q.y >= -1 && q.x + q.w <= r.W + 1 && q.y + q.h <= r.H + 1;
    r.btn.forEach((q, i) => { check(q && inView(q), `${k}: ${BUTTONS[i]} off screen`); check(q && Math.min(q.w, q.h) >= 44, `${k}: ${BUTTONS[i]} smaller than 44px (${q && Math.round(q.w)}×${q && Math.round(q.h)})`); check(r.hitB[i], `${k}: ${BUTTONS[i]} is covered at its centre`); });
    r.oth.forEach((q, i) => { check(q && inView(q), `${k}: ${OTHERS[i]} off screen`); check(r.hitO[i], `${k}: ${OTHERS[i]} is covered at its centre`); });
    for (let i = 0; i < r.btn.length; i++) for (let j = i + 1; j < r.btn.length; j++) {
      const a = r.btn[i], c = r.btn[j], ix = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x), iy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y);
      check(!(ix > 1 && iy > 1), `${k}: ${a.s} overlaps ${c.s}`);
    }
    check(inView(r.hello), `${k}: greeting off screen`);
    const hh = r.hello, ho = r.house; check(hh.y + hh.h <= ho.y + 4 || hh.x + hh.w <= ho.x || hh.x >= ho.x + ho.w, `${k}: greeting covers the house`);
    check(!r.emoji, `${k}: emoji text left on the home`);
    check(!errs.length, `${k}: page errors ${errs.join(' | ')}`);
    out[k] = { o: r.o, k: +r.k.toFixed(3), room: [Math.round(r.btn[0].w), Math.round(r.btn[0].h)], play: [Math.round(r.btn[6].w), Math.round(r.btn[6].h)] };
    await p.close();
  }
  // ---- behaviour, on the iPad lying down
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL0); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(400);
  const T = {};
  // time of day: day → dusk two minutes before the real bedtime → night asleep → day after the grown-up wakes it
  T.t0 = await p.evaluate(() => document.getElementById('home').dataset.time);
  await p.evaluate(() => { BED.min = 5; BED.used = 5 * 60 - 120 - 5; BED.warned = 0; BED.asleep = 0; });
  await p.waitForFunction(() => document.getElementById('home').dataset.time === 'dusk', null, { timeout: 7000 }).catch(() => {});
  T.t1 = await p.evaluate(() => [document.getElementById('home').dataset.time, BED.asleep]);
  T.t2 = await p.evaluate(() => { goToBed(); return document.getElementById('home').dataset.time; });
  T.t3 = await p.evaluate(() => { wakeUp(); BED.min = 0; saveBed(); return document.getElementById('home').dataset.time; });
  check(T.t0 === 'day' && T.t1[0] === 'dusk' && !T.t1[1] && T.t2 === 'night' && T.t3 === 'day', `time of day ${JSON.stringify(T)}`);
  // a game reopened close to bedtime starts in the evening; one reopened while asleep is night
  await p.evaluate(() => localStorage.setItem('qamar-bed', JSON.stringify({ min: 5, used: 200, day: new Date().toDateString(), asleep: 0, warned: 0 })));
  await p.reload(); await p.waitForFunction(() => window.__ready);
  T.reDusk = await p.evaluate(() => document.getElementById('home').dataset.time);
  await p.evaluate(() => localStorage.setItem('qamar-bed', JSON.stringify({ min: 5, used: 300, day: new Date().toDateString(), asleep: Date.now(), warned: 1 })));
  await p.reload(); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(600);
  T.reNight = await p.evaluate(() => [document.getElementById('home').dataset.time, !document.getElementById('bed').hidden]);
  await p.evaluate(() => { wakeUp(); BED.min = 0; saveBed(); });
  check(T.reDusk === 'dusk' && T.reNight[0] === 'night' && T.reNight[1], `reopened ${T.reDusk} / ${T.reNight}`);
  // the easel: empty until there is a real drawing, then her newest one
  T.easel0 = await p.evaluate(() => getComputedStyle(worksBtn.querySelector('.w-thumb')).display);
  T.easel1 = await p.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 320; c.height = 230; const x = c.getContext('2d'); x.fillStyle = '#F48FB1'; x.fillRect(0, 0, 320, 230);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .8)); await worksPut({ kind: 'drawing', page: 'test', t: Date.now(), blob, thumb: await makeThumb(blob) }); await worksFresh();
    const im = worksBtn.querySelector('.w-thumb'); return [getComputedStyle(im).display, (im.getAttribute('href') || '').slice(0, 5), worksBtn.classList.contains('new')];
  });
  check(T.easel0 === 'none' && T.easel1[0] !== 'none' && T.easel1[1] === 'blob:' && T.easel1[2], `easel ${T.easel0} ${T.easel1}`);
  // the album: a new sticker shows as sparkles on the book, never as a red number
  T.album = await p.evaluate(() => { const n0 = albumBtn.classList.contains('new'); STK.have.push('🦄'); updateAlbumBadge(); const r = [n0, albumBtn.classList.contains('new'), getComputedStyle(albumBtn.querySelector('.badge')).display]; STK.have.pop(); updateAlbumBadge(); return r; });
  check(!T.album[0] && T.album[1] && T.album[2] === 'none', `album ${T.album}`);
  // the garden: exactly the flowers and butterflies in her garden record, drawn (no emoji), every gradient defined
  T.garden = await p.evaluate(async () => {
    const save = JSON.stringify(GARDEN);
    GARDEN.flowers = FLOWER_SLOTS.map((_, s) => ({ c: ['#F48FB1', '#B39DDB', '#7EC8F2', '#FFD54F', '#FFAB91'][s % 5], t: 1, s, k: s % 3 }));
    GARDEN.flies = [{ c: '#B39DDB', t: 1 }, { c: '#7EC8F2', t: 1 }]; await drawGarden();
    const g = document.querySelector('#home .garden'), refs = [...g.querySelectorAll('[fill^="url(#"], [stroke^="url(#"]')].map(e => (e.getAttribute('fill') || e.getAttribute('stroke')).slice(5, -1));
    const r = [g.querySelectorAll('.fl').length, g.querySelectorAll('.fly').length, refs.filter(id => !document.getElementById(id)).length, /[\u{1F300}-\u{1FAFF}]/u.test(g.textContent)];
    GARDEN = JSON.parse(save); await drawGarden(); r.push(document.querySelectorAll('#home .garden .fl').length); return r;
  });
  check(T.garden[0] === 22 && T.garden[1] === 2 && T.garden[2] === 0 && !T.garden[3] && T.garden[4] === 0, `garden ${T.garden}`);
  // the drawn objects still say their names when touched (through the art inside each button)
  await p.evaluate(() => { window.__said = []; const o = window.sayClip; window.sayClip = (t, pri) => { __said.push(t); return o(t, pri); }; });
  const tapC = async s => { const [x, y] = await p.evaluate(s => { const q = document.querySelector(s).getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height * .4]; }, s); await p.mouse.click(x, y); await p.waitForTimeout(700); };
  await tapC('#gameBtn'); T.saidGame = await p.evaluate(() => [__said.includes('لعبة الألوان'), !document.getElementById('cgame').hidden]); await p.evaluate(() => closeColorGame(true)); await p.waitForTimeout(500);
  await tapC('#worksBtn'); T.saidWorks = await p.evaluate(() => [__said.includes('ذكرياتي'), !document.getElementById('works').hidden]); await p.evaluate(() => closeWorks()); await p.waitForTimeout(500);
  check(T.saidGame[0] && T.saidGame[1] && T.saidWorks[0] && T.saidWorks[1], `names and doors ${JSON.stringify([T.saidGame, T.saidWorks])}`);
  // surprises: hearts from the chimney, butterflies from the bushes, stars from the sun, flowers on the lawn: all drawn
  const tapAt = async (x, y) => { await p.mouse.click(x, y); await p.waitForTimeout(260); };
  const centre = async s => p.evaluate(s => { const q = document.querySelector(s).getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }, s);
  const fx = () => p.evaluate(() => [...document.querySelectorAll('#home > .hfx, #home > .flower')].map(e => e.className + (e.querySelector('svg') ? ':svg' : e.classList.contains('drop') ? ':drop' : ':TEXT')));
  await tapAt(...await centre('#home .hspot[data-s="chimney"]')); T.chimney = await fx();
  await tapAt(...await centre('#home .hspot[data-s="bushR"]')); T.bush = await fx();
  await tapAt(...await centre('#home .sun')); T.sun = await fx();
  await tapAt(760, 760); T.lawn = await fx();
  const allDrawn = a => a.length && a.every(s => !/TEXT/.test(s));
  check(allDrawn(T.chimney) && allDrawn(T.bush) && allDrawn(T.sun) && T.lawn.some(s => /flower:svg/.test(s)), `surprises ${JSON.stringify([T.chimney, T.bush, T.sun, T.lawn])}`);
  // a room door still opens its room through the camera move, and comes back home
  await tapAt(...await centre('#home .room[data-room="hair"]')); await p.waitForTimeout(1600);
  T.room = await p.evaluate(() => [typeof cur !== 'undefined' ? cur : null, document.getElementById('home').hidden]);
  await p.evaluate(() => goHome()); await p.waitForTimeout(1300);
  T.back = await p.evaluate(() => [document.getElementById('home').hidden, WORLD_FIT.o]);
  check(T.room[1] === true && T.back[0] === false && T.back[1] === 'land', `rooms ${JSON.stringify([T.room, T.back])}`);
  check(!errs.length, `behaviour page errors ${errs.join(' | ')}`);
  console.log(JSON.stringify({ sizes: out, T }, null, 0));
  console.log(fails.length ? 'FAILED (' + fails.length + '):\n- ' + fails.join('\n- ') : 'all home checks passed');
  process.exitCode = fails.length ? 1 : 0;
  await b.close();
})();
