'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { build, prices, plans, steps } = require('../js/quote')()
const images = new Set(steps.flatMap((s) => s.pages.map((p) => 'img/' + p + '.webp')))
let count = 0,
  variants = 0
function check(q) {
  assert.equal(q.total, q.basic + q.lines.reduce((sum, l) => sum + l.price, 0))
  assert(Number.isSafeInteger(q.total) && q.total > 0, q.model)
  assert.equal(build(q.sel).total, q.total, q.model)
  for (const g of q.groups) {
    assert(
      g.options.some((o) => !o.reason),
      g.key,
    )
    for (const o of g.options) if (o.img) images.add(o.img)
  }
}
for (const [type, bySize] of Object.entries(prices)) {
  for (const [size, byInstall] of Object.entries(bySize)) {
    for (const [install, price] of Object.entries(byInstall)) {
      const q = build({ type, size, install })
      assert.equal(q.total, price, q.model)
      assert.equal(q.sel.type, type)
      assert.equal(q.sel.size, size)
      check(q)
      count++
      for (const layout of ['1', '2', 'B', 'C']) check(build({ ...q.sel, layout }))
      if (size === '1620') {
        for (const g of q.groups) {
          for (const o of g.options) {
            if (o.reason || ['type', 'size', 'install'].includes(g.key)) continue
            const variant = build({ ...q.sel, [g.key]: g.multi ? [o.id] : o.id })
            assert.deepEqual(variant.sel[g.key], g.multi ? [o.id] : o.id, g.key + ' ' + o.id)
            check(variant)
            variants++
          }
        }
      }
    }
  }
}
assert.equal(plans.length, 14)
for (const p of plans) {
  const q = build({ plan: p.id })
  assert.equal(q.total, p.total, p.id)
  for (const [key, val] of Object.entries(p.choices)) assert.equal(q.sel[key], val, p.id + ' ' + key)
  images.add('img/' + p.id + '.webp')
  images.add('img/' + p.page + '.webp')
  check(q)
}
for (const img of images) assert(fs.existsSync(path.resolve(__dirname, '..', img)), img)
console.log(
  'SPAGE OK',
  count,
  'base prices,',
  variants,
  'changes,',
  plans.length,
  'plans,',
  images.size,
  'image paths',
)
