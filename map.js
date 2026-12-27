// O terreno é uma camada estática. A rota e os espaços de construção vêm da simulação.
window.drawMap = function drawMap(ctx, path, pads) {
  ctx.save();
  let seed = 7612;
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
  const shade = '#081b21a0';
  const clamp = (t,min,max) => Math.max(min,Math.min(max,t));
  function distance(x,y) {
    let d = Infinity;
    for(let i=1;i<path.length;i++) {
      const [a,b] = path[i-1], [u,v] = path[i];
      d = Math.min(d,Math.hypot(x-clamp(x,Math.min(a,u),Math.max(a,u)),
        y-clamp(y,Math.min(b,v),Math.max(b,v))));
    }
    return d;
  }
  box(0,0,1000,600,'#294b40');
  for(let i=0;i<380;i++) {
    patch(rand(1000),rand(600),28+rand(16)*4,16+rand(10)*4,
          pick(['#274638','#2e5140','#2c4e3d','#21433a','#345640']));
  }
  for(let i=0;i<3200;i++) {
    const x=rand(1000), y=rand(600);
    const c=pick(['#1c3b32','#3c6144','#426846','#233d35','#51724b']);
    box(x,y,2+rand(4)*2,2,c);
    if(i%6===0) {
      box(x-2,y-4,2,4,c);
      box(x+2,y-6,2,6,c);
      box(x+6,y-2,2,2,c);
    }
  }
  function route(width,c) {
    ctx.beginPath();
    path.forEach(([x,y],i)=>i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.lineJoin='round';
    ctx.lineWidth=width;
    ctx.strokeStyle=c;
    ctx.stroke();
  }
  route(88,'#192f29');
  route(82,'#5d5140');
  route(76,'#887257');
  route(66,'#9a8161');
  route(42,'#806a50');
  route(24,'#998061');
  for(let i=0;i<9000;i++) {
    const x=rand(1000),y=rand(600), d=distance(x,y);
    if(d>47) continue;
    box(x,y,2+rand(4)*2,2+rand(2)*2,d>36 ?
      pick(['#5a523d','#60553e','#2b4739','#1c352c']) :
      pick(['#d1b4816b','#69533f66','#aa8d68ab','#b69b7177']));
  }
  for(let i=1;i<path.length;i++) {
    const [x,y]=path[i-1], [a,b]=path[i];
    const len=Math.hypot(a-x,b-y);
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(Math.atan2(b-y,a-x));
    for(let k=34;k<len-36;k+=12) {
      if(!rand(5)) continue;
      for(const t of [-20,14]) {
        box(k,t,4,4,'#5a473c66');
        box(k+2,t+4,4,4,'#5a473c66');
      }
    }
    if(len>150) {
      for(const offset of [-8,4]) for(let k=-3;k<=3;k++) {
        box(len/2+offset-Math.abs(k)*2,k*2,6,2,'#f1cd7d');
      }
    }
    ctx.restore();
  }

  function pine(x,y,s) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(s,s);
    patch(6,26,42,16,shade);
    box(-6,10,12,20,dark);
    box(-2,16,4,12,'#624933');
    const green=pick(['#246052','#195349','#24533e','#1c514a']);
    const top=pick(['#3f7a58','#377366','#50845a']);
    for(let j=0;j<3;j++) {
      const base=18-j*16, r=24-j*4;
      for(let k=0;k<r;k+=4) {
        const w=r-k, h=base-k;
        box(-w,h,2*w,6,'#0e2b2c');
        box(-w+2,h,2*w-4,4,'#133e36');
        if(w>4) {
          box(-w+2,h,w+rand(3)*2,4,green);
          box(-w+2,h,4+rand(2)*2,4,top);
        }
      }
      box(-r+6,base+4,8,4,'#0e2b2c');
      box(6,base+4,6,4,'#0e2b2c');
    }
    ctx.restore();
  }
  function drum(x,y) {
    patch(x+2,y+10,24,12,shade);
    box(x-10,y-12,20,26,dark);
    box(x-8,y-10,16,22,'#8b4233');
    box(x-6,y-8,4,18,'#bf6242');
    for(const h of [-4,6]) box(x-8,y+h,16,2,'#4c3330');
    box(x-8,y-12,16,6,'#d47c4d');
    box(x+2,y-10,4,2,'#362f29');
  }
  function fence(x,y,n) {
    box(x,y+6,n*22+6,8,shade);
    for(const h of [-10,0]) {
      box(x,y+h,n*22,6,'#392d25');
      box(x,y+h,n*22,2,'#977853');
    }
    for(let i=0;i<=n;i++) {
      box(x+i*22-2,y-14,8,24,'#493e2d');
      box(x+i*22-2,y-14,8,6,'#af9368');
    }
  }
  const reserved=[[895,352,102],[484,254,56],[52,92,34],[116,344,52],[472,72,40],[728,510,42]];
  for(let y=-10;y<640;y+=28) for(let x=-10;x<1040;x+=34) {
    const u=x+rand(24),v=y+rand(20);
    if(distance(u,v)<74 || pads.some(([a,b])=>Math.hypot(u-a,v-b)<76)
      || reserved.some(([a,b,r])=>Math.hypot(u-a,v-b)<r+24)) continue;
    if(rand(4)) pine(u,v,.75+rand(3)*.125);
    else {
      patch(u,v,28,18,dark);
      patch(u,v-4,24,16,'#53685c');
      box(u-6,v-12,10,4,'#82917b');
    }
  }
  fence(72,342,4);
  fence(438,66,3);
  drum(100,322);
  drum(122,324);
  drum(720,504);
  drum(738,512);
  // Carcaça de uma caminhonete.
  ctx.save();
  ctx.translate(484,254);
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
  // Baliza de perigo na entrada.
  box(48,72,8,44,dark);
  ctx.save();
  ctx.translate(52,84);
  ctx.rotate(Math.PI/4);
  box(-18,-18,36,36,dark);
  box(-14,-14,28,28,'#ea5341');
  ctx.restore();
  box(50,72,6,14,dark);
  box(50,90,6,6,dark);

  // Posto médico, portão voltado para o norte.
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
  box(830,308,130,96,dark);
  box(834,312,122,76,'#8d9e87');
  box(838,318,114,68,'#455852');
  for(let x=842;x<=946;x+=8) box(x,320,4,62,'#566d60');
  box(864,320,62,62,'#192f31');
  box(868,324,54,54,'#21463e');
  box(886,330,18,42,'#79ff97');
  box(874,342,42,18,'#79ff97');
  for(const x of [840,920]) box(x,392,30,6,'#ffcf6f');
  fence(852,416,4);
  ctx.restore();
};
