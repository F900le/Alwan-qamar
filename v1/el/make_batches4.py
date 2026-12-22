# new lines for the learning games (numbers, letters, tracing, memory, shadows, body, patterns, odd one out, food, who says, faces, growth)
import json
L = []   # (key, say, kind)  kind: w = a word/label, q = a question, x = an excited line
def w(k, s=None): L.append((k, s or k, 'w'))
def q(k, s=None): L.append((k, s or k, 'q'))
def x(k, s=None): L.append((k, s or k, 'x'))
# picker tiles
for k, s in [('الأرقام', None), ('الحروف', None), ('نكتب', 'نِكتب'), ('الذاكرة', None), ('الظلال', 'الظِّلال'), ('الجسم', None), ('الوجوه', None)]: w(k, s)
q('مين يقول؟')
# numbers
for k, s in [('واحد', None), ('اثنين', 'اثْنين'), ('ثلاثة', None), ('أربعة', None), ('خمسة', None), ('ستة', 'سِتّة'), ('سبعة', None), ('ثمانية', None), ('تسعة', None), ('عشرة', None)]: w(k, s)
for k in ['كم بطة؟', 'كم تفاحة؟', 'كم نجمة؟', 'كم سمكة؟', 'كم بالونة؟']: q(k)
x('كمّلنا! إنتي بطلة الأرقام!')
# letters: names (with the article), the prefixes, words that start them
for k in ['الألف', 'الباء', 'التاء', 'الثاء', 'الجيم', 'الحاء', 'الخاء', 'الدال', 'الذال', 'الراء', 'الزاي', 'السين', 'الشين', 'الصاد', 'الضاد', 'الطاء', 'الظاء', 'العين', 'الغين', 'الفاء', 'القاف', 'الكاف', 'اللام', 'الميم', 'النون', 'الهاء', 'الواو', 'الياء']: w(k)
q('وين حرف…'); q('وين رقم…'); q('وين الوجه…')
for k, s in [('ثعلب', 'ثَعْلب'), ('جمل', 'جَمَل'), ('حصان', 'حِصان'), ('خروف', 'خَروف'), ('ذرة', 'ذُرة'), ('رمانة', 'رُمّانة'), ('زرافة', 'زَرافة'), ('شمس', None), ('صاروخ', None), ('ضفدع', 'ضِفْدَع'), ('طيارة', 'طيّارة'), ('ظرف', 'ظَرْف'), ('عصفور', 'عُصفور'), ('غيمة', None), ('ليمونة', None), ('يد', None)]: w(k, s)
x('كمّلنا! إنتي بطلة الحروف!')
# tracing, memory, shadows
x('لوّنيه بإصبعك!'); x('دوّري على اثنين مثل بعض!', 'دوّري على اثْنين مِثل بعض!'); x('كمّلنا! ذاكرتك قوية!', 'كمّلنا! ذاكرتِك قويّة!')
q('وين ظلّه؟'); q('وين ظلّها؟')
# body
for k, s in [('وين عيونها؟', None), ('وين خشمها؟', 'وين خَشْمها؟'), ('وين فمها؟', None), ('وين شعرها؟', None), ('وين خدودها؟', None), ('وين يدها؟', None), ('وين رجلها؟', 'وين رِجْلها؟')]: q(k, s)
for k, s in [('العيون', None), ('الخشم', 'الخَشْم'), ('الفم', None), ('اليد', None), ('الرجل', 'الرِّجْل')]: w(k, s)
# patterns, odd one out, food
q('وش يجي بعده؟', 'وش يِجي بعده؟'); q('مين مو مثلهم؟'); q('وش ياكل؟'); q('وش تاكل؟')
for k, s in [('جزرة', 'جَزَرة'), ('عظمة', 'عَظْمة'), ('عسل', 'عَسَل'), ('خبز', 'خُبز'), ('لحم', 'لَحْم')]: w(k, s)
# who says
for k in ['مين يقول مياو؟', 'مين يقول هو هو؟', 'مين يقول كواك كواك؟', 'مين يقول غرررر؟', 'مين يسبح؟', 'مين يطير؟', 'مين ينط؟', 'مين عنده خرطوم؟', 'مين يمشي شوي شوي؟', 'مين يحب العسل؟']: q(k)
# faces
for k, s in [('الفرحان', 'الفَرْحان'), ('الزعلان', 'الزَّعلان'), ('المتفاجئ', 'المِتْفاجئ'), ('النعسان', 'النَّعْسان')]: w(k, s)
# growth
x('يلا نصعّبها شوي!')
for k in ['وين اللون السماوي؟', 'وين اللون الرمادي؟', 'وين اللون الأسود؟', 'وين اللون الأبيض؟']: q(k)

V = json.load(open('../src/voices.json'))
dup = [k for k, _, _ in L if k in V]; assert not dup, dup
keys = [k for k, _, _ in L]; assert len(keys) == len(set(keys)), 'duplicate keys'
TAG = {'w': '[cheerful]', 'q': '[curious]', 'x': '[excited]'}
batches = []
for kind, size in [('w', 22), ('q', 16), ('x', 9)]:
    items = [(k, s) for k, s, kk in L if kk == kind]
    for i in range(0, len(items), size):
        grp = items[i:i + size]
        batches.append([{'key': k, 'say': s, 'tag': TAG[kind] if j == 0 else ''} for j, (k, s) in enumerate(grp)])
def prompt(b):
    out = []
    for it in b:
        s = it['say']
        if s[-1] not in '.!؟?…': s += '.'
        out.append((it['tag'] + ' ' + s).strip())
    return '\n'.join(out)
B = [{'items': b, 'prompt': prompt(b)} for b in batches]
json.dump(B, open('batches4.json', 'w'), ensure_ascii=False, indent=1)
print('lines', len(L), 'batches', [len(b['items']) for b in B], 'chars', [len(b['prompt']) for b in B], 'total', sum(len(b['prompt']) for b in B))
