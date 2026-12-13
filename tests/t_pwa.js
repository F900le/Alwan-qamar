// The installable app: on a secure address the page links its manifest and icons, registers the
// service worker, and opens again with the network switched off. From a file it does none of this.
const { chromium } = require('playwright-core');
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const SITE = process.env.SITE || 'http://localhost:8765/';
(async () => {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-proxy-server'] });
  const ctx = await b.newContext({ viewport: { width: 1180, height: 820 } }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(SITE); await p.waitForTimeout(1500);
  const R = {};
  R.links = await p.evaluate(() => [...document.querySelectorAll('link[rel="manifest"], link[rel="apple-touch-icon"], link[rel="icon"]')].map(l => l.rel + '=' + l.getAttribute('href')));
  R.sw = await p.evaluate(async () => { const r = await navigator.serviceWorker.ready; return { scope: r.scope, active: !!r.active }; });
  await p.waitForTimeout(800);
  R.cached = await p.evaluate(async () => { const ks = await caches.keys(); const c = await caches.open(ks[0]); return { cache: ks, files: (await c.keys()).map(r => new URL(r.url).pathname) }; });
  R.manifest = await p.evaluate(async () => (await (await fetch('manifest.webmanifest')).json()).name);
  await ctx.setOffline(true);
  await p.reload(); await p.waitForTimeout(1500);
  R.offline = await p.evaluate(() => ({ title: document.title, home: !document.getElementById('home').hidden }));
  await ctx.setOffline(false);
  // a file:// page stays plain
  const q = await ctx.newPage(); await q.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await q.waitForTimeout(800);
  R.fileLinks = await q.evaluate(() => document.querySelectorAll('link[rel="manifest"]').length);
  R.errs = errs; console.log(JSON.stringify(R, null, 1)); await b.close();
})();
