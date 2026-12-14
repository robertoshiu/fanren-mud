# 《星團群俠錄》實作計畫

> 依設計文件 `docs/specs/2026-12-14-fss-mud-design.md` 實作。執行方式：主線程式由主 session 依序完成，世界文字（王都、山門、荒野、遺跡四個區域檔）交給兩個子代理平行撰寫。計畫停在任務層級（檔案、介面、驗收測試），不逐行列出程式碼。

**目標**：一套零相依的同構 JS 遊戲核心，可跑成 Node 多人伺服器（telnet + WebSocket 網頁客戶端），也可打包成單機 HTML。

**技術**：
- Node 22，ES 模組，`node:test` 測試。
- 伺服器只用 `net`、`http`、`crypto`、`fs`。
- 前端為原生 HTML、CSS、JS。

## 模組介面（各任務共用，名稱固定）

**`core/world.js` 的 `World`**
- 欄位：`protos`、`rooms`、`players`、`d`（daemons）、`cmds`、`rng`、`state`（存世界狀態）。
- 方法：`load(content)`、`clone(id)`、`room(id)`、`pulse()`、`start()`、`stop()`、`callOut(fn, sec)`、`findPlayer(name)`、`saveAll()`。

**`core/entity.js`**
- 繼承鏈：`Obj` → `Room`、`Item`、`Living` → `Npc`、`Player`。
- 共通方法：`moveTo(dest)`、`tell(text)`、`match(word)`、`short()`。
- `Player` 另有 `toJSON()` 與 `Player.fromJSON(world, data)`。

**`core/parser.js`**
- `execute(world, player, line)`：負責別名展開、方向縮寫、指令或表情或頻道分派，以及 busy 與昏迷檢查。
- `findTarget(list, word)`：支援「劍 2」這種序號寫法。

**`core/session.js` 的 `Session(world, conn)`**
- `conn` 需提供：`send(markupText)`、`data(type, obj)`、`echo(bool)`、`close()`。
- 方法：`input(line)`。
- 狀態機：登入 → 建角 → 遊戲中。

**storage 介面（皆為 async）**
- 屬性：`passwordless`。
- 方法：`loadPlayer(id)`、`savePlayer(id, data)`、`hash(pw)`、`verify(pw, hash)`、`loadState()`、`saveState(obj)`。

**指令物件**：`{ name, aliases[], level, usage, help, fn(me, arg, world) }`

**daemon**：一律掛在 `world.d.<名>`，用 `world.d.combat.startFight(a, b, 'kill')` 這類方式呼叫，避免模組循環相依。

## 任務

### Task 1：核心骨架
- **檔案**：`core/text.js`、`core/rng.js`、`core/entity.js`、`core/world.js`、`core/parser.js`、`core/session.js`、`core/commands/std.js`、`core/commands/usr.js`
- **測試**：`tests/core.test.js`
- **驗收**：
  - 用記憶體連線建角。
  - 走一圈：look、移動、get、drop、wear、wield、inventory、score。
  - 別名可以展開。
  - 色碼轉 ANSI 正確。
  - 中文寬度對齊正確。

### Task 2：伺服器外殼與網頁客戶端
- **檔案**：`server/main.js`、`server/telnet.js`、`server/http.js`、`server/ws.js`、`server/storage-fs.js`、`web/client.html`、`web/client.css`、`web/client.js`、`config.json`
- **測試**：`tests/ws.test.js`、`tests/storage.test.js`
- **驗收**：
  - WebSocket 封包編解碼正確，含 126 與 127 的長度格式、mask、close 與 ping。
  - 存檔往返正確，寫入是原子操作。
  - scrypt 密碼驗證正確。
  - telnet 會剝除 IAC 協商。

### Task 3：戰鬥、武功、門派、死亡、境界
- **檔案**：`core/daemons/combat.js`、`core/daemons/skills.js`、`core/daemons/rank.js`、`core/content/skills.js`、`core/commands/skill.js`
- **測試**：`tests/combat.test.js`、`tests/skills.test.js`
- **驗收**：
  - 固定種子下，閃避、招架、命中的比例合理。
  - 技能上限公式正確。
  - learn、practice、dazuo 的消耗與成長正確。
  - 拜師與叛師正確。
  - 死亡後進入虛數迴廊並能復活；新手保護生效。
  - 突破的成功與失敗、天劫都能運作。

### Task 4：世界內容與主線
- **檔案**：`core/content/zones/{common,village,ghost}.js`、`core/content/quests.js`、`core/content/emotes.js`、`core/content/help.js`、`core/content/mecha.js`、`core/content/index.js`、`core/daemons/quest.js`
- **另需**：子代理交付的 `capital.js`、`mountains.js`、`wilds.js`、`ruins.js`
- **測試**：`tests/content.test.js`
- **驗收**：
  - 所有出口、spawn、技能 id、物品 id 都解析得到。
  - 跨區連接點雙向一致。
  - 主線第 1–3 步可以用腳本走完。

### Task 5：法提瑪、MH、國家、社交、NATURE_D、頻道
- **檔案**：`core/daemons/{fatima,mecha,nation,social,nature,channel,emote,top,security}.js`、`core/commands/{social,wiz}.js`
- **測試**：`tests/systems.test.js`
- **驗收**：
  - 披露會能選主。
  - 搭乘 MH 後的傷害倍率正確（有、沒有法提瑪）。
  - 破壞發射器在非戰區使用會被通緝。
  - 建國與據點占領能運作。
  - 結拜與結婚能運作。
  - 彗星事件能開始與結束。

### Task 6：單機打包與實機檢查
- **檔案**：`tools/bundle.mjs`、`web/local.js`；輸出 `dist/fss-mud.html`
- **測試**：`tests/bundle.test.js`，在 vm 中執行打包後的核心並建角。
- **驗收**：
  - 伺服器啟動後，用內建瀏覽器走完建角與主線第 1 步。
  - 開啟單機 HTML 也能走完一樣的流程。
  - README 寫好。
