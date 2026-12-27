# skudd.sh navn hash [ekstra js-pose]
S="C:/Users/kjell/AppData/Local/Temp/claude/s/998855102017/scratchpad"
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --user-data-dir="$S/chr_$1" --enable-unsafe-swiftshader --use-angle=d3d11 --window-size=${3:-1400,800} --virtual-time-budget=9000 --enable-logging=stderr --v=0 --screenshot="$S/pil/sk_$1.png" "file:///D:/Development/Sources/Borre3D/pilot/index.html${KL:+?kl=$KL}#$2" 2>&1 | grep -iE "console|error:" | grep -viE "gcm|usb|registration" | cut -c1-300 | head -${4:-6}
