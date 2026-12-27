python - <<'P'
s=open("kode_mal.js",encoding="utf8").read().replace("/*NYBYGG*/",open("nybygg.js",encoding="utf8").read()).replace("/*SKARP*/",open("skarp.js",encoding="utf8").read()).replace("/*JERNBANE*/",open("jernbane.js",encoding="utf8").read()).replace("/*KLIKK*/",open("klikk.js",encoding="utf8").read());open("D:/Development/Sources/Borre3D/pilot/kilde/kode.js","w",encoding="utf8").write(s)
P
cp mal_ny.html /d/Development/Sources/Borre3D/pilot/kilde/mal.html
bash bygg.sh
for h in "$@"; do timeout 90 bash skudd.sh $h $h 1300,760 40 | grep -E "CONSOLE|ERROR: 0" & done; wait
ve/Scripts/python - "$@" <<'P'
import cv2,sys,numpy as np
a=[cv2.resize(cv2.imread(f"pil/sk_{n}.png"),(1000,585),interpolation=3) for n in sys.argv[1:]]
if len(a)%2:a.append(a[0]*0)
cv2.imwrite("pil/ark.jpg",np.vstack([np.hstack(a[k:k+2]) for k in range(0,len(a),2)]),[1,88])
P
