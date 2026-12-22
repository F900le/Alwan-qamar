// The learning games: every one of the 15 is played to the end the way a child would (taps,
// counting, colouring a letter in with a finger, memory pairs, touching the girl), with a wrong
// touch on the way; each ends in the party and the choice comes back. A clean win moves a game up
// a level (saved, survives a reload, announced next time); unrecorded lines go to the device voice.
// The rounds fit on six screen shapes at the hardest level. Exits with 1 and lists what failed.
const { chromium } = require('playwright-core');
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const ARGS = ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--disable-background-networking', '--disable-component-update', '--no-first-run'];
const URL0 = 'file://' + require('path').resolve(__dirname, '../dist/index.html');
const fails = [], check = (c, what) => { if (!c) fails.push(what); return c; };
const SPY = () => { window.__said = []; const v = window.cgVoice; window.cgVoice = (l, p) => { __said.push(cgText(l)); return v(l, p); }; const t = window.ttsSay; window.__tts = []; window.ttsSay = (x, p) => { __tts.push(x); return t(x, p); }; };

async function playPick(p, kind, wrongFirst) {
  let wrongDone = !wrongFirst, glow = null;
  for (let step = 0; step < 60; step++) {
    const s = await p.evaluate(() => ({ cg: !!CG, kind: CG && CG.kind, busy: CG && CG.busy, count: !!(CG && CG.R && CG.R.count && !CG.target), target: CG && CG.target ? CG.target.key : null }));
    if (!s.cg) break;
    if (s.busy) { await p.waitForTimeout(250); continue; }
    if (s.count) {
      const n = await p.evaluate(() => cgShow.querySelectorAll('.cnt:not(.done)').length);
      for (let i = 0; i < n; i++) { await p.locator('#cgame .cg-show .cnt:not(.done)').first().dispatchEvent('pointerdown'); await p.waitForTimeout(250); }
      await p.waitForFunction(() => !CG || CG.target, null, { timeout: 5000 }); await p.waitForTimeout(150); continue;
    }
    if (!s.target) { await p.waitForTimeout(250); continue; }
    if (!wrongDone) {
      const wrong = await p.evaluate(() => [...cgRow.querySelectorAll('.cg-b')].findIndex(x => x.dataset.k !== CG.target.key));
      for (let k = 0; k < 2; k++) { await p.locator('#cgame .cg-row .cg-b').nth(wrong).dispatchEvent('pointerdown'); await p.waitForTimeout(300); }
      glow = await p.evaluate(() => cgRow.querySelectorAll('.glow').length === 1 && cgRow.querySelector('.glow').dataset.k === CG.target.key);
      wrongDone = true;
    }
    const ok = await p.evaluate(() => [...cgRow.querySelectorAll('.cg-b')].findIndex(x => x.dataset.k === CG.target.key && !x.classList.contains('popped')));
    await p.locator('#cgame .cg-row .cg-b').nth(ok).dispatchEvent('pointerdown'); await p.waitForTimeout(250);
    await p.waitForFunction(() => !CG || !CG.busy, null, { timeout: 9000 });
  }
  return glow;
}
async function playTrace(p) {
  for (let r = 0; r < 5; r++) {
    await p.waitForFunction(() => !CG || (TR.on && TR.cell && !TR.done && !CG.busy), null, { timeout: 9000 }); if (!(await p.evaluate(() => !!CG))) break;
    const pts = await p.evaluate(() => { const r = TR.K.cv.getBoundingClientRect(), out = []; for (let j = 0; j < TR.rows; j++) for (let i = 0; i < TR.cols; i++) if (TR.cell[j * TR.cols + i]) out.push([r.left + (i + .5) * TR.cs / TR.K.dpr, r.top + (j + .5) * TR.cs / TR.K.dpr]); return out; });
    await p.mouse.move(pts[0][0], pts[0][1]); await p.mouse.down();
    for (let i = 0; i < pts.length; i += 2) { await p.mouse.move(pts[i][0], pts[i][1]); if (await p.evaluate(() => TR.done)) break; }
    await p.mouse.up(); await p.waitForTimeout(200);
  }
}
async function playMemory(p) {
  const keys = await p.evaluate(() => [...cgStage.querySelectorAll('.mem')].map(b => b.dataset.k));
  const idx = k => keys.map((x, i) => x === k ? i : -1).filter(i => i >= 0), uniq = [...new Set(keys)];
  // one mismatch first (they turn back), then every pair
  await p.locator('#cgame .mem').nth(idx(uniq[0])[0]).dispatchEvent('pointerdown'); await p.waitForTimeout(200);
  await p.locator('#cgame .mem').nth(idx(uniq[1])[0]).dispatchEvent('pointerdown'); await p.waitForTimeout(1500);
  const back = await p.evaluate(() => cgStage.querySelectorAll('.mem.open').length === 0);
  for (const k of uniq) { for (const i of idx(k)) { await p.locator('#cgame .mem').nth(i).dispatchEvent('pointerdown'); await p.waitForTimeout(250); } await p.waitForTimeout(300); }
  return back;
}
async function playBody(p) {
  let named = null;
  for (let r = 0; r < 5; r++) {
    await p.waitForFunction(() => !CG || (BD.on && !CG.busy && BD.K), null, { timeout: 9000 }); if (!(await p.evaluate(() => !!CG))) break;
    const at = await p.evaluate(() => { const T = lmBodyT(), r = BD.K.cv.getBoundingClientRect(), pt = (k) => { const [x, y] = BODY_PARTS[k].at[0]; return [r.left + T.ox + x * T.s, r.top + T.oy + y * T.s]; }; const other = Object.keys(BODY_PARTS).find(k => k !== BD.k && k !== 'cheeks' && k !== 'nose'); return { ok: pt(BD.k), wrong: pt(other), wrongName: BODY_PARTS[other].n }; });
    if (r === 0) { await p.mouse.click(at.wrong[0], at.wrong[1]); await p.waitForTimeout(300); named = await p.evaluate(n => __said.includes(n), at.wrongName); }
    await p.mouse.click(at.ok[0], at.ok[1]); await p.waitForTimeout(300);
  }
  return named;
}
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ARGS });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL0); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(400);
  await p.evaluate(SPY);
  await p.locator('#gameBtn').dispatchEvent('pointerdown'); await p.waitForTimeout(700);
  const order = await p.evaluate(() => CG_ORDER);
  check(order.length === 15 && (await p.evaluate(() => cgPick.querySelectorAll('button').length)) === 15, 'the choice shows 15 games');
  const R = {};
  for (const kind of order) {
    await p.waitForFunction(() => !cgPick.hidden, null, { timeout: 12000 }).catch(() => {});
    await p.evaluate(() => { __said.length = 0; __tts.length = 0; });
    await p.locator(`#cgame .cg-pick button[data-g="${kind}"]`).dispatchEvent('pointerdown'); await p.waitForTimeout(300);
    const tile = await p.evaluate(k => { const n = CG_GAMES[k].name; return VOICE_CLIPS[n] ? 'clip' : __tts.includes(n) ? 'device' : 'silent'; }, kind);
    await p.waitForTimeout(1200);
    const mode = await p.evaluate(k => CG_GAMES[k].mode || 'pick', kind);
    let extra = null;
    if (mode === 'pick') extra = await playPick(p, kind, true);
    else if (mode === 'trace') await playTrace(p);
    else if (mode === 'memory') extra = await playMemory(p);
    else if (mode === 'body') extra = await playBody(p);
    await p.waitForFunction(() => !cgPick.hidden, null, { timeout: 12000 }).catch(() => {});
    const end = await p.evaluate(k => ({ pick: !cgPick.hidden, cheer: document.querySelector('#cheer .big').textContent, lv: (CG_LV[k] || {}).lv, said: __said.slice(0, 3) }), kind);
    R[kind] = Object.assign({ tile, extra }, end);
    check(end.pick && end.cheer, `${kind}: did not reach the party and the choice (${JSON.stringify(end)})`);
    check(tile !== 'silent', `${kind}: its name is not spoken`);
    if (mode === 'pick') check(extra === true, `${kind}: two misses did not light the right one`);
    if (mode === 'memory') check(extra === true, 'memory: a wrong pair did not turn back');
    if (mode === 'body') check(extra === true, 'body: touching another part did not say its name');
  }
  // the letters' question: Lulu's recorded pieces when they exist, else the device voice, never silence
  await p.evaluate(() => { __tts.length = 0; __said.length = 0; }); await p.evaluate(() => cgStart('letters')); await p.waitForTimeout(1500);
  R.letterAsk = await p.evaluate(() => { const t = __said.find(x => /^وين حرف /.test(x)); if (!t) return null; const l = CG.R.ask; return l.parts.every(k => VOICE_CLIPS[k]) ? 'recorded' : __tts.includes(t) ? 'device' : 'silent'; });
  check(R.letterAsk === 'recorded' || R.letterAsk === 'device', 'letters: the question is not spoken (' + R.letterAsk + ')');
  await p.evaluate(() => closeColorGame(true));
  // growing: a clean game moves up and says so next time; a reload keeps it
  R.grow = await p.evaluate(async () => {
    CG_LV.faces = { lv: 0, n: 0 }; const before = cgLv('faces');
    cgStart('faces'); await new Promise(r => setTimeout(r, 1500));
    for (let i = 0; i < 5; i++) { const b = [...cgRow.querySelectorAll('.cg-b')].find(x => x.dataset.k === CG.target.key); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await new Promise(r => { const t = setInterval(() => { if (!CG || !CG.busy) { clearInterval(t); r(); } }, 100); }); }
    await new Promise(r => { const t = setInterval(() => { if (!cgPick.hidden) { clearInterval(t); r(); } }, 100); });
    const after = cgLv('faces'), saved = JSON.parse(localStorage.getItem('qamar-learn')).faces;
    __said.length = 0; cgStart('faces'); const announced = __said.includes('يلا نصعّبها شوي!');
    await new Promise(r => setTimeout(r, 3800)); const n = cgRow.querySelectorAll('.cg-b').length; closeColorGame(true);
    return { before, after, saved: saved.lv, announced, n };
  });
  check(R.grow.before === 0 && R.grow.after === 1 && R.grow.saved === 1 && R.grow.announced && R.grow.n === 3, `growing ${JSON.stringify(R.grow)}`);
  await p.reload(); await p.waitForFunction(() => window.__ready);
  R.kept = await p.evaluate(() => cgLv('faces'));
  check(R.kept === 1, 'the level did not survive a reload');
  check(!errs.length, 'page errors: ' + errs.join(' | '));
  await p.close();
  // every round fits at the hardest level, on six screen shapes
  const SIZES = { il: [1180, 820], ip: [820, 1180], pp: [412, 915], pl: [915, 412], desk: [1440, 900], fhd: [1920, 1080] };
  R.fit = {};
  for (const [k, [w, h]] of Object.entries(SIZES)) {
    const q = await b.newPage({ viewport: { width: w, height: h } }); const e2 = []; q.on('pageerror', e => e2.push(e.message));
    await q.goto(URL0); await q.waitForFunction(() => window.__ready);
    const out = await q.evaluate(async () => {
      const inView = el => { const r = el.getBoundingClientRect(); return r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && Math.min(r.width, r.height) >= 44; };
      const bad = []; openColorGame(); await new Promise(r => setTimeout(r, 300));
      cgPick.querySelectorAll('button').forEach(b => { if (!inView(b)) bad.push('tile ' + b.dataset.g); });
      for (const g of CG_ORDER) {
        CG_LV[g] = { lv: 3, n: 1 }; cgStart(g); await new Promise(r => setTimeout(r, 1300));
        for (let round = 0; round < 2; round++) {
          if (CG && CG.R && CG.R.count) { [...cgShow.querySelectorAll('.cnt')].forEach(b => { if (!inView(b)) bad.push(g + ' count'); }); }
          [...cgRow.querySelectorAll('.cg-b'), ...cgShow.querySelectorAll('.cg-b'), ...cgStage.querySelectorAll('.mem')].forEach(b => { if (!inView(b)) bad.push(g + ' ' + (b.dataset.k || b.className)); });
          if (!cgStage.hidden) { const r = cgStage.getBoundingClientRect(); if (r.width < 150 || r.height < 150) bad.push(g + ' stage'); }
          if (CG && !CG_GAMES[g].mode) { CG.round = 4 - round; cgRound(); await new Promise(r => setTimeout(r, 200)); }
        }
        closeColorGame(true); openColorGame();
      }
      return bad;
    });
    R.fit[k] = out.length ? out.slice(0, 6) : 'ok';
    check(!out.length, `${k}: not on screen or too small: ${out.slice(0, 6).join(', ')}`);
    check(!e2.length, `${k}: page errors ${e2.join(' | ')}`);
    await q.close();
  }
  console.log(JSON.stringify(R, null, 0));
  console.log(fails.length ? 'FAILED (' + fails.length + '):\n- ' + fails.join('\n- ') : 'all learning-game checks passed');
  process.exitCode = fails.length ? 1 : 0;
  await b.close();
})();
