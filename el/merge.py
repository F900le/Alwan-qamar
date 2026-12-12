import json,base64
V=json.load(open('../src/voices.json')); M=json.load(open('clipmap.json'))
for k,f in M.items(): V[k]=base64.b64encode(open(f,'rb').read()).decode()
json.dump(V,open('../src/voices.json','w'),ensure_ascii=False)
print('voices',len(V), 'new',len(M), 'KB',sum(len(v) for v in V.values())//1024)
