// PREDENCIA 2026.12 · P109 size table, P73–76 panels.
const Predencia = (() => {
  const matrix = [
    [
      1284000, 1303000, 1315000, 1359000, 1411000, 1469000, 1523000, 1529000, 1529000, 1649000, 1695000,
      1766000, 1803000,
    ],
    [
      1284000, 1303000, 1315000, 1359000, 1411000, 1469000, 1523000, 1529000, 1529000, 1649000, 1695000,
      1766000, 1803000,
    ],
    [
      1336000, 1347000, 1364000, 1410000, 1454000, 1505000, 1555000, 1606000, 1606000, 1687000, 1768000,
      1849000, 1888000,
    ],
    [
      1336000, 1347000, 1364000, 1410000, 1454000, 1505000, 1555000, 1606000, 1606000, 1687000, 1768000,
      1849000, 1888000,
    ],
    [
      1377000, 1393000, 1414000, 1461000, 1498000, 1542000, 1585000, 1628000, 1628000, 1714000, 1798000,
      1882000, 1925000,
    ],
    [
      1377000, 1393000, 1414000, 1461000, 1498000, 1542000, 1585000, 1628000, 1628000, 1714000, 1798000,
      1882000, 1925000,
    ],
    [
      1427000, 1443000, 1469000, 1517000, 1547000, 1583000, 1620000, 1655000, 1655000, 1744000, 1832000,
      1921000, 1966000,
    ],
    [
      1468000, 1486000, 1515000, 1565000, 1585000, 1613000, 1641000, 1668000, 1668000, 1761000, 1854000,
      1947000, 1994000,
    ],
    [
      1468000, 1486000, 1515000, 1565000, 1585000, 1613000, 1641000, 1668000, 1668000, 1761000, 1854000,
      1947000, 1994000,
    ],
    [
      1475000, 1494000, 1522000, 1565000, 1586000, 1614000, 1642000, 1669000, 1669000, 1762000, 1855000,
      1948000, 1995000,
    ],
    [
      1594000, 1618000, 1651000, 1651000, 1659000, 1684000, 1710000, 1735000, 1735000, 1833000, 1932000,
      2029000, 2077000,
    ],
    [
      1631000, 1656000, 1689000, 1689000, 1713000, 1737000, 1761000, 1784000, 1784000, 1914000, 2015000,
      2083000, 2117000,
    ],
  ];
  const wallData = [
    ['JWX', 'ホワイトオニキス'],
    ['JAX', 'アクアオニキス'],
    ['JAK', 'アラベスカート'],
    ['JNM', 'インドジャモン'],
    ['JBA', 'ブロンズアマーニ'],
    ['JRD', 'ラスターシェル'],
    ['JDG', 'ジオマーブルモスグレー'],
    ['JDS', 'ジオマーブルアイボリー'],
    ['JAF', 'アウリジーナフィオリート'],
    ['JJT', 'ジュエリータイル'],
    ['JVA', 'ビンテージアイアン'],
    ['JGE', 'グレイスエボニー'],
    ['JYH', 'ノルディックグリーン'],
    ['JCD', 'チェスナットベージュ'],
    ['JCP', 'チェッポディグレ'],
    ['JTW', 'テラゾーホワイト'],
    ['CI', 'ブリックグレー'],
    ['HI', 'ブリックベージュ'],
    ['BI', 'ブリックダーク'],
    ['TG', 'フロウストーングレー'],
    ['TT', 'フロウストーンテラコッタ'],
    ['MSG', 'スタッコグレー'],
    ['SG', 'コンクリートグレー'],
    ['AW', 'リネンホワイト'],
    ['JCW', 'コラージュミックス'],
    ['MWA', 'ホワイトアッシュ'],
    ['MFA', 'グレージュアッシュ'],
    ['YS', 'ウォルナットホワイト'],
    ['YG', 'ウォルナットグレージュ'],
    ['YK', 'ウォルナットブラック'],
    ['JAY', 'キャンバスイエロー'],
    ['VW', 'パールホワイト'],
    ['VD', 'パールベージュ'],
    ['VK', 'パールブラック'],
    ['JCT', 'カリビアンブルー'],
  ];
  const none = '不选|なし';
  const o = (name, img = '', price = 0, code = '', disabled = false) => ({
    name,
    img,
    price,
    code,
    disabled,
  });
  const choices = (names, key = '', costs = []) =>
    names.split('/').map((n, i) => o(n, key ? key + i : '', costs[i] || 0));
  const tapCodes =
    'KF3000LTTKST SB1811LHNC TBV03415SCEN2 SBHS18C-1S1-13 SBHS18C-1S1-13B SB181-5UTHB1HK SB182-HB1HK SB182-BB1 FTB230K KF9032ST KF9032HT SB1811H KF3000TTKS-1N1 SB280L/RABHK TBV03415SC-1EN2'.split(
      ' ',
    );
  const types = [
    '银色软管|シルバー',
    '金属色软管|メタル調',
    '节水手停|手元止水',
    '镀铬顶喷|オーバーヘッド・メタル',
    '哑黑顶喷|オーバーヘッド・ブラック',
    '金属色软管|メタル調',
    '金属色软管|メタル調',
    '黑色软管|ブラック',
    '按键式|プッシュ式',
  ];
  const heads = choices(
    '节水 X|エコ X/节水 T|エコ T/手停 U|手元止水 U/宽幅手停|ヒロガルシャワー/hadamo 3WAY/mitos 2WAY',
    'head',
    [6500, 6500, 6500, 6500, 21000, 21000],
  );
  const matches = [
    [0, 4],
    [1, 5],
    [],
    [],
    [],
    [3, 5],
    [3, 5],
    [],
    [2, 4],
    [0, 4],
    [0, 4],
    [1, 5],
    [0, 4],
    [0, 4],
    [1, 5],
  ];
  const sizes = ['1616', '1620', '1418', '1317', '1216', 'S1216'];
  const buildings = ['独栋住宅 · 首层|戸建て用', '公寓或独栋楼上|マンション・戸建階上用'];
  const material = '铸铁珐琅|鋳物ホーロー';
  const floorNames = ['高级瓷砖|ハイクラス', '臻选瓷砖|プレミアム'];
  const house = [0, 1, 5],
    upper = [0, 2, 3, 4, 5];
  const plans = [];
  function plan(name, page, sample, floor, panel, tap, door, home = [], apartment = []) {
    const prices = [home, apartment].map((list, b) =>
      Object.fromEntries(list.map((v, i) => [(b ? upper : house)[i], v])),
    );
    plans.push({ name, page, sample, floor, panel, tap, door, prices });
  }
  const premium = '臻选系列|プレミアム',
    chrome = 'SB182-HB1HK',
    blackTap = 'SB182-BB1';
  // P35: pick-up sets. P37–48: photo sets, including P42's second price row.
  plan(
    '设计精选|ハイデザイン',
    35,
    0,
    1,
    premium,
    blackTap,
    2,
    [1540500, 1616500, 1379200],
    [1540500, 1566700, 1418700, 1390200, 1379200],
  );
  plan(
    '经典基础|ベーシック',
    35,
    0,
    1,
    premium,
    chrome,
    1,
    [1394000, 1481000, 1232700],
    [1394000, 1426200, 1275200, 1243700, 1232700],
  );
  plan('肩浴与豪华镜|肩包み湯', 35, 0, 0, premium, chrome, 2, [1972500, 2081500]);
  plan('01 · 至高疗愈|01 · 至高の癒やし', 38, 0, 1, 'JAK + JJT', 'SB280LABHK', 1, [2223900, 2332900]);
  plan('02 · 肩浴|02 · 肩包み湯', 39, 1, 1, 'JAX + JDS', 'FTB230K', 3, [1886000, 1983500]);
  plan(
    '03 · 顶喷淋浴|03 · オーバーヘッドシャワー',
    40,
    0,
    1,
    'JBA × 4',
    'SBHS18C-1S1-13B',
    2,
    [1584500, 1660500, 1399700],
  );
  plan(
    '04 · 微气泡浴|04 · うるぽか湯ファイン',
    42,
    0,
    1,
    'JWX × 4',
    'FTB230K',
    3,
    [1686500, 1773500, 1475200],
    [1686500, 1663700, 1512700, 1483700, 1475200],
  );
  plan('05 · 轻松清洁|05 · お手入れらくらく', 43, 0, 0, 'YS × 4', chrome, 3, [1463600, 1550600]);
  plan('06 · 简约|06 · シンプル', 44, 1, 1, 'JAF × 4', 'KF9032ST', 1, [1312600, 1388600, 1156300]);
  plan(
    '01 · 豪华镜|01 · ラグジュアリーミラー',
    46,
    2,
    0,
    'JVA + MFA',
    'FTB230K',
    1,
    [],
    [1687100, 1729300, 1573300, 1536800, 1525800],
  );
  plan(
    '02 · 深灰空间|02 · 1317 ダーク',
    47,
    3,
    0,
    'SG × 4',
    blackTap,
    0,
    [],
    [1595600, 1627800, 1476800, 1439300, 1428300],
  );
  plan(
    '03 · 浅色空间|03 · 1317 ホワイト',
    48,
    3,
    0,
    'TT + W',
    'KF9032ST',
    0,
    [],
    [1248100, 1274300, 1126300, 1097800, 1086800],
  );
  // Net bases reconstructed by removing the printed differences from P38–48.
  // E.g. P43, 1616: 1,463,600 less 204,100. P47, 1317: 1,476,800 less 336,100.
  const standard = [1259500, 1346500, 1291700, 1140700, 1103200, 1092200];
  const range = (a, b) => Array.from({ length: 1 + (b - a) / 25 }, (_, i) => a + 25 * i);
  const widths = (b) => range(1450, b ? 2150 : 2450),
    depths = range(1218, 1868);
  const cols = [1500, 1600, 1650, 1700, 1800, 1900, 2000, 2025, 2100, 2200, 2300, 2400, 2450];
  const ends = [1243, 1293, 1343, 1393, 1443, 1493, 1593, 1643, 1668, 1693, 1793, 1868];
  function base(w, d, building = 0) {
    if (!widths(building).includes(w) || !depths.includes(d)) return null;
    return matrix[ends.findIndex((v) => v >= d)][cols.findIndex((v) => v >= w)];
  }
  function defaults(plan = 1, building = 0) {
    return {
      plan,
      building,
      size: plans[plan]?.sample ?? 0,
      w: 1650,
      d: 1668,
      ct: 0,
      wall: 15,
      around: 16,
      ceiling: 0,
      towel: 1,
      mirror: 0,
      shelf: 3,
      tiers: 1,
      edited: false,
      extras: [],
    };
  }
  const wallNames =
    '白玛瑙 水色玛瑙 阿拉贝斯卡托 印度绿石 古铜石纹 珠光贝壳 苔灰大理石 象牙大理石 意大利化石纹 珠宝砖 复古铁灰 乌木 北欧绿 栗色米纹 灰砾石 白水磨石 灰砖 米色砖 深色砖 流石灰 陶土流石 灰泥 混凝土灰 亚麻白 混色拼贴 白梣木 灰米梣木 白胡桃木 灰米胡桃木 黑胡桃木 帆布黄 珍珠白 珍珠米 珍珠黑 加勒比蓝'.split(
      ' ',
    );
  const walls = wallData.map(([code, jp], i) => ({
    ...o(wallNames[i] + '|' + jp, code, 0, code),
    premium: i < 15,
    all: !['JTW', 'JCW', 'JAY', 'JCT'].includes(code),
  }));

  // P38–48. Keep photo specifications separate from printed package prices.
  function editable(x) {
    if (x.plan < 3) return null;
    const details = [
      {
        shape: 1,
        grip: 1,
        glow: 1,
        floor: 6,
        drain: 1,
        design: 2,
        wall: 2,
        around: 9,
        ct: 2,
        ctColor: 1,
        spa: 1,
        pillow: 1,
        tap: 14,
        hook: 2,
        door: 3,
        ceiling: 2,
        light: 5,
        air: 11,
        mirror: 9,
        shelf: 0,
        lidHook: 1,
        extras: [5],
        window: 5,
        circulation: 1,
      },
      {
        grip: 1,
        floor: 4,
        drain: 1,
        design: 2,
        wall: 1,
        around: 7,
        spa: 1,
        pillow: 1,
        tap: 9,
        hook: 2,
        door: 7,
        light: 3,
        air: 10,
        mirror: 14,
        tiers: 0,
        lidHook: 1,
        window: 3,
        circulation: 1,
      },
      {
        shape: 1,
        color: 2,
        apron: 2,
        floor: 5,
        drain: 1,
        design: 1,
        wall: 4,
        ct: 3,
        tap: 5,
        door: x.size === 5 ? 0 : 3,
        finish: x.size === 5 ? 0 : 2,
        ceiling: 2,
        light: 1,
        air: 11,
        mirror: 8,
        shelf: 2,
        towel: 3,
        window: 5,
        circulation: 1,
      },
      {
        grip: 1,
        floor: 4,
        drain: 1,
        design: 1,
        wall: 0,
        micro: 1,
        tap: 9,
        hook: 2,
        door: x.size > 1 ? 0 : 7,
        light: 2,
        air: 10,
        mirror: 4,
        shelf: 1,
        tiers: 0,
        towel: 0,
        window: 3,
      },
      {
        grip: 1,
        design: 1,
        wall: 27,
        hook: 2,
        door: 7,
        light: 1,
        tone: 1,
        air: 10,
        lidHook: 3,
        window: 3,
        circulation: 1,
      },
      {
        grip: 1,
        floor: 4,
        drain: 1,
        design: 1,
        wall: 8,
        ct: 3,
        tap: 10,
        hook: 1,
        door: 3,
        ceiling: 1,
        light: 1,
        mirror: 8,
        shelf: 0,
        towel: 5,
        lidHook: 3,
        window: 3,
        circulation: 1,
      },
      {
        color: 2,
        apron: 2,
        grip: 1,
        floor: 3,
        drain: 1,
        design: 2,
        wall: 10,
        around: 26,
        ctColor: 2,
        tap: 9,
        hook: 2,
        door: 3,
        ceiling: 1,
        light: 5,
        air: 10,
        mirror: 9,
        shelf: 0,
        rail: 7,
        lidHook: 3,
        circulation: 1,
      },
      {
        apron: 2,
        floor: 3,
        design: 1,
        wall: 22,
        ct: 1,
        ctColor: 2,
        tap: 8,
        hook: 3,
        ceiling: 2,
        light: 1,
        air: 11,
        mirror: 11,
        shelf: 2,
        tiers: 0,
        towel: 3,
        rail: 9,
        lidHook: 3,
        circulation: 1,
      },
      { wall: 20, ct: 3, tap: 10, light: 1, air: 10, tiers: 0, rail: 7, lidHook: 3, circulation: 1 },
    ][x.plan - 3];
    const next = { ...defaults(-1, x.building), ...details, size: x.size, source: x.plan, edited: true };
    next.extras = [...new Set([...(details.extras || []), ...x.extras])];
    for (const key of ['speaker', 'stereo', 'tv', 'magColor']) next[key] = x[key];
    return next;
  }

  function configure(x) {
    const groups = [],
      rows = [],
      changed = [];
    const add = (title, a, page, amount = a.price || '') => rows.push({ title, ...a, page, amount });
    function field(step, key, title, list, page, hint = '', style = '', quote = true) {
      const options = list.map((a, id) => ({ id, ...a }));
      const current =
        options.find((a) => x[key] === a.id && !a.disabled) ||
        (key === 'wall' && options.find((a) => !a.disabled && a.price === 0)) ||
        options.find((a) => !a.disabled);
      if (!current) throw Error('No valid option for ' + key);
      if (x[key] != null && x[key] !== current.id) changed.push(title);
      x[key] = current.id;
      groups.push({ step, key, title, options, page, hint, style });
      if (quote && current.name !== none) add(title, current, page);
      return current;
    }
    const opt = (step, key, title, list, page, hint = '', style = '') =>
      field(step, key, title, [o(none), ...list], page, hint, style);
    const { building } = x,
      p = plans[x.plan];
    const finishQuote = (size, price) => ({
      groups,
      rows,
      changed,
      size,
      price,
      total: rows.reduce((v, r) => v + (r.amount || 0), 0),
    });
    const custom = x.plan === -2,
      standardMode = x.plan === -1;
    add('安装住宅|設置先', o(buildings[building]), p?.page || (custom ? 109 : 36));
    if (x.source != null)
      add('参考方案|元プラン', o(plans[x.source].name, 'plan' + x.source), plans[x.source].page);
    if (p) {
      const prices = p.prices[building];
      const selected = field(
        0,
        'size',
        '规格与整套价|サイズ・セット価格',
        sizes.map((s, id) => o(s, '', prices[id], '', !prices[id])),
        p.page,
        '灰色规格未列价。|グレーは価格設定なし。',
        '',
        false,
      );
      add('手册套装|セット', o(p.name, 'plan' + x.plan, selected.price, selected.name), p.page);
      add('浴缸|浴槽', o(material), p.page);
      add('瓷砖地面|キープクリーンフロア', o(floorNames[p.floor]), p.page);
      add('珐琅墙板|ホーローパネル', o(p.panel), p.page);
      add('水栓|水栓', o(p.tap), p.page);
      const fold = (x.plan === 5 && x.size === 5) || (x.plan === 6 && x.size > 1);
      add(
        '门型|ドア',
        o(
          [
            '白色折叠门|折戸・白',
            '白色平开门|開き戸・白',
            '黑色平开门|開き戸・黒',
            '白色单片移门|片引戸・白',
          ][fold ? 0 : p.door],
        ),
        p.page,
      );
      add(
        '原册明细|プラン詳細',
        o('图示配置，按所选规格计价|掲載仕様・選択サイズ優先', 'detail' + x.plan),
        p.page,
      );
    } else {
      if (standardMode)
        field(
          0,
          'size',
          '标准规格与估算基价|規格サイズ・推定基本価格',
          sizes.map((s, i) => o(s, '', standard[i], '', !(building ? upper : house).includes(i))),
          '38–48',
          '基价由实景整套价扣除原配差价得出。|掲載プラン価格から仕様差額を差し引いた概算です。',
          '',
          false,
        );
      if (custom && x.w > 2150 && building) {
        x.w = 2150;
        changed.push('开间|間口');
      }
      const w = custom ? x.w : [1650, 2050, 1850, 1750, 1650, 1650][x.size],
        d = custom ? x.d : [1668, 1668, 1468, 1368, 1268, 1218][x.size];
      const price = custom ? base(w, d, building) : standard[x.size];
      if (price == null) throw Error('Invalid bath size');
      add(
        custom ? '定尺基价|ぴったりサイズ' : '标准估算基价|推定基本価格',
        o(material, '', price, custom ? w + ' × ' + d + ' mm' : sizes[x.size]),
        custom ? 109 : '38–48',
      );
      const large = d >= 1618,
        wide = custom ? w >= 2050 && d >= 1668 : x.size === 1;
      const roundCode = ['S12 · 220 L', '12 · 240 L', '13 · 260 L', '14 · 280 L'][
        [1243, 1293, 1393, 1593].findIndex((v) => v >= d)
      ];
      field(
        0,
        'shape',
        '铸铁珐琅浴缸|鋳物ホーロー浴槽',
        [
          o('舒适躺浴 · 带坐凳|くつろぎラウンジ・ベンチ付', 'tub0', 0, '16 · 290 L', !large),
          o('舒适躺浴|くつろぎラウンジ', 'tub1', 0, '16 · 325 L', !large),
          o('加宽带坐凳|ワイド・ベンチ付', 'tub2', 0, '20 · 305 L', !wide),
          o('圆弧浴缸|ラウンド', 'tub3', 0, roundCode, large),
        ],
        custom ? '109–110' : '63–64',
        '双层石英石台面不适用于带坐凳的舒适躺浴款。|くつろぎラウンジのベンチ付はデュアルカウンター不可。',
        'base-sizes wide',
      );
      const colors = (names, codes, offset) =>
        choices(names).map((a, i) => ({ ...a, code: codes.split(' ')[i], img: 'bath' + (offset + i) }));
      field(
        0,
        'color',
        '浴缸颜色|浴槽カラー',
        colors('珍珠白|プレシャスホワイト/丝绸米色|シルキーベージュ/亮黑色|ラスターブラック', 'WP DA K', 0),
        64,
      );
      field(0, 'apron', '裙板|エプロン', colors('白色|ホワイト/米色|ベージュ/黑色|ブラック', 'W D K', 3), 64);
      const spaOK = !building && d >= 1668;
      opt(
        0,
        'spa',
        '水疗功能|浴槽オプション',
        [
          o('肩浴|肩包み湯', 'spa0', 199500, '', !spaOK || x.shape >= 2),
          o(
            '双喷按摩|ヘルシージェット',
            'spa3',
            custom ? 121000 : 116000,
            '',
            !spaOK || (x.shape === 2 && custom && w < 2150),
          ),
        ],
        custom ? '111–112' : '65 / 68',
        '限独栋首层，肩浴与双喷按摩互斥。|戸建て1階専用。肩包み湯とジェットの併設不可。',
      );
      if (x.spa === 1)
        field(
          0,
          'pillow',
          '肩浴靠枕|クッションピロー',
          choices('炭灰|チャコールグレー/白色|ホワイト'),
          custom ? 111 : 65,
        );
      opt(
        0,
        'micro',
        '微气泡浴|うるぽか湯ファイン',
        [
          o('螺纹连接|ネジ接続', 'spa1', 41500, 'OMA60P-4TS'),
          o('混合软管|ハイブリッドホース', 'spa1', 41500, 'OMA60P-5TS'),
          o(
            '循环接头套件|循環金具セット',
            'spa1',
            52000,
            d >= 1300 ? 'MBPLLX · 2.1 m' : 'MBPSLX · 1.8 m',
            d > 1268 && d < 1300,
          ),
        ],
        custom ? 111 : 66,
        '按新版功能页计价，漏水承接盘规格不适用。|機能別ページの価格。漏水受け仕様には非対応。',
      );
      if (!custom && !x.micro)
        opt(
          0,
          'circulation',
          '循环接头|循環金具セット',
          [o('循环接头套件|循環金具セット', '', 15500, x.size >= 4 ? 'PSLXN' : 'PLLXN')],
          building ? 100 : 99,
        );
      add(
        '浴缸盖|風呂フタ',
        o(x.spa === 1 ? '肩浴专用保温盖|肩包み湯専用断熱フタ' : '保温盖|断熱風呂フタ', x.spa === 1 ? '' : 'lid-insulated'),
        69,
      );
      opt(
        0,
        'lidHook',
        '浴缸盖挂架|風呂フタフック',
        [o('固定式|固定式', 'lid-fixed', 4000), o('旋转式|回転式', 'lid-rotary', 7000), o('磁吸式|マグネット', 'lid-magnet', 2100)],
        69,
      );
      opt(0, 'grip', '缸内扶手|浴槽グリップ', [o('长边靠墙一支|壁側1本', x.shape === 2 ? 'grip-wide' : 'grip-rounded', 10000)], 69);
      field(
        1,
        'design',
        '墙面搭配|デザイン',
        choices('单面装饰|1面デザイン/四面同色|4面同色/双色拼配|2トーン', 'design'),
        72,
        '单面装饰的其余三面为白色。|1面デザインの周辺はホワイト。',
      );
      const front = field(
        1,
        'wall',
        '珐琅墙板|ホーローパネル',
        walls.map((a) => ({
          ...a,
          disabled: x.design === 1 && !a.all,
          price: x.design === 1 ? (a.premium ? 85000 : 40000) : a.premium ? 15000 : 0,
        })),
        '73–76',
        '',
        'swatch',
      );
      if (x.design === 2)
        field(
          1,
          'around',
          '其余三面|周辺パネル',
          walls.map((a, id) => ({
            ...a,
            disabled: id === x.wall || !a.all || (!front.premium && a.premium),
            price: a.premium ? 70000 : 40000,
          })),
          '73–76',
          '高级主墙仅可搭配高级周边板。|ハイクラスの周辺にはハイクラスのみ。',
          'swatch',
        );

      field(
        1,
        'floor',
        '瓷砖地面|キープクリーンフロア',
        choices(
          '静白|カームホワイト/静米|カームベージュ/静灰|カームグレー/深灰|カームダークグレー/白色砾岩|チェッポビアンコ/皮耶特拉灰米|ピエトラグレージュ/砂灰|サンディグレー',
          'floor',
        ).map((a, i) => ({ ...a, price: i >= 4 ? 29000 : 0, code: 'HW HD HG HC XW XD XG'.split(' ')[i] })),
        71,
        '',
        'swatch',
      );
      field(
        1,
        'drain',
        '排水口盖|排水口カバー',
        choices('不锈钢|ステンレス/同色瓷砖|タイル仕上げ', 'drain', [0, 5000]),
        71,
      );
      const low = standardMode && x.size >= 4;
      const luxSizes = [1650, 1750, 1825, 1850, 2050],
        luxIndex = luxSizes.indexOf(w);
      const lounge = x.shape <= 1;
      opt(
        2,
        'glow',
        '浴缸氛围照明|ラグジュアリーライト',
        [o('浴缸前灯带|ラグジュアリーライト', 'luxlight', 13500, '', !lounge || !(d === 1668 || d === 1693))],
        custom ? 111 : 67,
        '需搭配调光调色照明，选用后自动联动。|調光・調色機能付き照明と連動します。',
      );
      const qs = x.glow ? 89000 : low ? 132000 : 138000;
      const without = custom ? 37000 : [37000, 48000, 43000, 40000, 37000, 37000][x.size];
      field(
        2,
        'ct',
        '台面形式|カウンター',
        [
          o('人造石|人造大理石', 'ct0'),
          o('石英石|クォーツストーン', 'ct3', qs, '', custom && x.glow && luxIndex < 0),
          o(
            '双层石英石|クォーツストーン・デュアル',
            'ct7',
            qs + 138000,
            '',
            !x.shape || w < 1550 || (custom && x.glow && ![1650, 1750, 1850, 2050].includes(w)),
          ),
          o('无台面|カウンターなし', '', -without),
        ],
        custom ? 116 : '77–78',
        '双层台面专配按键龙头。灯带对应的石英石差价已计入。|デュアルは専用水栓のみ。ライト併設時は対応価格を適用。',
      );
      if (x.ct !== 3)
        field(
          2,
          'ctColor',
          '台面颜色|カウンターカラー',
          choices(
            x.ct
              ? '砂雾|サンディヘイズ/霜白|ブランソルベ/宝石黑|ジュエルブラック'
              : '白色|ホワイト/米色|ベージュ/深灰|ダークグレー',
          ).map((a, i) => ({
            ...a,
            img: 'ct' + (x.ct * 3 + i),
            code: x.ct ? 'KHQ'[i] : ['WA', 'DA', 'KA'][i],
          })),
          custom ? 116 : '77–78',
        );
      const taps = [
        [7, 0],
        [8, 50000],
        [6, -32000],
        [9, 59000],
      ];
      if (x.ct === 3)
        taps.push(
          [10, -47000],
          [11, -40000],
          [3, -21500],
          [4, 29000],
          [5, 110000],
          [13, -46000],
          [15, -14500],
        );
      const tap = field(
        2,
        'tap',
        '恒温龙头|サーモスタット水栓',
        (x.ct === 2 ? [[14, 71000]] : taps).map(([id, price]) => ({
          ...o(
            id === 14
              ? '双层台面专用|デュアル専用'
              : id >= 13
                ? '浴缸淋浴共用|兼用'
                : types[id - 1] || types[id === 10 ? 0 : 1],
            'tap' + (id === 15 ? 3 : id),
            price,
            tapCodes[id - 1],
          ),
          id,
        })),
        custom ? '117–120' : '80–82',
        '顶喷和共用龙头仅限无台面。|オーバーヘッドと兼用水栓はカウンターなし専用。',
      );
      const shared = x.tap === 13 || x.tap === 15;
      if (!shared)
        opt(
          2,
          'bathTap',
          '浴缸水栓|浴槽用水栓',
          [
            o('自动定量止水|自動計量止水式', 'bath-tap-auto', 92500, 'KM159GCR24', x.shape === 2),
            o('壁装恒温|壁付サーモ', 'bath-tap-thermo', 43500, 'TO-TBV034ZTKN', x.shape === 2),
            o('双把手|2ハンドル', 'bath-tap-dual', 32500, 'KM83GCUTK', lounge),
          ],
          custom ? 122 : 84,
        );

      const overhead = [4, 5].includes(x.tap);
      if (!overhead) {
        field(
          2,
          'head',
          '花洒头|シャワーヘッド',
          [
            o('标配|標準'),
            ...heads.map((a, i) => ({
              ...a,
              disabled: !(x.tap === 14 ? [5] : x.tap === 15 ? [] : matches[x.tap - 1]).includes(i),
              price: i === 5 ? (x.tap === 14 ? 6500 : 13000) : a.price,
            })),
          ],
          custom ? 122 : 84,
        );
        const hookCost = tap.code.startsWith('SB') ? 700 : tap.code.startsWith('TBV') ? 3500 : 2000;
        field(
          2,
          'hook',
          '花洒座|シャワーフック',
          [
            o('滑杆|スライドバー', 'hook1'),
            o('固定座|固定式', 'hook0', hookCost - 5000),
            o('扶手滑杆 · 金属|手すり・メタル', 'hook2', 9000),
            o('扶手滑杆 · 哑黑|手すり・ブラック', 'hook3', 9000),
            o('磁吸可调座|マグネットホルダー', 'hook4', 5000),
            o('取消滑杆|バーなし', '', -5000),
          ],
          custom ? 121 : 83,
        );
      }
      field(
        3,
        'hand',
        '门位|ドア勝手',
        choices('AL/AR/BL/BR', 'hand'),
        custom ? 124 : 86,
        '按图选择浴缸左右及入口方向。|図から浴槽位置と入口を選択。',
      );
      const A = x.hand < 2,
        min = 1650,
        narrow = !A || w >= 1550;
      const swingOK = (!overhead || (custom ? d > 1443 : x.size <= 2)) && (A || w >= 1575);
      const doors = [];
      function door(name, imgId, width, clear, allowed, variants, kind, heights = [19]) {
        doors.push({
          ...o(name, 'door' + imgId, variants[0], width + ' mm', !allowed),
          imgId,
          width,
          clear,
          variants,
          kind,
          heights,
        });
      }
      const fold = '折叠门|折戸',
        swing = '平开门|開き戸',
        slide = '双片移门|2枚引戸';
      door(fold, 0, 800, 689, !A || w >= min, [0, 12000], 'fold', [19, 18, 20]);
      door(fold, 0, 700, 589, narrow, [0], 'fold', [19, 18]);
      door(fold, 0, 600, 489, A && w < min, [0], 'fold', [19, 18]);
      door(swing, 2, 800, 720, swingOK && (!A || w >= min), [15000, 28500, 28500], 'swing', [19, 18, 20]);
      door(
        '透明钢化平开门|開き戸・透明強化',
        5,
        800,
        721,
        swingOK && (!A || w >= min),
        [48000, 61000, 61000],
        'swing',
        [19, 20],
      );
      door(swing, 2, 700, 620, narrow && swingOK, [15000], 'swing');
      door(swing, 2, 600, 520, A && w < min && swingOK, [15000], 'swing');
      door(
        '单片移门|片引戸',
        10,
        800,
        707,
        A ? w >= 1650 : d >= 1668,
        [55000, 70000, 70000],
        'slide',
        [19, 18, 20],
      );
      door(slide, 13, 800, 655, A ? w >= min : d >= 1218, [70500, 82500], 'slide');
      door(slide, 13, 1000, 855, A ? w >= min + 200 : d >= 1568, [72000, 84000], 'slide');
      door(
        '三片移门|3枚引戸',
        15,
        1400,
        813,
        custom ? (A ? w >= 2250 : d >= (x.ct === 3 ? 1543 : 1668)) : !A && x.size <= 1,
        [84000, 96000],
        'slide',
      );
      const selected = field(
        3,
        'door',
        '门型与标称宽度|ドア・幅',
        doors,
        custom ? '123–124' : '85–86',
        '卡片显示白框差价。顶喷搭配平开门要求外深大于 1443 mm。|白枠の差額。オーバーヘッド＋開き戸は奥行1443 mm超。',
        '',
        false,
      );
      const { kind, width, clear, variants, imgId } = selected;
      add('门型|ドア', selected, custom ? '123–124' : '85–86', '');
      const finish = field(
        3,
        'finish',
        '门框及门扇总差价|ドア本体・枠の差額',
        choices('白色|ホワイト/灰色|グレー/黑色|ブラック')
          .slice(0, variants.length)
          .map((a, i) => ({ ...a, price: variants[i], img: 'door' + (imgId + i) })),
        custom ? '123–124' : '85–86',
      );
      field(
        3,
        'doorH',
        '门高与有效开口|ドア高さ・有効開口',
        selected.heights.map((id) => ({
          ...o(
            'H' + id,
            '',
            0,
            clear + ' × ' + ((kind === 'fold' ? 1838 : 1904) + 140 * (id - 19)) + ' mm',
            id === 18 && finish.id !== 0 && kind !== 'slide',
          ),
          id,
        })),
        custom ? 124 : 86,
        'H20 仅限 K 型。|20サイズはKタイプのみ。',
      );
      if (kind === 'slide')
        opt(
          3,
          'stop',
          '防夹限位器|指はさみ防止',
          [o('加装限位器|ストッパー', 'stopper', 10500)],
          custom ? 124 : 86,
        );
      field(
        4,
        'ceiling',
        '平顶|フラット天井',
        [
          o('高光|高光沢', 'ceiling3'),
          o('米色|ベージュ', 'ceiling1'),
          o('炭黑|チャコールブラック', 'ceiling2'),
        ],
        custom ? 125 : 87,
      );
      const black = x.ceiling === 2,
        small = custom ? w <= 1650 && d <= 1668 : low;
      const luxBlocked =
        luxIndex < 0 ||
        ![6, 7, 8, 9, 14].includes(x.tap) ||
        ![2, 3, 5].includes(x.hook) ||
        (!shared && x.bathTap && x.shape === 0);
      field(
        4,
        'light',
        '照明|照明',
        [
          o('方形顶灯|天井付スクエア', 'lamp0', 0, '', !!x.glow),
          o(
            '筒灯|ダウンライト',
            'lamp1',
            (custom ? w <= 1650 || w > 2050 : low) ? 2000 : -4000,
            w > 2050 ? 'LED × 4' : 'LED × 3',
            !!x.glow,
          ),
          o('线形灯|ストレートライン', 'lamp2', small ? 47000 : 41000, '', !!x.glow),
          o(
            '调色筒灯|調光調色ダウンライト',
            'lamp1',
            (custom ? w <= 1650 : low) ? 68000 : w > 2050 ? 71500 : 62000,
          ),
          o('调色线形灯|調光調色ストレートライン', 'lamp2', small ? 78000 : 72000),
          o(
            '豪华镜联动线形灯|ラグジュアリーミラー対応照明',
            'lux0',
            (w === 1650 && custom) || low ? 101000 : 95000,
            '',
            luxBlocked,
          ),
        ],
        custom ? '125–126' : '91–92',
        '豪华镜需适用的开间、水栓和扶手滑杆或无滑杆。|ラグジュアリーミラーは対応間口・水栓と手すりバーまたはバーなし。',
      );
      if (x.light < 3) field(4, 'tone', '光色|光色', choices('暖光|電球色/白光|白色'), custom ? 126 : 92);

      const air = [];
      function fan(name, n, price, code, dark = false) {
        air.push(
          o(name, 'air' + n, price, code, (dark !== black && ![2, 7].includes(n)) || (n === 2 && !building)),
        );
      }
      fan('顶排风 · 白|天井換気扇・白', 0, 0, 'VD-10ZC10-TK');
      fan('顶排风 · 黑|天井換気扇・黒', 1, 3200, 'VD-10ZC10B-TK', true);
      fan('换气口|換気口', 2, -2500, 'SBカンキコウ');
      fan('常时换气 · 白|常時換気・白', 3, 7100, 'VD-10ZLC10-TK');
      fan('常时换气 · 黑|常時換気・黒', 4, 10500, 'VD-10ZLC10B-TK', true);
      fan('双室换气 · 白|2室換気・白', 5, 15100, 'VD-13ZFC10-TK');
      fan('双室换气 · 黑|2室換気・黒', 6, 18500, 'VD-13ZFC10B-TK', true);
      fan('三室换气 · 白|3室換気・白', 14, 27500, 'VD-15ZFFLC10-TK');
      fan('三室换气 · 黑|3室換気・黒', 15, 29500, 'VD-15ZFFLC10B-TK', true);
      fan('壁挂换气扇|壁付換気扇', 7, 12900, 'V-12PPS7-TK');
      fan('100V 暖风干燥 · 白|100V 暖房乾燥・白', 8, 54000, 'V-141BZ5-TK');
      fan('100V 暖风干燥 · 黑|100V 暖房乾燥・黒', 9, 62500, 'V-141BZB5-TK', true);
      fan('100V 双室干燥 · 白|100V 2室乾燥・白', 10, 105500, 'V-142BZL5-TK');
      fan('100V 双室干燥 · 黑|100V 2室乾燥・黒', 11, 113900, 'V-142BZLB-TK', true);
      fan('100V 三室干燥 · 白|100V 3室乾燥・白', 16, 108500, 'V-143BZL5-TK');
      fan('100V 三室干燥 · 黑|100V 3室乾燥・黒', 17, 116900, 'V-143BZLB-TK', true);
      fan('200V 强力干燥 · 白|200V ハイパワー・白', 12, 90000, 'BS-261H-TK2');
      fan('200V 强力干燥 · 黑|200V ハイパワー・黒', 13, 97500, 'BS-261H-TK2/BK', true);
      field(
        4,
        'air',
        '换气与暖风干燥|換気・暖房乾燥',
        air,
        '89–90',
        '黑色机型限炭黑顶。换气口限公寓。|黒色は黒天井専用。換気口はマンション専用。',
      );
      opt(
        4,
        'window',
        '树脂窗框|樹脂窓枠',
        [
          ['M1509 W', 12000, '1539 × 189.5 × 905'],
          ['L2121 W', 31500, '2100 × 389.5 × 2032'],
          ['L1512 W', 22500, '1539 × 289.5 × 1232'],
          ['L1512 G', 22500, '1539 × 289.5 × 1232', 1],
          ['L1512 B', 22500, '1539 × 289.5 × 1232', 2],
          ['LL1512 W', 27500, '1539 × 489.5 × 1232'],
          ['L0707 W', 14500, '760 × 389.5 × 700'],
          ['L 入隅 W', 20500, '600 × 389.5 × 700'],
        ].map(([n, p, c, i = 0]) => o(n, 'window' + i, p, c + ' mm')),
        custom ? 130 : 98,
        '仅窗框，列示最大安装尺寸。L0707 限 0806 或 0606 推拉窗，转角款限 0606。|窓枠のみ。取付最大寸法。L0707は引違い0806・0606、入隅は0606限定。',
      );
      const wideBlocked = overhead || luxIndex < 0 || (!x.shape && (shared || x.bathTap));
      const mirrors = choices(
        '防雾长镜|ロングクリア/长镜|ロング/短镜|ショート/挂钩短镜|フック固定/防雾圆镜|ラウンドクリア/窄长镜|スリムロング/磁吸长镜|マグネットロング/磁吸短镜|マグネットショート',
        'mirror',
        [0, -7000, -9000, -12000, 14000, -7500, 8000, -4000],
      );
      field(
        5,
        'mirror',
        '镜子|ミラー',
        [
          ...mirrors.map((a, i) => ({
            ...a,
            code:
              [
                '300 × 1004',
                '300 × 1004',
                '300 × 604',
                '270 × 590',
                'Ø500',
                '200 × 1004',
                '280 × 880',
                '260 × 570',
              ][i] + ' mm',
            disabled: overhead !== (i === 5),
          })),
          o('无镜|ミラーなし', '', -19000),
          o(
            '豪华全宽镜|ラグジュアリー・全幅',
            'lux0',
            [116000, 121000, 126000, 126000, 138000][luxIndex],
            '',
            luxBlocked || x.light !== 5,
          ),
          o(
            '豪华镜 · 可配转角架|ラグジュアリー・収納棚対応',
            'lux1',
            [106000, 111000, 116000, 116000, 126000][luxIndex],
            '',
            luxBlocked || x.light !== 5,
          ),
          o('防雾横镜|横長クリア', 'wide0', -1000, '570 × 404 mm', overhead || w < 1500),
          o('横镜|横長ミラー', 'wide1', -8000, '570 × 404 mm', overhead || w < 1500),
          o(
            '防雾全宽镜|ワイドクリア',
            'wide2',
            [21000, 30500, 31500, 31500, 36000][luxIndex],
            '',
            wideBlocked,
          ),
          o(
            '防雾宽镜 · 可配转角架|ワイドクリア・収納棚対応',
            'wide3',
            w === 2050 ? 31500 : 21000,
            '',
            wideBlocked,
          ),
        ],
        custom ? '128–129' : '93–94',
        '顶喷只配窄长镜或无镜。豪华镜需适配水栓及联动线形灯，不能加电视。|オーバーヘッドはスリムまたは鏡なし。ラグジュアリーは対応水栓・連動照明が必要。テレビ不可。',
      );
      const rails = [];
      [
        '白色直杆|I型・白',
        '白色 L 型|L型・白',
        '金属直杆|I型・メタル',
        '哑黑直杆|I型・マットブラック',
      ].forEach((name, i) => {
        [
          [8000, 9000, 11000],
          [16500, 18000],
          [8000, 9000],
          [8000, 9000],
        ][i].forEach((cost, j) =>
          rails.push(o(name, 'rail' + i, cost, (i === 1 ? '600 × ' : '') + (400 + j * 200) + ' mm')),
        );
      });
      opt(5, 'rail', '扶手|ハンドバー', rails, 70, '', 'swatch');
      field(
        5,
        'towel',
        '室内毛巾杆|浴室内タオル掛け',
        choices(
          '不锈钢|ステンレス/透明|クリア/方形|スクエア/哑光黑|マットブラック/透明黑|クリアブラック',
          'towel',
          [3000, 0, -3000, 8000, 0],
        ).concat(o('取消毛巾杆|なし', '', -4000)),
        97,
      );
      if (kind === 'swing' && width >= 700) {
        const bar = opt(
          5,
          'outer',
          '门外毛巾杆|ドア外タオル掛け',
          [o('镀铬座|クロム', 'towel5', 10500), o('白色树脂座|樹脂白', 'towel6', 5000, '', finish.id !== 0)],
          custom ? 124 : 86,
        );
        if (bar.id)
          field(5, 'extraBar', '第二根|2本目', [o(none), o(bar.name, bar.img, bar.price)], custom ? 124 : 86);
      }
      const shelfNames = choices(
        '不锈钢|ステンレス/哑光黑|マットブラック/透明|クリア/透明黑|クリアブラック/透明 B|クリアB/方形白|スクエア白/方形米|スクエアベージュ/方形炭灰|スクエアグレー',
        'shelf',
      );
      const shelf = field(
        5,
        'shelf',
        '转角架|収納棚',
        [
          o('不设转角架|棚なし', '', -17000),
          ...shelfNames.map((a) => ({ ...a, disabled: [9, 13].includes(x.mirror) })),
        ],
        96,
        '按层数计差价。全宽镜不能加装转角架。|段数別の差額。全幅ミラーは棚なし。',
        'swatch',
      );
      if (shelf.id) {
        const i = shelf.id - 1;
        field(
          5,
          'tiers',
          '转角架层数|棚の段数',
          [
            o('两层|2段', '', [-1000, 7000, -4000, -4000, -13000, -15800, -15800, -15800][i]),
            o(
              '三层|3段',
              '',
              [7000, 19000, 0, 0, -11000, -15300, -15300, -15300][i],
              '',
              [4, 10, 11, 12, 14].includes(x.mirror),
            ),
          ],
          96,
        );
      }
      if (shared) opt(5, 'middle', '共用水栓配件|兼用水栓用', [o('中间置物架|中間棚', '', 4000)], 96);
    }

    const magnets = choices(
      '毛巾挂架 S|タオル S/毛巾挂架 L|タオル L/置物架 M|小物置き M/置物架 L|小物置き L/置物架 S 带钩|小物置き S＋フック/多用篮|マルチラック/洗发水挂钩|シャンプーフック/花洒挂钩|シャワーフック/浴凳挂钩 · 白|風呂イスフック・白',
      'mag',
      [1300, 2800, 1900, 3400, 2800, 1900, 2100, 2100, 2100],
    );
    const magTitle = '磁吸配件|どこでもラック';
    groups.push({
      step: p ? 1 : 5,
      key: 'extras',
      title: magTitle,
      options: magnets.map((a, id) => ({ ...a, id })),
      page: '95–97',
      hint: '可多选，每款一件。浴凳挂钩只有白色。|複数選択可、各1点。風呂イスフックは白のみ。',
    });
    for (const id of x.extras) add(magTitle, magnets[id], '95–97');
    if (x.extras.some((i) => i !== 8))
      field(
        p ? 1 : 5,
        'magColor',
        '磁吸件颜色|ラック色',
        [o('白色|ホワイト', '', 0, 'W'), o('炭灰|チャコールグレー', '', 0, 'CG')],
        '95–97',
      );
    const speaker = opt(
      p ? 1 : 5,
      'speaker',
      '磁吸音箱|どこでもスピーカー',
      [
        o('白色|ホワイト', 'speaker0', 39000, 'MGスピーカーWVN'),
        o('黑色|ブラック', 'speaker1', 39000, 'MGスピーカーKVN'),
      ],
      custom ? 112 : 68,
    );
    if (speaker.id)
      field(
        p ? 1 : 5,
        'stereo',
        '第二台音箱|2台目',
        [o(none), o(speaker.name, speaker.img, 39000, speaker.code)],
        custom ? 112 : 68,
      );
    if (![2, 3, 4, 9].includes(x.plan) && (p || ![9, 10, 13, 14].includes(x.mirror)))
      opt(
        p ? 1 : 5,
        'tv',
        '浴室电视|浴室テレビ',
        [o('白色|ホワイト', 'tv0', 255000, 'VB-BB162W'), o('黑色|ブラック', 'tv1', 255000, 'VB-BB162B')],
        custom ? 112 : 68,
      );

    return finishQuote(custom ? x.w + ' × ' + x.d + ' mm' : sizes[x.size], rows.find((r) => r.amount).amount);
  }
  return {
    defaults,
    editable,
    configure,
    plans,
    sizes,
    material,
    buildings,
    widths,
    depths,
    base,
    floorNames,
  };
})();
if (typeof module !== 'undefined') module.exports = Predencia;
