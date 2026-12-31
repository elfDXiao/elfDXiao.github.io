const fs = require('fs'),
  vm = require('vm'),
  assert = require('assert/strict')
let seed = 20261220
function random() {
  seed = (seed * 1664525 + 1013904223) >>> 0
  return seed / 4294967296
}
for (const a of [true, false]) {
  const dir = (a ? 'sazana' : 'toto-synla') + '-selector/'
  const ctx = vm.createContext({ window: {} })
  for (let f of ['js/selector-money.js', 'js/toto-catalog.js', dir + 'data/plans.js', dir + 'data/doors.js'])
    vm.runInContext(fs.readFileSync(f, 'utf8'), ctx)
  const plans = ctx.window.totoPlans,
    c = ctx.totoCatalog(a, plans)
  if (a) {
    // Printed P.105, 109–110, 120. H2000 only excludes the comfort rail on 1818
    // or with an overhead shower. The quoted length changes with the mirror.
    const pick = (s, key) => c.build(s).groups.find(g => g.key === key).pick
    assert.match(pick({}, 'rail').label, /1095/)
    assert.match(pick({ size: '1818' }, 'rail').label, /945/)
    assert.match(pick({ over: 'SHA7S' }, 'rail').label, /945/)
    assert.equal(pick({ over: 'SHA7S', ceiling: 'ISH32' }, 'rail').id, 'SBE5R')
    for (const ceiling of ['ISH32', 'ISJ62']) {
      assert.notEqual(pick({ size: '1818', ceiling, rail: 'SBRER' }, 'rail').id, 'SBRER')
      assert.match(pick({ ceiling }, 'rail').label, /945/)
      for (const mirror of ['KUWS1', 'KUWS2']) {
        assert.match(pick({ ceiling, mirror }, 'rail').label, /1050/)
        const metal = c.build({ ceiling, mirror, rail: 'SBS2R' })
        assert.equal(metal.sel.rail, 'SBS1R')
        assert.equal(metal.sel.mirror, mirror)
        assert.equal(c.build({ ...metal.sel, mirror: 'KURS1' }).sel.rail, 'SBS2R')
      }
    }
    // P.104–105, 112, 118. Included, optional, mandatory and incompatible fasteners.
    assert.equal(pick({ tub: 'L', fasten: 'KGA13' }, 'fasten').price, 0)
    assert.equal(pick({ tub: 'S', fasten: 'KGA13' }, 'fasten').price, 2300)
    assert.equal(pick({ tub: 'W', drain: 'YFS32' }, 'fasten').id, 'KGA13')
    assert.equal(pick({ tub: 'W', lid: 'YPH13', fasten: 'KGA13' }, 'fasten').id, '-')
    assert.equal(c.build({ lid: 'YPN01' }).sel.fasten, undefined)
    for (const tub of ['S', 'W']) {
      const q = c.build({ tub, ceiling: 'ISJ62', fasten: 'KGA13', drain: 'YFS32' })
      assert.equal(q.sel.ceiling, 'ISJ62')
      assert.equal(q.sel.fasten, '-')
      assert.equal(q.sel.drain, '-')
    }
    const half = { size: '1616', pos: 'A', slim: 'EUA01', tub: 'S', door: '7' }
    assert.equal(c.build(half).sel.door, '7')
    assert.notEqual(c.build({ ...half, fasten: 'KGA13' }).sel.door, '7')
    for (const [size, total] of [['1616', 1334200], ['1620', 1634200]]) {
      const r = c.build({ size, ceiling: 'ISJ64' })
      assert.equal(r.sel.slim, 'EUA01')
      assert.equal(r.total, total)
      assert.equal(c.build({ ...r.sel, slim: '-' }).total, total)
      assert.equal(c.build({ ...r.sel, ceiling: '-', slim: '-' }).sel.slim, '-')
    }
    for (const [size, shape, image] of [
      ['1116', 'R', 'tub-1116-R'],
      ['1317', 'R', 'tub-compact-R'],
      ['1717', 'S', 'tub-1717-S'],
      ['1620', 'S', 'tub-std-S'],
    ]) {
      const tub = c.build({ size }).groups.find(g => g.key === 'tub')
      assert.equal(tub.options.find(o => o.id === shape).img, image)
    }
  } else {
    for (const [ceiling, total] of [['ISJ64', 1773600], ['ISJ65', 1961700]]) {
      const r = c.build({ type: 'D', size: '1616', ceiling, light: 'KSDA4', fan: 'IKJN9' })
      assert.equal(r.sel.slim, 'EUA01')
      assert.equal(r.sel.light, 'KSKE1')
      assert.equal(r.sel.fan, 'IKJC5')
      assert.equal(r.total, total)
    }
  }
  if (a) {
    const p71 = c.build({
      type: 'P',
      size: '1620',
      pos: 'B',
      layout: '2',
      wall: '1V',
      surround: 'H',
      mat: 'L',
      apron: 'YQALM',
      floor: 'CFS4A',
      fan: 'IKJN9',
      shower: 'SRW1B',
      storage: 'ESE4E',
      door: '6',
      finish: 'HDVHP',
      towel: 'KTA21',
      reheat: 'YAJA1',
    })
    assert.equal(p71.total, 2418950)
    assert.equal(p71.lines.find((x) => x.code === 'EWH2V').price, 73500)
    assert.equal(
      c.build({
        type: 'S',
        size: '1616',
        wall: '3F',
        surround: 'F',
        floor: 'CFS42',
        light: 'KSCL1',
        reheat: 'YAJA1',
      }).total,
      1223700,
    )
    assert.equal(c.build({ type: 'P', size: '1616', stand: 'R', pos: 'D' }).model, 'HTA1616UPX1DR')
    assert.equal(
      c.build({
        type: 'P',
        size: '1616',
        pos: 'B',
        layout: '0',
        wall: '3S',
        mat: 'L',
        color: 'K',
        hook: 'KPBAR',
        apron: 'YQALK',
        floor: 'CFS82',
        fan: 'IKJN8',
        mirror: 'KUWS1',
        counter: 'TKRAK',
        door: '5',
        finish: 'HDVAK',
        towel: 'KTA23',
        reheat: 'YAJA1',
      }).total,
      2050650,
    )
  } else {
    assert.equal(
      c.build({
        type: 'G',
        size: '1620',
        layout: '0',
        wall: '1V',
        tub: 'EN',
        color: 'M',
        floor: 'CFSB3',
        counter: 'TKQJM',
        reheat: 'YAJ51',
        clean: 'CQH01',
      }).total,
      3651000,
    )
    assert.equal(c.build({ type: 'G', size: '1616', stand: 'R', pos: 'D' }).model, 'HLV1616UGX4DR')
    for (const size of c.sizes)
      assert.equal(
        c.build({
          type: 'C',
          size,
          wall: '1U',
          surround: 'J',
          color: 'M',
          floor: 'CFS3',
          counter: 'TKQEM',
          joy: 'FBH01',
        }).total,
        c.base('C', size) + 200400,
      )
  }

  let count = 0,
    imgs = new Set(),
    cases = 0
  for (let p of plans) {
    assert.equal(p.base, c.base(p.type, p.size))
    for (let cold of [false, true])
      assert.equal(c.build({ ...p, plan: p.id, cold }).total, cold ? p.cold : p.total)
  }
  for (let size of c.sizes)
    for (let type of c.types)
      if (c.base(type, size)) {
        const q = c.build({ size, type })
        count++
        assert.equal(q.opt, 0, JSON.stringify(q.lines.filter((l) => l.price)))
        for (let g of q.groups)
          for (let o of g.options) {
            if (o.img) imgs.add(o.img)
            if (o.reason) continue
            const r = c.build({ ...q.sel, [g.key]: o.id })
            assert.equal(r.sel[g.key], o.id)
            assert(Number.isInteger(r.total))
            cases++
          }
      }
  console.log(
    c.series,
    count,
    cases,
    'missing',
    Array.from(imgs).filter((img) => !fs.existsSync(dir + 'img/' + img + '.webp')),
  )
  for (let i = 0; i < 1200; i++) {
    let state = {}
    for (let j = 0; j < 6; j++) {
      const q = c.build(state)
      state = { ...q.sel }
      for (let g of q.groups)
        if (random() < 0.33) state[g.key] = g.options[Math.floor(random() * g.options.length)].id
      try {
        let r = c.build(state)
        assert.equal(c.build(r.sel).total, r.total)
      } catch (e) {
        console.log(state)
        throw e
      }
    }
  }
}
