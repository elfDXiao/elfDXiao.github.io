// CENTRO 2026.10. All amounts are net JPY. Package rows use dimensions in cm.
(() => {
  'use strict';
  const layouts = {
    i: ['一字型 · 靠墙|壁付け I 型', '2250 – 3060 mm'],
    l: ['L 型 · 靠墙|壁付け L 型', '2400 – 2760 × 1650 / 1800 mm'],
    flat: ['平台 · 半岛|フラット対面 壁付け', '2430 – 3060 mm'],
    island: ['平台 · 独立岛|フラット対面 アイランド', '2460 – 3090 mm'],
    flatl: ['平台 · L 型|フラット対面 L 型', '2430 – 2730 × 1650 / 1800 mm'],
    pair: ['双排 · 靠墙|2 列型 壁付け', '1815 × 1800 mm'],
    pairflat: ['双排 · 半岛|2 列型 フラット壁付け', '1845 / 2625 × 1800 mm'],
    pairisland: ['双排 · 独立岛|2 列型 アイランド', '1860 / 2640 × 1800 mm'],
    dual: ['双层台面 · 半岛|デュアルトップ 壁付け', '2425 – 2725 mm'],
    dualisland: ['双层台面 · 独立岛|デュアルトップ アイランド', '2450 – 2750 mm'],
  };
  const plans = {
    b: ['B-style · 方形槽|B-style 流レールスクエア', 'BF', '750 × 430 mm'],
    jl: ['C-style · 带沥水台|C-style デッキシンク', 'JL', '900 × 430 mm'],
    js: ['C-style · 宽槽|C-style クラフツマン', 'JS', '900 × 430 mm'],
    jx: ['C-style · 匠心槽|C-style クラフツマン', 'JX', '750 × 430 mm'],
  };
  const steps = [
    '厨房布局|レイアウト',
    '尺寸方向|サイズ',
    '基础套餐|基本プラン',
    '门板拉手|扉・取手',
    '台面水槽|天板・シンク',
    '水洗设备|水栓・食洗機',
    '灶具烟机|加熱・換気',
    '柜体配置|キャビネット',
    '收纳配件|収納・小物',
    '报价单|見積書',
  ];
  const handles = {
    A: '长杆 · 香槟银|ロングバー シャンパンシルバー',
    4: '长杆 · 黑|ロングバー ブラック',
    B: '线型 · 银|ライン シルバー',
    U: '线型 · 黑|ライン ブラック',
    2: '杆式 · 白金|バー ホワイトゴールド',
    3: '杆式 · 铜色|バー カッパーブロンズ',
    N: '无拉手 · 电动|取手レス サーボ',
    E: '格栅专用无拉手|ブリーズ専用',
  };
  const tops = {
    e: ['不锈钢 · 缎纹|サテンエンボス', 'E'],
    h: ['不锈钢 · 拉丝|ヘアライン', 'L'],
    w: ['不锈钢 · 振纹压花|バイブレーションエンボス', 'W'],
    b: ['不锈钢 · 岩纹|バイブレーションロッシュ', 'B'],
    z: ['不锈钢 · 振纹|バイブレーション', 'Z'],
    d: ['不锈钢 · 深色振纹|バイブレーションダーク', 'C'],
    a: ['Acrystone · 纯色|アクリストン ソリッド', '自然白 N|ナチュラルホワイト N'],
    p: [
      'Acrystone · 粉纹|アクリストン パウダー',
      '丝白 A|シルクホワイト A',
      '米色 I|フェアリーベージュ I',
    ],
    g: ['Acrystone · 大理石纹|アクリストン グラン', '白色 L|グランホワイト L'],
    f: [
      'Fortex · 板岩|フォルテックス スレート',
      '白色 W|ホワイト W',
      '灰色 F|グレー F',
      '炭黑 A|チャコール A',
    ],
    s: ['Fortex · 大地|フォルテックス エルデ', '米色 G|ベージュ G', '炭黑 H|チャコール H'],
    i: ['陶瓷 · 工业系|セラミック インダストリアル', 'Albarium E', 'Marmorio S', 'Kreta V', 'Sirius Q'],
    r: ['陶瓷 · 自然系|セラミック アース', 'Entzo 9', 'Kelya 1', 'Valterra 3'],
    t: ['陶瓷 · 石纹系|セラミック ストニカ', 'Bergen 4'],
  };
  function reset() {
    return {
      layout: 'i',
      width: '255',
      height: '85',
      grade: '06',
      plan: 'b',
      floor: [],
      upper: [],
      extras: [],
      measures: {},
    };
  }
  const opt = (id, name, value = 0, img = '', detail = '', disabled = '') => ({
    id: String(id),
    name,
    value,
    img,
    detail,
    disabled,
  });
  const no = (name = '不选装|なし') => opt('none', name);
  const distinct = (a, k) => [...new Set(a.map((x) => x[k]))].sort((a, b) => a - b);
  function configure(s) {
    const groups = [],
      notes = [],
      lines = [];
    const group = (step, id, name, list, kind = 'chips', hint = '', source = '') => {
      const chosen = list.find((o) => o.id === s[id] && !o.disabled) || list.find((o) => !o.disabled);
      if (!chosen) throw Error('Missing options ' + id);
      s[id] = chosen.id;
      groups.push({ step, id, name, list, kind, hint, source, chosen });
      return chosen;
    };
    group(
      0,
      'layout',
      '厨房布局|レイアウト',
      Object.entries(layouts).map(([id, [name, detail]]) => opt(id, name, 0, id, detail)),
      'cards',
      '',
      '46–47',
    );
    let matches = window.CentroPackages.filter((r) => r.layout === s.layout);
    const split = !!matches[0].leg,
      dual = !!matches[0].kitchen,
      pair = !!matches[0].hotBase;
    const sizes = (id, title, hint = '') => {
      group(
        1,
        id,
        title,
        distinct(matches, id).map((w) =>
          opt(
            w,
            w * 10 + ' mm',
            0,
            '',
            id === 'width'
              ? [...new Set(matches.filter((r) => r.width === w).map((r) => plans[r.plan][1]))].join(
                  ' / ',
                )
              : '',
          ),
        ),
        'chips',
        hint,
      );
      matches = matches.filter((r) => r[id] === +s[id]);
    };
    sizes(
      'width',
      split ? '水槽侧净宽|シンク側間口' : '厨房净宽|間口',
      '尺寸下方为适用的套餐水槽代码。|対応シンクの記号を表示します。',
    );
    if (split) sizes('leg', '灶侧净宽|コンロ側間口');
    else delete s.leg;
    sizes(
      'depth',
      split ? '水槽侧进深|シンク側奥行' : '台面进深|奥行',
      matches.some((r) => r.depth === 98)
        ? '800 mm 为饰面板，980 mm 可配餐厅侧收纳。|奥行80 cmはパネル、98 cmは収納対応。'
        : '',
    );
    group(
      1,
      'height',
      '台面高度|ワークトップ高さ',
      [80, 85, 90].map((x) => opt(x, x * 10 + ' mm')),
    );
    group(1, 'direction', '面对橱柜时的水槽位置|シンク位置', [
      opt('R', '右侧 R|右 R'),
      opt('L', '左侧 L|左 L'),
    ]);
    if (dual) {
      group(2, 'level', '餐厅侧高度|対面カウンター高さ', [
        opt('low', '低台 · 含挡油屏|ロータイプ'),
        opt('high', '高台|ハイタイプ'),
      ]);
      matches = matches.filter((r) => r.high === (s.level === 'high'));
    }
    const planRow = (id) => matches.find((r) => r.plan === id);
    group(
      2,
      'plan',
      '水槽与套餐|シンク・基本仕様',
      Object.keys(plans)
        .filter((id) => window.CentroPackages.some((r) => r.layout === s.layout && r.plan === id))
        .map((id) => {
          const [name, img, size] = plans[id],
            r = planRow(id);
          return opt(
            id,
            name,
            r ? (s.back === 'open' && r.open ? r.open : r.base)[+s.grade] : 0,
            img,
            img + ' · ' + size,
            r ? '' : '请在上一步选择标有 ' + img + ' 的宽度或调整进深|間口・奥行を変更してください',
          );
        }),
      'base',
      '以下为当前门板等级的套餐价，含台面、地柜、龙头、燃气灶及烟机。|選択グレードの基本価格。天板・下台・水栓・コンロ・フード込み。',
    );
    const r = planRow(s.plan);
    const source = 'P' + (r.page - 1) + (pair ? ' + P44' : '');
    const manual =
      { 8: 56, 10: 57, 12: 62, 14: 63, 16: 92, 32: 74, 34: 75, 36: 74, 38: 75, 40: 79 }[r.page] ||
      (pair ? (s.plan === 'b' ? 86 : 87) : 92);
    if (r.open)
      group(
        2,
        'back',
        '餐厅侧形式|対面側仕様',
        [opt('closed', '带门收纳|収納タイプ'), opt('open', '开放式|オープンタイプ')],
        'chips',
        '开放式使用手册第 92 页独立价表。|オープンは PDF 92 の価格。',
      );
    else delete s.back;
    const open = s.back === 'open',
      base = open ? r.open : r.base;
    const door = (prefix, key, side, amounts) => {
      const grade = group(
        3,
        key,
        side + '门板等级|' + (prefix ? 'キッチン側' : dual ? '対面側' : '') + '扉グレード',
        amounts.map((v, i) => opt('0' + i, 'Class 0' + i, v)),
        prefix ? 'chips' : 'base',
        prefix ? '套餐含厨房侧 06 级与 06 侧板，升级按差价计。|キッチン側06クラスからの差額。' : '',
        source,
      );
      const color = group(
        3,
        prefix + 'door',
        side + '门色|' + (prefix ? 'キッチン側' : '') + '扉カラー',
        window.CentroDoors.filter((o) => o.grade === grade.id).map((o) => ({
          ...o,
          value: 0,
          detail: o.id,
        })),
        'photos',
        '',
        '102–105',
      );
      if (dual && !prefix) {
        delete s.handle;
        return;
      }
      group(
        3,
        prefix + 'handle',
        side + '拉手|' + (prefix ? 'キッチン側' : '') + '取手',
        [...color.handles].map((id) => opt(id, handles[id], 0, 'handle' + id, id)),
        'photos',
        '仅显示该门色可用的拉手。|対応する取手のみ表示。',
        '102–105',
      );
    };
    door('', 'grade', dual ? '餐厅侧' : '', base);
    if (dual) {
      s.kg ??= '06';
      s.panel ??= '06';
      door('k', 'kg', '厨房侧', r.kitchen);
      group(
        3,
        'panel',
        '厨房侧侧板|キッチン側サイド化粧板',
        r.panel.map((v, i) => opt('0' + i, 'Class 0' + i, v)),
        'chips',
        '默认 06 级|標準 06',
        source,
      );
      group(
        3,
        'backPanel',
        '餐厅侧侧板|ダイニング側サイド化粧板',
        [
          opt('mel', '三聚氰胺饰面|メラミン'),
          ...r.backPanel.map((v, i) => opt('0' + i, 'Class 0' + i, v)),
        ],
        'chips',
        '',
        source,
      );
      if (r.drawer)
        group(
          3,
          'drawer',
          '餐厅侧收纳|両面収納',
          [opt('none', '保留标配|標準'), opt('both', '双面抽屉|両面収納引出し付', r.drawer[+s.grade])],
          'chips',
          '需复核水槽位置及龙头干涉。|シンク位置と水栓の干渉をご確認ください。',
          source,
        );
    } else for (const k of ['kg', 'kdoor', 'khandle', 'panel']) delete s[k];
    const g = +(s.kg || s.grade);
    const surface = (key, title, values, src, extra = []) => {
      const picked = group(
        4,
        key,
        title,
        [
          ...extra,
          ...Object.entries(values).map(([id, v]) =>
            opt(id, tops[id][0], v, 'top' + id, tops[id].length === 2 ? tops[id][1] : ''),
          ),
        ],
        'cards',
        '',
        src,
      );
      const col = tops[picked.id]?.slice(1);
      if (col?.length > 1)
        group(
          4,
          key + 'Color',
          '材质花色|カラー',
          col.map((name, i) =>
            opt(picked.id + (i ? i + 1 : ''), name, 0, 'top' + picked.id + (i ? i + 1 : '')),
          ),
          'photos',
          '',
          '120–122',
        );
      else delete s[key + 'Color'];
    };
    surface('top', pair ? '水槽侧台面|シンク側天板' : '主台面|ワークトップ', r.top, source);
    if (pair) surface('hotTop', '灶侧台面|コンロ側天板', r.hotTop, s.plan === 'jl' ? '87' : 'P44');
    if (dual)
      surface(
        'counter',
        '餐厅侧台面|対面カウンター',
        open ? r.openCounter : r.counter,
        open ? '92' : source,
        [opt('mel', '三聚氰胺饰面|メラミン', 0, 'panel')],
      );
    const sink = plans[s.plan][1];
    group(
      4,
      'sink',
      '水槽|シンク',
      [
        opt(sink, plans[s.plan][0], 0, sink, sink + ' · ' + plans[s.plan][2]),
        ...(sink === 'BF'
          ? [
              opt(
                'AE',
                'Acrystone 水槽|アクリストン',
                -115000,
                'AE',
                'AE · 780 × 550 mm',
                'apg'.includes(s.top) ? '' : '仅配 Acrystone 台面|アクリストン専用',
              ),
              opt(
                'AK',
                'Fortex 水槽|フォルテックス',
                -92000,
                'AK',
                'AK · 780 × 550 mm',
                'fsirt'.includes(s.top) ? '' : '仅配 Fortex 或陶瓷台面|フォルテックス・セラミック専用',
              ),
            ]
          : []),
      ],
      'cards',
      '',
      String(manual),
    );
    if (['flat', 'island'].includes(s.layout) || (dual && !r.high))
      group(
        4,
        'screen',
        '挡油屏|フロントスクリーン',
        [
          opt('low', '低款 · 银|ロー シルバー', 0, 'screenLowS'),
          opt('black', '低款 · 黑|ロー ブラック', 20000, 'screenLowB'),
          opt('tall', '高款 · 银|ハイ シルバー', 111000, 'screenHighS'),
          opt('dark', '高款 · 黑|ハイ ブラック', 134000, 'screenHighB'),
          opt('none', '取消挡油屏|なし', -46000, 'screenOff'),
        ],
        'cards',
        '高款含适配件。取消时请查阅手册印刷页 192。|ハイはアダプター込み。なしの場合は冊子192頁参照。',
        '75 / 92',
      );
    const ctx = { s, r, g, opt, no, group, notes, lines, source, manual };
    window.CentroEquipment(ctx);
    const cabinets = window.CentroCabinets(ctx);
    const main = {
      step: 2,
      title: '套餐基础价|基本価格',
      name: layouts[s.layout][0],
      detail: 'Class ' + s.grade + ' · ' + s.width * 10 + ' × ' + s.depth * 10 + ' mm',
      source: open ? '92' : source,
      amount: base[+s.grade],
    };
    if (pair)
      main.detail +=
        ' · ' +
        (base[+s.grade] - r.hotBase[+s.grade]).toLocaleString('en-US') +
        ' + ' +
        r.hotBase[+s.grade].toLocaleString('en-US') +
        ' JPY';
    const detail = groups
      .filter(
        (q) =>
          !['layout', 'grade', 'plan'].includes(q.id) && !(q.chosen.id === 'none' && !q.chosen.value),
      )
      .map((q) => ({
        step: q.step,
        title: q.name,
        name: q.chosen.name,
        detail: q.id === 'width' ? '' : q.chosen.detail || '',
        amount: q.chosen.value,
        source: q.source,
      }));
    const conflicts = notes.filter((n) => n.level === 'error');
    return { ...cabinets, r, manual, groups, lines: [main, ...detail, ...lines], notes, conflicts };
  }
  function select(s, key, value) {
    s[key] = value;
    if (key === 'layout') {
      s.floor = [];
      delete s.level;
      delete s.screen;
    }
    if (key === 'level') delete s.screen;
    if (key === 'layout') {
      s.depth = ['flat', 'island', 'flatl', 'dual', 'dualisland', 'pairflat', 'pairisland'].includes(
        value,
      )
        ? '98'
        : '65';
      s.width =
        {
          i: '255',
          l: '255',
          flat: '258',
          island: '261',
          flatl: '258',
          dual: '257.5',
          dualisland: '260',
        }[value] || '';
      s.plan = 'b';
      delete s.hood;
    }
    if (['layout', 'width', 'depth', 'leg', 'plan', 'level'].includes(key))
      for (const k of ['top', 'hotTop', 'sink', 'back']) delete s[k];
    if (key === 'layout') {
      s.wall = 'pack';
      delete s.drive;
      delete s.backPanel;
      delete s.drawer;
    }
    return configure(s);
  }
  window.Kitchen = { steps, layouts, plans, reset, configure, select };
})();
