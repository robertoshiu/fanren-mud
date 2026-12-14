// 主線「星墜之子」與師門任務、懸賞榜資料。
// goal.type：ask（向 npc 打聽 topic）、kill（殺 target 原型 count 次）、give（把 item 交給 npc）、
//            enter（走進 room）、join（拜入任一門派）、fatima（擁有法提瑪）、mhkill（搭乘 MH 擊殺 target）

export const MAIN = [
  {
    id: 'wake', title: '醒來',
    desc: '你在星墜村的診所醒來。去村中廣場找村長問問「墜落」的事。路上可以撿起東西（get）、穿上衣服（wear）、拿起武器（wield）。',
    goal: { type: 'ask', npc: 'village/elder', topic: '墜落|救生艙|流星' },
    done: '村長捋著鬍子說道：「你那艘救生艙砸在村東的林子裡，火光燒了半夜。去墜落地點看看吧，聽說那附近出現了奇怪的發光野獸。」',
    reward: { exp: 200, pot: 100, gold: 50, items: ['common/wooden-sword'] },
  },
  {
    id: 'crash', title: '流星之謎',
    desc: '到村東的墜落地點調查，擊倒在那附近徘徊的晶化野獸（crystal beast）。打不過就先到教頭那裡學點基本功（learn trainer sword）。',
    goal: { type: 'kill', target: 'village/crystal-beast', count: 1 },
    done: '晶化野獸碎裂成一地發光的晶塊，你懷裡的晶片碎片同時亮了一下，彷彿在呼應什麼。也許王都的法提瑪大師知道它的來歷——從村子北邊一路往北就是格利斯王都。',
    reward: { exp: 500, pot: 200, gold: 100 },
  },
  {
    id: 'capital', title: '往王都',
    desc: '把晶片碎片交給格利斯王都法提瑪工房的法提瑪大師（give shard to meister）。',
    goal: { type: 'give', npc: 'capital/meister', item: 'village/crystal-shard' },
    done: '法提瑪大師把碎片放到光譜儀下，眉頭越皺越緊：「這是古代超帝國的資料晶片……它在呼喚北方遺跡裡的星核。不過以你現在的本事，進遺跡只是送死。先找個門派拜師吧——騎士團、魔導院在王都，太一宗和流雲門在西邊的山裡。」',
    reward: { exp: 1000, pot: 300, gold: 200 },
  },
  {
    id: 'join', title: '拜師學藝',
    desc: '拜入四大門派之一（bai）：格利斯騎士團、王立魔導院（王都），太一宗、流雲門（王都西門外的山中）。',
    goal: { type: 'join' },
    done: '拜師之後，你感覺自己終於在這個星團上有了立足之地。法提瑪大師說過，等你準備好了，就去北方荒野盡頭的超帝國遺跡取回星核。',
    reward: { exp: 800, pot: 400 },
  },
  {
    id: 'ruins', title: '遺跡深處',
    desc: '深入北方荒野裂谷後的超帝國遺跡，擊敗守護星核的「遺跡守衛機兵」，把星核（star core）帶回交給法提瑪大師。',
    goal: { type: 'give', npc: 'capital/meister', item: 'ruins/star-core' },
    done: '大師捧著星核，手微微發抖：「沒想到你真的做到了。星核裡的資料……和法提瑪的起源有關。這樣吧，下一次披露會，我替你報上名字。」',
    reward: { exp: 3000, pot: 1000, gold: 1000, items: ['common/comet-crystal'] },
  },
  {
    id: 'ceremony', title: '披露會',
    desc: '在法提瑪工房參加披露會（attend），讓法提瑪選擇她的主人。這次大師替你保舉，你一定會被選中。',
    goal: { type: 'fatima' },
    done: '法提瑪向你行了一禮，認證碼在她的瞳孔裡一閃而逝。從今以後，你們就是彼此的搭檔了。',
    reward: { exp: 2000, pot: 800 },
  },
  {
    id: 'battle', title: '荒野之戰',
    desc: '盜賊 MH 部隊盤據北方荒野的前哨。到王都機庫找機庫長借練習機（ask 機庫長 about 借機），搭乘 MH（board）後擊毀盜賊頭目的 MH。',
    goal: { type: 'mhkill', target: 'wilds/bandit-leader-mh', count: 1 },
    done: '盜賊頭目的機體冒著黑煙倒下。不久，王宮派來使者：光皇天照想見見這位「從星空墜落的人」。',
    reward: { exp: 8000, pot: 2000, gold: 3000, title: '星墜之子' },
  },
];

// 師門任務：依玩家實力（約等於主要武功等級）挑選目標；不存在的原型會自動略過
export const SECT_TARGETS = [
  { target: 'village/wild-boar', name: '野豬', min: 0, max: 12 },
  { target: 'village/crystal-beast', name: '晶化野獸', min: 0, max: 16 },
  { target: 'mountains/grey-wolf', name: '灰狼', min: 6, max: 20 },
  { target: 'eastwood/shadow-fox', name: '影狐', min: 8, max: 24 },
  { target: 'wilds/dust-wolf', name: '荒原狼', min: 10, max: 26 },
  { target: 'eastwood/thorn-boar', name: '荊棘野豬', min: 12, max: 28 },
  { target: 'wilds/crystal-lizard', name: '晶化蜥蜴', min: 14, max: 30 },
  { target: 'eastwood/moss-golem', name: '苔石傀儡', min: 16, max: 32 },
  { target: 'eastwood/poacher', name: '盜獵者', min: 18, max: 36 },
  { target: 'wilds/bandit-scout', name: '盜賊斥候', min: 20, max: 38 },
  { target: 'eastwood/wood-wraith', name: '林間怨靈', min: 22, max: 40 },
  { target: 'ruins/sentry-drone', name: '古代無人機', min: 22, max: 42 },
  { target: 'ruins/repair-unit', name: '失控維修機', min: 25, max: 46 },
  { target: 'ruins/crystal-golem', name: '晶化傀儡', min: 30, max: 52 },
  { target: 'ruins/data-wraith', name: '資料幽影', min: 34, max: 58 },
  { target: 'hasuha/smuggler', name: '走私客', min: 34, max: 56 },
  { target: 'hasuha/merc-knight', name: '傭兵騎士', min: 40, max: 66 },
  { target: 'abyss/warden-drone', name: '獄衛無人機', min: 42, max: 68 },
  { target: 'hasuha/assassin', name: '刺客', min: 45, max: 72 },
  { target: 'abyss/void-crawler', name: '虛空爬行者', min: 48, max: 76 },
  { target: 'abyss/nanite-swarm', name: '奈米蟲群', min: 50, max: 80 },
  { target: 'abyss/echo-knight', name: '殘響騎士', min: 52, max: 86 },
  { target: 'peak/storm-crane', name: '雷羽仙鶴', min: 60, max: 96 },
  { target: 'peak/thunder-ape', name: '雷紋巨猿', min: 65, max: 106 },
  { target: 'peak/lightning-serpent', name: '雷蛟', min: 70, max: 120 },
  { target: 'peak/fallen-cultivator', name: '墮修', min: 78, max: 400 },
];

// 懸賞榜（王都酒館、哈斯哈傭兵公會）：min／max 是適合的玩家實力
export const BOUNTIES = [
  { target: 'wilds/bandit-scout', count: 3, gold: 300, exp: 400, min: 15, max: 40, text: '北境荒原的盜賊斥候屢次搶劫商隊，討伐三名。' },
  { target: 'wilds/crystal-lizard', count: 3, gold: 250, exp: 350, min: 12, max: 35, text: '晶化蜥蜴咬傷了驛站的馱獸，討伐三隻。' },
  { target: 'eastwood/poacher', count: 3, gold: 350, exp: 500, min: 16, max: 40, text: '沉星林的盜獵者在獵殺受保護的影狐，教訓三名。' },
  { target: 'eastwood/grove-lord', count: 1, gold: 1500, exp: 2500, min: 28, max: 55, text: '沉星林深處的林主越來越凶暴，討伐它。' },
  { target: 'wilds/bandit-mh', count: 1, gold: 1200, exp: 1500, min: 20, max: 60, text: '舊戰場上有盜賊 MH 出沒，擊毀一台（需搭乘 MH）。' },
  { target: 'ruins/sentry-drone', count: 4, gold: 500, exp: 800, min: 22, max: 48, text: '遺跡的古代無人機飛出裂谷，擊落四架。' },
  { target: 'ruins/data-wraith', count: 2, gold: 900, exp: 1400, min: 32, max: 60, text: '學者委託：收集資料幽影的殘骸，擊破兩隻。' },
  { target: 'hasuha/assassin', count: 3, gold: 1500, exp: 3000, min: 42, max: 75, text: '拉特蘭港的刺客集團接連暗殺商人，清除三名。' },
  { target: 'hasuha/rogue-mh', count: 2, gold: 2500, exp: 4000, min: 40, max: 80, text: '流亡 MH 在港外焦土劫掠，擊毀兩台（需搭乘 MH）。' },
  { target: 'hasuha/warlord-mh', count: 1, gold: 6000, exp: 9000, min: 55, max: 100, text: '盤據峽谷的軍閥座機，傭兵公會重金懸賞。' },
  { target: 'abyss/siege-golem', count: 1, gold: 4000, exp: 7000, min: 55, max: 95, text: '遺跡深層的攻城傀儡又動了起來，摧毀它。' },
  { target: 'abyss/arc-guardian', count: 1, gold: 12000, exp: 20000, min: 70, max: 140, text: '學院懸賞：擊敗超帝國守護神「阿爾卡」。' },
  { target: 'peak/cloud-dragonling', count: 1, gold: 8000, exp: 14000, min: 80, max: 140, text: '雲龍幼體在雷劫峰上傷人，制伏它。' },
  { target: 'peak/peak-elder', count: 1, gold: 20000, exp: 35000, min: 95, max: 400, text: '讓守峰古修的殘魂安息。' },
];
