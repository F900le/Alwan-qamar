const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'), args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(300);
  const r = {};
  await p.evaluate(() => { GUIDE.seen = { color: 9, nails: 9, hair: 9, makeup: 9, clothes: 9, photo: 9 }; openRoom('hair'); });
  await p.waitForTimeout(300);
  const tap = async sel => { const bb = await p.locator(sel).first().boundingBox(); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); };
  await tap('#sSide .btn[data-tool="customer"]'); await p.waitForTimeout(500); await p.screenshot({ path: 'shots/C_picker.png' });
  for (const k of ['cat', 'bunny', 'lion']) {
    if (k !== 'cat') { await tap('#sSide .btn[data-tool="customer"]'); await p.waitForTimeout(300); }
    await tap(`#cust .cav[data-k="${k}"]`); await p.waitForTimeout(900); await p.screenshot({ path: `shots/C_${k}.png` });
  }
  r.cur = await p.evaluate(() => [G.cur, G.people.girl.hair.style, G.hair.style]);
  // the lion gets pigtails, then to makeup with lipstick
  await p.evaluate(() => { setSTool('style'); ROOMS.hair.pick({ value: 'pigtails' }); }); await p.waitForTimeout(700); await p.screenshot({ path: 'shots/C_lion_pig.png' });
  // dad: pick a photo through the file input, then fit it
  await tap('#sSide .btn[data-tool="customer"]'); await p.waitForTimeout(300);
  const [chooser] = await Promise.all([p.waitForEvent('filechooser'), tap('#cust .cav[data-k="dad"]')]);
  await chooser.setFiles('shots/test_face.jpg'); await p.waitForTimeout(700); await p.screenshot({ path: 'shots/C_crop.png' });
  await tap('#cropOk'); await p.waitForTimeout(900); await p.screenshot({ path: 'shots/C_dad.png' });
  r.dad = await p.evaluate(() => [G.cur, !!faceImg('dad')]);
  await p.evaluate(() => { showRoom('makeup'); }); await p.waitForTimeout(500); r.mkTools = await p.evaluate(() => [G.cur, room.tools.map(t => t.id).join(',')]);
  await p.screenshot({ path: 'shots/C_dad_makeup.png' });
  await p.evaluate(() => goHome()); await p.waitForTimeout(900); r.home = await p.evaluate(() => G.cur);
  await p.screenshot({ path: 'shots/C_home.png' });
  const saved = await p.evaluate(() => { saveGirl(); return JSON.stringify(G).length; }); r.saved = saved;
  // reload: everyone is still there, Qamar unchanged
  await p.waitForTimeout(1200); await p.reload(); await p.waitForFunction(() => window.__ready);
  r.reload = await p.evaluate(() => [G.cur, G.people.lion.hair.style, !!G.people.girl.hair, typeof G.hair, G.people.girl.hair.style]);
  console.log(JSON.stringify(r), errs); await b.close();
})();
