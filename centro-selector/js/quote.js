(() => {
  'use strict';
  const K = window.Kitchen;
  const toCny = typeof module === 'undefined' ? selectorCny : require('../../js/selector-money.js');
  function total(m, rate) {
    const base = m.lines[0].amount;
    const unknown = m.lines.filter((l) => l.amount === null);
    if (m.lines.some((l) => !Number.isInteger(l.amount))) throw Error('Missing catalogue amount');
    const ex = m.lines.reduce((n, l) => n + l.amount, 0);
    const tax = Math.round(ex * 0.1),
      inc = ex + tax;
    const cny = toCny(inc, rate);
    return { base, extra: ex - (base ?? 0), ex, tax, inc, cny, unknown };
  }
  function csv(rows) {
    const field = (v) => {
      let text = String(v ?? '');
      if (typeof v === 'string' && /^[\s]*[=+@-]/.test(v)) text = "'" + text;
      return '"' + text.replaceAll('"', '""') + '"';
    };
    return '\uFEFF' + rows.map((row) => row.map(field).join(',')).join('\r\n');
  }
  function report(m, form, t) {
    const x = total(m, form.rate);
    const pending = x.unknown.length > 0 || m.conflicts.length;
    const sub = pending ? '已知小计|確定分小計' : '合计|合計';
    const labels = ['客户|お名前', '电话|電話', '备注|備考'];
    const rows = [
      [
        'Cleanup CENTRO 2026.10' +
          (m.conflicts.length ? t(' · 草案，存在选型冲突| · 仮見積・要修正') : ''),
        new Date().toLocaleDateString('sv-SE'),
      ],
      ...['customer', 'phone', 'memo'].map((k, i) => [t(labels[i]), form[k] || '']),
      [t('套餐|プラン'), t(K.plans[m.r.plan][0])],
      [t('项目|項目'), t('规格|仕様'), t('型号或尺寸|品番・寸法'), 'JPY', t('手册页码|カタログ頁')],
      ...m.lines.map((l) => [
        t(l.title),
        t(l.name),
        t(l.detail) +
          (l.reference ? t(' · 单价 ¥| · 単価 ¥') + l.reference.toLocaleString('en-US') : ''),
        l.amount,
        l.source || '',
      ]),
      [t(sub) + ' JPY ' + t('未税|税抜'), x.ex],
      [t('消费税|消費税') + ' 10%', x.tax],
      [t(sub) + ' JPY ' + t('含税|税込'), x.inc],
    ];

    if (x.cny !== null) rows.push(['CNY / JPY', Number(form.rate)], [t(sub) + ' CNY', x.cny]);

    if (m.spans.length)
      rows.push([
        t('检查区域|チェック範囲'),
        t('已占宽度|使用幅'),
        t('目标宽度|間口'),
        t('检查结果|結果'),
        t('说明|備考'),
      ]);
    for (const b of m.spans)
      rows.push([
        t(b.label),
        b.used + ' mm',
        b.limit === null ? '' : b.limit + ' mm',
        b.uncertain && b.diff >= 0 ? t('部分占宽|一部のみ') : t(b.status),
        t(b.extra),
      ]);
    for (const n of m.notes) rows.push([t(n.msg)]);
    rows.push([t('P 为规划册印刷页码，纯数字为商品手册 PDF 页码。|Pは計画用カタログの冊子頁、数字のみは商品カタログのPDF頁。')]);
    rows.push([t('仅计物料，不含搬运、安装和工程费用。|部材のみ。搬入・取付・工事費別途。')]);
    return rows;
  }
  Object.assign(K, { total, csv, report });
})();
