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
  const money = (n) => (n === null ? t('待核|要見積') : '¥' + n.toLocaleString('en-US'));
  const delta = (n) =>
    n == null
      ? t('差价待核|要見積')
      : n === 0
        ? t('已含|標準')
        : (n > 0 ? '+' : '−') + money(Math.abs(n));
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
  function heading() {
    return `<div class="mast"><div><div class="maker">CLEANUP <i></i> 2026.10</div>
 <h1>STEDIA <span>${t('系统厨房选型|システムキッチン', true)}</span></h1></div>
 <div class="actions"><div class="lang">${['中文', '中日', '日本語'].map((v, i) => `<button data-lang="${['zh', 'both', 'ja'][i]}" aria-pressed="${lang === ['zh', 'both', 'ja'][i]}">${v}</button>`).join('')}</div>
 <button data-act="reset">↺ ${t('重选|リセット', true)}</button></div></div>
 <nav class="steps">${K.steps.map((n, i) => go(i, `<small>${String(i + 1).padStart(2, 0)}</small>${title(i)}`, i === page ? 'here' : i < page ? 'past' : '')).join('')}</nav>`;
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
      if (o.id === 'none' && !o.value && o.value !== null) return '';
      return delta(o.value);
    };
    return `<section class="field ${a.id}"><div class="label"><h3>${t(a.name)}</h3>
 ${a.id === 'height' ? ref('height', t('高度示意|高さ')) : a.id === 'sink' ? ref('match', t('适配表|対応表')) : ''}</div>
 ${a.hint ? `<p>${t(a.hint)}</p>` : ''}
 <div class="options ${klass}">${a.list
   .map((o) => {
     const active = o.id === a.chosen.id,
       label = t(o.name),
       price = priceText(o);
     return `<div class="choice ${active ? 'selected' : ''} ${o.disabled ? 'unavailable' : ''}">
 ${picture(o.img, label)}
 <button data-key="${a.id}" data-value="${o.id}" aria-pressed="${active}" ${o.disabled ? 'disabled' : ''}>
 <strong>${label}</strong>${o.detail ? `<span class="detail">${t(o.detail)}</span>` : ''}
 ${price ? `<span class="amount ${o.value === null ? 'pending' : ''}">${price}</span>` : ''}
 ${o.disabled ? `<span class="pending">${t(o.disabled)}</span>` : ''}</button></div>`;
   })
   .join('')}</div></section>`;
  }
  function picker(key, label, items, idx) {
    const picked = pref[idx] || 0,
      o = items[picked] || items[0];
    const name = (v) => (t(v.name) === label || v.page === 177 ? '' : t(v.name) + ' ') + v.detail;
    return `<div class="picker">${picture(o.img, label)}<div><b>${label}</b>
 <select aria-label="${esc(label)}" data-pref="${idx}">${items.map((v, i) => `<option value="${i}" ${o === v ? 'selected' : ''}>${name(v)}</option>`).join('')}</select>
 <div class="pair"><span class="amount">${delta(o.value)}</span><button class="add" data-add="${key}" data-index="${m.custom[key].indexOf(o)}">＋ ${t('加入|追加', true)}</button></div></div></div>`;
  }
  function lists(key, header, hint, filter = () => true) {
    const arr = m.custom[key].filter(filter),
      sets = new Map();
    for (const o of arr) {
      if (!sets.has(o.img)) sets.set(o.img, []);
      sets.get(o.img).push(o);
    }
    const saved = s[key]
      .map((id, i) => {
        const o = arr.find((x) => x.id === id);
        return o
          ? `<div class="saved"><span>${t(o.name)} ${o.detail}</span><b>${delta(o.value)}</b><button data-remove="${key}" data-index="${i}">× ${t('移除|削除', true)}</button></div>`
          : '';
      })
      .join('');
    return `<section class="field"><h3>${t(header)}</h3><p>${t(hint)}</p>${saved}<div class="pickers">${[...sets].map(([img, items]) => picker(key, items[0].page >= 177 ? t(items[0].name) : t(items[0].title), items, img)).join('')}</div></section>`;
  }
  function supplementary() {
    if (page === 7)
      return (
        lists(
          'floor',
          '自定义地柜拆分|下台割付',
          '选填，每次添加一个柜体。型号变更需另核差价，按套餐购买可跳过。|任意追加。基本仕様のままなら不要です。',
        ) +
        lists(
          'upper',
          '单独增购吊柜|吊戸棚の追加',
          '仅在套餐之外需要增设吊柜时添加，单价按厨房侧等级。|別途追加する場合のみ。キッチン側グレードで計算。',
        )
      );
    if (page === 8)
      return (
        lists(
          'extras',
          '周边收纳|周辺収納',
          '尺寸为宽 × 深。按厨房侧门板等级计价，组合图以手册示例为准。|間口×奥行。キッチン側のグレードで計算。',
          (o) => o.page >= 177,
        ) +
        lists(
          'extras',
          '小配件与照明|小物・照明',
          '抽屉配件按柜体自身宽度选择，米箱需柜宽至少 45 cm。|小物はキャビネット間口を確認。ライザーは幅45 cm以上。',
          (o) => o.page < 177,
        )
      );
    return '';
  }
  function reference() {
    const p = m.r.page;
    const refs = s.depth === '60' ? [['dims', 'PDF 74']] : [['price' + p, 'PDF ' + p]];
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
  const pair = (key, val, cls = '') => `<div class="pair ${cls}"><span>${key}</span><b>${val}</b></div>`;
  function stats() {
    const q = K.total(m, form.rate),
      partial = q.unknown.length > 0;
    if (q.base === null && !q.ex)
      return '<div class="pending">' + t('浅进深套餐需单独询价。|奥行60 cmは別途見積です。') + '</div>';
    return `${pair(t('套餐基础价|基本価格', true), money(q.base))}${pair(t('调整与增购|変更・追加', true), q.extra ? delta(q.extra) : '¥0')}
 ${pair((partial ? t('已知小计|確定分', true) : t('物料合计|合計', true)) + ' · ' + t('未税|税抜', true), money(q.ex), 'net')}
 ${pair(t('含税|税込', true) + ' 10%', money(q.inc))}
 ${q.cny !== null ? pair('CNY ≈', '￥' + q.cny.toLocaleString('en-US'), 'rmb') : ''}
 ${partial ? `<div class="pending">${q.unknown.length} ${t('项待核，未计入小计|件は見積対象外')}<br>${[...new Set(q.unknown.map((l) => t(l.title, true)))].join(' · ')}</div>` : ''}`;
  }
  function noteBox() {
    return m.notes.map((n) => `<p class="alert">${t(n.msg)}</p>`).join('');
  }
  function summary() {
    const q = K.total(m, form.rate);
    const label = t(K.layouts[s.layout][0], true),
      two = m.r.hot;
    return `<aside class="summary">
 <div class="sumhead"><span>${t('当前方案|選択内容', true)}</span><small>JPY</small></div>
 <div class="outline"><b>${label} · ${t(K.plans[s.plan][0], true)}</b>
 <div>${s.width} × ${s.depth} × H${s.height} cm ${s.leg || two ? ' · ' + t('灶侧|コンロ', true) + ' ' + (s.leg || 180) + ' cm' : ''}</div>
 <div>Class ${s.grade} · ${s.door} / ${s.handle} ${s.kg ? ' + ' + s.kdoor + ' / ' + s.khandle + ' · Class ' + s.kg : ''}</div></div>
 <div id="stats" aria-live="polite">${stats()}</div>
 <label class="exchange">${t('汇率|レート', true)} · 1 JPY = <input id="rate" inputmode="decimal" type="number" min="0" step="any" placeholder="${t('选填|任意', true)}" value="${esc(form.rate)}"> CNY</label>
 <p>${t('仅计物料，不含搬运、安装及工程费用。|搬入・取付・工事費別途。')}</p>
 ${go(9, t('查看报价单|見積書', true) + ' ↗', 'primary')}<button class="copy" data-act="copy">${t('复制选型清单|選定内容をコピー', true)}</button>
 ${reference()}<a class="manual" href="https://pan.baidu.com/s/1i4icnmy_2O_-bW62ge2pdQ?pwd=2c6b" target="_blank" rel="noopener">${t('STEDIA 手册 PDF|STEDIA カタログ PDF', true)} · 2026.10 · ${t('提取码|パスワード', true)} 2c6b ↗</a>
 </aside>
 <div class="dock">${go(9, q.base === null && !q.ex ? t('待核 · 查看清单 ↗|要見積 ↗', true) : (q.unknown.length ? t('小计|小計', true) : t('未税|税抜', true)) + ' ' + money(q.ex) + ' ↗')}${go(page + 1, t('下一步|次へ', true) + ' →', 'primary')}</div>`;
  }
  function report() {
    const rows = K.report(m, form, t);
    return `<article class="report"><div class="toolbar">${go(lastPage, '← ' + t('返回选型|選定に戻る'))}
 <button data-act="copy">${t('复制清单|コピー')}</button><button data-act="csv">CSV ↓</button>
 <button class="primary" data-act="print">${t('打印|印刷')} / PDF</button></div>
 <div class="form">${['customer', 'phone', 'memo', 'rate'].map((id, i) => `<label>${[...rows.slice(1, 4).map((a) => a[0]), '1 JPY → CNY'][i]}<input id="${id}" type="${id === 'rate' ? 'number' : 'text'}" value="${esc(form[id])}" placeholder="${t('选填|任意')}"></label>`).join('')}</div>
 <div class="paper"><div class="pair"><h2>STEDIA · ${t('选型报价单|見積書')}</h2><b>${rows[0][1]}</b></div>
 <p>Cleanup 2026.10 · ${rows[4].join('　')}</p><div id="contact"></div>
 <table><thead><tr>${rows[5].map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>
 ${m.lines.map((l, i) => `<tr><td>${go(l.step, t(l.title))}</td><td>${t(l.name)}</td><td>${t(l.detail)}</td><td>${i === 0 ? money(l.amount) : l.amount === 0 ? '—' : delta(l.amount)}</td><td>${l.source || ''}</td></tr>`).join('')}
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
          .join('　·　') + (+form.rate > 0 ? '　1 JPY = ' + form.rate + ' CNY' : '');
    $('stats').innerHTML = stats();
  }
  function render() {
    document.documentElement.lang = lang === 'ja' ? 'ja' : 'zh-CN';
    const down = go(
      page + 1,
      t('下一步|次へ', true) + '　' + title(Math.min(page + 1, 9)) + ' →',
      'primary',
    );
    app.innerHTML =
      heading() +
      (page === 9
        ? report()
        : `<div class="workspace"><div class="editor">
 <div class="intro"><small>0${page + 1} / 09</small><h2>${t(K.steps[page])}</h2><p>${t(desc[page])}</p></div>
 ${m.groups
   .filter((a) => a.step === page)
   .map(field)
   .join('')}${supplementary()}${noteBox()}
 <div class="bottom">${page ? go(page - 1, '← ' + t('上一步|戻る', true)) : '<span></span>'}${down}</div></div>${summary()}</div>`);
    const nav = app.querySelector('.steps'),
      active = nav.querySelector('.here');
    nav.scrollLeft = active.offsetLeft - nav.offsetWidth / 2 + active.offsetWidth / 2;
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
    const anchor = b.closest('.picker')?.querySelector('select');
    const anchorY = anchor?.getBoundingClientRect().top;
    if (a.act === 'reset') {
      if (!confirm(t('清空当前选型并重新开始？|選択をリセットしますか？'))) return;
      s = K.reset();
      page = 0;
      scroll = true;
    } else if (a.key) {
      if (s[a.key] === a.value) return;
      if (
        a.key === 'layout' &&
        (s.floor.length || s.upper.length || s.extras.length) &&
        !confirm(t('更换布局会清除定制柜体和增购项目，继续吗？|割付と追加品をリセットしますか？'))
      )
        return;
      const old = { ...s };
      m = K.select(s, a.key, a.value);
      if (old.extras.length > s.extras.length || old.floor.length > s.floor.length)
        toast(t('已移除不适配项目|非対応項目を削除'));
      const changed = m.groups.filter((g) => g.id !== a.key && old[g.id] && old[g.id] !== s[g.id]);
      if (changed.length)
        toast(t('已同步更新|自動更新') + ' ' + changed.map((g) => t(g.name, true)).join(' · '));
    } else if (a.add) {
      const selected = m.custom[a.add][+a.index];
      if (
        a.add === 'floor' &&
        selected.img === 'sink' &&
        selected.width === 75 &&
        s.tap === 'hands' &&
        s.plan !== 'c'
      )
        return toast(t('当前免触龙头不适配 75 cm 水槽柜|現在の水栓は75 cm非対応'));
      if (a.add === 'floor' && selected.box && s.gasBox === 'rack')
        return toast(t('请先移除锅架，再加带抽拉盒的灶柜|ラックを外してから追加してください'));
      s[a.add].push(selected.id);
      toast(t('已加入清单|追加しました'));
    } else if (a.remove) s[a.remove].splice(+a.index, 1);
    else if (a.go !== undefined) {
      if (page !== 9) lastPage = page;
      page = +a.go;
      scroll = true;
      $('toast').hidden = true;
    } else if (a.lang) lang = a.lang;
    m = K.configure(s);
    render();
    if (anchor)
      window.scrollBy(
        0,
        app.querySelector('[data-pref="' + anchor.dataset.pref + '"]').getBoundingClientRect().top -
          anchorY,
      );
    if (scroll) window.scrollTo({ top: 0, behavior: 'instant' });
  });
  app.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.pref) {
      pref[el.dataset.pref] = el.selectedIndex;
      render();
    }
  });
  app.addEventListener('input', (e) => {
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
  $('year').textContent = new Date().getFullYear();
  render();
})();
