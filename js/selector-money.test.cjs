const assert = require('node:assert/strict')
const cny = require('./selector-money')
assert.equal(cny(1717100, 0.05, 70), 60099) // Sazana 60,098.50
assert.equal(cny(1670900, '0.0500', 70), 58482) // Rakuvia High
assert.equal(cny(1562000, 0.0525, 70), 57404) // Selevia PLAN08
assert.equal(cny(1717100, 0.04999999999, 70), 60098)
assert.equal(cny(100, '5e-3'), 1)
assert.equal(cny(10000000, 5e-8), 1)
assert.equal(cny(1000, '0.040005', 100, 2), 40.01)
assert.equal(cny(1000, '0.040004', 100, 2), 40)
assert.equal(cny(10000, 0.045, 120), 540)
for (const rate of [null, '', -1, 0, 'n/a', NaN, Infinity, 1e308]) assert.equal(cny(1200000, rate), null)
for (const pct of [60,65,70,75,80,85,100,120]) {
  for (let i = 380; i <= 530; i++) {
    for (const n of [12900, 1035050, 1562000, 1670900, 1717100, 3605800]) {
      const expected = Math.floor((n * pct * i + 500000) / 1000000)
      assert.equal(cny(n, i / 10000, pct), expected)
    }
  }
}
console.log('CNY: decimal half-up boundaries, cents, invalid rates and 7,248 conversions OK')
