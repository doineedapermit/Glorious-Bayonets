import sys,re,html
b=open(sys.argv[1],'rb').read()
try: s=b.decode('utf8')
except Exception: s=b.decode('cp1251','replace')
s=re.sub(r'(?s)<(script|style)[^>]*>.*?</\1>','',s); s=re.sub(r'\s+',' ',s); s=re.sub(r'<(br|/p|/div|/h\d|/li|/tr)[^>]*>','\n',s); s=html.unescape(re.sub(r'<[^>]+>','',s)); print(re.sub(r'\s*\n\s*','\n',s))
