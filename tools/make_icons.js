// Renders tools/app-icon.svg into the app icons the game installs with (src/app-icons/).
// usage: node tools/make_icons.js   (needs playwright-core and Chromium; CHROME=/path/to/chrome)
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');
(async () => {
  const svg = fs.readFileSync(path.join(__dirname, 'app-icon.svg'), 'utf8');
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
  for (const size of [180, 192, 512]) {
    const p = await b.newPage({ viewport: { width: size, height: size } });
    await p.setContent(`<html><body style="margin:0">${svg.replace('width="1024" height="1024"', `width="${size}" height="${size}"`)}</body></html>`);
    await p.screenshot({ path: path.join(__dirname, '..', 'src', 'app-icons', `icon-${size}.png`), omitBackground: false });
    await p.close();
  }
  await b.close();
})();
