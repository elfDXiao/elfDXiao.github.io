// Run with node kitchen-selector/test/catalog.cjs. No network or DOM.
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path');
global.window = global;
require('../data/products.js');
require('../data/planning.js');
require('../js/planning.js');
require('../js/checks.js');
require('../js/price.js');
require('../js/quote.js');
const { configure, reset, select, total, csv } = Kitchen;
const model = (opts = {}) => configure({ ...reset(opts.layout), ...opts });
const sum = (opts) => total(model(opts)).ex;
const find = (m, id) => m.groups.find((g) => g.id === id);
const images = new Set();
function validate(m) {
  for (const group of m.groups) {
    assert(!group.chosen.disabled);
    for (const o of group.list) {
      assert.ok(Number.isInteger(o.value), group.id + o.id);
      if (o.img) images.add(o.img);
    }
  }
  for (const items of Object.values(m.custom)) {
    assert.equal(new Set(items.map((o) => o.id)).size, items.length);
    for (const o of items) {
      assert.ok(Number.isInteger(o.value), o.id);
      images.add(o.img);
      if (o.picture) images.add(o.picture);
    }
  }
  for (const line of m.lines) assert(Number.isInteger(line.amount));
}
assert.equal(STEDIA.rows.length, 57);
assert.equal(STEDIA.doors.length, 44);
assert.equal(
  STEDIA.storage.reduce((n, o) => n + o.widths.length * 5, 0),
  565,
);
let count = 0;
for (const r of STEDIA.rows)
  for (let i = 0; i < 5; i++) {
    const opts = {
      layout: r.layout,
      plan: r.plan,
      depth: String(r.depth),
      width: String(r.width),
      grade: String(i + 1),
    };
    const x = model(opts);
    assert.equal(total(x).unknown.length, 0);
    assert.equal(total(x).ex, r.prices[i]);
    assert.equal(x.r, r);
    validate(x);
    for (const [key, amt] of Object.entries(r.top)) {
      const variant = model({ ...opts, top: key });
      validate(variant);
      assert.equal(total(variant).ex, r.prices[i] + amt);
      count++;
    }
  }
for (const door of STEDIA.doors) {
  const state = reset();
  select(state, 'grade', String(door.grade));
  const view = select(state, 'door', door.id);
  assert.deepEqual(
    find(view, 'handle').list.map((o) => o.id),
    door.handles,
  );
  validate(view);
}
for (const [page, price] of [
  [80, 1317000],
  [82, 910000],
  [83, 1424000],
  [86, 1858000],
  [90, 1696000],
  [91, 1253000],
  [96, 1652000],
  [97, 1956000],
  [98, 1845000],
]) {
  const r = STEDIA.rows.find((x) => x.page === page);
  assert.equal(sum({ layout: r.layout, plan: r.plan }), price, 'PDF ' + page);
}
assert.equal(sum({ layout: 'l', leg: '180', top: 'c' }), 1845000 + 40000 - 116000 - 3000);
assert.equal(sum({ layout: 'l', leg: '180', top: 'k' }), 1845000 + 40000 + 664000 + 8000);
assert.equal(sum({ layout: 'flat', depth: '80', top: 'v' }), 1723000 + 322000);
assert.equal(
  sum({ layout: 'dual', kg: '1', counter: 'k', screen: 'off' }),
  1696000 + 420000 + 429000 - 46000,
);
assert.equal(
  sum({ layout: 'dual', plan: 'c', top: 'h', side: '4', screen: 'highB' }),
  1253000 + 57000 - 13000 + 138000,
);
assert.equal(sum({ layout: 'pair', dish: 'std', top: 'c', hot: 'c' }), 1652000 + 161000 - 56000 - 55000);
assert.equal(
  sum({ layout: 'isle', width: '274.5', depth: '80', top: 'k', hot: 'p' }),
  911000 + 1416000 + 490000 + 56000,
);
assert.equal(
  sum({ dish: 'std', tap: 'sensor', region: 'cold', heat: 'ih3', hood: 'deep', wall: 'none' }),
  1317000 + 138000 + 59000 + 176000 - 27000 - 49000,
);
assert.equal(sum({ plan: 's', tap: 'efine', heat: 'FSS', hood: 'wash' }), 1424000);
assert.equal(sum({ tap: 'hands', heat: 'none' }), 1317000 + 153000 - 188000);
// PDF 130. Check the auto trap in W750 even before loading the cabinet editor.
for (const region of ['normal', 'cold']) {
  for (const [layout, plan] of [['i', 'a'], ['i', 's'], ['l', 'a']]) {
    const config = { layout, plan, width: '180', region };
    const m = model({ ...config, tap: 'hands' });
    assert.ok(find(m, 'tap').list.find((o) => o.id === 'hands').disabled);
    assert.equal(total(m).ex, sum(config));
    const wider = m.custom.floor.find((o) => o.img === 'sink' && o.width === 90);
    const edited = model({ ...config, floor: [wider.id], tap: 'hands' });
    assert.equal(find(edited, 'tap').chosen.id, 'hands');
    const restored = model({ ...config, floor: [...m.schedule], tap: 'hands' });
    assert.equal(find(restored, 'tap').chosen.id, find(m, 'tap').chosen.id);
    assert.equal(find(model({ ...config, width: '195', tap: 'hands' }), 'tap').chosen.id, 'hands');
  }
  for (const overrides of [{ plan: 'c' }, { depth: '60' }]) {
    assert.equal(find(model({ width: '180', region, ...overrides, tap: 'hands' }), 'tap').chosen.id, 'hands');
  }
}
assert.equal(find(model({ layout: 'l', width: '225', dish: 'std' }), 'dish').chosen.id, 'none');
assert.equal(find(model({ top: 'c', sink: 'AE' }), 'sink').chosen.id, 'SA');
assert.equal(find(model({ width: '210' }), 'sink').chosen.id, 'SY');
assert.equal(find(model({ layout: 'dual', depth: '80' }), 'counter'), undefined);
const state = reset(),
  initial = configure(state);
const pantry = initial.custom.extras.find((o) => o.page === 177);
state.extras.push(pantry.id, pantry.id);
assert.equal(total(configure(state)).extra, 864000);
assert.equal(total(select(state, 'grade', '1')).extra, 1516000);
const m = select(state, 'layout', 'dual');
for (const o of find(m, 'counter').list)
  validate(model({ layout: 'dual', counterHeight: 'high', counter: o.id }));
assert.equal(state.extras.length, 0);
assert.equal(total(model(), 0.05).cny, 72435);
assert(csv([['=1+2', 'a"b']]).includes("'=1+2"));
for (const width of ['180', '255', '300']) validate(model({ width, depth: '60' }));
for (const img of images) {
  const file = img.startsWith('#')
    ? 'sinks/sink_' + img.slice(1) + '.jpg'
    : img.startsWith('@')
      ? 'handles/handle_' + img.slice(1) + '.png'
      : 'guide/' + img + '.jpg';
  const full = path.resolve(__dirname, '..', 'assets', file);
  assert(fs.readdirSync(path.dirname(full)).includes(path.basename(full)), full);
}
console.log(
  'PASS: 285 base prices, ' +
    count +
    ' worktop combinations, 44 doors, ' +
    images.size +
    ' referenced images, package & export regressions',
);
for (const width of ['180', '210', '255', '270', '300']) {
  const m = model({ width, depth: '60', dish: 'std', top: 'w' });
  validate(m);
  assert.equal(total(m).base, STEDIA.parts['shallow-' + width][1][4] * 1000);
  assert.equal(total(m).ex, total(m).base);
  assert.deepEqual(
    find(m, 'sink').list.map((o) => o.id),
    width === '255' ? ['SD', 'SB'] : +width > 255 ? ['SB'] : ['SD'],
  );
}
assert.equal(find(model({ layout: 'flat', width: '258', sink: 'SV' }), 'sink').chosen.id, 'SA');
assert.equal(find(model({ top: 'k', sink: 'AE' }), 'sink').chosen.id, 'SA');
assert.equal(find(model({ layout: 'dual', grade: '2', door: 'CJV' }), 'door').chosen.id, 'CFQ');
