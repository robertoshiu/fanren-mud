# 凡人修仙傳・靈界篇（fanren-mud）v2.1 浩瀚靈界版

[![部署純靈界 fanren-mud 到 GitHub Pages](https://github.com/robertoshiu/fanren-mud/actions/workflows/pages.yml/badge.svg)](https://github.com/robertoshiu/fanren-mud/actions/workflows/pages.yml)

**線上遊玩（GitHub Pages，只有純靈界篇）：** <https://robertoshiu.github.io/fanren-mud/>

**原始碼（直接建立的獨立 repo，非 GitHub fork）：** <https://github.com/robertoshiu/fanren-mud>

**直接開啟純靈界單檔：** <https://robertoshiu.github.io/fanren-mud/fanren-mud.html>

以 [fss-mud](https://github.com/robertoshiu/fss-mud) 的零相依引擎為基礎獨立發展的純血修仙文字 MUD：**8 大板塊・168 房・22 可加入門派・99 名全等級模擬玩家・法體雙修・6 大原作主線・L1 凡人～L2026 大乘圓滿**，並以純資料預留仙界 L2027–L4599。

> 本作是《凡人修仙傳》同人 MUD 練習作品；原作人物、地名與專有名詞屬原作所有。描述、對白、詩號以原作設定為本重寫，不整段轉錄長篇原文。

## v2.1 浩瀚靈界版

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

- 每個板塊都有外圍聚落、客棧／坊市、練功野外、師門聖地與深處核心；全圖由連續蛇行正交路網連通，每條出口互逆。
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
- 最新純靈界世界：**8 板塊／168 房、22 門派、99 位模擬玩家、六章主線、法體雙修**，`world.validate()` 為 0 問題。純靈界 entry 只帶自身資料與 26 件白名單通用物品，不引入舊房間。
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
npm test                        # 全部 671 項測試
node --test tests/lingjie-v21.test.js   # v2.1 專項：世界／門派／法體／生存／六主線
```

**獨立純靈界單機 HTML**：以瀏覽器直接開啟 `dist/fanren-mud.html`（單一離線 HTML，無外部 JS／CSS／manifest 相依）。存檔在 `fanren-mud:p:<代號>`／`fanren-mud:state`／`fanren-mud:last`，可從上方匯出／匯入整份存檔。原版 `fss-mud:*` 不會被讀寫，兩份 HTML 可同時放在 `dist/` 各自遊玩。

伺服器版：`npm start`；環境變數 `FSS_HOST`、`FSS_HTTP_PORT`（或 `PORT`）、`FSS_TELNET_PORT`、`FSS_DATA`；存檔在 `data/players/<代號>.json`、`data/world.json`，設定在 `config.json`。`config.json` 的 `"lingjie": true` 令共用伺服器預載 v2.1 靈界 world（舊 823 房 + 新 168 房 = 991 房、321 位模擬玩家）；部署到 Pages 的是純靈界 168 房。

## 常用新指令

| 指令 | 用途 |
|---|---|
| `body`（或 `body status`） | 檢視法修／體修雙軌等級、八階體修境界、流派、共鳴與實戰加成 |
| `temper [藥散\|妖血]` | 於八大淬體聖地消耗材料淬體；體修可獨立拉高主等級 |
| `stance fa\|ti\|dual` | 切換法修禦寶／體修硬扛／法體連攜架勢 |
| `linggen test <靈根>` | 世家測靈廳覺醒靈根；凡人開局提示已內嵌 |
| `bai <師尊>`／`skills <師尊>`／`learn <師尊> <內功>` | 22 門派入門（純靈界依 minLevel）、學功法與內功 |
| `ask <師尊> about 任務`／`quest`／`quest cancel <門派名>` | 師門任務（靈界本地目標）、多師門日誌與指定取消 |
| `travel <地標>`／`quest`／`guide <主題>`／`help <主題>` | 靈界八板塊導航、六大主線與說明 |
| `blood list`／`transform <真靈>`／`wash`／`nirvana` | 驚蟄十二變、真血收集、洗靈池與梵聖涅槃三變（v1 系統全保留） |

## 測試與開發

- `npm test`：**671 項全部通過**（既有相容回歸＋靈界 v1、v102 修補＋v2.1 專項 6 項與更新後的獨立純靈界套件）。
- `tests/lingjie-v21.test.js`：v2.1 八大板塊精確房數與 168 房互逆連通、舊座標兼容、22 派門檻／師尊／99 人名冊、體修八階／三流派／共鳴公式、開局物資吃喝、L230 半耗與 L459 辟穀、六主線 metadata／目標／獎勵存在性。
- `tests/lingjie.test.js`：原靈界核心驗收已改為 v2.1 的 8 板塊／22 派／99 模擬玩家／六主線期望，仍覆蓋境界、HMAC 玉簡、驚蟄十二變、三槽傀儡、神識海、第二本命槽、洗靈池與終局馬良。
- `tests/fanren-standalone.test.js`：獨立純世界、純創角、VM 沙盒 `FANREN_LOCAL`／`fanren-mud:` 存檔、`dist/fanren-mud.html` 不含 `fss-mud` 或舊 zone 模組、原版 `fss-mud.html` 未被混入、純靈界四門師承。
- 舊共享世界：`core/index.js` 的 `makeWorld()`／`createWorld()` 預設仍只有舊 823 房、222 位舊模擬玩家；當玩家選靈界出身、讀靈界存檔或 `createWorld({ lingjie: true })` 時才掛上 v2.1 靈界 168 房、22 派、99 位模擬玩家、六主線（舊 + 新 = 991 房、321 模擬玩家）。`core/fanren-index.js` 純靈界入口則從空 zone 開始，只掛 168 房。

## 主要檔案

- `core/content/lingjie-sects.js`：8 板塊、22 門派、師尊、99 位模擬玩家等級計畫與仙界 9 勢力預留
- `core/content/lingjie-v21-world.js`：v2.1 136 新房間、全年齡怪物、師尊／掌櫃／引路人、新物品、舊房移隸與全圖路網重建
- `core/content/lingjie-world.js`／`lingjie-stories.js`／`lingjie-forms.js`／`lingjie-help.js`：原 32 房與 v1 系統、六章主線、驚蟄／洗靈／涅槃、說明
- `core/content/lingjie-pure-items.js`：26 件純靈界必要通用物品原型（只含物品，無舊房間／NPC）
- `core/daemons/body.js`／`core/commands/body.js`：法體雙修、八階、共鳴、八大淬體聖地與 `body`／`temper`／`stance`
- `core/daemons/lingjie.js`：出身、HMAC 匯入、真血／法相、洗靈、涅槃、第二本命槽、動態鎖頂、延遲安裝、地標與狀態
- `core/daemons/fanren.js`／`leveling.js`／`combat.js`／`cultivate.js`／`life.js`／`move.js`／`entity.js`：法修記錄、體修加成、經驗同步、傷害歸屬、辟穀與飢渴、靈氣加速
- `core/daemons/quest.js`／`sim.js`／`world.js`：多師門本地任務、模擬玩家分層與總量驗證
- `core/fanren-index.js`／`core/pure-content.js`／`core/pure-language.js`：純靈界單機獨立入口與內容白名單
- `web/local-fanren.js`／`web/save-transfer-fanren.js`／`web/fanren.html`：獨立 `FANREN_LOCAL`、`fanren-mud:` 存檔與純靈界 UI
- `tools/bundle.mjs`／`.github/workflows/pages.yml`：純靈界單檔建置與 GitHub Pages 自動部署
- `tests/lingjie-v21.test.js`、`tests/lingjie.test.js`、`tests/v102-fixes.test.js`、`tests/fanren-standalone.test.js`：v2.1 與相容回歸

Fork 自 [robertoshiu/fss-mud](https://github.com/robertoshiu/fss-mud)。原引擎的萬界星門、九大異界、舊星團模擬玩家與既有存檔路徑均保留在**舊共享核心與原版 `dist/fss-mud.html`**，作為本傳角色匯出飛昇玉簡與相容基礎；它們不會打包進或寫入**獨立純靈界版 `dist/fanren-mud.html`**。
