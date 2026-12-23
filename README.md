# 《帝国拯救计划》（Empire Rescue Plan）

叙事驱动的政治生存策略游戏（参考《宗主国 Suzerain》本体 + 《利齐亚 Rizia》DLC），首期剧本：**大明 · 崇祯（前 3 回合垂直切片）**。

## 在线试玩

* GitHub Pages：https://wangwei-ying.github.io/empire-rescue-plan/

## 核心特性

* **晨间三方偏见邸报**：《京师官报》《江南清议》《东厂内参》按剧情 Flag 动态刷新，交叉比对揭开信息迷雾。
* **大明舆图沙盘与多轮对话**：7 位明代工笔人物立绘，情报解锁隐藏破局选项（如核实太仓真账后奉天殿「当堂掀桌」）。
* **御案奏折与《皇家诏书》**：批红/驳回/留中 + 8 道可随时签发的主动诏书。
* **燃命微操与延迟暗雷**：透支龙体心神追加行动精力（心神 ≤ 40 触发「圣心多疑」），决策埋下暗雷在后续回合引爆蝴蝶效应。
* **纯逻辑数据驱动引擎**：Zod Schema 校验、静态剧本检查脚本（`npm run validate:story`）与单元测试（`npm test`）。

## 本地开发

```bash
npm install
npm run validate:story
npm test
npm run dev
```
