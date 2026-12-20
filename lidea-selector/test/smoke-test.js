'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { build, prices, steps, plans } = require('../js/quote')()
const images = new Set(steps.flatMap((s) => s.pages.map((p) => 'img/' + p + '.webp')))
let count = 0,
  changes = 0
function check(q) {
  assert(Number.isSafeInteger(q.total) && q.total > 0, q.model)
  assert.equal(q.total, q.basic + q.lines.reduce((v, l) => v + l.price, 0))
  assert.equal(build(q.sel).total, q.total, q.model)
  for (const g of q.groups) {
    assert(
      g.options.some((o) => !o.reason),
      g.key,
    )
    for (const o of g.options) if (o.img) images.add(o.img)
  }
}
for (const [type, map] of Object.entries(prices))
  for (const [size, price] of Object.entries(map)) {
    if (!price) continue
    const q = build({ type, size })
    assert.equal(q.sel.type, type)
    assert.equal(q.sel.size, size)
    assert.equal(q.total, price, q.model)
    assert.equal(build({ type, size, region: 'C' }).total, price + 5000)
    check(q)
    count++
    for (const g of q.groups) {
      if (['type', 'size'].includes(g.key)) continue
      for (const option of g.options) {
        if (option.reason) continue
        const value = g.multi ? [option.id] : option.id
        const next = build({ ...q.sel, [g.key]: value })
        assert.deepEqual(next.sel[g.key], value, q.model + ' ' + g.key + ' ' + option.id)
        check(next)
        changes++
      }
    }
  }
assert.equal(count, 32)
assert.equal(plans.length, 18)
for (const p of plans) {
  images.add('img/' + p.id + '.webp')
  images.add('img/' + p.page + '.webp')
  for (const cold of [false, true]) {
    const q = build({ plan: p.id, cold })
    assert.equal(q.total, cold ? p.cold : p.total, p.id)
    if (!cold)
      for (const [key, val] of Object.entries(p.choices)) assert.deepEqual(q.sel[key], val, p.id + ' ' + key)
    check(q)
  }
}
for (const img of images) assert(fs.existsSync(path.resolve(__dirname, '..', img)), img)
console.log(
  'Lidea',
  count,
  'base prices,',
  changes,
  'changes,',
  plans.length,
  'plans in both regions,',
  images.size,
  'images OK',
)
