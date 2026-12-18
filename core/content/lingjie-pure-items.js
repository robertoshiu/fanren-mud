// 自動抽出的純靈界必要通用物品原型（26 件）：只含靈界 NPC／模擬玩家配裝、掉落、商店與師門差事實際引用的 ids。
// 不包含任何舊地圖、舊 NPC 或舊劇情；由核心引擎載入純靈界世界時注入。
export const PURE_LINGJIE_ITEMS = {
  "common/beast-hide": {
    "name": "獸皮",
    "ids": [
      "beast hide",
      "hide",
      "獸皮",
      "皮"
    ],
    "unit": "張",
    "type": "misc",
    "value": 40,
    "weight": 2,
    "desc": "剛剝下來的獸皮，還帶著野獸的氣味。當鋪收，能換幾個錢。",
    "id": "common/beast-hide",
    "kind": "item",
    "zone": "common"
  },
  "common/lingxi-crystal": {
    "name": "靈汐晶",
    "ids": [
      "lingxi crystal",
      "crystal",
      "靈汐晶",
      "靈晶",
      "碎晶"
    ],
    "unit": "塊",
    "type": "misc",
    "value": 500,
    "weight": 1,
    "desc": "靈潮退去後凝在靈脈深處的晶石，內有精純靈氣流轉；可作師門貢獻兌換與煉器材料。",
    "id": "common/lingxi-crystal",
    "kind": "item",
    "zone": "common"
  },
  "common/dry-ration": {
    "name": "乾糧",
    "ids": [
      "dry ration",
      "ration",
      "乾糧"
    ],
    "unit": "包",
    "type": "food",
    "food": 50,
    "value": 6,
    "weight": 1,
    "desc": "一包用油紙裹著的乾餅和肉乾，出門在外的人身上多少都帶著。",
    "id": "common/dry-ration",
    "kind": "item",
    "zone": "common"
  },
  "common/fine-hide": {
    "name": "上等獸皮",
    "ids": [
      "fine hide",
      "hide",
      "上等獸皮",
      "獸皮",
      "皮"
    ],
    "unit": "張",
    "type": "misc",
    "value": 200,
    "weight": 2,
    "desc": "毛色油亮、沒什麼破洞的好皮子，皮貨商人搶著要。",
    "id": "common/fine-hide",
    "kind": "item",
    "zone": "common"
  },
  "common/iron-blade": {
    "name": "鐵刀",
    "ids": [
      "iron blade",
      "blade",
      "鐵刀",
      "刀"
    ],
    "unit": "把",
    "type": "weapon",
    "weapon": {
      "skill": "blade",
      "damage": 9
    },
    "value": 90,
    "weight": 5,
    "desc": "厚背薄刃的單刀，砍起來比劍更有分量。",
    "id": "common/iron-blade",
    "kind": "item",
    "zone": "common"
  },
  "common/jindan-pill": {
    "name": "凝金丹",
    "ids": [
      "jindan pill",
      "凝金丹"
    ],
    "unit": "顆",
    "type": "pill",
    "pill": {
      "effect": "realm",
      "realm": "jindan"
    },
    "value": 8000,
    "weight": 1,
    "desc": "色澤如金的丹藥，能助修士凝結金丹。荒野盜賊與遺跡守衛身上偶爾帶著。",
    "id": "common/jindan-pill",
    "kind": "item",
    "zone": "common"
  },
  "common/knuckles": {
    "name": "鐵指虎",
    "ids": [
      "knuckles",
      "指虎",
      "鐵指虎"
    ],
    "unit": "副",
    "type": "weapon",
    "weapon": {
      "skill": "unarmed",
      "damage": 6
    },
    "value": 60,
    "weight": 1,
    "desc": "套在拳頭上的鐵環，打起人來格外疼。",
    "id": "common/knuckles",
    "kind": "item",
    "zone": "common"
  },
  "common/neili-pill": {
    "name": "回氣丹",
    "ids": [
      "neili pill",
      "回氣丹",
      "丹"
    ],
    "unit": "顆",
    "type": "pill",
    "pill": {
      "effect": "neili",
      "amount": 60
    },
    "value": 80,
    "weight": 1,
    "desc": "恢復內力的丹藥。",
    "id": "common/neili-pill",
    "kind": "item",
    "zone": "common"
  },
  "common/rare-hide": {
    "name": "奇獸皮",
    "ids": [
      "rare hide",
      "hide",
      "奇獸皮",
      "獸皮",
      "皮"
    ],
    "unit": "張",
    "type": "misc",
    "value": 800,
    "weight": 3,
    "desc": "從罕見的異獸身上剝下來的皮，摸起來隱隱有股熱氣，價值不菲。",
    "id": "common/rare-hide",
    "kind": "item",
    "zone": "common"
  },
  "common/robe": {
    "name": "道袍",
    "ids": [
      "robe",
      "道袍",
      "袍"
    ],
    "unit": "件",
    "type": "armor",
    "armor": {
      "slot": "body",
      "ac": 5
    },
    "value": 300,
    "weight": 2,
    "desc": "以靈蠶絲織成的道袍，穿上去冬暖夏涼。",
    "id": "common/robe",
    "kind": "item",
    "zone": "common"
  },
  "common/salve": {
    "name": "金創藥",
    "ids": [
      "salve",
      "金創藥",
      "藥"
    ],
    "unit": "包",
    "type": "pill",
    "pill": {
      "effect": "hp",
      "amount": 80
    },
    "value": 50,
    "weight": 1,
    "desc": "治外傷的藥粉，用 eat 服下（敷上）。",
    "id": "common/salve",
    "kind": "item",
    "zone": "common"
  },
  "common/sect-letter": {
    "name": "師門密函",
    "ids": [
      "sect letter",
      "secret letter",
      "missive",
      "密函",
      "師門密函"
    ],
    "unit": "封",
    "type": "misc",
    "flags": [
      "quest"
    ],
    "value": 0,
    "weight": 0,
    "desc": "封口處蓋著師門印信的密函，不得拆閱。只能交給指定的同門。",
    "id": "common/sect-letter",
    "kind": "item",
    "zone": "common"
  },
  "common/steel-sword": {
    "name": "精鋼劍",
    "ids": [
      "steel sword",
      "sword",
      "精鋼劍",
      "劍"
    ],
    "unit": "把",
    "type": "weapon",
    "weapon": {
      "skill": "sword",
      "damage": 14
    },
    "value": 400,
    "weight": 4,
    "desc": "以靈界工坊的精鋼打造，劍身映著冷冷的青光。",
    "id": "common/steel-sword",
    "kind": "item",
    "zone": "common"
  },
  "common/wand": {
    "name": "魔導杖",
    "ids": [
      "wand",
      "staff",
      "魔導杖",
      "杖"
    ],
    "unit": "根",
    "type": "weapon",
    "weapon": {
      "skill": "spells",
      "damage": 8
    },
    "value": 150,
    "weight": 2,
    "desc": "頂端鑲著星晶的短杖，能讓魔導的威力更集中。",
    "id": "common/wand",
    "kind": "item",
    "zone": "common"
  },
  "w-fanren-human/bixie-shenlei-manual": {
    "name": "《辟邪神雷》秘笈",
    "unit": "冊",
    "ids": [
      "bixie-shenlei manual",
      "bixie-shenlei-manual",
      "辟邪神雷秘笈",
      "《辟邪神雷》秘笈",
      "辟邪神雷"
    ],
    "type": "book",
    "book": {
      "skill": "bixie-shenlei",
      "max": 150
    },
    "value": 22000,
    "weight": 1,
    "desc": "記載「辟邪神雷」修練法門的古老秘笈，紙頁泛黃、靈光內蘊；study 可修習辟邪神雷。",
    "id": "w-fanren-human/bixie-shenlei-manual",
    "kind": "item",
    "zone": "w-fanren-human"
  },
  "w-fanren-human/dayan-jue-manual": {
    "name": "《大衍決》秘笈",
    "unit": "冊",
    "ids": [
      "dayan-jue manual",
      "dayan-jue-manual",
      "大衍決秘笈",
      "《大衍決》秘笈",
      "大衍決"
    ],
    "type": "book",
    "book": {
      "skill": "dayan-jue",
      "max": 150
    },
    "value": 22000,
    "weight": 1,
    "desc": "記載「大衍決」修練法門的古老秘笈，紙頁泛黃、靈光內蘊；study 可修習大衍決。",
    "id": "w-fanren-human/dayan-jue-manual",
    "kind": "item",
    "zone": "w-fanren-human"
  },
  "w-fanren-human/fansheng-zhenmo-manual": {
    "name": "《梵聖真魔功》秘笈",
    "unit": "冊",
    "ids": [
      "fansheng-zhenmo manual",
      "fansheng-zhenmo-manual",
      "梵聖真魔功秘笈",
      "《梵聖真魔功》秘笈",
      "梵聖真魔功"
    ],
    "type": "book",
    "book": {
      "skill": "fansheng-zhenmo",
      "max": 150
    },
    "value": 22000,
    "weight": 1,
    "desc": "記載「梵聖真魔功」修練法門的古老秘笈，紙頁泛黃、靈光內蘊；study 可修習梵聖真魔功。",
    "id": "w-fanren-human/fansheng-zhenmo-manual",
    "kind": "item",
    "zone": "w-fanren-human"
  },
  "w-fanren-human/lingchong-peiyu-manual": {
    "name": "《靈蟲培育術》秘笈",
    "unit": "冊",
    "ids": [
      "lingchong-peiyu manual",
      "lingchong-peiyu-manual",
      "靈蟲培育術秘笈",
      "《靈蟲培育術》秘笈",
      "靈蟲培育術"
    ],
    "type": "book",
    "book": {
      "skill": "lingchong-peiyu",
      "max": 150
    },
    "value": 22000,
    "weight": 1,
    "desc": "記載「靈蟲培育術」修練法門的古老秘笈，紙頁泛黃、靈光內蘊；study 可修習靈蟲培育術。",
    "id": "w-fanren-human/lingchong-peiyu-manual",
    "kind": "item",
    "zone": "w-fanren-human"
  },
  "w-fanren-human/qingyuan-jianjue-manual": {
    "name": "《青元劍訣》秘笈",
    "unit": "冊",
    "ids": [
      "qingyuan-jianjue manual",
      "qingyuan-jianjue-manual",
      "青元劍訣秘笈",
      "《青元劍訣》秘笈",
      "青元劍訣"
    ],
    "type": "book",
    "book": {
      "skill": "qingyuan-jianjue",
      "max": 150
    },
    "value": 22000,
    "weight": 1,
    "desc": "記載「青元劍訣」修練法門的古老秘笈，紙頁泛黃、靈光內蘊；study 可修習青元劍訣。",
    "id": "w-fanren-human/qingyuan-jianjue-manual",
    "kind": "item",
    "zone": "w-fanren-human"
  },
  "w-fanren-human/taiyi-chunyang-manual": {
    "name": "《太一純陽訣》秘笈",
    "unit": "冊",
    "ids": [
      "taiyi-chunyang manual",
      "taiyi-chunyang-manual",
      "太一純陽訣秘笈",
      "《太一純陽訣》秘笈",
      "太一純陽訣"
    ],
    "type": "book",
    "book": {
      "skill": "taiyi-chunyang",
      "max": 150
    },
    "value": 22000,
    "weight": 1,
    "desc": "記載「太一純陽訣」修練法門的古老秘笈，紙頁泛黃、靈光內蘊；study 可修習太一純陽訣。",
    "id": "w-fanren-human/taiyi-chunyang-manual",
    "kind": "item",
    "zone": "w-fanren-human"
  },
  "w-fanren-human/wuxing-wanfa-manual": {
    "name": "《五行萬法決》秘笈",
    "unit": "冊",
    "ids": [
      "wuxing-wanfa manual",
      "wuxing-wanfa-manual",
      "五行萬法決秘笈",
      "《五行萬法決》秘笈",
      "五行萬法決"
    ],
    "type": "book",
    "book": {
      "skill": "wuxing-wanfa",
      "max": 150
    },
    "value": 22000,
    "weight": 1,
    "desc": "記載「五行萬法決」修練法門的古老秘笈，紙頁泛黃、靈光內蘊；study 可修習五行萬法決。",
    "id": "w-fanren-human/wuxing-wanfa-manual",
    "kind": "item",
    "zone": "w-fanren-human"
  },
  "w-fanren-human/wuzi-tongxinmo-manual": {
    "name": "《五子同心魔》秘笈",
    "unit": "冊",
    "ids": [
      "wuzi-tongxinmo manual",
      "wuzi-tongxinmo-manual",
      "五子同心魔秘笈",
      "《五子同心魔》秘笈",
      "五子同心魔"
    ],
    "type": "book",
    "book": {
      "skill": "wuzi-tongxinmo",
      "max": 150
    },
    "value": 22000,
    "weight": 1,
    "desc": "記載「五子同心魔」修練法門的古老秘笈，紙頁泛黃、靈光內蘊；study 可修習五子同心魔。",
    "id": "w-fanren-human/wuzi-tongxinmo-manual",
    "kind": "item",
    "zone": "w-fanren-human"
  },
  "w-fanren-human/xueling-dafa-manual": {
    "name": "《血靈大法》秘笈",
    "unit": "冊",
    "ids": [
      "xueling-dafa manual",
      "xueling-dafa-manual",
      "血靈大法秘笈",
      "《血靈大法》秘笈",
      "血靈大法"
    ],
    "type": "book",
    "book": {
      "skill": "xueling-dafa",
      "max": 150
    },
    "value": 22000,
    "weight": 1,
    "desc": "記載「血靈大法」修練法門的古老秘笈，紙頁泛黃、靈光內蘊；study 可修習血靈大法。",
    "id": "w-fanren-human/xueling-dafa-manual",
    "kind": "item",
    "zone": "w-fanren-human"
  },
  "w-fanren-human/yinlv-shenshi-manual": {
    "name": "《音律神識》秘笈",
    "unit": "冊",
    "ids": [
      "yinlv-shenshi manual",
      "yinlv-shenshi-manual",
      "音律神識秘笈",
      "《音律神識》秘笈",
      "音律神識"
    ],
    "type": "book",
    "book": {
      "skill": "yinlv-shenshi",
      "max": 150
    },
    "value": 22000,
    "weight": 1,
    "desc": "記載「音律神識」修練法門的古老秘笈，紙頁泛黃、靈光內蘊；study 可修習音律神識。",
    "id": "w-fanren-human/yinlv-shenshi-manual",
    "kind": "item",
    "zone": "w-fanren-human"
  },
  "w-fanren-human/yuanci-shenguang-manual": {
    "name": "《元磁神光》秘笈",
    "unit": "冊",
    "ids": [
      "yuanci-shenguang manual",
      "yuanci-shenguang-manual",
      "元磁神光秘笈",
      "《元磁神光》秘笈",
      "元磁神光"
    ],
    "type": "book",
    "book": {
      "skill": "yuanci-shenguang",
      "max": 150
    },
    "value": 22000,
    "weight": 1,
    "desc": "記載「元磁神光」修練法門的古老秘笈，紙頁泛黃、靈光內蘊；study 可修習元磁神光。",
    "id": "w-fanren-human/yuanci-shenguang-manual",
    "kind": "item",
    "zone": "w-fanren-human"
  },
  "w-fanren-human/yuling-qushou-manual": {
    "name": "《御靈驅獸訣》秘笈",
    "unit": "冊",
    "ids": [
      "yuling-qushou manual",
      "yuling-qushou-manual",
      "御靈驅獸訣秘笈",
      "《御靈驅獸訣》秘笈",
      "御靈驅獸訣"
    ],
    "type": "book",
    "book": {
      "skill": "yuling-qushou",
      "max": 150
    },
    "value": 22000,
    "weight": 1,
    "desc": "記載「御靈驅獸訣」修練法門的古老秘笈，紙頁泛黃、靈光內蘊；study 可修習御靈驅獸訣。",
    "id": "w-fanren-human/yuling-qushou-manual",
    "kind": "item",
    "zone": "w-fanren-human"
  }
};

export default PURE_LINGJIE_ITEMS;
