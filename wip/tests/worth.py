import json,sys,re,numpy as np
S=open('/home/user/glorious-bayonets/sim.js').read(); T={m[1]:(m[2],float(m[3])) for m in re.finditer(r"^  (\w+): U_\('(\w+)', '(?:[^'\\]|\\.)*', '\w+', (\d+)",S,re.M)}
for t in (sys.argv[2].split(',') if len(sys.argv)>2 else []):
    k,f,v=t.split(':'); T[k]=(T[k][0],float(v))
rows=[];ev={}
for f in sys.argv[1].split(','):
    d=json.load(open(f)); rows+=d['rows']
    for k,v in d['ev'].items(): ev[k]=ev.get(k,0)+v
K=list(T); X=np.zeros((len(rows),len(K)+1)); y=np.zeros(len(rows))
for i,r in enumerate(rows):
    for k in r[6]: X[i,K.index(k)]+=T[k][1]/100
    for k in r[7]: X[i,K.index(k)]-=T[k][1]/100
    X[i,-1]=1; y[i]=r[5]
lam=6; A=X.T@X+lam*np.eye(X.shape[1]); w=np.linalg.solve(A,X.T@y); res=y-X@w; se=np.sqrt(np.diag(np.linalg.inv(A))*res.var())
m=np.average(w[:-1],weights=np.abs(X[:,:-1]).sum(0))
print(len(rows),'battles; per 100 points, against the average'); 
for n in ('fr','gb','ru','ot'):
    print(n,'win %.0f%%'%(100*np.mean([ (r[4]==0)==(r[0]==n) for r in rows if (r[0]==n)!=(r[1]==n)])),'  '.join('%s %d %+.3f±%.3f'%(k,T[k][1],w[i]-m,se[i]) for i,k in enumerate(K) if T[k][0]==n))
print({k:round(v/len(rows),2) for k,v in ev.items()}, 'tired %.1f%% dry %.1f%%'%(100*ev.get('tired',0)/ev['n'],100*ev.get('dry',0)/ev['n']))
for i,l in ((2,('velden','orlau','marien')),(3,('fair','rain','fog'))):
    for q in l:
        z=[r for r in rows if r[i]==q]; print(q,len(z),'turns %.1f'%np.mean([r[8] for r in z]),{n:round(100*np.mean([(r[4]==0)==(r[0]==n) for r in z if (r[0]==n)!=(r[1]==n)])) for n in ('fr','gb','ru','ot')})

sk=sorted({k for r in rows for l in r[9] for k in l}); nn=['fr','gb','ru','ot']
X2=np.zeros((len(rows),len(sk)+5)); y2=np.array([.5 if r[4]<0 else float(r[4]==0) for r in rows])
for i,r in enumerate(rows):
    for s_,l in ((1,r[9][0]),(-1,r[9][1])):
        for k in l: X2[i,sk.index(k)]+=s_
    X2[i,len(sk)+nn.index(r[0])]+=1; X2[i,len(sk)+nn.index(r[1])]-=1; X2[i,-1]=1
A=X2.T@X2+3*np.eye(X2.shape[1]); w=np.linalg.solve(A,X2.T@y2); se=np.sqrt(np.diag(np.linalg.inv(A))*(y2-X2@w).var())
print('skills, extra chance to win:',{k:'%+.0f±%.0f'%(100*w[i],100*se[i]) for i,k in enumerate(sk)})
