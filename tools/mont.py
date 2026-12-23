import sys
from PIL import Image
out,cols,cw=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); F=sys.argv[4:]
I=[Image.open(f).convert('RGB') for f in F]; I=[i.resize((cw,round(cw*i.height/i.width))) for i in I]; rows=[I[k:k+cols] for k in range(0,len(I),cols)]
H=sum(max(i.height for i in r) for r in rows); im=Image.new('RGB',(cw*cols,H),'white'); y=0
for r in rows:
    for k,i in enumerate(r): im.paste(i,(k*cw,y))
    y+=max(i.height for i in r)
im.save(out,quality=84)
