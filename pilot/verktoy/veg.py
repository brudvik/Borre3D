# plasserer busker og traer saa de dekker det samme som i flyfotoene (naermest kameraet foerst)
import sys;sys.path.insert(0,"pil")
from vegmaske import *
import vei
GR=[]
BR=dict(lys=1.02,lov=.82,bjork=.46,gran=.44,bar=.78,blod=.86,blomst=1.05,busk=1.25,hvitbusk=1.2,frukt=1.1)
sc=json.load(open("pil/scene_for.json"));SKO=["bar"]
P2Z=[ # hoye partier i 2595 (full opploesning): polygon, hoyeste hoyde, typer
 ([(600,1980),(2050,1880),(2650,1830),(3100,2050),(3150,2280),(2500,2300),(1800,2320),(900,2480),(640,2300)],11,["lov","lov","bar","lov","gran"]),
 ([(3480,4180),(3760,4150),(4150,4250),(4200,4950),(3900,5000),(3560,4800)],14,["bjork"]),
 ([(870,2230),(1080,2230),(1420,2900),(1000,2880),(900,2700)],9,["lov","bjork"]),
 ([(430,1050),(1060,1080),(1030,1300),(430,1290)],10,["lov"]),
 ([(5400,2700),(6750,3050),(6750,3600),(5400,3650)],15,["bjork"]),
 ([(5550,2350),(5950,2300),(5950,2750),(5550,2700)],12,["bjork"]),
 ([(6300,2000),(6500,2000),(6500,2350),(6300,2350)],9,["gran"]),
 ([(2630,2560),(3050,2560),(3100,2950),(2650,2950)],6,["frukt","bar"]),
 ([(1900,1080),(2300,1080),(2300,1350),(1900,1350)],9,["lov"]),([(1000,1080),(1450,1080),(1450,1320),(1000,1320)],10,["lov"])]
P1Z=[([(480,2350),(1450,2350),(1450,2850),(480,2900)],9,["lov","lov","bar"]),
 ([(3700,1880),(4000,1880),(4000,2620),(3700,2620)],14,["lov"]),([(6400,3000),(7050,3000),(7050,3500),(6400,3550)],11,["lov"]),
 ([(2000,3450),(2700,3450),(2700,4950),(2000,4950)],15,["bjork"]),([(1050,4300),(2250,4300),(2250,4950),(1050,4950)],14,["bjork"]),([(2570,3150),(2950,3150),(2950,3700),(2570,3700)],12,["bjork"]),
 ([(6150,3700),(6900,3700),(7050,4400),(7050,5150),(6000,5000)],7,["lov"]),([(1300,2200),(1600,2200),(1600,2900),(1300,2900)],12,["bjork"]),
 ([(4050,2750),(4400,2750),(4400,3300),(4050,3300)],10,["gran"]),([(3550,2850),(4000,2850),(4000,3350),(3550,3350)],5,["lov"])]
Z={1:P1Z,2:P2Z}
# steder der det ikke kan staa noe
sp=(vei.alt(.6)>.3).astype(np.uint8);H,W=sp.shape;pp=lambda l:np.array([[(x-vei.XA)*4,(vei.YB-y)*4] for x,y in l]).astype(int)
for r in json.load(open("pil/hus_alle.json")):
    q=list(r["q"]);q[3]+=.5;q[4]+=.5;d=hjorner(q,0);cv2.fillConvexPoly(sp,cv2.convexHull(pp([d[k][:2] for k in("E++","E+-","E--","E-+")]).astype("f4")).astype(int),1)
cv2.polylines(sp,[pp(sc["bane"])],False,1,20)
for a,b,w in sc["glass"]:cv2.line(sp,tuple(map(int,pp([a])[0])),tuple(map(int,pp([b])[0])),1,int(w*4+4))
cv2.fillPoly(sp,[pp([(-6,-55),(6,-39),(30,-36),(56,-41),(64,-50),(60,-68),(40,-100),(24,-106),(0,-73)])],1)   # parken
cv2.fillPoly(sp,[pp([(57,-19),(118,-19),(118,12),(57,12)])],1)
for b in sc["bil"]:cv2.circle(sp,tuple(map(int,pp([b[:2]])[0])),12,1,-1)
for x,y,r in((-43,-3,7),(-38,5,6),(-108,22,7),(-91,-151,6),(-58,-7,9),(-81,-163,9),(-48,-8,8),(-84,-150,6),(-46,72,5)):cv2.circle(sp,tuple(map(int,pp([(x,y)])[0])),r*4,1,-1)
fri=lambda x,y:0<=(vei.YB-y)*4<H and 0<=(x-vei.XA)*4<W and sp[int((vei.YB-y)*4),int((x-vei.XA)*4)]==0
def bilde(p,x,y,h):  # boks i 1/4-bildet for et tre
    g=z(x,y)[0];u,w=proj(p,np.array([[x,y,g],[x,y,g+h]]));return u/SK,19116/w[0]/SK
rng=np.random.default_rng(5);T=[list(t) for t in sc["trær"]]
k=0
for t in T:
    if t[0]=="bar" and t[2]<20 and t[1]<-100:
        k+=1
        if k%5 in(0,2,3):t[0]="lov"
BA=np.array(sc["bane"],float);BAy=lambda x:np.interp(x,BA[:,0],BA[:,1])
print("bar->lov",k);n0=len(T);HJ=[list(t) for t in T];ny=[]
for n in(1,2):
    p=PP[n];s,v,bl,hus=maske(n);h0,w0=v.shape;lab=cv2.cvtColor(s,cv2.COLOR_BGR2LAB).astype("f4");lab=cv2.GaussianBlur(lab,(0,0),2)
    gx,gy=np.meshgrid(np.arange(0,W,8)/4+vei.XA,vei.YB-np.arange(0,H,8)/4);X=np.c_[gx.ravel(),gy.ravel(),z(gx.ravel(),gy.ravel())];u,w=proj(p,X);u=u/SK
    # veier og park ut av masken
    rm=np.zeros((h0,w0),np.uint8)
    yy,xx=np.nonzero(sp);r=rng.permutation(len(xx));R=np.c_[xx/4+vei.XA,vei.YB-yy/4];R=np.c_[R,z(R[:,0],R[:,1])];uu,ww=proj(p,R);uu=(uu/SK).astype(int);ok=(uu[:,0]>=0)&(uu[:,0]<w0)&(uu[:,1]>=0)&(uu[:,1]<h0)&(ww>0);rm[uu[ok,1],uu[ok,0]]=1;rm=cv2.morphologyEx(rm,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
    bl2=bl&(rm==0);U=((v|bl2)&(hus==0)).astype(np.uint8);HU=(hus>0)
    zon=np.zeros((h0,w0),np.uint8)
    for i,(q,_,_t) in enumerate(Z[n]):cv2.fillPoly(zon,[(np.array(q)/SK).astype(int)],i+1)
    dekk=lambda c:cv2.ellipse(U,(int(c[0]),int(c[1])),(max(1,int(c[2])),max(1,int(c[3]))),0,0,360,0,-1)
    def ell(t):
        ub,px=bilde(p,t[1],t[2],t[3]);hp=ub[0,1]-ub[1,1];return (ub[0,0]+ub[1,0])/2,ub[0,1]-hp*.55,BR[t[0]]*t[3]*px*.46,hp*.47,ub[0],px
    for t in T+ny:
        e=ell(t)
        if e[5]>0:dekk(e)
    for l,h,b in sc["hekk"]:
        l=np.array(l);k=np.concatenate([np.linspace(a,c,40) for a,c in zip(l[:-1],l[1:])])
        for x,y in k:
            ub,px=bilde(p,x,y,h);cv2.circle(U,tuple(map(int,(ub[0]+ub[1])/2)),int(1.0*px),0,-1)
    orden=np.argsort(w+rng.uniform(-1.5,1.5,len(w)));teller=0
    m0,m1=(110*7835/1500/SK,1395*7835/1500/SK) if n==1 else (125*7626/1500/SK,1385*7626/1500/SK)
    for i in orden:
        x,y=X[i,0]+rng.uniform(-.9,.9),X[i,1]+rng.uniform(-.9,.9)
        if w[i]<20 or not(m0<u[i,0]<m1) or not(h0*.05<u[i,1]<h0*.935) or not fri(x,y):continue
        best=None
        ub,px=bilde(p,x,y,1.);zi=0
        cy=int(ub[0,1]-2.5*px)
        if 0<=cy<h0:zi=zon[cy,int(np.clip(ub[0,0],0,w0-1))]
        tak,typ=(Z[n][zi-1][1:]) if zi else (4.6,None)
        if -32<x<14 and -9<y<4:tak,typ=1.9,None
        for h in(15,13,11,9,7.5,6,4.8,3.8,3,2.3,1.7,1.2):
            if h>tak*1.05:continue
            h=h*rng.uniform(.9,1.08);br=.46 if typ and typ[0]=="bjork" else .9;ub,px=bilde(p,x,y,h);cx,by,ty=ub[0,0],ub[0,1],ub[1,1];a=br*h*px*.46;y0,y1=int(ty+(by-ty)*.08),int(by-(by-ty)*(.22 if h>3 else .08));x0,x1=int(cx-a*.85),int(cx+a*.85)
            if y0<0 or x0<0 or x1>=w0 or y1>=h0 or y1-y0<3 or x1-x0<3:continue
            g=U[y0:y1,x0:x1];hh=HU[y0:y1,x0:x1];fr=1-hh.mean()
            if fr<.45:continue
            c=g.sum()/(~hh).sum()
            if c>(.8 if h>3 else .72):best=(h,x0,x1,y0,y1);break
        if not best:continue
        h,x0,x1,y0,y1=best
        k=min(h*.42,2.2)
        if not all(fri(x+a*k,y+b*k) for a,b in((1,0),(-1,0),(0,1),(0,-1))):continue
        bb=bl2[y0:y1,x0:x1].mean();q=lab[y0:y1,x0:x1].reshape(-1,3).mean(0)
        if bb>.25 and h<=2.8 and bb<.7:continue
        if bb>.25 and y>BAy(x)-(26 if x>-140 else 9):continue
        if bb>.3:t="blomst" if h>2.8 else "hvitbusk"
        elif typ:t=typ[int(rng.integers(len(typ)))]
        elif q[1]>126.2 and h>1.6:t="frukt"
        elif h>3.4:t="lov"
        else:t="busk"
        if t in("bjork",) and h<5:t="busk" if h<3.4 else "lov"
        if t=="gran" and h<4:t="busk"
        t_=[t,round(float(x),1),round(float(y),1),round(float(h),1)];ny.append(t_);dekk(ell(t_)[:4]);teller+=1
    print("foto",n,"nye",teller,"udekket",round(U[(hus==0)].mean(),3),"for",round(((v|bl2)&(hus==0))[(hus==0)].mean(),3))
T+=ny
import collections;print(n0,len(T),collections.Counter(t[0] for t in T),collections.Counter(int(t[3]) for t in ny))
json.dump(T[:n0],open("pil/tre0.json","w"));json.dump(ny,open("pil/veg.json","w"))
