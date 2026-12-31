(() => {
  'use strict';
  const C = Predencia,
    $ = (id) => document.getElementById(id),
    app = $('app');
  const disclaimer =
    '日元为未税材料价。大陆地区人民币参考价已含安装人工费，搬运和其他工程另计。|円は税抜材料価格。中国本土の人民元概算は据付人工費込み。搬入・別途工事費を除く。';
  const customSteps = [
    '起始方案|プラン',
    '尺寸与浴缸|サイズ・浴槽',
    '墙面与地面|壁・床',
    '台面与淋浴|水栓',
    '门|ドア',
    '顶面与通风|天井・換気',
    '配件|オプション',
  ];
  const defaults = C.defaults;
  let x = defaults(),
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
  const cny = (n) => selectorCny(n + Math.round(n / 10), rate, 120);
  const convert = (n) => {
    const amount = cny(n);
    return amount === null ? '—' : 'CNY ' + fmt(amount);
  };
  const label = (o) => t(o.name) + (o.code ? ' · ' + o.code : '');
  const page = (p) => (p ? 'P' + p : '');
  const join = (items) => items.filter(Boolean).join(' · ');
  function picture(img, name) {
    if (!img) return '';
    return `<button class="picture" data-zoom="${img}" aria-label="${esc(t('放大|拡大') + ' ' + name)}"><img alt="${esc(name)}" src="img/${img}.webp"><span>⤢</span></button>`;
  }
  function card(key, id, name, img = '', desc = '', price = '', disabled = false) {
    const active =
      key === 'mode' ? Math.max(0, -x.plan) === id : key === 'extras' ? x.extras.includes(id) : x[key] === id;
    return `<div class="choice opt-card ${disabled ? 'disabled' : active ? 'on' : ''}">${picture(img, name)}<button data-key="${key}" data-value="${id}" aria-pressed="${!!active}" ${disabled ? 'disabled' : ''}><strong>${name}</strong>${desc ? '<small>' + desc + '</small>' : ''}${price ? '<b>' + price + '</b>' : ''}</button></div>`;
  }
  function block(name, cards, hint = '', cls = '') {
    return `<section class="opt-block field ${cls}"><h3>${name}</h3>${hint ? '<p>' + hint + '</p>' : ''}<div class="options">${cards}</div></section>`;
  }
  function select(key, name, values) {
    return `<label>${t(name)}<select data-select="${key}">${values.map((v) => '<option ' + (v === x[key] ? 'selected' : '') + ' value="' + v + '">' + v + ' mm</option>').join('')}</select></label>`;
  }

  const seriesName = () => t('PREDENCIA 整体浴室|プレデンシア', true);
  const adjusted = (n) => (n < 0 ? '−' + yen(-n) : n > 0 ? '+' + yen(n) : '');
  const planName = () =>
    t(
      C.plans[x.plan]?.name ||
        (x.plan === -1 ? '标准尺寸自由选配|規格サイズ' : '定尺自由选配|ぴったりサイズ'),
    );
  // Custom accessory selection supports one of each model; never absorb a paid duplicate silently.
  function overlapExtras() {
    const base = C.editable({ ...x, extras: [] });
    if (!base) return [];
    const options = m.groups.find((g) => g.key === 'extras')?.options || [];
    return x.extras.filter((id) => base.extras.includes(id))
      .map((id) => options.find((a) => a.id === id)?.name || String(id));
  }
  function overlapMessage() {
    const names = overlapExtras();
    if (!names.length) return '';
    return t('以下额外配件与原套装内含配件重复：|下記の追加部品は元セットの内蔵部品と重複します：') +
      names.map((name) => t(name)).join('、') +
      '。' + t('逐项选配每款仅支持一件，转换将取消重复增配及对应费用；需要额外一件时请保留套装模式。|個別選択は各1点のみで、変更すると重複追加分とその費用が除かれます。追加分が必要な場合はセットプランのままにしてください。');
  }
  function model() {
    const c = C.configure(x),
      p = C.plans[x.plan];
    const rows = c.rows.map((r) => ({
      key: t(r.title),
      value: label(r),
      img: r.img,
      ref: page(r.page),
      amount: r.amount,
    }));
    const warning = p
      ? '按原册整套价格加选配件。实景图为示例，尺寸变化时部件可能调整。|掲載セット価格に追加品を加算。サイズにより写真と仕様が異なる場合があります。'
      : x.plan === -1
        ? '标准基价由 P38–48 实景方案扣回所列差价估算。请复核配置及安装条件。|規格価格はP38–48の掲載差額から逆算した概算。仕様と設置条件を要確認。'
        : '外寸按 P109 查价，另计配件差价。订货前请核对安装空间、给排水与设备兼容性。|外寸別の基本価格に変更差額を加算。発注前に設置寸法・給排水・機器の適合を確認してください。';
    const detail =
      pair(t('住宅|設置先', true), t(C.buildings[x.building], true)) +
      pair(t('浴缸|浴槽', true), t(C.material, true)) +
      pair(t(p ? '套装价|セット価格' : '基价|基本価格', true), yen(c.price));
    return {
      ...c,
      rows,
      warning,
      title: planName(),
      detail,
      sumLabel: t('未税合计|税抜合計', true),
      money: yen(c.total),
    };
  }
  function start() {
    const building = block(
      t('住宅类型|設置先'),
      C.buildings.map((n, i) => card('building', i, t(n))).join(''),
      '',
      'wide',
    );

    const mode = block(
      t('选型方式|選び方'),
      card('mode', 0, t('手册套装|掲載プラン'), '', t('按规格查整套价|サイズ別セット価格')) +
        card('mode', 1, t('标准尺寸自由选配|規格サイズ'), '', t('6 种规格与部件|6サイズ・部材選択')) +
        card('mode', 2, t('定尺自由选配|ぴったりサイズ'), '', t('外寸每档 25 mm|外寸25 mm刻み')),
    );
    if (x.plan < 0)
      return (
        building +
        mode +
        '<section class="field bill"><h3>' +
        planName() +
        '</h3><p>' +
        t(
          x.plan === -2
            ? '下一步按开间和进深查价，并选择适配的浴缸。|次に間口・奥行と対応浴槽を選択。'
            : '下一步选择规格和浴缸，按实景方案推算基价。|次に規格サイズと浴槽を選択。基本価格は掲載プランから逆算。',
        ) +
        '</p>' +
        picture('plan' + (x.source ?? (x.building ? 9 : 3)), seriesName()) +
        '</section>'
      );
    const section = (title, detail) => {
      const cards = C.plans
        .map((p, i) => {
          if (i >= 3 !== detail) return '';
          const prices = Object.values(p.prices[x.building]);
          if (!prices.length) return '';
          return card(
            'plan',
            i,
            t(p.name),
            'plan' + i,
            join([page(p.page), t(C.material, true), t(C.floorNames[p.floor], true)]),
            yen(Math.min(...prices)) + (lang === 'ja' ? '～' : ' 起'),
          );
        })
        .join('');
      return block(
        t(title),
        cards,
        t(
          '点图放大，点文字选中方案。下一步可切换规格并查阅原册明细。|写真で拡大、文字で選択。次の画面でサイズと掲載明細を確認できます。',
        ),
        'wide',
      );
    };
    return (
      building + mode + section('推荐套装|ピックアッププラン', false) + section('实景方案|プラン詳細', true)
    );
  }
  function dimensions() {
    return (
      '<section class="field opt-block"><h3>' +
      t('浴室外寸|ユニット外寸') +
      ' · P' +
      109 +
      '</h3><p>' +
      t('开间每档 25 mm，公寓或楼上最大 2150 mm。|間口は25 mm刻み、階上設置は最大2150 mm。') +
      '</p><div class="options">' +
      select('w', '开间|間口', C.widths(x.building)) +
      select('d', '进深|奥行', C.depths) +
      '</div><div class="measures">' +
      pair(t('基础套装|基本セット'), yen(m.price)) +
      '</div><details class="bill"><summary>' +
      t('查看原册尺寸价格表|対応サイズ・価格表') +
      '</summary>' +
      picture('matrix', t('定尺表|価格表')) +
      '</details></section>'
    );
  }
  function body() {
    if (!step) return start();
    const p = C.plans[x.plan];
    const fields = m.groups
      .filter((g) => g.step === step - 1)
      .map((g) => {
        const cards = g.options
          .map((a) =>
            card(
              g.key,
              a.id,
              t(a.name),
              a.img,
              a.code,
              a.disabled ? t('不适用|非対応') : g.key === 'size' ? yen(a.price) : adjusted(a.price),
              a.disabled,
            ),
          )
          .join('');
        return block(t(g.title) + ' · ' + page(g.page), cards, t(g.hint || ''), g.style || '');
      })
      .join('');
    if (step !== 1) return fields;
    if (!p) return x.plan === -2 ? dimensions() + fields : fields;
    const draft = C.editable(x);
    let edit = '';
    if (draft) {
      const estimate = C.configure(draft).total;
      edit =
        '<div class="field">' +
        action('edit', t('以此方案逐项选配|この仕様から変更'), 'btn btn-solid') +
        '<p>' +
        t('按所选规格和部件重新计价|選択サイズと部材で再計算') +
        ' · ' +
        yen(estimate) +
        (estimate === m.total
          ? ''
          : ' · ' + t('与整套价相差|セットとの差額') + ' ' + adjusted(estimate - m.total)) +
        '</p>' +
        (overlapMessage() ? '<p class="warning">' + esc(overlapMessage()) + '</p>' : '') +
        '</div>';
    }
    const summary = m.rows
      .slice(2)
      .filter((r) => !r.img && r.ref === page(p.page))
      .map((r) => pair(r.key, r.value))
      .join('');
    return (
      fields +
      edit +
      '<section class="field bill"><h3>' +
      planName() +
      ' · P' +
      p.page +
      '</h3><div class="measures">' +
      summary +
      '</div><p>' +
      t(m.warning) +
      '</p><div class="plan-detail">' +
      picture('plan' + x.plan, planName()) +
      picture('detail' + x.plan, t('原册明细|掲載仕様')) +
      '</div></section>'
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
      pair(t('大陆含安装|中国本土・据付込', true), `<span id="converted">${convert(m.total)}</span>`) +
      '</div>'
    );
  }
  const exchange = () =>
    `<label for="rate">${t('汇率|為替')} · 1 JPY = CNY</label><input id="rate" type="number" step="any" min="0" inputmode="decimal" value="${esc(rate)}" placeholder="${t('输入当日汇率|レートを入力', true)}">`;
  const reportLabel = () => t('报价单|見積書');
  function side() {
    return `<aside class="wizard-summary"><div class="rate-box">${exchange()}<p class="rate-hint">${t(disclaimer, true)}</p></div>
 <div class="sum-box"><h4>${seriesName()}</h4>${pair(t('方案|プラン', true), m.title)}${pair(t('规格或外寸|サイズ・外寸', true), m.size)}${m.detail}
 ${totals()}<p class="rate-hint">${t(m.warning, true)}</p></div>
 <div class="summary-actions">${go(7, reportLabel(), 'btn btn-accent')}${action('copy', t('复制清单|コピー'))}</div>
 <div class="dl-box"><div class="dl-box-title">Takara Standard · 2026.12</div><a class="download-link" href="https://pan.baidu.com/s/1JYGDM35u48D9WZlIXSNotw?pwd=n8c9" target="_blank" rel="noopener">${t('手册|カタログ')} PDF ↗</a><p>${t('提取码|パスワード')} <code>n8c9</code> · ${t('P 为印刷页码|Pは冊子頁', true)}</p></div></aside>`;
  }
  const colNames = () => [t('项目|項目'), t('选型明细|仕様'), t('手册|頁'), t('未税日元|税抜円')];
  const rowValues = (r) => [
    r.key,
    r.value,
    r.ref,
    typeof r.amount === 'number' ? (r.amount < 0 ? adjusted(r.amount) : yen(r.amount)) : r.amount,
  ];
  const heading = () => 'Takara Standard · ' + seriesName() + ' · ' + reportLabel();
  function report() {
    return `<div class="tools no-print">${go(last, '← ' + t('返回选型|選定に戻る'))}${action('copy', t('复制清单|コピー'))}${action('csv', 'CSV ↓')}${action('print', t('打印|印刷') + ' / PDF', 'btn btn-solid')}</div>
 <div class="customer-form no-print"><label>${t('项目名称|物件名')}<input maxlength="80" id="project" value="${esc(project)}"></label><label>${t('备注|備考')}<input id="note" maxlength="300" value="${esc(note)}"></label><div>${exchange()}</div></div>
 <article class="survey-doc paper"><h2>${heading()}</h2><p>2026.12 · ${planName()} · ${new Date().toLocaleDateString('sv-SE')}</p>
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
    $('productTitle').textContent = t('PREDENCIA 整体浴室选型|プレデンシア', true);
    $('productIntro').textContent =
      '2026.12 · ' +
      t(
        '按手册套装、标准尺寸或定尺选配铸铁珐琅浴室，生成配置与报价。|掲載プラン・規格サイズ・ぴったりサイズから鋳物ホーローバスを選定。',
        true,
      );
    $('start').textContent = (step === 7 ? reportLabel() : t('开始选型|選定へ', true)) + ' ↓';
    document.querySelectorAll('[data-lang]').forEach((el) => {
      const on = lang === el.dataset.lang;
      el.classList.toggle('active', on);
      el.setAttribute('aria-pressed', on);
    });
    const tabs =
      '<div class="app-tabs">' +
      go(last, t('选型向导|選定ガイド'), 'tab-btn' + (step !== 7 ? ' active' : '')) +
      go(7, reportLabel(), 'tab-btn' + (step === 7 ? ' active' : '')) +
      action('reset', '↺ ' + t('重选|リセット', true), 'reset') +
      '</div>';
    if (step === 7) {
      app.innerHTML = tabs + report();
      return;
    }
    const steps = x.plan < 0 ? customSteps : [customSteps[0], '规格与明细|サイズ・明細', '增配|追加品'];
    const end = steps.length - 1;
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
      (step !== end ? go(7, reportLabel().split(' / ')[0], 'btn btn-line mobile') : '') +
      go(
        step === end ? 7 : step + 1,
        (step === end ? reportLabel() : t('下一步|次へ', true)) + ' →',
        'btn btn-solid',
      );
    app.innerHTML =
      tabs +
      `<section class="view-panel active"><div class="wizard-layout"><div class="wizard-main"><nav class="wiz-stepper">${nav}</nav>
 <div class="wiz-step-head"><div class="wiz-step-no">STEP ${step + 1} / ${steps.length} · ${seriesName()}</div><h3>${t(steps[step])}</h3></div>
 ${body()}<div class="bottom">${controls}</div></div>${side()}</div></section>`;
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
      [heading(), '2026.12', planName()],
      [project, note],
      colNames(),
      ...m.rows.map(rowValues),
      [m.sumLabel, m.money, rateText(), t('大陆含安装|中国本土・据付込') + ' ' + convert(m.total)],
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
    a.download = 'Takara-' + 'PREDENCIA' + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  function update(key, value) {
    if ((key === 'mode' && value === Math.max(0, -x.plan)) || x[key] === value) return;
    if (key === 'building') {
      x.building = value;
      if (x.plan >= 0 && !Object.keys(C.plans[x.plan].prices[value]).length) {
        x.plan = 1;
        x.size = 0;
      }
    } else if (key === 'plan' || key === 'mode') {
      if (x.edited && !confirm(t('载入方案将重置当前部件，继续吗？|現在の仕様をリセットしますか？'))) return;
      x = defaults(key === 'mode' ? (value ? -value : 1) : value, x.building);
    } else {
      x.edited = true;
      if (key === 'extras')
        x.extras = x.extras.includes(value) ? x.extras.filter((id) => id !== value) : [...x.extras, value];
      else x[key] = value;
    }
    render();
    if (key !== 'plan' && m.changed.length)
      toast(t('已同步调整 |変更済み ', true) + m.changed.map((title) => t(title, true)).join(' · '));
  }
  function navigate(i) {
    step = i;
    if (i < 7) last = i;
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
      $('large').classList.remove('actual');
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
    else if (act === 'edit') {
      const next = C.editable(x);
      if (next) {
        const warning = overlapMessage();
        if (warning && !confirm(warning + '\n' + t('确认转换？|変更しますか？'))) return;
        x = next;
        navigate(1);
      }
    } else if (act === 'print') window.print();
    else if (act === 'reset' && confirm(t('清空配置并重新开始？|リセットしますか？'))) {
      x = defaults();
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
  $('large').onclick = () => $('large').classList.toggle('actual');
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
