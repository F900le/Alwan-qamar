const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'), args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await p.waitForFunction(() => window.__ready);
  // an old save, as it is on the iPad today (before customers existed)
  await p.evaluate(() => { const old = { hair: Object.assign(newHair(), { style: 'braids', color: '#C1440E', clean: 1 }), face: Object.assign(newFace(), { lips: '#E91E63' }), said: { hairAll: 1, party: 1 }, outfit: newOutfit(), who: { face: 'heart' } }; localStorage.setItem('qamar-girl', JSON.stringify(old)); localStorage.setItem('kidcolor-room', 'home'); });
  await p.reload(); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(300);
  const r = await p.evaluate(() => ({ style: G.hair.style, color: G.hair.color, lips: G.face.lips, said: JSON.stringify(G.said), who: G.who.face, people: Object.keys(G.people).join(','), saved: Object.keys(JSON.parse(JSON.stringify(G))).join(',') }));
  console.log(JSON.stringify(r), errs); await b.close();
})();
