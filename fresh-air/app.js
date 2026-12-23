(() => {
  'use strict';
  const {
    names,
    sizes,
    types,
    by,
    all,
    isNode,
    isPort,
    dist,
    clamp,
    point,
    home,
    empty,
    add,
    connect,
    auto,
    sample,
    solve,
    clip,
  } = Air;
  const $ = (id) => document.getElementById(id);
  const isCabinet = (t) => ['wallCab', 'baseCab', 'bookcase'].includes(t);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const icons = {
    window: 'M3 3h18v17H3zM12 3v17M2 22h20M5 6l5 4-5 6M19 6l-5 4 5 6',
    fan: 'M2 2h20v20H2zM12 10a2 2 0 1 0 .01 4A2 2 0 0 0 12 10M10 11C0 13 6 2 10 7zm3-1c-2-10 9-4 4 0zm1 3c10-2 4 9 0 4zm-3 1c2 10-9 4-4 0z',
    select: 'M5 3l15 10-7 1-4 7z',
    pan: 'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3',
    room: 'M3 3h18v18H3zM3 12h8V3m0 9v3m0 4v2',
    beam: 'M3 6h18v12H3zM4 14l7-8M7 18 18 6m-5 12 8-9m-2 9 2-2',
    door: 'M3 20h18M6 20V4h12v16M6 4l9 3v13m-3-7v1',
    bed: 'M2 20V5m20 15v-8H2m0 5h20M5 12V8h5v4m1-4h8l3 4',
    sofa: 'M5 10V6q0-2 3-2h8q3 0 3 2v4M5 18v2m14-2v2M6 14V9H2v9h20V9h-4v5H6Zm6-10v10',
    desk: 'M2 9h20v3H2zm2 3v9m16-9v9M8 3h8v4H8zm4 4v2m2 3v5h6',
    wc: 'M4 4h5v8H4zm1 8h16q0 5-7 6l2 3H7l1-4zM5 7h1',
    closet: 'M4 3h16v18H4zm8 0v18M9 11v3m6-3v3',
    baseCab: 'M2 7h20v3H2zm2 3v10h16V10m-8 0v10M7 13h2m6 0h2M5 20v2m14-2v2',
    wallCab: 'M3 3h18v12H3zm9 0v12M9 10v2m6-2v2M3 21h18M5 17v1m14-1v1',
    bookcase: 'M3 3h18v18H3zM3 12h18M6 6v6m3-7v7m4-6 3 6M7 18h6m-6-3h6m4-1v7',
    unit: 'M2 5h20v14H2zm3 3h6v8H5zm9 1h5m-5 3h5m-5 3h5',
    sb: 'M5 8h14v8H5zm7-6v6M8 16v6m4-6v6m4-6v6',
    rb: 'M5 8h14v8H5zm7 8v6M8 2v6m4-6v6m4-6v6',
    oa: 'M2 7h11m-3-3 3 3-3 3m-8 7h11m-3-3 3 3-3 3M17 3h4v18h-4z',
    ea: 'M9 7h12m-3-3 3 3-3 3M9 17h12m-3-3 3 3-3 3M3 3h3v18H3z',
    sa: 'M3 4h18v4H3zm9 7v10m-3-3 3 3 3-3M7 11l-5 6m15-6 5 6',
    ra: 'M3 4h18v4H3zm9 17V11m-3 3 3-3 3 3M2 18l5-7m15 7-5-7',
    pipe: 'M3 4h5v5H3zm13 11h5v5h-5zM8 6h5v11h3',
  };
  $('palette').innerHTML = [
    ['户型结构', 'select pan room door window beam'],
    ['家具与排风', 'bed sofa desk wc closet bookcase baseCab wallCab fan'],
    ['新风设备', 'unit pipe oa ea sb rb sa ra'],
  ]
    .map(
      ([title, group]) =>
        '<h3>' +
        title +
        '</h3><div class="tiles">' +
        group
          .split(' ')
          .map(
            (k) =>
              '<button data-tool="' +
              k +
              '"><svg viewBox="0 0 24 24"><path d="' +
              icons[k] +
              '"/></svg>' +
              names[k] +
              '</button>',
          )
          .join('') +
        '</div>',
    )
    .join('');
  const unitSpec = [
    ['name', '品牌与型号', 'text'],
    ['qs', '送风量 m³/h', 1, 5000],
    ['qr', '回风量 m³/h', 1, 5000],
    ['ps', '送风机外静压 Pa', 0, 3000],
    ['pr', '回风机外静压 Pa', 0, 3000],
    ['sensible', '显热交换效率 %', 0, 100],
    ['latent', '潜热交换效率 %', 0, 100],
    ['w', '机身宽度 mm', 100, 5000],
    ['d', '机身深度 mm', 100, 5000],
    ['h', '机身高度 mm', 50, 3000],
    ['flange', '接口直径 mm', 40, 800],
    ['watts', '输入功率 W', 0, 50000, true],
    ['noise', '噪声 dB(A)', 0, 150, true],
    ['filter', '滤网等级', 'text', 0, true],
    ['extra', '其他参数和备注（如电压、档位、风量静压曲线）', 'memo', 0, true],
  ];
  const globals = [
    ['height', '板底净高 mm', 2000, 8000],
    ['gap', '管顶预留 mm', 0, 500],
    ['outT', '室外温度 °C', -40, 55],
    ['outRH', '室外湿度 %', 0, 100],
    ['inT', '室内温度 °C', 0, 45],
    ['inRH', '室内湿度 %', 0, 100],
  ];
  const storage = 'laoxiao.erv.v1';
  const clone = (o) => structuredClone(o);
  let s = sample(),
    m,
    selected,
    tab = 'sim',
    tool = 'select',
    space,
    three = false,
    previous,
    editUnit,
    timeout,
    fitNext = true;
  const undo = [],
    redo = [];
  function notice(msg) {
    clearTimeout(timeout);
    $('notice').textContent = msg;
    $('notice').hidden = false;
    timeout = setTimeout(() => ($('notice').hidden = true), 3400);
  }
  function valid(s) {
    const num = (n, min = -100000, max = 100000) => Number.isFinite(n) && n >= min && n <= max;
    const pos = (p) => p && num(p.x) && num(p.y);
    const spec = (o, list) =>
      list.every(
        ([k, , min, max, optional]) =>
          (optional && o[k] === '') ||
          (typeof min === 'string' ? typeof o[k] === 'string' && o[k].length <= 1500 : num(o[k], min, max)),
      );
    if (
      !s ||
      s.version !== 1 ||
      !spec(s, globals) ||
      !Array.isArray(s.items) ||
      s.items.length > 750 ||
      !Number.isSafeInteger(s.next)
    )
      return false;
    if (!num(s.slab ?? 0, 0, 1000) || !num(s.leakage ?? 100, 1, 5000)) return false;
    if (!num(s.run ?? 100, 0, 100) || !Study.valid(s)) return false;
    const ids = new Set(),
      test = empty();
    for (const o of s.items) {
      if (
        !pos(o) ||
        !Number.isSafeInteger(o.id) ||
        o.id < 1 ||
        o.id >= s.next ||
        ids.has(o.id) ||
        typeof o.name !== 'string' ||
        o.name.length > 120
      )
        return false;
      ids.add(o.id);
      for (const key of ['w', 'd', 'h', 'angle', 'dia', 'drop', 'az', 'tilt', 'spread', 'ports']) {
        if (key in o && !Number.isFinite(o[key])) return false;
      }
      if (
        ![
          ...Object.keys(sizes),
          'room',
          'door',
          'window',
          'fan',
          'beam',
          'unit',
          'oa',
          'ea',
          'sa',
          'ra',
          'pipe',
        ].includes(o.t)
      )
        return false;
      if (o.t === 'room' && (!types.includes(o.kind) || !num(o.w, 600, 50000) || !num(o.d, 600, 50000)))
        return false;
      if (o.t === 'beam' && (!pos(o.b) || dist(o, o.b) < 100 || !num(o.w, 50, 2000) || !num(o.h, 10, 3000)))
        return false;
      if (o.t === 'unit' && (!spec(o, unitSpec) || typeof o.bypass !== 'boolean')) return false;
      if (sizes[o.t] && ![o.w, o.d, o.h].every((v) => num(v, 50, 10000))) return false;
      if (o.t === 'wallCab' && !num(o.bottom, 0, s.height)) return false;
      if (isCabinet(o.t) && Air.furnitureBounds(o).top > s.height) return false;
      if (['sb', 'rb'].includes(o.t) && !num(o.ports, 1, 64)) return false;
      if (o.t === 'door' && !num(o.w, 300, 5000)) return false;
      if (
        o.t === 'door' &&
        (!num(o.undercut ?? 12, 0, 100) || (o.closed !== undefined && typeof o.closed !== 'boolean'))
      )
        return false;
      if (
        o.t === 'window' &&
        (![0, 90].includes(o.angle) ||
          !num(o.w, 250, 12000) ||
          !num(o.h, 200, s.height) ||
          !num(o.sill, 0, s.height - o.h) ||
          !num(o.opening, 0, 100) ||
          !num(o.wind, -100, 100))
      )
        return false;
      if (
        o.t === 'fan' &&
        (typeof o.on !== 'boolean' ||
          !num(o.capacity, 1, 3000) ||
          !num(o.maxPa, 1, 1500) ||
          !num(o.ductPa, 0, 1500) ||
          !num(o.speed, 0, 100) ||
          !num(o.dia, 50, 600))
      )
        return false;
      if (isPort(o.t) && o.face != null && !['side', 'down'].includes(o.face)) return false;
      if (isPort(o.t) || Air.outside(o.t) || o.t === 'fan') {
        if (!num(Air.elevation(s, o), 40, s.height - 40)) return false;
        if (o.drop != null && !num(o.drop, 40, 7960)) return false;
      }
      if ((o.t === 'door' || sizes[o.t] || o.t === 'unit') && ![0, 90, 180, 270].includes(o.angle))
        return false;
      if (
        isPort(o.t) &&
        (!num(o.dia, 40, 600) ||
          !num(o.q, 0, 5000) ||
          !num(o.az, 0, 360) ||
          !num(o.tilt, 0, 90) ||
          !num(o.spread, 5, 120))
      )
        return false;
      if (o.t === 'pipe') {
        if (
          !Array.isArray(o.v) ||
          o.v.length > 300 ||
          !o.v.every(pos) ||
          !num(o.dia, 40, 800) ||
          !num(o.inner, 10, o.dia) ||
          !num(o.ins, 0, 150) ||
          !num(o.f, 0.001, 0.3) ||
          !num(o.k, 0, 500) ||
          !num(o.elbow, 0, 50) ||
          !o.modes ||
          typeof o.modes !== 'object' ||
          !Object.values(o.modes).every((v) => ['ask', 'under', 'hole'].includes(v))
        )
          return false;
      }
    }
    for (const e of all(s, 'pipe')) if (!connect(test, by(s, e.a), by(s, e.b))) return false;
    return ['oa', 'ea', 'unit'].every((t) => all(s, t).length <= 1);
  }
  try {
    const local = JSON.parse(localStorage.getItem(storage));
    if (valid(local)) s = local;
  } catch {}
  function saveLocal() {
    try {
      localStorage.setItem(storage, JSON.stringify(s));
      $('status').textContent = '已自动保存在此浏览器';
    } catch {
      $('status').textContent = '无法自动保存，请点「保存方案」下载';
    }
  }
  function begin(o) {
    previous = clone(s);
    if (o) {
      selected = o.id;
      tab = 'prop';
      panels();
      if (!three) plan.refresh(s, m, selected, tool);
    }
  }
  function invalidate(o) {
    if (!o) return;
    if (o.t === 'pipe') o.modes = {};
    for (const e of all(s, 'pipe')) {
      if (o.t === 'beam')
        for (const key of Object.keys(e.modes)) if (key.startsWith(o.id + '-')) delete e.modes[key];
      if (e.a === o.id || e.b === o.id) e.modes = {};
    }
  }
  let pending = [];
  function askCrossings(before) {
    const old = new Map(
      all(before, 'pipe').flatMap((e) => Air.route(before, e).hits.map((h) => [e.id + ':' + h.key, h])),
    );
    pending = m.hits.filter((h) => {
      const prior = old.get(h.e.id + ':' + h.key);
      return (
        h.mode === 'ask' &&
        (!prior ||
          prior.mode !== 'ask' ||
          dist(h, prior) > 1 ||
          JSON.stringify(h.e.v) !== JSON.stringify(prior.e.v) ||
          h.e.dia !== prior.e.dia ||
          h.beam.h !== prior.beam.h ||
          h.beam.w !== prior.beam.w)
      );
    });
    if (!pending.length) return;
    $('choices').innerHTML = pending
      .map((h, i) => {
        const l = m.lines.find((l) => l.e === h.e);
        return block(
          '<b>' +
            esc(h.beam.name) +
            ' × ' +
            esc(h.e.name) +
            ' · ' +
            esc(l.a.name) +
            ' → ' +
            esc(l.b.name) +
            '</b>交点 X ' +
            Math.round(h.x) +
            ' / Y ' +
            Math.round(h.y) +
            ' mm · 梁下管底净高 ' +
            h.clear +
            ' mm' +
            '<div class="crossOptions">' +
            [
              ['around', '绕梁端改线'],
              ['under', '从梁下绕过'],
              ['hole', '拟打孔送审'],
            ]
              .map(
                ([v, name]) =>
                  '<label><input type="radio" name="cross' +
                  i +
                  '" value="' +
                  v +
                  '" ' +
                  (v === 'under' && h.clear <= 0 ? 'disabled' : '') +
                  '>' +
                  name +
                  '</label>',
              )
              .join('') +
            '</div>',
        );
      })
      .join('');
    $('crossings').showModal();
  }
  $('later').onclick = () => $('crossings').close();
  $('applyCross').onclick = () => {
    const modes = pending.map((_, i) => $('choices').querySelector('[name="cross' + i + '"]:checked')?.value);
    if (!modes.some(Boolean)) {
      $('crossings').close();
      return;
    }
    begin();
    const rerouted = new Set();
    // Work backwards so insertions don't shift the segment indexes of earlier hits.
    for (let i = pending.length - 1; i >= 0; i--) {
      const h = pending[i];
      if (modes[i] === 'around' && detour(h)) rerouted.add(h.e);
    }
    pending.forEach((h, i) => {
      if (!['hole', 'under'].includes(modes[i])) return;
      const current = rerouted.has(h.e)
        ? Air.route(s, h.e).hits.find((v) => v.beam === h.beam && dist(v, h) < 1)
        : h;
      if (current) h.e.modes[current.key] = modes[i];
    });
    $('crossings').close();
    end();
    if (modes.includes('hole')) show('check');
  };
  function end(prompt = true) {
    if (!previous) return;
    const before = previous;
    let changed = false;
    if (
      by(s, selected)?.t === 'window' &&
      tab === 'prop' &&
      !Air.windowWall(s, by(s, selected)) &&
      by(previous, selected)?.t === 'window' &&
      Air.windowWall(previous, by(previous, selected))
    ) {
      s = previous;
      notice('窗户需要贴合外墙，已保留原位置。');
    } else if (s.items.some((o) => isCabinet(o.t) && Air.furnitureBounds(o).top > s.height)) {
      s = previous;
      notice('柜顶超出板底净高，请先调整柜高或吊柜离地高度。');
    } else if (!valid(s)) {
      s = previous;
      notice('参数或尺寸无效，请检查输入范围与管道内外径。');
    } else if (JSON.stringify(previous) !== JSON.stringify(s)) {
      changed = true;
      undo.push(previous);
      if (undo.length > 75) undo.shift();
      redo.length = 0;
      saveLocal();
    }
    const movedPort =
      three &&
      (isPort(by(s, selected)?.t) || Air.outside(by(s, selected)?.t)) &&
      previous.items.length === s.items.length &&
      tab === 'prop';
    previous = null;
    refresh(movedPort);
    if (prompt && changed && m.hits.length) askCrossings(before);
  }
  function history(from, to) {
    if (!from.length || previous) return;
    to.push(s);
    s = from.pop();
    selected = null;
    tool = 'select';
    saveLocal();
    refresh();
    fit();
  }
  function snapDoor(o) {
    let best = Infinity,
      match;
    for (const r of all(s, 'room')) {
      for (const angle of [0, 90]) {
        const a = angle ? 'x' : 'y',
          b = angle ? 'y' : 'x';
        for (const edge of [r[a], r[a] + (angle ? r.w : r.d)]) {
          const val = clamp(o[b], r[b] + o.w / 2, r[b] + (angle ? r.d : r.w) - o.w / 2),
            d = Math.hypot(edge - o[a], val - o[b]);
          if (d < best) {
            best = d;
            match = { [a]: edge, [b]: val, angle };
          }
        }
      }
    }
    if (best < 700) Object.assign(o, match);
    return best < 700;
  }
  function link(a, b, v) {
    begin();
    const terminal = isPort(a.t) ? a : isPort(b.t) ? b : null;
    const old = terminal && all(s, 'pipe').find((e) => e.a === terminal.id || e.b === terminal.id);
    if (old) s.items = s.items.filter((e) => e !== old);
    const e = connect(s, a, b, v);
    if (!e) {
      if (old) s.items.push(old);
      previous = null;
      notice('接口已占用或类型不匹配。分风箱接送风口，集风箱接回风口。');
      return false;
    }
    if (old) {
      Object.assign(e, { ...old, a: e.a, b: e.b, v: e.v, modes: {} });
      s.next--;
    }
    selected = e.id;
    tab = 'prop';
    tool = 'select';
    end();
    return true;
  }
  function machine(o, p) {
    editUnit = { o, p };
    $('machineFields').innerHTML =
      '<div class="fields">' +
      unitSpec
        .map(([k, label, min, max, optional]) => {
          const val = esc(o?.[k]);
          const field =
            min === 'memo'
              ? '<textarea name="' + k + '" maxlength="1500">' + val + '</textarea>'
              : '<input name="' +
                k +
                '" value="' +
                val +
                '" ' +
                (optional ? '' : 'required ') +
                (min === 'text'
                  ? 'maxlength="120"'
                  : 'type="number" step="any" min="' + min + '" max="' + max + '"') +
                '>';
          return (
            '<label class="' +
            (typeof min === 'string' ? 'wide' : '') +
            '">' +
            label +
            (optional ? '' : ' *') +
            field +
            '</label>'
          );
        })
        .join('') +
      '</div>';
    $('params').querySelector('[type=submit]').textContent = o ? '保存参数' : '确认放置';
    $('machine').showModal();
  }
  $('cancel').onclick = () => $('machine').close();
  $('params').onsubmit = (e) => {
    e.preventDefault();
    const { o, p } = editUnit,
      values = Object.fromEntries(new FormData(e.target));
    for (const [k, , min] of unitSpec) if (typeof min === 'number' && values[k] !== '') values[k] = +values[k];
    if (!values.name.trim() || values.h + s.gap > s.height) {
      const field = e.target.elements[values.name.trim() ? 'h' : 'name'];
      field.setCustomValidity('请填写型号，并确保机身高度加预留量不超过板底净高');
      field.reportValidity();
      field.oninput = () => field.setCustomValidity('');
      return;
    }
    begin();
    const u = o ? Object.assign(o, values) : add(s, 'unit', p.x, p.y, { ...values, bypass: false });
    if (!o && $('auto').checked) auto(s);
    selected = u.id;
    tool = 'select';
    tab = 'prop';
    $('machine').close();
    end();
  };
  function place(t, p, q) {
    if (t === 'room' && (Math.abs(p.x - q.x) < 600 || Math.abs(p.y - q.y) < 600)) {
      notice('按住拖出房间，边长至少 600 mm');
      return;
    }
    if (t === 'beam' && dist(p, q) < 100) {
      notice('按住拖出梁的起点和终点');
      return;
    }
    if (['oa', 'ea', 'unit'].includes(t) && all(s, t).length) {
      selected = all(s, t)[0].id;
      tool = 'select';
      tab = 'prop';
      refresh();
      if (t === 'unit') machine(m.u);
      else notice('已选中现有设备，拖动即可移位');
      return;
    }
    if (t === 'unit') {
      machine(null, p);
      return;
    }
    if ((isPort(t) || t === 'fan') && !home(s, p)) {
      notice('请将风口或换气扇放在房间内');
      return;
    }
    begin();
    let o = add(s, t, p.x, p.y);
    if (t === 'window' && !Air.snapWindow(s, o, true)) {
      s = previous;
      previous = null;
      notice('请在房间外墙上放窗，避开内墙与转角。');
      return;
    }
    if (t === 'beam') o.b = q;
    if (t === 'room')
      Object.assign(o, {
        x: Math.min(p.x, q.x),
        y: Math.min(p.y, q.y),
        w: Math.abs(p.x - q.x),
        d: Math.abs(p.y - q.y),
      });
    if (t === 'door' && !snapDoor(o)) {
      s = previous;
      previous = null;
      notice('请在墙线上放门洞');
      return;
    }
    if (t === 'oa' || t === 'ea') snapOutside(o);
    if (isNode(t) && $('auto').checked) auto(s, o);
    selected = o.id;
    tab = 'prop';
    tool = 'select';
    end();
  }
  function snapOutside(o) {
    const edge = Air.facade(s, o);
    if (edge && edge.d <= 350) Object.assign(o, point(edge.x, edge.y));
  }
  const events = {
    esc,
    begin,
    end,
    snapDoor,
    place,
    link,
    notice,
    change(o) {
      if (o.t === 'window') Air.snapWindow(s, o);
      if (o.t === 'oa' || o.t === 'ea') snapOutside(o);
      invalidate(o);
      refresh(true);
    },
    move(o, x, y) {
      const p = point(Math.round(x / 25) * 25, Math.round(y / 25) * 25);
      if (o.t === 'window') {
        const next = { ...o, ...p };
        if (!Air.snapWindow(s, next)) return;
        Object.assign(o, next);
        refresh();
        return;
      } else if (Air.outside(o.t)) {
        const edge = Air.facade(s, p);
        if (!edge || edge.d > 800) return;
        p.x = edge.x;
        p.y = edge.y;
      } else if (!home(s, p)) return;
      if (dist(p, o) < 1) return;
      Object.assign(o, p);
      invalidate(o);
      refresh(true);
    },
    clear() {
      selected = null;
      refresh();
    },
    check(id) {
      selected = id;
      tab = 'check';
      refresh();
      reveal();
    },
  };
  const plan = createPlan($('drawing'), events);
  function reveal() {
    if (innerWidth <= 980) $('side').scrollIntoView({ block: 'start' });
  }
  function fit() {
    (three ? space : plan).fit();
    hoodControls();
  }
  function hoodControls() {
    const focused = three && space.focused;
    $('hoodViews').hidden = !three || !s.items.some((o) => Air.outside(o.t));
    $('overview').hidden = !focused;
    for (const [id, t] of [
      ['intakeView', 'oa'],
      ['exhaustView', 'ea'],
    ]) {
      const o = all(s, t)[0];
      $(id).hidden = !o;
      $(id).classList.toggle('active', !!o && o.id === focused);
    }
    if (three)
      $('guide').textContent = focused
        ? '风帽特写 · 拖动旋转 · 滚轮缩放 · 点击「返回全屋」继续布置'
        : '拖动风口改变气流 · 拖背景旋转 · 滚轮缩放 · 右键平移';
  }
  function detailView(o) {
    if (!o) return;
    if (!three) mode(true);
    if (!three) return;
    selected = o.id;
    space.focusHood(o);
    hoodControls();
    show('prop');
    if (innerWidth <= 980) $('stage').scrollIntoView({ block: 'center' });
  }
  $('intakeView').onclick = () => detailView(all(s, 'oa')[0]);
  $('exhaustView').onclick = () => detailView(all(s, 'ea')[0]);
  $('overview').onclick = () => {
    fit();
    panels();
  };
  function mode(on) {
    if (on && !space) {
      try {
        space = createSpace($('scene'), $('tags'), events);
      } catch (err) {
        console.error(err);
        notice('无法启动 3D，请启用浏览器硬件加速。');
        on = false;
      }
    }
    three = on;
    tool = 'select';
    $('drawing').toggleAttribute('hidden', on);
    for (const id of ['scene', 'tags', 'controls']) $(id).hidden = !on;
    $('stage').classList.toggle('flat', !on);
    $('plan').classList.toggle('on', !on);
    $('space').classList.toggle('on', on);
    refresh();
    if (on && fitNext) {
      space.fit();
      fitNext = false;
    }
    space?.visible(on);
    hoodControls();
  }
  function refresh(fast = false) {
    m = solve(s);
    if (three) space.refresh(s, m, fast);
    else {
      plan.refresh(s, m, selected, tool);
      fitNext = true;
    }
    $('summary').textContent =
      m.rooms.length + ' 个房间 · ' + ((m.volume * 1000) / s.height).toFixed(1) + ' m²';
    const hits = m.hits.filter((h) => h.mode !== 'under' || h.clear <= 0).length;
    $('alarm').hidden = !hits;
    $('alarm').textContent = '⚠ ' + hits + ' 处过梁待核';
    const roomCount = m.rooms.length;
    $('guide').textContent = three
      ? '拖动风口改变气流 · 拖背景旋转 · 滚轮缩放 · 右键平移'
      : {
          room: '从一个角拖到对角画房间，按 100 mm 网格吸附',
          beam: '从梁起点拖到终点，再设置梁宽和下挂高度',
          pipe: '从分风箱或集风箱拖到相应风口，沿途可转弯 · 也可逐点画管 · Esc 取消',
          window: '点外墙放窗，拖动调整位置。在对象属性中设置窗台高度和开度。',
          fan: '点卫生间放置独立排风扇，设置风量、静压和开关。',
          wallCab: '点击放置吊柜，在对象属性中设置柜底离地高度。虚线表示悬挂范围。',
          pan: '拖动平移图纸 · 滚轮缩放',
          select: '点选对象修改属性 · 拖动移位 · 选中管道后拖绿色中点改线',
        }[tool] || '在图上点放' + names[tool] + ' · Esc 取消';
    const heat = m.heat;
    $('stats').innerHTML = [
      ['主机送风', Math.round(m.qs), 'm³/h', 'teal'],
      ['主机回风', Math.round(m.qr), 'm³/h', 'rust'],
      ['全屋换气', roomCount ? m.ach.toFixed(2) : '—', '次/h', ''],
      ['送风温度', heat ? heat.t.toFixed(1) : '—', '°C', ''],
    ]
      .map(
        ([a, b, c, d]) =>
          '<div><span>' + a + '</span><b class="' + d + '">' + b + ' <small>' + c + '</small></b></div>',
      )
      .join('');
    $('undo').disabled = !undo.length;
    const fans = all(s, 'fan'),
      bal = m.balance;
    $('climate').innerHTML =
      '<button id="storey">层高 ' +
      (s.height + (s.slab ?? 0)) +
      ' mm</button>' +
      (fans.length
        ? '<button id="switchFans" class="' +
          (fans.some((f) => f.on) ? 'on' : '') +
          '">换气扇 ' +
          (fans.some((f) => f.on) ? '开' : '关') +
          ' · ' +
          Math.round(bal.exhaust) +
          ' m³/h</button>'
        : '') +
      '<span>窗户补风 ' +
      Math.round(bal.windowIn) +
      ' · 缝隙补风 ' +
      Math.round(bal.incoming - bal.windowIn) +
      ' m³/h</span>';
    hoodControls();
    $('redo').disabled = !redo.length;
    document
      .querySelectorAll('[data-tool]')
      .forEach((b) => b.classList.toggle('on', b.dataset.tool === tool && !three));
    panels();
  }

  function fields(o, spec) {
    return (
      '<div class="fields">' +
      spec
        .map(([k, title, min, max]) => {
          const value = k === 'bx' ? o.b.x : k === 'by' ? o.b.y : o[k];
          return (
            '<label class="' +
            (min === 'text' ? 'wide' : '') +
            '">' +
            title +
            '<input data-field="' +
            k +
            '" value="' +
            esc(value) +
            '" ' +
            (min === 'text'
              ? 'maxlength="120"'
              : 'type="number" min="' + min + '" max="' + max + '" step="any"') +
            '></label>'
          );
        })
        .join('') +
      '</div>'
    );
  }
  function select(id, arr, value) {
    return (
      '<select id="' +
      id +
      '">' +
      arr
        .map(
          ([v, name]) =>
            '<option value="' + esc(v) + '" ' + (value === v ? 'selected' : '') + '>' + esc(name) + '</option>',
        )
        .join('') +
      '</select>'
    );
  }
  const act = (key, title, cls = '') =>
    '<button data-act="' + key + '" class="' + cls + '">' + title + '</button>';
  const note = (t) => '<p class="note">' + t + '</p>';
  const block = (t) => '<div class="block">' + t + '</div>';
  const warn = (t) => '<div class="warn">' + t + '</div>';
  function prop(o) {
    let html = select(
      'pick',
      [[0, '选择图上的对象…'], ...s.items.map((o) => [o.id, o.name + ' · ' + names[o.t]])],
      o?.id || 0,
    );
    if (!o)
      return (
        html + note('平面图上点选房间、家具、梁、设备或管道，在这里修改属性。') + fields(s, globals.slice(0, 2))
      );
    const t = o.t;
    html += '<h2>' + names[t] + '<small># ' + o.id + '</small></h2>';
    if (t !== 'unit') html += fields(o, [['name', '名称', 'text']]);
    if (t === 'room') {
      html +=
        '房间功能　' +
        select(
          'kind',
          types.map((v) => [v, v]),
          o.kind,
        ) +
        fields(o, [
          ['w', '宽 mm', 600, 50000],
          ['d', '进深 mm', 600, 50000],
        ]);
      html += note(
        ((o.w * o.d) / 1e6).toFixed(2) + ' m²　·　' + ((o.w * o.d * s.height) / 1e9).toFixed(1) + ' m³',
      );
      const z = m.balance.zones[o.id];
      html += block(
        '相对室外 ' +
          z.pressure.toFixed(3) +
          ' Pa<br>独立排风 ' +
          z.fan.toFixed(1) +
          ' · 外气补入 ' +
          z.incoming.toFixed(1) +
          ' m³/h',
      );
    }
    if (t !== 'pipe')
      html += fields(o, [
        ['x', t === 'beam' ? '起点 X' : 'X 坐标', -100000, 100000],
        ['y', t === 'beam' ? '起点 Y' : 'Y 坐标', -100000, 100000],
      ]);
    if (t === 'beam')
      html +=
        fields(o, [
          ['bx', '终点 X', -100000, 100000],
          ['by', '终点 Y', -100000, 100000],
          ['w', '梁宽 mm', 50, 2000],
          ['h', '下挂 mm', 10, 3000],
        ]) + block('梁底净高 ' + (s.height - o.h) + ' mm · 长 ' + Math.round(dist(o, o.b)) + ' mm');
    if (sizes[t])
      html += fields(o, [
        ['w', '宽 mm', 50, 10000],
        ['d', '深 mm', 50, 10000],
        ['h', '高 mm', 50, 10000],
      ]);
    if (t === 'wallCab') html += fields(o, [['bottom', '柜底离地 mm', 0, s.height - o.h]]);
    if (isCabinet(t)) {
      const top = Air.furnitureBounds(o).top;
      html += block('柜顶离地 ' + top + ' mm · 距板底 ' + (s.height - top) + ' mm');
    }
    if (o.ports) html += fields(o, [['ports', '支路接口数', 1, 64]]);
    if (t === 'door')
      html +=
        fields({ undercut: 12, ...o }, [
          ['w', '门洞宽 mm', 300, 5000],
          ['undercut', '门底缝 mm', 0, 100],
        ]) +
        act('door', o.closed ? '已关闭 · 打开门' : '已敞开 · 关上门') +
        note('开门按门洞计算，关门仅计门底缝。门洞高度取 2100 mm 或实际净高中的较小值。') +
        block(
          m.balance.doors[o.id] == null
            ? '未连通两个室内房间'
            : '门间净流量 ' + Math.abs(m.balance.doors[o.id]).toFixed(1) + ' m³/h',
        );
    if (t === 'unit')
      html +=
        block(
          '<b>' +
            esc(o.name) +
            '</b>' +
            o.w +
            ' × ' +
            o.d +
            ' × ' +
            o.h +
            ' mm · Φ' +
            o.flange +
            '<br>送 / 回 ' +
            o.qs +
            ' / ' +
            o.qr +
            ' m³/h<br>静压 ' +
            o.ps +
            ' / ' +
            o.pr +
            ' Pa<br>显热 ' +
            o.sensible +
            '% · 潜热 ' +
            o.latent +
            '%',
        ) + act('unit', '编辑主机参数', 'primary');
    if (t === 'window') {
      const win = m.balance.windows[o.id];
      html +=
        fields(o, [
          ['w', '窗宽 mm', 250, 12000],
          ['h', '窗高 mm', 200, s.height - o.sill],
          ['sill', '窗台离地 mm', 0, s.height - o.h],
          ['opening', '有效开度 %', 0, 100],
          ['wind', '窗外风压 Pa', -100, 100],
        ]) +
        '<div class="actions">' +
        act('shut', '关窗') +
        act('ajar', '开 10%') +
        act('open', '全开') +
        '</div>' +
        (win
          ? block(
              '<b>' +
                esc(win.room.name) +
                ' · ' +
                o.opening +
                '% 开度</b>进风 ' +
                win.inflow.toFixed(1) +
                ' · 出风 ' +
                win.outflow.toFixed(1) +
                ' m³/h',
            )
          : warn('请将窗户移到外墙上')) +
        note('有效开度按净通风面积占比填写。窗外风压为相对室外基准的附加压力，静风填 0。');
    }
    if (t === 'fan') {
      const room = home(s, o),
        zone = m.balance.zones[room?.id];
      html +=
        act('fan', o.on ? '关闭换气扇' : '开启换气扇', 'primary') +
        block(
          '<b>' +
            esc(room?.name || '房间外') +
            ' · 排风 ' +
            (m.flows[o.id] || 0).toFixed(1) +
            ' m³/h</b>室内相对室外 ' +
            (zone ? zone.pressure.toFixed(3) : '—') +
            ' Pa',
        ) +
        fields(o, [
          ['capacity', '自由风量 m³/h', 1, 3000],
          ['maxPa', '最大静压 Pa', 1, 1500],
          ['ductPa', '满流量管阻 Pa', 0, 1500],
          ['speed', '转速 %', 0, 100],
          ['dia', '吸入口直径 mm', 50, 600],
        ]) +
        note('独立排向室外，管阻按自由风量下的排风路径估算。数值为示例，请按实机校正。');
    }
    if (isPort(t) || Air.outside(t) || t === 'fan') {
      const elevation = Air.elevation(s, o);
      html +=
        fields({ elevation, drop: s.height - elevation }, [
          ['elevation', '中心离地高度 mm', 40, s.height - 40],
          ['drop', '距板底 mm', 40, s.height - 40],
        ]) + note('两项联动，按最后编辑的基准定位。');
      if (Air.outside(t)) {
        const l = m.lines.find((l) => l.a === o || l.b === o);
        html +=
          block(
            '<b>外墙防雨风帽</b>下开口 · 金属网罩 · Φ' +
              (l?.e.dia || m.u?.flange || 160) +
              ' mm<br>风量估算　' +
              (l?.q || 0).toFixed(1) +
              ' m³/h',
          ) + act('hood', three && space.focused === o.id ? '返回全屋' : '查看风帽特写', 'primary');
      }
    }
    if (isPort(t)) {
      const side = Air.direction(o).side;
      html +=
        '<div class="twocol">' +
        act('down', t === 'sa' ? '下送风' : '下回风', side ? '' : 'primary') +
        act('side', t === 'sa' ? '侧送风' : '侧回风', side ? 'primary' : '') +
        '</div>';
      if (side || t === 'sa')
        html +=
          fields(o, [
            ['az', side ? '开口朝向 °' : '平面方向 °', 0, 360],
            ...(!side ? [['tilt', '向下偏转角 °', 0, 89]] : []),
            ...(t === 'sa' ? [['spread', '扩散全角 °', 5, 120]] : []),
          ]) + note('0° 向右，90° 向下。侧回风从开口所朝的一侧吸入。');
      html += block(
        '所在房间　' +
          esc(home(s, o)?.name || '户型外') +
          '<br>风量估算　' +
          (m.flows[o.id] || 0).toFixed(1) +
          ' m³/h',
      );
      const e = m.lines.find((l) => l.a === o || l.b === o)?.e;
      const parent = e && (o.t === 'sa' ? e.a : e.b);
      const options = s.items.filter((v) => v.t === 'unit' || v.t === (t === 'sa' ? 'sb' : 'rb'));
      html +=
        '连接至　' + select('parent', [[0, '未接管'], ...options.map((v) => [v.id, v.name])], parent || 0);
      html += fields(o, [
        ['q', '配风权重', 0, 5000],
        ['dia', '风口直径 mm', 40, 600],
      ]);
      html += note('按同侧各风口的权重比例分配风量，设为 0 关闭。改接时清除原支路折点。');
      html += act('route', '手动规划支路', 'primary');
    }
    if (o.ports) html += act('route', '从箱体拖线至风口', 'primary');
    if (t === 'pipe') {
      const l = m.lines.find((l) => l.e === o);
      html += block(
        '<b>' +
          esc(l.a.name) +
          ' → ' +
          esc(l.b.name) +
          '</b>' +
          l.length.toFixed(2) +
          ' m · ' +
          l.q.toFixed(1) +
          ' m³/h<br>' +
          l.speed.toFixed(2) +
          ' m/s · 压损 ' +
          l.loss.toFixed(1) +
          ' Pa',
      );
      html +=
        '管型　' +
        select(
          'preset',
          [
            [75, '链风 Φ75'],
            [110, '链风 Φ110'],
            [160, '链风 Φ160'],
            [0, '自定义尺寸'],
          ],
          [75, 110, 160].includes(o.dia) ? o.dia : 0,
        );
      html += fields(o, [
        ['dia', '外径 mm', 40, 800],
        ['inner', '有效内径 mm', 10, o.dia],
        ['ins', '单侧保温 mm', 0, 150],
        ['f', '摩阻系数 f', 0.001, 0.3],
        ['k', '其他局阻 ΣK', 0, 500],
        ['elbow', '每弯局阻 K', 0, 50],
      ]);
      html += note('内径与阻力系数为假设，需按管材和配件资料修改。') + act('straight', '清除全部折点');
      if (o.v.length) html += act('popBend', '删除末个折点');
    }
    if (isNode(t)) {
      const lines = m.lines.filter((l) => l.a === o || l.b === o);
      html +=
        '<h3>相连风管</h3>' +
        (lines.length
          ? lines.map((l) => act('locate-' + l.e.id, esc(l.e.name) + ' · Φ' + l.e.dia)).join(' ')
          : note('尚未连接'));
    }
    if (m.hits.some((h) => h.e === o || h.beam === o))
      html += '<p>' + act('check', '查看过梁处理', 'danger') + '</p>';
    if (three && Air.outside(t)) html += note('拖动风帽可沿外墙移动。点击「居中」返回全屋。');
    if (three && !isPort(t) && !Air.outside(t) && !['fan', 'window'].includes(t))
      html += note('切至平面布置可拖动该对象。');
    return (
      html +
      '<div class="actions">' +
      (o.angle !== undefined && t !== 'window' ? act('rotate', '旋转 90°') : '') +
      act('delete', '删除对象', 'danger') +
      '</div>'
    );
  }
  function simulation() {
    const { heat, u, loads } = m;
    let h = '<h2>全热交换 <small>ERV</small></h2>';
    if (u) {
      h += block(
        '<b>' +
          esc(u.name) +
          '</b>显热 ' +
          u.sensible +
          '%　潜热 ' +
          u.latent +
          '%<div class="actions">' +
          act('unit', '主机参数') +
          act('bypass', u.bypass ? '恢复换热' : '切换旁通', u.bypass ? 'primary' : '') +
          '</div>',
      );
      if (heat) h += Review.core(m);
      else
        h +=
          s.run === 0
            ? block('主机已停机，仍计算门窗、缝隙与独立排风。')
            : warn('需同时接通取风、送风、回风和排风，才能计算换热。');
      h +=
        '<div class="operation"><label>目标风量比例 % <input type="number" min="0" max="100" data-field="run" step="any" value="' +
        (s.run ?? 100) +
        '"></label>' +
        act('power', s.run === 0 ? '恢复运行' : '停机') +
        '</div>';
      h +=
        note('按铭牌设定风量同比调整送、回风，仍受设定静压上限约束。') +
        '<div class="actions seasons">' +
        act('summer', '夏季示例') +
        act('winter', '冬季示例') +
        act('study', '比较居住方案', 'primary') +
        '</div>';
    } else h += note('请在图上点放新风机，按设备性能表输入参数。');
    const b = m.balance;
    h +=
      '<h3>层高与室外补风</h3>' +
      fields({ ...s, storey: s.height + (s.slab ?? 0), slab: s.slab ?? 0, leakage: s.leakage ?? 100 }, [
        ['storey', '层高 mm', 2000, 9000],
        ['slab', '楼板厚度 mm', 0, 1000],
        ...globals,
        ['leakage', '全屋漏风面积 cm²', 1, 5000],
      ]) +
      note('层高减楼板厚度得到板底净高。若直接填写实测净高，层高随之换算。') +
      block(
        '独立排风 ' +
          b.exhaust.toFixed(1) +
          ' m³/h<br>开窗进 / 出 ' +
          b.windowIn.toFixed(1) +
          ' / ' +
          b.windowOut.toFixed(1) +
          ' m³/h<br>缝隙进 / 出 ' +
          (b.incoming - b.windowIn).toFixed(1) +
          ' / ' +
          (b.outgoing - b.windowOut).toFixed(1) +
          ' m³/h',
      );
    for (const f of all(s, 'fan')) h += act('loc-' + f.id, esc(f.name) + ' · ' + (f.on ? '开' : '关')) + ' ';
    h += '<h3>房间压差与独立排风</h3><table><tr><th>空间</th><th>压差 Pa</th><th>扇排</th><th>门净入</th></tr>';
    for (const r of m.rooms) {
      const z = b.zones[r.id];
      h +=
        '<tr><td>' +
        esc(r.name) +
        '</td><td>' +
        z.pressure.toFixed(3) +
        '</td><td>' +
        Math.round(z.fan) +
        '</td><td>' +
        Math.round(z.transfer) +
        '</td></tr>';
    }
    h += '</table>' + note('相对室外中高处，风量单位 m³/h。门净入为负表示流向相邻房间。');
    h +=
      '<h3>房间风量 <small>m³/h</small></h3><table><tr><th>空间</th><th>送风</th><th>回风</th><th>次/h</th></tr>';
    for (const r of m.rooms) {
      const flow = (t) =>
        all(s, t)
          .filter((p) => home(s, p) === r)
          .reduce((a, p) => a + (m.flows[p.id] || 0), 0);
      h +=
        '<tr><td>' +
        esc(r.name) +
        '</td><td class="teal">' +
        Math.round(flow('sa')) +
        '</td><td class="rust">' +
        Math.round(flow('ra')) +
        '</td><td>' +
        (((flow('sa') + b.zones[r.id].incoming) * 1e9) / (r.w * r.d * s.height)).toFixed(2) +
        '</td></tr>';
    }
    h += '</table>' + note('换气次数按主机送风、窗户和缝隙进风计算，不重复计入房间转移风。');
    h += block(
      '目标送 / 回风所需静压<br><b>' +
        loads.map((v) => v.toFixed(1)).join(' / ') +
        ' Pa</b>风管合计 ' +
        m.lines.reduce((n, l) => n + l.length, 0).toFixed(1) +
        ' m',
    );
    return h + act('check', '查看管路与过梁检查');
  }
  function checks() {
    let h = '<h2>过梁检查 <small>' + m.hits.length + ' 处</small></h2>';
    if (m.hits.length) h += note('梁下净高按板底净高扣除梁下挂、预留、风管及保温外径。改变走线后请重新确认。');
    else h += block('当前未检测到风管与梁相交。');
    m.hits.forEach((v, i) => {
      const l = m.lines.find((l) => l.e === v.e);
      h += block(
        '<b>' +
          esc(v.beam.name) +
          ' × ' +
          esc(v.e.name) +
          '</b>' +
          esc(l.a.name) +
          ' → ' +
          esc(l.b.name) +
          '<br>梁下绕行后管底净高 ' +
          v.clear +
          ' mm<br>' +
          select(
            'hit' + i,
            [
              ['ask', '待选择过梁方式'],
              ['under', '绕梁 · 下翻通过'],
              ['around', '绕梁 · 平面绕端'],
              ['hole', '拟打孔穿梁 · 待结构复核'],
            ],
            v.mode,
          ) +
          '<div class="actions">' +
          act('locate-' + v.e.id, '手动改线') +
          '</div>' +
          (v.mode === 'hole'
            ? warn(
                '拟开孔仅为送审标记。必须由原设计单位或具备相应资质的设计单位复核并出具方案，未经确认不得施工。',
              )
            : '') +
          (v.clear <= 0 ? warn('梁下空间不足，请改线。') : ''),
      );
    });
    h += '<h3>管网检查</h3>';
    const issues = [...m.warnings];
    for (const r of m.rooms)
      if (
        m.rooms.some(
          (b) => b.id < r.id && b.x < r.x + r.w && r.x < b.x + b.w && b.y < r.y + r.d && r.y < b.y + b.d,
        )
      )
        issues.push(r.name + ' 与其他房间重叠，面积及换气次数会有偏差');
    for (const o of s.items.filter((o) => isNode(o.t)))
      if (!m.lines.some((l) => l.a === o || l.b === o)) issues.push(o.name + ' 未接管');
    h += issues.length ? issues.map((v) => warn(esc(v))).join('') : note('暂无风量或接口提示。');
    h += '<table><tr><th>管道</th><th>长度 m</th><th>m/s</th><th>Pa</th></tr>';
    for (const l of m.lines)
      h +=
        '<tr><td>' +
        esc(l.e.name) +
        '</td><td>' +
        l.length.toFixed(1) +
        '</td><td>' +
        l.speed.toFixed(1) +
        '</td><td>' +
        l.loss.toFixed(1) +
        '</td></tr>';
    return (
      h + '</table>' + note('结果按设定静压与配风比例估算，仅检查管梁交叉，未核算管管、梁与设备之间的冲突。')
    );
  }
  function panels() {
    document.querySelectorAll('[data-tab]').forEach((b) => {
      b.classList.toggle('on', b.dataset.tab === tab);
      if (b.dataset.tab === 'check')
        b.textContent =
          '检查 ' + (m.hits.filter((h) => h.mode !== 'under' || h.clear <= 0).length + m.warnings.length || '');
    });
    $('details').innerHTML = tab === 'sim' ? simulation() : tab === 'prop' ? prop(by(s, selected)) : checks();
  }
  function show(t) {
    tab = t;
    panels();
    $('side').scrollTop = 0;
  }
  function remove() {
    if (!selected) return;
    begin();
    s.items = s.items.filter((o) => o.id !== selected && o.a !== selected && o.b !== selected);
    selected = null;
    end();
  }
  function detour(hit) {
    const { beam, e, seg } = hit,
      l = m.lines.find((l) => l.e === e),
      a = l.pts[seg],
      b = l.pts[seg + 1];
    const length = dist(beam, beam.b),
      x = (beam.b.x - beam.x) / length,
      y = (beam.b.y - beam.y) / length;
    const r = e.dia / 2 + e.ins,
      side = beam.w / 2 + r + s.gap + 100;
    const sign = (p) => Math.sign((p.y - beam.y) * x - (p.x - beam.x) * y) || 1;
    const choices = [-r - s.gap - 100, length + r + s.gap + 100]
      .map((v) => {
        const turn = (p) =>
          point(
            Math.round(beam.x + x * v - y * side * sign(p)),
            Math.round(beam.y + y * v + x * side * sign(p)),
          );
        const pts = [a, turn(a), turn(b), b];
        return { pts, length: pts.slice(1).reduce((n, p, i) => n + dist(p, pts[i]), 0) };
      })
      .sort((a, b) => a.length - b.length);
    const good = choices.find(({ pts }) =>
      pts.slice(1).every((p, i) => {
        const q = pts[i];
        if (clip(p, q, beam, r)) return false;
        const steps = Math.ceil(dist(p, q) / 100);
        for (let k = 0; k <= steps; k++) {
          const t = k / (steps || 1);
          if (!home(s, point(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t))) return false;
        }
        return true;
      }),
    );
    if (!good) {
      notice('梁端无可用室内路径，请手动改线或选梁下绕行。');
      return;
    }
    const [p, q] = good.pts.slice(1, 3);
    e.v.splice(seg, 0, ...(dist(p, q) ? [p, q] : [p]));
    invalidate(e);
    return true;
  }
  $('details').onchange = (ev) => {
    const el = ev.target,
      id = el.id,
      k = el.dataset.field,
      o = by(s, selected),
      v = el.value;
    if (id === 'pick') {
      selected = +v;
      if (three && space.focused && space.focused !== selected) fit();
      refresh();
      return;
    }
    begin();
    if (k) {
      const target = tab === 'sim' || !o ? s : o;
      if (!v.trim() || !el.checkValidity()) {
        notice('请输入范围内的有效值');
        previous = null;
        panels();
        return;
      }
      if (k === 'drop') delete target.elevation;
      if (k === 'elevation') delete target.drop;
      if (k === 'storey') s.height = +v - (s.slab ?? 0);
      else if (k === 'slab') {
        s.height += (s.slab ?? 0) - Number(v);
        s.slab = +v;
      } else if (k === 'bx' || k === 'by') target.b[k[1]] = +v;
      else target[k] = k === 'name' ? v.trim() : +v;
      if (target.t === 'window' && ['x', 'y', 'w'].includes(k) && !Air.snapWindow(s, target)) {
        notice('窗宽或位置超出外墙。');
        s = previous;
        previous = null;
        refresh();
        return;
      }
      if (['x', 'y', 'bx', 'by', 'dia', 'ins', 'w', 'h'].includes(k)) invalidate(target);
    }
    if (id === 'kind') {
      if (o.name === o.kind) o.name = v;
      o.kind = v;
    }
    if (id === 'parent') {
      s.items = s.items.filter((e) => e.t !== 'pipe' || (e.a !== o.id && e.b !== o.id));
      if (+v) connect(s, by(s, +v), o);
    }
    if (id === 'preset' && +v) {
      o.dia = +v;
      o.inner = { 75: 63, 110: 94, 160: 145 }[v];
      invalidate(o);
    }
    if (id.startsWith('hit')) {
      const hit = m.hits[+id.slice(3)];
      if (v === 'around') detour(hit);
      else hit.e.modes[hit.key] = v;
    }
    end();
  };
  $('details').onclick = (ev) => {
    const key = ev.target.dataset.act,
      o = by(s, selected);
    if (!key) return;
    if (key === 'route') {
      mode(false);
      tool = 'pipe';
      refresh();
      plan.startRoute(o);
      if (innerWidth <= 980) $('stage').scrollIntoView({ block: 'center' });
      return;
    }
    if (key.startsWith('loc-')) {
      selected = +key.slice(4);
      show('prop');
      return;
    }
    if (key === 'hood') {
      detailView(o);
      return;
    }
    if (key === 'delete') {
      remove();
      return;
    }
    if (key === 'check') {
      show('check');
      return;
    }
    if (key === 'study') {
      $('study').click();
      return;
    }
    if (key === 'unit') {
      machine(m.u);
      return;
    }
    if (key.startsWith('locate-')) {
      selected = +key.slice(7);
      tab = 'prop';
      mode(false);
      plan.fit();
      $('side').scrollTop = 0;
      return;
    }
    begin();
    if (key === 'door') o.closed = !o.closed;
    if (key === 'power') s.run = s.run === 0 ? 100 : 0;
    if (key === 'summer') Object.assign(s, { outT: 34, outRH: 68, inT: 26, inRH: 50 });
    if (key === 'winter') Object.assign(s, { outT: 0, outRH: 55, inT: 20, inRH: 45 });
    if (key === 'rotate') o.angle = (o.angle + 90) % 360;
    if (key === 'popBend') {
      o.v.pop();
      invalidate(o);
    }
    if (key === 'fan') o.on = !o.on;
    if (key === 'down' || key === 'side') {
      const room = home(s, o);
      if (key === 'side' && room && !Air.direction(o).side && o.az === 0) {
        const dx = room.x + room.w / 2 - o.x,
          dy = room.y + room.d / 2 - o.y;
        o.az = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 180 : 0) : dy < 0 ? 270 : 90;
      }
      o.face = key;
      if (key === 'down') o.tilt = 0;
    }
    if (['shut', 'ajar', 'open'].includes(key)) o.opening = { shut: 0, ajar: 10, open: 100 }[key];
    if (key === 'straight') {
      o.v = [];
      invalidate(o);
    }
    if (key === 'bypass') m.u.bypass = !m.u.bypass;
    end();
  };
  $('climate').onclick = (ev) => {
    if (ev.target.id === 'storey') {
      show('sim');
      const input = $('details').querySelector('[data-field="storey"]');
      input.scrollIntoView({ block: 'nearest' });
      input.focus();
      input.select();
    }
    if (ev.target.id === 'switchFans') {
      const fans = all(s, 'fan'),
        on = !fans.some((f) => f.on);
      begin();
      fans.forEach((f) => (f.on = on));
      end();
    }
  };
  $('palette').onclick = (ev) => {
    const el = ev.target.closest('[data-tool]');
    if (!el) return;
    if (three) mode(false);
    tool = el.dataset.tool;
    selected = null;
    tab = 'prop';
    refresh();
    if (innerWidth < 981 && $('stage').getBoundingClientRect().top < 0)
      $('stage').scrollIntoView({ block: 'center' });
  };
  document.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => show(b.dataset.tab)));
  $('plan').onclick = () => mode(false);
  $('space').onclick = () => mode(true);
  $('alarm').onclick = () => {
    show('check');
    reveal();
  };
  $('help').onclick = () => $('manual').showModal();
  const review = Review.create(esc, (next) => {
    if (!valid(next)) return false;
    begin();
    s = next;
    selected = null;
    tab = 'sim';
    end(false);
    $('side').scrollTop = 0;
    notice('已应用推演设置，可撤销返回原方案');
    return true;
  });
  $('study').onclick = () => {
    if (!m.rooms.length) return notice('先画出房间，再推演居住场景。');
    if (m.rooms.length > 80) return notice('单次居住推演支持 80 个房间以内的户型。');
    if (three) space.visible(false);
    review(s);
  };
  $('living').addEventListener('close', () => {
    if (three) space.visible(true);
  });
  $('fit').onclick = () => {
    fit();
    panels();
  };
  $('less').onclick = () => (three ? space : plan).scale(0.8);
  $('more').onclick = () => (three ? space : plan).scale(1.25);
  $('expand').onclick = () => {
    $('expand').textContent = document.body.classList.toggle('big') ? '退出放大' : '放大视图';
  };
  for (const id of ['play', 'walls', 'pipes', 'labels'])
    $(id).onclick = () => ($(id).textContent = space.action(id));
  $('speed').onchange = (e) => space.action('speed', e.target.value);
  $('undo').onclick = () => history(undo, redo);
  $('redo').onclick = () => history(redo, undo);
  function replace(next, view) {
    begin();
    s = next;
    selected = null;
    tab = view ? 'sim' : 'prop';
    fitNext = true;
    mode(view);
    tool = s.items.length ? 'select' : 'room';
    end(false);
    plan.refresh(s, m, selected, tool);
    plan.fit();
    fit();
    notice('方案已切换，可撤销返回上一步');
  }
  $('blank').onclick = () => replace(empty(), false);
  $('example').onclick = () => replace(sample(), true);
  $('save').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' }));
    a.download = '全热交换新风方案.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $('import').onclick = () => $('upload').click();
  $('upload').onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      if (file.size > 3000000) throw Error();
      const next = JSON.parse(await file.text());
      if (!valid(next)) throw Error();
      replace(next, false);
    } catch {
      notice('文件格式或参数有误，请选择本程序保存的 JSON 方案。');
    }
    e.target.value = '';
  };
  document.addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]') || e.target.matches('input,textarea,select')) return;
    if (e.key === 'Escape') {
      if (document.body.classList.contains('big')) $('expand').click();
      else {
        tool = 'select';
        selected = null;
        refresh();
      }
    }
    if (e.key === 'Delete' && tab === 'prop') remove();
    if (e.ctrlKey && ['z', 'y'].includes(e.key.toLowerCase())) {
      e.preventDefault();
      $(e.key.toLowerCase() === 'z' ? 'undo' : 'redo').click();
    }
  });
  new ResizeObserver(() => {
    if (!three) plan.paint();
  }).observe($('stage'));
  mode(!!all(s, 'unit').length);
  plan.refresh(s, m, selected, tool);
  plan.fit();
  $('status').textContent = '本地运行 · 编辑后自动保存';
})();
