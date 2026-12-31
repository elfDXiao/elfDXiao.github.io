// node js/selector-flow.test.cjs (jsdom on NODE_PATH or installed locally)
'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { JSDOM } = require('jsdom')

// Steps, initial yen, CNY at 0.05, first plan ID, general and cold package prices.
const cases = {
  sazana: [14, 1561000, 60099, 'HTA01A', 2418950, 2454050],
  'toto-synla': [14, 3278000, 153247, 'HL01A', 4157000, 4192300],
  shower: [12, 1283000, 56452, 'P01', 1283000],
  spage: [15, 3377000, 139301, 'BA105A', 4751000, 4756000],
  lidea: [15, 1379000, 45507, 'BD01C', 2944000, 2959000],
  'lidea-shower': [11, 1153000, 41220, 'SU16A', 2614800, 2629800],
  renobio: [14, 841500, 37026, 'BK93A', 1071040, 1076040],
  rakuvia: [14, 1193000, 45931, 'Basic', 1193000],
  selevia: [14, 1361000, 52399, 'Basic', 1361000],
}

function run(name) {
  const [steps, initial, rmb, plan, general, cold] = cases[name]
  const dir = path.resolve(__dirname, '..', name + '-selector')
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8')
  const dom = new JSDOM(html.replace(/<script\b(?![^>]*\bsrc=)[^>]*>[\s\S]*?<\/script>/gi, ''), {
    runScripts: 'dangerously', url: 'http://localhost/' + name + '-selector/',
  })
  const win = dom.window, doc = win.document, errors = []
  win.addEventListener('error', e => errors.push(e.error || e.message))
  win.structuredClone = structuredClone
  win.HTMLElement.prototype.scrollIntoView = () => {}
  win.confirm = () => true
  const get = s => {
    const el = doc.querySelector(s)
    assert.ok(el, name + ' missing ' + s)
    return el
  }
  const click = s => {
    const el = get(s)
    assert.ok(!el.disabled, name + ' disabled ' + s)
    el.click()
    assert.deepEqual(errors, [])
  }
  const amount = s => Number(get(s).textContent.replace(/\D/g, ''))
  const change = (s, value) => {
    get(s).value = value
    get(s).dispatchEvent(new win.Event('input', { bubbles: true }))
  }
  const price = n => assert.equal(amount('#sumJPY'), n, name + ' total')
  const choice = (k, v) => '[data-key="' + k + '"][data-value="' + v + '"]'
  const step = n => click('.wstep[data-step="' + n + '"]')
  try {
    // Load the product scripts in their actual order, including data-series on currentScript.
    for (const original of [...doc.querySelectorAll('script[src]')]) {
      const src = original.getAttribute('src').split('?')[0]
      if (!/^(?:data\/|js\/|\.\.\/js\/(?:toto-|selector-money\.))/.test(src)) continue
      const script = doc.createElement('script')
      Object.assign(script.dataset, original.dataset)
      script.textContent = fs.readFileSync(path.join(dir, src), 'utf8')
      doc.body.appendChild(script)
    }
    assert.deepEqual(errors, [])
    assert.equal(doc.querySelectorAll('.wstep').length, steps)
    price(initial)
    change('#rate', '0.05')
    assert.equal(amount('#sumRMB'), rmb)
    change('#rate', '1e308')
    assert.equal(get('#sumRMB').textContent, '—')
    change('#rate', '0.05')
    for (const lang of ['ja', 'zh', 'both']) {
      click('[data-lang="' + lang + '"]')
      price(initial)
    }
    if (name === 'selevia') {
      click(choice('pan', 'D'))
      step(3)
      click(choice('tub', 'R'))
      assert.ok(get(choice('grip', 'A')).classList.contains('on'))
      click(choice('jet', '4'))
      price(2233000)
      click(choice('grip', 'Z'))
      price(2217000)
      click(choice('tub', 'R'))
      price(2217000)
      step(13)
      assert.ok(get(choice('reheat', 'H')).classList.contains('on'))
      assert.ok(get(choice('extension', 'E')).classList.contains('on'))
      click('#reset')
    }
    if (name === 'selevia' || name === 'rakuvia') {
      const jet = name === 'selevia' ? '4' : '2'
      click(choice('pan', 'D'))
      step(3)
      if (name === 'selevia') click(choice('tub', 'R'))
      const before = amount('#sumJPY')
      for (const adapter of ['Z', 'T', 'H']) {
        step(13)
        click(choice('reheat', adapter))
        if (adapter === 'H') click(choice('extension', 'E'))
        const selected = amount('#sumJPY')
        if (adapter === 'H') assert.equal(selected, before + 53000)
        step(3)
        click(choice('jet', jet))
        price(name === 'selevia' ? 2233000 : 1765000)
        step(13)
        click(choice('reheat', 'H'))
        click(choice('extension', 'E'))
        click('#sumToQuote')
        click('#btnBack')
        step(3)
        click(choice('jet', 'Z'))
        price(selected)
        step(13)
        assert.ok(get(choice('reheat', adapter)).classList.contains('on'))
        if (adapter !== 'H') assert.equal(doc.querySelector('[data-key=extension]'), null)
      }
      click('#reset')
    }
    if (name === 'sazana') {
      click(choice('type', 'P'))
      step(3)
      click(choice('tub', 'W'))
      for (const upgraded of [false, true]) {
        if (upgraded) click(choice('fasten', 'KGA13'))
        step(6)
        if (upgraded) click(choice('pan', 'CXA01'))
        const before = amount('#sumJPY')
        click(choice('drain', 'YFS32'))
        price(2060000)
        step(3)
        assert.ok(get(choice('fasten', 'KGA13')).classList.contains('on'))
        step(6)
        click(choice('drain', '-'))
        price(before)
        assert.ok(get(choice('pan', upgraded ? 'CXA01' : '-')).classList.contains('on'))
        step(3)
        assert.ok(get(choice('fasten', upgraded ? 'KGA13' : '-')).classList.contains('on'))
      }
      click('#reset')
      click(choice('type', 'P'))
      step(2)
      assert.equal(doc.querySelectorAll('[data-key=layout]').length, 3)
      for (const [layout, code] of [['1','EWJ3A'], ['2','EWJ4A'], ['0','EWA3A']]) {
        click(choice('layout', layout))
        click(choice('wall', '3A'))
        if (layout !== '0') {
          assert.ok(get('[data-key=wall]').compareDocumentPosition(get('[data-key=surround]')) & 4)
          click(choice('surround', 'J'))
        }
        price(1931000)
        click('#sumToQuote')
        assert.ok(get('#quoteDoc').textContent.includes(code))
        click('#btnBack')
      }
      click('#reset')
    }
    if (name === 'sazana' || name === 'toto-synla') {
      step(11)
      const finish = name === 'sazana' ? 'HDRFP' : 'HDPLW'
      click(choice('finish', finish))
      click('[data-key=door].on')
      assert.ok(get(choice('finish',finish)).classList.contains('on'))
      price(name === 'sazana' ? 1587100 : 3251900)
      click('#reset')
    }
    click('[data-mode=plans]')
    price(general)
    const card = choice('plan', plan) + ' .opt-price'
    assert.equal(amount(card), general)
    if (cold) {
      click('[data-cold="1"]')
      price(cold)
      assert.equal(amount(card), cold)
      assert.equal(get('[data-cold="1"]').getAttribute('aria-pressed'), 'true')
      click('#sumToQuote')
      assert.match(get('#quoteDoc').textContent, /寒冷地区/)
      click('#btnBack')
    } else assert.equal(doc.querySelector('[data-cold]'), null)
    if (doc.querySelector('[data-key=planSize]')) {
      click('[data-key=planSize]:not(.on):enabled')
      const other = get('#sumSize').textContent
      click('[data-mode=free]')
      price(initial)
      click('[data-mode=plans]')
      assert.notEqual(get('#sumSize').textContent, other)
      price(general)
      if (cold) click('[data-cold="1"]')
    }
    if (doc.querySelector('[data-mode=edit]')) {
      click('[data-mode=edit]')
      price(cold || general)
      if (cold) {
        if (name === 'lidea-shower') step(1)
        assert.ok(get(choice('region', 'C')).classList.contains('on'))
        step(0)
        click('[data-mode=plans]')
        price(cold)
        click('[data-cold="0"]')
        price(general)
        click('[data-mode=free]')
        price(cold)
      }
    } else {
      click('[data-mode=free]')
      price(initial)
    }
    assert.deepEqual(errors, [])
    console.log(name, 'DOM, language, totals, plans and restore OK')
  } finally {
    win.close()
  }
}
module.exports = run
if (require.main === module) for (const name of Object.keys(cases)) run(name)
