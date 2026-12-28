(()=>{
'use strict';
const $=id=>document.getElementById(id), lobby=$('lobby'), root=$('screen'), g=window.game;
const names={campaign:'Campanha',sandbox:'Sandbox',survival:'Sobrevivente'};
let active=false,timer,back,settings={intro:true,speed:1,sound:true};
try{Object.assign(settings,JSON.parse(localStorage.getItem('cercoZ.options')))}catch{}
drawVista($('vista'));
function el(tag,text,parent=root,cls=''){
 const n=document.createElement(tag);n.className=cls;n.textContent=text;parent.append(n);return n;
}
function page(title,prev=main){
 clearTimeout(timer);back=prev;root.replaceChildren();lobby.scrollTop=0;
 el('small','PANZER STUDIOS');
 if(title)el('h3',title);
}
function button(id,label,fn,icon='',primary=false,parent=root){
 const b=el('button',label,parent,primary?'primary':'');b.id='nav-'+id;b.onclick=fn;
 if(icon){const i=document.createElement('i');i.textContent=icon;i.setAttribute('aria-hidden','true');b.prepend(i)}
 return b;
}
function goBack(){button('back','VOLTAR',back,'←')}
function close(){active=true;lobby.close();window.scrollTo(0,0)}
function main(){
 page('',active?close:null);
 el('h2','CERCO ').appendChild(Object.assign(document.createElement('b'),{textContent:'Z'}));
 el('small','TRÊS BATIDAS',root,'sub');
 if(active)button('resume','CONTINUAR',close,'▶',true);
 button('new','NOVO JOGO',modes,'✚',!active);
 button('files','CARREGAR/SALVAR',()=>files(),'▤');
 button('settings','CONFIGURAÇÕES',options,'⚙');
 button('info','INFO',info,'ⓘ');
 button('exit','SAIR',exit,'↪');
}
function confirmAction(text,fn,prev){
 page('CONFIRMAR',prev);el('p',text);button('accept','CONFIRMAR',fn,'✓',true);goBack();
}
function replacing(fn,prev){
 if(active&&['ready','running'].includes(g.state)&&(g.wave||g.towers.length||g.hero||g.blocks.length))
  confirmAction('Substituir a partida atual? O que não foi salvo será perdido.',fn,prev);
 else fn();
}
function modes(){
 page('NOVO JOGO');
 button('campaign','CAMPANHA',()=>launch('campaign',0,modes),'⚑',true);
 button('sandbox','SANDBOX',()=>region('sandbox'),'✚');
 button('survival','SOBREVIVENTE',()=>region('survival'),'☠');
 el('p','Campanha começa na Floresta Norte. Sandbox libera créditos infinitos. No Sobrevivente, cada nível fica mais difícil e há um chefe a cada cinco níveis.');
 goBack();
}
function region(kind){
 page(names[kind].toUpperCase(),modes);el('small','ESCOLHA A REGIÃO');
 stages.forEach((s,i)=>button('region'+i,s.name.toUpperCase(),()=>launch(kind,i,()=>region(kind)),'0'+(i+1),i===0));
 goBack();
}
function launch(kind,i,prev){
 replacing(()=>{window.sessionUI.begin(i,kind);close()},prev);
}
function files(note=''){
 page('CARREGAR/SALVAR');
 el('small','Neste navegador');
 for(let i=1;i<=3;i++){
  const key='cercoZ.slot.'+i,box=el('article','');
  let saved=null,bad=false;
  try{const raw=localStorage.getItem(key);if(raw){saved=JSON.parse(raw);bad=!saved?.data||!names[saved.data.mode]||!stages[saved.data.stage]}}catch{bad=true}
  const d=saved?.data;
  el('div',i+' · '+(bad?'Dados indisponíveis':!d?'Espaço vazio':names[d.mode]+' · '+stages[d.stage].name+' · '+(d.mode==='survival'?'Nível ':'Onda ')+d.wave+' — '+new Date(saved.time).toLocaleString('pt-BR')),box);
  function save(){
   try{localStorage.setItem(key,JSON.stringify({time:Date.now(),speed:window.sessionUI.speed,data:g.snapshot()}));files('Partida salva no espaço '+i+'.')}
   catch{files('Não foi possível salvar. Verifique o armazenamento do navegador.')}
  }
  button('load'+i,'CARREGAR',()=>replacing(()=>{
   if(!window.sessionUI.restore(d,saved.speed))return files('Este salvamento é incompatível.');
   close();
  },()=>files()),'',false,box).disabled=bad||!d;
  button('save'+i,'SALVAR',()=>saved||bad?confirmAction('Sobrescrever o espaço '+i+'?',save,()=>files()):save(),'',false,box).disabled=!active||!['ready','running'].includes(g.state);
 }
 if(note||!active)el('p',note||'Para salvar, abra o menu durante uma partida.');
 goBack();
}
function persist(){
 try{localStorage.setItem('cercoZ.options',JSON.stringify(settings))}catch{}
}
function options(){
 page('CONFIGURAÇÕES');
 const option=(key,name,value,fn)=>{
  const b=button(key,name,()=>{fn();persist();options();$(b.id).focus()});el('span',value,b);
 };
 option('audio','EFEITOS SONOROS',settings.sound?'SIM':'NÃO',()=>$('sound').click());
 option('speed','VELOCIDADE INICIAL',settings.speed+'×',()=>settings.speed=settings.speed===1?2:1);
 option('intro','INTRODUÇÃO AO ABRIR',settings.intro?'SIM':'NÃO',()=>settings.intro=!settings.intro);
 goBack();
}
function info(){
 page('CERCO Z · TRÊS BATIDAS');
 el('p','Ajude Lia e Bento a resgatar 23 sobreviventes. Construa nas placas +, escolha um herói e segure os mortos com barricadas. Um chefe que alcançar a base encerra a defesa.');
 el('p','1–3 · Torres  /  Espaço · Pausa  /  F · Velocidade  /  M · Menu da partida. Acesse Menu principal para salvar ou trocar de modo.');
 el('small','Panzer Studios · Direção criativa de Jean');
 button('replay','REVER INTRODUÇÃO',()=>intro(0),'▶');goBack();
}
function exit(){
 confirmAction('Encerrar o jogo? Salve antes de sair para não perder o progresso da partida.',()=>{
  window.fx?.stop();active=false;page('ATÉ A PRÓXIMA',null);
  el('p','Sessão encerrada. Você pode fechar esta aba.');
  button('return','VOLTAR AO MENU',main,'←',true);
  if(window.opener)window.close();
 },main);
}
const tale=[
 ['DIA 19 · FLORESTA NORTE','Há dezenove dias, os mortos tomaram a estrada. Desde então, Lia liga o rádio toda noite às nove.'],
 ['21:00 · CANAL 03','Três batidas atravessam o chiado. Lia conhece o código. Era assim que Nina, sua irmã, dizia “tô aqui” do outro lado da parede.'],
 ['ESTAÇÃO DA SERRA','“Lia? Somos 23. O túnel desabou.” Bento tira do bolso uma velha chave de locomotiva. “A gente vai buscar vocês.”']
];
function intro(i){
 if(i===tale.length)return main();
 page('',main);el('h3',tale[i][0]);el('p',tale[i][1],root,'tale');
 button('next',i===2?'ENTRAR':'AVANÇAR',()=>intro(i+1),'▶',true);
 button('skip','PULAR INTRODUÇÃO',main,'»');
 timer=setTimeout(()=>intro(i+1),6500);
}
lobby.addEventListener('cancel',e=>{e.preventDefault();back?.()});
lobby.addEventListener('keydown',e=>e.stopPropagation());
$('sound').addEventListener('click',()=>{settings.sound=$('sound').textContent==='SOM';persist()});
if(!settings.sound)$('sound').click();
window.home={open(){window.fx?.stop();lobby.showModal();main()},get speed(){return settings.speed}};
lobby.showModal();
if(settings.intro)intro(0);else main();
})();
