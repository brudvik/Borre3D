import sys;sys.path.insert(0,"pil")
import json
import base64
from omr import YA
from rekt import *
from ba import bakke
P1,P2=np.load("pil/P1.npy"),np.load("pil/P2.npy")
def g1(q):return [round(float(v),1) for v in bakke(P1,np.array([q[:2]],float)*7835/1500)[0,:2]]
def g2(q):return [round(float(v),1) for v in bakke(P2,np.array([q[:2]],float)*7626/1500)[0,:2]]
T=[]
def tr(f,typ,s):
    for w in s.split():
        x,y,h=map(float,w.split(","));p=f((x,y));T.append([typ,*p,h])
tr(g1,"lys","690,745,9 1080,852,16 1120,905,13 1145,930,6 1235,965,6 680,662,6 360,800,5 385,800,5 1310,685,14 1255,690,10")
tr(g1,"lov","1180,812,15 1240,815,9 1320,950,9 735,487,13 748,420,10 250,338,10 300,300,8 595,330,6 860,625,8 925,640,7 770,640,5 735,630,5 440,615,8 200,860,5 1355,720,9 1200,810,12")
tr(g1,"gran","805,637,12 728,690,5 150,287,11 750,400,11")
tr(g1,"bjork","226,946,14 262,944,15 300,940,14 340,945,14 384,948,14 415,945,12 470,950,15 482,900,14 530,722,12 274,541,15 435,760,13 462,760,12 490,770,11")
tr(g1,"bar","547,450,21 505,300,5 1365,740,9 110,545,9 140,522,10 170,548,9 160,503,9 125,500,8 200,520,8 100,560,8 190,500,9")
tr(g1,"blod","265,357,11")
tr(g1,"blomst","345,750,8 502,747,5 435,662,5 240,640,5 325,612,5 368,640,5 185,878,5 200,832,5 268,802,5 155,940,4 405,410,6 408,372,6 390,328,6 635,535,6 815,580,6 800,525,5 710,520,4 1270,540,6 1180,503,5 1085,545,5 1040,540,5 1095,590,5 1140,605,5 1000,555,5 920,535,4 1225,590,5 1315,550,5 1338,545,5 1060,528,5 960,600,4 1000,620,5")
tr(g2,"bjork","715,915,12 750,965,14 800,995,12")
tr(g2,"blomst","748,690,6 622,655,5 410,645,5 292,668,5 992,668,5 1020,712,5 880,730,5 930,730,5 840,745,4 480,608,4 790,495,5 595,525,5 130,700,5 1190,830,3 1260,850,3")
tr(g2,"bar","170,450,11 210,445,12 260,450,12 310,445,12 350,435,11 390,425,11 440,415,10 500,425,11 540,430,12 575,430,11 610,435,10 555,600,7 590,600,6 280,460,11 230,460,11")
tr(g2,"gran","470,430,9 730,425,9 435,405,8")
n0=len(T)
for a,b,h,k in(((600,330),(850,270),6,26),((850,270),(1045,240),8,18),((1140,215),(1250,175),6,8),((630,140),(760,125),6,8)):
    for i in range(k):
        q=i/(k-1);x,y=g1((a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q));T.append(["lov",x,y,h*(.7+.5*((i*37)%10)/10)])
tr(g1,"lov","1300,165,10 1395,162,8 1210,455,4 1240,440,4 1280,425,4 1310,415,4 1350,405,4 1390,395,4 1270,465,4 1320,455,4 1380,440,4")
def L(f,s):return [f(tuple(map(float,w.split(",")))) for w in s.split()]
hekk=[[L(g1,"1175,622 1290,585 1410,545"),1.7,1.3],[L(g1,"1160,487 1280,508 1405,528"),2.6,2.2],[L(g1,"965,545 1070,505 1158,480"),1.9,1.4],[L(g1,"512,766 590,765 673,762"),1.2,1.1],[L(g1,"693,762 790,755 801,740 770,710 742,680"),1.2,1.1],[L(g1,"140,763 270,765 408,765"),1.4,1.3],[L(g1,"318,690 306,640"),1.3,.9],[L(g1,"370,404 450,428"),.9,.8],[L(g1,"465,475 520,500"),.8,.7]]
hekk[8][0]=[[x-1,y-3.2] for x,y in hekk[8][0]]  # sto i veikanten
gjerde=[[L(g1,"868,704 920,718 972,731"),"gul",1.1],[L(g1,"972,731 1050,744"),"hvit",1.1],[[[-40.5,-93.5],[-26,-78]],"mur",.7],[[[-57.5,-113.5],[-42,-95]],"mur",.7],[[[-89,-140],[-80,-125.5]],"mur",.7],[L(g1,"600,570 618,585 652,620"),"hvit",1.2],[L(g1,"770,646 822,640"),"hvit",1.0],[L(g1,"990,622 1062,597"),"hvit",1.1],[L(g1,"440,555 485,553"),"hvit",1.0],[L(g1,"395,398 435,392"),"hvit",1.0]]
# landhandelens hage mot krysset: hekk med hvitt bordgjerde foran (utsnitt av 2594: 730..1070 x 610 i 1500-basen)
F=lambda u,v:(730+u*340/1500,610+v*340/1500)
hekk.append([[g1(F(318,318)),g1(F(450,368)),g1(F(585,402))],.8,.8]);gjerde.append([[g1(F(305,325)),g1(F(450,376)),g1(F(583,410))],"rekke",.95])
MUR=[(73.8,-43.7),(70.6,-43.2),(67.3,-42.4),(63.9,-41.7),(59.7,-39.6),(55.5,-36.9),(51.7,-34.2),(47.6,-30.7),(43.2,-25.7),(39.8,-19.5),(38.2,-12.4),(38.6,-4),(41.2,3.5),(48,12.8),(53.5,18.6),(61,23.8),(70,27),(95,31),(126,37),(150,39.5),(172.5,36.5),(173,5),(174.5,-18),(177.5,-55),(150,-52.5),(110,-47.6),(83,-44.8),(78,-44.2),(73.8,-43.7)]
mur=[[list(q) for q in MUR],[[61.5,37.3],[96,58.2]],[[177.5,-55],[198,-58.5],[226,-61.5]]]
stolpe=[[*g1(q),h,t] for *q,h,t in((706,662,8,"s"),(653,622,8,"s"),(530,556,8,"s"),(420,436,7,"s"),(433,328,9,"s"),(842,405,9,"s"),(620,352,9,"s"),(841,615,8,"s"),(960,645,9,"s"),(733,728,8,"s"),(222,750,8,"s"),(1040,670,11,"f"),(445,946,12,"f"),(202,352,10,"f"),(463,490,10,"f"),(552,640,11,"f"),(932,580,9,"f"),(602,300,17,"m"),(1072,348,16,"m"))]
bil=[[*g1((506,476)),"van","#5f98ac",-22],[*g1((657,551)),"bil","#27435f",10],[*g1((666,563)),"bil","#a9cdd8",12]]
BB=lambda s:[[round(float(v),1) for v in bakke(P2,np.array([tuple(map(float,w.split(",")))]))[0,:2]] for w in s.split()]
stolpe+=[[*q,8,"s"] for q in BB("985,3690 1730,3565 3470,3640 3990,3920 4645,4515 4775,4440")]+[[*q,10,"f"] for q in BB("6135,4790 1735,1715")]
stolpe+=[[70.4,-358,8,'s'],[107,-388,8,'s'],[2,-263.4,8,'s'],[41.2,-290.7,8,'s'],[149.7,-416.5,8,'s'],[31.5,-321,13,'m']]   # 128834
hekk+=[[[[42,-339],[57,-349.4]],1.3,1.2]]
bil+=[[*BB("2425,2890")[0],"bil","#2b3a44",80]]
v=json.load(open("pil/veg.json"));T=json.load(open("pil/tre0.json"));T+=[t for t in v if t[3]>5.4 or t[0] in("bjork","gran","bar","lys")];busk=[t for t in v if not(t[3]>5.4 or t[0] in("bjork","gran","bar","lys"))]
hekk.append([BB("5010,4530 5390,4440"),1.1,.9]);hekk.append([BB("4400,4930 4680,4870 4600,4690"),1.1,1.0])
v64=json.load(open('pil/veg64.json'));T+=v64['tre'];busk+=v64['busk']
PS=[(24,-16),(38.2,-12.4),(44,-10.6),(64.5,-8.3)]
def naer(x,y,l=PS):
    m=9e9
    for (a,b),(c,d) in zip(l[:-1],l[1:]):
        u=min(1,max(0,((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2)));m=min(m,np.hypot(x-a-u*(c-a),y-b-u*(d-b)))
    return m
T=[t for t in T if naer(t[1],t[2])>1.9];busk=[t for t in busk if naer(t[1],t[2])>1.2+t[3]*.45]
SPES=json.load(open('pil/spes.json'))
def i_hus(x,y,m):
    for r in SPES:
        a,b,t,L,B=r["q"][:5];c,q=np.cos(t),np.sin(t);dx,dy=x-a,y-b
        if abs(dx*c+dy*q)<L/2+m and abs(-dx*q+dy*c)<B/2+m:return True
    return False
inni=lambda q:cv2.pointPolygonTest(np.array(MUR,'f4'),(float(q[0]),float(q[1])),False)>0
flyttet=[]
for t in T:                                   # traer som sto i veibanen utenfor muren hoerer til paa kirkegaarden
    if naer(t[1],t[2],MUR)<9 and not inni((t[1],t[2])) and t[1]<62 and t[2]<22 and t[2]>-46:
        o=(t[1],t[2]);n=naer(*o,MUR);d=np.array([80-t[1],-8-t[2]]);d/=np.linalg.norm(d);t[1],t[2]=[round(float(v),1) for v in np.array(o)+d*(n+2.2)];flyttet.append((o,(t[1],t[2])))
print("flyttet innenfor muren",flyttet)
T=[t for t in T if naer(t[1],t[2],MUR)>.9 and not i_hus(t[1],t[2],1.2)];busk=[t for t in busk if naer(t[1],t[2],MUR)>.5+t[3]*.35 and not i_hus(t[1],t[2],.4+t[3]*.4)]
T+=[["lov",101.5,67.2,16],["lov",107.6,70,16.5]]   # lindene foran doera paa Vassbaann
T=[t for t in T if np.hypot(t[1]-163.4,t[2]+37.2)>7.5];busk=[t for t in busk if np.hypot(t[1]-163.4,t[2]+37.2)>5.5]   # rundt Eydes mausoleum
T+=[['gran',-1.2,-298.5,10],['lov',10,-300.5,9],['lov',14.5,-334,9],['lov',61.3,-306.6,7.5],['lov',79,-323.4,8],['lov',136,-367.2,11],['bjork',149,-377,12],['lov',158.5,-380.5,11],['bjork',-44,-342,11]]   # 128834
# buskene paa bautahaugen, maalt i 2594
busk+=[['busk',a,q,round(r*1.05,1)] for a,q,r in((32.5,-79,.9),(30.9,-76.9,1),(33.4,-77.9,1.3),(35.6,-79,1.1),(37,-80.1,.8),(35.7,-80.4,.7),(38.1,-78.5,1.1),(34.5,-71.2,1.6),(38.4,-75.8,1.2),(40.5,-76.1,1.7),(40.4,-74.2,1.8),(37.3,-71,1.4),(40.2,-71.8,1.4))]
bane=[[-991,76],[-800,45],[-635,43],[-500,68],[-360,105],[-198,136],[-36,160],[60,169],[100,174.3],[137,179],[183,186.2],[214,190.6],[245,195],[276,201.3],[300,208],[345,223],[450,262]]
glass=[[g1((1150,585)),g1((1240,548)),5],[g1((1192,602)),g1((1280,563)),6]]
Q=lambda u,v:((5400+u/.75)/7835*1500,(2500+v/.75)/7835*1500)
glass=[[g1(Q(480,392)),g1(Q(800,318)),4.5],[g1(Q(660,468)),g1(Q(962,350)),6]]
kjel=[g1(Q(790,325)),g1(Q(1005,340))];pipe=g1(Q(812,325))
# terreng
xs=np.arange(-480,351,2.);ys=np.arange(220,YA-1,-2.);X,Y=np.meshgrid(xs,ys);nær=z(X.ravel(),Y.ravel())
import vid
xs2=np.arange(-1140,1341,20.);ys2=np.arange(560,-581,-20.);X,Y=np.meshgrid(xs2,ys2);fj=vid.hent(X,Y).ravel()
b=lambda a:base64.b64encode((np.clip(a,-300,300)*100).astype("<i2").tobytes()).decode()
# ytre bakke fra oversiktsbildet 1964
o=cv2.imread("D:/Development/Sources/Borre3D/research/02d_fritt_mot_kreditering_norgeibilder/skjermbilde_1964-05-18_oversikt.jpg",0)
m=np.zeros_like(o);m[:64,:366]=1;m[:160,:48]=1;m[:64,1304:]=1;m[263:464,1522:]=1;m[680:,:118]=1;m[708:]=1;m[52:110,638:928]=1;m[353:394,768:808]=1
o=cv2.inpaint(o,m,4,cv2.INPAINT_TELEA);mpp=1.619133;cx,cy=784+(-100)/mpp,363-(10)/mpp   # lokalt origo i bildet
cx=(242100-242200)/mpp+784;cy=363-(6591430-6591420)/mpp
M=np.array([[mpp,0,1140-cx*mpp],[0,mpp,560-cy*mpp]],"f4");a=cv2.warpAffine(o,M,(2480,1140),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).astype("f4")
l=np.clip((a-88)*1.05+104,40,200);lab=np.dstack([l*1.08,np.full_like(l,121),np.full_like(l,140)]);jo=cv2.GaussianBlur((a>112).astype("f4"),(0,0),10)[...,None];lab[...,1:]=lab[...,1:]*(1-jo*.5)+np.array([127,138])*jo*.5
f=rekt(foto("2594"),P1,-880,-580,880,560,1);f=cv2.copyMakeBorder(f,0,0,260,460,cv2.BORDER_CONSTANT);gx,gy=np.meshgrid(np.arange(2480)-1140,560-np.arange(1140));u,w=proj(P1,np.c_[gx.ravel(),gy.ravel(),z(gx.ravel(),gy.ravel())])
k=7835/1500;ma=((u[:,0]>110*k)&(u[:,0]<1400*k)&(u[:,1]>40*k)&(w>0)).reshape(gx.shape)&(gy>.147*gx+185);ma=cv2.GaussianBlur(ma.astype("f4"),(0,0),6)[...,None]
ut=cv2.cvtColor(np.clip(lab,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)*(1-ma)+np.clip(f*1.1+2,0,255)*ma
cv2.imwrite("pil/ytre.jpg",ut,[1,82])
# skog ute: moerke partier i 1964-kartet
rng=np.random.default_rng(7);mo=cv2.blur((a<82).astype("f4"),(15,15));skog=[]
while len(skog)<2000:
    x,y=rng.uniform(-1130,1100),rng.uniform(-570,550)
    if -476<x<346 and YA+4<y<216 or (x>330 and y<325): continue
    if mo[int(560-y),int(x+1140)-1]>.33 and vid.hent(x,y)>1.2: skog.append([round(x),round(y),round(rng.uniform(9,17))])
# --- ingenting skal staa i veien: alt som ligger i veibanen flyttes ut til naermeste kant
import vei
from omr import XA,XB,YA,YB,S as SK
_m=np.maximum(vei.alt(),0);_k=(_m>.5).astype(np.uint8);_d=(cv2.distanceTransform(_k,2,5)-cv2.distanceTransform(1-_k,2,5))/SK;_d=cv2.GaussianBlur(_d,(0,0),2);_gy,_gx=np.gradient(_d)
def dyp(x,y):
    i,j=int((YB-y)*SK),int((x-XA)*SK);return float(_d[i,j]) if 0<=i<_d.shape[0] and 0<=j<_d.shape[1] else -9.
def ut(x,y,m):
    "flytt punktet ut til m meter utenfor veikanten"
    for _ in range(60):
        if dyp(x,y)<-m:break
        i,j=int((YB-y)*SK),int((x-XA)*SK);g=np.array([_gx[i,j],-_gy[i,j]]);n=np.linalg.norm(g);g=g/n if n>1e-4 else np.array([.7,.7]);x-=g[0]*.3;y-=g[1]*.3
    return round(float(x),1),round(float(y),1)
fl=[]
for l,mar in((T,lambda t:.9),(busk,lambda t:.3+.42*t[3])):
    for t in l:
        if dyp(t[1],t[2])>-mar(t):o=(t[0],t[1],t[2]);t[1],t[2]=ut(t[1],t[2],mar(t));fl.append((o,(t[1],t[2])))
for q in stolpe:
    if dyp(q[0],q[1])>-.4:o=("stolpe",*q[:2]);q[0],q[1]=ut(q[0],q[1],.5);fl.append((o,tuple(q[:2])))
def lang(l):return [(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u) for a,b in zip(l[:-1],l[1:]) for u in np.linspace(0,1,max(2,int(np.hypot(b[0]-a[0],b[1]-a[1])/.7)))]
for navn,liste in(("hekk",hekk),("gjerde",gjerde)):
    for q in liste:
        mg=q[2]/2+.25 if navn=="hekk" else .3
        for _ in range(8):
            p=max(lang(q[0]),key=lambda p:dyp(*p))
            if dyp(*p)<-mg:break
            n=ut(*p,mg+.1);v=(n[0]-p[0],n[1]-p[1]);q[0]=[[round(a+v[0],2),round(b_+v[1],2)] for a,b_ in q[0]];fl.append((navn,p,v))
print("RYDDET UT AV VEIEN:",len(fl));[print("  ",*f) for f in fl[:60]]
im=foto("2594");x0,x1=int((754-655)*k),int((754+655)*k);y0,y1=int((508-485)*k),int((508+485)*k)
c=cv2.resize(im[y0:y1,x0:x1],(2000,int(2000*(y1-y0)/(x1-x0))),interpolation=3);cv2.imwrite("pil/foto.jpg",np.clip((c/255.)**.88*262-2,0,255).astype(np.uint8),[1,84])
json.dump(dict(spes=json.load(open('pil/spes.json')),naer=dict(x0=-480,y0=220,nx=len(xs),ny=len(ys),d=2,h=b(nær)),fjern=dict(x0=-1140,y0=560,nx=len(xs2),ny=len(ys2),d=20,h=b(fj)),trær=[[t,x,y,round(h,1)] for t,x,y,h in T],hekk=hekk,gjerde=gjerde,mur=mur,stolpe=stolpe,bil=bil,bane=bane,glass=glass,kjel=kjel,pipe=pipe,skog=skog,busk=busk,kam=dict(p=[float(v) for v in P1[:3]],yaw=float(P1[3]),pitch=float(P1[4]),roll=float(P1[5]),f=float(P1[6]),w=(x1-x0),h=(y1-y0))),open("pil/scene.json","w"),separators=(",",":"))
print("trær",len(T),"glass",glass,"kjel",kjel,pipe,"bil",bil);print(gjerde[5:],hekk[0])
