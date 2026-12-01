# chapter-progression-and-unlocks Specification

## Purpose

定义多章节学习进度、摊位点亮式林阿姨解锁与第 2 章门控、章末错调回流、单屏暖心通关结算、Web 应用与进度引擎准确集成，以及从第 1 章到陈叔的端到端状态持久化。

## Requirements

### Requirement: Canonical unlock key alignment and stall illumination in Shop Hub
Web 应用（`app/app.mjs`）SHALL 使用 `app/learning/engine/progress.mjs` 产出的规范解锁键（`grandma`、`learner`、`auntie`、`driver`）读取并展示解锁状态。当林阿姨解锁时，Shop Hub SHALL 点亮“林阿姨小吃摊”状态卡（从锁定态切为暖色点亮态，展示解锁台词与直达 `#chapter2` 入口），且开放计数（`N / 4 open`）与解锁 Toast 准确反映 `state.profile.unlocks`。

#### Scenario: Auntie Lin's stall illuminates in Shop Hub upon meeting Chapter 1 thresholds
- **WHEN** 学习者完成第 1 章且满足 `bestRoleplayAccuracy >= 0.70` 与核心掌握度门槛（`T2`、`2->1`、`1->7` 各自 `attempts >= 2` 且 `emaAccuracy >= 0.65`）
- **THEN** `state.profile.unlocks.auntie.unlocked` 变为 `true`，商店主页计数更新为 `3 / 4 open`，林阿姨卡片切换为点亮开放态并可直接进入 `#chapter2`。

### Requirement: Accurate EMA mastery display and safe chapter completion
商店主页的“阿嬤声调笔记本”SHALL 从 `state.profile.toneStats` 与 `state.profile.sandhiStats` 读取 `emaAccuracy`（而非 `ema`）以渲染掌握度百分比与进度条。完成章节时，Web 应用 SHALL 保留完整的 `state.profile` 并从 `evaluateUnlocks(state.profile)` 更新 `state.profile.unlocks`，不得将 `state.profile` 覆盖为 `undefined`。

#### Scenario: Finishing Chapter 1 preserves profile and renders real mastery bars
- **WHEN** 学习者完成第 1 章中的声调练习并结束第 1 章
- **THEN** `state.profile` 仍为合法的 `LearnerProfile` 并持久化至 `localStorage`，且声调笔记本显示与 `Math.round(stat.emaAccuracy * 100)` 一致的非零掌握度条。

### Requirement: Profile initialization and backward-compatible Chapter 2 persistence
`app/learning/engine/progress.mjs` 中的 `createLearnerProfile()` SHALL 同时初始化 `chapters.ch1` 与 `chapters.ch2`（`{ status: 'not_started', bestRoleplayAccuracy: 0, completedAt: null }`）。加载缺少 `profile.chapters.ch2` 或 `completedTurnsByChapter` 的旧版 v1 `localStorage` 状态时，Web 应用 SHALL 无损兼容迁移，保留既有的第 1 章进度、珍珠数与定级结果。

#### Scenario: Returning learner with existing localStorage state loads Chapter 2 cleanly
- **WHEN** 老用户带着仅含 `chapters.ch1` 与 `completedTurns` 的 `bobamama_mvp_state_v1` 缓存打开 `app/index.html`
- **THEN** 其珍珠数、定级结果与第 1 章已完成轮次均完好保留，且 `chapters.ch2` 安全默认初始化为 `not_started`。

### Requirement: Unlock-gated Chapter 2 playback and navigation
Web 应用 SHALL 通过顶栏标签、商店主页入口及 `#chapter2` 路由提供第 2 章访问。当 `state.profile.unlocks.auntie.unlocked` 为 `false` 时，`#chapter2` SHALL 展示锁定态，实时列出第 1 章解锁进度并提供直达 `#chapter1` 的按钮。解锁后，`#chapter2` SHALL 渲染完整 9 轮交互播放器（开关、音高播放、`resolveFeedback` 声调练习、顶部脉动进度条、轮次清单），并以 `chapterId: 'ch2'` 记录练习。

#### Scenario: Locked learner visits Chapter 2 route
- **WHEN** `unlocks.auntie.unlocked` 为 `false` 的学习者访问 `#chapter2` 或点击第 2 章标签
- **THEN** 应用展示林阿姨锁定卡片、实时解锁进度指标及跳转 `#chapter1` 的按钮，且不暴露第 2 章练习题。

#### Scenario: Unlocked learner plays and completes Chapter 2 to unlock Uncle Chen
- **WHEN** `unlocks.auntie.unlocked === true` 的学习者完成第 2 章学习者轮次并结束第 2 章
- **THEN** `recordAttempt` 将 `chapters.ch2.status` 标记为 `'completed'`，`evaluateUnlocks` 以原因 `'ch2_completed'` 解锁 `driver`（Uncle Chen），并在商店主页反映 `4 / 4 open` 与第 2 章 `9 / 9 turns`。

### Requirement: End-of-chapter mistake backflow and single-screen recap card
章节播放器 SHALL 接入 `progress.mjs` 的 `sessionBackflow` 机制：当学习者在本章练习中答错变调题且存在待回流项时，进入结算前 SHALL 提供最多 1 轮轻量错调复测（零扣命惩罚、答对即通过）。章节通关时，Web 应用 SHALL 展示单屏暖心结算卡（汇总本节收获珍珠、掌握亮点与新解锁邻居，并支持一键返回商店主页或进入下一章），不得连续弹出多个阻断式结算弹窗。

#### Scenario: Learner retries a missed tone at chapter end and sees single-screen recap
- **WHEN** 学习者在章节中曾答错 1 道变调题并抵达最后一轮点击完成
- **THEN** 播放器先提示轻量复测该错调项，复测完成后展示 1 屏通关结算卡（含珍珠汇总、解锁提示与返回/下一章按钮），无需连续点击多个结算页面。

### Requirement: Sandhi Lab includes Chapter 2 phrases
`app/app.mjs` 中的 Sandhi Lab（变调实验室）SHALL 至少新增 2 条第 2 章代表短语（包含 1 条第 5 调 `5->7`/`5->3` 对比短语与 1 条入声 `4p->8` 或 `8h->3` 短语），方便学习者切换通用腔与北部腔观察第 2 章词汇变调。

#### Scenario: Learner inspects a Chapter 2 phrase in Sandhi Lab
- **WHEN** 学习者打开 `#lab` 并选中一条第 2 章短语
- **THEN** Sandhi Lab 渲染逐音节 `analyzePhrase` 卡片，并在 General 与 Northern 口音之间准确切换第 5 调变调（`5->7` vs `5->3`）。

### Requirement: Scalable Chapters navigation and Chapter 3 unlock-gated playback
顶栏 SHALL 将章节入口收敛为单一 `Chapters` 标签（保持 `#chapter1`、`#chapter2`、`#chapter3` 哈希路由全部兼容），并在章节视图顶部提供 `Ch 1`、`Ch 2`、`Ch 3` 章节切换条（标注锁定/开放状态）。当 `state.profile.unlocks.driver.unlocked` 为 `false` 时，访问 `#chapter3` SHALL 显示陈叔锁定门控卡片（实时列出两条解锁路径进度与跳转按钮）；解锁后 SHALL 在 Shop Hub 点亮陈叔卡片、开放完整 9 轮第 3 章交互播放器（记录 `chapterId: 'ch3'`），并在通关后展示“巷口台语熟客”单屏终章结算卡。

#### Scenario: Locked learner visits Chapter 3 route
- **WHEN** `unlocks.driver.unlocked` 为 `false` 的学习者切换到 `Ch 3` 或访问 `#chapter3`
- **THEN** 视图仅显示陈叔锁定门控卡片（含 Ch2 通关或 5 项掌握+3 次复习的实时进度）与跳转按钮，对话舞台与开关完全隐藏。

#### Scenario: Unlocked learner completes Chapter 3 and sees finale recap
- **WHEN** `unlocks.driver.unlocked === true` 的学习者完成第 3 章学习者轮次并结束第 3 章
- **THEN** `chapters.ch3.status` 标记为 `'completed'`，单屏结算卡展示全章通关庆贺，且持久化至 `localStorage`。

### Requirement: Chapter 3 persistence, Review mapper, and Sandhi Lab integration
`createLearnerProfile()` SHALL 初始化 `chapters.ch3`，`loadState()` SHALL 无损迁移缺少 `chapters.ch3` 或 `completedTurnsByChapter.ch3` 的旧缓存。`review-mapper.mjs` SHALL 纳入 `chapter3Data`（当 `driver` 解锁时纳入热身词池），且 Sandhi Lab（`#lab`）SHALL 至少新增 2 条第 3 章复合变调短语。

#### Scenario: Chapter 3 items resolve in Daily Review and Sandhi Lab
- **WHEN** `buildReviewCards` 收到 `ch3_dlg_05_*` 或学习者在 `#lab` 选中第 3 章短语并切换通用/北部口音
- **THEN** 复习卡准确还原第 3 章语境与音节，Sandhi Lab 准确渲染全部变调卡片。
