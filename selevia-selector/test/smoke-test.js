const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { sizes } = require('../data/products')
const { build, steps, plans } = require('../js/quote')()
const img = (id) => assert(fs.existsSync(path.join(__dirname, '../img', id + '.webp')), String(id))
steps.forEach((s) => s.pages.forEach(img))
const check = (q) => {
  assert.equal(q.total, q.basic + q.lines.reduce((a, l) => a + l.price, 0))
  assert.equal(q.inc, q.total + Math.round(q.total * 0.1))
  assert.equal(build(q.sel).total, q.total)
  for (const group of q.groups) {
    assert(!group.pick.reason)
    for (const o of group.options) if (o.img) img(o.img)
  }
}
assert.equal(build().total, 1361000)
assert.equal(build().rmb, null)
assert.equal(build({}, [], 0.05).rmb, 52399) // ¥1,497,100 incl. tax
assert.equal(plans.length, 19)
let count = 0
for (const p of plans) {
  img(p.id)
  img(p.page)
  const q = build({ plan: p.id })
  assert.equal(q.total, p.total, p.id)
  for (const [i, k] of p.amounts.entries()) {
    const size = sizes[i][0]
    const config = build({ plan: p.id, planSize: size })
    assert.equal(config.total, k * 1000, p.id + ' ' + size)
    assert.equal(config.sel.size, size)
    if (config.sel.reference) assert(['Stylish', 'Support', 'PLAN09', 'PLAN11'].includes(p.id), p.id)
    check(config)
    count++
  }
}
const sample = build({ plan: 'PLAN09' })
assert.equal(build({ ...sample.sel, towel: 'M' }).total, 2481000)
assert.equal(build({ size: '1216', tub: 'R', lid: 'F', jet: '4' }).sel.tub, 'J')
assert.equal(build({ tub: 'R', pan: 'D', jet: '4', bathTap: 'S' }).sel.extension, 'E')
assert.equal(build({ tub: 'R', pan: 'D', jet: '4', bathTap: 'S' }).sel.bathTap, 'Z')
// P.124 / 147. Jet option + H (20,000) + size-specific extension (33,000).
for (const [tub, jet, price] of [['R', '4', 594000], ['J', '2', 306000], ['S', '2', 353000]]) {
  for (const [size, length] of [['1616', 'E'], ['1618', 'L'], ['1620', 'L']]) {
    const base = { pan: 'D', tub, size }
    const q = build({ ...base, jet, reheat: 'J', extension: 'Z' })
    assert.equal(q.sel.reheat, 'H')
    assert.equal(q.sel.extension, length)
    assert.equal(q.total - build(base).total, price + 20000 + 33000)
    assert.equal(build(q.sel).total, q.total)
    assert.ok(q.issues.some((s) => s.includes('仅限一层')))
  }
}
assert.equal(build({ pan: 'D', reheat: 'Z', extension: 'E' }).sel.extension, undefined)
assert.equal(build({ pan: 'D', reheat: 'H', extension: 'E' }).sel.extension, 'E')
assert.equal(build({ pan: 'D', reheat: 'H' }).sel.extension, 'Z')
assert.ok(build({ region: 'K', bathTap: 'S' }).issues.some((s) => s.includes('泄水栓')))
assert.ok(!build({ region: 'K', bathTap: 'S', lid: 'Z' }).issues.some((s) => s.includes('泄水栓')))
assert.equal(build({ counter: 'N', faucet: 'OH' }).sel.pipes, 'H')
assert.equal(build({ counter: 'N', faucet: 'OH' }).sel.mirror, 'Z')
assert.equal(build({ region: 'G' }).sel.pipes, 'W')
assert.equal(build({ mirror: 'W', coating: 'A' }).sel.rail, 'M')
assert.equal(build({ door: 'J' }).sel.door, 'A')
assert.equal(build({ layout: 'AC', wall: 'GG', surround: 'KW' }).total, 1292000)
assert.equal(build({ layout: 'AR', surround: 'AA', ceiling: 'BW' }).sel.ceiling, 'UA')
assert.equal(build({ fan: 'R', light: 'D', hanger: 'B', door: 'C' }).sel.hanger, 'Z')
assert.equal(build({}, [{ label: 'custom', price: 2000 }]).total, 1363000)
assert.equal(build({ size: '1620', shift: '1' }).opt, -1000)
assert.equal(build({ height: '2', mirror: 'W', light: 'M', fan: 'S', window: 'big' }).sel.light, 'P')
assert.equal(build({ parts: ['BA32-KKNNNNN', 'BA43-KKNNNNN'] }).opt, 7000)
assert.equal(build({ door: 'E', secondDoor: 'B' }).opt, 162000)
assert.equal(build({ pan: 'D', tub: 'R', jet: '4', size: '1620' }).sel.extension, 'L')
for (const [size, k] of sizes) {
  assert.equal(build({ size }).total, k * 1000)
  for (const pos of ['R', 'CR'])
    for (const height of ['N', 'S', 'H', 'T', 'R', 'L', '1', '2', '6', '7'])
      for (const region of ['G', 'I']) {
        const state = {
          size,
          pos,
          height,
          region,
          door: 'M',
          pan: 'D',
          counter: 'N',
          faucet: 'OH',
          bathTap: 'J',
          jet: '2',
          light: 'P',
          window: 'big',
          frame: 'A6',
          support: 'short',
          mirror: 'W',
          hanger: 'N',
        }
        check(build(state))
      }
}
console.log('SELEVIA', count, 'priced plan/size combinations, 7 sizes and dependencies OK')
{
  const plan05 = build({ plan: 'PLAN05' })
  assert.equal(plan05.sel.fan, 'H')
  assert.equal(plan05.sel.hanger, 'N')
  assert.equal(plan05.total, 1905000)
  const wide = build({ mirror: 'W' })
  assert.equal(build({ ...wide.sel, tv: 'A' }).sel.tv, 'Z')
  const tv = build({ tv: 'A' })
  assert.equal(tv.sel.tv, 'A')
  assert.equal(build({ ...tv.sel, mirror: 'W' }).sel.tv, 'Z')
  assert(build({ mirror: 'W', tv: 'A' }).groups.find(g => g.key === 'tv').options.find(o => o.id === 'A').reason)
  const alternate = build({ plan: 'PLAN05', planSize: '1620' })
  assert(alternate.issues.some(n => n.includes('1618 实景') && n.includes('1620 规格')))
  assert(!plan05.issues.some(n => n.includes('附件为手册')))
  assert(!build(alternate.sel).issues.some(n => n.includes('附件为手册')))
}
