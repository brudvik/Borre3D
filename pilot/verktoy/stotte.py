# Start-støtten: forsiden og siden rettet opp fra brukerens egne nærbilder (fb_borre_150 og 149)
import cv2,numpy as np
F="D:/Development/Sources/Borre3D/research/03_facebook_du-vet-du-kommer-fra-borre/fb_borre_%s.jpg"
def rett(n,q,w,h):return cv2.warpPerspective(cv2.imread(F%n),cv2.getPerspectiveTransform(np.float32(q),np.float32([[0,0],[w,0],[w,h],[0,h]])),(w,h),flags=cv2.INTER_AREA)
f=rett("150",[(368,58),(759,54),(822,1922),(420,1926)],448,1904)
s=rett("149",[(1006,172),(1069,166),(1067,806),(1010,813)],160,1904)
l=cv2.cvtColor(s,cv2.COLOR_BGR2LAB).astype("f4");g=cv2.cvtColor(f,cv2.COLOR_BGR2LAB).astype("f4")
for i in range(3):l[...,i]=(l[...,i]-l[...,i].mean())*(1 if i else min(1.3,g[...,i].std()/l[...,i].std()))+g[...,i].mean()
s=cv2.resize(cv2.cvtColor(np.clip(l,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR),(320,1904),interpolation=3)
cv2.imwrite("pil/stotte.jpg",np.clip(255*(np.hstack([f,s])/255.)**.72,0,255).astype(np.uint8),[1,86]);print(f.shape,s.shape)
