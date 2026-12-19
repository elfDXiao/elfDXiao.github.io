const assert = require('node:assert/strict');
global.window = global;
for (const path of [
  'data/products',
  'data/planning',
  'js/planning',
  'js/checks',
  'js/price',
  'js/quote',
])
  require('../' + path + '.js');
const { configure, reset, total, report } = Kitchen;
const state = (opts = {}) => ({ ...reset(opts.layout), ...opts });
const price = (opts) => total(configure(state(opts))).ex;
let cases = 0;
function verify(opts) {
  const s = state(opts),
    m = configure(s);
  assert(m.schedule.every(Boolean));
  for (const group of m.groups)
    for (const o of group.list) assert(Number.isInteger(o.value), group.id + o.id);
  for (const items of Object.values(m.custom))
    for (const item of items) assert(item.value > 0 && Number.isInteger(item.value), item.id);
  const before = total(m).ex;
  s.floor = m.schedule;
  const assembled = configure(s);
  assert.equal(total(assembled).ex, before);
  assert.equal(assembled.conflicts.length, 0);
  assert(assembled.spans.every((b) => b.diff === 0));
  assert(assembled.lines.some((l) => l.reference > 0));
  assert(assembled.lines.some((l) => l.title.includes('净差额') && l.amount === 0));
  assert.doesNotMatch(JSON.stringify(report(assembled, {}, (v) => v)), /待核|要見積|NaN|undefined/);
  cases++;
}
for (const r of STEDIA.rows) {
  for (const grade of ['1', '2', '3', '4', '5']) {
    const opts = {
      layout: r.layout,
      width: String(r.width),
      depth: String(r.depth),
      plan: r.plan,
      grade,
      kg: grade,
    };
    verify(opts);
    if (r.layout === 'l') verify({ ...opts, leg: '180' });
    if (r.layout === 'i' && r.plan === 'a') verify({ ...opts, depth: '60' });
    if (r.layout === 'dual' && r.plan === 'a') verify({ ...opts, counterHeight: 'high' });
  }
}
assert.equal(price({ depth: '60' }), 1128000);
assert.equal(price({ depth: '60', width: '180', top: 'g' }), 1044000 + 90000);
assert.equal(price({ layout: 'dual', counterHeight: 'high' }), 1905000);
assert.equal(price({ layout: 'dual', counterHeight: 'high', top: 'k' }), 1905000 + 371000);
assert.equal(price({ layout: 'dual', plan: 'c', counter: 'a' }), 1253000 + 186000 + 27000);
assert.equal(price({ plan: 'c', tap: 'hands' }), 910000 + 227000 - 34000);
assert.equal(price({ tap: 'plain' }), 1317000 - 40000);
assert.equal(price({ plan: 's', heat: 'XSS' }), 1424000 - 48000);
assert.equal(price({ layout: 'flat', sink: 'SK' }), 1858000 - 42000);
assert.equal(price({ sinkBox: 'slideSink' }), 1317000 + 40000);
assert.equal(price({ layout: 'i', plan: 'c', wall: 'mid' }), 910000 + 62000);
const s = state();
const m = configure(s);
assert.equal(m.standard.total, 441000);
s.floor = m.schedule.slice();
function replaceBase(width, type) {
  s.floor[2] = m.custom.floor.find((o) => o.img === 'base' && o.width === width && o.type === type).id;
  return configure(s);
}
assert.equal(total(replaceBase(75, 1)).ex, 1357000);
s.baseBox = 'slideBase';
assert.equal(total(configure(s)).ex, 1357000);
s.baseBox = 'none';
assert.equal(total(replaceBase(30, 0)).ex, 1317000);
s.dish = 'std';
assert.equal(total(configure(s)).ex, 1317000 - 130000 + 87000 + 141000 + 70000);
s.upper.push(m.custom.upper.find((o) => o.img === 'auto' && o.width === 165).id);
const auto = configure(s);
assert.equal(auto.chosen.upper[0].value, 449000);
s.firePanel = 'adjacent';
assert.equal(total(configure(s)).ex, total(auto).ex + 11000);
console.log(
  'PASS:',
  cases,
  'package/grade schedules, complete part prices, credits, equipment and exports',
);
