'use strict';
// Least recently shown first, random among the unseen entries. Shared across overlapping pools.
let seenJT=load('jt-seen-23',[]);
if(!Array.isArray(seenJT))seenJT=[];
function chooseUnique(list){
 const keys=new Map(list.map(x=>[String(Array.isArray(x)?x[1]:x).trim().toLowerCase(),x]));
 const unseen=[...keys.keys()].filter(k=>!seenJT.includes(k));
 const key=unseen.length?rand(unseen):seenJT.find(k=>keys.has(k));
 seenJT=seenJT.filter(k=>k!==key).slice(-1999);seenJT.push(key);save('jt-seen-23',seenJT);
 return keys.get(key)
}
function drawPicks(){return Array.from({length:3},()=>chooseUnique(drawTopics))}
function emojiChoices([kind,,answer]){
 const key=answer.split('|')[0];
 return shuffle([key,...shuffle([...new Set(riddles.filter(r=>r[0]===kind).map(r=>r[2].split('|')[0]))].filter(x=>!correct(answer,x))).slice(0,3)])
}
function guide(g){
 const tips={friends:g.rules,truth:'Escolha uma carta. Cada pessoa pode trocar a pergunta ou o desafio uma vez.',who:'Celular na testa. Ouça as dicas e adivinhe!',impostor:'Cada um dá uma pista. Depois, votem no suspeito.',five:'Fale três itens em cinco segundos. Confiram no fim da rodada.',mime:'Faça a equipe acertar sem falar.',stop:'Uma letra, cinco categorias. Anotem no papel e digitem no final.',bomb:'Responda e passe antes da explosão!',cards:g.rules,memory:'Repita as cores e passe a vez. A sequência cresce a cada acerto.',blind:'Pare no tempo certo. O resultado só aparece no final.',lightning:'Duas vidas. Responda sem repetir antes de acabar o tempo.',draw:'Escolha um desenho em segredo. Quem adivinha primeiro?',emoji:'Quatro opções. Quem acertar primeiro ganha dois pontos.'};
 return '<p class="tip23">'+esc(tips[g.id]||g.desc)+'</p>'
}
function joker(p,fn){
 const used=gameState.jokers??=[];
 if(used.includes(p.id))return;
 $('#skipTruth').closest('.controls').insertAdjacentHTML('beforebegin',btn('redrawTruth','Trocar · 1 vez','secondary'));
 on('redrawTruth',()=>{used.push(p.id);fn()})
}
function avatarVotes(id,players){
 const el=$('#'+id);if(!el)return;
 el.hidden=true;
 const row=document.createElement('div');row.className='votes23';
 players.forEach((p,i)=>{
   const b=document.createElement('button');b.type='button';b.innerHTML=portrait(p.avatar??i)+'<span>'+esc(p.name)+'</span>';
   b.setAttribute('aria-pressed',el.selectedIndex===i);
   b.onclick=()=>{el.selectedIndex=i;Array.from(row.children).forEach(x=>x.setAttribute('aria-pressed',x===b))};
   row.append(b)
 });
 el.parentElement.after(row)
}
const reactions23='Rir|Furioso|Aplaudir|Surpresa|Amei|Estiloso|Chorando|Tonto|Pensando|Piscando|Dormindo|Travesso|Beijinho|Festa|Ai não|Espanto|Mandou bem|Nervoso|Enjoado|Inocente|Campeão|Nocaute|Congelado|Explodiu a cabeça|Suspeito|Por favor|Rico|Coração partido|Às ordens|Bocejo|Bora pra luta|Na batida|Boca fechada|Sorriso metálico|Provocando|Pirata|Fascinado|Apaixonado|Em chamas|Ufa'.split('|');
const pinBounds=[
 [7,7,277,291],[292,4,562,291],[565,18,844,298],[848,15,1102,295],[1120,22,1381,295],
 [6,304,278,566],[284,298,562,567],[562,299,833,570],[846,303,1100,574],[1115,301,1398,569],
 [12,577,282,839],[290,577,560,839],[566,578,836,839],[840,574,1116,839],[1120,579,1393,839],
 [6,844,280,1115],[283,844,558,1114],[563,844,818,1110],[835,844,1093,1110],[1096,844,1395,1114],
 [8,8,310,314],[315,20,558,316],[564,41,843,326],[860,9,1130,316],[1133,45,1391,328],
 [17,317,279,585],[282,318,562,582],[566,328,840,580],[841,327,1124,586],[1130,329,1390,587],
 [8,587,292,842],[294,589,583,840],[584,587,835,839],[839,587,1120,839],[1128,587,1380,839],
 [5,843,284,1117],[290,848,569,1117],[571,846,831,1116],[834,850,1124,1116],[1125,849,1391,1116]
];
function pin24(i){
 const [x,y,r,d]=pinBounds[i],w=r-x,h=d-y,m=Math.max(w,h);
 return '<i aria-hidden="true" class="pin24" style="width:'+100*w/m+'%;height:'+100*h/m+'%;background-image:url(pins-'+(i<20?'a':'b')+'.png);background-size:'+140200/w+'% '+112200/h+'%;background-position:'+100*x/(1402-w)+'% '+100*y/(1122-h)+'%"></i>'
}
const strip23=document.createElement('div');
strip23.id='cheer23';strip23.hidden=true;
body.after(strip23);
let channel23=null,room23=null,last23=0;
function reactionRoom(key){
 if(key===room23)return;
 if(channel23)supa.removeChannel(channel23);
 room23=key;channel23=null;
 if(key&&supa?.channel)channel23=supa.channel('cheer-'+key).on('broadcast',{event:'cheer'},({payload})=>{if(room23===key){if(payload?.q!==undefined)bubble37(payload.q);else float23(payload?.i,true)}}).subscribe()
}
function float23(i,remote=false){
 if(!Number.isInteger(i)||!reactions23[i]||!modal.open||modal.querySelectorAll('.float23').length>=6)return;
 if(remote)playCue('pin');
 const b=document.createElement('span');b.className='float23';b.innerHTML=pin24(i);b.setAttribute('aria-label',reactions23[i]);b.style.left=(12+(i%5)*14)+'%';modal.append(b);
 setTimeout(()=>b.remove(),1250)
}
function sendPin24(i){
 if(Date.now()-last23<400)return;
 last23=Date.now();float23(i);channel23?.send({type:'broadcast',event:'cheer',payload:{i}})
}
const tray24=document.createElement('dialog');
tray24.id='tray24';tray24.setAttribute('aria-label','40 reações');
tray24.innerHTML='<header><b>REAÇÕES</b><button aria-label="Fechar reações" class="close-btn">×</button></header><div class="pinGrid"></div>';
document.body.append(tray24);tray24.querySelector('button').onclick=()=>tray24.close();
reactions23.forEach((x,i)=>{
 const make=()=>{const b=document.createElement('button');b.innerHTML=pin24(i);b.title=x;b.dataset.pin=i;b.setAttribute('aria-label',x);
 b.onclick=()=>{if(tray24.open)tray24.close();sendPin24(i)};return b};
 if(i<5)strip23.append(make());
 tray24.querySelector('.pinGrid').append(make())
});
const more24=document.createElement('button');more24.id='more24';more24.textContent='＋';more24.setAttribute('aria-label','Ver 40 reações');more24.onclick=()=>tray24.showModal();strip23.append(more24);
modal.addEventListener('close',()=>tray24.close());
function tilt23(e){
 if(!modal.open||activeGame?.id!=='who'||!gameState?.tilt||e.beta==null||e.gamma==null)return;
 const up=Math.cos(e.beta*Math.PI/180)*Math.cos(e.gamma*Math.PI/180);
 if(Math.abs(up)<.27)gameState.neutral=true;
 if(!gameState.neutral||Math.abs(up)<.65)return;
 gameState.neutral=false;
 $(up<0?'#correctWho,#markTimed':'#skipWho,#skipTimed')?.click()
}
modal.addEventListener('close',()=>{reactionRoom(null);window.removeEventListener('deviceorientation',tilt23)});
new MutationObserver(()=>{
 stage24();
 const local=gameState&&activeGame&&!$('#startGame')&&!$('#groupSetup');
 strip23.hidden=!(local||body.dataset.match==='yes');
 const go=$('#goWho,#timedGo');
 if(go&&local&&activeGame.id==='who'&&window.DeviceOrientationEvent&&!gameState.tilt&&!$('#tilt23')){
   go.closest('.controls').insertAdjacentHTML('afterend',btn('tilt23','Ativar inclinação','ghost'));
   on('tilt23',async()=>{
    try{
     if(DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')throw Error();
     if(!go.isConnected)return;
     gameState.tilt=true;window.addEventListener('deviceorientation',tilt23);
     $('#tilt23').textContent='↓ Acertou · ↑ Pular';$('#tilt23').disabled=true
    }catch{toast('Use os botões para marcar os acertos.')}
   })
 }
 const card=body.querySelector('.round-card'),tag=card?.querySelector('.overline');
 if(!tag||card.classList.contains('podium23')||!/^RESULTADO|^VENCEDOR|^VITÓRIA|^DERROTA|^PLACAR/.test(tag.textContent))return;
 const title=(card.querySelector('.prompt')?.textContent||'')+' '+(card.querySelector('p')?.textContent||'');
 const loss=tag.textContent==='DERROTA'||(tag.textContent==='RESULTADO'&&/incorreta|explod|boom|errou|^0 acerto|fim da vez|ninguém/i.test(title));
 const neutral=tag.textContent==='PLACAR'||/anulada|pulada|empate|esgotado/i.test(title);
 card.classList.add('podium23',loss?'lost23':neutral?'tie23':'won23');
 tag.insertAdjacentHTML('beforebegin','<div aria-hidden="true" class="medal23">'+'<i class="kit26 k'+(loss?2:neutral?10:0)+'"></i>'+'</div>')
}).observe(body,{childList:true});

function watch24(target,t=null){
 const data=t===null?'':Number.isFinite(t)?' data-elapsed="'+t+'"':'';
 return '<div class="watch24 '+(t==='hidden'?'covered':'')+'"'+data+' data-goal="'+target+'"><i></i><div><small>'+(t==='hidden'?'SEM OLHAR':t===null?'ALVO':'TEMPO')+'</small><output>'+(t==='hidden'?'•••':t===null?target+' s':'0,00 s')+'</output></div></div>'
}
function watchResults24(times,target,first){
 if(!times.length)return '';
 return '<section class="end24">'+watch24(target,times[first].t)+'<p>Alvo de '+target+' s · toque para rever</p>'+times.map(({p,t},i)=>'<button data-replay="'+t+'" aria-pressed="'+(i===first)+'"><b>'+esc(p.name)+'</b><strong>'+t.toFixed(2).replace('.',',')+' s</strong><small>± '+Math.abs(t-target).toFixed(2).replace('.',',')+' s</small></button>').join('')+'</section>'
}
function wind24(el,t){
 if(!el)return;
 const token=el.wind=(el.wind||0)+1,begin=performance.now(),out=el.querySelector('output');
 const calm=load('jt-reduce',false)||matchMedia('(prefers-reduced-motion:reduce)').matches;
 function tick(now){
  if(!el.isConnected||el.wind!==token)return;
  const k=calm?1:Math.min(1,Math.max(0,(now-begin)/1050)),v=t*(1-(1-k)**3);
  el.style.setProperty('--hand',360*v/Number(el.dataset.goal)+'deg');
  out.textContent=v.toFixed(2).replace('.',',')+' s';
  if(k<1)requestAnimationFrame(tick);else playCue('watchStop')
 }
 requestAnimationFrame(tick)
}
body.addEventListener('click',e=>{
 const b=e.target.closest('[data-replay]');if(!b)return;
 body.querySelectorAll('[data-replay]').forEach(x=>x.setAttribute('aria-pressed',x===b));
 const clock=body.querySelector('.watch24');wind24(clock,Number(b.dataset.replay));clock.scrollIntoView({block:'nearest'})
});
const motifs24={friends:['#ff65d2','! # !'],
 truth:['#ff4586','?# !'],who:['#54deff','? # ?'],impostor:['#da79ff','✦ # ✦'],five:['#ff9131','⚡ # ⚡'],mime:['#ef65ae','★ # ★'],stop:['#62d5ff','A # Z'],bomb:['#ff6232','✦ # ✦'],cards:['#fa5976','♠ # ♦'],memory:['#76edbc','◆ # ▲'],blind:['#63e4ff','✦ # ✦'],lightning:['#ffda35','ϟ # ϟ'],draw:['#48e5ba','✐ # ✎'],emoji:['#ffb936','★ # ★']
};
function stage24(){
 const id=body.dataset.match==='yes'?body.dataset.scene:activeGame?.id;
 const theme=motifs24[id];body.dataset.theme=theme?id:'';
 if(!theme||body.querySelector('.easel37'))return;
 body.style.setProperty('--theme24',theme[0]);
 const clock=body.querySelector('[data-elapsed]');
 if(clock)wind24(clock,Number(clock.dataset.elapsed));
 const panel=body.querySelector('.round-card,.secret-cover,.tip23,.turn,.roulette,.watch24,.sketch');
 if(!panel||body.querySelector('.mark24,.watch24'))return;
 const target=body.querySelector('.round-card,.secret-cover,.tip23')||panel;
 const art=document.createElement('div');art.className='mark24';art.setAttribute('aria-hidden','true');
 const sides=theme[1].split('#');
 art.innerHTML='<span>'+sides[0]+'</span><i class="art" data-art="'+id+'"></i><span>'+sides[1]+'</span>';
 if(target.matches('.round-card')&&!target.querySelector('.bomb,.memory-grid'))target.prepend(art);
 else if(!body.querySelector('.sketch,.memory-grid,.bomb,.roulette'))target.before(art);
}

function ask26(title,label,message){
 return new Promise(resolve=>{
  const d=document.createElement('dialog');
  d.className='prompt26';d.setAttribute('aria-labelledby','question26');
  d.innerHTML='<header><i class="kit26 k9" aria-hidden="true"></i><h2 id="question26">'+esc(title)+'</h2></header><p>'+esc(message)+'</p><div class="controls"><button class="secondary" autofocus>Cancelar</button><button class="danger">'+esc(label)+'</button></div>';
  const cancel=()=>d.close('cancel');
  d.querySelector('.secondary').onclick=cancel;
  d.querySelector('.danger').onclick=()=>d.close('confirm');
  modal.addEventListener('close',cancel,{once:true});
  d.onclose=()=>{modal.removeEventListener('close',cancel);d.remove();resolve(d.returnValue==='confirm')};
  document.body.append(d);d.showModal();playCue('open')
 })
}
new MutationObserver(()=>{
 for(const line of body.querySelectorAll('.hearts23,.turn span,.round-card .prompt,.overline')){
  if(!/[❤💥💣]/u.test(line.textContent))continue;
  for(const n of [...line.childNodes]){
   if(n.nodeType!==3)continue;
   const pieces=n.textContent.split(/(❤️?|💥|💣)/u);
   if(pieces.length===1)continue;
   n.replaceWith(...pieces.map((x,i)=>{
    if(i%2===0)return x;
    const icon=document.createElement('i');icon.className='kit26 in26 k'+(x==='💥'?2:x==='💣'?1:6);icon.setAttribute('aria-label',x);return icon
   }))
  }
 }
}).observe(body,{childList:true});
