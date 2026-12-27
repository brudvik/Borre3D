# finner busker og traer i flyfotoene: moerk/ujevn vegetasjon og blomstring, uten hus og veier
import sys;sys.path.insert(0,"pil")
import json
from rekt import *
from ba import bakke
from hus import hjorner
PP={1:np.load("pil/P1.npy"),2:np.load("pil/P2.npy")};SK=4   # arbeider i 1/4 opploesning
def maske(n):
    p=PP[n];im=foto(str(2593+n));H0,W0=im.shape[:2];s=cv2.resize(im,(W0//SK,H0//SK),interpolation=cv2.INTER_AREA)
    lab=cv2.cvtColor(s,cv2.COLOR_BGR2LAB).astype("f4");L,a,b=cv2.split(lab)
    m=cv2.GaussianBlur(L,(0,0),2);sd=np.sqrt(np.maximum(cv2.GaussianBlur(L*L,(0,0),3)-cv2.GaussianBlur(L,(0,0),3)**2,0))
    A=cv2.GaussianBlur(a,(0,0),2.5);B=cv2.GaussianBlur(b,(0,0),2.5)
    gr=((m<104)&(A<129)).astype("f4")+((m<122)&(sd>8)&(A<128)).astype("f4")
    bl=((L>150)&(sd>9)&(abs(A-128)<6)).astype("f4");bl=cv2.GaussianBlur(bl,(0,0),3)>.3
    v=(gr>0);hus=np.zeros(L.shape,np.uint8)
    for r in json.load(open("pil/hus.json")):
        d=hjorner(r["q"],0);P=np.array(list(d.values()));u,w=proj(p,P)
        if (w>0).all(): cv2.fillConvexPoly(hus,cv2.convexHull((u/SK).astype("f4")).astype(int),255)
    # kirken
    for q in([[60,-14,0],[116,-14,0],[116,8,0],[60,8,0]],):
        P=np.array([[x,y,z(x,y)[0]+h] for x,y,_ in q for h in(0,9)]);u,w=proj(p,P);
        if (w>0).all(): cv2.fillConvexPoly(hus,cv2.convexHull((u/SK).astype("f4")).astype(int),255)
    hus=cv2.dilate(hus,np.ones((5,5),np.uint8))
    return s,v,bl,hus
if __name__=="__main__":
    for n in(1,2):
        s,v,bl,h=maske(n);o=s.copy();o[v]=o[v]*.35+np.array([0,255,0])*.65;o[bl]=o[bl]*.35+np.array([255,0,255])*.65;o[h>0]=o[h>0]*.4+np.array([0,0,255])*.6
        cv2.imwrite(f"pil/vm{n}.jpg",cv2.resize(o,None,fx=.8,fy=.8,interpolation=3))
