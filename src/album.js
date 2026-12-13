
// ===================================================================
//  album.js — the sticker album: every finished room, makeover or picture earns a sticker
//  (nothing is ever lost; the book sits on the lawn next to the house)
// ===================================================================
const STICKER_SET = ['🦄', '🌈', '⭐', '💖', '🌸', '🦋', '🍭', '👑', '🎀', '🍓', '🐱', '🐰', '🦁', '🐻', '🐼', '🐥', '🌙', '☀️', '🎈', '🧁', '🍦', '🐠', '🌺', '💎'];
const STK = loadJSON('qamar-stickers', null) || { have: [], seen: 0, extra: 0 };
function saveStk() { saveSoon('qamar-stickers', () => STK, 200); }
// stickers for discovering things (the first visit to each room, the first colour game),
// handed out once the room has finished talking
if (!STK.found) STK.found = {};
function discover(key) {
  if (STK.found[key]) return; STK.found[key] = 1; saveStk();
  let tries = 0;
  const go = () => { if ((clipBusy() || cheerShowing() || dialogOpen() || !document.getElementById('bed').hidden) && tries++ < 30) { setTimeout(go, 800); return; } earnSticker(); };
  setTimeout(go, 5200);
}
const albumBtn = document.getElementById('albumBtn'), albumEl = document.getElementById('album');
function updateAlbumBadge() {
  const n = Math.max(0, STK.have.length - STK.seen), b = albumBtn.querySelector('.badge');
  b.textContent = n ? String(n) : ''; b.hidden = !n; albumBtn.classList.toggle('new', !!n);
}
// called by every big celebration: the sticker comes once the party is over
let stkTimer = 0;
function earnStickerSoon() { clearTimeout(stkTimer); stkTimer = setTimeout(earnSticker, 4700); }
function earnSticker() {
  const left = STICKER_SET.filter(e => !STK.have.includes(e));
  let e; if (left.length) { e = left[Math.floor(Math.random() * left.length)]; STK.have.push(e); } else { e = STICKER_SET[Math.floor(Math.random() * STICKER_SET.length)]; STK.extra = (STK.extra || 0) + 1; }
  saveStk();
  // asleep: no party at bedtime, the sticker just waits in the album (its badge shows it tomorrow)
  if (!document.getElementById('bed').hidden) { updateAlbumBadge(); return; }
  showEarned(e);
}
function showEarned(e) {
  const el = document.createElement('div'); el.className = 'stk-fly'; el.innerHTML = `<span>${e}</span>`; document.body.appendChild(el);
  sfx('magic', .5) || chime(); setTimeout(() => sayClip('ستكر جديد!', 2), 300);
  const W = innerWidth, H = innerHeight, sz = Math.min(W, H) * .32;
  el.style.width = el.style.height = sz + 'px'; el.style.fontSize = sz * .5 + 'px'; el.style.left = (W - sz) / 2 + 'px'; el.style.top = (H - sz) / 2 + 'px';
  // where it flies to: the album on the lawn, or the top corner from inside a room
  const home = !homeEl.hidden, r = home ? albumBtn.getBoundingClientRect() : { left: W - sz * .3, top: 10, width: 10, height: 10 };
  const tx = r.left + r.width / 2 - W / 2, ty = r.top + r.height / 2 - H / 2;
  const a = el.animate([
    { transform: 'scale(0) rotate(-30deg)', opacity: 0 }, { transform: 'scale(1.25) rotate(8deg)', opacity: 1, offset: .2 }, { transform: 'scale(1) rotate(-4deg)', offset: .32 },
    { transform: 'scale(1.05) rotate(4deg)', offset: .5 }, { transform: 'scale(1) rotate(0deg)', offset: .62 },
    { transform: `translate(${tx}px, ${ty}px) scale(.18) rotate(20deg)`, opacity: .9 },
  ], { duration: 2600, easing: 'ease-in-out', fill: 'forwards' });
  a.onfinish = () => { el.remove(); updateAlbumBadge(); if (home) { albumBtn.classList.remove('bump'); void albumBtn.offsetWidth; albumBtn.classList.add('bump'); pop(1300); } };
}
// the album itself: two pages of sticker spots, the new ones glow
function openAlbum() {
  const book = albumEl.querySelector('.book'), fresh = STK.have.slice(STK.seen);
  book.innerHTML = [0, 1].map(pg => `<div class="pg">${STICKER_SET.slice(pg * 12, pg * 12 + 12).map((e, i) => {
    const has = STK.have.includes(e), rot = ((pg * 12 + i) * 37 % 15) - 7;
    return has ? `<button class="slot has${fresh.includes(e) ? ' fresh' : ''}" style="--r:${rot}deg"><span>${e}</span></button>` : `<button class="slot"><span>?</span></button>`;
  }).join('')}</div>`).join('');
  albumEl.querySelector('.count').textContent = `${STK.have.length} / ${STICKER_SET.length}${STK.extra ? '  ⭐×' + STK.extra : ''}`;
  albumEl.hidden = false; STK.seen = STK.have.length; saveStk(); updateAlbumBadge(); pop(800); setTimeout(() => pop(1100), 100);
  book.querySelectorAll('.slot.has').forEach(b => b.onpointerdown = ev => { ev.preventDefault(); b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig'); pop(900 + Math.random() * 500); });
}
albumBtn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); albumBtn.classList.remove('bump'); void albumBtn.offsetWidth; albumBtn.classList.add('bump'); setTimeout(openAlbum, 160); });
albumEl.addEventListener('pointerdown', e => { if (e.target === albumEl || e.target.closest('.close')) { albumEl.hidden = true; pop(600); } });
updateAlbumBadge();
