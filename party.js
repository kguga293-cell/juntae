'use strict';
function secretHint(word) {
  return chooseUnique(D.clues[word] || ['Pense no que isso lembra no seu dia a dia.']);
}
function hintPanel(hint) {
  return '<aside class="secret-tip"><img src="assets-glyphs-impostor.png?v=4" alt=""><div><strong>SUA PISTA</strong>'+esc(hint)+'</div></aside>';
}
function playingCard(i, state, online, locked, fresh) {
  const label = state==='exploded'?'bomba':state==='revealed'?'segura':'virada para baixo';
  return '<button style="--deal34:'+i%12+'" class="playing-card '+state+(fresh?' flip':'')+'" data-'+(online?'online-':'')+'card="'+i+'" aria-label="Carta '+(i+1)+', '+label+'" '+(locked||state?'disabled':'')+'><span></span></button>';
}

const deckSizes = [8,12,16,24,32,42,48,64];
function deckPicker(id, count) {
  const ideal = deckSizes.find(n=>n>=Math.max(12,count*3)) || 64;
  return '<div class="hand-art" aria-hidden="true"><i></i><i></i><i></i></div>'+select(id,'Tamanho do baralho',deckSizes.map(n=>[n,n+' cartas'+(n===ideal?' · Sugestão':'')]),ideal);
}
function deckSize(value) {
  return deckSizes.includes(Number(value)) ? Number(value) : 12;
}
function deckView(n, seen, online, locked, bomb=-1) {
  const last=seen.at(-1), size=12, pages=Math.ceil(n/size);
  const active=Math.floor((last??0)/size);
  let html='<section class="roulette' + (!seen.length?' deal34':'') + '"><div class="deck-status"><strong>'+ (n-seen.length)+' de '+n+' fechadas</strong><span>'+(bomb>=0?'BOOM!':seen.length?'Carta '+(last+1)+' segura':'1 bomba')+'</span></div>';
  for(let p=0;p<pages;p++){
    const start=p*size, count=Math.min(n-start,size);
    html+='<div class="deck" '+(p!==active?'hidden':'')+' style="--cols:'+(count===6?3:4)+'">';
    for(let i=start;i<start+count;i++){
      html+=playingCard(i,i===bomb?'exploded':seen.includes(i)?'revealed':'',online,locked,i===last);
    }
    html+='</div>';
  }
  if(pages>1) {
    html+='<nav class="deck-tabs" aria-label="Páginas do baralho">';
    for(let p=0;p<pages;p++){
      const left=Math.min(size,n-p*size)-seen.filter(i=>Math.floor(i/size)===p).length;
      html+='<button type="button" aria-label="Página '+(p+1)+', '+left+' fechadas" aria-pressed="'+(p===active)+'" '+(!left?'class="spent"':'')+'>'+(p+1)+'</button>';
    }
    html+='</nav>';
  }
  return html+'</section>';
}
function bindDeck(online, choose) {
  const grids=$$('.roulette .deck'), tabs=$$('.deck-tabs button');
  tabs.forEach((tab,i)=>tab.onclick=()=>{
    grids.forEach((grid,j)=>grid.hidden=i!==j);
    tabs.forEach((t,j)=>t.setAttribute('aria-pressed',String(i===j)));
  });
  $$(online?'[data-online-card]':'[data-card]').forEach(b=>b.onclick=()=>{
    if(!b.disabled)choose(Number(b.dataset[online?'onlineCard':'card']));
  });
}
const judgedGames=['five','mime','stop','lightning'];
function adminPicker(game,players,selected=''){
  if(!judgedGames.includes(game.id))return '';
  return '<div class="admin-picker">'+select('fixedAdmin','ADM fixo',[['','Sem ADM'],...players.map(p=>[p.id,p.name])],selected)+'<small>O ADM confere as respostas no fim da rodada. Ele também joga e outra pessoa valida as respostas dele.</small></div>';
}
function adminBadge(p){return '<div class="admin-badge"><i class="glyph crown"></i> ADM fixo · '+esc(p.name)+'</div>'}
function judgeFor(players,admin,subject,team=[]){
 const i=players.findIndex(p=>p.id===admin);
 return players.slice(i).concat(players.slice(0,i)).find(p=>p.id!==subject&&!team.includes(p.id));
}
function localJudge(p,team=[]){
 return gameState.admin?'<div class="admin-badge" data-subject="'+esc(p.id)+'" data-team="'+esc(JSON.stringify(team.map(x=>x.id)))+'"></div>':'';
}
function localDecision(no,yes,a,b){
 return gameState.admin?controls(btn(no,'Recusar','danger'),btn(yes,'Aceitar','admin-yes')):controls(btn(no,a,'ghost'),btn(yes,b));
}
function checkpoint(){
 const s=gameState;
 if(s.admin)s.before={scores:{...score},teams:s.teamScores?.slice(),i:s.i};
}
function localAdminControls(s){
 const label=$('[data-subject]');
 if(label)label.textContent='Validação · '+judgeFor(s.players,s.admin.id,label.dataset.subject,JSON.parse(label.dataset.team)).name;
 const panel=$('#localAdmin');
 panel.innerHTML=adminBadge(s.admin)+'<details><summary>Trocar ADM</summary>'+select('nextAdmin','Quem o grupo escolheu?',s.players.filter(p=>p.id!==s.admin.id).map(p=>[p.id,p.name]))+controls(btn('confirmAdmin','Confirmar troca','admin-yes'))+'</details>';
 on('confirmAdmin',()=>{s.admin=s.players.find(p=>p.id===val('nextAdmin'));if(s.redrawSheet)s.redrawSheet();else localAdminControls(s);toast(s.admin.name+' assumiu como ADM.')});
}

// Only publish the score after every reviewer's sheet is complete.
function roundSheet(rows, players, admin, team=[]){
  const pending=rows.filter(r=>r.ok===undefined);
  if(!pending.length)return null;
  const reviewer=r=>admin?judgeFor(players,admin,r.id,team).id:'group';
  const judge=pending.some(r=>reviewer(r)===admin)?admin:reviewer(pending[0]);
  return {judge,rows:pending.filter(r=>reviewer(r)===judge)};
}
function sheetHTML(rows,players){
 return '<p>Marque apenas as respostas válidas e confirme.</p>'+rows.map((r,i)=>
  '<label class="admin-review"><input type="checkbox" data-round-mark="'+i+'" '+(r.suggested===false?'':'checked')+'><span><b>'+esc(players.find(p=>p.id===r.id)?.name)+'</b><br>'+esc(r.text)+'</span></label>').join('');
}
function localSheet(rows,done,team=[],detail=''){
 cleanTimers();
 const s=gameState;
 function draw(){
   s.redrawSheet=null;
   const sheet=roundSheet(rows,s.players,s.admin?.id,team);
   if(!sheet){done(rows.filter(r=>r.ok));return}
   const judge=s.players.find(p=>p.id===sheet.judge);
   s.redrawSheet=draw;
   setBody(round('FIM DA RODADA',judge?'Validação de '+judge.name:'Validação do grupo',detail?'<p>'+esc(detail)+'</p>':'',true)+sheetHTML(sheet.rows,s.players)+controls(btn('closeSheet','Confirmar respostas','admin-yes')));
   modal.scrollTop=0;
   on('closeSheet',()=>{$$('[data-round-mark]').forEach((el,i)=>sheet.rows[i].ok=el.checked);draw()});
 }
 draw();
}
function localLap(id){
 const s=gameState,rows=[];
 checkpoint();
 function take(){
   cleanTimers();
   const p=current(),progress=(rows.length+1)+' de '+s.players.length;
   const saveTurn=(text,skip=false)=>{
     cleanTimers();rows.push({id:p.id,text,...(skip?{ok:false}:{})});nextPlayer();
     if(rows.length<s.players.length){take();return}
     localSheet(rows,valid=>{
       valid.forEach(r=>points(s.players.find(x=>x.id===r.id),1));
       recordRound();
       finish('Fim da rodada',valid.length?'Ganharam 1 ponto: '+valid.map(r=>s.players.find(p=>p.id===r.id).name).join(', ')+'.':'Ninguém pontuou.',()=>localLap(id));
     });
   };
   if(id==='truth'){
     setBody(turn(p,progress)+round('SUA VEZ','Verdade ou desafio?')+controls(btn('truth','Verdade','secondary'),btn('dare','Desafio')));
     for(const type of ['truth','dare'])on(type,function redraw(){
       const text=chooseUnique(D.truth[s.settings.level][type]);
       setBody(turn(p,progress)+round(type==='truth'?'RESPONDA':'DESAFIO',text,'',true)+controls(btn('skipTruth','Pular','ghost'),btn('doneTruth','Concluído')));
       joker(p,redraw);on('skipTruth',()=>saveTurn(text,true));on('doneTruth',()=>saveTurn(text));
     });
   }else{
     const cat=chooseUnique(D.categories);
     setBody(turn(p,progress)+round('PREPARE-SE','Fale três itens','<p>'+(s.admin?'O ADM inicia cada vez. ':'')+'Mostre a tela ao grupo. A categoria aparece ao iniciar.</p>',true)+controls(btn('startFive','Iniciar 5 segundos')));
     on('startFive',()=>{
       setBody(turn(p,progress)+round('FALE 3 COISAS DE...',cat)+timerHTML);
       const end=()=>saveTurn(cat+' · Falou três itens em 5 segundos?');
       countdown(5,end);
     });
   }
 }
 take();
}
function localLightning(){
 const s=gameState,category=chooseUnique(D.categories),used=new Set();
 let players=[...s.players];const lives=new Map(players.map(p=>[p.id,2]));
 function lap(){
   const rows=[];let index=0;
   function take(){
     cleanTimers();
     if(index===players.length){
       localSheet(rows,accepted=>{
         for(const p of players)if(!accepted.some(r=>r.id===p.id))lives.set(p.id,lives.get(p.id)-1);
         const keep=players.filter(p=>lives.get(p.id)>0);
         accepted.forEach(r=>used.add(r.key));
         if(keep.length<=1){
           if(keep.length)points(keep[0],2);
           recordRound();finish(keep.length?'Vencedor: '+keep[0].name:'Empate','Categoria: '+category,localLightning);return;
         }
         players=keep;
         setBody(round('RODADA ENCERRADA','Continuam no jogo','<p>'+esc(players.map(p=>p.name+' ♥'+lives.get(p.id)).join(', '))+'</p>',true)+controls(btn('lapNext','Próxima rodada')));
         on('lapNext',lap);
       },[],category);return;
     }
     const p=players[index];
     setBody(turn(p,'❤️'.repeat(lives.get(p.id)))+round('CATEGORIA',category)+timerHTML+'<form id="wordForm"><input class="textinput" id="wordInput" maxlength="60" autocomplete="off" placeholder="Digite a palavra" required>'+controls('<button class="primary">Enviar</button>','<button id="giveUp" type="button" class="danger">Travei!</button>')+'</form><p>Já usadas: '+esc([...used,...rows.map(r=>r.key)].filter(Boolean).join(', ')||'nenhuma')+'</p>');
     const submit=text=>{
       cleanTimers();
       const key=text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ');
       const invalid=!key||used.has(key)||rows.some(r=>r.key===key);
       rows.push({id:p.id,text,key,...(invalid?{ok:false}:{})});index++;take();
     };
     $('#wordForm').onsubmit=e=>{e.preventDefault();const w=val('wordInput').trim();if(w)submit(w)};
     on('giveUp',()=>submit(''));countdown(s.settings.duration,()=>submit(''));$('#wordInput').focus();
   }
   take();
 }
 checkpoint();setBody(round('CATEGORIA',category,'<p>Duas vidas. Repetiu ou travou? Perde uma vida.</p>')+controls(btn('startLightning','Começar')));on('startLightning',lap);
}
function localTimed(mime){
 const s=gameState;
 s.teamScores??=[0,0];
 checkpoint();
 const team=s.i%2,group=mime?s.players.filter((p,i)=>i%2===team):[current()];
 const p=group[Math.floor(s.i/2)%group.length],rows=[];
 const label=mime?'Equipe '+(team?'B':'A'):'Adivinhador';
 const board=()=>mime?'<div class="teams"><div class="team">Equipe A<b>'+s.teamScores[0]+'</b></div><div class="team">Equipe B<b>'+s.teamScores[1]+'</b></div></div>':'';
 setBody(board()+turn(p,label)+round('PREPARE-SE',mime?'Hora da mímica!':'Celular na testa!','<p>Marque os acertos durante o tempo. A conferência vem no final.</p>',true)+controls(btn('timedGo','Iniciar rodada')));
 on('timedGo',()=>{
   cleanTimers();
   function draw(){
     const text=word();
     setBody(turn(p,rows.length+' marcadas')+round(mime?'SUA MÍMICA':'DÊ DICAS',text)+timerHTML+controls(btn('skipTimed','Pular','ghost'),btn('markTimed','Marcar acerto')));
     on('skipTimed',draw);
     on('markTimed',()=>{rows.push({id:p.id,text});draw()});
     tick();
   }
   function end(){
     cleanTimers();
     localSheet(rows,valid=>{
       const n=valid.length;
       if(mime)s.teamScores[team]+=n;
       group.forEach(x=>points(x,n));recordRound();
       setBody(board()+round('RESULTADO',n+' acerto(s)','<p>'+esc(mime?label:p.name)+' · '+n+' ponto(s)</p>')+controls(btn('nextMime',mime?'Próxima equipe':'Próximo jogador')));
       on('nextMime',()=>{if(mime)s.i++;else nextPlayer();localTimed(mime)});
     },mime?group.map(x=>x.id):[],label);
   }
   const until=performance.now()+s.settings.duration*1000;
   function tick(){
     const left=Math.max(0,until-performance.now());
     $('#time').textContent=Math.ceil(left/1000);$('#progress').style.width=left/(s.settings.duration*10)+'%';
     if(!left)end();
   }
   draw();clockJobs.push(setInterval(tick,100));
 });
}
function localBomb(){
 const s=gameState,rows=[];s.i=0;checkpoint();
 setBody(turn(current(),'Preparem-se')+round('BOMBA RELÓGIO','Passe rápido!','<p>A conferência só começa depois da explosão.</p>',true)+controls(btn('armBomb','Armar bomba','danger')));
 on('armBomb',()=>{
   cleanTimers();const ms=s.settings.duration*(400+Math.random()*600),fuse={ms,end:performance.now()+ms};
   function draw(){
     const text=chooseUnique(D.bomb);
     setBody(turn(current(),'Passe rápido!')+'<div class="round-card bomb-stage">'+fire34()+'<div class="prompt smallPrompt">'+esc(text)+'</div>'+fuse40()+'</div>'+controls(btn('passBomb','Respondi! Passar','danger')));
     burn40(fuse,()=>performance.now());on('passBomb',()=>{if(performance.now()>=fuse.end)return;rows.push({id:current().id,text});nextPlayer();draw()});
   }
   draw();later(()=>{
     playCue('boom');const loser=current();
     localSheet(rows,()=>{
       const winners=s.players.filter(p=>p.id!==loser.id&&!rows.some(r=>r.id===p.id&&!r.ok));
       winners.forEach(p=>points(p,1));recordRound();
       finish('💥 BOOM!',loser.name+' ficou com a bomba. '+(winners.length?'Ganharam 1 ponto: '+winners.map(p=>p.name).join(', ')+'.':'Ninguém pontuou.'),localBomb);
     },[],loser.name+' ficou com a bomba. Quem teve resposta recusada não pontua.');
   },Math.max(0,fuse.end-performance.now()));
 });
}

