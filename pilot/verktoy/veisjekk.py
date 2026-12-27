import sys;sys.path.insert(0,"pil")
import osm,numpy as np,cv2,vei
from cam import *
from rekt import foto
for t,p in osm.veier:
    i=(abs(p[:,0]+70)<290)&(abs(p[:,1])<240)
    if i.any() and t["highway"] not in("footway","path","cycleway","service"):print(t.get("name"),t["highway"],p[i].round().astype(int).tolist())
for n in(1,2):
    P=np.load(f"pil/P{n}.npy");im=foto(str(2593+n))
    def tegn(l,c,w):
        l=vei.glatt(l);d=np.r_[0,np.cumsum(np.hypot(*np.diff(l,axis=0).T))];s=np.arange(0,d[-1],1);l=np.c_[np.interp(s,d,l[:,0]),np.interp(s,d,l[:,1])];l=l[(abs(l[:,0]+70)<290)&(abs(l[:,1])<230)]
        if len(l)<2:return
        T=np.gradient(l,axis=0);T/=np.hypot(*T.T)[:,None];N=np.c_[-T[:,1],T[:,0]]
        for e in(-w/2,w/2):
            q=l+N*e;u,ww=proj(P,np.c_[q,z(q[:,0],q[:,1])]);u=u[ww>0];cv2.polylines(im,[u.astype(int)],False,c,5,cv2.LINE_AA)
    for _,l,w,t in vei.V:tegn(l,(0,255,255) if t=="a" else (0,140,255),w)
    for t,p in osm.veier:
        if t["highway"] in("primary","residential","secondary","tertiary"):tegn(p,(255,0,255),.4) if len(p)>1 else 0
    k=.42;cv2.imwrite(f"pil/vs{n}.jpg",cv2.resize(im[900 if n==2 else 1300:5300],None,fx=k*.6,fy=k*.6,interpolation=3) if 0 else cv2.resize(im[1300:5300,400:7300],None,fx=.28,fy=.28,interpolation=3))
