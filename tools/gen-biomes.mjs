// 產生 core/content/biomes.js：每間房的地貌與前景地標。先依房名與旗標粗分，再套用下方人工指定。
// 已人工確認的板塊列在 REVIEWED（目前 43 個全部確認）；校正時把正確值加進 MANUAL 後重跑：node tools/gen-biomes.mjs
import fs from 'node:fs/promises';
import { createWorld } from '../core/fanren-index.js';
import { MemoryStorage } from '../core/storage-memory.js';
import { BIOMES, FEATURES } from '../core/content/biome-types.js';

const REVIEWED = [
  'w-renjie-jingzhou', 'w-lingjie-mortal', 'w-lingjie-tianyuan', 'w-lingjie-feiling', 'w-lingjie-fengyuan-clans', 'w-lingjie-diyuan',
  'w-lingjie-leiming', 'w-lingjie-xuetian', 'w-lingjie-lingzu', 'w-lingjie-wilds', 'w-lingjie-guanghan', 'w-lingjie-minghe',
  'w-lingjie-mojie', 'w-lingjie-tianling', 'w-lingjie-dajin-sects', 'w-renjie-yueguo', 'w-renjie-tiannan', 'w-renjie-modao',
  'w-renjie-zhengdao', 'w-renjie-zhuimo', 'w-renjie-mulan', 'w-renjie-neixinghai', 'w-renjie-waixinghai', 'w-renjie-dajin',
  'w-renjie-beiji', 'w-renjie-kunwu', 'w-renjie-wubianhai', 'w-xianjie-zhongtu', 'w-xianjie-beihan', 'w-xianjie-heifeng',
  'w-xianjie-minghan', 'w-xianjie-heishan', 'w-xianjie-jinyuan', 'w-xianjie-taisui', 'w-xianjie-manhuang', 'w-xianjie-heitu',
  'w-xianjie-linghuan', 'w-xianjie-moyu', 'w-xianjie-jilin', 'w-xianjie-huijie', 'w-xianjie-lunhui', 'w-xianjie-beiming',
  'w-xianjie-tianting',
];
const MANUAL = {
  'w-renjie-jingzhou': {
    'qixuan-outer-court': 'sect gate', 'luori-cliff': 'mountain peak', 'shenshou-garden': 'grove hall', 'shenshou-chamber': 'cave cave',
    'caixia-path': 'mountain tree', 'jiayuan-south-street': 'town market', 'mo-mansion': 'town hall', 'tainan-gate': 'town gate',
    'tainan-market': 'town market', 'wanbao-tower': 'town tower', 'yanjia-outer-post': 'steppe gate', 'yueguo-post': 'altar altar',
    'xi-country-gate': 'mountain gate', 'xi-country-street': 'town tree', 'xi-country-clan-hall': 'town hall', 'xi-country-market': 'town market',
    'xi-country-ferry': 'water boat', 'xi-country-bamboo-forest': 'grove tree', 'yue-country-old-road': 'steppe -', 'yue-country-fort': 'mountain gate',
    'yue-country-village': 'grove hall', 'yue-country-herb-field': 'grove -', 'yue-country-sword-school': 'town hall', 'yue-country-spirit-vein': 'mountain peak',
    'yue-country-ancestral-tower': 'sect tower', 'yue-country-hidden-cave': 'cave cave', 'shenshou-inner-sanctum': 'cave hall', 'yelang-yard': 'steppe gate',
    'qinye-temple': 'mountain hall', 'shenshou-herb-deep': 'grove tree', 'jiayuan-mo-pavilion': 'town hall',
  },
  'w-lingjie-mortal': {
    'outer-teleport-square': 'altar altar', 'qingxi-deep-gorge': 'mountain peak', 'tianyuan-outer-yard': 'sect -', 'border-town': 'town tree',
  },
  'w-lingjie-tianyuan': {
    'qingming-barracks': 'steppe tent',
    'baicao-alley': 'town market', 'baizao-forge': 'volcano hall', 'baizao-pavilion': 'sect tower', 'feisheng-platform': 'altar altar',
    'guanghan-dark-market': 'cave market', 'qingming-walk': 'mountain bridge', 'qingyuan-sword-terrace': 'mountain peak',
    'shengdao-herb-garden': 'grove tree', 'shengdao-pier': 'water boat', 'shengdao-square': 'sect gate', 'shengdao-sword-ground': 'sect -',
    'tianyuan-auction-branch': 'town hall', 'tianyuan-disciple-forge': 'town hall', 'tianyuan-disciples-court': 'sect tree',
    'tianyuan-qingming-guard': 'steppe tent', 'tianyuan-south-gate': 'town gate', 'tianyuan-star-terrace': 'mountain altar',
    'tianyuan-teleport-hall': 'altar hall', 'tianyuan-yeying-garden': 'grove tree', 'tianyuan-shikun-pavilion': 'sect hall',
  },
  'w-lingjie-feiling': {
    'baiyaoyi-ice-pavilion': 'ice hall', 'disha-clan-zone': 'town gate', 'feiling-sacred-palace': 'sect hall', 'fenglei-slope': 'mountain tree',
    'jinyue-star-pavilion': 'sect tower', 'qianqiu-trial-stage': 'mountain peak', 'tianpeng-crypt-corridor': 'cave hall',
    'tianpeng-hall': 'mountain hall', 'tianpeng-trial-ground': 'mountain altar', 'wuguang-altar': 'mountain altar', 'wuguang-corridor': 'sect -',
    'wuguang-spirit-falls': 'water peak', 'yuelong-courtyard': 'sect tree', 'yuelong-palace': 'mountain hall',
    'feiling-yaowang-pavilion': 'sect tower', 'feiling-training-ground': 'sect -',
  },
  'w-lingjie-fengyuan-clans': {
    'front-camp': 'steppe tent',
    'biying-spirit-barracks': 'steppe tent',
    'biying-arena': 'void altar', 'biying-arena-forecourt': 'void hall', 'haiwang-coral-garden': 'water tree', 'haiwang-outer-reef': 'water peak',
    'jiaochi-coral-hall': 'water hall', 'jiaochi-deep-palace': 'water hall', 'jiaochi-seashore': 'water -', 'ten-thousand-auction': 'town hall',
    'wan-zu-stele-plaza': 'altar -', 'yecha-bone-inner': 'demon hall', 'yingzu-lightless-valley': 'mountain cave', 'yingzu-outer-mist': 'demon -',
  },
  'w-lingjie-diyuan': {
    'diyuan-gate': 'steppe tent',
    'diyuan-canjian-mound': 'cave peak', 'diyuan-demon-stone-forest': 'demon peak', 'diyuan-green-vine-cave': 'cave tree',
    'diyuan-minghe-dark-mouth': 'water cave', 'diyuan-nether-ferry': 'water boat', 'diyuan-poison-marsh': 'water -',
    'diyuan-qingmu-hall': 'grove hall', 'diyuan-rift': 'demon peak', 'diyuan-wind-rift': 'cave peak', 'diyuan-second-layer': 'cave cave',
    'diyuan-yaowang-side-hall': 'demon hall', 'diyuan-yinling-hall': 'cave hall',
  },
  'w-lingjie-leiming': {
    'jiaochi-thunder-camp': 'steppe tent',
    'leiming-continent': 'water boat', 'thousand-thunder-core': 'mountain -', 'thousand-thunder-forge': 'mountain hall',
    'thousand-thunder-outer': 'mountain peak', 'tianlei-drill-ground': 'steppe -', 'vajra-ruin': 'steppe hall', 'wash-spirit-lower-court': 'sect hall',
    'wash-spirit-valley': 'mountain gate', 'yu-shop': 'town market',
    'wash-spirit-upper-spring': 'water altar',
  },
  'w-lingjie-xuetian': {
    'blood-sea-coast': 'water -', 'blood-sea-spirit-vein': 'water peak', 'blood-sha-temper-abyss': 'demon cave', 'chirong-foothills': 'volcano peak',
    'chirong-volcano': 'volcano -', 'huangquan-earthfire': 'volcano -', 'hundred-clans-battlefield': 'steppe -', 'huoyang-altar': 'volcano altar',
    'tianyun-crystal-throne': 'sect -', 'tianyun-trial-ground': 'steppe -', 'xiuluo-spider-nest': 'cave -', 'xuetian-crimson-border': 'town gate',
    'xueyuan-ancient-road-east': 'mountain peak', 'xueyuan-ancient-road-west': 'steppe -',
  },
  'w-lingjie-lingzu': {
    'five-elements-spring-south': 'water peak', 'hualingge': 'sect tower', 'hualingge-courtyard': 'sect gate', 'kongyu-abyss': 'water cave',
    'kongyu-secret-pool': 'water cave', 'mumian-forest': 'grove tree', 'mumian-tree-core': 'grove altar', 'muzu-tree-heart': 'cave tree',
    'xuantian-star-terrace': 'mountain altar',
  },
  'w-lingjie-wilds': {
    'cross-clan-camp': 'steppe tent',
    'ancient-zhenling-forbidden': 'mountain peak', 'bahuang-baize-court': 'mountain hall', 'bahuang-foothill-gate': 'mountain gate',
    'bahuang-foothills': 'mountain tree', 'bahuang-trail': 'mountain -', 'miasma-swamp-deep': 'water tree', 'miasma-swamp-outer': 'water -',
    'shenlong-illusion-sea': 'water -', 'shenshi-sanctum': 'mountain cave', 'wilds-border': 'steppe gate', 'wilds-market-camp': 'steppe tent',
    'zhenling-blood-pool': 'demon -',
    'leipeng-nest': 'mountain peak',
  },
  'w-lingjie-guanghan': {
    'guanghan-crab-awakening-hall': 'sect altar', 'guanghan-ice-corridor': 'ice hall', 'guanghan-immortal-array': 'ice altar',
    'guanghan-moon-pool': 'water -', 'guanghan-ruin': 'ice gate', 'guanghan-star-terrace': 'void altar', 'guanghan-zhenji-membrane': 'void -',
    'guanghan-palace-ruins': 'sect -',
  },
  'w-lingjie-minghe': {
    'kuling-island-port': 'water boat', 'kuling-ruin-inner': 'cave hall', 'kuling-storm-cliff': 'water peak', 'kuling-sword-tomb': 'mountain -',
    'kuling-sword-valley': 'mountain peak', 'minghe-ancient-tomb': 'cave cave', 'minghe-ferry': 'water boat', 'minghe-qingyuan-dais': 'altar altar',
    'minghe-shenru-abyss': 'water cave', 'minghe-shenru-cave': 'water cave', 'minghe-soul-forest': 'demon tree',
  },
  'w-lingjie-mojie': {
    'mojie-scout-camp': 'steppe tent',
    'allied-supply-camp': 'steppe tent',
    'allied-command-tent': 'steppe tent', 'baohua-flower-sea': 'grove -', 'baohua-palace': 'grove hall', 'demon-gold-deep': 'demon cave',
    'demon-gold-outer': 'demon peak', 'fengyuan-blood-altar': 'demon altar', 'majie-ascension-platform': 'altar -',
    'mojie-ancestor-battlefield': 'demon -', 'mojie-ancestor-summit': 'void altar', 'mojie-border-road': 'demon -', 'mojie-rift-gate': 'void gate',
    'mojie-supply-port': 'water boat', 'mojie-xisha-deep-pool': 'demon cave', 'mojie-xueguang-sea': 'demon peak', 'nirvana-front-hall': 'demon gate',
    'nirvana-palace': 'demon hall', 'nirvana-trial-stage': 'demon altar', 'realm-barrier': 'void -', 'yitian-caiguang-tower': 'demon tower',
    'yuanyan-eternal-night-road': 'demon gate', 'yuanyan-shadow-stage': 'demon altar',
  },
  'w-lingjie-tianling': {
    'tianling-border': 'mountain gate', 'tianling-ice-cave': 'ice cave', 'wanyao-valley': 'cave altar',
  },
  'w-lingjie-dajin-sects': {
    'body-tempering-spring': 'water -', 'dajin-sect-road-east': 'ice peak', 'dajin-sect-road-west': 'mountain tree',
    'dayan-bamboo-ridge': 'grove tree', 'low-spirit-mine-deep': 'cave cave', 'outer-dormitory': 'town hall',
    'taiyi-chunyang-terrace': 'mountain altar', 'taiyi-outer-gate': 'sect gate', 'tianmo-altar': 'demon altar', 'tianmo-ash-valley': 'demon peak',
    'tianyuan-city-gate': 'town gate', 'xiaoji-ice-palace': 'ice tower', 'yuantian-pavilion': 'town tower',
  },
  'w-renjie-yueguo': {
    'fujia-ancestral-hall': 'town hall', 'fujia-grain-road': 'steppe -', 'fujia-manor-gate': 'town gate', 'fujia-outer-village': 'town -',
    'heisha-crypt': 'demon hall', 'huangfeng-sword-pavilion': 'sect tower', 'lingshou-beast-yard': 'grove gate', 'lingshou-main-hall': 'sect hall',
    'shengxian-ring': 'mountain altar', 'tainan-plaza': 'town market', 'xinruyin-cottage': 'town hall', 'xuese-mojiao-chamber': 'cave hall',
    'xuese-qiaoqian-glade': 'demon tree', 'xuese-underground-river': 'water cave', 'yanjia-treasure-hall': 'town hall',
    'yanyue-moon-pavilion': 'sect tower', 'yanyue-nangong-hall': 'sect tree', 'yanyue-outer-court': 'sect gate', 'qingxu-alchemy-room': 'sect hall', 'tianque-drill-yard': 'steppe -', 'tianque-wall': 'mountain gate',
  },
  'w-renjie-tiannan': {
    'baishou-forge-pavilion': 'sect tower', 'gujian-main-hall': 'sect hall', 'luoyun-mupeiling-spring': 'water hall', 'luoyun-slope': 'mountain tree',
    'xinruyin-array-room': 'cave altar', 'yunmeng-isle': 'water tree', 'qiyunxiao-forge': 'volcano hall',
  },
  'w-renjie-modao': {
    'guiling-abyss': 'demon cave', 'guiling-gate': 'demon gate', 'hehuan-gate': 'grove gate', 'hehuan-inner-sanctum': 'cave hall',
    'huayi-gate': 'demon gate', 'huayi-main-hall': 'sect hall', 'huayi-weiwuya-cliff': 'mountain cave', 'modao-alliance-altar': 'altar altar',
    'moyan-altar': 'volcano altar', 'moyan-liuyin-cave': 'cave cave', 'moyan-pass': 'volcano gate',
  },
  'w-renjie-zhengdao': {
    'mulan-frontline-camp': 'steppe tent',
    'huanglong-trade-plaza': 'town market', 'taiyi-sun-terrace': 'mountain altar', 'taiyi-sword-court': 'sect -', 'taiyi-zhiyang-chamber': 'cave hall',
    'tiandao-drill-ground': 'steppe -', 'tiandao-scripture-tower': 'sect tower',
  },
  'w-renjie-zhuimo': {
    'zhuimo-ancient-market': 'demon market', 'zhuimo-ice-vein': 'ice peak', 'zhuimo-lingzhu-cavern': 'cave tree', 'zhuimo-magnetic-vein': 'demon peak',
    'zhuimo-seal-stele': 'demon altar', 'zhuimo-space-rift': 'void -', 'zhuimo-valley-gate': 'demon gate',
  },
  'w-renjie-mulan': {
    'tutu-prairie-camp': 'steppe tent',
    'meining-camp': 'steppe tent',
    'bi-shenshi-camp': 'steppe tent', 'le-shangshi-tent': 'steppe tent', 'mulan-battle-line-1': 'steppe -', 'mulan-battle-line-2': 'steppe altar',
    'mulan-battle-line-3': 'steppe -', 'mulan-border-fort': 'steppe tower', 'mulan-grass-sea': 'steppe -', 'mulan-holy-pool': 'demon altar',
    'mulan-outer-altar': 'steppe altar', 'mulan-scout-post': 'steppe tower', 'zhong-shenshi-camp': 'steppe tent', 'zhu-shenshi-camp': 'steppe tent',
  },
  'w-renjie-neixinghai': {
    'biling-island': 'water tree', 'biling-yanli-pavilion': 'water hall', 'kuixing-island': 'water peak', 'miaoyin-main-hall': 'sect hall',
    'miaoyin-wensiyue-room': 'cave hall', 'miaoyin-ziling-pavilion': 'sect tower', 'qingyang-steps': 'mountain gate',
    'tianxing-lingyuling-hall': 'town hall', 'tianxing-sacred-vault': 'cave gate', 'xiaohuan-old-cave': 'cave cave',
  },
  'w-renjie-waixinghai': {
    'fengxi-den': 'cave cave', 'haiyuan-forest': 'grove tree', 'jiyin-prison-chamber': 'cave gate', 'liefeng-island': 'water peak',
    'tiandu-beach': 'demon peak', 'waixing-auction-dock': 'water boat', 'wanfa-island': 'water hall', 'xutian-ding-platform': 'cave altar',
    'xutian-ice-fire-road': 'volcano -', 'xutian-illusion-realm': 'void -', 'xutian-pull-dais': 'altar -',
  },
  'w-renjie-dajin': {
    'baiguoer-old-hut': 'grove hall', 'dajin-capital': 'town gate', 'dajin-pill-pavilion': 'town hall', 'dajin-sea-dock': 'water boat',
    'dajin-sword-hall': 'sect tower', 'feng-laoguai-pavilion': 'mountain hall', 'qianzhu-bamboo-sea': 'grove tree',
    'qianzhu-mountain': 'mountain tree', 'qianzhu-puppet-workshop': 'grove hall', 'tianlan-court': 'town hall', 'tianmo-main-hall': 'demon hall',
    'wanbao-alley': 'town market', 'yinluo-main-hall': 'demon hall',
  },
  'w-renjie-beiji': {
    'baiguoer-hermit-valley': 'ice tree', 'beiji-beast-plain': 'ice -', 'beiji-ice-phoenix-nest': 'ice cave', 'xiaoji-baiyaoyi-hall': 'ice hall',
    'xiaoji-hanli-dais': 'ice peak', 'xiaoji-palace-gate': 'ice gate', 'xiaoji-sixwing-ice-cave': 'ice cave', 'xiaoji-xuling-hall': 'ice hall',
    'xutian-outpost': 'ice gate', 'xutian-seal-altar': 'ice altar',
    'beiji-aurora-glacier': 'ice peak',
  },
  'w-renjie-kunwu': {
    'fengmo-stones': 'demon peak', 'kunwu-array-gate': 'altar gate', 'kunwu-forge-inner': 'volcano hall',
    'kunwu-silverwing-stone-forest': 'mountain peak', 'kunwu-zhenmo-floor9': 'demon tower', 'kunwu-zhenmo-tower-2': 'demon tower',
    'kunwu-zhenmo-tower-3': 'demon altar', 'qixuan-bridge': 'void bridge', 'wubian-sea-dock': 'water boat', 'yinming-ghost-river': 'water -',
  },
  'w-renjie-wubianhai': {
    'wubian-island': 'water peak', 'wubian-mist-channel': 'water boat', 'wubian-reef-beacon': 'water tower', 'wubian-tide-cave': 'water cave',
    'wubian-whirlpool-abyss': 'water -', 'yinming-ghost-dock': 'demon boat', 'yinming-ghost-mist-rift': 'demon cave',
  },
  'w-xianjie-zhongtu': {
    'jiancha-envoy-office': 'sect hall', 'jiuyuan-city': 'town gate', 'jiuyuan-star-terrace': 'mountain altar', 'miaofa-quiet-room': 'cave hall',
    'suotian-terrace': 'mountain peak', 'waiguan-lecture-square': 'sect -', 'wuchang-sky-headquarters': 'cave hall', 'xianyu-avenue': 'town -',
    'xuantian-gourd-vault': 'cave gate', 'xuantian-hulu-vault': 'cave altar', 'zhongtu-cloud-sea-terrace': 'mountain peak',
    'zhongtu-crane-pavilion': 'sect tower', 'zhongtu-daluo-stage': 'altar altar', 'zhongtu-demon-subdue-hall': 'sect hall',
    'zhongtu-immortal-stage': 'mountain altar', 'zhongtu-star-observatory': 'mountain tower', 'zhongtu-teleport-city': 'town tower',
    'zhongtu-thunder-pavilion': 'sect tower', 'zhongtu-treasure-auction': 'town hall',
    'zhangtianping-forbidden-hall': 'sect altar', 'xuantian-hulu-inner': 'cave altar',
  },
  'w-xianjie-beihan': {
    'bailiyan-peak': 'ice peak', 'beihan-palace-gate': 'ice gate', 'beihan-palace-outer': 'ice tower', 'beihan-plaza': 'ice altar',
    'beihan-snow-pass': 'ice peak', 'blood-sacrifice-altar': 'demon altar', 'cangliu-front-hall': 'ice gate', 'cangliu-outer-hall': 'ice hall',
    'fuling-blood-chamber': 'cave altar', 'fuling-sword-square': 'mountain -', 'lanyan-quiet-room': 'cave hall',
    'sanshiliu-sword-terrace': 'mountain altar', 'shengkui-beihan-post': 'ice gate', 'shutian-underground-market': 'cave market',
    'yanxiaoyi-outpost': 'ice tower', 'yunni-pavilion': 'sect hall', 'zhulong-gate': 'ice gate', 'zhulong-inn': 'town hall',
    'zhulong-library': 'sect tower', 'zhulong-outer-yard': 'ice hall', 'zhulong-stele-forest': 'mountain altar',
  },
  'w-xianjie-heifeng': {
    'bingji-island-dange': 'ice hall', 'heifeng-cliff': 'water peak', 'heifeng-island-dock': 'water boat', 'heifeng-west-route': 'water boat',
    'heifengdao-auction-isle': 'town hall', 'heifengdao-inn': 'town hall', 'heifengdao-smuggler-alley': 'town market',
    'heifengdao-treasure-house': 'town hall', 'hongyue-ancient-ruin': 'water altar', 'hongyue-gongshuhong-fort': 'water tower',
    'leibao-sea-route': 'water boat', 'lengyan-sea-cliff': 'water peak', 'shatongtian-lair': 'cave -', 'wumeng-island-road': 'mountain tree',
    'wumeng-shore-shop': 'water market', 'wumeng-temple': 'water hall',
  },
  'w-xianjie-minghan': {
    'minghan-abyss-bottom': 'ice cave', 'minghan-ancient-ice-vault': 'ice cave', 'minghan-golden-toad-cave': 'ice cave',
    'minghan-great-hall': 'ice hall', 'minghan-heidao-trail': 'ice peak', 'minghan-ice-lake-gate': 'ice gate', 'minghan-outer-hall': 'ice hall',
    'minghan-six-wings-ridge': 'ice peak', 'minghan-soul-lantern-corridor': 'ice hall', 'minghan-star-ice-terrace': 'ice altar',
    'minghan-suiyue-hall': 'sect altar', 'minghan-sword-hall': 'ice tower', 'minghan-xianfu-gate': 'ice gate', 'years-lamp-terrace': 'ice altar', 'minghan-taiyi-alchemy': 'ice hall',
  },
  'w-xianjie-heishan': {
    'chenyang-courtyard': 'town hall', 'fuyun-mountain-road': 'mountain tree', 'guyun-immortal-pavilion': 'mountain hall',
    'heishan-array-hall': 'sect altar', 'heishan-city': 'town gate', 'heishan-ice-pool': 'water peak', 'heishan-pill-hall': 'sect hall',
    'heishan-secret-vault': 'cave gate', 'heishan-sword-pavilion': 'sect tower', 'huoye-furnace-hall': 'volcano hall',
    'jukun-auction-plaza': 'town market', 'jukun-auction-secret': 'town hall', 'jukun-city': 'town tower', 'shuiyan-four-seasons': 'sect bridge',
    'shuiyan-timetemple': 'sect altar',
  },
  'w-xianjie-jinyuan': {
    'ancient-lunhui-stele': 'altar altar', 'jinyuan-bodhi-side-hall': 'sect tree', 'jinyuan-city': 'town gate', 'jinyuan-side': 'sect -',
    'jinyuan-sword-forge': 'town hall', 'liujin-city': 'town tower', 'nangongwan-memory-pavilion': 'grove hall',
    'palace-treasure-pavilion': 'sect tower', 'puppet-material-auction': 'town hall', 'purple-thunder-terrace': 'mountain altar',
    'shengkui-jinyuan-branch': 'sect gate', 'xiaojinyuan-core-vein': 'cave -', 'xiaojinyuan-herb-valley': 'grove peak',
    'xiaojinyuan-light-gate': 'altar gate', 'xingyue-cold-pool': 'water -', 'golden-sword-square': 'sect -', 'xiaojinyuan-entrance-bridge': 'altar bridge',
  },
  'w-xianjie-taisui': {
    'taisui-ancient-temple-1': 'sect gate', 'taisui-ancient-temple-6': 'sect tower', 'taisui-ancient-temple-12': 'sect -',
    'taisui-ancient-temple-18': 'sect altar', 'taisui-core-vault': 'cave altar', 'taisui-deep-hall': 'sect hall', 'taisui-jade-terrace': 'altar -',
    'taisui-puppet-core': 'cave altar', 'taisui-worm-king-hive': 'cave cave', 'taisui-worm-nest': 'cave -', 'wankui-corridor': 'sect hall',
    'youmu-garden': 'demon tree', 'taisui-temple-16': 'sect -', 'time-crystal-vault': 'cave altar',
  },
  'w-xianjie-manhuang': {
    'bahuang-foothill': 'mountain tree', 'baize-holy-hall': 'sect hall', 'broken-time-corridor': 'void -', 'dahuang-ancestral-square': 'steppe hall',
    'huanchen-desert-core': 'steppe -', 'huanchen-earth-hall': 'steppe hall', 'jinyuan-revenge-stele': 'steppe altar',
    'manhuang-frontline': 'steppe gate', 'manhuang-thunder-marsh': 'water tree', 'true-spirit-alliance-terrace': 'mountain peak',
    'true-spirit-totem-road': 'steppe -', 'yuemiao-goldenpeng-terrace': 'mountain peak',
    'lanyuanzi-ruin': 'cave hall',
  },
  'w-xianjie-heitu': {
    'baizao-forge-valley': 'mountain hall', 'chirong-intel-pavilion': 'town hall', 'guyun-airship-platform': 'mountain boat',
    'guyun-clan-street': 'town hall', 'guyun-sword-school': 'sect hall', 'heifeng-dark-alley': 'town -', 'heitu-mask-broker-gallery': 'cave market',
    'heitu-secret-vault': 'cave gate', 'heitu-soul-sand': 'steppe -', 'heitu-teleport-plaza': 'altar altar', 'jiaosan-secret-room': 'cave hall',
    'luchuan-hermit-valley': 'grove hall', 'space-turbulence-ferry': 'void boat', 'tianting-wanted-steles': 'mountain altar',
    'wuchang-bounty-wall': 'town -', 'wuchang-heitu-branch': 'cave hall',
  },
  'w-xianjie-linghuan': {
    'fushan-baicao-pavilion': 'town hall', 'fushan-inn': 'town hall', 'guyun-harbor-inn': 'water hall', 'lengyan-arena': 'volcano altar',
    'lengyan-gate': 'volcano gate', 'lengyan-outer-yard': 'sect hall', 'lengyan-quiet-room': 'cave hall', 'linghuan-beast-ridge': 'ice peak',
    'liuleer-courtyard': 'grove hall', 'luopo-old-road': 'steppe -', 'luopo-stele-forest': 'mountain altar', 'qinghu-island-pier': 'water boat',
  },
  'w-xianjie-moyu': {
    'ancient-demon-remains-altar': 'demon altar', 'holy-demon-palace-corridor': 'demon hall', 'holy-obsidian-city': 'demon tower',
    'immortal-puppet-core-forge': 'cave altar', 'kuicheng-bronze-gate': 'town gate', 'mozu-secret-vault': 'demon hall',
    'shijia-ancestor-hall': 'demon hall', 'shijia-ancestral-court': 'demon gate', 'shijia-space-hall': 'demon hall', 'shikongjie-altar': 'demon altar',
    'shipokong-arena': 'demon -', 'thirteen-clans-avenue': 'demon -', 'twin-city-buffer-valley': 'demon tree', 'xuancheng-iron-gate': 'demon gate',
    'xuancheng-sha-tower': 'demon tower', 'xuansha-temper-pool': 'demon -',
  },
  'w-xianjie-jilin': {
    'daxu-rift-entrance': 'mountain gate', 'daxu-space-gate': 'void gate', 'jilin-gate': 'void gate', 'jilin-kuicheng-outer': 'town gate',
    'jilin-smoke-sea': 'water -', 'jilin-star-ship-dock': 'mountain boat', 'jilin-tiansha-stele': 'demon altar',
    'tiansha-stele-forest': 'mountain altar', 'tihun-awaken-altar': 'demon altar', 'xuancheng-sha-abyss': 'demon cave', 'jilin-cloud-bridge': 'void bridge', 'jilin-space-bridge': 'void bridge',
  },
  'w-xianjie-huijie': {
    'gray-intel-vault': 'cave hall', 'guangyuan-gate': 'town gate', 'guhuang-bone-throne': 'demon altar', 'heihe-ferry': 'water boat',
    'huijie-black-river-wharf': 'water boat', 'jiuyou-demon-city': 'demon tower', 'jiuyou-palace-front': 'demon hall',
    'shengyu-secret-courtyard': 'town hall', 'three-force-pact-room': 'cave hall', 'tian-gui-camp': 'demon gate', 'xisha-source-spring': 'water altar',
    'xiuluo-arena': 'demon altar', 'xiuluo-blood-vault': 'cave -', 'xiuluo-space-rift-altar': 'void altar', 'xuhe-gray-immortal-tomb': 'cave cave',
    'yinsha-drill-ground': 'steppe -', 'youluo-secret-hall': 'demon hall',
    'xisha-deep': 'water cave',
  },
  'w-xianjie-lunhui': {
    'huijie-manhuang-camp': 'steppe tent',
    'anti-tianting-point-terrace': 'steppe altar', 'anti-tianting-tent': 'sect hall', 'heavenly-lunhui-pool': 'water altar',
    'liudao-pan-deep': 'sect altar', 'lunhui-judgement-hall': 'demon hall', 'lunhui-law-steles': 'mountain altar', 'lunhui-passage': 'void -',
    'lunhui-rebirth-bridge': 'void bridge', 'past-life-hanli-room': 'cave hall', 'past-life-mirror': 'altar -',
    'six-path-wheel-hall': 'sect altar',
  },
  'w-xianjie-beiming': {
    'beiming-ancient-shipwreck': 'void boat', 'beiming-backflow-altar': 'void altar', 'beiming-cold-moon-bay': 'water -',
    'beiming-demon-hunt-ground': 'void -', 'beiming-renjie-node': 'void gate', 'beiming-return-portal': 'void altar',
    'beiming-star-channel': 'void boat', 'beiming-star-sand-beach': 'water -', 'beiming-void-gate': 'void gate',
    'beiming-void-lighthouse': 'void tower', 'beiming-void-port': 'void boat', 'beiming-void-whale-island': 'water peak',
    'chaos-wanling-isle': 'water altar', 'star-ark-bridge': 'void boat', 'transcend-shore': 'void -',
  },
  'w-xianjie-tianting': {
    'evil-corpse-terrace': 'altar altar', 'good-corpse-terrace': 'altar -', 'self-corpse-terrace': 'mountain altar', 'lingxiao-step-1': 'sect -',
    'lingxiao-step-2': 'sect -', 'nantian-drill': 'sect gate', 'nine-heaven-gangfeng-gate': 'void gate', 'tianting-daobing-arena': 'steppe -',
    'tianting-thirtysixth-heaven': 'sect tower', 'time-origin-finale': 'void altar', 'time-source-sea': 'void -', 'transcendence-terrace': 'void -',
    'xianyu-no-law-corridor': 'cave -', 'zhan-sancorpses-altar': 'altar altar',
  },
};
// 先特殊後一般
const BIOME_RULES = [
  ['volcano', /火山|熔|岩漿|火池|焚天|赤融|炎/], ['ice', /冰|雪|寒|霜|極北/], ['void', /虛空|星海|星河|裂隙|空間節點|節點|暴風眼|星辰/],
  ['demon', /魔|血|冥|鬼|陰|煞|骨|屍/], ['altar', /壇|陣|祭|傳送|接引|飛昇|法台/], ['water', /海|島|礁|灣|河|湖|潭|池|澤|渡|港|船|溪|泉|瀑|水/],
  ['cave', /洞|窟|室|礦|獄|淵|窖|地宮|密|墓|塔底|隧|迷廊/], ['town', /坊|市|城|街|鎮|客棧|樓|鋪|驛|寮|村|館|店|茶/],
  ['grove', /林|園|田|谷|樹|花|草|竹|藥|藤/], ['steppe', /漠|草原|沙|荒|原|營|戰場|哨|校場/], ['mountain', /山|崖|峰|嶺|道|徑|坡|路|關|台|坪/],
  ['sect', /殿|宮|門|宗|堂|庭|院|府|塔|觀|寺|閣|廳|廊|祠/],
];
const FEATURE_RULES = [
  ['altar', /壇|陣|祭|傳送|接引/], ['tower', /塔|樓/], ['bridge', /橋/], ['market', /坊|市|街|客棧|鋪|店|茶/], ['gate', /門|關|口|哨|驛/],
  ['hall', /殿|宮|堂|閣|府|院|廳|館|祠|觀|寺|庭/], ['boat', /渡|港|船|海|航/], ['cave', /洞|窟|室|礦|淵|獄/], ['tree', /林|園|樹|竹|藥|花|谷/], ['peak', /崖|峰|嶺|山/],
];

const w = createWorld({ storage: new MemoryStorage({ passwordless: true }), logger() {} });
// 校正用：node tools/gen-biomes.mjs --dump 〈區代號〉，列出每房的名稱、目前標註與敘述；不寫檔。
// 人工指定與已確認清單中的代號必須存在，打錯字直接報錯。
for (const [z, rooms] of Object.entries(MANUAL)) {
  for (const k of Object.keys(rooms)) if (w.rooms.get(`${z}/${k}`)?.zone !== z) throw new Error(`MANUAL 房代號不存在：${z}/${k}`);
}
for (const z of REVIEWED) if (!w.zones.has(z)) throw new Error(`REVIEWED 板塊代號不存在：${z}`);
const dump = process.argv.indexOf('--dump');
if (dump > 0 && !w.zones.has(process.argv[dump + 1])) {
  const n = {};
  for (const r of w.rooms.values()) n[r.zone] = (n[r.zone] || 0) + 1;
  for (const [z, c] of Object.entries(n)) console.log(`${z}　${w.zones.get(z)?.name}　${c} 房${REVIEWED.includes(z) ? '　已確認' : ''}`);
  process.exit(0);
}
const zones = {};
const unknown = [];
for (const r of [...w.rooms.values()].sort((a, b) => (a.id < b.id ? -1 : 1))) {
  const [zone, key] = [r.zone, r.id.split('/')[1]];
  const manual = MANUAL[zone]?.[key];
  let b, f;
  if (manual) [b, f] = manual.split(' ');
  else {
    // 房名多為「門派＋地點」，以結尾的地點優先
    const tail = r.name.slice(-3);
    b = BIOME_RULES.find(([, re]) => re.test(tail))?.[0] || BIOME_RULES.find(([, re]) => re.test(r.name))?.[0];
    f = FEATURE_RULES.find(([, re]) => re.test(tail))?.[0] || '-';
    if (!b) { unknown.push(`${r.id} ${r.name}`); b = r.has('city') ? 'town' : r.has('indoor') ? 'cave' : 'mountain'; }
  }
  if (!BIOMES.includes(b) || (f !== '-' && !FEATURES.includes(f))) throw new Error(`${r.id} 地貌不合法：${b} ${f}`);
  if (dump > 0 && zone === process.argv[dump + 1]) console.log(`${key}　${r.name}　${b} ${f}${manual ? '（人工）' : ''}${r.has('indoor') ? '　室內' : ''}\n    ${String(r.long || r.desc || '').replace(/\{[^}]*\}/g, '').replace(/\s+/g, ' ').slice(0, 150)}`);
  (zones[zone] ||= {})[key] = BIOMES.indexOf(b).toString(36) + (f === '-' ? '-' : FEATURES.indexOf(f).toString(36));
}
if (dump > 0) process.exit(0);
const lines = Object.entries(zones).map(([z, rooms]) => {
  const by = {};
  for (const [k, c] of Object.entries(rooms)) (by[c] ||= []).push(k);
  return `  '${z}': '${Object.entries(by).map(([c, ks]) => `${c}:${ks.join(',')}`).join(';')}',`;
});
await fs.writeFile(new URL('../core/content/biomes.js', import.meta.url), `// 由 tools/gen-biomes.mjs 產生，請勿手改。格式：板塊 → 「地貌碼＋地標碼:房間,房間;…」，代碼見 biome-types.js。
// 已人工確認：${REVIEWED.join('、')}。
export const REVIEWED_ZONES = Object.freeze(${JSON.stringify(REVIEWED)});
export const ROOM_BIOMES = Object.freeze({
${lines.join('\n')}
});
`);
console.log(`已寫入 ${w.rooms.size} 房；${unknown.length} 房名稱判不出地貌，暫用預設`);
if (process.argv.includes('--list')) console.log(unknown.join('\n'));
