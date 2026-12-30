# make.py key... : crop + clean + tone real plates into 600x750 webp

import sys,cv2,numpy as np,json,os
HERE=os.path.dirname(os.path.abspath(__file__));SCANS=os.environ.get('PLATES_SCANS',os.path.join(HERE,'scans'));B=SCANS+'/';OUT=os.environ.get('PLATES_OUT',os.path.join(HERE,'out'))+'/';os.makedirs(OUT,exist_ok=True)
P=json.load(open(os.path.join(HERE,'plates.json')))
PAPER=np.array([204,227,241],np.float32)/255  # b,g,r of the common warm paper
def make(k):
    c=P[k];im=cv2.imread(B+c['f'],cv2.IMREAD_COLOR).astype(np.float32)/255;H,W=im.shape[:2]
    cx,top,w=c['cx']*W,c['top']*H,c['w']*W;h=w*1.25;a=c.get('rot',0)
    # affine crop straight to 2x output, then down: also handles rotation / mirror-pad
    S=1200/w;M=cv2.getRotationMatrix2D((cx,top+h/2),a,1);M=np.vstack([M,[0,0,1]]);T=np.array([[S,0,-(cx-w/2)*S],[0,S,-top*S],[0,0,1]],float)
    if c.get('pre'): im=cv2.GaussianBlur(im,(0,0),c['pre'])
    if S<1: im=cv2.GaussianBlur(im,(0,0),.45/S)
    o=np.clip(cv2.warpAffine(im,(T@M)[:2],(1200,1500),flags=cv2.INTER_LANCZOS4 if S>1 else cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE),0,1)
    if c.get('dab'): # colour rubbed off the print: tint the pale spot with the median colour around it
        x,y,rx,ry=c['dab'];h_,w_=o.shape[:2];yy,xx=np.mgrid[0:h_,0:w_];e=((xx/w_-x)/rx)**2+((yy/h_-y)/ry)**2
        lo,hi=o.min(2),o.max(2);near=(e<2)&(hi-lo>.3);m=((e<1)&(hi-lo<.3)&(hi>.45)).astype(np.float32)
        m=cv2.GaussianBlur(cv2.dilate(m,np.ones((13,13))),(0,0),3)[...,None];o=o*(1-m)+np.median(o[near],0)*(.95+.6*(hi-hi[m[...,0]>.5].mean()))[...,None]*m
    for x0,y0,x1,y1 in c.get('fix',[]): # small stains / pencil / cut edges, in fractions of the crop
        m=np.zeros(o.shape[:2],np.uint8);m[int(y0*1500):int(y1*1500),int(x0*1200):int(x1*1200)]=255
        o=cv2.inpaint((o*255).astype(np.uint8),m,9,cv2.INPAINT_TELEA).astype(np.float32)/255
    if 'fill' in c: # outside the cut edge of a print: continue the print's own blurred background colour
        q=np.array(c['fill'],float)*[W,H];q=(q-[cx-w/2,top])*S;m=np.zeros(o.shape[:2],np.uint8);cv2.fillPoly(m,[q.astype(np.int32)],255)
        m=cv2.dilate(m,np.ones((9,9),np.uint8));k_=(m==0).astype(np.float32);v=(o.max(2)-o.min(2)<.45)&(o.mean(2)>.45);k_*=v;s_=70
        av=(o*k_[...,None]).sum((0,1))/k_.sum();z=(cv2.GaussianBlur(o*k_[...,None],(0,0),s_)+av*.05)/(cv2.GaussianBlur(k_,(0,0),s_)[...,None]+.05);a_=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),6)[...,None]
        r=np.random.default_rng(3);o=o*(1-a_)+a_*np.clip(z+cv2.GaussianBlur(r.normal(0,1,z.shape).astype(np.float32),(0,0),5)*.25,0,1);o=o.astype(np.float32)
    # paper white point -> common paper
    if 'white' in c: wp=np.array(c['white'],np.float32)/255
    else:
        l=o.mean(2);s=o.max(2)-o.min(2);q=o[(l>np.percentile(l,70))&(s<.35)];wp=np.median(q,0)
    print(k,'scale %.2f'%S,'paper bgr',(wp*255).round());bl=np.array([np.percentile(o[:,:,i],.4) for i in range(3)])*c.get('bl',.8)
    o=np.clip((o-bl)/(wp-bl),0,1.12)
    if c.get('speck',1): # lone specks and foxing dots that sit on blank paper
        l=o.min(2);big=cv2.GaussianBlur(cv2.medianBlur((np.clip(l,0,1)*255).astype(np.uint8),51),(0,0),6)/255.
        d=((big-l)>.10).astype(np.uint8);n,lab,st,_=cv2.connectedComponentsWithStats(cv2.dilate(d,np.ones((5,5),np.uint8)));m=np.zeros_like(d)
        for j in range(1,n):
            x,y,w_,h_,a_=st[j]
            if a_>1600 or max(w_,h_)>62: continue
            r_=14;y0,y1,x0,x1=max(0,y-r_),y+h_+r_,max(0,x-r_),x+w_+r_;q=lab[y0:y1,x0:x1];e=(q!=j)
            if (q[e]>0).mean()<.06 and l[y0:y1,x0:x1][e].mean()>.74: m[y0:y1,x0:x1][q==j]=1
        if m.any(): o=cv2.inpaint((np.clip(o,0,1)*255).astype(np.uint8),cv2.dilate(m,np.ones((5,5),np.uint8)),7,cv2.INPAINT_TELEA).astype(np.float32)/255
    if 'lift' in c: # open up a face lost in printed shadow: x, y, rx, ry, strength
        x0,y0,rx,ry,st_=c['lift'];y,x=np.mgrid[0:1500,0:1200];m=np.exp(-(((x/1200-x0)/rx)**2+((y/1500-y0)/ry)**2)**2)[...,None].astype(np.float32);o=np.clip(o,0,1);o=o*(1-m)+m*o**st_
    if 'bg' in c: # foxed blank paper round the figure: join it to the clean paper tone (background only, figure untouched)
        u=(np.clip(o,0,1)*255).astype(np.uint8);l=cv2.GaussianBlur(o,(0,0),1.5);ok=((l[...,2]>c['bg'])&(l[...,1]>c['bg']-.22)&(l[...,0]>c['bg']-.42)).astype(np.uint8);ok=cv2.morphologyEx(ok,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
        n,lab=cv2.connectedComponents(ok);ids=set(np.unique(np.r_[lab[0],lab[:900,0],lab[:900,-1]]))-{0};m=np.isin(lab,list(ids)).astype(np.uint8)
        m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((13,13),np.uint8));m=cv2.erode(m,np.ones((7,7),np.uint8));a_=cv2.GaussianBlur(m.astype(np.float32),(0,0),4)[...,None];o=o*(1-a_*.92)+a_*.92
    # even out blank paper: low-chroma light pixels drift toward the paper tone
    if c.get('flat',0):
        l=o.mean(2);s=o.max(2)-o.min(2);m=np.clip((l-.80)/.12,0,1)*np.clip((.17-s)/.06,0,1);m=cv2.GaussianBlur(m,(0,0),3)*c['flat'];o=o*(1-m[...,None])+m[...,None]*1.0
    if 'face' in c: # over-inked flesh in a cheap colour print: thin the red ink, keep the drawing
        x0,y0,x1,y1=c['face'];m=np.zeros(o.shape[:2],np.float32);m[int(y0*1500):int(y1*1500),int(x0*1200):int(x1*1200)]=1
        red=np.clip((o[...,2]-o[...,1]-.12)/.15,0,1)*m;red=cv2.GaussianBlur(red,(0,0),4)[...,None]
        o=o*(1-red)+red*(1-(1-o)*np.array([.62,.55,.45],np.float32))
    o=np.clip(o,0,1)**c.get('gam',1.0);o=o*PAPER
    g=o@np.array([.114,.587,.299],np.float32)
    o=g[...,None]+(o-g[...,None])*c.get('sat',1.12)         # slightly richer colour
    o=np.clip(o,0,1);t=o*o*(3-2*o);o=o*(1-.18*c.get('con',1))+t*.18*c.get('con',1)
    tint=np.array(c.get('tint',[1,1,1]),np.float32);o=np.clip(o*tint,0,1)
    o=cv2.resize(o,(600,750),interpolation=cv2.INTER_AREA)
    bl_=cv2.GaussianBlur(o,(0,0),1.1);o=np.clip(o+(o-bl_)*c.get('sharp',.45),0,1)
    # shared paper grain and quiet edge shading binds the set
    r=np.random.default_rng(7);n=cv2.GaussianBlur(r.normal(0,1,(750,600)).astype(np.float32),(0,0),.9);n/=n.std();o*=(1+n[...,None]*.012)
    y,x=np.mgrid[0:750,0:600];d=np.hypot((x-300)/300,(y-375)/375);v=1-.16*np.clip(d-.75,0,1)[...,None]*np.array([1.5,1.1,.8]);o=np.clip(o*v,0,1)
    from PIL import Image;im=Image.fromarray((o[...,::-1]*255).round().astype(np.uint8));q=86
    while q>40:
        im.save(OUT+k+'.webp',quality=q,method=6)
        if os.path.getsize(OUT+k+'.webp')<79000: break
        q-=4
    print('  q',q,os.path.getsize(OUT+k+'.webp')//1024,'KB')
for k in sys.argv[1:] or P: make(k)
