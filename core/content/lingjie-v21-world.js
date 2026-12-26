// v2.1 浩瀚靈界：在既有 32 房與 NPC 之上，擴充為 8 大板塊・168 房、22 門派師尊與全年齡段怪物。
// 舊房 ID 全部沿用；原屬天淵的雷鳴渡口、洗靈池、廣寒殘門三個舊座標改隸雷鳴板塊，舊位置由 world 別名相容。
import {
  LINGJIE_BLOCKS, LINGJIE_SECTS, LINGJIE_SECT_MASTERS, LINGJIE_SIM_SECTS, LINGJIE_WORLD_NAME, LINGJIE_WORLD,
} from './lingjie-sects.js';
import { applyLingjieV22Geography } from './lingjie-v22-geo.js';
import { augmentLingjieOriginalSaga } from './lingjie-original-saga.js';
import { augmentLingjieAbyss } from './lingjie-abyss.js';
import { LINGJIE_NPC_ARTS, LINGJIE_ARTS } from './lingjie-arts.js';
import { applyLingjieV126Reblock, buildLingjieV126RoomMoves, LINGJIE_V126_NEW_ROOM_IDS } from './lingjie-v126-reblock.js';
import { applyLingjieV127Expand, V127_PINS } from './lingjie-v127-expand.js';
import { applyLingjieV130, V130_ROOM_MOVES, V130_CUSTOM_LAYOUTS } from './lingjie-v130-expand.js';

const BLOCK = Object.fromEntries(LINGJIE_BLOCKS.map((b) => [b.zone, b]));
const item = (name, desc, extra = {}) => ({
  name, ids: [name, ...(extra.aliases || [])], unit: extra.unit || '件', type: extra.type || 'misc',
  value: extra.value || 1000, weight: extra.weight ?? 1, desc, ...extra,
});

// ---------- 新房間資料：[id, 名稱, 旗標, 生怪(逗號分隔), 描述(可省略)] ----------
export const V21_ROOM_SPECS = {
  'w-lingjie-mortal': [
    ['border-inn', '邊陲客棧與雜貨鋪', 'safe,city,inn,shop', 'border-innkeeper'],
    ['spirit-spring-creek', '靈泉溪畔', 'outdoor,water', 'grain-sparrow,young-spirit-rat,bamboo-green-snake,grass-thief-dog'],
    ['village-bamboo-grove', '青竹林小徑', 'outdoor', 'bamboo-green-snake,grass-thief-dog,wild-boar,bandit-chief'],
    ['mortal-militia-yard', '鎮外民團練武場', 'safe,outdoor', 'militia-instructor'],
    ['outer-rogue-market', '外城散修坊市', 'safe,city,shop,pawn', 'rogue-merchant'],
    ['rogue-teahouse', '散修茶寮', 'safe,city,inn', 'teahouse-keeper'],
    ['qingxi-herb-valley', '青溪採藥谷', 'outdoor', 'qing-pattern-viper,spring-water-sprite,redtail-fox,road-bandit-cultivator'],
    ['qingxi-deep-gorge', '青溪深峽', 'outdoor,boss-room', 'runaway-puppet,medicine-valley-python'],
    ['taiyi-outer-gate', '太一純陽分壇山門', 'safe,outdoor,sect-hall', 'taiyi-gate-disciple'],
    ['taiyi-sun-hall', '太一純陽劍殿', 'safe,sect-hall', 'taiyi-elder'],
    ['xiaoji-frost-path', '寒髓冰徑', 'outdoor', 'frost-ice-spirit'],
    ['xiaoji-ice-palace', '小極寒冰閣', 'safe,sect-hall', 'xiaoji-master'],
    ['dayan-bamboo-ridge', '千竹機關嶺', 'outdoor', 'bamboo-construct-puppet'],
    ['dayan-puppet-hall', '大衍神識殿', 'safe,sect-hall', 'dayan-master'],
    ['tianmo-ash-valley', '黑煞魔谷', 'outdoor', 'black-ash-demon'],
    ['tianmo-altar', '天魔煉體壇', 'safe,sect-hall,temper', 'tianmo-master'],
    ['body-tempering-spring', '外城鐵血藥泉', 'safe,outdoor,temper,water', 'blood-spring-guardian'],
    ['outer-dormitory', '外門弟子寮', 'safe,city,inn', 'dorm-keeper'],
    ['low-spirit-mine-deep', '低階靈礦洞・深層', 'outdoor', 'bronze-wood-trial-puppet,stone-borer,mine-stone-lizard,mine-rat-king,corrupted-mine-golem'],
    ['spirit-beast-deep', '靈獸深林', 'outdoor', 'qing-fur-wolf,striped-spirit-leopard,iron-back-bear'],
  ],
  'w-lingjie-tianyuan': [
    ['tianyuan-south-gate', '天淵南門大道', 'safe,outdoor,city', 'tianyuan-gate-guard'],
    ['tianyuan-zuixian-inn', '醉仙茶樓', 'safe,city,inn,shop', 'zuixian-innkeeper'],
    ['qingming-barracks', '青冥巡衛營', 'safe,city,temper', 'qingming-drill-captain'],
    ['tianyuan-elder-hall', '長老會大殿', 'safe,city,sect-hall', 'elder-hall-elder'],
    ['baizao-forge', '百造山傀儡爐', 'safe,city,shop,pawn', 'baizao-forge-master'],
    ['tianyuan-teleport-hall', '天淵跨大陸傳送大殿', 'safe,city,teleport', 'teleport-hall-elder'],
    ['shengdao-pier', '聖島渡口', 'safe,outdoor,water', 'shengdao-ferryman'],
    ['shengdao-square', '聖島玉階', 'safe,outdoor', 'shengdao-disciple'],
    ['shengdao-hall', '人族三皇聖殿', 'safe,sect-hall', 'shengdao-elder'],
    ['qingyuan-mountain-gate', '青元山門', 'safe,outdoor,sect-hall', 'qingyuan-gate-disciple'],
    ['qingyuan-palace', '天淵城・青元行宮', 'safe,city,sect-hall', 'qingyuan-reception-elder'],
    ['tianling-border', '人妖界碑', 'safe,outdoor', 'tianling-border-guard'],
    ['wanyao-valley-outer', '萬妖谷外谷', 'outdoor', 'wanyao-outer-imp'],
    ['wanyao-valley', '萬妖谷總壇', 'safe,sect-hall', 'yinlang-yaoshuai'],
    ['tianling-market', '天靈妖市', 'safe,city,shop,pawn,inn', 'tianling-merchant'],
    ['tianling-palace', '天靈聖殿', 'safe,sect-hall', 'tianling-master'],
    ['yaoxue-pool', '妖血淬體潭', 'safe,outdoor,temper', 'yaoxue-pool-guardian'],
    ['ice-phoenix-peak', '冰鳳雪峰', 'outdoor,water', 'ice-phoenix-echo'],
    ['diyuan-gate', '地淵入口營地', 'safe,outdoor,inn', 'diyuan-camp-captain'],
    ['diyuan-layer-1', '地淵一至三層', 'outdoor', 'diyuan-bat,diyuan-bone-demon'],
    ['diyuan-layer-4', '地淵四至五層', 'outdoor', 'diyuan-bone-demon,diyuan-deep-fiend'],
    ['minghe-bank', '冥河陰潭岸邊', 'outdoor,water', 'minghe-ferryman'],
    ['minghe-island', '冥河陰島', 'outdoor,boss-room', 'minghe-beast'],
  ],
  'w-lingjie-fengyuan-clans': [
    ['feiling-border-gate', '飛靈邊境關', 'safe,outdoor', 'feiling-gate-guard'],
    ['feiling-sacred-city', '飛靈聖城坊市', 'safe,city,inn,shop,pawn', 'feiling-merchant'],
    ['feiling-training-ground', '飛靈演武場', 'safe,outdoor', 'feiling-drill-instructor'],
    ['tianpeng-outer-forest', '天鵬外林', 'outdoor', 'tianpeng-forest-hawk'],
    ['tianpeng-hall', '天鵬聖殿', 'safe,sect-hall', 'tianpeng-guard'],
    ['wuguang-corridor', '五光長廊', 'safe,city', 'wuguang-page'],
    ['wuguang-altar', '五光靈台', 'safe,sect-hall', 'wuguang-master'],
    ['juyuan-stone-road', '巨猿石道', 'outdoor', 'juyuan-stone-guard'],
    ['juyuan-cliff', '巨猿演武崖', 'safe,outdoor,sect-hall,temper', 'juyuan-trial-elder'],
    ['muzu-waterfall-gate', '木族青瀑口', 'safe,outdoor,water', 'muzu-wood-spirit'],
    ['muzu-sacred-grove', '木族聖樹林', 'outdoor', 'muzu-ancient-ent'],
    ['muzu-tree-hall', '萬木靈樹殿', 'safe,sect-hall', 'muzu-tree-elder'],
    ['yingzu-dark-valley', '影族幽暗谷', 'outdoor', 'yingzu-shadow-assassin'],
    ['yingzu-dark-market', '影族暗市', 'safe,city,inn,shop,pawn', 'yingzu-black-merchant'],
    ['yecha-abyss', '夜叉鬼淵', 'outdoor,boss-room', 'yecha-ghost-general'],
    ['jiaochi-seashore', '角蚩海濱', 'safe,outdoor,water', 'jiaochi-sea-guard'],
    ['jiaochi-coral-hall', '海王珊瑚殿', 'safe,sect-hall', 'jiaochi-sea-king'],
    ['ten-thousand-auction', '萬族拍賣會', 'safe,city,shop,pawn', 'myriad-auction-host'],
    ['ten-thousand-council', '萬族議事壇', 'safe,sect-hall', 'myriad-council-elder'],
    ['feiling-teleport-array', '飛靈傳送陣', 'safe,outdoor,teleport', 'feiling-array-keeper'],
  ],
  'w-lingjie-leiming': [
    ['thunder-plains-south', '雷暴荒原南', 'outdoor', 'thunder-lion-cub,thunderstorm-wraith'],
    ['thunder-plains-north', '雷暴荒原北', 'outdoor', 'thunder-lion-cub,thunder-plains-eagle'],
    ['thousand-thunder-outer', '千雷谷外緣', 'outdoor,temper', 'thunder-python'],
    ['thousand-thunder-core', '千雷谷核心', 'outdoor,temper', 'thousand-thunder-spirit'],
    ['tianlei-gate', '天雷宗山門', 'safe,outdoor,sect-hall', 'tianlei-gate-disciple'],
    ['tianlei-drill-ground', '天雷練雷坪', 'safe,outdoor,temper', 'tianlei-drill-elder'],
    ['tianlei-temple', '天雷正殿', 'safe,sect-hall', 'leigang-zunzhe,tianlei-disciple'],
    ['wash-spirit-valley', '洗靈谷口', 'safe,outdoor,temper', 'wash-spirit-guide'],
    ['thunder-battlefield-east', '雷鳴古戰場東', 'outdoor', 'ancient-battlefield-remnant'],
    ['thunder-battlefield-west', '雷鳴古戰場西', 'outdoor', 'ancient-battlefield-remnant'],
    ['jiaochi-thunder-outpost', '角蚩雷鳴前哨', 'outdoor', 'jiaochi-Outpost-warrior'],
    ['guanghan-outer-hall', '廣寒外殿', 'safe,outdoor', 'guanghan-priest'],
    ['guanghan-herb-garden', '廣寒藥園', 'outdoor', 'guanghan-herb-spirit'],
    ['guanghan-palace-ruins', '廣寒宮遺址', 'outdoor,boss-room', 'guanghan-gold-puppet'],
    ['wilderness-road-gate', '蠻荒古道入口', 'safe,outdoor,teleport', 'wilderness-road-guide'],
  ],
  'w-lingjie-xuetian': [
    ['xuetian-crimson-border', '血天赤原邊城', 'safe,city,inn,shop', 'xuetian-innkeeper'],
    ['blood-sand-east', '血沙荒漠東', 'outdoor', 'blood-sand-scorpion'],
    ['blood-sand-west', '血沙荒漠西', 'outdoor', 'blood-sand-scorpion,blood-sand-ghoul'],
    ['xuegu-outer-mountain', '血骨外山', 'outdoor', 'xuegu-outer-disciple,blood-bat'],
    ['xuegu-blood-hall', '血骨煉血堂', 'safe,temper', 'xuegu-blood-elder'],
    ['xuegu-main-hall', '血骨總壇', 'safe,sect-hall', 'xuegu-master'],
    ['blood-sha-temper-abyss', '血煞煉體淵', 'outdoor,temper', 'blood-abyss-fiend'],
    ['tianyun-border-gate', '天雲邊境關', 'safe,outdoor', 'tianyun-border-guard'],
    ['tianyun-sacred-market', '天雲聖城坊市', 'safe,city,inn,shop,pawn', 'tianyun-merchant'],
    ['tianyun-trial-ground', '天雲試煉場', 'safe,outdoor', 'tianyun-trial-instructor'],
    ['crystal-outer-hall', '晶族外殿', 'safe,outdoor', 'crystal-guard'],
    ['tianyun-crystal-palace', '晶族聖殿', 'safe,sect-hall', 'tianyun-priest'],
    ['chirong-foothills', '赤融山麓', 'outdoor', 'chirong-fire-guard'],
    ['chirong-volcano', '赤融火山口', 'outdoor,boss-room', 'chirong-volcano-spirit'],
    ['blood-sea-coast', '血海海岸', 'outdoor,water', 'blood-sea-rakshasa'],
    ['blood-sea-spirit-vein', '血海靈脈', 'outdoor,water', 'blood-sea-cultivator'],
    ['blood-sea-altar', '血海祭台', 'safe,outdoor,temper', 'blood-sea-demon-lord'],
    ['xuetian-ancient-battlefield', '血天古戰場', 'outdoor', 'xuetian-ancient-soul'],
    ['xuetian-ancient-teleport', '血天古傳送壇', 'safe,outdoor,teleport', 'xuetian-array-keeper'],
    ['fengyuan-blood-outpost', '風元血祭前哨', 'outdoor,boss-room', 'blood-altar-vanguard'],
  ],
  'w-lingjie-lingzu': [
    ['lingjing-green-gate', '靈境青門', 'safe,outdoor', 'lingjing-gate-guard'],
    ['five-elements-spring-south', '五行靈泉谷南', 'outdoor,water', 'wood-spirit-butterfly,fire-spirit-sparrow'],
    ['five-elements-spring-north', '五行靈泉谷北', 'outdoor,water', 'earth-spirit-turtle,metal-spirit-tiger'],
    ['lingzu-outer-market', '靈族外城坊市', 'safe,city,inn,shop,pawn', 'lingzu-merchant'],
    ['hualingge-courtyard', '化靈閣前庭', 'safe,outdoor,sect-hall', 'hualing-page'],
    ['hualingge', '化靈閣', 'safe,sect-hall', 'lingmu-elder'],
    ['hualing-pool', '化靈池', 'safe,outdoor,temper,water', 'hualing-pool-spirit'],
    ['lingmu-garden', '靈木秘園', 'outdoor', 'five-element-wood-spirit'],
    ['spirit-stone-mother-vein', '靈石母礦脈', 'outdoor', 'spirit-stone-guardian'],
    ['lingwei-drill-ground', '靈衛校場', 'safe,outdoor', 'lingwei-captain,lingwei-warrior'],
    ['five-elements-trial-array', '五行試煉陣', 'outdoor', 'five-elements-trial-spirit'],
    ['linghuang-outer-hall', '靈皇外殿', 'safe,outdoor', 'linghuang-outer-guard'],
    ['xuantian-tree-foot', '玄天靈樹下', 'safe,outdoor', 'xuantian-tree-spirit'],
    ['xuantian-altar', '玄天祭壇', 'safe,outdoor,temper', 'xuantian-altar-keeper'],
    ['lingzu-teleport-array', '靈境傳送陣', 'safe,outdoor,teleport', 'lingzu-array-keeper'],
  ],
  'w-lingjie-wilds': [
    ['wilds-market-camp', '蠻荒集市營地', 'safe,outdoor,inn,shop,pawn,teleport', 'wilds-market-host'],
    ['miasma-swamp-outer', '蠻荒毒沼外圍', 'outdoor', 'miasma-swamp-toad'],
    ['miasma-swamp-deep', '蠻荒毒沼深處', 'outdoor', 'miasma-crocodile'],
    ['tianlang-plains-south', '天狼古原南', 'outdoor', 'tianlang-wolf-rider'],
    ['tianlang-plains-north', '天狼古原北', 'outdoor', 'tianlang-ancient-wolf'],
    ['bahuang-foothill-gate', '八荒山腳', 'safe,outdoor', 'bahuang-pilgrim-guide'],
    ['bahuang-trail', '八荒山道', 'outdoor', 'bahuang-stone-golem'],
    ['leipeng-peak-path', '雷鵬孤峰道', 'outdoor', 'leipeng-golden-wing-guard'],
    ['xuanwu-ice-abyss', '玄武冰淵', 'outdoor,boss-room', 'xuanwu-ice-guardian'],
    ['shenlong-illusion-sea', '蜃龍幻海', 'outdoor', 'shenlong-illusion'],
    ['shenshi-illusion-forest', '神識幻林', 'outdoor', 'shenshi-illusion'],
    ['shenshi-sanctum', '神識秘境', 'safe,outdoor,sect-hall', 'huanyue-laozu,shenshi-guard'],
  ],
  'w-lingjie-mojie': [
    ['allied-supply-camp', '聯軍補給營', 'safe,outdoor,inn,shop,pawn,teleport', 'allied-supply-officer'],
    ['realm-barrier', '兩界空間壁壘', 'safe,outdoor', 'barrier-guardian'],
    ['demon-gold-outer', '魔金山脈外', 'outdoor', 'demon-gold-vanguard'],
    ['demon-gold-deep', '魔金山脈深處', 'outdoor', 'demon-gold-general,ancient-demon-commander'],
    ['sha-temper-outer', '魔界邊境・洗煞古池外圍', 'outdoor,temper', 'sha-qi-wraith'],
    ['sha-temper-pool', '洗煞池', 'safe,outdoor,temper,water', 'sha-pool-guardian'],
    ['nirvana-front-hall', '涅槃聖祖宮前殿', 'safe,sect-hall', 'nirvana-front-attendant'],
    ['baohua-flower-sea', '寶花花海', 'outdoor', 'baohua-flower-spirit'],
    ['yuanyan-eternal-night-road', '元魘永夜道', 'outdoor', 'yuanyan-night-guard'],
    ['six-extremes-altar', '六極魔壇', 'outdoor,boss-room', 'six-extremes-shadow'],
    ['blood-light-sea', '血光魔海', 'outdoor,boss-room', 'blood-light-sage'],
  ],
};

// 新物品：L1 新手生存包、淬體藥散／妖血與新門派信物。
export const V21_MORTAL_ITEMS = {
  'lingmi-cake': item('靈米餅', '以靈田香米蒸成的靈米餅，鬆軟香甜，吃一塊便可飽腹。', { aliases: ['靈米餅', 'lingmi cake', 'rice cake'], unit: '塊', type: 'food', food: 80, value: 12, weight: 1 }),
  'lingquan-gourd': item('靈泉葫蘆', '裝滿靈泉水的青皮葫蘆，飲一口生津止渴，還可重複裝水。', { aliases: ['靈泉葫蘆', 'lingquan gourd', 'gourd'], unit: '個', type: 'drink', drink: 90, uses: 5, value: 30, weight: 2 }),
  'rough-linen-robe': item('粗布麻衣', '凡人小鎮常見的粗布麻衣，雖不華貴，卻可遮體禦寒。', { aliases: ['粗布麻衣', 'rough linen robe', 'linen robe'], unit: '件', type: 'armor', armor: { slot: 'body', ac: 2 }, value: 25, weight: 1 }),
  'peach-wood-sword': item('桃木劍', '以百年桃木削成的法劍，劍身微帶靈光，最合初入仙途者防身。', { aliases: ['桃木劍', 'peach wood sword', 'peach sword'], unit: '把', type: 'weapon', weapon: { skill: 'sword', damage: 6 }, value: 40, weight: 2 }),
  'bigu-pill': item('辟穀丹', '服下後數十日不聞五穀，肚腹自飽、口舌生津；丹力可保辟穀狀態。', { aliases: ['辟穀丹', 'bigu pill', '辟谷丹'], unit: '顆', type: 'pill', pill: { effect: 'bigu', amount: 1 }, bigu: true, value: 800, weight: 1 }),
  'mortal-temper-powder': item('凡階淬體藥散', '凡藥鋪配製的淬體藥散，可於鐵血藥泉、天魔煉體壇等淬體聖地使用。', { aliases: ['凡階淬體藥散', '淬體藥散', 'temper powder'], unit: '包', type: 'misc', temperTier: 0, temperValue: 12, value: 80, weight: 1 }),
  'low-demon-blood': item('低階妖血', 'L1–L229 妖獸精血，可作第一次淬體藥引。', { aliases: ['低階妖血', 'low demon blood'], unit: '瓶', type: 'misc', temperTier: 1, temperValue: 30, value: 300, weight: 1 }),
  'mid-demon-blood': item('中階妖血', 'L230–L986 大妖精血，藥性濃烈，適合中階淬體。', { aliases: ['中階妖血', 'mid demon blood'], unit: '瓶', type: 'misc', temperTier: 2, temperValue: 60, value: 1800, weight: 1 }),
  'high-demon-blood': item('高階妖血', 'L987–L1687 高階妖獸真血，可淬煉聖軀。', { aliases: ['高階妖血', 'high demon blood'], unit: '瓶', type: 'misc', temperTier: 3, temperValue: 120, value: 9000, weight: 1 }),
  'supreme-demon-blood': item('頂階妖血', 'L1688 以上真靈級妖血，可於洗煞池淬出不滅體魄。', { aliases: ['頂階妖血', 'supreme demon blood'], unit: '瓶', type: 'misc', temperTier: 4, temperValue: 220, value: 36000, weight: 1 }),
  'lingmu-jing': item('靈木精', '百年靈木凝聚的木系精粹，可用於煉製機關木傀與溫養法寶（fabao temper）。', { aliases: ['靈木精', 'lingmu jing', 'wood essence'], unit: '份', type: 'misc', temperTier: 0, temperValue: 18, fabaoTemper: true, value: 260, weight: 1 }),
  'xuantie-jing': item('玄鐵晶', '低階靈礦深處伴生的玄鐵結晶，可用於溫養本命飛劍與鍛造鐵甲傀儡（fabao temper）。', { aliases: ['玄鐵晶', 'xuantie crystal', 'iron crystal'], unit: '枚', type: 'misc', temperTier: 1, temperValue: 24, fabaoTemper: true, value: 480, weight: 2 }),
  'wood-puppet-core': item('機關木傀核心', '入門級機關木傀的靈木核心；持有後可輸入 deploy 部署傀儡協戰（或於百造閣換煉）。', { aliases: ['機關木傀', '木傀核心', 'wood puppet core'], unit: '枚', type: 'misc', puppetCore: 'dayan-gukui', value: 1800, weight: 1 }),
  'iron-puppet-core': item('鐵甲傀儡核心', '築基期鐵甲傀儡的精鐵靈核；持有後可輸入 deploy 部署傀儡協戰。', { aliases: ['鐵甲傀儡', '鐵甲核心', 'iron puppet core'], unit: '枚', type: 'misc', puppetCore: 'dayan-gukui', value: 3600, weight: 2 }),
};

export const V21_TIANYUAN_ITEMS = {
  'tianyuan-outer-token': item('天淵外門令', '天淵外門弟子腰牌。', { aliases: ['天淵外門令'], unit: '面', value: 1200 }),
  'taiyi-token': item('太一純陽符', '靈界太一門外城分壇信物。', { aliases: ['太一純陽符'], unit: '枚', value: 2400 }),
  'xiaoji-token': item('小極寒髓令', '靈界小極宮寒冰信物。', { aliases: ['小極寒髓令'], unit: '枚', value: 2400 }),
  'dayan-token': item('大衍千竹令', '靈界大衍神宗千竹機關令。', { aliases: ['大衍千竹令'], unit: '枚', value: 2400 }),
  'tianmo-token': item('天魔黑煞令', '靈界天魔宗煉體壇令牌。', { aliases: ['天魔黑煞令'], unit: '枚', value: 2400 }),
  'wanyaogu-token': item('萬妖谷狼牙令', '萬妖谷妖修信物。', { aliases: ['萬妖谷狼牙令'], unit: '枚', value: 1800 }),
  'hualingge-token': item('化靈閣五行令', '化靈閣外殿接引令牌。', { aliases: ['化靈閣五行令'], unit: '枚', value: 2400 }),
  'xuegumen-token': item('血骨門血玉令', '血骨門弟子血玉令。', { aliases: ['血骨門血玉令'], unit: '枚', value: 6800 }),
  'tianling-token': item('天靈聖殿妖羽', '妖族天靈聖殿信物。', { aliases: ['天靈聖殿妖羽'], unit: '根', value: 8800 }),
  'wuguang-token': item('五光聖族孔雀翎', '五光聖族五行信物。', { aliases: ['五光聖族孔雀翎'], unit: '根', value: 8800 }),
  'shengdao-token': item('聖島三皇令', '人族聖島長老會令牌。', { aliases: ['聖島三皇令'], unit: '面', value: 18000 }),
  'tianyun-token': item('天雲晶族令', '天雲十三族晶族殿晶令。', { aliases: ['天雲晶族令'], unit: '枚', value: 18000 }),
};

// v109：天雷晶（雷鳴）與血海靈晶（血天）各自只保留單一原型，不再跨區複製同名物品。
const V21_ZONE_MATERIAL_ITEMS = Object.freeze({
  'w-lingjie-leiming': {
    'thunder-crystal': item('天雷晶', '千雷谷雷淬凝成的天雷晶，可淬體亦可煉雷系法寶。', { aliases: ['天雷晶'], unit: '枚', value: 12000, temperTier: 2, temperValue: 45 }),
  },
  'w-lingjie-xuetian': {
    'xuehai-spirit-crystal': item('血海靈晶', '血海靈脈凝結的血海靈晶，血天大陸各族的爭奪之物。', { aliases: ['血海靈晶'], unit: '枚', value: 28000, temperTier: 3, temperValue: 75 }),
  },
});

// ---------- 新 NPC 資料 ----------
// 格式：[key, 名稱, 等級, 標籤, 預設生物(bool), 性別, 額外]
// 標籤：boss / elite / guide / shopkeeper / master / spar / animal
const MOB_TABLE = {
  'w-lingjie-mortal': [
    ['grain-sparrow', '偷穀山雀', 3, 'animal'], ['young-spirit-rat', '幼年靈鼠', 10, 'animal'],
    ['bamboo-green-snake', '竹林青蛇', 16, 'animal'], ['grass-thief-dog', '偷草野犬', 22, 'animal'],
    ['wild-boar', '野山豬', 30, 'animal'], ['bandit-chief', '流竄山匪頭目', 56, 'elite'],
    ['qing-pattern-viper', '青紋毒蛇', 78, 'animal'], ['spring-water-sprite', '靈泉水精', 95, 'animal'],
    ['redtail-fox', '赤尾妖狐', 118, 'animal'], ['runaway-puppet', '失控藥傀', 155, 'elite,machine'],
    ['road-bandit-cultivator', '劫道散修', 190, 'elite,spar'], ['medicine-valley-python', '藥谷妖蟒', 225, 'boss,animal'],
    ['frost-ice-spirit', '寒髓冰靈', 130, 'animal'], ['bamboo-construct-puppet', '千竹機關傀', 135, 'elite,machine'],
    ['black-ash-demon', '黑煞魔卒', 160, 'elite'], ['bronze-wood-trial-puppet', '銅木試煉傀', 250, 'elite,machine'],
    ['stone-borer', '噬石蟲', 295, 'animal'], ['mine-stone-lizard', '礦道石蜥', 330, 'animal'],
    ['mine-rat-king', '靈礦鼠王', 365, 'elite,animal'], ['corrupted-mine-golem', '腐化礦傀', 415, 'elite'],
    ['qing-fur-wolf', '青毛靈狼', 485, 'animal'], ['striped-spirit-leopard', '斑紋靈豹', 520, 'animal'],
    ['iron-back-bear', '鐵背妖熊', 605, 'elite,animal'],
  ],
  'w-lingjie-tianyuan': [
    ['wanyao-outer-imp', '外谷小妖', 48, 'animal'],
    ['diyuan-bat', '地淵陰蝠', 750, 'animal'], ['diyuan-bone-demon', '地淵骨魔', 1020, 'elite'],
    ['diyuan-deep-fiend', '地淵魔將', 1120, 'elite'], ['minghe-beast', '冥河陰獸', 1310, 'boss,animal'],
    ['ice-phoenix-echo', '冰鳳靈影', 1500, 'boss,spar'], ['trial-copper-puppet', '試煉銅傀', 710, 'elite,machine'],
    ['trial-silver-puppet', '試煉銀傀', 790, 'elite,machine'], ['trial-gold-puppet', '試煉金傀', 900, 'elite,machine'],
  ],
  'w-lingjie-fengyuan-clans': [
    ['tianpeng-forest-hawk', '天鵬林羽妖', 700, 'animal'], ['juyuan-stone-guard', '巨猿石衛', 950, 'elite,spar'],
    ['muzu-wood-spirit', '青瀑木靈', 800, 'animal'], ['muzu-ancient-ent', '聖樹古木妖', 1450, 'boss,animal'],
    ['yingzu-shadow-assassin', '影族暗影刺客', 1100, 'elite,spar'], ['yecha-ghost-general', '夜叉鬼將', 1350, 'boss,spar'],
    ['jiaochi-sea-guard', '角蚩海衛', 1250, 'spar'], ['jiaochi-sea-king', '海王蛟將', 1480, 'boss,spar'],
    ['feiling-array-keeper', '飛靈傳送陣守衛', 1000, 'spar'],
  ],
  'w-lingjie-leiming': [
    ['thunder-lion-cub', '雷暴幼獅', 830, 'animal'], ['thunderstorm-wraith', '雷暴遊魂', 760, 'animal'],
    ['thunder-plains-eagle', '雷原雷鷹', 900, 'animal'], ['thunder-python', '千雷蟒', 950, 'elite,animal'],
    ['thousand-thunder-spirit', '千雷谷雷靈', 1200, 'boss,spar'], ['ancient-battlefield-remnant', '古戰場殘魂', 1200, 'elite'],
    ['guanghan-gold-puppet', '廣寒金傀', 1280, 'boss,machine'], ['guanghan-herb-spirit', '月華藥靈', 900, 'animal'],
    ['jiaochi-Outpost-warrior', '角蚩雷衛', 1050, 'spar'],
  ],
  'w-lingjie-xuetian': [
    ['blood-sand-scorpion', '血沙魔蠍', 1130, 'animal'], ['blood-sand-ghoul', '血沙屍傀', 1180, 'elite'],
    ['xuegu-outer-disciple', '血骨外門徒', 630, 'elite,spar'], ['blood-bat', '血翼蝠', 820, 'animal'],
    ['blood-abyss-fiend', '血煞魔影', 1500, 'boss,spar'], ['chirong-fire-guard', '赤融火衛', 1410, 'elite'],
    ['chirong-volcano-spirit', '赤融火靈', 1480, 'boss,spar'], ['blood-sea-rakshasa', '血海羅剎', 1520, 'elite'],
    ['blood-sea-cultivator', '血海散修', 1600, 'spar'], ['blood-sea-demon-lord', '血海妖尊', 1660, 'boss'],
    ['xuetian-ancient-soul', '血天古魂', 1300, 'elite'], ['blood-altar-vanguard', '血祭先鋒', 1740, 'boss,spar'],
  ],
  'w-lingjie-lingzu': [
    ['wood-spirit-butterfly', '青木靈蝶', 72, 'animal'], ['fire-spirit-sparrow', '赤炎靈雀', 150, 'animal'],
    ['earth-spirit-turtle', '厚土靈龜', 260, 'animal'], ['metal-spirit-tiger', '庚金靈虎', 390, 'animal'],
    ['five-element-wood-spirit', '五行木靈', 580, 'animal'], ['spirit-stone-guardian', '靈石母礦守衛', 900, 'elite'],
    ['lingwei-warrior', '靈衛校場精銳', 1150, 'spar'], ['five-elements-trial-spirit', '五行試煉靈', 1320, 'animal,spar,passive'],
    ['xuantian-altar-keeper', '玄天祭壇守衛', 1750, 'boss,spar'],
  ],
  'w-lingjie-wilds': [
    ['miasma-swamp-toad', '蠻荒毒蟾', 1450, 'animal'], ['miasma-crocodile', '蠻荒毒鱷', 1460, 'elite,animal'],
    ['tianlang-wolf-rider', '天狼古原狼騎', 1550, 'elite,spar'], ['tianlang-ancient-wolf', '天狼古原狼王', 1650, 'boss,animal'],
    ['bahuang-stone-golem', '八荒山道石衛', 1400, 'elite'], ['leipeng-golden-wing-guard', '金翅風衛', 1550, 'elite,spar'],
    ['xuanwu-ice-guardian', '玄武冰淵守衛', 1680, 'boss,spar'], ['shenlong-illusion', '蜃龍幻影', 1640, 'boss,spar'],
    ['shenshi-illusion', '神識幻影', 1520, 'elite'], ['shenshi-guard', '神識秘境守衛', 1800, 'boss,spar'],
  ],
  'w-lingjie-mojie': [
    ['demon-gold-vanguard', '魔金山脈先鋒', 1780, 'elite,spar'], ['demon-gold-general', '魔金戰將', 1810, 'elite'],
    ['ancient-demon-commander', '古魔統領', 1870, 'boss,spar'], ['sha-qi-wraith', '洗煞池煞魂', 1750, 'elite'],
    ['sha-pool-guardian', '洗煞池魔衛', 1900, 'boss,spar'], ['baohua-flower-spirit', '寶花花靈', 1850, 'elite'],
    ['yuanyan-night-guard', '永夜魔衛', 1880, 'elite'], ['six-extremes-shadow', '六極魔影', 1910, 'boss,spar'],
    ['blood-light-sage', '血光聖祖', 1940, 'boss,spar'], ['barrier-guardian', '空間壁壘守衛', 1980, 'spar'],
  ],
};

// 新師尊、引路人、商販：[key, 名稱, 等級, flags, 性別, 說明, {masterFamily, force, arts, weapon, shop}]
const SERVICE_TABLE = {
  'w-lingjie-mortal': [
    ['border-innkeeper', '邊陲客棧掌櫃', 8, 'nokill,shopkeeper', 'male', '笑眯眯的客棧掌櫃把靈米餅與靈泉葫蘆擺滿櫃檯，見你是初來乍到的凡人，還多送了一壺靈泉。', { shop: ['lingmi-cake', 'lingquan-gourd', 'rough-linen-robe', 'peach-wood-sword', 'mortal-temper-powder', 'bigu-pill'] }],
    ['militia-instructor', '民團練武教頭', 40, 'nokill,guide', 'male', '民團教頭赤膊站在練武場中央，手把手教鎮上年輕人握劍蹲馬步。', {}],
    ['rogue-merchant', '散修坊市掌櫃', 60, 'nokill,shopkeeper,pawn,bookshop', 'male', '散修坊市掌櫃見多識廣，專賣初入仙途所需，也收購各類戰利品與功法秘笈（秘笈六成價）。', { shop: ['lingmi-cake', 'lingquan-gourd', 'rough-linen-robe', 'peach-wood-sword', 'mortal-temper-powder', 'low-demon-blood', 'bigu-pill', 'lingmu-jing', 'xuantie-jing', 'wood-puppet-core', 'iron-puppet-core'] }],
    ['teahouse-keeper', '散修茶寮掌櫃', 35, 'nokill,shopkeeper', 'female', '茶寮掌櫃煮得一手靈茶，往來散修都愛在此歇腳。', { shop: ['lingmi-cake', 'lingquan-gourd', 'common/salve'] }],
    ['blood-spring-guardian', '鐵血藥泉看守', 300, 'nokill,guide', 'male', '看守藥泉的外門老弟子，熟悉淬體之法。', {}],
    ['dorm-keeper', '外門弟子寮管事', 120, 'nokill,guide', 'male', '外門弟子寮管事替新入門弟子安排床鋪與補給。', {}],
    ['taiyi-gate-disciple', '太一純陽分壇守山弟子', 240, 'nokill,guide', 'male', '抱劍守在山門的太一弟子。', {}],
    ['taiyi-elder', '太一純陽長老', 680, 'sect-master,spar', 'male', '太一門駐外城分壇長老，修純陽金火劍氣，常親自指點新入門的凡人弟子。', { masterFamily: 'lj-taiyi', force: 'lj-taiyi-force', arts: [...LINGJIE_NPC_ARTS['w-lingjie-mortal/taiyi-elder']] }],
    ['xiaoji-master', '寒髓宮主', 690, 'sect-master,spar', 'female', '小極宮寒冰閣主，肌膚勝雪，周身寒氣逼人。', { masterFamily: 'lj-xiaoji', force: 'lj-xiaoji-force', arts: [...LINGJIE_NPC_ARTS['w-lingjie-mortal/xiaoji-master']] }],
    ['dayan-master', '大衍宗主', 700, 'sect-master,spar', 'male', '大衍神宗宗主，十指各繫一枚千竹傀儡絲。', { masterFamily: 'lj-dayan', force: 'lj-dayan-force', arts: [...LINGJIE_NPC_ARTS['w-lingjie-mortal/dayan-master']] }],
    ['tianmo-master', '天魔宗主', 720, 'sect-master,spar', 'male', '天魔宗宗主，煞氣鍛骨，主張法體雙修先煉肉身。', { masterFamily: 'lj-tianmo', force: 'lj-tianmo-force', arts: [...LINGJIE_NPC_ARTS['w-lingjie-mortal/tianmo-master']] }],
  ],
  'w-lingjie-tianyuan': [
    ['tianyuan-gate-guard', '天淵南門守衛', 520, 'nokill,guide', 'male', '南門守衛校驗往來腰牌。', {}],
    ['zuixian-innkeeper', '醉仙茶樓掌櫃', 400, 'nokill,shopkeeper', 'female', '醉仙茶樓掌櫃笑意盈盈，靈茶、靈酒與客房俱全。', { shop: ['lingmi-cake', 'lingquan-gourd', 'common/salve', 'common/neili-pill'] }],
    ['qingming-drill-captain', '青冥衛巡邏隊長', 1100, 'spar,guide', 'male', '青冥衛隊長在營中操練巡衛。', {}],
    ['elder-hall-elder', '長老會執事', 1250, 'nokill,guide', 'male', '長老會執事整理天淵城防務文書。', {}],
    ['baizao-forge-master', '百造傀儡爐匠師', 1080, 'nokill,shopkeeper,pawn', 'male', '百造山匠師守著傀儡爐，售賣各階傀儡核心與法寶溫養靈材，也收購戰利品。', { shop: ['lingmu-jing', 'xuantie-jing', 'wood-puppet-core', 'iron-puppet-core', 'w-lingjie-tianyuan/fabao-temper-stone', 'w-lingjie-tianyuan/jingang-lingxin', 'w-lingjie-tianyuan/yingang-lingxin', 'common/lingxi-crystal', 'common/salve', 'common/neili-pill'] }],
    ['teleport-hall-elder', '傳送大殿執事', 1220, 'nokill,guide', 'male', '執事掌握跨大陸傳送陣。', {}],
    ['shengdao-ferryman', '聖島渡口艄公', 500, 'nokill,guide', 'male', '艄公擺渡接送前往聖島的修士。', {}],
    ['shengdao-disciple', '聖島玉階迎客弟子', 900, 'nokill,guide', 'male', '聖島弟子立於玉階迎客。', {}],
    ['shengdao-elder', '聖島大長老', 1780, 'sect-master,spar', 'male', '人族聖島長老會大長老，護道法修正統。', { masterFamily: 'lj-shengdao', force: 'lj-shengdao-force', arts: [...LINGJIE_NPC_ARTS['w-lingjie-tianyuan/shengdao-elder']] }],
    ['qingyuan-gate-disciple', '青元宮守山弟子', 820, 'nokill,guide', 'male', '青元宮山門弟子。', {}],
    ['qingyuan-reception-elder', '青元宮知客長老', 1500, 'nokill,guide', 'male', '青元宮知客長老指點前來拜訪的修士。', {}],
    ['tianling-border-guard', '人妖界碑守衛', 650, 'spar,guide', 'male', '人妖兩族共同派出的界碑守衛。', {}],
    ['yinlang-yaoshuai', '銀狼妖帥', 690, 'sect-master,spar', 'male', '萬妖谷谷主銀狼妖帥，收人族與妖族弟子，主修妖血淬體。', { masterFamily: 'lj-wanyaogu', force: 'lj-wanyaogu-force', arts: [...LINGJIE_NPC_ARTS['w-lingjie-tianyuan/yinlang-yaoshuai']], weapon: 'common/knuckles' }],
    ['tianling-merchant', '天靈妖市掌櫃', 520, 'nokill,shopkeeper,pawn,bookshop', 'female', '妖市掌櫃售賣妖血與補給，也收購各族戰利品與功法秘笈（秘笈六成價）。', { shop: ['lingmi-cake', 'lingquan-gourd', 'low-demon-blood', 'mid-demon-blood', 'common/salve', 'lingmu-jing', 'xuantie-jing'] }],
    ['tianling-master', '敖嘯老祖', 1850, 'sect-master,spar,main', 'male', '天靈城妖族聖殿之主、真龍一族大乘敖嘯老祖，與冰鳳仙子共掌天靈聖殿，化形法體雙修。', { masterFamily: 'lj-tianling', force: 'lj-tianling-force', aliases: ['敖嘯', '敖嘯老祖', '天靈聖主'], arts: [...LINGJIE_NPC_ARTS['w-lingjie-tianyuan/tianling-master']] }],
    ['yaoxue-pool-guardian', '妖血淬體潭守衛', 880, 'nokill,guide', 'male', '妖血淬體潭守衛熟知妖血淬體之法。', {}],
    ['diyuan-camp-captain', '地淵營地統領', 980, 'spar,guide', 'male', '地淵入口營地統領，負責分派巡邏。', {}],
    ['minghe-ferryman', '冥河渡者', 1050, 'nokill,guide', 'male', '冥河岸邊擺渡的灰袍老者。', {}],
  ],
  'w-lingjie-fengyuan-clans': [
    ['feiling-gate-guard', '飛靈邊境關衛', 880, 'spar,guide', 'male', '飛靈族關衛。', {}],
    ['feiling-merchant', '飛靈聖城掌櫃', 760, 'nokill,shopkeeper,pawn', 'male', '飛靈聖城坊市掌櫃，兼收各族雜物與秘笈。', { shop: ['lingmi-cake', 'lingquan-gourd', 'mid-demon-blood', 'common/salve'] }],
    ['feiling-drill-instructor', '飛靈演武教習', 920, 'spar,guide', 'male', '飛靈族演武教習。', {}],
    ['tianpeng-guard', '天鵬聖殿羽衛', 1300, 'spar,guide', 'male', '天鵬聖殿羽衛。', {}],
    ['wuguang-page', '五光長廊靈童', 420, 'nokill,guide', 'male', '五光靈童指引前往靈台之路。', {}],
    ['wuguang-master', '五光大長老', 1450, 'sect-master,spar', 'male', '五光聖族大長老，修五行破法與五色神光。', { masterFamily: 'lj-wuguang', force: 'lj-wuguang-force', arts: [...LINGJIE_NPC_ARTS['w-lingjie-fengyuan-clans/wuguang-master']] }],
    ['juyuan-trial-elder', '巨猿演武崖試煉長老', 1200, 'spar,guide', 'male', '巨猿族派駐演武崖的試煉長老。', {}],
    ['muzu-tree-elder', '萬木靈樹殿長老', 1120, 'nokill,guide', 'male', '木族聖樹林長老。', {}],
    ['yingzu-black-merchant', '影族暗市掌櫃', 900, 'nokill,shopkeeper,pawn', 'male', '影族暗市掌櫃，貨物多不可問來歷，也照收戰利品與秘笈。', { shop: ['common/salve', 'common/neili-pill', 'mid-demon-blood', 'high-demon-blood'] }],
    ['myriad-auction-host', '萬族拍賣會主事', 1500, 'nokill,shopkeeper,pawn,bookshop', 'female', '萬族拍賣會主事，主持各族珍寶競拍，亦售靈心與溫養石、收購秘笈（六成價）。', { shop: ['common/salve', 'common/neili-pill', 'high-demon-blood', 'bigu-pill', 'w-lingjie-tianyuan/fabao-temper-stone', 'w-lingjie-tianyuan/jingang-lingxin', 'w-lingjie-tianyuan/yingang-lingxin', 'w-lingjie-mojie/xuantian-canpian'] }],
    ['myriad-council-elder', '萬族議事壇長老', 1600, 'nokill,guide', 'male', '萬族議事壇長老。', {}],
  ],
  'w-lingjie-leiming': [
    ['leiming-ferryman', '雷鳴渡口船夫', 520, 'nokill,shopkeeper', 'male', '渡口船夫售賣乾糧、靈泉與渡船歇腳。', { shop: ['lingmi-cake', 'lingquan-gourd', 'common/salve', 'common/neili-pill'] }],
    ['tianlei-gate-disciple', '天雷宗守山弟子', 760, 'nokill,guide', 'male', '天雷宗守山弟子。', {}],
    ['tianlei-drill-elder', '天雷練雷坪教習', 1150, 'spar,guide', 'male', '天雷宗教習指導弟子引雷淬體。', {}],
    ['tianlei-disciple', '天雷正殿侍奉弟子', 980, 'nokill,guide', 'male', '天雷正殿侍奉弟子。', {}],
    ['wash-spirit-guide', '洗靈谷口引路靈童', 500, 'nokill,guide', 'male', '洗靈谷口接引靈童。', {}],
    ['guanghan-priest', '廣寒守殿道人', 1050, 'nokill,guide', 'male', '廣寒外殿守殿道人。', {}],
    ['wilderness-road-guide', '蠻荒古道引路人', 1250, 'nokill,guide', 'male', '蠻荒古道入口的引路老者。', {}],
  ],
  'w-lingjie-xuetian': [
    ['xuetian-innkeeper', '血天赤原邊城掌櫃', 600, 'nokill,shopkeeper', 'male', '赤原邊城客棧掌櫃。', { shop: ['lingmi-cake', 'lingquan-gourd', 'mid-demon-blood', 'common/salve'] }],
    ['xuegu-blood-elder', '血骨煉血堂長老', 1280, 'spar,guide', 'male', '血骨煉血堂長老。', {}],
    ['xuegu-master', '血骨門主', 1650, 'sect-master,spar,main', 'male', '血骨門門主，以血煞妖血煉體，氣血深不可測。', { masterFamily: 'lj-xuegumen', force: 'lj-xuegumen-force', arts: [...LINGJIE_NPC_ARTS['w-lingjie-xuetian/xuegu-master']], weapon: 'common/iron-blade' }],
    ['tianyun-border-guard', '天雲邊境關守衛', 850, 'spar,guide', 'male', '天雲邊境關守衛。', {}],
    ['tianyun-merchant', '天雲聖城坊市掌櫃', 900, 'nokill,shopkeeper,pawn', 'female', '天雲聖城掌櫃，兼營各族典當收購。', { shop: ['lingmi-cake', 'lingquan-gourd', 'high-demon-blood', 'common/salve', 'common/neili-pill'] }],
    ['tianyun-trial-instructor', '天雲試煉場教習', 1100, 'spar,guide', 'male', '天雲試煉場教習。', {}],
    ['crystal-guard', '晶族外殿護衛', 1300, 'spar,guide', 'male', '晶族外殿護衛。', {}],
    ['tianyun-priest', '晶族大祭司', 1720, 'sect-master,spar', 'female', '天雲十三族晶族大祭司，擅晶石陣法與神識共鳴。', { masterFamily: 'lj-tianyun', force: 'lj-tianyun-force', arts: [...LINGJIE_NPC_ARTS['w-lingjie-xuetian/tianyun-priest']] }],
    ['xuetian-array-keeper', '血天古傳送壇守衛', 1200, 'nokill,guide', 'male', '古傳送壇守衛。', {}],
  ],
  'w-lingjie-lingzu': [
    ['lingjing-gate-guard', '靈境青門守衛', 160, 'spar,guide', 'male', '靈境青門守衛。', {}],
    ['lingzu-merchant', '靈族外城坊市掌櫃', 140, 'nokill,shopkeeper,pawn,bookshop', 'female', '靈族外城掌櫃，售賣低階靈修所需，亦收購雜物與秘笈（秘笈六成價）。', { shop: ['lingmi-cake', 'lingquan-gourd', 'rough-linen-robe', 'mortal-temper-powder', 'low-demon-blood', 'bigu-pill', 'lingmu-jing', 'wood-puppet-core'] }],
    ['hualing-page', '化靈閣接引童子', 160, 'nokill,guide', 'male', '化靈閣前庭接引童子。', {}],
    ['lingmu-elder', '靈木長老', 700, 'sect-master,spar', 'male', '靈族化靈閣閣主，靈木得道，傳五行純法入門。', { masterFamily: 'lj-hualingge', force: 'lj-hualingge-force', arts: [...LINGJIE_NPC_ARTS['w-lingjie-lingzu/lingmu-elder']] }],
    ['hualing-pool-spirit', '化靈池靈侍', 520, 'nokill,guide', 'female', '化靈池靈侍，司職法修純度洗鍊。', {}],
    ['lingwei-captain', '靈衛校場教頭', 1320, 'spar,guide', 'male', '靈衛校場教頭。', {}],
    ['linghuang-outer-guard', '靈皇外殿護衛', 1400, 'spar,guide', 'male', '靈皇外殿護衛。', {}],
    ['xuantian-tree-spirit', '玄天樹靈', 1700, 'nokill,guide', 'female', '玄天靈樹凝出的樹靈，見證靈族歲月。', {}],
    ['lingzu-array-keeper', '靈境傳送陣守衛', 950, 'nokill,guide', 'male', '看守靈境傳送陣的靈族衛士。', {}],
  ],
  'w-lingjie-wilds': [
    ['wilds-market-host', '蠻荒集市掌櫃', 1000, 'nokill,shopkeeper,pawn', 'male', '蠻荒集市掌櫃售賣各族特產與高階妖血，亦收購戰利品與秘笈。', { shop: ['lingmi-cake', 'lingquan-gourd', 'high-demon-blood', 'supreme-demon-blood', 'common/salve', 'w-lingjie-tianyuan/fabao-temper-stone'] }],
    ['bahuang-pilgrim-guide', '八荒山腳引路人', 800, 'nokill,guide', 'male', '八荒山腳引路人。', {}],
  ],
  'w-lingjie-mojie': [
    ['allied-supply-officer', '聯軍補給官', 1600, 'nokill,shopkeeper,pawn', 'male', '各族聯軍補給官，售賣頂階妖血與丹藥，也收購多餘靈物與秘笈。', { shop: ['lingmi-cake', 'lingquan-gourd', 'supreme-demon-blood', 'common/salve', 'common/neili-pill', 'bigu-pill', 'w-lingjie-tianyuan/fabao-temper-stone', 'w-lingjie-mojie/xuantian-canpian'] }],
    ['nirvana-front-attendant', '涅槃前殿侍者', 1750, 'nokill,guide', 'male', '涅槃聖祖宮前殿侍者。', {}],
  ],
};

const RARE_DROPS = ['common/beast-hide', 'w-lingjie-tianyuan/lingjie-lingcao'];
const LOW_DROPS = ['w-lingjie-mortal/low-demon-blood', 'w-lingjie-mortal/mortal-temper-powder'];
const MID_DROPS = ['w-lingjie-mortal/mid-demon-blood', 'w-lingjie-leiming/thunder-crystal'];
const HIGH_DROPS = ['w-lingjie-mortal/high-demon-blood', 'w-lingjie-xuetian/xuehai-spirit-crystal'];
const TOP_DROPS = ['w-lingjie-mortal/supreme-demon-blood', 'w-lingjie-mojie/niepan-mojing'];

const SPECIAL_MOB_DROPS = Object.freeze({
  // 練氣～築基：機關木傀／鐵甲傀核心、靈木精、玄鐵晶
  'w-lingjie-mortal/bamboo-construct-puppet': [{ item: 'w-lingjie-mortal/wood-puppet-core', chance: 0.4 }, { item: 'w-lingjie-mortal/lingmu-jing', chance: 0.5 }],
  'w-lingjie-mortal/runaway-puppet': [{ item: 'w-lingjie-mortal/wood-puppet-core', chance: 0.45 }, { item: 'w-lingjie-mortal/lingmu-jing', chance: 0.45 }],
  'w-lingjie-mortal/medicine-valley-python': [{ item: 'w-lingjie-mortal/lingmu-jing', chance: 0.6 }, { item: 'w-lingjie-mortal/wood-puppet-core', chance: 0.5 }, { item: 'w-lingjie-mortal/iron-puppet-core', chance: 0.35 }],
  'w-lingjie-mortal/bronze-wood-trial-puppet': [{ item: 'w-lingjie-mortal/iron-puppet-core', chance: 0.45 }, { item: 'w-lingjie-mortal/xuantie-jing', chance: 0.5 }],
  'w-lingjie-mortal/corrupted-mine-golem': [{ item: 'w-lingjie-mortal/iron-puppet-core', chance: 0.5 }, { item: 'w-lingjie-mortal/xuantie-jing', chance: 0.55 }],
  'w-lingjie-mortal/mine-rat-king': [{ item: 'w-lingjie-mortal/xuantie-jing', chance: 0.45 }],
  // 結丹～元嬰：金甲／銀罡靈心與玄陽溫養石
  'w-lingjie-tianyuan/trial-copper-puppet': [{ item: 'w-lingjie-mortal/iron-puppet-core', chance: 0.45 }, { item: 'w-lingjie-mortal/xuantie-jing', chance: 0.5 }],
  'w-lingjie-tianyuan/trial-silver-puppet': [{ item: 'w-lingjie-tianyuan/yingang-lingxin', chance: 0.4 }, { item: 'w-lingjie-tianyuan/fabao-temper-stone', chance: 0.45 }],
  'w-lingjie-tianyuan/trial-gold-puppet': [{ item: 'w-lingjie-tianyuan/jingang-lingxin', chance: 0.5 }, { item: 'w-lingjie-tianyuan/yingang-lingxin', chance: 0.45 }, { item: 'w-lingjie-tianyuan/fabao-temper-stone', chance: 0.5 }],
  'w-lingjie-tianyuan/diyuan-bone-demon': [{ item: 'w-lingjie-tianyuan/fabao-temper-stone', chance: 0.3 }],
  'w-lingjie-tianyuan/diyuan-deep-fiend': [{ item: 'w-lingjie-tianyuan/yingang-lingxin', chance: 0.35 }, { item: 'w-lingjie-tianyuan/fabao-temper-stone', chance: 0.4 }],
  'w-lingjie-tianyuan/minghe-beast': [{ item: 'w-lingjie-tianyuan/yingang-lingxin', chance: 0.5 }, { item: 'w-lingjie-tianyuan/fabao-temper-stone', chance: 0.55 }],
  'w-lingjie-leiming/guanghan-gold-puppet': [{ item: 'w-lingjie-tianyuan/jingang-lingxin', chance: 0.5 }, { item: 'w-lingjie-mojie/xuantian-canpian', chance: 0.35 }],
  // 合體～大乘：玄天殘片與蟹道人核心
  'w-lingjie-mojie/ancient-demon-commander': [{ item: 'w-lingjie-mojie/xuantian-canpian', chance: 0.4 }],
  'w-lingjie-mojie/sha-pool-guardian': [{ item: 'w-lingjie-mojie/xuantian-canpian', chance: 0.45 }, { item: 'w-lingjie-mojie/xiedaoren-core', chance: 0.25 }],
  'w-lingjie-mojie/six-extremes-shadow': [{ item: 'w-lingjie-mojie/xuantian-canpian', chance: 0.5 }],
  'w-lingjie-mojie/blood-light-sage': [{ item: 'w-lingjie-mojie/xuantian-canpian', chance: 0.55 }, { item: 'w-lingjie-mojie/xiedaoren-core', chance: 0.3 }],
});

function dropList(level, fullId = '') {
  const tier = level < 230 ? LOW_DROPS : level < 987 ? MID_DROPS : level < 1688 ? HIGH_DROPS : TOP_DROPS;
  const base = [
    { item: tier[0], chance: level >= 1000 ? 0.25 : 0.45 },
    { item: tier[1] || RARE_DROPS[1], chance: 0.22 },
    { item: 'common/beast-hide', chance: 0.25 },
  ];
  const extra = SPECIAL_MOB_DROPS[fullId] || [];
  return extra.length ? [...extra, ...base] : base;
}

function abilitySet(name, level) {
  const boost = level >= 1688 ? 1.18 : 1;
  return [
    { name: `${name}・本命一擊`, kind: 'damage', mult: 2.0 * boost, chance: 0.16, charge: level >= 987, warn: `{HIR}${name}靈力凝聚，蓄勢待發！{NOR}`, msg: `$N催動靈力，一記「${name}・本命一擊」直取$n的$l！` },
    { name: `${name}・靈域橫掃`, kind: 'aoe', mult: 1.35 * boost, chance: 0.10, msg: `$N展開靈域，一股磅礴靈壓向四周橫掃！` },
    { name: `${name}・回元`, kind: 'heal', amount: 0.12, chance: 0.08, below: 0.55, msg: `$N運轉回元之術，傷勢緩緩恢復。` },
  ];
}

function makeMaster(def, arts = def.arts || [], cat = def.cat || 'spells') {
  const level = Math.max(def.level || 700, 1);
  // 師尊也要傳通用基本功與每門特殊武學對應的 cats（含基本法術 spells），弟子才練得起特殊招式。
  const baseCats = [...new Set([
    'force', 'dodge', 'parry', cat,
    ...arts.flatMap((a) => LINGJIE_ARTS[a]?.cats || []),
  ])];
  return {
    family: def.masterFamily, rank: 1, public: false,
    teaches: {
      ...Object.fromEntries(baseCats.map((c) => [c, level])),
      [def.force]: level,
      ...Object.fromEntries(arts.map((a) => [a, level])),
    },
  };
}

function buildNpc(zone, key, def, isMob) {
  const id = `${zone.id}/${key}`;
  const assignedArts = LINGJIE_NPC_ARTS[id] || def.arts || [];
  const level = Math.max(1, Math.round(def.level));
  const isAnimal = def.flags?.includes('animal');
  const cat = def.cat || (isAnimal ? 'unarmed' : 'spells');
  const skills = { force: level, [cat]: level, dodge: level, parry: level, literate: Math.min(level, 150) };
  if (def.force) {
    skills[def.force] = level;
    for (const a of assignedArts) skills[a] = level;
  }
  const flags = [...new Set(def.flags || [])];
  if (!flags.includes('nokill') && !flags.includes('sect-master') && !flags.includes('shopkeeper')) flags.push('spar');
  const master = def.masterFamily ? makeMaster(def, assignedArts, cat) : null;
  if (master) for (const k of Object.keys(master.teaches)) skills[k] = level;
  const title = isAnimal ? '靈界妖獸' : master ? `${def.name}・師尊` : def.flags?.includes('shopkeeper') ? '靈界商販' : '靈界修士';
  const proto = {
    name: def.name, title, ids: [def.name, key], gender: def.gender || (isAnimal ? 'none' : 'male'),
    level, desc: def.desc || `${def.name}，${level}級靈界生靈。`, kind: 'npc', zone: zone.id,
    flags, skills,
    enable: { ...(def.force ? { force: def.force } : {}), ...(assignedArts[0] ? { [cat]: assignedArts[0] } : {}) },
    ...(master ? { master } : {}),
    weapon: def.weapon || (isAnimal ? undefined : 'common/steel-sword'),
    wear: [],
    abilities: abilitySet(def.name, level),
    attackMsgs: isAnimal
      ? [`$N張口撲向$n的$l！`, `$N化作一道殘影，利爪直取$n的$l！`]
      : [`$N抬手凝出靈光，直取$n的$l！`, `$N周身法力一盪，威力駭人地轟向$n的$l！`],
    drops: isAnimal || flags.includes('elite') || flags.includes('boss') || flags.includes('spar')
      ? dropList(level, id) : [{ item: 'common/salve', chance: 0.3 }],
    ask: {
      '來歷|身分|身份': `${def.name}：${title}。`,
      '拜師|入門': master ? `想入我${LINGJIE_SECTS.find((s) => s.id === def.masterFamily)?.name || '門派'}？入門後必傾囊相授，切記法體雙修、根基為先。` : '我並非師門長輩；請向各派師尊拜師。',
      '修煉|指點|突破|任務': master ? '初入仙途先拜師、練基本功；體修可輸入 body 看境界、到標有 temper 的聖地淬體。' : '靈界廣袤，各板塊皆有適合你境界的練功去處。',
      ...(def.ask || {}),
    },
    ...(def.shop ? { shop: { sells: [...def.shop] } } : {}),
    _lingjie: true,
    _v21: true,
    ...(def.extra || {}),
  };
  return proto;
}

function makeRoom(zoneId, [id, name, flagsCsv, spawnCsv, desc]) {
  const block = BLOCK[zoneId] || { id: 'block11', name: '魔界聖域、魔劫前線與飛昇台', levels: 'L1500–L2026', desc: '' };
  const flags = ['spirit_rich', ...flagsCsv.split(',').filter(Boolean)];
  if (flags.includes('boss-room') && !flags.includes('danger')) flags.push('danger');
  if (flags.includes('temper')) flags.push('tempering-site');
  const spawns = String(spawnCsv || '').split(',').map((s) => s.trim()).filter(Boolean).map((npc) => ({ npc, max: 1 }));
  return {
    id, name, zone: zoneId, block: block.id, region: block.name,
    desc: desc || `${name}位於${block.name}（${block.levels}）。${block.desc}`,
    flags: [...new Set(flags)], aura: 'spirit_rich', exits: {}, spawns,
    details: {
      '地勢': `${name}靈氣與${block.name}地脈相連，四周靈壓隨深淺而異。`,
      '傳聞': `${name}是靈界${block.levels}修士歷練、交易或拜師的重要去處。`,
    },
    levelBand: block.levels,
  };
}

const DIR_VEC = { east: [1, 0], west: [-1, 0], north: [0, 1], south: [0, -1] };
const OPP = { east: 'west', west: 'east', north: 'south', south: 'north' };
function dirBetween(a, b) {
  for (const [d, [dx, dy]] of Object.entries(DIR_VEC)) if (b.x === a.x + dx && b.y === a.y + dy) return d;
  return null;
}

// ---------- v2.3：11 大板塊重構（205 → 234 房）----------
// 既有 8 個 zone id 對應規格前 8 板塊；新增 3 個 zone 收攏廣寒界／冥河苦靈島／魔界邊境。
// 只搬房、不搬 zone.npcs／zone.items：所有既有 NPC／物品原型 full id 保持不變（大量測試與門派／掉落引用）。
// 被搬房的本地生怪鍵在搬家時改寫為原 zone 的 full id，世界驗證仍可解析原型。
const REBLOCK_TARGETS = Object.freeze({
  // 2) 飛靈族與天鵬聖山 → 3) 地淵深層
  'w-lingjie-tianyuan/diyuan-gate': 'w-lingjie-leiming',
  'w-lingjie-tianyuan/diyuan-layer-1': 'w-lingjie-leiming',
  'w-lingjie-tianyuan/diyuan-layer-4': 'w-lingjie-leiming',
  'w-lingjie-tianyuan/diyuan-lair': 'w-lingjie-leiming',
  'w-lingjie-tianyuan/diyuan-qingmu-hall': 'w-lingjie-leiming',
  'w-lingjie-tianyuan/diyuan-yinling-hall': 'w-lingjie-leiming',
  'w-lingjie-tianyuan/diyuan-zixue-cavern': 'w-lingjie-leiming',
  'w-lingjie-tianyuan/diyuan-yinjia-pool': 'w-lingjie-leiming',
  // 冥河 → 冥河之地與苦靈島
  'w-lingjie-tianyuan/minghe-bank': 'w-lingjie-minghe',
  'w-lingjie-tianyuan/minghe-island': 'w-lingjie-minghe',
  'w-lingjie-tianyuan/minghe-shore': 'w-lingjie-minghe',
  'w-lingjie-tianyuan/minghe-ferry': 'w-lingjie-minghe',
  'w-lingjie-tianyuan/minghe-shenru-cave': 'w-lingjie-minghe',
  'w-lingjie-tianyuan/minghe-ancient-tomb': 'w-lingjie-minghe',
  'w-lingjie-tianyuan/minghe-qingyuan-dais': 'w-lingjie-minghe',
  // 妖谷／妖血 → 蠻荒
  'w-lingjie-tianyuan/wanyao-valley-outer': 'w-lingjie-mojie',
  'w-lingjie-tianyuan/yaoxue-pool': 'w-lingjie-mojie',
  // 木族聖地 → 木族聖地與空魚海域
  'w-lingjie-fengyuan-clans/muzu-sacred-grove': 'w-lingjie-lingzu',
  'w-lingjie-fengyuan-clans/mumian-tree-core': 'w-lingjie-lingzu',
  // 其餘異族 → 蠻荒
  'w-lingjie-fengyuan-clans/juyuan-stone-road': 'w-lingjie-mojie',
  'w-lingjie-fengyuan-clans/yingzu-dark-valley': 'w-lingjie-mojie',
  'w-lingjie-fengyuan-clans/yecha-abyss': 'w-lingjie-mojie',
  // 廣寒界 → 廣寒界秘境
  'w-lingjie-leiming/guanghan-ruin': 'w-lingjie-guanghan',
  'w-lingjie-leiming/guanghan-outer-hall': 'w-lingjie-guanghan',
  'w-lingjie-leiming/guanghan-herb-garden': 'w-lingjie-guanghan',
  'w-lingjie-leiming/guanghan-palace-ruins': 'w-lingjie-guanghan',
  'w-lingjie-leiming/guanghan-gate': 'w-lingjie-guanghan',
  'w-lingjie-leiming/guanghan-gravity-plain': 'w-lingjie-guanghan',
  'w-lingjie-leiming/guanghan-puppet-hall': 'w-lingjie-guanghan',
  'w-lingjie-leiming/guanghan-core-palace': 'w-lingjie-guanghan',
  // 洗靈池 → 魔界邊境
  'w-lingjie-leiming/wash-spirit-pool': 'w-lingjie-mojie-border',
  'w-lingjie-leiming/wash-spirit-valley': 'w-lingjie-mojie-border',
  // 苦靈島 → 冥河之地與苦靈島
  'w-lingjie-xuetian/kuling-pier': 'w-lingjie-minghe',
  'w-lingjie-xuetian/kuling-blood-forest': 'w-lingjie-minghe',
  'w-lingjie-xuetian/kuling-sword-valley': 'w-lingjie-minghe',
  'w-lingjie-xuetian/kuling-altar': 'w-lingjie-minghe',
  'w-lingjie-xuetian/kuling-ice-cave': 'w-lingjie-minghe',
  // 蠻荒真靈古族支線 → 蠻荒世界
  'w-lingjie-wilds/bahuang-baize-court': 'w-lingjie-mojie',
  'w-lingjie-wilds/bahuang-luohou-abyss': 'w-lingjie-mojie',
  // 魔界邊境／洗煞／血祭前線 → 魔界邊境
  'w-lingjie-mojie/realm-barrier': 'w-lingjie-mojie-border',
  'w-lingjie-mojie/allied-supply-camp': 'w-lingjie-mojie-border',
  'w-lingjie-mojie/majie-frontline': 'w-lingjie-mojie-border',
  'w-lingjie-mojie/demon-gold-outer': 'w-lingjie-mojie-border',
  'w-lingjie-mojie/demon-gold-deep': 'w-lingjie-mojie-border',
  'w-lingjie-mojie/sha-temper-outer': 'w-lingjie-mojie-border',
  'w-lingjie-mojie/sha-temper-pool': 'w-lingjie-mojie-border',
  'w-lingjie-mojie/nirvana-front-hall': 'w-lingjie-mojie-border',
  'w-lingjie-mojie/feisheng-immortal-dais': 'w-lingjie-mojie-border',
});
const V126_BASE_MOVES = buildLingjieV126RoomMoves(REBLOCK_TARGETS);
function resolveV130Zone(full) {
  let zone = full.split('/')[0];
  let cur = full;
  const seen = new Set();
  while (V130_ROOM_MOVES[cur] && !seen.has(cur)) {
    seen.add(cur);
    zone = V130_ROOM_MOVES[cur];
    cur = `${zone}/${full.split('/')[1]}`;
  }
  return zone;
}
export const LINGJIE_ROOM_MOVES = Object.freeze(Object.fromEntries([
  ...Object.entries(V126_BASE_MOVES).map(([oldFull, targetZone]) => [oldFull, resolveV130Zone(`${targetZone}/${oldFull.split('/')[1]}`)]),
  ...Object.entries(V130_ROOM_MOVES).map(([oldFull, targetZone]) => [oldFull, resolveV130Zone(`${targetZone}/${oldFull.split('/')[1]}`)]),
]));
export { LINGJIE_V126_NEW_ROOM_IDS };

// 新增 29 房（把 11 大板塊補到規格房數；每房皆有生怪、詳述與兩條細節）。
// [id, 名稱, 旗標, 生怪(full id), 描述]
const REBLOCK_NEW_ROOMS = Object.freeze({
  'w-lingjie-mortal': [
    ['yuantian-pavilion', '淵天閣', 'safe,city,sect-hall', 'w-lingjie-tianyuan/qingming-aide',
      '淵天閣矗立風元大陸人族外城之巔，九重飛簷似要刺入雲海；閣中典藏天淵城歷代密卷、靈界疆域圖與青冥衛巡防玉簡，人族修士多在此接取試煉、查閱淵天古錄。'],
    ['tianyuan-city-gate', '天淵城門', 'safe,outdoor', 'w-lingjie-tianyuan/tianyuan-gate-guard',
      '天淵城門以玄青巨石砌成，門楣「天淵」二字靈光流轉，兩列青冥衛披甲按劍守衛；入城者多自外城傳送廣場而來，城門之後便是人妖兩族共治的風元腹地。'],
  ],
  'w-lingjie-leiming': [
    ['diyuan-second-layer', '地淵二層・冥霧甬道', 'outdoor', 'w-lingjie-tianyuan/diyuan-bat',
      '地淵二層冥霧甬道盤旋向下，石壁滲著漆黑妖氣，成群地淵陰蝠倒懸穹頂；青冥衛初階巡守多在此清理妖巢外圍，再深入三層妖王殿堂。'],
    ['diyuan-sixth-gate', '地淵六層・玄鬼石門', 'outdoor,boss-room', 'w-lingjie-tianyuan/diyuan-deep-fiend',
      '地淵六層玄鬼石門被陰煞之氣蝕出斑駁裂紋，門後寒潭深不見底，八千陰甲玄鬼沉睡其中；此處是地淵深處最後一道關卡，陰氣濃得令法寶靈光都黯淡三分。'],
  ],
  'w-lingjie-xuetian': [
    ['tianjing-city', '天晶城坊市', 'safe,city,inn,shop,pawn', 'w-lingjie-xuetian/tianyun-merchant',
      '天晶城坊市以七彩晶石鋪街，攤位陳列晶族法器、雷鳴靈材與百族戰利品；往來五光族、火陽族與角魔族修士在街角交換秘寶，是雷鳴大陸最熱鬧的商盟據點。'],
    ['huoyang-altar', '火陽族聖壇', 'safe,outdoor,temper', 'w-lingjie-xuetian/tianyun-priest',
      '火陽族聖壇烈焰終年不熄，壇心懸著一輪赤金火陽虛影；火陽族修士以烈陽神火淬鍊肉身與法寶，壇邊靈漩邪光化作赤色旋渦，映得整片山巖通紅。'],
    ['jiaomo-outpost', '角魔族前哨', 'outdoor', 'w-lingjie-xuetian/tianyun-border-guard',
      '角魔族前哨倚雷鳴大陸東緣的黑色山脊而建，鹿角狀魔紋旗幟獵獵作響；角魔族斥候在此監視百族大戰前線，也暗中與過路修士交易罕見的角魔材料。'],
    ['hundred-clans-battlefield', '百族大戰前線', 'outdoor', 'w-lingjie-xuetian/xuetian-ancient-soul',
      '百族大戰前線焦土連綿，破碎旗幟與殘缺法寶半埋砂礫之中；百族聯軍與魔潮在此反覆拉鋸，殘留的雷靈與血煞之氣交織成終年不散的暗紅煙霞。'],
  ],
  'w-lingjie-guanghan': [
    ['guanghan-teleport-hall', '廣寒令傳送殿', 'safe,outdoor,teleport', 'w-lingjie-leiming/guanghan-priest',
      '廣寒令傳送殿以寒玉為柱、月華為燈，持廣寒令者可在此啟動上古空間陣紋直入廣寒界秘境；殿心月輪緩緩轉動，清冷靈光灑落，照出陣紋中殘存的仙界氣息。'],
    ['guanghan-immortal-herb-park', '上古仙界靈藥園', 'outdoor', 'w-lingjie-leiming/guanghan-herb-spirit',
      '上古仙界靈藥園藥畦井然，靈氣凝成的清露掛在仙草葉尖；相傳此地曾栽種真仙靈藥，如今雖多荒蕪，仍有月華灌溉的靈藥在寒霧中吐露微光。'],
    ['guanghan-crab-awakening-hall', '蟹道人覺醒古殿', 'safe,outdoor,sect-hall', 'w-lingjie-leiming/guanghan-priest',
      '蟹道人覺醒古殿深藏廣寒界核心，殿中仙傀殘骸排列成陣，中央雷紋祭台泛著暗金冷光；五階段覺醒儀式便在此進行，沉睡的偽仙傀儡將逐步重拾雷道神通。'],
    ['guanghan-zhenji-membrane', '真極之膜碎片', 'outdoor', 'w-lingjie-leiming/guanghan-gold-puppet',
      '廣寒界深處懸著一片真極之膜碎片，薄如蟬翼卻沉重如山，表面流轉著仙界法則紋路；寒光自膜面折射而出，尋常法寶一觸便靈性盡失，唯體修與神識強者敢於靠近。'],
    ['guanghan-moon-pool', '廣寒月池', 'safe,outdoor,water', 'w-lingjie-leiming/guanghan-canling',
      '廣寒月池水色如銀，池面終年倒映一輪不落冷月；傳說月華靈氣自池底寒泉湧出，可洗滌修士神識疲憊，亦滋養廣寒界殘存的月系靈物。'],
    ['guanghan-ice-plain', '廣寒冰原', 'outdoor', 'w-lingjie-leiming/guanghan-gold-puppet',
      '廣寒冰原一望無際，冰裂深谷中封著遠古仙戰遺留的傀儡殘軀；罡風捲起碎冰如刀，吹過冰面時帶起陣陣清越月鳴，似在訴說廣寒界沉沒的往事。'],
    ['guanghan-immortal-array', '廣寒仙界古陣', 'outdoor,teleport', 'w-lingjie-leiming/guanghan-priest',
      '廣寒仙界古陣的九根月紋石柱半陷冰層，陣心星圖明滅不定，仍維繫著秘境與外界的空間通道；陣紋每轉一輪，便有細碎仙靈之氣自裂隙滲出。'],
    ['guanghan-crystal-grotto', '廣寒晶洞', 'outdoor', 'w-lingjie-leiming/guanghan-gold-puppet',
      '廣寒晶洞洞壁綴滿寒玉晶簇，月華穿入洞中折射出萬千清光；洞底月寒泉旁散落著仙界傀儡的斷臂殘甲，靈氣濃郁卻冰冷刺骨，是尋覓廣寒古物的必經之所。'],
  ],
  'w-lingjie-minghe': [
    ['minghe-blood-river', '冥河血河渡', 'outdoor,water', 'w-lingjie-tianyuan/minghe-ferryman',
      '冥河血河渡水面暗紅翻湧，陰霧鎖住兩岸蘆葦，渡船停靠在朽木樁旁；河底陰獸不時翻起巨尾，激起一圈圈腥風，尋常修士需結伴以陽剛功法方能渡河。'],
    ['kuling-island-port', '苦靈島渡口', 'safe,outdoor,water', 'w-lingjie-xuetian/blood-sea-rakshasa',
      '苦靈島渡口潮聲如雷，黑礁間泊著幾艘以妖骨加固的樓船；島上玄天靈氣沖天，引得各方修士與妖族在此候船登島，海風中飄著血霧與玄天劍意。'],
    ['kuling-storm-cliff', '苦靈島風暴崖', 'outdoor', 'w-lingjie-xuetian/xuegu-master',
      '苦靈島風暴崖孤懸海霧之上，罡風捲著碎石與血雨拍打崖壁；崖頂視野開闊，可俯瞰斬靈劍谷與玄天劍壇，亦能警惕四方勢力的戰船逼近。'],
    ['kuling-sword-tomb', '苦靈島劍塚', 'outdoor,boss-room', 'w-lingjie-xuetian/xuegu-master',
      '苦靈島劍塚插滿歷代劍修遺劍，劍意殘存不散，劍柄在風中，發出低鳴；玄天靈氣自劍塚縫隙滲出，與殘劍共鳴，是苦靈島上最凝練的磨劍之地。'],
    ['minghe-soul-forest', '冥河魂林', 'outdoor', 'w-lingjie-tianyuan/diyuan-deep-fiend',
      '冥河魂林古木枯瘦如骨，枝椏間掛著幽綠鬼火，陰風穿林而過如萬魂低語；林中陰煞之氣濃稠，鬼道修士可藉此淬鍊法力，體修則需以雄渾氣血護體。'],
    ['kuling-sea-market', '苦靈島海市', 'safe,city,inn,shop,pawn', 'w-lingjie-xuetian/xuetian-innkeeper',
      '苦靈島海市沿礁岸搭建，木棚間懸著避風血燈，攤上擺滿玄天殘劍、海妖內丹與苦靈特產；各方修士在此交易情報與靈材，人聲鼎沸中卻暗藏刀光劍影。'],
  ],
  'w-lingjie-mojie-border': [
    ['mojie-rift-gate', '魔界空間裂隙', 'safe,outdoor', 'w-lingjie-mojie/barrier-guardian',
      '魔界空間裂隙如一道漆黑傷痕懸於半空，裂隙邊緣空間靈紋扭曲翻捲，不時滲出精純魔氣；兩界壁壘守衛在旁設下警戒禁制，防範魔物循裂隙潛入靈界。'],
    ['xiling-pool-bank', '洗靈池畔', 'safe,outdoor,water,temper', 'w-lingjie-leiming/wash-spirit-guardian',
      '洗靈池畔靈霧溫潤如春，碧色池水如鏡，映著五色靈石微光；以真靈精血為引可洗滌雜根、覺醒副靈根，石碑古篆記載著洗靈之法與終身一次的限制。'],
    ['mojie-border-road', '魔界邊境古道', 'outdoor', 'w-lingjie-mojie/demon-gold-vanguard',
      '魔界邊境古道沿漆黑山脊蜿蜒，石板被魔氣侵染成暗紫色，路旁枯樹掛著詭異魔紋；往來聯軍斥候與魔道散修在此交錯而過，誰也不敢在夜色中久留。'],
    ['mojie-ancestor-battlefield', '魔界始祖戰場', 'outdoor,boss-room', 'w-lingjie-mojie/yuanyan-shizu',
      '魔界始祖戰場大地龜裂，殘存魔焰與梵音在溝壑間明滅，三首魔蛟與涅槃黑蓮的虛影交疊不散；單挑始祖的試煉便在此展開，威壓幾乎凝成實質。'],
    ['majie-ascension-platform', '飛昇雷劫台', 'safe,outdoor', 'w-lingjie-mojie/feisheng-jieyin',
      '飛昇雷劫台以白玉砌成，台面刻著仙界接引陣紋，陣心懸著一縷金銀劫雷；靈界大乘修士須在此歷大乘天劫，方能感應仙界通道、踏上飛昇之路。'],
    ['mojie-supply-port', '魔界補給渡口', 'safe,outdoor,inn', 'w-lingjie-mojie/allied-supply-officer',
      '魔界補給渡口舟船雲集，聯軍在此卸下丹藥、符籙與傀儡零件，再轉運至魔劫前線；渡口木牌上刻著各族聯軍旗號，空氣中混著海腥與丹藥苦香。'],
    ['mojie-scout-camp', '魔界斥候營', 'safe,outdoor', 'w-lingjie-mojie/frontline-veteran',
      '魔界斥候營帳篷低矮隱蔽，帳外枯枝上綁著警戒符鈴；前線老兵在此輪值放哨，記錄魔潮動向與裂隙異變，營火映著一張張滿是風霜與舊疤的臉。'],
  ],
});

function reblockLingjieZones(byId, zones) {
  // 1) 建立 3 個新板塊 zone（廣寒界／冥河苦靈島／魔界邊境）。
  for (const block of LINGJIE_BLOCKS) {
    if (byId.has(block.zone)) continue;
    const zone = {
      id: block.zone, name: `${LINGJIE_WORLD_NAME}・${block.name}`, reset: 1200,
      aura: 'spirit_rich', region: '靈界', block: block.id, parentWorld: LINGJIE_WORLD,
      rooms: {}, npcs: {}, items: {},
    };
    zones.push(zone);
    byId.set(zone.id, zone);
  }
  // v126 臨時板塊（舊 w-lingjie-mojie-border）：先建立，待第二階段整併後移除。
  for (const targetZoneId of new Set(Object.values(REBLOCK_TARGETS))) {
    if (byId.has(targetZoneId)) continue;
    const zone = {
      id: targetZoneId, name: `${LINGJIE_WORLD_NAME}・魔界邊境・洗靈池與飛昇台`, reset: 1200,
      aura: 'spirit_rich', region: '靈界', block: 'block11', parentWorld: LINGJIE_WORLD,
      rooms: {}, npcs: {}, items: {},
    };
    zones.push(zone);
    byId.set(zone.id, zone);
  }
  // 2) 搬房：只搬 room（連同 spawns 正規化），NPC／物品留在原 zone。
  for (const [full, targetZoneId] of Object.entries(REBLOCK_TARGETS)) {
    const [srcId, local] = full.split('/');
    const src = byId.get(srcId), dst = byId.get(targetZoneId);
    if (!src || !dst || !src.rooms[local]) throw new Error(`v2.3 reblock: missing room ${full}`);
    const room = src.rooms[local];
    delete src.rooms[local];
    room.spawns = (room.spawns || []).map((s) => ({ ...s, npc: String(s.npc || '').includes('/') ? s.npc : `${srcId}/${s.npc}` }));
    room.zone = dst.id;
    const block = LINGJIE_BLOCKS.find((b) => b.zone === dst.id);
    room.block = block?.id || room.block;
    room.region = block?.name || room.region;
    room.levelBand = block?.levels || room.levelBand;
    dst.rooms[local] = room;
  }
  // 3) 補新房間。
  for (const [zoneId, specs] of Object.entries(REBLOCK_NEW_ROOMS)) {
    const zone = byId.get(zoneId);
    if (!zone) throw new Error(`v2.3 reblock: missing zone ${zoneId}`);
    for (const spec of specs) {
      if (zone.rooms[spec[0]]) continue;
      zone.rooms[spec[0]] = makeRoom(zoneId, spec);
    }
  }
}

/**
 * 掃描舊 32 房、移轉雷鳴／靈皇／師尊所屬、加入 136 新房間與新 NPC，最後重建全 168 房蛇行正交路網。
 * @param {Array} zones 舊 lingjie-world.js 已建立的八個 zone（新四區目前為空）
 * @returns {{ npcs: Record<string, object>, extraItemIds: string[], roomCount: number }}
 */
export function augmentLingjieWorldV21(zones) {
  const byId = new Map(zones.map((z) => [z.id, z]));
  const npcs = {};

  // 1) 三個舊天淵房移隸雷鳴板塊；靈皇聖殿移隸靈族聖域。原 zone 內的 NPC 一起移轉。
  const relocateRoom = (fromId, toId, localId, patch = {}) => {
    const from = byId.get(fromId), to = byId.get(toId);
    if (!from.rooms[localId]) return;
    const room = { ...from.rooms[localId], ...patch, zone: toId, block: to.block, region: to.name };
    to.rooms[localId] = room;
    delete from.rooms[localId];
    const npcKeys = new Set((room.spawns || []).map((s) => s.npc));
    for (const k of npcKeys) {
      if (from.npcs[k]) { to.npcs[k] = from.npcs[k]; delete from.npcs[k]; }
    }
  };
  // 雷鳴大陸舊主城房改作雷鳴渡口：原雷罡尊者移駐天雷正殿（新房間 SERVICE_TABLE 已重建其師承資料較完整，故舊 proto 只留作相容）
  relocateRoom('w-lingjie-tianyuan', 'w-lingjie-leiming', 'leiming-continent', {
    name: '雷鳴渡口', desc: '雷鳴大陸西岸的渡口坊市，來往天淵、雷鳴與廣寒界的修士在此歇腳補給；遠處紫黑雷雲低垂，雷聲如萬馬奔騰。',
    flags: ['spirit_rich', 'safe', 'outdoor', 'city', 'inn', 'shop', 'teleport'],
    spawns: [{ npc: 'leiming-ferryman', max: 1 }],
  });
  const oldLeigang = byId.get('w-lingjie-tianyuan').npcs['leigang-zunzhe'];
  if (oldLeigang) {
    byId.get('w-lingjie-leiming').npcs['leigang-zunzhe'] = oldLeigang;
    delete byId.get('w-lingjie-tianyuan').npcs['leigang-zunzhe'];
  }
  for (const id of ['wash-spirit-guardian', 'guanghan-canling']) {
    if (byId.get('w-lingjie-tianyuan').npcs[id]) {
      byId.get('w-lingjie-leiming').npcs[id] = byId.get('w-lingjie-tianyuan').npcs[id];
      delete byId.get('w-lingjie-tianyuan').npcs[id];
    }
  }
  relocateRoom('w-lingjie-tianyuan', 'w-lingjie-leiming', 'wash-spirit-pool', { name: '雷鳴大陸・洗靈池' });
  relocateRoom('w-lingjie-tianyuan', 'w-lingjie-leiming', 'guanghan-ruin', { name: '廣寒界殘門' });
  // 雷罡尊者保留在天雷正殿駐錫，也在舊雷鳴渡口設接引分院，讓舊存檔位置與新師門聖地都能找到他。
  const ferry = byId.get('w-lingjie-leiming').rooms['leiming-continent'];
  if (ferry && !ferry.spawns.some((s) => s.npc === 'leigang-zunzhe')) ferry.spawns.push({ npc: 'leigang-zunzhe', max: 1 });
  relocateRoom('w-lingjie-mojie', 'w-lingjie-lingzu', 'linghuang-temple', { name: '靈皇聖殿' });
  // 舊天淵已無 leigang/wash/guanghan NPC；其 zone.spawns 已由 relocate 更新。
  delete byId.get('w-lingjie-tianyuan').npcs['leigang-zunzhe'];
  // 靈族守衛一起移入聖域
  if (byId.get('w-lingjie-mojie').npcs['lingzu-guard']) {
    byId.get('w-lingjie-lingzu').npcs['lingzu-guard'] = byId.get('w-lingjie-mojie').npcs['lingzu-guard'];
    delete byId.get('w-lingjie-mojie').npcs['lingzu-guard'];
  }
  // 岳冕、山嶽巨猿保留舊蠻荒 proto ID（舊存檔／舊測試相容）；新族群聖殿與演武崖以完整 id 增列同一師尊為生怪。
  // 舊殿仍留其本尊，等同祖師分身在不同聖地授課。
  // 幻月老祖原位蠻荒，移駐同板塊的神識秘境；先自舊集結營移除生怪，新秘境加入後由新資料生怪。
  for (const r of Object.values(byId.get('w-lingjie-wilds').rooms)) r.spawns = (r.spawns || []).filter((s) => s.npc !== 'huanyue-laozu');
  // 涅槃聖祖宮含寶花／元魘支線：兩位舊始祖師尊 family 併入 lj-niepan。
  for (const local of ['baohua-shizu', 'yuanyan-shizu']) {
    const npc = byId.get('w-lingjie-mojie').npcs[local];
    if (npc?.master) {
      npc.master.family = 'lj-niepan';
      npc.master.rank = 2;
      npc.master.public = true;
      npc.master.branch = local === 'baohua-shizu' ? '寶花' : '元魘';
    }
  }
  // 舊外門教習兼任新 22 派之一「天淵外門」師尊並補技能。
  const outer = byId.get('w-lingjie-mortal').npcs['outer-instructor'];
  if (outer) {
    const outerArts = LINGJIE_NPC_ARTS['w-lingjie-mortal/outer-instructor'];
    outer.force = 'lj-tianyuan-outer-force';
    outer.skills = { ...(outer.skills || {}), 'lj-tianyuan-outer-force': outer.level, ...Object.fromEntries(outerArts.map((a) => [a, outer.level])) };
    const outerBase = [...new Set(['force', 'dodge', 'parry', 'sword', ...outerArts.flatMap((a) => LINGJIE_ARTS[a]?.cats || [])])];
    outer.master = { family: 'lj-tianyuan-outer', rank: 1, public: false, teaches: { ...Object.fromEntries(outerBase.map((c) => [c, outer.level])), 'lj-tianyuan-outer-force': outer.level, ...Object.fromEntries(outerArts.map((a) => [a, outer.level])) } };
    outer.enable = { ...(outer.enable || {}), force: 'lj-tianyuan-outer-force', sword: outerArts[0] };
    outer.master.branch = undefined;
    outer.flags = [...new Set([...(outer.flags || []), 'sect-master'])];
  }

  // 2) 加入新房間與新 NPC。
  for (const [zoneId, specs] of Object.entries(V21_ROOM_SPECS)) {
    const zone = byId.get(zoneId);
    for (const spec of specs) {
      if (!zone.rooms[spec[0]]) zone.rooms[spec[0]] = makeRoom(zoneId, spec);
    }
  }
  // 原有真靈血池同時是 v2.1 第八階體修聖地（保留原旗標，再加 temper）。
  const bloodPool = byId.get('w-lingjie-wilds').rooms['zhenling-blood-pool'];
  if (bloodPool && !bloodPool.flags.includes('temper')) bloodPool.flags = [...bloodPool.flags, 'temper', 'tempering-site'];
  for (const [zoneId, rid, fullId] of [
    ['w-lingjie-fengyuan-clans', 'tianpeng-hall', 'w-lingjie-wilds/yuemiao'],
    ['w-lingjie-fengyuan-clans', 'juyuan-cliff', 'w-lingjie-wilds/shanyue-juyuan'],
  ]) {
    const room = byId.get(zoneId)?.rooms[rid];
    if (room && !room.spawns.some((s) => s.npc === fullId)) room.spawns.push({ npc: fullId, max: 1 });
  }
  for (const [zoneId, rows] of Object.entries(MOB_TABLE)) {
    const zone = byId.get(zoneId);
    for (const [key, name, level, flagsCsv] of rows) {
      if (zone.npcs[key]) continue;
      const flags = flagsCsv.split(',').flatMap((f) => f === 'animal' || f === 'elite' || f === 'boss' ? [f, 'animal'].slice(f === 'animal' ? 1 : 0) : [f]);
      const proto = buildNpc(zone, key, { name, level, flags: [...new Set(flags)] }, true);
      zone.npcs[key] = proto;
      npcs[`${zoneId}/${key}`] = proto;
    }
  }
  for (const [zoneId, rows] of Object.entries(SERVICE_TABLE)) {
    const zone = byId.get(zoneId);
    for (const [key, name, level, flagsCsv, gender, desc, extra] of rows) {
      if (zone.npcs[key]) continue;
      const flags = flagsCsv.split(',').filter(Boolean);
      const proto = buildNpc(zone, key, { name, level, flags, gender, desc, ...extra, force: extra.force, arts: extra.arts }, false);
      zone.npcs[key] = proto;
      npcs[`${zoneId}/${key}`] = proto;
    }
  }
  // 舊房增加少量新怪物，使 L1–458 在原有熱點也能遇怪（以既有的 zona 本地 key 或新 key）。
  const addSpawn = (zoneId, roomId, key) => {
    const room = byId.get(zoneId)?.rooms[roomId];
    if (!room || !byId.get(zoneId).npcs[key]) return;
    if (!room.spawns.some((s) => s.npc === key)) room.spawns.push({ npc: key, max: 1 });
  };
  for (const key of ['grain-sparrow', 'young-spirit-rat', 'grass-thief-dog']) addSpawn('w-lingjie-mortal', 'spirit-herb-fields', key);
  for (const key of ['stone-borer', 'mine-stone-lizard']) addSpawn('w-lingjie-mortal', 'low-spirit-mine', key);
  for (const key of ['frost-ice-spirit']) addSpawn('w-lingjie-mortal', 'xiaoji-frost-path', key);
  for (const key of ['trial-copper-puppet', 'trial-silver-puppet', 'trial-gold-puppet']) {
    // 試煉傀儡資料在 tianyuan 表，掛進外城聚靈塔（仍為舊房）
    const p = byId.get('w-lingjie-tianyuan').npcs[key];
    if (p && !byId.get('w-lingjie-mortal').npcs[key]) byId.get('w-lingjie-mortal').npcs[key] = p;
    addSpawn('w-lingjie-mortal', 'spirit-gathering-tower', key);
  }
  // 舊靈獸林加入 spec 低階靈獸
  for (const key of ['qing-fur-wolf', 'striped-spirit-leopard']) addSpawn('w-lingjie-mortal', 'spirit-beast-woods', key);
  // 3) 加入新物品。
  const mortal = byId.get('w-lingjie-mortal');
  Object.assign(mortal.items, V21_MORTAL_ITEMS);
  Object.assign(byId.get('w-lingjie-tianyuan').items, V21_TIANYUAN_ITEMS);
  // v109：天雷晶歸雷鳴、血海靈晶歸血天（各自單一原型，不再跨區複製同名物品）。
  const xuetian = byId.get('w-lingjie-xuetian');
  Object.assign(xuetian.items, V21_ZONE_MATERIAL_ITEMS['w-lingjie-xuetian']);
  const leiming = byId.get('w-lingjie-leiming');
  Object.assign(leiming.items, V21_ZONE_MATERIAL_ITEMS['w-lingjie-leiming']);
  // 其他新 zone 的 items 可為空（掉落引用他區完整 id）；但店主本地 key 僅 mortal/tianyuan。其他 SERVICE 尚無本地 key shop。
  // 新區商人 shop 使用 common 完整 id 或 tianyuan 完整？SERVICE paths without '/' currently zone-local; for new zones that would be invalid. 修補成完整 tianyuan path。
  for (const z of zones) {
    for (const npc of Object.values(z.npcs)) {
      if (!npc.shop || !npc.shop.sells) continue;
      npc.shop.sells = npc.shop.sells.map((ref) => {
        if (ref.includes('/')) return ref;
        if (z.items[ref]) return `${z.id}/${ref}`;
        if (mortal.items[ref]) return `w-lingjie-mortal/${ref}`;
        if (byId.get('w-lingjie-tianyuan').items[ref]) return `w-lingjie-tianyuan/${ref}`;
        return ref;
      });
    }
  }

  // v113：原著經典劇情增補（越隆、金悅仙子、白璧、雷蘭、魚店主、廣寒界、冥河之地、苦靈島、單挑始祖）注入新房＋角色＋道具。
  augmentLingjieOriginalSaga(byId);
  // v118：地淵四大妖王、四大史詩戰役、木族聖地與魔界邊境 12 房。
  augmentLingjieAbyss(byId);
  // v2.3：11 大板塊／234 房重構（先建新區、搬房、補新房，再由 v2.2 地理統一寫座標與出口）。
  reblockLingjieZones(byId, zones);
  // v126：12 大板塊／266 房正名與擴容（飛靈／地淵獨立、魔界邊境併入魔界、補 33 房）。
  applyLingjieV126Reblock(byId, zones);
  // v127：12 大板塊／287 房擴容（天淵 2＋飛靈 4＋角蚩雲城 4＋地淵 4＋雷鳴 2＋靈族 2＋廣寒 2＋冥河 1）。
  applyLingjieV127Expand(byId);
  // v130：12 → 14 板塊／287 → 315 房（天靈城／萬妖谷、大晉四宗駐地、血原古道、真靈偏殿／祭壇）。
  applyLingjieV130(byId, zones);
  // 4) v2.2：廢除橫向直線蛇行。改由十四板塊各別載入顯式 (x,y,z) 座標、方向出口與跨大陸傳送陣。
  //    v127 新房以 V127_PINS 顯式座標接上既有房；大晉四宗駐地採自訂棋盤（V130_CUSTOM_LAYOUTS）。
  const geo = applyLingjieV22Geography(byId, V127_PINS, V130_CUSTOM_LAYOUTS);
  return { npcs, roomCount: geo.roomCount, portalCount: geo.portalCount };
}
