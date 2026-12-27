"""Setter sammen kilde/ til én frittstående index.html."""
import json,base64,pathlib
K=pathlib.Path(__file__).parent;D=K/"data"
b=lambda n:"data:image/jpeg;base64,"+base64.b64encode((D/n).read_bytes()).decode()
d=dict(scene=json.loads((D/"scene.json").read_text(encoding="utf8")),atlas=json.loads((D/"hus2.json").read_text(encoding="utf8")),bakke=b("bakke.jpg"),ytre=b("ytre.jpg"),atlasbilde=b("atlas.jpg"),foto=b("foto.jpg"),stotte=b("stotte.jpg"),veimaske=b("veimaske.jpg"),glod=b("glod.jpg"),kirkeglass=b("kirkeglass.jpg"),park=b("park.jpg"),parkmaske=b("parkmaske.jpg"),vidde=b("vidde.jpg"),register=json.loads((D/"husregister.json").read_text(encoding="utf8")))
h=(K/"mal.html").read_text(encoding="utf8").replace("/*THREE*/",(K/"three.min.js").read_text(encoding="utf8")).replace("/*DATA*/null",json.dumps(d,ensure_ascii=False,separators=(",",":"))).replace("/*KODE*/",(K/"fx.js").read_text(encoding="utf8")+(K/"kode.js").read_text(encoding="utf8"))
(K.parent/"index.html").write_text(h,encoding="utf8");print(len(h)//1024,"KB")
