// Lys, materialer med relieff, skyer og vind. Lastes før kode.js.
const FX=(()=>{
 const solv=new THREE.Vector3(-.80,.42,.46).normalize(),HOR=new THREE.Color(.89,.815,.735),U={veiT:{value:null},veiP:{value:null},glT:{value:null},uT:{value:0},uSk:{value:1},uN:{value:14},stoy:{value:null},aoT:{value:null},sol:{value:solv},uKam:{value:new THREE.Vector3},dag:{value:1}},HS={sol:{value:solv.clone()},mane:{value:new THREE.Vector3(0,.5,1).normalize()},gyl:{value:1},rod:{value:0},mil:{value:0}};
 // sømløs støy, jevnt fordelt 0..1: r = skyformer, g = finkornet
 {let f=4242;const r=()=>(f=(f*16807)%2147483647)/2147483647,N=256,lag=(c0,n)=>{const a=new Float32Array(N*N);let v=1;for(let o=0,c=c0;o<n;o++,c*=2,v*=.55){const g=Float32Array.from({length:c*c},r);for(let y=0;y<N;y++)for(let x=0;x<N;x++){let u=x/N*c,w=y/N*c;const i=u|0,j=w|0;u-=i;w-=j;u=u*u*(3-2*u);w=w*w*(3-2*w);const G=(p,q)=>g[(q%c)*c+p%c];a[y*N+x]+=v*((G(i,j)*(1-u)+G(i+1,j)*u)*(1-w)+(G(i,j+1)*(1-u)+G(i+1,j+1)*u)*w)}}const s=Array.from(a.keys()).sort((p,q)=>a[p]-a[q]);const b=new Uint8Array(N*N);s.forEach((k,i)=>b[k]=i/(N*N)*255);return b},A=lag(4,5),B=lag(32,3),d=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++)d.set([A[i],B[i],0,255],i*4);const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;U.stoy.value=t}
 const FELLES=`uniform float uT;uniform float uSk;uniform sampler2D stoy;uniform vec3 sol;uniform float dag;
 float dek(vec2 p){p=p*.00062+uT*vec2(.0011,.0005);return texture2D(stoy,p).r*.55+texture2D(stoy,p*2.3+.37).r*.27+texture2D(stoy,p*5.1+.71).r*.18;}
 float skygge(vec2 p){return smoothstep(.55,.74,dek(p+sol.xz/max(sol.y,.18)*820.))*uSk;}`;
 const RELIEFF=`
 vec3 relieff(float k,vec3 P,vec3 N,float d,out float m){m=1.;float f=1.-smoothstep(12.,60.,d);if(k<.5||f<=0.)return vec3(0.);
  vec3 T=abs(N.y)>.98?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),N)),B=cross(N,T);float s=dot(P,T),r=dot(P,B);vec3 t=vec3(0.);
  if(k<1.5){float x=fract(s/.17)-.5,a=exp(-x*x*90.);t=T*x*a*7.;m=1.-.3*smoothstep(.1,.17,abs(x))*(1.-smoothstep(.17,.26,abs(x)));}
  else if(k<2.5){float y=fract(r/.145);t=-B*.16;m=1.-.38*(1.-smoothstep(0.,.17,y));}
  else if(k<3.5){float x=fract(s/.23),y=fract(r/.33);t=T*cos(x*6.2832)*.5-B*.12;m=(1.-.42*(1.-smoothstep(0.,.16,y)))*(.86+.14*sin(x*6.2832)*.5+.14);vec2 c=floor(vec2(s/.23,r/.33));m*=.9+.2*fract(sin(dot(c,vec2(12.9,78.2)))*43758.5);}
  else{vec2 q=vec2(s,r);float h=texture2D(stoy,q*.35).g;t=(T*(h-texture2D(stoy,q*.35+vec2(.012,0.)).g)+B*(h-texture2D(stoy,q*.35+vec2(0.,.012)).g))*(k>4.5?.24:.9);m=.95+.1*h;}
  m=mix(1.,m,f);return t*f;}`;
 const GRUS=`uniform sampler2D veiT;
 vec2 h2(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.xx+a.yz)*a.zy);}
 // steiner: x = avstand til kanten av steinen, y = egen lyshet
 vec2 stein(vec2 p){vec2 i=floor(p),f=p-i;float a=9.,b=9.,v=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=h2(i+g),q=g+o*.86+.07-f;float d=dot(q,q);if(d<a){b=a;a=d;v=fract(o.x*7.3+o.y*3.1);}else b=min(b,d);}return vec2(sqrt(b)-sqrt(a),v);}`;
 const patch=(mat,o={})=>{const n=JSON.stringify(o);mat.customProgramCacheKey=()=>n+mat.type;mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.ekstra?mat.userData.u:{});
   s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
 uniform float uT;varying vec3 vW;varying vec3 vNW;varying vec3 vK;${o.attr?'attribute vec3 kd;':''}${o.vhode||''}`).replace('#include <begin_vertex>',`#include <begin_vertex>
 ${o.attr?'vK=kd;':'vK=vec3(0.);'}
 ${o.vind?`#ifdef USE_INSTANCING
 vec2 vf=instanceMatrix[3].xz;float vh=position.y*position.y;transformed.x+=(sin(uT*.9+vf.x*.21+vf.y*.13)*.011+sin(uT*2.1+vf.x)*.004)*vh;transformed.z+=sin(uT*1.1+vf.y*.3)*.007*vh;
 ${o.vind>1?'transformed+=vec3(sin(uT*3.7+position.x*47.+vf.x),sin(uT*4.3+position.z*53.),cos(uT*3.1+position.y*41.))*.0035;':''}
 #endif`:''}${o.vkropp||''}`).replace('#include <project_vertex>',`#include <project_vertex>
 {vec4 w4=vec4(transformed,1.);vec3 n4=objectNormal;
 #ifdef USE_INSTANCING
 w4=instanceMatrix*w4;n4=mat3(instanceMatrix)*n4;
 #endif
 vW=(modelMatrix*w4).xyz;vNW=mat3(modelMatrix)*n4;}`);
   let f=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vW;varying vec3 vNW;varying vec3 vK;${FELLES}${RELIEFF}${o.naer?GRUS:''}${o.fhode||''}`).replace('#include <tonemapping_fragment>',`gl_FragColor.rgb*=mix(vec3(1.),vec3(.62,.66,.74),skygge(vW.xz));
 #include <tonemapping_fragment>`);
   if(o.kart)f=f.replace('#include <map_fragment>','#include <map_fragment>\n'+o.kart);
   if(mat.isMeshStandardMaterial&&(o.kind||o.attr||o.bakke||o.vann))f=f.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {float kd2=distance(vW,cameraPosition),mk=1.;vec3 nw=normalize(vNW);
 ${o.vann?`vec2 q=vW.xz;float ff=1.-smoothstep(120.,900.,kd2);vec2 a=q*.021+uT*vec2(.006,.004),b=q*.0083-uT*vec2(.003,.0035),e=vec2(.006,0.);float h0=texture2D(stoy,a).g+texture2D(stoy,b).r;vec3 ti=vec3(h0-texture2D(stoy,a+e.xy).g-texture2D(stoy,b+e.xy).r,0.,h0-texture2D(stoy,a+e.yx).g-texture2D(stoy,b+e.yx).r)*(.10+.32*ff);float n9=texture2D(stoy,q*.0011+uT*.0004).r;diffuseColor.rgb*=.82+.36*smoothstep(.35,.7,n9);`:o.bakke?`float gs=1.-gron;float ff=1.-smoothstep(4.,45.,kd2);vec2 q=vW.xz;float h0=texture2D(stoy,q*.8).g;vec3 ti=vec3(h0-texture2D(stoy,q*.8+vec2(.01,0.)).g,0.,h0-texture2D(stoy,q*.8+vec2(0.,.01)).g)*mix(1.,.45,gs)*ff;${o.naer?'ti+=grusN;':''}`
 :`if(!gl_FrontFacing)nw=-nw;vec3 ti=relieff(${o.attr?'vK.x':o.kind.toFixed(1)},vW,nw,kd2,mk);`}
 ${o.attr?'if(vK.x<2.5&&vK.x>.5)mk*=mix(.62,1.,smoothstep(0.,.85,vK.z))*mix(.72,1.,smoothstep(-.1,.55,vK.y));':''}
 diffuseColor.rgb*=mk;normal=normalize(normal+mat3(viewMatrix)*ti);}`);
   if(o.glod)f=f.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.60,.24)*pow(texture2D(glT,vUv).r,1.2)*1.9;');
   if(o.lys)f=f.replace('#include <envmap_fragment>','#include <envmap_fragment>\n{vec3 vv=normalize(vW-cameraPosition);outgoingLight+=diffuseColor.rgb*vec3(1.,.86,.46)*pow(max(dot(vv,sol),0.),3.)*.55*dag;}');
   s.fragmentShader=f};return mat};
 // himmel: gradient, sol og skyer regnet ut gjennom et 350 m tykt lag
 const him=new THREE.Mesh(new THREE.SphereGeometry(2600,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false,uniforms:{...U,...HS,hor:{value:HOR}},vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 vD;uniform float uT;uniform float uN;uniform sampler2D stoy;uniform vec3 sol;uniform vec3 hor;uniform vec3 uKam;uniform vec3 mane;uniform float dag;uniform float gyl;uniform float rod;uniform float mil;
  float hs(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float s1(vec2 p){return texture2DLodEXT(stoy,p,0.).r;}
  float dek(vec2 p){p=p*.00062+uT*vec2(.0011,.0005);return s1(p)*.55+s1(p*2.3+.37)*.27+s1(p*5.1+.71)*.18;}
  void main(){vec3 d=normalize(vD);float y=max(d.y,0.),sd=max(dot(d,sol),0.),sv=dot(normalize(d.xz+1e-4),normalize(sol.xz))*.5+.5;
   vec3 ho=mix(vec3(.80,.79,.80),mix(hor,vec3(.98,.86,.70),smoothstep(.55,1.,sv)),smoothstep(0.,.75,sv));ho=mix(ho,vec3(.80,.86,.91),(1.-gyl)*.85);ho=mix(ho,mix(vec3(.60,.56,.64),vec3(1.,.56,.32),smoothstep(.45,1.,sv)),rod*.85);vec3 c=mix(ho,mix(vec3(.36,.54,.74),vec3(.24,.42,.66),smoothstep(.2,.9,y)),pow(smoothstep(0.,.75,y),.62));
   c+=mix(vec3(1.,.80,.50),vec3(1.,.52,.24),rod)*(pow(sd,1400.)*2.2+pow(sd,60.)*.18+pow(sd,9.)*.07)*smoothstep(-.14,.01,sol.y);
   // natt: mørk himmel, stjerner og måne
   if(dag<1.){vec3 na=mix(vec3(.070,.095,.155),vec3(.014,.022,.052),smoothstep(0.,.6,y));vec3 g=d*190.,ce=floor(g);float h=hs(ce),st=step(.9965,h)*smoothstep(.5,.05,length(fract(g)-.5))*(.55+.45*sin(uT*(1.+h*3.)+h*900.));na+=vec3(.9,.94,1.)*st*smoothstep(.03,.22,d.y)*fract(h*7919.);
    float md=dot(d,mane);na+=vec3(.93,.92,.84)*smoothstep(.99984,.99989,md)*(.80+.28*s1(d.xy*9.+.3))+vec3(.24,.28,.38)*(pow(max(md,0.),700.)*.5+pow(max(md,0.),24.)*.16);c=mix(na,c,dag);}
   if(d.y>.02){float t0=900./d.y,t1=t0+min(85./d.y,420.),T=1.;vec3 L=vec3(0.);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    vec3 ly=mix(vec3(1.,.95,.88),vec3(1.,.86,.66),smoothstep(.4,1.,sv)*(1.-y*.6)),mo=mix(vec3(.56,.60,.70),vec3(.62,.56,.60),smoothstep(.3,1.,sv)*(1.-y));ly=mix(ly,vec3(.99,.99,.98),(1.-gyl)*.7);mo=mix(mo,vec3(.66,.70,.77),(1.-gyl)*.7);ly=mix(ly,vec3(1.,.62,.42),rod*.8);mo=mix(mo,vec3(.42,.36,.46),rod*.8);ly=mix(vec3(.13,.155,.22),ly,dag);mo=mix(vec3(.040,.052,.088),mo,dag);
    for(int i=0;i<18;i++){if(float(i)>=uN||T<.03)break;float h=(float(i)+j)/uN;vec2 p=uKam.xz+d.xz*mix(t0,t1,h);float tr=.60+.20*h*h;vec2 s0=vec2(h*.31,h*.17);float n=dek(p)-(abs(s1(p*.0021+s0*.4)-.5)*2.-.5)*.10-(s1(p*.0052-s0*.6)-.5)*.055-(s1(p*.013+s0)-.5)*.022;float e=smoothstep(0.,.17,n-tr);
     if(e>0.){float sk=exp(-max(0.,dek(p+sol.xz*130.)-tr+.04)*7.);vec3 k=mix(mo,ly,clamp(sk*.8+h*.4,0.,1.));k+=vec3(.34,.22,.10)*pow(sd,7.)*sk*dag;float a=1.-exp(-e*17./uN);L+=T*a*k;T*=1.-a;}}
    float fj=exp(-t0/5200.)*smoothstep(.03,.13,d.y);c=mix(c,L+c*T,fj);}
   // tynne slør høyt oppe
   if(d.y>.04){vec2 p=d.xz/d.y;float w=s1(p*vec2(.11,.035)+vec2(uT*.0004,.2))*.6+s1(p*vec2(.31,.09)+.4)*.4;c=mix(c,mix(vec3(.93,.92,.93),vec3(1.,.88,.72),sv)*mix(.13,1.,dag),smoothstep(.58,.95,w)*.34*smoothstep(.04,.25,d.y));}
   gl_FragColor=vec4(c,1.);
   // miljøkartet lagres som RGBE
   if(mil>0.){vec3 q=max(c,vec3(.001))*mil;float e=ceil(log2(max(q.r,max(q.g,q.b))));gl_FragColor=vec4(q/exp2(e),(e+128.)/255.);}}`}));him.renderOrder=-1;him.frustumCulled=false;
 let pm=null;const miljo=R=>{const s=new THREE.Scene,g=pm||(pm=new THREE.PMREMGenerator(R));s.add(him);HS.mil.value=1;const t=g.fromScene(s,0,.1,3000);HS.mil.value=0;s.remove(him);return t};
 // glød: lyse, varme flater (vinduer, sol) lekker litt lys ut over kantene
 const glod=R=>{let T=null,A,B,C,D,b=0,h=0;const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),sc=new THREE.Scene,ge=new THREE.PlaneGeometry(2,2),q=new THREE.Mesh(ge);q.frustumCulled=false;sc.add(q);
  const mk=(f,u,x={})=>new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false,toneMapped:false,...x});
  const lys=mk(`uniform sampler2D t;uniform vec2 d;vec3 g(vec2 p){vec3 c=texture2D(t,p).rgb;float w=smoothstep(.32,.52,c.r-c.b)*smoothstep(.80,.96,c.r)*smoothstep(.45,.7,c.g);return c*w*vec3(1.,.82,.5)+max(vec3(0.),c-.965)*2.;}void main(){gl_FragColor=vec4((g(v+d*vec2(-1.,-1.))+g(v+d*vec2(1.,-1.))+g(v+d*vec2(-1.,1.))+g(v+d))*.25,1.);}`,{t:{value:null},d:{value:new THREE.Vector2}}),
   ut=mk(`uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.196;c+=(texture2D(t,v+d*1.41).rgb+texture2D(t,v-d*1.41).rgb)*.297;c+=(texture2D(t,v+d*3.29).rgb+texture2D(t,v-d*3.29).rgb)*.0945;c+=(texture2D(t,v+d*5.2).rgb+texture2D(t,v-d*5.2).rgb)*.0104;gl_FragColor=vec4(c,1.);}`,{t:{value:null},d:{value:new THREE.Vector2}}),
   sum=mk('uniform sampler2D a;uniform sampler2D b;void main(){gl_FragColor=vec4(texture2D(a,v).rgb*.50+texture2D(b,v).rgb*.75,1.);}',{a:{value:null},b:{value:null}},{blending:THREE.AdditiveBlending,transparent:true}),s0=new THREE.Vector2,o0=new THREE.Vector2;
  const gaa=(m,ma)=>{q.material=ma;R.setRenderTarget(m);R.render(sc,cam)};
  return()=>{R.getDrawingBufferSize(s0);if(s0.x!=b||s0.y!=h){b=s0.x;h=s0.y;if(T){T.dispose();for(const t of[A,B,C,D])t.dispose()}T=new THREE.DataTexture(new Uint8Array(b*h*3),b,h,THREE.RGBFormat);T.unpackAlignment=1;T.minFilter=T.magFilter=THREE.LinearFilter;T.needsUpdate=true;const t=k=>new THREE.WebGLRenderTarget(Math.max(1,b/k|0),Math.max(1,h/k|0),{depthBuffer:false});A=t(4);B=t(4);C=t(12);D=t(12)}
   R.copyFramebufferToTexture(o0,T);const sk=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;
   lys.uniforms.t.value=T;lys.uniforms.d.value.set(1/b,1/h);gaa(A,lys);
   const u=ut.uniforms,blur=(x,y,k)=>{u.t.value=x.texture;u.d.value.set(k/y.width,0);gaa(y,ut);u.t.value=y.texture;u.d.value.set(0,k/x.height);gaa(x,ut)};blur(A,B,1);u.t.value=A.texture;u.d.value.set(1/C.width,0);gaa(D,ut);u.t.value=D.texture;u.d.value.set(0,1/C.height);gaa(C,ut);blur(C,D,1.6);
   sum.uniforms.a.value=A.texture;sum.uniforms.b.value=C.texture;const ac=R.autoClear;R.autoClear=false;gaa(null,sum);R.autoClear=ac;R.shadowMap.autoUpdate=sk}};
 return{U,HS,patch,him,miljo,solv,HOR,glod}})();
