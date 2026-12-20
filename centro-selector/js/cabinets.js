// Nominal end panels and deck allowances in mm, from the layout diagrams P8–44.
window.CentroEdge = (s) =>
  ({
    i: 0,
    l: 0,
    flat: 30,
    island: 60,
    flatl: 30,
    dual: 25,
    dualisland: 50,
    pair: 15,
    pairflat: 45,
    pairisland: 60,
  })[s.layout] + (s.plan !== 'jl' ? 0 : ['i', 'l'].includes(s.layout) ? 60 : 30);
window.CentroCabinets = ({ s, r, g, group, opt, no, notes, lines }) => {
  const parts = window.CentroParts,
    C = window.CentroChecks;
  const L = ['flatl', 'l'].includes(s.layout),
    pair = !!r.hotBase,
    wide = ['jl', 'js'].includes(s.plan);
  const net = +s.width - window.CentroEdge(s) / 10;
  const mounted = ['i', 'l', 'flatl'].includes(s.layout);
  const sum = (a) => a.reduce((n, o) => n + o.value, 0);
  const source = (o) => (o.storage || o.page === 170 || o.accessory ? String(o.page) : 'P' + o.page);
  const hardware = {
    wall: '平开吊柜|吊戸棚',
    ledwall: '照明吊柜|LED照明付',
    cornerWall: '转角吊柜|コーナー用',
    hand: '手动升降 · 收纳|ハンドムーブ 収納',
    drain: '手动升降 · 沥水|ハンドムーブ 水切り',
    auto: '电动升降 · 沥水收纳|オートムーブ 水切り収納',
    dryer: '电动升降 · 烘干|食器乾燥',
    dryrack: '电动升降 · 除菌烘干|除菌乾燥',
    combined: '电动升降 · 除菌沥水|除菌乾燥・水切り',
    sink: '水槽柜|シンク台',
    base: '备餐柜|ベース',
    cooktop: '灶台柜|コンロ台',
    corner: '转角地柜|コーナー',
    flex: '多功能高柜|コンバーチブル収納',
    appliance: '家电收纳组合|ウォール家電収納庫',
    area: '整墙玻璃收纳|システムエリア収納',
    cup: '餐具高柜|カップボード',
    glass: '玻璃门高柜|ガラス扉',
    pantry: '食品储藏柜|パントリー',
    high: '高餐边柜 · 抽屉|ハイフロア 引出し',
    open: '高餐边柜 · 平开|ハイフロア 開き扉',
    low: '餐边柜 · 抽屉|フロア 引出し',
    lowopen: '餐边柜 · 平开|フロア 開き扉',
    set: '高柜与餐边柜组合|カップボード＋ハイフロア',
  };
  const types = {
    sink: '工具收纳|ツールコンテナ付',
    cooktop: '工具收纳|ツールコンテナ付',
    base: '内抽屉|内引出し付',
    simple: '简配|シンプル',
    double: '双抽屉|2段引出し',
    slim: '窄柜|スリム',
    corner: '拉出式|ワゴン',
    door: '平开|開き扉',
    short: '小转角|開き扉',
  };
  const floor = parts.floor
    .filter((o) => o.img !== 'corner' || L)
    .map((o) => {
      const second = o.img === 'corner' ? (o.type === 'short' ? 75 : 90) : 0;
      const id = [o.img, o.width, o.type].join('-');
      return {
        ...o,
        id,
        second,
        title: hardware[o.img],
        name: types[o.type === 'std' ? o.img : o.type],
        detail: o.width * 10 + (second ? ' × ' + second * 10 : '') + ' mm',
        value: o.prices[g],
      };
    });
  const upper = parts.upper
    .filter((o) => o.img !== 'cornerWall' || s.layout === 'l')
    .map((o) => ({
      ...o,
      title: hardware[o.img],
      name: hardware[o.img],
      id: [o.img, o.width, o.height].join('-'),
      auto: [145, 146].includes(o.page),
      detail: o.width * 10 + (o.img === 'cornerWall' ? ' × 600' : '') + ' × H' + o.height * 10 + ' mm',
      value: o.prices[g],
    }));
  const extras = parts.storage.map((o) => ({
    ...o,
    title: hardware[o.img],
    name: hardware[o.img],
    storage: true,
    id: [o.img, o.width, o.depth, o.glass].join('-'),
    detail:
      (o.glass === undefined ? '' : o.glass ? 'Black · ' : 'White · ') +
      o.width * 10 +
      ' × ' +
      o.depth * 10 +
      ' mm',
    value: o.prices[g],
  }));
  const add = (img, name, value, detail, page = 132) =>
    extras.push({ img, id: img + detail, name, title: name, value, detail, page, accessory: true });
  add('rice', '嵌入米箱|ライザー', 6000, 'ZKCFNN-K');
  add('towel', '方形毛巾杆|スクエアタオル掛け', 17000, 'ZKHDAB-D');
  if (['BF', 'JL', 'JS', 'JX'].includes(s.sink)) {
    add('rack', '水槽沥水架|クリンラック', 7000, 'ZKPSFN-D', 116);
    add('board', '木质盖板|木製プレート', 111000, 'ZKPYBN-D · 223 mm', 116);
    add('board', '木质盖板|木製プレート', 105000, 'ZKPYAN-D · 302 mm', 116);
    add('basket', '多用篮|マルチバスケット', 25000, 'ZKPSNN-D', 116);
  }
  add('light', '柜下 LED 灯|キッチンライト', 23000, '600 mm', 142);
  add('light', '柜下 LED 灯|キッチンライト', 29000, '900 mm', 142);
  const custom = { floor, upper, extras };
  C.positions(s, custom);
  const chosen = {};
  for (const key of Object.keys(custom)) {
    const dict = new Map(custom[key].map((o) => [o.id, o]));
    s[key] = s[key].filter((id) => dict.has(id));
    chosen[key] = s[key].map((id) => dict.get(id));
  }
  // The package includes these modules. Charge only the difference after a complete replacement.
  const base = (width, hot = false) =>
    'base-' + width + '-' + (width === 15 ? 'slim' : 'std') + (hot ? '@hot' : '');
  const cook = (w) => 'cooktop-' + w + '-std',
    sink = (w) => 'sink-' + w + '-std';
  function schedule() {
    if (pair)
      return [
        base(75, true),
        cook(105),
        ...(wide
          ? net === 255
            ? [base(75), base(75), sink(105)]
            : [base(75), sink(105)]
          : [base(90), sink(90)]),
      ];
    if (L)
      return [
        cook(+s.leg - 90),
        'corner-90-std',
        ...(wide
          ? [base(net - 195), sink(105)]
          : net === 240
            ? [base(45), sink(105)]
            : [base(45), sink(90), base(net - 225)]),
      ];
    if (wide) return [cook(105), base(net - 210), sink(105)];
    if (net === 225) return [cook(90), base(45), sink(90)];
    if (net <= 255) return [cook(105), base(45), sink(net - 150)];
    return [cook(105), base(45), sink(net === 300 ? 105 : 90), base(net === 300 ? 45 : net - 240)];
  }
  const lookup = (id) => custom.floor.find((o) => o.id === id);
  const orig = schedule(),
    standard = { total: sum(orig.map(lookup)) };
  const dw = s.dish === 'none' ? 0 : s.dish.includes('60') ? 60 : 45;
  const loaded = [...orig];
  if (dw) {
    const idx = loaded.findIndex((id) => id.startsWith('base-') && !id.includes('@'));
    let left = lookup(loaded[idx]).width - dw;
    if (left < 0) {
      const shrink = loaded.findIndex((id) => id === sink(105) && !wide);
      if (shrink !== -1) loaded[shrink] = sink(90);
      else if (L) {
        loaded.splice(idx + 1, 2, ...(net === 255 ? [sink(105)] : [sink(90), base(30)]));
      } else loaded[0] = cook(net === 225 ? 75 : 90);
      left = 0;
    }
    loaded.splice(idx, 1, ...(left ? [base(left)] : []));
  }
  const defaults = loaded.map(lookup);
  const forced = (s.khandle || s.handle) === 'N';
  if (mounted && !s.wall) s.wall = 'pack';
  if (!mounted) s.wall = 'none';
  if (!chosen.upper.some((o) => o.auto)) delete s.firePanel;
  const spans = C.check(s, chosen, notes);
  if (!chosen.floor.length && forced && loaded.includes(base(15)))
    notes.push({
      level: 'error',
      area: 'floor',
      step: 7,
      msg: '150 mm 余位不适用电动无拉手。请调整柜体或改选拉手。|15cmの下台はサーボ非対応。取手か割付を変更してください。',
    });
  const complete = !notes.some((n) => n.area === 'floor' && n.level === 'error');
  const active = complete && chosen.floor.length ? chosen.floor : defaults;
  if (!chosen.floor.length) {
    const spansDefault = C.check(s, { floor: defaults, upper: [], extras: [] }, []);
    spans.unshift(...spansDefault.filter((b) => b.area === 'floor'));
  }
  const detail = (a) =>
    a.map((o) => o.width * 10 + (o.second ? '×' + o.second * 10 : '')).join(' + ') + ' mm';
  const servo = active.reduce((n, o) => n + o.servo[g], 0);
  group(
    7,
    'drive',
    '抽屉助力|サーボ',
    [
      opt('none', '手动|手動', 0, '', '', forced ? '无拉手 N 需电动助力|Nはサーボ必須' : ''),
      opt('servo', '电动助力|サーボ', servo, 'servo', 'AC 100 V'),
    ],
    'cards',
    '按实际柜数计算，灶柜含电源单元。转角柜不联动。|下台数に応じ計算。コンロ台に電源ユニットを含みます。',
    'P117–137',
  );
  if (s.drive === 'servo' && (pair || L))
    notes.push({
      msg: '分排或转角的电动柜请核对电源单元位置和走线。|分割配置の電源と配線をご確認ください。',
    });
  group(
    7,
    'outlet',
    '水槽柜插座|シンク台コンセント',
    [no(), opt('socket', '专用插座|専用コンセント', 34000, 'outlet', 'ZKIS (S/B)')],
    'cards',
    '',
    '132',
  );
  if (mounted) {
    const wall = (w) => upper.find((o) => o.id === 'wall-' + w + '-70');
    const pack =
      s.layout === 'i'
        ? net <= 270
          ? net === 225
            ? [wall(45), wall(90)]
            : [wall(net - 90)]
          : [wall(net - 135), wall(45)]
        : [
            wall(+s.leg - 150),
            ...(s.layout === 'l'
              ? [
                  upper.find((o) => o.img === 'cornerWall'),
                  wall(net === 270 ? 60 : 45),
                  wall(net === 240 ? 120 : 135),
                ]
              : []),
          ];
    group(
      7,
      'wall',
      '套餐吊柜|標準吊戸棚',
      [
        opt('pack', '保留标配|標準', 0, 'wall', detail(pack)),
        opt('none', '不装标配吊柜|標準吊戸棚なし', -sum(pack)),
      ],
      'cards',
      '标配高 700 mm。拆除按同级柜体单价抵扣，转角、烟机侧不燃处理和收口请按现场复核。|標準高さ70 cm。撤去は同級の吊戸棚単価で試算。',
      'P140–141',
    );
  } else s.wall = 'none';
  if (chosen.upper.some((o) => o.auto))
    group(
      7,
      'firePanel',
      '升降柜侧板|オートムーブ側板',
      [
        no(),
        opt('adjacent', '烟机相邻不燃板|専用不燃板', 10000),
        opt('end', '专用饰面板|専用化粧板', 3000),
      ],
      'chips',
      '',
      'P146',
    );
  else delete s.firePanel;
  if (dw)
    lines.push({
      title: '洗碗机专用柜|食洗機用下台',
      name: '同级柜体及面板|同グレード',
      detail: dw * 10 + ' mm',
      step: 5,
      source: 'P171–174',
      amount: parts['dw' + dw][g],
    });
  if (dw || chosen.floor.length)
    lines.push({
      title: '地柜替换差额|下台の差額',
      name: complete ? '按整排抵扣|下台一式' : '暂沿用套餐排布|標準割付',
      detail: detail(active),
      step: 7,
      source: 'P117–137',
      amount: sum(active) - standard.total,
    });
  if (!complete)
    notes.push({ msg: '自选地柜尚未配齐，暂按套餐及设备排布计价。|割付未完了のため標準配置にて計算。' });
  if (dw && loaded.includes(base(15)))
    notes.push({
      msg: '洗碗机旁预留了 150 mm 窄柜，请核对开门空间。|食洗機横に15 cmの下台。扉の干渉をご確認ください。',
    });
  for (const key of Object.keys(chosen)) {
    for (const o of chosen[key]) {
      const pos = o.location || '';
      const floorItem = key === 'floor';
      lines.push({
        step: key === 'extras' ? 8 : 7,
        title: o.title,
        name: o.name,
        detail: pos
          ? pos
              .split('|')
              .map((t) => t + ' · ' + o.detail)
              .join('|')
          : o.detail,
        amount: floorItem ? 0 : o.value,
        reference: floorItem ? o.value : 0,
        source: o.img === 'light' ? 'P142' : source(o),
      });
    }
  }
  return { standard, custom, chosen, spans, schedule: loaded };
};
