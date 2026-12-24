const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { prices, plans, build } = require('../js/quote.js')()
const files = new Set(fs.readdirSync(path.join(__dirname, '../img')))
const checkImage = (name) => assert(files.has(name + '.webp'), 'Missing ' + name)
let count = 0,
  variants = 0
for (const [size, models] of Object.entries(prices)) {
  for (const [type, price] of Object.entries(models)) {
    const family = type.startsWith('SP') ? 'SP' : 'NS'
    const standard = build({ type, size, family })
    assert.equal(standard.total, price)
    assert.equal(standard.sel.type, type)
    assert.equal(build({ ...standard.sel, region: 'C' }).total, price + 5000)
    count++
    for (const g of standard.groups) {
      for (const o of g.options) {
        if (o.reason) continue
        const q = build({ ...standard.sel, [g.key]: o.id })
        assert.equal(q.sel[g.key], o.id)
        assert.equal(build(q.sel).total, q.total)
        assert(q.groups.every((x) => !x.pick.reason))
        assert(q.lines.every((x) => Number.isInteger(x.price)))
        for (const group of q.groups) for (const item of group.options) if (item.img) checkImage(item.img)
        for (const step of q.steps) step.pages.forEach(checkImage)
        variants++
      }
    }
  }
}
assert.equal(count, 20)
assert.equal(plans.length, 16)
for (const [i, p] of plans.entries()) {
  const q = build({ plan: p.id })
  assert.equal(q.total, p.total, p.id)
  assert.equal(build(q.sel).total, p.total)
  assert.equal(
    build({ plan: p.id, cold: true }).total,
    p.total +
      [15000, 5000, 5000, 16300, 15000, 6300, 5000, 15000, 5000, 5000, 15000, 5000, 5000, 5000, 5000, 5000][
        i
      ],
  )
  checkImage(p.id)
  checkImage(p.page)
  for (const [k, v] of Object.entries(p.choices)) assert.equal(q.sel[k], v, p.id + ' ' + k)
}
const sp = { family: 'SP', size: '0812', faucet: 'D3', head: 'DH' }
assert.equal(build(sp).sel.head, 'KH')
assert.equal(build({ ...sp, region: 'C' }).sel.faucet, 'QU')
assert.equal(build({ family: 'SP', size: '0808', type: 'SPP-EL', fan: '1', frame: 'S92' }).total, 473000)
assert.equal(build({ size: '0912', type: 'UZ', pos: 'RC', door: 'A1' }).sel.door, 'ケ1')
assert.equal(build({ size: '0812', type: 'FX', ceiling: 'P0' }).sel.light, 'GP2')
assert.equal(build({ size: '0812', type: 'FX', light: 'QD' }).opt, 276000)
assert.equal(build({ size: '0912', type: 'UX', faucet: 'D1', head: 'FB' }).sel.head, 'AA')
assert.equal(build({ size: '0914', type: 'UX', layout: '1', surround: 'LE301', wall: 'HN972' }).opt, -10000)
assert.equal(build({ size: '0912', type: 'UX', wall: 'LE301' }).opt, -50000)
console.log(
  'LIXIL NS/SP',
  count,
  'base configurations,',
  plans.length,
  'plans in both regions,',
  variants,
  'option cases OK',
)

// P57 HT243 accent cell marker *2: CB is allowed on these smaller sizes.
for (const size of ['0914', '0912'])
  for (const type of ['FX', 'FZ'])
    for (const surround of ['HT541', 'HT613', 'HT611']) {
      const input = { family: 'NS', type, size, layout: '1', surround, wall: 'HT243', light: 'CB' }
      const q = build(input)
      assert.equal(q.sel.light, 'CB', JSON.stringify(input))
      assert.equal(build(q.sel).total, q.total)
    }
assert.equal(build({ family: 'NS', type: 'FX', size: '0914', layout: '1', surround: 'HT541', wall: 'HT243', light: 'CB' }).total, 764400)
