const { test } = require('node:test');
const assert = require('node:assert/strict');
const A = require('./model.js'),
  T = require('./study.js');
const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, a + ' != ' + b);

test('sealed room increases linearly and resolves a fractional crossing time', () => {
  const s = A.empty(),
    r = A.add(s, 'room', 0, 0, { people: 1 });
  const c = T.conditions(s);
  c.rate = 12;
  c.hours = 2;
  const y = T.forecast(s, c).rows[0];
  const slope = 12000 / y.volume;
  close(y.series.at(-1), 600 + slope * 2);
  close(y.first, (400 / slope) * 60);
  close(y.over, 120 - y.first);
  c.initial = 1300;
  close(T.forecast(s, c).rows[0].over, 120);
  assert.equal(r.people, 1);
});
test('single-zone dilution agrees with exponential decay, including extreme flows', () => {
  const s = A.empty();
  A.add(s, 'room', 0, 0, { people: 0 });
  const m = A.solve(s),
    c = T.conditions(s);
  for (const q of [30, 75000]) {
    m.balance.zones[1].incoming = q;
    const y = T.forecast(s, c, m).rows[0];
    y.series.forEach((v, i) =>
      close(v, c.ambient + (c.initial - c.ambient) * Math.exp((-q * i) / 12 / y.volume)),
    );
  }
});
test('open-door mixing conserves tracer mass in different room volumes and closed doors isolate', () => {
  const s = A.empty();
  A.add(s, 'room', 0, 0, { people: 2 });
  A.add(s, 'room', 4000, 0, { people: 0, w: 2000 });
  const door = A.add(s, 'door', 4000, 1500, { angle: 90 });
  const c = T.conditions(s);
  const [x, y] = T.forecast(s, c).rows;
  assert.ok(y.peak > 600 && x.peak > y.peak);
  close((x.peak - 600) * x.volume + (y.peak - 600) * y.volume, 2 * c.rate * 1000 * c.hours);
  door.closed = true;
  close(T.forecast(s, c).rows[1].peak, 600);
});
test('flow direction follows pressure, even when the downstream room comes first', () => {
  const s = A.empty();
  A.add(s, 'room', 0, 0, { people: 0 });
  A.add(s, 'room', 4000, 0, { people: 1 });
  const door = A.add(s, 'door', 4000, 1500, { angle: 90, closed: true });
  const m = A.solve(s),
    c = T.conditions(s);
  m.balance.links[0].flow = -30;
  m.balance.zones[2].incoming = 30;
  c.initial = c.ambient;
  const [x, y] = T.forecast(s, c, m).rows;
  const k = 30 / y.volume;
  close(y.peak, c.ambient + 400 * (1 - Math.exp(-k * c.hours)));
  close(x.peak, c.ambient + 400 * (1 - (1 + k * c.hours) * Math.exp(-k * c.hours)));
});
test('pressure balance responds to door gaps, and warns if static head is insufficient', () => {
  const s = A.sample(),
    doors = A.all(s, 'door');
  const p = () => A.solve(s).balance.zones[1].pressure;
  const open = p();
  doors.forEach((o) => (o.closed = true));
  const shut = p();
  assert.ok(shut > open);
  doors.forEach((o) => (o.undercut = 0));
  assert.ok(p() > shut);
  assert.ok(A.solve(s).warnings.some((v) => v.includes('超过机外静压')));
});
test('ERV bypass removes recovery without altering CO2, fan shutdown leaves natural flow', () => {
  const s = A.sample(),
    c = T.conditions(s);
  const a = T.forecast(s, c),
    t = a.m.thermal;
  close(t.exhaust.t, 32);
  close(t.indoor.w - t.exhaust.w, t.supply.w - t.outdoor.w);
  close(t.avoided, 1.01941197);
  a.m.u.bypass = true;
  const b = T.forecast(s, c);
  close(b.m.thermal.avoided, 0);
  close(b.worst.peak, a.worst.peak);
  s.run = 50;
  close(A.solve(s).qs, 60);
  s.run = 0;
  A.all(s, 'fan')[0].on = true;
  const off = A.solve(s);
  assert.ok(off.balance.incoming > 0 && off.thermal.load > 0);
  close(off.qs + off.qr, 0);
  close(off.thermal.avoided, 0);
});
test('occupancy trial respects branch limits and does not mutate the baseline', () => {
  const s = A.sample(),
    trial = structuredClone(s),
    c = T.conditions(s);
  const before = JSON.stringify(s);
  assert.equal(T.distribute(trial, c), '');
  const f = T.forecast(trial, c);
  assert.ok(f.worst.peak < T.forecast(s, c).worst.peak);
  close(f.rows[0].supply, 35);
  close(f.m.qs, 120);
  assert.equal(before, JSON.stringify(s));
  A.all(trial, 'sa')[1].q = 0;
  assert.ok(T.distribute(trial, c));
  assert.equal(A.all(trial, 'sa')[1].q, 0);
});
test('legacy projects, custom inputs, and persisted study fields', () => {
  const s = A.sample(),
    c = T.conditions(s);
  assert.ok(T.valid(s));
  c.people[1] = 4;
  c.rate = 19;
  c.mixing = 0;
  T.save(s, c);
  assert.deepEqual(T.conditions(JSON.parse(JSON.stringify(s))), c);
  assert.ok(T.valid(s));
  s.study.hours = -1;
  assert.equal(T.valid(s), false);
  assert.equal(T.valid({ items: [{ t: 'room', people: 1.5 }] }), false);
});
test('single-action alternatives isolate the draft, include heat penalties and preserve other settings', () => {
  const s = A.sample();
  A.all(s, 'door').forEach((o) => (o.closed = true));
  const start = structuredClone(s),
    c = T.conditions(s);
  const f = T.forecast(s, c);
  const options = T.alternatives(s, c, f, 1);
  assert.deepEqual(s, start);
  const bypass = options.find((o) => o.name.includes('旁通'));
  close(bypass.diff, 0);
  close(bypass.load, f.m.thermal.avoided);
  const door = options.find((o) => o.name.includes('打开'));
  assert.ok(door.diff < 0);
  const w = options.find((o) => o.name.includes('窗户'));
  assert.ok(w.diff < 0 && w.load > 0);
  assert.equal(A.all(w.state, 'door').filter((o) => !o.closed).length, 0);
  assert.equal(A.all(door.state, 'window')[0].opening, 0);
  assert.equal(A.all(door.state, 'door').filter((o) => !o.closed).length, 1);
});
