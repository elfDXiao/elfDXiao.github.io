// Run from repo root: node js/toto-selector.dom-test.cjs
const fs = require('fs'), vm = require('vm'), assert = require('assert/strict')
const source = fs.readFileSync('js/toto-selector.js', 'utf8').replace(/\r\n/g, '\n')
// Test-only VM exposure. The shipping script remains unchanged.
const src = source.replace(/  render\(\)\n\}\)\(\)\s*$/, "  render()\n  window.audit={choose,rows,notes,get:()=>({q,linkedUndo,state,extras}),set:(s,e=[])=>{state=s; extras=e;render()}}\n})()")
assert.notEqual(src, source)
function node() {
  return { value:'', innerHTML:'', textContent:'', classList:{toggle(){},remove(){},add(){}},
    closest(){return this}, querySelector(){return this}, querySelectorAll(){return []},
    events:{}, addEventListener(t,f){this.events[t]=f}, before(){}, scrollIntoView(){}, setAttribute(){} }
}
function setup(series, files) {
  const window = {}, nodes = new Map()
  let click, ok = true
  const document = {
    currentScript:{dataset:{series}},
    getElementById(id){ if(!nodes.has(id)) nodes.set(id,node()); return nodes.get(id) },
    querySelector(){return null}, querySelectorAll(){return []},
    addEventListener(t,f){if(t==='click')click=f},
  }
  function FormData(x){this.get=k=>x[k]}
  vm.runInNewContext(['js/selector-money.js', ...files].map(p=>fs.readFileSync(p,'utf8')).join('\n')+'\n'+src,
    {window,document,confirm:()=>ok,setTimeout:()=>0,clearTimeout(){},structuredClone,FormData})
  return {a:window.audit,confirm(v){ok=v},
    undo(){click({target:{closest(){return {dataset:{},hasAttribute(){return true}}}}})},
    add(code,price){nodes.get('wizBody').events.submit({preventDefault(){},target:{part:code,label:'synthetic',cost:String(price)}})}}
}
for (const sazana of [true,false]) {
  const dir=(sazana?'sazana':'toto-synla')+'-selector'
  const ui=setup(sazana?'Sazana':'Synla',['js/toto-catalog.js',dir+'/data/plans.js',dir+'/data/doors.js'])
  const a=ui.a, manual={code:'TEST-UNIQUE',label:'Synthetic',price:1000,title:'手填项目|追加明細',step:15,manual:true}
  a.choose('finish',sazana?'HDRFP':'HDPLW')
  assert.equal(a.get().q.total,sazana?1587100:3251900)
  a.choose('door',a.get().q.sel.door)
  assert.equal(a.get().q.sel.finish,sazana?'HDRFP':'HDPLW')
  assert.equal(a.get().q.total,sazana?1587100:3251900)
  if (!sazana) {
    a.choose('head','YDM1N')
    a.choose('color',a.get().q.sel.color)
    assert.equal(a.get().q.sel.head,'YDM1N')
  }
  a.set(sazana?{type:'T',size:'1620'}:{type:'D',size:'1616',light:'KSDA4',fan:'IKJN9'},[manual])
  const old=JSON.stringify(a.get().q.lines),total=a.get().q.total
  a.choose('ceiling','ISJ64')
  assert.ok(a.get().linkedUndo)
  const slope=a.get().q.total
  ui.confirm(false);ui.undo()
  assert.equal(a.get().q.total,slope);assert.ok(a.get().linkedUndo)
  ui.confirm(true);ui.undo()
  assert.equal(a.get().q.total,total);assert.equal(JSON.stringify(a.get().q.lines),old)
  assert.equal(a.get().extras[0].code,'TEST-UNIQUE');assert.equal(a.get().linkedUndo,null)
  a.choose('ceiling','ISJ64');a.choose('ceiling','-');assert.equal(a.get().linkedUndo,null)
  console.log(sazana?'Sazana':'Synla','undo/cancel/invalidation, extras and all line codes restored',total,slope)
}
const ui=setup('Renobio Fit',['renobio-selector/data/products.js','renobio-selector/js/price.js','renobio-selector/js/quote.js','renobio-selector/js/wizard.js']),a=ui.a
a.choose('fan','P')
const t=a.get().q.total
assert.equal(t,1003200);assert.equal(a.get().q.lines.find(x=>x.manufacturerPart==='UFD-112A').code,'P · UFD-112A')
ui.add('UFD-112A',161700);assert.equal(a.get().q.total,t);assert.equal(a.get().extras.length,0)
ui.add('ｕｆｄ－１１２ａ',161700);assert.equal(a.get().extras.length,0)
a.set({});ui.add('UFD-112A',161700);ui.confirm(false);a.choose('fan','P')
assert.notEqual(a.get().q.sel.fan,'P');assert.equal(a.get().extras.length,1)
ui.confirm(true);a.choose('fan','P');assert.equal(a.get().q.total,t);assert.equal(a.get().extras.length,0)
ui.add('P',161700);assert.equal(a.get().extras.length,1)
console.log('Renobio manufacturerPart both orders, NFKC, cancel, short-token guard pass')
