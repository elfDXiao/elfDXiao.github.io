// Both views render the live amounts from the quote engine, including after a plan or wall change.
function renderLideaCampaign(box, q, word) {
  const { offer, sel, promo } = q
  const excluded = sel.excluded === 'yes'
  const open = box.querySelector('details')?.open
  const yen = (value) => '¥' + value.toLocaleString('en-US')
  const status = !offer.active
    ? offer.started
      ? '活动已结束|終了しました'
      : '活动未开始|開始前'
    : excluded
      ? '此项目不参加|対象外'
      : promo
        ? '已减 ' + yen(-promo) + '|適用済み −' + yen(-promo)
        : '请选择一项 · 不叠加|いずれか一つを選択'
  function button(key, name, note, available) {
    return (
      '<button type="button" data-key="campaign" data-value="' +
      key +
      '" aria-pressed="' +
      (sel.campaign === key) +
      '" ' +
      (key !== 'off' && (!offer.active || !available || excluded) ? 'disabled' : '') +
      '>' +
      word(name) +
      (note ? '<small>' + word(note) + '</small>' : '') +
      '</button>'
    )
  }
  box.innerHTML =
    '<div class="offer-heading"><strong>' +
    word('LIXIL 日本官网优惠|LIXIL 選べるキャンペーン') +
    '</strong><span role="status">' +
    word(status) +
    '</span></div>' +
    '<div class="offer-choices">' +
    button('body', '本体减 ¥150,000|本体15万円引き', '暮らし応援', offer.body) +
    button(
      'wall',
      '墙板升级|壁パネル',
      offer.wall ? '减 ' + yen(offer.wall) + '|−' + yen(offer.wall) : '第 3 步 · 最高13万|STEP 3・最大13万円',
      offer.wall > 0,
    ) +
    button('off', '不使用|適用なし', '', true) +
    '</div>' +
    '<details ' +
    (open ? 'open' : '') +
    '><summary>' +
    word('截至 2027.02.28 · 日本时间 · 适用条件|2027.02.28まで・日本時間・適用条件') +
    '</summary>' +
    '<p>' +
    word(
      '本体优惠自 2026.10.07 起，墙板优惠自 2026.08.05 起，均以 2026.08.03 修订的日本未税建议零售价为准。墙板优惠仅免除手册内适用组合的正差价，不含配套照明。|暮らし応援は2026.10.07から、壁パネルは2026.08.05から。2026.08.03改定の税抜希望小売価格が基準。壁パネルの対象差額のみ割引、照明は別途。',
    ) +
    '</p>' +
    '<p>' +
    word(
      '大型项目、特殊订单以及部分住宅公司或方案不适用。请向经销商核实资格与成交价。|大型現場・特別注文・一部の住宅会社やプランは対象外。販売店でご確認ください。',
    ) +
    ' <a href="https://www.lixil.co.jp/lineup/bathroom/s/lr_cp2026/" target="_blank" rel="noopener">' +
    word('查看官网 ↗|公式サイト ↗') +
    '</a></p>' +
    '<button type="button" data-key="excluded" data-value="' +
    (excluded ? 'no' : 'yes') +
    '" aria-pressed="' +
    excluded +
    '">' +
    word('大型项目、特殊订单或其他不适用方案|大型現場・特別注文など対象外') +
    '</button></details>'
}
