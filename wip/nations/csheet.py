# csheet.py out.png w listfile : contact sheet from Commons file names (small thumbs)
import sys,io,re,time,urllib.request,urllib.parse,os,hashlib
from PIL import Image,ImageDraw
out,w,lf=sys.argv[1],int(sys.argv[2]),sys.argv[3]; os.makedirs('web/th',exist_ok=True)
L=[l.strip().rstrip('"') for l in open(lf) if l.strip()]; L=[re.sub('^File:','',l) for l in L]; r=[]
for i,t in enumerate(L):
    f='web/th/'+hashlib.md5((t+str(w)).encode()).hexdigest()
    if not os.path.exists(f):
        for a in range(4):
            try: d=urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/wiki/Special:FilePath/'+urllib.parse.quote(t.replace(' ','_'))+f'?width={w}',headers={'User-Agent':'uniform-research/1.0 (python-urllib)'}),timeout=30).read(); open(f,'wb').write(d); break
            except Exception as e:
                if '404' in str(e): break
                time.sleep(3)
        time.sleep(.15)
    if os.path.exists(f):
        try: r.append((i,t,Image.open(f).convert('RGB')))
        except Exception: pass
print(len(r),'of',len(L)); n=max(1,1500//(w+4)); hs=int(w*1.45)+12; S=Image.new('RGB',(n*(w+4),((len(r)+n-1)//n)*hs),'white'); d=ImageDraw.Draw(S)
for k,(i,t,m) in enumerate(r): m.thumbnail((w,hs-12)); x,y=k%n*(w+4),k//n*hs; S.paste(m,(x,y+11)); d.text((x,y),f'{i} {t[-24:-4]}'.encode('ascii','replace').decode(),fill='black')
S.save(out)
