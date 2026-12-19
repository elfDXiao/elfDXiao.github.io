// Supplemental prices and cabinet schedules from Cleanup Planning 2026.10 (0259_stplanni).
(() => {
  'use strict';
  const D = window.STEDIA;
  const book = (p) => 'P' + p;
  function part(s, key) {
    if (!D.parts[key]) throw Error('Missing part ' + key);
    const [page, steel, melamine] = D.parts[key];
    const series = s.plan === 'c' && melamine ? melamine : steel;
    const amount = series[Number(s.kg || s.grade) - 1] * 1000;
    if (!Number.isInteger(amount)) throw Error('Invalid part price ' + key);
    return { amount, page: book(page) };
  }
  function shallowRow(r) {
    const { a, c, h, p, g } = r.top;
    return {
      ...r,
      depth: 60,
      prices: D.parts['shallow-' + r.width][1].map((v) => v * 1000),
      top: { a, c, h, p, g: r.width === 180 ? 90000 : g },
    };
  }
  function raised(s, r) {
    const total = D.parts['high-' + r.width + '-' + r.depth][1][s.grade - 1] * 1000;
    return total - r.prices[s.grade - 1];
  }
  // The diagrams on PDF pages 9,11,13,15,17,19,21,29,34,35,37 distinguish drawer counts.
  function schedule(s) {
    const simple = s.plan === 'c' || s.depth === '60' || s.plan === 's';
    const L = s.layout,
      two = L === 'pair' || L === 'isle';
    const width = +s.width - (L === 'dual' ? 2.5 : L === 'flat' ? 3 : 0);
    const codes = [];
    const sink = (w) => codes.push('s' + (simple ? 6 : 1) + '-' + w);
    const hot = (w) => codes.push('c' + (simple ? 4 : 0) + '-' + w);
    const base = (w, one = false) => {
      if (w) codes.push('b' + (one ? 2 : 0) + '-' + w);
    };
    if (two) {
      sink(90);
      if (width > 200) {
        base(75);
        base(75);
        base(30, true);
      } else base(90);
      base(75);
      hot(105);
    } else if (L === 'l') {
      hot(Number(s.leg) - 90);
      codes.push(width <= 195 ? 'r1-90×75' : 'r0-90×90');
      const sw = width === 180 ? 75 : [240, 270].includes(width) ? 105 : 90;
      sink(sw);
      if (width <= 195) {
        base(30);
      } else if (width >= 255) {
        base(45);
        base(30, true);
      } else base(width - 90 - sw);
    } else {
      const sw = width === 180 ? 75 : [255, 285, 300].includes(width) ? 105 : 90;
      hot(75);
      sink(sw);
      base(width >= 270 ? 75 : width - 75 - sw);
      if (width >= 270) base(width === 300 ? 45 : 30, true);
    }
    return codes;
  }
  // Prices here are before tax and exclude the other side of a two-run kitchen.
  function upgrades(s) {
    const codes = schedule(s);
    function delta(prefix, target) {
      const key = codes.find((k) => k.startsWith(prefix));
      if (!key) throw Error('Missing standard cabinet ' + prefix);
      const replacement = target + '-' + key.split('-')[1];
      return part(s, replacement).amount - part(s, key).amount;
    }
    return { sink: delta('s', 's4'), base: delta('b0', 'b1'), gas: delta('c', 'c1') };
  }
  function wall(s) {
    const l = s.layout === 'l',
      w = Number(s.width),
      g = Number(s.grade) - 1;
    const middle = l || s.plan === 'a';
    const slot = [240, 255, 270].indexOf(w);
    const standard = (w) => part(s, 'standard70-' + w).amount;
    const pieces = l
      ? {
          180: [45, 60],
          195: [120],
          210: [135],
          225: [30, 120],
          240: [45, 120],
          255: [45, 135],
          270: [60, 135],
        }[w]
      : {
          180: [30, 60],
          195: [30, 75],
          210: [30, 90],
          225: [45, 90],
          240: [150],
          255: [165],
          270: [180],
          285: [150, 45],
          300: [165, 45],
        }[w];
    const edge = l
      ? 0
      : pieces[0] === 30
        ? [12000, 13000, 9000, 6000, -1000][g]
        : pieces[0] === 45
          ? [13000, 11000, 13000, 9000, -5000][g]
          : 0;
    const corner = l
      ? part(s, 'corner70-75').amount + standard(15) + (s.leg === '180' ? standard(30) : 0)
      : 0;
    const credit = pieces.reduce((n, x) => n + standard(x), corner) + edge;
    const base = middle ? credit : 0;
    const free = l ? w - 75 : w - 90;
    const span = [180, 165, 150, 135, 120, 90, 75].find((x) => x <= free);
    const remainder = free - span;
    const auto =
      part(s, 'auto70-' + span).amount + 11000 + (remainder ? standard(remainder) : 0) + corner - base;
    let left = free,
      hand = corner;
    while (left >= 75) {
      const u = [75, 150].includes(left) ? 75 : 90;
      hand += D.manual[g][u === 90 ? 2 : 0];
      left -= u;
    }
    if (left > 0) hand += standard(left);
    const vals =
      middle && !l && slot >= 0 ? D.wall[g].slice(slot * 3, slot * 3 + 3) : [auto, hand - base, -base];
    return { mid: credit - base, values: vals, example: middle && !l && slot >= 0 };
  }
  const dishwasher = (s, id) => {
    const body = { std: 141000, eco: 214000, plasma: 235000, navi: 242000, shallow: 204000 }[id];
    return body + part(s, ['navi', 'plasma'].includes(id) ? 'dish-door' : 'dish-panel').amount;
  };
  function reference(s) {
    const codes = schedule(s);
    return { codes, total: codes.reduce((n, k) => n + part(s, k).amount, 0) };
  }
  function reconcile(s, chosen, spans, lines, notes, add) {
    if (!chosen.floor.length) return;
    const { total } = reference(s);
    const draft = chosen.floor.reduce((n, o) => n + o.value, 0);
    const runs = spans.filter((b) => b.area === 'floor');

    const complete =
      runs.every((b) => b.diff === 0) &&
      ['sink', 'cooktop', ...(s.layout === 'l' ? ['corner'] : [])].every(
        (img) => chosen.floor.filter((o) => o.img === img && o.width > 15).length === 1,
      );
    if (!complete) {
      notes.push({
        area: 'floor',
        level: 'review',
        step: 7,
        msg: '拆分尚未配齐，先按套餐计价。地柜单价供比对，排满且主柜齐全后自动换算差额。|割付未完のためセット価格で計算。割付後に下台の差額を反映します。',
      });
      return;
    }
    // Equipment lines already include a package installation delta. Reconcile to the actual appliance + housing once.
    const dish =
      s.dish === 'none' ? 0 : dishwasher(s, s.dish) - lines.find((v) => v.key === 'dish').amount;
    const included = {
      slideGas: chosen.floor.some((o) => o.box),
      slideSink: chosen.floor.some((o) => o.img === 'sink' && [3, 4].includes(o.type)),
      slideBase: chosen.floor.some((o) => o.img === 'base' && o.type === 1),
    };
    const offsets = lines.filter((v) => included[v.option] === true).reduce((n, v) => n + v.amount, 0);
    const delta = draft + dish - total - offsets;
    const fmt = (n) => n.toLocaleString('en-US');
    const formula =
      fmt(draft) +
      (dish ? (dish < 0 ? ' − ' : ' + ') + fmt(Math.abs(dish)) : '') +
      ' − ' +
      fmt(total) +
      (offsets ? ' − ' + fmt(offsets) : '');
    add('地柜替换净差额|下台入替差額', '按部件估算|部材概算', delta, 'P78–111', 7, formula);
    notes.push({
      step: 7,
      msg: '地柜按自选整排减套餐原柜计价。洗碗机按机身及配套柜补差，自选柜已含的抽拉盒不重复计费。|下台は標準との差額です。食洗機と専用台を精算し、引出しは選択した仕様を優先します。',
    });
  }
  window.StediaPlanning = { part, shallowRow, raised, upgrades, wall, dishwasher, reference, reconcile };
})();
