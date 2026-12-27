# hus utenfor (eller i ytterkanten av) 1960-fotoene: grunnflate fra kartet 18.5.1964 og dagens OSM-kart, høyde anslått av skyggen i 1964
import sys;sys.path.insert(0,"pil")
import json,numpy as np
from cam import z
# navn|x|y|grader|L|B|type|he|hr|vegg|tak
N="""n_sande1|-385|79|3|13|9.5|g|3.6|7.4|hvit|graa
n_sande1b|-375|89|88|7|4.5|g|2.3|3.8|rod|lysgraa
n_uthus348|-348|90|4|13.5|5.5|g|2.6|4.8|rod|graabrun
n_skur329|-329.5|81|88|6|4|g|2.2|3.6|rod|graa
n_skur311|-311|79.5|88|6|3.6|g|2.2|3.6|rod|graa
n_hvit349|-349|44|88|8|4.6|g|2.4|4|hvit|rod
n_garasje317|-317.5|38.5|-1|11|6|g|2.5|3.6|hvit|lysgraa
n_sor445|-445|4|10|10|9.5|g|4.2|7.6|hvit|graabrun
n_sor414|-414|1.5|5|14|9|g|4|7.2|hvit|lysgraa
n_sor384|-384|0|97|14.5|9|g|4|7.2|hvit|graa
n_sor363|-363|4|-5|12|9|g|3.8|7|hvit|graabrun
n_sor436|-436|-17|8|8|6|g|2.4|4|rod|graa
n_sor406|-406|-14|96|9|5|g|2.4|4|rod|graabrun
n_valm304|-304|-33|68|11|10.5|h|3.1|5.6|hvit|graa
n_279|-279.5|-45|5|11|9.5|g|4|7.4|hvit|graabrun
n_176|-176|-49|-30|8|6.5|g|2.8|5|hvit|lysgraa
n_uthus266|-266|87|4|8|5|g|2.4|4.2|rod|graabrun
n_uthus256|-256.5|80|95|7|4.6|g|2.4|4|gulbrun|graa
n_uthus95|-95|-88|57|12|6.5|g|2.6|4.8|gulbrun|graabrun
n_skur114|-114|-109|-30|4.5|3.6|g|2.1|3|rod|graa
n_pleiehjem|-345.7|-117.5|63.5|25.5|11.8|g|8.4|12.6|hvit|rod
n_g_laave|-389.5|-119|-18|44|11|g|4.4|9|rod|lysgraa
n_g_floy|-409.2|-124.7|72|13|8.5|g|3.6|6.8|rod|lysgraa
n_g_vest|-460|-109.5|85|17|8.5|g|3.6|6.6|rod|lysgraa
n_g_uthus|-373.7|-85.8|-17|23.5|10.5|g|4.2|8|rod|lysgraa
n_g_stabbur|-388|-102|-18|7|6|g|3.2|5.4|gulbrun|graa
n_f244|-244|-91|62|13.5|9.5|g|3.8|7|hvit|lysgraa
n_f207|-207.5|-105|60|12|9|g|4.6|7.8|morkrod|lysgraa
n_f252|-252|-118.5|68|14|9.5|g|3.4|6.4|morkrod|morkgraa
n_f266|-266|-138.5|69|13|9.5|g|3.6|6.6|gul|graabrun
n_f269|-269|-164|65|14|9.5|g|3.6|6.6|gul|rod
n_a229|-229|-153|57|11|8.6|g|4.6|7.8|hvit|rod
n_a211|-211|-158|57|7|4.8|g|2.4|4|gul|graa
n_a202|-202|-166.5|57|11.5|8.6|g|4.6|7.8|gul|lysgraa
n_a181|-181.5|-179.5|57|13|9|g|4.6|7.8|hvit|lysgraa
n_a147|-147|-161|57|10.5|9|g|4.4|7.8|morkrod|lysgraa
n_a122|-122|-149|57|10|5.6|g|2.6|4.6|gul|rod
n_a122b|-122|-136|57|7.5|3.4|g|2.2|3|hvit|lysgraa
n_k_skur1|80|96.6|113|11|5.5|g|2.8|5|rod|graabrun
n_k_skur2|86|82|113|14|4.4|g|2.6|4.2|rod|graabrun
n_k_bod|71.5|98|24|5.5|4.5|g|2.2|3.6|rod|graa
n_k_uthus|181.5|122|12|8.5|7.5|g|3.2|6.2|hvit|graa
n_gods|84.5|179|7|14|5|g|3|4.8|gul|graa
n_p_bod|260|114.5|65|5.5|3.8|g|2.2|3.6|rod|graa
n_v296|-296|-201|-20|14|10|g|3.4|6.6|hvit|graa
n_v316|-316|-231|47|14|9.5|g|3.6|6.8|hvit|lysgraa
n_v339|-339|-245|47|13|9.5|g|3.6|6.8|gul|lysgraa
n_v343|-343|-183|-17|14|9.5|g|3.4|6.4|hvit|graa
n_v367|-367|-179|73|15|9.5|g|3.4|6.4|gul|lysgraa
n_ved_kirken|138.7|26.9|0|14.5|9.7|h|3.6|6.6|hvit|graa
n_ved_kirken_b|152|28|90|7|3.2|g|2.3|3.6|hvit|graa
n_hall19|17|-304|57|12|9|g|3.6|7.8|hvit|graabrun
n_hall361|58.7|-339.5|-35|12|10|g|3.3|5.9|hvit|lysgraa
n_hall359|32.2|-350|55|10.5|8|g|2.9|5.4|hvit|graabrun
n_hall358|68|-381|55|13.5|9.5|h|4.6|7|hvit|graa
n_hall356|98|-401|55|11.5|8.8|g|3.9|7.3|hvit|lysgraa
n_hall354|146.5|-425|-35|8|6|g|2.9|4.8|gulbrun|lysgraa
n_hall357|91.2|-349.8|-37|12.4|10|g|3.6|6.6|hvit|lysgraa
n_hall355|133|-424|55|12.5|10|g|3.6|6.6|hvit|graabrun
n_hallhytte|50|-313|-35|8|6.5|g|2.6|4.4|brun|graabrun
n_hallgaard|-41|-361|48|12.5|8.5|g|3.2|6.6|hvit|graabrun
n_hall_laave|-25.5|-350|-42|11|9.5|g|4.8|8|ubeh|graabrun
n_hallhvit|-21|-362|-42|7|5.5|g|3|4.9|hvit|graabrun
n_hall360|-70|-399.5|48|12|9|g|3.8|7|hvit|graabrun
n_hall19_anneks|22|-294.5|-33|6|5|g|2.6|4.8|brun|graabrun
n_hall_skur1|20|-350.5|-35|5.5|4.6|g|2.3|3.7|hvit|graabrun
n_hall_skur2|62|-322|-35|6.2|3.4|g|2.3|2.6|brun|lysgraa
n_hall_skur3|89.8|-404.8|55|4.6|2.6|g|2.3|2.6|ubeh|morkgraa
n_hall_skur4|171|-400.5|-35|5.6|5|g|2.6|2.9|hvit|morkgraa
n_hall_uthus1|177|-427|55|14|9|g|3.2|6.2|gulbrun|lysgraa
n_hall_uthus2|185.5|-411.5|-35|9|6|g|3|5|gulbrun|lysgraa
n_fogd304|-417|-343|52|11.5|9.5|g|3.6|6.8|hvit|graa
n_fogd301|-368|-346|52|14|10|g|3.6|6.8|hvit|graabrun
n_fogd302|-382|-365|52|12|9|g|3.6|6.8|hvit|lysgraa
n_fogd303|-441|-427|52|12.5|9.5|g|3.6|6.8|hvit|graa
n_fogd305|-434|-363|52|12.5|9.5|g|3.6|6.8|hvit|lysgraa
n_fogd402|-402|-326|52|14.5|10|g|3.6|6.8|hvit|lysgraa
n_fogd349|-350|-328|-38|13|9.5|g|3.6|6.8|hvit|graabrun
n_fogd425|-425|-407|52|13|9.5|g|3.6|6.8|hvit|graabrun"""
# hus i ytterkanten av fotoene sto 5-10 m feil; rett plass fra 1964-kartet og OSM: navn -> x,y[,L,B]
FLYTT=dict(blodbok=(-273,66),gult_uthus=(-242.5,65),hvitgaard=(-194,65,14.5,11),bungalow=(-254.5,25),gul_valm=(-240.5,28),hvit_vest=(-218,26.5),rodt_uthus2=(-209.5,15),rodtak3=(-190,14.5),rodt_uthus=(-201.5,3.5),v_gulvilla=(-250,0),v_gulfloy=(-261.5,0),v_langhvit=(-244.5,-44),v_rodgavl=(-251.5,-56.5),v_hvitlite=(-288.5,26.5,10,9),hvit_nv=(-342.5,72.5),hvit_nv2=(-313,70),floy=(-134.5,61,13,5.5))
UTE={"hvitgaard_b","brunt"}   # samme hus som hvitgaard; brunt er Solbakken og tegnes for seg
def nye():
    R=[]
    for l in N.split("\n"):
        n,x,y,t,L,B,ty,he,hr,v,k=l.split("|");x,y,t,L,B,he,hr=map(float,(x,y,t,L,B,he,hr))
        c,s=np.cos(np.radians(t)),np.sin(np.radians(t));h=[z(x+c*a*L/2-s*b*B/2,y+s*a*L/2+c*b*B/2)[0] for a in(-1,0,1) for b in(-1,0,1)]
        R.append(dict(navn=n,typ=ty,vegg=v,tak=k,q=[x,y,round(float(np.radians(t)),4),L,B,round(float(np.mean(h)*.6+max(h)*.4)+.15,2),he,hr]))
    return R
def flytt(r):
    if r["navn"] in FLYTT:
        f=FLYTT[r["navn"]];q=list(r["q"]);dz=float(q[5]-z(q[0],q[1])[0])
        q=[float(v) for v in q];q[0],q[1]=f[0],f[1]
        if len(f)>2:
            q[3],q[4]=f[2],f[3]
            if r["navn"]=="v_hvitlite":q[2]=0.09;q[6],q[7]=4.2,7.6
        q[5]=round(float(z(q[0],q[1])[0])+min(.4,max(.05,dz)),2);r=dict(r,q=q)
    return r
if __name__=="__main__":
    a=[r for r in json.load(open("pil/hus.json")) if r["navn"] not in UTE];g=lambda d:float(np.radians(d));SP=[dict(navn="herredshuset",typ="h",vegg="hvit",tak="graa",q=[-259.7,-269.2,g(-63.5),33.5,14.5,33.9,6.6,9.5]),*[dict(navn=n,typ=ty,vegg=v,tak=k,q=[x,y,g(t),L,B,round(float(z(*zp)[0])+.2,2),he,hr]) for n,ty,v,k,x,y,t,L,B,zp,he,hr in(
       ("solbakken","h","rod","rodbrun",41.05,36.4,18.6,9.2,12.5,(41,30),6.0,8.6),("solbakken_b","g","rod","rodbrun",33.0,31.5,18.6,4.9,7.85,(41,30),3.1,5.6),
       ("vassbaann","h","hvit","graa",101.7,74.9,25.5,20.6,9.9,(103,69),3.1,7.3),("vassbaann_laave","g","rod","graabrun",90,118,23.5,31,13.5,(98,113),6.2,11.8),
       ("vadlatun","h","hvit","graa",155.7,117.3,17.4,21.4,10,(157,112),4.35,8.7),("prest_hus","g","hvit","lysgraa",325.5,79,65,17.5,9,(329,77),5.6,9.3),
       ("prest_lang","g","hvit","rodbrun",314,95.4,-25,24,8.6,(316,101),3.3,6.9),("prest_laave","g","rod","rodbrun",320,130,-25,38,15.5,(325,136),6.6,12.6),
       ("kiosk","g","gul","rod",-141,-211,-40,5.6,4.2,(-141,-211),2.35,3.3))],
     dict(navn="stasjon",typ="g",vegg="rod",tak="graa",q=[223.2,182,g(8.4),13.4,8.6,27.15,5,9]),dict(navn="stasjon_b",typ="g",vegg="rod",tak="graa",q=[209.6,179.9,g(8.4),12.3,5.3,27.15,3,5.3])];H=SP[0]
    json.dump([flytt(r) for r in a]+nye()+SP,open("pil/hus_alle.json","w"));json.dump(SP,open("pil/spes.json","w"));print(len(a),len(nye()),[ (r["navn"],r["q"][:2]) for r in a if r["navn"] in("hvit_nv","hvit_nv2")])
    x,y,t=H["q"][:3];c,s=np.cos(t),np.sin(t)
    print("terreng ved herredshuset:",{k:round(float(z(x+c*a*17.5-s*b*8,y+s*a*17.5+c*b*8)[0]),1) for k,a,b in(("SØ-øst",1,1),("SØ-vest",1,-1),("NV-øst",-1,1),("NV-vest",-1,-1),("inngang",.35,1.1))})
