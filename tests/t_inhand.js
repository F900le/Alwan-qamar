const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'), args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } });
  await p.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await p.waitForFunction(() => window.__ready);
  const cases = [['nails', 'sponge', 560, 600], ['nails', 'file', 677, 160], ['nails', 'cream', 560, 650], ['nails', 'polish', 677, 160], ['nails', 'dryer', 560, 300], ['nails', 'ring', 400, 450],
                 ['hair', 'wash', 650, 235], ['hair', 'dryer', 650, 235], ['hair', 'comb', 650, 235], ['hair', 'cut', 450, 560], ['makeup', 'shadow', 0, 0], ['makeup', 'blush', 0, 0]];
  const fs = require('fs'); let i = 0;
  for (const [rm, tool, x0, y0] of cases) {
    const [x, y] = await p.evaluate(([rm, tool, x0, y0]) => {
      if (roomId !== rm || salonEl.hidden) openRoom(rm); setSTool(tool);
      let x = x0, y = y0; if (rm === 'makeup') { const P2 = (gx, gy) => [MTX + gx * MZ, MTY + gy * MZ]; [x, y] = tool === 'shadow' ? P2(EYE_L[0], EYE_L[1] - 8) : P2(CHEEK_L[0], CHEEK_L[1]); }
      const r = sCanvas.getBoundingClientRect(); return [r.left + x / 1200 * r.width, r.top + y / 800 * r.height];
    }, [rm, tool, x0, y0]);
    await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 6, y + 2); await p.waitForTimeout(120);
    await p.screenshot({ path: `shots/ih_${i++}.png`, clip: { x: Math.max(0, x - 110), y: Math.max(0, y - 110), width: 220, height: 220 } });
    await p.mouse.up(); await p.waitForTimeout(350);
  }
  await b.close();
})();
