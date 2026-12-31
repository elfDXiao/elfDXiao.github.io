// Build the order in dependency order. Each group selects only an enabled row.
function lixilShowerCatalog() {
  const toCny = typeof module === 'undefined' ? selectorCny : require('../../js/selector-money.js')
  const { prices, plans, surrounds, walls } = (
    typeof module === 'undefined' ? lixilShowerProducts : require('../data/products.js')
  )()
  const base = (type, size) => prices[size]?.[type]
  const dims = {
    1216: [1200, 1600],
    '0914': [900, 1400],
    '0912': [900, 1200],
    '0812': [800, 1200],
    '0808': [800, 800],
  }
  const nsSteps = [
    ['系列与规格|シリーズ・仕様', [43, 56, 70]],
    ['门位与地区|ドア位置・地域', [43, 56]],
    ['墙板|壁パネル', [56, 57]],
    ['地板与座椅|床・ベンチ', [58]],
    ['吊顶与照明|天井・換気・照明', [59]],
    ['门与隔断|ドア・間仕切り', [60, 61]],
    ['淋浴龙头|水栓', [62, 63]],
    ['花洒与滑杆|シャワー・フック', [64, 65]],
    ['镜子与收纳|ミラー・収納', [66]],
    ['扶手与安装|握りバー・据付', [67]],
    ['门窗与配件|額縁・その他', [67, 68, 69]],
  ]
  const spSteps = [
    '系列与规格|シリーズ・仕様',
    '门位与地区|ドア位置・地域',
    '内装与换气|内装・換気',
    '龙头与花洒|水栓・シャワー',
    '镜子与收纳|ミラー・収納',
    '安装与配件|据付・その他',
  ]
  const types = {
    UZ: ['Aqua Tower · 带座椅|アクアタワー・ベンチあり', 'type-UZ'],
    UX: ['OG1 顶喷 · 无座椅|シャワーシステム・ベンチなし', 'type-UX'],
    FZ: ['恒温龙头 · 带座椅|サーモ水栓・ベンチあり', 'type-FZ'],
    FX: ['恒温龙头 · 无座椅|サーモ水栓・ベンチなし', 'type-FX'],
    'SPB-EL': ['嵌入式 · 哑光白|ビルトイン・マットホワイト', 'SU08E'],
    'SPB-EH': ['嵌入式 · 白石纹|ビルトイン・ホワイトストーン', 'SU09D'],
    'SPP-EL': ['两面带外饰板 · 哑光白|ピットイン・マットホワイト', 'SU11D'],
  }
  const opt = (id, label, price = 0, img = null, reason = '', code = id) => ({
    id,
    label,
    price,
    img,
    reason,
    code,
  })
  const off = () => opt('off', '不选|なし', 0, null, '', '')
  const incompatible = '与当前配置不兼容|現在の仕様では選択不可'
  function build(input = {}, extras = [], rate = 0) {
    const plan = plans.find((p) => p.id === input.plan)
    if (plan)
      input = {
        ...plan.choices,
        family: plan.family,
        type: plan.type,
        size: plan.size,
        region: input.cold ? 'C' : 'H',
      }
    const groups = [],
      sel = {},
      lines = [],
      issues = []
    function group(step, key, title, options, standard = options[0].id, note = '') {
      const enabled = (id) => options.find((o) => o.id === id && !o.reason)
      const pick = enabled(input[key]) || enabled(standard) || options.find((o) => !o.reason)
      if (!pick) throw Error('No available option: ' + key)
      groups.push({ step, key, title, options, pick, standard, note })
      sel[key] = pick.id
      if (pick.id !== 'off' && !['size', 'family', 'type'].includes(key))
        lines.push({ step, title, label: pick.label, price: pick.price, code: pick.code })
      return pick.id
    }
    const add = (step, key, title, o) => group(step, key, title, [off(), o]) !== 'off'
    const sp =
      group(0, 'family', '淋浴系列|シリーズ', [
        opt('NS', 'NS · 4 种尺寸，可选座椅|NS・4サイズ、ベンチ選択可', 0, 'SU02G', '', ''),
        opt('SP', 'SP · 紧凑型，最小 800 × 800 mm|SP・コンパクトタイプ', 0, 'SU09D', '', ''),
      ]) === 'SP'
    const sizes = sp ? ['0812', '0808'] : ['1216', '0914', '0912', '0812']
    const size = group(
      0,
      'size',
      '内尺寸|内寸',
      sizes.map((s) => opt(s, dims[s].join(' × ') + ' mm')),
    )
    const big = size === '1216',
      small = size === '0812',
      mini = size === '0808',
      short = small || size === '0912'
    const type = group(
      0,
      'type',
      sp ? '结构与型号|構造・タイプ' : '型号|タイプ',
      (sp ? ['SPB-EL', 'SPB-EH', 'SPP-EL'] : ['UZ', 'UX', 'FZ', 'FX']).map((k) =>
        opt(
          k,
          types[k][0],
          0,
          k === 'SPB-EL' && mini ? 'SU10D' : types[k][1],
          base(k, size) ? '' : '仅限 0808|0808専用',
        ),
      ),
      sp ? 'SPB-EL' : 'UX',
      sp ? '实景为官方结构参考照片。|写真は公式の参考例。' : '参考照片含选装：UZ 0914、UX/FZ 0912、FX 0812。|UZ 0914、UX/FZ 0912、FX 0812のオプション付参考写真。',
    )
    const pit = type === 'SPP-EL',
      bench = type.endsWith('Z'),
      upper = type.startsWith('U'),
      uz = type === 'UZ',
      ux = type === 'UX'
    const spPages = pit ? [71, 76] : mini ? [71, 74, 75] : [71, 72, 73]
    const steps = sp
      ? spSteps.map((name, i) => ({ name, pages: i ? spPages : [70, ...spPages] }))
      : nsSteps.map(([name, pages]) => ({ name, pages }))
    const positions = mini ? ['R', 'L'] : ['RL', 'LR', 'RC', 'LC']
    const pos = group(
      1,
      'pos',
      '门位置|ドア位置',
      positions.map((id) =>
        opt(
          id,
          mini
            ? id === 'R'
              ? '右型|右仕様'
              : '左型|左仕様'
            : id.endsWith('C')
              ? '长边开门|長辺側'
              : '短边开门|短辺側',
          0,
          (sp ? 's' : bench ? 'z' : 'x') + id,
        ),
      ),
      sp && small ? 'RC' : positions[0],
    )
    const side = pos.endsWith('C')
    const cold =
      group(1, 'region', '地区|地域', [opt('H', '一般地区|一般地'), opt('C', '寒冷地区|寒冷地', 5000)]) ===
      'C'
    if (sp) spOptions()
    else nsOptions()
    installation()
    const model =
      (sp ? type.slice(0, 3) : 'NSPB') +
      '-' +
      size +
      'L' +
      (sel.floor.startsWith('9') ? 'A' : 'B') +
      type.slice(-2) +
      '-C+' +
      sel.region +
      pos
    if (plan)
      lines.unshift({
        step: 0,
        title: '实景方案|セットプラン',
        label: plan.id + ' · P.' + plan.page,
        price: 0,
        code: '',
      })
    else lines.push(...extras)
    const basic = base(type, size),
      optPrice = lines.reduce((n, l) => n + l.price, 0),
      total = basic + optPrice,
      inc = Math.round(total * 1.1)
    return {
      steps,
      groups,
      sel,
      lines,
      issues,
      plan,
      model,
      basic,
      opt: optPrice,
      total,
      inc,
      dimensions: dims[size],
      typeLabel: sel.family + ' · ' + type,
      rmb: toCny(inc, rate, 65),
    }
    function spOptions() {
      const eh = type === 'SPB-EH'
      group(2, 'wall', '整面墙板|全面張り', [
        eh
          ? opt('LZ', '白石纹 HN751|ホワイトストーン HN751', 0, 'sLZ')
          : opt('81', '哑光白 LE301|マットホワイト LE301', 0, 's81'),
      ])
      group(2, 'floor', 'FRP 地板|FRP床', [
        mini
          ? opt('DA', '凹凸纹灰 U61|凹凸模様 グレー U61', 0, 'sDA')
          : opt('BE', '岩纹白 N86|岩肌調 ホワイト N86', 0, 'sBE'),
      ])
      group(2, 'ceiling', '吊顶|天井', [
        opt('J0', '白色平顶 · 壁高 2000|平天井 ホワイト 2000', 0, mini ? 'sCeil' : 'sJ0'),
      ])
      group(2, 'light', '照明', [opt('CB', '薄型 LED × 1|スリム照明 1灯', 0, 'sCB')])
      group(2, 'door', '白色折门|折り戸 ホワイト', [
        opt(
          pit ? 'エ1' : mini ? '11' : 'W1',
          (pit ? '' : 'キレイドア · ') + '800 × 2000 mm',
          0,
          pit ? 'sE1' : mini ? 's11' : 'sW1',
        ),
      ])
      group(2, 'fan', '换气|換気', [
        opt(
          mini ? '2' : 'M',
          mini ? '吊顶换气扇 UF-24B|天井換気扇 UF-24B' : '吊顶换气扇 UF-27A|天井換気扇 UF-27A',
          0,
          mini ? 's2' : 'sM',
        ),
        ...(pit
          ? []
          : [
              opt('1', '壁挂换气扇|壁付換気扇', mini ? 10000 : 8600, 'fan1'),
              opt('C', '换气格栅|換気グリル', mini ? -14800 : -16200, 'fanC'),
              opt('N', '无换气设备|換気設備なし', mini ? -15900 : -17300),
            ]),
      ])
      if (pit)
        group(2, 'switch', '开关|スイッチ', [
          opt('standard', '照明与换气开关|照明・換気スイッチ', 0, 'switch', '', ''),
        ])
      group(3, 'faucet', '恒温龙头|サーモ水栓', [
        opt('QU', '壁挂式 Chromare S|壁付 クロマーレS', 0, 'sQU'),
        ...(mini
          ? []
          : [opt('D3', '自动停水|セルフストップ付', 69600, 'sD3', cold ? '仅限一般地区|一般地専用' : '')]),
      ])
      group(3, 'head', '手持花洒|シャワー', [
        opt('KH', '节水花洒 · 白|エコフルシャワー ホワイト', 0, 'sKH'),
        opt(
          'DH',
          '带开关 Eco Aqua · 白|スイッチ付エコアクア ホワイト',
          10000,
          'sDH',
          sel.faucet === 'D3' ? '不能搭配自动停水龙头|セルフストップ付不可' : '',
        ),
      ])
      group(3, 'rail', '花洒挂钩|シャワーフック', [
        opt('KA', '白色挂钩 × 2|ホワイト 2個', 0, 'sKA'),
        opt('LD', '白色滑杆 600L|スライドバー ホワイト 600L', 11000, 'sLD'),
      ])
      cover(3)
      group(4, 'storage', '收纳|収納', [
        mini
          ? opt('R1', '白色收纳面板|収納パネル ホワイト', 0, 'sR1')
          : opt('J2', '两层转角架 · 白|コーナー棚 2段 ホワイト', 0, 'sJ2'),
      ])
      group(4, 'mirror', '镜子|ミラー', [
        opt('NN', '无镜|ミラーなし'),
        mini
          ? opt('AA', '竖镜 300 × 800|タテ長ミラー 3080', 9500, 'sAA')
          : opt('EA', '镜子 150 × 550|ミラー 1555', 10000, 'sEA'),
      ])
      if (!mini) grip(4)
    }
    function cover(step) {
      add(
        step,
        'cover',
        '热水侧隔热罩|取付脚断熱カバー',
        opt('A80', (sel.faucet === 'QU' ? '14-1908-PU' : '14-1508-PU') + ' · N85', 980, 'A80'),
      )
    }
    function nsOptions() {
      const accent =
        group(2, 'layout', '铺贴方式|張り方', [
          opt('0', '全室同色|全面張り', 0, 'full'),
          opt('1', 'B 面跳色|アクセント張り B面', 0, 'accent'),
        ]) === '1'
      const bg = accent
        ? group(
            2,
            'surround',
            '周边墙板|ベースパネル',
            surrounds.map((id) => opt(id, walls.find((w) => w.id === id).label, 0, id)),
          )
        : null
      const column = surrounds.indexOf(bg) + 1
      const wall = group(
        2,
        'wall',
        accent ? 'B 面墙板 · 组合差价|アクセントパネル・組合せ差額' : '墙板|壁パネル',
        walls.map((w) => {
          const price = accent
            ? (w.premium ? 10000 : 0) - (bg === 'LE301' ? 20000 : 0)
            : w.premium
              ? 30000
              : w.id === 'LE301'
                ? -50000
                : 0
          return opt(
            w.id,
            w.label,
            price,
            w.id,
            w.codes[column] === '-' ? '请改用全室同色或其他墙板|全面張りまたは別柄を選択' : '',
            w.id + ' · ' + w.codes[column],
          )
        }),
        accent ? 'HN972' : 'HN301',
      )
      // P.57: HT243 is *1 only for its full-panel code XD; XU/R9/XT are *2.
      const mark = accent && wall === 'HT243' && ['HT541', 'HT613', 'HT611'].includes(bg)
        ? 2
        : walls.find((w) => w.id === wall).mark
      const dark =
        (!accent || !['HN301', 'LE301'].includes(bg)) && ((mark === 1 && !small) || (mark === 2 && big))
      const colors = [
        '白 N86|ホワイト N86',
        '米色 Y71|ベージュ Y71',
        '灰 U61|グレー U61',
        '深灰 N43|ダークグレー N43',
      ]
      const tileColors = [
        '白 K13UB|ホワイト K13UB',
        '黑 K18UB|ブラック K18UB',
        '浅棕 K14UB|ライトブラウン K14UB',
        '棕 K17UB|ブラウン K17UB',
        '浅灰 K16UB|ライトグレー K16UB',
        '深灰 K15UB|ダークグレー K15UB',
        '石白 IFD1UB|ストーンホワイト IFD1UB',
        '石灰 IFD5UB|ストーングレー IFD5UB',
      ]
      group(
        3,
        'floor',
        '地板|床',
        'BE BC BA BS CE CC CA CS 9C 9J 9B 9H 9G 9A 9K 9L'.split(' ').map((id, i) => {
          const name =
            i < 4
              ? ['岩纹', '岩肌調']
              : i < 8
                ? ['保温岩纹', 'サーモフロア']
                : ['200 mm 方砖', '200mm角タイル']
          const label = (i < 8 ? colors[i % 4] : tileColors[i - 8])
            .split('|')
            .map((c, j) => name[j] + ' · ' + c)
            .join('|')
          return opt(
            id,
            label,
            i < 4 ? 0 : i < 8 ? 30000 : (big ? 350000 : 210000) + (i >= 14 ? 20000 : 0),
            'floor' + id,
          )
        }),
      )
      if (sel.floor.startsWith('9'))
        issues.push(
          '方砖地板交期增加约两周，接单一周后不可更改或取消。|タイル床は納期＋2週間、受付1週間後から変更・キャンセル不可。',
        )
      if (bench)
        group(
          3,
          'bench',
          '全宽座椅|フルワイドベンチ',
          big
            ? [
                opt('B3', 'Granza 珍珠白|グランザ パールホワイト', 0, 'B3'),
                opt('B4', 'Granza 珍珠黑|グランザ パールブラック', 0, 'B4'),
              ]
            : [opt('A1', '白色 NW1|ホワイト NW1', 0, 'A1'), opt('A2', '黑色 N11|ブラック N11', 0, 'A2')],
        )
      const ceil = group(
        4,
        'ceiling',
        '平顶与壁高|平天井・壁高',
        ['J0', 'J1', 'J2', 'P0', 'P1', 'P2'].map((id, i) => {
          const h = 2000 + (i % 3) * 100
          return opt(
            id,
            (i < 3 ? '白色 ' : '黑色 ') + h + '|' + (i < 3 ? 'ホワイト ' : 'ブラック ') + h,
            (i % 3 ? 30000 : 0) + (i < 3 ? 0 : big ? 48000 : 24000),
            i < 3 ? 'white' : 'black',
          )
        }),
      )
      const black = ceil.startsWith('P'),
        height = 2000 + Number(ceil[1]) * 100,
        suffix = black ? 'b' : ''
      group(4, 'fan', '换气设备|換気設備', [
        opt('C', '换气格栅|換気グリル', 0, 'fanC' + suffix),
        opt('M', '吊顶换气扇|天井換気扇', 16200, 'fanM' + suffix),
        opt('U', '24 小时吊顶换气扇|常時換気扇', 36400, 'fanM' + suffix),
        opt('1', '壁挂换气扇|壁付換気扇', 24800, 'fan1'),
        opt(
          'P',
          '100V 浴暖干燥机 · 含 A55 晾衣杆|換気乾燥暖房機 A55付',
          171600,
          'fanP' + suffix,
          !big || upper || height === 2000 ? '仅限 1216 FZ/FX，壁高至少 2100|1216 FZ/FX・壁高2100以上' : '',
        ),
        opt('N', '无换气设备|換気設備なし', -1100),
      ])
      group(4, 'light', '照明', [
        opt(
          'GP',
          'LED 筒灯 × ' + (small ? 1 : 2) + '|ダウンライト ' + (small ? 1 : 2) + '灯',
          0,
          'GP' + suffix,
          small && black ? '黑顶请选双灯|ブラック天井は2灯' : '',
        ),
        ...(small ? [opt('GP2', 'LED 筒灯 × 2|ダウンライト 2灯', 28000, 'GP' + suffix, '', 'GP')] : []),
        opt(
          'QD',
          '竖向灯带与筒灯|タテライン照明',
          small ? 276000 : 248000,
          'QD',
          bench && side ? '带座椅时限 RL/LR|ベンチ付はRL/LRのみ' : '',
        ),
        opt(
          'CB',
          '薄型 LED|スリム照明',
          small ? -12600 : -40600,
          'CB',
          upper || black || dark ? '限 FZ/FX 白顶及适配墙板，见 P.57|FZ/FX・白天井・対応壁柄のみ' : '',
        ),
      ])
      doors(height)
      fittings(height)
    }

    function doors(h) {
      const narrow = bench && short
      const door = group(5, 'door', '门型|ドア', [
        opt('ケ1', '折门 800 × 2000|折り戸 800 × 2000', 0, 'fold'),
        opt(
          'ケE',
          '折门 900 × 2000|折り戸 900 × 2000',
          35000,
          'fold',
          small && side ? '0812 长边不可选|0812 RC/LC不可' : '',
        ),
        opt('A1', '平开门 800 × 2000|開き戸 800 × 2000', 45000, 'swing', narrow ? incompatible : ''),
        opt(
          'A8',
          '平开门 800 × 2100|開き戸 800 × 2100',
          50000,
          'swing',
          narrow || h < 2100 ? '请核对尺寸与壁高|サイズ・壁高を確認' : '',
        ),
        opt(
          'B1',
          '钢化玻璃平开门 800 × 2000|開き戸 強化ガラス 800 × 2000',
          180000,
          'swingB',
          narrow ? incompatible : '',
        ),
        opt(
          'オ1',
          '无框玻璃平开门 800 × 2000|テンパー開き戸 800 × 2000',
          439000,
          'temp',
          narrow ? incompatible : '',
        ),
        opt(
          'オ9',
          '无框玻璃平开门 800 × 2200|テンパー開き戸 800 × 2200',
          449000,
          'tempB',
          narrow || h !== 2200 ? '需壁高 2200 与适配尺寸|壁高2200・対応サイズのみ' : '',
        ),
        opt(
          'TE',
          '双扇玻璃移门 900 × 2000|テンパー2枚引き戸 900 × 2000',
          509000,
          'TE',
          side || short ? '仅限 1216、0914 的 RL/LR|1216・0914 RL/LRのみ' : '',
        ),
      ])
      const fold = door.startsWith('ケ'),
        swing = ['A1', 'A8', 'B1'].includes(door),
        glass = door === 'B1',
        high = door === 'オ9'
      group(
        5,
        'finish',
        '门色与面板|ドアカラー・面材',
        fold || swing
          ? [
              opt('4', '白色 WM|Sホワイト WM', 0, glass ? 'finish-glass-4' : 'finish-4'),
              opt('2', '黑色 K|ブラック K', 0, glass ? 'finish-glass-2' : 'finish-2'),
              opt('3', '银色 S1|シルバー S1', 0, glass ? 'finish-glass-3' : 'finish-3'),
              ...(glass ? [opt('8', '银色 · 乳白玻璃|シルバー 乳白', 0, 'finish-glass-8')] : []),
            ]
          : [
              ...(high
                ? []
                : door === 'TE'
                  ? [opt('5', '银色 · 镜面烟灰|シルバー ミラースモーク', 0, 'TE-silver')]
                  : [opt('3', '银色 · 透明玻璃|シルバー 透明', 0, 'finish-3-clear')]),
              opt('6', '黑色 · 烟黑玻璃|ブラック ブラックスモーク', door === 'オ1' ? 10000 : 0, door === 'TE' ? 'TE-black' : 'finish-6-smoke'),
            ],
        undefined,
        '实景为厂家代表照，黑色无框平开门图为2200高示例。|写真は公式参考例、黒テンパー開き戸は2200Hの例。',
      )
      if (swing) {
        group(
          5,
          'handle',
          '门把手|開き戸ハンドル',
          [
            opt('A', '树脂|樹脂', 0, 'ha', glass ? incompatible : ''),
            opt('B', '缎面|サテン調', glass ? 0 : 15000, 'hb'),
            opt('C', '镀铬|クロムメッキ', glass ? 10000 : 25000, 'hc'),
          ],
          glass ? 'B' : 'A',
        )
        add(5, 'doorTowel', '门外毛巾杆|ドア外タオル掛', opt('A60', '金属方杆|角形 メタル', 9000, 'A60'))
      }
      const canFix = !fold && door !== 'TE' && door !== 'A8' && (big || (!side && !bench))
      group(5, 'partition', '固定玻璃隔断 · 400W|間仕切りユニット FIX窓', [
        off(),
        ...[
          ['F40', '黑色 · 透明|ブラック 透明', 100000],
          ['F27', '银色 · 透明|シルバー 透明', 100000],
          ['F43', '黑色 · 烟黑|ブラック ブラックスモーク', 140000],
          ['F45', '黑色 · 烟黑|ブラック ブラックスモーク', 155000],
        ].map(([id, label, p]) =>
          opt(
            id,
            label
              .split('|')
              .map((x) => x + (id === 'F45' ? ' 2200H' : ' 2000H'))
              .join('|'),
            p,
            'partition-' + id,
            !canFix || high !== (id === 'F45')
              ? '需匹配门型、门高和门位，见 P.61|ドア・高さ・位置を確認'
              : '',
          ),
        ),
      ], 'off', '银透明与黑烟隔断为手册代表实景（黑烟图为2200H）；F40仅有黑色样，无匹配实景。|シルバー透明・黒スモークは参考写真（黒スモーク2200H）、F40は黒色見本のみ。')
    }
    function fittings(height) {
      const hit =
        ux &&
        short &&
        !sel.door.startsWith('ケ') &&
        height === (sel.door === 'A8' ? 2100 : sel.door === 'オ9' ? 2200 : 2000)
      const conflict = hit ? '门高与壁高相同，顶喷会干涉|ドア高と壁高が同じため不可' : ''
      const metal = 'OG1 壁挂恒温 · 金属|OG1 壁付サーモ メタル',
        black = 'OG1 壁挂恒温 · 黑|OG1 壁付サーモ ブラック'
      const f = group(
        6,
        'faucet',
        '淋浴龙头|水栓',
        upper
          ? [
              opt('G8', 'Aqua Tower · 银|アクアタワー シルバー', uz ? 0 : 272000, 'G8', conflict),
              opt('G9', 'Aqua Tower · 黑|ブラックアクアタワー', uz ? 50000 : 322000, 'G9', conflict),
              opt('H3', 'OG1 顶喷 · 金属|シャワーシステム OG1 メタル', uz ? -272000 : 0, 'H3'),
              opt(
                'H4',
                'OG1 顶喷 · 黑|シャワーシステム OG1 ブラック',
                (uz ? -182000 : 90000) + (cold ? 10000 : 0),
                'H4',
              ),
              ...(uz
                ? []
                : [
                    opt('G1', 'Aqua Neo · 白|アクアネオ ホワイト', 272000, 'G1'),
                    opt('G2', 'Aqua Neo · 黑|アクアネオ ブラック', 272000, 'G2'),
                    opt('D1', metal, cold ? -145200 : -146500, 'D1'),
                    opt('D2', black, cold ? -85200 : -96500, 'D2'),
                  ]),
            ]
          : [
              opt('QU', '壁挂恒温 Chromare S|壁付サーモ クロマーレS', 0, 'QU'),
              opt('D1', metal, 78600, 'D1'),
              opt('D2', black, cold ? 138600 : 128600, 'D2'),
              opt('DT', 'GB2 壁挂恒温|GB2 壁付サーモ', 54500, 'DT'),
              opt('E1', '紧凑按压式|コンパクトプッシュ', 59400, 'E1'),
            ],
        uz ? 'G8' : ux ? 'H3' : 'QU',
      )
      const hug = ux && ['D1', 'D2'].includes(f),
        tower = ['G8', 'G9'].includes(f),
        dark = ['G9', 'H4', 'D2'].includes(f)
      if (hug)
        group(
          6,
          'hug',
          '环抱花洒（必选）|ボディハグシャワー（必須）',
          [
            opt('A', '白色|ホワイト', 280000, 'hugA', dark ? '仅配 D1|D1専用' : ''),
            opt('B', '黑色|ブラック', 280000, 'hugB'),
          ],
          dark ? 'B' : 'A',
        )
      if (['H3', 'H4', 'D1', 'D2', 'QU', 'E1'].includes(f)) cover(6)
      // P.64. Hose finish, switch, and SPA are separate product codes.
      const heads = [
        opt(
          'AA',
          '直杆花洒 · 金属|ストレート メタル調',
          upper ? 0 : 2000,
          'headAA',
          dark ? incompatible : '',
        ),
        opt(
          'AD',
          '直杆花洒 · 黑|ストレート ブラック',
          upper ? 22300 : 24300,
          'headAD',
          dark ? '' : '需黑色塔柱或黑色 OG1|ブラック水栓専用',
        ),
      ]
      for (const letter of 'BCFG') {
        const white = 'BF'.includes(letter),
          premium = 'BC'.includes(letter)
        for (const prefix of 'CEDF') {
          const spa = 'EF'.includes(prefix),
            sw = 'DF'.includes(prefix)
          const price = (upper ? 5000 : premium ? 7000 : 0) + (spa ? 12000 : 0) + (sw ? 10000 : 0)
          const label =
            (sw ? '带开关 ' : '') +
            'Eco Aqua' +
            (spa ? ' SPA' : '') +
            (white ? ' 白' : ' 黑') +
            (premium ? ' · 金属线软管' : ' · 金属色软管') +
            '|' +
            (sw ? 'スイッチ付' : '') +
            'エコアクア' +
            (spa ? 'SPA' : '') +
            (white ? ' ホワイト' : ' ブラック') +
            (premium ? ' メタリックライン' : ' メタル調')
          heads.push(
            opt(
              prefix + letter,
              label,
              price,
              'head' + prefix + (white ? 'B' : 'C'),
              dark || (upper && !premium)
                ? incompatible
                : upper && sw && !f.startsWith('G')
                  ? '顶喷系统和环抱花洒不能配开关款|スイッチ付不可'
                  : '',
            ),
          )
        }
      }
      group(7, 'head', '手持花洒|シャワーヘッド', heads, dark ? 'AD' : upper ? 'AA' : 'CF')
      const hooks = {
        BA: opt(
          'BA',
          '金属挂钩 × ' + (upper ? 1 : 2) + '|シャワーフック ' + (upper ? 1 : 2) + '個',
          uz ? 0 : ux ? 2500 : -25000,
          'BA',
        ),
        DG: opt(
          'DG',
          'Full Fall 滑杆 800L|フルフォールスライドバー 800L',
          0,
          'DG',
          sel.fan === 'P' && height === 2100 ? '浴暖干燥机需壁高 2200|暖房機と壁高2100不可' : '',
        ),
        MD: opt('MD', '金属滑杆 600L|スライドバー メタル 600L', -14000, 'MD'),
        NN: opt('NN', '龙头内置挂钩|水栓一体型', uz ? -2500 : 0),
      }
      for (const [id, len, p] of [
        ['GC', 800, uz ? 27500 : 30000],
        ['HC', 800, uz ? 33500 : 36000],
        ['GB', 1000, 33000],
        ['HB', 1000, 39000],
        ['GD', 600, -5000],
        ['HD', 600, 1000],
      ]) {
        const b = id.startsWith('H')
        hooks[id] = opt(
          id,
          (b ? '黑色' : '金属') +
            '滑动扶手 ' +
            len +
            'L|スライドフック付握りバー ' +
            (b ? 'ブラック ' : 'メタル ') +
            len +
            'L',
          p,
          b ? 'railHC' : 'GC',
        )
      }
      const allowed = upper
        ? tower
          ? dark
            ? ['HC']
            : ['BA', 'GC', 'HC']
          : hug
            ? dark
              ? ['HB']
              : ['GB', 'HB']
            : ['NN']
        : dark
          ? ['HD']
          : ['DG', 'GD', 'HD', 'MD', 'BA']
      group(
        7,
        'rail',
        '挂钩与滑杆|シャワーフック',
        allowed.map((k) => hooks[k]),
      )
      if (bench)
        group(
          7,
          'hose',
          '软管挂钩|ホースフック',
          tower
            ? [opt('N', '无挂钩|なし')]
            : [
                ...(dark ? [] : [opt('2', '金属|メタル調', uz ? 3000 : 0, 'hose2')]),
                ...(uz && !dark ? [] : [opt('4', '黑色|ブラック', uz ? 3000 : 0, 'hose4')]),
              ],
        )
      group(8, 'mirror', '镜子|ミラー', [
        opt('NN', hug ? '环抱花洒自带镜子|ボディハグ付属' : '无镜|ミラーなし'),
        opt('EA', '镜子 150 × 550|ミラー 1555', 10000, 'EA', hug ? incompatible : ''),
        opt(
          '3D',
          '竖长镜 15199|スリットミラー 15199',
          58500,
          'slit',
          tower && height === 2200 ? '' : '需 Aqua Tower 与壁高 2200|アクアタワー・壁高2200専用',
        ),
        opt(
          '3E',
          '竖长镜 15179|スリットミラー 15179',
          56500,
          'slit',
          tower && height !== 2200 ? '' : '需 Aqua Tower 与壁高 2000/2100|アクアタワー・壁高2000/2100専用',
        ),
      ])
      const fix = sel.partition !== 'off'
      group(
        8,
        'storage',
        '收纳架|収納棚',
        [
          ['2G', '金属 180 双层|メタル 180W 2段', 0, 'metal'],
          ['2T', '黑色 180 双层|ブラック 180W 2段', 12000, 'metalB'],
          ['L2', '金属 290 双层|メタル 290W 2段', 18000, 'long'],
          ['L1', '金属 290 单层|メタル 290W 1段', -2000, 'long'],
          ['2Q', '黑色 290 双层|ブラック 290W 2段', 30000, 'longB'],
          ['1Q', '黑色 290 单层|ブラック 290W 1段', 4000, 'longB'],
          ['A2', '透明转角架 双层|コーナー棚 クリア 2段', -4000, 'corner'],
          ['NN', '无收纳架|収納棚なし', -22000],
        ].map(([id, label, p, img], i) =>
          opt(
            id,
            label,
            p + (upper ? 0 : 4000),
            img,
            (i < 2 ? small && hug : i < 6 ? fix && !big : i === 6 && fix && short)
              ? '尺寸及隔断或花洒限制，见 P.66|サイズと設備の制限あり'
              : '',
          ),
        ),
        upper ? '2G' : 'A2',
      )
      group(8, 'towel', '毛巾架|タオル掛', [
        opt('N', '不装|なし'),
        opt('R', '金属 200L|メタル 200L', 14000, 'tR'),
        opt('S', '黑色 200L|ブラック 200L', 27000, 'tS'),
        opt('E', '毛巾环|タオルリング', 6000, 'ring'),
      ])
    }

    function grip(step) {
      const bars = [25000, 20000, 17000, 38000, 20000, 15000, 12000, 28000].map((p, i) => {
        const white = i >= 4,
          l = i % 4 === 3,
          length = ['800', '600', '400', '600 × 600'][i % 4]
        return opt(
          'A' + (13 + i),
          (white ? '白色' : '金属') +
            ' ' +
            length +
            ' mm|' +
            (white ? 'ホワイト' : 'メタル') +
            ' ' +
            length +
            ' mm',
          p,
          (l ? 'l' : 'g') + (white ? 'W' : 'M'),
        )
      })
      group(step, 'grip', '扶手|握りバー', [off(), ...(sp ? bars.slice(4) : bars)])
    }
    function installation() {
      const step = sp ? 5 : 9,
        extra = sp ? 5 : 10,
        tile = sel.floor.startsWith('9'),
        fix = !sp && sel.partition !== 'off'
      if (!sp) grip(step)
      if (!mini) {
        group(step, 'pipe', '冷热水配管|給水給湯配管', [
          opt('J', '穿墙接头 Rc 1/2|壁貫通金具 Rc 1/2', 0, 'pipe'),
          opt(
            '2',
            'E 面连接|E面接続',
            16000,
            'pipeE',
            big || bench || fix || sel.door === 'TE' ? incompatible : '',
          ),
        ])
        group(step, 'mount', '安装方式|下部据付方法', [
          opt('L', '螺栓脚|ボルト脚'),
          opt('M', '加高 40 mm|ボルト脚 40mmアップ', 2000),
          opt(
            'H',
            '木结构吊架|吊架台 木軸用',
            big ? 150000 : tile ? 50000 : 41000,
            null,
            big && bench ? incompatible : '',
          ),
          opt(
            'J',
            '2×4 吊架|吊架台 2×4工法用',
            big ? 150000 : tile ? 68000 : 58000,
            null,
            (big && bench) || sel.door === 'TE' ? incompatible : '',
          ),
        ])
      }
      const hung = ['H', 'J'].includes(sel.mount)
      if (!mini) {
        const windows = [
          ['F01', '白色 190D|ホワイト 190D', 26000],
          ['F02', '黑色 190D|ブラック 190D', 26000],
          ['F05', '白色 290D|ホワイト 290D', 36000],
          ['F06', '黑色 290D|ブラック 290D', 36000],
          ['F46', '浅木色 290D|ライトウッド 290D', 62000],
          ['F47', '中木色 290D|ミディアムウッド 290D', 62000],
          ['F48', '深木色 290D|ダークウッド 290D', 62000],
        ]
        group(
          extra,
          'window',
          '窗框与洞口加固|窓額縁・補強',
          [
            off(),
            ...windows
              .filter(([id]) => !sp || ['F01', 'F05'].includes(id))
              .map(([id, label, p]) =>
                opt(
                  id,
                  label
                    .split('|')
                    .map((c) => c + (p === 62000 ? ' 1522 × 1500' : ' 1000 × 1000'))
                    .join('|'),
                  p + 5900,
                  'win-' + ({ F01: 'w', F02: 'k', F05: 'w', F06: 'k', F46: 'p', F47: 'm', F48: 'd' }[id]),
                ),
              ),
            opt('F11', '仅加固洞口|窓開口補強のみ', 5900),
          ],
          'off',
          '窗框套件含洞口加固件 ¥5,900。|額縁には補強セット ¥5,900 を含みます。',
        )
      }
      if (!pit) {
        const tall = ['A8', 'オ9'].includes(sel.door)
        const wide = ['ケE', 'TE'].includes(sel.door)
        group(extra, 'frame', '门框|ドア額縁', [
          off(),
          ...['S90', 'S92', 'S93', 'S94', 'S95', 'S08'].slice(0, sp ? 4 : 6).map((id, i) => {
            const depth = [98, 125, 155, 210, 210, 155][i]
            return opt(
              id,
              (i === 4 ? '黑色' : i === 5 ? '带隔断 · 白' : '白色') +
                ' ' +
                depth +
                ' mm|' +
                (i === 4 ? 'ブラック' : i === 5 ? 'FIX窓用 ホワイト' : 'ホワイト') +
                ' ' +
                depth +
                ' mm',
              [30000, 40000, 40000, 55000, 70000, 65000][i],
              id === 'S95' ? 'frame-black' : 'frame',
              tall || fix !== (id === 'S08') ? '请核对门高及隔断|高さ・間仕切りを確認' : '',
            )
          }),
        ])
        add(
          extra,
          'trim',
          '装饰边框|化粧枠',
          opt(
            'S96',
            '白色|ホワイト',
            16000,
            'S96',
            wide || ['off', 'S90', 'S08'].includes(sel.frame)
              ? '需适配门型和 125–210 mm 普通门框|対応額縁が必要'
              : '',
          ),
        )
        add(
          extra,
          'sill',
          '门槛饰板|ドア用化粧下枠',
          opt('S97', '白色|ホワイト', 25000, 'S97', wide || fix ? incompatible : ''),
        )
      }
      const noHang = hung ? '吊架不可选|吊架台不可' : ''
      add(extra, 'glue', '地脚胶|床ボルト脚用接着剤', opt('S26', '地脚胶|接着剤', 5200, null, noHang))
      add(extra, 'drain', '排水软管|排水フレキホース', opt('S25', '软管及接头|ホース・ソケット', 5600, 'S25'))
      if (!mini)
        add(
          extra,
          'condensate',
          '冷凝排水管|ドレン排水管',
          opt(
            'S81',
            'B 面|B面',
            32000,
            'condensate',
            noHang || (bench && short && sel.mirror !== 'NN' ? incompatible : ''),
          ),
        )
      const rubber =
        !sp &&
        add(extra, 'rubber', '减震垫|防振ゴム', opt('S13', '橡胶减震垫|防振ゴム', 30000, 'S13', noHang))
      const plate = add(
        extra,
        'plate',
        '地梁托板|根太受けプレート',
        opt(
          'S14',
          '托板|プレート',
          mini ? 2400 : big ? 3600 : tile ? 2900 : 2600,
          'S14',
          noHang || (rubber ? incompatible : ''),
        ),
      )
      if (!mini) {
        const blocked = noHang || (rubber || plate ? incompatible : '')
        group(extra, 'bracket', '避管支架|配管避け架台', [
          off(),
          opt('S85', '仅支架|架台のみ', 1800, 'bracket', blocked),
          opt('S83', '支架与螺栓脚|架台＋ボルト脚', 2000, 'bracket', blocked),
        ])
        if (!big)
          group(extra, 'leg', '偏移脚|位置ずらし用後付脚', [
            off(),
            opt('S86', '仅连接座|後付ボスのみ', 1000, 'leg', noHang || (rubber ? incompatible : '')),
            opt(
              'S84',
              '连接座与螺栓脚|後付ボス＋ボルト脚',
              1200,
              'leg',
              noHang || (rubber ? incompatible : ''),
            ),
          ])
      }
      if (!sp) {
        add(
          extra,
          'holes',
          '工厂预开孔|工場壁穴加工',
          opt('factory', '追加壁孔加工|追加加工', 2000, null, '', 'P.69'),
        )
        if (sel.grip !== 'off') {
          const l = ['A16', 'A20'].includes(sel.grip)
          add(
            extra,
            'reinforce',
            '扶手后装加固件|後付補強金具',
            opt(
              'reinforce',
              l ? 'L 型' : 'I 型',
              l ? 6000 : 4000,
              null,
              '',
              'URP-M6-50S(' + (l ? 3 : 2) + ')/' + (Number(sel.grip.slice(1)) < 17 ? 'CH' : 'W'),
            ),
          )
        }
      }
    }
  }
  return {
    brand: 'LIXIL',
    series: 'NS/SP',
    edition: '2026.08',
    prices,
    plans,
    base,
    build,
    quoteTitle: '整体淋浴报价单|シャワーユニット見積書',
  }
}
if (typeof module !== 'undefined') module.exports = lixilShowerCatalog
