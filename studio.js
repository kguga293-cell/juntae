'use strict';
const gear='<i class="kit26 k7" aria-hidden="true"></i>';
$('#gear').innerHTML=gear;
const localOptions={
 truth:['level','Nível',[['leve','Leve'],['medio','Médio'],['intenso','Intenso']],'leve'],
 who:['duration','Tempo por rodada',[30,60,90],60],
 mime:['duration','Tempo por rodada',[30,60,90],60],
 draw:['duration','Tempo para desenhar',[30,45,60,90,120,180],90],
 emoji:['duration','Tempo para adivinhar',[15,30,45,60],45],
 stop:['duration','Tempo da rodada',[60,90,120],90],
 bomb:['duration','Duração máxima secreta',[20,40,60],40],
 lightning:['duration','Tempo por jogador',lightningSeconds,5],
 blind:['target','Tempo-alvo',blindRange38,10],
 cards:['deckSize','Tamanho do baralho',deckSizes,32]
};
const rims={gold:'Ouro',ice:'Gelo',ruby:'Rubi',nova:'Cósmica'};
function profilePanel(){
 const name=user?.user_metadata?.username||user?.email?.split('@')[0]||'Convidado';
 const key='jt-frame-'+(user?.id||'guest'),rim=load(key,'gold');
 showModal('Meu perfil','', '<section class="playerBanner"><button class="medal" id="bigFace" aria-label="Trocar avatar" data-rim="'+esc(rim)+'">'+portrait(myIcon())+'</button><div><small>'+(user?'CONTA JUNTAÊ':'JOGADOR LOCAL')+'</small><strong>'+esc(name)+'</strong><button id="chooseMe">Trocar avatar</button></div></section><div class="rimTitle">Moldura <span id="rimName">'+rims[rim]+'</span></div><div class="rimList">'+Object.entries(rims).map(([id,label])=>'<button data-choice="'+id+'" aria-pressed="'+(id===rim)+'"><span class="medal" data-rim="'+id+'">'+portrait(myIcon())+'</span>'+label+'</button>').join('')+'</div>'+controls(btn('loginMe',user?'Minha conta':'Entrar ou criar conta','secondary'),btn('doneMe','Pronto')));
 const choose=()=>pickIcon(myIcon(),i=>{save('jt-avatar-'+(user?.id||'guest'),i);renderAccount();profilePanel()});
 on('chooseMe',choose);on('bigFace',choose);
 $$('.rimList button').forEach(b=>b.onclick=()=>{
  const id=b.dataset.choice;save(key,id);
  $('#bigFace').dataset.rim=$('#topFace').dataset.rim=id;
  $('#rimName').textContent=rims[id];
  $$('.rimList button').forEach(x=>x.setAttribute('aria-pressed',x===b))
 });
 on('loginMe',()=>account());on('doneMe',closeModal)
}
function displayPrefs(){
 const root=document.documentElement;
 root.style.setProperty('--light',load('jt-light',100)/100);
 root.classList.toggle('calm',load('jt-reduce',false));
}
function preferences(){
 const slider=(key,label,min,def)=>'<label class="meter" for="set-'+key+'"><span>'+label+'<output id="out-'+key+'"></output></span><input type="range" id="set-'+key+'" min="'+min+'" max="100" step="5" value="'+Number(load('jt-'+key,def))+'"></label>';
 showModal('Configurações','', '<section class="devicePrefs"><div class="switches"><button id="audioSet"></button></div>'+slider('volume','Volume dos efeitos',0,80)+'<div class="sound24"><b>Estilo dos efeitos</b><div>'+soundStyles24.map((x,i)=>'<button data-play24="'+i+'" aria-pressed="'+(i===style24())+'">'+x+'</button>').join('')+'</div></div>'+slider('light','Brilho do jogo',40,100)+'<div class="switches"><button id="motionSet"></button></div><div class="jtMenu"><button id="jtTV"><i class="kit26 k8" aria-hidden="true"></i>Modo TV</button></div></section>'+controls(btn('restorePrefs','Restaurar','ghost'),btn('donePrefs','Pronto')));
 $('#modalIcon').innerHTML=gear;
 function refresh(){
  for(const [id,label,v] of [['audioSet','Som',soundOn],['motionSet','Animações',!load('jt-reduce',false)]]){
   const b=$('#'+id);b.setAttribute('aria-pressed',v);b.innerHTML='<i aria-hidden="true" class="prefIcon"></i>'+label+'<span>'+(id==='audioSet'?(v?'Ligado':'Desligado'):(v?'Ativadas':'Reduzidas'))+'</span>'
  }
  for(const key of ['volume','light']){
    const input=$('#set-'+key);
    $('#out-'+key).textContent=input.value+'%';
    input.style.setProperty('--pct',100*(input.value-input.min)/(100-input.min)+'%')
  }
  displayPrefs()
 }
 for(const key of ['volume','light']){
  const input=$('#set-'+key);
  input.oninput=()=>{save('jt-'+key,Number(input.value));syncAudio();refresh()};
  if(key==='volume')input.onchange=()=>{if(soundOn)playCue('tap')}
 }
 function audio(v){soundOn=v;syncAudio();localStorage.setItem('jt-sound',v?'on':'off');if(v)playCue('tap')}
 $$('[data-play24]').forEach((b,i)=>b.onclick=()=>{
   save('jt-style',i);$$('[data-play24]').forEach(x=>x.setAttribute('aria-pressed',x===b));
   if(soundOn)playCue('tap')
 });
 refresh();on('audioSet',()=>{audio(!soundOn);refresh()});on('jtTV',tvPair);
 on('motionSet',()=>{save('jt-reduce',!load('jt-reduce',false));refresh()});
 on('restorePrefs',()=>{save('jt-style',0);save('jt-volume',80);save('jt-light',100);save('jt-reduce',false);audio(true);preferences()});
 on('donePrefs',()=>{closeModal();toast('Configurações salvas!')})
}
displayPrefs();on('gear',preferences);on('accountBtn',profilePanel);on('mobileAccount',profilePanel);

