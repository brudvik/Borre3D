"""Setter sammen Kartverkets fire ruter til én 4x4 km modell (UTM32, 1 m). Manglende fliser i DTM er sjø og settes til 0."""
import pathlib,numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
R=pathlib.Path(__file__).parent.parent/"02_fritt_med_kreditering_CC-BY/kartverket_terreng"
def rute(k,x,y):
    im=Image.open(R/f"{k}1_utm32_{x}_{y}.tif");t=im.tag_v2;a=np.array(im).astype("f4");n=0
    if 325 in t:
        tw,th=t[322],t[323];kol=-(-im.width//tw)
        for i,b in enumerate(t[325]):
            if b==0:r,c=divmod(i,kol);a[r*th:(r+1)*th,c*tw:(c+1)*tw]=0;n+=1
    d=~np.isfinite(a)|(a<-50)|(a>600);print(k,x,y,"tomme fliser",n,"nodata ellers",d.sum());a[d]=0;return a
for k in("dtm","dom"):
    a=np.vstack([np.hstack([rute(k,x,y) for x in(581000,583000)]) for y in(6583500,6581500)])
    print(k,a.min(),a.max());Image.fromarray(a).save(R/f"{k}1_samlet_utm32_581000_6581500_4000x4000.tif")
    (R/f"{k}1_samlet_utm32_581000_6581500_4000x4000.tfw").write_text("1\n0\n0\n-1\n581000.5\n6585499.5\n")
    gy,gx=np.gradient(a*2);s=1/np.sqrt(1+gx**2+gy**2);sh=(gx*.6+gy*.6+.55)*s
    Image.fromarray((np.clip(sh*.75+.2,0,1)*255).astype("u1")).save(R/f"skyggerelieff_{k}.png")
