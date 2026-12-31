(() => {
  'use strict';
  const { series, depth, plans, build } = Vanity;
  const $ = (id) => document.getElementById(id);
  const steps = [
    '系列|シリーズ',
    '尺寸与柜体|サイズ・本体',
    '材质配色|カラー',
    '龙头|水栓',
    '镜柜|ミラー',
    '收纳与配件|収納・小物',
  ];
  const money = (n) => '¥' + n.toLocaleString('en-US');
  const esc = (x) =>
    String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  let lang = 'both',
    view = 'wizard',
    step = 1,
    mode = 'series',
    limits = {},
    failedLimits = null,
    result = build(),
    plan = '',
    timer;
  const t = (str) => {
    const [zh, ja] = str.split('|');
    return !ja || ja === zh || lang === 'zh' ? zh : lang === 'ja' ? ja : zh + ' / ' + ja;
  };
  const brief = (str) => str.split('|')[lang === 'ja' && str.includes('|') ? 1 : 0];
  const contactLabels = ['客户名称|お名前', '联系电话|電話番号', '备注|備考'];

  const disclaimer =
    '日元未税目录价，人民币仅按输入汇率换算。税费、运输、安装及另购的止水阀未计。|税抜カタログ価格。人民元は入力レート換算。税・運送・取付・別売の止水栓は含みません。';
  const rate = () => {
    const x = $('rate').valueAsNumber;
    return selectorCny(result.total, x, 100, 2) !== null ? x : 0;
  };
  const rmb = () =>
    rate()
      ? 'RMB ' +
        selectorCny(result.total, rate(), 100, 2).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : t('待输入汇率|レート未入力');
  const names = {
    reset: '重置|リセット',
    rateLabel: '汇率|為替',
    rateHint: '1 日元折合人民币 · 不含税运安装|1円あたりの人民元・税運賃工事別',
    manual: '洗面柜手册 PDF|カタログ PDF',
    pwdLabel: '提取码|パスコード',
    btnPrev: '← 上一步|← 戻る',
    btnNext: '下一步 →|次へ →',
    quickQuote: '报价单|見積書',
    btnFinish: '生成报价|見積作成',
    sumToQuote: '生成报价单|見積作成',
    sumCopy: '复制选型清单|リストをコピー',
    btnPrint: '打印 / PDF|印刷 / PDF',
    btnCsv: '导出 CSV|CSV 出力',
    btnBack: '← 返回选型|← 選択に戻る',
    zoom: '放大 / 缩小|拡大 / 縮小',
    close: '关闭 ×|閉じる ×',
  };
  function labels() {
    document.documentElement.lang = lang === 'ja' ? 'ja' : 'zh-CN';
    document.querySelector('.sec-title').textContent = brief('Cleanup 洗面柜选型系统|Cleanup 洗面化粧台セレクト');
    $('intro').textContent = brief(
      '按宽度和进深筛选 7 个系列，也可从 19 套手册实景方案开始。|設置幅と奥行から7シリーズを比較。カタログの19プランからも選べます。',
    );
    document.querySelectorAll('[data-lang]').forEach((b) => b.classList.toggle('active', b.dataset.lang === lang));
    for (const [id, name] of Object.entries(names))
      $(id).textContent = [
        'btnPrev',
        'btnNext',
        'quickQuote',
        'btnFinish',
        'btnBack',
        'btnPrint',
        'btnCsv',
        'zoom',
        'close',
        'reset',
      ].includes(id)
        ? brief(name)
        : t(name);
    document.querySelector('[data-view=wizard]').textContent = t('选型向导|選択');
    document.querySelector('[data-view=quote]').textContent = t('报价单|見積書');
    document.querySelectorAll('.customer-form label').forEach((l, i) => {
      l.firstChild.textContent = t(i ? contactLabels[i - 1] : '汇率|為替');
      if (i) l.lastElementChild.placeholder = brief('选填|任意');
    });
  }
  function toast(msg) {
    $('toast').textContent = brief(msg);
    $('toast').hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => ($('toast').hidden = true), 2800);
  }
  const fits = (s, w) => w <= (limits.width || Infinity) && depth(s, w) <= (limits.depth || Infinity);
  const available = (s) => series[s][2].filter((w) => fits(s, w));
  const value = (key) => result.groups.find((x) => x.key === key)?.value;
  const seriesName = () => series[result.a.s][0].split('|')[0];
  const refPages = () => {
    const { s, w } = result.a;
    return s === 'T'
      ? [25, w <= 75 ? 30 : w <= 100 ? 29 : w === 120 ? 28 : w <= 150 ? 27 : 26, ...(w === 75 ? [] : [30])]
      : series[s][6];
  };
  function photo(id, caption) {
    $('detail').classList.toggle('right-layout', id === 'offset' && /右/.test(caption));
    $('detail').src = 'img/' + id + '.jpg';
    $('detail').alt = $('caption').textContent = caption + ($('detail').classList.contains('right-layout') ? ' · ' + t('镜像示意|左右反転イメージ') : '');
    $('viewer').classList.remove('large');
    $('viewer').showModal();
    $('viewer').querySelector('section').scrollTo(0, 0);
  }
  function card({ img, label, note = '', price = '', on = false, reason = '', data = '', code = '' }) {
    return (
      '<div class="choice"><button class="opt-card' +
      (on ? ' on' : '') +
      (reason ? ' disabled' : '') +
      '" aria-pressed="' +
      on +
      '" ' +
      data +
      (reason ? ' disabled' : '') +
      '>' +
      (img ? '<img class="sample" loading="lazy" src="img/' + img + '.jpg" alt="' + esc(label) + '">' : '') +
      '<span class="inside"><span class="opt-name">' +
      label +
      '</span>' +
      (code ? '<span class="opt-code">' + code + '</span>' : '') +
      (note ? '<span class="opt-note">' + note + '</span>' : '') +
      (reason
        ? '<span class="reason">' + reason + '</span>'
        : price
          ? '<span class="opt-price">' + price + '</span>'
          : '') +
      '</span></button>' +
      (img
        ? '<button class="enlarge" data-img="' +
          img +
          '" aria-label="' +
          brief('放大|拡大') +
          ' ' +
          esc(label) +
          '"><svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="8" cy="8" r="6"/><path d="M5 8h6M8 5v6m5 0 5 6"/></svg></button>'
        : '') +
      '</div>'
    );
  }
  function first() {
    const modes =
      '<div class="modes">' +
      ['series', 'plans']
        .map(
          (k, i) =>
            '<button class="chip ' +
            (mode === k ? 'on' : '') +
            '" data-mode="' +
            k +
            '">' +
            t(i ? '实景方案|プラン' : '按系列选|シリーズ') +
            '</button>',
        )
        .join('') +
      '</div>';
    const fields =
      '<form id="measure" class="measure">' +
      ['width', 'depth']
        .map(
          (key, i) =>
            '<label>' +
            brief(i ? '最大进深|最大奥行' : '可用净宽|設置幅') +
            ' (cm)<input type="number" step="0.1" inputmode="decimal" min="0.1" name="' +
            key +
            '" placeholder="' +
            brief('不限|指定なし') +
            '" value="' +
            ((failedLimits || limits)[key] || '') +
            '"></label>',
        )
        .join('') +
      '<button class="chip on">' +
      brief('筛选|絞込み') +
      '</button><button type="button" data-clear class="chip">' +
      brief('清除|クリア') +
      '</button></form>';
    const cards =
      mode === 'series'
        ? Object.entries(series).map(([s, [name, desc, widths, d, , min]]) => {
            const possible = available(s);
            return card({
              img: s,
              label: t(name),
              note: t(desc),
              code:
                'W ' +
                (possible.length ? possible : widths).join(' · ') +
                ' cm<br>D ' +
                (s === 'B' ? (possible.length === 1 ? '40' : '40 / 56') : d) +
                ' cm',
              price: brief('系列起价 |シリーズ最低 ') + money(min * 1000),
              on: s === result.a.s,
              data: 'data-series="' + s + '"',
              reason: possible.length ? '' : brief('空间不足|寸法超過'),
            });
          })
        : plans.map(([id, label, page, k, config], i) => {
            const { span, d } = build(config);
            if (span > (limits.width || Infinity) || d > (limits.depth || Infinity)) return '';
            return card({
              img: id,
              label: series[config.s][0].split('|')[0] + ' · ' + span + ' cm',
              note: t(label),
              code: 'P.' + page + ' · D ' + d + ' cm',
              price: money(k * 1000),
              data: 'data-plan="' + i + '"',
              on: plan === id,
            });
          });
    return (
      modes +
      fields +
      '<p class="step-note">' +
      brief(
        mode === 'series'
          ? '选系列后，在下一步确定主柜宽度。尺寸为产品标称值，需另留安装余量。|シリーズを選び次に間口を指定。施工余裕は別途必要です。'
          : '选择一套方案载入配置，后续可逐项修改。|プランを選ぶと仕様を変更できます。',
      ) +
      '</p>' +
      '<div class="choices ' +
      (mode === 'series' ? 'families' : 'plans') +
      '">' +
      (cards.join('') || brief('没有符合尺寸的实景方案。|該当プランなし。')) +
      '</div>'
    );
  }
  function drawGroup(group) {
    const { key, title, options } = group;
    const hasImg = options.some((o) => o.img);
    return (
      '<section class="opt-block field-' +
      key +
      '"><h4 class="dim-title">' +
      t(title) +
      '</h4><div class="choices ' +
      (hasImg ? '' : 'compact') +
      '">' +
      options
        .map((o, i) => {
          const on = o === group.value;
          const diff = on || o.reason ? 0 : build({ ...result.a, [key]: o.id }, limits).total - result.total;
          return card({
            img: o.img,
            label: t(o.label),
            note: key === 'pos' && o.img === 'offsetR' ? t('手册 P.13 实景，颜色为示例|P.13掲載例・色はイメージ') : o.note ? t(o.note) : '',
            code: ['door', 'bowl', 'mg'].includes(key) ? o.id : '',
            price: on
              ? brief('已选|選択中')
              : diff
                ? (diff > 0 ? '+' : '−') + money(Math.abs(diff))
                : brief('同价|同額'),
            on,
            reason: o.reason ? t(o.reason) : '',
            data: 'data-key="' + key + '" data-option="' + i + '"',
          });
        })
        .join('') +
      '</div></section>'
    );
  }
  function diagram() {
    const { a, mainW, other, span } = result;
    let parts = [mainW];
    if (other)
      parts =
        a.s === 'T' && a.w >= 135
          ? [other / 2, mainW, other / 2]
          : a.pos === 'R'
            ? [other, mainW]
            : [mainW, other];
    if (a.side) parts.push(a.side);
    return (
      '<div class="ruler" aria-label="' +
      brief('柜体分段宽度|キャビネット幅') +
      '">' +
      parts
        .map(
          (n, i) =>
            '<span style="flex:' +
            n +
            '" class="' +
            (a.side && i === parts.length - 1 ? 'extra' : '') +
            '">' +
            n +
            '</span>',
        )
        .join('') +
      '</div><div class="dimension">' +
      brief('总宽|合計幅') +
      ' ' +
      span +
      ' cm' +
      (limits.width ? ' · ' + brief('余量|残り') + ' ' + Number((limits.width - span).toFixed(1)) + ' cm' : '') +
      '</div>'
    );
  }
  function wizard() {
    $('wizStepper').innerHTML = steps
      .map(
        (name, i) =>
          '<button class="wstep ' +
          (step === i + 1 ? 'on' : '') +
          '" data-step="' +
          (i + 1) +
          '">' +
          (i + 1) +
          ' ' +
          brief(name) +
          '</button>',
      )
      .join('');
    const pages = step === 1 ? [9, 10] : refPages();
    const head =
      '<div class="wiz-step-head"><h3>' +
      t(steps[step - 1]) +
      '</h3><span class="wiz-step-no">' +
      (step === 1 ? 'Cleanup' : seriesName() + ' · ' + result.a.w + ' cm') +
      ' &nbsp; ' +
      step +
      ' / 6</span></div>';
    const refs =
      '<div class="refs">' +
      brief('手册原页|カタログ') +
      pages.map((n) => '<button data-img="p' + n + '">P.' + n + '</button>').join('') +
      '</div>';
    const selectedPlan = plans.find((x) => x[0] === plan);
    const activePlan =
      selectedPlan && step !== 1
        ? '<button class="plan-link" data-img="' +
          plan +
          '">' +
          brief('查看所选实景|選択プラン') +
          ' · ' +
          brief(selectedPlan[1]) +
          ' · P.' +
          selectedPlan[2] +
          '</button>'
        : '';
    $('wizBody').innerHTML =
      head +
      refs +
      activePlan +
      (step === 1
        ? first()
        : (step === 2 || step === 6 ? diagram() : '') +
          '<p class="step-note">' +
          brief('标价为切换后整套方案的未税差额。|金額は変更後のプラン全体の税抜差額です。') +
          '</p>' +
          result.groups
            .filter((x) => x.step === step)
            .map(drawGroup)
            .join(''));
    $('btnPrev').disabled = step === 1;
    $('btnNext').hidden = step === 6;
    $('btnFinish').hidden = step !== 6;
    $('quickQuote').hidden = step === 6;
    $('quickQuote').textContent = brief('报价|見積') + ' ' + money(result.total);
    $('wizTip').textContent = failedLimits ? t(fitNotes()[0]) : '';
    summary();
  }
  function fitNotes() {
    const notes = [];
    const format = (v) => v || '—';
    if (failedLimits) {
      const opening = format(failedLimits.width) + ' × ' + format(failedLimits.depth) + ' cm';
      notes.push('没有匹配尺寸：' + opening + '（宽 × 深）。以下为上一次配置的报价草稿，不适用于该筛选条件。|該当するサイズなし：' + opening + '（幅 × 奥行）。以下は前回仕様の仮見積で、入力寸法には適合しません。');
    } else if (limits.width || limits.depth) {
      const opening = format(limits.width) + ' × ' + format(limits.depth) + ' cm';
      notes.push('按输入净宽 × 最大进深 ' + opening + ' 筛选产品标称尺寸；安装余量及现场条件另核。|入力幅 × 最大奥行 ' + opening + ' による公称寸法の絞込み。施工余裕と現場条件は別途確認。');
    }
    if (result.a.side && (result.a.storage === 'tall' || result.a.top === '1'))
      notes.push('含侧高柜或顶柜时，整组最高点另核；所列主柜高度不代表整组高度。|トール収納・上置き付きは組合せ全体の最高点を別途確認。本体側高さは全体の高さではありません。');
    return notes;
  }
  function summary() {
    const { a, span, d, h, liters, total, notes } = result;
    const line = (key, val, last = false) =>
      '<div class="sum-row' +
      (last ? ' sum-total' : '') +
      '"><span class="k">' +
      brief(key) +
      '</span><span class="v">' +
      val +
      '</span></div>';
    $('sumBox').innerHTML =
      '<h4>' +
      t('报价合计|見積合計') +
      '</h4>' +
      line('系列|シリーズ', seriesName()) +
      line('总宽 × 深|幅 × 奥行', span + ' × ' + d + ' cm') +
      line('台盆|ボール', liters + ' L × ' + result.count) +
      line(a.s === 'T' ? '台高|高さ' : '盆高|高さ', h + ' cm') +
      (result.overall ? line('主柜含镜总高|本体側ミラー込み高さ', result.overall + ' cm') : '') +
      line('下柜|下台', brief(value('cab').label)) +
      line('门板|扉', a.door + ' · ' + brief(value('door').label)) +
      line('龙头|水栓', brief(value('tap').label)) +
      line('镜柜|ミラー', brief(value('mirror').label)) +
      line('日元未税|税抜合計', money(total)) +
      line('人民币折合|人民元', rmb(), true);
    $('warnings').innerHTML = [...fitNotes(), ...notes].map((x) => '<p>' + esc(t(x)) + '</p>').join('');
  }
  function switchView(next, go = step) {
    view = next;
    step = go;
    for (const b of document.querySelectorAll('[data-view]'))
      b.classList.toggle('active', b.dataset.view === view);
    for (const panel of document.querySelectorAll('.view-panel'))
      panel.classList.toggle('active', panel.id === 'view-' + view);
    if (view === 'quote') quote();
    else wizard();
    $('mainTabs').scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  function filter(next) {
    const old = limits;
    limits = next;
    const s = available(result.a.s).length ? result.a.s : Object.keys(series).find((s) => available(s).length);
    if (!s) {
      limits = old;
      failedLimits = { ...next };
      wizard();
      return;
    }
    failedLimits = null;
    const before = result;
    result = build(s === result.a.s ? result.a : { s }, limits);
    if (before.span !== result.span || before.a.s !== s) {
      plan = '';
      toast('已调整为可放入的配置，请确认。|設置可能な仕様に変更しました。');
    }
    $('wizTip').textContent = '';
    wizard();
  }
  $('wizBody').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    filter({ width: Number(data.get('width')), depth: Number(data.get('depth')) });
  });
  $('app').addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button || button.disabled) return;
    const b = button.dataset;
    if (b.img) {
      photo(b.img, button.parentElement.querySelector('.opt-name')?.textContent || button.textContent);
      return;
    }
    if (b.view) return switchView(b.view);
    if (b.step) return switchView('wizard', Number(b.step));
    if ('clear' in b) return filter({});
    if (b.mode) {
      mode = b.mode;
      wizard();
      return;
    }
    if (b.series) {
      $('wizTip').textContent = '';
      if (b.series !== result.a.s) {
        result = build({ s: b.series }, limits);
        plan = '';
      }
      return switchView('wizard', 2);
    }
    if (b.plan !== undefined) {
      $('wizTip').textContent = '';
      plan = plans[b.plan][0];
      result = build(plans[b.plan][4], limits);
      return switchView('wizard', 2);
    }
    if (b.key) {
      const group = result.groups.find((x) => x.key === b.key);
      const opt = group.options[b.option];
      if (opt === group.value) return;
      const next = build({ ...result.a, [b.key]: opt.id }, limits);
      const changed = result.groups.filter(
        (g) => g.key !== b.key && g.value.id !== '0' && next.a[g.key] !== g.value.id,
      );
      if (changed.length)
        toast(brief('已联动调整 · |連動変更 · ') + changed.map((x) => brief(x.title)).join('、'));
      result = next;
      plan = '';
      const top = button.getBoundingClientRect().top;
      wizard();
      const target = document.querySelector('[data-key="' + b.key + '"].on');
      if (target) {
        target.focus({ preventScroll: true });
        window.scrollBy({ top: target.getBoundingClientRect().top - top, behavior: 'instant' });
      }
    }
  });
  const customer = () =>
    ['customerName', 'customerPhone', 'customerNote'].map((id) => $(id).value.trim());
  const tableHead = () => ['部件|品目', '型号|品番', '数量|数量', '小计|金額'].map(t);
  const documentName = () => 'Cleanup ' + seriesName() + ' · ' + (failedLimits ? t('报价草稿 · 尺寸不匹配|仮見積・寸法不適合') : t('洗面柜报价单|洗面化粧台見積書'));
  const size = () =>
    t('总宽 × 深|幅 × 奥行') +
    ' ' +
    result.span +
    ' × ' +
    result.d +
    ' cm · ' +
    result.liters +
    ' L × ' +
    result.count +
    (result.overall ? ' · ' + brief('主柜总高|本体側高さ') + ' ' + result.overall + ' cm' : '') +
    ' · 2026.10 · P.' +
    refPages().join(' / ');
  const selected = () => result.groups.filter((x) => x.value.id !== '0');
  const specs = () => selected().map((g) => t(g.title) + ' ' + t(g.value.label));
  function configuration() {
    const pictures = ['cab', 'door', 'tap', 'mirror']
      .map((k) => {
        const item = value(k);
        return (
          '<button data-img="' +
          item.img +
          '"><img src="img/' +
          item.img +
          '.jpg" alt="' +
          esc(t(item.label)) +
          '"><span>' +
          brief(item.label) +
          '</span></button>'
        );
      })
      .join('');
    const items = selected()
      .map((g) => '<div><dt>' + brief(g.title) + '</dt><dd>' + t(g.value.label) + '</dd></div>')
      .join('');
    return '<section class="swatches">' + pictures + '</section><dl class="specs">' + items + '</dl>';
  }
  const totals = () => [
    [t('日元未税|税抜合計'), money(result.total)],
    [t('汇率|為替'), rate() || '—'],
    [t('折合人民币|人民元'), rmb()],
  ];
  function quote() {
    $('quoteDoc').innerHTML =
      '<header><h2>' +
      documentName() +
      '</h2><p>' +
      size() +
      '</p><p>' +
      customer().map((value, i) => value && t(contactLabels[i]) + ' ' + esc(value)).filter(Boolean).join(' · ') +
      '</p>' + fitNotes().map((x) => '<p class="quote-note">' + esc(t(x)) + '</p>').join('') + '</header>' +
      configuration() +
      '<table class="quote-table"><thead><tr>' +
      tableHead()
        .map((x) => '<th>' + x + '</th>')
        .join('') +
      '</tr></thead><tbody>' +
      result.rows
        .map(
          (x) =>
            '<tr><td><button data-step="' +
            x.step +
            '">' +
            t(x.label) +
            '</button></td><td>' +
            x.code +
            '</td><td>' +
            x.qty +
            '</td><td>' +
            money(x.price * x.qty) +
            '</td></tr>',
        )
        .join('') +
      '</tbody></table><div class="totals">' +
      totals()
        .map(([k, v]) => '<p><span>' + k + '</span><b>' + v + '</b></p>')
        .join('') +
      '</div>' +
      [...result.notes, disclaimer].map((x) => '<p class="quote-note">' + t(x) + '</p>').join('');
  }
  function exportRows() {
    return [
      [documentName()],
      [size()],
      ...fitNotes().map((x) => [t(x)]),
      contactLabels.map(t),
      customer(),
      ...specs().map((x) => [x]),
      tableHead(),
      ...result.rows.map((x) => [t(x.label), x.code, x.qty, x.qty * x.price]),
      ...totals(),
      ...result.notes.map((x) => [t(x)]),
      [t(disclaimer)],
    ];
  }
  $('btnCsv').onclick = () => {
    const cell = (x) =>
      '"' +
      String(x)
        .replace(/^(?=\s*[=+@\-])/, "'")
        .replaceAll('"', '""') +
      '"';
    const csv = exportRows()
      .map((row) => row.map(cell).join(','))
      .join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'Cleanup-' + seriesName() + '-' + result.span + 'cm.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $('sumCopy').onclick = async () => {
    const str = exportRows()
      .map((row) => row.join('\t'))
      .join('\n');
    try {
      await navigator.clipboard.writeText(str);
    } catch {
      const area = document.createElement('textarea');
      area.value = str;
      document.body.append(area);
      area.select();
      const copied = document.execCommand('copy');
      area.remove();
      if (!copied) return toast('复制失败，可从报价单导出 CSV。|コピーできません。CSV をご利用ください。');
    }
    toast('选型清单已复制|コピーしました');
  };
  for (const id of ['rate', 'quoteRate'])
    $(id).oninput = () => {
      $(id === 'rate' ? 'quoteRate' : 'rate').value = $(id).value;
      summary();
      if (view === 'quote') quote();
    };
  for (const id of ['customerName', 'customerPhone', 'customerNote']) $(id).oninput = quote;
  $('btnPrint').onclick = () => window.print();
  $('btnBack').onclick = () => switchView('wizard');
  $('btnNext').onclick = () => switchView('wizard', step + 1);
  $('btnPrev').onclick = () => switchView('wizard', step - 1);
  for (const id of ['btnFinish', 'quickQuote', 'sumToQuote']) $(id).onclick = () => switchView('quote');
  $('reset').onclick = () => {
    limits = {};
    failedLimits = null;
    result = build();
    mode = 'series';
    plan = '';
    $('wizTip').textContent = '';
    document.querySelectorAll('#app input').forEach((x) => (x.value = ''));
    switchView('wizard', 1);
  };
  $('langBar').onclick = (e) => {
    if (!e.target.dataset.lang) return;
    lang = e.target.dataset.lang;
    labels();
    wizard();
    if (view === 'quote') quote();
  };
  $('close').onclick = () => $('viewer').close();
  $('viewer').onclick = (e) => {
    if (e.target === $('viewer')) $('viewer').close();
  };
  $('detail').onclick = $('zoom').onclick = () => $('viewer').classList.toggle('large');
  labels();
  wizard();
})();
