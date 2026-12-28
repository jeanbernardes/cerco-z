// O terreno é uma camada estática. A rota e os espaços de construção vêm da simulação.
window.drawMap = function drawMap(ctx, path, pads, stage=0) {
  ctx.save();
  const desert=stage===1, ice=stage===2;
  const grass=[
    ['#7a9e42','#96b449','#8cad45','#759943','#a1b94e'],
    ['#c07547','#d0824f','#c77644','#bb6843','#d88b54'],
    ['#a9d1e5','#bfdfef','#b5d7ed','#9dbfd9','#c9e5f2']
  ][stage];
  const detail=[
    ['#638940','#bdce5a','#b4cb52','#608634','#96bc4b'],
    ['#965435','#f4b36a','#e8a463','#a35638','#df9256'],
    ['#7eafdb','#e1f6ff','#f9ffff','#78a5c9','#c6e4fb']
  ][stage];
  const road=[
    ['#688539','#73552f','#a07141','#c59254','#d4a360','#e3b46f'],
    ['#af5b39','#69342c','#9f4e32','#d79852','#edb561','#f2c87f'],
    ['#e2f6ff','#709fc9','#536f94','#625f75','#847580','#978b92']
  ][stage];
  let seed = 7612 + stage * 303;
  const rand = n => (seed = seed * 16807 % 2147483647) / 2147483647 * n | 0;
  const pick = list => list[rand(list.length)];
  function box(x,y,w,h,c) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x/2)*2,Math.round(y/2)*2,w,h);
  }
  function patch(x,y,w,h,c) {
    box(x-w/2+6,y-h/2,w-12,h,c);
    box(x-w/2,y-h/2+4,w,h-8,c);
  }
  const dark = '#101f21';
  const shade = '#132f39a0';
  const clamp = (t,min,max) => Math.max(min,Math.min(max,t));
  // Campo de distâncias a cada 2 px, preenchido apenas perto de cada segmento.
  const field=new Float32Array(500*300).fill(Infinity);
  const segments=[];
  let total=0;
  for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1], [u,v]=path[i];
    const dx=u-x,dy=v-y,sq=dx*dx+dy*dy;
    if(!sq)continue;
    const length=Math.sqrt(sq);
    segments.push({x,y,dx,dy,length,start:total});
    total+=length;
    const x0=Math.max(0,Math.floor(Math.min(x,u)/2)-32);
    const x1=Math.min(499,Math.ceil(Math.max(x,u)/2)+32);
    const y0=Math.max(0,Math.floor(Math.min(y,v)/2)-32);
    const y1=Math.min(299,Math.ceil(Math.max(y,v)/2)+32);
    for(let j=y0;j<=y1;j++)for(let k=x0;k<=x1;k++){
      const px=2*k-x,py=2*j-y,t=clamp((px*dx+py*dy)/sq,0,1);
      const ds=(px-t*dx)**2+(py-t*dy)**2,index=j*500+k;
      if(ds<field[index])field[index]=ds;
    }
  }
  function distance(x,y){
    return Math.sqrt(field[clamp(Math.round(y/2),0,299)*500+clamp(Math.round(x/2),0,499)]);
  }
  function clearSite(x,y,r){
    return distance(x,y)>28+r && !pads.some(([a,b])=>Math.hypot(x-a,y-b)<22+r);
  }
  // Reduz o objeto em torno do seu ponto de apoio no mundo.
  function scaleAt(x,y,s=.6){
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.translate(-x,-y);
  }
  box(0,0,1000,600,stage?grass[2]:'#86a643');
  for(let i=0;i<490;i++) {
    let x=rand(1000), y=rand(600);
    const c=pick(grass);
    for(let k=0;k<6;k++){
      patch(x,y,24+rand(15)*4,12+rand(5)*4,c);
      x+=rand(42)-21;
      y+=rand(26)-13;
    }
  }
  for(let i=0;i<3200;i++) {
    const x=rand(1000), y=rand(600);
    const c=pick(detail);
    box(x,y,2+rand(4)*2,2,c);
    if(i%6===0) {
      box(x-2,y-4,2,4,c);
      box(x+2,y-6,2,6,c);
      box(x+6,y-2,2,2,c);
    }
  }
  // As margens variam em torno dos mesmos segmentos da simulação.
  const waviness=Array.from({length:502},(_,i)=>Math.sin(i*.09)*3+Math.cos(i*.31)*1.5+rand(3));
  function stripe(x,y) {
    const d=distance(x,y);
    if(d>28)return '';
    const edge=d+(waviness[x/2]+waviness[y/2]-2)*.38;
    if(edge>23)return '';
    if(edge>21)return road[0];
    if(edge>19)return road[1];
    if(edge>18)return road[2];
    if(edge>16)return road[3];
    return Math.abs(d-9)<3?road[4]:road[5];
  }
  function bands(x0,y0,x1,y1,color) {
    for(let y=y0;y<y1;y+=2){
      let start=x0, last='';
      for(let x=x0;x<=x1;x+=2){
        const c=x===x1?'':color(x,y);
        if(c===last)continue;
        if(last)box(start,y,x-start,2,last);
        last=c;start=x;
      }
    }
  }
  function drawRoad(){
    bands(0,0,1000,600,stripe);
    for(let i=0;i<12000;i++){
      const x=rand(1000),y=rand(600), d=distance(x,y);
      if(d>23)continue;
      box(x,y,2+rand(3)*2,2,d>18 ?
        pick(stage?road.slice(0,4):['#99743b','#a48844','#7e9739','#62782b']) :
        pick(['#ffe7a15e','#9453294a','#fbd58977','#cea06077']));
    }
    // Espaçamento por distância percorrida, independente do número de vértices.
    let mark=150,track=10;
    for(const {x,y,dx,dy,length,start} of segments){
      const end=start+length,tx=dx/length,ty=dy/length;
      for(;track<end;track+=10){
        if(!rand(4))continue;
        for(const offset of [-9,9]){
          const px=x+(track-start)*tx-offset*ty,py=y+(track-start)*ty+offset*tx;
          box(px,py,2,2,'#64442a5e');
          box(px+2*tx-2*ty,py+2*ty+2*tx,2,2,'#64442a45');
        }
      }
      for(;mark<end&&mark<total-85;mark+=260){
        const cx=x+(mark-start)*tx,cy=y+(mark-start)*ty;
        for(const shift of [-4,4])for(let k=-3;k<=3;k++){
          const step=shift-Math.abs(k)*2;
          const ax=cx+step*tx-k*2*ty,ay=cy+step*ty+k*2*tx;
          box(ax,ay+2,4,4,'#9b6437');
          box(ax,ay,4,4,'#fff1ae');
        }
      }
    }
  }

  function pine(x,y,size) {
    if(!clearSite(x,y,22))return;
    scaleAt(x,y);
    const [deep,mid,light,rim]=ice?pick([
      ['#1d3452','#29506b','#a6e2fc','#f5ffff'],
      ['#244056','#3a6c80','#91c7ee','#deffff']
    ]):pick([
      ['#174839','#246941','#459744','#9ac44e'],
      ['#153d39','#206049','#318653','#75b55a'],
      ['#1d4c37','#396e38','#669835','#bbd549']
    ]);
    patch(x+10,y+26,60,24,'#29482580');
    patch(x+4,y+26,36,12,shade);
    box(x-6,y,14,30,dark);
    box(x-4,y+6,8,22,'#734229');
    box(x-4,y+16,4,10,'#bb823f');
    for(let j=0;j<3;j++){
      const base=y+18-j*(size-8),r=size-j*4;
      for(let k=0;k<r;k+=2){
        const w=r-k, h=base-k*1.3;
        const tooth=rand(3)*2;
        box(x-w,h,2*w,6,'#133b31');
        if(w<4)continue;
        box(x-w+2,h,2*w-4,4,deep);
        box(x-w+2,h,Math.max(2,w+tooth-4),4,mid);
        if(w>6)box(x-w+2,h,Math.min(w-4,6+tooth),2,light);
        if(k%8===2)box(x-w+2,h,4,2,rim);
      }
      for(let k=-r+4;k<r-4;k+=8){
        box(x+k,base+2,6,2+rand(3)*2,'#133b31');
        box(x+k,base-4-rand(3)*2,6,4,k<0?light:mid);
      }
      if(ice){
        for(let k=0;k<r;k+=2){
          const w=r-k;
          box(x-w,base-k*1.3,2*w,4,k%6?'#f3fdff':'#c5e4f6');
          if(k<r/2)box(x-w+4,base-k*1.3,2*w-8,4,mid);
        }
      }
    }
    ctx.restore();
  }
  function cactus(x,y,size) {
    if(!clearSite(x,y,16))return;
    scaleAt(x,y);
    patch(x+8,y+20,40,12,'#78393290');
    for(const [dx,top,bottom] of [[-16,-6,10],[16,-16,0],[0,8-size,22]]) {
      const h=bottom-top, w=dx?12:16;
      if(dx) {
        box(x+Math.min(dx,0),y+bottom-10,16,12,'#34392e');
        box(x+Math.min(dx,0),y+bottom-8,16,8,'#467448');
      }
      const a=x+dx-w/2;
      box(a,y+top,w,h,'#313a2e');
      box(a+2,y+top-2,w-4,h,'#313a2e');
      box(a+2,y+top,w-4,h-2,'#407047');
      box(a+2,y+top,4,h-4,'#8fb844');
      box(a+4,y+top,4,2,'#e3e06c');
      for(let j=top+4;j<bottom-2;j+=8)box(a+5,y+j,2,2,'#f4d776');
    }
    if(rand(2)){
      box(x-4,y+2-size,10,6,'#bd2836');
      box(x-2,y-size,6,4,'#ffd75e');
    }
    ctx.restore();
  }
  function boulder(x,y){
    if(!clearSite(x,y,22))return;
    scaleAt(x,y);
    patch(x+4,y+8,48,16,'#321c335a');
    const layers=ice?['#375079','#628ab0','#89b4d3','#c9ebff','#ffffff']:
      ['#572b29','#883d34','#b14f35','#d77542','#ffaf62'];
    for(let k=0;k<layers.length;k++){
      const width=46-4*k;
      patch(x-k,y+2-k*6,width,22,layers[k]);
      box(x-width/2,y+4-k*6,4,4,layers[Math.min(k+1,4)]);
    }
    ctx.restore();
  }
  function bush(x,y) {
    if(!clearSite(x,y,16))return;
    scaleAt(x,y);
    patch(x+2,y+8,44,14,shade);
    for(const [u,v] of [[-10,2],[4,-4],[12,4],[-2,6]]){
      patch(x+u,y+v,22,18,'#235033');
      patch(x+u,y+v-2,18,14,'#518732');
      box(x+u-6,y+v-8,10,4,'#98bf39');
      box(x+u-6,y+v-4,4,2,'#cee65c');
    }
    ctx.restore();
  }
  function drum(x,y) {
    if(!clearSite(x,y,10))return;
    scaleAt(x,y);
    patch(x+2,y+10,24,12,shade);
    box(x-10,y-12,20,26,dark);
    box(x-8,y-10,16,22,'#8b4233');
    box(x-6,y-8,4,18,'#bf6242');
    for(const h of [-4,6]) box(x-8,y+h,16,2,'#4c3330');
    box(x-8,y-12,16,6,'#d47c4d');
    box(x+2,y-10,4,2,'#362f29');
    ctx.restore();
  }
  function fence(x,y,n,base=false) {
    if(!base){
      if(!clearSite(x+11*n,y,7*n+5))return;
      scaleAt(x+11*n,y);
    }
    box(x,y+6,n*22+6,8,shade);
    for(const h of [-10,0]) {
      box(x,y+h,n*22,6,'#392d25');
      box(x,y+h,n*22,2,'#977853');
    }
    for(let i=0;i<=n;i++) {
      box(x+i*22-2,y-14,8,24,'#493e2d');
      box(x+i*22-2,y-14,8,6,'#af9368');
    }
    if(!base)ctx.restore();
  }
  const reserved=stage?[[895,320,56],[48,path[0][1]-54,18]]:
    [[895,320,56],[484,254,56],[48,path[0][1]-54,18],[116,344,52],[472,72,40],[728,510,42]];
  for(let y=-10;y<640;y+=21) for(let x=-10;x<1040;x+=25) {
    const u=x+rand(18),v=y+rand(16);
    if(!clearSite(u,v,23)
      || reserved.some(([a,b,r])=>Math.hypot(u-a,v-b)<r+12)) continue;
    if(!desert&&u<204&&v>434)continue;
    const size=22+rand(5)*2;
    const tip=v+.6*(34-size*2-(size-8)*1.3);
    const clear=clearSite(u,tip,12);
    if(stage){
      if(rand(5)>1&&clear){
        if(ice)pine(u,v,size);
        else if(rand(3))boulder(u,v);
        else cactus(u,v,size);
      }else if(rand(2))boulder(u,v);
      continue;
    }
    if(rand(5)>1 && clear) pine(u,v,size);
    else if(rand(2))bush(u,v);
    else {
      scaleAt(u,v);
      patch(u,v,28,18,dark);
      patch(u,v-4,24,16,'#53685c');
      box(u-6,v-12,10,4,'#82917b');
      ctx.restore();
    }
  }
  if(ice){
    // Placas de gelo flutuam em torno de uma fenda.
    bands(0,436,228,600,(x,y)=>{
      const d=Math.hypot(x-50,(y-552)*1.5)+waviness[x/2]+waviness[y/2];
      return d>135?'':d>124?'#edfaff':d>116?'#52678d':d>98?'#3a84b6':d>78?'#286196':'#234372';
    });
    for(const [x,y,w] of [[36,510,60],[112,562,36],[26,574,46],[84,538,24]]){
      patch(x,y+4,w,18,'#468cb4');
      patch(x,y,w,18,'#def9ff');
      box(x-w/2+8,y-8,w-14,4,'#ffffff');
    }
    pine(38,426,28);pine(82,448,30);boulder(150,490);boulder(192,550);
    for(const x of [830,862,894,926])boulder(x,554+rand(12));
    fence(48,392,4);
  }else if(desert){
    // Restos de uma velha mina de cobre, longe da pista.
    scaleAt(0,585);
    for(let x=0;x<300;x+=22){
      box(x,548,12,48,'#5e3026');box(x,548,6,46,'#a65d3a');
    }
    for(const y of [554,580]){
      box(0,y,316,8,'#46353b');box(0,y,316,3,'#d1b282');
    }
    for(const x of [210,276]){
      patch(x,560,56,34,'#412933');
      patch(x,554,52,26,'#715044');
      for(const dx of [-14,0,14])patch(x+dx,542-rand(8),18,16,'#30353c');
      box(x-28,546,56,6,'#a39f84');
      for(const dx of [-20,12]){
        box(x+dx,572,10,10,'#241d24');box(x+dx+2,574,6,6,'#b17243');
      }
    }
    ctx.restore();
    drum(130,208);drum(108,212);fence(70,232,4);
    cactus(76,470,26);cactus(638,60,24);
  }else{
  // Lagoa rasa, com bancos de areia e juncos.
  bands(0,436,228,600,(x,y)=>{
    const d=Math.hypot(x-56,(y-550)*1.54)+waviness[x/2]+waviness[y/2]+Math.sin(x*.05)*9;
    return d>138?'':d>130?'#608531':d>122?'#846238':d>118?'#e2bb73':d>112?'#a6e1ae':d>97?'#54c7bd':d>66?'#36a9b4':'#287e9e';
  });
  for(let i=0;i<42;i++){
    const x=rand(152),y=490+rand(110);
    if(Math.hypot(x-56,(y-550)*1.54)<94)
      box(x,y,rand(7)*2+4,2,pick(['#77e9ce','#88dcd6','#3289aa']));
  }
  for(const [x,y] of [[18,490],[132,494],[172,536],[158,590]]){
    for(let j=0;j<7;j++) {
      const h=10+rand(12)*2;
      box(x+j*2,y-h,2,h,j%2?'#2e6d41':'#abc944');
      if(j%3===0)box(x+j*2,y-h-6,4,10,'#8c4826');
    }
  }
  bush(36,444);bush(196,502);bush(202,580);
  for(const [x,y] of [[54,524],[70,532],[96,570]]){
    patch(x,y+2,20,12,'#125c56');
    patch(x,y,20,12,'#81b936');
    box(x-6,y-4,10,2,'#cbe274');
    box(x+4,y,6,2,'#267879');
  }
  for(let j=0;j<85;j++){
    const x=rand(1000), y=rand(600);
    if(distance(x,y)<52 || (x<220&&y>426) ||
       pads.some(([u,v])=>Math.hypot(x-u,y-v)<44))continue;
    if(rand(4)){
      for(let n=0;n<3;n++){
        const a=x+rand(22)-10,b=y+rand(12)-6;
        box(a,b,2,6,'#507b30');
        box(a-2,b,6,2,n?'#ffe675':'#fff2ce');
        box(a,b-2,2,6,n?'#ffe675':'#fff2ce');
      }
    }else{
      box(x,y+6,10,4,'#445d2f');
      box(x+2,y,4,8,'#ffe2ac');
      box(x-2,y-2,12,6,'#9c4128');
      box(x,y-4,8,6,'#ed582a');
      box(x+2,y-4,2,2,'#fff7ae');
    }
  }
  fence(72,342,4);
  fence(438,66,3);
  drum(100,322);
  drum(122,324);
  drum(720,504);
  drum(738,512);
  // Carcaça de uma caminhonete.
  if(clearSite(484,254,32)){
  ctx.save();
  ctx.translate(484,254);
  ctx.scale(.6,.6);
  ctx.rotate(-0.25);
  patch(4,8,84,46,shade);
  for(const x of [-28,16]) box(x,-22,14,46,dark);
  patch(0,0,82,38,'#321f1d');
  patch(0,-2,78,34,'#a65336');
  box(-36,-14,24,24,'#573931');
  for(let j=0;j<4;j++) box(-34,-12+j*6,20,2,'#734636');
  box(4,-16,14,28,dark);
  box(6,-14,10,14,'#395b5a');
  box(-10,-16,14,28,'#c97748');
  box(-10,-16,14,4,'#e49459');
  box(22,-12,10,16,'#834332');
  box(36,-12,4,6,'#dbc37b');
  box(36,6,4,6,'#dbc37b');
  ctx.restore();
  }
  }
  drawRoad();
  // Baliza de perigo na entrada.
  ctx.save();
  const signY=[-56,56,-94,94].map(d=>path[0][1]+d)
    .find(y=>y>=20&&y<=570&&clearSite(48,y,20));
  if(signY!==undefined){
  ctx.translate(48,signY);
  ctx.scale(.6,.6);
  ctx.translate(-52,-84);
  box(48,72,8,44,dark);
  ctx.save();
  ctx.translate(52,84);
  ctx.rotate(Math.PI/4);
  box(-18,-18,36,36,dark);
  box(-14,-14,28,28,'#ea5341');
  ctx.restore();
  box(50,72,6,14,dark);
  box(50,90,6,6,dark);
  }
  ctx.restore();

  // Posto médico, portão voltado para o norte.
  ctx.save();ctx.translate(895,320);ctx.scale(.5,.5);ctx.translate(-896,-338);
  patch(896,354,174,146,shade);
  patch(896,348,166,140,'#51594d');
  for(let j=0;j<6;j++) {
    for(const x of [814,962]) {
      box(x,284+j*22,16,22,dark);
      box(x+2,284+j*22,12,18,'#9c936d');
      box(x+2,284+j*22,4,16,'#c0b18a');
    }
  }
  for(const x of [842,948]) {
    box(x-10,270,20,48,dark);
    box(x-8,274,16,36,'#505e58');
    const glow=ctx.createRadialGradient(x,276,2,x,276,52);
    glow.addColorStop(0,'#ffc65d95');
    glow.addColorStop(1,'#ffc65d00');
    box(x-52,224,104,104,glow);
    box(x-8,270,16,10,'#fff0aa');
  }
  // Abrigo com porta blindada e seteiras.
  box(832,306,128,102,dark);
  box(836,364,120,40,'#827258');
  for(let y=368;y<402;y+=10)for(let x=838;x<952;x+=24)
    box(x,y,22,8,'#b7a783');
  box(876,364,40,44,dark);
  for(const x of [880,896]){
    box(x,370,14,34,'#516061');
    box(x,372,14,4,'#96aea1');
    box(x,380,14,6,dark);
    box(x,380,14,2,'#ffa950');
  }
  for(const x of [842,924]){
    box(x,378,26,14,dark);
    box(x+2,380,22,8,'#ed8c35');
    box(x+2,380,22,4,'#fff3a4');
    box(x+12,378,2,14,dark);
  }
  box(834,364,122,10,shade);
  // Telhado de chapa com beirais e cumeeira.
  for(let i=0;i<15;i++){
    box(838-i,306+i*4,116+i*2,6,dark);
    box(842-i,308+i*4,108+i*2,4,i<4?'#a5b4a1':'#476562');
    for(let n=-5;n<=5;n++){
      const x=896+n*(9+i/6);
      box(x,308+i*4,2,4,i<4?'#dce2bc':'#71928a');
    }
  }
  box(832,318,128,6,'#d6ce9c');
  box(832,324,128,2,dark);
  patch(896,338,48,44,'#173236');
  patch(896,336,44,40,'#305051');
  box(890,320,12,32,'#83ff8e');
  box(880,330,32,12,'#83ff8e');
  box(896,408,4,12,'#a59673');
  for(const x of [836,920])fence(x,416,2,true);
  // Flâmula de resgate voltada para o leste.
  box(940,240,6,68,dark);
  box(942,240,2,68,'#cad0a3');
  box(944,244,18,20,'#aa311f');
  box(944,244,16,16,'#ee5434');
  box(962,248,16,18,'#b83624');
  box(966,250,16,12,'#f96837');
  box(950,248,4,10,'#ffe7b4');
  box(946,252,12,4,'#ffe7b4');
  ctx.restore();
  ctx.restore();
};
