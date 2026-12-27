import json,math,numpy as np
D=json.load(open("D:/Development/Sources/Borre3D/research/02c_ODbL_openstreetmap/osm_borre_bygninger_veier_jernbane.json",encoding="utf8"))["elements"]
def utm(lat,lon,l0=15.):
    a=6378137.;f=1/298.257222101;e2=f*(2-f);ep=e2/(1-e2);p=math.radians(lat);l=math.radians(lon-l0);N=a/math.sqrt(1-e2*math.sin(p)**2);T=math.tan(p)**2;C=ep*math.cos(p)**2;A=l*math.cos(p)
    M=a*((1-e2/4-3*e2**2/64-5*e2**3/256)*p-(3*e2/8+3*e2**2/32+45*e2**3/1024)*math.sin(2*p)+(15*e2**2/256+45*e2**3/1024)*math.sin(4*p)-35*e2**3/3072*math.sin(6*p))
    x=.9996*N*(A+(1-T+C)*A**3/6+(5-18*T+T*T+72*C-58*ep)*A**5/120)+5e5
    y=.9996*(M+N*math.tan(p)*(A*A/2+(5-T+9*C+4*C*C)*A**4/24+(61-58*T+T*T+600*C-330*ep)*A**6/720))
    return x-242100,y-6591430
ways=[(e.get("tags",{}),np.array([utm(g["lat"],g["lon"]) for g in e["geometry"]])) for e in D if e["type"]=="way" and "geometry" in e]
hus=[p for t,p in ways if "building" in t];veier=[(t,p) for t,p in ways if "highway" in t]
