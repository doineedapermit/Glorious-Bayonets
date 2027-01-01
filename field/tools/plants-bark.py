# Makes data/plants-bark.js from three Poly Haven barks (CC0) and a birch drawn in code. Run in the folder that holds the pictures. Owner: vegetation.
import sys; OUT = sys.argv[1]
import numpy as np, base64, io
from PIL import Image
rng=np.random.default_rng(4); S=512; out=[]
def grey(n,con=1.0):
    a=np.asarray(Image.open(n).convert('RGB').resize((S,S),Image.LANCZOS)).astype(float); m=a.mean((0,1)); a=(a/m-1)*con+1   # mean 1: the species gives the colour
    return Image.fromarray(np.clip(a*128,0,255).astype('uint8'))
out=[('rough',grey('c_bark_willow_02.jpg',1.0)),('pine',grey('pine_bark.jpg',1.0)),('willow',grey('bark_willow.jpg',1.0))]
# birch: white skin, dark lenticels lying across, black diamonds; made in code, tiles both ways
g=np.ones((S,S))*.97
def tile(k):
    a=np.fft.ifft2(np.fft.fft2(rng.standard_normal((S,S)))*k).real; return (a-a.mean())/a.std()
fy,fx=np.meshgrid(np.fft.fftfreq(S)*S,np.fft.fftfreq(S)*S,indexing='ij')
g+=.05*tile(np.exp(-(fx/4)**2-(fy/40)**2))+.03*tile(np.exp(-(fx/60)**2-(fy/60)**2))
X,Y=np.meshgrid(np.arange(S),np.arange(S)); d=lambda a,c:(a-c+S/2)%S-S/2
for _ in range(150):
    x,y,w,h=rng.uniform(0,S),rng.uniform(0,S),rng.uniform(8,45),rng.uniform(1,2.6); g*=1-.65*np.exp(-np.abs(d(X,x)/w)**3-(d(Y,y)/h)**2)
rough=tile(np.exp(-(fx/30)**2-(fy/30)**2))
for _ in range(9):
    x,y,w,h=rng.uniform(0,S),rng.uniform(0,S),rng.uniform(25,60),rng.uniform(14,40); g*=1-.85*np.clip(1.25-(np.abs(d(X,x))/w+np.abs(d(Y,y))/h)+rough*.18,0,1)
g=np.clip(g,.05,1); out.append(('birch',Image.fromarray((np.repeat(g[...,None],3,2)*200).astype('uint8'))))
with open(OUT,'w') as f:
    f.write('// Bark, grey around 128 so that the species gives the colour. Poly Haven (CC0): bark_willow_02, pine_bark, bark_willow; birch made in code.\n')
    for n,i in out:
        b=io.BytesIO(); i.save(b,'WEBP',quality=72); f.write(f"FIELD.asset('plants/bark-{n}','data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}');\n"); i.save(n+'.png')
