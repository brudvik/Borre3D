"""Leser dimu_treff.txt (id|tittel|sted|lisens|eier|foto|bilde), sorterer etter lisens, laster ned bilder med Creative Commons/falt i det fri."""
import re,csv,pathlib,urllib.request,concurrent.futures as cf
H=pathlib.Path(__file__).parent;R=H.parent
BORT=re.compile(r"Brumunddal|Ringsaker|Furnes|Lilleøen|Larvik|Kristiansund|Skien|Stempelkatalog|Navneduk|Svarstad")
JA=re.compile(r"Borre|Horten|Skoppum|Nykirke",re.I)
def mappe(l):
    if "PDM" in l: return "01_fritt_public-domain/digitaltmuseum"
    if "NC" in l: return "04_begrenset_ikke-kommersiell/digitaltmuseum"
    if "BY-SA" in l: return "02b_fritt_med_kreditering_og_samme_lisens_CC-BY-SA/digitaltmuseum"
    return ""
rad=[]
for s in open(H/"dimu_treff.txt",encoding="utf8"):
    f=s.rstrip("\n").split("|")
    if len(f)<7: continue
    i,t,sted,lis,eier,_,b=f[:7]
    t=re.sub(r"\s*(Fotografi, \d.*|Legg til Fjern.*)$","",t).strip()
    if BORT.search(s) and not re.search(r"Borre stasjon|Skoppum stasjon",s): continue
    if not JA.search(t+sted): continue
    m=re.search(r"CC [A-Z-]+(?: [A-Z-]+)?",lis);l=m.group(0) if m else ("Opphavsrett" if "Opphavsrett" in lis else "ikke oppgitt i treffet")
    d=mappe(l);navn=re.sub(r"[^\wæøåÆØÅ]+","-",t)[:70].strip("-")+"_"+i+".jpg" if d else ""
    rad.append([f"{d}/{navn}" if d else "",t,sted,eier,l,"https://digitaltmuseum.no/"+i,"https://ems.dimu.org/image/"+b])
def hent(r):
    if not r[0]: return "lenke"
    p=R/r[0];p.parent.mkdir(parents=True,exist_ok=True)
    for q in(p,p.with_suffix(".webp")):
        if q.exists(): r[0]=q.relative_to(R).as_posix();return "ok"
    try:
        d=urllib.request.urlopen(urllib.request.Request(r[6],headers={"User-Agent":"Borre3D-research/1.0"}),timeout=40).read()
        if d[:4]==b"RIFF" and d[8:12]==b"WEBP": p=p.with_suffix(".webp");r[0]=p.relative_to(R).as_posix()
        elif d[:2]!=b"\xff\xd8": return "FEIL ukjent format "+r[5]
        p.write_bytes(d);return "ok"
    except Exception as e: return f"FEIL {e} {r[5]}"
with cf.ThreadPoolExecutor(4) as x: st=list(x.map(hent,rad))
for r,s in zip(rad,st):
    if s.startswith("FEIL"): print(s);r[0]=""
with open(R/"katalog_digitaltmuseum.csv","w",newline="",encoding="utf-8-sig") as f:
    w=csv.writer(f,delimiter=";");w.writerow("fil tittel sted eier lisens side bilde".split());w.writerows(rad)
from collections import Counter
print(len(rad),Counter((r[4],bool(r[0])) for r in rad))
