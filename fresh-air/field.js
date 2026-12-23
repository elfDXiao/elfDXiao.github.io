/* A coarse 3D potential field plus a spreading jet at each diffuser.
   All dimensions in mm. Display time is accelerated independently of duct sizing. */
function createField(s) {
  const { all, extent, clamp, furnitureBounds, contains, isPort, home } = Air;
  const area = extent(s),
    rooms = all(s, 'room'),
    doors = all(s, 'door').filter((o) => !o.closed);
  const step = Math.max(220, Math.ceil(Math.max(area.w, area.d) / 80), Math.ceil(s.height / 16));
  const X = area.x - step,
    Y = area.y - step,
    nx = Math.ceil(area.w / step) + 3,
    ny = Math.ceil(area.d / step) + 3;
  const plane = nx * ny,
    nz = Math.ceil(s.height / step),
    n = plane * nz;
  const voxels = new Int32Array(n),
    active = [],
    links = new Int32Array(n * 6),
    degree = new Uint8Array(n);
  const phi = new Float32Array(n),
    src = new Float32Array(n);
  const dirs = [-1, 1, -nx, nx, -plane, plane];
  const solid = s.items.filter((o) => Air.sizes[o.t] && !Air.isNode(o.t)).map(furnitureBounds);
  const beams = all(s, 'beam');
  const idx = (x, y, z) =>
    Math.floor((x - X) / step) + nx * Math.floor((y - Y) / step) + plane * Math.floor(z / step);
  const center = (i) => ({
    x: X + ((i % nx) + 0.5) * step,
    y: Y + ((Math.floor(i / nx) % ny) + 0.5) * step,
    z: (Math.floor(i / plane) + 0.5) * step,
  });
  for (let i = 0; i < n; i++) {
    const p = center(i),
      room = rooms.find((r) => contains(r, p));
    if (!room || p.z > s.height || solid.some((b) => p.z >= b.bottom && p.z < b.top && contains(b, p)))
      continue;
    if (beams.some((b) => p.z > s.height - b.h && Air.clip(p, p, b, 0))) continue;
    voxels[i] = room.id;
    active.push(i);
  }
  function opening(p, q) {
    return (
      p.z <= 2100 &&
      doors.some((o) =>
        o.angle % 180
          ? Math.abs((p.x + q.x) / 2 - o.x) <= step * 0.65 && Math.abs(p.y - o.y) < o.w / 2
          : Math.abs((p.y + q.y) / 2 - o.y) <= step * 0.65 && Math.abs(p.x - o.x) < o.w / 2,
      )
    );
  }
  for (const i of active) {
    for (let k = 0; k < 6; k++) {
      const j = i + dirs[k];
      const ok = voxels[j] && (voxels[i] === voxels[j] || opening(center(i), center(j)));
      links[6 * i + k] = ok ? j : i;
      if (ok) degree[i]++;
    }
  }
  let jets = [],
    particles = [],
    passes = 0;
  function configure(m) {
    src.fill(0);
    passes = 0;
    const emitters = s.items.filter((o) => (isPort(o.t) || o.t === 'fan') && m.flows[o.id] > 0);
    for (const o of all(s, 'window')) {
      const win = m.balance.windows[o.id];
      if (!win) continue;
      win.bands.forEach(({ q, z }, i) => {
        if (Math.abs(q) < 0.1) return;
        emitters.push({
          id: -o.id * 2 - i,
          t: 'window',
          x: o.x - win.dx * 90,
          y: o.y - win.dy * 90,
          elevation: z,
          face: 'side',
          az: (Math.atan2(-win.dy, -win.dx) * 180) / Math.PI,
          dia: clamp((o.w * o.opening) / 100, 160, 650),
          spread: 62,
          flow: q,
        });
      });
    }
    jets = emitters
      .map((o) => {
        const p = { x: o.x, y: o.y, z: Air.elevation(s, o) },
          room = home(s, o);
        if (!room) return null;
        const normal = Air.direction(o);
        const j = {
          ...p,
          id: o.id,
          q: Math.abs(o.flow ?? m.flows[o.id]),
          inlet: o.t === 'sa' || o.flow > 0,
          ...normal,
          spread: Math.tan(((o.spread ?? 32) * Math.PI) / 360),
          dia: o.dia,
        };
        let best = Infinity,
          cell = -1;
        for (const i of active) {
          if (voxels[i] !== room.id) continue;
          const a = center(i),
            d = (a.x - p.x) ** 2 + (a.y - p.y) ** 2 + (a.z - p.z) ** 2;
          if (d < best) {
            best = d;
            cell = i;
          }
        }
        if (cell < 0) return null;
        src[cell] += ((j.inlet ? 1 : -1) * j.q) / 30;
        j.cell = cell;
        j.seed = center(cell);
        return j;
      })
      .filter(Boolean);
    const old = particles;
    particles = [];
    for (const j of jets) {
      const count = clamp(Math.round(((j.inlet ? 180 : 88) * j.q) / 30), 45, 430);
      for (let k = 0; k < count && particles.length < 4200; k++) {
        const p = old[particles.length];
        if (
          p &&
          p.jet.id === j.id &&
          p.jet.inlet === j.inlet &&
          p.jet.dx === j.dx &&
          p.jet.dy === j.dy &&
          p.jet.side === j.side &&
          Math.hypot(p.jet.x - j.x, p.jet.y - j.y, p.jet.z - j.z) < 80
        ) {
          p.jet = j;
          particles.push(p);
        } else particles.push(spawn(j, true));
      }
    }
  }
  function spawn(j, random) {
    const p = { jet: j, life: random ? Math.random() * 4 : 3 + Math.random() * 3, seed: Math.random() * 6.28 };
    for (let k = 0; k < 12; k++) {
      const theta = Math.random() * Math.PI * 2;
      const radius = j.inlet ? j.dia * Math.random() * 0.38 : 350 + Math.random() * 1450;
      if (j.side) {
        const forward = j.inlet ? 35 : radius,
          spread = j.inlet ? radius : radius * 0.55;
        p.x = j.x + j.dx * forward - j.dy * spread * Math.cos(theta);
        p.y = j.y + j.dy * forward + j.dx * spread * Math.cos(theta);
        p.z = j.z + spread * Math.sin(theta);
      } else {
        p.x = j.x + Math.cos(theta) * radius;
        p.y = j.y + Math.sin(theta) * radius;
        p.z = j.z - (j.inlet ? 30 : Math.random() * Math.min(1650, j.z - 10));
      }
      if (p.z > s.height || p.z < 0) continue;
      if (p.x < X || p.y < Y || p.x >= X + nx * step || p.y >= Y + ny * step) continue;
      p.i = idx(p.x, p.y, p.z);
      if (voxels[p.i] === voxels[j.cell] && p.z > 0) return p;
    }
    return Object.assign(p, j.seed, { i: j.cell });
  }
  // A small leakage term keeps sealed or unbalanced components well conditioned.
  function relax() {
    for (let pass = 0; pass < 5 && passes < 150; pass++, passes++) {
      for (let k = 0; k < active.length; k++) {
        const i = active[k],
          v = i * 6;
        let sum = src[i];
        for (let t = v; t < v + 6; t++) sum += phi[links[t]];
        phi[i] += 1.56 * ((sum - (6 - degree[i]) * phi[i]) / (degree[i] + 0.003) - phi[i]);
      }
    }
  }
  function advance(dt, time, draw) {
    relax();
    for (let k = 0; k < particles.length; k++) {
      const p = particles[k],
        j = p.jet,
        i = p.i * 6;
      const x = p.x,
        y = p.y,
        z = p.z;
      let u = phi[links[i]] - phi[links[i + 1]],
        v = phi[links[i + 2]] - phi[links[i + 3]],
        w = phi[links[i + 4]] - phi[links[i + 5]];
      const g = 360 / (0.008 + Math.hypot(u, v, w));
      u *= g;
      v *= g;
      w *= g;
      let returnDistance = Infinity;
      for (const a of jets) {
        if (voxels[a.cell] !== voxels[p.i]) continue;
        const dx = x - a.x,
          dy = y - a.y,
          dz = z - a.z,
          d2 = dx * dx + dy * dy + dz * dz;
        if (a.inlet) {
          const l = dx * a.dx + dy * a.dy + dz * a.dz;
          if (l < -80) continue;
          const r = a.dia * 0.7 + Math.max(0, l) * a.spread;
          const gain =
            (Math.min(2900, 2300 * (a.q / 30) * (125 / a.dia) ** 2) *
              Math.exp(-Math.max(0, d2 - l * l) / (r * r))) /
            (1 + l / 1900);
          u += gain * (a.dx + ((dx - l * a.dx) / r) * a.spread);
          v += gain * (a.dy + ((dy - l * a.dy) / r) * a.spread);
          w += gain * (a.dz + ((dz - l * a.dz) / r) * a.spread);
        } else {
          returnDistance = Math.min(returnDistance, Math.sqrt(d2));
          if (d2 < 22000) p.life = 0;
          const front = clamp((dx * a.dx + dy * a.dy + dz * a.dz) / Math.sqrt(d2 + 1), 0, 1);
          const gain =
            ((0.08 + 0.92 * front) * Math.min(2200, (850 * a.q) / 35 / (0.25 + d2 / 1800000))) /
            Math.sqrt(d2 + 1);
          u -= dx * gain;
          v -= dy * gain;
          w -= dz * gain;
        }
      }
      const mix = j.inlet ? 100 + j.spread * 330 : 110;
      u += mix * Math.sin(p.seed * 5 + time * 3.1);
      v += mix * Math.cos(p.seed * 7 + time * 3.3);
      w += mix * 0.65 * Math.sin(p.seed * 3 + time * 2);
      const scale = Math.min(dt, (step * 0.6) / (Math.hypot(u, v, w) + 1));
      const move = (axis, d, neg) => {
        const dest = p[axis] + d * scale;
        const c = idx(axis === 'x' ? dest : p.x, axis === 'y' ? dest : p.y, axis === 'z' ? dest : p.z);
        if (c === p.i || links[p.i * 6 + neg + (d > 0 ? 1 : 0)] === c) {
          p[axis] = dest;
          p.i = c;
        }
      };
      move('x', u, 0);
      move('y', v, 2);
      move('z', w, 4);
      if ((p.life -= dt) <= 0) particles[k] = spawn(j, false);
      else {
        const travel = Math.hypot(x - j.x, y - j.y, z - j.z);
        const towardsReturn = clamp(1 - returnDistance / 1600, 0, 1);
        const colour = j.inlet ? 0.42 * clamp(travel / 2000, 0, 1) : 0.57;
        draw(p, x, y, z, colour + (1 - colour) * towardsReturn ** 1.35);
      }
    }
  }
  return { configure, advance };
}
