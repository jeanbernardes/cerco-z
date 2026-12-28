// Grade de 1 px no campo e 2 px nos ícones. Pivôs no centro do terreno e no tronco.
(() => {
  'use strict';
  const ink='#1b1923', dark='#34303a', steel='#60717b', silver='#abbdbb', white='#fff9d5';
  const paints=[
    ['#964827','#e49529','#ffd859','#fffca1'],
    ['#254885','#207db1','#45e6fa','#e9ffff'],
    ['#762739','#bd3933','#ff6743','#ffbc62']
  ];
  function brushes(ctx, sx=1, sy=1) {
    function rect(x,y,w,h,c) {
      ctx.fillStyle=c;
      // Arredondar as duas bordas evita frestas e subpixels na grade reduzida.
      const u=Math.round(x*sx), v=Math.round(y*sy);
      ctx.fillRect(u,v,Math.max(1,Math.round((x+w)*sx)-u),Math.max(1,Math.round((y+h)*sy)-v));
    }
    // Recorte escalonado, sem suavização de bordas.
    function tile(x,y,w,h,c,b=1) {
      rect(x+b,y,w-2*b,h,c);
      rect(x,y+b,w,h-2*b,c);
    }
    return [rect,tile];
  }

  window.drawGun=function(ctx,type,angle,level){
    const [r,t]=brushes(ctx,1,level ? .84 : 1), [shade,mid,light,glint]=paints[type];
    ctx.save();
    if(!level){ctx.translate(0,6);ctx.scale(2,2)}
    else{ctx.translate(0,3);t(-15,4,31,11,'#17212c80',3)}
    // Fundação, alvenaria e cunhais de madeira ferrada.
    t(-15,1,30,12,ink,2);
    t(-14,1,28,11,'#544348',2);
    for(let i=-12;i<12;i+=6){
      r(i,9,5,2,'#91816d');r(i,9,4,1,'#d3ba8f');
    }
    const height=type===2?3:0;
    t(-12,-8+height,24,18-height,ink,2);
    r(-11,-4+height,22,12-height,'#754232');
    for(let x=-10;x<=10;x+=4){
      r(x,-2+height,2,10-height,'#af6941');
      r(x,3,1,4,'#d79553');
    }
    for(const x of [-13,8]){
      r(x,-2,5,12,ink);r(x+1,-1,3,10,level>=2?steel:'#895537');
      r(x+1,1,1,7,level>=2?silver:'#edb665');
      r(x+1,6,3,2,dark);r(x+1,6,1,1,silver);
    }
    t(-6,2,12,8,ink);
    r(-5,3,10,6,dark);
    for(let x=-4;x<5;x+=3){
      r(x,4,2,4,ink);r(x,4,1,2,light);
    }
    // Parapeito e placas de blindagem por categoria.
    t(-15,-11+height,30,14-height,ink,3);
    t(-14,-10+height,28,12-height,shade,2);
    t(-14,-10+height,28,9-height,mid,2);
    t(-12,-9+height,24,7-height,dark);
    for(const x of [-13,7]){
      t(x,-4+height,6,5-height,light);
      r(x+1,-4+height,4,1,glint);
      r(x+2,-2+height,1,1,shade);
    }
    if(level>1)for(const side of [-1,1]){
      const x=side*13;
      t(x-2,-14,5,12,ink);
      r(x-1,-13,3,9,steel);r(x-1,-13,1,9,silver);
      r(x-1,-11,3,3,light);
      if(level===3){
        r(x-1,-18,2,5,ink);
        t(x-2,-21,5,5,ink);r(x-1,-20,3,3,light);r(x-1,-20,2,1,glint);
      }
    }
    const dx=Math.cos(angle),dy=Math.sin(angle);
    if(type===1){
      // Cristal com faces claras à esquerda e ponto de mira orbital.
      for(const side of [-1,1]){
        const x=side*9;
        t(x-3,-16,7,12,ink,2);r(x-1,-18,3,3,ink);
        t(x-2,-15,5,9,mid);r(x-1,-16,2,8,light);r(x-1,-14,1,4,glint);
      }
      for(let j=0;j<20;j++){
        const w=Math.min(7,j+1,20-j);
        r(-w,-23+j,w*2,1,ink);
        if(w>2)r(1-w,-23+j,2*w-2,1,shade);
        if(w>3){
          r(2-w,-23+j,w-2,1,light);r(0,-23+j,w-3,1,mid);
          if(j<13)r(2-w,-23+j,2,1,glint);
        }
      }
      r(-1,-18,2,10,glint);
      const x=Math.round(dx*13),y=-9+Math.round(dy*9);
      t(x-3,y-3,6,6,ink);t(x-2,y-2,4,4,light);r(x-1,y-1,2,2,glint);
    }else{
      const mortar=type===2;
      const pivot=mortar?-6:-10;
      function barrel(offset){
        // Projeção do tubo na grade para preservar pixels em qualquer ângulo.
        const last=level?(mortar?9:13):(mortar?12:16);
        for(let i=1;i<=last;i++){
          const x=Math.round(dx*i-dy*offset);
          const y=pivot+Math.round((dy*i+dx*offset)*.65)-(mortar?Math.round(i*.35):0);
          const rim=i>=last-2;
          const w=mortar?(rim?6:5):(rim?2:1);
          t(x-w,y-w,w*2+1,w*2+1,ink,mortar?3:1);
          r(x-w+1,y-w+1,w*2-1,1,rim?glint:silver);
          if(w>1)t(x-w+1,y-w+1,2*w-1,2*w-1,rim?steel:dark,mortar?2:1);
          if(i===last&&mortar){
            t(x-4,y-4,9,9,ink,2);r(x-2,y-3,5,1,'#89353a');
            r(x-3,y-4,6,1,silver);r(x-3,y+4,6,1,light);
          }
        }
      }
      function hull(){
        t(-10,pivot-8,20,14,ink,3);
        t(-9,pivot-7,18,12,shade,2);
        t(-9,pivot-7,18,9,mid,2);
        t(-8,pivot-7,16,6,light,2);r(-6,pivot-7,9,1,glint);
        r(-7,pivot-2,14,3,ink);r(-6,pivot-2,4,1,silver);
        r(3,pivot-2,3,2,'#f55533');
        for(const x of [-7,6])r(x,pivot+2,2,1,light);
        if(!mortar){
          r(-7,pivot-12,2,7,ink);r(-7,pivot-12,2,2,'#ff6540');
          r(-3,pivot-9,7,3,ink);r(-2,pivot-8,5,1,silver);
        }
      }
      if(dy<-.35&&!mortar)barrel(0);
      hull();
      if(mortar)barrel(0);
      else if(dy>=-.35){
        barrel(-2);barrel(2);
      }
    }
    if(level){
      t(-8,9,16,6,ink);
      for(let j=0;j<level;j++){
        const x=4*j-2*level;
        r(x,11,3,3,mid);r(x,10,3,2,light);r(x,10,2,1,glint);
      }
    }
    ctx.restore();
  };

  // Os tiros já têm vida em segundos de simulação. Assim, o recuo congela na pausa.
  function firing(unit){
    return window.game?.shots?.some(s=>s.life>.075&&s.x===unit.x&&s.y===unit.y);
  }

  window.drawHero=function(ctx,h){
    const [r,t]=brushes(ctx), heavy=h.id===1, shot=!h.icon&&firing(h);
    const [base,trim,glow]=heavy?['#9d3c22','#ff7d36','#ffdd75']:['#2c577c','#4ccbe2','#dbfeff'];
    const a=h.angle||0,dx=Math.cos(a),dy=Math.sin(a);
    ctx.save();
    ctx.translate(Math.round(h.x),Math.round(h.y));
    if(h.icon)ctx.scale(2,2);
    t(-10,4,21,7,'#152932a0',3);
    // Marcadores nos pés distinguem o herói dos infectados.
    for(const sign of [-1,1]){
      const x=sign*4;
      t(x-3,2,6,8,ink);r(x-2,4,4,3,steel);r(x-1,7,4,1,dark);
      r(x*2-2,7,4,2,trim);r(x*2-1,6,2,1,glow);
    }
    r(-5,10,11,1,trim);r(-2,10,5,1,glow);
    t(-7,-6,15,12,ink,2);t(-6,-5,13,10,base);
    for(let i=-5;i<=4;i+=3){r(i,1,2,3,dark);r(i,1,2,1,lightGold)}
    r(-5,-3,10,3,trim);r(-4,-3,7,1,glow);
    function aim(){
      const end=h.icon?(heavy?12:16):(heavy?12:13)-(shot?3:0);
      for(let n=1;n<=end;n++){
        const x=Math.round(dx*n),y=Math.round(dy*n*.75);
        const w=heavy?3:n===end?2:1;
        t(x-w,y-w,2*w+1,2*w+1,ink);
        r(x-w+1,y-w+1,2*w-1,1,n===end?trim:silver);
        if(heavy)r(x-2,y-1,5,3,dark);
        if(n===6)t(x-2,y,5,4,'#804032');
      }
      if(shot){
        const x=Math.round(dx*(end+3)),y=Math.round(dy*(end+3)*.75);
        r(x-2,y,5,1,'#ffb428');r(x,y-2,1,5,'#ffb428');t(x-1,y-1,3,3,white);
      }
    }
    if(dy<-.2)aim();
    ctx.save();
    if(dx<0)ctx.scale(-1,1);
    t(-7,-14,15,13,ink,2);t(-5,-10,12,8,'#ab6042');r(-4,-10,10,6,'#ffc484');
    r(-2,-8,2,3,ink);r(4,-8,2,3,ink);
    if(heavy){
      t(-8,-16,16,8,ink,2);t(-7,-15,14,6,base,2);r(-5,-14,10,3,trim);
      r(-3,-15,5,2,glow);r(-7,-11,16,2,dark);r(0,-12,5,2,silver);
      t(-5,-5,12,5,'#5b2f2a');r(-1,-4,5,1,white);
      t(-10,-7,5,9,ink);r(-9,-6,3,6,steel);r(-9,-5,3,2,trim);
    }else{
      t(-11,-15,6,8,ink);r(-10,-14,4,6,'#ba4426');r(-10,-14,2,4,'#fb8942');
      t(-7,-16,14,7,ink,2);t(-6,-15,12,6,base);
      r(-5,-14,9,2,trim);r(-4,-14,4,1,glow);
      r(-4,-11,14,2,ink);r(-3,-11,12,1,trim);
      r(-6,-9,3,6,'#9c3924');r(-6,-9,1,5,'#ff8742');
      r(-6,-4,13,2,base);r(-5,-4,10,1,trim);
      r(-11,-4,6,2,trim);r(-13,-5,4,2,glow);
    }
    ctx.restore();
    if(dy>=-.2)aim();
    ctx.restore();
  };

  window.drawBlock=function(ctx,b){
    const unit=b.icon?1:.8;
    const [r,t]=brushes(ctx,unit,unit),vertical=Math.abs(Math.cos(b.angle||0))>.7;
    ctx.save();
    ctx.translate(Math.round(b.x),Math.round(b.y));
    if(b.icon)ctx.scale(2,2);
    const hurt=b.hp/b.maxHp<.5, shot=!b.icon&&firing(b);
    function guard(x,y){
      t(x-5,y-6,11,14,ink,2);r(x-4,y,9,6,'#4a6244');
      r(x-3,y-4,7,4,'#edb17a');r(x-3,y-3,6,1,ink);
      t(x-6,y-10,13,7,ink,2);t(x-5,y-9,11,5,'#778e4e');
      r(x-3,y-9,5,2,'#b8ce72');r(x-5,y-5,11,1,'#435043');
      const a=b.aim??(b.angle+Math.PI);
      for(let i=0;i<=8;i++){
        const u=x+Math.round(Math.cos(a)*i),v=y+2+Math.round(Math.sin(a)*i*.7);
        r(u-1,v-1,3,3,ink);r(u,v-1,1,1,silver);
        if(i===8&&shot){r(u,v-2,1,5,lightGold);r(u-2,v,5,1,white)}
      }
    }
    if(vertical){guard(6,-10);guard(6,9)}
    else{guard(-9,8);guard(9,8)}
    ctx.save();
    if(vertical)ctx.rotate(Math.PI/2);
    t(-18,-4,37,11,ink,2);
    for(let i=-16;i<=14;i+=6){
      r(i,-6,5,13,'#704032');r(i,-5,4,9,hurt?'#944b2e':'#bf8451');r(i,-6,4,2,'#ffd598');
    }
    r(-18,-2,36,6,ink);
    for(let x=-16;x<=12;x+=6)for(let y=0;y<4;y++)r(x+2-y,-1+y,3,1,hurt?'#f55533':'#ffcb45');
    ctx.restore();
    const y=vertical?21:17;
    t(-11,y,22,4,ink);r(-10,y+1,20,2,dark);r(-10,y+1,Math.ceil(20*b.hp/b.maxHp),2,hurt?'#ff7f44':'#94ee68');
    ctx.restore();
  };

  function drawBoss(ctx,e,stage){
    const [r,t]=brushes(ctx), active=e.power>0;
    const [coat,plate,light]=[['#613a2f','#9c572e','#f9bd57'],['#722532','#c4472b','#ff9340'],['#263664','#497bb3','#7fe9ff']][stage];
    const wave=Math.sin(e.progress*.095), stride=Math.round(wave*2);
    const skin=e.slow>0?'#71eaff':['#9fb944','#9e956c','#b7a3dc'][stage];
    ctx.save();
    ctx.translate(Math.round(e.x),Math.round(e.y));
    t(-16,7,34,9,'#221e3288',4);
    if(active)for(let j=0;j<12;j++){
      const angle=j*Math.PI/6+e.power*2;
      const x=Math.round(Math.cos(angle)*20),y=Math.round(Math.sin(angle)*10)+5;
      t(x-2,y-2,5,5,light);r(x-1,y-1,3,2,white);
    }
    for(const s of [-1,1]){
      const x=s*(6+stride)-4;
      t(x,3,9,11,ink);r(x+1,5,7,6,steel);r(x+2,6,2,4,silver);
      r(x,11,11,4,ink);r(x+1,11,8,2,coat);
    }
    ctx.translate(0,-Math.round(Math.abs(wave)*2));
    t(-12,-10,24,20,ink,3);t(-11,-9,22,17,coat,2);
    r(-8,1,16,4,plate);r(-6,5,12,2,ink);r(-2,4,5,4,light);r(-1,5,3,2,dark);
    for(const s of [-1,1]){
      ctx.save();ctx.scale(s,1);ctx.translate(0,active?-5:s*stride);
      t(9,-5,9,15,ink,2);t(10,1,7,8,skin);r(11,4,5,1,coat);
      t(7,-11,12,13,ink,3);t(8,-10,10,11,coat,2);t(9,-9,8,7,plate);
      r(10,-9,5,2,light);r(10,-4,2,2,silver);r(15,-4,2,2,silver);
      if(stage===0){
        // Raízes retorcidas e brotos nos ombros.
        r(12,-17,3,9,ink);r(13,-16,1,7,plate);r(14,-15,5,2,ink);
        t(15,-18,5,4,'#669139');r(17,-18,3,1,'#d5ea52');
      }else if(stage===1){
        r(10,-19,6,10,ink);r(11,-17,4,7,steel);r(11,-17,1,6,silver);
        r(10,-15,6,2,dark);r(10,-19,6,2,active?light:silver);
      }else{
        for(let k=0;k<10;k++){
          const w=1+Math.floor(k/3);
          r(14-w,-19+k,2*w+1,1,ink);r(15-w,-19+k,w,1,light);
        }
      }
      ctx.restore();
    }
    t(-10,-19,20,22,ink,3);t(-9,-18,18,18,skin,3);
    r(-7,-11,15,5,ink);
    for(const x of [-5,3]){
      r(x,-10,4,3,active?white:'#ff4935');r(x+1,-10,2,1,white);
      r(x,-4,4,2,ink);
    }
    t(-6,-5,14,7,ink);r(-4,-4,10,4,'#7d282c');
    for(const x of [-4,-1,3,5])r(x,-4,1,2,white);
    r(-4,-1,2,2,white);r(5,-1,2,2,white);
    if(stage===1){
      t(-11,-22,22,11,ink,3);t(-10,-21,20,9,plate,2);
      r(-8,-20,15,2,light);r(-9,-15,19,2,coat);r(-2,-21,5,8,steel);
      r(-1,-21,2,7,silver);r(-2,-6,6,5,dark);r(0,-5,2,3,light);
    }else{
      for(const x of [-8,-3,2,7]){
        const y=stage===2?-24+Math.abs(x%3):-21;
        r(x-1,y,5,-13-y,ink);r(x,y+1,3,-14-y,stage===2?light:plate);
        r(x,y+1,1,4,white);
      }
      r(-10,-16,21,4,ink);r(-9,-15,19,2,plate);
      t(-2,-17,6,6,light);r(0,-16,2,3,white);
    }
    // Medidor elevado, separado do corpo e dos marcadores de poder.
    t(-17,-30,34,5,ink);r(-16,-29,32,3,'#52263c');
    r(-16,-29,Math.ceil(32*e.hp/e.maxHp),3,active?light:'#ff5145');
    for(let x=-8;x<16;x+=8)r(x,-29,1,3,ink);
    ctx.restore();
  }

  window.drawZombie=function(ctx,e,stage=0){
    if(e.kind===3)return drawBoss(ctx,e,stage);
    const k=e.kind, frost=e.slow>0;
    const scale=[1,.9,1.25][k], [r,t]=brushes(ctx,scale,scale);
    const [shade,skin,shine]=frost?['#317cbd','#61ebff','#e5ffff']:
      [['#487446','#9fc553','#d3e980'],['#87562f','#e2b54b','#ffe890'],['#595274','#b594b4','#e7c9c5']][k];
    const coat=['#426488','#c7472a','#66384a'][k], trim=['#80b1c3','#ff9341','#ba6b57'][k];
    const wave=Math.sin(e.progress*(k===1?.19:.13));
    const stride=Math.round(wave*2),bob=Math.round(Math.abs(wave));
    ctx.save();
    ctx.translate(Math.round(e.x),Math.round(e.y));
    t(-7,5,17,5,'#30212e80',2);
    for(const sign of [-1,1]){
      const x=sign*(3+stride)-2;
      r(x,2,4,6,ink);r(x+1,4,2,2,steel);r(x,7,6,2,ink);
    }
    ctx.save();
    ctx.translate(0,-bob);
    t(-6,-4,12,10,ink);r(-5,-3,10,7,coat);
    r(-5,3,4,2,trim);r(-2,4,2,2,coat);r(2,3,2,2,ink);
    r(0,0,2,4,'#9e3831');r(0,0,1,1,white);
    for(const side of [-1,1]){
      const x=side===1?4:-8,y=side*stride;
      t(x,y-2,5,6,ink);r(x+1,y-1,3,3,trim);
      t(x+1,y,6,4,ink);r(x+2,y+1,4,2,skin);r(x+4,y,1,1,shine);
      if(k===2){t(x-1,y-4,6,5,ink);r(x,y-3,4,2,steel);r(x,y-3,2,1,silver)}
    }
    // Cabeça assimétrica, maxilar solto e roupa específica de cada infectado.
    ctx.translate(k===1?2:1,0);
    t(-7,-12,14,13,ink,2);t(-6,-11,12,11,shade,2);
    t(-6,-11,12,8,skin,2);r(-4,-11,7,1,shine);r(-5,-10,2,2,shine);
    r(-7,-6,2,3,skin);r(-5,-4,2,2,skin);
    r(-4,-7,5,4,ink);r(3,-7,3,4,ink);
    for(const x of [-2,4]){
      r(x,-6,2,2,frost?white:'#ff4936');r(x,-6,1,1,white);
    }
    r(-1,-2,6,2,ink);r(0,-2,1,1,white);r(3,-2,1,1,white);
    if(!k){
      r(-4,-13,3,3,ink);r(-2,-14,1,2,ink);r(0,-12,2,2,ink);
      r(3,-10,2,2,'#bd5140');r(2,-9,1,2,'#7e362b');
    }else if(k===1){
      r(-6,-10,12,2,coat);r(-6,-10,10,1,trim);
      r(-10,-11,5,2,coat);r(-12,-12,3,2,trim);
    }else{
      t(-8,-14,16,7,ink,2);t(-7,-13,14,5,steel);
      r(-5,-13,5,1,silver);r(-7,-9,14,1,dark);r(0,-13,2,5,lightGold);
    }
    ctx.restore();
    if(e.hp){
      t(-9,-20,18,4,ink);
      r(-8,-19,16,2,'#542936');r(-8,-19,Math.ceil(16*e.hp/e.maxHp),2,frost?'#64eeff':'#ff6051');
    }
    ctx.restore();
  };
  const lightGold='#ffbc62';
})();
