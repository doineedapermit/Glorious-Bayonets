# wp.py lang file : lines "Page|regex" -> prints matches from the plain page text (cached)
import sys,re,html,os,time,urllib.request,urllib.parse
for l in open(sys.argv[1]):
    l=l.strip()
    if not l: continue
    lang,p,rx=l.split('|',2); f='web/wp/'+lang+'_'+re.sub(r'\W','_',p)+'.txt'
    if not os.path.exists(f):
        for a in range(4):
            try: h=urllib.request.urlopen(urllib.request.Request(f'https://{lang}.wikipedia.org/wiki/'+urllib.parse.quote(p.replace(' ','_')),headers={'User-Agent':'Mozilla/5.0 uniform-research/1.0'}),timeout=30).read().decode('utf8','replace'); break
            except Exception as e: h='' ; er=str(e); 
            if '404' in er: break
            time.sleep(4)
        t=re.sub(r'\s+',' ',html.unescape(re.sub(r'<(script|style)[^>]*>.*?</\1>|<sup.*?</sup>|<[^>]+>','',h,flags=re.S)))
        if not t: print('##',p,'MISSING'); continue
        open(f,'w').write(t); time.sleep(.6)
    t=open(f).read(); print('##',p); n=0
    for m in re.finditer(rx,t,re.I):
        if n>=3: break
        print('  -',t[max(0,m.start()-170):m.end()+230]); n+=1
