// Percurso, terreno, floresta, obstáculos e céu
const mix=(a,b,t)=>a+(b-a)*t,lim=(v,a,b)=>v<a?a:v>b?b:v;
const sm=(a,b,v)=>{v=lim((v-a)/(b-a),0,1);return v*v*(3-2*v)};
let _sem=42;const rnd=()=>(_sem=(_sem*16807)%2147483647)/2147483647;
const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
let _des=0; // deslocamento do ruído: muda morros e encostas em cada pista
function ruido(x,y){x+=_des;const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);
  return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)}
const fbm=(x,y)=>ruido(x,y)*.55+ruido(x*2.1+7,y*2.1)*.3+ruido(x*4.3,y*4.3+3)*.15;

/* ---------- PERCURSO ----------
   Cada pista nasce de um número (semente). As seis zonas têm sempre a mesma
   progressão de clima e perigo; curvas, relevo, obstáculos e lados são sorteados. */
const PASSO=2,LP=4.7,PX=[],PZ=[],PY=[],PH=[],PK=[],PYS=[],inicioZona=[],eventos=[],rios=[],curvas=[],saltos=[],AE=[],AD=[],zIdx=[],buracos=[];
let N=0,CHEGADA=0,PONTE=null,PISTA=0;
const media=(v,n)=>v.map((_,i)=>{let t=0,q=0;for(let k=-n;k<=n;k+=2){const j=lim(i+k,0,v.length-1);t+=v[j];q++}return t/q});
const emb=v=>{v=v.slice();for(let i=v.length-1;i>0;i--){const j=rnd()*(i+1)|0;[v[i],v[j]]=[v[j],v[i]]}return v};
const COMP={poca:52,pedras:62,tronco:70,buracos:68,salto:104,desliza:80,ponte:180};
function desenharZonas(){
  const enc=rnd()<.5?-1:1; // lado da encosta; do outro fica o precipício
  const Mp=MAPAS[MAPA],E=Mp.ev(emb),Z=[[.024,.6,1.15],[.034,.8,1.7],[.034,.8,1.6],[.036,.8,1.6],[.035,.8,1.5],[.013,.4,.75]].map((v,n)=>({ev:E[n],k:v[0]*(n==5?1:Mp.k),d:[v[1]*Mp.d,v[2]*Mp.d]}));
  let h=0,lado=rnd()<.5?-1:1;
  const zonas=Z.map((z,n)=>{const o=n==0?[[110,0]]:[];
    for(const ev of z.ev){lado=rnd()<.78?-lado:lado;let d=z.d[0]+rnd()*(z.d[1]-z.d[0]),mx=n==5?.5:MAPA=='caracol'?1.2:1.08,a=lim(h+lado*d,-mx,mx);if(Math.abs(a-h)<.42){lado=-lado;a=lim(h+lado*d,-mx,mx)}
      o.push([Math.max(62,Math.abs(a-h)*Math.PI/2/(z.k*(.72+rnd()*.28))),a]);h=a;
      if(!ev){o.push([30+rnd()*30,h]);continue}
      const l=ev=='desliza'||n==4?enc:rnd()<.5?-1:1;
      if(ev=='ponte')o.push([60,h],[70,h,'ponte',l],[55,h]);else o.push([COMP[ev]*(.95+rnd()*.2),h,ev,l])}
    if(n==5){o.push([110,0],[95,0]);h=0}
    return o});
  return{zonas,enc}}
function tempoPrevisto(zonas){let t=0,h=0;for(const zz of zonas)for(const[c,a,ev]of zz){const k=Math.abs(a-h)*Math.PI/2/c;t+=c/Math.min(ev&&ev!='poca'&&ev!='salto'&&ev!='ponte'?24:35,Math.sqrt(7.8/Math.max(k*.8,.0015)));h=a}return t}
function gerarPista(sem){
  PISTA=sem;_sem=sem*7919%2147483646+1;for(let i=0;i<5;i++)rnd();_des=sem%997;
  let P;for(let i=0;i<1500;i++){P=desenharZonas();const t=tempoPrevisto(P.zonas);if(t>MAPAS[MAPA].t[0]&&t<MAPAS[MAPA].t[1]){M_OK=i;break}} // só aceita pistas de duração parecida
  for(const v of[PX,PZ,PY,PH,PK,PYS,inicioZona,eventos,curvas,saltos,AE,AD,zIdx,buracos])v.length=0;
  let x=0,z=0,h=0;
  for(const zona of P.zonas){inicioZona.push(PX.length*PASSO);
    for(const[c,h1,ev,lado]of zona){const n=Math.round(c/PASSO),h0=h,s0=PX.length*PASSO;
      for(let i=0;i<n;i++){h=mix(h0,h1,.5-Math.cos((i+.5)/n*Math.PI)/2);PX.push(x);PZ.push(z);PH.push(h);x+=Math.sin(h)*PASSO;z-=Math.cos(h)*PASSO}
      h=h1;if(ev)eventos.push({tipo:ev,s:s0+c/2,lado:lado||0});
      if(Math.abs(h1-h0)>.3)curvas.push({s:s0+c*.18,dir:Math.sign(h1-h0),k:Math.abs(h1-h0)*Math.PI/2/c})}}
  CHEGADA=PX.length*PASSO-10;
  for(let i=0;i<80;i++){z-=PASSO;PX.push(x);PZ.push(z);PH.push(0)}
  N=PX.length;for(let i=0;i<N;i++)PK.push((PH[Math.min(N-1,i+1)]-PH[Math.max(0,i-1)])/(2*PASSO));
  PONTE=eventos.find(e=>e.tipo=='ponte');PONTE.a=PONTE.s-27;PONTE.b=PONTE.s+27;
  const f=[rnd()*6,rnd()*6,rnd()*6],y0=s=>12*Math.sin(s/190+f[0])+5*Math.sin(s/71+f[1])+3*Math.sin(s/43+f[2]);
  for(let i=0;i<N;i++)PY.push(y0(i*PASSO)*sm(20,220,i*PASSO));
  {const a=Math.floor((PONTE.a-14)/PASSO),b=Math.ceil((PONTE.b+14)/PASSO),ya=PY[a],yb=PY[b];
   for(let i=a-30;i<=b+30;i++){const l=mix(ya,yb,lim((i-a)/(b-a),0,1));PY[i]=mix(PY[i],l,sm(a-30,a,i)*(1-sm(b,b+30,i)))}}
  for(const e of eventos)if(e.tipo=='salto')saltos.push(e.s);
  // rios da lama: parte das poças vira travessia; a estrada fica nivelada ali para a água assentar
  rios.length=0;if(TEMA.rios){let k=0;for(const e of eventos)if(e.tipo=='poca'&&k++%4!=1){e.tipo='rio';const r=17+hash(sem*.13,k)*5,m=Math.round(e.s/PASSO),Y=PY[m],n=Math.ceil((r+9)/PASSO);
    for(let i=m-n-18;i<=m+n+18;i++)if(i>=0&&i<N)PY[i]=mix(PY[i],Y,1-sm(n,n+18,Math.abs(i-m)));e.r=r;rios.push({s:e.s,r,y:Y-.27,f:.66,x:PX[m],z:PZ[m],h:PH[m]})}}
  PYS.push(...media(PY,50));
  const ld=rnd()<.5?-1:1,s1=inicioZona[1]+150+rnd()*150,e1=[],d1=[];
  for(let i=0;i<N;i++){const s=i*PASSO,prec=s>inicioZona[3]+10&&s<inicioZona[5]-20&&Math.abs(s-PONTE.s)>55;
    let e=.3+.6*ruido(s/90,1),d=.3+.6*ruido(s/90,9);
    if(prec){e=-P.enc;d=P.enc}else if(s>s1&&s<s1+200){if(ld<0)e=-.7;else d=-.7}
    if(rios.some(q=>Math.abs(s-q.s)<q.r+34)){e=.22;d=.22}
    e1.push(e);d1.push(d)}
  AE.push(...media(e1,14));AD.push(...media(d1,14));
  {let i=0;for(let k=0;k<-PZ[N-1]/2+2;k++){while(i<N-1&&-PZ[i]<k*2)i++;zIdx.push(i)}}
  for(const e of eventos)if(e.tipo=='buracos')for(let k=0;k<7;k++)buracos.push({s:e.s-28+k*9,d:(rnd()*2-1)*3,r:1+rnd()*.5})}
const RAMPA=1.75,rampa=s=>{let y=0;for(const p of saltos){const u=s-p;if(u>-16&&u<4)y+=u<0?RAMPA*Math.pow((u+16)/16,1.6):RAMPA*(1-u/4)}return y};
const noDeck=s=>{for(const p of saltos)if(s>p-15.6&&s<p+.15)return true;return false};
let M_OK=-1; // sorteios até achar uma pista na duração certa
const idxZ=z=>zIdx[lim(Math.round(-z/2),0,zIdx.length-1)];
function local(x,z,i0,jan){ // ponto da estrada mais próximo -> {i,s,d}
  if(i0===undefined){i0=idxZ(z);jan=Math.min(110,8+Math.abs(x-PX[i0])*.55|0)}
  let bi=i0,bd=1e18;const a=Math.max(0,i0-jan),b=Math.min(N-1,i0+jan),pa=jan>40?2:1;
  for(let i=a;i<=b;i+=pa){const q=(PX[i]-x)**2+(PZ[i]-z)**2;if(q<bd){bd=q;bi=i}}
  const h=PH[bi],dx=x-PX[bi],dz=z-PZ[bi];
  let u=dx*Math.sin(h)-dz*Math.cos(h);
  const d=dx*Math.cos(h)+dz*Math.sin(h);
  if(bi>0&&bi<N-1)u=lim(u,-PASSO,PASSO);
  return{i:bi,s:bi*PASSO+u,d}
}
const lerpA=(v,s)=>{const f=lim(s/PASSO,0,N-1.001),i=f|0;return mix(v[i],v[i+1],f-i)};
const ponto=(s,d)=>{const f=lim(s/PASSO,0,N-1.001),i=f|0,t=f-i,h=mix(PH[i],PH[i+1],t);return[mix(PX[i],PX[i+1],t)+Math.cos(h)*d,mix(PZ[i],PZ[i+1],t)+Math.sin(h)*d,h]};
const ravina=s=>sm(PONTE.a-7,PONTE.a+7,s)*(1-sm(PONTE.b-7,PONTE.b+7,s));
function alturaLisa(s,d,x,z){ // relevo sem as irregularidades pequenas
  const r=Math.abs(d);
  let y=mix(lerpA(PY,s),lerpA(PYS,idxZ(z)*PASSO),sm(14,80,r))+rampa(s)*(1-sm(LP,7.5,r));
  if(r>6){const A=lerpA(d<0?AE:AD,s);
    y+=A>0?A*(17*sm(8,48,r)+.28*Math.max(0,r-45)):A*38*sm(8.2,38,r);
    y+=(fbm(x*.03,z*.03)-.5)*10*sm(9,42,r)}
  const rv=ravina(s);if(rv>0)y-=rv*30;
  for(const q of rios){const u=Math.abs(s-q.s);if(u<q.r+9&&r<118)y=mix(y,q.y-q.f,(1-sm(q.r-7,q.r+8,u))*(1-sm(80,116,r)))} // leito do rio
  return y}
function detalhe(s,d,x,z){const r=Math.abs(d);if(r<4.4&&noDeck(s))return .05; // tábuas da rampa
  let y=(ruido(x*.7,z*.7)-.5)*.13+(ruido(x*.22,z*.22)-.5)*.2;
  if(r<4)y-=.09*Math.exp(-(((r-1.5)/.4)**2));if(TEMA.rug<1)y*=mix(TEMA.rug,1,sm(5.6,7,r));
  y-=.3*Math.exp(-(((r-6.6)/.9)**2));
  for(const b of buracos){const q=((s-b.s)**2+(d-b.d)**2)/(b.r*b.r);if(q<3)y-=.3*Math.exp(-q*1.5)}
  return y}
const noRio=(s,m=0)=>rios.some(q=>Math.abs(s-q.s)<q.r+m);
const naPonte=(s,d)=>s>PONTE.a-6&&s<PONTE.b+6&&Math.abs(d)<3.4;
function chao(x,z,i,jan){const p=i===undefined?local(x,z):local(x,z,i,jan||12);
  if(naPonte(p.s,p.d)){p.liso=lerpA(PY,p.s)+.05;p.det=Math.sin(p.s*9)*.012}
  else{p.liso=alturaLisa(p.s,p.d,x,z);p.det=detalhe(p.s,p.d,x,z)}
  p.y=p.liso+p.det;return p}

/* ---------- TEXTURAS GERADAS ---------- */
const aniso=16;
function tela(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function ruidoRep(x,y,p){const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const q=n=>((n%p)+p)%p;
  return mix(mix(hash(q(i),q(j)),hash(q(i+1),q(j)),a),mix(hash(q(i),q(j+1)),hash(q(i+1),q(j+1)),a),b)}
function texRelevo(fn,cor,forca,n=256){
  const a=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++)a[y*n+x]=fn(x/n,y/n);
  const c3=tela(n,n),g3=c3.getContext('2d'),i3=g3.createImageData(n,n);
  const c1=tela(n,n),c2=tela(n,n),g1=c1.getContext('2d'),g2=c2.getContext('2d'),i1=g1.createImageData(n,n),i2=g2.createImageData(n,n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=y*n+x,v=a[k],dx=(a[y*n+(x+1)%n]-a[y*n+(x+n-1)%n])*forca,dy=(a[((y+1)%n)*n+x]-a[((y+n-1)%n)*n+x])*forca,l=Math.hypot(dx,dy,1);
    const c=cor(v,x/n,y/n);i1.data.set([c[0],c[1],c[2],255],k*4);i2.data.set([(-dx/l*.5+.5)*255,(dy/l*.5+.5)*255,(1/l*.5+.5)*255,255],k*4);const q=lim(.55+v*.6+Math.min(.2,l*.02),.3,1)*255;i3.data.set([255,q,0,255],k*4)}
  g3.putImageData(i3,0,0);g1.putImageData(i1,0,0);g2.putImageData(i2,0,0);
  const mk=(c,s)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=aniso;if(s)t.encoding=THREE.sRGBEncoding;return t};
  return{map:mk(c1,1),normalMap:mk(c2),roughnessMap:mk(c3)}}
// normal map a partir de uma imagem já desenhada (casca e galhos)
function normalDaTela(c,forca){const n=c.width,m=c.height,d=c.getContext('2d').getImageData(0,0,n,m).data,o=tela(n,m),g=o.getContext('2d'),im=g.createImageData(n,m),h=(x,y)=>{const k=(((y+m)%m)*n+(x+n)%n)*4;return(d[k]+d[k+1]+d[k+2])*d[k+3]/195075};
  for(let y=0;y<m;y++)for(let x=0;x<n;x++){const dx=(h(x+1,y)-h(x-1,y))*forca,dy=(h(x,y+1)-h(x,y-1))*forca,l=Math.hypot(dx,dy,1);im.data.set([(-dx/l*.5+.5)*255,(dy/l*.5+.5)*255,(1/l*.5+.5)*255,255],(y*n+x)*4)}
  g.putImageData(im,0,0);const t=new THREE.CanvasTexture(o);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=aniso;return t}
// torrões e pedrinhas: camada fina de relevo usada de perto
function texDetalhe(){const P=[];for(let i=0;i<260;i++)P.push([rnd(),rnd(),.006+Math.pow(rnd(),3)*.022,.25+rnd()*.5]);const G=16,gr=Array.from({length:G*G},()=>[]);
  for(const p of P)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const i=((p[0]*G|0)+a+G)%G,j=((p[1]*G|0)+b+G)%G;gr[j*G+i].push(p)}
  return texRelevo((u,v)=>{let h=oit(u,v,14)*.6;const wx=(ruidoRep(u*42,v*42,42)-.5)*.016,wy=(ruidoRep(u*42+9,v*42+5,42)-.5)*.016;for(const p of gr[(v*G|0)*G+(u*G|0)]){let x=Math.abs(u+wx-p[0]),y=Math.abs(v+wy-p[1]);x=Math.min(x,1-x);y=Math.min(y,1-y);const q=(x*x+y*y)/(p[2]*p[2]);if(q<1)h=Math.max(h,.22+Math.pow(1-q,.35)*(.12+p[2]*13)*p[3])}return h},v=>{const k=130+v*110;return[k,k,k]},5,512)}
const oit=(u,v,p)=>ruidoRep(u*p,v*p,p)*.5+ruidoRep(u*p*2,v*p*2,p*2)*.28+ruidoRep(u*p*5,v*p*5,p*5)*.22;

// ruído calculado na placa de vídeo: trechos encharcados, úmidos e secos, sem repetição visível
const FINO=`
  float perto=smoothstep(24.,4.,vViewPosition.z);normal=normalize(mix(nLiso,normal,smoothstep(110.,18.,vViewPosition.z)));
  if(perto>.01){vec3 d1=texture2D(uDet,vUv*ESC).xyz*2.-1.;d1.xy*=FOR*perto;normal=perturbNormal2Arb(-vViewPosition,normal,d1,faceDirection);}`;
const ANEIS=`
vec2 aneis(vec2 p,float t){vec2 s=vec2(0.);for(int k=0;k<2;k++){vec2 q=p*(2.1+float(k)*1.3)+float(k)*7.3,c=floor(q),f=fract(q)-.5;float r=fract(sin(dot(c,vec2(12.7,78.2)))*4375.5),t1=t*1.5+r*6.;float ph=fract(t1);vec2 o=(vec2(fract(sin(dot(c+floor(t1),vec2(39.3,11.1)))*9543.),fract(sin(dot(c+floor(t1),vec2(73.1,52.2)))*1543.))-.5)*.4;
  vec2 v=f-o;float d=length(v),w=d-ph*.34;s+=v/max(d,.01)*sin(w*62.)*exp(-w*w*700.)*(1.-ph)*smoothstep(.5,.4,max(abs(f.x),abs(f.y)));}return s;}
`;
// gelo: rachaduras brancas em duas profundidades e bolhas presas, com paralaxe de verdade
const GELO=`
float gh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
vec2 gh2(vec2 p){return vec2(gh(p),gh(p+17.3));}
float racha(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),d=g+gh2(i+g)-f;float q=dot(d,d);if(q<a){b=a;a=q;}else if(q<b)b=q;}return sqrt(b)-sqrt(a);}
vec3 gelo(vec2 p,vec3 v,float n){vec2 k=v.xz/max(.22,-v.y);vec2 p1=p+k*.05,p2=p+k*.34;float w=n*.35;
  vec2 e=vec2(sin(p.y*1.9+p.x*.7),cos(p.x*2.3-p.y*.6))*.16+vec2(sin(p.y*6.1),cos(p.x*5.3))*.035;float ma=smoothstep(.38,.72,n),mb=smoothstep(.7,.3,n);
  float r1=smoothstep(.022,.0,racha(p*.34+e*.5))*(.12+.75*ma),r2=smoothstep(.05,.0,racha(p1*1.15+e))*.34*ma,r3=smoothstep(.2,.0,racha(p2*.45+e+4.))*.32*(.35+mb);
  vec2 q=p2*7.,c=floor(q);float bo=smoothstep(.2*gh(c+3.),.0,length(fract(q)-.5-(gh2(c)-.5)*.5))*step(.62,gh(c+9.))*.5;
  vec3 f=mix(vec3(.010,.055,.095),vec3(.05,.17,.235),n);return f+vec3(.55,.70,.78)*r1+vec3(.34,.52,.60)*r2+vec3(.12,.27,.34)*(r3+bo);}
`;
const REFL={tex:{value:null},m:{value:new THREE.Matrix4()},on:{value:0}};
function aguaReal(mat,fundo,rio){const T=TEMA;mat.customProgramCacheKey=()=>'agua'+T.id+!!rio;mat.onBeforeCompile=s=>{s.uniforms.uT=CACHE.tempo;s.uniforms.uFundo={value:fundo};s.uniforms.uRefl=REFL.tex;s.uniforms.uRM=REFL.m;s.uniforms.uRon=REFL.on;
  s.vertexShader='varying vec3 vM;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvM=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader='uniform float uT,uRon;uniform sampler2D uFundo,uRefl;uniform mat4 uRM;varying vec3 vM;vec2 ond;'+GELO+ANEIS+s.fragmentShader
  .replace('#include <color_fragment>',`float fundo=1.;
    #ifdef USE_COLOR_ALPHA
    fundo=vColor.a;diffuseColor.a*=${T.id=='gelo'?'smoothstep(.0,.75,vColor.a)':'vColor.a'};
    #endif
    ond=${T.aneis?'aneis(vM.xz,uT)*smoothstep(40.,8.,vViewPosition.z)':'vec2(0.)'};
    ${T.id=='gelo'?`{ // refração: o raio entorta ao entrar no gelo (índice 1,31) e enxerga rachaduras e bolhas no fundo
      vec3 I=normalize(vM-cameraPosition),R=refract(I,vec3(0.,1.,0.),1./1.31);float n=gh(floor(vM.xz*.01));vec2 g=vM.xz+vec2(3000.,9000.);vec2 gi=floor(g*.4),gf=fract(g*.4);gf=gf*gf*(3.-2.*gf);n=mix(mix(gh(gi),gh(gi+vec2(1,0)),gf.x),mix(gh(gi+vec2(0,1)),gh(gi+vec2(1,1)),gf.x),gf.y);
      diffuseColor.rgb=gelo(g,R,n);}`:T.seca&&!rio?`{ // areia fofa: mais clara, com ondinhas do vento
      vec2 g=vM.xz+vec2(3000.,9000.);float o=sin((g.x*.8+g.y*1.2+sin(g.x*.9)*.6+sin(g.y*.7)*.8)*6.5)*.5+.5;diffuseColor.rgb=vec3(.70,.46,.25)*(.86+.2*o)*(.95+.1*gh(floor(g*40.)));}`
    :`{ // refração: o raio entorta ao entrar na água (índice 1,33) e enxerga o fundo deslocado
      vec3 I=normalize(vM-cameraPosition),R=refract(I,normalize(vec3(ond.x*.35+sin(vM.x*2.3+uT*1.9)*.03,1.,ond.y*.35+cos(vM.z*2.1+uT*1.6)*.03)),1./1.33);float pf=${T.rios&&rio?'.62':'.32'}*fundo;
      vec2 q=(vM.xz+R.xz/max(.25,-R.y)*pf)/3.2;vec3 b=texture2D(uFundo,q).rgb;b*=b;float cam=pf/max(.25,-R.y);
      diffuseColor.rgb=b*1.5*exp(-cam*vec3(1.6,2.1,3.2))+${T.rios&&rio?'vec3(.105,.078,.046)':'vec3(.03,.026,.018)'}*(1.-exp(-cam*2.5));
      ${T.rios&&rio?`{vec2 c=vec2(vUv.x*1.1-uT*1.5,vUv.y*3.6);vec2 i=floor(c),w=fract(c);w=w*w*(3.-2.*w);float n=mix(mix(gh(i),gh(i+vec2(1,0)),w.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),w.x),w.y);
        c=vec2(vUv.x*3.1-uT*2.3,vUv.y*9.);i=floor(c);w=fract(c);w=w*w*(3.-2.*w);n=n*.6+.4*mix(mix(gh(i),gh(i+vec2(1,0)),w.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),w.x),w.y);
        float es=smoothstep(.62,.86,n)*.42+smoothstep(.55,.15,abs(fundo-.42)*2.2)*smoothstep(.35,.7,n)*.55;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.42,.35),es);diffuseColor.a=max(diffuseColor.a*.97,0.);}`:''}}`}`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    normal=normalize(normal+(viewMatrix*vec4(ond.x*.9,0.,ond.y*.9,0.)).xyz);`)
  .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`if(uRon>.5){vec4 rp=uRM*vec4(vM,1.);vec2 ru=rp.xy/rp.w*.5+.5+ond*.03+(normal.xy)*.012;vec3 rc=texture2D(uRefl,ru).rgb;
      float F=${T.id=='gelo'?'.12+.88':'.05+.95'}*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.2);float bo=smoothstep(0.,.05,ru.x)*smoothstep(1.,.95,ru.x)*smoothstep(1.,.95,ru.y);outgoingLight=mix(outgoingLight,rc,F*bo*.92);}
    gl_FragColor = vec4( outgoingLight, diffuseColor.a );`)}}
function molhar(mat,estrada){if(mat.userData.ok)return;mat.userData.ok=1;const T=TEMA;mat.customProgramCacheKey=()=>'molha'+estrada+T.id;mat.onBeforeCompile=s=>{s.uniforms.uDet={value:CACHE.texDet.normalMap};s.uniforms.uT=CACHE.tempo;
  s.vertexShader='varying vec3 vM;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvM=position;');
  s.fragmentShader='uniform sampler2D uDet;uniform float uT;'+ANEIS+GELO+`varying vec3 vM;float uM1;float hq(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  float nq(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hq(i),hq(i+vec2(1,0)),f.x),mix(hq(i+vec2(0,1)),hq(i+vec2(1,1)),f.x),f.y);}\n`+s.fragmentShader
  .replace('#include <color_fragment>','#include <color_fragment>\n'+(estrada?T.estrada:T.terreno))
  .replace('#include <normal_fragment_maps>','vec3 nLiso=normal;\n#include <normal_fragment_maps>\n'+FINO.replace('ESC',estrada?'vec2(5.)':'vec2(2.6)').replace('FOR',T.fino[estrada?0:1])+(estrada?`
   normal=normalize(mix(normal,nLiso,uM1*${T.liso})); // gelo e água alisam o relevo
   ${T.aneis?'if(perto>.01&&uM1>.4){vec2 w=aneis(vM.xz,uT)*uM1*perto*.55;normal=normalize(normal+(viewMatrix*vec4(w.x,0.,w.y,0.)).xyz);}':''}`:''))
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(estrada?'roughnessFactor=mix('+T.asp[0]+','+T.asp[1]+',uM1)*mix(1.25,1.,smoothstep(60.,12.,vViewPosition.z))*(.55+.6*roughnessFactor/max(roughness,.01));':'roughnessFactor=mix(.95,.65,uM1)*(.6+.5*roughnessFactor/max(roughness,.01));'))}}
function nevar(mat,q=.35){const nv=TEMA.neve;if(!nv)return mat;const id=TEMA.id;mat.customProgramCacheKey=()=>'neve'+q+id;mat.onBeforeCompile=s=>{s.vertexShader='varying float vNy;varying vec3 vNm;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec4 n0=vec4(objectNormal,0.);
    #ifdef USE_INSTANCING
    n0=instanceMatrix*n0;
    #endif
    vNy=normalize((modelMatrix*n0).xyz).y;vNm=position;`);
  s.fragmentShader='varying float vNy;varying vec3 vNm;float nvv;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    {float r=fract(sin(dot(floor(vNm*9.),vec3(12.9,78.2,37.7)))*43758.5);nvv=smoothstep(${q.toFixed(2)},${(q+.28).toFixed(2)},vNy+(r-.5)*.12);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(${nv.map(v=>v.toFixed(3))}),nvv);}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.92,nvv);')};return mat}
const CACHE={},DO_TEMA=new Set(['texLama','texChao','matEst','matTer','matAgua','veg','imp','matRio','matRioV','rampa']);
const guarda=(k,f)=>{if(DO_TEMA.has(k))k+='@'+TEMA.id;return CACHE[k]||(CACHE[k]=f())};
const soltar=v=>{if(!v)return;if(v.isTexture||v.isMaterial||v.isBufferGeometry||v.isWebGLRenderTarget){if(v.isMaterial)for(const k of['map','normalMap','roughnessMap'])v[k]&&v[k].dispose();v.dispose()}else if(typeof v=='object')Object.values(v).forEach(soltar)};
const limparTemas=()=>{for(const k in CACHE)if(k.includes('@')&&!k.endsWith('@'+TEMA.id)){soltar(CACHE[k]);delete CACHE[k]}}; // libera a memória da estrada anterior
function fotografarArvores(R,geos,tex){const tam=TEMA.tam;return geos.map((G,i)=>{const[w,h]=tam[i],c=new THREE.Scene(),m=new THREE.Mesh(G,new THREE.MeshBasicMaterial({map:tex,alphaTest:.3,side:THREE.DoubleSide,color:0xd8e4d8}));c.add(m);m.frustumCulled=false;
    const k=new THREE.OrthographicCamera(-w/2,w/2,h,-.4,-20,20),t=new THREE.WebGLRenderTarget(256,512,{encoding:THREE.sRGBEncoding,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,anisotropy:4}),ant=R.getClearColor(new THREE.Color()),al=R.getClearAlpha();
    R.setClearColor(0x16210f,0);R.setRenderTarget(t);R.clear();R.render(c,k);R.setRenderTarget(null);R.setClearColor(ant,al);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-w/2,-.4,0,w/2,-.4,0,-w/2,h,0,w/2,h,0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,.8,.6,0,.8,.6,0,.9,.4,0,.9,.4],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));g.setIndex([0,1,2,2,1,3]);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),150);
    const mt=new THREE.MeshStandardMaterial({map:t.texture,alphaTest:.35,side:THREE.DoubleSide,roughness:1,envMapIntensity:.4});
    mt.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;{vec3 o=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;vec2 d=normalize(cameraPosition.xz-o.xz);transformed=vec3(position.x*d.y,position.y,-position.x*d.x);}`);
      s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))};
    return{g,mt,t}})}
/* quantização: normais em 16 bits, cores em 8 bits. Mesma aparência, bem menos memória */
let bytesA=0,bytesD=0;
function quantizar(g){if(g.userData.q)return;g.userData.q=1;for(const n in g.attributes)bytesA+=g.attributes[n].array.byteLength;
  const N0=g.attributes.normal,C0=g.attributes.color;if(N0&&N0.array instanceof Float32Array){const a=new Int16Array(N0.count*3);for(let i=0;i<a.length;i++)a[i]=Math.round(lim(N0.array[i],-1,1)*32767);g.setAttribute('normal',new THREE.BufferAttribute(a,3,true))}
  if(C0&&C0.array instanceof Float32Array){const z=C0.itemSize,a=new Uint8Array(C0.count*z);for(let i=0;i<a.length;i++)a[i]=Math.round(lim(C0.array[i],0,1)*255);g.setAttribute('color',new THREE.BufferAttribute(a,z,true))}
  for(const n in g.attributes)bytesD+=g.attributes[n].array.byteLength}
function criarMundo(raiz,leve,R){
  const T=TEMA;
  const cena=new THREE.Group();raiz.add(cena);
  const M={grupo:cena,tempo:guarda('tempo',()=>({value:0})),vento:guarda('vento',()=>({value:.5})),arvores:[],obst:[],cel:new Map(),blocos:[],desl:[]};
  guarda('texDet',texDetalhe);guarda('solV',()=>({value:new THREE.Vector3()}));guarda('solC',()=>({value:new THREE.Color()}));
  const texLama=guarda('texLama',()=>texRelevo((u,v)=>{if(T.id=='asfalto')return ruidoRep(u*90,v*90,90)*.5+ruidoRep(u*160,v*160,160)*.3;const t=Math.abs(Math.abs(u-.5)*14-1.6);return oit(u,v,8)*.8-(t<.55?.24*(1-t/.55)-.05*Math.sin(v*Math.PI*56)*ruidoRep(u*9,v*9,9):0)},v=>{const k=T.estK[0]+v*T.estK[1];return T.estT.map(c=>Math.min(255,c*k))},9,innerWidth*devicePixelRatio>900?1024:512));
  const texChao=guarda('texChao',()=>texRelevo((u,v)=>oit(u,v,10),v=>{const k=T.chK[0]+v*T.chK[1];return T.chT.map(c=>Math.min(255,c*k))},3.4));
  const matEst=guarda('matEst',()=>new THREE.MeshStandardMaterial({...texLama,vertexColors:true,roughness:.33,envMapIntensity:.85}));matEst.normalScale.setScalar(T.nE||1.9);
  const matTer=guarda('matTer',()=>new THREE.MeshStandardMaterial({...texChao,vertexColors:true,roughness:.86,envMapIntensity:.4}));
  M.matEst=matEst;molhar(matEst,true);molhar(matTer,false);
  const geo=(p,uv,cor,idx)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));if(cor)g.setAttribute('color',new THREE.Float32BufferAttribute(cor,cor.length/(p.length/3)));g.setIndex(idx);g.computeVertexNormals();return g};
  const add=(m,s)=>{M.blocos.push({m,s});cena.add(m);if(m.isGroup)m.traverse(o=>o.layers.enable(1));return m}; // camada 1 = aparece no reflexo da água

  // onde ficam as placas de patrocínio: do lado mais visível, longe da ponte
  const PLACAS=[];{let l=1;const livre=s=>Math.abs(s-PONTE.s)>62&&!noRio(s,12)&&saltos.every(p=>s<p-46||s>p+30);
    for(let s=78;s<CHEGADA-40;s+=125){let q=s;while(!livre(q)&&q<s+100)q+=6;if(!livre(q)||q>CHEGADA-30)continue;
      const k=PK[lim(Math.round((q-12)/PASSO),0,N-1)];l=Math.abs(k)>.009?-Math.sign(k):-l;const A=x=>lerpA(x<0?AE:AD,q);if(A(l)<-.15&&A(-l)>A(l))l=-l;PLACAS.push({s:q,l,d:A(l)<-.15?8.7:10.2})}
    for(const x of[-1,1])PLACAS.push({s:62,l:x,d:11.5},{s:CHEGADA+16,l:x,d:11})}
  const tapaPlaca=(s,d)=>PLACAS.some(p=>s>p.s-44&&s<p.s+3.5&&d*p.l>0&&Math.abs(d)<p.d+6.5);
  // terreno em blocos
  const col=[0,3,6,9,12,16,21,28,38,52,70,95,130,180],cols=[...col.slice(1).reverse().map(v=>-v),...col],nc=cols.length;
  const zf=PZ[N-1]-120,DZ=2.5;
  const linhas=Math.ceil((70-zf)/DZ),LB=40;
  const linha=r=>{const z=70-r*DZ,i=idxZ(z),o=[];for(const c of cols){const x=PX[i]+(z>0?0:(PZ[i]-z)*Math.tan(PH[i]))+c,p=local(x,z),a=Math.abs(p.d);
      let y=alturaLisa(p.s,p.d,x,z)+detalhe(p.s,p.d,x,z);
      if(a<8)y-=.7*(1-sm(5.2,7.6,a));
      const b=1-sm(6,11,a),n=fbm(x*.07,z*.07),A=lerpA(p.d<0?AE:AD,p.s);
      let ro=sm(.55,.72,n)*.4;if(A<0)ro=Math.max(ro,sm(10,17,a)*(1-sm(40,60,a)));ro=Math.max(ro,ravina(p.s)*.9);
      const[v,q,l]=T.ter(n);
      o.push([x,y,z,...[0,1,2].map(k=>mix(mix(v[k],q[k],ro),l[k],b))])}return o};
  let ant=null;
  for(let r0=0;r0<linhas;r0+=LB){const p=[],uv=[],c=[],id=[],n=Math.min(LB,linhas-r0);
    for(let r=0;r<=n;r++){const L=r==0&&ant?ant:linha(r0+r);if(r==n)ant=L;
      for(const v of L){p.push(v[0],v[1],v[2]);uv.push(v[0]/7,v[2]/7);c.push(v[3],v[4],v[5])}
      if(r<n)for(let k=0;k<nc-1;k++){const a=r*nc+k,b=a+nc;id.push(a,a+1,b,b,a+1,b+1)}}
    const m=new THREE.Mesh(geo(p,uv,c,id),matTer);m.receiveShadow=true;add(m,idxZ(70-(r0+n/2)*DZ)*PASSO)}

  // estrada
  const lat=[-7.4,-6,-4.7,-3.2,-2.2,-1.5,-.8,0,.8,1.5,2.2,3.2,4.7,6,7.4],nl=lat.length;
  for(let i0=0;i0<N-1;i0+=50){const p=[],uv=[],c=[],id=[],n=Math.min(50,N-1-i0);
    for(let k=0;k<=n;k++){const i=i0+k,s=i*PASSO;for(const d of lat){const x=PX[i]+Math.cos(PH[i])*d,z=PZ[i]+Math.sin(PH[i])*d,a=Math.abs(d);
        p.push(x,alturaLisa(s,d,x,z)+detalhe(s,d,x,z)-(a>7?.5:0)-(a<4.4&&noDeck(s-1.9)|a<4.4&&noDeck(s+1.9)?.25:0),z);uv.push(d/14.8+.5,s/14.8);
        const e=sm(4.5,7,a),w=.8+.35*ruido(x*.15,z*.15);c.push(w*mix(1,.72,e),w*mix(1,.76,e),w*mix(1,.7,e))}
      if(k<n&&!(s>PONTE.a-3&&s<PONTE.b+1))for(let q=0;q<nl-1;q++){const a=k*nl+q,b=a+nl;id.push(a,a+1,b,b,a+1,b+1)}}
    const m=new THREE.Mesh(geo(p,uv,c,id),matEst);m.receiveShadow=true;add(m,(i0+25)*PASSO)}

  // poças
  const texAgua=guarda('texAgua',()=>texRelevo((u,v)=>oit(u,v,14),()=>[255,255,255],1.1));
  const matAgua=guarda('matAgua',()=>new THREE.MeshStandardMaterial({color:0xffffff,roughness:T.aguaR,metalness:0,normalMap:texAgua.normalMap,vertexColors:true,transparent:true,depthWrite:false,envMapIntensity:T.seca?.4:1.7,polygonOffset:true,polygonOffsetFactor:-2}));
  M.matAgua=matAgua;aguaReal(matAgua,texLama.map);matAgua.normalScale.set(.25,.25);
  _sem=PISTA*7919%2147483646+33; // poças iguais para o mesmo número de pista
  M.pocas=[];
  const poca=(s,d,rs,rd,funda)=>{const p=[],uv=[],c=[],id=[],na=22,sd=rnd()*50;
    for(let r=0;r<4;r++)for(let a=0;a<na;a++){const t=a/na*Math.PI*2,f=r/3*(.75+.45*ruido(Math.cos(t)*1.6+sd,Math.sin(t)*1.6)),S=s+Math.sin(t)*rs*f,D=lim(d+Math.cos(t)*rd*f,-6,6),q=ponto(S,D);
      p.push(q[0],alturaLisa(S,D,q[0],q[1])+detalhe(S,D,q[0],q[1])*.55+.035,q[1]);uv.push(q[0]/3,q[1]/3);c.push(1,1,1,r==3?0:r==2?.8:.92);
      if(r<3){const b=(a+1)%na;id.push(r*na+a,r*na+b,(r+1)*na+a,(r+1)*na+a,r*na+b,(r+1)*na+b)}}
    const g=geo(p,uv,c,id),nn=g.attributes.normal;for(let i=0;i<nn.count;i++)nn.setXYZ(i,0,1,0);
    const m=new THREE.Mesh(g,matAgua);m.renderOrder=1;add(m,s);M.pocas.push({y:p[1],s,d,rs:rs*.85,rd:rd*.85,funda})};
  const longe=s=>!noRio(s,10)&&Math.abs(s-PONTE.s)>42&&saltos.every(p=>Math.abs(s-p)>22);
  for(let s=70;s<CHEGADA;s+=17+rnd()*22)if(longe(s))poca(s,(rnd()<.5?-1:1)*(1.2+rnd()*2),2+rnd()*3.5,.5+rnd()*.9,false);
  for(const e of eventos)if(e.tipo=='poca')poca(e.s,0,11,4.6,true);
  for(const b of buracos)poca(b.s,b.d,b.r*.9,b.r*.9,false);

  // rios: lâmina de água que atravessa o vale; some onde o chão sobe
  M.rios=rios;for(const q of rios){const p=[],uv=[],c=[],id=[],D=[-112,-90,-70,-54,-42,-32,-24,-18,-13,-9.5,-7,-5,-3,-1,1,3,5,7,9.5,13,18,24,32,42,54,70,90,112],nd=D.length,ns=Math.ceil((q.r+10)*2/1.6);
    for(let i=0;i<=ns;i++)for(let j=0;j<nd;j++){const u=-(q.r+10)+i/ns*(q.r+10)*2,x=q.x+Math.cos(q.h)*D[j]+Math.sin(q.h)*u,z=q.z+Math.sin(q.h)*D[j]-Math.cos(q.h)*u,l=local(x,z),g=q.y-alturaLisa(l.s,l.d,x,z);
      p.push(x,q.y,z);uv.push(D[j]/4,u/4);c.push(1,1,1,g>1.6?0:lim(g/.42,0,1));if(i<ns&&j<nd-1){const a=i*nd+j,b=a+nd;id.push(a,a+1,b,b,a+1,b+1)}}
    const g=geo(p,uv,c,id),nn=g.attributes.normal;for(let i=0;i<nn.count;i++)nn.setXYZ(i,0,1,0);
    const m=new THREE.Mesh(g,guarda('matRioV',()=>{const m=new THREE.MeshStandardMaterial({roughness:.24,normalMap:texAgua.normalMap,vertexColors:true,transparent:true,depthWrite:false,envMapIntensity:1.3});m.normalScale.set(.6,.6);aguaReal(m,texLama.map,true);return m}));m.renderOrder=2;add(m,q.s);
    for(const o of[-.6,.2,1])M.pocas.push({y:q.y,s:q.s+o*q.r,d:0,rs:.001,rd:.001,funda:false})}

  // vegetação
  const{matArv,profArv,geos,matCap,gCap,gPed,matPed}=guarda('veg',()=>{
  const cr=tela(512,512),g=cr.getContext('2d');
  { // galho de pinheiro (metade de cima) e casca (faixa de baixo)
    g.lineCap='round';
    const galho=(x,y,a,c,n)=>{const ex=x+Math.cos(a)*c,ey=y+Math.sin(a)*c;g.strokeStyle='#33291d';g.lineWidth=n?5:2;g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey);g.stroke();
      for(let t=.04;t<1;t+=n?.012:.035)for(const l of[-1,1]){const px=mix(x,ex,t),py=mix(y,ey,t),aa=a+l*(.75+rnd()*.5),cc=(n?26:20)*(1.1-t*.5)*(.6+rnd()*.6);
        const k=.55+rnd()*.75;g.strokeStyle=`rgb(${T.folha(rnd,k,l).map(v=>v|0)})`;g.lineWidth=2.4;g.beginPath();g.moveTo(px,py);g.lineTo(px+Math.cos(aa)*cc,py+Math.sin(aa)*cc);g.stroke()}
      if(n)for(let t=.12;t<.95;t+=.095)for(const l of[-1,1])galho(mix(x,ex,t),mix(y,ey,t),a+l*(.8+rnd()*.25),c*.36*(1.15-t),0)};
    if(T.arv=='cacto'){ // pele do cacto: gomos verticais e espinhos claros
      for(let x=0;x<512;x++){const f=Math.abs((x/512*12)%1-.5)*2,k=.45+.62*f;g.fillStyle=`rgb(${92*k|0},${122*k|0},${70*k|0})`;g.fillRect(x,0,1,512)}
      for(let i=0;i<12;i++)for(let y=6;y<512;y+=13){const x=(i+(i%1))/12*512;g.strokeStyle='rgba(236,222,182,.85)';g.lineWidth=1.3;for(const q of[-1,0,1]){g.beginPath();g.moveTo(x,y);g.lineTo(x+q*7,y-5);g.stroke()}}
    }else galho(8,190,0,490,1);
    if(T.arv!='cacto')for(let y=400;y<512;y++)for(let x=0;x<512;x+=3){const k=.5+.7*ruido(x*.09,y*.02);g.fillStyle=`rgb(${74*k|0},${60*k|0},${48*k|0})`;g.fillRect(x,y,3,1)}
  }
  const texArv=new THREE.CanvasTexture(cr);texArv.encoding=THREE.sRGBEncoding;texArv.anisotropy=aniso;const nArv=normalDaTela(cr,2.6);
  const semFace=THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0');
  const vento=(mat,amp)=>{mat.customProgramCacheKey=()=>'vento'+amp;mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',semFace);s.uniforms.uT=M.tempo;s.uniforms.uV=M.vento;s.uniforms.uSV=CACHE.solV;s.uniforms.uSC=CACHE.solC;s.fragmentShader='uniform vec3 uSV,uSC;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   {float tr=pow(clamp(dot(-normalize(vViewPosition),uSV),0.,1.),4.);reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.25,1.15,.55)*uSC*(tr*1.6+.16);}`);
    s.vertexShader='uniform float uT;uniform float uV;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    #ifdef USE_INSTANCING
    float f0=instanceMatrix[3].x*.13+instanceMatrix[3].z*.17;float k0=position.y*position.y*${amp};
    transformed.x+=(sin(uT*1.7+f0)+.35*sin(uT*2.3+f0*3.)+.8)*k0*uV;transformed.z+=cos(uT*1.3+f0)*k0*uV*.6;
    transformed.y+=sin(uT*1.9+position.x*1.5+f0)*.022*uV*min(1.,length(position.xz));
    #endif`)};return mat};
  const matArv=vento(new THREE.MeshStandardMaterial({map:texArv,normalMap:nArv,alphaTest:.42,side:THREE.DoubleSide,roughness:.92,envMapIntensity:.4,color:0xd8e4d8}),T.arv=='cacto'?'.00015':'.0045');
  const profArv=vento(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:texArv,alphaTest:.42,side:THREE.DoubleSide}),T.arv=='cacto'?'.00015':'.0045');
  function pinheiro(alt,tiers,larg){const p=[],uv=[],no=[],id=[];let k=0;
    const T=6;for(let i=0;i<=T;i++){const a=i/T*Math.PI*2;for(const[y,r]of[[-1,.26],[alt*.96,.03]]){p.push(Math.cos(a)*r,y,Math.sin(a)*r);uv.push(i/T,y<0?.01:.2);no.push(Math.cos(a),.2,Math.sin(a))}if(i<T)id.push(k,k+1,k+2,k+2,k+1,k+3);k+=2}
    for(let t=0;t<tiers;t++){const f=t/(tiers-1),y=mix(alt*.2,alt*.93,Math.pow(f,.9)),L=larg*(1.05-f*.9),n=f>.8?4:6,o=rnd()*6;
      for(let q=0;q<n;q++){const a=o+q/n*Math.PI*2+rnd()*.35,w=L*.42,ca=Math.cos(a),sa=Math.sin(a),dr=L*(.34-.42*f)+rnd()*.25;
        for(const[r,l,u,v]of[[0,-1,0,.26],[0,1,0,.99],[1,-1,1,.26],[1,1,1,.99]]){p.push(ca*r*L-sa*l*w,y-r*dr-Math.abs(l)*L*.1,sa*r*L+ca*l*w);uv.push(u,v);no.push(ca*.55,.75,sa*.55)}
        id.push(k,k+1,k+2,k+2,k+1,k+3);k+=4}}
    const G=geo(p,uv,null,id);G.setAttribute('normal',new THREE.Float32BufferAttribute(no,3));G.boundingSphere=new THREE.Sphere(new THREE.Vector3(),150);return G}
  // cacto: tubos com ponta arredondada; os braços saem do tronco e sobem
  function cacto(tubos){const p=[],uv=[],no=[],id=[],T=leve?8:12;let k=0;for(const[pts,R]of tubos){const L=pts.length;
      for(let i=0;i<L;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(L-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1,ux=dy/n,uy=-dx/n,q=(L-1-i)/(L-1),r=R*(q<.12?Math.sqrt(Math.max(.02,q/.12)):1)*(i==0?.86:1);
        for(let j=0;j<=T;j++){const t=j/T*Math.PI*2,c=Math.cos(t),s=Math.sin(t),g=1+.07*Math.cos(t*6);p.push(pts[i][0]+ux*c*r*g,pts[i][1]+uy*c*r*g,s*r*g);no.push(ux*c,uy*c+.25,s);uv.push(j/T,i/(L-1));if(i<L-1&&j<T){const o=k+i*(T+1)+j;id.push(o,o+T+1,o+1,o+1,o+T+1,o+T+2)}}}
      k+=L*(T+1)}
    const G=geo(p,uv,null,id);G.setAttribute('normal',new THREE.Float32BufferAttribute(no,3));G.boundingSphere=new THREE.Sphere(new THREE.Vector3(),150);return G}
  const reto=(h,r)=>[Array.from({length:14},(_,i)=>[0,-.4+(h+.4)*Math.pow(i/13,.86)]),r],braco=(l,y,a,h,r)=>[Array.from({length:14},(_,i)=>{const t=i/13;return t<.35?[l*a*Math.sin(t/.35*Math.PI/2),y+.45*(1-Math.cos(t/.35*Math.PI/2))]:[l*a,y+.45+(t-.35)/.65*h]}),r];
  const geos=T.arv=='cacto'?[cacto([reto(5.8,.36),braco(1,2.2,1.25,1.7,.24),braco(-1,2.9,1.15,1.3,.22)]),cacto([reto(7.2,.42),braco(1,2.6,1.5,2.5,.27),braco(-1,3.3,1.35,1.9,.25),braco(1,4.6,.95,1.1,.2)]),cacto([reto(2.9,.32),braco(-1,1.1,.85,.8,.2)])]:[pinheiro(13,leve?8:11,3.3),pinheiro(17,leve?9:13,3.7),pinheiro(9,leve?6:9,2.7)];
  // capim e samambaias
  const cg=tela(256,128),gg=cg.getContext('2d');gg.lineCap='round';
  for(let i=0;i<150;i++){const x=20+rnd()*216,h=45+rnd()*75,k=.5+rnd()*.8;gg.strokeStyle=`rgb(${T.capim(rnd,k).map(v=>v|0)})`;gg.lineWidth=2+rnd()*2.5;gg.beginPath();gg.moveTo(x,128);gg.quadraticCurveTo(x+(rnd()-.5)*20,128-h*.6,x+(rnd()-.5)*70,128-h);gg.stroke()}
  const texCap=new THREE.CanvasTexture(cg);texCap.encoding=THREE.sRGBEncoding;
  const matCap=vento(new THREE.MeshStandardMaterial({map:texCap,alphaTest:.4,side:THREE.DoubleSide,roughness:1,envMapIntensity:.3}),'.05');
  const gCap=(()=>{const p=[],uv=[],no=[],id=[];for(let q=0;q<3;q++){const a=q*Math.PI/3,c=Math.cos(a)*.8,s=Math.sin(a)*.8;p.push(-c,-.08,-s,c,-.08,s,-c,.75,-s,c,.75,s);uv.push(0,0,1,0,0,1,1,1);for(let j=0;j<4;j++)no.push(0,1,0);const b=q*4;id.push(b,b+1,b+2,b+2,b+1,b+3)}const G=geo(p,uv,null,id);G.setAttribute('normal',new THREE.Float32BufferAttribute(no,3));G.boundingSphere=new THREE.Sphere(new THREE.Vector3(),200);return G})();
  const pedraG=sd=>{const G=new THREE.IcosahedronGeometry(1,2),a=G.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),f=.72+.55*ruido(x*1.7+sd,y*1.7+z*1.3+sd);a.setXYZ(i,x*f,y*f*.8,z*f)}G.computeVertexNormals();return G};
  const gPed=[pedraG(3),pedraG(17),pedraG(31)];for(const G of gPed)G.boundingSphere=new THREE.Sphere(new THREE.Vector3(),200);
  const texPed=texRelevo((u,v)=>{const a=1-Math.abs(ruidoRep(u*5,v*5,5)*2-1),b=1-Math.abs(ruidoRep(u*11,v*11,11)*2-1);return oit(u,v,9)*.55-Math.pow(a,9)*.5-Math.pow(b,10)*.25},v=>{const k=lim(.62+v*.9,.2,1.3);return[185*k,183*k,174*k]},4.5,512);
  const matPed=nevar(new THREE.MeshStandardMaterial({color:T.pedra,...texPed,normalScale:new THREE.Vector2(1.5,1.5),roughness:T.seca?.85:.45,envMapIntensity:T.seca?.4:.9}),T.nevQ);
  return{matArv,profArv,geos,matCap,gCap,gPed,matPed}});
  _sem=PISTA*7919%2147483646+77;
  M.sombra=[];const imp=guarda('imp',()=>fotografarArvores(R,geos,matArv.map));
  M.obstaculo=(x,z,r,s,tipo)=>{const o={x,z,r,s,tipo};const k=Math.floor(s/20);if(!M.cel.has(k))M.cel.set(k,[]);M.cel.get(k).push(o);return o};
  const mt=new THREE.Matrix4(),qt=new THREE.Quaternion(),eu=new THREE.Euler(),ps=new THREE.Vector3(),es=new THREE.Vector3(),cc=new THREE.Color();
  for(let b=0;b<N*PASSO;b+=80){const li={a:[[],[],[]],c:[],p:[[],[],[]]},[ox,oz]=ponto(b+40,0);
    const arv=(S,D)=>{const[x,z]=ponto(S,D);if(T.arv!='cacto'&&ruido(x*.045+40,z*.045)<.3+rnd()*.12)return; // clareiras e maciços
      const p=local(x,z);if(Math.abs(p.d)<9.3||ravina(p.s)>.02||tapaPlaca(p.s,p.d)||noRio(p.s,6))return;
      const t=rnd()<.45?0:rnd()<.6?1:2,e=.75+rnd()*.6,y=alturaLisa(p.s,p.d,x,z);
      li.a[t].push([x-ox,y-.2,z-oz,rnd()*6.3,e,.6+rnd()*.55]);if(Math.abs(p.d)<22)M.obstaculo(x,z,.38*e,p.s,'arvore')};
    const na=(leve?72:150)*T.dens;for(let k=0;k<na;k++){const l=rnd()<.5?-1:1;arv(b+rnd()*80,l*(9.5+Math.pow(rnd(),1.7)*85))}
    for(let k=0;k<(leve?128:300)*T.cap;k++){const S=b+rnd()*80,l=rnd()<.5?-1:1,D=l*(6.3+Math.pow(rnd(),2)*24),[x,z]=ponto(S,D),p=local(x,z);if(Math.abs(p.d)<6||ravina(p.s)>.02||noRio(p.s,3))continue;
      li.c.push([x-ox,alturaLisa(p.s,p.d,x,z)+detalhe(p.s,p.d,x,z),z-oz,rnd()*6,.6+rnd()*.9,.5+rnd()*.6])}
    for(let k=0;k<14;k++){const S=b+rnd()*80,l=rnd()<.5?-1:1,D=l*(7.2+rnd()*22),[x,z]=ponto(S,D),p=local(x,z);if(Math.abs(p.d)<7||ravina(p.s)>.4)continue;const e=.25+Math.pow(rnd(),3)*1.7;
      li.p[k%3].push([x-ox,alturaLisa(p.s,p.d,x,z)-e*.1,z-oz,rnd()*6,e,.7+rnd()*.4]);if(e>.45)M.obstaculo(x,z,e*.8,p.s,'pedra')}
    const inst=(G,mat,l,som)=>{if(!l.length)return;const m=new THREE.InstancedMesh(G,mat,l.length);l.forEach((v,i)=>{ps.set(v[0],v[1],v[2]);eu.set(0,v[3],0);qt.setFromEuler(eu);es.setScalar(v[4]);m.setMatrixAt(i,mt.compose(ps,qt,es));m.setColorAt(i,cc.setScalar(v[5]))});m.position.set(ox,0,oz);if(som){m.castShadow=true;if(som!==true)m.customDepthMaterial=som}m.receiveShadow=mat!==matCap;if(mat===matArv)m.layers.enable(1);add(m,b+40);const B=M.blocos[M.blocos.length-1];B.tipo=mat===matArv?'arv':mat===matCap?'cap':'ped';B.ox=ox;B.oz=oz;return m};
    geos.forEach((G,i)=>{const l=li.a[i];inst(G,matArv,l,profArv);if(!l.length)return;if(T.arv!='cacto')for(const v of l)M.sombra.push([v[0]+ox,v[2]+oz,v[4]]);
      const I=imp[i],m=new THREE.InstancedMesh(I.g,I.mt,l.length);l.forEach((v,j)=>{ps.set(v[0],v[1],v[2]);qt.identity();es.setScalar(v[4]);m.setMatrixAt(j,mt.compose(ps,qt,es));m.setColorAt(j,cc.setScalar(v[5]))});m.position.set(ox,0,oz);m.layers.enable(1);add(m,b+40);Object.assign(M.blocos[M.blocos.length-1],{tipo:'imp',ox,oz})});inst(gCap,matCap,li.c);gPed.forEach((G,i)=>inst(G,matPed,li.p[i],true))}

  // obstáculos da pista
  const texMad=guarda('texMad',()=>texRelevo((u,v)=>ruidoRep(u*4,v*40,40)*.5+ruidoRep(u*9,v*90,90)*.3-Math.pow(1-Math.abs(ruidoRep(u*3,v*18,18)*2-1),12)*.5,v=>{const k=.55+v*.9;return[190*k,185*k,172*k]},3.2)),
    texCas=guarda('texCas',()=>texRelevo((u,v)=>ruidoRep(u*22,v*7,22)*.6+ruidoRep(u*50,v*18,50)*.3-Math.pow(1-Math.abs(ruidoRep(u*14,v*4,14)*2-1),8)*.7,v=>{const k=lim(.6+v*.9,.2,1.4);return[190*k,180*k,165*k]},5));
  const matTr=nevar(new THREE.MeshStandardMaterial({color:T.tronco,roughness:.7,...texCas,normalScale:new THREE.Vector2(1.6,1.6)}),.45),matMad=nevar(new THREE.MeshStandardMaterial({color:T.madeira,roughness:.5,...texMad,normalScale:new THREE.Vector2(1.4,1.4)}),.86);
  const pedra=(s,d,e,k)=>{const[x,z]=ponto(s,d),m=new THREE.Mesh(gPed[k%3],matPed);m.position.set(x,chao(x,z).y+e*.25,z);m.rotation.set(rnd()*3,rnd()*6,0);m.scale.setScalar(e);m.castShadow=true;add(m,s);M.obstaculo(x,z,e*.85,s,'pedra')};
  for(const e of eventos){
    if(e.tipo=='pedras'){for(let k=0;k<6;k++)pedra(e.s-14+k*5.5,e.lado*(1.3+rnd()*3),.32+rnd()*.42,k);e.livre=-e.lado*2.4}
    if(e.tipo=='tronco'){const a=ponto(e.s-2,e.lado*10),b=ponto(e.s+1.5,-e.lado*.1),y=chao(b[0],b[1]).y+.42,ya=chao(a[0],a[1]).y+.7;
      const va=new THREE.Vector3(a[0],ya,a[1]),vb=new THREE.Vector3(b[0],y,b[1]),dir=vb.clone().sub(va),L=dir.length();
      const m=new THREE.Mesh(new THREE.CylinderGeometry(.3,.46,L,10),matTr);m.position.copy(va).addScaledVector(dir,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.clone().normalize());m.castShadow=true;add(m,e.s);
      if(T.arv!='cacto'){const gl=new THREE.InstancedMesh(geos[2],matArv,2);eu.set(0,0,0);[.55,.35].forEach((t,i)=>{ps.copy(va).addScaledVector(dir,t);es.setScalar(.42);gl.setMatrixAt(i,mt.compose(ps,m.quaternion,es));gl.setColorAt(i,cc.setScalar(.9))});add(gl,e.s)}
      for(let t=0;t<=1;t+=.7/L)M.obstaculo(mix(a[0],b[0],t),mix(a[1],b[1],t),.42,e.s,'tronco');e.livre=-e.lado*2.7}
    if(e.tipo=='desliza'){const D={s:e.s,lado:e.lado,ativo:false,t:0,pd:[]};e.livre=-e.lado*2.6;
      for(let k=0;k<7;k++){const s=e.s-9+k*3+rnd()*2,d=e.lado*(.4+(k*2.3)%4.6),r=.45+rnd()*.55,m=new THREE.Mesh(gPed[k%3],matPed);m.scale.setScalar(r);m.castShadow=true;add(m,s);
        const[x,z]=ponto(s,d),o=M.obstaculo(x,z,r*.85,s,'pedra');o.off=true;D.pd.push({m,s,d,r,at:k*.16,o})}
      const mg=new THREE.SphereGeometry(1,28,14),pa=mg.attributes.position;for(let i=0;i<pa.count;i++){const f=.8+.45*ruido(pa.getX(i)*3+9,pa.getZ(i)*3+pa.getY(i)*2);pa.setXYZ(i,pa.getX(i)*f,pa.getY(i)*f,pa.getZ(i)*f)}mg.computeVertexNormals();
      D.monte=new THREE.Mesh(mg,new THREE.MeshStandardMaterial({color:T.monte,roughness:.92,normalMap:texChao.normalMap,map:texChao.map}));D.monte.scale.set(4.2,1.5,11);add(D.monte,e.s);D.zerar=()=>{D.ativo=false;D.t=0;mover(D)};M.desl.push(D)}
  }
  function mover(D){const f=sm(0,2.2,D.t),dm=e=>e*D.lado;
    let[x,z,h]=ponto(D.s,dm(mix(21,8.6,f)));D.monte.position.set(x,chao(x,z).y-.35,z);D.monte.rotation.y=-h;
    for(const p of D.pd){const t=lim((D.t-p.at)/1.7,0,1),d=mix(D.lado*24,p.d,1-(1-t)*(1-t)),q=ponto(p.s,d),y=chao(q[0],q[1]).y;
      p.m.position.set(q[0],y+p.r*.4+Math.abs(Math.sin(t*9))*(1-t)*2.2,q[1]);p.m.rotation.set(t*9*p.r,0,-D.lado*t*14);p.o.x=q[0];p.o.z=q[1];p.o.off=t<=.05}}
  M.moverDesl=mover;M.desl.forEach(mover);

  // ponte
  {const mad=(a,b,c,x,y,z,r,som=true)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),matMad);m.position.set(x,y,z);m.rotation.y=r;m.castShadow=som;m.receiveShadow=true;add(m,PONTE.s);return m};
    const tab=[];for(let s=PONTE.a-5;s<PONTE.b+5;s+=.55)tab.push(s);
    const im=new THREE.InstancedMesh(new THREE.BoxGeometry(6.7,.14,.48),matMad,tab.length);im.frustumCulled=false;
    tab.forEach((s,i)=>{const[x,z,h]=ponto(s,(rnd()-.5)*.25);ps.set(x,lerpA(PY,s)-.02+(rnd()-.5)*.03,z);eu.set(0,-h+(rnd()-.5)*.03,(rnd()-.5)*.012);qt.setFromEuler(eu);es.set(1,1,1);im.setMatrixAt(i,mt.compose(ps,qt,es));im.setColorAt(i,cc.setScalar(.55+rnd()*.6))});im.receiveShadow=true;add(im,PONTE.s);
    for(let s=PONTE.a-5;s<=PONTE.b+5;s+=4)for(const l of[-1,1]){const[x,z,h]=ponto(s,l*3.4),y=lerpA(PY,s);mad(.2,1.3,.2,x,y+.55,z,-h);mad(.1,.18,4.1,...[x,y+1.05,z],-h,false);if(((s-PONTE.a+5)/4)%3==0)mad(.35,30,.35,x,y-15,z,-h,false)}
    for(const l of[-1.6,1.6]){const[x,z,h]=ponto(PONTE.s,l);mad(.35,.5,66,x,lerpA(PY,PONTE.s)-.36,z,-h,false)}
    const rio=new THREE.Mesh(new THREE.PlaneGeometry(260,46),guarda('matRio',()=>{const m=new THREE.MeshStandardMaterial({roughness:.12,normalMap:texAgua.normalMap,envMapIntensity:1.4});aguaReal(m,texLama.map,true);return m})),[x,z,h]=ponto(PONTE.s,0);rio.rotation.set(-Math.PI/2,0,-h);rio.position.set(x,lerpA(PY,PONTE.s)-26.5,z);add(rio,PONTE.s)}

  {const g=new THREE.Group();for(const b of M.blocos.slice())if(b.m.isMesh&&!b.m.isInstancedMesh&&b.m.material===matMad){cena.remove(b.m);M.blocos.splice(M.blocos.indexOf(b),1);g.add(b.m)}fundir(g);add(g,PONTE.s)}
  // balizas refletivas nas curvas e pórticos
  {const l=[];for(let i=20;i<N-85;i+=5)if(Math.abs(PK[i])>.008&&ravina(i*PASSO)==0&&!T.postes){const d=PK[i]>0?-7.4:7.4,q=ponto(i*PASSO,d);l.push([q[0],chao(q[0],q[1]).y+.45,q[1],q[2],i*PASSO])}
    // no gelo: balizas vermelhas dos dois lados, o percurso inteiro
    if(T.postes)for(let i=24;i<N-85;i+=6)if(ravina(i*PASSO)==0)for(const d of[-6.75,6.75]){const q=ponto(i*PASSO,d);l.push([q[0],chao(q[0],q[1]).y+.62,q[1],q[2],i*PASSO])}
    // estacas que mostram o caminho dentro do rio
    for(const r of rios)for(let u=-r.r-6;u<=r.r+6.1;u+=(r.r*2+12)/7)for(const d of[-5.7,5.7]){const q=ponto(r.s+u,d);l.push([q[0],Math.max(chao(q[0],q[1]).y+.45,r.y+.3),q[1],q[2],r.s+u])}
    const bl=new Map();for(const v of l){const k=Math.floor(v[4]/80);(bl.get(k)||bl.set(k,[]).get(k)).push(v)}
    const mB=new THREE.MeshStandardMaterial({color:T.baliza,roughness:.5,emissive:T.postes?0x8a0200:0,emissiveIntensity:.3}),mR=new THREE.MeshStandardMaterial({color:T.postes?0xffffff:0xff3a22,emissive:T.postes?0xffffff:0xff2a12,emissiveIntensity:T.postes?.35:.9}),gB=T.postes?new THREE.CylinderGeometry(.075,.085,1.7,8):new THREE.BoxGeometry(.13,1.1,.09),gR=T.postes?new THREE.CylinderGeometry(.09,.09,.16,8):new THREE.BoxGeometry(.14,.2,.1);
    for(const[k,v]of bl)for(const[G,mm,dy]of[[gB,mB,0],[gR,mR,T.postes?.5:.34]]){const m=new THREE.InstancedMesh(G,mm,v.length);m.frustumCulled=false;v.forEach((q,i)=>{ps.set(q[0],q[1]+dy,q[2]);eu.set(0,-q[3],0);qt.setFromEuler(eu);es.set(1,1,1);m.setMatrixAt(i,mt.compose(ps,qt,es))});add(m,k*80+40)}
    const mB2=new THREE.MeshStandardMaterial({color:0xf2efe8,roughness:.4}),mB3=new THREE.MeshStandardMaterial({color:0xe0160c,emissive:0xb00a04,emissiveIntensity:.6,roughness:.6,side:THREE.DoubleSide});
    // placas vermelhas: setas nas curvas e aviso antes das rampas
    const placa=guarda('placas',()=>[0,1].map(t=>{const c=tela(256,256),q=c.getContext('2d');q.fillStyle='#d3120b';q.fillRect(0,0,256,256);q.strokeStyle='#fff';q.lineWidth=12;q.strokeRect(12,12,232,232);q.lineWidth=34;q.lineJoin='miter';q.beginPath();
        if(t){for(const y of[128,196]){q.moveTo(66,y);q.lineTo(128,y-62);q.lineTo(190,y)}}else for(const x of[74,142]){q.moveTo(x,60);q.lineTo(x+62,128);q.lineTo(x,196)}q.stroke();
        const x=new THREE.CanvasTexture(c);x.encoding=THREE.sRGBEncoding;x.anisotropy=8;return new THREE.MeshStandardMaterial({map:x,emissiveMap:x,emissive:0xffffff,emissiveIntensity:.5,roughness:.45,side:THREE.DoubleSide})}));
    const gD=new THREE.PlaneGeometry(1.5,1.5),gE=gD.clone();{const u=gE.attributes.uv;for(let i=0;i<4;i++)u.setX(i,1-u.getX(i))}
    const pst=[],gru=new Map(),por=(s,d,tipo,dir)=>{const q=ponto(s,d);if(ravina(s)>0)return;const y=chao(q[0],q[1]).y,k=Math.floor(s/80)+'|'+tipo+'|'+dir;(gru.get(k)||gru.set(k,[]).get(k)).push([q[0],y+1.75,q[1],q[2]+Math.sign(d)*.18,s])};
    for(const c of curvas)if(c.k>.012)for(let s=c.s+4;s<c.s+90;s+=11){const i=Math.round(s/PASSO);if(i>=N-60||PK[i]*c.dir<.011)continue;por(s,-c.dir*8,0,c.dir)}
    for(const s of saltos)for(const l of[-1,1]){por(s-34,l*7.6,1,1);por(s-17,l*6.2,1,1)}
    const gH=new THREE.BoxGeometry(.1,2.2,.1),mH=new THREE.MeshStandardMaterial({color:0x8d9298,roughness:.5,metalness:.5});
    for(const[k,v]of gru){const[b,t,dir]=k.split('|').map(Number);for(const[G,mm,dy]of[[dir>0?gD:gE,placa[t],0],[gH,mH,-.85]]){const m=new THREE.InstancedMesh(G,mm,v.length);m.frustumCulled=false;v.forEach((q,i)=>{eu.set(0,-q[3],0);qt.setFromEuler(eu);const z=mm===mH?-.09:0;ps.set(q[0]+Math.sin(q[3])*-z*-1,q[1]+dy,q[2]+z*Math.cos(q[3]));es.set(1,1,1);m.setMatrixAt(i,mt.compose(ps,qt,es))});m.castShadow=true;m.layers.enable(1);add(m,b*80+40)}}
    // rampas de madeira com faixas pintadas, saia lateral e mastros na ponta
    const mRa=guarda('rampa',()=>{const c=tela(512,1024),q=c.getContext('2d'),B={gelo:[150,118,84],lama:[112,84,56],areia:[176,136,90],asfalto:[142,108,72]}[T.id];
      for(let i=0;i<32;i++){const k=.72+rnd()*.42;q.fillStyle=`rgb(${B.map(v=>v*k|0)})`;q.fillRect(0,i*32,512,32);for(let j=0;j<26;j++){q.fillStyle=`rgba(30,18,8,${.05+rnd()*.12})`;q.fillRect(rnd()*512,i*32+rnd()*30,40+rnd()*160,1.5)}q.fillStyle='rgba(12,7,3,.75)';q.fillRect(0,i*32,512,3)}
      q.fillStyle='rgba(206,18,12,.93)';q.fillRect(0,0,46,1024);q.fillRect(466,0,46,1024);q.fillRect(0,0,512,70);q.fillStyle='rgba(245,243,238,.94)';for(let y=0;y<1024;y+=128){q.fillRect(0,y,46,64);q.fillRect(466,y,46,64)}for(let x=46;x<466;x+=105)q.fillRect(x,0,52,70);
      q.strokeStyle='rgba(206,18,12,.92)';q.lineWidth=44;for(const y of[330,560,790]){q.beginPath();q.moveTo(136,y+90);q.lineTo(256,y-20);q.lineTo(376,y+90);q.stroke()}
      for(let i=0;i<500;i++){q.fillStyle=`rgba(${T.sujo.map(v=>Math.sqrt(v)*255|0)},${rnd()*.3})`;q.fillRect(rnd()*512,rnd()*1024,3+rnd()*26,2+rnd()*9)}
      const x=new THREE.CanvasTexture(c);x.encoding=THREE.sRGBEncoding;x.anisotropy=aniso;return new THREE.MeshStandardMaterial({map:x,normalMap:normalDaTela(c,1.6),roughness:T.id=='gelo'||T.id=='lama'?.5:.75,envMapIntensity:.6,side:THREE.DoubleSide})});
    const mSa=nevar(new THREE.MeshStandardMaterial({color:T.madeira,roughness:.7,...texMad,side:THREE.DoubleSide}),.9);
    for(const S of saltos){const p=[],uv=[],id=[],n=20,sp=[],su=[],si=[],q0=(s,d,dy)=>{const q=ponto(s,d);return[q[0],lerpA(PY,s)+rampa(Math.min(s,S-.001))+.05+dy,q[1]]};
      for(let i=0;i<=n;i++){const s=S-15.6+i/n*15.6;[-4.4,-1.5,1.5,4.4].forEach((d,j)=>{p.push(...q0(s,d,0));uv.push((d+4.4)/8.8,i/n)});if(i<n)for(let j=0;j<3;j++){const a=i*4+j,b=a+4;id.push(a,a+1,b,b,a+1,b+1)}}
      const face=(a,b,h)=>{const k=sp.length/3;sp.push(...a,...b,a[0],a[1]-h,a[2],b[0],b[1]-h,b[2]);su.push(0,0,1,0,0,.3,1,.3);si.push(k,k+1,k+2,k+2,k+1,k+3)};
      for(const d of[-4.4,4.4])for(let i=0;i<n;i++)face(q0(S-15.6+i/n*15.6,d,0),q0(S-15.6+(i+1)/n*15.6,d,0),.75);face(q0(S,-4.4,0),q0(S,4.4,0),1.5);
      const m=new THREE.Mesh(geo(p,uv,null,id),mRa),f=new THREE.Mesh(geo(sp,su,null,si),mSa);m.receiveShadow=true;m.castShadow=f.castShadow=true;m.layers.enable(1);add(m,S);add(f,S);
      const g=new THREE.Group();for(const l of[-1,1]){const a=q0(S-.2,l*4.65,0),h=new THREE.Mesh(new THREE.CylinderGeometry(.05,.06,3,8),mB2);h.position.set(a[0],a[1]+.9,a[2]);g.add(h);const b=new THREE.Mesh(new THREE.PlaneGeometry(.95,.6),mB3);b.position.set(a[0]+l*.48*Math.cos(PH[Math.round(S/PASSO)]),a[1]+2.05,a[2]+l*.48*Math.sin(PH[Math.round(S/PASSO)]));b.rotation.y=-PH[Math.round(S/PASSO)];g.add(b)}add(g,S)}
    // placas pretas do patrocinador
    const mLogo=guarda('patro',()=>{const c=tela(2048,1112),q=c.getContext('2d'),x=new THREE.CanvasTexture(c);q.fillStyle='#000';q.fillRect(0,0,2048,1112);x.encoding=THREE.sRGBEncoding;x.anisotropy=aniso;
      const k=1840/LOGO_LC.w;q.setTransform(k,0,0,k,(2048-1840)/2,(1112-LOGO_LC.h*k)/2);
      for(const[cor,d]of LOGO_LC.partes){if(typeof cor=='string')q.fillStyle=cor;else{const[a,b,...v]=cor,g=q.createLinearGradient(0,a,0,b);v.forEach((t,i)=>g.addColorStop(i/(v.length-1),`rgb(${t},${t},${t})`));q.fillStyle=g}q.fill(new Path2D(d),'evenodd')}
      return new THREE.MeshBasicMaterial({map:x})}),mPt=guarda('patroP',()=>new THREE.MeshStandardMaterial({color:0x08090a,roughness:.65,metalness:.3,envMapIntensity:.4}));
    for(const P of PLACAS){const[x,z]=ponto(P.s,P.l*P.d),y=chao(x,z).y,ye=lerpA(PY,P.s),[ax,az]=ponto(P.s-26,0),W=6.8,H=3.69,yc=Math.max(y+1.25,ye+1.35)+H/2,g=new THREE.Group(),ro=Math.atan2(ax-x,az-z);
      const f=new THREE.Mesh(new THREE.PlaneGeometry(W,H),mLogo);f.position.z=.075;g.add(f);const b=new THREE.Mesh(new THREE.BoxGeometry(W+.16,H+.16,.13),mPt);g.add(b);
      const ch=yc-y+1.6;for(const l of[-1,1]){const p=new THREE.Mesh(new THREE.BoxGeometry(.17,ch,.17),mPt);p.position.set(l*W*.36,-ch/2,-.16);g.add(p);M.obstaculo(x+Math.cos(ro)*l*W*.36,z-Math.sin(ro)*l*W*.36,.18,P.s,'pedra')}
      g.position.set(x,yc,z);g.rotation.y=ro;b.castShadow=true;add(g,P.s)}
    const portico=(s,txt)=>{const c=tela(1024,128),q=c.getContext('2d');q.fillStyle='#c31d14';q.fillRect(0,0,1024,128);for(let i=0;i<8;i++)for(let j=0;j<4;j++){q.fillStyle=(i+j)%2?'#111':'#eee';q.fillRect(i*32,j*32,32,32);q.fillRect(768+i*32,j*32,32,32)}q.fillStyle='#fff';q.font='italic 800 92px Arial';q.textAlign='center';q.fillText(txt,512,97);
      const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const gr=new THREE.Group(),mf=new THREE.MeshStandardMaterial({userData:{solta:t},map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.35,roughness:.4}),mp=new THREE.MeshStandardMaterial({color:0x222428,roughness:.4,metalness:.5});
      const f=new THREE.Mesh(new THREE.BoxGeometry(15,1.5,.4),mf);f.position.y=6;gr.add(f);for(const l of[-7.3,7.3]){const p=new THREE.Mesh(new THREE.BoxGeometry(.5,8,.5),mp);p.position.set(l,2.6,0);gr.add(p)}
      const[x,z,h]=ponto(s,0);gr.position.set(x,chao(x,z).y,z);gr.rotation.y=-h;gr.traverse(o=>o.castShadow=true);add(gr,s)};
    portico(44,'LARGADA');portico(CHEGADA,'CHEGADA')}

  // luzes práticas: refletores, lampiões da ponte e sinalizadores âmbar, cada uma com lâmpada visível
  M.lamp=[];{const mP=guarda('matPoste',()=>new THREE.MeshStandardMaterial({color:0x17191b,roughness:.5,metalness:.6})),Q=guarda('matLamp',()=>[0xffd9a0,0xffa030].map(c=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(5)})));
    const halo=guarda('halo',()=>[0xffcf96,0xff9430].map(c=>{const k=tela(64,64),q=k.getContext('2d'),g=q.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.25,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(0,0,64,64);return new THREE.SpriteMaterial({map:new THREE.CanvasTexture(k),color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true})}));
    const lamp=(s,d,alt,tipo)=>{const[x,z,h]=ponto(s,d);if(ravina(s)>0&&Math.abs(d)>4)return;const y=(naPonte(s,d)?lerpA(PY,s):chao(x,z).y),g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=-h;
      const p=new THREE.Mesh(new THREE.BoxGeometry(.09,alt,.09),mP);p.position.y=alt/2;g.add(p);const c=new THREE.Mesh(new THREE.BoxGeometry(tipo?.24:.5,tipo?.2:.32,.12),mP);c.position.y=alt;g.add(c);
      const l=new THREE.Mesh(new THREE.BoxGeometry(tipo?.2:.42,tipo?.16:.24,.16),Q[tipo]);l.position.y=alt;g.add(l);const a=new THREE.Sprite(halo[tipo]);a.scale.setScalar(tipo?2.2:4.2);a.position.y=alt;g.add(a);add(g,s);M.lamp.push({x,y:y+alt,z,s,tipo})};
    lamp(50,-6.9,4.2,0);lamp(50,6.9,4.2,0);lamp(CHEGADA-6,-6.9,4.2,0);lamp(CHEGADA-6,6.9,4.2,0);
    for(const s of[PONTE.a-4,PONTE.s,PONTE.b+4])for(const l of[-1,1])lamp(s,l*3.4,1.75,0);
    for(const e of eventos){if(e.tipo=='desliza')lamp(e.s-26,-e.lado*6.6,1.3,1);if(e.tipo=='salto')for(const l of[-1,1])lamp(e.s-4,l*6.4,3.4,0);if(e.tipo=='tronco'||e.tipo=='pedras')lamp(e.s-22,-e.lado*6.6,1.3,1)}}

  Object.assign(M,guarda('ceu',()=>{const M={tempo:CACHE.tempo};
  // céu e montanhas distantes
  M.ceuU={uT:M.tempo,uFlash:{value:0},uHor:{value:new THREE.Color(.27,.31,.35)},uEsc:{value:1},uSol:{value:new THREE.Vector3(-.5,.3,-.81).normalize()},uN1:{value:new THREE.Color()},uN2:{value:new THREE.Color()},uBr:{value:new THREE.Color()}};
  M.ceu=new THREE.Mesh(new THREE.SphereGeometry(900,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:M.ceuU,
    vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 v;uniform float uT,uFlash,uEsc;uniform vec3 uHor,uSol,uN1,uN2,uBr;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+3.1;a*=.5;}return s;}
    void main(){vec3 d=normalize(v);float y=max(d.y,0.);vec2 p=d.xz/(y+.18);float c=fb(p*1.3+uT*.03),c2=fb(p*2.6-uT*.05+c*2.);
    vec3 a=mix(uN1,uN2,smoothstep(.3,.75,c*.6+c2*.45))*uEsc;
    float so=max(dot(d,uSol),0.);float ab=smoothstep(.62,.3,c*.6+c2*.45);a+=uEsc*uBr*(pow(so,90.)*(.35+2.6*ab)+pow(so,9.)*.1+ab*pow(so,3.)*.12);
    a+=uFlash*vec3(.6,.7,1.)*(.25+smoothstep(.35,.75,c2)*1.3);
    gl_FragColor=vec4(mix(uHor*(1.+.3*pow(so,7.)*uEsc),a,smoothstep(.0,.33,d.y)),1.);
    #include <encodings_fragment>
    }`}));
  M.ceu.renderOrder=-10;M.ceu.layers.enable(1);M.ceu.frustumCulled=false;raiz.add(M.ceu);
  M.serras=[];for(let k=0;k<2;k++){const p=[],id=[],R=k?620:760;for(let i=0;i<=120;i++){const a=i/120*Math.PI*2,q=i%120,y=(k?28:70)+(k?75:130)*Math.pow(fbm(Math.cos(a)*4+9+k*5,Math.sin(a)*4+q*0),1.3)+14*ruido(q*.9,k);p.push(Math.cos(a)*R,-120,Math.sin(a)*R,Math.cos(a)*R,y,Math.sin(a)*R);if(i<120)id.push(i*2,i*2+1,i*2+2,i*2+2,i*2+1,i*2+3)}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setIndex(id);const m=new THREE.Mesh(G,new THREE.MeshBasicMaterial({fog:false,side:THREE.DoubleSide}));m.frustumCulled=false;m.renderOrder=-9+k;m.layers.enable(1);raiz.add(m);M.serras.push(m)}
  return{ceuU:M.ceuU,ceu:M.ceu,serras:M.serras}}));
  // luz pré-calculada: a copa das árvores escurece o chão em volta, gravado nas cores do terreno e da estrada
  {const gr=new Map(),K=4,ch=(a,b)=>a*100003+b;for(const[x,z,e]of M.sombra){const a=Math.floor(x/K),b=Math.floor(z/K);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const d=Math.hypot((a+i+.5)*K-x+2.5,(b+j+.5)*K-z-3.5);if(d<7)gr.set(ch(a+i,b+j),(gr.get(ch(a+i,b+j))||0)+(1-d/7)*.5*e)}}
    const le=(x,z)=>{const u=x/K-.5,v=z/K-.5,a=Math.floor(u),b=Math.floor(v),f=u-a,g=v-b,q=(i,j)=>Math.min(1,gr.get(ch(a+i,b+j))||0);return mix(mix(q(0,0),q(1,0),f),mix(q(0,1),q(1,1),f),g)};
    for(const{m}of M.blocos)if(m.material===matTer||m.material===matEst){const p=m.geometry.attributes.position.array,c=m.geometry.attributes.color.array,k0=m.material===matEst?.32:.52;for(let i=0;i<p.length;i+=3){const k=(1-k0*le(p[i],p[i+2]))*(m.material===matEst?.8:1);c[i]*=k;c[i+1]*=k;c[i+2]*=k}}}
  matEst.color.setScalar(1.25);
  for(const{m}of M.blocos)if(m.geometry)quantizar(m.geometry);
  M.info={};
  // visibilidade: distância, nível de detalhe e morros que tapam a vista
  const tapa=(b,cx,cy,cz)=>{const i=lim(Math.round(b.s/PASSO),0,N-1),h=PH[i];for(const d of[-70,0,70]){const x=PX[i]+Math.cos(h)*d,z=PZ[i]+Math.sin(h)*d,p=local(x,z),y=alturaLisa(p.s,p.d,x,z)+19;let v=true;
      for(let t=.12;t<.86;t+=.09){const qx=mix(cx,x,t),qz=mix(cz,z,t),q=local(qx,qz);if(alturaLisa(q.s,q.d,qx,qz)>mix(cy,y,t)+1){v=false;break}}if(v)return false}return true};
  const tapados=new Map();let vez=0;
  M.visivel=(s,cp)=>{vez++;const PERTO=leve?75:125;M.info={arv:0,imp:0,tapados:0};
    for(const b of M.blocos){const d=b.s-s;let v=d>-110&&d<(leve?330:470);
      if(v&&b.tipo){if(b.tipo=='arv')v=d<PERTO&&d>-75;else if(b.tipo=='imp')v=d>=PERTO||d<=-75;else if(b.tipo=='cap')v=d<(leve?110:175)&&d>-60;else v=d<230&&d>-60}
      if(v&&cp&&d>150&&b.tipo=='imp'){const k=b.s;let t=tapados.get(k);if(!t||(vez+(k/80|0))%24==0){t={v:tapa(b,cp.x,cp.y,cp.z)};tapados.set(k,t)}if(t.v){v=false;M.info.tapados++}}
      b.m.visible=v;if(v&&(b.tipo=='arv'||b.tipo=='imp'))M.info[b.tipo]+=b.m.count}};
  M.descartar=()=>{const TA=TEMA;TEMA=T;const fixas=new Set([...geos,gCap,...gPed,...imp.map(i=>i.g)]),mats=new Set(Object.values(CACHE).concat(Object.values(guarda('veg')),CACHE.matLamp,CACHE.halo,CACHE.placas,imp.map(i=>i.mt)));
    raiz.remove(cena);cena.traverse(o=>{if(o.geometry&&!fixas.has(o.geometry))o.geometry.dispose();if(o.isInstancedMesh)o.dispose();if(o.material&&!mats.has(o.material)){o.material.userData.solta&&o.material.userData.solta.dispose();o.material.dispose()}});TEMA=TA};
  return M}
