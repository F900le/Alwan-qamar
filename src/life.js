
// ===================================================================
//  life.js — the girl is alive: she blinks, her eyes follow Qamar's finger, she giggles when
//  tickled, shivers under the water, closes her eyes for shampoo and eyeshadow, pouts for the
//  lipstick, sometimes sneezes from the blush powder, twirls in a new dress, hops in new shoes
//  (sounds here are stand-ins until the real recordings come)
// ===================================================================
const LIFE = {
  blinkAt: -1e9, nextBlink: performance.now() + 2200,
  look: { x: 0, y: 0 }, lookT: { x: 0, y: 0 }, lookUntil: 0, lookSetAt: -1e9, backKicked: true, nextWander: performance.now() + 3000, lastT: 0,
  eyes: null, eyesUntil: 0, mouth: null, mouthUntil: 0, brow: 0, browUntil: 0,
  fx: null, fxAt: 0, fxDur: 0, waveUntil: 0, busyUntil: 0, pose: false,
  cool: {},
};
function lifeHold(ms) { LIFE.busyUntil = Math.max(LIFE.busyUntil, performance.now() + ms + 140); }
function lifeEyes(kind, ms) { LIFE.eyes = kind; LIFE.eyesUntil = performance.now() + ms; lifeHold(ms); }
// eyes that close only if no stronger reaction is showing
function lifeEyesSoft(kind, ms) { if (LIFE.eyes && performance.now() < LIFE.eyesUntil && LIFE.eyes !== kind) return; lifeEyes(kind, ms); }
function lifeMouth(kind, ms) { LIFE.mouth = kind; LIFE.mouthUntil = performance.now() + ms; lifeHold(ms); }
function lifeFx(kind, ms) { LIFE.fx = kind; LIFE.fxAt = performance.now(); LIFE.fxDur = ms; lifeHold(ms); }
function lifeWave(ms) { LIFE.waveUntil = performance.now() + ms; lifeHold(ms); }
// a reaction may not repeat too fast
function lifeReady(key, ms) { const t = performance.now(); if (t < (LIFE.cool[key] || 0)) return false; LIFE.cool[key] = t + ms; return true; }
function lifeKick() { if (typeof screenNow !== 'function') return; if (screenNow() === 'home') { if (!homeRaf && !homeEl.hidden) homeRaf = requestAnimationFrame(drawHomeGirl); } else redraw(); }

// ---------- the stand-in sounds ----------
function lifeSound(name) {
  if (sfx(name, .8)) return;
  const a = audio(); if (!a || MUTED) return; const t0 = a.currentTime;
  const out = (g) => g.connect(a.destination);
  if (name === 'brr') {           // teeth chattering
    const o = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
    o.type = 'sawtooth'; o.frequency.value = 210; f.type = 'lowpass'; f.frequency.value = 1300;
    lfo.type = 'square'; lfo.frequency.value = 24; lg.gain.value = .05; lfo.connect(lg).connect(g.gain);
    g.gain.setValueAtTime(.05, t0); g.gain.linearRampToValueAtTime(0, t0 + .6);
    o.connect(f).connect(g); out(g); o.start(t0); lfo.start(t0); o.stop(t0 + .62); lfo.stop(t0 + .62);
  } else if (name === 'sneeze') {  // "ha… tchoo!"
    const o = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(300, t0); o.frequency.linearRampToValueAtTime(390, t0 + .32); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 2;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.12, t0 + .08); g.gain.linearRampToValueAtTime(0, t0 + .36);
    o.connect(f).connect(g); out(g); o.start(t0); o.stop(t0 + .38);
    const n = a.sampleRate * .22, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.5);
    const s = a.createBufferSource(), nf = a.createBiquadFilter(), ng = a.createGain(); s.buffer = buf; nf.type = 'bandpass'; nf.frequency.value = 3400; nf.Q.value = .9; ng.gain.value = .45;
    s.connect(nf).connect(ng); out(ng); s.start(t0 + .52);
  } else if (name === 'boing') {   // a little hop
    const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(260, t0); o.frequency.exponentialRampToValueAtTime(760, t0 + .16); o.frequency.exponentialRampToValueAtTime(420, t0 + .3);
    g.gain.setValueAtTime(.14, t0); g.gain.linearRampToValueAtTime(0, t0 + .32); o.connect(g); out(g); o.start(t0); o.stop(t0 + .34);
  } else if (name === 'twirl') { sfx('sparkle', .55) || chime(); }
}

// ---------- named reactions ----------
function lifeReact(kind) {
  const t = performance.now();
  if (kind === 'giggle') { if (!lifeReady('giggle', 1100)) return; lifeEyes('happy', 950); lifeMouth('laugh', 950); lifeFx('giggle', 800); if (!sfx('giggle', .7)) { pop(780); setTimeout(() => pop(1040), 100); } }
  else if (kind === 'shiver') { if (!lifeReady('shiver', 6000)) return; lifeEyes('squeeze', 900); lifeMouth('brr', 900); lifeFx('shiver', 900); lifeSound('brr'); }
  else if (kind === 'wow') { lifeMouth('o', 750); LIFE.brow = -10; LIFE.browUntil = t + 750; lifeFx('nod', 500); }
  else if (kind === 'happy') { lifeEyes('happy', 800); lifeMouth('laugh', 650); lifeFx('nod', 600); }
  else if (kind === 'pout') { lifeMouth('pout', 900); lifeEyes('closed', 700); }
  else if (kind === 'flutter') { [0, 230, 460].forEach(d => setTimeout(() => { LIFE.blinkAt = performance.now(); lifeHold(200); lifeKick(); }, d)); }
  else if (kind === 'twirl') { lifeFx('twirl', 720); lifeEyes('happy', 900); lifeSound('twirl'); }
  else if (kind === 'hop') { lifeFx('hop', 560); lifeEyes('happy', 700); lifeMouth('laugh', 600); lifeSound('boing'); }
  else if (kind === 'wave') { if (!lifeReady('wave', 1200)) return; lifeWave(1500); lifeEyes('happy', 800); lifeMouth('laugh', 800); if (!sfx('giggle', .6)) pop(900); }
  else if (kind === 'wiggle') { if (!lifeReady('wiggle', 1200)) return; lifeFx('wiggle', 760); if (!sfx('giggle', .6)) { pop(780); setTimeout(() => pop(1040), 100); } }
  else if (kind === 'sneeze') {
    if (!lifeReady('sneeze', 9000)) return;
    lifeEyes('squeeze', 560); lifeMouth('ah', 560); LIFE.brow = -12; LIFE.browUntil = t + 560; lifeFx('sneeze', 980); lifeSound('sneeze');
    setTimeout(() => { lifeEyes('squeeze', 380); lifeMouth('o', 380); if (window.lifePuff) lifePuff(); }, 540);
    setTimeout(() => { lifeEyes('happy', 700); lifeMouth('laugh', 700); }, 1000);
    setTimeout(() => { if (typeof sayClip === 'function') sayClip('يرحمك الله!', 2); }, 1300);
  }
  lifeKick();
}

// ---------- where she looks ----------
function lifeLook(dx, dy, ms = 1500) {
  const d = Math.hypot(dx, dy), k = d > 1 ? 1 / d : 1;
  LIFE.lookT = { x: dx * k, y: dy * k }; LIFE.lookUntil = performance.now() + ms; LIFE.lookSetAt = performance.now(); LIFE.backKicked = false; LIFE.nextWander = LIFE.lookUntil + 2500 + Math.random() * 3000; lifeKick();
}
// a point on the salon board (page units): from her eyes in this room
const EYES_AT = { hair: [600, 432, 380], makeup: [600, 403, 420], clothes: [600, 203, 330], photo: [600, 214, 330] };
function lifeLookPage(x, y) { const e = EYES_AT[roomId]; if (e) lifeLook((x - e[0]) / e[2], (y - e[1]) / e[2]); }
// a point on the screen, seen by the girl on the home screen
function homeLookAt(cx, cy) {
  const r = homeGirlCv.getBoundingClientRect(); if (!r.width) return;
  const ex = r.left + r.width / 2, ey = r.top + r.height * .26, k = r.height * .55;
  lifeLook((cx - ex) / k, (cy - ey) / k, 1800);
}

// ---------- swinging hair: a little spring for each side, pushed by the comb, the dryer and the head ----------
const SWAY = { l: { x: 0, v: 0 }, r: { x: 0, v: 0 }, fl: 0, pushUntil: 0, head: 0 };
function swayStep(t, dt, head) {
  const dh = head - SWAY.head; SWAY.head = head;
  const wind = t < SWAY.pushUntil;
  for (const sd of ['l', 'r']) {
    const S = SWAY[sd];
    let f = -0.00009 * S.x - 0.0042 * S.v;
    if (wind) f += 0.0032 * (.55 + .9 * Math.random());
    S.v += f * dt; S.x += S.v * dt - dh * .55;
    S.x = Math.max(-70, Math.min(70, S.x));
  }
  SWAY.fl = Math.max(0, SWAY.fl - dt / 900);
}
function swayBusy() { return Math.abs(SWAY.l.x) + Math.abs(SWAY.r.x) > .6 || Math.abs(SWAY.l.v) + Math.abs(SWAY.r.v) > .003 || SWAY.fl > 0 || performance.now() < SWAY.pushUntil; }
function swayComb(side, dx) { const S = SWAY[side]; S.x = Math.max(-60, Math.min(60, S.x + dx * .65)); S.v *= .4; lifeHold(250); }
function swayWind() { SWAY.pushUntil = performance.now() + 140; SWAY.fl = 1; lifeHold(250); }

// ---------- what to draw this frame ----------
function lifeBusy(t) {
  const L = LIFE;
  // frames only while something moves: a blink, a reaction, the eyes turning to a point or back
  return t < L.busyUntil || t - L.blinkAt < 200 || t - L.lookSetAt < 440 || (t > L.lookUntil && t - L.lookUntil < 440) || swayBusy();
}
function lifeState(t) {
  const L = LIFE, dt = Math.min(60, Math.max(0, t - (L.lastT || t))); L.lastT = t;
  if (t > L.lookUntil) L.lookT = { x: 0, y: 0 };
  const k = Math.min(1, dt / 70); L.look.x += (L.lookT.x - L.look.x) * k; L.look.y += (L.lookT.y - L.look.y) * k;
  let eyes = 'open', open = 1;
  if (!L.pose) {
    if (L.eyes && t < L.eyesUntil) eyes = L.eyes;
    else { const b = t - L.blinkAt; if (b >= 0 && b < 160) open = Math.abs(1 - b / 80); }
  }
  const mouth = L.pose ? 'laugh' : (L.mouth && t < L.mouthUntil ? L.mouth : null);
  let dx = 0, dy = 0, rot = 0, sx = 1, sy = 1;
  if (L.fx && t < L.fxAt + L.fxDur) {
    const u = (t - L.fxAt) / L.fxDur, fade = 1 - u;
    if (L.fx === 'giggle') { dy = -Math.abs(Math.sin(u * Math.PI * 4)) * 12 * fade; rot = Math.sin(u * Math.PI * 4) * .025 * fade; }
    else if (L.fx === 'shiver') { dx = Math.sin(t * .11) * 5 * fade; rot = Math.sin(t * .13) * .012 * fade; }
    else if (L.fx === 'nod') { rot = Math.sin(u * Math.PI * 2) * .035; dy = -Math.sin(u * Math.PI) * 6; }
    else if (L.fx === 'sneeze') { if (u < .55) { const w = u / .55; rot = -.07 * w; dy = -10 * w; } else { const w = (u - .55) / .45; rot = .06 * (1 - w) * Math.cos(w * 3); dy = 14 * (1 - w); sy = 1 - .04 * (1 - w); } }
    else if (L.fx === 'twirl') { sx = Math.cos(u * Math.PI * 2); if (Math.abs(sx) < .08) sx = sx < 0 ? -.08 : .08; dy = -Math.sin(u * Math.PI) * 26; }
    else if (L.fx === 'sway') { rot = Math.sin(u * Math.PI * 4) * .09 * (1 - u * .4); dx = Math.sin(u * Math.PI * 4) * 16; }
    else if (L.fx === 'hop') { dy = -Math.sin(u * Math.PI) * 60; sy = u < .15 ? 1 - u : u > .85 ? 1 - (1 - u) : 1; }
  }
  if (L.groove) { const b = t / 300 * Math.PI; dy -= Math.abs(Math.sin(b)) * 10; rot += Math.sin(b) * .02; }
  const brow = t < L.browUntil ? L.brow : 0;
  swayStep(t, dt, dx + rot * 380);
  return { eyes, open, lx: L.look.x, ly: L.look.y, mouth, dx, dy, rot, sx, sy, brow, wave: t < L.waveUntil };
}
// the hand in the nail room gives a little wiggle when tickled
function lifeHandAngle(t) { const L = LIFE; if (L.fx !== 'wiggle' || t > L.fxAt + L.fxDur) return 0; const u = (t - L.fxAt) / L.fxDur; return Math.sin(u * Math.PI * 5) * .035 * (1 - u); }
// a puff of blush powder when she sneezes (makeup room)
function lifePuff() {
  if (roomId !== 'makeup') return; const t0 = performance.now(), [x, y] = [MTX + MOUTH[0] * MZ, MTY + (MOUTH[1] - 40) * MZ];
  const col = G.face.blushColor || '#F48FB1';
  for (let i = 0; i < 16; i++) { const a = Math.random() * Math.PI * 2, v = 1 + Math.random() * 2.4; sParts.push({ k: 'dust', x: x + Math.cos(a) * 30, y: y + Math.sin(a) * 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .5, r: 14 + Math.random() * 22, t0, life: 1000, c: col }); }
  redraw();
}

// ---------- blinking and looking around by herself ----------
setInterval(() => {
  if (document.hidden || typeof screenNow !== 'function') return;
  const s = screenNow(); if (s !== 'home' && !EYES_AT[s]) return;
  const t = performance.now(); let need = false;
  if (t >= LIFE.nextBlink) { LIFE.blinkAt = t; LIFE.nextBlink = t + (Math.random() < .15 ? 280 : 2600 + Math.random() * 3200); need = true; }
  if (t > LIFE.lookUntil && t > LIFE.nextWander) { LIFE.lookT = { x: (Math.random() - .5) * 1.1, y: (Math.random() - .5) * .6 }; LIFE.lookUntil = t + 900 + Math.random() * 700; LIFE.lookSetAt = t; LIFE.backKicked = false; LIFE.nextWander = LIFE.lookUntil + 4000 + Math.random() * 5000; need = true; }
  if (!LIFE.backKicked && t > LIFE.lookUntil) { LIFE.backKicked = true; need = true; }
  if (need) lifeKick();
}, 150);
