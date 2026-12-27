# kamerastillingen for Widerøe 128834 (24. juni 1959), til å plassere husene sør for Borre
import sys;sys.path.insert(0,"pil")
import numpy as np
from scipy.optimize import least_squares
from cam import z,proj
a=lambda x,y:(30+x/5.4167,185+y/5.4167)
b=lambda x,y:(200+x/9.5,220+y/9.5)
c=lambda x,y:(390+x/9.0476,260+y/9.0476)
K=[(b(560,440),(32.2,-350),2),(b(1370,900),(98,-401),2),(b(1180,450),(58.7,-339.5),2),(b(800,190),(17,-303),2),(b(930,660),(68,-381),2),(b(290,410),(20,-350.5),1.5),((551,158),(76,-7),14),((464,182.4),(36.2,-75.5),1.2),(a(665,380),(-26,-349.5),2),(a(400,385),(-41,-361),1.5)]
u=np.array([k[0] for k in K]);X=np.array([[*k[1],float(z(*k[1])[0])+k[2]] for k in K])
r=lambda p:(proj(np.r_[p[:7],330,216.2],X)[0]-u).ravel()
best=None
for f in(500,700,900,1300):
  for x,y in((200,-550),(250,-500),(300,-600),(150,-650),(350,-500)):
    p0=[x,y,120,np.arctan2(20-x,-300-y),-.2,0,f];s=least_squares(r,p0,loss="soft_l1",f_scale=3,x_scale=[50,50,20,.05,.05,.03,100],max_nfev=3000)
    if best is None or s.cost<best.cost:best=s
P=np.r_[best.x[:7],330,216.2]
def bak(q,h=0):
    g=least_squares(lambda v:(proj(P,np.array([[v[0],v[1],float(z(v[0],v[1])[0])+h]]))[0][0]-np.array(q)),[0,-350],x_scale=20);return [round(float(v),1) for v in g.x]
if __name__=="__main__":
    print("kamera",P.round(2),"avvik",np.hypot(*r(best.x).reshape(-1,2).T).round(1))
    for n,q in dict(hytte=b(1300,320),skur=b(1440,385),lite_hus=c(720,960),planke=b(1145,880),hvit=a(605,425),lavt=a(545,460),tre_gran=b(515,210),tre_lauv=b(690,235),tre_h=b(430,360),mast=b(850,345),trafo=b(113,200),st1=b(1232,605),st2=b(1190,610),st3=b(1748,895),st4=b(890,100),st5=b(1310,245),tre_o1=b(1540,340),tre_o2=b(1740,450),trer1=c(820,440),trer2=c(1050,560),tr3=c(1290,600),stk=c(770,850),bjork=a(530,360),veiV=a(1000,322),port=c(100,555),skur171=c(1520,775),lys1=c(1750,1140),lys2=c(1840,900),sand=c(380,880)).items():print(n,bak(q))
    for n,x,y in(("357 i 1964",91.2,-349.8),("355",133,-424),("354",146.5,-424),("360",-70,-399.5),("BORRE-041",38.9,-174)):print(n,"->",proj(P,np.array([[x,y,float(z(x,y)[0])]]))[0][0].round(1))
