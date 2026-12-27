(() => {
  'use strict';
  const path = [[-30,160],[300,160],[300,420],[640,420],[640,185],[895,185],[895,320]];
  const pads = [[145,75],[170,250],[405,195],[195,390],[405,505],[520,330],[620,510],[540,120],[740,285],[775,95],[780,435]];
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
    {order:'20110202110122010120112022', hp:160, gap:0.72}
  ];
  const tick = 1/60;
  let elapsed, pending, spawnTime;
  const g = window.game = {path, pads, types, reset, start, build, sell, upgrade, step};

  function reset() {
    Object.assign(g, {state:'ready', hp:10, cash:200, kills:0, wave:0, towers:[], enemies:[], shots:[]});
    elapsed = pending = spawnTime = 0;
  }

  function start() {
    if (g.state !== 'ready') return false;
    g.state = 'running';
    g.wave++;
    elapsed = pending = spawnTime = 0;
    return true;
  }

  function allowed(pad) {
    return (g.state === 'ready' || g.state === 'running') && Number.isInteger(pad) && !!pads[pad];
  }

  function build(pad, type) {
    if (!allowed(pad) || !Number.isInteger(type) || !types[type] || g.towers.some(t => t.pad === pad)) return false;
    const stats = types[type];
    if (stats.cost > g.cash) return false;
    g.cash -= stats.cost;
    g.towers.push({...stats, pad, type, level:1, angle:0, cooldown:0,
      upgradeCost:Math.round(stats.cost * 0.75), sellValue:Math.floor(stats.cost * 0.7)});
    return true;
  }

  function upgrade(pad) {
    const t = g.towers.find(t => t.pad === pad);
    if (!allowed(pad) || !t || !t.upgradeCost || t.upgradeCost > g.cash) return false;
    g.cash -= t.upgradeCost;
    t.sellValue += Math.floor(t.upgradeCost * 0.7);
    t.level++;
    t.damage = Math.round(t.damage * 1.58);
    t.range += 12;
    t.upgradeCost = t.level === 3 ? 0 : Math.round(t.cost * 1.2);
    return true;
  }

  function sell(pad) {
    const index = g.towers.findIndex(t => t.pad === pad);
    if (!allowed(pad) || index < 0) return false;
    g.cash += g.towers.splice(index, 1)[0].sellValue;
    return true;
  }

  function move(e) {
    let stride = e.speed * tick * (e.slow > 0 ? 0.47 : 1);
    e.slow = Math.max(0, e.slow - tick);
    e.progress += stride;
    while (e.next < path.length) {
      const [x,y] = path[e.next];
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
    g.hp = Math.max(0, g.hp - (e.kind === 2 ? 3 : 1));
  }

  function fire(t) {
    t.cooldown = Math.max(0, t.cooldown - tick);
    const [x,y] = pads[t.pad];
    let target;
    for (const e of g.enemies) {
      if (e.hp <= 0 || Math.hypot(e.x-x,e.y-y) > t.range) continue;
      if (!target || e.progress > target.progress) target = e;
    }
    if (!target) return;
    t.angle = Math.atan2(target.y-y,target.x-x);
    if (t.cooldown > 1e-9) return;
    t.cooldown = 1/t.rate;
    g.shots.push({x,y,tx:target.x,ty:target.y,type:t.type,life:0.15});
    const radius = [0,55,82][t.type];
    for (const e of g.enemies) {
      if (e.hp <= 0 || (e !== target && (!radius || Math.hypot(e.x-target.x,e.y-target.y) > radius))) continue;
      if (t.type === 1) e.slow = 1.5;
      e.hp -= t.damage;
      if (e.hp <= 0) {
        g.cash += [7,6,15][e.kind];
        g.kills++;
      }
    }
  }

  function simulate() {
    const wave = waves[g.wave-1];
    spawnTime -= tick;
    if (pending < wave.order.length && spawnTime <= 0) {
      const kind = Number(wave.order[pending++]);
      const hp = Math.round(wave.hp * [1,0.63,2.5][kind]);
      g.enemies.push({x:path[0][0], y:path[0][1], next:1, progress:0, kind, hp, maxHp:hp,
        speed:[68,112,50][kind], slow:0, angle:0});
      spawnTime += wave.gap;
    }
    g.shots = g.shots.filter(s => (s.life -= tick) > 0);
    g.enemies.forEach(move);
    g.enemies = g.enemies.filter(e => e.next < path.length);
    if (!g.hp) {
      g.state = 'lost';
      g.shots = [];
      return;
    }
    g.towers.forEach(fire);
    g.enemies = g.enemies.filter(e => e.hp > 0);
    if (!g.enemies.length && pending === wave.order.length) {
      g.state = g.wave === waves.length ? 'won' : 'ready';
      if (g.state === 'ready') g.cash += 40;
      g.shots = [];
      for (const t of g.towers) t.cooldown = 0;
    }
  }

  function step(dt) {
    if (g.state !== 'running' || !Number.isFinite(dt) || dt <= 0) return;
    elapsed += dt;
    while (elapsed + 1e-10 >= tick && g.state === 'running') {
      elapsed -= tick;
      simulate();
    }
  }
  reset();
})();
