"""Finner bilder av Borre på Wikimedia Commons og lagrer metadata i commons_metadata.json."""
import json,time,pathlib,urllib.request,urllib.parse
UA={"User-Agent":"Borre3D-research/1.0"};HER=pathlib.Path(__file__).parent
def api(**k):
    k.update(format="json")
    for t in range(4):
        try:
            r=json.load(urllib.request.urlopen(urllib.request.Request("https://commons.wikimedia.org/w/api.php?"+urllib.parse.urlencode(k),headers=UA),timeout=40))
            if "query" in r:return r["query"]
            f=r
        except Exception as e:f=e
        time.sleep(2*(t+1))
    print("tomt/feil",str(f)[:200]);return {}
T=set()
for la,lo in((59.3828,10.4613),(59.405,10.43),(59.36,10.46)):
    for g in api(action="query",list="geosearch",gscoord=f"{la}|{lo}",gsradius=3500,gsnamespace=6,gslimit=500).get("geosearch",[]):T.add(g["title"])
for q in["Borre kirke","Borrehaugene","Borre church Horten","Borre Horten flyfoto","Borre mound cemetery","Borre prestegård","Midgard vikingsenter","Borrevannet","Widerøe Horten","Horten aerial","Borre Vestfold"]:
    for g in api(action="query",list="search",srsearch=q,srnamespace=6,srlimit=100).get("search",[]):T.add(g["title"])
T=sorted(T);out=[]
for n in range(0,len(T),40):
    for p in api(action="query",titles="|".join(T[n:n+40]),prop="imageinfo",iiprop="url|size|extmetadata|mime").get("pages",{}).values():
        if "imageinfo" not in p:continue
        i=p["imageinfo"][0];e=i["extmetadata"];g=lambda k:str(e.get(k,{}).get("value",""))
        out.append(dict(t=p["title"],u=i["url"],w=i["width"],h=i["height"],mime=i["mime"],lic=g("LicenseShortName"),licurl=g("LicenseUrl"),art=g("Artist"),d=g("DateTimeOriginal"),side=i["descriptionurl"],desc=g("ImageDescription"),lat=g("GPSLatitude"),lon=g("GPSLongitude")))
json.dump(out,open(HER/"commons_metadata.json","w",encoding="utf8"),ensure_ascii=False,indent=1)
print(len(out))
for o in out:print(ascii(o["t"][5:80]),o["lic"],o["w"],ascii(o["d"][:10]),o["lat"][:7],o["lon"][:7],sep="|")
