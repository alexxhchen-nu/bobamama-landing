# chapter2-auntie-lin-curriculum Specification

## Purpose

定义机器可读的第 2 章（“林阿姨的小吃巷”）台语课程数据集、渐进式 `i+1` 对话编排、语言学与变调不变量、5 阶段学习闭环结构以及诚实的 Tier 3 资源清单契约。

## Requirements

### Requirement: Canonical Chapter 2 dataset schema and export
学习模块 SHALL 在 `app/learning/data/chapter2-snack-lane.json` 提供零依赖 JSON 数据集，并在 `app/learning/index.mjs` 中以 `chapter2Data` 导出且纳入 `loadLearningData()`。该数据集 SHALL 遵循第 1 章结构契约（`schemaVersion: "1.0.0"`、`chapterId: "ch2"`、`titleEn`、`titleZh`、`hubEntryLayer`、`setting`、`targetTones`、`targetSandhiRules`、`dialogue`、`vocabulary`、`stages`）。

#### Scenario: Loading Chapter 2 from the learning engine barrel
- **WHEN** 调用方从 `app/learning/index.mjs` 调用 `loadLearningData()` 或导入 `chapter2Data`
- **THEN** `chapter2Data.chapterId` 等于 `"ch2"`，且所有顶层必需字段（`dialogue`、`vocabulary`、`stages`、`targetTones`、`targetSandhiRules`）均存在且非空。

### Requirement: Complete 9-turn Auntie Lin snack lane dialogue with i+1 pacing
`chapter2Data.dialogue` SHALL 包含 9 轮连续对话（`ch2_dlg_01`–`ch2_dlg_09`），设于林阿姨小吃摊，涵盖林阿姨（`speaker: "auntie"`）、阿嬤或阿明客串与至少 4 轮学习者发言（`speaker: "learner"`）。前 2 轮 SHALL 衔接第 1 章熟知的招呼节奏以建立正反馈，第 3–9 轮渐进引入小吃点单与新变调难点。每轮 SHALL 含 `turn`、`id`、`speaker`、`speakerName`、`spriteId`、`audioId`、`tailo`、`hanziRef`、`mandarinGloss`、`englishGloss` 与 `syllables[]`。

#### Scenario: Dialogue turns cover Auntie Lin's snack ordering conversation
- **WHEN** 校验 `chapter2Data.dialogue`
- **THEN** 对话共 9 轮（编号 1 至 9），所有 `id` 与 `audioId` 唯一，至少 4 轮满足 `speaker === "learner"`，且每个非学习者轮次的 `spriteId` 均已在 `assets/asset-manifest.json` 注册。

### Requirement: Verified Taiwanese Hokkien tone sandhi invariants
`chapter2Data.dialogue` 与 `chapter2Data.vocabulary` 中的每个音节 SHALL 满足 `citationTone` 属于 `{0, 1, 2, 3, 4, 5, 7, 8}`，且其 `surfaceTone` 与 `sandhiRule` SHALL 与 `app/learning/engine/sandhi.mjs` 中 `getSurfaceTone()`（`accent: 'general'`）的计算结果完全一致。第 2 章 SHALL 显式覆盖 `7->3`、`3->2`、`5->7`（兼容北部 `5->3`）、`4p->8`、`8h->3` 与 `pre-neutral` 边界。

#### Scenario: Automated sandhi verification of all Chapter 2 syllables
- **WHEN** 将 `chapter2Data.dialogue` 与 `chapter2Data.vocabulary` 中的全部音节以 `accent: 'general'` 传入 `getSurfaceTone()`
- **THEN** 100% 音节满足 `computed.primary === syllable.surfaceTone` 且 `computed.ruleKey === syllable.sandhiRule`，零偏差。

### Requirement: Core Chapter 2 vocabulary and 5-stage learning loop
`chapter2Data.vocabulary` SHALL 定义 8 个小吃巷核心词汇/短语（含 `id`、`aud_ch2_voc_` 前缀的 `audioId`、`tailo`、`hanziRef`、`englishGloss`、`mandarinGloss`、`targetSkills`、`commonHeritageError`、`syllables`）。`chapter2Data.stages` SHALL 按序定义 5 个学习阶段（`listen`、`notice`、`shadow`、`roleplay`、`review`），所有对话与词汇引用必须有效，且 `roleplay.masteryThreshold` 为 `0.7`、`review.unlockCheck` 为 `true`。

#### Scenario: Stage cross-references resolve cleanly
- **WHEN** 将 `chapter2Data.stages` 与 `chapter2Data.dialogue`、`chapter2Data.vocabulary` 交叉校验
- **THEN** 5 个阶段按 `order: 1..5` 完整存在，所有 `dialogueTurnIds` / `promptTurnId` / `learnerTurnId` 均存在于 `dialogue`，所有 `vocabId` / `vocabIds` 均存在于 `vocabulary`。

### Requirement: Honest Tier 3 asset manifest registration
所有新增的第 2 章音频 ID（`aud_ch2_dlg_01`–`aud_ch2_dlg_09` 与 `aud_ch2_voc_*`）及第 2 章场景插画条目（`ch2_scene`）SHALL 在 `assets/asset-manifest.json` 中登记为 `tier: 3` 与 `status: "external_required"`（直至母语棚录或正式插画交付），且 `scripts/validate-assets.py` SHALL 持续返回退出码 `0`。

#### Scenario: Asset manifest validator passes with Chapter 2 entries
- **WHEN** 在 `assets/asset-manifest.json` 新增第 2 章条目后运行 `python3 scripts/validate-assets.py`
- **THEN** 校验器以退出码 `0` 通过，无缺失文件、无 Schema 报错且无不诚实的 Tier 3 状态标注。
