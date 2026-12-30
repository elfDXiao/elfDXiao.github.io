// Takara Standard Shower Unit 2026.12. Page numbers follow the printed catalog.
const Shower = (() => {
  // P16: row-major list of the 216 prices (11 rows without counter, then 7 with).
  const prices = [
    [366700, 372700, 380700, 388700, 396700, 404700, 413700, 421700, 429700, 437700, 445700, 453700],
    [373700, 381700, 391700, 400700, 409700, 418700, 428700, 437700, 446700, 455700, 465700, 474700],
    [373700, 381700, 391700, 400700, 409700, 418700, 428700, 443200, 452200, 461200, 471200, 480200],
    [381700, 391700, 401700, 411700, 422700, 432700, 443700, 453700, 464700, 474700, 484700, 495700],
    [388700, 400700, 411700, 423700, 435700, 446700, 458700, 469700, 481700, 493700, 504700, 516700],
    [397700, 408700, 421700, 433700, 446700, 459700, 472700, 484700, 497700, 510700, 523700, 536700],
    [404700, 417700, 431700, 445700, 459700, 473700, 487700, 501700, 515700, 529700, 542700, 556700],
    [413700, 426700, 442700, 457700, 472700, 487700, 502700, 517700, 532700, 547700, 562700, 577700],
    [420700, 435700, 451700, 467700, 483700, 500700, 516700, 532700, 548700, 565700, 581700, 597700],
    [429700, 444700, 461700, 479700, 496700, 513700, 531700, 548700, 566700, 583700, 600700, 618700],
    [436700, 453700, 472700, 490700, 509700, 527700, 546700, 565700, 583700, 602700, 620700, 639700],
    [397700, 409700, 420700, 432700, 444700, 455700, 467700, 478700, 490700, 502700, 513700, 525700],
    [406700, 417700, 430700, 442700, 455700, 468700, 481700, 493700, 506700, 519700, 532700, 545700],
    [413700, 426700, 440700, 454700, 468700, 482700, 496700, 510700, 524700, 538700, 551700, 565700],
    [422700, 435700, 451700, 466700, 481700, 496700, 511700, 526700, 541700, 556700, 571700, 586700],
    [429700, 444700, 460700, 476700, 492700, 509700, 525700, 541700, 557700, 574700, 590700, 606700],
    [438700, 453700, 470700, 488700, 505700, 522700, 540700, 557700, 575700, 592700, 609700, 627700],
    [445700, 462700, 481700, 499700, 518700, 536700, 555700, 574700, 592700, 611700, 629700, 648700],
  ];
  const range = (min, max) => Array.from({ length: 1 + (max - min) / 25 }, (_, i) => min + 25 * i);
  const widths = range(750, 1850),
    depths = range(775, 1875);
  function base(w, d, ct) {
    if (!widths.includes(w) || !depths.includes(d) || (ct && d < 1175)) return null;
    const col = Math.max(0, Math.ceil((w - 800) / 100));
    const band = Math.ceil((Math.min(1800, d) - 1000) / 100);
    const row = ct ? 9 + band : d <= 900 ? 0 : d === 925 ? 1 : 2 + band;
    return prices[row][col];
  }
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
  const wallCodes =
    'OG OK TB TP LW LD IW W AW SG CI HI BI TG TT MSG MFA MWA YS YG YK VW VD VK JTW JAY JCT JCW'.split(' ');
  const walls = choices(
    '深灰|ダークグレー/黑色|ブラック/蓝色小砖|ピッコロタイルブルー/粉色小砖|ピッコロタイルピンク/层岩白|ラミナストーンホワイト/层岩米色|ラミナストーンベージュ/砂岩白|サンドストーンホワイト/白色|ホワイト/亚麻白|リネンホワイト/混凝土灰|コンクリートグレー/灰砖|ブリックグレー/米色砖|ブリックベージュ/深色砖|ブリックダーク/流石灰|フロウストーングレー/陶土流石|フロウストーンテラコッタ/灰泥|スタッコグレー/灰米梣木|グレージュアッシュ/白梣木|ホワイトアッシュ/白胡桃木|ウォルナットホワイト/灰米胡桃木|ウォルナットグレージュ/黑胡桃木|ウォルナットブラック/珍珠白|パールホワイト/珍珠米色|パールベージュ/珍珠黑|パールブラック/白色水磨石|テラゾーホワイト/帆布黄|キャンバスイエロー/加勒比蓝|カリビアンブルー/混色拼贴|コラージュミックス',
    'wall',
  ).map((a, i) => ({ ...a, code: wallCodes[i], high: i >= 8, all: i < 2 || (i >= 8 && i < 24) }));
  const floors = choices(
    '白灰|ホワイトグレー/静白|カームホワイト/静米|カームベージュ/静灰|カームグレー/深灰|カームダークグレー/白色砾岩|チェッポビアンコ/皮耶特拉灰米|ピエトラグレージュ/砂灰|サンディグレー',
    'floor',
  ).map((a, i) => ({
    ...a,
    price: i >= 5 ? 49000 : i ? 20000 : 0,
    code: 'BW HW HD HG HC XW XD XG'.split(' ')[i],
  }));
  const tapCodes =
    'KF3000LTTKST SB1811LHNC TBV03415SCEN2 SBHS18C-1S1-13SW SBHS18C-1S1-13BSW SB181-5UTHB1HK SB182-HB1HK SB182-BB1 FTB230K KF9032ST KF9032HT SB1811H KF9032ST KF9032HT SB1811H'.split(
      ' ',
    );
  const tapCosts = [
    0, 5000, 32500, 86000, 167000, 20700, 52700, 102700, 104000, 5000, 12000, 7000, 0, 7000, 0,
  ];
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
  const plans = [
    {
      name: '护理设施|介護施設',
      w: 1625,
      d: 1675,
      hand: 3,
      door: 6,
      finish: 0,
      wall: 18,
      floor: 3,
      hook: 2,
      light: 3,
      air: 10,
      mirror: 2,
      extras: [0, 2, 6, 7],
      approx: 790000,
      page: 13,
    },
    {
      name: '酒店旅馆|ホテル・旅館',
      w: 925,
      d: 1650,
      hand: 2,
      door: 4,
      finish: 2,
      design: 2,
      wall: 24,
      around: 20,
      floor: 5,
      drain: 1,
      tap: 5,
      ceiling: 2,
      light: 3,
      trim: 1,
      air: 1,
      mirror: 6,
      shelf: 8,
      tiers: 1,
      towel: 2,
      approx: 870000,
      page: 14,
    },
    {
      name: '健身房|スポーツジム',
      w: 750,
      d: 1650,
      ct: 1,
      ctColor: 2,
      hand: 3,
      door: 6,
      finish: 0,
      design: 1,
      wall: 10,
      floor: 4,
      drain: 1,
      tap: 13,
      head: 1,
      hook: 2,
      light: 3,
      mirror: 1,
      extras: [4],
      approx: 650000,
      page: 14,
    },
    {
      name: '住宅改造|住宅リフォーム',
      w: 875,
      d: 1250,
      hand: 2,
      wall: 5,
      mirror: 4,
      extras: [0],
      approx: 430000,
      page: 15,
    },
    {
      name: '单身宿舍|独身寮',
      w: 750,
      d: 775,
      hand: 1,
      door: 1,
      design: 2,
      wall: 15,
      around: 23,
      floor: 7,
      head: 1,
      mirror: 3,
      shelf: 4,
      approx: 510000,
      page: 15,
    },
  ];
  function defaults(plan = -1) {
    const p = plans[plan];
    return {
      plan,
      w: 875,
      d: 1250,
      ct: 0,
      h: 1,
      hand: 2,
      door: 0,
      wall: 5,
      tap: 1,
      edited: false,
      ...p,
      extras: [...(p?.extras || [])],
    };
  }
  function configure(x) {
    const groups = [],
      rows = [],
      changed = [];
    const add = (title, a, page, amount = a.price || '') => rows.push({ title, ...a, page, amount });
    function field(step, key, title, list, page, hint = '', style = '', quote = true) {
      const options = list.map((a, id) => ({ id, ...a }));
      const current = options.find((a) => x[key] === a.id && !a.disabled) || options.find((a) => !a.disabled);
      if (!current) throw Error('No valid option for ' + key);
      if (x[key] != null && x[key] !== current.id) changed.push(title);
      x[key] = current.id;
      groups.push({ step, key, title, options, page, hint, style });
      if (quote && current.name !== none) add(title, current, page);
      return current;
    }
    const opt = (step, key, title, list, page, hint = '', style = '') =>
      field(step, key, title, [o(none), ...list], page, hint, style);
    const { w, d, ct } = x;
    const price = base(w, d, ct);
    if (price == null) throw Error('Invalid external dimensions');
    const size = w + ' × ' + d + ' × ' + (x.h ? 2130 : 1990) + ' mm';
    const inner = w - 50 + ' × ' + (d - 75) + ' mm',
      space = w + 30 + ' × ' + (d + 25) + ' mm';
    const title = ct ? '带一体式台面|カウンターあり' : '无台面|カウンターなし';
    add('基础套装|基本セット', o(title, 'base' + ct, price), 16);
    add('外宽 × 外深 × 室内高|外寸間口・奥行・室内高', o(size, 'h' + x.h, 0, x.h ? 'K' : 'F'), 16);
    add('室内净宽 × 净深|ユニット内寸', o(inner), 26);
    add('平面最小安装空间（宽 × 深）|設置可能最小寸法（間口 × 奥行）', o(space, 'size'), 26);
    add('安装高度参考|設置高さ参考', o('P26 图示外高 ' + (x.h ? 2355 : 2215) + ' mm，非现场净高要求；另核顶上设备、管线和检修空间。|P26図示外高さ ' + (x.h ? 2355 : 2215) + ' mm。現場必要高さではありません。天井上設備・配管・点検スペースを要確認。'), 26);
    const ctColors = choices('白色|ホワイト/米色|ベージュ/炭灰|チャコールグレー', 'ct');
    if (ct) field(0, 'ctColor', '台面与检修口|カウンター・点検口', ctColors, 16);
    field(
      1,
      'design',
      '墙面搭配|デザイン',
      choices('单面装饰|1面デザイン/四面同色|4面同色/双色拼配|2トーン', 'design'),
      17,
      '单面装饰的其余三面为白色。|1面デザインの周辺はホワイト。',
    );
    const wall = field(
      1,
      'wall',
      '龙头背墙|水栓設置面',
      walls.map((a) => ({
        ...a,
        disabled: x.design === 1 && !a.all,
        price: a.high ? (x.design === 1 ? 60000 : 20000) : 0,
      })),
      '17–19',
      '常规色已含。高级色单面加 20,000 円，四面加 60,000 円。|レギュラーは標準。ハイクラス1面＋20,000円、全面＋60,000円。',
      'swatch',
    );
    let around = x.design === 1 ? wall : walls[7];
    if (x.design === 2)
      around = field(
        1,
        'around',
        '其余三面|周辺パネル',
        walls.map((a, id) => ({
          ...a,
          id,
          disabled: !a.all || (!wall.high && a.high) || x.wall === id,
          price: a.high ? 40000 : 0,
        })),
        '17–19',
        '周边色限原册标星款。常规背墙仅配常规周边。|周辺は★印のみ。レギュラーの背面にはレギュラーのみ。',
        'swatch',
      );
    if (!ct)
      add(
        '检修口颜色|点検口',
        ctColors[
          [0, 1, 9, 12, 15, 20, 23].includes(x.wall) ? 2 : [5, 11, 14, 16, 19, 22].includes(x.wall) ? 1 : 0
        ],
        '17–19',
      );
    const floor = field(1, 'floor', '瓷砖地面|キープクリーンフロア', floors, 20, '', 'swatch');
    field(
      1,
      'drain',
      '排水口盖|排水口カバー',
      choices('不锈钢|ステンレス/同色瓷砖|タイル仕上げ', 'drain', [0, 5000]),
      20,
    );
    const tap = field(
      2,
      'tap',
      '恒温龙头|サーモスタット水栓',
      tapCodes
        .map((code, i) => ({
          ...o(
            types[i] || types[i === 9 || i === 12 ? 0 : 1],
            'tap' + (i + 1),
            tapCosts[i],
            code,
            (i === 3 || i === 4) && (!x.h || d <= 1025),
          ),
          id: i + 1,
        }))
        .filter((a) => (ct ? a.id >= 13 : a.id <= 12)),
      '20–21',
      ct
        ? '仅显示台面适用款。|カウンター対応品のみ。'
        : '顶喷要求 K 型、外深至少 1050 mm，限无镜或窄长镜，不支持壁灯及切顶。|オーバーヘッドはK・奥行1050 mm以上。スリムミラー以外の鏡・壁付照明・天井カット不可。',
    );
    const overhead = [4, 5].includes(tap.id);
    if (!overhead) {
      field(
        2,
        'head',
        '花洒头|シャワーヘッド',
        [
          o(x.tap === 3 ? '标配节水手停|エコ標準' : '标配|標準'),
          ...heads.map((a, i) => ({
            ...a,
            disabled: !matches[x.tap - 1].includes(i),
            price: i === 5 && [6, 7].includes(x.tap) ? 13000 : a.price,
          })),
        ],
        21,
      );
      const discount = tap.code.startsWith('KF') ? 2000 : x.tap === 3 ? 3500 : 700;
      field(
        2,
        'hook',
        '花洒座|シャワーフック',
        [
          o('固定座 × 2|固定式 × 2', 'hook0'),
          o('滑杆|スライドバー', 'hook1', 5000 - discount, 'TN-1020'),
          o('扶手滑杆 · 金属|手すり・メタル', 'hook2', 14000 - discount, 'T1020SMH'),
          o('扶手滑杆 · 哑黑|手すり・ブラック', 'hook3', 14000 - discount, 'T1020SCK'),
          o('磁吸可调座|マグネットホルダー', 'hook4', 10000 - discount, 'MGSB'),
          o('取消固定座|フックなし', '', -discount),
        ],
        21,
        '替换价已扣除原装固定座。|変更価格は標準フックの減額込み。',
      );
    }

    // P22: A openings are on the width side, B openings on the depth side.
    const hand = field(
      3,
      'hand',
      '门位|ドア勝手',
      choices('AL/AR/BL/BR', 'hand'),
      22,
      '图上方是花洒墙。A 位沿开间，B 位沿进深。|図の上は水栓側。Aは間口、Bは奥行側。',
    );
    const A = x.hand < 2,
      span = A ? w : d;
    const swingBlocked = overhead && d <= 1450;
    function door(
      name,
      img,
      width,
      clear,
      price,
      gray,
      black,
      allowed = true,
      kind = 'fold',
      heights = [19],
    ) {
      return {
        ...o(name, 'door' + img, price ?? gray, width + ' mm', !allowed),
        width,
        clear,
        kind,
        heights,
        variants: [price, gray, black],
        imgId: img,
      };
    }
    const fold = '折叠门|折戸',
      swing = '平开门 · 半透|開き戸・半透明',
      slide = '双片移门|2枚引戸';
    const list = [
      door(fold, 0, 800, 689, 0, 12000, null, true, 'fold', [19, 18, 20]),
      door(fold, 0, 700, 589, 0, null, null, true, 'fold', [19, 18]),
      door(fold, 0, 600, 489, 0, null, null, true, 'fold', [19, 18]),
      door(swing, 2, 800, 720, 15000, 28500, 28500, !swingBlocked, 'swing', [19, 18, 20]),
      door(
        '平开门 · 透明钢化|開き戸・透明強化',
        5,
        800,
        720,
        48000,
        61000,
        61000,
        !swingBlocked,
        'swing',
        [19, 20],
      ),
      door(
        '单片移门|片引戸',
        10,
        800,
        707,
        55000,
        70000,
        70000,
        span >= (A ? 1650 : 1675),
        'slide',
        [19, 18, 20],
      ),
      door(slide, 13, 800, 655, 70500, 82500, null, span >= (A ? 1200 : 1225), 'slide'),
      door(slide, 13, 1000, 855, 72000, 84000, null, span >= (A ? 1550 : 1575), 'slide'),
      door(
        '三片移门|3枚引戸',
        15,
        1400,
        813,
        84000,
        96000,
        null,
        span >= (A ? 1525 : 1550) && (A ? d > 825 : w > 800),
        'slide',
      ),
      door(swing, 2, 700, 620, 15000, null, null, !swingBlocked, 'swing'),
      door(swing, 2, 600, 520, 15000, null, null, !swingBlocked, 'swing'),
      door(
        '平开门 · 乳白或烟色|開き戸・乳白またはスモーク',
        8,
        800,
        720,
        null,
        93500,
        93500,
        !swingBlocked,
        'swing',
        [19, 20],
      ),
    ];
    const selected = field(
      3,
      'door',
      '门型与标称宽度|ドア・幅',
      list,
      22,
      swingBlocked
        ? '顶喷搭配平开门要求外深至少 1475 mm。|オーバーヘッド＋開き戸は奥行1475 mm以上。'
        : '移门根据门位和外寸筛选。门型卡片显示起始加价。|引戸はドア勝手・外寸で絞り込み。表示は最小差額。',
      '',
      false,
    );
    const { kind, width, clear, variants, imgId } = selected;
    const frameBlocked = A ? w <= 825 || w === 875 || w === 900 : d <= 1000;
    const stopGray =
      (x.door === 0 && frameBlocked) || (x.door === 8 && (A ? d <= 1025 : w <= 800 || d <= 1000));
    const colors = choices(
      x.door === 11
        ? '白色|ホワイト/灰框 · 乳白玻璃|グレー・乳白/黑框 · 烟色玻璃|ブラック・スモーク'
        : '白色|ホワイト/灰色|グレー/黑色|ブラック',
    );
    const finish = field(
      3,
      'finish',
      '门框颜色|ドアカラー',
      colors
        .map((a, id) => ({
          ...a,
          img: 'door' + (imgId + id - (x.door === 11 ? 1 : 0)),
          id,
          price: variants[id],
          disabled: id === 1 && stopGray,
        }))
        .filter((a) => a.price != null),
      22,
      '以下为含门型的完整加价。|ドア本体を含む差額。',
      '',
      false,
    );
    add('门型|ドア', selected, 22, '');
    add('门框与门扇|ドア仕様', finish, 22);
    let heights = selected.heights;
    if (width === 700) {
      const stud = opt(
        3,
        'stud',
        '门侧补板|間柱対応',
        [o('100 mm 铝补板|アルミフィラー', '', kind === 'fold' ? 7500 : 8500)],
        22,
      );
      if (stud.id && kind === 'fold') heights = [19, 18, 20];
    }
    const height = field(
      3,
      'doorH',
      '门高等级与有效开口|ドア高さ・有効開口',
      heights.map((id) => ({
        ...o(
          'H' + id,
          '',
          0,
          clear + ' × ' + ((kind === 'fold' ? 1838 : 1904) + (id - 19) * 140) + ' mm',
          (id === 20 && !x.h) || (id === 18 && [0, 3].includes(x.door) && finish.id !== 0),
        ),
        id,
      })),
      22,
      '20 号门高限 K 型。|20サイズはKタイプのみ。',
    );
    if (kind === 'slide')
      opt(3, 'stop', '防夹限位器|指はさみ防止', [o('加装限位器|ストッパー', 'stopper', 10500)], 22);
    // Lighting depends on the width and depth bands independently.
    field(
      4,
      'ceiling',
      '平顶|フラット天井',
      choices(
        '白色|ホワイト/米色|ベージュ/炭黑|チャコールブラック/高光|高光沢',
        'ceiling',
        [0, 15000, 15000, 15000],
      ),
      23,
    );
    const black = x.ceiling === 2;
    const blocked = overhead || d <= 925 || [12, 20, 23].includes(wallCodes.indexOf(around.code));
    const di = d <= 925 ? 0 : d <= 1400 ? 1 : 2,
      wi = w <= 1400 ? 0 : w <= 1575 ? 1 : 2;
    const lamps = [w <= 1400 || d <= 925 ? 1 : 2, w >= 1600 ? 2 : 1, w >= 1600 ? 2 : 1, di + 1, di + 1];
    const lightList = choices(
      '迷你顶灯|天井付きミニ/柔光方灯|ソフトスクエア/立方壁灯|キュービッククリア/筒灯|ダウンライト/调光调色筒灯|調光調色',
      'light',
      [
        0,
        [0, -5500, 0][wi],
        [7500, 2000, 15000][wi],
        [500, wi ? 1000 : 6500, wi ? 7000 : 12500][di],
        [59500, wi ? 63500 : 69000, wi ? 73000 : 78500][di],
      ],
    );
    lightList[0].disabled = !!x.ceiling;
    lightList[1].disabled = lightList[2].disabled = blocked || (black && w < 1600);
    lightList[4].img = 'light5';
    field(
      4,
      'light',
      '照明|照明',
      lightList.map((a, i) => ({ ...a, code: 'LED × ' + lamps[i] })),
      23,
      '灯数和价差按外宽、外深联动。迷你顶灯限白色平顶。|灯数と差額は外寸別。ミニ照明は白天井専用。',
    );
    if (x.light >= 3 && black)
      field(
        4,
        'trim',
        '筒灯饰圈|照明枠',
        choices('白色|ホワイト/黑色|ブラック').map((a, i) => ({
          ...a,
          img: 'light' + ((x.light === 3 ? 3 : 5) + i),
        })),
        23,
      );
    if (x.light === 0 || x.light === 3) field(4, 'tone', '光色|光色', choices('暖光|電球色/白光|白色'), 23);
    const small = w <= 1000 || d <= 925;
    const air = [];
    function fan(name, n, price, code, dark = false, heater = false) {
      air.push(o(name, 'air' + n, price, code, (dark && !black) || (heater && small)));
    }
    fan('顶排风 · 白|天井換気扇・白', 0, 0, 'VD-10ZC10-TK');
    fan('顶排风 · 黑|天井換気扇・黒', 1, 3200, 'VD-10ZC10B-TK', true);
    fan('换气口|換気口', 2, 2500, 'SBカンキコウ');
    fan('常时换气 · 白|常時換気・白', 3, 7100, 'VD-10ZLC10-TK');
    fan('常时换气 · 黑|常時換気・黒', 4, 10500, 'VD-10ZLC10B-TK', true);
    fan('双室换气 · 白|2室換気・白', 5, 15100, 'VD-13ZFC10-TK');
    fan('双室换气 · 黑|2室換気・黒', 6, 18500, 'VD-13ZFC10B-TK', true);
    fan('三室换气 · 白|3室換気・白', 14, 27500, 'VD-15ZFFLC10-TK');
    fan('三室换气 · 黑|3室換気・黒', 15, 29500, 'VD-15ZFFLC10B-TK', true);
    fan('壁挂换气扇|壁付換気扇', 7, 12900, 'V-12PPS7-TK');
    fan('100V 暖风干燥 · 白|100V 暖房乾燥・白', 8, 51200, 'V-141BZ5-TK', false, true);
    fan('100V 暖风干燥 · 黑|100V 暖房乾燥・黒', 9, 59700, 'V-141BZB5-TK', true, true);
    fan('100V 双室干燥 · 白|100V 2室乾燥・白', 10, 102700, 'V-142BZL5-TK', false, true);
    fan('100V 双室干燥 · 黑|100V 2室乾燥・黒', 11, 111100, 'V-142BZLB-TK', true, true);
    fan('100V 三室干燥 · 白|100V 3室乾燥・白', 16, 105700, 'V-143BZL5-TK', false, true);
    fan('100V 三室干燥 · 黑|100V 3室乾燥・黒', 17, 114100, 'V-143BZLB-TK', true, true);
    fan('200V 强力干燥 · 白|200V ハイパワー・白', 12, 87200, 'BS-261H-TK2', false, true);
    fan('200V 强力干燥 · 黑|200V ハイパワー・黒', 13, 94700, 'BS-261H-TK2/BK', true, true);
    field(
      4,
      'air',
      '换气与暖风干燥|換気・暖房乾燥',
      air,
      23,
      '黑色机型限炭黑顶。暖风干燥要求外宽大于 1000 且外深大于 925 mm。|黒は黒天井専用。暖房乾燥は間口1000 mm超・奥行925 mm超。',
    );
    const noPipe = d <= 925 || w <= (kind === 'swing' ? 1400 : A ? 1100 : 1050) || (A && x.door === 8);
    opt(
      4,
      'pipe',
      '晾衣杆|ランドリーパイプ',
      choices('白色|ホワイト/金属色|メタル', 'pipe', [2800, 4300]).map((a) => ({ ...a, disabled: noPipe })),
      24,
      '适用条件与门型、门位及尺寸有关。|ドア・寸法により制限あり。',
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
      24,
      '仅窗框，列示最大安装尺寸。L0707 限 0806 或 0606 推拉窗，转角款限 0606。|窓枠のみ。取付最大寸法。L0707は引違い0806・0606、入隅は0606限定。',
    );

    const mirrors = choices(
      '防雾长镜|ロングクリア/长镜|ロング/短镜|ショート/挂钩短镜|フック固定/防雾圆镜|ラウンドクリア/窄长镜|スリムロング/磁吸长镜|マグネットロング/磁吸短镜|マグネットショート',
      'mirror',
      [19000, 12000, 10000, 7000, 33000, 11500, 27000, 15000],
    );
    opt(
      5,
      'mirror',
      '镜子|ミラー',
      mirrors.map((a, i) => ({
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
      24,
      '窄长镜为顶喷专用。磁吸镜避开墙板接缝。|スリムはオーバーヘッド専用。マグネットミラーは目地を避けて設置。',
    );
    const rails = [];
    ['白色直杆|I型・白', '白色 L 型|L型・白', '金属直杆|I型・メタル', '哑黑直杆|I型・マットブラック'].forEach(
      (name, i) => {
        [
          [8000, 9000, 11000],
          [16500, 18000],
          [8000, 9000],
          [8000, 9000],
        ][i].forEach((cost, j) =>
          rails.push(o(name, 'rail' + i, cost, (i === 1 ? '600 × ' : '') + (400 + j * 200) + ' mm')),
        );
      },
    );
    opt(5, 'rail', '扶手|ハンドバー', rails, 24, '', 'swatch');
    opt(
      5,
      'towel',
      '室内毛巾杆|浴室内タオル掛け',
      choices(
        '不锈钢|ステンレス/透明|クリア/方形|スクエア/哑光黑|マットブラック/透明黑|クリアブラック',
        'towel',
        [7000, 4000, 1000, 12000, 4000],
      ),
      25,
    );
    if (kind === 'swing' && width >= 700) {
      const bar = opt(
        5,
        'outer',
        '门外毛巾杆|ドア外タオル掛け',
        [o('镀铬座|クロム', 'towel5', 10500), o('白色树脂座|樹脂白', 'towel6', 5000, '', finish.id !== 0)],
        25,
      );
      if (bar.id) field(5, 'extraBar', '第二根|2本目', [o(none), o(bar.name, bar.img, bar.price)], 25);
    }
    const shelfNames = choices(
      '不锈钢|ステンレス/哑光黑|マットブラック/透明|クリア/透明黑|クリアブラック/透明 B|クリアB/方形白|スクエア白/方形米|スクエアベージュ/方形炭灰|スクエアグレー',
      'shelf',
    );
    const shelf = opt(
      5,
      'shelf',
      '转角架|コーナー棚',
      shelfNames,
      25,
      '按下方层数计价。|段数別の価格。',
      'swatch',
    );
    if (shelf.id) {
      const i = shelf.id - 1;
      field(
        5,
        'tiers',
        '转角架层数|棚の段数',
        [
          o('两层|2段', '', [16000, 24000, 13000, 13000, 4000, 1200, 1200, 1200][i]),
          o('三层|3段', '', [24000, 36000, 17000, 17000, 6000, 1700, 1700, 1700][i]),
        ],
        25,
      );
    }
    const magnets = choices(
      '毛巾挂架 S|タオル S/毛巾挂架 L|タオル L/置物架 M|小物置き M/置物架 L|小物置き L/置物架 S 带钩|小物置き S＋フック/多用篮|マルチラック/洗发水挂钩|シャンプーフック/花洒挂钩|シャワーフック/浴凳挂钩 · 白|風呂イスフック・白',
      'mag',
      [1300, 2800, 1900, 3400, 2800, 1900, 2100, 2100, 2100],
    );
    const magTitle = '磁吸配件|どこでもラック';
    groups.push({
      step: 5,
      key: 'extras',
      title: magTitle,
      options: magnets.map((a, id) => ({ ...a, id })),
      page: 25,
      hint: '可多选，每款一件。浴凳挂钩只有白色。|複数選択可、各1点。風呂イスフックは白のみ。',
    });
    for (const id of x.extras) add(magTitle, magnets[id], 25);
    if (x.extras.some((i) => i !== 8))
      field(
        5,
        'magColor',
        '磁吸件颜色|ラック色',
        [o('白色|ホワイト', '', 0, 'W'), o('炭灰|チャコールグレー', '', 0, 'CG')],
        25,
      );
    const speaker = opt(
      5,
      'speaker',
      '磁吸音箱|どこでもスピーカー',
      [
        o('白色|ホワイト', 'speaker0', 39000, 'MGスピーカーWVN'),
        o('黑色|ブラック', 'speaker1', 39000, 'MGスピーカーKVN'),
      ],
      26,
    );
    if (speaker.id)
      field(
        5,
        'stereo',
        '第二台音箱|2台目',
        [o(none), o(speaker.name, speaker.img, 39000, speaker.code)],
        26,
      );
    opt(
      5,
      'tv',
      '浴室电视|浴室テレビ',
      [o('白色|ホワイト', 'tv0', 255000, 'VB-BB162W'), o('黑色|ブラック', 'tv1', 255000, 'VB-BB162B')],
      26,
    );
    const cut = (v, ends) => (v <= ends[0] ? 21000 : v <= ends[1] ? 24500 : 25500);
    opt(
      5,
      'cut',
      '天花加工|天井加工',
      [
        o('避梁 · 进深方向|梁欠き・奥行', '', cut(d, [1225, 1675]), '', overhead),
        o('避梁 · 开间方向|梁欠き・間口', '', cut(w, [1250, 1650]), '', overhead),
        o('斜顶 · 进深方向|傾斜・奥行', '', 38500, '', overhead || x.ceiling !== 0),
        o('斜顶 · 开间方向|傾斜・間口', '', 38500, '', overhead || x.ceiling !== 0),
      ],
      26,
      '避梁价按对应方向尺寸档估算。斜顶适配和切割尺寸须向厂家确认。|梁欠きは方向別の概算。傾斜対応・カット寸法はメーカー確認。',
    );
    const hang = [];
    for (const [q, costs] of [
      [8, [21500, 17500, 15500, 14000, 13500]],
      [6, [16500, 13500, 11000, 10500, 9500]],
    ])
      costs.forEach((cost, i) =>
        hang.push(
          o(
            q + ' 件装|' + q + '個入',
            '',
            cost,
            'SBツリカナグ' + (q === 8 ? '20' : '62') + ['LL', 'L', 'M', 'SN', 'S'][i],
          ),
        ),
      );
    opt(5, 'mount', '吊装五金|吊り金具', hang, 26, '安装件按现场设计选用。|現場の設計に合わせて選択。');
    const beams = [];
    for (const [q, costs] of [
      [4, [46000, 43000, 36500]],
      [3, [35000, 32500, 28500]],
    ])
      costs.forEach((cost, i) =>
        beams.push(
          o(
            q + ' 件装|' + q + '個入',
            '',
            cost,
            'SBウケバリ' + q + '-' + 'LMS'[i] + ' · ' + [1897, 1687, 1232][i] + ' mm',
          ),
        ),
      );
    opt(5, 'beam', '支撑梁|受け梁', beams, 26);
    opt(
      5,
      'hood',
      '圆形风帽|丸型フード',
      [
        o('Ø100', '', 4400, 'マルガタフード100(N)', x.air === 9),
        o('壁挂专用 Ø150|壁付専用 Ø150', '', 9700, 'P-18VA3', x.air !== 9),
      ],
      26,
    );
    opt(5, 'duct', '铝风管|アルミダクト', [o('Ø100 × 2000 mm', '', 3100, '', x.air === 9)], 26);
    opt(
      5,
      'glue',
      '砌块胶|ブロック積用ボンド',
      [o('一层用|1段用', '', 1000), o('两层用|2段用', '', 2000)],
      26,
      '基础套装含 1 支 SB 胶。|基本セットにSBボンド1本を含む。',
    );
    return {
      groups,
      rows,
      changed,
      around,
      total: rows.reduce((n, r) => n + (r.amount || 0), 0),
      title,
      price,
      size,
      inner,
      space,
      wall,
      floor,
      tap,
      hand,
      clear: height.code,
      overhead,
    };
  }
  return { base, widths, depths, plans, defaults, configure, none };
})();
if (typeof module !== 'undefined') module.exports = Shower;
