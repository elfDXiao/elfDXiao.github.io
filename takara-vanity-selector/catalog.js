// Takara Standard 2026.9 • all references are printed pages (PDF index + 1).
// Amounts in the tables are JPY. A price vector follows the door groups in print order.
const Washstand = (() => {
  const series = [
    'ELEENA|エリーナ',
    'Famile|ファミーユ',
    'Ondine|オンディーヌ',
    'Rejust|リジャスト',
    'Rejust Craft Essence|リジャスト クラフトエッセンス',
    'Wit|ウィット',
    '紧凑型洗手台|コンパクト手洗い',
    '无障碍洗面台|ライフサポート洗面',
  ];
  const ranges = ['75–165', '60–165', '60 / 75', '75–150', '75–165', '60 / 75', '60–135', '75'];
  const item = (name, img = '', price = 0, code = '') => ({ name, img, price, code });
  const colors = (text) =>
    text
      .trim()
      .split(/\s+/)
      .map((s) => {
        const [code, zh, jp] = s.split('/');
        return item(zh + '|' + jp, 'd' + code, 0, code);
      });
  const rejust =
    colors(`APG/哑光米色/マットベージュ APT/哑光灰米/マットグレージュ APU/哑光深灰/マットダークグレー APヤ/安杰洛素色/アンジェロプレーン APネ/炭灰/ディープグレー APヨ/砂黑/サンドブラック APレ/白木/ホワイトウッド APL/浅橡木/タンドルオークペール APX/灰米柚木/チークグレージュ AP3/浅色橡木/マスターオークライト APJ/天然山核桃/ヒッコリーナチュラル APヒ/中调山核桃/ヒッコリーミディアム APヘ/中深木色/ウッドミディアムダーク APチ/烟熏榆木/スモーキーエルム APテ/深棕橡木/オークダークブラウン APA/纯白/プレーンホワイト APF/原木色/ナチュラル API/中木色/ミディアム APE/白色/ホワイト
 AHE/自然象牙白/ナチュラルアイボリー AHJ/樱桃木/チェリー AHG/浅灰米/ライトグレージュ AHH/深木色/ダーク AHK/光泽木纹/ラスターフィール ABR/白色/ホワイト ABZ/陶土橙/オレンジテラコッタ ABA/雾绿/くすみグリーン
 AGL/浅木色/ライト AYW/浅白木/ライトホワイト AYU/中棕/ミディアムブラウン AYD/深棕/ダークブラウン ASS/超白/スーパーホワイト AFS/白色/ホワイト AGK/酒红/ワインレッド`);
  const doors = [
    colors(
      'E1T/灰调七叶树/グレイッシュマロニエ E1E/竖纹木/バーティカルウッド E1P/玫瑰石/ストーンロゼ EJD/大理石白/ドラマチックホワイト EJG/复古铁灰/ビンテージアイアン EJC/深水泥灰/コンクリートダーク EXB/深玫瑰木/ローズウッドダーク EXW/白玫瑰木/ローズウッドホワイト ECV/丝木米色/シルキーウッドベージュ EPW/珍珠白/パールホワイト EMT/哑光米色/マットベージュ EMQ/哑光黑/マットブラック',
    ),
    colors(
      'YZW/白梣木/ホワイトアッシュ YZV/灰米梣木/グレージュアッシュ YIU/栗木/チェスナットミディアム YMT/哑光米色/マットベージュ YSW/白色/ホワイト YSI/花纹象牙白/フローラルアイボリー YSF/浅灰/ライトグレー YSJ/蓝绿/ブルーグリーン',
    ),
    colors(
      'UEU/中调木纹/ウッディーミディアム UEW/白木纹/ウッディーホワイト USB/棕色/ブラウン USF/浅灰/ライトグレー UST/米色/ベージュ USP/粉色/ピュアピンク USW/白色/ホワイト',
    ),
    rejust,
    colors('CH/石墨灰/グラファイトグレー PG/卵石灰/ペブルグレー VI/维琴察橡木/ヴィチェンツァオーク'),
    [4, 6, 7, 8, 12, 13, 15, 16, 18, 19, 21, 22, 23, 27, 28, 29, 30, 31, 32, 33].map((i) => {
      const code = 'B' + rejust[i].code.slice(1);
      return { ...rejust[i], code, img: 'd' + code };
    }),
    colors(
      'PBV/白色/ホワイト PヒV/山核桃木/ヒッコリーミディアム PネV/深灰/ディープグレー PキV/深胡桃/ウォルナットダーク',
    ),
    [item('纯白挡板|スーパーホワイト', 'life', 0, 'QSW')],
  ];
  doors.forEach((list, s) =>
    list.forEach(
      (d, i) =>
        (d.group = [[6, 12], [4, 8], [2, 7], [19, 27, 34], [3], [9, 13, 20], [4], [1]][s].findIndex(
          (end) => i < end,
        )),
    ),
  );
  const handles = (s, i) => {
    if (s === 0)
      return ['银色|シルバー', '黑色|ブラック', '古铜|ブロンズ'].map((n, j) =>
        item(n, 'he' + j, 0, 'HKG'[j]),
      );
    if (s === 1) {
      const j = [0, 1, 2, 1, 0, 1, 1, 2][i];
      return [item(['白色|ホワイト', '暖银|ウォームシルバー', '炭灰|チャコール'][j], 'hf' + j, 0, 'WHC'[j])];
    }
    if (s !== 3 && s !== 5) return [];
    return [[0, 1, 2, 3], [4, 2, 3], [5]][doors[s][i].group].map((j) =>
      item(
        [
          '银色槽拉手|レール・シルバー',
          '黑色槽拉手|レール・ブラック',
          '银色把手|ハンドル・シルバー',
          '黑色把手|ハンドル・ブラック',
          '银色槽拉手|レール・シルバー',
          '银色把手|ハンドル・シルバー',
        ][j],
        'hr' + [0, 1, 2, 3, 0, 2][j],
        0,
        'EFCDBL'[j],
      ),
    );
  };
  const mel = [
    '天然山核桃|ヒッコリーナチュラル',
    '烟熏榆木|スモーキーエルム',
    '深灰|ディープグレー',
    '砂黑|サンドブラック',
    '白色|ホワイト',
  ].map((n, i) => item(n, 'mel' + i, 0, ['J', 'チ', 'ネ', 'ヨ', 'PB-'][i]));
  const quartz = [
    '白陶|ホワイトクレイ',
    '雪白|ブランソルベ',
    '浅皂灰|グリスサボン',
    '协奏灰|グレイコンチェルト',
    '沙雾|サンディヘイズ',
    '雾黑|ミスティブラック',
  ].map((n, i) => item(n, 'q' + i, 0, 'トHスオサテ'[i]));
  const high = '高背一体盆|ハイバック',
    flat = '平台一体盆|フラット',
    vessel = '台上盆|ベッセルボウル',
    deck = '台装龙头珐琅盆|デッキ水栓',
    drawer = '双层抽屉|2段スライド',
    mix = '门扇带抽屉|扉・引出し付',
    swing = '平开门|扉タイプ';
  const types = [
    [
      [high, 'ehi'],
      [flat, 'eflat'],
      ['石英石 · 宽盆|クォーツ・ワイド', 'wide'],
      ['石英石 · 方盆|クォーツ・スクエア', 'square'],
      ['偏置一体盆|片寄せ・人造大理石', 'eflat'],
      ['偏置石英石方盆|片寄せ・クォーツ', 'square'],
      ['石英石双盆|ツイン・クォーツ', 'photo4'],
    ],
    [
      [high, 'high'],
      [flat, 'flat'],
      [vessel, 'vessel'],
    ],
    [
      ['高背珐琅盆|ハイバック', 'ohi'],
      [deck, 'deck'],
    ],
    [
      [high, 'high'],
      [flat, 'flat'],
    ],
    [[vessel, 'vessel']],
    [
      [flat, 'wflat'],
      [deck, 'deck'],
    ],
    [
      ['带柜式|キャビネット', 'cab14'],
      ['壁挂台面|カウンター', 'cab15'],
    ],
    [['坐姿使用 · 人造石盆|車イス対応・人造大理石', 'photo71']],
  ];
  const widths = [
    [75, 90, 100, 120, 135, 150, 165],
    [60, 75, 90, 100, 120, 135, 150, 165],
    [60, 75],
    [75, 90, 100, 120, 135, 150],
    [75, 90, 100, 120, 135, 150, 165],
    [60, 75],
    [60, 75, 90, 135],
    [75],
  ];
  // ELEENA P105. The 90 cm square and wide bowls have distinct prices.
  const E = {
    75: [[212500, 188500], [196500, 172500], null, [270000, 246000]],
    90: [
      [229500, 202500],
      [213500, 186500],
      [296000, 269000],
      [294000, 267000],
    ],
    100: [
      [249100, 219100],
      [233100, 203100],
      [332000, 302000],
    ],
    120: [[308700, 275700], [292700, 259700], [398000, 365000], null, [294100, 257100], [395100, 358100]],
    135: [[329300, 293300], [313300, 277300], [425000, 389000], null, [303700, 265200], [411100, 372600]],
    150: [
      [350900, 311900],
      [334900, 295900],
      [453000, 414000],
      null,
      [321300, 279800],
      [435100, 393600],
      [530000, 482000],
    ],
    165: [
      [373500, 331500],
      [357500, 315500],
      [504000, 462000],
      null,
      [331900, 288900],
      [474100, 431100],
      [576000, 525000],
    ],
  };
  // Famile P121–122. Pairs within a style are slide / hinged with drawers.
  const F = {
    60: [[[119000, 107000]]],
    75: [
      [
        [131300, 119300],
        [127300, 115300],
      ],
      [
        [132000, 120000],
        [128000, 116000],
      ],
      [
        [172000, 160000],
        [168000, 156000],
      ],
    ],
    90: [
      [
        [151000, 138000],
        [147000, 134000],
      ],
      [
        [151500, 138500],
        [147500, 134500],
      ],
      [
        [191500, 178500],
        [187500, 174500],
      ],
    ],
    100: [
      [
        [163300, 149800],
        [159300, 145800],
      ],
      [
        [167500, 155500],
        [163500, 151500],
      ],
      [
        [201000, 189000],
        [197000, 185000],
      ],
    ],
    120: [
      [
        [201800, 180800],
        [171800, 150800],
      ],
      [
        [173000, 161000],
        [169000, 157000],
      ],
      [
        [206000, 194000],
        [202000, 190000],
      ],
    ],
    135: [
      null,
      [
        [178500, 166500],
        [174500, 162500],
      ],
      [
        [211000, 199000],
        [207000, 195000],
      ],
    ],
    150: [
      null,
      [
        [198000, 185000],
        [194000, 181000],
      ],
      [
        [230500, 217500],
        [226500, 213500],
      ],
    ],
    165: [
      null,
      [
        [203500, 190500],
        [199500, 186500],
      ],
      [
        [235500, 222500],
        [231500, 218500],
      ],
    ],
  };
  // Rejust P139–140: flat counters are priced separately.
  const R = {
    75: [
      36000,
      [
        [105400, 101400, 99400],
        [90400, 84400, 82400],
      ],
      [
        [70100, 66100, 64100],
        [55100, 49100, 47100],
      ],
    ],
    90: [
      40000,
      [
        [112900, 108400, 106100],
        [99900, 92400, 89600],
      ],
      [
        [73400, 68900, 66600],
        [60400, 52900, 50100],
      ],
    ],
    100: [
      60000,
      [
        [144900, 139900, 137300],
        [126400, 118400, 115300],
      ],
      [
        [85200, 80200, 77600],
        [66700, 58700, 55600],
      ],
    ],
    120: [
      64000,
      [
        [172900, 164900, 160400],
        [132900, 124400, 121000],
      ],
      [
        [109000, 101000, 96500],
        [69000, 60500, 57100],
      ],
    ],
    135: [
      68000,
      null,
      [
        [114800, 106300, 101500],
        [78800, 68800, 64600],
      ],
    ],
    150: [
      72000,
      null,
      [
        [143100, 131600, 124900],
        [82100, 70600, 65600],
      ],
    ],
  };
  const O = {
    75: [
      [
        [101000, 94000],
        [91200, 84200],
        [81600, 74600],
      ],
      [
        [73200, 66200],
        [63400, 56400],
        [51400, 44400],
        [47900, 40900],
      ],
    ],
    60: [null, [[64800, 57800], null, [48800, 41800], [45300, 38300]]],
  };
  const W = {
    75: [
      [
        [59300, 55300, 53300],
        [51300, 47300, 45300],
      ],
      [
        [50800, 46800, 44800],
        [42800, 38800, 36800],
        [40300, 36300, 34300],
      ],
    ],
    60: [
      [null, [48000, 44500, 42800]],
      [null, [39900, 36400, 34700], [37400, 34400, 32700]],
    ],
  };
  function bases(s, k, w) {
    if (s === 7) return w === 75 ? [{ ...item('木制下柜|木製下台', 'life'), id: 0, prices: [81200] }] : [];
    const prices = [
      [E[w]?.[k]],
      F[w]?.[k],
      O[w]?.[k],
      R[w]?.[k + 1],
      [[[140500, 147500, 164500, 195500, 221500, 228500, 235500][widths[4].indexOf(w)]]],
      W[w]?.[k],
      [
        [
          [
            [46500, 51500, null, 66500],
            [23000, 26000, 29500, 43000],
          ][k]?.[widths[6].indexOf(w)],
        ],
      ],
    ][s];
    const normal = '平开门 · 洗面龙头|扉・洗面水栓',
      spray = '平开门 · 洗发龙头|扉・洗髪用';
    const offset = (s === 0 && [4, 5].includes(k)) || (s === 1 && k > 0 && w >= 100) || (s === 4 && w >= 120);
    const names = [
      [drawer],
      [drawer, mix],
      [drawer, mix, k ? spray : swing, normal],
      [drawer, mix],
      ['开放式|オープン'],
      [mix, k ? spray : swing, normal],
      [types[s][k][0]],
    ][s];
    const ids = [
      [offset ? 1 : k === 6 ? 2 : 0],
      [3, 4],
      [5, 6, 7, 7],
      [8, 9],
      [offset ? 11 : 10],
      [12, 13, 13],
      [14 + k],
    ][s];
    return (prices || [])
      .map((p, i) => (p?.[0] ? { ...item(names[i], 'cab' + ids[i]), id: i, prices: p, offset } : null))
      .filter(Boolean);
  }
  const taps = [
    'KM8207TETK',
    'K37610EJ-3TKN',
    'K37610J-2TKN',
    'KM8017TK',
    'EK370E-TN',
    'K47531EJ-MDP-2TN',
    'K47532EJ-RJ-2TN',
    'K37532E6J-RJ-TN',
    null,
    null,
    null,
    null,
    'TKM7014',
    'TKM66A',
    'FSL140KAUTK',
    'FSL140KUTK',
    'FSL140KATK',
    'FSL140KTK',
    'KXS370GE-2TN',
    'KXS37G-T',
    'KXS370WE-2TN',
    'KXS37W-T',
    'Y5075H-2T-WB',
    'Y5075H-2T-DJP-WB',
    'E1700L3TK',
    'K475NJVZ-2T1-WB',
  ].map((code, i) => {
    const desc =
      i === 14
        ? '感应微气泡|タッチレス・微細泡'
        : i === 15 || i === 7
          ? '微气泡花洒|微細泡シャワー'
          : [4, 16, 24].includes(i)
            ? '感应式|タッチレス'
            : i === 5
              ? '哑光黑抽拉|マットブラック'
              : i === 6
                ? '抽拉起泡|引出し泡沫'
                : i === 12 || i === 13 || i === 25
                  ? '冷热混水|湯水混合'
                  : i >= 22
                    ? '单冷|単水栓'
                    : '洗发花洒|シャワー';
    return item(
      desc,
      'tap' + i,
      [
        29000, 17500, 16500, 16500, 87000, 75000, 25500, 35500, 0, 0, 0, 0, 14500, 7500, 74500, 34000, 64500,
        24000, 24000, 23000, 22000, 21000, 31000, 66500, 62500, 39000,
      ][i],
      code,
    );
  });
  function tapIDs(s, k, b) {
    const high = [17, 15, 16, 14],
      pull = [6, 7, 4, 5],
      flat = [2, 1, 0, ...pull];
    return [
      k ? [0, ...pull] : high,
      k === 0 ? high : k === 1 ? flat : pull,
      k === 0 ? [21, 20, 19, 18] : b === 3 ? [13, 12] : [2, 1, 0],
      k === 0 ? high : [2, 1, 0, 6, 7, 4],
      pull,
      b === 2 ? [13, 12] : k === 1 ? [3, 1, 0] : [3, 1, 0, 6],
      [22, 23, 24, 25],
    ][s];
  }

  // Mirror sets in P108–116, 124–130, 134–136, 141–145, 150–155 and 158–159.
  // Panel prices include the mounting kit. Prices for two bowls already include both mirrors.
  const panelBase = { 75: 6800, 90: 7000, 100: 7200, 120: 7400, 135: 7600, 150: 7800, 165: 8000 };
  const none = '不选|なし';
  function mirrors(s, k, w, custom, tap) {
    const list = [{ ...item(none), id: 0 }];
    const back = k === 0 && s < 4,
      compact = s === 6,
      small = s === 2 || s === 5,
      offset = s === 0 && k >= 4;
    const add = (id, n, img, price, panel = 0, code = '') => {
      if (price) list.push({ ...item(n, img, price, code), id, panel });
    };
    if (compact) {
      add(1, '方镜 355 × 600 mm|角型ミラー', 'rect', 9000, '', 'WC1');
      if (w === 135) add(2, '圆镜 Ø580|丸型ミラー', 'round', 29000, 0, 'WB580');
      return list;
    }
    const panel = back ? 0 : small ? (w === 60 ? 1300 : 1700) : panelBase[w];
    const wide = w >= 120;
    const mm = String(w).padStart(3, '0');
    if (!custom && !offset && (!small || w === 75) && !(s === 1 && !back && wide)) {
      const p = {
        60: 116000,
        75: 127500,
        90: 132000,
        100: 136500,
        120: 141000,
        135: 145500,
        150: 150000,
        165: 154500,
      }[w];
      if (s !== 4 || !wide)
        add(
          10,
          w === 60 ? '高清双面镜|フェイスクリア2面鏡' : '高清三面镜|フェイスクリア3面鏡',
          'face',
          p,
          panel,
          'SEM-' + mm + 'M' + (w === 60 ? '2' : '3') + 'AHYTA-1',
        );
      if (w === 90 || w === 75)
        add(
          11,
          '薄型三面镜|スタイリッシュ3面鏡',
          'style',
          w === 90 ? 79800 : 72000,
          panel,
          'SCM-' + mm + 'M3AHYEA-3',
        );
      add(
        12,
        '宽幅 LED 三面镜|ワイドLED 3面鏡',
        'led',
        { 75: 46500, 90: 50400, 100: 70000, 120: 81200 }[w],
        panel,
        'SAM-' + mm + 'M3AHYEA-1',
      );
      if (!small || back)
        add(
          13,
          '大面镜|大型ミラー',
          'large',
          { 75: 57500, 90: 62500, 100: 68000, 120: 73000, 135: 88000, 150: 93000, 165: 108000 }[w],
          panel,
        );
    }
    if (s === 0 && offset) {
      add(14, '大面镜|大型ミラー', 'large', { 135: 88000, 150: 93000, 165: 108000 }[w], panel);
      add(
        15,
        '组合镜柜|組合せミラー',
        'face',
        { 120: 125600, 135: 147600, 150: 149100, 165: 150600 }[w],
        panel,
      );
    }
    if (!custom && [1, 2, 3, 4, 5].includes(s) && w <= 75) {
      for (const fog of [0, 1]) {
        const suffix = fog ? '防雾|くもり止め' : '普通|コートなし';
        const mirror = (name) =>
          name
            .split('|')
            .map((a, i) => a + ' · ' + suffix.split('|')[i])
            .join('|');
        const code = (q) => 'SIM-' + mm + 'M' + q + 'AH' + (fog ? 'Y' : 'N') + 'EA-2';
        add(
          20 + fog,
          mirror(w === 75 ? '三面镜|3面鏡' : '双面镜|2面鏡'),
          w === 75 ? 'triple' : 'double',
          (w === 75 ? 29700 : 26400) + fog * 5000,
          panel,
          code(w === 75 ? 3 : 2),
        );
        add(
          22 + fog,
          mirror('单面镜柜|鏡裏収納'),
          'one',
          (w === 75 ? 22100 : 21300) + fog * 5000,
          panel,
          code(1),
        );
        if (small && !back)
          add(
            24 + fog,
            mirror('置物单镜|収納棚付'),
            'simple',
            (w === 75 ? 13800 : 12500) + fog * 5000,
            0,
            'SHM-' + mm + 'M1NF' + (fog ? 'Y' : 'N') + 'EA-1',
          );
      }
    }
    if (!back && !small && s !== 3) {
      const twin = s === 0 && k === 6;
      add(
        30,
        twin ? '双圆镜|丸型ミラー ×2' : '圆镜 Ø580|丸型ミラー',
        'round',
        twin ? 58000 : 29000,
        panel + (custom ? 2500 : 0),
        'WB580',
      );
    }
    if ((s === 3 && !back) || (s === 4 && w <= 90) || (s === 1 && !back && w !== 100)) {
      const fam = s === 1 && wide;
      const light = (
        fam
          ? { 120: 76000, 135: 77500, 150: 87500, 165: 89000 }
          : { 75: 59000, 90: 69000, 100: 71500, 120: 74000, 135: 76500, 150: 79000 }
      )[w];
      const fee = custom
        ? (w === 75 && custom > 80) || (fam && [120, 135].includes(w) && custom > w + 5)
          ? 13500
          : 3500
        : 0;
      const third = w >= 90 || (w === 75 && custom > 80);
      const name = third ? '木制三面镜柜|木製3面鏡' : '木制双面镜柜|木製2面鏡';
      const pn = panel + (fam ? 1600 : 0);
      add(31, name, 'wood', light - 18500 + fee, pn);
      add(32, name.split('|')[0] + ' · LED|' + name.split('|')[1] + '・LED', 'wood', light + fee, pn);
    }
    if (s === 4) {
      if (w >= 120) add(33, '方镜＋双侧开放柜|スクエア＋両側収納', 'box', 89000);
      else {
        add(34, '方镜|スクエアミラー', 'box', 53000);
        add(35, '方镜＋单侧开放柜|スクエア＋片側収納', 'box', 71000);
      }
    }
    if (!custom && w === 75 && tap !== 6)
      add(40, '低高度 LED 三面镜|ショート・ワイドLED', 'led', 46500, panel, 'SAM-075M3ACYEA-1');
    return list;
  }
  // Wall and side cabinets by width. Tall prices include the middle, lower and required plinth.
  const walls = [
    { 25: [29500, 25000], 30: [30500, 25500], 45: [32500, 27000], 75: [58000, 47500], 90: [60000, 49000] },
    { 60: [30500, 25500], 75: [33000, 28000], 90: [35500, 30500], 100: [39000, 34000], 120: [44500, 39000] },
    { 60: [18100, 16100], 75: [19500, 17500] },
    {
      75: [23000, 21000, 19000],
      90: [24000, 22000, 20000],
      100: [34200, 32200, 30200],
      120: [35200, 33200, 31200],
      135: [45000, 41000, 37000],
      150: [46000, 42000, 38000],
    },
  ];
  const towers = [
    { 15: [93800, 81000], 23: [145500, 122500], 30: [146500, 123000], 45: [169500, 143000] },
    { 15: [69000, 62000], 23: [86500, 76000], 30: [90000, 79000], 45: [98000, 86000] },
    { 15: [44500, 42500], 30: [52200, 50200], 45: [83100, 77600] },
    { 30: [60000, 52500, 49000], 45: [67000, 58000, 53500] },
  ];
  const panels = [
    '深月灰|ルナダークグレー',
    '乳白马赛克|ミルキーモザイク',
    '白色磨石|ビアンコテラゾー',
    '米色木纹|グレインベージュ',
    '白色木纹|グレインホワイト',
    '白石|ストーンホワイト',
    '珍珠白|パールホワイト',
    '白色|ホワイト',
  ];
  const magnets = [
    '旋转毛巾杆|スイングタオルハンガー',
    '毛巾杆 S|タオルハンガー S',
    '毛巾杆 L|タオルハンガー L',
    '多用篮|マルチラック',
    '多用架|マルチホルダー',
    '置物架 M|小物置き M',
    '置物架 L|小物置き L',
    '带钩置物架 S|小物置き S＋フック',
    '带钩置物架 L|小物置き L＋フック',
    '牙刷架|歯ブラシ立て',
  ].map((n, i) => item(n, 'm' + i, [3000, 1100, 2500, 1700, 1700, 1700, 3000, 2500, 3900, 2500][i]));
  const defaults = (s) => ({
    s,
    mode: 0,
    kind: 0,
    width: [90, 75, 75, 75, 90, 75, 75, 75][s],
    actual: 0,
    height: s === 7 ? 75.2 : s === 6 ? 75 : 80,
    door: [9, 4, 6, 31, 0, 18, 0, 0][s],
    cab: 0,
    extras: [],
    scene: 0,
  });
  const ref = [105, 121, 133, 139, 149, 157, 161];
  const basePages = ['105', '121–122', '133', '139–140', '149', '157', '161', '101'];
  const mirrorPages = ['108–116', '124–130', '134–136', '141–145', '150–155', '158–159', '162'];
  const tapPages = [107, 123, 134, 140, 149, 158, 162];
  function configure(x) {
    const { s, kind: k } = x,
      compact = s === 6,
      back = k === 0 && s < 4;
    const groups = [],
      rows = [];
    const add = (name, o, page, amount = o.price || '') => rows.push({ name, ...o, page, amount, key: name });
    function field(step, key, title, list, page, hint = '', style = '', quote = true) {
      if (!list.length) {
        delete x[key];
        return null;
      }
      const options = list.map((o, i) => ({ id: i, ...o }));
      const pick = options.find((o) => o.id === x[key] && !o.disabled) || options.find((o) => !o.disabled);
      x[key] = pick.id;
      groups.push({ step, key, title, options, page, hint, style });
      if (quote && pick.name !== none) add(title, pick, page);
      return pick;
    }
    const opt = (step, key, title, list, page, hint = '', style = '') =>
      field(step, key, title, [item(none), ...list], page, hint, style);

    // P101 has its own fixed base, faucet and mirror prices.
    if (s === 7) {
      const cab = bases(s, 0, 75)[0];
      const door = doors[s][0];
      add('木制下柜|木製下台', item('7 L 人造石盆|人造大理石 7L', 'life', 81200, 'QSW'), 101);
      field(
        2,
        'door',
        '挡板颜色|幕板カラー',
        [door],
        101,
        '台面高度 75.2 cm，镜顶总高 191 cm。|カウンター高さ75.2 cm、総高さ191 cm。',
      );
      const tap = field(
        3,
        'tap',
        '龙头|水栓',
        [
          taps[2],
          { ...taps[1], name: '节水花洒|エコシャワー' },
          item('感应龙头|自動水栓', 'auto', 55500, 'E1700LTK'),
        ],
        101,
        '感应式仅可接冷水或原册指定的 3 L 热水器。|自動水栓は水のみ、または指定の3L温水器に対応。',
      );
      if (tap.id === 2)
        opt(
          3,
          'heater',
          '热水器|温水器',
          [item('左装 3 L 电热水器|3L小型電気温水器', 'heater', 82600, 'ESW03ATX106E1A')],
          101,
          '排水件另购，安装条件见 P174。|排水部材別売。設置条件はP174参照。',
        );
      const mirror = field(
        4,
        'mirror',
        'LED 单镜|LED 1面鏡',
        [
          item('普通|標準', 'lifeMirror', 13800, 'SHM-075M1NFNEA-1'),
          item('防雾涂层|くもり止め', 'lifeMirror', 18800),
        ],
        101,
      );
      opt(
        5,
        'panel',
        '珐琅墙板|ホーロークリーン洗面パネル',
        panels.map((n, i) =>
          item(
            n,
            'panel' + i,
            [25300, 20200, 18800][Math.floor(i / 3)],
            ['IRQ', 'IMI', 'IZG', 'TI', 'TG', 'DW', 'PW', 'SW'][i],
          ),
        ),
        101,
        '含施工套件与收边。|施工キット・エッジセット込み。',
        'swatch',
      );
      multi(
        '磁吸配件|マグネット収納',
        magnets.map((o, id) => ({ ...o, id })),
        98,
        '需可吸附的珐琅表面。|ホーロー面が必要。',
      );
      return {
        groups,
        rows,
        total: rows.reduce((sum, r) => sum + (r.amount || 0), 0),
        dimensions: [[75.2], 57],
        picks: [75],
        width: 75,
        cab,
        door,
        mirror,
        occupied: 75,
      };
    }
    const picks = widths[s].filter((w) => bases(s, k, w).length);
    if (!picks.includes(x.width)) x.width = picks[0];
    const w = x.width;
    const fit = (s === 1 && k > 0 && w >= 100 && w < 165) || (s === 3 && k === 1 && w < 150);
    const limits = fit
      ? [w, widths[s][widths[s].indexOf(w) + 1] - 1]
      : compact
        ? k
          ? { 75: [60.1, 75], 90: [75.1, 90], 135: [60.1, 135] }[w]
          : w === 135
            ? [78, 135]
            : null
        : null;
    if (!limits || !(x.actual >= limits[0] && x.actual <= limits[1])) x.actual = w;
    const width = x.actual,
      custom = width !== w ? width : 0;
    const dimensions = [
      s < 2 ? [80, 85] : s === 5 ? [75, 80] : [compact ? 75 : 80],
      [
        60,
        s === 1 && w === 60 ? 50 : 55,
        back ? 50 : w === 60 ? 55 : 60,
        55,
        55,
        k ? (w === 60 ? 55 : 60) : 50,
        30,
      ][s],
    ];
    if (!dimensions[0].includes(x.height)) x.height = dimensions[0][0];
    const bare = compact && k === 1;
    const d = doors[s][x.door],
      g = d.group;
    const choices = bases(s, k, w).map((b) => ({ ...b, price: b.prices[g] }));
    const cab = field(1, 'cab', '柜体|下台', choices, basePages[s], '', '', false);
    const [name, img] = types[s][k];
    add('下柜与台盆|下台仕様', item(name, img, cab.price), basePages[s]);
    add('柜体|キャビネット', cab, basePages[s], '');
    if (s === 3 && k === 1)
      add('独立计价台面|カウンター', item('哑光人造石|人造大理石マット', 'flat', R[w][0]), basePages[s]);
    if (custom && !compact)
      add(
        '定尺加价|間口変更',
        item(w + ' → ' + width + ' cm', '', s === 1 ? (k === 2 ? 1500 : 2000) : 26500),
        basePages[s],
      );
    if (cab.offset || (compact && w === 135))
      field(1, 'side', '盆位|ボウル位置', [item('左侧|左'), item('右侧|右')], basePages[s]);
    const groupLabel = (g) => 'G' + (g + 1);
    if (!bare) {
      field(
        2,
        'door',
        '门板|扉カラー',
        doors[s].map((o) => ({
          ...o,
          code: o.code + (s === 6 ? '' : ' · ' + groupLabel(o.group)),
          display: cab.prices[o.group],
        })),
        ref[s],
        s === 6
          ? ''
          : '各色金额为对应组别的下台表价，切换后同步更新收纳报价。|表示額は扉別の下台価格。収納価格も連動します。',
        'swatch',
      );
      if (compact) rows.at(-1).code = d.code.slice(0, -1) + '-';
      field(
        2,
        'handle',
        '拉手|引手',
        handles(s, x.door),
        ref[s],
        s === 1 ? '由门板确定，偏置方案的框架脚同色。|引手・脚色は扉別に固定。' : '',
      );
    }
    const colorsList = compact
      ? doors[6]
      : s === 0
        ? k === 0 || k === 1 || k === 4
          ? [item('水晶白|クリスタルホワイト', 'crystal', 0, 'ル'), item('米色|ベージュ', 'beige', 0, 'N')]
          : quartz
        : s === 4 || (s === 1 && k === 2)
          ? mel
          : [];
    field(2, 'surface', '台面颜色|カウンター色', colorsList, ref[s]);
    if (compact)
      field(
        2,
        'bowl',
        '珐琅盆|ホーローボウル',
        ['哑黑圆边|ブラック・ラウンド', '哑黑直边|ブラック・エッジ', '白色|ホワイト'].map((n, i) =>
          item(n, 'basin' + i, 23000, 'TS-WASHBASIN-' + ['R(D)', 'E(D)', 'B(W)'][i]),
        ),
        162,
      );
    if (s === 0) {
      const rack =
        k === 6
          ? w === 150
            ? 48000
            : 51000
          : cab.offset
            ? w >= 150
              ? 27000
              : 24000
            : [24000, 27000, 28000, 30500, 46500, 47500, 50500][widths[0].indexOf(w)];
      const feet = [item('标准底座|標準', 'foot')];
      if (w <= 100 || cab.offset || k === 6) feet.push(item('悬浮式|フロート', 'float'));
      if (x.height === 80) feet.push(item('底部珐琅抽架|そこまでホーローラック', 'rack', rack));
      field(2, 'foot', '底部形式|足元形状', feet, 106);
      for (const key of ['left', 'right'])
        opt(
          2,
          key,
          key === 'left' ? '左端饰面|左側仕上げ' : '右端饰面|右側仕上げ',
          [
            item('白色端盖|白エンドカバー', '', 6000),
            item('同色端盖|同色カバー', '', 8500),
            item('同色端板|エンドパネル', '', (back ? [49500, 40000] : [47000, 37500])[g]),
            item('收口条|見切り', '', 2800),
          ],
          107,
        );
    }
    const tapList = tapIDs(s, k, cab.id).map((id) => ({
      ...taps[id],
      id,
      price: taps[id].price * (s === 0 && k === 6 ? 2 : 1),
    }));
    const tap = field(
      3,
      'tap',
      s === 0 && k === 6 ? '龙头 ×2|水栓 ×2' : '龙头|水栓',
      tapList,
      tapPages[s],
      k === 6 ? '双盆按两只同款龙头计算。|同一水栓2本分。' : '',
    );
    if (tap.id === 5)
      opt(
        3,
        'black',
        '黑色排水旋钮|ブラックつまみ',
        [item('黑色旋钮|ブラック', '', 8000, 'SVツマミガイドBK')],
        tapPages[s],
      );
    if (compact) {
      const mix = tap.id === 25;
      field(
        3,
        'supply',
        '给水配件|給水管部材',
        [
          item('地面给水|床給水', '', mix ? 9000 : tap.id === 24 ? 4500 : 5500),
          item('墙面给水|壁給水', '', mix ? 7000 : 3500),
        ],
        162,
      );
    }
    const wallBlocked = (s === 5 && !k) || (s === 1 && [4, 5, 6, 7].includes(tap.id));
    const drainList = bare
      ? [
          item('金属地排|金属・床', '', 21000, 'HWB-SA'),
          item('金属墙排|金属・壁', '', 20500, 'HWB-PA'),
          item('瓶式墙排|ボトルトラップ', '', 31000, 'HWB-PB'),
        ]
      : [
          item('地排|床排水', '', s === 3 || s === 5 ? 900 : 0),
          {
            ...item('墙排|壁排水', '', s === 3 || s === 5 ? 1600 : s === 4 ? 0 : 700),
            disabled: wallBlocked,
          },
          ...(s === 4 ? [] : [item('直管地排|床直管', '', 900)]),
        ];
    field(
      3,
      'drain',
      '排水|排水管',
      drainList,
      [106, 123, 133, 140, 149, 157, 161][s],
      wallBlocked ? '当前台面或龙头不支持墙排。|この組合せは壁排水不可。' : '',
    );

    const list = mirrors(s, k, w, custom, tap.id);
    if (x.mirror == null) x.mirror = compact ? 1 : list.some((o) => o.id === 12) ? 12 : list[1]?.id || 0;
    const mirror = field(
      4,
      'mirror',
      '镜柜与镜子|ミラー',
      list,
      mirrorPages[s],
      '镜下板根据镜型单独计价。|ミラー下パネルは仕様により別途加算。',
    );
    if (mirror.panel) {
      const low = s === 2 || s === 5;
      const materials = low
        ? [
            item('树脂板|樹脂パネル', 'mirrorPanel', mirror.panel),
            item('珐琅板|ホーローパネル', 'mirrorPanel', w === 60 ? 3500 : 4000),
          ]
        : [
            item('标准珐琅板|標準ホーローパネル', 'mirrorPanel', mirror.panel),
            item('花色珐琅板|柄付ホーローパネル', 'mirrorPanel', mirror.panel + 4200),
          ];
      field(4, 'mirrorPanel', '配套镜下板|ミラー下パネル', materials, mirrorPages[s]);
    }
    if (mirror.id === 30 && !custom)
      opt(
        4,
        'ledge',
        '镜下搁板|ミラー下棚',
        [
          item(
            '悬浮搁板|フロート棚',
            'middle',
            [20000, 22300, 24600, 26900, 29200, 31500, 33800][widths[0].indexOf(w)],
          ),
        ],
        mirrorPages[s],
      );
    const short = mirror.id === 40,
      wood = [31, 32].includes(mirror.id);
    const units = (table, n, img) =>
      Object.entries(table).map(([key, v]) => ({ ...item(n, img, v[g], key + ' cm'), id: +key }));
    if (s < 4 && !short && !wood && !custom) {
      const cupboards = units(walls[s], '吊柜|ウォールキャビネット', 'wall').filter((o) =>
        s === 0 ? o.id <= w : o.id === w,
      );
      if (cupboards.length)
        opt(
          5,
          'wall',
          '上部收纳|上部収納',
          cupboards,
          [117, 130, 137, 146][s],
          '请核对吊柜与镜柜、天花的安装间距。|ミラー・天井との納まりを確認。',
        );
    }
    let tower;
    if (s < 4 && !short && !wood && !(s === 1 && w === 60)) {
      tower = opt(
        5,
        'tower',
        '侧边高柜|トールユニット',
        units(towers[s], '组合高柜|トール収納', 'tall'),
        [117, 131, 137, 147][s],
        '按一组计价，宽度另计。|1組の価格。間口に加算。',
      );
      if (tower.id)
        field(
          5,
          'towerSide',
          '高柜位置|トール位置',
          [item('左侧|左'), item('右侧|右')],
          [117, 131, 137, 147][s],
        );
    }
    if (!compact && !short && mirror.id) {
      const deck = (s === 2 || s === 5) && k === 1;
      opt(
        5,
        'panel',
        '珐琅侧墙板|洗面サイドパネル',
        panels.map((n, i) =>
          item(
            n,
            'panel' + i,
            (deck ? [14600, 11600, 10200] : [15300, 12200, 10800])[Math.min(2, Math.floor(i / 3))],
          ),
        ),
        '97–98',
        '单侧一张，含施工套件。|片側1枚・施工キット込み。',
        'swatch',
      );
    }
    const options = [
      {
        ...item('开放搁架|オープン棚', 'shelf', 36500, '60 × 30 × 48.5 cm'),
        id: 10,
        page: compact ? 162 : 99,
      },
    ];
    if (compact) options.push({ ...item('毛巾杆|タオル掛け', 'bar', 4800), id: 11, page: 162 });
    else options.push({ ...item('洗衣机上柜|ランドリー収納', 'laundry', 78000, 'W75 cm'), id: 12, page: 99 });
    if (s === 0 && cab.offset) options.push({ ...item('座椅|スツール', 'stool', 41500), id: 13, page: 105 });
    function multi(title, options, page, hint) {
      groups.push({ step: 5, key: 'extras', title, options, page, hint });
      for (const o of options) if (x.extras.includes(o.id)) add(title, o, o.page || page);
    }
    x.extras = x.extras.filter((id) => id < 10 || options.some((o) => o.id === id));
    multi(
      '独立配件|別売品',
      options,
      compact ? 162 : '99' + (options.length > 2 ? ' · 105' : ''),
      compact
        ? '可多选，每款一件。|複数選択可、各1点。'
        : '独立安装，每款一件。洗衣机上柜须预留 350 mm。|各1点。ランドリー収納は350 mmの空きが必要。',
    );
    multi(
      '磁吸配件|マグネット収納',
      magnets.map((o, id) => ({ ...o, id })),
      98,
      '可多选。须另有可吸附的珐琅表面。|複数選択可。取付可能なホーロー面が必要。',
    );
    return {
      groups,
      rows,
      total: rows.reduce((sum, r) => sum + (r.amount || 0), 0),
      dimensions,
      picks,
      limits,
      width,
      custom,
      cab,
      door: bare ? null : d,
      mirror,
      occupied: Math.round((width + (tower?.id || 0)) * 10) / 10,
    };
  }
  return { series, ranges, types, doors, basePages, widths, bases, defaults, configure, none };
})();
if (typeof module !== 'undefined') module.exports = Washstand;
