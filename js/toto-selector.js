;(() => {
  'use strict'
  const $ = (id) => document.getElementById(id)
  const a = document.currentScript.dataset.series === 'Sazana'
  const spage = document.currentScript.dataset.series === 'SPAGE'
  const lidea = document.currentScript.dataset.series === 'Lidea'
  const fit = document.currentScript.dataset.series === 'Renobio Fit'
  const bath = spage || lidea
  const rakuvia = document.currentScript.dataset.series === 'RAKUVIA'
  const cleanup = rakuvia || document.currentScript.dataset.series === 'SELEVIA'
  const ns = document.currentScript.dataset.series === 'NS/SP'
  const guided = fit || cleanup || bath || ns
  const shower = guided || document.currentScript.dataset.series === 'Shower Room'
  const regionalPlans = !shower || bath || fit || ns
  function activeCatalog() {
    if (rakuvia) return rakuviaCatalog()
    if (cleanup) return seleviaCatalog()
    if (fit) return renobioFitCatalog()
    if (lidea) return lideaCatalog()
    if (spage) return spageCatalog()
    if (guided) return lixilShowerCatalog()
    if (shower) return showerCatalog()
    return totoCatalog(a, window.totoPlans)
  }
  const catalog = activeCatalog()
  const plans = catalog.plans || window.totoPlans
  const { brand = 'TOTO', edition = '2026.12', series, build, base } = catalog
  // Some LIXIL plans have a faucet surcharge in addition to the cold-region base price.
  const coldPrices = new Map()
  function planPrice(plan) {
    if (!cold) return plan.total
    if (plan.cold != null) return plan.cold
    if (!coldPrices.has(plan.id)) coldPrices.set(plan.id, build({ plan: plan.id, cold: true }).total)
    return coldPrices.get(plan.id)
  }
  let steps = catalog.steps
  const escape = (x) =>
    String(x ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    )
  const yen = (n) => '¥' + n.toLocaleString('en-US')
  const diff = (n) => (n ? (n < 0 ? '−' : '+') + yen(Math.abs(n)) : '±¥0')
  let state = {},
    planPosition = {},
    extras = [],
    step = 0,
    lang = 'both',
    quote = false,
    mode = 'free',
    planId = '',
    cold = false,
    q,
    linkedUndo = null,
    timer
  const tr = (s, l = lang) => {
    const [zh, ja] = s.split('|')
    return !ja || ja === zh || l === 'zh' ? zh : l === 'ja' ? ja : zh + ' / ' + ja
  }
  const word = (s) => tr(s, lang === 'ja' ? 'ja' : 'zh')
  // Cleanup Retail's domestic membership benefit is a quote note, never a price adjustment.
  const warranty = cleanup ? document.createElement('details') : null
  if (warranty) {
    warranty.className = 'dl-box no-print'
    warranty.innerHTML =
      '<summary class="dl-box-title" style="cursor:pointer"></summary>' +
      '<p class="rate-hint"></p><a class="download-link" href="https://cleanup.jp/reform/retail/smile-member/" target="_blank" rel="noopener"></a>' +
      '<label><input id="smileNote" type="checkbox" autocomplete="off"> <span></span></label>'
    $('warnings').before(warranty)
  }
  function displayWarranty() {
    warranty.querySelector('summary').textContent = word('日本直营改造 · 免费 6 年延保|国内リフォーム・6年延長保証')
    warranty.querySelector('p').textContent = word(
      '限日本境内由 Cleanup Retail 销售并施工的符合条件订单。通过リテスマ申请加入 Smile 会员，核准后免费提供 Light 计划，自使用之日起覆盖本体及适用原厂设备共 6 年。部分地区和购买方式除外，灯具、热水器等不在保障内。大陆订单不适用。|クリナップリテールで対象商品を購入・リフォーム工事を行い、リテスマからスマイル会員に入会した場合のライトプラン無償特典。使用開始から本体・対象純正機器を6年間保証。日本国内限定、一部地域・購入形態や照明・給湯器等は対象外。',
    )
    warranty.querySelector('a').textContent = word('官网条件与申请方式|対象条件・お申込み')
    warranty.querySelector('span').textContent = word('在报价中注明待核实的延保权益|見積に特典の確認事項を記載')
  }
  function tell(message) {
    $('toast').textContent = message
    $('toast').hidden = false
    clearTimeout(timer)
    timer = setTimeout(() => ($('toast').hidden = true), 4200)
  }
  // Manual rows can also conflict after changing a regular option or switching modes.
  const partKey = (code) => String(code || '').normalize('NFKC').trim().toUpperCase()
  function duplicateParts(result) {
    const codes = new Set(result.lines.filter((x) => !x.manual).flatMap((x) => [partKey(x.code), partKey(x.manufacturerPart)]).filter(Boolean))
    return result.lines.filter((x) => x.manual && codes.has(partKey(x.code)))
  }
  const positive = (result) => Number.isFinite(result.total) && result.total > 0
  function quoteError() {
    if (!positive(q)) return word('合计须大于零，请先调整末步手填项|追加明細を見直し、合計を正にしてください')
    const conflicts = duplicateParts(q)
    if (conflicts.length)
      return word('请移除重复的手填品番 |重複する追加明細を削除してください ') + conflicts.map((x) => x.code).join('、')
    return ''
  }
  function canIssue() {
    const error = quoteError()
    if (error) tell(error)
    return !error
  }
  function update() {
    q = build(planId ? { plan: planId, cold, ...planPosition } : state, extras, Number($('rate').value))
    steps = q.steps || catalog.steps
    step = Math.min(step, steps.length - 1)
    if (!planId) {
      // Price the mandatory parts in q, but keep the user's previous choices as
      // inputs so disabling the feature restores them, including paid upgrades.
      const requested = state
      state = q.sel
      if (cleanup && (q.sel.jet === '2' || q.sel.jet === '4')) {
        state = { ...state, reheat: requested.reheat, extension: requested.extension }
      } else if (a && q.sel.pan === 'CXX01') {
        state = { ...state, pan: requested.pan }
        const fasten = q.groups.find((g) => g.key === 'fasten')
        if (fasten?.options.some((o) => o.id === '-' && o.reason)) state.fasten = requested.fasten
      }
    }
    if (warranty) displayWarranty()
    if (bath) {
      if (planId) planPosition.campaign = q.sel.campaign
      $('sumPromo').textContent = q.promo ? diff(q.promo) : '—'
      const showOffer = lidea ? renderLideaCampaign : renderSpageCampaign
      showOffer($('campaignBox'), q, word)
    }
    const values = {
      Type: q.typeLabel || q.sel.type,
      Size: q.sel.size,
      Door: q.sel.stand ? q.sel.pos + ' · ' + q.sel.stand : q.sel.pos,
      Base: yen(q.basic),
      Opt: yen(q.opt),
      JPY: yen(q.total),
      Inc: yen(q.inc),
      RMB: q.rmb === null ? '—' : '￥' + q.rmb.toLocaleString('en-US'),
    }
    Object.entries(values).forEach(([k, v]) => ($('sum' + k).textContent = v))
    const error = quoteError()
    if (error) $('quoteDoc').textContent = error
    $('warnings').innerHTML = (error ? [error, ...q.issues] : q.issues).map((x) => '<p>' + escape(tr(x)) + '</p>').join('') +
      (linkedUndo ? '<p><button type="button" class="btn btn-line" data-undo-linked>' + escape(tr('撤销本次吊顶及联动调整|天井と連動変更を元に戻す')) + '</button></p>' : '')
    $('quickQuote').textContent =
      word('报价|見積') + ' ' + (q.rmb === null ? yen(q.total) : 'RMB ' + q.rmb.toLocaleString('en-US'))
  }
  const pages = (nums) =>
    '<div class="refs"><span>' +
    word('手册原页|カタログ') +
    '</span>' +
    nums.map((n) => '<button data-img="' + n + '">P.' + n + '</button>').join('') +
    '</div>'
  const imagePath = (img) => bath && String(img).startsWith('img/') ? img : 'img/' + img + '.webp'
  function card(key, id, name, desc, price, img, on, reason, tag = '') {
    return (
      '<div class="choice"><button class="opt-card' +
      (on ? ' on' : '') +
      (reason ? ' disabled' : '') +
      '" data-key="' +
      key +
      '" data-value="' +
      id +
      '" aria-pressed="' +
      on +
      '" ' +
      (reason ? 'disabled' : '') +
      '>' +
      (img ? '<img class="sample" src="' + imagePath(img) + '" alt="' + escape(name) + '">' : '') +
      (img && key === 'laundry' ? '<span class="rod-count">× ' + (/15$|2A$/.test(id) ? '2' : '1') + '</span>' : '') +
      '<span class="inside"><b class="opt-name">' +
      escape(name) +
      '</b>' +
      (desc ? '<small class="opt-note">' + escape(desc) + '</small>' : '') +
      (tag ? '<small class="opt-code">' + escape(tag) + '</small>' : '') +
      (reason
        ? '<small class="reason">' + escape(tr(reason)) + '</small>'
        : price
          ? '<strong class="opt-price">' + price + '</strong>'
          : '') +
      '</span></button>' +
      (img
        ? '<button class="enlarge" data-img="' +
          img +
          '" data-title="' +
          escape(name) +
          '" aria-label="' +
          escape(word('放大|拡大') + ' ' + name) +
          '"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22M6 10H14M10 6V14"/></svg></button>'
        : '') +
      '</div>'
    )
  }
  // SELEVIA P.132 and RAKUVIA P.110 (mm).
  function mirrorSize(id) {
    const size = q.sel.size
    const large = ['1620', '1618', '1418'].includes(size)
    const table = !rakuvia && q.sel.counter === 'B'
    const wide = rakuvia ? (size === '1620' ? 1690 : large ? 1490 : 1410)
      : size === '1620' ? 1890 : large ? 1690 : ['1717', '1317'].includes(size) ? 1540 : 1490
    const s = { S: [250, 888], C: [250, 460], M: [530, 530], H: table ? [large ? 350 : 300, 1150] : [300, 1230],
      W: [wide, 400], K: [350, 800] }[id]
    if (!s) return ''
    if (q.sel.coating === 'A' && id !== 'K') s[0] += 6
    return 'W' + s[0] + ' × H' + s[1]
  }
  function block(g) {
    const k = g.key
    return (
      '<section class="opt-block block-' +
      k +
      '"><h4 class="dim-title">' +
      escape(tr(g.title)) +
      '</h4>' +
      (g.note ? '<p class="step-note">' + escape(tr(g.note)) + '</p>' : '') +
      '<div class="choices">' +
      g.options
        .map((o) => {
          const size = k === 'size',
            type = k === 'type',
            showCode = !['size', 'type', 'pos', 'stand', 'layout'].includes(k)
          const title = size || type || k === 'pos' ? o.id : word(o.label)
          const sub =
            size || type || k === 'pos'
              ? tr(o.label)
              : lang === 'both' && o.label.includes('|') && tr(o.label, 'ja') !== title
                ? tr(o.label, 'ja')
                : ''
          const price = o.reason
            ? ''
            : type
              ? yen(o.basePrice ?? base(o.id, q.sel.size))
              : k === 'size' || (fit && k === 'planSize') || (spage && k === 'install') || (!showCode && !((bath || fit) && o.price)) || (!o.price && (!o.code || k === 'color'))
                ? ''
                : diff(o.price)
          return card(k, o.id, title, cleanup && k === 'mirror' ? [sub, mirrorSize(o.id)].filter(Boolean).join(' · ') : sub, price, o.img, g.multi ? q.sel[k].includes(o.id) : g.pick.id === o.id, o.reason, showCode ? o.code : '')
        })
        .join('') +
      '</div></section>'
    )
  }
  function planView() {
    const pick = q.plan
    return (
      '<div class="opt-block"><h4 class="dim-title">' +
      tr('手册实景方案|セットプラン') +
      '</h4><p class="step-note">' +
      tr(
        '整套按手册合计计价，点击页码核对明细。切回自由选配可恢复此前选择。|カタログのセット価格です。自由選択の内容は保持されます。',
      ) +
      '</p>' +
      (regionalPlans
        ? '<div class="modes">' +
          [false, true]
            .map(
              (v) =>
                '<button data-cold="' +
                Number(v) +
                '" aria-pressed="' + (v === cold) + '" class="chip ' +
                (v === cold ? 'on' : '') +
                '">' +
                tr(v ? '寒冷地区|寒冷地' : '一般地区|一般地') +
                '</button>',
            )
            .join('') +
          '</div>'
        : '') +
      (shower ? '<div class="modes"><button class="chip" data-mode="edit">' +
          tr('以此方案继续选配|このプランを編集') + '</button></div>' : '') +
      (pick
        ? '<div class="current">' + pick.id + ' · ' + q.model + ' ' + pages([pick.page]) + '</div>'
        : '') +
      (cleanup || fit ? q.groups.filter((g) => g.key === 'planSize').map(block).join('') : '') +
      '<div class="choices plans">' +
      plans
        .map((p) =>
          card(
            'plan',
            p.id,
            p.id + ' · ' + (p.family ? p.family + ' ' : '') + p.type + ' ' + p.size,
            'P.' + p.page,
            yen(planPrice(p)),
            p.id,
            pick?.id === p.id,
          ),
        )
        .join('') +
      '</div></div>' +
      q.groups
        .filter((g) => !guided && ['pos', 'stand'].includes(g.key))
        .map(block)
        .join('')
    )
  }
  function custom() {
    return (
      '<section class="opt-block"><h4 class="dim-title">' +
      tr('补充手册项目|追加明細') +
      '</h4><p class="step-note">' +
      tr(
        '窗框、管件、特殊安装等未列项目，可对照原页填写未税差价。手填项需另行核对适配及重复计费。|窓枠・配管等は税抜差額を入力し、重複と取付条件を確認してください。',
      ) +
      '</p>' +
      extras
        .map(
          (x, i) =>
            '<p class="current">' +
            escape(x.code + ' · ' + x.label) +
            ' ' +
            diff(x.price) +
            ' <button data-del="' +
            i +
            '">' +
            word('移除|削除') +
            '</button></p>',
        )
        .join('') +
      '<form id="extra"><input required name="part" maxlength="32" placeholder="' +
      word('品番或页码|品番・ページ') +
      '"><input required name="label" maxlength="60" placeholder="' +
      word('项目名称|品名') +
      '"><input required name="cost" min="-999999" max="9999999" type="number" placeholder="' +
      word('未税差价|税抜差額') +
      ' JPY"><button class="btn btn-line">' +
      word('加入|追加') +
      '</button></form></section>'
    )
  }
  function localizeForm() {
    const text = (selector, label) => {
      const el = document.querySelector(selector)
      if (el) el.textContent = tr(label)
    }
    text('[data-view="wizard"]', '选型向导|仕様選択')
    text('[data-view="quote"]', '报价单|見積書')
    text('label[for="rate"]', '汇率（1 日元折合人民币）|為替レート（1円あたりの人民元）')
    $('rate').placeholder = word('请手动输入当日汇率|為替レートを入力')
    text('.rate-hint', cleanup
      ? '大陆含安装参考价按含税日元 × 汇率 × 0.7 估算。|中国本土の据付人工費込みの概算額（税込円 × レート × 0.7）'
      : '大陆地区参考价已含安装人工费|中国本土価格は据付人工費込み')
    text('#sumBox h4', '报价合计|見積合計')
    const keys = {
      Type: '类型|タイプ', Size: '尺寸|サイズ', Door: shower && !guided ? '门位与排水|ドア位置・排水' : '门位|ドア位置',
      Base: '本体价|本体価格', Opt: '选项合计|オプション合計', Promo: '活动优惠|割引',
      JPY: '日元合计（未税）|円合計（税抜）', Inc: '日元合计（含税）|円合計（税込）',
      RMB: '大陆参考价（人民币·含安装）|中国本土価格（人民元・据付人工費込）',
    }
    for (const [id, label] of Object.entries(keys)) {
      const node = $('sum' + id)?.closest('.sum-row')?.querySelector('.k')
      if (node) node.textContent = tr(label)
    }
    const rateLabel = $('quoteRate').closest('label')
    if (rateLabel?.firstChild?.nodeType === 3) rateLabel.firstChild.nodeValue = tr('汇率|為替')
    for (const [i, label] of ['客户名称|お名前', '联系电话|電話番号', '备注|備考'].entries()) {
      const input = $(['customerName', 'customerPhone', 'customerNote'][i])
      input.closest('.field').querySelector('label').textContent = tr(label)
      input.placeholder = word('（选填）|（任意）')
    }
    text('#btnCsv', '⬇ 导出 CSV|⬇ CSV出力')
    text('#btnPrint', '打印 / PDF|印刷 / PDF')
    text('#zoom', '放大或缩小|拡大・縮小')
    text('#close', '关闭 ×|閉じる ×')
    const title = document.querySelector('.dl-box-title')
    if (title) title.textContent = brand + ' ' + series + ' · ' + edition + ' ' + tr('手册|カタログ')
    const dl = document.querySelector('.download-link[href*="pan.baidu.com"]')
    if (dl) {
      dl.textContent = tr('下载手册 PDF（百度网盘）|カタログ PDF（百度網盤）')
      const code = dl.parentElement.querySelector('code')
      if (code?.previousSibling?.nodeType === 3) code.previousSibling.nodeValue = tr('提取码|パスコード') + '　'
    }
  }
  function render() {
    localizeForm()
    update()
    const set = mode === 'plans'
    $('wizStepper').innerHTML = steps
      .map(
        (s, i) =>
          '<button class="wstep ' +
          (step === i ? 'on' : '') +
          '" data-step="' +
          i +
          '">' +
          (i + 1) +
          ' ' +
          word(s.name) +
          '</button>',
      )
      .join('')
    const header =
      '<div class="wiz-step-head"><div class="wiz-step-no">STEP ' +
      String(step + 1).padStart(2, '0') +
      ' / ' +
      steps.length +
      '　·　' +
      q.model +
      '</div><h3>' +
      tr(steps[step].name) +
      '</h3></div>'
    const modes = step
      ? ''
      : '<div class="modes"><button data-mode="free" class="chip ' +
        (!set ? 'on' : '') +
        '">' +
        tr('自由选配|自由選択') +
        '</button><button class="chip ' +
        (set ? 'on' : '') +
        '" data-mode="plans">' +
        tr('实景方案|セットプラン') +
        ' · ' +
        plans.length +
        '</button></div>'
    let content = header + modes
    if (set) content += planView()
    else {
      const current = steps[step]
      content += pages(q.sel.type === 'K' && current.closet ? current.closet : current.pages)
      if (!step)
        content +=
          '<p class="step-note">' +
          tr(
            '切换型号或尺寸会恢复对应标配。图片右上角可放大。|サイズ・タイプ変更で基本仕様に戻ります。写真右上で拡大。',
          ) +
          '</p>'
      if (!shower && step === 2)
        content +=
          '<p class="step-note">' +
          tr('跳色方案由主墙和周边墙板共同计价。|アクセントは周辺パネルと合わせて計算します。') +
          '</p>'
      if (!shower && step === 6)
        content +=
          '<p class="step-note">' +
          tr(
            '选择全室清洁时会匹配暖房换气设备，合计包含联动差价。|浴室クリアキープ選択時は対応する換気設備に変更します。',
          ) +
          '</p>'
      if (!shower && step === steps.length - 1) content += custom()
      content += q.groups
        .filter((g) => g.step === step)
        .map(block)
        .join('')
      if (shower && step === steps.length - 1) content += custom()
    }
    $('wizBody').innerHTML = content
    $('btnPrev').disabled = step === 0 && !set
    $('btnNext').hidden = set || step === steps.length - 1
    $('btnFinish').hidden = !$('btnNext').hidden
    $('btnPrev').textContent = word('← 上一步|← 前へ')
    $('btnNext').textContent = word('下一步 →|次へ →')
    $('btnFinish').textContent = $('sumToQuote').textContent = word('生成报价单|見積書作成')
    $('sumCopy').textContent = word('复制选型清单|仕様をコピー')
    $('btnBack').textContent = word('← 返回选型|← 選択へ')
    $('reset').textContent = word('重置|リセット')
    if (quote) renderQuote()
  }
  function scrollApp() {
    $('app').scrollIntoView({ behavior: 'instant', block: 'start' })
  }
  function go(n) {
    if (planId) {
      if (!confirm(word('返回自由选配并恢复原来的选择？|自由選択に戻りますか？'))) return
      linkedUndo = null
      mode = 'free'
      planId = ''
    }
    step = n
    render()
    scrollApp()
  }
  function tab(value) {
    if (value === 'quote' && !canIssue()) return
    quote = value === 'quote'
    document
      .querySelectorAll('[data-view]')
      .forEach((b) => b.classList.toggle('active', value === b.dataset.view))
    $('view-wizard').classList.toggle('active', !quote)
    $('view-quote').classList.toggle('active', quote)
    render()
    scrollApp()
  }
  function choose(key, id) {
    // Re-selecting the current door or tub must not clear its finish or headrest.
    if (!planId && q.sel[key] === id) return
    const old = q, previousState = state, previousExtras = extras
    const prior = !shower && !planId && key === 'ceiling' && old.sel.ceiling !== id
      ? { state: structuredClone(state), extras: structuredClone(extras) } : null
    state = { ...state }
    if (bath || fit) $('toast').hidden = true
    if (key === 'plan') {
      if ((cleanup || fit) && planId !== id) planPosition = {}
      if (bath && planId !== id) planPosition = { excluded: state.excluded, campaign: lidea ? q.sel.campaign : 'off' }
      planId = id
    } else if (planId) {
      planPosition[key] = id
      if (lidea && key === 'campaign') state = { ...state, campaign: id }
      if (bath && key === 'excluded') state = { ...state, excluded: id, campaign: 'off' }
    } else if (key === 'size' || key === 'type' || (guided && key === 'family') || (spage && key === 'install')) {
      const next = lidea
        ? { size: state.size, type: state.type, region: state.region, excluded: state.excluded, campaign: state.campaign, [key]: id }
        : spage
        ? { install: state.install, size: state.size, type: state.type, region: state.region, excluded: state.excluded, [key]: id }
        : guided
        ? { family: state.family, region: state.region, ...(key === 'family' ? {} : { size: state.size, type: state.type, pos: state.pos }), [key]: id }
        : { size: state.size, type: state.type, pos: state.pos, stand: state.stand, [key]: id }
      if (
        (q.opt || (fit && q.groups.some((g) => g.step >= 1 && g.pick.id !== g.standard)) ||
          extras.length ||
          (shower && !bath && !fit && q.groups.some((g) => g.step >= 2 && g.pick.id !== g.standard))) &&
        !confirm(word('切换后会恢复对应标配并清除手填项，继续吗？|基本仕様に戻して追加明細を消去しますか？'))
      )
        return
      state = next
      extras = []
    } else {
      if (Array.isArray(state[key])) {
        const selected = state[key]
        id = selected.includes(id) ? selected.filter((v) => v !== id) : [...selected, id]
      }
      state = { ...state, [key]: id }
      if (key === 'layout' && id !== '0' && old.sel.layout === '0') delete state.surround
      if (shower && !guided && key === 'climate' && old.sel.climate !== id && state.faucet !== 'SSA00')
        delete state.faucet
      if (key === 'door') delete state.finish
      // SELEVIA P.123. Dual Fit includes both grips. Carrying the old default
      // "none" into this tub otherwise silently applies a ¥16,000 deduction.
      if (cleanup && !rakuvia && key === 'tub' &&
          old.sel.grip === old.groups.find((g) => g.key === 'grip')?.standard) delete state.grip
      if (lidea && key === 'layout' && id !== '0' && old.sel.wall === 'LE301') state.wall = 'HN301'
      if (lidea && key === 'light') delete state.autoLight
      if (key === 'color' && !a) delete state.head
      if (key === 'clean' && old.sel.clean === 'JLH11') delete state.drain
    }
    if (!planId && extras.length) {
      const test = build(state, extras, Number($('rate').value))
      const dupes = duplicateParts(test)
      if (dupes.length) {
        const parts = dupes.map((x) => x.code + ' ' + diff(x.price)).join('、')
        if (!confirm(parts + '\n' + word('选配已包含该品番。移除重复手填项并继续？取消将保留原配置。|同じ品番の追加明細を削除しますか？キャンセルで元の仕様を保持します。'))) {
          state = previousState
          return
        }
        extras = extras.filter((x) => !dupes.some((d) => partKey(x.code) === partKey(d.code)))
      }
      if (!positive(build(state, extras, Number($('rate').value)))) {
        state = previousState
        extras = previousExtras
        return tell(word('更改后合计不大于零，请先减少手填扣款|合計が0円以下です。値引きを見直してください'))
      }
    }
    linkedUndo = null
    render()
    const changed = q.groups.filter((g) => g.key !== key && old.sel[g.key] && String(old.sel[g.key]) !== g.pick.id)
    if (prior && Object.keys({ ...old.sel, ...q.sel }).some((k) => k !== 'ceiling' && JSON.stringify(old.sel[k]) !== JSON.stringify(q.sel[k]))) {
      linkedUndo = prior
      update()
    }
    if (bath && old.promo && !q.promo && key !== 'campaign')
      tell(word('配置已变更，原优惠已取消。|仕様変更により割引を解除しました。'))
    else if (changed.length && !['size', 'type', 'plan', 'family', 'install'].includes(key))
      tell(word('已联动调整 |連動変更 ') + changed.map((g) => word(g.title)).join('、'))
    if (key === 'plan') scrollApp()
    if (fit && key === 'planSize') $('toast').hidden = true
    if (lidea && q.offer.active && q.sel.excluded === 'no' && !q.promo && !old.offer.wall && q.offer.wall)
      tell(word('可在上方或报价单选择本体或墙板优惠。|上部・見積書でキャンペーンを選択できます。'))
    if (spage && q.offer.active && q.sel.excluded === 'no' && !q.promo &&
        ((!old.offer.ceramic && q.offer.ceramic) || (!old.offer.aqua && q.offer.aqua))) {
      tell(word('可在页面上方或报价单选择 15 万日元优惠。|ページ上部または見積書で15万円引きを選択できます。'))
    }
  }
  function show(img, title) {
    $('caption').textContent = title || brand + ' ' + series + ' · P.' + img
    $('detail').src = imagePath(img)
    $('detail').alt = $('caption').textContent
    $('viewer').classList.remove('large')
    $('viewer').showModal()
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (!b) return
    const { img, title, view, lang: l, key, value, step: s, mode: m, cold: c, del } = b.dataset
    if (b.hasAttribute('data-undo-linked')) {
      if (!linkedUndo || !confirm(word('撤销本次吊顶及联动调整？|天井と連動変更を元に戻しますか？'))) return
      state = linkedUndo.state
      extras = linkedUndo.extras
      linkedUndo = null
      render()
      tell(word('已恢复调整前的配置|変更前の仕様を復元しました'))
    } else if (img) show(img, title)
    else if (view) tab(view)
    else if (l) {
      lang = l
      document.querySelectorAll('[data-lang]').forEach((x) => x.classList.toggle('active', x === b))
      render()
    } else if (s != null) go(+s)
    else if (key) choose(key, value)
    else if (m === 'edit' && shower && planId) {
      if (extras.length && !confirm(word('使用该方案会清除此前手填项，继续吗？|追加明細を消去しますか？')))
        return
      linkedUndo = null
      state = { ...q.sel }
      extras = []
      planId = ''
      mode = 'free'
      go(guided ? 0 : 1)
    } else if (m) {
      if (m !== mode) linkedUndo = null
      if (m === 'plans' && !planId) {
        if (guided) planPosition = {}
        if (bath) planPosition = { excluded: state.excluded, campaign: lidea ? state.campaign : 'off' }
        if (bath || fit || ns) cold = state.region === 'C'
      }
      mode = m
      planId = m === 'plans' ? planId || (guided && plans.find((p) => p.family === state.family)?.id) || plans[0].id : ''
      render()
    } else if (c != null) {
      linkedUndo = null
      cold = c === '1'
      render()
    } else if (del != null) {
      const remaining = extras.filter((_, i) => i !== +del)
      if (!positive(build(state, remaining, Number($('rate').value))))
        return tell(word('移除后合计不大于零，请先移除或减少扣款项|削除後は0円以下です。先に値引きを見直してください'))
      linkedUndo = null
      extras = remaining
      render()
    }
  })
  $('wizBody').addEventListener('submit', (e) => {
    e.preventDefault()
    const f = new FormData(e.target),
      code = f.get('part').trim(),
      label = f.get('label').trim(),
      price = Number(f.get('cost'))
    if (!code || !label || !Number.isInteger(price) || q.total + price <= 0)
      return tell(word('请核对品番、名称和金额|入力内容を確認'))
    if (q.lines.some((x) => partKey(x.code) === partKey(code) || (!x.manual && partKey(x.manufacturerPart) === partKey(code))))
      return tell(word('已存在相同品番|品番が重複しています'))
    linkedUndo = null
    extras.push({ code, label, price, title: '手填项目|追加明細', step: steps.length - 1, manual: true })
    render()
  })
  $('btnPrev').onclick = () => go(Math.max(0, step - 1))
  $('btnNext').onclick = () => go(Math.min(steps.length - 1, step + 1))
  for (const id of ['btnFinish', 'sumToQuote', 'quickQuote']) $(id).onclick = () => tab('quote')
  $('btnBack').onclick = () => tab('wizard')
  $('reset').onclick = () => {
    if (!confirm(word('清空当前选配和手填项？|選択をリセットしますか？'))) return
    linkedUndo = null
    step = 0
    mode = 'free'
    planId = ''
    planPosition = {}
    cold = false
    if (warranty) {
      $('smileNote').checked = false
      warranty.open = false
    }
    state = {}
    extras = []
    tab('wizard')
  }
  $('zoom').onclick = $('detail').onclick = () => $('viewer').classList.toggle('large')
  $('close').onclick = () => $('viewer').close()
  $('viewer').onclick = (e) => {
    if (e.target === $('viewer')) $('viewer').close()
  }
  $('navToggle').onclick = () =>
    $('navToggle').setAttribute('aria-expanded', $('navLinks').classList.toggle('open'))
  $('year').textContent = new Date().getFullYear()
  for (const id of ['rate', 'quoteRate'])
    $(id).oninput = (e) => {
      $(id === 'rate' ? 'quoteRate' : 'rate').value = e.target.value
      update()
      if (quote) renderQuote()
    }
  const customer = () => ['customerName', 'customerPhone', 'customerNote'].map((id) => $(id).value)
  const stamp = () => new Date().toLocaleDateString('sv-SE')
  const heading = () => ['项目|項目', '规格|仕様', '品番|品番', '未税日元|税抜円'].map((x) => tr(x))
  function rows() {
    const d = q.dimensions || catalog.dims[q.sel.size]
    const interior = fit || series === 'Shower Room' ? tr('室内净尺寸（非安装预留尺寸）|内法寸法（設置必要寸法ではありません）') + ' ' : ''
    return [
      [
        tr('基本规格|基本仕様'),
        (q.typeLabel || q.sel.type) + ' ' + q.sel.size + ' · ' + interior + (shower ? d.join(' × ') : d[0] + ' × ' + d[1]) + ' mm',
        q.model,
        q.basic,
      ],
      ...q.lines.map((l) => [tr(l.title), l.manual ? l.label : tr(l.label), l.code, l.price]),
    ]
  }
  function totals() {
    return [
      [tr('选项合计|オプション'), q.opt],
      ...(q.promo ? [[tr('活动优惠|割引'), q.promo]] : []),
      [tr('未税日元|税抜円'), q.total],
      [tr('含税日元|税込円') + ' (10%)', q.inc],
      ...(q.rmb === null
        ? []
        : [
            [tr('汇率|為替') + ' JPY → CNY', $('rate').value],
            [tr('大陆含安装参考价|中国本土・据付人工費込') + ' CNY', q.rmb],
          ]),
    ]
  }
  const notes = () => [
    tr(
      edition + ' 版 · 日元标价另计组装费。金额仅供参考，订购前请核对安装条件、配套件与供货时间。|' + edition + ' 版・組立費別途。発注前に取付条件、部材と納期をご確認ください。',
    ),
    ...(a ? [tr('本代 Sazana 日本发售日为 2027 年 2 月 1 日；实际交期请向经销商确认。|本世代サザナの日本発売日は2027年2月1日。納期は販売店にご確認ください。')] : []),
    ...q.issues.map((x) => tr(x)),
    ...(planId && cold ? [tr('本报价按寒冷地区配置计价。附件为手册原页，请以报价明细和合计为准。|寒冷地仕様の見積です。添付はカタログ掲載例です。明細と合計をご確認ください。')] : []),
    ...(warranty && $('smileNote').checked ? [tr(
      '待核实 · Cleanup Retail 日本境内指定改造订单申请 Smile 会员后，可享免费 Light 计划。自使用起本体和适用原厂设备共 6 年维修保障，具体以官方审核为准。大陆订单不适用，报价金额不变。|要確認・日本国内のクリナップリテール対象工事でスマイル会員入会時にライトプラン無償。使用開始から本体・対象機器を6年間保証。適用条件は要審査。見積金額の変更なし。',
    )] : []),
    ...(!planId && extras.length ? [tr('手填项目未经自动适配核对。|追加明細は要確認。')] : []),
  ]
  function exportRows() {
    return [
      [brand + ' ' + series, stamp(), q.model],
      ['客户 / お名前', '电话 / 電話', '备注 / 備考'],
      customer(),
      heading(),
      ...rows(),
      ...totals().map(([label, n]) => [label, '', '', n]),
      ...notes().map((x) => [x]),
    ]
  }
  function renderQuote() {
    if (quoteError()) { $('quoteDoc').textContent = quoteError(); return }
    const fields = customer().map(escape)
    $('quoteDoc').innerHTML =
      '<header><small>' + brand + '　/　' +
      series.toUpperCase() +
      '　·　' +
      stamp() +
      '</small><h2>' +
      tr(catalog.quoteTitle || '整体浴室报价单|システムバス見積書') +
      '</h2><p>' +
      fields.filter(Boolean).join('　·　') +
      '</p></header>' +
      '<table class="quote-table"><thead><tr>' +
      heading()
        .map((x) => '<th>' + x + '</th>')
        .join('') +
      '</tr></thead><tbody>' +
      rows()
        .map(
          (r, i) =>
            '<tr><td><button data-edit="' +
            (q.lines[i - 1]?.step ?? 0) +
            '">' +
            escape(r[0]) +
            '</button></td><td>' +
            escape(r[1]) +
            '</td><td>' +
            escape(r[2] || '—') +
            '</td><td>' +
            yen(r[3]) +
            '</td></tr>',
        )
        .join('') +
      '</tbody></table><div class="totals">' +
      totals()
        .map(([label, n]) => '<p><span>' + label + '</span><b>' + n.toLocaleString('en-US') + '</b></p>')
        .join('') +
      '</div>' +
      notes()
        .map((x) => '<p class="quote-note">' + escape(x) + '</p>')
        .join('') +
      (q.plan
        ? '<section class="annex"><h3>' +
          q.plan.id +
          ' · P.' +
          q.plan.page +
          '</h3>' +
          (cleanup && q.plan.size !== q.sel.size ? '<p class="quote-note">' + escape(tr('手册实景 ' + q.plan.size + '；本报价 ' + q.sel.size + '，图片为参考，以明细和合计为准。|カタログ写真 ' + q.plan.size + '；本見積 ' + q.sel.size + '、写真は参考、明細と合計を優先。')) + '</p>' : '') +
          '<img src="img/' + q.plan.page +
          '.webp" alt="' +
          q.plan.id +
          '"></section>'
        : '')
  }
  $('quoteDoc').onclick = (e) => {
    const b = e.target.closest('[data-edit]')
    if (b) {
      step = planId ? 0 : +b.dataset.edit
      tab('wizard')
    }
  }
  for (const id of ['customerName', 'customerPhone', 'customerNote']) $(id).oninput = renderQuote
  function refreshOffer() {
    const prev = q.promo
    update()
    if (quote) renderQuote()
    if (prev && !q.promo) tell(word('优惠已过期，报价已更新。|割引期間終了のため再計算しました。'))
  }
  if (bath) {
    window.addEventListener('beforeprint', refreshOffer)
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshOffer() })
    setInterval(() => {
      const current = catalog.offerPeriod(Date.now())
      if (q.offer.active !== current.active || q.offer.started !== current.started || q.offer.body !== current.body) refreshOffer()
    }, 30000)
  }
  $('btnPrint').onclick = () => { if (canIssue()) window.print() }
  $('btnCsv').onclick = () => {
    const cell = (x) => {
      let v = String(x ?? '')
      if (typeof x === 'string' && /^\s*[=+@\-]/.test(v)) v = "'" + v
      return '"' + v.replace(/"/g, '""') + '"'
    }
    if (bath) refreshOffer()
    if (!canIssue()) return
    const csv = exportRows()
      .map((r) => r.map(cell).join(','))
      .join('\r\n')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
    link.download = series.replace('/', '-') + '-' + q.model + '-' + stamp() + '.csv'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1500)
  }
  $('sumCopy').onclick = async () => {
    if (bath) refreshOffer()
    if (!canIssue()) return
    const text = exportRows()
      .map((r) => r.join('\t'))
      .join('\n')
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const box = document.createElement('textarea')
      box.value = text
      document.body.append(box)
      box.select()
      const ok = document.execCommand('copy')
      box.remove()
      if (!ok) return tell(word('请使用 CSV 导出|CSV をご利用ください'))
    }
    tell(word('选型清单已复制|コピーしました'))
  }
  render()
})()
