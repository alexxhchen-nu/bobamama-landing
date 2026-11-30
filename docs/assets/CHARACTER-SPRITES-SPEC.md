# Bobamama 角色立绘与表情差分规格书（`A-07`）

> **文档状态**：Tier 1 `production`（权威角色立绘与教学情绪映射规格）
> **适用范围**：App MVP Phase 1 核心角色立绘（Bobamama 5 表情 + A-Ming 4 表情）与拓展角色锁定/解锁态（Auntie Lin & Uncle Chen 4 状态），共 **13 个跨轨规范 Sprite ID**
> **基线对齐**：`docs/assets/ART-BIBLE.md`、`PROJECT.md § Interface Contracts #1 & #4`、`app/learning/data/{placement-v1,chapter1-boba-shop,feedback-templates}.json`

---

## 1. 统一技术规格与锚点纪律

为保证对话流、定级测试（Placement）及阿嬤纠音反馈切换表情时**绝对零抖动（Zero-Jitter Swap）**，所有角色立绘必须严格遵循同一画布坐标系与线稿标准：

| 技术指标 | 强制标准 | 说明与工程约束 |
|---|---|---|
| **画布尺寸** | `768×768 px`（1:1 正方形） | 2x Retina 规格，对应前端逻辑渲染槽位 `384×384 px`（或响应式缩放） |
| **导出格式** | 透明 **WebP**（`quality: 88`）+ 透明 **PNG-24** 回退 | 背景 100% 透明（Alpha = 0），单张 WebP 体积 ≤ `90 KB` |
| **固定锚点（Pivot）** | **`[0.5, 0.85]`**（即 `x = 384 px, y = 653 px`） | 水平居中，垂直落于下胸/腰部柜台基准线；前端 CSS `transform-origin: 50% 85%` 统一对齐，切换表情绝不上下跳动 |
| **眼平线容差（Eye-Line）** | `y ∈ [261 px, 292 px]`（画布 `34%–38%`） | 同角色所有表情差分眼平线偏差 ≤ `±4 px` |
| **头身比例容差（Head Scale）** | 同角色头部宽度偏差 ≤ `±2%` | 仅变动眉眼、嘴型、腮红与手部微姿态，躯干与发髻/耳机轮廓保持稳定 |
| **描边与色板** | `3–4px`（768 画布对应 `5–6px`）圆头圆角暖棕墨线 | 轮廓使用 `#5B3F34`（`bark-deep`），内部结构线使用 `#7A5649`（`bark`），仅限 `DESIGN.md` 16 色与 `ART-BIBLE.md` 7 辅色；严禁 `#000000` / `#FFFFFF` |
| **安全留白** | 顶部距画布上沿 ≥ `40 px`（防发髻/举手裁切）；左右各 ≥ `48 px` | 确保在 Hub 柜台层与对话气泡上方均有舒适呼吸感 |

---

## 2. 规范角色外貌锚定（对齐 `ART-BIBLE.md §4`）

- **Bobamama（阿嬤）**：银灰头发盘成整洁高发髻、温暖圆框细边眼镜、带柔和叶绿与小花/珍珠刺绣的奶霜亚麻围裙（`#FFF9EC` / `#739D5B`）、内搭暖陶红/棕木色上衣、常持木质珍珠长勺。
- **A-Ming（阿明）**：暖棕蓬松短发、奶霜与叶绿配色头戴式耳机（常挂颈间或轻扶耳侧）、奶霜色拉链外套内搭柔和鼠尾草绿 T 恤、棕色斜挎包。
- **Auntie Lin（林阿姨）与 Uncle Chen（陈叔）**：锁定态已由 M1 交付 Tier 1 矢量剪影（`#EFE6DA` 柔和奶油灰底 + `#7A5649` 55% 剪影 + 锁徽章）；解锁态立绘保持同款 `768×768` 锚点 `[0.5, 0.85]`。

---

## 3. Bobamama（阿嬤）5 表情差分与教学触发映射

以下 5 个 Sprite ID 与 `placement-v1.json`、`chapter1-boba-shop.json` 及 `feedback-templates.json` **1:1 精确同步**：

| Sprite ID | 表情与姿态描述 | 定级测试触发（`placement-v1.json`） | 第 1 章剧本触发（`chapter1-boba-shop.json`） | 纠音反馈模板触发（`feedback-templates.json`） | 搭配音效（SFX） |
|---|---|---|---|---|---|
| **`spr_bobamama_warm`** | 慈祥迎宾微笑，圆框细边眼镜后笑眼弯弯，手扶木质珍珠勺或轻托茶杯，散发「回家喝茶」的松弛暖意 | `P-W1`（`Tsia̍h-pá--bē?` 破冰问候）、`P-L3`（`bān-bān-á lim` 慢喝关怀） | Turn 1 `ch1_dlg_01`（迎宾）、Turn 6 `ch1_dlg_06`（`Beh sio--ê á-sī líng--ê?` 问冷热） | `S_2to1_kept_2`、`S_1to7_kept_1`、通用兜底 `TONE_GENERIC` | `sfx_gentle_nudge`（纠音时） |
| **`spr_bobamama_listen`** | 微微前倾、单手轻扶耳畔或托腮专注倾听，眼神温柔耐心，传递「慢慢讲，阿嬤听着呢」 | `P-L1`（`Beh lim siánn?`）、`P-L2`（`Mài siunn tinn`）、`P-T1`（`má` vs `mâ` 辨调） | Turn 3 `ch1_dlg_03`（`Hó! Lí beh lim siánn?` 倾听点单） | `T5_to_flat`（第 5 声变平）、`S_4h_to_2_kept_4h`（`beh` 保留喉塞未变第 2 声） | `sfx_gentle_nudge` |
| **`spr_bobamama_encourage`** | 温暖打气微笑，微微点头并轻抬一手示范声调高低手势，强调非羞辱陪伴感（「差一点点就对了」） | `P-T2`（`hó` → `hó-lim` 变调感知）、`P-M1`（可选麦克风热身 `a-má`） | Shadow 跟读与 Roleplay 角色扮演重试引导状态 | `T2_to_T1`、`S_3to2_kept_3`、`S_8to4_kept_8`、变调兜底 `SANDHI_GENERIC` | `sfx_gentle_nudge` |
| **`spr_bobamama_proud`** | 眉开眼笑、满脸欣慰骄傲，双颊微透 `#F5A3A0` 暖晕，轻举木勺或刚摇好的珍珠奶茶表示称赞 | `P-L4`（`Tsit pue gû-ling-tê...` 高阶听力） | Turn 8 `ch1_dlg_08`（`Bān-bān-á lim! Hó-lim--bô?` 端茶关怀） | `SUCCESS_CLEAN`（`"Tsin hó! Spot on!"`） | `sfx_tone_correct` + `sfx_pearl_pop` |
| **`spr_bobamama_tease`** | 俏皮眨眼、嘴角含笑带点阿嬤式善意幽默（绝不严厉或嘲讽），用于点破「听起来像问句啦」或轻声边界小陷阱 | *(定级阶段不触发)* | 声调对立趣闻提示、轻声前保留本调边界提醒 | `T2_to_T5`（`"Ooh, that sounded like a question!"`）、`PRE_NEUTRAL_shifted`（`"Keep 'pá' falling before '--bē'!"`） | `sfx_gentle_nudge` |

---

## 4. A-Ming（阿明）4 表情差分与教学触发映射

| Sprite ID | 表情与姿态描述 | 精确 M3 触发与教学角色 | 搭配音效（SFX） |
|---|---|---|---|
| **`spr_aming_cheerful`** | 阳光亲切微笑，挂颈耳机微扬，手举珍珠奶茶热情安利，像一位熟门熟路的同龄老友 | `ch1_dlg_04`（`A-má ê tsin-tsu ling-tê tsin hó-lim--ooh!`）与 Hub 日常打招呼 | `sfx_cup_clink` / `sfx_tap_wood` |
| **`spr_aming_curious`** | 微微歪头、眼神好奇友善，单手轻触耳机或下巴，陪学习者一起观察规律 | `P-G1`（`placement-v1.json` Heritage 听懂/开口落差自评）及 Chapter 1 `Notice` 阶段声调变化发现引导 | `sfx_tap_wood` |
| **`spr_aming_shy`** | 略带腼腆微笑、轻挠后脑勺或微扶耳机，自然共情 Heritage Speaker「听得懂阿嬤说话却不好意思开口」的真实心态 | `high_gap` 定级结果共情过渡页、首次进入 `Shadow` / `Roleplay` 开口热身陪伴（对齐 `docs/learning/03-progress-and-unlock-model.md`） | `sfx_gentle_nudge` |
| **`spr_aming_celebrate`** | 双眼发亮、开心比赞或高举珍奶欢呼，与学习者一同庆祝里程碑 | Chapter 1 通关庆祝、连续复习里程碑、解锁 Auntie Lin / Uncle Chen 仪式界面 | `sfx_unlock_chime` + `sfx_cup_clink` |

---

## 5. 拓展角色锁定态与解锁态（4 Canonical IDs）

| Sprite ID | 角色 | 状态 | 清单分层与现状 | 文件路径与规格说明 |
|---|---|---|---|---|
| **`spr_auntie_locked`** | Auntie Lin（林阿姨） | 锁定态 | Tier 1 `vector_ready`（M1 已交付） | `assets/avatars/auntie-lin-locked.svg`（`256×256` 矢量，`#EFE6DA` 底 + `#7A5649` 55% 剪影 + 锁徽章） |
| **`spr_auntie_open`** | Auntie Lin（林阿姨） | 解锁态 | Tier 3 `external_required` | 计划路径 `assets/sprites/spr_auntie_open.{webp,png}`（`768×768`，锚点 `[0.5, 0.85]`，完成第 1 章 + Roleplay ≥ 70% + `T2`/`2->1`/`1->7` 达标后解锁） |
| **`spr_uncle_locked`** | Uncle Chen（陈叔） | 锁定态 | Tier 1 `vector_ready`（M1 已交付） | `assets/avatars/uncle-chen-locked.svg`（`256×256` 矢量，`#EFE6DA` 底 + `#7A5649` 55% 剪影 + 锁徽章） |
| **`spr_uncle_open`** | Uncle Chen（陈叔） | 解锁态 | Tier 3 `external_required` | 计划路径 `assets/sprites/spr_uncle_open.{webp,png}`（`768×768`，锚点 `[0.5, 0.85]`，解锁林阿姨 + ≥ 5 个技能键 EMA ≥ 0.75 + ≥ 3 次复习后解锁） |

---

## 6. 验收清单（美术交付前自检）

1. 将同角色全部表情叠加于 `768×768` 居中参考线 `[0.5, 0.85]` 上快速切换，确认眼平线、发髻/肩膀轮廓无任何跳跃。
2. 在 `#FFF8F0`（奶霜底）与 `#B98962`（木柜台底）两种背景下检查透明边缘，确认无白边杂色（Halo）。
3. 核对所有文件名与 `assets/asset-manifest.json` 的 13 个 `spr_*` ID 完全一致。
