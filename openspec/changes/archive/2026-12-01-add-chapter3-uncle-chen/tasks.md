# Tasks

## 1. 第 3 章课程数据、复习集成与资源清单

- [x] 1.1 创建 `app/learning/data/chapter3-scooter-run.json`（`chapterId: "ch3"`、9 轮陈叔机车外送对话 `ch3_dlg_01`–`ch3_dlg_09` 且含 >=4 轮学习者发言、8 个核心词汇 `aud_ch3_voc_*`、5 个有序阶段 `listen`–`review`，综合覆盖全部 10 条变调/边界规则），在 `app/learning/index.mjs` 导出 `chapter3Data`、在 `app/learning/engine/progress.mjs` 初始化 `chapters.ch3`，并在 `app/learning/engine/review-mapper.mjs` 中接入 `chapter3Data`。验收方式：新建 `tests/unit/chapter3.test.mjs` 并运行 `node --test tests/unit/chapter3.test.mjs`，断言 Schema 完整性、100% 音节 `getSurfaceTone()` 一致、全部 10 条规则覆盖以及 `review-mapper` 解析第 3 章卡片。
- [x] 1.2 在 `assets/asset-manifest.json` 登记 `ch3_scene` 与 17 条第 3 章音频（`aud_ch3_dlg_01`–`aud_ch3_dlg_09`、`aud_ch3_voc_*`，标注 `tier: 3` / `external_required`），编写 `docs/learning/05-chapter3-uncle-chen.md` 并更新 `docs/assets/AUDIO-PRODUCTION-SPEC.md`。验收方式：运行 `python3 scripts/validate-assets.py` 返回退出码 `0`。

## 2. 可扩展 `Chapters` 导航、第 3 章门控与终章体验

- [x] 2.1 更新 `app/index.html`、`app/styles.css` 与 `app/app.mjs`：顶栏将 `Chapter 1` / `Chapter 2` 收敛为单一 `Chapters` 标签（保留 `#chapter1`、`#chapter2`、`#chapter3` 哈希路由），在章节视图顶部加入 `Ch 1 / Ch 2 / Ch 3` 状态切换胶囊，并在 Shop Hub 中支持陈叔解锁点亮态、动态主 CTA 与第 3 章进度展示（同时向后兼容 `localStorage` 迁移 `ch3`）。验收方式：在 1440px 与 375px 视口验证顶栏紧凑 0 溢出、三章切换与旧缓存迁移无报错。
- [x] 2.2 在 `app/app.mjs` 中为 `#chapter3` 接入 `unlocks.driver.unlocked` 门控卡片（实时列出双路径解锁进度与跳转 Ch2 / Review 按钮）、完整 9 轮第 3 章交互播放（记录 `chapterId: 'ch3'`）、章末错调回流、终章单屏暖心结算卡，并在 `LAB_PHRASES` 中新增 2 条第 3 章短语。验收方式：通过 Playwright 端到端验证 `#chapter3` 锁定态、解锁点亮态、完整通关终章结算以及 `#lab` 第 3 章短语变调切换。

## 3. 全量集成验证

- [x] 3.1 运行全量测试与校验套件（`node --test tests/unit/*.test.mjs`、`python3 scripts/validate-assets.py`、`node scripts/run-e2e.mjs`），确认 100% 通过且零回归。
