import json,re,sys
p='engine.js';s=open(p,encoding='utf8').read()
a=s.index("const REALR=");b=s.index(";\nconst LOCALLG")
cur=json.loads(s[a+len("const REALR="):b])
LOW={'nad','pod','w','k','i','n','na','z'}
def norm(n):
    n=n.strip()
    if n.isupper():
        out=[]
        for w in n.split(' '):
            if len(w)<=3 and w not in LOW: out.append(w)
            elif w.lower() in LOW and len(w)<=3: out.append(w.lower() if w.lower() in('nad','pod') else w.capitalize())
            else: out.append('-'.join(x.capitalize() for x in w.split('-')))
        n=' '.join(out)
    return n
SZ={'kla':14,'klb':14,'okr':16,'v':16}
def run(fn,cls,tgt):
    g={}
    for l in open(fn,encoding='utf8'):
        l=l.strip()
        if not l: continue
        r,c,names=l.split('|')
        if c!=cls or r=='wlkp': continue
        g.setdefault(r,[]).append([norm(x) for x in names.split(';') if x.strip()])
    for r,gs in g.items():
        gs.sort(key=lambda x:-len(x))
        d=cur.setdefault(r,{})
        main=gs[0][:SZ[tgt]]
        rest=gs[0][SZ[tgt]:]+[x for y in gs[1:] for x in y]
        d[tgt]=main
        x=d.setdefault('xtra',[])
        used=set(main)|set(d.get('iv',[]))|set(d.get('okr',[]))|set(d.get('v',[]))
        for n in rest:
            if n not in x and n not in used: x.append(n)
run('a_raw.txt','A','kla')
run('a_raw.txt','O','okr')
run('a_raw.txt','V','v')
if len(sys.argv)>1:
    import os
    if os.path.exists('b_raw.txt'): run('b_raw.txt','B','klb')
wl=[]
for l in open('a_raw.txt',encoding='utf8'):
    l=l.strip()
    if l.startswith('wlkp|'): wl+= [norm(x) for x in l.split('|')[2].split(';') if x.strip()]
mk='/*WLKPX*/'
blk=mk+"RPOOL.wlkp.push(...%s);"%json.dumps(wl,ensure_ascii=False)+mk
if mk in s:
    i=s.index(mk);j=s.index(mk,i+1)+len(mk);s=s[:i]+blk+s[j:]
else:
    k=s.index("const REALR=");s=s[:k]+blk+"\n"+s[k:]
a=s.index("const REALR=");b=s.index(";\nconst LOCALLG")
s=s[:a]+"const REALR="+json.dumps(cur,ensure_ascii=False)+s[b:]
open(p,'w',encoding='utf8').write(s)
print({r:{k:len(v) for k,v in d.items()} for r,d in cur.items()})
