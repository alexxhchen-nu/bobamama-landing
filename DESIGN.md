# Bobamama 设计规范

更新：2026-12-02

## 方向
以 Superr 宣纸故事画册为视觉骨架，以 Duolingo Web 单焦点步进流为 `/app` 交互骨架：大留白宣纸暖白底、深焙茶墨排版、鹿皮褐手写点缀、实体纸本印章控件，彻底去掉绿色与多层卡片套娃（用户确认）。

## 品牌资产（不动）
- 标志与图标：`favicon.svg`、`manifest.webmanifest`、`icons/apple-touch-icon.png`（用户确认）。
- 4 张第一人称宫崎骏台北晨光场景图（R2 2880x1620 超分母版，经 `src/components/ResponsivePicture.tsx` 分发）：`bobamama-shop-hero`、`bobamama-characters`、`ch2-snack-lane`、`ch3-scooter-run`（用户确认）。
- 角色资产与声效：保留 `assets/avatars/*`、`assets/cards/*`、`assets/asset-manifest.json` 真实状态与 English-first 零定价约束（用户确认）。

## 语义角色
共享样式与变量定义在 `src/index.css`，字体入口在 `index.html`。
- `--background` / `--paper-warm` / `--paper-edge`：宣纸暖白主底、粉白选中/信笺面、荔肉白柔和次级面；整页靠色温微差与留白分段，不靠厚边框强行切块（用户确认）。
- `--foreground` / `--muted-foreground` / `--ink`：深焙茶墨主文字与烟茶褐次级说明，保证正文与选项高对比可读（用户确认）。
- `--primary` / `--tea-brown` / `--caramel` / `--ring`：茶褐主操作色、鹿皮褐手写签名与进度条点缀、山鸡褐焦点与章节标签（用户确认）。
- 3 套台北场景微主题（共享宣纸底，仅切换 `--scene-accent` 与 5% 极淡底纹，定义于 `src/index.css`）：`.theme-paper-boba`（阿嬷柜台 / Shop Hub / Chapter 1，鹿皮褐 + 手工宣纸纤纹）、`.theme-dihua-brick`（林阿姨豆花巷 / Chapter 2 / 每日复习，火砖红 + 台式海棠花窗压纹）、`.theme-dadaocheng-porcelain`（陈叔机车巷 / Chapter 3 / 耳测与变调实验室，景泰蓝 + 复古花砖菱格）（用户确认）。
- `--destructive`：暖檀褐用于答错与表单校验提示，不配高饱和警报红（用户确认）。
- 字体：`--font-display`（Instrument Serif，字重 400 配斜体强调）只用于 `h1`/`h2`/`h3` 展示标题；`--font-serif`（Newsreader，字号 16–19px、行高 1.72–1.82）用于整站正文、信件与对话引语；`--font-sans`（Inter）仅用于按钮、输入框与导航标签；`--font-mono`（JetBrains Mono）仅用于编号、章节号与声调标号（用户确认）。
- 形状与表面：主/次按钮采用全圆角胶囊配 1px 茶墨描边与 2px 硬边纸本底影（`.btn-stamp` / `.btn-stamp-dark`）；场景插画与角色肖像采用白边细墨框加微倾角度（`.paper-frame`）；单层信息纸笺用 `.paper-sheet`，禁止卡片内再套卡片（用户确认）。
- 图标与符号：继续沿用 Lucide 线性图标，描边收敛在 1.5–1.75px 并与同级文字视觉居中对齐；编辑区优先用排印符号（`·`、`→`、编号），不给每个标题硬配图标（Agent 推断）。
- 动效：印章按压采用 `180ms cubic-bezier(0.22, 1, 0.36, 1)` 微弹位移；内容切换用 `.animate-paper-settle`（260ms 淡入微升）；页面与学习端视图切换用原生 `document.startViewTransition`（180–240ms），遵循 `prefers-reduced-motion`（用户确认）。

## 可用组件
- 样式与基础组件：`src/index.css` 统一管理色板与纸张触感原语，基础无障碍控件复用 `src/components/ui/*`（shadcn/ui 12 件套）并用暖茶语义覆写，不另起组件库（用户确认）。
- `.btn-stamp` 与 `.btn-stamp-dark`（定义于 `src/index.css`）：全站次要/主要实体印章按钮，新页面直接复用（用户确认）。
- `.paper-frame` 与 `.paper-sheet`（定义于 `src/index.css`）：插画明信片画框与单层宣纸面（用户确认）。
- `src/components/ResponsivePicture.tsx`：所有 R2 场景图统一入口，禁止手写 `<img>` 直连大图（用户确认）。
- `src/components/app/FocusedFlowChrome.tsx`：学习端共享原语（`FocusedTopBar` 沉浸进度顶栏、`FocusedActionFooter` 底部固定宣纸动作栏、`SessionCompleteCard` 双指标结课印章卡），供 3 个做题流共用（用户确认）。

## 样板页面
- `src/pages/LandingPage.tsx`：极简透明宣纸顶栏、大留白书籍风 Hero 与画框插画样板（用户确认）。
- `src/components/landing/OurStorySection.tsx`：窄栏信纸正文、三联微倾明信片条与鹿皮褐手写签名样板（用户确认）。
- `src/components/landing/ToneStallSection.tsx`：零套娃直印宣纸的声调曲线与弹性印章交互样板（用户确认）。
- `src/components/app/ShopHubView.tsx` 与 `src/components/app/ChapterStoryView.tsx`：新手二选一分叉首页、3 套台北场景底纹与单步聚焦流样板（用户确认）。

## 用户取舍
- 2026-12-02：彻底去绿色，全站纯宣纸暖白 + 茶褐墨色 + 鹿皮褐暖调（用户确认）。
- 2026-12-02：标题用 Instrument Serif，正文用 Newsreader，取代旧版 Playfair Display + Inter（用户确认）。
- 2026-12-02：去掉深绿重顶栏与多层卡片套娃，Landing 改成连续翻页故事画册（用户确认）。
- 2026-12-02：进入 `/app` 做题流（Placement / Chapters / Review）时收起 5 个顶部导航 Tab，只留左上返回柜台加全宽鹿皮褐细进度条，底部固定双栏动作栏（用户确认）。

## 不要做
- 不要在任何页面或 SVG 中引入旧版乌龙绿、荧光绿或冷灰阴影（用户确认）。
- 不要在宣纸页面里叠加“外层白卡套内层边框再套 Alert 框”的多层套娃（用户确认）。
- 不要引入连胜断签惩罚、倒计时焦虑或向用户暴露 `EMA` 等内部算法术语（用户确认）。
- 不要修改 `localStorage` 键 `bobamama_mvp_state_v1`、`app/learning/engine/*.mjs` 或 `index.html` 中单测断言的元标签契约（用户确认）。
