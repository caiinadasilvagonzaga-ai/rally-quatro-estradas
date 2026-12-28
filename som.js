// Todo o áudio é sintetizado com Web Audio
function criarSom(){
  const S={mudo:false,ok:false};let A,mestre,ru,no={};
  const g=v=>{const n=A.createGain();n.gain.value=v;return n},fil=(t,f,q=1)=>{const n=A.createBiquadFilter();n.type=t;n.frequency.value=f;n.Q.value=q;return n};
  const laco=()=>{const s=A.createBufferSource();s.buffer=ru;s.loop=true;s.loopStart=Math.random();s.start();return s};
  S.iniciar=()=>{if(A){A.resume();return}
    try{A=new(window.AudioContext||window.webkitAudioContext)();mestre=g(S.mudo?0:.8);const cp=A.createDynamicsCompressor();mestre.connect(cp).connect(A.destination);S.saida=cp;
      ru=A.createBuffer(1,A.sampleRate*3,A.sampleRate);const d=ru.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      const ws=A.createWaveShaper(),cv=new Float32Array(257);for(let i=0;i<257;i++)cv[i]=Math.tanh((i/128-1)*3.2);ws.curve=cv;
      no.osc=[[1,'sawtooth',.5],[.5,'square',.45],[2.01,'sawtooth',.16],[1.5,'triangle',.25]].map(([m,t,v])=>{const o=A.createOscillator();o.type=t;const q=g(v);o.connect(q).connect(ws);o.start();return[o,m]});
      no.am=g(.7);const lfo=A.createOscillator(),lg=g(.3);lfo.connect(lg).connect(no.am.gain);lfo.start();no.lfo=lfo;
      no.mf=fil('lowpass',500,1.4);no.mg=g(0);ws.connect(no.am).connect(no.mf).connect(no.mg).connect(mestre);
      const ad=laco();no.adf=fil('bandpass',300,.8);no.adg=g(0);ad.connect(no.adf).connect(no.adg).connect(mestre);
      // motor dos rivais: um som só, do mais próximo, com lado e distância
      no.rv=[1,2.01].map(m=>{const o=A.createOscillator();o.type='sawtooth';o.start();return[o,m]});no.rvf=fil('lowpass',900,.9);no.rvg=g(0);no.rvp=A.createStereoPanner?A.createStereoPanner():g(1);for(const[o]of no.rv)o.connect(no.rvf);no.rvf.connect(no.rvg).connect(no.rvp).connect(mestre);
      no.tu=A.createOscillator();no.tu.type='sine';no.tug=g(0);no.tu.connect(no.tug).connect(mestre);no.tu.start();
      const f=(t,fr,q)=>{const s=laco(),b=fil(t,fr,q),v=g(0);s.connect(b).connect(v).connect(mestre);v.fil=b;return v};
      no.chuva=f('highpass',2600,.4);no.lata=f('bandpass',820,1.6);no.vento=f('lowpass',420,.6);no.lama=f('bandpass',2100,.8);no.agua=f('bandpass',4200,1.2);
      S.ok=true}catch(e){}};
  const ir=(p,v,t=.06)=>p.setTargetAtTime(v,A.currentTime,t);
  S.quadro=(st,ch,dentro)=>{if(!S.ok)return;const r=st.rpm,f=r/60*1.15+8;for(const[o,m]of no.osc)ir(o.frequency,f*m,.025);ir(no.lfo.frequency,f/2,.03);
    ir(no.mf.frequency,(dentro?260:380)+r*.16+st.gaz*900);ir(no.mg.gain,(.1+.13*st.gaz+r/7700*.07)*(dentro?1.1:1));ir(no.adf.frequency,200+r*.12);ir(no.adg.gain,.05+st.gaz*.12*r/7700);
    ir(no.tu.frequency,2200+r*.75,.2);ir(no.tug.gain,st.gaz*sm(3200,7000,r)*.014,.2);
    const v=Math.abs(st.vf);const T=TEMA.som;ir(no.lama.fil.frequency,T.pistaF);ir(no.agua.fil.frequency,T.aguaF);ir(no.chuva.gain,ch*T.chuva);ir(no.lata.gain,ch*(dentro?T.latad:T.lata));ir(no.vento.gain,v*.005+(.15+ch)*(T.vento+T.vento*.4*Math.sin(A.currentTime*.7)+T.vento*.25*Math.sin(A.currentTime*1.9)),.3);ir(no.lama.gain,st.ar?0:st.desl*T.pista+v*T.pistaV);ir(no.agua.gain,st.rio?Math.min(.34,.07+v*.02):st.sup=='poca'&&!st.ar?Math.min(.3,v*T.agua):0,.04)};
  S.rival=(d,rpm,lado)=>{if(!S.ok)return;for(const[o,m]of no.rv)ir(o.frequency,(rpm/60*1.08+6)*m,.04);ir(no.rvg.gain,d<70?.13*Math.pow(1-d/70,2):0,.1);ir(no.rvf.frequency,500+1400*Math.max(0,1-d/50));if(no.rvp.pan)ir(no.rvp.pan,lado,.1)};
  const rajada=(t,fr,q,v,dur,at=.005,pan=0,atraso=0,fim=fr)=>{if(!S.ok)return;const n=A.currentTime+atraso,s=A.createBufferSource();s.buffer=ru;s.loop=true;const b=fil(t,fr,q),e=g(0);b.frequency.setValueAtTime(fr,n);b.frequency.exponentialRampToValueAtTime(fim,n+dur);e.gain.setValueAtTime(0,n);e.gain.linearRampToValueAtTime(v,n+at);e.gain.exponentialRampToValueAtTime(.0008,n+dur);
    let u=s.connect(b).connect(e);if(A.createStereoPanner){const p=A.createStereoPanner();p.pan.value=pan;u=u.connect(p)}u.connect(mestre);s.start(n,Math.random()*2);s.stop(n+dur+.05)};
  const baque=(f,v,d)=>{if(!S.ok)return;const o=A.createOscillator(),e=g(v),n=A.currentTime;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(28,n+d);e.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(e).connect(mestre);o.start();o.stop(n+d)};
  S.trovao=(pan,dist)=>{const a=dist/340;if(dist<500)rajada('highpass',1400,.5,.4,.35,.003,pan,a);rajada('lowpass',260,.7,1.5-dist/1400,3.6,.04,pan,a,50);rajada('lowpass',120,.8,.9,5,.6,pan*.5,a+.5,40)};
  S.batida=f=>{const v=Math.min(1,f/14);baque(120,.7*v+.15,.25);rajada('bandpass',1700,.8,.5*v,.3,.002,0,0,500);rajada('highpass',3800,1,.22*v,.5,.002,0,.04)};
  S.susp=f=>{baque(75,Math.min(.8,f*.09),.2);rajada('lowpass',500,1,Math.min(.5,f*.05),.2)};
  S.marcha=u=>{baque(190,.13,.06);if(u>0)rajada('bandpass',3400,1.4,.12,.32,.01,0,.03,1200)};
  S.mergulho=v=>{rajada('lowpass',900,.7,.75*v,.7,.02,0,0,220);rajada('highpass',2400,.6,.3*v,.9,.03,0,.05);baque(62,.4*v,.22)};
  S.terra=()=>{rajada('lowpass',190,.8,1.5,3.4,.3,.4,0,60);rajada('bandpass',620,.6,.3,2.6,.3,.4,.2,250)};
  S.bip=f=>{if(!S.ok)return;const o=A.createOscillator(),e=g(.12),n=A.currentTime;o.type='square';o.frequency.value=f;e.gain.setValueAtTime(.12,n+.14);e.gain.linearRampToValueAtTime(0,n+.2);o.connect(e).connect(mestre);o.start();o.stop(n+.2)};
  S.pausar=p=>{if(!A)return;p?A.suspend():A.resume();};
  S.alternar=()=>{S.mudo=!S.mudo;if(S.ok)ir(mestre.gain,S.mudo?0:.8);};
  // cópia do som do jogo para a gravação
  let dst=null;S.fluxo=()=>{if(!S.ok||!A.createMediaStreamDestination)return null;if(!dst){dst=A.createMediaStreamDestination();S.saida.connect(dst)}return dst.stream};
  S.silencio=()=>{if(S.ok)for(const n of['mg','adg','rvg','tug','lama','agua'])ir(no[n].gain,0,.4)};
  return S}
