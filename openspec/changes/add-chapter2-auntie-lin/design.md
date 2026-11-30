# Design

## Context

动机与范围参见 [proposal.md](proposal.md)。Bobamama 是一个零构建静态 HTML/CSS/JS Web 应用（`app/index.html`、`app/app.mjs`、`app/styles.css`），底层由纯 ESM 学习引擎（`app/learning/engine/{sandhi,placement,feedback,progress}.mjs`）和 JSON 课程数据（`app/learning/data/*.json`）驱动。

以下既有代码与 **REA (`rea@7.0.0`)** 实证调研结论共同决定本次架构设计：
1. `progress.mjs` 已内置陈叔（`driver`）的解锁逻辑（检查 `profile.chapters.ch2?.status === 'completed'`）以及 `sessionBackflow` 错调回流队列，但 `app/app.mjs` 尚未接入 `sessionBackflow`，且存在三处集成 Bug（解锁键名错配 `auntie_lin`/`uncle_chen`、误读 `v.ema`、以及完成章节时把 `state.profile` 覆盖为 `undefined`）。
2. **Duolingo（`https://www.duolingo.com/`）REA 实证拆解**：
   - *Seen（已观测）*：DOM 共 `4,458` 节点，其中 `<g>` `1,742`、`<path>` `1,479`、`<mask>` `150`、`<use>` `150`、`<clipPath>` `109`（>80% 为内联矢量 SVG 动画层）；交互外壳极度克制（仅 `64` 个 `<div>`、`8` 个标题、`5` 个段落、`2` 个主按钮）；匿名首访写入 `6,738 bytes` 轻量本地状态；同源 6 个启动脚本 100% AST 解析（`755` 节点），其余 34 个业务包与 100 个资源托管于外部 CDN。
   - *Inferred（推断）*：通过“极简文字容器 + 高占比内联矢量 SVG 角色微动效 + 匿名即玩轻状态”营造游戏感而非网页后台感；结合公开产品研究借鉴 Stories `i+1` 节奏、触感 3D 按钮、脉动进度条与章末错题复测，同时避开课后连弹多屏与羞辱式催更。
   - *Unknown（边界）*：跨源 CDN 脚本与登录后课程内部状态机受同源策略与登录态限制，未直接观测。
3. **Cats & Soup（`https://redeem.catsnsoup.com/` + [docs/DESIGN-catsnsoup-extract.md](../../../docs/DESIGN-catsnsoup-extract.md)）REA 实证拆解**：
   - *Seen（已观测）*：全页仅 `140` 个 DOM 节点（Duolingo 的 1/30）、`90` 个无障碍节点、`0 bytes` 本地存储；仅 `2` 个 `<section>`、`21` 个 `<div>`、`2` 个 `<input>`、`1` 个 `<button>`；12 个同源资源清晰呈现“前/中/背景分层手绘皮肤”（`skin01`、`skin02`、`bg_p`、`tree` + 手绘 `logo`/`tit`/`btn_register`）加单一 JS/CSS 包。
   - *Inferred（推断）*：用超轻 DOM 与绘本分层营造零仪表盘感的疗愈氛围，并把“解锁角色 = 点亮新摊位”作为核心空间正反馈。
   - *Unknown（边界）*：`index.d1d89a82.js` 触发 REA 30s 单脚本 AST 超时，且未提供原生手游 APK/IPA，因此手游内部挂机数值与设施升级代码未直接观测。
4. `assets/asset-manifest.json` 须持续通过 `scripts/validate-assets.py` 的“三层诚实交付”校验。

## Goals / Non-Goals

**Goals:**
- 交付遵循 `i+1` 渐进难度曲线、经 `sandhi.mjs` 100% 校验的第 2 章（“林阿姨的小吃巷”）数据集。
- 将 `app/app.mjs` 的章节视图重构为按 `chapterId`（`'ch1' | 'ch2'`）参数化驱动的共享章节播放器，整合顶部脉动进度条、触感按压按钮、章末错调回流复测与单屏暖心结算卡。
- 在 Shop Hub 实现林阿姨小吃摊“点亮式解锁”视觉与快捷入口，保持轻量非仪表盘布局。
- 修复全部三处 `app/app.mjs` ↔ `progress.mjs` 集成 Bug，使 `Ch1 → 林阿姨 → Ch2 → 陈叔` 全链路在浏览器与单元测试中稳定可用。
- 对既有 `bobamama_mvp_state_v1` `localStorage` 缓存保持完全向后兼容。

**Non-Goals:**
- 实时麦克风 ASR / 基频音高识别（留待后续独立变更）。
- 棚录台语母语音频文件或绘制正式位图插画（在 `asset-manifest.json` 诚实登记为 `external_required`）。
- 排行榜、扣红心/体力限制、挂机数值膨胀或第 3 章（陈叔）剧情内容。
- 修改落地页（`index.html`）营销文案或候补名单流程。

## Decisions

### 1. 参数化共享章节播放器 + 触感微交互（借鉴 Duolingo）
- **决策**：复用同一套章节视图结构，通过 `CHAPTER_CONFIG` 映射表（`ch1` → `datasets.chapter1Data`，`ch2` → `datasets.chapter2Data`）驱动 `#chapter1` 与 `#chapter2`。在顶部加入胶囊式进度条（每完成一轮触发轻量脉动动画，尊重 `prefers-reduced-motion`），为主要交互按钮与音调选项增加柔和的厚底边按压触感（`border-bottom` + `:active` 下移 2px）。
- **理由**：两章共享一致的教学交互，参数化避免代码重复；适度的触感反馈与进度可视化能显著增强完成感而不破坏手绘绘本风格。
- **备选方案**：复制整套 `<section id="view-chapter2">` 与 `ch2-*` ID。因维护成本翻倍而放弃。

### 2. 章末错调回流 + 单屏暖心结算卡（借鉴 Duolingo，避坑多屏疲劳）
- **决策**：在章节练习过程中记录本章答错的轮次/目标音节（与 `progress.mjs` 返回的 `backflowItem` 对齐）。点击“Finish Chapter”前，若存在未复测的错调项，先在当前舞台内嵌一次轻量“再试一次”复测（最多 1–2 题，零惩罚）；随后切换为 **1 屏暖心结算卡**（展示本节珍珠数、掌握亮点、新解锁邻居庆贺，以及“返回商店主页”或“前往第 2 章”按钮）。
- **理由**：直接打通 `progress.mjs` 已写好的 `sessionBackflow` 能力，既强化易错变调记忆，又彻底避免 Duolingo 广受诟病的课后多屏弹窗打断。
- **备选方案**：只弹出简短 Toast 并直接跳回 Hub。缺乏通关仪式感，且错调未在当下闭环巩固。

### 3. 摊位点亮式解锁体验（借鉴 Cats & Soup）
- **决策**：在 Shop Hub 将林阿姨卡片升级为带有“摊位状态”反馈的交互卡片：未解锁时显示锁形剪影与清晰提示；解锁后切换为暖色边框高亮态，附带专属招呼台词与直达“进入第 2 章：林阿姨的小吃巷”按钮，同时保留顶栏极简 HUD（段位 + 珍珠数）。
- **理由**：把“解锁人物”具象为“巷口新摊位亮灯开张”，强化 Bobamama 的世界观沉浸感。
- **备选方案**：仅在纯文字统计列表中增加一行 Chapter 2 进度。体验过于工具化，缺少温度。

### 4. 第 2 章 `i+1` 语言学编排
- **决策**：第 2 章 9 轮对话采用前易后难的 `i+1` 编排：前 2 轮复用第 1 章熟知的招呼与应答节奏（如 `tsia̍h-pá--bē` 呼应或熟客寒暄）让学习者快速拿胜；第 3–9 轮围绕林阿姨小吃摊点餐、选口味/辣度与打包展开，集中覆盖 `7->3`、`3->2`、`5->7`（兼容北部 `5->3`）、`4p->8`、`8h->3` 与 `pre-neutral`。全部音节在单元测试中经 `getSurfaceTone()` 100% 自动校验。
- **理由**：降低进入新章节的心理门槛，同时系统性拓展陈叔解锁所需的变调覆盖面。

### 5. 向后兼容的 `localStorage` 迁移
- **决策**：保持 `STORAGE_KEY = 'bobamama_mvp_state_v1'`。使用 `completedTurnsByChapter: { ch1: [...], ch2: [...] }` 持久化各章已完成轮次，加载时自动将旧版 `completedTurns` 迁入 `ch1` 并补齐 `profile.chapters.ch2`。

## Risks / Trade-offs

- **[风险] 第 2 章 JSON 手工标注台语变调出错** → **缓解**：在 `tests/unit/chapter2.test.mjs` 中遍历 `chapter2-snack-lane.json` 全部对话与词汇音节，逐一比对 `getSurfaceTone()` 输出，确保 100% 准确。
- **[风险] 第 1 章单次通关可能尚未达到林阿姨全部门槛（`T2`、`2->1`、`1->7` 各 `attempts >= 2` 且 `emaAccuracy >= 0.65`）** → **缓解**：在 `#chapter2` 锁定卡片与单屏结算卡中清晰展示各项进度，并在需要时引导复练对应轮次。
- **[风险] 既有 E2E 测试（`tests/e2e/`）或 `scripts/validate-assets.py` 对清单条目或导出结构有断言** → **缓解**：实施阶段完整运行 `node --test tests/unit/*.test.mjs`、`python3 scripts/validate-assets.py` 与 `node scripts/run-e2e.mjs` 确保零回归。
