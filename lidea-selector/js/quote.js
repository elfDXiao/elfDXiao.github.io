// Lidea, November 2026. All price differences are pre-tax JPY.
function lideaCatalog() {
  const toCny = typeof module === 'undefined' ? selectorCny : require('../../js/selector-money.js')
  const browser = typeof module === 'undefined'
  const { prices, factor, doors, options: o } = browser ? lideaProducts : require('../data/products')
  const plans = browser ? lideaPlans : require('../data/plans')
  const steps = [
    ['尺寸与型号|サイズ・タイプ', [108]],
    ['浴缸与底盘|浴槽・浴槽パン', [113, 114, 115, 135, 137, 109]],
    ['墙板|壁パネル', [110, 111, 127]],
    ['地板与安装|床・据付', [112, 109]],
    ['浴盖与裙板|フロフタ・エプロン', [115, 116, 117]],
    ['吊顶与换气|天井・換気', [117, 118]],
    ['门位与门型|ドア位置・ドア', [109, 119, 120, 121]],
    ['台面与龙头|カウンター・水栓', [122, 123, 126]],
    ['花洒与净水|シャワー・浄水', [124, 125, 126]],
    ['照明与镜子|照明・ミラー', [127, 128]],
    ['收纳与磁吸件|収納・マグネット', [129, 130, 131, 132]],
    ['扶手与影音|握りバー・テレビ', [133, 134]],
    ['管线与追焚|給水・追いだき', [142, 143]],
    ['门窗与梁|額縁・梁', [139, 140, 141, 144]],
    ['保温及其他|保温・オプション', [135, 137, 138, 144, 145]],
  ].map(([name, pages]) => ({ name, pages }))
  const base = (type, size) => prices[type]?.[size]
  const option = (id, label, price = 0, img = null, reason = '', code = id) => ({
    id,
    label,
    price,
    img,
    reason,
    code,
  })
  const off = () => option('off', '不选|なし', 0, null, '', '')
  const invalid = '与当前配置不兼容|現在の仕様では選択不可'
  const wallStart = Date.parse('2026-08-05T00:00:00+09:00'),
    bodyStart = Date.parse('2026-10-07T00:00:00+09:00'),
    end = Date.parse('2027-03-01T00:00:00+09:00')
  const offerPeriod = (now) => ({
    active: now >= wallStart && now < end,
    started: now >= wallStart,
    body: now >= bodyStart && now < end,
  })

  function build(input = {}, extras = [], rate = 0, now = Date.now()) {
    const plan = plans.find((p) => p.id === input.plan)
    if (plan)
      input = {
        ...plan.choices,
        type: plan.type,
        size: plan.size,
        pos: plan.pos,
        region: input.cold ? 'C' : 'H',
        campaign: input.campaign,
        excluded: input.excluded,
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
    const add = (step, key, title, opt) => group(step, key, title, [off(), opt]) !== 'off'
    const sizes = ['1624', '1620', 'S1818', '1618', '1616', '1318', '1316', '1216', 'S1216']
    const size = group(
      0,
      'size',
      '独栋住宅 · 浴室内尺寸|戸建用・浴室内寸',
      sizes.map((id) => option(id, o.size[id].inner_mm.join(' × ') + ' mm', 0, o.size[id].img)),
      '1616',
    )
    const labels = {
      H: 'Body Hug 环抱式花洒|ボディハグシャワー',
      B: '智能扶手与金属架|スマートエスコートバー',
      M: '全落式滑杆与净水花洒|フルフォールスライドバー',
      C: '简约基础款|シンプルタイプ',
    }
    const type = group(
      0,
      'type',
      '型号|タイプ',
      Object.entries(labels).map(([id, label]) => ({
        ...option(id, label, 0, o.type[id].img, base(id, size) ? '' : '此尺寸仅 M / C 型|M・Cタイプのみ'),
        basePrice: base(id, size),
      })),
      'M',
      '照片为1616代表效果，墙色已从标准规格变更。|写真は1616の参考例、標準仕様から壁色を変更。',
    )
    const H = type === 'H',
      B = type === 'B',
      M = type === 'M',
      C = type === 'C',
      max = size === '1624',
      moduleSize = size === 'S1818',
      mini = size.endsWith('1216'),
      small = mini || size.startsWith('13'),
      large = max || moduleSize || ['1620', '1618'].includes(size)
    const cold =
      group(0, 'region', '地区|地域', [
        option('H', '一般地区|一般地'),
        option('C', '寒冷地区|寒冷地', 5000),
      ]) === 'C'
    const ids = (cat) => Object.keys(o[cat])
    function amount(v) {
      if (v == null || typeof v === 'number') return v
      const key = Object.keys(v).find(
        (k) =>
          k === '全サイズ' ||
          k.split('/').includes(size) ||
          k === '□□' + size.slice(-2) ||
          (/^[HBMC]+$/.test(k) && k.includes(type)),
      )
      return key ? amount(v[key]) : null
    }
    function row(cat, id, override, reason = '', code = id) {
      const item = o[cat][id]
      const v =
        override === undefined
          ? amount(
              (cold ? (item.coldPriceByType ?? item.coldPriceDiff) : null) ??
                item.priceByType ??
                item.pricesBySize ??
                item.priceDiff ??
                item.price,
            )
          : override
      return option(id, item.label, v ?? 0, item.img, reason || (v == null ? invalid : ''), code)
    }
    const rows = (cat, list) => list.split(' ').map((id) => row(cat, id))
    const alias = (cat, prefix, id, ...args) => ({ ...row(cat, prefix + id, ...args), code: id, id })
    const bath = (...args) => row('bathtub', ...args)
    const shape = group(
      1,
      'shape',
      '浴缸形状|浴槽形状',
      ids('bathtub_shape').map((id) =>
        row('bathtub_shape', id, 0, o.bathtub_shape[id].sizes.includes(size) ? '' : invalid, ''),
      ),
      max || size === '1620' ? 'WD' : 'MN',
    )
    const wide = ['MW', 'WD'].includes(shape)
    const prefix = { MW: 'S', WD: 'E', MN: 'T', EB: 'D', SL: 'C', L16: 'P', L12: 'M' }[shape]
    const colors = shape === 'MW' ? '678' : shape === 'MN' && !small ? '678RTSWUVABCD' : 'RTSWUVABCD'
    const material = group(
      1,
      'material',
      '材质与颜色|浴槽材質・カラー',
      [...colors].map((s) => ({
        ...bath((shape === 'MW' ? 'S' : 'T') + s),
        code: prefix + s,
        id: prefix + s,
      })),
      prefix + (shape === 'MW' ? '6' : 'A'),
    )
    const clean = add(
      1,
      'clean',
      '自动清洗|おそうじ浴槽',
      row(
        'osouji',
        'K55',
        199000,
        cold || !(shape === 'MW' || (shape === 'MN' && !small) || shape === 'SL')
          ? '一般地区指定浴缸可选|一般地・対応浴槽のみ'
          : '',
      ),
    )
    const jet = group(1, 'jet', '水流按摩与余水利用|アクアジェット・ふろ水利用', [
      off(),
      ...['K14', 'K20', 'K13'].map((id) =>
        row(
          'aqua_jet',
          id,
          undefined,
          clean ||
            (id === 'K13'
              ? cold
              : shape === 'L12' || (id === 'K20' && (small || ['EB', 'L16'].includes(shape))))
            ? invalid
            : '',
        ),
      ),
    ])
    const pan =
      group(
        1,
        'pan',
        '浴缸底盘|浴槽パン',
        [
          row('bathtub_pan', 'S', 0, clean || jet !== 'off' ? '当前设备需要底盘|浴槽パンが必要' : ''),
          row('bathtub_pan', 'W', clean ? 0 : 105000),
        ],
        clean || jet !== 'off' ? 'W' : 'S',
        clean ? '自动清洗已含底盘。|おそうじ浴槽選択時はパン差額なし。' : '',
      ) === 'W'
    const quartz = /[678]$/.test(material)
    group(
      1,
      'drain',
      '排水栓|排水栓',
      clean
        ? [alias('bathtub', 'DRAIN', '5', 0)]
        : [
            alias('bathtub', 'DRAIN', '3'),
            alias('bathtub', 'DRAIN', '1', C ? 0 : -15000, quartz ? invalid : ''),
          ],
      C && !quartz ? '1' : '3',
    )
    // P.115: the illustrated handle shape depends on the selected bathtub, not just finish.
    const barImageKind = shape === 'MW' || (shape === 'MN' && !small) ? 'minamoLarge'
      : shape === 'WD' ? 'wide' : shape === 'SL' ? 'straight' : 'curved'
    group(
      1,
      'bar',
      '浴缸内扶手|浴槽内握りバー',
      [
        { ...alias('bathtub', 'BAR', '1'), img: 'img/handbook/tub-bar-1-' + barImageKind + '.jpg' },
        { ...alias('bathtub', 'BAR', '2', wide || mini || (shape === 'MN' && !small) ? 37000 : 27000), img: 'img/handbook/tub-bar-2-' + barImageKind + '.jpg' },
        alias('bathtub', 'BAR', 'N'),
      ],
      mini ? 'N' : '1',
    )
    const rest =
      group(1, 'headrest', '头枕|ヘッドレスト', [
        off(),
        ...['A34', 'A35'].map((id) =>
          bath(id, 30000, shape === 'L16' ? '' : '仅 1600 长浴缸|1600ロング浴槽のみ'),
        ),
      ]) !== 'off'

    // P.111 — only printed panel pairs have an order code.
    const layout = group(
      2,
      'layout',
      '铺贴方式|張り方',
      [
        option('0', '四面同色|全面張り'),
        option('1', 'B 面跳色 · 器具侧|アクセント B面'),
        option('2', 'C 面跳色 · 浴缸侧|アクセント C面'),
      ],
      '1',
    )
    const full = layout === '0',
      patterns = o.wall_design
    const wallPrices = {
      プレミアムⅡ: [130000, 90000, 30000],
      プレミアムⅠ: [90000, 70000, 10000],
      ハイ: [60000, 60000, 0],
      ベーシック: [-10000],
    }
    const grade = { プレミアムⅡ: '尊享 Ⅱ', プレミアムⅠ: '尊享 Ⅰ', ハイ: '高级', ベーシック: '基础' }
    const wallPrice = (id, bg) => wallPrices[patterns[id].cl][bg === 'full' ? 0 : bg === 'LE301' ? 2 : 1]
    const wall = group(
      2,
      'wall',
      full ? '墙板花色|壁柄' : '主墙花色|アクセント柄',
      Object.entries(patterns)
        .filter(([, p]) => full || p.cols.LE301)
        .map(([id, p]) => {
          const bg = full
            ? 'full'
            : input.surround !== 'full' && p.cols[input.surround]
              ? input.surround
              : 'LE301'
          const [label, ja] = p.label.split('|')
          return option(
            id,
            label + ' · ' + grade[p.cl] + '|' + ja + ' · ' + p.cl,
            wallPrice(id, bg),
            p.img,
            '',
            id + ' · ' + p.cols[bg],
          )
        }),
      'HN301',
      '卡片价格已包含周边墙板。升级优惠须另行选择，照明差价另计。|ベース込み。割引は別途選択。照明差額は対象外。',
    )
    const panel = patterns[wall]
    const surround = full
      ? 'full'
      : group(
          2,
          'surround',
          '周边墙板|ベースパネル',
          Object.keys(panel.cols)
            .filter((k) => k !== 'full')
            .map((id) => {
              const p = patterns[id]
              return option(
                id,
                p.label.split('|')[0] + ' · ' + grade[p.cl] + '|' + p.label.split('|')[1] + ' · ' + p.cl,
                0,
                p.img,
                '',
                id + ' · ' + panel.cols[id],
              )
            }),
          'LE301',
        )
    const wallCost = wallPrice(wall, surround)
    const limited = panel.limited.includes(surround)
    if (limited)
      issues.push(
        '此墙板组合有照明要求，已按第 10 步计入相应差价。|照明限定壁パネル。照明差額はステップ10に反映。',
      )
    group(3, 'floor', '地板|床', rows('floor', '1E 1C 1A 1F 1D 1B 2E 2C 2A'), C ? '2E' : '1E')
    const mount = group(3, 'mount', '下部安装|下部据付', rows('kudai', 'B W A C 7 4 6 R S T'))
    const thermo =
      group(
        4,
        'thermo',
        '保温|サーモバスS',
        [alias('bathtub', 'SB_', 'A'), alias('bathtub', 'SB_', 'B', undefined, clean ? invalid : '')],
        C && !clean ? 'B' : 'A',
      ) === 'A'
    const lid = group(
      4,
      'lid',
      '浴缸盖|フロフタ',
      thermo
        ? [
            alias('bathtub', 'FT_', 'D'),
            alias('bathtub', 'FT_', 'F', wide ? 9000 : 6000, clean || mini ? invalid : ''),
            alias('bathtub', 'FT_', 'H', 40000, clean || wide || moduleSize || shape === 'SL' ? invalid : ''),
          ]
        : [bath('MAKI1', 0, '', '1')],
    )
    const hook = group(
      4,
      'hook',
      '浴盖挂钩|フロフタフック',
      thermo
        ? [...'HGFEKLM'].map((id) =>
            alias(
              'bathtub',
              'FK_',
              id,
              undefined,
              (rest && !'FE'.includes(id)) || (lid === 'H' && id !== 'E') ? invalid : '',
            ),
          )
        : [off(), bath('MAKIB', 3500, max ? invalid : '', 'B')],
    )
    group(
      4,
      'apron',
      '裙板|エプロン',
      [...'127BCD'].map((id) =>
        alias('bathtub', 'EP', id, 0, 'BCD'.includes(id) && !['MN', 'MW'].includes(shape) ? invalid : ''),
      ),
    )
    const ceiling = group(
      5,
      'ceiling',
      '吊顶与壁高|天井・壁高',
      ids('ceiling').map((id) =>
        row(
          'ceiling',
          id,
          undefined,
          id.endsWith('9') && shape === 'MW' && ['E', 'F'].includes(hook) ? invalid : '',
        ),
      ),
    )
    const h = ceiling[1] === '9' ? 1900 : ceiling[1] === '0' ? 2000 : 2200
    const fan = group(
      5,
      'fan',
      '换气设备|換気設備',
      [...'MUPQRTDEFGN'].map((id) => row('fan', id, undefined, max && 'PQFG'.includes(id) ? invalid : '')),
    )
    const dryer = 'PQRTFG'.includes(fan)
    group(
      5,
      'pole',
      '晾衣杆|ランドリーパイプ',
      dryer ? [row('fan', 'A07', 0), row('fan', 'A31', 4000)] : [off(), ...rows('fan', 'A07 A31')],
    )
    add(
      5,
      'heater',
      '洗面室暖风机|洗面室暖房機',
      row('fan', 'K58', 93700, 'QT'.includes(fan) ? '' : '需 Q 或 T 型换气设备|Q・T専用'),
    )

    // P.121. Each shift block covers seven door classes. Cells 1 and 2 carry extra restrictions.
    const doorClasses = [
      'KE4 KO4 KE5 KE6',
      'KE1 KO1 KE2 KE3 SA4 SA5',
      'J4 K4 J5',
      'J1 K1 L1 M1 J2',
      'F1',
      'FE',
      'R7',
    ].map((s) => s.split(' '))
    const long = max || (size === '1620' && !wide)
    const doorHeight = (id) =>
      ['KE3', 'KE6'].includes(id) ? 1800 : ['KE2', 'KE5', 'SA5', 'J2', 'J5'].includes(id) ? 1900 : 2000
    function cell(at, id) {
      const col = doorClasses.findIndex((list) => list.includes(id))
      const index =
        at[1] === 'C'
          ? !small
            ? 3
            : size.startsWith('13')
              ? 4
              : mini && size === '1216'
                ? 5
                : 6
          : long
            ? 0
            : size.endsWith('16')
              ? 2
              : 1
      return (mount === 'T' && col > 3) || h < doorHeight(id)
        ? 'X'
        : doors[index][7 * ['', 'S', 'N', 'T', 'M'].indexOf(at.slice(2)) + col]
    }
    const doorIds = doorClasses.flat()
    const pos = group(
      6,
      'pos',
      '门位|ドア位置',
      ids('door_position').map((id) =>
        row('door_position', id, undefined, doorIds.some((x) => cell(id, x) !== 'X') ? '' : invalid),
      ),
    )
    const door = group(
      6,
      'door',
      '门型|ドア',
      doorIds.map((id) =>
        row(
          'door',
          id,
          undefined,
          cell(pos, id) === 'X' ? '请核对门位、安装方式和壁高|位置・据付・壁高を確認' : '',
          id.replace('KE', 'ケ').replace('KO', 'コ').replace('SA', 'サ'),
        ),
      ),
      'KE1',
    )
    const swing = /^[JKLM]\d/.test(door)
    const glass = ['L1', 'M1'].includes(door)
    const narrowDoor = doorClasses[0].includes(door) || doorClasses[2].includes(door) || door.startsWith('SA')
    group(
      6,
      'finish',
      '门框颜色|ドアカラー',
      [...'423'].map((id) => alias('door', 'DC', id)),
    )
    if (swing)
      group(
        6,
        'handle',
        '把手|ハンドル',
        [alias('door', 'HD_', 'D', 0, glass ? invalid : ''), alias('door', 'HD_', 'E', glass ? 0 : 15000)],
        glass ? 'E' : 'D',
      )
    add(6, 'doorBar', '门外毛巾杆|ドア外タオル掛', row('door', 'A60', narrowDoor ? 8800 : 9000))
    add(6, 'vent', '开闭换气口|開閉式換気口', row('door', 'S51'))
    const partition = group(6, 'partition', '固定窗隔断|間仕切りユニット', [
      off(),
      ...['F27', 'F40', 'F35', 'F41', 'F37'].map((id, i) => {
        const ok =
          swing &&
          !narrowDoor &&
          doorHeight(door) === 2000 &&
          pos.length === 2 &&
          (pos[1] === 'C' ? size.startsWith('16') || (i < 2 && size !== 'S1216') : i < 2 && long)
        return row(
          'door',
          id,
          undefined,
          ok ? '' : '需适配门位和 800 × 2000 平开门|800×2000開き戸・対応位置のみ',
        )
      }),
    ], 'off', '银色隔断图为手册代表照，黑色隔断仅提供原厂色样（无对应实景）。|シルバーは参考写真、ブラックは色見本（該当写真なし）。')
    const faucet = group(
      7,
      'faucet',
      '洗浴区龙头|洗い場側水栓',
      ids('faucet')
        .slice(0, 9)
        .map((id) =>
          row(
            'faucet',
            id,
            undefined,
            (id.startsWith('H') && (h === 1900 || cell(pos, door).includes('2'))) ||
              (id === 'S5' && lid === 'H')
              ? invalid
              : '',
          ),
        ),
      H ? 'D4' : C ? 'QQ' : 'R1',
    )
    const system = faucet.startsWith('H'),
      black = ['H4', 'D5'].includes(faucet),
      combo = faucet === 'S5'
    if (H)
      group(
        7,
        'hug',
        '环抱式花洒|ボディハグシャワー',
        (system ? ['N'] : faucet === 'R1' ? ['A'] : faucet === 'D4' ? ['A', 'B'] : ['B']).map((id) =>
          alias('faucet', 'BDY_', id),
        ),
      )
    const tubTap =
      group(
        7,
        'tubTap',
        '浴缸龙头|浴槽側水栓',
        ['NN', 'BP', 'BQ', 'BR', 'BT'].map((id) =>
          row('faucet', id, undefined, id !== 'NN' && (combo || lid === 'H') ? invalid : ''),
        ),
      ) !== 'NN'
    multi(7, 'guard', '隔热罩|取付脚断熱カバー', [
      row('faucet', 'A80', 980, ['D4', 'D5', 'H3', 'H4', 'QQ', 'S5'].includes(faucet) ? '' : invalid),
      row('faucet', 'A81', 980, tubTap ? '' : invalid),
    ])
    const counter = group(
      7,
      'counter',
      '台面|カウンター',
      ['XU', 'XV', 'VM', 'NN', 'NY'].map((id) =>
        row(
          'counter',
          id,
          undefined,
          (id.startsWith('X') && system) ||
            (id === 'VM' && tubTap && shape === 'EB') ||
            (combo && id === 'NY')
            ? invalid
            : '',
        ),
      ),
      C || system ? 'NN' : 'XU',
    )
    if (max || moduleSize)
      group(
        7,
        'upper',
        '上层台面|アッパーカウンター',
        ['1', '2'].map((id) => ({ ...alias('counter', 'AC', id), img: 'img/handbook/upper-' + id + '-' + size + '.jpg' })),
      )
    const key = black ? 'BlackFaucet' : system ? 'ShowerSystem' : 'ThermoMetal/WideLever'
    const head = group(
      8,
      'head',
      '手持花洒|シャワーヘッド',
      ids('shower_head').map((id) =>
        row('shower_head', id, o.shower_head[id].priceByType[key]?.[type] ?? null),
      ),
      black ? 'AD' : system ? 'EB' : H ? 'EF' : C ? 'CF' : 'FF',
    )
    const filterOK =
      !moduleSize &&
      !black &&
      !combo &&
      !['DH', 'KH'].includes(head) &&
      counter !== 'VM' &&
      !(shape === 'EB' && tubTap)
    const filter =
      !H &&
      group(
        8,
        'filter',
        '润泽净水|うるつや浄水',
        [
          row(
            'urutuya',
            'A',
            undefined,
            filterOK ? '' : '需兼容尺寸、台面、龙头及花洒|対応サイズ・水栓・シャワーのみ',
          ),
          row('urutuya', 'N'),
        ],
        C || !filterOK ? 'N' : 'A',
      ) === 'A'
    const rails = system
      ? 'SHK_NN'
      : B
        ? filter
          ? 'GE GF'
          : 'GC GD HC HD'
        : H
          ? 'GB GC HB HC PH QH RH PA QA RA'
          : 'DB DC GB GC HB HC JB JC BA AA PH QH RH PA QA RA'
    const rail = group(
      8,
      'rail',
      '花洒挂钩与滑杆|シャワーフック',
      rails.split(' ').map((id) => {
        const values = o.shower_hook[id].priceByType
        const value = B
          ? values[filter ? 'UruAri' : 'UruNashi'].B
          : !system && id === 'GC'
            ? H
              ? -3000
              : M
                ? -3000
                : 25000
            : !system && id === 'HC'
              ? C
                ? null
                : 3000
              : undefined
        const heightBlocked =
          (h === 1900 && (B ? ['GE', 'GC', 'HC'] : ['DB', 'DC', 'GB', 'HB', 'JB']).includes(id)) ||
          (h === 2000 && id === 'DB')
        const blocked =
          !system &&
          (heightBlocked ||
            (black && !['HB', 'HC', 'HD', 'QH', 'QA'].includes(id)) ||
            (filter && !B && !['DB', 'DC', 'GB', 'GC'].includes(id)))
        return row('shower_hook', id, value, blocked ? invalid : '', system ? 'NN' : id)
      }),
      system
        ? 'SHK_NN'
        : B
          ? filter
            ? h === 1900
              ? 'GF'
              : 'GE'
            : black
              ? 'HC'
              : 'GC'
          : H
            ? 'GB'
            : M
              ? 'DB'
              : 'BA',
    )
    if (B) group(8, 'handHook', '手边花洒座|手元シャワーフック', [row('shower_hook', 'B')])
    if (!H) {
      const hosePrices =
        filter || combo
          ? { N: C ? -3000 : 0 }
          : C
            ? { 1: -2000, 2: 0, 5: 500 }
            : moduleSize
              ? { 1: -2000, 2: 0, 4: 0, 5: 500 }
              : { 1: 1000, 2: 3000, 4: 3000, 5: 3500 }
      group(
        8,
        'hose',
        '软管挂钩|ホースフック',
        Object.entries(hosePrices).map(([id, v]) =>
          alias(
            'urutuya',
            id === 'N' ? 'HK_' : 'HK',
            id,
            v,
            black && !['4', '5'].includes(id) ? invalid : '',
          ),
        ),
        black ? '4' : '2',
      )
    }
    const slimCodes = ['YC', 'YH', 'PC', 'YC1', 'YH1', 'PC1']
    const preferred = input.autoLight || input.light || 'EC'
    if (!system && ['EC', 'EH'].includes(preferred)) {
      input = { ...input, light: preferred + (limited ? '_UP' : '') }
      if (limited) sel.autoLight = preferred
    }
    const light = group(
      9,
      'light',
      '主照明|照明',
      ['EC', 'EH', 'EC_UP', 'EH_UP', 'GP', 'RW', ...slimCodes].map((id) => {
        const down = ['GP', 'RW'].includes(id)
        const blocked = (system && !down) || (limited && ['EC', 'EH'].includes(id))
        const v = mini && system && down ? (id === 'GP' ? 48200 : 114200) : undefined
        const item = row(
          'lighting',
          id,
          v,
          blocked ? '请核对墙板或顶喷限制|壁パネル・シャワー仕様を確認' : '',
          id.replace('_UP', '').replace('1', ''),
        )
        if (/^(EC|EH)/.test(id))
          item.label = item.label
            .split('|')
            .map((t) => t + ' × ' + ((large ? 3 : 2) + (id.endsWith('UP') ? 1 : 0)))
            .join('|')
        return item
      }),
      system ? 'GP' : limited ? 'EC_UP' : 'EC',
      limited ? '此墙板需增加照度，墙板优惠不含灯具。|照明限定壁パネル。照明は割引対象外。' : '',
    )
    const wallLamp = slimCodes.includes(light)
    const addLight = limited && wallLamp && (light.endsWith('1') || max)
    if (addLight) group(9, 'addLight', '必配筒灯|追加ダウンライト必須', [row('lighting', 'HP')])
    const windowLayout =
      C &&
      add(
        9,
        'windowLayout',
        '器具侧开窗布局|B面窓開口用変更',
        row(
          'window_frame',
          'B41',
          0,
          cell(pos, door).includes('1') || !['AA', 'BA', 'PH', 'QH', 'RH', 'PA', 'QA', 'RA'].includes(rail)
            ? invalid
            : '',
        ),
      )
    const mirror = group(
      9,
      'mirror',
      '镜子|ミラー',
      (H ? ['NN', 'EA'] : ['NN', 'BA', 'AA', 'AB', 'AD', 'CA', 'CC', 'GA', 'GC']).map((id) => {
        const blocked =
          (windowLayout && id !== 'NN') ||
          (id === 'EA' && !system) ||
          (id === 'BA' && !C) ||
          (id === 'AD' && (h < 2200 || wallLamp)) ||
          (id === 'AB' && ((h === 1900 && (wallLamp || B)) || (B && h === 2000 && wallLamp))) ||
          (id === 'AA' && B && h === 1900 && wallLamp) ||
          (['CA', 'CC'].includes(id) && ['AA', 'BA', 'PA', 'QA', 'RA'].includes(rail)) ||
          (id === 'GC' && moduleSize)
        return row('mirror', id, id === 'EA' ? 10000 : undefined, blocked ? invalid : '')
      }),
      H ? 'NN' : B ? 'CA' : M ? 'AB' : 'BA',
    )
    if (!['NN', 'GA', 'GC'].includes(mirror))
      add(9, 'easyMirror', '易洁镜|キレイ鏡', row('mirror', 'KIREI_C'))

    const side = 'FD GD HD JD KD FT GT HT JT KT'.split(' ')
    const metal = '2G 2T 3G 3T L2 2Q L3 3Q'.split(' ')
    const under = 'AS BS CS DS ES LS MS PS QS RS'.split(' ')
    const both = 'AC BC CC DC EC LC MC PC QC RC'.split(' ')
    const rackIds = B
      ? ['1U', '2U']
      : H
        ? system
          ? metal
          : side
        : [...side, ...(M ? metal : []), ...(moduleSize ? [] : [...under, ...both])]
    const storage = group(
      10,
      'storage',
      '收纳架|収納棚',
      rackIds.map((id) => {
        const blocked =
          (lid === 'H' && id === '2U') ||
          (mirror === 'GC' && (side.includes(id) || metal.includes(id))) ||
          (metal.slice(4).includes(id) &&
            pos[1] === 'C' &&
            (small ? ['F27', 'F40'] : ['F35', 'F41']).includes(partition))
        const v = H
          ? o.storage[id].priceByType[system ? 'H_SS' : 'H_BH']
          : id === 'BS'
            ? M
              ? 0
              : 10000
            : ['DS', 'ES'].includes(id)
              ? M
                ? -10000
                : 0
              : undefined
        return row('storage', id, v, blocked ? invalid : '')
      }),
      B ? '1U' : H ? (system ? '2G' : 'FD') : moduleSize ? (M ? 'FD' : 'HD') : C ? 'CS' : 'AS',
    )
    if (B)
      group(
        10,
        'shelfColor',
        '智能扶手颜色|スマートエスコートバー',
        [...'453'].map((id) => alias('storage', 'SB', id)),
      )
    if (system)
      group(10, 'bathShelf', '浴缸侧金属架|浴槽側収納', [
        off(),
        ...['AA', 'BA'].map((id) =>
          row('storage', id, o.storage[id].priceByType.H_SS, lid === 'H' ? invalid : ''),
        ),
      ])
    const magnets = ids('storage').filter((id) => /^A\d\d$|^M03$/.test(id))
    multi(
      10,
      'magnet',
      '追加磁吸配件 · 多选|追加マグネット・複数可',
      magnets.map((id) => row('storage', id)),
    )
    if (sel.magnet.length)
      group(10, 'secondShelf', '同款再加一件|同じ部材をもう一点', [
        off(),
        ...sel.magnet.map((id) => row('storage', id)),
      ])
    const towel = group(
      11,
      'towel',
      '毛巾架|タオル掛',
      ids('towel').map((id) => row('towel', id)),
      H || B ? 'G' : 'B',
    )
    const packOK =
      !C &&
      !max &&
      !moduleSize &&
      !wide &&
      thermo &&
      !system &&
      !black &&
      !combo &&
      counter.startsWith('X') &&
      !metal.slice(4).includes(storage) &&
      pos.length === 2 &&
      !door.startsWith('SA') &&
      partition === 'off' &&
      !['K', 'L', 'M'].includes(hook) &&
      towel === 'E' &&
      !under.includes(storage) &&
      !both.includes(storage) &&
      (!H || (!tubTap && !/^[PQR]/.test(rail))) &&
      (!M || (h > 1900 && !tubTap && !filter && !['AD', 'AB', 'CC'].includes(mirror))) &&
      ((small && lid !== 'F') || ['F', 'E'].includes(hook)) &&
      sel.bar === (mini ? 'N' : '1') &&
      (!M || ['DB', 'GB', 'DC', 'GC'].includes(rail))
    const pack =
      group(11, 'support', '安全辅助套装|サポートパック', [
        off(),
        ...['B35', 'B37'].map((id) =>
          row(
            'support_pack',
            id,
            o.support_pack[id].priceByType[type + (small ? '13' : '16')] ?? null,
            packOK ? '' : '需毛巾环 E、适配台面和标准扶手等，详见 P.134|タオルリングほかP.134参照',
          ),
        ),
      ]) !== 'off'
    if (pack) {
      // P.134 includes these replacements in the pack price. Preserve the underlying choices for removal.
      for (const key of ['bar', 'hose', ...(M ? ['rail'] : [])]) {
        const g = groups.find((item) => item.key === key)
        if (!g) continue
        const line = lines.find((item) => item.title === g.title)
        const part =
          key === 'bar'
            ? bath('BAR2', 0, '', '2')
            : key === 'rail'
              ? row('shower_hook', 'GC', 0)
              : row('urutuya', 'HK5', 0, '', '5')
        Object.assign(line, { label: part.label, code: part.code, price: 0 })
        g.note = '已选辅助套装，报价按套装配件计费。取消套装后恢复下方选择。|サポートパック構成品を優先。'
      }
      if (H)
        lines.push({
          step: 11,
          title: '套装软管座|パック付属品',
          label: o.urutuya.HK5.label,
          code: '5',
          price: 0,
        })
    }
    if (pack)
      issues.push(
        '辅助套装内的扶手等以 P.134 套装规格为准，已包含替换差价。|サポートパックの構成品はP.134の仕様を優先。',
      )
    multi(
      11,
      'grips',
      '扶手与加固件 · 多选|握りバー・補強',
      ids('grip_bar').map((id) => row('grip_bar', id)),
    )
    const tv = add(
      11,
      'tv',
      '浴室电视|浴室テレビ',
      row('bathroom_tv', 'K56', undefined, ['CA', 'CC'].includes(mirror) ? invalid : ''),
    )
    const sound = add(11, 'sound', '音响|サウンドシステム', row('bathroom_tv', 'K28'))
    if (tv)
      multi(11, 'cables', '连接线|接続コード', [
        row('bathroom_tv', 'K37', undefined, sound ? '' : invalid),
        row('bathroom_tv', 'K57'),
      ])
    const pipes = pan ? ['D', 'E', 'F', 'R', 'NI'] : ['A', 'U', 'B']
    group(
      12,
      'water',
      '给水与热水管线|給水給湯配管',
      pipes.map((id) => {
        const floorPipe = ['R', 'NI'].includes(id)
        const blocked =
          (clean && floorPipe) ||
          (jet === 'K20' && !floorPipe) ||
          (tubTap && system && !['E', 'NI', 'U'].includes(id))
        const item = row(
          'water_pipe',
          id,
          o.water_pipe[id].priceByType[tubTap ? 'WallFaucet' : 'FaucetNone'],
          blocked ? invalid : '',
          { U: 'ウ', E: 'エ', NI: 'ニ' }[id] || id,
        )
        if (tubTap && 'ABDFR'.includes(id)) item.img = 'img/handbook/water-' + id + '-wall.jpg'
        return item
      }),
      jet === 'K20' ? (tubTap ? 'NI' : 'R') : tubTap ? (pan ? 'E' : 'U') : pan ? 'D' : 'A',
    )
    group(
      12,
      'oidaki',
      '追焚加工|追いだき',
      [
        off(),
        ...(pan ? ['4B', '2F', '2G', '4C'] : ['1C', '2A', '2B', '4A']).map((id) =>
          row('oidaki', id, undefined, clean && ['2F', '2G'].includes(id) ? invalid : ''),
        ),
      ],
      plan || (input.oidaki && input.oidaki !== 'off') ? (pan ? '4B' : '1C') : 'off',
    )
    const frame = (id) => row('window_frame', id, undefined, pack && /^F[89]/.test(id) ? invalid : '')
    group(13, 'window', '窗框与露台门框|窓・テラスドア額縁', [
      off(),
      ...ids('window_frame')
        .filter((id) => id[0] === 'F' && id !== 'F11')
        .map(frame),
    ])
    add(13, 'opening', '开口加固|窓開口補強', frame('F11'))
    group(13, 'adapter', '原有窗附件|既設窓部材', [off(), frame('S01'), frame('S02')])
    const doorFrame = group(13, 'doorFrame', '门框|ドア額縁', [off(), ...rows('window_frame', 'S03 S92 S93 S94 S95 S08')])
    const slide = ['F1', 'FE', 'R7'].includes(door)
    // P.141: the decorative surround needs a matching free-size frame.
    multi(13, 'trim', '门套装饰件|化粧額縁', rows('window_frame', 'S96 S97').map((o) => ({
      ...o,
      reason: slide || partition !== 'off' ? invalid
        : o.id === 'S96' && !['S92', 'S93', 'S94', 'S95'].includes(doorFrame)
          ? '请先选自由尺寸门框|フリーサイズドア額縁が必要です' : o.reason,
    })))
    const slope = !wallLamp || addLight || system || dryer
    const shortPos = pos[1] === 'C'
    const slopeC = slope || sound || (!shortPos && pos.length > 2 && slide)
    const slopeB =
      slope ||
      max ||
      (shortPos && (size === 'S1216' || (small && pos.length > 2) || partition !== 'off')) ||
      rail === 'DB' ||
      mirror === 'AD' ||
      (h === 2000 && (['DC', 'GB', 'HB', 'JB'].includes(rail) || mirror === 'AB' || (M && pack)))
    const beamB =
      !wallLamp ||
      addLight ||
      system ||
      pack ||
      ['DB', 'GB', 'HB', 'JB'].includes(rail) ||
      (small && (dryer || sound)) ||
      (B && ['GE', 'GC', 'HC'].includes(rail)) ||
      (shortPos && partition !== 'off')
    const beamRules = {
      C01: slopeC || h === 1900 || ['D', 'E'].includes(fan),
      C02: slopeC || ceiling.startsWith('E'),
      C33: slopeB,
      S79: sound || (!shortPos && partition !== 'off'),
      S80: beamB,
    }
    group(13, 'beam', '斜顶与梁板|斜め天井・梁パネル', [
      off(),
      ...Object.entries(beamRules).map(([id, blocked]) =>
        row(
          'misc_options',
          id,
          undefined,
          blocked ? '请核对灯具、设备及安装条件 P.144|照明・取付条件 P.144' : '',
        ),
      ),
    ])
    add(14, 'iot', '智能家居|IoTホームリンク', row('osouji', 'K59'))
    const misc = (s) => rows('misc_options', s)
    multi(
      14,
      'insulation',
      '保温与气密|保温・気密',
      [
        row('misc_options', 'B10'),
        ...['S16', 'S98', 'S18'].map((id) =>
          row(
            'misc_options',
            id,
            undefined,
            input.insulation?.includes('B10') ? '已包含在 B10 套装内|B10に含まれます' : '',
          ),
        ),
        ...misc('S19 S20'),
        row('misc_options', 'S21', wide ? 11000 : 10000),
      ],
      'B10 保温套装含吊顶、墙板及洗浴区地板保温。|B10は天井・壁・洗い場床保温を含みます。',
    )
    group(14, 'feet', '调节脚|調整脚', [
      off(),
      ...['S56', 'S57', 'S58', 'S59'].map((id, i) =>
        row('misc_options', id, undefined, mount === 'BWAC'[i] ? '' : invalid),
      ),
    ])
    multi(14, 'parts', '排水与安装辅件|排水・据付部材', [
      ...misc('A05 S24 S25 KOUBA SETCHAKU SP200 SP100 SP50 VU1000 VU1700 VUEL VULL VUSO'),
      row('misc_options', 'S55', 5900, '46RST'.includes(mount) ? invalid : ''),
      row('misc_options', 'TENI', 5000, !wallLamp || addLight || max || system ? invalid : ''),
    ])
    group(14, 'repair', '维修用窗框|補修用額縁', [off(), ...misc('HOSU1 HOSU2 HOSU3 HOSU4')])
    if (plan)
      lines.unshift({
        step: 0,
        title: '实景方案|セットプラン',
        label: plan.id,
        code: 'P.' + plan.page,
        price: 0,
      })
    else lines.push(...extras)
    const basic = base(type, size),
      opt = lines.reduce((total, l) => total + l.price, 0)
    sel.excluded = input.excluded === 'yes' ? 'yes' : 'no'
    const offer = { ...offerPeriod(now), wall: Math.max(0, wallCost) }
    const campaign = input.campaign
    sel.campaign =
      offer.active &&
      sel.excluded === 'no' &&
      ((campaign === 'body' && offer.body) || (campaign === 'wall' && offer.wall > 0))
        ? campaign
        : 'off'
    const promo = sel.campaign === 'body' ? -150000 : sel.campaign === 'wall' ? -offer.wall : 0
    if (promo) {
      const isWall = sel.campaign === 'wall'
      lines.push({
        step: isWall ? 2 : 0,
        title: '日本官网活动优惠|公式キャンペーン',
        label: isWall ? '墙板升级优惠|壁パネルキャンペーン' : '本体优惠|暮らし応援キャンペーン',
        code: isWall ? 'PROMO-WALL' : 'PROMO-BODY',
        price: promo,
      })
      issues.push(
        '日本活动试算，客户活动期截至 2027.02.28。最终资格及价格请向经销商确认。|日本のキャンペーン試算。2027年2月28日まで。適用・価格は販売店にご確認ください。',
      )
    }
    const total = basic + opt + promo,
      inc = total + Math.round(total * 0.1)
    const model =
      'BDU' +
      (pan ? 'W' : 'S') +
      '-' +
      size +
      'LB' +
      type +
      (size === '1620' && !wide ? '2' : '') +
      '-A+' +
      sel.region +
      pos
    return {
      sel,
      groups,
      lines,
      issues,
      basic,
      opt,
      promo,
      offer,
      total,
      inc,
      rmb: toCny(inc, rate, Math.round(100 * factor)),
      model,
      plan,
      dimensions: o.size[size].inner_mm,
      typeLabel: type,
    }
  }
  return {
    brand: 'LIXIL',
    series: 'Lidea',
    edition: '2026.11',
    plans,
    steps,
    prices,
    build,
    base,
    offerPeriod,
  }
}
if (typeof module !== 'undefined') module.exports = lideaCatalog
