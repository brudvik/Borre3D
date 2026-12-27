// ---------- husene tegnet skarpt: vegger, vinduer, dører, listverk og tak som geometri. Plass, mål og farger er lest av flyfotoene fra 1960
const FEL=new Map; // én samling per rute i terrenget, så det blir få tegnekall
const felles=(x,y)=>{const k=Math.floor(x/260)+','+Math.floor(y/260);if(!FEL.has(k))FEL.set(k,new Map);return FEL.get(k)};
const tomFelles=()=>{for(const K of FEL.values())for(const[ma,l]of K){let n=0;for(const g of l)n+=g.attributes.position.count;const p=new Float32Array(n*3),q=new Float32Array(n*3),u=new Float32Array(n*2);let i=0;for(const g of l){p.set(g.attributes.position.array,i*3);q.set(g.attributes.normal.array,i*3);if(g.attributes.uv)u.set(g.attributes.uv.array,i*2);i+=g.attributes.position.count}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));legg(g,ma,!ma.userData.flat&&!ma.userData.rute)}FEL.clear()};
// kode, plass 0-1 fra venstre sett utenfra, underkant, [bredde, høyde, farge]
// T krysspost, t liten krysspost, S småruter, F to fag, G tre fag, K kjellervindu, k lite vindu, D dør, B bislag, P åpent inngangsparti, L hvit låvedør, X farget felt, O åpning
const SP={
 // husene sør for bygda: Widerøes skråfoto 128834 fra 24. juni 1959
 n_hall_laave:{g:[['X',.3,.1,1.9,2.6,'#e4e0d4'],['X',.68,.1,1.2,2.2,'#e4e0d4'],['X',.38,3.4,.6,1.7,'#e4e0d4'],['X',.62,3.4,.6,1.7,'#e4e0d4']]},n_hall_skur3:{l:[['L',.5,.1,1.2,1.9]]},n_hall_skur4:{l:[['K',.5,1.4,1.4,.7]]},

 rodtak:{g:[['T',.5,3.75],['k',.18,4.1],['k',.85,4.1],['T',.28,1]]},villa_valm:{g:[['T',.76,3.8],['T',.76,1.05],['T',.27,3.8],['T',.27,1.05]],l:[['T',.13,3.8],['T',.5,3.8],['T',.87,3.8],['T',.13,1.05],['P',.42,.2],['T',.87,1.05]]},
 rodtak2:{g:[['T',.58,1.6]]},hvitgaard:{g:[['T',.4,4],['T',.57,4],['k',.24,4.2],['k',.78,4.2],['T',.27,1],['T',.75,1]]},vaaning:{g:[['T',.41,4.3],['T',.57,4.3],['k',.2,4.4],['k',.8,4.4],['T',.25,1],['T',.74,1]]},
 laave1:{l:[['L',.52,.1,2.1,2.5],['L',.94,.1,1.3,2.4],['k',.3,2.6]],g:[['L',.37,.1,2.3,2.9],['X',.3,2.4,.4,.35,'#7d3330'],['X',.44,2.4,.4,.35,'#7d3330'],['X',.49,4.7,.6,.7,'#e9e6db'],['X',.78,3,.6,.8,'#e9e6db']]},
 laave2:{l:[['L',.29,.6,2.5,2.9],['X',.13,3,.5,.7,'#e9e6db'],['X',.455,3,.5,.6,'#e9e6db'],['X',.62,3,.6,.6,'#e9e6db'],['X',.86,3,.5,.7,'#e9e6db']],g:[['L',.31,1.7,.7,1.1],['X',.56,3.3,.6,.7,'#e9e6db']]},
 laave_ost:{g:[['T',.74,2.7],['L',.35,.1,2.2,2.5]]},bod1:{g:[['k',.5,3.7,1.2,.5],['D',.4,.1]]},bod2:{l:[['L',.5,.1,1.8,2]]},
 dragevilla:{l:[['P',.33,.2],['F',.75,.95,1.3,1.2]],g:[['T',.35,4.1],['T',.62,4.1],['T',.2,1],['T',.5,1],['T',.8,1]]},hvit_ark:{g:[['T',.28,4.2],['T',.74,4.2],['T',.72,1],['T',.27,1]]},sveitser:{l:[['T',.15,1],['P',.5,.2],['T',.85,1]]},
 lite_hvitt:{g:[['T',.26,1.5],['T',.74,1.5]]},hvit_vest:{g:[['T',.28,4],['T',.68,4],['T',.24,1.05],['T',.72,1.05]],l:[['T',.15,1.1],['B',.45,.2],['T',.8,1.1]]},gul_valm:{l:[['F',.37,3.5],['F',.8,3.5],['K',.17,1.5,.6,.6],['F',.38,1.1],['F',.82,1.1]],g:[['F',.25,3.5],['F',.86,3.5],['F',.25,1.1],['F',.87,1.1]]},
 bungalow:{l:[['G2',.3,.05,2.2,2]],g:[['F',.45,1]]},rodtak3:{g:[['T',.55,3.3],['T',.28,.95],['T',.75,.95]]},rodt_uthus:{l:[['D',.7,.1],['k',.3,1.3]]},rodt_uthus2:{l:[['X',.23,1,.9,1.2,'#e9e6db'],['F',.88,1,.8,.9]]},
 hvit_nv:{l:[['F',.25,2.9],['F',.77,2.9],['F',.25,.9],['D',.6,.1]],g:[['F',.52,4.6,.9,1.1],['F',.28,1.2],['F',.75,1.2]]},gult_uthus:{g:[['F',.52,4.2,.9,1.2],['F',.24,1.2],['F',.82,1.2]],l:[['D',.3,.1],['F',.82,1.3]]},
 sor1:{l:[['F',.27,1.15],['F',.72,1.15]]},vei1:{l:[['Y',.28,4.45,.62,1.1],['Y',.485,4.45,.62,1.1],['Y',.71,4.45,.62,1.1],['T',.16,1.1,1.4,1.7],['T',.5,1.1,1.4,1.7],['T',.81,1.1,1.4,1.7],['K',.52,.1],['K',.72,.1]],g:[['T',.29,1],['T',.73,1],['T',.3,4.35,.95,1.45],['T',.68,4.35,.95,1.45],['k',.5,6.9]]},vei2:{l:[['K',.15,3,1,.5],['T',.5,3.2],['T',.5,.95],['B',.82,.2]]},
 toetasjes:{l:[['G',.1,4.3,1.8,1.35],['F',.36,4.4],['D',.53,3.5],['F',.73,4.4],['F',.9,4.3],['F',.34,1.3],['D',.53,.2],['F',.72,1.3],['K',.27,.25],['K',.68,.25],['A',.53,3.32,2.3,1.1],['R',.14,3.32,3.4,1.2]]},
 garasje:{g:[['X',.25,.05,1.15,2.1,'#7d2f35'],['O',.52,.05,1.2,2.1],['X',.8,.05,1.1,2.1,'#b9873a']]},stikk1:{l:[['G',.24,1.6],['G',.74,1.6],['K',.22,.15],['K',.73,.15]],g:[['F',.3,1.5],['F',.72,1.5],['F',.5,4.4,1.2,1.1]]},stikk_gar:{g:[['F',.5,2.15,1.1,.5],['G2',.47,.05,1.5,1.8]]},
 v_langtak:{l:[['k',.25,.7],['k',.5,.7],['k',.75,.7],['D',.38,-.1]],g:[['L',.5,0,2.2,2.2]]},v_gulvilla:{l:[['T',.27,3.5],['T',.82,3.5],['T',.13,1],['B',.29,.2],['T',.45,1],['T',.82,1]],g:[['T',.24,3.7],['T',.76,3.7],['T',.26,1],['T',.77,1]]},
 v_rodgavl:{g:[['F',.49,3.6,1.1,1.4],['F',.69,3.6,.7,1.4],['F',.4,1.4,1.2,.9],['D',.67,.1]],l:[['F',.2,1.1],['F',.5,1.1],['F',.8,1.1]]},v_rodlite:{l:[['F',.34,.8,.9,.8],['F',.82,.8,.9,.8]]},v_hvitlite:{g:[['K',.6,5.2,.6,.7],['T',.3,3.4],['T',.3,1],['T',.72,1]]},
 v_gulvest:{g:[['F',.25,4.3],['F',.74,4.3],['K',.5,4.9,.7,.5],['K',.5,2.6,.6,.6],['D',.7,.3],['K',.47,.2,.5,.4]]},v_villa:{l:[['S',.16,4.4,1.5,1.7],['S',.5,4.4,1.5,1.7],['S',.86,4.4,1.5,1.7],['V',.16,.2],['S',.5,1.2,1.7,1.8],['S',.86,1.2,1.7,1.8]],g:[['S',.42,4.4,1.3,1.7],['S',.42,1.2,1.3,1.8]]},
 v_verksted:{l:[['X',.61,.1,2.4,2.2,'#8a5240'],['X',.88,.05,3.4,2.95,'#7b3034'],['O',.12,.1,2.7,2.5],['F',.4,1.1,1,1.2],['F',.79,1.2,.9,1.2],['F',.92,1.2,.9,1.2]]},v_rodskjul:{l:[['L',.52,.1,1.4,2]]},
 v_liten:{l:[['F',.18,1.2],['F',.57,1.2],['F',.85,1.2]],li:'#c99c4e'},v_sorhus:{l:[['G',.2,4.5,1.9,1.3],['F',.56,4.5],['F',.86,4.5],['D',.12,.5],['G',.26,1.6,1.8,1.3],['F',.56,1.7],['F',.86,1.7],['K',.25,.1],['K',.55,.1],['K',.87,.1]],g:[['F',.22,1.6],['F',.75,1.6],['D',.68,3.5],['F',.25,4.4],['R',.42,3.35,4.6,1.2,1]]},
 v_ark:{l:[['G',.44,.9,2,1.3],['D',.62,.2],['F',.83,1.5]]},v_lyshus:{l:[['G',.22,1.7,1.8,1.3],['D',.39,.6],['F',.8,1.8],['K',.78,.1]]},v_gult:{l:[['G',.3,1.7,1.9,1.2],['F',.78,1.8],['K',.2,.1],['K',.75,.1]],g:[['F',.28,1.7],['F',.72,1.7],['F',.5,4.8]]},
 v_mansard:{l:[['F',.24,1.4,1.3,1.3],['F',.8,1.4,1.3,1.3]],g:[['F',.3,1.3,1.2,1.2],['F',.72,1.3,1.2,1.2],['F',.5,4.4,1.3,1.2]],li:'#7d3a30'},v_mansbod:{l:[['D',.78,.1,.8,1.9]],g:[['k',.5,1.4]]},v_gulskjul:{g:[['X',.5,.05,1.7,2,'#c29039']],l:[['O',.38,.1,.9,2]]},
 v_bunga:{l:[['F',.45,2,1.9,1.4],['D',.3,1.3],['F',.86,2,1.2,1.2],['W',.36,.1,6.6,1.2],['K',.8,.3]],g:[['F',.78,2,1.2,1.2],['F',.3,2,1.4,1.2],['K',.3,.3]]}};
const GML=/^(rodtak\d?|villa_valm|hvitgaard|vaaning|floy|dragevilla|sveitser|hvit_ark|lite_hvitt|hvit_vest|blodbok|hvit_nv2?|vei[12]|hjorne|stor[12]|langhus|sor[1-4]|v_gulvilla|v_gulfloy|v_rodgavl|v_villa|v_hvitlite|v_langhvit|n_ved_kirken|n_sande1|n_k_uthus|graatt|n_hallgaard|n_hallhvit|n_hall19)$/;
const BOD=/uthus|bod|skur|skjul|garasje|laave|rodlite|gods|stabbur|n_g_|anneks|bungalow|sorgar|stikk_gar|ved_kirken_b|hvit349|n_a122b|v_langtak|verksted|sor4[03]6|sande1b/;
const VF={hvit:['#e6e3d8','#e2dfd2','#e8e6de'],gul:['#e2cf9c','#ddc88f','#e6d6ab'],rod:['#87403a','#7f3a35'],gulbrun:['#a87f49'],brun:['#4a3427'],ubeh:['#8b867c'],morkrod:['#512c30'],rodhvit:['#e4e0d4']},TF={rodbrun:'#855f55',rod:'#a9654f',graa:'#75736f',graabrun:'#776a60',lysgraa:'#a9a69c',morkgraa:'#55504f',gronn:'#7d8c78'};
function skarp(h){const[x,y,t,L,B,zb,he,hr]=h.q,n=h.navn,b=samler(x,y,zb,t,felles(x,y)),bod=BOD.test(n),gml=GML.test(n),hl=h.typ=='h',mans=n=='v_mansard',sp=SP[n]||{},hs=[...n].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>0,w=B/2,sl=(hr-he)/w,OV=bod?.35:.5;
 const staa=/^(rod|morkrod|gulbrun|brun|ubeh)$/.test(h.vegg)||(!gml&&!bod&&hs%3==0),pal=VF[h.vegg],vm=M(pal[hs%pal.length],{kind:staa?1:2,side:2}),tk=M(TF[h.tak],{kind:3,side:2}),hv='#f0eee5',li=M(h.vegg=='morkrod'?'#d9cfbd':hv),ram=M(sp.li||hv),mur=M(gml?'#8b8880':'#a3a098',{kind:4}),mo=M('#24262a'),st=M('#98958c',{kind:4}),dorf=['#6b3a2c','#4a5a4c','#7a5232','#3f5468','#8a6a3c'];for(const m of[li,ram])m.userData.flat=1;
 const s0=-h.b,a0=h.a,fot=bod?.08:gml?.25:.38;
 // tverrsnittet av gavlen: [z, høyde]
 const top=mans?[[w,he-.6],[w*.7,he+(hr-he)*.62],[0,hr],[-w*.7,he+(hr-he)*.62],[-w,he-.6]]:[[w,he],[0,hr],[-w,he]],hy=mans?he-.6:he;
 const hvd=z=>{const q=Math.abs(z);if(hl)return he;for(let i=0;i<top.length-1;i++){const[a,c]=[top[i],top[i+1]];if(q<=a[0]&&q>=c[0])return a[1]+(c[1]-a[1])*(a[0]-q)/(a[0]-c[0])}return he};
 for(const s of[-1,1])b.flate(vm,[-L/2,0,s*w],[L/2,0,s*w],[L/2,hy,s*w],[-L/2,hy,s*w]);
 for(const s of[-1,1])hl?b.flate(vm,[s*L/2,0,-w],[s*L/2,0,w],[s*L/2,he,w],[s*L/2,he,-w]):b.flate(vm,[s*L/2,0,-w],[s*L/2,0,w],...top.map(([z,Y])=>[s*L/2,Y,z]));
 b.bx(L+.1,1.4+fot,B+.1,mur,0,-1.4,0);if(!bod)b.bx(L+.14,.05,B+.14,li,0,fot,0);
 // tak med tykkelse, takrenner, vindskier og møne
 const un=M('#5b534b');
 if(hl){const r=Math.max(.4,(L-B)/2),Lx=L/2+OV,Bz=w+OV,y0=he-OV*sl*.6+.06;for(const q of[-1,1]){b.flate(tk,[-Lx,y0,q*Bz],[Lx,y0,q*Bz],[r,hr+.1,0],[-r,hr+.1,0]);b.flate(tk,[q*Lx,y0,-Bz],[q*Lx,y0,Bz],[q*r,hr+.1,0]);b.bx(2*Lx,.16,.06,li,0,y0-.17,q*Bz);b.bx(.06,.16,2*Bz,li,q*Lx,y0-.17,0);b.bx(2*Lx,.09,.11,un,0,y0-.1,q*(Bz+.07))}b.bx(2*Lx-.1,.04,2*Bz-.1,li,0,y0-.16,0);b.bx(2*r+.2,.1,.24,tk,0,hr+.06,0)}
 else{const T=top.map(q=>[...q]);{const[a,c]=[T[0],T[1]],k=(c[1]-a[1])/(a[0]-c[0]);T[0]=[w+OV,a[1]-OV*k];T[T.length-1]=[-w-OV,a[1]-OV*k]}
  const OP=n=='vei1'?[-.35*L,.35*L,6.45]:0;
  for(let i=0;i<T.length-1;i++){const[a,c]=[T[i],T[i+1]],X=L/2+OV;for(const[p,q]of OP&&(i==0?1:-1)==s0?[[-X,OP[0]],[OP[1],X]]:[[-X,X]])for(const[o,m]of[[.13,tk],[.02,un]])b.flate(m,[p,a[1]+o,a[0]],[q,a[1]+o,a[0]],[q,c[1]+o,c[0]],[p,c[1]+o,c[0]]);
   for(const e of[-1,1]){const l=Math.hypot(a[0]-c[0],a[1]-c[1]),an=Math.atan2(a[1]-c[1],a[0]-c[0]);b.bx(.05,.2,l+.06,li,e*X,(a[1]+c[1])/2-.05,(a[0]+c[0])/2,-an)}}
  if(OP){const[p,q,E]=OP,Z=o=>s0*o,k=(hr-E)/w,yk=E-OV*k;b.flate(vm,[p,he-.1,Z(w)],[q,he-.1,Z(w)],[q,E,Z(w)],[p,E,Z(w)]);
   for(const X of OP.slice(0,2)){b.flate(vm,[X,he-.1,Z(w)],[X,E,Z(w)],[X,hr,0]);const l=Math.hypot(w+OV,hr-yk),an=Math.atan2(hr-yk,w+OV);b.bx(.06,.24,l,li,X+(X<0?-.1:.1),(yk+hr)/2-.03,Z((w+OV)/2),s0*an)}
   for(const[o,m]of[[.14,tk],[.03,un]])b.flate(m,[p-.1,yk+o,Z(w+OV)],[q+.1,yk+o,Z(w+OV)],[q+.1,hr+o,0],[p-.1,hr+o,0]);b.bx(q-p+.2,.15,.04,li,0,yk-.03,Z(w+OV));b.bx(q-p+.2,.09,.11,un,0,yk+.02,Z(w+OV+.07))}
  for(const e of[-1,1]){const Y=T[0][1],Z=w+OV;if(OP&&e==s0)for(const f of[-1,1]){const l=L/2+OV-OP[1];b.bx(l,.15,.04,li,f*(OP[1]+l/2),Y-.03,e*Z);b.bx(l,.09,.11,un,f*(OP[1]+l/2),Y+.02,e*(Z+.07))}else b.bx(L+2*OV,.15,.04,li,0,Y-.03,e*Z);if(!bod){if(!(OP&&e==s0))b.bx(L+2*OV,.09,.11,un,0,Y+.02,e*(Z+.07));for(const f of[-1,1])b.bx(.07,Y-.1,.07,un,f*(L/2-.05),.1,e*(w+.05))}}b.bx(L+2*OV,.09,.24,tk,0,hr+.08,0)}
 // hjørnebord, gesimsbånd og belistning
 if(!bod&&(gml||hs%2)||/laave|n_g_/.test(n))for(const e of[-1,1])for(const f of[-1,1]){b.bx(.16,hy-fot,.05,li,e*(L/2-.05),fot,f*(w+.02));b.bx(.05,hl?he-fot:hvd(w-.1)-fot,.16,li,e*(L/2+.02),fot,f*(w-.05))}
 if(gml&&he>4.2&&!hl){for(const e of[-1,1]){b.bx(L,.16,.05,li,0,3.05,e*(w+.02));b.bx(.05,.16,B,li,e*(L/2+.02),3.05,0)}}
 if(gml&&!hl&&hr-he>2.3&&!/stor|langhus|hjorne|graatt/.test(n))for(const e of[-1,1]){const X=e*(L/2+OV-.04),Y=hr-1;b.bx(.06,.1,2/sl*.98,li,X,Y,0);b.bx(.06,1,.1,li,X,Y,0);for(const f of[-1,1])b.bx(.05,.08,1.05,li,X,Y+.32,f*.42,f*.62)}
 // vindu og dør: d er 'l' (langvegg) eller 'g' (gavl), s er siden
 const el=(d,s,u,W,H,D,ma,Y,o)=>d=='l'?b.bx(W,H,D,ma,s*(u-.5)*L,Y,s*(w+o)):b.bx(D,H,W,ma,s*(L/2+o),Y,-s*(u-.5)*B);
 const V1={Y:[.62,1.1],T:[1,1.5],t:[.7,1],S:[1.1,1.5],F:[1.25,1.2],G:[1.9,1.25],K:[.75,.4],k:[.5,.5]};
 const sett=(d,s,[k,u,Y,W,H,f])=>{const M_=d=='l'?L:B,e=(W2,H2,D,ma,dx,Y2,o)=>el(d,s,u+dx/M_,W2,H2,D,ma,Y2,o);
  if(V1[k]){W=W||V1[k][0];H=H||V1[k][1];const br=k=='K'||k=='k'?.07:.12;e(W+2*br,H+2*br,.06,ram,0,Y-br,.03);e(W,H,.05,rute(),0,Y,.05);const p=(a,c,g,j)=>e(g,j,.05,ram,a,c,.062);
   if(k=='T'||k=='t'){p(0,Y,.07,H);p(0,Y+H*.66,W,.06);e(W+.36,.06,.16,ram,0,Y+H+br,.07)}else if(k=='S'){p(0,Y,.07,H);for(const q of[-1,1])p(q*W/4,Y,.035,H);p(0,Y+H*.62,W,.05);p(0,Y+H*.81,W,.03);e(W+.36,.06,.16,ram,0,Y+H+br,.07)}else if(k=='F')p(0,Y,.08,H);else if(k=='Y'){p(0,Y+H*.62,W,.05);for(const q of[-1,1]){const m=M('#8e9990');e(.4,H+.1,.05,m,q*(W/2+.36),Y-.05,.04);for(let i=1;i<7;i++)e(.32,.025,.02,ram,q*(W/2+.36),Y+i*H/7,.07)}}else if(k=='G'){p(-W/6-.04,Y,.08,H);p(W/6+.04,Y,.08,H)}else if(k=='k')p(0,Y,.05,H);
   if(k!='K')e(W+.34,.05,.17,ram,0,Y-br-.03,.08);if(k!='K'&&!bod)for(const q of[-1,1])e(W*.17,H-.04,.02,M('#efeadb'),q*W*.4,Y+.02,.052)}
  else if(k=='D'){W=W||.95;H=H||2.05;const c=M(dorf[hs%5]);e(W+.24,H+.12,.06,ram,0,Y,.03);e(W,H,.05,c,0,Y,.05);if(!bod){e(W*.62,H*.3,.04,rute(),0,Y+H*.58,.062);e(W*.62,H*.32,.02,M('#2f2a26'),0,Y+H*.14,.075);if(Y<2){e(W+.9,.08,.9,li,0,Y+H+.25,.45);for(let i=0;i<Math.max(1,Math.round(Y/.19));i++)e(W+.7,Y-i*.19,.36,st,0,0,.5+i*.32)}}e(.05,.05,.07,M('#b7a26a'),W*.4,Y+1,.08)}
  else if(k=='B'){const D=1.35,G=2;for(const q of[-1,1]){e(.08,2.35,D,vm,q*G/2,Y,D/2)}e(G,2.35,.08,vm,0,Y,D);e(1.2,2.2,.05,ram,0,Y,D+.05);e(.95,2.05,.05,M(dorf[hs%5]),0,Y,D+.075);e(.6,.7,.04,rute(),0,Y+1.15,D+.09);tak2(d,s,u,G/2+.25,D+.35,Y+2.3,.95);e(1.7,Y+.02,.8,st,0,0,D+.4);b.stopp(...plass(d,s,u,D/2),d=='l'?G/2+.2:D/2+.2,d=='l'?D/2+.2:G/2+.2)}
  else if(k=='P'){const D=1.5,G=2.2;for(const q of[-1,1]){for(const o of[.12,D-.05])e(.13,2.4,.13,li,q*G/2,Y,o);e(.05,.08,D,li,q*G/2,Y+.85,D/2);for(let i=1;i<6;i++)e(.04,.8,.04,li,q*G/2,Y+.05,i*D/6)}e(G,.2,.1,li,0,Y+2.25,D-.05);e(1.2,2.2,.06,ram,0,Y,.03);e(.95,2.05,.05,M(dorf[hs%5]),0,Y,.05);e(.6,.7,.04,rute(),0,Y+1.15,.065);tak2(d,s,u,G/2+.3,D+.35,Y+2.45,1);e(G+.2,Y+.02,D+.1,st,0,0,D/2);e(1.5,Y*.5+.01,.4,st,0,0,D+.25);b.stopp(...plass(d,s,u,D/2),d=='l'?G/2+.2:D/2+.2,d=='l'?D/2+.2:G/2+.2)}
  else if(k=='V'){const D=1.3,G=2.7;e(G,1,D,vm,0,Y,D/2);for(const q of[-1,-.34,.34,1])e(.12,1.7,.12,ram,q*(G/2-.06),Y+1,D-.06);e(G-.1,1.6,.04,rute(1),0,Y+1.02,D-.08);for(const q of[-1,1])e(.04,1.6,D-.1,rute(1),q*(G/2-.03),Y+1.02,D/2);e(G+.3,.14,D+.2,li,0,Y+2.7,D/2);tak2(d,s,u,G/2+.3,D+.35,Y+2.8,.8);b.stopp(...plass(d,s,u,D/2),d=='l'?G/2+.2:D/2+.2,d=='l'?D/2+.2:G/2+.2)}
  else if(k=='L'||k=='G2'){W=W||2.2;H=H||2.4;const c=k=='L'?M('#e9e6db',{kind:1}):M(dorf[hs%5],{kind:1});e(W+.2,H+.1,.05,li,0,Y,.025);e(W,H,.05,c,0,Y,.05);if(W>1.3)e(.04,H,.03,mo,0,Y,.07);for(const q of W>1.3?[-1,1]:[0]){const c2=q*W/4,W2=W>1.3?W/2:W;for(const r of[.12,.84])e(W2-.14,.09,.03,k=='L'?M('#b9b4a5'):li,c2,Y+H*r,.08)}}
  else if(k=='X'){e(W+.12,H+.1,.04,li,0,Y-.03,.02);e(W,H,.05,M(f,{kind:1}),0,Y,.03)}
  else if(k=='O'){e(W+.16,H+.08,.05,li,0,Y,.02);e(W,H,.05,M('#17161a'),0,Y,.035)}
  else if(k=='A'){e(W,.14,H,st,0,Y-.14,H/2);for(let i=0;i<=Math.round(W/.32);i++)e(.03,.9,.03,li,-W/2+i*W/Math.round(W/.32),Y,H-.05);e(W,.06,.06,li,0,Y+.9,H-.05);for(const q of[-1,1]){e(.05,.06,H,li,q*W/2,Y+.9,H/2);e(.1,Y-.1,.1,li,q*(W/2-.1),0,H-.1)}}
  else if(k=='R'){const m=f?vm:M('#7d2f31',{kind:1,side:2});e(W,.16,H,st,0,Y-.16,H/2);e(W,.95,.07,m,0,Y,H-.04);for(const q of[-1,1])e(.07,.95,H,m,q*(W/2-.035),Y,H/2);e(W+.06,.06,.13,li,0,Y+.95,H-.04);for(const q of[-1,1])e(.13,.06,H,li,q*(W/2-.035),Y+.95,H/2)}
  else if(k=='W'){const D=2.4;e(W,Y+1.15,D,st,0,0,D/2);for(let i=0;i<=Math.round(W/.9);i++)e(.05,.9,.05,li,-W/2+i*W/Math.round(W/.9),Y+1.15,D-.05);e(W,.07,.07,li,0,Y+2,D-.05);e(W,.05,.04,li,0,Y+1.6,D-.05);for(let i=0;i<6;i++)e(1.3,Y+1.05-i*.2,.32,st,W/2-1.1,0,D+.16+i*.3);const mk=M('#a83a35',{side:2});e(2.6,.05,1.4,mk,-.8,3.55,.75);b.stopp(...plass(d,s,u,D/2),d=='l'?W/2:D/2,d=='l'?D/2:W/2)}};
 const plass=(d,s,u,o)=>d=='l'?[s*(u-.5)*L,s*(w+o)]:[s*(L/2+o),-s*(u-.5)*B];
 const tak2=(d,s,u,g,D,Y,H)=>{for(const q of[-1,1]){const p=(a,Y,o)=>{const[X,Z]=plass(d,s,u,o);return d=='l'?[X+a,Y,Z]:[X,Y,Z+a]};b.flate(tk,p(q*g,Y,-.05),p(q*g,Y,D),p(0,Y+H,D),p(0,Y+H,-.05));b.flate(vm,p(q*(g-.2),Y+.02,D-.3),p(0,Y+.02,D-.3),p(0,Y+H-.1,D-.3));const l=Math.hypot(g,H),[X,Z]=plass(d,s,u,D);if(d=='l')b.bx(l+.05,.14,.05,li,X+q*g/2,Y+H/2-.09,Z,0,0,-q*Math.atan2(H,g));else b.bx(.05,.14,l+.05,li,X,Y+H/2-.09,Z+q*g/2,q*Math.atan2(H,g))}};
 // sidene uten bilde får en nøktern, antatt vindusplassering
 const ledig=(z,Y,W)=>hvd(Math.abs(z)+W/2+.25)>Y+.1,auto=(d,s)=>{const r=[],M_=d=='l'?L:B,k=gml?'T':'F',W=V1[k][0],H=V1[k][1];
  if(bod){if(d=='l'){if(!/anneks/.test(n))r.push(['D',.3,fot]);if(L>4.5)r.push(['k',.72,1.25]);if(L>9)r.push(['L',.52,fot,2.2,Math.min(2.4,he-.4)]);if(L>20)for(const u of[.1,.2,.4,.62,.82,.9])r.push(['k',u,he-1.2,.6,.6])}else if(hr>4.4)r.push(['X',.5,Math.min(he,hr-1.5),.6,.7,'#e9e6db']);return r}
  const y0=gml?1:fot+.75,et=he>4.9?[y0,gml?3.75:3.6]:[y0],N=Math.max(2,Math.round(M_/(gml?3.1:3.4)));
  if(d=='l')for(const Y of et)for(let i=0;i<N;i++){const u=(i+.5)/N;if(Y+H>he-.12)continue;if(Y==y0&&s==(L>B?-s0:s0)&&i==(N>>1))r.push(gml?['B',u,fot]:['D',u,fot]);else if(!gml&&i==0&&Y==y0)r.push(['G',u,Y]);else r.push([k,u,Y])}
  else{for(const Y of et)for(const u of[.27,.73])if(ledig((u-.5)*B,Y+H,W))r.push([k,u,Y]);const Y=hl?99:Math.max(3.55,he<3.2?3.2:he<4.9?3.5:he+.1);if(ledig(0,Y+H,W)){if(ledig(1.2,Y+H,W)&&hs%2)r.push([k,.5-1.2/B,Y],[k,.5+1.2/B,Y]);else r.push([k,.5,Y])}if(!gml)for(const u of[.3,.7])r.push(['K',u,-.02,.7,.34])}
  return r};
 // sider som alt er tegnet etter nærbilder: krysset, Wivestads og Raveien 10
 const alt={stor1:['l1','g1'],stor2:['l1','g1'],langhus:['l1'],hjorne:['l1'],graatt:['l-1','g1'],toetasjes:['l-1','g1','g-1']}[n]||[];
 if(n=='toetasjes')b.flate(M('#7d2f31',{kind:1,side:2}),...[[-L/2-.1,3.3],[L/2+.1,3.3],[L/2+.1,hy],[-L/2-.1,hy]].map(([X,Y])=>[X,Y,s0*(w+.012)]));
 for(const d of['l','g'])for(const s of[-1,1]){if(alt.includes(d+s))continue;const egen=sp[d]&&s==(d=='l'?s0:a0);for(const q of egen?sp[d]:auto(d,s))sett(d,s,q)}
 // piper
 if(!bod&&L>6.5&&hr>4.5||n=='v_verksted'){const pm=M(hs%3?'#8b5243':'#b3aea2',{kind:4});for(const u of L>11.5?[-.2,.22]:[.12]){b.bx(.62,1.55,.62,pm,u*L,hr-.55,0);b.bx(.76,.12,.76,st,u*L,hr+.95,0);b.bx(.4,.12,.4,mo,u*L,hr+1.03,0)}}
 // ventilasjonshatter på de store låvene
 if(/laave/.test(n)&&L>11)for(const u of L>30?[-.3,0,.3]:[0]){b.bx(.8,.9,.8,vm,u*L,hr-.1,0);b.sadel(tk,u*L-.4,u*L+.4,0,.4,hr+.8,hr+1.15,.18,.18)}
 // takopplett
 for(const k of h.ark||[]){const u=s0*(k.s0+k.s1)/2,g=(k.s1-k.s0)/2,Z=o=>s0*(w+.06-o),dyp=Y=>Math.max(0,(Y-he)/sl)+.1,sg=(k.tp-k.ge)/g,kledd=!/^stor/.test(n);
  if(kledd)b.flate(vm,[u-g,he-.1,Z(0)],[u+g,he-.1,Z(0)],[u+g,k.ge,Z(0)],[u,k.tp,Z(0)],[u-g,k.ge,Z(0)]);
  for(const e of[-1,1]){const yt=u+e*(g+.35),zy=k.ge-.35*sg;b.flate(tk,[yt,zy+.12,Z(-.42)],[u,k.tp+.12,Z(-.42)],[u,k.tp+.12,Z(dyp(k.tp))],[yt,zy+.12,Z(dyp(zy))]);b.flate(vm,[u+e*g,he-.1,Z(0)],[u+e*g,he-.1,Z(dyp(k.ge))],[u+e*g,k.ge,Z(dyp(k.ge))],[u+e*g,k.ge,Z(0)]);b.bx(Math.hypot(g+.35,k.tp-zy)+.06,.18,.05,li,(yt+u)/2,(zy+k.tp)/2-.05,Z(-.44),0,0,-e*Math.atan(sg))}
  if(kledd){const Y=Math.max(he+.1,k.ge-.75),W=Math.min(1.1,g*1.1),H=Math.min(1.25,k.tp-Y-.45);if(H>.5){b.bx(W+.22,H+.22,.06,ram,u,Y-.11,Z(-.03));b.bx(W,H,.05,rute(),u,Y,Z(-.05));b.bx(.07,H,.05,ram,u,Y,Z(-.065));b.bx(W,.05,.05,ram,u,Y+H*.66,Z(-.065))}}}
}
