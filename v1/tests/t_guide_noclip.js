// walks the new guide + journey + tool-in-hand and takes screenshots
const { chromium } = require('playwright-core');
const CHROME = (process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome');
const ARGS = ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--disable-background-networking', '--disable-component-update', '--no-first-run'];
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ARGS });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_CONNECTION_REFUSED/.test(m.text())) errs.push('console: ' + m.text()); });
  await p.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await p.waitForTimeout(1200);
  const r = {};
  const tap = async sel => { const bb = await p.locator(sel).boundingBox(); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); };
  r.start = await p.evaluate(() => [screenNow(), document.getElementById('lulu').parentNode.className, !!document.getElementById('playBtn')]);
  await p.screenshot({ path: 'shots/g1_home.png' });
  // fake voice clips so Lulu "talks" in the test (silent buffers of 1.2 s)
  await p.mouse.click(5, 5);
  // start the journey
  await tap('#playBtn'); await p.waitForTimeout(1600);
  r.afterPlay = await p.evaluate(() => [screenNow(), J.on, J.i, document.getElementById('lulu').className]);
  await p.screenshot({ path: 'shots/g2_journey_start.png' });
  await p.waitForTimeout(2600); await p.screenshot({ path: 'shots/g3_ghost.png' });
  r.toolAfterDemo = await p.evaluate(() => room.tool);
  // tool in hand: press on the hand with the sponge
  const box = await p.evaluate(() => { const r = sCanvas.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
  const at = (x, y) => [box[0] + x / 1200 * box[2], box[1] + y / 800 * box[3]];
  await p.evaluate(() => setSTool('sponge'));
  let [x, y] = at(560, 600); await p.mouse.move(x, y); await p.mouse.down(); for (let k = 0; k < 8; k++) { await p.mouse.move(x + (k % 2 ? 30 : -30), y + 5); await p.waitForTimeout(30); }
  await p.screenshot({ path: 'shots/g4_sponge.png' }); await p.mouse.up();
  await p.evaluate(() => setSTool('clipper'));
  [x, y] = at(677, 150); await p.mouse.move(x, y); await p.mouse.down(); await p.waitForTimeout(40); await p.screenshot({ path: 'shots/g5_scissors.png' }); await p.mouse.up();
  // finish the nails: all coloured → the door to the hair room lights up and Lulu calls
  await p.evaluate(() => { S.nails.forEach(n => { n.color = '#E91E63'; n.wet = 0; }); S.said.party = 1; redraw(); });
  await p.waitForTimeout(2600);
  r.nailsDone = await p.evaluate(() => [roomDone('nails'), J.called[0], document.querySelector('#sSide .btn[data-tool="jnext"]')?.classList.contains('ready')]);
  await p.screenshot({ path: 'shots/g6_next_ready.png' });
  await tap('#sSide .btn[data-tool="jnext"]'); await p.waitForTimeout(1400);
  r.hair = await p.evaluate(() => [screenNow(), J.i]);
  await p.waitForTimeout(2800); await p.screenshot({ path: 'shots/g7_hair_intro.png' });
  // makeup with the lipstick in hand
  await p.evaluate(() => { const H = G.hair; H.clean = 1; H.wet = 0; H.frizz = 0; H.styled = 1; G.said.hairAll = 1; });
  await p.waitForTimeout(2200); await tap('#sSide .btn[data-tool="jnext"]'); await p.waitForTimeout(800);
  await p.evaluate(() => setSTool('lips'));
  [x, y] = await p.evaluate(() => { const r = sCanvas.getBoundingClientRect(); return [r.left + (MTX + MOUTH[0] * MZ) / 1200 * r.width, r.top + (MTY + MOUTH[1] * MZ) / 800 * r.height]; });
  await p.mouse.move(x, y); await p.mouse.down(); await p.waitForTimeout(60); await p.screenshot({ path: 'shots/g8_lipstick.png' }); await p.mouse.up();
  await p.evaluate(() => { const F = G.face; F.shadow.l = F.shadow.r = '#CE93D8'; F.lips = '#E91E63'; F.blush.l = F.blush.r = 1; G.said.makeupAll = 1; });
  await p.waitForTimeout(2300); await tap('#sSide .btn[data-tool="jnext"]'); await p.waitForTimeout(800);
  r.clothes = await p.evaluate(() => [screenNow(), J.i]);
  await p.evaluate(() => { G.outfit.dress = { id: 'princess', col: '#BA68C8', pat: null }; G.outfit.shoes = { id: 'boots', col: '#8D6E63', pat: null }; ROOMS.clothes.redoHit(); redraw(); });
  await p.waitForTimeout(2300); await tap('#sSide .btn[data-tool="jnext"]'); await p.waitForTimeout(900);
  r.photo = await p.evaluate(() => [screenNow(), J.i]);
  await p.evaluate(() => ROOMS.photo.shoot()); await p.waitForTimeout(12000);
  r.finale = await p.evaluate(() => [J.on, document.getElementById('cheer').querySelector('.big').textContent]);
  await p.waitForTimeout(6000); r.show = await p.evaluate(() => [ROOMS.photo.view, STK.have.length]);
  await p.screenshot({ path: 'shots/g9_finale.png' });
  console.log(JSON.stringify(r), errs);
  await b.close();
})();
