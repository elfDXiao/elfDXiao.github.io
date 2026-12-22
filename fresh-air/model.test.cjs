const { test } = require('node:test');
const assert = require('node:assert/strict');
const { solve, sample, all, empty, add, auto, connect, clip, route } = require('./model.js');

test('upper cabinets leave a gap above the base and share their 3D bounds with the airflow grid', () => {
  const { furnitureBounds } = require('./model.js');
  const s = empty();
  const base = add(s, 'baseCab', 1500, 300);
  const wall = add(s, 'wallCab', 1500, 175);
  const books = add(s, 'bookcase', 2000, 1500, { angle: 90 });
  assert.equal(furnitureBounds(base).bottom, 0);
  assert.equal(furnitureBounds(wall).bottom - furnitureBounds(base).top, 650);
  wall.bottom = 1350;
  assert.equal(furnitureBounds(wall).top, 2050);
  assert.equal(furnitureBounds(books).w, books.d);
  assert.equal(furnitureBounds(books).d, books.w);
  s.height = 2000;
  assert.equal(furnitureBounds(add(s, 'wallCab', 400, 200)).top, s.height);
});

test('turning on the separate fan draws make-up air without adding an ERV return', () => {
  const s = sample(),
    fan = all(s, 'fan')[0],
    bath = all(s, 'room').find((o) => o.kind === '卫生间');
  const off = solve(s);
  fan.on = true;
  const shut = solve(s);
  assert.equal(off.balance.exhaust, 0);
  assert.ok(shut.balance.exhaust > 0);
  assert.ok(shut.balance.zones[bath.id].pressure < off.balance.zones[bath.id].pressure);
  assert.ok(shut.balance.zones[bath.id].transfer > 0);
  assert.equal(shut.qr, off.qr);
  assert.equal(shut.heat.t, off.heat.t);
  assert.ok(shut.ach > off.ach);
  all(s, 'window')[2].opening = 15;
  const open = solve(s);
  assert.ok(open.balance.windowIn > 0);
  assert.ok(open.balance.zones[bath.id].pressure > shut.balance.zones[bath.id].pressure);
  assert.ok(open.balance.exhaust > shut.balance.exhaust);
  for (const m of [off, shut, open]) {
    const b = m.balance;
    assert.ok(b.residual < 0.01);
    assert.ok(Math.abs(m.qs + b.incoming - m.qr - b.exhaust - b.outgoing) < 0.01);
  }
});
test('window on a facade balances fan flow with no ERV or temperature difference', () => {
  const s = empty();
  s.outT = s.inT;
  add(s, 'room', 0, 0);
  const w = add(s, 'window', 1300, 0, { opening: 25 });
  const f = add(s, 'fan', 1000, 1500, { on: true });
  const m = solve(s);
  assert.ok(m.balance.windows[w.id].inflow > 80);
  assert.equal(m.heat, null);
  f.speed = 50;
  assert.ok(solve(s).balance.exhaust < m.balance.exhaust * 0.51);
  f.on = false;
  assert.equal(solve(s).balance.incoming, 0);
});
test('side grilles use the same outward normal for supply and return', () => {
  const { direction } = require('./model.js');
  for (const t of ['sa', 'ra']) {
    const o = add(empty(), t, 0, 0);
    assert.equal(direction(o).dz, -1);
    o.face = 'side';
    o.az = 90;
    assert.ok(Math.abs(direction(o).dz) < 1e-6);
    assert.equal(direction(o).dy, 1);
  }
});

test('four independently adjustable terminals include risers in the hydraulic route', () => {
  const { elevation } = require('./model.js');
  const s = sample();
  for (const t of ['oa', 'ea', 'sa', 'ra']) {
    const port = all(s, t)[0];
    const pipe = all(s, 'pipe').find((e) => e.a === port.id || e.b === port.id);
    const baseline = route(s, pipe);
    port.elevation = elevation(s, port) - 600;
    const adjusted = route(s, pipe);
    const endpoint = pipe.a === port.id ? adjusted.path[0] : adjusted.path.at(-1);
    assert.equal(endpoint.z, port.elevation);
    assert.ok(Math.abs(adjusted.length - baseline.length - 0.6) < 1e-6);
    assert.ok(solve(s).lines.find((l) => l.e === pipe).loss > 0);
  }
  const oa = all(s, 'oa')[0],
    old = elevation(s, oa);
  s.height += 300;
  assert.equal(elevation(s, oa), old);
  delete oa.elevation;
  oa.drop = 270;
  assert.equal(elevation(s, oa), s.height - 270);
  assert.equal(elevation(s, all(s, 'sa')[1]), s.height - 200);
});

test('balanced heat exchange, bypass and shutoff', () => {
  const s = sample(),
    m = solve(s);
  assert.equal(m.qs, 120);
  assert.equal(m.qr, 120);
  assert.equal(m.heat.t, 28);
  assert.ok(m.heat.rh > 65 && m.heat.rh < 66);
  assert.equal(m.warnings.length, 0);
  m.u.bypass = true;
  assert.equal(solve(s).heat.t, s.outT);
  assert.ok(Math.abs(solve(s).heat.rh - s.outRH) < 0.001);
  m.u.bypass = false;
  m.u.qr = 60;
  assert.equal(solve(s).heat.t, 31);
  all(s, 'sa').forEach((p) => (p.q = 0));
  assert.equal(solve(s).heat, null);
});
test('resistance caps flow at the available pressure', () => {
  const s = sample(),
    m = solve(s);
  m.u.ps = m.loads[0] / 4;
  const limited = solve(s);
  assert.equal(limited.qs, 60);
  assert.equal(limited.qr, 120);
  assert.equal(limited.flows[all(s, 'sa')[1].id], 15);
});
test('beam envelope, vertical drop, repeated crossings and clearance', () => {
  const s = sample(),
    m = solve(s);
  assert.equal(m.hits.length, 1);
  const hit = m.hits[0],
    e = hit.e;
  const before = route(s, e);
  e.modes[hit.key] = 'under';
  const after = route(s, e);
  assert.equal(hit.clear, 2335);
  assert.ok(Math.abs(after.length - before.length - 0.7) < 1e-6);
  assert.equal(Math.min(...after.path.map((p) => p.z)) - e.dia / 2, 2335);
  assert.ok(clip({ x: 4550, y: 0 }, { x: 4550, y: 3000 }, hit.beam, 37.5));
  assert.equal(clip({ x: 4600, y: 0 }, { x: 4600, y: 3000 }, hit.beam, 37.5), null);
  e.v.push({ x: 3900, y: 2000 }, { x: 5100, y: 1000 });
  assert.equal(route(s, e).hits.length, 3);
});
test('direct branch auto-connection, manual polyline direction, disconnected outside port', () => {
  const s = empty();
  add(s, 'room', 0, 0);
  const u = add(s, 'unit', 1000, 1000, { flange: 110, qs: 100, qr: 100, ps: 100, pr: 100 });
  const a = add(s, 'sa', 2500, 2000);
  const b = add(s, 'sb', 500, 600);
  const v = [
    { x: 1900, y: 1800 },
    { x: 1500, y: 1300 },
  ];
  const e = connect(s, a, b, v);
  assert.equal(e.a, b.id);
  assert.deepEqual(e.v, [...v].reverse());
  assert.equal(connect(s, u, a), undefined);
  auto(s);
  assert.equal(solve(s).qs, 0);
  const oa = add(s, 'oa', 0, 500);
  auto(s, oa);
  assert.equal(all(s, 'pipe').at(-1).dia, 110);
  assert.ok(solve(s).qs > 0);
});
