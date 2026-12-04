# 0002. 学习循环的结构：故事内开口，故事外兜底

**Date**: 2026-12-04
**Status**: Proposed

## Summary

这份 spec 决定学习循环怎么分层。用户在故事里完成理解和开口，故事不被打断。练习、复习和不影响听懂的小错误放在故事之外。识别器（把声音变成判断的服务）不可用或拿不准时，应用自动降级成选择题，不会错怪用户。到期要复习的词，也会作为剧情节拍回到后面的章节里。

范围只到“循环结构”。具体用哪家识别器、阿嬤的人物弧线、怎么证明用户真的记住了，各自单独做 spec。

## Context

> ⚠️ Premise note: 你要设计的是整个学习体验，这跨了好几个相互独立的决策。这份 spec 只处理“学习循环的结构”这一个。建议另外做三份 spec：0003 发音识别器的选型和评测集，0004 剧情与角色（阿嬤的想要和需要、章节弧线），0005 学习证据与评测。这份 spec 假设识别器可以接入，但没有它的 spec，所以接口只定义适配层，不绑定供应商。

现状来自代码，不是文档：

- 五个阶段（听、辨、跟读、角色扮演、复习）只存在于章节 JSON 的 `stages` 和测试里，没有任何组件读它们。
- 剧情里每个学习者回合是一次选声调（多选一）。复习是单独的标签页，同样选声调。
- `VoicePracticeBar` 能录音和回放，但不打分，也不写进学习记录。
- 学习记录里只存统计（EMA 掌握度、Leitner 复习队列、回流记录），没有逐条作答表。
- 变调实验室只读，不记录作答。

用户的目标是：沉浸式叙事，学习藏在故事里，理解和发音是主事件。目标用户是继承语学习者，他们的失败方式有两类：身份型用户会在情感上被否定，好奇型用户只是失去兴趣。

约束：

- 台语内容必须母语者审核后才算最终（`AGENTS.md`）。
- 用户第一版要先拼接现成识别方案，整个应用不能完全依赖识别这一个环节。
- 现有台语识别的公开结果不够可靠，也没有任何一项测过声调对错。
- 声调磨蚀的证据（Yeh & Tu 2012，台语，45 名受试者，小样本）显示，磨蚀者的声调错误在感知和产出里方向不同：产出里中平调多说成低降调，感知里多听成高平调。粤语传承者研究（2022）显示，辨音能力和把声调绑定到词的能力是两回事。这些证据只作 0003 的输入，这份 spec 不据此改变循环结构。
- `AGENTS.md` 写着“没有构建步骤”，但 `package.json` 有 Vite 的 dev、build 和 typecheck，这份文件已过时。

## Requirements

**User stories**:
- 作为继承语学习者，我想在故事里直接开口回应角色，这样我感觉是在说话，不是在做题。
- 作为说对了的用户，我不想被误判成错，所以拿不准的时候系统宁可不纠正。
- 作为想改进的用户，我想在故事之外看到那些“听得懂但不自然”的小错误，自己决定什么时候看。
- 作为创作者，我想让到期复习的词变成后面章节里的剧情节拍，这样复习不会变成一个独立的课。

**Acceptance criteria**:
- **AC-1**: 学习者回合默认接受开口。识别置信度不低于阈值时，作答记为已评分。低于阈值时，作答记为 `scored=false`，不改变 EMA 掌握度和复习队列，也不出现“啊？”。
- **AC-2**: 麦克风被拒绝、离线、识别请求超过 3 秒或服务出错时，该回合自动降级成选择题，故事照常继续，界面上没有责备的提示。
- **AC-3**: 阿嬤的“啊？”只在“已评分，且答错，且 `ConfusionPair.changesMeaning` 为真”时出现。
- **AC-4**: 答错但不改变意思的作答，写入一条旁边日志，不触发回流重试，不更新 EMA，不进复习队列。
- **AC-5**: “阿嬤的小本子”只出现在珍珠锅复习页里，列出未查看的日志条目，并能标记已查看。故事回合里不显示日志。
- **AC-6**: 到期要复习的词，可以作为后面章节里的剧情节拍出现，每次会话最多 2 个，其余仍进复习卡。复习标签页保留，作为兜底。
- **AC-7**: 识别请求只经 `functions/api/recognize.js` 转发，服务端密钥不出现在浏览器。音频不超过 6 秒和大小上限，按来源限速。我们不在服务端保存音频，并要求供应商零留存。
- **AC-8**: 应用本身不持久保存音频。本机只保留回放副本。`privacy.html` 如实写明音频会临时发给识别服务。
- **AC-9**: 现有存储键 `bobamama_mvp_state_v1` 仍能加载，新字段都是可选的，旧档案无损迁移。
- **AC-10**: 某个练习项没有 `ConfusionPair` 数据时，按“不改变意思”处理：不出现“啊？”，错误进日志。

## Options considered

### Option 1: 两层循环（故事内开口，故事外兜底）

剧情回合以开口为主，降级成选择题。复习卡和旁边日志在故事之外。到期词回到后面章节的剧情节拍里。

**Pros**:
- 发音真正在主事件里，符合你定的方向。
- 识别器出问题时，选择题路径保证循环不断。
- 宁可少纠正，不错怪说对的人。

**Cons**:
- 要新增一个服务端函数、数据字段和母语者审核的数据。
- “啊？”只在改变意思时出现，可能让不自然的错误长期得不到纠正，要靠旁边日志补。

### Option 2: 保持现状，开口作为可选加分

仍以选声调为主，录音只作为可选练习。

**Pros**:
- 改动最小，没有隐私和识别风险。

**Cons**:
- 发音不在主事件里。
- 录音不进学习记录，识别永远不会有价值。

### Option 3: 全部放进故事，取消故事外层

复习、日志都做成剧情，没有复习标签页。

**Pros**:
- 体验最纯。

**Cons**:
- 没有兜底。识别器或剧情出问题时，用户没有任何办法回到复习。
- 不改变意思的错误没有地方去。

## Decision

**Chosen option**: Option 1: 两层循环

学习者回合以开口为主，识别器拿不准或不可用时降级成选择题。故事外层只保留复习卡和旁边日志。

**Implementation skills**: 无。（项目 `AGENTS.md` 的 skills 清单与这份决策无关。）

## Rationale

Context 里的三个力量决定了这个选择：现状里发音不在主事件中，识别结果不可靠，继承语学习者对错误的反应很敏感。Option 2 保留了现状的缺陷。Option 3 把风险全压在没有证据的识别器上。Option 1 让开口进入主事件，同时用降级和“只在改变意思时说啊？”两条规则，把误判的伤害压到最低。

你提过一个候选：用剧情理由（比如阿嬤耳背）吸收误判。我没有采用，因为它会让“啊？”有两种含义，用户分不清是自己真错了还是耳背，会损失 AC-3 要保护的信息。这是我的判断，你可以改。

## Feature design

**Data model sketch**:

| 实体 | 位置 | 新增字段 |
|---|---|---|
| Attempt（作答对象） | 传给 `recordAttempt` 的对象 | `source`（`speak` 或 `pick`），`confidence`（0 到 1，选择题时为空），`scored`（布尔），`meaningChanged`（布尔），`recognizerVersion`（字符串） |
| LogEntry（旁边日志） | 存入档案，`localStorage` | `itemId`，`chapterId`，`expectedTone`，`detectedTone`，`confidence`，`seen`（布尔），`createdAt` |
| StoryBeat（剧情节拍） | 章节 JSON | `beatId`，`chapterId`，`triggersForItemId`，`turnTemplate` |
| ConfusionPair（易混对） | 练习项 JSON，母语者审核 | `itemId`，`wrongTone`，`changesMeaning`（布尔），`note` |

关系：档案对 LogEntry 一对多；练习项对 ConfusionPair 一对多；练习项对 StoryBeat 一对多；LogEntry 多对一练习项。

**State transitions**（学习者回合）：

`idle` → `recording` → `recognizing` → `scored` 或 `unscored` → `feedback` → `next`。
`recording` 或 `recognizing` 出错、超时、麦克风被拒，都转到 `fallback_pick` → `feedback` → `next`。
只有 `scored` 且满足 AC-3 时，`feedback` 里才会出现“啊？”。

**API surface**:

| Endpoint | Method | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| `/api/recognize` | POST | audio（最长 6 秒），`itemId`，`chapterId` | `detectedTone`，`confidence`，`recognizerVersion` | 无账号，按来源限速 | 400 格式错误，413 太大，429 限速，502 或 504 服务出错或超时 |

适配层不绑定供应商。供应商选择见 0003。

**Value sourcing**:

| Action | Value produced / displayed | Source |
|---|---|---|
| 提交一个回合 | `detectedTone` | `/api/recognize` 返回，或选择题时用户的选择 |
| 提交一个回合 | `confidence` | 识别器返回，选择题时为空 |
| 提交一个回合 | `scored` | 推导：`source` 为 `pick`，或 `source` 为 `speak` 且 `confidence` 不低于 `RECOGNITION_MIN_CONFIDENCE` |
| 提交一个回合 | `meaningChanged` | `ConfusionPair.changesMeaning`，按（`itemId`，`detectedTone`）查，查不到按 AC-10 |
| 提交一个回合 | `recognizerVersion` | 识别器返回的模型标识，选择题时为空 |
| 显示“啊？” | 是否出现 | 推导：AC-3 的三个条件 |
| 显示小本子 | 条目列表 | `LogEntry` 中 `seen` 为假的条目 |
| 显示剧情节拍 | 哪个到期词 | `getDueReviews` 的结果，按 `StoryBeat.triggersForItemId` 匹配，最多 2 个 |

**Key invariants**:
- `scored=false` 的作答永远不改变 EMA 和复习队列。
- `meaningChanged=false` 的错误永远不触发回流重试。
- 应用不在服务端或本机持久保存音频。
- 没有 `ConfusionPair` 的练习项，永远不会出现“啊？”。

**Security model**:
- 没有账号体系，所有人匿名。`/api/recognize` 公开，靠大小限制和按来源限速防滥用。
- 供应商密钥只在服务端环境变量里。
- 声音属于个人数据。没有声明具体合规标准。你选择只在隐私页说明，不在首次录音前单独提示。这是你的决定，风险记在 Consequences 里。

**Configuration required**:
- `RECOGNIZER_API_KEY`: 供应商密钥，Pages 机密。
- `RECOGNIZER_ENDPOINT`: 供应商地址。
- `RECOGNITION_MIN_CONFIDENCE`: 阈值，先用暂定默认值 0.8，母语者评测集出来后再校准（我的建议值，不是实测值）。
- `RECOGNITION_TIMEOUT_MS`: 默认 3000。
- `RECOGNITION_MAX_AUDIO_BYTES`: 默认 1048576（我的建议值）。
- `RECOGNITION_RATE_LIMIT_PER_MIN`: 默认 20 次每来源（我的建议值）。

**Observability**（我的决定）:
- 服务端函数只记录状态码、延迟、供应商标识，不记录音频和文字内容。
- 上线后看三个数：未评分率、降级率、p95 延迟。

**Critical test scenarios**:
- Happy path: 开口，识别返回高置信度正确结果，故事继续，没有“啊？”，verifies **AC-1**
- Failure case: 识别超过 3 秒，回合降级为选择题，没有责备提示，verifies **AC-2**
- Failure case: 置信度低于阈值，记为未评分，EMA 和队列不变，verifies **AC-1**
- 错误改变意思：出现“啊？”，verifies **AC-3**
- 错误不改变意思：不出现“啊？”，日志新增一条，EMA 不变，verifies **AC-4**
- 练习项无 `ConfusionPair`：不出现“啊？”，错误进日志，verifies **AC-10**
- 复习页显示小本子，标记已查看后不再出现，verifies **AC-5**
- 旧档案加载后无损，verifies **AC-9**
- 同一次会话到期词超过 2 个：剧情里最多 2 个，其余进复习卡，verifies **AC-6**
- 超大音频或超限请求被拒绝，verifies **AC-7**

## Build plan

构建方式：`AGENTS.md` 没有记录，我默认用端到端的细线索（Tracer Bullet）：先打通一条最细的完整链路，再加厚。

1. 扩展作答对象和 `recordAttempt`：支持 `source`、`scored`、`meaningChanged`，纯引擎加单元测试，satisfies **AC-1**, **AC-4**
2. 给第 1 章的练习项加 `ConfusionPair` 数据和读取逻辑，标记为待母语者审核，satisfies **AC-3**, **AC-10**
3. 新增 `functions/api/recognize.js`，带一个假的供应商用于测试，包含大小限制和限速，satisfies **AC-7**
4. 在 `ChapterStoryView` 接入开口、识别、超时、降级和“啊？”规则，satisfies **AC-1**, **AC-2**, **AC-3**
5. 新增 `LogEntry` 持久化、状态迁移，以及珍珠锅页里的“阿嬤的小本子”，satisfies **AC-4**, **AC-5**, **AC-9**
6. 给第 2、3 章加 `StoryBeat` 数据和会话开始时的选择逻辑，上限 2，satisfies **AC-6**
7. 更新 `privacy.html`，说明音频临时发给识别服务且不留存，satisfies **AC-8**
8. 放在功能开关后面，端到端冒烟测试，satisfies **AC-1** 到 **AC-10**

## Migration plan

**Strategy**: 功能开关加绞杀式。现有选声调路径保留，作为降级路径，开口路径放在开关后面。
**Phases**:
1. 引擎和数据：第 1 步到第 2 步，没有界面变化。
2. 服务端函数和开口路径，开关默认关：第 3 步到第 4 步。
3. 日志、小本子和剧情节拍：第 5 步到第 6 步。
4. 隐私页更新后再打开开关：第 7 步到第 8 步。
**Rollback**: 关闭功能开关即可回到现状。新增字段都是可选的，不需要回滚数据。
**Risks**: 识别器误判，母语者审核数据没跟上，用户在没有明确提示的情况下上传了声音。

## Consequences

**Positive**:
- 发音进入主事件，识别器出问题时循环不断。
- 误判的伤害被两条规则限制住：拿不准就不说，只在改变意思时才说“啊？”。
- 复习变成剧情的一部分，不再是独立的课。

**Negative / tradeoffs**:
- 不改变意思但不自然的错误，在故事里不会被纠正，要靠旁边日志，可能有人从不去看。
- 数据质量依赖母语者审核的 `ConfusionPair`，这是内容工作，不是代码工作。
- 你选择只在隐私页说明，不在首次录音前提示。有些地区对声音数据要求明确同意，这可能让你承担风险。这不是法律意见，需要时请咨询专业人士。
- 阈值 0.8 是没有依据的暂定值，在评测集出来之前，未评分率可能偏高或偏低。

**Neutral**:
- `AGENTS.md` 需要更新（它仍写“没有构建步骤”），由 /sync 处理。
- 新增一个服务端函数，和现有 `waitlist.js` 同一种部署方式。

## Follow-up

- [ ] 做 0003：发音识别器选型和母语者标注评测集。先有评测集，再决定是否微调。
- [ ] 做 0004：剧情与角色。阿嬤的想要和需要、章节弧线、“必须知道”的钩子。
- [ ] 做 0005：学习证据与评测，怎么知道用户真的记住了。
- [ ] 请母语者审核 `ConfusionPair` 的 `changesMeaning` 标注。
- [ ] 用评测集校准 `RECOGNITION_MIN_CONFIDENCE`。
- [ ] 0003 评测集要分别测感知方向和产出方向的声调混淆，不能只用一个“声调对错”标签。
- [ ] 复核“首次录音前不提示”的决定，必要时在 `privacy.html` 之外补充提示。
- [ ] `AGENTS.md` 过时，需要用 /sync 修正“没有构建步骤”这一条。
- [ ] 项目没有 `docs/scope/`。如果要跟踪进度，建议先建立 scope 条目，再把这份 spec 链接上去。

## References

**Project sources**:
- `AGENTS.md`（台语内容母语者审核、隐私页与采集一致、没有构建步骤的过时说法）
- `PRODUCT.md`（目标用户是继承语学习者，识别方案未决）
- `docs/learning/02-chapter1-learning-loop.md`（五阶段闭环、输入无关作答契约）
- `docs/superpowers/specs/2026-12-02-app-focused-flow-design.md`（单焦点流）
- `docs/specs/0001-asset-production-roadmap.md`（相邻 spec，不重叠）
- `docs/learning/06-flow-and-narrative-research-log.md`（本次调研记录）

**Practices & standards**:
- 优雅降级：核心循环不依赖单一外部服务
- 功能开关加绞杀式迁移
- 提取练习（retrieval practice）：Adesope 等 2017 的练习测试 meta analysis（链接核对时被拦截，只按名称引用）
- 内在整合（intrinsic integration）：Habgood 与 Ainsworth 2011（链接被拦截，只按名称引用）
- 隐形评估（stealth assessment）：Shute 等 2021 的教育游戏研究（链接被拦截，只按名称引用）

**Links** (web verified only):
- Transfer of test enhanced learning: Meta analytic review and synthesis (Pan & Rickard 2018): https://psycnet.apa.org/record/2018-20773-001
- Linguistic Insecurity and Healing in the Heritage Language Classroom: A Critical Review (Burgo 2026，批判性综述，多数对象是西班牙语继承语学习者): https://www.castledown.com/journals/mle/article/download/mle.v6n1.103178/1215
- Clef omni adds audio and video input (Cloudflare 更新说明): https://developers.cloudflare.com/changelog/post/2026-10-09-clef-omni-workers-ai
- TypeSafe 模型文档（Jev 不收音频，不能微调）: https://docs.typesafe.ai/models.md
- Taiwanese/Mandarin Speech Recognition using OpenAI's Whisper (ROCLING 2023): https://aclanthology.org/2023.rocling-1.25.pdf。注意：摘要里的 50.7% 是在台语连续剧音频上，对照华语汉字字幕算出来的，论文自己也说这个指标不理想，不能当成台语识别的直接准确率。
- Flow States 常见问题（Kotler，Forbes 2014）: https://www.forbes.com/sites/stevenkotler/2014/02/09/flow-states-answers-to-the-three-most-common-questions-about-optimal-performance
- Tâi gí Ear（同类免费应用，作者是继承语学习者）: https://www.taigiear.com/
