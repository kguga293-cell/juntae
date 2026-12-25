'use strict';
let fxBus,fxStamp={},fxSource;
const foley=['click28','shuffle29','wood29','take','impact','down','fuse','pencil','clock','watch0','watch1','watch2'];
let burning=false;
function checkFuse(){
 const active=!!document.querySelector('dialog[open] #modalBody :is(.bomb-stage .bomb,[data-burning])');
 const ignite=active&&!burning;
 burning=active;
 if(ignite)playCue('fuse')
}
const tactile26={
 tap:['click28',1,.17],choose:['click28',1.06,.16],open:['click28',.92,.17],close:['click28',.82,.14],
 seal:['click28',.96,.16],stamp:['down',.86,.115],stop:['click28',.79,.155],send:['click28',1.11,.14],
 pull:['take',1,.20],snap:['down',1,.12],flip:['take',1.13,.155],pass:['take',1.28,.097],
 shuffle:['shuffle29',1,.118],blast:['impact',1,.30],boom:['impact',1,.30],
 spark:['click28',1.12,.13],pin:['click28',1.13,.12],go:['click28',.88,.17],
 miss:['down',.72,.13],point:['click28',1.28,.18]
};
let deck26;
function quietDeck26(){
 if(!deck26)return;
 const {source,volume}=deck26;deck26=null;
 volume.gain.setTargetAtTime(0,audioCtx.currentTime,.025);source.stop(audioCtx.currentTime+.12)
}
document.querySelector('#modal').addEventListener('close',quietDeck26);
const soundStyles24=['Realista','Cartum','Digital'];
function style24(){const n=load('jt-style',0);return [0,1,2].includes(n)?n:0}
const sounds={
 fuse:['fuse',1,.075],erase:['pencil',.75,.11],paint:['pencil',1,.115],
 pad0:['wood29',1,.07],pad1:['wood29',1.25,.07],pad2:['wood29',1.5,.07],pad3:['wood29',2,.07],
 win:['win',1,.255],time:['time',1,.17],tick:['clock',1,.105]
};
function syncAudio(){
 checkFuse();
 if(fxBus)fxBus.gain.setTargetAtTime(soundOn?load('jt-volume',80)/100:0,audioCtx.currentTime,.012)
}
function primeAudio(){
 if(!window.AudioContext)return;
 try{
 if(!audioCtx){
  audioCtx=new AudioContext();fxBus=audioCtx.createGain();
  const limiter=audioCtx.createDynamicsCompressor();
  limiter.threshold.value=-9;limiter.knee.value=6;limiter.ratio.value=8;limiter.attack.value=.003;limiter.release.value=.17;
  fxBus.connect(limiter).connect(audioCtx.destination);syncAudio();
  for(const name of ['win','time',...foley]){
   bank[name]=fetch((foley.includes(name)?'sfx-':name.startsWith('fx')?'':'assets-sfx-')+name+'.mp3').then(r=>r.arrayBuffer()).then(b=>audioCtx.decodeAudioData(b)).catch(()=>null)
  }
 }
 if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{})
 }catch{}
}
function playCue(id,rate){
 if(!soundOn||document.hidden||!load('jt-volume',80))return;
 primeAudio();if(!fxBus)return;
 const now=performance.now(),last=k=>now-(fxStamp[k]??-5000);
 if(last(id)<({win:850,time:700,point:450,boom:900,open:180,paint:520,erase:400,pin:310,fuse:1800,tick:450}[id]||60))return;
 if(['boom','blast'].includes(id)&&Math.min(last('boom'),last('blast'))<950)return;
 if(['win','point','time','notice'].includes(id)&&Math.min(last('boom'),last('blast'))<1200)return;
 if(id==='shuffle')fxSource?.stop();
 if(['shuffle','pull','snap','boom','blast','close'].includes(id))quietDeck26();
 if(id==='snap'&&last('pull')<320&&!$('#test24'))return;
 const testing=$('#test24');
 if(!testing&&id==='point'&&document.querySelector('.memory-grid'))return;
 if(!testing){
  if(['time','win','miss','point'].includes(id)&&Math.min(last('time'),last('win'),last('miss'),last('point'))<380&&id!=='win')return;
  if(tactile26[id]?.[0]==='click28'){
   if(last('ui')<90)return;
   fxStamp.ui=now
  }
 }
 fxStamp[id]=now;
 const mode=style24(),watch=id==='watchStart'||id==='watchStop';
 const [name,speed,gain]=watch?['watch'+mode,id==='watchStop'?.83:1,.24]:tactile26[id]||sounds[id]||tactile26.tap;
 const factor=watch||name==='wood29'||name==='shuffle29'?1:tactile26[id]?[1,1.09,.96][mode]:[1,1.10,.9][mode];
 bank[name]?.then(b=>{
  if(id==='shuffle'&&(!modal.open||Math.min(last('pull'),last('snap'),last('blast'))<performance.now()-now))return;
  if(!testing&&['point','go','time','spark'].includes(id)&&['win','boom','blast','miss','shuffle'].some(k=>fxStamp[k]>=now))return;
  if(!b||!soundOn||document.hidden||performance.now()-now>($('#test24')?2000:420))return;
  if(['win','boom','miss','time'].includes(id))fxSource?.stop();
  const src=audioCtx.createBufferSource(),amp=audioCtx.createGain();
  src.buffer=b;src.playbackRate.value=factor*(rate||speed*(['pull','snap','paint','pass'].includes(id)?.965+Math.random()*.07:1));
  amp.gain.value=tactile26[id]||watch||name==='wood29'?gain:gain*.72;
  src.connect(amp);
  if(!watch&&!tactile26[id]){
    const filter=audioCtx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=mode===2?4200:5300;filter.Q.value=.6;
    amp.connect(filter).connect(fxBus)
  }else amp.connect(fxBus);
  const delay=id==='blast'?.31:id==='snap'?Math.max(.035,.18-last('pull')/1000):0;
  src.start(audioCtx.currentTime+delay);
  if(['paint','erase','fuse'].includes(id)){
   const end=audioCtx.currentTime+(id==='fuse'?.28:.13);
   amp.gain.setTargetAtTime(0,end,.045);src.stop(end+.23)
  }
  if(id==='shuffle')deck26={source:src,volume:amp};
  if(['point','go','open','flip','time','fuse'].includes(id))fxSource=src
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
  if(e.target.matches('canvas.sketch'))cue(document.querySelector('.palette [aria-label="Borracha"][aria-pressed=true]')?'erase':'paint');
  const b=e.target.closest('button:not(:disabled)');
  if(b&&!b.matches('.memory-pad,.playing-card'))move(b,[{scale:'1'},{scale:'.94'},{scale:'1'}],150)
 },true);
 document.addEventListener('keydown',primeAudio,{once:true});
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled||b.matches('#audioSet'))return;
  if(b.matches('.memory-pad')){
   if(!$('#memoryStatus')?.textContent.includes('Memorize'))cue('pad'+Number(b.dataset.pad??b.dataset.onlinePad));
   return
  }
  const k=b.id+' '+b.textContent.trim();
  if(b.matches('[data-play24],#audioSet'))return;
  if(b.matches('#soundDemo26'))return;
  if(b.matches('#startBlind,#onlineBlindStart,[data-replay]'))cue('watchStart');
  else if(b.matches('#endBlind,#onlineBlindEnd'))cue('watchStop');
  else if(b.matches('[data-pin]'))cue('pin',.94+(Number(b.dataset.pin)%8)*.115);
  else if(b.matches('#more24,#gear,.game-card'))cue('open');
  else if(b.matches('#closeModal,.close-btn'))cue('close');
  else if(b.matches('#voteNow,#castVote,#revealImpostor,#closeSheet,#stopNow'))cue('stamp');
  else if(b.matches('.votes23 button,#hideSecret'))cue('seal');
  else if(b.matches('#passBomb,#spokenWord'))cue('pass');
  else if(b.matches('#stuck,#giveUp,#lightningGiveUp'))cue('miss');
  else if(b.matches('#correctWho,#correctMime,#markTimed,#spokenGuess,#doneTruth,#truthDone'))cue('point');
  else if(b.matches('.clearInk,.palette button[aria-label="Borracha"]'))cue('choose');
  else if(b.matches('.palette button,[id^=topic]'))cue('choose');
  else if(b.matches('[id^=pick]'))cue('spark');
  else if(b.form&&b.type==='submit')return;
  else if(b.matches('.playing-card'))cue('pull');
  else if(b.closest('.deck-tabs'))cue('pass');
  else if(/reveal|secret|verdade|desafio|dica|revelar|ver palavra/i.test(k))cue('flip');
  else if(b.matches('[data-game],#gear,#accountBtn,#jtTV,#chooseMe,#bigFace,#playerBtn,#onlineNav,#onlineBtn,#togetherBtn,#demoEntry'))cue('open');
  else if(b.id==='newCards'||(b.id==='startGame'&&activeGame?.id==='cards'))return;
  else if(/start|começar|iniciar|armBomb|estou pronto|jogar novamente|drawGo/i.test(k))cue('go');
  else if(/skip|pular|passar|próximo|lapNext|trocar|limpar|next/i.test(k))cue('pass');
  else if(/endBlind|stopNow|parar|stop!|travar/i.test(k))cue('stop');
  else if(/incorret|recusar|errei|desist|anular/i.test(k))cue('miss');
  else if(/fechar|voltar|cancelar|pronto/i.test(k))cue('close');
  else if(b.matches('[data-choice],.faces button,.palette button,[data-page],[data-filter]')||/votar|confirmar|acert|enviar|marcar/i.test(k))cue('choose');
  else cue('tap')
 },true);
 document.addEventListener('change',e=>{if(e.target.matches('select:not(#test24),input[type=checkbox],input[type=radio]')){cue('choose');pop(e.target)}});
 document.addEventListener('submit',e=>cue(e.target.matches('#stopForm,#onlineStop')?'stamp':'send'),true);
 document.addEventListener('click',e=>{if(e.target.closest('summary'))cue(e.target.closest('details').open?'close':'open')},true);
 const lastNum=new WeakMap();
 function checkTimer(el){
  const n=Number(el.textContent);
  if(n===lastNum.get(el)||!el.getClientRects().length||document.querySelector('#blindWait,#endBlind,.bomb-stage'))return;
  lastNum.set(el,n);
  if(n>0&&n<=3){cue('tick',n===1?1.2:1);move(el,[{scale:'1.16',color:'#ffe557'},{scale:'1'}],230)}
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
   if(hot){move(panel,[{translate:'0'},{translate:'-5px'},{translate:'5px'},{translate:'0'}])}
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
    if(el.disabled||$('#memoryStatus')?.textContent.includes('Memorize'))cue('pad'+i);pop(el)
   }
   if(el.id==='toast'&&m.type==='childList'){pop(el)}
   if(el.id==='modalBody'||el.matches('dialog[open]')||el.classList.contains('roulette'))next=true;
   if(el.matches('dialog:not([open])')){previous='';checkFuse()}
  }
  if(next){checkFuse();renderFx()}
 });
 watch.observe(document.body,{subtree:true,childList:true,attributes:true,attributeOldValue:true,attributeFilter:['class','open']});
})();
