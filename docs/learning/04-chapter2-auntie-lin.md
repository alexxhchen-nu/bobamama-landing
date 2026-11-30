# 第 2 章学习设计规格：林阿姨的小吃巷（Auntie Lin's Snack Lane）

> **数据文件**：`app/learning/data/chapter2-snack-lane.json`
> **解锁前置**：完成第 1 章（`bestRoleplayAccuracy >= 0.70`）且 `T2`、`2->1`、`1->7` 各自达到 `attempts >= 2`、`emaAccuracy >= 0.65`（解锁林阿姨 `auntie`）。
> **通关解锁**：完成第 2 章即以 `ch2_completed` 解锁陈叔（`driver`）。

## 1. 教学目标与 `i+1` 难度曲线

第 2 章承接第 1 章的珍奶铺点单体验，将场景延伸至阿嬤铺子旁的林阿姨小吃摊，采用渐进式 `i+1` 编排：
- **第 1–2 轮（熟客衔接）**：复用第 1 章熟悉的招呼节奏与 `ling-tê` 呼应，快速给予正反馈，同时自然引入 `Lîm a-î`（`5->7`）。
- **第 3–9 轮（进阶变调实战）**：围绕点豆花、臭豆腐、蚵仔煎、内用/打包与赞叹美味展开，重点强化第 1 章覆盖较少的变调规则：
  - `7->3`：`tāu-hue`（豆花）、`tāu-hū`（豆腐）、`tī tsia`（在这）、`bān-bān`（慢慢）
  - `3->2`：`tshàu-tāu-hū`（臭豆腐）、`mài`（不要）
  - `5->7`（兼容北部腔 `5->3`）：`Lîm a-î`、`ô-á-tsian`、`puânn`、`tsuân-pōo`
  - `4p->8`：`tsiok hó-tsia̍h`（足好食/超好吃）、`kap`（和）
  - `8h->3` / `8p->4`：`tsia̍h tāu-hue`、`tsi̍t uánn`、`tsi̍t puânn`
  - `pre-neutral` 轻声前保留：`tsē--lah`、`pau--tńg-khì`、`lâi--ah`、`hó--ah`

## 2. 9 轮完整对话与音频 ID

| 轮次 | 对话 ID | 音频 ID | 说话人 | 台罗（Tâi-lô） | 汉字参考 | 中文意译 |
|---|---|---|---|---|---|---|
| 1 | `ch2_dlg_01` | `aud_ch2_dlg_01` | Auntie Lin | Lâi-tsē--lah! Lîm a-î tsia ū sio tāu-hue! | 來坐啦！林阿姨遮有燒豆花！ | 来坐啦！林阿姨这儿有热豆花！ |
| 2 | `ch2_dlg_02` | `aud_ch2_dlg_02` | You | Lîm a-î hó! Guá tú-tsiah lim ling-tê. | 林阿姨好！我拄才啉奶茶。 | 林阿姨好！我刚刚喝了奶茶。 |
| 3 | `ch2_dlg_03` | `aud_ch2_dlg_03` | Auntie Lin | Lí beh tsia̍h tāu-hue á-sī ô-á-tsian? | 你欲食豆花抑是蚵仔煎？ | 你想吃豆花还是蚵仔煎？ |
| 4 | `ch2_dlg_04` | `aud_ch2_dlg_04` | A-Ming | A-î ê tāu-hue kap tshàu-tāu-hū tsiok hó-tsia̍h--ooh! | 阿姨的豆花佮臭豆腐足好食喔！ | 阿姨的豆花和臭豆腐超好吃喔！ |
| 5 | `ch2_dlg_05` | `aud_ch2_dlg_05` | You | Guá beh tsi̍t uánn tāu-hue, mài siunn tinn. | 我欲一碗豆花，莫傷甜。 | 我要一碗豆花，不要太甜。 |
| 6 | `ch2_dlg_06` | `aud_ch2_dlg_06` | Auntie Lin | Beh tī tsia tsia̍h, á-sī pau--tńg-khì? | 欲佇遮食，抑是包轉去？ | 要在这里吃，还是打包带走？ |
| 7 | `ch2_dlg_07` | `aud_ch2_dlg_07` | You | Tī tsia tsia̍h! Koh beh tsi̍t puânn tshàu-tāu-hū. | 佇遮食！閣欲一盤臭豆腐。 | 在这里吃！还要一盘臭豆腐。 |
| 8 | `ch2_dlg_08` | `aud_ch2_dlg_08` | Auntie Lin | Lâi--ah! Tsuân-pōo hó--ah, bān-bān tsia̍h! | 來矣！全部好矣，慢慢食！ | 来啦！全部都好了，慢慢吃！ |
| 9 | `ch2_dlg_09` | `aud_ch2_dlg_09` | You | Tsiok hó-tsia̍h! To-siā Lîm a-î! | 足好食！多謝林阿姨！ | 超好吃！谢谢林阿姨！ |

## 3. 8 个核心词汇音频 ID

- `aud_ch2_voc_limai` — `Lîm a-î`（林阿姨）
- `aud_ch2_voc_tauhue` — `tāu-hue`（豆花）
- `aud_ch2_voc_tshautauhu` — `tshàu-tāu-hū`（臭豆腐）
- `aud_ch2_voc_oatsian` — `ô-á-tsian`（蚵仔煎）
- `aud_ch2_voc_titsiatsiah` — `tī tsia tsia̍h`（佇遮食）
- `aud_ch2_voc_pautngkhi` — `pau--tńg-khì`（包轉去）
- `aud_ch2_voc_banbantsiah` — `bān-bān tsia̍h`（慢慢食）
- `aud_ch2_voc_tsiokhotsiah` — `tsiok hó-tsia̍h`（足好食）
