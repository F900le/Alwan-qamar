const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: (process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'), args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(); await p.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await p.waitForTimeout(800);
  const r = await p.evaluate(async () => {
    const ac = new AudioContext(); let ok = 0, bad = [], tot = 0;
    for (const [k, v] of Object.entries(VOICE_CLIPS)) {
      const bin = Uint8Array.from(atob(v), c => c.charCodeAt(0));
      try { const buf = await ac.decodeAudioData(bin.buffer); ok++; tot += buf.duration; } catch (e) { bad.push(k); }
    }
    return { ok, bad, avg: tot / ok };
  });
  console.log(JSON.stringify(r)); await b.close();
})();
