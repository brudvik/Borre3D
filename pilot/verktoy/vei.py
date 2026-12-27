# veier, gangstier og tun: midtlinjer (lokale meter) lest av 1964-kartet og kontrollert i fotoene
import sys;sys.path.insert(0,"pil")
import numpy as np,cv2
from ba import bakke
P2=np.load("pil/P2.npy");b2=lambda s:[tuple(bakke(P2,np.array([tuple(map(float,w.split(",")))]))[0,:2]) for w in s.split()]
P1=np.load("pil/P1.npy");b1=lambda s:[tuple(bakke(P1,np.array([tuple(map(float,w.split(",")))]))[0,:2]) for w in s.split()]
# asfaltkantene er lest av i foto 2594 og 2595; der fotoene ikke rekker, foelges dagens vei (OSM), som treffer godt ellers
VEST=[(-502,34),(-490,37),(-460,46),(-427,57),(-407,59),(-392,60),(-372,60),(-345,58),(-307,55)]+b1("620,1735 900,1838 1190,1925 1500,2015 1800,2112 2000,2168 2200,2255 2400,2360 2700,2535 2930,2700 3200,2900 3450,3090 3640,3230 3800,3380")+[(-45.4,-4.2),(-34,-8.9),(-24,-10.5),(-14,-10.3),(-4,-9.2),(4,-7.4),(12,-4.6),(20,-.9),(27.5,3.6),(35,8.8),(42,15)] # maalt i kirke/kryss2.jpg
SV=[(24.2,-8.8),(16.9,-17.6),(10.4,-26.4),(3.6,-35.3),(-3.8,-44)]+b1("3300,4035 2400,4024")+[(-39.5,-86.3),(-55.5,-104.5),(-71.5,-126),(-78.5,-138),(-103.8,-181.7),(-117.3,-203.5),(-128,-219),(-144,-239),(-159,-254),(-177,-272),(-192,-284),(-209,-292.5),(-231,-303.5),(-254.5,-315),(-273,-324.5),(-292,-334),(-303,-344),(-330,-364),(-362,-392),(-376,-404),(-403,-428),(-443,-469),(-470,-494)]
NO=[(30.5,-.6),(37,8),(44,17),(60,30),(68,35),(97,53),(121,68),(147,83),(173,96),(208,109),(229,115),(244,121),(260,128),(283,146),(300,163),(315,184),(328,205),(336,224)]
SO=[(37.5,-30.5),(46,-37.2),(56,-42.9),(69,-47.8),(78,-50.4)]+[(85,-55),(107,-68),(145,-97),(173,-119),(197,-140),(218,-172),(237,-206),(260,-243),(290,-300),(322,-353),(343,-396),(355,-428),(385,-456),(423.5,-494.5),(453,-520.5),(480,-548)] # forbi 200: kartene fra 1954 og 1964, ned til Steinbrygga
SIDE=[(-80,-138),(-62,-146),(-15,-169),(30,-190),(59,-204)]
PARK=[[(-3.2,-52.5),(29.9,-72.2)],[(39,-39.6),(37.1,-68.7)],[(42.9,-72.6),(55.6,-68.4)],[(36.7,-82.2),(37.1,-95.5)],[(28.9,-80.2),(15.3,-87.9)]] # fem rette hellelagte ganger inn mot bautaen
KSTI=[([(66,-9.2),(67.2,-12.6),(71,-15.2),(75.5,-16.4),(84,-15.4),(98,-12.5),(108,-9.6),(114,-6.2),(119,-3.2),(125,-1.6)],1.9),([(66.3,-6.5),(67,-2.6),(70,.9),(75,2.2),(84,3.9),(94,5.2),(101,4.4),(107,3.2),(112,1),(118,-1),(125,-1.6)],1.9),([(113,.6),(113.4,-6.2)],1.5),([(125,-1.6),(134,-.6),(150,1.2),(162,3),(171.6,4.9)],2.1),([(161.6,3),(162.2,-14),(162.9,-32.6)],1.2)]
RING=[(36.3+6.8*np.cos(a),-75.4+6.8*np.sin(a)) for a in np.linspace(0,2*np.pi,33)]
BRO=[(-31,-11.5),(-24.5,-14.4),(-11,-20.4),(-5.4,-25.4),(-3,-30.8),(-4.6,-37.6),(-7.5,-43),(3.6,-35.3),(10.4,-26.4),(16.9,-17.6),(24.2,-8.8),(30.5,-.6),(27.5,3.6),(20,-.9),(12,-4.6),(4,-7.4),(-4,-9.2),(-14,-10.3),(-24,-10.5)] # brolagt: alt mellom de to kjoerebanene; asfalten trekkes fra
TREK=[(21.6,-6.5),(11.3,-10.4),(14.35,-15.4)]
V=[("gannestad",[(-485,-127),(-469,-126),(-445,-128),(-424,-133),(-392,-147.5),(-371,-151),(-349,-157.5),(-317,-169),(-280,-184),(-264,-193),(-236,-216),(-218,-234),(-200,-253),(-188,-267),(-180,-274)],5.2,"g"),
("anker",[(-117,-204),(-139,-190),(-156,-179),(-235,-131)],4.6,"g"),("nedre",[(-330,-14),(-300,-17),(-270,-20),(-240,-24),(-212,-28),(-200,-31)],4.2,"g"),
("gate401",[(-407,59),(-401,4)],3.6,"g"),("gate371",[(-372,60),(-370,23)],3.4,"g"),("gate452",[(-460,46),(-452,-4)],3.6,"g"),("gate332",[(-332,57),(-333,84)],3.2,"g"),
("stasjonsvei",[(194,106),(197,120),(199.5,140),(199.5,160),(197,174)],4.2,"g"),("prest",[(255,126),(270,112),(292,104),(300,112),(303,122)],4,"g"),("solb",[(108,60),(112,72),(105,92),(96,100)],3.2,"g"),
("h_sti",[(-243,-284),(-199,-262)],1.7,"f"),("h_front",[(-251,-268),(-242.5,-284)],2.2,"f"),("ksti",[(30,-14.6),(38.2,-12.4),(44,-10.6),(64.5,-8.3),(67.3,-8.1)],1.9,"f"),("so",SO,4.2,"g"),("jorde",[(107,-68),(103,-78),(100,-89),(87,-128)]+b2("7043,4690 6471,4860 5936,5121")+[(46,-229),(37.5,-239),(28,-254.5),(18,-270),(7,-284),(-2,-293.5),(-6,-300)],3.4,"g"),
("nv",[(-156,35),(-191,-26),(-201,-46),(-217,-84),(-235,-131),(-248,-161),(-264,-193),(-265,-199),(-277,-213),(-291,-228),(-305,-243),(-344,-283),(-360,-300),(-380,-325),(-388,-334),(-398,-352),(-411,-369),(-427,-388)],4.0,"g"),
("murkant",[(41,-27),(37.4,-19.8),(35.8,-12.4),(36.2,-3.4),(39.2,5)],4.4,"g"),("kiosk",[(-137.5,-213),(-126,-212)],8,"g"),("vadla",[(149,104),(158,107),(168,109),(176,100)],7,"g"),("prest2",[(303,122),(308,113),(318,106),(332,104),(341,112)],3.6,"g"),
("parkvei",[(-14.5,-167.5),(-8.5,-159),(-5.5,-149.5),(2,-141),(11,-131),(20.4,-118.7),(29,-107),(37.4,-95.5),(47,-81.5),(56.5,-67.8),(62,-58),(62.8,-50),(63.5,-44.5)],2.4,"g"),("hall_ned",[(-6,-300),(-6.5,-308),(1,-316),(21,-330.5),(44,-346),(69.5,-363),(90,-377),(101,-386.5)],3.4,"g"),("hall_ost",[(101,-386.5),(108,-391),(124,-394),(147,-393.5),(163,-398),(172,-405),(177,-415)],2.6,"g"),
 ("hall_spor",[(101,-386.5),(112,-396),(126,-406),(139,-416)],2.4,"g"),("hall_sv",[(-6,-300),(-11,-308),(-26.5,-326),(-49,-352),(-64,-370),(-77,-383),(-98.5,-403)],3.4,"g"),("hall_rav",[(-98.5,-403),(-107,-402),(-146,-363),(-180,-330),(-197,-313),(-206,-298)],2.8,"g"),
 ("hall_361",[(60,-356),(66,-350),(67,-344)],3,"g"),("hall_357",[(80,-370),(86,-362),(88,-357)],3.6,"g"),("hall_tun",[(-79,-385),(-66,-392),(-54,-402)],4.5,"g"),("hall_tun2",[(-49,-352),(-38,-350),(-31,-357)],3.4,"g"),("glenne",[(-500,-361),(-480,-369),(-437,-386),(-412,-397),(-392,-412)],4.4,"g"),
 # stien rundt kirken og ut til Eydes mausoleum (flyfoto 18.5.1964)
 *[("kirkesti%d"%i,l,w,"f") for i,(l,w) in enumerate(KSTI)],("side",SIDE,4.6,"g"),("garasje",[(-80,-138)]+b2("2330,3180 2230,3000 2170,2950"),3.6,"g"),
("verksted",b2("1230,3460 1170,3250 1080,3110 960,3000"),5.5,"g"),*[("park%d"%i,l,1.3,"f") for i,l in enumerate(PARK)],("ring",RING,1.0,"f"),("lyshus",b2("4080,4010 4300,4005 4500,3985"),3,"g"),
("bunga",b2("5030,4610 5400,4570 5650,4660 6100,4590"),3,"g"),("drivhus",[(-38,166),(-34,152),(-28,141),(-17,137),(17,135),(48,136),(58,128),(66,108)],2.6,"g"),
("jordvei",[(-185.7,205),(-181,163),(-178.6,137),(-174,108.6),(-168.6,80),(-164,57),(-159,40)],3,"g"),
("wivestad",[(-63.5,-6.6),(-53,-11.2),(-47,-12)],5,"g"),
("tun_v",b1("2560,2420 2800,2365 3000,2370"),3,"g"),("tun_b",b1("3330,3000 3480,2900 3600,2880"),6.5,"g"),
("butikk",b1("3990,3510 4090,3410 4170,3380"),5.5,"g"),("sorhus",b2("1690,3480 1700,3600 1690,3700"),4,"g"),
("fortau",b2("1000,3560 1650,3420 2000,3340 2950,3182 3200,3135"),1.9,"f"),
("hoved",NO[::-1]+SV,6.2,"a"),("vest",VEST,5.7,"a")]
PLASS=[(-43.5,-5),(-36.5,5.5),(-27.7,-4.2),(-27.4,-6.7),(-15,-6.4),(-9,-5.7),(0,-3.7),(6.5,-1.4),(15.2,1.7),(24,6.8),(31,11),(41,20),(46.4,14.2),(39.7,4.4),(37.1,-4),(36.7,-12.4),(38.3,-20),(41.9,-26.7),(46.5,-31.9),(51,-35.5),(59,-40.9),(64,-43.3),(56,-44),(45,-41),(30,-36.5),(18,-33.4),(14,-33.2),(11,-34.4),(7.5,-38.5),(2.6,-45),(-9,-46),(-6,-41),(-2.6,-35.5),(-1.7,-31),(-4.2,-25.3),(-10.6,-19.6),(-25,-13.6),(-36,-9.6)]
from omr import *
TORG=[(-236.8,-223.6),(-230,-232.7),(-218.6,-248),(-249,-264),(-256,-254),(-260,-248)]
STAS=[(198,174),(203,175.5),(203,182.6),(216,185),(216,186.8),(232,189.2),(246,191),(246,193),(222,189.6),(200,186.8),(186,184),(188,173)]
def pk(l):return (np.array([[(x-XA)*S,(YB-y)*S] for x,y in l])*16).astype(int)
def glatt(l):
    l=np.array(l,float)
    for _ in range(3):
        q=[l[0]]
        for a,b in zip(l[:-1],l[1:]):q+=[a*.75+b*.25,a*.25+b*.75]
        l=np.array(q+[l[-1]])
    return l
def linje(l,w):
    m=np.zeros((H,W),np.uint8);cv2.polylines(m,[pk(glatt(l))],False,255,max(1,int(round(w*S))),cv2.LINE_AA,4);return m.astype("f4")/255
def flate():
    m=np.zeros((H,W),np.uint8);[cv2.fillPoly(m,[pk(q)],255,cv2.LINE_AA,4) for q in(PLASS,TORG,STAS)];hus_ut(m);return m.astype("f4")/255
def alt(ekstra=0):
    m=flate()
    for _,l,w,_t in V:m=np.maximum(m,linje(l,w+ekstra))
    return hus_ut(m)
def mal(lab):
    """maler veiene inn i bakken (LAB, float)"""
    rng=np.random.default_rng(11);st=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype("f4"),(0,0),.8)*5;fl=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype("f4"),(0,0),14)*90;Lk=lab[...,0].copy();lo=np.clip(Lk-cv2.GaussianBlur(Lk,(0,0),10),-14,14)
    F=dict(a=(126,128,128),g=(158,129,135),f=(160,129,132),s=(150,129,136));V2=[("plass",None,0,"p")]+V
    def legg(m,L,a,b):
        m=m[...,None];lab[:]=lab*(1-m)+np.dstack([np.clip(L,0,255),np.full((H,W),a,"f4"),np.full((H,W),b,"f4")])*m
    for t in("s","g","f"):
        for n,l,w,ty in V:
            if ty!=t:continue
            legg(cv2.GaussianBlur(linje(l,w+(1.3 if ty=='g' else .5)),(0,0),1.6)*.8,92+st+fl*.5,131,138)
            L=F[t][0]+st+fl*.6+lo*.4
            if t=="g":L=L-7*cv2.GaussianBlur(linje(l,.7),(0,0),2)+7*cv2.GaussianBlur(np.maximum(linje(l,w*.62)-linje(l,w*.3),0),(0,0),1.5)
            legg(linje(l,w),L,*F[t][1:])
    legg(cv2.GaussianBlur(cv2.dilate(flate(),np.ones((7,7))),(0,0),1.6)*.8,92+st+fl*.5,131,138)
    legg(cv2.GaussianBlur(flate(),(0,0),.7),150+st+fl+lo*.8,129,134)
    for n,l,w,ty in V:                       # grus i kanten foerst, asfalten over
        if ty=="a":legg(cv2.GaussianBlur(linje(l,w+2.4),(0,0),1.4)*.8,92+st+fl*.5,131,138);legg(linje(l,w+1.3),146+st*1.4+fl*.5,130,135)
    a=np.zeros((H,W),"f4");sp=a.copy()
    for n,l,w,ty in V:
        if ty=="a":a=np.maximum(a,linje(l,w));sp=np.maximum(sp,np.maximum(linje(l,w*.66)-linje(l,w*.26),0))
    legg(a,F["a"][0]+st*.8+fl*.4-6*cv2.GaussianBlur(sp,(0,0),2),128,128)
    return lab

def hus_ut(m,ekstra=.35):
    "ingen vei under husene"
    import json,os
    for f in("pil/hus_alle.json",):
        for r in json.load(open(f,encoding="utf8")):
            x,y,t,L,B=r["q"][:5];c,q=np.cos(t),np.sin(t);L=L/2+ekstra;B=B/2+ekstra
            cv2.fillPoly(m,[pk([(x+c*a*L-q*b*B,y+q*a*L+c*b*B) for a,b in((1,1),(1,-1),(-1,-1),(-1,1))])],0,cv2.LINE_AA,4)
    return m
def sdf(m,sk=S):
    k=(m>.5).astype(np.uint8);d=(cv2.distanceTransform(k,2,5)-cv2.distanceTransform(1-k,2,5))/sk;return np.clip(.5+d/3,0,1)
def lag(V,flater,linje,bro=None,trek=None,hus=True,H=H,W=W,sk=S):
    "R grus, G asfalt (avstand til kanten), B hjulspor 1 / midtstripe 0 / ellers .3; i krysset er B brosteinen"
    a=np.zeros((H,W),"f4");g=flater.copy();sp=a.copy();mi=a.copy()
    for n,l,w,t in V:
        m=linje(l,w)
        if t=="a":a=np.maximum(a,m);g=np.maximum(g,linje(l,w+1.3))
        else:g=np.maximum(g,m)
        if t=="g" and w<6:sp=np.maximum(sp,np.maximum(linje(l,w*.66)-linje(l,w*.26),0));mi=np.maximum(mi,linje(l,w*.2))
        if t=="a":sp=np.maximum(sp,np.maximum(linje(l,w*.7)-linje(l,w*.25),0));mi*=(1-linje(l,w+1))
    if hus:g=hus_ut(g);a=hus_ut(a)
    b=np.clip(.3+.7*cv2.GaussianBlur(sp,(0,0),1)-.3*cv2.GaussianBlur(mi,(0,0),1)*(1-sp),0,1)
    if bro is not None:
        q=np.zeros((H,W),np.uint8);cv2.fillPoly(q,[pk(bro)],255,cv2.LINE_AA,4);q=sdf(q/255.*(a<.5));X0,X1,Y0,Y1=[int(v) for v in((-36-XA)*S,(25-XA)*S,(YB+3)*S,(YB+42)*S)];b[Y0:Y1,X0:X1]=q[Y0:Y1,X0:X1]
    return np.dstack([b,sdf(a,sk),sdf(g,sk)])
def maske():
    return cv2.resize((lag(V,flate(),linje,BRO)*255).astype("f4"),(W//2,H//2),interpolation=cv2.INTER_AREA).astype(np.uint8)
J444=[1,93,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444]
if __name__=="__main__":
    cv2.imwrite("pil/veimaske.jpg",maske(),J444)
    from scipy.ndimage import distance_transform_edt as dt
    import ast,re
    MUR=ast.literal_eval(re.search(r"MUR=(\[.*?\])\n",open("pil/scene.py",encoding="utf8").read())[1])
    for navn,l in(("kirkemur",MUR),("nordmur",[(61.5,37.3),(96,58.2)])):
        for n,vl,w,t in V:
            if t=="a" or n in("so",):
                vl=glatt(vl);d=[(min(np.hypot(vl[:,0]-x,vl[:,1]-y))-w/2,x,y) for a,b in zip(l[:-1],l[1:]) for x,y in[(a[0]+(b[0]-a[0])*k/8,a[1]+(b[1]-a[1])*k/8) for k in range(9)]];print(navn,n,"minste avstand til veikant %.1f m ved (%.0f,%.0f)"%min(d))
