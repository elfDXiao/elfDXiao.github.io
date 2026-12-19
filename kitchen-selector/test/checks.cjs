// Run with node kitchen-selector/test/checks.cjs
const assert = require('node:assert/strict');
global.window = global;
require('../data/products.js');
require('../data/planning.js');
require('../js/planning.js');
require('../js/checks.js');
require('../js/price.js');
require('../js/quote.js');
const { configure, reset, select, report } = Kitchen;
const { correction } = StediaChecks;
const setup = (layout = 'i', spec = {}) => ({ ...reset(layout), ...spec });
function add(state, key, img, spec = {}) {
  const match = configure(state).custom[key].find(
    (o) => o.img === img && Object.entries(spec).every(([k, v]) => o[k] === v),
  );
  assert.ok(match, JSON.stringify({ key, img, spec }));
  state[key].push(match.id);
  return configure(state);
}
const run = (m, area, side = 'main') => m.spans.find((b) => b.area === area && b.side === side);
const messages = (m) => m.notes.map((n) => n.msg).join(' ');
for (const layout of Object.keys(Kitchen.layouts)) {
  const s = setup(layout);
  assert.equal(configure(s).spans.length, 0);
  assert.equal(configure(s).conflicts.length, 0);
  const m = add(s, 'floor', 'sink', { width: 90 });
  assert.equal(m.spans[0].limit, Number(s.width) * 10);
  assert.match(messages(m), /灶具主柜/);
  assert.match(messages(add(s, 'floor', 'sink', { width: 90 })), /重复/);
}
{
  const s = setup('i', { width: '270', dish: 'std' });
  add(s, 'floor', 'sink', { width: 105 });
  add(s, 'floor', 'cooktop', { width: 90 });
  const m = add(s, 'floor', 'base', { width: 75 });
  assert.equal(run(m, 'floor').diff, -450);
  assert.match(m.conflicts[0].msg, /3150 . 2700 mm，超出 450 mm/);
  const rows = report(m, {}, (v) => v.split('|')[0]);
  assert.match(rows[0][0], /草案/);
  assert.ok(rows.some((r) => r[0].includes('超出 450 mm')));
  const fix = correction(m, m.spans[0]);
  assert.equal(fix.option.width, 30);
  s.floor[fix.index] = fix.option.id;
  assert.equal(configure(s).conflicts.length, 0);
  assert.equal(run(select(s, 'width', '255'), 'floor').diff, -150);
  assert.equal(run(select(s, 'dish', 'none'), 'floor').diff, 300);
}
{
  const s = setup('l');
  add(s, 'floor', 'corner', { second: 75 });
  add(s, 'floor', 'base', { width: 90, place: 'wet' });
  add(s, 'floor', 'sink', { width: 75 });
  let m = add(s, 'floor', 'cooktop', { width: 90 });
  assert.deepEqual(
    m.spans.map((b) => b.diff),
    [0, 0],
  );
  s.floor.shift();
  m = add(s, 'floor', 'corner', { place: 'reverse' });
  assert.deepEqual(
    m.spans.map((b) => b.diff),
    [150, -150],
  );
  assert.deepEqual(
    select(s, 'leg', '180').spans.map((b) => b.diff),
    [150, 0],
  );
  assert.ok(select(s, 'width', '195').custom.floor.every((o) => o.img !== 'corner' || o.type === 1));
}
for (const layout of ['pair', 'isle']) {
  const s = setup(layout, { dish: 'std' });
  add(s, 'floor', 'base', { place: 'hot', width: 90 });
  add(s, 'floor', 'cooktop', { width: 105 });
  const m = add(s, 'floor', 'sink', { width: 90 });
  assert.equal(run(m, 'floor', 'wet').used, 1350 + (layout === 'pair' ? 15 : 45));
  assert.equal(run(m, 'floor', 'hot').diff, -150);
  const u = add(s, 'upper', 'standard', { place: 'hot', width: 90 });
  assert.equal(run(u, 'upper', 'hot').diff, 0);
}
{
  const s = setup('i', { width: '270' });
  const pack = add(s, 'upper', 'standard', { width: 90, height: 70 });
  assert.match(messages(pack), /套餐已含吊柜/);
  assert.equal(run(pack, 'upper').uncertain, true);
  select(s, 'wall', 'none');
  add(s, 'upper', 'standard', { width: 90, height: 70 });
  const m = add(s, 'upper', 'standard', { width: 15, height: 70 });
  assert.equal(run(m, 'upper').diff, -150);
  const fix = correction(m, m.spans[0]);
  assert.equal(fix.option.width, 75);
  assert.equal(fix.option.height, 70);
  assert.equal(run(select(s, 'hood', 'none'), 'upper').uncertain, true);
  s.measures.hood = '750';
  assert.equal(run(configure(s), 'upper').diff, 0);
  const other = add(s, 'upper', 'hand', { place: 'other', width: 75 });
  assert.equal(run(other, 'upper', 'other').limit, null);
  s.measures.other = '700';
  assert.equal(run(configure(s), 'upper', 'other').diff, -50);
  s.measures.other = 'not a number';
  assert.equal(run(configure(s), 'upper', 'other').limit, null);
  s.measures.storage = 1600;
  add(s, 'extras', 's1771', { width: 90 });
  const pantry = add(s, 'extras', 's1771', { width: 90 });
  assert.equal(run(pantry, 'storage', 'storage').diff, -200);
  assert.equal(run(pantry, 'upper').diff, 0);
  assert.deepEqual(select(s, 'layout', 'dual').spans, []);
  assert.deepEqual(s.measures, {});
}
{
  const s = setup('i', { sinkBox: 'outlet' });
  const m = add(s, 'floor', 'sink', { type: 9 });
  assert.match(m.conflicts[0].msg, /平开门/);
  select(s, 'sinkBox', 'none');
  add(s, 'floor', 'cooktop', { width: 60 });
  assert.match(messages(add(s, 'extras', 'drawer')), /没有灶边抽屉/);
  assert.match(messages(add(s, 'extras', 'divider', { width: 30 })), /同宽抽屉柜/);
  select(s, 'wall', 'none');
  assert.match(messages(add(s, 'extras', 'led')), /未选吊柜/);
}
console.log('PASS: 6 layouts, individual runs, fit corrections, accessories and draft export');
