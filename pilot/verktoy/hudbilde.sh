# bilder av toppstripa: flere størrelser, åpen meny, hjelpetekst og berøring
S=$(pwd -W); V=D:/Development/Sources/Borre3D/pilot/index.html
python - <<'P'
V="D:/Development/Sources/Borre3D/pilot/index.html";h=open(V,encoding="utf8").read()
J=lambda js:h.replace("</body>","<script>const v=setInterval(()=>{if(window.pilot){clearInterval(v);"+js+"}},100)</script></body>")
open("pil/hm.html","w",encoding="utf8").write(J("document.querySelector('#stb').click()"))
open("pil/ht.html","w",encoding="utf8").write(J("").replace("@media(hover:hover){.ik:hover span","@media(hover:hover){#flb span,.ik:hover span").replace("<body>","<body>").replace(".ik:first-child:hover span",".ik:first-child:hover span"))
open("pil/hb.html","w",encoding="utf8").write(J("").replace("@media(hover:none)","@media all").replace("@media(pointer:coarse)","@media all"))
P
sk(){ timeout 60 "/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --user-data-dir="$S/chr_$1" --use-angle=d3d11 --window-size=$3 --virtual-time-budget=9000 --enable-logging=stderr --screenshot="$S/pil/sk_$1.png" "file:///$2" 2>&1 | grep -E "Uncaught|SyntaxError"; }
sk h1 "$V#krysset" 1440,800 & sk h2 "$S/pil/hm.html?kl=21.2#stasjonen" 1440,800 & sk h3 "$S/pil/ht.html?kl=19#portalen" 1000,700 & wait
sk h4 "$S/pil/hb.html?kl=5.6#krysset" 520,860 & sk h5 "$S/pil/ht.html?kl=12#kirken" 1920,1000 & wait
ve/Scripts/python - <<'P'
import cv2,numpy as np
L=lambda n:cv2.imread(f"pil/sk_{n}.png")
a=np.vstack([L("h1")[:330],L("h2")[:620]]);b,c=L("h3")[:,:1000],L("h4")[:,:430 if 0 else 520]
m=np.zeros((860,1530,3),np.uint8);m[:b.shape[0],:b.shape[1]]=b[:860];m[:min(860,c.shape[0]),1005:1005+c.shape[1]]=c[:860]
W=1530;p=lambda q:cv2.copyMakeBorder(q,0,0,0,W-q.shape[1],0);d=cv2.resize(L("h5")[:300],(W,239),interpolation=3)
cv2.imwrite("pil/ark.jpg",np.vstack([p(a),d,m]),[1,93])
P
