// 凡人修仙傳・靈界篇 v2.2：八大板塊的顯式 2D／垂直地理、互逆出口與跨大陸傳送陣。
// 座標慣例：x 向東為正、向西為負；y 向南（凡人小鎮方向）為正、向北（蠻荒方向）為負；
// z 為垂直高度（正為上層、負為地淵），地表為 0。所有 room id 均為 zone 內本地 id。
//
// 本檔只宣告資料，不依賴世界是否已載入；applyLingjieV22Geography 在 v2.1 建完房後覆寫座標和 exits。

export const LINGJIE_FLOOR_NAMES = Object.freeze({
  'w-lingjie-tianyuan': Object.freeze({
    '0': '地面・天淵城／東海／西境', '-1': '地淵・一至三層', '-2': '地淵・四至五層', '-3': '地淵・六至七層與冥河',
  }),
});

export const LINGJIE_GEOGRAPHY = Object.freeze({
  'w-lingjie-mortal': {
    name: '風元大陸・南疆凡人鎮與四宗外城',
    coords: {
      'border-town': [0, 6], 'border-inn': [-1, 6], 'spirit-spring-creek': [0, 7], 'spirit-herb-fields': [1, 6], 'clan-root-hall': [0, 5],
      'village-bamboo-grove': [-1, 7], 'mortal-militia-yard': [1, 7],
      'taiyi-outer-gate': [2, 5], 'taiyi-sun-hall': [3, 5],
      'xiaoji-frost-path': [-2, 4], 'xiaoji-ice-palace': [-3, 4],
      'dayan-bamboo-ridge': [-2, 6], 'dayan-puppet-hall': [-3, 6],
      'tianmo-ash-valley': [-2, 7], 'tianmo-altar': [-3, 8],
      'outer-rogue-market': [0, 4], 'rogue-teahouse': [1, 4],
      'tianyuan-outer-yard': [0, 3], 'outer-dormitory': [-1, 3], 'body-tempering-spring': [1, 3], 'outer-teleport-square': [0, 2],
      'qingxi-herb-valley': [2, 4], 'qingxi-deep-gorge': [3, 4], 'spirit-beast-woods': [2, 3], 'spirit-beast-deep': [3, 3],
      'low-spirit-mine': [-2, 3], 'low-spirit-mine-deep': [-3, 3], 'spirit-gathering-tower': [-1, 2],
    },
    edges: [
      ['border-town', 'border-inn', 'west', 'east'], ['border-town', 'spirit-spring-creek'], ['border-town', 'spirit-herb-fields'], ['border-town', 'clan-root-hall'],
      ['border-inn', 'village-bamboo-grove'], ['border-inn', 'dayan-bamboo-ridge'],
      ['spirit-spring-creek', 'village-bamboo-grove'], ['spirit-spring-creek', 'mortal-militia-yard'],
      ['spirit-herb-fields', 'mortal-militia-yard'], ['village-bamboo-grove', 'tianmo-ash-valley', 'west', 'east'],
      ['clan-root-hall', 'outer-rogue-market'], ['outer-rogue-market', 'rogue-teahouse'], ['rogue-teahouse', 'taiyi-outer-gate', 'northeast', 'southwest'],
      ['taiyi-outer-gate', 'taiyi-sun-hall'], ['rogue-teahouse', 'qingxi-herb-valley', 'east', 'west'],
      ['qingxi-herb-valley', 'qingxi-deep-gorge'], ['qingxi-herb-valley', 'spirit-beast-woods'], ['qingxi-deep-gorge', 'spirit-beast-deep'],
      ['spirit-beast-woods', 'spirit-beast-deep'],
      ['clan-root-hall', 'xiaoji-frost-path', 'southwest', 'northeast'], ['xiaoji-frost-path', 'xiaoji-ice-palace'],
      ['xiaoji-frost-path', 'low-spirit-mine', 'south', 'north'], ['low-spirit-mine', 'low-spirit-mine-deep'],
      ['outer-rogue-market', 'tianyuan-outer-yard'], ['tianyuan-outer-yard', 'outer-dormitory'], ['tianyuan-outer-yard', 'body-tempering-spring'],
      ['tianyuan-outer-yard', 'outer-teleport-square'], ['outer-dormitory', 'spirit-gathering-tower', 'south', 'north'], ['spirit-gathering-tower', 'outer-teleport-square', 'east', 'west'],
      ['dayan-bamboo-ridge', 'dayan-puppet-hall'], ['dayan-bamboo-ridge', 'tianmo-ash-valley', 'south', 'north'],
      ['tianmo-ash-valley', 'tianmo-altar', 'southwest', 'northeast'],
      ['spirit-beast-woods', 'body-tempering-spring', 'west', 'east'],
      ['outer-dormitory', 'outer-teleport-square', 'southeast', 'northwest'],
    ],
  },
  'w-lingjie-tianyuan': {
    name: '風元大陸・天淵城、東海聖島、西境天靈城與地淵',
    floorNames: { '0': '地面・天淵城／東海／西境', '-1': '地淵・一至三層', '-2': '地淵・四至五層', '-3': '地淵・六至七層與冥河' },
    coords: {
      'tianyuan-south-gate': [0, 1], 'tianyuan-outer-market': [0, 0], 'tianyuan-elder-hall': [0, -1], 'qingming-hall': [1, 0], 'qingming-barracks': [1, -1],
      'baizao-pavilion': [-1, 0], 'baizao-forge': [-1, -1], 'tianyuan-zuixian-inn': [1, 1], 'tianyuan-teleport-hall': [2, -1], 'feisheng-platform': [0, -2],
      'shengdao-pier': [3, 0], 'shengdao-square': [4, 0], 'shengdao-hall': [5, 0], 'qingyuan-mountain-gate': [4, -1], 'qingyuan-palace': [4, -2],
      'tianling-border': [-2, 0], 'tianling-market': [-3, 0], 'tianling-palace': [-4, 0], 'wanyao-valley-outer': [-3, 1], 'wanyao-valley': [-4, 1],
      'yaoxue-pool': [-4, -1], 'ice-phoenix-peak': [-4, -2],
      'diyuan-gate': [-1, 1, 0], 'diyuan-layer-1': [-1, 1, -1], 'diyuan-layer-4': [-1, 1, -2], 'diyuan-lair': [-1, 1, -3], 'minghe-bank': [0, 1, -3], 'minghe-island': [1, 1, -3],
    },
    edges: [
      ['tianyuan-south-gate', 'tianyuan-outer-market'], ['tianyuan-south-gate', 'tianyuan-zuixian-inn'], ['tianyuan-south-gate', 'diyuan-gate'],
      ['tianyuan-outer-market', 'tianyuan-elder-hall'], ['tianyuan-outer-market', 'qingming-hall'], ['tianyuan-outer-market', 'baizao-pavilion'], ['tianyuan-outer-market', 'tianyuan-zuixian-inn', 'southeast', 'northwest'],
      ['tianyuan-elder-hall', 'feisheng-platform'], ['tianyuan-elder-hall', 'qingming-barracks'], ['tianyuan-elder-hall', 'baizao-forge'],
      ['qingming-hall', 'qingming-barracks'], ['qingming-hall', 'tianyuan-zuixian-inn'], ['qingming-hall', 'shengdao-pier', 'east', 'west'],
      ['qingming-barracks', 'tianyuan-teleport-hall'], ['baizao-pavilion', 'baizao-forge'], ['baizao-pavilion', 'tianling-border'],
      ['shengdao-pier', 'shengdao-square'], ['shengdao-square', 'shengdao-hall'], ['shengdao-square', 'qingyuan-mountain-gate'], ['qingyuan-mountain-gate', 'qingyuan-palace'],
      ['tianling-border', 'tianling-market'], ['tianling-market', 'tianling-palace'], ['tianling-market', 'wanyao-valley-outer'], ['wanyao-valley-outer', 'wanyao-valley'],
      ['tianling-palace', 'yaoxue-pool'], ['yaoxue-pool', 'ice-phoenix-peak'],
      ['diyuan-gate', 'diyuan-layer-1'], ['diyuan-layer-1', 'diyuan-layer-4'], ['diyuan-layer-4', 'diyuan-lair'], ['diyuan-lair', 'minghe-bank'], ['minghe-bank', 'minghe-island'],
    ],
  },
  'w-lingjie-fengyuan-clans': {
    name: '風元大陸・異族四境',
    coords: {
      'feiling-border-gate': [4, -4], 'feiling-sacred-city': [6, -4], 'feiling-training-ground': [5, -4], 'feiling-teleport-array': [7, -5],
      'tianpeng-outer-forest': [6, -5], 'tianpeng-hall': [6, -6], 'wuguang-corridor': [7, -4], 'wuguang-altar': [8, -4], 'juyuan-stone-road': [5, -3], 'juyuan-cliff': [5, -2],
      'muzu-waterfall-gate': [7, -3], 'muzu-sacred-grove': [8, -3], 'muzu-tree-hall': [9, -3], 'jiaochi-seashore': [8, -2], 'jiaochi-coral-hall': [9, -2],
      'yingzu-dark-valley': [5, -5], 'yingzu-dark-market': [4, -5], 'yecha-abyss': [4, -6], 'ten-thousand-auction': [4, -3], 'ten-thousand-council': [3, -3],
    },
    edges: [
      ['feiling-border-gate', 'feiling-training-ground'], ['feiling-training-ground', 'feiling-sacred-city'], ['feiling-sacred-city', 'tianpeng-outer-forest'], ['tianpeng-outer-forest', 'tianpeng-hall'],
      ['feiling-sacred-city', 'wuguang-corridor'], ['wuguang-corridor', 'wuguang-altar'], ['feiling-sacred-city', 'juyuan-stone-road', 'southwest', 'northeast'], ['juyuan-stone-road', 'juyuan-cliff'],
      ['feiling-sacred-city', 'feiling-teleport-array', 'northeast', 'southwest'], ['feiling-teleport-array', 'tianpeng-outer-forest'], ['feiling-sacred-city', 'muzu-waterfall-gate', 'southeast', 'northwest'],
      ['muzu-waterfall-gate', 'muzu-sacred-grove'], ['muzu-sacred-grove', 'muzu-tree-hall'], ['muzu-sacred-grove', 'jiaochi-seashore'], ['jiaochi-seashore', 'jiaochi-coral-hall'], ['muzu-tree-hall', 'jiaochi-coral-hall', 'south', 'north'],
      ['feiling-training-ground', 'yingzu-dark-valley', 'north', 'south'], ['yingzu-dark-valley', 'yingzu-dark-market', 'west', 'east'], ['yingzu-dark-market', 'yecha-abyss', 'north', 'south'],
      ['feiling-border-gate', 'ten-thousand-auction', 'north', 'south'], ['ten-thousand-auction', 'ten-thousand-council'], ['ten-thousand-auction', 'juyuan-stone-road', 'east', 'west'],
    ],
  },
  'w-lingjie-leiming': {
    name: '雷鳴大陸與廣寒界秘境',
    coords: {
      'leiming-continent': [14, 0], 'thunder-plains-south': [15, 1], 'thunder-plains-north': [15, -1], 'thousand-thunder-outer': [16, -1], 'thousand-thunder-core': [18, -2],
      'tianlei-gate': [16, -2], 'tianlei-drill-ground': [17, -2], 'tianlei-temple': [16, -3], 'thunder-battlefield-west': [17, -1], 'thunder-battlefield-east': [18, -1],
      'jiaochi-thunder-outpost': [19, -1], 'wilderness-road-gate': [17, 0], 'wash-spirit-valley': [16, 1], 'wash-spirit-pool': [17, 1],
      'guanghan-ruin': [18, 1], 'guanghan-outer-hall': [19, 1], 'guanghan-herb-garden': [19, 0], 'guanghan-palace-ruins': [18, 0],
    },
    edges: [
      ['leiming-continent', 'thunder-plains-south', 'southeast', 'northwest'], ['leiming-continent', 'thunder-plains-north', 'northeast', 'southwest'],
      ['thunder-plains-north', 'thousand-thunder-outer'], ['thousand-thunder-outer', 'tianlei-gate'], ['tianlei-gate', 'tianlei-temple'], ['tianlei-gate', 'tianlei-drill-ground'],
      ['tianlei-drill-ground', 'thousand-thunder-core'], ['tianlei-drill-ground', 'thunder-battlefield-west'], ['thousand-thunder-outer', 'thunder-battlefield-west'],
      ['thunder-battlefield-west', 'thunder-battlefield-east'], ['thunder-battlefield-east', 'jiaochi-thunder-outpost'],
      ['thunder-plains-south', 'wash-spirit-valley'], ['wash-spirit-valley', 'wash-spirit-pool'], ['wash-spirit-pool', 'guanghan-ruin'], ['guanghan-ruin', 'guanghan-outer-hall'],
      ['guanghan-ruin', 'guanghan-palace-ruins'], ['guanghan-outer-hall', 'guanghan-herb-garden'], ['guanghan-herb-garden', 'guanghan-palace-ruins'],
      ['guanghan-herb-garden', 'jiaochi-thunder-outpost'], ['wash-spirit-pool', 'wilderness-road-gate'], ['wilderness-road-gate', 'thunder-battlefield-west'], ['wilderness-road-gate', 'guanghan-palace-ruins'],
    ],
  },
  'w-lingjie-xuetian': {
    name: '血天大陸與天雲十三族',
    coords: {
      'xuetian-crimson-border': [-12, 6], 'blood-sand-east': [-13, 7], 'blood-sand-west': [-14, 8], 'xuegu-outer-mountain': [-15, 9], 'xuegu-blood-hall': [-15, 10], 'xuegu-main-hall': [-15, 11], 'blood-sha-temper-abyss': [-14, 12],
      'tianyun-border-gate': [-11, 7], 'tianyun-sacred-market': [-10, 7], 'tianyun-trial-ground': [-10, 8], 'crystal-outer-hall': [-9, 8], 'tianyun-crystal-palace': [-9, 9],
      'chirong-foothills': [-10, 10], 'chirong-volcano': [-11, 11], 'blood-sea-coast': [-13, 12], 'blood-sea-spirit-vein': [-12, 12], 'blood-sea-altar': [-11, 12],
      'xuetian-ancient-battlefield': [-12, 8], 'xuetian-ancient-teleport': [-12, 7], 'fengyuan-blood-outpost': [-11, 9],
    },
    edges: [
      ['xuetian-crimson-border', 'blood-sand-east', 'southwest', 'northeast'], ['xuetian-crimson-border', 'xuetian-ancient-teleport'], ['xuetian-crimson-border', 'tianyun-border-gate', 'southeast', 'northwest'],
      ['blood-sand-east', 'blood-sand-west', 'southwest', 'northeast'], ['blood-sand-west', 'xuegu-outer-mountain', 'southwest', 'northeast'], ['xuegu-outer-mountain', 'xuegu-blood-hall'], ['xuegu-blood-hall', 'xuegu-main-hall'],
      ['xuegu-main-hall', 'blood-sha-temper-abyss', 'southeast', 'northwest'], ['blood-sha-temper-abyss', 'blood-sea-coast'],
      ['blood-sand-east', 'xuetian-ancient-teleport'], ['tianyun-border-gate', 'xuetian-ancient-teleport'], ['xuetian-ancient-teleport', 'xuetian-ancient-battlefield'],
      ['xuetian-ancient-battlefield', 'fengyuan-blood-outpost'], ['fengyuan-blood-outpost', 'chirong-foothills', 'southeast', 'northwest'],
      ['tianyun-border-gate', 'tianyun-sacred-market'], ['tianyun-sacred-market', 'tianyun-trial-ground'], ['tianyun-trial-ground', 'crystal-outer-hall'], ['crystal-outer-hall', 'tianyun-crystal-palace'],
      ['chirong-foothills', 'tianyun-crystal-palace', 'northeast', 'southwest'], ['chirong-foothills', 'chirong-volcano', 'southwest', 'northeast'], ['chirong-volcano', 'blood-sea-altar'],
      ['blood-sea-altar', 'blood-sea-spirit-vein'], ['blood-sea-spirit-vein', 'blood-sea-coast'],
    ],
  },
  'w-lingjie-lingzu': {
    name: '靈族聖域・天靈聖境',
    coords: {
      'lingjing-green-gate': [12, -6], 'five-elements-spring-south': [12, -7], 'five-elements-spring-north': [11, -7], 'lingzu-outer-market': [13, -7],
      'hualingge-courtyard': [11, -8], 'hualingge': [10, -8], 'lingwei-drill-ground': [12, -8], 'five-elements-trial-array': [13, -8], 'lingzu-teleport-array': [14, -8],
      'hualing-pool': [12, -9], 'lingmu-garden': [13, -9], 'spirit-stone-mother-vein': [11, -9], 'linghuang-temple': [13, -10], 'xuantian-tree-foot': [12, -10], 'linghuang-outer-hall': [14, -10], 'xuantian-altar': [12, -11],
    },
    edges: [
      ['lingjing-green-gate', 'five-elements-spring-south'], ['five-elements-spring-south', 'five-elements-spring-north'], ['five-elements-spring-north', 'hualingge-courtyard'],
      ['hualingge-courtyard', 'hualingge'], ['five-elements-spring-south', 'lingwei-drill-ground'], ['lingwei-drill-ground', 'hualingge-courtyard'],
      ['lingwei-drill-ground', 'five-elements-trial-array'], ['hualingge-courtyard', 'spirit-stone-mother-vein', 'north', 'south'],
      ['lingwei-drill-ground', 'hualing-pool'], ['hualing-pool', 'spirit-stone-mother-vein'], ['hualing-pool', 'lingmu-garden'], ['hualing-pool', 'xuantian-tree-foot'],
      ['five-elements-spring-south', 'lingzu-outer-market'], ['lingzu-outer-market', 'five-elements-trial-array'], ['lingzu-outer-market', 'lingzu-teleport-array', 'southeast', 'northwest'],
      ['five-elements-trial-array', 'lingzu-teleport-array'], ['five-elements-trial-array', 'lingmu-garden'],
      ['xuantian-tree-foot', 'xuantian-altar'], ['xuantian-tree-foot', 'linghuang-temple'], ['lingmu-garden', 'linghuang-temple'], ['linghuang-temple', 'linghuang-outer-hall'],
    ],
  },
  'w-lingjie-wilds': {
    name: '蠻荒界域・八荒山與真靈古巢',
    coords: {
      'wilds-border': [8, -12], 'wilds-market-camp': [7, -12], 'cross-clan-camp': [9, -18], 'bahuang-foothill-gate': [8, -13], 'bahuang-foothills': [8, -14], 'bahuang-trail': [8, -15], 'bahuang-zhenling-palace': [8, -16],
      'zhenling-blood-pool': [9, -16], 'leipeng-nest': [8, -18], 'ancient-zhenling-forbidden': [7, -17], 'wilds-ancient-altar': [9, -17], 'leipeng-peak-path': [8, -17],
      'miasma-swamp-outer': [6, -12], 'miasma-swamp-deep': [6, -13], 'tianlang-plains-south': [7, -13], 'tianlang-plains-north': [7, -14],
      'xuanwu-ice-abyss': [7, -16], 'shenlong-illusion-sea': [6, -16], 'shenshi-illusion-forest': [10, -16], 'shenshi-sanctum': [10, -17],
    },
    edges: [
      ['wilds-border', 'wilds-market-camp'], ['wilds-border', 'bahuang-foothill-gate'], ['wilds-market-camp', 'miasma-swamp-outer'], ['wilds-market-camp', 'tianlang-plains-south'],
      ['miasma-swamp-outer', 'miasma-swamp-deep'], ['miasma-swamp-deep', 'tianlang-plains-south'], ['tianlang-plains-south', 'tianlang-plains-north'], ['tianlang-plains-north', 'bahuang-foothills'],
      ['bahuang-foothill-gate', 'bahuang-foothills'], ['bahuang-foothills', 'bahuang-trail'], ['bahuang-trail', 'bahuang-zhenling-palace'],
      ['bahuang-zhenling-palace', 'leipeng-peak-path'], ['leipeng-peak-path', 'leipeng-nest'], ['bahuang-zhenling-palace', 'zhenling-blood-pool'], ['bahuang-zhenling-palace', 'xuanwu-ice-abyss'],
      ['xuanwu-ice-abyss', 'shenlong-illusion-sea'], ['xuanwu-ice-abyss', 'ancient-zhenling-forbidden'], ['zhenling-blood-pool', 'shenshi-illusion-forest'],
      ['zhenling-blood-pool', 'wilds-ancient-altar'], ['leipeng-peak-path', 'wilds-ancient-altar'], ['wilds-ancient-altar', 'cross-clan-camp'], ['wilds-ancient-altar', 'shenshi-sanctum'],
      ['shenshi-illusion-forest', 'shenshi-sanctum'], ['leipeng-nest', 'cross-clan-camp'], ['shenshi-sanctum', 'cross-clan-camp', 'southwest', 'northeast'],
    ],
  },
  'w-lingjie-mojie': {
    name: '魔界聖域與風元血祭',
    coords: {
      'realm-barrier': [0, -24], 'allied-supply-camp': [-1, -23], 'majie-frontline': [0, -23], 'demon-gold-outer': [1, -23], 'demon-gold-deep': [1, -22], 'sha-temper-outer': [0, -22], 'sha-temper-pool': [0, -21],
      'yuanyan-eternal-night-road': [-1, -20], 'yuanyan-domain': [-2, -20], 'nirvana-front-hall': [0, -20], 'nirvana-palace': [0, -19], 'baohua-flower-sea': [1, -20], 'baohua-palace': [2, -20],
      'qingyuan-palace': [-3, -20], 'six-extremes-altar': [-1, -19], 'blood-light-sea': [1, -19], 'fengyuan-blood-altar': [0, -18], 'feisheng-immortal-dais': [0, -17],
    },
    edges: [
      ['realm-barrier', 'majie-frontline'], ['realm-barrier', 'allied-supply-camp', 'southwest', 'northeast'], ['allied-supply-camp', 'majie-frontline'], ['majie-frontline', 'demon-gold-outer'], ['majie-frontline', 'sha-temper-outer'],
      ['demon-gold-outer', 'demon-gold-deep'], ['demon-gold-deep', 'sha-temper-outer'], ['sha-temper-outer', 'sha-temper-pool'],
      ['sha-temper-pool', 'yuanyan-eternal-night-road', 'southwest', 'northeast'], ['sha-temper-pool', 'nirvana-front-hall'], ['sha-temper-pool', 'baohua-flower-sea', 'southeast', 'northwest'],
      ['yuanyan-eternal-night-road', 'yuanyan-domain'], ['yuanyan-eternal-night-road', 'nirvana-front-hall'], ['yuanyan-domain', 'qingyuan-palace'], ['yuanyan-domain', 'six-extremes-altar', 'southeast', 'northwest'],
      ['nirvana-front-hall', 'baohua-flower-sea'], ['nirvana-front-hall', 'nirvana-palace'], ['baohua-flower-sea', 'baohua-palace'], ['baohua-flower-sea', 'blood-light-sea'], ['baohua-palace', 'blood-light-sea', 'southwest', 'northeast'],
      ['nirvana-palace', 'six-extremes-altar'], ['nirvana-palace', 'blood-light-sea'], ['nirvana-palace', 'fengyuan-blood-altar'],
      ['six-extremes-altar', 'fengyuan-blood-altar', 'southeast', 'northwest'], ['blood-light-sea', 'fengyuan-blood-altar', 'southwest', 'northeast'], ['fengyuan-blood-altar', 'feisheng-immortal-dais'],
    ],
  },
});

// 跨大陸定點傳送陣：只有這些 explicit portal 連結跨 zone；普通 exits 全在各自板塊內。
export const LINGJIE_PORTAL_HUBS = Object.freeze({
  'w-lingjie-mortal': 'outer-teleport-square',
  'w-lingjie-tianyuan': 'tianyuan-teleport-hall',
  'w-lingjie-fengyuan-clans': 'feiling-teleport-array',
  'w-lingjie-leiming': 'leiming-continent',
  'w-lingjie-xuetian': 'xuetian-ancient-teleport',
  'w-lingjie-lingzu': 'lingzu-teleport-array',
  'w-lingjie-wilds': 'wilds-ancient-altar',
  'w-lingjie-mojie': 'realm-barrier',
});

const HUB_LINKS = [];
const T_HALL = 'w-lingjie-tianyuan/tianyuan-teleport-hall';
for (const [zone, rid] of Object.entries(LINGJIE_PORTAL_HUBS)) {
  if (zone === 'w-lingjie-tianyuan') continue;
  const full = `${zone}/${rid}`;
  HUB_LINKS.push([T_HALL, full], [full, T_HALL]);
}
HUB_LINKS.push(
  ['w-lingjie-mortal/outer-teleport-square', 'w-lingjie-tianyuan/tianyuan-south-gate'],
  ['w-lingjie-tianyuan/tianyuan-south-gate', 'w-lingjie-mortal/outer-teleport-square'],
  ['w-lingjie-leiming/wilderness-road-gate', 'w-lingjie-wilds/wilds-border'],
  ['w-lingjie-wilds/wilds-border', 'w-lingjie-leiming/wilderness-road-gate'],
);
export const LINGJIE_PORTAL_LINKS = Object.freeze(HUB_LINKS.map((x) => Object.freeze(x)));

export const LINGJIE_OVERVIEW_LABELS = Object.freeze({
  'w-lingjie-mortal': '風元・凡人四宗', 'w-lingjie-tianyuan': '風元・天淵聖島', 'w-lingjie-fengyuan-clans': '風元・異族四境',
  'w-lingjie-leiming': '雷鳴・廣寒', 'w-lingjie-xuetian': '血天・天雲', 'w-lingjie-lingzu': '靈族・聖域',
  'w-lingjie-wilds': '蠻荒・八荒山', 'w-lingjie-mojie': '魔界聖域',
});

const REVERSE_DIR = {
  north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up',
  northeast: 'southwest', southwest: 'northeast', northwest: 'southeast', southeast: 'northwest',
  enter: 'out', out: 'enter',
};
export { REVERSE_DIR as LINGJIE_REVERSE_DIR };

export function directionBetween(a, b) {
  const dx = (b[0] ?? 0) - (a[0] ?? 0), dy = (b[1] ?? 0) - (a[1] ?? 0), dz = (b[2] ?? 0) - (a[2] ?? 0);
  if (dz) return dz > 0 ? 'up' : 'down';
  if (!dx && !dy) return null;
  const ns = dy < 0 ? 'north' : dy > 0 ? 'south' : '';
  const ew = dx < 0 ? 'west' : dx > 0 ? 'east' : '';
  return `${ns}${ew}` || null;
}

/**
 * 套用 v2.2 的 2D／垂直地理。回傳 roomCount（8 板塊合計 168）與 portalCount。
 */
export function applyLingjieV22Geography(byId) {
  let roomCount = 0, portalCount = 0;
  for (const [zoneId, layout] of Object.entries(LINGJIE_GEOGRAPHY)) {
    const zone = byId.get(zoneId);
    if (!zone) throw new Error(`v2.2 geography: missing zone ${zoneId}`);
    const rawIds = Object.keys(zone.rooms || {});
    for (const rid of rawIds) {
      const room = zone.rooms[rid];
      if (!layout.coords[rid]) throw new Error(`v2.2 geography: ${zoneId}/${rid} 未宣告座標`);
      const [x, y, z = 0] = layout.coords[rid];
      room.x = x; room.y = y; room.z = z; room.floor = z;
      room.exits = {};
      room.portals = [];
      room.block = zoneId;
      // 聚靈塔是單一互動建築，內含九層；以 metadata 表示垂直分層，不另佔 9 個房 ID。
      if (rid === 'spirit-gathering-tower') { room.towerFloors = 9; room.levels = 9; }
    }
    for (const rid of Object.keys(layout.coords)) if (!rawIds.includes(rid)) throw new Error(`v2.2 geography: ${zoneId}/${rid} 無此房`);
    for (const edge of layout.edges || []) {
      const [a, b] = edge;
      const ra = zone.rooms[a], rb = zone.rooms[b];
      if (!ra || !rb) throw new Error(`v2.2 geography: ${zoneId} edge ${a} → ${b} 缺房`);
      const ca = layout.coords[a], cb = layout.coords[b];
      // 方向一律由座標差換算，避免手寫方向與 2D 圖面不一致（跨海長橋仍以東西向座標差表示）。
      const d = directionBetween(ca, cb);
      const dr = REVERSE_DIR[d];
      if (!ra || !rb || !d || !dr) throw new Error(`v2.2 geography: ${zoneId}/${a} ↔ ${b} 無方向`);
      if (ra.exits[d] || rb.exits[dr]) throw new Error(`v2.2 geography: ${zoneId}/${a} ↔ ${b} 方向重複 ${d}/${dr}`);
      ra.exits[d] = `${zoneId}/${b}`;
      rb.exits[dr] = `${zoneId}/${a}`;
    }
    roomCount += rawIds.length;
  }
  const findRaw = (full) => {
    const [zoneId, rid] = String(full).split('/');
    return { zone: byId.get(zoneId), room: byId.get(zoneId)?.rooms[rid], full };
  };
  for (const [from, to] of LINGJIE_PORTAL_LINKS) {
    const a = findRaw(from), b = findRaw(to);
    if (!a.room || !b.room) throw new Error(`v2.2 portal 缺房：${from} → ${to}`);
    if (!a.room.portals.some((p) => p.to === to)) {
      a.room.portals.push({ to, label: `傳送至${b.room.name}`, kind: 'teleport' });
      portalCount++;
    }
  }
  return { roomCount, portalCount };
}

export default LINGJIE_GEOGRAPHY;
