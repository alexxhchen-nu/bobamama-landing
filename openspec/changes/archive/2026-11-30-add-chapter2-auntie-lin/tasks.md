# Tasks

## 1. 第 2 章课程数据与资源清单

- [x] 1.1 创建 `app/learning/data/chapter2-snack-lane.json`（遵循第 1 章契约与 `i+1` 渐进难度：`chapterId: "ch2"`、9 轮对话 `ch2_dlg_01`–`ch2_dlg_09` 且前 2 轮衔接第 1 章节奏、含 >=4 轮学习者发言、8 个核心词汇 `aud_ch2_voc_*`、5 个有序阶段 `listen`–`review`，重点覆盖 `7->3`、`3->2`、`5->7`/`5->3`、`4p->8`、`8h->3` 与 `pre-neutral`），并在 `app/learning/index.mjs` 中导出 `chapter2Data` 及纳入 `loadLearningData()`。验收方式：新建 `tests/unit/chapter2.test.mjs` 并运行 `node --test tests/unit/chapter2.test.mjs`，断言 Schema 完整性、阶段交叉引用有效且 100% 音节的 `surfaceTone`/`sandhiRule` 与 `getSurfaceTone()` 一致。
- [x] 1.2 在 `assets/asset-manifest.json` 中登记第 2 章音频（`aud_ch2_dlg_01`–`aud_ch2_dlg_09`、`aud_ch2_voc_*`）与场景条目（`ch2_scene`），诚实标注 `tier: 3` 与 `status: "external_required"`，并编写 `docs/learning/04-chapter2-auntie-lin.md` 与更新 `docs/assets/AUDIO-PRODUCTION-SPEC.md`。验收方式：运行 `python3 scripts/validate-assets.py` 返回退出码 `0`。

## 2. 进度引擎与解锁集成修复

- [x] 2.1 更新 `app/learning/engine/progress.mjs` 的 `createLearnerProfile()`，同时初始化 `chapters.ch2`（`{ status: 'not_started', bestRoleplayAccuracy: 0, completedAt: null }`）。验收方式：在 `tests/unit/chapter2.test.mjs` 中验证 `ch1 -> auntie -> ch2 -> driver` 全链路解锁，且 `node --test tests/unit/learning.test.mjs` 全部通过。
- [x] 2.2 修复 `app/app.mjs` 中的三处 UI-引擎集成 Bug：将角色卡、主页与解锁 Toast 的键名对齐为 `auntie` 与 `driver`；在声调笔记本中改读 `v.emaAccuracy`（替换 `v.ema`）；修复章节完成逻辑以保留 `state.profile` 并正确写入 `evaluateUnlocks(state.profile).unlocks`。验收方式：确认完成第 1 章门槛后掌握度条非零、`localStorage` 状态完整且商店主页正确显示林阿姨已解锁（`3 / 4 open`）。

## 3. 多章节 Web 应用界面、错调回流与摊位点亮体验

- [x] 3.1 扩展 `app/index.html`、`app/styles.css` 与 `app/app.mjs`：加载 `chapter2-snack-lane.json`，实现旧版 `bobamama_mvp_state_v1` 缓存向后兼容迁移（`completedTurns` → `completedTurnsByChapter.ch1` 并补齐 `chapters.ch2`），新增 `#chapter2` 路由与顶栏标签，并在 Shop Hub 实现林阿姨“摊位点亮式”解锁卡片与直达 `#chapter2` 入口（同时为主要按钮增加触感按压样式并尊重 `prefers-reduced-motion`）。验收方式：验证 `#chapter1`、`#chapter2` 路由切换、林阿姨锁定/点亮态切换与旧缓存迁移均无控制台报错。
- [x] 3.2 将 `app/app.mjs` 中的章节渲染逻辑重构为按 `chapterId`（`ch1` | `ch2`）参数化的共享章节播放器，整合顶部脉动进度条、`#chapter2` 解锁门控（未解锁时显示实时解锁进度与回第 1 章按钮；解锁后渲染完整 9 轮第 2 章交互播放器并记录 `chapterId: 'ch2'`）、章末 `sessionBackflow` 轻量错调复测，以及通关后的单屏暖心结算卡（汇总珍珠、亮点、新解锁角色与一键跳转）。验收方式：在浏览器中端到端验证 `#chapter2` 未解锁态、错调回流复测、单屏结算卡以及通关解锁陈叔（`4 / 4 open`）全流程。
- [x] 3.3 在 `app/app.mjs` 的 `LAB_PHRASES` 中新增至少 2 条第 2 章短语（包含 1 条第 5 调 `5->7`/`5->3` 对比短语与 1 条入声 `4p->8` 或 `8h->3` 短语）。验收方式：在 `#lab` 中切换 General 与 Northern 口音，确认第 5 调变调卡片准确更新。

## 4. 全量集成验证

- [x] 4.1 运行全量测试与校验套件（`node --test tests/unit/*.test.mjs`、`python3 scripts/validate-assets.py`、`node scripts/run-e2e.mjs`），确认落地页、资源清单、学习引擎与 E2E 轨道 100% 通过且零回归。
