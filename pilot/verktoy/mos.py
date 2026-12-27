import numpy as np,glob
from PIL import Image,ImageDraw
import pyproj
S="C:/Users/kjell/AppData/Local/Temp/claude-chrome-screenshots-xtJie0/"
N="D:/Development/Sources/Borre3D/research/02d_fritt_mot_kreditering_norgeibilder/"
X0,Y0=242100.,6591430.   # lokalt origo
XA,XB,YA,YB=-480,350,-330,220  # m, øst/nord
P=.2
W,H=int((XB-XA)/P),int((YB-YA)/P)
out=np.zeros((H,W),"f4");wt=np.zeros((H,W),"f4")
def legg(f,cx,cy,mpp,prio):
    im=np.array(Image.open(f).convert("L")).astype("f4");h,w=im.shape
    m=np.ones((h,w),"f4")
    m[:62,:364]=0;m[:160,:46]=0;m[:62,1306:]=0;m[265:462,1525:]=0;m[682:,:116]=0;m[710:]=0
    if prio==1: m[52:110,638:928]=0;m[352:394,768:808]=0
    import cv2
    x0=(cx-w/2*mpp-X0-XA)/P;y0=(YB-(cy+h/2*mpp-Y0))/P;s=mpp/P
    M=np.array([[s,0,x0],[0,s,y0]],"f4")
    a=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC if s>1 else cv2.INTER_AREA);b=cv2.warpAffine(m,M,(W,H),flags=cv2.INTER_NEAREST)
    return a,b>0
lag=[]
HH='hh/'
lag.append(legg(N+"skjermbilde_1964-05-18_oversikt.jpg",242200,6591420,1.619133,1))
lag.append(legg(N+"skjermbilde_1964-05-18_kirkebakken.jpg",242030,6591445,.4047704,1))
for n,(cx,cy) in {7:(241930,6591480),8:(242190,6591480),9:(241930,6591350),10:(242190,6591350)}.items():
    lag.append(legg(glob.glob(S+f"*-{n}.jpg")[0],cx,cy,.2023852,2))
NY={'000757':None,'043577-12':(-320,-230),'043577-13':(-300,-180),'043578-14':(-300,-295),'043578-15':(-60,-220),'097939-16':(-470,60),'097940-17':(-470,-60),'097940-18':(-170,150),'097941-19':(200,140)}
for n,c in NY.items():
    if c: lag.append(legg(glob.glob(f"hh/screenshot-1798376{n}.jpg")[0],X0+c[0],Y0+c[1],.2023852,1))
for a,b in lag:
    both=b&(wt>0)
    if both.sum()>1000:
        g=out[both].std()/a[both].std();a=(a-a[both].mean())*g+out[both].mean()
    out[b]=a[b];wt[b]=1
Image.fromarray(np.clip(out,0,255).astype("u1")).save("pil/orto64.png");print(out.shape,(wt==0).sum())
# DTM til UTM33-rutenett 1 m
D=np.array(Image.open("D:/Development/Sources/Borre3D/research/02_fritt_med_kreditering_CC-BY/kartverket_terreng/dtm1_samlet_utm32_581000_6581500_4000x4000.tif"))
from scipy.ndimage import map_coordinates
t=pyproj.Transformer.from_crs(25833,25832,always_xy=True)
gx,gy=np.meshgrid(np.arange(-900,901.),np.arange(900,-901,-1.))
e,n=t.transform(gx+X0,gy+Y0);z=map_coordinates(D,[6585499.5-n,e-581000.5],order=1,mode="nearest").astype("f4")
np.save("pil/dtm33.npy",z);print("dtm",z.min(),z.max(),"origo",z[900,900])
def rute(im,x0,y0,x1,y1,s,navn,step=10):
    c=Image.fromarray(np.clip((out-60)*1.6,0,255).astype("u1")).convert("RGB").crop((int((x0-XA)/P),int((YB-y1)/P),int((x1-XA)/P),int((YB-y0)/P)))
    c=c.resize((int((x1-x0)*s),int((y1-y0)*s)),3);d=ImageDraw.Draw(c)
    for x in range(int(x0),int(x1)+1,step): d.line([((x-x0)*s,0),((x-x0)*s,c.height)],fill=(255,220,0) if x%50==0 else (110,110,60));d.text(((x-x0)*s+2,1),str(x),fill=(0,255,255))
    for y in range(int(y0),int(y1)+1,step): d.line([(0,(y1-y)*s),(c.width,(y1-y)*s)],fill=(255,220,0) if y%50==0 else (110,110,60));d.text((2,(y1-y)*s+1),str(y),fill=(0,255,255))
    c.save(navn)
if __name__=="__main__":
    rute(None,-70,-20,80,60,10,"pil/g1.png")
    rute(None,-70,-110,80,-10,10,"pil/g2.png")
    rute(None,-190,-20,-50,70,10,"pil/g3.png")
    rute(None,40,-60,190,60,10,"pil/g4.png")
    rute(None,-330,0,-170,120,9,"pil/g5.png")
    rute(None,-330,-130,-170,0,9,"pil/g6.png")
    rute(None,-190,-150,-50,-10,10,"pil/g7.png")
