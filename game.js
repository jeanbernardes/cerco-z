(() => {
  'use strict';
  const types = [
    {name:'Sentinela', cost:80, range:165, damage:11, rate:2.5},
    {name:'Gelo', cost:100, range:160, damage:12, rate:1.4},
    {name:'Morteiro', cost:140, range:200, damage:42, rate:0.72}
  ];
  // 0 comum, 1 corredor, 2 bruto. Intervalos em segundos.
  const waves = [
    {order:'0000000000', hp:44, gap:1.15},
    {order:'00100110001011', hp:68, gap:1},
    {order:'000210010200011020', hp:95, gap:0.9},
    {order:'1012001102011020102112', hp:125, gap:0.8},
    {order:'201102021101232010120112022', hp:160, gap:0.72}
  ];
  const tick = 1/60;
  let elapsed, pending, spawnTime;
  const bosses = ['Carniceiro','Blindado','Arauto'];
  const modes = ['campaign','sandbox','survival'];
  const g = window.game = {types, reset, start, build, sell, upgrade, step, deploy, special, block, snapshot, restore};

  function reset(stage=0,mode='campaign') {
    if (!Number.isInteger(stage) || stage<0 || stage>=bosses.length || !modes.includes(mode)) return false;
    const layout = window.stages[stage];
    Object.assign(g, {stage, bossName:bosses[stage], path:layout.path, pads:layout.pads,
      hero:null, blocks:[]});
    Object.assign(g, {state:'ready', mode, training:1, hp:10, cash:mode==='sandbox'?99999:200, kills:0, wave:0, towers:[], enemies:[], shots:[]});
    elapsed = pending = spawnTime = 0;
    return true;
  }

  function start() {
    if (g.state !== 'ready') return false;
    if (g.mode==='sandbox' && (!Number.isInteger(g.training) || !waves[g.training-1])) return false;
    g.state = 'running';
    g.wave = g.mode==='sandbox'?g.training:g.wave+1;
    elapsed = pending = spawnTime = 0;
    return true;
  }

  function active() {
    return g.state === 'ready' || g.state === 'running';
  }

  function onMap(x,y) {
    return active() && Number.isFinite(x) && Number.isFinite(y) && x>=0 && x<=1000 && y>=0 && y<=600;
  }

  function deploy(id,x,y) {
    if (!onMap(x,y) || (id!==0 && id!==1) || (g.hero && g.hero.id!==id)) return false;
    if (!g.hero) {
      const stats = id ? {type:2, damage:25, rate:0.8, range:140} : {type:0, damage:14, rate:1.75, range:185};
      g.hero = {...stats,id,cd:0,angle:0,cooldown:0};
    }
    Object.assign(g.hero,{x,y});
    return true;
  }

  function special() {
    const h = g.hero;
    if (g.state!=='running' || !h || h.cd>0) return false;
    const targets = g.enemies.filter(e=>e.x>=0 && e.y>=0 && e.x<=1000 && e.y<=600);
    if (!targets.length) return false;
    const score = e => h.id===0 ? e.hp : targets.filter(b=>Math.hypot(b.x-e.x,b.y-e.y)<=120).length;
    const target = targets.reduce((a,b)=>score(a)>=score(b)?a:b);
    h.angle = Math.atan2(target.y-h.y,target.x-h.x);
    h.cd = 16;
    strike(h,target,h.id ? 145 : 300,h.id ? 120 : 0);
    g.enemies = g.enemies.filter(e=>e.hp>0);
    return true;
  }

  // Projeta o clique no trecho mais próximo e guarda o avanço ao longo da rota.
  function block(x,y) {
    if (!onMap(x,y) || g.cash<60) return false;
    let best=Infinity, progress=0, slot;
    for (let i=1;i<g.path.length;i++) {
      const [a,b]=g.path[i-1], [u,v]=g.path[i];
      const dx=u-a,dy=v-b,len=Math.hypot(dx,dy);
      if (!len) continue;
      const f=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(len*len)));
      const px=a+dx*f, py=b+dy*f, d=Math.hypot(px-x,py-y);
      if (d<best) {
        slot={x:px,y:py,progress:progress+len*f,angle:Math.atan2(dy,dx)};
        best=d;
      }
      progress+=len;
    }
    if (best>52 || slot.x<26 || slot.x>974 || slot.y<26 || slot.y>574 ||
        progress-slot.progress<70 || g.blocks.some(b=>Math.hypot(b.x-slot.x,b.y-slot.y)<72)) return false;
    g.blocks.push({...slot,hp:120,maxHp:120,type:0,damage:7,rate:1.6,range:100,cooldown:0});
    if (g.mode!=='sandbox') g.cash-=60;
    return true;
  }

  function allowed(pad) {
    return active() && Number.isInteger(pad) && !!g.pads[pad];
  }

  function build(pad, type) {
    if (!allowed(pad) || !Number.isInteger(type) || !types[type] || g.towers.some(t => t.pad === pad)) return false;
    const stats = types[type];
    if (stats.cost > g.cash) return false;
    if (g.mode!=='sandbox') g.cash -= stats.cost;
    g.towers.push({...stats, pad, type, level:1, angle:0, cooldown:0,
      upgradeCost:Math.round(stats.cost * 0.75), sellValue:Math.floor(stats.cost * 0.7)});
    return true;
  }

  function upgrade(pad,branch=0) {
    const t = g.towers.find(t => t.pad === pad);
    if (branch!==0 && branch!==1) return false;
    if (!allowed(pad) || !t || !t.upgradeCost || t.upgradeCost > g.cash) return false;
    if (g.mode!=='sandbox') g.cash -= t.upgradeCost;
    t.sellValue += Math.floor(t.upgradeCost * 0.7);
    t.level++;
    if (t.level===3) {
      t.branch=branch;
      if (branch===1) t.rate*=1.75;
      else t.damage=Math.round(t.damage*1.85);
    } else t.damage = Math.round(t.damage * 1.58);
    t.range += 12;
    t.upgradeCost = t.level === 3 ? 0 : Math.round(t.cost * 1.2);
    return true;
  }

  function sell(pad) {
    const index = g.towers.findIndex(t => t.pad === pad);
    if (!allowed(pad) || index < 0) return false;
    const [sold]=g.towers.splice(index, 1);
    if (g.mode!=='sandbox') g.cash += sold.sellValue;
    return true;
  }

  function move(e,rally) {
    const boost = e.boss && e.power>0 && g.stage===0 ? 2.4 : rally ? 1.5 : 1;
    let stride = e.speed * tick * boost * (e.slow > 0 ? 0.47 : 1);
    e.slow = Math.max(0, e.slow - tick);
    for (const b of g.blocks) {
      const gap=b.progress-e.progress;
      if (b.hp<=0 || gap<0 || gap>22+stride) continue;
      stride=Math.max(0,gap-22);
      b.hp-=[10,8,24,55][e.kind]*tick;
      break;
    }
    e.progress += stride;
    while (e.next < g.path.length) {
      const [x,y] = g.path[e.next];
      const distance = Math.hypot(x-e.x,y-e.y);
      e.angle = Math.atan2(y-e.y,x-e.x);
      if (stride < distance) {
        e.x += (x-e.x) * stride / distance;
        e.y += (y-e.y) * stride / distance;
        return;
      }
      stride -= distance;
      e.x = x;
      e.y = y;
      e.next++;
    }
    if (g.mode!=='sandbox') g.hp = Math.max(0, g.hp - [1,1,3,10][e.kind]);
  }

  function fire(t) {
    t.cooldown = Math.max(0, t.cooldown - tick);
    const [x,y] = g.pads[t.pad] ?? [t.x,t.y];
    let target;
    for (const e of g.enemies) {
      if (e.hp <= 0 || Math.hypot(e.x-x,e.y-y) > t.range) continue;
      if (!target || e.progress > target.progress) target = e;
    }
    if (!target) return;
    if (t.maxHp) t.aim = Math.atan2(target.y-y,target.x-x);
    else t.angle = Math.atan2(target.y-y,target.x-x);
    if (t.cooldown > 1e-9) return;
    t.cooldown = 1/t.rate;
    strike(t,target,t.damage,[0,55,82][t.type]);
  }

  function strike(t,target,damage,radius) {
    const [x,y] = g.pads[t.pad] ?? [t.x,t.y];
    g.shots.push({x,y,tx:target.x,ty:target.y,type:t.type,life:0.15,radius});
    for (const e of g.enemies) {
      if (e.hp <= 0 || (e !== target && (!radius || Math.hypot(e.x-target.x,e.y-target.y) > radius))) continue;
      if (t.type === 1) e.slow = 1.5;
      e.hp -= e.boss && g.stage===1 && e.power>0 ? Math.ceil(damage*0.35) : damage;
      if (e.hp <= 0) {
        if (g.mode!=='sandbox') g.cash += [7,6,15,60][e.kind];
        g.kills++;
      }
    }
  }

  // Após o nível cinco, a formação mista ganha vida e frequência.
  const lateMob = waves[4].order.replace('3','0');
  function formation(level) {
    if (level<=5) return waves[level-1];
    const extra=level-5;
    return {order:level%5===0?waves[4].order:lateMob, hp:160+32*extra,
      gap:Math.max(.28,.72-.022*extra)};
  }

  function simulate() {
    const wave = formation(g.wave);
    spawnTime -= tick;
    if (pending < wave.order.length && spawnTime <= 0) {
      const kind = Number(wave.order[pending++]);
      const hp = kind===3 ? Math.round([980,1750,1950][g.stage]*(wave.hp/160)) : Math.round(wave.hp * [1,0.63,2.5][kind]*(1+0.24*g.stage));
      g.enemies.push({x:g.path[0][0], y:g.path[0][1], next:1, progress:0, kind, hp, maxHp:hp,
        speed:[68,112,50,43][kind], slow:0, angle:0,boss:kind===3,power:0,charge:4});
      spawnTime += wave.gap;
    }
    g.shots = g.shots.filter(s => (s.life -= tick) > 0);
    const boss=g.enemies.find(e=>e.boss);
    if (boss) {
      boss.power=Math.max(0,boss.power-tick);
      boss.charge-=tick;
      if (boss.charge<=0) {
        boss.power=[1.5,2.5,3][g.stage];
        boss.charge=7;
      }
    }
    const rally=g.stage===2 && boss?.power>0;
    for (const e of g.enemies) move(e,rally);
    g.blocks=g.blocks.filter(b=>b.hp>0);
    g.enemies = g.enemies.filter(e => e.next < g.path.length);
    if (!g.hp) {
      g.state = 'lost';
      g.shots = [];
      return;
    }
    g.towers.forEach(fire);
    g.blocks.forEach(fire);
    if (g.hero) {
      g.hero.cd=Math.max(0,g.hero.cd-tick);
      fire(g.hero);
    }
    g.enemies = g.enemies.filter(e => e.hp > 0);
    if (!g.enemies.length && pending === wave.order.length) {
      g.state = g.mode==='campaign' && g.wave === waves.length ? 'won' : 'ready';
      if (g.state === 'ready' && g.mode!=='sandbox') g.cash += 40;
      g.shots = [];
      for (const t of g.towers) t.cooldown = 0;
      for (const b of g.blocks) b.cooldown = 0;
      if (g.hero) g.hero.cooldown=0;
    }
  }

  // O relógio e o cursor da formação são parte do estado determinístico.
  const fields=['mode','stage','path','pads','state','wave','training','hp','cash','kills',
    'towers','enemies','blocks','shots','hero'];
  function snapshot(){
    const data={version:1,elapsed,pending,spawnTime};
    for(const key of fields)data[key]=g[key];
    return JSON.parse(JSON.stringify(data));
  }

  function validSave(s){
    const int=(v,min,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
    const range=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
    const point=p=>Array.isArray(p)&&p.length===2&&range(p[0],-30,1000)&&range(p[1],0,600);
    const located=u=>u&&range(u.x,-30,1000)&&range(u.y,0,600)&&Number.isFinite(u.angle);
    const weapon=u=>int(u.type,0,2)&&Number.isFinite(u.angle)&&range(u.cooldown,0,10)&&
      range(u.damage,1,1000)&&range(u.range,1,1000)&&range(u.rate,.1,10);
    const alive=u=>located(u)&&range(u.hp,Number.MIN_VALUE,u.maxHp)&&Number.isFinite(u.maxHp);
    if(!s||s.version!==1||!modes.includes(s.mode)||!int(s.stage,0,2)||
        !['ready','running'].includes(s.state)||!int(s.hp,1,10)||!int(s.cash,0)||!int(s.kills,0)||
        !int(s.training,1,5)||!int(s.wave,s.state==='ready'?0:1,s.mode==='survival'?undefined:5)||
        (s.mode==='sandbox'&&(s.cash!==99999||s.hp!==10))||
        (s.mode==='campaign'&&s.wave===5&&s.state==='ready'))return false;
    if(!Array.isArray(s.path)||s.path.length!==window.stages[s.stage].path.length||!s.path.every(point)||
        s.path.some(([x,y],i)=>i&&Math.hypot(x-s.path[i-1][0],y-s.path[i-1][1])<3)||
        s.path[0][0]!==-30||s.path.at(-1)[0]!==895||s.path.at(-1)[1]!==320||
        !Array.isArray(s.pads)||s.pads.length!==11||!s.pads.every(point)||
        !range(s.elapsed,-1e-9,tick)||!range(s.spawnTime,-180,2)||
        !int(s.pending,0,s.wave?formation(s.wave).order.length:0))return false;
    if(!Array.isArray(s.towers)||s.towers.length>11||!s.towers.every(t=>weapon(t)&&
        int(t.pad,0,10)&&int(t.level,1,3)&&int(t.upgradeCost,0)&&int(t.sellValue,0)&&int(t.cost,1))||
        new Set(s.towers.map(t=>t.pad)).size!==s.towers.length)return false;
    if(s.hero!==null&&!(located(s.hero)&&weapon(s.hero)&&int(s.hero.id,0,1)&&range(s.hero.cd,0,16)))return false;
    if(!Array.isArray(s.blocks)||s.blocks.length>100||!s.blocks.every(b=>alive(b)&&weapon(b)&&Number.isFinite(b.progress)))return false;
    if(!Array.isArray(s.enemies)||s.enemies.length>s.pending||!s.enemies.every(e=>alive(e)&&int(e.kind,0,3)&&
        int(e.next,1,s.path.length-1)&&range(e.speed,1,500)&&Number.isFinite(e.progress)&&
        e.boss===(e.kind===3)&&[e.charge,e.slow,e.power].every(Number.isFinite)))return false;
    return Array.isArray(s.shots)&&s.shots.length<256&&s.shots.every(v=>int(v.type,0,2)&&
      [v.x,v.y,v.tx,v.ty,v.radius,v.life].every(Number.isFinite))&&
      (s.state==='running'||(!s.shots.length&&!s.enemies.length));
  }

  function restore(data){
    let s;
    try{
      s=JSON.parse(JSON.stringify(data));
      if(!validSave(s))return false;
    }catch{return false}
    for(const key of fields)g[key]=s[key];
    g.bossName=bosses[g.stage];
    elapsed=s.elapsed; pending=s.pending; spawnTime=s.spawnTime;
    return true;
  }

  function step(dt) {
    if (g.state !== 'running' || !Number.isFinite(dt) || dt <= 0) return;
    elapsed += dt;
    while (elapsed + 1e-10 >= tick && g.state === 'running') {
      elapsed -= tick;
      simulate();
    }
    if(g.state!=='running')elapsed=0;
  }
  reset();
})();
