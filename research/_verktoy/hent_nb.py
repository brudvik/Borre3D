"""Henter bilder fra Nasjonalbiblioteket i full oppløsning. Kan kjøres på nytt: ferdige filer hoppes over.
Bruk: python hent_nb.py [bare-liste]"""
import json,re,csv,sys,time,pathlib,urllib.request
from concurrent.futures import ThreadPoolExecutor
HER=pathlib.Path(__file__).parent;ROT=HER.parent
al=json.load(open(HER/"nb_metadata.json",encoding="utf8"))
def rens(s):
    s=s.replace("Widerøe Flyveselskaps flyfoto fra Horten kommune","").strip(" :.")
    for a,b in(("æ","ae"),("ø","o"),("å","a"),("Æ","Ae"),("Ø","O"),("Å","A")):s=s.replace(a,b)
    return re.sub(r"[^A-Za-z0-9]+","-",s).strip("-")[:60] or "uten-tittel"
KJERNE=("Kirkebakken","Borre","Vold","Prestegården","Semb","Tveiten")
def nr(u):
    d=u.split('_')
    return d[-1] if re.fullmatch(r'\d{5,}',d[-1]) else '-'.join(d[-2:])
def plan(i):
    m=i["metadata"];t=m.get("title","");g=(m.get("geographic") or {}).get("placeString","");lis=i["accessInfo"].get("license")
    if not("Vestfold;Horten" in g or "Vestfold;Borre" in g or "Borre" in t):return None
    d=m.get("dateCreated") or "ukjent";aar=d[:4];st=g.split(";");sted=st[3] if len(st)>3 else ""
    if "Fjellanger" in t:return ("90","kun-katalog","")
    wid="Widerøe" in str(m.get("creators")) or "Widerøe" in t
    deler=[x.strip() for x in sted.split(",")]
    if wid:
        if "Kirkebakken" in t:u,p="kirkebakken","00"
        elif any(d in KJERNE for d in deler) or "Borre" in t:u,p="borre-kjerne","01"
        elif "Horten" in deler or not sted:return ("90","kun-katalog","")
        else:u,p="omegn","05"
        return (p,"01_fritt_public-domain/nb_wideroe_skraafoto/"+u,"")
    if lis=="ccby":
        if not re.search("eksteriør|vindu",t):return ("90","kun-katalog","")
        return ("03","02_fritt_med_kreditering_CC-BY/nb_riksantikvaren_olden","")
    if "Borre" in t or "Borre" in sted or "Semb" in t or "Kirkebakken" in t:
        if re.search("utsmykning|Interiør|interiør|middelalderskulptur",t):return ("90","kun-katalog","")
        return ("02","01_fritt_public-domain/nb_bakkefoto_og_postkort","")
    return ("90","kun-katalog","")
rader=[]
for i in al.values():
    p=plan(i)
    if not p:continue
    m=i["metadata"];u=(m.get("identifiers") or {}).get("urn","");d=m.get("dateCreated") or "ukjent"
    fil="" if p[0]=="90" or not u else f'{p[1]}/{d}_{rens(m.get("title",""))}_{nr(u)}.jpg'
    rader.append(dict(prio=p[0],fil=fil,tittel=m.get("title",""),dato=d,fotograf="; ".join(m.get("creators") or []),sted=(m.get("geographic") or {}).get("placeString",""),lisens_hos_NB=i["accessInfo"].get("license"),tilgang=i["accessInfo"].get("viewability"),urn=u,side="https://www.nb.no/items/"+i["id"]))
rader.sort(key=lambda r:(r["prio"],r["fil"],r["dato"]))
with open(ROT/"katalog_nasjonalbiblioteket.csv","w",newline="",encoding="utf-8-sig") as f:
    w=csv.DictWriter(f,rader[0].keys(),delimiter=";");w.writeheader();w.writerows(rader)
def hent(r):
    p=ROT/r["fil"]
    if p.exists() and p.stat().st_size>5000:return "fins"
    p.parent.mkdir(parents=True,exist_ok=True)
    for t in range(4):
        try:
            b=urllib.request.urlopen(urllib.request.Request(f'https://www.nb.no/services/image/resolver/{r["urn"]}/full/full/0/native.jpg',headers={"User-Agent":"Mozilla/5.0"}),timeout=90).read()
            if b[:2]!=b"\xff\xd8":raise ValueError("ikke jpeg")
            tmp=p.with_suffix(".del");tmp.write_bytes(b);tmp.replace(p);return "ok"
        except Exception as e:feil=e;time.sleep(3*(t+1))
    print("FEIL",r["fil"],feil,flush=True);return "feil"
import collections
jobb=[r for r in rader if r["fil"]]
assert len({r["fil"].lower() for r in jobb})==len(jobb),"navnekollisjon"
print(collections.Counter(r["fil"].rsplit("/",1)[0] for r in jobb),"kun katalog",len(rader)-len(jobb),flush=True)
if "bare-liste" in sys.argv:sys.exit()
c=collections.Counter()
for n,s in enumerate(ThreadPoolExecutor(4).map(hent,jobb)):
    c[s]+=1
    if n%50==49:print(n+1,dict(c),flush=True)
print("FERDIG",dict(c))
