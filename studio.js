'use strict';
const gear='<svg aria-hidden="true" viewBox="0 0 32 32" width="28" height="28"><g fill="#fff" stroke="#102657" stroke-linejoin="round" stroke-width="1.6"><path d="M13 1h6l1 4 3 1 4-1 3 5-3 3v5l3 3-3 6-4-2-3 2-1 4h-6l-1-4-3-2-4 2-3-6 3-3v-5l-3-3 3-5 4 1 3-1Z"/><circle cx="16" cy="16" r="5.5" fill="#2672dc"/></g></svg>';
$('#gear').innerHTML=gear;
const localOptions={
 truth:['level','Nível',[['leve','Leve'],['medio','Médio'],['intenso','Intenso']],'leve'],
 who:['duration','Tempo por rodada',[30,60,90],60],
 mime:['duration','Tempo por rodada',[30,60,90],60],
 draw:['duration','Tempo para desenhar',[45,60,90,120],90],
 emoji:['duration','Tempo para adivinhar',[15,30,45,60],45],
 stop:['duration','Tempo da rodada',[60,90,120],90],
 bomb:['duration','Duração máxima secreta',[20,40,60],40],
 lightning:['duration','Tempo por jogador',[5,8,12],8],
 blind:['target','Tempo-alvo',[5,10,15],10],
 cards:['deckSize','Tamanho do baralho',deckSizes,32]
};
function profilePanel(){
 const name=user?.user_metadata?.username||user?.email?.split('@')[0]||'Convidado';
 showModal('Meu perfil','', '<div class="meCard">'+portrait(myIcon())+'<strong>'+esc(name)+'</strong><span>'+esc(portraits[myIcon()])+'</span></div>'+controls(btn('chooseMe','Escolher avatar'),btn('loginMe',user?'Minha conta':'Entrar ou criar conta','secondary'),btn('prefMe','Configurações','ghost')));
 on('chooseMe',()=>pickIcon(myIcon(),i=>{save('jt-avatar-'+(user?.id||'guest'),i);renderAccount();profilePanel()}));
 on('loginMe',()=>account());on('prefMe',preferences)
}
function preferences(){
 const prefs=load('jt-prefs',{}),games=D.games.filter(g=>localOptions[g.id]);
 showModal('Configurações','', '<div class="switches"><button id="audioSet"></button><button id="motionSet"></button></div><div class="prefTitle">Partidas em um celular</div><p>Escolha um jogo para ajustar as próximas partidas neste aparelho.</p>'+select('prefGame','Jogo',games.map(g=>[g.id,g.name]),'draw')+'<div id="prefValue"></div>'+controls(btn('donePrefs','Concluir')));
 $('#modalIcon').innerHTML=gear;
 function refresh(){
  for(const [id,label,v] of [['audioSet','Sons',soundOn],['motionSet','Animações',!load('jt-reduce',false)]]){
   const b=$('#'+id);b.setAttribute('aria-pressed',v);b.innerHTML=label+'<span>'+(v?'Ligado':'Desligado')+'</span>'
  }
 }
 refresh();on('audioSet',()=>{$('#jtSound').click();refresh()});
 on('motionSet',()=>{save('jt-reduce',!load('jt-reduce',false));motionPref();refresh()});
 function field(){
  const key=val('prefGame'),[,label,values,fallback]=localOptions[key];
  const options=values.map(v=>Array.isArray(v)?v:[v,v+(key==='cards'?' cartas':' segundos')]);
  if(key==='cards')options.unshift(['auto','Automático']);
  $('#prefValue').innerHTML=select('prefChoice',label,options,prefs[key]??(key==='cards'?'auto':fallback));
  $('#prefChoice').onchange=()=>{prefs[key]=val('prefChoice');save('jt-prefs',prefs)}
 }
 $('#prefGame').onchange=field;field();on('donePrefs',()=>{closeModal();toast('Configurações salvas!')})
}
function motionPref(){document.documentElement.classList.toggle('calm',load('jt-reduce',false))}
motionPref();on('gear',preferences);on('accountBtn',profilePanel);on('mobileAccount',profilePanel);
