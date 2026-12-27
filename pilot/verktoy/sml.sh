S="C:/Users/kjell/AppData/Local/Temp/claude/s/998855102017/scratchpad"
ve/Scripts/python sml.py
for n in 1 2; do (timeout 80 "/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --user-data-dir="$S/chr_k$n" --use-angle=d3d11 --hide-scrollbars --window-size=2000,1600 --virtual-time-budget=9000 --screenshot="$S/pil/mod$n.png" "file:///$S/pil/kam$n.html#flyfoto" >/dev/null 2>&1)& done; wait
ve/Scripts/python - <<'P'
import cv2,json,numpy as np,sys
sys.path.insert(0,"pil")
from rekt import foto
for n in(1,2):
    k=json.load(open(f"pil/kam{n}.json"));m=cv2.imread(f"pil/mod{n}.png");h,w=m.shape[:2];s=min(w/(2*k["hw"]),h/(2*k["hh"]))
    x0=w/2-k["cx"]*s;y0=h/2-k["cy"]*s;im=foto(str(2593+n));f=cv2.resize(im,(int(k["W"]*s),int(k["H"]*s)),interpolation=3)
    a,b=int(round(x0)),int(round(y0));H,W=f.shape[:2];aa,bb=max(a,0),max(b,0);mm=m[bb:b+H,aa:a+W];f=f[bb-b:bb-b+mm.shape[0],aa-a:aa-a+mm.shape[1]]
    cv2.imwrite(f"pil/par{n}_m.png",mm);cv2.imwrite(f"pil/par{n}_f.png",f);json.dump(dict(s=s),open(f"pil/par{n}.json","w"));print(n,s,mm.shape)
    cv2.imwrite(f"pil/par{n}.jpg",np.vstack([f,mm]),[1,88])
P
