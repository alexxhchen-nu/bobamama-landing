# 第 3 章学习设计规格：陈叔的机车外送（Uncle Chen's Scooter Run）

> **数据文件**：`app/learning/data/chapter3-scooter-run.json`
> **解锁前置**：林阿姨（`auntie`）已解锁，且满足（完成第 2 章 **或** `>=5` 项掌握度 `>=0.75` 且 `reviewSessionsCompleted >= 3`）解锁陈叔（`driver`）。
> **定位**：前 3 章集大成收官章，综合覆盖全部 7 调与全部 10 条变调/轻声边界规则。

## 1. 9 轮完整对话与音频 ID

| 轮次 | 对话 ID | 音频 ID | 说话人 | 台罗（Tâi-lô） | 汉字参考 | 中文意译 |
|---|---|---|---|---|---|---|
| 1 | `ch3_dlg_01` | `aud_ch3_dlg_01` | Uncle Chen | A-má, tāu-hue kap ling-tê tsuân-pōo pau hó--ah--bô? | 阿嬤，豆花佮奶茶全部包好矣無？ | 阿嬷，豆花和奶茶全部包好了没？ |
| 2 | `ch3_dlg_02` | `aud_ch3_dlg_02` | You | Tân tsik hó! A-má kóng beh sàng khì hāng-á-kháu. | 陳叔好！阿嬤講欲送去巷仔口。 | 陈叔好！阿嬷说要送到巷口。 |
| 3 | `ch3_dlg_03` | `aud_ch3_dlg_03` | Uncle Chen | Thinn-khì beh lo̍h-hōo--ah, guá kín khiâ oo-tóo-bái khì! | 天氣欲落雨矣，我緊騎歐兜邁去！ | 天气快下雨了，我赶紧骑机车去！ |
| 4 | `ch3_dlg_04` | `aud_ch3_dlg_04` | Bobamama | Tân tsik, lōo-bīn kút, mài khiâ siunn kín--ooh! | 陳叔，路面滑，莫騎傷緊喔！ | 陈叔，路面滑，别骑太快喔！ |
| 5 | `ch3_dlg_05` | `aud_ch3_dlg_05` | You | Tuì tò-pîng uan, tsi̍t-ē-á tō kàu--ah! | 對倒爿彎，一下仔就到矣！ | 往左边转，一会儿就到了！ |
| 6 | `ch3_dlg_06` | `aud_ch3_dlg_06` | Uncle Chen | Bô būn-tê! Guá tsit-má tshut-mn̂g, tsa̍p hun-tsing tō tńg--lâi. | 無問題！我這馬出門，十分鐘就轉來。 | 没问题！我现在出门，十分钟就回来。 |
| 7 | `ch3_dlg_07` | `aud_ch3_dlg_07` | You | Tńg--lâi tsiah koh lim tsi̍t pue sio tê! | 轉來才閣啉一杯燒茶！ | 回来再喝一杯热茶！ |
| 8 | `ch3_dlg_08` | `aud_ch3_dlg_08` | Uncle Chen | Lí ê Tâi-gí tsiok tshing-tshó! Ta̍k-ke lóng thiann ū--ooh! | 你的臺語足清楚！逐家攏聽有喔！ | 你的台语超清楚！大家都听得懂喔！ |
| 9 | `ch3_dlg_09` | `aud_ch3_dlg_09` | You | Tân tsik sūn-hong! Lán bîn-á-tsài koh lâi khui-káng! | 陳叔順風！咱明仔載閣來開講！ | 陈叔顺风！我们明天再来聊天！ |

## 2. 8 个核心词汇音频 ID

- `aud_ch3_voc_tantsik` — `Tân tsik`（陳叔）
- `aud_ch3_voc_hangakhau` — `hāng-á-kháu`（巷仔口）
- `aud_ch3_voc_lohhoo` — `lo̍h-hōo--ah`（落雨矣）
- `aud_ch3_voc_topinguan` — `tuì tò-pîng uan`（對倒爿彎）
- `aud_ch3_voc_tsitma` — `tsit-má tshut-mn̂g`（這馬出門）
- `aud_ch3_voc_tsaphuntsing` — `tsa̍p hun-tsing`（十分鐘）
- `aud_ch3_voc_taigi` — `Tâi-gí tsiok tshing-tshó`（臺語足清楚）
- `aud_ch3_voc_binatsai` — `bîn-á-tsài koh lâi`（明仔載閣來）
