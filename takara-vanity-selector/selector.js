(() => {
  'use strict';
  const C = Washstand,
    $ = (id) => document.getElementById(id),
    app = $('app');
  const disclaimer =
    '手册未税参考价，不含消费税、搬运、安装及工程费。尺寸和设备安装条件须复核。|税抜参考価格。消費税・搬入・取付・工事費別途。寸法や機器の設置条件は要確認。';
  const customSteps = [
    '系列|シリーズ',
    '台盆与尺寸|ボウル・寸法',
    '门板与饰面|扉・仕上げ',
    '给排水|水栓・排水',
    '镜柜|ミラー',
    '收纳与配件|収納・小物',
  ];
  const modes = ['自由选配|自由設計', '实景方案|写真セット'];
  const defaults = C.defaults;
  const covers = [0, 15, 32, 47, 53, 57, 68, 71];
  const features = [
    '石英石、偏置与双盆|クォーツ・片寄せ・ツイン',
    '高背、平台与台上盆|ハイバック・フラット・ベッセル',
    '珐琅盆与珐琅柜体|ホーローボウル・キャビネット',
    '平台可按厘米定尺|フラットは1cm刻み',
    '开放式下柜与台上盆|オープン・ベッセル',
    '人造石或珐琅盆|人造大理石・ホーロー',
    '进深 30 cm，独立洗手区|奥行30 cmの手洗い',
    '轮椅可近身，低位开关|車イス対応・低位置スイッチ',
  ];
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
  const cny = (n) => selectorCny(n, rate);
  const convert = (n) => {
    const amount = cny(n);
    return amount === null ? '—' : 'CNY ' + fmt(amount);
  };
  const label = (o) => t(o.name) + (o.code ? ' · ' + o.code : '');
  const page = (p) => (p ? 'P' + p : '');
  const join = (items) => items.filter(Boolean).join(' · ');
  const seriesName = (s) => t(C.series[s]);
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
    return `<label>${t(name)}<select data-select="${key}">${values.map((v) => '<option ' + (v === x[key] ? 'selected' : '') + ' value="' + v + '">' + v + ' cm</option>').join('')}</select></label>`;
  }

  const scenes = (s) => VanityScenes.filter((a) => a.s === s);
  const sceneName = (a) =>
    'P' + a.page + ' · ' + t('方案|プラン', true) + ' ' + String(scenes(a.s).indexOf(a) + 1).padStart(2, '0');
  function sceneDoor(a) {
    const jp = a.spec
      .split('扉')[1]
      ?.split(/引手|ボウル|カウンター|\(/)[0]
      .replace(/^[\s:：]+/, '')
      .trim();
    if (!jp) return undefined;
    const group = a.spec.match(/グループ\s*(\d+)/)?.[1];
    return C.doors[a.s].find(
      (d) => d.name.split('|')[1] === jp && (!group || d.group === Number(group) - 1),
    );
  }
  function model() {
    const sumLabel = t('未税合计|税抜合計', true);
    if (x.mode) {
      const a = VanityScenes[x.scene],
        ref = page(a.page),
        title = sceneName(a),
        size = 'W ' + a.width + ' cm',
        door = sceneDoor(a);
      const rows = [
        {
          key: t('实景方案|写真セット'),
          value: join([title, size, door && t(door.name)]),
          img: 'photo' + a.id,
          ref,
          amount: '',
        },
        {
          key: t(a.main === a.total ? '整套配置|セット一式' : '洗面主体|洗面本体'),
          value: esc(a.spec),
          img: 'bill' + a.id,
          ref,
          amount: a.main,
        },
        { key: t('龙头型号|水栓品番'), value: esc(a.tap), ref, amount: '' },
      ];
      if (a.total > a.main)
        rows.push({
          key: t('其余配套|その他'),
          value: t('详见原册配置表|写真セット明細参照'),
          ref,
          amount: a.total - a.main,
        });
      const warning =
        a.id === 69
          ? '原册套价不含镜子。|ミラー別売。'
          : '按原册整套计价，宽度为方案总宽。图中陈设以原册明细为准。|写真セット価格。間口はプラン全体。明細をご確認ください。';
      return {
        sumLabel,
        title,
        size,
        rows,
        warning,
        a,
        total: a.total,
        money: yen(a.total),
        detail: pair(t('龙头|水栓', true), esc(a.tap)),
      };
    }
    const c = C.configure(x);
    const size = 'W ' + c.width + ' × D ' + c.dimensions[1] + ' × H ' + x.height + ' cm';
    const title = t(C.types[x.s][x.kind][0]);
    const rows = [
      { key: t('台面宽深高|間口・奥行・高さ'), value: size, ref: page(C.basePages[x.s]), amount: '' },
      ...c.rows.map((r) => ({
        key: t(r.key),
        value: label(r),
        img: r.img,
        ref: page(r.page),
        amount: r.amount,
      })),
    ];
    let detail =
      (c.door ? pair(t('门板|扉', true), label(c.door)) : '') +
      pair(t('镜柜|ミラー', true), t(c.mirror.name, true));
    if (c.occupied !== c.width) {
      const key = t('含高柜总宽|トール込間口'),
        value = c.occupied + ' cm';
      rows.push({ key, value, ref: '', amount: '' });
      detail += pair(key, value);
    }
    return {
      ...c,
      rows,
      title,
      size,
      detail,
      sumLabel,
      money: yen(c.total),
      warning:
        '按已选项目计价。图片为款式示意，订货前请核对型号、左右方向与现场尺寸。|選択項目の合計。画像は参考です。発注前に品番・左右・設置寸法をご確認ください。',
    };
  }
  function start() {
    return (
      block(
        t('选型方式|選び方'),
        modes
          .map((n, i) =>
            card(
              'mode',
              i,
              t(n),
              '',
              i
                ? t('按手册配图与套价选整套|写真からセットを選ぶ')
                : t('按尺寸选部件，逐项计价|寸法と部材を選ぶ'),
            ),
          )
          .join(''),
        '',
        'wide',
      ) +
      block(
        t('产品系列|商品シリーズ'),
        C.series
          .map((n, s) =>
            card(
              's',
              s,
              t(n),
              'photo' + covers[s],
              t(features[s]) +
                '<br>' +
                C.ranges[s] +
                ' cm · ' +
                scenes(s).length +
                ' ' +
                t('套实景|プラン', true),
            ),
          )
          .join(''),
        t('宽度为主柜范围。点击图片放大，点击图下文字选择。|間口は下台の範囲。画像で拡大、文字で選択。'),
        'wide',
      )
    );
  }
  function gallery() {
    const a = m.a;
    return (
      block(
        t('实景方案|写真セット'),
        scenes(x.s)
          .map((o) => {
            const d = sceneDoor(o);
            return card(
              'scene',
              o.id,
              sceneName(o),
              'photo' + o.id,
              join(['W ' + o.width + ' cm', d && t(d.name, true)]),
              yen(o.total),
            );
          })
          .join(''),
        t('选择方案后可在下方放大原册价格表。|選択後、下の明細を拡大できます。'),
        'wide',
      ) +
      '<section class="field bill"><h3>' +
      sceneName(a) +
      ' · ' +
      yen(a.total) +
      '</h3><p>' +
      t(m.warning) +
      '</p>' +
      picture('bill' + a.id, sceneName(a)) +
      '</section>'
    );
  }
  function dimensions() {
    const kind = block(
      t('台盆形式|カウンタータイプ'),
      C.types[x.s]
        .map(([n, img], i) =>
          card(
            'kind',
            i,
            t(n),
            img,
            C.widths[x.s].filter((w) => C.bases(x.s, i, w).length).join(' / ') + ' cm',
          ),
        )
        .join(''),
      page(C.basePages[x.s]),
    );
    const cut = m.limits;
    let hint = t('进深|奥行') + ' ' + m.dimensions[1] + ' cm';
    let input = '';
    if (cut) {
      const unit = x.s === 6 ? 0.1 : 1;
      hint += ' · ' + t('可调宽度|対応間口') + ' ' + cut.join('–') + ' cm';
      input =
        '<label>' +
        t('实际宽度|仕上間口') +
        ' (cm)<input type="number" data-select="actual" min="' +
        cut[0] +
        '" max="' +
        cut[1] +
        '" step="' +
        unit +
        '" value="' +
        m.width +
        '"></label>';
      if (x.s !== 6)
        hint += ' · ' + t('非标加价|間口変更') + ' ' + yen(x.s === 3 ? 26500 : x.kind === 2 ? 1500 : 2000);
    }
    return (
      kind +
      '<section class="opt-block field"><h3>' +
      t('尺寸|寸法') +
      '</h3><p>' +
      hint +
      '</p><div class="options">' +
      select('width', '标准宽度|規格間口', m.picks) +
      input +
      select('height', '台面高度|カウンター高さ', m.dimensions[0]) +
      '</div></section>'
    );
  }
  function body() {
    if (!step) return start();
    if (x.mode) return gallery();
    return (
      (step === 1 ? dimensions() : '') +
      m.groups
        .filter((g) => g.step === step)
        .map((g) =>
          block(
            t(g.title) + ' · ' + page(g.page),
            g.options
              .map((o) => {
                const amount = o.display ?? o.price;
                return card(
                  g.key,
                  o.id,
                  t(o.name),
                  o.img,
                  o.code,
                  o.disabled ? t('不兼容|非対応') : amount ? yen(amount) : '',
                  o.disabled,
                );
              })
              .join(''),
            t(g.hint),
            g.style,
          ),
        )
        .join('')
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
 <div class="sum-box"><h4>${seriesName(x.s)}</h4>${pair(t('方案|プラン', true), m.title)}${pair(t('尺寸|寸法', true), m.size)}${m.detail}
 ${totals()}<p class="rate-hint">${t(m.warning, true)}</p></div>
 <div class="summary-actions">${go(6, reportLabel(), 'btn btn-accent')}${action('copy', t('复制清单|コピー'))}</div>
 <div class="dl-box"><div class="dl-box-title">Takara Standard · 2026.9</div><a class="download-link" href="https://pan.baidu.com/s/1dAVxZSkq0Haz8q__rBbE6Q?pwd=i1m5" target="_blank" rel="noopener">${t('手册|カタログ')} PDF ↗</a><p>${t('提取码|パスワード')} <code>i1m5</code> · ${t('P 为印刷页码|Pは冊子頁', true)}</p></div></aside>`;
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
    $('productTitle').textContent = t('洗面柜选型|洗面化粧台', true);
    $('productIntro').textContent =
      '2026.9 · ' +
      t(
        '从 72 套实景中挑选，或按尺寸搭配洗面柜、龙头与镜柜。|72の写真セットから選ぶ、または寸法に合わせて下台・水栓・ミラーを組み合わせる。',
        true,
      );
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
    const steps = x.mode ? [customSteps[0], modes[1]] : customSteps;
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
      (step !== end ? go(6, reportLabel().split(' / ')[0], 'btn btn-line mobile') : '') +
      go(
        step === end ? 6 : step + 1,
        (step === end ? reportLabel() : t('下一步|次へ', true)) + ' →',
        'btn btn-solid',
      );
    app.innerHTML =
      tabs +
      `<section class="view-panel active"><div class="wizard-layout"><div class="wizard-main"><nav class="wiz-stepper">${nav}</nav>
 <div class="wiz-step-head"><div class="wiz-step-no">STEP ${step + 1} / ${steps.length} · ${seriesName(x.s)}</div><h3>${t(steps[step])}</h3></div>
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
    const before = { ...x };
    if (key === 's') {
      if (x.s === value) return;
      x = { ...defaults(value), mode: x.mode, scene: scenes(value)[0].id };
    } else if (key === 'extras') {
      x.extras = x.extras.includes(value) ? x.extras.filter((id) => id !== value) : [...x.extras, value];
    } else {
      if (
        key === 'actual' &&
        (!m.limits ||
          value < m.limits[0] ||
          value > m.limits[1] ||
          !Number.isInteger(value * (x.s === 6 ? 10 : 1)))
      ) {
        toast(
          t('请输入允许范围内的宽度|対応範囲の間口を入力してください') + ' · ' + m.limits.join('–') + ' cm',
        );
        render();
        return;
      }
      if ((key === 'kind' || key === 'width') && x[key] !== value) x.actual = 0;
      x[key] = value;
    }
    render();
    if (
      !x.mode &&
      !['s', 'mode', 'extras'].includes(key) &&
      ['width', 'cab', 'tap', 'mirror', 'drain', 'height'].some((k) => k !== key && before[k] !== x[k])
    )
      toast(
        t('已调整不兼容的选项，请核对报价单。|非対応の項目を変更しました。見積書をご確認ください。', true),
      );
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
