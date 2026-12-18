# 給 Codex 的指令：情境 2～15 分層動畫素材

**使用方法**：圖很多，請 Codex **一次做一批**，做完推上去，再貼下一批：
- 第 1 批：S02、S03、S04
- 第 2 批：S05、S06、S07
- 第 3 批：S08、S09、S10
- 第 4 批：S11、S12、S13
- 第 5 批：S14、S15

每次貼給 Codex 的內容＝下面的「共同規定」＋那一批的情境。

---

## 共同規定（每一批都要一起貼）

請在 GitHub 倉庫 `snoopyteacher888/sedu.learnspace` 的 **`animation-assets-original` 分支**，照情境 S01 的做法，為指定的情境畫「分層動畫」素材：**沒有人的寬背景＋去背的角色**。網站會把角色疊在背景上，讓角色走路、轉頭、說話時嘴巴開合、眨眼。

**重要：所有工作都在 `animation-assets-original` 分支上做，不要推到 `main`，也不要開 PR。** 開始前先執行 `git checkout animation-assets-original`。

### 先看參考
- **S01 的成品是標準**：`social-skills/animation-assets/S01_hall/layers/`（背景、角色大小、站的高度、透明度都照它做）。
- 每個情境的畫風、光線、場景、角色外型，照該情境資料夾現有的 Frame_01～Frame_45，以及 `frame-list.json` 的 `cast`。**不要加新角色。**
- 不要文字、對話框、漫畫符號、浮水印。學習單、書本、便條紙上不要有看得懂的字。

### 背景
- 尺寸 **2508 × 941**（比一般畫面寬 1.5 倍，網站會左右移動鏡頭），**完全沒有人**。
- 和該情境 Frame_01 同一個地方，往左右延伸。
- **有人坐著的那張桌椅不要畫在背景裡**（那個位置空著），因為桌椅會和坐著的角色畫在同一張圖。其他沒人坐的桌椅照常畫。
- 地板要平坦清楚，站著的角色腳會在畫面高度約 80%～95% 的地方。

### 角色圖
- **背景完全透明**（alpha 通道），不要地上的影子。無法直接透明時，先畫在純綠色 #00FF00 上再去背，邊緣不能留綠邊或白邊。
- 一般尺寸 **1024 × 1536**。檔名結尾是 `_w` 的是「寬版」：**1536 × 1536**（給「坐在桌子前」「蹲下」「兩人在同一張」這種比較寬的圖）。
- **腳底（或椅腳、桌腳）一律貼在 y = 1480**；角色水平置中。
- **比例和 S01 一樣**：小孩站直時頭頂大約在 y = 200；老師、店員、爸爸媽媽是大人，頭頂大約在 y = 20。坐著、蹲著的人照實際姿勢變矮。
- 同一個角色的每一張，**大小、比例、衣服、髮型完全一樣**，只有動作或表情不同。
- 寫「朝右」＝臉朝畫面右邊；「朝左」＝臉朝畫面左邊；「正面」＝面向觀眾。

### 成對的圖（最重要）
- 檔名有 `_closed`／`_open`／`_blink` 的是同一組：先畫 `_closed`（嘴巴閉著），再用「編輯圖片」**只改嘴巴**做出 `_open`（嘴巴微張說話），**只改眼睛**做出 `_blink`（閉眼）。
- 同一組除了嘴巴或眼睛，**其他每個地方都不能動**。做完請用程式檢查：兩張圖有差異的像素只能在臉部小範圍內。S01 的成對圖就是這樣做的，可以參考。
- `_1`／`_2` 是走路的兩步（左腳在前／右腳在前），兩張大小和位置要一致。

### 可以直接沿用，不用重畫
- 白天的學校場景（教室、走廊、操場、文具店），**喬治站著、走路、正面說明、比讚**都沿用 S01 的圖：`george_walk_1/2`、`george_side_*`、`george_look`、`george_ask_*`、`george_front_*`、`george_thumbs`、`george_sorry`。下面只列每個情境「新的動作」。
- **導師**的共用動作在 S02 畫一次（放在 `S02_call/layers/`），S05、S06、S08、S11 直接沿用。

### 放進倉庫
1. 每個情境放在 `social-skills/animation-assets/<資料夾>/layers/`，例如 `S02_call/layers/`。
2. 檢查：角色圖四個角落都是透明（alpha = 0）；尺寸對；成對的圖差異只在臉部。
3. 每個情境做一張 `layers/preview.png`：背景縮小，疊上幾個角色，確認大小比例和站的高度看起來對。
4. 每做完一批就 commit（例如「S02–S04 分層動畫素材」），推到 **`animation-assets-original` 分支**。
5. 推完告訴老師，老師再請 Claude 接進網站。

---

## 第 1 批

### S02_call 老師叫我的時候（教室：窗在左、黑板在後，老師在左前方，喬治坐中間，小如坐右邊）
- 背景 `bg.png`：教室，喬治和小如的桌椅位置空著。
- 喬治（坐在自己的桌椅前，桌椅畫在同一張，寬版，正面偏右）：
  `george_seat_twirl_1_w`、`george_seat_twirl_2_w`（低頭看著手上轉動的鉛筆，兩張的筆轉到不同角度）、`george_seat_twirl_blink_w`（同 twirl_1，只改閉眼）、
  `george_seat_look_closed_w`／`_open_w`／`_blink_w`（抬頭看老師，手上還拿著筆）、
  `george_seat_ready_closed_w`／`_open_w`／`_blink_w`（筆平放桌上，背挺直坐好，看著老師）、
  `george_seat_nod_w`（點頭）、`george_seat_frown_open_w`（皺眉反駁，嘴張開，手握筆）
- 小如（坐在自己的桌椅前，寬版，朝左偏正面）：`ru_seat_closed_w`／`_blink_w`（專心聽課）、`ru_seat_turn_w`（轉頭看喬治）
- **導師共用動作**（站著，朝右）：`teacher_closed`／`_open`／`_blink`（自然站著說話）、`teacher_call_closed`／`_open`（手掌微抬叫人）、`teacher_walk_1`／`_2`（朝右走）、`teacher_nod`（點頭微笑）、`teacher_calm_open`（手掌向下、平靜說話）、`teacher_crouch_closed_w`／`_open_w`（蹲低、手指著前方的桌面說明，寬版）、`teacher_listen`（微微彎腰專心聽）

### S03_oops 弄掉別人的東西（教室美勞桌：喬治在左、大偉在右，蠟筆盒在兩人之間的桌邊）
- 背景 `bg.png`：教室，美勞桌照畫（是共用的大桌子），旁邊沒有人。
- 道具（去背，1024 × 1024，畫在中間）：`prop_box`（蓋好的蠟筆盒）、`prop_box_tilt`（傾斜往下掉的蠟筆盒）、`prop_crayons_floor`（散在地上的幾支蠟筆）
- 喬治（站在桌子左邊，朝右）：`george_table_closed`／`_open`／`_blink`、`george_reach`（手臂伸向桌子遠處）、`george_freeze`（手停在半空，嚇一跳）、`george_look_down`（低頭看地上）、`george_squat_pick_w`（蹲下撿蠟筆）、`george_hold_box`（雙手捧著蠟筆盒站起來）、`george_shrug_open`（攤手說「不是故意的」）、`george_look_away`（轉開目光，假裝不是自己）
- 大偉（站在桌子右邊，朝左）：`wei_closed`／`_open`／`_blink`、`wei_disappointed`（看喬治又看地上，失望）、`wei_squat_alone_w`（自己蹲下撿蠟筆）、`wei_smile`（放鬆微笑）

### S04_join 我也想一起玩（操場邊：左側步道、中間球場，右側小晴和阿明傳球）
- 背景 `bg.png`：操場邊，沒有人。
- 道具：`prop_ball`（球，去背，512 × 512）
- 喬治（新動作）：`george_ready`（雙手準備接球，朝右）、`george_catch`（抱著球微笑，朝右）、`george_grab`（快步靠近、手伸出去搶球，朝右）、`george_hesitate`（手抬一半又放下，表情猶豫，朝右）
- 小晴（朝左，面向阿明）：`qing_play_closed`／`_open`／`_blink`（站著準備接球）、`qing_throw`（把球拋出去的動作）、`qing_turn`（轉頭看喬治）、`qing_stop`（停下動作，有點不安）
- 阿明（朝右，面向小晴；站在小晴左邊）：`ming_play_closed`／`_open`／`_blink`（站著）、`ming_catch`（雙手接住球）、`ming_point_space_open`（點頭，手指向旁邊的空位邀請）、`ming_hug_ball`（抱緊球往後退半步）、`ming_toss_left`（轉向左邊，把球輕輕拋出去）

---

## 第 2 批

### S05_laugh 被笑的時候（教室：喬治站在座位旁讀課本，大偉在右後方坐著，小如更右邊，老師在前方）
- 背景 `bg.png`：教室，喬治、大偉、小如的桌椅位置空著。
- 喬治（站在自己桌子旁，桌子畫在同一張，寬版，正面偏右）：`george_read_closed_w`／`_open_w`／`_blink_w`（雙手拿課本讀）、`george_tense_w`（眉頭皺、手抓緊書、肩膀繃起）、`george_breathe_in_w`（閉眼吸氣，胸口抬起）、`george_breathe_out_w`（吐氣，肩膀放下）
- 喬治（離開桌子，站著）：`george_firm_closed`／`_open`（轉向右邊，平靜但認真地說「我不喜歡你這樣」）、`george_to_teacher_open`（轉向左邊對老師說話）、`george_lunge`（朝右身體前傾、手臂繃緊，想衝過去）、`george_argue_open`（朝右皺眉大聲爭辯）
- 大偉（坐在自己的桌椅前，寬版，朝左）：`wei_seat_closed_w`／`_open_w`／`_blink_w`、`wei_seat_smirk_w`（露出嘲笑的表情）、`wei_seat_serious_w`（笑容收起，認真看）、`wei_seat_tense_w`（肩膀繃起，也想吵）
- 小如（坐在自己的桌椅前，寬版）：`ru_seat_closed_w`／`_blink_w`、`ru_seat_worry_w`（擔心地看）
- 導師：沿用 S02，另外畫 `teacher_stop_palm`（在安全距離外，開掌示意停下）

### S06_help 不會的時候（教室：喬治坐中間，小如坐右邊，老師在左前方；學習單上不要有字）
- 背景 `bg.png`：教室，喬治和小如的桌椅位置空著。
- 喬治（坐在自己的桌椅前，寬版，正面偏左）：`george_seat_work_closed_w`／`_blink_w`（看學習單、握著筆）、`george_seat_confused_w`（皺眉，筆停在紙上方）、`george_seat_draw_w`（在草稿區畫記號）、`george_seat_raise_w`（筆放下、舉手）、`george_seat_point_closed_w`／`_open_w`（指著學習單向老師說明）、`george_seat_nod_w`（點頭，重新握筆）、`george_seat_thanks_open_w`（抬頭微笑說謝謝）、`george_seat_slump_w`（趴在手臂上放棄）、`george_seat_peek_w`（身體往右傾，偷看小如的紙）
- 小如（坐在自己的桌椅前，寬版，朝左偏正面）：`ru_seat_work_w`／`ru_seat_work_blink_w`（寫學習單）、`ru_seat_cover_w`（用手護住學習單，表情不自在）
- 導師：沿用 S02。

### S07_nose 鼻子不舒服（教室和旁邊的洗手台：喬治坐中間、小晴坐右邊）
- 背景 `bg.png`：寬背景左邊是教室（喬治、小晴的桌椅位置空著，桌角有衛生紙盒的那張桌子跟喬治畫在一起），**右邊延伸到走廊的洗手台和垃圾桶**。
- 喬治（坐在自己的桌椅前，桌上有衛生紙盒，寬版，正面偏右）：`george_seat_closed_w`／`_blink_w`（聽課）、`george_seat_itch_w`（鼻子癢，皺眉停住）、`george_seat_tissue_w`（從紙盒抽出一張衛生紙）、`george_seat_wipe_w`（頭轉向沒有人的一邊，用衛生紙輕擦鼻子）、`george_seat_finger_w`（手指抬到鼻子前面，**不碰到鼻孔**）、`george_seat_shirt_w`（手往衣襬靠近）
- 喬治（站著）：`george_throw`（把摺好的衛生紙丟進垃圾桶，朝右）、`george_wash_1`、`george_wash_2`（在洗手台前洗手，手心手背交替，兩張只差手的動作，朝右）、`george_dry`（擦乾手）
- 小晴（坐在自己的桌椅前，寬版，朝左偏正面）：`qing_seat_closed_w`／`_blink_w`（聽課）、`qing_seat_away_w`（移開目光，有點不自在）、`qing_seat_worry_w`（擔心）

---

## 第 3 批

### S08_share 好多話想說（教室自然課：老師在左前方、喬治坐中間、小如坐右邊；桌上有便條紙）
- 背景 `bg.png`：教室，喬治和小如的桌椅位置空著；黑板上貼一張動物圖（不要字）。
- 喬治（坐在自己的桌椅前，桌上有便條紙和鉛筆，寬版，正面偏左）：`george_seat_closed_w`／`_blink_w`（聽課）、`george_seat_excited_w`（眼睛發亮、身體前傾、嘴巴快張開）、`george_seat_hold_w`（抿嘴忍住）、`george_seat_raise_w`（舉手等待）、`george_seat_write_w`（低頭在便條紙上畫記號）、`george_seat_share_closed_w`／`_open_w`（抬頭簡短分享）、`george_seat_blurt_open_w`（沒舉手就前傾大聲說）、`george_seat_whisper_open_w`（轉向右邊對小如說話）
- 小如（坐在自己的桌椅前，寬版，朝左偏正面）：`ru_seat_closed_w`／`_blink_w`、`ru_seat_listen_w`（轉頭聽喬治說話）、`ru_seat_awkward_w`（左右看，很為難）
- 導師：沿用 S02，另外畫 `teacher_point_board`（手指著黑板上的動物圖）

### S09_prank 想捉弄同學（教室下課：喬治在左、阿明在中間整理桌子、小晴和大偉在右邊）
- 背景 `bg.png`：教室，阿明的桌椅位置空著。
- 道具：`prop_note`（一張空白便條紙，去背，512 × 512）
- 喬治（站著，新動作，朝右）：`george_note_grin`（拿著空白便條紙，調皮地笑）、`george_note_stick`（手伸向前方，要把紙貼到別人背上）、`george_think`（手托下巴思考）、`george_invite_closed`／`_open`（開掌邀請「一起玩」）、`george_chair_reach`（手伸向椅背）、`george_laugh`（開心地笑）
- 阿明：`ming_seat_tidy_w`（坐在自己的桌椅前整理桌面，背對左邊，寬版）、`ming_seat_turn_w`（坐著轉頭看左邊，寬版）、`ming_stand_closed`／`_open`／`_blink`（站起來，朝左）、`ming_stand_smile`（點頭微笑）、`ming_stand_sad`（背上貼著紙條，疑惑難過，朝左）
- 小晴（朝左）：`qing_closed`／`_blink`、`qing_stop_palm`（開掌示意「停」）、`qing_smile`
- 大偉（朝左）：`wei_closed`／`_blink`、`wei_uneasy`（表情不安）、`wei_smile`

### S10_friend 同學不理我（操場旁樹蔭長椅：小如在右中景坐著看書，喬治從左側步道走近，阿明在遠處）
- 背景 `bg.png`：樹蔭長椅（長椅照畫，沒有人坐）、步道、遠處操場。
- 喬治（新動作，朝右）：`george_wave_closed`／`_open`（輕輕揮手打招呼）、`george_wait`（雙手自然垂下，耐心等）、`george_talk_closed`／`_open`（開掌手勢聊書的話題）、`george_reach_book`（手伸向書）、`george_angry_open`（皺眉轉身半步說氣話）、`george_think`（停下來想一想）
- 小如（坐在長椅上，寬版，朝左偏正面）：`ru_bench_read_w`／`ru_bench_read_blink_w`（低頭專心看書）、`ru_bench_look_closed_w`／`_open_w`／`_blink_w`（抬頭微笑，書合起一半）、`ru_bench_surprise_w`（驚訝地把書抱在胸前）
- 阿明（小小的遠景）：`ming_far_wave`（在遠處揮手，朝左）

---

## 第 4 批

### S11_busy 老師在忙的時候（教室：老師在左中景彎腰教大偉，喬治從右邊拿學習單走過來）
- 背景 `bg.png`：教室，大偉的桌椅位置空著。
- 大偉（坐在自己的桌椅前，寬版，朝右偏正面）：`wei_seat_work_w`／`wei_seat_work_blink_w`（寫作業）、`wei_seat_stop_w`（停筆，被打斷）
- 導師（在大偉桌旁）：`teacher_help_closed`／`_open`／`_blink`（彎腰看大偉的作業說明，朝左）、`teacher_turn_closed`／`_open`（抬頭轉向右邊看喬治）
- 喬治（拿著學習單，朝左）：`george_sheet_walk_1`、`george_sheet_walk_2`（拿學習單走路）、`george_sheet_wait`／`george_sheet_wait_blink`（停在一步外，嘴閉著耐心等）、`george_sheet_mark`（低頭用手指標記不會的地方）、`george_sheet_ask_closed`／`_open`（把學習單抬到胸前，指著問題說話）、`george_sheet_tug`（手指拉老師的衣角）、`george_sheet_sad`（低頭把學習單收低，想放棄）

### S12_truth 說實話（操場邊空地：喬治在左、大偉在右，老師從左後方走來，小如在遠處）
- 背景 `bg.png`：操場邊空地，沒有人。
- 喬治（新動作）：`george_frown`（皺眉，朝右）、`george_push`（手掌輕碰前方的人的上臂，朝右；動作輕，不要打人的感覺）、`george_look_hand`（看著自己的手）、`george_down`（目光往下、猶豫）、`george_breathe`（閉眼慢慢吸氣，肩膀放低）、`george_admit_closed`／`_open`／`_blink`（手掌放胸口承認，朝左看老師）、`george_bow_right`（朝右輕輕低頭道歉）、`george_listen`（朝右專心聽）、`george_blame_open`（手指向右邊，怪別人）、`george_silent`（低頭、雙手緊握）
- 大偉（朝左）：`wei_closed`／`_open`／`_blink`、`wei_step_back`（退半步站穩，不舒服）、`wei_upset`、`wei_calm`
- 導師（戶外光線）：`teacher_out_walk_1`、`teacher_out_walk_2`（朝右走）、`teacher_out_kneel_closed_w`／`_open_w`／`_blink_w`（單膝蹲低平視、開掌詢問，朝右，寬版）、`teacher_out_listen`（站著平靜聽）
- 小如：`ru_far`（遠處站著看，小小的）、`ru_explain_open`（走到老師旁邊平靜說明，朝左）

### S13_shop 東西要付錢（文具店：左邊展示架、中間通道、右邊收銀櫃台；喬治在左中、老師在左後、小如在中後、店員在右）
- 背景 `bg.png`：文具店，櫃台照畫（店員站在櫃台後面那個位置空著）。
- 道具：`prop_keychain`（房屋造型鑰匙圈，去背，512 × 512）
- 喬治（新動作）：`george_reach_shelf`（手伸向展示架，朝左）、`george_keychain_closed`／`_open`／`_blink`（拿著鑰匙圈在胸前看，很喜歡，正面）、`george_show_open`（把鑰匙圈拿給左邊的老師看並問，朝左）、`george_wallet`（拿出自己的零錢包看硬幣）、`george_pay`（站在櫃台前伸手付錢，朝右）、`george_thanks_open`（朝右微笑說謝謝）、`george_pocket`（拿著鑰匙圈靠近口袋、看看四周）、`george_demand_open`（皺眉把東西舉向老師，朝左）
- 導師（店裡光線，朝右）：`teacher_shop_closed`／`_open`／`_blink`、`teacher_shop_nod`、`teacher_shop_palm_open`（開掌平靜說明界線）
- 店員（站在櫃台後面，畫到腰部以上就好，下半身被櫃台擋住，朝左）：`clerk_closed`／`_open`／`_blink`、`clerk_take`（伸手收錢）、`clerk_give`（把東西交給客人）、`clerk_remind_open`（開掌平靜提醒）
- 小如：`ru_browse`（在展示架前看東西，背對一點）

---

## 第 5 批

### S14_phone 想要的東西拿不到（傍晚家門口＋喬治的房間）
- 背景 `bg_door.png`：傍晚家門口，左邊膝蓋高的紅磚矮牆，右邊米白房子、木門、窗、門邊盆栽。`bg_room.png`：喬治的房間，左邊床、右邊書桌和窗（傍晚）。兩張都是 2508 × 941，沒有人。
- 喬治（傍晚光線，背著書包）：`george_bag_walk_1`、`george_bag_walk_2`（朝右走）、`george_bag_closed`／`_open`／`_blink`（站著，朝右）、`george_bag_reach`（伸手要手機）、`george_bag_sad`（失望）、`george_bag_angry`（握拳、肩膀繃緊、嘴抿緊，腳還站在原地）、`george_bag_breathe`（閉眼，手放胸口和肚子深呼吸）、`george_bag_feel_closed`／`_open`（手放胸口，難過地說出感覺）、`george_bag_point`（指向家門）、`george_bag_stomp`（跺腳大哭）、`george_bag_sit_wall_w`（坐在膝蓋高的矮牆上，雙手抱胸生氣，寬版）
- 喬治（沒背書包）：`george_walk_1`、`george_walk_2`（朝左走）、`george_closed`／`_open`／`_blink`（站著，朝右）、`george_nod`（點頭）
- 喬治（房間）：`george_bed_breathe_w`／`george_bed_blink_w`（坐在床邊閉眼深呼吸，床畫在背景裡，寬版）、`george_room_stand`（站起來，表情放鬆）
- 媽媽（朝左）：`mom_closed`／`_open`／`_blink`（拿著手機站著）、`mom_shake`（溫和搖頭，把手機收到身側）、`mom_nod`、`mom_crouch_closed_w`／`_open_w`（蹲低和喬治一樣高，專心聽，寬版）、`mom_little_open`（微笑，用拇指和食指比「一點點時間」）、`mom_worried_reach`（快步走近、手伸出、表情擔心）、`mom_pat_george_w`（媽媽摸摸喬治的頭，兩人在同一張，寬版）

### S15_fire 火很危險（晚上家裡客廳＋喬治的房間）
- 背景 `bg_living.png`：晚上的客廳，右邊鼠尾草綠沙發和窗（沙發沒有人坐），左前方木頭矮桌（**矮桌上不要放打火機**），牆上兩張小畫，溫暖燈光。`bg_room.png`：晚上的喬治房間，床、書桌、窗。兩張都是 2508 × 941，沒有人。
- 道具：`prop_lighter`（一個沒有點火的打火機，去背，512 × 512）。**整個情境都不能有火焰、火花或點火的動作。**
- 喬治（晚上室內光線）：`george_walk_1`、`george_walk_2`（朝右走）、`george_closed`／`_open`／`_blink`（站著，朝右）、`george_reach`（伸手要平板）、`george_angry`（皺眉握拳）、`george_teary`（難過、眼眶有點紅）、`george_feel_closed`／`_open`（手放胸口說出感覺）、`george_point_room`（指向左邊房間方向）、`george_lighter`（手上拿著沒點火的打火機舉在胸前，表情生氣，朝左）、`george_regret`（低頭後悔）、`george_stomp`（跺腳大哭）、`george_floor_kick_w`（坐在地上踢腳哭鬧，寬版）、`george_hug_knees_w`（哭累了抱膝坐在地上，寬版）、`george_nod`
- 喬治（房間）：`george_bed_breathe_w`／`george_bed_blink_w`（坐在床邊閉眼深呼吸，寬版）、`george_pillow_w`（抱著枕頭安靜坐著，寬版）、`george_room_stand`（站起來，表情放鬆）
- 爸爸：`dad_sofa_closed_w`／`_open_w`／`_blink_w`（坐在沙發邊拿著平板，朝左；沙發不用畫，只畫人坐著的姿勢，寬版）、`dad_sofa_shake_w`（溫和搖頭，把平板放旁邊，寬版）、`dad_sofa_nod_w`（點頭，寬版）、`dad_rush_take`（快步走近、伸手把打火機拿走，表情緊張，朝左）、`dad_hold_worried`（手裡拿著打火機，擔心地看喬治，朝左）、`dad_crouch_closed_w`／`_open_w`（蹲低和喬治一樣高，專心聽，寬版）、`dad_promise_open`（微笑，比出約定的手勢）、`dad_forehead`（為難地站著，手按額頭）、`dad_pat_george_w`（爸爸摸摸喬治的頭，兩人在同一張，寬版）
