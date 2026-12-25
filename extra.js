'use strict';
window.GAME_DATA.games.splice(0,0,
{id:'draw',name:'Desenho Maluco',emoji:'🎨',players:'2+ jogadores',min:2,kind:'classic',color:'#2ee8d7',dark:'#2553b5',rules:'O artista tem 90 segundos para desenhar sem escrever. Quem acertar primeiro e o artista ganham um ponto cada. Em um celular, mostre o desenho ao grupo e marque quem acertou.'},
{id:'emoji',name:'Batalha de Emojis',emoji:'😆',players:'2+ jogadores',min:2,kind:'classic',fast:true,color:'#ffb044',dark:'#e64475',rules:'Decifre o filme, a música ou a expressão em 45 segundos. O primeiro a acertar ganha 1 ponto. Em um celular, todos falam e o grupo marca o vencedor.'});
const portraits=['Raposa','Axolote','Panda','Juntaê','Leão','Gata','Sapo','Robô','Papagaio','Panda vermelho','Astronauta','Tubarão','Girassol','Guaxinim','Dragão','Abelha','Dinossauro','Alien','Pinguim','Coelha'];
function portrait(i=0){
 i=Number.isInteger(i)&&i>=0&&i<20?i:0;
 const col=i%4,row=Math.floor(i/4),size=[259,250,242,232,230][row];
 const x=[178,476,772,1069][col],y=[145,404,660,902,1137][row];
 return '<i class="portrait" aria-hidden="true" style="background-size:'+125400/size+'%;background-position:'+100*(x-size/2)/(1254-size)+'% '+100*(y-size/2)/(1254-size)+'%"></i>'
}
function myIcon(){return load('jt-avatar-'+(user?.id||'guest'),load('jt-avatar-guest',3))}
function pickIcon(selected,done){
 const dlg=document.createElement('dialog');dlg.className='jt-picker';
 dlg.innerHTML='<h2>Escolha seu avatar</h2><div class="faces">'+portraits.map((n,i)=>'<button aria-label="'+n+'" aria-pressed="'+(i===selected)+'">'+portrait(i)+'</button>').join('')+'</div><button class="ghost">Voltar</button>';
 document.body.append(dlg);dlg.showModal();dlg.onclose=()=>dlg.remove();
 dlg.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{dlg.close();if(i<20)done(i)})
}
let audioCtx,bank={},soundOn=localStorage.getItem('jt-sound')!=='off';
function playCue(id){
 if(!soundOn||!window.AudioContext)return;
 try{
 if(!audioCtx){audioCtx=new AudioContext();for(const n of ['tap','win','time'])bank[n]=fetch('assets-sfx-'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>audioCtx.decodeAudioData(b)).catch(()=>null)}
 if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
 bank[id].then(b=>{if(!b||!soundOn)return;const src=audioCtx.createBufferSource(),level=audioCtx.createGain();level.gain.value=id==='tap'?.24:.45;src.buffer=b;src.connect(level).connect(audioCtx.destination);src.start()});
 }catch{}
}
document.addEventListener('click',e=>{if(e.target.closest('button')&&!e.target.closest('#jtSound'))playCue('tap')},true);
function joinURL(code){return location.origin+location.pathname+'#sala='+encodeURIComponent(code)}
function qr(code){
 const q=new QRCode(-1,0);q.addData(joinURL(code));q.make();let n=q.getModuleCount(),path='';
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))path+='M'+x+' '+y+'h1v1h-1z';
 return '<svg class="qr" aria-label="QR Code para entrar na sala" viewBox="-4 -4 '+(n+8)+' '+(n+8)+'" shape-rendering="crispEdges"><rect x="-4" y="-4" width="100%" height="100%" fill="white"/><path fill="black" d="'+path+'"/></svg>';
}
function invite(code,screen){
 const msg='Bora jogar Juntaê? Entre na sala '+code+' pelo celular! '+joinURL(code);
 return '<div class="invite">'+qr(code)+'<a class="share" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text='+encodeURIComponent(msg)+'">Convidar pelo WhatsApp</a>'+
 (screen?'<details><summary>Conectar uma TV</summary><p>Abra o Juntaê na TV, escolha Modo TV e digite este código de tela.</p><strong>'+esc(screen)+'</strong><p>Use só em telas de confiança. O controle fica no celular.</p></details>':'')+'</div>'
}
const drawTopics='bicicleta,guarda-chuva,sorvete,foguete,sol,pizza,gato,elefante,abacaxi,praia,navio,castelo,avião,pipoca,árvore,cachorro,coração,estrela,óculos,violão,flor,sapo,abelha,tubarão,escada,borboleta,robô,relógio,bola de futebol,cavalo,pato,melancia,casa,banana,câmera,coroa,polvo,dragão,mochila,hambúrguer,cobra,telefone,carro,barco'.split(',');
const riddles=[
 ['Filme','🦁👑','O Rei Leão'],['Filme','🚢🧊💔','Titanic'],['Filme','🏠🎈👴','Up|Up altas aventuras'],['Filme','🐀👨‍🍳🇫🇷','Ratatouille'],['Filme','👽🚲🌕','ET|E T o extraterrestre'],['Filme','👻🚫','Os Caça-Fantasmas'],['Filme','🐼🥋','Kung Fu Panda'],['Filme','👠🎃🕛','Cinderela'],['Filme','🦖🏝️🚙','Jurassic Park|Parque dos dinossauros'],['Filme','🐟🔎🌊','Procurando Nemo'],
 ['Música','🌧️☔️🌧️','Chove Chuva'],['Música','🦋🦋','Borboletas'],['Música','🏠🌳🌾','Casa no campo'],['Música','✏️🎨🌞','Aquarela'],['Música','🚂💨','Trem Bala'],['Música','🌹💛','Rosa amarela'],['Música','☀️🌙','O Sol e a Lua'],['Música','🍍🖊️🍎🖊️','Pen Pineapple Apple Pen|PPAP'],['Música','🌊🐟🫧','Peixe Vivo'],['Música','🌙💎','Lua de cristal'],
 ['Expressão','🦶🍈','Enfiar o pé na jaca|Pé na jaca'],['Expressão','🐄➡️🌿','A vaca foi pro brejo|A vaca foi para o brejo'],['Expressão','🗣️💪','Falar pelos cotovelos'],['Expressão','🐊😭','Lágrimas de crocodilo'],['Expressão','💪🔧','Dar o braço a torcer'],['Expressão','🐎🌧️','Tirar o cavalo da chuva'],['Expressão','👁️🐟👁️🐈','Um olho no peixe e outro no gato'],['Expressão','👐🔥','Colocar a mão no fogo|Pôr a mão no fogo'],['Expressão','🧊🧊🔨','Quebrar o gelo'],['Expressão','🧠🌙','Cabeça na lua|Estar com a cabeça na lua']
];
const guessKey=x=>String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/^(o|a|os|as) /,'').replace(/[^a-z0-9]/g,'');
const correct=(word,x)=>word.split('|').some(w=>guessKey(w)===guessKey(x));
const ink=['#12204a','#f33754','#0d81f9','#12aa69','#ffad00','#993ed5','#fff'];
function board(writable){
 return '<canvas class="sketch" width="800" height="560" aria-label="Desenho da rodada"></canvas>'+(writable?'<div class="palette">'+ink.map((color,i)=>'<button aria-label="'+['Preto','Vermelho','Azul','Verde','Laranja','Roxo','Borracha'][i]+'" style="background:'+color+'" aria-pressed="'+!i+'">'+(i===6?'⌫':'')+'</button>').join('')+'<button class="clearInk">Limpar</button></div>':'');
}
function paint(canvas,lines){
 const g=canvas.getContext('2d');g.fillStyle='white';g.fillRect(0,0,800,560);g.lineCap=g.lineJoin='round';
 for(const l of lines){if(!Array.isArray(l)||l.length<3)continue;g.strokeStyle=ink[l[0]]||ink[0];g.lineWidth=l[0]===6?42:10;g.beginPath();g.moveTo(l[1],l[2]);g.lineTo(l[1]+.1,l[2]);for(let j=3;j+1<l.length;j+=2)g.lineTo(l[j],l[j+1]);g.stroke()}
}
function drawBoard(lines,sendLines){
 const c=$('.sketch');if(!c)return;
 paint(c,lines);if(!$('.palette'))return;
 let color=0,current=null,dirty=false;
 const post=()=>{dirty=true;if(!sendLines)return;if(c.pending)return;c.pending=setTimeout(()=>{c.pending=null;if(dirty&&c.isConnected){dirty=false;sendLines(lines)}},550)};
 $$('.palette button:not(.clearInk)').forEach((el,i)=>el.onclick=()=>{color=i;$$('.palette button').forEach(b=>b.setAttribute('aria-pressed',b===el))});
 $('.clearInk').onclick=()=>{current=null;lines.length=0;paint(c,lines);post()};
 const dot=e=>{if(!current)return;const b=c.getBoundingClientRect(),x=Math.round(800*(e.clientX-b.left)/b.width),y=Math.round(560*(e.clientY-b.top)/b.height);
 if(current.length>1&&Math.hypot(x-current.at(-2),y-current.at(-1))<6)return;
 if(lines.length>180||lines.reduce((n,l)=>n+l.length,0)>3500){current=null;toast('Quadro cheio. Toque em Limpar.');return}
 current.push(x,y);paint(c,lines);post()};
 c.style.touchAction='none';c.onpointerdown=e=>{if(current)return;c.setPointerCapture(e.pointerId);current=[color];lines.push(current);dot(e)};c.onpointermove=dot;c.onlostpointercapture=c.onpointercancel=()=>{current=null}
}
function couchGame(id){
 const s=gameState,p=current(),drawing=id==='draw',item=drawing?['Desenhe',null,chooseUnique(drawTopics)]:chooseUnique(riddles);
 const reveal=()=>{cleanTimers();setBody(round('RESPOSTA',item[2].split('|')[0])+'<p>Quem acertou primeiro?</p>'+controls(...s.players.filter(x=>!drawing||x!==p).map(x=>btn('correct'+s.players.indexOf(x),esc(x.name),'secondary')),btn('nobody','Ninguém','ghost')));
 function end(w){if(w){points(w,1);if(drawing)points(p,1)}recordRound();nextPlayer();finish(w?'Acertou!':'Fim da vez',w?w.name+(drawing?' e '+p.name+' ganharam 1 ponto cada.':' ganhou 1 ponto.'):'Ninguém pontuou.',()=>couchGame(id))}
 s.players.forEach((w,i)=>on('correct'+i,()=>end(w)));on('nobody',()=>end(null))};
 function go(){setBody((drawing?turn(p,'Desenhe sem escrever'):round(item[0],item[1]))+timerHTML+(drawing?board(true):'')+controls(btn('revealIt','Revelar resposta')));if(drawing)drawBoard([]);on('revealIt',reveal);countdown(drawing?90:45,reveal)}
 if(!drawing)return go();
 setBody(turn(p,'Artista')+round('SÓ PARA O ARTISTA','Esconda a tela')+controls(btn('seeWord','Ver palavra')));
 on('seeWord',()=>{setBody(round('MEMORIZE',item[2])+controls(btn('drawGo','Ocultar e desenhar')));on('drawGo',go)})
}
function homeExtras(){
 const update=()=>{
 $('#jtSound').textContent=soundOn?'Som ligado':'Sem som';
 $('#jtSound').setAttribute('aria-pressed',soundOn);
 $('#jtFace').innerHTML=portrait(myIcon())+' Avatar';
 };
 update();
 on('jtSound',()=>{soundOn=!soundOn;localStorage.setItem('jt-sound',soundOn?'on':'off');update();if(soundOn)playCue('tap')});
 on('jtFace',()=>pickIcon(myIcon(),i=>{save('jt-avatar-'+(user?.id||'guest'),i);update();toast('Avatar escolhido!')}));
 on('jtTV',tvPair);
}
function tvPair(){
 showModal('Modo TV','🌐','<div class="round-card"><span class="overline">TELA COMPARTILHADA</span><div class="prompt smallPrompt">Conecte sua sala</div><p>Crie a sala no celular. Em “Conectar uma TV”, veja o código de 12 caracteres e digite aqui.</p></div><form id="tvPair"><input class="textinput" id="tvPin" autocomplete="off" required maxlength="12" pattern="[A-Fa-f0-9]{12}" placeholder="Código de tela" aria-label="Código de tela"><p id="tvError" role="status"></p>'+controls(btn('tvConnect','Conectar TV'))+'</form>'+controls(btn('tvSim','Ver demonstração','secondary')));
 on('tvSim',()=>{closeModal();tvWatch(null,screenDemo())});
 const f=$('#tvPair');f.onsubmit=async e=>{
 e.preventDefault();const key=val('tvPin').trim().toUpperCase();$('#tvConnect').disabled=true;
 try{await window.authStart;if(!supa)await initAuth();const {data,error}=await supa.rpc('junta_screen',{p_key:key});if(error)throw Error('Falha de conexão. Tente novamente.');if(!data)throw Error('Código de TV inválido ou sala encerrada.');if(f.isConnected&&modal.open){closeModal();tvWatch(key,data)}}
 catch(err){if(f.isConnected){$('#tvError').textContent=err.message;$('#tvConnect').disabled=false}}
 };
}
function screenDemo(){
 const now=Date.now(),players=['Você','Lucas','Maria','Pedro'].map((name,i)=>({name,avatar:[myIcon(),5,7,12][i],points:[4,3,5,2][i]}));
 return {phase:'play',game:'emoji',prompt:'🦁 👑',round:1,now,deadline:now+9000,players};
}
function tvWatch(key,data){
 const screen=document.createElement('section');screen.className='jtScreen';document.body.append(screen);document.querySelectorAll('body>header,body>.shell,body>.mobile-nav').forEach(el=>el.inert=true);
 screen.innerHTML='<header><img src="assets-juntae.webp" alt="Juntaê"><b id="tvStatus">● AO VIVO</b><button class="ghost" id="tvExit">Sair da TV</button></header><main><article id="tvStage"></article><aside><h2>Ranking</h2><div id="tvList"></div></aside></main>';
 let prev='',offset=0,busy=false,seenWin='',stage=$('#tvStage');
 const tick=()=>{const t=Date.now()+offset;if($('#tvTime'))$('#tvTime').textContent=Math.max(0,Math.ceil((data.deadline-t)/1000));if($('#tvQuestion'))$('#tvQuestion').textContent=data.startsAt>t?'Prepare-se…':data.prompt||'Aguarde';if($('#tvTime'))$('#tvTime').hidden=data.startsAt>t};
 function show(d){
 data=d;offset=d.now-Date.now();const hash=JSON.stringify({...d,now:0});if(prev===hash)return;prev=hash;
 const lobby=d.phase==='lobby',done=d.phase==='result';
 const game=D.games.find(g=>g.id===d.game);
 $('#tvList').innerHTML=[...(d.players||[])].sort((a,b)=>b.points-a.points).map((p,i)=>'<div><b>'+(i+1)+'</b>'+portrait(p.avatar)+'<span>'+esc(p.name)+'</span><strong>'+esc(p.points)+'</strong></div>').join('');
 stage.classList.toggle('celebrate',done);
 stage.innerHTML=lobby?'<h2>Entre pelo celular</h2>'+qr(d.code)+'<h1>'+esc(d.code)+'</h1>':
 '<h2>'+esc(game?.name)+' · Rodada '+esc(d.round)+'</h2>'+(done?'<div class="trophy"><i class="glyph cup"></i></div>':'<h3>'+(d.game==='emoji'||d.game==='stop'?'Todos jogam':'Vez de '+esc(d.turn))+'</h3>')+'<h1 id="tvQuestion"></h1>'+(d.deadline?'<b id="tvTime"></b>':'')+(d.lines&&!done?board(false):'')+'<p>'+esc(d.detail||d.categories?.join(' • ')||'')+'</p>';
 tick();if(d.lines&&!done)paint(stage.querySelector('canvas'),d.lines);
 if(done&&seenWin!==d.round){seenWin=d.round;playCue('win')}
 }
 if(!key)$('#tvStatus').textContent='DEMONSTRAÇÃO';
 show(data);let clock=setInterval(tick,100),pollTV=setInterval(async()=>{
 if(!key){
   if(data.phase==='play'&&Date.now()>=data.deadline){
    data.players[1].points++;show({...data,phase:'result',prompt:'Lucas acertou!',detail:'O Rei Leão · +1 ponto',now:Date.now(),deadline:null})
   }else if(data.phase==='result'&&Date.now()-data.now>6000){const next=screenDemo();next.round=data.round+1;show(next)}
   return
 }
 if(busy)return;busy=true;
 try{const {data:d,error}=await supa.rpc('junta_screen',{p_key:key});if(!screen.isConnected)return;if(error)throw error;
 if(!d){stage.textContent='Sala encerrada';$('#tvList').textContent='';$('#tvStatus').textContent='FIM';clearInterval(pollTV);clearInterval(clock);return}
 $('#tvStatus').textContent='● AO VIVO';show(d)
 }catch{if(screen.isConnected)$('#tvStatus').textContent='Reconectando…'}finally{busy=false}
 },1000);
 on('tvExit',()=>{clearInterval(clock);clearInterval(pollTV);screen.remove();document.querySelectorAll('body>header,body>.shell,body>.mobile-nav').forEach(el=>el.inert=false)})
}
function packInk(lines){return lines.map(l=>l.map(n=>String.fromCharCode(128+Math.max(0,Math.min(n,800)))).join('')).join('|')}
function unpackInk(v){
 if(typeof v!=='string'||v.length>3800)return [];
 return v.split('|').map(x=>Array.from(x,t=>t.charCodeAt(0)-128)).filter(l=>l.length>=3&&l.length%2===1&&l[0]<7&&l.every(n=>n>=0&&n<=800))
}
