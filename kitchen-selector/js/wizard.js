(() => {
  'use strict';
  const K = window.Kitchen,
    $ = (id) => document.getElementById(id),
    app = $('app');
  let s = K.reset(),
    page = 0,
    lastPage = 0,
    lang = 'zh',
    m = K.configure(s),
    timer;
  const form = { rate: '', customer: '', phone: '', memo: '' };
  const pref = {};
  const esc = (x) =>
    String(x ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  function t(x = '', short = false) {
    const [cn, ja] = x.split('|');
    if (!ja || ja === cn) return cn;
    return lang === 'ja' ? ja : lang === 'both' && !short ? cn + ' / ' + ja : cn;
  }
  const money = (n) => '¥' + n.toLocaleString('en-US');
  const delta = (n) => (n === 0 ? t('已含|標準') : (n > 0 ? '+' : '−') + money(Math.abs(n)));
  const src = (x) =>
    x.startsWith('@')
      ? 'assets/handles/handle_' + x.slice(1) + '.png'
      : x.startsWith('#')
        ? 'assets/sinks/sink_' + x.slice(1) + '.jpg'
        : 'assets/guide/' + x + '.jpg';
  const zoom = (id, label, body) =>
    `<button type="button" class="inspect" data-img="${id}" aria-label="${esc(label)}">${body}</button>`;
  const ref = (img, label) => zoom(img, label, label + ' ↗');
  const title = (id) => t(K.steps[id], true);
  const go = (id, label, style = '') => `<button class="${style}" data-go="${id}">${label}</button>`;
  function toast(text) {
    const el = $('toast');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => (el.hidden = true), 3400);
  }
  // Keep the shared hero and skill navigation mounted while the wizard refreshes.
  function heading() {
    $('productTitle').textContent = t('系统厨房选型|システムキッチン選定', true);
    $('productIntro').textContent = t(
      '依据 Cleanup STEDIA 2026.10 价格修订版，按布局、尺寸和套餐选择门板、台面与设备。输入汇率即可换算人民币物料价，不含搬运、安装及工程费用。|2026.10 価格改定版に基づき、レイアウト・サイズ・プランから扉、天板、機器を選びます。人民元換算は部材のみで、搬入・取付・工事費は別途です。',
      true,
    );
    $('start').textContent =
      (page === 9 ? t('查看报价单|見積書を見る', true) : t('开始选型|選定へ', true)) + ' ↓';
    document.querySelectorAll('#langBar [data-lang]').forEach((button) => {
      const active = button.dataset.lang === lang;
      button.setAttribute('aria-pressed', String(active));
      button.classList.toggle('active', active);
    });
    const tab = (id, zh, ja, active) =>
      go(
        id,
        lang === 'ja' ? ja : zh + ' <span class="ja">' + ja + '</span>',
        'tab-btn' + (active ? ' active' : ''),
      );
    return `<div class="app-tabs">
      ${tab(page === 9 ? lastPage : page, '选型向导', '選型', page !== 9)}
      ${tab(9, '报价单', '見積書', page === 9)}
      <button class="reset" data-act="reset">↺ ${t('重选|リセット', true)}</button>
    </div>`;
  }
  function stepper() {
    return `<nav class="steps wiz-stepper" aria-label="${t('选型步骤|ステップ', true)}">${K.steps
      .slice(0, 9)
      .map((_, i) =>
        go(
          i,
          `<small>${i + 1}</small> ${title(i)}`,
          'wstep' + (i === page ? ' here on' : i < page ? ' done' : ''),
        ),
      )
      .join('')}</nav>`;
  }
  const desc = [
    '先看厨房动线，选择最接近你家的布局。|動線に合うレイアウトを選びます。',
    '按现场净尺寸选择，单位为厘米。|設置寸法に合わせて選択します。',
    '对比套餐内已包含的设备。|基本仕様を比較します。',
    '先定等级，再对比门色和可用拉手。|グレード・扉カラー・取手を選びます。',
    '先选台面，系统会标出可配的水槽。|天板から対応シンクを確認します。',
    '选择供水规格和洗碗方式。|水栓と食洗機を選びます。',
    '选择热源与排烟设备。|加熱機器とフードを選びます。',
    '保留标配即可继续，也可单独调整柜体。|基本仕様のまま、または収納を変更できます。',
    '可重复添加，按实际数量计价。|数量に応じて追加できます。',
  ];
  function picture(id, label) {
    return id
      ? `<div class="picture"><img alt="${esc(label)}" src="${src(id)}">${zoom(id, label, '<span aria-hidden="true">⤢</span>')}</div>`
      : '';
  }
  function field(a) {
    const isLayout = a.id === 'layout',
      klass = a.id === 'grade' ? 'grades' : a.kind;
    const priceText = (o) => {
      if (a.kind === 'base') return money(o.value);
      if (
        o.disabled ||
        a.kind === 'photos' ||
        isLayout ||
        a.step < 3 ||
        (['region', 'counterHeight'].includes(a.id) && o.value === 0)
      )
        return '';
      if (o.id === 'none' && !o.value) return '';
      return delta(o.value);
    };
    return `<section class="opt-block field ${a.id}"><div class="label"><h3>${t(a.name)}</h3>
 ${a.id === 'height' ? ref('height', t('高度示意|高さ')) : a.id === 'sink' ? ref('match', t('适配表|対応表')) : ''}</div>
 ${a.hint ? `<p>${t(a.hint)}</p>` : ''}
 <div class="options ${klass}">${a.list
   .map((o) => {
     const active = o.id === a.chosen.id,
       label = t(o.name),
       price = priceText(o);
     return `<div class="opt-card choice ${active ? 'selected on' : ''} ${o.disabled ? 'unavailable' : ''}">
 ${picture(o.img, label)}
 ${isLayout && ['pair', 'isle'].includes(o.id) ? '<div class="pair-plan"><span>' + t('墙 · 灶具|壁側・コンロ',true) +
   '</span><small>' + t('过道|通路',true) + '</small><span>' +
   t(o.id === 'pair' ? '水槽 · 墙|シンク・壁側' : '水槽 → 餐厅|シンク → ダイニング', true) + '</span></div>' : ''}
 <button data-key="${a.id}" data-value="${o.id}" aria-pressed="${active}" ${o.disabled ? 'disabled' : ''}>
 <strong>${label}</strong>${o.detail ? `<span class="detail">${t(o.detail)}</span>` : ''}
 ${price ? `<span class="amount">${price}</span>` : ''}
 ${o.disabled ? `<span class="pending">${t(o.disabled)}</span>` : ''}</button></div>`;
   })
   .join('')}</div></section>`;
  }
  function picker(key, label, items, idx) {
    const picked = pref[idx] || 0,
      o = items[picked] || items[0];
    const name = (v) => (t(v.name) === label || v.page === 177 ? '' : t(v.name) + ' ') + v.detail;
    return `<div class="picker opt-card">${picture(o.picture || o.img, o.picture ? t(o.name) : label)}<div><b>${label}</b>
 <select class="mini-select" aria-label="${esc(label)}" data-pref="${idx}">${items.map((v, i) => `<option value="${i}" ${o === v ? 'selected' : ''}>${name(v)}</option>`).join('')}</select>
 <div class="pair"><span class="amount">${key === 'floor' ? money(o.value) : delta(o.value)}</span><button class="btn btn-solid add" data-add="${key}" data-index="${m.custom[key].indexOf(o)}">＋ ${t('加入|追加', true)}</button></div></div></div>`;
  }
  const areaNames = {
    floor: '地柜|下台',
    upper: '吊柜|吊戸棚',
    storage: '周边收纳|周辺収納',
    accessory: '配件|小物',
  };
  function measurements(area) {
    const input = (key, label) =>
      `<label class="measure">${t(label, true)} (mm)<input type="text" inputmode="numeric" maxlength="6" data-measure="${key}" placeholder="${t('填写净尺寸|寸法を入力', true)}" value="${esc(s.measures[key])}"></label>`;
    if (area === 'storage' && m.spans.some((b) => b.area === area))
      return input('storage', '本排可用净宽|有効間口');
    if (area !== 'upper') return '';
    const on = (side) => m.chosen.upper.some((o) => o.place === side);
    return (
      (on('other') ? input('other', '另墙可用净宽|別壁の有効幅') : '') +
      (s.hood === 'none' && (on('main') || on('hot')) ? input('hood', '自备烟机占宽|支給フード幅') : '')
    );
  }
  function meter(b) {
    const over = b.diff !== null && b.diff < 0;
    const incomplete = b.uncertain && !over;
    const fix = page === 9 ? null : window.StediaChecks.correction(m, b);
    const offer = fix
      ? `<button class="btn btn-line fix-width" data-fix="${m.spans.indexOf(b)}">${t('改用同款|同仕様に変更', true)} · ${t(fix.original.title, true)} #${fix.index + 1}　${fix.original.width * 10} → ${fix.option.width * 10} mm</button>`
      : '';
    return `<div class="measure-row ${over ? 'over' : ''}">
    <div class="pair"><b>${t(b.label, true)}</b><span>${b.used}${b.limit === null ? '' : ' / ' + b.limit} mm</span>
    <strong>${incomplete ? t('仅计已知部分|一部のみ', true) : t(b.status, true)}</strong></div>
    ${b.limit === null ? '' : `<div class="measure-track"><div style="width:${Math.min(100, (100 * b.used) / b.limit)}%"></div></div>`}
    ${b.extra ? `<small>${t(b.extra)}</small>` : ''}${offer}</div>`;
  }
  function breakdown() {
    const ref = m.standard.total;
    const sum = m.chosen.floor.reduce((n, o) => n + o.value, 0);
    const diff = m.lines.find((l) => l.title.startsWith('地柜替换'));
    const load = m.schedule.every(Boolean) && s.dish === 'none';
    return `<div class="measure-row cabinet-cost">
    ${pair(t('套餐内原地柜参考价|標準下台の参考価格'), money(ref))}
    ${sum ? pair(t('自选地柜单价合计|選択下台合計'), money(sum)) : ''}
    ${diff ? pair(t('计入报价的替换差额|見積に反映する差額'), diff.amount ? delta(diff.amount) : '¥0') : ''}
    ${load ? `<button class="btn btn-line fix-width" data-act="load-floor">${t('载入套餐地柜明细|標準下台を読み込む')}</button>` : ''}
    </div>`;
  }
  function fit(area) {
    const hints = m.notes
      .filter((n) => n.area === area)
      .sort((a, b) => Number(b.level === 'error') - Number(a.level === 'error'));
    return (
      (area === 'floor' ? breakdown() : '') +
      m.spans
        .filter((b) => b.area === area)
        .map(meter)
        .join('') +
      hints.map(note).join('')
    );
  }
  function jumpBar() {
    const flags = m.notes.filter((n) => n.area);
    if (!flags.length) return '';
    const bad = m.conflicts.length;
    const links = [...new Set([...m.conflicts, ...flags].map((n) => n.area))];
    return `<div class="fit-links no-print ${bad ? 'over' : ''}"><strong>${bad ? t('选型冲突|要修正', true) + ' × ' + bad : t('请复核|要確認', true)}</strong>
    ${links.map((k) => `<button data-jump="${k}">${t(areaNames[k], true)} ↗</button>`).join('')}
    ${bad ? `<div>${t(m.conflicts[0].msg, true)}</div>` : ''}</div>`;
  }
  function position(key, o, i) {
    if (!o.location) return '';
    const opts = m.custom[key].filter((x) => x.family === o.family);
    if (opts.length === 1) return ' · ' + t(o.location, true);
    return `<select class="position" data-locate="${key}" data-index="${i}" aria-label="${t('摆放位置|設置位置', true)} ${i + 1}">${opts.map((x) => `<option value="${m.custom[key].indexOf(x)}" ${x === o ? 'selected' : ''}>${t(x.location, true)}</option>`).join('')}</select>`;
  }
  function lists(key, header, hint, filter = () => true, area = key) {
    const arr = m.custom[key].filter(filter),
      sets = new Map();
    for (const o of arr) {
      if (o.family && o.family !== o.id) continue;
      if (!sets.has(o.img)) sets.set(o.img, []);
      sets.get(o.img).push(o);
    }
    const saved = s[key]
      .map((id, i) => {
        const o = arr.find((x) => x.id === id);
        return o
          ? `<div class="saved"><span>${key === 'extras' ? '' : '#' + (i + 1) + '　'}${key === 'floor' ? t(o.title, true) + ' · ' : ''}${t(o.name)} ${o.detail}${position(key, o, i)}</span><b>${key === 'floor' ? money(o.value) : delta(o.value)}</b><button data-remove="${key}" data-index="${i}">× ${t('移除|削除', true)}</button></div>`
          : '';
      })
      .join('');
    return `<section class="opt-block field fit-section" id="fit-${area}"><h3>${t(header)}</h3><p>${t(hint)}</p>${measurements(area)}<div data-fit="${area}" aria-live="polite">${fit(area)}</div>${saved}<div class="pickers">${[...sets].map(([img, items]) => picker(key, items[0].page >= 177 ? t(items[0].name) : t(items[0].title), items, img)).join('')}</div></section>`;
  }
  function supplementary() {
    if (page === 7)
      return (
        lists(
          'floor',
          '自定义地柜拆分|下台割付',
          '套餐已含地柜。以下显示部件单价，配齐后仅计整排替换差额。洗碗机自动占宽，双排可调整位置。|下台は標準に含まれます。単価を表示し、割付完了後に差額だけを加算。食洗機の幅は自動加算。',
        ) +
        lists(
          'upper',
          '单独增购吊柜|吊戸棚の追加',
          '按厨房侧等级计价，电动款含机身和门板。加入后可调整安装位置，烟机只占灶侧。|追加分はキッチン側グレードで計算。位置は追加後に変更できます。フードはコンロ側のみ。',
        )
      );
    if (page === 8)
      return (
        lists(
          'extras',
          '周边收纳|周辺収納',
          '尺寸为宽 × 深。按厨房侧门板等级计价，组合图以手册示例为准。|間口×奥行。キッチン側のグレードで計算。',
          (o) => o.page >= 177,
          'storage',
        ) +
        lists(
          'extras',
          '小配件与照明|小物・照明',
          '抽屉配件按柜体自身宽度选择，米箱需柜宽至少 45 cm。|小物はキャビネット間口を確認。ライザーは幅45 cm以上。',
          (o) => o.page < 177,
          'accessory',
        )
      );
    return '';
  }
  function reference() {
    const p = m.r.page;
    const refs = s.depth === '60' ? [['planning8', t('规划册 P8|プランニング P8', true)], ['dims', 'PDF 74']] : [['price' + p, 'PDF ' + p]];
    if (page < 2 && s.depth !== '60') refs.push([page ? 'dims' : 'layouts', 'PDF 74']);
    if (page === 5) refs.push(['faucets', 'PDF 130']);
    if (page >= 4 && page <= 7 && s.depth !== '60') refs.push(['kit', 'PDF 81']);
    const extra =
      page === 7 ? [124, 125, 126, 127, 158] : page === 8 ? [159, 177, 178, 179, 180, 181] : [];
    return `<div class="refs">${t('手册截图|カタログ', true)} ${refs
      .concat(extra.map((n) => ['info' + n, 'PDF ' + n]))
      .map((a) => ref(...a))
      .join('')}</div>`;
  }
  const pair = (key, val, cls = '') =>
    `<div class="pair sum-row ${cls}"><span>${key}</span><b>${val}</b></div>`;
  function stats() {
    const q = K.total(m, form.rate),
      partial = m.conflicts.length;
    return `${pair(t('套餐基础价|基本価格', true), money(q.base))}${pair(t('调整与增购|変更・追加', true), q.extra ? delta(q.extra) : '¥0')}
 ${pair((partial ? t('已知小计|確定分', true) : t('物料合计|合計', true)) + ' · ' + t('未税|税抜', true), money(q.ex), 'net')}
 ${pair(t('含税|税込', true) + ' 10%', money(q.inc))}
 ${q.cny !== null ? pair('CNY ≈', '￥' + q.cny.toLocaleString('en-US'), 'rmb') : ''}
 ${partial ? `<div class="pending">${t('存在选型冲突，仅供比较。|要修正のため参考金額です。')}</div>` : ''}`;
  }
  function note(n) {
    return `<p class="alert ${n.level === 'error' ? 'over' : ''}">${t(n.msg)}</p>`;
  }
  function noteBox() {
    const audit = page === 9 ? m.spans.map(meter).join('') : '';
    return (
      audit +
      m.notes
        .filter((n) => page === 9 || !n.area)
        .map(note)
        .join('')
    );
  }
  function dock() {
    const q = K.total(m, form.rate);
    return `${go(9, (m.conflicts.length ? t('小计|小計', true) : t('未税|税抜', true)) + ' ' + money(q.ex) + ' ↗')}${go(page + 1, (page === 8 ? t('报价单|見積書', true) : t('下一步|次へ', true)) + ' →', 'btn btn-solid')}`;
  }
  function summary() {
    const label = t(K.layouts[s.layout][0], true),
      two = m.r.hot;
    return `<aside class="summary wizard-summary">
      <div class="rate-box">
        <label for="rate">${t('汇率|為替')}（1 JPY = CNY）</label>
        <input id="rate" inputmode="decimal" type="number" min="0" step="any" placeholder="${t('请手动输入当日汇率|当日のレートを入力', true)}" value="${esc(form.rate)}">
        <p class="rate-hint">${t('仅计物料，不含搬运、安装及工程费用。|搬入・取付・工事費別途。')}</p>
      </div>
      <div class="sum-box">
        <h4>${t('报价合计|見積合計')}</h4>
        ${pair(t('布局|レイアウト', true), label)}
        ${pair(t('套餐|プラン', true), t(K.plans[s.plan][0], true))}
        ${pair(t('尺寸|サイズ', true), `${s.width} × ${s.depth} × H${s.height} cm`)}
        ${s.leg || two ? pair(t('灶侧|コンロ', true), (s.leg || 180) + ' cm') : ''}
        ${pair(t(s.kg ? '餐厅侧|対面側' : '门板|扉', true), `Class ${s.grade} · ${s.door} / ${s.handle}`)}
        ${s.kg ? pair(t('厨房侧|キッチン側', true), `Class ${s.kg} · ${s.kdoor} / ${s.khandle}`) : ''}
        <div id="stats" aria-live="polite">${stats()}</div>
      </div>
      <div class="dl-box">
        <div class="dl-box-title">Cleanup ${t('资料下载|資料DL')}</div>
        <a class="manual download-link" href="https://pan.baidu.com/s/1i4icnmy_2O_-bW62ge2pdQ?pwd=2c6b" target="_blank" rel="noopener">${t('STEDIA 手册 PDF|STEDIA カタログ PDF', true)} · 2026.10 ↗</a>
        <p>${t('提取码|パスワード', true)} <code>2c6b</code></p>
        <a class="planning-link" href="https://www.catalabo.org/catalog/detail/49210720000" target="_blank" rel="noopener">${t('规划册 · 部件价表 ↗|プランニング用カタログ ↗', true)}</a>
        <p>${t('P 开头为规划册 PDF 页码，纯数字为产品手册页码。|Pは計画用カタログ、数字のみは商品カタログのPDFページ。')}</p>
        ${reference()}
      </div>
      <div class="summary-actions">
        ${go(9, t('生成报价单|見積書を作成', true), 'btn btn-accent')}
        <button class="btn btn-line" data-act="copy">${t('复制选型清单|選定内容をコピー', true)}</button>
      </div>
    </aside>
    <div class="dock">${dock()}</div>`;
  }
  function report() {
    const rows = K.report(m, form, t);
    return `<article class="report"><div class="toolbar">${go(lastPage, '← ' + t('返回选型|選定に戻る'))}
 <button class="btn btn-line" data-act="copy">${t('复制清单|コピー')}</button><button class="btn btn-line" data-act="csv">CSV ↓</button>
 <button class="btn btn-solid" data-act="print">${t('打印|印刷')} / PDF</button></div>
 <div class="form customer-form">${['customer', 'phone', 'memo', 'rate'].map((id, i) => `<label>${[...rows.slice(1, 4).map((a) => a[0]), '1 JPY → CNY'][i]}<input id="${id}" ${id === 'rate' ? 'type="number" min="0" step="any" inputmode="decimal"' : 'type="text"'} value="${esc(form[id])}" placeholder="${t('选填|任意')}"></label>`).join('')}</div>
 <div class="paper survey-doc"><div class="pair"><h2>STEDIA · ${m.conflicts.length ? t('选型草案 · 存在冲突|仮見積・要修正') : t('选型报价单|見積書')}</h2><b>${rows[0][1]}</b></div>
 <p>Cleanup 2026.10 · ${rows[4].join('　')} · ${t('P 为规划册页码|Pは計画用カタログのページ')}</p><div id="contact"></div>
 <table class="quote-table"><thead><tr>${rows[5].map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>
 ${m.lines.map((l, i) => `<tr><td>${go(l.step, t(l.title))}</td><td>${t(l.name)}</td><td>${t(l.detail)}</td><td>${l.reference ? t('单价 |単価 ', true) + money(l.reference) : i === 0 ? money(l.amount) : l.amount === 0 ? '—' : delta(l.amount)}</td><td>${l.source || ''}</td></tr>`).join('')}
 </tbody></table><div id="stats">${stats()}</div>${noteBox()}
 <p>${esc(rows.at(-1)[0])} ${t('手册价格供估算，最终以确认报价为准。|カタログによる概算です。')}</p>
 </div></article>`;
  }
  function updateInputs() {
    if ($('contact'))
      $('contact').textContent =
        K.report(m, form, t)
          .slice(1, 4)
          .filter((a) => a[1])
          .map((a) => a.join(' '))
          .join('　·　') + (K.total(m, form.rate).cny !== null ? '　1 JPY = ' + form.rate + ' CNY' : '');
    $('stats').innerHTML = stats();
  }
  function render() {
    document.documentElement.lang = lang === 'ja' ? 'ja' : 'zh-CN';
    const down = go(
      page + 1,
      t('下一步|次へ', true) + '　' + title(Math.min(page + 1, 9)) + ' →',
      'btn btn-solid',
    );
    app.innerHTML =
      heading() +
      `<div id="fit-links" aria-live="polite">${jumpBar()}</div>` +
      (page === 9
        ? report()
        : `<section class="view-panel active"><div class="workspace wizard-layout"><div class="editor wizard-main">${stepper()}
 <div class="wiz-step-head"><div class="wiz-step-no">${t('步骤|ステップ', true)} / STEP ${page + 1} / 9</div><h3>${t(K.steps[page])}</h3><p class="wiz-note">${t(desc[page])}</p></div>
 ${m.groups
   .filter((a) => a.step === page)
   .map(field)
   .join('')}${supplementary()}${noteBox()}
 <div class="bottom">${page ? go(page - 1, '← ' + t('上一步|戻る', true), 'btn btn-line') : '<span></span>'}${down}</div></div>${summary()}</div></section>`);
    app.querySelector('.steps .here')?.setAttribute('aria-current', 'step');
    if (page === 9) updateInputs();
  }
  function exportData(action) {
    const rows = K.report(m, form, t);
    if (action === 'csv') {
      const url = URL.createObjectURL(new Blob([K.csv(rows)], { type: 'text/csv;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'STEDIA-' + rows[0][1] + '.csv';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } else {
      const text = rows.map((row) => row.join('　')).join('\n');
      const fallback = () => {
        const area = document.createElement('textarea');
        area.value = text;
        document.body.append(area);
        area.select();
        const ok = document.execCommand('copy');
        area.remove();
        toast(ok ? t('已复制|コピーしました') : t('请使用 CSV 导出|CSVをご利用ください'));
      };
      if (navigator.clipboard)
        navigator.clipboard.writeText(text).then(() => toast(t('已复制|コピーしました')), fallback);
      else fallback();
    }
  }
  // Removing a custom sink can make the package's W750 cabinet effective again.
  function replaceFloor(floor) {
    const trial = { ...s, floor };
    const next = K.configure(trial);
    if (s.tap === 'hands' && trial.tap !== s.tap &&
        !confirm(t('套餐的 75 cm 水槽柜不能配免触净水龙头，恢复标配龙头？|標準の75cmシンク台にはハンズフリー水栓を併設できません。標準水栓に戻しますか？'))) return false;
    s = trial;
    m = next;
    return true;
  }
  app.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const a = b.dataset;
    if (a.img) {
      $('large').src = src(a.img);
      $('large').className = '';
      $('caption').textContent = b.getAttribute('aria-label');
      $('zoom').showModal();
      return;
    }
    if (a.act === 'print') return window.print();
    if (['copy', 'csv'].includes(a.act)) return exportData(a.act);
    let scroll = false;
    const previous = m;
    if (a.fix !== undefined) {
      const run = m.spans[+a.fix];
      const fix = window.StediaChecks.correction(m, run);
      if (!fix) return;
      s[run.area][fix.index] = fix.option.id;
      m = K.configure(s);
      render();
      $('fit-' + run.area).scrollIntoView({ block: 'start', behavior: 'instant' });
      toast(t('已替换，当前段宽度已对齐|変更しました。間口に一致しました。', true));
      return;
    }
    if (a.jump) {
      $('toast').hidden = true;
      page = m.notes.find((n) => n.area === a.jump).step;
      render();
      $('fit-' + a.jump).scrollIntoView({ block: 'start', behavior: 'instant' });
      return;
    }
    const anchor = b.closest('.picker')?.querySelector('select');
    const anchorY = anchor?.getBoundingClientRect().top;
    if (a.act === 'load-floor') {
      if (s.floor.length && !confirm(t('将当前地柜替换为套餐明细？|標準の下台に戻しますか？'))) return;
      if (!replaceFloor([...m.schedule])) return;
      render();
      $('fit-floor').scrollIntoView({ block: 'start', behavior: 'instant' });
      return;
    }
    if (a.act === 'reset') {
      if (!confirm(t('清空当前选型并重新开始？|選択をリセットしますか？'))) return;
      s = K.reset();
      page = 0;
      scroll = true;
    } else if (a.key) {
      if (s[a.key] === a.value) return;
      const old = s;
      const trial = { ...s };
      const next = K.select(trial, a.key, a.value);
      {
        const removed = [];
        for (const key of ['floor', 'upper', 'extras']) {
          for (const o of m.chosen[key])
            if (!trial[key].includes(o.id))
              removed.push(t(o.title, true) + ' · ' + t(o.name, true) + ' ' + o.detail);
        }
        const dishLost = old.dish !== 'none' && trial.dish === 'none' && a.key !== 'dish';
        if (dishLost) removed.push(t('洗碗机|食洗機'));
        if (old.tap === 'hands' && trial.tap !== old.tap && a.key !== 'tap')
          removed.push(t('免触净水龙头|ハンズフリー水栓'));
        for (const k of ['gasBox', 'sinkBox', 'baseBox', 'firePanel']) {
          if (old[k] && old[k] !== 'none' && (!trial[k] || trial[k] === 'none') && a.key !== k) {
            const group = m.groups.find((g) => g.id === k);
            removed.push(t(group.name, true) + ' · ' + t(group.chosen.name, true));
          }
        }
        if (
          removed.length &&
          !confirm(
            t('此次修改将移除以下选项，继续吗？|以下の項目を解除しますか？') + '\n' + removed.join('\n'),
          )
        )
          return;
      }
      s = trial;
      m = next;
      const changed = m.groups.filter((g) => g.id !== a.key && old[g.id] && old[g.id] !== s[g.id]);
      if (changed.length)
        toast(t('已同步更新|自動更新') + ' ' + changed.map((g) => t(g.name, true)).join(' · '));
    } else if (a.add) {
      const selected = m.custom[a.add][+a.index];
      if (
        a.add === 'floor' &&
        selected.img === 'sink' &&
        selected.width === 75 &&
        s.depth !== '60' &&
        s.tap === 'hands' &&
        s.plan !== 'c'
      )
        return toast(t('当前免触龙头不适配 75 cm 水槽柜|現在の水栓は75 cm非対応'));
      if (a.add === 'floor' && selected.box && s.gasBox === 'rack')
        return toast(t('请先移除锅架，再加带抽拉盒的灶柜|ラックを外してから追加してください'));
      s[a.add].push(selected.id);
      toast(t('已加入清单|追加しました'));
    } else if (a.remove) {
      if (a.remove === 'floor') {
        if (!replaceFloor(s.floor.filter((_, i) => i !== +a.index))) return;
      } else s[a.remove].splice(+a.index, 1);
    } else if (a.go !== undefined) {
      if (page !== 9) lastPage = page;
      page = +a.go;
      scroll = true;
      $('toast').hidden = true;
    }
    if (!a.key && a.remove !== 'floor') m = K.configure(s);
    const fresh = m.conflicts.find((n) => !previous.conflicts.some((p) => p.msg === n.msg));
    if (fresh) toast(t(fresh.msg, true));
    else if (a.add) {
      const issue = m.notes.find((n) => n.area && !previous.notes.some((p) => p.msg === n.msg));
      if (issue) toast(t(issue.msg, true));
    }
    if (a.remove || a.act === 'reset') $('toast').hidden = true;
    render();
    if (anchor)
      window.scrollBy(
        0,
        app.querySelector('[data-pref="' + anchor.dataset.pref + '"]').getBoundingClientRect().top -
          anchorY,
      );
    if (scroll) app.scrollIntoView({ block: 'start', behavior: 'instant' });
  });
  app.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.locate) {
      const key = el.dataset.locate;
      s[key][+el.dataset.index] = m.custom[key][+el.value].id;
      m = K.configure(s);
      $('toast').hidden = true;
      render();
      $('fit-' + key).scrollIntoView({ block: 'start', behavior: 'instant' });
      return;
    }
    if (el.dataset.pref) {
      pref[el.dataset.pref] = el.selectedIndex;
      render();
    }
  });
  app.addEventListener('input', (e) => {
    const input = e.target;
    if (input.dataset.measure) {
      s.measures[input.dataset.measure] = input.value.trim();
      m = K.configure(s);
      const panel = input.closest('.fit-section').querySelector('[data-fit]');
      panel.innerHTML = fit(panel.dataset.fit);
      $('fit-links').innerHTML = jumpBar();
      $('stats').innerHTML = stats();
      $('toast').hidden = true;
      app.querySelector('.dock').innerHTML = dock();
      return;
    }
    const id = e.target.id;
    if (Object.hasOwn(form, id)) {
      form[id] = e.target.value;
      updateInputs();
    }
  });
  $('close').onclick = () => $('zoom').close();
  $('zoom').onclick = (e) => {
    if (e.target === $('zoom')) $('zoom').close();
  };
  $('large').onclick = (e) => e.target.classList.toggle('actual');
  $('navToggle').onclick = () => {
    $('navToggle').setAttribute('aria-expanded', $('navLinks').classList.toggle('open'));
  };
  $('langBar').addEventListener('click', (e) => {
    const button = e.target.closest('[data-lang]');
    if (!button) return;
    lang = button.dataset.lang;
    render();
    updateProfile();
  });
  function updateProfile() {
    const profile = document.querySelector('.wchar-wrap');
    if (!profile) return;
    profile.querySelector('.wchar-role').textContent = t(
      'STEDIA 系统厨房 · 中日双语选型与物料报价|STEDIA システムキッチン · プラン選定と部材見積',
      true,
    );
    const bars = profile.querySelectorAll('.wbar b');
    bars[0].textContent = t('2026.10 价格修订版|2026.10 価格改定版', true);
    bars[1].textContent = t('6 种厨房布局 · 44 种门板颜色|6 レイアウト · 扉カラー 44 色', true);
    profile.querySelector('.wsk.now .wtip p').textContent =
      profile.querySelector('.wchar-role').textContent;
    for (const link of profile.querySelectorAll('.wsk[href]')) {
      const href = link.getAttribute('href');
      if (!href.includes('/')) link.setAttribute('href', '../' + href);
    }
  }
  document.addEventListener('DOMContentLoaded', updateProfile);
  $('year').textContent = new Date().getFullYear();
  render();
})();
