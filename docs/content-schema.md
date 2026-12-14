# 世界內容資料格式（content schema）

世界內容是純資料的 ES 模組，放在 `core/content/zones/<區域>.js`。引擎讀這些檔案建房間、NPC、物品原型。
**不要寫函式、不要 import 任何東西**：每個檔案只有一個 `export default { ... }`。

## 通用規則

- 編碼 UTF-8，繁體中文。描述文字全部原創，不引用《五星物語》原作台詞。
- 原型 id 寫法：同區域內用「本地 id」（`'square'`），跨區域用「完整 id」（`'capital/south-gate'`）。完整 id = `區域id/本地id`。
- 本地 id 只用小寫英文、數字與連字號。
- 色碼：`{HIR}` 亮紅、`{RED}` 紅、`{HIG}` 亮綠、`{GRN}` 綠、`{HIY}` 亮黃、`{YEL}` 黃、`{HIB}` 亮藍、`{BLU}` 藍、`{HIM}` 亮紫、`{MAG}` 紫、`{HIC}` 亮青、`{CYN}` 青、`{HIW}` 亮白、`{WHT}` 白、`{NOR}` 還原。用了色碼一定要用 `{NOR}` 收尾。描述文字盡量少用色碼。
- 房間描述 60–160 字，分段可用 `\n`。要有畫面感：光線、聲音、氣味、人。

## 區域檔骨架

```js
export default {
  id: 'capital',            // 區域 id，等於檔名
  name: '格利斯王都',
  reset: 600,               // 幾秒重生一次 NPC 與物品
  rooms: { /* 本地id: 房間 */ },
  npcs:  { /* 本地id: NPC 原型 */ },
  items: { /* 本地id: 物品原型 */ },
};
```

## 房間

```js
'south-gate': {
  name: '王都南門',
  desc: '高聳的城門……',
  exits: { north: 'main-street', south: 'village/north-road' },
  flags: ['outdoor', 'city'],
  spawns: [ { npc: 'guard', max: 2 }, { item: 'common/bread', max: 1 } ],
  details: { '城門|門': '城門上刻著……' },   // look 城門 時顯示；用 | 分隔同義詞
},
```

- **exits 的方向鍵**只能用：`north south east west up down northeast northwest southeast southwest enter out`。出口要雙向，自己對好。
- **flags**：
  - `outdoor`：戶外，有天氣日夜，MH 能進。沒寫就是室內。
  - `nomh`：戶外但 MH 進不去，例如窄巷、山道。
  - `city`：城內，衛兵會執法，不能 PK。
  - `safe`：完全不能戰鬥。
  - `recall`：神殿類，玩家來過後成為復活點。
  - `hangar`：機庫，可以 board 搭乘 MH。
  - `claimable`：無主據點，國家可 claim。
  - `war`：戰區，可 PK，可合法使用破壞發射器。
  - `bank`：錢莊。
  - `dark`：黑暗。
- **spawns**：區域 reset 時，房間裡這個原型的數量若少於 max，就補到 max。

## NPC

```js
'guard': {
  name: '王都衛兵',
  ids: ['guard', '衛兵', '王都衛兵'],     // 第一個必須是英文，會顯示成 王都衛兵(Guard)
  desc: '身穿藍色制服的衛兵……',
  gender: 'male',            // male | female | none
  level: 25,                 // 決定經驗、氣血、技能等級，見下方「等級參考」
  title: '格利斯王國',        // 可省略，顯示在名字前
  skills: { sword: 30, parry: 30, dodge: 25, 'starlight-sword': 25 },  // 可省略，省略時依 level 自動配基本功
  enable: { sword: 'starlight-sword', parry: 'starlight-sword' },     // 可省略
  weapon: 'common/iron-sword',        // 可省略，出生時拿在手上
  wear: ['common/leather-armor'],     // 可省略
  carry: ['common/bread'],            // 可省略，放在身上，死後掉在屍體裡
  gold: [5, 20],                      // 可省略，身上的星團幣範圍
  drops: [ { item: 'crystal-shard', chance: 0.3 } ],   // 可省略
  flags: ['guard'],
  chat: { chance: 0.03, lines: ['今天城裡挺安靜的。', '*打了個呵欠。'] },  // 每 2 秒的發言機率；* 開頭是動作
  ask: { '王都|格利斯': '……', '天照': '……' },          // ask 衛兵 about 王都；| 分隔同義詞
  attackMsgs: ['$N揮舞長劍朝$n的$l砍去！'],              // 可省略；$N=攻擊者 $n=目標 $w=武器 $l=部位
},
```

**flags**：

- `aggressive`：看到玩家就攻擊。
- `wander`：在本區域內隨機走動，不會走出 `city`／`safe` 的界線之外。
- `nokill`：不能攻擊，例如天照、拉克西絲、商人。
- `guard`：會攻擊被通緝的玩家。
- `shopkeeper`：商人，搭配 `shop` 欄位。
- `banker`：錢莊。
- `pawn`：當鋪，收購任何物品。
- `bounty`：懸賞榜，酒館老闆。
- `mhdealer`：機甲商，搭配 `mhSale`。
- `priest`：婚禮主持。
- `meister`：法提瑪大師，負責披露會。
- `animal`：野獸，不會說話、沒有武器。
- `machine`：機械。
- `boss`：首領。

**商人**：`shop: { sells: ['common/bread', 'iron-sword'] }`，價格取自物品的 `value`。

**師父**：

```js
master: {
  family: 'knight',          // knight | mage | taiyi | liuyun
  rank: 1,                   // 1 = 師兄（收新人入門），2 = 掌門（只收本門、exp ≥ minExp 的弟子）
  joinMaxExp: 50000,         // rank 1 用：exp 低於這個數才收
  minExp: 5000,              // rank 2 用
  teaches: { force: 60, sword: 60, 'knight-force': 60, 'starlight-sword': 60, 'knight-step': 60, pilot: 60 },  // 技能: 最高教到幾級
},
```

**敵方 MH**：`mh: { name: '盜賊 MH「鐵鴉」', power: 40, armor: 10, hp: 600 }`。有這個欄位的 NPC 一出生就在機甲裡，flags 加 `machine`。

**等級參考**：level 等於該 NPC 的技能等級。

| level | 用途 |
| --- | --- |
| 1–5 | 小動物、村民 |
| 8–15 | 新手區野獸 |
| 20–30 | 衛兵、盜賊 |
| 35–50 | 遺跡怪、首領 |
| 60–100 | 師兄 |
| 150–200 | 掌門 |
| 300 | 原作人物，nokill |

## 物品

```js
'iron-sword': {
  name: '鐵劍',
  ids: ['iron sword', 'sword', '鐵劍', '劍'],   // 第一個必須是英文
  unit: '把',
  desc: '一把普通的鐵劍。',
  type: 'weapon',            // weapon | armor | food | drink | book | pill | misc
  weapon: { skill: 'sword', damage: 8 },          // skill: sword | unarmed | spells
  armor: { slot: 'body', ac: 3 },                 // slot: head | body | hands | feet | accessory
  food: 40,                  // type=food：吃下去補多少
  drink: 40, uses: 5,        // type=drink：每口補多少，能喝幾口
  book: { skill: 'literate', max: 30 },           // type=book：study 最多讀到幾級
  pill: { effect: 'hp', amount: 80 },             // effect: hp | jing | neili | realm（突破材料，見下）
  value: 80,                 // 售價（星團幣）
  weight: 4,
  flags: ['quest'],          // quest：任務物品，不能賣不能丟；noget：撿不起來（布告欄、雕像）
},
```

突破材料：`pill: { effect: 'realm', realm: 'zhuji' }`。realm 可以是 `zhuji`（築基丹）、`jindan`（凝金丹）、`yuanying`（元嬰果）、`huashen`（彗星核晶）。

## 技能 id（NPC 的 skills、師父的 teaches 只能用這些）

| 類型 | 技能 id |
| --- | --- |
| 基本功 | `force` 基本內功、`sword` 基本劍法、`unarmed` 基本拳腳、`dodge` 基本輕功、`parry` 基本招架、`spells` 基本魔導、`pilot` 機甲駕駛、`literate` 讀書識字 |
| 格利斯騎士團 knight | `knight-force` 騎士心法、`starlight-sword` 星光劍法、`knight-step` 騎士步法 |
| 王立魔導院 mage | `mage-force` 魔導心法、`star-thunder` 星雷魔導、`void-step` 虛空步 |
| 太一宗 taiyi | `taiyi-force` 太一玄功、`flying-sword` 御劍術、`shrink-earth` 縮地成寸 |
| 流雲門 liuyun | `liuyun-force` 流雲心經、`liuyun-palm` 流雲掌、`cloud-step` 踏雲步 |
| NPC 專用 | `beast-claw` 獸爪（unarmed）、`machine-strike` 機兵打擊（unarmed）、`wild-fist` 野路拳（unarmed） |

## 跨區連接點（固定，不可改 id）

| 這一端 | 方向 | 另一端 |
| --- | --- | --- |
| `village/north-road` | north | `capital/south-gate` |
| `capital/south-gate` | south | `village/north-road` |
| `capital/west-gate` | west | `mountains/trail` |
| `mountains/trail` | east | `capital/west-gate` |
| `capital/north-gate` | north | `wilds/plain` |
| `wilds/plain` | south | `capital/north-gate` |
| `wilds/canyon` | north | `ruins/entrance` |
| `ruins/entrance` | south | `wilds/canyon` |

## 共用物品（在 `common` 區，可直接引用）

| 類別 | id |
| --- | --- |
| 武器 | `common/wooden-sword` 木劍、`common/iron-sword` 鐵劍、`common/steel-sword` 精鋼劍、`common/spad` 騎士光劍、`common/knuckles` 鐵指虎、`common/wand` 魔導杖 |
| 防具 | `common/cloth` 布衣、`common/leather-armor` 皮甲、`common/knight-armor` 騎士鎧、`common/robe` 道袍、`common/boots` 皮靴、`common/helmet` 鐵盔、`common/gloves` 手套 |
| 食物與飲水 | `common/bread` 麵包、`common/dumpling` 包子、`common/waterskin` 水袋 |
| 丹藥 | `common/salve` 金創藥、`common/jing-pill` 養精丹、`common/neili-pill` 回氣丹 |
| 突破材料 | `common/zhuji-pill` 築基丹、`common/jindan-pill` 凝金丹、`common/yuanying-fruit` 元嬰果、`common/comet-crystal` 彗星碎晶、`common/comet-core` 彗星核晶 |
| 書籍 | `common/primer` 識字課本、`common/sword-manual` 劍譜殘卷、`common/force-manual` 吐納圖 |

## 菁英與首領技能（第二版新增）

**flags**：
- `elite`：菁英怪。氣血 ×1.3、傷害 ×1.2、經驗 ×1.5，掉落較好。
- `boss`：首領。氣血 ×1.6、經驗 ×2，會使用 abilities。

**abilities**（菁英與首領的特殊招式，每回合依 chance 擲骰）：

```js
abilities: [
  { name: '雷霆重擊', kind: 'damage', mult: 2.5, chance: 0.15, charge: true,
    warn: '$N高高舉起巨錘，錘頭開始迸出電光……',      // charge: true 時先蓄力一回合，給玩家 flee 或防禦的機會
    msg: '$N的巨錘挾著雷光砸向$n！' },
  { name: '震地波', kind: 'aoe', mult: 1.5, chance: 0.12, msg: '$N一腳踏地，衝擊波掃過四周！' },
  { name: '束縛', kind: 'busy', rounds: 2, chance: 0.12, msg: '$N射出光鎖纏住$n！' },
  { name: '自我修復', kind: 'heal', amount: 0.15, below: 0.5, chance: 0.2, msg: '$N身上的裂痕緩緩癒合。' },
  { name: '呼叫援軍', kind: 'summon', npc: 'minion', count: 2, once: true, below: 0.6, chance: 0.5, msg: '$N發出尖嘯，同伴從暗處湧出！' },
  { name: '狂暴', kind: 'enrage', mult: 1.5, below: 0.3, once: true, chance: 1, msg: '$N雙眼赤紅，攻勢變得瘋狂！' },
]
```

- `kind`：
  - `damage`：對目標造成 mult 倍傷害
  - `aoe`：對所有敵人造成 mult 倍傷害
  - `busy`：目標停手 rounds 回合
  - `heal`：回復 amount 比例的氣血
  - `summon`：召喚 npc（本區本地 id）count 隻
  - `enrage`：之後的傷害都乘以 mult
- `below`：只在自身氣血低於這個比例時才會用。
- `once`：一場戰鬥只用一次。
- `msg`、`warn`：用 $N（施放者）、$n（目標）。

**裝備強度參考**（依區域等級）：

| 區域等級 | 武器 damage | 身體 ac | 其他部位 ac | value |
| --- | --- | --- | --- | --- |
| 10–30 | 10–16 | 4–8 | 1–3 | 100–800 |
| 40–70 | 18–28 | 8–14 | 2–5 | 800–4000 |
| 70–110 | 26–38 | 12–18 | 3–7 | 3000–12000 |

## 第二版跨區連接點（固定）

| 這一端 | 方向 | 另一端 | 備註 |
| --- | --- | --- | --- |
| `village/hill` | north | `eastwood/edge` | |
| `eastwood/edge` | south | `village/hill` | |
| `ruins/core` | down | `abyss/gate` | |
| `abyss/gate` | up | `ruins/core` | |
| `mountains/star-dial` | up | `peak/foot` | |
| `peak/foot` | down | `mountains/star-dial` | |
| `hasuha/port` | — | — | 只能搭星港航線到達。flags 加 `spaceport` |
