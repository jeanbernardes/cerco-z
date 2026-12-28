'use strict';
// Execute com node Games/Cerco/test.cjs. Sem DOM, rede ou temporizadores.
const assert = require('node:assert/strict');
global.window = global;
require('./stages.js');
require('./game.js');
const g = global.game;

function initial() {
  assert.deepEqual([g.state, g.wave, g.hp, g.cash, g.kills], ['ready', 0, 10, 200, 0]);
  for (const list of [g.towers, g.enemies, g.shots]) assert.equal(list.length, 0);
}

function runWave(number) {
  assert.equal(g.state, 'ready');
  g.start();
  assert.equal(g.state, 'running');
  g.start(); // Um segundo clique não pode pular a onda.
  assert.equal(g.wave, number);
  let frames = 0;
  while (g.state === 'running' && frames++ < 180 * 60) {
    g.step(1 / 60);
    assert.ok(g.hp >= 0 && g.cash >= 0);
  }
  assert.notEqual(g.state, 'running', 'Onda sem fim');
  console.log('Onda', number, g.state, 'base', g.hp, 'saldo', g.cash, 'abates', g.kills);
}

function checkEnd(result) {
  assert.equal(g.state, result);
  const snapshot = [g.state, g.wave, g.cash, g.hp, g.kills];
  assert.equal(g.build(0, 0), false);
  g.start();
  g.step(1 / 60);
  assert.deepEqual([g.state, g.wave, g.cash, g.hp, g.kills], snapshot);
  g.reset();
  initial();
}

initial();
assert.equal(g.pads.length, 11);
assert.deepEqual(g.types.map(t => t.cost), [80, 100, 140]);
assert.equal(g.build(-1, 0), false);
assert.equal(g.build(0, g.types.length), false);
g.build(1, 0);
g.build(1, 1); // Ocupado.
g.build(2, 2); // Sem saldo.
assert.equal(g.towers.length, 1);
assert.equal(g.cash, 120);
const { level, upgradeCost } = g.towers[0];
assert.ok(upgradeCost > 0 && upgradeCost <= g.cash);
g.upgrade(1);
assert.equal(g.towers[0].level, level + 1);
assert.equal(g.cash, 120 - upgradeCost);
assert.equal(g.upgrade(1), false); // O segundo upgrade já excede o saldo.
const refund = g.towers[0].sellValue;
assert.ok(refund > 0 && refund <= 80 + upgradeCost);
g.sell(1);
g.sell(1);
assert.equal(g.cash, 120 - upgradeCost + refund);
assert.equal(g.towers.length, 0);
console.log('Economia OK');

// Mesma simulação em taxas de quadros diferentes e com efeito de gelo ativo.
function sample(fps) {
  g.reset();
  g.build(1, 1);
  g.start();
  for (let frame = 0; frame < 3 * fps; frame++) g.step(1 / fps);
  assert.ok(g.enemies.some(e => e.slow > 0));
  return JSON.stringify([g.enemies, g.towers, g.shots, g.cash, g.hp, g.kills]);
}
assert.equal(sample(30), sample(144));
console.log('Gelo e consistência de simulação OK');

g.reset();
g.start();
for (let i = 0; i < 180; i++) g.step(1 / 60);
assert.ok(g.enemies.length > 0);
g.reset();
initial();
for (let n = 1; n <= 5 && g.state === 'ready'; n++) runWave(n);
assert.equal(g.hp, 0);
assert.equal(g.kills, 0);
checkEnd('lost');

// Estratégia reproduzível, somente com os recursos obtidos na partida.
const plan = [[1, 0], [8, 0], [5, 2], [3, 1], [2, 0], [4, 0], [6, 0]];
for (let n = 1; n <= 5; n++) {
  while (plan.length && g.cash >= g.types[plan[0][1]].cost) {
    g.build(...plan.shift());
  }
  for (const t of g.towers) {
    if (t.upgradeCost && t.upgradeCost <= g.cash) g.upgrade(t.pad);
    if (!t.upgradeCost) {
      assert.equal(t.level, 3);
      assert.equal(g.upgrade(t.pad), false);
    }
  }
  runWave(n);
}
assert.ok(g.hp > 0 && g.kills > 0);
checkEnd('won');
console.log('Derrota, vitória e reinício OK');
