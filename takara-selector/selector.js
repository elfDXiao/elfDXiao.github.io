(() => {
  'use strict';
  const C = Takara,
    $ = (id) => document.getElementById(id),
    app = $('app');
  const steps = [
    '系列|シリーズ',
    '方案|プラン',
    '门板|扉',
    '台面与水槽|天板とシンク',
    '厨电与龙头|機器・水栓',
    '收纳|収納',
  ];
  const modes = ['推荐套餐|パッケージ', '实景方案|セットプラン', '自定义|自由設計'];
  const fields = { tap: '龙头|水栓', wash: '洗碗机|食洗機', hob: '灶具|加熱機器', hood: '烟机|レンジフード' };
  const unknown = '待核价|要見積',
    included = '已含|含む',
    none = '不选|なし';
  const disclaimer =
    '手册未税参考价，不含消费税、搬运、安装及工程费。尺寸和设备安装条件须复核。|税抜参考価格。消費税・搬入・取付・工事費別途。寸法や機器の設置条件は要確認。';
  const defaults = (s) => ({
    s,
    baseCab: 0,
    wall: 0,
    wallHeight: 70,
    wallWidth: 90,
    shelf: -1,
    mode: 0,
    pack: 0,
    scene: 0,
    layout: 0,
    depth: 65,
    width: 255,
    stove: 180,
    back: 180,
    custom: 0,
    door: [31, 45, 51, 89][s],
    handle: -1,
    dish: 0,
    top: -1,
    sink: 3,
    panel: -1,
    tap: -1,
    wash: -1,
    hob: -1,
    hood: -1,
    cup: -1,
    extra: 1,
    mag: [],
  });
  let x = defaults(0),
    step = 0,
    last = 0,
    lang = 'both',
    rate = '',
    project = '',
    note = '',
    m;
  const esc = (a) =>
    String(a)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  function t(str, short = false) {
    const [cn, jp] = String(str).split('|');
    return !jp || cn === jp ? cn : lang === 'ja' ? jp : lang === 'zh' || short ? cn : cn + ' / ' + jp;
  }
  const fmt = (n) => n.toLocaleString('en-US');
  const yen = (n) => '¥' + fmt(n);
  const around = (n) => t('约 |約', true) + yen(n);
  const cny = (n) => n > 0 ? selectorCny(n, rate) : null;
  const convert = (n) => {
    const amount = cny(n);
    return amount === null ? '—' : 'CNY ' + fmt(amount);
  };
  const grade = (d) =>
    d.s === 2 ? t('统一价|共通') : t('第 ' + (d.group + 1) + ' 组|グループ ' + (d.group + 1), true);
  const label = (o) => t(o.name) + (o.code ? ' · ' + o.code : '');
  const topName = (o) => t(C.materials[o.material], true) + ' · ' + label(o);
  const page = (p) => (p ? 'P' + p : '');
  const join = (items) => items.filter(Boolean).join(' · ');
  const seriesName = (s) => t(C.series[s]);
  const combo = (s, g) =>
    C.cupboards[s].map((prices, id) => ({
      id,
      img: 'cup' + s + id,
      page: [175, 179, 181, 183][s],
      price: prices[g],
      name:
        (id === 3 ? t('操作台组合|カウンター') : t('餐边柜|食器棚') + ' 0' + (id + 1)) +
        ' · ' +
        (id ? 180 : 270) +
        ' cm',
    }));
  function model() {
    const { s, mode } = x,
      scene = mode === 1 ? C.scenes[s][x.scene] : null,
      free = mode === 2;
    const pack = mode === 0 ? C.packInfo(s, x.pack) : null;
    const door = C.doors[scene ? scene.door : x.door],
      g = door.group;
    const handles = C.pulls(door);
    if (!handles.some((h) => h.id === x.handle)) x.handle = handles[0].id;
    const handle = handles.find((h) => h.id === x.handle);
    const cups = combo(s, g),
      cup = cups[x.cup];
    if (s !== 3 || ![0, 5].includes(x.layout)) x.custom = 0;
    const dim = C.dimensions(s, x.layout, x.depth, x.custom);
    x.depth = dim.depth;
    const axes = ['width', 'stove', 'back'];
    const sizes = dim.range.map((r, i) => {
      if (!r) return null;
      const [lo, hi, inc = 15] = r,
        vals = Array.from({ length: (hi - lo) / inc + 1 }, (_, j) => lo + j * inc);
      if (!vals.includes(x[axes[i]]))
        x[axes[i]] = vals.includes(255) && i === 0 ? 255 : vals[Math.floor(vals.length / 2)];
      return vals;
    });
    const tops = C.availableTops(s, x.layout, x.custom);
    if (!tops.some((a) => a.id === x.top)) x.top = (tops.find((a) => a.material === 2) || tops[0]).id;
    const top = C.tops[scene ? scene.top : x.top],
      panel = C.panels[scene ? scene.panel : x.panel];
    const sinks = C.sinks(s, x.top);
    if (!sinks.includes(String(x.sink))) x.sink = Number(sinks[0]);
    const wallWidths = Array.from(
      { length: (C.walls[s][x.wallHeight] - 30) / 15 + 1 },
      (_, i) => 30 + 15 * i,
    ).filter((n) => x.wallHeight !== 90 || n <= 60 || n === 90);
    if (!wallWidths.includes(x.wallWidth)) x.wallWidth = 90;
    const devices = {};
    for (const [key, items] of Object.entries(C.equipment)) {
      devices[key] = items.map(([code, price, page, name, allowed], id) => {
        let disabled = allowed && !allowed.includes(String(s));
        if (key === 'wash' && s === 3 && x.baseCab !== 0 && [3, 4].includes(id)) disabled = true;
        if (key === 'hood') {
          const island = [14, 19].includes(x.layout),
            side = [10, 11, 16, 18].includes(x.layout);
          disabled = island ? id !== 4 : side ? id !== 3 : id >= 3;
        }
        return { id, code, price, page, name, disabled, img: key + id };
      });
      if (devices[key][x[key]]?.disabled) x[key] = -1;
    }
    const shape = scene ? scene.layout : x.layout;
    let size = pack
      ? pack.small
        ? t('I 型 · 255 cm · 踢脚抽屉|I型・255 cm・足元スライド')
        : t('按手册示例，宽度未标|掲載例・間口記載なし')
      : scene
        ? scene.width +
          ' cm' +
          ([14, 15, 10, 11].includes(shape) ? ' · ' + (scene.slim ? t('窄型|スリム') : t('宽型|ワイド')) : '')
        : join([
            x.width + ' cm',
            sizes[1] && t('灶侧|コンロ側', true) + ' ' + x.stove + ' cm',
            sizes[2] && t('台侧|カウンター', true) + ' ' + x.back + ' cm',
            t('进深|奥行', true) + ' ' + x.depth + (sizes[1] || sizes[2] ? ' / 65' : '') + ' cm',
            x.custom && t('定尺|ぴったり'),
          ]);
    const title = pack ? t(pack.name) : join([scene && 'PLAN ' + (scene.id + 1), t(C.layoutNames[shape])]);
    const rows = [];
    function add(key, value, ref, amount = '', img = '') {
      rows.push({ key: t(key), value, ref: page(ref), amount, img });
    }
    const base = pack ? C.packPrice(s, x.pack, g, x.dish) : scene ? scene.total - scene.extra : null;
    add(
      pack ? '推荐套餐|パッケージ' : scene && !scene.extra ? '套组|セット' : '厨房主体|キッチン本体',
      title,
      pack?.page || scene?.page || '85–86',
      free ? t(unknown) : base,
      pack?.img || scene?.img || 'l' + shape,
    );
    add('尺寸|寸法', size, pack?.page || scene?.page || '85–86');
    add('门板|扉', join([label(door), grade(door)]), door.page, '', door.img);
    if (!scene) add('拉手|引手', t(handle.name), handle.page, '', handle.img);
    if (pack) {
      pack.specs.forEach((v, i) =>
        add(
          [
            '台面|天板',
            '水槽|シンク',
            fields.tap,
            fields.hob,
            fields.hood,
            pack.small ? '地柜|下台' : fields.wash,
          ][i],
          t(v),
          pack.page,
          t(included, true),
          pack.img + '-' + i,
        ),
      );
      if (pack.small)
        add(fields.wash, x.dish ? pack.wash : t(none), pack.page, x.dish ? t(included, true) : '');
      if (x.pack === 5)
        add(
          '餐厅侧|ダイニング側',
          t(['全移门|フル引戸', '全移门|フル引戸', '无收纳|収納なし', '平开门收纳|開き扉収納'][s]),
          78,
        );
    } else {
      add('台面|天板', topName(top), top.page, free ? t(unknown) : '', top.img);
      if (free) {
        add('地柜|下台', t(C.bases[x.baseCab]), [154, 157, 159, 160][s], t(unknown), 'base' + s + x.baseCab);
        if (x.wall)
          add(
            '标准吊柜|標準吊戸棚',
            'W' + x.wallWidth + ' × H' + x.wallHeight + ' cm',
            169,
            t(unknown),
            'wall',
          );
      }
      if (free)
        add(
          '水槽|シンク',
          t(C.sinkNames[x.sink]) + (x.sink === 4 && top.material === 0 ? t(' · 中排水|・センター排水') : ''),
          112,
          t(unknown),
          'sink' + x.sink,
        );
      if (panel) add('珐琅墙板|キッチンパネル', label(panel), panel.page, free ? t(unknown) : '', panel.img);
      if (scene) {
        if ([46, 65].includes(scene.page)) add('备注|備考', t('不含 Emawall|エマウォール別途'), scene.page);
        if (scene.extra)
          add(
            '配套收纳|周辺収納',
            x.extra
              ? scene.page === 56
                ? 'Refit · APJ · ' + t(C.doors[67].name)
                : t('实景原配|掲載仕様')
              : t(none),
            scene.page,
            x.extra ? scene.extra : '',
          );
      } else
        for (const [key, name] of Object.entries(fields)) {
          const v = devices[key][x[key]];
          if (v) add(name, label(v), v.page, v.price, v.img);
        }
    }
    if (!scene && cup) add('餐边柜|周辺収納', join([cup.name, grade(door)]), cup.page, cup.price, cup.img);
    const shelf = C.shelves[x.shelf];
    if (shelf)
      add(
        '开放层架|オープンシェルフ',
        t(shelf.name) + ' · ' + shelf.width + ' cm',
        169,
        shelf.price,
        shelf.img,
      );
    for (const v of C.magnets)
      if (x.mag.includes(v.id)) add('磁吸配件|マグネット', t(v.name), 186, v.price, v.img);
    const total = rows.reduce((a, b) => a + (typeof b.amount === 'number' ? b.amount : 0), 0);
    const money = free ? (total ? yen(total) : t(unknown)) : around(total);
    const sumLabel = t(free ? '已标价配件小计|価格記載分のみ' : '未税参考合计|税抜参考合計');
    const warning = free
      ? '自定义仅汇总所选有单价设备和收纳。柜体、台面、水槽和墙板等需另行报价，不能作为整厨总价。|自由設計は選択した機器・収納等のみ集計。本体・天板・シンク・パネル等は別途見積。'
      : scene
        ? '实景价格以原配为准，未列明的设备请按原页核对。|掲載仕様の参考価格。機器詳細は掲載頁でご確認ください。'
        : '整套约价已包含列出的标配，图片为搭配示例。|標準仕様を含む概算額です。画像はイメージです。';
    return {
      wallWidths,
      pack,
      scene,
      door,
      g,
      handles,
      handle,
      cups,
      dim,
      sizes,
      tops,
      top,
      panel,
      sinks,
      devices,
      free,
      rows,
      total,
      money,
      sumLabel,
      warning,
      title,
      size,
      base,
    };
  }
  function picture(img, name) {
    if (!img) return '';
    return `<button class="picture" data-zoom="${img}" aria-label="${esc(t('放大|拡大') + ' ' + name)}"><img alt="${esc(name)}" src="img/${img}.webp"><span>⤢</span></button>`;
  }
  function card(key, id, name, img = '', desc = '', price = '', disabled = false) {
    const active = key === 'mag' ? x.mag.includes(id) : x[key] === id;
    return `<div class="choice opt-card ${disabled ? 'disabled' : active ? 'on' : ''}">${picture(img, name)}<button data-key="${key}" data-value="${id}" aria-pressed="${!!active}" ${disabled ? 'disabled' : ''}><strong>${name}</strong>${desc ? '<small>' + desc + '</small>' : ''}${price ? '<b>' + price + '</b>' : ''}</button></div>`;
  }
  function block(name, cards, hint = '', cls = '') {
    return `<section class="opt-block field ${cls}"><h3>${name}</h3>${hint ? '<p>' + hint + '</p>' : ''}<div class="options">${cards}</div></section>`;
  }
  const fixed = (name, img, desc = '') =>
    `<div class="fixed opt-card">${picture(img, name)}<strong>${name}</strong><small>${desc}</small></div>`;
  const skip = (key) => card(key, -1, t(none));
  const unavailable = () => t('本系列不提供|非対応');
  function select(key, name, values) {
    return `<label>${t(name)}<select data-select="${key}">${values.map((v) => '<option ' + (v === x[key] ? 'selected' : '') + ' value="' + v + '">' + v + ' cm</option>').join('')}</select></label>`;
  }
  function start() {
    return block(
      t('选择厨房系列|シリーズを選択'),
      C.series
        .map((n, i) => {
          const details = [
            '珐琅柜体 · 180–360 cm|ホーロー・180–360 cm',
            '珐琅柜体 · 165–360 cm|ホーロー・165–360 cm',
            '珐琅柜体 · 150–300 cm|ホーロー・150–300 cm',
            '木质柜体 · 165–300 cm|木製・165–300 cm',
          ];
          return card(
            's',
            i,
            t(n),
            'case' + [49, 52, 62, 66][i],
            join([t(details[i], true), [32, 18, 7, 34][i] + t(' 色|色', true)]),
            t('基础套餐|ベーシック', true) + ' ' + around([97, 75, 46, 37][i] * 10000) + t(' 起|〜', true),
          );
        })
        .join(''),
      t(
        '起价按 I 型 255 cm、无洗碗机。尺寸范围见手册 P70，切换系列会重置选配。|I型255 cm・食洗機なしの参考価格。シリーズ変更で選択内容をリセットします。',
      ),
      'wide',
    );
  }
  function plans() {
    const { s } = x;
    let html = block(
      t('选择方式|選び方'),
      modes
        .map((name, i) =>
          card(
            'mode',
            i,
            t(name),
            '',
            t(
              ['按门板组别计价|扉グループ別価格', '按原配计价|掲載仕様の価格', '整厨需另询价|本体は別途見積'][
                i
              ],
            ),
          ),
        )
        .join(''),
    );
    if (m.pack) {
      html += block(
        seriesName(s),
        C.packs
          .map((p, i) => {
            const data = C.packInfo(s, i),
              price = C.packPrice(s, i, m.g, x.dish);
            return card(
              'pack',
              i,
              t(data.name),
              data.img,
              price
                ? join([page(data.page), data.small ? 'I · 255 cm' : t('含洗碗机|食洗機付', true)])
                : unavailable(),
              price ? around(price) : '',
              !price,
            );
          })
          .join(''),
        t(
          '价格随门板组别和洗碗机联动。P75–78 为跨系列套餐，图片以 LEMURE 为例。|扉と食洗機で価格が変わります。P75–78の写真はレミューです。',
        ),
        'wide',
      );
      if (m.pack.small)
        html += block(
          t(fields.wash),
          [0, 1]
            .map((i) =>
              card(
                'dish',
                i,
                i ? m.pack.wash : t(none),
                '',
                t('套餐总价|プラン価格'),
                around(C.packPrice(s, x.pack, m.g, i)),
              ),
            )
            .join(''),
          '',
          'wide',
        );
    } else if (m.scene) {
      html += block(
        seriesName(s),
        C.scenes[s]
          .map((o) =>
            card(
              'scene',
              o.id,
              'PLAN ' + (o.id + 1) + ' · ' + t(C.layoutNames[o.layout], true),
              o.img,
              join([o.width + ' cm', t(C.doors[o.door].name, true), page(o.page)]),
              around(o.total),
            ),
          )
          .join(''),
        t(
          '锁定实景原配。已单列价格的配套收纳可在最后一步取消。|掲載仕様で固定。価格明記の周辺収納は最終ステップで外せます。',
        ),
        'wide',
      );
    } else {
      html += block(
        t('布局|レイアウト') + ' · P85–86',
        C.layoutNames
          .map((n, i) => {
            const ok = C.dimensions(s, i, 65, false).range;
            return card('layout', i, t(n), 'l' + i, ok ? '' : unavailable(), '', !ok);
          })
          .join(''),
      );
      if (s === 3 && [0, 5].includes(x.layout))
        html += block(
          t('尺寸步进|間口刻み'),
          card('custom', 0, '15 cm') + card('custom', 1, '1 cm · 165–270 cm'),
          t('定尺会限制可用台面。|ぴったりサイズは天板に制限があります。'),
          'wide',
        );
      html += block(
        t('尺寸|寸法'),
        select('depth', '主台进深|奥行', m.dim.depths) +
          m.sizes
            .map((a, i) =>
              a
                ? select(
                    ['width', 'stove', 'back'][i],
                    ['主台宽度|間口', '灶侧宽度|コンロ側', '侧台宽度|カウンター側'][i],
                    a,
                  )
                : '',
            )
            .join(''),
        t(
          '依 P85–86 筛选。转角、横梁、灶侧及收纳尺寸需按现场复核。|P85–86準拠。コーナー、梁、機器側・収納寸法は要確認。',
        ),
      );
    }
    if (m.free)
      html += block(
        t('地柜形式|下台タイプ'),
        C.bases
          .map((n, i) => (i === 2 && [1, 3].includes(s) ? '' : card('baseCab', i, t(n), 'base' + s + i)))
          .join(''),
        t(
          '地柜与洗碗机需按柜宽复核。Refit 的 EW-45R3SMT / BMT 仅适用于踢脚抽屉型。|下台と食洗機の間口は要確認。リフィットの EW-45R3SMT / BMT は足元スライドのみ。',
        ),
      );
    return html;
  }

  function finishes() {
    if (m.scene) return block(m.title, fixed(label(m.door), m.door.img, page(m.door.page)), t(m.warning));
    const list = C.doors.filter((o) => o.s === x.s);
    let html = '';
    for (const g of new Set(list.map((o) => o.group))) {
      const items = list.filter((o) => o.group === g);
      html += block(
        join([grade(items[0]), items.length + ' 色', m.pack && around(C.packPrice(x.s, x.pack, g, x.dish))]),
        items.map((o) => card('door', o.id, t(o.name), o.img, o.code + ' · P' + o.page)).join(''),
        '',
        'swatch',
      );
    }
    return (
      html +
      block(
        t('拉手|引手'),
        m.handles.map((o) => card('handle', o.id, t(o.name), o.img, page(o.page))).join(''),
        t('按系列和门板组别筛选，拉手差价需另核。|シリーズ・扉グループ別。引手差額は要確認。'),
      )
    );
  }
  function counter() {
    if (m.pack)
      return block(
        m.title,
        m.pack.specs
          .slice(0, 2)
          .map((a, i) => fixed(t(a), m.pack.img + '-' + i, page(m.pack.page)))
          .join(''),
        t(m.warning),
        'wide',
      );
    if (m.scene)
      return block(
        m.title,
        fixed(topName(m.top), m.top.img, page(m.top.page)) +
          (m.panel ? fixed(label(m.panel), m.panel.img, page(m.panel.page)) : ''),
        t('实景页未单列水槽型号。|掲載例にシンクの品番記載なし。'),
        'wide',
      );
    let html = '';
    for (const material of new Set(m.tops.map((a) => t(C.materials[a.material])))) {
      html += block(
        material,
        m.tops
          .filter((a) => t(C.materials[a.material]) === material)
          .map((a) => card('top', a.id, t(a.name), a.img, a.code + ' · P' + a.page))
          .join(''),
      );
    }
    html += block(
      t('水槽|シンク') + ' · P112',
      C.sinkNames
        .map((n, i) => {
          const ok = m.sinks.includes(String(i));
          return card(
            'sink',
            i,
            t(n),
            'sink' + i,
            ok
              ? i === 4 && m.top.material === 0
                ? t('仅中央排水|センター排水のみ')
                : ''
              : t('与台面或系列不匹配|組合せ不可'),
            '',
            !ok,
          );
        })
        .join(''),
      t('台面变更时，原水槽不兼容则自动改选。|天板変更で非対応のシンクは自動変更されます。'),
    );
    return (
      html +
      block(
        t('珐琅墙板|ホーローキッチンパネル'),
        skip('panel') +
          C.panels.map((a) => card('panel', a.id, t(a.name), a.img, a.code + ' · P' + a.page)).join(''),
        t('墙板按铺设面积和开孔另询价。|面積・開口に応じて別途見積。'),
        'swatch',
      )
    );
  }
  function devices() {
    if (m.scene)
      return block(
        m.title,
        fixed(m.title, m.scene.img, page(m.scene.page)),
        t(
          '实景套组未逐件列出设备及单价。如需指定型号，请在方案中选择自定义。|掲載例に機器別価格の記載なし。型番指定は自由設計へ。',
        ),
        'wide',
      );
    if (m.pack) {
      let html = block(
        m.title,
        m.pack.specs
          .slice(2)
          .map((v, i) => fixed(t(v), m.pack.img + '-' + (i + 2), t(included)))
          .join(''),
        t(m.warning),
      );
      if (m.pack.small)
        html += block(
          t(fields.wash),
          [0, 1]
            .map((i) =>
              card(
                'dish',
                i,
                i ? m.pack.wash : t(none),
                i
                  ? 'wash' + { 'EW-45R3BMT': 4, 'EW-45R3SMT': 3, 'EW-45R3ST': 5, 'EW-45R3BT': 6 }[m.pack.wash]
                  : '',
                t('套餐总价|セット価格'),
                around(C.packPrice(x.s, x.pack, m.g, i)),
              ),
            )
            .join(''),
          '',
          'wide',
        );
      return html;
    }
    return Object.entries(fields)
      .map(([key, name]) =>
        block(
          t(name),
          skip(key) +
            m.devices[key]
              .map((o) =>
                card(
                  key,
                  o.id,
                  o.code,
                  o.img,
                  o.disabled ? t('当前配置不适用|非対応') : join([t(o.name), page(o.page)]),
                  o.disabled ? '' : yen(o.price),
                  o.disabled,
                ),
              )
              .join(''),
          t(
            '节选型号，按单件价格汇总。需复核柜宽、安装位置和设备条件。|一部機種を掲載。単品価格で集計。間口・設置位置・取付条件は要確認。',
          ),
        ),
      )
      .join('');
  }
  function storage() {
    let html = m.scene
      ? block(
          t('配套收纳|周辺収納'),
          m.scene.extra
            ? card(
                'extra',
                1,
                t('保留原配|掲載仕様'),
                m.scene.img,
                m.scene.page === 56 ? 'Refit · APJ' : '',
                yen(m.scene.extra),
              ) + card('extra', 0, t('仅厨房主体|本体のみ'))
            : fixed(m.title, m.scene.img, t('仅列整套价格|セット価格のみ')),
          t(
            m.scene.page === 56
              ? '此套采用 Refit 天然山核桃餐边柜。|周辺収納はリフィット・ヒッコリーナチュラルです。'
              : '按原页拆分，避免重复计价。|掲載頁に従い重複加算を防ぎます。',
          ),
          'wide',
        )
      : block(
          t('餐边柜|周辺収納'),
          skip('cup') +
            m.cups
              .map((o) => card('cup', o.id, o.name, o.img, grade(m.door) + ' · P' + o.page, yen(o.price)))
              .join(''),
          t('按同系列、同门板组别计算。|同一シリーズ・扉グループで計算。'),
        );
    if (m.free) {
      html += block(
        t('标准吊柜|標準吊戸棚') + ' · P169',
        card('wall', 0, t(none)) + card('wall', 1, t('标准型|標準タイプ'), 'wall'),
        t(
          '按单个柜体选择，安装位置和数量请在备注中注明。|1台の寸法を選択し、位置と台数を備考欄にご記入ください。',
        ),
        'wide',
      );
      if (x.wall)
        html += block(
          t('吊柜尺寸|吊戸棚寸法'),
          select('wallHeight', '高度|高さ', Object.keys(C.walls[x.s]).map(Number)) +
            select('wallWidth', '宽度|間口', m.wallWidths),
          '',
          'wide',
        );
    }
    html += block(
      t('开放层架|オープンシェルフ') + ' · P169',
      skip('shelf') +
        C.shelves
          .map((a) => card('shelf', a.id, t(a.name) + ' · ' + a.width + ' cm', a.img, '', yen(a.price)))
          .join(''),
      t('独立加购一组，需预留 30 cm 进深。|別途追加1組。奥行30 cm。'),
    );
    return (
      html +
      block(
        t('磁吸配件|マグネット収納') + ' · P186',
        C.magnets.map((v) => card('mag', v.id, t(v.name), v.img, '', yen(v.price))).join(''),
        t('可多选，每种一件。需有适配的珐琅安装面。|複数選択可、各1個。対応するホーロー面が必要です。'),
      )
    );
  }
  const go = (i, title, cls = 'btn btn-line') => `<button class="${cls}" data-step="${i}">${title}</button>`;
  const action = (act, title, cls = 'btn btn-line') =>
    `<button class="${cls}" data-act="${act}">${title}</button>`;
  const pair = (key, value) =>
    `<div class="sum-row"><span class="k">${key}</span><strong>${value}</strong></div>`;
  function totals() {
    return (
      '<div class="total" aria-live="polite">' +
      pair(m.sumLabel, m.money) +
      pair(t('换算|換算', true), `<span id="converted">${convert(m.total)}</span>`) +
      '</div>'
    );
  }
  const exchange = () =>
    `<label for="rate">${t('汇率|為替')} · 1 JPY = CNY</label><input id="rate" type="number" step="any" min="0" inputmode="decimal" value="${esc(rate)}" placeholder="${t('输入当日汇率|レートを入力', true)}">`;
  const reportLabel = () => t('报价单|見積書');
  function side() {
    return `<aside class="wizard-summary"><div class="rate-box">${exchange()}<p class="rate-hint">${t(disclaimer, true)}</p></div>
 <div class="sum-box"><h4>${seriesName(x.s)}</h4>${pair(t('方案|プラン', true), m.title)}${pair(t('尺寸|寸法', true), m.size)}${pair(t('门板|扉', true), m.door.code + ' · ' + grade(m.door))}${m.free ? pair(t('台面|天板', true), m.top.code) : pair(t('套组|セット', true), around(m.base))}
 ${totals()}<p class="rate-hint">${t(m.warning, true)}</p></div>
 <div class="summary-actions">${go(6, reportLabel(), 'btn btn-accent')}${action('copy', t('复制清单|コピー'))}</div>
 <div class="dl-box"><div class="dl-box-title">Takara Standard · 2026.9</div><a class="download-link" href="https://pan.baidu.com/s/1kg874SJ16iLNkYsKNirbTA?pwd=4d5e" target="_blank" rel="noopener">${t('手册|カタログ')} PDF ↗</a><p>${t('提取码|パスワード')} <code>4d5e</code> · ${t('P 为印刷页码|Pは冊子頁', true)}</p></div></aside>`;
  }
  const colNames = () => [t('项目|項目'), t('选型明细|仕様'), t('手册|頁'), t('未税日元|税抜円')];
  const rowValues = (r) => [r.key, r.value, r.ref, typeof r.amount === 'number' ? yen(r.amount) : r.amount];
  const heading = () => 'Takara Standard · ' + seriesName(x.s) + ' · ' + reportLabel();
  function report() {
    return `<div class="tools no-print">${go(last, '← ' + t('返回选型|選定に戻る'))}${action('copy', t('复制清单|コピー'))}${action('csv', 'CSV ↓')}${action('print', t('打印|印刷') + ' / PDF', 'btn btn-solid')}</div>
 <div class="customer-form no-print"><label>${t('项目名称|物件名')}<input maxlength="80" id="project" value="${esc(project)}"></label><label>${t('备注|備考')}<input id="note" maxlength="300" value="${esc(note)}"></label><div>${exchange()}</div></div>
 <article class="survey-doc paper"><h2>${heading()}</h2><p>2026.9 · ${t(modes[x.mode])} · ${new Date().toLocaleDateString('sv-SE')}</p>
 <p id="projectLine">${esc(project)}</p><p id="noteLine">${esc(note)}</p>
 <table class="quote-table"><thead><tr>${colNames()
   .map((v) => '<th>' + v + '</th>')
   .join('')}</tr></thead><tbody>${m.rows
   .map((r) => {
     const [key, val, ref, amount] = rowValues(r);
     return `<tr><td>${key}</td><td><div class="line">${picture(r.img, val)}<span>${val}</span></div></td><td>${ref}</td><td>${amount}</td></tr>`;
   })
   .join(
     '',
   )}</tbody></table>${totals()}<p id="fx">${rateText()}</p><p>${t(m.warning)}</p><p>${t(disclaimer)}</p></article>`;
  }
  const rateText = () => (cny(m.total) !== null ? '1 JPY = ' + rate + ' CNY' : '');
  function render() {
    m = model();
    document.documentElement.lang = lang === 'ja' ? 'ja' : 'zh-CN';
    $('productTitle').textContent = t('系统厨房选型|システムキッチン', true);
    $('productIntro').textContent =
      '2026.9 · LEMURE / Treasia / Edel / Refit · ' +
      t('选系列，比较套餐与实景，生成配置报价。|シリーズを選び、プランを比較して見積書を作成。', true);
    $('start').textContent = (step === 6 ? reportLabel() : t('开始选型|選定へ', true)) + ' ↓';
    document.querySelectorAll('[data-lang]').forEach((el) => {
      const on = lang === el.dataset.lang;
      el.classList.toggle('active', on);
      el.setAttribute('aria-pressed', on);
    });
    const tabs =
      '<div class="app-tabs">' +
      go(last, t('选型向导|選定ガイド'), 'tab-btn' + (step !== 6 ? ' active' : '')) +
      go(6, reportLabel(), 'tab-btn' + (step === 6 ? ' active' : '')) +
      action('reset', '↺ ' + t('重选|リセット', true), 'reset') +
      '</div>';
    if (step === 6) {
      app.innerHTML = tabs + report();
      return;
    }
    const nav = steps
      .map((v, i) =>
        go(
          i,
          '<small>' + (i + 1) + '</small> ' + t(v, true),
          'wstep ' + (step === i ? 'on' : i < step ? 'done' : ''),
        ),
      )
      .join('');
    const controls =
      (step ? go(step - 1, '← ' + t('上一步|戻る', true)) : '<span></span>') +
      (step !== 5 ? go(6, reportLabel().split(' / ')[0], 'btn btn-line mobile') : '') +
      go(step + 1, (step === 5 ? reportLabel() : t('下一步|次へ', true)) + ' →', 'btn btn-solid');
    app.innerHTML =
      tabs +
      `<section class="view-panel active"><div class="wizard-layout"><div class="wizard-main"><nav class="wiz-stepper">${nav}</nav>
 <div class="wiz-step-head"><div class="wiz-step-no">STEP ${step + 1} / 6 · ${seriesName(x.s)}</div><h3>${t(steps[step])}</h3></div>
 ${[start, plans, finishes, counter, devices, storage][step]()}<div class="bottom">${controls}</div></div>${side()}</div></section>`;
    app.querySelector('.wstep.on').setAttribute('aria-current', 'step');
  }
  function toast(message) {
    $('toast').hidden = false;
    $('toast').textContent = message;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => ($('toast').hidden = true), 2800);
  }
  async function output(csv) {
    const rows = [
      [heading(), '2026.9', t(modes[x.mode])],
      [project, note],
      colNames(),
      ...m.rows.map(rowValues),
      [m.sumLabel, m.money, rateText(), convert(m.total)],
      [t(m.warning)],
      [t(disclaimer)],
    ];
    if (!csv) {
      const text = rows.map((r) => r.join('\t')).join('\n');
      try {
        await navigator.clipboard.writeText(text);
        toast(t('清单已复制|コピーしました'));
      } catch {
        window.prompt(t('请复制清单|コピーしてください'), text);
      }
      return;
    }
    const data = rows
      .map((r) =>
        r
          .map((v) => '"' + (/^[\s]*[=+@-]/.test(v) ? "'" : '') + String(v).replaceAll('"', '""') + '"')
          .join(','),
      )
      .join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF', data], { type: 'text/csv;charset=utf-8' }));
    a.download = 'Takara-' + C.series[x.s].split('|')[0] + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }
  function update(key, value) {
    const previousSink = x.sink,
      previousHood = x.hood,
      previousWash = x.wash;
    if (key === 's' && value !== x.s) x = defaults(value);
    else if (key === 'mag')
      x.mag = x.mag.includes(value) ? x.mag.filter((i) => i !== value) : [...x.mag, value];
    else if (key !== 's') {
      if (key === 'scene' && value !== x.scene) x.extra = 1;
      x[key] = value;
    }
    render();
    if (previousHood !== -1 && key === 'layout' && x.hood === -1)
      toast(t('新布局需重选烟机|フードを選び直してください'));
    else if (previousWash !== -1 && key === 'baseCab' && x.wash === -1)
      toast(t('地柜变更，需重选洗碗机|食洗機を選び直してください'));
    else if (key === 'top' && !m.sinks.includes(String(previousSink)))
      toast(t('已自动匹配水槽|シンクを自動調整しました'));
  }
  function navigate(i) {
    step = i;
    if (i < 6) last = i;
    render();
    app.focus({ preventScroll: true });
    app.scrollIntoView();
  }
  app.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn || btn.disabled) return;
    const { zoom, key, value, step: to, act } = btn.dataset;
    if (zoom) {
      $('large').src = 'img/' + zoom + '.webp';
      $('caption').textContent = $('large').alt = btn.querySelector('img').alt;
      $('zoom').showModal();
      return;
    }
    if (key) {
      const y = btn.getBoundingClientRect().top;
      update(key, +value);
      const after = app.querySelector('[data-key="' + key + '"][data-value="' + value + '"]');
      if (after) {
        after.focus({ preventScroll: true });
        window.scrollBy(0, after.getBoundingClientRect().top - y);
      }
    } else if (to != null) navigate(+to);
    else if (act === 'print') window.print();
    else if (act === 'reset' && confirm(t('清空配置并重新开始？|リセットしますか？'))) {
      x = defaults(0);
      project = note = '';
      navigate(0);
    } else if (act === 'csv' || act === 'copy') output(act === 'csv');
  });
  app.addEventListener('change', (e) => {
    if (e.target.dataset.select) update(e.target.dataset.select, +e.target.value);
  });
  app.addEventListener('input', (e) => {
    const { id, value } = e.target;
    if (id === 'rate') {
      rate = Number.isFinite(+value) && +value > 0 ? value : '';
      $('converted').textContent = convert(m.total);
      if ($('fx')) $('fx').textContent = rateText();
    } else if (id === 'project') $('projectLine').textContent = project = value;
    else if (id === 'note') $('noteLine').textContent = note = value;
  });
  $('close').onclick = () => $('zoom').close();
  $('zoom').onclick = (e) => {
    if (e.target === $('zoom')) $('zoom').close();
  };
  $('langBar').onclick = (e) => {
    if (e.target.dataset.lang) {
      lang = e.target.dataset.lang;
      render();
    }
  };
  $('year').textContent = new Date().getFullYear();
  $('navToggle').onclick = () => {
    const open = $('navLinks').classList.toggle('open');
    $('navToggle').setAttribute('aria-expanded', open);
  };
  render();
})();
