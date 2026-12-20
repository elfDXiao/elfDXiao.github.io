const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { build, series, plans } = require('../catalog.js');
const image = (id) => assert.ok(fs.existsSync(path.join(__dirname, '../img', id + '.jpg')), id);
for (const [id, , page, k, a] of plans) {
  image(id);
  const r = build(a);
  assert.equal(r.total, k * 1000, id + ' P.' + page);
  for (const key in a) assert.equal(r.a[key], a[key], id + ' ' + key);
}
// P.25: both finish grades for centered TIARIS. The 135 cm totals match the scale drawer on P.21.
for (const [i, w] of series.T[2].entries()) {
  for (const [door, prices] of [
    ['CWT', [409, 471, 528, 599, 715, 742, 792, 850]],
    ['E3M', [388, 450, 505, 570, 679, 705, 755, 813]],
  ]) {
    assert.equal(
      build({ s: 'T', w, door, cab: w === 135 ? 'K' : 'F', mirror: w === 75 ? 'wood' : 'vita3' }).total,
      prices[i] * 1000,
    );
  }
}
let checked = 0;
const seen = new Set();
function validate(r) {
  const { a, rows, groups, total } = r;
  assert.ok(Number.isInteger(total) && total > 0);
  assert.equal(build(a).total, total);
  for (const item of rows) {
    assert.ok(/^[A-Z0-9-]+$/.test(item.code), item.code);
    assert.ok(item.price > 0 && item.qty > 0);
  }
  for (const x of groups) {
    assert.ok(!x.value.reason);
    for (const o of x.options)
      if (o.img && !seen.has(o.img)) {
        image(o.img);
        seen.add(o.img);
      }
  }
  ++checked;
}
for (const [s, meta] of Object.entries(series)) {
  image(s);
  for (const n of meta[6]) image('p' + n);
  for (const w of meta[2]) {
    for (const pos of ['N', 'L', 'R', 'D']) {
      const base = build({ s, w, pos });
      if ((base.a.pos || 'N') !== pos) continue;
      for (const cab of base.groups.find((x) => x.key === 'cab').options) {
        const cfg = { ...base.a, cab: cab.id };
        for (const group of build(cfg).groups) {
          for (const o of group.options.filter((o) => !o.reason)) validate(build({ ...cfg, [group.key]: o.id }));
        }
        for (const storage of ['side', 'tall'])
          for (const side of [15, 25, 30, 45]) {
            validate(build({ ...cfg, storage, side, top: '1', wall: '1', climate: 'G', height: 80, handle: 'B' }));
          }
      }
    }
  }
}
assert.equal(build({ s: 'G', w: 75, cab: 'D', tap: 'E' }).a.tap, 'V');
assert.equal(build({ s: 'B', w: 50, storage: 'tall' }).span, 50);
assert.equal(build({ s: 'E', w: 170, pos: 'D' }).count, 1);
assert.equal(build({ s: 'E', w: 150, pos: 'D', cab: 'float', second: 'desk' }).a.second, 'float');
assert.equal(build({ s: 'E', w: 180, pos: 'D', cab: 'float', tray: '1', mirror: 'small' }).total, 601000);
assert.equal(build({ s: 'R', w: 75, mirror: 'slim', panel: 'U', mg: 'W' }).rows.at(-2).code, 'M-075UCMMWN');
assert.equal(build({ s: 'S', w: 90, storage: 'tall', side: 45 }, { width: 105 }).span, 105);
assert.equal(build({ s: 'F', w: 90, storage: 'tall', side: 45 }, { width: 104 }).span, 90);
assert.equal(build({ s: 'B', w: 75 }, { depth: 45 }).a.w, 50);
assert.equal(
  build({
    s: 'S',
    w: 90,
    cab: 'K',
    door: 'CWT',
    mirror: 'skin',
    storage: 'tall',
    side: 30,
    swing: 'L',
    sideMirror: 'mirror',
  }).total,
  615000,
);
assert.equal(build({ s: 'B', w: 75, wall: '1' }).overall, 226.5);
assert.equal(build({ s: 'F', w: 90, wall: '1' }).overall, 235);
console.log(plans.length + ' plans, 16 TIARIS benchmarks, ' + checked + ' configuration checks passed');
