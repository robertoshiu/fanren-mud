// v158：魔界全原著聖祖與聖祖化身、第一魔尊（匈魔尊）、魚店主最強型態（五光孔雀融合雷獸・偽大乘期）、
// 《涅磐聖靈大法》玉簡與寶花始祖五大原著招式秘笈掉落／商店補強。
// 嚴格鎖死 1,372 房（不增減任何房間），新 NPC 僅含基礎技能＋專屬 abilities（符合 v105 純度鎖），
// 零撞名、唯一來歷、所有戰鬥 Boss 皆放置於非 safe 房。

function mkItem(id, name, type = 'misc', opts = {}) {
  const [zone, key] = id.split('/');
  return {
    id,
    key,
    zone,
    kind: 'item',
    name,
    type,
    unit: opts.unit || '件',
    weight: opts.weight ?? 1,
    value: opts.value ?? 240000,
    ids: [...new Set([name, key, ...(opts.aliases || [])])],
    desc: opts.desc || name,
  };
}

export const V158_ITEMS = Object.freeze([
  mkItem('w-lingjie-tianyuan/niepan-shengling-dafa-yujian', '《涅磐聖靈大法》玉簡', 'misc', {
    unit: '枚',
    value: 280000,
    aliases: ['涅磐聖靈大法', '涅槃聖靈大法', '涅磐聖靈大法玉簡', '涅槃聖靈大法玉簡', 'niepan-shengling-dafa-yujian', 'niepan'],
    desc: '大晉葉家天鳳真血雙修秘術玉簡：需修成《顛鳳培元功》並達化神期（L987+）後輸入 partner learn niepan 修習。修成可改易體質（火脈共鳴 +1、修煉速度 +25%、收錄葉穎再 +10%、攻防與法力上限提升），並獲【不死火鳳・涅槃重生】（致命傷再生，冷卻 180 秒）。',
  }),
  mkItem('w-lingjie-minghe/leishou-peiyu-mishu', '《聖階雷獸培育秘術》殘卷', 'misc', {
    unit: '卷',
    value: 360000,
    aliases: ['聖階雷獸培育秘術', '雷獸培育秘術', '雷獸秘術', 'leishou-peiyu-mishu'],
    desc: '自真仙界流落異族、為魚店主所得之秘術殘卷，記載將五光孔雀肉身與聖階雷獸相融以短暫踏足偽大乘期之法。',
  }),
  mkItem('w-lingjie-minghe/wuguang-leiyu', '五光雷羽', 'misc', {
    unit: '根',
    value: 240000,
    aliases: ['wuguang-leiyu', '五光孔雀雷羽'],
    desc: '五光孔雀融合聖階雷獸顯化偽大乘真身時脫落之本命神羽，五色神光與太古雷霆交織流轉。',
  }),
  mkItem('w-lingjie-mojie/qiankun-pan-canwen', '乾坤盤殘紋', 'misc', {
    unit: '片',
    value: 320000,
    aliases: ['qiankun-pan-canwen', '乾坤盤'],
    desc: '毒龍聖祖借予血光聖祖跨界追索韓立之玄天殘寶《乾坤盤》拓印殘紋，內蘊推演鎖定空間氣機之秘。',
  }),
  mkItem('w-lingjie-mojie/qiling-mizang-key', '泣靈秘藏玄鑰', 'misc', {
    unit: '枚',
    value: 380000,
    aliases: ['qiling-mizang-key', '泣靈秘藏'],
    desc: '上古已隕之魔界聖祖「泣靈聖祖」遺留秘藏玄鑰，銘刻古魔符紋，封存著魔界上古奇寶線索。',
  }),
  mkItem('w-lingjie-mojie/heifeng-qishi', '黑風旗殘絲', 'misc', {
    unit: '縷',
    value: 350000,
    aliases: ['heifeng-qishi', '黑風旗'],
    desc: '魔界前五頂尖聖祖元剎之本命魔寶「黑風旗」遺落空間魔絲，蘊含撕裂空間壁壘的玄陰之力。',
  }),
]);

// 30 位 v158 新增 NPC：僅配基礎技能（無任何 special），避免觸犯 v105 純度鎖。
const NPC_SPECS = [
  // (一) 魚店主最強型態 Boss（1 位）
  {
    id: 'w-lingjie-minghe/yu-dianzhu-thunder-peacock',
    room: 'w-lingjie-minghe/minghe-island',
    name: '魚店主（五光雷獸偽大乘）',
    title: '五光孔雀融合聖階雷獸・偽大乘期',
    gender: 'male',
    level: 1870,
    flags: ['boss', 'spar', 'main'],
    aliases: ['五光孔雀魚店主', '雷獸魚店主', '偽大乘魚店主', 'yu-dianzhu-thunder-peacock'],
    desc: '冥河陰島上空雷雲翻湧，魚店主顯化五光孔雀本體並融合自真仙界秘術培育的聖階雷獸，氣息暴漲至偽大乘期！五色神光刷落萬法，太古驚雷震裂冥河。',
    origin: '魚店主於冥河之地暴露真實戰力：五光孔雀本體融合聖階雷獸，短暫踏入偽大乘期，乃原著中逼得合體期韓立動用多重底牌方能抗衡的強敵。',
    asks: {
      '雷獸|秘術|真仙界': '嘿嘿，此乃本座遊歷異族時自真仙界遺寶中悟出的聖階雷獸融合秘術，今日正好拿你試試偽大乘神威！',
      '五色神光|五光孔雀': '本座乃五光族長老，五色神光五行刷落之下，尋常通天靈寶亦難近身！',
    },
    abilities: [
      { name: '五色神光・五行刷落', kind: 'damage', mult: 2.9, chance: 0.2, charge: true, warn: '{HIY}魚店主背後五色孔雀開屏，五行神光驟然匯聚！{NOR}', msg: '$N催動「五色神光・五行刷落」，五色霞光橫掃而下，將$n護體靈光硬生生刷落！' },
      { name: '聖階雷獸・太古驚雷', kind: 'aoe', mult: 1.95, chance: 0.18, msg: '$N口中雷獸虛影長嘯，「聖階雷獸・太古驚雷」化作紫白雷海炸裂四周！' },
      { name: '孔雀雷羽千箭', kind: 'damage', mult: 2.55, chance: 0.18, msg: '$N雙翼疾振，「孔雀雷羽千箭」挾雷弧密如驟雨射向$n的$l！' },
      { name: '偽大乘・雷血回元', kind: 'heal', amount: 0.14, chance: 0.12, below: 0.55, msg: '$N催動偽大乘雷血真元，五色光羽翻捲，傷勢迅速癒合。' },
    ],
    drops: [
      { item: 'w-lingjie-wilds/wuse-kongque-xue', chance: 0.85 },
      { item: 'w-lingjie-minghe/leishou-peiyu-mishu', chance: 0.65 },
      { item: 'w-lingjie-minghe/wuguang-leiyu', chance: 0.75 },
    ],
  },

  // (二) 指定四大小 Boss（4 位）
  {
    id: 'w-lingjie-tianyuan/xueguang-huashen',
    room: 'w-lingjie-tianyuan/tianyuan-xueran-front',
    name: '血光聖祖化身',
    title: '魔劫天淵戰場・血光聖祖化身',
    gender: 'male',
    level: 1740,
    flags: ['boss', 'spar', 'main'],
    aliases: ['血光化身', '天淵血光化身', 'xueguang-huashen'],
    desc: '天淵外域伏陣峽魔焰衝霄，血袍少年模樣的血光聖祖化身統領魔族大軍圍攻天淵城；身前懸浮紫言鼎餘威，更邀來魔族第一魔尊助陣。',
    origin: '魔劫期間奉血光聖祖本體之命統率大軍圍攻天淵城的聖祖化身，曾請來第一魔尊匈魔尊壓陣，終被成熟體噬金蟲群與太極圖聯手滅殺。',
    asks: {
      '天淵|第一魔尊|匈魔尊': '本座已請來聖祖之下第一魔尊壓陣，天淵城豈能守住？',
      '紫言鼎|乾坤盤': '本座失了紫言鼎與數具分身，今日必在天淵城討回此債！',
    },
    abilities: [
      { name: '血光魔影・屠城煞光', kind: 'aoe', mult: 1.85, chance: 0.18, msg: '$N血袍鼓盪，「血光魔影・屠城煞光」化作血潮撲向四周！' },
      { name: '紫言鼎・血焰震壓', kind: 'damage', mult: 2.65, chance: 0.2, charge: true, warn: '{HIR}血光聖祖化身掌心血光暴漲，凝聚玄天殘寶威能！{NOR}', msg: '$N催動「紫言鼎・血焰震壓」，猩紅巨鼎虛影轟然砸向$n的$l！' },
      { name: '分元血盾', kind: 'heal', amount: 0.12, chance: 0.12, below: 0.5, msg: '$N運轉分元秘法，周身血氣倒灌，重新穩住化身魔軀。' },
    ],
    drops: [
      { item: 'w-lingjie-tianyuan/ziyan-ding', chance: 0.45 },
      { item: 'w-lingjie-mojie/qiankun-pan-canwen', chance: 0.6 },
    ],
  },
  {
    id: 'w-lingjie-mojie/yuansha-shengzu-huashen',
    room: 'w-lingjie-mojie/mojie-border-road',
    name: '元剎聖祖化身',
    title: '魔界頂尖聖祖・元剎跨界化身',
    gender: 'female',
    level: 1840,
    flags: ['boss', 'spar', 'main'],
    aliases: ['元剎聖祖化身', 'yuansha-shengzu-huashen'],
    desc: '魔界邊境古道黑風捲地，一名頭生玲瓏短角、身披黑甲的絕美女子憑空現身，正是元剎聖祖跨界降臨之化身，周身繚繞撕裂虛空的玄陰魔氣。',
    origin: '魔界排名前五頂尖聖祖元剎所凝之跨界戰場化身，攜黑風旗空間殘威與玄陰魔焰鎮守魔界邊境古道。',
    asks: {
      '黑風旗|昆吾山': '當年昆吾山一縷分魂遺恨，今日在魔界邊境連本帶利收回！',
      '寶花|六極': '魔界風雲變幻，誰能笑到最後，尚難定論。',
    },
    abilities: [
      { name: '黑風旗・空間裂刃', kind: 'damage', mult: 2.75, chance: 0.2, msg: '$N袖中黑風捲動，「黑風旗・空間裂刃」撕裂虛空直斬$n的$l！' },
      { name: '元剎魔域・玄陰捲地', kind: 'aoe', mult: 1.9, chance: 0.16, msg: '$N催動玄陰魔氣，「元剎魔域・玄陰捲地」封鎖四方退路！' },
      { name: '天狼爪影・蝕魂', kind: 'damage', mult: 2.45, chance: 0.15, msg: '$N冷哼一聲，彎刃般爪影閃爍，「天狼爪影・蝕魂」狠抓$n要害！' },
    ],
    drops: [
      { item: 'w-lingjie-mojie/heifeng-qishi', chance: 0.6 },
    ],
  },
  {
    id: 'w-lingjie-mojie/liuji-shengzu-huashen',
    room: 'w-lingjie-mojie/mojie-rift-gate',
    name: '六極聖祖化身',
    title: '魔界七化身之一・六極聖祖化身',
    gender: 'female',
    level: 1830,
    flags: ['boss', 'spar', 'main'],
    aliases: ['六極聖祖化身', 'liuji-shengzu-huashen'],
    desc: '魔界空間裂隙處魔氣滾湧，頭生潔白雙角、容顏清秀的六極聖祖化身負手而立，身周青雷陣紋明滅，隨時準備佈下六絕青雷大陣圍困敵手。',
    origin: '擅煉七大化身之六極聖祖跨界分身，原著中曾負責攻破天靈城並聯手藍瀑聖祖佈下六絕青雷大陣圍追寶花始祖。',
    asks: {
      '六絕青雷陣|藍瀑': '藍瀑與本座佈下六絕青雷大陣，縱是寶花始祖亦難輕易脫身！',
      '七大化身|紫靈': '多一具化身便多一條性命，這便是本座雄踞魔界之本錢。',
    },
    abilities: [
      { name: '六絕青雷・鎖天雷網', kind: 'aoe', mult: 1.9, chance: 0.2, charge: true, warn: '{HIB}六極聖祖化身雙角電弧狂湧，六絕青雷陣紋瞬間張開！{NOR}', msg: '$N引動「六絕青雷・鎖天雷網」，萬道青色魔雷封鎖四周轟向$n！' },
      { name: '六極魔念・裂神掌', kind: 'damage', mult: 2.65, chance: 0.18, msg: '$N雙掌合印，「六極魔念・裂神掌」挾萬鈞魔威直拍$n的$l！' },
      { name: '魔胎再生', kind: 'heal', amount: 0.12, chance: 0.12, below: 0.5, msg: '$N引動化身本源魔氣，裂開的甲冑瞬息癒合。' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.35 }],
  },
  {
    id: 'w-lingjie-tianyuan/diyi-mozun',
    room: 'w-lingjie-tianyuan/tianyuan-xueran-front',
    name: '第一魔尊（匈魔尊）',
    title: '聖祖之下第一魔尊・天淵血戰強敵',
    gender: 'male',
    level: 1760,
    flags: ['boss', 'spar', 'main'],
    aliases: ['第一魔尊', '匈魔尊', '魔族第一魔尊', '聖祖之下第一魔尊', '匈姓魔尊', 'diyi-mozun'],
    desc: '一名雙目如電、渾身魔紋隱現的匈姓中年魔修矗立峽口，氣息凌駕一切尋常魔尊之上，正是魔界公認「聖祖之下第一魔尊」匈魔尊！',
    origin: '魔界聖祖之下第一魔尊・匈姓男子，於天淵城最終決戰被血光聖祖化身請來壓陣，與韓立及兩名合體長老死戰，逼得韓立催動涅槃聖體才險勝斬殺。',
    asks: {
      '魔尊|血光': '既為聖祖之下第一魔尊，尋常合體修士連讓本尊動用全力的資格都沒有！',
      '天淵城|涅槃聖體': '能逼本尊認真一戰之人，天淵城內寥寥無幾。',
    },
    abilities: [
      { name: '第一魔尊・魔皇鎮天', kind: 'damage', mult: 2.8, chance: 0.22, charge: true, warn: '{HIR}匈魔尊周身魔紋盡數燃亮，聖祖之下最強殺招蓄勢待發！{NOR}', msg: '$N狂嘯一聲，「第一魔尊・魔皇鎮天」化作百丈黑魔巨掌轟落$n的$l！' },
      { name: '匈魔血界・橫掃千軍', kind: 'aoe', mult: 1.9, chance: 0.16, msg: '$N雙臂張開，「匈魔血界・橫掃千軍」血煞氣浪掀翻全場！' },
      { name: '魔尊不屈・煞血回元', kind: 'heal', amount: 0.12, chance: 0.1, below: 0.45, msg: '$N引燃本命魔煞，雙目血紅，氣血強行回升！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.4 }],
  },

  // (三) 補齊魔界原著全具名聖祖本尊（19 位）
  {
    id: 'w-lingjie-mojie/yuansha-shengzu',
    room: 'w-lingjie-mojie/mojie-ancestor-summit',
    name: '元剎聖祖',
    title: '魔界前五頂尖聖祖・黑風旗之主',
    gender: 'female',
    level: 1950,
    flags: ['boss', 'spar', 'main'],
    aliases: ['元剎', '元剎本尊', 'yuansha-shengzu'],
    desc: '一襲藍色宮裝、容顏絕美如白玉，美眸青光隱現，額生一對玲瓏短角。正是魔界排名前五的頂尖大乘存在・元剎聖祖真身。',
    origin: '上古入侵人界之古魔三大統領之一、魔界排名前五之頂尖聖祖；曾與玲瓏分魂瓏夢糾纏於昆吾山，後重返魔界角逐螟蟲封印大局。',
    asks: {
      '黑風旗|混沌開天': '黑風旗蘊含混沌開天空間神通，豈是尋常聖祖可比？',
      '寶花|冥羅': '我與寶花原為至交，奈何魔界局勢身不由己。',
    },
    abilities: [
      { name: '黑風旗・混沌開天', kind: 'aoe', mult: 2.0, chance: 0.2, charge: true, warn: '{HIC}元剎聖祖展開黑風旗，周圍空間瞬間凝滯封鎖！{NOR}', msg: '$N輕揮黑風旗，「黑風旗・混沌開天」封禁乾坤絞向$n！' },
      { name: '元剎真魔・青光斷界', kind: 'damage', mult: 2.85, chance: 0.18, msg: '$N美眸青光暴射，「元剎真魔・青光斷界」貫穿虛空直取$n的$l！' },
    ],
    drops: [{ item: 'w-lingjie-mojie/heifeng-qishi', chance: 0.75 }],
  },
  {
    id: 'w-lingjie-mojie/tianqi-shengzu',
    room: 'w-lingjie-mojie/mojie-ancestor-battlefield',
    name: '天泣聖祖',
    title: '忘情泣血・青甲聖祖',
    gender: 'male',
    level: 1910,
    flags: ['boss', 'spar', 'main'],
    aliases: ['天泣', 'tianqi-shengzu'],
    desc: '身披青色魔甲，外貌約三十許歲，雙目精光流轉、彪悍威猛。天泣聖祖將《泣血魔功》修至忘情之境，早已絕去愛恨七情。',
    origin: '魔界老牌強橫聖祖，修習《泣血魔功》達忘情之境，曾站在寶花始祖對立面與六極、鶴顏等共謀圍攻寶花。',
    asks: { '泣血魔功|寶花': '《泣血魔功》既至忘情，魔界興亡與寶花仇怨皆不過一戰罷了。' },
    abilities: [
      { name: '泣血魔功・血淚焚天', kind: 'aoe', mult: 1.9, chance: 0.18, msg: '$N周身青甲染血，「泣血魔功・血淚焚天」血雨傾瀉四方！' },
      { name: '忘情一擊・裂穹', kind: 'damage', mult: 2.7, chance: 0.2, msg: '$N面無悲喜，一掌「忘情一擊・裂穹」挾無情魔意拍向$n的$l！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.3 }],
  },
  {
    id: 'w-lingjie-mojie/heyan-shengzu',
    room: 'w-lingjie-mojie/mojie-ancestor-battlefield',
    name: '鶴顏聖祖',
    title: '鶴首拐杖・老嫗聖祖',
    gender: 'female',
    level: 1895,
    flags: ['boss', 'spar', 'main'],
    aliases: ['鶴顏', 'heyan-shengzu'],
    desc: '白髮雞皮、滿臉皺紋的老嫗，手拄一根靈光黯淡卻重若山岳的鶴首拐杖，看似老態龍鍾，舉手投足卻透出令人心悸的魔界大乘威壓。',
    origin: '魔界古老女聖祖，手拄鶴首拐杖，曾聯同六極、天泣、藍瀑等聖祖共伐寶花始祖。',
    asks: { '鶴首拐杖|寶花': '莫小看老身這把老骨頭，當年奪始祖位之戰，老身亦出一份力。' },
    abilities: [
      { name: '鶴首魔杖・碎嶽擊', kind: 'damage', mult: 2.7, chance: 0.2, msg: '$N拐杖猛點虛空，「鶴首魔杖・碎嶽擊」重影直取$n的$l！' },
      { name: '腐血魔風', kind: 'aoe', mult: 1.85, chance: 0.16, msg: '$N枯袖一抖，腥風捲動「腐血魔風」橫掃戰場！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.3 }],
  },
  {
    id: 'w-lingjie-mojie/lanpu-shengzu',
    room: 'w-lingjie-mojie/sha-temper-pool',
    name: '藍瀑聖祖',
    title: '藍瀑湖主・陰寒魔祖',
    gender: 'female',
    level: 1905,
    flags: ['boss', 'spar', 'main'],
    aliases: ['藍瀑', 'lanpu-shengzu'],
    desc: '身穿藍袍之中年婦人，容貌尋常卻神色冷若萬載玄冰，周身不斷湧出刺骨的陰寒魔煞，正是盤踞藍瀑湖的藍瀑聖祖真身。',
    origin: '坐鎮魔界藍瀑湖之女聖祖，擅長陰寒煞氣與青雷合陣，原著曾受六極邀約共佈六絕青雷大陣圍困寶花始祖。',
    asks: { '藍瀑湖|六絕青雷陣': '本座與六極聯手佈陣，豈容寶花再翻身？' },
    abilities: [
      { name: '藍瀑陰寒・冰煞潮汐', kind: 'aoe', mult: 1.9, chance: 0.18, msg: '$N冷眼微抬，「藍瀑陰寒・冰煞潮汐」寒潮冰封四周！' },
      { name: '陰雷貫心', kind: 'damage', mult: 2.68, chance: 0.18, msg: '$N掌心藍電轟鳴，「陰雷貫心」穿透護體直擊$n的$l！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.3 }],
  },
  {
    id: 'w-lingjie-mojie/xielian-shengzu',
    room: 'w-lingjie-mojie/baohua-blood-blossom-court',
    name: '邪蓮聖祖',
    title: '萬花山脈聖祖・寶花胞妹',
    gender: 'female',
    level: 1915,
    flags: ['spar', 'guide', 'main'],
    aliases: ['邪蓮', 'xielian-shengzu'],
    desc: '一襲綠色宮裝、神色冷冽，容貌與寶花始祖極為肖似，周身散發清冷碧蓮魔光。她便是寶花始祖的同胞妹妹、鎮守萬花山脈的邪蓮聖祖。',
    origin: '寶花始祖同胞妹妹、真魔界萬花山脈聖祖，原著中曾親自引領韓立等大乘修士與寶花匯合，共同圍剿螟蟲之母。',
    asks: {
      '寶花|姐姐|萬花山脈': '姉姊素來謀定後動，你若真想共伐螟蟲之母，隨我靜候便是。',
      '螟蟲之母': '螟蟲之母乃魔界心腹大患，不容有失。',
    },
    abilities: [
      { name: '萬花碧蓮・蓮幕鎮魔', kind: 'aoe', mult: 1.85, chance: 0.18, msg: '$N袖展碧蓮，「萬花碧蓮・蓮幕鎮魔」清冷蓮瓣掃向四周！' },
      { name: '邪蓮穿雲指', kind: 'damage', mult: 2.65, chance: 0.18, msg: '$N輕點玉指，「邪蓮穿雲指」碧芒凌厲直取$n的$l！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.3 }],
  },
  {
    id: 'w-lingjie-mojie/huangsha-shengzu',
    room: 'w-lingjie-mojie/demon-gold-deep',
    name: '黃沙聖祖',
    title: '土行霧環・黃沙大乘',
    gender: 'male',
    level: 1885,
    flags: ['boss', 'spar', 'main'],
    aliases: ['黃沙', 'huangsha-shengzu'],
    desc: '面貌普通、滿頭黃髮，披一件灰色長袍，身周一道道土色霧環緩緩上下飛舞，散發出沉凝厚重的土行魔界大乘威壓。',
    origin: '魔界原著登場之土行聖祖（第 2217 章現身），以灰袍黃髮與周身土色霧環為標誌，受魔界大局牽動駐足魔金山脈。',
    asks: { '土行|魔金山脈': '天地重沙凝聚於袍身，尋常飛劍難破本座土色霧環。' },
    abilities: [
      { name: '黃沙霧環・重土鎮壓', kind: 'aoe', mult: 1.85, chance: 0.18, msg: '$N體外土色霧環驟擴，「黃沙霧環・重土鎮壓」重若萬鈞壓向四周！' },
      { name: '黃泉沙葬', kind: 'damage', mult: 2.6, chance: 0.18, msg: '$N單手一揮，滔天魔沙化作「黃泉沙葬」捲向$n的$l！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.3 }],
  },
  {
    id: 'w-lingjie-mojie/qiling-shengzu',
    room: 'w-lingjie-mojie/mojie-xisha-deep-pool',
    name: '泣靈聖祖',
    title: '上古已隕聖祖・秘藏殘念',
    gender: 'male',
    level: 1890,
    flags: ['boss', 'spar', 'main'],
    aliases: ['泣靈', '泣靈聖祖殘念', 'qiling-shengzu'],
    desc: '洗煞深潭上空浮起一道悲愴蒼涼的古魔殘影，氣息仍保有大乘聖祖餘威，正是上古已然隕落、留下驚天秘藏的泣靈聖祖遺念。',
    origin: '魔界上古隕落聖祖，於蠻荒留下著名的「泣靈秘藏」機緣（韓立因此獲得玄天與煉體諸多奇寶），此地顯化其一縷守護遺念。',
    asks: { '泣靈秘藏|秘藏': '想要取走本座遺藏？先接下這一縷上古泣靈餘威吧！' },
    abilities: [
      { name: '泣靈悲鳴・攝魂音浪', kind: 'aoe', mult: 1.9, chance: 0.18, msg: '$N長嘆一聲，「泣靈悲鳴・攝魂音浪」令四周神魂激盪！' },
      { name: '遺藏鎖魂刺', kind: 'damage', mult: 2.65, chance: 0.18, msg: '$N指訣一引，「遺藏鎖魂刺」直刺$n識海要害！' },
    ],
    drops: [{ item: 'w-lingjie-mojie/qiling-mizang-key', chance: 0.7 }],
  },
  {
    id: 'w-lingjie-mojie/lingyuan-shengzu',
    room: 'w-lingjie-mojie/demon-gold-outer',
    name: '凌源聖祖',
    title: '鐵沙嶺青翼族護道聖祖',
    gender: 'male',
    level: 1900,
    flags: ['boss', 'spar', 'main'],
    aliases: ['凌源', 'lingyuan-shengzu'],
    desc: '魔氣森森、面色隱含蒼白的古老魔祖隱現於魔金山脈外緣；傳聞他本體早已重傷隕落，然今日現身仍透出震懾一方的聖祖魔威。',
    origin: '傳聞本體已隕、卻常年留有化身坐鎮青翼族鐵沙嶺之魔界聖祖（曾追殺潛入魔界取青鸞真血的韓立與葉家老祖而反遭重創）。',
    asks: { '青翼族|鐵沙嶺': '本座受青翼族大恩，豈容外人窺伺青鸞真血？' },
    abilities: [
      { name: '鐵沙魔風・碎空斬', kind: 'damage', mult: 2.68, chance: 0.2, msg: '$N魔袖疾拂，「鐵沙魔風・碎空斬」如黑刃掠向$n的$l！' },
      { name: '青翼魔嵐', kind: 'aoe', mult: 1.85, chance: 0.16, msg: '$N仰天嘯鳴，「青翼魔嵐」捲起千里沙暴席捲四周！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.3 }],
  },
  {
    id: 'w-lingjie-mojie/wanshou-shengzu',
    room: 'w-lingjie-mojie/yuanyan-three-headed-lair',
    name: '萬獸聖祖',
    title: '魔界萬獸殿殿主',
    gender: 'male',
    level: 1910,
    flags: ['boss', 'spar', 'main'],
    aliases: ['萬獸', '萬獸殿主', 'wanshou-shengzu'],
    desc: '身披萬獸骸骨披風、雙瞳如古獸豎眸的魁梧聖祖，氣勢蒼莽兇戾，正是魔界「萬獸殿」之主萬獸聖祖。',
    origin: '魔界大名鼎鼎的萬獸殿殿主，原著中提及之大乘期魔界聖祖，精於豢養並駕馭上古太古魔獸與靈蟲。',
    asks: { '萬獸殿|魔獸': '這魔界天下魔獸，大半皆聽本座萬獸殿號令！' },
    abilities: [
      { name: '萬獸奔騰・魔潮踐踏', kind: 'aoe', mult: 1.9, chance: 0.2, msg: '$N吹響獸骨號角，「萬獸奔騰・魔潮踐踏」幻化百獸撲殺四周！' },
      { name: '萬獸吞天噬', kind: 'damage', mult: 2.7, chance: 0.18, msg: '$N化出凶獸虛口，「萬獸吞天噬」直咬$n的$l！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.3 }],
  },
  {
    id: 'w-lingjie-mojie/xuetian-shengzu',
    room: 'w-lingjie-mojie/majie-frontline',
    name: '雪天聖祖',
    title: '玄霜古祖・雪天魔脈之源',
    gender: 'male',
    level: 1885,
    flags: ['boss', 'spar', 'main'],
    aliases: ['雪天', 'xuetian-shengzu'],
    desc: '白衣勝雪卻裹挾刺骨魔寒，髮眉凝霜的老者冷眼俯瞰魔劫前線，倚天城大戰中赫赫有名的冷姓魔尊正是其血脈後人。',
    origin: '原著第 1904 章提及之魔界聖祖，倚天城大戰中冷姓魔族尊者即出其血脈，精研魔界極寒封天之術。',
    asks: { '冷姓|倚天城': '我雪天一脈血胤遍及魔界前線，豈懼靈界宵小？' },
    abilities: [
      { name: '雪天冰封・極寒魔界', kind: 'aoe', mult: 1.85, chance: 0.18, msg: '$N抬手一按，「雪天冰封・極寒魔界」黑雪蔽空凍徹四方！' },
      { name: '霜魔絕刃', kind: 'damage', mult: 2.65, chance: 0.18, msg: '$N凝出萬載黑冰刃，「霜魔絕刃」劃破空氣直取$n的$l！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.3 }],
  },
  {
    id: 'w-lingjie-minghe/mieqing-shengzu',
    room: 'w-lingjie-minghe/kuling-demon-cave',
    name: '滅情聖祖',
    title: '苦靈島鎮守聖祖・滅情',
    gender: 'male',
    level: 1895,
    flags: ['boss', 'spar', 'main'],
    aliases: ['滅情', 'mieqing-shengzu'],
    desc: '枯窟深處面容冷酷如鐵石的男子雙目毫無波瀾，與身側無常聖祖一左一右鎮守苦靈島禁地，魔威深沉不可測。',
    origin: '原著中靈王前往苦靈島時負責共同鎮守看管該島之兩位魔界聖祖之一，修滅絕情念的冷冽魔功。',
    asks: { '苦靈島|無常聖祖': '本座與無常奉命守此苦靈島，擅闖者格殺勿論！' },
    abilities: [
      { name: '滅情魔印・斷念', kind: 'damage', mult: 2.68, chance: 0.2, msg: '$N冷喝一聲，「滅情魔印・斷念」直轟$n神魂深處！' },
      { name: '絕情煞幕', kind: 'aoe', mult: 1.85, chance: 0.16, msg: '$N周身黑氣散開，「絕情煞幕」鎮壓四周靈力！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.3 }],
  },
  {
    id: 'w-lingjie-minghe/wuchang-shengzu',
    room: 'w-lingjie-minghe/kuling-demon-cave',
    name: '無常聖祖',
    title: '苦靈島鎮守聖祖・無常',
    gender: 'male',
    level: 1895,
    flags: ['boss', 'spar', 'main'],
    aliases: ['無常聖祖', 'wuchang-shengzu'],
    desc: '身形飄忽如鬼魅、黑袍翻捲之陰沉聖祖，與滅情聖祖並肩看守苦靈島古魔囚窟，魔息詭譎難料。',
    origin: '與滅情聖祖並列鎮守苦靈島之魔界聖祖，專精無常遁影與陰陽索魂魔術，防範外敵窺伺島中秘辛。',
    asks: { '苦靈島|滅情聖祖': '無常無相，既然踏入此窟，休想全身而退。' },
    abilities: [
      { name: '無常索命・鬼影重重', kind: 'aoe', mult: 1.85, chance: 0.18, msg: '$N身形驟分十影，「無常索命・鬼影重重」罩向全場！' },
      { name: '無常一鎖', kind: 'damage', mult: 2.68, chance: 0.18, msg: '$N甩出漆黑魂鏈，「無常一鎖」直鎖$n命門！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.3 }],
  },
  {
    id: 'w-lingjie-mojie/kuji-shengzu',
    room: 'w-lingjie-mojie/sha-temper-outer',
    name: '枯寂聖祖',
    title: '枯寂魔道・血鴉遺傳聖祖',
    gender: 'male',
    level: 1880,
    flags: ['boss', 'spar', 'main'],
    aliases: ['枯寂', 'kuji-shengzu'],
    desc: '面色枯槁如古木、衣袍沾滿灰敗死氣的聖祖緩步巡行於洗煞古池外圍，所過之處萬物彷彿瞬間凋零枯寂。',
    origin: '原著第 2032 章血鴉城拍賣會中提及之魔界神秘聖祖，修枯寂魔道，能令生靈元氣迅速枯竭。',
    asks: { '血鴉城|枯寂': '萬法終歸枯寂，血鴉城流傳的不過是本座昔年餘物。' },
    abilities: [
      { name: '枯寂死波・萬木凋零', kind: 'aoe', mult: 1.85, chance: 0.18, msg: '$N雙袖展開，「枯寂死波・萬木凋零」令周遭生機俱絕！' },
      { name: '寂滅指', kind: 'damage', mult: 2.6, chance: 0.18, msg: '$N枯指點出，「寂滅指」直貫$n的$l！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.3 }],
  },
  {
    id: 'w-lingjie-mojie/mingluo-shengzu',
    room: 'w-lingjie-mojie/baohua-vine-labyrinth',
    name: '冥羅聖祖',
    title: '寶花至交閨蜜・忠義女聖祖',
    gender: 'female',
    level: 1910,
    flags: ['spar', 'guide', 'main'],
    aliases: ['冥羅', '冥螺聖祖', '冥螺', 'mingluo-shengzu'],
    desc: '一襲玄紫長裙、目光堅毅清澄的女聖祖隱立仙藤迷陣深處。昔年六極聯手偷襲寶花始祖之戰，唯有她一人仗義挺身相護。',
    origin: '魔界聖祖之一，亦是寶花始祖最深厚之閨蜜至交；六極圍攻寶花奪始祖位之戰中唯一出手相助者，後自此失蹤下落不明（又作冥螺聖祖）。',
    asks: {
      '寶花|六極': '當日六極背信棄義圍攻寶花，我豈能坐視不理？如今見她重歸巔峰，甚慰。',
      '冥羅|冥螺': '世人傳我已隕，其實只是隱於仙藤迷陣靜養舊傷罷了。',
    },
    abilities: [
      { name: '冥羅護光・紫幕天華', kind: 'aoe', mult: 1.85, chance: 0.18, msg: '$N揮出紫羅魔幕，「冥羅護光・紫幕天華」震退四方來敵！' },
      { name: '幽羅斷鋒', kind: 'damage', mult: 2.68, chance: 0.18, msg: '$N玄袖掠空，「幽羅斷鋒」挾凜冽紫芒直刺$n的$l！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.3 }],
  },
  {
    id: 'w-lingjie-mojie/xuanguang-shengzu',
    room: 'w-lingjie-mojie/mojie-ancient-portal-hall',
    name: '眩光聖祖',
    title: '魔界第一占卜・天機聖祖',
    gender: 'male',
    level: 1885,
    flags: ['boss', 'spar', 'main'],
    aliases: ['眩光', 'xuanguang-shengzu'],
    desc: '雙目流轉炫目星紋、掌托古龜甲盤之灰衣聖祖端坐古傳送殿前，氣機與天地星象隱隱相通，正是被譽為「魔界第一占卜」的眩光聖祖。',
    origin: '原著第 1958 章黑鱷口中譽為「魔界第一占卜」之魔界聖祖，精於卜算追蹤與推演界面因果。',
    asks: { '占卜|黑鱷|天機': '世間因果皆有脈絡，本座一卦可定千里行蹤！' },
    abilities: [
      { name: '眩光星陣・照破虛妄', kind: 'aoe', mult: 1.85, chance: 0.18, msg: '$N拋起星紋甲盤，「眩光星陣・照破虛妄」星芒直射四方！' },
      { name: '天機鎖命', kind: 'damage', mult: 2.62, chance: 0.18, msg: '$N屈指卜定方位，「天機鎖命」魔光憑空降落$n頭頂！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.3 }],
  },
  {
    id: 'w-lingjie-mojie/dulong-shengzu',
    room: 'w-lingjie-mojie/blood-light-sea',
    name: '毒龍聖祖',
    title: '乾坤盤之主・毒龍魔祖',
    gender: 'male',
    level: 1900,
    flags: ['boss', 'spar', 'main'],
    aliases: ['毒龍', 'dulong-shengzu'],
    desc: '墨綠鱗甲隱於黑袍之下，周身繚繞毒蛟虛影的陰鷲老者，正是曾把重寶「乾坤盤」借予血光聖祖追殺韓立之毒龍聖祖。',
    origin: '魔界聖祖之一，持有玄天殘寶級尋蹤重寶《乾坤盤》，曾借予血光聖祖用來追蹤韓立與第二元嬰下落。',
    asks: { '乾坤盤|血光': '乾坤盤乃本座壓箱重寶，借予血光卻叫那小子逃脫，著實可恨！' },
    abilities: [
      { name: '毒龍噴瘴・萬毒蝕靈', kind: 'aoe', mult: 1.9, chance: 0.18, msg: '$N口吐墨綠毒霧，「毒龍噴瘴・萬毒蝕靈」侵蝕四周靈罡！' },
      { name: '乾坤鎖影', kind: 'damage', mult: 2.68, chance: 0.18, msg: '$N祭出乾坤盤虛影，「乾坤鎖影」定住虛空重擊$n的$l！' },
    ],
    drops: [{ item: 'w-lingjie-mojie/qiankun-pan-canwen', chance: 0.7 }],
  },
  {
    id: 'w-lingjie-mojie/shaweng-shengzu',
    room: 'w-lingjie-mojie/yitian-caiguang-tower',
    name: '沙翁聖祖',
    title: '倚天現身・灰髮老祖',
    gender: 'male',
    level: 1890,
    flags: ['boss', 'spar', 'main'],
    aliases: ['沙翁', 'shaweng-shengzu'],
    desc: '一名一頭灰髮、慈眉善目的老者靜立倚天城彩光塔下，笑容和煦卻令周遭合體魔尊人人屏息——他便是深藏不露的沙翁聖祖。',
    origin: '原著第 1924 章倚天城之戰現身之魔界老牌聖祖，貌似慈祥老翁而手段狠辣凌厲。',
    asks: { '倚天城|魔劫': '莫被老朽這張笑臉騙了，魔界能活至今朝者，豈有善茬？' },
    abilities: [
      { name: '流沙漩渦・困魔局', kind: 'aoe', mult: 1.85, chance: 0.18, msg: '$N笑著揮袖，「流沙漩渦・困魔局」平地捲起漫天魔沙！' },
      { name: '沙翁碎魂掌', kind: 'damage', mult: 2.62, chance: 0.18, msg: '$N微笑探掌，「沙翁碎魂掌」無聲無息壓向$n心脈！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.3 }],
  },
  {
    id: 'w-lingjie-mojie/cheqigong-shengzu',
    room: 'w-lingjie-mojie/blood-light-sea',
    name: '車騎恭',
    title: '分元斬屍・三頭魔像聖祖',
    gender: 'male',
    level: 1880,
    flags: ['boss', 'spar', 'main'],
    aliases: ['車騎恭聖祖', '車騎', 'cheqigong-shengzu'],
    desc: '雙眉奇長垂頰，臉龐瘦削，髮髻挽成三角橫插一根數寸黃木釵，黑袍上銘印三頭六臂猙獰魔像。與血光、風邪原屬同一元神！',
    origin: '魔界上古禁術《分元斬屍大法》由血光聖祖一分為三之分神聖祖，曾被血光囚於鎮魔鎖中助韓立破陣脫險，後聯手風邪反擒血光元嬰。',
    asks: {
      '血光|風邪|分元斬屍大法': '本座與血光、風邪同源一體，卻被那廝囚入鎮魔鎖！此仇必報！',
      '鎮魔鎖|混沌二氣': '昔日藉人族小輩脫困，算是一段善緣。',
    },
    abilities: [
      { name: '三頭六臂・魔像鎮海', kind: 'aoe', mult: 1.9, chance: 0.2, msg: '$N袍上魔像騰起，「三頭六臂・魔像鎮海」六臂齊揮震撼血海！' },
      { name: '黃木釵・裂魂刺', kind: 'damage', mult: 2.65, chance: 0.18, msg: '$N拔下黃木釵激射，「黃木釵・裂魂刺」化作金芒洞穿$n的$l！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.3 }],
  },
  {
    id: 'w-lingjie-mojie/fengxie-shengzu',
    room: 'w-lingjie-mojie/blood-light-sea',
    name: '風邪聖祖',
    title: '分元斬屍・黑甲聖祖',
    gender: 'male',
    level: 1875,
    flags: ['boss', 'spar', 'main'],
    aliases: ['風邪', 'fengxie-shengzu'],
    desc: '一名身披重型黑甲、身材魁梧雄壯之大漢立於血光聖海台上，目光冷峻凶戾；他亦是由《分元斬屍大法》分裂而出的獨立聖祖元神。',
    origin: '與血光聖祖、車騎恭同出《分元斬屍大法》之一體三分神聖祖，曾遭血光困鎖於鎮魔鎖內，脫困後與車騎恭合擒血光元嬰以報舊怨。',
    asks: { '血光|車騎恭': '血光那老東西妄想獨吞本源？今日看本座與車騎恭如何反制於他！' },
    abilities: [
      { name: '黑甲邪風・撕天捲', kind: 'aoe', mult: 1.85, chance: 0.18, msg: '$N震甲狂嘯，「黑甲邪風・撕天捲」魔風化刃割裂四方！' },
      { name: '風邪破甲拳', kind: 'damage', mult: 2.65, chance: 0.18, msg: '$N一拳轟出，「風邪破甲拳」挾滔天煞風砸向$n的$l！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.3 }],
  },

  // (四) 補齊其餘原著魔界聖祖化身（6 位）
  {
    id: 'w-lingjie-mojie/niepan-huashen',
    room: 'w-lingjie-mojie/nirvana-trial-stage',
    name: '涅槃始祖化身',
    title: '洗靈池伏擊・始祖化身',
    gender: 'male',
    level: 1860,
    flags: ['boss', 'spar', 'main'],
    aliases: ['涅槃化身', 'niepan-huashen'],
    desc: '金袍淡金肌膚、翠綠雙目的涅槃始祖化身矗立試煉台，散發強大梵聖魔息，企圖如洗靈池外那般以重寶驅動強援截殺來者。',
    origin: '魔界三大始祖之首涅槃始祖所煉化身，原著中曾於洗靈池外以參天造化露換取蟹道人三次出手伏擊韓立，不料反被韓立重金收買蟹道人滅殺。',
    asks: { '洗靈池|蟹道人|參天造化露': '哼，當年若非那具黃金傀儡倒戈，本座化身怎會折損？' },
    abilities: [
      { name: '梵聖金身・涅槃拳', kind: 'damage', mult: 2.75, chance: 0.2, msg: '$N金光暴漲，「梵聖金身・涅槃拳」如泰山壓頂轟向$n的$l！' },
      { name: '黑蓮魔焰', kind: 'aoe', mult: 1.9, chance: 0.16, msg: '$N腳踏黑蓮，「黑蓮魔焰」滾滾捲向四周！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.35 }],
  },
  {
    id: 'w-lingjie-mojie/yuanyan-huashen',
    room: 'w-lingjie-mojie/yuanyan-night-fortress',
    name: '元魘始祖化身',
    title: '永夜魔堡・滴血元神化身',
    gender: 'male',
    level: 1845,
    flags: ['boss', 'spar', 'main'],
    aliases: ['元魘化身', 'yuanyan-huashen'],
    desc: '黑袍淡紫雙眸、劍眉直飛鬢角的元魘始祖化身駐守永夜魔堡，體內滴血元神氣息若隱若現，殺氣森冷如霜。',
    origin: '修《夢魘魔功》七大滴血元神秘法之元魘始祖化身，常年鎮守永夜魔堡，即便主元神受創亦能化替補位。',
    asks: { '夢魘魔功|滴血元神': '七大滴血元神在此，殺了我這具化身又何妨？' },
    abilities: [
      { name: '夢魘血咒・噬神', kind: 'damage', mult: 2.72, chance: 0.2, msg: '$N淡紫雙眸一凝，「夢魘血咒・噬神」無形咒力直鑽$n識海！' },
      { name: '永夜血霧', kind: 'aoe', mult: 1.88, chance: 0.16, msg: '$N揮袖灑開「永夜血霧」，漆黑迷瘴吞沒全場！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.35 }],
  },
  {
    id: 'w-lingjie-mojie/baohua-huashen',
    room: 'w-lingjie-mojie/baohua-flower-sea',
    name: '寶花始祖化身',
    title: '智魔戰影・跨界戰鬥化身',
    gender: 'female',
    level: 1850,
    flags: ['boss', 'spar', 'main'],
    aliases: ['寶花戰化身', 'baohua-huashen'],
    desc: '赤足踏花、白裙飄舉之戰鬥化身立於花海之上，氣息雖不及本尊卻依舊銳不可當——當年便是這等化身輕易滅殺了血光三具分身。',
    origin: '寶花始祖潛入靈界討伐仇敵之戰鬥型化身（有別於可雙修結侶之友善分身「寶花分身」），原著中曾一舉滅殺血光三大化身並重創六極。',
    asks: { '血光|六極': '區區血光分身與六極，在吾主幻日落日之下皆不堪一擊。' },
    abilities: [
      { name: '寶花幻日・烈陽絞殺', kind: 'damage', mult: 2.72, chance: 0.2, msg: '$N纖手翻轉，「寶花幻日・烈陽絞殺」化作烈日花影灼燒$n的$l！' },
      { name: '落花靈域', kind: 'aoe', mult: 1.88, chance: 0.16, msg: '$N漫步花海，「落花靈域」飛瓣化刃籠罩四方！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.35 }],
  },
  {
    id: 'w-lingjie-mojie/lanpu-huashen',
    room: 'w-lingjie-mojie/mojie-scout-camp',
    name: '藍瀑聖祖化身',
    title: '六絕青雷陣・藍瀑分身',
    gender: 'female',
    level: 1810,
    flags: ['boss', 'spar', 'main'],
    aliases: ['藍瀑化身', 'lanpu-huashen'],
    desc: '魔界斥候營上空凝結一道寒氣四溢的藍袍女影，正是藍瀑聖祖奉命巡視魔界前線的戰鬥化身。',
    origin: '藍瀑聖祖分出之斥候督戰化身，協同六極化身布設六絕青雷大陣以封鎖寶花退路。',
    asks: { '寶花|六極': '六絕青雷陣已成，只待獵物自投羅網。' },
    abilities: [
      { name: '藍瀑寒霧', kind: 'aoe', mult: 1.82, chance: 0.18, msg: '$N袖口寒潮湧動，「藍瀑寒霧」凍結四周地面！' },
      { name: '青雷凝箭', kind: 'damage', mult: 2.55, chance: 0.18, msg: '$N抬指凝雷，「青雷凝箭」如寒星射向$n的$l！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.3 }],
  },
  {
    id: 'w-lingjie-mojie/tianqi-huashen',
    room: 'w-lingjie-mojie/majie-xueran-blood-camp',
    name: '天泣聖祖化身',
    title: '魔軍督戰・天泣分身',
    gender: 'male',
    level: 1815,
    flags: ['boss', 'spar', 'main'],
    aliases: ['天泣化身', 'tianqi-huashen'],
    desc: '身披青色魔甲的彪悍將影矗立血燃魔軍前哨之中，冷漠無情地督導魔族攻伐靈界，正是天泣聖祖凝練的督戰化身。',
    origin: '天泣聖祖隨魔軍入侵靈界時所遣前鋒督戰化身，以忘情之姿催動泣血魔光摧毀靈界防線。',
    asks: { '魔劫|血燃': '既入戰陣，生死早已置之度外，泣血攻伐便是。' },
    abilities: [
      { name: '泣血督戰光', kind: 'aoe', mult: 1.82, chance: 0.18, msg: '$N魔甲亮起血紋，「泣血督戰光」逼退四周靈軍！' },
      { name: '青甲斷嶽', kind: 'damage', mult: 2.58, chance: 0.18, msg: '$N飛身突襲，「青甲斷嶽」重拳轟擊$n胸腹！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.3 }],
  },
  {
    id: 'w-lingjie-mojie/tuntian-huashen',
    room: 'w-lingjie-mojie/majie-allied-wall',
    name: '吞天聖祖化身',
    title: '聯軍城牆・吞天督軍化身',
    gender: 'male',
    level: 1825,
    flags: ['boss', 'spar', 'main'],
    aliases: ['吞天化身', 'tuntian-huashen'],
    desc: '皂袍白髮、雙手奇長過膝的老者立於聯軍主城牆外，巨掌一揮便令天光黯淡，乃是吞天聖祖試探靈界聯軍防線的強大化身。',
    origin: '魔界吞天聖祖於魔劫戰場投下之先鋒化身，專司衝擊人妖聯軍主城牆與牽制各族大長老。',
    asks: { '木族|聯軍': '木族屏障將破，聯軍城牆又豈能擋得住本座一掌？' },
    abilities: [
      { name: '吞天魔掌・遮日', kind: 'aoe', mult: 1.86, chance: 0.2, msg: '$N長臂揮落，「吞天魔掌・遮日」黑掌覆蓋城頭橫掃四周！' },
      { name: '長臂噬靈抓', kind: 'damage', mult: 2.6, chance: 0.18, msg: '$N長臂暴漲抓來，「長臂噬靈抓」直扣$n氣海要害！' },
    ],
    drops: [{ item: 'common/dujie-dan', chance: 0.3 }],
  },
];

export const V158_NPCS = Object.freeze(NPC_SPECS.map((s) => Object.freeze({ ...s })));

function buildNpcProto(spec) {
  const [zone, key] = spec.id.split('/');
  const lv = spec.level;
  return {
    id: spec.id,
    key,
    zone,
    kind: 'npc',
    name: spec.name,
    title: spec.title,
    ids: [...new Set([spec.name, key, ...(spec.aliases || [])])],
    gender: spec.gender || 'male',
    level: lv,
    flags: [...new Set(spec.flags || [])],
    skills: {
      force: lv,
      spells: lv,
      dodge: lv,
      parry: lv,
      unarmed: lv,
      literate: Math.min(lv, 150),
    },
    enable: {},
    abilities: spec.abilities.map((ab) => ({ ...ab })),
    attackMsgs: [
      '$N周身魔元湧動，一掌挾毀天威勢轟向$n的$l！',
      '$N冷哼一聲，指訣連彈，數道靈光直襲$n的$l！',
      '$N身形驟掠而起，悍然一擊壓向$n的$l！',
    ],
    parryMsgs: [
      '$n周身護體魔光一閃，從容震開了$N的來招。',
      '$n衣袍輕拂，化去$N凌厲攻勢於無形。',
    ],
    drops: (spec.drops || []).map((d) => ({ ...d })),
    desc: spec.desc,
    ask: {
      '來歷|身分|身份|是誰': spec.origin,
      ...(spec.asks || {}),
    },
    _lingjie: true,
    _v158: true,
  };
}

function addDropIfMissing(proto, itemId, chance) {
  if (!proto) return;
  proto.drops = Array.isArray(proto.drops) ? proto.drops : [];
  if (!proto.drops.some((d) => (typeof d === 'string' ? d : d?.item) === itemId)) {
    proto.drops.push({ item: itemId, chance });
  }
}

function addShopStock(proto, itemId) {
  if (!proto?.shop) return;
  proto.shop.sells = Array.isArray(proto.shop.sells) ? proto.shop.sells : [];
  if (!proto.shop.sells.includes(itemId)) proto.shop.sells.push(itemId);
}

export function applyV158MojieBaohua(w) {
  if (!w?.rooms || w._v158Applied) return { skipped: true };
  w._v158Applied = true;

  let itemsAdded = 0;
  for (const item of V158_ITEMS) {
    if (!w.protos.has(item.id)) {
      w.protos.set(item.id, { ...item, ids: [...item.ids] });
      itemsAdded++;
    }
  }

  let npcsAdded = 0;
  for (const spec of NPC_SPECS) {
    const room = w.rooms.get(spec.room);
    if (!room) throw new Error(`v158: 目標房間不存在：${spec.room}（${spec.id}）`);
    const isSafe = room.flags instanceof Set ? room.flags.has('safe') : Array.isArray(room.flags) && room.flags.includes('safe');
    if (spec.flags.includes('boss') && isSafe) {
      throw new Error(`v158: Boss 不可放入 safe 房：${spec.room}（${spec.id}）`);
    }
    const proto = buildNpcProto(spec);
    w.protos.set(spec.id, proto);
    room.spawns = Array.isArray(room.spawns) ? room.spawns : [];
    const key = spec.id.split('/')[1];
    if (!room.spawns.some((sp) => (typeof sp === 'string' ? sp : (sp.id || `${room.zone}/${sp.npc}`)) === spec.id)) {
      room.spawns.push({ kind: 'npc', id: spec.id, npc: key, max: 1 });
    }
    const live = w.clone(spec.id);
    if (live) {
      live.home = room.id;
      live.moveTo(room);
    }
    npcsAdded++;
  }

  // 商店與掉落補強：《涅磐聖靈大法》玉簡＋寶花始祖五大新秘笈
  addShopStock(w.protos.get('w-lingjie-tianyuan/auction-master'), 'w-lingjie-tianyuan/niepan-shengling-dafa-yujian');
  addShopStock(w.protos.get('w-lingjie-tianyuan/baizao-armory-keeper'), 'w-lingjie-tianyuan/niepan-shengling-dafa-yujian');
  addDropIfMissing(w.protos.get('w-lingjie-mojie/niepan-shizu'), 'w-lingjie-tianyuan/niepan-shengling-dafa-yujian', 0.45);
  addDropIfMissing(w.protos.get('w-lingjie-tianyuan/lj-yejia-lj-master'), 'w-lingjie-tianyuan/niepan-shengling-dafa-yujian', 0.45);

  const baohua = w.protos.get('w-lingjie-mojie/baohua-shizu');
  for (const artId of ['baohua-huanri-dafa', 'baohua-luori-zhenyan', 'baohua-lianhua-zhi', 'baohua-yixing-huanyue', 'baohua-xuantian-lingyu']) {
    addDropIfMissing(baohua, `w-lingjie-art/${artId}-manual`, 0.6);
  }

  // 既有 NPC 對話補強
  const yeying = w.protos.get('w-lingjie-tianyuan/yeying');
  if (yeying?.ask) {
    yeying.ask['涅磐聖靈大法|涅槃聖靈大法|天鳳真血'] = '《涅磐聖靈大法》乃我葉家天鳳真血雙修秘術，須達化神期（L987+）或與我結為道侶後方可相託（ask 葉穎 about 涅磐聖靈大法）。';
  }
  const yu = w.protos.get('w-lingjie-leiming/yu-dianzhu');
  if (yu?.ask) {
    yu.ask['雷獸|五光孔雀|冥河|偽大乘'] = '嘿，冥河深處另有本座借真仙界秘術融合聖階雷獸之最強法身，閣下若有膽量，便到冥河陰島一見高下。';
  }
  const bloodSage = w.protos.get('w-lingjie-mojie/blood-light-sage');
  if (bloodSage?.ask) {
    bloodSage.ask['分元斬屍大法|車騎恭|風邪'] = '本座昔年施展《分元斬屍大法》一分為三，車騎恭與風邪皆出自同一元神，卻敢背主反噬！';
  }

  return { itemsAdded, npcsAdded };
}
