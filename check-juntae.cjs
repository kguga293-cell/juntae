// Testes locais e de rede simulada. Execute na raiz com node check-juntae.cjs
{
const fs=require('fs'),assert=require('node:assert/strict');
const slots=new Map(),sessionStorage={setItem:(k,v)=>slots.set(k,v),getItem:k=>slots.get(k),removeItem:k=>slots.delete(k)};
const js=fs.readFileSync('online.js','utf8');
const body={querySelectorAll:()=>[]},me=()=> 'a',host=()=> true,toast=()=>{};
let snapshot={state:{phase:'play',round:'A',submitted:[]}},sending=false,polling=false,roomOpen=true,roomId='test',demo=null,lastRender='',calls=0,refresh=0,fail=false,render=()=>{},receive;
const rpc=async()=>{calls++;await new Promise(r=>setTimeout(r,5));if(fail)throw Error('offline')};
const poll=()=>{assert(!sending);refresh++};
const supa={channel(){return {on(t,e,f){receive=f;return this},subscribe(){}}},removeChannel(){}};
eval(js.slice(js.indexOf('let signal43'),js.indexOf('function cleanup'))+js.slice(js.indexOf('async function send('),js.indexOf('function privateRole43'))+`
(async()=>{
 for(const type of ['blind','memory']){
 const state=snapshot.state={phase:'play',round:type,level:1,submitted:[],turn:'a'};
 const data=type==='blind'?{elapsed:10.83724}:{sequence:[0],level:1};
 fail=true;await submit45(state,type,data);assert.equal(pending45.status,'failed');
 pending45=null;restoreAttempt46();assert(pending45.restored);assert.deepEqual(attempt45(state).data,data);
 fail=false;await Promise.all([submit45(state,type),submit45(state,type)]);
 assert.equal(pending45.status,'sent');assert.deepEqual(pending45.data,data);assert.equal(calls,2);
 if(type==='blind')state.submitted.push('a');else state.level++;
 assert.equal(attempt45(state),null);assert.equal(slots.size,0);calls=refresh=0
}
snapshot.state={phase:'play',round:'A',submitted:[]};
for(const patch of [{uid:'x'},{room:'x'},{round:'x'},{data:null}]){
 saveAttempt46({room:roomId,uid:'a',round:'A',type:'blind',data:{elapsed:4},...patch});restoreAttempt46();assert.equal(attempt45(snapshot.state),null);assert.equal(slots.size,0)
}
console.log('Recarregamento e isolamento OK');
 const sendPick=()=>pickOnce43(snapshot.state,'guess',{text:'teste'});
 await Promise.all([sendPick(),sendPick(),sendPick()]);await sendPick();assert.equal(calls,1);assert.equal(refresh,1);
 snapshot.state.round='B';fail=true;await sendPick();fail=false;await sendPick();assert.equal(calls,3);
 openSync43(roomId);for(let i=0;i<10;i++)receive({payload:{kind:'action'}});await new Promise(r=>setTimeout(r,60));assert.equal(refresh,4);
 polling=true;await send('chat');assert(queued43);stopSync43();console.log('Envio único, falha, nova rodada, aviso em tempo real e sincronização pendente OK')
})()`)

}
{
const js=require('fs').readFileSync('online.js','utf8'),assert=require('node:assert/strict');
let onlineDraft={},form,roomOpen=true,demo=null,roomId='abc',snapshot={},time=1,request,history=[];
const store=new Map(),sessionStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},now=()=>time,me=()=>'a',$=()=>form;
const send=(...args)=>{history.push(args);return new Promise(r=>request=r)};
eval(js.slice(js.indexOf('const timedKey47'),js.indexOf('function fiveStage'))+`
(async()=>{
 for(const game of ['five','stop']){
  const s=snapshot.state={game,phase:'play',step:'answer',turn:'a',startsAt:1,deadline:5001,submitted:[],round:'r1'};
  const values=game==='five'?['Brasil, Peru, Chile']:Array.from({length:15},(_,i)=>'Manaus '+i);
  let fields,button;
  function redraw(){fields=values.map(()=>({}));button={};form={querySelectorAll:()=>fields,querySelector:()=>button};bindTimed47(s)}
  const submit=()=>form.onsubmit({preventDefault(){}});
  const check=()=>assert.deepEqual(fields.map(x=>x.value),values);
  time=2;history=[];redraw();fields.forEach((e,i)=>{e.value=values[i];e.oninput()});
  let p=submit();await submit();assert.equal(history.length,1);redraw();check();assert(button.disabled);
  request(false);await p;check();assert(!button.disabled);assert.equal(button.textContent,'Reenviar');
  onlineDraft={};redraw();check();time=s.deadline;await submit();assert.equal(history.length,1);
  time=3;p=submit();request(true);await p;assert.equal(history.length,2);assert.deepEqual(history[0],history[1]);redraw();assert(button.disabled);await submit();assert.equal(history.length,2);
  assert.equal(store.size,0);s.round='r2';redraw();assert(fields.every(x=>x.value===''));console.log(game,'OK');
 }
})();`)

}
{
const js=require('fs').readFileSync('online.js','utf8'),assert=require('node:assert/strict');
let onlineDraft={},forms={},roomOpen=true,demo=null,roomId='abc',snapshot={},user='a',request,history=[];
const store=new Map(),sessionStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},me=()=>user,$=id=>forms[id];
const send=(...args)=>{history.push(args);return new Promise(r=>request=r)};
eval(js.slice(js.indexOf('const storage48'),js.indexOf('function chatUI'))+`
(async()=>{
 for(const [game,id,type] of [['friends','fact34','fact'],['draw','jtGuess','guess'],['who','guessForm','guess'],['mime','mimeGuess','guess'],['bomb','bombAnswer','answer'],['lightning','lightningWord','word'],['impostor','clueForm','chat'],['who','clueForm','chat'],['mime','clueForm','chat']]){
  const state=snapshot.state={game,phase:'play',step:game==='friends'?'write':'clues',index:0,round:'abc',turn:'a',drawStep:'paint',deadline:2300};
  history=[];user='a';onlineDraft={};
  let input,button,form;
  function redraw(){syncText48(state);input={};button={textContent:'Enviar'};form=forms['#'+id]={querySelector:k=>k==='button'?button:input};bindForm(id,type)}
  const submit=()=>form.onsubmit({preventDefault(){}});
  const typeText=()=>{input.value='Gosto de nadar';input.oninput()};
  redraw();typeText();let p=submit();await submit();assert.equal(history.length,1);redraw();assert(button.disabled);request(false);await p;assert.equal(button.textContent,'Reenviar');assert(!button.disabled);assert.equal(input.value,'Gosto de nadar');
  onlineDraft={};redraw();assert.equal(input.value,'Gosto de nadar');p=submit();request(true);await p;assert.equal(input.value,'');assert.deepEqual(history[0],history[1]);if(type==='fact')assert.equal(history[0][1].index,0);
  assert.equal(store.size,0);typeText();state.round='r2';redraw();assert.equal(input.value,'');typeText();user='b';redraw();assert(!input.value);assert.equal(store.size,0);
  console.log(game,id,'OK')
 }
 user='a';snapshot.state={game:'who',phase:'play',round:'X',turn:'a'};
 syncText48(snapshot.state);let b=onlineDraft.text48;b.fields.clueForm={value:'Dica'};b.fields.guessForm={value:'Resposta'};saveText48(b);onlineDraft={};syncText48(snapshot.state);assert.deepEqual(Object.values(onlineDraft.text48.fields).map(a=>a.value),['Dica','Resposta']);snapshot.state.phase='result';syncText48(snapshot.state);assert.equal(store.size,0);console.log('Campos separados e limpeza OK')
})();`)

}
{
const fs=require('fs'),assert=require('assert'),read=x=>fs.readFileSync(x+'.js','utf8'),js=read('online'),fun=read('fun'),a=read('app'),ex=read('extra');
let window={},localStorage={getItem(){},setItem(){}},document={addEventListener(){}},navigator={},gameState,activeGame,score={},html='',cb={},modal={open:true},user=null;
const $=x=>({closest:()=>({insertAdjacentHTML(){}})}),$$=()=>[],on=(id,f)=>cb[id]=f,setBody=h=>html=h,playCue=()=>{},cleanTimers=()=>{},checkpoint=()=>{},localTimer=0,save=()=>{},load=(k,d)=>d,render=()=>{},persist=()=>{},recordRound=()=>{},timerHTML='',countdown=()=>{},later=()=>{},turn=p=>p.name,points=(p,n)=>score[p.id]=(score[p.id]||0)+n,current=()=>gameState.players[gameState.i],nextPlayer=()=>gameState.i=(gameState.i+1)%4,drawBoard=()=>{},val=id=>id.startsWith('ans')?letter+'A':'',finish=(x,y)=>html=x+y;
let letter,localJudge=()=>'',localDecision=()=>'',bindDeck=()=>{};
const body={querySelector:()=>null};eval(["'use strict';",a.slice(a.indexOf('const blindRange38'),a.indexOf("body.addEventListener('change'")),read('draw37'),read('rounds34'),ex.slice(ex.indexOf('function packInk'),ex.indexOf('function homeExtras')),fun.slice(fun.indexOf('function watch24'),fun.indexOf('function wind24')),read('data'),a.slice(a.indexOf('const D='),a.indexOf('const colors=' )).replace(/, \$=s=>.*$/m,';'),a.slice(a.indexOf('const topics41='),a.indexOf("body.addEventListener('click',e=>{\n const b=e.target.closest('[data-stop41]")),ex.slice(0,ex.indexOf('function drawBoard')),ex.slice(ex.indexOf('function couchGame'),ex.indexOf('function tvPair')),read('party').replace('function bindDeck','function bindDeck2').replace('function localJudge','function localJudge2').replace('function localDecision','function localDecision2').replace('function checkpoint','function checkpoint2'),a.split('\n').filter(x=>/^function (select|btn|round|word)\(|^const controls=/.test(x)).join('\n'),a.slice(a.indexOf('function runGame'),a.indexOf('const conf=')),fun.slice(0,fun.indexOf('function avatarVotes')),js.slice(js.indexOf('const now='),js.indexOf('let reconnecting')),js.slice(js.indexOf('const inPerson53'),js.indexOf('function modeInfo')),js.slice(js.indexOf('function fiveLeader'),js.indexOf('async function lobby')),js.slice(js.indexOf('function finishVotes'),js.indexOf('async function poll')),js.slice(js.indexOf('const stop45='),js.indexOf('function practiceBot')),js.slice(js.indexOf('let demo=null'),js.indexOf('function seatBar')), `
let sending=false;const toast=msg=>assert.fail(msg);let calls=0;updateState=async(s,secs)=>{calls++;snapshot.state=s;snapshot.hostSecrets=secs};let clockJobs=[],offset=0; const pin24=()=>"",setInterval=()=>1;snapshot23();
function snapshot23(){
 for(const list of [riddles,D.categories,D.bomb,D.secret]){
  let n=new Set(list).size;
  assert.equal(new Set(Array.from({length:n},()=>chooseUnique(list))).size,n);
 }
 for(let item of riddles)assert.equal(new Set(emojiChoices(item)).size,4);
 for(const g of D.games){
   activeGame=g;gameState={players:seats,i:0,settings:{duration:30,level:'leve',deckSize:32,target:10}};
   html='';runGame(g.id);assert(html,g.id);
   if(g.id==='bomb'){cb.armBomb();assert(html.includes('fuse40'));cb.passBomb();assert(html.includes('fuse40'));assert.equal(gameState.i,1)}
   if(g.id==='blind'){for(let j=0;j<4;j++){cb.startBlind();assert(html.includes('covered'));cb.endBlind();assert(!html.includes('data-elapsed'));cb.nextBlind()}assert.equal(html.split('data-replay').length,5)}
   if(g.id==='truth'){cb.truth();let old=html;cb.redrawTruth();assert.notEqual(html,old)}
   if(g.id==='draw'){cb.seeWord();assert(html.includes('topic2'));cb.topic0();cb.revealIt();cb.correct1();assert.equal(score.lu,1)}
   if(g.id==='emoji'){assert(html.includes('pick3'));cb.answerKey();cb.correct1();assert.equal(score.lu,3);cb.correct1();assert.equal(score.lu,3);const old=chooseUnique;chooseUnique=x=>x[0];couchGame();const k=[...html.matchAll(/id="pick(\\d)">([^<]+)/g)].find(m=>m[2]!=='O Rei Leão');assert(k);cb['pick'+k[1]]();assert(html.includes('Ninguém pontuou'));const oldHTML=html;cb.pick0();cb.answerKey();assert.equal(html,oldHTML);chooseUnique=old}
   console.log('local',g.id)
 }
}
let snapshot={members:seats,host:'you',state:{phase:'lobby'}};
for(let mode of ['near','remote'])for(let admin of ['','you'])for(let g of D.games){
 const {s,secs}=buildRound(g,{mode,admin,duration:5,target:10,level:'leve',deckSize:32});
 assert.equal(!!s.admin,Boolean(admin)&&["five","mime","stop","lightning"].includes(g.id));
 const act=(id,type,data={})=>process(s,secs,{user_id:id,created_at:new Date().toISOString(),payload:{type,round:s.round,...data}});
 if(g.id==='friends'){
  act('ma','fact',{text:'fora da vez',index:0});assert.equal(s.submitted.length,0);
  seats.forEach((p,i)=>{act(p.id,'fact',{text:'segredo'+i,index:0});if(i<3)assert(!JSON.stringify(s).includes('segredo'))});
  const facts=new Set();
  for(let index=0;index<4;index++){
   assert.equal(s.step,'guess');assert(!s.author);facts.add(s.prompt);
   const id=seats[Number(s.prompt.slice(-1))].id;
   seats.forEach((p,i)=>{act(p.id,'friendVote',{id,index});if(i<3)assert(!s.ballots)});
   assert.equal(s.step,'votes');assert.equal(s.ballots.length,4);assert(!s.author);
   act('lu','showAuthor',{index});assert.equal(s.step,'votes');
   act('you','showAuthor',{index});assert.equal(s.author,id);assert.equal(s.correctCount,3);
   act('you','nextFact',{index});
  }
  assert.equal(facts.size,4);assert.equal(s.phase,'result');seats.forEach(p=>assert.equal(s.scores[p.id],3))
 }
 if(g.id==='impostor'){
  assert.equal(s.turn,null);assert(!s.spy34);assert(!s.impostor);assert(!s.word);
  const spy=secs.you.meta.impostor;
  for(const x of s.players){assert.equal(secs[x.id].view,x.id===spy?'Você é o impostor!':secs.you.meta.word);assert.equal(!!secs[x.id].hint,x.id===spy)}
  act('you','voteStart');act('you','vote',{id:'you'});assert(!s.submitted.length);
  seats.forEach((p,i)=>{act(p.id,'vote',{id:i?'you':'ma'});if(i<3){assert(!s.spy34);assert(!s.tally34)}});
  assert.equal(s.tally34[0].n,3);assert.equal(s.phase,'result')
 }
 if(g.id==='draw'){assert.equal(secs.you.choices.length,3);assert(!secs.lu?.choices);let w=secs.you.choices[1];act('lu','guess',{text:w});assert(s.picking);act('you','guess',{text:w});assert(!s.picking);act('you','ink',{data:packInk([[0,12,24]])});act('lu','guess',{text:w});assert.equal(s.scores.lu,1);assert.equal(s.gallery[0].topic,w);
 for(let i=1;i<4;i++){
  assert.equal(s.drawStep,'pause');act('lu','advance37');assert.equal(s.drawStep,'pause');act('you','advance37');
  assert.equal(s.turn,seats[i].id);const word=secs[s.turn].choices[0];act(s.turn,'guess',{text:word});act(s.turn,'ink',{data:packInk([[38,100,100]])});act('you','guess',{text:word});
 }
 assert.equal(s.drawStep,'vote');assert.equal(s.gallery.length,4);
 for(const x of seats){act(x.id,'vote37',{row:[0,1,2,3,-1]});act(x.id,'vote37',{row:[1,1,1,1,1]})}
 assert.equal(s.phase,'result');assert.equal(s.awards[0].max,4);assert.equal(s.awards[4].max,0);
 }
 if(g.id==='emoji'){let w=secs.you.meta.word.split('|')[0];assert(s.choices.includes(w));act('ma','guess',{text:s.choices.find(x=>x!==w)});act('ma','guess',{text:w});assert.equal(s.phase,'play');act('pe','guess',{text:w});assert.equal(s.scores.pe,2)}
 if(g.id==='blind'){seats.forEach((p,i)=>{assert(!s.finalTimes);act(p.id,'blind',{elapsed:10+i/10})});assert.equal(s.finalTimes.length,4);assert.equal(s.scores.you,2)}
 if(g.id==='stop')assert.equal(s.categories.length,5);
 if(g.id==='truth'){act('you','choose',{choice:'truth'});let o=s.prompt;act('you','choose',{choice:'joker'});assert.notEqual(o,s.prompt);o=s.prompt;act('you','choose',{choice:'joker'});assert.equal(s.prompt,o)}
 if(g.id==='lightning'&&!admin&&mode==='remote'){act('you','giveup');assert.equal(s.lives.you,1);assert.equal(s.turn,'lu')}
}
for(const mode of ['near','remote'])for(const duration of [20,40,60]){
 const {s,secs}=buildRound(D.games.find(x=>x.id==='bomb'),{mode,duration});
 const m=meta(s,secs),end=m.explodeAt;assert.equal(end,s.fuse40.end);assert(s.fuse40.ms>=10000&&s.fuse40.ms<=duration*1000);
 process(s,secs,{user_id:s.turn,created_at:new Date().toISOString(),payload:{type:'answer',text:'manga',round:s.round}});assert.equal(s.turn,'lu');assert.equal(s.fuse40.end,end);
 offset=end-Date.now()+1;assert(timeouts(s,secs));assert.equal(s.phase,'result');offset=0
}
assert.equal(new Set(D.stop).size,32);
for(let n=0;n<=15;n++){
 for(let mode of ['near','remote'])for(let admin of ['','you']){
  let {s,secs}=buildRound(D.games.find(g=>g.id==='stop'),{mode,admin,duration:90,topics41:D.stop.slice(0,n)});
  const act=(id,type,data)=>process(s,secs,{user_id:id,created_at:new Date().toISOString(),payload:{type,round:s.round,...data}});
  assert.equal(new Set(s.categories).size,n||5);if(n)assert.deepEqual(s.categories,D.stop.slice(0,n));
  s.letter='M';
  for(const p of seats)act(p.id,'stop',{answers:s.categories.map(c=>topics41.find(x=>x[0]===c)[1])});
  if(!admin)for(const u of [...s.review.voters])act(u,'judge',{number:1,marks:s.review.rows.filter(r=>r.id!==u).map(()=>true)});
  for(let i=0;i<4&&s.review;i++)act(referee(s).id,'judge',{number:s.review.number,term:s.term,ok:true,marks:s.categories.map(()=>true)});
  assert.equal(s.phase,'result');assert.equal(s.scores.you,(n||5)*5)
 }
}
console.log('64 testes de Stop OK')
const targets=[];
for(let m=0;m<=5;m++)for(const x of blindSeconds38(m,0).matchAll(/value="(\\d+)"/g))targets.push(60*m+Number(x[1]));
assert.deepEqual(targets,blindRange38);
for(const target of targets){
 const {s,secs}=buildRound(D.games.find(x=>x.id==='blind'),{mode:'remote',target});
 assert.equal(s.target,target);
 seats.forEach((p,i)=>process(s,secs,{user_id:p.id,payload:{type:'blind',round:s.round,elapsed:target+i/10}}));
 assert.equal(s.phase,'result');assert.equal(s.finalTimes[0].t,target)
}
assert.equal(goal38(301),300);assert.equal(time38(300.09),'5:00,09');console.log('300 alvos OK')

for(let category37 of ['Todas',...Object.keys(themes37)])for(let duration of speeds37)for(let mode37 of ['normal','wild']){
 const g=D.games.find(g=>g.id==='draw');
 const {s,secs}=buildRound(g,{mode:'remote',category37,mode37,duration,hints37:'on',laps37:3});
 const act=(id,type,data={})=>process(s,secs,{user_id:id,created_at:new Date().toISOString(),payload:{type,round:s.round,...data}});
 for(let i=0;i<12;i++){
  let words=secs[s.turn].choices;assert.equal(new Set(words).size,3);if(category37!=='Todas')assert(words.every(x=>themes37[category37].split(',').includes(x)));
  act(s.turn,'guess',{text:words[0]});assert.equal(s.duration,s.challenge===4?15:duration);
  assert(s.clue.includes('_'));s.deadline=now()+1000;assert(timeouts(s,secs));assert(s.clue.includes('_'));
  act(s.turn,'ink',{data:packInk([[38,10,30]])});s.deadline=now()-1;timeouts(s,secs);assert.equal(s.gallery.length,i+1);act('you','advance37')
 }
 assert.equal(s.drawStep,'vote')
}
let large=Array.from({length:60},()=>({ink:packInk([[38,...Array(3498).fill(342)]])}));trim37(large);assert(large.every(x=>unpackInk(x.ink).length));assert(large.reduce((n,x)=>n+x.ink.length,0)<=36000);console.log('84 partidas de 12 desenhos + galeria OK')


;(async()=>{user={id:"you"};demo=null;snapshot.host="you";
snapshot.members=seats;





for(const mode of ['near','remote'])for(const admin of ['','you','lu'])for(const change of (admin?[false,true]:[false])){
 snapshot.state={phase:'lobby',scores:{}};
 const {s,secs}=buildRound(D.games.find(g=>g.id==='stop'),{mode,admin,duration:60,topics41:['Cidade']});
 snapshot.state=s;s.letter='M';
 const act=(u,type,extra={})=>process(s,secs,{user_id:u,created_at:new Date().toISOString(),payload:{type,round:s.round,...extra}});
 act('pe','stop',{answers:['Manaus']});
 if(change)for(const u of ['lu','ma','pe'])act(u,'elect',{candidate:'ma',term:0});
 const leader=change?'ma':admin||'you';
 for(const {id} of seats)if(id!==leader){assert(!canFinishStop(s,id));act(id,'stopEnd');assert(!s.review);assert.equal(s.phase,'play')}
 assert(canFinishStop(s,leader));act(leader,'stopEnd',{answers:['Macapá']});assert(!canFinishStop(s,leader));act(leader,'stopEnd');
 if(!admin)for(const u of [...s.review.voters])act(u,'judge',{number:1,marks:s.review.rows.filter(r=>r.id!==u).map(()=>true)});
 if(admin){
  assert.equal(s.sheet,0);
  for(let n=0;n<4;n++){
   const judge=referee(s).id;assert.notEqual(judge,s.review.subject);
   act(judge,'judge',{number:s.review.number,term:s.term,marks:[true]});
  }
 }
 assert.equal(s.phase,'result');assert.equal(s.scores.pe,10);assert.equal(s.scores[leader],10);
 act(leader,'stopEnd');assert.equal(s.scores.pe,10)
}
console.log('10 cenários de encerramento, eleição, permissões e pontuação OK');

for(const mode of ['near','remote'])for(const n of [2,3,4])for(const finish of ['all','time','button']){
 snapshot.state={phase:'lobby',scores:{}};snapshot.members=seats.slice(0,n);
 const {s,secs}=buildRound(D.games.find(g=>g.id==='stop'),{mode,duration:60,topics41:['Cidade','Animal','Nome']});
 snapshot.state=s;s.letter='M';
 const act=(u,type,data={})=>process(s,secs,{user_id:u,created_at:new Date().toISOString(),payload:{type,round:s.round,...data}});
 act('you','stop',{answers:['Manaus','Mmmmmm','Alice']});
 if(finish==='all')for(const p of seats.slice(1,n))act(p.id,'stop',{answers:['Manaus','','']});
 if(finish==='time'){s.deadline=0.1;timeouts(s,secs)}
 if(finish==='button')act('you','stopEnd',{answers:['Maceió']});
 assert(s.review.groupStop);assert(!s.scores.you);
 const voters=[...s.review.voters];assert.equal(voters.includes('you'),finish==='all');
 for(const u of voters){
  const marks=s.review.rows.filter(r=>r.id!==u).map(r=>r.col===0||(n===3&&u==='lu'));
  act(u,'judge',{number:1,marks:[]});assert(!s.review.done.includes(u));
  act(u,'judge',{number:1,marks});act(u,'judge',{number:1,marks:marks.map(()=>false)})
 }
 assert.equal(s.phase,'result');assert.equal(s.scores.you,finish==='all'?5:10)
}
snapshot.members=seats;
console.log('18 conferências coletivas OK');
for(const mode of ['near','remote'])for(const scenario of ['none','partial','tie','self','late','resume','all']){
 snapshot.state={phase:'lobby',scores:{}};snapshot.members=seats;
 const {s,secs}=buildRound(D.games.find(g=>g.id==='stop'),{mode,duration:60,topics41:['Cidade','Animal','Nome']});
 snapshot.state=s;s.letter='M';
 const act=(user_id,type,data={},at=now())=>process(s,secs,{user_id,created_at:new Date(at).toISOString(),payload:{type,round:s.round,...data}});
 act('you','stop',{answers:['Manaus']});
 if(scenario==='self')act('lu','stop',{answers:['Maceió']});
 act('you','stopEnd');
 if(scenario==='resume'){delete s.deadline;delete s.duration;assert(timeouts(s,secs))}
 assert.equal(s.duration,30);assert(Math.abs(s.deadline-now()-30000)<1000);
 const end=s.deadline;
 const vote=(id,yes,at=end-1)=>act(id,'judge',{number:1,marks:[yes]},at);
 if(scenario==='self')vote('you',true);
 if(scenario==='late'){vote('lu',true,end);vote('ma',true,end+1);assert.equal(s.review.done.length,0)}
 if(['partial','tie','all'].includes(scenario)){vote('lu',true);vote('lu',false);vote('ma',scenario!=='tie')}
 if(scenario==='all')vote('pe',false);
 else{
  assert.equal(s.phase,'play');assert(!timeouts(s,secs));
  offset=end-Date.now()+2;assert(timeouts(s,secs));offset=0;
  vote('pe',true)
 }
 assert.equal(s.phase,'result');assert(!s.review&&!s.deadline&&!s.duration);
 assert.equal(s.scores.you||0,['partial','all'].includes(scenario)?10:0);
 assert.equal(s.scores.lu||0,scenario==='self'?10:0);assert(!timeouts(s,secs))
}
console.log('14 cenários de prazo da votação do Stop OK');
for(const g of D.games)for(const mode of ['near','remote'])for(const admin of ['','lu']){
 snapshot.state={phase:'lobby',scores:{}};const {s,secs}=buildRound(g,{mode,admin,duration:30,level:'leve',deckSize:32,target:15});
 snapshot.state=s;const m=meta(s,secs);
 const act=(user_id,type,data={})=>process(s,secs,{user_id,created_at:new Date().toISOString(),payload:{type,round:s.round,...data}});
 if(g.id==='truth'){act(s.turn,'choose',{choice:'truth'});act(s.turn,'done',{ok:true})}
 if(g.id==='who')act(s.turn,'guess',{text:m.word});
 if(g.id==='mime')act((s.team==='A'?s.teamA:s.teamB).find(id=>id!==s.turn),'guess',{text:m.word});
 if(g.id==='memory'){for(let i=0;i<3;i++){let prior=s.turn;act(prior,'memory',{level:s.level,sequence:[...s.sequence]});assert.notEqual(prior,s.turn)}act(s.turn,'memory',{level:s.level,sequence:[]})}
 if(g.id==='cards'){let winner=s.turn;act(winner,'card',{index:m.bomb});assert(!s.scores[winner])}
 if(g.id==='bomb'){act(s.turn,'answer',{text:'abc'});m.explodeAt=1;timeouts(s,secs)}
 if(g.id==='lightning'){for(let i=0;i<20&&s.phase==='play';i++)act(s.turn,'giveup')}
 if(g.id==='five')for(let i=0;i<4;i++){act(fiveLeader(s),'ready',fiveStart(s));s.deadline=1;timeouts(s,secs)}
 for(let i=0;i<8&&s.review&&s.phase==='play';i++)act(referee(s).id,'judge',{number:s.review.number,term:s.term,marks:s.review.batch.map(()=>true)});
 if(['truth','who','mime','memory','cards','bomb','lightning','five'].includes(g.id))assert.equal(s.phase,'result',g.id+mode+admin)
}
console.log('32 finais extras OK')
for(const id of ['who','mime']){
 const counts={you:0,lu:0,ma:0,pe:0};for(let i=0;i<100;i++){
 const {s,secs}=buildRound(D.games.find(g=>g.id===id),{mode:'remote',duration:60});
 counts[s.turn]++;snapshot.state=s;
 if(id==='who'){
 assert.equal(secs[s.turn]?.view,undefined);
 assert.notEqual(whoJudge46(s),s.turn);
 const check=user_id=>process(s,secs,{user_id,payload:{type:'validate',round:s.round}});
 check(s.turn);assert.equal(s.phase,'play');check(whoJudge46(s));assert.equal(s.phase,'result')
 }else{assert.equal(secs[s.turn].view,meta(s,secs).word)}
 
 }assert(Object.values(counts).every(x=>x===25));console.log(id,counts)
}
demo={seat:'you'};
for(let i=0;i<30;i++){
 const {s,secs}=buildRound(D.games.find(g=>g.id==='five'),{mode:'remote',duration:5});
 s.turn='lu';snapshot.state=s;
 const m=meta(s,secs);
 for(let j=0;j<4;j++){
 process(s,secs,{user_id:'you',payload:{type:'ready',round:s.round,...fiveStart(s)}});
 const x=s.example47,key=s.prompt,bot=s.turn!=='you';
 if(bot){assert.equal(new Set(x.split(', ')).size,3);assert(x.split(', ').every(w=>words45[key].split(' ').includes(w)))}
 s.deadline=now()-1;timeouts(s,secs);
 if(bot)assert.equal(m.queue.at(-1).text,key+' · '+x);
 }
 assert(s.review.batch.length===4)
}
demo={seat:'you'};
for(const [letter,arr] of Object.entries(stop45)){assert.equal(arr.length,32);assert(arr.every(x=>norm(x).startsWith(norm(letter))))}
assert.equal(bomb45.length,D.bomb.length);
for(const id of ['impostor','bomb','lightning','stop']){
 let prior;
 for(let n=0;n<20;n++){
 const {s,secs}=buildRound(D.games.find(g=>g.id===id),{mode:'near',duration:30,topics41:[]});
 const choice=id==='impostor'?meta(s,secs).word:s.prompt;
 assert(choice);assert.notEqual(choice,prior);prior=choice;
 if(id==='stop')assert(stop45[choice]);if(id==='lightning')assert(words45[choice])
 }
}
console.log('80 treinos OK');demo=null;
for(const game of ['blind','stop']){
 const {s,secs}=buildRound(D.games.find(g=>g.id===game),{mode:'near',admin:'',duration:60,target:10,topics41:[]});
 snapshot.state=s;
 for(const [i,player] of seats.entries())process(s,secs,{user_id:player.id,payload:{type:game,round:s.round,elapsed:[9,11,15,20][i],answers:s.categories?.map(()=> '')},created_at:new Date().toISOString()});
 console.log(game,s.phase,s.prompt,s.detail,s.scores);
}
for(const g of D.games){
 const old=buildRound(g,{mode:'near',admin:'you',duration:30,target:60,level:'leve',deckSize:32}).s;
 old.phase='result';old.scores={you:7};snapshot.state=old;calls=0;
 await Promise.all([hostStart(true),hostStart(true)]);
 let next=snapshot.state;
 assert.equal(calls,1);assert.equal(next.game,g.id);assert.equal(next.phase,'play');assert.notEqual(next.round,old.round);assert.equal(next.scores.you,7);assert.equal(next.options.duration,30);assert.equal(next.roundNumber,old.roundNumber+1)
}
console.log('Replays OK',D.games.length)
const expected53=['impostor','stop','cards','memory','blind','lightning','draw','emoji','friends'].sort();
for(const mode of ['remote','near',undefined,'remote','near']){
 const ids=catalog53(mode).map(([id])=>id);
 assert.deepEqual(ids.sort(),mode==='near'?D.games.map(g=>g.id).sort():expected53);
 assert.equal(D.games.length,14)
}
assert.equal(roomChoice57('near','truth'),'truth');
assert.equal(roomChoice57('remote','truth','stop'),'stop');
assert.equal(roomChoice57('remote','truth'),'emoji');
assert.equal(available53('remote','truth'),false);
assert.equal(available53('near','truth'),true);
console.log('Catálogos 14/14/9, retorno à sala e restrição de revanche OK')
})();
`].join('\n'))

}

{
// Virtual clock and RPC transport, using the live drawing queue.
const js=require('fs').readFileSync('online.js','utf8'),assert=require('node:assert/strict');
const state={round:'A',game:'draw',phase:'play',drawStep:'paint',turn:'artist'},snapshot={state};
let roomOpen=true,roomId='room',demo=null,pendingInk=null,uploading=false,inkTimer52=null,nextInk52=0;
let clock=0,jobs=[],sent=[],lag=40,fail=false,signals=0;
const performance={now:()=>clock},me=()=>'artist',host=()=>false,signalRoom43=()=>signals++;
const packInk=lines=>JSON.stringify(lines);
function setTimeout(fn,ms){const job={at:clock+ms,fn};jobs.push(job);return job}
function rpc(fn,{p_payload:p}){
 const failed=fail;
 sent.push({at:clock,...p});
 return new Promise((ok,no)=>setTimeout(()=>failed?no(Error('offline')):ok(),lag))
}
async function advance(to){
 jobs.sort((a,b)=>a.at-b.at);
 while(jobs.length&&jobs[0].at<=to){
  const job=jobs.shift();clock=job.at;job.fn();await Promise.resolve();jobs.sort((a,b)=>a.at-b.at)
 }
 clock=to
}
eval(js.slice(js.indexOf('function currentInk52'),js.indexOf('let fxOnlineKey'))+`
(async()=>{
 for(const step of [240,20]){
  sent=[];
  const start=clock;
  for(let i=step;i<20000;i+=step){await advance(start+i);queueDrawing('A',[[i]])}
  queueDrawing('A',[[123,456]]);
  await advance(start+21000);
  assert.equal(sent.at(-1).data,'[[123,456]]');
  const gaps=sent.slice(1).map((p,i)=>p.at-sent[i].at);
  assert(Math.min(...gaps)>=400&&Math.max(...gaps)<=400);
  const peak=Math.max(...sent.map(p=>sent.filter(x=>x.at<=p.at&&x.at>p.at-5000).length));
  assert(peak<=13);
  console.log('Desenho em 20 s, entrada a cada',step,'ms. Pico em 5 s:',peak,'maior intervalo:',Math.max(...gaps),'ms')
 }
 lag=850;queueDrawing('A',[[1]]);queueDrawing('A',[[2]]);queueDrawing('A',[[3]]);
 await advance(clock+1800);assert.deepEqual(sent.slice(-2).map(p=>p.data),['[[1]]','[[3]]']);
 lag=40;fail=true;queueDrawing('A',[[4]]);await advance(clock+50);
 fail=false;queueDrawing('A',[]);await advance(clock+1500);assert.equal(sent.at(-1).data,'[]');
 queueDrawing('A',[[5]]);state.round='B';queueDrawing('B',[[6]]);
 await advance(clock+1000);assert.equal(sent.at(-1).round,'B');
 queueDrawing('B',[[7]]);queueDrawing('B',[[8]]);state.drawStep='pause';
 const count=sent.length;await advance(clock+1000);assert.equal(sent.length,count);assert(signals>0);
 console.log('Rede lenta, falha, limpeza, troca de rodada e pausa OK')
})()`)
}
