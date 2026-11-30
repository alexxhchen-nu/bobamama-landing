# Bobamama 落地页正式版素材规格与替换指南（Landing Assets Spec）

> **文档状态**：Tier 1（`production`）工程交付规格 · 对应原始需求 **`[一]`（`A-01`..`A-04`）**
> **关联美术规范**：[`docs/assets/ART-BIBLE.md`](ART-BIBLE.md)
> **目标页面**：`index.html`、`styles.css`

---

## 1. 资产总览与诚实状态分级（Tier 1 / 2 / 3）

本清单遵循全项目 **3-Tier 诚实生产原则**：绝不将现有 `1280×720` 占位图强行拉伸冒充 `2560×1440` 正式稿；在 Tier 3 手绘正式插画落地前，必须完整保留 `index.html` 页脚的临时概念图提示（`"Design prototype. Shop art is temporary concept art; final illustrations TBD."`）。

| 编号 | 资产名称 | 目标生产路径 | 目标规格 | M1 当前仓库状态 | M1 分级 |
|---|---|---|---|---|---|
| `A-01` | 主视觉店铺全景图（Hero） | `assets/bobamama-shop-hero@2x.webp` + `.jpg`（可选 `assets/bobamama-shop-hero-mobile.webp`） | `2560×1440`（16:9），WebP ≤350 KB / JPG ≤450 KB | 沿用 `assets/bobamama-shop-hero.jpg`（`1280×720`）+ CSS `image-set()` 钩子就绪 | Tier 3（`placeholder_1x`） |
| `A-02` | 社交分享图（OG Image） | `assets/og-bobamama.jpg` | `1200×630`（1.91:1），渐进式 sRGB JPG ≤250 KB | 已由 Pillow 严格降采样裁剪合成（`1200×630`），已接入 OG & Twitter Meta | Tier 2（`interim_prototype`） |
| `A-03` | 店铺舞台与角色群像（Shop Stage） | `assets/bobamama-characters@2x.webp` + `.jpg` | `2560×1440`（16:9），WebP ≤350 KB / JPG ≤450 KB | 沿用 `assets/bobamama-characters.jpg`（`1280×720`）+ `<picture>` 钩子就绪 | Tier 3（`placeholder_1x`） |
| `A-04` | 落地页 4 位角色头像 / 徽章 | `assets/avatars/{auntie-lin,uncle-chen}-locked.svg`、`avatar-frame.svg`；未来 `{bobamama,aming,auntie-lin,uncle-chen}-unlocked.webp/.png` | `256×256`（2x 矢量/位图），页面显示 `44×44`（移动端 `38×38`） | 锁定态 SVG 与通用边框生产就绪并接入 `.cast-btn`；全彩头像待 Tier 3 交付 | Tier 1（`vector_ready`）+ Tier 3 彩图 |

---

## 2. `A-01` 主视觉店铺全景图（Hero Panorama）

### 2.1 工程交付规格

- **主用文件**：`assets/bobamama-shop-hero@2x.webp`（有损质量 `q82`，体积上限 **≤ 350 KB**）
- **回退文件**：`assets/bobamama-shop-hero@2x.jpg`（渐进式 sRGB JPEG，质量 `q85`，体积上限 **≤ 450 KB**）
- **画布尺寸**：`2560×1440`（16:9，2x Retina）
- **可选移动端竖屏专版**：`assets/bobamama-shop-hero-mobile.webp`（`1080×1920`，9:16，≤ 220 KB）——若暂不单独绘制竖屏专版，横屏主图必须严格满足下方通用安全焦区。

### 2.2 移动端竖屏构图安全区与动画出血

- **通用安全焦区（Universal Safe Focal Zone）**：**`x: 34%–66%, y: 14%–52%`**（在 `2560×1440` 画布上对应像素矩形 **`x: 870–1690 px, y: 202–749 px`**）。
  - 原因：桌面端左下角约 42% 高度被 `.hero-in` 文案占据；移动端（如 `390×844`）在 `background-size: cover; background-position: center` 下仅保留水平中央约 35% 宽度且底部 48% 被 `.hero-in` 覆盖。
- **主体排布**：阿嬤（银灰高发髻 + 圆框细边眼镜 + 奶霜刺绣围裙 + 木质珍珠勺）站于木柜台后方摇茶/舀珍珠，头部与核心动作完整落于 `x: 34%–66%, y: 14%–52%` 内。
- **底部遮罩友好区**：底部 40%（`y > 864 px`）保持暖暗木前景与低视觉噪声，供 `.hero-veil`（底部 `rgba(45,30,24,.78)`）与 `#FFEF6E` / `#FFF9EC` 文字叠加。
- **`ken` 动画出血**：`styles.css` 默认执行 `scale(1.08) → scale(1.02)` 缓慢缩放（`prefers-reduced-motion: reduce` 下静止为 `scale(1.02)`），画布四周预留 **≥ 4%** 边缘出血，避免灯笼或人物被裁切。
- **红线约束**：招牌、灯笼与菜单板严禁出现任何 AI 乱码文字（详见 `ART-BIBLE.md §6`）。

---

## 3. `A-02` 社交分享图（OG Image）与域名上线检查表

### 3.1 工程交付规格

- **目标文件**：`assets/og-bobamama.jpg`
- **画布尺寸**：**`1200×630`**（宽高比 `1.91:1`，兼容 Facebook、X/Twitter `summary_large_image`、LINE、Discord、Slack、iMessage）
- **文件格式与体积**：sRGB 渐进式 JPEG（`progressive=True`），文件大小 **≤ 250 KB**。
- **版面安全区**：四周保留 **`60px`** 外安全边距（内安全框 `1080×510`，即 `x: 60..1140, y: 60..570`），防止社交平台圆角裁切文字。
- **视觉层级**：
  - 底部与左侧叠加暖暗木渐变遮罩（对齐 `.hero-veil` 色值 `#5B3F34` → `#2D1E18`）；
  - 左上角暖木奶茶杯徽章胶囊（对齐 `favicon.svg` 配色）；
  - 左下方呈现柠檬黄 `#FFEF6E` 品牌字标 **「Bobamama」**（`Fuzzy Bubbles Bold`）+ 奶霜色 `#FFF9EC` 主标 **「Learn Taiwanese in grandma's boba shop」**（`Balsamiq Sans Bold`）+ 副标 **「Story chapters · Unlockable chats · Real tone correction」**；
  - 右上方完整透出阿嬤与珍珠奶茶摊暖光场景。

### 3.2 双阶段状态说明（Tier 2 vs Tier 3）

| 阶段 | 状态标签 | 生成方式 | 说明 |
|---|---|---|---|
| **M1 当前版** | `interim_prototype`（Tier 2） | Python Pillow 从 `assets/bobamama-shop-hero.jpg`（`1280×720`）**严格降采样**至 `1200×675`（`0.9375×`）并裁剪至 `1200×630` + 自托管 `.woff2` 字体合成 | 零拉伸造假，社交卡片尺寸、比例、品牌字标立即可用 |
| **正式上线版** | `production`（Tier 3） | 待 `A-01` 最终 `2560×1440` 手绘全景图交付后，以相同安全区与字体规范重新导出替换 `assets/og-bobamama.jpg` | 替换后在 `assets/asset-manifest.json` 升级状态为 `production` |

### 3.3 相对路径转绝对 `https://` 域名上线检查表（Launch Checklist）

当前 `index.html` 中 `og:image` 与 `twitter:image` 暂写为相对路径 `assets/og-bobamama.jpg`（因生产域名尚未最终绑定）。**正式发布上线前必须逐项完成以下 4 步**：

- [ ] **1. 升级为绝对 HTTPS URL**：将 `index.html` 中 `<meta property="og:image">` 与 `<meta name="twitter:image">` 改为 `https://<production-domain>/assets/og-bobamama.jpg`（Facebook/LINE/X 爬虫要求绝对 `https://` URL）。
- [ ] **2. 补齐规范链接元数据**：在 `<head>` 补充 `<meta property="og:url" content="https://<production-domain>/">` 与 `<link rel="canonical" href="https://<production-domain>/">`。
- [ ] **3. 验证 HTTP 响应头**：确认 `curl -I https://<production-domain>/assets/og-bobamama.jpg` 返回 `200 OK`、`Content-Type: image/jpeg`、体积 `<= 250 KB` 且无防盗链或跳转阻断。
- [ ] **4. 社交平台爬虫实测刷新**：分别使用 Facebook Sharing Debugger、X Card Validator、LINE Page Poker 抓取一次，确认缩略图无白边、文字无裁切。

---

## 4. `A-03` 店铺舞台与角色群像图（Shop Stage & Ensemble）

### 4.1 工程交付规格

- **主用文件**：`assets/bobamama-characters@2x.webp`（`q82`，≤ 350 KB）
- **回退文件**：`assets/bobamama-characters@2x.jpg`（渐进式 sRGB JPG，`q85`，≤ 450 KB）
- **画布尺寸**：**`2560×1440`**（16:9，2x Retina）
- **容器裁切安全**：对应 `.shop-art`（`border-radius: 28px 28px 18px 18px; border: 4px solid #7A5649`），画布四角各预留 **≥ 40px** 内安全区，避免圆角与 4px 粗框裁切角色头顶、店猫或器皿。

### 4.2 角色站位与道具核对（绑定 `ART-BIBLE.md §4`）

- **左侧木柜台后 — Bobamama（阿嬤）**：银灰高发髻、圆框细边眼镜、奶霜亚麻刺绣围裙、暖陶红长袖、手持木质捞珍珠勺，面朝 A-Ming 微笑对话。
- **右侧木凳/柜台前 — A-Ming（阿明）**：暖棕蓬松短发、奶霜配柔和叶绿头戴式耳机（挂颈间或戴耳）、奶霜拉链外套内搭鼠尾草绿 T 恤、棕色斜挎包，略带笑意回应阿嬤。
- **木柜台右侧角落 — Shop Cat（店猫）**：圆润橘色虎斑猫蜷睡在台面右角。
- **环境细节**：温热红糖珍珠锅与淡淡奶霜热气、柔和绿植盆栽、干净无乱码文字的木质招牌与茶罐。

---

## 5. `A-04` 落地页 4 位角色头像 / 徽章（Avatars & Badges）

### 5.1 规格与共用边框母版

- **交付尺寸**：`256×256`（SVG `viewBox="0 0 256 256"`；未来全彩位图 `256×256` WebP + PNG 回退，页面内以 `44×44`（移动端 `38×38`）圆形徽章渲染）。
- **共用边框母版**：[`assets/avatars/avatar-frame.svg`](../../assets/avatars/avatar-frame.svg)（Tier 1 生产就绪）。
  - 几何参数：圆心 `(128, 124)`、外环半径 `r="112"`、`#7A5649` 树皮棕 `stroke-width="10"`、内衬 `#EAF2D9`（解锁态）与 `#FFFCF7` 内细环、内置 `<clipPath id="portrait-clip"><circle cx="128" cy="124" r="106"/></clipPath>` 供插画师出图精准对齐、顶部右上角柔和叶绿嫩芽徽记。

### 5.2 4 位角色状态矩阵

| 角色 | `data-who` | 解锁态资产（Unlocked） | 锁定态资产（Locked） | M1 当前状态 |
|---|---|---|---|---|
| Bobamama（阿嬤） | `grandma` | `assets/avatars/bobamama-unlocked.webp` / `.png`（`#EAF2D9` 底 + 暖色彩绘半身头像） | —（默认解锁） | M1 使用 `avatar-frame.svg` + `B` 首字母徽章占位，Tier 3 一行替换彩图 |
| A-Ming（阿明） | `learner` | `assets/avatars/aming-unlocked.webp` / `.png`（`#EAF2D9` 底 + 暖色彩绘半身头像） | —（默认解锁） | M1 使用 `avatar-frame.svg` + `A` 首字母徽章占位，Tier 3 一行替换彩图 |
| Auntie Lin（林阿姨） | `auntie` | `assets/avatars/auntie-lin-unlocked.webp` / `.png`（未来彩图） | [`assets/avatars/auntie-lin-locked.svg`](../../assets/avatars/auntie-lin-locked.svg)（`#EFE6DA` 底 + `#7A5649` 55% 微卷低发髻剪影 + 闲聊气泡 + 锁头徽章） | Tier 1 锁定态生产就绪；Tier 3 交付彩图 |
| Uncle Chen（陈叔） | `driver` | `assets/avatars/uncle-chen-unlocked.webp` / `.png`（未来彩图） | [`assets/avatars/uncle-chen-locked.svg`](../../assets/avatars/uncle-chen-locked.svg)（`#EFE6DA` 底 + `#7A5649` 55% 机车安全帽剪影 + 清风线条 + 锁头徽章） | Tier 1 锁定态生产就绪；Tier 3 交付彩图 |

---

## 6. HTML / CSS 即插即用替换指南（Drop-in Replacement Guide）

M1 已在 `index.html` 与 `styles.css` 中预先布好全部无 404 的即插即用钩子。待 Tier 3 正式插画文件放入 `assets/` 后，仅需按以下 4 处操作即可零样式回归切换：

### 6.1 Hero 背景图（`styles.css` `.hero-bg`）

将 `assets/bobamama-shop-hero@2x.webp` 与 `.jpg` 放入 `assets/` 后，取消 `.hero-bg` 内的 `image-set()` 注释（如需竖屏专版，可在 `@media (max-width:720px)` 下覆盖 `background-image`）：

```css
.hero-bg {
  position: absolute; inset: 0;
  background: url(assets/bobamama-shop-hero@2x.jpg) center/cover no-repeat;
  background-image: image-set(
    url(assets/bobamama-shop-hero@2x.webp) type("image/webp"),
    url(assets/bobamama-shop-hero@2x.jpg) type("image/jpeg")
  );
  transform: scale(1.02);
  animation: ken 18s var(--ease) both;
}
```

### 6.2 Shop Stage `<picture>`（`index.html` `.shop-stage`）

将 `assets/bobamama-characters@2x.webp` 与 `.jpg` 放入 `assets/` 后，取消 `<picture class="shop-picture">` 内注释并更新 `<img>` 的 `src` 与 `width`/`height`：

```html
<picture class="shop-picture">
  <source type="image/webp" srcset="assets/bobamama-characters@2x.webp 2560w" sizes="(max-width: 960px) 100vw, 960px">
  <source type="image/jpeg" srcset="assets/bobamama-characters@2x.jpg 2560w" sizes="(max-width: 960px) 100vw, 960px">
  <img class="shop-art" src="assets/bobamama-characters@2x.jpg" alt="Grandma, a learner, and a shop cat at the boba counter" width="2560" height="1440" loading="lazy" decoding="async">
</picture>
```

### 6.3 解锁态角色头像（`index.html` `.cast-btn`）

待 `bobamama-unlocked.webp` 与 `aming-unlocked.webp` 交付后，将对应按钮内的 `.cast-frame` + `.cast-monogram` 替换为单张 `<img src="assets/avatars/bobamama-unlocked.webp" alt="" width="44" height="44" decoding="async">` 即可，无需改动 CSS 或 `app.js`（`app.js` 仅依赖 `.cast-btn` 的 `data-who` 与 `data-open` 属性）。

### 6.4 Tier 3 正式图落地后的收尾检查清单

1. 更新 `assets/og-bobamama.jpg`（基于最终 `A-01` 重合成）并按 §3.3 完成绝对 `https://` URL 切换。
2. 更新 `assets/asset-manifest.json` 中 `A-01`..`A-04` 对应条目的 `status` 为 `"production"`。
3. 移除 `index.html` 页脚的 `"Shop art is temporary concept art; final illustrations TBD."` 临时提示。
4. 运行 `node --test tests/unit/landing-assets.test.mjs` 与 `python3 scripts/validate-assets.py` 全量通过后再发布。
