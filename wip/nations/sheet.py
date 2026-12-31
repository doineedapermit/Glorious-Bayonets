# sheet.py out.png start stop step [w] : contact sheet of NYPL images by number (small thumbnails only)
import sys,io,urllib.request,concurrent.futures as cf
from PIL import Image,ImageDraw
out=sys.argv[1]; ids=[int(x) for x in sys.argv[2].split(',')] if ',' in sys.argv[2] else list(range(int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]))); w=int(sys.argv[5]) if len(sys.argv)>5 else 130
def g(i):
    for _ in range(3):
        try: return i,Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(f'https://iiif.nypl.org/iiif/2/{i}/full/{w},/0/default.jpg',headers={'User-Agent':'uniform-research/1.0'}),timeout=25).read())).convert('RGB')
        except urllib.error.HTTPError as e:
            if e.code in(404,400,403): return i,None
        except Exception: pass
    return i,None
with cf.ThreadPoolExecutor(5) as p: r=list(p.map(g,ids))
r=[q for q in r if q[1]]; print(len(r),'of',len(ids),[i for i,_ in r][:3])
n=min(12 if w<140 else 8,max(1,len(r))); h=int(w*1.45)+12; S=Image.new('RGB',(n*(w+4),((len(r)+n-1)//n)*h),'white'); d=ImageDraw.Draw(S)
for k,(i,m) in enumerate(r): m.thumbnail((w,h-12)); x,y=k%n*(w+4),k//n*h; S.paste(m,(x,y+11)); d.text((x,y),str(i),fill='black')
S.save(out)
