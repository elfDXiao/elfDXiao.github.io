// dom-test.js — TOTO Sazana 报价系统 UI 渲染自测（jsdom，真实数据）
// 覆盖：15 步条/尺寸 10/默认合计/壁柄联动/タイプ联动/multi/汇率 0.7/报价单/双语/无公式检查
'use strict';
const path = require('path');
// The current catalog uses the shared renderer. Keep the old checks for legacy HTML.
if (require('fs').readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').includes('js/toto-selector.js')) {
  require('../../js/selector-flow.test.cjs')('sazana');
  return;
}
const { JSDOM } = require('jsdom');

let fails = 0;
function assert(name, cond, extra) {
  if (cond) console.log('  ✔', name);
  else { fails++; console.log('  ✘ FAIL:', name, extra != null ? '→ got ' + JSON.stringify(extra) : ''); }
}

function waitFor(win, check, ms) {
  return new Promise(function (resolve, reject) {
    const t0 = Date.now();
    (function poll() {
      let v = null;
      try { v = check(); } catch (e) { /* ignore */ }
      if (v) return resolve(v);
      if (Date.now() - t0 > ms) return reject(new Error('timeout waiting for condition'));
      setTimeout(poll, 50);
    })();
  });
}

(async function main() {
  const htmlFile = path.join(__dirname, '..', 'index.html');
  const dom = await JSDOM.fromFile(htmlFile, {
    runScripts: 'dangerously',
    resources: 'usable',
    pretendToBeVisual: true
  });
  const win = dom.window;
  const doc = win.document;

  await waitFor(win, function () {
    return win.SAZANA && win.SAZANA.wizard && doc.querySelectorAll('#wizStepper .wstep').length === 15;
  }, 8000).catch(function (e) { console.log('  ✘ 页面脚本加载失败:', e.message); process.exit(1); });

  console.log('== 向导初始化 ==');
  assert('步骤条 15 项', doc.querySelectorAll('#wizStepper .wstep').length === 15);
  assert('尺寸卡片 10 个', doc.querySelectorAll('#wizBody .size-card').length === 10);
  assert('1620 卡片选中', (function () { var c = doc.querySelector('#wizBody .size-card.on'); return c && c.getAttribute('data-size') === '1620'; })());
  assert('タイプ 5 个', doc.querySelectorAll('#wizBody input[name="dim_type"]').length === 5);
  assert('默认日元合计(税抜) = ￥1,449,000', doc.querySelector('#sumJPY').textContent.indexOf('1,449,000') >= 0, doc.querySelector('#sumJPY').textContent);

  console.log('== 壁柄第一段（三模式：默认四面同色 39 柄直接可选） ==');
  doc.querySelector('#wizStepper .wstep[data-step="2"]').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  await waitFor(win, function () { return doc.querySelectorAll('#wizBody input[name="wall_plan"]').length === 3 && doc.querySelectorAll('#wizBody input[name="dim_wall"]').length === 39; }, 2000);
  assert('三模式 chips 3 + 四面同色 39 柄（默认）', doc.querySelectorAll('#wizBody input[name="wall_plan"]').length === 3 && doc.querySelectorAll('#wizBody input[name="dim_wall"]').length === 39);
  doc.querySelector('#wizBody input[name="dim_wall"][data-code="EGAA1"]').click();  // T タイプ +105,000（P/T/S/F 同価）
  await waitFor(win, function () { return doc.querySelector('#sumJPY').textContent.indexOf('1,554,000') >= 0; }, 2000);
  assert('选 EGAA1 后合计 = 1,554,000', doc.querySelector('#sumJPY').textContent.indexOf('1,554,000') >= 0, doc.querySelector('#sumJPY').textContent);
  // HⅡ 柄 EGAB5 第一段直接点击（T タイプ +63,000）——无第二段
  doc.querySelector('#wizBody input[name="dim_wall"][data-code="EGAB5"]').click();
  await waitFor(win, function () { return doc.querySelector('#sumJPY').textContent.indexOf('1,512,000') >= 0; }, 2000);
  assert('选 EGAB5（HⅡ柄）后合计 = 1,512,000（+63,000）', doc.querySelector('#sumJPY').textContent.indexOf('1,512,000') >= 0, doc.querySelector('#sumJPY').textContent);

  console.log('== 跳色两段（切跳色器具面侧模式 → ACC_* → 跳色柄 + 周辺グレード + 周辺柄） ==');
  doc.querySelector('#wizBody input[name="wall_plan"][data-wall-plan="FRONT_ACCENT"]').click();
  await waitFor(win, function () { return doc.querySelectorAll('#wizBody input[name="dim_wall"]').length === 4; }, 2000);
  assert('跳色模式 ACC_* 4 个（跳色板グレード）', doc.querySelectorAll('#wizBody input[name="dim_wall"]').length === 4);
  doc.querySelector('#wizBody input[name="dim_wall"][data-code="ACC_PRE"]').click();
  await waitFor(win, function () { return doc.querySelectorAll('#wizBody input[name="wall_surround"]').length === 3; }, 2000);
  assert('周辺グレード 3 chips', doc.querySelectorAll('#wizBody input[name="wall_surround"]').length === 3);
  const accPats = doc.querySelectorAll('#wizBody input[name="wall_pattern"]').length;
  assert('アクセント柄 chips ≥ 4（プレミアムグレード）', accPats >= 4, accPats);
  doc.querySelector('#wizBody input[name="wall_surround"][data-wall-surround="周辺ベーシックグレード"]').click();
  await waitFor(win, function () { return doc.querySelectorAll('#wizBody input[name="wall_surround_pattern"]').length === 3; }, 2000);
  assert('周辺柄 chips 3（ベーシックグレード）', doc.querySelectorAll('#wizBody input[name="wall_surround_pattern"]').length === 3);
  doc.querySelector('#wizBody input[name="wall_pattern"][data-wall-pattern="EG2J1"]').click();
  doc.querySelector('#wizBody input[name="wall_surround_pattern"][data-wall-surround-pattern="EGAG2"]').click();
  await waitFor(win, function () { return doc.querySelector('#wizBody').textContent.indexOf('品番：EG2J1+EGAG2') >= 0; }, 2000);
  assert('アクセント品番 EG2J1+EGAG2 显示', doc.querySelector('#wizBody').textContent.indexOf('EG2J1+EGAG2') >= 0);
  // 价格：T タイプ ACC_PRE × 周辺BASIC = +10,500（L1=P/T/S/F）→ 1,449,000+10,500 = 1,459,500
  await waitFor(win, function () { return doc.querySelector('#sumJPY').textContent.indexOf('1,459,500') >= 0; }, 2000);
  assert('T タイプ ACC_PRE × 周辺BASIC → 1,459,500', doc.querySelector('#sumJPY').textContent.indexOf('1,459,500') >= 0, doc.querySelector('#sumJPY').textContent);

  console.log('== タイプ切换（P）联动本体价 ==');
  doc.querySelector('#wizStepper .wstep[data-step="0"]').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  await waitFor(win, function () { return doc.querySelectorAll('#wizBody input[name="dim_type"]').length === 5; }, 2000);
  doc.querySelector('#wizBody input[name="dim_type"][data-code="P"]').click();
  await waitFor(win, function () { return doc.querySelector('#sumJPY').textContent.indexOf('1,646,500') >= 0; }, 2000);
  assert('切 P タイプ后合计 1,636,000+10,500（ACC_PRE×周辺BASIC L1） = 1,646,500', doc.querySelector('#sumJPY').textContent.indexOf('1,646,500') >= 0, doc.querySelector('#sumJPY').textContent);

  console.log('== multi 渲染（step 6 便利アイテム） ==');
  doc.querySelector('#wizStepper .wstep[data-step="6"]').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  await waitFor(win, function () { return doc.querySelectorAll('#wizBody input[name="multi_clean_other"]').length >= 4; }, 2000);
  assert('便利アイテム multi ≥ 4 项', doc.querySelectorAll('#wizBody input[name="multi_clean_other"]').length >= 4);
  doc.querySelector('#wizBody input[name="multi_clean_other"][data-code="YFS32"]').click();  // おそうじ浴槽
  await waitFor(win, function () { return doc.querySelector('#sumOpt').textContent.indexOf('200,200') >= 0; }, 2000);
  assert('勾选おそうじ浴槽后选项合计 = 200,200（壁10,500+浴槽189,700）', doc.querySelector('#sumOpt').textContent.indexOf('200,200') >= 0, doc.querySelector('#sumOpt').textContent);

  console.log('== 汇率 / 人民币（0.7 计价，页面无公式） ==');
  const rate = doc.querySelector('#rate');
  rate.value = '0.05';
  rate.dispatchEvent(new win.Event('input', { bubbles: true }));
  await waitFor(win, function () { return doc.querySelector('#sumRMB').textContent !== '—'; }, 2000);
  const rmbTxt = doc.querySelector('#sumRMB').textContent;
  assert('人民币合计已计算（非 —）', rmbTxt !== '—', rmbTxt);
  const rateHint = doc.querySelector('.rate-hint').textContent;
  assert('rate-hint 无公式（仅含安装费描述）', rateHint.indexOf('安装') >= 0 && rateHint.indexOf('0.7') < 0 && rateHint.indexOf('×') < 0, rateHint);

  console.log('== 生成报价单 ==');
  doc.querySelector('#wizStepper .wstep[data-step="14"]').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  await waitFor(win, function () { return !doc.querySelector('#btnFinish').hidden; }, 2000);
  const finish = doc.querySelector('#btnFinish');
  assert('步骤 14 显示生成报价单按钮', finish && !finish.hidden);
  finish.dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  await waitFor(win, function () { return doc.querySelector('#view-quote').classList.contains('active') && doc.querySelector('#quoteDoc .doc-header'); }, 2000);
  assert('报价单 tab 激活', doc.querySelector('#view-quote').classList.contains('active'));
  const qtext = doc.querySelector('#quoteDoc').textContent;
  assert('报价单含品番 HTV1620UP', qtext.indexOf('HTV1620UP') >= 0);
  assert('报价单含税込合計', qtext.indexOf('税込') >= 0);
  assert('报价单无公式（不含 0.7 / 7折 / ×汇率）', qtext.indexOf('0.7') < 0 && qtext.indexOf('7折') < 0 && qtext.indexOf('×汇率') < 0 && qtext.indexOf('×為替') < 0, qtext.slice(0, 200));
  assert('报价单含安装费描述', qtext.indexOf('安装人工费') >= 0 || qtext.indexOf('据付人工費') >= 0);

  console.log('== 返回选型 + 语言切换 ==');
  doc.querySelector('#btnBack').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  assert('返回后向导显示', doc.querySelector('#view-wizard').classList.contains('active'));
  doc.querySelector('#langBar .lang-btn[data-lang="ja"]').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  const h3 = doc.querySelector('#wizBody .wiz-step-head h3');
  assert('日文模式步骤标题含日文', h3 && (h3.textContent.indexOf('オプション') >= 0 || h3.textContent.indexOf('ドア') >= 0 || h3.textContent.indexOf('サイズ') >= 0), h3 && h3.textContent);
  doc.querySelector('#langBar .lang-btn[data-lang="zh"]').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
  assert('中文模式步骤标题为中文', /[\u4e00-\u9fff]/.test(doc.querySelector('#wizBody .wiz-step-head h3').textContent), doc.querySelector('#wizBody .wiz-step-head h3').textContent);

  console.log('== 下载入口（唯一·百度网盘直达）==');
  const dlLinks = doc.querySelectorAll('a.download-link');
  assert('仅 1 个下载入口', dlLinks.length === 1, dlLinks.length);
  assert('保留右侧 dl-box 卡片', !!doc.querySelector('.dl-box a.download-link'));
  assert('链接直达百度网盘', dlLinks[0] && String(dlLinks[0].getAttribute('href')).indexOf('https://pan.baidu.com/s/') === 0, dlLinks[0] && dlLinks[0].getAttribute('href'));
  assert('不再指向服务器 PDF', doc.documentElement.outerHTML.indexOf('assets/pdf/') < 0);
  assert('左下 dl-row 已删除', !doc.querySelector('#dlRow'));

  console.log('\n' + (fails === 0 ? '✅ 全部通过' : '❌ ' + fails + ' 项失败'));
  dom.window.close();
  process.exit(fails === 0 ? 0 : 1);
})().catch(function (e) { console.error('测试异常:', e); process.exit(1); });
