/* Coordinates and dimensions in mm. Each edge runs in the direction of flow. */
const Air = (() => {
  const names = {
    select: '选择',
    room: '画房间',
    beam: '标梁',
    door: '门洞',
    window: '窗户',
    fan: '换气扇',
    pan: '平移',
    bed: '床',
    sofa: '沙发',
    desk: '书桌',
    wc: '坐便器',
    closet: '衣柜',
    baseCab: '地柜',
    wallCab: '吊柜',
    bookcase: '书柜',
    unit: '新风机',
    oa: '室外取风',
    ea: '室外排风',
    sb: '分风箱',
    rb: '集风箱',
    sa: '送风口',
    ra: '回风口',
    pipe: '连风管',
  };
  const sizes = {
    bed: [1800, 2100, 550],
    sofa: [2400, 920, 850],
    desk: [1400, 700, 760],
    wc: [420, 720, 740],
    closet: [1800, 600, 2300],
    baseCab: [1200, 600, 850],
    wallCab: [1200, 350, 700],
    bookcase: [1000, 320, 2000],
    sb: [550, 350, 200],
    rb: [550, 350, 200],
  };
  const types = ['客厅', '卧室', '书房', '餐厅', '厨房', '卫生间', '走廊', '阳台', '储物间', '其他'];
  const isPort = (t) => t === 'sa' || t === 'ra';
  const outside = (t) => t === 'oa' || t === 'ea';
  // Old files stored only the indoor offset from the slab. A user-entered
  // floor elevation stays fixed when the ceiling height is subsequently edited.
  const elevation = (s, o) => o.elevation ?? s.height - (o.drop ?? (outside(o.t) ? 250 : 200));
  const isNode = (t) => ['oa', 'ea', 'unit', 'sb', 'rb', 'sa', 'ra'].includes(t);
  const cold = (t) => ['sa', 'sb', 'oa'].includes(t);
  const by = (s, id) => s.items.find((o) => o.id === id);
  const all = (s, t) => s.items.filter((o) => o.t === t);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const point = (x, y) => ({ x, y });
  function bounds(o) {
    const turn = o.angle % 180 === 90;
    const w = turn ? o.d : o.w,
      d = turn ? o.w : o.d;
    const x = o.t === 'room' ? o.x : o.x - w / 2,
      y = o.t === 'room' ? o.y : o.y - d / 2;
    return { x, y, w, d, X: x + w, Y: y + d };
  }
  function furnitureBounds(o) {
    const bottom = o.t === 'wallCab' ? o.bottom : 0;
    return { ...bounds(o), bottom, top: bottom + o.h };
  }
  function contains(r, p) {
    return p.x >= r.x && p.y >= r.y && p.x < r.x + r.w && p.y < r.y + r.d;
  }
  function home(s, p) {
    return all(s, 'room').find((r) => contains(r, p));
  }
  function facade(s, p) {
    const edges = [];
    for (const r of all(s, 'room')) {
      const b = bounds(r);
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const x = dx > 0 ? b.X : dx < 0 ? b.x : clamp(p.x, b.x, b.X);
        const y = dy > 0 ? b.Y : dy < 0 ? b.y : clamp(p.y, b.y, b.Y);
        if (!home(s, { x: x + dx * 10, y: y + dy * 10 }))
          edges.push({ x, y, dx, dy, d: Math.hypot(x - p.x, y - p.y) });
      }
    }
    return edges.sort((a, b) => a.d - b.d)[0];
  }
  function extent(s) {
    const pts = s.items.flatMap((o) =>
      o.t === 'pipe'
        ? o.v
        : o.t === 'room'
          ? [o, point(o.x + o.w, o.y + o.d)]
          : o.t === 'beam'
            ? [o, o.b]
            : [o],
    );
    if (!pts.length) return { x: 0, y: 0, w: 12000, d: 9000 };
    const x = pts.map((p) => p.x),
      y = pts.map((p) => p.y),
      l = Math.min(...x),
      u = Math.min(...y);
    return { x: l, y: u, w: Math.max(...x) - l, d: Math.max(...y) - u };
  }
  function empty() {
    return {
      version: 1,
      next: 1,
      height: 2800,
      slab: 120,
      leakage: 100,
      gap: 40,
      outT: 34,
      outRH: 68,
      inT: 26,
      inRH: 50,
      items: [],
    };
  }
  function add(s, t, x, y, props = {}) {
    const base = t === 'pipe' ? '风管' : t === 'beam' ? '梁 B' : names[t];
    let n = 1;
    const used = new Set(all(s, t).map((o) => o.name));
    while (used.has(base + n)) n++;
    const o = { id: s.next++, t, x, y, name: base + n };
    if (sizes[t]) [o.w, o.d, o.h] = sizes[t];
    if (t === 'wallCab') o.bottom = Math.min(1500, s.height - o.h);
    if (sizes[t] || t === 'unit' || t === 'door') o.angle = 0;
    if (t === 'room') Object.assign(o, { kind: '客厅', name: '客厅', w: 4000, d: 3000 });
    if (t === 'door') Object.assign(o, { w: 900, closed: false, undercut: 12 });
    if (t === 'window')
      Object.assign(o, {
        angle: 0,
        w: 1400,
        h: Math.min(1300, s.height - 900),
        sill: 850,
        opening: 0,
        wind: 0,
      });
    if (t === 'fan')
      Object.assign(o, { on: false, capacity: 100, maxPa: 90, ductPa: 15, speed: 100, dia: 150, drop: 150 });
    if (t === 'beam') Object.assign(o, { b: point(x + 3000, y), w: 250, h: 350 });
    if (t === 'sb' || t === 'rb') o.ports = 6;
    if (isPort(t)) Object.assign(o, { q: 30, dia: 125, drop: 200, face: 'down', az: 0, tilt: 0, spread: 32 });
    Object.assign(o, props);
    s.items.push(o);
    return o;
  }
  const pairs = ['oa-unit', 'unit-ea', 'unit-sb', 'rb-unit', 'sb-sa', 'ra-rb', 'unit-sa', 'ra-unit'];
  function connect(s, a, b, v = []) {
    if (!a || !b) return;
    if (pairs.includes(b.t + '-' + a.t)) {
      [a, b] = [b, a];
      v = [...v].reverse();
    }
    if (!pairs.includes(a.t + '-' + b.t)) return;
    const branch = isPort(a.t) || isPort(b.t);
    const owner = branch ? (isPort(a.t) ? a : b) : a.t === 'unit' ? b : a;
    const occupied = all(s, 'pipe').some(
      (e) =>
        (e.a === a.id && e.b === b.id) ||
        ((branch || ['oa', 'ea'].includes(owner.t)) && (e.a === owner.id || e.b === owner.id)),
    );
    if (occupied) return;
    const dia = branch ? 75 : (a.t === 'unit' ? a : b).flange;
    const inner = { 75: 63, 110: 94, 160: 145 }[dia] || Math.round(0.9 * dia);
    return add(s, 'pipe', 0, 0, {
      a: a.id,
      b: b.id,
      v,
      dia,
      inner,
      ins: 0,
      f: 0.028,
      k: 1.5,
      elbow: 0.45,
      modes: {},
    });
  }
  function auto(s, placed) {
    const u = all(s, 'unit')[0];
    for (const o of s.items.filter((o) => isNode(o.t) && o.t !== 'unit')) {
      if (placed && o !== placed) continue;
      const box = isPort(o.t) && all(s, o.t === 'sa' ? 'sb' : 'rb').sort((a, b) => dist(a, o) - dist(b, o))[0];
      connect(s, box || u, o);
    }
  }
  function sample() {
    const s = empty();
    const put = (...args) => add(s, ...args);
    for (const [x, y, w, d, kind, name] of [
      [0, 0, 4400, 4000, '卧室', '主卧'],
      [4400, 0, 3000, 4000, '书房'],
      [7400, 0, 3400, 4000, '卧室', '次卧'],
      [0, 4000, 7400, 3600, '客厅', '客餐厅'],
      [7400, 4000, 3400, 1600, '卫生间'],
      [7400, 5600, 3400, 2000, '走廊', '玄关'],
    ])
      put('room', x, y, { w, d, kind, name: name || kind });
    for (const [x, y, angle] of [
      [3550, 4000, 0],
      [5200, 4000, 0],
      [8100, 4000, 0],
      [7400, 4850, 90],
      [7400, 6650, 90],
    ])
      put('door', x, y, { angle });
    put('bed', 1550, 1320);
    put('closet', 4020, 1450, { angle: 90 });
    put('desk', 6000, 520);
    put('bed', 9490, 1350, { w: 1500 });
    put('closet', 7800, 1500, { angle: 90 });
    put('wc', 10000, 4560);
    put('sofa', 750, 6050, { angle: 270 });
    put('desk', 4400, 7050);
    put('beam', 4400, 0, { b: point(4400, 4000), name: '梁 B1' });
    const u = put('unit', 9680, 6520, {
      name: '示例全热交换机',
      w: 900,
      d: 640,
      h: 260,
      qs: 120,
      qr: 120,
      ps: 120,
      pr: 120,
      sensible: 75,
      latent: 60,
      watts: 80,
      noise: 34,
      flange: 160,
      filter: '初效 + 中效',
      extra: '',
      bypass: false,
    });
    const a = put('oa', 10800, 5780),
      b = put('ea', 10800, 7380);
    const box = put('sb', 5640, 4820),
      collect = put('rb', 6650, 6280);
    const link = (a, b, ...v) =>
      connect(
        s,
        a,
        b,
        v.map(([x, y]) => point(x, y)),
      );
    link(a, u, [9680, a.y]);
    link(u, b, [9680, b.y]);
    link(u, box, [8650, 6520], [8650, 4820]);
    link(collect, u, [8100, 6280]);
    link(box, put('sa', 2410, 2880, { az: 180, tilt: 24 }), [5050, 4820], [5050, 2880]);
    link(box, put('sa', 6590, 1350, { az: 90, tilt: 16 }), [6200, 4320]);
    link(box, put('sa', 9480, 2960, { az: 270, tilt: 25 }), [6870, 4450], [6870, 2960]);
    link(box, put('sa', 2180, 5640, { az: 0, tilt: 28 }), [4640, 5640]);
    const back = link(put('ra', 4900, 6440, { q: 90, dia: 180 }), collect);
    back.dia = 110;
    back.inner = 94;
    link(put('ra', 8250, 7050), collect, [6650, 7050]);
    put('window', 1800, 0, { w: 2000 });
    put('window', 9140, 0, { w: 1550 });
    put('window', 0, 5050, { w: 1550, angle: 90, opening: 0 });
    put('window', 10800, 4750, { angle: 90, w: 850, h: 850, sill: 1350 });
    put('fan', 9480, 4470, { name: '卫生间换气扇' });
    return s;
  }

  // Clip a pipe centerline in the beam's local frame, expanded by the outer radius.
  function clip(p, q, b, r) {
    const L = dist(b, b.b),
      c = (b.b.x - b.x) / L,
      d = (b.b.y - b.y) / L;
    const local = (o) => [(o.x - b.x) * c + (o.y - b.y) * d, (o.y - b.y) * c - (o.x - b.x) * d];
    const A = local(p),
      B = local(q);
    let lo = 0,
      hi = 1;
    for (let i = 0; i < 2; i++) {
      const min = (i ? -b.w / 2 : 0) - r,
        max = (i ? b.w / 2 : L) + r,
        v = B[i] - A[i];
      if (Math.abs(v) < 1e-8) {
        if (A[i] < min || A[i] > max) return null;
        continue;
      }
      const u = (min - A[i]) / v,
        w = (max - A[i]) / v;
      lo = Math.max(lo, Math.min(u, w));
      hi = Math.min(hi, Math.max(u, w));
      if (lo > hi) return null;
    }
    return [lo, hi];
  }
  function route(s, e) {
    const a = by(s, e.a),
      b = by(s, e.b),
      pts = [a, ...e.v, b],
      r = e.dia / 2 + e.ins;
    const ds = [0],
      hits = [];
    for (let i = 1; i < pts.length; i++) ds.push(ds[i - 1] + dist(pts[i - 1], pts[i]));
    const len = ds.at(-1);
    function at(v) {
      let i = 1;
      while (i < ds.length - 1 && ds[i] < v) i++;
      const p = pts[i - 1],
        q = pts[i],
        t = (v - ds[i - 1]) / (ds[i] - ds[i - 1] || 1);
      return point(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t);
    }
    for (const beam of all(s, 'beam')) {
      let last,
        n = 0;
      for (let i = 1; i < pts.length; i++) {
        const v = clip(pts[i - 1], pts[i], beam, r);
        if (!v) continue;
        const [lo, hi] = v.map((t) => ds[i - 1] + t * (ds[i] - ds[i - 1]));
        if (last && last.hi >= lo - 0.01) {
          last.hi = hi;
          continue;
        }
        const key = beam.id + '-' + n++;
        last = {
          key,
          beam,
          e,
          lo,
          hi,
          seg: i - 1,
          mode: e.modes[key] || 'ask',
          clear: s.height - beam.h - s.gap - 2 * r,
        };
        hits.push(last);
      }
    }
    const under = hits.filter((h) => h.mode === 'under');
    const cuts = new Set(ds);
    hits.forEach((h) => Object.assign(h, at((h.lo + h.hi) / 2)));
    under.forEach((h) => {
      cuts.add(Math.max(0, h.lo - s.gap));
      cuts.add(Math.min(len, h.hi + s.gap));
    });
    const path = [],
      stops = [...cuts].sort((x, y) => x - y);
    let length = 0,
      turns = e.v.length;
    function push(v, z) {
      const p = { ...at(v), z };
      if (path.length) {
        const q = path.at(-1);
        if (q.z !== z) turns++;
        length += Math.hypot(dist(p, q), p.z - q.z);
      }
      path.push(p);
    }
    for (let i = 1; i < stops.length; i++) {
      const l = stops[i - 1],
        u = stops[i],
        m = (l + u) / 2;
      const z =
        s.height -
        s.gap -
        r -
        Math.max(0, ...under.filter((h) => m >= h.lo - s.gap && m <= h.hi + s.gap).map((h) => h.beam.h));
      if (!path.length || path.at(-1).z !== z) push(l, z);
      push(u, z);
    }
    // Include the vertical connection in both the visible path and its pressure loss.
    // On a facade the last bend is inside the room, leaving a horizontal sleeve.
    const terminal = isPort(a.t) || outside(a.t) ? a : b;
    if (path.length && (isPort(terminal.t) || outside(terminal.t))) {
      const reverse = terminal === a;
      if (reverse) path.reverse();
      const end = path.at(-1),
        prior = path.at(-2);
      const z = elevation(s, terminal);
      const rise = Math.abs(end.z - z);
      if (rise > 0) {
        if (outside(terminal.t) && prior && dist(end, prior) > 1) {
          const t = Math.min(0.5, (e.dia + 140) / dist(end, prior));
          const bend = { x: end.x + (prior.x - end.x) * t, y: end.y + (prior.y - end.y) * t, z: end.z };
          path.splice(-1, 1, bend, { ...bend, z }, { ...end, z });
          turns += 2;
        } else {
          path.push({ ...end, z });
          turns++;
        }
        length += rise;
      }
      if (reverse) path.reverse();
    }
    return {
      e,
      a,
      b,
      pts,
      hits,
      length: length / 1000,
      path,
      turns,
      supply: cold(a.t) || cold(b.t),
      q: 0,
      loss: 0,
      speed: 0,
    };
  }
  function thermalBalance(s, u, qs, qr, infiltration = 0) {
    const sat = (t) => 0.61094 * Math.exp((17.625 * t) / (t + 243.04));
    const humidity = (t, rh) => (0.62198 * sat(t) * rh) / (10132.5 - sat(t) * rh);
    const wo = humidity(s.outT, s.outRH),
      wi = humidity(s.inT, s.inRH);
    const h = (t, w) => 1.006 * t + w * (2501 + 1.86 * t);
    const state = (t, w) => {
      const rh = (10132.5 * w) / (0.62198 + w) / sat(t);
      return { t, w, rh: Math.min(100, rh), wet: rh > 100, h: h(t, w) };
    };
    const outdoor = state(s.outT, wo),
      indoor = state(s.inT, wi);
    const exchange = (from, to, flow) => {
      if (!u || !qs || !qr || u.bypass) return from;
      const f = Math.min(qs, qr) / flow / 100;
      return state(from.t + f * u.sensible * (to.t - from.t), from.w + f * u.latent * (to.w - from.w));
    };
    const supply = exchange(outdoor, indoor, qs),
      exhaust = exchange(indoor, outdoor, qr);
    const mass = 1.2 / 3600;
    const kw = mass * qs * (supply.h - outdoor.h);
    const bypassLoad = mass * (qs + infiltration) * (outdoor.h - indoor.h);
    const load = bypassLoad + kw;
    return {
      outdoor,
      indoor,
      supply,
      exhaust,
      kw,
      load,
      bypassLoad,
      wet: supply.wet || exhaust.wet,
      water: 1.2 * qs * (supply.w - outdoor.w),
      avoided: Math.abs(bypassLoad) - Math.abs(load),
    };
  }
  // Angles in the floor plane are measured clockwise from +X. The normal
  // points out of the grille, so a return draws air along the opposite vector.
  function direction(o) {
    const side = o.face === 'side' || (!o.face && o.t === 'sa' && o.tilt === 90);
    const az = ((o.az || 0) * Math.PI) / 180;
    const tilt = ((side ? 90 : o.t === 'sa' ? o.tilt || 0 : 0) * Math.PI) / 180;
    return { side, dx: Math.cos(az) * Math.sin(tilt), dy: Math.sin(az) * Math.sin(tilt), dz: -Math.cos(tilt) };
  }
  function windowWall(s, o) {
    const wall = facade(s, o);
    if (!wall || wall.d > 1 || !!wall.dx !== !!o.angle) return null;
    const room = home(s, { x: o.x - wall.dx * 10, y: o.y - wall.dy * 10 });
    if (!room) return null;
    const axis = wall.dx ? 'y' : 'x',
      span = wall.dx ? room.d : room.w;
    if (o[axis] - o.w / 2 < room[axis] || o[axis] + o.w / 2 > room[axis] + span) return null;
    // Reject a window overlapping an adjoining room even on a partial shared wall.
    for (const r of all(s, 'room')) {
      if (r === room) continue;
      const b = bounds(r);
      if (
        (wall.dx
          ? o.x + wall.dx * 10 >= b.x && o.x + wall.dx * 10 < b.X
          : o.y + wall.dy * 10 >= b.y && o.y + wall.dy * 10 < b.Y) &&
        Math.min(o[axis] + o.w / 2, b[axis === 'x' ? 'X' : 'Y']) > Math.max(o[axis] - o.w / 2, b[axis])
      )
        return null;
    }
    return { ...wall, room };
  }
  function snapWindow(s, o, resize = false) {
    const wall = facade(s, o);
    if (!wall || wall.d > 700) return false;
    const room = home(s, { x: wall.x - wall.dx * 10, y: wall.y - wall.dy * 10 });
    if (!room) return false;
    const span = wall.dx ? room.d : room.w,
      axis = wall.dx ? 'y' : 'x';
    if (resize) o.w = Math.min(o.w, span - 100);
    Object.assign(o, { x: wall.x, y: wall.y, angle: wall.dx ? 90 : 0 });
    o[axis] = clamp(o[axis], room[axis] + o.w / 2, room[axis] + span - o.w / 2);
    return !!windowWall(s, o);
  }
  // Steady multizone pressure balance. Pressure is in Pa relative to outside at
  // mid-height. Link flow is positive out of zone i. Two window bands let a
  // single opening carry simultaneous inflow and outflow due to buoyancy.
  function roomBalance(s, rooms, flows, warnings) {
    const n = rooms.length,
      zones = {},
      openings = [],
      fans = [],
      windows = {},
      doors = {},
      links = [];
    const index = new Map(rooms.map((r, i) => [r.id, i]));
    const load = new Float64Array(n),
      total = rooms.reduce((sum, r) => sum + r.w * r.d, 0);
    const C = 0.62 * 3600 * Math.sqrt(2 / 1.2);
    const rho = (t) => 353 / (273.15 + t);
    for (const [i, r] of rooms.entries()) {
      zones[r.id] = { pressure: 0, incoming: 0, outgoing: 0, fan: 0, transfer: 0 };
      openings.push({ i, j: -1, c: (C * (s.leakage ?? 100) * 1e-4 * r.w * r.d) / total, ext: 0 });
    }
    for (const o of s.items) {
      if (isPort(o.t) || o.t === 'fan') {
        const r = home(s, o);
        if (!r) {
          if (o.t === 'fan') warnings.push(o.name + ' 位于房间外');
          continue;
        }
        const i = index.get(r.id);
        if (isPort(o.t)) load[i] += (o.t === 'sa' ? 1 : -1) * (flows[o.id] || 0);
        else if (o.on && o.speed > 0) fans.push({ i, o });
      }
      if (o.t === 'door') {
        const dx = o.angle % 180 ? 30 : 0,
          dy = dx ? 0 : 30;
        const a = home(s, point(o.x - dx, o.y - dy)),
          b = home(s, point(o.x + dx, o.y + dy));
        if (a && b && a !== b)
          openings.push({
            i: index.get(a.id),
            j: index.get(b.id),
            c: (C * o.w * (o.closed ? (o.undercut ?? 12) : Math.min(2100, s.height))) / 1e6,
            ext: 0,
            door: o,
          });
        else warnings.push(o.name + ' 未连通两个室内房间，不参与转移风计算');
      }
      if (o.t === 'window') {
        const wall = windowWall(s, o);
        if (!wall) {
          warnings.push(o.name + ' 未完整贴合外墙');
          continue;
        }
        windows[o.id] = { ...wall, inflow: 0, outflow: 0, bands: [] };
        if (o.opening <= 0) continue;
        for (const f of [0.25, 0.75]) {
          const z = o.sill + o.h * f,
            ext = o.wind + ((rho(s.inT) - rho(s.outT)) * 9.81 * (z - s.height / 2)) / 1000;
          openings.push({
            i: index.get(wall.room.id),
            j: -1,
            c: (C * o.w * o.h * o.opening) / 2e8,
            ext,
            win: o,
            z,
          });
        }
      }
    }
    const pressure = new Float64Array(n),
      residual = new Float64Array(n),
      diag = new Float64Array(n);
    function evaluate(p) {
      residual.set(load);
      diag.fill(0);
      for (const e of openings) {
        const dp = p[e.i] - (e.j < 0 ? e.ext : p[e.j]);
        const den = (dp * dp + 1e-12) ** 0.25;
        e.q = (e.c * dp) / den;
        e.g = (e.c / den) * (1 - (0.5 * dp * dp) / (dp * dp + 1e-12));
        residual[e.i] -= e.q;
        diag[e.i] += e.g;
        if (e.j >= 0) {
          residual[e.j] += e.q;
          diag[e.j] += e.g;
        }
      }
      for (const f of fans) {
        const { o, i } = f,
          available = o.maxPa * (o.speed / 100) ** 2 + p[i];
        const k = o.capacity / Math.sqrt(o.maxPa + o.ductPa);
        f.q = k * Math.sqrt(Math.max(0, available));
        residual[i] -= f.q;
        if (available > 0) diag[i] += k / (2 * Math.sqrt(available));
      }
      return dot(residual, residual);
    }
    function dot(a, b) {
      let v = 0;
      for (let i = 0; i < n; i++) v += a[i] * b[i];
      return v;
    }
    // Solve the symmetric pressure Jacobian without allocating a dense matrix.
    function increment() {
      const x = new Float64Array(n),
        r = residual.slice(),
        v = r.map((a, i) => a / diag[i]),
        z = v.slice(),
        Av = x.slice();
      let rz = dot(r, z);
      for (let k = 0; k < Math.min(n * 2, 100) && rz > 1e-16; k++) {
        for (let i = 0; i < n; i++) Av[i] = v[i] * diag[i];
        for (const e of openings)
          if (e.j >= 0) {
            Av[e.i] -= v[e.j] * e.g;
            Av[e.j] -= v[e.i] * e.g;
          }
        const alpha = rz / Math.max(1e-30, dot(v, Av));
        for (let i = 0; i < n; i++) {
          x[i] += alpha * v[i];
          r[i] -= alpha * Av[i];
          z[i] = r[i] / diag[i];
        }
        const next = dot(r, z);
        for (let i = 0; i < n; i++) v[i] = z[i] + (next / rz) * v[i];
        rz = next;
      }
      return x;
    }
    let error = evaluate(pressure);
    for (let k = 0; k < 65 && error > 1e-6; k++) {
      const delta = increment();
      let trial, err;
      for (let step = 1; step >= 1 / 65536; step /= 2) {
        trial = pressure.map((v, i) => v + step * delta[i]);
        err = evaluate(trial);
        if (err < error) break;
      }
      pressure.set(trial);
      error = err;
    }
    if (error > 0.01) warnings.push('房间风量未平衡，请检查门洞、漏风面积或换气扇参数。');
    let incoming = 0,
      outgoing = 0,
      exhaust = 0,
      windowIn = 0,
      windowOut = 0;
    for (const [i, r] of rooms.entries()) zones[r.id].pressure = pressure[i];
    for (const e of openings) {
      const zone = zones[rooms[e.i].id];
      if (e.j >= 0) {
        doors[e.door.id] = e.q;
        links.push({ id: e.door.id, from: rooms[e.i].id, to: rooms[e.j].id, flow: e.q });
        zone.transfer -= e.q;
        zones[rooms[e.j].id].transfer += e.q;
        continue;
      }
      const qin = Math.max(0, -e.q),
        qout = Math.max(0, e.q);
      zone.incoming += qin;
      zone.outgoing += qout;
      incoming += qin;
      outgoing += qout;
      if (e.win) {
        const w = windows[e.win.id];
        w.inflow += qin;
        w.outflow += qout;
        windowIn += qin;
        windowOut += qout;
        w.bands.push({ z: e.z, q: -e.q });
      }
    }
    for (const f of fans) {
      flows[f.o.id] = f.q;
      exhaust += f.q;
      zones[rooms[f.i].id].fan += f.q;
    }
    return {
      zones,
      windows,
      doors,
      links,
      incoming,
      outgoing,
      exhaust,
      windowIn,
      windowOut,
      residual: Math.sqrt(error),
    };
  }
  function solve(s) {
    const rooms = all(s, 'room'),
      u = all(s, 'unit')[0],
      lines = all(s, 'pipe').map((e) => route(s, e));
    const volume = rooms.reduce((v, o) => v + (o.w * o.d * s.height) / 1e9, 0);
    const warnings = [],
      flows = {},
      loads = [],
      totals = [],
      requirements = [];
    if (!u) warnings.push('请先放置新风机并填写参数。');
    for (const o of s.items.filter((o) => o.t === 'oa' || o.t === 'ea')) {
      if ((facade(s, o)?.d ?? Infinity) > 100) warnings.push(o.name + ' 未对准外墙，请检查位置。');
      const radius = 0.825 * (lines.find((l) => l.a === o || l.b === o)?.e.dia || u?.flange || 160);
      const z = elevation(s, o);
      if (z < radius || s.height - z < radius) warnings.push(o.name + ' 的风帽超出层高范围，请调整中心高度。');
    }
    if (missingHeight(s)) warnings.push('局部管底或梁底净高不足，请检查尺寸和过梁方式。');
    for (const supply of [true, false]) {
      const key = supply ? '送风' : '回风',
        leg = lines.filter((l) => l.supply === supply);
      const outside = leg.find((l) => l.a.t === 'oa' || l.b.t === 'ea');
      const paths = [];
      if (u && !outside) warnings.push('缺少连接主机的室外' + (supply ? '取风口' : '排风口'));
      for (const port of all(s, supply ? 'sa' : 'ra')) {
        const end = leg.find((l) => l.a === port || l.b === port);
        const parent = end && (supply ? end.a : end.b);
        const main =
          parent && parent !== u ? leg.find((l) => (supply ? l.b === parent : l.a === parent)) : null;
        if (!home(s, port)) {
          warnings.push(port.name + ' 位于房间外');
          continue;
        }
        if (!end || (parent !== u && !main)) {
          warnings.push(port.name + ' 未接通主机');
          continue;
        }
        if (outside) paths.push({ port, list: [outside, main, end].filter(Boolean) });
      }
      const sum = paths.reduce((v, p) => v + p.port.q, 0);
      const target = u && sum ? ((supply ? u.qs : u.qr) * (s.run ?? 100)) / 100 : 0;
      if (u && !sum && outside) warnings.push(key + '侧没有接通且开启的室内风口');
      for (const p of paths) {
        const q = (target * p.port.q) / sum;
        p.list.forEach((l) => (l.q += q));
        flows[p.port.id] = q;
      }
      for (const l of leg) {
        const e = l.e,
          D = e.inner / 1000;
        l.speed = l.q / 3600 / ((Math.PI * D * D) / 4);
        l.loss = ((e.f * l.length) / D + e.k + e.elbow * l.turns) * 0.6 * l.speed * l.speed;
      }
      const load = Math.max(
        0,
        ...paths.filter((p) => p.port.q).map((p) => p.list.reduce((a, l) => a + l.loss, 0)),
      );
      const ratio = load ? Math.min(1, Math.sqrt((supply ? u.ps : u.pr) / load)) : 1;
      loads.push(load);
      totals.push(target * ratio);
      if (ratio < 1)
        warnings.push(key + '侧所需静压约 ' + Math.ceil(load) + ' Pa，超过设定值，已下调估算风量。');
      paths.forEach((p) => (flows[p.port.id] *= ratio));
      leg.forEach((l) => {
        l.q *= ratio;
        l.speed *= ratio;
        l.loss *= ratio * ratio;
      });
      for (const p of paths) {
        if (flows[p.port.id])
          requirements.push({
            supply,
            port: p.port,
            loss: p.list.reduce((a, l) => a + l.loss, 0),
          });
      }
    }
    for (const box of s.items.filter((o) => o.ports)) {
      const count = lines.filter(
        (l) => (l.a === box || l.b === box) && (isPort(l.a.t) || isPort(l.b.t)),
      ).length;
      if (count > box.ports) warnings.push(box.name + ' 接口不足');
    }
    for (const l of lines) {
      if (l.length < 0.01) warnings.push(l.e.name + ' 长度接近零，请检查端点');
      if (l.e.dia === 75 && (l.q > 35.01 || l.length > 20))
        warnings.push(l.e.name + ' 超出链风单管参考值（35 m³/h 或 20 m）');
    }
    const [qs, qr] = totals;
    const balance = roomBalance(s, rooms, flows, warnings);
    for (const { supply, port, loss } of requirements) {
      const pressure = balance.zones[home(s, port).id].pressure;
      const required = loss + (supply ? pressure : -pressure);
      if (required > (supply ? u.ps : u.pr) + 1)
        warnings.push(
          port.name + ' 计入房间压差后需约 ' + Math.ceil(required) + ' Pa，超过机外静压，预测风量可能偏高。',
        );
    }
    const thermal = thermalBalance(s, u, qs, qr, balance.incoming);
    return {
      rooms,
      volume,
      u,
      lines,
      hits: lines.flatMap((l) => l.hits),
      warnings,
      flows,
      loads,
      qs,
      qr,
      balance,
      ach: volume ? (qs + balance.incoming) / volume : 0,
      thermal,
      heat: qs && qr ? { ...thermal.supply, kw: thermal.kw, wet: thermal.wet } : null,
    };
  }
  function missingHeight(s) {
    return all(s, 'beam').some((b) => b.h >= s.height) || all(s, 'unit').some((u) => u.h + s.gap > s.height);
  }
  return {
    names,
    sizes,
    types,
    by,
    all,
    isNode,
    isPort,
    outside,
    elevation,
    cold,
    dist,
    clamp,
    point,
    bounds,
    furnitureBounds,
    contains,
    home,
    facade,
    windowWall,
    snapWindow,
    direction,
    extent,
    empty,
    add,
    connect,
    auto,
    sample,
    clip,
    route,
    solve,
  };
})();
if (typeof module !== 'undefined') module.exports = Air;
