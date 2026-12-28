// Modelo do carro (frente = -z) e física
// junta malhas do mesmo material em uma só: menos chamadas de desenho
function fundir(pai){const gr=new Map();for(const o of pai.children.slice())if(o.isMesh&&!o.isInstancedMesh&&!o.userData.solta&&!o.children.length){if(!gr.has(o.material))gr.set(o.material,[]);gr.get(o.material).push(o)}
  for(const[m,l]of gr){if(l.length<2)continue;const P=[],Nn=[],U=[];let som=false;for(const o of l){o.updateMatrix();const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone());g.applyMatrix4(o.matrix);const q=g.attributes;for(const x of q.position.array)P.push(x);for(const x of q.normal.array)Nn.push(x);if(q.uv)for(const x of q.uv.array)U.push(x);else for(let i=0;i<q.position.count*2;i++)U.push(0);som=som||o.castShadow;pai.remove(o)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));const o=new THREE.Mesh(g,m);o.castShadow=som;o.receiveShadow=l[0].receiveShadow;pai.add(o)}}
// cores: principal, escura e detalhe; num é o número do piloto
/* Junta o quadriciclo e o piloto inteiros em UMA malha articulada: cada grupo que se
   mexe vira um osso. Um rival passa de ~100 chamadas de desenho para 1. */
function empacotar(C,cena,pintura){
  const ossos=[C.corpo,C.casca,C.eixo,C.volante,C.piloto3d.tronco,C.piloto3d.cab],p3=C.piloto3d;for(const l of p3.lados)ossos.push(l.br,l.an,l.mao,l.cx,l.pe,l.bota);for(const w of C.rodas)ossos.push(w.g,w.r);for(const b of C.bracos)ossos.push(b.o);for(const a of C.soltas)ossos.push(a.o);
  const ind=new Map(ossos.map((o,i)=>[o,i])),A=1024,at=tela(A,A),q=at.getContext('2d'),lug=new Map(),vagas=[[0,0,512,850],[512,0,512,512],[512,512,512,256],[512,768,128,128],[640,768,128,128],[768,768,256,256],[512,896,256,64]];
  q.fillStyle='#fff';q.fillRect(0,0,A,A);
  const vaga=img=>{if(!lug.has(img)){const r=img.height/img.width,e=r>1.4?0:img.width>=512&&r==1&&!img._f?1:r==.5?2:r==.25?6:img._f?5:lug.size&&[...lug.values()].includes(vagas[3])?4:3;const v=vagas[e];lug.set(img,v);q.drawImage(img,...v)}return lug.get(img)};
  const P=[],Nn=[],U=[],K=[],E=[],I=[];
  const junta=(m,osso,rel)=>{const g=(m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone());g.applyMatrix4(rel);const a=g.attributes,mt=m.material,img=mt.map&&mt.map.image&&mt.map.image.width?mt.map.image:null,folha=mt.map&&CACHE.folha&&mt.map===CACHE.folha.map;if(folha)img._f=1;
    const v=img?vaga(img):null;let mu=1;if(folha)for(let i=0;i<a.uv.count;i++)mu=Math.max(mu,a.uv.getX(i));
    const lente=mt.emissiveIntensity&&mt.emissive&&mt.emissive.r>.5&&mt.emissive.r+mt.emissive.g+mt.emissive.b>.9,tras=lente&&mt.emissive.g<.3,c=lente?(tras?[2,.02,.02]:[2.6,2.4,2.1]):[mt.color.r,mt.color.g,mt.color.b],ru=folha?.5:mt.roughness===undefined?.8:mt.roughness,me=folha?.35:mt.metalness||0,al=mt.userData.alt||0;
    for(let i=0;i<a.position.count;i++){P.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));Nn.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));let x=540/A,y=1-990/A;if(v&&a.uv){x=(v[0]+1+lim(a.uv.getX(i)/mu,0,1)*(v[2]-2))/A;y=1-(v[1]+1+(1-lim(a.uv.getY(i),0,1))*(v[3]-2))/A}U.push(x,y);K.push(...c);E.push(al,ru,me);I.push(osso,0,0,0)}};
  const inv=new THREE.Matrix4(),rel=new THREE.Matrix4();C.g.updateMatrixWorld(true);
  const anda=(o,base)=>{if(ind.has(o))base=o;if(o.isMesh&&o!==C.painel&&!(o.material.isShaderMaterial)){inv.copy(base.matrixWorld).invert();rel.multiplyMatrices(inv,o.matrixWorld);if(o===base)rel.identity();junta(o,ind.get(base),rel)}for(const f of o.children.slice())anda(f,base)};
  anda(C.g,C.corpo);
  const g=new THREE.BufferGeometry(),F=(n,a,z)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,z));F('position',P,3);F('normal',Nn,3);F('uv',U,2);F('color',K,3);F('ext',E,3);g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(I,4));const W=new Float32Array(I.length);for(let i=0;i<W.length;i+=4)W[i]=1;g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4));
  const t=new THREE.CanvasTexture(at);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;const mat=pintura({map:t,vertexColors:true,skinning:true,roughness:1,metalness:1,envMapIntensity:1.1,side:THREE.DoubleSide},false,0,.4),ant=mat.onBeforeCompile;C.freio={value:1};
  mat.customProgramCacheKey=()=>'rival';mat.onBeforeCompile=s=>{ant(s);s.uniforms.uB=C.freio;s.vertexShader='attribute vec3 ext;varying vec3 vE;\n'+s.vertexShader.replace('*0.+position;','*0.+position+vec3(0.,ext.x,0.);vE=ext;');
    s.fragmentShader='varying vec3 vE;uniform float uB;\n'+s.fragmentShader.replace('\nroughnessFactor=mix','\nroughnessFactor*=vE.y;roughnessFactor=mix').replace('\nmetalnessFactor*=','\nmetalnessFactor*=vE.z*').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(vColor.r>1.5){totalEmissiveRadiance+=vColor.g>1.?vColor*1.3:vec3(1.,.03,.02)*uB;}').replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','outgoingLight/=1.+.75*max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)); // não estoura sob os faróis\ngl_FragColor = vec4( outgoingLight*1.25, diffuseColor.a );')};
  const sk=new THREE.SkinnedMesh(g,mat);sk.frustumCulled=false;sk.bind(new THREE.Skeleton(ossos,ossos.map(()=>new THREE.Matrix4())),new THREE.Matrix4());cena.add(sk);C.pele=sk;
  // os grupos originais viram só esqueleto, sem malha
  const vazio=new THREE.BufferGeometry();const limpa=o=>{for(const f of o.children.slice()){limpa(f);if(f.isMesh&&!ind.has(f))o.remove(f)}if(o.isMesh&&o!==C.casca)o.geometry=vazio};limpa(C.g);C.g.visible=false}
function criarCarro(cena,leve,cor={a:'#1450c8',b:'#0a2a74',c:'#ffc21a',num:'7'},rival=false){
  const EQ=rival?.5:1,seg=n=>rival?Math.max(3,Math.round(n*.5)):n; // rivais usam malhas mais leves
  const C={g:new THREE.Group(),corpo:new THREE.Group(),lama:{value:0},uDen:{value:0},rodas:[],soltas:[]};
  cena.add(C.g);C.g.add(C.corpo);
  const pintura=(cfg,liv,alt=0,gota=1)=>{const m=new THREE.MeshStandardMaterial(cfg);m.userData.alt=alt;m.customProgramCacheKey=()=>'pint'+!!liv+alt+'g'+gota;m.onBeforeCompile=s=>{s.uniforms.uL=C.lama;s.uniforms.uSujo=SUJO;s.uniforms.uDen=C.uDen;
    s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=(modelMatrix*vec4(position,0.)).xyz*0.+position;');
    s.fragmentShader=`varying vec3 vO;uniform float uL,uDen;uniform vec3 uSujo;float mL;
    float hh(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.7)))*43758.5);}
    float nn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n`+
    s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    ${liv?`if(uDen>.5&&vO.z>-.79&&vO.z<2.1&&vO.y>.72)discard;{vec3 r=vec3(.8,.4,.004),b=vec3(.012),w=vec3(.8);vec3 c=r;if(abs(vO.x)>.74){if(vO.y<.56)c=b;else if(vO.y<.585)c=w;}else if(vO.y>1.02&&vO.z<-.6&&abs(vO.x)<.46)c=vec3(.02);if(vO.y<.5)c=b;diffuseColor.rgb=c;}`:''}
    mL=nn(vO*5.)*.55+nn(vO*17.)*.45;mL=smoothstep(.95-uL*1.05,1.12-uL*.95,mL+(1.2-vO.y-${alt.toFixed(2)})*.3+smoothstep(.4,2.,vO.z)*.12);
    diffuseColor.rgb=mix(diffuseColor.rgb,uSujo*(.75+.4*nn(vO*30.)),mL*.93);`)
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    { // relevo da lataria: vincos das portas e do capô, gotas de chuva e crosta de lama
      float pz=smoothstep(16.,3.,vViewPosition.z);if(pz>.01){float H=0.;
      ${liv?`float L=1.;if(abs(vO.x)>.74){L=min(L,abs(vO.z+.62));L=min(L,abs(vO.z-.44));L=min(L,abs(vO.z-1.28)+step(vO.y,.9));if(vO.z>-.62&&vO.z<.9)L=min(L,abs(vO.y-.52));}else{L=min(L,abs(vO.z+.84));L=min(L,abs(abs(vO.x)-.62)+step(-.84,vO.z));L=min(L,abs(abs(vO.x)-.7)+step(vO.z,2.));}H-=.007*smoothstep(.012,.003,L);`:''}
      vec3 g=vO*34.,ci=floor(g),fr=fract(g)-.5;float rg=hh(ci);vec3 dg=fr-(vec3(hh(ci+3.1),hh(ci+5.7),hh(ci+9.2))-.5)*.4;float rd=.12+.2*rg;H+=${(.0035*gota).toFixed(5)}*(1.-mL)*step(.45,rg)*sqrt(max(0.,1.-dot(dg,dg)/(rd*rd)));
      H+=mL*(.012*nn(vO*26.)+.006*nn(vO*70.));H*=pz;
      vec3 P=-vViewPosition,sx=dFdx(P),sy=dFdy(P),ta=cross(sy,normal),tb=cross(normal,sx);float de=dot(sx,ta);vec3 gr=sign(de)*(dFdx(H)*ta+dFdy(H)*tb);normal=normalize(abs(de)*normal-gr);}}`)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.8,mL);')
    .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=1.-mL;')};return m};
  const mP=pintura({color:0xffffff,roughness:.38,metalness:.1,envMapIntensity:1.1},true),mV=pintura({color:0xcc6601,roughness:.62,metalness:.1,envMapIntensity:1.1}),
    mK=pintura({color:0x0d0e10,roughness:.45,metalness:.2}),mW=pintura({color:0xe6e6e2,roughness:.35}),
    mG=new THREE.MeshStandardMaterial({color:0x05080b,roughness:.06,metalness:.5,envMapIntensity:1.8}),mB=pintura({color:0x101010,roughness:.85,normalMap:(()=>{const t=texRelevo((u,v)=>{const a=(u*12+Math.abs(v-.5)*1.6)%1,b=Math.abs(v-.5);return a<.28||b<.05||Math.abs(b-.27)<.035?0:.75+.2*ruidoRep(u*60,v*20,60)},()=>[255,255,255],3).normalMap;t.repeat.set(2,1);return t})(),normalScale:new THREE.Vector2(1.6,1.6)}),
    mF=C.mFarol=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff1d6,emissiveIntensity:5}),mT=C.mFreio=new THREE.MeshStandardMaterial({color:0x660000,emissive:0xff1408,emissiveIntensity:1});
  const st=C.st={};
  const pc=(G,m,x=0,y=0,z=0,p=C.corpo)=>{const o=new THREE.Mesh(G,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o},cx=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
  // trim sheet: uma única folha com faixas de acabamento, usada por todas as peças pequenas
  const FX={grade:0,plast:1,metal:2,borr:3,placa:4,luz:5};
  const folha=guarda('folha',()=>{const c=tela(512,512),q=c.getContext('2d'),c2=tela(512,512),k=c2.getContext('2d'),R=(g,f,y,h,x=0,w=512)=>{g.fillStyle=f;g.fillRect(x,y,w,h)};
    // cor em c; em c2, verde = rugosidade e azul = metal
    R(q,'#07080a',0,80);R(k,'rgb(0,150,40)',0,80);for(let x=0;x<512;x+=32)for(let y=4;y<80;y+=20){R(q,'#2b2e33',y,11,x+((y/20|0)%2)*16,24);R(k,'rgb(0,80,150)',y,11,x+((y/20|0)%2)*16,24)}
    R(q,'#131518',80,80);R(k,'rgb(0,175,0)',80,80);for(let n=0;n<2600;n++)R(q,Math.random()<.5?'#1b1e22':'#0d0e10',80+Math.random()*79,1.5,Math.random()*512,1.5);
    R(q,'#a9adb2',160,80);R(k,'rgb(0,120,215)',160,80);for(let y=160;y<240;y++)R(q,`rgba(${Math.random()<.5?'255,255,255':'40,45,50'},.12)`,y,1);
    R(q,'#0e0f10',240,80);R(k,'rgb(0,215,0)',240,80);for(let x=0;x<512;x+=32)R(q,'#24272a',246,68,x+6,18);
    R(q,'#ecebe6',320,80);R(k,'rgb(0,110,0)',320,80);q.fillStyle='#141414';q.textAlign='center';q.textBaseline='middle';q.font='italic 800 62px Arial';q.fillText('RALLY 7',256,362);
    R(q,'#33070a',400,112);R(k,'rgb(0,40,60)',400,112);for(let x=0;x<512;x+=16)R(q,'#5c0d10',400,112,x,7);
    const t=new THREE.CanvasTexture(c),u=new THREE.CanvasTexture(c2);t.encoding=THREE.sRGBEncoding;for(const v of[t,u]){v.wrapS=THREE.RepeatWrapping;v.anisotropy=4}return{map:t,roughnessMap:u,metalnessMap:u}});
  const mS=pintura({color:0xffffff,...folha,roughness:1,metalness:1,envMapIntensity:1.3});
  const fita=(G,f,rep=1)=>{const a=G.attributes.uv,h=80/512;for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)*rep,1-(FX[f]+.94-a.getY(i)*.88)*h);return G},ps=(G,f,rep,x,y,z,p)=>pc(fita(G,f,rep),mS,x,y,z,p);
  const RR=C.raioR=.33,V3=(x,y,z)=>new THREE.Vector3(x,y,z);
  // ---------- formas ----------
  const malha=(P,U,I)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g};
  const sup=(f,nu,nv)=>{nu=seg(nu);nv=seg(nv);const P=[],U=[],I=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){P.push(...f(i/nu,j/nv));U.push(i/nu,j/nv);if(i<nu&&j<nv){const a=i*(nv+1)+j,b=a+nv+1;I.push(a,a+1,b,b,a+1,b+1)}}return malha(P,U,I)};
  // corpo orgânico: anéis elípticos [x,y,z,rx,rz] ligados por uma curva suave
  const anel=(A,n=20,sub=4)=>{if(rival){n=Math.max(9,Math.round(n*.5));sub=2}const L=[];for(let i=0;i<A.length-1;i++)for(let k=0;k<sub;k++){const t=k/sub,p=[A[Math.max(0,i-1)],A[i],A[i+1],A[Math.min(A.length-1,i+2)]];L.push(p[1].map((_,q)=>{const a=p[0][q],b=p[1][q],c=p[2][q],d=p[3][q];return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)}))}L.push(A[A.length-1]);
    const P=[],U=[],I=[],sobe=A[A.length-1][1]>A[0][1];L.forEach((r,i)=>{for(let j=0;j<=n;j++){const a=(j/n-.5)*Math.PI*2;P.push(r[0]+Math.sin(a)*Math.max(.001,r[3]),r[1],r[2]+Math.cos(a)*Math.max(.001,r[4]));U.push(j/n,i/(L.length-1));if(i<L.length-1&&j<n){const a=i*(n+1)+j,b=a+n+1;sobe?I.push(a,a+1,b,b,a+1,b+1):I.push(a,b,a+1,b,b+1,a+1)}}});return malha(P,U,I)};
  const tubo=(pts,r,n=24,s=10)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V3(...p)),false,'catmullrom',.35),seg(n),r,rival?5:s);
  const esp=(pts)=>pts.map(p=>[-p[0],p[1],p[2]]);
  // ---------- pintura vista de cima (original) ----------
  const libre=(()=>{const c=tela(1024*EQ,1700*EQ),q=c.getContext('2d');q.scale(EQ,EQ);const X=x=>(x+.72)/1.44*1024,Z=z=>(z+1.15)/2.4*1700,pl=(cor,...p)=>{q.fillStyle=cor;q.beginPath();for(let i=0;i<p.length;i+=2)q.lineTo(X(p[i]),Z(p[i+1]));q.fill()};
    q.fillStyle=cor.a;q.fillRect(0,0,1024,1700);
    for(const l of[-1,1]){pl('#f2f3f1',l*.1,-1.1,l*.26,-.95,l*.72,-1,l*.72,-.72,l*.3,-.62,l*.13,-.3);pl(cor.c,l*.2,-.6,l*.72,-.7,l*.72,-.66,l*.2,-.54);pl(cor.b,l*.2,-.5,l*.72,-.6,l*.72,-.42,l*.24,-.38);
      pl('#f2f3f1',l*.14,.3,l*.72,.62,l*.72,.92,l*.16,.6);pl(cor.c,l*.15,.66,l*.72,.96,l*.72,1.01,l*.15,.71);pl(cor.b,l*.15,.78,l*.72,1.06,l*.72,1.2,l*.15,1.2)}
    pl('#f2f3f1',-.12,-.92,.12,-.92,.15,-.6,0,-.5,-.15,-.6);q.fillStyle='#101318';q.textAlign='center';q.textBaseline='middle';
    q.save();q.translate(X(0),Z(-.72));q.scale(1,-1);q.scale(-1,1);q.font='italic 800 190px Arial';q.scale(cor.num.length>1?.72:1,1);q.fillText(cor.num,0,8);q.restore();
    for(const l of[-1,1]){q.save();q.translate(X(l*.47),Z(-.82));q.rotate(Math.PI+l*.12);q.font='italic 800 58px Arial';q.fillStyle=cor.a;q.fillText('SERRA',0,0);q.restore();q.save();q.translate(X(l*.46),Z(.76));q.rotate(l*.35);q.font='italic 800 62px Arial';q.fillStyle=cor.a;q.fillText('RALLY',0,0);q.restore()}
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t})();
  const topo=g=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+.72)/1.44,1-(p.getZ(i)+1.15)/2.4);return g};
  const mPl=pintura({map:libre,roughness:.3,metalness:.02,envMapIntensity:1.1,side:THREE.DoubleSide}),mQ=pintura({color:0x101216,roughness:.42,metalness:.55}),mBor=pintura({color:0x0d0d0e,roughness:.9}),
    mAco=pintura({color:0x9da2a8,roughness:.3,metalness:.95}),mMot=pintura({color:0x4a4d52,roughness:.45,metalness:.8}),mMola=pintura({color:new THREE.Color(cor.c).convertSRGBToLinear(),roughness:.35,metalness:.3});
  // couro do banco e tecido com dobras
  const dobra=guarda('dobra',()=>texRelevo((u,v)=>ruidoRep(u*4+ruidoRep(u*3,v*6,6)*.8,v*11,44)*.6+ruidoRep(u*9,v*20,20)*.25+ruidoRep(u*60,v*60,60)*.08,()=>[255,255,255],4.5).normalMap);
  const mBan=pintura({color:0x111214,roughness:.8,normalMap:dobra,normalScale:new THREE.Vector2(.35,.35)});
  // ---------- chassi, motor e escapamento ----------
  const K=C.corpo,ad=(G,m,x,y,z)=>pc(G,m,x,y,z,K);
  for(const l of[-1,1]){ad(tubo([[l*.12,.62,-.8],[l*.15,.36,-.78],[l*.16,.3,-.3],[l*.16,.31,.25],[l*.13,.45,.42],[l*.13,.76,.95]],.021),mQ);ad(tubo([[l*.1,.98,-.36],[l*.13,.82,-.1],[l*.13,.7,.35],[l*.13,.76,.95]],.02),mQ);ad(tubo([[l*.1,.98,-.36],[l*.13,.7,-.62],[l*.15,.36,-.78]],.02),mQ);
    // estribo lateral com rede e pedaleira
    ad(tubo([[l*.16,.32,-.36],[l*.42,.33,-.42],[l*.55,.36,-.26],[l*.56,.37,.26],[l*.44,.38,.4],[l*.16,.38,.38]],.021,30),mQ);for(let k=0;k<7;k++)ad(cx(.34,.006,.018),mBor,l*.36,.345,-.27+k*.09);for(let k=0;k<4;k++)ad(cx(.018,.006,.6),mBor,l*(.24+k*.085),.348,0);ad(cx(.17,.028,.07),mAco,l*.34,.375,.1)}
  ad(new THREE.BoxGeometry(.24,.24,.34),mMot,0,.42,.0);{const g=new THREE.CylinderGeometry(.11,.11,.3,24);g.rotateZ(Math.PI/2);ad(g,mMot,0,.4,.1);const h=new THREE.CylinderGeometry(.085,.085,.33,24);h.rotateZ(Math.PI/2);ad(h,mAco,0,.4,.1)}
  for(let k=0;k<8;k++){const g=cx(.2,.012,.2);g.rotateX(-.25);ad(g,mAco,0,.55+k*.028,-.1-k*.007)}{const g=cx(.15,.09,.17);g.rotateX(-.25);ad(g,mMot,0,.8,-.16)}
  ad(tubo([[.04,.74,-.24],[.1,.66,-.36],[.19,.56,-.24],[.2,.6,.1],[.2,.68,.45]],.026,40),mAco);{const g=anel([[0,0,0,.03,.03],[0,.05,0,.062,.05],[0,.4,0,.066,.054],[0,.46,0,.05,.04],[0,.47,0,.03,.03]],22,3);g.rotateX(Math.PI/2-.22);ad(g,mAco,.21,.7,.46);const o=new THREE.CylinderGeometry(.028,.028,.05,14);o.rotateX(Math.PI/2-.22);ad(o,mBor,.21,.803,.93)}
  // radiador, balança traseira e corrente
  ad(cx(.3,.2,.04),mBor,0,.62,-.6);ad(tubo([[0,.4,.2],[0,.36,.5],[0,.335,.76]],.045),mAco);for(const l of[-1,1])ad(tubo([[l*.1,.4,.24],[l*.11,.36,.5],[l*.09,.335,.76]],.022),mQ);
  // ---------- carenagem ----------
  const hs=[[-1.06,.03,.6,.03],[-.98,.1,.67,.06],[-.82,.165,.78,.1],[-.62,.19,.89,.13],[-.42,.17,.97,.15],[-.2,.15,.985,.17],[.02,.13,.91,.16]];
  const sec=t=>{const f=t*(hs.length-1),i=Math.min(hs.length-2,f|0),u=f-i,s=u*u*(3-2*u);return hs[i].map((v,k)=>mix(v,hs[i+1][k],k?s:u))};
  C.casca=pc(topo(sup((u,v)=>{const[z,w,y,h]=sec(u),a=(v-.5)*Math.PI*1.12;return[Math.sin(a)*w*(1+.12*Math.abs(Math.sin(a))),y-h*(1-Math.cos(a))+.018*Math.exp(-(((v-.5)*14)**2)),z]},40,22)),mPl);
  const cap=(o,vida)=>{o.userData.solta=true;C.soltas.push({o,vida,p:o.position.clone(),q:o.rotation.clone()});return o};
  // para-choque tubular
  const pb=new THREE.Group();pc(tubo([[-.13,-.06,.2],[-.2,-.05,.02],[-.17,.1,-.09],[0,.13,-.11],[.17,.1,-.09],[.2,-.05,.02],[.13,-.06,.2]],.019,40),mQ,0,0,0,pb);pc(tubo([[-.19,.0,-.03],[-.1,-.1,-.05],[.1,-.1,-.05],[.19,.0,-.03]],.017,20),mQ,0,0,0,pb);ps(cx(.2,.14,.012),'metal',1,0,-.02,-.05,pb).rotation.x=-.25;pb.position.set(0,.46,-1.03);K.add(pb);fundir(pb);cap(pb,62);
  // para-lamas: folhas curvas de plástico, com a borda virada
  for(const l of[-1,1]){
    cap(pc(topo(sup((u,v)=>{const a=v*v*(3-2*v),z0=mix(-.86,-1.05,v*.9)+.1*Math.pow(v,3),z1=mix(-.32,-.44,v),z=mix(z0,z1,u),x=mix(.13,.7,v),arc=Math.sin(u*Math.PI*.95);return[l*x,.74+.13*arc*(.6+.4*v)+.12*a+(u<.12?-.05*(1-u/.12):0)-(v>.93?.03:0)-.16*Math.pow(1-v,3)*(1-u),z]},22,18)),mPl),l<0?38:24);
    cap(pc(topo(sup((u,v)=>{const z=mix(mix(.12,.42,v),mix(1.16,1.1,v),u),x=mix(.12,.66,Math.pow(v,.9)),arc=Math.sin(Math.min(1,u*1.15)*Math.PI*.62);return[l*x,.72+.24*arc+.05*v*arc-(v>.94?.035:0)-.05*v*v,z]},24,18)),mPl),l<0?46:16)}
  // banco e lanterna
  ad(sup((u,v)=>{const z=mix(-.06,1.08,u),w=.115+.055*Math.sin(u*Math.PI*.8),y=.9-.05*Math.sin(u*Math.PI)+.1*u*u,a=(v-.5)*Math.PI*1.15;return[Math.sin(a)*w,y-.1*(1-Math.cos(a)),z]},30,18),mBan);
  pc(cx(.24,.045,.03),mT,0,.9,1.15);ps(new THREE.PlaneGeometry(.26,.075),'placa',1,0,.82,1.17);
  C.farois=[];for(const x of[-.085,.085]){const f=pc(new THREE.SphereGeometry(.058,18,12),mF.clone(),x,.665,-1.0);f.scale.set(1.15,.62,.5);f.userData.solta=true;C.farois.push(f)}
  // ---------- rodas com cravos ----------
  const pneu=(w,R0)=>{const g=new THREE.Group(),pr=[];for(let i=0;i<=14;i++){const a=mix(-1.9,1.9,i/14);pr.push(new THREE.Vector2(R0-.075+Math.cos(a)*.07*(1-.15*Math.abs(Math.sin(a))),Math.sin(a)*w*.5))}
    const t=new THREE.LatheGeometry(rival?pr.filter((_,i)=>i%2==0):pr,rival?17:34);t.rotateZ(Math.PI/2);pc(t,mBor,0,0,0,g);
    const n=rival?11:17;for(let k=0;k<n;k++)for(const[c,dx,e,rot]of[[0,-.16,.3,.35],[.5,.16,.3,-.35],[.25,-.4,.22,0],[.75,.4,.22,0]]){const o=pc(cx(w*e,.034,.046),mBor,0,0,0,g),a=(k+c)/n*Math.PI*2;o.rotation.set(a,0,0);o.translateY(R0-.012-Math.abs(dx)*.06);o.translateX(dx*w);o.rotateY(rot)}
    const ar=[[.055,-.5],[.07,-.2],[.13,-.12],[.165,-.3],[.185,-.42],[.2,-.42],[.2,.42],[.185,.42],[.165,.3],[.13,.12],[.055,.1]].map(p=>new THREE.Vector2(p[0],p[1]*w)),A=new THREE.LatheGeometry(ar,rival?14:28);A.rotateZ(Math.PI/2);const mm=mAro;pc(A,mm,0,0,0,g);if(!rival)for(let k=0;k<8;k++)for(const l of[-1,1]){const o=pc(new THREE.CylinderGeometry(.014,.014,.02,8),mBor,0,0,0,g);o.rotation.x=k/8*Math.PI*2;o.translateY(.1);o.translateX(l*w*.15);o.rotateZ(Math.PI/2)}
    const cu=new THREE.CylinderGeometry(.045,.045,w*.9,14);cu.rotateZ(Math.PI/2);pc(cu,mMot,0,0,0,g);return g};
  const mAro=pintura({color:0x8d9298,roughness:.32,metalness:.9,side:THREE.DoubleSide});
  for(const[x,z,w]of[[-.62,-.82,.2],[.62,-.82,.2],[-.55,.78,.3],[.55,.78,.3]]){const g=new THREE.Group(),r=pneu(w,RR);g.position.set(x,RR,z);g.add(r);C.g.add(g);fundir(r);
    if(z<0){const d=new THREE.CylinderGeometry(.085,.085,.008,22);d.rotateZ(Math.PI/2);pc(d,mAco,-Math.sign(x)*w*.62,0,0,g);pc(cx(.05,.13,.06),mMot,-Math.sign(x)*w*.7,0,0,g)}C.rodas.push({g,r,x,z,y:0,gir:0})}
  {const g=new THREE.CylinderGeometry(.026,.026,.9,14);g.rotateZ(Math.PI/2);C.eixo=new THREE.Group();pc(g,mAco,0,0,0,C.eixo);const d=new THREE.CylinderGeometry(.11,.11,.01,26);d.rotateZ(Math.PI/2);pc(d,mAco,.14,0,0,C.eixo);const h=new THREE.CylinderGeometry(.095,.095,.02,22);h.rotateZ(Math.PI/2);pc(h,mMot,-.14,0,0,C.eixo);C.g.add(C.eixo)}
  // ---------- suspensão articulada: braços e amortecedores seguem as rodas ----------
  C.bracos=[];const barraG=new THREE.CylinderGeometry(1,1,1,10);barraG.translate(0,.5,0);
  const mola=()=>{const g=new THREE.Group(),h=[];for(let i=0;i<=90;i++){const a=i/90*Math.PI*2*7;h.push(V3(Math.cos(a)*.036,.2+i/90*.6,Math.sin(a)*.036))}const s=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(h),rival?56:160,.0075,rival?3:6);pc(s,mMola,0,0,0,g);const c=new THREE.CylinderGeometry(.021,.021,.55,14);c.translate(0,.3,0);pc(c,mQ,0,0,0,g);const d=new THREE.CylinderGeometry(.011,.011,1,10);d.translate(0,.5,0);pc(d,mAco,0,0,0,g);const e=new THREE.CylinderGeometry(.03,.03,.17,12);e.translate(.05,.78,0);pc(e,mMola,0,0,0,g);return g};
  const bra=(a,roda,b,r,m)=>{let o;if(m)o=mola();else{o=new THREE.Mesh(barraG,mQ);o.castShadow=true;o.scale.set(r,1,r)}K.add(o);o.userData.solta=true;C.bracos.push({o,a:V3(...a),roda,b:V3(...b)})};
  for(const[i,l]of[[0,-1],[1,1]]){for(const z of[-.98,-.62])bra([l*.15,.34,z],i,[-l*.14,-.06,0],.014);for(const z of[-.92,-.66])bra([l*.14,.52,z],i,[-l*.14,.07,0],.012);bra([l*.17,.8,-.74],i,[-l*.26,-.02,.0],1,true);bra([l*.04,.5,-.7],i,[-l*.14,.0,.07],.009)}
  bra([0,.74,.28],-1,[0,.05,-.12],1,true);
  // ---------- guidão ----------
  const vo=C.volante=new THREE.Group();vo.position.set(0,1.03,-.36);vo.rotation.order='YXZ';K.add(vo);
  const gv=(G,m,x=0,y=0,z=0)=>pc(G,m,x,y,z,vo);
  gv(tubo([[-.45,.13,.12],[-.27,.125,.06],[-.14,.03,.0],[0,.02,0],[.14,.03,.0],[.27,.125,.06],[.45,.13,.12]],.0135,50),mAco);gv(tubo([[-.2,.092,.03],[.2,.092,.03]],.01,4),mAco);gv(cx(.24,.05,.05),mPad(),0,.095,.03);gv(tubo([[0,.02,0],[0,-.3,-.09]],.022,4),mQ);
  function mPad(){const c=tela(512,128),q=c.getContext('2d');q.fillStyle=cor.c;q.fillRect(0,0,512,128);q.fillStyle='#101318';q.font='italic 800 88px Arial';q.textAlign='center';q.textBaseline='middle';q.fillText('SERRA',256,70);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return pintura({map:t,roughness:.6})}
  for(const l of[-1,1]){const g=new THREE.CylinderGeometry(.0205,.0205,.15,14);g.rotateZ(Math.PI/2-l*.0);g.rotateY(-l*.32);gv(g,mBor,l*.385,.13,.1);
    gv(sup((u,v)=>{const a=mix(-.35,1.25,u);return[l*(.29+.2*u+.015*Math.sin(v*3)),.075+.13*v-.035*u,.0-.075*Math.cos(a*1.1)+.1*u*u]},12,8),pMao(),0,0,0);gv(tubo([[l*.27,.12,.03],[l*.33,.115,-.01],[l*.45,.11,.03]],.006,12,6),mAco)}
  function pMao(){return C._pm||(C._pm=pintura({color:0xe9ebea,roughness:.35,side:THREE.DoubleSide}))}
  const pn=C.painel=gv(new THREE.PlaneGeometry(.17,.05),new THREE.MeshBasicMaterial({color:0xffffff}),0,.155,.03);pn.rotation.x=-.75;{const c=tela(256,72);C.pc=c.getContext('2d');pn.material.map=C.pt=new THREE.CanvasTexture(c)}pn.userData.solta=true;gv(cx(.19,.06,.02),mQ,0,.148,.018).rotation.x=-.75;
  C.palh=[];C.dentro=new THREE.Group();K.add(C.dentro);
  // ---------- piloto ----------
  const pano=(fn,w=1024,h=1024)=>{const c=tela(w*EQ,h*EQ),q=c.getContext('2d');q.scale(EQ,EQ);fn(q,w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t},poli=(q,cor,...p)=>{q.fillStyle=cor;q.beginPath();for(let i=0;i<p.length;i+=2)q.lineTo(p[i],p[i+1]);q.fill()};
  const roupa=(map,e=2.4)=>pintura({map,normalMap:dobra,normalScale:new THREE.Vector2(e,e),roughness:.86},false,1.05,0);
  // camisa: u=0,5 são as costas
  const mCam=roupa(pano((q,w,h)=>{q.fillStyle=cor.a;q.fillRect(0,0,w,h);poli(q,'#f2f3f1',0,0,w,0,w,h*.2,w*.72,h*.34,w*.5,h*.27,w*.28,h*.34,0,h*.2);poli(q,cor.b,0,h*.72,w*.3,h*.86,w*.7,h*.86,w,h*.72,w,h,0,h);for(const d of[0,.03])poli(q,d?'#f2f3f1':cor.c,0,h*(.68+d),w*.3,h*(.82+d),w*.7,h*(.82+d),w,h*(.68+d),w,h*(.7+d),w*.7,h*(.84+d),w*.3,h*(.84+d),0,h*(.7+d));
    q.textAlign='center';q.textBaseline='middle';q.fillStyle='#f2f3f1';q.font='italic 800 260px Arial';q.save();q.translate(w*.5,h*.56);q.scale(.62,1);q.scale(cor.num.length>1?.8:1,1);q.fillText(cor.num,0,0);q.restore();q.fillStyle=cor.a;q.font='italic 800 92px Arial';q.save();q.translate(w*.5,h*.2);q.scale(.62,1);q.fillText('SERRA',0,0);q.restore()}));
  const mMan=roupa(pano((q,w,h)=>{q.fillStyle=cor.a;q.fillRect(0,0,w,h);poli(q,'#f2f3f1',0,h*.5,w,h*.3,w,h*.62,0,h*.82);poli(q,cor.c,0,h*.84,w,h*.64,w,h*.68,0,h*.88)},256,256));
  const mCal=roupa(pano((q,w,h)=>{q.fillStyle='#eceeec';q.fillRect(0,0,w,h);poli(q,cor.a,0,h*.1,w,h*.42,w,h*.72,0,h*.42);poli(q,cor.b,0,h*.46,w,h*.76,w,h*.84,0,h*.54);q.fillStyle='#17191d';q.fillRect(0,h*.86,w,h*.14)},256,256));
  const mLuv=pintura({color:0x15171b,roughness:.75},false,1,0),mLuB=pintura({color:0xe4e6e4,roughness:.6},false,1,0),mBot=pintura({color:0xe6e8e6,roughness:.42},false,.75),mJoe=pintura({color:new THREE.Color(cor.b).convertSRGBToLinear(),roughness:.35},false,.8);
  const P=C.piloto3d={},grupo=()=>{const g=new THREE.Group();K.add(g);g.userData.solta=true;return g};
  P.tronco=grupo();{const t=P.tronco,o=(G,m,x=0,y=0,z=0)=>pc(G,m,x,y,z,t);
    o(anel([[0,-.1,.0,.05,.05],[0,-.07,0,.165,.14],[0,.03,0,.178,.145],[0,.09,0,.165,.128]],26,4),mCal);
    o(anel([[0,.05,0,.168,.132],[0,.12,-.005,.163,.126],[0,.24,-.012,.182,.138],[0,.36,-.012,.21,.146],[0,.46,.0,.215,.135],[0,.53,.012,.16,.105],[0,.575,.01,.085,.075],[0,.6,.005,.07,.066]],30,5),mCam);
    o(new THREE.TorusGeometry(.105,.03,rival?6:10,rival?14:26),mBor,0,.585,.0).rotation.x=Math.PI/2-.2;const cin=new THREE.TorusGeometry(1,.02,rival?4:8,rival?18:30);cin.rotateX(Math.PI/2);cin.scale(.17,1,.134);o(cin,mBor,0,.075,0);fundir(t)}
  // capacete com queixeira, pala e óculos
  P.cab=C.cab=grupo();{const t=P.cab,o=(G,m,x=0,y=0,z=0)=>pc(G,m,x,y,z,t);
    const mCap=pintura({map:pano((q,w,h)=>{q.fillStyle='#f2f3f1';q.fillRect(0,0,w,h);for(const k of[0,w*.5]){poli(q,cor.a,k,h*.25,k+w*.2,h*.1,k+w*.42,h*.42,k+w*.3,h*.75,k,h*.62);poli(q,cor.c,k+w*.2,h*.1,k+w*.24,h*.1,k+w*.46,h*.42,k+w*.32,h*.78,k+w*.29,h*.78,k+w*.42,h*.42)}poli(q,cor.b,0,h*.72,w,h*.72,w,h,0,h)},1024,512),roughness:.18,metalness:.05,envMapIntensity:1.5,side:THREE.DoubleSide},false,1.25);
    const casc=new THREE.SphereGeometry(.162,rival?22:40,rival?16:28);{const a=casc.attributes.position;for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i);z*=1.16;if(z>0&&y<0)z*=1-.25*(-y/.162);if(z<-.05&&y<.082&&y>-.1)z*=.77;if(y<-.11)y=-.11-(y+.11)*-.25;a.setXYZ(i,x*(1-.05*Math.max(0,y/.162)),y,z)}casc.computeVertexNormals()}o(casc,mCap,0,.12,0);
    const qx=tubo([[-.147,.07,-.02],[-.14,.045,-.11],[-.085,.03,-.215],[0,.028,-.252],[.085,.03,-.215],[.14,.045,-.11],[.147,.07,-.02]],.036,40,12);{const a=qx.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,.035+(a.getY(i)-.035)*1.35);qx.computeVertexNormals()}o(qx,mCap);for(let k=-2;k<=2;k++)o(cx(.018,.034,.012),mBor,k*.03,.03,-.287+Math.abs(k)*.007);
    o(sup((u,v)=>{const x=(v-.5)*2;return[x*(.135-.03*u),.235+.035*Math.sin(u*2.2)-.045*x*x+.01*u,-.075-.21*u+.035*x*x*u]},14,14),mCap);
    const oc=(r,ph,t0,t1,m,z)=>{const g=new THREE.SphereGeometry(r,26,10,Math.PI*1.5-ph,ph*2,t0,t1-t0);g.scale(1,1,1.03);return o(g,m,0,.112,z)};
    oc(.156,1.08,1.05,2.0,mBor,-.004);oc(.162,.9,1.16,1.86,new THREE.MeshStandardMaterial({color:0x7a4a10,roughness:.12,metalness:.85,envMapIntensity:1.8}),-.009);
    const fx=new THREE.TorusGeometry(1,.02,rival?4:8,rival?20:40);fx.rotateX(Math.PI/2);fx.scale(.166,1.1,.19);o(fx,mBor,0,.115,.0);fundir(t)}
  const mem=(A,m,ex)=>{const g=grupo();pc(anel(A,18,4),m,0,0,0,g);if(ex)ex(g);fundir(g);return g};
  const L={br:.33,an:.31,cx:.47,pe:.45};
  P.lados=[-1,1].map(l=>({l,
    br:mem([[0,.05,0,.02,.02],[0,.035,0,.07,.07],[0,-.03,0,.082,.08],[0,-.16,0,.07,.07],[0,-.28,0,.06,.06],[0,-.34,0,.056,.056]],mMan),
    an:mem([[0,.04,0,.03,.03],[0,.02,0,.056,.058],[0,-.07,0,.062,.064],[0,-.18,0,.05,.05],[0,-.27,0,.041,.041],[0,-.285,0,.036,.036]],mMan,g=>{pc(anel([[0,.05,.01,.02,.02],[0,.02,.02,.045,.03],[0,-.07,.024,.048,.032],[0,-.1,.02,.02,.02]],14,3),mBor,0,0,.024,g)}),
    mao:mem([[0,.045,0,.034,.034],[0,.0,0,.037,.032],[0,-.035,0,.047,.03],[0,-.065,0,.044,.028],[0,-.075,0,.02,.02]],mLuv,g=>{for(let k=0;k<4;k++){const d=new THREE.TorusGeometry(.03,.0115,rival?4:8,rival?6:14,Math.PI*1.35);d.rotateY(Math.PI/2);d.rotateX(.5);pc(d,k%2?mLuv:mLuB,-.034+k*.0225,-.07,-.022,g)}pc(cx(.075,.05,.012),mLuB,0,-.03,.03,g)}),
    cx:mem([[0,.09,0,.03,.03],[0,.06,0,.09,.095],[0,-.03,0,.112,.118],[0,-.2,0,.098,.104],[0,-.36,0,.08,.084],[0,-.47,0,.073,.076]],mCal),
    pe:mem([[0,.06,0,.03,.03],[0,.03,0,.075,.08],[0,-.06,0,.078,.082],[0,-.15,.004,.076,.08],[0,-.19,.004,.074,.078]],mCal,g=>{pc(anel([[0,.075,-.0,.02,.02],[0,.05,-.012,.055,.045],[0,-.03,-.022,.066,.052],[0,-.11,-.012,.05,.045],[0,-.14,0,.02,.02]],16,4),mJoe,0,0,-.034,g);
      pc(anel([[0,-.15,.002,.076,.08],[0,-.17,.002,.083,.088],[0,-.27,.006,.08,.088],[0,-.37,.0,.064,.074],[0,-.43,-.01,.058,.078],[0,-.47,-.02,.03,.05]],20,4),mBot,0,0,0,g);for(const y of[-.22,-.29,-.36]){pc(cx(.17-(y+.22)*-.22,.022,.03),mBor,0,y,-.066,g);pc(cx(.02,.03,.05),mAco,l*.08,y,-.03,g)}pc(cx(.09,.12,.02),mJoe,0,-.25,-.085,g)}),
    bota:mem([[0,.05,.02,.05,.06],[0,.02,-.0,.056,.09],[0,-.02,-.04,.056,.138],[0,-.05,-.055,.055,.155],[0,-.06,-.055,.02,.1]],mBot,g=>{pc(anel([[0,-.045,-.055,.02,.1],[0,-.05,-.055,.06,.16],[0,-.072,-.055,.058,.156],[0,-.075,-.055,.02,.1]],20,2),mBor,0,0,0,g);pc(cx(.1,.05,.012),mJoe,0,-.012,-.17,g);pc(cx(.115,.02,.03),mBor,0,.012,-.09,g)})}));
  fundir(vo);
  // cinemática inversa: cotovelos e joelhos dobram conforme mãos no guidão e pés na pedaleira
  const a1=V3(),a2=V3(),a3=V3(),jo=V3(),bx=V3(),by=V3(),bz=V3(),mm=new THREE.Matrix4(),ci=new THREE.Matrix4(),an=C.an={inc:0,al:0,em:0};
  const ikJ=(A,B,l1,l2,po,out)=>{a1.copy(B).sub(A);let D=a1.length();a1.divideScalar(D||1);D=Math.min(D,(l1+l2)*.998);const a=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-a*a));a2.copy(po).addScaledVector(a1,-po.dot(a1)).normalize();return out.copy(A).addScaledVector(a1,a).addScaledVector(a2,h)};
  const poe=(o,A,B,po)=>{by.copy(A).sub(B).normalize();bz.copy(po).addScaledVector(by,-po.dot(by)).normalize().negate();bx.copy(by).cross(bz);mm.makeBasis(bx,by,bz);o.quaternion.setFromRotationMatrix(mm);o.position.copy(A)};
  const om=V3(),ma=V3(),qu=V3(),pe=V3(),po=V3(),tz=V3(),rq=new THREE.Quaternion();
  C.animar=dt=>{const k=1-Math.exp(-dt*7),v=Math.abs(st.vf||0),ce=lim((st.om||0)*v*.09,-1,1);an.inc+=(ce-an.inc)*k;an.al+=((st.ar?1:sm(12,34,v)*.35+Math.min(.4,(st.tremor||0)*.25))-an.al)*k;an.em+=(lim((st.af||0)/9,-1,1)-an.em)*k;
    // suspensão
    K.updateMatrix();ci.copy(K.matrix).invert();C.eixo.position.set(0,(C.rodas[2].g.position.y+C.rodas[3].g.position.y)/2,.78);C.eixo.rotation.set(C.rodas[2].r.rotation.x,0,0);C.eixo.rotation.order='ZXY';C.eixo.rotation.z=Math.atan2(C.rodas[3].g.position.y-C.rodas[2].g.position.y,1.1);
    for(const b of C.bracos){const w=b.roda<0?C.eixo.position:C.rodas[b.roda].g.position;a3.copy(w).add(b.b).applyMatrix4(ci);by.copy(a3).sub(b.a);const c=by.length();b.o.position.copy(b.a);b.o.quaternion.setFromUnitVectors(tz.set(0,1,0),by.divideScalar(c));b.o.scale.y=c}
    // tronco: inclina para dentro da curva, levanta no salto, avança ao acelerar
    const T=P.tronco,ax=an.inc*.13;T.position.set(ax,1.0+an.al*.13-lim(st.sy||0,-.12,.12)*.7,.44+an.al*.04-an.em*.03);T.rotation.order='YZX';T.rotation.set(-.62-an.em*.09+an.al*.02,-an.inc*.18,-an.inc*.2);T.updateMatrix();
    vo.rotation.y=-st.dir*.95;vo.updateMatrix();
    P.cab.position.copy(tz.set(0,.6,.0).applyMatrix4(T.matrix));P.cab.rotation.order='YXZ';P.cab.rotation.set(-.05,-st.dir*.75-an.inc*.12,an.inc*.06);
    for(const S of P.lados){const l=S.l;om.set(l*.195,.475,-.0).applyMatrix4(T.matrix);ma.set(l*.375,.175,.155).applyMatrix4(vo.matrix);po.set(l*.95,.35,.25);ikJ(om,ma,L.br,L.an,po,jo);poe(S.br,om,jo,po);poe(S.an,jo,ma,po);
      S.mao.position.copy(ma);rq.setFromAxisAngle(tz.set(1,0,0),.75);S.mao.quaternion.copy(vo.quaternion).multiply(rq);
      qu.set(l*.1,-.02,-.01).applyMatrix4(T.matrix);pe.set(l*.345,.47,.12);po.set(l*(.55+an.inc*l*.35),.35,-1);ikJ(qu,pe,L.cx,L.pe,po,jo);poe(S.cx,qu,jo,po);poe(S.pe,jo,pe,po);S.bota.position.copy(pe);S.bota.rotation.set(.06,-l*.18,0)}};
  C.casca.userData.solta=true;C.orig=C.casca.geometry.attributes.position.array.slice();fundir(K);
  // luzes de verdade só no jogador; os rivais têm lentes acesas
  if(rival){C.luz={intensity:0};C.luzT={};C.feixe=[{},{}]}else{
  const sp=C.luz=new THREE.SpotLight(0xffeccf,3,120,.56,.55,1.1);sp.position.set(0,.84,-1.3);sp.target.position.set(0,-.9,-22);C.corpo.add(sp,sp.target);
  {sp.shadow.mapSize.set(1024,1024);sp.shadow.camera.near=1.2;sp.shadow.camera.far=75;sp.shadow.bias=-.002}
  C.luzT=new THREE.PointLight(0xff2010,.4,4.5,2);C.luzT.position.set(0,.85,1.45);C.corpo.add(C.luzT);
  // feixe volumétrico dos faróis
  const gf=new THREE.ConeGeometry(3.6,17,24,1,true);gf.translate(0,-8.5,0);gf.rotateX(Math.PI/2);
  C.feixe=[-.085,.085].map(x=>{const m=new THREE.Mesh(gf,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{f:{value:.1},uT:CACHE.tempo},vertexShader:'varying float z;varying float e;varying vec3 w;void main(){z=-position.z/17.;w=(modelMatrix*vec4(position,1.)).xyz;vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);e=abs(dot(n,normalize(p.xyz)));gl_Position=projectionMatrix*p;}',fragmentShader:'varying float z;varying float e;varying vec3 w;uniform float f,uT;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float n(vec3 p){vec3 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),q.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),q.x),q.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),q.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1)),q.x),q.y),q.z);}void main(){float k=.35+1.3*n(w*.9+vec3(uT*1.4,-uT*.6,uT*.4));gl_FragColor=vec4(vec3(1.,.93,.8)*k*f*pow(1.-z,2.)*e*e,1.);}'}));m.scale.z=-1;m.rotation.x=-.03;m.position.set(x,.68,-1.05);m.rotation.y=0;C.corpo.add(m);return m});
  C.feixe.forEach(m=>{m.scale.z=1;m.rotation.y=0;m.rotation.x=-.035});
  }
  {const c=tela(64,128),q=c.getContext('2d');q.filter='blur(8px)';q.fillStyle='#000';q.fillRect(14,14,36,100);const o=new THREE.Mesh(new THREE.PlaneGeometry(1.75,2.9),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,opacity:.75}));o.rotation.x=-Math.PI/2;C.sombra=new THREE.Group();C.sombra.add(o);cena.add(C.sombra)}

  C.zerar=(s,d=0)=>{const[x,z,h]=ponto(s,d),p=chao(x,z);Object.assign(st,{x,z,h,y:p.liso,vx:0,vz:0,vy:0,om:0,dir:0,marcha:1,rpm:1100,corte:0,ar:false,i:p.i,s:p.s,d:p.d,pit:0,rol:0,sy:0,sv:0,sp:0,spv:0,sr:0,srv:0,vf:0,vl:0,desl:0,sup:'lama',ant:p.liso,imp:0,gaz:0})};
  C.novo=()=>{C.vida=100;C.lama.value=.12;C.batidas=0;C.casca.geometry.attributes.position.array.set(C.orig);C.casca.geometry.attributes.position.needsUpdate=true;C.casca.geometry.computeVertexNormals();
    for(const a of C.soltas){a.fora=false;a.vel=null;if(a.o.parent!==C.corpo)C.corpo.add(a.o);a.o.position.copy(a.p);a.o.rotation.copy(a.q);a.o.visible=true}
    C.farois.forEach(f=>f.material.emissiveIntensity=5);C.luz.intensity=TEMA.farol;C.feixe.forEach(f=>f.visible=true)};
  C.amassar=(lx,lz,f)=>{const a=C.casca.geometry.attributes.position,L=Math.hypot(lx,lz)||1;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),q=(x-lx)**2+(z-lz)**2;if(q<.45){const k=(1-q/.45)*f*.5*(.35+ruido(x*6+z*3,y*7));a.setXYZ(i,x-lx/L*k,y-k*.18*(y-.4),z-lz/L*k)}}a.needsUpdate=true;C.casca.geometry.computeVertexNormals();
    if(lz<-.45&&C.vida<72){const f=C.farois[lx<0?0:1];f.material.emissiveIntensity=0;C.feixe[lx<0?0:1].visible=false;C.luz.intensity=C.farois.every(f=>!f.material.emissiveIntensity)?TEMA.farol*.46:TEMA.farol*.73}
    for(const s of C.soltas)if(!s.fora&&C.vida<s.vida){s.fora=true;cena.attach(s.o);s.vel=new THREE.Vector3(st.vx*.6+(Math.random()-.5)*4,4+Math.random()*3,st.vz*.6+(Math.random()-.5)*4)}};
  const TOP=[12,20,29,38,47.5],G=9.81;
  C.gripe=sup=>TEMA.g[sup];
  /* Física: tração por marcha, aderência limitada por superfície, inércia de
     guinada, gravidade na ladeira e voo livre quando o chão some sob o carro. */
  C.passo=(dt,ctl,M,ev)=>{
    const fx=Math.sin(st.h),fz=-Math.cos(st.h),rx=Math.cos(st.h),rz=Math.sin(st.h);
    let vf=st.vx*fx+st.vz*fz,vl=st.vx*rx+st.vz*rz;
    st.sup=naPonte(st.s,st.d)?'ponte':Math.abs(st.d)>6?'fora':'lama';st.funda=0;
    if(st.sup=='lama')for(const p of M.pocas){const q=((st.s-p.s)/p.rs)**2+((st.d-p.d)/p.rd)**2;if(q<1){st.sup='poca';st.funda=p.funda?1:.35;break}}
    st.rio=0;if(M.rios&&M.rios.length&&st.sup!='ponte'&&!st.ar)for(const q of M.rios)if(Math.abs(st.s-q.s)<q.r+9){const f=lim((q.y-st.ant)/q.f,0,1);if(f>.12){st.rio=f;st.sup='poca';st.funda=f}}
    const ad=C.gripe(st.sup),alvoDir=(ctl.dir-ctl.esq)*mix(.62,.2,sm(6,44,Math.abs(vf)));
    const vd=dt*(alvoDir*st.dir<=0?9:5.5);st.dir+=lim(alvoDir-st.dir,-vd,vd); // resposta do volante
    let af=0;st.gaz=0;
    const pot=mix(.72,1,sm(0,60,C.vida));
    if(st.corte>0)st.corte-=dt;
    st.tl=(st.tl||0)+dt;const gx=Math.abs(vf)/TOP[Math.max(0,st.marcha-1)];
    if(ctl.ac&&vf>-1){st.gaz=1;if(st.corte<=0)af+=Math.min(8.4,245/(Math.abs(vf)+7))*pot}
    if(gx>1&&vf>0)af-=(gx-1)*22;
    // segurar o freio só para o carro; a ré entra ao soltar e pisar de novo
    if(ctl.fr&&!st.frAnt)st.re=vf<1;st.frAnt=!!ctl.fr;
    if(ctl.fr){if(vf>1)af-=ad*.95;else if(st.re){if(vf>-8){af-=3.8;st.gaz=.5}}else af-=lim(vf*8,-ad,ad)}else if(ctl.ac&&vf<=-1)af+=ad;
    if(ctl.mao&&Math.abs(vf)>.5)af-=Math.sign(vf)*4.2;
    if(!ctl.ac&&!ctl.fr)af-=lim(vf,-1,1)*1.1;
    const rol={lama:.35,ponte:.15,poca:st.rio?.8:TEMA.rolP(st.funda),fora:TEMA.rolF}[st.sup];
    af-=lim(vf,-1,1)*rol+vf*Math.abs(vf)*.00125;
    if(st.rio)af-=Math.sign(vf)*Math.min(Math.abs(vf)*4,14,st.rio*(1+.027*vf*vf)); // a água segura a moto
    if(!st.ar){
      const latM=ad*(ctl.mao?.45:ctl.ac?1.12:1.2);
      const aLat=lim(-vl*(st.sup=='poca'?TEMA.latP:TEMA.lat),-latM,latM);st.al=aLat;
      vl+=aLat*dt;vf+=af*dt;
      const incl=st.gR||0,sub=st.gF||0;vf-=G*Math.sin(Math.atan(sub))*dt;if(Math.abs(incl)>.22)vl-=G*Math.sin(Math.atan(incl))*dt;
      let om=vf*Math.tan(st.dir)/2.55;const mx=ad*(ctl.mao?2.2:1.75)/Math.max(3,Math.abs(vf));om=lim(om*(ctl.mao?1.35:1),-mx,mx);
      st.om+=(om-st.om)*Math.min(1,dt*(ctl.mao?9:13));
    }else{st.al=0;st.om+=(st.dir*1.4-st.om)*Math.min(1,dt*3)}
    st.h+=st.om*dt;
    st.vx=fx*vf+rx*vl;st.vz=fz*vf+rz*vl;st.vf=vf;st.vl=vl;st.af=af;
    st.desl=st.ar?0:sm(1.2,6,Math.abs(vl)+(ctl.mao&&Math.abs(vf)>3?3:0)+(ctl.ac&&Math.abs(vf)<7?2.2:0));
    st.x+=st.vx*dt;st.z+=st.vz*dt;
    // chão sob as quatro rodas
    let soma=0;const hs=[];for(const r of C.rodas){const x=st.x+rx*r.x-fx*r.z,z=st.z+rz*r.x-fz*r.z,p=chao(x,z,st.i,14);hs.push(p);soma+=p.liso}
    const med=soma/4,p=local(st.x,st.z,st.i,14);st.i=p.i;st.s=p.s;st.d=p.d;
    st.vy-=G*1.15*dt;st.y+=st.vy*dt;const cai=st.y>med+.09||st.ar&&st.y>med;
    if(st.y<=med){const vs=(med-st.ant)/dt,q=vs-st.vy;if(st.ar&&q>2){st.sv-=q*.42;st.imp=q;ev('pouso',q)}st.y=med;st.vy=lim(vs,-12,.35+Math.abs(vf)*Math.max(0,st.gF||0)*1.1)} // só decola em rampa de verdade
    st.ar=cai;st.ant=med;
    if(!st.ar){st.gF=((hs[0].liso+hs[1].liso)-(hs[2].liso+hs[3].liso))/2/1.6;st.gR=((hs[1].liso+hs[3].liso)-(hs[0].liso+hs[2].liso))/2/1.17;
      st.pit+=(Math.atan(st.gF)-st.pit)*Math.min(1,dt*14);st.rol+=(Math.atan(st.gR)-st.rol)*Math.min(1,dt*14)}
    else st.pit-=dt*.14;
    // suspensão: molas do corpo reagindo a aceleração e irregularidades
    const dm=(hs[0].det+hs[1].det+hs[2].det+hs[3].det)/4,df=(hs[0].det+hs[1].det-hs[2].det-hs[3].det)/2,dr=(hs[1].det+hs[3].det-hs[0].det-hs[2].det)/2;
    const mola=(x,v,alvo,k,c)=>v+(k*(alvo-x)-c*v)*dt;
    const ma=mix(.75,.22,sm(6,26,Math.abs(vf)));st.sv=mola(st.sy,st.sv,dm*ma,120,15);st.sy=lim(st.sy+st.sv*dt,-.2,.2);
    st.spv=mola(st.sp,st.spv,df*.38*ma+(st.ar?0:lim(af,-9,8)*.0075),95,13);st.sp+=st.spv*dt;
    st.srv=mola(st.sr,st.srv,dr*.42*ma+lim(st.al||0,-9,9)*.0095,90,12);st.sr+=st.srv*dt;
    st.tremor=Math.abs(st.sv);
    C.rodas.forEach((r,i)=>{const y=st.ar?-.12:lim(hs[i].det*mix(1,.45,sm(6,26,Math.abs(vf)))+hs[i].liso-(med+(r.z<0?1:-1)*st.gF*.8+(r.x>0?1:-1)*st.gR*.585),-.16,.16);r.y+=(y-r.y)*Math.min(1,dt*14);const tr=ctl.mao&&r.z>0;if(!tr)r.gir+=vf/RR*dt*(ctl.ac&&Math.abs(vf)<7?1.8:1)});
    // marcha e rotação
    const av=Math.abs(vf);
    // câmbio automático de 5 marchas
    st.tr=(st.tr||0)-dt;
    if(vf<-.6)st.marcha=0;else{if(st.marcha==0)st.marcha=1;
      if(st.corte<=0&&st.marcha<5&&av>TOP[st.marcha-1]*.95){st.marcha++;st.corte=.14;st.tr=.25;ev('marcha',1)}
      else if(st.marcha>1&&st.tr<=0&&av<TOP[st.marcha-2]*.7){st.marcha--;st.tr=.13;ev('marcha',-1)}}
    let rp=1000+6600*av/TOP[Math.max(0,st.marcha-1)];if(st.gaz&&(av<5&&st.marcha<2||st.ar))rp=Math.max(rp,4600+Math.sin(st.tl*30)*300);
    rp=Math.min(rp,7750)*(st.corte>0?.8:1);
    st.rpm+=(rp-st.rpm)*Math.min(1,dt*13);
    if(st.rio>.5)C.lama.value=Math.max(.1,C.lama.value-dt*.1); // o rio lava a moto
    C.lama.value=Math.min(TEMA.suja,C.lama.value+dt*(.0012+av*.00011+st.desl*.006+0));
    // colisões
    const bater=(nx,nz,pen,tipo)=>{st.x+=nx*pen;st.z+=nz*pen;const vn=st.vx*nx+st.vz*nz;if(vn>=0)return;st.vx-=nx*vn*1.28;st.vz-=nz*vn*1.28;const f=-vn;if(f>1.6){const lx=-(nx*rx+nz*rz),lf=-(nx*fx+nz*fz);st.om+=lim(lx*lf,-1,1)*f*.1;C.dano(f,lx*.5,-lf*.95,tipo,ev)}};
    const ck=Math.floor(st.s/20);
    if(st.y-med<1)for(let k=ck-1;k<=ck+1;k++)for(const o of M.cel.get(k)||[]){if(o.off)continue;
      for(const e of[-.7,0,.7]){const x=st.x+fx*e,z=st.z+fz*e,dx=x-o.x,dz=z-o.z,R=o.r+.62,q=dx*dx+dz*dz;if(q<R*R){const L=Math.sqrt(q)||1;bater(dx/L,dz/L,R-L,o.tipo);break}}}
    if(st.s>PONTE.a-6&&st.s<PONTE.b+6&&Math.abs(st.d)<4.2&&Math.abs(st.d)>2.42){const h=PH[st.i],l=-Math.sign(st.d);bater(Math.cos(h)*l,Math.sin(h)*l,Math.abs(st.d)-2.42,'ponte')}
    const A=lerpA(st.d<0?AE:AD,st.s);if(A>0&&Math.abs(st.d)>13){const h=PH[st.i],l=-Math.sign(st.d);bater(Math.cos(h)*l,Math.sin(h)*l,Math.min(.4,Math.abs(st.d)-13),'barranco')}
    if(st.y<lerpA(PY,st.s)-7||Math.abs(st.d)>45)ev('queda',0);
  };
  C.dano=(f,lx,lz,tipo,ev)=>{const n=performance.now();if(n-(C.ult||0)>350){C.batidas++;C.ult=n}C.vida=Math.max(0,C.vida-Math.max(0,f-1.5)*(tipo=='ponte'||tipo=='barranco'?.55:1.25));C.amassar(lx,lz,Math.min(.22,f*.017));st.spv+=f*.12;ev('batida',f,lx,lz)};
  C.ia={fator:1,desv:0};
  C.piloto=(M)=>{ // piloto automático: usado na cena final e nos testes
    const v=Math.max(0,st.vf);let k=0;for(let q=0;q<v*2.4+8;q+=4)k=Math.max(k,Math.abs(PK[lim(Math.round((st.s+q)/PASSO),0,N-1)])*(1-q/(v*4+60)));
    let d=C.ia.desv;for(const e of eventos)if(e.livre&&st.s>e.s-55&&st.s<e.s+16)d=e.livre+C.ia.desv*.22;if(Math.abs(st.s-PONTE.s)<58)d=lim(d,-1.1,1.1);
    const L=6+v*.5,[x,z]=ponto(st.s+L,d),a=Math.atan2(x-st.x,-(z-st.z));let e=a-st.h;e=Math.atan2(Math.sin(e),Math.cos(e));
    const alvo=C.ia.fator*Math.min(Math.abs(d-C.ia.desv)>.5?24:48,Math.sqrt(TEMA.gp/Math.max(k,.0015)));C.ia.alvo=alvo;
    return{ac:v<alvo?1:0,fr:v>alvo+2?1:0,dir:lim(e*4,0,1),esq:lim(-e*4,0,1),mao:0}};
  C.desenhar=(dt=.016)=>{
    C.g.position.set(st.x,st.y,st.z);C.g.rotation.set(0,0,0);C.g.rotation.order='YXZ';C.g.rotation.y=-st.h;C.g.rotation.x=st.pit;C.g.rotation.z=st.rol;
    C.corpo.position.y=st.sy+.03;C.corpo.rotation.x=st.sp;C.corpo.rotation.z=st.sr;
    C.rodas.forEach((r,i)=>{r.g.position.y=RR+r.y;r.g.rotation.y=i<2?-st.dir*1.3:0;r.r.rotation.x=-r.gir});
    C.animar(dt);
    C.sombra.position.set(st.x,st.ant+.09,st.z);C.sombra.rotation.order='YXZ';C.sombra.rotation.set(st.pit,-st.h,st.rol)};
  if(!rival)C.g.traverse(o=>o.layers.enable(1));if(!rival)C.feixe.forEach(o=>o.layers.set(0));
  C.novo();C.zerar(34);if(rival){C.desenhar();empacotar(C,cena,pintura)}return C}
