# Bobamama 台语母语示范音频与轻交互音效制作规格书（`A-11` & `A-12`）

> **文档状态**：Tier 1 `production`（权威录音脚本、母带母版规格与 SFX 工程契约）
> **覆盖清单**：**33 条台语母语人声录音**（7 条单字本调 + 9 条定级测试 + 9 条第 1 章情景对话 + 8 条第 1 章核心词句）+ **6 条轻交互程序化音效（SFX）**，总计 **39 个规范音频 ID**
> **基线对齐**：与 `app/learning/data/sandhi-rules.json`、`placement-v1.json`、`chapter1-boba-shop.json`、`feedback-templates.json` 及 `assets/audio/sfx-engine.js` **100% 逐字同步**
> **诚实状态声明**：33 条台语母语人声录音在 `assets/asset-manifest.json` 中严格标记为 `tier: 3, status: "external_required"`（须由真实台湾台语母语配音员在棚内录制，绝不以 TTS 或合成音伪装为 `production`）；6 条 UI SFX 已由 `assets/audio/sfx-engine.js` 以零依赖 Web Audio API 完整实现（`tier: 1, status: "production"`）。

---

## 1. 录音棚母带与分发转码规格

| 规格项 | 归档母带（Archival Master） | App 分发格式（Web / PWA Delivery） |
|---|---|---|
| **编码与格式** | 无压缩 **WAV（PCM）** | 主格式 **Opus / OGG**（`96 kbps`）+ 兼容回退 **MP3**（`128 kbps` CBR） |
| **采样率与位深** | **`48 kHz / 24-bit`** | `48 kHz`（Opus）/ `44.1 kHz` 或 `48 kHz`（MP3） |
| **声道** | **单声道（Mono）** | 单声道（Mono） |
| **响度标准** | 积分响度 **`-16 LUFS`**（±1.0 LU，ITU-R BS.1770-4） | 同 `-16 LUFS` |
| **真实峰值（True Peak）** | ≤ **`-1.0 dBTP`** | ≤ `-1.0 dBTP` |
| **底噪（Noise Floor）** | **`< -60 dBFS`**（无空调嗡鸣、齿音/喷麦妥善去噪） | `< -60 dBFS` |
| **首尾静音裁切（Trim）** | 句首与句尾各保留 **`80–120 ms`** 自然呼吸留白，严禁硬切气音或入声喉塞尾音 | 保持首尾 `80–120 ms`，无编码器额外爆音 |

---

## 2. 配音选角与台湾台语腔调指导

1. **腔调基准（General / Southern Taiwanese Default + Northern Awareness）**：
   - 录音主版采用**台湾通行腔（偏南部自然口语）**，第 5 声（阳平 `24`）连读变调默认读作第 7 声（`5→7`）。
   - 同时在教学引擎（`sandhi-rules.json`）中完整兼容台湾北部腔 `5→3` 变体；配音员须保证单字本调与连读变调界限清晰、绝不刻意「字正腔圆」到失去真实台湾街坊自然语感。
2. **角色声音人设**：
   - **Bobamama（阿嬤，`grandma`）**：55–68 岁台湾台语母语女性，声音温厚圆润、语速从容（约 3.2–3.8 音节/秒），带着长辈招呼孩子回家喝茶的天然笑意，绝无考官式压迫感。
   - **A-Ming（阿明，`aming`）**：20–28 岁年轻台湾华台双语/母语者，阳光自然、语调轻快带点朋友间安利好喝珍奶的雀跃感。
   - **Model Reference（学习者示范音，`learner`）**：用于 `aud_ch1_dlg_02/05/07/09` 及 `aud_ch1_voc_*` 跟读示范，清晰、温和的年轻成人台语母语标准示范声线，方便学习者跟读比对。
3. **可选 Phase 2 反馈短句备注**：`feedback-templates.json` 的 `SUCCESS_CLEAN` 使用了 `"Tsin hó! Spot on!"`（台罗 `Tsin(1→7) hó(2)`，汉字「真好！」）。若 Phase 2 为阿嬤纠音弹窗增加人声口播，须严格遵循 `Tsin(1→7) hó(2)` 变调读法。

---

## 3. 完整录音脚本（33 条人声 + 6 条 SFX，与 M3 1:1 逐字同步）

### 3.1 单字本调示范音频（Citation Tones，`7` 条 — 同步 `sandhi-rules.json`）

> 说明：轻声（Tone 0 / `T0`，`--bē`、`--ê`、`--ah`，五度值 `11`）在 `sandhi-rules.json` 中 `audioId: null`，始终在完整句子语境中示范，不单独孤立录音。

| Audio ID | 声调 | Key | 名称（中 / 英） | 五度值（Chao） | 调型（Contour） | 台罗标调 | 入声韵尾 | 必录示范例字（台罗 / 汉字 / 释义） | 录音与听感指引 |
|---|---|---|---|---|---|---|---|---|---|
| `aud_tone_1` | 1 | `T1` | 陰平 / High Level | `55` | `high-flat` | 无符号（`a`） | 否 | `tinn`（甜, sweet）、`lim`（啉, drink）、`ping`（冰, ice） | 高而平稳，像唱一个清晰稳定的高音 |
| `aud_tone_2` | 2 | `T2` | 陰上 / High Falling | `53` | `high-fall` | 锐音符（`á`） | 否 | `má`（嬤, grandma）、`hó`（好, good）、`pá`（飽, full） | 高起明快下滑，带松弛收尾感 |
| `aud_tone_3` | 3 | `T3` | 陰去 / Low Falling | `21` | `low-fall` | 抑音符（`à`） | 否 | `mài`（莫, don't）、`iàu`（要, important） | 低起轻降，柔和沉稳 |
| `aud_tone_4` | 4 | `T4` | 陰入 / Low Checked | `32` | `low-short` | 无符号 + `-p/-t/-k/-h` | 是（`p,t,k,h`） | `beh`（欲, want）、`mih`（物, thing） | 低短促收尾，喉塞/塞音干脆利落 |
| `aud_tone_5` | 5 | `T5` | 陽平 / Rising | `24` | `rise` | 扬抑符（`â`） | 否 | `tê`（茶, tea）、`lâi`（來, come）、`înn`（圓, ball/pearl） | 低中起平稳上扬，似自然发问 |
| `aud_tone_7` | 7 | `T7` | 陽去 / Mid Level | `33` | `mid-flat` | 长音符（`ā`） | 否 | `tsē`（坐, sit）、`siā`（謝, thank）、`bān`（慢, slow） | 中音区平稳舒缓，放松发声 |
| `aud_tone_8` | 8 | `T8` | 陽入 / High Checked | `54` | `high-short` | 竖线（`a̍`）+ `-p/-t/-k/-h` | 是（`p,t,k,h`） | `tsia̍h`（食, eat）、`tsi̍t`（一, one）、`ji̍p`（入, enter） | 高短促急停，顶部轻脆收住 |

---

### 3.2 Heritage Speaker 入门定级音频（Placement，`9` 条 — 同步 `placement-v1.json`）

> 说明：定级题 `P-M1`（可选麦克风热身 `a-má`）直接复用第 1 章词汇音频 `aud_ch1_voc_ama`，不重复建 ID。

| Audio ID | 题号 | 说话人 | 台罗原文（Verbatim Tâi-lô） | 汉字参考 | 英文释义（Gloss） | 语速与连读变调（Sandhi）录音指导 |
|---|---|---|---|---|---|---|
| `aud_place_welcome` | `P-W1` | Bobamama | `Tsia̍h-pá--bē?` | 食飽未？ | Have you eaten yet? | 温暖迎宾破冰问候。`Tsia̍h(8h→3) pá(2, pre-neutral 保留本调) --bē(0)` |
| `aud_place_l1` | `P-L1` | Bobamama | `Beh lim siánn?` | 欲啉啥？ | What do you want to drink? | L1 基础语速，清晰从容。`Beh(4h→2) lim(1→7) siánn(2)` |
| `aud_place_l2` | `P-L2` | A-Ming / 顾客 | `Mài siunn tinn, mài ping.` | 莫傷甜，莫冰。 | Not too sweet, no ice. | L2 自然点单语速。`Mài(3→2) siunn(1→7) tinn(1)`, `mài(3→2) ping(1)` |
| `aud_place_l3` | `P-L3` | Bobamama | `A-má kā lí kóng, bān-bān-á lim, mài kín.` | 阿嬤共你講，慢慢仔啉，莫緊。 | Drink slowly, don't rush. | L3 自然日常会话语速。`A(1→7) má(2)`, `bān(7→3) bān(7→3) á(2) lim(1)`, `mài(3→2) kín(2)` |
| `aud_place_l4` | `P-L4` | Bobamama | `Tsit pue gû-ling-tê tsin hó-lim, lí beh koh tsi̍t pue--bô?` | 這杯牛乳茶真好啉，你欲閣一杯無？ | This milk tea is really good — want another cup? | L4 流利母语语速。`Tsit(4p→8) pue(1) gû(5→7) ling(1→7) tê(5) tsin(1→7) hó(2→1) lim(1)`, `lí(2→1) beh(4h→2) koh(4h→2) tsi̍t(8p→4) pue(1, pre-neutral) --bô(0)` |
| `aud_place_t1_a` | `P-T1` | Bobamama | `má` | 嬤 | grandma (Tone 2, `53`) | 孤立本调第 2 声；高起干脆下滑 |
| `aud_place_t1_b` | `P-T1` | Bobamama | `mâ` | 麻 | (contrast pair: Tone 5, `24`) | 孤立本调第 5 声；低中起平稳上扬 |
| `aud_place_t2_a` | `P-T2` | Bobamama | `hó` | 好 | good (Tone 2 alone, `53`) | 孤立本调第 2 声（同时供第 1 章 `notice_holim_2to1` 对比复用） |
| `aud_place_t2_b` | `P-T2` | Bobamama | `hó-lim` | 好啉 | delicious (`hó` shifts `2→1`) | 连读词组：`hó(2→1) lim(1)`，两字皆高平自然衔接 |

---

### 3.3 第 1 章情景对话逐句录音（Chapter 1 Dialogue，`9` 条 — 同步 `chapter1-boba-shop.json`）

| 轮次 | Audio ID | 角色 | 立绘 ID | 台罗原文（Verbatim Tâi-lô） | 汉字参考 | 华语释义 | 英文释义 | 逐音节本调 → 表层变调图（Verbatim） |
|---|---|---|---|---|---|---|---|---|
| 1 | `aud_ch1_dlg_01` | `grandma` | `spr_bobamama_warm` | `Ji̍p-lâi tsē! Tsia̍h-pá--bē?` | 入來坐！食飽未？ | 进来坐！吃饱了吗？ | Come on in and sit! Have you eaten yet? | `Ji̍p(8p→4)` `lâi(5→7)` `tsē(7, final)` / `Tsia̍h(8h→3)` `pá(2, pre-neutral)` `--bē(0, neutral)` |
| 2 | `aud_ch1_dlg_02` | `learner`（示范） | `null` | `A-má, tsia̍h-pá--ah!` | 阿嬤，食飽矣！ | 阿嬷，吃饱啦！ | Grandma, I've eaten! | `A(1→7)` `má(2, final)` / `tsia̍h(8h→3)` `pá(2, pre-neutral)` `--ah(0, neutral)` |
| 3 | `aud_ch1_dlg_03` | `grandma` | `spr_bobamama_listen` | `Hó! Lí beh lim siánn?` | 好！你欲啉啥？ | 好！你想喝什么？ | Good! What would you like to drink? | `Hó(2, final)` / `Lí(2→1)` `beh(4h→2)` `lim(1→7)` `siánn(2, final)` |
| 4 | `aud_ch1_dlg_04` | `aming` | `spr_aming_cheerful` | `A-má ê tsin-tsu ling-tê tsin hó-lim--ooh!` | 阿嬤的珍珠奶茶真好啉喔！ | 阿嬷的珍珠奶茶超好喝喔！ | Grandma's pearl milk tea is super good! | `A(1→7)` `má(2, final)` `ê(5→7)` `tsin(1→7)` `tsu(1→7)` `ling(1→7)` `tê(5, final)` `tsin(1→7)` `hó(2→1)` `lim(1, pre-neutral)` `--ooh(0, neutral)` |
| 5 | `aud_ch1_dlg_05` | `learner`（示范） | `null` | `Guá beh tsi̍t pue tsin-tsu ling-tê.` | 我欲一杯珍珠奶茶。 | 我要一杯珍珠奶茶。 | I'd like one cup of pearl milk tea. | `Guá(2→1)` `beh(4h→2)` `tsi̍t(8p→4)` `pue(1, final)` `tsin(1→7)` `tsu(1→7)` `ling(1→7)` `tê(5, final)` |
| 6 | `aud_ch1_dlg_06` | `grandma` | `spr_bobamama_warm` | `Beh sio--ê á-sī líng--ê?` | 欲燒的抑是冷的？ | 要热的还是冰的？ | Hot or iced? | `Beh(4h→2)` `sio(1, pre-neutral)` `--ê(0, neutral)` `á(2→1)` `sī(7→3)` `líng(2, pre-neutral)` `--ê(0, neutral)` |
| 7 | `aud_ch1_dlg_07` | `learner`（示范） | `null` | `Líng--ê, mài siunn tinn. To-siā a-má!` | 冷的，莫傷甜。多謝阿嬤！ | 冰的，不要太甜。谢谢阿嬷！ | Iced, not too sweet. Thank you, grandma! | `Líng(2, pre-neutral)` `--ê(0, neutral)` `mài(3→2)` `siunn(1→7)` `tinn(1, final)` `To(1→7)` `siā(7, final)` `a(1→7)` `má(2, final)` |
| 8 | `aud_ch1_dlg_08` | `grandma` | `spr_bobamama_proud` | `Bān-bān-á lim! Hó-lim--bô?` | 慢慢仔啉！好啉無？ | 慢慢喝！好喝吗？ | Drink slowly! Is it good? | `Bān(7→3)` `bān(7→3)` `á(2, final)` `lim(1, final)` / `Hó(2→1)` `lim(1, pre-neutral)` `--bô(0, neutral)` |
| 9 | `aud_ch1_dlg_09` | `learner`（示范） | `null` | `Tsin hó-lim!` | 真好啉！ | 真好喝！ | Really delicious! | `Tsin(1→7)` `hó(2→1)` `lim(1, final)` |

> **关键语音核验备注**：
> - `Tsia̍h` / `tsia̍h`（食）为第 8 声 `-h` 喉塞尾，连读按 **`8h→3`** 变作低降第 3 声（见 `aud_ch1_dlg_01`、`aud_ch1_dlg_02`、`aud_ch1_voc_tsiahpabe`）。
> - `ling`（奶）本调第 1 声，连读按 **`1→7`** 变作中平第 7 声（见 `aud_ch1_dlg_04`、`aud_ch1_dlg_05`、`aud_ch1_voc_lingte`）。
> - `ch1_dlg_04` 与 `ch1_dlg_05` 允许台湾口语常见变体：`tsin-tsu gû-ling-tê`（珍珠牛乳茶）与 `tsin-tsu ni-tê`（珍珠奶茶），主轨录制 `tsin-tsu ling-tê`，可在同次棚录时加录两轨备选变体。

---

### 3.4 第 1 章核心词汇与短语音频（Chapter 1 Vocab，`8` 条 — 同步 `chapter1-boba-shop.json`）

| Audio ID | Vocab ID | 台罗原文 | 汉字参考 | 释义（En / Zh） | 目标技能键 | 逐音节本调 → 表层变调 | 常见 Heritage 误区（配音清晰度重点） |
|---|---|---|---|---|---|---|---|
| `aud_ch1_voc_ama` | `voc_ama` | `a-má` | 阿嬤 | grandma / 阿嬷 | `T2`, `1->7` | `a(1→7)` `má(2, final)` | 容易把 `má` 读平（T1）或上扬（T5）；须清晰展现高降 T2 |
| `aud_ch1_voc_tsiahpabe` | `voc_tsiahpabe` | `tsia̍h-pá--bē` | 食飽未 | have you eaten yet? / 吃饱了吗 | `pre-neutral`, `8h->3`, `T2` | `tsia̍h(8h→3)` `pá(2, pre-neutral)` `--bē(0, neutral)` | 容易在轻声 `--bē` 前误把 `pá` 变调成 T1；须清晰保留 `pá` 本调 T2 |
| `aud_ch1_voc_behlim` | `voc_behlim` | `beh lim` | 欲啉 | want to drink / 想喝 | `4h->2`, `T1` | `beh(4h→2)` `lim(1, final)` | 容易保留喉塞音或停在低平；须自然滑出 `4h→2` |
| `aud_ch1_voc_tsitpue` | `voc_tsitpue` | `tsi̍t pue` | 一杯 | one cup / 一杯 | `8p->4`, `T1` | `tsi̍t(8p→4)` `pue(1, final)` | 容易把 `tsi̍t` 维持高短 T8；须干脆落到低短 T4 |
| `aud_ch1_voc_lingte` | `voc_lingte` | `tsin-tsu ling-tê` | 珍珠奶茶 | pearl milk tea / 珍珠奶茶 | `1->7`, `T5` | `tsin(1→7)` `tsu(1→7)` `ling(1→7)` `tê(5, final)` | 容易把尾字 `tê` 压平；须清晰上扬 T5（注：南部/口语变体 `gû-ling-tê` / `ni-tê`） |
| `aud_ch1_voc_maisiunntinn` | `voc_maisiunntinn` | `mài siunn tinn` | 莫傷甜 | not too sweet / 不要太甜 | `3->2`, `1->7`, `T1` | `mài(3→2)` `siunn(1→7)` `tinn(1, final)` | 容易把 `mài` 停在低降 T3；须干脆起跳到高降 T2 |
| `aud_ch1_voc_tosia` | `voc_tosia` | `to-siā` | 多謝 | thank you / 谢谢 | `1->7`, `T7` | `to(1→7)` `siā(7, final)` | 容易把 `to` 吊得过高（T1）；须放松落到中平 T7 |
| `aud_ch1_voc_holim` | `voc_holim` | `hó-lim` | 好啉 | delicious (drink) / 好喝 | `2->1`, `T1` | `hó(2→1)` `lim(1, final)` | 容易沿用单字下滑 T2；须清晰展示 `hó` 变高平 T1 后接高平 `lim` |

---

### 3.5 轻交互程序化音效清单（UI SFX，`6` 条 — 同步 `assets/audio/sfx-engine.js`）

所有 6 条 UI SFX 均遵循「低能量、温暖木质、零刺耳蜂鸣（Never Harsh Buzzer）」原则，已于 `assets/audio/sfx-engine.js`（Tier 1 `production`）通过纯 Web Audio API 实时合成：

| SFX ID | 中文名称 | 声学与听感设计 | App 触发场景 |
|---|---|---|---|
| **`sfx_tap_wood`** | 轻敲木台声 | 短促温润带通滤波木质瞬态敲击（~`320 Hz` 中心频率，快速衰减 `65 ms`） | 点击按钮、`hub_counter`、`hub_menu_board`、`hub_shop_cat` |
| **`sfx_pearl_pop`** | 珍珠轻弹波波声 | 柔和上行正弦滑音（`240 Hz → 520 Hz`，`95 ms` 柔软包络） | 点击 `hub_boba_pot`、获得珍珠奖励、连击计数跳动 |
| **`sfx_cup_clink`** | 陶瓷茶杯轻碰声 | 双泛音柔和陶瓷清脆声（`1180 Hz` + `1780 Hz` 正弦，柔和衰减 `220 ms`） | 递茶成功、A-Ming 干杯庆祝、进入第 1 章开场 |
| **`sfx_tone_correct`** | 声调正确暖木琴 | 柔和两音上行五度木琴/铃音（`C5 523.25 Hz → G5 783.99 Hz`，三角波+正弦叠层） | 声调或变调判断/跟读正确（`feedback-templates.json`: `SUCCESS_CLEAN`） |
| **`sfx_gentle_nudge`** | 温和低木双敲提醒 | 低沉柔和闷木双轻敲（`180 Hz → 155 Hz`，低通柔和包络），绝非游戏报错蜂鸣 | 所有阿嬤非羞辱纠音提醒（`feedback-templates.json` 全部纠错模板） |
| **`sfx_unlock_chime`** | 新角色解锁和弦风铃 | 温暖柔和四音上行大调分解和弦（`C5 → E5 → G5 → C6` 柔美钟琴/木琴） | 解锁 Auntie Lin / Uncle Chen、完成第 1 章大里程碑 |

---

## 补充：第 2 章（林阿姨的小吃巷）棚录清单（Tier 3 `external_required`）

- **对话音频（9 条）**：`aud_ch2_dlg_01` 至 `aud_ch2_dlg_09`（对应 `app/learning/data/chapter2-snack-lane.json`，详见 `docs/learning/04-chapter2-auntie-lin.md`）。
- **核心词汇音频（8 条）**：`aud_ch2_voc_limai`、`aud_ch2_voc_tauhue`、`aud_ch2_voc_tshautauhu`、`aud_ch2_voc_oatsian`、`aud_ch2_voc_titsiatsiah`、`aud_ch2_voc_pautngkhi`、`aud_ch2_voc_banbantsiah`、`aud_ch2_voc_tsiokhotsiah`。
- **交付规格**：与第 1 章一致（48kHz / 24-bit 母带，输出 OGG + MP3，响度 -16 LUFS，未棚录前在 `assets/asset-manifest.json` 诚实保持 `external_required`）。

---

## 补充：第 3 章（陈叔的机车外送）棚录清单（Tier 3 `external_required`）

- **对话音频（9 条）**：`aud_ch3_dlg_01` 至 `aud_ch3_dlg_09`（对应 `app/learning/data/chapter3-scooter-run.json`，详见 `docs/learning/05-chapter3-uncle-chen.md`）。
- **核心词汇音频（8 条）**：`aud_ch3_voc_tantsik`、`aud_ch3_voc_hangakhau`、`aud_ch3_voc_lohhoo`、`aud_ch3_voc_topinguan`、`aud_ch3_voc_tsitma`、`aud_ch3_voc_tsaphuntsing`、`aud_ch3_voc_taigi`、`aud_ch3_voc_binatsai`。
- **交付规格**：与第 1/2 章一致（48kHz / 24-bit 母带，输出 OGG + MP3，响度 -16 LUFS，未棚录前诚实保持 `external_required`）。
