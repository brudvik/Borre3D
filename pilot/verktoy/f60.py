import sys;sys.path.insert(0,"pil")
from rekt import *
P1,P2=np.load("pil/P1.npy"),np.load("pil/P2.npy")
xa,ya,xb,yb,S=-1000,190,700,1400,.5
gx,gy=np.meshgrid(np.arange(int((xb-xa)*S))/S+xa,yb-np.arange(int((yb-ya)*S))/S)
zz=z(gx.ravel(),gy.ravel());X=np.c_[gx.ravel(),gy.ravel(),zz]
ut=[]
for n,p,sz in(("2594",P1,(7835,5435)),("2595",P2,(7626,5663))):
    A=rekt(foto(n),p,xa,ya,xb,yb,S);u,w=proj(p,X);k=sz[0]/1500
    m=((u[:,0]>120*k)&(u[:,0]<sz[0]-110*k)&(u[:,1]>.065*sz[1])&(u[:,1]<.92*sz[1])).reshape(gx.shape);print(n,A.shape,m.mean());cv2.imwrite(f"land/f60_{n}.png",A);cv2.imwrite(f"land/f60_{n}_m.png",m.astype(np.uint8)*255);B=A.copy();B[~m]=0;ut.append(B)
cv2.imwrite("ref/f60.jpg",np.hstack(ut))
