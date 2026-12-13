// ===================================================================
//  gallery.js — «ذكرياتي»: every finished drawing and every photo, kept for good
//  (IndexedDB store 'works' in the 'kidcolor' database; a picture coloured again
//  never replaces an earlier memory, only the same picture finished in the same sitting)
// ===================================================================
const worksEl = document.getElementById('works'), workView = document.getElementById('workView'), worksBtn = document.getElementById('worksBtn');
const WORKS_MAX = 400;   // more than a year of drawings and photos (the grid shows small copies)
async function worksPut(rec) { const d = await db(); return new Promise((res, rej) => { const q = d.transaction('works', 'readwrite').objectStore('works').put(rec); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); }
async function worksAll() {
  try { const d = await db(); return await new Promise(res => { const q = d.transaction('works').objectStore('works').getAll(); q.onsuccess = () => res((q.result || []).sort((a, b) => b.t - a.t)); q.onerror = () => res([]); }); }
  catch { return []; }
}
// a small copy for the grid: hundreds of full pictures would not fit in an iPad's memory at once
async function makeThumb(blob, side = 200) {
  try {
    const bmp = await createImageBitmap(blob), k = Math.min(1, side / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise(r => c.toBlob(r, 'image/jpeg', .8));
  } catch { return null; }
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
    const rec = { kind: 'drawing', page: pg.name, t: Date.now(), blob, thumb: await makeThumb(blob) };
    if (workForPage && workForPage.page === pg.name) rec.id = workForPage.id;   // finished again in the same sitting: update it
    const fresh = !rec.id, id = await worksPut(rec); workForPage = { id, page: pg.name };
    await worksTrim(); worksFresh();
    gardenOnWork(pg, fresh);   // garden.js: a flower for every new drawing, and some drawings come alive
  } catch {}
}
// every photo from the photo room goes in too
async function worksAddPhoto(url, t) {
  try { const blob = await (await fetch(url)).blob(); await worksPut({ kind: 'photo', t: t || Date.now(), blob, thumb: await makeThumb(blob) }); await worksTrim(); worksFresh(); } catch {}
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
async function worksFresh() { const all = await worksAll(); worksBtn.classList.toggle('new', !!all.length && all[0].t > worksSeen()); easelShow(all[0]); }
// the easel on the lawn shows her real latest drawing or photo (and stays empty until there is one)
let easelUrl = null;
function easelShow(w) {
  const im = worksBtn.querySelector('.w-thumb'); if (!im) return;
  if (easelUrl) { URL.revokeObjectURL(easelUrl); easelUrl = null; }
  const b = w && (w.thumb || w.blob); if (!b) { im.style.display = 'none'; return; }
  easelUrl = URL.createObjectURL(b); im.setAttribute('href', easelUrl); im.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', easelUrl); im.style.display = '';
}
let workUrls = [], workNow = null;
function freeWorkUrls() { workUrls.forEach(u => URL.revokeObjectURL(u)); workUrls = []; }
const AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const AR_DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const monthOf = t => { const d = new Date(t); return AR_MONTHS[d.getMonth()] + ' ' + d.getFullYear(); };
const dateOf = t => { const d = new Date(t); return `${AR_DAYS[d.getDay()]} ${d.getDate()} ${AR_MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
async function openWorks() {
  const all = await worksAll(), grid = worksEl.querySelector('.wgrid');
  freeWorkUrls(); grid.innerHTML = '';
  let month = '', fixes = [];
  for (const w of all) {
    const m = monthOf(w.t);
    if (m !== month) { month = m; const h = document.createElement('div'); h.className = 'wmonth'; h.textContent = m; grid.appendChild(h); }
    if (!w.thumb) fixes.push(w);
    const u = URL.createObjectURL(w.thumb || w.blob); workUrls.push(u);
    const b = document.createElement('button'); b.className = w.kind; b.innerHTML = `<img alt="" loading="lazy" src="${u}"><span class="day">${new Date(w.t).getDate()}</span>`;
    b.onpointerdown = e => { e.preventDefault(); showWork(w); };
    grid.appendChild(b);
  }
  worksEl.querySelector('.wempty').hidden = all.length > 0;
  worksEl.querySelector('.count').textContent = all.length ? `(${all.length})` : '';
  worksEl.hidden = false; pop(800); setTimeout(() => pop(1100), 100);
  if (all.length) { try { localStorage.setItem('qamar-works-seen', String(all[0].t)); } catch {} }
  worksBtn.classList.remove('new');
  // memories saved before the small copies existed get one now, in the background
  for (const w of fixes) { const th = await makeThumb(w.blob); if (th) { w.thumb = th; try { await worksPut(w); } catch {} } }
}
function closeWorks() { worksEl.hidden = true; workView.hidden = true; freeWorkUrls(); pop(600); }
let workBig = null;
function showWork(w) {
  workNow = w; if (workBig) URL.revokeObjectURL(workBig); workBig = URL.createObjectURL(w.blob);
  workView.querySelector('img').src = workBig; workView.querySelector('.wdate').textContent = dateOf(w.t);
  workShareEl.classList.toggle('open', performance.now() < workSaveOpen);
  workView.hidden = false; pop(900);
}
worksBtn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); worksBtn.classList.remove('bump'); void worksBtn.offsetWidth; worksBtn.classList.add('bump'); setTimeout(openWorks, 160); });
worksEl.addEventListener('pointerdown', e => { if (e.target === worksEl || e.target.closest('.close')) closeWorks(); });
document.getElementById('workClose').addEventListener('click', () => { workView.hidden = true; pop(600); });
workView.addEventListener('pointerdown', e => { if (e.target === workView) { workView.hidden = true; pop(600); } });
// keep a memory outside the game (the share sheet on the iPad / phone, a download elsewhere): a grown-up's
// job, because the share sheet lists contacts. After the grown-ups' number the button stays open 2 minutes.
const workShareEl = document.getElementById('workShare');
let workSaveOpen = 0;
async function saveWorkOut() {
  if (!workNow) return;
  const r = await offerFile(workNow.blob, 'qamar-' + new Date(workNow.t).toISOString().slice(0, 10) + '.jpg');   // backup.js
  if (r === 'needtap') { workShareEl.classList.add('open'); return; }   // the iPad wants a fresh tap for its share sheet
  if (r === 'failed') star('🙈'); else if (r !== 'declined') star('💾');
}
workShareEl.addEventListener('click', () => {
  if (!workNow) return;
  if (performance.now() < workSaveOpen) { saveWorkOut(); return; }
  openGate(() => { workSaveOpen = performance.now() + 120000; workShareEl.classList.add('open'); saveWorkOut(); });
});
worksFresh();
