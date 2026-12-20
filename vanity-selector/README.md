# Cleanup 洗面柜选型

静态页面入口为 `vanity-selector/index.html`。依赖站点根目录下的公共样式、字体、导航和角色组件。资料库记录为 `js/product-data.js` 的 p24，选型列表入口在 `kitchen.html`。

数据来自《洗面化粧台カタログ》2026.10 价格修订版。界面和代码使用印刷页码，原 PDF 文件页序为印刷页码加 1。

| 系列 | 对应规格表 |
| --- | --- |
| TIARIS | P.25–30 |
| ELVITA | P.43–46 |
| S | P.56 |
| FANCIO | P.66 |
| rakutowa | P.72 |
| BGA | P.78 |
| BTS | P.82 |

`catalog.js` 中的单价表以千日元记录。构建清单时换算成未税日元，按件数合计。人民币仅做汇率换算。报价覆盖标准尺寸、主要部件及页面列出的收纳与附件。非标加工、完整施工辅材、运输、税费和安装须另核。自由定位的镜面不推算安装总高。

在 site 目录运行 `node vanity-selector/test/catalog.test.cjs` 可复核实景套价、TIARIS 价格表、图片引用和组合约束。P.25 中 135 cm 价格与 P.21 含体重秤收纳的下柜相符。S 单面镜以 P.56 规格表的 SRSC 为准，实景中另有 SRKC 标注，订货前需核对。
