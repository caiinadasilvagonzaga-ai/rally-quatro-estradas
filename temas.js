// Tipos de estrada (cenário, clima, física e som) e mapas (formato do percurso)
const RUIDO_P='vec2 p=vM.xz+vec2(3000.,9000.);';
const TEMAS={
gelo:{id:'gelo',nome:'Gelo',titulo:'Rally <br>no Gelo',curto:'RALLY NO GELO',cores:['#8fc9e6','#e9f2fb','#c8201a'],
  texto:'Uma serra congelada no meio da nevasca. O gelo azul quase não segura o freio: siga as balizas vermelhas e solte o acelerador antes da curva.',
  poca:'Gelo liso, não freia!',desliza:'Avalanche! Vai pela ',
  g:{ponte:7.8,poca:5.4,fora:6.6,lama:8.5},gp:7.1,lat:5.5,latP:3,rolF:2.3,rolP:()=>.12,suja:.36,sujo:[.60,.67,.74],rug:1,
  neve:[.66,.73,.81],nevQ:.38,arv:'pinheiro',tam:[[7.2,13.6],[8.2,17.6],[6,9.6]],dens:1,cap:.43,refl:1,corre:0,aguaR:.17,
  estT:[190,196,206],estK:[.62,.75],chT:[232,238,248],chK:[.8,.3],
  ter:n=>[[.60+.14*n,.67+.13*n,.76+.11*n],[.24,.25,.28],[.62,.69,.78]],
  folha:(r,k,l)=>r()<(l<0?.72:.3)?[205+k*30,214+k*28,226+k*22]:[34*k,62*k,46*k],
  capim:(r,k)=>r()<.55?[140+k*48,156+k*46,180+k*42]:[118*k,104*k,78*k],
  pedra:0x3a4048,tronco:0x33261b,madeira:0x33271c,monte:0xc2cedb,baliza:0xa80402,postes:1,
  estrada:`{${RUIDO_P}float a=nq(p*.11)*.55+nq(p*.37)*.3+nq(p*1.3)*.15;uM1=smoothstep(.40,.53,a)*smoothstep(7.2,5.,abs(vUv.x-.5)*14.8);float g=nq(p*9.)*.5+nq(p*23.)*.5,lu=dot(diffuseColor.rgb,vec3(.33));
   vec3 nev=vec3(.60,.68,.77)*(.72+.42*g)*(.45+lu*.85);vec3 I=normalize(vM-cameraPosition),R=refract(I,vec3(0.,1.,0.),1./1.31);
   diffuseColor.rgb=mix(nev,gelo(p,R,nq(p*.4)),uM1);
   float dd=abs((vUv.x-.5)*14.8),li=smoothstep(.21,.15,abs(dd-5.35+(nq(p*2.)-.5)*.12))*step(.34,fract(vUv.y*14.8/5.))*(.62+.38*nq(p*6.)); // faixa de tinta vermelha na borda
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.004,.004),li);}`,
  terreno:`{${RUIDO_P}float a=nq(p*.23)*.5+nq(p*.9)*.3+nq(p*3.1)*.2;uM1=smoothstep(.5,.7,a);diffuseColor.rgb*=.86+.26*nq(p*vec2(1.1,5.));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.80,.90,1.04),uM1*.8);
   float br=step(.9965,hq(floor(p*42.)))*smoothstep(22.,4.,vViewPosition.z);diffuseColor.rgb+=br*.9;}`,
  fino:['.8','.45'],liso:'.9',asp:['.9','.21'],
  hemi:[0x9db4cc,0x7d8ea3],hemiF:1,sol:0xb4c6dc,solF:1,farol:3,feixe:1,nev:[.27,.325,.385,.035,.045,.06],n1:[.07,.09,.12],n2:[.33,.385,.45],brilho:[1,.86,.66],amb:[.55,.6,.66],
  clima:[[.45,.0062,1,.0,.5],[.8,.0085,.85,.05,.8],[1,.0135,.62,.24,1.3],[.95,.0095,.72,.13,1.1],[.9,.0095,.72,.1,1],[.7,.007,.88,.06,.8],[.7,.007,.88,.06,.8]],raios:1,cai:'flocos',floco:[.86,.92,1],flocoT:1,cor:(v)=>[1.2+v*5,-3.2-v*1.3,1+v*1.6],lente:.7,des:1,
  jato:[.5,.56,.63],agua:[.46,.55,.64],po:[.55,.61,.68],joga:1,marca:[0x24435c,.34],
  som:{chuva:.012,lata:.012,latad:.012,vento:.12,pista:.17,pistaV:.0024,pistaF:2100,agua:.006,aguaF:4200}},

lama:{id:'lama',nome:'Lama',titulo:'Rally <br>na Lama',curto:'RALLY NA LAMA',cores:['#5a3d26','#3d5a2c','#8b97a2'],
  rios:1,texto:'Floresta de montanha debaixo de tempestade. A estrada mergulha em rios que seguram a moto, e a encosta pode desabar na sua frente.',
  poca:'Poça funda, segura firme',desliza:'Deslizamento! Vai pela ',
  g:{ponte:7.6,poca:6.8,fora:6.4,lama:9.3},gp:7.8,lat:9,latP:9,rolF:1.9,rolP:f=>.6+f*3.2,suja:.66,sujo:[.085,.052,.03],rug:1,
  neve:null,arv:'pinheiro',tam:[[7.2,13.6],[8.2,17.6],[6,9.6]],dens:1,cap:1,refl:1,corre:1,aneis:1,aguaR:.06,
  estT:[88,64,44],estK:[.62,.75],chT:[190,190,175],chK:[.55,.8],
  ter:n=>[[.13+.05*n,.18+.07*n,.085],[.27,.255,.24],[.2,.145,.095]],
  folha:(r,k)=>[42*k,74*k,40*k],capim:(r,k)=>[66*k,84*k,38*k],
  pedra:0x35342f,tronco:0x33261b,madeira:0x33271c,monte:0x2c1c11,baliza:0xd8d8d2,
  estrada:`{${RUIDO_P}float a=nq(p*.11)*.55+nq(p*.37)*.3+nq(p*1.3)*.15;uM1=smoothstep(.43,.6,a);float g=nq(p*9.)*.5+nq(p*23.)*.5;
   diffuseColor.rgb*=mix(1.3,.62,uM1)*(.78+.44*g);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.1,.94,.78),nq(p*.05));}`,
  terreno:`{${RUIDO_P}float a=nq(p*.23)*.5+nq(p*.9)*.3+nq(p*3.1)*.2;uM1=smoothstep(.5,.7,a);diffuseColor.rgb*=.72+.6*nq(p*7.);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.35,.86,.7),uM1*.75);}`,
  fino:['1.5','1.2'],liso:'.42',asp:['.8','.34'],
  hemi:[0x93a6ba,0x2c2a22],hemiF:1,sol:0xb4c6dc,solF:1,farol:5.2,feixe:1,nev:[.2,.235,.27,.03,.035,.04],n1:[.05,.06,.075],n2:[.25,.285,.32],brilho:[1,.86,.66],amb:[.55,.6,.66],
  clima:[[.45,.0062,1,.0,.5],[.8,.0085,.85,.05,.8],[1,.0135,.62,.24,1.3],[.95,.0095,.72,.13,1.1],[.9,.0095,.72,.1,1],[.7,.007,.88,.06,.8],[.7,.007,.88,.06,.8]],raios:1,cai:'chuva',cor:v=>[3+v*3,-21,1.5],lente:.7,des:1,
  jato:[.045,.029,.018],agua:[.3,.33,.35],po:[.09,.066,.045],joga:1,marca:[0x140d08,.42],
  som:{chuva:.075,lata:.045,latad:.13,vento:.05,pista:.24,pistaV:.0022,pistaF:520,agua:.014,aguaF:1500}},

areia:{id:'areia',nome:'Areia',titulo:'Rally <br>na Areia',curto:'RALLY NA AREIA',cores:['#d9a05f','#b4542f','#8fb4cc'],
  texto:'Cânions de pedra vermelha, cactos e uma tempestade de areia no meio do caminho. Nos trechos de areia fofa a moto afunda: entre embalado.',
  poca:'Areia fofa, pé embaixo!',desliza:'Desmoronamento! Vai pela ',
  g:{ponte:7.6,poca:6.6,fora:6.3,lama:8.8},gp:7.4,lat:6.5,latP:5,rolF:2.1,rolP:f=>.7+f*3,suja:.42,sujo:[.42,.26,.13],rug:.8,
  neve:[.56,.35,.18],nevQ:.62,arv:'cacto',tam:[[4.4,6.7],[5.4,8.1],[3,4]],dens:.26,cap:.16,refl:0,corre:0,seca:1,aguaR:.95,
  estT:[214,168,116],estK:[.62,.62],chT:[238,226,208],chK:[.72,.42],
  ter:n=>[[.52+.12*n,.30+.09*n,.145+.05*n],[.34,.135,.07],[.52,.32,.165]],
  folha:null,capim:(r,k)=>r()<.7?[176*k,142*k,84*k]:[120*k,112*k,62*k],
  pedra:0x8a4a2e,tronco:0x6b5238,madeira:0x6b5033,monte:0xa8683a,baliza:0xe8e2d2,
  estrada:`{${RUIDO_P}float a=nq(p*.11)*.55+nq(p*.37)*.3+nq(p*1.3)*.15;uM1=smoothstep(.45,.62,a);float g=nq(p*9.)*.5+nq(p*23.)*.5;
   diffuseColor.rgb*=mix(1.12,.74,uM1)*(.82+.36*g);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.08,.90,.76),uM1);
   float pd=smoothstep(.80,.86,nq(p*5.))*uM1*smoothstep(40.,10.,vViewPosition.z);diffuseColor.rgb*=1.-.45*pd;}`,
  terreno:`{${RUIDO_P}float a=nq(p*.23)*.5+nq(p*.9)*.3+nq(p*3.1)*.2;uM1=smoothstep(.55,.72,a);
   float on=sin((p.x*.55+p.y*1.0+nq(p*.35)*5.)*4.2)*.5+.5;float lg=smoothstep(60.,14.,vViewPosition.z);diffuseColor.rgb*=.90+.16*nq(p*2.3)+(on-.5)*.17*lg*(1.-uM1);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.86,.66,.52),uM1*.55);}`,
  fino:['.9','.6'],liso:'.15',asp:['.96','.8'],
  hemi:[0xbfd0e0,0xb07a4a],hemiF:.92,sol:0xffd9a6,solF:2.1,farol:1.6,feixe:.45,nev:[.56,.41,.27,.05,.035,.02],n1:[.16,.30,.46],n2:[.62,.55,.46],brilho:[1,.80,.52],amb:[.75,.60,.45],
  clima:[[.12,.0034,1,0,.5],[.35,.005,.98,0,.8],[1,.0145,.78,0,1.8],[.6,.008,.88,0,1.2],[.45,.0062,.92,0,.9],[.2,.0042,1,0,.6],[.2,.0042,1,0,.6]],raios:0,cai:'flocos',floco:[1,.74,.46],flocoT:.42,cor:v=>[6+v*9,-.7,2+v*3],lente:0,des:0,
  jato:[.50,.32,.17],agua:[.56,.37,.21],po:[.60,.42,.26],joga:1.1,marca:[0x3a2210,.30],
  som:{chuva:0,lata:0,latad:0,vento:.13,pista:.2,pistaV:.0024,pistaF:900,agua:.010,aguaF:700}},

asfalto:{id:'asfalto',nome:'Asfalto',titulo:'Rally <br>no Asfalto',curto:'RALLY NO ASFALTO',cores:['#3b3e44','#e8b04a','#d9743a'],
  texto:'Estrada de serra no fim da tarde, com pinheiros dourados e poças da chuva que passou. É a estrada que mais segura e a mais rápida de todas.',
  poca:'Poça d’água, cuidado',desliza:'Deslizamento! Vai pela ',
  g:{ponte:7.8,poca:7,fora:6.2,lama:10.6},gp:8.9,lat:12,latP:7,rolF:2.4,rolP:f=>.3+f*.9,suja:.24,sujo:[.10,.075,.05],rug:.16,
  neve:null,arv:'pinheiro',tam:[[7.2,13.6],[8.2,17.6],[6,9.6]],dens:.9,cap:.9,refl:1,corre:.25,aguaR:.04,
  estT:[128,128,130],estK:[.75,.5],chT:[205,200,180],chK:[.55,.8],
  ter:n=>[[.23+.10*n,.21+.09*n,.075],[.33,.28,.23],[.25,.18,.11]],
  folha:(r,k)=>r()<.35?[168*k,104*k,34*k]:[74*k,92*k,38*k],capim:(r,k)=>r()<.6?[150*k,122*k,56*k]:[92*k,96*k,42*k],
  pedra:0x57514a,tronco:0x3a2a1c,madeira:0x4a3826,monte:0x4a3420,baliza:0xe8e8e4,
  estrada:`{${RUIDO_P}float d=(vUv.x-.5)*14.8,ad=abs(d),s=vUv.y*14.8,a=nq(p*.11)*.55+nq(p*.37)*.3+nq(p*1.3)*.15,g=nq(p*31.)*.6+nq(p*67.)*.4;
   float fora=smoothstep(5.75,6.05,ad+(nq(p*1.3)-.5)*.55);uM1=smoothstep(.50,.62,a)*(1.-fora);
   vec3 as=vec3(.082,.083,.088)*(.80+.40*g)*(.86+.28*nq(p*.6))*mix(1.,.5,uM1);
   as*=1.-.55*smoothstep(.022,.004,racha(p*.21+vec2(sin(p.y*1.7),cos(p.x*1.9))*.09))*step(.52,nq(p*.13+7.));
   float ga=.55+.45*smoothstep(.25,.6,nq(p*4.));
   float am=max(smoothstep(.075,.05,abs(d-.16)),smoothstep(.075,.05,abs(d+.16))*step(.4,fract(s/9.))),br=smoothstep(.085,.055,abs(ad-5.15));
   as=mix(as,vec3(.80,.47,.03),am*ga);as=mix(as,vec3(.72,.72,.70),br*ga);
   diffuseColor.rgb=mix(as,vec3(.20,.145,.09)*(.6+.8*nq(p*8.)),fora);}`,
  terreno:`{${RUIDO_P}float a=nq(p*.23)*.5+nq(p*.9)*.3+nq(p*3.1)*.2;uM1=smoothstep(.5,.7,a);diffuseColor.rgb*=.72+.6*nq(p*7.);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.3,.9,.62),uM1*.7);}`,
  fino:['.10','1.2'],nE:.22,liso:'.8',asp:['.86','.16'],
  hemi:[0xa8b4d0,0x5a4632],hemiF:.8,sol:0xffb870,solF:2.5,farol:3.6,feixe:.6,nev:[.50,.36,.27,.04,.035,.045],n1:[.13,.19,.34],n2:[.72,.46,.32],brilho:[1,.66,.34],amb:[.7,.52,.42],
  clima:[[0,.0034,1,0,.35],[0,.0040,.95,0,.4],[0,.0062,.84,0,.6],[0,.0048,.82,0,.5],[0,.0048,.76,0,.5],[0,.0042,.72,0,.4],[0,.0042,.72,0,.4]],raios:0,cai:null,cor:()=>[0,-1,0],lente:0,des:0,
  jato:[.10,.085,.07],agua:[.34,.34,.36],po:[.20,.15,.10],joga:.28,marca:[0x08080a,.5],
  som:{chuva:0,lata:0,latad:0,vento:.02,pista:.12,pistaV:.0015,pistaF:1300,agua:.014,aguaF:1700}}};

const MAPAS={
  serra:{nome:'Serra',dica:'Equilibrado: um pouco de tudo, com quatro rampas',k:1,d:1,t:[141,148],
    ev:s=>[s(['poca','salto','pedras',null]),s(['tronco','pedras','poca','tronco']),s(['buracos','salto','poca','tronco']),[...s(['ponte','salto']),...s(['poca','pedras'])],s(['desliza','desliza','desliza','tronco']),s(['salto','poca'])]},
  caracol:{nome:'Caracol',dica:'Curva atrás de curva, bem fechadas, com duas rampas',k:1.18,d:1.35,t:[133,140],
    ev:s=>[s(['poca',null,null,'pedras']),s(['tronco',null,'poca',null]),s(['buracos',null,'salto',null]),[...s(['ponte',null]),...s(['poca','pedras'])],s(['desliza',null,'desliza','tronco']),s(['salto','poca'])]},
  saltos:{nome:'Saltos',dica:'Oito rampas para voar, com curvas mais abertas',k:.95,d:.85,t:[139,147],
    ev:s=>[['salto',...s(['poca','salto','pedras'])],s(['salto','tronco','poca','pedras']),s(['salto','buracos','salto','tronco']),[...s(['ponte','salto']),...s(['pedras','poca'])],s(['desliza','salto','desliza','tronco']),s(['salto','poca'])]}};
const lido=(k,o,p)=>{try{const v=localStorage.getItem(k);return o[v]?v:p}catch(e){return p}};
let TEMA=TEMAS[lido('rally3d-tema',TEMAS,'gelo')],MAPA=lido('rally3d-mapa',MAPAS,'serra');
const guardar=()=>{try{localStorage.setItem('rally3d-tema',TEMA.id);localStorage.setItem('rally3d-mapa',MAPA)}catch(e){}};
const SUJO={value:null}; // cor da sujeira que gruda nos quadriciclos
