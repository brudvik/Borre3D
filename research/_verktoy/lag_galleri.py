"""Lager miniatyrer, katalog_samlet.csv og index.html av alt som ligger i lisensmappene. Kan kjøres på nytt."""
import csv,html,json,pathlib,hashlib,concurrent.futures as cf
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
R=pathlib.Path(__file__).resolve().parent.parent;M=R/"_miniatyrer"
def mini(rel):
    m=M/(hashlib.md5(rel.encode()).hexdigest()[:16]+".jpg")
    if not m.exists():
        try:
            i=Image.open(R/rel);i.draft("RGB",(400,400));i=i.convert("RGB");i.thumbnail((360,360));i.save(m,quality=78)
        except Exception as e: return rel,"",str(e)
    return rel,m.name,""
def les(n): return list(csv.DictReader(open(R/n,encoding="utf-8-sig"),delimiter=";"))
if __name__=="__main__":
    M.mkdir(exist_ok=True);meta={}
    for x in les("katalog_nasjonalbiblioteket.csv"):
        if x["fil"]: meta[x["fil"].replace("\\","/")]=(x["tittel"],x["dato"],x["fotograf"],"Falt i det fri (NB)" if "publicdomain" in x["lisens_hos_NB"].lower() else x["lisens_hos_NB"],x["side"],"Nasjonalbiblioteket")
    for x in les("katalog_commons.csv"): meta[x["fil"]]=(x["tittel"],x["dato"],x["fotograf"],x["lisens"],x["side"],"Wikimedia Commons")
    for x in les("katalog_digitaltmuseum.csv"):
        if x["fil"]: meta[x["fil"]]=(x["tittel"],"","",x["lisens"],x["side"],"DigitaltMuseum / "+x["eier"])
    filer=[p.relative_to(R).as_posix() for d in sorted(R.glob("0*")) for p in sorted(d.rglob("*")) if p.suffix.lower() in(".jpg",".jpeg",".png",".webp")]
    with cf.ProcessPoolExecutor(6) as x: mm={a:(b,c) for a,b,c in x.map(mini,filer,chunksize=8)}
    ut=[]
    for f in filer:
        t=meta.get(f)
        if not t:
            t=(pathlib.Path(f).stem,"","Kartverket","©norgeibilder.no (kreditering)" if "norgeibilder" in f else "CC BY 4.0 ©Kartverket" if "terreng" in f else "Falt i det fri" if "historiske_kart" in f else "UKJENT","","Kartverket")
        ut.append([f,*t,mm[f][0]])
    with open(R/"katalog_samlet.csv","w",newline="",encoding="utf-8-sig") as h:
        w=csv.writer(h,delimiter=";");w.writerow("fil tittel dato fotograf lisens side kilde".split());w.writerows(r[:7] for r in ut)
    data=json.dumps(ut,ensure_ascii=False).replace("</","<\\/")
    (R/"index.html").write_text('''<!doctype html><html lang="nb"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Borre3D – bildegrunnlag</title>
<style>body{font:15px/1.45 system-ui;margin:0;background:#f4f3ef;color:#222}header{position:sticky;top:0;background:#fff;padding:12px 20px;border-bottom:1px solid #ccc;display:flex;gap:12px;flex-wrap:wrap;align-items:center;z-index:1}h1{font-size:18px;margin:0}input,select{font:inherit;padding:6px 8px;max-width:100%}#g{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px;padding:18px 20px}figure{margin:0;background:#fff;border:1px solid #ddd}img{width:100%;height:170px;object-fit:cover;display:block}figcaption{padding:8px 10px;font-size:13px;overflow-wrap:anywhere}small{color:#555;display:block}</style>
<header><h1>Borre3D – bildegrunnlag</h1><input id="s" type="search" placeholder="Søk i tittel, år, fotograf" aria-label="Søk"><select id="m" aria-label="Mappe"><option value="">Alle mapper</option></select><span id="n" role="status"></span></header><main id="g"></main>
<script>const D='''+data+''';const $=i=>document.getElementById(i),mp=f=>f.split("/").slice(0,-1).join("/");
[...new Set(D.map(r=>mp(r[0])))].forEach(x=>$("m").add(new Option(x,x)));
function vis(){const q=$("s").value.toLowerCase().split(/\\s+/),m=$("m").value,t=D.filter(r=>(!m||mp(r[0])==m)&&q.every(w=>r.join(" ").toLowerCase().includes(w)));$("n").textContent=t.length+" bilder";$("g").replaceChildren(...t.map(r=>{const f=document.createElement("figure"),a=document.createElement("a"),i=new Image,c=document.createElement("figcaption");i.loading="lazy";i.alt=r[1];i.src="_miniatyrer/"+r[7];a.href=r[0].split("/").map(encodeURIComponent).join("/");a.append(i);c.append(r[1]);for(const x of[[r[2],r[3]].filter(Boolean).join(" · "),r[4]]){const s=document.createElement("small");s.textContent=x;c.append(s)}if(r[5].startsWith("http")){const l=document.createElement("a");l.href=r[5];l.textContent="Kilde: "+r[6];c.append(l)}f.append(a,c);return f}))}
$("s").oninput=$("m").onchange=vis;vis()</script></html>''',encoding="utf8")
    print(len(ut),"bilder; uten metadata:",[r[0] for r in ut if r[4]=="UKJENT"],"feil:",[(k,v[1]) for k,v in mm.items() if v[1]])
