(()=>{
'use strict';
const $=id=>document.getElementById(id), g=window.game, map=$('map'), c=map.getContext('2d');
const terrain=document.createElement('canvas');
terrain.width=1000; terrain.height=600;
drawMap(terrain.getContext('2d'),g.path,g.pads);
const colors=['#ffdc64','#62eafa','#ff8550'], ink='#101c1c';
let quick=false, selected=0, focus=-1, hover=-1, speed=1, modal='', message='', previous='';
let mode='', cleared=0, persistent=true;
try{
 const value=Number(localStorage.getItem('cercoZ.cleared'));
 if(Number.isInteger(value)&&value>=0&&value<=3)cleared=value;
}catch{persistent=false}
const heard=new WeakSet();
// Três batidas. Uma mensagem por onda, compartilhada entre preparação e combate.
const chapters=[
 {
  lines:[
   ['Lia','Faz 19 dias que os mortos tomaram a estrada. Hoje ouvi três batidas no rádio. É o código da minha irmã.'],
   ['Bento','A antena do abrigo ainda funciona. Segura o portão enquanto eu procuro o sinal.'],
   ['Nina','Lia? Somos 23 aqui na estação da serra. O túnel desabou.'],
   ['Lia','Nina, fica na escuta. Ainda tem um trem de carga no Vale da Ferrugem.'],
   ['Bento','O Carniceiro ouviu o gerador. Se ele derrubar a antena, perdemos a Nina.']
  ],
  win:'A antena resistiu. Bento achou a chave da locomotiva no bolso do velho uniforme. Fazia anos que ele não conduzia um trem.',
  loss:'A antena caiu. No meio do chiado, Lia ainda consegue distinguir três batidas.'
 },
 {
  lines:[
   ['Bento','Última vez que passei aqui, trouxe minério. Hoje vamos buscar gente. Defendam a oficina.'],
   ['Lia','Encontrei o diário do maquinista. A última viagem foi na noite do surto.'],
   ['Bento','Esse diário é meu. Recebi ordem de partir sem esperar o pessoal da serra.'],
   ['Nina','Eu vi as luzes daquele trem sumirem na curva. Dessa vez vou deixar uma lanterna na plataforma.'],
   ['Lia','O Blindado vem pelo pátio. Bento, põe esse motor pra funcionar.']
  ],
  win:'A locomotiva pega na segunda tentativa. Bento dá três toques no apito. Lá no alto, uma luz pisca três vezes.',
  loss:'A oficina foi tomada. Bento guarda a chave. Ainda há uma locomotiva no pátio.'
 },
 {
  lines:[
   ['Nina','Estou vendo o trem! Mantenham a estação de pé até todo mundo embarcar.'],
   ['Bento','Freios travados. Desta vez, só saio quando a plataforma estiver vazia.'],
   ['Lia','Nina, lembra das três batidas na parede quando a gente era pequena?'],
   ['Nina','Era o nosso jeito de dizer “tô aqui” sem acordar a mãe. Hoje a estação inteira aprendeu.'],
   ['Bento','O Arauto está chamando a horda. Falta passar a última maca pela porta.']
  ],
  win:'Os 23 embarcaram. Lia encosta a mão na divisória do vagão e bate três vezes. Do outro lado, 23 pessoas respondem.',
  loss:'O Arauto alcançou a plataforma. No rádio, Nina pede mais uma chance para embarcar os feridos.'
 }
];
const practice=$('training');
for(let n=1;n<=5;n++)practice.add(new Option('Treinar onda '+n,n));
practice.onchange=()=>{g.training=Number(practice.value);update()};
function radio(){
 if(g.mode!=='campaign'){
  $('dispatch').hidden=true;
  $('channel').textContent=g.mode==='sandbox'?'Sandbox · Treino livre':'Sobrevivente · Nível '+(g.wave+(g.state==='ready'?1:0));
  $('transmission').textContent=g.mode==='sandbox'?'Créditos infinitos. Escolha a onda de treino e teste suas defesas sem perder a base.':'Cada nível aumenta a dificuldade. Um chefe chega a cada cinco níveis.';
  return;
 }
 const chapter=chapters[g.stage];
 const index=g.state==='ready'?g.wave:g.wave-1;
 const [who,line]=chapter.lines[index];
 const end=g.state==='won'||g.state==='lost';
 const text=end?(g.state==='won'?chapter.win:chapter.loss):line;
 if($('transmission').textContent!==text){
  $('channel').textContent='Três batidas · '+(end?'Registro':who);
  $('transmission').textContent=text;
 }
 $('dispatch').hidden=!end;
 if(end)$('dispatch').textContent=text;
}
const sound=name=>window.fx?.play(name);
$('sound').onclick=()=>{
 const enabled=window.fx?.toggle();
 $('sound').textContent=enabled?'SOM':'MUDO';
 sound('build');
};
const routes=stages.map((stage,index)=>{
 const b=document.createElement('button');
 b.innerHTML='<canvas width="1000" height="600"></canvas><span>0'+(index+1)+' · '+stage.name+'</span><small></small>';
 $('routes').append(b);
 b.onclick=()=>{
  if(g.mode==='campaign'&&index>cleared)return;
  $('world').close();
  if(index===g.stage&&!['won','lost'].includes(g.state)){update();return}
  if((g.wave||g.towers.length||g.hero||g.blocks.length)&&['ready','running'].includes(g.state)){
   if(!confirm('Trocar de região encerra a defesa atual. Continuar?'))return;
  }
  begin(index);
 };
 return b;
});
$('campaign').onclick=()=>{
 routes.forEach((b,i)=>{
  const s=stages[i];
  if(!b.dataset.drawn){drawMap(b.firstChild.getContext('2d'),s.path,s.pads,i);b.dataset.drawn='yes'}
  b.disabled=g.mode==='campaign'&&i>cleared;
  b.lastChild.textContent=g.mode!=='campaign'?(i===g.stage?'Atual':'Disponível'):i>cleared?'Bloqueada':i<cleared?'✓ Conquistada':i===g.stage?'Em defesa':'Disponível';
 });
 $('saveInfo').textContent='Vença cinco ondas por região. '+(persistent?'As regiões conquistadas ficam salvas neste navegador.':'Progresso disponível apenas nesta sessão.');
 $('saveInfo').hidden=g.mode!=='campaign';
 $('world').querySelector('h2').textContent=g.mode==='campaign'?'CAMPANHA':'SELECIONAR REGIÃO';
 $('world').showModal();
};
$('close').onclick=()=>$('world').close();
function begin(stage,kind=g.mode){
 g.reset(stage,kind);
 refresh();
}
window.sessionUI={begin,get speed(){return speed},restore(data,savedSpeed){
 if(!g.restore(data))return false;
 Object.assign(stages[g.stage],{path:g.path,pads:g.pads});
 delete routes[g.stage].dataset.drawn;
 refresh(savedSpeed);
 return true;
}};
function refresh(savedSpeed){
 window.fx?.stop();
 quick=false;focus=hover=-1;selected=0;speed=[1,2].includes(savedSpeed)?savedSpeed:window.home?.speed||1;message=mode=modal='';
 drawMap(terrain.getContext('2d'),g.path,g.pads,g.stage);
 update();
}
$('shuffle').onclick=()=>{
 if(g.wave||g.hero||g.towers.length||g.blocks.length||modal)return;
 if(shuffleRoute(g.stage)){
  delete routes[g.stage].dataset.drawn;
  begin(g.stage);
 }else{message='Não foi possível sortear. Tente novamente.';update()}
};
const heroes=['lia','bento'];
for(const [id,key] of heroes.entries()){
 const ctx=$(key).firstChild.getContext('2d');
 drawHero(ctx,{icon:true,x:34,y:41,angle:-.3,cd:0,id});
 $(key).onclick=()=>{
  quick=false;focus=hover=-1;
  mode=mode===key?'':key;
  message=mode?'Toque no mapa para '+(g.hero?'reposicionar o herói.':(id?'usar Bento nesta fase. Granada contra grupos.':'usar Lia nesta fase. Precisão mira o mais resistente.')):'';
  update();
 };
}
drawBlock($('block').firstChild.getContext('2d'),{icon:true,x:45,y:48,hp:1,maxHp:1,angle:0});
$('block').onclick=()=>{
 quick=false;focus=hover=-1;mode=mode==='block'?'':'block';
 message=mode?'Toque na estrada para posicionar soldados e bloquear a passagem.':'';
 update();
};
$('special').onclick=()=>{
 if(g.special()){sound('special');message='Habilidade ativada!'}
 else message='Aguarde um alvo entrar no mapa.';
 update();
};
function status(){
 const cd=Math.ceil(g.hero?.cd||0);
 const label=!g.hero?'Escolha herói':cd?cd+' s':g.hero.id?'Granada':'Precisão';
 if($('cool').textContent!==label)$('cool').textContent=label;
 $('special').style.setProperty('--charge',g.hero?(100-100*cd/16)+'%':'0%');
 $('special').disabled=!!modal||g.state!=='running'||!g.hero||cd>0;
 const boss=g.enemies.find(e=>e.boss);
 $('boss').hidden=!boss||!!modal;
 if(boss)$('boss').textContent=g.bossName+' · '+Math.ceil(boss.hp/boss.maxHp*100)+'%'+(boss.power>0?' · '+['Corrida','Armadura','Frenesi'][g.stage]:'');
}
const tower=i=>g.towers.find(t=>t.pad===i);
const gun=window.drawGun;
function zombie(e){window.drawZombie(c,e,g.stage)}
function plot(hot){
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 for(const [y,w] of [[3,11],[5,15],[8,16],[11,13],[13,9]]){
  box(-w,y,w*2,3,'#51341e');box(1-w,y,w*2-2,2,'#d39a5b');
 }
 for(const x of [-13,9]){box(x,6,5,4,'#564131');box(x+1,6,3,2,'#efd797')}
 box(-3,-5,6,18,'#35241e');box(-1,-3,2,14,'#94572b');
 box(-12,-16,24,20,'#35241e');
 for(let y=-14;y<2;y+=6){
  box(-10,y,20,5,hot?'#f69232':'#a7592c');box(-10,y,20,1,'#efaa58');
 }
 for(const [d,col] of [[1,'#60351b'],[0,hot?'white':'#fff7be']]){
  box(-6,-8+d,12,4,col);box(-2,-12+d,4,12,col);
 }
}
function paint(){
 c.drawImage(terrain,0,0);
 const i=mode?-1:focus>=0?focus:hover;
 if(i>=0){
  const [x,y]=g.pads[i],r=(tower(i)||g.types[selected]).range;
  c.beginPath();c.arc(x,y,r,0,7);c.fillStyle='#c7ff651a';c.fill();c.strokeStyle='#dcff92bc';c.lineWidth=2;c.stroke();
 }
 g.pads.forEach(([x,y],j)=>{
  const t=tower(j),hot=j===i;
  c.save();c.translate(x,y);
  if(t)gun(c,t.type,t.angle,t.level);
  else plot(hot);
  c.restore();
 });
 g.blocks.forEach(b=>drawBlock(c,b));
 if(g.hero){
  if(mode===heroes[g.hero.id]){
   c.strokeStyle='#ffe298';c.lineWidth=2;c.beginPath();c.arc(g.hero.x,g.hero.y,g.hero.range,0,7);c.stroke();
  }
  drawHero(c,g.hero);
 }
 const y0=g.path[0][1];
 if(!g.wave)[[25,y0-4],[50,y0+7],[83,y0]].forEach(([x,y])=>zombie({x,y,kind:0,angle:0,progress:x}));
 g.enemies.filter(e=>!e.boss).forEach(zombie);
 g.enemies.filter(e=>e.boss).forEach(zombie);
 for(const shot of g.shots){
  const {x,y,tx,ty,type,life}=shot;c.save();c.globalAlpha=Math.min(1,life*10);
  const p=1-life/.15;
  c.strokeStyle=colors[type];
  if(type===2){
   const flight=Math.min(1,p*2.4);
   const px=x+(tx-x)*flight,py=y+(ty-y)*flight-65*4*flight*(1-flight);
   c.fillStyle='#351e1c';c.fillRect(px-6,py-6,12,12);
   c.fillStyle='#ffb54e';c.fillRect(px-4,py-5,7,6);
   if(flight<1){c.restore();continue}
  }else{
   c.lineWidth=type?5:3;c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke();
  }
  for(let j=0;j<7;j++){
   const a=j*Math.PI*2/7,d=7+p*(type?40:18);
   c.fillStyle=j%2?colors[type]:'#fffec2';
   c.fillRect(Math.round(tx+Math.sin(a)*d),Math.round(ty+Math.cos(a)*d),5,4);
  }
  c.beginPath();c.arc(tx,ty,4+(shot.radius||7)*p,0,7);c.stroke();c.restore();
 }
}
const cards=g.types.map((t,i)=>{
 const b=document.createElement('button');b.className='card';
 b.innerHTML='<canvas width="84" height="84"></canvas><span>'+t.name.toUpperCase()+'<i>'+['Tiro rápido','Desacelera em área','Dano em área'][i]+'</i></span><strong>'+t.cost+'</strong>';
 const ctx=b.firstChild.getContext('2d');ctx.translate(42,44);gun(ctx,i,-.55,0);
 b.onclick=()=>{
  if(focus>=0&&!tower(focus))return buildAt(focus,i);
  quick=!quick||selected!==i;mode='';selected=i;focus=-1;
  message=quick?'Toque em uma placa + para construir '+t.name+'.':'';
  update();
 };
 $('cards').append(b);return b;
});
// Seleção direta no arsenal ou construção pelo menu da plataforma.
const options=g.types.map((t,i)=>{
 const btn=document.createElement('button');
 btn.innerHTML='<canvas width="84" height="84"></canvas>'+t.name+'<strong>● '+t.cost+'</strong>';
 btn.firstChild.getContext('2d').drawImage(cards[i].firstChild,0,0);
 btn.onpointerenter=btn.onfocus=()=>{
  selected=i;
  readout(t);
  paint();
 };
 btn.onclick=()=>buildAt(focus,i);
 $('options').append(btn);
 return btn;
});
function buildAt(pad,type){
 if(g.build(pad,type)){
  sound('build');focus=hover=-1;selected=type;message='';
 }else message='Créditos insuficientes. Elimine zumbis para ganhar mais.';
 update();
}
function readout(t){
 $('readout').textContent='Dano '+t.damage+' · Alcance '+t.range+' · '+Number(t.rate.toFixed(2)).toLocaleString('pt-BR')+'/s';
}
function positionMenu(){
 const a=$('actions');
 if(a.hidden||focus<0)return;
 const [px,py]=g.pads[focus],w=map.clientWidth,h=map.clientHeight;
 const x=px*w/1000,y=py*h/600,m=a.offsetWidth,n=a.offsetHeight;
 const gap=Math.max(13,w*.026);
 let left=x-m/2,top=y+gap;
 if(top+n>h-5){
  if(y-gap-n>5)top=y-gap-n;
  else{left=x<w/2?x+gap:x-gap-m;top=y-n/2}
 }
 a.style.left=Math.round(Math.max(5,Math.min(w-m-5,left)))+'px';
 a.style.top=Math.round(Math.max(5,Math.min(h-n-5,top)))+'px';
}
new ResizeObserver(positionMenu).observe(map);
function contextMenu(t,locked){
 $('actions').hidden=locked||focus<0;
 if($('actions').hidden)return;
 $('options').hidden=!!t;
 $('manage').hidden=!t;
 $('actionTitle').textContent=t?t.name+' · Nível '+t.level:'Construir defesa';
 if(!t){
  options.forEach((b,i)=>{b.disabled=g.cash<g.types[i].cost});
 }else{
  $('upgrade').hidden=!t.upgradeCost;
  $('upgrade').disabled=g.cash<t.upgradeCost;
  $('rapid').hidden=t.level!==2;
  $('rapid').disabled=$('upgrade').disabled;
  $('rapid').textContent='Rajada '+t.upgradeCost;
  $('upgrade').textContent=(t.level===2?'Força ':'Melhorar ')+t.upgradeCost;
  $('sell').textContent='Vender +'+t.sellValue;
 }
 readout(t||g.types[selected]);
 positionMenu();
}
$('dismiss').onclick=()=>{focus=hover=-1;message='';update()};
$('menu').addEventListener('click',()=>{quick=false;focus=hover=-1;mode=message='';update()});
function update(){
 radio();
 const t=tower(focus), locked=!!modal;
 status();
 $('shuffle').disabled=locked||!!(g.wave||g.hero||g.blocks.length||g.towers.length);
 const training=g.mode==='sandbox',endless=g.mode==='survival';
 const next=training?g.training:g.wave+Number(g.state==='ready');
 practice.hidden=!training;practice.disabled=locked||g.state!=='ready';
 practice.value=g.training||1;
 $('campaign').textContent='⚑  '+(training?'SANDBOX':endless?'SOBREVIVENTE':'CAMPANHA')+'  /  0'+(g.stage+1)+' · '+stages[g.stage].name.toUpperCase();
 heroes.forEach((key,id)=>{
  $(key).disabled=locked||!!g.hero&&g.hero.id!==id;
  $(key).classList.toggle('chosen',g.hero?.id===id);
  $(key).classList.toggle('aim',mode===key);
  $(key).querySelector('small').textContent=g.hero?.id===id?'Mover':id?'Granada':'Precisão';
 });
 $('block').classList.toggle('aim',mode==='block');
 $('block').disabled=locked;
 $('intel').textContent=next>5&&next%5?'Horda mista':['Caminhantes','Corredores','Brutos','Horda mista',g.bossName][(next-1)%5];
 $('hp').textContent=g.hp+' / 10';$('cash').textContent=training?'∞':g.cash;
 $('wave').previousElementSibling.textContent=endless?'Nível':'Onda';
 $('wave').textContent=endless?next:training?next:g.wave+' / 5';$('count').textContent=g.kills+' ABATES';
 $('start').disabled=locked||g.state!=='ready';
 $('start').textContent=g.state==='ready'?'▶  INICIAR '+(endless?'NÍVEL ':'ONDA ')+next:g.state==='running'?'ONDA EM CURSO':'FIM DE PARTIDA';
 $('speed').textContent=speed+'×';$('pause').disabled=g.state!=='running'||modal==='restart';
 if(modal==='pause')window.fx?.stop();
 $('pause').textContent=modal==='pause'?'▶':'Ⅱ';
 cards.forEach((b,i)=>{b.classList.toggle('active',quick&&!mode&&focus<0&&selected===i);b.disabled=locked;b.setAttribute('aria-pressed',quick&&!mode&&focus<0&&selected===i)});
 $('hint').textContent=message||(t?.level===2?'Nível 3 · Força aumenta o dano em 85%. Rajada aumenta a cadência em 75%.':t?t.name+(t.level===3?(t.branch?' veloz':' potente'):'')+' · Nível '+t.level+' · Dano '+t.damage+' · Alcance '+t.range:
 training?'Escolha uma onda ou ajuste suas defesas.':
 endless?'Defenda a base pelo maior número de níveis possível.':
 g.wave===4&&g.state==='ready'?g.bossName+[' corre até a base.',' ativa uma armadura.',' acelera a horda.'][g.stage]+' Se passar, você perde.':
 g.wave&&g.state==='ready'?'Onda vencida! +40 créditos. Prepare a próxima defesa.':
 g.towers.length?'Toque em uma torre para melhorar ou vender.':'Toque em uma placa + para escolher uma torre.');
 contextMenu(t,locked);
 $('overlay').hidden=!locked;
 if(locked){
 $('title').textContent={pause:'PAUSA',restart:'REINICIAR?',won:g.stage===2?'CAMPANHA VENCIDA':'BASE PROTEGIDA',lost:'BASE INVADIDA'}[modal];
 $('summary').textContent=modal==='restart'?'A partida atual será perdida.':(endless?'Nível ':'Onda ')+g.wave+(endless?' · ':' de 5 · ')+g.kills+' abates';
 $('again').textContent=modal==='pause'?'CONTINUAR':modal==='won'&&g.stage<2?'PRÓXIMA REGIÃO':'JOGAR DE NOVO';
 $('cancel').hidden=modal!=='restart';
 }
 paint();
}
function pad(e){
 const b=map.getBoundingClientRect();
 return g.pads.findIndex(([x,y])=>Math.hypot(x-(e.clientX-b.left)*1000/b.width,y-(e.clientY-b.top)*600/b.height)<44);
}
map.onpointermove=e=>{const j=pad(e);if(hover!==j){hover=j;paint()}};
map.onpointerleave=()=>{hover=-1;paint()};
map.onclick=e=>{
 if(modal)return;
 const i=pad(e);message='';
 if(mode){
  const b=map.getBoundingClientRect(),x=(e.clientX-b.left)*1000/b.width,y=(e.clientY-b.top)*600/b.height;
  const ok=mode==='block'?g.block(x,y):g.deploy(heroes.indexOf(mode),x,y);
  if(ok){sound('build');mode='';message=''}
  else message=mode==='block'?(g.cash<60?'Faltam créditos.':'Escolha outro ponto da estrada.'):'Escolha um local livre no mapa.';
 }else if(i>=0&&!tower(i)&&quick)return buildAt(i,selected);
 else {quick=false;focus=focus===i?-1:i}
 update();
};
['upgrade','rapid'].forEach((key,i)=>$(key).onclick=()=>{if(g.upgrade(focus,i))sound('build');update()});
$('sell').onclick=()=>{g.sell(focus);focus=-1;update()};
$('start').onclick=()=>{g.start();sound('wave');mode='';focus=-1;message='';update()};
$('pause').onclick=()=>{modal=modal==='pause'?'':'pause';update()};
$('speed').onclick=()=>{speed=3-speed;update()};
$('restart').onclick=()=>{if(!modal||modal==='pause'){previous=modal;modal='restart';update()}};
$('cancel').onclick=()=>{modal=previous;update()};
$('again').onclick=()=>{
 if(modal!=='pause')return begin(modal==='won'&&g.stage<2?g.stage+1:g.stage);
 modal='';update();
};
document.addEventListener('keydown',e=>{
 if($('lobby')?.open||$('world').open||$('command')?.open)return;
 if(e.key.toLowerCase()==='m'&&!e.repeat&&!e.ctrlKey&&!e.altKey){$('menu').click();return}
 if(e.key==='Escape'&&!modal){quick=false;mode=message='';focus=-1;update()}
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.code==='Space'){e.preventDefault();$('pause').click()}
 if(e.key==='Escape'&&modal==='restart')$('cancel').click();
 if(modal)return;
 if(e.key.toLowerCase()==='f')$('speed').click();
 if(['1','2','3'].includes(e.key))cards[+e.key-1].click();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!modal&&g.state==='running')$('pause').click()});
let last=performance.now();
function frame(now){
 if(!modal&&!$('lobby')?.open&&!$('command')?.open&&!$('world').open&&g.state==='running'){
  const money=g.cash,hp=g.hp;
  g.step(Math.min(.1,(now-last)/1000)*speed);
  for(const shot of g.shots)if(!heard.has(shot)){heard.add(shot);sound('shot')}
  if(g.hp<hp)sound('hurt');
  if(g.state==='lost'||g.state==='won'){
   modal=g.state;sound(g.state);
   if(modal==='won'&&g.mode==='campaign'){
    cleared=Math.max(cleared,g.stage+1);
    try{localStorage.setItem('cercoZ.cleared',String(cleared))}catch{persistent=false}
   }
  }
  status();
  if(g.state!=='running'||money!==g.cash||hp!==g.hp){if(!mode)message='';update()}else paint();
 }
 last=now;requestAnimationFrame(frame);
}
update(); requestAnimationFrame(frame);
})();
