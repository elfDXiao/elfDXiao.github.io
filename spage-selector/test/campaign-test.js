// LIXIL campaign: Node-only quote and CSV regression tests on published product data.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({ window: {} });
for (const file of ['data/products.js', 'js/price.js', 'js/quote.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context);
}
const Q = context.window.SPAGE.quote;
Q.init(context.window.SPAGE_DATA);
const during = Date.parse('2026-12-15T12:00:00+09:00');
const start = Date.parse('2026-11-02T00:00:00+09:00');
const end = Date.parse('2027-04-01T00:00:00+09:00');
for (const type of ['P', 'C', 'S', 'V', 'A']) {
  Q.reset();
  Object.assign(Q.state.sel, { type, install: 'M', bathtub_pan: 'W', aqua_feil: 'K53' });
  const before = Q.computeQuote(during);
  assert.equal(before.promo, 0);
  assert.equal(Q.setCampaign('aqua', during), type === 'A' ? 'aqua' : null);
  const after = Q.computeQuote(during);
  assert.equal(after.totalEx, before.totalEx - (type === 'A' ? 150000 : 0));
  assert.equal(after.tax, before.tax - (type === 'A' ? 15000 : 0));
  assert.equal(Q.setCampaign('ceramic', during), null);
  for (const wall of ['GRB', 'GRC', 'GRBP', 'GRCP']) {
    Q.state.sel.wall = wall;
    Q.setCampaign(null, during);
    const base = Q.computeQuote(during);
    assert.equal(Q.setCampaign('ceramic', during), 'ceramic');
    const quote = Q.computeQuote(during);
    assert.equal(quote.totalEx, base.totalEx - 150000);
    assert.equal(quote.totalInc, base.totalInc - 165000);
    assert.equal(quote.lines.filter(l => l.code.startsWith('PROMO150')).length, 1);
  }
}
Q.state.sel.wall = 'GRB';
const plain = Q.setCampaign(null, during) || Q.computeQuote(during).totalEx;
for (const key of ['ceramic', 'aqua', 'ceramic']) {
  assert.equal(Q.setCampaign(key, during), key);
  const quote = Q.computeQuote(during);
  assert.equal(quote.totalEx, plain - 150000);
  assert.equal(quote.lines.filter(l => /^PROMO150/.test(l.code)).length, 1);
  assert.equal(Q.computeQuote(start - 1).promo, 0);
  assert.equal(Q.computeQuote(start).promo, -150000);
  assert.equal(Q.computeQuote(end - 1).promo, -150000);
  assert.equal(Q.computeQuote(end).promo, 0);
}
Q.setCampaign('aqua', during);
Q.state.sel.type = 'V';
Q.clearIneligibleCampaign(during);
assert.equal(Q.state.campaign, null);
Q.state.sel.type = 'A';
assert.equal(Q.computeQuote(during).promo, 0);
Q.setCampaign('aqua', during);
Q.state.sel.bathtub_pan = 'S';
assert.equal(Q.computeQuote(during).promo, 0);
Q.setCampaign('ceramic', during);
Q.state.sel.wall = 'PALL';
Q.clearIneligibleCampaign(during);
assert.equal(Q.state.campaign, null);
// Freeze runtime date so CSV (which uses today's eligibility) can be verified after expiry too.
vm.runInContext('Date.now = () => ' + during, context);
Q.state.sel.wall = 'GRB';
Q.setCampaign('ceramic');
const csv = Q.toCSV();
assert.match(csv, /PROMO150-CERAMIC[^\n]+,-150000,-150000/);
assert.doesNotMatch(csv, /PROMO150-AQUA/);
assert.ok(csv.includes('本体価格（税抜）,' + Q.computeQuote().totalEx));
console.log('SPAGE official campaign eligibility, tax, exclusions, JST dates and CSV passed');
