# Bobamama 范围清单

> 这份文件由 /architect 在没有 `/scope` skill 的情况下建立，格式是按 /architect 的约定写的最小版本。以后运行 `/scope` 可能会重排格式。项目没有记录默认工作等级（Workflow tier），所以下面的收尾步骤是按“需要验证和测试”写的，不需要可以删掉。

## 一眼看全

| 功能 | 状态 | Spec |
|---|---|---|
| 学习循环的结构 | in-progress | [0002](../specs/0002-learning-loop-structure.md) |
| 发音识别器选型和评测集 | planned, needs a decision | 来自 spec 0002 |
| 剧情与角色 | planned, needs a decision | 来自 spec 0002 |
| 学习证据与评测 | planned, needs a decision | 来自 spec 0002 |

## 学习循环的结构 · in-progress

意图：用户在故事里完成理解和开口，故事不被打断。识别器不可用或拿不准时降级成选择题，不错怪说对的人。到期要复习的词回到后面章节里，成为剧情节拍。
Done when: 0002 的 AC-1 到 AC-10 全部通过，功能开关打开。
Spec: [0002](../specs/0002-learning-loop-structure.md)

- [x] Design it (spec)
- [ ] Build it: /develop 学习循环的结构
  - [ ] 引擎和数据：作答对象扩展、第 1 章 `ConfusionPair`，满足 AC-1, AC-3, AC-4, AC-10
  - [ ] 服务端函数和开口路径：`/api/recognize`、超时降级、“啊？”规则，满足 AC-1, AC-2, AC-3, AC-7
  - [ ] 旁边日志和小本子：`LogEntry`、状态迁移、珍珠锅页区块，满足 AC-4, AC-5, AC-9
  - [ ] 剧情节拍：第 2、3 章的 `StoryBeat`，上限 2，满足 AC-6
  - [ ] 隐私页和功能开关：`privacy.html` 更新、端到端冒烟，满足 AC-8 和全部 AC
- [ ] Verify it: /check verify 学习循环的结构
- [ ] Test it: /test 学习循环的结构

## 发音识别器选型和评测集 · planned · needs a decision

来自 spec 0002。先建立母语者标注的评测集，再决定识别方案和是否微调。需要先回答：怎么把识别结果变成声调（现成识别器多数只返回文字）。
Done when: 一份 spec 选定识别方案，并给出评测集和校准后的置信度阈值。

- [ ] Design it (spec)

## 剧情与角色 · planned · needs a decision

来自 spec 0002。阿嬤的想要和需要、章节弧线、“必须知道”的钩子。
Done when: 一份 spec 写明角色弧线和各章节的叙事结构。

- [ ] Design it (spec)

## 学习证据与评测 · planned · needs a decision

来自 spec 0002。怎么知道沉浸在故事里的用户真的在回忆和编码。
Done when: 一份 spec 写明评估信号、埋点和最小评测流程。

- [ ] Design it (spec)
