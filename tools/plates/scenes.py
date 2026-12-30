# scenes_make.py [key...]: crop period paintings to 1600x900 title scenes. Settings in scenes.json
import sys,json,os
import cv2,numpy as np
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));SCANS=os.environ.get('PLATES_SCANS',os.path.join(HERE,'scans'));OUT=os.environ.get('PLATES_OUT',os.path.join(HERE,'out'));os.makedirs(OUT,exist_ok=True)
P=json.load(open(os.path.join(HERE,'scenes.json')))
for k in sys.argv[1:] or P:
    c=P[k];a=cv2.imread(SCANS+'/'+c['f']);H,W=a.shape[:2];x=int(c['x']*W);w=int(c['w']*W);h=int(w*9/16);y=int(c['top']*H);assert y+h<=H and x+w<=W,(k,y+h,H)
    o=cv2.resize(a[y:y+h,x:x+w],(1600,900),interpolation=cv2.INTER_AREA).astype(np.float32)/255;o=o**c.get('gam',1)
    g=o@np.array([.114,.587,.299],np.float32);o=g[...,None]+(o-g[...,None])*c.get('sat',1.08);o=np.clip(o,0,1);o=o+(o-cv2.GaussianBlur(o,(0,0),1))*.35
    im=Image.fromarray((np.clip(o,0,1)[...,::-1]*255).round().astype(np.uint8));q=86;p=OUT+'/'+k+'.webp'
    while True:
        im.save(p,quality=q,method=6)
        if os.path.getsize(p)<275000 or q<60: break
        q-=4
    print(k,q,os.path.getsize(p)//1024,'KB')
