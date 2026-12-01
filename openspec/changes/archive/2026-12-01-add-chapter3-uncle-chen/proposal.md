# Proposal

## Why

完成第 2 章或累计 3 次复习后，学习者已经可以解锁商店里的最后一位核心邻居——陈叔（Uncle Chen, `driver`），但目前解锁陈叔后只有一句招呼台词，缺少对应的第 3 章可玩剧情。新增第 3 章“陈叔的机车外送（Uncle Chen's Scooter Run）”可以彻底补齐 Bobamama 全部 4 位核心角色（Bobamama、A-Ming、Auntie Lin、Uncle Chen）的完整故事闭环，同时把顶栏多章节导航收敛为可扩展的 `Chapters` 切换架构，避免随着章节增加导致移动端顶栏拥挤。

## What Changes

- 新增规范化的第 3 章课程数据集 `app/learning/data/chapter3-scooter-run.json`：以陈叔骑机车替阿嬤珍奶铺与林阿姨小吃摊送餐、和学习者聊路线/天气/时间为主线，包含遵循 `i+1` 曲线的 9 轮台语对话（`ch3_dlg_01`–`ch3_dlg_09`，含 >=4 轮学习者发言）、8 个外送与日常指路核心词汇（`aud_ch3_voc_*`）以及 5 阶段学习闭环配置，**完整覆盖全部 7 调与 10 条变调/轻声边界规则**（全部音节经 `sandhi.mjs` 100% 自动校验）。
- 在 `app/learning/index.mjs` 中导出 `chapter3Data` 并纳入 `loadLearningData()`；在 `app/learning/engine/progress.mjs` 的 `createLearnerProfile()` 中初始化 `chapters.ch3`；在 `app/learning/engine/review-mapper.mjs` 中纳入 `chapter3Data` 以支持第 3 章错调复习与热身抽题。
- 遵循“三层诚实交付原则”，在 `assets/asset-manifest.json` 中登记 `ch3_scene` 与 17 条第 3 章音频（`aud_ch3_dlg_01`–`aud_ch3_dlg_09`、`aud_ch3_voc_*`，标注 `tier: 3` / `external_required`），并编写 `docs/learning/05-chapter3-uncle-chen.md` 与更新 `docs/assets/AUDIO-PRODUCTION-SPEC.md`。
- 升级多章节导航与播放体验：
  - 顶栏将零散的 `Chapter 1` / `Chapter 2` 合并为可扩展的 **`Chapters`** 标签（保留 `#chapter1`、`#chapter2`、`#chapter3` 全部哈希路由兼容），在章节视图顶部提供 `Ch 1 · Boba Stall`、`Ch 2 · Snack Lane`、`Ch 3 · Scooter Run` 三枚带解锁状态标识的切换胶囊。
  - `#chapter3` 受陈叔（`driver`）解锁状态门控：未解锁时展示实时解锁进度（完成 Ch2 或满足 5 项掌握度 + 3 次复习）与跳转按钮；解锁后在 Shop Hub 点亮陈叔卡片（`.illuminated`）并提供直达 `#chapter3` 入口，通关后展示“巷口台语熟客”终章单屏暖心结算卡。
  - 在 Sandhi Lab（`#lab`）新增 2 条第 3 章复合变调短语，并保持静音/无音频设备下纯视觉五线谱 100% 可玩。
- 新增自动化单元测试（`tests/unit/chapter3.test.mjs`），并通过 Playwright 多视口（1440px + 375px）验收与全量测试套件验证零回归。

## Capabilities

### New Capabilities
- `chapter3-uncle-chen-curriculum`: 机器可读的第 3 章（“陈叔的机车外送”）台语对话、8 个核心词汇、全 10 条变调规则校验、5 阶段闭环配置及诚实 Tier 3 资源清单条目。

### Modified Capabilities
- `chapter-progression-and-unlocks`: 扩展多章节播放器、可扩展 `Chapters` 顶栏与章节切换条、陈叔（`driver`）门控与摊位点亮态、`chapters.ch3` 持久化迁移，以及 Sandhi Lab / 复习词库对第 3 章的全面接入。

## Impact

- **学习数据与引擎**：`app/learning/data/chapter3-scooter-run.json`（新增）、`app/learning/index.mjs`、`app/learning/engine/progress.mjs`、`app/learning/engine/review-mapper.mjs`。
- **Web 应用界面**：`app/index.html`、`app/app.mjs`、`app/styles.css`（保持零构建静态 ESM，兼容既有 `bobamama_mvp_state_v1` 缓存）。
- **资源清单与文档**：`assets/asset-manifest.json`、`docs/learning/05-chapter3-uncle-chen.md`（新增）、`docs/assets/AUDIO-PRODUCTION-SPEC.md`。
- **测试与校验**：`tests/unit/chapter3.test.mjs`（新增）、`tests/e2e/_helpers.mjs`、`scripts/validate-assets.py`、`scripts/run-e2e.mjs`。
