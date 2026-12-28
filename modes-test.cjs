'use strict';
// node modes-test.cjs — simulação isolada, sem DOM nem armazenamento real.
const assert = require('node:assert/strict');
global.window = global;
require('./stages.js');
require('./game.js');
const g = global.game;
const copy = value => JSON.parse(JSON.stringify(value));
const save = () => copy(g.snapshot());

// Uma pausa entre quadros deve preservar até a fração de passo e os próximos spawns.
function roundTrip() {
  const saved = save();
  const times = [0.011, 0.032, 1.21, 4.45, 8.71];
  const resume = () => times.map(dt => {
    g.step(dt);
    return save();
  });
  const expected = resume();
  g.reset();
  assert.equal(g.restore(copy(saved)), true);
  assert.deepEqual(save(), saved);
  assert.deepEqual(resume(), expected);
}

assert.equal(g.mode, 'campaign');
assert.equal(g.restore(null), false);
assert.equal(g.restore({}), false);
const original = stages[1];
for (const mode of ['campaign', 'sandbox', 'survival']) {
  assert.ok(shuffleRoute(1, 2712));
  assert.ok(g.reset(1, mode));
  assert.equal(g.mode, mode);
  assert.ok(g.build(8, 0));
  assert.ok(g.upgrade(8));
  assert.ok(g.deploy(0, 840, 190));
  assert.ok(g.block(...g.path[36]));
  stages[1] = original;
  assert.notDeepEqual(g.path, original.path);
  if (mode === 'sandbox') g.training = 5;
  roundTrip();
  assert.ok(g.start());
  g.step(3.205);
  assert.ok(g.special());
  assert.ok(g.enemies.length && g.shots.length);
  roundTrip();
  const before = save();
  for (const bad of [null, {}, [], {...before,mode:'inválido'}, {...before,cash:-1},
    {...before,path:[]}, {...before,towers:[...before.towers,...before.towers]},
    {...before,pending:-1}, {...before,hero:{...before.hero,cd:20}}]) {
    assert.equal(g.restore(bad), false);
    assert.deepEqual(save(), before, 'Falha na leitura alterou a partida');
  }
}
console.log('Continuidade de rota, herói, defesa, economia e simulação nos três modos OK');

g.reset(2, 'sandbox');
for (const n of [5, 1, 3, 2, 4, 5]) {
  g.training = n;
  assert.ok(g.start());
  assert.equal(g.wave, n);
  g.step(180);
  assert.equal(g.state, 'ready');
  assert.ok(g.hp > 0);
}
assert.ok(g.build(0, 2));
assert.ok(g.upgrade(0));
assert.ok(g.upgrade(0, 1));
assert.ok(g.sell(0));
assert.ok(g.block(...g.path[30]));
assert.equal(g.cash, 99999);
console.log('Sandbox sem derrota, ondas repetíveis e créditos ilimitados OK');

g.reset(0, 'survival');
assert.ok(g.start());
g.step(180);
assert.equal(g.state, 'lost');
g.reset(0, 'survival');
// Reserva artificial para isolar o escalonamento do balanceamento econômico.
g.hp = 100000;
let previousHP = 0;
for (let n = 1; n <= 11; n++) {
  assert.ok(g.start());
  assert.equal(g.wave, n);
  let boss = false;
  let commonHP = 0;
  for (let frame = 0; frame < 1800 && g.state === 'running'; frame++) {
    g.step(.1);
    boss ||= g.enemies.some(e => e.boss);
    commonHP ||= g.enemies.find(e => e.kind === 0)?.maxHp || 0;
  }
  assert.ok(commonHP > previousHP, 'Vida dos comuns deve subir no nível ' + n);
  previousHP = commonHP;
  assert.equal(boss, n % 5 === 0, 'Chefe no nível ' + n);
  assert.equal(g.state, 'ready');
}
g.reset();
assert.deepEqual([g.mode,g.wave,g.state,g.hp,g.cash], ['campaign',0,'ready',10,200]);
console.log('Sobrevivente até nível 11, chefes, derrota e reinício OK');
