'use strict'
const assert = require('node:assert/strict')
const { build, plans } = require('../js/quote')()
const o = require('../data/products').options
const wall = Date.parse('2026-08-05T00:00:00+09:00')
const body = Date.parse('2026-10-07T00:00:00+09:00')
const end = Date.parse('2027-03-01T00:00:00+09:00')
const price = (x, t = body) => build(x, [], 0.05, t)
for (const [campaign, start] of [
  ['wall', wall],
  ['body', body],
]) {
  const x = { wall: 'HF335', layout: '0', campaign }
  const delta = campaign === 'wall' ? -130000 : -150000
  assert.equal(price(x, start - 1).promo, 0)
  assert.equal(price(x, start).promo, delta)
  assert.equal(price(x, end - 1).promo, delta)
  assert.equal(price(x, end).promo, 0)
  assert.equal(price({ ...x, excluded: 'yes' }).promo, 0)
  assert.equal(price({ ...x, campaign: 'off' }).promo, 0)
}
let pairs = 0
for (const [wall, p] of Object.entries(o.wall_design)) {
  for (const surround in p.cols)
    for (const layout of surround === 'full' ? ['0'] : ['1', '2']) {
      const q = price({ wall, surround, layout })
      assert.equal(q.promo, 0)
      const delta =
        layout === '0'
          ? [130000, 90000, 60000, -10000]
          : surround === 'LE301'
            ? [30000, 10000, 0]
            : [90000, 70000, 60000]
      const amount = delta[['プレミアムⅡ', 'プレミアムⅠ', 'ハイ', 'ベーシック'].indexOf(p.cl)]
      const sale = price({ ...q.sel, campaign: 'wall' })
      assert.equal(sale.sel.wall, wall)
      assert.equal(sale.total, q.total - Math.max(0, amount))
      assert.equal(sale.total - sale.basic, (p.limited.includes(surround) ? 17900 : 0) + Math.min(0, amount))
      assert.equal(sale.rmb, Math.round(sale.inc * 0.05 * 0.6))
      const alt = price({ ...sale.sel, campaign: 'body' })
      assert.equal(alt.total, q.total - 150000)
      assert.equal(alt.inc, q.inc - 165000)
      assert.equal(alt.lines.filter((l) => l.code?.startsWith('PROMO-')).length, 1)
      pairs++
    }
}
for (const p of plans)
  for (const cold of [true, false])
    for (const campaign of ['body', 'wall']) {
      const q = price({ plan: p.id, campaign, cold })
      assert.equal(q.total, price(q.sel).total)
      assert.equal(q.total, (cold ? p.cold : p.total) - (campaign === 'body' ? 150000 : q.offer.wall))
    }
const paid = price({ layout: '0', wall: 'HF335', campaign: 'wall' })
const plain = price({ ...paid.sel, layout: '1', wall: 'HN301' })
assert.equal(plain.promo, 0)
assert.equal(plain.opt, 0)
assert.equal(price({ ...plain.sel, layout: '0', wall: 'HF335' }).promo, 0)
console.log('Lidea campaign dates, exclusions,', pairs, 'panel layouts and editable plans OK')
