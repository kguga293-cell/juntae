'use strict';
const themes37={
 Animais:'girafa,gato,elefante,cachorro,cavalo,pato,polvo,tubarão,sapo,abelha,borboleta,cobra,macaco,tartaruga,leão,coelho',
 Objetos:'bicicleta,guarda-chuva,navio,avião,óculos,violão,escada,relógio,câmera,coroa,mochila,telefone,carro,barco,bola de futebol,foguete',
 Comidas:'sorvete,pizza,abacaxi,pipoca,melancia,banana,hambúrguer,bolo,ovo frito,coxinha,maçã,cenoura,uva,pudim,chocolate,queijo',
 Profissões:'dentista,bombeiro,professor,médico,cozinheiro,astronauta,policial,cantor,palhaço,pintor,fotógrafo,padeiro,juiz,jardineiro,mágico,pescador',
 Filmes:'Titanic,Tubarão,O Rei Leão,A Era do Gelo,Carros,Up,Jurassic Park,Procurando Nemo,A Casa Monstro,Rio,Planeta dos Macacos,O Náufrago',
 Situações:'pisar na jaca,cair de bicicleta,levar um susto,tomar banho,dormir na aula,cantar no chuveiro,pular corda,pescar uma bota,queimar a pizza,perder o ônibus,dançar na chuva,soltar pipa'
};
const stunts37=['Desenhe livremente','Um traço só! Não levante o dedo.','Uma cor só! A primeira cor fica fixa.','Use a mão que você usa menos.','Corrida contra o tempo! Só 15 segundos.','A tinta vai sumindo aos poucos!','Feche os olhos ao desenhar.'];
const prizes37=['Melhor desenho','Mais engraçado','Pior desenho','Mais criativo','Mais difícil de entender'];
const speeds37=[30,45,60,90,120,180];
function setup37(v={}){
 return '<div class="setup37">'+select('mode37','Modo',[['normal','Clássico'],['wild','Insano']],v.mode37||'normal')+select('laps37','Vezes por artista',[1,2,3],v.laps37||1)+select('duration37','Tempo',speeds37.map(x=>[x,x+' s']),v.duration||90)+select('hints37','Dicas automáticas',[['off','Desligadas'],['on','Ligadas']],v.hints37||'off')+select('category37','Categoria',['Todas',...Object.keys(themes37)],v.category37||'Todas')+'</div>'
}
function prefs37(){return {mode37:val('mode37'),laps37:Number(val('laps37'))||1,duration:Number(val('duration37'))||90,hints37:val('hints37'),category37:val('category37')}}
function picks37(o){
 const pool=themes37[o.category37]?.split(',')||[...new Set([...drawTopics,...Object.values(themes37).flatMap(x=>x.split(','))])];
 return Array.from({length:3},()=>chooseUnique(pool))
}
function stunt37(o,last){return o.mode37==='wild'?rand([1,2,3,4,5,6].filter(x=>x!==last)):0}
function secs37(o,k){return k===4?15:speeds37.includes(o.duration)?o.duration:90}
function clue37(word,stage){
 let i=0,n=word.replace(/[^\p{L}]/gu,'').length;
 return Array.from(word,x=>/\p{L}/u.test(x)?(++i<=Math.min(stage,n-1)?x.toUpperCase():'_'):x).join(' ')
}
function stage37(left,total){return left<=total/6?3:left<=total/3?2:left<=total*2/3?1:0}
const colors37=['#111936','#ee2041','#0967f5','#05a052','#ff8300','#903ddc','#ffffff','#ffe100','#05cde3','#ff64ac','#874b28','#8995ab','#87df12'];
const names37=['Preto','Vermelho','Azul','Verde','Laranja','Roxo','Borracha','Amarelo','Turquesa','Rosa','Marrom','Cinza','Lima'];
const quips37=['Que desenho é esse?','Estou entendendo!','Que artista!','Não faço ideia!','Mandou bem!','Desisto!'];
function bubble37(i){
 if(!Number.isInteger(i)||!quips37[i]||!body.querySelector('.easel37'))return;
 const el=body.querySelector('.quip37');if(!el)return;
 el.innerHTML=pin24([0,9,2,8,16,7][i])+esc(quips37[i]);el.classList.remove('pop37');void el.offsetWidth;el.classList.add('pop37');
 clearTimeout(el.job);el.job=setTimeout(()=>el.replaceChildren(),2200)
}
function board(writable,k=0,tag='',clock='',hints=false){
 const canvas='<canvas class="sketch" width="800" height="560" aria-label="Desenho da rodada"></canvas>';
 if(!tag)return canvas;
 const tool=(id,label,icon)=>'<button type="button" id="'+id+'37" title="'+label+'" aria-label="'+label+'">'+icon+'</button>';
 return '<section class="easel37"><div class="caption37"><strong>'+esc(tag)+'</strong>'+clock+'</div>'+(k?'<div class="rule37">'+esc(stunts37[k])+'</div>':'')+(hints?'<div id="clue37"></div>':'')+'<div class="desk37">'+canvas+(writable?'<div class="tools37"><div class="palette">'+colors37.map((x,i)=>i===6?'':'<button aria-label="'+names37[i]+'" data-color="'+i+'" style="background:'+x+'" aria-pressed="'+(!i)+'"></button>').join('')+'</div><div class="toolsRow37">'+tool('erase','Borracha','⌫')+['Fino','Médio','Grosso'].map((n,i)=>'<button data-size="'+i+'" aria-label="'+n+'" aria-pressed="'+(i===1)+'"><i style="width:'+(5+6*i)+'px"></i></button>').join('')+'</div><div class="toolsRow37">'+tool('undo','Desfazer','↶')+tool('redo','Refazer','↷')+tool('clear','Limpar desenho','Limpar')+'</div></div>':'')+'</div><div class="quip37" aria-live="polite"></div><details class="react37"><summary>Reações rápidas</summary><div>'+quips37.map((x,i)=>'<button data-quip="'+i+'">'+pin24([0,9,2,8,16,7][i])+esc(x)+'</button>').join('')+'</div></details></section>'
}
function paint(c,lines,fade=1){
 const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,800,560);g.lineCap=g.lineJoin='round';
 for(const l of lines){
  if(!l||l.length<3)continue;
  const color=l[0]%13,size=[1,0,2][Math.floor(l[0]/13)]??1;
  g.strokeStyle=colors37[color];g.lineWidth=(color===6?[18,42,82]:[4,10,23])[size];
  g.beginPath();g.moveTo(l[1],l[2]);g.lineTo(l[1]+.1,l[2]);for(let j=3;j+1<l.length;j+=2)g.lineTo(l[j],l[j+1]);g.stroke()
 }
 if(fade<1){g.fillStyle='rgba(255,255,255,'+(1-fade)+')';g.fillRect(0,0,800,560)}
}
function tick37(c,left,total,hint){
 if(!c?.isConnected)return;
 const label=$('#clue37');if(label&&label.textContent!==hint)label.textContent=hint||'';
 if(c.stunt===5){let f=Math.max(0,Math.min(1,left/total));if(f!==c.fade){c.fade=f;paint(c,c.lines,f)}}
}
function drawBoard(lines,sendLines,k=0){
 const c=body.querySelector('.sketch');if(!c)return;c.lines=lines;c.stunt=k;paint(c,lines);
 $$('[data-quip]').forEach(b=>b.onclick=()=>{const q=Number(b.dataset.quip);b.closest('details').open=false;if(Date.now()-last23<450)return;last23=Date.now();bubble37(q);channel23?.send({type:'broadcast',event:'cheer',payload:{q}})});
 if(!body.querySelector('.tools37'))return;
 let color=0,sizes=[1,1],current,pointer,job,redo=[];
 function sync(){
  paint(c,lines,c.fade);if(!sendLines)return;
  
  if(!job)job=setTimeout(()=>{job=null;if(c.isConnected)sendLines(lines)},240)
 }
 const palette=$$('[data-color]');
 function choose(n){
  if(k===2&&lines.length&&n!==6&&n!==lines[0][0]%13)return;
  color=n;palette.forEach(b=>{b.setAttribute('aria-pressed',+b.dataset.color===n);b.disabled=k===2&&!!lines.length&&+b.dataset.color!==lines[0][0]%13});
  $('#erase37').setAttribute('aria-pressed',n===6);$$('[data-size]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.size===sizes[+(color===6)]));
  $('#undo37').disabled=!lines.length;$('#redo37').disabled=!redo.length;$('#clear37').disabled=!lines.length
 }
 palette.forEach(b=>b.onclick=()=>choose(+b.dataset.color));on('erase37',()=>{if(!lines.length&&k===2)return;choose(6)});
 $$('[data-size]').forEach(b=>b.onclick=()=>{sizes[+(color===6)]=+b.dataset.size;choose(color)});
 const refresh=()=>{current=null;choose(k===2?(lines[0]?.[0]%13||0):color);sync()};
 on('undo37',()=>{if(lines.length){redo.push(lines.pop());refresh()}});
 on('redo37',()=>{if(redo.length){lines.push(redo.pop());refresh()}});
 on('clear37',async()=>{if(await ask26('Limpar desenho?','Limpar','Todos os traços serão apagados.')&&c.isConnected){lines.length=0;redo=[];refresh()}});
 function dot(e){
  if(!current||e.pointerId!==pointer)return;
  const b=c.getBoundingClientRect(),x=Math.max(0,Math.min(800,Math.round(800*(e.clientX-b.left)/b.width))),y=Math.max(0,Math.min(560,Math.round(560*(e.clientY-b.top)/b.height)));
  if(current.length>1&&Math.hypot(x-current.at(-2),y-current.at(-1))<5)return;
  if(lines.reduce((n,l)=>n+l.length,0)>3500){current=null;toast('Quadro cheio. Desfaça um traço.');return}
  current.push(x,y);sync()
 }
 c.onpointerdown=e=>{
  if(current||!e.isPrimary)return;
  if(k===1&&lines.length){toast('Um traço só! Desfaça para tentar de novo.');return}
  if(lines.length>=180||lines.reduce((n,l)=>n+l.length,0)>3499){toast('Quadro cheio. Desfaça um traço.');return}
  pointer=e.pointerId;c.setPointerCapture(pointer);redo=[];current=[color+13*[1,0,2][sizes[+(color===6)]]];lines.push(current);dot(e);choose(color)
 };
 c.onpointermove=dot;c.onlostpointercapture=c.onpointercancel=c.onpointerup=e=>{if(e.pointerId===pointer&&current){current=null;if(job&&sendLines){clearTimeout(job);job=null;sendLines(lines)}}};choose(0)
}
// Preserve every entry; thin older paths only when the room payload grows.
function trim37(items){
 let budget=36000;
 for(let i=items.length-1;i>=0;i--){
  let x=items[i],limit=Math.max(300,Math.floor(budget/(i+1)));
  if(x.ink.length>limit){
   let paths=unpackInk(x.ink);
   while(x.ink.length>limit){
    if(paths.some(l=>l.length>5))paths=paths.map(l=>{
     if(l.length<=5)return l;
     let p=l.slice(0,3);for(let j=5;j<l.length-2;j+=4)p.push(l[j],l[j+1]);return p.concat(l.slice(-2))
    });else paths=paths.filter((_,j)=>j%2===0);
    x.ink=packInk(paths)
   }
  }
  budget-=x.ink.length
 }
}
function results37(ballots){
 return prizes37.map((_,i)=>{
  const tally=new Map();for(const row of ballots){const n=row[i];if(n>=0)tally.set(n,(tally.get(n)||0)+1)}
  const max=Math.max(0,...tally.values());return {max,ids:[...tally.keys()].filter(n=>tally.get(n)===max)}
 })
}
function album37(items,awards,voter,progress=''){
 const caption=n=>'#'+(n+1)+' · '+items[n].artist+' · '+items[n].topic+(items[n].ink?'':' (sem traços)');
 const awardsHTML=awards?'<div class="prizes37">'+awards.map(({max,ids},i)=>'<article><b>'+prizes37[i]+'</b>'+esc(ids.map(caption).join(' / ')||'Sem votos')+(max?' · '+max+(max===1?' voto':' votos'):'')+'</article>').join('')+'</div>':'';
 const votes=voter?'<div class="vote37"><h3>'+esc(voter)+', escolha os premiados</h3>'+prizes37.map((x,i)=>select('prize37'+i,x,[[-1,'Pular categoria'],...items.map((_,n)=>[n,caption(n)])],-1)).join('')+controls(btn('vote37','Confirmar votos'))+'</div>':'';
 return '<section class="album37"><h3>Galeria · '+items.length+'</h3>'+awardsHTML+'<div class="wall37">'+items.map((x,i)=>'<figure><canvas width="800" height="560" aria-label="'+esc(caption(i))+'"></canvas><figcaption>'+esc(caption(i))+'</figcaption><div><button data-save37="'+i+'">Salvar</button><button data-share37="'+i+'">Enviar</button></div></figure>').join('')+'</div><p>'+esc(progress)+'</p>'+votes+'</section>'
}
function bindAlbum37(items,submit){
 const list=$$('.wall37 canvas');
 list.forEach((c,i)=>paint(c,unpackInk(items[i].ink)));
 function save(i){
  const link=document.createElement('a');link.href=list[i].toDataURL('image/png');link.download='Juntae-'+(i+1)+'.png';link.click()
 }
 $$('[data-save37]').forEach(b=>b.onclick=()=>save(+b.dataset.save37));
 $$('[data-share37]').forEach(b=>b.onclick=()=>{
  const i=+b.dataset.share37;list[i].toBlob(async blob=>{
   if(!blob)return save(i);
   const files=[new File([blob],'Juntae-'+(i+1)+'.png',{type:'image/png'})];
   try{if(navigator.canShare?.({files}))return await navigator.share({files,title:'Desenho Maluco · Juntaê'})}
   catch(e){if(e.name==='AbortError')return}
   save(i);toast('Envie a imagem salva pelo WhatsApp.')
  })
 });
 if(submit)on('vote37',()=>submit(prizes37.map((_,i)=>Number(val('prize37'+i)))))
}
function localAwards37(s){
 const votes=[];
 function pass(){
  modal.scrollTop=0;
  const p=s.players[votes.length];
  if(!p){
   setBody(round('PRÊMIOS','Galeria final')+album37(s.gallery,results37(votes))+controls(btn('againGame','Jogar novamente'))+controls(btn('backGame','Voltar','ghost')));
   bindAlbum37(s.gallery);on('againGame',()=>{s.gallery=[];local37()});on('backGame',()=>setupGame('draw'));return
  }
  setBody(turn(p,'Votação · '+(votes.length+1)+' de '+s.players.length)+controls(btn('open37','Ver galeria e votar')));
  on('open37',()=>{setBody(album37(s.gallery,null,p.name));bindAlbum37(s.gallery,row=>{votes.push(row);pass()})})
 }
 pass()
}
function local37(){
 const s=gameState,o=s.settings,p=current(),lines=[],total=(o.laps37||1)*s.players.length;
 s.gallery??=[];const index=s.gallery.length,k=s.challenge=stunt37(o,s.challenge),secs=secs37(o,k);
 const label=(index+1)+'/'+total+' · '+p.name;
 modal.scrollTop=0;
 setBody(turn(p,'Artista · '+(index+1)+' de '+total)+round('SÓ PARA O ARTISTA','Esconda a tela','<p>'+stunts37[k]+'</p>')+controls(btn('seeWord','Ver palavras')));
 on('seeWord',()=>{
  const picks=picks37(o);
  setBody(round('ESCOLHA EM SEGREDO',secs+' segundos','<p>'+stunts37[k]+'</p>')+controls(...picks.map((w,i)=>btn('topic'+i,esc(w),'secondary'))));
  picks.forEach((w,i)=>on('topic'+i,()=>go(w)))
 });
 function go(w){
  setBody(board(true,k,label,timerHTML,o.hints37==='on')+controls(btn('revealIt','Revelar resposta')));
  drawBoard(lines,null,k);modal.scrollTop=0;
  const c=$('.sketch'),end=performance.now()+secs*1000;
  const tick=()=>{const left=(end-performance.now())/1000;tick37(c,left,secs,clue37(w,stage37(left,secs)))};
  tick();clockJobs.push(setInterval(tick,250));
  on('revealIt',reveal);countdown(secs,reveal);
  function reveal(){
   cleanTimers();modal.scrollTop=0;
   s.gallery.push({artist:p.name,topic:w,ink:packInk(lines)});
   setBody(round('RESPOSTA',w)+'<p>Quem acertou primeiro?</p>'+controls(...s.players.flatMap((x,i)=>x===p?[]:[btn('correct'+i,esc(x.name),'secondary')]),btn('nobody','Ninguém','ghost')));
   s.players.forEach((x,i)=>on('correct'+i,()=>endTurn(x)));on('nobody',()=>endTurn(null))
  }
  function endTurn(x){
   if(x){points(x,1);points(p,1)}recordRound();nextPlayer();
   const done=s.gallery.length>=total;
   finish(x?'Acertou!':'Fim da vez',x?x.name+' e '+p.name+' ganharam 1 ponto cada.':'Ninguém pontuou.',()=>done?localAwards37(s):local37());
   $('#againGame').textContent=done?'Votar nos desenhos':'Próximo artista';
   gallery34(s.gallery.slice(-1))
  }
 }
}
