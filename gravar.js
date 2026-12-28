// Gravação de 30 s da corrida: imagem do jogo + placar + som, sem atrapalhar quem joga
function criarGravador(tela3d,S,dados,avisos){
  const DUR=30,G={on:false,t:0,blob:null};let rec=null,c=null,q=null,partes=[],ult=0,url=null,tipo='',baixar=null;
  const $=i=>document.getElementById(i);
  const formato=()=>['video/mp4;codecs=avc1.4D401F,mp4a.40.2','video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(f=>{try{return MediaRecorder.isTypeSupported(f)}catch(e){return false}});
  G.pode=()=>!!(window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream&&formato());
  const rotulo=()=>{const b=$('grav');b.classList.toggle('on',G.on);b.lastElementChild.textContent=G.on?Math.max(0,Math.ceil(DUR-G.t))+' s':G.blob?'VER VÍDEO':'GRAVAR'};
  G.iniciar=()=>{if(G.on)return;if(!G.pode()){avisos('Este navegador não grava vídeo');return}
    const w=tela3d.width,h=tela3d.height,k=1280/Math.max(w,h);c=document.createElement('canvas');c.width=Math.round(w*k/2)*2;c.height=Math.round(h*k/2)*2;q=c.getContext('2d',{alpha:false});q.drawImage(tela3d,0,0,c.width,c.height);
    const f=c.captureStream(30),a=S.fluxo&&S.fluxo();if(a)a.getAudioTracks().forEach(t=>f.addTrack(t));tipo=formato();partes=[];
    try{rec=new MediaRecorder(f,{mimeType:tipo,videoBitsPerSecond:9e6,audioBitsPerSecond:160000})}catch(e){try{rec=new MediaRecorder(f);tipo=rec.mimeType}catch(e2){avisos('Não consegui iniciar a gravação');return}}
    rec.ondataavailable=e=>{if(e.data&&e.data.size)partes.push(e.data)};
    rec.onstop=()=>{f.getVideoTracks().forEach(t=>t.stop());G.on=false;if(partes.length){G.blob=new Blob(partes,{type:tipo.split(';')[0]||'video/webm'});if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(G.blob);$('filme').src=url;$('vervideo').hidden=$('vervideo2').hidden=false;avisos('Vídeo pronto!')}rotulo()};
    G.blob=null;G.t=0;G.on=true;ult=performance.now();rec.start(1000);rotulo()};
  G.parar=()=>{if(G.on&&rec&&rec.state!='inactive')rec.stop()};
  G.pausar=p=>{if(!G.on||!rec)return;try{p?rec.state=='recording'&&rec.pause():rec.state=='paused'&&rec.resume()}catch(e){}ult=performance.now()};
  // chamada logo depois de cada quadro desenhado
  G.quadro=()=>{if(!G.on||!rec||rec.state!='recording')return;const n=performance.now();G.t+=(n-ult)/1000;ult=n;q.drawImage(tela3d,0,0,c.width,c.height);placar();rotulo();if(G.t>=DUR)G.parar()};
  function placar(){const d=dados();if(!d)return;const W=c.width,H=c.height,u=Math.min(W,H)/720,tx=(t,x,y,s,al='left',cor='#f3f1ec',it='')=>{q.font=`${it} 800 ${s*u}px "Barlow Condensed","Arial Narrow",Arial,sans-serif`;q.textAlign=al;q.lineWidth=5*u;q.strokeStyle='rgba(0,0,0,.55)';q.strokeText(t,x,y);q.fillStyle=cor;q.fillText(t,x,y)};
    q.save();q.lineJoin='round';q.textBaseline='alphabetic';
    tx(d.tempo,W/2,58*u,56,'center',d.pouco?'#ff5a4a':'#f3f1ec');q.fillStyle='rgba(255,255,255,.28)';q.fillRect(W/2-150*u,72*u,300*u,6*u);q.fillStyle='#f3f1ec';q.fillRect(W/2-150*u,72*u,300*u*d.prog,6*u);
    q.drawImage(d.mapa,18*u,16*u,120*u,185*u);tx(d.pos+'º',22*u,268*u,72,'left','#f3f1ec','italic');tx('/6',100*u,268*u,30,'left','#d8d6d0','italic');
    tx(d.marcha,W-215*u,H-44*u,52,'right','#ffcf4a','italic');tx(d.vel,W-100*u,H-44*u,92,'right','#f3f1ec','italic');tx('km/h',W-92*u,H-44*u,28);
    tx(TEMA.curto,W-24*u,44*u,30,'right','#f3f1ec','italic');if(d.nota)tx(d.nota,W/2,132*u,34,'center','#ffcf4a');if(d.grande)tx(d.grande,W/2,H*.46,130,'center','#f3f1ec','italic');q.restore()}
  // painel com a prévia
  G.abrir=()=>{if(!G.blob)return;$('video').hidden=false;$('msgv').textContent=(G.blob.size/1048576).toFixed(1).replace('.',',')+' MB · '+(/mp4/.test(G.blob.type)?'MP4':'WebM');const f=$('filme');f.currentTime=0;f.play().catch(()=>{})};
  $('fechav').onclick=()=>{$('filme').pause();$('video').hidden=true};$('vervideo').onclick=$('vervideo2').onclick=G.abrir;
  $('salvav').onclick=async()=>{if(!G.blob)return;const m=$('msgv'),nome=TEMA.curto.toLowerCase().replace(/ /g,'-')+'.'+(/mp4/.test(G.blob.type)?'mp4':'webm');if(!baixar){const a=document.createElement('a'),u=URL.createObjectURL(G.blob);a.href=u;a.download=nome;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);m.textContent='Vídeo salvo nos seus downloads: '+nome;return}
    try{await baixar.save({filename:nome,data:G.blob});m.textContent='Vídeo salvo: '+nome}catch(e){m.textContent=e&&e.code=='declined'?'Você cancelou. O vídeo continua aqui se quiser salvar.':e&&e.code=='rate_limited'?'Espere um instante e toque em salvar de novo.':'Não deu para salvar neste aplicativo. Abra o jogo no navegador do computador.'}};
  $('grav').addEventListener('click',()=>{$('grav').blur();if(G.on)G.parar();else if(G.blob)G.aoVer?G.aoVer():G.abrir();else G.iniciar()});
  $('novog').onclick=()=>{$('filme').pause();$('video').hidden=true;G.blob=null;$('vervideo').hidden=$('vervideo2').hidden=true;rotulo();G.aoNovo&&G.aoNovo()};
  rotulo();return G}
