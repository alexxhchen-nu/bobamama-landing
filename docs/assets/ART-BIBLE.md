# Bobamama 美术圣经（Art Bible & Canonical Character Sheets）

> **文档状态**：Tier 1（`production`）权威视觉规范 · 覆盖 Landing（`[一]`）与 App MVP Phase 1（`[二]`）
> **设计系统源头**：`DESIGN.md`（North Star: *"Grandma's Pearl Stall"*）
> **最后同步**：依据 `PROJECT.md § Interface Contracts #1 & #4`

---

## 1. 视觉北极星（Creative North Star）

Bobamama 的全部视觉资产只服务于一个核心意象：**"Grandma's Pearl Stall"（阿嬤的珍珠奶茶摊）**。

- **世界观定位**：一间温暖、可走入的台湾巷口阿嬤珍珠奶茶摊。满版手绘插画承载午后巷口的真实空间纵深，UI 则采用厚实圆角、树皮棕描边与硬偏移投影的「桌面道具感」（tactile counter-prop UI），让学习者觉得自己正坐在木质柜台前和阿嬤聊天，而不是在使用冷冰冰的 SaaS 表单或词典工具。
- **质感参照与边界**：借鉴 *Cats & Soup* 等治愈系手绘游戏的温馨笔触、圆润节奏与手工温度，但**严格禁止任何形式的 IP 借用**（详见 §6）。
- **3-Tier 诚实生产原则（Zero Facade Rule）**：
  - **Tier 1（`production` / `vector_ready`）**：本美术圣经、工程交付规格、手绘矢量锁定头像与边框（`assets/avatars/*.svg`）、UI 道具/声调矢量图标、PWA 图标与清单、HTML/CSS 集成钩子。
  - **Tier 2（`interim_prototype`）**：基于现有概念图经 Pillow 合规裁剪合成的 `1200×630` 过渡版社交分享图（`assets/og-bobamama.jpg`），在资产清单中明确标注 `interim_prototype`。
  - **Tier 3（`placeholder_1x` / `external_required`）**：最终 `2560×1440` 手绘全景插画（Hero、Shop Stage）、全彩角色立绘与表情差分、Hub 分层位图、第 1 章场景插画与台语母语录音。**严禁**将 `1280×720` 临时占位图强行放大冒充 2x 正式图，也严禁在 Tier 3 落地前移除页面底部的临时概念图诚实声明。

---

## 2. 权威色板与使用纪律（Canonical Palette）

### 2.1 16 个标准色值 Token（绑定 `DESIGN.md`）

| # | Token | CSS 变量 | Hex | 分类 | 适用材质、图层与无障碍角色 |
|---|---|---|---|---|---|
| 1 | `milk` | `--milk` | `#FFF8F0` | Neutral | 主页面奶霜底色、温和纸面留白 |
| 2 | `foam` | `--foam` | `#FFFCF7` | Neutral | 角色卡片、对话气泡、表单输入框填充 |
| 3 | `chalk` | `--chalk` | `#FFF9EC` | Neutral | 深木底文字、次要按钮、声调筹码、HUD 胶囊、奶茶杯身 |
| 4 | `bark` | `--bark` | `#7A5649` | Primary | 顶栏/底栏底色、3–4px 墨线主描边、按钮与头像外环 |
| 5 | `bark-deep` | `--bark-deep` | `#5B3F34` | Primary | 正文、按钮文字、键盘焦点环、前景重描边、珍珠深棕填充 |
| 6 | `ink` | `--ink` | `#3D2A22` | Primary | 暖木托盘（`.drill.wood`）上最高 AA/AAA 对比度文字 |
| 7 | `wood` | `--wood` | `#B98962` | Secondary | 木质柜台、招牌木框、声调练习木盘主色 |
| 8 | `wood-light` | `--wood-light` | `#D2A77C` | Secondary | 暖木受光高光、木柜台台面斜阳反光 |
| 9 | `leaf` | `--leaf` | `#739D5B` | Secondary | 摊位绿植与叶片主色、引文框与感谢提示描边 |
| 10 | `leaf-ink` | `--leaf-ink` | `#4C673C` | Secondary | 浅底（`#FFFCF7` / `#EAF2D9`）上 AA 级绿叶状态标签文字 |
| 11 | `leaf-light` | `--leaf-light` | `#B1D07F` | Secondary | 选中高亮、页面顶部柔和径向光晕、嫩叶受光面 |
| 12 | `leaf-pale` | `--leaf-pale` | `#EAF2D9` | Secondary | 解锁态角色头像衬底、悬停态卡片底色、引文块背景 |
| 13 | `cta` | `--cta` | `#FFEF6E` | Primary Accent（**RARE**） | 主 CTA 按钮、Hero 品牌字标、声调练习选中态筹码 |
| 14 | `blush` | `--blush` | `#F5A3A0` | Tertiary Accent（**RARE**） | 页面柔光晕、吸管暖粉、阿嬤与角色腮红微点缀 |
| 15 | `page-wash-top` | *(inline)* | `#E8F0D8` | Neutral | 页面纵向背景渐变顶部（柔和晨叶光） |
| 16 | `page-wash-bottom` | *(inline)* | `#F3E6D4` | Neutral | 页面纵向背景渐变底部（温润奶茶暖调） |

### 2.2 经批准的辅助 UI 色值（Auxiliary UI Tokens）

以下色值已在 `styles.css`、`favicon.svg` 及 `PROJECT.md` 中验证使用，**不属于** 16 个核心 Token，但允许在对应组件与锁定态资产中复用：

| Hex | 用途与出处 |
|---|---|
| `#EFE6DA` | 锁定态角色卡片与锁定态头像柔和奶油灰衬底（`styles.css`, `PROJECT.md §4`） |
| `#6A4E42` | 锁定态状态标签（`Locked`）AA 级文字色（在 `#EFE6DA` 上对比度 `6.11:1`） |
| `#8A6A5A` | 输入框占位提示色（`styles.css`） |
| `#5F4136` | 顶栏底边线与 HUD 胶囊深木边框（`styles.css`） |
| `#2D1E18` | Hero 暗木底垫、`.hero-veil` 底部压暗遮罩与字标投影（`styles.css`） |
| `#D9B38C` | 品牌图标奶茶液体填充色（`favicon.svg`） |
| `#F29AA1` | 品牌图标奶茶吸管粉色，与 `--blush`（`#F5A3A0`）同色系（`favicon.svg`） |

### 2.3 色彩纪律与无障碍底线

1. **稀有强调色法则（The Rarity Accent Rule）**：柠檬黄 `#FFEF6E` 与暖粉 `#F5A3A0` 在任一画面中合计占比 **≤ 8%**。画面 80% 以上面积须维持暖木（`#B98962` / `#D2A77C`）、奶霜（`#FFF8F0` / `#FFFCF7` / `#FFF9EC`）与柔和叶绿（`#739D5B` / `#B1D07F` / `#EAF2D9`）的温润平衡。
2. **WCAG AA 对比度底线**：正文与标签文字 ≥ `4.5:1`（浅底用 `#5B3F34` / `#4C673C`，暖木底用 `#3D2A22`，锁定态用 `#6A4E42`）；大标题（≥ 24px 粗体）≥ `3:1`。
3. **无纯黑纯白**：严禁在插画或 UI 中使用冷硬 `#000000` 或刺眼 `#FFFFFF`；所有深线归入 `#5B3F34` / `#7A5649` / `#3D2A22`，所有高光归入 `#FFF9EC` / `#FFFCF7`。

---

## 3. 线条、光影与材质规范（Ink, Lighting & Texture）

### 3.1 手绘墨线权重（Bark Ink Outlines）

- **描边色**：远景、次要物件与 UI 边框使用 `#7A5649`（`bark`）；前景角色外轮廓与视觉焦点使用 `#5B3F34`（`bark-deep`）。
- **线宽标准**：
  - 1x UI 控件与标准尺寸插画外轮廓：**3–4px** 实心圆润墨线。
  - 2x 高清画布（`2560×1440`）：外轮廓物理线宽 **6–8px**；角色内部结构线（五官、衣褶、木纹）为外轮廓的 **50%–60%**（约 `3–4px`）。
  - 矢量 SVG（`viewBox="0 0 256 256"`）：外环 `stroke-width="10"`（在 44–64px 显示尺寸下视觉等效 `2–3px`），全路径必须声明 `stroke-linecap="round"` 与 `stroke-linejoin="round"`，消除尖角。
- **笔触气质**：轻微手绘压感起伏，线条收尾圆润，呈现彩色铅笔/针管笔叠加温润水彩的绘本感。

### 3.2 光影方向与氛围

- **主光源**：台湾午后 3–4 点斜射暖阳（色温 `3200K–3800K`），主光方向自**左上方或右上方 35°** 洒入摊位。
- **室内补光**：摊位檐下挂暖黄纸灯笼或小吊灯（柔和 `#FFEF6E` 淡光晕），照亮阿嬤脸庞与木柜台台面。
- **阴影色彩**：阴影必须偏向暖棕（`#7A5649` / `#5B3F34` 低透明度）或柔和苔绿（`#4C673C` 低透明度），**严禁冷灰、深蓝或紫黑阴影**。
- **空气感细节**：红糖珍珠锅与刚摇好的热奶茶杯口允许飘散柔和半透明奶霜色（`#FFF9EC`）热气，增加生活烟火气。

### 3.3 材质与投影规范

- **暖木（柜台、托盘、木勺、招牌框）**：哑光温润木纹，低频细颗粒，边角做圆润打磨处理，避免尖锐工业直角。
- **奶霜与粉笔（墙面、亚麻围裙、对话气泡）**：轻微水彩纸纹与织物肌理，柔和不反光。
- **柔和叶绿（盆栽、巷口绿植、窗外树影）**：扁平柔和水粉笔触，低饱和度，用于衬托暖木与人物肤色。
- **UI 硬偏移投影（Tactile Elevation）**：
  - Pressable 按钮：`0 5px 0 #7A5649`（`:active` 压缩至 `0 1px 0` 并下移 `4px`）
  - 舞台/托盘面板：`0 10px 0 rgba(91, 63, 52, 0.20)`
  - 对话气泡：`0 6px 0 rgba(91, 63, 52, 0.15)`
  - 顶栏底唇：`0 3px 0 rgba(91, 63, 52, 0.25)`

---

## 4. 角色标准设定表（Canonical Character Model Sheets）

> **重要纠偏说明**：当前仓库内的两张临时概念图（`assets/bobamama-shop-hero.jpg` 与 `assets/bobamama-characters.jpg`）存在明显的角色造型漂移——例如 `characters.jpg` 漏画了阿嬤的眼镜，`hero.jpg` 将阿嬤围裙画成了粉色碎花，并将 A-Ming 画成了无耳机、穿黄 T 恤背绿双肩包的造型。自本圣经发布起，**以下设定（同步 `PROJECT.md § Interface Contracts #4`）为全项目唯一权威标准**，所有 Landing 与 App MVP 新插画及立绘必须严格执行。

### 4.1 Bobamama（阿嬤 / `grandma`）

- **角色定位**：摊位灵魂人物，慈祥、幽默、耐心，带着「慢慢讲，阿嬤帮你听」的从容气场。
- **发型**：银灰色头发盘成整洁柔和的高发髻（neat top bun），鬓角与耳侧保留少量自然碎发。
- **眼镜（强制特征）**：**必须佩戴**温暖圆框细边金属/琥珀色眼镜（解决 `characters.jpg` 漏画眼镜的漂移）。
- **服装**：
  - 外层：**奶霜色（`#FFF8F0` / `#FFF9EC`）亚麻围裙**，胸口或口袋处带有淡淡的柔和叶绿（`#739D5B`）与小珍珠花朵暗纹刺绣（解决 `hero.jpg` 粉色碎花围裙漂移）。
  - 内搭：暖陶红/树皮棕（`#7A5649` 偏暖陶色调）长袖棉麻上衣，袖口自然微卷便于舀珍珠。
- **标志道具**：温润木质长柄捞珍珠勺（wooden pearl ladle）。
- **神态与肢体**：笑眼弯弯带温和鱼尾纹、双颊微透极淡 `#F5A3A0` 暖晕，倾听学习者说话时微微前倾、手托茶杯或扶着木勺。

### 4.2 A-Ming（阿明 / `learner`）

- **角色定位**：在海外或华语环境长大、听得懂台语但开口会害羞的 Heritage Speaker 青年代表，陪伴学习者一起练习。
- **发型**：略显蓬松、自然的暖棕色短发（messy warm-brown hair）。
- **标志配饰（强制特征）**：
  - **奶霜色配柔和叶绿（`#739D5B` / `#EAF2D9`）点缀的头戴式耳机**，日常挂在颈间或轻戴耳上（解决 `hero.jpg` 缺失耳机漂移）。
  - **棕色斜挎帆布包**（brown crossbody satchel，统一替代 `hero.jpg` 绿色双肩包）。
- **服装**：舒适宽松的**奶霜色拉链外套**（cozy cream zip jacket），内搭**柔和鼠尾草绿（soft sage, `#EAF2D9`–`#B1D07F` 低饱和调）T 恤**，配深丹宁或暖灰长裤（解决 `hero.jpg` 黄色 T 恤漂移）。
- **神态**：真诚亲切，开口说台语前略带腼腆，收到阿嬤夸奖时眼睛发亮。

### 4.3 Shop Cat（店猫）

- **造型**：圆润敦实的**橘色虎斑猫**（plump sleeping orange tabby），毛色为温润暖橙带浅棕虎斑纹，与木柜台自然融合。
- **标准站位**：常蜷缩在**木质柜台右侧角落**打盹，尾巴轻搭身侧；在交互态下会偶尔竖起耳朵或微微睁眼，作为温馨环境彩蛋（`hub_shop_cat`）。

### 4.4 Auntie Lin（林阿姨 / `auntie`）

- **角色定位**：隔壁热情爱聊家常的邻家阿姨，解锁后开启「点心闲聊支线（snack-chat lane）」。
- **锁定态（Locked — Tier 1 已交付 `assets/avatars/auntie-lin-locked.svg`）**：
  - 底色 `#EFE6DA` 柔和奶油灰，外环 `#7A5649` 树皮棕。
  - `#7A5649` 55% 不透明度剪影：亲切微卷短发配侧边低发髻 + 圆领开衫领口镂空 + 左上角三点闲聊气泡微提示 + 右下角 `#FFF9EC` 锁头徽章。
- **未来解锁态设定（Future Unlocked — Tier 3）**：
  - 暖深棕微卷短发（耳侧可配小巧珍珠耳钉），柔和叶绿细格纹/小碎花针织开衫内搭奶霜上衣，手提热腾腾台式点心纸袋或小菜篮，笑容爽朗热络。

### 4.5 Uncle Chen（陈叔 / `driver`）

- **角色定位**：骑外送机车经过巷口的爽朗大叔，解锁后开启「巷口趣事与外送路线支线」。
- **锁定态（Locked — Tier 1 已交付 `assets/avatars/uncle-chen-locked.svg`）**：
  - 底色 `#EFE6DA` 柔和奶油灰，外环 `#7A5649` 树皮棕。
  - `#7A5649` 55% 不透明度剪影：圆顶半罩外送机车安全帽 + 弧形护目镜/帽檐镂空 + 宽肩拉链防风夹克 V 领 + 左上角清风/车镜动感线条微提示 + 右下角 `#FFF9EC` 锁头徽章。
- **未来解锁态设定（Future Unlocked — Tier 3）**：
  - 戴奶霜色带暖木色条纹的半罩机车安全帽（护目镜推至额前露出笑眼），穿柔和叶绿休闲防风夹克，腰间或胸前斜背小零钱包，常单手扶车把停在摊口喝茶聊天。

### 4.6 跨轨道角色资产 ID 映射（同步 `PROJECT.md §1`）

| 角色 | `data-who` | 头像/锁态 ID | MVP 立绘表情 ID（供 M2 / M3 统一调用） |
|---|---|---|---|
| Bobamama（阿嬤） | `grandma` | `bobamama-unlocked` | `spr_bobamama_warm`, `spr_bobamama_listen`, `spr_bobamama_encourage`, `spr_bobamama_proud`, `spr_bobamama_tease` |
| A-Ming（阿明） | `learner` | `aming-unlocked` | `spr_aming_cheerful`, `spr_aming_shy`, `spr_aming_curious`, `spr_aming_celebrate` |
| Auntie Lin（林阿姨） | `auntie` | `spr_auntie_locked`, `spr_auntie_open` | *(Phase 2 扩展)* |
| Uncle Chen（陈叔） | `driver` | `spr_uncle_locked`, `spr_uncle_open` | *(Phase 2 扩展)* |

---

## 5. 构图与通用安全焦区（Universal Safe Focal Zone）

Hero 背景图（`2560×1440`，16:9）通过 CSS `background: center / cover no-repeat` 同时适配桌面宽屏与手机竖屏（如 `390×844`）：

- **桌面端（16:9）**：`.hero-in` 文本与 CTA 堆叠位于左下方约 `42%` 高度 × `55%` 宽度区域，主人物宜位于中上至偏右（`x: 35%–85%, y: 12%–58%`）。
- **移动端竖屏（~9:19.5）**：`cover` 居中裁切会裁掉左右各约 `32.5%` 宽度（仅保留中间 `x: 32.5%–67.5%`），同时 `.hero-in` 覆盖底部约 `45%–48%`。
- **交集结论 — 通用安全焦区（Universal Safe Focal Zone）**：

```text
+---------------------------------------------------------------+  y = 0%
|                 (顶部 14% 屋檐 / 灯笼 / 4% ken 动画出血)        |
|                   +-----------------------+                   |  y = 14%
|  桌面左侧留白     |  UNIVERSAL SAFE FOCAL |   桌面右侧环境    |
|  (绿植/暖墙/      |         ZONE          |   (茶罐/菜单架/   |
|   巷口光线)       |   x: 34% – 66%        |    店猫/窗景)     |
|                   |   y: 14% – 52%        |                   |
|                   |  阿嬤核心人物与木柜台  |                   |
|                   +-----------------------+                   |  y = 52%
|~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~|  y = 60%
|          .hero-veil 深木渐变遮罩区（底部 40% 暗木友好）         |
|   [Bobamama 品牌字标 + 主标题 + CTA 按钮组，须低视觉噪声]       |
+---------------------------------------------------------------+  y = 100%
x=0%              x=34%                   x=66%               x=100%
```

- **硬性构图要求**：
  1. 阿嬤上半身、脸部表情与核心摇茶/舀珍珠动作**必须完整落在 `x: 34%–66%, y: 14%–52%`** 矩形内。
  2. 画面四周预留 **≥ 4% 边缘出血**，防止 `styles.css` 中 `ken` 动画（`scale(1.08) → scale(1.02)`）裁切人物或灯笼。
  3. 画面底部 40%（`y: 60%–100%`）保持深木色系、低对比细节，确保叠加 `.hero-veil` 后 `#FFEF6E` 与 `#FFF9EC` 文字保持高可读性。

---

## 6. 强制负面约束（Hard Negative Constraints）

以下 6 项为「一票否决」验收红线，任何违反均视为不合格并退回重做：

1. **零 AI 乱码文字（Zero Garbled AI Text）**：灯笼、墙面菜单板、木牌、杯身严禁出现扭曲伪汉字、残缺笔画或乱码拉丁字。插画底图上的招牌与灯笼要么留白/绘制纯几何纹样，要么由设计师后期以 `Fuzzy Bubbles` 或清晰规范的繁中手写体叠加（如单字「茶」「珍珠」）。
2. **零紫色 AI 渐变（Zero Purple AI Gradients）**：严禁出现紫蓝霓虹光、品红渐变、赛博冷光或高饱和荧光色。
3. **零玻璃拟态与 SaaS 卡片墙（Zero Glassmorphism）**：严禁半透明毛玻璃模糊卡片、细灰 1px SaaS 边框、仪表盘数据网格。
4. **零 Cats & Soup IP 侵权（Zero IP Copying）**：严禁抄袭 *Cats & Soup* 的猫咪角色形象、汤锅设施、兑换券木板隐喻或专属 UI 图标。
5. **零 1x 占位图拉伸造假（Zero Upscaled Placeholders）**：严禁将 `1280×720` 临时概念图用脚本或 AI 放大冒充 `2560×1440` 正式稿交付。
6. **零违规营销宣称**：画面与配文不得出现价格标签、教育部词典卖点、搜索量排行或虚构用户好评。

---

## 7. 插画师与 AI 辅助生产 Brief 模板

### 模板 A：人类插画师外包交付 Brief

```markdown
- **资产编号**：[如 A-01 Hero Panorama / A-03 Shop Stage]
- **目标尺寸与格式**：2560×1440 px（sRGB, 72/144 DPI），交付分层 PSD/Procreate + 导出 WebP (q82) & Progressive JPG (q85)
- **视觉基准**：严格遵循 `docs/assets/ART-BIBLE.md` 16 色板（暖木 #B98962、奶霜 #FFF8F0、柔和叶绿 #739D5B，柠檬黄 #FFEF6E 与柔粉 #F5A3A0 合计 ≤8%）
- **墨线与光影**：6–8px 圆润树皮棕描边（#7A5649 / #5B3F34，禁用纯黑），午后 35° 暖阳 + 纸灯笼补光
- **角色核对**：
  - Bobamama：银灰高发髻 + 温暖圆框细边眼镜 + 奶霜亚麻刺绣围裙 + 暖陶红上衣 + 木质珍珠勺
  - A-Ming：暖棕蓬松短发 + 奶霜绿头戴耳机 + 奶霜拉链外套 + 鼠尾草绿 T 恤 + 棕色斜挎包
  - Shop Cat：柜台右角蜷睡橘色虎斑猫
- **构图安全区**：[Hero 填 x: 34%–66%, y: 14%–52% 且底部 40% 暗木低噪；Shop Stage 填四角留白 ≥40px]
- **红线检查**：招牌/灯笼无乱码文字、无紫蓝渐变、无玻璃拟态、无第三方 IP 元素
```

### 模板 B：AI 概念起稿辅助 Prompt 骨架（仅作构图草图参考，成稿须人工重绘修线）

```text
[Positive Style Anchor]
Warm cozy hand-drawn Taiwanese picture-book illustration, soft watercolor and matte gouache texture,
rounded 3-4px warm bark-brown ink outlines (#7A5649, #5B3F34), afternoon golden hour 35-degree warm sunlight,
palette dominated by warm wood (#B98962, #D2A77C), cream milk (#FFF8F0, #FFF9EC), and muted soft leaf green (#739D5B, #EAF2D9),
subtle accents of pale lemon (#FFEF6E) and soft blush (#F5A3A0).

[Subject — Canonical Character Lock]
Grandma Bobamama behind a cozy wooden pearl milk tea counter: silver-gray hair in a neat top bun,
warm thin-rimmed round glasses, cream linen apron with subtle sage-leaf embroidery over warm terracotta blouse,
holding a wooden pearl ladle; warm gentle smile. (Optional: young man A-Ming with messy warm-brown hair,
cream-and-sage over-ear headphones around neck, cozy cream zip jacket over soft sage tee, brown crossbody satchel;
plump sleeping orange tabby cat curled on the right corner of the wooden counter.)

[Composition]
16:9 widescreen, main subject framed strictly within center-upper safe zone (x 34%-66%, y 14%-52%),
lower 40% warm dark wooden foreground with low visual clutter for typography overlay, blank wooden signage with NO text.

[Negative Prompt]
text, letters, garbled Chinese characters, pseudo-hanzi, watermarks, logos, purple gradient, neon, cyber,
cold blue shadows, pure black ink outlines, glassmorphism, glossy 3D render, anime cel shading,
pink floral apron, yellow t-shirt, green backpack, missing glasses.
```

---

## 8. v0.3 视觉方向升级：宫崎骏清新赛璐璐 × 瓷白抹茶（零黄色）

> **更新依据**：结合 v0.3 瓷白乌龙 × 抹茶翡翠（`#F6F8F7` / `#1E352B` / `#2D7352`）全站 UI 焕新与宫崎骏经典手绘动画参考图提取，正式升级插画质感标准。第 2–7 节保留为 v0.1/v0.2 兼容性与角色设定基线（`DESIGN.md` 16 色 Token 与角色强制特征不变）。

### 8.1 v0.3 宫崎骏晴空色板（零浑浊黄调）

| Token | Hex | 用途与画面角色 |
|---|---|---|
| `ghibli-sky` | `#3B93C7` | 晴空钴蓝：天空主色、清晨通透氛围、玻璃窗反光 |
| `cloud-porcelain` | `#F5F8FA` | 云朵瓷白：白云高光、墙面留白、与网页 `#F6F8F7` 无缝衔接 |
| `meadow-viridian` | `#4D9E4A` | 日光草绿：巷口绿植、窗台盆栽、鲜活自然生命力 |
| `linen-cream` | `#F4F0E4` | 亚麻米白：阿嬤围裙、衬衫、帆布包等清爽织物底色 |
| `chestnut-terracotta` | `#B35C3E` | 栗棕赤陶：发色、暖木柜台局部、红茶/珍珠暖色点缀 |
| `ink-charcoal` | `#232B30` | 深炭墨线：人物清透手绘线稿描边（替代浑浊棕糊边） |
| `oolong-deep` | `#1E352B` | 深乌龙绿：UI 顶栏与深色前景锚点 |
| `matcha-jade` | `#2D7352` | 抹茶翡翠：UI 主 CTA 与品牌青瓷磁砖主色 |

### 8.2 v0.3 画风核心准则（赛璐璐人物 + 通透水粉背景）

1. **人物渲染（Hand-Drawn Anime Cel Shading）**：清晰干净的深炭色细墨线、柔和两段式赛璐璐明暗、自然灵动的神情与比例、简练的日常棉麻穿搭，告别模糊油腻的写实水彩人物。
2. **背景渲染（Luminous Gouache Background）**：高通透度手绘水粉背景——大片晴朗蓝天、蓬松白云、鲜亮绿植与清爽台北清晨日光，严禁浑浊昏黄/复古泛黄/暗褐滤镜。
3. **角色强制锁（延续 §4）**：
   - **Bobamama（阿嬤）**：银灰高发髻 + 圆框细边眼镜 + 亚麻米白围裙（袖口微卷）+ 手持木质珍珠勺，笑容亲切从容。
   - **A-Ming（阿明）**：暖棕微蓬短发 + 颈挂鼠尾草绿配米白头戴耳机 + 清爽亚麻/浅格纹或米白外套 + 棕色斜挎帆布包。
   - **Shop Cat（店猫）**：圆润橘白虎斑猫，蜷在柜台右侧打盹。
4. **第一人称视角（First-Person POV，核心沉浸法则）**：Bobamama 全站与全部章节插画统一采用**第一人称视角**——学习者本人就坐在木柜台前，阿嬤、林阿姨、陈叔等 NPC 直接面向镜头微笑互动，**首页主图与章节主场景不再画第三人称旁观者（如左侧阿明）抢夺视觉焦点**。
5. **首屏构图纪律**：16:9 宽屏，阿嬤作为唯一人物主角落在中右安全焦区（`x: 42%–78%, y: 14%–68%`），左半边留通透晨光墙面与晴空白云给首页标题，底部 30%–35% 保持低干扰浅木柜台前景（右角蜷睡橘白店猫），招牌与杯身**零文字乱码**。

### 8.3 v0.3 宫崎骏风首页主图 Prompt 基准

```text
Classic Japanese hand-drawn animated film still (Studio Ghibli inspired aesthetic, crisp cel-shaded characters with clean fine dark charcoal ink outlines, paired with luminous hand-painted gouache backgrounds).
Scene: A bright, breezy Taipei neighborhood pearl milk tea stall in crisp morning sunlight under a vivid cerulean blue sky (#3B93C7) with fluffy porcelain-white clouds (#F5F8FA) and lush sunlit green potted ferns (#4D9E4A).
Characters (strictly consistent): Behind a clean pale-wood and celadon-green tiled counter stands a warm, smiling Taiwanese grandmother with a neat silver hair bun, thin round wire glasses, a crisp linen cream apron (#F4F0E4) over a muted sage blouse, gently scooping dark tapioca pearls with a wooden ladle. Across the counter sits a friendly young Taiwanese-American learner with slightly messy warm-brown hair, sage-and-cream over-ear headphones resting around their neck, a crisp cream overshirt, and a brown canvas crossbody satchel, chatting happily. A plump sleeping orange-and-white tabby cat naps peacefully on the right corner of the counter.
Composition: 16:9 widescreen cinematic framing. Main subjects centered-to-right within the safe focal zone (x 38%-72%, y 16%-56%), leaving airy porcelain-white morning light and calm sky/wall breathing room on the left and a clean low-clutter wooden counter foreground along the bottom 35% for web hero typography.
Color & Lighting: Fresh morning daylight, cool-neutral porcelain white, cerulean sky blue, sunlit viridian green, celadon matcha tiles, light natural wood, crisp chestnut accents. ZERO yellow sepia tint, ZERO muddy amber/orange glow, ZERO dark shadows, ZERO text, ZERO letters, ZERO watermarks, ZERO 3D render.
```
