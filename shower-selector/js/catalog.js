// TOTO Shower Room 2026.12, P.9–20, 22–24, 31–37. All price differences in pre-tax JPY.
function showerCatalog() {
  const toCny = typeof module === 'undefined' ? selectorCny : require('../../js/selector-money.js')
  const prices = {
    '0816': { G: 1283000, X: 1027000 },
    '0812': { X: 924000, T: 701000, L: 528000 },
    '0808': { T: 597000, L: 424000 },
    '0815': { K: 808000 },
  }
  const base = (type, size) => prices[size]?.[type] ?? 0
  const dims = {
    '0816': [800, 1550, 2030],
    '0812': [800, 1200, 2030],
    '0808': [800, 800, 2030],
    '0815': [780, 1500, 2027],
  }
  const types = {
    G: '一体淋浴柱 · 弧形座椅|シャワーバー・アーチチェア',
    X: '独立顶喷 · 弧形座椅|オーバーヘッド・アーチチェア',
    T: '恒温龙头 · 转角座椅|サーモスタット・コーナーチェア',
    L: '恒温龙头 · 无座椅|サーモスタット・腰掛なし',
    K: '壁橱式 · 三联移门|押入れ・3枚引戸',
  }
  const plans = [
    [9, '0816', 'G', 1283000, {}],
    [10, '0816', 'X', 1062000, { wall: 'EVAH5', head: 'SRW1B', light: 'KSTM1' }],
    [11, '0812', 'X', 925400, { wall: 'EVAG1', head: 'SRW1C' }],
    [12, '0812', 'T', 733100, { wall: 'EVAQ5' }],
    [
      12,
      '0812',
      'T',
      781900,
      { wall: 'EVAQ7', head: 'SRW17', rail: 'SBE5R', towel: 'KTA00', horizontal: 'KWR5N' },
    ],
    [13, '0812', 'L', 528000, {}],
    [
      13,
      '0812',
      'L',
      689600,
      { wall: 'EVAP5', head: 'SRW01', storage: 'ESE71', light: 'KSDQ1', rail: 'SBA31', towel: 'KTA22' },
    ],
    [14, '0808', 'T', 532800, { wall: 'EVH85' }],
    [14, '0808', 'L', 424000, {}],
    [22, '0815', 'K', 808000, {}],
  ].map(([page, size, type, total, choices], i) => ({
    id: 'P' + String(i + 1).padStart(2, '0'),
    page,
    size,
    type,
    total,
    choices,
  }))
  const steps = [
    ['尺寸与型号|サイズ・タイプ', [15, 23, 31, 32, 33, 35]],
    ['门位与排水|ドア位置・排水', [15, 32, 33, 34], [23, 35, 36]],
    ['墙板|壁柄', [15], [23]],
    ['地板与支撑|床・据付', [16, 32, 33], [23, 24, 35, 36, 37]],
    ['收纳与镜子|収納・鏡', [16], [24]],
    ['龙头与花洒|水栓・シャワー', [17], [23]],
    ['门与照明|ドア・照明', [18, 32, 33], [24, 35]],
    ['换气|換気', [18, 40, 43], [23, 40, 41, 43]],
    ['滑杆与毛巾杆|スライドバー・タオル掛け', [19], [23]],
    ['扶手|手すり', [20], [23, 24]],
    ['配管|配管', [19, 20, 34], [24, 35, 36]],
    ['附加项目|追加オプション', [20, 44, 45, 46], [24, 44, 45, 46]],
  ].map(([name, pages, closet]) => ({ name, pages, closet }))
  const walls = [
    ['EVAQ7', '阿贾克斯白 · 亮光|アジャックスホワイト', 32100],
    ['EVAP5', '法尔达黑 · 哑光|ファルダブラック', 32100],
    ['EVAQ5', '暖灰米色 · 哑光|オーレグレージュ', 32100],
    ['EVAJ7', '帝王黑 · 亮光|エンペラブラック', 0],
    ['EVAH5', '胡桃木 · 亮光|ノワウッド', 0],
    ['EVAE2', '青蓝 · 亮光|セイラン', 0],
    ['EVAA3', '矿物白 · 亮光|ミネラホワイト', 0],
    ['EVAS2', '浅米洞石 · 亮光|ビスクトラバーチン', -32100],
    ['EVAA2', '阿拉贡白 · 亮光|アラゴナホワイト', -32100],
    ['EVAG1', '棕木纹 · 哑光|プラナスブラウンウッド', -32100],
    ['EVAC2', '浅木纹 N · 哑光|ライトウッドN', -32100],
    ['EVAG4', '白木纹 · 哑光|プラナスホワイトウッド', -32100],
    ['EVH85', '基础白 · 哑光|ベーシスホワイト', -64200],
  ]
  function build(input = {}, extras = [], rate = 0) {
    const plan = plans.find((p) => p.id === input.plan)
    if (plan)
      input = { ...plan.choices, type: plan.type, size: plan.size, pos: input.pos, stand: input.stand }
    const groups = [],
      lines = [],
      issues = [],
      sel = {}
    const size = Object.hasOwn(prices, input.size) ? input.size : '0816'
    const type = base(input.type, size) ? input.type : Object.keys(prices[size])[0]
    const G = type === 'G',
      X = type === 'X',
      T = type === 'T',
      L = type === 'L',
      K = type === 'K',
      gx = G || X
    const compact = size === '0808',
      long = size === '0816',
      shortX = X && !long
    const dimensions = shortX ? [800, 1150, 2030] : dims[size]
    // Resolve groups in dependency order. A disabled value is never priced.
    const opt = (
      id,
      label,
      price = 0,
      img = id,
      reason = '',
      code = /^[A-Z][A-Z0-9]+/.test(id) ? id : '',
    ) => ({ id, label, price, img, reason, code })
    const off = (label = '不加装|なし') => opt('off', label, 0, null)
    function group(step, key, title, options, standard, note = '') {
      const valid = (id) => options.find((o) => o.id === id && !o.reason)
      const fallback = valid(standard) || options.find((o) => !o.reason)
      const pick = valid(input[key]) || fallback
      const g = { step, key, title, options, pick, note, standard: fallback.id }
      groups.push(g)
      sel[key] = pick.id
      if (step > 0 && pick.id !== 'off')
        lines.push({ step, title, label: pick.label, price: pick.price, code: pick.code })
      return pick.id
    }
    function add(step, key, title, option, note = '') {
      return group(step, key, title, [off(), option], 'off', note)
    }
    group(
      0,
      'size',
      '尺寸 · 净深 × 净宽（mm）|サイズ・内法 D × W（mm）',
      ['0816', '0812', '0808', '0815'].map((id) =>
        opt(
          id,
          id === '0812' ? '800 × 1150 / 1200' : dims[id].slice(0, 2).join(' × '),
          0,
          'size' + id + (id === size && (X || L) ? type : ''),
        ),
      ),
      size,
    )
    group(
      0,
      'type',
      '型号|タイプ',
      Object.entries(types).map(([id, label]) => {
        const available = Object.keys(prices).filter((s) => base(id, s))
        const photo = plans.find((p) => p.type === id && p.size === size) || plans.find((p) => p.type === id)
        return opt(
          id,
          label,
          0,
          photo.id,
          base(id, size) ? '' : '适用尺寸 ' + available.join(' / ') + '|対応サイズ ' + available.join(' / '),
        )
      }),
      type,
      type + '　D × W × H　' + dimensions.join(' × ') + ' mm',
    )
    const positions = K ? 'AC' : compact && T ? 'BD' : 'ABCD'
    const pos = group(
      1,
      'pos',
      '门位|ドア位置',
      [...positions].map((id) =>
        opt(
          id,
          K ? '三联移门|3枚引戸' : 'AC'.includes(id) ? '正面入口|正面入口' : '侧面入口|側面入口',
          0,
          type + (compact ? 's' : '') + id,
          '',
          id,
        ),
      ),
      positions[0],
    )
    const ac = 'AC'.includes(pos)
    const stand = group(
      1,
      'stand',
      '排水方式|雑排水管の方向',
      [
        opt('K', 'K · 楼板上横排|K · スラブ上ころがし', 0, null, '', 'K'),
        ...(K ? [] : [opt('S', 'S · 穿楼板排水|S · スラブ貫通', 0, null, '', 'S')]),
      ],
      'K',
    )
    const basic = base(type, size)
    const model = 'JSV' + size + 'U' + type + (K ? 'B7' : 'W7') + pos + stand
    const wall = group(
      2,
      'wall',
      'HQ 墙板|HQパネル',
      walls
        .filter(([id]) => !K || ['EVH85', 'EVAG4'].includes(id))
        .map(([id, label, delta]) =>
          opt(id, label, delta + (L || K ? 64200 : 0), id, '', K && id === 'EVH85' ? '' : id),
        ),
      L || K ? 'EVH85' : 'EVAA3',
      gx ? '弧形座椅面板固定为白色。|アーチチェアパネルはホワイトのみです。' : '',
    )
    if (['EVAP5', 'EVAJ7', 'EVAE2', 'EVAG1'].includes(wall))
      issues.push('深色墙板会使室内显暗。|濃色の壁柄は室内が暗く感じられます。')
    if ((long && !ac) || (!gx && !K && !compact))
      add(
        2,
        'split',
        '长边墙板|パネル割り',
        opt(
          'EBB01',
          '长边改为两块板|長辺壁2枚パネル',
          0,
          null,
          wall !== 'EVH85' ? '仅基础白可改|ベーシスホワイト専用' : '',
        ),
      )
    group(3, 'floor', '地面|床', [
      K
        ? opt('stone', '柔棕石纹 FRP|岩肌石目調 グラニットソフトブラウン', 0, 'Kfloor')
        : opt('karari', '白色快干地板|カラリ床 ホワイト', 0, 'floor'),
    ])
    if (K)
      group(3, 'frame', '安装方式|床据え付け方法', [
        opt('joist', '搁栅直置 · 附垫片|根太直置スペーサー付', 0, 'frame'),
        opt('CGA01', '基础悬架|土台懸架用架台'),
        opt('CGB01', '平地支脚 200–230 mm|フラット床用支持脚ボルト'),
      ])
    else
      group(
        3,
        'frame',
        '安装面至地板高度|据え付け面～UBFL',
        [
          opt('low', '187–192 mm', 0, null),
          opt('normal', '193–227 mm', 0, null),
          opt('CTA02', '227–267 mm', 3150),
        ],
        'low',
        '标准支脚可调 187–227 mm。193 mm 起可选存水弯保温罩。|標準は187～227 mm。193 mm以上で保温カバー対応。',
      )
    if (K) {
      add(4, 'shelf', '面盆搁板|洗面器置台', opt('TSA11', '置物台|洗面器置台', 33700))
      add(4, 'storage', '收纳|収納', opt('ESE3L', '白色三层置物架|収納棚3段', 9450))
    } else {
      const ix = 'GXTL'.indexOf(type)
      group(
        4,
        'storage',
        '双层收纳|収納棚 2段',
        [
          ['ESH4H', '浅银 W270|ライトシルバー W270', [0, 2600, 6900, null]],
          ['ESE4H', '浅银 W185|ライトシルバー W185', [-2600, 0, 4300, 8500]],
          ['ESE4L', '白色 W185|ホワイト W185', [-3700, -1100, 3200, 7400]],
          ['ESE4M', '黑色 W185|ブラック W185', [-3700, -1100, 3200, 7400]],
          ['ESE71', '不锈钢网架|ワイヤーシェルフ', [13900, 16500, 20800, 25000]],
          ['ESA51', '转角架|コーナー収納棚', [null, null, 0, 4200]],
          ['ESA00', '无置物架|収納棚なし', [-11100, -8500, -4200, 0]],
        ]
          .filter(([, , p]) => p[ix] != null)
          .map(([id, name, p]) => opt(id, name, p[ix], id === 'ESA00' ? null : id)),
        ['ESH4H', 'ESE4H', 'ESA51', 'ESA00'][ix],
      )
    }
    const wide = sel.storage === 'ESH4H'
    const square =
      shortX && !ac
        ? 'X 0812 需 A/C 门位|X 0812 は A/C のみ'
        : long && wide
          ? '与 W270 置物架冲突|W270収納棚と併用不可'
          : ''
    const tall = K || long ? '' : '仅 0816 或 K 型|0816 または K のみ'
    const mirror = group(4, 'mirror', '镜子|鏡', [
      off('无镜|鏡なし'),
      opt('KURF3', '易洁长镜 298×950|お掃除ラクラク縦長', 17600, 'tall', tall),
      opt('KUMF3', '防水长镜 298×950|耐水縦長', 7100, 'tall', tall),
      ...(K
        ? []
        : [
            opt('KURS1', '易洁方镜 340×455|お掃除ラクラク四角', 14900, 'small', square),
            opt('KUMS1', '防水方镜 340×455|耐水四角', 4500, 'small', square),
          ]),
    ])
    const climate = group(5, 'climate', '安装环境|設置環境', [
      opt('normal', '一般地区|一般地', 0, null),
      opt(
        'cold',
        '可能结冰|凍結のおそれあり',
        0,
        null,
        G ? 'G 型不可装在可能结冰处|G は凍結のおそれのある場所に設置不可' : '',
      ),
    ])
    const cold = climate === 'cold'
    const freeze = cold ? '请选择寒冷地龙头或无龙头|寒冷地用か水栓なしを選択' : ''
    const faucet = group(
      5,
      'faucet',
      '龙头|水栓金具',
      G
        ? [opt('column', '一体淋浴柱|シャワーバー', 0, 'tower')]
        : [
            ...(X ? [opt('over', '独立固定顶喷|セパレート・オーバーヘッド', 0, 'over', freeze)] : []),
            opt(
              'SSGFS',
              '恒温龙头 · 一般地区|サーモスタット 一般地',
              X ? -68000 : 0,
              'mixer',
              freeze,
              K ? '' : 'SSGFS',
            ),
            opt('SSGFK', '恒温龙头 · 寒冷地区|サーモスタット 寒冷地', X ? -64800 : 3200, 'mixer'),
            opt('SSA00', '无龙头、花洒及软管|水栓・シャワー・ホースなし', X ? -107500 : -39500, null),
          ],
      cold ? 'SSGFK' : X ? 'over' : 'SSGFS',
      X ? '改用恒温或无龙头时取消固定顶喷。|サーモスタット・水栓なしでは固定シャワーもなくなります。' : '',
    )
    if (G) issues.push('G 型不可用于可能结冰的场所。|Gは凍結のおそれのある場所に設置不可。')
    if (faucet !== 'SSA00') {
      group(
        5,
        'head',
        '手持花洒|シャワーヘッド',
        [
          ['SRW1C', '金属色 · 四模式按键|4モード・クリック メタル調', 33500],
          ['SRW01', '金属色 · 三模式活力|3モード・アクティブ メタル調', 0],
          ['SRW1B', '金属色 · 三模式雾化|3モード・ミスト メタル調', 8000],
          ['SRW11', '金属色 · 舒适波浪|コンフォートウエーブ メタル調', -10500],
          ['SRW15', '金属色 · 按键|クリック メタル調', -2100],
          ['SRW16', '白色 · 舒适波浪|コンフォートウエーブ ホワイト', -17800],
          ['SRW17', '白色 · 按键|クリック ホワイト', -9400],
          ['SRG01', '白色 · 喷淋 S|スプレーシャワーS', -19900],
        ]
          .filter(([id]) => !K || ['SRW11', 'SRW17', 'SRG01'].includes(id))
          .map(([id, name, p]) => opt(id, name, p + (gx ? 0 : 19900), id, '', K && id === 'SRG01' ? '' : id)),
        gx ? 'SRW01' : 'SRG01',
      )
    }
    const longMirror = ['KURF3', 'KUMF3'].includes(mirror)
    const door = group(
      6,
      'door',
      '门型 · 门槛高度|ドア・段差',
      K
        ? [opt('triple', '三联移门 W1400 · 3 mm|3枚引戸 W1400', 0, 'Kdoor')]
        : [
            opt('fold', '折门 W800 · 64 mm|折戸 開放固定式', 0, 'fold'),
            opt('HDR21', '可闭风口折门 W800 · 64 mm|折戸 換気口開閉式', 2150),
            opt('HDR36', '无障碍折门 W800 · 5 mm|折戸 バリアフリー', 42800),
            opt(
              'HDR3F',
              '无障碍折门 W900 · 5 mm|折戸 バリアフリー',
              53500,
              'HDR36',
              !((long || (L && !compact)) && ac)
                ? '限 0816 或 0812 L 的 A/C 门位|0816・0812 L の A/C のみ'
                : longMirror
                  ? '与长镜冲突|縦長ミラーと併用不可'
                  : '',
            ),
            opt('HDR37', '可闭风口折门 W800 · 5 mm|折戸 バリアフリー 開閉式', 44900),
            opt(
              'HDP3F',
              '无障碍平开门 W800 · 5 mm|開き戸 バリアフリー',
              58900,
              'HDP3F',
              X && long ? '' : '仅 0816 X|0816 X のみ',
            ),
          ],
    )
    const light = group(
      6,
      'light',
      'LED 照明|照明',
      K
        ? [opt('hemi', '半球灯 · 暖光|半球形照明 電球色', 0, 'Klight')]
        : [
            opt('KSDQ1', '筒灯 · 暖光|ダウンライト 電球色', L ? 8000 : 0),
            opt(
              'KSTM1',
              '平板灯 · 暖白|フラット形 温白色',
              L ? 35000 : 27000,
              'KSTM1',
              shortX ? '不适用 0812 X|0812 X は選択不可' : '',
            ),
            opt('KSWE1', '半球灯 · 暖光|半球形 電球色', L ? 0 : -8000),
            opt('KSQE1', '圆灯 · 暖光|丸形 電球色', L ? 0 : -8000),
          ],
      L ? 'KSWE1' : 'KSDQ1',
    )
    const big = compact ? '不适用 0808|0808 は選択不可' : ''
    group(
      7,
      'fan',
      '换气设备与开孔|換気器具・穴加工',
      K
        ? [
            opt('fan', '防霉换气扇|換気扇 防カビ仕様', 0, 'IKJC5'),
            opt('IKJN8', '暖风换气扇 AC100V|暖房換気扇 防カビ仕様', 67900),
            opt('IKK01', '通风格栅|換気グリル', -17700),
            opt('IKA00', '不开孔 · 含加固木|開口なし 補強木セット', -18600, null),
            opt('IKA01', '仅开孔 □177|開口のみ', -17300, 'hole'),
          ]
        : [
            opt('grille', '通风格栅|換気グリル', 0, 'grille'),
            opt('IKJC5', '防霉换气扇|換気扇 防カビ仕様', 19600, 'IKJC5', big),
            opt('IKK85', '管道换气扇|パイプファン', 15800),
            opt('IKA00', '不开孔 · 含加固木|開口なし 補強木あり', 1050, null, big),
            opt('IKB00', '不开孔 · 无加固木|開口なし 補強木なし', -1050, null),
            opt('IKA01', '仅开孔 □177|開口のみ', 2300, 'hole', big),
            opt(
              'IKA05',
              '仅开孔 □225|開口のみ',
              2300,
              'hole',
              big || (shortX && light === 'KSDQ1' ? '与 0812 X 筒灯冲突|0812 X ダウンライト不可' : ''),
            ),
          ],
    )
    if (!G && !K) {
      const needsMixer =
        X && !['SSGFS', 'SSGFK'].includes(faucet) ? 'X 型须先选恒温龙头|X はサーモスタット必須' : ''
      group(
        8,
        'rail',
        '花洒滑杆|スライドバー',
        [
          opt('SBA31', '滑杆 635 mm|スライドバー', L ? 10200 : 0),
          opt('SBE5R', '金属色扶手带滑座 800 mm|スライドハンガー付', L ? 33200 : 23000, 'SBE5R', needsMixer),
          opt('SBA00', '无滑杆 · 两个挂座|ハンガー2個', L ? 0 : -10200, 'SBA00', needsMixer),
        ],
        L ? 'SBA00' : 'SBA31',
        '普通滑杆不可当扶手使用。|スライドバーは手すりとして使用不可。',
      )
    }
    const noTowel =
      long && (longMirror || door === 'HDR3F')
        ? '长镜或 W900 折门需取消毛巾杆|縦長・折戸900はタオル掛けなし'
        : ''
    group(
      8,
      'towel',
      '毛巾杆|タオル掛け',
      [
        gx
          ? opt('silver', '银色 350 mm|シルバー', 0, 'silver', noTowel)
          : K
            ? opt('standard', '白色 400 mm|ホワイト', 0, 'towel')
            : opt('white', '白色 300 mm|ホワイト', 0, 'white'),
        ...(K
          ? []
          : [
              gx
                ? opt('KTA21', '金属色 350 mm|メタル調', 3150, 'KTA21', noTowel)
                : opt('KTA22', '银色 300 mm|シルバー', 2200),
            ]),
        opt('KTA00', '无毛巾杆|タオル掛けなし', gx ? -2600 : -400, null),
      ],
      undefined,
      noTowel,
    )
    const colors = [
      ['N', '白色|ホワイト'],
      ['T', '米色|スマイルベージュ'],
      ['G', '灰色|ハーベストグレー'],
    ]
    function bar(key, title, prefix, cost, reason = '') {
      group(9, key, title, [
        off(),
        ...colors.map(([suffix, label]) => opt(prefix + suffix, label, cost, prefix, reason)),
      ])
    }
    if (!K && !L)
      bar(
        'lift',
        '起身竖扶手 600|立ち座り用 縦600',
        'KNR7',
        16300,
        shortX ? '不适用 0812 X|0812 X 不可' : T && wide ? '与 W270 置物架冲突|W270収納棚と併用不可' : '',
      )
    if (T) {
      bar('horizontal', '横扶手 500|横付け 500', 'KWR5', 15700, big)
      bar(
        'vertical',
        '竖扶手 800|縦付け 800',
        'KER8',
        21800,
        big || (sel.towel !== 'KTA00' ? '须先取消毛巾杆|タオル掛けなし必須' : ''),
      )
    }
    if (L) {
      bar(
        'entry',
        '门边扶手 600|出入り用 600',
        'KAR1',
        16300,
        !compact && ac ? '' : '仅 0812 A/C|0812 A/C のみ',
      )
      bar('side', '长墙 L 形扶手 600×400|長辺壁 L型', 'KJR1', 26500, big)
    }
    if (K) {
      group(9, 'grab', 'L 形扶手 800×600|インテリア・バー J', [
        opt('beige', '米色|スマイルベージュ', 0, 'Kbar'),
        opt('KNR53', '白色|ホワイト', 0, 'KNR53'),
        opt('KNA00', '取消扶手|なし', -29100, null),
      ])
      group(
        9,
        'spare',
        '另购 J 系列扶手|別売 Jシリーズ',
        [
          off(),
          ...[
            ['514', '滑杆一体 800|スライドバー一体式 800', 27900],
            ['513', '滑杆一体 1000|スライドバー一体式 1000', 29800],
            ...[300, 400, 500, 600, 800].map((n, i) => [
              212 + i,
              'I · ' + n,
              [14500, 15200, 15700, 16300, 21800][i],
            ]),
            ...['L', 'R'].flatMap((side) => [
              ['217' + side, 'L · 600×400 ' + side, 26500],
              ['218' + side, 'L · 800×600 ' + side, 29100],
            ]),
          ].map(([code, label, p]) =>
            opt(
              'ZPUBK' + code,
              label,
              p,
              typeof code === 'number' ? 'jbar' : code.startsWith('5') ? 'SBE5R' : 'lbar',
            ),
          ),
        ],
        'off',
        '另购件须现场核对安装位置。|取付位置は現場でご確認ください。',
      )
      if (sel.spare !== 'off')
        group(
          9,
          'spareColor',
          '另购扶手颜色|別売品 色番',
          colors.map(([, label], i) =>
            opt(['#NW1', '#SY', '#SG6'][i], label, 0, ['spare-white', 'spare-beige', 'spare-gray'][i], '', ['#NW1', '#SY', '#SG6'][i]),
          ),
        )
    }
    if (!gx) {
      group(10, 'elbow', '冷热水弯头|給水給湯エルボ', [
        opt('default', '标准弯头|基本仕様', 0, 'elbow'),
        ...(K ? [] : [opt('DHE00', '取消弯头 · 保留防转件|エルボなし・回転防止材あり', -3200, null)]),
        opt(
          'DHS11',
          '取消弯头 · 仅预留阀盒孔|水栓BOX用加工のみ',
          -3200,
          null,
          faucet === 'SSGFK' ? '不可搭配寒冷地龙头|寒冷地水栓不可' : '',
        ),
      ])
      if (!K)
        add(
          10,
          'joint',
          '另购弯头|日水協品エルボ',
          opt('EK7502CX2', 'Rc 1/2 · 1 件|Rc 1/2 · 1個', 1200),
          '管侧需留 90 mm。|配管側クリアランス 90 mm以上。',
        )
    }
    if (!K) {
      if (stand === 'K') {
        group(
          10,
          'pipe',
          '横排管材质与方向|雑排水管',
          [
            off(),
            ...[1, 2, 3].flatMap((n) => {
              const adj = compact && n !== 2 ? 100 : 0
              return [
                opt('AHV0' + n, 'PVC · D' + n + '|塩ビ管 D' + n, 1500 - adj, 'pipe'),
                opt('AHT1' + n, '防火包覆 PVC · D' + n + '|耐火被覆塩ビ管 D' + n, 4500 - adj, 'pipe'),
              ]
            }),
          ],
          'off',
          'D2 随门位镜像，方向参照 P.20、34。|D2 はドア位置により左右反転。P.20・34 参照。',
        )
      } else {
        group(10, 'trap', '穿楼板存水弯|スラブ貫通トラップ', [
          opt('default', '随本体供货|基本仕様', 0, null),
          opt('ATA00', '本体不带存水弯 · 提前供货用|先出し用・トラップなし', -14100, null),
        ])
        if (sel.trap === 'ATA00')
          add(
            10,
            'advance',
            '提前供货件|先出用部材',
            opt('ZPUBA021', '另购穿楼板存水弯部件|スラブ貫通トラップ先出用部材', 14100, null),
          )
      }
    }
    add(
      10,
      'cover',
      '存水弯保温|トラップ保温',
      opt(
        'ACA01',
        '保温罩|保温カバー',
        K ? 1450 : 1650,
        'ACA01',
        sel.frame === 'low' ? '地板高度须 ≥193 mm|UBFL 193 mm以上' : '',
      ),
    )
    if (K) add(11, 'seat', '淋浴凳|ふろいす', opt('EKK01063', '白色 H300|ホワイト H300', 2700))
    add(
      11,
      'call',
      '紧急呼叫|非常コール',
      opt(K ? 'KCA14' : 'KCA11', '呼叫按钮|非常コール', 10500),
      '需另配蜂鸣器等设备及接线施工。|ブザー等の機器・接続工事別途。',
    )
    if (sel.call !== 'off') issues.push('紧急呼叫需另配外接设备及施工。|非常コールは外部機器・接続工事別途。')
    if (T) issues.push('转角座椅限重 100 kg。|コーナーチェアは100 kgまで。')
    if (!K && (longMirror || (door === 'HDR3F' && long)))
      issues.push('0816 长镜或 900 折门已联动取消毛巾杆。|タオル掛けなしに変更。')
    if (plan)
      lines.unshift({
        step: 0,
        title: '实景方案|セットプラン',
        label: plan.id + ' · P.' + plan.page,
        code: '',
        price: 0,
      })
    else lines.push(...extras)
    const optPrice = lines.reduce((v, o) => v + o.price, 0)
    const total = basic + optPrice,
      inc = total + Math.round(total * 0.1)
    return {
      sel,
      groups,
      lines,
      issues,
      model,
      basic,
      opt: optPrice,
      total,
      inc,
      dimensions,
      plan,
      rmb: toCny(inc, rate, 80),
    }
  }
  return {
    series: 'Shower Room',
    steps,
    plans,
    dims,
    build,
    base,
    prices,
    quoteTitle: '整体淋浴房报价单|シャワールーム見積書',
  }
}
if (typeof module !== 'undefined') module.exports = showerCatalog
