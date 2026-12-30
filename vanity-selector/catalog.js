// Cleanup 洗面化粧台 2026.10. Page numbers are printed folios. Prices in thousands of JPY before tax.
const Vanity = (() => {
  const series = {
    T: [
      'TIARIS|ティアリス',
      '石英人造石台面 · 不锈钢柜体|アクリストンクオーツ・ステンレス',
      [75, 90, 100, 120, 135, 150, 165, 180],
      60,
      [16],
      343,
      [25, 26, 27, 28, 29, 30],
    ],
    E: [
      'ELVITA|エルヴィータ',
      '台上盆 · 悬浮、梳妆区或双盆|ベッセル型・フロート・2ボール',
      [75, 90, 120, 135, 150, 165, 170, 180],
      53,
      [10],
      190,
      [43, 44, 45, 46],
    ],
    S: ['S|エス', '高背一体盆 · 不锈钢柜体|ハイバック・ステンレス', [75, 90], 57.5, [21], 266, [56]],
    F: [
      'FANCIO|ファンシオ',
      '深盆大容量 · 壁出龙头|流レールボール LL・壁出し水栓',
      [60, 75, 90],
      57.5,
      [21, 23, 25],
      181,
      [66],
    ],
    R: ['rakutowa|ラクトワ', '一体盆 · 可选磁吸背板|一体型・MGパネル対応', [75, 90], 53, [16], 250, [72]],
    G: ['BGA', '浅进深 · 紧凑一体盆|奥行50 cm・一体型', [60, 75], 50, [12, 15], 105, [78]],
    B: ['BTS', '陶瓷盆 · 小空间|陶器・コンパクト', [50, 60, 75], 56, [6, 14, 19], 98, [82]],
  };
  const depth = (s, w) => (s === 'B' && w === 50 ? 40 : series[s][3]);
  const colors = {
    CYE: '亮白|ルーチェホワイト',
    CYW: '蓝灰|ルーチェブルーグレー',
    CWT: '白木纹|ルーチェウッドホワイト',
    CWX: '米色木纹|ルーチェウッドベージュ',
    E7N: '红宝石木纹|ルーチェウッドルビー',
    CWZ: '深色木纹|ルーチェウッドダーク',
    EQT: '柔白|スムースホワイト',
    EQS: '薄荷绿|スムースミントグリーン',
    EQU: '玫瑰粉|スムースロゼ',
    E3M: '奶白梣木|ミルクアッシュ',
    C3B: '棕樱桃木|ブラウンチェリー',
    C3L: '深胡桃木|バーントウォールナット',
    E5K: '灰米色|カブルグレージュ',
    E5H: '炭灰|カブルチャコール',
    C4V: '自然木|ナチュラルウッド',
    E4Z: '深木色|ダークウッド',
    JTS: '纯白|モノホワイト',
    T: '橡木|オーク',
    H: '胡桃木|ウォールナット',
    R: '炭黑|チャコール',
    U: '白石纹|ホワイトストーン',
  };
  // First list is standard, second is high grade.
  const doors = {
    T: ['E3M C3B C3L', 'CYE CYW CWT CWX E7N CWZ'],
    E: ['T H R U', ''],
    S: ['EQT EQS EQU E3M C3B C3L', 'CWT CWX CWZ'],
    F: ['JTS', 'EQT EQS EQU E3M C3B C3L'],
    R: ['JTS', 'EQT E3M E5K E5H C3B C3L'],
    G: ['JTS', 'C4V E4Z EQT'],
    B: ['JTS', ''],
  };
  const cabinets = {
    F: '双层全抽|オールスライド',
    K: '全抽＋体重秤位|体重計収納付き',
    D: '抽屉＋平开门|引出し',
    T: '平开门|開き',
    O: '开放膝位|オープン',
    C: '抽拉座凳|スライドスツール',
    float: '悬浮单抽|フロート',
  };
  const faucets = {
    V: '抽拉花洒|シャワー付',
    S: '单柄混水|シングルレバー',
    W: '双旋钮混水|ツインハンドル',
    E: '单冷龙头|単水栓',
    touch: '感应花洒|タッチレス',
    style: '高身单柄|スタイリッシュ',
    bubble: '超细气泡|ウルトラファインバブル',
    wall: '壁出抽拉花洒|壁出しシャワー',
  };
  const mirrors = {
    skin: '双 LED 护肤三面镜|スキンケア3面鏡',
    tri: 'LED 三面镜|LED 3面鏡',
    steel: '不锈钢单面镜|ステンレス1面鏡',
    one: '单面镜|1面鏡',
    two: '双面镜|2面鏡',
    heat: '加热防雾单面镜|ヒーター付1面鏡',
    trih: '加热防雾三面镜|ヒーター付3面鏡',
    vita1: '双 LED 单面镜|ビテラス1面鏡',
    vita3: '双 LED 三面镜|ビテラス3面鏡',
    wood: '木制三面镜|木製3面鏡',
    resin: '树脂三面镜|樹脂製3面鏡',
    slim: '超薄 LED 三面镜|スリムLED 3面鏡',
    std: '标准 LED 三面镜|標準LED 3面鏡',
    small: '45 cm 收纳单镜|収納付き1面鏡',
    circle: '圆镜 Ø50 cm|丸型ミラー',
    frame: '全宽框镜|フレームミラー',
    full: '满幅收纳镜|収納付きフルミラー',
  };
  const layouts = { N: '居中单盆|センター', L: '左偏单盆|左寄せ', R: '右偏单盆|右寄せ', D: '双盆|2ボール' };
  const pad = (n) => String(n).padStart(3, '0');
  const opt = (id, label, img, reason, note) => ({ id, label, img, reason, note });
  const none = opt('0', '不选配|なし');
  const yes = (label, img) => [none, opt('1', label, img)];
  const only = (ids, names, imgs = {}) => ids.map((id) => opt(id, names[id], imgs[id] || id));
  const grade = ['标准|標準', '高级|ハイグレード'];
  const noSpace = '超出可用宽度|間口不足';
  function build(input = {}, limits = {}) {
    const s = series[input.s] ? input.s : 'T',
      meta = series[s],
      groups = [],
      rows = [],
      notes = [];
    const a = { s };
    // Resolve dependencies before costing. Never retain an unavailable choice.
    function group(step, key, title, options) {
      const value = options.find((o) => !o.reason && o.id === input[key]) || options.find((o) => !o.reason);
      a[key] = value.id;
      groups.push({ step, key, title, options, value });
      return value.id;
    }
    function add(label, code, k, qty = 1, step = 2) {
      if (!Number.isFinite(k) || !code || code.includes('undefined')) throw Error([s, code, k]);
      rows.push({ label, code, price: k * 1000, qty, step });
    }
    const widths = meta[2],
      w = group(
        2,
        'w',
        '主柜宽度|間口',
        widths.map((n) =>
          opt(
            n,
            n + ' cm',
            null,
            n > (limits.width || Infinity)
              ? noSpace
              : depth(s, n) > (limits.depth || Infinity)
                ? '进深不足|奥行不足'
                : '',
          ),
        ),
      );
    const d = depth(s, w),
      liters = meta[4][widths.indexOf(w)] || meta[4][0],
      p = pad(w);
    const h = group(
      2,
      'height',
      s === 'T' ? '台面高度|カウンター高さ' : '盆沿高度|ボール高さ',
      ('TSF'.includes(s) ? [85, 80] : [s === 'E' ? 85 : s === 'B' ? 75 : 80]).map((n) => opt(n, n + ' cm')),
    );
    const H = h === 85 ? 'H' : 'L';
    const split = s === 'E' && w >= 120;
    let pos = 'N';
    if (s === 'T' || split) {
      const ids = split ? ['L', 'R', 'D'] : ['N', 'L', 'R'];
      pos = group(
        2,
        'pos',
        '台盆布局|ボール位置',
        ids.map((id) =>
          opt(
            id,
            layouts[id],
            { N: 'center', L: split ? 'vanity' : 'offset', R: split ? 'office' : 'offsetR', D: 'double' }[id],
            id === 'D' && ![150, 165, 180].includes(w)
              ? '仅 150 / 165 / 180 cm|150・165・180 cm のみ'
              : s === 'T' && id !== 'N' && ![90, 100, 120].includes(w)
                ? '仅 90 / 100 / 120 cm|90・100・120 cm のみ'
                : '',
          ),
        ),
      );
    }
    const pair = pos === 'D',
      count = pair ? 2 : 1,
      compact = s === 'T' && w <= 100 && pos === 'N';
    const mainW = split
      ? [120, 150].includes(w)
        ? 75
        : 90
      : s === 'T' && !compact
        ? { 90: 65, 100: 75, 120: 90, 135: 75, 150: 90, 165: 75, 180: 90 }[w]
        : w;
    const other = w - mainW;
    const allowed = {
      T: compact ? (w === 100 ? 'FK' : 'FKC') : mainW === 65 ? 'F' : w === 100 ? 'FKC' : 'FKCO',
      E: 'FT',
      S: 'FKDT',
      F: w === 60 ? 'FKT' : 'FKDT',
      R: 'FDT',
      G: w === 75 ? 'TD' : 'T',
      B: w === 75 ? 'TD' : 'T',
    }[s].split('');
    if (s === 'E' && (!split || [75, 90].includes(other))) allowed.push('float');
    const cab = group(
      2,
      'cab',
      '盆下柜|ボール下キャビネット',
      allowed.map((id) => opt(id, cabinets[id], s + (id === 'float' ? 'C' : id))),
    );
    if (split) {
      const ids =
        cab === 'float'
          ? ['float']
          : pair
            ? ['F', 'T']
            : [75, 90].includes(other)
              ? ['desk', 'shelves', 'F', 'T']
              : ['desk', 'shelves'];
      group(
        2,
        'second',
        '搭配柜 ' + other + ' cm|組合せ ' + other + ' cm',
        ids.map((id) =>
          opt(
            id,
            cabinets[id] || (id === 'desk' ? '开放梳妆区|オープン' : '开放层板|棚板収納'),
            cabinets[id] ? 'E' + (id === 'float' ? 'C' : id) : id,
          ),
        ),
      );
    }
    if (s === 'E' && (cab !== 'T' || a.second === 'F'))
      group(2, 'rail', '抽屉导轨|レール', [opt('W', '标准|スタンダード'), opt('G', '静音|サイレント')]);
    if (s === 'T' && !compact) {
      if (other >= 30) {
        const opts = [opt('F', '双层抽屉|2段引出し', 'tDrawer'), opt('L', '洗衣篮柜|ランドリー', 'laundry')];
        group(2, 'aux', w >= 135 ? '左柜|左キャビネット' : '搭配柜|ベースキャビネット', opts);
        if (w >= 135) group(2, 'aux2', '右柜|右キャビネット', opts);
      }
      group(2, 'ends', '两侧收口|両側の納まり', [
        opt(0, '双侧装饰板|パネル2枚', 'inset'),
        opt(1, '单侧靠墙|片側フィラー', 'tFiller'),
        opt(2, '双侧靠墙|両側フィラー', 'tFiller'),
      ]);
    }
    const door = group(
      3,
      'door',
      s === 'E' ? '台面与柜体同色|カウンター・扉同色' : '门板颜色|扉カラー',
      doors[s].flatMap((list, i) =>
        list
          ? list
              .split(' ')
              .map((id) =>
                opt(
                  id,
                  colors[id],
                  s === 'E' ? 'eFinish' + id : id,
                  '',
                  s === 'E' ? null : grade[i],
                ),
              )
          : [],
      ),
    );
    const g = Number(doors[s][1].split(' ').includes(door)),
      cost = (x) => (Array.isArray(x) ? x[g] : x);
    const handle = 'TSFRE'.includes(s)
      ? group(
          3,
          'handle',
          '拉手|取手',
          s === 'E'
            ? [opt('B', '黑色|ブラック', 'bar'), opt('N', '无拉手|取手レス', 'plain')]
            : [opt('S', '银色|シルバー', s === 'T' ? 'tHandleS' + (cab === 'C' ? 'C' : '') : 'silver'), opt('B', '黑色|ブラック', s === 'T' ? 'tHandleB' + (cab === 'C' ? 'C' : '') : 'black')],
        )
      : '';
    const palettes = {
      T: {
        A: '水晶白|クリスタルホワイト',
        J: '黄晶米色|シトリンベージュ',
        B: '海蓝|アクアマリンブルー',
        M: '琥珀棕|オニキスアンバー',
      },
      E: { W: '哑白|マットホワイト', B: '哑黑|マットブラック' },
      B: { I: '白色|ホワイト', P: '粉色|ピンク', H: '蓝灰|ブルーグレー' },
    };
    const bowl = palettes[s]
      ? group(
          3,
          'bowl',
          s === 'T' ? '石英台面|クオーツカウンター' : '台盆颜色|ボールカラー',
          Object.entries(palettes[s]).map(([id, label]) => opt(id, label, s.toLowerCase() + id)),
        )
      : 'W';
    const cold =
      group(4, 'climate', '水栓规格|地域仕様', [opt('I', '一般地区|一般地用'), opt('G', '寒冷地区|寒冷地用')]) ===
      'G';
    const taps = {
      T: ['V', 'touch'],
      E: ['V', 'touch', 'style', 'bubble'],
      R: ['V', 'touch', 'bubble'],
      S: ['wall'],
      F: ['wall'],
      G: ['V', 'S', 'W', 'E'],
      B: ['V', 'S', 'W', 'E'],
    }[s];
    const tap = group(
      4,
      'tap',
      'SFGB'.includes(s) ? '龙头已含在柜体价内|水栓込み' : pair ? '龙头 × 2|水栓 × 2' : '龙头|水栓',
      taps.map((id) =>
        opt(
          id,
          faucets[id],
          { T: id === 'V' ? 'tShower' : 'tTouch', S: 'sWall', F: 'fWall', B: 'b' + id + (w === 50 && 'SW'.includes(id) ? '50' : ''), G: 'g' + id }[s] ||
            'e' + (id === 'V' ? 'shower' : id),
          s === 'G' && cab === 'D' && id !== 'V'
            ? '抽屉款仅配花洒|引出しはシャワーのみ'
            : s === 'B' && ((id === 'E' && w !== 50) || (w === 50 && id === 'V'))
              ? '此宽度不适用|間口非対応'
              : '',
        ),
      ),
    );
    const mainCode = door + handle;
    if (s === 'T') {
      if (compact) {
        const prices = {
          75: { F: [228, 249], K: [258, 278], C: [258, 278] },
          90: { F: [258, 279], K: [285, 307], C: [285, 307] },
          100: { F: [285, 308], K: [314, 337] },
        };
        add('台盆柜套装|洗面化粧台', 'BAN' + H + p + cab + 'WN' + bowl + mainCode + 'S', cost(prices[w][cab]));
      } else {
        add(
          '台面与盆|カウンター',
          'BANB' + p + 'N' + bowl + (pos === 'N' ? '' : pos),
          { 90: 80, 100: 91, 120: 103, 135: 132, 150: 151, 165: 167, 180: 191 }[w],
        );
        const base =
          mainW === 65
            ? [120, 133]
            : mainW === 75
              ? cab === 'O'
                ? [98, 112]
                : cab === 'F'
                  ? [129, 144]
                  : [156, 170]
              : cab === 'O'
                ? w === 120
                  ? [122, 137]
                  : [114, 130]
                : cab === 'F'
                  ? [145, 160]
                  : [174, 189];
        add(
          cabinets[cab],
          cab === 'O'
            ? 'ANK' + H + pad(mainW) + (w === 120 ? 'D' : 'E') + door
            : 'ANV' + H + pad(mainW) + cab + 'WNN' + mainCode,
          cost(base),
        );
        const m = w >= 135 ? other / 2 : other;
        for (const id of m === 25 ? ['3'] : w >= 135 ? [a.aux, a.aux2] : [a.aux])
          add(
            id === 'L' ? '洗衣篮柜|ランドリー' : '抽屉柜|引出し',
            'ANB' + H + pad(m) + id + 'WNN' + mainCode,
            cost({ 25: [78, 87], 30: [51, 59], 45: [67, 75] }[m]),
          );
        if (a.ends < 2) add('装饰侧板|インセットパネル', 'AN-IC' + H + '060' + door, cost([17, 20]), 2 - a.ends);
        if (a.ends) add('墙边收口|フィラー', 'AN-HS002' + door, cost([7, 10]), a.ends);
      }
    } else if (s === 'E') {
      const finish = { T: 'TTCRC', H: 'HHCRY', R: 'BRCRR', U: 'UUCRT' }[door];
      const unit = (kind, width) => {
        const style = kind === 'T' ? 'TNN' : (kind === 'F' ? 'F' : 'C') + a.rail + 'N';
        if (!split) {
          const base = width === 75 ? { T: 124, F: 170, float: 146 } : { T: 141, F: 189, float: 165 };
          const extra = a.rail === 'G' ? (kind === 'F' ? 11 : width === 75 ? 6 : 5) : 0;
          add(
            '台面、盆与下柜|コンポセット',
            'BBDH' + p + style + bowl + finish + handle,
            base[kind] + extra + (bowl === 'B' ? 35 : 0),
          );
        } else if (kind === 'desk' || kind === 'shelves') {
          const rack = kind === 'shelves';
          add(
            rack ? '开放层板|棚板収納' : '开放梳妆区|オープン',
            'BVVH' + pad(width) + (rack ? 'A' : 'N') + 'NNNN' + door + 'N',
            { 45: 22, 75: 27, 80: 31, 90: 31 }[width] + (rack ? 33 : 0),
          );
        } else {
          const base = width === 75 ? { T: 66, F: 99, float: 73 } : { T: 77, F: 112, float: 87 };
          add(
            cabinets[kind],
            'BVDH' + pad(width) + style + 'NN' + finish.slice(1) + handle,
            base[kind] + (a.rail === 'G' && kind !== 'T' ? (kind === 'F' ? 11 : 5) : 0),
          );
        }
      };
      if (split) {
        add(
          '台面|カウンター',
          'BBVC' + w + count + finish[0] + (pair ? 'N' : pos),
          { 120: 49, 135: 51, 150: 53, 165: 55, 170: 57, 180: 57 }[w] + (pair ? 6 : 0),
        );
        add('台上盆|ベッセル型ボール', 'BVVB053' + bowl, bowl === 'W' ? 54 : 89, count);
      }
      unit(cab, mainW);
      if (split) unit(a.second, other);
      if (cab === 'float') {
        const drain = group(4, 'drain', '悬浮柜排水套件|フロート用配管', [
          opt('wall', '墙排 P 型|壁排水', 'eDrainWall'),
          opt('floor', '地排 S 型|床排水', 'eDrainFloor'),
        ]);
        add(
          '排水套件|配管キット',
          drain === 'wall' ? 'ZZBVKUPL-BV' : 'ZZH702F-BV',
          drain === 'wall' ? 5 : 30,
          count,
          4,
        );
        if (group(4, 'tray', '接水托盘|水受けトレー', yes('加配托盘|トレー')) === '1')
          add('接水托盘|水受けトレー', 'ZZZ611NCL-BV', 6, count, 4);
        notes.push('悬浮柜需核对墙体承重和排水位置。|フロートは壁の補強と排水位置を要確認。');
      }
    } else if (s === 'S' || s === 'F') {
      const table =
        s === 'S'
          ? {
              90: { F: [239, 257], K: [275, 293], D: [211, 228], T: [188, 204] },
              75: { F: [224, 239], K: [260, 275], D: [194, 210], T: [175, 191] },
            }
          : {
              90: { F: [187, 199], K: [223, 235], D: [158, 170], T: [141, 152] },
              75: { F: [171, 180], K: [207, 216], D: [142, 151], T: [128, 136] },
              60: { F: [158, 166], K: [194, 202], T: [119, 126] },
            };
      const type = { K: 'KW', F: 'FW', D: s === 'S' ? '2J' : '2W', T: 'TN' }[cab];
      add(
        '盆柜含龙头|水栓付洗面化粧台',
        (s === 'S' ? 'BSR' : 'BNF') + H + w + type + (s === 'S' ? 'SSW' : 'TCW') + mainCode + a.climate,
        cost(table[w][cab]),
      );
    } else if (s === 'R') {
      const base =
        w === 90
          ? { F: [160, 171], D: [123, 134], T: [112, 123] }
          : { F: [141, 151], D: [103, 112], T: [92, 102] };
      add(
        '一体盆柜|洗面化粧台',
        'BCML' + p + { F: 'FW', D: '2W', T: 'TN' }[cab] + 'NW' + mainCode,
        cost(base[cab]),
      );
    } else if (s === 'G') {
      const base =
        w === 75
          ? { V: [101, 105], S: [89, 91], W: [75, 77], E: [69, 72] }
          : { V: [90, 92], S: [77, 79], W: [63, 65], E: [57, 61] };
      add(
        '盆柜含龙头|水栓付洗面化粧台',
        'BGAL' + w + (cab === 'D' ? '2H' : 'TN') + 'T' + tap + 'W' + door + a.climate,
        cost(cab === 'D' ? [115, 119] : base[tap]),
      );
    } else {
      const base =
        cab === 'D'
          ? { V: 121, S: 107, W: 94 }
          : { 75: { V: 107, S: 94, W: 79 }, 60: { V: 89, S: 75, W: 62 }, 50: { S: 67, W: 53, E: 45 } }[w];
      add(
        '陶瓷盆柜含龙头|水栓付陶器洗面台',
        'BTSL' + w + (cab === 'D' ? '2' : 'T') + tap + bowl + 'JTS' + a.climate,
        base[tap],
      );
    }
    if ('TER'.includes(s)) {
      const rates = {
        T: { V: [38, 38], touch: [133, 133] },
        E: { V: [44, 46], touch: [156, 165], style: [67, 67], bubble: [61, 63] },
        R: { V: [59, 61], touch: [242, 259], bubble: [90, 92] },
      };
      const code = {
        V: s === 'T' ? 'ZZK37531EJ' + (cold ? 'K' : '') + 'CL' : 'ZZKM8001' + (cold ? 'Z' : '') + 'TFECCL',
        touch: 'ZZFSL150D' + (cold ? 'Z' : '') + 'AEFCL',
        style: 'ZZMSL190DETCL',
        bubble: 'ZZWU100M' + (cold ? 'K' : 'N') + 'C02',
      };
      add(faucets[tap], code[tap] + { T: '-BA', E: '-BV', R: '-BM' }[s], rates[s][tap][Number(cold)], count, 4);
    }
    function mirror(id, code, k, qty = 1) {
      add(mirrors[id], code, k, qty, 5);
    }
    function pickMirror(ids, imgs) {
      return group(5, 'mirror', '镜柜与镜面|ミラー', only(ids, mirrors, imgs));
    }
    if (s === 'T') {
      const large = w >= 135,
        joint = w === 120 && pos !== 'N';
      const id = pickMirror(large ? ['vita3'] : ['wood', 'vita1', ...(w === 75 ? [] : ['vita3']), 'resin']);
      const under =
        group(5, 'under', '镜下板|アンダーミラーパネル', [opt('1', '镜面延伸|ミラータイプ', 'under'), none]) ===
        '1';
      const mirrorHeight =
        id === 'vita1' && under
          ? group(5, 'mirrorHeight', '镜下板高度|アンダーミラー高さ', [opt('H', '25 cm'), opt('L', '15 cm')])
          : 'H';
      if (large) {
        const [front, back, low] = {
          135: [153, 37, 27],
          150: [164, 42, 29],
          165: [174, 48, 31],
          180: [184, 54, 33],
        }[w];
        mirror(id, 'M-' + w + '3ANW-A', front);
        add('镜柜收纳部|収納側', 'M-' + w + '3ANW-B', back, 1, 5);
        if (under) add('镜下板|アンダーミラー', 'M-' + w + 'UANHM', low, 1, 5);
      } else if (joint && id !== 'resin') {
        mirror(
          id,
          { vita1: 'M-0901ANFA', vita3: 'M-0903ANW', wood: 'M-0903ANL' }[id],
          { vita1: 126, vita3: 133, wood: 112 }[id],
        );
        add('调宽镜|間口調整ミラー', 'M-0301ANS-' + (pos === 'L' ? 'R' : 'L'), 37, 1, 5);
        if (under) add('镜下板|アンダーミラー', 'M-120UAN' + mirrorHeight + 'M', 25, 1, 5);
      } else {
        const [wood, vita1, vita3, resin, delta] = {
          75: [122, 135, null, 77, 19],
          90: [133, 147, 154, 87, 21],
          100: [161, 177, 182, 113, 23],
          120: [178, 195, 199, 130, 25],
        }[w];
        const code = { wood: '3ANL', vita1: '1ANF', vita3: '3ANW', resin: '3ANPA' }[id];
        const suffix = under && id !== 'resin' ? mirrorHeight + 'M' : '';
        mirror(
          id,
          'M-' + p + code + suffix + (id === 'vita1' ? 'A' : ''),
          { wood, vita1, vita3, resin }[id] - (under || id === 'resin' ? 0 : delta),
        );
        if (under && id === 'resin') add('镜下板|アンダーミラー', 'M-' + p + 'UANMM', w === 75 ? 21 : delta, 1, 5);
      }
    } else if (s === 'E' || s === 'R') {
      const el = s === 'E';
      const id = el
        ? pickMirror(['slim', 'circle', 'small', 'full', 'frame'])
        : pickMirror(['std', 'slim', 'small'], { std: 'rStd', slim: 'rSlim', small: 'rSmall' });
      const tint = ['full', 'small', 'frame'].includes(id)
        ? group(
            5,
            'tint',
            '镜框饰面|ミラーカラー',
            [el ? door : 'T', 'T', 'H', 'R', 'U']
              .filter((v, i, x) => x.indexOf(v) === i)
              .map((v) => opt(v, colors[v], (el ? 'eTint' : 'rTint') + v)),
          )
        : '';
      if (el) {
        if (id === 'frame')
          mirror(
            id,
            'M-' + p + 'WBV' + tint + 'NN',
            { 75: 170, 90: 180, 120: 200, 135: 210, 150: 220, 165: 230, 170: 240, 180: 240 }[w],
          );
        if (id === 'circle') mirror(id, 'M-0501BVMNN', 22, count);
        if (id === 'small') mirror(id, 'M-0451BV' + tint + 'NN', 73, count);
        for (const n of split ? [mainW, other] : [w]) {
          if (id === 'full') mirror(id, 'M-' + pad(n) + 'MBV' + tint + 'NN', n === 90 ? 132 : n === 45 ? 88 : 126);
        }
        if (id === 'slim')
          for (const n of pair ? [mainW, other] : [mainW]) mirror(id, 'M-' + pad(n) + '3BVP', n === 90 ? 110 : 99);
      } else if (id === 'small') mirror(id, 'M-0451CM' + tint + 'NN', 99);
      else
        mirror(
          id,
          'M-' + p + '3CM' + (id === 'std' ? 'S' : 'P'),
          id === 'std' ? (w === 90 ? 136 : 111) : w === 90 ? 171 : 143,
        );
      if (id !== 'std') {
        const front = ['circle', 'small'].includes(id) && (!split || [75, 90].includes(other));
        const opts = [none, opt('U', '磁吸下背板|MG 下パネル')];
        if (front) opts.push(opt('A', '磁吸整背板|MG フロント'));
        if (el && id !== 'slim') opts.push(opt('R', '磁吸下背板 41.8 cm|MG 41.8 cm'));
        if (!el && id === 'slim') opts.push(opt('plastic', '树脂下背板|樹脂パネル'));
        const panel = group(5, 'panel', '镜下背板|パネル', opts);
        if (panel === 'plastic') add('树脂下背板|樹脂パネル', 'M-' + p + 'UCMP', w === 90 ? 10 : 9, 1, 5);
        else if (panel !== '0') {
          const finish = group(
            5,
            'mg',
            '磁吸板颜色|MGカラー',
            Object.entries({ A: colors.T, W: colors.H, C: '混凝土|コンクリート', M: '砂浆灰|モルタル' }).map(
              ([k, v]) => opt(k, v, s + 'Mg' + (panel === 'A' ? 'Front' : 'Under') + k),
            ),
          );
          const parts = panel === 'A' && split ? [mainW, other] : [w];
          for (const n of parts) {
            const k = el
              ? panel === 'A'
                ? n === 90
                  ? 42
                  : 38
                : { 75: 20, 90: 22, 120: 25, 135: 26, 150: 27, 165: 28, 170: 29, 180: 29 }[n] +
                  (panel === 'R' ? 5 : 0)
              : panel === 'A'
                ? n === 90
                  ? 64
                  : 61
                : n === 90
                  ? 31
                  : 28;
            add('磁吸背板|MGパネル', 'M-' + pad(n) + panel + (el ? 'BVM' : 'CMM') + finish + 'N', k, 1, 5);
          }
          add(
            '背板安装包|取付キット',
            'ZZXFN' + { A: 'I', M: 'H', C: 'U', W: 'U' }[finish] + (el ? '-V' : '-M'),
            el ? 13 : 9,
            parts.length,
            5,
          );
        }
      }
      if (
        ['circle', 'small', 'frame'].includes(id) &&
        group(5, 'light', '镜前灯|照明', yes('加配壁灯|照明付き', 'lamp')) === '1'
      )
        add(
          '镜前灯|照明',
          'ZZLGB81438-' + (el ? 'BV' : 'BM'),
          el ? 50 : 76,
          pair || (id === 'frame' && split) ? 2 : 1,
          5,
        );
    } else if (s === 'S' || s === 'F') {
      if (s === 'S') {
        const id = pickMirror(['tri', 'skin', 'steel'], { tri: 'sTriple', skin: 'sSkin', steel: 'stainless' });
        if (id === 'steel')
          notes.push(
            'S 单面镜按 P.56 规格表采用 SRSC。部分实景页标作 SRKC，订货前请核对。|1面鏡はP.56のSRSCを採用。実例にSRKC表記もあるため発注前にご確認ください。',
          );
        mirror(
          id,
          'M-' + w + { tri: '3SRNE', skin: '3SRNW', steel: '1SRSC' }[id],
          (w === 90 ? { tri: 118, skin: 171, steel: 105 } : { tri: 99, skin: 149, steel: 91 })[id],
        );
      } else {
        const id = pickMirror(w === 60 ? ['two', 'one'] : w === 75 ? ['tri', 'skin', 'one'] : ['tri', 'skin'], {
          tri: 'fTriple',
          skin: 'fSkin',
          one: w === 60 ? 'f60' : 'fSingle',
          two: 'fTwo',
        });
        mirror(
          id,
          'M-' + w + { tri: '3NFNE', skin: '3NFNW', one: '1NFNC', two: '2NFNC' }[id],
          (w === 90 ? { tri: 118, skin: 171 } : w === 75 ? { tri: 99, skin: 149, one: 67 } : { two: 84, one: 62 })[
            id
          ],
        );
      }
    } else {
      const ga = s === 'G';
      const id = pickMirror(w === 50 ? ['one'] : w === 60 ? ['one', 'heat'] : ['one', 'heat', 'trih'], {
        one: ga ? 'gSingle' : w === 50 ? 'b50' : 'bSingle',
        heat: ga ? 'gSingle' : 'bSingle',
        trih: ga ? 'gTriple' : 'bTriple',
      });
      if (ga) group(5, 'mh', '含镜总高|全高', [opt('H', '185 cm'), opt('L', '180 cm')]);
      const k = ga ? (w === 75 ? [50, 53, 87] : [48, 52]) : w === 75 ? [62, 67, 91] : w === 60 ? [54, 58] : [53];
      mirror(
        id,
        w === 50
          ? 'M-501CTSN'
          : 'M-' +
              (ga ? a.mh : 'H') +
              w +
              (id === 'trih' ? 3 : 1) +
              (ga ? 'GA' : 'TS') +
              'E' +
              (id === 'one' ? 'N' : 'H'),
        k[['one', 'heat', 'trih'].indexOf(id)],
      );
    }
    if (s === 'E') {
      if (group(6, 'towel', '毛巾杆|タオル掛け', yes('黑色毛巾杆|タオル掛け', 'eTowel')) === '1')
        add('毛巾杆|タオル掛け', 'ZKHCBB-BV', 5, 1, 6);
      if (group(6, 'seal', '台盆密封胶|シーリング剤', yes('同色推荐胶|推奨色')) === '1')
        add('密封胶|シーリング剤', 'BV-BC' + (bowl === 'W' ? 'H' : 'U'), 5, 1, 6);
    } else {
      const wall = {
        T: { 75: [40, 48], 90: [50, 56], 100: [53, 62], 120: [62, 71] },
        S: { 90: [40, 48], 75: [32, 40] },
        F: { 60: [28, 32], 75: [29, 33], 90: [31, 34] },
        R: { 75: [40, 44], 90: [41, 46] },
        G: { 60: [27, 29], 75: [28, 30] },
        B: { 50: 26, 60: 27, 75: 29 },
      }[s][w];
      const prefix = { T: 'AN', S: 'SR', F: 'NF', R: 'CM', G: 'GA', B: 'TS' }[s];
      if (wall && group(6, 'wall', '主柜上方|上部収納', yes('同宽吊柜|ウォールキャビネット')) === '1')
        add('吊柜|ウォールキャビネット', prefix + 'WH' + (s === 'T' ? p : w) + door, cost(wall), 1, 6);
      const widths = s === 'B' ? [25, 15] : [45, 30, 25, 15];
      const short = 'SF'.includes(s);
      const storage = group(6, 'storage', '侧边收纳|周辺収納', [
        none,
        opt(
          'tall',
          '上下侧柜组合|上下台セット',
          'tall' + s,
          w === 50 ? '50 cm 无法加侧柜|50 cm 非対応' : w + 15 > (limits.width || Infinity) ? noSpace : '',
        ),
        ...(short
          ? [
              opt(
                'side',
                '矮侧柜|サイドキャビネット',
                'side' + s,
                w + 15 > (limits.width || Infinity) ? noSpace : '',
              ),
            ]
          : []),
      ]);
      if (storage !== '0') {
        const m = group(
          6,
          'side',
          '侧柜宽度|収納幅',
          widths.map((n) => opt(n, n + ' cm', null, w + n > (limits.width || Infinity) ? noSpace : '')),
        );
        const i = widths.indexOf(m),
          r = group(6, 'swing', '开向与布置|開き勝手', [opt('R', '右开|右開き'), opt('L', '左开|左開き')]);
        const num = s === 'T' ? pad(m) : m,
          tall = storage === 'tall',
          stem = prefix + ('GB'.includes(s) || !tall ? 'S' : 'T');
        const lower = {
          T: [
            [89, 97],
            [84, 92],
            [83, 89],
            [51, 57],
          ],
          S: [
            [86, 95],
            [79, 89],
            [77, 85],
            [43, 51],
          ],
          F: [
            [63, 68],
            [59, 64],
            [56, 61],
            [39, 42],
          ],
          R: [
            [85, 92],
            [79, 87],
            [76, 82],
            [52, 57],
          ],
          G: [
            [76, 78],
            [69, 72],
            [67, 69],
            [39, 41],
          ],
          B: [67, 38],
        };
        const low = tall
          ? lower[s]
          : s === 'S'
            ? [
                [91, 100],
                [85, 94],
                [83, 90],
                [49, 56],
              ]
            : [
                [68, 73],
                [64, 69],
                [62, 65],
                [43, 48],
              ];
        const lowerCode =
          stem +
          'C' +
          num +
          (s === 'B' ? '' : H) +
          (m === 15 ? 'KN' : 'TS'.includes(s) ? 'BW' : 'BH') +
          mainCode +
          (m === 15 ? r : '');
        add(tall ? '侧下柜|下台' : '矮侧柜|サイド', lowerCode, cost(low[i]), 1, 6);
        if (tall) {
          const upper = {
            T: [
              [60, 67],
              [54, 62],
              [53, 59],
              [46, 53],
            ],
            S: [
              [53, 62],
              [49, 57],
              [46, 54],
              [40, 48],
            ],
            F: [
              [49, 54],
              [45, 50],
              [42, 46],
              [40, 43],
            ],
            R: [
              [66, 73],
              [61, 67],
              [57, 62],
              [53, 59],
            ],
            G: [[56, 59], [42, 44], 32, 30],
            B: [31, 30],
          };
          const trim = 'GB'.includes(s) && m <= 25 ? '' : door + ('SFR'.includes(s) && m >= 30 ? handle : '');
          const sideMirror =
            s === 'S' &&
            m >= 30 &&
            group(6, 'sideMirror', '侧柜门|トール上台', [
              opt('door', '同色门板|扉タイプ'),
              opt('mirror', '全身镜门|ミラータイプ', 'tallMirror'),
            ]) === 'mirror';
          if (sideMirror) add('侧上柜全身镜门|上台ミラー', 'SRTB' + num + 'M' + r, m === 45 ? 65 : 62, 1, 6);
          else add('侧上柜|上台', stem + 'B' + num + trim + r, cost(upper[s][i]), 1, 6);
          const top = {
            T: [
              [33, 39],
              [30, 36],
              [29, 34],
              [28, 33],
            ],
            S: [
              [28, 36],
              [26, 33],
              [25, 30],
              [22, 29],
            ],
            F: [
              [26, 29],
              [23, 27],
              [21, 25],
              [20, 22],
            ],
            R: [
              [34, 40],
              [31, 36],
              [29, 32],
              [27, 31],
            ],
            G: [
              [23, 27],
              [21, 23],
              [20, 22],
              [19, 21],
            ],
            B: [20, 19],
          };
          if (group(6, 'top', '侧柜上方|側部上方', yes('加配顶柜|上置き')) === '1')
            add('侧顶柜|上置き', stem + 'A' + num + door + (s === 'T' ? '' : handle) + r, cost(top[s][i]), 1, 6);
        }
      }
      if (s === 'T' && group(6, 'towel', '毛巾杆|タオル掛け', yes('同色毛巾杆|タオル掛け', handle === 'B' ? 'towelB' : 'towel')) === '1')
        add('毛巾杆|タオル掛け', 'AN-ZKHTE' + handle, 4, 1, 6);
      if (short && cab === 'F' && group(6, 'pipe', '配管遮挡|配管カバー', yes('加配盖板|カバー')) === '1')
        add('管路盖板|配管カバー', prefix + '-HC' + w, { 60: 7, 75: 9, 90: 10 }[w], 1, 6);
    }
    if (a.side && a.storage === 'side')
      notes.push('矮侧柜的台面材质与进深和主柜不同。|サイド天板とボールは材質・奥行が異なります。');
    const total = rows.reduce((v, x) => v + x.price * x.qty, 0);
    const span = w + (a.side || 0);
    // Height of the main unit only. Free-position mirrors need site measurements.
    const mirrorTop = {
      S: h + 110,
      F: h + 110,
      G: a.mh === 'L' ? 180 : 185,
      B: w === 50 ? 180 : 181.5,
      T: a.under === '1' ? h + 110 - (a.mirrorHeight === 'L' ? 10 : 0) : null,
      R: a.mirror === 'std' || (a.mirror === 'slim' && a.panel !== '0') ? 190 : null,
    }[s];
    // Use installed heights (P.77, 82). Installed totals differ from the sum of the individual dimensions.
    const overall = a.wall !== '1' ? mirrorTop : !mirrorTop ? null : s === 'B' ? (w === 50 ? null : 226.5) : mirrorTop + 40;
    return { a, groups, rows, notes, total, span, d, h, liters, count, mainW, other, overall };
  }
  const plans = [
    ['milk', '奶白梣木 · 双层抽屉|ミルクアッシュ', 23, 364, { s: 'T', w: 75, mirror: 'resin' }],
    [
      'ice',
      '蓝灰 · 左偏盆|ブルーグレー・左寄せ',
      23,
      486,
      { s: 'T', w: 90, door: 'CYW', pos: 'L', mirror: 'resin' },
    ],
    [
      'tea',
      '樱桃木 · 开放膝位|チェリー・オープン',
      21,
      724,
      { s: 'T', w: 165, cab: 'O', aux2: 'L', bowl: 'J', handle: 'B', door: 'C3B' },
    ],
    ['white', '白石纹 · 感应龙头|ホワイトストーン', 33, 379, { s: 'E', w: 75, door: 'U', tap: 'touch', cab: 'T' }],
    [
      'dark',
      '炭黑 · 悬浮圆镜|チャコール・フロート',
      33,
      399,
      {
        s: 'E',
        w: 90,
        cab: 'float',
        door: 'R',
        bowl: 'B',
        tap: 'style',
        mirror: 'circle',
        panel: 'A',
        mg: 'W',
        light: '1',
      },
    ],
    [
      'vanity',
      '圆镜与梳妆区|丸型ミラー',
      41,
      343,
      { s: 'E', w: 135, door: 'U', cab: 'T', tap: 'style', mirror: 'circle', light: '1' },
    ],
    [
      'pair',
      '胡桃木 · 双人双盆|ウォールナット・2ボール',
      41,
      635,
      { s: 'E', w: 150, door: 'H', pos: 'D', cab: 'T', second: 'T', mirror: 'small', panel: 'A', mg: 'M' },
    ],
    [
      'office',
      '橡木 · 右偏盆|オーク・右寄せ',
      41,
      378,
      { s: 'E', w: 180, cab: 'T', pos: 'R', mirror: 'small', panel: 'U', mg: 'M' },
    ],
    ['rose', '玫瑰粉 · 三面镜|スムースロゼ', 54, 293, { s: 'S', w: 75, cab: 'D', door: 'EQU' }],
    ['cherry', '护肤三面镜|スキンケア3面鏡', 54, 373, { s: 'S', w: 75, door: 'C3B', mirror: 'skin' }],
    ['basic', '纯白 · 双开门|モノホワイト', 64, 259, { s: 'F', w: 90, cab: 'T' }],
    [
      'mint',
      '薄荷绿 · 体重秤位|ミントグリーン',
      64,
      406,
      { s: 'F', w: 90, cab: 'K', door: 'EQS', mirror: 'skin' },
    ],
    [
      'wide',
      '玫瑰粉 · 侧柜与吊柜|サイド収納',
      65,
      341,
      { s: 'F', w: 75, cab: 'T', door: 'EQU', wall: '1', storage: 'side', side: 45 },
    ],
    [
      'grey',
      '炭灰 · 微气泡|チャコール・微細気泡',
      70,
      421,
      { s: 'R', w: 75, door: 'E5H', handle: 'B', tap: 'bubble', mirror: 'slim', panel: 'U', mg: 'W' },
    ],
    ['ash', '奶白梣木 · 感应龙头|ミルクアッシュ', 70, 549, { s: 'R', w: 90, door: 'E3M', tap: 'touch' }],
    ['tiny', '浅进深 · 低镜柜|ロータイプ', 77, 138, { s: 'G', w: 60, mh: 'L' }],
    [
      'natural',
      '自然木 · 防雾镜|ナチュラルウッド',
      76,
      206,
      { s: 'G', w: 75, cab: 'D', mirror: 'trih', door: 'C4V' },
    ],
    ['pink', '粉色陶瓷 · 单冷|ピンク・単水栓', 81, 98, { s: 'B', w: 50, tap: 'E', bowl: 'P' }],
    [
      'blue',
      '蓝灰陶瓷 · 侧边收纳|ブルーグレー・収納',
      82,
      316,
      { s: 'B', w: 75, bowl: 'H', storage: 'tall', side: 25, wall: '1', top: '1' },
    ],
  ];
  return { series, depth, build, plans };
})();
if (typeof module !== 'undefined') module.exports = Vanity;
