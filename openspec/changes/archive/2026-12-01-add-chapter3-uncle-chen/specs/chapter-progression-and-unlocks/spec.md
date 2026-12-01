# Spec Delta

## ADDED Requirements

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
