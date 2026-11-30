# 第 1 章完整教学闭环设计规范（`LD-03` – `LD-07`）

> **对应数据与引擎**：[`sandhi-rules.json`](../../app/learning/data/sandhi-rules.json)、[`chapter1-boba-shop.json`](../../app/learning/data/chapter1-boba-shop.json)、[`feedback-templates.json`](../../app/learning/data/feedback-templates.json)、[`sandhi.mjs`](../../app/learning/engine/sandhi.mjs)、[`feedback.mjs`](../../app/learning/engine/feedback.mjs)
> **章节主题**：Chapter 1 — *"First Cup at Bobamama's Stall"*（第 1 章：阿嬤的珍奶鋪・第一杯）
> **衔接落地页**：直接承接 `index.html` 的 `阿嬤 (má, Tone 2 高降如叹气)` 交互原型，将其拓展为完整的 9 轮柜台点单对话与 5 阶段教学闭环。

---

## 1. 台语 7 个声调与连读变调（Tone Sandhi）规则表（`LD-03`）

### 1.1 现行 7 个本调（Citation Tones）+ 轻声 `0`（MOE 台罗标准）

| 调号 | 传统名称 | 台罗标调 | 五度调值 (Chao) | 音频 ID | 面向 Heritage Speaker 的体感/声学提示 | 代表例词 |
|---|---|---|---|---|---|---|
| **1** | 陰平（高平） | 无符号 (`a`) | `55` | `aud_tone_1` | 高、稳、平——像唱一个清亮的高音 | `tinn` (甜), `lim` (啉), `ping` (冰) |
| **2** | 陰上（高降） | 锐音符 (`á`) | `53` | `aud_tone_2` | 从高处干脆滑落——**像轻轻叹一口气** | `má` (嬤), `hó` (好), `pá` (飽) |
| **3** | 陰去（低降） | 抑音符 (`à`) | `21` | `aud_tone_3` | 从低处轻落——放松、轻声 | `mài` (莫), `iàu` (要) |
| **4** | 陰入（低短促） | 无符号 + `-p/-t/-k/-h` | `32`（短） | `aud_tone_4` | 短促低收——干脆利落收住 | `beh` (欲), `mih` (物) |
| **5** | 陽平（升调） | 扬抑符 (`â`) | `24` | `aud_tone_5` | 从中低处往上扬——**像英语里提一个问题** | `tê` (茶), `lâi` (來), `înn` (圓) |
| **7** | 陽去（中平） | 长音符 (`ā`) | `33` | `aud_tone_7` | 平稳中等音高——就在你说话最舒服的中间音区 | `tsē` (坐), `siā` (謝), `bān` (慢) |
| **8** | 陽入（高短促） | 竖线 (`a̍`) + `-p/-t/-k/-h` | `54`（短） | `aud_tone_8` | 短促**高**收——在高处轻点一下立刻停 | `tsia̍h` (食), `tsi̍t` (一), `ji̍p` (入) |
| **0** | 輕聲（轻声） | 双连字号 (`--`) | `11`（轻） | — | 极轻、低、无重音；**`--` 前一个音节必须保留本调** | `--bē` (未), `--ê` (的), `--ah` (矣) |

### 1.2 连读变调环（Tone Sandhi Circle）与边界规则

在同一个变调组（tone group）内，除**组末音节**与**轻声 `--` 前一音节**保留本调外，所有非末位音节均发生规则变调：

- **非入声变调环**：`1 → 7 → 3 → 2 → 1`
- **第 5 调（阳平）方言宽容规则**：
  - 教学示范采用主流通用腔（南部/优势腔）：`5 → 7`（`ruleKey: "5->7"`）。
  - 评估引擎 `validateSurfaceTone()` **同时接受北部/台北腔 `5 → 3`**（`isValid: true, isDialectVariant: true`），确保北部家庭背景的 Heritage Speaker 绝不会被误判为错调。
- **入声变调（区分塞音尾 `-p/-t/-k` 与喉塞尾 `-h`）**：
  - `-p/-t/-k` 保留韵尾：`4(-p/-t/-k) → 8`（`4p->8`），`8(-p/-t/-k) → 4`（`8p->4`）。
  - `-h` 喉塞音脱落并转为舒声调：`4(-h) → 2`（`4h->2`，如 `beh lim`），`8(-h) → 3`（`8h->3`，如 `tsia̍h-pá--bē`）。
- **边界保调规则（Domain Boundary）**：
  - `final`：短语/变调组最后一个非轻声音节保持本调。
  - `pre-neutral`：紧邻 `--` 轻声之前的音节保持本调（例如 `tsia̍h-pá--bē` 中 `pá` 保持第 2 调高降，不可误变为第 1 调）。

```mermaid
flowchart LR
    T1["Tone 1 (55)"] -->|1->7| T7["Tone 7 (33)"]
    T7 -->|7->3| T3["Tone 3 (21)"]
    T3 -->|3->2| T2["Tone 2 (53)"]
    T2 -->|2->1| T1
    T5["Tone 5 (24)"] -->|5->7 通用| T7
    T5 -.->|5->3 北部宽容| T3
```

---

## 2. 第 1 章完整 9 轮场景对话脚本（`LD-04`）

- **场景设定**：午后阳光照在阿嬤的木质珍奶柜台上；A-Ming 坐在旁边喝茶，橘猫在收银台旁打盹。
- **教学目标**：问候阿嬤、点一杯珍珠奶茶、表达冷热与甜度偏好、道谢并称赞好喝，自然覆盖 `2→1`、`1→7`、`3→2`、`4h→2`、`8p→4`、`8h→3`、`5→7`、`7→3` 以及 `--` 轻声前保调。
- **区域用词变体**：主脚本采用自然口语 `tsin-tsu ling-tê`（珍珠奶茶），同时在 `chapter1-boba-shop.json` 的 `variants` 字段显式收录 `tsin-tsu gû-ling-tê` 与 `tsin-tsu ni-tê` 作为合法口语变体。

| 轮次 | 说话人 | 立绘 ID | 音频 ID | 台语（台罗 Tâi-lô） | 逐音节本调 → 表层调映射 | 汉字参考 | 中文释义 | 英文释义 |
|---|---|---|---|---|---|---|---|---|
| 1 | Bobamama | `spr_bobamama_warm` | `aud_ch1_dlg_01` | `Ji̍p-lâi tsē! Tsia̍h-pá--bē?` | `ji̍p(8p→4) lâi(5→7) tsē(7)` / `tsia̍h(8h→3) pá(2, pre-neutral) --bē(0)` | 入來坐！食飽未？ | 进来坐！吃饱了吗？ | Come on in and sit! Have you eaten yet? |
| 2 | Learner | — | `aud_ch1_dlg_02` | `A-má, tsia̍h-pá--ah!` | `a(1→7) má(2)` / `tsia̍h(8h→3) pá(2, pre-neutral) --ah(0)` | 阿嬤，食飽矣！ | 阿嬷，吃饱啦！ | Grandma, I've eaten! |
| 3 | Bobamama | `spr_bobamama_listen` | `aud_ch1_dlg_03` | `Hó! Lí beh lim siánn?` | `hó(2)` / `lí(2→1) beh(4h→2) lim(1→7) siánn(2)` | 好！你欲啉啥？ | 好！你想喝什么？ | Good! What would you like to drink? |
| 4 | A-Ming | `spr_aming_cheerful` | `aud_ch1_dlg_04` | `A-má ê tsin-tsu ling-tê tsin hó-lim--ooh!` | `a(1→7) má(2)` / `ê(5→7) tsin(1→7) tsu(1→7) ling(1→7) tê(5)` / `tsin(1→7) hó(2→1) lim(1, pre-neutral) --ooh(0)` | 阿嬤的珍珠奶茶真好啉喔！ | 阿嬷的珍珠奶茶超好喝喔！ | Grandma's pearl milk tea is super good! |
| 5 | Learner | — | `aud_ch1_dlg_05` | `Guá beh tsi̍t pue tsin-tsu ling-tê.` | `guá(2→1) beh(4h→2) tsi̍t(8p→4) pue(1)` / `tsin(1→7) tsu(1→7) ling(1→7) tê(5)` | 我欲一杯珍珠奶茶。 | 我要一杯珍珠奶茶。 | I'd like one cup of pearl milk tea. |
| 6 | Bobamama | `spr_bobamama_warm` | `aud_ch1_dlg_06` | `Beh sio--ê á-sī líng--ê?` | `beh(4h→2) sio(1, pre-neutral) --ê(0)` / `á(2→1) sī(7→3) líng(2, pre-neutral) --ê(0)` | 欲燒的抑是冷的？ | 要热的还是冰的？ | Hot or iced? |
| 7 | Learner | — | `aud_ch1_dlg_07` | `Líng--ê, mài siunn tinn. To-siā a-má!` | `líng(2, pre-neutral) --ê(0)` / `mài(3→2) siunn(1→7) tinn(1)` / `to(1→7) siā(7)` / `a(1→7) má(2)` | 冷的，莫傷甜。多謝阿嬤！ | 冰的，不要太甜。谢谢阿嬷！ | Iced, not too sweet. Thank you, grandma! |
| 8 | Bobamama | `spr_bobamama_proud` | `aud_ch1_dlg_08` | `Bān-bān-á lim! Hó-lim--bô?` | `bān(7→3) bān(7→3) á(2) lim(1)` / `hó(2→1) lim(1, pre-neutral) --bô(0)` | 慢慢仔啉！好啉無？ | 慢慢喝！好喝吗？ | Drink slowly! Is it good? |
| 9 | Learner | — | `aud_ch1_dlg_09` | `Tsin hó-lim!` | `tsin(1→7) hó(2→1) lim(1)` | 真好啉！ | 真好喝！ | Really delicious! |

---

## 3. 核心词汇与变调拆解表（8 项，`LD-05`）

| Item ID | 音频 ID | 台罗 | 汉字参考 | 含义 | 音节拆解（本调 → 表层调） | 核心目标技能 | Heritage 常见错调 |
|---|---|---|---|---|---|---|---|
| `voc_ama` | `aud_ch1_voc_ama` | `a-má` | 阿嬤 | grandma | `a(1→7)` + `má(2)` | `T2`, `1->7` | 把 `má` 念成高平 (`1`) 或上扬 (`5`) |
| `voc_tsiahpabe` | `aud_ch1_voc_tsiahpabe` | `tsia̍h-pá--bē` | 食飽未 | eaten yet? | `tsia̍h(8h→3)` + `pá(2)` + `--bē(0)` | `pre-neutral`, `8h->3`, `T2` | 在轻声 `--bē` 前过度变调，把 `pá` 念成高平 `1` |
| `voc_behlim` | `aud_ch1_voc_behlim` | `beh lim` | 欲啉 | want to drink | `beh(4h→2)` + `lim(1)` | `4h->2`, `T1` | 保留喉塞音停顿，未流畅滑向高降 `2` |
| `voc_tsitpue` | `aud_ch1_voc_tsitpue` | `tsi̍t pue` | 一杯 | one cup | `tsi̍t(8p→4)` + `pue(1)` | `8p->4`, `T1` | 把 `tsi̍t` 维持在高短促 `8` 而未降到低短促 `4` |
| `voc_lingte` | `aud_ch1_voc_lingte` | `tsin-tsu ling-tê` | 珍珠奶茶 | pearl milk tea | `tsin(1→7) tsu(1→7) ling(1→7) tê(5)` | `1->7`, `T5` | 末尾 `tê` 没往上扬，变成平调 `1`/`7`（支持 `gû-ling-tê` / `ni-tê` 变体） |
| `voc_maisiunntinn` | `aud_ch1_voc_maisiunntinn` | `mài siunn tinn` | 莫傷甜 | not too sweet | `mài(3→2)` + `siunn(1→7)` + `tinn(1)` | `3->2`, `1->7`, `T1` | `mài` 留在低降 `3`，没跳高滑落为 `2` |
| `voc_tosia` | `aud_ch1_voc_tosia` | `to-siā` | 多謝 | thank you | `to(1→7)` + `siā(7)` | `1->7`, `T7` | `to` 音高过高 (`1`)，未放松至中平 `7-7` |
| `voc_holim` | `aud_ch1_voc_holim` | `hó-lim` | 好啉 | delicious (drink) | `hó(2→1)` + `lim(1)` | `2->1`, `T1` | 在 `lim` 前误用单字高降 `hó(2)`，未拉平为高平 `1` |

---

## 4. 阿嬤（Bobamama）口吻纠音反馈模板（10 项 + 兜底，`LD-06`）

所有反馈遵循「温暖、零羞辱、给具体声学/手势线索、配立绘与轻音效」原则，由 `resolveFeedback({ expectedTone, actualTone, sandhiRule, isCorrect }, feedbackTemplates)` 确定性解析：

| 模板 Key | 触发场景 | 立绘 ID | 音效 ID | 短标题（English Primary） | 阿嬤口吻反馈正文（English Primary） | 体感/视觉线索 |
|---|---|---|---|---|---|---|
| `T2_to_T1` | 本调 `2` 错成 `1` | `spr_bobamama_encourage` | `sfx_gentle_nudge` | *Close — let it slide down!* | *Your voice stayed high and flat like Tone 1. For 'má', start up high and let it drop like a tired sigh.* | 手势从高向下轻滑 |
| `T2_to_T5` | 本调 `2` 错成 `5` | `spr_bobamama_tease` | `sfx_gentle_nudge` | *Ooh, that sounded like a question!* | *Your voice went up at the end (Tone 5). 'Má' goes the other way — start high and slide down.* | 对比问号 `?` 与叹气 |
| `T5_to_flat` | 本调 `5` 错成 `1`/`7` | `spr_bobamama_listen` | `sfx_gentle_nudge` | *Lift the end of 'tê'!* | *Almost! Tone 5 rises up like you're asking 'tea?'. Start low-mid and scoop upward.* | 对比升调 `tê(5)` 与平调 |
| `S_2to1_kept_2` | `2->1` 保持 `2` | `spr_bobamama_warm` | `sfx_gentle_nudge` | *Good 'hó', now smooth it out!* | *By itself, 'hó' falls like a sigh. Right before 'lim', it flattens out high and steady — high-flat, high-flat!* | 经典 `2→1` 高平连读 |
| `S_3to2_kept_3` | `3->2` 保持 `3` | `spr_bobamama_encourage` | `sfx_gentle_nudge` | *Give 'mài' a little jump!* | *When 'mài' leads a phrase, it pops up high and falls (Tone 2) before 'siunn tinn'. Try a playful 'mái!'* | 对比单字低 `mài` 与连读 |
| `S_1to7_kept_1` | `1->7` 保持 `1` | `spr_bobamama_warm` | `sfx_gentle_nudge` | *Relax the first beat!* | *You kept 'to' up high. Drop it one gentle step to the middle so 'to-siā' glides smoothly at the same level.* | 中平接中平 |
| `S_4h_to_2_kept_4h` | `4h->2` 保持 `4` | `spr_bobamama_listen` | `sfx_gentle_nudge` | *Let 'beh' flow into 'lim'!* | *No need to stop short on 'beh'. Drop the little catch and let it slide down smoothly into 'lim'.* | 放开喉塞音滑向下一字 |
| `S_8to4_kept_8` | `8p->4` 保持 `8` | `spr_bobamama_encourage` | `sfx_gentle_nudge` | *Lower that quick tap!* | *'Tsi̍t' starts low and quick right before 'pue'. Low tap, then high flat!* | 低短促接高平 |
| `PRE_NEUTRAL_shifted` | 轻声前误变调 | `spr_bobamama_tease` | `sfx_gentle_nudge` | *Keep 'pá' falling before '--bē'!* | *Because '--bē' is super light, 'pá' keeps its full sighing fall. Only '--bē' goes quiet.* | 高亮 `--` 保调边界 |
| `SUCCESS_CLEAN` | 声调准确 | `spr_bobamama_proud` | `sfx_tone_correct` | *Tsin hó! Spot on!* | *Listen to that tone! You sounded just like a regular at my counter.* | 清脆提示音 + 珍珠奖励事件 |

> **兜底机制**：未命中上述 10 个专项键时，变调类错误回退至 `SANDHI_GENERIC`（`spr_bobamama_encourage` + `sfx_gentle_nudge`），单字本调错误回退至 `TONE_GENERIC`（`spr_bobamama_warm` + `sfx_gentle_nudge`），永不返回空值或生硬报错。

---

## 5. 五阶段交互教学闭环（`LD-07`）

```mermaid
stateDiagram-v2
    [*] --> Listen: 进入第 1 章 (hub_counter)
    Listen --> Notice: T1/T2 听完对话 (T3/T4 可快速进入)
    Notice --> Shadow: 完成 4 组声调/变调听辨
    Shadow --> Shadow: 错调进入课内回流队列 (间隔 2 轮重练)
    Shadow --> Roleplay: 5 句核心跟读完成
    Roleplay --> Review: 完成 4 轮柜台实战点单
    Review --> [*]: 更新 LearnerProfile & 判定角色解锁
```

1. **Stage 1 — `Listen`（沉浸听对话）**：播放 9 轮完整珍奶铺对话，配角色立绘切换与气泡；默认零汉字，按定级 Tier 控制语速（`0.85× / 0.95× / 1.0×`）与台罗显隐。
2. **Stage 2 — `Notice`（听辨声调与变调）**：4 张轻量音高对比卡（`voc_ama` T2 vs T5、`voc_holim` `2→1`、`voc_maisiunntinn` `3→2`、`voc_tsiahpabe` 轻声边界），复用落地页音高曲线 SVG 隐喻。
3. **Stage 3 — `Shadow`（逐句跟读纠音）**：跟读 5 句高频核心表达（`a-má`、`tsia̍h-pá--bē`、`beh lim`、`mài siunn tinn`、`hó-lim`），即时输出阿嬤纠音反馈；任何错调自动进入**课内错调回流队列**。
4. **Stage 4 — `Roleplay`（柜台实战点单）**：与 Bobamama 进行 4 轮交互点单（Turns `1→2`, `3→5`, `6→7`, `8→9`），统计 `roleplayAccuracy`（解锁林阿姨需 `>= 0.70`）。
5. **Stage 5 — `Review`（阿嬤小结与错调回流）**：汇总本课拿稳 vs 需巩固的声调/变调，拉取最多 5 条到期复习项，写入 `LearnerProfile` 并触发确定性角色解锁检查。

### 输入无关的作答契约（Input-Agnostic Attempt Contract）

为解耦语音识别选型（`PRODUCT.md` 开放决策：端侧 F0 基频分析 vs 服务端台语 ASR vs Phase 1 交互音高曲线选择回退），Stage 3 与 Stage 4 统一接收标准化作答对象：

```json
{
  "itemId": "voc_holim",
  "targetKey": "2->1",
  "expectedTone": 1,
  "actualTone": 2,
  "sandhiRule": "2->1",
  "isCorrect": false,
  "chapterId": "ch1",
  "stage": "shadow"
}
```
