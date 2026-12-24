const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path');
const C = require('./catalog');
const assets = new Set(fs.readdirSync(path.join(__dirname, 'img')).map((f) => f.replace('.webp', '')));
function check(x) {
  const c = C.configure(x);
  assert(Number.isSafeInteger(c.total) && c.total > 0);
  for (const g of c.groups) {
    if (g.key !== 'extras')
      assert(
        g.options.some((a) => a.id === x[g.key] && !a.disabled),
        g.key,
      );
    for (const a of g.options) if (a.img) assert(assets.has(a.img), a.img);
  }
  for (const r of c.rows) if (r.img) assert(assets.has(r.img), r.img);
  return c;
}
let sets = 0,
  dims = 0;
assert.equal(C.plans.length, 25);
for (const [i, p] of C.plans.entries()) {
  for (const building of [0, 1]) {
    for (const [size, price] of Object.entries(p.prices[building])) {
      const c = check({ ...C.defaults(i, building), size: +size });
      assert.equal(c.total, price);
      assert.equal(c.size, C.sizes[size]);
      sets++;
    }
  }
}
assert.equal(check({ ...C.defaults(24, 1), size: 6 }).total, 538400);
assert.equal(check({ ...C.defaults(7, 1), size: 2 }).total, 1076000);
assert.equal(check({ ...C.defaults(7), size: 2 }).total, 1073500);
assert.equal(C.base(1450, 1043, 0), 767000);
assert.equal(C.base(1525, 1143, 0), 763000);
assert.equal(C.base(2450, 1868, 0), 1387000);
assert.equal(C.base(2450, 1668, 1, true), 1160000);
assert.equal(C.base(1650, 1168, 1, false), 725500);
assert.equal(C.base(1625, 1168, 1, false), null);
assert.equal(C.base(2175, 1668, 0, false, 1), null);
assert.equal(C.base(1450, 993, 1, true), null);
const custom = (patch) => ({ ...C.defaults(-1), ...patch });
for (const building of [0, 1])
  for (const frp of [0, 1])
    for (const w of C.widths(building))
      for (const d of C.depths(frp)) {
        const x = custom({ w, d, building, frp, ct: frp ? 1 : 0 });
        const c = check(x);
        assert.equal(c.total, C.base(w, d, frp, x.ct === 3, building));
        assert.equal(x.w, w);
        assert.equal(x.d, d);
        dims++;
      }
const spa = custom({ shape: 2, spa: 1, building: 1 });
assert.equal(check(spa).total, 1160500);
spa.d = 1343;
assert(check(spa).changed.includes('浴缸功能|浴槽オプション'));
assert.equal(spa.spa, 0);
const tiny = custom({ frp: 1, w: 1450, d: 968, ct: 1, hand: 3, wall: 28, shape: 3 });
assert.equal(check(tiny).total, 686000);
assert.equal(tiny.hand, 0);
assert.equal(tiny.ct, 3);
assert.equal(tiny.shape, 0);
assert(tiny.wall < 28);
const over = custom({ ct: 3, tap: 4, d: 1443, mirror: 0, door: 3 });
check(over);
assert.equal(over.door, 0);
assert.equal(over.mirror, 5);
assert.equal(
  check(custom({ w: 2050, d: 1593, shape: 3 })).rows.find((r) => r.title.startsWith('浴缸形状')).code,
  '20',
);
const x = custom({
  ct: 3,
  design: 2,
  wall: 28,
  around: 8,
  door: 7,
  finish: 2,
  stop: 1,
  ceiling: 2,
  air: 11,
  extras: [1, 6],
  speaker: 1,
  stereo: 1,
  shelf: 4,
  tiers: 1,
  tv: 2,
});
const quote = check(x);
assert.equal(check(x).total, quote.total);
assert.deepEqual(C.configure(x).changed, []);
console.log(sets, 'package prices and', dims, 'dimensions checked');

const luxury = custom({ hook: 2, light: 5, mirror: 9, tv: 1, shelf: 2 });
const suite = check(luxury);
assert.equal(suite.total, 936000 + 9000 + 101000 + 116000);
assert(!suite.groups.some((g) => g.key === 'tv'));
assert.equal(luxury.shelf, 0);
