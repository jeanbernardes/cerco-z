(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const panel=document.createElement('dialog');
 panel.id='command';
 panel.setAttribute('aria-labelledby','cmdTitle');
 panel.innerHTML=`
  <div class="cmd-scene">
   <canvas width="1000" height="330" aria-hidden="true"></canvas>
   <h2 id="cmdTitle">CERCO <b>Z</b></h2>
   <button data-cmd="close" aria-label="Fechar menu">×</button>
   <div id="cmdRegion"></div>
  </div>
  <div class="cmd-content">
   <div class="cmd-stats">
    <div><small>Base</small><b id="cmdBase"></b></div>
    <div><small>Créditos</small><b id="cmdCash"></b></div>
    <div><small>Onda</small><b id="cmdWave"></b></div>
   </div>
   <button data-cmd="play" autofocus></button>
   <button data-cmd="campaign">⚑ CAMPANHA</button>
   <button data-cmd="sound"></button>
   <button data-cmd="shuffle">⤨ NOVA ROTA</button>
   <button data-cmd="restart">↻ REINICIAR</button>
   <button data-cmd="home" style="grid-column:1/-1">MENU PRINCIPAL</button>
   <p id="cmdInfo"></p>
  </div>`;
 document.body.append(panel);
 const action=name=>panel.querySelector('[data-cmd="'+name+'"]');
 const g=window.game;
 function syncAudio(){
  const enabled=$('sound').textContent.trim()==='SOM';
  action('sound').textContent=enabled?'SOM LIGADO':'SOM DESLIGADO';
  action('sound').setAttribute('aria-pressed',enabled);
  action('sound').disabled=$('sound').disabled;
 }
 function open(){
  if(panel.open||$('world').open)return;
  const paused=!$('overlay').hidden;
  const preview=panel.querySelector('canvas').getContext('2d');
  preview.drawImage($('map'),0,135,1000,330,0,0,1000,330);
  $('cmdRegion').textContent='0'+(g.stage+1)+'  /  '+window.stages[g.stage].name;
  $('cmdBase').textContent=g.hp+' / 10';
  $('cmdCash').textContent=$('cash').textContent;
  action('campaign').textContent=g.mode==='campaign'?'⚑ CAMPANHA':'⚑ REGIÕES';
  $('cmdWave').textContent=$('wave').textContent;
  action('play').textContent=paused?'VOLTAR À TELA':g.state==='running'?'▶ CONTINUAR':'▶ VOLTAR À DEFESA';
  action('campaign').disabled=$('campaign').disabled;
  action('shuffle').disabled=$('shuffle').disabled;
  action('restart').disabled=$('restart').disabled||paused;
  syncAudio();
  $('cmdInfo').textContent=g.kills+' abates · '+g.towers.length+' de '+g.pads.length+' posições ocupadas';
  panel.showModal();
 }
 function close(){if(panel.open)panel.close()}
 panel.addEventListener('click',event=>{
  const key=event.target.closest('button')?.dataset.cmd;
  if(!key)return;
  if(key==='sound'){
   $('sound').click();
   syncAudio();
   return;
  }
  close();
  if(key==='home')return window.home.open();
  if(key!=='close'&&key!=='play')$(key).click();
 });
 panel.addEventListener('keydown',event=>{
  event.stopPropagation();
  if(event.key.toLowerCase()==='m'&&!event.repeat&&!event.ctrlKey&&!event.altKey&&!event.metaKey)close();
 });
 $('menu').setAttribute('aria-haspopup','dialog');
 $('menu').setAttribute('aria-controls','command');
 $('menu').onclick=open;
 window.command={open,close};
})();
