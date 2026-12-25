'use strict';
let fxBus,fxStamp={},fxSource;
const sounds={
 tap:['tap',1,.24],open:['fx0',1.45,.095],close:['fx0',1.95,.07],flip:['fx1',1.15,.46],
 pass:['fx1',1.58,.34],paint:['fx1',2.1,.19],boom:['fx2',1,.88],point:['fx3',1.78,.19],
 win:['win',1,.42],time:['time',1,.31],miss:['fx0',.74,.12],go:['fx3',1.28,.16],
 tick:['tap',1.65,.2],choose:['tap',1.32,.27],stop:['tap',.64,.37],notice:['fx0',1.72,.085]
};
function syncAudio(){
 if(fxBus)fxBus.gain.setTargetAtTime(soundOn?load('jt-volume',80)/100:0,audioCtx.currentTime,.012)
}
function primeAudio(){
 if(!window.AudioContext)return;
 try{
 if(!audioCtx){
  audioCtx=new AudioContext();fxBus=audioCtx.createGain();fxBus.connect(audioCtx.destination);syncAudio();
  for(const name of ['tap','win','time','fx0','fx1','fx2','fx3']){
   bank[name]=fetch((name.startsWith('fx')?'':'assets-sfx-')+name+'.mp3').then(r=>r.arrayBuffer()).then(b=>audioCtx.decodeAudioData(b)).catch(()=>null)
  }
 }
 if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{})
 }catch{}
}
function playCue(id,rate){
 if(!soundOn||document.hidden||!load('jt-volume',80))return;
 primeAudio();if(!fxBus)return;
 const now=performance.now(),last=k=>now-(fxStamp[k]??-5000);
 if(last(id)<({win:850,time:700,point:450,boom:900,open:180,paint:180,notice:240,tick:450}[id]||60))return;
 if(['win','point'].includes(id)&&last('boom')<750)return;
 fxStamp[id]=now;
 const [name,speed,gain]=sounds[id]||sounds.tap;
 bank[name]?.then(b=>{
  if(!b||!soundOn||document.hidden||performance.now()-now>420)return;
  if(['win','boom','miss','time'].includes(id))fxSource?.stop();
  const src=audioCtx.createBufferSource(),amp=audioCtx.createGain();
  src.buffer=b;src.playbackRate.value=rate||speed; amp.gain.value=gain;
  src.connect(amp).connect(fxBus);src.start();
  if(['point','go','open','flip'].includes(id))fxSource=src
 }).catch(()=>{})
}
(()=>{
 const reduced=()=>load('jt-reduce',false)||matchMedia('(prefers-reduced-motion: reduce)').matches;
 function move(el,frames,duration=240){
  if(!el?.animate||reduced()||document.hidden)return;
  el.animate(frames,{duration,easing:'cubic-bezier(.2,.8,.28,1)'})
 }
 function pop(el){move(el,[{transform:'scale(.91)',opacity:.55},{transform:'scale(1.025)',opacity:1},{transform:'scale(1)'}])}
 function burst(el,hot=false){
  if(!el||reduced()||document.hidden||!el.animate)return;
  const box=el.getBoundingClientRect(),layer=el.closest('dialog')||document.body;
  const base=layer===document.body?{left:0,top:0}:layer.getBoundingClientRect();
  for(let i=0;i<16;i++){
   const f=document.createElement('i'),a=i*Math.PI/8,d=48+Math.random()*78;
   f.className='fxSpark';f.setAttribute('aria-hidden','true');
   f.style.cssText='left:'+(box.left+box.width/2-base.left)+'px;top:'+(box.top+box.height/2-base.top)+'px;background:'+(hot?['#ff7324','#ffe431']:['#ffdc25','#fe4cad','#56ffd3','#fff'])[i%(hot?2:4)];
   layer.append(f);
   const x=Math.cos(a)*d,y=Math.sin(a)*d;
   f.animate([{transform:'scale(.3)'},{opacity:1,transform:'translate('+x+'px,'+y+'px) rotate(160deg)'},{opacity:0,transform:'translate('+x*1.3+'px,'+(y+65)+'px) rotate(310deg)'}],{duration:550+Math.random()*220,easing:'ease-out'}).onfinish=()=>f.remove()
  }
 }
 const cue=playCue;
 document.addEventListener('pointerdown',e=>{
  if(soundOn)primeAudio();
  if(e.target.matches('canvas.sketch'))cue('paint');
  const b=e.target.closest('button:not(:disabled)');
  if(b&&!b.matches('.memory-pad,.playing-card'))move(b,[{scale:'1'},{scale:'.94'},{scale:'1'}],150)
 },true);
 document.addEventListener('keydown',primeAudio,{once:true});
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled||b.matches('#audioSet,.memory-pad'))return;
  const k=b.id+' '+b.textContent.trim();
  if(b.matches('.playing-card')||/reveal|secret|verdade|desafio|dica|revelar|ver palavra/i.test(k))cue('flip');
  else if(b.matches('[data-game],#gear,#accountBtn,#jtTV,#chooseMe,#bigFace,#playerBtn,#onlineNav,#onlineBtn,#togetherBtn,#demoEntry'))cue('open');
  else if(/start|começar|iniciar|armBomb|estou pronto|jogar novamente|drawGo/i.test(k))cue('go');
  else if(/skip|pular|passar|próximo|lapNext|trocar|limpar|next/i.test(k))cue('pass');
  else if(/endBlind|stopNow|parar|stop!|travar/i.test(k))cue('stop');
  else if(/incorret|recusar|errei|desist|anular/i.test(k))cue('miss');
  else if(/fechar|voltar|cancelar|pronto/i.test(k))cue('close');
  else if(b.matches('[data-choice],.faces button,.palette button,[data-page],[data-filter]')||/votar|confirmar|acert|enviar|marcar/i.test(k))cue('choose');
  else cue('tap')
 },true);
 document.addEventListener('change',e=>{if(e.target.matches('select,input[type=checkbox],input[type=radio]')){cue('choose');pop(e.target)}});
 document.addEventListener('submit',()=>cue('choose'),true);
 const lastNum=new WeakMap();
 function checkTimer(el){
  const n=Number(el.textContent);
  if(n===lastNum.get(el)||!el.getClientRects().length||document.querySelector('#blindWait,#endBlind,.bomb-stage'))return;
  lastNum.set(el,n);
  if(n>0&&n<=5){cue('tick',n===1?1.95:1.52);move(el,[{scale:'1.16',color:'#ffe557'},{scale:'1'}],230)}
 }
 let previous='',lastBurst=0;
 function renderFx(){
  const panel=document.querySelector('#modalBody');
  if(!panel||!panel.closest('dialog[open]'))return;
  const card=panel.querySelector('.round-card'),prompt=panel.querySelector('.prompt'),over=panel.querySelector('.overline');
  const key=[!!panel.querySelector('.exploded'),document.querySelector('#modalTitle')?.textContent,over?.textContent,prompt?.textContent,panel.querySelector('.turn span')?.textContent,panel.querySelector('.controls button')?.id].join('|');
  if(key===previous)return;previous=key;
  if(card&&!card.querySelector('canvas,.memory-grid'))pop(card);
  move(panel.querySelector('.turn'),[{translate:'-12px 0',opacity:.4},{translate:'0 0',opacity:1}]);
  if(performance.now()-lastBurst<700)return;
  const hot=/BOOM|explodiu|encontrou a bomba|💥/i.test(prompt?.textContent||'')||panel.querySelector('.exploded');
  if(hot||/resultado|vencedor|vitória|ranking/i.test(over?.textContent||'')&&!/incorreta|anulada|errou|ninguém/i.test(prompt?.textContent||'')){
   lastBurst=performance.now();burst(panel.querySelector('.exploded')||prompt||card,!!hot);
   if(hot){cue('boom');move(panel,[{translate:'0'},{translate:'-5px'},{translate:'5px'},{translate:'0'}])}
   else if(/vencedor/i.test(over?.textContent||''))cue('win')
  }
 }
 const watch=new MutationObserver(list=>{
  let next=false;
  for(const m of list){
   const el=m.target;
   if(el.matches('#time,#roomTime,#tvTime')&&m.type==='childList')checkTimer(el);
   if(el.matches('.memory-pad.lit')&&!(m.oldValue||'').split(' ').includes('lit')){
    const i=Number(el.dataset.pad??el.dataset.onlinePad);
    cue('pad'+i,[.68,.97,1.33,1.82][i]);pop(el)
   }
   if(el.id==='toast'&&m.type==='childList'){cue('notice');pop(el)}
   if(el.id==='modalBody'||el.matches('dialog[open]')||el.classList.contains('roulette'))next=true;
   if(el.matches('dialog:not([open])'))previous='';
   if(el.id==='memoryStatus'&&el.textContent.includes('Sua vez'))cue('choose')
  }
  if(next)renderFx()
 });
 watch.observe(document.body,{subtree:true,childList:true,attributes:true,attributeOldValue:true,attributeFilter:['class','open']});
})();
