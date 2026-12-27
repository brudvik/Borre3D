# landskapet utenfor kjernen: flyfoto 18.5.1964 (Norge i bilder) fargelagt, trær og bebyggelse lest av samme bilde. Kjøres etter park.py
import sys;sys.path.insert(0,"pil")
import json,numpy as np,cv2,osm
from omr import YA
from scipy.ndimage import minimum_filter
from scipy.spatial import cKDTree
R="D:/Development/Sources/Borre3D/research/02d_fritt_mot_kreditering_norgeibilder/skjermbilde_1964-05-18_"
mpp=1.619133;P=1.6;X0,X1,Y0,Y1=-3180,1370,-900,2560;W,H=int((X1-X0)/P),int((Y1-Y0)/P)
T=dict(oversikt=(100,-10),landskap_nord=(100,990),landskap_sor=(100,-1010),landskap_vest=(-1900,-10),landskap_nordvest=(-1900,990),landskap_sorvest=(-1900,-1010),landskap_nord2=(100,1990),landskap_nordvest2=(-1900,1990),landskap_x_nord=(300,490),landskap_x_nord2=(300,1490),landskap_x_sor=(300,-510),landskap_x_nordvest=(-1700,490),landskap_x_nordvest2=(-1700,1490),landskap_x_sorvest=(-1700,-510))
A=np.zeros((H,W),"f4");V=np.zeros((H,W),"f4")
for n,(cx,cy) in T.items():
    c=cv2.imread(R+n+".jpg");g=cv2.cvtColor(c,cv2.COLOR_BGR2GRAY).astype("f4");m=np.ones(g.shape,"f4")
    m[:64,:366]=0;m[:160,:48]=0;m[:64,1304:]=0;m[263:464,1522:]=0;m[676:,:80]=0;m[708:]=0;m[52:110,638:928]=0;m[353:394,768:808]=0
    f=(c.max(2).astype(int)-c.min(2)>14).astype(np.uint8);f=cv2.morphologyEx(f,cv2.MORPH_OPEN,np.ones((5,5)));f=cv2.dilate(cv2.morphologyEx(f,cv2.MORPH_CLOSE,np.ones((25,25))),np.ones((9,9)));m[f>0]=0
    d=cv2.distanceTransform((m>0).astype(np.uint8),cv2.DIST_L2,5);m=np.clip(d/40,0,1)
    s=mpp/P;M=np.array([[s,0,(cx-784*mpp-X0)/P],[0,s,(Y1-cy-363*mpp)/P]],"f4")
    a=cv2.warpAffine(g,M,(W,H),flags=2);b=cv2.warpAffine(m,M,(W,H));A+=a*b;V+=b
ok=V>.02;A=np.where(ok,A/np.maximum(V,.02),100)
kf=np.minimum.reduce([np.arange(W)[None,:]*np.ones((H,1)),(W-1-np.arange(W))[None,:]*np.ones((H,1)),np.arange(H)[:,None]*np.ones((1,W)),(H-1-np.arange(H))[:,None]*np.ones((1,W))]).astype('f4')
dy=np.minimum(cv2.distanceTransform(cv2.erode(ok.astype(np.uint8),np.ones((5,5))),cv2.DIST_L2,5),kf);FAD=np.clip((dy-4)/45,0,1);cv2.imwrite('land/mos.jpg',np.clip(A,0,255).astype(np.uint8))
bl=lambda a,s:cv2.GaussianBlur(a.astype("f4"),(0,0),s)
# skog: mørk og kornet
mu=bl(A,4);sd=np.sqrt(np.maximum(bl(A*A,4)-mu*mu,0));nx=bl(((mu<98)&(sd>9)|(mu<74)&(sd>5)).astype("f4"),5)
gx,gy=np.meshgrid(X0+(np.arange(W)+.5)*P,Y1-(np.arange(H)+.5)*P)
S=json.load(open("pil/scene.json"));vm=np.zeros((H,W),np.uint8);cv2.fillPoly(vm,[np.array([[(x-X0)/P,(Y1-y)/P] for x,y in S["vann"]["borre"]]).astype(int)],1)
sk=(nx>.5).astype(np.uint8);n,lb,st,_=cv2.connectedComponentsWithStats(sk);sk=np.isin(lb,np.nonzero(st[:,4]>1400)[0][1:])&~(vm>0)
sg=bl(sk,2.2)[...,None]
# fargelegging: jevnt felt for felt, detaljene fra bildet beholdes
lok=np.clip(A/np.maximum(bl(np.where(sk,112,A),130),40),.45,1.7);fe=cv2.medianBlur(np.clip(lok*110,0,255).astype(np.uint8),13);fe=cv2.bilateralFilter(fe,9,14,9).astype("f4")/110
rng=np.random.default_rng(3);sto=lambda s,a:(lambda q:q/q.std()*a)(cv2.resize(bl(rng.normal(0,1,(H//4,W//4)),s/4),(W,H),interpolation=2))
u=fe+sto(60,.035);kn=[.62,.78,.9,1.,1.1,1.24,1.4];k=lambda v:np.interp(u,kn,v)
Lf=k([92,101,108,116,126,137,146]);af=k([128,119,115,114,116,120,123]);bf=k([140,142,145,147,149,150,146])
br=np.clip((sto(150,1)-.55)/.5,0,1)*np.clip((.95-bl(u,4))/.12,0,1);af=af*(1-br)+128.5*br;bf=bf*(1-br)+142*br # noen mørke felt er nypløyd
det=(lok-fe);Lf=Lf+det*95
vei=np.clip((A-bl(A,7)-13)/12,0,1)*np.clip((A-118)/18,0,1);Lf+=vei*10;af+=(127.5-af)*vei*.8;bf+=(135-bf)*vei*.8
Ls=np.clip(64+(A-72)*.62,38,112);as_=118.5+sto(12,1.6);bs=138.5+sto(20,1.6);lys=np.clip((bl(A,2)-92)/30,0,1);as_-=lys*1.5;bs+=lys*4
F=np.dstack([Lf,af,bf])*(1-sg)+np.dstack([Ls,as_,bs])*sg
def ut(x0,y1,w,h,d):
    M=np.array([[P/d,0,(X0-x0)/d],[0,P/d,(y1-Y1)/d]],"f4");c=cv2.warpAffine(F.astype("f4"),M,(w,h),flags=cv2.INTER_AREA if d>P else 2);g=cv2.warpAffine(FAD,M,(w,h));return c,g[...,None]
tilB=lambda c:cv2.cvtColor(np.clip(c,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
# samme tone som det nære terrenget, målt der de dekker det samme jordet
lab=lambda f:cv2.cvtColor(cv2.imread(f),cv2.COLOR_BGR2LAB).astype("f4")
bk=lab("land/bakke_for.jpg")[:2200];c,_=ut(-480,220,830,550,1.);b1=cv2.resize(bk,(830,550),interpolation=3);sk1=cv2.warpAffine(bl(sk,3),np.array([[P,0,X0+480],[0,P,220-Y1]],"f4"),(830,550))<.05
lk=np.zeros((550,830),bool);lk[330:,300:]=1;lk[:90]=1;lk[250:,:200]=1;lk&=sk1  # aapne jorder i sør, nord og sørvest
for i in range(3):
    m0,s0,m1,s1=c[...,i][lk].mean(),c[...,i][lk].std(),b1[...,i][lk].mean(),b1[...,i][lk].std();print("tone",i,round(float(m0),1),round(float(s0),1),"->",round(float(m1),1),round(float(s1),1));q=F[...,i];F[...,i]=np.where(sg[...,0]>.5,q+(m1-m0)*(.35 if i else .5),(q-m0)*(1.55 if i==0 else 1.9)+m1)
# jord skal være brun, aldri lilla
F[...,1]=np.minimum(F[...,1],130.5);F[...,2]=np.maximum(F[...,2],np.where(F[...,1]>123,139,133))
# jordene nord for banen: bar åker eller grønt slik fargebildet fra 1960 viser (f60.py)
SM=np.zeros((605,850),"f4");SV=SM.copy()
for n in("2594","2595"):
    q=cv2.imread(f"land/f60_{n}.png");m=(cv2.imread(f"land/f60_{n}_m.png",0)>0);q=cv2.cvtColor(q,cv2.COLOR_BGR2LAB).astype("f4");tre=(q[...,0]<112);gy=m&~cv2.dilate(tre.astype(np.uint8),np.ones((5,5))).astype(bool)
    SM+=np.clip((q[...,1]-121)/5,0,1)*gy;SV+=gy
bar=bl(SM,2.5)/(bl(SV,2.5)+1e-3);bar=np.where(bl(SV,2.5)>.05,bar,bl(SM,14)/(bl(SV,14)+1e-4));gyl=cv2.dilate((SV>0).astype(np.uint8),np.ones((15,15)));gyl=cv2.erode(cv2.copyMakeBorder(gyl,0,60,0,0,cv2.BORDER_REPLICATE),np.ones((9,9)))[:605];gyl=np.clip(cv2.distanceTransform(cv2.copyMakeBorder(gyl,0,60,0,0,cv2.BORDER_REPLICATE),cv2.DIST_L2,5)[:605]/22,0,1)
M=np.array([[P*.5,0,(X0+1000)*.5],[0,P*.5,(1400-Y1)*.5]],"f4");bar=cv2.warpAffine(np.clip(bar,0,1).astype("f4"),M,(W,H),flags=1|cv2.WARP_INVERSE_MAP*0) if 0 else cv2.warpAffine(np.clip(bar,0,1).astype("f4"),np.array([[2/P,0,(-1000-X0)/P],[0,2/P,(Y1-1400)/P]],"f4"),(W,H));gyl=cv2.warpAffine(gyl.astype("f4"),np.array([[2/P,0,(-1000-X0)/P],[0,2/P,(Y1-1400)/P]],"f4"),(W,H))
v=(bar*gyl*(1-sg[...,0]))[...,None];gr=((1-bar)*gyl*(1-sg[...,0]))[...,None];Fj=np.dstack([143+det*70+sto(25,2.5),129.3+sto(40,.5),138.5+sto(40,.8)]);print("bar åker ha",round(float(v.sum())*P*P/1e4,1))
F=F*(1-v)+Fj*v;F[...,1:]=F[...,1:]*(1-gr*.7)+np.array([117.5,144],"f4")*gr*.7
def kant(fil,f0,x0,y1,d,br):
    a=lab(f0);h,w=a.shape[:2];c,_=ut(x0,y1,w,h,d);e=np.minimum.outer(np.minimum(np.arange(h),h-1-np.arange(h)),np.full(w,9e9));e=np.minimum(e,np.minimum(np.arange(w),w-1-np.arange(w))[None,:])*d
    g=np.clip(1-e/br,0,1);g=(g*g*(3-2*g))[...,None].astype("f4");cv2.imwrite(fil,tilB(a*(1-g)+c*g),[1,84])
tilB=lambda c:cv2.cvtColor(np.clip(c,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
kant("pil/bakke.jpg","land/bakke_for.jpg",-480,220,.25,45);kant("pil/park.jpg","land/park_for.jpg",200,330,.5,45)
vi=S["vidde"];w,h=(vi["nx"]-1)*12,(vi["ny"]-1)*12
gm=cv2.cvtColor(cv2.resize(cv2.imread("land/vidde_for.jpg"),(w,h),interpolation=2),cv2.COLOR_BGR2LAB).astype("f4");c,g=ut(vi["x0"],vi["y0"],w,h,2.5);cv2.imwrite("pil/vidde.jpg",tilB(gm*(1-g)+c*g),[1,80])
yt=cv2.imread("land/ytre_for.jpg");print("ytre",yt.shape,"bakke",cv2.imread("pil/bakke.jpg").shape)
fj=S["fjern"];w,h=(fj["nx"]-1)*20,(fj["ny"]-1)*20;c,g=ut(fj["x0"],fj["y0"],w,h,1.)
gm=cv2.cvtColor(cv2.resize(yt,(w,h)),cv2.COLOR_BGR2LAB).astype("f4");cv2.imwrite("pil/ytre.jpg",tilB(gm*(1-g)+c*g),[1,82])
# trær: mørke topper i skogen og enkelttrær og trekker i åkerkanter
kb=bl(A,1.);om=bl(A,9);tp=(kb==minimum_filter(kb,size=5))&ok&(vm==0)&((sk)&(kb<om+2)|(kb<om-17)&(kb<92))
ys,xs=np.nonzero(tp);x=X0+(xs+.5)*P;y=Y1-(ys+.5)*P;f=sk[ys,xs];mk=kb[ys,xs]
veg=vei[ys,xs]>.2;ute=~((x>-485)&(x<355)&(y>YA-5)&(y<225))&~((x>198)&(x<952)&(y>-702)&(y<332))&~veg
def sjo(x,y):return (x>1050)&(y<400)
x,y,f,mk=[q[ute&~sjo(x,y)] for q in(x,y,f,mk)];inf=(x>-1140)&(x<1340)&(y>-580)&(y<560);r=np.random.default_rng(9)
d=np.hypot(x+100,y-60);kant=~sk[np.clip(((Y1-y)/P).astype(int)+9,0,H-1),np.clip(((x-X0)/P).astype(int),0,W-1)]|~sk[np.clip(((Y1-y)/P).astype(int)-9,0,H-1),np.clip(((x-X0)/P).astype(int),0,W-1)]
def tegn(m,n,pri):
    i=np.nonzero(m)[0];i=i[np.argsort(-pri[i])][:n];return[[int(round(x[j])),int(round(y[j])),int(round(r.uniform(11,18) if f[j] else r.uniform(6,12))),int(f[j] and mk[j]<72 or (f[j] and r.random()<.25))] for j in i]
pri=np.where(~f,2.,np.where(kant,1.2,.55))+r.random(len(x))*.7-d/3500
print("treff",len(x),"i fjern",int(inf.sum()),"skogdel",f.mean().round(2))
S["skog"]=tegn(inf,3400,pri);S["vskog"]=tegn(~inf,7000,pri)
# høyere terreng der skogen stod i 1964
vh=np.load("pil/vh0.npy");VX,VY=np.meshgrid(vi["x0"]+30.*np.arange(vi["nx"]),vi["y0"]-30.*np.arange(vi["ny"]));import base64
gam=np.frombuffer(base64.b64decode(vi["h"]),"<i2").reshape(vh.shape)/100.
M=np.array([[P/30,0,(X0-vi["x0"])/30],[0,P/30,(vi["y0"]-Y1)/30]],"f4");tet=cv2.warpAffine(bl(sk,8),M,(vi["nx"],vi["ny"]),flags=2);dk=cv2.warpAffine(FAD,M,(vi["nx"],vi["ny"]))>.5
ute=(np.abs(VX-100)>1250)|(np.abs(VY)>620);ny=vh+np.clip((tet-.45)/.4,0,1)*(8+r.uniform(-2,2,vh.shape))*ute;ny=np.where(dk,ny,gam);vi["h"]=base64.b64encode((np.clip(ny,-300,300)*100).astype("<i2").tobytes()).decode()
# bebyggelse: dagens grunnflater der flyfotoet fra 1964 viser lyst eller mørkt tak med skygge i nordvest
hus=[]
pr=lambda x,y:cv2.remap(A,np.float32([(np.asarray(x)-X0)/P-.5]),np.float32([(Y1-np.asarray(y))/P-.5]),1)[0]
for p in osm.hus:
    c=p.mean(0)
    if -490<c[0]<355 and YA-5<c[1]<228 or 198<c[0]<952 and -702<c[1]<332:continue
    if not(X0+60<c[0]<X1-60 and Y0+60<c[1]<Y1-60):continue
    (cx,cy),(a,b),t=cv2.minAreaRect(p.astype("f4"));t=np.radians(t)
    if a<b:a,b,t=b,a,t+np.pi/2
    if a*b<38 or a>70 or b<4:continue
    if FAD[int((Y1-cy)/P),int((cx-X0)/P)]<.8:continue
    co,si=np.cos(t),np.sin(t);U,Q=np.meshgrid(np.linspace(-.36,.36,7)*a,np.linspace(-.36,.36,5)*b);tak=pr((cx+U*co-Q*si).ravel(),(cy+U*si+Q*co).ravel())
    ra=[];
    for v in np.linspace(0,2*np.pi,20,endpoint=False):ra.append(((a/2+5)*np.cos(v),(b/2+5)*np.sin(v)))
    ra=np.array(ra);om_=pr(cx+ra[:,0]*co-ra[:,1]*si,cy+ra[:,0]*si+ra[:,1]*co)
    e=b/2+2.5;sky=min(pr([cx+d*(-.62)*e+k,],[cy+d*.78*e])[0] for d in(1.,1.35) for k in(-2,0,2))
    lys=np.percentile(tak,75)-np.median(om_);mr=np.median(om_)-sky
    if (lys>14 and mr>14) or lys>30 or mr>34 and lys>4:hus.append([round(float(cx),1),round(float(cy),1),round(float(t),3),round(float(a),1),round(float(b),1),int(np.clip(np.percentile(tak,75),40,220))])
print("hus i landskapet",len(hus),"av",len(osm.hus));S["fhus"]=hus
# kantene på terrengene møtes: ytterste 12 m glir over i naboens høyder
def les(t):return np.frombuffer(base64.b64decode(t["h"]),"<i2").reshape(t["ny"],t["nx"]).astype("f4")/100
def hent_(t,x,y):
    a=les(t);return cv2.remap(a,((x-t["x0"])/t["d"]).astype("f4"),((t["y0"]-y)/t["d"]).astype("f4"),1,borderMode=cv2.BORDER_REPLICATE)
def inn(t,x,y,m):return (x>t["x0"]+m)&(x<t["x0"]+(t["nx"]-1)*t["d"]-m)&(y<t["y0"]-m)&(y>t["y0"]-(t["ny"]-1)*t["d"]+m)
# dagens vei er skåret ned ved planovergangen; fyll gropa til nivået rundt (sør 26,3 - nord 26,3 - øst 25,0)
for t in(S["naer"],S["fjern"],S["park"]):
    h0=les(t);x,y=np.meshgrid(t["x0"]+t["d"]*np.arange(t["nx"]),t["y0"]-t["d"]*np.arange(t["ny"]));rr=np.hypot(x-334,y-219)
    t["h"]=base64.b64encode((np.clip(np.maximum(h0,25.8-np.maximum(0,rr-40)*.12),-300,300)*100).astype("<i2").tobytes()).decode()
# biler på grusplassen ved Herredshuset: plass og retning fra 18. mai 1964, farger antatt
S["bil"]=S["bil"][:4]+[[x,y,"bil",f,-55] for x,y,f in[(-247.2,-240.2,"#c9c6ba"),(-250,-242.8,"#8fa3a8"),(-251.9,-245.2,"#22282c"),(-254.4,-246.9,"#6e2f2c"),(-234.4,-244.6,"#d8d4c6"),(-246.9,-261,"#b9c2bd"),(-239.2,-257.5,"#cfc9b4"),(-236.7,-256.2,"#7d8f86")]]
for a,naboer in((S["park"],[S["fjern"]]),(S["naer"],[S["fjern"],S["park"]])):
    h0=les(a);x,y=np.meshgrid(a["x0"]+a["d"]*np.arange(a["nx"]),a["y0"]-a["d"]*np.arange(a["ny"]));m=h0.copy()
    for t in naboer:
        k=inn(t,x,y,1.);m=np.where(k,hent_(t,x,y),m)
    e=np.minimum(np.minimum(np.arange(a["nx"]),a["nx"]-1-np.arange(a["nx"]))[None,:],np.minimum(np.arange(a["ny"]),a["ny"]-1-np.arange(a["ny"]))[:,None])*a["d"]
    g=np.clip(1-e/12,0,1);g=g*g*(3-2*g);m=np.where(np.abs(m-h0)>2.5,h0,m);a["h"]=base64.b64encode((np.clip(h0*(1-g)+m*g,-300,300)*100).astype("<i2").tobytes()).decode()
json.dump(S,open("pil/scene.json","w"),separators=(",",":"))
o=cv2.cvtColor(np.clip(A,0,255).astype(np.uint8),8)
for p in osm.hus:cv2.polylines(o,[np.array([[(x-X0)/P,(Y1-y)/P] for x,y in p]).astype(int)],True,(60,60,255),1)
for q in hus:cv2.circle(o,(int((q[0]-X0)/P),int((Y1-q[1])/P)),6,(80,255,80),1)
cv2.imwrite("land/hus.jpg",o)
