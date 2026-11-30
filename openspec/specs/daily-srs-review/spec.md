# daily-srs-review Specification

## Purpose

定义基于既有 5 盒 Leitner 引擎的每日错调复习视图（`#review`）、复习项上下文解析、静音友好视觉声调五线谱判题、无到期项热身兜底模式以及单屏复习结算体验。

## Requirements

### Requirement: Review navigation and Shop Hub due-count entry
Web 应用 SHALL 提供 `#review` 哈希路由与顶栏 `Review` 导航标签，并在 Shop Hub 中展示当前到期复习数与可点击的复习入口（显示 `getDueReviews(state.profile, { limit: 10 }).length` 与累计完成的复习次数 `reviewSessionsCompleted`）。

#### Scenario: Learner navigates to Review from topbar or Shop Hub
- **WHEN** 学习者点击顶栏 `Review` 标签、Shop Hub 复习入口或直接访问 `#review`
- **THEN** 应用切换至 `#review` 视图、同步更新顶栏珍珠数与段位，且控制台无报错。

### Requirement: Deterministic review item resolution and warm-up fallback
纯 ESM 复习映射器 SHALL 将 `reviewQueue` 条目（`itemId` + `targetKey`）确定性映射为包含 `tailo`、`englishGloss`、`mandarinGloss`、`targetSyllable`（含 `text`、`citationTone`、`surfaceTone`、`sandhiRule`）的可练题卡，优先从已加载的第 1 章与第 2 章对话/词汇中匹配，未知 `itemId` 则按 `targetKey` 安全回退到对应声调/变调示例词。当 `getDueReviews()` 为空时，`#review` SHALL 展示清晰的空态与 Box 1–5 队列概览，并提供 4 题“热身速练（Quick Warm-up）”模式。

#### Scenario: Resolving both known chapter items and unknown legacy items
- **WHEN** `buildReviewCards()` 接收到 `ch1_dlg_05_Guá` 与一条未知 `itemId`（`targetKey: "7->3"`）
- **THEN** 两者均返回结构完整的可渲染题卡，且未知条目安全回退至覆盖 `7->3` 的代表词（如 `tāu-hue`）而不抛出异常。

#### Scenario: Empty due queue offers Box summary and Quick Warm-up
- **WHEN** 学习者打开 `#review` 时 `getDueReviews()` 返回空数组
- **THEN** 视图展示“暂无到期错调”、当前 `reviewQueue` 的 Box 1–5 分布，以及可一键开始的 4 题“Quick Warm-up”按钮。

### Requirement: Silent-friendly visual pitch drill and Leitner progression
每道复习题 SHALL 渲染目标词、上下文短语、高对比度声调五线谱 SVG（目标参考虚线与作答实线）以及 4 个触感声调选项，保证在完全静音或无音频设备环境下仍可完整作答与理解纠错。作答时 SHALL 调用 `resolveFeedback()` 展示阿嬤温柔反馈，并调用 `recordAttempt()` 更新 EMA 与 5 盒 Leitner 队列（答对升盒、答错回 Box 1）。

#### Scenario: Answering due review items updates Leitner boxes without requiring audio
- **WHEN** 静音状态下的学习者在 `#review` 中答对 1 道 Box 1 到期题
- **THEN** 五线谱 SVG 绘制所选音高曲线、反馈区展示正向纠音提示，且该条目的 `box` 升至 `2`、`dueAt` 顺延至 1 天后并持久化至 `localStorage`。

### Requirement: Single-screen review recap and reviewSessionsCompleted tracking
完成一整轮复习（全部到期题或 4 题热身）时，Web 应用 SHALL 以 `reviewSessionCompleted: true` 调用 `recordAttempt()` 递增 `state.profile.reviewSessionsCompleted`、触发 `evaluateUnlocks()`，并展示单屏暖心复习结算卡（含本轮准确率、收获珍珠、累计复习次数、新解锁提示与一键返回 Shop Hub / 再练一轮按钮），不得连续弹出多个结算弹窗。

#### Scenario: Completing a review session increments counter and shows single-screen recap
- **WHEN** 学习者完成 `#review` 队列的最后一题
- **THEN** `state.profile.reviewSessionsCompleted` 加 `1`，界面展示单屏复习结算卡；若满足陈叔累积解锁条件（林阿姨已解锁且 `>=5` 项掌握度 `>=0.75` 且 `reviewSessionsCompleted >= 3`），结算卡同步庆贺解锁 Uncle Chen。
