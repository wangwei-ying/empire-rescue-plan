# 《帝国拯救计划》数据结构规范与大明崇祯前 3 回合详细设计

本文档基于 [gdd.md](file:///home/antigravity/upload/gdd.md) 深化而成，补齐了原文档中的数值区间冲突、缺失字段（贪墨损耗、精力点、战线、延迟暗雷队列）及配置表结构，作为 Phase 1 引擎与崇祯前 3 回合垂直切片（Vertical Slice）的**唯一开发规范**。

---

## 1. 系统核心循环与数据流架构

```mermaid
flowchart TD
    TStart["回合开始 (Turn N)"] --> News["阶段 1：晨间邸报刷新\n（官报 / 江南清议 / 东厂内参，按 Flags 动态生成）"]
    News --> Hub["阶段 2：大明沙盘主界面\n初始 3 AP（精力）"]
    Hub --> Node["地图剧情节点（多轮对话）\n消耗 1 AP，部分选项受情报 Flag 解锁"]
    Hub --> Memo["奏折批阅台（2~3 份）\n批红 / 驳回 / 留中"]
    Hub --> Decree["右侧《皇家诏书》面板\n消耗权威/预算，随时签发"]
    Hub --> Burn["阶段 3：燃命微操（可选）\n透支 20 龙体/心神 → +1 AP\n（心神 ≤ 40 触发多疑/幻觉 Debuff）"]
    Burn --> Hub
    Node --> Hub
    Memo --> Hub
    Decree --> Hub
    Hub -->|"所有必做节点与奏折完成"| Resolve["阶段 4：回合结算\n1. 诏书与财政收支（扣除贪墨损耗率）\n2. 辽东/中原战线推进\n3. 暗雷队列（DelayedTriggers）检定引爆\n4. 红线危机/结局判定"]
    Resolve -->|"未触发终局且 Turn < Max"| TStart
    Resolve -->|"触发终局或抵达切片终点"| Ending["终局清算：《崇祯实录》与政治光谱"]
```

---

## 2. 完整 TypeScript / JSON Schema 规范

> [!IMPORTANT]
> **相对原 GDD 的关键修订**：
> 1. **派系区间统一为 `0 ~ 100`**（0~19 谋逆/敌视，20~39 离心，40~59 观望，60~79 顺从，80~100 拥戴），解决原文档 3.2 节与 5.1 节数值口径不一致的问题。
> 2. **信息迷雾通用化**：将 `budgetAudited` 升级为 `auditedKeys: string[]` + `fogReports`，支持对国库、辽东兵力、河南灾情等多个维度做真伪交叉比对。
> 3. **显式化暗雷队列**：新增 `scheduledTriggers` 字段，精准控制决策在 2~4 回合后引爆。
> 4. **强制兜底校验**：所有对话步骤必须存在至少 1 条无前置条件的选项，防止信息不足导致死锁。

### 2.1 全局运行时存档 (`GameState`)

```typescript
export type FactionId = 'donglin' | 'eunuch' | 'military' | 'clan';
export type DecreeCategory = 'economy' | 'military' | 'court' | 'secret';
export type DebuffId = 'paranoia' | 'exhausted';
export type TurnPhase = 'newspaper' | 'action' | 'resolution' | 'ending';

export interface FogReport {
  reportedDisplay: string;      // 未核实时展示给玩家的虚假/模糊口径（如 "户部报：-2"）
  source: string;               // 口径来源（如 "户部太仓月报"）
  discrepancyHint: string;      // 悬停提示（如 "账目含糊，需东厂密查或清查诏书核实"）
}

export interface ChronicleEntry {
  turn: number;
  dateLabel: string;            // 如 "崇祯十五年冬"
  category: 'dialogue' | 'memorial' | 'decree' | 'trigger' | 'burn' | 'resolution';
  title: string;
  summary: string;
}

export interface ScheduledTrigger {
  triggerId: string;
  triggerTurn: number;
}

export interface GameState {
  scenarioId: string;           // "ming_chongzhen"
  turn: number;                 // 当前回合（1 ~ maxTurns）
  maxTurns: number;             // 垂直切片为 3，完整版为 8
  phase: TurnPhase;

  resources: {
    budget: number;             // 真实国库：-10 ~ +15（红线 <= -5）
    authority: number;          // 皇家权威：0 ~ 10（红线 <= 0）
    stability: number;          // 民心稳定：0 ~ 10（红线 <= 0，预警 < 2）
    military: number;           // 军备战力：0 ~ 10
    sanity: number;             // 龙体/心神：0 ~ 100（<= 40 触发 paranoia，<= 20 触发 exhausted）
    actionPoints: number;       // 当前回合剩余精力（每回合重置为 3）
    maxActionPoints: number;    // 基础精力上限（3）
  };

  factions: Record<FactionId, number>; // 0 ~ 100 后台隐藏值
  corruption: number;           // 0 ~ 60（官僚贪墨损耗百分比）

  frontlines: {
    liaodong: number;           // 0 ~ 100（辽东宁锦防线）
    zhongyuan: number;          // 0 ~ 100（中原剿匪防线）
  };

  compass: {
    central: number;            // -10（妥协分权）~ +10（铁血集权）
    pragmatic: number;          // -10（恪守礼法）~ +10（权变务实）
  };

  auditedKeys: string[];        // 已核实的迷雾键，如 ["budget", "henan_famine", "liaodong_troops"]
  fogReports: Record<string, FogReport>;
  debuffs: DebuffId[];

  flags: string[];              // 全局剧情标记
  activeDecrees: string[];      // 已颁布且持续生效的诏书 ID
  completedNodes: string[];     // 已完成的地图节点 ID
  resolvedMemorials: string[];  // 已批阅的奏折 ID
  scheduledTriggers: ScheduledTrigger[]; // 待引爆暗雷队列
  triggeredIds: string[];       // 已引爆的暗雷 ID（防重复）

  burnCountThisTurn: number;    // 本回合燃命次数（上限 2 次）
  chronicle: ChronicleEntry[];  // 《崇祯实录》编年史记录
  lastResolution?: TurnResolutionReport; // 最近一次回合结算明细
  endingId?: string;            // 触发的结局 ID
}
```

### 2.2 通用条件检定 (`Condition`) 与效果载荷 (`EffectPayload`)

```typescript
export interface Condition {
  requiredFlags?: string[];
  excludedFlags?: string[];
  requiredDecrees?: string[];
  excludedDecrees?: string[];
  minResources?: Partial<Record<'budget' | 'authority' | 'stability' | 'military' | 'sanity', number>>;
  maxResources?: Partial<Record<'budget' | 'authority' | 'stability' | 'military' | 'sanity', number>>;
  minFactions?: Partial<Record<FactionId, number>>;
  maxFactions?: Partial<Record<FactionId, number>>;
  requiredAudits?: string[];
}

export interface EffectPayload {
  budget?: number;
  authority?: number;
  stability?: number;
  military?: number;
  sanity?: number;
  corruption?: number;          // 如 -10 表示降低 10% 贪墨损耗
  frontlines?: Partial<{ liaodong: number; zhongyuan: number }>;
  factions?: Partial<Record<FactionId, number>>;
  compass?: Partial<{ central: number; pragmatic: number }>;
  addFlags?: string[];
  removeFlags?: string[];
  auditKeys?: string[];         // 解除指定信息迷雾
  scheduleTriggers?: Array<{ triggerId: string; delayTurns: number }>;
}
```

### 2.3 五大核心剧本配置表结构

| 配置文件 | 用途 | 关键字段说明 |
| :--- | :--- | :--- |
| `characters.json` | 朝臣与角色定义 | `id`, `name`, `title`, `faction`, `portrait`, `bio`, `moodLabels` |
| `nodes.json` | 地图剧情节点与多轮对话 | `id`, `turn`, `type`, `mandatory`, `apCost`, `mapPos {x, y}`, `locationName`, `title`, `summary`, `condition`, `steps[]`（含 `choices[].lockedBehavior: 'hide' \| 'disable'`, `lockedHint`, `riskTag`） |
| `memorials.json` | 桌面奏折批阅 | `id`, `turn`, `title`, `sender`, `faction`, `urgency`, `content`, `options: { approve, reject, table }` |
| `decrees.json` | 《皇家诏书》侧边栏 | `id`, `name`, `category`, `cost { authority, budget }`, `condition`, `immediateEffects`, `perTurnEffects`, `backlashWarning`, `desc` |
| `newspapers.json` | 《京师邸报》偏见新闻 | `id`, `turn`, `outlet: 'official' \| 'jiangnan' \| 'eunuch_intel'`, `priority`, `condition`, `headline`, `subhead`, `body`, `marginalNote` |
| `triggers.json` | 暗雷库（延迟事件） | `id`, `title`, `category`, `condition`, `narrative`, `effects` |
| `endings.json` | 红线崩盘与多结局判定 | `id`, `title`, `subtitle`, `tier`, `triggerOnRedLine`, `priority`, `condition`, `epilogue` |

### 2.4 静态剧本校验规则（`scripts/validate-story.ts`）

构建与提交前自动执行 5 项强校验：
1. **Zod Schema 校验**：所有 JSON 严格匹配类型与数值范围。
2. **步骤引用完整性**：所有 `choice.nextStep` 必须指向同节点内存在的 `stepId` 或 `"END"`。
3. **防死锁兜底检查**：每个对话步骤至少有 1 条 `condition` 为空的选项。
4. **暗雷与角色引用检查**：所有 `speaker` 必须存在于 `characters.json`，所有 `scheduleTriggers[].triggerId` 必须存在于 `triggers.json`。
5. **孤儿 Flag 预警**：检测被 `requiredFlags` 依赖但全剧本从未通过 `addFlags` 产出的死标记，消灭拼写错误。

---

## 3. 数值与结算公式设计

### 3.1 贪墨损耗公式（阶段 4 回合结算）

每回合结算财政收入时，基础税赋（默认 `+2`）与所有 `activeDecrees` 的正收益之和记为 `grossIncome`：

$$\text{corruptionLoss} = \left\lfloor \text{grossIncome} \times \frac{\text{corruption}}{100} \right\rfloor$$

* 若 `grossIncome >= 2` 且 `corruption >= 30`，保底至少损耗 `1` 点国库，让玩家直观感受到“朝廷拨下 3 份银子，经官僚之手只剩 2 份”的窒息感。
* 军饷与朝廷常规维持费默认每回合 `-2`（受战线恶化或诏书影响增减），净收支直接结算到 `resources.budget`。

### 3.2 战线自然演化与红线危机

* **辽东防线（`liaodong`）**：每回合自然 `-8`（清军南下压力）；若 `military >= 6` 则抵消 `+4`，若 `factions.military < 30` 则额外 `-6`（将领消极怠战）。
* **中原防线（`zhongyuan`）**：每回合自然 `-10`（流寇蔓延）；若 `stability < 2` 额外 `-10`（饥民从贼），若 `stability >= 5` 则 `+4`。
* **即刻崩盘红线**：
  * `budget <= -5` → 触发 **【国库枯竭·九边兵变】**
  * `authority <= 0` → 触发 **【皇权旁落·权臣傀儡】**
  * `stability <= 0` → 触发 **【民心溃散·京师内变】**
  * `liaodong <= 0` 或 `zhongyuan <= 0` → 触发 **【防线崩塌·煤山悲歌】**

### 3.3 燃命微操（龙体与心神）

* 每回合基础 `3 AP`，地图通常有 `4` 个事件节点（`2~3` 个必做 + `1~2` 个高价值情报/暗访节点）。
* 玩家可随时点击 **【燃命批阅】**（每回合最多 2 次）：`sanity -20` 换取 `actionPoints +1`。
* 当 `sanity <= 40` 时自动挂载 **`paranoia`（圣心多疑）** Debuff：界面泛起朱墨压迫暗角，部分对话选项旁会出现真假难辨的“帝王猜忌低语”，且与东林/武将对话更易滑向极端。

---

## 4. 大明·崇祯前 3 回合垂直切片详细剧本设计

### 4.1 初始态势（崇祯十五年冬 · Turn 1）

* **真实显性资源**：`budget: +1`（**未核实**，户部虚报为 `-2`）、`authority: 4`、`stability: 3`、`military: 4`、`sanity: 80`、`AP: 3/3`
* **隐藏参数**：`corruption: 35%`；派系 `东林 45（观望） / 厂卫 65（顺从） / 边镇 40（观望） / 宗亲 55（观望）`；战线 `辽东 42% / 中原 35%`
* **核心角色**：
  * **周延儒**（内阁首辅 · 东林/士绅代表）：老谋深算，善以礼法与哭穷裹挟皇权。
  * **王承恩**（司礼监秉笔太监 · 内廷厂卫）：忠直谨慎，掌握东厂情报网。
  * **孙传庭**（兵部侍郎/陕西总督 · 铁血儒将）：大明最后能战之臣，苦缺粮饷与练兵时间。
  * **吴三桂**（辽东总兵 · 边镇枭雄）：手握关宁铁骑，待价而沽。

---

### 4.2 三回合事件、奏折、邸报与暗雷总表

#### Turn 1：崇祯十五年冬 ·《太仓迷雾》

| 类型 | ID / 标题 | 消耗与属性 | 核心冲突与分支设计 | 埋下的 Flag / 暗雷 |
| :--- | :--- | :--- | :--- | :--- |
| **邸报** | 官报 / 江南清议 / 东厂内参 | 开局必读 | 官报称“辽东小捷、太仓告罄”；江南清议骂剿饷苛政；东厂内参暗示“周首辅私宅夜入江南银号账房” | 引导玩家先查真相再上朝 |
| **节点 1** | `t1_wang_briefing`<br>乾清宫密室：司礼监密呈 | 1 AP · 密议（可选，强烈建议先做） | 王承恩呈上东厂核账底簿，揭穿户部虚报 `-2`（实为 `+1`），并递交周延儒受贿铁证。可选：① 嘉奖东厂并令其盯紧江南（厂卫+10，东林-5）；② 收下密报但告诫厂卫不得越权（权威+1，厂卫-5）。 | 核实 `budget` 迷雾；获得 **`intel_zhou_ready`** |
| **节点 2** | `t1_court_zhou`<br>奉天殿：太仓迷雾与首辅试探 | 1 AP · 必做 | 周延儒以辽东索饷为由哭穷，逼陛下在河南再加征剿饷。<br>• **【当堂掀桌】**（需 `intel_zhou_ready`）：锦衣卫立抄周府！`budget +4, authority +2, donglin -25, eunuch +15, central +2`<br>• **【暗中敲打】**（需 `intel_zhou_ready`）：屏退左右逼其带头捐饷。`budget +2, authority +1, donglin -10, pragmatic +1`<br>• **【准奏加征河南剿饷】**（兜底）：`budget +2, stability -2, donglin +10`<br>• **【驳回加征，暂发内帑】**（兜底）：`budget -1, authority -1, clan -10, stability +1` | 掀桌 → `raided_zhou`（**T2 引爆江南漕运罢运**）<br>敲打 → `warned_zhou`（T2/T3 文官消极怠工）<br>加征 → `henan_tax_hike`（**T2 引爆河南饥民投闯**） |
| **节点 3** | `t1_liaodong_council`<br>兵部值房：关宁铁骑索饷 | 1 AP · 必做 | 吴三桂遣使告急，称关宁军三月无饷恐生变。<br>• **【全额拨发辽饷】**：`budget -2, military +1, liaodong +12, factions.military +15`<br>• **【先发半饷，派内臣监军】**：`budget -1, liaodong +5, eunuch +10, military -12`<br>• **【严旨申斥，令其就地筹粮】**：`authority +1, liaodong -6, military -18` | 严斥/克扣 → `wu_resentment`（**T3 引爆关宁抗命索权**）<br>派监军 → `liaodong_eunuch_monitor` |
| **节点 4** | `t1_private_visit`<br>正阳门暗访：京师粮市与流民 | 1 AP · 可选（需燃命或放弃节点1） | 微服私访城南粥棚，亲见河南逃荒百姓易子而食，识破地方官“灾情已缓”的假奏折。 | 核实 `henan_famine`；获得 **`intel_henan_famine`**，`stability +1, pragmatic +2` |
| **奏折 1** | `m1_henan_relief`<br>《河南巡抚请缓征灾区田赋疏》 | 桌面公文 | 准奏（`budget -1, stability +2, zhongyuan +8`） / 驳回（`budget +1, stability -2, zhongyuan -8`） / 留中（`authority -1, donglin -5`） | 准奏写入 `henan_tax_relief` |
| **奏折 2** | `m1_eunuch_supervise`<br>《司礼监请设京营监军疏》 | 桌面公文 | 准奏（`corruption -5, eunuch +10, military -10, central +1`） / 驳回（`military +8, eunuch -8`） / 留中（无波动，权威-1） | 准奏写入 `ky_eunuch_guard` |

---

#### Turn 2：崇祯十六年春 ·《暗雷初爆与潼关催战》

| 类型 | ID / 标题 | 消耗与属性 | 核心冲突与分支设计 | 埋下的 Flag / 暗雷 |
| :--- | :--- | :--- | :--- | :--- |
| **暗雷引爆** | 动态响应 T1 选择 | T1 结算/T2 开局 | • 若 `raided_zhou` → **【江南漕运罢运】**（`budget -2, donglin -10`，清议怒斥酷吏）<br>• 若 `henan_tax_hike` → **【饥民十万投闯】**（`zhongyuan -15, stability -1`） | 体现“延迟 1~2 回合反噬” |
| **节点 1** | `t2_sun_campaign`<br>文华殿：孙传庭潼关方略 | 1 AP · 必做 | 孙传庭练秦兵仅成六成，满朝文官逼其立刻出关剿闯。<br>• **【严旨催战，限期破贼】**：`authority +1, donglin +10, military -1, zhongyuan +5`（短期好看，埋惨败暗雷）<br>• **【准其再练一季，加拨军资】**：`budget -2, military +2, factions.military +15, zhongyuan +10`<br>• **【凭河南灾情密访：稳守潼关、先赈后剿】**（需 `intel_henan_famine`）：`budget -1, stability +2, zhongyuan +14, pragmatic +2` | 催战 → `sun_rushed_battle`（**T3 引爆潼关大败，中原崩溃风险**）<br>稳练 → `sun_ready` |
| **节点 2** | `t2_jiangnan_delegation`<br>内阁暖阁：江南士绅请命 | 1 AP · 必做 | 江南士绅联名施压（若抄过周府则要求释放余党、废除东厂；未抄则要免征商税）。<br>• **【铁血镇压，锁拿带头举人】**：`authority +1, central +2, donglin -20, budget +1`<br>• **【许以盐引换捐输】**：`budget +2, corruption +6, donglin +12, pragmatic +1`<br>• **【温言安抚，暂缓清丈】**：`authority -1, donglin +15, stability +1` | 镇压 → `jiangnan_crackdown`（T3 舆论危机） |
| **节点 3** | `t2_clan_banquet`<br>皇极殿偏殿：宗室捐饷宴 | 1 AP · 可选 | 召见京师勋戚与宗室，借祖宗社稷之名劝捐。<br>• **【赐丹书铁券换急饷】**：`budget +3, authority -1, clan +10`<br>• **【当众揭短，强派捐额】**：`budget +4, central +2, clan -25, stability +1`<br>• **【以情动人，微额乐捐】**：`budget +1, clan +8` | 强派 → `clan_alienated` |
| **节点 4** | `t2_eunuch_secret`<br>东厂秘档：关外密信 | 1 AP · 可选 | 王承恩截获清军多尔衮致辽东诸将劝降书抄本，可查实吴三桂动向。 | 核实 `liaodong_troops`；获得 **`intel_wu_contact`**（解锁 T3 反制选项） |
| **奏折 1** | `m2_sea_ban`<br>《福建巡抚请暂开海禁通商疏》 | 桌面公文 | 准奏（`budget +2, pragmatic +2, donglin -6`） / 驳回（`authority +1, pragmatic -1`） / 留中 | 准奏写入 `fujian_port_open` |
| **奏折 2** | `m2_mint_coin`<br>《户部请铸大钱以补军饷疏》 | 桌面公文 | 准奏（`budget +3, corruption +5`，埋下 **`minted_debased_coin`** → **T3 通胀民变**） / 驳回（`stability +1`） / 留中 | 典型“饮鸩止渴”陷阱 |

---

#### Turn 3：崇祯十六年夏 ·《潼关风暴与国运抉择》

| 类型 | ID / 标题 | 消耗与属性 | 核心冲突与分支设计 | 结算影响 |
| :--- | :--- | :--- | :--- | :--- |
| **暗雷引爆** | 集中清算 T1/T2 暗雷 | T2 结算/T3 开局 | • `sun_rushed_battle` → **【潼关兵败，秦军覆没】**（`zhongyuan -25, military -2, stability -1`）<br>• `minted_debased_coin` → **【大钱贬值，米价飞涨】**（`stability -2, budget -1`）<br>• `wu_resentment` → **【关宁将领抗命索封】**（`liaodong -18, authority -1`） | 玩家直接尝到前期短视决策的苦果 |
| **节点 1** | `t3_tongguan_crisis`<br>军机急报：潼关血战 | 1 AP · 必做 | 根据 `sun_ready` 与否呈现截然不同的战况与选项：秦军养精蓄锐则可大破流寇主力（中原防线暴涨）；仓促出战则需抉择“死保潼关”还是“弃陕保京”。 | 决定中原战线最终归属 |
| **节点 2** | `t3_court_reckoning`<br>奉天殿大议：南迁还是死守 | 1 AP · 必做 | 局势震荡下，东林暗递“太子监国南京”密议，朝堂彻底分裂。<br>• **【天子守国门，严斥南迁议】**：`authority +2, military +1, central +2, donglin -15`<br>• **【密遣太子南下留火种】**：`authority -1, stability +1, pragmatic +2, donglin +15`（写入 `prince_sent_south`）<br>• **【借机大清洗，军管京师】**：`authority +1, military +1, stability -2, central +3, corruption -10` | 决定切片阶段政治光谱与终局走向 |
| **节点 3** | `t3_wu_ultimatum`<br>山海关急递：吴三桂请封平西伯 | 1 AP · 可选/关键 | 吴三桂趁中原危急索要高爵厚饷。<br>• **【亮出关外密信抄本，恩威并施】**（需 `intel_wu_contact`）：`authority +2, liaodong +18, factions.military +15`（不花钱稳住山海关！）<br>• **【忍痛封伯赐银】**：`budget -2, authority -1, liaodong +15, factions.military +10`<br>• **【严辞拒绝，改换偏将】**：`authority +1, liaodong -15, factions.military -20` | 完美体现“前置情报投入 → 终局反杀” |
| **奏折 1** | `m3_purge_corrupt`<br>《都察院弹劾漕运总督贪墨疏》 | 桌面公文 | 准奏斩立决（`corruption -10, budget +1, authority +1, donglin -10`） / 驳回留任（`corruption +5, donglin +8`） / 留中 | 控制贪墨损耗的最后机会 |
| **奏折 2** | `m3_conscript_militia`<br>《京营请抽壮丁协守九门疏》 | 桌面公文 | 准奏（`military +2, stability -2, liaodong +8, zhongyuan +8`） / 驳回（`stability +1`） / 留中 | 民心与军备的终极权衡 |

---

### 4.3 垂直切片 8 道《皇家诏书》配置表

| ID | 诏书名称 | 类别 | 签发消耗 | 立即效果 | 每回合持续效果 | 潜在派系反噬 / 风险 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `decree_audit_bureau` | 《锦衣卫清查太仓诏》 | 密令 | 权威 2 | 核实所有迷雾，`corruption -12%`，`eunuch +12, donglin -12` | — | 激怒东林清流 |
| `decree_land_survey` | 《清丈田亩诏》 | 经济 | 权威 3 | `donglin -20, clan -20, central +2` | `budget +2` | 极易引爆士绅与宗室联手反扑 |
| `decree_sea_trade` | 《开海通商诏》 | 经济 | 权威 2 | `pragmatic +2, donglin -8` | `budget +2` | 礼法派指责“与民争利、违背祖制” |
| `decree_clan_loan` | 《强制宗室借贷诏》 | 经济 | 权威 2 | `budget +3, clan -25, central +1` | — | 宗室离心，京师勋戚怨声载道 |
| `decree_reform_salt` | 《整顿两淮盐政诏》 | 经济 | 权威 3 | `corruption -10%, donglin -15, pragmatic +1` | `budget +1` | 动摇江南官商利益链 |
| `decree_new_army` | 《京营火器整编诏》 | 军务 | 权威 2 · 预算 2 | `military +2, factions.military +10` | `liaodong +6, zhongyuan +6` | 初期烧钱，国库承压 |
| `decree_amnesty_rebels` | 《招抚流民屯田诏》 | 民生 | 权威 2 · 预算 1 | `stability +2, pragmatic +1` | `zhongyuan +8` | 边镇主战派不满“姑息乱贼” |
| `decree_imperial_guard` | 《天子亲兵宿卫诏》 | 皇权 | 预算 2 | `authority +2, central +2, eunuch +8` | — | 消耗现银，但能把皇权从政变红线拉回 |

---

### 4.4 结局与阶段清算判定矩阵（优先按顺序匹配）

1. **红线即刻崩盘（任意回合结算触发）**：
   * `ending_mutiny`（**九边兵变·财政崩盘**）：`budget <= -5`
   * `ending_puppet`（**深宫傀儡·权臣架空**）：`authority <= 0`
   * `ending_uprising`（**京师民变·社稷倾覆**）：`stability <= 0`
   * `ending_meishan`（**煤山悲歌·天子死社稷**）：`liaodong <= 0` 或 `zhongyuan <= 0`
2. **第 3 回合垂直切片里程碑结局**：
   * `ending_zhongxing`（**铁血中兴·初见曙光**）：`budget >= 0 && authority >= 4 && stability >= 3 && liaodong >= 40 && zhongyuan >= 40`
   * `ending_southern_ming`（**衣冠南渡·偏安之局**）：具备 `prince_sent_south` 且未崩盘
   * `ending_warlords`（**藩镇割据·外重内轻**）：`factions.military < 30` 或 `liaodong < 25`
   * `ending_hanging_by_thread`（**孤舟续命·风雨飘摇**）：熬过前 3 回合但未能完全破局的默认阶段评价
