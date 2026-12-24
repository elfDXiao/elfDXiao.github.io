const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('./catalog.js');
const imgs = new Set(fs.readdirSync(path.join(__dirname, 'img')));
const image = (key) => {
  if (key) assert(imgs.has(key + '.webp'), key);
};
const state = (v = {}, i = -1) => ({ ...C.defaults(i), ...v });
const get = (m, key) => m.groups.find((g) => g.key === key);
let count = 0;
// Independent P16 boundaries, including the wider last depth band.
for (const ct of [0, 1]) {
  const ends = ct
    ? [1200, 1300, 1400, 1500, 1600, 1700, 1875]
    : [900, 925, 1000, 1100, 1200, 1300, 1400, 1500, 1600, 1700, 1875];
  for (const w of C.widths)
    for (const d of C.depths) {
      const price = C.base(w, d, ct);
      if (ct && d < 1175) {
        assert.equal(price, null);
        continue;
      }
      const du = ends.find((v) => v >= d);
      const wu = [800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1600, 1700, 1800, 1850].find((v) => v >= w);
      assert.equal(price, C.base(wu, du, ct));
      const m = C.configure(state({ w, d, ct }));
      assert.equal(m.total, price);
      assert(Number.isInteger(price) && price > 0);
      count++;
    }
}
assert.equal(count, 3330);
assert.equal(C.base(1850, 1875, 1), 648700);
assert.equal(C.base(1850, 1875, 0), 639700);
assert.equal(C.base(750, 775, 0), 366700);
assert.equal(C.base(751, 775, 0), null);
assert.equal(C.base(750, 1175, 1), 397700);
assert.equal(C.base(875, 1250, 0), 408700);
for (const name of ['custom', 'install', 'size', 'base0', 'base1', 'h0', 'h1']) image(name);
let runs = 0;
for (let i = 0; i < 5; i++) {
  image('plan' + i);
  image('detail' + i);
  const x = state({}, i);
  const m = C.configure(x);
  assert.deepEqual(m.changed, []);
  assert.equal(m.total, [783800, 851600, 647000, 417000, 505200][i]);
  for (const g of m.groups) {
    for (const a of g.options) {
      image(a.img);
      assert(Number.isFinite(a.price), g.key);
      if (a.disabled) continue;
      const y = { ...x, [g.key]: g.key === 'extras' ? [a.id] : a.id };
      const result = C.configure(y);
      if (g.key !== 'extras') assert.equal(y[g.key], a.id);
      assert.equal(result.total, C.configure(y).total);
      assert(Number.isInteger(result.total));
      for (const r of result.rows) image(r.img);
      runs++;
    }
  }
}
for (const [key, id] of [
  ['h', 0],
  ['ct', 1],
  ['d', 1025],
]) {
  const x = state({ [key]: id }, 1);
  C.configure(x);
  assert.notEqual(x.tap, 5);
}
const x = state({ d: 1450 }, 1);
C.configure(x);
assert.notEqual(x.door, 4);
assert.equal(x.tap, 5);
assert(!get(C.configure(x), 'hook'));
assert(get(C.configure(x), 'mirror').options[1].disabled);
const y = state({ wall: 0, around: 20, design: 2, air: 10 });
C.configure(y);
assert.equal(y.around, 1);
assert.equal(y.air, 0);
assert.equal(C.configure(state({ hook: 1 })).total, 411700);
assert.equal(C.configure(state({ w: 1525, d: 1200, light: 1 })).total, C.base(1525, 1200, 0) - 5500);
console.log(count, 'size/counter combinations,', runs, 'option changes, 5 editable plans verified');
