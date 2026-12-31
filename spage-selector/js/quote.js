// Printed pages from the November 2026 SPAGE lineup. Unit: pre-tax JPY.
function spageCatalog() {
  const toCny = typeof module === 'undefined' ? selectorCny : require('../../js/selector-money.js')
  const browser = typeof module === 'undefined'
  const { prices, factor, doorRows, patterns, options } = browser
    ? spageProducts
    : require('../data/products.js')
  const plans = browser ? spagePlans : require('../data/plans.js')
  const steps = [
    ['尺寸与型号|サイズ・タイプ', [132]],
    ['浴缸与肩汤|浴槽・アクアフィール', [139, 140, 141, 163, 166]],
    ['墙板|壁パネル', [134, 135, 136, 137]],
    ['地板与安装|床・据付', [138, 133]],
    ['浴盖与裙板|フロフタ・エプロン', [142, 143]],
    ['吊顶与换气|天井・換気', [144, 145]],
    ['门位与门型|ドア位置・ドア', [133, 146, 147, 148, 149, 150]],
    ['台面与龙头|カウンター・水栓', [151, 152, 153]],
    ['花洒与滑杆|シャワー・フック', [154, 155, 156]],
    ['照明|照明', [156, 157, 158]],
    ['镜子与收纳|ミラー・収納', [159, 160, 161]],
    ['扶手与影音|握りバー・テレビ', [162, 164, 165]],
    ['管线与追焚|給水・追いだき', [133, 174, 175]],
    ['门窗与梁|額縁・梁', [169, 170, 171, 172, 173]],
    ['附加项目|オプション', [166, 167, 168, 176, 177]],
  ].map(([name, pages]) => ({ name, pages }))
  const labels = {
    P: '雨淋顶喷与长凳台面|アクアレイン・フローベンチ',
    C: '长凳台面与按压龙头|フローベンチ・プッシュ水栓',
    S: 'OG1 淋浴系统|シャワーシステム',
    V: 'Granza 浴缸|グランザ浴槽',
    A: 'Pearl Quartz 直线浴缸|パールクォーツ浴槽',
  }
  const wallZh = {
    ST01UB: '层岩纹', KR03UB: '丘陵纹',
    HG259: '光线纹', HG258: '褶纹', HF334: '科曼迪纳石纹', HG262: '塞尔维石纹',
    HF333: '岩石灰', HF335: '咖啡木纹', HG261: '墨黑', HF339: '帕拉迪索黑',
    HF332: '花园花纹', HT552: '粗锯木纹', HN988: '象牙米色', HN987: '贝壳石灰',
    HN491: '泰奥石纹', HN735: '深色石材马赛克', HN986: '克鲁姆白', HN985: '雾银',
    HN642: '浅色木纹', HN662: '胡桃木', HT613: '米色灰泥', HT611: '银灰',
    HT614: '深色砂浆纹', HT612: '染蓝', HT541: '拼接木纹', HT615: '薄荷绿人字纹',
    HN301: '镜面白', HD001: '雅致灰脉纹', HD002: '雅致白脉纹', HD003: '蓝色木纹',
    HD004: '白色木纹', HD005: '仿古铜', HD006: '仿古深绿', HD007: '仿古砂色',
    HD008: '渐变卵石绿', HD009: '渐变卵石米色', HD010: '渐变卵石深色', HD501: '深色石纹',
    HD502: '浅色石纹', HD503: '浅色横纹', HD504: '摩卡横纹', HD505: '栗木灰',
    HD506: '栗木棕', HD507: '纯色蓝灰', HD508: '深月色', HD509: '几何雾灰',
    HD510: '几何大地棕',
  }
  const gradeZh = { 'グランクラス(セラミック)': '典藏陶瓷', 'プレミアムⅡ': '尊享Ⅱ', 'プレミアムⅠ': '尊享Ⅰ', 'ハイクラス': '高级', 'アーテクトC': 'Artect C', 'アーテクトP': 'Artect P' }
  function wallLabel(id, name, cl) {
    const label = wallZh[id] || name
    return cl ? label + ' · ' + (gradeZh[cl] || cl) + '|' + name + ' · ' + cl : label + '|' + name
  }
  const sizes = ['1624', '1622', '1620', '1618', '1616', '1418', '1416', '1318', '1317', '1316', '1216']
  const dims = Object.fromEntries(
    sizes.map((s) => [s, [Number(s.slice(0, 2)) * 100, Number(s.slice(2)) * 100]]),
  )
  const base = (type, size, install) => prices[type]?.[size]?.[install]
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
  const offerStart = Date.parse('2026-11-02T00:00:00+09:00'),
    offerEnd = Date.parse('2027-04-01T00:00:00+09:00')
  const offerPeriod = (now) => ({ active: now >= offerStart && now < offerEnd, started: now >= offerStart })
  function build(input = {}, extras = [], rate = 0, now = Date.now()) {
    const plan = plans.find((p) => p.id === input.plan)
    if (plan)
      input = {
        ...plan.choices,
        type: plan.type,
        install: plan.install,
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
      if (!['type', 'size', 'install'].includes(key)) record(step, title, pick)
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
    const install = group(0, 'install', '安装场景|設置', [
      option('U', '独栋住宅|戸建用'),
      option('M', '公寓住宅|マンション用'),
    ])
    const apt = install === 'M'
    const size = group(
      0,
      'size',
      '浴室内尺寸|浴室内寸',
      sizes.map((s) =>
        option(
          s,
          dims[s].join(' × ') + ' mm',
          0,
          'img/handbook/size-' + s + '.jpg',
          base('C', s, install) ? '' : apt ? '仅独栋|戸建専用' : '仅公寓|マンション専用',
        ),
      ),
      '1620',
    )
    const type = group(
      0,
      'type',
      '型号|タイプ',
      Object.keys(labels).map((k) => ({
        ...option(
          k,
          labels[k],
          0,
          'img/feat/type_' + k + '.jpg',
          base(k, size, install) ? '' : '不支持此尺寸|サイズ対象外',
        ),
        basePrice: base(k, size, install),
      })),
      'P',
      '官方类型示例照片为1616尺寸、墙色另选。|メーカータイプ写真は1616サイズ、壁色変更例。',
    )
    const cold =
      group(0, 'region', '地区|地域', [
        option('H', '一般地区|一般地'),
        option('C', '寒冷地区|寒冷地', 5000),
      ]) === 'C'
    const A = type === 'A',
      P = type === 'P',
      S = type === 'S',
      PC = P || type === 'C',
      VA = A || type === 'V',
      big = ['1624', '1622'].includes(size),
      mini = size === '1216',
      width = size.slice(0, 2),
      narrow = width === '13' || mini
    function row(cat, id, override, reason = '', code = id) {
      const [key, name, img, raw] = options[cat].find((o) => o[0] === id)
      const value = override === undefined ? raw : override
      const amount = value && typeof value === 'object' ? (value[type + '/' + install] ?? value[type]) : value
      return option(key, name, amount ?? 0, img, reason || (amount == null ? invalid : ''), code)
    }
    const rows = (cat, ids) => ids.split(' ').map((id) => row(cat, id))
    const bath = (...args) => row('bathtub', ...args)
    const shape = group(
      1,
      'shape',
      '浴缸形状|浴槽形状',
      options.bathtub
        .slice(0, 8)
        .map(([id, , , , list]) =>
          bath(
            id,
            0,
            list.includes(size) && A === (id === 'STR') ? '' : '受型号或尺寸限制|タイプ・サイズ対象外',
            '',
          ),
        ),
      A ? 'STR' : size === '1624' ? 'FULL' : size === '1622' ? 'WIDE' : narrow ? 'HI' : 'GRF',
    )
    const wide = ['WIDE', 'RECW'].includes(shape)
    const tubCode = { FULL: 'V', WIDE: 'W', GRF: 'U', RECW: 'G', REC: 'H', MULTI: 'R', HI: 'Q', STR: 'C' }[
      shape
    ]
    const material = group(
      1,
      'material',
      '浴缸材质与颜色|浴槽材質・カラー',
      (A ? ['CW1', 'CN1'] : ['AG98', 'AG28', 'AG08', 'AG09', 'AG02']).map((id, i) =>
        bath(id, undefined, '', tubCode + (A ? ['6', '7'] : ['G', '1', '2', 'H', '3'])[i] + ' · ' + id),
      ),
      A ? 'CW1' : type === 'V' ? 'AG08' : 'AG98',
    )
    const rest =
      material === 'CN1' ||
      material === 'AG02' ||
      (material === 'AG28' && !['FULL', 'WIDE', 'GRF'].includes(shape))
        ? '2'
        : material === 'AG09' || (material === 'AG98' && !['FULL', 'WIDE', 'GRF'].includes(shape))
          ? '8'
          : '1'
    group(1, 'headrest', '头枕配色|ヘッドレスト', [bath('HR' + rest, 0, '', rest)])
    const aqua =
      group(
        1,
        'aqua',
        'Aqua Feel 肩汤与腰汤|アクアフィール',
        [
          option(
            'K53',
            '肩汤、肩颈按摩、腰汤|肩湯・肩ほぐし湯・腰ほぐし湯',
            A ? (apt ? 259000 : 229000) : 0,
            'img/feat/aquafeel.jpg',
          ),
          option('N', '不安装|なし', A ? 0 : apt ? -259000 : -229000),
        ],
        A ? 'N' : 'K53',
        A
          ? '选配后自动匹配防水底盘，活动期间可手动选择优惠。|浴槽パンを自動選択。キャンペーンは別途選択。'
          : '本型号标配 Aqua Feel，不适用肩汤优惠。|標準装備のためアクアフィール割引対象外。',
      ) === 'K53'
    const clean = add(
      1,
      'clean',
      '自动清洗|おそうじ浴槽',
      row(
        'osouji',
        'K55',
        199000,
        cold || !['GRF', 'WIDE', 'STR'].includes(shape) || (A && aqua)
          ? '需一般地和指定浴缸，A 型不可同时选肩汤|一般地・指定浴槽のみ、Aは肩湯と併用不可'
          : '',
      ),
    )
    group(1, 'drain', '排水栓|浴槽排水栓', [bath(clean ? '5' : '3', 0)])
    const reuse = add(
      1,
      'reuse',
      '洗衣用水|ふろ水利用',
      row('misc_options', 'K13', 59000, cold || aqua || (clean && A) ? invalid : ''),
    )
    const pan =
      group(
        1,
        'pan',
        '浴缸防水底盘|浴槽パン',
        [
          option('W', '带底盘|浴槽パンあり', A && !apt && !clean ? 100000 : 0, 'img/feat/bathtub_pan_00.jpg'),
          option(
            'S',
            '无底盘|浴槽パンなし',
            A ? 0 : -100000,
            'img/feat/bathtub_pan_01.jpg',
            apt || aqua || clean || reuse
              ? '公寓、肩汤、自动清洗或余水利用需底盘|マンション・選択設備はパン必須'
              : '',
          ),
        ],
        A && !apt && !aqua && !clean && !reuse ? 'S' : 'W',
      ) === 'W'
    group(
      1,
      'tubBar',
      '浴缸内扶手|浴槽内握りバー',
      [{ ...bath('2', mini ? 37000 : 0), img: 'img/feat/bathtub-bar-' + ({FULL:'full', WIDE:'grf', GRF:'grf', MULTI:'grf', RECW:'rec', REC:'rec', HI:'hi', STR:'str'}[shape]) + '.jpg' }, bath('N', mini ? 0 : -37000, !mini && !A ? invalid : '')],
      mini ? 'N' : '2',
    )
    const ceramicReason = !apt && mini ? '独栋 1216 不适用|戸建1216不可' : ''
    const layout = group(
      2,
      'layout',
      '墙板铺贴|壁パネル',
      [
        option('0', '四面同色|全面張り', 0, 'img/handbook/layout-0.jpg'),
        option('1', 'B 面跳色 · 器具侧|アクセント B面', 0, 'img/handbook/layout-1.jpg'),
        option('2', 'C 面跳色 · 浴缸侧|アクセント C面', 0, 'img/handbook/layout-2.jpg'),
        option('B', '陶瓷墙板 · B 面|セラミック B面', 0, 'img/handbook/layout-B.jpg', ceramicReason),
        option('C', '陶瓷墙板 · C 面|セラミック C面', 0, 'img/handbook/layout-C.jpg', ceramicReason),
      ],
      '0',
      '陶瓷方案按周边墙板计价，优惠需另行选择。|セラミックはベース別価格。割引は別途選択。',
    )
    const ceramic = ['B', 'C'].includes(layout),
      cerB = layout === 'B',
      full = layout === '0'
    const imgWall = (id) => 'img/handbook/wall-' + id + '.jpg'
    const available = patterns.filter(
      ([id, , , , , codes]) =>
        ceramic === /UB$/.test(id) && (full || Object.keys(codes).some((k) => k !== 'full')),
    )
    const wall = group(
      2,
      'wall',
      full ? '墙板花色|壁柄' : '主墙花色|アクセントパネル',
      available.map(([id, name, cl, all, accent, codes]) => {
        const first = Object.keys(codes).find((k) => k !== 'full')
        const bg = codes[input.surround] ? input.surround : first
        const price = full
          ? all
          : ceramic
            ? bg === 'HF333'
              ? 310000
              : 460000
            : cl === 'アーテクトC' && !bg.startsWith('HD')
              ? 10000
              : accent
        return option(id, wallLabel(id, name, cl), price, imgWall(id), '', id + ' · ' + codes[full ? 'full' : bg])
      }),
      ceramic ? 'ST01UB' : 'HF333',
    )
    const pattern = patterns.find((p) => p[0] === wall)
    if (!full)
      group(
        2,
        'surround',
        '周边墙板|ベースパネル',
        Object.keys(pattern[5])
          .filter((k) => k !== 'full')
          .map((id) => {
            const p = patterns.find((p) => p[0] === id)
            const change =
              ceramic && id === 'HF333'
                ? -150000
                : pattern[2] === 'アーテクトC' && !id.startsWith('HD')
                  ? -80000
                  : 0
            return option(
              id,
              wallLabel(id, p[1]).split('|').map((x) => x + (change ? ' · ' + (ceramic ? '¥310,000' : '¥10,000') : '')).join('|'),
              0,
              imgWall(id),
            )
          }),
        undefined,
        '主墙卡片已计入组合差价，更换周边墙板会重新计价。|組合せ差額はアクセント側に計上。',
      )
    if (ceramic)
      issues.push(
        '陶瓷墙板交期增加约 3 周，磁吸件请装在其他墙面。|セラミックは納期＋3週間。磁石は他の壁に設置。',
      )
    const floor = group(
      3,
      'floor',
      '地板|床',
      options.floor.map(([id]) =>
        row(
          'floor',
          id,
          undefined,
          id.startsWith('E') && ['1416', '1318', '1316', '1216'].includes(size) ? invalid : '',
        ),
      ),
      A ? 'GC' : 'GU',
    )
    const gran = floor.startsWith('E')
    const mount = group(
      3,
      'mount',
      '安装方式|据付方法',
      (apt ? ['F', 'G'] : ['B', 'W', 'A', 'C', '7', '4', '6', 'R', 'S', 'T']).map((id) => {
        const bracket = ['4', '6', 'R', 'S', 'T'].includes(id)
        const price = gran
          ? size === '1624'
            ? 175000
            : size === '1620'
              ? 95000
              : 85000
          : (size === '1624' ? 95000 : size === '1620' ? 55000 : mini ? 35000 : 45000) +
            (['4', '6'].includes(id) ? 0 : id === 'T' ? 10000 : 5000)
        return row('kudai', id, bracket ? price : id === 'G' ? 2000 : 0)
      }),
    )
    const suspended = ['4', '6', 'R', 'S', 'T'].includes(mount)
    group(3, 'glue', '地脚胶|接着剤', [row('kudai', 'S26', 0), row('kudai', 'S42', 0, aqua ? invalid : '')])
    const thermo =
      group(4, 'thermo', '浴缸保温|保温仕様', [
        bath('A', 0),
        bath('NTHER', mini ? -44000 : width === '16' ? -48000 : -46000, clean ? invalid : '', 'N'),
      ]) === 'A'
    if (thermo) {
      group(4, 'lid', '浴缸盖|フロフタ', [
        bath('D', 0),
        bath('E', 5000),
        bath('F', wide ? 9000 : 6000, shape === 'FULL' || clean ? invalid : ''),
        bath('G', wide ? 14000 : 11000, shape === 'FULL' || clean ? invalid : ''),
        ...['H', 'J'].map((id) =>
          bath(id, id === 'H' ? 40000 : 45000, !['GRF', 'REC', 'HI'].includes(shape) || clean ? invalid : ''),
        ),
        ...['L', 'K', 'Q'].map((id) => bath(id, 50000, shape !== 'MULTI' ? invalid : '')),
      ])
      group(4, 'lidHook', '挂钩|フロフタフック', [bath('FHOOK', 0, '', 'E')])
    }
    group(
      4,
      'apron',
      '裙板|エプロン',
      ['EPG', 'EPH', '3EP', '2EP'].map((id, i) => bath(id, i < 2 ? 0 : -40000, '', ['G', 'H', '3', '2'][i])),
    )
    const standardCeil = (A ? 'E' : VA ? 'S' : 'R') + (apt ? '0' : '2')
    const ceiling = group(
      5,
      'ceiling',
      '吊顶与壁高|天井・壁高',
      options.ceiling.map(([id]) => {
        const o = row(
          'ceiling',
          id,
          undefined,
          ceramic && (/^[ESQK]/.test(id) || id.endsWith('9'))
            ? '陶瓷墙需普通平顶且壁高至少 2000|セラミックは平天井・壁高2000以上'
            : '',
        )
        const name = { J: '白色', P: '黑色', R: '暖灰', S: '暖灰', Q: '黑色', E: '白色', K: '白色带边' }[
          id[0]
        ]
        o.label =
          (/^[JPR]/.test(id) ? '平顶' : '内装平顶') +
          ' · ' +
          name +
          ' · ' +
          (id[1] === '9' ? 1900 : 2000 + Number(id[1]) * 100) +
          '|' +
          o.label.split('|')[1]
        return o
      }),
      ceramic ? (A ? 'J' : 'R') + (apt ? '0' : '2') : standardCeil,
    )
    const h = ceiling[1] === '9' ? 1900 : 2000 + Number(ceiling[1]) * 100
    const fan = group(
      5,
      'fan',
      '换气设备|換気設備',
      options.fan
        .slice(0, 12)
        .map(([id]) =>
          row(
            'fan',
            id,
            undefined,
            (big && ['PA', 'QA', 'FA', 'GA'].includes(id)) || (id === 'CA' && (!apt || big)) ? invalid : '',
          ),
        ),
    )
    const dryer = ['PA', 'QA', 'RA', 'TA', 'FA', 'GA'].includes(fan)
    const pole = row('fan', 'A55', dryer ? 0 : { 16: 15100, 14: 14600, 13: 14100, 12: 13600 }[width])
    if (dryer) group(5, 'pole', '随附晾衣杆|付属ランドリーパイプ', [pole])
    else add(5, 'pole', '晾衣杆|ランドリーパイプ', pole)
    add(5, 'heater', '洗面室暖风机|洗面室暖房機', row('lighting', 'K58', 93700))

    // P.149, positions without displacement have an additional 1000 mm door column.
    const doors = options.door.slice(0, 22)
    const doorHeight = (id) =>
      ['P9', 'V9', 'TA'].includes(id) ? 2200 : ['ケ2', 'ケ5', 'J2', 'J5'].includes(id) ? 1900 : 2000
    const longSide = big || (size === '1620' && !wide)
    function fits(pos, id) {
      const offset = { '': 0, S: 8, N: 15, T: 22, M: 29 }[pos.slice(2)]
      const index =
        pos[1] === 'C'
          ? (PC ? 4 : 8) + ['16', '14', '13', '12'].indexOf(width)
          : longSide
            ? 0
            : size.endsWith('18') || size === '1620'
              ? 1
              : size === '1317'
                ? 2
                : 3
      const col = [
        ['ケ4', 'ケ5'],
        ['ケ1', 'コ1', 'ケ2'],
        ['J4', 'L4', 'J5'],
        ['J1', 'K1', 'L1', 'M1', 'J2', 'P1', 'P9'],
        ['F1'],
        ['FE'],
        ['T7', 'TA'],
        ['R7', 'V1', 'V9'],
      ].findIndex((a) => a.includes(id))
      if (doorHeight(id) > h || (mount === 'T' && col >= 4) || (offset && col === 6)) return false
      return doorRows[index][offset + col - (offset && col === 7 ? 1 : 0)] === '1'
    }
    const pos = group(
      6,
      'pos',
      '门位|ドア位置',
      options.door_position.map(([id]) =>
        row('door_position', id, id.length === 3 ? 9000 : 0, doors.some(([d]) => fits(id, d)) ? '' : invalid),
      ),
    )
    const shift = pos.length > 2
    const door = group(
      6,
      'door',
      '门型|ドア',
      doors.map(([id]) =>
        row(
          'door',
          id,
          undefined,
          fits(pos, id) ? '' : '请核对门位、壁高与尺寸|ドア位置・壁高・サイズを確認',
        ),
      ),
    )
    const small = ['ケ4', 'ケ5', 'J4', 'L4', 'J5'].includes(door),
      slide = /^[RFVT]/.test(door),
      glass = /^[LMPVT]/.test(door)
    group(
      6,
      'finish',
      '门框颜色|ドアカラー',
      rows('door', door.startsWith('P') ? '6 5 8' : /^[VT]/.test(door) ? '6 5' : '4 2 3'),
    )
    if (/^[JKLM]/.test(door))
      group(
        6,
        'handle',
        '门把手|ドアハンドル',
        [
          row('door', 'D', 0, glass ? invalid : ''),
          row('door', 'E', glass ? 0 : 15000),
          row('door', 'C', glass ? 10000 : 25000),
        ],
        glass ? 'E' : 'D',
      )
    add(6, 'doorBar', '门上毛巾架|ドア外タオル掛', row('door', 'A60', small ? 8800 : 9000))
    add(6, 'doorVent', '门配件|ドア部材', row('door', 'S51', undefined, glass ? invalid : ''))
    const partition =
      group(6, 'partition', '固定窗隔断|間仕切りユニット', [
        off(),
        ...options.partition_unit.map(([id], i) => {
          const ok =
            pos[1] === 'C'
              ? !PC && (i < 2 ? width === '16' : i < 4 ? width === '14' : true)
              : i >= 4 && longSide
          return row(
            'partition_unit',
            id,
            undefined,
            ok && !small && !shift && !slide && doorHeight(door) === (i >= 9 ? 2200 : 2000) ? '' : invalid,
          )
        }),
      ], 'off', '照片为官方800W透明或400W×2200H烟色/乳白安装示例；具体尺寸以选项为准，银色透明无独立官方照片。|写真はメーカー設置例、寸法は選択項目参照。シルバー透明は個別掲載なし。') !== 'off'
    const counter = group(
      7,
      'counter',
      '洗浴台面|カウンター',
      PC
        ? ['YW', 'YV'].map((id) => row('counter', id, 0))
        : [
            row('counter', 'NN', 0),
            ...(VA
              ? [
                  option('NY', '无台面 · 龙头高 585 mm|カウンターなし・水栓高さ585'),
                  ...['XU', 'XV'].map((id) => row('counter', id, 75000, cerB ? invalid : '')),
                ]
              : []),
          ],
    )
    const faucet = group(
      7,
      'faucet',
      '洗浴区龙头|洗い場水栓',
      PC
        ? [row('counter', P ? 'K3' : 'K4', 0)]
        : (S ? ['H3', 'H4', 'Q4', 'Q5'] : ['QS', 'QT', 'Q4', 'Q5', 'M1', 'M2']).map((id) => {
            const o = row('faucet', id)
            if (cold) o.price += S ? { H4: 10000, Q4: 1300, Q5: 11300 }[id] || 0 : id === 'Q5' ? 10000 : 0
            return o
          }),
    )
    const hug = S && faucet.startsWith('Q')
    if (hug)
      group(7, 'hug', '必配 Body Hug|ボディハグシャワー', rows('faucet', faucet === 'Q5' ? 'B' : 'A B'))
    const tubTap =
      group(
        7,
        'tubTap',
        '浴缸龙头|浴槽側水栓',
        rows('faucet', 'NN BV BW BR BT').map((o, i) => ({
          ...o,
          reason: i && ['H', 'J', 'L', 'K', 'Q'].includes(sel.lid) ? invalid : '',
          price: o.price + (cold ? [0, 3300, 13300, 3300, 3300][i] : 0),
        })),
      ) !== 'NN'
    if (VA || hug) add(7, 'tapGuard', '洗浴区隔热罩|洗い場カバー', row('faucet', 'A80'))
    if (tubTap) add(7, 'bathGuard', '浴缸侧隔热罩|浴槽側カバー', row('faucet', 'A81'))
    const black = ['H4', 'Q5'].includes(faucet)
    const headKey = PC
      ? counter === 'YV'
        ? 'PC_black'
        : 'PC_beige'
      : S
        ? black
          ? 'S_black'
          : 'S_metal'
        : black
          ? 'VA_thermblack'
          : faucet === 'M2'
            ? 'VA_pushblack'
            : 'VA_other'
    const head = group(
      8,
      'head',
      '手持花洒|シャワー',
      options.shower_head.map(([id, , , v]) =>
        row('shower_head', id, v[headKey], P && id === 'ME' ? invalid : ''),
      ),
      PC ? 'SF' : black ? 'RD' : S ? 'RF' : 'QF',
    )
    const dark = head.endsWith('D')
    const hooks = PC
      ? { GC: 0, HC: 6000, GD: -5000, HD: 1000 }
      : S
        ? hug
          ? { GB: 33000, HB: 39000, GC: 30000, HC: 36000 }
          : { NN: 0 }
        : A
          ? { BA: 0, GB: 28000, HB: 34000, GC: 25000, HC: 31000 }
          : { GB: 0, HB: 6000, GC: -3000, HC: 3000 }
    const rail = group(
      8,
      'rail',
      '滑杆与挂钩|シャワーフック',
      Object.entries(hooks).map(([id, v]) =>
        row(
          'shower_hook',
          id,
          v,
          (dark && id !== 'NN' && !id.startsWith('H')) ||
            (h === 1900 && (PC ? ['GC', 'HC'] : ['GB', 'HB']).includes(id))
            ? invalid
            : '',
        ),
      ),
    )
    const filter =
      VA &&
      group(8, 'filter', '净水花洒|うるつや浄水', [
        row('urutuya', 'N'),
        row(
          'urutuya',
          'A',
          15000,
          black || dark || !rail.startsWith('G') || (tubTap && ['REC', 'RECW', 'MULTI'].includes(shape))
            ? '需金属色滑杆和兼容的花洒、龙头|メタル調バー・対応水栓が必要'
            : '',
        ),
      ]) === 'A'
    if (!S)
      group(
        8,
        'hose',
        '花洒软管座|ホースフック',
        PC
          ? ['2', '4'].map((id) => row('shower_hose_hook', id, 0, dark && id === '2' ? invalid : ''))
          : filter
            ? [row('shower_hose_hook', 'N', -3500)]
            : [
                row('shower_hose_hook', '5', 0, cerB ? invalid : ''),
                row('shower_hose_hook', '2', -500, dark ? invalid : ''),
                row('shower_hose_hook', '4', -500),
              ],
      )

    const rw = big ? 58000 : mini ? 74000 : 66000
    const lightPrices = PC
      ? {
          SW: 0,
          RW: mini ? -50000 : -30000,
          GP: mini ? -124000 : -rw - 30000,
          SX: big ? -10000 : 10000,
          UY: 90000,
        }
      : S
        ? { RW: 0, GP: mini ? -94000 : -rw, SW: 30000, SX: big ? 20000 : 40000, UY: 120000 }
        : {
            GP: 0,
            RW: rw,
            SW: mini ? 124000 : rw + 30000,
            SX: big ? 78000 : mini ? 134000 : 106000,
            UY: mini ? 214000 : rw + 120000,
            YC: mini ? -27200 : -55200,
            YH: mini ? -27200 : -55200,
            YA: big ? -54400 : mini ? 1600 : -26400,
            Yイ: big ? -54400 : mini ? 1600 : -26400,
          }
    const light = group(
      9,
      'light',
      '主照明|照明',
      Object.entries(lightPrices).map(([id, v]) =>
        row(
          'lighting',
          id,
          v,
          (id === 'GP' && (P || (S && !hug))) ||
            (['SX', 'SW', 'UY'].includes(id) && !/^[JPR]/.test(ceiling)) ||
            (id.startsWith('Y') && !/^[JEK]/.test(ceiling)) ||
            (['YC', 'YH'].includes(id) && !size.endsWith('16'))
            ? invalid
            : '',
        ),
      ),
    )
    const slim = light.startsWith('Y'),
      dim = !slim && light !== 'GP'
    if (slim && (pattern[6] || patterns.find((p) => p[0] === sel.surround)?.[6]))
      group(9, 'extraLight', '花色必配筒灯|追加ダウンライト必須', [row('lighting', 'HP', 28000)])
    if (P) group(9, 'rainLight', '顶喷照明|シャワーライト', [row('lighting', 'K61', 0)])
    group(
      9,
      'aquaLight',
      '肩汤照明|アクアフィールライト',
      [
        row('lighting', 'K60', VA ? 60000 : 0, !aqua || !dim ? invalid : ''),
        row('lighting', 'K60N', VA ? 0 : -60000),
      ],
      VA || !dim || !aqua ? 'K60N' : 'K60',
    )
    if (PC)
      group(
        9,
        'floorLight',
        '地板照明|フロアライト',
        [row('lighting', 'K62', 0, dim ? '' : invalid), row('lighting', 'K62N', -60000)],
        dim ? 'K62' : 'K62N',
      )
    add(
      9,
      'spot',
      '射灯|アクアスポット',
      row(
        'lighting',
        'K41',
        50000,
        dim && !((mini && dryer) || (P && wide && size === '1620' && ['FA', 'GA'].includes(fan)))
          ? ''
          : invalid,
      ),
    )
    const shortC = type === 'C' && narrow
    const mirrors = S
      ? { NN: 0, EA: 10000 }
      : {
          NN: 0,
          GD: 44000,
          AA: 12700,
          AE: 24500,
          AG: 22500,
          CA: size === '1624' ? 73500 : big || size === '1620' ? 45500 : size.endsWith('16') ? 37500 : 41500,
        }
    const mirror = group(
      10,
      'mirror',
      '镜子|ミラー',
      Object.entries(mirrors).map(([id, v]) =>
        row(
          'mirror',
          id,
          v,
          (id === 'EA' && hug) ||
            (id === 'GD' && VA && cerB) ||
            (id === 'AE' && (h < 2200 || slim)) ||
            (id === 'AG' && (h === 1900 || slim)) ||
            (id === 'CA' && rail === 'BA') ||
            (shortC && pos[1] === 'C' && id !== 'NN')
            ? invalid
            : '',
        ),
      ),
    )
    if (!['NN', 'GD'].includes(mirror))
      add(10, 'antiFog', '防雾加工|キレイ鏡', row('mirror', 'KIREI_C', 10000))
    const racks = VA
      ? [
          19900, 48800, 19900, 48800, 0, 0, 57800, 57800, -15900, -4900, -3900, 13100, -11900, 10100, -900,
          27100, 2100, 22100, 14100, 40100, 8100, 30100, 28100, 56100, -37900,
        ]
      : [
          0,
          28900,
          0,
          28900,
          -19900,
          -19900,
          null,
          null,
          -35800,
          -24800,
          -23800,
          -6800,
          -31800,
          -9800,
          -20800,
          7200,
          -17800,
          2200,
          -5800,
          20200,
          -11800,
          10200,
          8200,
          36200,
          -57800,
        ]
    const storage = group(
      10,
      'storage',
      '收纳架|収納',
      options.storage
        .slice(0, 25)
        .map(([id], i) =>
          row(
            'storage',
            id,
            racks[i],
            (PC && width === '14' && mirror !== 'NN' && pos[1] === 'C' && ![4, 5, 24].includes(i)) ||
              (i < 8 && VA && cerB) ||
              ((shortC || S) && [4, 5].includes(i)) ||
              (shortC && i >= 16 && i < 24)
              ? invalid
              : '',
          ),
        ),
      VA ? (cerB ? '2G' : 'SS') : 'UD',
    )
    const towel = group(
      10,
      'towel',
      '毛巾架|タオル掛',
      rows('towel', 'H J T U G E N').map((o) => ({
        ...o,
        reason:
          o.id !== 'N' &&
          mirror !== 'NN' &&
          (shortC || (PC && width === '14' && !['SS', 'TS', 'NN'].includes(storage)))
            ? invalid
            : '',
      })),
    )
    multi(
      10,
      'shelves',
      '追加收纳与磁吸件 · 多选|追加収納・複数可',
      options.storage.slice(25).map(([id]) => row('storage', id)),
    )
    multi(
      11,
      'bars',
      '扶手与加固件 · 多选|握りバー・補強材',
      options.grip_bar.slice(0, -1).map(([id]) => row('grip_bar', id)),
    )
    add(11, 'shelf', '置物架|棚', row('grip_bar', 'A54'))
    const supportOK =
      !P &&
      !S &&
      !big &&
      !wide &&
      h > 1900 &&
      !shift &&
      !partition &&
      !filter &&
      !tubTap &&
      !['AE', 'AG'].includes(mirror) &&
      ['E', 'N'].includes(towel) &&
      ['GC', 'HC'].includes(rail) &&
      (!VA || counter.startsWith('X')) &&
      !cerB
    group(11, 'support', '安全辅助套装|サポートパック', [
      off(),
      ...['B35', 'B37'].map((id) =>
        row(
          'support_pack',
          id,
          width === '16' || mini ? 99000 : 89000,
          supportOK ? '' : '请核对 P.162 安装条件、毛巾环与 800L 滑杆|取付条件はP.162を参照',
        ),
      ),
    ])
    if (add(11, 'tv', '浴室电视|浴室テレビ', row('bathroom_tv', 'K56')))
      add(11, 'tvPart', '电视配件|テレビ部材', row('bathroom_tv', 'K57'))
    const pipe = pan ? 'D' : 'A',
      tapPipe = pan ? 'エ' : 'ウ'
    const pipes = {
      [pipe]: tubTap ? 15000 : 0,
      ...(tubTap ? { [tapPipe]: 0 } : {}),
      J: 0,
      S: tubTap ? 12000 : 6000,
      [pan ? 'F' : 'B']: tubTap ? 118000 : 59000,
    }
    group(
      12,
      'water',
      '给水管线|給水給湯',
      Object.entries(pipes).map(([id, v]) =>
        row(
          'water_pipe',
          id,
          v,
          (id === pipe && tubTap && (PC || size === '1624')) || (id === 'J' && !apt) || (id === 'S' && cerB)
            ? invalid
            : '',
        ),
      ),
      tubTap ? tapPipe : pipe,
    )
    group(
      12,
      'oidaki',
      '追焚加工|追いだき加工',
      [
        off(),
        ...(pan ? ['4B', '3H', '2G', '2E', '3G', '3E', '4C', '4S'] : ['1C', '2B', '4A']).map((id) =>
          row(
            'oidaki',
            id,
            undefined,
            (id === '4S' && !apt) || (['2G', '3G'].includes(id) && (clean || (aqua && width !== '16')))
              ? invalid
              : '',
          ),
        ),
      ],
      plan || (input.oidaki && input.oidaki !== 'off') ? (pan ? '4B' : '1C') : 'off',
    )
    const largeFrame = ['F60', 'F61', 'G13']
    const largeBlocked = A || ['C', '2'].includes(layout) || light === 'SX'
    const win = group(13, 'window', '窗框|窓額縁', [
      off(),
      ...options.window_frame
        .filter(([id]) => !['KOUKYO1', 'F11'].includes(id))
        .map(([id]) =>
          row(
            'window_frame',
            id,
            undefined,
            (/^F(6[5-9]|70)$/.test(id) && (narrow || largeBlocked || !/^[JPR][02]$/.test(ceiling))) ||
              (largeFrame.includes(id) && (largeBlocked || width !== '16' || !/^[JPR]2$/.test(ceiling)))
              ? invalid
              : '',
          ),
        ),
    ])
    multi(13, 'windowParts', '窗框配件|窓部材', [
      row('window_frame', 'F11', 5900),
      row('window_frame', 'KOUKYO1', 26100, largeFrame.includes(win) ? '' : invalid),
    ])
    const misc = (ids) => rows('misc_options', ids)
    // P.172: fit the frame to the door height before pricing its trim.
    const tallDoor = doorHeight(door) === 2200
    const doorFrame = group(13, 'doorFrame', '门框|ドア額縁', [
      off(), ...misc('S90 S92 S93 S94 S95 S08').map((o) =>
        tallDoor || (o.id === 'S08') !== partition ? { ...o, reason: invalid } : o),
    ])
    multi(13, 'trim', '门套配件|ドア額縁部材', misc('S96 S97').map((o) => ({
      ...o,
      reason: slide || partition ? invalid
        : o.id === 'S96' && (tallDoor || doorFrame === 'off')
          ? '请先选适用的自由尺寸门框|対応するフリーサイズドア額縁が必要です' : o.reason,
    })))
    const beam = group(
      13,
      'beam',
      '梁与斜顶|梁欠き',
      [
        off(),
        ...misc('C01 C02 C33'),
        row('misc_options', 'S79', width === '16' ? 35000 : 33500),
        row(
          'misc_options',
          'S80',
          size === '1622' ? 60000 : size === '1620' ? 40000 : 35000,
          !VA || size === '1624' ? invalid : '',
        ),
      ].map((o) =>
        o.id !== 'off' && ['SW', 'SX', 'UY'].includes(light)
          ? { ...o, reason: '与线形灯不兼容|ライン照明不可' }
          : o,
      ),
    )
    if (beam.startsWith('S'))
      add(13, 'beamDark', '梁板颜色|梁パネル色', option('dark', '深色梁板|ダーク系', 82000))
    add(14, 'iot', '智能互联|IoT', row('osouji', 'K59', 50000))
    group(14, 'standardInsulation', '标配保温|標準保温', [
      option(
        'included',
        '吊顶、墙板及洗浴区地板保温材|天井・壁・洗い場床防水パン保温材',
        0,
        null,
        '',
        'S16 / S98 / S18',
      ),
    ])
    multi(14, 'insulation', '保温与气密|保温・気密', [
      row('misc_options', 'S19', 6000, apt ? invalid : ''),
      row('misc_options', 'S20', cold ? 0 : 3000, apt && !cold ? invalid : ''),
      row(
        'misc_options',
        'S21',
        size === '1624' || (wide && size === '1620') ? 11000 : 10000,
        apt ? invalid : '',
      ),
    ])
    group(14, 'feet', '调节脚|調整脚', [
      off(),
      ...['S56', 'S57', 'S58', 'S59'].map((id) =>
        row('misc_options', id, id === 'S59' ? 7900 : gran ? 14900 : 5900, apt || suspended || mount === '7' ? invalid : ''),
      ),
    ])
    // P.176: non-stackable parts use a deterministic priority on rebuild.
    const fastGlue = sel.glue === 'S42'
    const rubber = apt && !aqua && !fastGlue && input.other?.includes('S13')
    const rack = /^(S12|S31|S87|S88|T01|T02)$/
    const onlyHouse = '仅限独栋住宅|戸建用のみ'
    const onlyApartment = '仅限公寓|マンション用のみ'
    function accessoryReason(id) {
      if (id === 'S24' || id === 'S55')
        return apt ? onlyHouse : id === 'S55' && suspended ? invalid : ''
      if (id === 'TENJYO')
        return VA && size !== '1624' && beam === 'off' && slim && !sel.extraLight ? '' : invalid
      if (id === 'S46' || id === 'S13' || rack.test(id)) {
        if (!apt) return onlyApartment
        if (aqua) return '与肩汤不兼容|アクアフィールと併用不可'
        if (id === 'S46')
          return clean || reuse ? invalid : ['4B', '3H', '4C'].includes(sel.oidaki) ? ''
            : '请先在第 13 步选择 4B、3H 或 4C|追いだき加工 4B・3H・4C が必要です'
        if (fastGlue) return '不可与速干胶同选|速乾タイプと併用不可'
        if (rack.test(id) && (rubber || gran !== id.startsWith('T'))) return invalid
      }
      return ''
    }
    multi(14, 'other', '配管与安装辅件|配管・据付部材', [
      ...misc('S24 S25 S55 TENJYO S46 S12 S31 S87 S88 T01 T02 CS200 CS100 CS50 SETCHAKU KOUBA'),
      row('misc_options', 'S13', 30000),
    ].map((o) => ({ ...o, reason: accessoryReason(o.id) || o.reason })))
    if (!plan) lines.push(...extras)
    else
      lines.unshift({
        step: 0,
        title: '实景方案|セットプラン',
        label: plan.id,
        code: 'P.' + plan.page,
        price: 0,
      })
    const basic = base(type, size, install),
      opt = lines.reduce((sum, l) => sum + l.price, 0)
    sel.excluded = input.excluded === 'yes' ? 'yes' : 'no'
    const offer = { ...offerPeriod(now), ceramic, aqua: A && aqua }
    sel.campaign =
      offer.active &&
      sel.excluded === 'no' &&
      ['ceramic', 'aqua'].includes(input.campaign) &&
      offer[input.campaign]
        ? input.campaign
        : 'off'
    const promo = sel.campaign === 'off' ? 0 : -150000
    if (promo) {
      const wallOffer = sel.campaign === 'ceramic'
      lines.push({
        step: wallOffer ? 2 : 1,
        title: '日本官网活动优惠|発売記念割引',
        label: wallOffer ? '陶瓷墙板|セラミックパネル' : 'A 型肩汤|Aタイプ アクアフィール',
        code: 'PROMO150-' + sel.campaign.toUpperCase(),
        price: promo,
      })
      issues.push(
        '日本活动试算，截至 2027.03.31（含当日），适用性以经销商确认为准。|日本国内キャンペーン試算。2027年3月31日まで。適用は販売店にご確認ください。',
      )
    }
    const total = basic + opt + promo,
      inc = total + Math.round(total * 0.1)
    const model =
      'BA' +
      install +
      (pan ? 'W' : 'S') +
      '-' +
      size +
      'L' +
      (gran ? 'A' : 'B') +
      type +
      (size === '1620' && ['GRF', 'REC', 'MULTI'].includes(shape) ? '2' : '') +
      '-C+' +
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
      dimensions: dims[size],
      typeLabel: type + ' · ' + install,
    }
  }
  return {
    series: 'SPAGE',
    brand: 'LIXIL',
    edition: '2026.11',
    plans,
    steps,
    prices,
    base,
    build,
    offerPeriod,
  }
}
if (typeof module !== 'undefined') module.exports = spageCatalog
