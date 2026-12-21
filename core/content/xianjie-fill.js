// v124 仙界板塊內容填充：四個空板塊（黑風海域／冥寒仙府／積鱗空境／北冥虛空）與稀疏板塊的
// 常規練功怪（非 Boss）、商店／客棧掌櫃、引路人與仙界專屬掉落。所有 spec 由 xianjie-world.js 的
// buildFillNpc 轉為完整 NPC 原型（技能、仙階功法、abilities、攻擊訊息、仙界武器與 desc）。
// 僅使用既有仙界物品／無常盟清冊原型 id，不新增物品。

const SHOP_LOW = [
  'xian/qingzhufengyun-jian', 'xian/xiaobeidou-yugjian', 'xian/langxian-yunshi',
  'xian/wc-pill-peiyuan-dan', 'xian/wc-pill-juxing-yaoyu', 'xian/wc-pet-dijie-huosui', 'xian/wc-pet-shijin-xianjin',
];
const SHOP_MID = [
  ...SHOP_LOW, 'xian/zhenyan-hualun-yugjian', 'xian/taiyi-yuxian-dan', 'xian/wc-pill-jinhun-dan',
  'xian/wc-pill-susha-dan', 'xian/wc-manual-lianshen-4', 'xian/wc-pet-huodansha', 'xian/pingyaozi-danlu',
];
const SHOP_HIGH = [
  ...SHOP_MID, 'xian/yingang-liekong-ren', 'xian/liuyun-zidian-jian', 'xian/jinyuan-fenguang-jian',
  'xian/tiansha-zhenyugong-taben', 'xian/yingang-kongjian-yugjian', 'xian/liudao-lunhui-yugjian',
  'xian/wc-manual-xuansha-mingling', 'xian/wc-mat-xuanzhi-jingshi',
];
const SHOP_TOP = [
  ...SHOP_HIGH, 'xian/dongyi-shenmu-zhang', 'xian/shikongjie-zhanji', 'xian/xuantian-gourd',
  'xian/jiuwei-huanyue-jing', 'xian/wusheng-minghan-ling', 'xian/zhenyu-xuansha-bei',
];
export const XIANJIE_SHOP_TIERS = Object.freeze({ low: SHOP_LOW, mid: SHOP_MID, high: SHOP_HIGH, top: SHOP_TOP });

const DROP_LOW = ['xian/wc-pill-peiyuan-dan', 'xian/wc-pet-dijie-huosui', 'xian/wc-pet-shijin-xianjin'];
const DROP_MID = ['xian/wc-pill-jinhun-dan', 'xian/wc-pet-huodansha', 'xian/wc-mat-zhongshui-leizhu'];
const DROP_HIGH = ['xian/wc-pill-susha-dan', 'xian/wc-manual-xuansha-mingling', 'xian/wc-mat-xuanzhi-jingshi'];
const DROP_TOP = ['xian/wc-pill-tianqing-dan', 'xian/wc-manual-lianshen-4', 'xian/wc-manual-daxing-wuxing-can'];

const N = (key, room, name, title, level, opts = {}) => ({ key, room, name, title, level, ...opts });

export const XIANJIE_FILL_NPCS = Object.freeze({
  // ── 靈寰界與飛昇殘域（18 房；補齊新舊房 NPC、商店、客棧與練功獸）────────────
  'w-xianjie-linghuan': [
    N('linghuan-herb-steward', 'qinghu-herb-shop', '青狐丹草鋪掌櫃', '青狐島丹草鋪掌櫃', 2060, {
      flags: ['shopkeeper', 'guide'], shop: SHOP_LOW,
      desc: '青狐島丹草鋪掌櫃守著滿架仙草玉簡，落難修士初入仙界多來此補給丹藥與基礎仙劍。',
      ask: { 丹草: '真仙初期先備培元仙丹與聚星藥浴粉，再購一柄青竹蜂雲劍護身。' },
    }),
    N('linghuan-harbor-innkeeper', 'guyun-harbor-inn', '古雲海港客棧掌櫃', '古雲海港客棧掌櫃', 2050, {
      flags: ['innkeeper', 'guide'], shop: SHOP_LOW,
      desc: '古雲海港客棧掌櫃迎來送往，對跨海傳送陣與黑風海域航道消息最是靈通。',
      ask: { 海港: '由古雲海港可搭船往黑風群島，飛昇台則在靈寰界西側的落魄山谷外。' },
    }),
    N('fushan-innkeeper', 'fushan-inn', '浮山城高升客棧掌櫃', '浮山城高升客棧掌櫃', 2040, {
      flags: ['innkeeper'], shop: SHOP_LOW,
      desc: '浮山城高升客棧掌櫃算盤打得飛快，客棧大堂人聲鼎沸，暗窖卻藏著無常盟的耳目。',
    }),
    N('guyun-market-steward', 'guyun-plain-market', '古雲坊市掌櫃', '古雲平原坊市掌櫃', 2070, {
      flags: ['shopkeeper'], shop: SHOP_LOW,
      desc: '古雲平原坊市掌櫃在攤棚間穿梭議價，仙界低階仙材與玉簡皆可於此換取仙元石。',
    }),
    N('linghuan-beast-wolf', 'linghuan-beast-ridge', '靈寰霜狼', '靈寰獸嶺霜狼', 2050, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_LOW,
      desc: '靈寰獸嶺常見的霜狼，毛皮凝霜、成群游走於山脊，是初入仙界真仙的練功對象。',
    }),
    N('linghuan-road-bandit', 'luopo-old-road', '落魄古道散修', '落魄古道劫修', 2060, {
      cat: 'spells', flags: ['mob'], drops: DROP_LOW,
      desc: '盤踞落魄古道的散修劫匪，專挑初入仙界、尚未站穩腳跟的真仙下手。',
    }),
    N('lengyan-yard-disciple', 'lengyan-outer-yard', '冷焰宗外門弟子', '冷焰宗外門弟子', 2080, {
      cat: 'unarmed', art: 'beidou-suixing-quan', flags: ['guide', 'mob'], drops: DROP_LOW,
      desc: '冷焰宗外門弟子在院中苦修《小北斗星元功》體術，見來客便熱心指點玄竅修煉。',
      ask: { 冷焰宗: '宗主冷焰老祖在靜室閉關，外門弟子可先練小北斗星元功開啟玄竅。' },
    }),
    N('lengyan-arena-disciple', 'lengyan-arena', '冷焰宗演武弟子', '星元演武場陪練', 2090, {
      cat: 'sword', flags: ['mob'], drops: DROP_LOW,
      desc: '星元演武場上的冷焰宗弟子，劍勢沉穩，常與同門切磋星元劍術。',
    }),
    N('guyun-road-beast', 'guyun-mountain-road', '古雲山魈', '古雲山道山魈', 2070, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_LOW,
      desc: '古雲山道兩旁密林中的山魈，力大無窮卻懼怕星元真火。',
    }),
    N('qinghu-spring-tortoise', 'qinghu-spring-cave', '青狐靈泉龜', '青狐靈泉老龜', 2100, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_LOW,
      desc: '青狐島靈泉洞中的老龜，吸納靈泉之氣百年，甲殼堅硬如仙甲。',
    }),
    N('qinghu-pier-guide', 'qinghu-island-pier', '青狐島引路修士', '青狐島渡口引路人', 2060, {
      flags: ['guide'], desc: '青狐島渡口的老練修士，熟知靈寰界各處傳送陣與狐三一族的規矩。',
      ask: { 靈寰界: '青狐島往北是古雲大陸，往東傳送可至北寒仙域；黑風海域另有航道。' },
    }),
  ],

  // ── 北寒仙域內陸（32 房；補 11 新房 NPC 與既有稀疏點）──────────────────────
  'w-xianjie-beihan': [
    N('zhulong-yard-disciple', 'zhulong-outer-yard', '燭龍道外門弟子', '燭龍道外門弟子', 2140, {
      flags: ['guide', 'mob'], drops: DROP_LOW,
      desc: '燭龍道外門弟子在院中背誦《真言化輪經》入門篇，對往來修士指點北寒局勢。',
      ask: { 燭龍道: '道主百里炎在道主峰，副道主呼言、雲霓、熊山各據一閣；外門弟子先修真言化輪經。' },
    }),
    N('zhulong-pill-steward', 'zhulong-pill-pavilion', '燭龍道丹閣掌櫃', '燭龍道丹閣掌櫃', 2300, {
      flags: ['shopkeeper'], shop: SHOP_MID, art: 'zhenyan-hualun-jing',
      desc: '燭龍道丹閣掌櫃掌管宗門丹房，貨架上高階丹藥與功法玉簡整齊排列。',
    }),
    N('zhulong-innkeeper', 'zhulong-inn', '燭龍道迎賓客棧掌櫃', '燭龍道迎賓客棧掌櫃', 2120, {
      flags: ['innkeeper'], shop: SHOP_LOW,
      desc: '燭龍道山門外的迎賓客棧掌櫃迎候各方來客，客房後窗正對北寒雪原。',
    }),
    N('cangliu-outer-guard', 'cangliu-outer-hall', '蒼流宮外殿守衛', '蒼流宮外殿守衛', 2360, {
      flags: ['mob'], drops: DROP_LOW, art: 'minghan-xuanbing-jue',
      desc: '蒼流宮外殿守衛周身寒意流轉，正仔細盤查往來北寒四宗修士。',
    }),
    N('cangliu-ice-spirit', 'cangliu-ice-spring', '蒼流冰泉靈獸', '蒼流冰泉寒魄獸', 2320, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_MID,
      desc: '蒼流冰泉中孕育的寒魄靈獸，喜寒水之氣，時而浮出泉面吸納月華。',
    }),
    N('fuling-court-disciple', 'fuling-outer-court', '伏凌宗外庭弟子', '伏凌宗外庭弟子', 2320, {
      cat: 'sword', flags: ['mob'], drops: DROP_LOW, art: 'fuling-xuansha-jianjue',
      desc: '伏凌宗外庭弟子修習玄煞劍意，劍氣中帶著九幽寒鎖之氣。',
    }),
    N('fuling-innkeeper', 'fuling-inn', '伏凌山門客棧掌櫃', '伏凌山門客棧掌櫃', 2200, {
      flags: ['innkeeper'], shop: SHOP_LOW,
      desc: '伏凌宗山門外的客棧掌櫃笑臉迎人，暗地裡卻替伏凌宗留意可疑來客。',
    }),
    N('beihan-gate-guard', 'beihan-palace-gate', '北寒仙宮宮門衛', '北寒仙宮宮門侍衛', 2400, {
      flags: ['mob'], drops: DROP_MID, art: 'minghan-xuanbing-jue',
      desc: '北寒仙宮宮門侍衛身披冰羽甲，宮主蕭晉寒有令：無令牌者不得擅入仙宮。',
    }),
    N('beihan-snow-wolf', 'beihan-snow-forest', '北寒雪林冰狼', '北寒雪林冰狼', 2280, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_LOW,
      desc: '北寒雪林中的冰狼群，毛色如雪、行動悄無聲息，真仙境修士常結伴獵之。',
    }),
    N('shutian-auction-steward', 'shutian-underground-market', '蜀天聖將拍賣掌櫃', '蜀天聖將地下拍賣掌櫃', 2350, {
      flags: ['shopkeeper', 'guide'], shop: SHOP_MID,
      desc: '蜀天聖將地下拍賣與交換會的掌櫃，專營道丹主材、玄竅藥浴與仙階傀儡核的暗市交易。',
      ask: { 蜀天聖將: '道丹主材萬輪果、血晶藕與玄竅藥浴皆在地下拍賣流轉；面具客交易不問真名。' },
    }),
    N('beihan-ice-scorpion', 'beihan-ice-plain', '北寒冰原冰蠍', '北寒冰原冰蠍', 2380, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_MID,
      desc: '北寒冰原上的冰蠍，尾針蘊極寒之毒，潛伏雪下突襲獵物。',
    }),
    N('snowfield-yeti', 'beihan-snowfield', '北寒雪原雪傀', '北寒雪原遺棄雪傀', 2360, {
      flags: ['mob'], drops: DROP_MID,
      desc: '雪原中半埋的殘破雪傀，靈核未滅便會循生人氣息起身攻擊。',
    }),
    N('xuanbing-pool-serpent', 'xuanbing-pool', '玄冰重水蛟', '玄冰重水蛟', 2420, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_MID,
      desc: '玄冰重水潭底潛修的重水蛟，蛟身冰鱗厚重，吞吐重水寒氣。',
    }),
    N('sanshiliu-sword-puppet', 'sanshiliu-sword-terrace', '三十六劍淬劍傀', '三十六劍淬劍台劍傀', 2450, {
      cat: 'sword', flags: ['mob'], drops: DROP_MID, art: 'zhongshui-zhenlun-jianzhen',
      desc: '淬劍台上演練三十六劍的劍傀，劍勢如輪，供燭龍道弟子試劍。',
    }),
    N('fuling-ambush-killer', 'fuling-ambush-passage', '伏凌截殺死士', '伏凌截殺暗道死士', 2450, {
      cat: 'blade', flags: ['mob'], drops: DROP_MID, art: 'fuling-xuansha-jianjue',
      desc: '伏凌宗埋伏在暗道中的死士，玄煞劍氣凝而不發，只待獵物踏入埋伏圈。',
    }),
  ],

  // ── 黑風海域・群島暗市（22 房；搬入舊紅月島／冰極島／聖傀外島，補常規海獸與掌櫃）──
  'w-xianjie-heifeng': [
    N('wumeng-temple-priest', 'wumeng-temple', '烏蒙祖神殿祭司', '烏蒙島祖神殿祭司', 2160, {
      flags: ['guide'], desc: '烏蒙島祖神殿祭司守著島上祖靈神位，替來客講述黑風海域與無常盟面具的淵源。',
      ask: { 無常盟: '初得無常盟面具者，可於黑風群島開始接取暗網任務；面具代號不可輕洩。' },
    }),
    N('wumeng-road-beast', 'wumeng-island-road', '烏蒙島道鱗獸', '烏蒙島山道海獸', 2150, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_LOW,
      desc: '盤踞烏蒙島山道的兩棲海獸，雖離海不遠卻兇猛異常。',
    }),
    N('heifengdao-innkeeper', 'heifengdao-inn', '黑風島避風客棧掌櫃', '黑風島避風客棧掌櫃', 2180, {
      flags: ['innkeeper'], shop: SHOP_LOW,
      desc: '黑風島避風客棧掌櫃見慣各方海客，客房雖簡陋卻備有仙茶與修補仙劍的材料。',
    }),
    N('heifengdao-auction-crier', 'heifengdao-auction-isle', '黑風島拍賣師', '黑風島大拍賣會拍賣師', 2300, {
      flags: ['shopkeeper', 'guide'], shop: SHOP_MID,
      desc: '黑風島大拍賣會的拍賣師嗓音洪亮，重水雷珠與跨大陸傳送陣材皆由他落槌。',
      ask: { 拍賣會: '大拍賣會以仙元石競拍，雷系法寶重水雷珠與時間功法線索向來抢手。' },
    }),
    N('heifengdao-smuggler', 'heifengdao-smuggler-alley', '黑風島走私販', '黑風島走私暗巷販子', 2220, {
      flags: ['shopkeeper'], shop: SHOP_LOW,
      desc: '走私暗巷裡的販子把仙材藏進魚乾簍中，見人先問面具代號再談價。',
    }),
    N('heifeng-reef-market-steward', 'heifeng-reef-market', '黑風礁坊市掌櫃', '黑風礁坊市掌櫃', 2240, {
      flags: ['shopkeeper'], shop: SHOP_MID,
      desc: '黑風礁坊市的掌櫃在半沉礁樓中擺攤，真仙修士修補飛劍、補給丹藥皆來此處。',
    }),
    N('heifeng-cliff-smuggler', 'heifeng-cliff', '黑風海崖海匪', '黑風海崖劫修', 2200, {
      cat: 'blade', flags: ['mob'], drops: DROP_LOW, art: 'wuchang-niying-bu',
      desc: '黑風海崖埋伏的海匪劫修，專劫落單的無常盟低階面具客。',
    }),
    N('heifeng-west-pirate', 'heifeng-west-route', '黑風西航道劫修', '黑風海域西航道劫修', 2220, {
      cat: 'spells', flags: ['mob'], drops: DROP_LOW,
      desc: '盤踞西航道的劫修以迷霧陣法攔船，劫掠往來黑風群島的仙舟。',
    }),
    N('bingji-isle-snow-spirit', 'bingji-isle', '冰極島寒魄靈獸', '冰極島寒魄靈獸', 2300, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_MID,
      desc: '冰極島外圍浮冰上的寒魄靈獸，吐息成霜，是歷練冰系法術的活靶。',
    }),
    N('leibao-route-beast', 'leibao-sea-route', '雷暴海雷鰭獸', '雷暴海洋雷鰭獸', 2320, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_MID, art: 'beidou-suixing-quan',
      desc: '雷暴海洋中追逐雷雲的雷鰭獸，背鰭蓄雷，遇船便躍水撲擊。',
    }),
    N('fangpan-post-guard', 'fangpan-post', '方磐哨站伏凌守衛', '方磐哨站伏凌守衛', 2360, {
      cat: 'sword', flags: ['mob'], drops: DROP_MID, art: 'fuling-xuansha-jianjue',
      desc: '方磐設於海上的哨站守衛，監視黑風海域往來仙舟與無常盟動向。',
    }),
  ],

  // ── 冥寒仙府與深淵底層（24 房；搬入舊冥寒建築，補常規冰魄傀儡與丹閣掌櫃）──────
  'w-xianjie-minghan': [
    N('minghan-gate-guard', 'minghan-xianfu-gate', '冥寒仙府守門傀', '冥寒仙府正門守門傀', 2500, {
      flags: ['mob'], drops: DROP_MID, art: 'minghan-xuanbing-jue',
      desc: '冥寒仙府正門的守門傀儡，傀身覆滿玄冰，唯有持令者可安然通行。',
    }),
    N('minghan-pill-steward', 'minghan-pill-pavilion', '冥寒丹閣掌櫃', '冥寒丹閣掌櫃', 2550, {
      flags: ['shopkeeper', 'guide'], shop: SHOP_HIGH, art: 'minghan-xuanbing-jue',
      desc: '冥寒仙府丹閣掌櫃守著仙君遺留丹爐，高階丹藥與功法玉簡陳列於寒玉架上。',
      ask: { 冥寒丹閣: '玄冰重水與歲月神燈皆在府深處；丹閣備有太乙丹與功法玉簡，可用仙元石換取。' },
    }),
    N('minghan-sword-puppet', 'minghan-sword-hall', '冥寒劍閣守劍傀', '冥寒劍閣守劍傀', 2540, {
      cat: 'sword', flags: ['mob'], drops: DROP_MID, art: 'fuling-xuansha-jianjue',
      desc: '冥寒劍閣中守護劍架的劍傀，劍招古樸，寒意順著劍鋒直逼經脈。',
    }),
    N('minghan-moon-spirit', 'minghan-moon-pool', '映月潭冰靈', '冥寒映月潭冰靈', 2520, {
      cat: 'spells', flags: ['mob'], drops: DROP_MID, art: 'minghan-xuanbing-jue',
      desc: '映月潭水凝成的冰靈，月華一照便化出無數冰刃。',
    }),
    N('minghan-ice-beast', 'minghan-rime-icefield', '歲月冰原寒魄獸', '冥寒歲月冰原寒魄獸', 2480, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_MID,
      desc: '冥寒歲月冰原上的寒魄獸，足跡過處冰霧凝霜，是採集玄冰材料的常見對手。',
    }),
    N('minghan-crystal-beast', 'minghan-ice-crystal-forest', '冰晶林晶獸', '冥寒冰晶林晶獸', 2560, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_MID,
      desc: '冰晶林深處的晶獸，甲殼由萬年玄冰結成，擊碎後可拾冰晶碎片。',
    }),
    N('minghan-frozen-wraith', 'minghan-frozen-river', '凍河冰鬼', '冥寒凍河冰鬼', 2580, {
      cat: 'spells', flags: ['mob'], drops: DROP_MID, art: 'jiuyou-yinsha-zhang',
      desc: '凍河冰層下的冰鬼，怨氣凝成寒霧，專拖生人沉入冰河。',
    }),
    N('minghan-garden-fairy', 'minghan-snow-lotus-garden', '雪蓮園守園仙子', '冥寒雪蓮園守園仙子', 2600, {
      gender: 'female', flags: ['guide'], art: 'minghan-xuanbing-jue',
      desc: '守護冥寒雪蓮園的女修，清冷寡言，只與採蓮煉丹者多說幾句。',
      ask: { 雪蓮: '雪蓮園靈氣最盛，採蓮須待月圓；園外魂燈長廊通往歲月大陣。' },
    }),
    N('minghan-outer-steward', 'minghan-outer-hall', '冥寒外殿執事', '冥寒仙府外殿執事', 2520, {
      flags: ['shopkeeper', 'guide'], shop: SHOP_MID,
      desc: '冥寒仙府外殿執事替仙君舊部打理外殿雜務，兼售基礎仙材與丹藥。',
      ask: { 冥寒仙府: '外殿往東是寒髓冰廊，往深處可至無生道人本殿與太乙灰仙封印窟。' },
    }),
    N('minghan-lake-keeper', 'minghan-ice-lake-gate', '冥寒冰湖守湖人', '冥寒冰湖守湖人', 2540, {
      flags: ['guide'], desc: '看守冥寒冰湖入口的老修士，知曉冰湖下暗流直通深淵上層。',
      ask: { 冰湖: '冰湖入口連著冥寒仙府外殿；無令者入湖，寒氣便會凍住經脈。' },
    }),
    N('minghan-soul-lantern-spirit', 'minghan-soul-lantern-corridor', '魂燈廊燈靈', '冥寒魂燈長廊燈靈', 2620, {
      cat: 'spells', flags: ['mob'], drops: DROP_MID, art: 'duanshi-liuhuo-ji',
      desc: '魂燈長廊中寄於燈焰的魂靈，忽明忽滅間吞吐幽火。',
    }),
    N('minghan-vault-guardian', 'minghan-ancient-ice-vault', '古冰庫守庫傀', '冥寒古冰庫守庫傀', 2680, {
      flags: ['mob'], drops: DROP_HIGH, art: 'minghan-xuanbing-jue',
      desc: '守護冥寒古冰庫的重傀，傀核深藏冰層，尋常真仙難傷分毫。',
    }),
    N('minghan-toad-beast', 'minghan-golden-toad-cave', '金蟾洞金蟾', '冥寒金蟾洞金蟾', 2620, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_MID,
      desc: '金蟾洞中吸納寒金之氣的金蟾，舌吐寒芒，最喜吞食仙金。',
    }),
  ],

  // ── 積鱗空境（20 房；原 0 NPC，補常規傀兵／妖獸、飛舟與礦谷掌櫃）────────────
  'w-xianjie-jilin': [
    N('jilin-gate-guard', 'jilin-gate', '積鱗空門守衛', '積鱗空門守衛傀儡', 2700, {
      flags: ['mob'], drops: DROP_MID, art: 'xuansha-potian-zhua',
      desc: '積鱗空門兩側的守衛傀儡，金鐵之軀在空間裂隙微光下泛著冷芒。',
    }),
    N('jilin-border-warden', 'jilin-border', '積鱗邊關守將', '積鱗空境邊關守將', 2740, {
      flags: ['guide'], art: 'tiansha-zhenyugong',
      desc: '積鱗空境邊關守將鎮守裂隙，對玄城與傀城兩大勢力形勢瞭若指掌。',
      ask: { 積鱗空境: '空境內玄城與傀城互斥選邊；星隼飛舟碼頭可搭舟往黑霧深淵。' },
    }),
    N('jilin-smoke-beast', 'jilin-smoke-sea', '積鱗黑霧海獸', '積鱗黑霧海獸', 2720, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_MID,
      desc: '潛游於黑霧海中的巨獸，霧氣遮目，只聞其聲不見其形。',
    }),
    N('jilin-bone-wraith', 'jilin-bone-wasteland', '積鱗骨原遊魂', '積鱗骨原遊魂', 2760, {
      cat: 'spells', flags: ['mob'], drops: DROP_MID, art: 'jiuyou-yinsha-zhang',
      desc: '骨原上不散的遊魂，循生人陽氣聚攏，寒氣逼人。',
    }),
    N('jilin-battlefield-wraith', 'jilin-ancient-battlefield', '古戰場殘魂', '積鱗古戰場殘魂', 2800, {
      cat: 'spells', flags: ['mob'], drops: DROP_MID, art: 'lunhui-niguang-zhan',
      desc: '古戰場殘存的戰魂，仍披殘甲、持斷兵，於原地重演生前最後一戰。',
    }),
    N('jilin-kuicheng-soldier', 'jilin-kuicheng-outer', '傀城外垣傀兵', '傀城外垣傀兵', 2780, {
      flags: ['mob'], drops: DROP_MID, art: 'wankui-yushen-jue',
      desc: '傀城外垣巡守的傀兵，傀核中樞與傀城地脈相連。',
    }),
    N('jilin-xuancheng-soldier', 'jilin-xuancheng-outer', '玄城外垣玄煞衛', '玄城外垣玄煞衛', 2780, {
      flags: ['mob'], drops: DROP_MID, art: 'xuancheng-xuesha-dun',
      desc: '玄城外垣的玄煞衛，體表玄煞如甲，見傀城細作便圍攻而上。',
    }),
    N('jilin-jade-spirit', 'jilin-jade-pool', '積鱗玉池玉靈', '積鱗玉池玉靈', 2760, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_MID,
      desc: '玉池靈氣凝成的玉靈，通體溫潤，受驚即化入池水。',
    }),
    N('jilin-thunder-beast', 'jilin-thunder-ridge', '積鱗雷嶺雷獸', '積鱗雷嶺雷獸', 2820, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_HIGH, art: 'beidou-suixing-quan',
      desc: '雷嶺之上逐雷而居的雷獸，全身鬃毛噼啪作響。',
    }),
    N('jilin-ship-steward', 'jilin-star-ship-dock', '星隼飛舟掌櫃', '星隼飛舟碼頭掌櫃', 2800, {
      flags: ['shopkeeper', 'guide'], shop: SHOP_HIGH,
      desc: '星隼飛舟碼頭掌櫃打理空境商路，售賣高階仙材、仙劍與功法玉簡。',
      ask: { 星隼飛舟: '星隼飛舟可穿越黑霧深淵；船票以仙元石計，空境礦谷另設補給攤。' },
    }),
    N('jilin-mineral-steward', 'jilin-mineral-valley', '積鱗礦谷掌櫃', '積鱗礦谷掌櫃', 2740, {
      flags: ['shopkeeper'], shop: SHOP_MID,
      desc: '積鱗礦谷掌櫃收購玄煞晶脈礦石，也替過往修士備齊丹藥與修補材料。',
    }),
    N('jilin-ice-beast', 'jilin-ice-field', '積鱗冰原冰獸', '積鱗冰原冰獸', 2800, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_MID,
      desc: '空境冰原上的冰獸，成群遷徙時連地面陣紋也凍裂。',
    }),
    N('jilin-ancient-cave-keeper', 'jilin-ancient-cave', '積鱗古洞守洞人', '積鱗古洞守洞人', 2840, {
      flags: ['guide'], desc: '枯守積鱗古洞的老修士，替來者說明洞中陣法與空境舊事。',
      ask: { 古洞: '古洞深處連著大墟裂谷；入洞前先備避煞丹藥，否則煞氣蝕體。' },
    }),
    N('jilin-demon-suppress-guard', 'jilin-demon-suppress-tower', '鎮魔塔守塔傀', '積鱗鎮魔塔守塔傀', 2860, {
      flags: ['mob'], drops: DROP_HIGH,
      desc: '鎮魔塔各層守塔傀儡，塔中煞氣越濃，傀身攻勢越發凌厲。',
    }),
    N('jilin-crack-guardian', 'jilin-crack-hall', '裂隙殿守殿傀', '積鱗裂隙殿守殿傀', 2880, {
      flags: ['mob'], drops: DROP_HIGH, art: 'yingang-kongjian-jue',
      desc: '裂隙殿中守護空間節點的傀儡，周身空間褶皺扭曲刀光。',
    }),
    N('tiansha-stele-spirit', 'tiansha-stele-forest', '天煞碑林碑靈', '天煞鎮獄碑林碑靈', 2820, {
      cat: 'spells', flags: ['mob'], drops: DROP_HIGH, art: 'tiansha-zhenyugong',
      desc: '鎮獄碑林中碑文所化之靈，煞氣化形，守護碑上《天煞鎮獄功》殘文。',
    }),
    N('daxu-rift-beast', 'daxu-rift-entrance', '大墟裂谷影獸', '大墟裂谷影獸', 2840, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_HIGH,
      desc: '自大墟裂縫滲出的影獸，形如影墨，懼強光與雷法。',
    }),
    // v125：積鱗空境三處深處守關 Boss（L3000+、boss/main、專屬攻擊訊息與仙界掉落）。
    N('jilin-ancient-cave-boss', 'jilin-ancient-cave', '古洞玄煞傀王', '積鱗古洞・玄煞傀王（太乙初期）', 3020, {
      flags: ['boss', 'main'], cat: 'unarmed', arts: ['xuansha-potian-zhua', 'xuancheng-xuesha-dun'],
      drops: [
        { item: 'xian/wc-manual-xuansha-mingling', chance: 0.5 },
        { item: 'xian/wc-mat-xuantie-xiankui-he', chance: 0.4 },
        { item: 'xian/wc-pill-jinhun-dan', chance: 0.3 },
      ],
      desc: '積鱗古洞最深處的玄煞傀王，傀身以玄煞晶脈淬成、裂紋間流轉幽黑煞光；牠守著古洞通往大墟裂谷的陣眼，一拳可裂金石，是空境首關守關 Boss。',
      abilities: [
        { name: '玄煞裂空掌', kind: 'damage', mult: 2.4, chance: 0.18, msg: '$N玄煞凝於掌心，一掌「玄煞裂空掌」拍向$n的$l！' },
        { name: '晶脈傀陣', kind: 'aoe', mult: 1.5, chance: 0.1, msg: '$N引動洞中玄煞晶脈，傀陣紋路自地面蔓延灼向四周！' },
        { name: '傀核回元', kind: 'heal', amount: 0.12, chance: 0.08, below: 0.5, msg: '$N傀核急轉，玄煞晶脈之力回補傀身裂痕。' },
      ],
      attackMsgs: ['$N傀眸赤光暴漲，一拳直取$n的$l！', '$N踏碎洞中玄冰，玄煞掌風橫掃$n的$l！'],
      ask: { 古洞: '積鱗古洞陣眼通往大墟裂谷；傀王不滅，陣眼不開。' },
    }),
    N('jilin-crack-hall-boss', 'jilin-crack-hall', '裂隙傀尊', '積鱗裂隙殿・空間傀尊（太乙初期）', 3060, {
      flags: ['boss', 'main'], cat: 'spells', arts: ['yingang-kongjian-jue', 'wankui-yushen-jue', 'xuhe-huixian-shen'],
      drops: [
        { item: 'xian/wc-manual-kongjian-faze', chance: 0.4 },
        { item: 'xian/wc-mat-sanpin-xianzhen-pan', chance: 0.4 },
        { item: 'xian/wc-mat-xingyue-xue', chance: 0.35 },
      ],
      desc: '裂隙殿中樞的空間傀尊，半身嵌在空間節點裡、周身褶皺扭曲刀光；牠以空間法則挪移裂隙殿節點，封住空境通往黑霧深淵的要道。',
      abilities: [
        { name: '空間褶刃', kind: 'damage', mult: 2.5, chance: 0.18, msg: '$N五指一扣，空間褶皺化作利刃割向$n的$l！' },
        { name: '裂隙挪移', kind: 'aoe', mult: 1.6, chance: 0.09, msg: '$N身形在裂隙節點間連閃，傀影自四面八方轟向四周！' },
        { name: '節點回補', kind: 'heal', amount: 0.11, chance: 0.08, below: 0.5, msg: '$N引空間節點之力回補傀身，裂痕瞬間癒合。' },
      ],
      attackMsgs: ['$N五指一扣，空間褶皺如刃割向$n的$l！', '$N身形在裂隙間忽隱忽現，一掌自虛空拍向$n的$l！'],
      ask: { 裂隙殿: '裂隙殿節點連著黑霧深淵與星隼飛舟碼頭；傀尊不滅，節點難穩。' },
    }),
    N('jilin-demon-suppress-tower-boss', 'jilin-demon-suppress-tower', '鎮魔塔魔將', '積鱗鎮魔塔・守塔魔將（太乙初期）', 3100, {
      flags: ['boss', 'main'], cat: 'blade', arts: ['tiansha-zhenyugong', 'xuancheng-xuesha-dun'],
      drops: [
        { item: 'xian/wc-manual-tiansha-full', chance: 0.35 },
        { item: 'xian/tiansha-zhenyugong-taben', chance: 0.45 },
        { item: 'xian/wc-pill-susha-dan', chance: 0.5 },
      ],
      desc: '積鱗鎮魔塔頂的守塔魔將，身披天煞玄甲、手持鎮獄魔刃；塔中煞氣越濃攻勢越猛，牠以《天煞鎮獄功》鎮住塔底魔煞，也鎮住一切闖塔者。',
      abilities: [
        { name: '天煞鎮獄斬', kind: 'damage', mult: 2.6, chance: 0.18, msg: '$N魔刃裹挾天煞之氣，一記「天煞鎮獄斬」劈向$n的$l！' },
        { name: '鎮塔魔煞', kind: 'aoe', mult: 1.6, chance: 0.1, msg: '$N引動鎮魔塔煞氣，狂暴魔煞向四周席捲！' },
        { name: '玄甲聚煞', kind: 'heal', amount: 0.1, chance: 0.07, below: 0.45, msg: '$N玄甲吸納塔中煞氣，傷勢稍緩。' },
      ],
      attackMsgs: ['$N鎮獄魔刃一翻，刃光直取$n的$l！', '$N催動「天煞鎮獄功」，天煞魔氣轟向$n的$l！'],
      ask: { 鎮魔塔: '鎮魔塔鎮的是積鱗空境最深的魔煞；魔將一倒，塔頂煞眼便會鬆動。' },
    }),
  ],

  // ── 北冥與無盡虛空星海（16 房；原 0 NPC，補虛空海獸、天魔與燈塔掌櫃）──────────
  'w-xianjie-beiming': [
    N('beiming-port-guide', 'beiming-void-port', '北冥渡口引路人', '北冥虛空渡口引路人', 2060, {
      flags: ['guide'], art: 'yingang-kongjian-jue',
      desc: '北冥虛空渡口的老引路人，替初入星海的修士指點虛空航道與界門。',
      ask: { 北冥: '渡口往北是星辰航道；虛空海與天魔獵場各有凶險，燈塔可補給。' },
    }),
    N('beiming-void-beast', 'beiming-void-sea', '虛空海吞舟獸', '北冥虛空海吞舟獸', 2200, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_LOW,
      desc: '游弋於北冥虛空海的吞舟巨獸，張口可吞仙舟半截，尋常修士避之唯恐不及。',
    }),
    N('beiming-lighthouse-steward', 'beiming-void-lighthouse', '虛空燈塔掌櫃', '北冥虛空燈塔掌櫃', 2100, {
      flags: ['shopkeeper', 'guide'], shop: SHOP_MID,
      desc: '虛空燈塔掌櫃守著星海唯一補給點，燈油與仙元石交易皆經他手。',
      ask: { 燈塔: '燈塔以仙元石引路，往來星舟多在此避虛空暴風；樓上可眺望虛空暴風眼。' },
    }),
    N('beiming-demon-hunter', 'beiming-demon-hunt-ground', '域外天魔獵場獵修', '域外天魔獵場獵修', 2160, {
      flags: ['guide'], desc: '長年在天魔獵場獵殺域外天魔的老獵修，身上傷痕皆是勳章。',
      ask: { 域外天魔: '域外天魔無形無質，須以神識鎖定；獵場深處魔氣最濃，別獨自深入。' },
    }),
    N('beiming-hunt-demon', 'beiming-void-storm-eye', '域外天魔', '虛空暴風眼眶外天魔', 2250, {
      cat: 'spells', flags: ['mob'], drops: DROP_MID, art: 'jiuyou-yinsha-zhang',
      desc: '潛伏於虛空暴風眼的域外天魔，惑人心神，專吞修士神魂。',
    }),
    N('beiming-whale-spirit', 'beiming-void-whale-island', '虛空鯨島鯨靈', '虛空鯨島鯨靈', 2220, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_MID,
      desc: '鯨島靈脈所化鯨靈，體型如山，浮沉之間引動星辰潮汐。',
    }),
    N('beiming-wreck-wraith', 'beiming-ancient-shipwreck', '古星舟殘骸星魂', '古星舟殘骸星魂', 2240, {
      cat: 'spells', flags: ['mob'], drops: DROP_MID, art: 'liudao-lunhui-gong',
      desc: '古星舟殘骸中不散的星魂，守著前代星海修士的遺物。',
    }),
    N('beiming-moon-bay-spirit', 'beiming-cold-moon-bay', '寒月灣月靈', '寒月灣月靈', 2180, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_LOW,
      desc: '寒月灣月華凝成的月靈，夜間出沒於灣畔礁石之間。',
    }),
    N('beiming-star-sand-beast', 'beiming-star-sand-beach', '星辰砂灘砂獸', '星辰砂灘砂獸', 2140, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_LOW,
      desc: '星辰砂灘上的砂獸，鑽沙而行，只露一雙晶亮的眼。',
    }),
    N('beiming-return-array-master', 'beiming-return-portal', '北冥歸途陣法師', '北冥歸途陣守陣法師', 2150, {
      flags: ['guide'], art: 'yingang-kongjian-jue',
      desc: '看守北冥歸途陣的陣法師，掌控返靈界與返人界的跨界節點。',
      ask: { 歸途陣: '歸途陣可返靈界與人界，跨界需境界足夠且陣眼未受虛空亂流干擾。' },
    }),
    N('beiming-void-gate-guard', 'beiming-void-gate', '北冥界門守衛', '北冥界門守衛', 2280, {
      flags: ['mob'], drops: DROP_MID, art: 'yingang-kongjian-jue',
      desc: '北冥界門兩側的守衛，阻止域外天魔自界門裂隙湧入星海。',
    }),
    N('beiming-star-channel-guide', 'beiming-star-channel', '星辰航道領航員', '北冥星辰航道領航員', 2080, {
      flags: ['guide'], desc: '星辰航道上的老領航員，手執星圖，熟知虛空暗礁與星流走向。',
      ask: { 星辰航道: '沿星辰航道走可至北冥各島；星流湍急處不可久留。' },
    }),
    N('beiming-backflow-keeper', 'beiming-backflow-altar', '逆向回溯台守台人', '北冥逆向回溯台守台人', 2120, {
      flags: ['guide'], desc: '守護逆向回溯台的老者，言談間總提時間法則與回溯代價。',
      ask: { 回溯台: '回溯台借時間法則逆流一瞬；無大羅修為者妄動，恐神魂受損。' },
    }),
    // v125：北冥虛空三處深處守關 Boss（L3000+、boss/main、專屬攻擊訊息與仙界掉落）。
    N('beiming-void-gate-boss', 'beiming-void-gate', '北冥界門魔將', '北冥界門・虛空鎮守魔將（太乙初期）', 3040, {
      flags: ['boss', 'main'], cat: 'spells', arts: ['yingang-kongjian-jue', 'xuhe-huixian-shen', 'jiuyou-yinsha-zhang'],
      drops: [
        { item: 'xian/wc-manual-kongjian-faze', chance: 0.35 },
        { item: 'xian/wc-mat-hundun-faze-jinghe', chance: 0.35 },
        { item: 'xian/langxian-yunshi', chance: 0.6 },
      ],
      desc: '鎮守北冥界門的域外魔將，魔軀半隱於界門裂隙、周身空間褶皺如甲；牠吞噬過無數誤入虛空星海的仙舟修士，是北冥最外層的守關關卡。',
      abilities: [
        { name: '界門裂空爪', kind: 'damage', mult: 2.5, chance: 0.18, msg: '$N自界門裂隙探出魔爪，一記「界門裂空爪」抓向$n的$l！' },
        { name: '虛空魔潮', kind: 'aoe', mult: 1.6, chance: 0.1, msg: '$N嘶吼引動界門裂隙，虛空魔潮自裂縫中湧向四周！' },
        { name: '魔息回元', kind: 'heal', amount: 0.11, chance: 0.08, below: 0.5, msg: '$N吸納界門外魔息，魔軀傷勢迅速回補。' },
      ],
      attackMsgs: ['$N魔爪自界門裂隙探出，直取$n的$l！', '$N周身空間褶皺如甲翻湧，一掌拍向$n的$l！'],
      ask: { 界門: '北冥界門擋的是域外天魔；魔將一倒，界門裂隙便無人鎮守。' },
    }),
    N('beiming-backflow-boss', 'beiming-backflow-altar', '逆流魔神', '北冥溯流台・時間逆流魔尊（太乙初期）', 3080, {
      flags: ['boss', 'main'], cat: 'spells', arts: ['shijian-jingzhi-lingyu', 'tiandao-caijue-yin', 'yingang-kongjian-jue'],
      drops: [
        { item: 'xian/wc-manual-shijian-faze', chance: 0.35 },
        { item: 'xian/wc-pill-taiyi-wudao-dan', chance: 0.3 },
        { item: 'xian/wc-mat-xingyue-xue', chance: 0.4 },
      ],
      desc: '盤踞逆向回溯台的魔尊，借台陣時間法則逆流一瞬傷敵；凡妄動回溯台者，神魂皆被其拉扯入逆流時光之中，是北冥最深處的時間系守關 Boss。',
      abilities: [
        { name: '逆流時光刃', kind: 'damage', mult: 2.55, chance: 0.18, msg: '$N撥動回溯台陣紋，一記「逆流時光刃」逆時斬向$n的$l！' },
        { name: '時流逆亂', kind: 'aoe', mult: 1.7, chance: 0.09, msg: '$N引動台陣時間逆流，周遭時序錯亂撕扯四周！' },
        { name: '回元逆補', kind: 'heal', amount: 0.12, chance: 0.07, below: 0.45, msg: '$N以回溯台時流倒轉魔軀傷勢。' },
      ],
      attackMsgs: ['$N撥動時流，時光刃逆斬$n的$l！', '$N周身逆流時光如輪，一掌拍向$n的$l！'],
      ask: { 回溯台: '回溯台陣眼可逆流一瞬；此魔借陣駐形，須先破其時流護體。' },
    }),
    N('beiming-ancient-shipwreck-boss', 'beiming-ancient-shipwreck', '古星舟星魔', '古星舟殘骸・星海魔尊（太乙初期）', 3120, {
      flags: ['boss', 'main'], cat: 'blade', arts: ['jiuyou-yinsha-zhang', 'lunhui-niguang-zhan'],
      drops: [
        { item: 'xian/wc-manual-lunhui-zonggang', chance: 0.35 },
        { item: 'xian/wc-mat-baigu-jingguan', chance: 0.4 },
        { item: 'xian/wc-manual-daxing-wuxing-can', chance: 0.25 },
      ],
      desc: '古星舟殘骸最深處的星魔，以沉沒星舟的星魂與魔念寄形；牠揮動輪迴逆光之刃守著歷代星海修士遺物，是北冥星海最沉最久的守關魔尊。',
      abilities: [
        { name: '星骸魔光斬', kind: 'damage', mult: 2.6, chance: 0.18, msg: '$N舉起星骸魔刃，一記「星骸魔光斬」斬向$n的$l！' },
        { name: '輪迴逆光', kind: 'aoe', mult: 1.65, chance: 0.1, msg: '$N引星舟殘魂爆散，輪迴逆光向四周橫掃！' },
        { name: '星魂回補', kind: 'heal', amount: 0.1, chance: 0.07, below: 0.45, msg: '$N吞噬舟中殘餘星魂，魔軀傷勢暫緩。' },
      ],
      attackMsgs: ['$N星骸魔刃斜劈，刃光直取$n的$l！', '$N踏碎古星舟甲板，魔掌拍向$n的$l！'],
      ask: { 古星舟: '古星舟沉於北冥虛空久矣；星魔守著舟中遺物，也守著前代星海修士的残念。' },
    }),
  ],

  // ── 黑山仙域（24 房）─────────────────────────────────────────────────────
  'w-xianjie-heishan': [
    N('jukun-market-steward', 'jukun-city', '聚琨城坊市掌櫃', '聚琨城坊市掌櫃', 2360, {
      flags: ['shopkeeper', 'guide'], shop: SHOP_MID,
      desc: '聚琨城坊市掌櫃打理城內商鋪，也替玉昆樓慶典拍賣會收集拍品。',
      ask: { 聚琨城: '玉昆樓慶典拍賣會在聚琨內城；祛煞仙材與洞天法寶胚皆在此流轉。' },
    }),
    N('heishan-market-steward', 'heishan-market', '黑山坊市掌櫃', '黑山坊市掌櫃', 2380, {
      flags: ['shopkeeper'], shop: SHOP_MID,
      desc: '黑山坊市掌櫃笑呵呵地招呼客人，貨架上丹藥、玉簡與仙劍一應俱全。',
    }),
    N('heishan-guard', 'heishan-city', '黑山城衛', '黑山城城衛', 2420, {
      flags: ['mob'], drops: DROP_MID,
      desc: '黑山城城衛身披黑甲，盤查入城修士，防範魔道細作混入。',
    }),
    N('fuyun-beast', 'fuyun-mountain-road', '浮雲山脈妖獸', '浮雲山脈妖獸', 2400, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_MID,
      desc: '浮雲山脈常見的妖獸，藏身雲霧，偷襲過路修士。',
    }),
    N('heishan-vein-beast', 'heishan-vein-cave', '黑山靈脈礦獸', '黑山靈脈洞礦獸', 2480, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_MID,
      desc: '啃食靈脈礦石為生的礦獸，甲殼堅硬，常被礦工視為禍害。',
    }),
    N('heishan-ice-serpent', 'heishan-ice-pool', '黑山寒潭冰蟒', '黑山寒潭冰蟒', 2520, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_MID,
      desc: '蟄伏黑山寒潭的冰蟒，吐信成霜，纏繞之力可裂金石。',
    }),
    N('heishan-spring-spirit', 'heishan-spring-valley', '溫泉谷泉靈', '黑山溫泉谷泉靈', 2460, {
      cat: 'spells', flags: ['mob'], drops: DROP_MID, art: 'shuiyan-sishi-jue',
      desc: '溫泉谷地熱靈氣所化的泉靈，遇襲時蒸騰水霧遮蔽身影。',
    }),
    N('jukun-arena-champion', 'jukun-arena', '聚琨鬥法台擂主', '聚琨鬥法台擂主', 2600, {
      flags: ['guide'], desc: '聚琨鬥法台的常駐擂主，歡迎各方修士上台切磋、以武會友。',
      ask: { 鬥法台: '上台切磋點到為止，贏一場可得仙元石彩頭；莫在台下私鬥。' },
    }),
    N('huoye-furnace-smith', 'huoye-furnace-hall', '火葉宗丹爐匠', '火葉宗丹爐殿煉器匠', 2440, {
      flags: ['shopkeeper'], shop: SHOP_MID,
      desc: '火葉宗丹爐匠守著終年不熄的地火丹爐，兼賣煉丹煉器所需仙材。',
    }),
    N('shuiyan-ruin-wraith', 'shuiyan-palace-ruin', '水衍宮遺址水魂', '水衍宮遺址水魂', 2560, {
      cat: 'spells', flags: ['mob'], drops: DROP_MID, art: 'shuiyan-sishi-jue',
      desc: '水衍宮遺址中迴盪的水魂，仍依著舊陣運行牽引光陰之水。',
    }),
    N('heishan-array-disciple', 'heishan-array-hall', '黑山陣堂弟子', '黑山陣堂弟子', 2500, {
      flags: ['mob'], drops: DROP_MID,
      desc: '黑山陣堂弟子日夜推演陣法，見外人闖陣便啟動護堂陣。',
    }),
    N('heishan-observatory-star', 'heishan-observatory', '觀星樓星象師', '黑山觀星樓星象師', 2540, {
      flags: ['guide'], desc: '觀星樓星象師夜觀星象，推算仙界各地靈氣與秘境開啟之期。',
      ask: { 觀星樓: '星象顯示冥寒仙府與積鱗空境靈機湧動，近期多有秘境現世。' },
    }),
  ],

  // ── 大金源仙域（26 房）────────────────────────────────────────────────────
  'w-xianjie-jinyuan': [
    N('jinyuan-market-steward', 'jinyuan-market-west', '金源坊市掌櫃', '金源坊市西街掌櫃', 2500, {
      flags: ['shopkeeper'], shop: SHOP_MID,
      desc: '金源坊市西街掌櫃打理仙城商鋪，金源仙宮的修士亦常來此採買。',
    }),
    N('jinyuan-city-steward', 'jinyuan-city', '金源仙城拍賣掌櫃', '金源仙城拍賣掌櫃', 2620, {
      flags: ['shopkeeper', 'guide'], shop: SHOP_HIGH,
      desc: '金源仙城拍賣掌櫃掌管萬寶節頂級拍賣的拍品登記，貴客絡繹不絕。',
      ask: { 萬寶節: '鎏金城萬寶節拍賣靈寵專屬仙器、太乙丹與大羅級法則玉簡，需紅級權限。' },
    }),
    N('jinyuan-forge-smith', 'jinyuan-sword-forge', '金源仙劍鑄坊匠', '金源仙劍鑄坊匠', 2600, {
      flags: ['shopkeeper'], shop: SHOP_HIGH,
      desc: '金源仙劍鑄坊的匠師以金源仙金淬劍，鋪中也賣仙劍與煉器材料。',
    }),
    N('jinyuan-road-beast', 'jinyuan-mountain-road', '金源山道金猊獸', '金源山道金猊獸', 2520, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_MID,
      desc: '金源山道上的金猊獸，皮毛如金鐵，喜食含金仙草。',
    }),
    N('wan-nian-herb-spirit', 'ten-thousand-herb-valley', '萬年仙藥谷藥靈', '萬年仙藥谷藥靈', 2580, {
      cat: 'spells', flags: ['mob'], drops: DROP_MID,
      desc: '萬年仙藥谷中藥氣凝成的藥靈，守護谷中靈草，見人採藥便施藥霧。',
    }),
    N('xingyue-serpent', 'xingyue-cold-pool', '星月寒潭水蟒', '星月寒潭水蟒', 2600, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_MID,
      desc: '星月寒潭中潛修的水蟒，鱗片映著星月寒光。',
    }),
    N('purple-thunder-puppet', 'purple-thunder-terrace', '紫電修煉台雷傀', '紫電修煉台雷傀', 2640, {
      cat: 'spells', flags: ['mob'], drops: DROP_MID, art: 'zidian-xinjing',
      desc: '紫電修煉台上接引雷電的雷傀，傀身纏繞紫電，供逍遙宮弟子練劍。',
    }),
    N('jinyuan-auctioneer', 'puppet-material-auction', '傀儡材料拍賣師', '傀儡材料拍賣行拍賣師', 2620, {
      flags: ['shopkeeper'], shop: SHOP_HIGH,
      desc: '傀儡材料拍賣行的拍賣師專營仙傀核心與傀儡材料，出價高者得。',
    }),
    N('qingyun-valley-guide', 'qingyun-valley-mouth', '青雲秘谷引路人', '青雲秘谷引路人', 2540, {
      flags: ['guide'], desc: '青雲秘谷谷口的引路人，熟知谷中迷霧與靈藥分布。',
      ask: { 青雲秘谷: '谷中終年雲霧繚繞，入谷採藥須防迷霧與谷中藥獸。' },
    }),
    N('shengkui-branch-puppet', 'shengkui-jinyuan-branch', '聖傀分舵護傀', '聖傀門金源分舵護傀', 2660, {
      flags: ['mob'], drops: DROP_MID, art: 'wankui-yushen-jue',
      desc: '聖傀門金源分舵的護傀，傀眼掃視往來修士，隨時準備護主。',
    }),
    N('xiaojinyuan-guard', 'xiaojinyuan-light-gate', '小金源光門侍衛', '小金源入口光門侍衛', 2680, {
      flags: ['mob'], drops: DROP_MID,
      desc: '小金源入口光門的侍衛，只放持仙宮令牌者進入小金源仙域。',
    }),
  ],

  // ── 太歲府與十八層古廟（20 房）────────────────────────────────────────────
  'w-xianjie-taisui': [
    N('taisui-market-steward', 'taisui-outer-market', '太歲坊市掌櫃', '太歲坊市掌櫃', 2960, {
      flags: ['shopkeeper'], shop: SHOP_HIGH,
      desc: '太歲坊市掌櫃守著古廟外圍的攤檔，售賣高階丹藥與功法玉簡。',
    }),
    N('taisui-bronze-beast', 'taisui-bronze-street', '太歲街青銅傀', '太歲街青銅傀', 2980, {
      flags: ['mob'], drops: DROP_MID, art: 'wankui-yushen-jue',
      desc: '太歲街陳列的青銅傀，受太歲府遺陣驅動，會攻擊擅闖者。',
    }),
    N('taisui-herb-keeper', 'taisui-herb-garden', '太歲靈藥園藥童', '太歲靈藥園藥童', 3000, {
      flags: ['guide'], desc: '看守太歲靈藥園的藥童，熟知園中靈藥藥性與古廟路線。',
      ask: { 太歲仙府: '古廟十八層可通往太歲仙府青銅巨門；府中白骨玄殿有照骨真人鎮守。' },
    }),
    N('taisui-fire-spirit', 'taisui-fire-pool', '五彩火池火靈', '五彩火池火靈', 3040, {
      cat: 'spells', flags: ['mob'], drops: DROP_MID, art: 'duanshi-liuhuo-ji',
      desc: '五彩火池中誕生的火靈，通體五彩焰光，尋常仙水難熄。',
    }),
    N('taisui-worm-soldier', 'taisui-worm-nest', '火歲蟲巢兵蟲', '火歲蟲巢兵蟲', 3020, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_MID,
      desc: '火歲蟲巢外圍的兵蟲，口吐火星，成群出擊。',
    }),
    N('taisui-jade-attendant', 'taisui-jade-terrace', '太歲玉台侍者', '太歲玉台侍者', 3080, {
      flags: ['guide'], desc: '太歲玉台的侍者替來客說明古廟十八層的試煉規矩。',
      ask: { 古廟: '十八層古廟每層試煉不同，越往深處靈壓越重；烏巢鬼王與奇摩子皆曾在廟中現身。' },
    }),
    N('taisui-puppet-sentry', 'taisui-puppet-hall', '太歲仙傀殿守傀', '太歲仙傀殿守傀', 3060, {
      flags: ['mob'], drops: DROP_HIGH, art: 'wankui-yushen-jue',
      desc: '太歲仙傀殿中的守殿傀，傀核以仙金鑄成，堅不可摧。',
    }),
  ],

  // ── 蠻荒界域（28 房）──────────────────────────────────────────────────────
  'w-xianjie-manhuang': [
    N('manhuang-market-steward', 'nine-tail-spring-market', '九尾靈泉坊掌櫃', '九尾靈泉坊掌櫃', 2820, {
      flags: ['shopkeeper'], shop: SHOP_HIGH,
      desc: '九尾靈泉坊掌櫃在青狐聖城外商道擺攤，售賣蠻荒特產與高階玉簡。',
    }),
    N('manhuang-blood-beast', 'manhuang-blood-plain', '蠻荒血原荒獸', '蠻荒血原荒獸', 2900, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_HIGH,
      desc: '蠻荒血原上最常見的荒獸，嗅血而狂，成群獵食。',
    }),
    N('manhuang-thunder-beast', 'manhuang-thunder-marsh', '蠻荒雷澤雷獸', '蠻荒雷澤雷獸', 2860, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_HIGH, art: 'beidou-suixing-quan',
      desc: '雷澤中的雷獸引雷入體，皮毛間電弧噼啪作響。',
    }),
    N('manhuang-blue-spirit', 'manhuang-blue-whirl-pool', '碧漩池水靈', '蠻荒碧漩池水靈', 2880, {
      cat: 'spells', flags: ['mob'], drops: DROP_HIGH, art: 'shuiyan-sishi-jue',
      desc: '碧漩池漩渦中浮沉的水靈，引動池水化作利刃。',
    }),
    N('qinghu-south-guard', 'qinghu-south-gate', '青狐聖城守衛', '青狐聖城南門守衛', 2840, {
      flags: ['mob'], drops: DROP_MID, art: 'jiuwei-tianhu-meiyu',
      desc: '青狐聖城南門守衛，狐耳微動，盤查進入聖城的各族修士。',
    }),
    N('manhuang-frontline-soldier', 'manhuang-frontline', '蠻荒前線戰修', '蠻荒前線戰修', 2940, {
      flags: ['mob'], drops: DROP_HIGH, art: 'zhenling-wanxiang-shen',
      desc: '駐守蠻荒前線的戰修，與天庭血祀陣對峙多時，殺氣凜然。',
    }),
    N('tianting-sacrifice-guard', 'tianting-blood-sacrifice-node', '天庭血祀陣守衛', '天庭血祀陣守衛', 3060, {
      flags: ['mob'], drops: DROP_HIGH, art: 'shijian-jingzhi-lingyu',
      desc: '天庭設於蠻荒的血祀破陣節點守衛，以血祀陣抽取蠻荒真靈血脈。',
    }),
    N('dongyi-wood-spirit', 'dongyi-spirit-wood-forest', '東乙神木林木靈', '東乙神木林木靈', 3000, {
      cat: 'spells', flags: ['mob'], drops: DROP_HIGH, art: 'dongyi-kurong-jing',
      desc: '東乙神木林中的木靈，枯榮之力流轉，傷而復生。',
    }),
  ],

  // ── 古雲大陸與黑土仙域（22 房）───────────────────────────────────────────
  'w-xianjie-heitu': [
    N('guyun-cross-steward', 'guyun-cross-market', '古雲城坊市掌櫃', '古雲城坊市掌櫃', 2300, {
      flags: ['shopkeeper'], shop: SHOP_MID,
      desc: '古雲城坊市掌櫃打理城內雜貨與仙材生意，客商往來不絕。',
    }),
    N('baizao-forge-smith', 'baizao-forge-valley', '百造山煉器師', '百造山煉器谷匠師', 2420, {
      flags: ['shopkeeper'], shop: SHOP_MID,
      desc: '百造山煉器谷的匠師以地火鍛造仙器，也替修士修補兵器、出售煉器仙材。',
    }),
    N('heifeng-square-guard', 'heifeng-square', '古雲大陸黑風城廣場城衛', '古雲大陸黑風城廣場城衛', 2340, {
      flags: ['mob'], drops: DROP_MID,
      desc: '古雲大陸黑風城廣場的城衛維持坊市秩序，見有人鬧事便上前彈壓；此城在黑土仙域，與黑風海域群島並非同地。',
    }),
    N('heitu-wilds-beast', 'heitu-wilds', '黑土沙獸', '黑土荒原沙獸', 2300, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_LOW,
      desc: '黑土荒原潛沙而行的沙獸，專挑落單修士偷襲。',
    }),
    N('heitu-soul-sand-wraith', 'heitu-soul-sand', '黑土魂砂鬼修', '黑土魂砂谷鬼修', 2460, {
      cat: 'spells', flags: ['mob'], drops: DROP_MID, art: 'jiuyou-yinsha-zhang',
      desc: '在魂砂谷吸納魂砂修行的鬼修，陰氣繚繞，出手便是蝕魂陰煞。',
    }),
    N('ancient-ruins-array-spirit', 'ancient-portal-ruins', '古傳送陣陣靈', '古傳送陣遺址陣靈', 2480, {
      cat: 'spells', flags: ['mob'], drops: DROP_MID, art: 'yingang-kongjian-jue',
      desc: '古傳送陣遺址殘存的陣靈，守護著尚未完全失效的跨界陣紋。',
    }),
    N('heifeng-alley-thug', 'heifeng-dark-alley', '古雲大陸黑風暗巷打手', '古雲大陸黑風暗巷打手', 2360, {
      cat: 'blade', flags: ['mob'], drops: DROP_MID, art: 'wuchang-niying-bu',
      desc: '古雲大陸黑風城暗巷裡替人看場的打手，見面具客便換上另一副嘴臉。',
    }),
    N('wuchang-bounty-clerk', 'wuchang-bounty-wall', '無常懸賞壁執事', '無常懸賞壁執事', 2500, {
      flags: ['guide'], desc: '無常懸賞壁的執事負責登記懸賞與核發報酬，消息靈通。',
      ask: { 懸賞: '懸賞壁任務以無常面具代號接取，完成得仙元石與盟內積分。' },
    }),
  ],

  // ── 聖界／魔域（23 房）────────────────────────────────────────────────────
  'w-xianjie-moyu': [
    N('moyu-market-steward', 'moyu-demon-market', '魔域暗市掌櫃', '魔域暗市掌櫃', 2700, {
      flags: ['shopkeeper'], shop: SHOP_HIGH,
      desc: '魔域暗市掌櫃在魔氣繚繞的攤位後頭數著仙元石，魔道功法與丹藥皆有門路。',
    }),
    N('kuicheng-puppet-soldier', 'thousand-puppet-workshop-street', '傀城工坊傀兵', '千傀工坊街傀兵', 2740, {
      flags: ['mob'], drops: DROP_MID, art: 'wankui-yushen-jue',
      desc: '千傀工坊街兩旁的傀兵，替傀城工匠搬運材料、驅逐閒人。',
    }),
    N('xuancheng-arena-fighter', 'xuancheng-arena', '玄城鬥戰士', '玄城鬥戰場戰士', 2760, {
      flags: ['mob'], drops: DROP_MID, art: 'xuansha-potian-zhua',
      desc: '玄城鬥戰場的玄煞體修，一身煞氣凝成護體血盾。',
    }),
    N('moyu-corridor-guard', 'holy-demon-palace-corridor', '聖魔皇宮外廊魔衛', '聖魔皇宮外廊魔衛', 3000, {
      flags: ['mob'], drops: DROP_HIGH, art: 'xuhe-huixian-shen',
      desc: '聖魔皇宮外廊的魔衛，盔甲漆黑，魔氣如潮。',
    }),
    N('xuansha-temper-spirit', 'xuansha-temper-pool', '玄煞鍛體池煞靈', '玄煞鍛體池煞靈', 2740, {
      cat: 'spells', flags: ['mob'], drops: DROP_MID, art: 'xuancheng-xuesha-dun',
      desc: '玄煞鍛體池中凝聚的煞靈，供玄城體修吸收鍛體，失控時亦會傷人。',
    }),
    N('shengkui-kuicheng-puppet', 'shengkui-kuicheng-altar', '聖傀分壇護傀', '聖傀門傀城分壇護傀', 2780, {
      flags: ['mob'], drops: DROP_MID, art: 'wankui-yushen-jue',
      desc: '聖傀門傀城分壇的護壇傀儡，傀核與分壇陣法相連。',
    }),
  ],

  // ── 灰界與修羅城（26 房）──────────────────────────────────────────────────
  'w-xianjie-huijie': [
    N('guangyuan-steward', 'guangyuan-gate', '廣源齋掌櫃', '廣源齋大門掌櫃', 3160, {
      flags: ['shopkeeper', 'guide'], shop: SHOP_HIGH,
      desc: '廣源齋掌櫃替灰界商號打理收購與寄售，奇珍異寶與功法玉簡皆有標價。',
      ask: { 廣源齋: '廣源齋收購奇珍、鑑定仙器，也替三勢力盟約代收暗賬。' },
    }),
    N('gray-mist-wraith', 'gray-mist-wilds', '灰霧荒野灰修', '灰霧荒野灰修', 3180, {
      cat: 'spells', flags: ['mob'], drops: DROP_HIGH, art: 'jiuyou-yinsha-zhang',
      desc: '灰霧荒野中遊蕩的灰修，身影在灰霧中時隱時現。',
    }),
    N('xisha-outer-haunt', 'xisha-outer-ring', '洗煞池外圍陰魂', '洗煞池外圍陰魂', 3200, {
      cat: 'spells', flags: ['mob'], drops: DROP_HIGH, art: 'jiuyou-yinsha-zhang',
      desc: '洗煞池外圍散不去的陰魂，受洗煞池靈氣牽引而聚。',
    }),
    N('yinsha-drill-soldier', 'yinsha-drill-ground', '陰煞練兵場陰兵', '陰煞練兵場陰兵', 3240, {
      flags: ['mob'], drops: DROP_HIGH, art: 'lunhui-niguang-zhan',
      desc: '陰煞練兵場操演的陰兵，列陣而行，殺氣沖天。',
    }),
    N('huijie-river-ferryman', 'huijie-black-river-wharf', '灰界黑河渡夫', '灰界黑河碼頭渡夫', 3220, {
      flags: ['guide'], desc: '灰界黑河碼頭的老渡夫，擺渡往來九幽與黑河兩岸的灰界修士。',
      ask: { 黑河: '黑河對岸是九幽魔城；河上陰風刺骨，無避煞之物勿久留。' },
    }),
    N('three-force-pact-envoy', 'three-force-pact-room', '三勢力盟約使者', '三勢力盟約使者', 3260, {
      flags: ['guide'], desc: '三勢力盟約密室中的使者，傳遞九幽、黑河與廣源三方密令。',
      ask: { 三勢力: '三勢力明面結盟、暗地各懷鬼胎；反天庭密謀在輪迴殿暗廳另議。' },
    }),
    N('qizhen-appraiser', 'qizhen-appraisal-tower', '奇珍鑑定樓鑑定師', '奇珍鑑定樓鑑定師', 3170, {
      flags: ['shopkeeper'], shop: SHOP_HIGH,
      desc: '奇珍鑑定樓的鑑定師眼力毒辣，仙器真偽與品階一眼可辨。',
    }),
  ],

  // ── 輪迴殿總域（16 房）───────────────────────────────────────────────────
  'w-xianjie-lunhui': [
    N('lunhui-return-steward', 'wuchang-return-hall', '無常歸宗殿掌櫃', '無常歸宗殿掌櫃', 3680, {
      flags: ['shopkeeper', 'guide'], shop: SHOP_TOP,
      desc: '無常歸宗殿掌櫃替輪迴殿打理往來補給，架上盡是高階仙器與功法玉簡。',
      ask: { 輪迴殿: '歸宗殿往深處是六道輪迴盤大殿；殿主前世韓立曾於此揭示掌天瓶因果。' },
    }),
    N('lunhui-passage-wraith', 'lunhui-passage', '輪迴暗道幻影', '輪迴空間暗道幻影', 3640, {
      cat: 'spells', flags: ['mob'], drops: DROP_HIGH, art: 'liudao-lunhui-gong',
      desc: '輪迴空間暗道中的幻影，重複著前世今生的片段。',
    }),
    N('lunhui-bridge-wraith', 'lunhui-rebirth-bridge', '輪迴往生橋鬼修', '輪迴往生橋鬼修', 3720, {
      cat: 'spells', flags: ['mob'], drops: DROP_HIGH, art: 'lunhui-niguang-zhan',
      desc: '徘徊往生橋頭的老鬼修，守著橋上輪迴法則不散。',
    }),
    N('lunhui-soul-garden-keeper', 'lunhui-soul-garden', '輪迴魂園守園人', '輪迴魂園守園人', 3740, {
      flags: ['guide'], art: 'liudao-lunhui-gong',
      desc: '輪迴魂園的守園人，照料著無數待入輪迴的魂火。',
      ask: { 魂園: '魂園魂火皆待輪迴；園後可至輪迴判官殿與往生橋。' },
    }),
    N('asura-war-soldier', 'asura-war-hall', '阿修羅戰堂戰士', '阿修羅戰堂戰士', 3760, {
      flags: ['mob'], drops: DROP_HIGH, art: 'lunhui-niguang-zhan',
      desc: '阿修羅戰堂的精銳戰士，好戰嗜鬥，見強敵便兩眼放光。',
    }),
    N('lunhui-law-elder', 'lunhui-law-steles', '輪迴法則碑林老者', '輪迴法則碑林老者', 3780, {
      flags: ['guide'], art: 'liudao-lunhui-gong',
      desc: '輪迴法則碑林的老者，替來者講解輪迴法則碑文與三法合一之秘。',
      ask: { 三法合一: '三法合一需修成時間、空間、輪迴三至尊法則，碑林可參悟輪迴法則。' },
    }),
  ],

  // ── 天庭三十六重天（18 房）────────────────────────────────────────────────
  'w-xianjie-tianting': [
    N('lingxiao-step-soldier', 'lingxiao-step-1', '凌霄天階天兵', '凌霄天階天兵', 4140, {
      flags: ['mob'], drops: DROP_TOP, art: 'shijian-jingzhi-lingyu',
      desc: '守衛凌霄天階第一重的天兵，銀甲長戈，威嚴肅穆。',
    }),
    N('lingxiao-step2-captain', 'lingxiao-step-2', '凌霄天階神將', '凌霄天階第二重天將', 4180, {
      flags: ['mob'], drops: DROP_TOP, art: 'tiandao-caijue-yin',
      desc: '凌霄天階第二重的天將，手中天戈一揮便引動天雷。',
    }),
    N('xianyu-jailer', 'xianyu-no-law-corridor', '天庭仙獄獄卒', '天庭仙獄禁法長廊獄卒', 4200, {
      flags: ['mob'], drops: DROP_TOP, art: 'shijian-jingzhi-lingyu',
      desc: '天庭仙獄禁法長廊的獄卒，禁法之力在此格外沉重，法力運轉遲滯。',
    }),
    N('gangfeng-beast', 'nine-heaven-gangfeng-gate', '九天罡風獸', '九天罡風闕罡風獸', 4220, {
      cat: 'unarmed', flags: ['animal', 'mob'], drops: DROP_TOP,
      desc: '九天罡風中誕生的風獸，無形無影，只以呼嘯聲示警。',
    }),
    N('daobing-soldier', 'tianting-daobing-arena', '天庭道兵', '天庭道兵演武場道兵', 4240, {
      flags: ['mob'], drops: DROP_TOP, art: 'tiandao-caijue-yin',
      desc: '天庭道兵演武場的精銳道兵，陣法嚴整，令行禁止。',
    }),
    N('time-source-spirit', 'time-source-sea', '時間本源海時靈', '時間本源海時靈', 4280, {
      cat: 'spells', flags: ['mob'], drops: DROP_TOP, art: 'shijian-jingzhi-lingyu',
      desc: '時間本源海中凝成的時靈，周身時間流速忽快忽慢。',
    }),
    N('tianting-time-warden', 'tianting-time-crystal-wall', '時間晶壁殿守衛', '天庭時間晶壁殿守衛', 4300, {
      flags: ['mob'], drops: DROP_TOP, art: 'shijian-jingzhi-lingyu',
      desc: '時間晶壁殿的守衛，藉晶壁時光之力預判來者每一招。',
    }),
    N('transcendence-guide', 'transcendence-terrace', '超脫大道台引道者', '超脫大道台引道者', 4260, {
      flags: ['guide'], desc: '超脫大道台的引道者，指點大羅修士斬三屍、問超脫。',
      ask: { 超脫: '斬三屍需於善屍、惡屍、自我屍三道台依次問道，備齊斬三屍問道香。' },
    }),
    N('tianting-supply-officer', 'xianyu-stargod-hall', '天庭仙庫補給官', '天庭仙庫補給官', 4100, {
      flags: ['shopkeeper', 'guide'], shop: SHOP_TOP,
      desc: '天庭仙庫補給官掌管仙獄星官殿側的仙庫補給，天兵天將與過關大羅皆可憑仙元石換取丹藥、仙器與功法玉簡。',
      ask: { 天庭: '天庭以時間法則鎮壓萬界；仙庫備有高階仙器與丹藥，越近凌霄所需功勳越高。' },
    }),
  ],

  // ── 中土仙域（34 房）──────────────────────────────────────────────────────
  'w-xianjie-zhongtu': [
    N('zhongtu-market-steward', 'zhongtu-golden-market', '中土金仙坊市掌櫃', '中土金仙坊市掌櫃', 3400, {
      flags: ['shopkeeper'], shop: SHOP_TOP,
      desc: '中土金仙坊市掌櫃坐鎮最繁華的仙市，高階仙器與功法皆可於此尋得。',
    }),
    N('zhongtu-innkeeper', 'zhongtu-cloud-inn', '中土雲來客棧掌櫃', '中土雲來客棧掌櫃', 3320, {
      flags: ['innkeeper'], shop: SHOP_HIGH,
      desc: '中土雲來客棧掌櫃迎候百域來客，客棧中常有各域消息流轉。',
    }),
    N('zhongtu-auctioneer', 'zhongtu-treasure-auction', '中土珍寶拍賣師', '中土珍寶拍賣行拍賣師', 3480, {
      flags: ['shopkeeper', 'guide'], shop: SHOP_TOP,
      desc: '中土珍寶拍賣行的拍賣師見慣奇珍，落槌前總要細細品評一番。',
      ask: { 拍賣行: '中土珍寶拍賣行與九元城百域天材拍賣會相通，道祖級殘片偶有現世。' },
    }),
    N('zhongtu-law-lecturer', 'zhongtu-law-school', '中土法則書院講師', '中土法則書院講師', 3500, {
      flags: ['guide'], art: 'daxing-wuxing-huanshi-jue',
      desc: '中土法則書院的講師精研時間、空間、輪迴三法，常於書院開壇講道。',
      ask: { 法則: '三法合一為道祖必經；書院藏有法則玉簡，可先修時間法則。' },
    }),
    N('zhongtu-west-steward', 'zhongtu-west-market', '中土西市掌櫃', '中土西市掌櫃', 3380, {
      flags: ['shopkeeper'], shop: SHOP_HIGH,
      desc: '中土西市掌櫃招呼來往修士，攤上擺著各域仙材與低階玉簡。',
    }),
    N('jiuyuan-outer-disciple', 'jiuyuan-outer-array', '九元觀外陣弟子', '九元觀外陣弟子', 3360, {
      flags: ['mob'], drops: DROP_HIGH, art: 'jiuyuan-suotian-zhen',
      desc: '九元觀外陣弟子演練鎖天陣，陣旗一動便困人於陣中。',
    }),
    N('zhongtu-guard', 'nantianmen-guard-pass', '南天門守關衛士', '南天門守關天將', 3560, {
      flags: ['mob'], drops: DROP_HIGH, art: 'tiandao-caijue-yin',
      desc: '南天門守關衛士按劍而立，非持天庭令牌者不得過關。',
    }),
    N('zhongtu-thunder-spirit', 'zhongtu-thunder-pavilion', '雷音閣雷靈', '中土雷音閣雷靈', 3520, {
      cat: 'spells', flags: ['mob'], drops: DROP_HIGH, art: 'zidian-xinjing',
      desc: '雷音閣中寄居雷音的雷靈，一聲雷鳴震得神魂動盪。',
    }),
    N('zhongtu-cloud-spirit', 'zhongtu-cloud-sea-terrace', '雲海台雲靈', '中土雲海台雲靈', 3460, {
      cat: 'spells', flags: ['mob'], drops: DROP_MID, art: 'xiaoyao-liuyun-jianzhen',
      desc: '雲海台雲霧凝成的雲靈，飄忽不定，時聚時散。',
    }),
    N('zhongtu-demon-suppress-guard', 'zhongtu-demon-subdue-hall', '中土鎮魔堂衛', '中土鎮魔堂衛', 3420, {
      flags: ['mob'], drops: DROP_HIGH, art: 'jiuyuan-suotian-zhen',
      desc: '中土鎮魔堂的堂衛，專司緝拿擾亂中土仙域的魔修。',
    }),
  ],
});

// ── v126：仙界 147 間空房全面消零（四類模板：仙城街坊、宗門殿堂、荒原秘境、高階禁地）──
// 依房間功能批次配置：仙城駐城仙衛／散仙貨郎／說書茶客／丹符小販；宗門值守執事與帶本門
// xianjie-arts 的可切磋弟子；荒原／海域／秘境依板塊等級配置常規練功怪（掉落仙元石碎塊與
// 煉器材料）；高階禁地／古陣／遺跡配置守陣古傀儡與道祖殘影精英（高階掉落）。
export const XIANJIE_FILL_ITEMS = Object.freeze([
  {
    id: 'xian/xianyuan-shi-sui', key: 'xianyuan-shi-sui', name: '仙元石碎塊',
    desc: '仙界通用貨幣仙元石碎裂後的殘塊，仍蘊純粹仙靈之氣；可於仙界坊市兌換、煉丹或作煉器輔材。',
    type: 'misc', unit: '塊', value: 1200, weight: 1, tier: 'immortal',
    ids: ['仙元石碎塊', '仙元石碎片', 'xianyuan-shi-sui'], _v126: true,
  },
  {
    id: 'xian/xuanzhen-lingkuang', key: 'xuanzhen-lingkuang', name: '玄真靈礦',
    desc: '仙界礦脈常見的煉器靈礦，蘊含玄真靈氣，可作仙器胚料與坊市交易材料。',
    type: 'misc', unit: '塊', value: 2600, weight: 1, tier: 'immortal',
    ids: ['玄真靈礦', '玄真灵矿', 'xuanzhen-lingkuang'], _v126: true,
  },
]);

export function installXianjieFillItems(world) {
  if (!world?.protos) return 0;
  let n = 0;
  for (const def of XIANJIE_FILL_ITEMS) {
    if (world.protos.has(def.id)) continue;
    const proto = { ...def, kind: 'item', zone: 'xian' };
    world.protos.set(def.id, proto);
    if (world.content?.items && !world.content.items[def.id]) world.content.items[def.id] = { ...proto };
    n++;
  }
  return n;
}

const V126_DROP = Object.freeze({
  low: [...new Set([...DROP_LOW, 'xian/xianyuan-shi-sui', 'xian/wc-mat-xuanzhi-jingshi'])],
  mid: [...new Set([...DROP_MID, 'xian/xianyuan-shi-sui', 'xian/wc-mat-xuantie-xiankui-he', 'xian/wc-mat-xuanzhi-jingshi'])],
  high: [...new Set([...DROP_HIGH, 'xian/xianyuan-shi-sui', 'xian/langxian-yunshi', 'xian/xuanzhen-lingkuang'])],
  top: [...new Set([...DROP_TOP, 'xian/xianyuan-shi-sui', 'xian/langxian-yunshi', 'xian/xuanzhen-lingkuang', 'xian/wc-mat-zhongshui-leizhu'])],
});
const V126_SHOPS = Object.freeze({ low: SHOP_LOW, mid: SHOP_MID, high: SHOP_HIGH, top: SHOP_TOP });
const V126_ZONE = Object.freeze({
  'w-xianjie-linghuan': { label: '靈寰界', tier: 'low', art: 'xiaobeidou-xingyuan-gong', rumor: '靈寰界是真仙初期起點：落魄山谷醒來後可往冷焰宗習《小北斗星元功》，再由古雲海港搭船往黑風群島。' },
  'w-xianjie-beihan': { label: '北寒仙域', tier: 'low', art: 'zhenyan-hualun-jing', rumor: '北寒仙域以燭龍道為首，百里炎道主峰、呼言道人洞府與蒼流宮、伏凌宗各據一方；玄冰重水潭藏重水真輪機緣。' },
  'w-xianjie-heifeng': { label: '黑風海域', tier: 'low', art: 'wuchang-niying-bu', rumor: '黑風海域群島暗市林立：烏蒙島祖神殿可求無常盟面具，黑風島大拍賣會競拍重水雷珠，紅月島集市則多古修遺寶傳聞。' },
  'w-xianjie-minghan': { label: '冥寒仙府', tier: 'mid', art: 'minghan-xuanbing-jue', rumor: '冥寒仙府乃冥寒仙君大羅洞府，劍閣、丹閣、歲月大陣與深淵底部皆藏玄冰機緣，北寒四宗正聯合探索。' },
  'w-xianjie-heishan': { label: '黑山仙域', tier: 'mid', art: 'tiansha-zhenyugong', rumor: '黑山仙域有聚琨城玉昆樓拍賣會、火葉宗丹爐與水衍宮時光遺址；閒雲山虞子期別院亦在左近。' },
  'w-xianjie-jinyuan': { label: '大金源仙域', tier: 'mid', art: 'jinyuan-fenguang-jianjue', rumor: '大金源仙域以金源仙宮為尊，菩薩宴結識東方白與赤夢；逍遙宮紫靈、九元觀妙法仙尊的線索也在這片仙域。' },
  'w-xianjie-taisui': { label: '太歲仙府', tier: 'mid', art: 'tiansha-zhenyugong', rumor: '太歲仙府十八層古廟層層凶險，不老泉與火歲蟲巢藏玄機；核心寶庫須集齊三關戰果方可開啟。' },
  'w-xianjie-manhuang': { label: '蠻荒界域', tier: 'high', art: 'zhenling-wanxiang-shen', rumor: '蠻荒界域八荒山真靈王盟與天狐族並立，真言門古遺跡散落殘破時間長廊與寶輪殘殿，蠻荒大戰前線殺機四伏。' },
  'w-xianjie-heitu': { label: '古雲大陸', tier: 'mid', art: 'wuchang-niying-bu', rumor: '古雲大陸黑土仙域是無常盟總壇所在，萬寶仙樓、百造山煉器谷、古雲城坊市與傳送廣場商旅不絕。' },
  'w-xianjie-zhongtu': { label: '中土仙域', tier: 'high', art: 'jiuyuan-suotian-zhen', rumor: '中土仙域為仙界核心：九元城百域天材拍賣會、九元觀鎖天陣、無常盟天字號總部與天庭凌霄外殿皆在境內。' },
  'w-xianjie-moyu': { label: '聖界魔域', tier: 'mid', art: 'xuansha-potian-zhua', rumor: '聖界魔域有聖域黑曜城與十三皇族大道；玄城骨千尋、傀城厄膾互爭高下，石家空間秘殿與上古魔尊遺蛻亦藏於此。' },
  'w-xianjie-jilin': { label: '積鱗空境', tier: 'high', art: 'xuansha-potian-zhua', rumor: '積鱗空境有五城會武與玄煞晶脈，黑霧海星隼飛舟往來玄城傀城；雲橋靈泉一帶妖獸極多。' },
  'w-xianjie-huijie': { label: '灰界', tier: 'high', art: 'jiuyou-yinsha-zhang', rumor: '灰界九幽魔城、黑河渡口與洗魂池陰煞漫天；修羅城血滴坊市暗藏無常盟耳目，反天庭密謀在暗廳流傳。' },
  'w-xianjie-lunhui': { label: '輪迴殿總域', tier: 'top', art: 'liudao-lunhui-gong', rumor: '輪迴殿總域有六道輪迴盤大殿、輪迴判官殿與前世韓立時間密室；三法合一與前世因果之謎盡藏其中。' },
  'w-xianjie-beiming': { label: '北冥虛空', tier: 'top', art: 'yingang-kongjian-jue', rumor: '北冥與無盡虛空星海有跨界陣、返靈界與返人界空間節點；虛空巨獸與界外天魔徘徊於星辰航道之間。' },
  'w-xianjie-tianting': { label: '天庭', tier: 'top', art: 'shijian-jingzhi-lingyu', rumor: '天庭三十六重天有凌霄主殿、時間晶壁殿與三屍問道台；道祖古或今鎮守終局古戰場，時間法則威壓萬界。' },
});

const v126Specs = {};
const v126Push = (zone, spec) => {
  if (!v126Specs[zone]) v126Specs[zone] = [];
  v126Specs[zone].push(Object.freeze(spec));
};

// 模板 1：仙城街道／坊市／客棧／渡口
const v126City = (zone, room, kind, name, level) => {
  const meta = V126_ZONE[zone];
  const key = `v126-${room}`;
  const ask = { 來歷: `${name}：${meta.label}常駐修士。`, 區域傳聞: meta.rumor, 傳聞: meta.rumor, 仙界: meta.rumor };
  if (kind === 'patrol') {
    v126Push(zone, N(key, room, name, `${meta.label}巡城仙衛`, level, {
      cat: 'sword', flags: ['mob'], drops: V126_DROP[meta.tier], art: meta.art,
      desc: `${name}披甲巡行${meta.label}街衢坊市，仙目如電，專查形跡可疑的過客與越界修士，是維持城坊秩序的駐城仙衛。`,
      ask: { 來歷: `${name}：${meta.label}駐城巡城仙衛。`, 仙界: meta.rumor },
    }));
  } else if (kind === 'peddler') {
    v126Push(zone, N(key, room, name, `${meta.label}散仙貨郎`, level, {
      flags: ['shopkeeper', 'guide'], shop: V126_SHOPS[meta.tier], art: meta.art,
      desc: `${name}挑著貨擔走街串巷，仙材、玉簡、丹藥與煉器材料樣樣齊備，對${meta.label}行情與祕聞最是靈通。`,
      ask,
    }));
  } else if (kind === 'story') {
    v126Push(zone, N(key, room, name, `${meta.label}說書人／情報茶客`, level, {
      flags: ['guide'], art: meta.art,
      desc: `${name}在茶肆酒樓間說書論道，把${meta.label}各地的傳聞與祕辛說得活靈活現，往來修士常圍坐打聽消息。`,
      ask,
    }));
  } else {
    v126Push(zone, N(key, room, name, `${meta.label}丹符小販`, level, {
      flags: ['shopkeeper'], shop: V126_SHOPS[meta.tier], art: meta.art,
      desc: `${name}守著丹藥符籙小攤，培元丹、金魂丹、仙符玉簡與應急丹藥一應俱全，專做往來修士的補給生意。`,
      ask,
    }));
  }
};

// 模板 2：宗門外院／殿堂／修行地
const v126Steward = (zone, room, name, title, level, art, sectName) => {
  const meta = V126_ZONE[zone];
  v126Push(zone, N(`v126-${room}`, room, name, title, level, {
    flags: ['guide'], cat: 'spells', art,
    desc: `${name}值守${sectName}殿堂外院，替師長接待來客、指點門規與修煉事宜；${meta.label}各宗動向多經其手。`,
    ask: { 來歷: `${name}：${sectName}${title}。`, 宗門: `${sectName}位於${meta.label}，門中功法與長老師承可向本門打聽。`, 區域傳聞: meta.rumor },
  }));
};
const v126Disciple = (zone, room, name, level, arts, sectName, cat = 'spells') => {
  const meta = V126_ZONE[zone];
  v126Push(zone, N(`v126-${room}`, room, name, name, level, {
    cat, flags: ['mob'], arts: Array.isArray(arts) ? arts : [arts], drops: V126_DROP[meta.tier],
    desc: `${name}在${meta.label}${sectName}外院演武修行，專修本門仙術，見同道友訪客便抱拳切磋，仙光流轉不息。`,
    ask: { 來歷: `${name}：${sectName}弟子。`, 宗門: `${sectName}門規嚴整；潛心修煉本門仙術，可與同門切磋印證。`, 仙界: meta.rumor },
  }));
};

// 模板 3：荒原／海域／秘境／深淵常規練功怪
const v126Mob = (zone, room, name, level, { cat = 'spells', arts = null, tier = null, animal = false } = {}) => {
  const meta = V126_ZONE[zone];
  v126Push(zone, N(`v126-${room}`, room, name, `${meta.label}${animal ? '靈獸' : '守衛'}`, level, {
    cat: animal && cat === 'spells' ? 'unarmed' : cat,
    flags: animal ? ['animal', 'mob'] : ['mob'],
    drops: V126_DROP[tier || meta.tier],
    ...(arts ? { arts: Array.isArray(arts) ? arts : [arts] } : { art: meta.art }),
    desc: `${name}盤踞${meta.label}荒原／海域／秘境一帶，${animal ? '獸瞳森寒，嗅到生人氣息便猛然撲擊' : '周身仙靈力流轉，對闖入領地的修士毫不留情'}；擊殺可獲仙元石碎塊與煉器材料。`,
    ask: { 來歷: `${name}：${meta.label}${animal ? '靈獸' : '守衛／劫修'}。`, 仙界: meta.rumor },
  }));
};

// 模板 4：高階禁地／古陣／遺跡守陣古傀儡與道祖殘影精英
const v126Elite = (zone, room, name, title, level, arts, drops, desc, cat = 'spells') => {
  const meta = V126_ZONE[zone];
  v126Push(zone, N(`v126-${room}`, room, name, title, level, {
    cat, flags: ['elite', 'mob'], arts: Array.isArray(arts) ? arts : [arts], drops,
    desc,
    ask: { 來歷: `${name}：${title}。`, 仙界: meta.rumor },
  }));
};

// ── 中土仙域（20 空房）─────────────────────────────────────────────────────
v126City('w-xianjie-zhongtu', 'zhongtu-teleport-city', 'patrol', '中土傳送巨城巡城仙衛', 3380);
v126City('w-xianjie-zhongtu', 'xianyu-avenue', 'story', '仙域大道說書仙翁', 3360);
v126City('w-xianjie-zhongtu', 'jiancha-envoy-office', 'patrol', '監察仙使署值衛仙官', 3420);
v126City('w-xianjie-zhongtu', 'tianting-reception-terrace', 'story', '天庭接引台情報茶客', 3400);
v126City('w-xianjie-zhongtu', 'jiuyuan-city', 'vendor', '九元城丹符小販', 3440);
v126City('w-xianjie-zhongtu', 'wuchang-sky-headquarters', 'peddler', '無常盟天字號散仙貨郎', 3460);
v126City('w-xianjie-zhongtu', 'zhongtu-north-gate', 'patrol', '中土北天門巡城仙衛', 3500);
v126City('w-xianjie-zhongtu', 'zhongtu-south-gate', 'patrol', '中土南天門巡城仙衛', 3520);
v126Disciple('w-xianjie-zhongtu', 'jiuyuan-gate', '九元觀守山弟子', 3340, ['jiuyuan-suotian-zhen', 'xuantian-yubao-jue'], '九元觀');
v126Steward('w-xianjie-zhongtu', 'waiguan-lecture-square', '九元觀外觀執事', '外觀演道坪執事', 3400, 'xuantian-yubao-jue', '九元觀');
v126Disciple('w-xianjie-zhongtu', 'jiuyuan-star-terrace', '九元觀觀星弟子', 3460, ['jiuyuan-suotian-zhen', 'xuantian-yubao-jue'], '九元觀');
v126Steward('w-xianjie-zhongtu', 'tianting-lingxiao-outer-hall', '天庭凌霄外殿執事', '凌霄外殿執事', 3600, 'shijian-jingzhi-lingyu', '天庭');
v126Steward('w-xianjie-zhongtu', 'zhongtu-crane-pavilion', '中土仙鶴閣執事', '仙鶴閣執事', 3420, 'xiaoyao-liuyun-jianzhen', '中土仙鶴閣');
v126Disciple('w-xianjie-zhongtu', 'zhongtu-star-observatory', '中土觀星台弟子', 3440, ['shijian-jingzhi-lingyu'], '中土觀星台');
v126Steward('w-xianjie-zhongtu', 'zhongtu-immortal-stage', '中土升仙台接引執事', '升仙台接引執事', 3400, 'xiaoyao-liuyun-jianzhen', '中土升仙台');
v126Steward('w-xianjie-zhongtu', 'zhongtu-ancestral-shrine', '中土仙祖祠守祠執事', '仙祖祠守祠執事', 3480, 'xuantian-yubao-jue', '中土仙祖祠');
v126Mob('w-xianjie-zhongtu', 'backmountain-escape-passage', '後山密道伏殺劫修', 3350, { cat: 'sword', arts: ['jiuyou-suoming-ci'], tier: 'high' });
v126Mob('w-xianjie-zhongtu', 'xuantian-gourd-vault', '玄天葫蘆秘庫守庫古傀', 3490, { cat: 'unarmed', arts: ['xuansha-potian-zhua'], tier: 'top' });
v126Elite('w-xianjie-zhongtu', 'zhenzong-array-eye', '九元鎖天古傀儡', '九元鎮宗大陣守陣古傀儡', 3500, ['jiuyuan-suotian-zhen', 'xuantian-yubao-jue'],
  [...V126_DROP.top, 'xian/wc-mat-hundun-faze-jinghe'],
  '九元鎮宗大陣陣眼處的守陣古傀儡，傀身刻滿鎖天陣紋，擅以九元鎖天陣困鎖來犯者；傳聞陣眼深處鎮著九元觀歷代陣圖與混沌法則晶核。');
v126Elite('w-xianjie-zhongtu', 'zhangtianping-forbidden-hall', '掌天瓶禁制道祖殘影', '掌天瓶禁制偏殿道祖殘影', 3650, ['shijian-jingzhi-lingyu', 'daxing-wuxing-huanshi-jue'],
  [...V126_DROP.top, 'xian/suiyue-shendeng'],
  '掌天瓶禁制偏殿中凝留的道祖時間殘影，周身時間流速忽快忽慢，舉手便引動時間靈域；遺留歲月神燈等大羅奇物。');

// ── 北寒仙域內陸（7 空房）─────────────────────────────────────────────────
v126City('w-xianjie-beihan', 'beihan-plaza', 'patrol', '北寒傳送坪巡城仙衛', 2160);
v126City('w-xianjie-beihan', 'bingpo-market', 'vendor', '冰魄坊市丹符小販', 2260);
v126Disciple('w-xianjie-beihan', 'zhulong-gate', '燭龍道守山弟子', 2120, ['zhenyan-hualun-jing', 'zhongshui-zhenlun-jianzhen'], '燭龍道', 'sword');
v126Steward('w-xianjie-beihan', 'zhulong-library', '燭龍藏經閣執事', '藏經閣執事', 2400, 'zhenyan-hualun-jing', '燭龍道');
v126Disciple('w-xianjie-beihan', 'cangliu-front-hall', '蒼流宮前殿值守弟子', 2360, ['minghan-xuanbing-jue', 'cangliu-kunlong-zhen'], '蒼流宮');
v126Disciple('w-xianjie-beihan', 'fuling-gate', '伏凌宗守山弟子', 2180, ['fuling-xuansha-jianjue', 'jiuyou-bingsuo-zhen'], '伏凌宗', 'sword');
v126Mob('w-xianjie-beihan', 'blood-sacrifice-altar', '血祀祭壇血煞修', 2320, { cat: 'blade', arts: ['fuling-xuansha-jianjue'], tier: 'mid' });
v126Mob('w-xianjie-beihan', 'beihan-ice-corridor-north', '北寒冰原通道冰狼', 2300, { cat: 'unarmed', tier: 'low', animal: true });
v126Mob('w-xianjie-beihan', 'beihan-ice-corridor-east', '北寒冰原通道雪蠍', 2340, { cat: 'unarmed', tier: 'low', animal: true });
v126Mob('w-xianjie-beihan', 'beihan-sect-buffer-court', '四宗緩衝冰庭守衛傀', 2400, { cat: 'unarmed', tier: 'mid' });
v126Mob('w-xianjie-beihan', 'beihan-snow-pass', '北寒雪徑霜禽', 2320, { cat: 'unarmed', tier: 'low', animal: true });

// ── 黑風海域群島（7 空房）─────────────────────────────────────────────────
v126City('w-xianjie-heifeng', 'heifeng-island-dock', 'story', '黑風群島碼頭說書船夫', 2200);
v126City('w-xianjie-heifeng', 'wumeng-shore-shop', 'peddler', '烏蒙島海貨攤散仙貨郎', 2160);
v126City('w-xianjie-heifeng', 'heifengdao-treasure-house', 'peddler', '黑風島珍寶庫散仙貨郎', 2300);
v126City('w-xianjie-heifeng', 'hongyue-outer-harbor', 'patrol', '紅月島外港巡海仙衛', 2260);
v126City('w-xianjie-heifeng', 'hongyue-market', 'vendor', '紅月島集市丹符小販', 2240);
v126Mob('w-xianjie-heifeng', 'sunke-hideout', '孫克藏身窟劫修餘黨', 2280, { cat: 'blade', arts: ['wuchang-niying-bu'], tier: 'mid' });
v126Mob('w-xianjie-heifeng', 'hongyue-ancient-cave', '古修遺洞守洞古傀', 2400, { cat: 'unarmed', arts: ['xuansha-potian-zhua'], tier: 'high' });

// ── 冥寒仙府（6 空房）─────────────────────────────────────────────────────
v126Steward('w-xianjie-minghan', 'minghan-great-hall', '冥寒仙君大殿守殿執事', '仙君大殿守殿執事', 2700, 'minghan-xuanbing-jue', '冥寒仙府');
v126Disciple('w-xianjie-minghan', 'minghan-star-ice-terrace', '冥寒星冰台值守弟子', 2900, ['minghan-xuanbing-jue', 'cangliu-kunlong-zhen'], '冥寒仙府');
v126Mob('w-xianjie-minghan', 'minghan-demon-sealed-cave', '冥寒鎮魔窟封魔煞靈', 2650, { cat: 'spells', arts: ['jiuyou-yinsha-zhang'], tier: 'mid' });
v126Mob('w-xianjie-minghan', 'minghan-six-wings-ridge', '冥寒六翼嶺玄冰妖蟒', 2800, { cat: 'unarmed', arts: ['minghan-xuanbing-jue'], tier: 'high', animal: true });
v126Mob('w-xianjie-minghan', 'minghan-abyss-upper', '冥寒深淵上層遺骸傀', 2920, { cat: 'unarmed', arts: ['xuhe-huixian-shen'], tier: 'high' });
v126Elite('w-xianjie-minghan', 'minghan-time-array', '冥寒歲月大陣守陣古傀儡', '冥寒歲月大陣守陣古傀儡', 3120, ['minghan-xuanbing-jue', 'shijian-jingzhi-lingyu'],
  [...V126_DROP.top, 'xian/wusheng-minghan-ling'],
  '冥寒歲月大陣樞紐處的守陣古傀儡，傀身覆滿玄冰與歲月陣紋，能錯亂闖陣者光陰感知；鎮守無生冥寒令等仙府核心奇物。');

// ── 黑山仙域（11 空房）────────────────────────────────────────────────────
v126City('w-xianjie-heishan', 'jukun-yukun-tower', 'peddler', '玉昆樓散仙貨郎', 2500);
v126City('w-xianjie-heishan', 'jukun-auction-plaza', 'story', '聚琨拍賣廣場情報茶客', 2520);
v126Disciple('w-xianjie-heishan', 'huoye-gate', '火葉宗守山弟子', 2400, ['tiansha-zhenyugong'], '火葉宗');
v126Steward('w-xianjie-heishan', 'yuyun-hall', '虞子期別院執事', '閒雲山別院執事', 2700, 'tiansha-zhenyugong', '虞子期別院');
v126Steward('w-xianjie-heishan', 'heishan-pill-hall', '黑山丹殿執事', '黑山丹殿執事', 2620, 'tiansha-zhenyugong', '黑山丹殿');
v126Disciple('w-xianjie-heishan', 'heishan-sword-pavilion', '黑山劍閣弟子', 2640, ['fuling-xuansha-jianjue'], '黑山劍閣', 'sword');
v126Steward('w-xianjie-heishan', 'heishan-ancestral-hall', '黑山祖師殿執事', '黑山祖師殿執事', 2680, 'tiansha-zhenyugong', '黑山祖師殿');
v126Mob('w-xianjie-heishan', 'xianyun-hill', '閒雲山靈猿妖獸', 2420, { cat: 'unarmed', tier: 'low', animal: true });
v126Mob('w-xianjie-heishan', 'heishan-ancient-portal', '黑山古傳送陣遊魂', 2600, { cat: 'spells', arts: ['tiansha-zhenyugong'], tier: 'mid' });
v126Mob('w-xianjie-heishan', 'heishan-secret-vault', '黑山秘庫守庫傀儡', 2820, { cat: 'unarmed', arts: ['xuansha-potian-zhua'], tier: 'high' });
v126Elite('w-xianjie-heishan', 'shuiyan-timetemple', '水衍宮時光殿歲月殘影', '水衍宮時光殿歲月殘影', 3100, ['shuiyan-sishi-jue', 'shijian-jingzhi-lingyu'],
  [...V126_DROP.top, 'xian/suiyue-shendeng'],
  '水衍宮時光殿中不散的歲月殘影，借水衍四時訣牽引光陰之水，將闖殿者拖入往昔時流；遺留歲月神燈與大羅奇材。');

// ── 大金源仙域（12 空房）──────────────────────────────────────────────────
v126City('w-xianjie-jinyuan', 'golden-sword-square', 'patrol', '金劍廣場巡城仙衛', 2820);
v126City('w-xianjie-jinyuan', 'liujin-city', 'patrol', '鎏金城巡城仙衛', 2900);
v126City('w-xianjie-jinyuan', 'jinyuan-west-town', 'vendor', '金源西鎮丹符小販', 2800);
v126Disciple('w-xianjie-jinyuan', 'jinyuan-south-gate', '金源仙宮守門弟子', 2820, ['jinyuan-fenguang-jianjue', 'pusa-yin'], '金源仙宮', 'sword');
v126Steward('w-xianjie-jinyuan', 'pusayan-banquet-hall', '菩薩宴大殿執事', '菩薩宴執事', 2840, 'pusa-yin', '金源仙宮');
v126Steward('w-xianjie-jinyuan', 'palace-treasure-pavilion', '仙宮藏寶閣執事', '藏寶閣執事', 2880, 'jinyuan-fenguang-jianjue', '金源仙宮');
v126Steward('w-xianjie-jinyuan', 'nangongwan-memory-pavilion', '南宮婉記憶亭執事', '記憶甦醒亭執事', 2800, 'jinyuan-fenguang-jianjue', '金源仙宮');
v126Disciple('w-xianjie-jinyuan', 'xiaoyao-gate', '逍遙宮守山弟子', 2840, ['xiaoyao-liuyun-jianzhen', 'zidian-xinjing'], '逍遙宮');
v126Disciple('w-xianjie-jinyuan', 'cloud-sword-square', '流雲劍陣坪弟子', 2860, ['xiaoyao-liuyun-jianzhen', 'zidian-xinjing'], '逍遙宮', 'sword');
v126Mob('w-xianjie-jinyuan', 'ancient-lunhui-stele', '古輪迴殘碑輪迴魂影', 2620, { cat: 'spells', arts: ['liudao-lunhui-gong'], tier: 'mid' });
v126Mob('w-xianjie-jinyuan', 'xiaojinyuan-core-vein', '小金源核心靈脈靈獸', 2780, { cat: 'unarmed', tier: 'mid', animal: true });
v126Elite('w-xianjie-jinyuan', 'jinyuan-palace-ruins', '金源仙宮廢墟遺陣殘影', '金源仙宮廢墟遺陣殘影', 2920, ['jinyuan-fenguang-jianjue', 'pusa-yin'],
  [...V126_DROP.top, 'xian/jinyuan-can-jian'],
  '金源仙宮覆滅後遺留的護山劍陣殘影，於斷壁焦柱間重複著最後一戰的劍光；擊破可拾得金源仙宮遺劍與高階仙材。');

// ── 太歲仙府（9 空房）─────────────────────────────────────────────────────
v126City('w-xianjie-taisui', 'taisui-outer-square', 'story', '太歲府外廣場說書人', 2960);
v126Mob('w-xianjie-taisui', 'taisui-ancient-temple-1', '十八層古廟一層傀兵', 2970, { cat: 'unarmed', arts: ['tiansha-zhenyugong'], tier: 'mid' });
v126Mob('w-xianjie-taisui', 'taisui-ancient-temple-6', '十八層古廟六層煞傀', 3060, { cat: 'spells', arts: ['jiuyou-yinsha-zhang'], tier: 'mid' });
v126Mob('w-xianjie-taisui', 'taisui-ancient-temple-12', '十八層古廟十二層骨傀', 3160, { cat: 'unarmed', arts: ['tiansha-zhenyugong'], tier: 'high' });
v126Mob('w-xianjie-taisui', 'taisui-ancient-temple-18', '十八層古廟十八層古傀', 3280, { cat: 'spells', arts: ['jiuyou-yinsha-zhang'], tier: 'high' });
v126Mob('w-xianjie-taisui', 'taisui-amaranth-spring', '不老泉靈泉妖靈', 3000, { cat: 'spells', arts: ['shuiyan-sishi-jue'], tier: 'mid' });
v126Mob('w-xianjie-taisui', 'taisui-worm-king-hive', '火歲蟲巢火歲蟲兵', 3080, { cat: 'unarmed', tier: 'mid', animal: true });
v126Elite('w-xianjie-taisui', 'wankui-corridor', '太歲仙府萬傀長廊古傀儡', '萬傀長廊守廊古傀儡', 3300, ['wankui-yushen-jue', 'qiankui-heji-zhen'],
  [...V126_DROP.top, 'xian/taisui-xuanming-jia'],
  '太歲仙府萬傀長廊的守廊古傀儡，傀身由無數仙傀殘件拼合，能引動千傀合擊陣；鎮守太歲府深處奇物與太歲玄冥甲。');
v126Elite('w-xianjie-taisui', 'taisui-core-vault', '太歲核心寶庫護庫古傀儡', '太歲核心寶庫護庫古傀儡', 3420, ['tiansha-zhenyugong', 'wankui-yushen-jue'],
  [...V126_DROP.top, 'xian/zhenyu-xuansha-bei'],
  '太歲核心寶庫前沉睡的護庫古傀儡，吸收玄煞晶脈煞氣淬成不壞傀身，靠近寶庫者格殺勿論；掉落鎮獄玄煞碑等太乙上品奇物。');

// ── 蠻荒界域（13 空房）────────────────────────────────────────────────────
v126City('w-xianjie-manhuang', 'dahuang-ancestral-square', 'patrol', '大荒祖庭巡城仙衛', 2820);
v126Steward('w-xianjie-manhuang', 'husan-courtyard', '狐三別院執事', '狐三別院管事', 3100, 'qinghu-huanshen-zhen', '狐三別院');
v126Steward('w-xianjie-manhuang', 'true-spirit-alliance-terrace', '真靈王聯軍傳令執事', '聯軍高台傳令執事', 3300, 'bahuang-zhenshi-hou', '真靈王聯軍');
v126Mob('w-xianjie-manhuang', 'bahuang-foothill', '八荒山麓荒原妖狼', 2810, { cat: 'unarmed', tier: 'low', animal: true });
v126Mob('w-xianjie-manhuang', 'true-spirit-totem-road', '真靈圖騰道真靈衛', 2920, { cat: 'unarmed', arts: ['zhenling-wanxiang-shen'], tier: 'mid' });
v126Mob('w-xianjie-manhuang', 'wanling-blood-pool', '萬靈血池血煞妖靈', 3080, { cat: 'spells', arts: ['jiuwei-tianhu-meiyu'], tier: 'mid' });
v126Mob('w-xianjie-manhuang', 'zhenyan-ruin-gate', '真言廢墟山門守門傀兵', 2860, { cat: 'unarmed', arts: ['daxing-wuxing-huanshi-jue'], tier: 'mid' });
v126Mob('w-xianjie-manhuang', 'broken-time-corridor', '殘破時間長廊時光殘影', 3220, { cat: 'spells', arts: ['shijian-jingzhi-lingyu'], tier: 'high' });
v126Mob('w-xianjie-manhuang', 'liuhuo-ruin-hall', '流火殘殿流火餘燼妖', 3120, { cat: 'spells', arts: ['duanshi-liuhuo-ji'], tier: 'high' });
v126Mob('w-xianjie-manhuang', 'huanchen-earth-hall', '幻塵土殿幻塵土傀', 3140, { cat: 'unarmed', arts: ['huanchen-baodian'], tier: 'high' });
v126Mob('w-xianjie-manhuang', 'tianhu-ancestral-forbidden-forest', '天狐祖地禁林九尾幻獸', 3360, { cat: 'unarmed', arts: ['jiuwei-tianhu-meiyu'], tier: 'high', animal: true });
v126Mob('w-xianjie-manhuang', 'manhuang-war-core', '蠻荒大戰核心戰場煞兵', 3520, { cat: 'blade', arts: ['bahuang-zhenshi-hou'], tier: 'top' });
v126Elite('w-xianjie-manhuang', 'zhenyan-treasure-wheel-ruin', '真言寶輪道祖殘影', '真言寶輪殘殿道祖殘影', 3480, ['daxing-wuxing-huanshi-jue', 'zhenyan-baolun-wuxing-lingyu'],
  [...V126_DROP.top, 'xian/daxing-wuxing-yujian'],
  '真言寶輪殘殿中不滅的道祖講道殘影，以五行時間靈域鎮守殘殿，威壓如真言門祖師親臨；遺留《大五行幻世訣》合卷等大羅功法。');

// ── 古雲大陸與黑土仙域（11 空房）─────────────────────────────────────────
v126City('w-xianjie-heitu', 'heifeng-south-gate', 'patrol', '古雲大陸黑風城南門巡衛', 2320);
v126City('w-xianjie-heitu', 'wanbao-tower', 'peddler', '萬寶仙樓散仙貨郎', 2480);
v126City('w-xianjie-heitu', 'space-turbulence-ferry', 'story', '空間亂流渡口說書渡夫', 2500);
v126City('w-xianjie-heitu', 'guyun-city-gate', 'patrol', '古雲城門巡衛', 2360);
v126City('w-xianjie-heitu', 'guyun-clan-street', 'story', '古雲世家街情報茶客', 2340);
v126City('w-xianjie-heitu', 'heitu-teleport-plaza', 'patrol', '黑土傳送廣場巡衛', 2440);
v126City('w-xianjie-heitu', 'heitu-mask-broker-gallery', 'peddler', '黑土面具經紀貨郎', 2460);
v126Disciple('w-xianjie-heitu', 'guyun-sword-school', '古雲劍塾教習', 2420, ['fuling-xuansha-jianjue', 'xiaoyao-liuyun-jianzhen'], '古雲劍塾', 'sword');
v126Mob('w-xianjie-heitu', 'baizao-foothill', '百造山山麓礦妖', 2380, { cat: 'unarmed', tier: 'low', animal: true });
v126Mob('w-xianjie-heitu', 'tianting-wanted-steles', '天庭通緝碑林伏兵', 2620, { cat: 'blade', arts: ['jiuyou-suoming-ci'], tier: 'high' });
v126Mob('w-xianjie-heitu', 'heitu-secret-vault', '黑土秘庫守庫傀儡', 2660, { cat: 'unarmed', arts: ['xuansha-potian-zhua'], tier: 'high' });

// ── 靈寰界與飛昇殘域（6 空房）─────────────────────────────────────────────
v126City('w-xianjie-linghuan', 'guyun-harbor', 'patrol', '古雲海港關巡衛', 2070);
v126City('w-xianjie-linghuan', 'fushan-west-street', 'peddler', '浮山城西街散仙貨郎', 2050);
v126City('w-xianjie-linghuan', 'inn-cellar', 'story', '高升客棧無常暗窖說書人', 2060);
v126City('w-xianjie-linghuan', 'linghuan-dais', 'patrol', '靈寰飛昇台接引仙衛', 2080);
v126Disciple('w-xianjie-linghuan', 'lengyan-gate', '冷焰宗守山弟子', 2040, ['xiaobeidou-xingyuan-gong', 'beidou-suixing-quan'], '冷焰宗', 'unarmed');
v126Mob('w-xianjie-linghuan', 'luopo-valley', '落魄山谷野狼', 2035, { cat: 'unarmed', tier: 'low', animal: true });

// ── 聖界魔域（13 空房）────────────────────────────────────────────────────
v126City('w-xianjie-moyu', 'holy-obsidian-city', 'patrol', '聖域黑曜城巡城魔衛', 2720);
v126City('w-xianjie-moyu', 'thirteen-clans-avenue', 'story', '十三皇族大道情報魔修', 2760);
v126City('w-xianjie-moyu', 'xuansha-square', 'patrol', '玄煞廣場巡城衛', 2820);
v126Steward('w-xianjie-moyu', 'shijia-ancestral-court', '石家祖庭前院執事', '石家祖庭執事', 2900, 'yingang-kongjian-jue', '石家祖庭');
v126Disciple('w-xianjie-moyu', 'shijia-space-hall', '石家空間秘殿弟子', 2960, ['yingang-kongjian-jue', 'shengmo-liekong-zhan'], '石家', 'blade');
v126Disciple('w-xianjie-moyu', 'xuancheng-iron-gate', '玄城守門弟子', 2850, ['xuansha-potian-zhua', 'xuancheng-xuesha-dun'], '玄城', 'unarmed');
v126Disciple('w-xianjie-moyu', 'kuicheng-bronze-gate', '傀城守門弟子', 3020, ['qiankui-heji-zhen', 'wankui-yushen-jue'], '傀城');
v126Steward('w-xianjie-moyu', 'immortal-puppet-core-forge', '仙傀核心煉造窟匠師', '仙傀核心煉造窟匠師', 3060, 'wankui-yushen-jue', '仙傀煉造窟');
v126Disciple('w-xianjie-moyu', 'ten-thousand-puppet-array-terrace', '萬傀演陣台弟子', 3080, ['qiankui-heji-zhen', 'wankui-yushen-jue'], '傀城');
v126Mob('w-xianjie-moyu', 'xuancheng-scout-tower', '玄城斥候哨兵', 2840, { cat: 'sword', arts: ['xuansha-potian-zhua'], tier: 'mid' });
v126Mob('w-xianjie-moyu', 'twin-city-buffer-valley', '雙城交界緩衝谷劫修', 3000, { cat: 'blade', arts: ['xuansha-potian-zhua'], tier: 'high' });
v126Mob('w-xianjie-moyu', 'moyu-space-rift', '魔域空間裂隙魔獸', 2700, { cat: 'unarmed', arts: ['xuhe-huixian-shen'], tier: 'mid', animal: true });
v126Mob('w-xianjie-moyu', 'ancient-demon-remains-altar', '上古魔尊遺蛻魔影', 3360, { cat: 'spells', arts: ['jiuyou-yinsha-zhang'], tier: 'top' });

// ── 積鱗空境（3 空房）─────────────────────────────────────────────────────
v126Mob('w-xianjie-jilin', 'xuansha-crystal-vein', '玄煞晶脈深窟晶煞巨獸', 3180, { cat: 'unarmed', tier: 'high', animal: true });
v126Mob('w-xianjie-jilin', 'jilin-spirit-spring', '積鱗靈泉靈泉蛟', 3220, { cat: 'unarmed', arts: ['minghan-xuanbing-jue'], tier: 'high', animal: true });
v126Mob('w-xianjie-jilin', 'jilin-cloud-bridge', '積鱗雲橋雲橋妖禽', 3260, { cat: 'unarmed', arts: ['xuansha-potian-zhua'], tier: 'high', animal: true });

// ── 灰界與修羅城（10 空房）────────────────────────────────────────────────
v126City('w-xianjie-huijie', 'jiuyou-demon-city', 'patrol', '九幽魔城巡城魔衛', 3220);
v126City('w-xianjie-huijie', 'heihe-ferry', 'story', '黑河渡口說書艄公', 3260);
v126City('w-xianjie-huijie', 'xuedi-market', 'vendor', '修羅城血滴坊市丹符小販', 3320);
v126Disciple('w-xianjie-huijie', 'jiuyou-palace-front', '九幽魔宮前殿守衛', 3300, ['jiuyou-yinsha-zhang', 'xuhe-huixian-shen'], '九幽魔宮', 'unarmed');
v126Steward('w-xianjie-huijie', 'heihe-tianzun-hall', '黑河天尊殿執事', '黑河天尊殿執事', 3380, 'jiuyou-yinsha-zhang', '黑河天尊殿');
v126Steward('w-xianjie-huijie', 'shengyu-secret-courtyard', '修羅城聖域密院執事', '聖域密院執事', 3450, 'jiuyou-yinsha-zhang', '修羅城聖域密院');
v126Mob('w-xianjie-huijie', 'tian-gui-camp', '天鬼暗營天鬼兵', 3250, { cat: 'blade', arts: ['jiuyou-suoming-ci'], tier: 'mid' });
v126Mob('w-xianjie-huijie', 'gray-intel-vault', '灰界情報庫暗衛', 3340, { cat: 'spells', arts: ['wuchang-niying-bu'], tier: 'high' });
v126Mob('w-xianjie-huijie', 'huijie-soul-cleansing-pool', '灰界洗魂池洗魂煞靈', 3480, { cat: 'spells', arts: ['jiuyou-yinsha-zhang'], tier: 'high' });
v126Elite('w-xianjie-huijie', 'huijie-yinyang-rift', '灰界陰陽裂隙守界古傀', '灰界陰陽裂隙守界古傀', 3380, ['jiuyou-yinsha-zhang', 'xuhe-huixian-shen'],
  [...V126_DROP.top, 'xian/xisha-qingling-ye'],
  '灰界陰陽裂隙深處的守界古傀，半身陰煞半身灰仙，借裂隙之力封鎖兩界通道；守護洗煞清靈液等高階奇物。');

// ── 輪迴殿總域（8 空房）───────────────────────────────────────────────────
v126Steward('w-xianjie-lunhui', 'jiaosan-council-hall', '蛟三聖女議事廳執事', '聖女議事廳執事', 3700, 'liudao-lunhui-gong', '蛟三聖女議事廳');
v126Steward('w-xianjie-lunhui', 'anti-tianting-point-terrace', '反天庭聯盟點將台傳令執事', '點將台傳令執事', 3820, 'liudao-lunhui-gong', '反天庭聯盟');
v126Steward('w-xianjie-lunhui', 'lunhui-judgement-hall', '輪迴判官殿執事', '輪迴判官殿執事', 3780, 'liudao-lunhui-gong', '輪迴判官殿');
v126Mob('w-xianjie-lunhui', 'heavenly-lunhui-pool', '天道輪迴池輪迴魂影', 3760, { cat: 'spells', arts: ['liudao-lunhui-gong'], tier: 'high' });
v126Mob('w-xianjie-lunhui', 'huijie-manhuang-camp', '灰界蠻荒聯軍營卒', 3800, { cat: 'blade', arts: ['lunhui-niguang-zhan'], tier: 'high' });
v126Mob('w-xianjie-lunhui', 'cross-tianting-raid-portal', '跨天庭突襲傳送陣伏兵', 3980, { cat: 'sword', arts: ['lunhui-niguang-zhan'], tier: 'top' });
v126Elite('w-xianjie-lunhui', 'six-path-wheel-hall', '六道輪迴盤大殿守輪古傀', '六道輪迴盤大殿守輪古傀儡', 3880, ['liudao-lunhui-gong', 'lunhui-niguang-zhan'],
  [...V126_DROP.top, 'xian/liudao-lunhui-pan'],
  '六道輪迴盤大殿的守輪古傀儡，傀身六臂各結一道輪迴印，能牽引六道業力鎮壓闖殿者；遺留六道輪迴盤分盤等大羅仙器。');
v126Elite('w-xianjie-lunhui', 'zhangtianping-awaken-altar', '掌天瓶靈覺醒壇道祖殘影', '掌天瓶靈覺醒壇道祖殘影', 3980, ['shijian-jingzhi-lingyu', 'liudao-lunhui-gong'],
  [...V126_DROP.top, 'xian/suiyue-shendeng'],
  '掌天瓶靈覺醒壇上留駐的道祖時間殘影，周身瓶影沉浮、光陰倒轉，警醒來者前世今生因果；遺留歲月神燈與大羅奇物。');

// ── 北冥與無盡虛空星海（3 空房）───────────────────────────────────────────
v126Mob('w-xianjie-beiming', 'beiming-lingjie-node', '返靈界空間節點虛空獸', 3320, { cat: 'unarmed', arts: ['yingang-kongjian-jue'], tier: 'high', animal: true });
v126Mob('w-xianjie-beiming', 'beiming-renjie-node', '返人界空間節點虛空獸', 3420, { cat: 'unarmed', arts: ['yingang-kongjian-jue'], tier: 'high', animal: true });
v126Elite('w-xianjie-beiming', 'beiming-void-array', '跨界虛空陣守陣古傀儡', '跨界虛空陣守陣古傀儡', 3620, ['yingang-kongjian-jue', 'shengmo-liekong-zhan'],
  [...V126_DROP.top, 'xian/shikongjie-zhanji'],
  '跨界虛空陣中央的守陣古傀儡，傀身鑲嵌空間法則晶核，能折疊虛空封死退路；鎮守石空解聖魔戰戟等大羅上品仙器。');

// ── 天庭三十六重天（8 空房）───────────────────────────────────────────────
v126Steward('w-xianjie-tianting', 'good-corpse-terrace', '善屍問道台執事', '善屍問道台執事', 4160, 'shijian-jingzhi-lingyu', '善屍問道台');
v126Steward('w-xianjie-tianting', 'evil-corpse-terrace', '惡屍問道台執事', '惡屍問道台執事', 4160, 'shijian-jingzhi-lingyu', '惡屍問道台');
v126Steward('w-xianjie-tianting', 'self-corpse-terrace', '自我屍問道台執事', '自我屍問道台執事', 4160, 'tiandao-caijue-yin', '自我屍問道台');
v126Mob('w-xianjie-tianting', 'tianting-thirtythird-heaven', '天庭三十三重天罡風衛', 4220, { cat: 'spells', arts: ['shijian-jingzhi-lingyu'], tier: 'top' });
v126Mob('w-xianjie-tianting', 'tianting-thirtysixth-heaven', '天庭三十六重天星罡衛', 4360, { cat: 'spells', arts: ['tiandao-caijue-yin'], tier: 'top' });
v126Mob('w-xianjie-tianting', 'tianting-dao-arena', '天庭道祖演法台道祖法影', 4400, { cat: 'spells', arts: ['shijian-jingzhi-lingyu'], tier: 'top' });
v126Mob('w-xianjie-tianting', 'tianting-final-battlefield', '天庭終局古戰場煞兵', 4500, { cat: 'sword', arts: ['tiandao-caijue-yin'], tier: 'top' });
v126Elite('w-xianjie-tianting', 'tianting-daoist-array', '天庭道祖大陣守陣古傀', '天庭道祖大陣守陣古傀儡', 4440, ['shijian-jingzhi-lingyu', 'tiandao-caijue-yin'],
  [...V126_DROP.top, 'xian/zhanshanshi-xiang'],
  '天庭道祖大陣核心的守陣古傀，傀身流轉時間與天道雙重法則，鎮壓一切妄闖天庭禁地者；守護斬三屍問道香等高階奇物。');

export const XIANJIE_FILL_V126 = Object.freeze(Object.fromEntries(
  Object.entries(v126Specs).map(([zid, list]) => [zid, Object.freeze(list)]),
));

// v125：積鱗空境／北冥虛空守關 Boss 索引（由 XIANJIE_FILL_NPCS 過濾 boss+main 規格推導，測試與 nav／quest 可查）。
export const XIANJIE_ZONE_BOSSES = Object.freeze(Object.fromEntries(
  ['w-xianjie-jilin', 'w-xianjie-beiming'].map((zid) => [zid, Object.freeze(
    (XIANJIE_FILL_NPCS[zid] || [])
      .filter((s) => (s.flags || []).includes('boss') && (s.flags || []).includes('main'))
      .map((s) => Object.freeze({ key: s.key, room: s.room, name: s.name, title: s.title, level: s.level })),
  )]),
));

export default XIANJIE_FILL_NPCS;
