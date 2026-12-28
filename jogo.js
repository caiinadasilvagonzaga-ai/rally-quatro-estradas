// Laço principal, clima, câmera, efeitos e interface
const $=i=>document.getElementById(i),TOQUE=matchMedia('(pointer:coarse)').matches,LEVE=TOQUE;
// no celular o jogo é sempre deitado: se a tela estiver em pé, a página inteira gira
let LW=innerWidth,LH=innerHeight;
function virar(){const a=document.activeElement;if(a&&a.tagName=='INPUT'&&TOQUE)return; // teclado aberto: não mexe
  if(window.visualViewport&&visualViewport.scale>1.02)return; // página ampliada: as medidas estariam erradas
  const w=innerWidth,h=innerHeight,v=TOQUE&&h>w,b=document.body.style;LW=v?h:w;LH=v?w:h;b.width=v?LW+'px':'';b.height=v?LH+'px':'';b.transform=v?`translateX(${w}px) rotate(90deg)`:''}
virar();
// o iPhone ignora parte das regras de zoom da página, então os gestos também são barrados aqui
{const nao=e=>{if(e.cancelable)e.preventDefault()},op={passive:false,capture:true};
  for(const n of['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(n,nao,op);
  document.addEventListener('touchmove',e=>{if(e.touches.length>1||!e.target.closest('.tela'))nao(e)},op);
  document.addEventListener('touchstart',e=>{const t=e.target;if(e.touches.length>1&&!t.closest('.tela')||t.closest('[data-k]')||t.id=='c')nao(e)},op);
  if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if(visualViewport.scale<1.02)dispatchEvent(new Event('resize'))})}
function telaCheia(){if(!TOQUE)return;try{const e=document.documentElement,f=e.requestFullscreen||e.webkitRequestFullscreen;if(!f||document.fullscreenElement)return;Promise.resolve(f.call(e)).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{})}catch(e){}}
for(const i of['largar','denovo','repete','reini'])$(i).addEventListener('click',telaCheia);
/* ---------- guiar inclinando o celular ---------- */
const INC={on:false,val:0,ang:0,visto:0,sens:1},GRAUS=[34,24,16],NSENS=['baixa','média','alta'];
try{INC.on=TOQUE&&localStorage.getItem('rally3d-dir')=='inclinar';const s=localStorage.getItem('rally3d-sens');if(s!==null&&NSENS[+s])INC.sens=+s}catch(e){}
addEventListener('deviceorientation',e=>{if(e.beta===null||e.gamma===null)return;INC.visto=performance.now();
  // "para cima" visto pelo aparelho; serve com o celular deitado na mão ou em pé, sem depender da bússola
  const r=Math.PI/180,b=e.beta*r,g=e.gamma*r,ux=-Math.cos(b)*Math.sin(g),uy=Math.sin(b);
  const so=screen.orientation,t=((so&&typeof so.angle=='number'?so.angle:window.orientation||0)+(document.body.style.transform?90:0))*r;
  const a=Math.asin(Math.max(-1,Math.min(1,-(ux*Math.cos(t)-uy*Math.sin(t)))))/r;INC.ang+=(a-INC.ang)*.38;
  const m=Math.abs(INC.ang),k=Math.min(1,Math.max(0,(m-2)/(GRAUS[INC.sens]-2)));INC.val=Math.sign(INC.ang)*Math.pow(k,1.15)});
function pedirSensor(){ // o iPhone só libera o sensor depois de um toque e de uma permissão
  const D=window.DeviceOrientationEvent;if(!D)return Promise.resolve(false);
  if(typeof D.requestPermission!='function')return Promise.resolve(true);
  try{return D.requestPermission().then(r=>r=='granted').catch(()=>false)}catch(e){return Promise.resolve(false)}}
function mostrarDir(aviso){document.body.classList.toggle('incl',INC.on);document.querySelectorAll('[data-dir]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.dir=='inclinar')==INC.on));
  document.querySelectorAll('.sens').forEach(b=>{b.hidden=!INC.on;b.textContent='Sensibilidade: '+NSENS[INC.sens]});document.querySelectorAll('.trocadir').forEach(b=>{b.hidden=!TOQUE;b.textContent='Direção: '+(INC.on?'inclinar':'botões')});
  $('ddir').textContent=aviso||(INC.on?'Vire o celular como um volante. O freio vai para a esquerda.':'')}
function usarDir(on,aviso){INC.on=on;INC.val=INC.ang=0;try{localStorage.setItem('rally3d-dir',on?'inclinar':'botoes')}catch(e){}mostrarDir(aviso)}
function escolherDir(on){if(!on)return usarDir(false);usarDir(true);pedirSensor().then(ok=>ok||new Promise(r=>setTimeout(()=>r(performance.now()-INC.visto<700&&INC.visto>0),700))).then(ok=>{if(!ok&&INC.on)usarDir(false,'O celular não liberou o sensor de movimento. Ficou nos botões.')})}
$('gdir').hidden=!TOQUE;document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>escolherDir(b.dataset.dir=='inclinar'));
document.querySelectorAll('.trocadir').forEach(b=>b.onclick=()=>escolherDir(!INC.on));
document.querySelectorAll('.sens').forEach(b=>b.onclick=()=>{INC.sens=(INC.sens+1)%3;try{localStorage.setItem('rally3d-sens',INC.sens)}catch(e){}mostrarDir()});
for(const i of['largar','denovo','repete','reini'])$(i).addEventListener('click',()=>{if(INC.on)pedirSensor()});
mostrarDir();
setTimeout(()=>{
let R;
try{if(!window.THREE)throw 0;R=new THREE.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'})}
catch(e){$('largar').textContent='Seu navegador não abriu o 3D (WebGL)';return}
const cena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(62,1,.08,1200);cena.add(cam);
R.shadowMap.type=THREE.PCFSoftShadowMap;
cena.fog=new THREE.FogExp2(0x4a5560,.008);
const sortear=()=>1000+(Math.random()*9000|0);
const salvo={};
if(TEMAS[salvo.tema])TEMA=TEMAS[salvo.tema];if(MAPAS[salvo.mapa])MAPA=salvo.mapa;SUJO.value=new THREE.Color();
gerarPista(salvo.pista||sortear());let M=criarMundo(cena,LEVE,R);
// luz ambiente: o céu de cada estrada ilumina e reflete em tudo
let ambRT=null;const pmg=new THREE.PMREMGenerator(R);
function ambiente(){const c2=new THREE.Scene(),k=M.ceu.clone();k.material=M.ceu.material.clone();k.material.uniforms.uEsc.value=1.7;k.material.uniforms.uHor.value.set(...TEMA.amb);k.scale.setScalar(.05);c2.add(k);const a=ambRT;ambRT=pmg.fromScene(c2,0,.1,100);cena.environment=ambRT.texture;k.material.dispose();if(a)a.dispose()}
const hemi=new THREE.HemisphereLight(0x9db4cc,0x7d8ea3,.62),sol=new THREE.DirectionalLight(0xb4c6dc,.55),raio=new THREE.DirectionalLight(0xc4d6ff,0);sol.position.set(-60,100,40);cena.add(hemi,sol,raio);
const C=criarCarro(cena,LEVE),st=C.st,S=criarSom();
/* ---------- rivais ---------- */
const CORES=[{a:'#c8161d',b:'#5a070b',c:'#ffffff',num:'12'},{a:'#12913f',b:'#064a1e',c:'#ffe14a',num:'23'},{a:'#f07a10',b:'#1a1c20',c:'#ffffff',num:'34'},{a:'#e8c400',b:'#17191d',c:'#d3202a',num:'58'},{a:'#7a22c4',b:'#36095e',c:'#35e0d0',num:'91'}];
const NIVEL=[.96,.92,.885,.85,.815],VAGA=[[41,-1.6],[41,1.6],[37.5,-1.6],[37.5,1.6],[34.6,-1.6]],LARG=1.6;
const rivais=CORES.map((c,i)=>{const r=criarCarro(cena,LEVE,c,true);r.cor=c;r.nivel=NIVEL[i];r.antS={};r.real={};return r});
function alinhar(){rivais.forEach((r,i)=>{r.novo();r.zerar(...VAGA[i]);r.ia.desv=VAGA[i][1];r.antS={};r.preso=0;r.chegou=0;r.fase=i*1.7})}
const evR=r=>(t,f,lx,lz)=>{if(t=='queda'){r.zerar(lim(r.st.s-4,34,CHEGADA-4),0);r.antS={}}};
for(const r of rivais)r.ev=evR(r);

/* ---------- pós-processamento: borrão, gotas na lente, brilho, cor ---------- */
const gl2=R.capabilities.isWebGL2,opA={minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,type:THREE.HalfFloatType,generateMipmaps:true};
const alvo=new THREE.WebGLRenderTarget(4,4,opA);alvo.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);
const alvoAO=new THREE.WebGLRenderTarget(4,4,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false});
const alvoR=new THREE.WebGLRenderTarget(640,360,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,type:THREE.HalfFloatType});REFL.tex.value=alvoR.texture;
const PROF=`float zl(vec2 p){float d=texture2D(tD,p).r;return 96./(1200.-d*1199.92);}`; // distância real a partir da profundidade
const au={tD:{value:alvo.depthTexture},uA:{value:1},uH:{value:.6}},cenaAO=new THREE.Scene();
cenaAO.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:au,depthTest:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
varying vec2 v;uniform sampler2D tD;uniform float uA,uH;${PROF}
vec3 P(vec2 p){float z=zl(p);return vec3((p*2.-1.)*vec2(uA*uH,uH)*z,-z);}
void main(){vec3 p=P(v);float z=-p.z;vec3 n=normalize(cross(dFdx(p),dFdy(p)));if(z>70.){gl_FragColor=vec4(1.);return;}
 float ru=min(.55/(z*uH),.12),a0=(mod(floor(gl_FragCoord.x),4.)+4.*mod(floor(gl_FragCoord.y),4.))*.3927,o=0.;
 for(int i=0;i<10;i++){float f=(float(i)+.5)/10.,a=a0+float(i)*2.4;vec2 q=v+vec2(cos(a)/uA,sin(a))*ru*sqrt(f);vec3 w=P(q)-p;float d=dot(w,w);o+=max(0.,dot(w,n)-.03-z*.0025)/(d+.06)*step(d,1.6);}
 gl_FragColor=vec4(vec3(mix(clamp(1.-o*.125,.25,1.),1.,smoothstep(35.,70.,z))),1.);}`})));
const pu={tAO:{value:alvoAO.texture},tD:{value:alvo.depthTexture},uPx:{value:new THREE.Vector2()},uAOn:{value:1},uNit:{value:.32},uSS:{value:1},uFoco:{value:12},uAb:{value:.2},uCM:{value:.2},t:{value:alvo.texture},uT:M.tempo,uV:{value:0},uC:{value:0},uA:{value:1},uF:{value:0},uD:{value:0},uM:{value:0}};
const pos=new THREE.Scene(),pcam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
pos.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:pu,depthTest:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
varying vec2 v;uniform sampler2D t,tAO,tD;uniform vec2 uPx;uniform float uSS,uNit,uAOn,uFoco,uAb,uCM;${PROF}uniform float uT,uV,uC,uA,uF,uD,uM;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}
vec2 gota(vec2 uv,float e,float se,inout float m){vec2 p=uv*vec2(uA,1.)*e,i=floor(p),f=fract(p)-.5;float r=h(i+se),vd=fract(uT*(.12+.2*r)+r*9.),k=step(1.-uC*.17,h(i*1.7+se+floor(uT*(.12+.2*r)+r*9.)));
 vec2 c=vec2(h(i+3.1)-.5,h(i+7.7)-.5)*.55;c.y-=vd*vd*.25*step(.6,r);vec2 q=f-c;q.y*=.8;float R=(.08+.13*r)*(1.-vd*.8),d=length(q);float a=k*smoothstep(R,R*.72,d);m=max(m,a);return -q/R*a*.045;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 uv=v;float m=0.;vec2 o=vec2(0.);if(uC>.01){o+=gota(v,6.,1.,m);o+=gota(v,13.,5.,m)*.7;}uv+=o;
 vec2 c=uv-vec2(.5,.46);float d=dot(c,c);vec3 s=vec3(0.);float f=uV*d*.05;float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))/12.;
 float z=zl(uv),co=min(uCM,uAb*abs(1.-uFoco/z)); // profundidade de campo
 vec3 lu=vec3(.3,.6,.1);float a1=dot(texture2DLodEXT(t,uv+uPx*vec2(1.,0.),0.).rgb,lu),a2=dot(texture2DLodEXT(t,uv-uPx*vec2(1.,0.),0.).rgb,lu),a3=dot(texture2DLodEXT(t,uv+uPx*vec2(0.,1.),0.).rgb,lu),a4=dot(texture2DLodEXT(t,uv-uPx*vec2(0.,1.),0.).rgb,lu);
 float mx=max(max(a1,a2),max(a3,a4)),mi=min(min(a1,a2),min(a3,a4)),bd=smoothstep(.12,.45,(mx-mi)/(mx+.03))*.85; // suaviza serrilhado
 vec3 n1=texture2DLodEXT(t,uv+uPx*vec2(1.,0.),0.).rgb,n2=texture2DLodEXT(t,uv-uPx*vec2(1.,0.),0.).rgb,n3=texture2DLodEXT(t,uv+uPx*vec2(0.,1.),0.).rgb,n4=texture2DLodEXT(t,uv-uPx*vec2(0.,1.),0.).rgb,c0=min(texture2DLodEXT(t,uv,0.).rgb,vec3(4.));
 vec3 me=min((n1+n2+n3+n4)*.25,vec3(4.)),li=min(min(n1,n2),min(n3,n4)),ls=max(max(n1,n2),max(n3,n4));
 vec3 ni=clamp(c0+(c0-me)*uNit,min(li,c0)*.92,max(ls,c0)*1.06);ni=mix(ni,mix(c0,me,.55),bd*.55); // realça o detalhe e alisa só o serrilhado
 float bo=max(smoothstep(.002,.02,f*length(c)),smoothstep(.02,.09,co));
 if(bo>.01){for(int i=0;i<12;i++){float g=float(i)*2.4+j*6.28,k=sqrt((float(i)+.5)/12.);vec2 dk=vec2(cos(g),sin(g))*k;s+=min(texture2DLodEXT(t,uv-c*f*(float(i)/12.+j)+dk*vec2(1./uA,1.)*co*.014,co*3.).rgb,vec3(3.2));}s=mix(ni,s/12.,bo);}else s=ni;s=mix(s,texture2DLodEXT(t,uv,1.8).rgb*1.06,m*.8);
 if(uAOn>.5){vec2 q=uPx*uSS*2.;float ao=(texture2D(tAO,uv+q).r+texture2D(tAO,uv-q).r+texture2D(tAO,uv+vec2(q.x,-q.y)).r+texture2D(tAO,uv+vec2(-q.x,q.y)).r)*.25;s*=mix(1.,ao,.85);}
 vec3 b=min(texture2DLodEXT(t,uv,4.).rgb,2.5)+texture2DLodEXT(t,uv+vec2(.012,.01),5.).rgb+texture2DLodEXT(t,uv-vec2(.012,-.01),5.).rgb+texture2DLodEXT(t,uv+vec2(0.,-.016),6.).rgb;b*=.25;
 s+=max(b-.62,0.)*.55+b*.02;
 s=aces(s*1.22);s=mix(s,s*s*(3.-2.*s),.35);float l=dot(s,vec3(.3,.59,.11));s=mix(vec3(l),s,mix(.95,.55,uD));s+=vec3(-.010,.0,.016)*(1.-l);s*=mix(vec3(.96,1.,1.04),vec3(1.06,1.01,.93),smoothstep(.25,.85,l)); // sombras frias, luzes quentes
 s*=1.-dot(v-.5,v-.5)*.6;s=pow(max(s,0.),vec3(.4545));gl_FragColor=vec4(mix(s,vec3(0.),uM),1.);}`})));
let escala=1;
/* ---------- qualidade: 3 alta, 2 média, 1 leve; no automático cai sozinha se faltar fôlego ---------- */
let modoQ='auto',Q=LEVE?1:3;try{const g=localStorage.getItem('rally3d-q');if(['auto','3','2','1'].includes(g))modoQ=g}catch(e){}if(modoQ!='auto')Q=+modoQ;
sol.shadow.mapSize.set(1536,1536);Object.assign(sol.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:10,far:230});sol.shadow.bias=-.0006;sol.shadow.normalBias=.06;cena.add(sol.target);
R.shadowMap.autoUpdate=false;
const SZ=new THREE.Vector3(-60,46,-90).normalize(),SX=new THREE.Vector3(0,1,0).cross(SZ).normalize(),SY=SZ.clone().cross(SX);
function aplicarQ(){sol.castShadow=Q>2;C.luz.castShadow=Q>1;R.shadowMap.enabled=Q>1;pu.uAOn.value=Q>1?1:0;REFL.on.value=Q>1?1:0;Q>2?alvoR.setSize(720,405):alvoR.setSize(400,225);cena.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)});const t='Gráficos: '+(n=>modoQ=='auto'?'automático ('+n[Q]+')':n[Q])({3:'alto',2:'médio',1:'leve'});document.querySelectorAll('.qual').forEach(b=>b.textContent=t);return t}
function trocarQ(){modoQ={auto:'3',3:'2',2:'1',1:'auto'}[modoQ];try{localStorage.setItem('rally3d-q',modoQ)}catch(e){}Q=modoQ=='auto'?(LEVE?1:3):+modoQ;escala=1;const t=aplicarQ();ajustar();return t}
document.querySelectorAll('.qual').forEach(b=>b.onclick=trocarQ);
// luzes práticas: três pontos de luz que se revezam entre as lâmpadas mais próximas
const pl=[0,1,2].map(()=>{const l=new THREE.PointLight(0xffd2a0,0,30,1.5);cena.add(l);return l});
function praticas(){const v=M.lamp.filter(l=>l.s>st.s-22&&l.s<st.s+75).sort((a,b)=>Math.abs(a.s-st.s-8)-Math.abs(b.s-st.s-8));pl.forEach(l=>{if(l.a&&!v.slice(0,3).includes(l.a)){l.intensity*=.86;if(l.intensity<.02){l.intensity=0;l.a=null}}});for(const a of v.slice(0,3))if(!pl.some(l=>l.a===a)){const l=pl.find(l=>!l.a);if(l){l.a=a;l.intensity=0}}
  pl.forEach(l=>{const a=l.a;if(!a||!v.slice(0,3).includes(a))return;l.position.set(a.x,a.y-.1,a.z);l.color.setHex(a.tipo?0xff8a20:0xffcf96);l.intensity+=((a.tipo?.75+.35*Math.sin(M.tempo.value*4+a.s):1.05)-l.intensity)*.12})}
// reflexo planar: a cena é desenhada de novo, espelhada na altura da poça mais próxima
const rc=new THREE.PerspectiveCamera();rc.layers.set(1);let nq=0;const tv=new THREE.Vector3(),tu=new THREE.Vector3();
cena.traverse(o=>{if(o.isLight)o.layers.enable(1)});
function refletir(){if(Q<2||(Q==2&&nq++%2))return;if(!TEMA.refl){REFL.on.value=0;return}let m=null,bd=70;for(const p of M.pocas){const d=p.s-st.s;if(d>-6&&d<bd){bd=d;m=p}}if(!m){REFL.on.value=0;return}
  const h=m.y;cam.updateMatrixWorld();tv.set(0,0,-1).transformDirection(cam.matrixWorld);tu.set(0,1,0).transformDirection(cam.matrixWorld);rc.position.set(cam.position.x,2*h-cam.position.y,cam.position.z);rc.up.set(tu.x,-tu.y,tu.z);tv.y*=-1;tv.add(rc.position);rc.lookAt(tv);rc.near=.1;rc.far=1100;rc.fov=cam.fov;rc.aspect=cam.aspect;rc.updateProjectionMatrix();rc.updateMatrixWorld();rc.matrixWorldInverse.copy(rc.matrixWorld).invert();
  REFL.m.value.multiplyMatrices(rc.projectionMatrix,rc.matrixWorldInverse);R.setRenderTarget(alvoR);R.render(cena,rc);REFL.on.value=1}

function ajustar(){virar();const w=LW,h=LH,dp=Math.min(devicePixelRatio||1,2);let p=dp*Math.min(1,escala);if(LEVE)p=Math.min(p,1.75);
  const sup=Q>2?1.5:Q>1?1.2:1,lim2=Q>2?5.2e6:Q>1?3e6:2.3e6,q=Math.max(p*Math.min(1,escala),Math.min(p*sup*escala,Math.sqrt(lim2/(w*h)))); // superamostragem com teto de pixels
  R.setPixelRatio(p);R.setSize(w,h,false);alvo.setSize(Math.max(2,w*q|0),Math.max(2,h*q|0));alvoAO.setSize(Math.max(2,w*q/2|0),Math.max(2,h*q/2|0));pu.uSS.value=1;pu.uPx.value.set(1/alvo.width,1/alvo.height);cam.aspect=w/h;cam.updateProjectionMatrix();pu.uA.value=w/h}
addEventListener('resize',ajustar);ajustar();

/* ---------- chuva ---------- */
// neve: flocos que giram com o vento e brilham na luz dos faróis
const NC=LEVE?3200:9000,cg=new THREE.BufferGeometry();{const p=new Float32Array(NC*3),e=new Float32Array(NC);for(let i=0;i<NC;i++){p.set([Math.random(),Math.random(),Math.random()],i*3);e[i]=Math.random()}cg.setAttribute('position',new THREE.BufferAttribute(p,3));cg.setAttribute('e',new THREE.BufferAttribute(e,1))}
const cu={off:{value:new THREE.Vector3()},ce:{value:new THREE.Vector3()},vr:{value:new THREE.Vector3()},fp:{value:new THREE.Vector3()},fd:{value:new THREE.Vector3()},a:{value:.3},fl:{value:0},uT:M.tempo,H:{value:600},uCor:{value:new THREE.Color()},uTam:{value:1}};
const neve=new THREE.Points(cg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:cu,vertexShader:`attribute float e;uniform vec3 off,ce,vr,fp,fd;uniform float fl,uT,H,uTam;varying float b;
void main(){vec3 L=vec3(34.,18.,34.);vec3 p=mod(position*L+off*(.7+.6*e)-ce,L)-L*.5+ce;p+=vec3(sin(uT*1.7+e*40.),cos(uT*1.3+e*70.)*.4,cos(uT*1.5+e*55.))*.28;vec3 d=p-fp;float z=dot(d,fd),q=length(d-fd*z);b=.42+fl*1.2+1.2*smoothstep(z*.62+.4,z*.1,q)*step(0.,z)*exp(-z*.07);
vec4 v=viewMatrix*vec4(p,1.);b*=smoothstep(.5,1.6,-v.z);gl_PointSize=min(26.,uTam*(.018+.034*e*e)*H/max(.6,-v.z));gl_Position=projectionMatrix*v;}`,fragmentShader:'uniform float a;uniform vec3 uCor;varying float b;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(uCor*b,min(1.,a*1.6)*smoothstep(.5,.12,d));}'}));
const NG=LEVE?2600:6500,gg3=new THREE.BufferGeometry();{const p=new Float32Array(NG*6),e=new Float32Array(NG*2);for(let i=0;i<NG;i++){const a=Math.random(),b=Math.random(),c=Math.random();p.set([a,b,c,a,b,c],i*6);e[i*2+1]=1}gg3.setAttribute('position',new THREE.BufferAttribute(p,3));gg3.setAttribute('e',new THREE.BufferAttribute(e,1))}
const chuva=new THREE.LineSegments(gg3,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:cu,vertexShader:`attribute float e;uniform vec3 off,ce,vr,fp,fd;uniform float fl;varying float b;
void main(){vec3 L=vec3(34.,18.,34.);vec3 p=mod(position*L+off-ce,L)-L*.5+ce;p-=vr*e*.022;vec3 d=p-fp;float z=dot(d,fd),q=length(d-fd*z);b=.32+fl*1.5+1.6*smoothstep(z*.62+.4,z*.1,q)*step(0.,z)*exp(-z*.07);b*=mix(1.,.25,e);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:'uniform float a;varying float b;void main(){gl_FragColor=vec4(vec3(.72,.8,.9)*b,a*min(1.,b+.2));}'}));
for(const m of[neve,chuva]){m.frustumCulled=false;m.renderOrder=5;cena.add(m)}const caida=new THREE.Vector3();

/* ---------- partículas ---------- */
const NP=LEVE?700:1500,pp=[],pg=new THREE.BufferGeometry(),pP=new Float32Array(NP*3),pC=new Float32Array(NP*4),pS=new Float32Array(NP);
for(let i=0;i<NP;i++)pp.push({v:0});pg.setAttribute('position',new THREE.BufferAttribute(pP,3));pg.setAttribute('cor',new THREE.BufferAttribute(pC,4));pg.setAttribute('tam',new THREE.BufferAttribute(pS,1));
const pm=new THREE.Points(pg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{H:{value:600}},vertexShader:'attribute vec4 cor;attribute float tam;varying vec4 c;uniform float H;void main(){c=cor;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min(260.,tam*H/max(.4,-p.z));gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c.rgb,c.a*smoothstep(.5,.18,d));}'}));pm.frustumCulled=false;pm.renderOrder=4;cena.add(pm);
let ip=0;const jogar=(x,y,z,vx,vy,vz,vida,tam,cor,a,g=9.8,cresce=0)=>{const p=pp[ip=(ip+1)%NP];Object.assign(p,{x,y,z,vx,vy,vz,v:vida,v0:vida,tam,cor,a,g,cresce})};
let LAMA,AGUA,POEIRA;const FUM=[.12,.12,.13],FAIS=[4,2.2,.7],rr=a=>(Math.random()-.5)*2*a;
function particulas(dt){for(let i=0;i<NP;i++){const p=pp[i];if(p.v<=0){pS[i]=0;continue}p.v-=dt;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const k=Math.max(0,p.v/p.v0);pP[i*3]=p.x;pP[i*3+1]=p.y;pP[i*3+2]=p.z;pC[i*4]=p.cor[0];pC[i*4+1]=p.cor[1];pC[i*4+2]=p.cor[2];pC[i*4+3]=p.a*Math.min(1,k*1.6);pS[i]=p.tam*(1+(1-k)*p.cresce)}
  for(const n of['position','cor','tam'])pg.attributes[n].needsUpdate=true}
function rodasJogam(dt,c0=C,tx=1){const st=c0.st,C=c0;let ac=c0.acu||0;const v=Math.abs(st.vf);if(st.ar||st.rio||v<1.5&&!st.gaz||st.sup=='ponte')return;ac+=TEMA.joga*tx*dt*(LEVE?22:48)*(.35+st.desl*1.3+sm(4,30,v)+(st.sup=='poca'?1.2:0));
  const fx=Math.sin(st.h),fz=-Math.cos(st.h),rx=Math.cos(st.h),rz=Math.sin(st.h);
  while(ac>1){ac--;const r=C.rodas[2+(Math.random()*2|0)],f=st.sup=='poca'&&Math.random()<.75,q=f&&Math.random()<.5?C.rodas[Math.random()*2|0]:r,x=st.x+rx*q.x-fx*q.z,z=st.z+rz*q.x-fz*q.z,l=Math.sign(q.x),k=.35+Math.random()*.4,j=f?1+Math.random()*3*(.5+st.funda):rr(.9);
    jogar(x,st.ant+.12,z,st.vx*k+rx*l*j,(f?1.5:1.2)+Math.random()*(1.2+v*.1),st.vz*k+rz*l*j,.45+Math.random()*.5,f?.05+Math.random()*.13:.05+Math.random()*.13,f?AGUA:LAMA,f?.3:.95,9.8,f?1.3:.2);
    if(Math.random()<.25)jogar(x,st.ant+.3,z,st.vx*.4+rr(.6),.7,st.vz*.4+rr(.6),.7,.5,AGUA,.05,0,2.4)}c0.acu=ac}

// travessia de rio: parede de água na entrada, leque nas rodas e esteira atrás
let noR=0;const BARRO=[.36,.31,.24];
function respingar(dt){const c=[C,...rivais];for(const k of c){const q=k.st,f=q.rio||0;if(!f){k.rioA=0;continue}if(Math.abs(q.s-st.s)>70)continue;const v=Math.abs(q.vf),fx=Math.sin(q.h),fz=-Math.cos(q.h),rx=Math.cos(q.h),rz=Math.sin(q.h),y=q.ant+TEMA_F*f+.05;
    if(!k.rioA&&v>6){k.rioA=1;const n=(k===C?1:.4)*(LEVE?60:130);for(let i=0;i<n;i++){const l=rr(1),a=rr(1);jogar(q.x+rx*l*.8+fx*(.9+a*.4),y,q.z+rz*l*.8+fz*(.9+a*.4),q.vx*.45+rx*l*5.5+rr(1),2+Math.random()*(1.5+v*.16),q.vz*.45+rz*l*5.5+rr(1),.6+Math.random()*.6,.05+Math.random()*.13,Math.random()<.6?AGUA:BARRO,.5,9.8,1.1)}
      if(k===C){S.mergulho(Math.min(1,v/26));shake=Math.max(shake,Math.min(.6,v*.02))}}
    k.rioN=(k.rioN||0)+dt*(k===C?1:.35)*(LEVE?45:110)*sm(1,14,v)*f;while(k.rioN>1){k.rioN--;const l=Math.random()<.5?-1:1,z=Math.random()*1.7-.7,b=.55+Math.random()*.2;
      jogar(q.x+rx*l*b-fx*z,y,q.z+rz*l*b-fz*z,q.vx*.35+rx*l*(1.5+Math.random()*3.2),.9+Math.random()*(.8+v*.12),q.vz*.35+rz*l*(1.5+Math.random()*3.2),.4+Math.random()*.45,.035+Math.random()*.1,Math.random()<.55?AGUA:BARRO,.45,9.8,1.2)}}}
const TEMA_F=.66;

/* ---------- marcas de pneu ---------- */
const NM=500,mg=new THREE.BufferGeometry(),mP=new Float32Array(NM*12);{const id=[];for(let i=0;i<NM;i++){const a=i*4;id.push(a,a+1,a+2,a+2,a+1,a+3)}mg.setAttribute('position',new THREE.BufferAttribute(mP,3));mg.setIndex(id)}
const marcas=new THREE.Mesh(mg,new THREE.MeshBasicMaterial({color:0x24435c,transparent:true,opacity:.34,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4}));marcas.frustumCulled=false;cena.add(marcas);let im=0,um=[null,null];
function marcar(){if(st.ar||st.rio||st.sup=='ponte'){um=[null,null];return}const fx=Math.sin(st.h),fz=-Math.cos(st.h),rx=Math.cos(st.h),rz=Math.sin(st.h);
  for(let k=0;k<2;k++){const r=C.rodas[2+k],x=st.x+rx*r.x-fx*r.z,z=st.z+rz*r.x-fz*r.z,u=um[k];if(u&&Math.hypot(u.x-x,u.z-z)<.7)continue;const n={x,z,p:[-.12,.12].map(o=>{const a=x+rx*o,b=z+rz*o;return[a,chao(a,b,st.i,12).y+.03,b]})};
    if(u&&Math.hypot(u.x-x,u.z-z)<4){mP.set([...u.p[0],...u.p[1],...n.p[0],...n.p[1]],im*12);im=(im+1)%NM;mg.attributes.position.needsUpdate=true}um[k]=n}}

/* ---------- raios ---------- */
const matR=new THREE.MeshBasicMaterial({color:new THREE.Color(5,6,8),fog:false,transparent:true,side:THREE.DoubleSide}),bolt=new THREE.Mesh(new THREE.BufferGeometry(),matR);bolt.frustumCulled=false;bolt.visible=false;cena.add(bolt);
let flash=0,prox=6,tb=0;
function relampago(perto){const a=-st.h*0+st.h+rr(1),dist=perto?260:320+Math.random()*420,x=st.x+Math.sin(a)*dist*.8,z=st.z-Math.cos(a)*dist*.8,p=[],id=[];let n=0;
  const px=Math.cos(a),pz=Math.sin(a),ramo=(x,y,z,l,w)=>{let ax=x,ay=y,az=z;while(ay>y-l){const b=rr(16),nx=ax+px*b,nz=az+pz*b,ny=ay-9-Math.random()*16;p.push(ax-px*w,ay,az-pz*w,ax+px*w,ay,az+pz*w,nx-px*w,ny,nz-pz*w,nx+px*w,ny,nz+pz*w);id.push(n,n+1,n+2,n+2,n+1,n+3);n+=4;ax=nx;ay=ny;az=nz;if(w>.6&&Math.random()<.22)ramo(ax,ay,az,50+Math.random()*50,w*.4)}};
  ramo(x,st.y+260,z,270,1.1);bolt.geometry.dispose();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(id);bolt.geometry=g;bolt.visible=true;tb=.22;flash=1;raio.position.set(x-st.x,200,z-st.z);
  S.trovao(lim(Math.sin(a-st.h)*1.2,-1,1),dist)}

/* ---------- clima por zona: chuva, neblina, escuridão, raios por segundo, vento ---------- */
let CLIMA=TEMA.clima;
const cl=CLIMA[0].slice(),ntz=s=>{let z=0;while(z<5&&s>=inicioZona[z+1])z++;return z};
const corN=new THREE.Color();
function clima(dt){const z=ntz(st.s),fim=z<5?inicioZona[z+1]:CHEGADA,f=sm(fim-140,fim,st.s);for(let k=0;k<5;k++){const a=mix(CLIMA[z][k],CLIMA[z+1][k],f);cl[k]+=(a-cl[k])*Math.min(1,dt*2)}
  if(dt>0&&Math.random()<cl[3]*dt)prox=0;prox-=dt;if(TEMA.raios&&prox<=0&&modo!='menu'){relampago();prox=cl[3]>.01?5+Math.random()*9:30}
  flash=Math.max(0,flash-dt*2.6);const fl=flash>.55&&flash<.72?.15:flash*flash;tb-=dt;bolt.visible=tb>0&&!(tb>.1&&tb<.14);
  const L=cl[2];corN.setRGB(...[0,1,2].map(k=>TEMA.nev[k]*L+TEMA.nev[k+3]));cena.fog.color.copy(corN).addScalar(0);cena.fog.color.r+=fl*.35;cena.fog.color.g+=fl*.42;cena.fog.color.b+=fl*.55;cena.fog.density=cl[1];
  M.ceuU.uHor.value.copy(cena.fog.color);M.ceuU.uEsc.value=L;M.ceuU.uFlash.value=fl;hemi.intensity=.72*L*TEMA.hemiF+fl*1.1;sol.intensity=.9*L*TEMA.solF;raio.intensity=fl*3.4;
  M.serras[0].material.color.copy(cena.fog.color).multiplyScalar(.88);M.serras[1].material.color.copy(cena.fog.color).multiplyScalar(.74);
  M.vento.value=cl[4];pu.uC.value=modoCam==1&&modo!='menu'?Math.max(cl[0]*TEMA.lente,(st.rio||0)*.95):0;cu.a.value=.26+cl[0]*.34;cu.fl.value=fl;neve.geometry.setDrawRange(0,Math.floor(NC*cl[0]));chuva.geometry.setDrawRange(0,Math.floor(NG*cl[0])*2);
  C.feixe.forEach(m=>m.material.uniforms.f.value=(.05+cl[1]*9*(modoCam?.25:1))*TEMA.feixe);M.matAgua.normalMap.offset.set(M.tempo.value*.35*TEMA.corre%1,M.tempo.value*.21*TEMA.corre%1)}

/* ---------- copiloto ---------- */
const notas=[];
function montarNotas(){notas.length=0;for(const c of curvas){const l=c.dir>0?'direita':'esquerda',n=c.k>.031?['Curva fechada à '+l,2]:c.k>.022?['Curva média à '+l,1]:['Curva aberta à '+l,0];notas.push({s:c.s,t:n[0]+(c.k>.031?', freia!':''),i:c.dir*(n[1]+1)})}
 for(const e of eventos){const l=e.lado>0?'esquerda':'direita',t={ponte:'Ponte estreita, centraliza!',salto:'Rampa! Acelera e mantém reto',tronco:'Árvore caída, passa pela '+l,pedras:'Pedras, vai pela '+l,buracos:'Buracos na pista',desliza:TEMA.desliza+l,poca:TEMA.poca,rio:'Rio! Entra reto, sem soltar'}[e.tipo];notas.push({s:e.s-(e.tipo=='ponte'?30:e.tipo=='salto'?26:e.tipo=='rio'?e.r+14:12),t,i:e.tipo=='salto'?9:e.livre?Math.sign(e.livre)*4:0})}
 notas.push({s:CHEGADA-170,t:'Reta final, pé embaixo!',i:0});notas.sort((a,b)=>a.s-b.s)}
montarNotas();
let inota=0,tnota=0;
const SETAS={0:'M20 34V8M12 16l8-8 8 8',9:'M5 32L24 14V32M30 20l5-8',1:'M16 34C16 22 18 16 26 9M17 8h10v10',2:'M13 34C13 20 18 15 30 14M23 7l8 7-8 7',3:'M10 34V14h20M23 7l8 7-8 7',4:'M10 34V26L28 12M18 9l11 2-1 11'};
function copiloto(dt){tnota-=dt;if(tnota<=0)$('nota').classList.remove('on');const n=notas[inota];if(!n)return;if(st.s>n.s+5){inota++;return}
  if(n.s-st.s<Math.max(38,st.vf*2.9)&&tnota<2.1){inota++;tnota=3.2;$('notatxt').textContent=n.t;const a=Math.abs(n.i);$('seta').setAttribute('d',SETAS[a]);$('seta').setAttribute('transform',n.i<0&&a!=9?'translate(40 0) scale(-1 1)':'');$('nota').classList.add('on');}}

/* ---------- estado ---------- */
const DUR=180,ctl={ac:0,fr:0,esq:0,dir:0,mao:0};
let modo='menu',tempo=DUR,vmax=0,modoCam=0,cont=0,ult=0,ttela=0,tfim=0,shake=0,tinv=0,pausado=false,resultado=null;
const cp=new THREE.Vector3(),ca=new THREE.Vector3(),cv=new THREE.Vector3(),t1=new THREE.Vector3(),t2=new THREE.Vector3();
function evento(tipo,f,lx,lz){
  if(tipo=='pouso'&&voo.s!==null&&modo=='corrida'){const d=st.s-voo.s;voo.s=null;if(d>9){voo.max=Math.max(voo.max,d);voo.total+=d;}}
  if(tipo=='marcha')S.marcha(f);
  else if(tipo=='pouso'){S.susp(f);shake=Math.max(shake,Math.min(1,f*.09));for(let i=0;i<26;i++){const r=C.rodas[i%4];jogar(st.x+rr(1),st.y+.1,st.z+rr(1.5),st.vx*.5+rr(4),1+Math.random()*3,st.vz*.5+rr(4),.7,.16,LAMA,.9)}if(f>9)C.dano(f*.4,0,-1.5,'barranco',()=>{})}
  else if(tipo=='batida'){S.batida(f);shake=Math.max(shake,Math.min(1.3,f*.1));const fx=Math.sin(st.h),fz=-Math.cos(st.h),x=st.x+Math.cos(st.h)*lx-fx*lz,z=st.z+Math.sin(st.h)*lx-fz*lz;for(let i=0;i<f*2.2;i++){jogar(x,st.y+.6,z,st.vx*.4+rr(5),1+Math.random()*4,st.vz*.4+rr(5),.3+Math.random()*.4,.035,FAIS,1);jogar(x,st.y+.5,z,rr(3),Math.random()*3,rr(3),.8,.1,LAMA,.9)}}
  else if(tipo=='queda'&&modo=='corrida'){C.vida=Math.max(0,C.vida-12);C.batidas++;repor();aviso('Resgatado')}}
const voo={s:null,max:0,total:0};
let tav=0;function aviso(t,d=1.2){$('grande').textContent=t;tav=d}
function repor(){const s=lim(st.s-4,34,CHEGADA-4);let d=0;for(const e of eventos)if(e.livre&&Math.abs(s-e.s)<18)d=e.livre;C.zerar(s,d);um=[null,null];tinv=.4;camZerar()}
function camZerar(){const fx=Math.sin(st.h),fz=-Math.cos(st.h);cp.set(st.x-fx*4.4,st.y+2.4,st.z-fz*4.4);ca.set(st.x+fx*5,st.y+1,st.z+fz*5)}
function rotulo(){document.querySelectorAll('.npista').forEach(e=>e.textContent='Pista nº '+PISTA);$('npi').value=PISTA}
// veste o jogo com a estrada escolhida: luz, céu, partículas, marcas e textos
function vestir(){const T=TEMA;hemi.color.setHex(T.hemi[0]);hemi.groundColor.setHex(T.hemi[1]);sol.color.setHex(T.sol);SUJO.value.setRGB(...T.sujo);LAMA=T.jato;AGUA=T.agua;POEIRA=T.po;marcas.material.color.setHex(T.marca[0]);marcas.material.opacity=T.marca[1];CLIMA=T.clima;CLIMA[0].forEach((v,i)=>cl[i]=v);
  const u=M.ceuU;u.uN1.value.setRGB(...T.n1);u.uN2.value.setRGB(...T.n2);u.uBr.value.setRGB(...T.brilho);neve.visible=T.cai=='flocos';chuva.visible=T.cai=='chuva';if(T.floco){cu.uCor.value.setRGB(...T.floco);cu.uTam.value=T.flocoT}C.luz.intensity=T.farol;flash=0;ambiente();
  $('titulo').innerHTML=T.titulo;$('desc').textContent=T.texto;$('dmapa').textContent=MAPAS[MAPA].dica;document.querySelectorAll('[data-tema]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tema==T.id));document.querySelectorAll('[data-mapa]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mapa==MAPA))}
let montando=false;
function escolher(tema,mapa){if(montando||modo!='menu'&&modo!='fim')return;if(tema==TEMA.id&&mapa==MAPA)return;proximo={tema,mapa};novaPista(null,digitada()||PISTA)}
let proximo=null;
function novaPista(depois,sem){montando=true;let b=document.activeElement&&document.activeElement.tagName=='BUTTON'?document.activeElement:null;if(b&&b.classList.contains('op'))b=$('largar');const t=b&&b.textContent;if(b){b.textContent='Montando a pista…';b.disabled=true}
  setTimeout(()=>{M.descartar();if(proximo){TEMA=TEMAS[proximo.tema];MAPA=proximo.mapa;proximo=null;guardar();limparTemas()}gerarPista(sem||sortear());M=criarMundo(cena,LEVE,R);vestir();montarNotas();montarMapa();C.novo();C.zerar(34,LARG);alinhar();rotulo();montando=false;if(b){b.textContent=t;b.disabled=false}if(depois)depois()},40)}
function largar(){try{window.focus()}catch(e){}S.iniciar();S.pausar(false);C.novo();C.zerar(34,LARG);alinhar();M.desl.forEach(d=>d.zerar());voo.s=null;voo.max=voo.total=0;tempo=DUR;vmax=0;inota=0;tnota=0;modo='conta';cont=3.6;ult=9;resultado=null;pausado=false;tav=0;CLIMA[0].forEach((v,i)=>cl[i]=v);im=0;mP.fill(0);mg.attributes.position.needsUpdate=true;um=[null,null];
  for(const i of['menu','fim','pausa'])$(i).hidden=true;$('hud').hidden=false;$('toque').hidden=false;document.body.classList.add('toq');for(const k in ctl)ctl[k]=0;camZerar();document.activeElement&&document.activeElement.blur()}
const fmt=t=>{t=Math.max(0,t);return String(t/60|0).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')};
function terminar(ok,motivo){tav=0;$('grande').textContent='';const pos=posicao();modo='final';tfim=0;
  const usado=DUR-tempo,pt=ok?Math.max(0,Math.round(1000+tempo*60+vmax*5+C.vida*15-C.batidas*40+(6-pos)*400+voo.total*4)):Math.round(st.s/CHEGADA*700);let rec=0;try{rec=+localStorage.getItem('rally3d-recorde')||0;if(pt>rec)localStorage.setItem('rally3d-recorde',pt)}catch(e){}
  resultado={salto:voo.max,pos,ok,motivo,usado,vmax,b:C.batidas,pt,rec:Math.max(rec,pt),pct:Math.min(100,st.s/CHEGADA*100|0),novo:pt>rec}}
function mostrarFim(){GR.parar();const r=resultado;modo='fim';S.silencio();$('hud').hidden=$('toque').hidden=true;$('fimt').textContent=r.ok?(r.pos==1?'Vitória!':r.pos+'º lugar'):r.motivo;$('fimp').textContent=r.ok?((r.pos==1?'Você chegou na frente dos cinco rivais.':r.pos<4?'Pódio! Falta pouco para vencer.':'Você completou a prova. Tente ultrapassar mais gente.')+(r.novo?' Novo recorde pessoal.':'')):`Você completou ${r.pct}% do percurso.`;
  const u=Math.floor(r.usado/60)+':'+(r.usado%60).toFixed(1).padStart(4,'0').replace('.',',');$('res').innerHTML=[['Posição',r.pos+'º de 6'],['Tempo final',u],['Velocidade máxima',Math.round(r.vmax)+' km/h'],['Maior salto',r.salto?Math.round(r.salto)+' m':'nenhum'],['Colisões',r.b],['Pontuação',r.pt.toLocaleString('pt-BR')],['Recorde',r.rec.toLocaleString('pt-BR')]].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');$('fim').hidden=false}
const GR=criarGravador($('c'),S,()=>modo=='corrida'||modo=='conta'||modo=='final'?{tempo:fmt(Math.ceil(tempo)),pouco:tempo<20,prog:lim(st.s/CHEGADA,0,1),mapa:$('mapa'),pos:posicao(),marcha:modo=='conta'?'N':String(st.marcha||'R'),vel:String(Math.round(Math.abs(st.vf)*3.6)),nota:tnota>0?$('notatxt').textContent:'',grande:tav>0||modo=='conta'?$('grande').textContent:''}:null,t=>{if(modo=='corrida'){$('notatxt').textContent=t;$('nota').classList.add('on');tnota=2.2}});
GR.aoVer=()=>{if(modo=='corrida'&&!pausado)pausar(true);GR.abrir()};GR.aoNovo=()=>{if(pausado){pausar(false);GR.iniciar()}};
function pausar(p){if(modo!='corrida'&&modo!='conta')return;pausado=p;$('pausa').hidden=!p;S.pausar(p);GR.pausar(p);for(const k in ctl)ctl[k]=0}

/* ---------- câmera ---------- */
function camera(dt){const fx=Math.sin(st.h),fz=-Math.cos(st.h),v=Math.abs(st.vf),k=sm(5,45,v);let fov=mix(62,84,k);
  shake=Math.max(0,shake-dt*2.2);const T=M.tempo.value,am=(st.ar?0:k*.0015)+shake*.09,sx=Math.sin(T*23)*am+Math.sin(T*15)*am*.6,sy=Math.sin(T*27+1)*am;
  const dentro=modoCam==1&&(modo=='corrida'||modo=='conta');C.cab.visible=C.piloto3d.tronco.visible=!dentro;C.dentro.visible=dentro;C.uDen.value=dentro?1:0;
  if(modo=='final'||modo=='fim'){const a=st.h+2.6+tfim*.42,r=3.7+tfim*.2;t1.set(st.x+Math.sin(a+Math.PI)*r,0,st.z-Math.cos(a+Math.PI)*r);t1.y=Math.max(st.y+.75+tfim*.12,chao(t1.x,t1.z).y+.5);cp.lerp(t1,modo=='fim'?1:Math.min(1,dt*7));cam.position.copy(cp);ca.set(st.x,st.y+.75,st.z);cam.up.set(0,1,0);cam.lookAt(ca);fov=48}
  else if(dentro){C.corpo.updateWorldMatrix(true,false);t1.set(0,1.7,.2).applyMatrix4(C.corpo.matrixWorld);t2.set(st.dir*2.6,.15,-6).applyMatrix4(C.corpo.matrixWorld);cam.position.copy(t1);cam.position.x+=sx*.35;cam.position.y+=sy*.35;cam.up.set(0,1,0).applyQuaternion(C.corpo.getWorldQuaternion(new THREE.Quaternion())).lerp(new THREE.Vector3(0,1,0),.5);cam.lookAt(t2);fov+=2}
  else{ // atrás do carro, puxada pela direção do movimento
    const m=v>4?.45:0,dx=mix(fx,st.vx/(v+.01)*Math.sign(st.vf||1),m),dz=mix(fz,st.vz/(v+.01)*Math.sign(st.vf||1),m),L=Math.hypot(dx,dz)||1,r=4.3+k*.9+(cam.aspect<1?2.2:0);
    t1.set(st.x-dx/L*r,st.y+2.4+k*.12,st.z-dz/L*r);const e=1-Math.exp(-dt*9);cp.x+=st.vx*dt;cp.z+=st.vz*dt;const cy=cp.y;cp.lerp(t1,e);cp.y=mix(cy,t1.y,1-Math.exp(-dt*4.5));const y=chao(cp.x,cp.z).liso+.9;if(cp.y<y)cp.y+=(y-cp.y)*Math.min(1,dt*12);
    t2.set(st.x+fx*6,st.y+1.22+st.pit*2.5,st.z+fz*6);ca.x+=st.vx*dt;ca.z+=st.vz*dt;{const ay=ca.y;ca.lerp(t2,1-Math.exp(-dt*8));ca.y=mix(ay,t2.y,1-Math.exp(-dt*4.5))}cam.position.set(cp.x+sx,cp.y+sy,cp.z);cam.up.set(Math.cos(st.h)*st.dir*k*.35,1,Math.sin(st.h)*st.dir*k*.35);cam.lookAt(ca)}
  if(cam.aspect<1)fov+=12;if(Math.abs(cam.fov-fov)>.05){cam.fov+=(fov-cam.fov)*Math.min(1,dt*5+.02);cam.updateProjectionMatrix()}
  pu.uV.value=modo=='final'?0:sm(12,46,v)*(dentro?.7:1)}

/* ---------- HUD ---------- */
const mx=$('mapa').getContext('2d'),mbg=tela(220,340),RP=$('rpm').firstElementChild,PR=$('prog').firstElementChild,VI=$('vida').firstElementChild;let mapF;
function montarMapa(){const x0=Math.min(...PX),x1=Math.max(...PX),z0=Math.min(...PZ),z1=Math.max(...PZ),e=Math.min(190/(x1-x0),310/(z1-z0));mapF=(x,z)=>[110+(x-(x0+x1)/2)*Math.min(e*2.2,190/(x1-x0)),170+(z-(z0+z1)/2)*e];
 const q=mbg.getContext('2d');q.clearRect(0,0,220,340);q.lineJoin='round';for(const[w,c]of[[13,'rgba(0,0,0,.55)'],[6,'#f3f1ec']]){q.lineWidth=w;q.strokeStyle=c;q.beginPath();for(let i=0;i<=CHEGADA/PASSO;i+=4)q.lineTo(...mapF(PX[i],PZ[i]));q.stroke()}const f=mapF(PX[CHEGADA/PASSO|0],PZ[CHEGADA/PASSO|0]);q.fillStyle='#ffcf4a';q.fillRect(f[0]-9,f[1]-4,18,8);
 q.fillStyle='#ff3b2e';q.strokeStyle='#101318';q.lineWidth=2;for(const s of saltos){const m=ponto(s,0),p=mapF(m[0],m[1]);q.beginPath();q.moveTo(p[0],p[1]-9);q.lineTo(p[0]+8,p[1]+6);q.lineTo(p[0]-8,p[1]+6);q.closePath();q.fill();q.stroke()}
 const v=$('mapam').getContext('2d');v.clearRect(0,0,220,340);v.drawImage(mbg,0,0)}
montarMapa();
let nh=0;
const BT=[...document.querySelectorAll('#toque [data-k]')];
function hud(dt){for(const b of BT)b.classList.toggle('on',!!ctl[b.dataset.k]);tav-=dt;if(tav<=0&&modo!='conta')$('grande').textContent='';if(nh++%3)return;const k=Math.round(Math.abs(st.vf)*3.6);$('vel').textContent=k;$('posi').firstElementChild.textContent=posicao()+'º';$('marcha').textContent=st.marcha==0?'R':modo=='conta'?'N':st.marcha;RP.style.transform=`scaleX(${st.rpm/7800})`;$('rpmn').textContent=Math.round(st.rpm/50)*50+' rpm';
  $('tempo').textContent=fmt(Math.ceil(tempo));$('tempo').classList.toggle('fim',tempo<20);PR.style.width=lim(st.s/CHEGADA*100,0,100)+'%';VI.style.width=C.vida+'%';VI.style.background=C.vida<35?'#e0261c':C.vida<65?'#ffcf4a':'#f3f1ec';$('vidan').textContent=Math.ceil(C.vida)+'%';
  mx.clearRect(0,0,220,340);mx.drawImage(mbg,0,0);mx.lineWidth=2;mx.strokeStyle='#101318';for(const r of rivais){const p=mapF(r.st.x,r.st.z);mx.fillStyle=r.cor.a;mx.beginPath();mx.arc(p[0],p[1],7,0,7);mx.fill();mx.stroke()}
  const p=mapF(st.x,st.z);mx.fillStyle='#2f74ff';mx.strokeStyle='#fff';mx.lineWidth=3;mx.beginPath();mx.arc(p[0],p[1],9,0,7);mx.fill();mx.stroke();
  if(modoCam){const q=C.pc;q.fillStyle='#0a0d10';q.fillRect(0,0,256,72);q.fillStyle='#ffcf4a';q.font='800 50px Arial';q.fillText(st.marcha||'R',14,54);q.fillStyle='#fff';q.fillText(k,96,54);q.fillStyle='#e0261c';q.fillRect(0,64,256*st.rpm/7800,8);C.pt.needsUpdate=true}}

/* ---------- simulação ---------- */
const FIX=1/120,SUAVES=['x','y','z','h','pit','rol','sy','sp','sr','dir','ant'],antS={},real={};let sobra=0;
// a tela raramente cai em cima de um passo da física: desenha a posição exata entre os dois últimos
function entrePassos(){const a=sobra/FIX;for(const k of SUAVES){real[k]=st[k];if((modo=='corrida'||modo=='final')&&antS[k]!==undefined&&Math.abs(st.x-antS.x)+Math.abs(st.z-antS.z)<3)st[k]=mix(antS[k],st[k],a)}}
const voltarReal=()=>{for(const k of SUAVES)st[k]=real[k]};
function desenharRivais(dt){const a=lim(sobra/FIX,0,1),mov=modo=='corrida'||modo=='final';for(const r of rivais){const q=r.st,d=Math.hypot(q.x-st.x,q.z-st.z);let v=modo!='menu'&&d<(LEVE?150:240)&&((q.x-cam.position.x)*Math.sin(st.h)-(q.z-cam.position.z)*Math.cos(st.h)>-3||modo!='corrida');if(v&&modo=='corrida'){const ex=q.x-cam.position.x,ez=q.z-cam.position.z,af=ex*Math.sin(st.h)-ez*Math.cos(st.h),la=ex*Math.cos(st.h)+ez*Math.sin(st.h);if(af<2.7&&Math.abs(la)<1.9)v=false} // não tapa a câmera
    r.pele.visible=r.sombra.visible=v;if(!v)continue;
    for(const k of SUAVES){r.real[k]=q[k];if(mov&&r.antS[k]!==undefined)q[k]=mix(r.antS[k],q[k],a)}
    r.desenhar(dt);for(const k of SUAVES)q[k]=r.real[k];
    r.pele.castShadow=d<14&&Q>2;r.freio.value=q.af<-3?4:1.1}}
const VAZIO={ac:0,fr:0,esq:0,dir:0,mao:0};
function pensar(r,dt){const q=r.st;r.fase+=dt;
  // ritmo: cada um tem seu nível; quem abre demais alivia e quem ficou para trás aperta
  r.ia.fator=lim(r.nivel+lim((st.s-q.s)/420,-.13,.12)+.015*Math.sin(r.fase*.6),.62,1.06);
  // faixa: volta à preferida e desvia de quem está logo à frente
  let al=Math.sin(r.fase*.23+r.nivel*40)*1.7;for(const o of[C,...rivais]){if(o===r)continue;const ds=o.st.s-q.s,dd=o.st.d-q.d;if(ds>-1&&ds<13&&Math.abs(dd)<1.7&&o.st.vf<q.vf+3)al=o.st.d+(o.st.d>0?-2.1:2.1)}
  r.ia.desv+=lim(lim(al,-3,3)-r.ia.desv,-dt*2.4,dt*2.4);
  const c=r.piloto(M);if(q.s>CHEGADA+30+r.nivel*30){c.ac=0;c.fr=q.vf>1?1:0}
  r.preso=q.vf<1.5&&q.s<CHEGADA?r.preso+dt:0;if(r.preso>2.6){let d=0;for(const e of eventos)if(e.livre&&Math.abs(q.s-e.s)<20)d=e.livre;r.zerar(q.s+3,d);r.antS={};r.preso=0}
  if(r.vida<35)r.vida=35;return c}
function encostar(){ // choque entre quadriciclos
  const T=[C,...rivais];for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const a=T[i].st,b=T[j].st;let dx=b.x-a.x,dz=b.z-a.z;const q=dx*dx+dz*dz,R=1.42;if(q>=R*R||Math.abs(a.y-b.y)>1.1)continue;const L=Math.sqrt(q)||.01;dx/=L;dz/=L;const p=(R-L)/2;a.x-=dx*p;a.z-=dz*p;b.x+=dx*p;b.z+=dz*p;
    const v=(b.vx-a.vx)*dx+(b.vz-a.vz)*dz;if(v<0){const k=-v*.62;a.vx-=dx*k;a.vz-=dz*k;b.vx+=dx*k;b.vz+=dz*k;if(i==0&&-v>1.4&&modo=='corrida'){S.batida(Math.min(7,-v));shake=Math.max(shake,Math.min(.5,-v*.06));if(-v>6){C.vida=Math.max(1,C.vida-(-v-5)*.6)}}}}}
const posicao=()=>1+rivais.filter(r=>r.chegou||r.st.s>st.s).length;
function simular(dt,c){const cr=rivais.map(r=>pensar(r,dt));sobra+=dt;let n=0;while(sobra>=FIX&&n++<14){sobra-=FIX;for(const k of SUAVES)antS[k]=st[k];C.passo(FIX,c,M,evento);for(let i=0;i<rivais.length;i++){const r=rivais[i];for(const k of SUAVES)r.antS[k]=r.st[k];r.passo(FIX,cr[i],M,r.ev)}encostar()}if(n>=14)sobra=0;for(const r of rivais)if(!r.chegou&&r.st.s>=CHEGADA)r.chegou=1}
const PARADO={ac:0,fr:0,esq:0,dir:0,mao:0};
function avancar(dt,c=ctl){ // dt já em tempo de jogo
  M.tempo.value+=dt;
  if(modo=='conta'){cont-=dt;const n=Math.ceil(cont-.6);if(n!=ult){ult=n;if(n>0){aviso(n,9);S.bip(440)}}if(cont<=.6){modo='corrida';aviso('Vai!');S.bip(880);}st.gaz=c.ac;st.rpm+=((c.ac?5200:1200)-st.rpm)*Math.min(1,dt*6);C.passo(1e-4,PARADO,M,()=>{});for(const r of rivais){r.passo(1e-4,PARADO,M,()=>{});r.st.rpm=1500+1800*Math.abs(Math.sin(M.tempo.value*3+r.fase))}}
  else if(modo=='corrida'){simular(dt,c);if(st.ar){if(voo.s===null)voo.s=st.s}else voo.s=null;tempo-=dt;vmax=Math.max(vmax,Math.abs(st.vf)*3.6);copiloto(dt);
    for(const d of M.desl){if(!d.ativo&&d.s-st.s<78&&d.s>st.s){d.ativo=true;S.terra();shake=Math.max(shake,.5)}if(d.ativo&&d.t<4){d.t+=dt;M.moverDesl(d);if(d.t<2.4)for(let i=0;i<3;i++){const q=ponto(d.s+rr(11),d.lado*mix(20,5,Math.random()*sm(0,2,d.t)));jogar(q[0],chao(q[0],q[1]).y+.3,q[1],rr(2)-Math.cos(q[2])*d.lado*4,Math.random()*3,rr(2),1.3,.5+Math.random()*.7,POEIRA,.35,3,1.2)}}}
    {let p=null,bd=1e9;for(const r of rivais){const d=Math.hypot(r.st.x-st.x,r.st.z-st.z);if(d<bd){bd=d;p=r}}S.rival(bd,p.st.rpm,lim(((p.st.x-st.x)*Math.cos(st.h)+(p.st.z-st.z)*Math.sin(st.h))/9,-1,1))}
    if(st.s>=CHEGADA)terminar(true);else if(tempo<=0){tempo=0;terminar(false,'Tempo esgotado')}else if(C.vida<=0)terminar(false,'Quadriciclo quebrado')}
  else if(modo=='final'){tfim+=dt/.3;const p=C.piloto(M);if(!resultado.ok||st.s>CHEGADA+90)Object.assign(p,{ac:0,fr:st.vf>1?1:0});else p.ac*=st.vf<20;simular(dt,p);if(tfim>5.2)mostrarFim()}
  if(modo!='menu'&&modo!='fim'){rodasJogam(dt);for(const r of rivais)if(Math.abs(r.st.s-st.s)<40)rodasJogam(dt,r,.45);marcar();respingar(dt);if(C.vida<45&&Math.random()<dt*(60-C.vida)*.6){jogar(st.x+.2,st.y+.7,st.z,st.vx*.5+rr(.4),1.6,st.vz*.5+rr(.4),1.6,.4,FUM,.4,-.6,3)}}
  for(const c of[C,...rivais])for(const s of c.soltas)if(s.vel){s.vel.y-=9.8*dt;s.o.position.addScaledVector(s.vel,dt);s.o.rotation.x+=s.vel.length()*dt*.7;const y=chao(s.o.position.x,s.o.position.z).y+.1;if(s.o.position.y<y){s.o.position.y=y;s.vel.multiplyScalar(.45);s.vel.y=Math.abs(s.vel.y);if(s.vel.length()<.6)s.vel=null}}
  particulas(dt);clima(dt)}
const vr=new THREE.Vector3();
function desenhar(dt){entrePassos();
  C.desenhar(dt);desenharRivais(dt);const fre=modo=='final'||ctl.fr||ctl.mao;C.mFreio.emissiveIntensity=fre?4.5:1;C.luzT.intensity=fre?.8:.25;const pa=Math.sin(M.tempo.value*(4+cl[0]*5));C.palh.forEach(p=>p.rotation.z=.75*pa+.55);
  if(modo=='menu'){const a=M.tempo.value*.12+.6;cam.position.set(st.x+Math.sin(a)*3.9,st.y+1.45,st.z-Math.cos(a)*3.9);cam.up.set(0,1,0);cam.lookAt(st.x-(LW>640?1.4*Math.cos(a):0),st.y+.8,st.z-(LW>640?1.4*Math.sin(a):0))}else camera(dt);
  M.ceu.position.copy(cam.position);M.serras.forEach(s=>s.position.set(cam.position.x,cam.position.y*.4,cam.position.z));M.visivel(st.s,cam.position);
  vr.set(...TEMA.cor(cl[4]));caida.addScaledVector(vr,dt);for(const k of'xyz')caida[k]%=k=='y'?18*34:34*18;cu.off.value.copy(caida);cu.ce.value.copy(cam.position);const p2=modo=='corrida';cu.vr.value.set(vr.x-(p2?st.vx:0),vr.y,vr.z-(p2?st.vz:0));
  cu.fd.value.set(Math.sin(st.h),-.03,-Math.cos(st.h));cu.fp.value.set(st.x,st.y+.8,st.z).addScaledVector(cu.fd.value,1.9);
  pm.material.uniforms.H.value=cu.H.value=alvo.height*.9;pu.uD.value=sm(1,.5,cl[2])*.6*TEMA.des+(C.vida<20&&modo=='corrida'?.4:0);
  praticas();{const px=48/1536,b=tv.set(st.x+Math.sin(st.h)*9,st.y,st.z-Math.cos(st.h)*9),u=b.dot(SX),w=b.dot(SY);b.addScaledVector(SX,Math.round(u/px)*px-u).addScaledVector(SY,Math.round(w/px)*px-w);sol.target.position.copy(b)}sol.position.copy(sol.target.position).add(tv.set(-60,46,-90));cam.updateMatrixWorld();
  CACHE.solV.value.set(-.5,.38,-.8).normalize().transformDirection(cam.matrixWorldInverse.copy(cam.matrixWorld).invert());CACHE.solC.value.setRGB(1,.86,.62).multiplyScalar(.75*cl[2]);
  const cine=modo=='menu'||modo=='final'||modo=='fim',dn=modoCam==1&&!cine;pu.uFoco.value=dn?14:cam.position.distanceTo(C.g.position)*(cine?.86:1);pu.uAb.value=Q<2||!cine?0:.16;pu.uCM.value=cine?.6:dn?.2:.13;
  refletir();R.shadowMap.needsUpdate=true;R.setRenderTarget(alvo);R.render(cena,cam);
  if(Q>1){au.uA.value=cam.aspect;au.uH.value=Math.tan(cam.fov*Math.PI/360);R.setRenderTarget(alvoAO);R.render(cenaAO,pcam)}
  R.setRenderTarget(null);R.render(pos,pcam);voltarReal()}
let semSensor=0;
function guiar(){if(!INC.on||modo!='corrida'&&modo!='conta')return;
  if(performance.now()-INC.visto>1500){INC.val=0;ctl.esq=ctl.dir=0;if(modo=='corrida'&&++semSensor>90){semSensor=0;INC.on=false;mostrarDir();$('notatxt').textContent='Sem sensor: use os botões';$('seta').setAttribute('d',SETAS[0]);$('nota').classList.add('on');tnota=3}return} // sem sinal: volta aos botões só nesta sessão
  semSensor=0;ctl.esq=Math.max(0,-INC.val);ctl.dir=Math.max(0,INC.val);$('nivel').firstElementChild.style.transform=`translateX(${INC.val*56}px)`}
let antes=0,mf=0,nf=0;
let dtS=1/60;
function quadro(t){requestAnimationFrame(quadro);let dt=Math.min(.1,Math.max(0,(t-antes)/1000));antes=t;if(pausado||window.__teste)return;
  if(dt>0&&!document.hidden){mf+=dt;if(++nf>=45){const m=mf/nf;if(m>.024&&modoQ=='auto'){if(Q>1){Q--;aplicarQ();ajustar()}else if(escala>(m>.045?.7:.9)){escala-=.1;ajustar()}}mf=nf=0}}
  if(Math.abs(dt-dtS)<.012){dtS+=(dt-dtS)*.12;dt=dtS}else dtS=dt; // tempo entre quadros suavizado
  guiar();const g=modo=='final'?dt*.3:dt;avancar(g);desenhar(g);if(modo=='corrida'||modo=='conta'||modo=='final'){hud(dt);S.quadro(st,cl[0],modoCam==1&&modo!='final')}
  GR.quadro()}

/* ---------- controles ---------- */
const TE={KeyW:'ac',ArrowUp:'ac',KeyS:'fr',ArrowDown:'fr',KeyA:'esq',ArrowLeft:'esq',KeyD:'dir',ArrowRight:'dir',Space:'mao'};
const teclaDe=e=>TE[e.code]||{a:'esq',d:'dir',w:'ac',s:'fr'}[(e.key||'').toLowerCase()];
// devolve o teclado ao jogo sempre que a pessoa toca nele
addEventListener('pointerdown',()=>{try{window.focus()}catch(e){}},true);
const acoes={graf:()=>{const t=trocarQ();$('notatxt').textContent=t;$('seta').setAttribute('d',SETAS[0]);$('nota').classList.add('on');tnota=1.8},cam:()=>{modoCam=1-modoCam;camZerar()},rep:()=>{if(modo=='corrida')repor()},pausa:()=>pausar(!pausado)};
addEventListener('keydown',e=>{const k=teclaDe(e),jog=modo=='corrida'||modo=='conta';if(k&&jog&&!pausado){ctl[k]=1;e.preventDefault()}if(e.repeat||!jog)return;if(e.code=='Escape'||e.code=='KeyP')acoes.pausa();if(pausado)return;if(e.code=='KeyC')acoes.cam();if(e.code=='KeyG')$('grav').click();if(e.code=='KeyR'&&!e.ctrlKey&&!e.metaKey)acoes.rep();if(e.code=='KeyM')S.alternar()});
addEventListener('keyup',e=>{const k=teclaDe(e);if(k)ctl[k]=0});
addEventListener('blur',()=>{for(const k in ctl)ctl[k]=0});document.addEventListener('visibilitychange',()=>{if(document.hidden&&!pausado)pausar(true)});
document.querySelectorAll('#toque button:not(#grav)').forEach(b=>{const k=b.dataset.k;b.addEventListener('contextmenu',e=>e.preventDefault());if(!k){b.onclick=()=>acoes[b.dataset.a]();return}
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);ctl[k]=1});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>{ctl[k]=0})});
document.querySelectorAll('[data-tema]').forEach(b=>b.onclick=()=>escolher(b.dataset.tema,MAPA));document.querySelectorAll('[data-mapa]').forEach(b=>b.onclick=()=>escolher(TEMA.id,b.dataset.mapa));$('trocar').onclick=()=>{$('fim').hidden=true;$('menu').hidden=false;modo='menu';document.body.classList.remove('toq');C.zerar(34,LARG)};
rotulo();// número digitado: 1000 a 9999; a mesma pista sai igual para todo mundo
const digitada=()=>{const n=+$('npi').value;return n>=1000&&n<=9999?n:0};
$('npi').oninput=()=>{$('npi').value=$('npi').value.replace(/\D/g,'')};$('npi').onblur=()=>{if(!digitada())$('npi').value=PISTA};
$('npi').onkeydown=e=>{if(e.key=='Enter'){const n=digitada();if(n&&n!=PISTA)novaPista(null,n);$('npi').blur()}};
vestir();aplicarQ();
$('largrav').onclick=()=>{if($('largar').disabled)return;$('largar').click();const t=setInterval(()=>{if(modo=='conta'||modo=='corrida'){clearInterval(t);GR.iniciar()}},60)};
$('largar').onclick=()=>{const n=digitada();n&&n!=PISTA?novaPista(largar,n):largar()};$('repete').onclick=$('reini').onclick=largar;$('denovo').onclick=()=>novaPista(largar);$('sorteia').onclick=()=>novaPista();$('voltar').onclick=()=>pausar(false);
function iniciar(d){if(d&&d.pista&&d.pista!=PISTA){novaPista(()=>iniciar(d),d.pista);return}if(d&&d.s&&d.modo=='corrida'){largar();C.zerar(Math.max(34,d.s));tempo=d.tempo;C.vida=d.vida;C.batidas=d.b;vmax=d.vmax;modo='corrida';while(notas[inota]&&notas[inota].s<d.s)inota++;camZerar();pausar(true)}
  $('largar').disabled=false;$('largar').textContent='Largar';requestAnimationFrame(t=>{antes=t;quadro(t)})}
window.JOGO={guiar,sair:()=>{modo='menu'},voo,escolher,GR,rivais,posicao,q:v=>{Q=v;aplicarQ()},C,get M(){return M},novaPista,gerarPista,tempoPrevisto,st,R,cl,avancar,desenhar,largar,hud,ctl,relampago,estado:()=>({modo,tempo,s:st.s,d:st.d,vida:C.vida,b:C.batidas,vmax,v:st.vf*3.6}),cam:v=>modoCam=v};
iniciar();
},30);
