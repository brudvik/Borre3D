# klipper et hus ut av fargefotoene fra 1960, med tegnet omriss: python pil/husbilde.py navn ...
import sys,json;sys.path.insert(0,"pil")
from rekt import *
ps=[("2594",np.load("pil/P1.npy")),("2595",np.load("pil/P2.npy"))]
D=json.load(open("pil/hus_alle.json"));D=D if isinstance(D,list) else list(D.values());rad=[]
for n in sys.argv[1:]:
    x,y,t,L,B,zb,he,hr=[h for h in D if h["navn"]==n][0]["q"];c,s=np.cos(t),np.sin(t)
    P=np.array([[x+c*a-s*b,y+s*a+c*b,zb+h] for a in(-L/2,L/2) for b,h in((-B/2,0),(B/2,0),(-B/2,he),(B/2,he),(0,hr))])
    for f,p in ps:
        im=foto(f);u,w=proj(p,P);a=u.min(0)-90;b=u.max(0)+90
        if a.min()<0 or b[0]>im.shape[1] or b[1]>im.shape[0]:print(n,f,"utenfor",a,b);continue
        a,b=a.astype(int),b.astype(int);k=900/(b[0]-a[0]);C=cv2.resize(im[a[1]:b[1],a[0]:b[0]],None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC)[:760]
        C=cv2.copyMakeBorder(C,0,760-C.shape[0],0,0,cv2.BORDER_CONSTANT);O=C.copy()
        for i,q in enumerate(u):
            v=tuple(int(e) for e in (q-a)*k);cv2.circle(O,v,4,(0,0,255),-1);cv2.putText(O,str(i),v,0,.6,(0,255,255),2)
        cv2.putText(C,n+" "+f,(5,20),0,.6,(0,255,255),2);rad.append(np.hstack([C,O]))
cv2.imwrite("pil/ark.jpg",np.vstack(rad))
