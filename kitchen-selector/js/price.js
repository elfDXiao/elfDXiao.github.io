// Each option is a delta from its own package. null means that the guide
// supplies no applicable delta. Equipment list prices are never subtracted.
(() => {
  'use strict';
  const D = window.STEDIA;
  const layouts = {
    i: ['一字型|Ⅰ型', '沿墙布置，适合狭长厨房|壁に沿って一直線', 255, 65, 80],
    l: ['L 型|L型', '转角衔接备餐和烹饪区|コーナーを活用', 255, 65, 98],
    flat: ['齐平台面|フラット対面', '面向餐厅，一体式台面|ダイニングとつながる一枚天板', 258, 98, 86],
    dual: ['双层台面|デュアルトップ対面', '餐侧加高，遮挡操作区|手元を隠す二枚天板', 257.5, 98, 90],
    pair: ['双排 · 靠墙|2列型 壁付け', '水槽和灶具分置两侧|シンクとコンロを分離', 181.5, 65, 96],
    isle: ['双排 · 对面|2列型 フラット対面', '水槽朝向餐厅，灶具靠墙|シンク側は対面', 184.5, 98, 97],
  };
  const plans = {
    a: ['基本方案|基本プラン', '人造大理石、净水龙头、XSS 燃气灶|アクリストン・浄水器一体型・XSS'],
    c: [
      '简约方案|スタイリッシュプラン',
      '不锈钢点纹、单柄龙头、XSS 燃气灶|コイニング・シングルレバー・XSS',
    ],
    s: ['易洁方案|きれいプラン', '缎面压花、Efine 龙头、自动清洗烟机|サテンエンボス・Efine・洗エール'],
  };
  const tops = {
    a: '人造大理石 · 纯色|アクリストン ソリッド',
    c: '不锈钢 · 点纹压花|ステンレス コイニング',
    h: '不锈钢 · 拉丝|ステンレス ヘアライン',
    s: '不锈钢 · 缎面压花|ステンレス サテン',
    v: '不锈钢 · 振动纹|ステンレス バイブレーション',
    p: '人造大理石 · 粉砂|アクリストン パウダー',
    g: '人造大理石 · 格兰|アクリストン グラン',
    f: 'FORTEX · 板岩|フォルテックス スレート',
    e: 'FORTEX · 艾尔迪|フォルテックス エルデ',
    k: '陶瓷 · DEKTON|セラミック',
    w: '天然木|天然木',
  };
  const steps = [
    '布局|レイアウト',
    '尺寸|サイズ',
    '套餐|プラン',
    '门板|扉',
    '台面与水槽|天板・シンク',
    '龙头与洗碗机|水まわり',
    '灶具与烟机|火まわり',
    '柜体|キャビネット',
    '收纳与配件|収納・小物',
    '报价单|見積書',
  ];
  const option = (id, name, img = '', value = 0, detail = '', disabled = '') => ({
    id: String(id),
    name,
    img,
    value,
    detail,
    disabled,
  });
  const none = (label = '不选|なし', amount = 0) => option('none', label, '', amount);
  const nums = (xs) => [...new Set(xs)].map((n) => option(n, n + ' cm'));
  const cls = (i, n) => option(i + 1, 'Class ' + (i + 1), '', n);
  const noRate = '标为待核的设备未列套餐差价，需单独询价。|要見積の設備は個別にお問い合わせください。';
  function reset(layout = 'i') {
    const [, , width, depth] = layouts[layout];
    return {
      layout,
      width: String(width),
      depth: String(depth),
      height: '85',
      plan: 'a',
      grade: '5',
      kg: '5',
      floor: [],
      upper: [],
      extras: [],
    };
  }
  function configure(s) {
    const groups = [],
      notes = [],
      active = new Set(['floor', 'upper', 'extras']);
    let step = 0;
    function group(id, name, list, hint = '', source = 0, kind = 'cards', initial) {
      const valid = list.filter((o) => !o.disabled);
      const chosen =
        valid.find((o) => o.id === s[id]) || valid.find((o) => o.id === initial) || valid[0];
      if (!chosen) throw Error(id);
      active.add(id);
      s[id] = chosen.id;
      groups.push({ id, name, list, hint, source, kind, chosen, step });
      return chosen;
    }
    const warn = (msg) => notes.push({ step, msg });
    const { layout: L } = s,
      dual = L === 'dual',
      two = ['pair', 'isle'].includes(L),
      facing = dual || L === 'flat';
    group(
      'layout',
      '厨房布局|レイアウト',
      Object.entries(layouts).map(([id, [n, text, w, d, p]]) => option(id, n, 'p' + p, 0, text)),
      '',
      74,
    );
    step = 1;
    const rows = D.rows.filter((r) => r.layout === L);
    group(
      'width',
      two || L === 'l' ? '水槽侧宽度|シンク側間口' : '厨房宽度|間口',
      nums(rows.map((r) => r.width)),
      two ? '灶侧固定为 180 cm，以下为水槽侧尺寸。|コンロ側は180cm固定です。' : '',
      74,
      'chips',
    );
    group(
      'depth',
      L === 'isle' ? '水槽侧进深|シンク側奥行' : '进深|奥行',
      nums(rows.map((r) => r.depth).concat(L === 'i' ? [60] : [])),
      L === 'i'
        ? '60 cm 为浅进深询价款，手册套餐价格仅适用于 65 cm。|奥行60 cmは別途見積、掲載価格は65 cmです。'
        : facing || L === 'isle'
          ? '80 cm 配背板，98 cm 另有餐侧空间。|80 cm はパネル、98 cm はダイニング側スペース付き。'
          : '',
      74,
      'chips',
    );
    if (L === 'l')
      group(
        'leg',
        '灶侧宽度|コンロ側間口',
        nums([165, 180]),
        '180 cm 的门板与台面差价分别计入。|180 cm は扉と天板の加算を別々に計算。',
        98,
        'chips',
      );
    group(
      'height',
      '操作台高度|ワークトップ高さ',
      nums([80, 85, 90]),
      '建议高度约为身高的一半加 5 cm。人造石、FORTEX 和天然木表面高 2 mm。|目安は身長÷2＋5 cm。アクリストン・フォルテックス・天然木は表面が2 mm高くなります。',
      75,
      'chips',
    );
    group(
      'direction',
      '水槽位置（面对操作台）|シンク位置',
      [option('right', '右侧|右'), option('left', '左侧|左')],
      '仅记录安装意向，图片方向为手册示例。|写真の向きは参考例です。',
      0,
      'chips',
    );
    const shallow = L === 'i' && s.depth === '60';
    const sizes = rows.filter((r) => r.width === +s.width && (shallow || r.depth === +s.depth));
    if (shallow)
      warn(
        '60 cm 浅进深需单独询价。小计仅包含可独立报价的增购项目。|奥行60 cmは要見積。単品追加のみ集計しています。',
      );
    step = 2;
    group(
      'plan',
      '套餐标配|パッケージ',
      sizes.map((r) =>
        option(
          r.plan,
          plans[r.plan][0],
          'p' + r.page,
          shallow
            ? null
            : r.prices[+s.grade - 1] + (L === 'l' && s.leg === '180' ? D.extension[+s.grade - 1] : 0),
          shallow ? '浅进深报价待核|奥行60 cm 要見積' : plans[r.plan][1],
        ),
      ),
      '显示当前尺寸与门板等级的套餐价。切换套餐会恢复其标配设备。|現在の寸法・扉グレードで表示。変更時は基本仕様に戻ります。',
      0,
      'base',
    );
    const r = sizes.find((r) => r.plan === s.plan),
      P = r.page,
      style = s.plan === 'c',
      clean = s.plan === 's',
      common = L === 'l' || (L === 'i' && s.plan === 'a'),
      extended = L === 'l' && s.leg === '180';
    step = 3;
    group(
      'grade',
      dual ? '餐厅侧门板等级|対面側扉グレード' : '门板等级|扉グレード',
      r.prices.map((price, i) => cls(i, shallow ? null : price + (extended ? D.extension[i] : 0))),
      '金额为该等级对应的套餐价，含标配设备。|基本仕様を含むセット価格です。',
      P,
      'base',
    );
    function doors(prefix, g, n) {
      const door = group(
        prefix + 'door',
        n,
        D.doors
          .filter((o) => o.grade === +g)
          .map((o) =>
            option(
              o.id,
              o.name,
              o.id,
              0,
              o.id,
              dual && !prefix && o.id === 'CJV' ? '餐厅侧不适用不锈钢门板|対面側ステンレス扉不可' : '',
            ),
          ),
        '手册实景仅供比色，电器与柜体按所选套餐。|写真は色見本です。設備はプランによります。',
        102,
        'photos',
      );
      group(
        prefix + 'handle',
        dual ? (prefix ? '厨房侧拉手|キッチン側取手' : '餐厅侧拉手|対面側取手') : '拉手|取手',
        D.doors.find((d) => d.id === door.id).handles.map((h) => option(h, D.handles[h], '@' + h, 0, h)),
        '',
        101,
        'photos',
      );
    }
    doors('', s.grade, dual ? '餐厅侧门色|対面側扉カラー' : '门板颜色|扉カラー');
    if (dual) {
      group(
        'kg',
        '厨房侧等级|キッチン側扉グレード',
        r.kGrade.map((price, i) => cls(i, price)),
        '套餐含厨房侧 Class 5，可单独升级。|キッチン側は Class 5 が基準です。',
        P,
        'chips',
        '5',
      );
      doors('k', s.kg, '厨房侧门色|キッチン側扉カラー');
      const side = (id, n, values) =>
        group(
          id,
          n,
          [option('std', '标准饰板|標準'), ...values.map((price, i) => cls(i, price))],
          '',
          P,
          'chips',
        );
      side('side', '餐厅侧装饰板|対面側サイド化粧板', r.side);
      side('kside', '厨房侧装饰板|キッチン側サイド化粧板', r.kSide.slice(0, 4));
    }
    const g = +s.grade - 1;
    step = 4;
    const material = (prices, extra = false) =>
      Object.entries(prices)
        .filter(([id]) => !shallow || 'apgc'.includes(id))
        .map(([id, v]) => {
          const index = { c: 5, h: 5, s: 5, v: 5, p: 6, g: 7, f: 8, e: 9, k: 10 }[id];
          const adjustment = extended && index ? D.extension[index] : 0;
          return option(
            id,
            tops[id],
            id,
            shallow ? null : v + adjustment,
            '',
            extra && id === 'w' && s.counterHeight !== 'high' ? '仅适用高台|ハイタイプ専用' : '',
          );
        });
    function tone(key, label) {
      const material = s[key],
        samples = {
          a: ['N自然白|ナチュラルホワイト', 'H白花纹|フラワーホワイト'],
          p: ['A砂糖白|シュクルホワイト', 'I浅米色|ファリーナベージュ', '7爪印纹|テチテチ'],
          g: ['L格兰白|グランホワイト'],
          f: ['W板岩白|スレートホワイト', 'F板岩灰|スレートグレー', 'A板岩炭黑|スレートチャコール'],
          e: ['G米色|エルデベージュ', 'H炭黑|エルデチャコール'],
          k: ['E白石|アルバリウム', 'S浅纹|マルモリオ', 'V灰岩|クレタ', 'Q深黑|シリウス'],
          w: ['J橡木|オーク', 'W胡桃木|ウォールナット', 'K灰橡木|オークグレー'],
          mel: [
            '1白石|ホワイトストーン',
            '2浅木|ナチュラルウッド',
            '3深木|ダークウッド',
            '4炭灰|チャコール',
          ],
        }[material];
      if (!samples) return;
      const list = samples.filter(
        (v) =>
          !(key === 'counter' && 'H7'.includes(v[0]) && 'ap'.includes(material)) &&
          !(key === 'hot' && v[0] === '7'),
      );
      const code = key + 'Tone';
      group(
        code,
        label,
        list.map((v) =>
          option(
            material + v[0],
            v.slice(1),
            'tone' + material + v[0],
            0,
            material === 'mel' ? '' : v[0],
          ),
        ),
        '',
        key === 'counter' ? 93 : { a: 112, p: 112, g: 112, f: 111, e: 111, k: 110, w: 108 }[material],
        'photos',
      );
      if (s[code] === 'p7')
        warn('爪印纹需根据台面宽度和水槽复核。|テチテチは間口とシンクによって要確認。');
    }
    group(
      'top',
      two ? '水槽侧台面|シンク側天板' : '厨房台面|ワークトップ',
      material(r.top),
      extended ? '下列台面差价已含灶侧加长调整。|コンロ側延長分を含みます。' : '',
      P,
    );
    tone('top', two ? '水槽侧花色|シンク側カラー' : '台面花色|天板カラー');
    if (two) {
      group(
        'hot',
        '灶侧台面|コンロ側天板',
        material(r.hot),
        '两侧台面可分别选材。|両側の天板を個別に選択。',
        P,
      );
      tone('hot', '灶侧花色|コンロ側カラー');
    }
    if (L === 'i' && 'fek'.includes(s.top))
      warn('此台面后挡水板另选，需现场安装。|バックガードは別途・現地取付です。');
    if (dual) {
      group(
        'counterHeight',
        '餐台形式|対面側の高さ',
        [option('low', '低台|ロー'), option('high', '高台|ハイ', '', null)],
        '高台柜体差价需确认。|ハイタイプへの変更額は要確認。',
        92,
        'chips',
      );
      if (r.depth === 98)
        group(
          'counter',
          '餐厅侧台面|対面側カウンター',
          [option('mel', '标准三聚氰胺板|メラミン', 'mel'), ...material(r.back, true)],
          '',
          P,
        );
      if (r.depth === 98) {
        tone('counter', '餐台花色|カウンターカラー');
        if (style && 'apgfek'.includes(s.counter))
          warn('开放式餐台需要同色背面饰板，需确认费用。|同色の裏面化粧パネルが必要です。');
      }
      if ('fek'.includes(s.top) && s.counterHeight === 'low')
        warn('低台所需后挡水板已包含，现场安装。|ロータイプのバックガードは価格に含み、現地取付です。');
    }
    if (r.screen) {
      const names = [
        '低挡板 · 银|ロー シルバー',
        '低挡板 · 黑|ロー ブラック',
        '高挡板 · 银|ハイ シルバー',
        '高挡板 · 黑|ハイ ブラック',
        '不装挡板|スクリーンなし',
      ];
      group(
        'screen',
        '灶前挡板|フロントスクリーン',
        r.screen.map((v, i) =>
          option(
            ['lowS', 'lowB', 'highS', 'highB', 'off'][i],
            names[i],
            ['lowS', 'lowB', 'highS', 'highB', 'off'][i],
            v,
          ),
        ),
        '',
        P,
      );
      if (s.screen === 'off')
        warn(
          '无挡板时油污更易飞溅，气流可能影响排烟。见 PDF 184。|油はね・気流の影響にご注意ください。PDF 184。',
        );
    }
    const width = r.width,
      std = width < 225 && !two ? 'SY' : 'SA',
      acry = 'apg'.includes(s.top);
    const sinks = [
      option(
        std,
        std === 'SA'
          ? '导流水槽 SA · 750 mm|流レール SA · 750 mm'
          : '导流水槽 SY · 600 mm|流レール SY · 600 mm',
        '#' + std,
      ),
    ];
    const mismatch = '与所选台面不兼容|天板との組合せ不可',
      tooSmall = '宽度不适用|間口対象外';
    if (shallow) {
      sinks.length = 0;
      if (width <= 255) sinks.push(option('SD', '浅型静音 SD · 650 mm|美・サイレント SD', 'SD', null));
      if (width >= 255) sinks.push(option('SB', '浅型静音 SB · 820 mm|美・サイレント SB', 'SB', null));
    } else if (!two) {
      const sink = (id, n, v, ok, fit) =>
        sinks.push(
          option(id, n, '#' + id, common ? v : null, '', !fit ? tooSmall : !ok ? mismatch : ''),
        );
      const flat = L === 'flat';
      sink(
        'SV',
        '静音水槽 SV|美・サイレント SV',
        -42000,
        acry || (!flat && s.top === 'c'),
        width >= 195 && width <= (flat ? 248 : 255),
      );
      if (!dual)
        sinks.push(
          option(
            'SK',
            '加宽静音 SK · 820 mm|美・サイレント SK',
            flat ? 'SKflat' : 'SK',
            null,
            '',
            width < (flat ? 263 : 255) ? tooSmall : acry || (!flat && s.top === 'c') ? '' : mismatch,
          ),
        );
      if (!flat && !dual && width === 225)
        sinks.push(option('SY', '导流水槽 SY · 600 mm|流レール SY', '#SY', null));
      sink('AE', '人造大理石 AE|アクリストン AE', 40000, acry, width >= 225);
      sink('AK', 'FORTEX 水槽 AK|フォルテックス AK', 66000, 'fekw'.includes(s.top), width >= 225);
      sink('RW', '加宽水槽 RW|流レール ワイド RW', 55000, true, width >= 225);
    }
    group(
      'sink',
      '水槽|シンク',
      sinks,
      '按宽度和台面筛选。水槽升级与台面升级分别计费。|間口と天板で絞り込み。天板変更分は別途。',
      115,
    );
    if (s.sink === 'RW' && width !== 255 && common)
      warn('加宽槽差价按 255 cm 示例，其他尺寸需复核。|ワイドの加算は255 cmの例です。');
    step = 5;
    group(
      'region',
      '龙头地区规格|水栓仕様',
      [option('normal', '一般地区|一般地'), option('cold', '寒冷地区|寒冷地')],
      '',
      130,
      'chips',
    );
    const cold = s.region === 'cold',
      tap = style ? 'plain' : clean ? 'efine' : 'purify';
    const taps = [
      ['purify', '一体净水龙头|浄水器一体型', 0, 'ZZJFAB466SYX' + (cold ? 'N' : '')],
      ['plain', '单柄龙头|シングルレバー', null, cold ? 'ZZKM5011ZTCL' : 'ZZKM5011TCL'],
      ['hose', '抽拉花洒|シャワーホース', cold ? 6000 : 4000, cold ? 'ZZKM5021ZTEC' : 'ZZKM5021TEC'],
      ['sensor', '感应龙头|タッチレス', cold ? 59000 : 56000, 'ZZSFNAA451SY' + (cold ? 'N' : '')],
      ['efine', 'Efine 净水型|Efine 浄水器兼用', 84000, 'ZZKM6381EC'],
      ['arc', '鹅颈龙头|グースネック', null, cold ? 'ZZKM6061ZEC' : 'ZZKM6061EC'],
      ['hands', '免触净水型|ハンズフリー', null, 'ZZJFNA411SY' + (cold ? 'N' : '')],
      ['gracia', 'GRACIA L', null, 'ZZGRACIAL'],
    ];
    const equipment = (rows, base, priced) =>
      rows.map(([id, n, v, model, reason]) =>
        option(id, n, id, id === base ? 0 : priced ? v : null, model, reason),
      );
    const faucets = equipment(taps, tap, common);
    if (!style && s.floor.some((id) => id.startsWith('sink~') && id.endsWith('~75 cm')))
      faucets.find((o) => o.id === 'hands').disabled =
        '自动清洁排水器与此龙头无法共用 75 cm 柜体|自動トラップ付75cmキャビネットは非対応';
    if (!style) faucets.at(-1).disabled = '与自动清洁排水器冲突|かってにクリントラップ併用不可';
    group(
      'tap',
      '龙头|水栓',
      faucets.concat(none('自备龙头|水栓別途', null)),
      noRate,
      common ? 81 : P,
      'cards',
      tap,
    );
    if (s.tap === 'hands' && !style)
      warn('自动清洁排水器与免触净水龙头不可同装于 75 cm 水槽柜。|間口75cmでは自動トラップと併用不可。');
    const dw = two ? 161000 : L === 'l' ? 110000 : style ? 152000 : 138000;
    const dish = [
      none('不装洗碗机|食洗機なし'),
      option('std', '除菌标准型|ストリーム除菌 標準', 'std', dw, 'ZWPP45M21' + (style ? 'GDK' : 'GDS')),
    ];
    for (const [id, n, v, m] of [
      ['eco', '节能除菌|ライトエコ', 211000, 'ZWPP45M21BDS'],
      ['plasma', '离子除菌＋小苏打|プラズマクラスター', 239000, 'ZWPM45R22DDU'],
      ['navi', '节能导航|省エネナビ', 246000, 'ZWPM45M21CDU'],
    ])
      dish.push(option(id, n, id, common ? v : null, m));
    if (L === 'l' && width < 240)
      dish.slice(1).forEach((o) => (o.disabled = 'L 型水槽侧须满 240 cm|L型は240 cm以上'));
    if (L === 'i' && width < 240) dish.slice(1).forEach((o) => (o.value = null));
    group(
      'dish',
      '洗碗机|食器洗い乾燥機',
      dish,
      '安装价以手册示例为准，非示例尺寸和等级需复核。|組込額は掲載例です。間口・グレードにより要確認。',
      common ? 81 : P,
    );
    if (
      s.dish !== 'none' &&
      (width !== 255 || g !== 4) &&
      dish.find((o) => o.id === s.dish).value !== null
    )
      warn('洗碗机采用套餐示例价，需复核实际安装差价。|食洗機は掲載例の金額、組込額は要確認。');
    step = 6;
    const heat = [
      ['XSS', '玻璃面燃气灶 XSS|ガラストップ XSS', 0, 'ZGFVK6R22XSS-K'],
      ['FSS', '玻璃面燃气灶 FSS|ガラストップ FSS', 48000, 'ZGGRK6R24FSS-K'],
      ['lisse', 'Lisse 燃气灶|リッセ', 164000, 'ZGGRK7R24QUS-K'],
      ['delicia', 'DELICIA 燃气灶|デリシア', 302000, 'ZGGCK7R24VUS-K'],
      ['ih2', '双口 IH ＋ 电陶炉|2口IH＋ラジエント', 160000, 'ZZCSG318MSR'],
      ['ih3', '三口 IH|3口IH', 176000, 'ZEHCZ6H22RSS'],
      ['metal', '三口 IH · 单口全金属|3口IH・1口オールメタル', 391000, 'ZEHRA6M24NSS'],
    ];
    const burner = clean ? 'FSS' : 'XSS';
    group(
      'heat',
      '灶具|加熱機器',
      equipment(heat, burner, common).concat(none('自备灶具|コンロ別途', null)),
      '',
      common ? 81 : P,
      'cards',
      burner,
    );
    if ((dual ? s.kdoor : s.door).startsWith('CG'))
      warn('Mies 门板与部分灶具不兼容，下单前需核对型号。|ミース扉は一部加熱機器と併用不可。');
    const hood = facing ? 'j' : clean ? 'wash' : 'slim';
    const hoods = facing
      ? [['j', '侧装 J 型 · 银色|J サイド シルバー', 0, 'ZRS90SCD21FS(R/L)']]
      : [
          [
            'slim',
            common ? '薄型 · 装饰前板|スリム 化粧前幕板' : '薄型 · 钢板|スリム 鋼板',
            0,
            'ZRS90ACK24FS(R/L)',
          ],
          ['deep', '深型|深型', [-94000, -71000, -37000, -30000, -27000][g], 'ZRS90NAY20FSZ'],
          ['clean', '易洁型|とってもクリン', 55000, 'ZRS90ACH22FSZ'],
          ['wash', '自动清洗型|洗エール', 123000, 'ZRS90ACF22MSZ'],
        ];
    const hoodOpts = equipment(hoods, hood, common);
    if (style && !dual)
      hoodOpts.push(
        option(
          'panel',
          '薄型＋同色饰板|扉面材幕板',
          'panel',
          [142000, 111000, 45000, 32000, 26000][g],
          'ZRS90ACK24FS(R/L)',
        ),
      );
    group(
      'hood',
      '油烟机|レンジフード',
      hoodOpts.concat(none('自备烟机|フード別途', null)),
      '自备设备的减额需询价，不能直接扣除单品零售价。|支給品の減額は要見積りです。',
      common ? 81 : P,
      'cards',
      hood,
    );

    step = 7;
    const middle = L === 'l' || (L === 'i' && s.plan === 'a');
    const slot = [240, 255, 270].indexOf(width);
    const wallPrice = (i) => (middle && slot >= 0 && L === 'i' ? D.wall[g][slot * 3 + i] : null);
    const walls = [
      option('auto', '电动升降|オートムーブ', 'auto', wallPrice(0)),
      option('hand', '手动升降|ハンドムーブ', 'hand', wallPrice(1)),
      none('不装吊柜|吊戸棚なし', middle ? wallPrice(2) : 0),
    ];
    if (!facing && !two)
      walls.unshift(option('mid', '中型吊柜|ミドル吊戸棚', 'wall', middle ? 0 : null));
    if (!facing && !two)
      group(
        'wall',
        '套餐吊柜|吊戸棚',
        walls,
        '套餐替换与下方单独增购分开计价。|セット変更と単品追加は別計算です。',
        81,
        'cards',
        middle ? 'mid' : 'none',
      );
    const gas = ['XSS', 'FSS', 'lisse', 'delicia'].includes(s.heat);
    if (!shallow) {
      group(
        'gasBox',
        '灶柜收纳|コンロ収納',
        [
          none('按套餐|標準'),
          option(
            'slideGas',
            '抽拉盒|スライドボックス',
            'slideGas',
            common && width === 255 && gas ? 33000 : null,
          ),
          option(
            'rack',
            '平底锅架|フライパンラック',
            'rack',
            10000,
            'ZKHGNN-K',
            s.floor.some((id) => id.startsWith('cooktop~') && id.includes('抽拉收纳盒'))
              ? '抽拉盒与锅架不可共用|スライドボックス併用不可'
              : '',
          ),
        ],
        '抽拉盒和锅架不能装在同一抽屉。|同じ引出しには併用できません。',
        81,
      );
      if (s.gasBox === 'slideGas' && !gas)
        warn('IH 抽拉盒需核实专用隔板。|IH専用仕切板をご確認ください。');
      group(
        'sinkBox',
        '水槽柜收纳|シンク収納',
        [
          none('按套餐|標準'),
          option('slideSink', '抽拉盒|スライドボックス', 'slideSink', null),
          option(
            'outlet',
            '带插座水槽柜|コンセント付',
            'outlet',
            common ? 34000 : null,
            'ZKIS(S/B)(R/L)-G',
          ),
        ],
        '',
        81,
      );
      group(
        'baseBox',
        '备餐柜收纳|ベース収納',
        [
          none('按套餐|標準'),
          option(
            'slideBase',
            '抽拉盒|スライドボックス',
            'slideBase',
            common && width === 255 ? 40000 : null,
          ),
        ],
        '',
        81,
      );
    }
    if (shallow) {
      for (const a of groups)
        if (['tap', 'dish', 'heat', 'hood', 'wall'].includes(a.id))
          for (const o of a.list) if (o.value !== 0) o.value = null;
    }
    const lines = [];
    function add(title, name, amount, source, step, detail = '') {
      lines.push({ title, name, amount, source, step, detail });
    }
    add('套餐基础价|基本価格', layouts[L][0], shallow ? null : r.prices[g], P, 0, 'Class ' + s.grade);
    if (extended) add('灶侧加长|コンロ側延長', '165 → 180 cm', D.extension[g], P, 1);
    for (const a of groups) {
      if (
        ['plan', 'grade', 'layout'].includes(a.id) ||
        (a.chosen.id === 'none' && a.chosen.value === 0 && a.id !== 'dish' && a.id !== 'wall')
      )
        continue;
      const choice = a.chosen;
      let page = a.source;
      if (a.id === 'door' || a.id === 'kdoor')
        page = ['CDK', 'CDH', 'CDS', 'CDB'].includes(choice.id)
          ? 105
          : [102, 102, 103, 104, 105][D.doors.find((o) => o.id === choice.id).grade - 1];
      if (a.id === 'sink')
        page = choice.value === null ? (L === 'flat' ? 115 : 114) : choice.value && common ? 81 : P;
      if (a.id === 'dish' && choice.id === 'std') page = P;
      if (a.id === 'wall' && choice.id === 'none' && choice.value === 0) page = P;
      if (a.id === 'gasBox' && choice.id === 'rack') page = 127;
      if (a.id === 'tap' && choice.value === null) page = 130;
      if (['width', 'depth'].includes(a.id)) page = shallow ? 74 : P;
      add(a.name, choice.name, choice.value, page, a.step, choice.detail);
    }
    const custom = modules(s);
    for (const [key, items] of Object.entries(custom)) {
      s[key] = s[key].filter((id) => items.some((o) => o.id === id));
      for (const id of s[key]) {
        const o = items.find((o) => o.id === id);
        add(o.title, o.name, o.value, o.page, key === 'extras' ? 8 : 7, o.detail);
      }
    }
    // Width checks are per run. A dishwasher occupies its own 45 cm module.
    if (s.floor.length) {
      const used = s.floor.map((id) => custom.floor.find((o) => o.id === id));
      const total = used.reduce((sum, o) => sum + o.width, 0) + (s.dish === 'none' ? 0 : 45);
      if (L === 'i' && total !== width)
        warn(
          `地柜及洗碗机合计 ${total} cm，目标 ${width} cm。|下台・食洗機合計 ${total} cm、目標 ${width} cm。`,
        );
      if (s.gasBox === 'rack' && used.some((o) => o.box))
        warn('锅架不可安装在带抽拉盒的灶柜中。|スライドボックスにラックは取付不可。');
      warn('自定义地柜仅记录拆分意向，需复核管线、宽度及替换差价。|下台の割付・配管・変更額は要確認。');
    }
    if (s.upper.length && L === 'i') {
      const total =
        s.upper.reduce((n, id) => n + custom.upper.find((o) => o.id === id).width, 0) +
        (s.hood === 'none' ? 0 : 90);
      if (total > width)
        warn(
          `增购吊柜与烟机已占 ${total} cm，超出厨房宽度。|追加吊戸棚とフード合計 ${total} cm、間口超過。`,
        );
      if (s.wall !== 'none')
        warn('已含套餐吊柜，另购吊柜按新增一组计费。|セットの吊戸棚とは別に追加計上。');
    }
    if (
      s.floor.some((id) => id.startsWith('sink~') && id.endsWith('~75 cm')) &&
      s.tap === 'hands' &&
      !style
    )
      warn('75 cm 柜体与当前龙头冲突，请更换柜体或龙头。|間口75 cmと現在の水栓は併用不可。');
    for (const key of Object.keys(s)) if (!active.has(key)) delete s[key];
    return { r: shallow ? { ...r, depth: 60 } : r, groups, lines, notes, custom };
  }
  function modules(s) {
    const floor = [],
      upper = [],
      extras = [];
    function push(target, title, img, name, value, page, detail = '', width = 0, box = false) {
      target.push({
        title,
        id: [img, name, detail.split(' · Class')[0]].join('~'),
        img,
        name,
        value,
        page,
        detail,
        width,
        box,
      });
    }
    const sizes = {
      sink: [
        [90, 105, 110],
        [75, 90, 105, 110],
        [75, 90, 105, 110],
        [90, 105, 110],
        [75, 90, 105, 110],
        [75, 90, 105, 110],
        [75, 90, 105, 110],
        [],
        [75, 90, 105],
        [90],
        [90, 105],
        [15],
      ],
      base: [
        [25, 30, 45, 60, 75, 90],
        [30, 45, 60, 75, 90],
        [30, 45],
        [30, 45, 60],
        [75, 90],
      ],
      cooktop: [
        [75, 90, 105],
        [75, 90, 105],
        [75, 90, 105],
        [75, 90, 105],
        [60, 75, 90, 105],
        [75, 90, 105],
        [15],
      ],
      corner: s.width <= 195 ? [[], ['90×75', '90×90']] : [['90×90'], ['90×75', '90×90']],
    };
    if (s.depth === '60') {
      sizes.sink = [[], [], [], [], [], [90, 105], [75, 90, 105], [75, 90, 105]];
      sizes.base = [[30, 45, 60, 75, 90], [], [30, 45]];
      sizes.cooktop = [[], [], [], [], [60, 75, 90, 105], [], [15]];
    }
    const names = {
      sink: '水槽柜|シンク',
      base: '备餐柜|ベース',
      cooktop: '灶柜|コンロ',
      corner: '转角柜|コーナー',
    };
    for (const [key, arr] of Object.entries(sizes)) {
      if (key === 'corner' && s.layout !== 'l') continue;
      arr.forEach((ws, i) =>
        ws.forEach((w) =>
          push(
            floor,
            names[key],
            key,
            D.floor[key].types[i],
            null,
            { sink: 124, base: 125, cooktop: 126, corner: 127 }[key],
            w + ' cm',
            parseFloat(w),
            key === 'cooktop' && [1, 2].includes(i),
          ),
        ),
      );
    }
    for (const [id, label, widths, heights, p] of [
      ['standard', '标准吊柜|吊戸棚', [15, 30, 45, 60, 75, 90], [50, 60, 70, 90], 160],
      ['glass', '半透明吊柜|シースルー', [60, 75, 90], [70, 90], 161],
      ['move', '下拉吊柜|ムーブダウン', [60, 75, 90], [70], 161],
      ['auto', '电动升降|オートムーブ', [75, 90, 120, 135, 150, 165, 180], [70], 157],
    ])
      for (const w of widths)
        for (const h of heights) push(upper, label, id, label, null, p, `W${w} × H${h} cm`, w);
    const grade = +(s.kg || s.grade) - 1;
    for (const [i, price] of D.manual[grade].entries())
      for (const type of ['收纳|収納', '沥水|水切り']) {
        const w = i < 2 ? 75 : 90;
        push(
          upper,
          '手动升降|ハンドムーブ',
          'hand',
          type,
          price,
          158,
          w + ' cm ' + (i % 2 ? '' : 'LED'),
          w,
        );
      }
    for (const [img, title, values] of [
      [
        'eye',
        '调料架|調味料棚',
        [
          [45, 44000],
          [75, 52000, 80000],
          [90, 55000, 83000],
        ],
      ],
      [
        'eyeD',
        '沥水架|水切りカウンター',
        [
          [75, 54000, 82000],
          [90, 56000, 84000],
        ],
      ],
      ['led', '感应灯|タッチレスLED', [[60, 40000]]],
      [
        'led2',
        '翘板灯|スイッチLED',
        [
          [60, 23000],
          [90, 29000],
        ],
      ],
      [
        'divider',
        '抽屉横隔|クロスギャラリー',
        [30, 45, 60, 75, 90, 105].map((w) => [w, w >= 90 ? 4000 : 3000]),
      ],
      [
        'bottle',
        '瓶架|ボトル立て',
        [
          [30, 4000],
          [45, 4000],
          [60, 4000],
          [75, 5000],
          [90, 6000],
        ],
      ],
      [
        'hook',
        '挂钩置物架|リンクシェルフ',
        [
          [30, 15000],
          [45, 19000],
        ],
      ],
      [
        'magnet',
        '磁吸置物架|マグネット',
        [
          [30, 20000],
          [45, 23000],
        ],
      ],
      [
        'bar',
        '置物杆|バー',
        [
          [30, 8000],
          [45, 10000],
        ],
      ],
    ]) {
      for (const [w, plain, lit] of values) {
        const page = img.startsWith('eye')
          ? 159
          : img.startsWith('led')
            ? 160
            : ['divider', 'bottle'].includes(img)
              ? 127
              : 107;
        push(extras, title, img, title, plain, page, w + ' cm');
        if (lit) push(extras, title, img, title, lit, page, w + ' cm LED');
      }
    }
    for (const [id, n, v, model] of [
      ['drawer', '灶边抽屉同色面板|コンロ横引出し面材', 15000, ''],
      ['ladle', '汤勺袋|レードルポケット', 3000, 'ZKHXWN-K'],
      ['towel', '毛巾架|タオル掛け', 5000, ''],
      ['bin', '米箱|ライザー', 6000, 'ZKCFNN-K'],
    ]) {
      if (id === 'bin' && (+s.height < 85 || s.depth === '60')) continue;
      push(extras, n, id, n, v, id === 'drawer' ? 126 : 127, model);
    }
    push(extras, '砧板架|まな板スタンド', 'stand', '砧板架|まな板スタンド', 3000, 115, 'ZKPBNN-K');
    push(
      extras,
      '水槽角篮|クリンコーナー',
      'strainer',
      '水槽角篮|クリンコーナー',
      11000,
      115,
      'ZKPKNN-K',
    );
    if (s.layout !== 'dual' && 'apgfe'.includes(s.hot || s.top))
      push(extras, '防热板|防熱板', 'shield', '防热板|防熱板', 8000, 115, 'ZKB075NA-K · 75 cm');
    D.storage.forEach((o) =>
      o.widths.forEach((w, j) =>
        push(
          extras,
          '周边收纳|周辺収納',
          o.img,
          o.name,
          o.prices[grade][j],
          o.page,
          `W${w} × D${o.depth} cm · Class ${grade + 1}`,
        ),
      ),
    );
    return { floor, upper, extras };
  }
  function select(s, key, value) {
    if (key === 'layout' && value !== s.layout) {
      const old = { ...s };
      Object.keys(s).forEach((k) => delete s[k]);
      Object.assign(s, reset(value), {
        height: old.height,
        direction: old.direction,
        grade: old.grade,
        door: old.door,
        handle: old.handle,
      });
    } else {
      if (key === 'plan' && s.plan !== value)
        for (const k of [
          'top',
          'tap',
          'heat',
          'dish',
          'hood',
          'wall',
          'gasBox',
          'sinkBox',
          'baseBox',
          'sink',
        ])
          delete s[k];
      s[key] = value;
    }
    return configure(s);
  }
  window.Kitchen = { configure, select, reset, layouts, plans, steps };
})();
