const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { sizes } = require('../data/products')
const { build, steps, plans } = require('../js/quote')()
const assets = new Set()
function img(id) {
  if (!assets.has(id)) assert(fs.existsSync(path.join(__dirname, '../img', id + '.webp')), String(id))
  assets.add(id)
}
steps.forEach((s) => s.pages.forEach(img))
function check(q) {
  assert.equal(q.total, q.basic + q.lines.reduce((a, l) => a + l.price, 0))
  assert.equal(q.inc, q.total + Math.round(q.total * 0.1))
  assert.equal(build(q.sel).total, q.total)
  for (const group of q.groups) {
    assert(!group.pick.reason)
    for (const o of group.options) {
      assert(Number.isFinite(o.price), group.key + ' ' + o.id)
      if (o.img) img(o.img)
    }
  }
}
assert.equal(build().total, 1193000)
assert.equal(build().rmb, null)
assert.equal(build({}, [], 0.05).rmb, 45931)
assert.equal(plans.length, 19)
let count = 0
// Verified differences between P.39–56 set totals and P.90–126 option tables.
const differences = {
  High: [1, -3, 0, 0, -3, 0, 1],
  PLAN01: [1, -3],
  PLAN03: [1, -3],
  PLAN09: [0, 0, 0, 2, 0, 2],
  PLAN10: [1, -3],
  PLAN11: [1, 1, 1, 0, 1, 0, 1],
  PLAN13: [1, -3],
}
for (const p of plans) {
  img(p.id)
  img(p.page)
  const q = build({ plan: p.id })
  assert.equal(q.total, p.total, p.id)
  for (const [i, k] of p.amounts.entries()) {
    const size = sizes[i][0]
    const config = build({ plan: p.id, planSize: size })
    const diff = differences[p.id]?.[i] ?? 0
    assert.equal(config.total, k * 1000, p.id + ' ' + size)
    assert.equal(build({ ...p.choices, size }).total, (k - diff) * 1000)
    assert.equal(!!config.sel.reference, !!diff)
    assert.equal(config.sel.size, size)
    check(config)
    count++
  }
}
assert.equal(count, 98)
assert.equal(build({ size: '1216', bathBar: 'N' }).sel.bathBar, 'Z')
assert.equal(build({ door: 'E', pos: 'CR', entryBar: 'A', horizontalBar: 'I' }).sel.horizontalBar, 'I')
assert.equal(build({ door: 'E', pos: 'CR', horizontalBar: 'I' }).sel.horizontalBar, 'Z')
assert.equal(build({ door: 'C', lid: 'A', entryBar: 'J' }).sel.entryBar, 'Z')
assert.equal(build({ door: 'E', frame: 'FA18-ATLS', frameColor: 'D' }).sel.frameColor, 'D')

const sample = build({ plan: 'PLAN13' })
assert.equal(build({ ...sample.sel, grip: 'A' }).total, 2129000)
assert.equal(build({ size: '1216', tub: 'H', lid: 'B' }).sel.tub, 'L')
assert.equal(build({ size: '1216', tub: 'Z', lid: 'B' }).sel.lid, 'A')
assert.equal(build({ tub: 'J', pan: 'D', jet: '2', drain: 'G' }).sel.drain, 'P')
assert.equal(build({ pan: 'D', jet: '2' }).sel.extension, 'E')
assert.equal(build({ pan: 'D', jet: '2', size: '1620' }).sel.extension, 'L')
assert.equal(build({ pan: 'D', jet: '2' }).opt, 572000)
assert.ok(build({ pan: 'D', jet: '2' }).issues.some((s) => s.includes('仅限一层')))
assert.equal(build({ pan: 'D', reheat: 'J', extension: 'E' }).sel.extension, undefined)
assert.equal(build({ pan: 'D', reheat: 'H', extension: 'E' }).sel.extension, 'E')
assert.ok(build({ region: 'K', bathTap: 'S' }).issues.some((s) => s.includes('泄水栓')))
assert.ok(!build({ region: 'K', bathTap: 'S', lid: 'S' }).issues.some((s) => s.includes('泄水栓')))
assert.equal(build({ pan: 'F', jet: '2' }).sel.jet, 'Z')
assert.equal(build({ counter: 'N', shelf: 'M' }).sel.mirror, 'Z')
assert.equal(build({ shelf: 'Y', mirror: 'W' }).sel.mirror, 'S')
assert.equal(build({ region: 'G' }).sel.pipes, 'W')
assert.equal(build({ mirror: 'W', coating: 'A', tv: 'A' }).sel.rail, 'M')
assert.equal(build({ mirror: 'W', tv: 'A' }).sel.tv, 'Z')
assert.equal(build({ door: 'J' }).sel.door, 'A')
assert.equal(build({ layout: 'AC', wall: 'GG', surround: 'KW' }).opt, 55000)
assert.equal(build({ layout: 'FU', wall: 'AM', pos: 'CR', door: 'M' }).opt, 442000)
assert.equal(build({ size: '1620', door: 'G', doorColor: 'K' }).opt, 145000)
assert.equal(build({ door: 'E', doorColor: 'K', secondDoor: 'B' }).opt, 263000)
assert.equal(build({ size: '1620', shift: '1' }).opt, 9000)
assert.equal(build({ height: '2', mirror: 'W', light: 'D', window: 'big' }).sel.light, 'P')
assert.equal(build({ parts: ['FA32-KKNNNNN', 'FA43-KKNNNNN'] }).opt, 8000)
assert.equal(build({}, [{ label: 'custom', price: 2000 }]).total, 1195000)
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
          faucet: 'KM',
          bathTap: 'J',
          jet: '2',
          light: 'P',
          window: 'big',
          frame: 'F6',
          mirror: 'W',
          hanger: 'M',
        }
        check(build(state))
      }
  for (const pos of ['L', 'CL'])
    for (const door of 'ABCDEGJLMNO')
      for (const layout of ['AC', 'FU']) {
        const q = build({ pos, size, door, layout, window: 'small', frame: 'C1' })
        check(q)
      }
}
console.log('RAKUVIA', count, 'prices, 7 sizes, dependencies and', assets.size, 'assets OK')
{
  const plan10 = build({ plan: 'PLAN10' })
  assert.equal(plan10.sel.counterColor, 'HS')
  assert.equal(plan10.total, 1804000)
  const alternate = build({ plan: 'Basic', planSize: '1620' })
  assert(alternate.issues.some(n => n.includes('1616 实景') && n.includes('1620 规格')))
  assert(!build({ plan: 'Basic' }).issues.some(n => n.includes('附件为手册')))
  assert(!build(alternate.sel).issues.some(n => n.includes('附件为手册')))
}
