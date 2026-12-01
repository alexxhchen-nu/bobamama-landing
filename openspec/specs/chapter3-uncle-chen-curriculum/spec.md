# chapter3-uncle-chen-curriculum Specification

## Purpose

定义机器可读的第 3 章（“陈叔的机车外送”）台语课程数据集、全 10 条变调规则的语言学不变量、5 阶段学习闭环结构以及诚实的 Tier 3 资源清单契约。

## Requirements

### Requirement: Canonical Chapter 3 dataset schema and export
学习模块 SHALL 在 `app/learning/data/chapter3-scooter-run.json` 提供零依赖 JSON 数据集，并在 `app/learning/index.mjs` 中以 `chapter3Data` 导出且纳入 `loadLearningData()`。该数据集 SHALL 遵循第 1/2 章结构契约（`schemaVersion: "1.0.0"`、`chapterId: "ch3"`、`titleEn`、`titleZh`、`hubEntryLayer`、`setting`、`targetTones`、`targetSandhiRules`、`dialogue`、`vocabulary`、`stages`）。

#### Scenario: Loading Chapter 3 from the learning engine barrel
- **WHEN** 调用方从 `app/learning/index.mjs` 调用 `loadLearningData()` 或导入 `chapter3Data`
- **THEN** `chapter3Data.chapterId` 等于 `"ch3"`，且 `dialogue`（9 轮）、`vocabulary`（8 项）与 `stages`（5 阶段）均存在且非空。

### Requirement: Complete 9-turn Uncle Chen scooter run dialogue
`chapter3Data.dialogue` SHALL 包含 9 轮连续对话（`ch3_dlg_01`–`ch3_dlg_09`），设于阿嬤铺子门口的机车外送出发与回程场景，涵盖陈叔（`speaker: "driver"`）、阿嬤或林阿姨客串与至少 4 轮学习者发言（`speaker: "learner"`）。每轮 SHALL 包含 `turn`、`id`、`speaker`、`speakerName`、`spriteId`、`audioId`（`aud_ch3_dlg_01`–`aud_ch3_dlg_09`）、`tailo`、`hanziRef`、`mandarinGloss`、`englishGloss` 与 `syllables[]`。

#### Scenario: Dialogue turns cover Uncle Chen's delivery conversation
- **WHEN** 校验 `chapter3Data.dialogue`
- **THEN** 对话共 9 轮（编号 1 至 9），所有 `id` 与 `audioId` 唯一，至少 4 轮满足 `speaker === "learner"`，且每个非学习者轮次的 `spriteId` 均已在 `assets/asset-manifest.json` 注册。

### Requirement: Verified full-coverage Taiwanese Hokkien tone sandhi invariants
`chapter3Data.dialogue` 与 `chapter3Data.vocabulary` 中的每个音节 SHALL 满足 `citationTone` 属于 `{0, 1, 2, 3, 4, 5, 7, 8}`，且其 `surfaceTone` 与 `sandhiRule` SHALL 与 `getSurfaceTone()`（`accent: 'general'`）100% 一致。第 3 章 SHALL 综合覆盖全部 10 条核心变调与边界规则（`1->7`、`7->3`、`3->2`、`2->1`、`5->7`、`4p->8`、`4h->2`、`8p->4`、`8h->3`、`pre-neutral`）。

#### Scenario: Automated sandhi verification across all Chapter 3 syllables
- **WHEN** 将 `chapter3Data.dialogue` 与 `chapter3Data.vocabulary` 的全部音节传入 `getSurfaceTone()`（`accent: 'general'`）
- **THEN** 100% 音节满足 `computed.primary === syllable.surfaceTone` 且 `computed.ruleKey === syllable.sandhiRule`，且全部 10 条规则均至少出现一次。

### Requirement: Core Chapter 3 vocabulary and 5-stage learning loop
`chapter3Data.vocabulary` SHALL 定义 8 个外送/路线/时间核心词汇（`audioId` 前缀 `aud_ch3_voc_`），`chapter3Data.stages` SHALL 按序定义 5 个阶段（`listen`、`notice`、`shadow`、`roleplay`、`review`），所有轮次与词汇引用必须有效，且 `roleplay.masteryThreshold` 为 `0.7`。

#### Scenario: Stage cross-references resolve cleanly
- **WHEN** 将 `chapter3Data.stages` 与 `chapter3Data.dialogue`、`chapter3Data.vocabulary` 交叉校验
- **THEN** 5 个阶段按 `order: 1..5` 完整存在，全部引用的对话 ID 与词汇 ID 均有效。

### Requirement: Honest Tier 3 asset manifest registration for Chapter 3
所有新增的第 3 章音频 ID（`aud_ch3_dlg_01`–`aud_ch3_dlg_09` 与 `aud_ch3_voc_*`）及场景条目（`ch3_scene`）SHALL 在 `assets/asset-manifest.json` 中登记为 `tier: 3` 与 `status: "external_required"`，且 `scripts/validate-assets.py` SHALL 返回退出码 `0`。

#### Scenario: Asset manifest validator passes with Chapter 3 entries
- **WHEN** 在 `assets/asset-manifest.json` 注册第 3 章条目后运行 `python3 scripts/validate-assets.py`
- **THEN** 校验器退出码为 `0`，无缺失文件或跨轨 ID 未对齐错误。
