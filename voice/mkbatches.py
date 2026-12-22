import json
L=json.load(open('lines.json'))
RE={'W14':'ضِفدَع','W18':'غَيمة','L15':'الطّاء','L16':'الظّاء','n9':'تِسعة','n3':'ثَلاثة','W16':'ظَرف','n8':'ثَمانية','L3':'الثّاء','W23':'مَوزة','W3':'ثَعلب','W5':'حِصان','L14':'الضّاد'}
new=[{'key':k,'say':v['say'],'tag':v['tag']} for k,v in L.items() if 'say' in v]
# short lines and long lines mixed, so that neighbours never sound alike
new.sort(key=lambda z:(z['tag'],len(z['say']))); by={}
for z in new: by.setdefault(z['tag'],[]).append(z)
B=[]
for tag,zs in by.items():
    n=max(1,round(len(zs)/26)); parts=[zs[i::n] for i in range(n)]
    for p in parts:
        h=len(p)//2; a,b=p[:h],p[h:]; o=[]
        while a or b:
            if b: o.append(b.pop(0))
            if a: o.append(a.pop(0))
        B.append(o)
# small groups travel together
big=[b for b in B if len(b)>=10]; small=[z for b in B if len(b)<10 for z in b]
if small: big.append(small)
hard=[{'key':k,'say':s+'.','tag':'[clearly]'} for k,s in RE.items()]; big.append(hard)
out=[{'items':b,'prompt':'\n\n'.join(f"{z['tag']} {z['say']}" for z in b)} for b in big]
json.dump(out,open('batches_new.json','w'),ensure_ascii=False,indent=0)
for i,b in enumerate(out): open(f'nb{i}.txt','w').write(b['prompt']); print(i,len(b['items']),len(b['prompt']))
