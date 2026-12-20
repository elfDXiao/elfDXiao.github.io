'use strict'
const assert = require('node:assert/strict')
const { build } = require('../js/quote')()
const start = Date.parse('2026-11-02T00:00:00+09:00')
const end = Date.parse('2027-04-01T00:00:00+09:00')
const price = (x, time = start) => build(x, [], 0.05, time)
for (const type of ['P', 'C', 'S', 'V', 'A']) {
  for (const install of ['U', 'M']) {
    const config = { type, install, aqua: 'K53' }
    assert.equal(price({ ...config, campaign: 'aqua' }).promo, type === 'A' ? -150000 : 0)
    for (const layout of ['B', 'C']) {
      for (const surround of ['HD509', 'HF333']) {
        const q = price({ ...config, layout, surround })
        assert.equal(q.promo, 0)
        const sale = price({ ...q.sel, campaign: 'ceramic' })
        assert.equal(sale.total, q.total - 150000)
        assert.equal(sale.inc, q.inc - 165000)
        assert.equal(sale.rmb, Math.round(sale.inc * 0.05 * 0.75))
        assert.equal(sale.lines.filter((l) => l.code?.startsWith('PROMO150')).length, 1)
        assert.equal(price({ ...sale.sel, layout: '0' }).promo, 0)
        assert.equal(price({ ...sale.sel, excluded: 'yes' }).promo, 0)
      }
    }
  }
}
const both = { type: 'A', layout: 'B', aqua: 'K53' }
for (const campaign of ['aqua', 'ceramic']) {
  const x = { ...both, campaign }
  assert.equal(price(x, start - 1).promo, 0)
  assert.equal(price(x, start).promo, -150000)
  assert.equal(price(x, end - 1).promo, -150000)
  assert.equal(price(x, end).promo, 0)
  assert.equal(price({ ...x, region: 'C' }).promo, -150000)
  assert.equal(price({ ...x, campaign: 'off' }).promo, 0)
}
const a = price({ type: 'A', install: 'U', oidaki: '1C' })
const upgrade = price({ ...a.sel, aqua: 'K53', campaign: 'aqua' })
assert.equal(upgrade.sel.pan, 'W')
assert.equal(upgrade.sel.oidaki, '4B')
assert.equal(upgrade.total - a.total, 229000 + 100000 + 1000 - 150000)
assert.equal(price({ ...upgrade.sel, aqua: 'N' }).promo, 0)
assert.equal(price({ type: 'C', install: 'U', size: '1216', layout: 'B', campaign: 'ceramic' }).promo, 0)
const plan = price({ plan: 'BA105A', campaign: 'ceramic' })
assert.equal(plan.total, 4601000)
assert.equal(price(plan.sel).total, plan.total)
console.log('SPAGE campaign OK')
