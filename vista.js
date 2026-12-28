// Ilustração da estação ao anoitecer. Grade 640 × 360, origem no canto superior esquerdo.
window.drawVista=function(canvas){
  canvas.width=640; canvas.height=360;
  const ctx=canvas.getContext('2d');
  let seed=22071;
  const rand=n=>Math.floor((seed=seed*16807%2147483647)*n/2147483647);
  const pick=a=>a[rand(a.length)];
  const box=(x,y,w,h,c)=>{
    ctx.fillStyle=c;
    ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  };
  function line(x,y,u,v,c,w=1){
    const n=Math.max(Math.abs(x-u),Math.abs(v-y),1);
    for(let i=0;i<=n;i++)box(x+(u-x)*i/n,y+(v-y)*i/n,w,w,c);
  }
  function disk(x,y,r,c){
    for(let i=-r;i<=r;i++){
      const s=Math.round(Math.sqrt(r*r-i*i));
      box(x-s,y+i,s*2,1,c);
    }
  }
  const ink='#101628',fir='#132536',gold='#ffd283';
  const palette=['#3e315e','#553764','#76426e','#984973','#bb536f','#d85e70','#ec6d69','#ff835f','#ff9a62','#ffb568','#ffcf81','#ffe499'];
  for(let k=0;k<palette.length;k++)box(0,k*15,640,190,palette[k]);
  for(let i=0;i<140;i++)box(rand(640),rand(72),rand(2)+1,1,'#ffd8a89c');
  for(let i=0;i<55;i++){
    const x=rand(700)-40,y=rand(135),w=rand(70)+22;
    for(let j=0;j<8;j++)box(x+rand(w),y+rand(11),8+rand(w),1+rand(5),'#ff985f31');
  }
  for(let r=102;r>56;r-=8)disk(441,121,r,'#ffcb4d1f');
  disk(441,121,56,'#ffde7c');
  disk(441,121,54,'#fff4b7');
  for(const [x,y,w,h] of [[225,44,125,12],[290,86,110,12],[492,62,184,21],[34,97,145,14],[350,124,58,5],[469,107,94,7],[0,23,177,18]]){
    for(let i=0;i<w;i+=2){
      const a=i/w;
      const dy=Math.max(1,Math.floor(Math.sin(a*Math.PI)*(h+5*Math.sin(i*.12)+2*Math.cos(i*.29))+rand(2)));
      box(x+i,y-dy,2,dy+2,'#a94e6b');
      box(x+i,y-dy*.42,2,dy*.42+2,'#ed7168');
      box(x+i,y,2,1+rand(3),'#ffad6c');
    }
    box(x-17,y+4,w+28,1,'#ffc776');
  }
  for(let i=0;i<10;i++){
    const x=320+rand(110),y=45+rand(56),s=2+rand(4);
    line(x,y,x+s,y+2,ink);line(x+s,y+2,x+2*s,y-1,ink);
  }
  function pine(x,y,h,c,light){
    box(x-1,y-h,2,h,c);
    for(let i=0;i<h*.89;i+=2){
      const r=1+Math.floor((i*.22)*(1-.36*((i*5/h)%1)))+rand(3);
      box(x-r,y-h+i,2*r,2,c);
      if(light&&rand(3))box(x-r,y-h+i,1+rand(3),2,light);
    }
  }
  // Cumes escalonados em planos sucessivos.
  function ridge(points,c,lit,trees){
    let noise=0;
    for(let k=1;k<points.length;k++){
      const [x,y]=points[k-1],[u,v]=points[k];
      for(let i=x;i<u;i++){
        noise=noise*.91+(rand(5)-2)*.6;
        const z=Math.floor(y+(v-y)*(i-x)/(u-x)+noise);
        box(i,z,1,360-z,c);
        if((v>y)===(i<440))box(i,z,1,rand(3)+3+Math.round(Math.sin(i*.16)*3),lit);
        if(trees&&rand(4)===0)pine(i,z+4,5+rand(trees),c);
      }
    }
  }
  ridge([[0,109],[92,91],[185,149],[289,113],[357,167],[395,142],[440,169],[555,102],[640,145]],'#a35471','#db766c');
  ridge([[0,165],[124,117],[282,171],[339,146],[411,189],[511,154],[590,173],[640,133]],'#644364','#8e516d');
  ridge([[0,135],[126,179],[288,157],[386,211],[459,198],[527,181],[640,158]],'#41405e','#544262',9);
  ridge([[0,150],[225,193],[388,226],[499,211],[640,182]],'#25354a','#354156',17);
  // A linha de trem desaparece na passagem entre as árvores.
  for(let i=0;i<180;i++){
    const x=rand(640),h=(x>355&&x<435)?rand(15):rand(46)+10;
    pine(x,231+rand(14),h,'#193142','#344151');
  }
  box(0,240,640,120,'#273144');
  for(let i=0;i<2200;i++)box(rand(640),240+rand(120),2+rand(15),1+rand(2),pick(['#43354a','#372f40','#263045','#1c2a3c']));
  const rails=y=>[390-(y-233)*.65,3+(y-233)*.52];
  for(let y=233;y<360;y++){
    const [x,w]=rails(y);
    box(x-w*1.4,y,2.8*w,1,'#634154');
    for(let j=0;j<8;j++)box(x-w*1.25+rand(2.5*w),y,1+rand(3),1,'#422f40');
    if((Math.log(y-218)*10)%1<.54)box(x-1.24*w,y,2.48*w,1,'#241f31');
    for(const s of [-1,1]){
      box(x+s*w-2,y,2+w*.1,1,ink);
      box(x+s*w,y,1+w*.04,1,'#fcaa69');
    }
  }
  for(const x of [11,61,145,237,601,625,648])pine(x,254+rand(45),100+rand(113),fir,'#394355');
  // Torre de retransmissão, estais e luzes de sinalização.
  const tx=523;
  for(const s of [-1,1]){
    line(tx,78,tx+s*86,226,'#3c2a3f');
    line(tx+s*3,57,tx+s*19,227,ink,3);
    for(let i=0;i<11;i++){
      const y=59+i*15,w=4+i*1.4;
      line(tx-s*w,y,tx+s*(w+1.4),y+15,fir,2);
      line(tx-w,y,tx+w+2,y,ink);
    }
  }
  box(tx,24,2,69,ink);
  for(const y of [51,91,138]){
    box(tx-16,y,34,4,ink);
    box(tx-16,y-4,34,1,ink);
    for(let j=-16;j<=17;j+=5)box(tx+j,y-4,1,4,ink);
    for(const dx of [-12,11])box(tx+dx,y-19,3,16,ink);
  }
  for(const [x,y] of [[524,23],[509,90],[539,90],[509,137],[539,137]]){
    disk(x,y,10,'#ff294d27');disk(x,y,6,'#ff3b4845');
    box(x-2,y-2,5,5,'#ff4052');box(x-1,y-1,3,3,'#fff1bf');
  }
  // Oficina, plataforma e janelas de luz quente.
  box(435,210,151,53,ink);
  box(439,217,140,40,'#563444');
  for(let y=218;y<258;y+=5)box(439,y,140,2,'#392839');
  box(563,167,10,36,ink);box(561,167,14,4,'#542e39');
  for(let i=0;i<28;i++){
    box(443-i,187+i,125+i*2,1,i%6===0?'#473145':'#25243a');
    box(443-i,187+i,4,1,'#ef854b');
  }
  box(440,186,130,2,'#ec8653');box(413,214,185,5,ink);
  box(423,219,164,2,'#b56044');
  for(const x of [446,473,541]){
    disk(x+11,234,22,'#ff92211c');
    box(x,225,23,20,ink);box(x+2,227,19,16,'#ff8f3e');box(x+2,227,19,9,gold);
    box(x+10,225,2,20,'#623034');box(x,235,22,2,'#623034');
  }
  box(501,224,30,37,ink);box(504,226,24,34,'#ffc36a');
  box(516,226,12,34,'#74373a');box(518,232,7,10,'#ff9341');
  for(const x of [429,497,578])box(x,217,4,47,ink);
  box(412,260,195,5,ink);box(414,260,189,1,'#bf7150');
  for(let i=0;i<4;i++)box(498-i*3,262+i*3,34+i*5,2,'#935248');
  for(let i=0;i<13;i++)box(499-i*2+rand(21),275+rand(17),4+rand(18),1,'#b56643');
  for(const [x,y,h] of [[377,238,19],[358,247,31],[328,262,52],[276,289,83],[167,339,127]]){
    box(x-1,y-h,3,h,ink);box(x-8,y-h+4,18,2,ink);
    if(x===377)continue;
    for(let j=-6;j<=7;j+=6)box(x+j,y-h+1,2,5,ink);
    const [x2,y2,h2]=x===358?[377,238,19]:x===328?[358,247,31]:x===276?[328,262,52]:[276,289,83];
    for(let i=0;i<x2-x;i++){
      const t=i/(x2-x);
      box(x+i,4+(y-h)*(1-t)+(y2-h2)*t+Math.sin(t*Math.PI)*(x2-x)*.13,1,1,ink);
    }
  }
  function walker(x,y,s){
    const r=(u,v,w,h,c=ink)=>box(x+u*s,y+v*s,w*s,h*s,c);
    r(-4,-16,9,10);r(-5,-22,7,7);r(-4,-23,5,1);
    r(-6,-20,2,4);r(-4,-7,3,7);r(2,-7,3,6);r(4,-3,3,3);
    r(-9,-14,8,3);r(-11,-15,3,3);r(4,-14,3,8);
    r(-5,-19,1,1,'#ff663f');r(-2,-19,1,1,'#ff663f');
    r(-5,-22,1,2,'#be5741');r(-4,-23,4,1,'#dc7044');
  }
  for(const [x,y,s] of [[440,267,1],[469,283,1.35],[406,300,1.75],[558,311,2.65],[615,344,3.4]])walker(x,y,s);
  for(let x=0;x<640;x++){
    const edge=x<232?x/232:x>398?(640-x)/242:1;
    const y=308+Math.round(edge*58+Math.sin(x*.065)*5)-rand(9);
    box(x,y,1,65,ink);
    if(!rand(3))line(x,y,x+rand(11)-5,y-rand(17),ink,2);
  }
};
