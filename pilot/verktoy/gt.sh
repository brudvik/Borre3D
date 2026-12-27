S="C:/Users/kjell/AppData/Local/Temp/claude/s/998855102017/scratchpad"
node --check /d/Development/Sources/Borre3D/pilot/kilde/kode.js || exit 1
kj(){ : >hh/test_$1.log; timeout $2 "/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --user-data-dir="$S/chr_t$1" --use-angle=d3d11 --window-size=${3:-1920,1080} --remote-debugging-port=0 --enable-logging=stderr --v=0 "file:///$S/pil/test_$1.html" >hh/test_$1.log 2>&1 & local p=$!; while kill -0 $p 2>/dev/null; do sleep 1; grep -aqE "SLUTT|Uncaught" hh/test_$1.log && { sleep .5; kill $p; break; }; done; wait $p 2>/dev/null; }
python gtest.py
for n in ${N:-a b d e f h}; do kj $n 75 800,450 & done; wait
[ -z "$UTENC" ] && kj c 45
for n in ${N:-a b d e f h} c; do echo "== $n"; grep -aoE "(STEDER|GANG|MURTEST|FPS|FEIL|SLUTT|KLIKK|HUD|IVEIEN|FLY |Uncaught)[^\"]*" hh/test_$n.log; done
