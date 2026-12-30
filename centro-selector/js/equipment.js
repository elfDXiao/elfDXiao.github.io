// Published equipment prices less the included model. Dishwasher cabinet swap is handled in cabinets.js.
window.CentroEquipment = ({ s, r, g, opt, no, group }) => {
  const region = group(5, 'region', '供水地区|地域仕様', [
    opt('normal', '一般地区|一般地'),
    opt('cold', '寒冷地区|寒冷地'),
  ]);
  const cold = region.id === 'cold';
  const taps = [
    ['tapC1', '净水一体 · 单柄|浄水器一体型', 'ZZJFAB466SYX', 74],
    ['tapC0', '免触 · 净水|ハンズフリー 浄水', 'ZZJFNA411SY', 227],
    ['tapB6', '感应式|タッチレス', 'ZZSFNAA451SY', cold ? 133 : 130],
    ['tapB4', '鹅颈 · 镀铬|グースネック', 'ZZKM6061EC', 101],
    ['tapB5', '鹅颈 · 白|グースネック 白', 'ZZKM6061ECM4', 115],
    ['tapC2', '单柄花洒|シャワー', 'ZZKM5021TEC', cold ? 80 : 78],
    ['tapC3', '静音花洒|サイレントシャワー', cold ? 'ZSNET273K14AW' : 'ZSNET273K14AH', 76],
    ['tapC4', '静音直流|サイレント', cold ? 'ZSNDT237K14AW' : 'ZSNDT237K14AH', 55],
    ...['镀铬|クロム', '黑色|ブラック', '白色|ホワイト', '古铜|ブロンズ'].flatMap((color, i) => {
      const suffix = ['', 'M5', 'M4', 'BR'][i];
      return [
        ['tapB' + i, 'Efine 净水|Efine 浄水', 'ZZKM6381EC' + suffix, [122, 136, 136, 151][i] + 36],
        ['tapA' + (i + 3), 'Efine 花洒|Efine シャワー', 'ZZKM6361EC' + suffix, [101, 115, 115, 130][i]],
        ...(i === 3
          ? []
          : [['tapA' + i, 'Efine 直流|Efine ストレート', 'ZZKM6161EC' + suffix, [94, 108, 108][i]]]),
      ].map(([img, title, id, price]) => [
        img,
        title
          .split('|')
          .map((v, j) => v + ' · ' + color.split('|')[j])
          .join('|'),
        id,
        price,
      ]);
    }),
  ];
  group(
    5,
    'tap',
    '水龙头|水栓金具',
    taps.map(([img, name, id, price]) => {
      const filter = id.startsWith('ZZKM6381');
      const model = !cold
        ? id
        : id.startsWith('ZZKM')
          ? id.replace(/(\d)([ET])/, '$1Z$2')
          : id.startsWith('ZZ')
            ? id + 'N'
            : id;
      return opt(
        img,
        name,
        (price - 74) * 1000,
        img,
        model + (filter ? ' + ZSPBZ300R14AC' : ''),
        cold && filter ? '仅一般地区|一般地専用' : '',
      );
    }),
    'cards',
    '已扣除标配 ¥74,000。Efine 净水款含 ¥36,000 滤芯。|標準との差額。Efine 浄水はカートリッジ込み。',
    '138–139',
  );
  const dw = [
    ['dwB3', '标准蒸汽除菌|スタンダード', 'ZWPP45M21GDS', 141],
    ['dwB2', '轻量节能|ライトエコ', 'ZWPP45M21BDS', 214],
    ['dwB1', '等离子清洁|プラズマクラスター', 'ZWPM45R22DDU', 235],
    ['dwB0', '节能导航|エコナビ', 'ZWPM45M21CDU', 242],
    ['dw4', '深型 · 银|ディープ シルバー', 'ZWPE45R19RDS', 244],
    ['dw3', '深型 · 节能|ディープ エコナビ', 'ZWPE45M21JDU', 276],
    ['dw1', '深型 · 全门板|フル扉面材', 'ZWPJ45M21PDZ', 297],
    ['dw2', '深型 · 自动投放|自動投入', 'ZWPE45M21WDU', 351],
    ['dw0', '深型 · 无拉手|取手レス', 'ZWPJ45M21TDZ', 365],
    ['dwB4', '宽型 · 节能|ワイド エコナビ', 'ZWPM60M19MDU', 304],
  ];
  group(
    5,
    'dish',
    '抽屉式洗碗机|プルオープン食洗機',
    [
      no(),
      ...dw.map(([img, name, id, v]) =>
        opt(
          id,
          name,
          v * 1000,
          img,
          id + ' · ' + (id.includes('60') ? 600 : 450) + ' mm',
          g === 0 && [141, 214].includes(v) ? '00 级无对应面板|00クラス非対応' : '',
        ),
      ),
    ],
    'cards',
    '此处显示机身价，专用柜与原地柜的差额另列。|本体価格。専用下台の差額は別行に表示。',
    '145',
  );
  const heat = [
    ['gas2', '玻璃面板 · 银|ガラストップ 銀', 'ZGFVK6R22XSS-K', 188],
    ['gasB0', '玻璃面板 · 黑|ガラストップ 黒', 'ZGFVK6R22XKK-K', 188],
    ['gasB1', '搪瓷面板|ホーロートップ', 'ZGFNK6R18QSE-K', 134],
    ['gas1', '玻璃面板 · ZSD|ガラストップ ZSD', 'ZGGVK6R24ZSD-K', 202],
    ['gas0', '玻璃面板 · ESS|ガラストップ ESS', 'ZGGRK7R24ESS-K', 242],
    ['gasP3', '玻璃面板 · MUS|ガラストップ MUS', 'ZGGRK7A24MUS-K', 364],
    ['gasP1', '玻璃面板 · BUS|ガラストップ BUS', 'ZGGRK7A22BUS-K', 476],
    ['gasP0', '玻璃面板 · VUS|ガラストップ VUS', 'ZGGCK7R24VUS-K', 490],
    ['ih3', 'IH 三区 · RSS|3口 IH RSS', 'ZEHCZ6H22RSS', 338],
    ['ih2', 'IH 三区 · LSS|3口 IH LSS', 'ZEHCZ6H22LSS', 419],
    ['ih1', 'IH 三区 · 银|3口 IH 銀', 'ZEHRZ7M24DSS', 438],
    ['ih0', 'IH 三区 · 黑|3口 IH 黒', 'ZEHCZ7H22PKK', 539],
  ];
  group(
    6,
    'heat',
    '燃气灶与 IH|ガス・IH',
    heat.map(([img, name, id, v]) =>
      opt(id, name, (v - 188) * 1000, img, id + ' · ' + (id[5] === '7' ? 750 : 600) + ' mm'),
    ),
    'cards',
    '已扣除标配燃气灶 ¥188,000。|標準ガスコンロとの差額。',
    '152–154',
  );
  const center = ['island', 'dualisland'].includes(s.layout),
    wall = !center && !['flat', 'dual'].includes(s.layout);
  const hoods = wall
    ? [
        ['hood1', '超薄 · 银|スリム 銀', 'ZRS90ACK24FS', 0],
        ['hood0', '超薄 · 白|スリム 白', 'ZRS90ACK24FW', 0],
        ['hood2', '超薄 · 黑|スリム 黒', 'ZRS90ACK24FT', 27],
        ['clean1', '易洁 · 银|とってもクリン 銀', 'ZRS90ACH22FSZ', 55],
        ['wash1', '自动清洗 · 银|洗エール 銀', 'ZRS90ACF22MSZ', 123],
        ['wash2', '自动清洗 · 黑|洗エール 黒', 'ZRS90ACF22MTZ', 145],
      ]
    : [
        ['vent' + (center ? 4 : 1), 'J · 银色|J シルバー', center ? 'ZRS90CCE21FSZ' : 'ZRS90SCD21FS', 0],
        ['vent' + (center ? 3 : 0), 'J · 白色|J ホワイト', center ? 'ZRS90CCE21FWZ' : 'ZRS90SCD21FW', 0],
        [
          'vent' + (center ? 5 : 2),
          'J · 黑色|J ブラック',
          center ? 'ZRS90CCE21FTZ' : 'ZRS90SCD21FT',
          center ? 26 : 27,
        ],
        ['cleanF', '易洁 · 银|とってもクリン', 'ZRS90KCJ22FSZ', 249 - (center ? 272 : 218)],
        ['washF', '自动清洗 · 银|洗エール', 'ZRS90KCG22MSZ', 297 - (center ? 272 : 218)],
      ];
  group(
    6,
    'hood',
    wall ? '壁挂烟机|壁付けフード' : center ? '中央烟机|センターフード' : '侧吸顶烟机|サイドフード',
    hoods.map(([img, name, id, v]) => opt(id, name, v * 1000, img, id + ' · 900 mm')),
    'cards',
    '优先采用套餐列明的升级差价，其余按机身价差。|プラン記載の差額を優先し、その他は本体差額。',
    '56 / 162–164',
  );
  if ('apgfs'.includes(s.hotTop && r.hotBase ? s.hotTop : s.top))
    group(
      6,
      'shield',
      '台面隔热板|防熱板',
      [no(), opt('fire', '隔热板 · 750 mm|防熱板', 8000, 'fire', 'ZKB075NN-K')],
      'cards',
      '根据安装条件及灶具选择。|設置条件・機種に合わせて選択。',
      '56',
    );
};
