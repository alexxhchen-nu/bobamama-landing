# Bobamama 学习端单焦点流与暖宣纸交互设计规范

日期：2026-12-02
基线提交：`main @ 373a01c`
适用范围：`/app` 互动学习端（`AppShell.tsx`、`ShopHubView.tsx`、`PlacementView.tsx`、`ChapterStoryView.tsx`、`DailyReviewView.tsx`）

## 1. 设计目标与风格边界

将 Duolingo Web 经验证的“单焦点步进交互骨架”吸收进 Bobamama，同时 100% 保持已确立的 **Superr 宣纸手账 + zhongguose 暖茶印章** 视觉体系：

- **吸收**：顶部沉浸进度条、单步聚焦提问与气泡反馈、底部固定双栏动作栏、新手二选一分叉起点、生活化进度文案、极简双指标结课印章卡。
- **舍弃**：荧光绿配色、连胜焦虑惩罚、幼稚吉祥物弹窗、多列仪表盘堆砌与多层嵌套边框。
- **视觉基调**：宣纸暖白 `#FCF9F2`、粉白 `#FBF2E3`、深焙茶墨 `#241912`、茶褐 `#5D3D21`、鹿皮褐 `#D99156`、山鸡褐 `#986524`、檀褐 `#8E443D`；标题 `Instrument Serif`，阅读正文 `Newsreader`。

## 2. 不可破坏的技术护栏

1. `localStorage` 持久化键 `bobamama_mvp_state_v1` 与 `PersistedAppState` 结构不变。
2. `app/learning/engine/*.mjs` 与 `app/learning/data/*.json` 纯逻辑与课程数据零修改。
3. 保持 `tsc --noEmit` 0 错、`npm run build` 通过、`node --test tests/unit` 59/59 全绿、`python scripts/validate-assets.py` 137 条校验通过。
4. 保持 English-first 文案、零定价、零教育部/词典噱头、无障碍语义与 `prefers-reduced-motion` 兼容。

## 3. 核心交互架构（5 大模块）

### 3.1 沉浸式聚焦顶栏（`AppShell.tsx`）

- **Shop Hub 与 Sandhi Lab**：保留轻宣纸顶栏（左侧 Bobamama 圆徽、中间 5 个导航 Tab、右侧等级标签 + 珍珠计数 + 静音开关）。
- **进入做题流（`placement`、`chapters`、`review`）**：自动隐藏 5 个主导航 Tab，切换为单焦点聚焦顶栏：
  - 左侧：返回柜台按钮（`Back to counter` / `X` 图标），一键退回 `hub`。
  - 中间：全宽极细鹿皮褐 `#D99156` 进度条（由当前视图实时汇报 `current / total` 进度，章节内同时提供轻量章节切换入口）。
  - 右侧：珍珠计数圆徽 + 静音开关。
- 切换视图继续走 `document.startViewTransition` 与 `.animate-paper-settle`。

### 3.2 新手二选一分叉入口与精简首页（`ShopHubView.tsx`）

- 去掉顶部 3 个平权按钮杂乱排列：
  - **未完成摸底（`!state.placementResult`）**：呈现干净的二选一纸本入口卡：
    1. `Start at Grandma's counter`（直接进 Chapter 1，零门槛开口）
    2. `Find my starting level`（2 分钟 Heritage Ear Check 听力定位）
  - **已完成摸底**：合并为一张清晰的“继续下一站”主线卡（按解锁进度自动指向 Chapter 1 / Chapter 2 / Chapter 3），并附一句阿嬷口吻的生活化进度提示（如还差几句解锁林阿姨豆花摊、或今日待复习变调词数）。
- 下方保留精简的巷弄人物书签切换与待复习/变调实验室轻入口，去掉厚重仪表盘堆砌与技术化 `EMA` 术语暴露。

### 3.3 单步聚焦做题区 + 底部固定动作栏（`PlacementView.tsx`、`ChapterStoryView.tsx`、`DailyReviewView.tsx`）

三套练习流统一骨架：

1. **顶部进度联动**：实时把当前步数与总步数同步给沉浸式顶栏进度条。
2. **中上角色气泡**：说话人头像（Bobamama / Auntie Lin / Uncle Chen）+ 直接印在宣纸上的对话引语气泡（带生活化进度提示，例如“2 more replies to open Auntie Lin's douhua cart”）。
3. **正中单一焦点任务**：
   - 仅呈现当前回合的句子/音节、极简手绘声调曲线（无多层套娃框）、清晰的单选/声调印章选项。
   - 章节内保留轻量脚手架开关（Tâi-lô / Sandhi / Hanzi），收成极轻单行文字切换，不抢主画面。
4. **底部固定宣纸动作栏（Sticky Bottom Action Bar）**：
   - 未作答时：右侧主印章按钮处于柔和禁用态（或非学习者对话回合直接亮起 `Continue`）。
   - 作答后：动作栏背景转为极轻暖粉白（答对）或极轻暖檀红（答错），左侧展示阿嬷 1–2 句温柔点评（带 `.animate-paper-settle`），右侧主印章按钮立刻亮起 `Continue` / `Finish chapter`。

### 3.4 极简双指标结课印章卡

在 `PlacementView`、`ChapterStoryView`、`DailyReviewView` 完成态统一使用同一套宣纸结课视图：

- 居中祝贺标题（`Instrument Serif`）+ 一句阿嬷口吻的场景鼓励。
- 2 枚并排暖宣纸印章数字卡：
  - 左枚：`Pearls earned`（本次获得珍珠数）
  - 右枚：`Tone accuracy`（准确率或定级结果 `T1–T4`）
- 底部固定双动作栏：左侧次要按钮（`Review again` / `Sandhi Lab`），右侧主印章按钮（`Next chapter` / `Back to counter`）。

### 3.5 组件拆分策略

为避免 3 个练习视图重复写固定底栏和结课卡，抽取 1 个极简共享原语文件 `src/components/app/FocusedFlowChrome.tsx`：

- `FocusedTopBar`：返回按钮 + 鹿皮褐细进度条 + 珍珠与静音区。
- `FocusedActionFooter`：底部固定宣纸动作栏（左反馈、右主印章按钮）。
- `SessionCompleteCard`：极简双指标结课印章卡。

## 4. 验收清单

1. 进入 `placement`、`chapters`、`review` 时顶部主导航 Tab 自动收起为沉浸式进度顶栏，点返回秒回 `hub`。
2. `ShopHubView` 未摸底前清晰展示二选一分叉卡，摸底后切为单一路径主线卡，页面零技术术语堆砌。
3. 三个练习视图作答反馈与主按钮固定在底部动作栏，无需上下滚动寻找下一步按钮。
4. 结课态统一展示双指标印章卡。
5. `tsc --noEmit`、`vite build`、59/59 单元测试、`validate-assets.py` 137 条校验全部通过。
