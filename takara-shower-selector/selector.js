(() => {
  'use strict';
  const C = Shower,
    $ = (id) => document.getElementById(id),
    app = $('app');
  const disclaimer =
    '手册未税参考价，不含消费税、搬运、安装及工程费。尺寸和设备安装条件须复核。|税抜参考価格。消費税・搬入・取付・工事費別途。寸法や機器の設置条件は要確認。';
  const customSteps = [
    '起始方案|プラン',
    '尺寸|サイズ',
    '墙面与地面|壁・床',
    '淋浴|水栓',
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
  const cny = (n) => selectorCny(n, rate);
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
    const active = key === 'extras' ? x.extras.includes(id) : x[key] === id;
    return `<div class="choice opt-card ${disabled ? 'disabled' : active ? 'on' : ''}">${picture(img, name)}<button data-key="${key}" data-value="${id}" aria-pressed="${!!active}" ${disabled ? 'disabled' : ''}><strong>${name}</strong>${desc ? '<small>' + desc + '</small>' : ''}${price ? '<b>' + price + '</b>' : ''}</button></div>`;
  }
  function block(name, cards, hint = '', cls = '') {
    return `<section class="opt-block field ${cls}"><h3>${name}</h3>${hint ? '<p>' + hint + '</p>' : ''}<div class="options">${cards}</div></section>`;
  }
  function select(key, name, values) {
    return `<label>${t(name)}<select data-select="${key}">${values.map((v) => '<option ' + (v === x[key] ? 'selected' : '') + ' value="' + v + '">' + v + ' mm</option>').join('')}</select></label>`;
  }

  const seriesName = () => t('定尺整体淋浴房|ぴったりサイズシャワーユニット', true);
  const adjusted = (n) => (n < 0 ? '−' + yen(-n) : n > 0 ? '+' + yen(n) : '');
  const planName = () =>
    x.plan < 0
      ? t('自由选配|自由設計')
      : t(C.plans[x.plan].name) + (x.edited ? t(' · 已调整| · 変更済み') : '');
  function model() {
    const c = C.configure(x);
    const rows = c.rows.map((r) => ({
      key: t(r.title),
      value: label(r),
      img: r.img,
      ref: page(r.page),
      amount: r.amount,
    }));
    const source = C.plans[x.plan];
    if (source)
      rows.unshift({
        key: t('参考场景|参考プラン'),
        value: planName(),
        ref: page(source.page),
        img: 'plan' + x.plan,
        amount: '',
      });
    let warning =
      '按 P16 基价及所选配件逐项合计。下单前请确认门洞、窗位及安装条件。|P16の基本価格と選択部材の合計。開口・窓位置・設置条件は要確認。';
    if (x.plan === 3)
      warning =
        '住宅改造示例的基价有差异，P15 标注 417,000 円，P16 对应 408,700 円。按 P16 实选尺寸计价，订货前请核价。|P15の基本価格とP16の表に差異があります。P16を採用。発注前に要確認。';
    else if (source)
      warning =
        '参考原册场景搭配，合计按 P16 基价及所选部件计算，可能与整套约价不同。|写真プランを参考にP16の価格と選択部材で計算。概算とは差があります。';
    const detail =
      pair(t('平面最小安装|平面最小設置', true), c.space) +
      pair(t('P26 图示外高（另核净高）|P26 図示外高さ（必要高さは要確認）', true), (x.h ? 2355 : 2215) + ' mm') +
      pair(t('墙面|パネル', true), c.wall.code + (x.design === 2 ? ' + ' + c.around.code : '')) +
      pair(t('地面|床', true), c.floor.code) +
      pair(t('门位|ドア', true), c.hand.name + ' · ' + c.clear) +
      pair(t('基价|基本価格', true), yen(c.price));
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
    const cards =
      card(
        'plan',
        -1,
        t('自由选配|自由設計'),
        'custom',
        t('自选外寸、门位和部件|外寸・ドア・部材を選ぶ'),
        t('基础套装|基本セット', true) + ' ' + yen(C.base(750, 775, 0)) + (lang === 'ja' ? '～' : ' 起'),
      ) +
      C.plans
        .map((p, i) =>
          card(
            'plan',
            i,
            t(p.name),
            'plan' + i,
            'P' +
              p.page +
              ' · ' +
              p.w +
              ' × ' +
              p.d +
              ' mm · ' +
              t(p.ct ? '带台面|カウンターあり' : '无台面|カウンターなし', true),
            t('原册约 |写真セット約', true) + yen(p.approx),
          ),
        )
        .join('');
    let s = block(
      t('从基础套装或场景开始|プランを選択'),
      cards,
      t(
        '点图放大，点下方文字载入方案。选择后可逐项调整，切换方案会重置部件。|画像で拡大、文字で読込。プラン変更時は仕様がリセットされます。',
      ),
      'wide',
    );
    if (x.plan >= 0)
      s +=
        '<section class="field bill"><h3>' +
        t('原册配置与约价|写真セット明細') +
        ' · ' +
        page(C.plans[x.plan].page) +
        '</h3><p>' +
        t(m.warning) +
        '</p>' +
        picture('detail' + x.plan, planName()) +
        '</section>';
    return s;
  }
  function dimensions() {
    const ct = block(
      t('基础套装|基本セット') + ' · P16',
      [0, 1]
        .map((i) =>
          card(
            'ct',
            i,
            t(i ? '带一体式台面|カウンターあり' : '无台面|カウンターなし'),
            'base' + i,
            t('最小外深 |最小奥行 ', true) + (i ? 1175 : 775) + ' mm',
            yen(C.base(x.w, Math.max(x.d, i ? 1175 : 775), i)),
          ),
        )
        .join(''),
      t('选择带台面时，外深不足 1175 mm 会自动调至 1175 mm。|カウンターありの最小奥行は1175 mm。'),
      'wide base-sizes',
    );
    const size =
      '<section class="opt-block field"><h3>' +
      t('淋浴房外寸|ユニット外寸') +
      ' · P16</h3><p>' +
      t('宽度和进深每档 25 mm。|間口・奥行は25 mm刻み。') +
      '</p><div class="options">' +
      select('w', '外宽|間口', C.widths) +
      select(
        'd',
        '外深|奥行',
        C.depths.filter((v) => !x.ct || v >= 1175),
      ) +
      '</div><div class="measures">' +
      pair(t('室内净尺寸|内寸'), m.inner) +
      pair(t('最小安装空间|最小設置寸法'), m.space) +
      '</div>' +
      picture('size', t('外寸与安装示意|寸法図') + ' · P26') +
      '</section>';
    const height = block(
      t('室内高度|室内高さ') + ' · P16',
      card('h', 0, 'F · 1990 mm', 'h0') + card('h', 1, 'K · 2130 mm', 'h1'),
      t('两种高度同价。|F・K同価格。'),
      'wide base-sizes',
    );
    return ct + size + height;
  }
  function body() {
    if (!step) return start();
    return (
      (step === 1 ? dimensions() : '') +
      m.groups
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
                a.disabled ? t('不适用|非対応') : adjusted(a.price),
                a.disabled,
              ),
            )
            .join('');
          return block(t(g.title) + ' · ' + page(g.page), cards, t(g.hint || ''), g.style || '');
        })
        .join('') +
      (step === 6
        ? '<section class="field bill"><h3>' +
          t('安装件原表|設置用別売部品') +
          ' · P26</h3>' +
          picture('install', t('安装件|設置用別売部品')) +
          '</section>'
        : '')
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
 <div class="sum-box"><h4>${seriesName()}</h4>${pair(t('方案|プラン', true), m.title)}${pair(t('外宽深 · 内高|外寸・内高', true), m.size)}${m.detail}
 ${totals()}<p class="rate-hint">${t(m.warning, true)}</p></div>
 <div class="summary-actions">${go(7, reportLabel(), 'btn btn-accent')}${action('copy', t('复制清单|コピー'))}</div>
 <div class="dl-box"><div class="dl-box-title">Takara Standard · 2026.12</div><a class="download-link" href="https://pan.baidu.com/s/1gLOGFpLo49duKg7g_PFjDg?pwd=fefh" target="_blank" rel="noopener">${t('手册|カタログ')} PDF ↗</a><p>${t('提取码|パスワード')} <code>fefh</code> · ${t('P 为印刷页码|Pは冊子頁', true)}</p></div></aside>`;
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
    $('productTitle').textContent = t('定尺整体淋浴房选型|ぴったりサイズシャワーユニット', true);
    $('productIntro').textContent =
      '2026.12 · ' +
      t(
        '按 25 mm 步长定尺，搭配珐琅墙板、花洒和门，生成配置报价。|25 mm刻みでサイズを選び、壁パネル・水栓・ドアを組み合わせて見積書を作成。',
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
    const steps = customSteps;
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
    a.download = 'Takara-' + 'Shower-Unit' + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  function update(key, value) {
    if (key === 'plan') {
      if (x.edited && !confirm(t('载入方案将重置当前部件，继续吗？|現在の仕様をリセットしますか？'))) return;
      x = defaults(value);
    } else {
      x.edited = true;
      if (key === 'extras')
        x.extras = x.extras.includes(value) ? x.extras.filter((id) => id !== value) : [...x.extras, value];
      else x[key] = value;
      if (x.ct && x.d < 1175) x.d = 1175;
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
