
// ===================================================================
//  stage.js — the little show after the photo: a stage with curtains and lights, music, and
//  every tap makes the girl dance a new move
// ===================================================================
let stageMusic = null, stageMoveI = 0;
const STAGE_MOVES = ['sway', 'twirl', 'armsup', 'hop', 'wave', 'twirl', 'sway', 'armsup'];
function stageStart() {
  LIFE.groove = true; stageMoveI = 0; if (stageMusic) stageMusic();
  stageMusic = danceTune();
  setTimeout(() => sayClip('يلا نرقص!', 2), 300);
  setTimeout(() => stageMove(), 900);
}
function stageStop() { LIFE.groove = false; if (stageMusic) { stageMusic(); stageMusic = null; } }
function stageMove(x, y) {
  const m = STAGE_MOVES[stageMoveI++ % STAGE_MOVES.length];
  if (m === 'armsup') { LIFE.armsUntil = performance.now() + 900; lifeFx('hop', 560); lifeEyes('happy', 800); lifeMouth('laugh', 800); }
  else if (m === 'sway') { lifeFx('sway', 1000); lifeEyes('happy', 700); }
  else if (m === 'wave') { LIFE.cool.wave = 0; lifeWave(1200); lifeMouth('laugh', 900); }
  else lifeReact(m);
  const t0 = performance.now(), px = x || 600, py = y || 300;
  for (let i = 0; i < 6; i++) { const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 3; sParts.push({ e: ['🎵', '🎶', '⭐', '✨', '💖'][i % 5], x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, g: .08, r: 34 + Math.random() * 14, t0, life: 1100 }); }
  lifeKick(); redraw();
}
// a happy little tune (until a real recording comes), looping
function danceTune() {
  const a = audio(); if (!a || MUTED) return null;
  const out = a.createGain(); out.gain.value = .9; out.connect(a.destination);
  const beat = .3, mel = [72, 76, 79, 76, 77, 74, 72, 0, 72, 76, 79, 84, 81, 79, 77, 0, 77, 81, 79, 77, 76, 74, 72, 74, 76, 79, 77, 74, 72, 0, 72, 0], bass = [48, 55, 52, 55, 53, 57, 55, 50];
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  let next = a.currentTime + .1, step = 0, alive = true;
  const note = (f, t, dur, type, vol) => { const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + .02); };
  const hat = t => { const n = a.sampleRate * .04, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = buf; f.type = 'highpass'; f.frequency.value = 6000; g.gain.value = .12; s.connect(f).connect(g).connect(out); s.start(t); };
  const tick = setInterval(() => {
    if (!alive) return;
    while (next < a.currentTime + .4) {
      const m = mel[step % mel.length]; if (m) { note(hz(m), next, beat * .9, 'triangle', .09); note(hz(m) * 2, next, beat * .5, 'sine', .025); }
      if (step % 2 === 0) note(hz(bass[(step >> 2) % bass.length]), next, beat * 1.6, 'sine', .14);
      hat(next + beat / 2); if (step % 4 === 0) hat(next);
      next += beat; step++;
    }
  }, 100);
  return () => { alive = false; clearInterval(tick); try { out.gain.setTargetAtTime(0, a.currentTime, .08); } catch {} };
}
// the stage, drawn on the photo room board
const STAGE_LIGHTS = Array.from({ length: 22 }, (_, i) => ({ x: 70 + i * 50, y: 34 + (i % 2) * 10, c: ['#FFD54F', '#F06292', '#4FC3F7', '#81C784'][i % 4] }));
function drawStage(c, t) {
  c.fillStyle = vgrad(c, 0, 800, [[0, '#2A1650'], [1, '#4A2C82']]); c.fillRect(0, 0, 1200, 800);
  for (let i = 0; i < 40; i++) { const x = (i * 211) % 1100 + 50, y = (i * 137) % 420 + 70; c.globalAlpha = .3 + .3 * Math.sin(t / 500 + i); c.fillStyle = '#FFF9C4'; c.beginPath(); c.arc(x, y, 2.4, 0, Math.PI * 2); c.fill(); } c.globalAlpha = 1;
  // sweeping spotlights
  for (const [x0, ph, col] of [[150, 0, '255,240,180'], [1050, 1.7, '255,190,230'], [600, 3.1, '190,230,255']]) {
    const a = Math.sin(t / 900 + ph) * .35, x1 = 600 + Math.sin(t / 900 + ph) * 260;
    const g = c.createLinearGradient(x0, 0, x1, 690); g.addColorStop(0, `rgba(${col},.42)`); g.addColorStop(1, `rgba(${col},.05)`);
    c.fillStyle = g; c.beginPath(); c.moveTo(x0 - 18, 0); c.lineTo(x0 + 18, 0); c.lineTo(x1 + 130, 690); c.lineTo(x1 - 130, 690); c.closePath(); c.fill();
  }
  // the stage floor and a pool of light where she dances
  c.fillStyle = vgrad(c, 610, 800, [[0, '#C68A4E'], [1, '#8D5A2B']]); c.fillRect(0, 610, 1200, 190);
  c.strokeStyle = 'rgba(80,40,10,.35)'; c.lineWidth = 3; for (let k = -6; k <= 18; k++) { c.beginPath(); c.moveTo(600 + (k * 100 - 600) * .55, 610); c.lineTo(600 + (k * 100 - 600) * 1.2, 800); c.stroke(); }
  c.fillStyle = '#6D4C2B'; c.fillRect(0, 600, 1200, 14);
  const pool = c.createRadialGradient(600, 700, 10, 600, 700, 260); pool.addColorStop(0, 'rgba(255,250,210,.75)'); pool.addColorStop(1, 'rgba(255,250,210,0)'); c.fillStyle = pool; c.beginPath(); c.ellipse(600, 700, 300, 70, 0, 0, Math.PI * 2); c.fill();
  // the dancer
  c.save(); c.translate(600 - 600 * .52, 700 - 1390 * .52); c.scale(.52, .52); drawFigure(c, t, { armsUp: performance.now() < (LIFE.armsUntil || 0) }); c.restore();
  // velvet curtains and the valance with lights
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? 0 : 1200, w = 190 + Math.sin(t / 1400 + s) * 6;
    const g = c.createLinearGradient(x0, 0, x0 - s * w, 0); g.addColorStop(0, '#7F0E2A'); g.addColorStop(1, '#C2185B');
    c.fillStyle = g; c.beginPath(); c.moveTo(x0, 0); c.lineTo(x0 - s * w, 0); c.quadraticCurveTo(x0 - s * (w - 50), 420, x0 - s * (w - 10), 800); c.lineTo(x0, 800); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 6; for (let k = 1; k < 4; k++) { const xx = x0 - s * w * k / 4; c.beginPath(); c.moveTo(xx, 0); c.quadraticCurveTo(xx + s * 12, 400, xx - s * 4, 800); c.stroke(); }
    c.fillStyle = '#FFD54F'; c.beginPath(); c.ellipse(x0 - s * (w - 34), 430, 22, 12, 0, 0, Math.PI * 2); c.fill();
  }
  c.fillStyle = '#A3123E'; c.beginPath(); c.moveTo(0, 0); c.lineTo(1200, 0); c.lineTo(1200, 52); for (let x = 1200; x >= 0; x -= 100) c.quadraticCurveTo(x - 50, 110, x - 100, 52); c.closePath(); c.fill();
  c.fillStyle = '#FFD54F'; for (let x = 50; x < 1200; x += 100) { c.beginPath(); c.arc(x, 92, 7, 0, Math.PI * 2); c.fill(); }
  for (const L of STAGE_LIGHTS) { const on = Math.sin(t / 220 + L.x) > -.2; glow(c, L.x, L.y, 20, L.c, on ? .7 : .15); c.fillStyle = on ? L.c : '#6D5A7A'; c.beginPath(); c.arc(L.x, L.y, 6, 0, Math.PI * 2); c.fill(); }
}
