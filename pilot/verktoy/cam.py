import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Ro
K=7835/1500
dtm=np.load("pil/dtm33.npy")
def z(x,y):
    from scipy.ndimage import map_coordinates
    return map_coordinates(dtm,[900-np.atleast_1d(y).astype(float),900+np.atleast_1d(x).astype(float)],order=1)
def proj(p,X):
    "p: C(3), yaw,pitch,roll,f,cx,cy ; X nx3 ; full pixels"
    C=p[:3];yaw,pit,rol,f=p[3:7];cx,cy=p[7:9]
    fw=np.array([np.sin(yaw)*np.cos(pit),np.cos(yaw)*np.cos(pit),np.sin(pit)])
    r=np.array([np.cos(yaw),-np.sin(yaw),0]);u=np.cross(r,fw)
    r2=r*np.cos(rol)+u*np.sin(rol);u2=-r*np.sin(rol)+u*np.cos(rol)
    d=np.atleast_2d(X)-C;w=d@fw
    return np.c_[cx+f*(d@r2)/w,cy-f*(d@u2)/w],w
def los(pts,c,p0,loss="soft_l1"):
    g=np.array([a for a,b in pts],float);im=np.array([b for a,b in pts],float)
    X=np.c_[g[:,:2],z(g[:,0],g[:,1])+(g[:,2] if g.shape[1]>2 else 0)]
    def r(q):
        u,w=proj(np.r_[q,c],X);return ((u-im)/10).ravel()
    best=None
    for y in p0:
        s=least_squares(r,y,loss=loss,x_scale=[50,50,20,.1,.1,.02,1000],max_nfev=2000)
        if best is None or s.cost<best.cost:best=s
    return np.r_[best.x,c],best,X,im
