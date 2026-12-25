'use strict';
let fxBus,fxStamp={},fxSource;
const foley=['pull','snap','blast','fuse','shuffle','pencil','clock','watch0','watch1','watch2'];
let burning=null,fusePending=false;
function checkFuse(){
 const active=!document.hidden&&soundOn&&load('jt-volume',80)>0&&document.querySelector('dialog[open] #modalBody :is(.bomb-stage .bomb,[data-burning])');
 if(!active){
  if(burning){const {src,level}=burning;burning=null;level.gain.setTargetAtTime(0,audioCtx.currentTime,.018);src.stop(audioCtx.currentTime+.09)}
  return
 }
 if(burning||fusePending||!bank.fuse)return;
 fusePending=true;
 bank.fuse.then(b=>{
  if(!b)return;
  const src=audioCtx.createBufferSource(),level=audioCtx.createGain();
  src.buffer=b;src.playbackRate.value=[1,1.18,.88][style24()];src.loop=true;level.gain.value=0;
  level.gain.setTargetAtTime(.105,audioCtx.currentTime,.08);
  src.connect(level).connect(fxBus);src.start();burning={src,level};checkFuse()
 }).finally(()=>{fusePending=false})
}
document.addEventListener('visibilitychange',checkFuse);
const soundStyles24=['Realista','Cartum','Digital'];
function style24(){const n=load('jt-style',0);return [0,1,2].includes(n)?n:0}
const palette24=[
 {tap:['tap',1,.25],choose:['snap',1.55,.24],flip:['pull',1.06,.4],pass:['pull',1.45,.3],stop:['snap',.88,.34],open:['pull',1.15,.24],close:['snap',1.25,.2]},
 {tap:['fx0',1.75,.18],choose:['fx3',1.9,.16],open:['fx0',1.34,.16],close:['fx0',.93,.14],pass:['fx1',1.52,.34]},
 {tap:['tap',1.6,.22],choose:['watch2',1.75,.27],open:['watch2',1.3,.4],close:['watch2',.86,.31],stop:['watch2',.85,.38],go:['watch2',1.1,.41]}
];
const sounds={
 fuse:['fuse',1,.16],erase:['pencil',.65,.28],stamp:['snap',.7,.46],seal:['snap',1.3,.28],send:['pull',1.74,.29],spark:['fx3',1.62,.2],pin:['fx0',1.51,.17],
 pad0:['fx3',.68,.2],pad1:['fx3',.97,.2],pad2:['fx3',1.33,.2],pad3:['fx3',1.82,.2],
 pull:['pull',1,.42],snap:['snap',1,.38],shuffle:['shuffle',1,.34],blast:['blast',1,.62],
 tap:['tap',1,.24],open:['fx0',1.45,.095],close:['fx0',1.95,.07],flip:['fx1',1.15,.46],
 pass:['fx1',1.58,.34],paint:['pencil',1,.23],boom:['blast',1,.62],point:['fx3',1.78,.19],
 win:['win',1,.42],time:['time',1,.31],miss:['fx0',.74,.12],go:['fx3',1.28,.16],
 tick:['clock',1,.27],choose:['tap',1.32,.27],stop:['tap',.64,.37],notice:['fx0',1.72,.085]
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
  for(const name of ['tap','win','time','fx0','fx1','fx3',...foley]){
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
 if(last(id)<({win:850,time:700,point:450,boom:900,open:180,paint:180,notice:240,tick:450}[id]||60))return;
 if(['boom','blast'].includes(id)&&Math.min(last('boom'),last('blast'))<950)return;
 if(['win','point','time','notice'].includes(id)&&Math.min(last('boom'),last('blast'))<1200)return;
 if(id==='shuffle')fxSource?.stop();
 fxStamp[id]=now;
 const mode=style24(),watch=id==='watchStart'||id==='watchStop';
 const [name,speed,gain]=watch?['watch'+mode,id==='watchStop'?.83:1,.65]:palette24[mode][id]||sounds[id]||sounds.tap;
 const factor=watch||palette24[mode][id]?1:[1,1.21,.84][mode];
 bank[name]?.then(b=>{
  if(!b||!soundOn||document.hidden||performance.now()-now>($('#test24')?2000:420))return;
  if(['win','boom','miss','time'].includes(id))fxSource?.stop();
  const src=audioCtx.createBufferSource(),amp=audioCtx.createGain();
  src.buffer=b;src.playbackRate.value=factor*(rate||speed*(['pull','snap','paint','pass'].includes(id)?.965+Math.random()*.07:1));
  amp.gain.value=gain;
  src.connect(amp);
  if(mode===2&&!watch){
    const filter=audioCtx.createBiquadFilter();filter.type='peaking';filter.frequency.value=1550;filter.Q.value=1.6;filter.gain.value=5;
    amp.connect(filter).connect(fxBus)
  }else amp.connect(fxBus);
  const delay=id==='blast'?.31:id==='snap'?Math.max(.035,.18-last('pull')/1000):0;
  src.start(audioCtx.currentTime+delay);
  if(['point','go','open','flip','shuffle'].includes(id))fxSource=src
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
  const b=e.target.closest('button');if(!b||b.disabled||b.matches('#audioSet,.memory-pad'))return;
  const k=b.id+' '+b.textContent.trim();
  if(b.matches('[data-play24],#audioSet'))return;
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
  else if(b.matches('.clearInk,.palette button[aria-label="Borracha"]'))cue('erase');
  else if(b.matches('.palette button,[id^=topic]'))cue('paint');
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
 document.addEventListener('change',e=>{if(e.target.matches('select,input[type=checkbox],input[type=radio]')){cue('choose');pop(e.target)}});
 document.addEventListener('submit',e=>cue(e.target.matches('#stopForm,#onlineStop')?'stamp':'send'),true);
 document.addEventListener('click',e=>{if(e.target.closest('summary'))cue(e.target.closest('details').open?'close':'open')},true);
 document.addEventListener('input',e=>{if(e.target.type==='range')cue('tap',.84+Number(e.target.value)/125)},true);
 const lastNum=new WeakMap();
 function checkTimer(el){
  const n=Number(el.textContent);
  if(n===lastNum.get(el)||!el.getClientRects().length||document.querySelector('#blindWait,#endBlind,.bomb-stage'))return;
  lastNum.set(el,n);
  if(n>0&&n<=5){cue('tick',n===1?1.2:1);move(el,[{scale:'1.16',color:'#ffe557'},{scale:'1'}],230)}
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
    cue('pad'+i,[.68,.97,1.33,1.82][i]);pop(el)
   }
   if(el.id==='toast'&&m.type==='childList'){cue('notice');pop(el)}
   if(el.id==='modalBody'||el.matches('dialog[open]')||el.classList.contains('roulette'))next=true;
   if(el.matches('dialog:not([open])')){previous='';checkFuse()}
   if(el.id==='memoryStatus'&&el.textContent.includes('Sua vez'))cue('choose')
  }
  if(next){checkFuse();renderFx()}
 });
 watch.observe(document.body,{subtree:true,childList:true,attributes:true,attributeOldValue:true,attributeFilter:['class','open']});
})();
