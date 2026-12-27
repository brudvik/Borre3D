import sys;sys.path.insert(0,"pil")
import json
from cam import *
from ba import bakke
from rekt import foto,cv2
P1,P2=np.load("pil/P1.npy"),np.load("pil/P2.npy")
UT={"z1":(1,2300,2700,.5),"t1":(1,2300,2700,1),"t2":(1,3700,2800,.75),"t3":(1,5400,2500,.75),"t4":(1,450,1300,.75),"t5":(1,2300,1700,.75),"t6":(1,450,2300,.75),"t7":(1,450,3700,.75),"s1":(2,1900,2700,.7),"s2":(2,4000,2600,.5704),"v1":(2,3200,2500,1.5),"k1":(2,430,1100,1.0625),"k2":(2,430,2080,.85),"k3":(2,430,3000,1),"k4":(2,2150,3400,.6071),"k5":(2,4050,3150,.7556)}
# navn, utsnitt, type(g=gavl,h=valm), startretning grader, L, B, veggfarge, takfarge, punkter
H=[l.split("|") for l in """hjorne|z1|g|55|17|8|hvit|rodbrun|R-:298,428 R+:594,410 E--:309,527 G--:320,578
uthus1|t1|g|60|9|6|hvit|rod|R-:865,650 R+:1140,625 E--:905,750 E+-:1165,728 E-+:838,680
graatt|t1|g|-25|14|10|hvit|graa|R+:875,475 R-:740,350 E+-:695,610 E++:1050,575 E--:565,487 G+-:700,697 G++:1018,635
rodtak|t1|g|-20|10|8.5|hvit|rod|R+:657,210 R-:575,125 E+-:515,340 E++:780,300 E--:433,245 G+-:530,465
villa_valm|t5|h|-20|13|11|hvit|graa|E+-:985,800 E++:1212,778 E--:885,722 G+-:994,927 G++:1204,919 C:1045,690
rodtak2|t2|g|-25|10|8|hvit|rod|R-:205,95 E+-:190,262 G++:297,350
stor1|t2|g|10|14|9|hvit|rod|R-:480,333 R+:792,397 E--:400,447 E+-:712,513 E++:873,455 G--:430,535 G+-:700,597
stor2|t2|g|10|13|9|hvit|graabrun|R-:882,447 R+:1175,508 E--:815,555 E+-:1105,613 E++:1237,553 G+-:1100,688 G++:1222,642
langhus|t3|g|12|16|8|hvit|graabrun|R-:172,632 R+:545,702 E--:115,728 E+-:487,803 E++:600,750 G--:138,855
laave_ost|t2|g|10|15|9|rod|rodbrun|R-:990,117 R+:1258,165 E--:920,198 E+-:1195,245 E++:1305,200 G++:1290,322
bod1|t2|g|75|8|7|rod|graa|R-:510,268 R+:635,222 E--:580,330 E+-:695,290 G+-:682,370
bod2|t2|g|75|7|7|rod|graabrun|R-:1070,400 R+:1150,360 E--:1145,478 E+-:1222,435 G+-:1222,500
hvitgaard|t5|g|-20|10|9|hvit|lysgraa|R+:240,255 E+-:150,325 E++:330,297 G+-:155,403 G++:318,378 R-:165,212
hvitgaard_b|t5|g|15|12|8|hvit|lysgraa|R-:97,190 E--:8,270 R+:225,218 G--:25,360
laave1|t5|g|-10|14|11|rod|graabrun|R+:697,205 E+-:622,278 E++:768,252 R-:522,148 E--:450,222 G+-:625,345 G++:757,335
laave2|t5|g|10|15|9|rod|graabrun|R-:787,312 R+:1010,383 E--:702,387 E+-:920,467 E++:1035,398 G--:710,470
vaaning|t5|g|-20|14|12|hvit|lysgraa|R-:680,467 R+:820,550 E--:550,560 E+-:692,653 E++:948,625 G++:928,708 G--:575,655
floy|t5|g|60|7|5|hvit|graabrun|R-:870,482 R+:1000,483 E--:903,560 E+-:1010,548 G--:905,600 G+-:1005,600
sveitser|t5|g|50|11|8|hvit|rodbrun|R-:30,643 R+:265,625 E--:62,748 E+-:285,735 G--:65,840 G+-:277,828 E-+:3,700 G-+:22,795
dragevilla|t6|g|50|11|9|morkrod|morkgraa|R-:380,210 R+:632,195 E--:400,328 E+-:648,318 G+-:640,412 G--:408,410
hvit_ark|t4|g|-25|12|9|hvit|graabrun|R+:1012,782 E+-:912,885 E++:1100,875 G++:1097,968 G+-:918,975 R-:945,735
lite_hvitt|t6|g|-30|9|6|hvit|rodbrun|R+:1130,245 E+-:1060,300 E++:1205,308 G+-:1065,393 G++:1190,383 R-:1045,190
hvit_vest|t4|g|-15|11|8|hvit|graabrun|R+:687,487 E+-:610,573 E++:768,550 E--:520,525 R-:590,452 G++:750,633
gul_valm|t4|h|-15|11|9|gul|graa|E+-:380,470 E++:522,437 E--:255,430 G+-:383,565 G++:520,545 C:385,408
bungalow|t4|h|-15|9|8|hvit|graa|E+-:145,485 E++:255,457 E--:65,458 G+-:145,520 C:175,432
rodtak3|t4|g|-20|11|8|hvit|rod|R+:840,650 E+-:740,725 E++:922,697 R-:770,602 E--:690,665 G++:912,770
rodt_uthus|t4|g|50|13|6|rod|graabrun|R-:280,612 R+:508,598 E--:292,688 E+-:520,675 G+-:520,733
rodt_uthus2|t4|g|50|8|4|rod|morkgraa|R-:558,625 R+:690,620 E--:560,667 E+-:693,660 G--:562,712 G+-:690,705
blodbok|t4|g|3|13|10|hvit|graabrun|R-:632,255 R+:770,262 E--:563,335 E++:828,335 G--:580,407 G++:822,415
hvit_nv|t4|g|-15|9|8|hvit|graa|R+:345,165 E+-:285,245 E++:412,220 R-:265,150 E--:210,215 G+-:290,318 G++:410,310
hvit_nv2|t4|g|-15|9|8|hvit|rodbrun|R+:122,135 E+-:50,200 E++:190,180 G++:188,235 G+-:45,245
gult_uthus|t4|g|-20|11|8|gulbrun|lysgraa|R+:1092,410 E+-:1020,490 E++:1158,467 R-:945,375 G+-:1030,548 G++:1155,530
sor1|t7|g|55|9|8|hvit|rod|R-:200,217 R+:460,210 E--:197,370 E+-:457,365 G--:206,455
sor2|t7|g|55|10|8|hvit|rod|R+:1253,228 E+-:1243,345 G+-:1230,420 R-:945,235
sor3|t7|g|55|10|6|hvit|rodbrun|R-:907,380 R+:1212,388 E--:898,468 E+-:1205,470 G--:912,545
sor4|t7|h|55|12|10|hvit|graa|E++:1370,543 E+-:1360,628 C:1190,508 G+-:1347,860
vei1|v1|g|55|12|8|hvit|rodbrun|R-:285,212 R+:890,125 E--:370,540 E+-:985,450 E-+:232,440 G--:380,700 G+-:975,665 G-+:245,610
vei2|s1|g|55|10|8|hvit|graa|R-:1165,257 R+:1418,220 E--:1212,362 E+-:1455,325 G--:1230,470 G+-:1440,440
toetasjes|s1|g|55|15|8|rodhvit|graa|R-:315,385 R+:680,330 E--:365,478 E+-:715,415 G--:367,635 G+-:700,580
garasje|s1|g|-30|7|5|hvit|rodbrun|R+:200,75 E+-:145,130 E++:262,112 R-:155,38 G+-:150,182 G++:248,168
skur|s1|g|60|7|4|rod|gronn|R-:430,95 R+:575,80 E--:445,128 E+-:583,105 G--:450,175 G+-:583,155
stikk1|s2|g|55|10|8|hvit|lysgraa|R-:350,695 R+:553,665 E--:408,803 E+-:590,775 G--:395,897 G+-:585,850
stikk_gar|s2|g|-30|7|5|hvit|lysgraa|R-:765,687 R+:832,717 E--:727,732 E+-:798,765 E++:865,745 G+-:795,797 G++:858,795
brunt|t3|g|15|13|7|gulbrun|graabrun|R-:995,775 R+:1430,815 E--:950,930 E+-:1310,905 G--:950,1000 G+-:1310,1012 G++:1405,985
anneks|t1|g|50|7|5|hvit|graabrun|R-:205,540 R+:350,530 E--:225,622 E+-:335,615 G--:228,697
v_langtak|k1|g|10|17|8|rod|morkgraa|R-:460,205 E--:330,285 E+-:600,318 G--:335,308 R+:705,240
v_gulvilla|k1|g|-20|11|9|gul|rodbrun|R+:1385,405 R-:1190,362 E--:1100,472 E+-:1290,495 E++:1433,455 G++:1430,597 G+-:1305,615
v_gulfloy|k1|g|55|11|5|hvit|rod|R-:925,507 R+:1100,465 E--:962,543 E+-:1105,527 E-+:888,528 G--:968,603 G-+:905,592 G+-:1105,587
v_langhvit|k1|g|55|14|10|hvit|rod|R-:415,658 R+:670,597 E--:530,752 E+-:792,690 E-+:310,717 G+-:783,855
v_rodgavl|k1|g|-30|10|8|rod|lysgraa|R+:147,730 E+-:55,843 E++:230,803 G++:237,898 G+-:75,930
v_rodlite|k1|g|55|7|5|rod|lysgraa|R-:1440,217 R+:1533,197 E--:1482,250 E+-:1560,232 G--:1487,285 G+-:1560,280
v_hvitlite|k1|g|-30|7|5|hvit|graa|R+:1070,272 R-:1005,262 E+-:1030,350 E++:1113,302 G++:1110,400
v_rodtopp|k2|g|55|13|9|hvit|rod|R+:280,230 E+-:307,326 E--:25,358 G+-:312,480
v_gulvest|k2|g|-30|11|9|gul|rod|R+:207,520 R-:120,462 E+-:105,628 E++:340,607 G+-:122,752 G++:340,715
v_villa|k2|h|55|13|10|hvit|rodbrun|E--:1255,208 E+-:1590,158 E-+:1187,173 G--:1275,365 G+-:1585,330 C:1385,78
v_verksted|k2|g|55|17|7|rodhvit|graabrun|R-:487,690 R+:897,635 E--:512,787 E+-:930,728 G+-:920,805
v_rodskjul|k3|g|55|8|5|rod|graabrun|R-:110,215 R+:308,185 E--:145,292 E+-:335,250 G--:150,355 G+-:325,325
v_liten|k3|g|55|12|6|hvit|rod|R-:268,350 R+:612,290 E--:300,437 E+-:645,383 G--:345,527 G+-:643,487
v_sorhus|k3|g|55|13|8|hvit|rodbrun|R-:748,450 R+:1170,375 E--:803,587 E+-:1225,512 E-+:708,512 G--:828,800 G+-:1223,725
v_sorgar|k3|g|-30|7|5|hvit|rod|R-:1437,558 R+:1530,608 E+-:1467,675 E++:1602,637 E--:1370,618 G+-:1480,740 G++:1590,712
v_ark|k3|g|55|11|8|hvit|graabrun|R-:1030,88 R+:1370,30 E+-:1430,178 G+-:1412,322
v_lyshus|k4|g|55|10|8|hvit|lysgraa|R-:452,133 R+:673,105 E--:480,243 E+-:695,213 G--:487,335 G+-:693,290 E-+:440,190
v_langskjul|k4|g|55|11|5|gulbrun|rodbrun|R-:350,100 R+:570,60 E--:372,150 E+-:583,110 G--:380,200
v_gult|k4|g|55|13|9|gul|lysgraa|R-:703,382 R+:977,340 E--:738,502 E+-:1013,455 E-+:683,437 G--:750,605 G+-:1010,555
v_mansard|k4|g|55|10|8|gul|graa|R-:1215,675 R+:1425,638 E--:1265,808 E+-:1465,775 G--:1270,893 G+-:1463,870
v_mansbod|k4|g|-30|6|4|gul|graa|R+:1525,708 R-:1437,672 E+-:1497,748 E++:1555,730 G+-:1497,797 G++:1550,785
v_gulskjul|k5|g|-30|7|5|gul|graabrun|R-:100,68 R+:200,118 E--:60,110 E+-:155,165 E++:245,150 G+-:165,232 G++:220,232
v_bunga|k5|h|55|15|10|gul|lysgraa|E+-:1540,930 E--:1150,995 E-+:1005,913 C:1270,845 G+-:1530,1050 G--:1170,1135""".split("\n")]
OV=.45
def hjorner(q,typ):
    x,y,t,L,B,zb,he,hr=q;u=np.array([np.cos(t),np.sin(t)]);v=np.array([-u[1],u[0]]);c=np.array([x,y]);s=(hr-he)/(B/2);d={}
    for a,an in((1,"+"),(-1,"-")):
        for b,bn in((1,"+"),(-1,"-")):
            d["G"+an+bn]=np.r_[c+u*a*L/2+v*b*B/2,zb]
            d["E"+an+bn]=np.r_[c+u*a*(L/2+OV)+v*b*(B/2+OV),zb+he-OV*s]
        d["R"+an]=np.r_[c+u*a*(L/2+OV),zb+hr]
    d["C"]=np.r_[c,zb+hr];return d
def les(h):
    n,ut,typ,th,L,B,vf,tf,pk=h;k,x0,y0,s=UT[ut];o={}
    for w in pk.split():
        a,b=w.split(":");i,j=b.split(",");o[a]=(x0+float(i)/s,y0+float(j)/s)
    return k,o
def tilpass(h):
    n,ut,typ,th,L,B,vf,tf,pk=h;L,B=float(L),float(B);k,o=les(h);p=P1 if k==1 else P2
    im=np.array(list(o.values()));best=None
    hg={"G":0,"E":4.5,"R":7.5,"C":7.5};c0=np.mean([bakke(p,o[a],hg[a[0]])[0,:2] for a in o],0)
    def r(q):
        d=hjorner(q,typ);e=(proj(p,np.array([d[a] for a in o]))[0]-im)/6
        return np.r_[e.ravel(),(q[3]-L)/2.5,(q[4]-B)/1.5,(q[5]-z(q[0],q[1])[0]-.1)/.35,(q[6]-4)/2.5,(q[7]-q[6]-3)/1.2]
    for dt in(-20,0,20):
        for he in(2.5,5):
            s=least_squares(r,[*c0,np.radians(float(th)+dt),L,B,z(*c0)[0],he,he+3],loss="soft_l1",x_scale=[3,3,.2,2,2,1,1,1],bounds=([-900,-900,-9,3,2.5,0,1.6,2],[900,900,9,24,16,99,9,13]))
            if best is None or s.cost<best.cost:best=s
    q=best.x;d=hjorner(q,typ);e=np.abs(proj(p,np.array([d[a] for a in o]))[0]-im).mean()
    return dict(navn=n,foto=k,typ=typ,vegg=vf,tak=tf,q=[round(float(a),3) for a in q],avvik=round(float(e),1))
if __name__=="__main__":
    import concurrent.futures as cf
    with cf.ThreadPoolExecutor(4) as x: R=list(x.map(tilpass,H))
    for r in R: print(f"{r['navn']:13}",*[f"{a:7.1f}" for a in(r['q'][0],r['q'][1],np.degrees(r['q'][2]),*r['q'][3:5],r['q'][6],r['q'][7])],"avvik",r["avvik"])
    json.dump(R,open("pil/hus.json","w"))
    for n,k,p in(("2594",1,P1),("2595",2,P2)):
        im=foto(n)
        for r in R:
            d=hjorner(r["q"],0)
            def l(a,b,c):
                u=proj(p,np.array([d[a],d[b]]))[0].astype(int);cv2.line(im,tuple(map(int,u[0])),tuple(map(int,u[1])),c,4,cv2.LINE_AA)
            for a,b in(("G++","G+-"),("G+-","G--"),("G--","G-+"),("G-+","G++")):l(a,b,(0,0,255))
            for a,b in(("E+-","E--"),("E-+","E++"),("R+","R-"),("R+","E++"),("R+","E+-"),("R-","E-+"),("R-","E--")):l(a,b,(0,255,255))
        cv2.imwrite(f"pil/ov{n}.jpg",cv2.resize(im[:5200] if k==1 else im,None,fx=.32,fy=.32,interpolation=cv2.INTER_AREA))
