# Bobamama L3 里程碑规格：迁移至 Vite + React + Tailwind v4 + shadcn/ui

> **规格级别**：L3 里程碑规格（架构级重构，涉及构建链路、组件系统、CI 与 Cloudflare 部署）
> **基线提交**：`main` @ `1aca64e`
> **核心原则**：100% 复用现有台语变调与 SRS 学习引擎、课程 JSON、宫崎骏 v0.3 插画资产与 Waitlist KV 后端逻辑，只升级前端工程化与 UI 组件层。

---

## 1. 要解决什么与外部可见变化

### 当前痛点
- `app/app.mjs` 已膨胀至 1,840 行单文件 DOM 拼接，随着章节、角色卡、声调练习和弹窗增多，维护与扩展成本越来越高。
- 无法直接使用真 `shadcn/ui`（Radix / Base UI 无障碍弹窗、Tabs、ToggleGroup、Card、Badge、Field、Sonner Toast）与 Tailwind v4 语义 Token。

### 迁移后的外部可见变化
1. **视觉完全延续 v0.3 瓷白乌龙 × 抹茶翡翠 × 第一人称宫崎骏台北晨光**：品牌色（`#F6F8F7` / `#1E352B` / `#2D7352` / `#2E8BC0`）、本地字体（Playfair Display / Inter / JetBrains Mono）和 4 张第一人称场景图保持 100% 一致，零回退到旧黄色，并同步更新 `manifest.webmanifest` 主题色。
2. **交互组件全部升级为真 shadcn/ui 原语**：
   - 顶栏导航与章节切换 → `Tabs` / `ToggleGroup`
   - 角色档案与剧情卡片 → `Card` + `Avatar`（带 `AvatarFallback`）+ `Badge`
   - 声调练习与表单校验 → `FieldGroup` + `Field` + `Input` + `Button`
   - 提示与反馈 → `Alert` + `Progress` + `Sonner` Toast
   - 移动端彻底消除横溢，全部遵循 shadcn 语义间距与焦点环规范。
3. **Waitlist 后端行为 100% 不变**：`/api/waitlist` 保留在根目录 `functions/api/waitlist.js`（或等价 Worker 入口），前端 React 读取 `?waitlist=` 参数展示反馈，同时在 `index.html` 中提供 `<noscript>` 原生降级表单保留无 JS `303` 回跳能力。

---

## 2. 改动范围、现成基建复用与本期不做

### 必须直接复用（零重写）
- **纯 ESM 学习引擎**：`app/learning/engine/{sandhi,placement,feedback,progress,review-mapper}.mjs`（直接从 `src/` import 或迁至 `src/learning/engine/` 并保留 barrel 兼容）。
- **课程数据 JSON**：`app/learning/data/*.json`（第 1–3 章、定级测试、声调规则、反馈模板）。
- **音效引擎**：`assets/audio/sfx-engine.js`。
- **全部视觉与字体资产**：`assets/`、`fonts/`、`icons/`、`favicon.svg`、`manifest.webmanifest`、`_headers`。
- **Waitlist 后端**：`functions/api/waitlist.js`（若选方案 A 保留 Pages）或等价迁移至 `worker/index.ts`（若选方案 B 切 Workers）。

### 新增与修改文件范围（隔离在独立分支 `feat/react-tailwind-shadcn-migration`）
- `package.json`、`vite.config.ts`、`tsconfig.json`、`components.json`：Vite + React 19 + TypeScript + Tailwind CSS v4 + `shadcn@latest` 基础工程。
- `src/index.css`：通过 Tailwind v4 `@theme inline` 映射 `DESIGN.md` 的 Porcelain & Matcha Jade 语义 Token（`--background`、`--foreground`、`--primary`、`--muted`、`--border`、`--ring`）。
- `src/components/ui/*`：由 `npx shadcn@latest add` 生成的标准组件（`button`、`card`、`badge`、`avatar`、`tabs`、`toggle-group`、`input`、`field`、`progress`、`alert`、`separator`、`sonner`）。
- `src/pages/LandingPage.tsx` + `src/components/landing/*`：拆分为独立子模块（Hero、ShopCastDossier、ToneStallDrill、HeritageStory、WaitlistForm），单文件严格控制在 350 行以内。
- `src/pages/AppShell.tsx` + `src/components/app/*`：拆分为独立视图（ShopHubView、PlacementView、ChapterStoryView、DailyReviewView、SandhiLabView），告别 1,829 行巨文件。
- `src/pages/LegalPage.tsx` & `src/pages/NotFoundPage.tsx`：承载 `/privacy`、`/terms`、`404`。
- `.github/workflows/ci.yml` 与 `AGENTS.md`：更新构建命令（`npm ci && npm run build`）与测试门禁。
- `tests/unit/*` & `tests/e2e/*`：保持学习引擎、Waitlist、资产校验 100% 通过；将原依赖静态 `index.html`/`styles.css` 源码正则的用例迁移为检查 `dist/` 构建产物或 Vitest 组件测试。

### 本期明确不做
- 不新增用户登录/鉴权/云端数据库（仍保持本地 `localStorage` 进度 + KV Waitlist）。
- 不新增第 4 章剧情或真人录制台语音频（保持 3-Tier 诚实资产声明与静音纯视觉可通关）。
- 不修改任何现有 SVG 图标颜色（避免触碰 `validate-assets.py` 调色板红线）。

---

## 3. 关键取舍与异常、安全、兼容、打包边界

### 待拍板决策 1：Cloudflare 部署目标
- **选项 A（推荐）**：保留 **Cloudflare Pages + `functions/api/waitlist.js`**，Vite 构建输出到 `dist/`，零改动线上域名、KV 绑定与 `_headers`，切换成本最低。
- **选项 B**：按 Cloudflare 最新官方推荐迁至 **Cloudflare Workers Static Assets + `@cloudflare/vite-plugin` + `wrangler.jsonc`**，把 `functions/api/waitlist.js` 迁入 Worker 入口（需在 Cloudflare 控制台重新绑定 `WAITLIST` KV 与自定义域名）。

### 待拍板决策 2：迁移节奏
- **选项 A（推荐）**：一次把 **Landing + App** 统一迁入单个 Vite + React + Tailwind v4 + shadcn/ui 应用（路由 `/`、`/app`、`/privacy`、`/terms`），设计系统与组件 100% 统一。
- **选项 B**：先只迁移 `/app` 互动学习应用，根路径落地页暂时保留静态 HTML。

### 异常、兼容与打包安全边界（已按独立挑刺补齐）
1. **资产校验根路径兼容**：保留 `index.html`（含 6 个 OG/Twitter/manifest/theme-color 标签）、`assets/`、`fonts/`、`icons/`、`manifest.webmanifest`、`favicon.svg`、`app/learning/` 在仓库根目录不动（确保 `scripts/validate-assets.py` 无参调用 100% 通过）；`vite.config.ts` 设置 `publicDir: false`、`build.assetsDir: 'build'`（避免与 `/assets/*` 冲突），并在构建钩子中将静态资产、`_headers` 与 `_redirects` 复制进 `dist/`。
2. **Cloudflare Pages 路由与缓存**：`functions/api/waitlist.js` 留在仓库根目录 `functions/`；`dist/_headers` 为 `/build/*` 增加 `Cache-Control: public, max-age=31536000, immutable`；保留 `dist/404.html` 并在 `dist/_redirects` 显式声明 `/app`、`/app/*`、`/privacy`、`/terms` -> `/index.html 200` 及 `/privacy.html`、`/terms.html` 301 重定向。
3. **旧进度零丢失契约**：沿用唯一 key `bobamama_mvp_state_v1`，保留 `completedTurns` → `completedTurnsByChapter.ch1` 旧存档回退、`ensureProfileChapters` 补齐 `ch2/ch3`，并兼容 `/app/#hub`..`#lab` 初始 hash 深链。
4. **ESM 与测试同步**：`package.json` 启用 `"type": "module"`（消除 Node 22 警告且不破坏任何现有 `.mjs` 测试）；`tsconfig.json` 开启 `resolveJsonModule` 与 `moduleResolution: "bundler"` 兼容 `app/learning/index.mjs`；Phase 4 同步更新 `landing-assets.test.mjs` 与 `tier1/3/4/5` 中依赖旧静态 `styles.css`/`app.js` 正则的断言。
5. **静音、无障碍与安全**：完整保留无音频纯视觉可通关、键盘焦点环、skip link、`prefers-reduced-motion` 降级，以及 Waitlist 同源校验、蜜罐防刷与限流。

---

## 4. 分阶段实施与分层验证标准

### 实施分 4 个独立批次（在独立分支 `feat/react-tailwind-shadcn-migration` 推进，绝不污染 `main`）
1. **Phase 1 — 脚手架与 Token**：初始化 Vite + React + TS + Tailwind v4 + `shadcn@latest init`，映射瓷白抹茶语义 Token，确保 `npm run build` 跑通且 `functions/api/waitlist.js` 测试继续全绿。
2. **Phase 2 — 落地页迁移**：用 shadcn 组件重建 Hero、角色档案卡、声调互动摊、Heritage 故事与 Waitlist 表单。
3. **Phase 3 — App 5 大视图拆分迁移**：把 1,829 行 `app.mjs` 拆成 5 个清晰 React 视图，直接复用 `app/learning/engine/*.mjs` 与 `data/*.json`。
4. **Phase 4 — 测试、CI 与实机验收**：对齐单测/E2E、跑 `npm run build` + `validate-assets.py` + `node --test tests/unit` + `node scripts/run-e2e.mjs` + 桌面/手机实机截图验收，过 `oil-code-review` 后开 PR 合并。
