// Run with node centro-selector/test.cjs from the website root.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
global.window = global;
for (const file of [
  'data/parts',
  'data/packages',
  'data/doors',
  'js/checks',
  'js/cabinets',
  'js/equipment',
  'js/price',
  'js/quote',
])
  require('./' + file + '.js');
const K = window.Kitchen;
const images = new Set();
const quote = (s) => K.total(K.configure(s)).ex;
const state = (values) => Object.assign(K.reset(), values);
const verify = (m) => {
  for (const a of m.groups) {
    assert(a.list.some((o) => !o.disabled && a.chosen.id === o.id));
    for (const o of a.list) {
      assert(Number.isInteger(o.value), a.id + ' ' + o.id);
      if (o.img) images.add(o.img);
    }
  }
  for (const a of Object.values(m.custom)) for (const o of a) images.add(o.img);
  const x = K.total(m, '0.05');
  assert.equal(x.inc, x.ex + Math.round(x.ex * 0.1));
  assert.equal(x.cny, Math.round(x.inc * 0.05));
};
for (const r of CentroPackages) {
  for (let grade = 0; grade < 7; grade++) {
    const s = state({
      layout: r.layout,
      width: String(r.width),
      depth: String(r.depth),
      leg: String(r.leg),
      plan: r.plan,
      grade: '0' + grade,
      level: r.high ? 'high' : 'low',
    });
    assert.equal(K.configure(s).r, r);
    assert.equal(quote(s), r.base[grade]);
    for (const dish of ['none', 'ZWPM60M19MDU', 'ZWPE45M21JDU']) {
      s.floor = [];
      s.dish = dish;
      const a = K.configure(s);
      verify(a);
      s.floor = a.schedule;
      const b = K.configure(s);
      assert.deepEqual(b.conflicts, []);
      assert(b.spans.every((x) => x.diff === 0));
      assert.equal(K.total(a).ex, K.total(b).ex);
    }
  }
}
// Worked examples in the user manual, PDF pages 56, 57, 62, 74, 79, 86, 87 and 92.
for (const [config, yen] of [
  [{}, 1477000],
  [{ dish: 'ZWPP45M21GDS' }, 1618000],
  [{ tap: 'tapB0' }, 1561000],
  [{ hood: 'ZRS90ACF22MSZ' }, 1600000],
  [{ width: '261', plan: 'jl' }, 1795000],
  [{ layout: 'l', leg: '165' }, 1909000],
  [{ layout: 'flat', width: '258', depth: '98' }, 1977000],
  [{ layout: 'flatl', width: '258', depth: '98', leg: '165' }, 2229000],
  [{ layout: 'pair' }, 1693000],
  [{ layout: 'pairflat', depth: '98' }, 2023000],
  [{ layout: 'pairflat', width: '262.5', depth: '98', plan: 'jl' }, 2917000],
  [{ layout: 'dual', width: '257.5', depth: '98', back: 'open' }, 1797000],
])
  assert.equal(quote(state(config)), yen, JSON.stringify(config));
const a = state({ width: '270', wall: 'none' });
a.floor = K.configure(a).schedule.concat('base-30-std');
a.upper = ['wall-180-70', 'wall-90-70'];
const m = K.configure(a);
assert.deepEqual(
  m.spans.map((b) => b.diff),
  [-300, -900],
);
assert.equal(CentroChecks.correction(m, m.spans[1]).option.width, 90);
assert.equal(
  K.configure(state({ top: 'h', sink: 'AE' })).groups.find((g) => g.id === 'sink').chosen.id,
  'BF',
);
assert(K.configure(state({ handle: 'N' })).lines.some((l) => l.amount === 121000));
assert(K.csv([['=1+1', -400]]).includes("'=1+1"));
for (const id of images) assert(fs.existsSync(path.join(__dirname, 'assets/guide', id + '.jpg')), id);
console.log(
  'CENTRO verified',
  CentroPackages.length * 7,
  'base prices and',
  CentroPackages.length * 21,
  'cabinet layouts',
);
