'use strict'
const assert = require('node:assert/strict')
const { build } = require('../js/quote')()
for (const beam of ['C01', 'C02', 'C33', 'S80']) {
  const q = build({ type: 'C', beam, light: 'YC', ceiling: 'K2' })
  assert.equal(q.sel.beam, beam)
  assert.equal(build({ ...q.sel, light: 'GP' }).sel.beam, 'off')
}
assert.equal(build({ type: 'C', light: 'YC', size: '1624', beam: 'S80' }).sel.beam, 'off')
assert.equal(build({ type: 'C', light: 'YC', beam: 'C01', fan: 'T' }).sel.beam, 'off')
assert.equal(build({ type: 'C', light: 'YC', beam: 'S79', sound: 'K28' }).sel.beam, 'off')
console.log('Lidea ceiling and beam compatibility OK')
