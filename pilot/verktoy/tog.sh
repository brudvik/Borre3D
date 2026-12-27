# henter togets plass fra modellen til pil/tog.json
python - <<'P'
s=open("D:/Development/Sources/Borre3D/pilot/index.html",encoding="utf8").read();i=s.rindex("</body>") if "</body>" in s else len(s)
open("ref/tb.html","w",encoding="utf8").write(s[:i]+'<script>const tv=setInterval(()=>{if(window.togboks&&window.pilot){clearInterval(tv);console.log("TOG"+JSON.stringify(togboks.map(b=>b.map(v=>+v.toFixed(3))))+"TOG")}},200)</script>'+s[i:])
P
timeout 60 "/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --user-data-dir="$PWD/chr_tb" --use-angle=d3d11 --window-size=600,400 --virtual-time-budget=9000 --enable-logging=stderr --v=0 --screenshot="$PWD/ref/tb.png" "file:///$(cygpath -m "$PWD")/ref/tb.html#toget" 2>&1 | grep -oE "TOG\[.*\]TOG" | head -1 | sed 's/TOG//g' > pil/tog_ny.json; [ -s pil/tog_ny.json ] && mv pil/tog_ny.json pil/tog.json; cat pil/tog.json
