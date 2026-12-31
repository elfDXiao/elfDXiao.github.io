// Run with node test.cjs
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const C = require('./catalog.js');
const image = (id) => assert.ok(fs.existsSync(path.join(__dirname, 'img', id + '.webp')), id);
assert.equal(new Set(C.doors.map((d) => d.code)).size, 91);
assert.deepEqual(
  C.scenes.map((o) => o.length),
  [9, 7, 3, 6],
);
const prices = [];
for (let s = 0; s < 4; s++) {
  const doors = C.doors.filter((d) => d.s === s);
  const groups = [...new Set(doors.map((d) => d.group))];
  assert.deepEqual(
    groups.map((g) => doors.filter((d) => d.group === g).length),
    [[18, 10, 4], [13, 5], [7], [19, 8, 7]][s],
  );
  for (const d of doors) {
    image(d.img);
    assert.ok(C.pulls(d).length);
    C.pulls(d).forEach((h) => image(h.img));
    for (let i = 0; i < 4; i++) {
      assert.ok(C.cupboards[s][i][d.group] > 0);
      image('cup' + s + i);
    }
  }
  for (const scene of C.scenes[s]) {
    assert.equal(C.doors[scene.door].s, s);
    assert.ok(C.tops[scene.top]);
    assert.ok(scene.panel == null || C.panels[scene.panel]);
    assert.ok(scene.total > scene.extra);
    image(scene.img);
  }
  for (const g of groups)
    for (let p = 0; p < 2; p++) for (const wash of [0, 1]) prices.push(C.packPrice(s, p, g, wash) / 10000);
  for (let p = 0; p < 6; p++) {
    const info = C.packInfo(s, p);
    image(info.img);
    info.specs.forEach((a, i) => {
      assert.ok(a);
      image(info.img + '-' + i);
    });
  }
  for (let l = 0; l < C.layoutNames.length; l++) {
    image('l' + l);
    const dim = C.dimensions(s, l, 65, false);
    if (!dim.range) continue;
    for (const depth of dim.depths) {
      const { range } = C.dimensions(s, l, depth, false);
      for (const r of range) if (r) assert.equal((r[1] - r[0]) % 15, 0);
      const tops = C.availableTops(s, l, false);
      assert.ok(tops.length);
      for (const top of tops) {
        const sinks = C.sinks(s, top.id);
        assert.ok(sinks.length);
        if (s === 2) {
          assert.ok(!sinks.includes('0') && !sinks.includes('2'));
          assert.notEqual(top.material, 0);
        }
      }
    }
  }
}
for (let p = 2; p <= 5; p++)
  for (let s = 0; s < 4; s++)
    for (const g of [0, 1, 2]) {
      const n = C.packPrice(s, p, g, 0);
      if (n) prices.push(n / 10000);
    }
// P71–78, reading left to right and top to bottom.
assert.deepEqual(
  prices,
  [
    113, 129, 120, 138, 104, 117, 112, 126, 97, 112, 106, 120, 80, 88, 90, 99, 75, 84, 86, 95, 46, 53, 65, 72,
    40, 53, 58, 70, 38, 50, 56, 68, 37, 49, 55, 66, 149, 138, 133, 110, 106, 86, 95, 92, 91, 140, 127, 122,
    104, 100, 89, 86, 85, 135, 126, 120, 109, 105, 95, 93, 92, 173, 157, 150, 129, 124, 100, 106, 103, 100,
  ],
);
assert.deepEqual(C.dimensions(3, 0, 65, true).range, [[165, 270, 1]]);
assert.equal(C.dimensions(2, 14, 90, false).range, false);

// Re-selecting the same scene must not put the removed storage back on the bill.
const vm = require('node:vm');
const src = fs.readFileSync(path.join(__dirname, 'selector.js'), 'utf8').replace(/\r\n/g, '\n');
const ui = { Takara: C, document: { getElementById: () => ({}) } };
vm.runInNewContext(
  src.slice(0, src.indexOf("  app.addEventListener('click'")) +
    'render = () => { m = model(); }; globalThis.load = (s,scene) => { x = { ...defaults(s), mode: 1, scene }; render(); };' +
    'globalThis.pick = update; globalThis.total = () => m.total; })();',
  ui,
);
let removable = 0;
for (const [s, scenes] of C.scenes.entries()) {
  for (const scene of scenes) {
    ui.load(s, scene.id);
    assert.equal(ui.total(), scene.total);
    if (!scene.extra) continue;
    removable++;
    ui.pick('extra', 0);
    ui.pick('scene', scene.id);
    assert.equal(ui.total(), scene.total - scene.extra);
    const next = scenes.find((p) => p.id !== scene.id && p.extra);
    ui.pick('scene', next.id);
    assert.equal(ui.total(), next.total);
  }
}
assert.equal(removable, 18);
assert.deepEqual(C.dimensions(2, 10, 105, false).depths, [80]);
assert.deepEqual(
  C.availableTops(3, 0, true).map((a) => a.code),
  ['FF', 'FD', 'FK', 'TI'],
);
assert.equal(C.scenes[1][4].extra, 380000);
for (const row of [...C.panels, ...C.tops, ...C.magnets, ...C.shelves]) image(row.img);
for (const [key, list] of Object.entries(C.equipment)) list.forEach((o, i) => image(key + i));
console.log('4 series, 91 doors, 25 scenes, 70 package prices and 23 layout families checked.');
