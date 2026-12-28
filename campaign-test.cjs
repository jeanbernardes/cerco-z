'use strict';
// Execute com node campaign-test.cjs. A campanha usa somente a API da simulação.
const assert = require('node:assert/strict');
global.window = global;
require('./stages.js');
require('./game.js');
const g = global.game;
assert.equal(stages.length,3);
assert.equal(g.reset(3),false);
assert.equal(g.deploy(2,10,10),false);
assert.equal(g.deploy(0,NaN,1),false);
for(const id of [0,1]){
  g.reset();
  assert.ok(g.deploy(id,750,220));
  assert.equal(g.deploy(1-id,750,220),false);
  assert.equal(g.special(),false);
  g.start();
  g.step(2);
  assert.ok(g.special());
  assert.equal(g.kills,id===0?1:2);
  assert.ok(g.deploy(id,500,240));
  assert.equal(g.hero.cd,16);
  assert.equal(g.special(),false);
  g.step(16.1);
  assert.ok(g.special());
}
g.reset();
assert.equal(g.block(500,20),false);
assert.ok(g.block(200,177));
assert.equal(g.block(202,160),false);
assert.equal(g.cash,140);
const wall=g.blocks[0];
assert.ok(g.path.slice(1).some(([x,y],i)=>{
 const [a,b]=g.path[i];
 return Math.abs(Math.hypot(x-a,y-b)-Math.hypot(wall.x-a,wall.y-b)-Math.hypot(wall.x-x,wall.y-y))<1e-6;
}), 'Barricada fora da estrada');
g.start();
g.step(4);
assert.ok(wall.hp<wall.maxHp && g.enemies[0].hp<g.enemies[0].maxHp);
assert.ok(g.enemies[0].x<wall.x);
g.step(60);
assert.equal(g.blocks.length,0);
for(const branch of [0,1]){
  g.reset();
  g.build(1,0);
  g.upgrade(1);
  g.start();
  g.step(60);
  const t=g.towers[0], {rate,damage}=t;
  assert.equal(g.upgrade(1,2),false);
  assert.ok(g.upgrade(1,branch));
  assert.equal(t.branch,branch);
  assert.equal(t.rate>rate,branch===1);
  assert.equal(t.damage>damage,branch===0);
  assert.equal(g.upgrade(1,1-branch),false);
}
console.log('Heróis, recarga, barricada e especializações OK');
for(const [stage,region] of stages.entries()){
  g.reset(stage);
  assert.deepEqual(g.path,region.path);
  assert.deepEqual(g.pads,region.pads);
  assert.deepEqual([g.wave,g.cash,g.hero,g.blocks.length,g.towers.length],[0,200,null,0,0]);
  g.deploy(0,585,244);
  const queue=[[2,0],[5,0],[3,1],[7,2],[9,0]];
  let bossSeen=false, powerSeen=false;
  for(let wave=1;wave<=5;wave++){
    while(queue.length && g.build(...queue[0]))queue.shift();
    for(const t of g.towers)g.upgrade(t.pad);
    assert.ok(g.start());
    for(let tick=0;g.state==='running' && tick<7200;tick++){
      g.step(1/60);
      const boss=g.enemies.find(e=>e.boss);
      if(boss){
        assert.equal(wave,5);
        assert.equal(boss.kind,3);
        bossSeen=true;
        powerSeen ||= boss.power>0;
        if(!g.hero.cd)g.special();
      }
    }
    assert.equal(g.state,wave===5?'won':'ready',region.name+' onda '+wave);
  }
  assert.ok(bossSeen && powerSeen);
  assert.equal(g.block(100,g.path[0][1]),false);
  assert.equal(g.deploy(0,50,50),false);
  console.log(region.name,g.bossName,g.state,g.hp,'HP',g.kills,'abates');
  g.reset(stage);
  g.start();
  g.step(90);
  assert.equal(g.state,'lost');
  assert.equal(g.hp,0);
}
