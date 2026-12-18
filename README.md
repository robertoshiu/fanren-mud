# 凡人修仙傳・靈界篇（fanren-mud）

[![部署純靈界 fanren-mud 到 GitHub Pages](https://github.com/robertoshiu/fanren-mud/actions/workflows/pages.yml/badge.svg)](https://github.com/robertoshiu/fanren-mud/actions/workflows/pages.yml)

**線上遊玩（GitHub Pages，只有純靈界篇）：** <https://robertoshiu.github.io/fanren-mud/>

**原始碼（直接建立的獨立 repo，非 GitHub fork）：** <https://github.com/robertoshiu/fanren-mud>

**直接開啟純靈界單檔：** <https://robertoshiu.github.io/fanren-mud/fanren-mud.html>

以 [fss-mud](https://github.com/robertoshiu/fss-mud) 的零相依引擎 Fork 而成的**獨立純血修仙續作**：沿用 Web 終端、Telnet、房間圖、指令解析、地圖、模擬玩家與存檔框架，完全剝離武俠招式包袱，主線聚焦靈界 **L987–L2026**，並以純資料預留仙界 **L2027–L4599**。

> 本作是《凡人修仙傳》同人 MUD 練習作品；原作人物、地名與專有名詞屬原作所有。描述、對白、詩號以原作設定為本重寫，不整段轉錄長篇原文。

## 獨立純靈界單機檔：`dist/fanren-mud.html`

`fanren-mud.html` 是**另一個、真正獨立的檔案**，不是 `fss-mud.html` 改名或換皮，也不覆寫原版：

- `npm run build` **只產生 `dist/fanren-mud.html`**。`dist/fss-mud.html` 是倉庫庫存的原版檔，維持原狀、不參與此建置，也不被改寫。
- 純靈界建置入口是 `core/fanren-index.js` → `web/local-fanren.js` ＋ `web/fanren.html`。入口**不 import 舊版 `core/content/index.js`**，打包結果完全不含舊 zone 模組、舊 823 房／城鎮／NPC／星團主線或舊武俠武功；檔名、標題、UI、開場白、快捷按鈕與說明目錄皆為靈界專屬。
- 新角色只會看到**三種靈界出身**（`1` 本傳飛昇匯入、`2` 預設飛昇新檔、`3` 靈界本土凡人檔），直接以「凡　人　修　仙　傳・靈　界　篇」獨立開場；不會再插入原版星團三出身或 4–6 選項。
- 世界嚴格只有 **4 板塊／32 房、12 勢力、45 位模擬玩家、43 個實際用到的武功定義**（含 11 基本武功＋靈界師尊傳授的修仙功夫），`world.validate()` 為 0 問題。必要的通用物品（鋼劍、丹藥、妖獸皮、秘笈等 23 件）以 `core/content/lingjie-pure-items.js` 的白名單注入，不引入舊房間。
- 師門與日常玩法也是純靈界自給自足：四門並修、第五門拒絕；師尊的師門任務使用靈界本地目標（靈田靈鼠、靈礦石傀、靈紋妖狼、靈甲野豬、地淵妖將、廣寒殘靈、雷鵬）與靈界靈草／獸皮收集，不再依賴舊地圖的目標或掉落物。
- 存檔 namespace 改為 **`fanren-mud:`**，與原版 `fss-mud:` 完全分開；單機 API 為 `window.FANREN_LOCAL`，匯出的存檔封包 `app: "fanren-mud"`、`payload.prefix: "fanren-mud:"`。兩邊的 localStorage、匯出檔與 UI 偏好互不覆蓋。
- 原始共享引擎／決定性測試仍保留：`web/local.js` 與 `dist/fss-mud.html` 是原版基準，用來驗證未混入靈界；`createWorld({ lingjie: true })` 的舊延遲掛載供伺服器相容使用，但純靈界單機版不經該入口。

## v102 漏洞同步修補

- **預設玩家不再跳過等級進度**：`p.level` 可維持 `null`（相容舊存檔），但 `leveling.isActive` 對所有玩家為真，`levelOf` 改以 `skills.cap(p)` 估算。戰鬥獎勵、丹藥與主線里程碑的百分比推進、破境緩衝、小幅越級倍率（3–9 級差 ×1.5～×2.5）都自預設角色起生效。
- **跳級後經驗落地**：由 `expForCap(level, player)` 反推 `skills.cap` 公式，跳級／鎖頂／百分比／破境／`setLevel` 都以 `_setLevel` 同步把 `p.exp` 補到新等級的技能上限經驗下限，不會再出現「訊息跳了 14 級、畫面與武功上限還停在舊級」。同一具名對手同一大境界重複擊殺會明確提示「越級頓悟已認領」，不再靜默。
- **傷害與擊殺歸屬**：`receiveDamage` 的 `damageBy` 與 `combat.die` 的獎勵／任務／懸賞認定，統一解析玩家本人、`isFatima.owner`、式神／召喚物／傀儡的 `owner`／`master`、`sim.ally.leader`；不再把這些來源稀釋到 `'other'`。NPC 的師徒 `master`（師門資料）不會被誤認為玩家主人。
- **多師門任務並存**：`p.quests.sects[family]` 每門一件，舊 `p.quests.sect` 是自動遷移的可讀寫鏡子（舊存檔一載入就升級，新存檔兩者都寫）。同門仍限一件；不同門可同時接取，`onKill`／`onGet`／`onGive` 各自遍歷並標示「師門任務・門派名」。`quest` 日誌改列「【師門任務（共 N 件）】」、逐條門派／目標／進度／指定覆命師父與跑圖提示，完成列 `[已完成・向 師父 覆命]`；`score` 與登入歡迎訊息都有「身負師門：門派（n/c）、門派（可覆命）」摘要。`quest cancel <門派名>` 可只放棄一門；只有一件時 `quest cancel` 可直接用，多件不指定會列清單要求指定；取消或叛師只收回該門的密函。
- **四門靈界師承**：同一靈界篇世界（`凡人修仙傳・靈界篇`）`sectLimit=4`，可同時拜入四個不同靈界勢力（一門限一位師父、最多四門並修），第五門才拒絕；舊世界 13 門與加拜規則不變，全資料片合計最多 `TOTAL_SECT_SLOTS=17` 門。叛逆可只退一門，各門師門任務／貢獻獨立。
- **招式更名集中化**：各武功模組保留可直接 import 的冪等更名，`core/content/index.js` 進一步在所有武功（`skills`、`related`、`sect-arts`、`extra-sects`、`jinyong-arts`、`fengyun-arts2`、`gulong-arts`、`fanren-arts`）都合併進同一份 `skills` 後統一 `applyAllPerformRenames(skills)`，補齊後載武功。修仙青元劍訣的「萬劍歸宗」正名為「青元劍潮」；`world.validate()` 加入全域招式名重複檢查。存檔只存技能 id，舊檔重載即套用新版招式名，不需手動改 localStorage。

## 立即遊玩

需要 Node.js 18 以上，不需 `npm install`，沒有第三方執行期相依。

```powershell
npm start
# 或
node server/main.js
```

- Web 終端：<http://localhost:8080/>
- Telnet／MUD 客戶端：`127.0.0.1:4000`（UTF-8，支援 GMCP `Char.Vitals`／`Room.Info`）
- 環境變數：`FSS_HOST`、`FSS_HTTP_PORT`（或 `PORT`）、`FSS_TELNET_PORT`、`FSS_DATA`
- 存档位置：`data/players/<代號>.json`、`data/world.json`；設定在 `config.json`
- `config.json` 的 `"lingjie": true` 會令伺服器啟動時預載靈界篇；`server/main.js` 亦接受 `createWorld({ lingjie: true })`

**獨立純靈界單機 HTML**（直接雙擊即可遊玩；存檔在瀏覽器 localStorage，可從上方匯出／匯入整份存檔）：

```powershell
npm run build
# 只產生／更新 dist/fanren-mud.html；原版 dist/fss-mud.html 原封不動
# 以瀏覽器開啟 dist/fanren-mud.html（單一離線 HTML，無外部 JS/CSS/manifest 相依）
```

存檔在 `fanren-mud:p:<代號>`／`fanren-mud:state`／`fanren-mud:last`；原版 `fss-mud:*` 不會被讀寫。兩份 HTML 可以同時放在 `dist/`，各自開啟、各自存檔、互不干擾。

### GitHub Actions 自動部署

- `.github/workflows/pages.yml` 在 push 到 `main` 或手動 `workflow_dispatch` 時執行。
- Build job 依序跑全部 **665 項測試**、`npm run build`、檢查 `dist/fanren-mud.html` 存在，並只把這個純靈界檔複製成 Pages artifact 的 `index.html`／`fanren-mud.html`；artifact 不含 `fss-mud.html`、舊 zone 或任何混合版。
- Deploy job 透過官方 `actions/deploy-pages` 發布到 **<https://robertoshiu.github.io/fanren-mud/>**。Pages 的 Build and deployment source 設為 **GitHub Actions**，不是舊的 branch／`dist/site` 發佈方式。
- repo 是 `robertoshiu/fanren-mud` **直接 new 的獨立 repository**（`isFork: false`）；不是把 GitHub 上的 `robertoshiu/fss-mud` rename。原有 Git commit 歷史保留以標示來源，原版 repo／原版 `dist/fss-mud.html` 仍獨立存在。

## 遊戲特色

### 一、三種開局出身

**獨立純靈界單機版**創角流程只列靈界三出身（`1/2/3`）；共用伺服器版在原有星團三出身（`1–3`）後提供靈界三出身（`4–6`）。亦可在遊戲中輸入 `lingjie start ...`；完整比較可看 `guide lingjie`、`lingjie`。

| 獨立版／共用版 | 出身 | 起始 | 內容 |
|---|---|---|---|
| 1／4 | 本傳飛昇匯入檔 | L987–L1110 原樣繼承 | 驗證本傳 HMAC-SHA256「飛昇玉簡 JSON」，全額繼承靈根、掌天瓶、本命青竹蜂雲劍、虛天鼎／風雷翅／元磁神光／乾藍冰焰、天煞魔屍／五子同心魔／銀罡傀儡、噬金蟲／啼魂獸／豹麟獸／銀月／大衍神念、真靈古羽／精血殘片與 `w-xiuzhen` 武道金丹／佛道舍利。武俠招式剝離為永久被動「下界武道真意（初入靈界神識／體魄 +5%）」。 |
| 2／5 | 預設飛昇新檔 | L987 化神初期，靈界飛昇台 | 自選五行或風／雷／冰／暗／天靈根（獨立版 `2 wind`、共用版 `5 wind`；省略為 `zhen` 五行真靈根），配發標準化神過渡套裝（袍、冠、靴、帶）、基礎本命飛劍與 1 具標準銀罡傀儡（第 1 槽）。本傳限定異寶可以天淵城拍賣會／地淵秘境同階靈寶替代。 |
| 3／6 | 靈界本土凡人檔 | L1 靈界普通人，人族邊陲小鎮 | 從零體驗；靈界靈氣 **3x–5x** 加速修煉（L1 3x，隨等級提高至 5x；戰鬥與丹藥經驗皆套用），在世家測靈廳 `linggen test <root>` 覺醒靈根，經天淵外門養成，L987 與飛昇路線 100% 匯流。 |

本傳玉簡匯入：先在能飛昇的人界角色上 `ascend export`，再在新角色或續作角色輸入：

```text
ascend import <完整飛昇玉簡 JSON>
# 或創角選 1（共用伺服器版 4），貼上玉簡 JSON
# 或 lingjie import <JSON>
```

驗證失敗、格式錯誤、等級不在本傳化神 L987–L1110 時一律拒絕，不改出身、不掛載世界。成功時自動列點所有繼承資產。長 JSON 指令已放寬至 16 KB，Web、Telnet 與單機皆可貼上。

### 二、境界階梯與鎖頂

| 境界 | 等級 | 解鎖內容 |
|---|---|---|
| 凡人～築基 | L1–L458（鎖頂 L458） | 靈界土著凡人、靈氣 3x–5x、外城靈田／世家測靈廳／天淵外門試煉 |
| 結丹 | L459–L665 | 外門試煉、低階靈礦、外圍妖林 |
| 元嬰 | L666–L986 | 天淵外圍世家大比、青冥衛預備營、化神渡劫 |
| 化神 | L987–L1110（鎖頂 L1110） | 三出身匯流、靈界飛昇台、青冥衛初階任務 |
| 煉虛 | L1111–L1368（鎖頂 L1368） | 地淵妖巢深層、雷鳴大陸洗靈池、廣寒界殘門 |
| 合體 | L1369–L1687（鎖頂 L1687） | 超十級真靈神獸雷鵬、噬金蟲王／啼魂獸完全體、蠻荒與魔劫前線 |
| 大乘 | L1688–L2026（鎖頂 L2026） | 莫簡離、八大真靈王、魔界三始祖、蟹道人、火須子、魔光與血祭魔王馬良 |

現行靈界篇上限 **L2026（大乘大圓滿）**；`breakthrough` 在 L2026 會明確提示仙界通道尚未開啟、底蘊完整封存。舊 `FANREN_LEVEL_CAP=1110`、舊 `REALM_CAPS` 與舊人界世界仍保留相容（原 823 房、222 位舊模擬玩家）。

越級：`ΔL = min(floor((Lm − Lp) / 2 × k), 60)`，傷害佔比 `k ≥ 30%`，單挑 k=1；靈界大境界鎖頂依序 L1110 → L1368 → L1687 → L2026，溢出轉破境契機（上限 +35%）。戰鬥等級差：本傳 L1–L1110 沿用 ±45，靈界起用前向公式 ±50 與大境界壓制，整體傷害係數仍夾在 0.25–2.2。

**仙界預留（active=false）**：真仙 L2027–L2344、金仙 L2345–L2788、太乙 L2789–L3455、大羅 L3456–L4320、道祖 L4321–L4599（全宇宙終極上限）。資料驅動 `REALMS[]`／`PLANES`／`REALM_CAPS_FULL`；開啟仙界只切換設定，不需重寫 `combat.js`。`PLANES.xianjie` 已定義仙靈力／仙元石與經驗吸收率 ×10；靈根 `laws: []`、法寶 `tier: 'immortal'`、仙傀／三尸化身掛點均已預留。

### 三、靈界全地圖：4 板塊 × 8 房＝32 房

全部 `aura: 'spirit_rich'`，四板塊以蛇行路網互逆相連，無倒置、無單向；可經 `travel` 地標前往（載入靈界後才加入導航表，不污染舊世界）。

- **板塊零・靈界人族下轄外城（L1–L986）**：人族邊陲小鎮 → 靈氣藥田 → 世家測靈廳 → 天淵外門演武場 → 低階靈礦洞 → 靈獸外圍林 → 聚靈試煉塔 → 外城傳送廣場
- **板塊一・天淵城與雷鳴大陸（L987–L1368）**：靈界飛昇台 → 天淵城・外城坊市（天淵拍賣會）→ 天淵城・青冥衛任務殿 → 天淵城・百造閣 → 地淵妖巢 → 雷鳴大陸 → 雷鳴大陸・洗靈池 → 廣寒界殘門
- **板塊二・蠻荒界域與神獸古巢（L1369–L1820）**：蠻荒八族邊境 → 八荒山外圍 → 八荒山・真靈王殿 → 真靈血池遺址 → 雷鵬神禽古巢遺址 → 上古真靈禁地 → 蠻荒古傳送壇 → 跨族集結營
- **板塊三・魔劫聖域與風元大乘終局（L1688–L2026）**：魔劫前線戰場 → 魔界聖域入口・涅槃始祖殿 → 魔界聖域・寶花始祖行宮 → 魔界聖域・元魘始祖魔域 → 人族青元宮 → 靈皇聖殿 → 風元大陸・血祭祭壇 → 飛昇仙界接引台

### 四、靈界完全體核心系統

#### 《驚蟄十二變》完整十二真靈

首次進入 `spirit_rich` 且達 L987 會提示「靈界元氣充沛！」。`blood list` 看血譜／已收集，`blood inspect <真靈>` 看被動與神通，`blood absorb <真靈>` 於各來源地吸納未收集真血，`transform <真靈名>` 展開完整法相，`transform off` 收起；`transform` 查目前法相。人界及非 `spirit_rich` 一律提示靈氣不足，完整變身只在靈界解鎖。

1. 真龍（真靈血池／龍族遺跡）— 全屬性與真元暴漲、真龍吐息破防
2. 真鳳（天鳳遺羽／冰鳳線）— 極炎神火範圍、一次致命傷鳳火浴火回復 35%
3. 游天鯤鵬（八荒山岳冕傳承、與古羽共鳴）— 空間遁速、風雷雙系增傷
4. 山嶽巨猿（山嶽試煉）— 最高肉身防禦、法體雙修物理爆發
5. 五色孔雀（五光族遺跡／元磁神光）— 五色神光刷落五行法寶、五行減傷
6. 雷鵬（超十級神獸，古巢）— 與辟邪神雷連動增傷 +25%、極速閃避
7. 九天青鸞（魔界／靈界秘境）— 風刃連擊、每回合淨化己方全體負面
8. 玄武（小修羅界／極寒深淵）— 最強水土防禦、反彈傷害
9. 騰蛇（蠻荒毒沼／上古遺蛻）— 神識震懾、蝕骨魔毒剋高回復
10. 麒麟／墨麒麟（靈界古遺跡）— 祥瑞與墨焰雙態、法寶暴擊與全五行抗性
11. 蜃龍（幻海秘境）— 蜃氣幻境大幅降低 Boss 命中與必殺
12. 羅睺（八荒山羅睺試煉，可替換 **朱厭／霸下**）— 吞噬魔氣真元化護盾、專克魔劫

法相數值在 `combatModifiers(p)`／`jingzheModifiers` 中合併，實戰由 `combat.js` 套用增傷、減傷、辟邪神雷倍率等；`blood list` 顯示每項收集狀態與解鎖等級，`weakpointHint` 等神識海被動持續生效。洗靈池消耗真血實物不影響已登錄的血譜。

#### 三槽化身傀儡、出戰靈獸與神識海

- 三槽 `deploy <1|2|3> <單位>` 各自獨立 HP、不壓縮戰陣；**嚴禁同一單位佔兩槽**，五子同心魔是單一實體，只佔 1 槽。
- 完整可部署：第二元嬰・天煞魔屍（替劫／攻伐）、五子同心魔、銀罡元嬰後期傀儡、魔化修羅傀儡（靈界新煉）、**蟹道人**（L1940 偽仙傀儡王牌）。
- 出戰靈獸 1 位：噬金蟲王完全體、啼魂獸完全體、**火須子**（L1688+，與馬良同期）、豹麟獸高階體（另保留舊三獸）。境界不足會拒絕出戰。
- 神識海 2 位純被動：大衍神君神念碎片、銀月（靈界完全體：全法寶 +22%、弱點破防）、**魔光**（L1688+，免疫幻術，對魔族與馬良血祭法陣破防 +25%）、**玄天斬靈劍靈**（L1951+，玄天斬靈劍冷卻 −1 回合）。`spirit bind 1|2 <靈獸>`、`spirit unbind 1|2|all` 或 `pet sea <靈獸>`；出戰與神識海不可混放。

#### 神識御寶 6 格輪盤與第二本命槽

- 6 格主動輪盤：虛天鼎、風雷翅、元磁神山、乾藍冰焰、山河珠、平天尺，新增終局候選 **玄天斬靈劍**（`tier:'immortal'`）；`fabao equip`、`unequip`、`auto`、`list`。六格嚴格不重複。
- 大乘（L1688+）可同時懸浮御使 **4 件法寶連攜**（結丹 1／元嬰 2／化神～合體 3／大乘 4；`activeLimit`／`chainLimit`）。
- 本命槽開放至 **2 格**：第一槽為本命青竹蜂雲劍（或預設飛昇的基礎本命飛劍），第二槽以 `fabao natal 玄天斬靈劍` 入駐（須 L1688+ 並持有），`fabao natal clear` 卸下。`treasureStats` 回傳 `natalSlots`、`natalSlotLimit: 2`。

#### 《梵聖真魔功》三頭六臂・涅槃三變與洗靈池

```text
# 達大乘 L1688+，至魔界聖域・涅槃始祖殿
ask 涅槃始祖 about 梵聖真魔功
# 或 nirvana learn（需在涅槃始祖殿）；nirvana 查看狀態
```

補全三變後永久增幅：物理傷害 +15%、法術傷害 +15%、所受傷害 −10%、法寶傷害 +10%，與驚蟄十二變、六格輪盤共鳴。主線三的 ask 步驟會同時完成學習。

雷鳴大陸・洗靈池（`travel 洗靈池`）：

```text
wash                         # 查看主／副靈根、有效倍率、真血存量
wash purify                  # 提純主靈根：純度 +8%，上限 200%
wash awaken wind             # 覺醒副異靈根（風／雷／冰／暗；終身一次；不可同主根）
```

每洗一次消耗 1 份真靈精血（通用真靈精血、精血殘片或任一真靈真血）。偽靈根於大乘後期 L1688+ 觸發底蘊反超（等效 +0.85x），副異靈根同時全額發揮，實現後期逆襲；主副靈根均預留 `laws: []`。

### 五、12 大拜師勢力 × 45 位原著小人物模擬玩家

靈界 12 派各配置 2–4 位模擬玩家：前 10 派各 4 位＋靈皇聖殿 3 位＋天外神識秘宗 2 位＝**45 位**。全數取自原著靈界／魔界／蠻荒支線小人物，`world.validate()` 校驗 267 位模擬玩家（222 舊＋45 新）零重名、零互含；靈界共有 53 位核心／掌門／妖獸 NPC。**同一靈界篇世界開放 4 個師門名額**：12 派中可任選四門同時拜師（一門限一師傅），第五門才會被拒；每門師門貢獻、稱號與每師門一件的師門任務各自獨立。

| # | 勢力 | 核心流派 | 模擬玩家 |
|---|---|---|---|
| 1 | 天淵城・青冥衛 | 巡邏戰技、驚蟄十二變入門 | 柳水兒、石昆、白果兒、雷蘭 |
| 2 | 青元宮 | 辟邪神雷＋72 口青竹蜂雲劍陣 | 海大少、田飛兒、石堅、白璧 |
| 3 | 雷鳴・天雷宗 | 雷靈根極致炮台、洗靈池加成 | 林銀屏、金越禪師、葉穎、趙無歸 |
| 4 | 百造山／千機閣 | 3 槽傀儡、6 格法寶溫養 | 千機子、玄青子、公孫杏、魯百巧 |
| 5 | 八荒山・真靈王盟 | 驚蟄十二變十二神獸切換 | 利奇馬、小白、柳自在、車騎恭 |
| 6 | 天鵬聖族 | 風雷極速先手、超十級雷鵬血脈 | 金悅、白鳳、魚店主、青龍上人 |
| 7 | 巨猿／慶猿聖族 | 極致肉身近戰爆發、硬扛坦傷 | 袁罡、蒙山、石猛、熊闊 |
| 8 | 涅槃聖祖宮 | 梵聖真魔功・涅槃三變法體雙修 | 黑鄂、碧影、赤煞、玄冥子 |
| 9 | 寶花聖域 | 玄天仙藤木系控場、靈植催熟毒傷 | 六足、血光、枯骨、花影 |
| 10 | 元魘魔宮 | 暗靈根魔器流、強化出戰靈獸 | 毒龍尊者、陰煞魔君、黑瞳、紫血 |
| 11 | 靈皇聖殿 | 五行／元磁法術炮台、高真元連攜 | 木青、彩流罌、金靈子 |
| 12 | 天外神識秘宗 | 幻術神識破防、雙神識海寄宿增幅 | 心魔子、幻月散人 |

各派師尊（青冥衛金青、青元宮韓立、天雷宗雷罡尊者、千機閣千機老祖、真靈王盟白澤、天鵬岳冕、巨猿山嶽巨猿、涅槃始祖、寶花始祖、元魘始祖、靈皇、天外神識秘宗幻月老祖）皆為可 `bai` 拜師的 NPC，12 門靈界內功於載入時注入。舊人界 19 派、萬界 78 派與星團內容在舊世界完全保留；靈界 12 派只在續作載入後加入。

**仙界 9 大勢力預留**（36 名仙界模擬玩家未安裝；與靈界 12 派合計 21 勢力）：天庭（時間法則）、輪迴殿（輪迴法則）、真言門（彌羅老祖時間古宗）、燭龍道、九元觀、金源仙宮、太歲仙府、蠻荒仙庭、灰界／九幽魔宗。

### 六、四大單向主線（L987–L2026）

1. **《天淵青冥衛・地淵試煉與雷鳴洗靈》** L987–L1368，9 步：飛昇台落地 → 青冥衛報到 → 深入地淵 → 斬地淵妖王 → 覆命 → 赴雷鳴大陸 → 抵洗靈池 → 請教雷罡尊者 → 探廣寒界殘門／廣寒殘靈試煉（得五色孔雀真血與稱號「天淵青冥衛」）
2. **《蠻荒八荒山・八大真靈王與雷鵬古巢》** L1369–L1687，12 步：白澤問心 → 岳冕鯤鵬 → 墨玉麒麟 → 山嶽巨猿 → 柳岐青鸞 → 羅睺吞魔（朱厭／霸下）→ 真靈血池 → 雷鵬古巢 → 斬超十級雷鵬 → 上古真靈禁地 → 蠻荒古傳送壇 → 白澤覆命（十二真血集齊、稱號「蠻荒真靈盟主」）
3. **《魔劫降臨・魔界三大始祖與梵聖大乘》** L1688–L1950，10 步：莫簡離問計 → 魔劫前線 → 魔界聖域涅槃殿 → 補全梵聖涅槃三變 → 寶花行宮 → 結盟 → 元魘魔域 → 迎戰元魘始祖 → 請教大乘天劫 → 莫簡離覆命（稱號「梵聖大乘」）
4. **《風元血祭・攜蟹道人火須子魔光斬魔王馬良》** L1951–L2026，7 步：青元宮整備 → 蟹道人破陣之策 → 火須子出戰同行 → 魔光寄宿神識海 → 風元血祭祭壇 → 斬血祭魔王馬良（L2026）→ 飛昇仙界接引台（稱號「靈界大乘圓滿」）

主線 `requires` 單向串聯、giver 皆在安全房、戰鬥及擊殺目標 0 重複；完成主線二會集齊十二真靈血。主線三與涅槃始祖的 ask 互動同時觸發涅槃三變學習，不會吃掉任務推進。

### 七、導引與防呆

```text
guide lingjie      續作總覽：三出身、境界、32 房、12 勢力、45 模擬玩家、四主線、仙界預留
guide sects        12 大拜師勢力／推薦靈根／流派／師尊駐地／45 位模擬玩家名單
guide jingzhe      驚蟄十二變十二真靈、被動、神通、來源、真血物品與收集法
guide wash         雷鳴大陸洗靈池：提純、覺醒副靈根、偽靈根後期反超
guide maliang      血祭魔王馬良（L2026）戰前整備清單與接引台防呆
guide lingjie_origins  三出身比較；guide lingjie_factions  12＋9＝21 勢力
```

同文可用 `help <主題>`；`help` 目錄已收錄 `help lingjie`、`help sects`、`help jingzhe`、`help wash`、`help maliang`。首次情境提示：進入 `spirit_rich` 且 L987+ 提示驚蟄；首次抵達雷鳴大陸提示洗靈池；進入血祭祭壇前（及該板塊入口）自動顯示馬良戰前整備；抵達飛昇仙界接引台或 L2026 時顯示「你已立於靈界大乘巔峰（L2026）！真仙至道祖仙界通道（L2027–L4599）將於後續資料片開啟，目前所有真靈血脈、法寶與破境底蘊均已完整封存備用。」再訪接引台仍會顯示。

戰前清單：辟邪神雷破血祭護盾；三槽化身部署蟹道人／天煞魔屍／五子同心魔；出戰靈獸火須子；神識海寄宿魔光；六格輪盤四寶齊出；驚蟄法相與梵聖涅槃三變；與大乘韓立、莫簡離、蟹道人、火須子、魔光、寶花始祖、八大真靈王聯軍。

## 常用指令

| 指令 | 用途 |
|---|---|
| `lingjie`／`realm`／`realm aura` | 續作狀態、等級境界、大境界鎖頂、靈氣界權限 |
| `lingjie start new [root]`／`lingjie start local [root]` | 既有角色轉入預設飛昇／本土凡人開局（建議新角色） |
| `ascend import <JSON>`／`lingjie import <JSON>`／`ascend new [root]`／`ascend mortal [root]` | 三出身入口 |
| `lingjie`／`fanren`／`fanren status` | 靈根、掌天瓶、3 槽傀儡、靈獸、法寶、驚蟄真血、涅槃三變 |
| `blood list`／`blood inspect <真靈>`／`blood absorb <真靈>` | 驚蟄血譜／真靈詳情／來源地吸納 |
| `transform <真靈>`／`transform off` | 展開／收起真靈法相 |
| `wash`／`wash purify`／`wash awaken <wind\|thunder\|ice\|dark>` | 洗靈池 |
| `deploy 1\|2\|3 <傀儡>`／`deploy recall`／`slots`／`avatar mode 攻伐\|替劫` | 三槽化身傀儡 |
| `pet active <靈獸>`／`pet sea <靈獸>`／`spirit bind 1\|2 <靈獸>` | 出戰 1／神識海 2 |
| `fabao`／`fabao equip <法寶>`／`fabao auto on`／`fabao natal <法寶>` | 六格輪盤與第二本命槽 |
| `nirvana [learn]`／`ask 涅槃始祖 about 梵聖真魔功` | 梵聖真魔功・涅槃三變 |
| `bai <師尊>`／`skills <師尊>`／`learn <師尊> <內功>`／`enable force <內功>` | 12 勢力拜師與功法 |
| `travel <靈界地標>`／`quest`／`guide <主題>`／`help <主題>` | 導航、四主線、說明 |
| `quest cancel <門派名>` | 多師門時只放棄指定門派的任務（只有一件可省略門派名） |

## 測試與開發

```powershell
npm test                       # 全部測試（642 項舊相容回歸＋13 項靈界驗收＋5 項 v102 修補回歸＋5 項獨立純靈界回歸，共 665 項）
node --test tests/lingjie.test.js tests/v102-fixes.test.js tests/fanren-standalone.test.js
npm run build                  # 只重新打包獨立的 dist/fanren-mud.html（原版 dist/fss-mud.html 不觸碰）
node tools/check-world.mjs     # 舊世界內容檢核
```

舊共享世界採**延遲掛載**：`core/index.js` 的 `makeWorld()`／`createWorld()` 預設仍只有舊 823 房、222 位舊模擬玩家（保障舊回歸與既有世界狀態）；當玩家選擇任一靈界出身、匯入飛昇玉簡、讀取靈界存檔，或呼叫 `w.d.lingjie.install()`／`createWorld({ lingjie: true })`，才掛上四板塊 32 房、12 派、45 位靈界模擬玩家、12 門內功與四主線。`server/main.js` 依 `config.json` 的 `lingjie: true` 預載，這是共用伺服器版的相容行為。

**獨立純靈界版走另一條路**：`core/fanren-index.js` 的 `createWorld()` 強制 `pureLingjie`，從空 `zones: []` 起步，只掛靈界 zone；不載舊 823 房、不註冊舊模擬玩家、不把舊武功塞進玩家技能表。`web/local-fanren.js` 是它唯一的單機瀏覽器入口；`npm run build` 由此輸出 `dist/fanren-mud.html`。舊 `web/local.js` 保留為原版基準，不再被新 build 使用。

主要新增檔案：

- `core/fanren-realms.js`：完整靈界／仙界境界階梯、位面設定、仙界 9 勢力預留
- `core/content/lingjie-forms.js`：驚蟄十二變、真血、梵聖涅槃三變、靈界靈獸／傀儡／額外法寶、仙界預留欄位
- `core/content/lingjie-sects.js`：12 派、師尊、45 位模擬玩家、仙界 9 派
- `core/content/lingjie-world.js`：32 房、53 位 NPC、靈界物品與妖兽
- `core/content/lingjie-stories.js`：四大主線
- `core/content/lingjie-help.js`：guide／help 主題全文
- `core/daemons/lingjie.js`：出身、HMAC 匯入、真血／法相、洗靈、涅槃三變、第二本命槽、動態鎖頂、延遲載入
- `core/commands/lingjie.js`：`lingjie`、`blood`、`transform`、`wash`、`nirvana`
- `core/fanren-index.js`／`core/pure-content.js`：純靈界單機的獨立世界入口與白名單內容組裝（不載舊版 `core/content/index.js`）
- `core/content/lingjie-pure-items.js`：靈界必要的 23 件通用物品原型（由舊資料抽出，只含物品、不含任何舊房間／NPC）
- `web/local-fanren.js`／`web/save-transfer-fanren.js`／`web/fanren.html`：獨立 `FANREN_LOCAL`、`fanren-mud:` 存檔與純靈界 UI 模板
- `tests/fanren-standalone.test.js`：純世界、純創角、獨立存檔、產物純淨度與原版未被混入的回歸驗收
- `tests/lingjie.test.js`：續作完整驗收
- `tests/v102-fixes.test.js`：預設等級／跳級經驗同步、傷害歸屬、多師門任務、集中更名與靈界四門師承的回歸驗收

Fork 自 [robertoshiu/fss-mud](https://github.com/robertoshiu/fss-mud)。原引擎的萬界星門、九大異界、舊星團模擬玩家與既有存檔路徑均保留在**舊共享核心與原版 `dist/fss-mud.html`**，作為本傳角色匯出飛昇玉簡的來源與相容基礎；它們不會打包進或寫入**獨立純靈界版 `dist/fanren-mud.html`**。
