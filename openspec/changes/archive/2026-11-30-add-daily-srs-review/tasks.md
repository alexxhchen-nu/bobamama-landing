# Tasks

## 1. 纯 ESM 复习题映射与热身抽题引擎

- [x] 1.1 创建 `app/learning/engine/review-mapper.mjs`，导出 `buildReviewCards(dueItems, datasets)`（按 `itemId` 与 `targetKey` 从 `chapter1Data` / `chapter2Data` 解析题卡并对未知 `itemId` 安全兜底）与 `buildWarmupCards(profile, datasets, { limit: 4 })`（按 `emaAccuracy` 优先抽取薄弱声调/变调热身题），并在 `app/learning/index.mjs` 重新导出。验收方式：新建 `tests/unit/review.test.mjs` 并运行 `node --test tests/unit/review.test.mjs`，验证已知项映射、未知项兜底、热身抽题优先级与零异常。

## 2. 每日错调复习视图（`#review`）与静音友好视觉交互

- [x] 2.1 在 `app/index.html` 与 `app/styles.css` 中新增顶栏 `Review` 导航标签、Shop Hub 可点击复习入口卡，以及 `#view-review` 视图（包含空态 + Box 1–5 分布卡、脉动进度条、高对比度声调五线谱 SVG 练习木牌与单屏暖心复习结算卡，尊重 `prefers-reduced-motion`）。验收方式：静态结构完整、窄屏无横向溢出且无控制台报错。
- [x] 2.2 在 `app/app.mjs` 中注册 `#review` 路由、接入 `getDueReviews()`、`buildReviewCards()`、`buildWarmupCards()`、`resolveFeedback()` 与 `recordAttempt(..., { reviewSessionCompleted: true })`：支持到期复习升降盒、无到期项一键热身、静音环境下纯视觉五线谱判题，以及完成一轮后递增 `reviewSessionsCompleted` 并展示单屏暖心结算卡（含解锁陈叔提示）。验收方式：使用 Playwright 在浏览器（静音模式）端到端验证空态热身、到期题答对升盒、答错降回 Box 1、单屏结算卡与 `reviewSessionsCompleted` 持久化。

## 3. 全量集成验证

- [x] 3.1 运行全量测试与校验套件（`node --test tests/unit/*.test.mjs`、`python3 scripts/validate-assets.py`、`node scripts/run-e2e.mjs`），确认 100% 通过且零回归。
