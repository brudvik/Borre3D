import sys;sys.path.insert(0,"pil")
from cam import *
import cv2
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
F="D:/Development/Sources/Borre3D/research/01_fritt_public-domain/nb_wideroe_skraafoto/kirkebakken/19600719_Kirkebakken_00%s.jpg"
def foto(n): return cv2.imread(F%n)
def rekt(im,p,x0,y0,x1,y1,s):
    gx,gy=np.meshgrid(np.arange(x0,x1,1/s),np.arange(y1,y0,-1/s));sh=gx.shape
    X=np.c_[gx.ravel(),gy.ravel(),z(gx.ravel(),gy.ravel())];u,w=proj(p,X)
    return cv2.remap(im,u[:,0].reshape(sh).astype("f4"),u[:,1].reshape(sh).astype("f4"),cv2.INTER_AREA)
def orto(x0,y0,x1,y1,s):
    o=cv2.imread("pil/orto64.png");o=o[int((220-y1)*5):int((220-y0)*5),int((x0+480)*5):int((x1+480)*5)]
    return cv2.resize(o,(int((x1-x0)*s),int((y1-y0)*s)),interpolation=cv2.INTER_CUBIC)
def grid(o,x0,y0,x1,y1,s,step=10):
    for x in range(int(np.ceil(x0/step)*step),int(x1),step):
        cv2.line(o,(int((x-x0)*s),0),(int((x-x0)*s),9999),(0,230,255) if x%50==0 else (90,130,130),1);cv2.putText(o,str(x),(int((x-x0)*s)+2,10),0,.38,(255,255,0),1)
    for y in range(int(np.ceil(y0/step)*step),int(y1),step):
        cv2.line(o,(0,int((y1-y)*s)),(9999,int((y1-y)*s)),(0,230,255) if y%50==0 else (90,130,130),1);cv2.putText(o,str(y),(2,int((y1-y)*s)-2),0,.38,(255,255,0),1)
    return o
if __name__=="__main__":
    n,pf,navn=sys.argv[1:4];b=list(map(float,sys.argv[4:9]))
    r=rekt(foto(n),np.load(pf),*b);o=orto(*b);h=min(len(r),len(o));w=min(r.shape[1],o.shape[1])
    cv2.imwrite(navn,np.hstack([grid(r[:h,:w].copy(),*b),grid(o[:h,:w].copy(),*b)]) if (b[2]-b[0])<(b[3]-b[1])*1.4 else np.vstack([grid(r[:h,:w].copy(),*b),grid(o[:h,:w].copy(),*b)]))
