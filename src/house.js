
// ===================================================================
//  house.js — «بيت قمر»: the home screen is a dollhouse seen from the front, each room a real
//  place (same spots as the old room cards), the girl and Lulu on the lawn in front of it
// ===================================================================

// ---------- one room: a shallow box (back wall, side walls, ceiling, floor) + its furniture ----------
// every room picture is 280 × 206, the size of its window in the house
function floorPlanks(a, line) {
  let s = `<path d="M18 150H262L280 206H0Z" fill="${a}"/>`;
  for (let k = 1; k < 9; k++) s += `<path d="M${(18 + 244 * k / 9).toFixed(1)} 150L${(280 * k / 9).toFixed(1)} 206" stroke="${line}" stroke-width="1.2"/>`;
  for (let k = 0; k < 9; k++) { const y = [161, 175, 192][k % 3], u = (y - 150) / 56, L = 18 - 18 * u, R = 262 + 18 * u; s += `<path d="M${(L + (R - L) * k / 9).toFixed(1)} ${y}H${(L + (R - L) * (k + 1) / 9).toFixed(1)}" stroke="${line}" stroke-width="1"/>`; }
  return s;
}
function floorTiles(a, b) {
  const rows = [150, 160, 172, 187, 206], cols = 8; let s = '';
  const xAt = (y, k) => { const u = (y - 150) / 56, L = 18 - 18 * u, R = 262 + 18 * u; return (L + (R - L) * k / cols).toFixed(1); };
  for (let r = 0; r < rows.length - 1; r++) for (let k = 0; k < cols; k++) {
    const y0 = rows[r], y1 = rows[r + 1];
    s += `<path d="M${xAt(y0, k)} ${y0}L${xAt(y0, k + 1)} ${y0}L${xAt(y1, k + 1)} ${y1}L${xAt(y1, k)} ${y1}Z" fill="${(r + k) % 2 ? b : a}"/>`;
  }
  return s;
}
function roomShell(o, props) {
  const id = o.id;
  return `<svg viewBox="0 0 280 206" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs>
<linearGradient id="${id}W" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.wallTop}"/><stop offset="1" stop-color="${o.wall}"/></linearGradient>
<radialGradient id="${id}L" cx="140" cy="4" r="190" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFFBEA" stop-opacity=".7"/><stop offset=".55" stop-color="#FFFBEA" stop-opacity=".12"/><stop offset="1" stop-color="#FFFBEA" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}S" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3E2723" stop-opacity=".2"/><stop offset="1" stop-color="#3E2723" stop-opacity=".04"/></linearGradient>
<linearGradient id="${id}F" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3E2723" stop-opacity=".14"/><stop offset=".5" stop-color="#3E2723" stop-opacity="0"/></linearGradient>
${o.pattern}
</defs>
<rect x="18" y="10" width="244" height="140" fill="url(#${id}W)"/>
<rect x="18" y="10" width="244" height="140" fill="url(#${id}P)"/>
${o.floor}
<path d="M18 150H262L280 206H0Z" fill="url(#${id}F)"/>
<rect x="18" y="144" width="244" height="6" fill="#FFFFFF" opacity=".9"/><path d="M18 150H262" stroke="#3E2723" stroke-opacity=".12" stroke-width="1"/>
<path d="M0 0L18 10V150L0 206Z" fill="${o.side}"/><path d="M280 0L262 10V150L280 206Z" fill="${o.side}"/>
<path d="M0 0L18 10V150L0 206Z" fill="url(#${id}S)"/><path d="M280 0L262 10V150L280 206Z" fill="url(#${id}S)"/>
<path d="M0 0H280L262 10H18Z" fill="${o.ceil}"/><path d="M18 10H262" stroke="#3E2723" stroke-opacity=".1"/>
${props}
<rect x="0" y="0" width="280" height="206" fill="url(#${id}L)"/>
</svg>`;
}
const bottle = (x, y, col, cap = '#4E342E') => `<rect x="${x + 3.5}" y="${y - 9}" width="6" height="10" rx="1.5" fill="${cap}"/><rect x="${x}" y="${y}" width="13" height="16" rx="3.5" fill="${col}" stroke="${darken(col === 'gold' ? '#E6B422' : col, .3)}" stroke-width="1.2"/><rect x="${x + 2.5}" y="${y + 3}" width="2.4" height="9" rx="1.2" fill="#fff" opacity=".55"/>`;
const bulb = (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="#FFF59D" opacity=".45"/><circle cx="${x}" cy="${y}" r="4.3" fill="#FFFBE0" stroke="#F2C94C" stroke-width="1.2"/>`;
const hanger = (x, y) => `<path d="M${x} ${y + 6}V${y + 3}a2.5 2.5 0 1 1 2.5-2.5M${x - 9} ${y + 11}L${x} ${y + 6}L${x + 9} ${y + 11}" fill="none" stroke="#90A4AE" stroke-width="1.6" stroke-linecap="round"/>`;
const dressShape = (x, y, col, h = 50) => `${hanger(x, y)}<path d="M${x - 7} ${y + 10}H${x + 7}L${x + 9} ${y + 20}L${x + 15} ${y + h}Q${x} ${y + h + 5} ${x - 15} ${y + h}L${x - 9} ${y + 20}Z" fill="${col}" stroke="${darken(col, .28)}" stroke-width="1.3" stroke-linejoin="round"/><path d="M${x - 9} ${y + 20}H${x + 9}" stroke="#fff" stroke-width="2" opacity=".8"/>`;
const shirtShape = (x, y, col) => `${hanger(x, y)}<path d="M${x - 8} ${y + 10}L${x - 15} ${y + 17}L${x - 11} ${y + 22}L${x - 8} ${y + 19}V${y + 36}H${x + 8}V${y + 19}L${x + 11} ${y + 22}L${x + 15} ${y + 17}L${x + 8} ${y + 10}Q${x} ${y + 14} ${x - 8} ${y + 10}Z" fill="${col}" stroke="${darken(col, .28)}" stroke-width="1.3" stroke-linejoin="round"/>`;

const ROOM_ART = {
  // ---- colouring: the art corner ----
  color: roomShell({
    id: 'rc', wallTop: '#FFF8E6', wall: '#FFEDC2', side: '#F3D9A6', ceil: '#FBE7C0',
    pattern: '<pattern id="rcP" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="6" cy="7" r="2.2" fill="#F48FB1" opacity=".4"/><circle cx="19" cy="18" r="1.9" fill="#4FC3F7" opacity=".4"/><circle cx="20" cy="5" r="1.5" fill="#FFB300" opacity=".45"/></pattern>',
    floor: floorPlanks('#E9C69C', '#D2A877'),
  }, `
<g transform="rotate(-6 50 42)"><rect x="30" y="26" width="40" height="32" fill="#fff" stroke="#E6D2B5"/><circle cx="44" cy="40" r="6" fill="#FFD54F"/><path d="M44 30v-3M44 53v-3M34 40h-3M57 40h-3M37 33l-2-2M51 33l2-2M37 47l-2 2M51 47l2 2" stroke="#FFB300" stroke-width="1.6" stroke-linecap="round"/><rect x="44" y="21" width="12" height="6" fill="#fff" opacity=".8" transform="rotate(8 50 24)"/></g>
<g transform="rotate(5 227 40)"><rect x="206" y="22" width="42" height="34" fill="#fff" stroke="#E6D2B5"/><path d="M227 51c-9-6-12-11-8-15c3-3 7-1 8 2c1-3 5-5 8-2c4 4 1 9-8 15z" fill="#F06292"/><path d="M209 53q9-5 18 0t18 0" fill="none" stroke="#66BB6A" stroke-width="2"/><rect x="221" y="18" width="12" height="6" fill="#fff" opacity=".8"/></g>
<g transform="rotate(3 176 34)"><rect x="163" y="25" width="26" height="20" fill="#fff" stroke="#E6D2B5"/><path d="M168 41a8 8 0 0 1 16 0" fill="none" stroke="#F44336" stroke-width="2"/><path d="M170.5 41a5.5 5.5 0 0 1 11 0" fill="none" stroke="#FFEB3B" stroke-width="2"/><path d="M173 41a3 3 0 0 1 6 0" fill="none" stroke="#2196F3" stroke-width="2"/></g>
<ellipse cx="140" cy="189" rx="98" ry="14" fill="#F48FB1"/><ellipse cx="140" cy="189" rx="78" ry="10.5" fill="#FFF59D"/><ellipse cx="140" cy="189" rx="56" ry="7.5" fill="#81D4FA"/><ellipse cx="140" cy="189" rx="32" ry="4.2" fill="#C5E1A5"/>
<ellipse cx="118" cy="191" rx="36" ry="4" fill="#3E2723" opacity=".14"/>
<path d="M118 48V182" stroke="#8D6E63" stroke-width="4" stroke-linecap="round"/>
<path d="M118 42L89 190M118 42L147 190" stroke="#A1887F" stroke-width="5" stroke-linecap="round"/>
<path d="M99 152H137" stroke="#8D6E63" stroke-width="3" stroke-linecap="round"/>
<rect x="83" y="50" width="70" height="60" rx="2" fill="#fff" stroke="#CDBDB5" stroke-width="2"/>
<rect x="86" y="53" width="64" height="36" fill="#B3E5FC"/>
<path d="M86 107V91Q102 78 118 89T150 85V107Z" fill="#A5D6A7"/>
<circle cx="138" cy="64" r="6.5" fill="#FFD54F"/>
<path d="M94 91a15 15 0 0 1 30 0" fill="none" stroke="#F44336" stroke-width="2.6"/><path d="M97.5 91a11.5 11.5 0 0 1 23 0" fill="none" stroke="#FFEB3B" stroke-width="2.6"/><path d="M101 91a8 8 0 0 1 16 0" fill="none" stroke="#2196F3" stroke-width="2.6"/>
<circle cx="132" cy="98" r="3" fill="#F06292"/><circle cx="132" cy="98" r="1.2" fill="#FFEB3B"/>
<rect x="79" y="109" width="78" height="6" rx="2" fill="#8D6E63"/>
<ellipse cx="216" cy="187" rx="45" ry="5" fill="#3E2723" opacity=".14"/>
<rect x="181" y="140" width="5" height="45" rx="2" fill="#E0A800"/><rect x="246" y="140" width="5" height="45" rx="2" fill="#E0A800"/>
<rect x="174" y="132" width="84" height="9" rx="3" fill="#FFD54F" stroke="#E0A800" stroke-width="1.5"/>
${[['#E53935', 181], ['#1E88E5', 197], ['#FDD835', 213]].map(([c, x]) => `<rect x="${x}" y="119" width="12" height="13" rx="2.5" fill="${c}" stroke="${darken(c, .3)}" stroke-width="1.2"/><rect x="${x - 1}" y="116" width="14" height="4" rx="1.5" fill="#ECEFF1" stroke="#B0BEC5"/><rect x="${x + 2}" y="121" width="2.5" height="8" fill="#fff" opacity=".5"/>`).join('')}
<path d="M236 115L231 96M240 115L241 93M244 115L250 98" stroke="#A1887F" stroke-width="2" stroke-linecap="round"/>
<ellipse cx="230.5" cy="94" rx="2.4" ry="4" fill="#F06292" transform="rotate(-16 230.5 94)"/><ellipse cx="241" cy="91" rx="2.4" ry="4" fill="#66BB6A"/><ellipse cx="250.5" cy="96" rx="2.4" ry="4" fill="#FF9800" transform="rotate(18 250.5 96)"/>
<rect x="231" y="113" width="16" height="19" rx="3" fill="#90CAF9" stroke="#5C9BD5" stroke-width="1.5"/>
<path d="M44 176c-10 0-16 6-14 12s12 8 22 6s16-6 14-12c-1-3-5-2-7 0c-2 2-6 1-6-2s-3-4-9-4z" fill="#F5DEB3" stroke="#C8A77A" stroke-width="1.5"/>
<circle cx="38" cy="185" r="2.8" fill="#F44336"/><circle cx="46" cy="190" r="2.8" fill="#2196F3"/><circle cx="56" cy="189" r="2.8" fill="#FFEB3B"/><circle cx="41" cy="179" r="2.6" fill="#4CAF50"/>
<g transform="rotate(-18 190 197)"><rect x="180" y="195" width="18" height="4.5" rx="1" fill="#E53935"/><path d="M198 195l5 2.2-5 2.3z" fill="#B71C1C"/></g>
<g transform="rotate(12 222 196)"><rect x="212" y="194" width="18" height="4.5" rx="1" fill="#43A047"/><path d="M230 194l5 2.2-5 2.3z" fill="#1B5E20"/></g>
`),

  // ---- nails: the manicure table ----
  nails: roomShell({
    id: 'rn', wallTop: '#FFF0F5', wall: '#FBDCE8', side: '#F4C9D9', ceil: '#F9D9E5',
    pattern: '<pattern id="rnP" width="12" height="10" patternUnits="userSpaceOnUse"><rect width="5" height="10" fill="#FFFFFF" opacity=".5"/></pattern>',
    floor: floorTiles('#FFFFFF', '#F6CADB'),
  }, `
<path d="M24 24Q70 34 140 26T256 24" fill="none" stroke="#E8A9C0" stroke-width="1.2"/>
${[40, 64, 88, 112, 136, 160, 184, 208, 232].map((x, i) => `<path d="M${x} ${29 + Math.sin(i) * 2}c-3-2-4-4-3-5.5c1-1.5 3-1 3 .5c0-1.5 2-2 3-.5c1 1.5 0 3.5-3 5.5z" fill="${['#F06292', '#FFD54F', '#BA68C8', '#4FC3F7', '#F06292', '#81C784', '#FF8A65', '#BA68C8', '#F06292'][i]}"/>`).join('')}
<rect x="38" y="63" width="204" height="6" rx="2" fill="#FFFFFF" stroke="#E5A3BC" stroke-width="1.2"/><rect x="42" y="69" width="196" height="3" fill="#3E2723" opacity=".08"/>
${['#F06292', '#E53935', '#FF9800', '#FFD54F', '#81C784', '#4FC3F7', '#5C6BC0', '#BA68C8', '#E6B422'].map((c, i) => bottle(46 + i * 21.5, 47, c, i === 8 || i === 2 ? '#D4A017' : '#4E342E')).join('')}
<ellipse cx="140" cy="188" rx="100" ry="6" fill="#3E2723" opacity=".13"/>
<rect x="54" y="150" width="7" height="36" rx="2" fill="#F3C1D3"/><rect x="219" y="150" width="7" height="36" rx="2" fill="#F3C1D3"/>
<path d="M58 112H222L232 123H48Z" fill="#FFFFFF" stroke="#E5A3BC" stroke-width="1.5" stroke-linejoin="round"/>
<rect x="48" y="123" width="184" height="28" rx="2" fill="#FDEFF4" stroke="#E5A3BC" stroke-width="1.5"/>
<path d="M140 123V151" stroke="#E5A3BC" stroke-width="1.2"/>
<path d="M92 140c-4-3-5-5-3.5-6.5c1.3-1.3 3.5-.5 3.5 1c0-1.5 2.2-2.3 3.5-1c1.5 1.5.5 3.5-3.5 6.5z" fill="#F06292"/><path d="M188 140c-4-3-5-5-3.5-6.5c1.3-1.3 3.5-.5 3.5 1c0-1.5 2.2-2.3 3.5-1c1.5 1.5.5 3.5-3.5 6.5z" fill="#F06292"/>
<path d="M176 75L190 79L176 108L148 104Z" fill="#FFF59D" opacity=".38"/>
<rect x="98" y="103" width="60" height="12" rx="6" fill="#F48FB1" stroke="#D81B60" stroke-width="1.2"/><path d="M104 107H152" stroke="#fff" stroke-width="1.5" opacity=".6"/>
<rect x="164" y="106" width="36" height="8" rx="2" fill="#FFFFFF" stroke="#E5A3BC" stroke-width="1.2"/><path d="M164 110H200" stroke="#F48FB1" stroke-width="2"/>
<ellipse cx="214" cy="113" rx="10" ry="3" fill="#90A4AE"/><path d="M214 112L208 82L188 72" fill="none" stroke="#B0BEC5" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M178 64L196 69L190 81L172 76Z" fill="#F06292" stroke="#C2185B" stroke-width="1.2" stroke-linejoin="round"/>
${bottle(66, 96, '#F06292', '#4E342E')}${bottle(80, 99, '#BA68C8', '#D4A017').replace(/height="16"/, 'height="13"')}
<ellipse cx="140" cy="182" rx="20" ry="5.5" fill="#F06292" stroke="#C2185B" stroke-width="1.2"/><rect x="137.5" y="186" width="5" height="12" fill="#CFD8DC"/><ellipse cx="140" cy="199" rx="12" ry="3" fill="#B0BEC5"/>
`),

  // ---- hair: the salon chair in front of a big mirror ----
  hair: roomShell({
    id: 'rh', wallTop: '#F6F1FD', wall: '#E8DDF8', side: '#DACDF2', ceil: '#EEE6FA',
    pattern: '<pattern id="rhP" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M10 3L14 10L10 17L6 10Z" fill="#FFFFFF" opacity=".5"/></pattern>',
    floor: floorTiles('#FFFFFF', '#CDBCEB'),
  }, `
<defs><linearGradient id="rhG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4FAFF"/><stop offset="1" stop-color="#BFDDF5"/></linearGradient></defs>
${[[104, 32], [121, 22], [140, 18], [159, 22], [176, 32]].map(([x, y]) => bulb(x, y)).join('')}
<path d="M90 122V52A50 42 0 0 1 190 52V122Z" fill="#FFFFFF" stroke="#D4B26A" stroke-width="3"/>
<path d="M98 116V54A42 34 0 0 1 182 54V116Z" fill="url(#rhG)"/>
<path d="M112 60L130 42M118 76L150 44M150 100L170 80" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>
<path d="M124 116V100Q140 90 156 100V116Z" fill="#F48FB1" opacity=".5"/>
<rect x="24" y="64" width="56" height="4" rx="1.5" fill="#FFFFFF" stroke="#CBB8EE"/>
${[[29, 50, 8, 14, '#F48FB1'], [40, 46, 9, 18, '#81D4FA'], [52, 52, 8, 12, '#FFF176'], [63, 48, 9, 16, '#CE93D8']].map(([x, y, w, h, c]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="${c}" stroke="${darken(c, .3)}" stroke-width="1"/><rect x="${x + w / 2 - 2}" y="${y - 4}" width="4" height="4" fill="${darken(c, .35)}"/>`).join('')}
<ellipse cx="42" cy="173" rx="16" ry="3.5" fill="#3E2723" opacity=".15"/>
<path d="M32 152H52L49 172H35Z" fill="#FFAB91" stroke="#E07A5F" stroke-width="1.2"/>
<g fill="#66BB6A" stroke="#388E3C" stroke-width="1"><ellipse cx="34" cy="138" rx="6" ry="13" transform="rotate(-30 34 138)"/><ellipse cx="50" cy="136" rx="6" ry="14" transform="rotate(28 50 136)"/><ellipse cx="42" cy="130" rx="6" ry="15"/></g>
<ellipse cx="140" cy="180" rx="34" ry="5" fill="#3E2723" opacity=".16"/>
<ellipse cx="140" cy="176" rx="22" ry="5" fill="#B0BEC5" stroke="#78909C" stroke-width="1.2"/>
<rect x="136" y="146" width="8" height="30" fill="#CFD8DC" stroke="#90A4AE" stroke-width="1"/>
<rect x="104" y="128" width="11" height="20" rx="4" fill="#EC407A"/><rect x="165" y="128" width="11" height="20" rx="4" fill="#EC407A"/>
<rect x="108" y="138" width="64" height="12" rx="5" fill="#D81B60"/>
<rect x="111" y="90" width="58" height="52" rx="14" fill="#F06292" stroke="#C2185B" stroke-width="2"/>
<g fill="#F8BBD0"><circle cx="126" cy="105" r="2"/><circle cx="140" cy="105" r="2"/><circle cx="154" cy="105" r="2"/><circle cx="133" cy="120" r="2"/><circle cx="147" cy="120" r="2"/></g>
<ellipse cx="226" cy="182" rx="26" ry="4" fill="#3E2723" opacity=".14"/>
<path d="M208 104V172M244 104V172" stroke="#9575CD" stroke-width="2.5"/>
<rect x="203" y="100" width="46" height="5" rx="2" fill="#B39DDB"/><rect x="203" y="136" width="46" height="5" rx="2" fill="#B39DDB"/>
<circle cx="209" cy="175" r="3.5" fill="#7E57C2"/><circle cx="243" cy="175" r="3.5" fill="#7E57C2"/>
<rect x="221" y="85" width="12" height="7" rx="2" fill="#29B6F6"/><ellipse cx="216" cy="90" rx="9" ry="8" fill="#4FC3F7" stroke="#0288D1" stroke-width="1.2"/><rect x="212.5" y="95" width="6" height="10" rx="2" fill="#0288D1"/>
<rect x="233" y="86" width="8" height="14" rx="2" fill="#81C784" stroke="#388E3C" stroke-width="1"/><path d="M234 86V81H241" fill="none" stroke="#388E3C" stroke-width="2"/>
<rect x="210" y="130" width="22" height="5" rx="1.5" fill="#CE93D8"/><path d="M212 135v4M215 135v4M218 135v4M221 135v4M224 135v4M227 135v4M230 135v4" stroke="#9C27B0" stroke-width="1.2"/>
`),

  // ---- makeup: the vanity with the light-bulb mirror ----
  makeup: roomShell({
    id: 'rm', wallTop: '#FFF2F7', wall: '#FFDDEA', side: '#F7C9DA', ceil: '#FCE0EA',
    pattern: '<pattern id="rmP" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.8" fill="#FFFFFF" opacity=".8"/><circle cx="12" cy="12" r="1.8" fill="#FFFFFF" opacity=".8"/></pattern>',
    floor: floorPlanks('#EBC8A5', '#D3A983'),
  }, `
<defs><radialGradient id="rmG" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#F9D3E2"/></radialGradient></defs>
<ellipse cx="140" cy="190" rx="74" ry="12" fill="#FFFFFF"/><ellipse cx="140" cy="190" rx="74" ry="12" fill="none" stroke="#F8BBD0" stroke-width="3" stroke-dasharray="2 5" stroke-linecap="round"/>
<path d="M36 44c-7-5-9-9-6-12c2.5-2.5 6-1 6 1.5c0-2.5 3.5-4 6-1.5c3 3 1 7-6 12z" fill="#F06292"/>
<rect x="220" y="30" width="28" height="24" fill="#FFFFFF" stroke="#D4B26A" stroke-width="2"/><path d="M226 42q4-5 8-1q4-4 8 1q-4 6-8 5q-4 1-8-5z" fill="#E53935"/>
${Array.from({ length: 13 }, (_, k) => { const a = (150 + k * 20) * Math.PI / 180; return bulb(140 + Math.cos(a) * 49, 64 + Math.sin(a) * 52); }).join('')}
<ellipse cx="140" cy="64" rx="40" ry="44" fill="#FFFFFF" stroke="#E7B6C9" stroke-width="2.5"/>
<ellipse cx="140" cy="64" rx="33" ry="37" fill="url(#rmG)"/>
<path d="M120 50L136 34M122 66L148 40" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
<ellipse cx="140" cy="188" rx="102" ry="6" fill="#3E2723" opacity=".12"/>
<path d="M48 149Q44 166 50 184M232 149Q236 166 230 184" fill="none" stroke="#E7B6C9" stroke-width="5" stroke-linecap="round"/>
<path d="M46 112H234L242 121H38Z" fill="#FFFFFF" stroke="#E7B6C9" stroke-width="1.5" stroke-linejoin="round"/>
<rect x="40" y="121" width="200" height="28" rx="2" fill="#FFF5F8" stroke="#E7B6C9" stroke-width="1.5"/>
<rect x="48" y="125" width="62" height="20" rx="2" fill="#FFFFFF" stroke="#EFC6D6"/><rect x="170" y="125" width="62" height="20" rx="2" fill="#FFFFFF" stroke="#EFC6D6"/>
<circle cx="79" cy="135" r="2.6" fill="#E6B422"/><circle cx="201" cy="135" r="2.6" fill="#E6B422"/>
<rect x="66" y="102" width="9" height="10" rx="1" fill="#E6B422"/><rect x="67" y="93" width="7" height="10" rx="3.5" fill="#E53935"/>
<rect x="84" y="104" width="28" height="8" rx="2" fill="#4E342E"/>${['#F8BBD0', '#CE93D8', '#90CAF9', '#FFE082'].map((c, i) => `<rect x="${86 + i * 6.3}" y="105.5" width="5" height="5" rx="1" fill="${c}"/>`).join('')}
<rect x="186" y="97" width="15" height="15" rx="5" fill="#F8BBD0" stroke="#E91E63" stroke-width="1.2"/><rect x="190.5" y="91" width="6" height="7" rx="1" fill="#E6B422"/><path d="M189 101h4" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
<path d="M212 100L208 84M216 100L218 82M220 100L227 86" stroke="#8D6E63" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="207.5" cy="83" rx="2.6" ry="4.4" fill="#F48FB1" transform="rotate(-14 207.5 83)"/><ellipse cx="218" cy="80" rx="2.6" ry="4.4" fill="#5D4037"/><ellipse cx="227.5" cy="85" rx="2.6" ry="4.4" fill="#FFCCBC" transform="rotate(18 227.5 85)"/>
<rect x="207" y="98" width="17" height="14" rx="3" fill="#CE93D8" stroke="#8E24AA" stroke-width="1.2"/>
<ellipse cx="140" cy="194" rx="26" ry="4" fill="#3E2723" opacity=".15"/>
<rect x="114" y="174" width="52" height="16" rx="7" fill="#EC407A"/><ellipse cx="140" cy="174" rx="26" ry="7.5" fill="#F48FB1" stroke="#D81B60" stroke-width="1.2"/>
<g fill="#F8BBD0"><circle cx="130" cy="174" r="1.6"/><circle cx="140" cy="172" r="1.6"/><circle cx="150" cy="174" r="1.6"/></g>
`),

  // ---- clothes: the open wardrobe and a long mirror ----
  clothes: roomShell({
    id: 'rk', wallTop: '#F3F8FF', wall: '#DCEBFC', side: '#CCDFF6', ceil: '#E8F1FD',
    pattern: '<pattern id="rkP" width="14" height="10" patternUnits="userSpaceOnUse"><rect x="6" width="2.2" height="10" fill="#FFFFFF" opacity=".75"/></pattern>',
    floor: floorPlanks('#E9C7A0', '#D0A97E'),
  }, `
<defs><linearGradient id="rkG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7FBFF"/><stop offset="1" stop-color="#C6DDF4"/></linearGradient></defs>
<ellipse cx="150" cy="190" rx="70" ry="11" fill="#F8BBD0"/><ellipse cx="150" cy="190" rx="70" ry="11" fill="none" stroke="#F48FB1" stroke-width="3" stroke-dasharray="3 6" stroke-linecap="round"/>
<ellipse cx="92" cy="182" rx="68" ry="6" fill="#3E2723" opacity=".13"/>
<path d="M30 38L12 46V172L30 180Z" fill="#F7FAFF" stroke="#A9C3E2" stroke-width="1.5" stroke-linejoin="round"/><circle cx="25" cy="110" r="2" fill="#E6B422"/>
<path d="M154 38L172 46V172L154 180Z" fill="#F7FAFF" stroke="#A9C3E2" stroke-width="1.5" stroke-linejoin="round"/><circle cx="159" cy="110" r="2" fill="#E6B422"/>
<rect x="30" y="38" width="124" height="142" rx="3" fill="#FFFFFF" stroke="#A9C3E2" stroke-width="2"/>
<rect x="38" y="46" width="108" height="124" fill="#D6E6F7"/>
<rect x="26" y="32" width="132" height="9" rx="3" fill="#F7FAFF" stroke="#A9C3E2" stroke-width="1.5"/>
<path d="M40 54H144" stroke="#90A4AE" stroke-width="3" stroke-linecap="round"/>
${dressShape(54, 52, '#F48FB1', 54)}${dressShape(76, 52, '#FFD54F', 50)}${shirtShape(97, 52, '#64B5F6')}${dressShape(118, 52, '#BA68C8', 56)}${shirtShape(137, 52, '#80CBC4')}
<rect x="38" y="150" width="108" height="4" fill="#A9C3E2"/>
<ellipse cx="52" cy="164" rx="7" ry="4.5" fill="#E53935"/><ellipse cx="64" cy="164" rx="7" ry="4.5" fill="#E53935"/>
<ellipse cx="88" cy="164" rx="7" ry="4.5" fill="#FFFFFF" stroke="#B0BEC5"/><ellipse cx="100" cy="164" rx="7" ry="4.5" fill="#FFFFFF" stroke="#B0BEC5"/>
<rect x="117" y="156" width="8" height="12" rx="3" fill="#F06292"/><rect x="129" y="156" width="8" height="12" rx="3" fill="#F06292"/>
<path d="M80 32Q80 20 92 20Q104 20 104 32Z" fill="#FFE0B2" stroke="#D7A86E" stroke-width="1.2"/><ellipse cx="92" cy="32" rx="20" ry="4" fill="#FFE0B2" stroke="#D7A86E" stroke-width="1.2"/><path d="M81 29H103" stroke="#F06292" stroke-width="3"/>
<ellipse cx="222" cy="186" rx="26" ry="4" fill="#3E2723" opacity=".14"/>
<path d="M212 150L203 186M232 150L241 186" stroke="#D4B26A" stroke-width="3" stroke-linecap="round"/>
<ellipse cx="222" cy="98" rx="25" ry="56" fill="#FFFFFF" stroke="#D4B26A" stroke-width="3"/>
<ellipse cx="222" cy="98" rx="19.5" ry="50" fill="url(#rkG)"/>
<path d="M210 70L226 52M212 92L232 68M220 136L234 118" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/>
`),

  // ---- photo: the studio with a camera on a tripod ----
  photo: roomShell({
    id: 'rp', wallTop: '#F2FBF5', wall: '#DDF2E5', side: '#CBE8D6', ceil: '#E6F6EC',
    pattern: '<pattern id="rpP" width="28" height="24" patternUnits="userSpaceOnUse"><path d="M7 4l1.2 2.6 2.8.3-2.1 1.9.6 2.8L7 10.2 4.5 11.6l.6-2.8L3 7l2.8-.3Z" fill="#FFFFFF" opacity=".8"/></pattern>',
    floor: floorTiles('#E6ECEF', '#D3DCE1'),
  }, `
<defs><linearGradient id="rpB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B3E2FA"/><stop offset=".75" stop-color="#E3F4FD"/><stop offset="1" stop-color="#F3FAFE"/></linearGradient></defs>
<path d="M76 16H220V150Q220 168 240 176H56Q76 168 76 150Z" fill="url(#rpB)" stroke="#A7CFE6" stroke-width="1.2"/>
<rect x="70" y="11" width="156" height="8" rx="4" fill="#8D6E63"/>
${['#F44336', '#FF9800', '#FFEB3B', '#4CAF50', '#2196F3'].map((c, i) => `<path d="M${100 + i * 6} 128a${48 - i * 6} ${48 - i * 6} 0 0 1 ${96 - i * 12} 0" fill="none" stroke="${c}" stroke-width="6"/>`).join('')}
<g fill="#FFFFFF"><circle cx="100" cy="126" r="9"/><circle cx="110" cy="121" r="11"/><circle cx="121" cy="127" r="8"/><circle cx="178" cy="127" r="8"/><circle cx="189" cy="121" r="11"/><circle cx="199" cy="126" r="9"/></g>
<path d="M148 174l3.5 7 7.6.7-5.7 5 1.7 7.5L148 190l-6.6 4.2 1.7-7.5-5.7-5 7.6-.7Z" fill="#FFD54F" stroke="#F9A825" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M28 30q-8-12 2-16q10-3 10 9q-2 8-12 7z" fill="#F48FB1"/><path d="M30 30q2 14-6 26" fill="none" stroke="#B0BEC5" stroke-width="1"/>
<path d="M46 24q-8-12 2-16q10-3 10 9q-2 8-12 7z" fill="#FFD54F"/><path d="M48 24q0 16 -10 32" fill="none" stroke="#B0BEC5" stroke-width="1"/>
<ellipse cx="54" cy="196" rx="30" ry="4" fill="#3E2723" opacity=".15"/>
<path d="M54 112L35 197M54 112L73 197M54 112L55 192" stroke="#455A64" stroke-width="3" stroke-linecap="round"/>
<rect x="47" y="106" width="14" height="7" rx="2" fill="#37474F"/>
<rect x="33" y="84" width="42" height="24" rx="5" fill="#37474F" stroke="#263238" stroke-width="1.5"/>
<rect x="39" y="79" width="13" height="7" rx="2" fill="#455A64"/><rect x="36" y="87" width="9" height="5" rx="1" fill="#ECEFF1"/>
<circle cx="61" cy="96" r="9" fill="#263238"/><circle cx="61" cy="96" r="5.5" fill="#4FC3F7"/><circle cx="59" cy="94" r="1.8" fill="#fff"/><circle cx="70" cy="88" r="1.6" fill="#F44336"/>
<ellipse cx="240" cy="197" rx="22" ry="3.5" fill="#3E2723" opacity=".14"/>
<path d="M240 94V190M240 186L226 197M240 186L254 197" stroke="#546E7A" stroke-width="3" stroke-linecap="round"/>
<path d="M216 62L160 150L150 60Z" fill="#FFFDE7" opacity=".28"/>
<path d="M216 54L256 46L262 92L220 100Z" fill="#FFFFFF" stroke="#90A4AE" stroke-width="2" stroke-linejoin="round"/>
<path d="M256 46L268 54L268 88L262 92Z" fill="#B0BEC5" stroke="#90A4AE" stroke-width="1.5" stroke-linejoin="round"/>
<ellipse cx="238" cy="73" rx="14" ry="16" fill="#FFFDE7" opacity=".9"/>
`),
};
const ROOM_LABEL = { color: 'تلوين', nails: 'أظافر', hair: 'شعر', makeup: 'مكياج', clothes: 'ملابس', photo: 'صورة' };
// where each room sits in the house (same places as the old cards: right to left, top row first)
const ROOM_POS = { color: [654, 206], nails: [360, 206], hair: [66, 206], makeup: [654, 428], clothes: [360, 428], photo: [66, 428] };

// ---------- the house around the rooms: wooden frame, pink roof, the moon window, a chimney ----------
const HOUSE_R = 1000 / 720;
function houseFrameSvg() {
  let scallops = '';
  for (let y = 52, r = 0; y < 214; y += 23, r++) for (let x = (r % 2) * 16 - 16; x < 1010; x += 32) scallops += `<path d="M${x} ${y}a16 16 0 0 0 32 0" fill="none" stroke="#D9578A" stroke-width="3" opacity=".45"/>`;
  const recess = Object.values(ROOM_POS).map(([x, y]) => `<rect x="${x - 4}" y="${y - 4}" width="288" height="214" rx="3" fill="#B7834F"/>`).join('');
  let stones = ''; for (let k = 0; k < 15; k++) stones += `<path d="M${60 + k * 64} 652V676M${92 + k * 64} 676V700" stroke="#CDBBA8" stroke-width="3"/>`;
  const bush = (cx, s) => `<g transform="translate(${cx} 700) scale(${s} 1)"><circle cx="-34" cy="-22" r="26" fill="#6DBA71"/><circle cx="0" cy="-36" r="34" fill="#7CC47F"/><circle cx="34" cy="-20" r="26" fill="#6DBA71"/><circle cx="-10" cy="-14" r="22" fill="#5FAF64"/><circle cx="22" cy="-10" r="18" fill="#5FAF64"/>${[[-30, -30, '#F48FB1'], [-6, -50, '#FFFFFF'], [18, -34, '#F48FB1'], [36, -24, '#FFF59D'], [-18, -18, '#FFFFFF']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="5" fill="${c}"/><circle cx="${x}" cy="${y}" r="2" fill="#FFB300"/>`).join('')}</g>`;
  return `<svg class="frame" viewBox="0 0 1000 720" preserveAspectRatio="none" aria-hidden="true">
<defs>
<linearGradient id="hWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7DDB9"/><stop offset="1" stop-color="#EAC593"/></linearGradient>
<linearGradient id="hRoof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F9AFC9"/><stop offset="1" stop-color="#EC6F9B"/></linearGradient>
<radialGradient id="hNight" cx=".4" cy=".35" r=".85"><stop offset="0" stop-color="#5C6BC0"/><stop offset="1" stop-color="#1A237E"/></radialGradient>
<clipPath id="hRoofClip"><path d="M14 206L500 22L986 206Z"/></clipPath>
</defs>
<ellipse cx="500" cy="704" rx="492" ry="14" fill="#2E4A1F" opacity=".18"/>
<rect x="740" y="64" width="58" height="96" fill="#F29BAE" stroke="#B0476B" stroke-width="4"/>
<path d="M740 86H798M740 108H798M769 64V86M754 86V108M784 86V108" stroke="#D97A8F" stroke-width="3"/>
<rect x="731" y="52" width="76" height="17" rx="5" fill="#F8BBD0" stroke="#B0476B" stroke-width="4"/>
<g class="smoke" fill="#FFFFFF"><circle cx="772" cy="38" r="10"/><circle cx="788" cy="22" r="13"/><circle cx="806" cy="6" r="15"/></g>
<rect x="50" y="188" width="900" height="464" rx="4" fill="url(#hWood)" stroke="#C99A66" stroke-width="5"/>
${recess}
<rect x="52" y="413" width="896" height="14" fill="#DDAE77"/><path d="M52 414H948" stroke="#FFF3E0" stroke-width="2" opacity=".85"/>
<rect x="34" y="648" width="932" height="54" rx="9" fill="#E9DDD0" stroke="#BCA58E" stroke-width="4"/>
<path d="M37 676H963" stroke="#CDBBA8" stroke-width="3"/>${stones}
<path d="M14 206L500 22L986 206Z" fill="url(#hRoof)"/>
<g clip-path="url(#hRoofClip)">${scallops}</g>
<path d="M14 206L500 22L986 206Z" fill="none" stroke="#B0476B" stroke-width="6" stroke-linejoin="round"/>
<path d="M4 214L500 14L996 214" fill="none" stroke="#FFFFFF" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M4 214L500 14L996 214" fill="none" stroke="#F3B5CB" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 6)"/>
<circle cx="500" cy="128" r="50" fill="#FFFFFF" stroke="#B0476B" stroke-width="5"/>
<circle cx="500" cy="128" r="39" fill="url(#hNight)"/>
<g class="moon"><circle cx="494" cy="130" r="24" fill="#FFE082"/><circle cx="505" cy="122" r="21" fill="#2B3990"/></g>
<g class="stars" fill="#FFFFFF"><circle cx="520" cy="146" r="2.6"/><circle cx="486" cy="104" r="2"/><circle cx="522" cy="112" r="1.6"/><circle cx="476" cy="146" r="1.6"/></g>
${bush(46, 1)}${bush(954, -1)}
</svg>`;
}
function buildHouse() {
  const house = document.querySelector('#home .house'); if (!house) return;
  house.innerHTML = houseFrameSvg() + Object.entries(ROOM_POS).map(([id, [x, y]]) =>
    `<button class="room" data-room="${id}" style="left:${x / 10}%;top:${(y / 7.2).toFixed(3)}%;width:28%;height:${(206 / 7.2).toFixed(3)}%">${ROOM_ART[id]}<span class="lbl">${ROOM_LABEL[id]}</span></button>`).join('');
}
buildHouse();

// ---------- fitting it all: the house as big as its corner allows, everyone on the same lawn ----------
// (measured with offsets, never with screen rectangles: the house may be in the middle of a zoom)
function offsetIn(el, top) { let x = 0, y = 0; for (let e = el; e && e !== top; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; }
function layoutHome() {
  const home = document.getElementById('home'); if (home.hidden) return;
  const house = home.querySelector('.house'), yard = home.querySelector('.yard'), girl = document.getElementById('homeGirl');
  const portrait = matchMedia('(orientation: portrait)').matches;
  let w;
  if (portrait) {
    yard.style.paddingBottom = '';
    w = Math.min(yard.clientWidth, home.clientHeight * .47 * HOUSE_R);
  } else {
    // the house stands on the line where her feet are
    const g = offsetIn(girl, home), y = offsetIn(yard, home);
    const lift = Math.max(0, (y.y + y.h) - (g.y + g.h));
    yard.style.paddingBottom = lift + 'px';
    w = Math.min(yard.clientWidth, (yard.clientHeight - lift) * HOUSE_R);
  }
  w = Math.max(120, Math.floor(w));
  house.style.width = w + 'px'; house.style.height = Math.round(w / HOUSE_R) + 'px';
  home.style.setProperty('--hk', (w / 1000).toFixed(4));
  // the lawn starts a little above the house's base
  const h = offsetIn(house, home);
  home.style.setProperty('--gt', Math.round(h.y + h.h * .965) + 'px');
}
addEventListener('resize', () => { layoutHome(); });
if (window.ResizeObserver) new ResizeObserver(() => layoutHome()).observe(document.getElementById('home'));
