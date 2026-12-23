function createSpace(canvas, tags, events) {
  const T = THREE,
    { all, extent, bounds, isPort, isNode, cold, clamp } = Air;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 10, 2000000);
  const world = new T.Scene(),
    shell = new T.Group(),
    services = new T.Group(),
    ducts = new T.Group();
  const sun = new T.DirectionalLight(0xfff1d6, 0.53);
  sun.position.set(-4, 9, 5);
  world.add(shell, services, ducts, new T.HemisphereLight(0xfffaf0, 0x8393a6, 0.59), sun);
  const cube = new T.BoxGeometry(),
    tube = new T.CylinderGeometry(0.5, 0.5, 1, 18),
    ball = new T.SphereGeometry(0.5, 12, 8);
  const mats = new Map();
  function mesh(g, geo, x, y, z, w, d, h, col, opacity = 1, light = false) {
    const key = [col, opacity, light].join('-');
    if (!mats.has(key)) {
      const M = light ? T.MeshBasicMaterial : T.MeshLambertMaterial;
      mats.set(key, new M({ color: col, opacity, transparent: opacity < 1, depthWrite: opacity === 1 }));
    }
    const obj = new T.Mesh(geo, mats.get(key));
    obj.scale.set(w, h, d);
    obj.position.set(x, z, y);
    g.add(obj);
    return obj;
  }
  const box = (g, ...params) => mesh(g, cube, ...params);
  function segment(group, a, b, w, h, z, col, opacity = 1) {
    const o = box(group, (a.x + b.x) / 2, (a.y + b.y) / 2, z, Air.dist(a, b) + 1, w, h, col, opacity);
    o.rotation.y = -Math.atan2(b.y - a.y, b.x - a.x);
    return o;
  }
  const up = new T.Vector3(0, 1, 0);
  const vector = (p) => new T.Vector3(p.x, p.z, p.y);
  function cylinder(a, b, d, col) {
    const delta = vector(b).sub(vector(a));
    if (delta.length() < 0.01) return;
    const pipe = mesh(
      ducts,
      tube,
      (a.x + b.x) / 2,
      (a.y + b.y) / 2,
      (a.z + b.z) / 2,
      d,
      d,
      delta.length(),
      col,
      0.68,
    );
    pipe.quaternion.setFromUnitVectors(up, delta.normalize());
  }
  let s,
    m,
    field,
    showPipes = true,
    full = true,
    showTags = true,
    paused = false,
    speed = 1;
  let w = 0,
    h = 0,
    zoom = 1,
    yaw = -0.32,
    tilt = 0.74,
    range = 14500,
    timer = 0;
  const ruler = document.createElement('div');
  ruler.id = 'wallHeight';
  const corners = new Map();
  let lastHeight;
  const center = new T.Vector3(),
    pins = [],
    rotors = [],
    transfers = [],
    targets = [],
    paths = [],
    outdoor = [];
  let drag,
    visible = false,
    raf,
    last;
  const grid = new T.GridHelper(60000, 60, 0x648187, 0x648187);
  grid.position.y = -230;
  grid.material.transparent = true;
  grid.material.opacity = 0.15;
  world.add(grid);
  function furnish(o) {
    const { w, d, h } = o,
      group = new T.Group();
    group.position.set(o.x, Air.furnitureBounds(o).bottom, o.y);
    group.rotation.y = (-o.angle * Math.PI) / 180;
    shell.add(group);
    const part = (...args) => box(group, ...args);
    const wood = 0x905e3b,
      oak = 0xd7ac72,
      linen = 0xf3e7d0,
      cloth = 0x719491;
    if (o.t === 'bed') {
      part(0, 0, h * 0.25, w, d, h * 0.5, wood);
      part(0, 0, h * 0.69, w - 45, d - 40, h * 0.4, linen);
      part(0, -d * 0.47, h * 0.7, w, 80, h * 1.4, wood);
      part(0, d * 0.13, h * 0.91, w, d * 0.68, h * 0.21, cloth);
      part(0, -d * 0.14, h * 1.03, w, d * 0.1, 40, 0xa7c2b6);
      for (const i of [-1, 1]) part(i * w * 0.235, -d * 0.32, h * 0.95, w * 0.4, d * 0.19, h * 0.2, 0xfff9e9);
    } else if (o.t === 'sofa') {
      part(0, 0, h * 0.24, w, d, h * 0.38, 0x41615f);
      for (const i of [-1, 0, 1]) {
        part(i * w * 0.285, d * 0.08, h * 0.47, w * 0.28, d * 0.77, h * 0.22, cloth);
        part(i * w * 0.285, -d * 0.36, h * 0.7, w * 0.28, d * 0.24, h * 0.6, 0x618381);
      }
      for (const i of [-1, 1]) part(i * w * 0.46, 0, h * 0.47, w * 0.08, d, h * 0.6, cloth);
    } else if (o.t === 'desk') {
      part(0, 0, h - 35, w, d, 70, oak);
      for (const i of [-1, 1]) part(i * w * 0.44, 0, h * 0.46, 60, d * 0.9, h * 0.92, wood);
      part(0, -d * 0.2, h + 173, w * 0.35, 65, 290, 0x45535a);
      part(0, d * 0.15, h + 15, w * 0.32, 130, 30, 0x59615b);
    } else if (o.t === 'wc') {
      mesh(group, tube, 0, d * 0.1, h * 0.26, w * 0.84, d * 0.65, h * 0.52, linen);
      mesh(group, tube, 0, d * 0.1, h * 0.54, w, d * 0.75, h * 0.12, 0xffffff);
      mesh(group, tube, 0, d * 0.1, h * 0.61, w * 0.66, d * 0.52, 15, 0x879aa3);
      part(0, -d * 0.36, h * 0.52, w, d * 0.26, h * 0.96, linen);
    } else if (o.t === 'wallCab' || o.t === 'baseCab') {
      const hanging = o.t === 'wallCab';
      const plinth = hanging ? 0 : h * 0.1;
      const counter = hanging ? 0 : h * 0.05;
      const face = h - plinth - counter;
      const n = clamp(Math.round(w / 550), 1, 8);
      if (!hanging) {
        part(0, -d * 0.04, plinth / 2, w * 0.94, d * 0.9, plinth, 0x624732);
        part(0, 0, h - counter / 2, w, d, counter, 0xeee1cc);
      }
      part(0, -0.04 * d, plinth + face / 2, w, d * 0.92, face, hanging ? 0xb1a083 : wood);
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) / n - 0.5) * w;
        part(x, d * 0.447, plinth + face / 2, (w * 0.97) / n, d * 0.06, face * 0.97, hanging ? linen : oak);
        part(
          x,
          d * 0.488,
          plinth + face * (hanging ? 0.1 : 0.88),
          (w * 0.32) / n,
          d * 0.024,
          face * 0.026,
          0x514135,
        );
      }
    } else if (o.t === 'bookcase') {
      const rows = clamp(Math.round(h / 350), 1, 8);
      const pitch = h / rows;
      const thick = Math.min(22, pitch * 0.08, w * 0.06);
      const colors = [0x92563e, 0x547977, 0xd6a257, 0xe6dcc9, 0x354d5c];
      part(0, -d * 0.46, h / 2, w, d * 0.08, h, 0x63462e);
      for (const sign of [-1, 1]) part((sign * (w - thick)) / 2, 0, h / 2, thick, d, h, wood);
      for (let i = 0; i <= rows; i++) part(0, 0, thick / 2 + (i * (h - thick)) / rows, w, d, thick, oak);
      for (let i = 0; i < rows; i++) {
        const base = thick + (i * (h - thick)) / rows;
        const clear = (h - thick) / rows - thick;
        for (let j = 0; j < 7; j++) {
          const bookH = clear * (0.61 + ((i + 3 * j) % 5) * 0.08);
          const x = (i % 2 ? 1 : -1) * w * (0.38 - 0.086 * j);
          part(x, d * 0.07, base + bookH / 2, w * 0.08, d * 0.76, bookH, colors[(i + j) % colors.length]);
        }
      }
    } else {
      part(0, 0, h / 2, w, d, h, wood);
      for (let i = -1; i <= 1; i++) part((i * w) / 3, d / 2, h / 2, w * 0.32, 36, h * 0.95, oak);
    }
  }
  function architecture() {
    shell.clear();
    corners.clear();
    const ceiling = s.height;
    const cut = full ? ceiling : 650;
    function corner(x, y) {
      corners.set(x + ',' + y, new T.Vector3(x, 0, y));
    }
    const edges = new Map(),
      doors = [...all(s, 'door'), ...all(s, 'window').filter((o) => m.balance.windows[o.id])];
    function wall(axis, fixed, start, end) {
      const key = axis + fixed;
      if (!edges.has(key)) edges.set(key, { axis, fixed, parts: [] });
      edges.get(key).parts.push([start, end]);
    }
    for (const room of m.rooms) {
      const { x, y, X, Y, w, d } = bounds(room);
      const tile = ['卫生间', '厨房', '阳台'].includes(room.kind);
      corner(x, y);
      corner(X, y);
      corner(x, Y);
      corner(X, Y);
      if (s.slab > 10) box(shell, x + w / 2, y + d / 2, -(s.slab + 10) / 2, w, d, s.slab - 10, 0x766758);
      box(shell, x + w / 2, y + d / 2, -5, w - 15, d - 15, 10, tile ? 0xa0b4b4 : 0xcfb68e);
      for (let t = 350; t < d; t += 350) box(shell, x + w / 2, y + t, 2, w, 9, 2, 0x917b62, 0.55);
      wall('x', y, x, X);
      wall('x', Y, x, X);
      wall('y', x, y, Y);
      wall('y', X, y, Y);
    }
    for (const { axis, fixed, parts } of edges.values()) {
      const horizontal = axis === 'x';
      const merged = [];
      for (const [a, b] of parts.sort((a, b) => a[0] - b[0])) {
        if (merged.length && merged.at(-1)[1] >= a) merged.at(-1)[1] = Math.max(merged.at(-1)[1], b);
        else merged.push([a, b]);
      }
      const slots = doors
        .filter((o) => !!(o.angle % 180) !== horizontal && Math.abs((horizontal ? o.y : o.x) - fixed) < 60)
        .map((o) => [o[axis] - o.w / 2, o[axis] + o.w / 2, o])
        .sort((a, b) => a[0] - b[0]);
      const p = (t) => (horizontal ? { x: t, y: fixed } : { x: fixed, y: t });
      function draw(a, b, bottom = 0, cap = ceiling) {
        const top = Math.min(cap, cut);
        if (b <= a || top <= bottom) return;
        segment(shell, p(a), p(b), 110, top - bottom, (bottom + top) / 2, 0xe4daca, full ? 0.27 : 1);
        const trim = Math.min(24, top - bottom);
        segment(shell, p(a), p(b), 118, trim, top - trim / 2, 0xffefd3, full ? 0.78 : 1);
      }
      for (let [a, b] of merged) {
        for (const [l, r, o] of slots) {
          if (r <= a || l >= b) continue;
          draw(a, l);
          if (o.t === 'window') {
            draw(Math.max(l, a), Math.min(r, b), 0, o.sill);
            draw(Math.max(l, a), Math.min(r, b), o.sill + o.h);
          } else {
            const left = Math.max(l, a),
              right = Math.min(r, b);
            draw(left, right, 2100);
            if (o.closed) {
              const z = o.undercut ?? 12,
                top = Math.min(2100, cut);
              segment(shell, p(left), p(right), 46, top - z, (top + z) / 2, 0x98673c, full ? 0.8 : 1);
            }
            if (full) {
              const doorTop = Math.min(2100, ceiling);
              for (const t of [left, right]) {
                const pt = p(t);
                box(
                  shell,
                  pt.x,
                  pt.y,
                  doorTop / 2,
                  horizontal ? 28 : 112,
                  horizontal ? 112 : 28,
                  doorTop,
                  0xe7c99e,
                  0.7,
                );
              }
              segment(shell, p(left), p(right), 112, 24, doorTop - 12, 0xe7c99e, 0.7);
            }
          }
          a = Math.max(a, r);
        }
        draw(a, b);
      }
    }
    if (full) {
      for (const v of corners.values()) box(shell, v.x, v.z, ceiling / 2, 38, 38, ceiling, 0xffe6bf, 0.72);
    }
    for (const o of s.items) {
      if (Air.sizes[o.t] && !isNode(o.t)) furnish(o);
      if (o.t === 'beam') segment(shell, o, o.b, o.w, o.h, s.height - o.h / 2, 0xc59659, 0.8);
    }
  }
  const tint = (o) => (cold(o.t) ? 0x04cebd : 0xf88136);
  // Local +Z points outside. The pressed shell runs from the wall to an
  // oblique screened mouth. All fittings scale with the connected pipe.
  const hoodSkin = new T.SphereGeometry(1, 48, 24, 0, Math.PI, 0, Math.PI / 2);
  const verts = hoodSkin.attributes.position;
  for (let i = 0; i < verts.count; i++) {
    const x = verts.getX(i),
      y = verts.getY(i),
      z = verts.getZ(i);
    verts.setXYZ(i, x * 0.71, y * 0.98 + z * 0.36 - 0.26, z * 0.84);
  }
  hoodSkin.computeVertexNormals();
  const rim = new T.TorusGeometry(0.79, 0.024, 10, 64);
  const lip = new T.TorusGeometry(1, 0.026, 8, 48, Math.PI);
  const steel = new T.MeshPhongMaterial({
    color: 0x9daab3,
    specular: 0xffffff,
    shininess: 36,
    side: T.DoubleSide,
  });
  const glint = new T.MeshPhongMaterial({ color: 0xd3dde0, specular: 0xffffff, shininess: 24 });
  const highlight = new T.DirectionalLight(0xd0edff, 0.95);
  highlight.position.set(4, -1, 3);
  highlight.layers.set(1);
  world.add(highlight);
  let focusId = null;
  function hood(o, z, diameter, dir) {
    const group = new T.Group(),
      base = 65;
    group.position.set(o.x + dir.dx * base, z, o.y + dir.dy * base);
    group.rotation.y = Math.atan2(dir.dx, dir.dy);
    group.scale.setScalar(diameter);
    services.add(group);
    function metal(geo, mat, x, y, z) {
      const obj = new T.Mesh(geo, mat);
      obj.position.set(x, y, z);
      obj.layers.enable(1);
      group.add(obj);
      return obj;
    }
    const mount = (d, depth, z, c) => {
      const a = mesh(group, tube, 0, z, 0, d, d, depth, c);
      a.rotation.x = Math.PI / 2;
      return a;
    };
    mount(1, base / diameter + 0.05, -base / diameter / 2, 0x687983);
    mount(1.65, 0.06, 0, 0x566470);
    mount(1.59, 0.06, 0.045, 0xb8c5cf);
    mount(1.17, 0.018, 0.082, 0x9cabb4);
    metal(rim, glint, 0, 0, 0.078);
    metal(hoodSkin, steel, 0, 0, 0.097);
    for (const k of [-1, 1])
      for (const j of [-1, 1]) {
        const bolt = mesh(group, tube, k * 0.57, 0.099, j * 0.48, 0.079, 0.079, 0.025, 0x627582);
        bolt.rotation.x = Math.PI / 2;
        box(group, k * 0.57, 0.114, j * 0.48, 0.058, 0.008, 0.012, 0x17262d).rotation.z = k * 0.5;
      }
    const mouth = new T.Group();
    mouth.position.set(0, -0.26, 0.097);
    mouth.rotation.x = Math.atan2(0.84, 0.36);
    group.add(mouth);
    const ring = metal(lip, glint, 0, 0, 0);
    mouth.add(ring);
    ring.scale.set(0.71, 0.914, 1);
    const inset = new T.Mesh(screenInset, screenBacking);
    inset.position.z = -0.015;
    inset.scale.set(0.71, 0.914, 1);
    mouth.add(inset);
    for (let i = -14; i <= 14; i++) {
      const x = i / 15,
        h = 0.91 * Math.sqrt(1 - x * x);
      box(mouth, 0.71 * x, 0, h / 2, 0.009, 0.01, h, 0x69767c);
    }
    for (let i = 0; i < 19; i++) {
      const q = i / 19;
      box(mouth, 0, 0.008, q * 0.91, 1.42 * Math.sqrt(1 - q * q), 0.014, 0.012, 0x8999a4);
    }
    for (let i = 0; i < 5; i++) {
      const q = (i + 0.4) / 5;
      box(mouth, 0, 0.032, q * 0.91, 1.42 * Math.sqrt(1 - q * q), 0.075, 0.029, 0xc3d2d9).rotation.x = -0.45;
    }
    const anchor = new T.Vector3(
      o.x + dir.dx * (base + 0.52 * diameter),
      z - 0.08 * diameter,
      o.y + dir.dy * (base + 0.52 * diameter),
    );
    targets.push({ o, disc: { position: anchor }, z: anchor.y });
    return { x: anchor.x, y: anchor.z, z: anchor.y, diameter, dir, hot: o.t === 'ea' };
  }
  const screenInset = new T.CircleGeometry(1, 48, 0, Math.PI);
  const screenBacking = new T.MeshBasicMaterial({ color: 0x13242c, side: T.DoubleSide });
  function buildLines() {
    rotors.length = transfers.length = 0;
    grid.visible = focusId === null;
    services.clear();
    ducts.clear();
    targets.length = paths.length = pins.length = outdoor.length = 0;
    tags.replaceChildren(ruler);
    function pin(o, z, name) {
      const el = document.createElement('span');
      el.className = o.t;
      el.textContent = name;
      tags.append(el);
      pins.push({ el, v: new T.Vector3(o.x, z, o.y), port: isPort(o.t) || Air.outside(o.t), id: o.id });
    }
    for (const o of all(s, 'door')) {
      const q = m.balance.doors[o.id] || 0;
      if (Math.abs(q) < 1) continue;
      transfers.push({
        x: o.x,
        y: o.y,
        z: o.closed ? (o.undercut ?? 12) / 2 : 960,
        spread: o.closed ? (o.undercut ?? 12) * 0.32 : 380,
        q,
        dx: o.angle % 180 ? 1 : 0,
        dy: o.angle % 180 ? 0 : 1,
        width: o.w * 0.65,
        span: 850,
        door: true,
      });
    }
    for (const o of all(s, 'window')) {
      const win = m.balance.windows[o.id];
      if (!win) continue;
      const z = o.sill + o.h / 2,
        group = new T.Group();
      group.position.set(o.x, z, o.y);
      group.rotation.y = (-o.angle * Math.PI) / 180;
      services.add(group);
      const frame = 0x436273;
      const panel = (o.w * (1 - o.opening / 100)) / 2;
      for (const sign of [-1, 1]) {
        box(group, (sign * o.w) / 2, 0, 0, 46, 90, o.h + 44, frame);
        box(group, 0, 0, (sign * o.h) / 2, o.w, 90, 45, frame);
        if (panel > 2) {
          box(group, (sign * (o.w - panel)) / 2, 0, 0, panel, 15, o.h, 0x68d2f3, 0.33);
          box(group, sign * (o.w / 2 - panel), 0, 0, 27, 62, o.h, frame);
        }
      }
      targets.push({ o, disc: group, z });
      for (const band of win.bands)
        if (Math.abs(band.q) > 1)
          transfers.push({
            x: o.x,
            y: o.y,
            z: band.z,
            q: band.q,
            dx: -win.dx,
            dy: -win.dy,
            width: (o.w * o.opening) / 100,
            span: 1020,
          });
      if (o.opening) pin(o, z + o.h / 2 + 80, '窗 · ' + o.opening + '%');
    }
    for (const o of all(s, 'fan')) {
      const z = Air.elevation(s, o),
        size = Math.max(320, o.dia * 1.4);
      const disc = box(services, o.x, o.y, z, size, size, 75, 0xe6e7de);
      mesh(services, tube, o.x, o.y, z + 40, size * 0.86, size * 0.86, 12, 0x24353a);
      const rotor = new T.Group();
      rotor.position.set(o.x, z + 52, o.y);
      services.add(rotor);
      if (o.on) rotors.push({ rotor, speed: o.speed });
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const blade = mesh(
          rotor,
          ball,
          size * 0.22 * Math.cos(a),
          size * 0.22 * Math.sin(a),
          0,
          size * 0.38,
          size * 0.17,
          20,
          o.on ? 0xff7839 : 0x889da2,
        );
        blade.rotation.y = -a + 0.42;
      }
      targets.push({ o, disc, z });
      pin(o, z + 200, '排风扇 · ' + (o.on ? Math.round(m.flows[o.id] || 0) : '关'));
    }
    for (const l of m.lines) {
      const { path, e } = l,
        colour = l.supply ? 0x10cfc1 : 0xff863d;
      for (let i = 1; i < path.length; i++) {
        cylinder(path[i - 1], path[i], e.dia, colour);
        if (i > 1) {
          const p = path[i - 1];
          mesh(ducts, ball, p.x, p.y, p.z, e.dia, e.dia, e.dia, colour);
        }
      }
      if (l.q && l.length > 0.01) {
        const curve = new T.CurvePath();
        for (let i = 1; i < path.length; i++)
          if (vector(path[i]).distanceTo(vector(path[i - 1])) > 0.01)
            curve.add(new T.LineCurve3(vector(path[i - 1]), vector(path[i])));
        paths.push({ curve, len: l.length, rate: Math.max(0.5, l.speed * 0.45), hot: !l.supply });
      }
    }
    for (const o of s.items.filter((o) => isNode(o.t))) {
      const col = tint(o),
        z = o.w ? s.height - s.gap - o.h / 2 : Air.elevation(s, o);
      if (o.w) {
        const { w, d } = bounds(o);
        box(ducts, o.x, o.y, z, w, d, o.h, o.t === 'unit' ? 0xddd6bd : col);
        if (o.t === 'unit') {
          for (let i = -1; i <= 1; i += 2)
            mesh(ducts, tube, o.x + w * 0.22 * i, o.y, z + o.h / 2 + 8, w * 0.32, d * 0.48, 18, 0x35484e);
        }
      } else if (Air.outside(o.t)) {
        const line = m.lines.find((l) => l.a === o || l.b === o);
        const dir = Air.facade(s, o) || { dx: 1, dy: 0 };
        const D = line?.e.dia || m.u?.flange || 160;
        const vent = hood(o, z, D, dir);
        if (line?.q) outdoor.push({ ...vent, q: line.q });
        if (o.id === focusId) {
          center.set(vent.x, z - D * 0.27, vent.y);
          const panel = box(services, o.x, o.y, z, D * 8, 110, D * 7, 0x968b7f);
          panel.rotation.y = Math.atan2(dir.dx, dir.dy);
        }
      } else if (Air.direction(o).side) {
        const { dx, dy } = Air.direction(o),
          size = Math.max(o.dia, 250);
        const disc = new T.Group();
        disc.position.set(o.x, z, o.y);
        disc.rotation.y = Math.atan2(dx, dy);
        services.add(disc);
        box(disc, 0, 0, 0, size * 1.4, size * 0.7, size, col);
        box(disc, 0, size * 0.36, 0, size * 1.23, 15, size * 0.8, 0x16343c);
        for (let i = -2; i <= 2; i++) box(disc, 0, size * 0.41, i * size * 0.15, size * 1.24, 34, 13, 0xf2efdc);
        targets.push({ o, disc, z });
      } else {
        const g = services,
          size = Math.max(o.dia, 260);
        const disc = mesh(g, tube, o.x, o.y, z, size, size, 110, col, 1, true);
        mesh(g, tube, o.x, o.y, z + 60, size * 0.68, size * 0.68, 12, 0x193b42);
        mesh(g, tube, o.x, o.y, z + 70, size * 0.38, size * 0.38, 18, col, 1, true);
        targets.push({ o, disc, z });
      }
      const name = isPort(o.t) ? o.name + ' · ' + Math.round(m.flows[o.id] || 0) : Air.names[o.t];
      pin(o, z + 220, focusId === o.id ? name + ' · 中心高 ' + z + ' mm' : name);
    }
    for (const hit of m.hits) {
      const p = hit;
      mesh(
        ducts,
        ball,
        p.x,
        p.y,
        s.height + 60,
        145,
        145,
        145,
        p.mode === 'under' ? 0x77ec9a : 0xff3932,
        1,
        true,
      );
    }
    ducts.visible = showPipes;
    project();
  }
  // Orthographic projection keeps uprights vertical. Measure the actual
  // leftmost room corner so the dimension follows orbit, pan and zoom.
  function projectHeight() {
    ruler.hidden = true;
    if (!full || !showTags || focusId !== null || !corners.size || !w || !h) return;
    let anchor,
      left = Infinity;
    for (const v of corners.values()) {
      const x = v.clone().project(camera).x;
      if (x < left) {
        left = x;
        anchor = v;
      }
    }
    const top = ((1 - anchor.clone().setY(s.height).project(camera).y) * h) / 2;
    const bottom = ((1 - anchor.clone().project(camera).y) * h) / 2;
    const x = ((left + 1) * w) / 2 - 16;
    if (bottom - top < 46 || x < 21 || x >= w || top < 0 || bottom > h) return;
    ruler.style.left = x + 'px';
    ruler.style.top = top + 'px';
    ruler.style.height = bottom - top + 'px';
    ruler.dataset.label = (bottom - top >= 90 ? '净高 ' : '') + Number(s.height.toFixed(1)) + ' mm';
    ruler.hidden = false;
  }
  function project() {
    projectHeight();
    const used = [];
    for (const { el, v, port, id } of pins.slice().sort((a, b) => Number(b.port) - Number(a.port))) {
      const p = v.clone().project(camera);
      const x = ((p.x + 1) * w) / 2,
        y = ((1 - p.y) * h) / 2;
      el.hidden =
        !showTags ||
        (focusId !== null && id !== focusId) ||
        (!showPipes && !port) ||
        used.some((q) => Math.abs(q.x - x) < (w < 520 ? 62 : 79) && Math.abs(q.y - y) < 24);
      if (!el.hidden) used.push({ x, y });
      el.style.left = x + 'px';
      el.style.top = y + 'px';
    }
  }
  function view() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const unit = range / Math.min(w * (w < 520 ? 0.91 : 1), h * 1.2) / zoom;
    camera.left = (-w * unit) / 2;
    camera.right = -camera.left;
    camera.top = (h * unit) / 2;
    camera.bottom = -camera.top;
    camera.position
      .set(Math.sin(yaw) * Math.cos(tilt), Math.sin(tilt), Math.cos(yaw) * Math.cos(tilt))
      .multiplyScalar(240000)
      .add(center);
    camera.lookAt(center);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    project();
  }
  function frameHeight() {
    const b = extent(s);
    center.y = s.height / 2;
    range = Math.max(5500, b.w * 0.97 + b.d * 0.34, b.d * 1.02 + b.w * 0.28 + s.height * 0.99) * 1.08;
  }
  function fit() {
    if (focusId !== null) {
      focusId = null;
      buildLines();
      dirty = true;
    }
    const b = extent(s);
    center.set(b.x + b.w / 2, 0, b.y + b.d / 2);
    frameHeight();
    yaw = -0.32;
    tilt = 0.74;
    zoom = 1;
    view();
  }
  function focusHood(o) {
    if (focusId === o.id) {
      fit();
      return;
    }
    focusId = o.id;
    const dir = Air.facade(s, o) || { dx: 1, dy: 0 };
    const D = m.lines.find((l) => l.a === o || l.b === o)?.e.dia || m.u?.flange || 160;
    yaw = Math.atan2(dir.dx, dir.dy) + 0.53;
    tilt = -0.31;
    range = Math.max(630, D * 4.8);
    zoom = 1;
    buildLines();
    view();
    dirty = true;
  }
  // Blue to mint for supply, amber to vermilion for return. A short
  // intermediate band blends entrained particles as they approach a return.
  const ramp = [
    [0, 0x1666ff],
    [0.21, 0x00cafb],
    [0.42, 0x26ffd0],
    [0.57, 0xffdb36],
    [0.8, 0xff8019],
    [1, 0xff3024],
  ];
  const colours = Array.from({ length: 257 }, (_, i) => {
    const t = i / 256,
      hi = ramp.findIndex(([v]) => v >= t);
    if (!hi) return new T.Color(ramp[0][1]);
    const [left, c] = ramp[hi - 1],
      [right, d] = ramp[hi];
    return new T.Color(c).lerp(new T.Color(d), (t - left) / (right - left));
  });
  function cloud(size, lines) {
    const g = new T.BufferGeometry();
    const p = new T.BufferAttribute(new Float32Array(6 * 10000), 3),
      c = new T.BufferAttribute(new Float32Array(6 * 10000), 3);
    g.setAttribute('position', p);
    g.setAttribute('color', c);
    const opt = { transparent: true, vertexColors: true, depthWrite: false, opacity: lines ? 0.66 : 0.95 };
    const obj = lines
      ? new T.LineSegments(g, new T.LineBasicMaterial(opt))
      : new T.Points(g, new T.PointsMaterial({ ...opt, size, sizeAttenuation: false }));
    obj.frustumCulled = false;
    world.add(obj);
    let n = 0;
    return {
      add(x, y, z, tone, f = 1) {
        if (n >= p.count) return;
        const col = colours[clamp(Math.round(tone * 256), 0, 256)];
        p.setXYZ(n, x, z, y);
        c.setXYZ(n++, col.r * f, col.g * f, col.b * f);
      },
      done() {
        g.setDrawRange(0, n);
        p.needsUpdate = c.needsUpdate = true;
        n = 0;
      },
    };
  }
  const dots = cloud(3, false),
    tails = cloud(1, true),
    streams = cloud(4, false);
  let dirty = true;
  function frame(now) {
    if (!visible) return;
    raf = requestAnimationFrame(frame);
    const dt = clamp((now - last) / 1000 || 0.016, 0.001, 0.045) * speed;
    last = now;
    if (!paused || dirty) {
      timer += dt;
      for (const { rotor, speed } of rotors) rotor.rotation.y = timer * speed * 0.085;
      for (const v of transfers) {
        const sign = Math.sign(v.q);
        for (let i = 0; i < Math.min(88, 8 + Math.abs(v.q) * 0.44); i++) {
          const t = (i * 0.618 + timer * clamp(Math.abs(v.q) / 60, 0.38, 1.9)) % 1;
          const along = sign * (t - 0.5) * v.span,
            cross = (((i * 0.447) % 1) - 0.5) * v.width;
          const x = v.x + along * v.dx - cross * v.dy,
            y = v.y + along * v.dy + cross * v.dx;
          const z = v.z + Math.cos(i * 8.1) * (v.spread ?? 65);
          const tone = v.door ? 0.35 + 0.27 * t : sign > 0 ? 0.42 * (1 - t) : 0.57 + 0.43 * t;
          dots.add(x, y, z, tone);
          tails.add(x, y, z, tone);
          tails.add(x - sign * v.dx * 100, y - sign * v.dy * 100, z, tone, 0.24);
        }
      }
      field.advance(dt, timer, (p, x, y, z, tone) => {
        dots.add(p.x, p.y, p.z, tone);
        const f = Math.min(12, 0.16 / dt);
        tails.add(p.x, p.y, p.z, tone);
        tails.add(p.x + (x - p.x) * f, p.y + (y - p.y) * f, p.z + (z - p.z) * f, tone, 0.23);
      });
      for (const vent of outdoor) {
        const { z, dir, q, hot, diameter } = vent;
        const length = focusId ? diameter * 2.2 : 1180;
        for (let k = 0; k < Math.min(190, 62 + q * 0.5); k++) {
          const phase = (k * 0.618 + timer * Math.min(2, 0.5 + q / 280)) % 1,
            t = hot ? phase : 1 - phase;
          const r = (diameter * 0.44 + length * 0.29 * t) * Math.sqrt((k * 0.47) % 1);
          const lateral = r * Math.cos(k * 12.34),
            ax = r * Math.sin(k * 12.34);
          const fall = Math.min(length * 0.91, z * 0.85),
            reach = length * 0.52;
          const height = z - t * fall + ax * 0.43;
          const x = vent.x + (t * reach + ax * 0.86) * dir.dx - lateral * dir.dy,
            y = vent.y + (t * reach + ax * 0.86) * dir.dy + lateral * dir.dx;
          const tone = hot ? 1 - 0.43 * t : 0.42 * t,
            sign = hot ? -1 : 1;
          dots.add(x, y, height, tone);
          tails.add(x, y, height, tone);
          tails.add(
            x + sign * dir.dx * reach * 0.09,
            y + sign * dir.dy * reach * 0.09,
            height - sign * fall * 0.09,
            tone,
            0.27,
          );
        }
      }
      if (showPipes)
        for (const { curve, len, rate, hot } of paths) {
          const count = Math.min(120, Math.ceil(len / 0.53));
          for (let i = 0; i < count; i++) {
            const t = (i / count + (timer * rate) / len) % 1,
              p = curve.getPoint(t);
            const tone = hot ? 0.57 + 0.43 * t : 0.42 * (1 - t);
            streams.add(p.x, p.z, p.y, tone);
            const back = curve.getPoint(Math.max(0, t - 0.18 / len));
            tails.add(p.x, p.z, p.y, tone);
            tails.add(back.x, back.z, back.y, tone, 0.14);
          }
        }
      dots.done();
      tails.done();
      streams.done();
      dirty = false;
    }
    renderer.render(world, camera);
  }
  const ray = new T.Raycaster(),
    plane = new T.Plane(up, 0);
  function screen(e) {
    const rect = canvas.getBoundingClientRect();
    return new T.Vector2(((e.clientX - rect.left) / w) * 2 - 1, 1 - ((e.clientY - rect.top) / h) * 2);
  }
  function cursor(e, z) {
    ray.setFromCamera(screen(e), camera);
    plane.constant = -z;
    return ray.ray.intersectPlane(plane, new T.Vector3());
  }
  canvas.onpointerdown = (e) => {
    if (drag) return;
    const p = screen(e);
    let matched,
      near = 21;
    for (const target of targets) {
      const v = target.disc.position.clone().project(camera),
        d = Math.hypot(((p.x - v.x) * w) / 2, ((p.y - v.y) * h) / 2);
      if (d < near) {
        near = d;
        matched = target;
      }
    }
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, right: e.button === 2 || e.shiftKey };
    if (matched && !drag.right && focusId === null) {
      const { o, z } = matched,
        a = cursor(e, z);
      Object.assign(drag, { o, z, dx: a.x - o.x, dy: a.z - o.y });
      events.begin(o);
    }
  };
  canvas.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    if (drag.o) {
      const a = cursor(e, drag.z);
      events.move(drag.o, a.x - drag.dx, a.z - drag.dy);
    } else {
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (drag.right) {
        const f = (camera.right - camera.left) / w;
        const sine = Math.abs(Math.sin(tilt)) < 0.1 ? 0.1 : Math.sin(tilt);
        center.x += (-dx * Math.cos(yaw) - (dy * Math.sin(yaw)) / sine) * f;
        center.z += (dx * Math.sin(yaw) - (dy * Math.cos(yaw)) / sine) * f;
      } else {
        yaw -= dx * 0.009;
        tilt = clamp(tilt + dy * 0.008, focusId === null ? 0.12 : -1.3, 1.56);
      }
      drag.x = e.clientX;
      drag.y = e.clientY;
      view();
    }
  };
  canvas.onpointerup = canvas.onpointercancel = (e) => {
    if (drag?.id === e.pointerId) {
      if (drag.o) events.end();
      drag = null;
    }
  };
  canvas.oncontextmenu = (e) => e.preventDefault();
  canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  const scale = (f) => {
    zoom = clamp(zoom * f, 0.12, 12);
    view();
  };
  canvas.onwheel = (e) => {
    e.preventDefault();
    scale(e.deltaY > 0 ? 0.9 : 1.1);
  };
  new ResizeObserver(() => {
    if (visible) view();
  }).observe(canvas);
  return {
    fit,
    focusHood,
    get focused() {
      return focusId;
    },
    scale,
    refresh(state, model, fast = false) {
      s = state;
      m = model;
      const resized = lastHeight !== s.height;
      lastHeight = s.height;
      if (!fast || !field || resized) {
        architecture();
        field = createField(s);
      }
      field.configure(m);
      buildLines();
      if (focusId !== null) {
        if (!s.items.some((o) => o.id === focusId && Air.outside(o.t))) fit();
        else view();
      } else if (resized) {
        frameHeight();
        view();
      }
      dirty = true;
    },
    visible(on) {
      if (on === visible) return;
      visible = on;
      if (on) {
        view();
        last = performance.now();
        frame(last);
      } else cancelAnimationFrame(raf);
    },
    action(id, val) {
      if (id === 'play') return (paused = !paused) ? '▷ 继续' : 'Ⅱ 暂停';
      if (id === 'speed') speed = +val;
      if (id === 'walls') {
        full = !full;
        architecture();
        projectHeight();
        return full ? '剖切墙体' : '恢复全高';
      }
      if (id === 'pipes') {
        ducts.visible = showPipes = !showPipes;
        dirty = true;
        project();
        return showPipes ? '隐藏风管' : '显示风管';
      }
      if (id === 'labels') {
        showTags = !showTags;
        project();
        return showTags ? '隐藏标注' : '显示标注';
      }
    },
  };
}
