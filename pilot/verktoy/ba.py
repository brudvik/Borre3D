import sys;sys.path.insert(0,"pil")
from rekt import *
from scipy.sparse import lil_matrix
A,B=foto("2594"),foto("2595");s=.4
def ft(im):
    g=cv2.cvtColor(cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA),6);m=np.zeros_like(g);h,w=g.shape;m[int(.06*h):int(.93*h),int(.075*w):int(.93*w)]=255
    k,d=cv2.SIFT_create(14000,contrastThreshold=.02).detectAndCompute(g,m);return np.array([q.pt for q in k])/s,d
ka,da=ft(A);kb,db=ft(B)
m=cv2.BFMatcher().knnMatch(da,db,k=2);g=[(a.queryIdx,a.trainIdx) for a,b in m if a.distance<.75*b.distance]
a=ka[[i for i,j in g]];b=kb[[j for i,j in g]]
Fm,ok=cv2.findFundamentalMat(a,b,cv2.USAC_MAGSAC,3,.9999,20000);ok=ok.ravel()>0;a,b=a[ok],b[ok];print("treff",len(g),"godkjent",len(a))
p1=np.load("pil/p94.npy")
# foto->bakke for førsteanslag
def bakke(p,uv,h=0):
    uv=np.atleast_2d(uv).astype(float);C=p[:3];o,w=proj(p,C+np.array([[0,0,-1.]]))
    yaw,pit,rol,f=p[3:7];fw=np.array([np.sin(yaw)*np.cos(pit),np.cos(yaw)*np.cos(pit),np.sin(pit)]);r=np.array([np.cos(yaw),-np.sin(yaw),0]);u=np.cross(r,fw)
    r2=r*np.cos(rol)+u*np.sin(rol);u2=-r*np.sin(rol)+u*np.cos(rol)
    d=fw+((uv[:,0:1]-p[7])/f)*r2-((uv[:,1:2]-p[8])/f)*u2;t=(C[2]-30-h)/-d[:,2]
    for _ in range(12):
        P=C+d*t[:,None];t=(C[2]-z(np.clip(P[:,0],-890,890),np.clip(P[:,1],-890,890))-h)/-d[:,2]
    return C+d*t[:,None]
if __name__=="__main__":
    X=bakke(p1,a);n=np.linalg.norm(X[:,:2]-[-60,0],axis=1)<420;X,a,b=X[n],a[n],b[n]
    c2=np.array([752.,555.])*7626/1500
    best=None
    for ya in(-1.0,-.83,-.65):
        for off in((0,0),(-60,-60),(-120,-40)):
            q0=np.r_[p1[0]+off[0],p1[1]+off[1],p1[2],ya,p1[4],0,p1[6]]
            q=least_squares(lambda q:((proj(np.r_[q,c2],X)[0]-b)/15).ravel(),q0,loss="soft_l1",x_scale=[50,50,20,.1,.1,.02,1000],max_nfev=300)
            if best is None or q.cost<best.cost:best=q
    q=best.x;r=proj(np.r_[q,c2],X)[0]-b;print("kam2",np.round(q,3),"median px",np.median(np.abs(r)))
    # felles utjevning
    exec(open("pil/k94.py").read().split("c=(754")[0].split("from cam import *")[1]);G=[g for g in P if g[0][:2] not in((-28,152),(-5,-30),(16.5,22))]
    gx=np.array([[*g[0][:2],z(*g[0][:2])[0]+g[0][2]] for g in G],float);gu=np.array([g[1] for g in G]);c1=p1[7:9]
    H=[((-52.5,-134),(3657,3371)),((-79.5,-107.5),(3447,2971)),((-72.5,-97),(3850,2936)),((-80,-125),(3071,3189)),((-116,-126.5),(2114,2960)),((-35.5,-116.5),(4522,3310)),((-32.5,-112),(4692,3284)),((-3,-52.5),(6594,2875))]
    hx=np.array([[*g[0],z(*g[0])[0]] for g in H],float);hu=np.array([g[1] for g in H],float)
    q=least_squares(lambda q:np.r_[((proj(np.r_[q,c2],X)[0]-b)/40).ravel(),((proj(np.r_[q,c2],hx)[0]-hu)/8).ravel()],q,loss="soft_l1",x_scale=[50,50,20,.1,.1,.02,1000]).x
    i=np.random.default_rng(1).permutation(len(X))[:900];X,a,b=X[i],a[i],b[i];N=len(X)
    def res(v):
        f=v[6];P1=np.r_[v[:7],c1];P2=np.r_[v[7:13],f*7626/7835*7835/7626,c2];Y=v[13:].reshape(-1,3)
        return np.r_[((proj(P1,Y)[0]-a)/2).ravel(),((proj(P2,Y)[0]-b)/2).ravel(),((proj(P1,gx)[0]-gu)/12).ravel(),((proj(P2,hx)[0]-hu)/12).ravel(),(Y[:,2]-z(np.clip(Y[:,0],-890,890),np.clip(Y[:,1],-890,890)))/6]
    S=lil_matrix((4*N+2*len(gx)+2*len(hx)+N,13+3*N),dtype=int);S[:,:13]=1
    for k in range(N):
        for q_ in(2*k,2*k+1,2*N+2*k,2*N+2*k+1,4*N+2*len(gx)+2*len(hx)+k): S[q_,13+3*k:16+3*k]=1
    v0=np.r_[p1[:7],q[:6],X.ravel()]
    o=least_squares(res,v0,loss="soft_l1",jac_sparsity=S,x_scale=np.r_[50,50,20,.1,.1,.02,1000,50,50,20,.1,.1,.02,np.full(3*N,3.)],max_nfev=150)
    v=o.x;P1=np.r_[v[:7],c1];P2=np.r_[v[7:13],v[6],c2];Y=v[13:].reshape(-1,3)
    print("kam1",np.round(P1,3));print("kam2",np.round(P2,3));print("median reproj px",np.median(np.abs(proj(P1,Y)[0]-a)),np.median(np.abs(proj(P2,Y)[0]-b)));print('GCP2',np.round(proj(P2,hx)[0]-hu).tolist());print("GCP avvik px",np.round(proj(P1,gx)[0]-gu))
    h=Y[:,2]-z(np.clip(Y[:,0],-890,890),np.clip(Y[:,1],-890,890));print("hoyder over bakken pst",np.round(np.percentile(h,[2,10,25,50,75,90,98]),1))
    np.save("pil/P1.npy",P1);np.save("pil/P2.npy",P2)
