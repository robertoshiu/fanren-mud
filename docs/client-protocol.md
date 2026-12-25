# 網頁客戶端資料協定（面板與地圖）

伺服器透過 `conn.data(type, obj)` 送出結構化資料。WebSocket 版的訊息是 `{ t: type, d: obj }`，單機版也是同一個物件。
客戶端收到 `t === 'out'` 是文字輸出，其餘都是資料。

既有的資料：`vitals`、`room`、`echo`（見 web/client.js）。以下是第四版新增的面板資料。
伺服器會在內容改變時自動推送（例如背包變了就送 `inv`）。客戶端也可以送出隱藏指令 `ui <inv|skills|quest|shop|map>` 要求立刻重送，這個指令不會產生文字輸出。

## 指向特定物件：`@uid`

所有需要指定物品或 NPC 的指令，都可以用 `@<uid>` 代替關鍵字，例如 `wear @1234`、`learn @88 sword 10`。客戶端的按鈕一律用這種寫法，才不會指錯同名物品。

## inv：背包與裝備

```js
{
  gold: 120, bank: 300,
  weight: 23, maxWeight: 120,                 // 負重
  canSell: true,                               // 房間裡有當鋪
  canStore: false,                             // 房間是錢莊（可以 store／retrieve）
  items: [{
    key: '@1234',                              // 指令用的指向
    name: '+2 鋒利的鐵劍',                     // 已含強化等級與詞綴
    quality: 'fine',                           // common | fine | rare | legend（顏色：白、綠、藍、金）
    type: 'weapon',                            // weapon armor food drink book pill misc corpse
    slot: 'weapon',                            // weapon | offhand | head | body | hands | feet | accessory | accessory2 | null（飾品可同時裝備 accessory 與 accessory2）
    equipped: true,
    count: 1,                                  // 同種疊在一起時的數量（key 指向第一個）
    value: 80,
    weight: 4,
    quest: false,                              // 劇情物品（不能丟、不能賣）
    req: '築基',                               // 裝備需求（沒有就 null）；reqOk: 目前是否符合
    reqOk: true,
    stats: '傷害 9（刀法）・鋒利：傷害 +15%',  // 一行摘要
    actions: ['remove', 'look', 'drop', 'sell', 'store', 'give', 'enhance'],
  }],
  storage: [ { key: '#3', name: '皮甲', quality: 'common', stats: '護甲 4' } ] | null,   // 只有在錢莊時才有；key 給 retrieve 用
}
```

actions 與對應指令（客戶端照這張表組指令）：

| action | 指令 | 說明 |
| --- | --- | --- |
| wield | `wield @uid` | 持武器 |
| wear | `wear @uid` | 穿防具 |
| remove | `remove @uid` | 卸下 |
| eat | `eat @uid` | 吃／服丹藥 |
| drink | `drink @uid` | 喝 |
| study | `study @uid 10` | 讀書 |
| look | `look @uid` | 細看 |
| drop | `drop @uid` | 丟掉 |
| sell | `sell @uid` | 賣給當鋪 |
| store | `store @uid` | 存進錢莊倉庫 |
| give | （填入輸入框）`give @uid to ` | 交給別人 |
| enhance | `enhance @uid` | 在鐵匠舖強化（房間有鐵匠時才會出現） |

倉庫取出：`retrieve <key>`（例如 `retrieve #3`）。

## skills：武功

```js
{
  cap: 33,                                     // 目前技能上限
  pot: 120, jing: 90, maxJing: 110,
  skills: [{
    id: 'starlight-sword', name: '星光劍法', type: 'special',  // basic | special
    level: 25, pct: 40,                        // 到下一級的進度百分比
    cats: ['sword', 'parry'],                  // 特殊功可以激發成的類別
    enabledAs: ['sword'],                      // 目前激發在哪些類別
    canPractice: true,                         // 已激發、基本功夠高
  }],
  masters: [{                                  // 這個房間裡你可以學的師父（沒有就空陣列）
    key: '@88', name: '卡蜜拉',
    teaches: [{ id: 'sword', name: '基本劍法', max: 80, level: 25, canLearn: true }],
  }],
  performs: [{
    key: 'sword.holy-knight-sword.p1', // 施展代號；撞號時為「類別.武功.代號」，沒有撞號時是「類別.代號」
    legacyKey: 'sword.p1',             // 舊格式；沒有撞號時等於 key
    id: 'sword.holy-knight-sword.p1',  // 永遠唯一的代號（類別.武功.代號）
    skill: 'holy-knight-sword', cat: 'sword', name: '聖者之劍', cost: 60, wait: 0, ok: true,
  }],
}
```

`perform` 與網頁版武功面板／戰鬥快捷列請一律使用 `key`（撞號時為唯一的「類別.武功.代號」），不要用武功內的原始 `p1`／`p2`，否則不同武功會施展成彼此。冷卻也以這個唯一代號各自計算；舊的 `legacyKey`（如 `unarmed.p1`）仍可輸入，但在撞號時只會指向最後學的那一門。

指令：學 `learn @<師父uid> <技能id> 10`、練 `practice <技能id> 10`、激發 `enable <類別> <技能id>`、取消 `enable <類別> none`。

## quest：任務

```js
{
  entries: [{
    kind: 'main' | 'sect' | 'bounty' | 'story' | 'side', // story：已接的劇情線；side：還沒接的可接劇情／支線
    world: '星團' | '東方故事' | '再戰江湖' | …,          // 任務屬於哪個世界（星團本土統稱「星團」）
    title: '流星之謎', step: 2, total: 7,      // 沒有步數的任務（師門、懸賞、side）step/total 為 null
    desc: '到村東的墜落地點……',
    progress: '1/3' | null,
  }],
  done: [{ kind: 'done', world: '東方故事', title: '…', desc: '…' }], // 已完成的主線各步與劇情線
  worlds: ['星團', '東方故事', '再戰江湖', …], // 所有有劇情的世界（頁籤用；就算該世界目前沒有 entries 也要留著）
  here: '東方故事',                            // 玩家目前所在世界；客戶端「進行中」只列這裡的 side 與各世界已接的任務
  canTravel: true,                             // 有可導航的目標（送 travel quest）
  next: '你可以到練武場跟教頭學基本劍法。',     // 「下一步」建議（同 next 指令），可能為 null
}
```

網頁版任務分頁有「進行中」、每個世界、與「已完成」頁籤。世界頁籤依 `worlds` 全部列出（不會因為某個世界暫時沒有進行中／可接任務就整格消失），並同時列出該世界已完成的劇情；主線各步只收在「已完成」。切換世界時客戶端會把頁籤切回「進行中」，避免停留在他世界的頁籤而看不到已接的任務。

## shop：商店

房間裡有商人時送出；離開後送 `null`。

```js
{ keeper: '蘿絲', items: [{ ref: 'bread', name: '麵包', price: 5, stats: '食物 40',
  kind: 'consumable', tier: null, req: null, reqText: null, reqOk: true }] }
```

- `kind`：`weapon`／`armor`／`consumable`（丹藥飲食）／`manual`（秘笈奇珍），用來做分類頁籤。
- `tier`：分階裝備的階位（例：`元嬰階（L666–986）`），其他商品是 `null`。
- `req`／`reqText`：需要的境界；兵甲不需境界時 `reqText` 是「凡人可用」。`reqOk: false` 表示目前修為還穿不上（仍可購買）。

指令：`buy <ref>`、`buy <ref> 5`。

## map：區域地圖

換區域時送一次，之後只靠 `room.id` 更新目前位置。

```js
{
  zone: 'village', name: '星墜村',
  rooms: [{ id: 'village/square', name: '村中廣場', x: 0, y: 0, z: 0, exits: { north: 'village/lane', ... } }],
}
```

- 座標以格子為單位：x 往東、y 往南、z 往上（up 為 z+1）。同一格可能有兩間房，畫的時候錯開一點。
- 跨區出口的目標不在 rooms 裡，畫成往外的短箭頭。
- 點房間就送 `travel <房間id>`（自動走過去）；房間帶 `travelCmd` 時改送它。
- `sig`（選填）：同一 `zone` 但內容有變（隨身空間升階、道侶進出）時會不同，並重送整份地圖。

### 總覽圖 `overview`（三界）

```js
{
  title: '人界總覽圖', kind: 'renjie',
  layout: { cols: 3, boxW: 200, boxH: 132, gap: 24 }, size: { w: 648, h: 991 },
  blocks: [{ id, index, name, short, levels, roomCount, bounds, box: { x, y, w, h }, center: [x, y], entry }],
  links: [{ a: blockId, b: blockId, walk: bool, portal: bool }],
  rooms: [{ id, zone, name, x, y, z, u, v }],
  pocket: { id: 'w-pocket-space', name: '隨身空間', stage, stageName, inPocket, canOpen, box,
    rooms: [{ id, localId, name, u, v, current, exits }] },
}
```

- 板塊排成固定大小的格子；`u`、`v`（0..1）是房間在板塊內的相對位置（保留方位與先後，壓掉大段空白）。`x`、`y` 是全局座標，不要直接拿來畫總覽。
- `layout`／`box` 是預設 3 欄；client 可依畫面寬度改欄數。
- `pocket` 是獨立的虛線區塊，不算在 `blocks` 裡。
- `center` 是原作方位（北為 +y），client 依此排格；格子大小與欄數由 client 依地圖區實際尺寸決定，字級固定不靠縮放。
- `blocks[].biome` 與房間的 `biome` 是地貌（見 `core/content/biome-types.js`），供圖形版上色。
- `entry` 是「前往」用的房名（送 `travel <entry>`，走不到時由 travel 說明原因）。
- 「查看該區地圖」送隱藏指令 `ui map <zoneId>`，回一份該區的 `map` 資料並帶 `preview: true`；`ui map` 回到目前所在區。

### 隨身空間

身處芥子／花枝空間或掌天洞天時，`zone` 是 `w-pocket-space`，`rooms` 依目前階級給 2／5／7 間（含 `partners`、`temper`、`herbs`，`travelCmd` 是 `pocket tp <房>`），`overview` 沿用進入前所在位面的總覽圖。

## save／tablock（單機版）

```js
{ t: 'save', d: { ok: false, error: '存檔失敗：…' } }   // 常駐警示＋匯出按鈕；ok: true 解除
{ t: 'tablock', d: { state: 'busy' | 'lost' | 'owner' } } // busy：另一分頁正在寫存檔；lost：已被接手
```

角色存檔帶 `schemaVersion`；讀檔時依序遷移（`core/save-schema.js`），比程式新的存檔拒絕載入。
每次覆寫前保留最近 3 份與每日 1 份備份（`fanren-mud:bak:<id>:<n>`、`fanren-mud:day:<id>`），只有持有分頁鎖的分頁能寫入。

## 圖形版資料

只送給 `conn.gfx` 為真的連線（文字版不會收到）。由 `core/daemons/view.js` 產生，不影響遊戲結果。

- **room** 多一個 `scene`：`{ v, biome, feature, indoor, qi, tone, seed, me, actors }`。`biome`、`feature` 的可用值見 `core/content/biome-types.js`；`qi` 為 `thin`／`rich`／`xian`；`me` 是玩家自己的 `{ female, weapon }`；`seed` 是房號，同一間房永遠相同。
- **actors**：同房人物有變動時送 `{ v, seed, actors }`。每位：`{ ref, name, shape, female, arm, look, title, rank, level, kind, hostile, cmd }`；`arm` 是人形角色慣用的武功類別（`sword`／`blade`／`whip`／`staff`／`unarmed`／`spells`），非人形不帶；`title` 只有首領與菁英才有；`look` 只有要角才有，可用值見 `core/content/looks.js`。`shape` 為 `human`／`beast`／`bird`／`serpent`／`insect`／`golem`／`spirit`。
- **sky**：`{ v, shichen, night, weather, lingchao }`。`weather` 為 `clear`／`clouds`／`breeze`／`rain`／`thunder`／`mist`。只在改變時送。
- **combat**：同一拍的事件合併成一則 `{ v, fightId, seq, foes, events }`。`foes[].hp` 是百分比。事件：

| `t` | 欄位 |
| --- | --- |
| `start`、`end` | `end.result`：`done`／`lost` |
| `attack` | `from, to, cat, el, skill, result, dmg, big, crit, left`；`result` 為 `hit`／`dodge`／`parry`；`dmg` 是最後實際扣血量；`left` 是受擊者剩餘百分比；合併時帶 `n`；本命飛劍齊出時帶 `swords`（2–12） |
| `ability` | `from, to, skill, kind, left` |
| `guard` | `from`（`quhun`／`avatar`／`wuzi`）、`to`、`dmg` |
| `awe` | `from, to, kind, skill` |
| `down` | `to, dead` |

  `from`／`to` 為 `me` 或 `@uid`。每則最多 24 個事件，超過時合併普通攻擊。

- **fightText**：戰鬥敘述改走這裡，不再混在一般文字中。`{ text, level }`，`level` 為 `major`（大招、暴擊、擊倒）／`normal`（普通攻防）／`minor`（護主等）。
- **ceremony**：`{ v, kind, result, from, to, level, el, female, plane }`。`kind` 為 `trial`（天劫降臨）／`breakthrough`／`ascend`；`from`、`to` 是境界名稱；`plane` 只有飛昇或往上跨界時才有（`lingjie`／`xianjie`）；`el` 為 `wind`／`thunder`／`ice`／`dark` 或 null（五行與天靈根）。結果已決定並存檔後才送。

## cave／caveintel：洞府

- **cave**：`ui cave` 與例行推送。未開闢時看 `canOpenHere`、`siteReason`、`openPlan { tier, cost, name, roomCount }`、`nearSite { id, name, steps }`；已開闢時有 `rooms[] { key, name, desc, x, y }`（x 往東、y 往南）、`hereKey`、`guards[]`（`alive`、`fighting`、`backMin`）、`vault`、`nextTier`、`relocate { ok, cost, reason }`、`gold`。
- **caveintel**：只在 `ui caveintel` 時送。`{ level, plane, caves[], ruins[] }`，內容與 `cave npcs`、`cave ruins` 相同。
- `room.quick.add[]` 可帶 `tab` 取代 `cmd`：點了打開該分頁，不送指令。

## title／titles：稱號

- **title**：獲得新稱號時送一次 `{ title, theme, lore, source, perk, worn, name }`；稱號已經發放，客戶端只負責演出。`theme` 見 `core/content/title-lore.js` 的 `TITLE_THEMES`。
- **titles**：只在 `ui titles` 時送。`{ active, titles[] { title, theme, lore, worn, perk } }`。

## 擴充客戶端

`window.FANREN_CLIENT`：`onData(fn)`、`append(node)`、`fill(text)`、`addTab({ id, label, render, after })`（`after`：排進常用分頁，`gate(id, true)` 之前仍收在「更多」）、`badge(id, 說明)`、`repaint(id)`、`quiet(指令)`、`ui`（`bar`、`fold`、`confirmBtn`、`toast` 等共用元件）、`mapSkin(skin)`（替換地圖畫法，`null` 還原平面圖；介面見 `web/client.js`「圖形地圖」）、`mount(el)`、`send`、`act`、`openTab`、`h`。分頁資料由世界的 `world.extraPanels[id](player)` 提供。

單機版的名稱、存檔命名空間與世界入口由 `web/edition.js` 決定；其他版本在載入 `local-fanren.js` 之前呼叫 `setEdition` 即可共用同一套存檔、備份與分頁鎖。

## 其他

- `room` 資料多了 `id`（原本就有）。
- 單機版 `vitals` 另有 `cultivation`（本級修為累積）、`atCap`（已達境界上限）、`feedAll`（主畫面是否顯示全部廣播）。
- 單機版 `room.gates`：房內可點的通道（`[{ to, name, zoneName, cmd, danger }]`），畫法同 `portals`。
- `shop.items[].inner`：`true` 表示內閣商品（需身分才賣）。
- 單機版 `quest.entries[]` 可帶 `travel`／`travelName`：目前這一步可直接走過去，客戶端顯示「前往」按鈕。

## feed：廣播頻道（單機版）

```js
{ t: 'feed', d: { text: '【江湖】……', at: 1766500000000 } }
```

每一則系統／謠言廣播都會送一次（客戶端保留最近 200 則，顯示在「頻道」分頁）。主畫面只收到與玩家、同房、同門、道侶有關的行，每分鐘最多 3 行，戰鬥中暫停；`tune all` 切換為全部顯示。天象靈潮屬於直接影響玩家的消息，一律顯示。
- 玩家設定 `screenreader`（`set screenreader on`）開啟時，伺服器會送 `{ t: 'mode', d: { screenreader: true } }`。客戶端應該把裝飾性的元素加上 `aria-hidden`，並讓新的輸出逐段朗讀。

## 背包與買賣（2026-12-24）

- `inv.items[]` 增加 `cat`（分類，見 `core/content/item-cats.js`）、`precious`（貴重，批量動作會略過）、`price`（目前這裡的收購單價，`null` 表示不收）。已鎖定的物品與未鎖定的分開成兩列。
- `shop`：只收東西、沒有貨架的掌櫃也會送出，`items` 為空陣列。
- `sellmany 〈key〉 〈數量〉, …` 一次賣出多種；`drop all [分類]` 批量丟棄；`undo` 在一分鐘內、原地復原。
- 地圖操作：滾輪與觸控板兩指滑動＝移動，捏合或 Ctrl／⌘＋滾輪＝縮放；點一下看地點，點兩下走過去。

## 協戰事件（2026-12-24）

- `combat.events[]` 的 `attack` 若由曲魂、傀儡、化身或道侶代打，`from` 是該同伴在場景中的 `ref`，並帶 `ally: true`；此時 `big` 為 `false`、不帶 `swords`，`skill` 為同伴的招名。同伴不在場時退回主角。
- `guard` 的 `from` 優先為擋傷同伴的 `ref`，找不到時才是 `wuzi`／`quhun`／`avatar`。
