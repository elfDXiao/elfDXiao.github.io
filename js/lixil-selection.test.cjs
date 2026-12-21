const assert = require('node:assert/strict')
const spage = require('../spage-selector/js/quote')()
const lidea = require('../lidea-selector/js/quote')()

for (const catalog of [spage, lidea]) {
  const base = catalog.build({})
  const frame = catalog.build({ doorFrame: 'S92' })
  const trimmed = catalog.build({ ...frame.sel, trim: ['S96'] })
  assert.equal(trimmed.total, frame.total + 16000)
  const removed = catalog.build({ ...trimmed.sel, doorFrame: 'off' })
  assert.deepEqual(removed.sel.trim, [])
  assert.equal(removed.total, base.total)
}

const house = spage.build({ type: 'P', install: 'U', other: ['S46', 'T01', 'TENJYO'] })
assert.deepEqual(house.sel.other, [])
assert.equal(house.total, 3377000)
const apartment = spage.build({ install: 'M', other: ['S24', 'S55'], feet: 'S56' })
assert.deepEqual(apartment.sel.other, [])
assert.equal(apartment.sel.feet, 'off')
assert.equal(apartment.total, 3447000)
const valid = spage.build({ install: 'M', type: 'A', oidaki: '4B', other: ['S46'] })
assert.deepEqual(valid.sel.other, ['S46'])
assert.deepEqual(spage.build({ ...valid.sel, oidaki: 'off' }).sel.other, [])
