# LIXIL SPAGE 整体浴室选型系统

本版依据《202610lixilspage系列_unlocked.pdf》所列的 2026 年 11 月新款。选型入口和产品资料库使用同一份手册。手册价格均为未税日元，组装费另计，人民币为含安装参考价，仍沿用原页面的换算系数。

## 维护

- `data/products.js` 保存 P.132 的住宅类型、尺寸与型号价格，以及选项、墙板组合和 P.149 的门位适配表。
- `data/plans.js` 记录 P.39–69 的 14 套实景方案。方案金额仅用于卡片标价和测试。报价由 `js/quote.js` 与自由选配共用的逐项计算生成。
- `js/wizard.js` 负责活动控件。页面、报价、打印及 CSV 共用 `../js/toto-selector.js`。与页面无关的施工条件、现场开孔、订单适用性和手填差价需要单独复核。
- [日本官网活动](https://www.lixil.co.jp/lineup/bathroom/s/spage_launch-cp/) 按日本时间 2026-11-02 至 2027-03-31 执行。仅手动选择后减 150,000 日元，限兼容陶瓷墙板或 A 型 Aqua Feel 其中一项。大型项目和特殊订单不适用。底盘和追焚加工独立计价。更新期限时同时检查计价、界面、报价备注及测试。

## 测试

在本站根目录运行以下命令。浏览器测试需要 Python Playwright 和 Chrome，运行前用环境变量 `SPAGE_TEST_PASSWORD` 提供访问密码。

```
node spage-selector/test/smoke-test.js
node spage-selector/test/campaign-test.js
python spage-selector/test/browser.py
```
