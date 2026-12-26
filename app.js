'use strict';
const D=window.GAME_DATA, $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rand=a=>a[Math.floor(Math.random()*a.length)], shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
const colors=['#ffcf59','#64dfc1','#ff8aa6','#a58bff','#6fb7ff','#f78758','#a9eb78','#e8a8ff'];
function load(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
let group=load('ff-group-v1',[]);if(!Array.isArray(group))group=[];group=group.filter(p=>p&&typeof p.name==='string'&&typeof p.id==='string').slice(0,20);
let score=load('ff-score-v1',{}),page='home',filter='all',activeGame=null,gameState=null,user=null,supa=null,authReady=false,authLoading=false,clockJobs=[],generation=0,toastTimeout;
let localRounds=load('ff-rounds-v1',0);
const modal=$('#modal'), body=$('#modalBody');
function persist(){save('ff-group-v1',group);save('ff-score-v1',score);save('ff-rounds-v1',localRounds);$('#playerCount').textContent=group.length}
function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>$('#toast').classList.remove('show'),2300)}
function cleanTimers(){generation++;for(const job of clockJobs){clearInterval(job);clearTimeout(job)}clockJobs=[]}
function later(fn,ms){const g=generation;let id=setTimeout(()=>{if(g===generation)fn()},ms);clockJobs.push(id);return id}
function countdown(seconds,onEnd,show=true){const end=performance.now()+seconds*1000,g=generation;let id;const tick=()=>{if(g!==generation)return;let n=Math.max(0,end-performance.now());if(show){let el=$('#time');if(el)el.textContent=Math.ceil(n/1000);let bar=$('#progress');if(bar)bar.style.width=(n/(seconds*1000)*100)+'%'}if(n<=0){clearInterval(id);playCue('time');onEnd()}};id=setInterval(tick,75);clockJobs.push(id);tick();return id}
function setBody(html){
 const s=gameState;
 const active=s?.admin && !/id="(againGame|againStop|nextMime)"/.test(html);
 body.innerHTML=(active?'<section class="admin-tools" id="localAdmin"></section>':'')+html+(active?controls(btn('voidLocal','Anular rodada','admin-cancel')):'');
 if(active){
  localAdminControls(s);
  on('voidLocal',()=>{cleanTimers();if(s.before){score={...s.before.scores};s.teamScores=s.before.teams;s.i=s.before.i;persist()}finish('Rodada anulada','Nenhum ponto nesta rodada.',()=>runGame(activeGame.id))});
 }
}
function showModal(title,icon,html){cleanTimers();$('#modalTitle').textContent=title;const artIndex=D.games.findIndex(g=>g.name===title);$('#modalIcon').innerHTML=artIndex>=0?'<i class="art" data-art="'+D.games[artIndex].id+'"></i>':'<i class="glyph '+(icon==='🌐'?'globe':icon==='🏆'?'cup':icon==='👥'?'users':'person')+'"></i>';setBody(html);if(!modal.open)modal.showModal();modal.scrollTop=0}
function closeModal(){cleanTimers();activeGame=null;gameState=null;if(modal.open)modal.close()}
modal.addEventListener('cancel',e=>{e.preventDefault();closeModal()});modal.addEventListener('close',()=>{cleanTimers();activeGame=null;gameState=null})
$('#closeModal').onclick=closeModal;
function btn(id,label,style='primary'){return '<button class="'+style+'" id="'+id+'">'+(label==='Aceitar'?'<i class="glyph check"></i>':label==='Recusar'?'<i class="glyph cross"></i>':'')+label+'</button>'}
function on(id,fn){const el=$('#'+id);if(el)el.onclick=fn}
function val(id){return $('#'+id)?.value}
function input(id,label,type='text',placeholder='',extra=''){return '<label class="field" for="'+id+'">'+label+'<input id="'+id+'" type="'+type+'" placeholder="'+esc(placeholder)+'" '+extra+'></label>'}
// The training room uses M. Each category carries a matching sample answer.
const topics41=[
 ['Minha sogra é…','Maravilhosa'],['Animal','Macaco'],['Objeto','Mesa'],['Parte do corpo humano','Mão'],
 ['Artista','Marisa Monte'],['Filme','Matrix'],['Novela','Mulheres de Areia'],['Desenho animado','Mundo Bita'],
 ['País','México'],['Time de futebol / seleção','Marrocos'],['Nome','Marina'],['Cidade','Manaus'],
 ['Fruta','Manga'],['Comida','Macarrão'],['Profissão','Médico'],['Cor','Marrom'],
 ['Série','Manifest'],['Marca','Motorola'],['Estado brasileiro','Maranhão'],['Bebida','Mate'],
 ['Esporte','Motocross'],['Meio de transporte','Moto'],['Roupa / acessório','Meia'],['Música','Metamorfose Ambulante'],
 ['Instrumento musical','Maracá'],['Flor / planta','Margarida'],['Personagem','Mônica'],['Carro','Mustang'],
 ['Doce','Mousse'],['Algo que tem na escola','Mochila'],['Verbo','Mergulhar'],['Lugar','Museu']
];
D.stop=topics41.map(([label])=>label);
function cleanStop41(list){
 return [...new Set(Array.isArray(list)?list:[])].filter(x=>D.stop.includes(x)).slice(0,15)
}
function chooseStop41(list){
 const picked=cleanStop41(list);return picked.length?picked:shuffle(D.stop).slice(0,5)
}
function readStop41(){return $$('[data-stop41][aria-pressed=true]').map(b=>D.stop[+b.dataset.stop41])}
function countStop41(n){return n?n+' de 15 selecionadas':'Sorteio de 5 categorias'}
function picker41(list=[]){
 const picked=cleanStop41(list);
 return '<details class="pick41"><summary>Escolher categorias <span id="count41" aria-live="polite">'+countStop41(picked.length)+'</span></summary><p>Marque até 15. Sem marcações, o jogo sorteia 5.</p><button type="button" id="reset41">Limpar e usar sorteio</button><div>'+D.stop.map((x,i)=>'<button type="button" data-stop41="'+i+'" aria-pressed="'+picked.includes(x)+'">'+esc(x)+'</button>').join('')+'</div></details>'
}
body.addEventListener('click',e=>{
 const b=e.target.closest('[data-stop41],#reset41');if(!b)return;
 if(b.id==='reset41')$$('[data-stop41]').forEach(x=>x.setAttribute('aria-pressed','false'));
 else{
  const enable=b.getAttribute('aria-pressed')!=='true';
  if(enable&&readStop41().length>=15){toast('Máximo de 15. Desmarque uma para trocar.');return}
  b.setAttribute('aria-pressed',String(enable))
 }
 $('#count41').textContent=countStop41(readStop41().length)
});
const blindRange38=Array.from({length:300},(_,i)=>i+1);
function goal38(x){return Math.min(300,Math.max(1,Math.round(Number(x)||10)))}
function goalLabel38(x){
 const m=Math.floor(x/60),s=x%60;
 return (m?m+' min':'')+(m&&s?' ':'')+(s?s+' s':'')
}
function distance45(t,target){return Math.abs(Math.round(t*100)-Math.round(target*100))}
function time38(seconds){
 const cs=Math.round(seconds*100);
 return cs<6000?(cs/100).toFixed(2).replace('.',',')+' s':Math.floor(cs/6000)+':'+String(Math.floor(cs/100)%60).padStart(2,'0')+','+String(cs%100).padStart(2,'0')
}
function blindSeconds38(m,s){
 const choices=blindRange38.slice(0,60).map(n=>n-1).filter(n=>m===5?n===0:m>0||n!==0);
 return choices.map(n=>'<option value="'+n+'" '+(s===n?'selected':'')+'>'+String(n).padStart(2,'0')+' s</option>').join('')
}
function blindPicker38(v){
 const n=goal38(v),m=Math.floor(n/60);
 return '<div class="target38"><strong>Tempo-alvo · 1 s a 5 min</strong>'+select('minutes38','Minutos',[0,1,2,3,4,5].map(n=>[n,n+' min']),m)+'<label class="field" for="seconds38">Segundos<select id="seconds38" '+(m===5?'disabled':'')+'>'+blindSeconds38(m,n%60)+'</select></label></div>'
}
function readGoal38(){return $('#minutes38')?goal38(Number(val('minutes38'))*60+Number(val('seconds38'))):10}
body.addEventListener('change',e=>{
 if(e.target.id!=='minutes38')return;
 const m=Number(e.target.value),el=$('#seconds38');
 el.innerHTML=blindSeconds38(m,m===5?0:Math.max(m?0:1,Number(el.value)));el.disabled=m===5
});
const lightningSeconds=[5,8,12,15,20,25,30];
function lightningPicker(id,selected=5){
 return select(id,'Tempo por jogador',lightningSeconds.map(n=>[n,n+' segundos']),selected)
}
function select(id,label,values,selected){return '<label class="field" for="'+id+'">'+label+'<select id="'+id+'">'+values.map(v=>{let a=Array.isArray(v)?v:[v,v];return '<option value="'+esc(a[0])+'" '+(String(a[0])===String(selected)?'selected':'')+'>'+esc(a[1])+'</option>'}).join('')+'</select></label>'}
function playerColor(p){return colors[(Number(p?.color)||0)%colors.length]}
function playerLabel(p){return '<span class="player-name">'+portrait(p.avatar??group.indexOf(p))+'<b>'+esc(p.name)+'</b></span>'}
function turn(p,detail=''){return '<div class="turn"><span><i class="glyph person"></i> '+esc(p?.name||'Jogador')+'</span><span>'+esc(detail)+'</span></div>'}
function round(label,prompt,suffix='',small=false){return '<div class="round-card"><span class="overline">'+esc(label)+'</span><div class="prompt '+(small?'smallPrompt':'')+'">'+esc(prompt)+'</div>'+suffix+'</div>'}
const controls=(...items)=>'<div class="controls">'+items.join('')+'</div>';
const timerHTML='<div class="timer" id="time">–</div><div class="timerbar"><div id="progress"></div></div>';
function points(p,n){if(!p||!n)return;playCue('point');score[p.id]=(Number(score[p.id])||0)+n;persist()}
function recordRound(){localRounds++;persist()}
function addPlayer(name){name=name.trim();if(!name||name.length>25){toast('Digite um nome de até 25 caracteres.');return false}if(group.length>=20){toast('O grupo pode ter até 20 pessoas.');return false}if(group.some(p=>p.name.toLowerCase()===name.toLowerCase())){toast('Esse nome já está no grupo.');return false}const id=globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);group.push({id,name,avatar:group.length,color:group.length%colors.length});persist();return true}
function playerManager(htmlId='otherPage',resume=null){const target=$('#'+htmlId);target.innerHTML='<div class="page-card"><h2><i class="glyph users"></i>Seu grupo</h2><p>Toque no avatar para trocar. Adicione quem vai jogar neste celular.</p><form id="addPlayer" class="add-row"><input class="textinput" id="newPlayer" placeholder="Nome do jogador" maxlength="25" required><button class="primary" type="submit">Adicionar</button></form><div class="player-list">'+(group.length?group.map(p=>'<div class="player-row"><span class="player-name"><button class="chooseFace" data-avatar="'+esc(p.id)+'" aria-label="Avatar de '+esc(p.name)+'">'+portrait(p.avatar??group.indexOf(p))+'</button><b>'+esc(p.name)+'</b></span><button class="icon-btn" data-remove="'+esc(p.id)+'" aria-label="Remover '+esc(p.name)+'">×</button></div>').join(''):'<div class="notice">Nenhum jogador adicionado. Monte um grupo ou use nomes rápidos.</div>')+'</div>'+controls(btn('quickPlayers','Criar 4 jogadores','secondary'),resume?btn('resumeGame','Continuar'):btn('goGames','Escolher jogo'))+'</div>';
$$('[data-avatar]').forEach(b=>b.onclick=()=>{const p=group.find(x=>x.id===b.dataset.avatar);pickIcon(p.avatar??group.indexOf(p),i=>{p.avatar=i;persist();b.innerHTML=portrait(i)})});$('#addPlayer').onsubmit=e=>{e.preventDefault();if(addPlayer(val('newPlayer'))){playerManager(htmlId,resume);$('#newPlayer').focus()}};$$('[data-remove]').forEach(b=>b.onclick=()=>{group=group.filter(p=>p.id!==b.dataset.remove);persist();playerManager(htmlId,resume)});on('quickPlayers',()=>{for(let i=1;i<=4;i++){if(group.length>=20)break;if(!group.some(p=>p.name==='Jogador '+i))addPlayer('Jogador '+i)}playerManager(htmlId,resume)});if(resume)on('resumeGame',resume);else on('goGames',()=>navigate('games'))}
function scoreboard(){const ranked=[...group].sort((a,b)=>(Number(score[b.id])||0)-(Number(score[a.id])||0));$('#otherPage').innerHTML='<div class="page-card"><h2><i class="glyph cup"></i> Placar da festa</h2><p>'+localRounds+' rodada(s) finalizada(s). Pontos acumulados neste dispositivo.</p><div class="score-list">'+(ranked.length?ranked.map((p,i)=>'<div class="score-row"><span class="player-name"><b>'+(i<3?'<i class="place26 place'+i+'">'+(i+1)+'</i>':String(i+1)+'.')+'</b>'+playerLabel(p)+'</span><span class="score-value">'+(Number(score[p.id])||0)+' pts</span></div>').join(''):'<div class="notice">Crie um grupo e jogue para preencher o placar.</div>')+'</div>'+controls(btn('resetScore','Zerar placar','ghost'),btn('playMore','Jogar'))+'</div>';
on('resetScore',()=>{showModal('Zerar placar','🏆','<p>Deseja zerar todos os pontos e rodadas deste dispositivo?</p>'+controls(btn('cancelReset','Cancelar','ghost'),btn('confirmReset','Zerar','danger')));on('cancelReset',closeModal);on('confirmReset',()=>{score={};localRounds=0;persist();closeModal();scoreboard()})});on('playMore',()=>navigate('games'))}
function renderGames(){const list=D.games.filter(g=>filter==='all'||(filter==='quick'?g.fast:g.kind===filter));$('#gameGrid').innerHTML=list.map(g=>{return '<button class="game-card" data-game="'+g.id+'" style="--card:'+g.color+';--carddark:'+g.dark+'"><div class="card-art"><span class="player-badge"><i class="glyph users"></i>'+g.min+'+</span><i class="art" data-art="'+g.id+'"></i></div><div class="card-body"><h3>'+esc(g.name)+'</h3><i class="start-icon"></i></div></button>'}).join('');$$('[data-game]').forEach(b=>b.onclick=()=>setupGame(b.dataset.game));$$('[data-filter]').forEach(b=>b.classList.toggle('active',b.dataset.filter===filter))}
function navigate(p){page=p;$$('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===p));let gamePages=['home','games','party','quick'].includes(p);$('#homeTop').classList.toggle('hidden',p!=='home');$('#gameSection').classList.toggle('hidden',!gamePages);$('#otherPage').classList.toggle('hidden',gamePages);$('#categoryHeader').classList.toggle('hidden',p==='home');if(gamePages){filter=p==='party'?'party':p==='quick'?'quick':'all';$('#categoryTitle').textContent=({games:'Todos os jogos',party:'Jogos para beber',quick:'Rodadas rápidas'})[p]||'';renderGames()}else if(p==='players')playerManager();else if(p==='scores')scoreboard();$('.shell').scrollTo({top:0,behavior:'auto'})}
$$('[data-page]').forEach(b=>b.onclick=()=>navigate(b.dataset.page));$('#showAll').onclick=()=>setupGame(rand(D.games.filter(g=>filter==='all'||(filter==='quick'?g.fast:g.kind===filter))).id);$('#brand').onclick=()=>navigate('home');$('#playerBtn').onclick=()=>navigate('players');$('#randomBtn').onclick=()=>navigate('games');$$('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;renderGames()});
function setupGame(id){const g=D.games.find(x=>x.id===id);if(!g)return;activeGame=g;gameState=null;
if(group.length<g.min){showModal(g.name,g.emoji,'<p>'+esc(g.rules)+'</p><div class="notice">Este jogo precisa de pelo menos '+g.min+' jogador(es). Monte seu grupo abaixo.</div><div id="groupSetup"></div>');playerManager('groupSetup',()=>{if(group.length>=g.min)setupGame(id);else toast('Adicione pelo menos '+g.min+' jogadores.')});return}
let opts='';if(id==='truth')opts=select('level','Nível',[['leve','Leve'],['medio','Médio'],['intenso','Intenso']], 'leve');
if(id==='who'||id==='mime'){opts=select('category','Categoria',['Todas',...Object.keys(D.words)],'Todas')+select('duration','Tempo por rodada',[[30,'30 segundos'],[60,'60 segundos'],[90,'90 segundos']],60)}
if(id==='stop')opts=select('duration','Tempo da rodada',[[60,'1 minuto'],[90,'1 minuto e 30 segundos'],[120,'2 minutos']],90)+picker41();
if(id==='blind')opts=blindPicker38(load('jt-prefs',{}).blind);
if(id==='lightning')opts=lightningPicker('duration');
if(id==='cards')opts=deckPicker('deckSize',group.length);
if(id==='bomb')opts=select('duration','Duração máxima (secreta)',[[20,'Curta · até 20s'],[40,'Normal · até 40s'],[60,'Longa · até 60s']],40);
if(id==='draw')opts=setup37();if(id==='emoji'){const [,label,values,def]=localOptions[id];opts=select('duration',label,values.map(v=>[v,v+' segundos']),def)}
opts+=adminPicker(g,group);showModal(g.name,g.emoji,guide(g)+(opts?'<details class="adjust" '+(['cards','draw','blind','stop'].includes(id)?'open':'')+'><summary>Ajustes da partida</summary><div class="setup">'+opts+'</div></details>':'')+'<div class="turn"><span><i class="glyph users"></i> '+group.length+' no grupo</span><span>'+esc(g.players)+'</span></div>'+(g.kind==='party'?'<div class="hint">Penalidades são simbólicas: pontos, ou uma brincadeira voluntária. Bebidas nunca são obrigatórias.</div>':'')+controls(btn('editGroup','Editar grupo','ghost'),btn('startGame','COMEÇAR')));
if(localOptions[id]){
 const el=$('#'+localOptions[id][0]),v=load('jt-prefs',{})[id];
 if(el&&Array.from(el.options).some(o=>o.value===String(v)))el.value=v
}
on('editGroup',()=>{showModal('Seu grupo','👥','<div id="groupSetup"></div>');playerManager('groupSetup',()=>setupGame(id))});on('startGame',()=>{const settings=id==='draw'?prefs37():{topics41:id==='stop'?readStop41():[],level:val('level'),category:val('category'),duration:Number(val('duration')),target:readGoal38(),deckSize:Number(val('deckSize'))};gameState={admin:group.find(p=>p.id===val('fixedAdmin')),players:[...group],i:0,settings,used:[]};runGame(id)})}
function word(){const c=gameState.settings.category;return chooseUnique(c==='Todas'||!c?Object.values(D.words).flat():D.words[c])}
function current(){return gameState.players[gameState.i%gameState.players.length]}
function nextPlayer(){gameState.i=(gameState.i+1)%gameState.players.length}
function finish(title,details,again){playCue(/boom|explod/i.test(title)?'boom':/incorreta|errou|anulada|ninguém|fim da vez/i.test(title)?'miss':'win');cleanTimers();setBody(round('RESULTADO',title,'<p>'+esc(details)+'</p>',true)+controls(btn('backGame','Voltar','ghost'),btn('againGame','Jogar novamente')));on('backGame',()=>setupGame(activeGame.id));on('againGame',again||(()=>setupGame(activeGame.id)))}
function runGame(id){if(id==='friends')return friendshipLocal();if(id==="draw")return local37();if(id==="emoji")return couchGame(id);if(id==="five"||id==="lightning"||gameState.admin&&["who","truth","mime","bomb"].includes(id)){gameState.redrawSheet=null;if(id==="bomb")return localBomb();if(id==="lightning")return localLightning();if(id==="who"||id==="mime")return localTimed(id==="mime");return localLap(id)}({truth:truthGame,who:whoGame,impostor:impostorGame,mime:mimeGame,stop:stopGame,bomb:bombGame,cards:cardsGame,memory:memoryGame,blind:blindGame})[id]()}
function truthGame(){checkpoint();const p=current();setBody(turn(p,'Rodada de '+gameState.settings.level)+round('Sua vez','Verdade ou Desafio?','<p>Escolha uma opção.</p>')+controls(btn('truth','VERDADE','secondary'),btn('dare','DESAFIO')));function draw(type){const pmt=chooseUnique(D.truth[gameState.settings.level][type]);setBody(turn(p,type==='truth'?'Verdade':'Desafio')+round(type==='truth'?'RESPONDA':'DESAFIO',pmt,'',true)+localJudge(p)+localDecision('skipTruth','doneTruth','Pular','Concluído')+(gameState.admin?controls(btn('passTruth','Pular','ghost')):''));joker(p,()=>draw(type));on('skipTruth',()=>{recordRound();nextPlayer();truthGame()});on('passTruth',()=>$('#skipTruth').click());on('doneTruth',()=>{points(p,1);recordRound();nextPlayer();truthGame()})}on('truth',()=>draw('truth'));on('dare',()=>draw('dare'))}
function whoGame(){checkpoint();let p=current(),n=0;setBody(turn(p,'Adivinhador')+round('PREPARE-SE','Celular na testa!','<p>Não olhe a tela. Seus amigos devem ver a palavra.</p>',true)+controls(btn('goWho','Iniciar rodada')));on('goWho',()=>{cleanTimers();const end=performance.now()+gameState.settings.duration*1000;const g=generation;function render(){setBody(turn(p,'Acertos: '+n)+round('DÊ DICAS',word())+timerHTML+localJudge(p)+localDecision('skipWho','correctWho','Pular','Acertou'));on('skipWho',render);on('correctWho',()=>{n++;points(p,1);render()});tick()}function done(){recordRound();finish('Tempo esgotado!',p.name+' acertou '+n+' palavra(s).',()=>{nextPlayer();whoGame()})}function tick(){if(g!==generation)return;let rem=Math.max(0,end-performance.now());if($('#time'))$('#time').textContent=Math.ceil(rem/1000);if($('#progress'))$('#progress').style.width=(rem/(gameState.settings.duration*1000)*100)+'%';if(rem<=0)done()}render();clockJobs.push(setInterval(tick,100))})}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)$('#hideRole43')?.click()
});
function impostorGame(){const s=gameState;s.secret=chooseUnique(D.secret);s.impostor=Math.floor(Math.random()*s.players.length);let n=0;function reveal(){setBody(turn(s.players[n],(n+1)+' / '+s.players.length)+ '<div class="secret-cover"><div><b><i class="glyph lock"></i> Segredo de '+esc(s.players[n].name)+'</b><p>Somente você pode olhar.</p></div></div>'+controls(btn('revealSecret','REVELAR MEU PAPEL')));on('revealSecret',()=>{setBody(round(n===s.impostor?'VOCÊ É':'SUA PALAVRA',n===s.impostor?'O IMPOSTOR':s.secret,n===s.impostor?hintPanel(secretHint(s.secret)):'<p>Dê dicas discretas, sem dizer a palavra.</p>')+controls(btn('hideSecret','Esconder e passar'),btn('hideRole43','Ocultar','ghost')));on('hideRole43',reveal);on('hideSecret',()=>{n++;if(n<s.players.length)reveal();else discuss()})})}function discuss(){setBody(round('DISCUSSÃO','Quem é o impostor?','<p>Cada pessoa dá uma pista. Depois, passem o celular para votar em segredo. Em caso de empate, o impostor vence.</p>',true)+controls(btn('startVote','Abrir votação')));on('startVote',()=>secretVotes34(s))}reveal()}

function mimeGame(){checkpoint();const s=gameState;if(!s.teamScores)s.teamScores=[0,0];const team=s.i%2,participants=s.players.filter((_,i)=>i%2===team);let p=participants[Math.floor(s.i/2)%participants.length],n=0;
const scoreboardHTML=()=>'<div class="teams"><div class="team">Equipe A<b>'+s.teamScores[0]+'</b></div><div class="team">Equipe B<b>'+s.teamScores[1]+'</b></div></div>';
setBody(scoreboardHTML()+turn(p,'Equipe '+(team?'B':'A'))+round('PREPARE-SE','Hora da mímica!', '<p>O jogador da vez deve olhar a palavra em segredo.</p>',true)+controls(btn('startMime','Iniciar rodada')));on('startMime',()=>{cleanTimers();let end=performance.now()+s.settings.duration*1000,g=generation;function show(){setBody(scoreboardHTML()+turn(p,'Equipe '+(team?'B':'A'))+round('SUA MÍMICA',word())+timerHTML+localJudge(p,participants)+localDecision('skipMime','correctMime','Pular','Acertou'));on('skipMime',show);on('correctMime',()=>{n++;s.teamScores[team]++;participants.forEach(x=>points(x,1));show()});tick()}function done(){cleanTimers();recordRound();setBody(scoreboardHTML()+round('RESULTADO',n+' acerto(s)','<p>Equipe '+(team?'B':'A')+' ganhou '+n+' ponto(s).</p>')+controls(btn('endMime','Encerrar','ghost'),btn('nextMime','Próxima equipe')));on('endMime',()=>finish('Fim da mímica','Equipe A: '+s.teamScores[0]+' · Equipe B: '+s.teamScores[1]));on('nextMime',()=>{s.i++;mimeGame()})}function tick(){if(g!==generation)return;let rem=Math.max(0,end-performance.now());if($('#time'))$('#time').textContent=Math.ceil(rem/1000);if($('#progress'))$('#progress').style.width=(rem/(s.settings.duration*1000)*100)+'%';if(rem<=0)done()}show();clockJobs.push(setInterval(tick,100))})}
function stopPanel42(letter,cats,duration,running=false){
 const total=cats.length;
 return '<section class="stop42"><div class="sign42"><strong aria-label="Letra '+esc(letter)+'">'+esc(letter)+'</strong><div><b>LETRA SORTEADA</b><span>'+total+(total===1?' categoria':' categorias')+'</span></div>'+(running?timerHTML:'<div class="limit42">'+Number(duration)+' s</div>')+'</div>'+
 '<ol class="topics42'+(total>5?' many42':'')+'" tabindex="0" aria-label="Categorias da rodada">'+cats.map((cat,i)=>'<li><span aria-hidden="true">'+(i+1)+'</span>'+esc(cat)+'</li>').join('')+'</ol>'+
 '<div class="note42">Anotem as respostas no papel ou em outro celular.</div></section>'+
 controls(running?btn('stopNow','STOP!','danger'):btn('startStop','Começar cronômetro'))
}
function stopGame(){checkpoint();const s=gameState,letter=chooseUnique('ABCDEFGHIJKLMNOPRSTUV'.split('')),cats=chooseStop41(s.settings.topics41);function showStop(running){setBody(stopPanel42(letter,cats,s.settings.duration,running));modal.scrollTop=0}showStop(false);on('startStop',()=>{showStop(true);let ended=false;const tally=()=>{if(ended)return;ended=true;cleanTimers();let idx=0,results=[];function form(){const p=s.players[idx];setBody(turn(p,'Pontuação '+(idx+1)+' / '+s.players.length)+localJudge(p) +'<p>Digite as respostas válidas. Deixe as demais em branco.</p><form id="stopForm">'+cats.map((cat,i)=>'<label class="field">'+esc(cat)+'<input id="ans'+i+'" placeholder="'+letter+'…" maxlength="60"></label>').join('')+controls('<button class="primary">Confirmar</button>')+'</form>');
$('#stopForm').onsubmit=e=>{e.preventDefault();results.push({player:p,name:p.name,answers:cats.map((_,i)=>val('ans'+i).trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/\s+/g,' '))});idx++;if(idx<s.players.length)form();else{for(const r of results)r.total=r.answers.reduce((n,v,i)=>n+(!v.startsWith(letter)?0:results.some(o=>o!==r&&o.answers[i]===v)?5:10),0);if(results[0]?.player)results.forEach(x=>points(x.player,x.total));recordRound();results.sort((a,b)=>b.total-a.total);setBody(round('RESULTADO',results[0].total+' pts',results[0].total?'<p>Maior pontuação: '+esc(results.filter(x=>x.total===results[0].total).map(x=>x.name).join(', '))+'</p>':'<p>Ninguém pontuou.</p>')+'<div class="score-list">'+results.map(x=>'<div class="score-row"><b>'+esc(x.name)+'</b><span class="score-value">'+x.total+'</span></div>').join('')+'</div>'+controls(btn('againStop','Jogar novamente')));on('againStop',stopGame)}}}form()};countdown(s.settings.duration,tally);on('stopNow',tally)})}
function bombGame(){checkpoint();const s=gameState;s.i=0;setBody(turn(current(),'Preparem-se')+'<div class="round-card bomb-stage"><div class="bomb-idle">💣</div><div class="prompt">A bomba está armada!</div><p>Responda e passe para a próxima pessoa.</p></div>'+controls(btn('armBomb','ARMAR BOMBA','danger')));on('armBomb',()=>{cleanTimers();const max=s.settings.duration,min=Math.floor(max*.4),time=min+Math.random()*(max-min),fuse={ms:time*1000,end:performance.now()+time*1000};let ended=false;function render(){setBody(turn(current(),'Passe rápido!')+'<div class="round-card bomb-stage">'+fire34()+'<div class="prompt smallPrompt">'+esc(chooseUnique(D.bomb))+'</div>'+fuse40()+'</div>'+localJudge(current())+(s.admin?localDecision('retryBomb','passBomb'):controls(btn('passBomb','RESPONDI! PASSAR','danger'))));burn40(fuse,()=>performance.now());on('retryBomb',()=>toast('Resposta recusada. Tente de novo!'));on('passBomb',()=>{if(ended||performance.now()>=fuse.end)return;nextPlayer();render()})}render();later(()=>{ended=true;playCue('boom');const loser=current();s.players.filter(p=>p.id!==loser.id).forEach(p=>points(p,1));recordRound();finish('💥 BOOM!',loser.name+' ficou com a bomba!',bombGame)},Math.max(0,fuse.end-performance.now()))})}
function cardsGame(){playCue('shuffle');
  const s=gameState,n=deckSize(s.settings.deckSize),bomb=Math.floor(Math.random()*n),seen=[];
  s.i=0;
  function draw(){
    const finished=seen.includes(bomb);
    setBody(turn(current(),finished?'Fim da rodada':'Escolha uma carta')+
      deckView(n,seen,false,finished,finished?bomb:-1)+
      (finished?'<div class="result">'+esc(current().name)+' encontrou a bomba!</div>'+controls(btn('newCards','Novo baralho')):''));
    bindDeck(false,i=>{
      if(finished||seen.includes(i))return;
      seen.push(i);
      playCue('snap');if(i===bomb){playCue('blast');
        s.players.filter(p=>p.id!==current().id).forEach(p=>points(p,1));
        recordRound();
      }else nextPlayer();
      draw();
    });
    on('newCards',cardsGame);
  }
  draw();
}

function memoryGame(){
  const s=gameState, sequence=[],solo=s.players.length===1;
  const pads=['#fa526e','#52df98','#5ba8fe','#ffcf46'];
  cleanTimers();
  function ready(previous){
    const p=current();
    const message=previous?esc(previous.name)+' acertou e ganhou 1 ponto.':'Observe as cores e repita na ordem.';
    setBody(turn(p,'Sequência '+(sequence.length+1))+
      round(previous?'PASSE O CELULAR PARA':'VEZ DE',p.name,'<p>'+message+'</p>',true)+
      controls(btn('startMemory',previous?'Estou pronto':'Iniciar sequência')));
    on('startMemory',newRound);
  }
  function newRound(){
    cleanTimers();
    const p=current();
    let idx=0,allow=false;
    sequence.push(Math.floor(Math.random()*4));
    setBody(turn(p,'Sequência '+sequence.length)+'<div class="round-card" style="min-height:auto;padding:15px"><div class="overline" id="memoryStatus" aria-live="polite">Memorize a sequência</div><div class="memory-grid">'+pads.map((c,i)=>'<button class="memory-pad" style="--pad:'+c+'" data-pad="'+i+'" aria-label="'+['Vermelho','Verde','Azul','Amarelo'][i]+'">'+['◆','●','■','▲'][i]+'</button>').join('')+'</div><p>Sequências completas: '+(sequence.length-1)+'</p></div>');
    const buttons=$$('[data-pad]');
    function flash(i,dur=330){
      buttons[i].classList.add('lit');
      later(()=>buttons[i].classList.remove('lit'),dur);
    }
    buttons.forEach((b,i)=>b.onclick=()=>{
      if(!allow)return;
      flash(i,180);
      if(i!==sequence[idx]){
        allow=false;
        recordRound();
        finish('Sequência incorreta',p.name+' errou. Sequências completas: '+(sequence.length-1)+'.',()=>{nextPlayer();memoryGame()});
        return;
      }
      if(++idx!==sequence.length)return;
      allow=false;
      points(p,1);
      $('#memoryStatus').textContent='Acertou! +1 ponto';
      later(()=>{nextPlayer();if(solo)newRound();else ready(p)},700);
    });
    sequence.forEach((v,i)=>later(()=>flash(v),500+i*570));
    later(()=>{allow=true;$('#memoryStatus').textContent='Sua vez! Repita a sequência.'},500+sequence.length*570);
  }
  ready();
}

function blindGame(){const s=gameState,target=s.settings.target;let idx=0,results=[];function prep(){const p=s.players[idx];setBody(turn(p,(idx+1)+' / '+s.players.length)+watch24(target)+controls(btn('startBlind','INICIAR')));on('startBlind',()=>{const start=performance.now();setBody(turn(p,'Contando…')+watch24(target,'hidden')+controls(btn('endBlind','PARAR!','danger')));on('endBlind',()=>{const elapsed=(performance.now()-start)/1000,delta=distance45(elapsed,target);results.push({p,elapsed,delta});setBody(turn(p,'Tempo registrado')+round('EM SEGREDO','Tempo salvo!','<p>Todos os tempos aparecem no final.</p>')+controls(btn('nextBlind',idx===s.players.length-1?'Ver ranking':'Próximo jogador')));on('nextBlind',()=>{idx++;if(idx<s.players.length)prep();else ranking()})})})}function ranking(){results.sort((a,b)=>a.delta-b.delta);const leaders=results.filter(r=>r.delta===results[0].delta);leaders.forEach(r=>points(r.p,2));recordRound();setBody(round(leaders.length>1?'EMPATE':'VENCEDOR',leaders.map(r=>r.p.name).join(' · '),'<p>Mais próximo de '+goalLabel38(target)+'!</p>')+watchResults24(results.map(r=>({p:r.p,t:r.elapsed})),target,0)+controls(btn('againBlind','Jogar novamente')));on('againBlind',blindGame)}prep()}

// Account: real Supabase Auth when configured. Demo is guest-only, not a fake account.
const conf=window.FESTA_CONFIG||{},configured=typeof conf.supabaseUrl==='string'&&/^https:\/\//.test(conf.supabaseUrl)&&typeof conf.supabasePublishableKey==='string'&&!!conf.supabasePublishableKey;
function renderAccount(){homeExtras();const name=user?.user_metadata?.username||user?.email?.split('@')[0]||'Convidado';$('#accountName').textContent=name;$('#statusText').textContent=user?'Conta conectada':configured?'Supabase disponível':'Modo local'}
async function initAuth(){if(!configured||authLoading||supa)return;authLoading=true;try{if(!window.supabase){await new Promise((res,rej)=>{const script=document.createElement('script');script.src='vendor-supabase.js';script.onload=res;script.onerror=rej;document.head.append(script)})}supa=window.supabase.createClient(conf.supabaseUrl,conf.supabasePublishableKey);const {data}=await supa.auth.getSession();user=data.session?.user||null;authReady=true;supa.auth.onAuthStateChange((_e,session)=>{user=session?.user||null;renderAccount()});renderAccount()}catch(e){console.warn('Auth indisponível',e);toast('Não foi possível conectar ao Supabase.')}finally{authLoading=false}}
function account(mode='login'){if(user){showModal('Minha conta','👤','<div class="round-card"><span class="overline">CONECTADO</span><div class="prompt smallPrompt">'+esc(user.user_metadata?.username||'Jogador')+'</div><p>Conta Juntaê</p></div><p>Seu grupo e placar ficam salvos neste dispositivo.</p>'+controls(btn('signout','Sair da conta','danger'),btn('closeAccount','Voltar','ghost')));on('closeAccount',closeModal);on('signout',async()=>{let {error}=await supa.auth.signOut();if(error){toast('Não foi possível sair.');return}user=null;renderAccount();closeModal();toast('Sessão encerrada.')});return}
const register=mode==='signup';showModal(register?'Criar conta':'Entrar na conta','👤','<div class="auth-tabs">'+btn('tabLogin','Entrar','ghost '+(!register?'tabs-active':''))+btn('tabSignup','Criar conta','ghost '+(register?'tabs-active':''))+'</div>'+(!configured?'<div class="notice">Esta versão está em modo convidado. Os jogos funcionam sem conta. Para ativar cadastro e login, configure seu Supabase no pacote do projeto.</div>':'')+'<form id="authForm">'+input('username','Nome de usuário','text','Ex.: guflash','required minlength="3" maxlength="24" autocomplete="username" pattern="[a-zA-Z0-9_]{3,24}"')+(register?'<div class="hint">Guarde sua senha. Este cadastro utiliza somente nome de usuário e senha; ainda não há recuperação automática.</div>':'')+input('password','Senha','password',register?'Pelo menos 8 caracteres':'Sua senha','required minlength="8" autocomplete="'+(register?'new-password':'current-password')+'"')+'<div class="auth-message" id="authMessage" role="status"></div><div class="controls"><button class="primary" id="submitAuth" type="submit" '+(!configured?'disabled':'')+'>'+(register?'Criar conta':'ENTRAR')+'</button>'+'<button type="button" class="secondary" id="guest">Jogar como convidado</button>'+'</div></form>');on('tabLogin',()=>account('login'));on('tabSignup',()=>account('signup'));on('guest',e=>{e.preventDefault();closeModal()});$('#authForm').onsubmit=async e=>{e.preventDefault();if(!configured)return;let msg=$('#authMessage'),submit=$('#submitAuth');submit.disabled=true;msg.textContent='Conectando…';try{if(!supa){await initAuth();if(!supa)throw Error('Conexão indisponível.')}const username=val('username').trim().toLowerCase(),password=val('password');const res=await fetch(conf.supabaseUrl.replace(/\/$/,'')+'/functions/v1/username-login',{method:'POST',headers:{apikey:conf.supabasePublishableKey,'Content-Type':'application/json'},body:JSON.stringify({username,password,action:register?'register':'login'})});let data=await res.json();if(!res.ok||!data.access_token||!data.refresh_token)throw Error(res.status===429?'Muitas tentativas. Aguarde um pouco.':register?'Cadastro não concluído. Escolha outro nome de usuário.':'Usuário ou senha inválidos.');let {error}=await supa.auth.setSession({access_token:data.access_token,refresh_token:data.refresh_token});if(error)throw error;closeModal();toast('Boas-vindas ao Juntaê!');if(window.onlineAfterLogin){window.onlineAfterLogin=false;setTimeout(()=>window.openOnline?.(),120)}}catch(e){msg.textContent=e.message||'Não foi possível entrar.'}finally{submit.disabled=false}}}
$('#accountBtn').onclick=()=>account();$('#mobileAccount').onclick=()=>account();persist();navigate('home');renderAccount();window.authStart=initAuth();
