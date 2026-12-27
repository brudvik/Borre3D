import sys;sys.path.insert(0,"pil")
import json,re
from rekt import *
from hus import hjorner,OV,UT
PP={1:np.load("pil/P1.npy"),2:np.load("pil/P2.npy")};FO={1:foto("2594"),2:foto("2595")}
R={r["navn"]:r for r in json.load(open("pil/hus.json"))}
VF=dict(hvit=(208,220,222),gul=(170,212,222),rod=(58,60,132),gulbrun=(62,120,165),brun=(38,48,66),ubeh=(120,128,134),morkrod=(45,38,72),rodhvit=(200,212,216))
TF=dict(rodbrun=(82,88,122),rod=(98,108,168),graa=(112,112,114),graabrun=(92,98,112),lysgraa=(160,168,172),morkgraa=(78,72,78),gronn=(120,140,122))
D=32 # piksler per meter
def flate(p,im,O,U,Vv,w,h):
    "O nede til venstre, U bortover, Vv oppover"
    nx,ny=max(8,int(w*D)),max(8,int(h*D));a,b=np.meshgrid((np.arange(nx)+.5)/nx*w,(1-(np.arange(ny)+.5)/ny)*h)
    X=O+a[...,None]*U+b[...,None]*Vv;q=proj(p,X.reshape(-1,3))[0].reshape(ny,nx,2).astype("f4")
    g=cv2.GaussianBlur(im[max(0,int(q[...,1].min())-9):int(q[...,1].max())+9,max(0,int(q[...,0].min())-9):int(q[...,0].max())+9],(0,0),.6)
    ox,oy=max(0,int(q[...,0].min())-9),max(0,int(q[...,1].min())-9)
    if g.size==0:return np.zeros((ny,nx,3),np.uint8)
    return cv2.remap(g,q[...,0]-ox,q[...,1]-oy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def rens(t,farge,tak,vegg):
    "vegetasjon foran flaten byttes med flatens egen farge"
    f=np.array(farge,"f4");l=t.astype("f4");lab=cv2.cvtColor(t,cv2.COLOR_BGR2LAB).astype("f4")
    gr=(lab[...,1]<122)&(lab[...,2]>127)|((l[...,1]>l[...,2]+4)&(l[...,1]>l[...,0]+6))
    if vegg=="hvit" and not tak: gr|=(lab[...,0]<165)&(lab[...,1]<128)&(lab[...,2]>131)
    gr|=(l.max(2)<34)
    gr=cv2.morphologyEx(gr.astype(np.uint8),cv2.MORPH_OPEN,np.ones((4,4),np.uint8));gr=cv2.dilate(gr,np.ones((7,7),np.uint8))
    a=gr.mean();ok=gr==0
    med=np.median(l[ok],0) if ok.sum()>400 else f
    if not tak and vegg in("hvit","gul","rodhvit"):
        ly=ok&(lab[...,0]>175);med=np.median(l[ly],0) if ly.sum()>300 else f
    med=med*.75+f*.25;n=np.random.default_rng(1).normal(0,3.5,t.shape[:2])[...,None]
    s=cv2.GaussianBlur(gr.astype("f4"),(0,0),2.2)[...,None];return np.clip(l*(1-s)+(med+n)*s,0,255),a,med
def vinduer(t,med,h,hvit,gavl,ett=None,n=None):
    ny,nx=t.shape[:2];w=nx/D;ett=ett or [1.0]+([3.6] if h>5.6 else [])
    n=n or max(1,int(w/2.8))
    for e in ett:
        for i in range(n):
            x=(i+.5)*w/n
            if gavl and e>3 and n>2 and i in(0,n-1): continue
            x0,x1=int((x-.5)*D),int((x+.5)*D);y0,y1=ny-int((e+1.25)*D),ny-int(e*D)
            if y0<4: continue
            cv2.rectangle(t,(x0-3,y0-3),(x1+3,y1+3),(232,238,238),-1);cv2.rectangle(t,(x0,y0),(x1,y1),(58,50,46),-1);cv2.line(t,((x0+x1)//2,y0),((x0+x1)//2,y1),(228,234,234),2);cv2.line(t,(x0,y0+(y1-y0)//3),(x1,y0+(y1-y0)//3),(228,234,234),2)
    return t
def panel(t):
    k=np.ones((t.shape[0],1),"f4");k[::4]=.93;return t*k[...,None]
flis={};info=[]
TVING={'v_langhvit_l','v_langhvit_g','v_rodtopp_l','sveitser_l','vei1_l','uthus1_l','brunt_l','brunt_g','hvit_nv2_g','hvit_nv2_l','laave_ost_l','sor2_l','sor3_l','sor4_l','blodbok_l','hvitgaard_l','hvitgaard_b_l','rodtak_l','bod2_l','bod2_g'}
# arker (takoppløft): hus, utsnitt, venstre gesims, topp, høyre gesims
AR=[("stor1","t2",(505,418),(560,397),(625,443)),("stor2","t2",(915,524),(962,508),(1012,550)),("sveitser","t5",(168,712),(228,655),(290,700)),("sveitser","t5",(95,718),(122,665),(155,715)),("dragevilla","t6",(522,296),(580,225),(648,290)),("dragevilla","t6",(443,303),(468,248),(507,298)),("vei2","s1",(1285,320),(1332,265),(1388,305))]
def straal(p,uv):
    C=p[:3];yaw,pit,rol,f=p[3:7];fw=np.array([np.sin(yaw)*np.cos(pit),np.cos(yaw)*np.cos(pit),np.sin(pit)]);r=np.array([np.cos(yaw),-np.sin(yaw),0]);u=np.cross(r,fw)
    r2=r*np.cos(rol)+u*np.sin(rol);u2=-r*np.sin(rol)+u*np.cos(rol);return fw+(uv[0]-p[7])/f*r2-(uv[1]-p[8])/f*u2
for n,r in R.items():
    p,im=PP[r["foto"]],FO[r["foto"]];x,y,t,L,B,zb,he,hr=r["q"];u=np.array([np.cos(t),np.sin(t),0]);v=np.array([-u[1],u[0],0]);k=np.array([0,0,1.]);c=np.array([x,y,zb]);C=p[:3];c2=(C-c)*[1,1,0];c2/=np.linalg.norm(c2)
    sl=(hr-he)/(B/2);ut=dict(r);ut["f"]={}
    # langvegg
    b=1 if v@c2>0 else -1;dt=abs(v@c2);O=c+v*b*B/2-(u if b<0 else -u)*L/2;U=u if b<0 else -u
    vf,tf=VF[r["vegg"]],TF[r["tak"]];hv=r["vegg"]
    def vegg(O,U,w,h,dt,gavl):
        t0=flate(p,im,O,U,k,w,h);t1,a,med=rens(t0,vf,False,hv)
        if a>.42 or dt<.3 or (n+('_g' if gavl else '_l')) in TVING: t1=panel(np.full(t0.shape,vf,"f4")*.5+med*.5+np.random.default_rng(2).normal(0,3,t0.shape[:2])[...,None]);t1=vinduer(np.clip(t1,0,255).astype(np.uint8).copy(),med,h,hv,gavl) if hv not in("rod",) else t1;ut.setdefault("gjettet",[]).append("gavl" if gavl else "langside")
        return np.clip(t1,0,255).astype(np.uint8)
    flis[n+"_l"]=vegg(O,U,L,he,dt,False);ut["b"]=b
    a=1 if u@c2>0 else -1;Og=c+u*a*L/2-(v if a>0 else -v)*B/2;Ug=v if a>0 else -v
    flis[n+"_g"]=vegg(Og,Ug,B,hr if r["typ"]=="g" else he,abs(u@c2),True);ut["a"]=a
    # tak (synlig langside)
    w=np.hypot(B/2+OV,(B/2+OV)*sl);Vt=(-v*b*(B/2+OV)+k*(B/2+OV)*sl)/w;Ot=c+v*b*(B/2+OV)-U*(L/2+OV)+k*(he-OV*sl)
    t0=flate(p,im,Ot,U,Vt,L+2*OV,w);t1,ar,med=rens(t0,tf,True,hv)
    if ar>.5: t1=np.full(t0.shape,tf,"f4")+np.random.default_rng(5).normal(0,7,t0.shape[:2])[...,None]
    flis[n+"_t"]=np.clip(t1,0,255).astype(np.uint8);ut["takmed"]=[int(q) for q in med[::-1]];ut["ark"]=[]
    for j,(hn,uts,l_,t_,r_) in enumerate(AR):
        if hn!=n: continue
        _,x0,y0,s=UT[uts];P=[]
        for q in(l_,t_,r_):
            d=straal(p,(x0+q[0]/s,y0+q[1]/s));nrm=v*b;pl=c+nrm*(B/2+.35);T=((pl-C)@nrm)/(d@nrm);X=C+d*T;P.append(((X-c)@U,X[2]-zb))
        s0,s1=P[0][0]+.3,P[2][0]-.3;ge=(P[0][1]+P[2][1])/2;tp=max(P[1][1]-.15,ge+.7)
        # takoppløftets forside: tekstur fra bildet
        Oa=c+v*b*(B/2+.04)+U*s0+k*he*.0;tt=flate(p,im,Oa,U,k,s1-s0,tp);flis[f"{n}_a{j}"]=np.clip(rens(tt,vf,False,hv)[0],0,255).astype(np.uint8)
        tk=flis[n+"_t"];ca,cb=[int(np.clip((q+L/2+OV)*D,0,tk.shape[1])) for q in(s0-1.2,s1+1.6)];tk[:,ca:cb]=np.clip(med+np.random.default_rng(j).normal(0,8,(tk.shape[0],cb-ca))[...,None],0,255)
        ut["ark"].append(dict(s0=round(float(s0),2),s1=round(float(s1),2),ge=round(float(ge),2),tp=round(float(min(tp,hr)),2),flis=f"{n}_a{j}"))
    info.append(ut)
# hus uten foto: tegnede fasader; hus i ytterkanten flyttes paa plass etter at teksturen er klippet
import nyhus
info=[nyhus.flytt(i) for i in info if i["navn"] not in nyhus.UTE]
for n in nyhus.UTE:
    for k in("_l","_g","_t"):flis.pop(n+k,None)
for j,r in enumerate(nyhus.nye()):
    n=r["navn"];x,y,t,L,B,zb,he,hr=r["q"];vf,tf=np.array(VF[r["vegg"]],"f4"),np.array(TF[r["tak"]],"f4");g=np.random.default_rng(40+j)
    vf=vf*g.uniform(.95,1.02)
    def flt(w,h,gavl):
        ny,nx=max(8,int(h*D)),max(8,int(w*D));a=panel(vf+g.normal(0,3,(ny,nx))[...,None]);a=np.clip(a,0,255).astype(np.uint8).copy()
        if n=="n_pleiehjem":a=vinduer(a,vf,h,"hvit",False,[2.3,5.6]+([9.2] if gavl else []),4 if gavl else 10);[(cv2.rectangle(a,(int((i+.5)/10*nx)-14,ny-44),(int((i+.5)/10*nx)+14,ny-22),(232,238,238),-1),cv2.rectangle(a,(int((i+.5)/10*nx)-11,ny-41),(int((i+.5)/10*nx)+11,ny-25),(58,50,46),-1)) for i in range(10) if not gavl]
        elif r["vegg"]!="rod":a=vinduer(a,vf,h if not gavl else h-.6,r["vegg"],gavl)
        else:
            b=int(min(1.4,w*.3)*D);m=nx//2;cv2.rectangle(a,(m-b,ny-int(2.1*D)),(m+b,ny),(38,34,70),-1);cv2.rectangle(a,(m-b,ny-int(2.1*D)),(m+b,ny),(200,208,210),3);cv2.line(a,(m,ny-int(2.1*D)),(m,ny),(200,208,210),2)
        return a
    flis[n+"_l"]=flt(L,he,False);flis[n+"_g"]=flt(B,hr if r["typ"]=="g" else he,r["typ"]=="g")
    sl=(hr-he)/(B/2);w=np.hypot(B/2+OV,(B/2+OV)*sl);tt=tf+cv2.GaussianBlur(g.normal(0,1,(int(w*D),int((L+2*OV)*D))).astype("f4"),(0,0),7)[...,None]*60+g.normal(0,5,(int(w*D),int((L+2*OV)*D)))[...,None]
    flis[n+"_t"]=np.clip(tt,0,255).astype(np.uint8);info.append(dict(r,a=1,b=1,f={},ark=[],takmed=[int(v) for v in tf[::-1]]))
# vinduer som lyser: moerke, vindusstore felt i lyse vegger
glod={}
VG={i["navn"]:i["vegg"] for i in info};rg=np.random.default_rng(77);ant=0
for n,t in flis.items():
    hn,k=n.rsplit("_",1);m=np.zeros(t.shape[:2],np.uint8);glod[n]=m
    if k=="t" or VG.get(hn) in("rod","gulbrun",None) or re.search("uthus|bod|skur|garasje|laave|ved_kirken",hn):continue
    l=t.astype("f4");lum=l.mean(2);md=np.median(lum);dk=((lum<min(md-55,150))&(l[...,1]<l[...,2]+16)).astype(np.uint8);dk=cv2.morphologyEx(cv2.morphologyEx(dk,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)),cv2.MORPH_OPEN,np.ones((7,7),np.uint8))
    c,lb,st,_=cv2.connectedComponentsWithStats(dk)
    for j in range(1,c):
        x,y,w,h,a=st[j];W1,H1=w/D,h/D
        if .35<W1<2.4 and .5<H1<1.9 and a>.6*w*h and (t.shape[0]-y-h)/D>.45 and rg.random()<.62:
            u=np.linspace(-1,1,w);v=np.linspace(0,1,h)[:,None];f=(.72+.28*v)*(1-.35*np.abs(u)**3);sm=(l[y:y+h,x:x+w].mean(2)<170);m[y:y+h,x:x+w]=np.clip(f*rg.uniform(110,250),0,255)*sm;ant+=1
print("lysende vinduer",ant)
# pakking
W=6144;x=y=rad=0;pos={}
for n,t in sorted(flis.items(),key=lambda q:-q[1].shape[0]):
    h,w=t.shape[:2]
    if x+w+4>W:x=0;y+=rad+4;rad=0
    pos[n]=(x+2,y+2,w,h);x+=w+4;rad=max(rad,h)
Hh=y+rad+4;at=np.zeros((Hh,W,3),np.uint8)
for n,(a,b,w,h) in pos.items(): at[b-2:b+h+2,a-2:a+w+2]=cv2.copyMakeBorder(flis[n],2,2,2,2,cv2.BORDER_REPLICATE)
at=np.clip((at.astype("f4")/255)**.88*262-2,0,255).astype(np.uint8)
at=np.clip(at.astype("f4"),0,255);at=np.clip(at+.7*(at-cv2.GaussianBlur(at,(0,0),2.4)),0,255).astype(np.uint8)
gm=np.zeros((Hh,W),np.uint8)
for n,(a,b,w,h) in pos.items():gm[b:b+h,a:a+w]=glod[n]
cv2.imwrite("pil/glod.jpg",cv2.resize(gm,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),[1,80]);cv2.imwrite("pil/atlas.jpg",at,[1,84]);json.dump(dict(W=W,H=Hh,pos=pos,hus=info),open("pil/hus2.json","w"))
print(at.shape,"gjettet:",{i["navn"]:i["gjettet"] for i in info if "gjettet" in i},[(i["navn"],i["ark"]) for i in info if i["ark"]])
cv2.imwrite("pil/atlas_s.jpg",cv2.resize(at,None,fx=.4,fy=.4,interpolation=3))
