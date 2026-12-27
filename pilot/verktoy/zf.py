import sys;sys.path.insert(0,"pil")
from rekt import *
n,x0,y0,x1,y1,b,navn=sys.argv[1:8];x0,y0,x1,y1,b=map(int,(x0,y0,x1,y1,b))
im=foto(n)[y0:y1,x0:x1];s=b/(x1-x0);im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC)
st=100 if x1-x0<2600 else 200
for x in range((x0//st+1)*st,x1,st):cv2.line(im,(int((x-x0)*s),0),(int((x-x0)*s),6),(0,255,255),1);cv2.line(im,(int((x-x0)*s),0),(int((x-x0)*s),9999),(0,200,200),1) if x%500==0 else 0;cv2.putText(im,str(x),(int((x-x0)*s)+1,18),0,.36,(0,255,255),1)
for y in range((y0//st+1)*st,y1,st):cv2.line(im,(0,int((y-y0)*s)),(6,int((y-y0)*s)),(0,255,255),1);cv2.line(im,(0,int((y-y0)*s)),(9999,int((y-y0)*s)),(0,200,200),1) if y%500==0 else 0;cv2.putText(im,str(y),(8,int((y-y0)*s)+4),0,.36,(0,255,255),1)
cv2.imwrite(navn,im)
