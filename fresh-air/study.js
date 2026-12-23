// Shared numerical model for the residential comparison and its offline version.
const Study = ((A) => {
  const defaults = { ambient: 420, initial: 600, target: 1000, rate: 12, hours: 8, mixing: 25 };
  const settings = [
    ['hours', '推演时长 h', 1, 24],
    ['rate', '每人产气 L/h', 0, 80],
    ['ambient', '室外 CO₂ ppm', 250, 3000],
    ['initial', '室内初始 ppm', 250, 10000],
    ['target', '对照目标 ppm', 350, 5000],
    ['mixing', '开门混合 m³/h', 0, 500],
  ];
  function valid(s) {
    const p = s.study;
    if (
      p !== undefined &&
      (!p ||
        typeof p !== 'object' ||
        Array.isArray(p) ||
        !settings.every(([k, , lo, hi]) => Number.isFinite(p[k]) && p[k] >= lo && p[k] <= hi) ||
        !Number.isInteger(p.hours))
    )
      return false;
    return s.items.every(
      (o) =>
        o?.t !== 'room' ||
        o.people === undefined ||
        (Number.isInteger(o.people) && o.people >= 0 && o.people <= 100),
    );
  }
  function preset(rooms, name) {
    const people = Object.fromEntries(rooms.map((r) => [r.id, 0]));
    const living = rooms.find((r) => r.kind === '客厅') || rooms[0];
    const bedrooms = rooms.filter((r) => r.kind === '卧室');
    if (name === 'night') {
      if (bedrooms.length) bedrooms.forEach((r, i) => (people[r.id] = i === 0 ? 2 : 1));
      else if (living) people[living.id] = 2;
      return { people, hours: 8, rate: 12 };
    }
    if (living) people[living.id] = name === 'party' ? 6 : 2;
    const work = rooms.find((r) => r.kind === '书房');
    if (name === 'day' && work && work !== living) people[work.id] = 1;
    return { people, hours: name === 'party' ? 3 : 6, rate: name === 'party' ? 20 : 16 };
  }
  function conditions(s) {
    const rooms = A.all(s, 'room');
    const people = rooms.some((r) => r.people !== undefined)
      ? Object.fromEntries(rooms.map((r) => [r.id, r.people ?? 0]))
      : preset(rooms, 'night').people;
    return { ...defaults, ...s.study, people };
  }
  function save(s, config) {
    const { people, ...params } = config;
    s.study = params;
    for (const r of A.all(s, 'room')) r.people = people[r.id] ?? 0;
  }
  // With fixed flows, the affine contaminant balance is a linear system
  // on [C - C_out, 1]. Scale and square the 5-minute transition matrix
  // so even a small room with a large open window is stable.
  function transition(g, n) {
    const identity = new Float64Array(n * n);
    let fastest = 0;
    for (let i = 0; i < n; i++) {
      identity[i * n + i] = 1;
      fastest = Math.max(fastest, -g[i * n + i]);
    }
    function multiply(a, b) {
      const out = new Float64Array(n * n);
      for (let i = 0; i < n * n; i += n)
        for (let k = 0; k < n; k++) {
          const x = a[i + k];
          if (!x) continue;
          for (let j = 0; j < n; j++) out[i + j] += x * b[k * n + j];
        }
      return out;
    }
    const halves = Math.ceil(Math.log2(Math.max(1, (fastest * 8) / 12)));
    const scaled = g.map((v) => v / (12 * 2 ** halves));
    let step = identity.slice(),
      term = identity;
    for (let k = 1; k <= 13; k++) {
      term = multiply(term, scaled);
      for (let i = 0; i < step.length; i++) step[i] += term[i] /= k;
    }
    for (let i = 0; i < halves; i++) step = multiply(step, step);
    return step;
  }
  function forecast(s, c, m = A.solve(s)) {
    const rooms = m.rooms,
      n = rooms.length + 1;
    if (n > 81) throw new RangeError('单次居住推演支持 80 个房间以内的户型');
    const rows = rooms.map((room, i) => ({
      room,
      i,
      people: c.people[room.id] || 0,
      volume: (room.w * room.d * s.height) / 1e9,
      supply: 0,
      returnAir: 0,
      transferIn: 0,
      outdoor: m.balance.zones[room.id].incoming,
      series: [c.initial],
      peak: c.initial,
      over: 0,
      first: c.initial > c.target ? 0 : null,
    }));
    const byId = new Map(rows.map((r) => [r.room.id, r]));
    for (const p of s.items.filter((o) => A.isPort(o.t))) {
      const r = byId.get(A.home(s, p)?.id);
      if (r) r[p.t === 'sa' ? 'supply' : 'returnAir'] += m.flows[p.id] || 0;
    }
    const matrix = new Float64Array(n * n);
    function move(from, to, q) {
      const a = byId.get(from),
        b = byId.get(to);
      b.transferIn += q;
      matrix[b.i * n + a.i] += q / b.volume;
    }
    for (const link of m.balance.links) {
      const mix = A.by(s, link.id).closed ? 0 : c.mixing;
      move(link.from, link.to, Math.max(0, link.flow) + mix);
      move(link.to, link.from, Math.max(0, -link.flow) + mix);
    }
    for (const r of rows) {
      const i = r.i * n,
        direct = r.supply + r.outdoor;
      matrix[i + r.i] = -(direct + r.transferIn) / r.volume;
      matrix[i + n - 1] = (r.people * c.rate * 1000) / r.volume;
      r.direct = direct;
    }
    const step = transition(matrix, n);
    let values = new Float64Array(n).fill(c.initial - c.ambient);
    values[n - 1] = 1;
    for (let t = 1; t <= c.hours * 12; t++) {
      const next = new Float64Array(n);
      next[n - 1] = 1;
      for (const r of rows) {
        const i = r.i;
        for (let j = 0; j < n; j++) next[i] += step[i * n + j] * values[j];
        const v = next[i] + c.ambient,
          prev = r.series.at(-1);
        r.series.push(v);
        r.peak = Math.max(r.peak, v);
        if (v > c.target && prev > c.target) r.over += 5;
        else if (v > c.target || prev > c.target) {
          const fraction = (c.target - prev) / (v - prev);
          if (r.first === null) r.first = 5 * (t - 1 + fraction);
          r.over += 5 * (v > c.target ? 1 - fraction : fraction);
        }
      }
      values = next;
    }
    const occupied = rows.filter((r) => r.people);
    const worst = [...(occupied.length ? occupied : rows)].sort(
      (a, b) => b.peak - a.peak || b.people - a.people,
    )[0];
    const flags = [];
    if (m.balance.residual > 0.1) flags.push('风量未平衡，当前结果不可用于比较。');
    if (c.ambient >= c.target) flags.push('室外浓度已达对照目标，仅用室外空气无法持续降到目标以下。');
    if (!occupied.length) flags.push('当前没有人员产气，曲线仅反映初始浓度的变化。');
    if (
      rooms.some((a, i) =>
        rooms.slice(0, i).some((b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.d && b.y < a.y + a.d),
      )
    )
      flags.push('房间存在重叠，请先修正户型。');
    if (m.thermal.wet) flags.push('换热出口可能凝结，温湿度与负荷仅作趋势参考。');
    return { m, rows, byId, occupied, worst, flags, above: occupied.filter((r) => r.peak > c.target).length };
  }

  // Redistribute only the connected, open supply terminals. Preserve
  // a background share for empty rooms and cap PE75 branch trial flows.
  function distribute(s, c) {
    const m = A.solve(s);
    if (!m.qs) return '当前无主机送风，请检查运行比例、取风口和管路。';
    let remaining = (m.u.qs * (s.run ?? 100)) / 100;
    const vents = [];
    for (const o of A.all(s, 'sa')) {
      if (!m.flows[o.id]) continue;
      const pipe = m.lines.find((l) => l.b === o);
      vents.push({ o, room: A.home(s, o).id, cap: pipe.e.dia === 75 ? 35 : remaining });
    }
    if (!vents.some((v) => c.people[v.room])) return '有人房间没有开启且接通的送风口，无法试配。';
    if (vents.reduce((a, v) => a + v.cap, 0) + 1e-6 < remaining)
      return '现有支路无法在单根 75 管 35 m³/h 参考范围内分配总风量。请先降低主机比例或增加支路。';
    for (const v of vents)
      v.weight = (c.people[v.room] || 0.35) / vents.filter((b) => b.room === v.room).length;
    let open = vents.slice();
    while (open.length) {
      const sum = open.reduce((a, v) => a + v.weight, 0);
      const full = open.filter((v) => (remaining * v.weight) / sum > v.cap);
      if (!full.length) {
        for (const v of open) v.q = (remaining * v.weight) / sum;
        break;
      }
      for (const v of full) {
        v.q = v.cap;
        remaining -= v.cap;
      }
      open = open.filter((v) => !full.includes(v));
    }
    for (const v of vents) v.o.q = Number(v.q.toFixed(5));
    return '';
  }
  // Evaluate independent changes relative to the same draft. Do not
  // accumulate choices or change the resident scenario while comparing.
  function alternatives(s, c, base, id) {
    const results = [];
    function trial(name, change) {
      const state = structuredClone(s);
      if (change(state) === false) return;
      const f = forecast(state, c);
      const diff = f.byId.get(id).peak - base.byId.get(id).peak;
      const load = Math.abs(f.m.thermal.load) - Math.abs(base.m.thermal.load);
      results.push({ name, state, diff, load, above: f.above, warnings: [...f.flags, ...f.m.warnings] });
    }
    const u = base.m.u;
    const links = base.m.balance.links.filter((l) => l.from === id || l.to === id);
    for (const l of links.slice(0, 2)) {
      const d = A.by(s, l.id);
      trial(
        (d.closed ? '打开' : '关闭') + '通往' + base.byId.get(l.from === id ? l.to : l.from).room.name + '的门',
        (next) => {
          A.by(next, d.id).closed = !d.closed;
        },
      );
    }
    const window = A.all(s, 'window').find((w) => base.m.balance.windows[w.id]?.room.id === id);
    if (window)
      trial(window.name + (window.opening ? ' 关闭' : ' 开 10%'), (next) => {
        A.by(next, window.id).opening = window.opening ? 0 : 10;
      });
    if (u) {
      const run = (s.run ?? 100) < 100 ? 100 : 75;
      trial('主机目标 ' + run + '%', (next) => {
        next.run = run;
      });
      if (base.m.qs) {
        trial('按人数试配送风', (next) => {
          if (distribute(next, c)) return false;
          return A.all(next, 'sa').some((o) => o.q !== A.by(s, o.id).q);
        });
      }
      if (base.m.heat)
        trial(u.bypass ? '开启换热' : '切换旁通', (next) => {
          A.by(next, u.id).bypass = !u.bypass;
        });
    }
    const fan = A.all(s, 'fan')[0];
    if (fan)
      trial((fan.on ? '关闭' : '开启') + fan.name, (next) => {
        A.by(next, fan.id).on = !fan.on;
      });
    return results.sort((x, y) => Math.round(x.diff) - Math.round(y.diff) || x.load - y.load);
  }
  return { conditions, valid, save, settings, preset, forecast, distribute, alternatives };
})(typeof module !== 'undefined' ? require('./model.js') : Air);
if (typeof module !== 'undefined') module.exports = Study;
