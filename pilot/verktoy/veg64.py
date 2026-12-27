# traer og busker utenfor 1960-fotoene: moerke, ujevne flekker i kartet fra 18.5.1964
import sys;sys.path.insert(0,"pil")
import json
from rekt import *
from hus import hjorner
import vei
from vei import XA,YB,W,H,S
P=[np.load("pil/P1.npy"),np.load("pil/P2.npy")];o=cv2.resize(orto(XA,YB-H/S,XA+W/S,YB,S),(W//2,H//2),interpolation=cv2.INTER_AREA);o=(cv2.cvtColor(o,6) if o.ndim==3 else o).astype("f4");h,w=o.shape;s=S/2
sp=(cv2.resize(vei.alt(1.2),(w,h))>.25).astype(np.uint8);pp=lambda l:np.array([[(x-XA)*s,(YB-y)*s] for x,y in l]).astype(int)
for r in json.load(open("pil/hus_alle.json")):
    q=list(r["q"]);q[3]+=1;q[4]+=1;d=hjorner(q,0);a=np.array([d[k][:2] for k in("E++","E+-","E--","E-+")]);b=a+np.array([-1,1])*q[7]*.95
    cv2.fillConvexPoly(sp,cv2.convexHull(np.vstack([pp(a),pp(b)]).astype("f4")).astype(int),1)
ba=[(-500,68),(-360,105),(-198,136),(-36,160),(60,169),(137,179),(214,190.6),(276,201.3),(345,223)];cv2.polylines(sp,[pp(ba)],False,1,14)
for a in([-243,-283,-196,-236],[-440,-140,-385,-92],[-335,-208,-309,-178],[-422,-250,-383,-214],[-372,-297,-342,-256],[-460,-330,-360,-255],[40,-60,160,35]):cv2.rectangle(sp,tuple(map(int,pp([(a[0],a[3])])[0])),tuple(map(int,pp([(a[2],a[1])])[0])),1,-1)
gx,gy=np.meshgrid(np.arange(w)/s+XA,YB-np.arange(h)/s);X=np.c_[gx.ravel(),gy.ravel(),z(gx.ravel(),gy.ravel())]
for p,(b,c) in zip(P,((7835,5435),(7626,5663))):
    u,d=proj(p,X);k=b/1500;m=(d>0)&(u[:,0]>110*k)&(u[:,0]<1390*k)&(u[:,1]>.055*c)&(u[:,1]<.925*c)&(d<620);sp|=m.reshape(h,w).astype(np.uint8)
g=cv2.GaussianBlur(o,(0,0),1.6);md=cv2.medianBlur(np.clip(cv2.resize(o,None,fx=.25,fy=.25,interpolation=3),0,255).astype(np.uint8),61);md=cv2.resize(md,(w,h)).astype("f4")
sd=np.sqrt(np.maximum(cv2.GaussianBlur(o*o,(0,0),3)-cv2.GaussianBlur(o,(0,0),3)**2,0))
v=((md-g>14)&(sd>6.5)).astype(np.uint8);v=cv2.morphologyEx(v,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));v=cv2.morphologyEx(v,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));v[sp>0]=0
TR=[["bar",-244,-291,14],["bar",-302,-316,18],["bar",-254,-308,11],["lov",-133,-225,12]]
for _,x,y,hh in TR:cv2.circle(v,tuple(map(int,pp([(x,y)])[0])),int(hh*.55*s),0,-1)
D=cv2.distanceTransform(v,2,5)/s;rng=np.random.default_rng(9);tre,busk=list(TR),[]
while len(tre)+len(busk)<1500:
    j=int(D.argmax());y,x=divmod(j,w);r=float(D[y,x])
    if r<.7:break
    X_,Y_=x/s+XA,YB-y/s;hh=min(12,r*2.7*rng.uniform(.9,1.15)+.5);t=[None,round(X_+1,1),round(Y_-1,1),round(hh,1)]
    if hh>5.4:t[0]=["lov","lov","bar"][int(rng.integers(3))];tre.append(t)
    else:t[0]=["busk","busk","frukt","blomst"][int(rng.integers(4))] if hh>1.9 else "busk";busk.append(t)
    cv2.circle(D,(x,y),max(2,int(r*1.45*s)),0,-1)
json.dump(dict(tre=tre,busk=busk),open("pil/veg64.json","w"));print("tre",len(tre),"busk",len(busk))

c=cv2.cvtColor(np.clip(o*1.3-40,0,255).astype(np.uint8),8)
for t in tre+busk:cv2.circle(c,tuple(map(int,pp([(t[1],t[2])])[0])),max(2,int(t[3]*.45*s)),(60,230,60) if t in tre else (0,200,255),1,16)
cv2.imwrite("pil/veg64.jpg",c)
