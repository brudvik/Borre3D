// ---------- Hortenlinjen omkring 1960: normalspor, elektrisk fra 11. desember 1957
const BANE=(()=>{let P=null;const kn=[[-2635,817],[-2538,638],[-2424,525],[-2263,460],[-2036,464],[-1777,517],[-1502,464],[-1388,400],[-1226,254],[-1097,153]];
 const lag=()=>{const l=[...kn,...S.bane,[500,322],[547,404],[606,588],[822,1254],[944,1578]].map(q=>V(q[0],0,q[1])),c=new THREE.CatmullRomCurve3(l,false,'centripetal');P=c.getSpacedPoints(Math.round(c.getLength()/4)).map(p=>[p.x,p.z]);const D=P.map(([x,y])=>hoy(x,y));
  let s=0;P.forEach((p,i)=>{if(i)s+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]);p[3]=s;let a=0,n=0;for(let k=-9;k<=9;k++)if(D[i+k]!==undefined){a+=D[i+k];n++}p[2]=Math.max(a/n,D[i]-.05)});return P};
 const pos=s=>{P||lag();let a=0,b=P.length-1;while(b-a>1){const m=(a+b)>>1;P[m][3]<=s?a=m:b=m}const A=P[a],B=P[b],u=(s-A[3])/(B[3]-A[3]);return[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,A[2]+(B[2]-A[2])*u,Math.atan2(B[1]-A[1],B[0]-A[0])]};
 const ved=x=>{P||lag();let b=0,m=1e9;for(const p of P)if(Math.abs(p[0]-x)<m){m=Math.abs(p[0]-x);b=p[3]}return b};
 return{pos,ved,get P(){return P||lag()}}})();
function jernbane(){const dum=new THREE.Object3D;
 const P=BANE.P,sMax=P[P.length-1][3],vei_x=334,vei_y=219.3,vr=67*Math.PI/180;
 const sveip=(pr,s0,s1,ds,ma,cast)=>{const p=[],u=[],ix=[],N=Math.ceil((s1-s0)/ds),n=pr.length;let L=0;const l=pr.map((q,i)=>i?L+=Math.hypot(q[0]-pr[i-1][0],q[1]-pr[i-1][1]):0);for(let i=0;i<=N;i++){const s=s0+(s1-s0)*i/N,[x,y,z,r]=BANE.pos(s);for(let j=0;j<n;j++){p.push(x-Math.sin(r)*pr[j][0],z+pr[j][1],-(y+Math.cos(r)*pr[j][0]));u.push(s*.5,l[j]*.5);if(i&&j){const a=(i-1)*n+j,b=i*n+j;ix.push(a-1,b-1,b,a-1,b,a)}}}return legg(geo(p,u,ix),ma,cast)};
 // pukk med farge fra 1970-bildene, sviller og skinner med blank hode
 const pk=lerret(256,256,(c,w)=>{c.fillStyle='#7b7167';c.fillRect(0,0,w,w);for(let i=0;i<2600;i++){c.fillStyle=['#8f887e','#645a50','#a39c92','#57493d','#837567'][i%5];c.beginPath();c.ellipse(rnd()*w,rnd()*w,rr(2,6),rr(2,5),rnd()*3,0,7);c.fill()}});pk.wrapS=pk.wrapT=1000;
 sveip([[2.7,-.55],[1.65,.13],[-1.65,.13],[-2.7,-.55]],0,sMax,6,lam({map:pk,side:2,kind:4}),false);
 const rust=M('#6e4a35',{side:2}),blank=M('#a9a7a3',{metalness:.7,roughness:.32,envMapIntensity:1,side:2});
 for(const e of[-.752,.752]){sveip([[e+.07,.2],[e+.012,.24],[e+.012,.33],[e+.036,.345],[e+.036,.375]],0,sMax,6,rust,false);sveip([[e-.036,.375],[e-.036,.345],[e-.012,.33],[e-.012,.24],[e-.07,.2]],0,sMax,6,rust,false);sveip([[e+.036,.375],[e-.036,.375]],0,sMax,6,blank,false)}
 {const a=BANE.ved(-620),b=BANE.ved(560),n=Math.floor((b-a)/.68),im=new THREE.InstancedMesh(new THREE.BoxGeometry(.25,.16,2.5),M('#4a3d33'),n),fc=new THREE.Color;for(let i=0;i<n;i++){const[x,y,z,r]=BANE.pos(a+i*.68);dum.position.set(x,z+.125,-y);dum.rotation.set(0,r+rr(-.012,.012),0);dum.updateMatrix();im.setMatrixAt(i,dum.matrix);im.setColorAt(i,fc.setHSL(.07,rr(.05,.2),rr(.6,1)))}im.receiveShadow=true;im.frustumCulled=false;sc.add(im);dum.rotation.set(0,0,0)}
 // --- kontaktledning: tremaster på nordsiden med utligger, bæreline og kontakttråd midt over sporet (foto 1967–1977)
 const tre=M('#4f4034'),jern=M('#565b5c',{metalness:.3}),iso=M('#6b3b2a',{roughness:.3}),F=new Map,Q=new THREE.Quaternion,opp=V(0,1,0),
  ror=(a,b,r,ma)=>{const d=b.clone().sub(a),g=new THREE.CylinderGeometry(r,r,d.length(),6,1).toNonIndexed();g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),Q.setFromUnitVectors(opp,d.normalize()),V(1,1,1)));if(!F.has(ma))F.set(ma,[]);F.get(ma).push(g)};
 const tr=[],linje=(...p)=>{for(let i=1;i<p.length;i++)tr.push(p[i-1].x,p[i-1].y,p[i-1].z,p[i].x,p[i].y,p[i].z)},K=5.6,ms=[];
 const s0=BANE.ved(122),ds=(BANE.ved(235)-s0)/2;let i0=Math.ceil(-s0/ds);
 for(let i=i0;s0+i*ds<sMax;i++){const s=s0+i*ds,[x,y,z,r]=BANE.pos(s),T=z+.375,W=(v,h,l=0)=>V(x-Math.sin(r)*v+Math.cos(r)*l,h,-(y+Math.cos(r)*v+Math.sin(r)*l)),sk=i%2?.2:-.2,v=2.75,f=hoy(...(q=>[q.x,-q.z])(W(v,0)));
  const g=new THREE.CylinderGeometry(.115,.16,T+7.9-f+.3,8).toNonIndexed(),m=W(v,(T+7.9+f-.3)/2);g.translate(m.x,m.y,m.z);if(!F.has(tre))F.set(tre,[]);F.get(tre).push(g);if(s>BANE.ved(-480)&&s<BANE.ved(900))hind.push([m.x,-m.z,0,.25,.25]);
  if(Math.abs(s-s0)<900){ror(W(v-.1,T+7.1),W(.05,T+6.95),.022,jern);ror(W(v-.1,T+5.35),W(-.05,T+6.95),.03,jern);ror(W(v-.1,T+5.35),W(-.35,T+5.72),.022,jern);for(const h of[7.1,5.35])ror(W(v-.12,T+h),W(v-.42,T+h+(h>6?-.01:.05)),.065,iso)}
  ms.push([W(sk,T+K),W(0,T+6.95),s])}
 for(let i=1;i<ms.length;i++){const[a,A]=ms[i-1],[b,B]=ms[i];linje(a,b);const N=10,q=[];for(let k=0;k<=N;k++){const u=k/N,p=A.clone().lerp(B,u);p.y-=Math.sin(u*Math.PI)*.85;q.push(p);if(k&&k<N&&k%2)linje(p,a.clone().lerp(b,u))}linje(...q)}
 const nett=()=>{for(const[ma,l]of F){let n=0;for(const g of l)n+=g.attributes.position.count;const p=new Float32Array(n*3),q=new Float32Array(n*3);let i=0;for(const g of l){p.set(g.attributes.position.array,i*3);q.set(g.attributes.normal.array,i*3);i+=g.attributes.position.count}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));const o=legg(g,ma);o.frustumCulled=false}F.clear()};
 {const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(tr,3));const o=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#2c2f31'}));o.frustumCulled=false;sc.add(o)}
 // stolpene på stasjonssiden (skygger i kartet fra 1964, foto 1969): enkle stolper med lampe
 for(const[x,y]of[[131,170.5],[199.5,183.6]]){const z=hoy(x,y);ror(V(x,z-.3,-y),V(x,z+6.4,-y),.1,tre);ror(V(x,z+5.9,-y),V(x+.2,z+6.05,-y-.8),.02,jern);const k=legg(new THREE.SphereGeometry(.13,10,8),M('#f3efe0',{emissive:farge('#ffcf8a'),emissiveIntensity:.6}));k.position.set(x+.2,z+5.92,-y-.8);hind.push([x,y,0,.2,.2])}
 // --- plattform sør for sporet: hellekant mot sporet, slitt grus innenfor
 {const a=BANE.ved(186),b=BANE.ved(244),he=M('#a7a39a',{kind:4,side:2}),gr=lerret(128,128,(c,w)=>{c.fillStyle='#5d554c';c.fillRect(0,0,w,w);for(let i=0;i<900;i++){c.fillStyle=['#6b6258','#4b443c','#7a7065'][i%3];c.fillRect(rnd()*w,rnd()*w,rr(1,4),rr(1,3))}});gr.wrapS=gr.wrapT=1000;
  sveip([[-1.72,-.4],[-1.72,.5],[-2.5,.5]],a,b,2,he,true);sveip([[-2.5,.5],[-3.6,.44],[-5,.1],[-5.6,-.25]],a,b,2,lam({map:gr,side:2}),false);
  for(let s=a+1.1;s<b;s+=1.1){const[x,y,z,r]=BANE.pos(s);boks(x+Math.sin(r)*2.11,y-Math.cos(r)*2.11,z+.499,.025,.006,.78,r,M('#5f5b54'),false)}
  for(const s of[a,b]){const[x,y,z,r]=BANE.pos(s);boks(x+Math.sin(r)*2.9,y-Math.cos(r)*2.9,z-.4,.2,.88,2.3,r,he)}}
 // --- planovergangen på Raveien: plank mellom skinnene og bommer (husket av Cathrine Holt, Borreminne 2018; utformingen er antatt)
 {const s=BANE.ved(vei_x),[x,y,z,r]=BANE.pos(s),plk=M('#5c4d40');for(const v of[-1.25,-.5,-.25,0,.25,.5,1.25])boks(x-Math.sin(r)*v,y+Math.cos(r)*v,z+.2,7.6,.165,v*v>1?.55:.23,r,plk,false);
  const rl=lerret(512,32,(c,w,h)=>{for(let i=0;i<10;i++){c.fillStyle=i%2?'#e9e6dc':'#a5372c';c.fillRect(i*w/10,0,w/10,h)}}),bm=lam({map:rl}),hv=M('#e8e5da');bm.userData.rute=1;
  for(const e of[-1,1]){const bx=vei_x+Math.cos(vr)*e*5.4+Math.sin(vr)*e*4.3,by=vei_y+Math.sin(vr)*e*5.4-Math.cos(vr)*e*4.3,z=hoy(bx,by),b=samler(bx,by,z,vr+(e>0?Math.PI/2:-Math.PI/2));b.bx(.34,1.15,.34,hv,0,0,0);b.bx(6.6,.11,.07,bm,Math.cos(1.33)*2.9,1.05+Math.sin(1.33)*2.9,.22,0,0,1.33);b.bx(.5,.4,.3,M('#3b3d3e'),-.22,.35,.22);b.ferdig();hind.push([bx,by,0,.4,.4])}}
 nett();
 // --- toget: El 1 med to trevogner og en konduktørvogn. Lokomotivet etter foto av El 1 (Svein Sando 1971), vognene etter foto fra siste ordinære persontog i 1967
 {const mid=BANE.ved(232)+6,hj=lerret(256,256,(c,w)=>{c.fillStyle='#15140f';c.fillRect(0,0,w,w);c.translate(w/2,w/2);c.strokeStyle='#5a5852';c.lineWidth=20;c.beginPath();c.arc(0,0,112,0,7);c.stroke();c.strokeStyle='#8a8880';c.lineWidth=4;c.beginPath();c.arc(0,0,122,0,7);c.stroke();c.strokeStyle='#4a4842';c.lineWidth=9;for(let i=0;i<14;i++){c.rotate(TAU/14);c.beginPath();c.moveTo(0,20);c.lineTo(0,104);c.stroke()}c.fillStyle='#5d5b54';c.beginPath();c.arc(0,0,28,0,7);c.fill()}),hm=lam({map:hj,roughness:.6});hm.userData.rute=1;const hk=M('#2b2a27',{metalness:.3,roughness:.6}),sv=M('#23221f'),mel=M('#8f8d86',{metalness:.6,roughness:.35});
  const vogn=s=>{const[x,y,,r]=BANE.pos(s),A=BANE.pos(s-4),B=BANE.pos(s+4),z=(A[2]+B[2])/2+.375,t=Math.atan2(B[1]-A[1],B[0]-A[0]),b=samler((A[0]+B[0])/2,(A[1]+B[1])/2,z,t);return b};
  const hjul=(b,X,R)=>{for(const e of[-1,1]){const g=new THREE.CylinderGeometry(R,R,.13,28);b.add(g,hk,X,R,e*.755,Math.PI/2);const f=new THREE.CircleGeometry(R*.985,28);b.add(f,hm,X,R,e*.825,0,e>0?0:Math.PI)}b.add(new THREE.CylinderGeometry(.08,.08,1.5,8),hk,X,R,0,Math.PI/2)};
  const buffer=(b,X)=>{const e=Math.sign(X);b.bx(.16,.42,2.5,sv,X,.82,0);for(const q of[-.88,.88]){b.add(new THREE.CylinderGeometry(.075,.1,.42,10),sv,X+e*.27,1.04,q,0,0,Math.PI/2);b.add(new THREE.CylinderGeometry(.24,.24,.04,18),mel,X+e*.49,1.04,q,0,0,Math.PI/2)}b.bx(.45,.1,.1,sv,X+e*.2,.95,0)};
  // avrundet form langs X: tverrsnitt [z,y] ekstrudert
  const form=(b,pr,x0,x1,ma,fas=0)=>{const sh=new THREE.Shape(pr.map(q=>new THREE.Vector2(...q))),g=new THREE.ExtrudeGeometry(sh,{depth:x1-x0,bevelEnabled:false,curveSegments:8});b.add(g,ma,x0,0,0,0,Math.PI/2)};
  const bue=(w,y0,y1,k=9)=>{const p=[[-w,y0]];for(let i=0;i<=k;i++){const a=-1+2*i/k;p.push([w*a,y0+(y1-y0)*(1-a*a)])}return p};
  // lokomotivet
  {const b=vogn(mid),gr=M('#5b5f45',{roughness:.55,side:2}),gt=M('#3f3e38'),mk=M('#33362a'),mess=M('#b79a58',{metalness:.6,roughness:.4}),Wd=1.32;
   for(const e of[-1,1]){for(const X of[2.35,5])hjul(b,e*X,.72);b.bx(4.2,.34,1.4,sv,e*3.67,.62,0);for(const q of[-1,1]){b.bx(2.8,.12,.06,mel,e*3.67,.66,q*.92);b.add(new THREE.CylinderGeometry(.5,.5,.1,20),hk,e*3.67,.62,q*.86,Math.PI/2)}}
   b.bx(12.2,.22,2.62,sv,0,1.42,0);b.bx(11.6,.16,2.4,sv,0,1.26,0);for(const e of[-1,1])buffer(b,e*6.05);
   for(const q of[-1,1])b.add(new THREE.CylinderGeometry(.22,.22,2.3,12),gt,0,1.12,q*1.05,0,0,Math.PI/2);
   // førerhus og panserkasser
   b.bx(6.3,2.02,2*Wd,gr,0,1.64,0);form(b,bue(Wd+.1,3.64,3.98),-3.35,3.35,gt);
   for(const e of[-1,1]){const sh=new THREE.Shape([[0,1.64],[2.75,1.64],[2.75,2.62],[2.68,2.86],[2.5,3],[2.2,3.06],[0,3.1]].map(q=>new THREE.Vector2(...q))),g=new THREE.ExtrudeGeometry(sh,{depth:2.2,bevelEnabled:false});b.add(g,gr,e*3.15,0,e>0?-1.1:1.1,0,e>0?0:Math.PI);
    for(const q of[-1,1]){b.bx(1.15,.9,.03,mk,e*4,1.85,q*1.105);for(let i=0;i<7;i++)b.bx(1.1,.05,.05,gr,e*4,1.9+i*.12,q*1.12);b.bx(.6,.1,.03,mk,e*5.2,2.6,q*1.105)}
    for(const q of[-.78,0,.78]){b.bx(.05,.52,.56,gr,e*3.17,3.05,q);b.bx(.05,.42,.46,q?rute():M('#1b2024'),e*3.19,3.1,q)}
    for(const q of[-.85,.85]){b.add(new THREE.CylinderGeometry(.15,.13,.2,14),sv,e*6.1,1.72,q,0,0,Math.PI/2);b.add(new THREE.CylinderGeometry(.12,.12,.03,14),M('#f4ecd2',{emissive:farge('#ffe2a8'),emissiveIntensity:e>0?1.6:0}),e*6.21,1.72,q,0,0,Math.PI/2)}
    b.add(new THREE.CylinderGeometry(.17,.15,.26,14),sv,e*3.3,4.02,0,0,0,Math.PI/2);b.add(new THREE.CylinderGeometry(.14,.14,.03,14),M('#f4ecd2',{emissive:farge('#ffe2a8'),emissiveIntensity:e>0?1.6:0}),e*3.44,4.02,0,0,0,Math.PI/2);
    b.bx(.06,.5,2.1,M('#93392c'),e*6.12,.2,0,0,0,e*-.25);for(const q of[-1.2,1.2]){b.bx(.04,.95,.04,sv,e*6,1.64,q);b.bx(.04,.95,.04,sv,e*5.98,1.64,q*.55);b.bx(.04,.04,.55,sv,e*6,2.55,q*.78)}
    for(const q of[-1,1]){b.bx(.72,1.85,.03,M('#535740'),e*2.65,1.68,q*(Wd+.005));b.bx(.5,.6,.03,rute(),e*2.65,2.78,q*(Wd+.02));b.bx(.05,.9,.05,mel,e*2.2,1.7,q*(Wd+.06));for(const i of[0,1])b.bx(.5,.04,.22,sv,e*2.65,.75+i*.42,q*1.25);b.add(new THREE.CylinderGeometry(.17,.17,.02,18),mess,e*.95,2.35,q*(Wd+.012),Math.PI/2)}}
   for(const q of[-1,1])for(const X of[-1.45,-.35,.75]){b.bx(.62,.72,.03,mk,X,2.7,q*(Wd+.005));b.bx(.5,.6,.03,M('#273036',{roughness:.12,metalness:.4,envMapIntensity:1}),X,2.76,q*(Wd+.02))}
   {const nr=lerret(256,96,(c,w,h)=>{c.fillStyle='#5b5f45';c.fillRect(0,0,w,h);c.fillStyle='#e8e2cf';c.font='700 66px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('El 1',w/2,h/2+4)}),nm=lam({map:nr});nm.userData.rute=1;for(const q of[-1,1])b.add(new THREE.PlaneGeometry(.75,.28),nm,.2,2.42,q*(Wd+.015),0,q>0?0:Math.PI)}
   // strømavtaker oppe mot kontakttråden
   const T=5.58,rs=(x0,y0,z0,x1,y1,z1)=>{const l=Math.hypot(x1-x0,y1-y0),m=new THREE.BoxGeometry(l,.045,.045);b.add(m,sv,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,0,0,Math.atan2(y1-y0,x1-x0))};b.bx(1.9,.06,1.5,sv,0,4.02,0);for(const q of[-.65,.65]){rs(-.75,4.1,q,-1.15,4.85,q);rs(-1.15,4.85,q,0,T,q);rs(.75,4.1,q,1.15,4.85,q);rs(1.15,4.85,q,0,T,q)}for(const X of[-1.15,1.15])b.bx(.04,.04,1.3,sv,X,4.83,0);for(const X of[-.14,.14])b.bx(.06,.05,1.9,mel,X,T,0);for(const X of[-.8,.8])for(const q of[-.6,.6])b.bx(.12,.16,.12,iso,X,3.9,q);
   b.bx(.9,.22,.8,gt,2.1,3.92,0);b.stopp(0,0,6.5,1.7);b.ferdig()}
  // vognene: stående bord i brunrødt, buet grått tak med luftehetter, fagverk under
  const treb=(f0,f1)=>{const c=lerret(512,256,(q,w,h)=>{q.fillStyle=f0;q.fillRect(0,0,w,h);for(let i=0;i<64;i++){q.fillStyle=`rgba(${i%3?'20,8,4':'170,90,60'},${rnd()*.16})`;q.fillRect(i*8,0,8,h);q.fillStyle='rgba(12,5,3,.55)';q.fillRect(i*8,0,1.2,h)}for(let i=0;i<200;i++){q.fillStyle='rgba(30,12,8,.10)';q.fillRect(rnd()*w,rnd()*h,2,rr(10,70))}});c.wrapS=c.wrapT=1000;c.repeat.set(.2,.35);return lam({map:c,roughness:.6,envMapIntensity:.5,side:2})};
  const br=treb('#6a3728'),br2=treb('#643a30'),lis=M('#4a251c'),gtk=M('#77766f',{roughness:.8});
  const trevogn=(s,L,type)=>{const b=vogn(s),w=1.5,H=L/2,gods=type=='F',ma=gods?br2:br;
   for(const e of[-1,1]){if(gods)hjul(b,e*2.9,.5);else{for(const k of[-1.1,1.1])hjul(b,e*(H-3)+k,.48);b.bx(3,.22,1.9,sv,e*(H-3),.42,0);for(const q of[-1,1])b.bx(2.7,.16,.08,sv,e*(H-3),.52,q*.98)}buffer(b,e*(H+.02))}
   b.bx(L,.26,2.5,sv,0,.98,0);b.bx(L,2.28,2*w,ma,0,1.2,0);form(b,bue(w+.08,3.46,3.98),-H-.12,H+.12,gtk);for(const q of[-1,1]){b.bx(L+.2,.09,.05,lis,0,3.42,q*(w+.06));b.bx(L,.07,.05,lis,0,1.98,q*(w+.015));b.bx(L,.1,.05,lis,0,1.18,q*(w+.015))}
   if(!gods){for(const q of[-1,1]){b.bx(L-9,.07,.07,sv,0,.42,q*.9);for(const e of[-1,1]){const l=Math.hypot(2.2,.6);b.bx(l,.07,.07,sv,e*(H-4.5-1.0),.66,q*.9,0,0,e*.27)}for(const X of[-1.4,1.4])b.bx(.08,.55,.08,sv,X,.42,q*.9)}b.bx(2,.4,.7,sv,.6,.55,0)}
   const n=gods?0:type=='B'?7:9,L2=L-4.2;for(const q of[-1,1]){
    for(let i=0;i<n;i++){const X=-L2/2+(i+.5)*L2/n;b.bx(1.12,1.14,.05,lis,X,2.03,q*(w+.012));for(const k of[-.265,.265]){b.bx(.46,.98,.04,rute(),X+k,2.11,q*(w+.03));b.bx(.46,.03,.05,lis,X+k,2.82,q*(w+.035))}}
    if(!gods)for(const e of[-1,1]){const X=e*(H-1.05);b.bx(.86,2.08,.06,lis,X,1.22,q*(w+.005));b.bx(.72,1.98,.05,ma,X,1.27,q*(w+.02));b.bx(.46,.85,.04,rute(),X,2.2,q*(w+.04));for(const k of[-.5,.5])b.bx(.04,1.1,.05,mel,X+k,1.45,q*(w+.06));for(const i of[0,1])b.bx(.8,.04,.28,sv,X,.55+i*.36,q*(w-.02+(1-i)*.12))}
    else{b.bx(2.1,2.08,.07,lis,-.3,1.26,q*(w+.02));b.bx(1.9,1.95,.06,ma,-.3,1.32,q*(w+.045));for(const k of[-1.2,.6])b.bx(.05,2,.05,sv,k,1.3,q*(w+.08));for(const X of[-H+1.1,H-1.2]){b.bx(.72,.7,.05,lis,X,2.3,q*(w+.012));b.bx(.58,.56,.04,rute(),X,2.37,q*(w+.03))}b.bx(4.6,.05,.05,sv,.4,3.36,q*(w+.08))}
    const tk=lerret(512,64,(c,W,h)=>{c.clearRect(0,0,W,h);c.fillStyle='#e2d2a6';c.font='600 40px Arial,sans-serif';c.textBaseline='middle';c.textAlign='center';c.fillText(gods?'N S B':'N S B        2',W/2,h/2)}),tm=lam({map:tk,transparent:true,depthWrite:false});tm.userData.rute=1;b.add(new THREE.PlaneGeometry(2.6,.32),tm,gods?2.9:0,1.62,q*(w+.03),0,q>0?0:Math.PI)}
   for(const e of[-1,1]){b.bx(.1,2.1,.95,lis,e*(H+.03),1.24,0);b.bx(.05,.8,.5,rute(),e*(H+.09),2.25,0);b.bx(.5,.06,1.1,sv,e*(H+.25),1.14,0)}
   for(let i=0;i<(gods?2:Math.round(L/2.4));i++){const X=-H+1.4+i*(L-2.8)/((gods?2:Math.round(L/2.4))-1);b.add(new THREE.CylinderGeometry(.09,.09,.24,10),sv,X,3.98,i%2?.45:-.45);b.add(new THREE.CylinderGeometry(.17,.17,.1,12),sv,X,4.12,i%2?.45:-.45)}
   b.stopp(0,0,H+.4,1.75);b.ferdig()};
  const TB=[];{const q=BANE.pos(mid);TB.push([q[0],q[1],q[3],13,3,q[2]+.4,4.2])}let s=mid-6.6;for(const[L,ty]of[[9.4,'F'],[17,'C'],[17,'B']]){trevogn(s-L/2-.55,L,ty);{const q=BANE.pos(s-L/2-.55);TB.push([q[0],q[1],q[3],L,3.1,q[2]+.4,4.1])}s-=L+1.1}window.togboks=TB;
 }}
// ---------- uteområdet ved Herredshuset: flystriper fra 18. mai 1964, bilder fra 1960 og 1962
function herredshage(){const dum=new THREE.Object3D;
 const he=M('#b5b0a5',{kind:4}),hv=M('#f1efe6'),jo=M('#5b4a38'),b=(x,y,...r)=>boks(x,y,...r);
 // hellegangen fra Raveien til inngangen, og trinnheller over plenen
 const H=[],gang=(l,br)=>{for(let i=0;i<l.length-1;i++){const[a,q]=[l[i],l[i+1]],d=Math.hypot(q[0]-a[0],q[1]-a[1]),r=Math.atan2(q[1]-a[1],q[0]-a[0]);for(let k=0;k<d;k+=.7)for(let v=-br/2+.35;v<br/2;v+=.7)H.push([a[0]+(q[0]-a[0])*k/d-Math.sin(r)*v,a[1]+(q[1]-a[1])*k/d+Math.cos(r)*v,r,rr(.88,1.02),rr(.88,1.02)])}};
 gang([[-200.4,-262.2],[-221.5,-272.4],[-243.2,-282.8]],2.1);gang([[-246.8,-273.6],[-243,-282.6]],2.1);
 {const a=[-211.5,-261],q=[-243.4,-278.2],d=Math.hypot(q[0]-a[0],q[1]-a[1]),r=Math.atan2(q[1]-a[1],q[0]-a[0]);for(let k=0;k<d;k+=1)H.push([a[0]+(q[0]-a[0])*k/d,a[1]+(q[1]-a[1])*k/d,r+rr(-.25,.25),rr(.9,1.1),rr(.65,.8)])}
 {const im=new THREE.InstancedMesh(new THREE.BoxGeometry(.66,.1,.66),he,H.length),fc=new THREE.Color;H.forEach(([x,y,r,a,c],i)=>{dum.position.set(x,hoy(x,y)-.02+rnd()*.012,-y);dum.rotation.set(0,r+rr(-.03,.03),0);dum.scale.set(a,1,c);dum.updateMatrix();im.setMatrixAt(i,dum.matrix);im.setColorAt(i,fc.setHSL(.11,.06,rr(.72,1)))});im.receiveShadow=true;im.frustumCulled=false;sc.add(im);dum.rotation.set(0,0,0);dum.scale.set(1,1,1)}
 // tre flaggstenger på fundamentene som vises som lyse felt i 1964
 const fl=lerret(220,160,(c)=>{c.fillStyle='#a92a30';c.fillRect(0,0,220,160);c.fillStyle='#f2f0ea';c.fillRect(60,0,40,160);c.fillRect(0,60,220,40);c.fillStyle='#22355f';c.fillRect(70,0,20,160);c.fillRect(0,70,220,20)}),fm=lam({map:fl,side:2});
 for(const[x,y]of[[-236.8,-274.4],[-226,-268.6],[-215.6,-262.9]]){const z=hoy(x,y),h=10.5;b(x,y,z-.25,2.1,.34,1.2,.5,he);const o=legg(new THREE.CylinderGeometry(.045,.085,h,10),hv);o.position.set(x,z+h/2,-y);const k=legg(new THREE.SphereGeometry(.1,8,6),M('#c9a94c'));k.position.set(x,z+h+.05,-y);hind.push([x,y,0,.35,.35]);
flagg(x,y,z+h-.2,fm)}
 // blomsterbedet ved Start-støtten (bilde fra 1962)
 {const x=-228,y=-272.5;const bd=legg(new THREE.CylinderGeometry(1.5,1.6,.12,18),jo,false);bd.position.set(x+1.1,hoy(x+1.1,y+1)+.02,-(y+1));
  const g=new THREE.IcosahedronGeometry(.05,0),n=420,im=new THREE.InstancedMesh(g,M('#ffffff'),n),fc=new THREE.Color;for(let i=0;i<n;i++){const a=rnd()*TAU,r=Math.sqrt(rnd())*1.45,X=x+1.1+Math.cos(a)*r,Y=y+1+Math.sin(a)*r;dum.position.set(X,hoy(X,Y)+rr(.12,.34),-Y);dum.updateMatrix();im.setMatrixAt(i,dum.matrix);im.setColorAt(i,fc.set(['#c23b34','#d9b23d','#3f6b34','#4c7a3b','#e8ddd0'][i%5]).convertSRGBToLinear())}im.castShadow=true;im.frustumCulled=false;sc.add(im)}
 // bed langs fasaden mot parkeringsplassen, benker
 {const a=[-262.5,-250.5],q=[-250.3,-274],d=Math.hypot(q[0]-a[0],q[1]-a[1]),r=Math.atan2(q[1]-a[1],q[0]-a[0]),n=44,im=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.42,1),hk2(),n);b((a[0]+q[0])/2,(a[1]+q[1])/2,hoy(-256,-262)-.1,d,.16,1.5,r,jo,false);for(let i=0;i<n;i++){const k=(i+.5)/n,v=rr(-.35,.35);const X=a[0]+(q[0]-a[0])*k-Math.sin(r)*v,Y=a[1]+(q[1]-a[1])*k+Math.cos(r)*v;dum.position.set(X,hoy(X,Y)+.25,-Y);dum.scale.set(rr(.7,1.1),rr(.6,1.2),rr(.7,1.1));dum.rotation.y=rnd()*3;dum.updateMatrix();im.setMatrixAt(i,dum.matrix)}im.castShadow=im.receiveShadow=true;im.frustumCulled=false;sc.add(im);dum.scale.set(1,1,1);dum.rotation.set(0,0,0)}
}
const hk2=()=>M('#48663a');
// ---------- gårder og hus ute i landskapet: grunnflatene står i dagens kart og viser tak og skygge i flyfotoet fra 1964. Høyder, farger og vinduer er antatt
function landskap(){
 const P=[],C=[],fc=new THREE.Color,f=(c,...q)=>{fc.set(c).convertSRGBToLinear();for(let i=1;i<q.length-1;i++)for(const k of[0,i,i+1]){P.push(...q[k]);C.push(fc.r,fc.g,fc.b)}};
 for(const[x,y,t,L,B,lys]of S.fhus||[]){const c=Math.cos(t),s=Math.sin(t),ar=L*B,h=[...String(x*7+y)].reduce((a,q)=>a*31+q.charCodeAt(0)|0,3)>>>0,laav=ar>190,bod=ar<62,he=laav?4.8:bod?2.4:h%3?3.4:5.2,hr=he+B/2*(laav?.85:.72),W=(a,b)=>[x+c*a-s*b,y+s*a+c*b];
  const z=Math.max(...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>hoy(...W(a*L/2,b*B/2))))+.25,p=(a,b,q)=>{const[X,Y]=W(a,b);return[X,z+q,-Y]};
  const ve=laav||bod&&h%2?['#5f302c','#66332f','#5f4034'][h%3]:['#cfcdc4','#cbc8bc','#c9b98c','#d2d0c8','#c6c1ae','#66332f','#cfcdc4'][h%7],ta=lys>150?['#8d8b84','#7d5042'][h%2]:lys>115?['#7d5042','#6d534a'][h%2]:'#6b6762',o=.4,sl=(hr-he)/(B/2);
  for(const e of[-1,1]){f(ve,p(-L/2,e*B/2,-1.6),p(L/2,e*B/2,-1.6),p(L/2,e*B/2,he),p(-L/2,e*B/2,he));f(ve,p(e*L/2,-B/2,-1.6),p(e*L/2,B/2,-1.6),p(e*L/2,B/2,he),p(e*L/2,0,hr),p(e*L/2,-B/2,he));f(ta,p(-L/2-o,e*(B/2+o),he-o*sl+.1),p(L/2+o,e*(B/2+o),he-o*sl+.1),p(L/2+o,0,hr+.1),p(-L/2-o,0,hr+.1));
   const n=Math.max(2,Math.round(L/(laav?6:3.2)));for(const Y of he>5&&!laav?[1,3.7]:[1])for(let i=0;i<n;i++){const u=-L/2+(i+.5)*L/n,w=laav?.4:.55,d=e*(B/2+.05);f(laav?'#d8d3c4':'#2f363b',p(u-w,d,Y),p(u+w,d,Y),p(u+w,d,Y+(laav?.9:1.2)),p(u-w,d,Y+(laav?.9:1.2)))}
   if(!bod&&!laav)for(const u of[-B/4,B/4]){const d=e*(L/2+.05);f('#2f363b',p(d,u-.5,1),p(d,u+.5,1),p(d,u+.5,2.2),p(d,u-.5,2.2))}}
  if(!laav&&!bod){for(const[a,b]of[[.3,.3],[.3,-.3],[-.3,-.3],[-.3,.3]].map((q,i,l)=>[q,l[(i+1)%4]]))f('#6e463b',p(L*.12+a[0],a[1],hr-.4),p(L*.12+b[0],b[1],hr-.4),p(L*.12+b[0],b[1],hr+.9),p(L*.12+a[0],a[1],hr+.9))}}
 if(!P.length)return;const g=geo(P,P.slice(0,P.length/3*2).map(()=>0));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));const m=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.92,envMapIntensity:.35});legg(g,FX.patch(m,{}),false,false).frustumCulled=false}

// ---------- flagg i vinden: duken regnes ut på nytt for hvert bilde. Vinden kommer fra vest-nordvest og øker og avtar
const vaier=[];
function flagg(x,y,z,ma){const N=22,M=6,L=2.35,H=1.7,n=(N+1)*(M+1),p=new Float32Array(n*3),u=[],ix=[],fase=x*.7;for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){u.push(i/N,1-j/M);if(i&&j){const a=(i-1)*(M+1)+j,b=i*(M+1)+j;ix.push(a-1,a,b,a-1,b,b-1)}}
 const g=geo(p,u,ix),o=legg(g,ma),at=g.attributes.position;o.frustumCulled=false;
 const sett=t=>{const v=.62+.24*Math.sin(t*.37+x*.02)+.14*Math.sin(t*.91+1.3+x*.03),A=-.45+.16*Math.sin(t*.23)+.07*Math.sin(t*.8+fase),c=Math.cos(A),s=Math.sin(A),fall=.95*Math.pow(1-v,1.4);
  for(let j=0;j<=M;j++){let r=0,ned=0;for(let i=0;i<=N;i++){const q=i/N,w=j/M;if(i){const he=fall*(.55+.75*q)+.05*Math.sin(q*9-t*5+fase);r+=L/N*Math.cos(he)*.975;ned+=L/N*Math.sin(he)}
   const am=(.05+.2*v)*Math.pow(q,.75),b=am*Math.sin(q*7.6-t*(3.6+3*v)+w*.9+fase)+am*.4*Math.sin(q*14.5-t*(6.5+4*v)-w*1.7+fase*2);
   at.setXYZ(i*(M+1)+j,x+c*(r+.08)-s*b,z-w*H-ned+.03*Math.sin(q*6-t*5)*q,-(y+s*(r+.08)+c*b))}}
  at.needsUpdate=true;g.computeVertexNormals()};
 sett(fase);vaier.push({x,y,sett})}
const blaas=(t,a,b)=>{for(const f of vaier)if(Math.hypot(f.x-a,f.y-b)<900)f.sett(t+f.x*.05)};
