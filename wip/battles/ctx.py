import re,sys
# ctx.py file regex [before after] : normalised text around hits, with nearest page numbers
f,rx=sys.argv[1:3]; b,a=(int(sys.argv[3]),int(sys.argv[4])) if len(sys.argv)>4 else (300,700)
t=open('/tmp/claude-0/s/959194309783/scratchpad/battles/web/'+f,errors='replace').read(); t=re.sub(r'[ \t]+',' ',t)
n=0; last=-10**9
for m in re.finditer(rx,t):
    if m.start()-last<a: continue
    last=m.start()
    print('-----',f,m.start()); print(re.sub(r'\n\s*\n+','\n',t[max(0,m.start()-b):m.end()+a])); n+=1
    if n>(int(sys.argv[5]) if len(sys.argv)>5 else 5): break
print('hits',n)
