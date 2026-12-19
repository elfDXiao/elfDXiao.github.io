/**
 * wizard.js — LIXIL SPAGE（スパージュ）整体浴室选型报价 UI（elf_D老肖的世界 风格，分步向导 + 报价单 两个标签页）
 *
 * 视图：选型向导（横向步骤条 + 选项区 + 右侧合计栏）/ 报价单（見積書）
 * 依赖：window.SPAGE_DATA、window.SPAGE.price、window.SPAGE.quote
 * 暴露：window.SPAGE.wizard = { init, renderAll, renderQuote, state }
 *
 * ★ 人民币说明规范：页面任何可见位置（rate-hint/sec-sub/报价单/复制清单）不显示计算系数或算式，
 *   仅描述「大陆地区价格已含安装人工费 / 中国本土価格は据付人工費込み」。
 *
 * 事件绑定架构（避免监听器累积卡死）：
 *   - bindDelegated()：对持久容器 #wizBody 的 change/click 委托，仅 init 绑定一次
 *   - bindStatic()：静态按钮（导航/tab/语言/汇率/客户表单/打印），仅 init 绑定一次
 *   - 渲染函数绝不 addEventListener 到持久元素
 */
(function () {
  'use strict';

  var Q = null;      // SPAGE.quote
  var P = null;
  var els = {};
  var LANG = 'both'; // both | zh | ja

  /* ---------------- 双语 ---------------- */
  function t(zh, ja) {
    if (LANG === 'ja') return esc(ja);
    if (LANG === 'zh') return esc(zh);
    return esc(zh) + ' <span class="ja">' + esc(ja) + '</span>';
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function tp(zh, ja) {
    if (LANG === 'ja') return ja;
    if (LANG === 'zh') return zh;
    return zh + ' / ' + ja;
  }
  /** 选项名三态：ja=日文 / zh=中文 / both=中文+日文 em */
  function nameHtml(o) {
    var zh = o.name_zh || o.name_ja || '', ja = o.name_ja || '';
    if (LANG === 'ja') return esc(ja || zh);
    if (LANG === 'zh') return esc(zh);
    return esc(zh) + '<em>' + esc(ja) + '</em>';
  }
  // LIXIL 秋版手册印刷页 132、134、136，按尺寸或花纹编号裁图。
  var handbookSizes = ["1624","1622","1620","1618","1616","1418","1416","1318","1317","1316","1216"];
  var handbookWallPatterns = ["HG259","HG258","HF334","HG262","HF333","HF335","HG261","HF339","HF332","HT552","HN988","HN987","HN491","HN735","HN986","HN985","HN642","HN662","HT613","HT611","HT614","HT612","HT541","HT615","HN301","HD001","HD002","HD003","HD004","HD005","HD006","HD007","HD008","HD009","HD010","HD501","HD502","HD503","HD504","HD505","HD506","HD507","HD508","HD509","HD510","ST01UB","KR03UB"];
  function handbookImage(prefix, code, known, className, label) {
    if (known.indexOf(code) < 0) return '';
    return '<img class="' + className + '" src="img/handbook/' + prefix + '-' + esc(code) +
      '.jpg" alt="' + esc(label) + '" loading="lazy">';
  }

  /** 手册配图（o.img，相对 spage-selector 根） */
  function imgHtml(o) {
    if (!o || !o.img) return '';
    return '<span class="opt-img"><img src="' + esc(o.img) + '" alt="" loading="lazy"></span>';
  }
  /** 约束提示日文模式翻译（quote.js 返回中文/混合字符串） */
  function disText(dis) {
    if (LANG !== 'ja' || !dis) return dis;
    var s = String(dis);
    var map = [
      ['该选项不适用于', 'このオプションは適用不可：'],
      ['该选项仅限戸建用（U）設置', '戸建用（U）設置専用です'],
      ['该タイプ/サイズでは選択不可', 'このタイプ/サイズでは選択できません'],
      ['该タイプ/条件下不可选', 'このタイプ/条件では選択できません'],
      ['该タイプ无', 'このタイプには存在しません：'],
      ['設置定价', '設置の価格'],
      ['尺寸不提供', 'サイズは提供されません：'],
      ['选择时浴槽パン须あり', '選択時は浴槽パンあり（W）必須'],
      ['需浴槽パンあり', 'には浴槽パンあり（W）が必要です'],
      ['需アクアフィール', 'にはアクアフィールが必要です'],
      ['时マグネットアイテム不可', '時はマグネットアイテム不可'],
      ['时マグネットメタルシェルフ不可', '時はマグネットメタルシェルフ不可'],
      ['时内組平天井不可', '時は内組平天井不可'],
      ['时まる洗いカウンター不可', '時はまる洗いカウンター不可'],
      ['时ダウンライト不可', '時はダウンライト不可'],
      ['仅 C/V/A タイプ', 'は C/V/A タイプのみ'],
      ['时カウンター须まる洗い', '時はカウンターがまる洗い必須'],
      ['时不可选まる洗いカウンター', '時はまる洗いカウンター選択不可'],
      ['时浴室テレビ不可', '時は浴室テレビ不可'],
      ['时浴槽側水栓不可', '時は浴槽側水栓不可'],
      ['不适用于', 'は適用不可：'],
      ['该花纹不适用于当前クラス', 'この柄は現在のクラスでは選択できません'],
      ['该花纹不提供', 'この柄は対応していません：'],
      ['尺寸', 'サイズ']
    ];
    for (var i = 0; i < map.length; i++) s = s.split(map[i][0]).join(map[i][1]);
    return s;
  }

  /* ---------------- 初始化（事件只绑一次） ---------------- */
  function init(data) {
    Q = window.SPAGE.quote;
    P = window.SPAGE.price;
    Q.init(data);
    els = {
      tabs: document.querySelector('#mainTabs'),
      views: document.querySelectorAll('.view-panel'),
      stepper: document.querySelector('#wizStepper'),
      tip: document.querySelector('#wizTip'),
      body: document.querySelector('#wizBody'),
      rate: document.querySelector('#rate'),
      sumType: document.querySelector('#sumType'),
      sumSize: document.querySelector('#sumSize'),
      sumDoor: document.querySelector('#sumDoor'),
      sumBase: document.querySelector('#sumBase'),
      sumOpt: document.querySelector('#sumOpt'),
      sumJPY: document.querySelector('#sumJPY'),
      sumInc: document.querySelector('#sumInc'),
      sumRMB: document.querySelector('#sumRMB'),
      btnPrev: document.querySelector('#btnPrev'),
      btnNext: document.querySelector('#btnNext'),
      btnFinish: document.querySelector('#btnFinish'),
      dlRow: document.querySelector('#dlRow'),
      sumToQuote: document.querySelector('#sumToQuote'),
      sumCopy: document.querySelector('#sumCopy'),
      btnPrint: document.querySelector('#btnPrint'),
      btnCsv: document.querySelector('#btnCsv'),
      btnBack: document.querySelector('#btnBack'),
      customerName: document.querySelector('#customerName'),
      customerPhone: document.querySelector('#customerPhone'),
      customerNote: document.querySelector('#customerNote'),
      quoteDoc: document.querySelector('#quoteDoc'),
      langBar: document.querySelector('#langBar'),
      navToggle: document.querySelector('#navToggle'),
      navLinks: document.querySelector('#navLinks'),
      year: document.querySelector('#year'),
      campaignBox: document.querySelector('#campaignBox'),
      sumCampaign: document.querySelector('#sumCampaign'),
      sumCampaignLabel: document.querySelector('#sumCampaignLabel'),
      sumCampaignValue: document.querySelector('#sumCampaignValue')
    };
    bindDelegated();
    bindStatic();
    if (els.year) els.year.textContent = new Date().getFullYear();
    renderAll();
  }

  /* ---------------- 委托事件（#wizBody，仅一次） ---------------- */
  function bindDelegated() {
    var body = els.body;

    body.addEventListener('change', function (e) {
      var tgt = e.target;
      if (tgt.hasAttribute('data-size')) { return; }

      // radio 维度（data-dim + data-code / data-basic / data-none）
      if (tgt.name && tgt.name.indexOf('dim_') === 0) {
        var dimId = tgt.name.replace('dim_', '');
        if (tgt.hasAttribute('data-code')) {
          var code = tgt.getAttribute('data-code');
          Q.state.sel[dimId] = code;
          if (dimId === 'wall') delete Q.state.sub.wall_pattern;   // 换クラス/張り方 清花纹
          Q.autoFix(dimId, code);
        } else if (tgt.hasAttribute('data-basic')) {
          var vb = Q.virtualBasicOf(Q.dim(dimId));
          if (vb) Q.state.sel[dimId] = vb.code;
        } else if (tgt.hasAttribute('data-none')) {
          delete Q.state.sel[dimId];
        }
        renderStep(); renderSummary();
        return;
      }

      // 壁パネル花纹（第二段选择）
      if (tgt.hasAttribute('data-wall-pattern')) {
        var pcode = tgt.getAttribute('data-wall-pattern');
        if (pcode) Q.state.sub.wall_pattern = pcode;
        else delete Q.state.sub.wall_pattern;
        renderStep(); renderSummary();
        return;
      }

      // 壁パネルベース（四面墙板色，第二段）
      if (tgt.hasAttribute('data-wall-base')) {
        var bcode = tgt.getAttribute('data-wall-base');
        if (bcode) Q.state.sub.wall_base = bcode;
        else delete Q.state.sub.wall_base;
        renderStep(); renderSummary();
        return;
      }

      // multi 维度（复选框）
      if (tgt.name && tgt.name.indexOf('multi_') === 0) {
        var mid = tgt.name.replace('multi_', '');
        var mcode = tgt.getAttribute('data-code');
        if (!Q.state.multi[mid]) Q.state.multi[mid] = {};
        if (tgt.checked) { Q.state.multi[mid][mcode] = true; Q.autoFix(mid, mcode); }
        else { delete Q.state.multi[mid][mcode]; }
        renderStep(); renderSummary();
        return;
      }
    });

    body.addEventListener('click', function (e) {
      var card = e.target.closest ? e.target.closest('[data-size]') : null;
      if (card) {
        Q.setSize(card.getAttribute('data-size'));
        renderStep(); renderSummary();
      }
    });
  }

  /* ---------------- 静态事件（仅一次） ---------------- */
  function bindStatic() {
    var lastStep = Q.STEPS.length - 1;
    if (els.campaignBox) els.campaignBox.addEventListener('change', function (e) {
      if (e.target.name !== 'campaign') return;
      var value = e.target.value;
      Q.setCampaign(value);
      renderSummary();
      var checked = els.campaignBox.querySelector('input:checked');
      if (checked) checked.focus();
    });
    if (els.btnPrev) els.btnPrev.addEventListener('click', function () { Q.state.step = Math.max(0, Q.state.step - 1); renderAll(); });
    if (els.btnNext) els.btnNext.addEventListener('click', function () { if (Q.state.step < lastStep) { Q.state.step += 1; renderAll(); } });
    if (els.btnFinish) els.btnFinish.addEventListener('click', function () { goTab('quote'); });
    if (els.sumToQuote) els.sumToQuote.addEventListener('click', function () { goTab('quote'); });
    if (els.sumCopy) els.sumCopy.addEventListener('click', copyList);
    if (els.btnBack) els.btnBack.addEventListener('click', function () { goTab('wizard'); });
    if (els.btnPrint) els.btnPrint.addEventListener('click', function () { renderQuote(); window.print(); });
    window.addEventListener('beforeprint', renderQuote);
    if (els.btnCsv) els.btnCsv.addEventListener('click', exportCsv);

    // 横向步骤条跳转（持久元素，仅绑一次）
    if (els.stepper) els.stepper.addEventListener('click', function (e) {
      var b = e.target.closest('.wstep');
      if (!b) return;
      Q.state.step = Number(b.getAttribute('data-step'));
      renderAll();
    });

    // 顶部 tab
    if (els.tabs) els.tabs.addEventListener('click', function (e) {
      var b = e.target.closest('.tab-btn');
      if (!b) return;
      goTab(b.getAttribute('data-view'));
    });

    // 语言
    if (els.langBar) els.langBar.addEventListener('click', function (e) {
      var b = e.target.closest('.lang-btn');
      if (!b) return;
      LANG = b.getAttribute('data-lang');
      els.langBar.querySelectorAll('.lang-btn').forEach(function (x) { x.classList.toggle('active', x === b); });
      renderAll();
      renderQuote();
    });

    // 汇率
    if (els.rate) els.rate.addEventListener('input', function () {
      Q.setRate(this.value);
      renderSummary();
      renderQuote();
    });

    // 客户表单
    if (els.customerName) els.customerName.addEventListener('input', function () { Q.setQuoteHead('customer', this.value); renderQuote(); });
    if (els.customerPhone) els.customerPhone.addEventListener('input', function () { Q.setQuoteHead('phone', this.value); renderQuote(); });
    if (els.customerNote) els.customerNote.addEventListener('input', function () { Q.setQuoteHead('remark', this.value); renderQuote(); });

    // 移动端导航
    if (els.navToggle && els.navLinks) {
      els.navToggle.addEventListener('click', function () {
        var open = els.navLinks.classList.toggle('open');
        els.navToggle.classList.toggle('open', open);
        els.navToggle.setAttribute('aria-expanded', open);
      });
    }
  }

  /* ---------------- tab 切换 ---------------- */
  function goTab(name) {
    if (els.tabs) els.tabs.querySelectorAll('.tab-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-view') === name);
    });
    els.views.forEach(function (v) { v.classList.toggle('active', v.id === 'view-' + name); });
    if (name === 'quote') renderQuote();
    try { window.scrollTo(0, 0); } catch (e) { /* jsdom 无 scrollTo */ }
  }

  /* ---------------- 主渲染 ---------------- */
  function renderAll() {
    renderStepper();
    renderStep();
    renderSummary();
  }

  function stepState(n) {
    if (n === 0) return true;
    var dims = Q.DIMS.filter(function (d) { return d.step === n; });
    return dims.some(function (d) {
      if (d.kind === 'multi') {
        var m = Q.state.multi[d.id];
        return m && Object.keys(m).some(function (k) { return m[k]; });
      }
      return Q.state.sel[d.id] != null;
    });
  }

  function renderStepper() {
    if (!els.stepper) return;
    var cur = Q.state.step;
    var html = Q.STEPS.map(function (s) {
      var cls = 'wstep' + (s.n === cur ? ' active' : '') + (stepState(s.n) ? ' done' : '');
      var label = s.n === 0 ? t('基本', '基本') : s.n;
      return '<button type="button" class="' + cls + '" data-step="' + s.n + '" title="' +
        esc(s.titleZh + ' / ' + s.title) + '">' + label + '</button>';
    }).join('');
    els.stepper.innerHTML = html;
  }

  function renderStep() {
    var st = Q.STEPS[Q.state.step];
    var total = Q.STEPS.length;
    var html = '<div class="wiz-step-head">' +
      '<span class="wiz-step-no">' + t('步骤 / STEP', 'ステップ') + ' ' + st.n + ' / ' + total + '</span>' +
      '<h3>' + (st.n === 0 ? t('尺寸与型号', 'サイズ・タイプ') : t(st.titleZh, st.title)) + '</h3>' +
      '<p class="wiz-note">' + t(st.noteZh || st.note, st.note) + '</p></div>';

    if (st.n === 0) {
      html += step0Info();
    } else {
      var dims = Q.DIMS.filter(function (d) { return d.step === st.n; });
      dims.forEach(function (d) { html += dimensionHtml(d); });
      if (!dims.length) html += '<p class="muted">' + t('该步骤暂无选择项。', 'このステップに選択項目はありません。') + '</p>';
    }
    els.body.innerHTML = html;

    var lastStep = Q.STEPS.length - 1;
    if (els.btnPrev) els.btnPrev.hidden = (st.n === 0);
    if (els.btnNext) els.btnNext.hidden = (st.n === lastStep);
    if (els.btnFinish) els.btnFinish.hidden = (st.n !== lastStep);
    if (els.dlRow) els.dlRow.hidden = (st.n !== lastStep);
  }

  /* 步骤 0：尺寸卡片 + タイプ选项（套装价 = タイプ×サイズ×設置矩阵） */
  function step0Info() {
    var html = '<div class="opt-block" style="margin-bottom:0;">' +
      '<div class="dim-title">' + t('標準仕様価格（税抜・タイプ×サイズ×設置・取付・設置費別）', '標準仕様価格（税抜・タイプ×サイズ×設置・取付・設置費別）') + '</div>' +
      '<div class="size-grid">';
    Q.cat('size').options.forEach(function (o) {
      var on = o.code === Q.state.size ? ' on' : '';
      var byType = o.pricesByType ? o.pricesByType[Q.typeCode()] : null;
      var price = (byType && typeof byType === 'object') ? byType[Q.installCode()] : byType;
      var priceTxt, hint = '';
      if (typeof price === 'number') {
        priceTxt = P.yen(price);
      } else {
        // 当前タイプ/設置无价 → 找该尺寸其他タイプ×設置的最低可用价，并提示点击可切换
        var alt = Q.sizeAltPrice(o.code);
        if (alt) {
          priceTxt = P.yen(alt.price);
          var curT = Q.typeCode();
          if (alt.type === curT) {
            hint = '<span class="size-alt">' + esc(tp('当前設置无 ' + curT + 'タイプ，点击切换設置', 'この設置には ' + curT + ' タイプ設定なし、クリックで設置切替')) + '</span>';
          } else {
            hint = '<span class="size-alt">' + esc(tp('当前型号无 ' + curT + 'タイプ，最低可用 ' + alt.type + 'タイプ', 'このタイプには設定なし、最低 ' + alt.type + ' タイプ')) + '</span>';
          }
        } else {
          priceTxt = tp('无该型号', '—');
        }
      }
      html += '<div class="size-card' + on + '" data-size="' + esc(o.code) + '">' +
        handbookImage('size', o.code, handbookSizes, 'spage-size-figure', o.name_zh || o.name_ja || o.code) +
        '<div class="size-code">' + esc(o.code) + '</div>' +
        '<div class="size-name">' + esc(o.name_zh || o.name_ja) + '</div>' +
        '<div class="size-price">' + priceTxt + '</div>' + hint + '</div>';
    });
    html += '</div>';
    html += '<p class="base-meta">※ ' + t('1620 Pタイプ 戸建用 標準仕様価格 ¥3,377,000（税抜）；1624 仅戸建、1622/1418/1317 仅マンション', '1620 Pタイプ 戸建用 標準仕様価格 ¥3,377,000（税抜）；1624 は戸建のみ、1622/1418/1317 はマンションのみ') + '</p>';
    html += '</div>';

    var d = Q.dim('type');
    html += '<div class="opt-block" data-dim="type">' +
      '<div class="dim-title">' + t(d.titleZh, d.titleJa) + '（' + tp('决定套装价', '標準仕様価格を決定') + '）</div>';
    html += '<div class="opt-grid">';
    Q.codesOf(d).forEach(function (code) {
      var o = Q.opt('type', code);
      if (!o) return;
      html += typeLabel(d, code, o);
    });
    html += '</div></div>';

    // 設置・地域区分（step 0 的其他维度）
    var idm = Q.dim('install');
    if (idm) html += dimensionHtml(idm);
    var rd = Q.dim('region');
    if (rd) html += dimensionHtml(rd);

    return html;
  }

  /* タイプ 选项卡（带基本配置快照） */
  function typeLabel(d, code, o) {
    var sel = Q.typeCode() === code ? ' on' : '';
    var dis = Q.disabledReason(d.id, code);
    var disCls = dis ? ' disabled' : '';
    var note = '';
    if (dis) note = '<span class="opt-dis">⛔ ' + esc(disText(dis)) + '</span>';
    return '<label class="opt-card' + sel + disCls + '">' +
      '<input type="radio" name="dim_' + d.id + '" data-code="' + esc(code) + '"' +
      (sel ? ' checked' : '') + (dis ? ' disabled' : '') + '>' +
      imgHtml(o) +
      '<span class="opt-name">' + nameHtml(o) + '</span>' +
      '<span class="opt-code">' + esc(code) + tp('型', 'タイプ') + '</span>' +
      (o.snapshot ? '<span class="opt-dis" style="color:var(--ink-3);">' + esc(o.snapshot) + '</span>' : '') +
      note + '</label>';
  }

  /* ---------------- 维度渲染 ---------------- */
  function dimensionHtml(d) {
    var html = '<div class="opt-block" data-dim="' + d.id + '">' +
      '<div class="dim-title">' + t(d.titleZh, d.titleJa) + '</div>';
    switch (d.kind) {
      case 'radio': html += radioHtml(d); break;
      case 'multi': html += multiHtml(d); break;
      default: break;
    }
    // 壁パネル：第二段花纹选择
    if (d.id === 'wall') html += wallPatternHtml(d);
    html += '</div>';
    return html;
  }

  /** 壁パネル花纹第二段：跳色花纹（先选）→ 四面墙板色（后选） */
  function wallPatternHtml(d) {
    if (!Q.state.sel.wall) return '';
    var patterns = Q.wallPatterns();
    var cls = Q.wallClassOfOption();
    var furi = Q.wallFuriOfOption();
    var list = patterns.filter(function (p) { return p.class === cls; });
    if (!list.length) return '';
    var cur = Q.state.sub.wall_pattern;
    var acc = (furi !== '全面張り');
    var html = '';

    // 跳色花纹块（先选）—— アクセント張り時
    if (acc) {
      html += '<div class="dim-group-title">' + t('跳色花纹（先选）/ アクセント柄（先に選択）', 'アクセント柄（先に選択）') + '</div>';
    }
    html += '<div class="sub-row" style="margin-top:12px;"><span class="dim-sub-title">' + t('花纹 / パターン：', 'パターン：') + '</span>';
    html += '<label class="sub-chip' + (!cur ? ' on' : '') + '">' +
      '<input type="radio" name="wall_pattern" data-wall-pattern=""' + (!cur ? ' checked' : '') + '>' +
      t('未指定', '指定なし') + '</label></div>';
    html += '<div class="wall-swatch-grid">';
    list.forEach(function (p) {
      var on = cur === p.code;
      var dis = Q.disabledReason('wall', p.code);
      var price = (p.prices && p.prices[furi] != null) ? (p.prices[furi] === 0 ? tp('基本', '基本仕様') : P.fmtDiff(p.prices[furi])) : '—';
      var mark = '';
      if (p.lightingLimited) mark += ' ' + t('⚠照明限定', '⚠照明限定');
      if (p.longLeadTime) mark += ' ' + t('长交期', '納期+');
      html += '<label class="sub-chip wall-swatch-chip' + (on ? ' on' : '') + (dis ? ' dis' : '') + '">' +
        '<input type="radio" name="wall_pattern" data-wall-pattern="' + esc(p.code) + '"' + (on ? ' checked' : '') + (dis ? ' disabled' : '') + '>' +
        handbookImage('wall', p.patternNo, handbookWallPatterns, 'wall-swatch-figure', p.name_ja || p.patternNo) +
        esc(p.name_zh || p.name_ja || p.code) + ' <span class="ja">' + esc(p.code + ' ' + (p.name_ja || '')) + '</span>' + (p.finish ? '（' + esc(p.finish) + '）' : '') + mark +
        ' <b>' + esc(price) + '</b></label>';
    });
    html += '</div>';

    // 四面墙板色块（后选）—— アクセント張り時
    if (acc) {
      html += '<div class="dim-group-title">' + t('四面墙板色 / ベースパネル色', 'ベースパネル色') + '</div>';
      var bases = Q.wallBases();
      var curBase = Q.wallBase();
      html += '<div class="sub-row"><span class="dim-sub-title">' + t('四面墙板色（ベース）：', 'ベース：') + '</span>';
      bases.forEach(function (b) {
        var on = curBase === b.code;
        var pn = '';
        if (cur) {
          var pat0 = Q.wallPattern(cur);
          pn = pat0 ? Q.wallPatternPartNo(pat0, furi) : '';
        }
        html += '<label class="sub-chip' + (on ? ' on' : '') + '">' +
          '<input type="radio" name="wall_base" data-wall-base="' + esc(b.code) + '"' + (on ? ' checked' : '') + '>' +
          esc(b.name_zh) + ' <span class="ja">' + esc(b.name_ja) + '</span></label>';
      });
      html += '</div>';
      html += '<p class="muted" style="margin-top:4px;">' + t('先选跳色花纹，再选四面墙板色；品番将按所选组合自动生成', '先にアクセント柄、次にベース色を選択してください。品番は選択した組合せから自動生成されます') + '</p>';
    }

    if (cur) {
      var pat = Q.wallPattern(cur);
      if (pat) {
        var pn = Q.wallPatternPartNo(pat, furi);
        if (pn) html += '<p class="muted" style="margin-top:6px;">' + t('品番：' + pn + (acc ? '（ベース ' + Q.wallBase() + '）' : ''), '品番：' + pn + (acc ? '（ベース ' + Q.wallBase() + '）' : '')) + '</p>';
        if (pat.lightingLimited) html += '<p class="muted" style="color:#b03a2e;margin-top:2px;">⚠ ' + t('照明限定：需增加灯数或追加ダウンライト（HP）', '照明限定：灯数を増やすか追加ダウンライト（HP）が必要') + '</p>';
        if (pat.longLeadTime) html += '<p class="muted" style="color:#a65b33;margin-top:2px;">' + t('納期：' + (typeof pat.longLeadTime === 'string' ? pat.longLeadTime : '通常納期+1週間'), typeof pat.longLeadTime === 'string' ? pat.longLeadTime : '通常納期+1週間') + '</p>';
      }
    }
    return html;
  }

  function optPriceClass(diff) {
    if (diff == null || isNaN(diff)) return '';
    if (diff > 0) return ' plus';
    if (diff < 0) return ' minus';
    return ' ok';
  }

  function priceNum(d, code, o) {
    if (Q.isVirtualBasic(code)) return 0;
    var v = Q.radioContribution(d.id, code);
    return (typeof v === 'number') ? v : null;
  }

  function optionLabel(d, code, o) {
    var sel = Q.state.sel[d.id] === code ? ' on' : '';
    var dis = Q.disabledReason(d.id, code);
    var disCls = dis ? ' disabled' : '';
    var s = Q.optionPriceSummary(d.id, code);
    var price = (s.type === 'basic') ? tp('基本', '基本仕様') : s.text;
    var note = '';
    if (dis) note = '<span class="opt-dis">⛔ ' + esc(disText(dis)) + '</span>';
    return '<label class="opt-card' + sel + disCls + '">' +
      '<input type="radio" name="dim_' + d.id + '" data-code="' + esc(code) + '"' +
      (sel ? ' checked' : '') + (dis ? ' disabled' : '') + '>' +
      imgHtml(o) +
      '<span class="opt-name">' + nameHtml(o) + '</span>' +
      '<span class="opt-price' + optPriceClass(priceNum(d, code, o)) + '">' + esc(price) + '</span>' +
      note + '</label>';
  }

  /** なし / 基本 虚拟项 chips */
  function pseudoChips(d) {
    var html = '';
    var vb = Q.virtualBasicOf(d);
    if (vb) {
      var on = Q.state.sel[d.id] === vb.code;
      var dis = Q.disabledReason(d.id, vb.code);
      html += '<label class="sub-chip' + (on ? ' on' : '') + (dis ? ' dis' : '') + '">' +
        '<input type="radio" name="dim_' + d.id + '" data-basic="1"' + (on ? ' checked' : '') + (dis ? ' disabled' : '') + '>' +
        esc(vb.nameZh) + '</label>';
    }
    if (d.none) {
      var on2 = !Q.state.sel[d.id];
      html += '<label class="sub-chip' + (on2 ? ' on' : '') + '">' +
        '<input type="radio" name="dim_' + d.id + '" data-none="1"' + (on2 ? ' checked' : '') + '>' +
        t('无', 'なし') + '</label>';
    }
    return html;
  }

  function radioHtml(d) {
    var html = '<div class="opt-grid">';
    var codes = Q.codesOf(d);
    codes.forEach(function (code) {
      var o = Q.opt(d.id, code);
      if (!o) return;
      html += optionLabel(d, code, o);
    });
    html += '</div>';
    var chips = pseudoChips(d);
    if (chips) html += '<div class="sub-row">' + chips + '</div>';
    return html;
  }

  /** multi：复选框行（单品/可叠加项） */
  function multiHtml(d) {
    var html = '<div class="opt-grid">';
    var codes = Q.codesOf(d);
    codes.forEach(function (code) {
      var o = Q.opt(d.id, code);
      if (!o) return;
      var on = Q.state.multi[d.id] && Q.state.multi[d.id][code];
      var dis = Q.disabledReason(d.id, code);
      var disCls = dis ? ' disabled' : '';
      var s = Q.optionPriceSummary(d.id, code);
      var price = (s.type === 'basic') ? tp('基本', '基本仕様') : s.text;
      var note = '';
      if (dis) note = '<span class="opt-dis">⛔ ' + esc(disText(dis)) + '</span>';
      html += '<label class="opt-card' + (on ? ' on' : '') + disCls + '">' +
        '<input type="checkbox" name="multi_' + d.id + '" data-code="' + esc(code) + '"' + (on ? ' checked' : '') + (dis ? ' disabled' : '') + '>' +
        imgHtml(o) +
        '<span class="opt-name">' + nameHtml(o) + '</span>' +
        '<span class="opt-price' + optPriceClass(priceNum(d, code, o)) + '">' + esc(price) + '</span>' +
        note + '</label>';
    });
    html += '</div>';
    return html;
  }

  function renderCampaign(status) {
    if (!els.campaignBox) return;
    var period = t('2026/11/02 至 2027/03/31（日本时间）', '2026/11/02 ～ 2027/03/31（日本時間）');
    var timing = status.active ? '' : '<p class="campaign-status">' + (status.notStarted
      ? t('活动尚未开始', 'キャンペーン開始前') : t('活动已结束', 'キャンペーンは終了しました')) + '</p>';
    var html = '<legend>' + t('LIXIL 日本官方优惠', 'LIXIL 日本公式キャンペーン') + '</legend>' +
      '<p class="campaign-dates">' + period + '</p>' + timing +
      '<p class="campaign-hint">' + t('税前减价，二选一，不叠加。', '税抜価格から割引。いずれか一方のみ適用。') + '</p>' +
      '<div class="campaign-choices">';
    ['ceramic', 'aqua'].forEach(function (key) {
      var item = Q.campaign[key];
      var available = status.eligible[key], checked = status.selected === key;
      var reason = !status.active ? t('不在活动期内', '期間外')
        : !status.valid ? t('当前型号、尺寸及安装组合无报价', 'このタイプ・サイズ・設置の組合せは見積対象外')
        : key === 'ceramic' ? t('须在「壁面」选陶瓷壁板', '壁パネルでセラミックを選択')
        : status.type !== 'A' ? t('优惠仅限 A 型', '割引は A タイプ限定')
        : t('须选择 Aqua Feel 与带底盘（W）', 'アクアフィールと浴槽パンあり（W）が必要');
      html += '<label class="campaign-option' + (checked ? ' is-selected' : '') + '">' +
        '<input type="radio" name="campaign" value="' + key + '"' + (checked ? ' checked' : '') + (available ? '' : ' disabled') + '>' +
        '<span><strong>' + t(item.zh, item.ja) + '</strong><b>−¥150,000</b>' +
        (!available ? '<small>' + reason + '</small>' : '') + '</span></label>';
    });
    html += '</div><label class="campaign-none"><input type="radio" name="campaign" value=""' +
      (!status.selected ? ' checked' : '') + '> ' + t('不使用优惠', '割引を適用しない') + '</label>' +
      '<p class="campaign-hint">' + t('基于日本厂家建议零售价。大型项目、特殊订单不适用；底盘及追焚加工差价照计。', '日本のメーカー希望小売価格が基準。大型現場・特別注文は対象外。浴槽パン・追いだき加工の差額は別途。') +
      ' <a href="https://www.lixil.co.jp/lineup/bathroom/s/spage_launch-cp/" target="_blank" rel="noopener">' +
      t('官方条款', '公式条件') + '</a></p>';
    els.campaignBox.innerHTML = html;
  }

  /* ---------------- 合计栏 ---------------- */
  function renderSummary() {
    var now = Date.now();
    Q.clearIneligibleCampaign(now);
    var status = Q.campaignStatus(now);
    var r = Q.computeQuote(now);
    renderCampaign(status);
    if (els.sumCampaign) {
      els.sumCampaign.hidden = !r.promo;
      if (r.promo) {
        var item = Q.campaign[status.selected];
        els.sumCampaignLabel.textContent = tp('官方优惠：' + item.zh, '公式割引：' + item.ja);
        els.sumCampaignValue.textContent = '−' + P.yen(-r.promo);
      }
    }
    var optTotal = r.totalEx - r.basePrice - r.promo;
    if (els.sumType) els.sumType.textContent = r.type + tp('型', 'タイプ') + (r.install === 'M' ? tp('（公寓）', '（マンション）') : tp('（独栋）', '（戸建）'));
    if (els.sumSize) els.sumSize.textContent = r.size;
    if (els.sumDoor) els.sumDoor.textContent = r.doorPos;
    if (els.sumBase) els.sumBase.textContent = P.yen(r.basePrice);
    if (els.sumOpt) els.sumOpt.textContent = optTotal !== 0 ? P.yen(optTotal) : '—';
    if (els.sumJPY) els.sumJPY.textContent = P.yen(r.totalEx);
    if (els.sumInc) els.sumInc.textContent = P.yen(r.totalInc);
    if (els.sumRMB) {
      els.sumRMB.textContent = r.rmbAllIn != null ? '¥' + Number(r.rmbAllIn).toLocaleString() : '—';
      els.sumRMB.parentNode.classList.toggle('has-rmb', r.rmbAllIn != null);
    }
  }

  /* ---------------- 报价单（見積書） ---------------- */
  function renderQuote() {
    if (!els.quoteDoc) return;
    var r = Q.computeQuote();
    var head = Q.state.quoteHead;
    var rate = Q.getRate();
    var html = '';

    html += '<div class="doc-header">' +
      '<div class="doc-brand">elf_D老肖的世界<span>DESIGN STUDIO</span></div>' +
      '<h1>' + t('報 价 单', '見 積 書') + '</h1>' +
      '<div class="doc-sub">LIXIL SPAGE（スパージュ）／ 整体浴室</div>' +
      '<div class="doc-meta">' +
      '<span>' + t('日期 / 日付：', '日付：') + esc(head.date || dateNow()) + '</span>' +
      '<span>' + t('尺寸 / サイズ：', 'サイズ：') + esc(r.size) + '</span>' +
      '<span>' + t('型号 / タイプ：', 'タイプ：') + esc(r.type) + '</span>' +
      '<span>' + t('门位 / ドア位置：', 'ドア位置：') + esc(r.doorPos) + '</span>' +
      '<span>' + t('品番 / 品番：', '品番：') + esc(Q.productNo()) + '</span>' +
      (head.customer ? '<span>' + t('客户 / お客様：', 'お客様：') + esc(head.customer) + '</span>' : '') +
      (head.phone ? '<span>' + t('电话 / TEL：', 'TEL：') + esc(head.phone) + '</span>' : '') +
      '</div></div>';

    var byStep = {};
    r.lines.forEach(function (l) { (byStep[l.step] = byStep[l.step] || []).push(l); });
    Object.keys(byStep).sort(function (a, b) { return Number(a) - Number(b); }).forEach(function (s) {
      var lines = byStep[s];
      var zh = lines[0].stepZh, ja = lines[0].stepJa;
      html += '<div class="doc-section">' +
        '<div class="doc-sec-title"><span>' + (s === '16' ? 'OFF' : t('STEP ' + s, 'STEP ' + s)) + '</span>' + (s === '0' ? t('尺寸与型号', 'サイズ・タイプ') : t(zh, ja)) + '</div>' +
        '<table class="quote-table"><thead><tr>' +
        '<th>' + t('品名', '品名') + '</th><th>' + t('記号', '記号') + '</th><th>' + t('型番', '型番') + '</th><th>' + t('仕様', '仕様') + '</th><th class="num">' + t('金额(税抜)', '金額(税抜)') + '</th>' +
        '</tr></thead><tbody>';
      lines.forEach(function (l) {
        var nameCell = (LANG === 'ja')
          ? (l.base ? '<b>' + esc(l.nameJa) + '</b>' : esc(l.nameJa))
          : (l.base ? '<b>' + esc(l.nameZh) + '</b>' : esc(l.nameZh)) + (LANG === 'zh' ? '' : '<div class="ja">' + esc(l.nameJa) + '</div>');
        var amount = l.base ? P.yen(r.basePrice) : (l.diff > 0 ? '＋' : l.diff < 0 ? '－' : '') + P.yen(Math.abs(l.diff));
        html += '<tr>' +
          '<td>' + nameCell + '</td>' +
          '<td>' + esc(l.code || '') + '</td>' +
          '<td>' + esc(l.model || '') + '</td>' +
          '<td>' + esc(l.extra || '') + '</td>' +
          '<td class="num">' + amount + '</td></tr>';
      });
      html += '</tbody></table></div>';
    });

    html += '<div class="doc-section">' +
      '<div class="doc-sec-title"><span>SUM</span>' + t('合计 / 合計', '合計') + '</div>' +
      '<div class="doc-row big"><div class="doc-q">' + t('日元合计（税抜）/ 本体価格（税抜）', '本体価格（税抜）') + '</div><div class="doc-a">' + P.yen(r.totalEx) + '</div></div>' +
      '<div class="doc-row big"><div class="doc-q">' + t('消費税（10%）/ 消费税（10%）', '消費税（10%）') + '</div><div class="doc-a">' + P.yen(r.tax) + '</div></div>' +
      '<div class="doc-row big"><div class="doc-q">' + t('日元合计（税込）/ 税込合計', '税込合計') + '</div><div class="doc-a">' + P.yen(r.totalInc) + '</div></div>' +
      '<div class="doc-row big"><div class="doc-q">' + t('合計（漢数字大写）', '合計（漢数字）') + '</div><div class="doc-a">' + esc(Q.kanjiYen(r.totalInc)) + '</div></div>' +
      '<div class="doc-row big accent"><div class="doc-q">' + t('大陆地区价格（人民币 · 已含安装人工费）/ 中国本土価格（据付人工費込み）', '中国本土価格（据付人工費込み）') + '</div>' +
      '<div class="doc-a">' + (r.rmbAllIn != null ? '¥' + Number(r.rmbAllIn).toLocaleString() : t('请输入汇率', '為替を入力してください')) + '</div></div>' +
      '</div>';

    if (r.unknown.length) {
      html += '<div class="doc-section"><div class="doc-sec-title"><span>⚠</span>' + t('未计价项 / 未計上', '未計上') + '</div>' +
        '<div class="doc-row"><div class="doc-q">' + t('以下项价格未标注/需查表，未计入合计：', '以下の項目は価格未記載のため合計に含まれません：') +
        r.unknown.map(function (u) { return esc(u.name); }).join('、') + '</div></div></div>';
    }

    html += '<div class="doc-footer">' +
      '<p>' + t('※ 所示价格为不含税参考价，最终以 LIXIL 正式見積書为准', '※ 表示価格は税抜きの参考価格です。正式な見積はLIXILのお見積書でご確認ください') + '</p>' +
      '<p>※ ' + t('基本セット価格は取付・設置費別（不含安装费）', '基本セット価格（取付・設置費別）') + '</p>' +
      '<p>※ ' + t('大陆地区价格已含安装人工费 / 中国本土価格は据付人工費込み', '中国本土価格は据付人工費込み') + '</p>' +
      (head.remark ? '<p>' + t('備考：' + head.remark, '備考：' + head.remark) + '</p>' : '') +
      '</div>';

    els.quoteDoc.innerHTML = html;
  }

  function dateNow() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  /* ---------------- 复制选型清单 ---------------- */
  function copyList() {
    var r = Q.computeQuote();
    var ja = LANG === 'ja';
    var lines = [ja ? '【LIXIL SPAGE（スパージュ）見積选型リスト】' : '【LIXIL SPAGE（スパージュ）見積（报价）选型清单】'];
    lines.push((ja ? '品番：' : '品番：') + Q.productNo());
    lines.push(ja ? ('サイズ：' + r.size + ' ｜ タイプ：' + r.type + ' ｜ ドア位置：' + r.doorPos)
                  : ('尺寸：' + r.size + ' ｜ 型号：' + r.type + 'タイプ ｜ 门位置：' + r.doorPos));
    lines.push('—'.repeat(30));
    r.lines.forEach(function (l) {
      var nm = ja ? l.nameJa : l.nameZh;
      lines.push((l.base ? (ja ? 'セット価格  ' : '套装价  ') : '        ') + nm + (l.extra ? '（' + l.extra + '）' : '') + (l.base ? '' : '  ' + P.fmtDiff(l.diff)));
    });
    lines.push('—'.repeat(30));
    lines.push((ja ? '円合計（税抜）：' : '日元合计（税抜）：') + P.yen(r.totalEx));
    lines.push((ja ? '円合計（税込）：' : '日元合计（税込）：') + P.yen(r.totalInc));
    if (r.rmbAllIn != null) lines.push((ja ? '中国本土価格（人民元・据付人工費込み）：¥' : '大陆地区价格（人民币 · 已含安装人工费）：¥') + Number(r.rmbAllIn).toLocaleString());
    var text = lines.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { flash(tp('已复制到剪贴板', 'クリップボードにコピーしました')); });
    } else {
      var ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); document.body.removeChild(ta);
      flash(tp('已复制到剪贴板', 'クリップボードにコピーしました'));
    }
  }

  function flash(msg) {
    if (!els.tip) return;
    els.tip.textContent = msg;
  }

  /* ---------------- CSV 导出 ---------------- */
  function exportCsv() {
    var csv = Q.toCSV();
    if (csv == null) return;
    var blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'spage-quote.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  window.SPAGE = window.SPAGE || {};
  window.SPAGE.wizard = {
    init: init,
    renderAll: renderAll,
    renderQuote: renderQuote,
    renderSummary: renderSummary,
    setLang: function (l) { if (l === 'zh' || l === 'ja' || l === 'both') LANG = l; renderAll(); renderQuote(); },
    state: { get lang() { return LANG; } }
  };
})();
