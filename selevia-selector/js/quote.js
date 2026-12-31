// Cleanup SELEVIA, October 2026. Tables use thousands of pre-tax yen.
function seleviaCatalog() {
  const toCny = typeof module === 'undefined' ? selectorCny : require('../../js/selector-money.js')
  const browser = typeof module === 'undefined'
  const { sizes, walls, wallPrice, finish, colors, ventilation } = browser
    ? seleviaProducts
    : require('../data/products')
  const plans = browser ? seleviaPlans : require('../data/plans')
  const steps = [
    ['尺寸与安装|サイズ・設置', [23, 109, 110, 154]],
    ['门位与门型|ドア', [111, 112, 113, 114]],
    ['墙板与吊顶|壁・天井', [115, 116, 117, 118, 119]],
    ['地面与浴缸|フロア・浴槽', [120, 121, 122, 123, 124]],
    ['浴盖与挂钩|フタ・フック', [125, 126]],
    ['台面与浴椅|カウンター・チェア', [127]],
    ['龙头与花洒|水栓・シャワー', [129, 130, 131]],
    ['收纳与挂杆|収納・タオル掛け', [128]],
    ['浴镜与滑杆|ミラー・スライドバー', [131, 132]],
    ['灯光|照明', [133]],
    ['换气与晾衣|換気・機器', [134, 135, 136, 137, 138]],
    ['扶手|握りバー', [139, 140, 141, 142]],
    ['窗与连接框|窓・接続枠', [143, 144]],
    ['追焚与配管|追い焚き・配管', [145, 146, 147, 148, 149, 150]],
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
      if (plan.id === 'Stylish' && ['1620', '1618', '1717'].includes(selected)) input.light = 'K'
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
      '安装净尺寸 ≥ ' +
        clearance.join(' × ') +
        ' mm。壁挂换气扇另留 15 mm。|設置必要寸法 ' +
        clearance.join(' × ') +
        ' mm。壁付け換気扇はさらに15 mm必要。',
    )
    const pan = pick(
      0,
      'pan',
      '底盘结构|フロア構造',
      [
        ['F', '框架|フレーム構造'],
        ['D', '双层底盘|二重パン', 116],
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
        ['T', '通用吊架|汎用吊架台', lagoon ? 103 : idx === 3 ? 131 : idx === 6 ? 76 : null],
        ['P', '板式工法吊架|パネル工法用吊架台', lagoon ? 107 : null],
        ['C', '木结构吊架|木造用吊架台', 48],
      ],
      '4',
      '推拉门的门槛高度增加 8 mm。|引戸の沓ずりは +8 mm。',
    )
    const height = pick(0, 'height', '墙体与门高|壁構造', [
      ['N', '标准 H2150|標準 H2150'],
      ['L', 'H2150 · 门高 2000|H2150 · ドア 2000', 28],
      ['R', 'H2150 · 门高 1900|H2150 · ドア 1900', 24],
      ['2', 'H2150 · 正面避梁|H2150 正面梁欠き', 28, 'i146-0'],
      ['1', 'H2150 · 侧面避梁|H2150 側面梁欠き', 25, 'i146-1'],
      ['H', '低墙 H2000|低壁 H2000'],
      ['S', '低墙 H1900|低壁 H1900', 3],
      ['7', 'H2000 · 正面避梁|H2000 正面梁欠き', 28, 'i146-0'],
      ['6', 'H2000 · 侧面避梁|H2000 側面梁欠き', 25, 'i146-1'],
      ['T', '现场 H1950–2100|現地対応 H1950–2100', 27],
    ])
    const low = 'HS76T'.includes(height)
    const frontBeam = '27'.includes(height),
      sideBeam = '16'.includes(height),
      beam = frontBeam || sideBeam
    if (beam)
      issues.push(
        '避梁加工最大 300 × 300 mm。按 P.145 复核灯位及现场开孔。|梁欠き最大300 × 300 mm。照明位置と現地開口を要確認。',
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
      narrow = [1, 13, 5, 13, 13, 13, 6, 6, 5, 1, 6, 1, 13, 16][idx * 2 + Number(cross)]
    const fix = lagoon && cross ? 223 : null
    const short = 'SRT'.includes(height),
      medium = 'LH76'.includes(height)
    const door = pick(
      1,
      'door',
      '门型|ドア種',
      [
        ['A', '折叠门 W800|折戸 W800', 0, 0],
        ['B', '折叠门 W700|折戸 W700', narrow, 0],
        ['C', '平开门 W800|開戸 W800', 6, 1],
        ['D', '平开门 W700|開戸 W700', narrow + 6, 1],
        ['E', '单扇推拉门 W800|片引戸 W800', cross && lowSize ? null : 67, 2],
        [
          'G',
          '双扇推拉门 W1000|2枚引戸 W1000',
          (cross ? [109, 109, 109, 99] : [90, 83, null, null, 83])[idx] ?? null,
          3,
        ],
        ['J', '三扇推拉门 W1450|3枚引戸 W1450', !cross || lowSize ? null : lagoon ? 32 : 34, 4],
        ['L', '透明玻璃门|透明ガラス開戸', 116, 5],
        ['M', '透明门 + 固定窗|透明開戸＋FIX窓', fix, 7],
        ['N', '乳白玻璃门|乳白ガラス開戸', 116, 6],
        ['O', '乳白门 + 固定窗|乳白開戸＋FIX窓', fix, 8],
      ].map(([id, label, k, i]) => [
        id,
        label,
        k,
        'i112-' + i,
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
    pick(1, 'doorColor', '门框颜色|ドアカラー', [
      ['W', '白色|ホワイト', glass ? null : 0, 'doorColorW'],
      ['K', '黑色|ブラック', short || medium ? null : 0, 'doorColorK'],
      ['S', '灰银|グレージュシルバー', short ? null : 0, 'doorColorS'],
    ])
    // P.113, offset columns in 100 mm increments, alternating R/L and CR/CL.
    const wideOffset = [-1, 9, -1, 2],
      crossOffset = [14, 28, 32, 47],
      slimOffset = [2, 16, 20, 35]
    const offsets = {
      standard: [
        wideOffset,
        crossOffset,
        [0, 2],
        crossOffset,
        [],
        crossOffset,
        [],
        [4, 12, 22, 37],
        [0, 2],
        [14, 28, 17],
        [],
        [14, 13],
      ],
      slim: [
        [14, 13, 13, 14],
        slimOffset,
        [10, 10, 2],
        slimOffset,
        [2],
        slimOffset,
        [9],
        [9, 13, 6, 32],
        [10, 10, 2],
        [14, 28, 32, 32],
        [9],
        [14, 28, 17],
        [2],
        [2],
      ],
      E: [wideOffset, [], [0, 2], [], [], [], [], [4], [0, 2]],
      G: [[0, 2], [14], [], [14], [], [14], [], [14]],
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
            ['BA13-VN3NZZZWTN', '三边框|3方枠', 42],
            ['BA13-VN4NZZZWTN', '四边框|4方枠', 46],
          ]
        : [['BA13-VN5NZZZWTN', '三边框|3方枠', 46]]),
    ])
    if ('CD'.includes(door))
      pick(1, 'outerTowel', '门外毛巾杆|ドア外付けタオル掛け', [
        zero,
        [door === 'C' ? 'BA28-KK8NMTN' : 'BA28-KK7NMTN', '配套挂杆|タオル掛け', 6, 'i115-0'],
      ])
    const layout = pick(2, 'layout', '墙面搭配|ルームカラー', [
      ['AR', '拱形配色|アーチカラー', 0, 'AR'],
      ['FU', '全室同色|フルカラー', 0, 'FU'],
      ['AC', '正面跳色|アクセントカラー', 0, 'AC'],
    ])
    const arch = layout === 'AR'
    const panel = (w, k = 0) => [
      w.id,
      w.label
        .split('|')
        .map((s) => s + ' · Class 0' + w.tier)
        .join('|'),
      k,
      w.img,
    ]
    const side =
      layout === 'FU'
        ? null
        : pick(
            2,
            'surround',
            arch ? '侧墙与顶面|側面壁・天井' : '周边墙|周辺壁',
            walls
              .filter((w) =>
                (arch ? ['AW', 'AA', 'AM', 'AC'] : ['AM', 'AC', 'ES', 'KW', 'KG']).includes(w.id),
              )
              .map((w) => panel(w)),
            arch ? 'AW' : 'AM',
          )
    pick(
      2,
      'wall',
      arch ? '前后墙|正面・背面壁' : layout === 'FU' ? '全室墙板|全面壁' : '正面墙|正面壁',
      walls.map((w) => panel(w, wallPrice(layout, w.tier, side, idx, cross, door))),
      'CC',
      '下方为整组墙面的差价，含周边墙。|周辺壁を含む壁全体の差額です。',
    )
    if (door === 'E' && !cross && shift === 'Z' && !beam && idx !== 6) {
      const tier = walls.find((w) => w.id === (layout === 'FU' ? sel.wall : side)).tier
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
            [84, 95, 106][tier],
            'i112-0',
          ],
        ],
        'Z',
        '第二扇门按侧墙等级计价，门槛相差 8 mm。|側面の壁クラスにより加算。段差8mm。',
      )
    }
    pick(
      2,
      'ceiling',
      '吊顶|天井',
      [
        ['UW', '胡桃木|ウォールナット', 0, 2],
        ['UA', '橡木|オーク', 0, 3],
        ['UM', '砂浆|モルタル', 0, 4],
        ['UC', '混凝土|コンクリート', 0, 5],
        ['BW', '纯白|ホワイト', -13, 1],
        ['BG', '灰色|グレー', -13, 0],
      ]
        .filter(([id]) => !arch || id === 'U' + side[1])
        .map(([id, l, k, i]) => [id, l, k, 'i120-' + i]),
    )
    const grain = [
      ['WM', '中棕木纹|ミディアムウッド'],
      ['WN', '浅木纹|ナチュラルウッド'],
      ['SW', '岩白|ロッシュホワイト'],
      ['SD', '岩黑|ピアトラダーク'],
    ]
    pick(
      3,
      'floor',
      '保温防滑地板|足ピタフロア',
      grain.map(([id, l], i) => [id, l, 0, 'i121-' + [2, 3, 4, 5][i]]),
      'SW',
    )
    pick(
      3,
      'apron',
      '保温裙板|浴槽エプロン',
      grain.map(([id, l], i) => [id, l, 0, 'i121-' + [6, 7, 0, 1][i]]),
      'SW',
    )
    pick(3, 'catcher', '毛发过滤网|ヘアキャッチャー', [
      ['S', '不锈钢|クリン', 0, 'i121-8'],
      ['J', '树脂|樹脂', -4, 'i121-9'],
    ])
    const tub = pick(3, 'tub', '浴缸 · 标配弹跳排水栓|浴槽・ポップアップ栓付', [
      ['J', '直身 Lagoon|ストレートラグーン', 0, 'i122-' + [5, 5, 5, 6, 0, 1, 7][idx]],
      ['Z', '半身浴 Lagoon|半身浴ラグーン', lagoon ? 0 : null, 'i122-4'],
      ['S', '低跨 Smooth|スムーズ', lagoon ? 0 : null, 'i122-3'],
      ['R', 'Dual Fit 含头枕|デュアルフィット', lagoon ? 105 : null, 'i122-2'],
    ])
    const dual = tub === 'R',
      smooth = tub === 'S'
    pick(
      3,
      'tubColor',
      dual || smooth ? '人造石颜色|アクリストン' : '亚克力涂层人造石|人工大理石',
      dual || smooth ? colors.slice(0, 12) : colors.slice(12),
      dual || smooth ? 'WW' : 'CW',
    )
    pick(
      3,
      'grip',
      '缸内把手|ハンドグリップ',
      [
        ['Z', '无|なし', dual ? -16 : 0],
        ['A', dual ? '双侧|両側' : '靠墙侧|壁側', dual ? 0 : smooth ? 16 : 9, dual ? 'i124-1' : 'i124-2'],
      ],
      dual ? 'A' : 'Z',
    )
    const jet = pick(
      3,
      'jet',
      '水流按摩|ジェットエアーバス',
      [
        zero,
        ['2', '双孔喷流|2穴ジェット', !double || lowSize || dual ? null : smooth ? 353 : 306, 'i125-0'],
        ['4', '四孔环绕喷流|ぐるもみジェット', dual && double ? 594 : null, 'i125-2'],
      ],
      'Z',
      '仅限一层、16 系或 1717 双层底盘，自动计入 H 型带管接头和延长管。|1階・16系と1717の二重パン専用。H配管付きアダプターと延長管を加算。',
    )
    const jets = jet !== 'Z'
    if (jets)
      issues.push('P.124、147 喷流浴缸仅限一层，已计入 H 型带管接头和延长管。|P.124・147 ジェットは1階のみ。H配管付きと延長配管を含みます。')
    const lid = pick(4, 'lid', '薄型保温浴盖|薄型断熱組フタ', [
      ['D', '两片白|2枚・白', smooth ? 6 : 0, smooth ? 'i126-2' : 'i126-0'],
      ['E', '两片黑|2枚・黒', smooth ? 28 : 22, 'i126-9'],
      ['F', '三片白|3枚・白', idx === 6 ? null : smooth ? 17 : 11, smooth ? 'i126-6' : 'i126-4'],
      ['G', '三片黑|3枚・黒', idx === 6 ? null : smooth ? 50 : 44, 'i126-9'],
      ['Z', '无浴盖|なし', -18],
    ])
    const triple = 'FG'.includes(lid)
    pick(
      4,
      'hook',
      '浴盖挂钩|風呂フタフック',
      lid === 'Z'
        ? [['Z', '无挂钩|なし', -5]]
        : [
            ['W', '白色三点固定|白・壁加工あり', smooth || triple ? 2 : 0, 'i127-0'],
            ['X', '白色 · 无开孔|白・壁加工なし', smooth || triple ? 2 : 0, 'i127-0'],
            ['M', '镀铬三点固定|メッキ・壁加工あり', triple ? null : smooth ? 5 : 3, 'i127-1'],
            ['N', '镀铬 · 无开孔|メッキ・壁加工なし', !smooth && !triple ? 3 : 5, 'i127-1'],
            ['Z', '无挂钩|なし', -5],
          ],
    )

    const counter = pick(
      5,
      'counter',
      '洗浴台面|カウンター',
      [
        ['B', '宽台桌|とってもクリンテーブル', 0, 'i128-4'],
        ['A', '窄台板|とってもクリンカウンター', large ? -17 : -14, 'i128-5'],
        ['N', '无台面|なし', large ? -49 : -44],
      ],
      'B',
      '顶喷须选无台面，按键龙头和扶手置物架可配窄台板或无台面。|オーバーヘッドは台なし。リンクプッシュとサポートバーはテーブル不可。',
    )
    const table = counter === 'B'
    if (counter !== 'N') pick(5, 'counterColor', '台面颜色|カウンター色', finish, 'HS')
    pick(5, 'chair', '软垫浴椅|スムーズクッションチェア', [
      ['W', '白色米垫|白・ベージュ', 0, 'i128-7'],
      ['B', '黑色棕垫|黒・ブラウン', 0, 'i128-6'],
      ['Z', '无浴椅|なし', -16],
    ])
    const faucet = pick(
      6,
      'faucet',
      '淋浴龙头|洗い場側水栓',
      [
        ['WM', '墙出镀铬|壁出しメッキ', 0, 'i130-0'],
        ['GH', '白色联动按键|リンクプッシュ白', table ? null : 143, 'i130-2'],
        ['GB', '黑色联动按键|リンクプッシュ黒', table ? null : 143, 'i130-3'],
        ['TM', '一键式带调流阀|ワンタッチ・調節弁あり', table ? 152 : 141, table ? 'i130-10' : 'i130-6'],
        ['TA', '一键式无调流阀|ワンタッチ・弁なし', table ? null : 130, 'i130-9'],
        ['CM', '平板龙头|フラット水栓', 44, 'i130-5'],
        [
          'OH',
          '顶喷专用|オーバーヘッド用',
          counter === 'N' && !lowSize && !low && !beam ? 393 : null,
          'i130-8',
        ],
        ['KM', '缸淋共用|浴槽・洗い場兼用', table ? null : 1, 'i130-4'],
      ],
      'WM',
      '龙头显示含基础花洒的差价，升级花洒另计。|水栓は対応シャワー込。変更分は別途加算。',
    )
    const overhead = faucet === 'OH',
      link = faucet.startsWith('G'),
      touch = faucet.startsWith('T')
    const chrome = ['M', '镀铬|メッキ', 0, 'i131-0']
    const silk = [
      'R',
      '丝雾止水|シルクベール止水',
      faucet === 'WM' || faucet === 'CM' ? 44 : 22,
      faucet === 'GB' ? 'i131-2' : 'i131-3',
    ]
    const wide = ['T', '宽幅止水|ワイド止水', link ? 11 : 22, 'i131-4']
    pick(
      6,
      'shower',
      '花洒|シャワー',
      overhead
        ? [['H', '顶喷套装|オーバーヘッド', 0, 'i131-7']]
        : touch
          ? [
              ['C', '舒适波浪|コンフォートウエーブ', 0, 'i131-5'],
              ['B', '舒适波浪止水|コンフォートウエーブ止水', 17, 'i131-6'],
            ]
          : faucet === 'KM'
            ? [chrome]
            : faucet === 'WM'
              ? [chrome, ['U', '镀铬止水|メッキ止水', 22, 'i131-1'], silk]
              : [chrome, silk, wide],
    )
    const bathTap = pick(6, 'bathTap', '浴缸龙头|浴槽側水栓', [
      zero,
      [
        'Y',
        '墙出镀铬|壁出しメッキ',
        tub === 'Z' || faucet === 'KM' || (overhead && double) ? null : 55,
        'i132-2',
      ],
      [
        'J',
        '自动定量|自動計量',
        tub === 'Z' || faucet === 'KM' || (overhead && double) ? null : 94,
        'i132-3',
      ],
      [
        'S',
        '单把手|シングルレバー',
        jet === '4' || faucet === 'KM' || overhead || region === 'G' ? null : 35,
        'i132-4',
      ],
    ])
    if (region === 'K' && bathTap === 'S' && lid !== 'Z')
      issues.push('P.131 寒冷地区单把手龙头配保温盖时，出水管须朝洗浴区，避免浴盖碰到泄水栓。|P.131 寒冷地仕様ではフタと水抜き栓の干渉を避け、吐水パイプを洗い場側に向けてください。')
    const barPrice =
      table || touch || overhead || faucet === 'KM' ? null : [90, 84, 79, 81][col] + (link ? 5 : 0)
    const support = pick(7, 'support', '扶手置物架|サポートバー＆シェルフ', [
      zero,
      [
        'full',
        '含浴缸侧扶手|浴槽側あり',
        barPrice === null ? null : barPrice + 22,
        'i129-4',
        '',
        link ? 'A' : 'N',
      ],
      ['short', '不含浴缸侧扶手|浴槽側なし', barPrice, 'i129-4', '', link ? 'B' : 'O'],
    ])
    if (support !== 'Z') pick(7, 'supportColor', '扶手饰面|サポートバー色', finish, sel.counterColor)
    const shelf = pick(
      7,
      'shelf',
      '收纳架|収納',
      [
        ['J', '磁吸架|マグネット', 0, 'i129-5'],
        ['A', '装饰长架|スタイル', table || overhead || faucet === 'KM' ? null : 10, 'i129-7'],
        ['T', '随手架|手元収納', table || overhead ? null : -7, 'i129-0'],
        ['Y', '白色侧架|サイド白', table ? null : -9, 'i129-2'],
        ['N', '透明侧架|サイドクリア', table ? null : -7, 'i129-1'],
      ]
        .map((row) => (support === 'Z' ? row : [...row, '已含扶手置物架|サポートバー選択済み']))
        .concat([['Z', '不另配收纳架|なし', -14]]),
    )
    if (shelf === 'A') pick(7, 'shelfColor', '置物架颜色|シェルフ色', finish)
    pick(7, 'towel', '毛巾杆 W400|タオル掛け W400', [
      zero,
      ['M', '金属|メタル', 5, 'i129-6'],
      ['S', '不锈钢|ステンレス', 15, 'i129-3'],
    ])
    const noRail = 'ST'.includes(height) || overhead || frontBeam
    const mirrors = [
      ['S', '纤长镜|スリムロング', 5, [0, 13, 53]],
      ['C', '小镜|コンパクト', 3, [-6, 8, 39]],
      ['M', '方镜|スクエア', 4, [11, 24, 72]],
      ['H', '高长镜|ハイロング', 6, table ? (large ? [22, 38, 104] : [19, 32, 98]) : [5, 32, 98]],
      ['W', '横宽镜|ワイド', 0, [[68, 78, 54, 108][col], [97, 103, 76, 131][col], [221, 235, 202, 263][col]]],
      ['K', '圆角镜|カドマル', 1, [31, 44]],
      ['Z', '无镜|ミラーなし', null, [-16]],
    ]
    const mirror = pick(
      8,
      'mirror',
      '浴镜|ミラー',
      mirrors.map(([id, l, i, [k]]) => [
        id,
        l,
        id !== 'Z' && (overhead || (frontBeam && 'SHKW'.includes(id)) || (noRail && id === 'W')) ? null : k,
        i === null ? null : 'i133-' + i,
      ]),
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
    const rail = mirror === 'W' && coating === 'A' ? 33 : 17
    pick(8, 'rail', '花洒滑杆|スライドバー', [
      ['Z', '无|なし', mirror === 'W' ? null : 0],
      ['M', '金属|メタル', noRail ? null : rail, 'i132-0'],
      ['B', '黑色|ブラック', noRail ? null : rail, 'i132-1'],
    ])
    const wallLamp = !overhead && mirror !== 'H' && !(low && 'SK'.includes(mirror))
    const line = [321, 317, 288, 296][col]
    pick(9, 'light', 'LED 照明|LED 照明', [
      ['T', '吸顶暖光|天井付け', overhead || frontBeam ? null : 0, 'i134-4'],
      ['P', '单壁灯|壁付け1灯', wallLamp && ![0, 1, 3].includes(idx) ? -4 : null, 'i134-5'],
      ['K', '双壁灯|壁付け2灯', wallLamp ? 13 : null, 'i134-5'],
      ...[
        ['EJ', 3, 36],
        ['BI', 3, 36],
        ['VA', 3, 197],
        ['DG', 4, 55],
        ['CF', 4, 55],
        ['WH', 4, 227],
        ['LM', 0, line],
      ].flatMap(([ids, n, k], j) =>
        [...ids].map((id, i) => {
          const temp = j >= 6 ? 2 : j % 3
          const label =
            (n ? n + ' 盏筒灯' : '线灯') +
            ' · ' +
            ['暖光', '昼白', '调光调色'][temp] +
            ' / ' +
            (i ? '黑' : '白') +
            '|' +
            (n ? n + '灯' : 'ライン') +
            ' · ' +
            ['電球色', '昼白色', '調光調色'][temp] +
            ' / ' +
            (i ? '黒' : '白')
          return [id, label, beam ? null : k, 'i134-' + (n ? 9 + i + (temp === 1 ? 2 : 0) : 2)]
        }),
      ),
    ])
    const fan = pick(10, 'fan', '换气与干燥暖房|換気・乾燥暖房', [
      ...ventilation.map((r) => (beam && 'RS'.includes(r[0]) ? [...r, '避梁不可用|梁欠き不可'] : r)),
      ['Z', '无换气扇|なし', -9],
    ])
    if (!'EZ'.includes(fan))
      pick(10, 'cutout', '顶面预开孔|換気機器用天井穴加工', [
        ['A', '预开孔|あり', sideBeam || (frontBeam && idx === 6 && !'ABCDFV'.includes(fan)) ? null : 0],
        ['Z', '现场开孔|なし'],
      ])
    const hanger = !(
      (!cross && shift !== 'Z' && 'AB'.includes(door)) ||
      'ABCDEFVZ'.includes(fan) ||
      sel.light === 'T' ||
      'CDLMNO'.includes(door) ||
      low ||
      '12'.includes(height) ||
      overhead
    )
    const pipe = '27'.includes(height) ? null : idx === 3 ? 10 : idx === 6 ? 7 : 8
    pick(
      10,
      'hanger',
      '晾衣系统|物干しバー',
      [
        zero,
        ['W', '白色晾杆|パイプ白', pipe, 'i138-5'],
        ['M', '金属晾杆|パイプメタル', pipe, 'i138-6'],
        ['N', '黑轨含连接杆|黒・連結あり', hanger ? 121 : null, 'i138-0'],
        ['O', '黑轨无连接杆|黒・連結なし', hanger ? 99 : null, 'i138-3'],
        ['B', '白轨含连接杆|白・連結あり', hanger ? 121 : null, 'i138-1'],
        ['A', '白轨无连接杆|白・連結なし', hanger ? 99 : null, 'i138-4'],
      ],
      'Z',
      '轨道款需干燥暖房或除湿、非吸顶灯、非平开门且无顶喷和避梁。|レールは乾燥機等が必要。天井付け照明・開戸・低壁・梁・オーバーヘッド不可。',
    )
    pick(10, 'tv', '浴室电视|浴室テレビ', [
      zero,
      ['A', '24 英寸日本地面数字电视|24型地デジ', mirror === 'W' ? null : 407, 'i139-0', mirror === 'W' ? '横宽镜不可搭配浴室电视|ワイドミラーとの併用不可' : ''],
    ], 'Z', '横宽镜不可搭配浴室电视（P.138）。|ワイドミラーとの併用不可（P.138）。')

    const bars = [
      ...[400, 600, 800].flatMap((w, i) => [
        ['S' + w, 'I 型支撑杆 W' + w + '|I型サポートバー W' + w, 20 + i * 2, 'i140-0'],
        ['I' + w, '象牙白握杆 W' + w + '|アイボリー W' + w, 18 + i * 2, 'i140-5'],
        ['M' + w, '金属握杆 W' + w + '|メタル W' + w, 20 + i * 2, 'i140-6'],
      ]),
      ['LI', 'L 型象牙白 600 × 600|L型アイボリー', 33, 'i140-8'],
      ['LM', 'L 型金属 600 × 600|L型メタル', 35, 'i140-7'],
    ]
    pick(
      11,
      'bathBar',
      '浴缸侧扶手|浴槽横',
      [zero, ...bars.map((row) => (support === 'full' ? [...row, '已含浴缸侧扶手|浴槽側あり'] : row))],
      'Z',
      '按预装价估算。扶手位置、长度及墙内加固须按 P.140–142 复核。|先付け概算。位置・長さ・補強は P.140–142 参照。',
    )
    pick(11, 'frontBar', '正面扶手|正面壁', [
      zero,
      ...bars.slice(0, 9).map((row) => (support !== 'Z' ? [...row, '已有置物扶手|サポートバーあり'] : row)),
      [
        'FULL',
        '后装全长扶手|後付けフルサポートバー',
        support !== 'Z' || faucet === 'KM' ? null : [63, 61, 59, 59][col],
        'i140-4',
      ],
    ])
    const win = pick(
      12,
      'window',
      '窗体|窓',
      [
        zero,
        ['big', '大窗 1430 × 905|ワイド大窓', beam ? null : 330, 'windowGeneric', '', ''],
        ['small', '小窗 980 × 905|ワイド小窓', beam ? null : 275, 'windowGeneric', '', ''],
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
      pick(12, 'grid', '窗格栅|面格子', [zero, ['A', '含格栅|面格子あり', 110, 'i144-3']])
      pick(12, 'blind', '百叶|ブラインド', [
        zero,
        [big ? 'BA17-16HZZZZNNN' : 'BA17-12HZZZZNNN', '配套百叶|専用ブラインド', big ? 55 : 50, 'i144-1'],
      ])
    }
    const frame = pick(12, 'frame', '窗连接框|窓接続枠', [
      zero,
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
        ['E6', 1631, 1540, 48],
      ]
        .filter(([id]) => win === 'Z' || (big ? ['A6', 'B6', 'C6', 'E6'] : ['A1', 'C1', 'D1']).includes(id))
        .map(([id, w, h, k]) => {
          const grout = 'AB'.includes(id[0]),
            dim = w + ' × ' + h + ' · D' + { A: 200, B: 350, C: 200, D: 250, E: 350 }[id[0]]
          return [
            id,
            dim + (grout ? ' 填缝|' : ' 密封|') + dim + (grout ? ' 目地材' : ' シーリング'),
            k,
            'i145-0',
          ]
        }),
    ])
    if (frame !== 'Z') {
      pick(12, 'frameColor', '连接框颜色|接続枠色', [
        ['W', '白色|ホワイト', 0, 'windowFrameW'],
        ['D', '深灰|ダークグレー', frame.startsWith('D') ? null : 0, 'windowFrameD'],
        ['S', '灰银|グレージュシルバー', frame.startsWith('D') ? null : 0, 'windowFrameS'],
      ])
      if (win === 'Z')
        pick(12, 'extraFrame', '第二套同规格连接框|同じ接続枠を追加', [
          zero,
          [frame, '追加一套|追加1組', groups.find((g) => g.key === 'frame').pick.price / 1000],
        ])
    }
    // P.124 and P.147. Jet baths require the H adapter before the extension pipe.
    const reheat = pick(13, 'reheat', '追焚接头|追い焚きアダプター', [
      ['Z', '不选|なし', jets ? null : 0],
      ['T', '单接头|単体', jets ? null : 12],
      ['A', '微气泡接头|マイクロバブル単体', jets ? null : 12],
      ['H', '带管接头|配管付き', 20],
      ['J', '微气泡带管|マイクロバブル配管付き', jets ? null : 20],
      ['U', '延长型带管|配管付き延長', double ? null : 31],
      ['W', '微气泡延长型|マイクロバブル延長', double ? null : 31],
      ['G', '仅开孔|穴加工のみ', jets ? null : 3],
    ])
    if ('AJW'.includes(reheat))
      issues.push('微气泡规格另需兼容热水器和配管。|マイクロバブルには別途対応給湯器・配管が必要です。')
    if (double && reheat === 'H')
      pick(13, 'extension', '追焚延长管|延長配管', [
        ['Z', '不延长|なし', jets ? null : 0],
        idx < 2 ? ['L', '2000 mm', 33] : ['E', '1500 mm', 33],
      ])
    const single = bathTap === 'S',
      taps = single ? 1 : bathTap === 'Z' ? 0 : 2
    const mustH = overhead || (region === 'G' && faucet === 'KM')
    const mustW = region === 'G' && !mustH
    pick(13, 'pipes', '给水与热水管|給水給湯配管', [
      ['T', '地面立管|床立ち上げ', mustH || mustW ? null : (double ? [4, 9, 36] : [0, 6, 21])[taps]],
      ['G', '地面立管延长型|床立ち上げ延長', !double || mustH || mustW ? null : [35, 40, 67][taps]],
      ['W', '墙出弯头|壁出しエルボ', single || mustH ? null : [-25, -21, -17, -19][col] + (taps ? 13 : 0)],
      [
        'H',
        '墙出带管|壁出し配管付き',
        single || mustW || (double && taps) ? null : [-6, -2, 2, 0][col] + (taps ? 32 : 0),
      ],
    ])
    pick(13, 'drainPipe', '排水管|排水管', [
      zero,
      ['BC47-U5NNNNN', 'VU50 · 2 m', 3],
      ['BC48-P5NNNNN', 'VP50 · 2 m', 3],
    ])
    pick(13, 'cap', '外墙风帽|ベントキャップ', [
      zero,
      ['BA23-BANNNTNNZNN', '带防火阀|防火ダンパー付', 15],
      ['BA23-BNNNNTNNZNN', '普通型|防火ダンパーなし', 9],
    ])
    multi(
      13,
      'parts',
      '安装配件 · 可多选|取付部材・複数可',
      [
        ['BA23-YDNNNTNNZNN', '风管套件|ダクトパイプセット', 13],
        ['BA23-BGNNNBNNZWN', '排气格栅|排気グリル', 9],
        ['BA23-ADNNNTNNZNN', '铝风管|アルミダクト', 16],
        ['BA23-BCNNNPNNNN', '除湿风管交叉件|除湿ファン用ダクト交差部材', 'RS'.includes(fan) ? 20 : null],
        ['BA43-KKNNNNN', '排水管固定件|排水管固定部品', 3],
        ['BA32-KKNNNNN', '柔性排水管|フレキシブル排水管', 4, 'i147-0'],
        ['BA44-KKNNNNN', '既有管线避让架|既設配管避け架台', '17'.includes(sel.legs) ? null : 7],
        [
          'BA39-KKNNNNN',
          '隔冷片 × ' + (idx < 2 ? 2 : 1) + '|冷気止めシート × ' + (idx < 2 ? 2 : 1),
          idx < 2 ? 10 : 5,
        ],
        ['BC46-BSNNNNN', 'H60 混凝土块 × 3|H60 ブロック3個', 3],
        ['BC46-BLNNNNN', 'H150 混凝土块 × 2|H150 ブロック2個', 4],
        ['BC52-KKNNNNN', '混凝土胶|コンクリートボンド', 2],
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
      if (photo.id === 'PLAN14')
        issues.push(
          'P.42 的接头符号与合计不符，按 P.147 加 20,000 日元，与方案合计一致。|P.42の符号に相違あり。P.147の＋20,000円で合計と一致。',
        )
    }
    if (overhead)
      issues.push(
        'P.129 顶喷标价 393,000 日元。实景 09 按 P.37 的 391,000 日元计，两者均另计配管。|P.129は393,000円、写真09は391,000円。配管は別途。',
      )
    if (plan && plan.size !== sel.size)
      issues.push(
        plan.id + ' · 附件为手册 ' + plan.size + ' 实景及其标价，仅供参考；本报价按 ' + sel.size +
        ' 规格，以报价明细与合计为准。|添付写真・セット価格は掲載サイズ ' + plan.size +
        ' の参考です。見積は ' + sel.size + ' 仕様の明細と合計をご確認ください。',
      )
    if (plan)
      lines.unshift({ step: 0, title: '手册方案|プラン', label: plan.id, code: 'P.' + plan.page, price: 0 })
    else lines.push(...extras)
    if (sel.frontBar !== 'Z' || sel.bathBar !== 'Z')
      issues.push(
        '扶手按预装价估算，安装位置和加固条件须按 P.140–142 复核。|握りバーは先付け概算。位置・補強はP.140–142参照。',
      )
    const basic = prices[size],
      optTotal = lines.reduce((sum, item) => sum + item.price, 0),
      total = basic + optTotal
    const inc = total + Math.round(total * 0.1)
    sel.type = 'SELEVIA'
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
      model: 'SELEVIA ' + sizeCode + ' · ' + region + ' / ' + pan + ' / ' + pos,
      typeLabel: plan?.id || 'SELEVIA',
    }
  }
  return { brand: 'Cleanup', series: 'SELEVIA', edition: '2026.10', steps, plans, prices, build, base }
}
if (typeof module !== 'undefined') module.exports = seleviaCatalog
