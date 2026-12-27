(()=>{
'use strict';
const $=id=>document.getElementById(id), g=window.game, map=$('map'), c=map.getContext('2d');
const terrain=document.createElement('canvas');
terrain.width=1000; terrain.height=600;
drawMap(terrain.getContext('2d'),g.path,g.pads);
const colors=['#ffdc64','#62eafa','#ff8550'], ink='#101c1c';
let selected=0, focus=-1, hover=-1, speed=1, modal='', message='', previous='';
const tower=i=>g.towers.find(t=>t.pad===i);
function gun(ctx,type,angle,level){
 const box=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
 const accent=colors[type];
 box(-28,-16,56,40,ink);box(-21,-23,42,52,ink);
 box(-24,-14,48,33,'#596661');box(-19,-19,38,39,'#a2afa1');
 box(-18,12,36,11,'#405159');box(-16,15,32,4,accent);
 ctx.save();ctx.translate(0,-5);ctx.rotate(angle);
 const w=[6,9,12][type];
 box(0,-w-3,36,2*w+6,ink);box(0,-w,33,2*w,'#667779');box(0,-w,33,4,'#becab9');
 box(24,-w-2,7,2*w+4,ink);box(25,-w,4,2*w,accent);
 if(!type)box(4,-1,30,3,ink);
 box(-19,-17,32,34,ink);box(-16,-14,26,28,['#817a46','#27758e','#ac5035'][type]);
 box(-15,-14,25,6,accent);box(-12,-6,17,14,ink);
 for(let j=0;j<=type;j++)box(-10+j*5,-3,3,7,accent);
 ctx.restore();
 for(let j=0;j<level;j++)box(-4*level+j*8,26,6,5,'#ebffaf');
}
function zombie(e){
 const {x,y,kind:k}=e, s=[1,.85,1.4][k], a=e.slow>0?'#8beaff':['#a7ce68','#efd381','#bf9ac2'][k];
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s);
 box(-15,10,32,8,'#121c1b88');
 const walk=Math.round(4*Math.sin(e.progress*.12));
 box(-10+walk,5,9,11,ink);box(2-walk,5,9,11,ink);
 c.translate(0,Math.abs(walk)*-.6);
 box(-12,-9,25,19,ink);box(-9,-6,19,13,['#697794','#ac4937','#7c465f'][k]);
 box(-6,-4,5,9,'#81372d');
 for(const dy of [-1,1]){
 c.save();c.rotate(e.angle);box(4,dy*9-4,17,9,ink);box(10,dy*9-2,10,5,a);c.restore();
 }
 box(-11,-21,23,21,ink);box(-8,-24,16,5,ink);
 box(-8,-20,18,16,a);box(-6,-22,12,4,a);box(-8,-8,14,5,'#557250');
 box(-5,-15,6,6,ink);box(5,-15,5,6,ink);box(-3,-14,3,3,'#ff5c40');box(6,-14,3,3,'#ff5c40');box(1,-6,6,3,ink);
 if(e.hp){box(-17,-34,34,6,ink);box(-16,-33,32*e.hp/e.maxHp,4,e.slow?'#64eeff':'#ff6454')}
 c.restore();
}
function paint(){
 c.drawImage(terrain,0,0);
 const i=hover>=0?hover:focus;
 if(i>=0){
  const [x,y]=g.pads[i],r=(tower(i)||g.types[selected]).range;
  c.beginPath();c.arc(x,y,r,0,7);c.fillStyle='#c7ff651a';c.fill();c.strokeStyle='#dcff92bc';c.lineWidth=2;c.stroke();
 }
 g.pads.forEach(([x,y],j)=>{
  const t=tower(j),hot=j===i;
  c.save();c.translate(x,y);
  if(t)gun(c,t.type,t.angle,t.level);
  else{
   c.beginPath();c.moveTo(-20,-27);for(const p of [[20,-27],[27,-20],[27,20],[20,27],[-20,27],[-27,20],[-27,-20]])c.lineTo(...p);
   c.closePath();c.fillStyle=hot?'#4c682f':'#1b2c27dc';c.fill();c.strokeStyle=hot?'#caff58':'#afbf9799';c.lineWidth=3;c.stroke();
   c.fillStyle=hot?'#e2ff9b':'#d3e1bc';c.fillRect(-12,-3,24,6);c.fillRect(-3,-12,6,24);
  } c.restore();
 });
 if(!g.wave)[[25,142],[45,181],[91,155]].forEach(([x,y])=>zombie({x,y,kind:0,angle:0,progress:x}));
 g.enemies.forEach(zombie);
 for(const shot of g.shots){
  const {x,y,tx,ty,type,life}=shot;c.save();c.globalAlpha=Math.min(1,life*10);
  c.strokeStyle=colors[type];c.lineWidth=type?4:2;c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke();
  c.beginPath();c.arc(tx,ty,4+[7,55,82][type]*(1-life/.15),0,7);c.stroke();c.restore();
 }
}
const cards=g.types.map((t,i)=>{
 const b=document.createElement('button');b.className='card';
 b.innerHTML='<canvas width="80" height="72"></canvas><span>'+t.name.toUpperCase()+'<i>'+['Tiro rápido','Desacelera em área','Dano em área'][i]+'</i></span><strong>'+t.cost+'</strong>';
 const ctx=b.firstChild.getContext('2d');ctx.translate(36,40);gun(ctx,i,-.55,0);
 b.onclick=()=>{selected=i;focus=-1;message='';update()};
 $('cards').append(b);return b;
});
function update(){
 const t=tower(focus), locked=!!modal;
 $('hp').textContent=g.hp+' / 10';$('cash').textContent=g.cash;
 $('wave').textContent=g.wave+' / 5';$('count').textContent=g.kills+' ABATES';
 $('start').disabled=locked||g.state!=='ready';
 $('start').textContent=g.state==='ready'?'▶  INICIAR ONDA '+(g.wave+1):g.state==='running'?'ONDA EM CURSO':'FIM DE PARTIDA';
 $('speed').textContent=speed+'×';$('pause').disabled=g.state!=='running'||modal==='restart';
 $('pause').textContent=modal==='pause'?'▶':'Ⅱ';
 cards.forEach((b,i)=>{b.classList.toggle('active',!t&&selected===i);b.disabled=locked;b.setAttribute('aria-pressed',!t&&selected===i)});
 $('hint').textContent=message||(t?t.name+' · Nível '+t.level+' · Dano '+t.damage+' · Alcance '+t.range:
 g.wave&&g.state==='ready'?'Onda vencida! +40 créditos. Prepare a próxima defesa.':
 g.towers.length?'Toque em uma torre para melhorar ou vender.':'Defenda a base por 5 ondas. Escolha uma torre e toque em um + no mapa.');
 $('actions').hidden=!t||locked;
 if(t){
 $('upgrade').disabled=!t.upgradeCost||g.cash<t.upgradeCost;
 $('upgrade').textContent=t.upgradeCost?'Melhorar '+t.upgradeCost:'Nível máx.';
 $('sell').textContent='Vender '+t.sellValue;
 }
 $('overlay').hidden=!locked;
 if(locked){
 $('title').textContent={pause:'PAUSA',restart:'REINICIAR?',won:'BASE PROTEGIDA',lost:'BASE INVADIDA'}[modal];
 $('summary').textContent=modal==='restart'?'A partida atual será perdida.':'Onda '+g.wave+' de 5 · '+g.kills+' abates';
 $('again').textContent=modal==='pause'?'CONTINUAR':'JOGAR DE NOVO';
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
 if(i===-1||tower(i))focus=focus===i?-1:i;
 else {focus=-1;if(!g.build(i,selected))message='Créditos insuficientes. Elimine zumbis para ganhar mais.'}
 update();
};
$('upgrade').onclick=()=>{g.upgrade(focus);update()};
$('sell').onclick=()=>{g.sell(focus);focus=-1;update()};
$('start').onclick=()=>{g.start();focus=-1;message='';update()};
$('pause').onclick=()=>{modal=modal==='pause'?'':'pause';update()};
$('speed').onclick=()=>{speed=3-speed;update()};
$('restart').onclick=()=>{if(!modal||modal==='pause'){previous=modal;modal='restart';update()}};
$('cancel').onclick=()=>{modal=previous;update()};
$('again').onclick=()=>{
 if(modal!=='pause'){g.reset();focus=hover=-1;selected=0;speed=1;message=''}
 modal='';update();
};
document.addEventListener('keydown',e=>{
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
 if(!modal&&g.state==='running'){
  const money=g.cash,hp=g.hp;
  g.step(Math.min(.1,(now-last)/1000)*speed);
  if(g.state==='lost'||g.state==='won')modal=g.state;
  if(g.state!=='running'||money!==g.cash||hp!==g.hp){message='';update()}else paint();
 }
 last=now;requestAnimationFrame(frame);
}
update(); requestAnimationFrame(frame);
})();
