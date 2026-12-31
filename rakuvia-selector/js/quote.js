// Cleanup RAKUVIA, October 2026. Tables use thousands of pre-tax yen.
function rakuviaCatalog() {
  const toCny = typeof module === 'undefined' ? selectorCny : require('../../js/selector-money.js')
  const browser = typeof module === 'undefined'
  const { sizes, walls, wallPrice, finish, ventilation } = browser
    ? rakuviaProducts
    : require('../data/products')
  const plans = browser ? rakuviaPlans : require('../data/plans')
  const steps = [
    ['尺寸与安装|サイズ・設置', [55, 56, 89, 90, 130]],
    ['门位与门型|ドア', [91, 92, 93, 94]],
    ['墙板与吊顶|壁・天井', [95, 96, 97, 98]],
    ['地面与浴缸|フロア・浴槽', [99, 100, 101, 102]],
    ['浴盖与挂钩|フタ・フック', [103]],
    ['台面与浴椅|カウンター・チェア', [104]],
    ['龙头与花洒|水栓・シャワー', [107, 108, 109]],
    ['收纳与挂杆|収納・タオル掛け', [105, 106]],
    ['浴镜与滑杆|ミラー・スライドバー', [109, 110]],
    ['灯光|照明', [111]],
    ['换气与晾衣|換気・機器', [112, 113, 114, 115]],
    ['扶手|握りバー', [116, 117, 118, 119]],
    ['窗与连接框|窓・接続枠', [120, 121]],
    ['追焚与配管|追い焚き・配管', [122, 123, 124, 125, 126]],
  ].map(([name, pages]) => ({ name, pages }))
  const prices = Object.fromEntries(sizes.map(([id, price]) => [id, price * 1000]))
  const base = (_, size) => prices[size]
  const zero = ['Z', '不选|なし']
  function opt([id, label, k = 0, img, reason = '', code = id]) {
    return {
      id,
      label,
      price: (k ?? 0) * 1000,
      img,
      reason: reason || (k == null ? '不适用此规格|対応不可' : ''),
      code,
    }
  }
  function build(input = {}, extras = [], rate = 0) {
    const plan = plans.find((p) => p.id === input.plan)
    if (plan) {
      const selected = plan.amounts.some((_, i) => sizes[i][0] === input.planSize)
        ? input.planSize
        : plan.size
      input = { ...plan.choices, size: selected }
    }
    const groups = [],
      lines = [],
      issues = [],
      sel = {}
    function record(step, title, pick) {
      if (pick.id !== 'off')
        lines.push({ step, title, label: pick.label, code: pick.code, price: pick.price })
    }
    function group(step, key, title, opts, standard = opts[0].id, note = '') {
      const enabled = (id) => opts.find((o) => o.id === id && !o.reason)
      const pick = enabled(input[key]) || enabled(standard) || opts.find((o) => !o.reason)
      if (!pick) throw Error('No enabled option in ' + key)
      groups.push({ step, key, title, options: opts, standard, pick, note })
      sel[key] = pick.id
      if (!['type', 'size'].includes(key)) record(step, title, pick)
      return pick.id
    }
    function multi(step, key, title, opts, note = '') {
      if (!opts.some((o) => !o.reason)) return
      const picked = opts.filter((o) => !o.reason && input[key]?.includes(o.id))
      sel[key] = picked.map((o) => o.id)
      picked.forEach((o) => record(step, title, o))
      groups.push({
        step,
        key,
        title,
        options: opts,
        multi: true,
        pick: { id: sel[key].join(',') },
        standard: '',
        note,
      })
    }
    const pick = (step, key, title, data, standard, note) =>
      group(step, key, title, data.map(opt), standard, note)
    const size = pick(
      0,
      'size',
      '内尺寸与未税起价|内法寸法・税抜価格',
      sizes.map(([id, k, d]) => [
        id,
        d.join(' × ') + ' mm · ¥' + (k * 1000).toLocaleString('en-US'),
        0,
        'size' + id,
      ]),
      '1616',
    )
    const idx = sizes.findIndex((s) => s[0] === size)
    const [, , dimensions, clearance, sizeCode, col] = sizes[idx]
    if (plan)
      groups.push({
        key: 'planSize',
        step: 0,
        title: '方案尺寸与未税总价|プランサイズ・税抜価格',
        note: '图片为手册示例尺寸。变更尺寸后，以该尺寸的套价为准。|写真は掲載サイズです。選択サイズのセット価格を適用します。',
        options: plan.amounts.map((k, i) =>
          opt([
            sizes[i][0],
            sizes[i][0] + ' · ¥' + (k * 1000).toLocaleString('en-US'),
            0,
            'size' + sizes[i][0],
            '',
            '',
          ]),
        ),
        pick: { id: size },
        standard: plan.size,
      })
    const large = col < 2,
      lagoon = idx < 3,
      lowSize = idx > 3
    const region = pick(
      0,
      'region',
      '地区|地域',
      [
        ['I', '一般地区|一般地'],
        ['K', '寒冷地区|寒冷地'],
        ['G', '极寒地区|極寒冷地'],
      ],
      'I',
      '安装净尺寸 ≥ ' + clearance.join(' × ') + ' mm。|設置必要寸法 ' + clearance.join(' × ') + ' mm。',
    )
    const pan = pick(
      0,
      'pan',
      '底盘结构|フロア構造',
      [
        ['F', '框架|フレーム構造'],
        ['D', '双层底盘|二重パン', 115],
      ],
      'F',
      '按摩浴缸须选择双层底盘。|ジェットは二重パンが必要です。',
    )
    const double = pan === 'D'
    pick(
      0,
      'legs',
      '支脚与门槛高度|設置脚・沓ずり',
      [
        ['4', '300–400 mm · VU'],
        ['1', '197–220 mm · VU'],
        ['2', '227–250 mm · VU', 4],
        ['3', '250–300 mm · VU', 4],
        ['5', '400–500 mm · VU'],
        ['6', '500–600 mm · VU', 5],
        ['7', '197–220 mm · VP'],
        ['T', '通用吊架|汎用吊架台', lagoon ? 103 : idx === 3 ? 130 : idx === 6 ? 76 : null],
        ['P', '板式工法吊架|パネル工法用吊架台', lagoon ? 127 : null],
        ['C', '木结构吊架|木造用吊架台', 48],
      ],
      '4',
      '推拉门的门槛高度增加 8 mm。|引戸の沓ずりは +8 mm。',
    )
    const height = pick(0, 'height', '墙体与门高|壁構造', [
      ['N', '标准 H2150|標準 H2150'],
      ['L', 'H2150 · 门高 2000|H2150 · ドア 2000', 33],
      ['R', 'H2150 · 门高 1900|H2150 · ドア 1900', 28],
      ['2', 'H2150 · 正面避梁|H2150 正面梁欠き', 31, 'i123-1'],
      ['1', 'H2150 · 侧面避梁|H2150 側面梁欠き', 28, 'i123-29'],
      ['H', '低墙 H2000|低壁 H2000'],
      ['S', '低墙 H1900|低壁 H1900', 4],
      ['7', 'H2000 · 正面避梁|H2000 正面梁欠き', 31, 'i123-1'],
      ['6', 'H2000 · 侧面避梁|H2000 側面梁欠き', 28, 'i123-29'],
      ['T', '现场 H1950–2100|現地対応 H1950–2100', 32],
    ])
    const low = 'HS76T'.includes(height)
    const frontBeam = '27'.includes(height),
      sideBeam = '16'.includes(height),
      beam = frontBeam || sideBeam
    if (beam)
      issues.push(
        '避梁加工最大 300 × 300 mm。按 P.122 复核灯位及现场开孔。|梁欠き最大300 × 300 mm。照明位置と現地開口を要確認。',
      )
    if (height !== 'N')
      issues.push(
        '非标准墙体暂按标准墙板差价估算，梁位与加工费须复核。|標準壁の差額で概算。梁位置と加工費は要確認。',
      )
    const pos = pick(
      1,
      'pos',
      '门位|ドア位置',
      ['R', 'L', 'CR', 'CL'].map((id, i) => [
        id,
        ['右侧入口|右入口', '左侧入口|左入口', '左侧墙入口|左側面入口', '右侧墙入口|右側面入口'][i],
        0,
        'pos' + id,
        '',
        String(i + 1),
      ]),
    )
    const cross = pos.startsWith('C'),
      narrow = [1, 18, 8, 18, 18, 18, 6, 6, 8, 1, 6, 1, 18, 11][idx * 2 + Number(cross)]
    const fix = lagoon && cross ? 340 : null
    const short = 'SRT'.includes(height),
      medium = 'LH76'.includes(height)
    const door = pick(
      1,
      'door',
      '门型|ドア種',
      [
        ['A', '折叠门 W800|折戸 W800', 0, 0],
        ['B', '折叠门 W700|折戸 W700', narrow, 0],
        ['C', '平开门 W800|開戸 W800', 11, 1],
        ['D', '平开门 W700|開戸 W700', narrow + 11, 1],
        ['E', '单扇推拉门 W800|片引戸 W800', cross && lowSize ? null : 99, 2],
        [
          'G',
          '双扇推拉门 W1000|2枚引戸 W1000',
          (cross ? [152, 152, 152, 137] : [135, 132, null, null, 132])[idx] ?? null,
          3,
        ],
        ['J', '三扇推拉门 W1450|3枚引戸 W1450', !cross || lowSize ? null : lagoon ? 78 : 64, 4],
        ['L', '透明玻璃门|透明ガラス開戸', 176, 6],
        ['M', '透明门 + 固定窗|透明開戸＋FIX窓', fix, 8],
        ['N', '乳白玻璃门|乳白ガラス開戸', 176, 7],
        ['O', '乳白门 + 固定窗|乳白開戸＋FIX窓', fix, 9],
      ].map(([id, label, k, i]) => [
        id,
        label,
        k,
        'i92-' + i,
        (frontBeam && ('MO'.includes(id) || (cross && 'EGJ'.includes(id)))) ||
        (sideBeam && !cross && 'EG'.includes(id))
          ? '与避梁方向冲突|梁欠き方向に非対応'
          : (short && !'ABCD'.includes(id)) ||
              (medium && 'LMNO'.includes(id)) ||
              (height === 'L' && !'AC'.includes(id)) ||
              (height === 'R' && !'BD'.includes(id))
            ? '请核对门高与开口|欄間の幅条件外'
            : '',
      ]),
    )
    const glass = 'LMNO'.includes(door)
    const colorCharge = glass ? 0 : door === 'G' && idx === 0 && !cross ? 10 : 11
    const doorColor = pick(1, 'doorColor', '门框颜色|ドアカラー', [
      ['W', '白色|ホワイト', glass ? null : 0, 'doorColorW'],
      ['K', '黑色|ブラック', short || medium ? null : colorCharge, 'doorColorK'],
      ['S', '灰银|グレージュシルバー', short ? null : colorCharge, 'doorColorS'],
    ])
    // P.93, 100 mm increments, R/L and CR/CL in pairs per size
    const wideOffset = [9, 5, 9, 2],
      crossOffset = [19, 22, 29, 39],
      slimOffset = [2, 5, 12, 22]
    const offsets = {
      standard: [
        wideOffset,
        crossOffset,
        [16, 2],
        crossOffset,
        [],
        crossOffset,
        [],
        [4, 7, 14, 24],
        [0, 2],
        [19, 22, 19],
        [],
        [19, 12],
      ],
      slim: [
        [19, 12, 12, 19],
        slimOffset,
        [12, 12, 2],
        slimOffset,
        [2],
        slimOffset,
        [14],
        [14, 2, 9, 19],
        [12, 12, 2],
        [19, 22, 29, 29],
        [14],
        [19, 22, 19],
        [2],
        [9],
      ],
      E: [wideOffset, [], [16, 2], [], [], [], [], [4], [16, 2]],
      G: [[16, 2], [19], [], [19], [], [19], [], [19]],
    }
    const kind = 'ACLN'.includes(door) ? 'standard' : 'BD'.includes(door) ? 'slim' : door
    const shifts = 'LR'.includes(height) ? [] : offsets[kind]?.[idx * 2 + Number(cross)] || []
    const shift = pick(1, 'shift', '门位偏移|ドア位置ずらし', [
      zero,
      ...shifts.map((k, i) => [String(i + 1), (i + 1) * 100 + ' mm', k]),
    ])
    if (shift !== 'Z')
      issues.push(
        '移门位后的墙板按标准位置估算，请复核分板及补板。|ドア移動時は標準位置の壁差額。パネル割りは要確認。',
      )
    pick(1, 'doorFrame', '白色树脂门套|樹脂額縁・白', [
      zero,
      ...('ABCD'.includes(door)
        ? [
            ['FA13-VN3NZZZWTN', '三边框|3方枠', 52],
            ['FA13-VN4NZZZWTN', '四边框|4方枠', 55],
          ]
        : [['FA13-VN5NZZZWTN', '三边框|3方枠', 55]]),
    ])
    if ('CD'.includes(door))
      pick(1, 'outerTowel', '门外毛巾杆|ドア外付けタオル掛け', [
        zero,
        [door === 'C' ? 'FA28-KK8NMTN' : 'FA28-KK7NMTN', '配套挂杆|タオル掛け', 8, 'i95-0'],
      ])

    const layout = pick(2, 'layout', '墙面搭配|ルームカラー', [
      ['AC', '正面跳色|アクセントカラー', 0, 'AC'],
      ['FU', '全室同色|フルカラー', 0, 'FU'],
    ])
    const panel = (w, k = 0) => [
      w.id,
      w.label
        .split('|')
        .map((s) => s + ' · Class 0' + w.tier)
        .join('|'),
      k,
      w.img,
    ]
    const surround =
      layout === 'AC'
        ? pick(
            2,
            'surround',
            '周边墙|周辺壁',
            walls.filter((w) => ['AM', 'AC', 'KW', 'KG', 'DW', 'DG'].includes(w.id)).map((w) => panel(w)),
            'DW',
          )
        : null
    const tier = walls.find((w) => w.id === surround)?.tier
    const wall = pick(
      2,
      'wall',
      surround ? '正面墙|正面壁' : '全室墙板|全面壁',
      walls.map((w) => panel(w, wallPrice(w.tier, tier ?? w.tier, idx, cross, door))),
      'GG',
      '墙板差价已包含周边墙，随尺寸和门型变化。|周辺壁を含む壁の差額はサイズ・ドア種で変わります。',
    )
    if (door === 'E' && !cross && shift === 'Z' && !beam) {
      const side = tier ?? walls.find((w) => w.id === wall).tier
      const dir = pos === 'R' ? 'CL' : 'CR'
      pick(
        2,
        'secondDoor',
        '双向入口|ドア2方向設置',
        [
          zero,
          [
            'B',
            dir + ' · W700 折叠门，偏移 100 mm|' + dir + ' · W700 折戸 100mmずらし',
            [0, 109, 120, 131][side] + (doorColor === 'W' ? 0 : 22),
            'i92-0',
          ],
        ],
        'Z',
        '按侧墙等级和门框颜色计价。两侧门槛相差 8 mm。|壁クラスとドア色で加算。段差8mm。',
      )
    }
    const top = [30, 25, 19, 22, 24, 22, 22][idx]
    pick(2, 'ceiling', '吊顶|天井', [
      ['BW', '纯白|ホワイト', 0, 'i99-3'],
      ['BG', '灰色|グレー', 0, 'i99-2'],
      ['UW', '胡桃木|ウォールナット', top, 'i99-0'],
      ['UA', '橡木|オーク', top, 'i99-1'],
      ['UM', '砂浆|モルタル', top, 'i99-4'],
      ['UC', '混凝土|コンクリート', top, 'i99-5'],
    ])
    const plains = [
      ['BW', '白色|ホワイト'],
      ['BG', '灰色|グレー'],
      ['BJ', '灰米|グレージュ'],
    ]
    pick(
      3,
      'floor',
      '防滑地板|足ピタフロア',
      plains.map(([id, l], i) => [id, l, 0, 'i100-' + i]),
    )
    pick(3, 'floorHeat', '地板保温|フロア保温材', [
      ['A', '含保温层|あり'],
      ['Z', region === 'I' ? '无保温层|なし' : '仅保留排水弯保温|トラップ保温材のみ', -5],
    ])
    const apron = [59, 59, 59, 41, 34, 24, 28][idx]
    pick(3, 'apron', '浴缸裙板|浴槽エプロン', [
      ...plains.map(([id, l], i) => [id, l, 0, 'i100-' + (8 + i)]),
      ['SW', '岩白|ロッシュホワイト', apron, 'i100-5'],
      ['SD', '岩黑|ピアトラダーク', apron, 'i100-6'],
      ['SR', '砂棕|サンディブラウン', apron, 'i100-7'],
    ])
    pick(3, 'apronHeat', '裙板保温|エプロン保温材', [
      ['A', '含保温层|あり'],
      ['Z', '无保温层|なし', -2],
    ])
    pick(3, 'catcher', '毛发过滤网|ヘアキャッチャー', [
      ['J', '树脂|樹脂', 0, 'i100-4'],
      ['S', '不锈钢|クリン', 11, 'i100-3'],
    ])
    const capacity = [315, 315, 315, 329, 313, 294, 254][idx]
    const tubImg = [0, 0, 0, 1, 3, 2, 4][idx]
    const tub = pick(3, 'tub', '浴缸 · 满水容量|浴槽・満水量', [
      ['L', '直身 FRP ' + capacity + ' L|ストレート FRP ' + capacity + ' L', 0, 'i101-' + tubImg],
      [
        'J',
        '直身人造石 ' + capacity + ' L|ストレート 人工大理石 ' + capacity + ' L',
        142,
        'i101-' + (5 + tubImg),
      ],
      ['H', '半身浴 FRP 285 L|半身浴 FRP 285 L', lagoon ? 0 : null, 'i101-10'],
      ['Z', '半身浴人造石 285 L|半身浴 人工大理石 285 L', lagoon ? 142 : null, 'i101-11'],
    ])
    const half = 'HZ'.includes(tub),
      frp = 'LH'.includes(tub)
    pick(
      3,
      'tubColor',
      frp ? 'FRP 缸色|FRPカラー' : '亚克力涂层缸色|アクリルコート',
      frp
        ? [...plains, ['BA', '水蓝|アクア'], ['BP', '粉色|ピンク']].map(([id, l], i) => [
            id,
            l,
            0,
            'i102-' + (i + 8),
          ])
        : [
            ['CW', '纯白|クレルホワイト', 0, 'i102-2'],
            ['CG', '灰色|クレルグレー', 0, 'i102-4'],
            ['CJ', '灰米|クレルグレージュ', 0, 'i102-3'],
            ['CR', '棕色|クレルブラウン', 0, 'i102-5'],
            ['CK', '深色|クレルダーク', 0, 'i102-6'],
          ],
    )
    pick(3, 'drain', '排水栓|排水栓', [
      ['P', '弹跳式|ポップアップ栓', 0, 'i102-1'],
      ['G', '橡胶塞|ゴム栓', frp ? -11 : null, 'i102-7'],
    ])
    pick(3, 'grip', '缸内把手|ハンドグリップ', [zero, ['A', '靠墙侧|壁側', 11, 'i102-0']])
    const jet = pick(
      3,
      'jet',
      '水流按摩|ジェットエアーバス',
      [zero, ['2', '双孔喷流|2穴ジェット', double && !lowSize ? 400 : null, 'i103-0']],
      'Z',
      '仅限一层、16 系或 1717 双层底盘，自动匹配追焚带管接头和延长管。|1階・16系と1717の二重パン専用。配管付きアダプターと延長管を加算。',
    )
    if (jet === '2')
      issues.push('P.102、123 喷流浴缸仅限一层，已计入 H 型带管接头和延长管。|P.102・123 ジェットは1階のみ。H配管付きと延長配管を含みます。')
    const lid = pick(4, 'lid', '浴盖|風呂フタ', [
      ['A', '两片保温盖|断熱2枚割', 0, 'i104-2'],
      ['B', '三片保温盖|断熱3枚割', idx === 6 ? null : 16, 'i104-3'],
      ['S', '卷帘盖|シャッターフタ', -11, 'i104-5'],
      ['Z', '无浴盖|なし', idx === 6 ? -28 : idx === 5 ? -29 : -30],
    ])
    const three = lid === 'B',
      noHooks = 'SZ'.includes(lid)
    pick(
      4,
      'hook',
      '浴盖挂钩|風呂フタフック',
      noHooks
        ? [['Z', '无挂钩|なし', -3]]
        : [
            ['S', '白色单点|白1点', three ? null : 0, 'i104-6'],
            ['T', '白色单点免加工|白1点・加工なし', three ? null : 0, 'i104-6'],
            ['W', '白色三点|白3点', three ? null : 5, 'i104-0'],
            ['X', '白色三点免加工|白3点・加工なし', three ? 7 : 5, 'i104-7'],
            ['M', '镀铬三点|メッキ3点', three ? null : 7, 'i104-1'],
            ['N', '镀铬三点免加工|メッキ3点・加工なし', three ? 10 : 7, 'i104-1'],
            ['Z', '无挂钩|なし', three ? null : -3],
          ],
    )
    const counter = pick(
      5,
      'counter',
      '洗浴台面|カウンター',
      [
        ['A', '易洁台板|とってもクリンカウンター', 0, 'i105-0'],
        ['N', '无台面|なし', -39],
      ],
      'A',
      '台面与装饰置物架同色。使用金属置物篮须取消台面。|カウンターとスタイルシェルフは同色。メタルシェルフは台なし専用。',
    )
    if (counter === 'A') pick(5, 'counterColor', '台面及置物架颜色|カウンター・シェルフ色', finish, 'BW')
    pick(5, 'chair', '软垫浴椅|スムーズクッションチェア', [
      zero,
      ['W', '白色米垫|白・ベージュ', 22, 'i105-2'],
      ['B', '黑色棕垫|黒・ブラウン', 22, 'i105-1'],
    ])
    const faucet = pick(
      6,
      'faucet',
      '淋浴龙头|洗い場側水栓',
      [
        ['WM', '墙出镀铬|壁出しメッキ', 0, 'i108-2'],
        ['WW', '墙出白色|壁出し白', -2, 'i108-3'],
        ['TM', '一键式带调流阀|ワンタッチ・調節弁あり', 163, 'i108-4'],
        ['TA', '一键式无调流阀|ワンタッチ・弁なし', 146, 'i108-5'],
        ['CM', '平板龙头|フラット水栓', 74, 'i108-1'],
        ['KM', '缸淋共用|浴槽・洗い場兼用', 12, 'i108-0'],
      ],
      'WM',
      '龙头含基础花洒，升级花洒只计差额。|水栓は対応シャワー込。変更差額のみ加算。',
    )
    const chrome = ['M', '镀铬|メッキ', 0, 'i109-3'],
      silk = ['R', '丝雾止水|シルクベール止水', 22, 'i109-5']
    pick(
      6,
      'shower',
      '花洒|シャワー',
      faucet.startsWith('T')
        ? [
            ['C', '舒适波浪|コンフォートウエーブ', 0, 'i109-1'],
            ['B', '舒适波浪止水|コンフォートウエーブ止水', 16, 'i109-2'],
          ]
        : faucet === 'WW'
          ? [['W', '白色|ホワイト', 0, 'i109-0']]
          : faucet === 'KM'
            ? [chrome]
            : faucet === 'WM'
              ? [chrome, ['U', '镀铬止水|メッキ止水', 16, 'i109-4'], silk]
              : [chrome, silk, ['T', '宽幅止水|ワイド止水', 11, 'i109-6']],
    )
    const bathTap = pick(6, 'bathTap', '浴缸龙头|浴槽側水栓', [
      zero,
      ['Y', '墙出镀铬|壁出しメッキ', half || faucet === 'KM' ? null : 72, 'i110-2'],
      ['J', '自动定量|自動計量', half || faucet === 'KM' ? null : 121, 'i110-1'],
      ['S', '单把手|シングルレバー', faucet === 'KM' || region === 'G' ? null : 48, 'i110-0'],
    ])
    if (region === 'K' && bathTap === 'S' && ['A', 'B'].includes(lid))
      issues.push('P.109 寒冷地区单把手龙头配保温盖时，出水管须朝洗浴区，避免浴盖碰到泄水栓。|P.109 寒冷地仕様ではフタと水抜き栓の干渉を避け、吐水パイプを洗い場側に向けてください。')
    const shelf = pick(
      7,
      'shelf',
      '收纳架|収納',
      [
        ['T', '随手架|手元収納', 0, 'i107-0'],
        ['A', '装饰架 · 洗浴侧|スタイル・洗い場側', faucet === 'KM' ? null : 12, 'i106-1'],
        [
          'C',
          '装饰架 · 两侧|スタイル・浴槽＋洗い場',
          faucet === 'KM' ? null : [51, 51, 45, 46][col],
          'i106-0',
        ],
        ['J', '磁吸架|マグネット', 3, 'i107-3'],
        ['Y', '白色侧架|サイド白', -10, 'i107-2'],
        ['N', '透明侧架|サイドクリア', -6, 'i107-1'],
        ['M', '金属置物篮|メタルシェルフ', counter === 'N' ? -3 : null, 'i107-5'],
        ['Z', '无收纳|なし', -17],
      ],
      'T',
      '装饰架不配缸淋共用龙头。金属篮需无台面、无镜。|スタイルは兼用水栓不可。メタルは台・鏡なし専用。',
    )
    if ('AC'.includes(shelf) && counter === 'N') pick(7, 'shelfColor', '装饰架颜色|シェルフ色', finish)
    pick(7, 'towel', '墙面毛巾杆 W400|壁付けタオル掛け W400', [
      zero,
      ['W', '白色|ホワイト', 3, 'i107-4'],
      ['M', '金属|メタル', 6, 'i107-6'],
    ])

    const noRail = 'ST'.includes(height) || frontBeam,
      slideRequired = 'TAZ'.includes(shelf)
    const mc = Math.min(col, 2)
    const mirrors = [
      ['S', '纤长镜|スリムロング', 3, [0, 22, 44]],
      ['C', '小镜|コンパクト', 1, [-6, 16, 38]],
      ['M', '方镜|スクエア', 2, [11, 33, 77]],
      ['H', '高长镜|ハイロング', 4, [16, 38, 93]],
      ['W', '横宽镜|ワイド', 5, [[88, 66, 60][mc], [109, 88, 82][mc], [230, 208, 224][mc]]],
      ['K', '圆角镜|カドマル', 6, [38, 60]],
      ['Z', '无镜|ミラーなし', null, [-17]],
    ]
    const mirror = pick(
      8,
      'mirror',
      '浴镜|ミラー',
      mirrors.map(([id, l, i, [k]]) => {
        const blocked =
          shelf === 'M' ||
          (frontBeam && 'SHKW'.includes(id)) ||
          (noRail && slideRequired && id === 'W') ||
          (low && id === 'H') ||
          ('NY'.includes(shelf) && 'MWK'.includes(id))
        return [id, l, id !== 'Z' && blocked ? null : k, i === null ? null : 'i111-' + i]
      }),
      'S',
      '侧架限制宽镜、方镜和圆角镜。部分横宽镜组合须配滑杆。|サイド棚はワイド・スクエア・カドマル不可。収納によりスライドバー必須。',
    )
    const rates = mirrors.find((row) => row[0] === mirror)[3]
    const coating =
      mirror === 'Z'
        ? 'Z'
        : pick(
            8,
            'coating',
            '镜面处理|ミラー加工',
            rates.map((k, i) => [
              'ZNA'[i],
              ['普通|通常', '防污|防汚', '防污与加热除雾|防汚・ヒーター'][i],
              k - rates[0],
            ]),
          )
    const requiredRail = mirror === 'W' && slideRequired
    const pedestal = requiredRail && coating === 'A'
    pick(8, 'rail', '花洒滑杆|スライドバー', [
      ['Z', '无|なし', requiredRail ? null : 0],
      ['M', pedestal ? '带底座|台座あり' : '无底座|台座なし', noRail ? null : pedestal ? 39 : 22, 'i110-3'],
    ])
    const wallLamp = mirror !== 'H' && !(low && 'SK'.includes(mirror))
    pick(9, 'light', 'LED 照明|LED 照明', [
      ['T', '吸顶暖光|天井付け', frontBeam ? null : 0, 'i112-0'],
      ['P', '单壁灯|壁付け1灯', wallLamp && ![0, 1, 3].includes(idx) ? -11 : null, 'i112-1'],
      ['K', '双壁灯|壁付け2灯', wallLamp ? 9 : null, 'i112-1'],
      ...[...'EJBIDGCF'].map((id, j) => {
        const n = j < 4 ? 3 : 4,
          warm = j % 4 < 2,
          trim = j % 2 ? '黒' : '白'
        const label =
          n +
          ' 盏筒灯 · ' +
          (warm ? '暖光' : '昼白') +
          ' / ' +
          trim +
          '|' +
          n +
          '灯 · ' +
          (warm ? '電球色' : '昼白色') +
          ' / ' +
          trim
        return [id, label, beam ? null : n === 3 ? 56 : 85, 'i112-' + (3 + (j % 4))]
      }),
    ])
    const fan = pick(10, 'fan', '换气与干燥暖房|換気・乾燥暖房', [
      ...ventilation,
      ['Z', '无换气扇|なし', -11],
    ])
    if (!'EZ'.includes(fan))
      pick(10, 'cutout', '顶面预开孔|換気機器用天井穴加工', [
        ['A', '预开孔|あり', sideBeam || (frontBeam && idx === 6 && !'ABCDFV'.includes(fan)) ? null : 0],
        ['N', '现场开孔|なし'],
      ])
    pick(10, 'hanger', '晾衣杆|物干しバー', [
      zero,
      ['W', '白色晾杆|パイプ白', frontBeam ? null : 7, 'i116-1'],
      ['M', '金属晾杆|パイプメタル', frontBeam ? null : 9, 'i116-4'],
    ])
    pick(10, 'tv', '浴室电视|浴室テレビ', [
      zero,
      ['A', '24 英寸日本地面数字电视|24型地デジ', mirror === 'W' ? null : 406, 'i116-2'],
    ])
    const bars = [400, 600, 800].flatMap((w, i) => [
      ['IJR'[i], '象牙白握杆 W' + w + '|アイボリー W' + w, 18 + i * 2, 'i117-2'],
      ['LMN'[i], '金属握杆 W' + w + '|メタル W' + w, 20 + i * 2, 'i117-3'],
    ])
    pick(
      11,
      'bathBar',
      '浴缸侧扶手|浴槽横',
      [
        zero,
        ...bars.slice(0, idx === 6 ? 4 : 6),
        ['LI', 'L 型象牙白 600 × 600|L型アイボリー', 33, 'i117-1'],
        ['LM', 'L 型金属 600 × 600|L型メタル', 35, 'i117-0'],
      ],
      'Z',
      '按预装价估算。位置及墙内加固须按 P.117–119 复核。|先付け概算。位置・補強は P.117–119 参照。',
    )
    pick(11, 'frontBar', '台面侧竖扶手|カウンター側縦握りバー', [
      zero,
      ...(mirror === 'W'
        ? [['M', '带底座金属 W600|台座ありメタル W600', 27, 'i117-3']]
        : bars.slice(2, frontBeam ? 4 : 6)),
    ])
    const sliding = 'EGJ'.includes(door)
    const doorConflict = !large && !cross && !sliding && lid === 'A'
    const entry = pick(11, 'entryBar', '门侧竖扶手|ドア横縦握りバー', [
      zero,
      ...bars
        .slice(2)
        .map(([id, label, k, img], i) => [
          sliding ? 'ABGH'[i] : id,
          label,
          k,
          img,
          doorConflict ? '与两片浴盖冲突|2枚割と併用不可' : '',
        ]),
    ])
    if (sliding) {
      const shortBar = cross && [2, 3].includes(idx) && entry !== 'Z'
      pick(11, 'horizontalBar', '门侧横扶手|ドア横横握りバー', [zero, ...bars.slice(shortBar ? 0 : 2, 4)])
    }
    const win = pick(
      12,
      'window',
      '窗体|窓',
      [
        zero,
        ['big', '大窗 1430 × 905|ワイド大窓', beam ? null : 395, 'windowGeneric', '', ''],
        ['small', '小窗 980 × 905|ワイド小窓', beam ? null : 340, 'windowGeneric', '', ''],
      ],
      'Z',
      '窗体图为手册共用示意，实际尺寸见各选项。实景方案仅计连接框，窗体和百叶另计。|窓画像は共通イメージです。実寸は各選択肢を参照。写真プランの窓本体とブラインドは別途。',
    )
    const big = win === 'big'
    if (win !== 'Z') {
      pick(
        12,
        'sash',
        '窗体颜色|サッシカラー',
        ['白色|ホワイト', '棕色|ブラウン', '黑色|ブラック', '灰银|グレージュシルバー'].map((l, i) => [
          (big ? 'WBKS' : 'HONC')[i],
          l,
          0,
          'sash' + 'WBKS'[i],
        ]),
      )
      pick(12, 'grid', '窗格栅|面格子', [zero, ['A', '含格栅|面格子あり', big ? 65 : 66, 'i121-1']])
      pick(12, 'blind', '百叶|ブラインド', [
        zero,
        [big ? 'FA17-16HZZZZNNN' : 'FA17-12HZZZZNNN', '配套百叶|専用ブラインド', big ? 55 : 50, 'i121-0'],
      ])
    }
    const frame = pick(12, 'frame', '窗连接框|窓接続枠', [
      zero,
      ...(win === 'Z' ? [['FA18-ATLS', '无角码窗框套件|アングル無しサッシ用', 44, 'i122-1']] : []),
      ...[
        ['A7', 780, 1049, 30],
        ['A1', 1250, 1049, 33],
        ['A6', 1600, 1049, 39],
        ['B6', 1600, 1600, 53],
        ['C7', 780, 1050, 25],
        ['C1', 1250, 1050, 28],
        ['C6', 1540, 1050, 33],
        ['D7', 780, 1050, 30],
        ['D1', 1250, 1050, 33],
        ['E6', 1631, 1540, win === 'big' ? 47 : 48],
        ['F6', 1631, 1540, 55],
      ]
        .filter(
          ([id]) => win === 'Z' || (big ? ['A6', 'B6', 'C6', 'E6', 'F6'] : ['A1', 'C1', 'D1']).includes(id),
        )
        .map(([id, w, h, k]) => {
          const grout = 'AB'.includes(id[0]),
            dim = w + ' × ' + h + ' · D' + { A: 200, B: 350, C: 200, D: 250, E: 350, F: 450 }[id[0]]
          return [
            id,
            dim + (grout ? ' 填缝|' : ' 密封|') + dim + (grout ? ' 目地材' : ' シーリング'),
            k,
            'i122-0',
          ]
        }),
    ])
    if (frame !== 'Z') {
      pick(12, 'frameColor', '连接框颜色|接続枠色', [
        ['W', '白色|ホワイト', 0, 'windowFrameW'],
        ['D', '深灰|ダークグレー', ['D1', 'D7', 'F6'].includes(frame) ? null : 0, 'windowFrameD'],
        ['S', '灰银|グレージュシルバー', ['D1', 'D7', 'F6'].includes(frame) ? null : 0, 'windowFrameS'],
      ])
      if (win === 'Z')
        pick(12, 'extraFrame', '第二套同规格连接框|同じ接続枠を追加', [
          zero,
          [frame, '追加一套|追加1組', groups.find((g) => g.key === 'frame').pick.price / 1000],
        ])
    }

    if (win === 'Z' && ['A1', 'A6', 'A7', 'C1', 'C6', 'C7'].includes(frame)) {
      const grout = frame[0] === 'A'
      pick(12, 'renovate', '既有六尺窗改造件|既存6尺窓対応用接続枠', [
        zero,
        [grout ? 'FA18-SWKM' : 'FA18-SWKS', 'D200 mm', grout ? 42 : 37, 'i122-3'],
      ])
    }
    const jets = jet === '2'
    const reheat = pick(13, 'reheat', '追焚接头|追い焚きアダプター', [
      ['Z', '无|なし', jets ? null : 0],
      ['T', '单接头|単体', jets ? null : 14],
      ['A', '微气泡接头|マイクロバブル単体', jets ? null : 14],
      ['H', '带管接头|配管付き', 28],
      ['J', '微气泡带管|マイクロバブル配管付き', jets ? null : 28],
      ['U', '延长型带管|配管付き延長', double ? null : 33],
      ['W', '微气泡延长型|マイクロバブル延長', double ? null : 33],
      ['G', '仅开孔|穴加工のみ', jets ? null : 3],
    ])
    if ('AJW'.includes(reheat))
      issues.push('微气泡规格另需兼容热水器和配管。|マイクロバブルには別途対応給湯器・配管が必要です。')
    if (double && reheat === 'H')
      pick(13, 'extension', '追焚延长管|延長配管', [
        ['Z', '不延长|なし', jets ? null : 0],
        idx < 2 ? ['L', '2000 mm', 25] : ['E', '1500 mm', 25],
      ])
    const single = bathTap === 'S',
      taps = single ? 1 : bathTap === 'Z' ? 0 : 2
    const mustH = region === 'G' && faucet === 'KM',
      mustW = region === 'G' && !mustH
    pick(13, 'pipes', '给水与热水管|給水給湯配管', [
      ['T', '地面立管|床立ち上げ', mustH || mustW ? null : (double ? [4, 12, 43] : [0, 7, 26])[taps]],
      ['G', '地面立管延长型|床立ち上げ延長', !double || mustH || mustW ? null : [43, 51, 82][taps]],
      [
        'W',
        '墙出弯头|壁出しエルボ',
        single || mustH ? null : taps ? [-11, -7, double ? -5 : -3, -5][col] : [-27, -23, -19, -21][col],
      ],
      [
        'H',
        '墙出带管|壁出し配管付き',
        single || mustW || (double && taps) ? null : [-4, 0, 4, 2][col] + (taps ? 39 : 0),
      ],
    ])
    pick(13, 'drainPipe', '排水管|排水管', [
      zero,
      ['FC47-U5NNNNN', 'VU50 · 2 m', 4],
      ['FC48-P5NNNNN', 'VP50 · 2 m', 4],
    ])
    multi(
      13,
      'parts',
      '安装配件 · 可多选|取付部材・複数可',
      [
        ['FA43-KKNNNNN', '排水管固定件|排水管固定部品', 3],
        ['FA32-KKNNNNN', '柔性排水管|フレキシブル排水管', 5, 'i123-0'],
        ['FA44-KKNNNNN', '既有管线避让架|既設配管避け架台', '17'.includes(sel.legs) ? null : 10],
        [
          'FA39-KKNNNNN',
          '隔冷片 × ' + (idx < 2 ? 2 : 1) + '|冷気止めシート × ' + (idx < 2 ? 2 : 1),
          idx < 2 ? 10 : 5,
        ],
        ['FC46-BSNNNNN', 'H60 混凝土块 × 3|H60 ブロック3個', 4],
        ['FC46-BLNNNNN', 'H150 混凝土块 × 2|H150 ブロック2個', 5],
        ['FC52-KKNNNNN', '混凝土胶|コンクリートボンド', 3],
      ].map(opt),
      '避让架需门槛高于 244 mm。混凝土块按每组计价，追加数量可手填。|架台は沓ずり245mm以上。追加分は手入力。',
    )

    // Keep the printed package price on entry to edit mode. Once a specification
    // changes, remove the package difference and use the individual price tables.
    const signature = JSON.stringify(sel)
    const photo =
      plan || plans.find((p) => p.id === input.reference?.id && input.reference.signature === signature)
    if (photo) {
      const delta = photo.amounts[idx] * 1000 - prices[size] - lines.reduce((sum, l) => sum + l.price, 0)
      if (delta) {
        if (sel.shelf === 'C')
          issues.push(
            '两侧装饰架按 P.106 分项表计价，与方案标价的差额已列入报价。|両側シェルフはP.106の差額を使用。セットとの差は別記。',
          )
        sel.reference = { id: photo.id, signature }
        lines.push({
          step: 0,
          title: '手册套价差额|セット価格との差額',
          label: photo.id + ' · ' + size,
          price: delta,
          code: 'P.' + photo.page,
        })
        issues.push(
          '手册套价与分项合计有差异，已单列。更改配置后按分项表重算。|セット価格との差額を別記。変更後は単品価格で再計算。',
        )
      }
    }
    if (plan && plan.size !== sel.size)
      issues.push(
        plan.id + ' · 附件为手册 ' + plan.size + ' 实景及其标价，仅供参考；本报价按 ' + sel.size +
        ' 规格，以报价明细与合计为准。|添付写真・セット価格は掲載サイズ ' + plan.size +
        ' の参考です。見積は ' + sel.size + ' 仕様の明細と合計をご確認ください。',
      )
    if (plan)
      lines.unshift({ step: 0, title: '手册方案|プラン', label: plan.id, code: 'P.' + plan.page, price: 0 })
    else lines.push(...extras)
    if (
      (sel.horizontalBar && sel.horizontalBar !== 'Z') ||
      sel.entryBar !== 'Z' ||
      sel.frontBar !== 'Z' ||
      sel.bathBar !== 'Z'
    )
      issues.push(
        '扶手按预装价估算，安装位置和加固条件须按 P.117–119 复核。|握りバーは先付け概算。位置・補強はP.117–119参照。',
      )
    if (sel.parts.includes('FA44-KKNNNNN') && sel.legs === '2')
      issues.push('既有管线避让架需门槛高于 244 mm，请复核现场标高。|架台は沓ずり245mm以上必要です。')
    const basic = prices[size],
      optTotal = lines.reduce((sum, item) => sum + item.price, 0),
      total = basic + optTotal
    const inc = total + Math.round(total * 0.1)
    sel.type = 'RAKUVIA'
    return {
      sel,
      plan,
      groups,
      lines,
      issues,
      dimensions,
      basic,
      opt: optTotal,
      total,
      inc,
      rmb: toCny(inc, rate, 70),
      model: 'RAKUVIA ' + sizeCode + ' · ' + region + ' / ' + pan + ' / ' + pos,
      typeLabel: plan?.id || 'RAKUVIA',
    }
  }
  return { brand: 'Cleanup', series: 'RAKUVIA', edition: '2026.10', steps, plans, prices, build, base }
}
if (typeof module !== 'undefined') module.exports = rakuviaCatalog
