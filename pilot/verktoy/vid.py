# vidt terreng i lokale koordinater (x øst, y nord) fra Kartverkets 1 m-modell, UTM32 -> UTM33 lokalt
import numpy as np,cv2,math
from scipy.ndimage import map_coordinates
D="D:/Development/Sources/Borre3D/research/02_fritt_med_kreditering_CC-BY/kartverket_terreng/"
def til32(x,y):
    E=np.asarray(x,float)+242100;N=np.asarray(y,float)+6591430
    a=6378137.;f=1/298.257222101;e2=f*(2-f);k0=.9996;ep=e2/(1-e2)
    M=N/k0;mu=M/(a*(1-e2/4-3*e2**2/64-5*e2**3/256));e1=(1-np.sqrt(1-e2))/(1+np.sqrt(1-e2))
    p=mu+(3*e1/2-27*e1**3/32)*np.sin(2*mu)+(21*e1**2/16-55*e1**4/32)*np.sin(4*mu)+151*e1**3/96*np.sin(6*mu)
    C=ep*np.cos(p)**2;T=np.tan(p)**2;n=a/np.sqrt(1-e2*np.sin(p)**2);R=a*(1-e2)/(1-e2*np.sin(p)**2)**1.5;d=(E-5e5)/(n*k0)
    la=p-n*np.tan(p)/R*(d**2/2-(5+3*T+10*C-4*C**2-9*ep)*d**4/24+(61+90*T+298*C+45*T**2-252*ep-3*C**2)*d**6/720)
    lo=(d-(1+2*T+C)*d**3/6+(5-2*C+28*T-3*C**2+8*ep+24*T**2)*d**5/120)/np.cos(p)+math.radians(15)
    L=lo-math.radians(9);n=a/np.sqrt(1-e2*np.sin(la)**2);T=np.tan(la)**2;C=ep*np.cos(la)**2;A=L*np.cos(la)
    M=a*((1-e2/4-3*e2**2/64-5*e2**3/256)*la-(3*e2/8+3*e2**2/32+45*e2**3/1024)*np.sin(2*la)+(15*e2**2/256+45*e2**3/1024)*np.sin(4*la)-35*e2**3/3072*np.sin(6*la))
    return k0*n*(A+(1-T+C)*A**3/6+(5-18*T+T**2+72*C-58*ep)*A**5/120)+5e5,k0*(M+n*np.tan(la)*(A**2/2+(5-T+9*C+4*C**2)*A**4/24+(61-58*T+T**2+600*C-330*ep)*A**6/720)),np.degrees(la),np.degrees(lo)
_b={}
def hent(x,y,hva="dtm1"):
    if hva not in _b:
        import glob
        t=glob.glob(D+hva+"_samlet*.tif")[0];w=[float(l) for l in open(t[:-3]+"tfw")];_b[hva]=(cv2.imread(t,-1).astype("f4"),w)
    d,w=_b[hva];x,y=np.broadcast_arrays(np.asarray(x,float),np.asarray(y,float));sk=x.ndim==0;x,y=np.atleast_1d(x),np.atleast_1d(y);e,n,_,_=til32(x,y);u=map_coordinates(d,[(n-w[5])/w[3],(e-w[4])/w[0]],order=1,mode="nearest");return float(u[0]) if sk else u
if __name__=="__main__":
    from cam import z
    import sys
    r=np.random.default_rng(1);x,y=r.uniform(-800,800,3000),r.uniform(-800,800,3000);q=hent(x,y)-z(x,y);print("avvik mot dtm33",np.median(q),np.abs(q).mean())
    for a,b in((-2400,1900),(0,0),(1500,-1500)):print(a,b,[round(float(v),5) for v in til32(a,b)])
    d,w=_b["dtm1"];print(w,d.shape,d.min(),d.max())
    s=.5;xa,xb,ya,yb=-2600,1700,-1700,2300;gx,gy=np.meshgrid(np.arange(xa,xb,2),np.arange(yb,ya,-2));e,n,_,_=til32(gx,gy);ok=(e>w[4])&(e<w[4]+3999)&(n<w[5])&(n>w[5]-3999)
    g=hent(gx,gy);dy,dx=np.gradient(cv2.GaussianBlur(g,(0,0),1));h=np.clip(150-(dx+dy)*140,0,255).astype(np.uint8);h=cv2.cvtColor(h,8);h[g<.3]=(120,80,40)
    fl=(cv2.blur(g*g,(9,9))-cv2.blur(g,(9,9))**2<2e-4)&(g>.6);h[fl]=(200,120,60);h[~ok]=0
    v,c=np.unique(np.round(g[fl&ok],1),return_counts=True);print(sorted(zip(c,v))[-6:])
    for k in range(-2500,1700,250):cv2.putText(h,str(k),(int((k-xa)/2),14),0,.5,(0,255,255),1)
    for k in range(-1500,2300,250):cv2.putText(h,str(k),(0,int((yb-k)/2)),0,.5,(0,255,255),1)
    cv2.rectangle(h,(int((-480-xa)/2),int((yb-220)/2)),(int((350-xa)/2),int((yb+330)/2)),(0,0,255),2);cv2.imwrite("park/vid.jpg",h)
