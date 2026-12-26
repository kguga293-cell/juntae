'use strict';
// Host-authoritative casual room gameplay. Supabase stores room state, actions and
// private per-player secrets. The host must keep the room open to advance rounds.
(()=>{
let roomId=null,snapshot=null,interval=null,polling=false,roomOpen=false,lastRender='',sending=false,offset=0,localTimer=null,localRound='',blindStart=0,memoryInput=[],memoryShown='',onlineDraft={};
const now=()=>Date.now()+offset;
const me=()=>demo?demo.seat:user?.id;
const host=()=>snapshot?.host===me();
const name=id=>snapshot?.members.find(x=>x.id===id)?.name||snapshot?.state.players?.find(x=>x.id===id)?.name||'Jogador';
const clone=o=>JSON.parse(JSON.stringify(o));
const norm=x=>String(x??'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ');
let reconnecting=false,lastWin='',pendingInk=null,uploading=false,inkTimer52=null,nextInk52=0;
let signal43=null,queued43=false,wake43=null,locked43='',vote43='';
function stopSync43(){
 const old=signal43;signal43=null;clearTimeout(wake43);wake43=null;queued43=false;
 if(old)supa.removeChannel(old)
}
function syncSoon43(){
 if(!roomOpen||demo||!roomId||wake43)return;
 wake43=setTimeout(()=>{wake43=null;if(polling)queued43=true;else poll()},8)
}
function openSync43(id){
 stopSync43();if(!supa?.channel)return;
 const ch=supa.channel('junta-room-'+id);
 signal43=ch;
 ch.on('broadcast',{event:'wake'},({payload})=>{
  if(signal43===ch&&id===roomId&&(payload?.kind==='state'||host()))syncSoon43()
 }).subscribe()
}
function signalRoom43(kind){
 if(!signal43||demo||!roomOpen)return;
 try{signal43.send({type:'broadcast',event:'wake',payload:{kind}}).catch(()=>{})}catch{}
}
function cleanup(){if(roomOpen&&!demo){clearAttempt46();resetTimed47();clearText48()}stopSync43();locked43='';vote43='';reactionRoom(null);delete body.dataset.scene;delete body.dataset.match;if(roomOpen&&!demo)sessionStorage.removeItem('jt-active');clearTimeout(inkTimer52);inkTimer52=null;pendingInk=null;reconnecting=false;if(demo){clearTimeout(demo.job);demo=null;snapshot=null;onlineDraft={};memoryShown="";localRound=""}document.body.classList.remove("in-practice");roomOpen=false;clearInterval(interval);clearInterval(localTimer);interval=null;localTimer=null;lastRender='';blindStart=0;memoryInput=[]}
modal.addEventListener('close',()=>{if(demo&&location.hash.startsWith('#treino'))history.replaceState(null,'',location.pathname+location.search);cleanup()});
function rpc(fn,args={}){if(demo)throw Error('Sala de treino sem conexão externa.');const call=supa.rpc(fn,args);
 if(fn==='junta_sync'&&typeof AbortSignal.timeout==='function')call.abortSignal(AbortSignal.timeout(9500));
 return call.then(({data,error})=>{if(error)throw Error(error.message);return data})}
let preferredMode='remote';
function modeTitle(mode){return mode==='near'?'Juntos':'À distância'}
// A room's mode determines the catalog, including after a host handoff.
const inPerson53=new Set(['mime','bomb','five','who']);
function available53(mode,id){return mode==='near'||!inPerson53.has(id)}
function catalog53(mode){return D.games.filter(g=>available53(mode,g.id)).map(g=>[g.id,g.name])}
function modeInfo(mode){return mode==='near'?'14 jogos para quem está no mesmo lugar. Cada um entra com o código no próprio celular.':'10 jogos para jogar de onde estiver. Usem o chat quando disponível ou combinem uma chamada.'}
function chooseOnline(mode){preferredMode=mode;return onlineWithDemo()}
function chooseRoomType(){
 showModal('Como vão jogar?','🌐','<div class="round-card">'+btn('nearRoom','Juntos')+'<p>'+modeInfo('near')+'</p></div><div class="round-card">'+btn('farRoom','À distância','secondary')+'<p>'+modeInfo('remote')+'</p></div>');
 on('nearRoom',()=>chooseOnline('near'));on('farRoom',()=>chooseOnline('remote'));
}
function onlineHeader(){if(demo)return practiceHeader();return '<div class="room-header"><span><i class="glyph globe"></i> <b>'+esc(snapshot.code)+'</b> · '+modeTitle(snapshot.state.mode)+' · '+snapshot.members.length+' pessoas</span><button id="leaveRoom" class="icon-btn">'+'Sair'+'</button></div>'}
function bindLeave(){if(demo)return bindPractice();on('leaveRoom',async()=>{if(sending)return;if(host()&&!await ask26('Sair da sala?', 'Sair',snapshot.members.length>1?'Sair e passar a sala para outro jogador? A rodada em andamento será cancelada e o placar será mantido.':'Sair e encerrar a sala?'))return;if(!roomOpen||!roomId||sending)return;const old=roomId;sending=true;try{await rpc('festa_leave_room',{p_room:old});roomId=null;snapshot=null;save('ff-room-'+me(),null);cleanup();closeModal();toast('Você saiu da sala.')}catch(e){toast(e.message)}finally{sending=false}})}
async function send(type,data={}){
 if(demo){practiceAction(me(),type,data);return true}
 if(sending||!snapshot||!roomOpen)return false;
 const id=roomId,round=snapshot.state.round;
 sending=true;
 try{
  await rpc('festa_room_action',{p_room:id,p_payload:{type,round,...data}});
  if(roomId!==id||demo||!roomOpen)return false;
  if(!host())signalRoom43('action');
  return true
 }catch(e){toast(e.message||'Ação não enviada');return false}
 finally{
  sending=false;
  if(roomOpen&&!demo&&id===roomId){
   if(polling)queued43=true;else void poll()
  }
 }
}
// Keep the exact attempt until the room confirms it or the turn changes.
let pending45=null;
const attemptKey46='jt-attempt-46';
function saveAttempt46(a){
 try{
  if(a)sessionStorage.setItem(attemptKey46,JSON.stringify(a));
  else sessionStorage.removeItem(attemptKey46);
 }catch{}
}
function clearAttempt46(){pending45=null;saveAttempt46(null)}
function restoreAttempt46(){
 pending45=null;
 try{
  const a=JSON.parse(sessionStorage.getItem(attemptKey46));
  if(!a)return;
  const d=a.data;
  const valid=a.type==='blind'?Number.isFinite(d?.elapsed)&&d.elapsed>=0:
    a.type==='memory'&&Number.isInteger(d?.level)&&Array.isArray(d.sequence)&&d.sequence.length===d.level&&d.sequence.every(x=>Number.isInteger(x)&&x>=0&&x<4);
  if(a.room!==roomId||a.uid!==me()||!valid||!a.round)return clearAttempt46();
  pending45={...a,status:'failed',restored:true};
 }catch{clearAttempt46()}
}
function attempt45(s){
 const a=pending45;
 if(a&&(a.room!==roomId||a.uid!==me()||a.round!==s.round||s.phase!=='play'||snapshot?.closed||(s.game&&a.type!==s.game)||s.submitted.includes(a.uid)||
   (a.type==='memory'&&(s.level!==a.data.level||s.turn!==a.uid))))clearAttempt46();
 return pending45
}
async function submit45(s,type,data){
 if(demo)return send(type,data);
 if(!roomOpen||!snapshot||snapshot.state.round!==s.round||snapshot.state.phase!=='play')return;
 let a=attempt45(snapshot.state);
 if(!a){
   if(!data||snapshot.state.submitted.includes(me())||(type==='memory'&&snapshot.state.level!==data.level))return;
   a=pending45={room:roomId,uid:me(),round:s.round,type,data};
 }
 if(a.status&&a.status!=='failed')return;
 a.status='sending';a.restored=false;saveAttempt46(a);lastRender='';render();
 const ok=await send(a.type,a.data);
 if(pending45!==a||!snapshot||!attempt45(snapshot.state))return;
 a.status=ok?'sent':'failed';lastRender='';render()
}
async function pickOnce43(s,type,data){
 const key=s.round+'|'+me();
 if(locked43===key||snapshot.state.round!==s.round||snapshot.state.phase!=='play'||snapshot.state.submitted.includes(me()))return;
 if(sending){toast('Aguarde o envio anterior.');return}
 locked43=key;
 body.querySelectorAll('button[id^="pick"],#voteNow,.votes23 button').forEach(b=>b.disabled=true);
 const ok=await send(type,data);
 if(!ok&&locked43===key){locked43='';lastRender='';render()}
}
function privateRole43(){
 const button=$('#role43'),area=$('#roleText43');
 if(!button||!area)return;
 function close(){area.replaceChildren();button.hidden=false;button.style.display=''}
 button.onclick=()=>{
  const mine=snapshot?.secret;
  if(!mine?.view)return;
  button.hidden=true;button.style.display='none';
  area.innerHTML='<div class="notice">'+esc(mine.view)+'</div>'+(mine.hint?hintPanel(mine.hint):'')+controls(btn('hideRole43','Ocultar meu papel','secondary'));
  on('hideRole43',close)
 }
}

function roomButton(id,label,fn,style='primary'){return btn(id,label,style)}
function buttonActions(actions){return controls(...actions.map(a=>btn(a[0],a[1],a[3]||'primary')))}
function bindActions(actions){actions.forEach(a=>on(a[0],a[2]))}
function scoreHTML(s){return '<div class="online-answers">'+[...(s.players||snapshot.members)].sort((a,b)=>(s.scores?.[b.id]||0)-(s.scores?.[a.id]||0)).map(p=>'<div class="online-score"><b>'+portrait(p.avatar)+' '+esc(p.name)+'</b><b style="color:#ffdf55">'+(s.scores?.[p.id]||0)+' pts</b></div>').join('')+'</div>'}
function memberRows(){return '<div class="player-list">'+snapshot.members.map((p,i)=>'<div class="player-row"><span class="player-name">'+portrait(p.avatar)+'<b>'+esc(p.name)+(p.id===me()?' (você)':'')+'</b></span>'+(p.id===snapshot.host?'<span class="room-player-tag"><i class="glyph crown"></i> Anfitrião</span>':p.away&&host()?'<button data-away="'+esc(p.id)+'" class="ghost">Retirar ausente</button>':'<span class="online-tag">'+(p.away?'Ausente':'● Na sala')+'</span>')+'</div>').join('')+'</div>'}
function promptHTML(s){if(s.game==='bomb'&&!s.review)return '<div class="round-card bomb-stage">'+fire34()+'<div class="prompt smallPrompt">'+esc(s.prompt)+'</div>'+fuse40()+'</div>';return round(s.label||'RODADA',s.prompt||'Prepare-se','',true)}
function onlineTimer(s){if(!s.deadline)return '';return '<div class="timer" id="roomTime">'+Math.max(0,Math.ceil((s.deadline-now())/1000))+'</div><div class="timerbar"><div id="roomProgress"></div></div>'}
function startClock(s){clearInterval(localTimer);if(!s.deadline)return;let beep=false;const tick=()=>{if(!beep&&s.deadline<=now()){beep=true;if(s.review?.groupStop){
 const submit=$('#voteStop');if(submit)submit.disabled=true;
 $$('[data-stop-vote]').forEach(x=>x.disabled=true)
}playCue('time')}if(s.game==='five')tickFive(s);if(s.game==='draw')tick37(body.querySelector('.sketch'),(s.deadline-now())/1000,s.duration,snapshot.state.clue);const time=$('#roomTime'),bar=$('#roomProgress');if(time)time.textContent=Math.max(0,Math.ceil((s.deadline-now())/1000));if(bar)bar.style.width=Math.max(0,Math.min(100,(s.deadline-now())/(s.duration||60)/10))+'%'};tick();localTimer=setInterval(tick,100)}
function fiveLeader(s){return s.admin||snapshot.host}
function prepareFive(s,m){
 delete s.startsAt;delete m.typed;
 s.step='ready';s.label='PREPARE-SE';s.prompt='Fale três itens';
 m.category=chooseUnique(demo?Object.keys(words45):D.categories);
}
function fiveStart(s){return {turn:s.turn,term:s.term}}
function meta(s,secrets){const k=snapshot.host;secrets[k]??={};secrets[k].meta??={};return secrets[k].meta}
function award(s,id,n=1){s.scores??={};s.scores[id]=(Number(s.scores[id])||0)+n}
function verdict(s){
 const gain=id=>(s.scores?.[id]||0)-(s.beforeScores?.[id]||0);
 const best=Math.max(...s.players.map(p=>gain(p.id)));
 if(s.game==='memory'&&s.prompt==='Sequência incorreta')return s.turn===me()?'DERROTA':'PLACAR';
 if(/anulada|pulada|empate/i.test(s.prompt))return 'RESULTADO';
 if(best<=0)return /ninguém|esgotado/i.test(s.prompt+' '+s.detail)?'DERROTA':'RESULTADO';
 return gain(me())===best?'VITÓRIA':gain(me())>0?'RESULTADO':s.players.every(p=>gain(p.id)>0||p.id===me())||['blind','lightning','emoji','impostor'].includes(s.game)?'DERROTA':'RESULTADO'
}
function result(s,title,detail){
 
 s.phase='result';s.prompt=title;s.detail=detail;s.label='RESULTADO';delete s.deadline;delete s.duration}
function rotate(s,arr=s.players.map(p=>p.id)){const idx=arr.indexOf(s.turn);s.turn=arr[(idx+1+arr.length)%arr.length]}
function remaining(s){return s.remaining||[]}
async function updateState(s,secrets=null){const rev=snapshot.revision;const before=snapshot;let r=await rpc('festa_room_update',{p_room:roomId,p_revision:rev,p_state:s,p_secrets:secrets});if(!roomOpen||demo||before.id!==roomId||snapshot?.revision>r)return r;snapshot.revision=r;snapshot.state=s;if(secrets!==null){snapshot.hostSecrets=secrets;snapshot.secret=secrets[me()]||null}lastRender='';signalRoom43('state');render();return r}
function referee(s){
 if(s.review?.batch)return s.players.find(p=>p.id===s.review.judge);
 const team=s.game==='mime'?(s.team==='A'?s.teamA:s.teamB):[];
 return judgeFor(s.players,s.admin,s.review?.subject||s.turn,team);
}
function adminPanel(s){
 const count=id=>Object.values(s.votes).filter(v=>v===id).length;
 const options=[['','Retirar meu voto'],...s.players.filter(x=>x.id!==s.admin).map(x=>[x.id,x.name+' · '+count(x.id)+' voto(s)'])];
 return '<section class="admin-tools">'+adminBadge({name:name(s.admin)})+'<details><summary>Trocar ADM</summary><p>São necessários '+(Math.floor(s.players.length/2)+1)+' votos para a mesma pessoa. Você pode mudar seu voto.</p>'+select('nominee','Escolha o novo ADM',options,s.votes[me()]||'')+controls(btn('castVote','Confirmar voto','admin-yes'))+'</details></section>';
}
function bindElection(s){on('castVote',()=>send('elect',{candidate:val('nominee'),term:s.term}))}
function elect(s,p,u,secrets,m){
 if(p.term!==s.term)return;
 if(!p.candidate){delete s.votes[u];return}
 if(p.candidate===s.admin||!s.players.some(x=>x.id===p.candidate))return;
 s.votes[u]=p.candidate;
 if(Object.values(s.votes).filter(id=>id===p.candidate).length<=s.players.length/2)return;
 const old=referee(s).id;
 s.admin=p.candidate;s.term++;s.votes={};if(s.review?.batch)beginReview(s,m);
 if(s.game==='mime'&&s.phase==='play'){
   if(secrets[old])delete secrets[old].view;
   const id=referee(s).id;secrets[id]??={};secrets[id].view=m.word;
 }
}
function askJudge(s,subject,text){
 s.serial=(s.serial||0)+1;s.review={subject,text,number:s.serial};
 if(s.deadline){s.left=Math.max(1,s.deadline-now());delete s.deadline}
}
function nextSheet(s,m){
 if(s.sheet>=s.players.length){delete s.review;stopScore(s,m);return}
 const id=s.players[s.sheet].id;
 askJudge(s,id,'Confira as respostas');
 s.review.answers=m.answers[id]||s.categories.map(()=> '');
}
function stopGroupUI(s,add,binds){
 const r=s.review,uid=me(),left=r.voters.filter(id=>!r.done.includes(id));
 const progress='<div class="hint">Até 30 segundos para votar. Só contam os votos enviados.</div><div class="review-progress">Letra '+esc(s.letter)+' · '+r.done.length+' de '+r.voters.length+' votos</div>';
 if(!left.includes(uid))return progress+'<div class="room-wait">Aguardando '+esc(left.map(name).join(', '))+'</div>';
 const rows=r.rows.filter(x=>x.id!==uid);
 const d=onlineDraft.stopVotes??={marks:rows.map(()=>true)};
 binds.push(()=>{
   const boxes=$$('[data-stop-vote]');
   boxes.forEach((el,i)=>{el.onchange=()=>d.marks[i]=el.checked});
   const button=$('#voteStop');
   d.paint=()=>{button.disabled=!!d.busy||s.deadline<=now();boxes.forEach(x=>x.disabled=button.disabled)};
   d.paint()
 });
 add('voteStop','Confirmar votos',async()=>{
  if(d.busy||s.deadline<=now())return;
  d.busy=true;d.paint();
  const ok=await send('judge',{number:r.number,marks:[...d.marks]});
  if(!ok){d.busy=false;d.paint()}
 },'admin-yes');
 return progress+'<div class="hint">Desmarque as respostas inválidas. Vale a maioria dos outros jogadores. Empate não pontua.</div>'+
 rows.map((row,i)=>'<label class="admin-review"><input type="checkbox" data-round-mark data-stop-vote '+(d.marks[i]?'checked':'')+'><span style="min-width:0;overflow-wrap:anywhere"><b>'+esc(name(row.id))+' · '+esc(s.categories[row.col])+'</b><br>'+esc(row.text)+'</span></label>').join('')
}
function reviewUI(s,add){
 const r=s.review,j=referee(s);
 if(r.batch){
   if(j.id!==me())return '<div class="room-wait">Aguardando a conferência de '+esc(j.name)+'.</div>';
   add('finishReview','Confirmar respostas',()=>send('judge',{number:r.number,term:s.term,marks:$$('[data-round-mark]').map(x=>x.checked)}),'admin-yes');
   return sheetHTML(r.batch,s.players);
 }
 let html='<div class="admin-answer">'+esc(name(r.subject))+' · '+esc(r.text)+'</div>';
 if(j.id!==me())return html+'<div class="room-wait">Aguardando validação de '+esc(j.name)+'.</div>';
 html+='<div class="admin-badge">Sua vez de validar</div>';
 const decide=(ok,marks)=>send('judge',{number:r.number,term:s.term,ok,marks});
 if(r.answers){
   html+='<p>Desmarque as inválidas. Repetidas valem 5 pontos e exclusivas valem 10.</p>';
   html+=s.categories.map((c,i)=>'<label class="admin-review"><input type="checkbox" data-mark '+(norm(r.answers[i]).startsWith(norm(s.letter))?'checked':'disabled')+'>'+esc(c)+' · '+esc(r.answers[i]||'Em branco')+'</label>').join('');
   add('markStop','Confirmar respostas',()=>decide(true,$$('[data-mark]').map(x=>x.checked)),'admin-yes');
 }else{
   add('deny','Recusar',()=>decide(false),'danger');
   add('allow','Aceitar',()=>decide(true),'admin-yes');
 }
 return html;
}
function beginReview(s,m){
 delete s.deadline;delete s.duration;
 const rows=m.queue||[];
 const team=s.game==='mime'?(s.team==='A'?s.teamA:s.teamB):[];
 const sheet=roundSheet(rows,s.players,s.admin,team);
 if(sheet){
   s.serial=(s.serial||0)+1;
   s.review={subject:sheet.rows[0].id,number:s.serial,batch:sheet.rows,judge:s.admin?sheet.judge:snapshot.host};
   s.label='FIM DA RODADA';
   s.prompt=s.game==='bomb'?name(s.turn)+' ficou com a bomba!':s.game==='lightning'?m.topic:['who','mime'].includes(s.game)?'Palavra: '+m.word:'Confira as respostas';
   return;
 }
 delete s.review;
 const valid=rows.filter(r=>r.ok);
 m.queue=[];s.sent=0;
 if(s.game==='lightning'){
   s.remaining=s.remaining.filter(id=>valid.some(r=>r.id===id)||!!(s.lives&&--s.lives[id]>0));
   s.lapWords=[];s.words.push(...valid.map(r=>r.text));
   if(s.remaining.length<=1){
     if(s.remaining.length)award(s,s.remaining[0],2);
     result(s,s.remaining.length?'Vencedor: '+name(s.remaining[0]):'Empate','Fim da rodada.');return;
   }
   if(s.words.length>=100){result(s,'Fim da partida','Limite de palavras atingido.');return}
   s.turn=s.remaining[0];s.prompt=m.topic;s.label='NOVA RODADA';s.duration=s.options.duration;
   s.deadline=now()+s.duration*1000;return;
 }
 let winners=[];
 if(s.game==='bomb'){
   winners=s.players.map(x=>x.id).filter(id=>id!==s.turn&&!rows.some(r=>r.id===id&&!r.ok));
 }else if(s.game==='mime'||s.game==='who'){
   if(valid.length)winners=team.length?team:[s.turn];
 }else winners=valid.map(r=>r.id);
 winners.forEach(id=>award(s,id));
 const summary=winners.length?'Ganharam 1 ponto: '+winners.map(name).join(', ')+'.':'Ninguém pontuou.';
 result(s,'Rodada encerrada',(s.game==='bomb'?name(s.turn)+' ficou com a bomba. ':'')+summary);
}
function collect(s,m,id,text,skip=false){
 m.queue??=[];
 m.queue.push({id,text,suggested:!['mime','who'].includes(s.game)||norm(text)===norm(m.word),...(skip?{ok:false}:{})});s.sent=m.queue.length;
 if(s.game==='bomb'){
   rotate(s);s.prompt=chooseUnique(D.bomb);return;
 }
 if(['mime','who'].includes(s.game)){
   if(norm(text)===norm(m.word)||s.sent>=50)beginReview(s,m);
   else{s.chat.push({user:id,text:'Palpite: '+text});s.chat=s.chat.slice(-20)}
   return;
 }
 delete s.deadline;delete s.duration;
 if(s.game==='lightning'){
   m.topic=s.prompt;s.lapWords=m.queue.filter(r=>r.ok!==false).map(r=>r.text);
   if(s.sent>=s.remaining.length){beginReview(s,m);return}
   rotate(s,s.remaining);s.duration=s.options.duration;s.deadline=now()+s.duration*1000;return;
 }
 if(s.sent>=s.players.length){beginReview(s,m);return}
 rotate(s);
 if(s.game==='five'){
   prepareFive(s,m);
 }else{
   s.step='choose';s.label='SUA VEZ';s.prompt='Verdade ou Desafio?';
 }
}
function rule(s,m,p,u){
 const r=s.review;
 if(u!==referee(s).id||p.number!==r.number||p.term!==s.term||!Array.isArray(p.marks))return;
 if(s.game==='stop'){
   if(p.marks.length!==s.categories.length)return;
   m.answers[r.subject]=r.answers.map((x,i)=>p.marks[i]===true?x:'');
   s.sheet++;nextSheet(s,m);return;
 }
 if(!r.batch||p.marks.length!==r.batch.length)return;
 const team=s.game==='mime'?(s.team==='A'?s.teamA:s.teamB):[];
 const sheet=roundSheet(m.queue,s.players,s.admin,team);
 if(!sheet||sheet.rows.length!==r.batch.length)return;
 sheet.rows.forEach((r,i)=>r.ok=p.marks[i]===true);
 beginReview(s,m);
}
function judgedAction(s,m,a,text){
 const p=a.payload,u=a.user_id,own=u===s.turn;
 if(p.type==='void'&&u===s.admin&&p.term===s.term&&(!s.review||referee(s).id===u)){result(s,'Rodada anulada','Nenhum ponto nesta rodada.');return true}
 if(s.review){if(p.type==='judge')rule(s,m,p,u);return true}
 if(p.type==='validate'||p.type==='judge')return true;
 if(s.game==='truth'&&own&&p.type==='done'&&s.step==='question'){collect(s,m,u,s.prompt,!p.ok);return true}
 if(s.game==='five'&&p.type==='answer'){
   const t=Date.parse(a.created_at);
   if(own&&s.mode==='remote'&&s.step==='answer'&&text&&t>=s.startsAt&&t<=s.deadline&&!m.typed)m.typed=text;
   return true;
 }
 if(['who','mime'].includes(s.game)&&p.type==='guess'){
   const eligible=s.game==='who'?own:u!==s.actor&&(s.team==='A'?s.teamA:s.teamB).includes(u);
   if(eligible&&text)collect(s,m,u,text);
   return true;
 }
 if(s.game==='bomb'&&own&&p.type==='answer'&&text){
   if(m.explodeAt>new Date(a.created_at).getTime())collect(s,m,u,s.prompt+' · '+text);
   return true;
 }
 if(s.game==='lightning'&&own&&['word','giveup'].includes(p.type)){
   const w=text.slice(0,60),repeated=s.words.some(x=>norm(x)===norm(w))||m.queue?.some(r=>norm(r.text)===norm(w));
   collect(s,m,u,w,!!repeated||!w||p.type==='giveup');return true;
 }
 return false;
}
function prepare37(s,secrets){
 const i=s.gallery.length;
 s.challenge=stunt37(s.options,s.challenge);
 s.drawStep='paint';s.lines=[];s.chat=[];s.picking=true;s.clue='';s.prompt=stunts37[s.challenge];s.label='ARTISTA · '+name(s.turn)+' · '+(i+1)+'/'+s.total37;
 secrets[s.turn]??={};secrets[s.turn].choices=picks37(s.options)
}
function end37(s,m,title){
 s.gallery.push({artist:name(s.turn),topic:m.word,ink:packInk(s.lines)});
 trim37(s.gallery);s.lines=[];delete s.deadline;delete s.duration;
 s.prompt=title;s.detail=m.word;s.drawStep=s.gallery.length>=s.total37?'vote':'pause';
 if(s.drawStep==='vote'){s.submitted=[];m.ballots=[]}
}
function act37(s,secrets,m,u,p,byHost){
 if(s.drawStep==='pause'&&byHost&&p.type==='advance37'){
  rotate(s);s.round=crypto.randomUUID?.()||String(Date.now());s.roundNumber++;
  for(const id of Object.keys(secrets))delete secrets[id];
  meta(s,secrets);prepare37(s,secrets);return
 }
 if(s.drawStep!=='vote'||p.type!=='vote37'||s.submitted.includes(u)||!Array.isArray(p.row)||p.row.length!==5||!p.row.every(n=>Number.isInteger(n)&&n>=-1&&n<s.gallery.length))return;
 m.ballots.push(p.row);s.submitted.push(u);
 if(s.submitted.length===s.players.length){s.awards=results37(m.ballots);result(s,'Galeria final','Prêmios da turma')}
}
function display37(s){
 clearInterval(localTimer);
 if(!body.querySelector('.album37'))modal.scrollTop=0;
 const voting=s.drawStep==='vote',eligible=voting&&!s.submitted.includes(me());
 const draft=Array.from({length:5},(_,i)=>val('prize37'+i));
 const seat=body.querySelector('.vote37')?.dataset.owner;
 let h=onlineHeader()+round(s.prompt,s.detail,'',true);
 if(voting)h+=album37(s.gallery,null,eligible?name(me()):'',s.submitted.length+' de '+s.players.length+' votaram');
 else h+=host()?controls(btn('advance37','Próximo artista')):'<p>Aguarde o anfitrião avançar.</p>';
 if(host()&&!demo)h+=controls(btn('abortRound','Voltar ao lobby','ghost'));
 setBody(h);bindLeave();on('abortRound',lobby);
 if(voting){
  bindAlbum37(s.gallery,eligible?row=>send('vote37',{row}):null);
  if(eligible)body.querySelector('.vote37').dataset.owner=me();
  if(eligible&&seat===me())draft.forEach((v,i)=>{if(v!==undefined)$('#prize37'+i).value=v})
 }else{gallery34(s.gallery.slice(-1));on('advance37',()=>send('advance37'))}
}
function drawTurn46(s,ids){
 const done=(s.played46[s.game]||[]).filter(id=>ids.includes(id));
 const last=done.at(-1);
 let pool=ids.filter(id=>!done.includes(id));
 if(!pool.length){done.length=0;pool=ids.filter(id=>id!==last)}
 if(s.game==='mime'&&last){
  const otherTeam=pool.filter(id=>ids.indexOf(id)%2!==ids.indexOf(last)%2);
  if(otherTeam.length)pool=otherTeam
 }
 const chosen=rand(pool.length?pool:ids);
 s.played46[s.game]=[...done,chosen];
 return chosen
}
function whoJudge46(s){
 return s.turn===snapshot.host?s.players.find(p=>p.id!==s.turn)?.id:snapshot.host
}
function buildRound(game,options){const prev=snapshot.state,players=snapshot.members,ids=players.map(p=>p.id),turn=ids[(prev.roundNumber||0)%ids.length];
let s={phase:'play',mode:options.mode==='near'?'near':'remote',game:game.id,round:crypto.randomUUID?.()||String(Date.now()),roundNumber:(prev.roundNumber||0)+1,played46:{...prev.played46},lastAction:prev.lastAction||0,players:clone(players),beforeScores:clone(prev.scores||{}),scores:clone(prev.scores||{}),turn,label:'RODADA',prompt:'Prepare-se!',options,submitted:[],chat:[]};
const secs={},m=meta(s,secs);const time=(n)=>{s.duration=n;s.deadline=now()+n*1000};
switch(game.id){
case'friends':friendshipStart(s,m);break;
case'draw':s.gallery=[];s.total37=players.length*(options.laps37||1);prepare37(s,secs);break;
case'emoji':{const [kind,clue,answer]=chooseUnique(riddles);s.label=kind;s.prompt=clue;m.word=answer;s.choices=emojiChoices([kind,clue,answer]);time(45);break}
case'truth':s.jokers=prev.jokers||[];s.step='choose';s.label='ESCOLHA';s.prompt='Verdade ou Desafio?';break;
case'who':s.turn=drawTurn46(s,ids);m.word=chooseUnique(Object.values(D.words).flat());ids.filter(x=>x!==s.turn).forEach(id=>{secs[id]??={};secs[id].view=m.word});s.label='ADIVINHE';s.prompt='Quem sou eu?';time(options.duration);break;
case'impostor':s.turn=null;m.impostor=rand(ids);m.word=chooseUnique(D.secret);ids.forEach(id=>{secs[id]??={};secs[id].view=id===m.impostor?'Você é o impostor!':m.word;if(id===m.impostor)secs[id].hint=secretHint(m.word)});m.votes={};s.step='clues';s.prompt='Encontre o impostor';s.label='SEGREDO';break;
case'five':prepareFive(s,m);break;
case'mime':s.actor=drawTurn46(s,ids);s.turn=s.actor;s.teamA=ids.filter((_,i)=>i%2===0);s.teamB=ids.filter((_,i)=>i%2===1);s.team=s.teamA.includes(s.actor)?'A':'B';m.word=chooseUnique(Object.values(D.words).flat());secs[s.actor]??={};secs[s.actor].view=m.word;s.prompt='Equipe '+s.team+' · Mímica';s.label='ADIVINHE O MOVIMENTO';time(options.duration);break;
case'stop':s.letter=chooseUnique(demo?Object.keys(stop45):'ABCDEFGHIJKLMNOPRSTUV'.split(''));s.categories=chooseStop41(options.topics41);m.answers={};s.prompt=s.letter;s.label='LETRA SORTEADA';time(options.duration);break;
case'bomb':{const ms=1000*(10+Math.random()*(options.duration-10));m.explodeAt=now()+ms;s.fuse40={ms,end:m.explodeAt};s.prompt=chooseUnique(D.bomb);s.label='RESPONDA E PASSE';break}
case'cards':s.deckSize=deckSize(options.deckSize);s.revealed=[];m.bomb=Math.floor(Math.random()*s.deckSize);s.prompt='Escolha uma carta';break;
case'memory':s.level=1;s.sequence=[Math.floor(Math.random()*4)];s.completions=0;s.prompt='Memorize a sequência';s.label='MEMÓRIA';break;
case'blind':s.target=goal38(options.target);m.times={};s.prompt=goalLabel38(s.target);s.label='TEMPO-ALVO';break;
case'lightning':s.lives=Object.fromEntries(ids.map(id=>[id,2]));s.remaining=ids;s.words=[];s.prompt=chooseUnique(demo?Object.keys(words45):D.categories);s.label='PALAVRA RELÂMPAGO';time(options.duration);break;
}
if(judgedGames.includes(s.game)&&ids.includes(options.admin)){
  s.admin=options.admin;s.term=0;s.votes={};
  if(s.game==='mime'){const id=referee(s).id;secs[id]??={};secs[id].view=m.word}
}
return {s,secs}}
async function hostStart(replay=false){
 const prev=snapshot.state;
 if(!host()||sending||prev.phase!==(replay?'result':'lobby'))return;
 const game=D.games.find(g=>g.id===(replay?prev.game:val('roomGame')));if(!game||!available53(prev.mode,game.id)){toast('Escolha outro jogo para jogar à distância.');return}if(snapshot.members.some(p=>p.away)){toast('Aguarde a reconexão dos ausentes ou retire-os da sala.');return}if(snapshot.members.length<game.min){toast('São necessários '+game.min+' jogadores.');return}
const options=replay?{...prev.options,mode:prev.mode,admin:prev.admin||''}:{topics41:game.id==='stop'?readStop41():[],mode:snapshot.state.mode,admin:val('fixedAdmin')||'',deckSize:deckSize(val('roomDeckSize')),level:val('roomLevel')||'leve',duration:Number(val('roomDuration'))||60,target:readGoal38(),...(game.id==='draw'?prefs37():{})};const {s,secs}=buildRound(game,options);sending=true;try{await updateState(s,secs)}catch(e){toast(e.message)}finally{sending=false}}
async function lobby(){if(!host()||sending)return;sending=true;try{await updateState({phase:'lobby',played46:snapshot.state.played46||{},gallery:snapshot.state.gallery||[],mode:snapshot.state.mode||'remote',jokers:snapshot.state.game==='truth'?snapshot.state.jokers:[],lastAdmin:snapshot.state.admin||'',lastGame:snapshot.state.game||'truth',scores:snapshot.state.scores||{},roundNumber:snapshot.state.roundNumber||0,lastAction:snapshot.state.lastAction||0},{});}catch(e){toast(e.message)}finally{sending=false}}
function lobbyUI(){let s=snapshot.state;const priorStop=readStop41(),priorGoal=readGoal38(),prior37=prefs37(),priorGame=val('roomGame'),priorSeconds=val('roomDuration'),priorAdmin=val('fixedAdmin');setBody(onlineHeader()+(s.handoff?'<p class="notice">Novo anfitrião. A rodada foi interrompida e o placar foi mantido.</p>':'')+'<div class="round-card"><span class="overline">CÓDIGO DA SALA</span><div class="room-code">'+esc(snapshot.code)+'</div><p>'+modeInfo(s.mode)+'</p>'+btn('copyCode','Copiar código','secondary')+invite(snapshot.code,snapshot.screen)+'</div>'+memberRows()+(host()?'<div class="setup">'+select('roomGame','Escolher jogo online',catalog53(s.mode),[priorGame,s.lastGame].find(id=>id&&available53(s.mode,id))||'truth')+'<div id="roomOptions"></div>'+controls(btn('roomStart','INICIAR PARTIDA'))+'</div>':'<div class="room-wait">Aguardando o anfitrião escolher o jogo…</div>')+((s.scores&&Object.keys(s.scores).length)?'<h3>Placar da sala</h3>'+scoreHTML(s):'')+'<div class="hint">Mantenham a sala aberta durante a partida. O modo escolhido pelo anfitrião vale para todos.</div>');bindLeave();$$('[data-away]').forEach(b=>b.onclick=async()=>{const id=b.dataset.away;if(!await ask26('Retirar jogador?', 'Retirar','Retirar '+name(id)+' da sala?'))return;try{if(!await rpc('junta_remove_away',{p_room:roomId,p_member:id}))toast('O participante já voltou.');await poll()}catch(e){toast(e.message)}});on('copyCode',async()=>{try{await navigator.clipboard.writeText(snapshot.code);toast('Código copiado!')}catch{toast('Código: '+snapshot.code)}});if(host()){function opts(){const id=val('roomGame');let h='';if(id==='draw')h=setup37(prior37);else if(id==='truth')h=select('roomLevel','Nível',[['leve','Leve'],['medio','Médio'],['intenso','Intenso']],'leve');else if(id==='who'||id==='mime')h=select('roomDuration','Tempo',[30,60,90].map(x=>[x,x+' segundos']),60);else if(id==='stop')h=select('roomDuration','Tempo',[[60,'1 minuto'],[90,'1m30s'],[120,'2 minutos']],priorGame===id?priorSeconds:90)+picker41(priorStop);else if(id==='bomb')h=select('roomDuration','Tempo máximo',[[20,'Curto'],[40,'Normal'],[60,'Longo']],40);else if(id==='lightning')h=lightningPicker('roomDuration',priorGame===id?priorSeconds:5);else if(id==='cards')h=deckPicker('roomDeckSize',snapshot.members.length);else if(id==='blind')h=blindPicker38(priorGoal);$('#roomOptions').innerHTML=h+adminPicker(D.games.find(g=>g.id===id),snapshot.members,priorAdmin??s.lastAdmin)}$('#roomGame').onchange=opts;opts();on('roomStart',()=>hostStart())}}
function formText(id,placeholder,button='Enviar',max=60){return '<form id="'+id+'"><input class="textinput" id="'+id+'Input" placeholder="'+esc(placeholder)+'" maxlength="'+max+'" required autocomplete="off"><div class="controls"><button class="primary" type="submit">'+esc(button)+'</button></div></form>'}
// Only restore unpublished text for this player and this turn in the same tab.
const storage48='jt-unsent-48';
function scope48(s){
 if(!s||snapshot.closed||s.phase!=='play'||s.review)return '';
 const {game,turn}=s;
 if(!['friends','draw','who','mime','impostor','bomb','lightning'].includes(game))return '';
 if(game==='friends'&&(s.step!=='write'||turn!==me()))return '';
 if(game==='impostor'&&s.step!=='clues')return '';
 if(game==='draw'&&s.drawStep!=='paint')return '';
 if(['bomb','lightning'].includes(game)&&turn!==me())return '';
 return JSON.stringify([roomId,me(),s.round,game,turn,s.step,s.index,game==='bomb'?s.prompt:s.deadline])
}
function clearText48(){
 delete onlineDraft.text48;
 if(!demo)try{sessionStorage.removeItem(storage48)}catch{}
}
function syncText48(s){
 const key=scope48(s);
 if(!key){clearText48();return}
 if(onlineDraft.text48?.key===key)return;
 const box=onlineDraft.text48={key,fields:{}};
 if(!demo)try{
   const old=JSON.parse(sessionStorage.getItem(storage48));
   if(old?.key===key){
     for(const [id,value] of Object.entries(old.values)){
       if(typeof value==='string'&&['fact34','clueForm','guessForm','jtGuess','mimeGuess','bombAnswer','lightningWord'].includes(id))
         box.fields[id]={value,failed:true}
     }
   }else sessionStorage.removeItem(storage48)
 }catch{}
}
function saveText48(box){
 if(demo||box!==onlineDraft.text48)return;
 const values={};
 for(const [id,a] of Object.entries(box.fields))if(a.value)values[id]=a.value;
 try{
   if(Object.keys(values).length)sessionStorage.setItem(storage48,JSON.stringify({key:box.key,values}));
   else sessionStorage.removeItem(storage48)
 }catch{}
}
function bindForm(id,type){
 const form=$('#'+id),box=onlineDraft.text48;
 if(!form||!box)return;
 const input=form.querySelector('input,textarea'),button=form.querySelector('button');
 const label=button.textContent,a=box.fields[id]??={value:''};
 input.value=a.value;
 a.paint=()=>{
   input.readOnly=!!a.busy;
   button.disabled=!!a.busy;
   button.textContent=a.busy?'Enviando…':a.failed?'Reenviar':label;
   if(input.value!==a.value)input.value=a.value;
 };
 a.paint();
 input.oninput=()=>{a.value=input.value;saveText48(box)};
 form.onsubmit=async e=>{
   e.preventDefault();
   if(a.busy||box!==onlineDraft.text48||!roomOpen||scope48(snapshot?.state)!==box.key)return;
   const text=input.value.trim();
   if(!text)return toast(type==='fact'?'Escreva um fato primeiro.':'Digite uma resposta.');
   a.value=input.value;a.busy=true;saveText48(box);a.paint();
   let ok=false;
   try{ok=await send(type,type==='fact'?{text,index:snapshot.state.index}:{text})}
   finally{
     a.busy=false;a.failed=!ok;
     if(ok)a.value='';
     saveText48(box);
     if(box===onlineDraft.text48)a.paint()
   }
 }
}
function chatUI(s){return '<div class="online-chat">'+(s.chat||[]).slice(-12).map(x=>'<p><b>'+esc(name(x.user))+':</b> '+esc(x.text)+'</p>').join('')+'</div>'+formText('clueForm','Escrever dica ou comentário','Enviar mensagem',100)}
function waitText(s){return '<div class="room-wait">Vez de <b>'+esc(name(s.turn))+'</b> · Aguarde sua vez.</div>'}
// Retain a timed answer through redraws and failed requests, within this turn.
const timedKey47='jt-timed-draft-47';
function resetTimed47(){
 try{sessionStorage.removeItem(timedKey47)}catch{}
}
function timedId47(s){
 return JSON.stringify([roomId,me(),s.round,s.game,s.game==='five'?s.startsAt:null])
}
function bindTimed47(s){
 const five=s.game==='five',id=five?'fiveForm':'onlineStop',form=$('#'+id);
 if(!form)return;
 const fields=[...form.querySelectorAll('input')],button=form.querySelector('button');
 const key=timedId47(s),draft=onlineDraft;
 if(draft.timed47?.key!==key){
   const a=draft.timed47={key,values:[],status:''};
   if(!demo)try{
     const old=JSON.parse(sessionStorage.getItem(timedKey47));
     if(old?.key===key&&Array.isArray(old.values)&&old.values.length===fields.length&&old.values.every(v=>typeof v==='string'))a.values=old.values;
   }catch{}
 }
 const a=draft.timed47;
 function save(){
   a.values=fields.map(el=>el.value);
   if(!demo)try{sessionStorage.setItem(timedKey47,JSON.stringify({key,values:a.values}))}catch{}
 }
 a.paint=()=>{
   const busy=a.status==='sending'||a.status==='sent';
   fields.forEach(el=>el.readOnly=busy);
   button.disabled=busy;
   button.textContent=a.status==='sending'?'Enviando…':a.status==='sent'?'Enviado':a.status==='failed'?'Reenviar':five?'Enviar':'Enviar respostas';
 };
 fields.forEach((el,i)=>{el.value=a.values[i]||'';el.oninput=save});
 a.paint();
 form.onsubmit=async e=>{
   e.preventDefault();
   const current=snapshot?.state,t=now();
   if(!roomOpen||!current||current.phase!=='play'||current.review||timedId47(current)!==key||a.status==='sending'||a.status==='sent'||t>=current.deadline)return;
   if(five&&(me()!==current.turn||current.step!=='answer'||t<current.startsAt||!fields[0].value.trim()))return;
   if(!five&&current.submitted.includes(me()))return;
   save();a.status='sending';a.paint();
   const answers=a.values.map(x=>x.trim());
   const ok=await (five?send('answer',{text:answers[0]}):send('stop',{answers}));
   a.status=ok?'sent':'failed';
   if(draft!==onlineDraft||draft.timed47!==a||!snapshot||timedId47(snapshot.state)!==key)return;
   if(ok&&!demo)resetTimed47();
   a.paint();
 }
}
function fiveStage(s){
 const field=s.mode==='remote'&&s.turn===me()&&!demo?formText('fiveForm','Resposta opcional por texto','Enviar',150):'';
 return '<div id="fivePrep">'+round('PREPARE-SE','2')+'</div><div id="fiveLive" hidden>'+promptHTML(s)+onlineTimer(s)+'<div class="hint" id="fiveTip"></div>'+field+'</div>';
}
function tickFive(s){
 const delta=now()-s.startsAt,prep=$('#fivePrep'),live=$('#fiveLive');
 if(!prep||!live)return;
 prep.hidden=delta>=0;live.hidden=delta<0;
 if(delta<0){$('#fivePrep .prompt').textContent=Math.ceil(-delta/1000);return}
 const form=$('#fiveForm');if(form)form.hidden=delta>=5000;
 const example=demo&&delta>=2000?s.example47:null;
 const tip=delta>=5000?'Tempo esgotado!':example?name(s.turn)+' diz “'+example+'”':me()===s.turn?(s.mode==='near'?'Sua vez! Fale em voz alta.':'Fale na chamada ou digite abaixo.'):'Ouça as respostas de '+name(s.turn)+'.';
 if($('#fiveTip').textContent!==tip)$('#fiveTip').textContent=tip;
}
function renderPlay(s){const own=s.turn===me(),secret=snapshot.secret?.view,g=D.games.find(g=>g.id===s.game);let h=onlineHeader()+(s.review?'':turn({name:['emoji','impostor','stop'].includes(s.game)?'Todos jogam':name(s.turn)},g?.name||'Partida'))+(s.game==='five'&&s.step==='answer'&&!s.review?fiveStage(s):(s.game==='cards'?'':s.game==='blind'?watch24(s.target,blindStart||pending45||s.submitted.includes(me())?'hidden':null):promptHTML(s))+onlineTimer(s)),binds=[],acts=[];
if(!s.review&&((s.admin&&['truth','lightning'].includes(s.game))||s.game==='five'||(s.mode==='near'&&s.game==='lightning')))h+='<div class="review-progress">Vez '+((s.sent||0)+1)+' de '+(s.remaining||s.players).length+' · Conferência no final</div>';
if(s.game==='lightning'&&s.lives&&!s.review)h+='<div class="hearts23">'+'❤️'.repeat(s.lives[s.turn]||0)+' · '+esc(name(s.turn))+'</div>';if(secret&&s.game!=='impostor')h+='<div class="notice"><b><i class="glyph lock"></i> Somente você:</b> '+esc(secret)+'</div>';
function add(id,label,fn,style='primary'){acts.push([id,label,fn,style])}
if(s.admin){
 h+=adminPanel(s);binds.push(()=>bindElection(s));
 if(s.admin===me()&&(!s.review||referee(s).id===me()))add('voidOnline','Anular rodada',()=>send('void',{term:s.term}),'admin-cancel');
}
if(s.review)h+=s.review.groupStop?stopGroupUI(s,add,binds):reviewUI(s,add);
else if(s.mode==='near'&&['who','mime','bomb','lightning'].includes(s.game)){
 if(s.game==='who'||s.game==='mime'){
   const mime=s.game==='mime',eligible=mime?!own&&(s.team==='A'?s.teamA:s.teamB).includes(me()):own;
   h+='<div class="hint">'+(mime?(own?'Faça a mímica sem falar.':eligible?'Dê palpites em voz alta. Se acertar, confirme abaixo.':'Acompanhe a mímica da outra equipe.'):(own?'Ouça as dicas e dê palpites em voz alta. Confirme quando acertar.':'Dê dicas em voz alta sem dizer a palavra.'))+'</div>';
   if(eligible)add('spokenGuess',mime?'Nossa equipe acertou!':'Acertei!',()=>send('spokenGuess'));
 }else if(!own)h+=waitText(s);
 else if(s.game==='bomb'){
   h+='<div class="hint">Responda em voz alta e passe a bomba pelo botão.</div>';
   add('passBomb','Respondi, passar!',()=>send('answer',{text:'Resposta falada'}));
 }else{
   h+='<div class="hint">Diga uma palavra em voz alta. O grupo confere as repetições no fim da rodada.</div>';
   add('stuck','Travei!',()=>send('giveup'),'danger');
   add('spokenWord','Falei!',()=>send('spokenWord'));
 }
}
else switch(s.game){
case'friends':h+=friendshipPanel(s,own,host());binds.push(()=>s.step==='write'&&own?bindForm('fact34','fact'):friendshipBind(s,send));break;
case'draw':case'emoji':{
 const artist=s.game==='draw'&&own;
 if(s.picking){
  if(artist)h+='<p>Escolha em segredo. O tempo começa ao tocar.</p>';
  if(artist)(snapshot.secret?.choices||[]).forEach((x,i)=>add('topic'+i,esc(x),()=>send('guess',{text:x}),'secondary'));
  else h+='<p>Aguarde o artista escolher uma palavra.</p>';
  break
 }
 if(s.game==='emoji'&&s.choices){
  if(s.submitted.includes(me()))h+='<div class="room-wait">Não foi dessa vez! Aguarde os outros.</div>';
  else if(locked43===s.round+'|'+me())h+='<div class="room-wait">Palpite enviado…</div>';
  else {h+='<div class="hint">Uma tentativa por pessoa.</div>';s.choices.forEach((x,i)=>add('pick'+i,esc(x),()=>pickOnce43(s,'guess',{text:x}),'secondary'))}
  break
 }
 if(s.game==='draw'){h=onlineHeader()+board(artist,s.challenge,(s.gallery.length+1)+'/'+s.total37+' · '+(artist?secret:name(s.turn)),onlineTimer(s),!!s.clue);binds.push(()=>{const c=$('.sketch');c.dataset.owner=me();c.dataset.round=s.round;drawBoard(clone(s.lines),artist?lines=>queueDrawing(s.round,lines):null,s.challenge)})}
 if(!artist){h+=formText('jtGuess','Seu palpite','Enviar palpite');binds.push(()=>bindForm('jtGuess','guess'))}
 else h+='<p>Os outros jogadores tentam adivinhar no celular.</p>';
 h+='<div id="guessFeed" class="hint">'+guessFeed(s)+'</div>';break;
}
case'truth':if(s.step==='question')h+='<div class="hint">'+(s.mode==='near'?'Responda ou faça o desafio na frente do grupo.':'Use uma chamada com o grupo para responder ou mostrar o desafio.')+'</div>';if(own){if(s.step==='choose'){add('chooseTruth','Verdade',()=>send('choose',{choice:'truth'}),'secondary');add('chooseDare','Desafio',()=>send('choose',{choice:'dare'}))}else{if(!s.jokers?.includes(me()))add('redrawTruth','Trocar · 1 vez',()=>send('choose',{choice:'joker'}),'secondary');add('truthSkip','Pular',()=>send('done',{ok:false}),'ghost');add('truthDone','Concluído',()=>send('done',{ok:true}))}}else h+=waitText(s);break;
case'who':h+=chatUI(s);binds.push(()=>bindForm('clueForm','chat'));if(own){h+=formText('guessForm','Qual é seu palpite?','Adivinhar');binds.push(()=>bindForm('guessForm','guess'))}else h+='<p>Dê dicas sem revelar a palavra.</p>';if(!s.admin&&me()===whoJudge46(s))add('whoCorrect','Marcar acerto',()=>send('validate',{ok:true}),'secondary');break;
case'impostor':{
 if(s.step==='clues'){
  h+=controls(btn('role43','Ver meu papel','secondary'))+'<div id="roleText43"></div>';
  binds.push(privateRole43);
  if(s.mode==='near')h+='<p>Conversem em voz alta. Cada pessoa vota no próprio celular.</p>';
  else{h+=chatUI(s);binds.push(()=>bindForm('clueForm','chat'))}
  h+='<div class="hint">Dê uma dica sem dizer a palavra secreta. O anfitrião abre a votação.</div>';
  if(host())add('startVote','Abrir votação',()=>send('voteStart'))
 }else if(s.submitted.includes(me())||locked43===s.round+'|'+me()){
  h+='<div class="room-wait">Voto enviado · '+s.submitted.length+'/'+s.players.length+'</div>'
 }else{
  const candidates=s.players.filter(p=>p.id!==me());
  h+=select('voteSelect','Em quem você vota?',candidates.map(p=>[p.id,p.name]),vote43);
  binds.push(()=>{
   const sel=$('#voteSelect');sel.value=vote43;avatarVotes('voteSelect',candidates);
   const confirm=$('#voteNow');confirm.disabled=!sel.value;
   const row=body.querySelector('.votes23');
   row?.addEventListener('click',()=>{vote43=sel.value;confirm.disabled=!vote43})
  });
  add('voteNow','Confirmar voto',()=>{const id=val('voteSelect');if(id)pickOnce43(s,'vote',{id})})
 }
 break
}
case'five':
 if(s.step==='ready'){
   const leader=fiveLeader(s);
   h+='<div class="hint">'+(me()===leader?'Quando todos estiverem prontos, inicie '+(own?'sua vez':'a vez de '+esc(name(s.turn)))+'.':'Aguarde o '+(s.admin?'ADM':'anfitrião')+' iniciar. Todos verão a categoria juntos.')+'</div>';
   if(me()===leader)add('fiveReady','Iniciar 5 segundos',()=>send('ready',fiveStart(s)));
 }else if(own&&s.mode==='remote'&&!demo){
   binds.push(()=>bindTimed47(s));
 }
 break;
case'mime':if(me()===s.actor)h+='<div class="hint">Faça a mímica na chamada de vídeo do grupo; não fale a palavra.</div>';else if((s.team==='A'?s.teamA:s.teamB).includes(me())){h+=formText('mimeGuess','Palpite da equipe','Enviar palpite');binds.push(()=>bindForm('mimeGuess','guess'))}else h+='<div class="room-wait">Equipe adversária jogando.</div>';h+=chatUI(s);binds.push(()=>bindForm('clueForm','chat'));if(!s.admin&&host())add('mimeCorrect','Marcar acerto',()=>send('validate',{ok:true}),'secondary');break;
case'stop':h+='<div class="hint">Todas as respostas devem começar com '+esc(s.letter)+'.</div>';if(!s.submitted.includes(me())){h+='<form id="onlineStop">'+s.categories.map((c,i)=>'<label class="field">'+esc(c)+'<input id="os'+i+'" maxlength="60" placeholder="'+esc(s.letter)+'…"></label>').join('')+controls('<button class="primary" type="submit">Enviar respostas</button>')+'</form>';binds.push(()=>bindTimed47(s))}else h+='<div class="room-wait">Respostas enviadas · '+s.submitted.length+'/'+s.players.length+'</div>';if(canFinishStop(s,me()))add('finishStop','Finalizar rodada',()=>finishStop50(s),'secondary');break;
case'bomb':if(own){h+=formText('bombAnswer','Sua resposta','Responder e passar');binds.push(()=>bindForm('bombAnswer','answer'))}else h+=waitText(s);break;
case'cards':h+=deckView(s.deckSize,s.revealed,true,!own);binds.push(()=>bindDeck(true,index=>send('card',{index})));if(!own)h+=waitText(s);break;
case'blind':case'memory':{
 const a=attempt45(s);
 if(a){
   const saved=s.game==='blind'?'Tempo registrado.':'Sequência registrada.';
   h+='<div class="room-wait">'+saved+' '+(a.restored?'Jogada recuperada. Toque em Reenviar.':a.status==='failed'?'Falha no envio. Tente de novo quando a conexão voltar.':a.status==='sent'?'Aguardando a sala…':'Enviando…')+'</div>';
   if(a.status==='failed')add('retry45','Reenviar',()=>submit45(s,a.type));
   break
 }
 if(s.game==='blind'){if(!s.submitted.includes(me())){h+='<div class="room-wait" id="blindWait">'+(blindStart?'Cronômetro rodando…':'Inicie quando estiver pronto.')+'</div>';if(!blindStart)add('onlineBlindStart','Iniciar cronômetro',()=>{blindStart=performance.now();lastRender='';render()});else add('onlineBlindEnd','PARAR!',()=>{const elapsed=(performance.now()-blindStart)/1000;blindStart=0;submit45(s,'blind',{elapsed})},'danger')}else h+='<div class="room-wait">Tempo enviado · '+s.submitted.length+'/'+s.players.length+'</div>';break}
 h+='<div class="notice" id="onlineMemoryMessage">Rodada '+s.level+' · Memorize</div><div class="memory-grid online-memory">'+['#fa526e','#52df98','#5ba8fe','#ffcf46'].map((c,i)=>'<button data-online-pad="'+i+'" class="memory-pad" style="--pad:'+c+'" '+(!own?'disabled':'')+'>'+['◆','●','■','▲'][i]+'</button>').join('')+'</div>';binds.push(()=>{const key=s.round+'-'+s.level+'-'+me();const viewer=me();if(memoryShown!==key){memoryShown=key;memoryInput=[];const pads=$$('[data-online-pad]');pads.forEach(p=>p.disabled=true);s.sequence.forEach((v,i)=>setTimeout(()=>{if(me()!==viewer||snapshot?.state.round!==s.round||snapshot?.state.level!==s.level||!roomOpen)return;const pad=$('[data-online-pad="'+v+'"]');if(pad){pad.classList.add('lit');setTimeout(()=>pad.classList.remove('lit'),350)}},350+i*650));setTimeout(()=>{if(me()!==viewer||snapshot?.state.round!==s.round||snapshot.state.level!==s.level||!roomOpen)return;$$('[data-online-pad]').forEach(p=>p.disabled=!own);if($('#onlineMemoryMessage'))$('#onlineMemoryMessage').textContent=own?'Repita a sequência!':'Aguardando o jogador.'},400+s.sequence.length*650)}$$('[data-online-pad]').forEach(p=>p.onclick=()=>{if(!own)return;memoryInput.push(Number(p.dataset.onlinePad));p.classList.add('lit');setTimeout(()=>p.classList.remove('lit'),190);if(memoryInput.length===s.sequence.length){$$('[data-online-pad]').forEach(p=>p.disabled=true);submit45(s,'memory',{sequence:memoryInput,level:s.level});memoryInput=[]}})});break;
}
case'lightning':h+='<div class="hint">Palavras usadas: '+esc([...s.words,...(s.lapWords||[])].join(', ')||'nenhuma')+'</div>';if(own){h+=formText('lightningWord','Digite uma palavra','Enviar palavra');binds.push(()=>bindForm('lightningWord','word'));add('lightningGiveUp','Travei!',()=>send('giveup'),'danger')}else h+=waitText(s);break;
}
h+=buttonActions(acts.filter(a=>a[0]!=='voidOnline'));if(acts.some(a=>a[0]==='voidOnline'))h+='<details class="matchMore"><summary>Ações do ADM</summary>'+buttonActions(acts.filter(a=>a[0]==='voidOnline'))+'</details>';if(host()&&!demo)h+='<details class="matchMore"><summary>Opções da sala</summary>'+controls(btn('abortRound','Voltar ao lobby','ghost'))+'</details>';setBody(h);if(s.game==='bomb'&&!s.review)burn40(s.fuse40,now);bindLeave();binds.forEach(f=>f());bindActions(acts);on('abortRound',lobby);startClock(s)}
function guessFeed(s){return s.chat.slice(-4).map(x=>esc(name(x.user))+' · '+esc(x.text)).join('<br>')||'Aguardando palpites…'}
// The room accepts 15 actions per five seconds. Keep only the latest full
// canvas and leave room for the topic choice and network jitter.
function currentInk52(packet){
 const s=snapshot?.state;
 return roomOpen&&!demo&&!snapshot?.closed&&roomId===packet.room&&s?.round===packet.round&&
  s.game==='draw'&&s.phase==='play'&&s.drawStep==='paint'&&!s.picking&&s.turn===me()
}
function queueDrawing(round,lines){
 if(demo){process(snapshot.state,snapshot.hostSecrets,{user_id:me(),payload:{type:'ink',data:packInk(lines),round},created_at:new Date().toISOString()});return}
 const packet={room:roomId,round,lines};
 if(!currentInk52(packet))return;
 pendingInk=packet;
 flushInk52()
}
async function flushInk52(){
 if(uploading||inkTimer52!==null||!pendingInk)return;
 const packet=pendingInk;
 if(!currentInk52(packet)){pendingInk=null;return}
 const wait=nextInk52-performance.now();
 if(wait>0){
  inkTimer52=setTimeout(()=>{inkTimer52=null;flushInk52()},Math.ceil(wait));
  return
 }
 pendingInk=null;uploading=true;nextInk52=performance.now()+400;
 try{
  const payload={type:'ink',round:packet.round,data:packInk(packet.lines)};
  await rpc('festa_room_action',{p_room:packet.room,p_payload:payload});
  if(currentInk52(packet)){if(host())syncSoon43();else signalRoom43('action')}
 }catch{
  if(currentInk52(packet)){
   pendingInk??=packet;
   nextInk52=performance.now()+1200
  }
 }finally{uploading=false;flushInk52()}
}
let fxOnlineKey='';
function roomSound(s){
 const key=[s.game,s.round,s.phase,!!s.review,s.revealed?.length].join('|');
 if(key===fxOnlineKey)return;
 fxOnlineKey=key;
 if(s.game==='cards'&&s.phase==='play')playCue(s.revealed?.length?'snap':'shuffle');
 if(s.game==='bomb'&&s.phase==='play'&&s.review)playCue('boom');
}
function render(){if(!roomOpen||!snapshot||!modal.open)return;const s=snapshot.state;const key=String(snapshot.closed)+':'+snapshot.revision+':'+snapshot.members.map(x=>[x.id,x.avatar,s.phase==='lobby'&&x.away].join('-')).join(',')+':'+snapshot.host+':'+(snapshot.screen||'')+':'+s.phase;if(key===lastRender)return;lastRender=key;
body.dataset.scene=s.game||'';body.dataset.match=!snapshot.closed&&s.phase!=='lobby'?'yes':'no';
reactionRoom(body.dataset.match==='yes'&&!demo?s.round:null);
if(!demo&&(snapshot.closed||s.phase!=='play'||s.review||!['five','stop'].includes(s.game)||(s.game==='five'&&(s.step!=='answer'||s.turn!==me()))||s.submitted?.includes(me())))resetTimed47();
attempt45(s);if(!snapshot.closed)roomSound(s);if(localRound!==s.round){locked43='';vote43='';localRound=s.round;onlineDraft={};blindStart=0;memoryInput=[];memoryShown=''}
syncText48(s);
if(snapshot.closed){setBody(round('SALA ENCERRADA','Até a próxima!')+controls(btn('closeOnline','Voltar')));on('closeOnline',()=>{save('ff-room-'+me(),null);roomId=null;closeModal()});return}
if(s.game==='draw'&&s.phase==='play'&&['pause','vote'].includes(s.drawStep))return display37(s);
const canvas=body.querySelector('.sketch');
if(s.phase==='play'&&s.game==='draw'&&canvas?.dataset.round===s.round&&canvas.dataset.owner===me()){
 if(s.turn!==me()){canvas.lines=s.lines;paint(canvas,s.lines,canvas.fade)}tick37(canvas,(s.deadline-now())/1000,s.duration,s.clue);$('#guessFeed').innerHTML=guessFeed(s);return;
}
if(s.game==='draw'&&s.phase!=='lobby')modal.scrollTop=0;
if(s.phase==='lobby')lobbyUI();else if(s.phase==='play')renderPlay(s);else if(s.phase==='result'){if(lastWin!==s.round){lastWin=s.round;if(s.game==='cards'){playCue('snap');playCue('blast')}else playCue(/BOOM/.test(s.prompt)?'boom':verdict(s)==='DERROTA'?'miss':s.prompt==='Tempo esgotado'?'time':'win')}clearInterval(localTimer);setBody(onlineHeader()+round(verdict(s),s.prompt,(s.game==='cards'?'<div class="final-card">'+playingCard(s.revealed.at(-1),'exploded',true,true,true)+'</div>':'')+(s.finalTimes?'':'<p>'+esc(s.detail||'')+'</p>'),true)+(s.finalTimes?watchResults24(s.finalTimes.map(r=>({p:{name:name(r.id)},t:r.t})),s.target,Math.max(0,s.finalTimes.findIndex(r=>r.id===me()))):'')+(s.admin?adminPanel(s):'')+scoreHTML(s)+(demo||host()?(available53(s.mode,s.game)?controls(btn(demo?'practiceAgain':'roomAgain','Jogar novamente')):'')+controls(btn('returnLobby','Voltar à sala','ghost')):'<div class="room-wait">Aguardando o anfitrião iniciar a próxima partida.</div>'));bindLeave();if(s.admin)bindElection(s);on('returnLobby',demo?practiceLobby:lobby);
 if(demo)on('practiceAgain',()=>{
   if(snapshot.state!==s)return;
   clearTimeout(demo.job);demo.busy=false;
   startPractice44(D.games.find(g=>g.id===s.game),{...s.options,admin:s.admin||''});
 });
 else if(host())on('roomAgain',()=>hostStart(true));
 if(s.game==='draw'&&s.awards){body.querySelector('.round-card').insertAdjacentHTML('afterend',album37(s.gallery,s.awards));bindAlbum37(s.gallery)}else if(s.game==='draw')gallery34(s.gallery);
 if(s.tally34)body.querySelector('.round-card').insertAdjacentHTML('afterend',reveal34(s.tally34,s.spy34))
}}
function finishVotes(s,m){s.tally34=tally34(s.players,Object.values(m.votes));s.spy34=m.impostor;const votes=Object.values(m.votes||{}),counts={};votes.forEach(v=>counts[v]=(counts[v]||0)+1);const max=Math.max(0,...Object.values(counts)),winners=Object.keys(counts).filter(id=>counts[id]===max),win=winners.length===1&&winners[0]===m.impostor;if(win)s.players.filter(x=>x.id!==m.impostor).forEach(x=>award(s,x.id));else award(s,m.impostor,2);result(s,win?'Impostor descoberto!':'O impostor venceu!',name(m.impostor)+' era o impostor. Palavra: '+m.word)}
async function finishStop50(s){
 if(sending||!canFinishStop(s,me())||snapshot.state.round!==s.round)return;
 const answers=s.submitted.includes(me())?undefined:s.categories.map((_,i)=>val('os'+i).trim());
 const button=$('#finishStop');
 button.disabled=true;
 const ok=await send('stopEnd',answers?{answers}:{});
 if(!ok)button.disabled=false
}
function canFinishStop(s,id){return !s.review&&s.phase==='play'&&id===(s.admin||snapshot.host)}
function collectStop50(s,m,u,p,at){
 const finish=p.type==='stopEnd';
 if(s.review||(finish?!canFinishStop(s,u):p.type!=='stop'))return;
 if(Array.isArray(p.answers)&&!s.submitted.includes(u)&&!(at>s.deadline+500)){
  m.answers[u]=s.categories.map((_,i)=>String(p.answers[i]||'').trim().slice(0,60));
  s.submitted.push(u)
 }
 if(finish||s.submitted.length===s.players.length)stopScore(s,m)
}
function voteStop50(s,m,u,p,at){
 if(s.deadline&&(!Number.isFinite(at)||at>=s.deadline))return;
 const r=s.review;
 if(p.type!=='judge'||p.number!==r.number||!r.voters.includes(u)||r.done.includes(u))return;
 const eligible=r.rows.filter(x=>x.id!==u);
 if(!Array.isArray(p.marks)||p.marks.length!==eligible.length||!p.marks.every(x=>typeof x==='boolean'))return;
 eligible.forEach((x,i)=>{if(p.marks[i])m.approvals50[x.key]++});
 r.done.push(u);
 if(r.done.length===r.voters.length)finishVotes51(s,m)
}
function finishVotes51(s,m){
 const {rows,done,voters}=s.review;
 const voted=new Set(done);
 for(const x of rows){
  const count=voted.size-Number(voted.has(x.id));
  if(m.approvals50[x.key]*2<=count)m.answers[x.id][x.col]=''
 }
 delete s.review;delete m.approvals50;
 stopScore(s,m);
 if(done.length<voters.length)s.detail+=' Tempo esgotado. Votos recebidos: '+done.length+' de '+voters.length+'.'
}
function startVotes51(s){
 s.duration=30;s.deadline=now()+s.duration*1000
}
function stopScore(s,m){
 if(!s.admin&&s.sheet===undefined){
  s.sheet=0;delete s.deadline;delete s.duration;
  const rows=[];
  for(const {id} of s.players)(m.answers[id]||[]).forEach((text,col)=>{
   if(norm(text).startsWith(norm(s.letter)))rows.push({id,col,text,key:rows.length})
  });
  const voters=s.players.map(x=>x.id).filter(id=>rows.some(x=>x.id!==id));
  if(voters.length){
   startVotes51(s);s.review={groupStop:true,number:1,rows,voters,done:[]};m.approvals50=rows.map(()=>0);
   s.label='CONFERÊNCIA';s.prompt='Validação do grupo';return
  }
 }
if(s.admin&&s.sheet===undefined){s.sheet=0;delete s.deadline;delete s.duration;nextSheet(s,m);return}
const answers=m.answers||{},ids=s.players.map(x=>x.id),totals={};for(const id of ids){let total=0;for(let i=0;i<s.categories.length;i++){let a=norm(answers[id]?.[i]);if(!a||!a.startsWith(norm(s.letter)))continue;let dup=ids.some(other=>other!==id&&norm(answers[other]?.[i])===a);total+=dup?5:10}totals[id]=total;award(s,id,total)}const best=Math.max(...Object.values(totals)),leaders=ids.filter(id=>totals[id]===best);
const summary=best===0?'Ninguém pontuou.':leaders.length>1?'Empate com '+best+' pontos: '+leaders.map(name).join(', ')+'.':name(leaders[0])+' fez '+best+' pontos.';
result(s,'Stop!',summary+(s.admin?' Respostas conferidas.':' Conferência encerrada.'))}
function blindScore(s,m){let arr=s.players.map(p=>({id:p.id,t:m.times?.[p.id]})).filter(x=>Number.isFinite(x.t)).sort((a,b)=>distance45(a.t,s.target)-distance45(b.t,s.target));if(!arr.length){result(s,'Sem resultados','Nenhum tempo enviado.');return}s.finalTimes=arr;const best=distance45(arr[0].t,s.target),leaders=arr.filter(x=>distance45(x.t,s.target)===best);
leaders.forEach(x=>award(s,x.id,2));
result(s,leaders.length>1?'Empate! '+leaders.map(x=>name(x.id)).join(' · '):name(arr[0].id)+' venceu!',arr.map(x=>name(x.id)+': '+time38(x.t)).join(' · '))}
function eliminate(s,id,why){if(s.lives&&--s.lives[id]>0){rotate(s,s.remaining);s.deadline=now()+s.duration*1000;s.detail=why;return}const ix=s.remaining.indexOf(id);s.remaining=s.remaining.filter(x=>x!==id);if(s.remaining.length<=1){if(s.remaining[0])award(s,s.remaining[0],2);result(s,'Vencedor: '+name(s.remaining[0]),name(id)+' eliminado. '+why);return}s.turn=s.remaining[ix%s.remaining.length];s.deadline=now()+s.duration*1000;s.detail=why}
function process(s,secrets,a){const p=a.payload,u=a.user_id,m=meta(s,secrets),member=s.players.some(x=>x.id===u),own=u===s.turn,byHost=u===snapshot.host;if(p.round!==s.round||!member)return;
if(s.admin&&p.type==='elect'){elect(s,p,u,secrets,m);return}
if(s.phase!=='play')return;
if(s.review?.groupStop){voteStop50(s,m,u,p,Date.parse(a.created_at));return}
if(s.game==='draw'&&s.drawStep!=='paint'){act37(s,secrets,m,u,p,byHost);return}
if(s.game==='friends'){friendshipAction(s,m,u,p,snapshot.host,x=>award(s,x.id));return}
const text=String(p.text||'').trim().slice(0,150);
if(['draw','emoji'].includes(s.game)){
 if(s.picking){
  if(own&&p.type==='guess'&&secrets[u]?.choices?.includes(text)){
   m.word=text;delete secrets[u].choices;secrets[u].view=text;s.picking=false;s.prompt='Que desenho é esse?';s.duration=secs37(s.options,s.challenge);s.deadline=now()+s.duration*1000;if(s.options.hints37==='on')s.clue=clue37(text,0)
  }
  return
 }
 if(Date.parse(a.created_at)>s.deadline)return;
 if(s.game==='draw'&&own){
  if(p.type==='ink'){
   const lines=unpackInk(p.data);
   if(s.challenge===1&&lines.length>1)return;
   if(s.challenge===2&&lines.some(l=>l[0]%13!==6&&l[0]%13!==lines[0][0]%13))return;
   s.lines=lines
  }
  return
 }
 if(p.type!=='guess'||!text)return;
 if(s.game==='emoji'){
  if(s.submitted.includes(u)||!s.choices?.includes(text))return;
  s.submitted.push(u);
  if(!correct(m.word,text)){if(s.submitted.length===s.players.length)result(s,'Ninguém acertou!',m.word.split('|')[0]);return}
 }
 if(correct(m.word,text)){award(s,u,s.game==='emoji'?2:1);if(s.game==='draw'){award(s,s.turn);end37(s,m,name(u)+' acertou!');return}result(s,name(u)+' acertou!',m.word.split('|')[0]+(s.game==='draw'?' · Artista e vencedor ganharam um ponto.':' · +2 pontos'))}
 else{s.chat.push({user:u,text});s.chat=s.chat.slice(-5)}
 return
}
if(p.type==='chat'&&['who','mime','impostor'].includes(s.game)&&(s.game!=='impostor'||s.step==='clues')&&text){s.chat.push({user:u,text:text.slice(0,100)});s.chat=s.chat.slice(-20);return}
if(s.deadline&&new Date(a.created_at).getTime()>s.deadline+500&&['five','who','mime','stop','lightning'].includes(s.game)&&!['validate','stopEnd'].includes(p.type))return;
if(s.mode==='near'&&!s.review){
 if(p.type==='spokenGuess'){
   const eligible=s.game==='who'?own:s.game==='mime'&&u!==s.actor&&(s.team==='A'?s.teamA:s.teamB).includes(u);
   if(eligible)process(s,secrets,{...a,payload:{...p,type:'guess',text:m.word}});
   return;
 }
 if(p.type==='spokenWord'&&s.game==='lightning'&&own){collect(s,m,u,'Palavra falada');return}
}
if((s.admin||s.game==='five'||(s.mode==='near'&&s.game==='lightning'))&&judgedAction(s,m,a,text))return;
switch(s.game){
case'truth':
 if(own&&p.type==='choose'&&s.step==='question'&&p.choice==='joker'&&!s.jokers?.includes(u)){
  (s.jokers??=[]).push(u);s.prompt=chooseUnique(D.truth[s.options.level||'leve'][s.label==='VERDADE'?'truth':'dare']);break
 }
 if(own&&p.type==='choose'&&s.step==='choose'&&['truth','dare'].includes(p.choice)){s.step='question';s.label=p.choice==='truth'?'VERDADE':'DESAFIO';s.prompt=chooseUnique(D.truth[s.options.level||'leve'][p.choice])}else if(own&&p.type==='done'&&s.step==='question'){if(p.ok)award(s,u);result(s,p.ok?'Desafio concluído!':'Rodada pulada',name(u)+' finalizou a rodada.')}break;
case'who':if((own&&p.type==='guess'&&norm(text)===norm(m.word))||(u===whoJudge46(s)&&p.type==='validate')){award(s,s.turn);result(s,'Acertou!',name(s.turn)+' adivinhou: '+m.word)}else if(own&&p.type==='guess'){s.chat.push({user:u,text:'Palpite: '+text});s.chat=s.chat.slice(-20)}break;
case'impostor':if(byHost&&p.type==='voteStart'&&s.step==='clues'){s.step='vote';s.prompt='Vote em segredo';s.label='VOTAÇÃO'}else if(p.type==='vote'&&s.step==='vote'&&!s.submitted.includes(u)&&p.id!==u&&s.players.some(x=>x.id===p.id)){m.votes[u]=p.id;s.submitted.push(u);if(s.submitted.length===s.players.length)finishVotes(s,m)}break;
case'five':
 if(p.type==='ready'&&s.step==='ready'&&u===fiveLeader(s)&&p.turn===s.turn&&p.term===s.term){
   s.step='answer';s.label='FALE TRÊS ITENS';s.prompt=m.category;
   if(demo)s.example47=s.turn!=='you'&&words45[m.category]?shuffle(words45[m.category].split(' ')).slice(0,3).join(', '):null;
   s.startsAt=now()+2000;s.deadline=s.startsAt+5000;s.duration=5;
 }
 break;
case'mime':if((p.type==='guess'&&u!==s.actor&&(s.team==='A'?s.teamA:s.teamB).includes(u)&&norm(text)===norm(m.word))||(byHost&&p.type==='validate')){(s.team==='A'?s.teamA:s.teamB).forEach(id=>award(s,id));result(s,'Equipe '+s.team+' acertou!',m.word)}else if(p.type==='guess'&&text){s.chat.push({user:u,text:'Palpite: '+text});s.chat=s.chat.slice(-20)}break;
case'stop':collectStop50(s,m,u,p,Date.parse(a.created_at));break;
case'bomb':if(own&&p.type==='answer'&&text){if(new Date(a.created_at).getTime()>=m.explodeAt)return;rotate(s);s.prompt=chooseUnique(D.bomb)}break;
case'cards':if(own&&p.type==='card'&&Number.isInteger(p.index)&&p.index>=0&&p.index<s.deckSize&&!s.revealed.includes(p.index)){s.revealed.push(p.index);if(p.index===m.bomb){s.players.filter(x=>x.id!==u).forEach(x=>award(s,x.id));result(s,'💥 Bomba encontrada!',name(u)+' virou a carta da bomba.')}else rotate(s)}break;
case'memory':
  if(own&&p.type==='memory'&&Array.isArray(p.sequence)&&p.level===s.level){
    if(JSON.stringify(p.sequence)===JSON.stringify(s.sequence)){
      award(s,u,1);
      s.completions++;
      if(s.completions===20){result(s,'Memória incrível!','20 sequências completas!');break;}
      rotate(s);
      s.level++;
      s.sequence.push(Math.floor(Math.random()*4));
      s.prompt=name(u)+' acertou! Vez de '+name(s.turn)+'.';
    }else result(s,'Sequência incorreta',name(u)+' errou. Sequências completas: '+s.completions+'.');
  }
  break;
case'blind':if(p.type==='blind'&&!s.submitted.includes(u)&&typeof p.elapsed==='number'&&Number.isFinite(p.elapsed)&&p.elapsed>=0){m.times[u]=p.elapsed;s.submitted.push(u);if(s.submitted.length===s.players.length)blindScore(s,m)}break;
case'lightning':if(own&&p.type==='word'&&text){const w=norm(text);if(s.words.some(x=>norm(x)===w)){eliminate(s,u,'Palavra repetida');break}s.words.push(text.slice(0,60));if(s.words.length>=100){result(s,'Fim da rodada','100 palavras válidas.');break}rotate(s,s.remaining);s.deadline=now()+s.duration*1000}else if(own&&p.type==='giveup')eliminate(s,u,'Travou!');break;
}}
function timeouts(s,secrets){const m=meta(s,secrets);if(s.phase!=='play')return false;
 if(s.review?.groupStop){
  if(!s.deadline){startVotes51(s);return true}
  if(now()<s.deadline)return false;
  finishVotes51(s,m);return true
 }
 if(s.review)return false;if(s.game==='bomb'&&m.explodeAt<=now()){if(s.admin){beginReview(s,m);return true}s.players.filter(x=>x.id!==s.turn).forEach(x=>award(s,x.id));result(s,'💥 BOOM!',name(s.turn)+' ficou com a bomba.');return true}if(s.game==='draw'&&s.deadline){
 const left=(s.deadline-now())/1000;
 if(left<=0){end37(s,m,'Tempo esgotado');return true}
 if(s.options.hints37==='on'){const hint=clue37(m.word,stage37(left,s.duration));if(s.clue!==hint){s.clue=hint;return true}}
}
if(!s.deadline||s.deadline>now())return false;
if(s.game==='five'){
 const sample=demo?s.example47:null;delete s.example47;
 collect(s,m,s.turn,m.category+' · '+(m.typed||sample||'Falou três itens em 5 segundos?'));return true;
}
if((s.admin||s.mode==='near')&&s.game==='lightning'){collect(s,m,s.turn,'Tempo esgotado',true);return true}
if(s.admin&&['mime','who'].includes(s.game)){beginReview(s,m);return true}
switch(s.game){case'draw':case'emoji':result(s,'Tempo esgotado','Resposta: '+m.word.split('|')[0]);return true;case'who':result(s,'Tempo esgotado','A palavra era '+m.word);return true;case'mime':result(s,'Tempo esgotado','A palavra era '+m.word);return true;case'stop':stopScore(s,m);return true;case'lightning':eliminate(s,s.turn,'Tempo esgotado!');return true}return false}
async function poll(){if(polling||!roomId||!roomOpen)return;polling=true;const requestedAt=Date.now();const target=roomId;try{const r=await rpc('junta_sync',{p_room:target,p_avatar:myIcon()});if(!roomOpen||demo||target!==roomId||snapshot?.revision>r.revision)return;
 if(reconnecting){reconnecting=false;toast('Conexão restabelecida');$('#jtLost')?.remove()}
 if(snapshot&&snapshot.host!==r.host)toast(name(r.host)+' assumiu a sala.');
 snapshot=r;const receivedAt=Date.now();if(receivedAt-requestedAt<2000||!offset)offset=Number(r.serverTime)-(receivedAt+requestedAt)/2;if(r.closed){sessionStorage.removeItem('jt-active');save('ff-room-'+me(),null);render();stopSync43();clearInterval(interval);return}if(host()&&(r.state.phase==='play'||(r.state.phase==='result'&&r.state.admin))&&!sending){const state=clone(r.state),secrets=clone(r.hostSecrets||{}),acts=r.actions||[];let changed=false;for(const a of acts){process(state,secrets,a);state.lastAction=Number(a.id);changed=true}if(state.phase==='play')changed=timeouts(state,secrets)||changed;
const memberIds=new Set(r.members.map(p=>p.id));if(state.phase==='play'&&state.players.some(p=>!memberIds.has(p.id))){result(state,'Jogador saiu','Voltem ao lobby e iniciem uma nova rodada.');changed=true}
if(changed)await updateState(state,secrets);else render()}else render()}catch(e){if(roomOpen&&target===roomId&&!demo){
 if(/Sem acesso|não encontrada/i.test(e.message)){clearAttempt46();clearText48();sessionStorage.removeItem('jt-active');stopSync43();clearInterval(interval);roomOpen=false;save('ff-room-'+me(),null);setBody('<p>Você não está mais nesta sala.</p>');return}
 reconnecting=true;if(!$('#jtLost'))body.insertAdjacentHTML('afterbegin','<div class="notice" id="jtLost">Reconectando à sala…</div>');
 const t=$('#roomError');if(t)t.textContent='Conexão instável: '+e.message;else if(!snapshot){setBody('<p class="room-error">'+esc(e.message)+'</p>'+controls(btn('backOnline','Voltar','ghost')));on('backOnline',()=>{save('ff-room-'+me(),null);roomId=null;openOnline()})}}}finally{polling=false;if(queued43){queued43=false;syncSoon43()}}}
async function enterRoom(id,initialMode){sessionStorage.setItem('jt-active',JSON.stringify({id,uid:me()}));if(location.hash)history.replaceState(null,'',location.pathname+location.search);roomId=id;snapshot=null;restoreAttempt46();save('ff-room-'+me(),id);showModal('Sala online','🌐','<div class="room-wait">Conectando à sala…</div><p id="roomError" class="room-error"></p>');roomOpen=true;lastRender='';clearInterval(interval);
if(initialMode)try{
 const initial=await rpc('junta_sync',{p_room:id,p_avatar:myIcon()});
 if(!roomOpen||roomId!==id||demo)return;
 snapshot=initial;
 await updateState({...initial.state,mode:initialMode});
}catch(e){toast('Confira o modo da sala ao reconectar.')}
if(!roomOpen||demo||roomId!==id)return;
try{openSync43(id)}catch{signal43=null}
interval=setInterval(poll,900);await poll()}
async function openOnline(){cleanup();if(!configured){showModal('Jogar online','🌐','<p>Crie uma sala ou entre com o código para jogar de outro celular.</p><div class="notice">Conecte o Supabase para habilitar as salas online. Os jogos locais continuam disponíveis.</div>'+controls(btn('stayLocal','Jogar local')));on('stayLocal',()=>{closeModal();navigate('games')});return}
await window.authStart;if(!supa)await initAuth();if(!user){showModal(location.hash.startsWith('#sala=')?'Convite para jogar':modeTitle(preferredMode),'🌐','<div class="round-card"><span class="overline">MULTIPLAYER</span><div class="prompt">'+(location.hash.startsWith('#sala=')?'Sala '+esc(location.hash.slice(6,12)):modeTitle(preferredMode))+'</div><p>'+(location.hash.startsWith('#sala=')?'O código já está preenchido.':modeInfo(preferredMode))+'</p><p>Entre na conta para criar ou acessar uma sala.</p></div>'+controls(btn('onlineGuest','Local','ghost'),btn('onlineLogin','Entrar / criar conta')));on('onlineGuest',()=>{closeModal();navigate('games')});on('onlineLogin',()=>{window.onlineAfterLogin=true;account()});return}
const remembered=load('ff-room-'+me(),null);showModal(modeTitle(preferredMode),'🌐','<p>'+modeInfo(preferredMode)+'</p>'+btn('createRoom','+ CRIAR SALA')+(remembered?controls(btn('resumeRoom','Voltar à última sala','secondary')):'')+'<div class="setup"><form id="joinRoomForm"><label class="field">Código da sala<input class="textinput room-code-input" id="roomCode" placeholder="ABC123" maxlength="6" minlength="6" required pattern="[A-Za-z0-9]{6}" autocomplete="off"></label>'+controls('<button class="secondary" type="submit">Entrar na sala</button>')+'</form></div><p id="roomError" class="room-error"></p>');const inviteCode=location.hash.match(/^#sala=([a-z0-9]{6})$/i)?.[1];if(inviteCode){$('#roomCode').value=inviteCode;$('#joinRoomForm').scrollIntoView({block:'center'})}on('createRoom',async()=>{if(sending)return;sending=true;try{const r=await rpc('festa_create_room');await enterRoom(r.id,preferredMode)}catch(e){$('#roomError').textContent=e.message}finally{sending=false}});on('resumeRoom',()=>enterRoom(remembered));$('#joinRoomForm').onsubmit=async e=>{e.preventDefault();if(sending)return;sending=true;try{const r=await rpc('festa_join_room',{p_code:val('roomCode').toUpperCase()});await enterRoom(r.id)}catch(e){$('#roomError').textContent=e.message}finally{sending=false}}}
// Local practice room. No Supabase writes, room codes, accounts or saved scores.
let demo=null;
const seats=[{id:'you',name:'Você',icon:'person'},{id:'lu',name:'Lucas',icon:'who'},{id:'ma',name:'Maria',icon:'memory'},{id:'pe',name:'Pedro',icon:'impostor'}];
function seatBar(){
 return '<div class="seat-bar">'+seats.map(p=>'<button class="seat" data-seat="'+p.id+'" aria-pressed="'+(me()===p.id)+'">'+portrait(p.avatar)+''+p.name+'</button>').join('')+'</div>';
}
function practiceOpen(){
 seats.forEach((p,i)=>p.avatar=i?[0,5,7,12][i]:myIcon());
 cleanup();document.body.classList.add("in-practice");roomId=null;offset=0;roomOpen=true;gameState=null;activeGame=null;
 demo={mode:preferredMode,seat:'you',game:'five',admin:'you',drafts:{},times:{},message:'',first:true};
 snapshot={host:'you',members:clone(seats),state:{phase:'lobby',scores:{}},revision:0,hostSecrets:{}};
 showModal('Sala de treino','🌐','');
 practiceLobby();
 interval=setInterval(()=>{
   if(!demo||!modal.open||snapshot.state.phase!=='play')return;
   if(timeouts(snapshot.state,snapshot.hostSecrets))practiceRefresh();
 },150);
}
function practiceLobby(){
 clearInterval(localTimer);clearTimeout(demo.job);demo.busy=false;
 const prior=snapshot.state;
 snapshot.state={phase:'lobby',played46:prior.played46||{},gallery:prior.gallery||[],scores:prior.scores,roundNumber:prior.roundNumber||0,jokers:prior.game==='truth'?prior.jokers:[]};delete body.dataset.scene;delete body.dataset.match;
 demo.seat='you';demo.message='';snapshot.hostSecrets={};snapshot.secret=null;
 const games=catalog53(demo.mode);
 if(!available53(demo.mode,demo.game))demo.game=games[0][0];
 setBody('<div class="practice-intro"><b>SIMULAÇÃO • 4 CELULARES</b><p>Você é o anfitrião. Os outros três jogadores são virtuais. Os pontos ficam só neste treino.</p></div>'+seatBar()+
 '<div class="setup">'+select('practiceMode','Como vão jogar?',[['near','Juntos · um por celular'],['remote','À distância']],demo.mode)+select('practiceGame','Escolha o jogo',games,demo.game)+'<div id="practiceOptions"></div></div><div class="practice-guide" id="practiceGuide"></div>'+
 controls(btn('practiceStart','Iniciar treino'))+
 (prior.roundNumber?scoreHTML(snapshot.state):''));
 modal.scrollTop=0;
 function options(){
   const g=D.games.find(x=>x.id===val('practiceGame'));
   demo.game=g.id;
   $('#practiceOptions').innerHTML=adminPicker(g,seats,demo.admin)+(g.id==='stop'?picker41(demo.topics41):g.id==='blind'?blindPicker38(demo.target):g.id==='draw'?setup37(demo.draw):g.id==='lightning'?lightningPicker('practiceSeconds',demo.seconds):g.id==='cards'?deckPicker('practiceSize',4):'');
   $('#practiceGuide').textContent=g.id==='five'?'O ADM ou anfitrião inicia cada vez. Lucas responde primeiro. Confira as respostas no fim da rodada.':g.rules;
 }
 $('#practiceMode').onchange=()=>{
   demo.mode=val('practiceMode');
   const list=catalog53(demo.mode),keep=available53(demo.mode,demo.game);
   $('#practiceGame').replaceChildren(...list.map(([id,name])=>new Option(name,id,false,id===demo.game)));
   if(!keep)options()
 };
 $('#practiceGame').onchange=options;options();
 $$('[data-seat]').forEach(b=>{b.disabled=true});
 on('practiceStart',()=>{
   const g=D.games.find(x=>x.id===demo.game);
   if(val('fixedAdmin')!==undefined)demo.admin=val('fixedAdmin');
   demo.mode=val('practiceMode');
   if(g.id==='draw')demo.draw=prefs37();
   if(g.id==='stop')demo.topics41=readStop41();
   if(g.id==='blind')demo.target=readGoal38();
   if(g.id==='lightning')demo.seconds=Number(val('practiceSeconds'))||5;
   startPractice44(g,{mode:demo.mode,admin:demo.admin,deckSize:deckSize(val('practiceSize')),level:'leve',duration:g.id==='lightning'?demo.seconds:60,target:demo.target||10,topics41:g.id==='stop'?demo.topics41:[],...(g.id==='draw'?demo.draw:{})});
 });
}
function startPractice44(g,options){
   if(!g||!available53(options.mode,g.id))return practiceLobby();
   const {s,secs}=buildRound(g,options);
   const m=meta(s,secs);
   s.turn=g.id==='five'?'lu':['who','mime','draw'].includes(g.id)?s.turn:'you';

   snapshot.state=s;snapshot.hostSecrets=secs;
   demo.seat='you';demo.drafts={};demo.times={};demo.admin=s.admin??demo.admin;
   demo.message='';onlineDraft={};blindStart=0;
   practiceRefresh();
}
function practiceRefresh(){
 if(!demo||!modal.open)return;
 snapshot.secret=snapshot.hostSecrets[me()]||null;
 snapshot.revision++;render();modal.scrollTop=0;
}
function practiceSeat(id){
 if(!demo||id===me())return;
 demo.drafts[me()]=onlineDraft;demo.times[me()]=blindStart;
 demo.seat=id;vote43='';onlineDraft=demo.drafts[id]||{};blindStart=demo.times[id]||0;
 memoryShown='';memoryInput=[];practiceRefresh();
}
function practiceAction(id,type,data={},message=''){
 const s=snapshot.state;
 if(s.phase==='lobby')return;
 if(!timeouts(s,snapshot.hostSecrets)){
   process(s,snapshot.hostSecrets,{user_id:id,created_at:new Date().toISOString(),payload:{type,round:s.round,...data}});
 }
 demo.message=message;
 if(s.admin)demo.admin=s.admin;
 if(type==='elect'&&s.admin===data.candidate)demo.message=name(s.admin)+' assumiu como ADM.';
 if(type==='judge'&&s.phase==='play')demo.message='Conferência registrada.';


 practiceRefresh();
}
function nextPracticePlayer(s){
 if(s.game==='draw'&&s.drawStep==='vote')return s.players.find(x=>!s.submitted.includes(x.id))?.id||'you';
 if(s.game==='draw'&&s.drawStep==='pause')return 'you';
 if(s.game==='friends')return s.turn;
 if(s.review?.groupStop)return s.review.voters.find(x=>!s.review.done.includes(x))||'you';
 if(s.review)return referee(s).id;
 if(s.game==='five')return fiveLeader(s);if(s.picking)return s.turn;
 if(s.game==='draw'||s.game==='emoji')return s.players.find(x=>(s.game==='emoji'||x.id!==s.turn)&&x.id!=='you'&&!s.submitted.includes(x.id))?.id||'you';

 if(s.game==='impostor'&&s.step==='clues')return 'you';
 if(s.game==='mime')return (s.team==='A'?s.teamA:s.teamB).find(id=>id!==s.actor);
 if(['stop','blind','impostor'].includes(s.game))return seats.find(p=>!s.submitted.includes(p.id))?.id||'you';
 return s.turn;
}
function practiceHeader(){
 const s=snapshot.state;
 const id=nextPracticePlayer(s),who=name(id);
 let tip='Toque em um avatar para ver a tela daquela pessoa.';
 if(s.phase==='result')tip='O placar é compartilhado. Volte à sala para escolher outro jogo.';
 else if(s.review)tip=me()===id?'Confira as respostas da rodada.':'Abra a tela de '+who+' para validar a resposta.';
 else if(s.game==='five')tip=s.step==='ready'?(me()===id?(me()===s.turn?'Agora é sua vez.':'Inicie a vez de '+name(s.turn)+'.'):'Toque em “'+who+'” para iniciar a vez.'):'Todos veem a mesma categoria e o mesmo tempo.';
 else if(s.game==='friends')tip=s.step==='votes'?'Confira os votos. Na tela de Você, revele o autor.':s.step==='reveal'?'Volte para Você e avance para o próximo fato.':id===me()?'É sua vez. Guarde um fato ou vote no autor.':'Simule a jogada de '+who+' ou toque no avatar para usar o celular dele.';
 else if(s.game==='impostor')tip=s.step==='clues'?'Compare os segredos nos quatro celulares. Volte para Você e abra a votação.':'Vote em cada celular ou simule os votos dos participantes.';
 else if(s.game==='mime')tip='Veja a palavra na tela de '+name(s.actor)+'. O palpite cabe a '+who+'.';
 else if(s.game==='who')tip='O adivinhador é '+who+'. Os demais veem a palavra e dão dicas.';
 else if(id!==me())tip='Confira a tela de '+who+' ou simule a jogada.';
 else if(s.game==='memory')tip='Repita as cores. A próxima pessoa recebe mais uma cor.';
 const action=s.phase==='play'&&(s.game!=='five'||s.review||s.step==='ready')&&id!=='you'&&id!==me()&&!demo.busy;
 return '<section class="practice"><div class="practice-line"><b>TREINO · '+modeTitle(s.mode)+'</b><button id="practiceBack">Voltar à sala</button></div>'+seatBar()+
 '<div class="practice-guide">'+(demo.message?'<strong>'+esc(demo.message)+'</strong> ':'')+esc(tip)+'</div>'+
 (action?btn('practiceBot',s.review?'Simular validação':s.game==='five'&&s.step==='ready'?'Simular início por '+esc(who):'Simular jogada de '+esc(who),'secondary'):'')+'</section>';
}
function bindPractice(){
 on('practiceBack',practiceLobby);
 $$('[data-seat]').forEach(b=>b.onclick=()=>practiceSeat(b.dataset.seat));
 on('practiceBot',practiceBot);
}
// Examples for the simulated players only. Order follows topics41 and D.bomb.
const stop45={
 M:topics41.map(r=>r[1]),
 A:'Alegre|Arara|Anel|Antebraço|Anitta|Avatar|Avenida Brasil|Aladdin|Argentina|Alemanha|Ana|Aracaju|Acerola|Arroz|Ator|Azul|Arrow|Adidas|Amazonas|Água|Atletismo|Avião|Anoraque|Aquarela|Acordeão|Azaleia|Alice|Amarok|Alfajor|Apagador|Andar|Aeroporto'.split('|'),
 B:'Bondosa|Baleia|Bola|Braço|Beyoncé|Barbie|Belíssima|Ben 10|Brasil|Bahia|Bruno|Belém|Banana|Bife|Bombeiro|Branco|Bones|Bic|Bahia|Batida|Basquete|Bicicleta|Boné|Borboletas|Bateria|Bambu|Batman|Brasília|Brigadeiro|Borracha|Brincar|Biblioteca'.split('|'),
 C:'Carinhosa|Cavalo|Copo|Cabeça|Caetano Veloso|Carros|Caminho das Índias|Coragem, o Cão Covarde|Canadá|Corinthians|Carla|Curitiba|Caju|Cuscuz|Cozinheiro|Cinza|Chaves|Canon|Ceará|Café|Ciclismo|Carro|Camisa|Construção|Cavaquinho|Cacto|Cebolinha|Civic|Cocada|Caderno|Correr|Cinema'.split('|'),
 P:'Paciente|Pato|Panela|Pé|Pitty|Parasita|Pantanal|Pica-Pau|Peru|Palmeiras|Paula|Palmas|Pera|Pizza|Pintor|Preto|Prison Break|Puma|Pará|Ponche|Patinação|Patinete|Pulseira|Pais e Filhos|Piano|Palmeira|Peter Pan|Polo|Pudim|Pincel|Pular|Praça'.split('|'),
 R:'Radiante|Raposa|Relógio|Rosto|Rihanna|Rio|Roque Santeiro|Rugrats|Romênia|Remo|Rita|Recife|Romã|Risoto|Repórter|Roxo|Rebelde|Renault|Roraima|Refrigerante|Remo|Raft|Regata|Romaria|Reco-reco|Rosa|Robin|Renegade|Rapadura|Régua|Rir|Restaurante'.split('|')
};
const bomb45='Uva|Baleia|Fortaleza|Panela|Verde|Natação|Dentista|Brasil|Brigadeiro|Avião|Fiat|Rio|Caderno|Piano|Cama|Pão|Bola|Bicicleta|Montanha|Chocolate|Pica-Pau|Extintor vermelho|Boneca'.split('|');
const words45={
 Animais:'Gato Raposa Jacaré Leão Tigre Rato Cavalo Arara Tatu Panda Cão Baleia',
 Frutas:'Uva Manga Caju Abacate Maçã Melão Melancia Morango Pera Acerola Banana Goiaba',
 Esportes:'Futebol Vôlei Basquete Atletismo Natação Judô Tênis Ciclismo Boxe Surfe Ginástica Remo',
 Países:'Brasil Argentina Itália Canadá Japão França Alemanha Chile Peru Portugal Espanha Angola',
 Profissões:'Dentista Professor Arquiteto Engenheiro Jardineiro Médico Advogado Motorista Cozinheiro Bombeiro Pintor Jornalista',
 Comidas:'Pizza Sopa Arroz Feijão Macarrão Pastel Tapioca Cuscuz Pamonha Lasanha Sushi Omelete',
 Transportes:'Trem Ônibus Barco Avião Carro Moto Bicicleta Patinete Metrô Helicóptero Navio Canoa',
 Flores:'Rosa Margarida Tulipa Girassol Lírio Orquídea Cravo Hortênsia Violeta Jasmim Azaleia Dália'
};
function practiceBot(){
 const s=snapshot.state,m=meta(s,snapshot.hostSecrets),id=nextPracticePlayer(s),n=name(id);
 const act=(type,data,msg)=>practiceAction(id,type,data,n+' '+msg);
 if(s.review?.groupStop)return act('judge',{number:s.review.number,marks:s.review.rows.filter(x=>x.id!==id).map(x=>!/^(.)(?:\1){2,}$/i.test(x.text))},'conferiu as respostas.');
 if(s.review?.batch)return act('judge',{number:s.review.number,term:s.term,marks:s.review.batch.map(r=>r.suggested!==false&&!r.text.includes('bicicleta'))},'confirmou as respostas.');
 if(s.review)return act('judge',{number:s.review.number,term:s.term,ok:true,marks:s.categories?.map(()=>true)},'aceitou a resposta.');
 switch(s.game){
 case 'friends':if(s.step==='write')act('fact',{text:{lu:'Aprendi a nadar aos 17 anos.',ma:'Já dormi no cinema.',pe:'Coleciono canecas de viagem.'}[id],index:s.index},'guardou um fato.');else if(s.step==='guess')act('friendVote',{id:rand(s.players).id,index:s.index},'votou.');break;
 case 'draw':case 'emoji':if(s.drawStep==='vote')return act('vote37',{row:prizes37.map(()=>Math.floor(Math.random()*s.gallery.length))},'votou.');if(s.picking)return act('guess',{text:snapshot.hostSecrets[id].choices[0]},'escolheu o tema.');act('guess',{text:m.word.split('|')[0]},'acertou!');break;
 case 'five':if(s.step==='ready')act('ready',fiveStart(s),'iniciou a vez.');break;
 case 'cards':act('card',{index:rand(Array.from({length:s.deckSize},(_,i)=>i).filter(i=>!s.revealed.includes(i)))},'virou uma carta.');break;
 case 'memory':act('memory',{sequence:[...s.sequence],level:s.level},'repetiu as cores.');break;
 case 'impostor':act('vote',{id:rand(s.players.filter(p=>p.id!==id)).id},'votou.');break;
 case 'blind':act('blind',{elapsed:s.target-1+Math.random()*2},'parou o cronômetro.');break;
 case 'stop':act('stop',{answers:s.categories.map(c=>stop45[s.letter]?.[D.stop.indexOf(c)]||'')},'enviou as respostas.');break;
 case 'bomb':act('answer',{text:bomb45[D.bomb.indexOf(s.prompt)]},'respondeu.');break;
 case 'lightning':{
   const w=(words45[s.prompt]||'').split(' ').find(x=>!s.words.some(y=>norm(y)===norm(x))&&!m.queue?.some(r=>norm(r.text)===norm(x)));
   if(w)act('word',{text:w},'disse '+w+'.');else act('giveup',{},'travou.');
   break;
 }
 case 'mime':case 'who':act('guess',{text:m.word},'deu um palpite.');break;
 case 'truth':if(s.step==='choose')act('choose',{choice:'truth'},'escolheu verdade.');else act('done',{ok:true},'concluiu a tarefa.');break;
 }
}

on('demoEntry',practiceOpen);
window.addEventListener('online',poll);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()});
function invitation(){if(/^#sala=[a-z0-9]{6}$/i.test(location.hash)&&!roomOpen)onlineWithDemo();else if(location.hash==='#tv'&&!modal.open)tvPair()}
window.addEventListener('hashchange',invitation);
window.authStart.then(()=>{
 if(location.hash)return invitation();
 let active;try{active=JSON.parse(sessionStorage.getItem('jt-active'))}catch{}
 if(user&&active?.uid===me()&&!modal.open&&!roomOpen)enterRoom(active.id)
});
function demoRoute(){if(['#treino','#treino-juntos'].includes(location.hash)&&!modal.open){preferredMode=location.hash==='#treino-juntos'?'near':'remote';practiceOpen()}}
window.addEventListener('hashchange',demoRoute);
demoRoute();
async function onlineWithDemo(){
 await openOnline();
 if(!modal.open||roomOpen||demo||location.hash.startsWith('#sala='))return;
 body.insertAdjacentHTML('afterbegin','<button id="practiceInvite" class="demo-entry"><i class="glyph pad"></i>Treinar sozinho <span>SEM LOGIN</span></button>');
 on('practiceInvite',practiceOpen);
}
window.openOnline=onlineWithDemo;
on('onlineBtn',()=>chooseOnline('remote'));
on('togetherBtn',()=>chooseOnline('near'));
['onlineNav','mobileOnline'].forEach(id=>on(id,chooseRoomType));
})();
