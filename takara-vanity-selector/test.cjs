const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('./catalog.js');
const scenes = require('node:vm').runInNewContext(
  fs.readFileSync(path.join(__dirname, 'scenes.js'), 'utf8') + ';VanityScenes',
);
const images = new Set();
function checkImage(img) {
  if (img && !images.has(img)) {
    assert(fs.existsSync(path.join(__dirname, 'img', img + '.webp')), img);
    images.add(img);
  }
}
assert.equal(scenes.length, 72);
scenes.forEach((scene, i) => {
  assert.equal(scene.id, i);
  assert(scene.main > 0 && scene.total >= scene.main && scene.tap && scene.width);
  checkImage('photo' + i);
  checkImage('bill' + i);
});
let count = 0;
for (const [s, types] of C.types.entries()) {
  assert(scenes.some((a) => a.s === s));
  for (const [kind, [name, img]] of types.entries()) {
    checkImage(img);
    const valid = C.widths[s].filter((w) => C.bases(s, kind, w).length);
    assert(valid.length, name);
    for (const width of valid) {
      const state = { ...C.defaults(s), kind, width };
      const { limits, dimensions } = C.configure(state);
      for (const actual of new Set([width, ...(limits || [])])) {
        for (const b of C.bases(s, kind, width)) {
          for (const [door, d] of C.doors[s].entries()) {
            const x = { ...state, actual, cab: b.id, door };
            const m = C.configure(x);
            assert.equal(m.width, actual);
            assert.equal(x.cab, b.id);
            assert(b.prices[d.group] > 0, JSON.stringify(x));
            assert(Number.isInteger(m.total) && m.total >= b.prices[d.group]);
            assert.equal(C.configure(x).total, m.total);
            for (const group of m.groups) {
              const ids = new Set();
              for (const o of group.options) {
                assert(!ids.has(o.id), group.key);
                ids.add(o.id);
                assert(
                  o.name && Number.isFinite(o.price) && o.price >= 0,
                  JSON.stringify({ s, kind, width, door, o }),
                );
                if (o.panel) assert(Number.isFinite(o.panel));
                checkImage(o.img);
              }
              if (group.key !== 'extras')
                assert(group.options.some((o) => o.id === x[group.key] && !o.disabled));
            }
            count++;
          }
        }
      }
    }
  }
}
const model = (s, o) => C.configure({ ...C.defaults(s), ...o });
assert.equal(model(7, {}).total, 111500);
assert.equal(model(7, { tap: 2, heater: 1, mirror: 1 }).total, 238100);
assert.equal(model(0, {}).total, 276900);
assert.equal(model(0, { kind: 6, width: 150, tap: 6 }).rows.find((r) => r.img === 'tap6').amount, 51000);
assert.equal(model(3, { kind: 1, width: 120, actual: 126, mirror: 31, extras: [0], door: 0 }).total, 286300);
for (const [kind, fee] of [
  [1, 2000],
  [2, 1500],
])
  assert.equal(
    model(1, { kind, width: 120, actual: 128, mirror: 0 }).total -
      model(1, { kind, width: 120, mirror: 0 }).total,
    fee,
  );
assert.equal(model(5, { drain: 1 }).total, model(5, { drain: 0 }).total);
assert.equal(model(6, { width: 90, actual: 81.5, kind: 1 }).width, 81.5);
assert.equal(model(6, { width: 90, actual: 66, kind: 1 }).width, 90);
console.log(count, 'configurations,', scenes.length, 'scenes,', images.size, 'images');
