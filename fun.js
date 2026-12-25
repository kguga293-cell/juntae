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
 const tips={truth:'Escolha uma carta. Cada pessoa pode trocar a pergunta ou o desafio uma vez.',who:'Celular na testa. Ouça as dicas e adivinhe!',impostor:'Cada um dá uma pista. Depois, votem no suspeito.',five:'Fale três itens em cinco segundos. Confiram no fim da rodada.',mime:'Faça a equipe acertar sem falar.',stop:'Uma letra, cinco categorias. Anotem no papel e digitem no final.',bomb:'Responda e passe antes da explosão!',cards:g.rules,memory:'Repita as cores e passe a vez. A sequência cresce a cada acerto.',blind:'Pare no tempo certo. O resultado só aparece no final.',lightning:'Duas vidas. Responda sem repetir antes de acabar o tempo.',draw:'Escolha um desenho em segredo. Quem adivinha primeiro?',emoji:'Quatro opções. Quem acertar primeiro ganha dois pontos.'};
 return '<p class="tip23">'+esc(tips[g.id]||g.desc)+'</p>'
}
function joker(p,fn){
 const used=gameState.jokers??=[];
 if(used.includes(p.id))return;
 $('#skipTruth').closest('.controls').insertAdjacentHTML('beforebegin',btn('redrawTruth','🃏 Trocar · 1 vez','secondary'));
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
const reactions23=['😂','🔥','👏','😱','❤️'];
const strip23=document.createElement('div');
strip23.id='cheer23';strip23.hidden=true;
body.after(strip23);
let channel23=null,room23=null,last23=0;
function reactionRoom(key){
 if(key===room23)return;
 if(channel23)supa.removeChannel(channel23);
 room23=key;channel23=null;
 if(key&&supa?.channel)channel23=supa.channel('cheer-'+key).on('broadcast',{event:'cheer'},({payload})=>{if(room23===key)float23(payload?.i)}).subscribe()
}
function float23(i){
 if(!Number.isInteger(i)||!reactions23[i]||!modal.open||modal.querySelectorAll('.float23').length>=6)return;
 const b=document.createElement('span');b.className='float23';b.textContent=reactions23[i];b.style.left=(16+i*15)+'%';modal.append(b);
 setTimeout(()=>b.remove(),1250)
}
reactions23.forEach((x,i)=>{
 const b=document.createElement('button');b.textContent=x;b.setAttribute('aria-label',['Rir','Arrasou','Aplaudir','Surpresa','Amei'][i]);
 b.onclick=()=>{if(Date.now()-last23<400)return;last23=Date.now();float23(i);channel23?.send({type:'broadcast',event:'cheer',payload:{i}})};
 strip23.append(b)
});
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
 if(!tag||!/^RESULTADO|^VENCEDOR|^VITÓRIA|^DERROTA|^PLACAR/.test(tag.textContent))return;
 const title=(card.querySelector('.prompt')?.textContent||'')+' '+(card.querySelector('p')?.textContent||'');
 const loss=tag.textContent==='DERROTA'||(tag.textContent==='RESULTADO'&&/incorreta|explod|boom|errou|^0 acerto|fim da vez|ninguém/i.test(title));
 const neutral=tag.textContent==='PLACAR'||/anulada|pulada|empate|esgotado/i.test(title);
 card.classList.add('podium23',loss?'lost23':neutral?'tie23':'won23');
 tag.insertAdjacentHTML('beforebegin','<div aria-hidden="true" class="medal23">'+(loss?'💥':neutral?'⏱️':'🏆')+'</div>')
}).observe(body,{childList:true});
