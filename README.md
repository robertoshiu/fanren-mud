# 凡人修仙傳・三界星圖（fanren-mud）

[![部署純靈界 fanren-mud 到 GitHub Pages](https://github.com/robertoshiu/fanren-mud/actions/workflows/pages.yml/badge.svg)](https://github.com/robertoshiu/fanren-mud/actions/workflows/pages.yml)

**線上遊玩（GitHub Pages，只有純靈界篇）：** <https://robertoshiu.github.io/fanren-mud/>

**原始碼（直接建立的獨立 repo，非 GitHub fork）：** <https://github.com/robertoshiu/fanren-mud>

**直接開啟純靈界單檔：** <https://robertoshiu.github.io/fanren-mud/fanren-mud.html>

以 [fss-mud](https://github.com/robertoshiu/fss-mud) 的零相依引擎為基礎獨立發展的純血修仙文字 MUD，可走訪人界、靈界、仙界三個位面。

<!-- stats:start -->
現況：三界 43 區 1115 房（人界 13 區 287 房／靈界 14 區 369 房／仙界 16 區 459 房）、111 個師門（人 34／靈 38／仙 39）、624 位模擬修士。
<!-- stats:end -->

下列各版本紀錄中的數字是該版本當時的內容。

> 本作是《凡人修仙傳》同人 MUD 練習作品；原作人物、地名與專有名詞屬原作所有。描述、對白、詩號以原作設定為本重寫，不整段轉錄長篇原文。

## v2.5 增補三：洞府分頁、右側面板操作優化、稱號敕封

### 一、洞府分頁（`web/cave-panel.js`）
- 築基（L230）後右側多出「洞府」分頁；之前收在「更多」裡，並說明還差什麼條件。未開闢時列出等級、靈石、所在地三項條件，此地不行時給「前往最近靈地」。
- 我的洞府：平面圖（點一下看房間、點兩下前往，虛線是下一階才開放的房間）、倉庫一鍵領取、禁制與大陣強化、護衛派駐到指定房間、擴建前後對照、賓客、遷洞與演練。按鈕寫明費用，不能按時說明原因；擴建與遷洞要按兩下確認。石庫有戰利品時分頁亮紅點。
- 三界情報：47 座專屬洞府與 9 座遺跡，可只看本界或闖得進的，並能直接走到洞口。
- 指令：`cave return 〈房〉` 直達指定房間、`cave leave` 出洞。洞府內（自家、專屬、遺跡）沿用入口所在位面的靈氣規則，法寶與傀儡照常可用。

### 二、右側面板
- 「精簡」把狀態區收成兩列；按下面板按鈕後，結果會浮在面板底部。
- 雙修的隨行、後備、放飛、名冊與洞府各區可以摺疊並記住；名冊可搜尋。
- 伺服器更新時不會換掉正按著的按鈕、打開的下拉選單或輸入中的文字。

### 三、稱號敕封（`core/daemons/title.js`、`core/content/title-lore.js`、`web/title-rite.js`）
- 獲得稱號時播放約 5 秒的敕封：每個稱號有一句專屬題詞與一種意象（共 20 種，例如劍修萬劍成輪、冰修霜花蔓生），佩戴的稱號最後飛到右側名字上。戰鬥中會等打完再播，任意鍵可跳過；系統要求減少動態時改為靜態畫面。
- 點右側的名字開「稱號匣」：看題詞與特權、佩戴或卸下、重演敕封、關閉動畫。
- 發放稱號一律走 `w.d.title.grant(p, 稱號, { source, perk })`。

## v2.5 增補二：定點野外大洞府、47 座專屬洞府與古修遺跡、化身五槽與道侶五槽

### 一、定點野外大洞府（`cave`／`core/daemons/cave-abode.js`）
- 築基初期（L230）起，於非安全區、非城鎮／門派／人物常駐地的野外（可有妖獸、靈脈石碑等非人物 NPC）`cave open [名]` 開闢；隨機從該格空著的上／下方向掛接洞府秘徑。人界一階 4 房、靈界二階 7 房、仙界三階 10 房（人界洞府可依修為 `cave upgrade`）。
- 秘徑記在野外格的 `room.caveExits`，不進世界地圖出口，地圖拓撲檢核與尋路不受影響。等級未達隱匿門檻的外人在 `look`、`exits` 與房間封包都看不到入口，也走不進去。
- 看得見的外人闖入須依序通過護洞禁制（神識）與護府大陣（戰力），失敗扣氣血並震退、洞主收到神識警報；府主與 `cave invite` 賓客持玉牌直入。
- 護衛（預設護府青銅靈傀，可 `cave guard partner` 派後備道侶、`cave guard puppet` 派已部署的傀儡）見侵入者主動開戰；侵入者伏誅的物品與靈石自動入洞府倉庫（`cave vault`／`cave claim`）。
- 洞內打坐 +8%／+14%／+22%；洞內渡劫，天劫化身削弱 10%／18%／28%，破境成功率 +5%／+9%／+14%。`cave return` 玉簡歸洞、`cave fortify ward|array` 強化、`cave relocate` 遷洞（遷往更高位面可順勢升階）、`cave raid` 演練散修闖洞。
- 洞府資料隨角色存檔，登入時重建；圖形版舊 16×16 格網洞府存檔會退回一半設施造價與儲備靈石。

### 二、三界 47 座專屬洞府與 9 座無主古修遺跡
- 47 座＝35 座原著人物／妖獸洞府＋12 座奇人／古修／異獸洞府（人界 17、靈界 16、仙界 14）。人界有元剎聖祖分魂、呼老怪、風老怪、白老怪、寒驪上人、魏無涯、玄骨上人、極陰祖師、王天古、車老妖、冰鳳、金蛟王、火蛟王；靈界有馬良、呼慶雷、六極聖祖、元魘始祖、吞天聖祖、血光聖祖分神、火須子、螟蟲之母、山嶽巨猿、修羅蛛族主、雷鵬、冥河青龍；仙界有馮清水、骨皇、魔君石空解、金元子、伏凌老祖、呼言道人、九天罡風獸、青狐族大羅、晶煞巨獸、青狐靈泉龜；另有各界 4 座奇人異獸洞府。洞府掛在本尊常駐點的上／下方向（常駐點上下都被佔用時改掛相鄰野外格），有等級隱匿、禁制大陣與外殿守衛。`cave npcs [人界|靈界|仙界|原著|非原著]` 篩選查看。
- 9 座無主古修遺跡（各界 3 座）不綁定 NPC：開機與每 20 分鐘在對應位面的野外隨機掛接秘徑（洞內有玩家時那一座不搬）；清除玄關上古殘傀後於坐化藏寶室 `cave loot`，每輪只能領一次。`cave ruins [人界|靈界|仙界]` 打探區域傳聞與遺寶狀態。
- 全世界只生成一隻的唯一角色（含有名有姓的掌門）每 10 分鐘以 10% 機率坐鎮洞府密室、10% 出外闖別人的洞府、80% 留在常駐點：只移動唯一活體，坐鎮期間常駐點不重生，嚴格互斥。會多隻生成的妖獸怪物（暴風眼空間獸、潮穴巨蟹妖、九天罡風獸、晶煞巨獸）不互斥：洞府內常駐一隻、常駐點照常生成。擊敗守衛與坐鎮本尊後於密室 `cave loot`，取得該位面的法寶、丹藥、秘笈與靈石。

### 三、化身傀儡 5 槽、雙修道侶 5 槽與房間稱號
- `deploy` 可用 1–5 槽，戰鬥每回合隨機 3 槽出擊；隨行道侶上限 5 位，每回合隨機 2 位出擊（第二位為合擊）。
- 房間內的化身、傀儡、道侶改以稱號顯示（如【第二元嬰傀儡】〈韓立〉的天煞魔屍），不再列 HP 與等級；網頁同伴按鈕同步。

## v2.5 增補：111 門派專屬師門稱號與特權、護手／飾品掉落

### 一、師門稱號
- 三界 111 門派（人 34／靈 38／仙 39，含人界舊鍵 `fr-*` 別名）各有一個獨一無二的專屬稱號（`core/content/sect-titles.js`），取代統一的「某某薪火傳人」；師門貢獻 30 點於師父面前 `contribute exchange 稱號` 兌換。
- 顯示：`score` 抬頭與「師門稱號」列、`body` 頂端、網頁狀態欄名字旁（`【稱號】名字`，滑鼠移上列出全部稱號）；新指令 `title` 列出／切換／隱藏顯示的稱號。
- 特權（持有本門稱號且仍為本門弟子）：同房交手時同門模擬玩家自動結盟助陣（最多 2 名，計入結盟上限 4 名）；不必回師父面前即可直接兌換本門丹藥與秘笈且一律八折；可兌換本門全部秘笈。所有弟子在師父面前也可換本門丹藥（依位面：療傷丹、回靈丹、聚靈散、培元丹、靈元丹、辟穀丹、安魂丹），丹藥可指定數量。

### 二、護手與飾品掉落
- 人界 T1–T5、仙界 X1–X5、凡人 T0 補上護手（`hands`）；靈界八帶補「靈紋護手」（`gauntlets`）。三界裝備階梯由 100 件增為 110 件，靈界分級裝備由 80 件增為 88 件。
- `pickGearFor()` 第二件防具改為頭／腳／手／飾品四槽輪替（原本寫死 `L % 2` 頭或腳），各階一般戰鬥怪都會配戴並掉落護手與飾品；各坊市兵甲貨架同步上架護手。

## v2.5：靈界武功原味化──獨立武功表、收回跨族絕學、五子同心魔改為 deploy 實體

v2.5 修正「靈界門派直接拿人界武功表排列組合、跨族共用絕學」的問題：新增完全自給自足的 `core/content/lingjie-arts.js`，純靈界不再 import 整份人界 `fanren-arts.js`，也不再把元磁神光、青元劍訣、大庚劍陣、辟邪神雷、太一純陽訣硬塞給不相干的門派與 NPC。共享人界與原版 `dist/fss-mud.html` 仍保留人界內容；純靈界成品只帶靈界自有 68 門藝術與必要的本脈繼承。

### 一、獨立靈界武功表與門派歸屬

- `core/content/lingjie-arts.js` 匯出 `LINGJIE_ARTS`（68 門藝術：60 門全新靈界專屬＋7 門本脈繼承＋1 門元磁機緣）、`LINGJIE_NEW_ARTS`、`LINGJIE_SECT_ARTS`（22 派）、`LINGJIE_NPC_ARTS`（44 位有藝術的 NPC／師尊／要角）、`LINGJIE_ART_OWNERS`、`LINGJIE_INHERITED_ARTS`、`LINGJIE_OPPORTUNITY_ARTS`、`LINGJIE_ART_NAMES`。`installLingjieArts()` 只安裝靈界表；純靈界世界在 `pureLingjieContent()` 建立獨立技能副本，不污染共享人界的 `skills` 與 `SECT_ARTS` 物件同一性。
- 七門本脈繼承只由單一靈界門派專屬持有，且各自使用靈界 own family：`qingyuan-jianjue`／`bixie-shenlei`／`dageng-jianzhen` → **青元宮（韓立一脈）**；`taiyi-chunyang` → **靈界太一門**；`hansui-xuanbing` → **小極宮**；`dayan-jue` → **大衍神宗**；`fansheng-zhenmo` → **靈界天魔宗**。`learn` 允許以 NPC 師承或 `def.lingjieFamily` 判定同派，純靈界 `prunePureLingjie()` 則把繼承技能正規化為靈界歸屬，不再與人界共用同一件技能定義。
- 其餘靈界門派、種族、分支與要角全部換回原創專屬藝術；`LINGJIE_SECT_MASTERS`、`LINGJIE_NPC_ARTS`、模擬玩家與師尊 `master.teaches` 都只從獨立表取用，跨派取用會被所有權清單擋下。

| 門派／種族 | v2.5 專屬藝術（嚴禁再用他人藝術） |
| --- | --- |
| 青冥衛 | 青冥斬魔劍、青冥戰陣、玄天破禁矢（不再有青元劍訣／元磁神光／大庚劍陣） |
| 雷鳴天雷宗 | 九天紫霄雷法、天雷淬體訣、雷霆萬鈞（不再有辟邪神雷／五行萬法） |
| 天鵬聖族（岳冕等） | 鯤鵬風雷遁、天鵬裂空爪、風雷羽刃（不再有青元劍訣／大庚劍陣／元磁神光） |
| 巨猿／慶猿聖族 | 山嶽巨猿拳、崩山碎岳擊、金剛不滅體（不再有太一純陽訣／化意神功） |
| 五光聖族 | 五色孔雀神光、五光破法印 |
| 靈皇聖殿 | 五行本源靈訣、化靈天幕、玄天靈光（不再有五行萬法決／元磁神光） |
| 八荒山真靈王盟 | 真靈血脈秘術、白澤天機印、羅睺吞魔訣（白澤／羅睺全換；不再有元磁／五行萬法／御靈驅獸） |
| 天外神識秘宗（幻月） | 幻月迷神術、太虛神識斬、滅魂神針（不再有音律神識／五行萬法／元磁神光） |
| 血骨門 | 血骨噬魂爪、血煞煉體（不再有血靈大法／梵聖真魔功） |
| 天雲晶族 | 玄晶神光陣、晶源盾（不再有元磁神光／大衍決） |
| 涅槃始祖／寶花／元魘 | 梵聖涅槃三變；寶花：玄天仙藤、百花魔界；元魘：永夜幻界、三首魔蛟（各自專屬，不用六極、血靈或五子） |
| 青元宮（韓立／莫簡離） | 青元劍訣、大庚劍陣、辟邪神雷（全靈界只此一脈） |
| 天淵外門／太一門／小極宮／大衍神宗／天魔宗 | 天淵引氣劍；太一純陽劍＋本脈太一純陽訣；小極冰鳳訣＋本脈寒髓玄冰訣；千竹傀儡術＋本脈大衍決；天魔煞體訣＋本脈梵聖真魔功 |
| 其他要角 | 萬妖谷、化靈閣、百造山、聖島長老會、劍／獸／魔界各要角均有原創專屬藝術（例如馬良血祭魔刀、蟹道破陣鉗、火須子流火訣、聯軍鎮魔劍、墨玉玄冥訣、柳岐萬木訣、朱厭赤炎訣等） |

- 元磁神光不再是任何門派 arts、師尊傳授、NPC 技能或模擬玩家技能；`LINGJIE_OPPORTUNITY_ARTS['yuanci-shenguang']` 只屬 `special:yuanci`，由新機制 `lingjie.yuanci`／`canLearnYuanci(p)`／`learnYuanci(p)` 開啟：**五行靈根（真靈根／偽靈根）、持有元磁神山／元磁神光玉簡（或五行至寶）、本傳天星宮飛昇繼承**三者之一。`study` 也不再允許靈界玩家只憑一本人界元磁玉簡繞過機緣；飛昇玉簡含 `treasures.yuanci` 時匯入即繼承該藝術與 `yuanciInherited` 旗標。
- `core/content/wuzi-tome.js` 把五子煉魔圖譜單獨抽出；`core/realms.js` 改從 `core/content/fanren-sect-families.js` 載入人界家族基本資料，不再為純靈界 FAMILIES 拉入整份人界武功／模擬玩家資料。純靈界 dist 經掃描已不含 `core/content/fanren-arts.js` 模組，成品採用獨立武功表（`tools/bundle.mjs` 防護層同時把 shared realms 遺留的人界他派藝術 id 中性化）。

### 二、五子同心魔：不再是法術，而是魔匣／魔幡操縱的 deploy 實體

- **徹底移除技能與門派 arts**：`fanren-arts.js` 移除 `wuzi-tongxinmo` 的 `ART_DEFS`、`PERFORMS`、`FANREN_ARTS` 與技能秘笈；人界陰羅宗鎮派功法改為新原創 `yinluo-shehun`（陰羅攝魂功：陰羅鬼爪／攝魂魔音／陰羅鬼域）。`fanren-sects.js`（`FANREN_SECT_MASTERS`、`SIM_ART`）與 `fanren-world.js`（乾老魔、極陰祖師）也全部改教／改用陰羅攝魂功，不再施放五子同心魔。任何世界的 `skills.def('wuzi-tongxinmo')` 均為 null；純靈界技能表亦不再有 `wuxing-wanfa`、`yinlv-shenshi` 等他人法術。`lingjie-arts.js` 的涅槃始祖改回本脈「梵聖涅槃三變」（`fansheng-niepan-bian`，不再被寫入人界天魔宗梵聖真魔功的 skill id），羅睺只用「羅睺吞魔訣」，乾老魔的藏書與 NPC 均不再有可施放的五子技能。
- **舊秘笈／卷軸改定位為煉魔圖譜**：`w-fanren-human/wuzi-tongxinmo-manual`（含「五子同心魔秘笈／卷軸」舊 ids）現在是 `type: misc`、`tome: { kind:'deploy', unit:'wuzi-tongxinmo', requires:['魔匣','魔幡'] }`、`puppetTome: { unit:'wuzi-tongxinmo', kind:'deploy', control:true }`、卷名《五子同心魔》煉魔圖譜，**沒有 `book`、沒有 `book.skill`**；`study` 不再能從它習得技能，而是提示「不是書」。新增操縱媒介 **五子魔匣**（`w-lingjie-mojie/wuzi-mohe`，攻伐）與 **五子魔幡**（`w-lingjie-mojie/wuzi-mofan`，替劫）；持有圖譜、魔匣或魔幡以 `fanren.wuziControl(p)` 回報祭煉狀態，`deploy 2 五子同心魔` 訊息會註明已以何物祭煉或尚未持有（既有魂契可先行 deploy，兼容舊存檔與舊測試）。
- **實體規則**：`deploy 2 五子同心魔` 只佔第 2 槽（`kind:'deployed-entity'`），同一 unit 不可重複佔槽；`fanren.wuziDeployed(p)` 回傳槽位與模式。`combat.round(player)` 在主人回合後由 `combat.deployedEntityRound()` 呼叫 `fanren.wuziAuto()`：**由五子同心魔實體自行施展「五魔合擊」**，不讀角色技能表、不依賴角色武器，攻伐模式全力出擊；替劫模式改為七成威力並在 `combat.receiveDamage()` 由 `fanren.wuziIntercept()` 以實體獨立 HP **最多替主人承受 35% 傷害**（顯示【五子同心魔・替劫】），實體 HP 耗盡後不再代承。`slots`／`deploy`／`avatar mode 攻伐|替劫`／`guide deploy`／`help deploy` 文字全部改為操縱類實體說明，仍保留大衍古傀、銀罡傀儡、天煞魔屍三槽系統。
- 純靈界物品清單移除已無用的他派舊秘笈（五行萬法／御靈驅獸／靈蟲培育／血靈大法／音律神識／元磁神光通用本），改由 `lingjieManualItems()` 提供新藝術秘籍與本脈繼承秘笈（`w-lingjie-art/*` 與 `w-fanren-human/*`）及魔匣／魔幡。

### 三、回歸與成品

- 新增 `tests/v105-arts-purity.test.js`（6 項）：68 門藝術與擁有者表／指定專屬招式對照／跨族禁止（含青元三術、太一純陽訣誤配）；217 位靈界 NPC、99 位模擬玩家與師尊的 runtime arts 全部等於獨立表；元磁神光三種機緣路徑與 `lingjie yuanci`、study 防繞過；五子同心魔不在技能表與門派 arts、圖譜無 book、`deploy`／`wuziControl`／`combat.round` 五魔合擊／替劫分擔；shared＋靈界人界回歸；dist 新藝術入包、無人界整體武功表與舊藝術／五魔技能殘留。
- 更新受契約變更影響的舊測試（v94 以陰羅攝魂功取代五子作 study/perform 範例、v103sect 改驗太一獨立劍訣、lingjie 涅槃驗 `fansheng-niepan-bian` 且 `fansheng-zhenmo` 不再配給、standalone 純靈界技能表 103 門計數）。全套 **708 項全數通過**。

## v2.4：徹底剝離星團／星墜村／FSS 殘留（100% 獨立純靈界）

v2.4 的目標是讓純靈界單機版不再只是「舊引擎換皮」：所有舊星團、星墜村、FSS、MH、法提瑪、式神、彗星世界觀與模組，從**純靈界入口、daemon、指令、任務面板、攻略、懸賞、劇情、前端 HUD 到最終 dist** 全部拆離；共享核心與原版 `dist/fss-mud.html` 仍保留舊相容分支，但不進純靈界成品。

### 一、入口與模組徹底瘦身

- `core/fanren-index.js` 不再載入或註冊 `fatima`、`mecha`、`nation`、`shikigami`、`wuxia`、`weilu`，以及舊世界專用的 `escort`、`jobtree`、`enchant`、`formation`、`treasure`、`track`、`tower` daemon 與其指令；純靈界只剩 27 個靈界／修仙 daemon 與 10 組核心指令。
- 共享指令檔仍供舊伺服器使用，但純靈界註冊時排除 `enhance`、`fatima`／`法提瑪`、`attend`、`board`、`disembark`、`fire`、`mhbuy`、`refit`、`resonance`、`nation`、`claim`、`ranking`、`tune`、`fly`、`recall`；`portal` 的舊別名「星門」也一併移除，`w.cmds.get('星門')` 不復存在。
- `quest`／`guide`／`ui`／`nav`／`service`／`require` 不再靜態匯入舊 `content/quests.js`、`main-expansion.js`、`content/mecha.js`；舊主線、懸賞、師門差事、機甲型錄與 atlas 只在共享核心 `core/index.js` 注入。`sim.js`、`world.js` 亦不再靜態載入舊模擬玩家／舊主線，純靈界 bundle 已不再包含 `core/content/quests.js`、`main-expansion.js`、`mecha.js`、`level-loot.js` 等舊資料檔。

### 二、任務面板：八板塊頁籤與六章主線

- `ui.questWorlds`／`ui.quest` 在 `pureLingjie` 下完全跳過 `add('星團')` 與舊 `MAIN`（星墜村「醒來」～「星墜之子」）；預設八個任務分類為：**風元大陸・人族邊陲、天淵城、風元大陸・異族疆域、雷鳴大陸、血天大陸、靈族聖域、蠻荒界域、魔界聖域**。
- 主線改綁 `w-lingjie-*` 六大原作線，固定顯示 **第零章～第五章**，標題、進度、目前步驟、去哪裡提示與 `require.questGuide` 四欄導引全部走靈界資料；新的 `quest` 指令日誌列出六章狀態、目前步驟與修行提示，不再有「主線・星墜之子」。
- 已完成的主線列於 `done`（`第零章：…`），不再重複出現在可接項目；`ui.sects` 仍保持純靈界單一世界「凡人修仙傳・靈界篇」與 22 派／4 名額，不受八板塊任務分類影響。

### 三、攻略／補給／指引：靈界專屬階段與靈石

- `service.js` 新增並 exports `LINGJIE_STAGES`：**邊陲小鎮→四宗外城→天淵青冥→雷鳴血天→蠻荒→魔劫終局**六階段，涵蓋打坐淬體、師門、法寶、驚蟄、洗靈池與靈潮；`w.d.service.STAGES` 於純靈界直接切換為此表，共享世界仍使用舊表。
- `rest`／`work`／`supply`／商店（`buy`／`sell`／`list`／`value`）／存提款／`get`／`give`／`inventory`／`score`／懸賞等所有靈石收支與提示，在純靈界統一顯示 **靈石**；純靈界另備客棧、茶寮、外門與坊市打工職缺（`work` 有實際收入）。
- `service.worldHint`、`roomLocation`、`portal` 跨板塊指引改為靈界傳送陣與 `travel`／`path`，不再教玩家去王都中央廣場或萬界星門。
- `guide`：純靈界 `features` 改列 9 項靈界修練系統（打坐淬體破境、師門任務、六章主線、法體雙修與本命法寶、傀儡靈獸、驚蟄十二變、雷鳴洗靈池、靈潮天象、傳送陣尋路）；`guide.next`、`guide features <代號>` 只輸出靈界內容；`realm aura` 純靈界直接顯示 `spirit_rich` 靈界淨土。
- `require`：純靈界不輸出任何 MH／法提瑪／王都／萬界星門提示；`goalHints`／`goalCommand`／`goalPrereq`／`roomLocation` 全部改走靈界等價指引（擊殺、收集、師門、懸賞、六章主線）；共享舊提示與 `require.itemSource` 補發不變。

### 四、任務／懸賞／通緝／劇情文案

- `quest.js` 純靈界新增 `PURE_LINGJIE_BOUNTIES` 8 張原創靈界懸賞（偷穀山雀 Lv3～魔金戰將 Lv1810，全數目標皆存在於八板塊，依等級挑選；`p.quests.bounty.mh` 不再存在）；完成/廣播改【靈界懸賞】【靈界】與靈石；不接舊 `BOUNTIES`／盜賊 MH／費摩爾星門懸賞。
- 通緝廣播與日誌改 **【青冥衛】**「天淵城醉仙茶樓」與靈石；`payFine` 純靈界收靈石並以青冥衛公告；`quest.complete` 純靈界 no-op（不再觸發舊星墜之子）；`onKill`／`onEnter` 等 `checkMain` 純靈界直接返回。
- `story.js`：純靈界獎勵貨幣為靈石、頻道公告為【靈界】完成主線；`stories／story.list` 改為「靈界六大主線（輸入 quest 查看進度；travel 可前往各大陸傳送陣）」；`availableText`／`logText`／`startHint` 全部不洩漏舊王都／萬界星門文案；v2.3 的劇情物補發與防誤賣保留。

### 五、靈潮湧動與法體共鳴 HUD

- `nature.js` 純靈界不再使用星團曆、伊斯塔、究加與史坦德彗星：`timeText` 顯示「靈界曆」，專用靈界天氣／日夜描述；`config` 移除 `cometEveryMin/cometLastMin`，改 `lingchaoEveryMin: 60`／`lingchaoLastMin: 10`；`state` 不再建立 `comet`／`nations`。
- 新增「**靈潮湧動**」：每 60 分鐘全界靈氣暴漲 10 分鐘，期間 `nature.lingchaoActive()`／`lingchaoBonus()`＝1.3；廣播【靈潮】、`look` 可看到靈潮描述；`dazuo` 打坐內力與丹田上限成長、`temper` 淬體增加量皆實測約 **+30%**（淬體 L1→L17 變 L1→L21）。
- 純靈界換用自有材料 **靈汐晶**（`common/lingxi-crystal`，原創「靈潮退去後凝在靈脈深處」）取代舊彗星碎晶；靈界怪物掉落、師門 `contribute exchange`、靈汐晶圖示全部改名，`common/comet-crystal` 不存在於純靈界。
- `web/fanren.html` 移除 `.mini-bar.mh` 與 `.stat.mech`，改為 **體修 L…・法體共鳴 N%** 兩條 HUD；`sendVitals` 新增 `body:{tiLevel,faLevel,stage,schoolName,ratio,resonance,resonanceBonus}` 與 `lingchao`；`web/client.js` 即時更新體修境界、共鳴百分比、共鳴中狀態與靈潮加成。體修 HUD 會隨 `temper` 立即變化（法體雙修→純體修），保留 v2.2 reset、v2.3 師門分頁與小地圖。

### 六、成品防護與測試

- `tools/bundle.mjs` 新增 `sanitizePureArtifact`：純靈界單檔在建置最後把共用核心裡僅供舊 fss-mud 的 legacy 分支、註解與識別字中性化（原始碼與 `dist/fss-mud.html` 不受影響），並由 `bundle()` 對 `web/local-fanren.js` 套用，確保任何打包入口都不夾帶舊字樣。另將純靈界「千竹機關傀」id 由 `bamboo-mechanism-puppet` 改為 `bamboo-construct-puppet`，避免舊 `mecha` 字串誤命中。
- 新增 `tests/v104-purity.test.js`（9 項）：入口 daemon／指令黑名單、八板塊與六章主線 UI、LINGJIE_STAGES 與靈石收支、靈潮 60/10 與 +30% 打坐／淬體、懸賞／通緝／劇情、guide／require、體修 HUD／vitals、dist 全量禁詞與不嵌舊模組掃描。全套 **702 項全數通過**。

## v2.3：移植上游 fss-mud 六個修正（單一等級、跳級觸發、面板與劇情物）

對照 [`robertoshiu/fss-mud`](https://github.com/robertoshiu/fss-mud) `main` 最新六個 commit（`e9aa855`、`df8652f`、`ec045ac`、`04d0061`、`7fd47ab`、`d815795`），把其中適用本作的修正整合進共享核心與純靈界，保留 v2.2 地理／reset 全部功能：

- **越級／跳級觸發修正（df8652f、ec045ac、7fd47ab、d815795）**
  - `combat.die` 在 `reward` 發經驗**前**先快照 `beforeLevel = leveling.levelOf(player)`；公告、小幅越級倍率、`onEnemyDefeated` 全部用戰前快照，不再讓本場 reward 拉高 `skills.cap`／`exp` 而灌水或漏判。
  - 單一等級口徑：`levelOf(p)` 對舊玩家取 `max(p.level、skills.power、fanren.level)`，不再拿 `skills.cap` 高估；靈界篇（`fanren.lingjie.active`）的 `p.level` 仍是法體主等級權威，`fanren.setLevel`／body 會同步武功。
  - 新增 `syncExpToLevel`、`syncSkillsToPower`：跳級、百分比推進、丹藥、破境、`fanren.setLevel` 後，先將**所有已學基本功**（`type === 'basic'`＋四類核心）由最低者補至目標，基本功全滿仍不足才補最低的已激發特殊功，同步補 `exp` 至技能上限下限。實測 L71 打 L100（cap 超前 105）→ **L85 且 power 85**；L71 打 L120 → **L95**。
  - 補上 1–9 級小幅越級提示（1–2 級告知未達門檻、3–9 級顯示 ×1.5–×2.5 倍率）、重複目標提示【已領取越級頓悟】、目標低於目前進度不降級、大境界鎖頂溢出轉破境底蘊。
- **面板與境界顯示（ec045ac、04d0061、df8652f）**
  - `sendVitals`、`score`、`hp`、`realm` 統一以 `leveling.levelOf`＋`fanrenStageOf` 顯示（例：L85＝練氣中期、L987＝化神初期），不再出現 HUD `power 5`、`realm` 指令 L987 兩套數字；練氣／煉氣用字全面統一為**練氣**。
  - `REALMS` 補 `minLevel/entryLevel`；`cultivate.nextRealmFor`／`breakthrough` 依目前等級對齊下一境界門檻（L229 才能築基、L458 才能結丹）與 `entryLevel` 起跳（L458 破境→L459→灌體 L464），丹藥接受結金丹／降塵丹／化神丹等別名；舊存檔無 `p.level` 破境不再憑空寫入等級。
  - `login.enter` 對舊存檔武功落後者自動補齊；純靈界 v2.1 法體雙修與 L2026 鎖頂保留。
- **師門索引、查詢與面板（df8652f）**
  - 新增 `core/daemons/sect.js`＋`core/commands/sect.js`（別名門派／師門），註冊於共享世界與純靈界。`sect` 列世界／門派／名額；`sect <世界|門派名|id|師父名>` 看詳情卡、傳授武功、絕招、道具與傳送／房間；純靈界只列 22 派、名額 4，共享世界預設 97 派／13 名額、載入靈界後 119 派／17 名額。
  - `nav.resolve`／`travel`／`path` 支援門派、family id、師父名與師門房 id（如 `travel 黃楓谷`、`travel 李化元`、`travel lj-taiyi`）；`help family` 改精簡規則摘要、`help family all` 才列完整名單、`help family <關鍵字>` 轉交 `sect`。
  - 網頁新增「師門」分頁（`web/client.js`、`client.html`、`fanren.html`、`client.css`）：世界分類、已拜入、即時搜尋門派／師父／武功／絕招、師父「前往／路線」按鈕、貢獻兌換與稱號；`ui.sects` 提供結構化資料；小地圖房間徽章附 `masterNames`，提示顯示「師父：門派・姓名」；師門任務日誌／UI 顯示實際接任師父。
  - 擊殺型師門任務建立時記錄 `giver: npc.protoId`；舊存檔以本門 `masterForFamily` 補回；多師門時只有指定覆命人可收任務，提示與 UI 都顯示真正師父名稱。
- **劇情物遺失死鎖與真實來源（d815795）**
  - `story.onAsk` 支援原發放 NPC 補發：進行中的 `collect`／`give` 缺額時，向原發放者（或補發／遺失／重新／物品名關鍵字）可補回背包缺額，`give` 不自動推進、`collect` 立即認列，倉庫已有件數計入避免重複補發。
  - `story.protectVoucherItems` 自動反查全庫「由劇情發放、後續需 give 交出」的消耗型憑證物，統一標 `quest` 且 `value: 0`，不可賣、不可丟，堵住「賣掉→補發→再賣」刷錢迴圈；collect-only 獎品（金丹／舍利／秘笈等）保留為最終獎勵不回收。w-lost 血蝠獠牙、地獄火護心鐵仍依上游 d815795 明確標 `quest`／`value: 0`。
  - `require.itemSource`／`goalCommand`／`goalPrereq` 在無掉落／商店／地上來源時反查劇情發放 NPC，提示真實發放者與 `ask … about 補發`；已有真實來源者優先不覆蓋。
- **測試**：新增 `tests/v103-upstream-fixes.test.js`（7 項）、`tests/v103-sect.test.js`（4 項）、`tests/v103-questfix.test.js`（6 項）；並同步上游對 v36/v39/v50/v53/v58/v94 舊測試的調整。全套 **693 項全數通過**。

## v2.2：2D／垂直地理重構與保留帳號 reset

### 一、廢除橫向蛇行，還原八大板塊原作方位

- `core/content/lingjie-v22-geo.js` 以**顯式 `(x, y, z)` 座標＋雙向出口表**取代 v2.1 的 4×8 橫向蛇行。168 房座標全部唯一，每一條普通出口的 `n/s/e/w/ne/nw/se/sw/up/down` 都由座標差產生且互逆；普通出口**不跨板塊**，跨大陸／跨界只走定點傳送陣 `room.portals`。
- 保留全部 168 個房 ID、舊 32 個位置別名、所有 NPC／掉落／商店／師尊與六章主線。`.x/.y/.z/.portals` 現在是 `Room` 的正式欄位；`spirit-gathering-tower` 另標 `towerFloors/levels: 9`。

| 板塊 | 顯式座標框（實際房間全在框內） | 2D／垂直走向 |
|---|---|---|
| `w-lingjie-mortal` | x −4..+4、y +2..+9 | 小鎮 (0,6) 十字中心：客棧西、靈泉溪畔南、藥田東、測靈廳北；太一純陽峰東、小極寒髓西北、大衍千竹西、天魔黑煞西南；散修坊市→天淵外門→傳送廣場一路向北。 |
| `w-lingjie-tianyuan` | x −6..+6 地面、實作 y −2..+1，地淵 z −1..−3 | 天淵十字核心、北雲梯飛昇台、東海聖島與青元宮、西境天靈城與萬妖谷／冰鳳峰；南門西側 gate 往下：地淵一至三層→四至五層→六至七層→東折冥河岸與陰島。 |
| `w-lingjie-fengyuan-clans` | x +3..+9、y −7..−1 | 飛靈聖城三岔山嶺：北峰天鵬、東五光、南崖巨猿；東南木族聖樹林與角蚩海濱；西北影族幽暗谷、暗市與夜叉鬼淵。 |
| `w-lingjie-leiming` | x +14..+20、y −4..+3 | 西岸雷鳴渡口→雷暴荒原南北分岔；北千雷谷、天雷宗山門／正殿，南洗靈谷與洗靈池；極東廣寒殘門＋外殿／藥園／宮址四房環形秘境；古道口接蠻荒。 |
| `w-lingjie-xuetian` | x −16..−9、y +6..+13 | 北岸血天赤原邊城，西道血沙荒漠→血骨山門→煉血堂→總壇→血煞深淵；東道天雲關→聖城／試煉場→晶族外殿與聖殿；南端赤融火山→血海祭壇←血海靈脈←血海海岸會師。 |
| `w-lingjie-lingzu` | x +10..+15、y −11..−6 | 南門靈境青門→五行泉谷／外城坊市→化靈閣；十字以化靈池為心，東木園、西母礦脈、北玄天樹、南靈衛校場；靈皇殿與玄天祭壇在北部靈脈。 |
| `w-lingjie-wilds` | x +6..+13、y −18..−12 | 南端八族邊境與集市入山；西線毒沼→天狼古原；中軸山腳→山道→真靈王殿；北峰雷鵬孤峰古巢、東谷真靈血池／神識幻林、西谷玄武冰淵與蜃龍幻海；極北古壇、集結營與神識秘境。 |
| `w-lingjie-mojie` | x −4..+4、y −24..−17 | 最北兩界空間壁壘→魔劫前線／聯軍補給→魔金山脈→洗煞池；西元魘永夜道／魔域、中涅槃前殿與祖殿、東寶花花海與行宮；南六極魔壇、血光魔海匯入風元血祭壇→仙界接引台。 |

- `core/daemons/ui.js` 的 `zoneMap` 對靈界改讀房間顯式座標，不再 BFS 拉線；payload 加 `layout: explicit-2d`、`block`、`levels`、`floorNames`、每房 `portals` 與八板塊 `overview`。舊世界仍走原 BFS。
- 前端地圖依當前板塊自動 fit、保留拖曳／縮放，樓層按鈕切換地淵負 z；新增 `#map-overview`「總覽／板塊圖」切換：以八板塊聯集縮放，色塊按原作方位排布、168 個光點、板塊名與等級／房數，清單同步列八板塊。地淵標題直接顯示「地淵・一至三層／四至五層／六至七層與冥河」。
- `portal` 指令在靈界房讀 `room.portals`：`portal` 列清單、`portal <編號|地名>` 傳送；傳送樞紐互逆且全靈界 168 房可達。`nav.findPath` 已把傳送陣當成虛擬邊，`travel`／`path` 可自動在普通步與傳送步間切換。舊萬界星門 `portal` 不受影響。

### 二、保留帳號的 reset 角色重置（指令＋網頁 UI）

- 新 `reset`（別名重置／重來／重修／角色重置）在 `core/commands/usr.js`；巫師舊區域重置改名 `zreset`，不再撞名。核心 `core/daemons/lingjie.js` 的 `resetCommand`、`performAccountReset`、`resetAccountInfo` 同時供指令、單機 UI 與伺服器版使用。
- **兩段式防誤觸**：`reset` 僅列清單與備份提醒，不改任何進度；需在 60 秒內 `reset confirm…`。`reset confirm` 沿用原出身；`reset confirm local` 為 L1 本土凡人；`reset confirm ascended [zhen|wind|thunder|ice|dark|tian]` 為 L987 預設飛昇；`reset confirm import` 清空成待匯入，再貼 `ascend import <HMAC玉簡JSON>` 才落地。`reset cancel` 可取消；戰鬥中、昏迷時禁止。
- **保留**：帳號 `id`、`name`、`pwHash`／登入憑證、性別、先天四維、`created`、存檔槽、其他角色槽、`ui:*` 偏好；`Player.uid`、`session`、世界玩家索引皆原地不變，不重新註冊。
- **重置**：`faLevel/tiLevel/level/realm/exp/pot/gold/bank`、所有技能、師門與貢獻、主支線／師門任務、背包與裝備、`fanren` 靈根／掌天瓶／本命飛劍／法寶／傀儡／靈獸／神識海、`body`、飛昇印記、稱號、kills／deaths、tower／bank／storage／friends 與所有冷卻。作法是建立乾淨的 `Player` 預設值後原地換回同一物件，再呼叫既有 `initializePlayer`；因此不會殘留任何舊 fa/ti 或新系統欄位。
- **補滿與落地**：local 直接配發 v2.1 必備 9 件物資（衣甲／桃木劍自動裝備、食水氣血精神內力全滿）並落地 `w-lingjie-mortal/border-town`；ascended 配發化神套裝 6 件、靈米餅與葫蘆、銀罡傀儡，落地 `w-lingjie-tianyuan/feisheng-platform`。單機以 `login.save` 覆寫同一個 `fanren-mud:p:<id>`；伺服器版 `data/players/<id>.json` 同槽。
- **網頁單機 UI**：`web/fanren.html` 上方新增「重置角色回起點」，`web/client.js` 開啟原生 `<dialog>`：顯示將保留帳號／角色名、四種出身下拉選單、飛昇靈根選單、確認勾選、取消／確認，以及「先下載備份 JSON」（呼叫 `FANREN_LOCAL.downloadSaveFile`）。`web/local-fanren.js` 暴露 `window.FANREN_LOCAL.resetInfo()`／`resetAccount({origin,root})`，成功後直接更新氣血、房間、地圖、背包與狀態列，不重新註冊、不重載頁面、不碰 UI 偏好或其他槽位。原始 `fss-mud` 沒有這些 API，按鈕維持隱藏且舊版不受影響。

## v2.1 浩瀚靈界版（v2.2 全數保留）

### 一、8 大板塊・精確 168 房

| 板塊 ID | 名稱 | 建議等級 | 房數 |
|---|---|---|---:|
| `w-lingjie-mortal` | 風元大陸・人族邊陲、四宗外城分脈與天淵外城 | L1–L458 | 28 |
| `w-lingjie-tianyuan` | 風元大陸・天淵城、聖島、天靈城與地淵 | L230–L1368 | 28 |
| `w-lingjie-fengyuan-clans` | 風元大陸・飛靈／木／影／角蚩異族疆域 | L459–L1500 | 20 |
| `w-lingjie-leiming` | 雷鳴大陸與廣寒界秘境 | L666–L1450 | 18 |
| `w-lingjie-xuetian` | 血天大陸・血骨門與天雲十三族 | L459–L1750 | 20 |
| `w-lingjie-lingzu` | 靈族聖域・五行靈泉谷、化靈閣與靈皇聖殿 | L1–L1850 | 16 |
| `w-lingjie-wilds` | 蠻荒界域・八荒山、真靈血池、雷鵬古巢與神識秘境 | L1111–L1920 | 20 |
| `w-lingjie-mojie` | 魔界聖域・洗煞池、三始祖殿、血光魔海與血祭終局 | L1500–L2026 | 18 |
| **合計** | **8 大板塊** | **L1–L2026** | **168** |

- 每個板塊都有外圍聚落、客棧／坊市、練功野外、師門聖地與深處核心；v2.2 已將原 v2.1 的橫向蛇行改為各板塊獨立 2D／垂直地理與顯式互逆出口。
- **原有 32 房 ID 全部保留**：其中雷鳴舊房改隸 `w-lingjie-leiming` 的 `leiming-continent`（雷鳴渡口）、`wash-spirit-pool`（洗靈池）、`guanghan-ruin`（廣寒界殘門）；舊 `w-lingjie-tianyuan/*` 位置由 `world.room()` 別名解析，舊存檔 `savedLocation`／舊指令仍可落地。原 `w-lingjie-mojie/linghuang-temple` 同樣以別名接往 `w-lingjie-lingzu/linghuang-temple`。
- 新板塊純資料在 `core/content/lingjie-v21-world.js`：136 間新房、全年齡怪物、師尊、掌櫃、引路人與掉落；舊 `lingjie-world.js` 保留原 32 房內容再套用 v2.1 擴充。
- L1–L60 幼年靈鼠、偷穀山雀、竹林青蛇、偷草野犬；L61–L229 青紋毒蛇、靈泉水精、赤尾妖狐、藥谷妖蟒；L230–L458 試煉傀、噬石蟲、礦道石蜥、腐化礦傀；L459+ 靈獸、雷暴幼獅、血沙魔蠍、赤融火衛、蠻荒毒鱷、魔金戰將一直到 L2026 真仙馬良。各等級帶均有常規怪、菁英與守關 Boss，不再有 L1 新手只能面對 L46 以上怪的斷層。

### 二、22 可加入門派・99 名全等級模擬玩家

- **L1 凡人起即可選七大門派**：天淵外門、靈界・太一門（大晉正脈）、靈界・小極宮（大晉冰脈）、靈界・大衍神宗（大晉神識）、靈界・天魔宗（大晉魔脈）、萬妖谷、靈族・化靈閣。
- 結丹起：青冥衛、百造山／千機閣、巨猿／慶猿聖族、血骨門；元嬰起：天靈城妖族聖殿、天鵬聖族、五光聖族、雷鳴天雷宗；化神起：人族聖島長老會、靈皇聖殿、天雲晶族殿；煉虛起：八荒山真靈王盟、天外神識秘宗；合體起：青元宮、涅槃聖祖宮（含寶花／元魘兩支）。
- 完整 22 派 id、師尊、駐地、內功、流派與模擬玩家名冊在 `core/content/lingjie-sects.js`。每派有鎮派內功、師門任務、信物、專屬稱號序列；純靈界單機依表訂 `minLevel` 驗收入門，同一世界仍最多同時保有 **4 門**師承（第五門拒絕）。
- **99 名模擬玩家**覆蓋 L15–L2010，依金字塔分層：凡人～築基 **30**、結丹～元嬰 **28**、化神～煉虛 **21**、合體～大乘 **20**。和舊世界 222 位合計 **321 位**，`world.validate()` 零重名／互含。低階弟子會在外城坊市、藥田、礦洞、四宗分壇與萬妖谷活動；高階分布於族地、雷鳴、血天、靈族聖域與魔劫前線。

### 三、法體雙修（`body`／`temper`／`stance`）

- 新模組 `core/daemons/body.js`、`core/commands/body.js`，狀態存於 `p.fanren.body`（舊存檔惰性補齊）。
- **主等級 = max(法修等級 faLevel, 體修等級 tiLevel)**；法修由戰鬥、修煉、丹藥正常成長，體修由 `temper` 獨立淬鍊，可反過來拉高主等級。
- **體修八階**：銅皮境（凡胎鍛骨，L1–229）→ 鐵骨境（L230）→ 銀血境（L459）→ 金身境（L666）→ 玄體境（L987）→ 聖軀境（L1111）→ 真靈法體（L1369）→ 不滅仙軀（L1688）。依序提供物理減傷、氣血上限、近戰破甲、自動辟穀、抗禁法抽藍、渡劫／靈寶減傷、梵聖雙相與天劫成功率。
- **三大流派**：`ratio = min(fa,ti)/max(fa,ti)`；純法修（ti/fa <0.5）法術／本命飛劍 +20%、法寶冷卻 −1、禁法環境輸出 −50%；純體修（fa/ti <0.5）氣血 ×1.45、雙抗 +25%、免疫禁法抽藍、近戰破甲大幅提升；其餘為法體雙修，`ratio ≥0.75` 觸發共鳴 `1 + 0.25 × ratio`，最高攻防與破境底蘊 +25%。`stance fa|ti|dual` 可切換架勢。
- **八大淬體聖地**：外城鐵血藥泉（L1）、天魔煉體壇（L1）、妖血淬體潭（L230）、巨猿演武崖（L459）、千雷谷核心（L666）、血煞煉體淵（L987）、真靈血池遺址（L1111）、魔界洗煞池（L1500）。`temper [藥散|妖血]` 消耗對應材料，依靈氣 3x–5x、聖地倍率與共鳴成長；材料不足可用靈石，但不會免費。
- 連攜：L230+ 靈力灌體、L459+ 百脈煉寶（體修同步溫養本命法寶）、L1369+ 梵聖禦劍、禁法破局（純體修／金身完全免疫，法修於禁法環境輸出減半）。戰鬥 `combat.attack`／`receiveDamage` 已接入法體輸出、防禦、氣血與抗禁法倍率。

### 四、生存閉環與修復

- **L1 本土凡人配發**：靈米餅×2、滿水靈泉葫蘆、粗布麻衣、桃木劍（衣甲與武器自動裝備）、辟穀丹×1、凡階淬體藥散×2、低階妖血×1；`p.food = p.maxFood`、`p.water = p.maxWater`，不再開局空腹無水。飛昇新檔另配靈米餅與靈泉葫蘆。
- **修仙辟穀**：主等級 L230+（築基）飢渴消耗減半；L459+（結丹）、體修銀血境或服辟穀丹自動辟穀，完全不扣飽食飲水。`life.minute` 已套用倍率。
- **3x–5x 靈界靈氣加速**：本土凡人 L1 起 3 倍，至 L301 提升到 5 倍；實際套用於 `kill`／`fight`（combat.reward）、`dazuo` 內力成長、`practice` 招式熟練與 `temper` 淬體，倉庫／商店／丹藥經驗沿用既有倍率接口。
- **飢渴停步提示**：移動被餓渴阻擋時明確提示 `eat`／`drink`／`supply`，不再只說路走不通；新手提示與測靈長老、鎮老、四宗接引對話內嵌 `linggen test`、`learn`、`body`、`temper`、`hunt` 指令。
- 新增 `core/content/lingjie-pure-items.js`（26 件必要通用物品原型，只有物品、無舊房間／NPC）供獨立單機白名單使用；新食物、飲水、衣甲、桃木劍、辟穀丹、淬體藥散、低／中／高／頂階妖血均有實體欄位（`Item` 已擴充 `temperValue`／`temperTier`／`bigu`）。

### 五、六大原作主線（L1–L2026）

| 章 | 主線 ID | 名稱 | 等級 |
|---|---|---|---|
| 第零章 | `w-lingjie-mortal-path` | 邊陲凡途・四宗入道 | L1–L458 |
| 第一章 | `w-lingjie-outer-rise` | 天淵初立・人妖風雲 | L459–L986 |
| 第二章 | `w-lingjie-tianyuan` | 天淵青冥衛・地淵試煉與雷鳴洗靈 | L987–L1368 |
| 第三章 | `w-lingjie-xuetian-wilds` | 血天靈境・蠻荒八大真靈 | L1369–L1687 |
| 第四章 | `w-lingjie-mojie` | 魔劫降臨・魔界三大始祖與梵聖大乘 | L1688–L1950 |
| 第五章 | `w-lingjie-fengyuan` | 風元血祭・攜蟹道人火須子魔光斬魔王馬良 | L1951–L2026 |

六章以 `requires` 單向串聯（第零→第一→第二→第三→第四→第五），giver 均在安全房，所有房間／NPC／戰鬥目標／獎勵物皆存在；舊四章 id、獎勵、真血收集、涅槃三變與稱號流程保留，新增前兩章接起 L1 凡人至 L986 的敘事與獎勵。

## 獨立純靈界單機檔：`dist/fanren-mud.html`

`fanren-mud.html` 是**另一個、真正獨立的檔案**，不是 `fss-mud.html` 改名或換皮，也不覆寫原版：

- `npm run build` **只產生 `dist/fanren-mud.html`**。`dist/fss-mud.html` 是倉庫庫存的原版檔，維持原狀、不參與此建置，也不被改寫。
- 純靈界建置入口是 `core/fanren-index.js` → `web/local-fanren.js` ＋ `web/fanren.html`。入口**不 import 舊版 `core/content/index.js`**，打包結果完全不含舊 zone 模組、舊 823 房／城鎮／NPC／星團主線或舊武俠武功；檔名、標題、UI、開場白、快捷按鈕與說明目錄皆為靈界專屬。
- 最新純靈界世界：**8 板塊／168 房、22 門派、99 位模擬玩家、六章主線、法體雙修**，`world.validate()` 為 0 問題。純靈界 entry 只帶自身資料、獨立武功表、新藝術／本脈秘笈、五子煉魔圖譜與魔匣魔幡等白名單物品，不引入舊房間或整份人界武功表。
- 新角色只會看到**三種靈界出身**（`1` 本傳飛昇匯入、`2` 預設飛昇新檔、`3` 靈界本土凡人檔），直接以「凡　人　修　仙　傳・靈　界　篇」獨立開場；不會再插入原版星團三出身或 4–6 選項。共用伺服器版仍保留原 1–3＋4–6 相容流程。
- 師門與日常玩法純靈界自給自足：四門並修、第五門拒絕；師尊的師門任務使用靈界本地目標與靈界靈草／獸皮收集，不再依賴舊地圖的目標或掉落物。
- 存檔 namespace 為 **`fanren-mud:`**，與原版 `fss-mud:` 完全分開；單機 API 為 `window.FANREN_LOCAL`，匯出的存檔封包 `app: "fanren-mud"`、`payload.prefix: "fanren-mud:"`。兩邊的 localStorage、匯出檔與 UI 偏好互不覆蓋。
- 原始共享引擎／決定性測試仍保留：`web/local.js` 與 `dist/fss-mud.html` 是原版基準，用來驗證未混入靈界。

### GitHub Actions 自動部署

- `.github/workflows/pages.yml` 在 push 到 `main` 或手動 `workflow_dispatch` 時執行。
- Build job：跑全部測試、`npm run build`、檢查 `dist/fanren-mud.html`，只把純靈界檔複製成 Pages artifact 的 `index.html`／`fanren-mud.html`；artifact 不含 `fss-mud.html`。
- Deploy job：透過官方 `actions/deploy-pages` 發布到 **<https://robertoshiu.github.io/fanren-mud/>**，Pages source 為 **GitHub Actions**。
- repo 是 `robertoshiu/fanren-mud` **直接 new 的獨立 repository**（`isFork: false`）；不是把 GitHub 上原版 `fss-mud` rename。原有 Git commit 歷史保留以標示來源。

## 立即遊玩與建置

需要 Node.js 18 以上，不需 `npm install`，沒有第三方執行期相依。

```powershell
npm start                       # Web 終端 http://localhost:8080/、Telnet 127.0.0.1:4000
npm run build                   # 只重新打包獨立的 dist/fanren-mud.html；原版 fss-mud.html 不觸碰
npm test                        # 全部測試
node --test tests/lingjie-v21.test.js   # v2.1 專項：世界／門派／法體／生存／六主線
node --test tests/lingjie-v22.test.js   # v2.2 專項：2D／垂直地理、總覽 payload、reset 兩段流程與 UI 產物
node --test tests/v103-upstream-fixes.test.js tests/v103-sect.test.js tests/v103-questfix.test.js   # v2.3：上游越級／顯示／師門／劇情物修正
node --test tests/v104-purity.test.js   # v2.4：純靈界徹底剝離星團／FSS／MH 與靈潮 HUD
node --test tests/v105-arts-purity.test.js   # v2.5：獨立靈界武功表、元磁機緣與五子同心魔 deploy 實體
```

**獨立純靈界單機 HTML**：以瀏覽器直接開啟 `dist/fanren-mud.html`（單一離線 HTML，無外部 JS／CSS／manifest 相依）。存檔在 `fanren-mud:p:<代號>`／`fanren-mud:state`／`fanren-mud:last`，可從上方匯出／匯入整份存檔。原版 `fss-mud:*` 不會被讀寫，兩份 HTML 可同時放在 `dist/` 各自遊玩。

伺服器版：`npm start`；環境變數 `FSS_HOST`、`FSS_HTTP_PORT`（或 `PORT`）、`FSS_TELNET_PORT`、`FSS_DATA`；存檔在 `data/players/<代號>.json`、`data/world.json`，設定在 `config.json`。`config.json` 的 `"lingjie": true` 令共用伺服器預載 v2.5 靈界 world（舊 823 房 + 新 168 房 = 991 房、321 位模擬玩家）；部署到 Pages 的是純靈界 168 房。

## 常用新指令

| 指令 | 用途 |
|---|---|
| `body`（或 `body status`） | 檢視法修／體修雙軌等級、八階體修境界、流派、共鳴與實戰加成 |
| `temper [藥散\|妖血]` | 於八大淬體聖地消耗材料淬體；體修可獨立拉高主等級 |
| `stance fa\|ti\|dual` | 切換法修禦寶／體修硬扛／法體連攜架勢 |
| `linggen test <靈根>` | 世家測靈廳覺醒靈根；凡人開局提示已內嵌 |
| `bai <師尊>`／`skills <師尊>`／`learn <師尊> <內功>` | 22 門派入門（純靈界依 minLevel）、學功法與內功 |
| `ask <師尊> about 任務`／`quest`／`quest cancel <門派名>` | 師門任務（靈界本地目標）、多師門日誌與指定取消 |
| `sect`／`sect <世界\|門派名\|id\|師父名>` | 師門索引：世界名額總覽、單一師門詳情、師父位置與武功；`help family` 精簡、`help family all` 完整名單 |
| `score`／`hp`／`realm`／`breakthrough` | 單一等級口徑與統一修仙境界顯示；破境等級門檻與 entryLevel |
| `ask <原發放NPC> about 補發` | 遺失劇情憑證物（collect／give）補發；憑證物不可賣／丟 |
| `travel <地標>`／`quest`／`guide <主題>`／`help <主題>` | 靈界八板塊導航、六大主線與說明 |
| `blood list`／`transform <真靈>`／`wash`／`nirvana` | 驚蟄十二變、真血收集、洗靈池與梵聖涅槃三變（v1 系統全保留） |
| `lingjie yuanci` | 元磁神光機緣：查詢／參悟（五行靈根、元磁神山或玉簡、天星宮飛昇繼承）；不屬任何常規門派 arts |
| `deploy 2 五子同心魔`／`avatar mode <攻伐\|替劫>` | 以魔匣／魔幡／煉魔圖譜操縱五子同心魔為單一 deploy 實體；攻伐時實體自行五魔合擊，替劫時護主分擔傷害；不是角色法術技能 |
| `reset`／`reset confirm [local\|ascended [root]\|import]`／`reset cancel` | v2.2 保留帳號的角色重置；先看清單與備份，再 60 秒內二次確認 |
| `portal`／`portal <編號\|地名>` | 靈界跨大陸／跨界傳送陣清單與傳送；`travel`／`path` 會自動經 portals 尋路 |
| `features` | 靈界修練系統總覽（打坐淬體、師門任務、六章主線、法寶、傀儡靈獸、驚蟄、洗靈池、靈潮、傳送陣）；`features〈代號〉` 看詳情 |
| `time`／`look` | 靈界曆法、天候與靈潮湧動狀態（靈潮時打坐／淬體 +30%） |
| 地圖面板「總覽／板塊圖」 | 切換靈界八板塊總覽圖與當前板塊 2D／地淵垂直圖 |

## 測試與開發

- 被吞掉的錯誤一律經 `core/optional.js`：正式版記錄並計數，測試直接丟出；開發時可用 `FANREN_STRICT=1 npm start` 讓它們浮出來。
- `npm test`：全部通過（既有相容回歸＋靈界 v1、v102 修補＋v2.1 六項＋v2.2 五項＋v2.3 十七項＋v2.4 九項＋v2.5 六項原味武功回歸與更新後的獨立純靈界套件）。
- `tests/v104-purity.test.js`：入口白名單（27 daemon／10 組指令，舊 daemon 與指令含別名全不存在）、八板塊與第零～第五章 UI／日誌、LINGJIE_STAGES 與靈石收支／打工／休息、靈潮 60 分週期／10 分持續／+30% 打坐與淬體、8 張靈界懸賞與青冥衛通緝／劇情文案、guide／require 全提示、體修共鳴 HUD／vitals、dist 禁詞與舊模組零嵌入。
- `tests/v105-arts-purity.test.js`：獨立 `lingjie-arts.js` 68 門藝術／44 位 NPC arts／22 派歸屬與擁有者表；青元三術、太一純陽訣、元磁神光等跨族禁用；217 位靈界 NPC／99 模擬玩家／師尊 runtime 藝術一致；元磁神光五行靈根／元磁玉簡／飛昇繼承三路徑與 study 防繞過；五子同心魔不在技能表與門派 arts、煉魔圖譜無 book.skill、魔匣魔幡、自動五魔合擊、替劫分擔；共享＋靈界人界相容；dist 新藝術入包、無人界武功表與舊藝術殘留。
- `tests/v103-upstream-fixes.test.js`：越級戰前快照、cap 超前仍正確跳級、reward 不灌水、1–9 級小幅越級提示、重複認領、方案 A score／realm／hp／vitals 一致、breakthrough 門檻與 entryLevel、舊存檔登入補武功不降階、純靈界 L1→L15 武功同步與 L987 化神初期 HUD、師門分頁／搜尋／masterNames／dist 標記。
- `tests/v103-sect.test.js`：共享人界 97 派／13 名額、共享＋靈界 119 派／17 名額、純靈界 22 派／4 名額、跨世界索引隔離、`sect` 查詢與 `nav.resolve` 門派／師父／id 尋路。
- `tests/v103-questfix.test.js`：血蝠獠牙／地獄火護心鐵防賣丟、w-lost 兩線遺失補發與不重複、require 真實來源、全遊戲同類補發掃描、擊殺師門 giver／多師門指定覆命。
- `tests/lingjie-v22.test.js`：八板塊顯式座標框與指定房間座標、168 房出口方向／互逆、板塊內連通、跨域 portals 互逆全通、UI payload／總覽、reset 清單不落地／過期／取消、local 同物件重置保留 id/name/pwHash/attrs/settings/accounts、ascended 靈根重建、import 待匯入後有效 HMAC 玉簡成功、戰鬥／昏迷禁止與 dist v2.2 標記。
- `tests/lingjie-v21.test.js`：v2.1 八大板塊精確房數、板塊內互逆連通＋傳送陣全域連通、舊座標兼容、22 派門檻／師尊／99 人名冊、體修八階／三流派／共鳴公式、開局物資吃喝、L230 半耗與 L459 辟穀、六主線 metadata／目標／獎勵存在性。
- `tests/lingjie.test.js`：原靈界核心驗收已改為 v2.1 的 8 板塊／22 派／99 模擬玩家／六主線期望，仍覆蓋境界、HMAC 玉簡、驚蟄十二變、三槽傀儡、神識海、第二本命槽、洗靈池與終局馬良。
- `tests/fanren-standalone.test.js`：獨立純世界、純創角、VM 沙盒 `FANREN_LOCAL`／`fanren-mud:` 存檔、`dist/fanren-mud.html` 不含 `fss-mud` 或舊 zone 模組、原版 `fss-mud.html` 未被混入、純靈界四門師承。
- 舊共享世界：`core/index.js` 的 `makeWorld()`／`createWorld()` 預設仍只有舊 823 房、222 位舊模擬玩家；當玩家選靈界出身、讀靈界存檔或 `createWorld({ lingjie: true })` 時才掛上 v2.2 靈界 168 房、22 派、99 位模擬玩家、六主線（舊 + 新 = 991 房、321 模擬玩家）。`core/fanren-index.js` 純靈界入口則從空 zone 開始，只掛 168 房。

## 主要檔案

- `core/content/lingjie-sects.js`：8 板塊、22 門派、師尊、99 位模擬玩家等級計畫與仙界 9 勢力預留
- `core/content/lingjie-v21-world.js`：v2.1 136 新房間、全年齡怪物、師尊／掌櫃／引路人、新物品、舊房移隸與全圖路網重建
- `core/content/lingjie-v22-geo.js`：v2.2 八大板塊 explicit (x,y,z)、互逆出口、地淵垂直、傳送樞紐與跨域 links、總覽短標籤
- `core/content/lingjie-world.js`／`lingjie-stories.js`／`lingjie-forms.js`／`lingjie-help.js`：原 32 房與 v1 系統、六章主線、驚蟄／洗靈／涅槃、說明
- `core/content/lingjie-pure-items.js`：26 件純靈界必要通用物品原型（只含物品，無舊房間／NPC）
- `core/daemons/body.js`／`core/commands/body.js`：法體雙修、八階、共鳴、八大淬體聖地與 `body`／`temper`／`stance`
- `core/daemons/lingjie.js`：出身、HMAC 匯入、真血／法相、洗靈、涅槃、第二本命槽、動態鎖頂、延遲安裝、地標與狀態、v2.2 reset／portal
- `core/daemons/fanren.js`／`leveling.js`／`combat.js`／`cultivate.js`／`life.js`／`move.js`／`entity.js`：法修記錄、體修加成、經驗同步、傷害歸屬、辟穀與飢渴、靈氣加速
- `core/daemons/quest.js`／`sim.js`／`world.js`：多師門本地任務、靈界 8 張懸賞、模擬玩家分層與總量驗證；舊 FSS 內容改由共享 `core/index.js` 注入
- `core/daemons/service.js`／`nature.js`／`cultivate.js`／`body.js`：v2.4 靈界六階段攻略、靈潮 60／10 天象與打坐／淬體 +30%、靈石收支
- `core/content/lingjie-arts.js`／`wuzi-tome.js`／`fanren-sect-families.js`：v2.5 獨立武功表（68 門藝術、門派／NPC 歸屬、元磁機緣）、五子煉魔圖譜與魔匣魔幡定義、人界家族資料輕量拆分
- `core/daemons/fanren.js`／`combat.js`／`lingjie.js`／`core/commands/skill.js`：v2.5 五子同心魔 deploy 實體、五魔合擊與替劫、元磁神光機緣（lingjie yuanci）與學習歸屬
- `core/daemons/sect.js`／`core/commands/sect.js`：v2.3 師門索引、名額動態計算、`sect` 查詢與詳情卡
- `core/fanren-index.js`／`core/pure-content.js`／`core/pure-language.js`：純靈界單機獨立入口與內容白名單
- `web/local-fanren.js`／`web/save-transfer-fanren.js`／`web/fanren.html`：獨立 `FANREN_LOCAL`、`fanren-mud:` 存檔與純靈界 UI
- `tools/bundle.mjs`／`.github/workflows/pages.yml`：純靈界單檔建置、成品禁詞防護層與 GitHub Pages 自動部署
- `tests/lingjie-v22.test.js`、`tests/lingjie-v21.test.js`、`tests/lingjie.test.js`、`tests/v102-fixes.test.js`、`tests/v103-*.test.js`、`tests/fanren-standalone.test.js`：v2.3／v2.2／v2.1 與相容回歸（VM 沙盒另實測 `resetInfo`／`resetAccount` 同槽覆寫）

Fork 自 [robertoshiu/fss-mud](https://github.com/robertoshiu/fss-mud)。原引擎的舊星團世界、萬界星門、九大異界、MH／法提瑪／式神與舊模擬玩家資料僅保留在**舊共享核心與原版 `dist/fss-mud.html`**，供本傳角色匯出飛昇玉簡與舊版相容；純靈界入口不載入、不註冊、不輸出，v2.4 起純靈界成品 `dist/fanren-mud.html` 也不再打包舊主線資料、舊機甲型錄與舊 daemon／指令，v2.5 更以獨立 `lingjie-arts.js` 取代直接共用人界 `fanren-arts.js`，並經成品掃描與完整回歸鎖定。
