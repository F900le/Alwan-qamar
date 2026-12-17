
// ===================================================================
//  learn_art.js — the drawings of the learning games: the pictures for the letters that the
//  colouring pages don't have (fox, camel, horse … hand), foods, four faces, the numbers and
//  letters as big rounded glyphs, and the pictures on the choice screen. Same style as the rest:
//  flat colours, a soft brown outline, one white shine. Everything is drawn in 120 × 120.
// ===================================================================
const LART = (function () {
  const E = 'stroke="rgba(60,30,20,.45)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  const sh = (x, y, rx, ry, r) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r || 25} ${x} ${y})" fill="#fff" opacity=".45"/>`;
  const eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r || 4.6}" fill="#3E2723"/><circle cx="${x + 1.4}" cy="${y - 1.6}" r="${(r || 4.6) * .36}" fill="#fff"/>`;
  const P = {
    fox: `<path d="M96 96c18-8 22-34 8-46-4 16-12 22-24 26z" fill="#F57C00" ${E}/><path d="M101 58c5 5 6 12 4 18-4-2-6-6-6-12z" fill="#fff"/>`
      + `<path d="M28 40 20 12 50 30q10-4 20 0l30-18-8 28q6 20-32 54-38-34-32-54z" fill="#FB8C00" ${E}/><path d="M26 18 30 34l10-6zM94 18 90 34l-10-6z" fill="#5D4037"/>`
      + `<path d="M33 56q27 12 54 0-10 24-27 30-17-6-27-30z" fill="#fff"/>${eye(45, 50)}${eye(75, 50)}<ellipse cx="60" cy="80" rx="7" ry="5" fill="#3E2723"/>`,
    camel: `<path d="M18 62q2-28 22-30 6-10 14-2 6-12 16-2 8 0 10 10l4 4V30q0-10 10-10h8q8 0 8 8l-4 4h-6v34q0 10-10 12H22q-6-2-4-16z" fill="#D7A86E" ${E}/>`
      + `<path d="M28 74v30M40 74v30M70 74v30M82 74v30" stroke="#B8864B" stroke-width="9" stroke-linecap="round"/><path d="M28 74v30M40 74v30M70 74v30M82 74v30" fill="none" ${E} stroke-width="2"/>`
      + `${eye(99, 26, 3.6)}<path d="M18 62q-8 4-6 14" fill="none" ${E}/>${sh(44, 40, 8, 4)}`,
    horse: `<path d="M22 58q4-18 30-18h26l10-14q6-10 16-6l10 14q4 6-2 10l-8-2-8 12v16q0 12-14 14H34q-14 0-12-26z" fill="#A1887F" ${E}/>`
      + `<path d="M84 24q-14 2-18 20l10 2q2-12 12-14z" fill="#5D4037"/><path d="M22 60q-14 10-8 30 4-14 12-16z" fill="#5D4037" ${E} stroke-width="2.5"/>`
      + `<path d="M34 84v22M46 84v22M70 84v22M82 82v24" stroke="#8D6E63" stroke-width="9" stroke-linecap="round"/><path d="M30 106h8M42 106h8M66 106h8M78 106h8" stroke="#4E342E" stroke-width="6" stroke-linecap="round"/>`
      + `${eye(96, 30, 3.6)}<circle cx="108" cy="40" r="2" fill="#4E342E"/>${sh(48, 52, 10, 4, 0)}`,
    sheep: `<path d="M30 84v18M46 86v18M74 86v18M90 84v18" stroke="#5D4037" stroke-width="8" stroke-linecap="round"/>`
      + `<g fill="#FAFAFA" ${E}><circle cx="34" cy="58" r="16"/><circle cx="54" cy="48" r="18"/><circle cx="76" cy="50" r="17"/><circle cx="90" cy="66" r="15"/><circle cx="70" cy="80" r="16"/><circle cx="44" cy="80" r="16"/><circle cx="28" cy="72" r="13"/></g>`
      + `<path d="M56 58q0 0 0 0" /><ellipse cx="60" cy="66" rx="26" ry="20" fill="#FAFAFA"/>`
      + `<path d="M8 50q2-16 18-16 14 0 16 14 0 18-16 20-18 0-18-18z" fill="#6D4C41" ${E}/><path d="M10 40q-8-4-6 6M38 38q8-6 8 4" fill="#6D4C41" ${E}/>${eye(18, 50, 3.4)}${eye(32, 50, 3.4)}`,
    corn: `<path d="M60 112c-30-10-36-44-26-70 6 26 16 40 26 46 10-6 20-20 26-46 10 26 4 60-26 70z" fill="#7CB342" ${E}/>`
      + `<path d="M60 92c-14-4-20-28-18-50 2-22 10-34 18-36 8 2 16 14 18 36 2 22-4 46-18 50z" fill="#FFCA28" ${E}/>`
      + `<g fill="#FFB300"><circle cx="54" cy="26" r="3.4"/><circle cx="66" cy="26" r="3.4"/><circle cx="50" cy="38" r="3.6"/><circle cx="60" cy="36" r="3.6"/><circle cx="70" cy="38" r="3.6"/><circle cx="48" cy="52" r="3.8"/><circle cx="60" cy="50" r="3.8"/><circle cx="72" cy="52" r="3.8"/><circle cx="50" cy="66" r="3.8"/><circle cx="60" cy="64" r="3.8"/><circle cx="70" cy="66" r="3.8"/><circle cx="54" cy="78" r="3.6"/><circle cx="66" cy="78" r="3.6"/></g>`
      + `<path d="M60 112c-16-8-22-22-22-34 10 10 16 18 22 22 6-4 12-12 22-22 0 12-6 26-22 34z" fill="#8BC34A" ${E}/>`,
    pomegranate: `<path d="M48 22l4-12 8 8 8-8 4 12z" fill="#C62828" ${E}/><circle cx="60" cy="66" r="44" fill="#E53935" ${E}/>`
      + `<path d="M46 24q14 8 28 0" fill="none" ${E}/>${sh(42, 50, 10, 16, 30)}<circle cx="80" cy="84" r="3" fill="#FFCDD2"/><circle cx="72" cy="94" r="2.4" fill="#FFCDD2"/>`,
    giraffe: `<path d="M44 66 60 16q2-8 10-6l14 4q8 4 2 10l-12 2-10 44q8 2 10 10v30" fill="none"/>`
      + `<path d="M40 70q0-10 12-10l8-40q2-10 10-8l12 4q8 4 4 10l-10 4-8 36q16 2 16 18v16q0 8-8 8H44q-8 0-8-8z" fill="#FFCA28" ${E}/>`
      + `<path d="M44 88v22M56 90v20M74 90v20M84 88v22" stroke="#F9A825" stroke-width="8" stroke-linecap="round"/><path d="M44 88v22M56 90v20M74 90v20M84 88v22" fill="none" ${E} stroke-width="2"/>`
      + `<g fill="#A1662F"><circle cx="54" cy="76" r="5"/><circle cx="70" cy="70" r="4.4"/><circle cx="78" cy="82" r="5"/><circle cx="60" cy="88" r="4"/><circle cx="66" cy="40" r="3.6"/><circle cx="63" cy="54" r="3.6"/><circle cx="69" cy="28" r="3"/></g>`
      + `<path d="M74 14V6M82 16V8" stroke="#A1662F" stroke-width="3.4" stroke-linecap="round"/><circle cx="74" cy="5" r="3" fill="#A1662F"/><circle cx="82" cy="7" r="3" fill="#A1662F"/>${eye(80, 20, 3.2)}`,
    sun: `<g stroke="#FFA000" stroke-width="7" stroke-linecap="round"><path d="M60 6v14M60 100v14M6 60h14M100 60h14M22 22l10 10M88 88l10 10M98 22 88 32M32 88l-10 10"/></g>`
      + `<circle cx="60" cy="60" r="32" fill="#FFD54F" ${E}/>${eye(50, 54, 4)}${eye(70, 54, 4)}<path d="M48 68q12 10 24 0" fill="none" stroke="#5D4037" stroke-width="4" stroke-linecap="round"/><circle cx="42" cy="66" r="5" fill="#FF8A65" opacity=".5"/><circle cx="78" cy="66" r="5" fill="#FF8A65" opacity=".5"/>`,
    rocket: `<path d="M48 84q-14 4-16 22 14-2 20-12zM72 84q14 4 16 22-14-2-20-12z" fill="#E53935" ${E}/>`
      + `<path d="M50 96q10 22 10 22t10-22z" fill="#FFA726"/><path d="M54 96q6 12 6 12t6-12z" fill="#FFEB3B"/>`
      + `<path d="M60 6q-22 22-18 76 0 10 8 14h20q8-4 8-14 4-54-18-76z" fill="#F5F5F5" ${E}/><path d="M60 6q-12 12-16 28h32Q72 18 60 6z" fill="#E53935" ${E}/>`
      + `<circle cx="60" cy="54" r="10" fill="#4FC3F7" ${E}/>${sh(56, 50, 3, 5)}`,
    frog: `<path d="M14 84q0-34 46-34t46 34q0 22-46 22T14 84z" fill="#66BB6A" ${E}/>`
      + `<circle cx="36" cy="46" r="16" fill="#66BB6A" ${E}/><circle cx="84" cy="46" r="16" fill="#66BB6A" ${E}/><circle cx="36" cy="46" r="9" fill="#fff"/><circle cx="84" cy="46" r="9" fill="#fff"/>${eye(37, 47, 5)}${eye(83, 47, 5)}`
      + `<path d="M36 78q24 18 48 0" fill="none" stroke="#2E7D32" stroke-width="4.5" stroke-linecap="round"/><circle cx="30" cy="74" r="5" fill="#F48FB1" opacity=".6"/><circle cx="90" cy="74" r="5" fill="#F48FB1" opacity=".6"/>`,
    plane: `<path d="M50 52 24 24h12l34 26zM52 70 30 100h12l30-28z" fill="#1E88E5" ${E}/>`
      + `<path d="M10 62q0-10 14-12l66-4q22 0 22 14 0 12-22 14l-66-2q-14-2-14-10z" fill="#E3F2FD" ${E}/><path d="M12 54 6 36h10l12 14z" fill="#1E88E5" ${E}/>`
      + `<g fill="#4FC3F7"><circle cx="44" cy="58" r="4"/><circle cx="58" cy="58" r="4"/><circle cx="72" cy="58" r="4"/></g><path d="M96 52q8 2 12 8l-12 2z" fill="#4FC3F7"/>`,
    envelope: `<rect x="12" y="28" width="96" height="66" rx="8" fill="#FFF3E0" ${E}/><path d="M14 32l46 36 46-36" fill="#FFE0B2" ${E}/><path d="M14 92l34-28M106 92 72 64" fill="none" ${E} stroke-width="3"/>`
      + `<path d="M60 76q-10-8-10-14 0-6 6-6 3 0 4 4 1-4 4-4 6 0 6 6 0 6-10 14z" fill="#E91E63"/>`,
    bird: `<path d="M86 98v12M74 100v10" stroke="#FF8F00" stroke-width="4" stroke-linecap="round"/><path d="M24 70q-14-6-16-20 14 2 22 10z" fill="#1E88E5" ${E}/>`
      + `<ellipse cx="62" cy="68" rx="38" ry="32" fill="#42A5F5" ${E}/><ellipse cx="70" cy="80" rx="20" ry="14" fill="#BBDEFB"/>`
      + `<path d="M40 64q16-10 30 6-18 10-30-6z" fill="#1E88E5" ${E} stroke-width="3"/><path d="M98 58l14 6-14 6z" fill="#FFA000" ${E} stroke-width="3"/>${eye(86, 54, 4.6)}${sh(52, 46, 8, 4, 0)}`,
    cloud: `<path d="M28 88q-20 0-20-18t20-18q2-22 26-22 18 0 24 16 4-2 10-2 18 0 20 20 12 4 12 14 0 10-14 10z" fill="#E3F2FD" ${E}/>`
      + `${eye(48, 66, 4)}${eye(72, 66, 4)}<path d="M52 78q8 6 16 0" fill="none" stroke="#5D4037" stroke-width="3.6" stroke-linecap="round"/>${sh(40, 48, 10, 5, -10)}`,
    lemon: `<path d="M100 40q8-14 2-20-14-2-22 10z" fill="#7CB342" ${E}/><path d="M16 62q0-30 40-34 30-2 42 12 6 2 6 8t-4 8q4 30-38 40-40 4-44-26-8-2-6-8z" fill="#FFEB3B" ${E}/>`
      + `${sh(42, 50, 14, 6, -20)}<g fill="#FBC02D"><circle cx="70" cy="76" r="1.8"/><circle cx="58" cy="84" r="1.8"/><circle cx="82" cy="64" r="1.8"/></g>`,
    hand: `<path d="M40 112V70l-12-16q-6-8 0-12t12 2l6 8V24q0-8 7-8t7 8v26V16q0-8 7-8t7 8v34V22q0-8 7-8t7 8v32V38q0-7 6-7t6 7v40q0 34-30 34z" fill="#FFCCBC" ${E}/>`
      + `<path d="M60 82q8 4 16 0" fill="none" stroke="#D7A090" stroke-width="3" stroke-linecap="round"/>${sh(76, 28, 3, 7, 0)}`,
    carrot: `<path d="M64 26q-2-18 8-22-4 12 4 18 4-14 16-12-10 6-8 18 12-6 22 2-14 2-22 8z" fill="#43A047" ${E}/>`
      + `<path d="M58 28q22-4 30 12 4 10-6 18L28 110q-8 4-8-4l24-66q4-10 14-12z" fill="#FB8C00" ${E}/><path d="M48 50l10 4M40 70l12 4M34 88l10 4" stroke="#E65100" stroke-width="3" stroke-linecap="round"/>${sh(62, 40, 6, 3, -40)}`,
    bone: `<path d="M30 48q-10-14 2-22 10-6 16 4l26 24q12-6 18 2 8 12-4 18 8 12-4 18-12 6-16-6L42 62q-12 6-18-2-6-10 6-12z" fill="#FAFAFA" ${E}/>${sh(52, 46, 8, 3, 40)}`,
    honey: `<path d="M30 46q-6 0-6-6t6-6h60q6 0 6 6t-6 6z" fill="#8D6E63" ${E}/><path d="M28 46h64q8 14 8 32 0 30-40 30T20 78q0-18 8-32z" fill="#FFB300" ${E}/>`
      + `<path d="M34 50q4 14-2 24-2 6 4 6 6 0 4-8-2-12 4-22z" fill="#FFCA28"/><rect x="42" y="62" width="36" height="22" rx="6" fill="#FFF8E1" ${E} stroke-width="2.5"/><path d="M52 73h16" stroke="#8D6E63" stroke-width="3" stroke-linecap="round"/>${sh(40, 60, 4, 8, 10)}`,
    bread: `<path d="M18 52q0-26 42-26t42 26q0 8-8 10v38q0 8-8 8H34q-8 0-8-8V62q-8-2-8-10z" fill="#D7A86E" ${E}/><path d="M28 58q0-20 32-20t32 20v40q0 4-4 4H32q-4 0-4-4z" fill="#FFE0B2"/>`
      + `<g fill="#E6C08F"><circle cx="46" cy="66" r="2"/><circle cx="66" cy="74" r="2"/><circle cx="54" cy="86" r="2"/><circle cx="76" cy="62" r="2"/></g>`,
    drumstick: `<path d="M74 70l22 22" stroke="#FAFAFA" stroke-width="10" stroke-linecap="round"/><path d="M74 70l22 22" fill="none" ${E} stroke-width="2"/><circle cx="100" cy="90" r="7" fill="#FAFAFA" ${E} stroke-width="3"/><circle cx="92" cy="100" r="7" fill="#FAFAFA" ${E} stroke-width="3"/>`
      + `<path d="M28 30q20-20 44 0 18 18 6 38-6 10-20 8-14 6-26-4-26-20-4-42z" fill="#A1622C" ${E}/>${sh(40, 34, 10, 5, -30)}`,
  };
  // four faces: the same round face, four feelings
  const FACE0 = `<circle cx="60" cy="60" r="50" fill="#FFD54F" ${E}/><circle cx="34" cy="70" r="7" fill="#FF8A65" opacity=".45"/><circle cx="86" cy="70" r="7" fill="#FF8A65" opacity=".45"/>`;
  const FACES = {
    happy: FACE0 + `${eye(44, 50, 5.4)}${eye(76, 50, 5.4)}<path d="M38 70q22 24 44 0" fill="#fff" stroke="#5D4037" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
    sad: FACE0 + `<path d="M34 40l16-6M86 40l-16-6" stroke="#5D4037" stroke-width="3.6" stroke-linecap="round"/>${eye(44, 52, 5)}${eye(76, 52, 5)}<path d="M42 86q18-16 36 0" fill="none" stroke="#5D4037" stroke-width="4.4" stroke-linecap="round"/><path d="M78 60q-4 8 0 12 4-4 0-12z" fill="#4FC3F7"/>`,
    surprised: FACE0 + `<path d="M34 34q8-6 16-2M86 34q-8-6-16-2" fill="none" stroke="#5D4037" stroke-width="3.6" stroke-linecap="round"/><circle cx="44" cy="52" r="8" fill="#fff" stroke="#5D4037" stroke-width="2.5"/><circle cx="76" cy="52" r="8" fill="#fff" stroke="#5D4037" stroke-width="2.5"/><circle cx="44" cy="53" r="4" fill="#3E2723"/><circle cx="76" cy="53" r="4" fill="#3E2723"/><ellipse cx="60" cy="82" rx="9" ry="12" fill="#6D2E2E" stroke="#5D4037" stroke-width="3"/>`,
    sleepy: FACE0 + `<path d="M36 52q8 7 16 0M68 52q8 7 16 0" fill="none" stroke="#5D4037" stroke-width="4" stroke-linecap="round"/><ellipse cx="60" cy="80" rx="6" ry="4" fill="#6D2E2E"/><path d="M84 18h12L84 32h12M100 6h8l-8 10h8" fill="none" stroke="#7E57C2" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  };
  const svg = (inner, vb) => `<svg viewBox="${vb || '0 0 120 120'}" aria-hidden="true">${inner}</svg>`;
  // a big rounded glyph (a letter or a number) on a coloured card
  const glyph = (ch, col, opt) => {
    const o = opt || {}, fs = o.fs || (ch.length > 1 ? 70 : 86);
    return svg(`<rect x="6" y="6" width="108" height="108" rx="26" fill="${o.bg || '#FFFFFF'}" ${E}/>`
      + `<text x="60" y="${o.y || 64}" text-anchor="middle" dominant-baseline="central" font-family="QamarDisplay, 'Segoe UI', Tahoma, sans-serif" font-weight="800" font-size="${fs}" fill="${col}" stroke="rgba(60,30,20,.35)" stroke-width="2.2" paint-order="stroke" direction="rtl">${ch}</text>`);
  };
  return { P, FACES, E, eye, sh, svg, glyph, pic: k => svg(P[k]), face: k => svg(FACES[k]) };
})();
