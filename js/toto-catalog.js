// TOTO 2026.12 · P.94–145,154–155 / P.132–177. All differences are pre-tax JPY.
function totoCatalog(a, plans) {
  const series = a ? 'Sazana' : 'Synla'
  const types = a ? 'PTSNF' : 'GBRDC'
  const sizes = [
    '1624',
    '1620',
    '1717',
    '1616',
    '1317',
    '1216',
    ...(a ? ['1116', '1818'] : []),
    '1618',
    ...(a ? ['1220'] : []),
  ]
  const prices = a
    ? {
        P: [2168, 1868, 1640, 1568, 1540, 1468, 1458, 1868, 1731, 1730],
        T: [1861, 1561, 1333, 1261, 1233, 1161, 1151, 1561, 1424, 1423],
        S: [1816, 1516, 1288, 1216, 1188, 1116, 1106, 1516, 1379, 1378],
        N: [1634, 1334, 1106, 1034, 1006, 934, 924, 1334, 1197, null],
        F: [null, 1994, null, 1694, null, null, null, null, 1857, null],
      }
    : {
        G: [3861, 3571, 3367, 3278, null, null, 3398],
        B: [3522, 3232, 3028, 2939, null, null, 3059],
        R: [2968, 2678, 2474, 2385, null, null, 2505],
        D: [2411, 2121, 1917, 1828, 1804, 1742, 1948],
        C: [2035, 1745, 1541, 1452, 1428, 1366, 1572],
      }
  const base = (type, size) => prices[type][sizes.indexOf(size)] * 1000
  // Inner depth/width, minimum installation depth/width (mm).
  const dims = {
    1624: [1600, 2400, 1670, 2470],
    1620: [1600, 2000, 1670, 2070],
    1717: [1650, 1650, 1700, 1700],
    1616: [1600, 1600, 1670, 1670],
    1317: [1300, 1650, 1350, 1700],
    1216: [1200, 1600, 1250, 1650],
    1116: [1150, 1600, 1200, 1650],
    1818: [1750, 1800, 1800, 1850],
    1618: [1600, 1800, 1650, 1850],
    1220: [1200, 2000, 1250, 2050],
  }
  const features = {
    P: '触控龙头 · 地面冲洗 · 筒灯|タッチ式・床ワイパー・ダウンライト',
    T: '易洁龙头 · 分体置物架|お掃除ラクラク水栓・セパレート収納',
    S: '易洁龙头 · 双层置物架|お掃除ラクラク水栓・収納棚',
    N: '快干地板 · 半球灯|カラリ床・半球形照明',
    F: '坐凳台面 · 浴缸侧扶手|ベンチ・インテリアバー',
    G: '智能触控 · 双模式顶喷|スマートタッチ・オーバーヘッド',
    B: '靠背式触控 · 坐凳|背もたれ一体・カームベンチ',
    R: '双向触控 · 通长台面|2WAY・ウォールtoウォール',
    D: '肩腰乐汤 · W730 台面|楽湯・W730 カウンター',
    C: 'W500 台面 · 乐汤可选|W500・楽湯オプション',
  }
  const steps = [
    ['尺寸与型号|サイズ・タイプ', [94, 95, 96, 97, 154, 155], [132, 133, 134, 135]],
    ['门位与架台|ドア位置・架台', [97, 95, 141, 142], [132, 133, 176]],
    ['墙面|壁柄', [98, 99, 100], [136, 137, 138, 139]],
    ['浴缸|浴槽', [101, 102, 103, 104], [140, 141, 142]],
    ['地板与顶棚|床・天井', [105], [142, 154]],
    ['台面|カウンター', [106, 107], [143]],
    ['清洁|洗浄', [111, 112, 122, 123], [144, 145, 160, 161]],
    ['照明|照明', [107, 135], [146]],
    ['换气与暖房|換気・暖房', [113, 114, 124, 125, 126], [147, 148, 162, 163, 164]],
    ['龙头与花洒|水栓・シャワー', [108, 109, 110, 128], [149, 150, 151, 167]],
    ['浴镜与收纳|鏡・収納', [120, 115, 116], [152, 153, 154, 155]],
    ['浴室门|ドア', [117, 118, 119], [156, 157, 158]],
    ['舒适选配|オプション', [121, 133, 134, 135, 127, 139, 140], [159, 165, 166, 175]],
    [
      '其他配件|追加部材',
      [129, 130, 131, 132, 136, 137, 138, 143, 144, 145],
      [168, 169, 170, 171, 172, 173, 174, 176, 177],
    ],
  ].map(([name, x, y]) => ({ name, pages: a ? x : y }))
  const codes = (
    a
      ? '1W 1V 1D 1S 3C 1Z 3D 3B 1B 1P 1X 1R 1Q 1T 1F 3A 1Y 3S 1G 1U 1N 1A 3F 3G 3R 1E 3E 1C 1H 1J 1K 1L 1M 3J 3K'
      : '1D 1C 1V 1I 1H 1G 3D 1F 3E 3A 3C 1B 1A 1E 3J 3K 1W 1K 1S 1Z 1M 1P 1X 1Y 1Q 1R 1L 1J 1T 1N 3F 3B 1U 3G 3H'
  ).split(' ')
  const patterns = (
    a
      ? 'オーリスホワイト オーリスベージュ パティオベージュ パティオグレー デイタイルブルー リノメタルグレー セルバテラコッタ セルバネイビー マルキーナグレー サバナグレー プチテラゾベージュ グラーニグレー フロールベージュ ロブストマットグレージュ クレアライトグレー スパイスチーク ブロックチーク グレイッシュウォルナット ノルディグレーウッド ボタニックグラスグリーン マテリアルアロマピンク ミネラホワイト プレシアホワイト アルドライトグレー プラナスブラウンウッド ミディアムウッドN フィカライトウッド ライトウッドN ビスクトラバーチン プラナスホワイトウッド プリエベージュ プリエホワイト ベーシスホワイト プリエエボニー プリエダークグレー'
      : 'アジャックスホワイト オーレグレージュ トラバーチングレージュ ファルダブラック ストーリアグレー ストーリアブラック ピエトラグレー ペトラアイボリー ミロアホワイト シルバーストーンブラック ブラスブラック ラメールピンク ラメールブルー ラメールグリーン コラーロベージュ リューレホワイト サンドストーンベージュ オンドリーベージュ ピアクレアソフトグレー オニシアータグレー クラフティブラック エンペラブラック コンフォウォルナット ベトンホワイト ブランシュオーク グレイッシュオーク ノワウッド リーセオーク マニフィークチェリー ペルルグレー ミネラホワイト プレザグレー ラセットウッド エニーホワイトベージュ エニーホワイトグレー'
  ).split(' ')
  const surrounds = a
    ? { J: '3D', L: '3B', H: '1X', B: '1A', K: '3E', C: '1C', D: '1J', E: '1K', F: '1L', G: '1M' }
    : {
        C: '1H',
        M: '1G',
        B: '3E',
        D: '1Y',
        H: '1Q',
        I: '1R',
        E: '1N',
        L: '3F',
        F: '3B',
        G: '1U',
        J: '3G',
        K: '3H',
      }
  const grade = (code) => (a ? [4, 22, 30, 35] : [16, 31, 33, 35]).findIndex((n) => codes.indexOf(code) < n)
  const wallZh = (a
    ? '奥利斯白 奥利斯米色 庭院米色 庭院灰 蓝色砖纹 金属灰 陶土色 深海军蓝 马基纳灰 萨瓦纳灰 细粒水磨石米色 格拉尼灰 花卉米色 哑光灰米色 克莱尔浅灰 香料柚木 拼接柚木 灰调胡桃木 北欧灰木 植物草绿 芳香粉 矿物白 普蕾西亚白 阿尔多浅灰 布朗棕木 中色木纹N 菲卡浅木 浅木纹N 米色洞石 白木纹 普利耶米色 普利耶白 基础白 普利耶乌木色 普利耶深灰'
    : '阿贾克斯白 暖灰米色 灰米洞石 法尔达黑 斯托利亚灰 斯托利亚黑 石纹灰 象牙石纹 米洛亚白 银石黑 黄铜黑 海洋粉 海洋蓝 海洋绿 珊瑚米色 琉璃白 砂岩米色 暖米色 柔和浅灰 玉石灰 工艺黑 帝王黑 胡桃木 混凝土白 白橡木 灰橡木 深色木纹 里瑟橡木 樱桃木 珍珠灰 矿物白 普雷扎灰 赤褐木纹 柔白米色 柔白灰色').split(' ')
  const wallName = (c) => {
    const level = ['Premium', 'High II', 'High I', 'Basic'][grade(c)] + ' · '
    const index = codes.indexOf(c)
    return level + wallZh[index] + '|' + level + patterns[index]
  }
  const defaults = {
    P: '3AF',
    T: '3CF',
    S: '1ZF',
    N: '1L',
    F: '3DF',
    G: '1VD',
    B: '1XL',
    R: '1LL',
    D: '1ZK',
    C: '1WJ',
  }
  // Each group resolves against earlier groups only. Rebuild from valid selections to
  // prevent stale prices when the type, size, material or upstream option changes.
  function build(input = {}, extras = [], rate = 0) {
    const preset = plans.find((p) => p.id === input.plan)
    if (preset)
      input = {
        size: preset.size,
        type: preset.type,
        pos: input.pos,
        stand: input.stand,
        plan: preset.id,
        cold: input.cold,
      }
    const sel = {},
      groups = [],
      issues = []
    const none = ['-', '不选|なし'],
      standard = ['-', '标准配置|基本仕様']
    function group(step, key, title, rows, initial, note = '') {
      const options = rows.map(([id, label, price = 0, img, reason, code = id]) => ({
        id,
        label,
        price,
        img,
        reason,
        code: code === '-' ? '' : code,
      }))
      const valid = (id) => options.find((o) => o.id === id && !o.reason)
      const pick = valid(input[key]) || valid(initial) || options.find((o) => !o.reason)
      if (!pick) throw Error(key)
      sel[key] = pick.id
      groups.push({ step, key, title, options, pick, note })
      return pick.id
    }
    const z = group(
      0,
      'size',
      '浴室净尺寸 · 深 × 宽 (mm)|内法寸法 · D × W (mm)',
      sizes.map((id) => [id, dims[id].slice(0, 2).join(' × '), 0, id]),
      a ? '1620' : '1616',
    )
    const t = group(
      0,
      'type',
      '基本规格 · 未税日元|基本仕様 · 税抜価格',
      [...types].map((id) => [id, features[id], 0, id, !base(id, z) && '此尺寸不可选|サイズ対象外']),
      a ? 'T' : 'G',
    )
    const is = (str) => str.includes(t),
      inSize = (...arr) => arr.includes(+z)
    const big = inSize(1624, 1620, 1618, 1818),
      small = inSize(1317, 1216, 1116, 1220),
      superWide = z === '1624'
    const N = t === 'N',
      F = t === 'F',
      P = t === 'P',
      premium = is('GBR'),
      wiper = P || premium
    const invalid = '当前规格不可选|仕様対象外'
    const door = group(
      1,
      'pos',
      '门位|ドア位置',
      [...'ABCD'].map((x, i) => [
        x,
        [
          '左缸 · 正面右开口|浴槽左・手前',
          '左缸 · 右侧开口|浴槽左・右側',
          '右缸 · 正面左开口|浴槽右・手前',
          '右缸 · 左侧开口|浴槽右・左側',
        ][i],
        0,
        'door' + x,
      ]),
    )
    const stand = group(
      1,
      'stand',
      '架台高度|架台の高さ',
      [...'FSRH'].map((x, i) => [x, 'H ' + [197, 350, 450, 550][i] + ' mm']),
    )
    const model = (a ? 'HTA' : 'HLV') + z + 'U' + t + (a ? 'X1' : 'X4') + door + stand
    const slim = inSize(1624, 1620, 1616) && !is('FB')
    const slimIndex = groups.length
    if (stand === 'F') {
      const framePrice = big ? 52300 : inSize(1717, 1616) ? 41800 : 31400
      group(1, 'frame', '架台调整|架台調整', [
        standard,
        ['CTA06', 'H 227–250 mm', 3150],
        ['CTA08', 'H 250–300 mm', 3150],
        ['CGA06', '通用吊架|汎用吊架台', framePrice, null, z === '1220' && invalid],
        ['CGA16', '105 mm 吊架|105角用', framePrice, null, !inSize(1717, 1317) && invalid],
        [
          'CGA10',
          '2×4 吊架|2×4吊架台',
          inSize(1620, 1618) ? 104500 : 57500,
          null,
          !inSize(1620, 1717, 1616, 1618) && invalid,
        ],
      ])
    }
    group(1, 'pipe', '选配管路|オプション配管', [
      none,
      ['DHP05', '给水给热水|給水給湯', 17800],
      ['DHP08', '给水给热水＋追焚|給水給湯・追いだき', 26600],
      ['YCA07', '追焚管|追いだき', 17800],
    ])
    const def = defaults[t]
    const mode = group(
      2,
      'layout',
      '铺贴方式|壁プラン',
      [
        ['1', '正面跳色|正面アクセント', 0, 'layout-1'],
        ['2', '浴缸侧跳色|浴槽横アクセント', 0, 'layout-2'],
        ['0', '四面同色|4面同色', 0, 'layout-0'],
      ],
      N ? '0' : '1',
    )
    const full = mode === '0',
      prefix = a ? 'EW' : 'EQ'
    const offset = a ? (N ? 21000 : 0) : t === 'G' ? 0 : premium ? 10600 : 74200
    const wall = group(
      2,
      'wall',
      full ? '四面墙板|4面同色' : '主墙板|アクセントパネル',
      codes
        .filter((c, i) => (full ? !a || i < 33 : a ? ![21, 31, 32].includes(i) : ![30, 33, 34].includes(i)))
        .map((c) => [
          c,
          wallName(c),
          full
            ? offset + (a ? [105000, 63000, 21000, -21000] : [31800, -10600, -53000, -95400])[grade(c)]
            : 0,
          'w' + c,
          null,
          full ? prefix + 'A' + c : '',
        ]),
      def.slice(0, 2),
    )
    if (!full) {
      const grid = a
        ? [
            [73500, 42000, 10500],
            [63000, 31500, 0],
            [52500, 21000, -10500],
            [42000, 10500, -21000],
          ]
        : [
            [31800, 0, -31800, -63600],
            [21200, -10600, -42400, -74200],
            [10600, -21200, -53000, -84800],
          ]
      group(
        2,
        'surround',
        '周边墙板 · 显示整套差价|周辺パネル・合計差額',
        Object.entries(surrounds).map(([id, c]) => [
          id,
          wallName(c),
          offset + grid[grade(wall)][grade(c) - (a ? 1 : 0)],
          'w' + c,
          c === wall && '请选择四面同色|4面同色を選択',
          prefix + id + (+wall[0] + (+mode - 1)) + wall[1],
        ]),
        def[2],
      )
    }
    const colors = ['白色|ホワイト', '米色|ベージュ', '粉色|ピンク', '浅绿|アクア', '黑色|ブラック']
    let tub, material, lid, joy
    if (a) {
      const shapes = superWide
        ? 'V'
        : F || z === '1116'
          ? 'R'
          : small
            ? 'LRK'
            : inSize(1620, 1618, 1818)
              ? 'LKSW'
              : 'LKS'
      const labels = {
        V: '超宽型|スーパーワイド',
        R: '圆弧型|ラウンド',
        L: '舒躺型|ゆるリラ',
        K: '摇篮型|クレイドル',
        S: '方形|スクエア',
        W: '宽型|ワイド',
      }
      tub = group(
        3,
        'tub',
        '浴缸形状|浴槽形状',
        [...shapes].map((c) => {
          const band = z === '1116' || z === '1717' ? z : small ? 'compact' : 'std'
          const length = {
            '1116': { R: 1080 }, '1717': { L: 1550, K: 1550, S: 1460 },
            compact: z === '1317' ? { L: 1223, R: 1220, K: 1220 } : { L: 1123, R: 1130, K: 1120 },
            std: { V: 1380, L: 1500, K: 1500, S: 1410, W: 1450, R: 1470 },
          }[band][c]
          const label = labels[c].split('|').map((name) => name + ' · ' + length + ' mm').join('|')
          return [c, label, 0, 'tub-' + band + '-' + c, null, '']
        }),
        undefined,
        small && z !== '1116' ? '图中括号内为 1317，括号外为 1216 和 1220。|図の括弧内は1317、括弧外は1216・1220です。' : '',
      )
      material = group(
        3,
        'mat',
        '材质与排水|材質・排水栓',
        [
          ...(!superWide ? [['B', 'FRP · 一键排水|FRP・ワンプッシュ', N ? 10500 : 0, 'BW', null, '']] : []),
          [
            'L',
            '人造大理石 · 一键排水|人大・ワンプッシュ',
            superWide ? 0 : N ? 135900 : 125400,
            'LW',
            null,
            '',
          ],
          ...(N && !superWide ? [['N', 'FRP · 橡胶塞|FRP・ゴム栓', 0, 'BW', null, '']] : []),
        ],
        N ? 'N' : 'B',
      )
      group(
        3,
        'color',
        '浴缸颜色|浴槽カラー',
        [...(F ? 'WV' : material === 'L' ? 'WVPAK' : 'WVPA')].map((c, i) => [
          c,
          colors[i],
          0,
          (material === 'L' ? 'L' : 'B') + c,
          null,
          'YY' + tub + material + c,
        ]),
      )
      group(3, 'apron', '浴缸裙板|エプロン', [
        ['-', colors[0], 0, 'apron-white'],
        ...[...(F ? 'V' : 'VPAK')].map((c, i) => ['YQAB' + c, colors[i + 1], 0, 'apron-AB' + c]),
        ...(!F
          ? [...'MGWVPAK'].map((c, i) => [
              'YQAL' + c,
              '人大 · ' + ['摩卡色|モカ', '灰色|グレー', ...colors][i],
              i < 2 ? 41000 : 31400,
              'apron-AL' + c,
            ])
          : []),
      ])
      lid = group(
        3,
        'lid',
        '保温与缸盖|魔法びん浴槽・ふた',
        [
          ['YPH12', '保温 · 两片盖|断熱・2枚', N ? 36600 : 0, tub === 'K' ? 'YPH12K' : 'YPH12'],
          ['YPH13', '保温 · 三片盖|断熱・3枚', N ? 36600 : 0, 'YPH13', (superWide || small || F) && invalid],
          ['YPN01', '卷盖|シャッター', N ? 0 : -36600, tub === 'K' ? 'YPN01K' : 'YPN01'],
          ['YPN00', '无盖|ふたなし', N ? -8400 : -45000],
        ],
        N ? 'YPN01' : 'YPH12',
      )
      if (lid.startsWith('YPH'))
        group(3, 'hook', '缸盖挂钩|ふろふたフック', [
          ['-', colors[0], 0, 'KPBWH'],
          ['KPBBK', colors[4], 0, 'KPBBK'],
          ['KPBAR', '金属色|メタル', 6250, 'KPBAR'],
        ])
    } else {
      tub = group(3, 'tub', '头等舱浴缸|ファーストクラス浴槽', [
        ...(superWide
          ? [['VF', '超宽 · 带台阶|スーパーワイド', 0, 'V', null, '']]
          : [
              ...(z === '1620' ? [['RF', '宽型 · 带台阶|ワイド', 0, 'synla-tub-rf', null, '']] : []),
              ['EN', '直型 · 无台阶|ストレート', 0, 'EN', null, ''],
              ['ES', '直型 · 带台阶|ステップ付', 0, 'ES', small && invalid, ''],
            ]),
      ])
      const color = group(
        3,
        'color',
        '浴缸与裙板|浴槽・エプロン',
        [...'NVPLMK'].map((c, i) => [
          c,
          [colors[0], '象牙白|アイボリー', colors[2], '灰色|グレー', '棕色|マローネ', colors[4]][i],
          0,
          c === 'N' ? 'NW' : 'N' + c,
          null,
          'YY' + tub + c,
        ]),
      )
      group(
        3,
        'head',
        '头枕|ヘッドレスト',
        [
          ['YDM1N', colors[0], 0, 'synla-head-n'],
          ['YDM1L', '灰色|グレー', 0, 'synla-head-l'],
          ['YDM1B', '棕色|ブラウン', 0, 'synla-head-b'],
          ['YDM1K', colors[4], 0, 'synla-head-k'],
        ],
        'YDM1' + ('PL'.includes(color) ? 'N' : color === 'M' ? 'B' : color === 'K' ? 'K' : 'L'),
      )
      joy =
        group(
          3,
          'joy',
          '乐汤|楽湯',
          [
            ['FBH01', '肩部与腰部水流|肩楽湯・腰楽湯', t === 'C' ? 211000 : 0, 'FBH01'],
            ['FBA00', '无乐汤|楽湯なし', t === 'C' ? 0 : -211000, 'FBA00'],
          ],
          t === 'C' ? 'FBA00' : 'FBH01',
        ) === 'FBH01'
      if (!small && !superWide && tub !== 'RF')
        group(3, 'lid', '保温缸盖|断熱ふた', [
          ['-', '两片|2枚', 0, 'lid-2'],
          ['YPH13', '三片|3枚', 0, 'lid-3'],
        ])
    }
    group(
      3,
      'bar',
      '浴缸侧扶手|インテリア・バー',
      F
        ? [
            ['-', '金属色 800|メタル 800', 0, 'bar-f'],
            ['KNR8N', colors[0], -5250, 'bar-n'],
            ['KNA00', '无扶手|なし', -27100],
          ]
        : [
            none,
            ...[...'RNTG'].map((x, i) => [
              'KNR6' + x,
              ['金属色|メタル', colors[0], colors[1], '灰色|グレー'][i],
              i ? 16300 : 21500,
              (a ? 'bar-' : 'synla-bar-') + x.toLowerCase(),
            ]),
          ],
    )
    if (!superWide) {
      const pair = a ? 'LR'.includes(tub) : tub !== 'RF'
      const grips = small
        ? a && tub === 'K'
          ? ['YHA11', 'YHH33']
          : [a ? 'YHA01' : 'YHA12', 'YHH34']
        : pair
          ? ['YHH12', 'YHH24']
          : ['YHH11', 'YHH23']
      const qty = small ? (a && tub === 'K' ? 1 : 2) : pair ? 2 : 1
      group(3, 'grip', '缸内把手|ハンドグリップ', [
        none,
        [grips[0], '树脂 × ' + qty + '|樹脂 × ' + qty, small ? 4200 * qty : 8350 * qty, 'grip-' + (small ? 'v' : 'h') + '-resin'],
        [grips[1], '不锈钢 × ' + qty + '|ステンレス × ' + qty, 25100 * qty, 'grip-' + (small ? 'v' : 'h') + '-steel'],
      ])
    }
    const floors = a
      ? 'CFS81 CFS83 CFS82 CFS41 CFS43 CFS42 CFS4A CFS4B CFS91 CFS93 CFS92 CFF01 CFF03 CFF02'
      : 'CFS1 CFS3 CFS2 CFS5 CFS7 CFSB1 CFSB3 CFSB2 CFSB5 CFSB7'
    const floor = group(
      4,
      'floor',
      '地板|床',
      floors.split(' ').map((id, i) => {
        const name = a
          ? i < 3
            ? '织纹|ラグ調'
            : i < 8
              ? '拼石|組石調'
              : i < 11
                ? '纯色|単色'
                : '快干|カラリ'
          : i < 5
            ? '布纹|布調'
            : '石纹|石調'
        const col = [
          colors[0],
          colors[1],
          '浅灰|ライトグレー',
          '摩卡|モカ',
          a ? '深灰|ダークグレー' : colors[4],
        ][a && i >= 8 ? (i - 8) % 3 : a && i < 3 ? i : a ? i - 3 : i % 5]
        return [
          id,
          name.split('|')[0] +
            ' · ' +
            col.split('|')[0] +
            '|' +
            name.split('|')[1] +
            ' · ' +
            col.split('|')[1],
          a ? (N ? 62700 : 0) - (i >= 11 ? 62700 : 0) : 0,
          id,
          i >= 11 && z === '1220' && invalid,
        ]
      }),
      N ? 'CFF01' : 'CFS81',
    )
    const ceiling = group(4, 'ceiling', '顶棚 · 墙高|天井・壁高さ', [
      ['-', '白色 H2150|ホワイト H2150', 0, !a && premium ? 'seam' : 'white'],
      [premium ? 'ISA42' : 'ISH32', '白色 H2000|ホワイト H2000', 0, 'white'],
      ...(!a
        ? [
            [premium ? 'ISA43' : 'ISH35', '白色 H2300|ホワイト H2300', 188100, 'white'],
            ['ISA51', '黑色 H2150|ブラック H2150', 30000, 'black'],
            ['ISA52', '黑色 H2000|ブラック H2000', 30000, 'black'],
            ['ISA53', '黑色 H2300|ブラック H2300', 218100, 'black'],
          ]
        : []),
      ...(!a ? [['ISJ65', '斜顶 H2300|勾配 H2300', 250800, 'ceiling-slope', (big || premium) && invalid]] : []),
      ['ISJ64', '斜顶 H2150|勾配 H2150', 62700, 'ceiling-slope', (superWide || (!a && (big || premium))) && invalid],
      [
        'ISJ62',
        '斜顶 H2000|勾配 H2000',
        62700,
        'ceiling-slope',
        (superWide || (!a && (big || premium))) && invalid,
      ],
    ])
    const slope = ceiling.startsWith('ISJ'),
      low = ceiling.endsWith('2'),
      black = ceiling.startsWith('ISA5')
    // P.105 / P.154: evaluate the resolved ceiling before the installation footprint.
    const needsSlim = slope && slim && (z === '1616' || (a && z === '1620'))
    group(
      1,
      'slim',
      '安装空间|設置必要寸法',
      [
        [
          '-',
          dims[z]
            .slice(2)
            .map((n) => n - (is('FB') && inSize(1624, 1620, 1616) ? 20 : 0))
            .join(' × ') + ' mm',
          0,
          null,
          needsSlim && '斜顶必须配薄型结构，请先在第 5 步改选平顶|勾配天井にはスリム構造が必要です',
        ],
        [
          'EUA01',
          '薄型 ' +
            dims[z]
              .slice(2)
              .map((x) => x - 20)
              .join(' × ') +
            ' mm|スリム ' +
            dims[z]
              .slice(2)
              .map((x) => x - 20)
              .join(' × ') +
            ' mm',
          10500,
          null,
          !slim && invalid,
        ],
      ],
      '-',
      '薄型适用时，标准安装深度与宽度各减 20 mm。|スリム構造は各寸法 −20 mm。',
    )
    groups.splice(slimIndex, 0, groups.pop())
    const bench = F || t === 'B',
      counterKey = a ? (F ? 'TKB1' : 'TKRA') : bench ? 'TKBA' : t === 'C' ? 'TKQE' : 'TKQJ'
    const palette = bench || a ? 'WVK' : 'WVMK'
    const surface = (c) => ({ W: colors[0], V: colors[1], M: '摩卡|マローネ', K: colors[4] })[c]
    const counter = group(5, 'counter', bench ? '坐凳台面|ベンチ' : '台面|カウンター', [
      ...[...palette].map((c) => [
        counterKey + c,
        surface(c),
        0,
        t === 'D' && c === 'W' ? 'TKDJW' : counterKey + c,
        null,
        c === 'W' ? '' : counterKey + c,
      ]),
      ...(is('SN') ? [...'WVK'].map((c) => ['TKAG' + c, 'Smart · ' + surface(c), 0, 'TKAG' + c]) : []),
      ...(!bench && (a || is('DC'))
        ? ['TKA', 'TKC'].flatMap((p, i) =>
            [...palette].map((c) => [
              p + (t === 'D' ? 'J' : 'E') + c,
              (i ? '无台面 · 原高度 · ' : '无台面 · 升高 · ') +
                surface(c).split('|')[0] +
                '|カウンターなし ' +
                (i ? '通常 ' : '変更 ') +
                surface(c).split('|')[1],
              a ? -10000 : -72300,
            ]),
          )
        : []),
    ])
    const raised = /^TKA/.test(counter),
      noCounter = /^TK[AC][JE]/.test(counter),
      smart = counter.startsWith('TKAG')
    const incompatible = floor.startsWith('CFF')
      ? '快干地板不支持此项，请在第 5 步改选兼容地板|カラリ床不可'
      : raised
        ? '需恢复龙头高度|高さ変更不可'
        : smart
          ? '需更换台面|スマート不可'
          : null
    const washBlock = F || z === '1220' || material === 'N' || (a && tub === 'S')
    // Sazana P.104–105, 112. H2000 sloped ceilings constrain the optional three-point
    // fastener, not the tub itself. The wide auto-wash package needs this fastener.
    const noThreePoint = a && ceiling === 'ISJ62' && inSize(1620, 1818, 1618, 1616) && 'RSW'.includes(tub)
    const autoBlock = washBlock || (a && lid !== 'YPH12') || (small && joy) || (noThreePoint && tub === 'W')
    const clean = group(
      6,
      'clean',
      '除菌水清洗|きれい除菌水',
      [
        ['CQA00', '无地面冲洗|床ワイパーなし', wiper ? -65000 : 0],
        ['CQF01', '地面冲洗|床ワイパー', wiper ? 0 : 65000, 'CQF', incompatible],
        [
          'CQH01',
          '地面＋墙顶清洁|浴室クリアキープ',
          wiper ? 30000 : 95000,
          'CQH',
          incompatible || (slope && invalid) || (lid === 'YPN00' && invalid),
        ],
        [
          'JLH11',
          '全室＋浴缸清洗|まるごときれい',
          (a ? 274200 : 263700) - (wiper ? 65000 : 0),
          'JLH',
          incompatible ||
            (slope && invalid) ||
            (autoBlock && '请核对缸型、排水与缸盖|浴槽・ふたを確認'),
        ],
      ],
      wiper ? 'CQF01' : 'CQA00',
    )
    const all = clean === 'JLH11',
      clear = all || clean === 'CQH01'
    if (!all)
      group(6, 'drain', '浴缸清洗与排水|浴槽洗浄・排水', [
        none,
        [
          'YFS32',
          '自动洗缸|おそうじ浴槽',
          a ? 189700 : 179200,
          'YFS',
          (!a && clean !== 'CQA00' ? '请改选全室清洗套装|JLH11を選択' : null) ||
            (autoBlock && '请核对缸型、排水与缸盖|浴槽・ふたを確認'),
        ],
        ['YFE49', '自动排水|自動排水栓', a ? 38500 : 28000, null, washBlock && invalid],
      ])
    const wash = all || sel.drain === 'YFS32'
    if (a && wash)
      group(6, 'pan', '配套防水盘|専用パン', [['CXX01', '已计入洗缸价|洗浄価格に含む']])
    if (a && lid.startsWith('YPH')) {
      const three = lid === 'YPH13'
      const fixed = small || 'LK'.includes(tub)
      const required = wash && 'VW'.includes(tub)
      const image = three ? 'lid-fasten-3' : 'lid-fasten-2'
      group(3, 'fasten', '缸盖固定方式|ふろふたフック', fixed
        ? [['-', '标配三点固定|標準・3点留め', 0, image]]
        : [
            ['-', '单点固定|1点留め', 0, null, required && '自动洗缸须配三点固定|おそうじ浴槽は3点留め必須'],
            ['KGA13', '三点固定|3点留め', 2300, image,
              noThreePoint ? '与 H2000 斜顶冲突|勾配天井H2000と併用不可' : three && tub === 'W' && invalid],
          ])
    }
    if (a && !wash) group(6, 'pan', '保温防水盘|断熱防水パン', [none, ['CXA01', '浴缸侧|浴槽側', 104500]])
    if (sel.drain === 'YFE49')
      issues.push(
        '自动排水需搭配多功能遥控器，请核对 P.' + (a ? 123 : 161) + '。|自動排水栓はマルチリモコン必須。',
      )
    if (a) {
      const index = superWide
        ? 0
        : inSize(1620, 1818)
          ? 1
          : inSize(1717, 1616)
            ? 2
            : z === '1618'
              ? 4
              : z === '1220'
                ? 5
                : 3
      group(12, 'insulation', '保温套装|断熱材パック', [
        none,
        [
          'CHA33',
          '墙顶与存水弯|壁・天井・トラップ',
          [23000, 20900, 17800, 16700, 18800, 17800][index],
          'insulation',
        ],
        ['CHA43', '全套保温|フルパック', [28200, 26100, 23000, 21900, 24000, 23000][index], 'insulation'],
        ['CHE01', '存水弯＋裙板＋密封|トラップ・エプロン・気密', 7150],
        ['CHE06', '存水弯＋裙板|トラップ・エプロン', 4000],
        ['CHE07', '存水弯＋密封|トラップ・気密', 5050],
        ['CHE02', '裙板＋密封|エプロン・気密', 5250],
        ['ACA01', '存水弯|トラップ', 1900],
        ['YVA01', '裙板保温|エプロン', 2100],
      ])
    }
    group(6, 'connect', '智能联动|つながる快適セット', [
      none,
      clean === 'CQA00'
        ? ['FSS01', '无地面冲洗|床洗浄なし', 33000]
        : ['FSS02', '含地面冲洗|床洗浄あり', 42000],
    ])
    if (sel.connect !== '-')
      issues.push('智能联动需核对多功能遥控器组合 P.' + (a ? 123 : 161) + '。|マルチリモコンの条件を確認。')
    const tier = big ? 0 : inSize(1116, 1216) ? 2 : 1
    if (a) {
      const diff = [73200, 59700, 32500][tier]
      const lights = ['Q', 'V'].flatMap((code, i) => {
        const hue = i ? '昼白色' : '暖色'
        return [
          ['KSD' + code + (4 - tier), hue + ' LED × ' + (4 - tier), P ? 0 : diff, 'down', slope && invalid],
          ['KSC' + (i ? 'L' : 'F') + '1', hue + ' 吸顶灯|シーリング ' + hue, P ? -diff : 0, 'flat'],
          [
            'KSC' + (i ? 'L' : 'F') + 'A',
            hue + ' 吸顶灯＋筒灯|シーリング＋ダウンライト ' + hue,
            27200 - (P ? diff : 0),
            'flat',
            slope && invalid,
          ],
          [
            'KSW' + (i ? 'M' : 'E') + (big ? 2 : 1),
            hue + ' 半球灯|半球形 ' + hue,
            P ? -diff : 0,
            'round',
            slope && big && invalid,
          ],
        ]
      })
      // N uses a single wall lamp as the base in the two smaller size bands.
      if (!big && !slope)
        for (const x of ['E', 'M'])
          lights.push([
            'KSW' + x + '2',
            (x === 'E' ? '暖色' : '昼白色') + ' × 2',
            21900 - (P ? diff : 0),
            'round',
          ])
      group(7, 'light', 'LED 照明', lights, P ? 'KSDQ' + (4 - tier) : N ? 'KSWE' + (big ? 2 : 1) : 'KSCF1')
      if (sel.light.startsWith('KSD'))
        group(7, 'dim', '调光|調光', [none, ['LEH11', '调光系统|調光システム', 43900, 'dim-light']])
    } else if (premium) {
      group(7, 'light', '调光调色 · 4 灯|調光調色・4灯', [
        ['-', '台下＋肩部照明|カウンター下・肩楽湯', 0, 'dim', !joy && '需要乐汤|楽湯必須'],
        ['KSD3F', '台下照明|カウンター下照明', -10600, 'dim'],
      ])
    } else {
      const band = big ? 0 : z === '1216' ? 2 : 1
      group(
        7,
        'light',
        'LED 照明',
        [
          ...[4, 3, 2]
            .filter((n) => n >= 4 - band)
            .map((n) => [
              n === 2 ? '-' : 'KSDA' + n,
              '筒灯 × ' + n + '|ダウンライト × ' + n,
              (n - 4 + band) * 27200,
              'down',
              slope && invalid,
            ]),
          ...['E', 'M'].flatMap((x, i) =>
            [2, 1]
              .filter((n) => n === 2 || !big)
              .map((n) => [
                'KSK' + x + n,
                (i ? '昼白色' : '暖色') + ' Cube × ' + n,
                n === 2 ? [-65000, -37800, -10600][band] : band === 1 ? -59700 : -32500,
                'cube',
                slope && n !== 1 && invalid,
              ]),
          ),
          ...(t === 'D'
            ? [
                [
                  'KSD2F',
                  '调色 · 台下＋肩部|調色・台下＋肩',
                  136700,
                  'dim',
                  (slope || !joy || noCounter) && invalid,
                ],
                ['KSD3F', '调色 · 台下|調色・台下', 126100, 'dim', (slope || noCounter) && invalid],
              ]
            : []),
          ['KSD44', '调色 · 肩部|調色・肩', 116100, 'dim', (slope || !joy) && invalid],
          ['KSD54', '调色 · 筒灯|調色・ダウンライト', 105500, 'dim', slope && invalid],
        ],
        band === 2 ? '-' : 'KSDA' + (4 - band),
      )
    }
    const light = sel.light
    const fanRows = []
    const fanDiff = a ? 0 : big ? -78400 : -67900
    const needsHeat = clear && '清洁功能需要暖房或三乾王|暖房換気扇等が必要'
    fanRows.push(
      [a ? '-' : 'IKJC5', '防霉换气扇|換気扇', fanDiff, 'fan', needsHeat],
      ['IKA00', '无换气扇|換気扇なし', fanDiff - 17500, null, needsHeat],
    )
    for (const [j, ch] of [...(black ? 'MH' : 'NG')].entries()) {
      for (const [i, x] of [...'89ABCD'].entries()) {
        const v = i % 2 ? 200 : 100,
          heat = i < 2
        const normal = [67900, 78400, 146800, 157800, 151800, 162800][i]
        const dry = [0, 0, 74700, 85700, 79700, 90700][i]
        const cost = a
          ? normal + j * (heat ? 10500 : 11000)
          : heat
            ? normal + fanDiff + j * 10500
            : dry + (big ? 0 : 10500) + j * 11000
        const suffix = ' ' + v + 'V' + (j ? ' · 遥控' : '')
        const label = heat ? '暖房换气' : '三乾王 ' + (i < 4 ? '1室' : '2室')
        fanRows.push([
          'IKJ' + ch + x,
          label + suffix + '|' + (heat ? '暖房換気扇' : label) + ' ' + v + 'V' + (j ? ' リモコン' : ''),
          cost,
          (heat ? 'heat' : 'dry') + (black ? '-black' : ''),
          slope && invalid,
        ])
      }
    }
    fanRows.push(
      [
        'IKK1M',
        '温水式暖风|温水式',
        a ? 171800 : big ? 93400 : 103900,
        'water',
        needsHeat || (slope && invalid),
      ],
      [
        'IKK2C',
        '温水雾浴|ミスト',
        a ? 234500 : big ? 156100 : 166600,
        'mist',
        needsHeat || (slope && invalid),
      ],
    )
    const fan = group(
      8,
      'fan',
      '浴室换气|換気扇',
      fanRows,
      a ? '-' : 'IKJ' + (black ? 'M' : 'N') + (big ? '9' : '8'),
    )

    const paired = fan.startsWith('IKJ') && fan !== 'IKJC5'
    const voltage = '9BD'.includes(fan.slice(-1))
    group(
      8,
      'heat',
      '洗面室暖房|洗面所暖房機',
      paired
        ? [
            none,
            [
              a ? (voltage ? 'ILA2M' : 'ILA3M') : 'JK' + (voltage ? 'A' : 'B') + fan.slice(3),
              '联动套装 ' + (voltage ? '200V' : '100V') + '|連動セット ' + (voltage ? '200V' : '100V'),
              voltage ? 91900 : 66300,
              'heater',
            ],
          ]
        : [none, ['ILA14', '100V', 76800, 'heater'], ['ILA23', '200V', 102400, 'heater']],
    )
    const laundry = superWide ? 0 : small ? 2 : 1
    const dryer = /IKJ.[ABCD]|IKK/.test(fan)
    group(8, 'laundry', '晾衣杆|ランドリーパイプ', [
      none,
      ...(a && !dryer
        ? [
            ['KMA11', '白色 × 1|ホワイト × 1', [5100, 4200, 3150][laundry], 'pipe-white'],
            ['KMA15', '白色 × 2|ホワイト × 2', [10200, 8400, 6300][laundry], 'pipe-white'],
          ]
        : []),
      [
        a && dryer ? 'KMB1A' : 'KMB11',
        a && dryer ? '改金属色|メタルに変更' : '金属色 × 1|メタル × 1',
        a ? (dryer ? 5250 : [10350, 9450, 8400][laundry]) : [11300, 10500, 9400][laundry],
        a ? 'pipe-metal' : 'pipe',
      ],
      [
        a && dryer ? 'KMB2A' : 'KMB15',
        '金属色 × 2|メタル × 2',
        a
          ? (dryer ? [15600, 14700, 13650] : [20700, 18900, 16800])[laundry]
          : [16400, 14600, 12500][laundry],
        a ? 'pipe-metal' : 'pipe',
        !a && dryer && invalid,
      ],
    ])
    const tap = group(9, 'tap', '淋浴龙头|洗い場水栓', [
      [
        '-',
        a
          ? P
            ? '触控|タッチ式'
            : is('TS')
              ? '易洁|ラクラク'
              : '简洁型|スッキリ'
          : is('GB')
            ? '智能触控|スマートタッチ'
            : '2WAY',
        0,
        'tap' + t + (a && (counter.endsWith('K') || (is('PTF') && counter.endsWith('V'))) ? '-' + counter.slice(-1) : ''),
        smart && invalid,
      ],
      ...(is('SN')
        ? [
            ['SEH8S', '壁挂 70 mm|壁付 70 mm', 0, 'tap-seh8s', smart && invalid],
            ['SEE1S', '壁挂 0 mm|壁付 0 mm', 0, 'tap-see1s', !(noCounter || smart) && invalid],
            ['SEH6S', 'G Selection', 38400, 'tap-seh6s', !(noCounter || smart) && invalid],
          ]
        : []),
      ...(t === 'B' ? [['SEK6S', '2WAY', -410000, 'synla-tap-sek6s']] : []),
      ...(t === 'C'
        ? [
            ['SEH8S', '壁挂 70 mm|壁付 70 mm', -26100, 'synla-tap-seh8s'],
            ['SEH6S', 'G Selection', 14900, 'synla-tap-seh6s'],
          ]
        : []),
    ])
    const overBlock = small || z === '1818' || slope || raised || smart || tap !== '-' || t === 'C'
    const top = group(
      9,
      'over',
      '顶喷|オーバーヘッド',
      a
        ? [none, ['SHA7S', '顶喷|オーバーヘッド', 198000, 'over', overBlock && invalid]]
        : [
            ['SHA00', '无顶喷|なし', t === 'G' ? -293300 : 0],
            [
              'SHA5S',
              '双模式 · 金属色|2モード・メタル',
              t === 'G' ? 0 : 293300,
              'over',
              overBlock && invalid,
            ],
            [
              'SHA6S',
              '双模式 · 黑色|2モード・ブラック',
              t === 'G' ? 50000 : 343300,
              'overK',
              overBlock && invalid,
            ],
          ],
      t === 'G' ? 'SHA5S' : 'SHA00',
    )
    const over = !['-', 'SHA00'].includes(top)
    const showers = [
      '4 模式 · 2027.2 预定|4モード・2027.2予定',
      '3 模式 · 雾化|3モード・ミスト',
      '3 模式 · 活力|3モード・アクティブ',
      '按键式|クリック',
      '舒适波|コンフォート',
      '按键白色|クリック白',
      '白色|ホワイト',
      '喷洒 S|スプレーS',
    ]
    group(
      9,
      'shower',
      '手持花洒|シャワーヘッド',
      'SRW1D SRW1B SRW01 SRW15 SRW11 SRW17 SRW16 SRG01'
        .split(' ')
        .slice(0, a ? 8 : 5)
        .flatMap((id, i) => {
          const price = a
            ? (N
                ? [51300, 25800, 17800, 15700, 7300, 8350, 0, -2100]
                : [44000, 18500, 10500, 8350, 0, 1050, -7300, -9400])[i]
            : [44000, 18500, 10500, 8350, 0][i] - (t === 'G' ? 10500 : 0)
          const dark = 'SRWF' + 'DB162'[i]
          return [
            [id, showers[i], price, id],
            ...(!a ? [[dark, '黑 · ' + showers[i].replace('|', '|黒・'), price + 5000, dark]] : []),
          ]
        }),
      N ? 'SRW16' : t === 'G' ? 'SRW01' : 'SRW11',
    )
    group(9, 'bathTap', '浴缸龙头|バス水栓', [
      none,
      [
        'SFHE5',
        '壁挂式|壁付',
        46000,
        'SFHE5',
        (premium || (F && sel.pan === 'CXA01') || tap === 'SEH6S') && invalid,
      ],
      [
        'SFH85',
        '定量止水|定量止水',
        81000,
        'SFH85',
        (premium || (F && sel.pan === 'CXA01') || tap === 'SEH6S') && invalid,
      ],
    ])
    // Sazana P.105, 109–110, 120. Use the actual rail length in both UI and quote.
    const wideBlocked = over || z === '1818' || (is('PT') && sel.bathTap !== '-' && tub === 'L')
    const wideSelected = a && !F && !wideBlocked && input.rail !== 'SBA00' &&
      ['KUWS1', 'KUWS2'].includes(input.mirror)
    const comfortLength = low && wideSelected ? 1050 : low || over || z === '1818' ? 945 : 1095
    const metalRail = a && !over && ['SBS1R', 'SBS2R'].includes(input.rail)
    const rail = group(
      9,
      'rail',
      '滑杆|スライドバー',
      F
        ? [['-', 'L1000', 0, 'SBE4R']]
        : a
          ? [
              ['SBRER', '扶手兼用 L' + comfortLength + '|手すり L' + comfortLength, N ? 54400 : 0, 'SBRER',
                low && (z === '1818' || over) && 'H2000 的 1818 或顶喷配置不适用|H2000の1818・オーバーヘッドは不可'],
              ['SBE4R', 'L1000', N ? 36400 : -18000, 'SBE4R', over && invalid],
              ['SBE5R', 'L800', N ? 33200 : -21200, 'SBE4R', !over && invalid],
              ['SBS1R', '金属 L1094|メタル L1094', N ? 13400 : -41000, 'SBS2R',
                !wideSelected && '第 11 步选宽镜或半宽镜后适用|ワイド・ハーフワイドミラー専用'],
              ['SBS2R', '金属 L990|メタル L990', N ? 13400 : -41000, 'SBS2R', (over || wideSelected) && invalid],
              ['SBS3R', '金属 L800|メタル L800', N ? 13400 : -41000, 'SBS2R', !over && invalid],
              ['SBA00', '双挂钩|ハンガー2個', N ? 0 : -54400, 'SBA00'],
            ]
          : [
              ...(t === 'B'
                ? [['-', 'L800', 0, 'rail-800']]
                : [
                    ['-', 'L1000', 0, 'rail-1000'],
                    ['SBE5R', 'L800', -3200, 'rail-800', t === 'C' && invalid],
                    ['SBRER', '舒适扶手|手すり兼用', 18000, 'rail-comfort', t !== 'C' && invalid],
                  ]),
              ['SBA00', '双挂钩|ハンガー2個', -36400, 'rail-hook'],
            ],
      metalRail ? (wideSelected ? 'SBS1R' : 'SBS2R') : N ? 'SBA00' : a ? 'SBRER' : '-',
    )
    group(9, 'towel', '毛巾杆|タオル掛け', [
      a ? ['-', colors[0], 0, 'KTAWH'] : ['-', '金属方杆|角形メタル', 0, 'towel-metal'],
      ...(a
        ? [
            ['KTA23', colors[4], 0, 'KTA23'],
            ['KTA22', '银色方杆|角形シルバー', 2100, 'KTA22'],
            ['KTA21', '金属方杆|角形メタル', 5250, 'KTA21'],
          ]
        : []),
      ['KTA00', '无|なし', a ? -500 : -5700],
    ])
    const wallLight = light.startsWith('KSW') || light.startsWith('KSK')
    const short = low || wallLight
    const widePrice = superWide ? 42300 : inSize(1620, 1220) ? 19300 : z === '1618' ? 14400 : 13700
    const wideBlock =
      (a && (wideBlocked || rail === 'SBA00')) ||
      (!a && rail !== 'SBE5R' && t !== 'C') ||
      (!a && rail !== '-' && t === 'C')
    const mirrors = []
    if (a) {
      const off = N ? 6200 : t === 'S' ? 3100 : 0
      if (F) mirrors.push(['-', 'W180 × H715', 0, 'mF'])
      else {
        if (!N) {
          mirrors.push(
            ['-', 'W298 × H1175', 0, t === 'S' ? 'mS' : 'mPT', short && invalid],
            [t === 'S' ? 'KURA4' : 'KURA2', 'H1175 · 防雾|H1175・ヒーター', 81500, t === 'S' ? 'mS' : 'mPT', short && invalid],
            [t === 'S' ? 'KURE3' : 'KURE1', 'W298 × H1025', 0, null, wallLight && invalid],
            [
              t === 'S' ? 'KURF3' : 'KURF1',
              'W298 × H950',
              0,
              null,
              low && wallLight && z === '1818' && invalid,
            ],
          )
        }
        if (N || t === 'S') mirrors.push(['KUR82', 'W298 × H600', N ? 0 : -2100, 'mN'])
        mirrors.push(
          ['KUWS1', '宽镜|ワイド', widePrice + off, 'wide', wideBlock && invalid],
          [
            'KUWS2',
            '半宽镜|ハーフワイド',
            widePrice + off - (superWide ? 26100 : 3100),
            'mirror-halfwide',
            wideBlock && invalid,
          ],
          ['KURS1', 'W340 × H455', off - 6200, 'mirror-square'],
          ['KURK1', 'H455 · 防雾|H455・ヒーター', off + 24100, 'mirror-square'],
        )
      }
      mirrors.push(['KUA00', '无镜|鏡なし', F ? -3100 : N ? -5200 : t === 'S' ? -8300 : -11500])
    } else if (t === 'B')
      mirrors.push(
        ['-', '无镜|鏡なし'],
        ['KURE5', 'W298 × H1025', 13600, 'mirror-1025'],
        ['KURE6', 'H1025 · 防雾|H1025・ヒーター', 43900, 'mirror-1025'],
      )
    else {
      const wid = t === 'C' ? 298 : premium && big ? 450 : 340
      const fullMirror = 'mirror-1300-' + (premium ? wid : t)
      const idx = premium ? (big ? 3 : 1) : t === 'D' ? 2 : 5
      mirrors.push(
        ['-', 'W' + wid + ' × H1300', 0, fullMirror, short && invalid],
        ['KUH' + idx + '2', 'H1300 · 防雾|H1300・ヒーター', 30300, fullMirror, short && invalid],
        ['KUJ' + (t === 'C' ? 8 : idx) + '8', 'W' + wid + ' × H1150', 0, 'mirror-short', wallLight && invalid],
      )
      if (!premium) mirrors.push([t === 'C' ? 'KUJF1' : 'KUJ14', 'W' + wid + ' × H950', 0, 'mirror-short'])
      mirrors.push(
        ['KUWA1', '宽镜 H400|ワイド H400', widePrice, 'mirror-wide', wideBlock && '请先核对滑杆 P.151|スライドバーを確認'],
        ['KUA00', '无镜|鏡なし', -13600],
      )
    }
    const mirror = group(10, 'mirror', '浴镜|鏡', mirrors)
    const wide = mirror.startsWith('KUW')
    if (!a && ((wide && is('GRD')) || (tap.startsWith('SEH') && !noCounter)))
      group(10, 'hose', '软管挂钩|ホースフック', [['SIA1R', '配套挂钩|フック付', 5700]])
    const shelves = a
      ? [
          ['ESH4E', 'W270 × 2', 0, 'ESH4E'],
          ['ESH5E', 'W270 × 3', 5000, 'ESH4E'],
          ['ESE4E', 'W185 × 2', -2600, 'ESE4E'],
          ['ESE5E', 'W185 × 3', 1100, 'ESE4E'],
          ['ESH2E', 'W260 × 2', -2200, 'ESH2E'],
          ['ESH3E', 'W260 × 3', 1700, 'ESH2E'],
          ['ESE2E', 'W175 × 2', -4800, 'ESE2E'],
          ['ESE3E', 'W175 × 3', -2200, 'ESE2E'],
          ['ESE71', '钢丝架 × 2|ワイヤー × 2', 15000, 'wire'],
          ['ESE72', '钢丝架 × 3|ワイヤー × 3', 27500, 'wire'],
          ['ESA00', '无置物架|なし', -10000],
        ].map(([id, name, cost, img]) => [
          id,
          name,
          cost + (F ? 2200 : N ? 4800 : t === 'S' ? 2200 : 0),
          img && id.endsWith('E') && /[VK]$/.test(counter) ? img + '-' + counter.slice(-1) : img,
          ((F && !['ESE4E', 'ESE5E', 'ESE2E', 'ESE3E', 'ESA00'].includes(id)) ||
            (P && ['ESH5E', 'ESE5E', 'ESH3E', 'ESE3E', 'ESE72'].includes(id)) ||
            (wide && id.startsWith('ESE')) ||
            (fan === 'IKK2C' && ['ESH5E', 'ESH3E'].includes(id)) ||
            (F && fan === 'IKK2C' && ['ESE3E', 'ESE5E'].includes(id))) &&
            invalid,
        ])
      : [
          ['ESA00', '无独立架|棚なし', premium ? 0 : -25000],
          ['ESH71', 'W200 × 2', premium ? 25000 : 0, 'wire', wide && invalid],
          ['ESH72', 'W200 × 3', 12500, 'wire', (t !== 'C' || wide || tap === '-') && invalid],
          [
            'ESH78',
            'W400 × 2',
            premium ? 37600 : 12600,
            'synla-shelf-w400',
            (!inSize(1624, 1620) || t === 'B' || wide || (t === 'C' && tap === '-')) && invalid,
          ],
          ['ESE4H', 'W185 × 2', premium ? 8500 : -16500, 'ESE4E', wide && invalid],
          ['ESE1H', 'W185 × 1', 4250, 'ESE4E', t !== 'B' && invalid],
        ]
    group(
      10,
      'storage',
      '收纳架|収納棚',
      shelves,
      a ? (F ? 'ESE3E' : N ? 'ESE2E' : t === 'S' ? 'ESH2E' : 'ESH4E') : premium ? 'ESA00' : 'ESH71',
    )
    group(10, 'pot', '磁吸置物盒|フリーポケット', [
      none,
      ...['EW', 'ES', 'GW', 'GS'].flatMap((c, i) =>
        [1, 2, 3].map((q) => [
          'LJ' + c[0] + q + c[1],
          'W' +
            (i < 2 ? 260 : 175) +
            ' × ' +
            q +
            (i % 2 ? ' 银|シルバー ' : ' 白|ホワイト ') +
            'W' +
            (i < 2 ? 260 : 175) +
            ' × ' +
            q,
          [5500, 7500, 4200, 6200][i] * q,
          (a ? 'pot-' : 'synla-pot-') + ['260w', '260s', '175w', '175s'][i],
        ]),
      ),
    ])
    // The door tables split selected front openings into separate columns by tub.
    const side = 'BD'.includes(door)
    let col
    if (a) {
      col = F ? { 1620: 23, 1616: 25, 1618: 27 }[z] : [0, 2, 4, 6, 9, 12, 15, 17, 19, 21][sizes.indexOf(z)]
      if (!F && inSize(1616, 1317, 1216)) col += side ? 2 : +'SR'.includes(tub)
      else col += +side
    } else {
      col =
        t === 'B'
          ? { 1624: 15, 1620: 17, 1717: 20, 1616: 22, 1618: 24 }[z]
          : [0, 2, 5, 7, 9, 11, 13][sizes.indexOf(z)]
      col += z === '1620' ? (side ? 2 : +(tub === 'RF')) : +side
    }
    const masks = window.totoDoors
    const doorBase = a ? 0 : t === 'G' ? 104500 : 15700
    const kinds = [
      ['fold', '折叠 W800|折戸 W800', 'RF', 'RG', 0, 0],
      ['fold', '折叠 W700|折戸 W700', 'RJ', 'RH', 0, 1],
      ['swing', '平开 W800|開き戸 W800', 'PF', 'PG', 15700, 5],
      ['swing', '平开 W700|開き戸 W700', 'PJ', 'PH', 15700, 6],
      ['glass', '透明钢化玻璃 W800|透明強化ガラス W800', 'PL', 'PK', 78400, 5],
      ...(a
        ? [
            ['fixed', '平开＋FIX 500|開き戸＋FIX 500', 'VA', 'VB', 156800],
            ['fixfull', '平开＋FIX 800/850|開き戸＋FIX 800/850', 'VG', 'VH', 193300],
            ['half', '半高 FIX|ハーフ FIX', 'VT', 'VV', 115000],
          ]
        : [
            ['fixfull', '平开＋FIX 800/850|開き戸＋FIX 800/850', 'VG', 'VH', 193300],
            ['screen', '全屏透明移门|フルスクリーン', 'VN', 'VW', 522500],
            ['smoke', '全屏黑玻移门|ブラッククリア', 'VN', 'VW', 522500],
          ]),
      ['slide', '单移 W800|片引戸 W800', 'JN', 'JP', 92100, 2],
      ['triple', '三移 W1300|3枚引戸 W1300', 'JW', 'JX', 113000],
      ['triple', '三移 W1200|3枚引戸 W1200', 'JY', 'JM', 113000],
      ['double', '双移 W800|2枚引戸 W800', 'JQ', 'JR', 113000, 3],
      ['double', '双移 W900|2枚引戸 W900', 'JS', 'JV', 113000, 4],
    ]
    const kind = +group(
      11,
      'door',
      '门型|ドア種類',
      kinds.map(([img, label], i) => {
        const row = a ? i : [3, 4, 1, 2, 0, 5, 6, 7, 8, 9, 10, 11, 12][i]
        const block =
          masks.doors[row][col] !== '1'
            ? '尺寸或门位不符|サイズ・位置対象外'
            : (slope && !side && i >= 5) ||
                (bench && side && over && i >= 8) ||
                (!a && t === 'B' && side && i === 0) ||
                (!a && wide && [5, 6, 7].includes(i)) ||
                (!a && low && [6, 7].includes(i))
              ? invalid
              : a && i === 7 && z === '1616' && !side && tub === 'S' && sel.fasten === 'KGA13'
                ? '方形浴缸须改为单点固定|スクエア浴槽の3点留め不可'
              : a && i === 7 && slim && sel.slim !== 'EUA01'
                ? '需薄型结构|スリム構造必須'
                : a && side && [6, 7].includes(i) && sel.storage.startsWith('ESH')
                  ? '改用正面收纳|正面収納へ'
                  : a && i === 10 && superWide && !side && lid.startsWith('YPH')
                    ? '需卷盖或无盖|シャッター・なし'
                    : null
        return [String(i), label, 0, img, block, '']
      }),
      a ? '0' : t === 'G' ? '4' : '2',
    )
    const [, , normal, alt, price, move] = kinds[kind]
    const screen = !a && [6, 7].includes(kind),
      narrow = kind === 1 || kind === 3,
      high = ceiling.endsWith('3') || ceiling.endsWith('5')
    const finish =
      kind >= 8 ? 'WPKLMN' : kind < 5 ? (narrow ? 'W' : 'WPK') : screen && kind === 7 ? 'Y' : 'PK'
    const specs = [normal, alt].flatMap((c, j) =>
      [...finish].map((x) => {
        const h = screen ? (j ? 2300 : 2150) : j ? (narrow ? 1900 : 2150) : 2000
        const add =
          kind >= 5 && kind < 8 ? 0 : ('PKMN'.includes(x) ? 26100 : 0) + ('LMN'.includes(x) ? 2000 : 0)
        const label = {
          W: '白色|ホワイト',
          P: '铂金色|プラチナ',
          K: '黑色|ブラック',
          Y: '黑玻|ブラッククリア',
          L: '白 · 大把手|白・大型',
          M: '铂金 · 大把手|プラチナ・大型',
          N: '黑 · 大把手|黒・大型',
        }[x]
        return [
          'HD' + c + x,
          'H' + h + ' · ' + label.replace('|', '|H' + h + ' · '),
          price + add - doorBase,
          x === 'Y' ? 'smoke' : 'door-finish-' + ({ L: 'W', M: 'P', N: 'K' }[x] || x),
          ((low && h > 2000) || (high && h === 1900) || (!high && h === 2300)) && invalid,
        ]
      }),
    )
    group(11, 'finish', '门高与饰面 · 整门差价|高さ・カラー・合計差額', specs, t === 'G' ? 'HDPLP' : '')
    if (move !== undefined)
      group(11, 'offset', '门位移动|ドア位置変更', [
        none,
        ...['01', '02', '03', '14'].map((x, i) => [
          'HCA' + x,
          (i + 1) * 100 + ' mm',
          0,
          null,
          (masks.offsets[move * 4 + i][col] !== '1' ||
            (a && i === 3 && superWide && !side && lid.startsWith('YPH'))) &&
            invalid,
        ]),
      ])
    if (kind >= 2 && kind <= (a ? 7 : 5))
      group(11, 'outside', '门外毛巾杆|ドア外タオル掛け', [
        none,
        ['HTBSA', '金属色|メタル', 10500],
        ['HTBSP', '铂金色|プラチナ', 7850],
        ...(a
          ? [
              ['HTBSW', colors[0], 5700],
              ['HTBSK', colors[4], 5700],
              ['HTBSR', '银色|シルバー', 7850],
            ]
          : []),
      ])
    if (
      t === 'G' &&
      (kind === 5 || kind === 9 || kind === 10 || (side && sel.offset && sel.offset !== '-'))
    )
      group(11, 'control', '触控面板|操作部', [['SPE02', '正面|正面']])
    const soundBlock =
      (small && wash && !a) ||
      (a && (material === 'N' || (wash && (tub === 'R' || (small && tub === 'K')))))
    group(12, 'media', '影音设备|映像・音響', [
      none,
      ['FOK01', '浴室音响 · 2027.2 预定|サウンド・2027.2予定', 150000, 'FOK01', soundBlock && invalid],
      ...['W', 'K'].flatMap((c) => [
        [
          'FAA5' + c,
          '24V TV · ' + surface(c),
          297800,
          c === 'K' ? (a ? 'tv-k' : 'synla-tv-k') : 'tv',
          (wide || (F && sel.bathTap !== '-')) && invalid,
        ],
        [
          'FEK1' + c,
          a ? '24V TV ＋ 音响 · ' + surface(c) : '24V TV ＋ 音响 · ' + (c === 'K' ? '黑色' : '白色') + '（2027.2 预定）|24V TV ＋ サウンド · ' + (c === 'K' ? 'ブラック' : 'ホワイト') + '（2027.2発売予定）',
          447800,
          c === 'K' ? (a ? 'tv-k' : 'synla-tv-k') : 'tv',
          (wide || soundBlock || (F && sel.bathTap !== '-')) && invalid,
        ],
      ]),
    ])
    if (a)
      group(12, 'jet', '按摩浴|ブローバス', [
        none,
        ['FBC19', 'Blow Bath SX II', 244500, 'jet', wash && '与自动洗缸互斥|洗浄と併用不可'],
      ])
    if (F)
      group(12, 'support', '坐凳扶手|サポートバー', [
        ['-', '通长|全幅', 0, null, (sel.bathTap !== '-' || /^(FAA|FEK)/.test(sel.media)) && invalid],
        ['KWSS' + counter.slice(-1), '坐凳宽度|ベンチ幅', -{ 1620: 12500, 1616: 10500, 1618: 11500 }[z]],
      ])
    const hasPan = !a || sel.pan !== '-'
    group(12, 'reheat', '追焚加工|追いだき', [
      none,
      ...[0, 1].flatMap((i) => {
        const labels = hasPan
          ? ['含接头|アダプター付', '含软管|フレキ管付', '仅开孔|穴加工']
          : ['含接头|アダプター付', '4 m', '10 m', '仅开孔|穴加工']
        return (
          hasPan
            ? i
              ? ['YAJ61', 'YAA91', 'YAA90']
              : ['YAJ51', 'YAA81', 'YAA80']
            : i
              ? ['YAJC1', 'YAJC2', 'YAJC3', 'YAAC1']
              : ['YAJA1', 'YAJA2', 'YAJA3', 'YAAA7']
        ).map((id, j) => [
          id,
          (i ? '侧面' : '脚侧') +
            ' · ' +
            labels[j].split('|')[0] +
            '|' +
            (i ? '側面' : '脚側') +
            ' · ' +
            labels[j].split('|').pop(),
          (hasPan ? [18200, 8900, 3550] : [18200, 26500, 46300, 3550])[j],
          null,
          i && wash && invalid,
        ])
      }),
    ])
    const frame = group(13, 'window', '木结构窗框 · 深度|木造用窓枠・奥行', [
      none,
      ['5', '200 mm', 0, 'window', null, ''],
      ['6', '300 mm', 0, 'window', null, ''],
      ['7', '450 mm', 0, 'window', null, ''],
    ])
    if (frame !== '-') {
      const windows =
        frame === '7'
          ? [
              ['A', '1600 × 1566', 89700],
              ['B', '1600 × 966', 80400],
              ['C', '1200 × 966', 71000],
            ]
          : [
              ['H', '1550 × 1600', 35800, 54700, 59400, 78200],
              ['J', '1550 × 910', 30300, 49200, 49900, 68700],
              ['K', '1205 × 910', 26800, 45700, 43900, 62800],
              ['L', '750 × 910', 21000, 39700, 34000, 52900],
              ['M', '375 × 1110', 18700, 37500, 30600, 49400],
              ['N', '1586 × 1600', 37000, 55900, 60700, 79500],
              ['P', '1586 × 1000', 31500, 50400, 51100, 69900],
              ['Q', '1136 × 1000', 28000, 46900, 45100, 63900],
              ['R', '1586 × 1600 + 既存枠', 52700, 71600, 76400, 95100],
              ['S', '1586 × 1000 + 既存枠', 47200, 66100, 66800, 85600],
              ['T', '1136 × 1000 + 既存枠', 43700, 62600, 60800, 79600],
            ]
      const w = group(
        13,
        'opening',
        '窗框内尺寸|窓枠内法',
        windows.map(([id, name]) => [id, name, 0, null, null, '']),
      )
      const prices = windows.find((r) => r[0] === w)
      group(
        13,
        'frameColor',
        '窗框颜色 · 含硅胶|枠色・シリコン付',
        [...(frame === '7' ? 'WV' : 'WVK')].map((x) => [
          'VM' + w + frame + x,
          surface(x),
          prices[(frame === '6' ? 4 : 2) + (x === 'K' ? 1 : 0)],
        ]),
      )
      issues.push('窗框不含窗体，需核对现场开口与安装位置。|窓本体別途。取付位置・開口を確認。')
    }
    for (const [code, name, cost, img] of [
      ['LGA02', '浴凳 H300|ふろいす', 2700, 'seat'],
      ['LPA03', '清洁套装|お手入れセット', 1700, 'brush'],
      ['KDA02', '浴巾架|タオル棚', 7100, 'rack'],
      ['ZPUBK504', '紧急呼叫|非常コール', 10600, 'alarm'],
      ['ZPUBK181W1', '分格瓶架|ボトルラック', 9100, 'bottle'],
      ['EKK00003', '顶棚清洁器|天井掃除用具', 4050, 'ceiling-cleaner'],
      ['EKL00036', '除锈剂|錆落とし', 1300, 'rust-remover'],
    ]) {
      group(13, code, name, [
        none,
        [
          code,
          name,
          cost,
          img,
          code === 'KDA02' &&
            (sel.laundry.endsWith('15') ||
              (dryer && sel.laundry !== '-' && sel.laundry !== 'KMB1A') ||
              (!big && !side && kind === 7)) &&
            invalid,
        ],
      ])
    }
    if (
      sel.media.startsWith('FEK') ||
      sel.shower === 'SRW1D' ||
      sel.shower === 'SRWFD' ||
      sel.media === 'FOK01'
    )
      issues.push('含 2027 年 2 月预定新品，交期需确认。|2027年2月発売予定品を含みます。')
    if (sel.connect !== '-' && ['8', '9', '11', '12'].includes(sel.door) && side && z === '1220')
      issues.push('1220 移门与智能联动需复核 P.112。|引戸の取付条件をご確認ください。')
    const plan = preset
    const cold = !!input.cold
    groups.sort((x, y) => x.step - y.step)
    const basic = plan ? (cold ? plan.coldBase : plan.base) : base(t, z)
    const lines = plan
      ? [
          { title: '门位与架台|ドア位置・架台', label: door + ' · ' + stand, code: '', price: 0, step: 0 },
          {
            title: '手册整套差价|セット差額',
            label: plan.id + ' · P.' + plan.page + (cold ? ' · 寒冷地' : ' · 一般地'),
            price: (cold ? plan.cold : plan.total) - basic,
            code: plan.id,
            step: 0,
          },
        ]
      : groups
          .filter((g) => g.step > 0 && !(g.pick.id === '-' && g.pick.label === none[1]))
          .map((g) => ({
            ...g.pick,
            code: g.key === 'layout' ? '' : g.pick.code,
            title: g.title,
            step: g.step,
          }))
          .concat(extras)
    const opt = lines.reduce((r, l) => r + l.price, 0),
      total = basic + opt,
      inc = Math.round(total * 1.1)
    return {
      model,
      sel,
      groups,
      plan,
      lines,
      basic,
      opt,
      total,
      inc,
      issues: plan ? [] : issues,
      rmb: selectorCny(inc, rate, a ? 70 : 85),
    }
  }
  return { series, steps, sizes, types, base, dims, build }
}
