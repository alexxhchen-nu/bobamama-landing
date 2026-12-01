# Design

## Context

动机与范围参见 [proposal.md](proposal.md)。前两次变更（`add-chapter2-auntie-lin` 与 `add-daily-srs-review`）已交付共享章节播放器、林阿姨解锁门控、章末错调回流、单屏暖心结算、静音友好每日复习视图以及 Oil 双盲审修复（全局 `[hidden]`、2×2 统计卡、动态双按钮 Hero）。

本次扩展第 3 章（“陈叔的机车外送”）需要解决两个关键设计问题：
1. **顶栏导航可扩展性**：若继续在顶栏堆叠 `Chapter 1`、`Chapter 2`、`Chapter 3`，总标签将达 7 个，在 375px 移动端会折成三行侵占首屏。
2. **第 3 章语言学收官定位**：作为前 3 章的集大成收官章，对话既要保持台湾街头日常口语的自然温暖（陈叔骑机车送珍奶与豆花、问路、叮嘱慢慢骑/快下雨），又要一次性覆盖全部 10 条核心变调与轻声边界规则。

## Goals / Non-Goals

**Goals:**
- 交付 100% 经 `sandhi.mjs` 校验的第 3 章数据集 `chapter3-scooter-run.json`（覆盖全部 7 调与 10 条规则）。
- 将顶栏章节标签收敛为单一 `Chapters`（顶栏从 6 个减为 5 个），并在章节视图顶部新增轻量的 `Ch 1 / Ch 2 / Ch 3` 切换条，同时 100% 保留 `#chapter1`、`#chapter2`、`#chapter3` 哈希路由兼容。
- 复用同一套锁定门控、错调回流与单屏结算组件支持 `#chapter3`（由 `unlocks.driver.unlocked` 控制），并在 Shop Hub 点亮陈叔卡片。
- 将 `chapter3Data` 接入 `progress.mjs`、`review-mapper.mjs` 与 Sandhi Lab。

**Non-Goals:**
- 新增第 5 位角色或新解锁货币系统。
- 棚录第 3 章真人音频或绘制正式位图场景（诚实登记为 Tier 3 `external_required`）。

## Decisions

### 1. 顶栏收敛为 `Chapters` + 章节内切换胶囊
- **决策**：顶栏保留 5 个核心标签：`Shop Hub`、`Placement`、`Chapters`、`Review`、`Sandhi Lab`。进入 `Chapters`（或访问 `#chapter1`/`#chapter2`/`#chapter3`）时，在章节标题上方/下方展示三枚轻量切换胶囊（`Ch 1 · Boba Stall`、`Ch 2 · Snack Lane`、`Ch 3 · Scooter Run`），未解锁章节带小锁图标，点击直接切换对应路由。
- **理由**：彻底根治多章节扩张带来的顶栏拥挤，375px 移动端首屏更清爽，且保留所有既有 URL 哈希兼容。

### 2. 陈叔门控透明展示“双路径解锁”
- **决策**：`progress.mjs` 规定解锁陈叔需满足：`auntie` 已解锁 **且**（`ch2` 已完成 **或** `>=5` 项掌握度 `>=75%` 且 `reviewSessionsCompleted >= 3`）。在 `#chapter3` 锁定门控卡片中清晰列出这几项实时进度，并提供“Go to Chapter 2”与“Daily Review”两个直达按钮。
- **理由**：让学习者清楚知道自己离解锁陈叔还差哪一步，无需猜测。

### 3. 向后兼容持久化
- **决策**：保持 `STORAGE_KEY = 'bobamama_mvp_state_v1'`，`ensureProfileChapters` 自动补齐 `chapters.ch3`，`completedTurnsByChapter` 增加 `ch3: []`。

## Risks / Trade-offs

- **[风险] E2E 测试辅助函数 `configureProfileForUnlockBoundary` 已过滤为只改 `ch1`，新增 `chapters.ch3` 不会触发误标** → **缓解**：仍需运行全量 `node scripts/run-e2e.mjs` 74 项测试验证零回归。
- **[风险] 第 3 章复合句变调手工标注出错** → **缓解**：`tests/unit/chapter3.test.mjs` 对全部对话与词汇音节逐一跑 `getSurfaceTone()` 断言 100% 一致，并断言全部 10 条规则覆盖率 100%。
