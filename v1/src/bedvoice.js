
// ===================================================================
//  bedvoice.js — «حكاية النوم بصوتكم»: in the parents corner a parent records a short story or a
//  goodnight message (up to 4 minutes); at bedtime it plays after Lulu's «تصبحين على خير», then
//  the music box. Kept in IndexedDB ('pages', key 'voice:bedtime') so it travels in the backup.
//  The microphone works from the game's own address (GitHub Pages / the installed app), not inside
//  the claude.ai viewer.
// ===================================================================
const BV_KEY = 'voice:bedtime', BV_MAX = 240;
const bvRecBtn = document.getElementById('bvRec'), bvPlayBtn = document.getElementById('bvPlay'), bvDelBtn = document.getElementById('bvDel'), bvMsg = document.getElementById('bvMsg');
let bvRec = null, bvChunks = [], bvT0 = 0, bvTick = 0, bvStream = null, bvSrc = null;
const bvMeta = () => { try { return JSON.parse(localStorage.getItem('qamar-bedvoice') || 'null'); } catch { return null; } };
const bvTime = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function bvSay(text, err) { bvMsg.textContent = text; bvMsg.classList.toggle('err', !!err); }
function bvShow() {
  const m = bvMeta();
  bvPlayBtn.disabled = bvDelBtn.disabled = !m;
  bvSay(m ? `✓ محفوظة (${bvTime(m.s)}): تسمعها قمر في شاشة النوم بعد «تصبحين على خير».` : 'سجّل حكاية أو كلمة قبل النوم، وتسمعها قمر في شاشة النوم.');
}
async function bvBuffer() {
  const b = await dbGet(BV_KEY), a = audio(); if (!b || !a) return null;
  const ab = await b.arrayBuffer();
  return new Promise(res => { try { a.decodeAudioData(ab, res, () => res(null)); } catch { res(null); } });
}
function bvStop() { try { if (bvSrc) bvSrc.stop(); } catch {} bvSrc = null; bvPlayBtn.textContent = 'سماع'; }
// plays the recording through the sound engine (already awake after the first touch); false if there is none
async function bvPlayNow(onEnd) {
  if (MUTED) return false;
  const buf = await bvBuffer(); if (!buf) return false;
  bvStop(); const a = audio(), s = a.createBufferSource(), g = a.createGain(); g.gain.value = 1.5; s.buffer = buf; s.connect(g).connect(a.destination);
  s.onended = () => { if (bvSrc === s) { bvSrc = null; bvPlayBtn.textContent = 'سماع'; } onEnd && onEnd(); };
  s.start(); bvSrc = s; return true;
}
async function bvStart() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { bvSay('التسجيل ما يشتغل على هذا المتصفح.', true); return; }
  try { bvStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
  catch { bvSay(window.self !== window.top ? 'التسجيل يشتغل من رابط GitHub أو من التطبيق المثبّت على الشاشة الرئيسية.' : 'ما قدرت أفتح المايك. اسمح للمتصفح يستخدم المايك وجرّب مرة ثانية.', true); return; }
  bvStop();
  const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
  try { bvRec = new MediaRecorder(bvStream, type ? { mimeType: type } : undefined); } catch { bvRec = new MediaRecorder(bvStream); }
  bvChunks = [];
  bvRec.ondataavailable = e => { if (e.data && e.data.size) bvChunks.push(e.data); };
  bvRec.onstop = async () => {
    clearInterval(bvTick); bvStream.getTracks().forEach(t => t.stop());
    const rec = bvRec; bvRec = null; bvRecBtn.textContent = 'تسجيل'; bvRecBtn.classList.remove('on');
    const secs = (performance.now() - bvT0) / 1000, blob = new Blob(bvChunks, { type: rec.mimeType || type || 'audio/mp4' });
    if (secs < 1.5 || !blob.size) { bvSay('التسجيل قصير، جرّب مرة ثانية.', true); return; }
    await dbPut(BV_KEY, blob);
    try { localStorage.setItem('qamar-bedvoice', JSON.stringify({ s: Math.round(secs), t: Date.now() })); } catch {}
    bvShow();
  };
  bvRec.start(1000); bvT0 = performance.now(); bvRecBtn.textContent = 'إيقاف'; bvRecBtn.classList.add('on');
  const tick = () => { const s = (performance.now() - bvT0) / 1000; bvSay(`⏺ يسجّل… ${bvTime(s)} (بالكثير ${bvTime(BV_MAX)})`); if (s >= BV_MAX && bvRec) bvRec.stop(); };
  tick(); bvTick = setInterval(tick, 500);
}
bvRecBtn.addEventListener('click', () => { if (bvRec) bvRec.stop(); else bvStart(); });
bvPlayBtn.addEventListener('click', async () => {
  if (bvSrc) { bvStop(); return; }
  if (await bvPlayNow()) bvPlayBtn.textContent = 'إيقاف';
});
bvDelBtn.addEventListener('click', async () => {
  bvStop();
  try { const d = await db(); await idbDo(d, 'pages', st => st.delete(BV_KEY)); } catch {}   // backup.js
  try { localStorage.removeItem('qamar-bedvoice'); } catch {}
  bvShow();
});
// leaving the parents corner stops a recording or a preview
document.getElementById('parentsOk').addEventListener('click', () => { if (bvRec) bvRec.stop(); bvStop(); });
bvShow();
