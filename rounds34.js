'use strict';
// Only publish quiz votes after the last voter confirms.
// Keep the author in private round data until the separate reveal step.
function friendshipStart(s,m){
 s.step='write';s.index=0;s.turn=s.players[0].id;s.submitted=[];
 s.label='SEGREDO · 1 / '+s.players.length;s.prompt='Conte algo sobre você';
 m.facts=[];m.ballots={};
}
function friendshipAction(s,m,u,p,leader,give){
 if(s.phase!=='play'||s.index!==p.index)return;
 const players=s.players,n=players.length,person=id=>players.find(x=>x.id===id);
 if(s.step==='votes'){
   if(u!==leader||p.type!=='showAuthor')return;
   const author=m.facts[s.index].id;
   const hits=players.filter(x=>x.id!==author&&m.ballots[x.id]===author);
   for(const x of hits){give(x);s.hits[x.id]=(s.hits[x.id]||0)+1}
   s.step='reveal';s.turn=leader;s.author=author;s.correctCount=hits.length;
   s.label='RESPOSTA · '+(s.index+1)+' / '+n;s.prompt=person(author).name+' • '+m.facts[s.index].text;
   m.ballots={};delete s.ballots;return
 }
 if(s.step==='reveal'){
  if(u!==leader||p.type!=='nextFact')return;
  if(++s.index===n){
   s.phase='result';s.label='RESULTADO';s.prompt='Quiz da Amizade';
   const best=Math.max(...players.map(x=>s.hits[x.id]||0));
   s.detail=best?players.filter(x=>s.hits[x.id]===best).map(x=>x.name).join(' e ')+' · '+best+(best===1?' acerto':' acertos'):'Ninguém acertou desta vez!';
   delete m.facts;return
  }
 }else{
  if(s.turn!==u||s.submitted.includes(u))return;
  if(s.step==='write'){
   const text=String(p.text||'').trim().slice(0,120);
   if(p.type!=='fact'||!text)return;
   m.facts.push({text,id:u});s.submitted.push(u);
   if(s.submitted.length<n){s.turn=players[s.submitted.length].id;s.label='SEGREDO · '+(s.submitted.length+1)+' / '+n;return}
   m.facts=shuffle(m.facts);s.hits={};
  }else if(s.step==='guess'){
   if(p.type!=='friendVote'||!person(p.id))return;
   m.ballots[u]=p.id;s.submitted.push(u);
   if(s.submitted.length<n){s.turn=players[s.submitted.length].id;return}
   s.step='votes';s.turn=leader;s.label='VOTOS · '+(s.index+1)+' / '+n;
   s.ballots=s.players.map(x=>m.ballots[x.id]);return
  }else return
 }
 s.step='guess';s.submitted=[];s.turn=players[0].id;delete s.author;delete s.correctCount;
 s.prompt=m.facts[s.index].text;s.label='DE QUEM É? · '+(s.index+1)+' / '+n;
}
function secretPass34(p,label,open){
 setBody(round(label,p.name,'<p>Passe o celular. Só esta pessoa deve olhar.</p>',true)+controls(btn('private34','Sou eu, abrir')));
 on('private34',open)
}
function ballot34(players){
 return '<div class="votes23 ballot34">'+players.map((p,i)=>'<button type="button" aria-pressed="false" data-pick34="'+i+'">'+portrait(p.avatar??i)+'<span>'+esc(p.name)+'</span></button>').join('')+'</div>'+controls(btn('seal34','Confirmar voto'))
}
function bindBallot34(players,sendVote){
 const list=$$('[data-pick34]'),ok=$('#seal34');let chosen;
 ok.disabled=true;
 list.forEach((b,i)=>b.onclick=()=>{chosen=players[i];list.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));ok.disabled=false});
 ok.onclick=()=>{if(chosen)sendVote(chosen.id)}
}
function friendshipPanel(s,own,leader){
 if(s.step==='votes'){
  const rows=tally34(s.players,s.ballots);
  const tally=rows.filter(r=>r.n).map(r=>'<span>'+esc(r.name)+' · '+r.n+'</span>').join('');
  const choices=s.players.map((p,i)=>{
   const target=s.players.find(x=>x.id===s.ballots[i]);
   return '<div>'+playerLabel(p)+'<b aria-label="votou em">➜</b>'+playerLabel(target)+'</div>'
  }).join('');
  return '<div class="votesTotal34">'+tally+'</div><section class="roll34"><h3>Quem votou em quem?</h3>'+choices+'</section>'+(leader?controls(btn('author34','Revelar quem escreveu')):'<p>Aguarde o anfitrião revelar.</p>')
 }
 if(s.step==='reveal'){
  const p=s.players.find(x=>x.id===s.author);
  return '<div class="face34">'+portrait(p.avatar)+'</div><p class="tip23">'+s.correctCount+' de '+(s.players.length-1)+' acertaram. Cada acerto vale 1 ponto.</p>'+(leader?controls(btn('next34',s.index+1===s.players.length?'Ver placar':'Próximo fato')):'<p>Aguarde o anfitrião.</p>')
 }
 if(!own)return '<div class="room-wait">Aguardando '+esc(s.players.find(x=>x.id===s.turn).name)+' · '+s.submitted.length+' de '+s.players.length+'</div>';
 if(s.step==='write')return '<form id="fact34"><label class="field">Escreva sem assinar<textarea maxlength="120" required rows="3" placeholder="Já cantei em um casamento…" autocomplete="off"></textarea></label>'+controls(btn('saveFact34','Guardar segredo'))+'</form>';
 return '<p class="tip23">Se for seu fato, vote para disfarçar. Seu voto não vale ponto.</p>'+ballot34(s.players)
}
function friendshipBind(s,submit,draft={}){
 const form=$('#fact34'),index=s.index;
 if(form){
  const field=form.querySelector('textarea');field.value=draft.fact34||'';
  field.oninput=()=>draft.fact34=field.value;
  form.onsubmit=e=>{e.preventDefault();const text=field.value.trim();if(!text)return toast('Escreva um fato primeiro.');draft.fact34='';field.value='';submit('fact',{text,index})}
 }
 if($('#seal34'))bindBallot34(s.players,id=>submit('friendVote',{id,index}));
 on('author34',()=>submit('showAuthor',{index}));
 on('next34',()=>submit('nextFact',{index}))
}
function friendshipLocal(){
 const s={phase:'play',players:gameState.players},m={},leader=s.players[0].id;
 friendshipStart(s,m);
 function show(){
  if(s.phase==='result'){
   recordRound();finish(s.prompt,s.detail,friendshipLocal);
   const list=[...s.players].sort((a,b)=>(s.hits[b.id]||0)-(s.hits[a.id]||0));
   body.querySelector('.controls')?.insertAdjacentHTML('beforebegin',list.map(p=>'<div class="score-row">'+playerLabel(p)+'<b>'+(s.hits[p.id]||0)+' pts</b></div>').join(''));return
  }
  const open=()=>{
   setBody(round(s.label,s.prompt,'',true)+friendshipPanel(s,true,true));
   friendshipBind(s,(type,data)=>{friendshipAction(s,m,s.turn,{type,...data},leader,x=>points(x,1));show()})
  };
  if(['votes','reveal'].includes(s.step)){playCue('flip');open()}
  else secretPass34(s.players.find(x=>x.id===s.turn),s.step==='write'?'ESCREVA EM SEGREDO':'VOTO SECRETO · '+(s.index+1)+' / '+s.players.length,open)
 }
 show()
}
function tally34(players,ids){
 return players.map(p=>({id:p.id,name:p.name,avatar:p.avatar,n:ids.filter(id=>id===p.id).length})).sort((a,b)=>b.n-a.n)
}
function reveal34(rows,id){
 const spy=rows.find(x=>x.id===id);
 return '<div class="reveal34"><div class="face34">'+portrait(spy.avatar)+'<strong>'+esc(spy.name)+'</strong></div><div class="votesTotal34">'+rows.map(x=>'<span>'+esc(x.name)+' · '+x.n+'</span>').join('')+'</div>'+(rows[0].n===rows[1].n?'<p>Empate na votação. O impostor escapou!</p>':'')+'</div>'
}
function secretVotes34(s){
 const votes=[],spy=s.players[s.impostor];
 function pass(){
  const voter=s.players[votes.length];
  secretPass34(voter,'VOTO SECRETO · '+(votes.length+1)+' / '+s.players.length,()=>{
   const choices=s.players.filter(x=>x!==voter);
   setBody(turn(voter,'Quem é o impostor?')+ballot34(choices));
   bindBallot34(choices,id=>{
    votes.push(id);
    if(votes.length<s.players.length)return pass();
    setBody(round('VOTOS GUARDADOS','Quem enganou o grupo?')+controls(btn('unmask34','Revelar impostor')));
    on('unmask34',()=>{
     const rows=tally34(s.players,votes),win=rows[0].n>rows[1].n&&rows[0].id===spy.id;
     if(win)s.players.filter(x=>x!==spy).forEach(x=>points(x,1));else points(spy,2);
     recordRound();finish(win?'Impostor descoberto!':'O impostor venceu!',spy.name+' era o impostor. Palavra: '+s.secret,impostorGame);
     body.querySelector('.round-card').insertAdjacentHTML('afterend',reveal34(rows,spy.id))
    })
   })
  })
 }
 pass()
}
function gallery34(items){
 if(!items?.length)return;
 const panel=body.querySelector('.round-card');if(!panel||body.querySelector('.gallery34'))return;
 panel.insertAdjacentHTML('afterend','<section class="gallery34"><h3>Galeria de desenhos · '+items.length+'</h3><div>'+items.slice().reverse().map(x=>'<figure><canvas width="800" height="560"></canvas><figcaption>'+esc(x.topic)+' · '+esc(x.artist)+'</figcaption></figure>').join('')+'</div></section>');
 $$('.gallery34 canvas').forEach((c,i)=>paint(c,unpackInk(items[items.length-1-i].ink)))
}
function fire34(){
 return '<div class="bomb" aria-label="Bomba acesa"><svg aria-hidden="true" viewBox="0 0 100 100"><path d="M51 28 Q61 5 82 15" stroke="#411324" stroke-width="6" fill="none"/><path d="M51 28 Q61 5 82 15" stroke="#ffb33b" stroke-width="3" stroke-dasharray="3 2" fill="none"/><g class="spark34"><circle cx="82" cy="15" r="6" fill="#fffdd9"/><path d="M91 11l6 -3M88 6l2 -5M90 21l5 3M76 7l-3 -5" stroke="#ffda24" stroke-width="3" stroke-linecap="round"/></g></svg></div>'
}
