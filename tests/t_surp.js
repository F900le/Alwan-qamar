const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'), args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(400);
  const tapEl = async sel => { const bb = await p.locator(sel).first().boundingBox(); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); };
  // house: chimney, moon, bush, cloud, sun, grass
  await tapEl('.hspot[data-s="chimney"]'); await tapEl('.hspot[data-s="bushR"]'); await tapEl('#home .c2'); await tapEl('#home .sun');
  await p.mouse.click(700, 790); await p.mouse.click(560, 770); await p.waitForTimeout(450); await p.screenshot({ path: 'shots/S_home.png' });
  await tapEl('.hspot[data-s="moon"]'); await p.waitForTimeout(250); await p.screenshot({ path: 'shots/S_moon.png', clip: { x: 760, y: 220, width: 260, height: 160 } });
  const at = async (x, y) => p.evaluate(([x, y]) => { const r = sCanvas.getBoundingClientRect(); return [r.left + x / 1200 * r.width, r.top + y / 800 * r.height]; }, [x, y]);
  const tapB = async (x, y) => { const [a, c] = await at(x, y); await p.mouse.click(a, c); };
  await p.evaluate(() => { GUIDE.seen = { color: 9, nails: 9, hair: 9, makeup: 9, clothes: 9, photo: 9 }; openRoom('hair'); setSTool('style'); }); await p.waitForTimeout(400);
  await tapB(1000, 230); await tapB(106, 96); await tapB(120, 520); await p.waitForTimeout(700); await p.screenshot({ path: 'shots/S_hair.png' });
  await p.evaluate(() => { openRoom('makeup'); setSTool('gems'); }); await p.waitForTimeout(300); await tapB(1060, 520); await tapB(150, 210); await p.waitForTimeout(500); await p.screenshot({ path: 'shots/S_makeup.png' });
  const lamp = await p.evaluate(() => ROOMS.makeup.lampOff); await tapB(1060, 520);
  await p.evaluate(() => { openRoom('clothes'); }); await p.waitForTimeout(300); await tapB(950, 300); await tapB(200, 300); await p.waitForTimeout(350); await p.screenshot({ path: 'shots/S_clothes.png' });
  await p.evaluate(() => { openRoom('nails'); setSTool('gem'); }); await p.waitForTimeout(300); await tapB(990, 300); await tapB(90, 100); await p.waitForTimeout(300); await p.screenshot({ path: 'shots/S_nails.png' });
  console.log(JSON.stringify({ lamp }), errs); await b.close();
})();
