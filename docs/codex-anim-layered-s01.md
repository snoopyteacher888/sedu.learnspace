# 給 Codex 的指令：情境 1「走廊上有人擋路」分層動畫素材（樣品）

**使用方法**：把下面「指令」整段複製，貼給 Codex。

---

## 指令

請在 GitHub 倉庫 `snoopyteacher888/sedu.learnspace` 的 **`animation-assets-original` 分支**，為社會技巧情境 S01（走廊上有人擋路）畫一套「分層動畫」素材：**一張沒有人的背景＋多張去背的角色**。網站會把角色疊在背景上，讓角色走路、轉頭、說話時嘴巴開合、眨眼。

**重要：所有工作都在 `animation-assets-original` 分支上做，不要推到 `main`，也不要開 PR。** 開始前先執行 `git checkout animation-assets-original`。

### 先看參考
- 打開 `social-skills/animation-assets/S01_hall/` 現有的 Frame_01～Frame_45，**畫風、光線、配色、角色外型要一模一樣**（溫暖日系手繪動畫風）。
- 角色外型照 `social-skills/animation-assets/frame-list.json` 的 `cast`：喬治、小晴、阿明。**不要加新角色。**
- 不要文字、對話框、漫畫符號、浮水印。

### 一、背景（1 張）
- `bg_hall_wide.png`：同一條走廊，**完全沒有人**。尺寸 **2508 × 941**（比原本寬 1.5 倍，網站會左右移動鏡頭）。
- 左側採光窗、右側教室門、遠端轉角，和 Frame_01 同一個地方，只是畫面往左右延伸。
- 地板要清楚、平坦，角色會站在畫面下方約 80%～92% 高度的位置。

### 二、角色（去背 PNG）

**每一張角色圖都要遵守**
- **背景完全透明**（有 alpha 通道）。無法直接透明時，先畫在純綠色 #00FF00 上再去背，邊緣不能留綠邊或白邊。不要地上的影子。
- 畫布一律 **1024 × 1536**（直的），**全身**，角色水平置中。
- **腳底一律貼在 y = 1480 的位置**，頭頂不能超出畫布。三個小孩身高差不多（喬治頭頂大約在 y = 200）。
- 同一個角色的每一張，**大小、比例、衣服、髮型完全一樣**，只有動作或表情不同。

**「成對」的圖最重要**（檔名有 `_open`／`_closed`／`_blink` 的）
- 先畫好 `_closed`（嘴巴閉著），再用「編輯圖片」的方式**只改嘴巴**做出 `_open`（嘴巴微張說話），只改眼睛做出 `_blink`（閉眼）。
- 這幾張除了嘴巴或眼睛，**其他每個地方都不能動**：位置、大小、姿勢、頭髮、衣服、光影都要完全重疊。網站會快速切換這幾張，只要有一點點位移就會抖動。
- 做完請用程式檢查：同一組的兩張圖，有差異的像素只能在臉部的小範圍內。

| 檔名 | 角色 | 動作 |
|---|---|---|
| `george_walk_1.png` | 喬治 | 側面朝右走路，左腳在前；表情有點急 |
| `george_walk_2.png` | 喬治 | 同上，右腳在前（和 walk_1 交替就是走路） |
| `george_rush.png` | 喬治 | 側面朝右，身體前傾快跑（錯誤示範用） |
| `george_side_closed.png` | 喬治 | 側面朝右站定，嘴巴閉著 |
| `george_side_blink.png` | 喬治 | 同上，只改成閉眼 |
| `george_look.png` | 喬治 | 站定，頭轉向觀眾這邊，看看旁邊有沒有路 |
| `george_ask_closed.png` | 喬治 | 側面朝右，一手微微舉起（請借過的手勢），嘴巴閉著 |
| `george_ask_open.png` | 喬治 | 同上，只改成嘴巴微張說話 |
| `george_sorry.png` | 喬治 | 側面朝右，輕輕低頭鞠躬說對不起 |
| `george_front_closed.png` | 喬治 | 正面朝觀眾站著，自然微笑，雙手自然放下（說明、示範用），嘴巴閉著 |
| `george_front_open.png` | 喬治 | 同上，只改成嘴巴張開說話 |
| `george_front_blink.png` | 喬治 | 同上（嘴巴閉著），只改成閉眼 |
| `george_thumbs.png` | 喬治 | 正面朝觀眾，微笑比大拇指 |
| `qing_talk_closed.png` | 小晴 | 側面朝左，拿著卡片給阿明看，嘴巴閉著 |
| `qing_talk_open.png` | 小晴 | 同上，只改成嘴巴張開說話 |
| `qing_blink.png` | 小晴 | 同 talk_closed，只改成閉眼 |
| `qing_turn.png` | 小晴 | 頭轉向左後方（看喬治），表情平靜 |
| `qing_step.png` | 小晴 | 往畫面右邊側移半步讓路 |
| `ming_listen_closed.png` | 阿明 | 側面朝右，看著小晴的卡片，嘴巴閉著 |
| `ming_listen_open.png` | 阿明 | 同上，只改成嘴巴張開說話 |
| `ming_blink.png` | 阿明 | 同 listen_closed，只改成閉眼 |
| `ming_turn.png` | 阿明 | 頭轉向左邊（看喬治），表情平靜 |
| `ming_step.png` | 阿明 | 往畫面右後方側移半步讓路，微笑點頭 |
| `ming_hurt.png` | 阿明 | 被撞到，手摸著肩膀、皺眉 |

（說明：小晴站在右邊、面向左；阿明站在小晴左邊、面向右，兩人面對面聊天，擋住走廊中間。喬治從畫面左邊走進來。）

### 三、放進倉庫
1. 全部放在 `social-skills/animation-assets/S01_hall/layers/`。
2. 檢查：每張角色圖四個角落都是完全透明（alpha = 0），尺寸都是 1024 × 1536；成對的圖差異只在臉部。
3. 另外做一張 `layers/preview.png`：把背景縮小，再把幾個角色疊上去，確認大小比例和站的高度看起來對。
4. commit（例如「S01 分層動畫素材」），推到 **`animation-assets-original` 分支**。
5. 推完告訴老師，老師再請 Claude 接進網站。
