// The same controls remain available on the wizard and the quote tab.
function renderSpageCampaign(box, q, word) {
  const { offer, sel } = q
  const excluded = sel.excluded === 'yes'
  const expanded = box.querySelector('details')?.open
  const status = !offer.active
    ? offer.started
      ? '活动已结束|終了しました'
      : '活动未开始|開始前'
    : excluded
      ? '此项目不参加|対象外'
      : q.promo
        ? '已减 ¥150,000|適用済み −¥150,000'
        : offer.ceramic || offer.aqua
          ? '可用 · 请选择一项|適用可能・一つ選択'
          : '选配后可用 · 二选一|対象仕様を選択'
  const choice = (key, label, hint) => {
    const active = sel.campaign === key
    const disabled = excluded || !offer.active || !offer[key]
    return (
      '<button type="button" data-key="campaign" data-value="' +
      key +
      '" aria-pressed="' +
      active +
      '" ' +
      (disabled ? 'disabled' : '') +
      '>' +
      word(label) +
      (offer[key] ? '' : '<small>' + word(hint) + '</small>') +
      '</button>'
    )
  }
  box.innerHTML =
    '<div class="offer-heading"><strong>' +
    word('日本官网优惠 · 未税减 15 万日元|発売記念 · 税抜15万円引き') +
    '</strong><span role="status">' +
    word(status) +
    '</span></div>' +
    '<div class="offer-choices">' +
    choice('ceramic', '陶瓷墙板|セラミック', '第 3 步选配|STEP 3') +
    choice(
      'aqua',
      'A 型 Aqua Feel|Aタイプ アクアフィール',
      sel.type === 'A' ? '第 2 步选配|STEP 2' : '仅限 A 型|Aタイプのみ',
    ) +
    '<button type="button" data-key="campaign" data-value="off" aria-pressed="' +
    (sel.campaign === 'off') +
    '">' +
    word('不使用|適用なし') +
    '</button></div>' +
    '<details ' +
    (expanded ? 'open' : '') +
    '><summary>2026.11.02 – 2027.03.31 · ' +
    word('日本时间 · 适用条件|日本時間・適用条件') +
    '</summary>' +
    '<p>' +
    word(
      '两项优惠仅可选一项。底盘、追焚加工差价另计。大型项目（如新建公寓或酒店）及特殊订单不参加。其他活动能否叠加、订单是否适用，请向经销商确认。|いずれか一方のみ。浴槽パン・追いだき加工差額は別途。大型現場・特別注文は対象外。他キャンペーンとの併用・適用は販売店にご確認ください。',
    ) +
    ' <a href="https://www.lixil.co.jp/lineup/bathroom/s/spage_launch-cp/" target="_blank" rel="noopener">' +
    word('查看 LIXIL 官网 ↗|公式サイト ↗') +
    '</a></p>' +
    '<button type="button" aria-pressed="' +
    excluded +
    '" data-key="excluded" data-value="' +
    (excluded ? 'no' : 'yes') +
    '">' +
    word('大型项目或特殊订单|大型現場・特別注文') +
    '</button></details>'
}
