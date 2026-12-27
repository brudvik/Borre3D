# Borreparken, veien ned til Steinbrygga, strandkanten og Borrevannet. Kjoeres etter scene.py og legger alt inn i scene.json
import sys;sys.path.insert(0,"pil")
import json,base64,re,numpy as np,cv2
from PIL import Image
from scipy.ndimage import map_coordinates,minimum_filter
import vid,vei
R="D:/Development/Sources/Borre3D/research/"
b64=lambda a:base64.b64encode((np.clip(a,-300,300)*100).astype("<i2").tobytes()).decode()
rng=np.random.default_rng(5)
# ---------- kart 1954 og 1964 i lokale koordinater
mpp=1.619133;cx=(242100-242200)/mpp+784;cy=363-10/mpp
X0,X1,Y0,Y1=200,950,-700,330;S=2;W,H=(X1-X0)*S,(Y1-Y0)*S
def kart(aar,s=S):
    o=cv2.imread(R+f"02d_fritt_mot_kreditering_norgeibilder/skjermbilde_{aar}_oversikt.jpg",0);m=np.zeros_like(o);m[:64,:366]=1;m[:160,:48]=1;m[:64,1304:]=1;m[263:464,1522:]=1;m[680:,:118]=1;m[708:]=1;m[52:110,638:928]=1;m[353:394,768:808]=1
    gyl=(1-m).astype(np.uint8)*255;M=np.array([[mpp*s,0,(-X0-cx*mpp)*s],[0,mpp*s,(Y1-cy*mpp)*s]],"f4");o=cv2.inpaint(o,m,4,cv2.INPAINT_TELEA);return cv2.warpAffine(o,M,(W,H),flags=2,borderMode=cv2.BORDER_REFLECT),cv2.warpAffine(gyl,M,(W,H))>200
k54,g54=kart("1954-06-14");k64,g64=kart("1964-05-18")
gx,gy=np.meshgrid(np.arange(W)/S+X0,Y1-np.arange(H)/S);px=lambda l:(np.array([[(x-X0)*S,(Y1-y)*S] for x,y in l])*16).astype(int)
def poly(l,v=255):
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[px(l)],v,cv2.LINE_AA,4);return m.astype("f4")/255
def linje(l,w):
    m=np.zeros((H,W),np.uint8);cv2.polylines(m,[px(vei.glatt(l))],False,255,max(1,int(round(w*S))),cv2.LINE_AA,4);return m.astype("f4")/255
# ---------- terreng: dagens laserdata uten ny hovedvei, nye moloer og Midgard
D=vid.hent(gx,gy)
bryggelinje=[(531,-522),(560,-542),(600,-573),(645,-612),(703,-576)]  # ytre arm etter flyfotoet fra 1964
mololinje=[(682,-428),(700,-462),(722,-497),(744,-532),(746,-542),(728,-560)]
nyvei=poly([(330,205),(352,214),(420,262),(470,330),(560,330),(545,300),(505,282),(470,246),(430,212),(395,190),(395,120),(340,90),(330,150)])
lite=cv2.resize(D,None,fx=.25,fy=.25,interpolation=3);ml=cv2.resize(nyvei,(lite.shape[1],lite.shape[0]))>.05;ml=cv2.dilate(ml.astype(np.uint8),np.ones((5,5)))>0
f=lite.copy();f[ml]=np.median(lite[~ml&(np.hypot(*(np.indices(lite.shape)-np.array([75,110])[:,None,None]))<90)])
for _ in range(1500):
    g=cv2.blur(f,(3,3));f[ml]=g[ml]
v=np.clip(cv2.GaussianBlur(cv2.dilate(nyvei,np.ones((9,9))),(0,0),4)*1.3,0,1);D=D*(1-v)+cv2.resize(f,(W,H),interpolation=2)*v
sjo_ny=poly([(560,-532),(608,-490),(655,-441),(703,-418),(770,-374),(800,-372),(905,-425),(950,-470),(950,-700),(505,-700),(512,-585),(530,-571),(548,-552)])  # alt utenfor strandlinja i 1954
D=np.where((sjo_ny>.5)&(D>-.6),-1.6,D);D=np.where(D<.3,np.minimum(D,-.2)-1.2,D)
br=np.maximum(linje(bryggelinje,7.5),linje(mololinje,7.5));D=np.where(br>.5,1.55,D)
# ---------- veier, stier
V=[("so",vei.SO,4.2,"g"),("strand",[(478,-547),(492,-546),(510,-531),(531,-520)],4.6,"g"),("brygge",bryggelinje,5.6,"g"),("molo",mololinje,5.6,"g"),("syd",[(355,-428),(360,-480),(362,-540),(357,-610),(350,-690)],3.2,"g"),
("standsti",[(510,-531),(560,-487),(600,-456),(642,-425),(690,-394),(735,-372),(775,-350),(808,-325)],2,"g"),("jordet",[(260,-243),(285,-180),(305,-126),(312,-112)],2.6,"g"),
("parkvei",[(344,226),(362,233),(400,238),(430,233),(470,222),(520,208),(570,196),(610,184),(622,180)],4,"g"),("inn",[(622,180),(634,172),(645,160),(650,144),(642,120),(622,92),(606,66),(590,44)],2.6,"g"),
("s1",[(634,172),(665,172),(700,180),(722,192),(733,204)],1.6,"f"),("s2",[(700,180),(735,168),(752,150),(757,138)],1.4,"f"),("s3",[(752,150),(748,120),(735,92),(725,72)],1.4,"f"),("s4",[(650,144),(662,110),(668,60),(655,10),(632,-30),(610,-62),(585,-88)],1.6,"f"),("s5",[(655,10),(690,-30),(712,-70),(724,-98)],1.4,"f"),("s6",[(724,-98),(700,-170),(690,-240),(700,-310),(722,-376)],1.4,"f"),
("hoved",vei.NO+[(345,243),(352,262),(368,300),(384,332)],6.2,"a"),("prest2",[(303,122),(308,113),(318,106),(332,104),(341,112)],3.6,"g")]
FL=[poly([(470,-548),(492,-560),(512,-548),(536,-524),(526,-512),(508,-526),(488,-542)]),poly([(579,50),(590,54),(596,30),(585,24)])]
flater=np.maximum.reduce(FL)
Q=vei.lag(V,flater,linje,hus=False,H=H,W=W,sk=S);cv2.imwrite("pil/parkmaske.jpg",(Q*255).astype(np.uint8),vei.J444)
veid=(Q[...,2]-.5)*3  # meter inn i veien
# ---------- traer, funnet som moerke topper i 1954-kartet
skoggr=poly([(622,184),(655,262),(672,330),(950,330),(950,-150),(880,-205),(842,-262),(800,-318),(722,-382),(690,-396),(640,-345),(600,-305),(570,-262),(545,-210),(530,-130),(524,-55),(536,-28),(556,2),(566,24),(600,60),(640,120)])
gls=poly([(560,20),(600,70),(640,60),(655,20),(662,-20),(640,-34),(600,-28),(560,0)])
kb=cv2.GaussianBlur(k54.astype("f4"),(0,0),2.2);om=cv2.GaussianBlur(k54.astype("f4"),(0,0),24)
topp=(kb==minimum_filter(kb,size=11))&(D>.6)&((kb<86)|((skoggr>.5)&(kb<om-3)&(kb<104)))&g54
P=[];ys,xs=np.nonzero(topp);o=np.argsort(kb[ys,xs])
for i in o:
    x,y=xs[i]/S+X0,Y1-ys[i]/S
    if x<352 and y>-332 or np.hypot(x-577,y-31)<11 or any(np.hypot(x-a,y-b)<8 for a,b in((424,-509),(442,-525),(458,-544),(485,-568),(339,-567))) or veid[ys[i],xs[i]]>-1.2 or br[ys[i],xs[i]]>0:continue
    if any((x-a)**2+(y-b)**2<27 for a,b,*_ in P[-4000:]):continue
    P.append((x,y,kb[ys[i],xs[i]],skoggr[ys[i],xs[i]]>.5))
hoyde=lambda x,y:float(D[min(H-1,int((Y1-y)*S)),min(W-1,int((x-X0)*S))])
HAUG=[(750,210,21),(775,132,22),(725,52,23),(735,-120,23),(562,-93,15),(635,-148,13),(812,158,11),(645,110,8),(605,-185,9),(475,-342,14)]
tre=[]
for x,y,m,sk in P:
    gran=sk and ((y<-225 and rng.random()<.75) or (y>200 and rng.random()<.5) or rng.random()<.22);paa=any(np.hypot(x-a,y-b)<r for a,b,r in HAUG)
    naerh=any(np.hypot(x-a,y-b)<r+9 for a,b,r in HAUG if r>12)
    if paa and rng.random()<.72 or naerh and not paa and rng.random()<.6:continue
    t="gran" if gran and not paa else("bar" if sk and rng.random()<.08 else "bjork" if sk and rng.random()<.14 else "lov")
    h=rng.uniform(13,20) if sk else rng.uniform(7,14)
    tre.append([t,round(x,1),round(y,1),round(h*(1.1 if t=="gran" else 1),1)])
print("traer i parkomraadet",len(tre),{t:sum(q[0]==t for q in tre) for t in("lov","gran","bjork","bar")})
# ---------- bakkebilde
L=(k54.astype("f4")*.5+k64.astype("f4")*.5);tre_m=cv2.GaussianBlur((k54<92).astype("f4"),(0,0),5);under=skoggr
L=np.clip((cv2.GaussianBlur(L,(0,0),1.5)-88)*1.05+100,60,190);st=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype("f4"),(0,0),1)*9;fl=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype("f4"),(0,0),12)*90
lab=np.dstack([L*.94,np.full_like(L,118.5),np.full_like(L,142.)]);jorde=cv2.GaussianBlur((k54>123).astype("f4"),(0,0),8)*(1-under);lab[...,1]+=jorde*4;lab[...,0]+=jorde*6
sb=cv2.GaussianBlur(under,(0,0),2)
lys=np.clip((cv2.GaussianBlur(k54.astype("f4"),(0,0),6)-78)/26,0,1);sL=101+30*lys+st+fl*.8
lab[...,0]=lab[...,0]*(1-sb)+sL*sb;lab[...,1]=lab[...,1]*(1-sb)+(122.5-5*lys)*sb;lab[...,2]=lab[...,2]*(1-sb)+141*sb
strand=np.clip(1-np.abs(D-.9)/.75,0,1)*(gx>480)*(gy<-190);strand=cv2.GaussianBlur(np.maximum(strand,(D<.3)*1.),(0,0),1.5)*(br<.5)
def paa(m,l,a,b):
    m=m[...,None];lab[:]=lab*(1-m)+np.dstack([l*np.ones_like(L),np.full_like(L,a),np.full_like(L,b)])*m
paa(strand*.92,150+st*1.6+fl*.4-28*np.clip((.9-D)/.7,0,1),129,137)
ut=lambda d:np.clip((veid+d)/.5,0,1)
paa(cv2.GaussianBlur(ut(.55),(0,0),1.2)*.8,92+st,131,138);paa(ut(0),146+st,130,136);paa(br,150+st*1.5,128.5,131)
ut_=cv2.cvtColor(np.clip(lab,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR).astype("f4")
sk=np.zeros((H,W),"f4")
for t,x,y,h in tre:cv2.circle(sk,(int((x-X0)*S),int((Y1-y)*S)),int(h*.23*S),1,-1)
ut_*=(1-.24*cv2.GaussianBlur(sk,(0,0),2.5))[...,None];cv2.imwrite("pil/park.jpg",np.clip(ut_,0,255).astype(np.uint8),[1,84])
# ---------- hoeyder i 3 m rute
xs=np.arange(X0,X1+1,3.);ys=np.arange(Y1,Y0-1,-3.);GX,GY=np.meshgrid(xs,ys);h=map_coordinates(cv2.GaussianBlur(D,(0,0),1.6),[(Y1-GY)*S,(GX-X0)*S],order=1,mode="nearest")
# ---------- vidda: 30 m rute med Borrevannet
d=np.nan_to_num(np.array(Image.open("park/ned/dtm10.tif")).astype("f4"),nan=-3.);d[(d<-5)|(d>400)]=-3
from scipy.ndimage import median_filter,binary_opening
md=median_filter(d,9);pigg=np.abs(d-md)>25;d=np.where(pigg,md,d);land=binary_opening(d>.6,np.ones((4,4)));d=np.where((d>.6)&~land,-3,d);print('pigger fjernet',int(pigg.sum()))
def grov(x,y):
    e,n,_,_=vid.til32(x,y);return map_coordinates(d,[(6590500-n)/10-.5,(e-577500)/10-.5],order=1,mode="nearest")
vx=np.arange(-4600,3101,30.);vy=np.arange(5900,-2501,-30.);VX,VY=np.meshgrid(vx,vy);vh=grov(VX,VY)
import osm
vann={}
for e in json.load(open("park/vann.json"))["elements"]:
    if e["id"] in(10579677,29431943):vann[e["tags"]["name"]]=np.array([osm.utm(g["lat"],g["lon"]) for g in e["geometry"]])
def enkel(l,e):return cv2.approxPolyDP(l.astype("f4").reshape(-1,1,2),e,True)[:,0]
bv=enkel(vann["Borrevannet"],5);ad=enkel(vann["Adalstjern"],1.5);print("Borrevannet",len(bv),bv.min(0),bv.max(0),"Adalstjern",ad.mean(0))
def inni(l):
    m=np.zeros(VX.shape,np.uint8);q=np.c_[(l[:,0]+4600)/30,(5900-l[:,1])/30];cv2.fillPoly(m,[(q*16).astype(int)],1,8,4);return m>0
iv=inni(bv);nivaa=float(np.median(vh[iv]));print("nivaa",nivaa);vh[iv]=nivaa-4
kant=(cv2.dilate(iv.astype(np.uint8),np.ones((3,3)))>0)&~iv;vh[kant]=np.maximum(vh[kant],nivaa+.25)
# markslag: aas og ujevnt = skog, flatt = jorder
gy_,gx_=np.gradient(cv2.GaussianBlur(vh,(0,0),1.));he=np.hypot(gx_,gy_)/30;sk=cv2.GaussianBlur(((he>.055)|(vh>62)).astype("f4"),(0,0),1.2);sk[(vh<nivaa+2.5)&(VY>0)&(VX>-2300)&(VX<700)]*=.3
skog=(sk>.5)&(vh>1.5)&~iv
fr=json.load(open("pil/scene.json"))
k=6;tW,tH=(len(vx)-1)*k,(len(vy)-1)*k;TX,TY=np.meshgrid(np.linspace(vx[0],vx[-1],tW),np.linspace(vy[0],vy[-1],tH));up=lambda a:cv2.resize(a.astype("f4"),(tW,tH),interpolation=1)
c=rng.uniform([-4600,-2500],[3100,5900],(1500,2));from scipy.spatial import cKDTree
a=.45;rx,ry=TX*np.cos(a)+TY*np.sin(a),(-TX*np.sin(a)+TY*np.cos(a))*1.8;cc=np.c_[c[:,0]*np.cos(a)+c[:,1]*np.sin(a),(-c[:,0]*np.sin(a)+c[:,1]*np.cos(a))*1.8]
dd,ii=cKDTree(cc).query(np.c_[rx.ravel(),ry.ravel()],k=2);ii=ii.reshape(tH,tW,2);dd=dd.reshape(tH,tW,2)
pal=np.array([[118,121,141],[128,119,142],[112,120,139],[142,126,143],[134,123,146],[122,118,140],[150,130,142]],"f4");col=pal[rng.integers(0,7,1500)][ii[...,0]];gr=np.clip(1-(dd[...,1]-dd[...,0])/9,0,1)[...,None]*.6;col=col*(1-gr)+np.array([84,121,138])*gr
n1=cv2.GaussianBlur(rng.normal(0,1,(tH,tW)).astype("f4"),(0,0),1.)*16;n2=cv2.GaussianBlur(rng.normal(0,1,(tH,tW)).astype("f4"),(0,0),7)*60
sgm=sk.copy();sg=np.clip((cv2.GaussianBlur(up(skog),(0,0),3)+n2*.012-.42)/.16,0,1)[...,None];col=col*(1-sg)+np.dstack([70+n1*1.3+n2*.5,np.full((tH,tW),121.),np.full((tH,tW),137.)])*sg
siv=np.clip(cv2.GaussianBlur(up(iv),(0,0),4)*2.2,0,1)*(1-up(iv))*1.;siv=siv[...,None]*.7;col=col*(1-siv)+np.array([120,122,146])*siv
col[...,0]+=n1*.4*(1-sg[...,0]);cv2.imwrite("pil/vidde.jpg",cv2.cvtColor(np.clip(col,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR),[1,80])
np.save('pil/vh0.npy',vh)
vh=vh+np.where(skog,9+rng.uniform(-2.5,2.5,vh.shape),0)*((np.abs(VX-100)>1250)|(np.abs(VY)>620))
# ---------- 32467: elvenaere lunder og trekker paa jordene mot vannet er ikke tegnet enkeltvis
fr["park"]=dict(x0=X0,y0=Y1,nx=len(xs),ny=len(ys),d=3,h=b64(h));fr["vidde"]=dict(x0=-4600,y0=5900,nx=len(vx),ny=len(vy),d=30,h=b64(vh));fr["ptre"]=tre
fr["vann"]=dict(z=round(nivaa,2),borre=[[round(float(a)),round(float(b))] for a,b in bv]);
def jevn(l,d=4.):   # samme avrunding som i terrenget, med punkter hver fjerde meter
    q=np.array(vei.glatt(l),float);s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];t=np.linspace(0,s[-1],int(s[-1]/d)+1);return [[round(float(np.interp(v,s,q[:,k])),1) for k in(0,1)] for v in t]
fr["brygge"]=jevn(bryggelinje);fr["molo"]=jevn(mololinje);fr["haug"]=[list(q) for q in HAUG]
ks=[]
while len(ks)<4200:
    a_,b_=rng.uniform(-2600,900),rng.uniform(700,4300);i,j=int((5900-b_)/30),int((a_+4600)/30)
    if sgm[i,j]>.4 and not iv[i,j] and rng.random()<np.exp(-np.hypot(a_+850,b_-1700)/1500)*1.4:ks.append([round(a_),round(b_),round(rng.uniform(11,19)),int(rng.random()<.5)])
fr["vskog"]=ks
fr["pmur"]=[[[619.9,184.6],[628,199],[640,222],[652,250]],[[618,177.8],[606,130],[596,90],[588,64]],[[566,18],[552,-2],[536,-28],[524,-55],[523,-90],[528,-130],[536,-175],[547,-215],[571,-266],[602,-308],[642,-348],[688,-396]]]
fr["skog"]=[q for q in fr["skog"] if not(q[0]>198 and -702<q[1]<332)]
json.dump(fr,open("pil/scene.json","w"),separators=(",",":"));print("scene.json",len(json.dumps(fr))//1024,"KB")
o=cv2.cvtColor(k54,8)
for t,x,y,hh in tre:cv2.circle(o,(int((x-X0)*S),int((Y1-y)*S)),5,(0,200,0) if t=="lov" else (0,60,255) if t=="gran" else (0,255,255),1)
b=(veid>0);o[b]=(o[b]*.5+np.array([0,120,255])*.5).astype(np.uint8);cv2.imwrite("park/s1.jpg",np.hstack([cv2.resize(o,None,fx=.8,fy=.8,interpolation=3),cv2.resize(ut_.clip(0,255).astype(np.uint8),None,fx=.8,fy=.8,interpolation=3)]));t=cv2.imread("pil/vidde.jpg");cv2.imwrite("park/s2.jpg",t)
