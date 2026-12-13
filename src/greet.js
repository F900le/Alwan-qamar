
// ===================================================================
//  greet.js — Lulu remembers. The first time sound can play on the home screen (the iPad lets sound
//  out only after a first touch), she greets Qamar for the time of day, or says she missed her after
//  two days away, and then points at what is really new: something that grew in the garden, or a
//  drawing not yet seen in «ذكرياتي». Only things that happened; once per opening; never in the
//  middle of the journey, a game or a dialog, and never at bedtime.
// ===================================================================
const GREET_AWAY = (() => { try { const w = +localStorage.getItem('kidcolor-when'); return w ? Date.now() - w : 0; } catch { return 0; } })();
let greetDone = false;
function greetLines() {
  const h = new Date().getHours();
  const first = GREET_AWAY > 2 * 864e5 ? 'اشتقت لك يا قمر!' : h >= 4 && h < 12 ? 'صباح الخير يا قمر!' : 'مساء الخير يا قمر!';
  const next = gardenNews ? GARDEN_SAY[gardenNews] : worksBtn.classList.contains('new') ? 'تعالي نشوف رسمتك!' : null;   // garden.js, gallery.js
  return [first, next];
}
function greetTry(tries) {
  if (greetDone) return;
  const home = document.getElementById('home');
  if (home.hidden || J.on || dialogOpen() || !document.getElementById('bed').hidden) { greetDone = true; return; }   // she is busy already: no greeting this time
  const [first, next] = greetLines();
  if (!clipBuffers[first] || performance.now() < clipEnd) { if (tries < 24) setTimeout(() => greetTry(tries + 1), 300); else greetDone = true; return; }
  greetDone = true; gardenNews = null; idleNudges = Math.max(idleNudges, 1);   // guide.js: no «يلا نلعب؟» right after
  sayChain(next ? [first, next] : [first], 2);
  if (next === 'تعالي نشوف رسمتك!') setTimeout(() => { if (!home.hidden && !dialogOpen()) ghostShow([{ ...centerOf(worksBtn) }]); }, clipBuffers[first].duration * 1000 + 300);
}
document.addEventListener('pointerup', () => { if (!greetDone) setTimeout(() => greetTry(0), 700); }, { capture: true, passive: true });
