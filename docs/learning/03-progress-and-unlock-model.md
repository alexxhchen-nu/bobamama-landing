# 最小进度模型、错调回流与角色解锁规范（`LD-08` – `LD-10`）

> **对应引擎**：[`app/learning/engine/progress.mjs`](../../app/learning/engine/progress.mjs)、[`app/learning/index.mjs`](../../app/learning/index.mjs)
> **产品原则**：遵循 `PRODUCT.md` 的 *Shop before systems*——解锁来自真实的开口与声调掌握，而非无意义刷分；数据结构完全 JSON 可序列化，可直接存入 `localStorage` 或无缝迁移至后端数据库。

---

## 1. 最小 `LearnerProfile` 数据结构（`LD-08`）

由 `createLearnerProfile(learnerId, placementResult?)` 初始化，包含 7 个本调键（`T1, T2, T3, T4, T5, T7, T8`）与 10 个变调/边界键（`1->7, 7->3, 3->2, 2->1, 5->7, 4p->8, 4h->2, 8p->4, 8h->3, pre-neutral`）：

```json
{
  "schemaVersion": "1.0.0",
  "learnerId": "local_user_1",
  "placement": {
    "tier": "T3",
    "tierName": "home_ear",
    "listeningScore": 80,
    "gapProfile": "high_gap",
    "accentPreference": "general",
    "scaffolding": {
      "audioSpeed": 1.0,
      "showTailoByDefault": false,
      "showSandhiArrows": true,
      "showHanziByDefault": false,
      "showToneContours": false,
      "entryStage": "notice"
    }
  },
  "toneStats": {
    "T2": { "attempts": 4, "correct": 3, "emaAccuracy": 0.7285, "streak": 2, "lastMissedAt": null }
  },
  "sandhiStats": {
    "2->1": { "attempts": 3, "correct": 2, "emaAccuracy": 0.685, "streak": 1, "lastMissedAt": "2026-11-30T03:00:00.000Z" }
  },
  "reviewQueue": [
    {
      "itemId": "voc_maisiunntinn",
      "targetKey": "3->2",
      "box": 1,
      "dueAt": "2026-11-30T03:10:00.000Z",
      "priority": 0.85,
      "missCount": 2
    }
  ],
  "sessionBackflow": {
    "turnIndex": 4,
    "queue": [],
    "retryCounts": {}
  },
  "reviewSessionsCompleted": 0,
  "chapters": {
    "ch1": { "status": "completed", "bestRoleplayAccuracy": 0.85, "completedAt": "2026-11-30T03:10:00.000Z" }
  },
  "unlocks": {
    "grandma": { "unlocked": true, "reason": "starter", "unlockedAt": null },
    "learner": { "unlocked": true, "reason": "starter", "unlockedAt": null },
    "auntie": { "unlocked": true, "reason": "ch1_mastery", "unlockedAt": "2026-11-30T03:10:00.000Z" },
    "driver": { "unlocked": false, "reason": "locked", "unlockedAt": null }
  }
}
```

### 1.1 EMA 掌握度更新公式

- 初始先验（Prior）：`EMA_PRIOR = 0.5`
- 平滑系数：`EMA_ALPHA = 0.3`
- 每次作答更新（`outcome ∈ {0, 1}`）：
  $$\text{emaAccuracy}_t = 0.3 \times \text{outcome} + 0.7 \times \text{emaAccuracy}_{t-1}$$
- 特性：既能快速反映学习者最近几次开口的真实进步（连续 2 次全对即从 `0.50` 升至 `0.755`），又不会因偶发一次失误清零全部积累。

---

## 2. 错调回流与 5 盒 Leitner 间隔复习（`LD-09`）

### 2.1 课内即时回流（Intra-Session Backflow）

- **触发**：任意音节/词组作答错误（`isCorrect === false`）时，将 `(itemId, targetKey)` 推入 `sessionBackflow.queue`，设置 `availableAtTurn = turnIndex + 2`（**2 轮冷却期**，避免连续重复同一题造成挫败感）。
- **清出**：只要后续重练 **1 次准确通过**，立即移出课内回流队列。
- **防卡死上限**：同一 `(itemId, targetKey)` 单次课程最多回流重练 **2 次**（`BACKFLOW_MAX_RETRIES = 2`），超过后不再阻塞主线，转交课后复习队列巩固。

### 2.2 跨会话 5 盒 Leitner SRS（Inter-Session Review Queue）

| Box | 复习间隔 | 毫秒常量 |
|---|---|---|
| Box 1 | 10 分钟（或下次打开 App） | `600,000` |
| Box 2 | 1 天 | `86,400,000` |
| Box 3 | 3 天 | `259,200,000` |
| Box 4 | 7 天 | `604,800,000` |
| Box 5 | 21 天 | `1,814,400,000` |

- **答错降级**：立即降至 `Box 1`，`missCount += 1`，`dueAt = now + 10 min`。
- **答对升级**：若该词已在 `reviewQueue` 中，则 `box = min(box + 1, 5)` 并按新 Box 重算 `dueAt`。
- **优先级排序公式**：
  $$\text{priority} = (1 - \text{emaAccuracy}) + 0.15 \times \min(\text{missCount}, 3)$$
- **拉取策略**：`getDueReviews(profile, { limit = 5, nowIso })` 过滤 `dueAt <= nowIso`，按 `priority DESC`（同分按 `dueAt ASC`）返回最弱的前 3–5 项，接入主界面的 `hub_boba_pot`（每日错调回流练习）与第 1 章 Stage 5 Review。

---

## 3. 确定性角色解锁规则（`LD-10`）

由 `evaluateUnlocks(profile, nowIso)` 确定性计算，无随机或数值肝度门槛：

| 角色 | 内部 ID | 初始状态 | 确定性解锁条件 | 解锁后店铺叙事 |
|---|---|---|---|---|
| **Bobamama（阿嬤）** | `grandma` | `unlocked: true` (`starter`) | 默认开放 | 坐镇珍奶柜台，主持定级与第 1 章 |
| **A-Ming** | `learner` | `unlocked: true` (`starter`) | 默认开放 | 同龄 Heritage 伙伴，第 1 章插话分享声调心得 |
| **Auntie Lin（林阿姨）** | `auntie` | `unlocked: false` | **第 1 章完成**（`ch1.status === 'completed'`）**且** `ch1.bestRoleplayAccuracy >= 0.70` **且** 核心 3 项（`T2`, `2->1`, `1->7`）均满足 `attempts >= 2` 且 `emaAccuracy >= 0.65` | 开启「林阿姨的点心巷」（第 2 章：小吃、寒暄） |
| **Uncle Chen（陈叔）** | `driver` | `unlocked: false` | **林阿姨已解锁** **且**（第 2 章完成 **或** 跨 `toneStats` + `sandhiStats` 至少 **5 个不同键**达到 `attempts >= 1 && emaAccuracy >= 0.75` 且 `reviewSessionsCompleted >= 3`） | 开启「陈叔的外送机车」（第 3 章：指路、天气、家常跑腿） |

---

## 4. 跨轨道素材 ID 契约总表（对齐 `PROJECT.md § Interface Contracts #1`）

以下所有 ID 在 `app/learning/data/*.json`、`app/learning/engine/*.mjs`、`docs/assets/*.md` 与 `assets/asset-manifest.json` 间严格逐字一致：

| 素材分类 | 规范 ID 列表 | 数量 |
|---|---|---|
| **Bobamama 立绘表情** | `spr_bobamama_warm`, `spr_bobamama_listen`, `spr_bobamama_encourage`, `spr_bobamama_proud`, `spr_bobamama_tease` | 5 |
| **A-Ming 立绘表情** | `spr_aming_cheerful`, `spr_aming_shy`, `spr_aming_curious`, `spr_aming_celebrate` | 4 |
| **角色头像 / 锁定态** | `spr_auntie_locked`, `spr_auntie_open`, `spr_uncle_locked`, `spr_uncle_open` | 4 |
| **主界面可点击图层** | `hub_counter`（进入第 1 章）, `hub_menu_board`（词汇/声调总览）, `hub_boba_pot`（每日回流复习）, `hub_shop_cat`（轻互动彩蛋） | 4 |
| **定级音频** | `aud_place_welcome`, `aud_place_l1`, `aud_place_l2`, `aud_place_l3`, `aud_place_l4`, `aud_place_t1_a`, `aud_place_t1_b`, `aud_place_t2_a`, `aud_place_t2_b` | 9 |
| **第 1 章对话音频** | `aud_ch1_dlg_01` – `aud_ch1_dlg_09` | 9 |
| **单字本调音频** | `aud_tone_1`, `aud_tone_2`, `aud_tone_3`, `aud_tone_4`, `aud_tone_5`, `aud_tone_7`, `aud_tone_8` | 7 |
| **第 1 章核心词音频** | `aud_ch1_voc_ama`, `aud_ch1_voc_tsiahpabe`, `aud_ch1_voc_behlim`, `aud_ch1_voc_tsitpue`, `aud_ch1_voc_lingte`, `aud_ch1_voc_maisiunntinn`, `aud_ch1_voc_tosia`, `aud_ch1_voc_holim` | 8 |
| **轻交互音效（SFX）** | `sfx_tap_wood`, `sfx_pearl_pop`, `sfx_cup_clink`, `sfx_tone_correct`, `sfx_gentle_nudge`, `sfx_unlock_chime` | 6 |
