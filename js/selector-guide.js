// PDF page numbers refer to the local edition linked in the sidebar.
window.selectorGuide = function (body, pages, language) {
  if (!pages || !pages.length) return
  const ja = language === 'ja'
  const link = document.querySelector('.download-link')
  const group = document.createElement('section')
  group.className = 'guide-pages'
  const heading = document.createElement('strong')
  heading.textContent = ja ? 'カタログの該当ページ' : '本步手册图例 · 点击放大'
  group.append(heading)
  const strip = document.createElement('div')
  for (const page of pages) {
    const button = document.createElement('button')
    button.type = 'button'
    const thumb = new Image()
    thumb.loading = 'lazy'
    thumb.src = 'guide/' + page + '.jpg'
    thumb.alt = ''
    button.append(thumb, 'PDF ' + page)
    button.onclick = () => {
      const dialog = document.createElement('dialog')
      dialog.className = 'guide-viewer'
      const toolbar = document.createElement('div')
      const close = document.createElement('button')
      const zoom = document.createElement('button')
      const original = document.createElement('a')
      const photo = new Image()
      const pane = document.createElement('section')
      close.textContent = ja ? '閉じる ×' : '关闭 ×'
      zoom.textContent = ja ? '拡大・縮小' : '放大或缩小'
      original.textContent = 'PDF ' + page + ' ↗'
      original.href = link.href + '#page=' + page
      original.target = '_blank'
      original.rel = 'noopener'
      photo.src = thumb.src
      photo.alt = heading.textContent + ' PDF ' + page
      zoom.onclick = photo.onclick = () => photo.classList.toggle('actual')
      close.onclick = () => dialog.close()
      dialog.onclick = (event) => { if (event.target === dialog) dialog.close() }
      dialog.onclose = () => dialog.remove()
      toolbar.append(original, zoom, close)
      pane.append(photo)
      dialog.append(toolbar, pane)
      document.body.append(dialog)
      dialog.showModal()
    }
    strip.append(button)
  }
  group.append(strip)
  body.querySelector('.wiz-step-head').after(group)
}

// Keep both construction previews' fixed controls in sync with the wizard language.
window.selectorLabels = function (t) {
  const intro = document.querySelector('[data-intro-ja]')
  if (intro) {
    if (!intro.dataset.introZh) intro.dataset.introZh = intro.textContent
    intro.textContent = t(intro.dataset.introZh, intro.dataset.introJa)
  }
  const set = (selector, zh, ja) => {
    document.querySelectorAll(selector).forEach(el => { el.textContent = t(zh, ja) })
  }
  set('.tab-btn[data-view="wizard"]', '选型向导', '仕様選択')
  set('.tab-btn[data-view="quote"]', '报价单', '見積書')
  set('label[for="rate"]', '汇率（1 日元折合人民币）', '為替レート（1円あたりの人民元）')
  document.getElementById('rate').placeholder = t('请填写汇率', 'レートを入力')
  set('.rate-hint', '大陆地区参考价含安装人工费', '中国本土価格は据付人工費込み')
  set('#sumBox h4', '报价合计', '見積合計')
  const labels = {
    Type: ['方案', 'プラン'], Size: ['尺寸', 'サイズ'], Door: ['门开向', 'ドア勝手'],
    Base: ['基本套装价', '標準セット価格'], Opt: ['选项合计', 'オプション合計'],
    JPY: ['未税日元', '税抜円'], Inc: ['含税日元', '税込円'],
    RMB: ['大陆参考价（人民币·含安装）', '中国本土価格（人民元・据付込）'],
  }
  for (const [key, names] of Object.entries(labels)) {
    const value = document.getElementById('sum' + key)
    if (value) value.parentElement.querySelector('.k').textContent = t(...names)
  }
  set('#btnFinish,#sumToQuote', '生成报价单', '見積書を作成')
  set('#sumCopy', '复制选型清单', '仕様をコピー')
  set('#btnBack', '← 返回选型', '← 仕様に戻る')
  set('#btnPrev', '← 上一步', '← 前へ')
  set('#btnNext', '下一步 →', '次へ →')
  set('#btnPrint', '打印 / PDF', '印刷 / PDF')
  set('#btnCsv', '导出 CSV', 'CSV出力')
  set('.dl-box-title', '资料下载', '資料ダウンロード')
  set('.download-link', '下载产品手册 PDF', 'カタログ PDF')
  for (const [id, zh, ja] of [['customerName', '客户名称', 'お名前'], ['customerPhone', '联系电话', '電話番号'], ['customerNote', '备注', '備考']]) {
    const input = document.getElementById(id)
    input.placeholder = t('选填', '任意')
    input.parentElement.querySelector('label').textContent = t(zh, ja)
  }
}
