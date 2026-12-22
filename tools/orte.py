import zipfile,sys,re,collections,gzip
R=[l.split('\t') for l in zipfile.ZipFile(sys.argv[1]).read('DE.txt').decode().splitlines()]
ok={r[1] for r in R if r[11]};names={r[2] for r in R if r[11]}
W=set('''02689 02730 02748 03139 03202 04931 04938 06731 06886 06889 06928 07356 08209 08248 08325 08547 09128 09224 09227 09350 09376 09380 09509 09669 14823 16837 16868 16918 21729 23629 23689 23952 24813 25863 26935 26936 26937 29468 29582 31020 31246 31582 34399 35239 35415 36326 39434 48599 49692 56428 64646 65842 70825 72291 88142 82032 82432 83368 83546 83559 83565 83739 85655 92700 97262'''.split())
C=re.compile(r'(?i)gmbh|\bAG\b|\bKG\b|bezirksamt|agentur|kasse|universit|verwaltung|justiz|anwaltschaft|direktion|e\.V|\bARGE\b|bank\b|klinik|gericht|finanzamt|sparkasse')
K=re.compile(r',? (Sachsen|Holstein|Mecklenburg|Oberbayern|Oberpfalz|Chiemgau|Erzgebirge)$')
G=collections.OrderedDict();drop=0
for r in R:
    p,n=r[1],r[2]
    if p in ok: good=bool(r[11]) or not C.search(n)
    elif p in W: good=not C.search(n)
    else: good=n in names and not(p.startswith('12') and n=='Wertheim')
    if not good: drop+=1;continue
    n=K.sub('',n.removeprefix('Gemeinde ')).replace(' / ','/')
    a=n.split(' ',1)
    if len(a)==2 and (a[1]==a[0] or a[1].startswith(a[0]+'-')): n=a[1]
    G.setdefault((n,r[7]),{})[p]=(float(r[9]),float(r[10]))
cnt=collections.Counter(n for n,_ in G)
L=[]
for (n,k),v in sorted(G.items()):
    y=sum(c[0] for c in v.values())/len(v);x=sum(c[1] for c in v.values())/len(v)
    assert 47<y<55.2 and 5.8<x<15.1,(n,y,x)
    kk=re.sub(r'^(Landkreis|Stadtkreis|Kreisfreie Stadt) ','',k) if cnt[n]>1 else ''
    L.append(f"{n}|{y:.3f}|{x:.3f}|{','.join(sorted(v))}"+(f"|{kk}" if kk else ''))
t='\n'.join(L)+'\n'
open(sys.argv[2],'w',encoding='utf-8',newline='\n').write(t)
allp={p for v in G.values() for p in v}
print(len(L),'places',len(allp),'plz; dropped',drop,'bytes',len(t.encode()),'gz',len(gzip.compress(t.encode())))
rest=sorted({(r[1],r[2]) for r in R if r[1] not in allp and re.search(r'(?i) der |werk|kreis|buch|schloss|zentrum|stadt\b',r[2]) and not re.search(r'(?i)mbh|\bAG|KG|verwaltung|kasse|bank|klini|e\.? ?V|agentur|gericht|anstalt|für|\bu\.|&|amt|verband|zeitung|DAK|IKK|verlag',r[2])});print(rest[:90])
for q in('Stuttgart|','Stuttgart Vai','Ludwigsburg|','Backnang|','Korntal','Berlin|','Frankfurt am'):print([l[:110] for l in L if l.startswith(q)][:3])
