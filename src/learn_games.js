
// ===================================================================
//  learn_games.js — the learning games added beside the four first ones: numbers ١٢٣, the Arabic
//  letters, writing with a finger, memory cards, shadows, «وين خشمها؟» on the girl, what comes
//  next, which one is different, what does it eat, who says it, and faces. Each game hands the
//  engine (colorgame.js) one round at a time, sized by the level it has reached with her (0–3).
//  A spoken line is a string (one recording) or { t, parts }: the whole sentence for the device's
//  voice, and the recorded pieces that say it in Lulu's voice once they exist.
// ===================================================================
const NUMW = ['', 'واحد', 'اثنين', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة'];
const NUM_GLYPH = ['', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '١٠'];
const NUM_COL = ['', '#E53935', '#FB8C00', '#F9A825', '#43A047', '#00ACC1', '#1E88E5', '#8E24AA', '#D81B60', '#6D4C41', '#00897B'];
// the letters: as written, the name, a word it starts and that word's picture (page:… a colouring page, shape:…, or a drawing in learn_art.js)
const LETTERS = [
  ['أ', 'الألف', 'أسد', 'page:04-lion'], ['ب', 'الباء', 'بطة', 'page:06-duck'], ['ت', 'التاء', 'تفاحة', 'page:12-apple'], ['ث', 'الثاء', 'ثعلب', 'fox'],
  ['ج', 'الجيم', 'جمل', 'camel'], ['ح', 'الحاء', 'حصان', 'horse'], ['خ', 'الخاء', 'خروف', 'sheep'], ['د', 'الدال', 'دب', 'page:10-bear'],
  ['ذ', 'الذال', 'ذرة', 'corn'], ['ر', 'الراء', 'رمانة', 'pomegranate'], ['ز', 'الزاي', 'زرافة', 'giraffe'], ['س', 'السين', 'سمكة', 'page:03-fish'],
  ['ش', 'الشين', 'شمس', 'sun'], ['ص', 'الصاد', 'صاروخ', 'rocket'], ['ض', 'الضاد', 'ضفدع', 'frog'], ['ط', 'الطاء', 'طيارة', 'plane'],
  ['ظ', 'الظاء', 'ظرف', 'envelope'], ['ع', 'العين', 'عصفور', 'bird'], ['غ', 'الغين', 'غيمة', 'cloud'], ['ف', 'الفاء', 'فراشة', 'page:08-butterfly'],
  ['ق', 'القاف', 'قمر', 'moon'], ['ك', 'الكاف', 'كلب', 'page:02-dog'], ['ل', 'اللام', 'ليمونة', 'lemon'], ['م', 'الميم', 'موزة', 'page:14-banana'],
  ['ن', 'النون', 'نجمة', 'shape:star'], ['ه', 'الهاء', 'هلال', 'shape:moon'], ['و', 'الواو', 'وردة', 'page:15-flower'], ['ي', 'الياء', 'يد', 'hand'],
].map(([ch, n, w, pic], i) => ({ ch, n, w, pic, col: ['#E53935', '#FB8C00', '#43A047', '#1E88E5', '#8E24AA', '#D81B60', '#00897B'][i % 7] }));
const LETTER = {}; LETTERS.forEach(l => { LETTER[l.ch] = l; });
// the letters of her name first, then the ones she already has pictures for, then all of them
const LETTER_POOL = [['ق', 'م', 'ر', 'ب', 'أ'], ['ق', 'م', 'ر', 'ب', 'أ', 'ت', 'د', 'س', 'ف', 'ك', 'ن', 'ه', 'و'], null, null];
const LOOK_ALIKE = [['ب', 'ت', 'ث', 'ن', 'ي'], ['ج', 'ح', 'خ'], ['د', 'ذ'], ['ر', 'ز', 'و'], ['س', 'ش'], ['ص', 'ض'], ['ط', 'ظ'], ['ع', 'غ'], ['ف', 'ق'], ['ك', 'ل'], ['م', 'ه']];
// which animals are «هي» (for وين ظلّها؟ / وش تاكل؟)
const ANIMAL_SHE = { '01-cat': 1, '03-fish': 1, '06-duck': 1, '07-turtle': 1, '08-butterfly': 1 };
const ANIMAL_AL = { '01-cat': 'القطة', '02-dog': 'الكلب', '03-fish': 'السمكة', '04-lion': 'الأسد', '05-elephant': 'الفيل', '06-duck': 'البطة', '07-turtle': 'السلحفاة', '08-butterfly': 'الفراشة', '09-rabbit': 'الأرنب', '10-bear': 'الدب' };
const FOODS = { carrot: 'جزرة', fish: 'سمكة', bone: 'عظمة', honey: 'عسل', banana: 'موزة', bread: 'خبز', meat: 'لحم', flower: 'وردة', strawberry: 'فراولة' };
const EATS = [['09-rabbit', 'carrot'], ['01-cat', 'fish'], ['02-dog', 'bone'], ['10-bear', 'honey'], ['05-elephant', 'banana'], ['06-duck', 'bread'], ['04-lion', 'meat'], ['08-butterfly', 'flower'], ['07-turtle', 'strawberry']];
const WHO_SAYS = [['مين يقول مياو؟', '01-cat'], ['مين يقول هو هو؟', '02-dog'], ['مين يقول كواك كواك؟', '06-duck'], ['مين يقول غرررر؟', '04-lion'], ['مين يسبح؟', '03-fish'],
  ['مين يطير؟', '08-butterfly'], ['مين ينط؟', '09-rabbit'], ['مين عنده خرطوم؟', '05-elephant'], ['مين يمشي شوي شوي؟', '07-turtle'], ['مين يحب العسل؟', '10-bear']];
const FEELINGS = [{ k: 'happy', n: 'الفرحان' }, { k: 'sad', n: 'الزعلان' }, { k: 'surprised', n: 'المتفاجئ' }, { k: 'sleepy', n: 'النعسان' }];
const COUNT_THINGS = [{ k: 'duck', q: 'كم بطة؟' }, { k: 'apple', q: 'كم تفاحة؟' }, { k: 'star', q: 'كم نجمة؟' }, { k: 'fish', q: 'كم سمكة؟' }, { k: 'balloon', q: 'كم بالونة؟' }];
const lgPick = (a, n) => cgShuffle(a).slice(0, n);
const lgOne = a => a[Math.floor(Math.random() * a.length)];
const lgN = (lv, a) => a[Math.max(0, Math.min(a.length - 1, lv))];
// pictures
function lgPageSvg(p, opt) { const pg = PAGES.find(x => x.name === p); const o = opt || {}; return `<svg viewBox="-20 -20 640 640" aria-hidden="true">${o.bare ? '' : '<circle cx="300" cy="300" r="306" fill="#FFFFFF" stroke="#E2B970" stroke-width="14"/>'}${pg ? (o.dark ? lgDark(pg.shapes) : shapeSvg(pg.shapes, true, 11)) : ''}</svg>`; }
// an animal's shadow: the same outline, one dark colour
function lgDark(shapes) { return shapes.map(([t, at]) => { const o = Object.assign({}, at); delete o.line; return `<${t} ${Object.entries(o).map(([k, v]) => `${k}="${v}"`).join(' ')} fill="#4A3F5C" stroke="#4A3F5C" stroke-width="11" stroke-linejoin="round"/>`; }).join(''); }
function lgMoonSvg() { return LART.svg(`<circle cx="60" cy="60" r="46" fill="#FFF3B0" ${LART.E}/><circle cx="42" cy="40" r="8" fill="#F5E27A"/><circle cx="78" cy="78" r="6" fill="#F5E27A"/><circle cx="82" cy="44" r="4" fill="#F5E27A"/>${LART.eye(48, 62, 4)}${LART.eye(72, 62, 4)}<path d="M50 76q10 8 20 0" fill="none" stroke="#5D4037" stroke-width="3.6" stroke-linecap="round"/><circle cx="38" cy="72" r="5" fill="#FF8A65" opacity=".4"/><circle cx="82" cy="72" r="5" fill="#FF8A65" opacity=".4"/>`); }
function lgPicSvg(pic) {
  if (pic.indexOf('page:') === 0) return lgPageSvg(pic.slice(5));
  if (pic.indexOf('shape:') === 0) return cgShapeSvg(pic.slice(6), pic === 'shape:star' ? '#FFD54F' : '#FFCA28');
  if (pic === 'moon') return lgMoonSvg();
  return LART.pic(pic);
}
function lgFoodSvg(k) { return k === 'fish' ? lgPageSvg('03-fish', { bare: true }) : k === 'banana' ? lgPageSvg('14-banana', { bare: true }) : k === 'flower' ? lgPageSvg('15-flower', { bare: true }) : k === 'strawberry' ? lgPageSvg('13-strawberry', { bare: true }) : LART.pic({ meat: 'drumstick' }[k] || k); }
function lgCountSvg(k) { return k === 'duck' ? lgPageSvg('06-duck', { bare: true }) : k === 'apple' ? lgPageSvg('12-apple', { bare: true }) : k === 'fish' ? lgPageSvg('03-fish', { bare: true }) : k === 'star' ? cgShapeSvg('star', '#FFD54F') : balloonSvg(lgOne(CG_COLORS).c); }
// a big glyph, centred on its own ink (measured once from the font: [left, right, ascent, descent] at 100px)
const GLYPH_BOX = {"أ":[14.2,11.8,99,1],"ب":[40.6,41.4,46,24],"ت":[40.6,41.4,61,2],"ث":[40.6,41.4,76,2],"ج":[29.4,31.6,46,35],"ح":[29.4,31.6,46,35],"خ":[29.4,31.6,68,35],"د":[25,24,53,0],"ذ":[25,24,76,0],"ر":[27,18,41,26],"ز":[27,18,64,26],"س":[59.1,57.9,45,25],"ش":[59.1,57.9,74,25],"ص":[62.2,61.8,46,25],"ض":[62.2,61.8,69,25],"ط":[34.8,34.2,68,0],"ظ":[34.8,34.2,69,0],"ع":[26,33,54,36],"غ":[26,33,77,36],"ف":[41.1,40.9,84,2],"ق":[36,35,63,25],"ك":[36.2,34.8,68,2],"ل":[32.2,29.8,68,21],"م":[30.4,28.6,44,36],"ن":[32.5,31.5,47,25],"ه":[24.8,24.2,52,1],"و":[24.7,22.3,44,26],"ي":[35.7,36.3,47,46],"١":[11.5,11.5,66,1],"٢":[25.6,25.4,66,1],"٣":[33.3,33.7,66,1],"٤":[24.7,23.3,67,1],"٥":[23.2,23.8,59,1],"٦":[25.6,24.4,67,1],"٧":[31.1,30.9,66,1],"٨":[31.1,30.9,66,1],"٩":[27.6,27.4,67,1],"١٠":[28.7,25.3,66,1]};
function glyphFit(ch, w, h, maxF) {
  const b = GLYPH_BOX[ch] || [30, 30, 60, 20], f = Math.min(maxF || 100, h * 100 / (b[2] + b[3]), w * 100 / (b[0] + b[1]));
  return { f, dx: -(b[1] - b[0]) / 2 * f / 100, dy: (b[2] - b[3]) / 2 * f / 100 };
}
function lgGlyphSvg(ch, col, opt) {
  const o = opt || {}, g = glyphFit(ch, o.w || 80, o.h || 76, o.max || 100);
  return LART.svg(`${o.noCard ? '' : `<rect x="6" y="6" width="108" height="108" rx="26" fill="${o.bg || '#FFFFFF'}" ${LART.E}/>`}`
    + `<text x="${(60 + g.dx).toFixed(1)}" y="${(60 + g.dy).toFixed(1)}" text-anchor="middle" font-family="QamarDisplay, 'Segoe UI', Tahoma, sans-serif" font-weight="800" font-size="${g.f.toFixed(1)}" fill="${col}" stroke="rgba(60,30,20,.35)" stroke-width="2.4" paint-order="stroke">${ch}</text>`);
}
const numItem = n => ({ key: 'n' + n, svg: lgGlyphSvg(NUM_GLYPH[n], NUM_COL[n]), cls: 'sq card', name: NUMW[n] });
const letterItem = l => ({ key: l.ch, svg: lgGlyphSvg(l.ch, l.col), cls: 'sq card', name: l.n, after: { t: l.n + '! ' + l.w + '!', parts: [l.n, l.w] }, pic: lgPicSvg(l.pic), word: l.w, letter: l.ch });
const numAsk = n => ({ t: 'وين رقم ' + NUMW[n] + '؟', parts: ['وين رقم…', NUMW[n]] });
const animalItem = a => ({ key: a.p, n: a.n, svg: cgAnimalSvg(a.p), cls: 'sq', name: a.n });
const PRAISE = ['برافو! لقيتيه!', 'صح! شاطرة!', 'برافو يا قمر!'];

const LEARN_GAMES = {
  numbers: {
    name: 'الأرقام', win: { show: 'بطلة الأرقام!', say: 'كمّلنا! إنتي بطلة الأرقام!' },
    icon: () => LART.svg(`<g transform="translate(2 30) scale(.4)">${lgGlyphSvg('١', NUM_COL[1]).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><g transform="translate(38 30) scale(.4)">${lgGlyphSvg('٢', NUM_COL[2]).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><g transform="translate(74 30) scale(.4)">${lgGlyphSvg('٣', NUM_COL[4]).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`),
    // even rounds: find the number; odd rounds: count the things, then find their number
    round(lv, r) {
      const top = lgN(lv, [3, 5, 7, 10]), n = lgN(lv, [2, 3, 3, 4]);
      if (r % 2) {
        const c = Math.min(top, lgN(lv, [3, 4, 5, 6])), lo = lgN(lv, [1, 2, 3, 3]), k = lo + Math.floor(Math.random() * (c - lo + 1)), thing = lgOne(COUNT_THINGS);
        const near = cgShuffle(NUM_GLYPH.map((_, i) => i).filter(i => i >= 1 && i <= Math.max(top, k) && i !== k)).sort((a, b) => Math.abs(a - k) - Math.abs(b - k)).slice(0, n - 1);
        const items = cgShuffle([k].concat(near)).map(numItem);
        return { count: { n: k, svg: lgCountSvg(thing.k), ask: thing.q }, items, target: items.find(it => it.key === 'n' + k), ask: numAsk(k) };
      }
      const ks = lgPick(NUM_GLYPH.map((_, i) => i).filter(i => i >= 1 && i <= top), n), items = ks.map(numItem), t = lgOne(ks);
      return { items, target: items.find(it => it.key === 'n' + t), ask: numAsk(t) };
    },
  },
  letters: {
    name: 'الحروف', win: { show: 'بطلة الحروف!', say: 'كمّلنا! إنتي بطلة الحروف!' },
    icon: () => LART.svg(`<g transform="translate(6 18) scale(.5)">${lgGlyphSvg('أ', '#E53935').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><g transform="translate(56 46) scale(.5)">${lgGlyphSvg('ب', '#1E88E5').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`),
    round(lv, r, st) {
      const n = lgN(lv, [2, 3, 3, 4]), pool = (LETTER_POOL[lv] || LETTERS.map(l => l.ch)).slice();
      st.seen = st.seen || [];
      const fresh = pool.filter(ch => st.seen.indexOf(ch) < 0), t = lgOne(fresh.length ? fresh : pool); st.seen.push(t);
      let others = pool.filter(ch => ch !== t);
      if (lv >= 3) { const g = LOOK_ALIKE.find(a => a.indexOf(t) >= 0); if (g) others = cgShuffle(g.filter(ch => ch !== t)).concat(cgShuffle(others.filter(ch => g.indexOf(ch) < 0))); }
      else others = cgShuffle(others);
      const items = cgShuffle([t].concat(others.slice(0, n - 1))).map(ch => letterItem(LETTER[ch]));
      return { items, target: items.find(it => it.key === t), ask: { t: 'وين حرف ' + LETTER[t].n + '؟', parts: ['وين حرف…', LETTER[t].n] } };
    },
  },
  trace: { name: 'نكتب', mode: 'trace', win: { show: 'شاطرة!', say: 'كمّلنا! شاطرة يا قمر!' },
    icon: () => LART.svg(`<text x="56" y="88" text-anchor="middle" font-family="QamarDisplay, sans-serif" font-weight="800" font-size="92" fill="#FFF3E0" stroke="#8E24AA" stroke-width="3" stroke-dasharray="7 6">ب</text><g transform="translate(66 52) scale(.46) rotate(-20 60 60)">${LART.P.hand}</g>`) },
  memory: { name: 'الذاكرة', mode: 'memory', rounds: 1, win: { show: 'ذاكرتك قوية!', say: 'كمّلنا! ذاكرتك قوية!' },
    icon: () => LART.svg(`<rect x="10" y="22" width="56" height="76" rx="12" fill="#F48FB1" ${LART.E} transform="rotate(-8 38 60)"/><text x="38" y="72" text-anchor="middle" font-family="QamarDisplay, sans-serif" font-weight="800" font-size="40" fill="#fff" transform="rotate(-8 38 60)">؟</text><rect x="54" y="22" width="56" height="76" rx="12" fill="#fff" ${LART.E} transform="rotate(8 82 60)"/><g transform="translate(56 34) scale(.085) rotate(8 300 300)">${(PAGES.find(x => x.name === '01-cat') || { shapes: [] }).shapes.length ? shapeSvg(PAGES.find(x => x.name === '01-cat').shapes, true, 11) : ''}</g>`) },
  shadows: {
    name: 'الظلال', win: { show: 'شاطرة!', say: 'كمّلنا! شاطرة يا قمر!' },
    icon: () => LART.svg(`<g transform="translate(46 30) scale(.12)">${lgDark((PAGES.find(x => x.name === '01-cat') || { shapes: [] }).shapes)}</g><g transform="translate(4 14) scale(.13)">${shapeSvg((PAGES.find(x => x.name === '01-cat') || { shapes: [] }).shapes, true, 11)}</g>`),
    round(lv) {
      const n = lgN(lv, [2, 3, 3, 4]), as = lgPick(CG_ANIMALS, n), a = lgOne(as), she = ANIMAL_SHE[a.p];
      const items = as.map(x => ({ key: x.p, svg: lgPageSvg(x.p, { dark: true, bare: true }), cls: 'sq', name: x.n }));
      return { show: [lgPageSvg(a.p)], items, target: items.find(it => it.key === a.p), ask: { t: 'وين ظل ' + ANIMAL_AL[a.p] + '؟', parts: [a.n, she ? 'وين ظلّها؟' : 'وين ظلّه؟'] } };
    },
  },
  body: { name: 'الجسم', mode: 'body', win: { show: 'شاطرة!', say: 'كمّلنا! شاطرة يا قمر!' },
    icon: () => LART.svg(`<path d="M24 64q-4-46 36-48 40 2 36 48l-8 34H32z" fill="#5D3A1A" ${LART.E}/><circle cx="60" cy="62" r="32" fill="#FFD9C2" ${LART.E}/><path d="M30 50q10-26 30-24 22-2 30 24-16-10-30-8-16-2-30 8z" fill="#5D3A1A"/>${LART.eye(48, 62, 4)}${LART.eye(72, 62, 4)}<path d="M58 70q2 4 4 0" fill="none" stroke="#C88E7A" stroke-width="3" stroke-linecap="round"/><path d="M52 80q8 6 16 0" fill="none" stroke="#E57373" stroke-width="4" stroke-linecap="round"/><circle cx="42" cy="74" r="5" fill="#F48FB1" opacity=".6"/><circle cx="78" cy="74" r="5" fill="#F48FB1" opacity=".6"/>`) },
  pattern: {
    name: 'وش يجي بعده؟', win: { show: 'شاطرة!', say: 'كمّلنا! شاطرة يا قمر!' },
    icon: () => LART.svg(`<g transform="translate(-2 22) scale(.34)">${balloonSvg('#EF5350').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><g transform="translate(30 22) scale(.34)">${balloonSvg('#42A5F5').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><g transform="translate(62 22) scale(.34)">${balloonSvg('#EF5350').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><circle cx="104" cy="46" r="15" fill="#fff" stroke="#8E24AA" stroke-width="3" stroke-dasharray="5 4"/><text x="104" y="56" text-anchor="middle" font-family="QamarDisplay, sans-serif" font-weight="800" font-size="26" fill="#8E24AA">؟</text>`),
    round(lv) {
      // the kind of things: balloons by colour, then shapes, then animals; the rule: AB, ABC, AAB, AABB
      const kind = lgN(lv, ['bal', 'bal', 'shape', 'animal']), rule = lgOne(lgN(lv, [['AB'], ['AB', 'ABC'], ['ABC', 'AAB'], ['AABB', 'ABC', 'AAB']]));
      const k = rule.indexOf('C') >= 0 ? 3 : 2, n = lgN(lv, [2, 3, 3, 4]);
      let pool;
      if (kind === 'bal') pool = lgPick(CG_COLORS, 4).map(c => ({ key: c.c, svg: balloonSvg(c.c), name: c.n }));
      else if (kind === 'shape') { const col = lgPick(CG_COLORS, 4); pool = lgPick(CG_SHAPES, 4).map((s, i) => ({ key: s.k, svg: cgShapeSvg(s.k, col[i].c), name: s.n, cls: 'sq' })); }
      else pool = lgPick(CG_ANIMALS, 4).map(a => ({ key: a.p, svg: cgAnimalSvg(a.p), name: a.n, cls: 'sq' }));
      const unit = rule.split('').map(ch => pool['ABC'.indexOf(ch)]), len = rule.length >= 4 ? rule.length + 2 : rule.length * 2;
      const seq = []; for (let i = 0; i < len; i++) seq.push(unit[i % unit.length]);
      const ans = unit[len % unit.length], items = cgShuffle([ans].concat(pool.filter(p => p !== ans).slice(0, n - 1))).map(p => Object.assign({}, p));
      return { show: seq.map(p => p.svg).concat(['?']), showCls: kind === 'bal' ? '' : 'sq', items, target: items.find(it => it.key === ans.key), ask: 'وش يجي بعده؟' };
    },
  },
  odd: {
    name: 'مين مو مثلهم؟', win: { show: 'شاطرة!', say: 'كمّلنا! شاطرة يا قمر!' },
    icon: () => LART.svg(`<g stroke="rgba(60,30,20,.45)" stroke-width="3"><circle cx="26" cy="36" r="16" fill="#66BB6A"/><circle cx="94" cy="36" r="16" fill="#66BB6A"/><circle cx="26" cy="88" r="16" fill="#66BB6A"/></g><path d="M94 70l6 13 14 1-11 9 4 14-13-8-13 8 4-14-11-9 14-1z" fill="#FFA726" stroke="rgba(60,30,20,.45)" stroke-width="3" stroke-linejoin="round"/>`),
    round(lv) {
      const n = lgN(lv, [4, 4, 4, 5]); let same, odd;
      if (lv === 0) { const [a, b] = lgPick(CG_ANIMALS, 2); same = () => animalItem(a); odd = animalItem(b); }
      else if (lv === 1) { const [a, b] = lgPick(CG_COLORS, 2); same = () => ({ key: a.c, svg: balloonSvg(a.c), name: a.n }); odd = { key: b.c, svg: balloonSvg(b.c), name: b.n }; }
      else { const [a, b] = lgPick(CG_SHAPES, 2), cols = lgPick(CG_COLORS, 6); let i = 0; same = () => ({ key: a.k, svg: cgShapeSvg(a.k, lv >= 3 ? cols[0].c : cols[i++].c), name: a.n, cls: 'sq' }); odd = { key: b.k, svg: cgShapeSvg(b.k, cols[lv >= 3 ? 0 : 5].c), name: b.n, cls: 'sq' }; }
      const list = []; for (let i = 0; i < n - 1; i++) list.push(Object.assign(same(), { key: 'same' + i }));
      odd = Object.assign({}, odd, { key: 'odd' });
      const items = cgShuffle(list.concat([odd]));
      return { items, target: odd, ask: 'مين مو مثلهم؟' };
    },
  },
  food: {
    name: 'وش ياكل؟', win: { show: 'شاطرة!', say: 'كمّلنا! شاطرة يا قمر!' },
    icon: () => LART.svg(`<g transform="translate(0 14) scale(.62)">${LART.P.carrot}</g><g transform="translate(50 40) scale(.58)">${LART.P.bone}</g>`),
    round(lv) {
      const n = lgN(lv, [2, 3, 3, 4]), pairs = lgPick(EATS, n), [a, f] = lgOne(pairs), she = ANIMAL_SHE[a];
      const items = pairs.map(([, k]) => ({ key: k, svg: lgFoodSvg(k), cls: 'sq', name: FOODS[k] }));
      const t = items.find(it => it.key === f); t.after = a === '10-bear' ? 'الدب يحب العسل!' : lgOne(PRAISE);
      return { show: [lgPageSvg(a)], items, target: t, ask: { t: (she ? 'وش تاكل ' : 'وش ياكل ') + ANIMAL_AL[a] + '؟', parts: [CG_ANIMALS.find(x => x.p === a).n, she ? 'وش تاكل؟' : 'وش ياكل؟'] } };
    },
  },
  who: {
    name: 'مين يقول؟', win: { show: 'شاطرة!', say: 'كمّلنا! شاطرة يا قمر!' },
    icon: () => LART.svg(`<g transform="translate(-6 22) scale(.15)">${shapeSvg((PAGES.find(x => x.name === '01-cat') || { shapes: [] }).shapes, true, 11)}</g><path d="M66 14h44q6 0 6 6v26q0 6-6 6H86l-12 12 2-12h-10q-6 0-6-6V20q0-6 6-6z" fill="#fff" ${LART.E}/><g fill="#8E24AA"><circle cx="76" cy="33" r="4"/><circle cx="88" cy="33" r="4"/><circle cx="100" cy="33" r="4"/></g>`),
    round(lv, r, st) {
      const n = lgN(lv, [2, 3, 3, 4]); st.seen = st.seen || [];
      const fresh = WHO_SAYS.filter(w => st.seen.indexOf(w[0]) < 0), w = lgOne(fresh.length ? fresh : WHO_SAYS); st.seen.push(w[0]);
      const a = CG_ANIMALS.find(x => x.p === w[1]), others = lgPick(CG_ANIMALS.filter(x => x.p !== w[1]), n - 1);
      const items = cgShuffle([a].concat(others)).map(animalItem), t = items.find(it => it.key === a.p); t.after = FRIEND_SAY[a.p];
      return { items, target: t, ask: w[0] };
    },
  },
  faces: {
    name: 'الوجوه', win: { show: 'شاطرة!', say: 'كمّلنا! شاطرة يا قمر!' },
    icon: () => LART.face('happy'),
    round(lv) {
      const n = lgN(lv, [2, 3, 4, 4]), fs = lgPick(FEELINGS, n), t = lgOne(fs);
      const items = fs.map(f => ({ key: f.k, svg: LART.face(f.k), cls: 'sq', name: f.n }));
      return { items, target: items.find(it => it.key === t.k), ask: { t: 'وين الوجه ' + t.n + '؟', parts: ['وين الوجه…', t.n] } };
    },
  },
};
