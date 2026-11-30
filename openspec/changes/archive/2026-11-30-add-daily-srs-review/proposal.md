# Proposal

## Why

[progress.mjs](../../../app/learning/engine/progress.mjs) 已经完整实现了 5 盒 Leitner 间隔重复队列（`reviewQueue`、`getDueReviews()`、`reviewSessionsCompleted`），商店主页也已展示 `Ready to review: N items`，但 Web 应用中还没有可交互的每日错调复习视图，导致到期错调无法消化、也无法通过累积 3 次复习会话解锁陈叔（Uncle Chen）。新增“每日珍奶锅错调速练（`#review`）”视图，并确保在静音/无音频环境下通过声调五线谱 SVG 与变调箭头完整可玩，能真正打通 Bobamama 的次日回访与长期记忆闭环。

## What Changes

- 新增独立的 `#review` 视图与顶栏导航标签（`Review`），同时将 Shop Hub 的 `Ready to review` 统计卡升级为可点击入口（附带到期数量角标与直达复习按钮）。
- 构建纯客户端复习题解析器（将 `reviewQueue` 中的 `itemId` 与 `targetKey` 映射回第 1/2 章对话轮次或核心词汇的台罗、本调、变调、语境例句与汉字参考），支持：
  - **到期复习模式（Due Reviews）**：拉取 `getDueReviews(state.profile, { limit: 5 })`，逐题展示视觉声调五线谱 SVG、变调提示与 4 个触感音调选项，调用 `recordAttempt()` 自动升降 Leitner 盒子（Box 1–5）并给出阿嬤温柔反馈（`resolveFeedback()`）。
  - **随时热身模式（Quick Warm-up）**：当暂无到期项（如首次使用或错题刚入盒未满 10 分钟）时，展示“珍奶锅已清空 + 队列盒子分布（Box 1–5）”，并提供一键从第 1/2 章薄弱变调抽取 4 题的快速热身练习。
- 完成一轮复习后，以 `reviewSessionCompleted: true` 调用 `recordAttempt()` 递增 `state.profile.reviewSessionsCompleted`、触发 `evaluateUnlocks()`，并展示单屏暖心复习结算卡（汇总本轮准确率、升盒数、累计复习次数与解锁陈叔进度，绝不连弹多屏）。
- 保证 **100% 静音/无音频友好**：所有复习题均配备高对比度视觉五线谱 SVG（目标虚线 + 作答实线）与清晰变调箭头（如 `T7→T3`），不依赖麦克风或扬声器即可完成全部交互与判题。
- 新增自动化单元测试与 Playwright 浏览器端到端验收，覆盖到期复习升盒、答错降回 Box 1、无到期项热身兜底、累计 3 次复习进度更新与全量既有测试零回归。

## Capabilities

### New Capabilities
- `daily-srs-review`: 基于既有 5 盒 Leitner 引擎的每日错调复习视图（`#review`）、复习项上下文解析、静音友好视觉声调五线谱判题、随时热身兜底模式及单屏复习结算。

### Modified Capabilities
<!-- 复用既有 progress.mjs 接口，不破坏现有章节或解锁引擎契约。 -->

## Impact

- **Web 应用界面**：`app/index.html`、`app/styles.css`、`app/app.mjs`（保持零构建静态 ESM，复用心智一致的羊皮纸/木牌/五线谱视觉体系）。
- **学习辅助模块**：可新增纯 ESM 辅助模块 `app/learning/engine/review-mapper.mjs`（或在 `app/learning/index.mjs` 导出），方便 Node 单元测试与浏览器共享复习题映射与热身抽题逻辑。
- **测试与校验**：新增 `tests/unit/review.test.mjs`，并确保既有 `tests/unit/*.test.mjs`、`scripts/validate-assets.py` 与 `scripts/run-e2e.mjs` 全部通过。
