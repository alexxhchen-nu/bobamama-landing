# Proposal

## Why

Bobamama 的 MVP Web 应用与学习引擎已经把“林阿姨（Auntie Lin）”定义为第 1 章之后的首个可解锁邻居，且 `progress.mjs` 已内置检查 `chapters.ch2.status === 'completed'` 来解锁陈叔（Uncle Chen）；但目前缺少可游玩的第 2 章内容，且 `app/app.mjs` 中存在三处 UI 与引擎的集成错配，导致林阿姨当前无法正常解锁或进入剧情。新增第 2 章“林阿姨的小吃巷（Auntie Lin's Snack Lane）”，并融合 Duolingo（渐进式故事节奏、触感进度反馈、章末错题回流）与 Cats & Soup（摊位点亮式解锁仪式感、低压力疗愈微交互）的设计经验，可以打通核心进度闭环（`第 1 章 → 解锁林阿姨 → 第 2 章 → 解锁陈叔`），显著提升华裔学习者的开口信心与留存体验。

## What Changes

- 新增规范化的第 2 章课程数据集 `app/learning/data/chapter2-snack-lane.json`，以阿嬤珍奶铺旁的林阿姨小吃摊为场景：包含遵循 `i+1` 难度曲线的 9 轮台语对话（前 2 轮衔接第 1 章熟知节奏快速建立信心，中后段集中练习 `7->3`、`3->2`、`5->7`/北部 `5->3` 以及入声 `4p->8`、`8h->3` 与轻声前边界 `pre-neutral`）、8 个核心词汇/短语及 5 阶段学习闭环配置（`listen`、`notice`、`shadow`、`roleplay`、`review`）。
- 在 `app/learning/index.mjs` 中导出 `chapter2Data`（并纳入 `loadLearningData()`），在 `app/learning/engine/progress.mjs` 的 `createLearnerProfile()` 中初始化 `chapters.ch2`。
- 扩展 `app/index.html`、`app/app.mjs` 与 `app/styles.css`，将章节界面重构为可复用的多章节播放器，同时支持第 1 章（`#chapter1`）与第 2 章（`#chapter2`），并加入三项体验升级：
  - **章末错调回流（借鉴 Duolingo）**：接通 `progress.mjs` 既有的 `sessionBackflow`，将本章答错的变调题在结束前轻量回流复测 1 次，答错不惩罚。
  - **脉动进度条 + 触感按压 + 单屏暖心结算（借鉴 Duolingo，避开连弹多屏）**：章节顶部增加随进度脉动的进度条与触感式按压按钮，章末用 1 屏暖心结算卡集中展示解锁角色、收获珍珠与错调小结。
  - **摊位点亮式解锁体验（借鉴 Cats & Soup）**：林阿姨解锁后在 Shop Hub 直接点亮“小吃巷摊位”入口卡与微交互动效，并直达 `#chapter2`；未解锁时展示清晰门槛与回第 1 章引导。
- 修复代码审阅中发现的 `app/app.mjs` 三处既有集成 Bug：
  - 将角色解锁键与 `progress.mjs` 对齐（使用 `auntie` 与 `driver`，而非 `auntie_lin` 与 `uncle_chen`）。
  - 在“阿嬤的声调笔记本”中读取 `v.emaAccuracy`（而非 `v.ema`）以正确渲染掌握度进度条。
  - 修复章节完成按钮逻辑：更新 `state.profile.unlocks`，避免把 `evaluateUnlocks(state.profile).profile`（`undefined`）覆盖回 `state.profile`。
- 遵循“三层诚实交付原则”，在 `assets/asset-manifest.json` 中登记第 2 章音频（`aud_ch2_dlg_01`–`aud_ch2_dlg_09`、`aud_ch2_voc_*`）与场景条目（`ch2_scene`），在未完成母语录音/正式插画前诚实标注为 `tier: 3` / `external_required`，并同步更新 `docs/learning/` 与 `docs/assets/` 文档。
- 新增自动化单元测试（`tests/unit/chapter2.test.mjs`）校验第 2 章声调/变调不变量、完整解锁链路（`ch1 → auntie → ch2 → driver`），并确保 `scripts/validate-assets.py` 与现有 E2E 测试全部通过。

## Capabilities

### New Capabilities
- `chapter2-auntie-lin-curriculum`: 机器可读的第 2 章（“林阿姨的小吃巷”）台语对话（含 `i+1` 难度曲线）、核心词汇、逐音节变调标注、5 阶段学习闭环配置及诚实 Tier 3 资源清单条目。
- `chapter-progression-and-unlocks`: 多章节 Web 应用播放、林阿姨摊位点亮式解锁门控、章末错调回流与单屏暖心结算、`emaAccuracy` 展示，以及横跨第 1 章、林阿姨、第 2 章与陈叔的端到端持久化与解锁计算。

### Modified Capabilities
<!-- 当前 openspec/specs/ 下尚无既有主规格。 -->

## Impact

- **学习数据与引擎**：`app/learning/data/chapter2-snack-lane.json`（新增）、`app/learning/index.mjs`、`app/learning/engine/progress.mjs`。
- **Web 应用界面**：`app/index.html`、`app/app.mjs`、`app/styles.css`（保持零构建静态 ESM，对既有 `localStorage` 状态 `bobamama_mvp_state_v1` 向后兼容迁移）。
- **资源清单与文档**：`assets/asset-manifest.json`、`docs/learning/04-chapter2-auntie-lin.md`（新增）、`docs/assets/AUDIO-PRODUCTION-SPEC.md`。
- **测试与校验**：`tests/unit/chapter2.test.mjs`（新增）、`tests/unit/learning.test.mjs`、`scripts/validate-assets.py` 以及 `scripts/run-e2e.mjs` 均需保持全绿无回归。
