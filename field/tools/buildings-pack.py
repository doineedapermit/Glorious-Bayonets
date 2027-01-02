# Packs the building textures: colour in rgb, height in alpha (128..255), one webp each, as FIELD.asset lines.
import io,base64,sys
import numpy as np
from PIL import Image,ImageFilter
class nd:      # tiling gaussian blur by FFT
    def gaussian_filter(a,sig,mode=None):
        ky,kx=np.fft.fftfreq(a.shape[0])[:,None],np.fft.fftfreq(a.shape[1])[None]; g=np.exp(-2*np.pi**2*((ky*sig[0])**2+(kx*sig[1])**2)); g=g[...,None] if a.ndim==3 else g
        return np.fft.ifft2(np.fft.fft2(a,axes=(0,1))*g,axes=(0,1)).real
src,out=sys.argv[1],sys.argv[2]; N=640
FULL='pantile barrel slate shingle log plank brick ashlar'.split()      # smooth faces seen close: at 60 WebP leaves only 14 steps of relief, and each shows as a contour line
order='thatch shingle barrel pantile slate plaster clay brick log plank rubble ashlar earth'.split(); tot=0; s='// Made by tools/buildings-pack.py from CC0 textures of polyhaven.com (see CREDITS.md). Colour in rgb, relief in alpha.\n'; sheet=Image.new('RGB',(7*320,2*320))
def save(n,c,h,i,q=74):
    global s,tot
    h=(h-np.percentile(h,1))/(np.percentile(h,99)-np.percentile(h,1)+1e-6); a=(128+np.clip(h,0,1)*127).astype(np.uint8)
    im=Image.fromarray(np.dstack([c.astype(np.uint8),a]),'RGBA'); b=io.BytesIO(); im.save(b,'WEBP',quality=q,alpha_quality=100 if n in FULL else 60,method=6); b=b.getvalue(); tot+=len(b); print(n,len(b)//1024)
    s+=f"FIELD.asset('buildings/{n}', 'data:image/webp;base64,{base64.b64encode(b).decode()}');\n"; sheet.paste(Image.fromarray(c.astype(np.uint8)).resize((320,320)),(i%7*320,i//7*320))
for i,n in enumerate(order):
    c=Image.open(f'{src}/{n}-c').convert('RGB'); h=Image.open(f'{src}/{n}-h'); h=Image.fromarray(np.asarray(h).astype(np.float32) if np.asarray(h).ndim==2 else np.asarray(h)[...,0].astype(np.float32))
    c=c.resize((N,N),Image.LANCZOS); h=h.resize((N,N),Image.LANCZOS)
    c,h=np.asarray(c).astype(np.float32),np.asarray(h)
    if n in('log',): c,h=np.rot90(c).copy(),np.rot90(h).copy()
    if n in('thatch','slate'):      # these pictures have a ridge along the top: leave it out and close the tile again by a cross-fade
        k=90 if n=='thatch' else 42; b=70 if n=='thatch' else 1; w=np.linspace(0,1,b)[:,None]; A=c[k:],h[k:]; c2,h2=A[0][:-b].copy(),A[1][:-b].copy(); c2[:b]=c2[:b]*w[...,None]+A[0][-b:]*(1-w[...,None]); h2[:b]=h2[:b]*w+A[1][-b:]*(1-w)
        c=np.asarray(Image.fromarray(c2.astype(np.uint8)).resize((N,N),Image.LANCZOS)).astype(np.float32); h=np.asarray(Image.fromarray(h2.astype(np.float32)).resize((N,N),Image.LANCZOS))
    # even out broad light and dark patches so the tiling does not show from a hill
    lo=nd.gaussian_filter(c,(N/5,N/5,0),mode='wrap'); c=np.clip(c-(lo-lo.mean((0,1)))*.8,0,255); save(n,c,h,i)
# wattle: rods woven round stakes, made here. One tile = 1 m
y,x=np.mgrid[0:N,0:N]/N; rng=np.random.default_rng(3); rows=22; st=6; r=np.floor(y*rows).astype(int)%rows; f=(y*rows)%1; jit=rng.random(rows)*.3
side=np.cos(np.pi*(x*st)+np.pi*(r%2)); rod=np.sqrt(np.clip(1-((f-.5+.06*np.sin(x*12.566+jit[r]*20))*2.05)**2,0,1)); hgt=rod*(.55+.45*side); d=np.abs((x*st+.5)%1-.5)/.11; stake=np.sqrt(np.clip(1-d**2,0,1))*.72; up=stake>hgt; H=np.where(up,stake,hgt)
g=rng.random((N,N)); gr=nd.gaussian_filter(g,(1,14),mode='wrap'); gr=(gr-gr.mean())/gr.std(); gv=nd.gaussian_filter(g,(14,1),mode='wrap'); gv=(gv-gv.mean())/gv.std(); tone=(.75+.5*rng.random(rows))[r]; L=np.where(up,.8+.08*gv,tone*(1+.1*gr))*(.25+.75*np.clip(H,0,1)**.7); C=np.stack([142*L,118*L,88*L],-1); save('wattle',np.clip(C,0,255),H*255,13)
open(out,'w').write(s); sheet.save('texsheet.jpg'); print('total KB',tot//1024,'file',len(s)//1024)
