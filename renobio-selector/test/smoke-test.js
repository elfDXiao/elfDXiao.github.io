'use strict'
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm'),
  assert = require('node:assert/strict')
const root = path.resolve(__dirname, '..')
const ctx = vm.createContext({ window: {} })
for (const file of ['../js/selector-money.js', 'data/products.js', 'js/price.js', 'js/quote.js', 'js/wizard.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), ctx, { filename: file })
}
const catalog = ctx.renobioFitCatalog()
const { build, plans } = catalog
const img = (id) => assert.ok(fs.existsSync(path.join(root, 'img', id + '.webp')), id)
const sizes = ['1216', '1116', '1115', '1014']
const bases = {
  N: [841500, 821500, 806500, 781500],
  T: [756500, 736500, 721500, 696500],
  C: [744100, 724100, 709100, 684100],
  B: [838500, 818500, 803500, 778500],
}
const prices = [
  [1071040, 1016040, 1001040, 939040],
  [952540, 932540, 917540, 892540],
  [826500, 806500, 791500, 766500],
  [786640, 766640, 751640, 726640],
  [754100, 734100, 719100, 694100],
  [975300, 955300, 940300, 915300],
]
let changes = 0
for (const [i, size] of sizes.entries()) {
  for (const type of Object.keys(bases)) {
    const q = build({ type, size })
    assert.equal(q.total, bases[type][i], q.model)
    assert.equal(q.opt, 0)
    assert.equal(build({ type, size, region: 'C' }).total, q.total + 5000)
    q.steps.forEach((step) => step.pages.forEach(img))
    for (const g of q.groups) {
      for (const o of g.options) {
        if (o.img) img(o.img)
        if (o.reason) continue
        assert.ok(Number.isInteger(o.price), g.key + o.id)
        const candidate = build({ ...q.sel, [g.key]: g.multi ? [o.id] : o.id })
        assert.equal(String(candidate.sel[g.key]), o.id, g.key + o.id)
        assert.ok(Number.isInteger(candidate.total), g.key + o.id)
        assert.equal(build(candidate.sel).total, candidate.total, g.key + o.id)
        changes++
      }
    }
  }
  for (const [index, p] of plans.entries())
    for (const cold of [true, false]) {
      img(p.id)
      const q = build({ plan: p.id, planSize: size, cold })
      assert.equal(q.total, prices[index][i] + (cold ? 5000 : 0), p.id + size)
      assert.equal(build(q.sel).total, q.total)
      if (size === p.size) assert.equal(q.total, cold ? p.cold : p.total)
    }
}
for (const size of sizes)
  for (const pos of ctx.window.fitProducts.pos)
    for (const ceiling of ['E0', 'K9']) {
      const q = build({ size, pos: pos.id, ceiling })
      assert.ok(!q.groups.find((g) => g.key === 'door').pick.reason)
      assert.equal(q.opt, pos.price + (ceiling === 'K9' ? 10000 - 3000 : 0))
    }
console.log(changes, 'valid option changes and recalculations OK')
const sel = (o) => build(o).sel
assert.equal(sel({ size: '1014', pos: 'RCS' }).door, 'WB')
assert.equal(sel({ size: '1116', pos: 'RLS', ceiling: 'E9' }).door, 'W5')
assert.equal(sel({ floor: '4A', bathtub: 'D' }).bathtub, 'A')
assert.equal(sel({ ceiling: 'K9', door: 'X1', shower_hook: 'GB' }).shower_hook, 'GC')
assert.equal(sel({ mirror: 'AB' }).mirror, 'AA')
assert.equal(sel({ mirror: 'GA', kirei_mirror: 'C' }).kirei_mirror, 'N')
assert.equal(sel({ type: 'B', mirror: 'CD' }).storage, 'NN')
assert.equal(sel({ type: 'T', mirror: 'CA' }).mirror, 'BB')
assert.equal(sel({ type: 'N', tub_tap: 'BS', supply_piping: 'A' }).supply_piping, 'J')
assert.equal(build({ region: 'C', tub_tap: 'BS', supply_piping: 'P' }).opt, 5000 + 67200 + 118000)
assert.equal(build({ type: 'T', supply_piping: 'B' }).opt, 59000)
assert.equal(build({ type: 'C', storage: 'B2' }).opt, 2000)
assert.equal(build({ type: 'B', storage: 'HT' }).opt, 18700)
assert.equal(build({ door: 'X1', door_towel_bar: ['A60'] }).opt, 44000)
assert.equal(build({ door: 'X4', door_towel_bar: ['A60'] }).opt, 43800)
assert.equal(build({ window_frame: 'F01' }).opt, 31900)
assert.equal(sel({ window_frame: 'F75', size: '1014' }).window_frame, 'none')
assert.equal(sel({ layout: '1', wall: 'HN986', surround: 'HN986' }).wall, 'HN642')
assert.equal(build({ layout: '2', wall: 'HN951' }).lines.find((l) => l.key === 'wall').code, 'NJ')
assert.equal(sel({ beam_panel: 'C03' }).beam_panel, 'none')
assert.equal(build({ type: 'T', size: '1014', beam_panel: 'S80' }).opt, 33500)
assert.equal(sel({ misc_options: ['S12', 'S13', 'S31'] }).misc_options.join(','), 'S12,S31')
assert.equal(build({ holes: ['towel', 'hook'] }).opt, 4000)
assert.equal(
  build({ shower_head: 'SF', region: 'C' }).lines.find((l) => l.key === 'faucet').code,
  'QM · BF-KA147TNX-F12PU / A-10314-PU',
)
assert.equal(build({}, [{ price: 100 }], 0.05).rmb, Math.round(841600 * 1.1 * 0.05 * 0.8))
console.log('Renobio Fit OK — 16 bases, 48 plans, 64 door configurations, equipment and pricing')

// Exact manufacturer part identity is available separately from the display code.
{
  const q = build({ type: 'N', size: '1216', fan: 'P' })
  assert.equal(q.total, 1003200)
  assert(q.lines.some(l => l.code === 'P · UFD-112A' && l.manufacturerPart === 'UFD-112A'))
  for (const fan of ['P', 'F', 'G']) {
    const quote = build({ type: 'N', size: '1216', fan })
    assert(quote.issues.some(n => n.includes('AC 100 V') && n.includes('220 V')))
  }
  assert(!build({ type: 'N', size: '1216', fan: 'N' }).issues.some(n => n.includes('220 V')))
}
