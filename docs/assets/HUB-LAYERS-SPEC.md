# Bobamama App Hub 分层场景与第 1 章插图规格书（`A-06` & `A-08`）

> **文档状态**：Tier 1 `production`（权威美术与工程对接规格）
> **适用范围**：App MVP Phase 1 主界面店铺场景（Hub 5-Layer Architecture，`A-06`）与第 1 章开场叙事插图（Chapter 1 Scene Illustration，`A-08`）
> **基线对齐**：`DESIGN.md`（"Grandma's Pearl Stall" 16 色板）、`docs/assets/ART-BIBLE.md`（角色统一外貌与描边规则）、`app/learning/data/chapter1-boba-shop.json`（第 1 章剧本与 Hub 入口契约）

---

## 1. 设计目标与画风约束

1. **视觉基调**：延续落地页「阿嬤的珍奶铺（Grandma's Pearl Stall）」手绘温馨绘本风——午后台湾巷弄斜阳（`35°` 暖光，`3200K–3800K`）、温润原木（`#B98962` / `#D2A77C`）、奶霜留白（`#FFF8F0` / `#FFF9EC`）与柔和叶绿（`#739D5B` / `#EAF2D9`）。
2. **色彩配比**：≥ 80% 暖木、奶霜与柔和叶绿；高明度点缀色 `#FFEF6E`（灯笼微光 / 焦点高亮）与 `#F5A3A0`（腮红 / 吸管暖粉）合计占比 ≤ 8%。严禁纯黑 `#000000`、纯白 `#FFFFFF` 及紫色 AI 渐变。
3. **描边规范**：统一使用圆头圆角暖棕墨线（`#7A5649` 内部结构线、`#5B3F34` 前景重描边），1x 逻辑像素 `3–4px`（2x 输出 `6–8px`）。
4. **文字安全铁律**：画面中的招牌、木质菜单牌、灯笼、茶罐标签均保持**干净无字或纯图案留白**，严禁生成任何乱码文字；所有 UI 文案均由前端 DOM / SVG 叠加渲染。

---

## 2. 画布尺寸、安全区与出血规范（`A-06`）

### 2.1 多端画布与移动端安全中心

| 规格项 | 桌面端横屏主画布（16:9） | 移动端竖屏裁切容器（9:16） | 通用安全中心区（Safe Center） |
|---|---|---|---|
| **逻辑 / 交付分辨率** | `1920×1080 px` | `1080×1920 px`（上下延展天空与木地板） | `1080×1080 px`（居中正方形安全区） |
| **水平边界（px / %）** | `x: 0–1920 px`（`0%–100%`） | 居中视口取 `1080 px` 宽 | `x: 420–1500 px`（`21.875%–78.125%`） |
| **垂直边界（px / %）** | `y: 0–1080 px`（`0%–100%`） | 上下各保留 `12%` HUD / 底部导航留白 | `y: 0–1080 px`（核心交互集中在 `y: 162–918 px`，即 `15%–85%`） |
| **图层出血（Bleed）** | 四周额外预留 `4px` 出血边（防缩放锯齿与视差露白） | 四周额外预留 `4px` 出血边 | 角色与可点击热区距安全区边缘 ≥ `32px` |

### 2.2 交付文件格式与体积预算

- **透明分层图层（`L1`–`L4`）**：导出为 **无损/高质透明 WebP**（`quality: 88`，Alpha 通道完整），并附 **透明 PNG-24** 回退图。
- **不透明底层（`L0`）**：导出为 **WebP**（`quality: 85`）+ **Progressive JPG**（`quality: 85`）回退。
- **单图层体积预算**：`L0` ≤ `260 KB`，`L1`–`L4` 单层 ≤ `180 KB`，整套 Hub 首屏加载总计 ≤ `850 KB`（WebP）。
- **状态诚实标记**：所有 Hub 分层光栅原画在 `assets/asset-manifest.json` 中标记为 `tier: 3, status: "external_required"`，等待手绘原画师交付后替换。

---

## 3. 五层 Z-Index 场景架构（`L0`–`L4`）

Hub 场景采用 5 层独立渲染栈，支持轻微视差（Parallax ±`6px`）、角色表情实时切换及热区独立高亮：

| 层级 | `z-index` | 图层名称 | 文件路径规划 | 构图内容与视觉职责 | 动效 / 交互说明 |
|---|---|---|---|---|---|
| **`L0`** | `10` | 背景天空与台湾巷弄远景（Sky & Alley Backdrop） | `assets/hub/hub-l0-sky-alley.{webp,jpg}` | 午后暖阳天空渐变（`#E8F0D8` → `#F3E6D4`）、台湾老屋瓦檐、远处柔焦绿植与暖黄纸灯笼光晕（`#FFEF6E` 低不透明度） | 轻微光晕呼吸动画；移动端可向上延展天空 |
| **`L1`** | `20` | 店铺墙面、木架与菜单牌（Shop Wall, Shelves & Menu Board） | `assets/hub/hub-l1-shop-wall.{webp,png}` | 奶霜墙面（`#FFF8F0`）、木质茶叶罐层架、悬挂式手写风格木框菜单牌（无乱码文字，承载 `hub_menu_board` 热区） | 点击菜单牌触发木牌轻晃动画 + `sfx_tap_wood` |
| **`L2`** | `30` | 主木质柜台（Wooden Counter） | `assets/hub/hub-l2-counter.{webp,png}` | 温暖原木主柜台（`#B98962` / `#D2A77C`）、台面斜阳反光、复古收银机轮廓（右侧），承载 `hub_counter` 热区；顶部台面沿作为角色立绘遮罩线 | `y = 660 px`（`61.1%`）为台面基准线，遮挡阿嬤腰部以下 |
| **`L3`** | `40` | 角色站位锚点 + 柜台可点击物件（Character Slots & Clickable Props） | 角色：`assets/sprites/spr_*.{webp,png}`；物件：`assets/hub/hub-l3-props.{webp,png}` | 1) **Bobamama 站位槽**：居中偏右（锚点 `[0.5, 0.85]` 落于 `x=56%, y=64%` 柜台后）；2) **A-Ming 站位槽**：左侧高脚木凳（锚点落于 `x=30%, y=72%`）；3) **黑糖珍珠锅**（`hub_boba_pot`，台面偏左）；4) **橘白店猫**（`hub_shop_cat`，台面右角蜷睡） | 角色表情实时热替换不抖动；珍珠锅与店猫具备独立 hover/focus 暖黄柔光描边 |
| **`L4`** | `50` | 前景氛围蒸气、绿植与 HUD 叠层（Ambient Steam, Plants & HUD） | `assets/hub/hub-l4-ambient.{webp,png}` + DOM HUD | 珍珠锅袅袅奶霜蒸气（`#FFF9EC` 半透明飘动）、画面边缘柔和盆栽前景叶（`#739D5B`）、顶部 HUD 胶囊（珍珠计数 `icon-pearl.svg`、音量开关 `icon-audio.svg`、角色抽屉） | `pointer-events: none`（仅 HUD 按钮可点），不遮挡 4 个核心热区 |

> **层次穿插备注**：在 DOM / Canvas 实际挂载时，`spr_bobamama_*`（站于柜台后）渲染在 `L1` 与 `L2` 之间（`z-index: 25`），而柜台台面物件（`hub_boba_pot`、`hub_shop_cat`）与前景坐姿 `spr_aming_*` 渲染在 `L2` 之上（`z-index: 40`），确保自然的空间前后遮挡关系。

---

## 4. 四个规范可点击热区（Canonical Clickable Hotspots）

以下 4 个热区 ID 与 `PROJECT.md` 跨轨契约及 `app/learning/data/chapter1-boba-shop.json` **100% 逐字对齐**，所有热区均完整落于 `1080×1080` 移动端安全中心（`x ∈ [0.21875, 0.78125]`）内，并满足触控目标 ≥ `48×48 dp` 无障碍标准：

| Canonical ID | 中文名称 | 归一化包围盒（`1920×1080`：`[x, y, w, h]`） | 像素坐标（`1920×1080`） | 无障碍标签（`aria-label`） | 交互音效（SFX） | App MVP 路由与学习功能 |
|---|---|---|---|---|---|---|
| **`hub_counter`** | 主木质柜台（阿嬤摊位） | `[0.38, 0.56, 0.26, 0.24]` | `x: 730, y: 605, w: 499, h: 259` | `"Bobamama's counter — Start Chapter 1: First Cup at Bobamama's Stall"` | `sfx_tap_wood` → `sfx_cup_clink` | 进入 **Chapter 1**（对应 `chapter1-boba-shop.json` `"hubEntryLayer": "hub_counter"`） |
| **`hub_menu_board`** | 悬挂木质菜单牌 | `[0.25, 0.17, 0.18, 0.24]` | `x: 480, y: 184, w: 346, h: 259` | `"Wooden menu board — Open Vocabulary & Tone Sandhi Reference"` | `sfx_tap_wood` | 打开 **词汇与 7 声调/变调速查表**（展示 `icon-tone-{1,2,3,4,5,7,8}.svg` 与 `voc_*` 核心词） |
| **`hub_boba_pot`** | 黑糖珍珠慢炖锅 | `[0.26, 0.57, 0.11, 0.16]` | `x: 499, y: 616, w: 211, h: 173` | `"Simmering boba pot — Start Daily Tone Review & Backflow Drill"` | `sfx_pearl_pop` | 进入 **每日错调回流 / Leitner SRS 复习**（对应 `chapter1-boba-shop.json` `"hubReviewLayer": "hub_boba_pot"`） |
| **`hub_shop_cat`** | 柜台右角橘白店猫 | `[0.65, 0.56, 0.11, 0.15]` | `x: 1248, y: 605, w: 211, h: 162` | `"Sleeping orange tabby shop cat — Tap for a cozy surprise"` | `sfx_tap_wood` / `sfx_pearl_pop` | **氛围惊喜彩蛋**：店猫抖动耳朵、冒出小爱心/呼噜气泡，零学习压力的温馨陪伴 |

---

## 5. 第 1 章开场场景插图创作简报（`A-08`）

本插图作为 Chapter 1（`"First Cup at Bobamama's Stall"` / `第 1 章：阿嬤的珍奶鋪・第一杯`）开场叙事主画面，与 `app/learning/data/chapter1-boba-shop.json`（第 1–4 轮对话）及 `docs/assets/ART-BIBLE.md` 角色设定 **1:1 严格对齐**。

### 5.1 技术规格

- **画布尺寸**：`1600×900 px`（严格 `16:9` 比例），2x 视网膜友好。
- **交付格式**：`assets/scenes/ch1-boba-shop-opening.webp`（`quality: 86`，≤ `240 KB`）+ `assets/scenes/ch1-boba-shop-opening.jpg`（Progressive JPG，`quality: 85`）回退。
- **清单状态**：`tier: 3, status: "external_required"`（注册于 `assets/asset-manifest.json`，ID：`scene_ch1_opening`）。

### 5.2 叙事定格与构图要素（同步 `chapter1-boba-shop.json`）

- **剧本场景原文（`setting`）**：
  > `"Afternoon sunlight at Bobamama's wooden boba counter; A-Ming is sitting nearby sipping tea, shop cat dozing by the register."`
- **对应对话节拍**：捕捉 Turn 1 阿嬤热情招呼（`Ji̍p-lâi tsē! Tsia̍h-pá--bē?`）到 Turn 4 阿明端杯安利（`A-má ê tsin-tsu ling-tê tsin hó-lim--ooh!`）之间的温暖瞬间：
  1. **中右主视觉 — Bobamama（阿嬤）**：站立于暖木柜台后方，**银灰高发髻**、**温暖圆框细边眼镜**、**带柔和叶绿/珍珠刺绣的奶霜亚麻围裙**内搭暖陶红/棕木上衣，手握**木质珍珠长勺**微微倾身微笑迎客（对齐 `ART-BIBLE.md §4.1`）。
  2. **左中景 — A-Ming（阿明）**：坐在柜台旁木质高脚凳上，**暖棕蓬松短发**、**奶霜与叶绿配色的头戴耳机挂在颈间**、**奶霜色拉链外套**内搭柔和鼠尾草绿 T 恤，**棕色斜挎包**靠放在凳旁，手捧刚做好的珍珠奶茶开心品尝（对齐 `ART-BIBLE.md §4.2`）。
  3. **右角台面 — Shop Cat（店猫）**：圆润的**橘白条纹店猫**蜷缩在右侧复古收银机旁的木台面上安稳打盹（对齐 `ART-BIBLE.md §4.3`）。
  4. **下方 28% 对话气泡留白区（`y: 648–900 px`）**：台面近景保持简洁低噪的温润木纹（`#B98962` / `#D2A77C`），不放杂乱小物件，确保 App 底部对话气泡与 Tâi-lô 声调卡片叠加时拥有极佳可读性。
  5. **光影与负向约束**：午后斜阳从左侧窗檐洒入，在台面与茶杯上形成 `#FFF9EC` 柔和光斑；画面中绝不出现任何不可读文字、现代冷白荧光灯或紫色霓虹。
