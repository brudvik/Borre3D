"""Laster ned relevante Commons-bilder, sortert etter lisens."""
import json,re,csv,time,html,pathlib,urllib.request,urllib.parse
HER=pathlib.Path(__file__).parent;ROT=HER.parent;UA={"User-Agent":"Borre3D-research/1.0"}
o=json.load(open(HER/"commons_metadata.json",encoding="utf8"))
JA=re.compile(r"borre|kirkebakken|Midtgard Historic|Meadow in Borre|FV325|Steinbrygga|Stenbrygga|Field in Fjugstad|Skoppum|Granly|Towards Bastøy|Eiketrær|Cloady|At the sea|double sun|rocks \(118|forrest|skisse|Horten station and downtown|Kjøsterudgården|Eyde 1866-1940 Mausoleum|T0?78|EYDE",re.I)
NEI=re.compile(r"Møn|moen|Interior|Borrekors|Borre Cross|Quisling|markering for|Rikshird|NS pinse|dåpsengel|Harald Borre|Bilskilt|Varebil|Historisk Museum|brikkev|Golf|John William|\(Interior|Kumlokk|Eckersberg|Jens Bjelke|Midgardsblot|skilt",re.I)
rad=[]
for x in o:
    t=x["t"][5:]
    if not x["mime"].startswith("image/") or not JA.search(t) or NEI.search(t) or (x["lat"].startswith("54.9")):continue
    l=x["lic"]
    if l in("Public domain","No restrictions","CC0"):k="01_fritt_public-domain/commons" if l!="No restrictions" else "03_uavklart_sjekk_foer_bruk/commons_flickr_ingen-kjente-begrensninger"
    elif "SA" in l:k="02b_fritt_med_kreditering_og_samme_lisens_CC-BY-SA/commons"
    elif l.startswith("CC BY"):k="02_fritt_med_kreditering_CC-BY/commons"
    else:k="03_uavklart_sjekk_foer_bruk/commons"
    navn=re.sub(r"[^A-Za-z0-9.()-]+","_",t.translate(str.maketrans({"æ":"ae","ø":"o","å":"a","Æ":"Ae","Ø":"O","Å":"A"})));s=pathlib.Path(navn)
    rad.append(dict(fil=f"{k}/{s.stem[:90]}_{abs(hash(t))%1:d}{s.suffix.lower()}".replace("_0.","."),tittel=t,dato=re.sub("<[^>]*>","",x["d"]),fotograf=html.unescape(re.sub("<[^>]*>","",x["art"])).strip()[:120],lisens=l,lisens_url=x["licurl"],bredde=x["w"],hoyde=x["h"],lat=x["lat"],lon=x["lon"],side=x["side"],url=x["u"]))
sett={}
for r in rad:
    k=r["fil"].lower();sett[k]=sett.get(k,0)+1
    if sett[k]>1:p=pathlib.PurePosixPath(r["fil"]);r["fil"]=f"{p.parent}/{p.stem}_{sett[k]}{p.suffix}"
def adresse(r):
    """Wikimedia ber om standardbredder i stedet for originaler (w.wiki/GHai)."""
    u=r["url"].split("?")[0]
    if int(r["bredde"])<=1920:return u
    a,b=u.split("/commons/");n=b.rsplit("/",1)[1]
    return f"{a}/commons/thumb/{b}/1920px-{n}"+("" if n.lower().endswith((".jpg",".jpeg",".png",".gif",".webp")) else ".jpg")
for r in rad:r["nedlastet_versjon"]="original finnes paa url" if (ROT/r["fil"]).exists() else adresse(r)
with open(ROT/"katalog_commons.csv","w",newline="",encoding="utf-8-sig") as f:
    w=csv.DictWriter(f,rad[0].keys(),delimiter=";");w.writeheader();w.writerows(rad)
print(len(rad),flush=True);ok=0
for r in rad:
    p=ROT/r["fil"]
    if p.exists():ok+=1;continue
    p.parent.mkdir(parents=True,exist_ok=True)
    for t in range(5):
        try:
            b=urllib.request.urlopen(urllib.request.Request(adresse(r),headers=UA),timeout=90).read();d=p.with_suffix(".del");d.write_bytes(b);d.replace(p);ok+=1;break
        except Exception as e:feil=e;time.sleep(20*(t+1))
    else:print("FEIL",r["tittel"][:60],feil,flush=True)
    time.sleep(2)
print("FERDIG",ok,"av",len(rad))
