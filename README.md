# 星團群俠錄（FSS MUD）

以《五星物語》的究加太陽星團為故事主體，揉合金庸式門派武功、修真境界與《萬王之王》社交建國的繁體中文文字 MUD。
同一套零相依的遊戲核心，可以跑成 **多人伺服器**（網頁客戶端 + telnet），也可以打包成 **單機 HTML**。

> 個人同人練習作品。描述文字皆為原創，原作專有名詞只作背景；公開散布前請自行評估智慧財產權風險。

## 怎麼玩

**多人伺服器**（Node.js 18 以上，不需要 npm install）：

```powershell
node server/main.js
```

- 網頁客戶端：http://localhost:8080/
- telnet／MUD 客戶端（Mudlet、MUSHclient、zMUD）：`127.0.0.1` 埠 `4000`，UTF-8 編碼，支援 GMCP（Char.Vitals、Room.Info）
- 讓區網玩家連線：把 `config.json` 的 `host` 改成 `0.0.0.0`
- 指定管理員：把角色代號加進 `config.json` 的 `admins`，該角色建立時就是天神等級（可用巫師指令）
- 環境變數可覆寫設定：`FSS_HOST`、`FSS_HTTP_PORT`（或 `PORT`）、`FSS_TELNET_PORT`、`FSS_DATA`
- 存檔在 `data/`。玩家檔是 `data/players/<代號>.json`，世界狀態是 `data/world.json`

**線上單機版（GitHub Pages）**：https://robertoshiu.github.io/fss-mud/

手機、平板、電腦都能玩，進度存在各自瀏覽器的 localStorage。手機上可以「加入主畫面」，當成 App 開啟。推到 `main` 分支時，GitHub Actions 會自動跑測試、打包並重新部署（`.github/workflows/pages.yml`）。

**自己打包單機版**：

```powershell
node tools/bundle.mjs
```

會產生 `dist/fss-mud.html`（單一檔案，直接用瀏覽器開啟即可）與 `dist/site/`（部署到 Pages 用的網站目錄）。

**測試**：

```powershell
node --test tests/*.test.js
```

## 手機與平板

- 手機（寬度 640 以下）：單欄版面，上方有氣血、精神、內力迷你條，下方是可左右滑的快捷指令列；「☰ 面板」從下方拉起完整狀態、羅盤與常用指令。
- 平板：窄側欄加快捷指令列；觸控裝置的按鈕都加大到容易點的尺寸。
- 房間裡的出口可以直接點；點人物或物品會跳出動作選單（看、打聽、切磋、殺、拜師、學、撿起……），需要補字的動作會先填進輸入框。
- 右上角 A−／A＋ 調整字體大小，設定會記住；輸入框是 16px，iPhone 不會自動放大。
- 客戶端會回報螢幕寬度，窄螢幕的小地圖自動縮成半徑 1。telnet 客戶端則透過 NAWS 回報寬度。

## 匯集了哪些經典 MUD 的特色

| 來源 | 本作的對應 |
| --- | --- |
| 北大俠客行（XKX 系） | 先天天賦（膂力／悟性／根骨／身法，總和 80）、exp 與潛能、技能上限 ∛(exp×10)、基本功與特殊功、enable、perform 絕招、learn／practice／study、打坐提升內力上限、拜師與叛師懲罰、師門任務、鬼門關 |
| ES2 東方故事 mudlib | blueprint／clone 物件模型、heart_beat 2 秒、zone reset、daemon 分層（COMBAT_D、CHANNEL_D、NATURE_D…）、巫師等級 (player)→(admin)、頻道與表情、UTF-8 |
| DikuMUD／CircleMUD | 區域重生的 max-existing 上限、原型與實例分離、裝備部位、商店與錢莊 |
| Achaea | GMCP 狀態列資料 |
| 萬王之王 | 玩家建國、國王／大臣／將軍／國民、國庫、據點占領、結婚、結拜 |
| 修真小說 | 凡人→練氣→築基→金丹→元嬰→化神、丹藥、天劫、走火入魔 |
| 五星物語 | 騎士、法提瑪披露會（由法提瑪選主）、MH 需騎士與法提瑪協作（無法提瑪只有五成性能）、光劍、破壞發射器與星團法、史坦德彗星事件 |

設計細節見 [docs/specs/2026-12-14-fss-mud-design.md](docs/specs/2026-12-14-fss-mud-design.md)，世界資料格式見 [docs/content-schema.md](docs/content-schema.md)。

## 世界（第一版）

| 區域 | 房間 | 內容 |
| --- | --- | --- |
| 星墜村 | 14 | 新手區、教頭、墜落地點 |
| 格利斯王都 | 22 | 騎士團、魔導院、法提瑪工房、機庫、王宮前庭（天照、拉克西絲客串） |
| 星隱山 | 14 | 太一宗、流雲門 |
| 北境荒野 | 10 | MH 戰場、6 個國家據點、盜賊 MH |
| 超帝國遺跡 | 12 | 地城與守衛機兵 |
| 虛數迴廊 | 4 | 死後的魂魄空間 |

主線「星墜之子」共 7 步：醒來 → 流星之謎 → 往王都 → 拜師學藝 → 遺跡深處 → 披露會 → 荒野之戰。

## 目錄

```
core/      同構遊戲核心（Node 與瀏覽器共用，零相依）
  world.js entity.js parser.js session.js text.js
  daemons/   combat skills life death move login rank channel emote nature cultivate quest fatima mecha nation social
  commands/  std usr skill world wiz
  content/   zones/*.js（世界資料）skills.js quests.js emotes.js help.js mecha.js
server/    Node 外殼：telnet、HTTP + 自寫 WebSocket、檔案存檔（scrypt 密碼）
web/       網頁客戶端；local.js 是單機外殼
tools/     bundle.mjs：自寫打包器，產生 dist/fss-mud.html
tests/     node:test 測試
```

## 擴充內容

新增區域只要在 `core/content/zones/` 加一個資料檔，照 [docs/content-schema.md](docs/content-schema.md) 的格式寫房間、NPC 和物品，再加進 `core/content/index.js`。
`tests/core.test.js` 的「世界載入」測試會檢查出口、spawn、技能與物品參照是否都解析得到。
