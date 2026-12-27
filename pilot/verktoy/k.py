import sys;sys.path.insert(0,"pil")
import numpy as np,pyproj
from PIL import Image
from scipy.ndimage import map_coordinates
R="D:/Development/Sources/Borre3D/research/02_fritt_med_kreditering_CC-BY/kartverket_terreng/"
t=pyproj.Transformer.from_crs(25833,25832,always_xy=True)
gx,gy=np.meshgrid(np.arange(60,122,2.),np.arange(12,-26,-2.));e,n=t.transform(gx+242100,gy+6591430)
h=[map_coordinates(np.array(Image.open(R+k+"1_samlet_utm32_581000_6581500_4000x4000.tif")),[6585499.5-n,e-581000.5],order=1) for k in("dom","dtm")]
print("x   "+" ".join(f"{int(x):3}" for x in gx[0]))
for i,r in enumerate(h[0]-h[1]):print(f"{int(gy[i,0]):4}"," ".join(f"{v:3.0f}" for v in r))
