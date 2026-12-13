// ===================================================================
//  gallery.js — «ذكرياتي»: every finished drawing and every photo, kept for good
//  (IndexedDB store 'works' in the 'kidcolor' database; a picture coloured again
//  never replaces an earlier memory, only the same picture finished in the same sitting)
// ===================================================================
const worksEl = document.getElementById('works'), workView = document.getElementById('workView'), worksBtn = document.getElementById('worksBtn');
const WORKS_MAX = 60;
async function worksPut(rec) { const d = await db(); return new Promise((res, rej) => { const q = d.transaction('works', 'readwrite').objectStore('works').put(rec); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); }
async function worksAll() {
  try { const d = await db(); return await new Promise(res => { const q = d.transaction('works').objectStore('works').getAll(); q.onsuccess = () => res((q.result || []).sort((a, b) => b.t - a.t)); q.onerror = () => res([]); }); }
  catch { return []; }
}
async function worksTrim() {
  const all = await worksAll(); if (all.length <= WORKS_MAX) return;
  try { const d = await db(), st = d.transaction('works', 'readwrite').objectStore('works'); all.slice(WORKS_MAX).forEach(w => st.delete(w.id)); } catch {}
}
// the colouring page as it looks now (her colours under the black lines, without the example box)
async function saveWork() {
  try {
    const pg = PAGES[page], lines = pg.shapes.length > 0, sw = lines ? 1240 : W, k = .5;
    const out = document.createElement('canvas'); out.width = Math.round(sw * k); out.height = Math.round(H * k);
    const c = out.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, out.width, out.height);
    c.drawImage(paint, 0, 0, sw, H, 0, 0, out.width, out.height);
    if (lines) c.drawImage(overlay, 0, 0, sw, H, 0, 0, out.width, out.height);
    const blob = await new Promise(r => out.toBlob(r, 'image/jpeg', .85)); if (!blob) return;
    const rec = { kind: 'drawing', page: pg.name, t: Date.now(), blob };
    if (workForPage && workForPage.page === pg.name) rec.id = workForPage.id;   // finished again in the same sitting: update it
    const id = await worksPut(rec); workForPage = { id, page: pg.name };
    await worksTrim(); worksFresh();
  } catch {}
}
// every photo from the photo room goes in too
async function worksAddPhoto(url, t) {
  try { const blob = await (await fetch(url)).blob(); await worksPut({ kind: 'photo', t: t || Date.now(), blob }); await worksTrim(); worksFresh(); } catch {}
}
// photos taken before «ذكرياتي» existed join it once
(async function worksMigrate() {
  let done = false; try { done = localStorage.getItem('qamar-works-mig') === '1'; } catch {}
  if (done) return;
  for (const e of (P.album || []).slice().reverse()) await worksAddPhoto(e.url, e.t);
  try { localStorage.setItem('qamar-works-mig', '1'); } catch {}
})();
// the frame on the lawn glows when there is something new to see
function worksSeen() { try { return +localStorage.getItem('qamar-works-seen') || 0; } catch { return 0; } }
async function worksFresh() { const all = await worksAll(); worksBtn.classList.toggle('new', !!all.length && all[0].t > worksSeen()); }
let workUrls = [], workNow = null;
function freeWorkUrls() { workUrls.forEach(u => URL.revokeObjectURL(u)); workUrls = []; }
async function openWorks() {
  const all = await worksAll(), grid = worksEl.querySelector('.wgrid');
  freeWorkUrls(); grid.innerHTML = '';
  for (const w of all) {
    const u = URL.createObjectURL(w.blob); workUrls.push(u);
    const b = document.createElement('button'); b.className = w.kind; b.innerHTML = `<img alt="" src="${u}">`;
    b.onpointerdown = e => { e.preventDefault(); showWork(w, u); };
    grid.appendChild(b);
  }
  worksEl.querySelector('.wempty').hidden = all.length > 0;
  worksEl.querySelector('.count').textContent = all.length ? `(${all.length})` : '';
  worksEl.hidden = false; pop(800); setTimeout(() => pop(1100), 100);
  if (all.length) { try { localStorage.setItem('qamar-works-seen', String(all[0].t)); } catch {} }
  worksBtn.classList.remove('new');
}
function closeWorks() { worksEl.hidden = true; workView.hidden = true; freeWorkUrls(); pop(600); }
function showWork(w, u) { workNow = w; workView.querySelector('img').src = u; workView.hidden = false; pop(900); }
worksBtn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); worksBtn.classList.remove('bump'); void worksBtn.offsetWidth; worksBtn.classList.add('bump'); setTimeout(openWorks, 160); });
worksEl.addEventListener('pointerdown', e => { if (e.target === worksEl || e.target.closest('.close')) closeWorks(); });
document.getElementById('workClose').addEventListener('click', () => { workView.hidden = true; pop(600); });
workView.addEventListener('pointerdown', e => { if (e.target === workView) { workView.hidden = true; pop(600); } });
// keep a memory outside the game: the share sheet on the iPad / phone, a download elsewhere
document.getElementById('workShare').addEventListener('click', async () => {
  if (!workNow) return;
  const r = await offerFile(workNow.blob, 'qamar-' + new Date(workNow.t).toISOString().slice(0, 10) + '.jpg');   // backup.js
  if (r === 'failed') star('🙈'); else if (r !== 'declined') star('💾');
});
worksFresh();
