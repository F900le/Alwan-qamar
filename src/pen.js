// The pen, the same in every place where she draws. Its tip colours, and the harder it is pressed the wider the line; its other end rubs out;
// the button on its side changes the size: thin, middle, wide. A finger draws with that size too. One size for the whole game.
import { E, PEN, fingers, loops, clamp } from './engine.js'; import { SAVE, save } from './save.js'; import { named, note } from './audio.js';
export const SIZE = [.5, 1, 1.85]; const $ = s => document.getElementById(s);
export const size = () => SAVE.size === undefined ? 1 : SAVE.size;
export const wide = p => SIZE[size()] * (p && p.pen ? .35 + 1.3 * p.pr : 1) * (p && p.er ? 2.2 : 1); // times the width that the place draws with
export function setSize(i, o = {}) { SAVE.size = i; save(); note(72 + i * 5, .5, 0, 'soft'); if (E.scene && E.scene.sized) E.scene.sized(i); badge(o.p); if (!o.mute) named('s_' + i); }
let last = -1e4; export function side(p) { // the button on the side of the pen
  const n = performance.now(); if (n - last < 350) return; last = n; const s = E.scene; if (!s || !s.nib || !s.nib()) return; setSize((size() + 1) % SIZE.length, { p }); }
// the size, seen for a moment above the pen: a white drop with a dot as wide as the line
let bt = 0; function badge(p) { const b = $('nib'), h = p || E.hover || E.lastPen || { x: E.W / 2, y: E.H * .4 }, n = E.scene.nib(h) || E.scene.nib() || { d: 20, c: '#FF5C9E' }, d = clamp(n.d, 5, 96); b.style.setProperty('--d', d + 'px'); b.style.setProperty('--c', n.c); const w = 132; b.style.left = clamp(h.x, w * .6, E.W - w * .6) + 'px'; b.style.top = (h.y > 210 ? h.y - 118 : h.y + 118) + 'px'; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); bt = 1.1; }
// while the pen is in the air near the glass: a ring that shows where it will land, how wide the line is and its colour
let shown = ''; function ring(dt) {
  if (bt > 0 && (bt -= dt) <= 0) $('nib').classList.remove('on'); let h = E.hover, r = $('ring'); if (h && (h.touch || (!h.pen && !(E.scene && E.scene.mouse)) || E.block)) h = null; for (const p of fingers.values()) if (p.pen) { E.lastPen = { x: p.x, y: p.y }; if (p.er) h = { x: p.x, y: p.y, er: 1, pen: 1 }; }
  if (h && h.pen) E.lastPen = { x: h.x, y: h.y }; const n = h && E.scene && E.scene.nib ? E.scene.nib(h) : null, k = n ? (n.er ? 'er' : 'on') : ''; if (k !== shown) { shown = k; r.className = k; } if (!n) return; const d = Math.max(9, n.d); r.style.width = r.style.height = d + 'px'; r.style.transform = `translate(${h.x - d / 2}px,${h.y - d / 2}px)`; if (n.c) r.style.setProperty('--c', n.c);
}
// On the laptop a small helper starts with the game (pc/launch.ps1). It hears the side button also while the pen is in the air, which a page cannot.
// While it says that the button is held (PEN.held), the page's own news of the same press is not counted again.
export const HELPER = 'http://127.0.0.1:47321';
export function initPen() { E.onSide = p => { if (!PEN.held) side(p); }; loops.push(ring); if (location.protocol !== 'file:' && !/[?&]helper/.test(location.search)) return; if (!window.EventSource) return;
  const hear = e => { const m = e.data; if (m === 'side') { PEN.held = 1; PEN.at = performance.now(); side(); } else if (m === 'free') PEN.held = 0; else if (m === 'end') { PEN.inv = 1; for (const p of fingers.values()) if (p.pen && !p.er) { p.er = true; if (E.scene.flip) E.scene.flip(p); } } else if (m === 'tip') PEN.inv = 0; if (E.hover) E.hover.er = PEN.inv; };
  const link = () => { const es = new EventSource(HELPER + '/pen'); es.onmessage = hear; es.onerror = () => { PEN.held = PEN.inv = 0; if (es.readyState === 2) setTimeout(link, 2500); }; }; link(); }
