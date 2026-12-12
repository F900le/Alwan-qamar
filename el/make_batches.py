import json,re
L=json.load(open('src/lines.json')); V=list(json.load(open('src/voices.json')))
vow={'الشعر':'الشَّعر','السطل':'السَّطل','المساحة':'المسّاحة','صغير':'صْغير','كبير':'كْبير','المبرد':'المِبرد','ظل العيون':'ظِل العيون','الفصوص':'الفُصوص','الجزم':'الجِزَم','النقشات':'النَّقشات','الخدود':'الخْدود','نمسح':'نِمسح','نمسح الكل':'نِمسح الكل','رجوع':'رُجوع'}
labels=[a for a,b in L if not re.search(r'[!؟?]',a) and len(a.split())<=3 and a not in ('تصبحين على خير يا قمر',)]
sent=[a for a,b in L if a not in labels]
soft={'تصبحين على خير يا قمر','قرّب وقت النوم!'}
def tagfor(t):
    if t in soft: return '[softly]'
    if t in ('مين الزبون؟','تبدئين من جديد؟','وين قموري؟ يلا نكمّل!'): return '[curious]'
    return '[excited]'
batches=[]
def chunk(items,n):
    for i in range(0,len(items),n): yield items[i:i+n]
for grp in chunk(labels,20):
    batches.append([{'key':t,'say':vow.get(t,t),'tag':'[cheerful]' if i==0 else ''} for i,t in enumerate(grp)])
allsent=[t for t in sent if t not in soft]+V+sorted(soft)
for grp in chunk(allsent,16):
    batches.append([{'key':t,'say':vow.get(t,t),'tag':tagfor(t)} for t in grp])
def prompt(b):
    out=[]
    for x in b:
        s=x['say'];
        if not re.search(r'[.!؟?]$',s): s+='.'
        out.append((x['tag']+' '+s).strip())
    return '\n'.join(out)
for b in batches: b_p=prompt(b)
json.dump([{'items':b,'prompt':prompt(b)} for b in batches],open('el/batches.json','w'),ensure_ascii=False,indent=1)
tot=sum(len(prompt(b)) for b in batches)
print(len(batches),[len(b) for b in batches],'chars',tot,'x2=',tot*2, 'lines',sum(map(len,batches)))
