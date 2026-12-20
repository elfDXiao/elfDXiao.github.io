# LIXIL Lidea 整体浴室选型系统

依据《202610lixillidea系列_unlocked.pdf》收录的 2026 年 11 月独栋住宅产品。选型页、系统列表和资料库使用同一版手册。

- `data/products.js` 包含 P.108 的 32 组基础价、P.111 墙板品番和照明限制、P.121 门位矩阵以及选配数据。墙板中文名称为辅助译名，订购时请核对日文和品番。
- `data/plans.js` 收录 P.41–59 的 18 套实景方案。按手册口径排除单独标价的窗框。每套方案均可转为自由选配。
- `js/quote.js` 逐项计算未税日元差价，使用同一套规则处理一般地区、寒冷地区和实景方案。含税金额按 10% 消费税计算，人民币含安装参考价沿用旧版换算系数。现场施工、设备干涉、特殊配件及手填项目需要另行确认。
- `js/wizard.js` 与 `../js/toto-selector.js` 负责选型和报价交互、图片放大、CSV 及打印。更新活动时同步核对日期、报价备注及回归测试。

[日本官网活动](https://www.lixil.co.jp/lineup/bathroom/s/lr_cp2026/)以日本时间计算。墙板活动自 2026-08-05 起免除符合条件的正差价，最高 130,000 日元。照明等联动差价另计。本体活动自 2026-10-07 起减 150,000 日元。两项活动均截至 2027-02-28，须手动选择其一。大型项目、特殊订单和部分住宅方案不适用。实际条件以经销商确认为准。

在站点根目录执行下列测试。浏览器测试依赖 Python Playwright 和 Chrome，访问密码由环境变量 `LIDEA_TEST_PASSWORD` 提供。

```
node lidea-selector/test/smoke-test.js
node lidea-selector/test/campaign-test.js
node lidea-selector/test/cold-region-test.js
node lidea-selector/test/slope-beam-20261019.js
python lidea-selector/test/browser-check.py
```
