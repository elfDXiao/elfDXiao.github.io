const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { plans, build, steps } = require('../js/catalog.js')()
const assets = new Set(steps.flatMap((s) => s.pages.concat(s.closet || [])))
const basics = {
  '0816G': 1283000,
  '0816X': 1027000,
  '0812X': 924000,
  '0812T': 701000,
  '0808T': 597000,
  '0812L': 528000,
  '0808L': 424000,
  '0815K': 808000,
}
const values = [1283000, 1062000, 925400, 733100, 781900, 528000, 689600, 532800, 424000, 808000]
assert.equal(plans.length, 10)
plans.forEach((p, i) => {
  const q = build({ plan: p.id })
  assert.equal(q.total, values[i])
  assert.equal(build(q.sel).total, q.total)
  assets.add(p.page)
  assets.add(p.id)
})
let tests = 0
for (const [id, price] of Object.entries(basics)) {
  const size = id.slice(0, 4),
    type = id[4]
  const q = build({ size, type })
  assert.equal(q.total, price)
  assert.equal(q.opt, 0)
  assert.equal(
    q.groups
      .find((g) => g.key === 'pos')
      .options.map((o) => o.id)
      .join(''),
    type === 'K' ? 'AC' : id === '0808T' ? 'BD' : 'ABCD',
  )
  for (const pos of 'ABCD')
    for (const stand of 'KS') {
      const b = build({ size, type, pos, stand })
      assert.equal(
        b.model,
        'JSV' + size + 'U' + type + (type === 'K' ? 'B7' : 'W7') + b.sel.pos + b.sel.stand,
      )
      assert.equal(b.total, price)
      for (const g of b.groups) {
        for (const o of g.options) {
          if (o.img) assets.add(o.img)
          if (!g.step) continue
          const c = build({ ...b.sel, [g.key]: o.id })
          assert.equal(c.sel[g.key] === o.id, !o.reason, id + ' ' + g.key + ' ' + o.id)
          assert.equal(c.total, c.basic + c.lines.reduce((sum, x) => sum + x.price, 0))
          assert.equal(c.total, build(c.sel).total)
          assert(!c.groups.some((x) => x.pick.reason))
          tests++
        }
      }
    }
}
for (const name of assets) assert(fs.existsSync(path.resolve(__dirname, '../img', name + '.webp')), name)
const test = (id, input) => build({ size: id.slice(0, 4), type: id[4], ...input })
assert.equal(test('0816G', { mirror: 'KURS1' }).sel.mirror, 'off')
assert.equal(test('0816X', { mirror: 'KUMF3', door: 'HDR3F' }).sel.door, 'fold')
assert.equal(test('0816X', { door: 'HDR3F' }).sel.towel, 'KTA00')
assert.equal(test('0816X', { climate: 'cold' }).sel.faucet, 'SSGFK')
assert.equal(test('0812T', { faucet: 'SSA00' }).sel.head, undefined)
assert.equal(test('0812T', { faucet: 'SSGFK', elbow: 'DHS11' }).sel.elbow, 'default')
assert.equal(test('0812T', { towel: 'KTA00', vertical: 'KER8N' }).total, 722400)
assert.equal(test('0812L', { pos: 'B', door: 'HDR3F' }).sel.door, 'fold')
assert.equal(test('0808T', { pipe: 'AHT11' }).opt, 4400)
assert.equal(test('0808L', { pipe: 'AHT12' }).opt, 4500)
assert.equal(test('0816G', { stand: 'S', trap: 'ATA00', advance: 'ZPUBA021' }).opt, 0)
assert.equal(test('0815K', { pos: 'C', stand: 'S', wall: 'EVAG4', grab: 'KNA00' }).total, 808000 + 32100 - 29100)
assert.equal(test('0815K', { fan: 'IKJN8', spare: 'ZPUBK218L', call: 'KCA14' }).total, 915500)
console.log('Shower Room: 8 bases, 10 plans,', tests, 'option cases,', assets.size, 'assets OK')
