# Design

## Context

动机与范围参见 [proposal.md](proposal.md)。Bobamama 的 [progress.mjs](../../../app/learning/engine/progress.mjs) 已完整实现 5 盒 Leitner 间隔重复调度（`LEITNER_INTERVALS_MS = [10m, 1d, 3d, 7d, 21d]`、`getDueReviews(profile, { limit })`、`reviewSessionsCompleted` 及陈叔累积解锁条件），且我们在 `add-chapter2-auntie-lin` 中已落地共享章节播放器、触感按压微交互、脉动进度条与单屏暖心结算卡。

本次需要把后端式的纯 ESM SRS 引擎转化为用户每天愿意打开的“2 分钟珍奶锅错调速练（`#review`）”体验，并特别兼顾**无音频/静音设备友好**（纯视觉五线谱 SVG + 清晰变调箭头即可完整游玩）。

## Goals / Non-Goals

**Goals:**
- 新增纯 ESM 辅助模块 `app/learning/engine/review-mapper.mjs`，把 `progress.mjs` 的抽象 `reviewQueue` 项（`itemId`, `targetKey`, `box`, `missCount`）确定性映射为富上下文复习题卡，并提供无到期项时的 4 题薄弱项热身生成器。
- 在 `app/index.html`、`app/styles.css`、`app/app.mjs` 新增 `#review` 视图（顶栏 `Review` 标签 + Shop Hub 快捷入口），复用既有羊皮纸/木牌/五线谱 SVG/脉动进度条/单屏暖心结算视觉体系，保持 Cats & Soup 式轻量 DOM 与 Duolingo 式即练即得正反馈。
- 打通 `reviewSessionCompleted: true` → `reviewSessionsCompleted++` → `evaluateUnlocks()` 全链路。

**Non-Goals:**
- 实时麦克风语音输入或真人音频文件播放（独立变更，且当前优先保障静音纯视觉可玩）。
- 修改 `progress.mjs` 既有的 5 盒 Leitner 间隔公式或解锁数值门槛（保持与 74/74 E2E 套件 100% 兼容）。
- 新增复杂每日连胜（Streak）惩罚或通知推送系统。

## Decisions

### 1. 独立纯 ESM 映射模块 `app/learning/engine/review-mapper.mjs`
- **决策**：将“队列项 → 可渲染题卡”与“无到期项 → 4 题热身队列”逻辑抽离到零依赖纯 ESM 模块 `app/learning/engine/review-mapper.mjs`，并在 `app/learning/index.mjs` 导出 `buildReviewCards` 与 `buildWarmupCards`。
- **理由**：Node 单元测试可直接覆盖映射准确性、未知 `itemId` 兜底与薄弱项排序，而浏览器端 `app/app.mjs` 直接复用同一份纯函数，零重复逻辑。
- **备选方案**：把映射逻辑直接写在 `app/app.mjs` 闭包内。因不利于单元测试和未来扩展第 3 章而放弃。

### 2. 静音友好的视觉五线谱与 Box 状态提示
- **决策**：每道复习题在木牌练习区同时展示：
  - 顶部状态标签：`Box N / 5`（热身模式显示 `Warm-up`）+ 目标变调规则标签（如 `7→3`、`5→7`）+ 脉动进度条；
  - 上下文短语（高亮当前待测音节 + 英文/中文意译）；
  - 与章节播放器一致的 `360×160` 声调五线谱 SVG（绿色虚线为目标轨迹、深棕实线为用户作答轨迹），即使在静音或无音频输出设备上，学习者也能通过视觉曲线形状（高平/高降/低降/低促/升调/中平/高促）准确完成判断与即时纠错。
- **理由**：直接解决用户当前无音频设备的痛点，并强化视觉-声调直觉。

### 3. 到期复习与随时热身双模式
- **决策**：进入 `#review` 时先调用 `getDueReviews(state.profile, { limit: 5 })`：
  - 若有到期项（`> 0`）：直接展示“Start Due Review (N items)”或自动进入首题；
  - 若暂无到期项（`=== 0`）：展示简洁的珍奶锅清空卡 + `reviewQueue` 的 Box 1–5 分布统计 + “Start 4-Item Quick Warm-up”按钮（按 `emaAccuracy` 从低到高优先挑选第 1/2 章核心词）。
  - 两种模式完成最后一题后均记录 `reviewSessionCompleted: true` 并展示单屏暖心结算卡。

## Risks / Trade-offs

- **[风险] 既有 `reviewQueue` 中可能存在旧版或测试注入的未知 `itemId`** → **缓解**：`buildReviewCards` 按 `itemId` 前缀/词表精准查找失败时，自动按 `targetKey` 从内置规则示例词兜底，保证永不崩溃。
- **[风险] 顶栏新增 `Review` 标签后在窄屏（320px–480px）可能换行拥挤** → **缓解**：沿用 `.nav-tabs` 既有弹性换行/紧凑 padding 样式，并在 Playwright 移动端视口下验证布局无溢出。
