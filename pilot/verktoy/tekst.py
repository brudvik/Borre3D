import sys;sys.path.insert(0,"pil")
import json
from rekt import *
from hus import hjorner,OV
from ba import bakke
import vei as veier
P1,P2=np.load("pil/P1.npy"),np.load("pil/P2.npy")
# ---- bakketekstur: 0,25 m, x -330..190, y -210..190
from omr import XA,XB,YA,YB,S
o=cv2.cvtColor(orto(XA,YA,XB,YB,S),6).astype("f4")
A=rekt(foto("2594"),P1,XA,YA,XB,YB,S);B=rekt(foto("2595"),P2,XA,YA,XB,YB,S)
H,W=o.shape;gx,gy=np.meshgrid(np.arange(W)/S+XA,YB-np.arange(H)/S)
def inn(p,sz,X):
    u,w=proj(p,X);k=sz[0]/1500;return (u[:,0]>105*k)&(u[:,0]<(sz[0]/k-95)*k)&(u[:,1]>.055*sz[1])&(u[:,1]<.925*sz[1])
X=np.c_[gx.ravel(),gy.ravel(),z(gx.ravel(),gy.ravel())]
ma=inn(P1,(7835,5435),X).reshape(H,W);mb=inn(P2,(7626,5663),X).reshape(H,W)
F=np.where(ma[...,None],A,B);m=ma|mb
def bl(im,mk,s):
    w=cv2.GaussianBlur(mk.astype("f4"),(0,0),s)+1e-4;return cv2.GaussianBlur(im.astype("f4")*mk[...,None],(0,0),s)/w[...,None],w
lab=cv2.cvtColor(F,cv2.COLOR_BGR2LAB).astype("f4")
hvit=(lab[...,0]>185)            # vegger og blomster skal ikke farge bakken
jord=(lab[...,1]<131)&(lab[...,2]>126)&(lab[...,0]>60)
dk=np.zeros((H,W),np.uint8)
for r in json.load(open("pil/hus.json")):
    d=hjorner(r["q"],0);p=P1 if r["foto"]==1 else P2;q=np.array(list(d.values()));u,_=proj(p,q);zb=r["q"][5];C=p[:3];g=C+(q-C)*((zb-C[2])/(q[:,2]-C[2]))[:,None]
    cv2.fillConvexPoly(dk,cv2.convexHull((np.c_[(g[:,0]-XA)*S,(YB-g[:,1])*S]).astype("f4")).astype(int),255)
kr,w=bl(lab,m&~hvit&(dk==0)&(lab[...,0]>70),5);k2,w2=bl(lab,m&~hvit&jord,30);w=np.clip(w*2,0,1)[...,None];w2=np.clip(w2*2,0,1)[...,None]
gress=np.array([110,122,137],"f4");kr=(kr*w+k2*(1-w))*w2+gress*(1-w2)
# hus og skygger i kartet males over
hm=np.zeros((H,W),np.uint8);R=json.load(open("pil/hus_alle.json"))
for r in R:
    d=hjorner(r["q"],0);p=np.array([[(d[k][0]-XA)*S,(YB-d[k][1])*S] for k in("E++","E+-","E--","E-+")]);sk=np.array([-5.5,-5.5])*S*r["q"][7]/7
    cv2.fillConvexPoly(hm,cv2.convexHull(np.vstack([p,p+sk]).astype("f4")).astype(int),255)
hm=cv2.dilate(hm,np.ones((13,13),np.uint8))
# kirke, prestebolig og nyere hus/uthus i 1964-kartet
for a in([-450,-150,-363,-92],[-335,-208,-309,-178],[-422,-250,-383,-214],[-372,-297,-342,-256],[-460,-330,-360,-255],[-415,-160,-386,-144],[-395,-222,-374,-210],[64,-17,113,10],[127,18,155,36],[-46,28,-31,49],[-52,60,-24,125],[-42,5,-27,28],[-33,-39,-24,-20],[-128,-109,-103,-128],[-180,-58,-160,-42],[-163,-94,-146,-70],[18,28,46,50],[-4,28,22,37],[-196,55,-176,75],[-263,18,-250,38],[156,-44,170,-30]):
    x0,y0,x1,y1=min(a[0],a[2]),min(a[1],a[3]),max(a[0],a[2]),max(a[1],a[3]);cv2.rectangle(hm,(int((x0-XA)*S),int((YB-y1)*S)),(int((x1-XA)*S),int((YB-y0)*S)),255,-1)
o4=cv2.resize(o,None,fx=.25,fy=.25,interpolation=3);md=cv2.medianBlur(np.clip(o4,0,255).astype(np.uint8),41).astype("f4")
for av,mi,mx in((o4-md>20,14,320),(md-o4>24,10,320)):
    n,l,st_,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(av.astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2),np.uint8)))
    for i in range(1,n):
        if mi<st_[i,4]<mx and max(st_[i,2:4])<26 and st_[i,4]>.3*st_[i,2]*st_[i,3]: hm[cv2.dilate(cv2.resize((l==i).astype(np.uint8),(W,H),interpolation=0),np.ones((9,9),np.uint8))>0]=255
ok=(hm==0);lav=(cv2.GaussianBlur(o*ok,(0,0),14)+.02*cv2.GaussianBlur(o*ok,(0,0),60))/(cv2.GaussianBlur(ok.astype('f4'),(0,0),14)+.02*cv2.GaussianBlur(ok.astype('f4'),(0,0),60)+1e-6)
rng=np.random.default_rng(3);st=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype("f4"),(0,0),1.1)*14
myk=cv2.GaussianBlur((hm>0).astype("f4"),(0,0),3);o2=o*(1-myk)+(lav+st)*myk
# lyshet: kart, normalisert mot fotoets nivaa
Lm=np.clip((o2-88)*1.05+98,45,205)
kr=kr.copy();vei=np.clip((o2-128)/22,0,1)*np.exp(-((gx-0)*0));vei=cv2.GaussianBlur(vei,(0,0),1.5)[...,None]
kr[...,1:]=kr[...,1:]*(1-vei*.75)+np.array([128,133],"f4")*vei*.75
Lf,wf=bl(np.dstack([lab[...,0]]*3),m&~hvit&(dk==0)&(lab[...,0]>85),6);wf=np.clip(wf*2,0,1);Lm=Lm*(1-.45*wf)+np.clip(Lf[...,0],70,165)*.45*wf
ny=np.dstack([Lm,kr[...,1:]])
# rent foto der ingenting staar i veien: plassen/parken og jordene i nord
full=np.zeros((H,W),"f4")
def poly(P): cv2.fillPoly(full,[np.array([[(x-XA)*S,(YB-y)*S] for x,y in P]).astype(int)],1)
poly([(-3,-52),(6,-37),(-4,-27),(-10,-20),(-26,-14),(-40,-8),(-28,-7),(-8,-6),(8,-2),(22,6),(29,-6),(33,-22),(42,-33),(56,-42),(66,-52),(64,-66),(40,-98),(22,-103),(-2,-70),(-10,-62)])
poly([(-340,122),(-300,122),(-220,146),(-120,160),(-86,166),(-30,176),(10,186),(20,200),(-340,200)])
for a,b,r in((-269,176,24),(-84,184,18)):cv2.circle(full,(int((a-XA)*S),int((YB-b)*S)),r*S,0,-1)
full*=ma;full=cv2.erode(full,np.ones((41,41)));full=cv2.GaussianBlur(full,(0,0),5)[...,None]
# monumentet og buskene i parken er rette opp i fotoet; mal over med plen
L2=lab.copy();mk=np.zeros((H,W),np.uint8);cv2.ellipse(mk,(int((34-XA)*S),int((YB+72)*S)),(34,26),35,0,360,255,-1)
f2=cv2.inpaint(F,mk,5,cv2.INPAINT_TELEA);L2=cv2.cvtColor(f2,cv2.COLOR_BGR2LAB).astype("f4")
ny=ny*(1-full)+L2*full
ny[...,0]=ny[...,0]*1.1+2;ny[...,1:]=128+(ny[...,1:]-128)*1.35
t=np.clip((132.6-cv2.GaussianBlur(ny[...,1],(0,0),4))/11,0,1.15);ny[...,1]=131-12*t;ny[...,2]=137+3.5*t+np.clip(cv2.GaussianBlur(ny[...,2],(0,0),4)-140,-3,5)
ny=veier.mal(ny.astype('f4'))
ut=cv2.cvtColor(np.clip(ny,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
cv2.imwrite("pil/bakke.jpg",ut,[1,86]);cv2.imwrite("pil/bakke_s.jpg",cv2.resize(ut,None,fx=.6,fy=.6,interpolation=3));print(ut.shape)
