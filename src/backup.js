// ===================================================================
//  backup.js — the parents' backup: everything Qamar made (drawings, «ذكرياتي», stickers,
//  looks, the photos of Mum and Dad, settings) into one .json file, and back again.
//  Also the one way this page hands a file out: the claude.ai artifact's downloads capability
//  when it runs there, the share sheet on a phone or iPad, a plain download elsewhere.
// ===================================================================
const OURS = /^(qamar-|kidcolor-)/;
let dlNs; // the artifact's downloads namespace: undefined = not asked yet, null = not available
async function artifactDownloads() {
  if (dlNs !== undefined) return dlNs;
  if (!(window.claude && typeof window.claude.use === 'function')) return (dlNs = null);
  try { const ns = await Promise.race([window.claude.use('downloads'), new Promise(r => setTimeout(() => r(undefined), 6000))]); if (ns !== undefined) dlNs = ns; return ns || null; }
  catch { return (dlNs = null); }
}
if (window.claude && typeof window.claude.use === 'function') setTimeout(artifactDownloads, 0);   // ask early, the answer can be slow
// hand a file to the person: 'saved', 'shared', 'downloaded', 'declined' or 'failed'
async function offerFile(blob, filename) {
  const ns = await artifactDownloads();
  if (ns) {
    try { await ns.save({ filename, data: blob }); return 'saved'; }
    catch (e) { if (e && e.code === 'declined') return 'declined'; if (e && e.code === 'rate_limited') return 'failed'; }
  }
  const file = new File([blob], filename, { type: blob.type || 'application/octet-stream' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: filename }); return 'shared'; }
    catch (e) { if (e && e.name === 'AbortError') return 'declined'; if (e && e.name === 'NotAllowedError' && window.self === window.top) return 'needtap'; }
  }
  if (window.self !== window.top) return 'failed';   // inside a frame that may not download: say so instead of failing silently
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 5000);
  return 'downloaded';
}
const blobToDataURL = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(b); });
const dataURLToBlob = async u => (await fetch(u)).blob();
function idbEntries(d, store) { return new Promise(res => { const out = []; const q = d.transaction(store).objectStore(store).openCursor(); q.onsuccess = () => { const c = q.result; if (c) { out.push({ key: c.key, value: c.value }); c.continue(); } else res(out); }; q.onerror = () => res(out); }); }
function idbDo(d, store, f) { return new Promise((res, rej) => { const tx = d.transaction(store, 'readwrite'); f(tx.objectStore(store)); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error); }); }
const bkMsg = document.getElementById('bkMsg'), bkFile = document.getElementById('bkFile');
function bkSay(text, err) { bkMsg.textContent = text; bkMsg.classList.toggle('err', !!err); }
let bkBusy = false;
async function exportBackup() {
  if (bkBusy) return; bkBusy = true; bkSay('… جاري تجهيز النسخة');
  try {
    await flushSave();
    const data = { app: 'alwan-qamar', v: 1, t: Date.now(), ls: {}, pages: {}, works: [] };
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (OURS.test(k)) data.ls[k] = localStorage.getItem(k); }
    const d = await db();
    for (const { key, value } of await idbEntries(d, 'pages')) if (value) data.pages[key] = await blobToDataURL(value);
    for (const w of await worksAll()) data.works.push({ kind: w.kind, page: w.page || null, t: w.t, blob: await blobToDataURL(w.blob) });
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const name = 'qamar-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    // the iPad / phone share sheet only opens straight from a tap, and gathering the pictures takes
    // a moment, so there the file waits for a second tap on «حفظ الملف»
    const ns = await artifactDownloads();
    if (!ns && matchMedia('(pointer: coarse)').matches && window.self === window.top && navigator.canShare) bkOfferSave(blob, name);
    else bkReport(await offerFile(blob, name), blob, name);
  } catch (e) { bkSay('صار خطأ أثناء التصدير.', true); }
  bkBusy = false;
}
const bkSize = blob => blob.size < 1048576 ? 'أقل من ١ ميجا' : Math.round(blob.size / 1048576) + ' ميجا';
function bkReport(r, blob, name) {
  if (r === 'needtap') { bkOfferSave(blob, name); return; }
  if (r === 'failed') bkSay('ما قدرت أحفظ الملف هنا. افتح اللعبة من رابط GitHub أو من اللابتوب وجرّب مرة ثانية.', true);
  else if (r === 'declined') bkSay('');
  else bkSay(`✓ النسخة جاهزة (${bkSize(blob)}): ${name}`);
}
function bkOfferSave(blob, name) {
  bkMsg.classList.remove('err'); bkMsg.textContent = '';
  const p = document.createElement('div'); p.textContent = `النسخة جاهزة (${bkSize(blob)}). اضغط «حفظ الملف» واختر «حفظ في الملفات»:`;
  const row = document.createElement('div'); row.className = 'seg'; row.style.marginTop = '8px';
  const save = document.createElement('button'); save.id = 'bkSave'; save.textContent = '💾 حفظ الملف';
  save.addEventListener('click', async () => bkReport(await offerFile(blob, name), blob, name));
  row.append(save); bkMsg.append(p, row);
}
async function restoreBackup(data) {
  bkBusy = true; bkSay('… جاري الاسترجاع');
  try {
    // nothing pending may overwrite the restored state on the way out
    Object.values(saveTimers).forEach(clearTimeout); clearTimeout(saveTimer); saveTimer = null;
    const mine = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (OURS.test(k)) mine.push(k); }
    mine.forEach(k => localStorage.removeItem(k));
    for (const [k, v] of Object.entries(data.ls || {})) if (OURS.test(k) && typeof v === 'string') localStorage.setItem(k, v);
    const d = await db();
    const pages = []; for (const [k, u] of Object.entries(data.pages || {})) pages.push([k, await dataURLToBlob(u)]);
    const works = []; for (const w of data.works || []) works.push({ kind: w.kind === 'photo' ? 'photo' : 'drawing', page: w.page || undefined, t: +w.t || Date.now(), blob: await dataURLToBlob(w.blob) });
    await idbDo(d, 'pages', st => { st.clear(); pages.forEach(([k, b]) => st.put(b, k)); });
    await idbDo(d, 'works', st => { st.clear(); works.forEach(w => st.put(w)); });
    bkSay('✓ رجعت النسخة. اللعبة تفتح من جديد…');
    setTimeout(() => location.reload(), 900);
  } catch (e) { bkBusy = false; bkSay('ما قدرت أسترجع النسخة. تأكد إن الملف صحيح.', true); }
}
function askRestore(data) {
  const when = new Date(data.t || Date.now()).toLocaleDateString('ar-SA-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' });
  bkMsg.classList.remove('err'); bkMsg.textContent = '';
  const p = document.createElement('div'); p.textContent = `تقدم قمر الحالي بيتبدل بالنسخة المحفوظة بتاريخ ${when}. متأكد؟`;
  const row = document.createElement('div'); row.className = 'seg'; row.style.marginTop = '8px';
  const yes = document.createElement('button'); yes.textContent = 'استرجاع'; yes.addEventListener('click', () => restoreBackup(data));
  const no = document.createElement('button'); no.textContent = 'إلغاء'; no.addEventListener('click', () => bkSay(''));
  row.append(yes, no); bkMsg.append(p, row);
}
document.getElementById('bkExport').addEventListener('click', exportBackup);
document.getElementById('bkImport').addEventListener('click', () => { if (bkBusy) return; bkFile.value = ''; bkFile.click(); });
bkFile.addEventListener('change', async () => {
  const f = bkFile.files && bkFile.files[0]; if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (!data || data.app !== 'alwan-qamar' || !data.ls) throw new Error('not ours');
    askRestore(data);
  } catch { bkSay('هذا الملف مو نسخة احتياطية من «ألوان قمر».', true); }
});
