# Heritage Speaker 入门定级设计规范（`LD-01` / `LD-02`）

> **对应数据与引擎**：[`app/learning/data/placement-v1.json`](../../app/learning/data/placement-v1.json)、[`app/learning/engine/placement.mjs`](../../app/learning/engine/placement.mjs)
> **目标用户**：英语市场成长的台语 Heritage Speaker（从小在家里听过台语、听得懂远大于说得出、想练开口与声调纠音，而非考汉字拼写）。
> **语言策略**：本文档以中文撰写供团队评审；v1 App 面向学习者的交互文案保持 **English-first**，辅以台罗（Tâi-lô）与可选汉字参考。

---

## 1. 设计原则与双轴测量模型

1. **零汉字门槛（Zero-Hanzi Audio-First）**
   - 定级全程不出现任何汉字考题（所有题项 `showHanzi: false`）。
   - 所有题目以**纯音频 + 场景图标 / 英文语义卡片**呈现，优先尊重 Heritage Speaker 从小积累的「母语耳朵」。
2. **情境化包装（"Walking into Bobamama's Shop"）**
   - 全流程仅需 **6–8 题（约 90–120 秒）**，伪装成「走进阿嬤的珍奶铺」的自然对话体验，而非枯燥的考试。
3. **双轴测量（Dual-Axis Measurement）**
   - **轴 1 — 听力理解与声调耳力 `L`（Receptive Listening, `0–100` 分）**：
     - 4 题生活听力阶梯（`P-L1`..`P-L4`，每题 15 分，共 60 分）
     - 2 题声调与变调耳力辨别（`P-T1`..`P-T2`，每题 20 分，共 40 分）
   - **轴 2 — 听说落差画像 `G`（Passive-to-Active Gap Profile）**：
     - 由开口自信度自评题 `P-G1` 决定，划分为：
       - `high_gap`：听得懂绝大部分，但平时只能用英文/华语回话（经典 Heritage Speaker）
       - `mid_gap`：听得懂食物与常见词，能说少量问候
       - `beginner_ear`：几乎听不懂，从零开始培养耳感

---

## 2. 完整题项规格（`placement-v1.json`）

| 题号 | 阶段 | 题型 | 分值 | 音频 ID（对齐 `[二]`） | 立绘 ID | 台罗原文（录音脚本） | 英文交互题干（UI 文案） | 正确答案 |
|---|---|---|---|---|---|---|---|---|
| `P-W1` | Step 1 温暖迎宾 | `listening_meaning` | `0`（不计分） | `aud_place_welcome` | `spr_bobamama_warm` | `Tsia̍h-pá--bē?` | *"Bobamama waves you over as you walk in. What did she just ask?"* | `a` (*Have you eaten yet?*) |
| `P-L1` | Step 2 听力阶梯 L1 | `listening_meaning` | `15` | `aud_place_l1` | `spr_bobamama_listen` | `Beh lim siánn?` | *"Listen to Bobamama behind the counter. What is she asking?"* | `a` (*What do you want to drink?*) |
| `P-L2` | Step 2 听力阶梯 L2 | `listening_meaning` | `15` | `aud_place_l2` | `spr_bobamama_listen` | `Mài siunn tinn, mài ping.` | *"A customer orders a drink. What did they ask for?"* | `b` (*Not too sweet, no ice.*) |
| `P-L3` | Step 2 听力阶梯 L3 | `listening_meaning` | `15` | `aud_place_l3` | `spr_bobamama_warm` | `A-má kā lí kóng, bān-bān-á lim, mài kín.` | *"Bobamama hands over a cup at natural speed. What is she telling you?"* | `a` (*Drink slowly, don't rush.*) |
| `P-L4` | Step 2 听力阶梯 L4（可跳过） | `listening_meaning` | `15` | `aud_place_l4` | `spr_bobamama_proud` | `Tsit pue gû-ling-tê tsin hó-lim, lí beh koh tsi̍t pue--bô?` | *"You hear this at the counter. What is the speaker offering?"* | `a` (*This milk tea is really good — want another cup?*) |
| `P-T1` | Step 3 声调耳力 | `tone_discrimination` | `20` | `aud_place_t1_a`, `aud_place_t1_b` | `spr_bobamama_listen` | `má` (Tone 2 高降) vs `mâ` (Tone 5 阳平升调) | *"Listen to Clip A ('má'). Which pitch shape matches what you heard?"* | `fall` (*Starts high and slides down, like a sigh*) |
| `P-T2` | Step 3 变调感知 | `sandhi_awareness` | `20` | `aud_place_t2_a`, `aud_place_t2_b` | `spr_bobamama_encourage` | `hó` (单字 Tone 2) → `hó-lim` (`hó` 变 `2→1` 高平) | *"Listen to 'hó' alone, then 'hó-lim'. Did the pitch of 'hó' change when paired with 'lim'?"* | `changed_high_flat` (*Yes — it flattened out high and steady*) |
| `P-G1` | Step 4 开口落差自评 | `self_report_gap` | `0`（定 `G`） | — | `spr_aming_curious` | — | *"When grandma or relatives speak Taiwanese to you, what usually happens?"* | `high_gap` / `mid_gap` / `beginner_ear` |
| `P-M1` | Step 4 可选麦克风热身 | `optional_echo` | `0`（可跳过） | `aud_ch1_voc_ama` | `spr_bobamama_encourage` | `a-má` | *"Optional warm-up: try saying 'a-má' out loud! (You can skip if you don't have a mic right now.)"* | 无正误判定（无麦可跳过） |

---

## 3. 自适应分支逻辑（Branching Logic）

为了避免零基础学习者在连续听不懂长句时产生挫败感，`getNextPlacementItem(answersSoFar, placementData)` 实现如下防挫败分支：

- **规则 `skip_pl4_on_low_listening`**：
  - 当学习者在基础题 `P-L1` 与 `P-L2` **两题皆答错**时，跳过最高难度的复合长句 `P-L4`，在 `P-L3` 之后直接进入声调耳力题 `P-T1`。
  - 正常路径（`P-L1` 或 `P-L2` 至少答对一题）：完整经过 `P-W1 → P-L1 → P-L2 → P-L3 → P-L4 → P-T1 → P-T2 → P-G1`。
- **可选麦克风热身（`P-M1`）**：
  - 默认在必需题全部完成后 `getNextPlacementItem` 返回 `null`；若客户端检测到麦克风可用并希望执行开口热身，可传入 `{ includeOptional: true }` 展示 `P-M1`，用户可随时跳过（遵守 Honest Prototype 原则）。

```mermaid
flowchart LR
    PW1["P-W1 迎宾 (0分)"] --> PL1["P-L1 基础饮品 (15分)"]
    PL1 --> PL2["P-L2 甜度冰块 (15分)"]
    PL2 --> PL3["P-L3 自然语速 (15分)"]
    PL3 -->|P-L1 与 P-L2 皆错: 跳过 P-L4| PT1["P-T1 单字声调辨别 (20分)"]
    PL3 -->|至少答对 1 题| PL4["P-L4 复合口语长句 (15分)"]
    PL4 --> PT1
    PT1 --> PT2["P-T2 变调感知 hó-lim (20分)"]
    PT2 --> PG1["P-G1 开口落差自评 (定 gapProfile)"]
    PG1 --> PM1["P-M1 可选麦克风热身 (可跳过)"]
```

---

## 4. `T1–T4` 定级阈值与第 1 章脚手架配置矩阵（`LD-02`）

`evaluatePlacement(responses, placementData)` 输出确定性的 `{ tier, tierName, listeningScore, gapProfile, scaffolding }` 对象，直接驱动第 1 章（珍奶铺第一杯）的界面脚手架：

| Tier | 内部代号 `tierName` | 用户端称号 | 听力分 `L` 阈值 | 典型画像 | `audioSpeed` | `showTailoByDefault` | `showSandhiArrows` | `showHanziByDefault` | `showToneContours` | `entryStage`（第 1 章入口） |
|---|---|---|---|---|---|---|---|---|---|---|
| **T1** | `fresh_ear` | New Regular | `0–34` | 零基础或微弱接触 | `0.85` | `true`（常显台罗） | `true`（温和变色提示） | `false`（可手动开启） | `true`（常显声调曲线） | `listen`（完整听对话） |
| **T2** | `kitchen_ear` | Kitchen Listener | `35–64` | 听懂食物与家人称呼，害羞开口 | `0.95` | `true`（Notice/Shadow 显示，Roleplay 可收起） | `true`（明确标注变调箭头） | `false`（可手动开启） | `true`（Notice/Shadow 显示） | `listen_fast_track`（快速听对话 → 完整跟读） |
| **T3** | `home_ear` | Home Listener | `65–84` | 经典 Heritage：听得懂阿嬤，开口声调不稳 | `1.0` | `false`（纯听优先，错调/Notice 时展开） | `true`（纠音时高亮变调） | `false`（可手动开启） | `false`（错调与专项练时展示） | `notice`（跳过慢听，聚焦变调辨识与跟读） |
| **T4** | `fluent_ear` | Ready to Answer | `85–100` | 听懂自然快语速，重点打磨声调与变调 | `1.0` | `false`（仅点击 Peek 显示） | `false`（仅纠错时展示） | `false`（可手动开启） | `false`（仅错调时展示） | `shadow_or_roleplay`（直入变调对比与柜台实战） |

> **关键约束**：无论哪个 Tier，`showHanziByDefault` 始终为 `false`（汉字仅作为可选的「查看参考」开关），彻底贯彻「不考汉字、先听后说」的产品定位。
