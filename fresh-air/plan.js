function createPlan(svg, events) {
  const { extent, bounds, isNode, isPort, cold, point, dist, clamp, by, all } = Air;
  let s,
    m,
    selected,
    tool = 'select',
    drag,
    start,
    via = [],
    cursor;
  let cx = 5400,
    cy = 3800,
    base = 13400,
    depth = 10800,
    zoom = 1,
    scale = 1;
  const snap = (x) => Math.round(x / 100) * 100;
  const esc = events.esc;
  function coords(e, round = true) {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return round ? point(snap(p.x), snap(p.y)) : point(p.x, p.y);
  }
  function fit() {
    const b = extent(s);
    cx = b.x + b.w / 2;
    cy = b.y + b.d / 2;
    zoom = 1;
    base = Math.max(6200, b.w + 2700);
    depth = Math.max(5200, b.d + 2900);
    paint();
  }
  function resize(f, p) {
    const old = zoom;
    zoom = clamp(zoom * f, 0.09, 14);
    if (p) {
      cx = p.x - ((p.x - cx) * old) / zoom;
      cy = p.y - ((p.y - cy) * old) / zoom;
    }
    paint();
  }
  const rect = (x, y, w, d, c, stroke = 'none', sw = 16, r = 0) =>
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    d +
    '" fill="' +
    c +
    '" stroke="' +
    stroke +
    '" stroke-width="' +
    sw +
    '" rx="' +
    r +
    '"/>';
  const line = (p, q, c, width, more = '') =>
    '<line x1="' +
    p.x +
    '" y1="' +
    p.y +
    '" x2="' +
    q.x +
    '" y2="' +
    q.y +
    '" stroke="' +
    c +
    '" stroke-width="' +
    width +
    '" ' +
    more +
    '/>';
  const circle = (p, r, c, stroke = 'none', sw = 20) =>
    '<circle cx="' +
    p.x +
    '" cy="' +
    p.y +
    '" r="' +
    r +
    '" fill="' +
    c +
    '" stroke="' +
    stroke +
    '" stroke-width="' +
    sw +
    '"/>';
  function label(x, y, v, size = 13, col = '#493923', weight = 500) {
    return (
      '<text pointer-events="none" x="' +
      x +
      '" y="' +
      y +
      '" fill="' +
      col +
      '" font-size="' +
      size * scale +
      '" font-weight="' +
      weight +
      '" text-anchor="middle" dominant-baseline="central" stroke="#fff8e6" stroke-width="' +
      3 * scale +
      '" paint-order="stroke">' +
      esc(v) +
      '</text>'
    );
  }
  function furniture(o) {
    const { w, d } = o,
      a = -w / 2,
      b = -d / 2,
      wood = '#c5a47b',
      stroke = '#826745',
      fabric = '#95afab',
      cream = '#fff8e7';
    const r = (x, y, w, d, col) => rect(x, y, w, d, col, stroke, 17, 42);
    let v = r(a, b, w, d, wood);
    if (o.t === 'bed') {
      v +=
        r(a + 38, b + 100, w - 76, d - 160, cream) +
        r(a + 25, b + d * 0.34, w - 50, d * 0.64, fabric) +
        r(a + 25, b + d * 0.31, w - 50, d * 0.105, '#c3d2c3');
      for (let i = 0; i < 2; i++)
        v += r(a + w * (0.06 + i * 0.47), b + d * 0.085, w * 0.41, d * 0.16, '#fff9ee');
    }
    if (o.t === 'sofa') {
      for (let i = 0; i < 3; i++)
        v +=
          r(a + w * (0.08 + i * 0.28), b, w * 0.28, d, fabric) +
          r(a + w * (0.08 + i * 0.28), b, w * 0.28, d * 0.27, '#7d9993');
      for (const i of [-1, 1]) v += r(i * w * 0.46 - w * 0.04, b, w * 0.08, d, '#9daf9f');
    }
    if (o.t === 'wc')
      v =
        r(a, b, w, d * 0.3, cream) +
        '<ellipse cy="' +
        d * 0.13 +
        '" rx="' +
        w * 0.49 +
        '" ry="' +
        d * 0.37 +
        '" stroke="' +
        stroke +
        '" stroke-width="16" fill="#fffdf2"/><ellipse cy="' +
        d * 0.13 +
        '" rx="' +
        w * 0.32 +
        '" ry="' +
        d * 0.25 +
        '" fill="#a1bbb5"/>';
    if (o.t === 'closet')
      for (let i = 0; i < 3; i++)
        v +=
          r(a + (w * i) / 3, b, w / 3, d, '#d6b688') +
          line(point(a + (w * i) / 3, b), point(a + (w * (i + 1)) / 3, d / 2), stroke, 12);
    if (o.t === 'baseCab') {
      v = r(a, b, w, d, '#ead5ad');
      for (const side of [-1, 1]) v += r(side * w * 0.25 - w * 0.235, d * 0.28, w * 0.47, d * 0.18, wood);
    }
    if (o.t === 'wallCab') {
      const dash = 'stroke-dasharray="75 36"';
      v =
        '<g ' +
        dash +
        '>' +
        rect(a, b, w, d, '#b9e0d75c', '#296e6b', 28) +
        line(point(a, b), point(0, -b), '#296e6b', 18) +
        line(point(0, -b), point(-a, b), '#296e6b', 18) +
        '</g>';
    }
    if (o.t === 'bookcase') {
      const colors = ['#754633', '#64918b', cream, '#aa6c46'];
      for (let i = 0; i < 9; i++)
        v += rect(
          a + w * (0.045 + i * 0.102),
          b + d * 0.14,
          w * 0.09,
          d * (0.6 + 0.08 * (i % 3)),
          colors[i % 4],
        );
    }
    if (o.t === 'desk')
      v += r(-w * 0.24, -d * 0.3, w * 0.48, 70, '#594f3f') + r(-w * 0.16, 10, w * 0.32, 130, cream);
    if (o.t === 'door' && o.closed)
      return rect(a, -85, w, 170, '#81502f', '#55351c', 14) + circle(point(w * 0.33, 0), 42, '#ffe599');
    if (o.t === 'door')
      v =
        rect(a, -85, w, 170, '#fcf4df') +
        '<path d="M' +
        a +
        ',0 v' +
        w +
        ' A' +
        w +
        ' ' +
        w +
        ' 0 0 0 ' +
        w / 2 +
        ' 0" stroke="#796548" stroke-width="24" fill="none"/>';
    return v;
  }
  function node(o) {
    const c = cold(o.t) ? '#087e7c' : '#c35425';
    const r = Math.max(148, 10 * scale);
    let v = '';
    if (o.t === 'unit') {
      const { w, d } = bounds(o);
      v = rect(-w / 2, -d / 2, w, d, '#514331', '#f0cf85', 32, 55);
      for (const k of [-1, 1]) v += circle(point(w * k * 0.22, 0), Math.min(w, d) * 0.18, '#ac905d', '#f1dfad');
    } else if (Air.outside(o.t)) {
      const dir = Air.facade(s, o) || { dx: 1, dy: 0 };
      const angle = (Math.atan2(dir.dy, dir.dx) * 180) / Math.PI;
      const sign = o.t === 'oa' ? -1 : 1;
      v =
        '<g transform="rotate(' +
        angle +
        ') scale(' +
        r +
        ')">' +
        '<path d="M-.45 -.51H.16V.51H-.45Z" fill="' +
        c +
        '"/>' +
        '<path d="M.06 -1V1H.4Q1.7 .95 1.7 0T.4 -1Z" fill="#b5c2c6" stroke="#46555c" stroke-width=".13"/>' +
        '<path d="M.38 -.97V.97M.68 -.78Q1.84 0 .68 .78" fill="none" stroke="#eef5ef" stroke-width=".13"/>' +
        '<path transform="translate(2.48 0) scale(' +
        sign +
        ' 1)" d="M-.55 0 H.55 M.1 -.42 L.55 0 .1 .42" fill="none" stroke="' +
        c +
        '" stroke-width=".24"/></g>';
    } else if (o.ports)
      v =
        rect(-o.w / 2, -o.d / 2, o.w, o.d, c, 'white', 32, 45) +
        line(point(-o.w * 0.3, 0), point(o.w * 0.3, 0), 'white', 48);
    else {
      v =
        circle(point(0, 0), r, c, '#fff9e4', scale * 2) +
        circle(point(0, 0), r * 0.55, 'none', 'white', scale * 1.3);
      if (Air.direction(o).side) {
        const k = o.t === 'sa' ? 1 : -1;
        v +=
          '<g transform="rotate(' +
          o.az +
          ') scale(' +
          r +
          ')"><rect x=".58" y="-.81" width=".45" height="1.62" fill="' +
          c +
          '" stroke="white" stroke-width=".1"/><path d="M1.32 0H2.6" stroke="' +
          c +
          '" stroke-width=".2"/><path transform="translate(1.96 0) scale(' +
          k +
          ' 1)" d="M0 -.44L.68 0 0 .44" fill="none" stroke="' +
          c +
          '" stroke-width=".22"/></g>';
      } else if (o.t === 'sa' && o.tilt)
        v +=
          '<path d="M0 0 H' +
          r * 1.9 +
          ' l-' +
          r * 0.48 +
          ' -' +
          r * 0.38 +
          ' m' +
          r * 0.48 +
          ' ' +
          r * 0.38 +
          ' l-' +
          r * 0.48 +
          ' ' +
          r * 0.38 +
          '" fill="none" stroke="' +
          c +
          '" stroke-width="' +
          2.3 * scale +
          '" transform="rotate(' +
          o.az +
          ')"/>';
    }
    return (
      v +
      label(
        0,
        (o.d || r * 2) / 2 + 11 * scale,
        isPort(o.t) ? o.name : Air.names[o.t],
        11,
        o.t === 'unit' ? '#372a19' : c,
        600,
      )
    );
  }
  function paint() {
    const W = svg.clientWidth,
      H = svg.clientHeight;
    if (!W || !H || !s) return;
    scale = Math.max(base / W, depth / H) / zoom;
    const x = cx - (W * scale) / 2,
      y = cy - (H * scale) / 2;
    svg.setAttribute('viewBox', [x, y, W * scale, H * scale].join(' '));
    const step = scale > 65 ? 2000 : scale > 12 ? 1000 : 500;
    let v =
      '<defs><pattern id="mesh" width="' +
      step +
      '" height="' +
      step +
      '" patternUnits="userSpaceOnUse"><path d="M0 ' +
      step +
      'V0H' +
      step +
      '" fill="none" stroke="#a58e63" opacity=".36" stroke-width="' +
      scale * 1.3 +
      '"/><circle r="' +
      scale * 2 +
      '" fill="#a18c63"/></pattern><pattern id="hatch" width="110" height="110" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><rect width="110" height="110" fill="#efc47b" fill-opacity=".72"/><path d="M0 0V110" stroke="#ac6429" stroke-width="36"/></pattern></defs>';
    v += rect(x, y, W * scale, H * scale, '#faf5e7') + rect(x, y, W * scale, H * scale, 'url(#mesh)');
    const frame = (o) => '<g data-id="' + o.id + '" style="cursor:move">';
    const handle = (o, p, key, fill = '#99611e') =>
      '<g data-id="' +
      o.id +
      '" data-h="' +
      key +
      '">' +
      circle(p, 6 * scale, fill, '#fff', 2 * scale) +
      circle(p, 10 * scale, 'transparent') +
      '</g>';
    const focus = '#ad6713';
    const b = extent(s);
    if (m.rooms.length) {
      const top = b.y - 23 * scale,
        left = b.x - 22 * scale;
      v +=
        line(point(b.x, top), point(b.x + b.w, top), '#806d4a', scale) +
        line(point(left, b.y), point(left, b.y + b.d), '#806d4a', scale);
      for (const x of [b.x, b.x + b.w])
        v += line(point(x, top - 5 * scale), point(x, top + 5 * scale), '#806d4a', scale);
      for (const y of [b.y, b.y + b.d])
        v += line(point(left - 5 * scale, y), point(left + 5 * scale, y), '#806d4a', scale);
      v +=
        label(b.x + b.w / 2, top, Math.round(b.w) + ' mm', 11) +
        '<g transform="translate(' +
        left +
        ' ' +
        (b.y + b.d / 2) +
        ') rotate(-90)">' +
        label(0, 0, Math.round(b.d) + ' mm', 11) +
        '</g>';
    } else v += label(cx, cy, '选择「画房间」，拖出第一个房间', 15);
    for (const r of m.rooms) {
      const c = ['卫生间', '厨房'].includes(r.kind) ? '#dbe6e3' : r.kind === '卧室' ? '#efe0ce' : '#f6ead2';
      v +=
        frame(r) +
        rect(r.x, r.y, r.w, r.d, r.id === selected ? '#f6da94' : c, '#564b3c', Math.max(108, scale * 3)) +
        '</g>';
    }
    const furnishings = s.items.filter((o) => o.t === 'door' || (Air.sizes[o.t] && !isNode(o.t)));
    furnishings.sort((a, b) => Number(a.t === 'wallCab') - Number(b.t === 'wallCab'));
    for (const o of furnishings) {
      v +=
        frame(o) + '<g transform="translate(' + o.x + ' ' + o.y + ') rotate(' + o.angle + ')">' + furniture(o);
      if (selected === o.id) v += rect(-o.w / 2, -(o.d || 200) / 2, o.w, o.d || 200, 'none', focus, scale * 3);
      v += '</g></g>';
    }
    for (const door of all(s, 'door')) {
      const q = m.balance.doors[door.id] || 0;
      if (Math.abs(q) < 1) continue;
      v +=
        '<path pointer-events="none" transform="translate(' +
        door.x +
        ' ' +
        door.y +
        ') rotate(' +
        (door.angle % 180 ? 0 : 90) +
        ') scale(' +
        scale * Math.sign(q) +
        ')" d="M-9 0H9M4 -4L9 0L4 4" stroke="#447763" stroke-width="2" fill="none"/>';
    }
    for (const o of all(s, 'beam')) {
      v +=
        frame(o) +
        line(o, o.b, o.id === selected ? focus : '#9f5c2e', o.w + scale * 2) +
        line(o, o.b, 'url(#hatch)', o.w, 'style="stroke-linecap:square"') +
        '</g>';
    }
    for (const o of all(s, 'window')) {
      const span = o.w,
        open = (span * o.opening) / 100;
      v +=
        frame(o) +
        '<g transform="translate(' +
        o.x +
        ' ' +
        o.y +
        ') rotate(' +
        o.angle +
        ')">' +
        rect(-span / 2, -85, span, 170, '#dbf6fa', '#296d87', 20) +
        rect(-span / 2, -18, span, 36, '#5495ab') +
        rect(-open / 2, -81, open, 162, '#fbf7ec') +
        rect(
          -span / 2,
          -Math.max(100, scale * 9),
          span,
          Math.max(200, scale * 18),
          'transparent',
          selected === o.id ? focus : 'none',
          scale * 2,
        ) +
        label(0, -scale * 14, o.name + ' ' + o.opening + '%', 11, '#1b607b') +
        '</g></g>';
    }
    for (const l of m.lines) {
      const e = l.e,
        c = l.supply ? '#087f79' : '#c55524',
        w = Math.max(e.dia, scale * 3.6);
      v += frame(e);
      for (let i = 1; i < l.pts.length; i++) {
        const a = l.pts[i - 1],
          b = l.pts[i],
          p = point((a.x + b.x) / 2, (a.y + b.y) / 2);
        v +=
          '<g data-segment="' +
          (i - 1) +
          '">' +
          line(a, b, 'transparent', scale * 14) +
          line(a, b, e.id === selected ? '#ffbd35' : '#fff9ed', w + scale * (e.id === selected ? 6 : 2)) +
          line(a, b, c, w, 'stroke-linecap="round"') +
          '</g>';
        if (l.q && dist(a, b) > 36 * scale)
          v +=
            '<path transform="translate(' +
            p.x +
            ' ' +
            p.y +
            ') rotate(' +
            (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI +
            ') scale(' +
            scale +
            ')" d="M-5 -5L3 0 -5 5" pointer-events="none" fill="none" stroke="white" stroke-width="2"/>';
      }
      v += '</g>';
    }
    for (const o of m.rooms) {
      const x = o.x + o.w / 2,
        y = o.y + o.d / 2;
      if (o.w > scale * 50)
        v +=
          label(x, y - 7 * scale, o.name, 14, '#483b2b', 600) +
          label(x, y + 10 * scale, ((o.w * o.d) / 1e6).toFixed(1) + ' m²', 11);
      if (o.id === selected)
        v +=
          rect(o.x, o.y, o.w, o.d, 'none', focus, scale * 2) + handle(o, point(o.x + o.w, o.y + o.d), 'size');
    }
    for (const o of s.items.filter((o) => isNode(o.t))) {
      v += frame(o) + '<g transform="translate(' + o.x + ' ' + o.y + ')">';
      if (o.id === selected)
        v += circle(point(0, 0), Math.max(16 * scale, (o.w || 350) * 0.6), 'none', focus, scale * 2);
      v += node(o) + '</g></g>';
    }
    for (const f of all(s, 'fan')) {
      const color = f.on ? '#ac3d21' : '#506070';
      v +=
        frame(f) +
        '<g transform="translate(' +
        f.x +
        ' ' +
        f.y +
        ') scale(' +
        scale +
        ')">' +
        rect(-12, -12, 24, 24, color, selected === f.id ? focus : '#fff', 2, 4) +
        '<path d="M0 0 Q-14 0 -7 -7T0 0 Q0 -14 7 -7T0 0 Q14 0 7 7T0 0 Q0 14 -7 7T0 0" fill="#fff7de"/></g>' +
        label(f.x, f.y - 20 * scale, '排风 ' + (f.on ? Math.round(m.flows[f.id] || 0) : '关'), 11, color) +
        '</g>';
    }
    for (const hit of m.hits)
      v +=
        '<g data-alert="' +
        hit.e.id +
        '">' +
        circle(hit, 10 * scale, hit.mode === 'under' ? '#458245' : '#b83a23', 'white', scale * 1.5) +
        '<text x="' +
        hit.x +
        '" y="' +
        hit.y +
        '" text-anchor="middle" dominant-baseline="central" fill="white" font-size="' +
        13 * scale +
        '">' +
        (hit.mode === 'under' ? '✓' : '!') +
        '</text></g>';
    const o = by(s, selected);
    if (o?.t === 'beam') v += handle(o, o, 'a') + handle(o, o.b, 'b');
    if (o?.t === 'pipe') {
      const pts = [by(s, o.a), ...o.v, by(s, o.b)];
      pts.slice(1).forEach((q, i) => {
        const p = pts[i];
        if (dist(p, q) > scale * 28)
          v += handle(o, point((p.x + q.x) / 2, (p.y + q.y) / 2), 'new' + i, '#168586');
      });
      o.v.forEach((p, i) => (v += handle(o, p, 'v' + i)));
    }
    if (start) {
      const pts = [start, ...via, ...(drag?.trace || []), cursor || via.at(-1) || start];
      v += circle(start, scale * 13, 'none', focus, scale * 2);
      for (let i = 1; i < pts.length; i++)
        v += line(
          pts[i - 1],
          pts[i],
          focus,
          scale * 3,
          'stroke-dasharray="' + scale * 6 + ' ' + scale * 3 + '" pointer-events="none"',
        );
      for (const beam of all(s, 'beam'))
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1],
            b = pts[i],
            hit = Air.clip(a, b, beam, 37.5);
          if (!hit) continue;
          const t = (hit[0] + hit[1]) / 2;
          v += circle(
            point(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t),
            scale * 6,
            '#c43720',
            'white',
            scale,
          );
          break;
        }
    }
    if (drag?.draw) {
      const { a, b } = drag,
        w = Math.abs(b.x - a.x),
        d = Math.abs(b.y - a.y);
      v +=
        tool === 'room'
          ? rect(Math.min(a.x, b.x), Math.min(a.y, b.y), w, d, '#c6983533', focus, 2 * scale)
          : line(a, b, 'url(#hatch)', 250);
      v += label(
        (a.x + b.x) / 2,
        (a.y + b.y) / 2,
        tool === 'room' ? w + ' × ' + d : Math.round(dist(a, b)) + ' mm',
      );
    }
    svg.innerHTML = v;
    svg.style.cursor = tool === 'pan' ? 'grab' : tool === 'select' ? 'default' : 'crosshair';
  }
  svg.onwheel = (e) => {
    e.preventDefault();
    resize(e.deltaY > 0 ? 0.9 : 1.1, coords(e, false));
  };
  svg.oncontextmenu = (e) => e.preventDefault();
  // The SVG children are replaced during pointer drags. Suppress the browser's
  // subsequent synthetic tap on a detached drawing element.
  svg.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  // Simplify sampled pointer paths to editable bends, preserving endpoints.
  function bends(points) {
    const keep = new Set([0, points.length - 1]),
      todo = [[0, points.length - 1]];
    while (todo.length && keep.size < 250) {
      const [i, j] = todo.pop(),
        a = points[i],
        b = points[j],
        x = b.x - a.x,
        y = b.y - a.y;
      let best = Math.max(90, scale * 5),
        mid;
      for (let k = i + 1; k < j; k++) {
        const p = points[k],
          t = clamp(((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1), 0, 1);
        const d = dist(p, point(a.x + t * x, a.y + t * y));
        if (d > best) {
          best = d;
          mid = k;
        }
      }
      if (mid) {
        keep.add(mid);
        todo.push([i, mid], [mid, j]);
      }
    }
    return points
      .filter((p, k) => k > 0 && k < points.length - 1 && keep.has(k))
      .map((p) => point(snap(p.x), snap(p.y)));
  }
  function nearNode(p) {
    return s.items
      .filter((o) => isNode(o.t) && dist(p, o) < Math.max(17 * scale, (o.w || 300) * 0.55))
      .sort((a, b) => dist(a, p) - dist(b, p))[0];
  }
  svg.onpointerdown = (e) => {
    if (drag) return;
    const a = coords(e),
      p = coords(e, false),
      el = e.target.closest('[data-id]'),
      o = by(s, +el?.dataset.id);
    const alert = e.target.closest('[data-alert]');
    if (tool === 'pipe') {
      const n = o && isNode(o.t) ? o : nearNode(p);
      if (!start && !n) {
        events.notice('请从箱体、主机或风口开始拖线');
        return;
      }
      if (!start) start = n;
      drag = { pid: e.pointerId, trace: [], a: p, n };
      svg.setPointerCapture(e.pointerId);
      cursor = p;
      paint();
      return;
    }
    if (alert && tool === 'select') {
      events.check(+alert.dataset.alert);
      return;
    }
    if (e.button !== 0 || tool === 'pan' || (tool === 'select' && !o)) {
      drag = { pan: true, a: point(e.clientX, e.clientY), cx, cy };
    } else if (tool === 'room' || tool === 'beam') drag = { draw: true, a, b: a };
    else if (tool === 'select') {
      events.begin(o);
      const seg = e.target.closest('[data-segment]')?.dataset.segment;
      drag = {
        o,
        a: p,
        orig: structuredClone(o),
        handle: el.dataset.h ?? (seg !== undefined ? 'new' + seg : null),
      };
    } else {
      events.place(tool, a);
      return;
    }
    drag.pid = e.pointerId;
    svg.setPointerCapture(e.pointerId);
  };
  svg.onpointermove = (e) => {
    if (drag?.trace && drag.pid === e.pointerId) {
      const p = coords(e, false);
      if (dist(p, drag.trace.at(-1) || drag.a) > Math.max(50, scale * 3)) drag.trace.push(p);
      cursor = nearNode(p) || p;
      paint();
      return;
    }
    if (start) {
      cursor = coords(e);
      paint();
    }
    if (!drag || drag.pid !== e.pointerId) return;
    const { a, orig, o } = drag;
    if (drag.pan) {
      cx = drag.cx + (a.x - e.clientX) * scale;
      cy = drag.cy + (a.y - e.clientY) * scale;
      paint();
      return;
    }
    const b = coords(e);
    if (drag.draw) {
      if (tool === 'beam') {
        if (Math.abs(b.x - a.x) < scale * 7) b.x = a.x;
        if (Math.abs(b.y - a.y) < scale * 7) b.y = a.y;
      }
      drag.b = b;
      paint();
      return;
    }
    const raw = coords(e, false);
    if (!drag.moved && dist(raw, a) < scale * 3) return;
    drag.moved = true;
    const dx = snap(raw.x - a.x),
      dy = snap(raw.y - a.y),
      key = drag.handle;
    if (key === 'size') {
      o.w = clamp(b.x - o.x, 600, 50000);
      o.d = clamp(b.y - o.y, 600, 50000);
    } else if (key === 'a') Object.assign(o, b);
    else if (key === 'b') o.b = b;
    else if (key?.startsWith('new')) {
      const i = +key.slice(3);
      o.v.splice(i, 0, b);
      drag.handle = 'v' + i;
    } else if (key?.startsWith('v')) o.v[+key.slice(1)] = b;
    else if (o.t === 'pipe') {
      o.v = orig.v.map((v) => point(v.x + dx, v.y + dy));
    } else {
      o.x = orig.x + dx;
      o.y = orig.y + dy;
      if (o.t === 'beam') o.b = point(orig.b.x + dx, orig.b.y + dy);
      if (o.t === 'door') events.snapDoor(o);
    }
    events.change(o);
  };
  svg.onpointerup = svg.onpointercancel = (e) => {
    if (!drag || drag.pid !== e.pointerId) return;
    const { draw, pan, a, b, trace, n } = drag;
    drag = null;
    if (trace) {
      if (e.type === 'pointercancel' || !start) {
        start = null;
        via = [];
        paint();
        return;
      }
      const raw = coords(e, false),
        dest = nearNode(raw) || (dist(a, raw) < scale * 5 ? n : null);
      const last = via.at(-1) || start;
      const extra = trace.length ? bends([last, ...trace, dest || raw]) : [];
      if (dest && dest !== start) {
        if (events.link(start, dest, [...via, ...extra])) {
          start = null;
          via = [];
        }
      } else if (!dest) {
        via.push(...extra, coords(e));
      }
      cursor = dest || raw;
      paint();
      return;
    }
    if (draw) events.place(tool, a, b);
    else if (!pan) events.end();
    else if (Math.hypot(e.clientX - a.x, e.clientY - a.y) < 3 && tool === 'select') events.clear();
    paint();
  };
  return {
    fit,
    startRoute(o) {
      start = o;
      cursor = o;
      via = [];
      paint();
    },
    scale: resize,
    refresh(state, model, id, current) {
      if (tool !== current || s !== state) {
        start = null;
        via = [];
      }
      s = state;
      m = model;
      selected = id;
      tool = current;
      paint();
    },
    paint,
  };
}
