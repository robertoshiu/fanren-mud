// v122《凡人修仙傳・仙界篇》世界：十五大仙界板塊 336 房 2D 羅盤拓撲＋垂直分層（中土為心、六環繞仙域、五異界秘境、天庭終局）。
// 採延遲掛載：玩家突破大乘（L2026→L2027 真仙）或呼叫 lingjie.installXianjie() 時才掛入世界，
// 不影響靈界 205 房既有存檔與測試；掛載後全部仙界房間具顯式 (x,y,z)、板塊內互逆出口與跨域傳送陣。
// v124：新舊板塊雙胞胎去重整合（黑風海域／冥寒仙府），舊 full id 以 world.roomAliases 保留解析；
// 補齊空板塊 NPC、常規練功怪、商店與客棧，並將 42 門仙藝術、17 勢力家族接入既有技能／門派 daemon。
import { XIANJIE_REGIONS, XIANJIE_CHARACTERS, XIANJIE_SECT_FAMILIES } from './xianjie-sects.js';
import { applyXianjieV130, installXianjieV130Items } from './xianjie-v130.js';
import { FAMILIES } from '../realms.js';
import { XIANJIE_ITEMS, installXianjieItems } from './xianjie-items.js';
import { XIANJIE_ARTS, XIANJIE_SECT_ART_MAP, XIANJIE_SECT_FORCES, installXianjieArts } from './xianjie-arts.js';
import { XIANJIE_FILL_NPCS, XIANJIE_FILL_V126, installXianjieFillItems } from './xianjie-fill.js';
import {
  MINGHAN_ROOM_DEFS, MINGHAN_NPCS, MINGHAN_EXTRA_SPAWNS, MINGHAN_ITEM_IDS,
  installMinghanItems, installMinghanArts,
} from './xianjie-minghan.js';
import {
  STORY_ROOM_DEFS, STORY_NPCS, STORY_ROOM_SPAWNS, STORY_EXTRA_SPAWNS, STORY_ITEM_IDS, installStoryItems,
} from './xianjie-stories.js';
import {
  WUCHANG_NPCS, WUCHANG_EXTRA_SPAWNS, installWuchangCatalogItems,
} from './wuchang-catalog.js';

export const XIANJIE_ZONE_IDS = Object.freeze(XIANJIE_REGIONS.map((r) => r.zone));
export const XIANJIE_ROOM_COUNT = XIANJIE_REGIONS.reduce((n, r) => n + r.rooms, 0); // 373（十六大仙界板塊；北寒 36）
export const XIANJIE_CHARACTERS_BY_ID = Object.freeze(Object.fromEntries(XIANJIE_CHARACTERS.map((c) => [c.id, c])));

// ── 房間清單（本地 id、名稱）─────────────────────────────────────────
// v124 去重整合：黑風海域／冥寒仙府各維持 22／24 房（板塊配額不變、總計 369 不變）。
// 靈寰界移出舊紅月島／黑風 5 房、北寒移出舊冰極島／聖傀外島 3 房與舊冥寒 8 房，舊址補新房。
const ROOM_SPECS = {
  'w-xianjie-linghuan': [
    ['luopo-valley', '落魄山谷'], ['luopo-old-road', '落魄古道'], ['qinghu-herb-shop', '青狐島丹草鋪'],
    ['qinghu-island-pier', '青狐島碼頭'], ['qinghu-spring-cave', '青狐島・靈泉洞'], ['guyun-harbor-inn', '古雲海港客棧'],
    ['linghuan-beast-ridge', '靈寰獸嶺'], ['guyun-harbor', '古雲大陸・海港關'], ['fushan-west-street', '浮山城・西街'],
    ['fushan-inn', '浮山城・高升客棧大堂'], ['inn-cellar', '高升客棧・無常暗窖'], ['guyun-mountain-road', '古雲山道'],
    ['lengyan-gate', '冷焰宗山門'], ['lengyan-arena', '冷焰宗・星元演武場'], ['lengyan-quiet-room', '冷焰宗・冷焰老祖靜室'],
    ['linghuan-dais', '靈寰跨界飛昇台'], ['guyun-plain-market', '古雲平原坊市'], ['lengyan-outer-yard', '冷焰宗外門院'],
  ],
  'w-xianjie-beihan': [
    ['zhulong-council', '內門議事殿'], ['zhulong-gate', '燭龍道外山門'], ['zhulong-outer-yard', '燭龍道外院'],
    ['zhulong-library', '燭龍藏經閣'], ['zhulong-pill-pavilion', '燭龍道丹閣'], ['zhulong-inn', '燭龍道迎賓客棧'],
    ['bailiyan-peak', '百里炎道主峰'], ['huyan-cave', '呼言道人洞府'], ['yunni-pavilion', '雲霓副道主閣'],
    ['xiongshan-hall', '熊山副道主殿'], ['baishuyuan-spring', '白素媛靈泉居'], ['cangliu-coldmarrow-hall', '蒼流寒髓殿'],
    ['cangliu-front-hall', '蒼流宮前殿'], ['cangliu-outer-hall', '蒼流宮外殿'], ['cangliu-ice-spring', '蒼流冰泉'],
    ['beihan-plaza', '北寒傳送坪'], ['beihan-snowfield', '北寒雪原'], ['beihan-palace-outer', '北寒仙宮外城'],
    ['bingpo-market', '冰魄坊市'], ['beihan-palace-gate', '北寒仙宮宮門'], ['beihan-snow-forest', '北寒雪林'],
    ['beihan-ice-plain', '北寒冰原'], ['shutian-underground-market', '蜀天聖將地下拍賣場'], ['xuanbing-pool', '玄冰重水潭'],
    ['fuling-sword-square', '伏凌玄煞劍坪'], ['fuling-gate', '伏凌宗山門'], ['fuling-outer-court', '伏凌宗外庭'],
    ['fuling-inn', '伏凌山門客棧'], ['fuling-ambush-passage', '伏凌截殺暗道'], ['sanshiliu-sword-terrace', '三十六劍淬劍台'],
    ['blood-sacrifice-altar', '監察使血祀祭壇'], ['beihan-ice-corridor-north', '北寒冰原通道・北段'],
    ['beihan-ice-corridor-east', '北寒冰原通道・東段'], ['beihan-sect-buffer-court', '四宗界碑冰庭'],
    ['beihan-snow-pass', '北寒冰原雪徑'], ['shengkui-beihan-post', '聖傀門北寒駐地'],
  ],
  'w-xianjie-heifeng': [
    ['heifeng-island-dock', '黑風群島碼頭'], ['wumeng-island-road', '烏蒙島祖神山道'], ['wumeng-temple', '烏蒙島祖神殿'],
    ['wumeng-shore-shop', '烏蒙島海貨攤'], ['heifengdao-auction-isle', '黑風島大拍賣會'], ['heifengdao-treasure-house', '黑風島珍寶庫'],
    ['heifengdao-smuggler-alley', '黑風島走私暗巷'], ['heifengdao-inn', '黑風島避風客棧'], ['hongyue-outer-harbor', '紅月島外港'],
    ['bingji-isle', '冰極島'], ['leibao-sea-route', '雷暴海洋航路'], ['fangpan-post', '方磐哨站'],
    ['sunke-hideout', '孫克藏身窟'], ['heifeng-reef-market', '黑風礁坊市'], ['heifeng-cliff', '黑風海崖'],
    ['heifeng-west-route', '黑風海域・西航道'], ['hongyue-market', '紅月島集市'], ['hongyue-ancient-cave', '紅月島・古修遺洞'],
  ],
  'w-xianjie-minghan': [
    ['minghan-xianfu-gate', '冥寒仙府正門'], ['minghan-rime-icefield', '冥寒歲月冰原'], ['minghan-sword-hall', '冥寒劍閣'],
    ['minghan-pill-pavilion', '冥寒丹閣'], ['minghan-demon-sealed-cave', '冥寒鎮魔窟'], ['minghan-ice-crystal-forest', '冥寒冰晶林'],
    ['minghan-moon-pool', '冥寒映月潭'], ['minghan-great-hall', '冥寒仙君大殿'], ['minghan-soul-lantern-corridor', '冥寒魂燈長廊'],
    ['minghan-time-array', '冥寒歲月大陣'], ['minghan-frozen-river', '冥寒凍河'], ['minghan-six-wings-ridge', '冥寒六翼嶺'],
    ['minghan-golden-toad-cave', '冥寒金蟾洞'], ['minghan-snow-lotus-garden', '冥寒雪蓮園'], ['minghan-star-ice-terrace', '冥寒星冰台'],
    ['minghan-ancient-ice-vault', '冥寒古冰庫'], ['minghan-ice-lake-gate', '冥寒冰湖入口'], ['minghan-outer-hall', '冥寒仙府外殿'],
    ['coldmarrow-corridor', '寒髓冰廊'], ['wusheng-main-hall', '無生道人本殿'], ['taiyi-seal-cave', '太乙灰仙封印窟'],
    ['years-lamp-terrace', '歲月神燈台'],
  ],
  'w-xianjie-heishan': [
    ['jukun-city', '聚琨城'], ['jukun-yukun-tower', '玉昆樓'], ['huoye-gate', '火葉宗山門'], ['huoye-furnace-hall', '火葉宗丹爐殿'],
    ['fuyun-mountain-road', '浮雲山脈'], ['xianyun-hill', '閒雲山'], ['yuyun-hall', '虞子期別院'], ['shuiyan-palace-ruin', '水衍宮遺址'],
    ['shuiyan-timetemple', '水衍宮時光殿'], ['heishan-city', '黑山城'], ['heishan-market', '黑山坊市'], ['heishan-array-hall', '黑山陣堂'],
    ['heishan-pill-hall', '黑山丹殿'], ['heishan-sword-pavilion', '黑山劍閣'], ['heishan-ancient-portal', '黑山古傳送陣'],
    ['heishan-vein-cave', '黑山靈脈洞'], ['jukun-arena', '聚琨鬥法台'], ['jukun-auction-plaza', '聚琨拍賣廣場'],
    ['heishan-secret-vault', '黑山秘庫'], ['heishan-ice-pool', '黑山寒潭'], ['heishan-spring-valley', '黑山溫泉谷'],
    ['heishan-observatory', '黑山觀星樓'], ['heishan-ancestral-hall', '黑山祖師殿'], ['shuiyan-palace-spring-pool', '水衍宮光陰之水潭'],
  ],
  'w-xianjie-jinyuan': [
    ['jinyuan-city', '金源仙城'], ['jinyuan-mountain-road', '金源山道'], ['jinyuan-south-gate', '金源仙宮南門'],
    ['golden-sword-square', '金劍廣場'], ['pusayan-banquet-hall', '菩薩宴大殿'], ['dongfangbai-hall', '東方白仙尊殿'],
    ['chimeng-secret-hall', '赤夢秘殿'], ['palace-treasure-pavilion', '仙宮藏寶閣'],
    ['xiaojinyuan-light-gate', '小金源入口光門'], ['ten-thousand-herb-valley', '萬年仙藥谷'], ['xingyue-cold-pool', '星月寒潭'],
    ['ancient-lunhui-stele', '古輪迴殘碑'], ['nangongwan-memory-pavilion', '南宮婉記憶甦醒亭'], ['xiaojinyuan-core-vein', '小金源核心靈脈'],
    ['qingyun-valley-mouth', '青雲秘谷口'], ['xiaoyao-gate', '逍遙宮山門'], ['cloud-sword-square', '流雲劍陣坪'],
    ['xiaoyao-inner-hall', '逍遙內殿'], ['purple-thunder-terrace', '紫電修煉台'], ['jinyuan-market-west', '金源坊市西街'],
    ['shengkui-jinyuan-branch', '聖傀門金源分舵'], ['puppet-material-auction', '傀儡材料拍賣行'], ['liujin-city', '鎏金城'], ['jinyuan-west-town', '金源西鎮'], ['jinyuan-sword-forge', '金源仙劍鑄坊'],
  ],
  'w-xianjie-taisui': [
    ['taisui-outer-square', '太歲府外廣場'], ['taisui-bronze-street', '太歲青銅街'], ['taisui-puppet-hall', '太歲仙傀殿'],
    ['taisui-herb-garden', '太歲靈藥園'], ['taisui-fire-pool', '太歲地火池'], ['taisui-worm-nest', '火歲蟲巢'],
    ['taisui-ancient-temple-1', '十八層古廟一層'], ['taisui-ancient-temple-6', '十八層古廟六層'], ['taisui-ancient-temple-12', '十八層古廟十二層'],
    ['taisui-ancient-temple-18', '十八層古廟十八層'], ['taisui-amaranth-spring', '不老泉'], ['taisui-outer-market', '太歲坊市'], ['taisui-jade-terrace', '太歲玉台'], ['taisui-worm-king-hive', '太歲火歲蟲王巢'],
  ],
  'w-xianjie-manhuang': [
    ['manhuang-blood-plain', '蠻荒血原'], ['bahuang-foothill', '八荒山麓'], ['true-spirit-totem-road', '真靈圖騰道'],
    ['dahuang-ancestral-square', '大荒族祖庭廣場'], ['baize-holy-hall', '白澤聖殿'], ['yuemiao-goldenpeng-terrace', '岳冕金鵬台'],
    ['wanling-blood-pool', '萬靈血池'],
    ['zhenyan-ruin-gate', '真言廢墟山門'], ['broken-time-corridor', '殘破時間長廊'], ['dongyi-palace-ruin', '東乙宮遺址'],
    ['dongyi-spirit-wood-forest', '東乙神木林'], ['liuhuo-ruin-hall', '流火殘殿'], ['huanchen-earth-hall', '幻塵土殿'],
    ['jinyuan-revenge-stele', '金元復仇古碑'], ['zhenyan-treasure-wheel-ruin', '真言寶輪殘殿'],
    ['miluo-time-temple', '彌羅老祖時間神殿'],
    ['qinghu-south-gate', '青狐聖城南門'], ['nine-tail-spring-market', '九尾靈泉坊'], ['husan-courtyard', '狐三別院'],
    ['tianhu-ancestral-forbidden-forest', '天狐祖地禁林'], ['liuqi-illusion-palace', '柳岐老祖幻月殿'],
    ['manhuang-frontline', '蠻荒前線防線'], ['tianting-blood-sacrifice-node', '天庭血祀破陣點'], ['true-spirit-alliance-terrace', '真靈王聯軍高台'],
    ['manhuang-war-core', '蠻荒大戰核心戰場'], ['manhuang-thunder-marsh', '蠻荒雷澤'], ['manhuang-blue-whirl-pool', '蠻荒碧漩池'],
  ],
  'w-xianjie-heitu': [
    ['heitu-wilds', '黑土荒原'], ['heifeng-south-gate', '古雲大陸・黑風城南門'], ['heifeng-square', '古雲大陸・黑風城廣場'],
    ['wanbao-tower', '萬寶仙樓'], ['baizao-foothill', '百造山山麓'], ['baizao-forge-valley', '百造山煉器谷'],
    ['heifeng-dark-alley', '古雲大陸・黑風暗巷'], ['wuchang-store-front', '無常盟秘店前廳'], ['wuchang-bounty-wall', '無常任務懸賞壁'],
    ['chirong-intel-pavilion', '赤融情報暗閣'], ['jiaosan-secret-room', '蛟三密會靜室'], ['tianting-wanted-steles', '天庭通緝碑林'],
    ['ancient-portal-ruins', '古傳送陣遺址'], ['space-turbulence-ferry', '空間亂流渡口'],
    ['guyun-city-gate', '古雲城門'], ['guyun-cross-market', '古雲城坊市'], ['guyun-clan-street', '古雲世家街'],
    ['heitu-secret-vault', '黑土秘庫'], ['heitu-soul-sand', '黑土魂砂谷'], ['guyun-sword-school', '古雲劍塾'],
    ['heitu-teleport-plaza', '黑土傳送廣場'],
  ],
  'w-xianjie-zhongtu': [
    ['zhongtu-teleport-city', '中土傳送巨城'], ['xianyu-avenue', '仙域大道'], ['jiancha-envoy-office', '監察仙使署'],
    ['tianting-reception-terrace', '天庭接引台'], ['nantianmen-outer-steps', '南天門外階'], ['nantianmen-guard-pass', '南天門守衛關'],
    ['jiuyuan-gate', '九元觀山門'], ['zhenzong-array-eye', '九元鎮宗大陣陣眼'], ['waiguan-lecture-square', '外觀演道坪'],
    ['gongshujiu-hall', '太乙副觀主殿'], ['liyuanjiu-hall', '李元究玄殿'], ['zhangtianping-forbidden-hall', '掌天瓶禁制偏殿'],
    ['xuantian-gourd-vault', '玄天葫蘆秘庫'], ['miaofa-quiet-room', '妙法仙尊靜室'], ['jiuyuan-star-terrace', '九元觀星台'],
    ['backmountain-escape-passage', '後山破陣逃亡密道'],
    ['tianting-lingxiao-outer-hall', '天庭凌霄外殿'], ['jiuyuan-city', '九元城'], ['wuchang-sky-headquarters', '無常盟天字號總部'],
    ['zhongtu-golden-market', '中土金仙坊市'], ['jiuyuan-outer-array', '九元觀外陣'], ['zhongtu-crane-pavilion', '中土仙鶴閣'],
    ['zhongtu-demon-subdue-hall', '中土鎮魔堂'], ['zhongtu-star-observatory', '中土觀星台'], ['zhongtu-cloud-inn', '中土雲來客棧'],
    ['zhongtu-immortal-stage', '中土升仙台'], ['zhongtu-law-school', '中土法則書院'], ['zhongtu-treasure-auction', '中土珍寶拍賣行'],
    ['zhongtu-north-gate', '中土北天門'], ['zhongtu-south-gate', '中土南天門'], ['zhongtu-west-market', '中土西市'],
    ['zhongtu-ancestral-shrine', '中土仙祖祠'], ['zhongtu-thunder-pavilion', '中土雷音閣'], ['zhongtu-cloud-sea-terrace', '中土雲海台'],
  ],
  'w-xianjie-moyu': [
    ['moyu-space-rift', '魔域空間裂隙'], ['holy-obsidian-city', '聖域黑曜城'], ['thirteen-clans-avenue', '十三皇族大道'],
    ['shijia-ancestral-court', '石家祖庭前院'], ['shichuankong-arena', '石穿空演武閣'], ['shijia-space-hall', '石家空間秘殿'],
    ['holy-demon-palace-corridor', '聖魔皇宮外廊'], ['shikongjie-altar', '三皇子石空解聖骸祭壇'],
    ['xuancheng-iron-gate', '玄城黑鐵門'], ['xuansha-square', '玄煞廣場'],
    ['xuancheng-arena', '玄城鬥戰場'], ['xuancheng-lord-manor', '玄城城主府'], ['xuansha-temper-pool', '玄煞鍛體池'],
    ['xuancheng-scout-tower', '玄城斥候哨塔'],
    ['kuicheng-bronze-gate', '傀城青銅門'], ['thousand-puppet-workshop-street', '千傀工坊街'], ['shengkui-kuicheng-altar', '聖傀門傀城分壇'],
    ['immortal-puppet-core-forge', '仙傀核心煉造窟'], ['kuicheng-lord-hall', '傀城城主殿'], ['ten-thousand-puppet-array-terrace', '萬傀演陣台'],
    ['twin-city-buffer-valley', '雙城交界谷'], ['ancient-demon-remains-altar', '上古魔尊遺蛻祭壇'], ['moyu-demon-market', '魔域暗市'],
  ],
  'w-xianjie-jilin': [
    ['jilin-gate', '積鱗空門'], ['jilin-border', '積鱗空境邊關'], ['jilin-smoke-sea', '積鱗黑霧海'], ['jilin-bone-wasteland', '積鱗骨原'],
    ['jilin-ancient-battlefield', '積鱗古戰場'], ['jilin-kuicheng-outer', '傀城外垣'], ['jilin-xuancheng-outer', '玄城外垣'],
    ['jilin-jade-pool', '積鱗玉池'], ['jilin-thunder-ridge', '積鱗雷嶺'], ['jilin-star-ship-dock', '星隼飛舟碼頭'],
    ['jilin-mineral-valley', '積鱗礦谷'], ['jilin-ice-field', '積鱗冰原'], ['daxu-rift-entrance', '大墟入口裂谷'],
    ['xuansha-crystal-vein', '玄煞晶脈深窟'], ['tiansha-stele-forest', '天煞鎮獄碑林'], ['jilin-crack-hall', '積鱗裂隙殿'],
    ['jilin-demon-suppress-tower', '積鱗鎮魔塔'], ['jilin-spirit-spring', '積鱗靈泉'], ['jilin-cloud-bridge', '積鱗雲橋'],
    ['jilin-ancient-cave', '積鱗古洞'],
  ],
  'w-xianjie-huijie': [
    ['huijie-yinyang-rift', '灰界陰陽裂隙'], ['gray-mist-wilds', '灰霧荒野'], ['xisha-outer-ring', '洗煞池外圍'],
    ['xisha-source-spring', '洗煞池本源泉眼'],
    ['jiuyou-demon-city', '九幽魔城'], ['jiuyou-palace-front', '九幽魔宮前殿'], ['guhuang-bone-throne', '骨皇白骨座'],
    ['xuhe-gray-immortal-tomb', '虛合族大羅灰仙古塚'], ['youluo-secret-hall', '幽絡秘殿'],
    ['heihe-ferry', '黑河渡口'], ['heihe-tianzun-hall', '黑河天尊殿'], ['yinsha-drill-ground', '陰煞練兵場'], ['tian-gui-camp', '天鬼暗營'],
    ['guangyuan-gate', '廣源齋大門'], ['qizhen-appraisal-tower', '奇珍鑑定樓'], ['gray-intel-vault', '灰界情報庫'],
    ['three-force-pact-room', '三勢力盟約密室'], ['anti-tianting-conspiracy-hall', '灰界—輪迴殿反天庭密謀暗廳'], ['huijie-soul-cleansing-pool', '灰界洗魂池'], ['huijie-black-river-wharf', '灰界黑河碼頭'],
  ],
  'w-xianjie-lunhui': [
    ['lunhui-passage', '輪迴空間暗道'], ['wuchang-return-hall', '無常歸宗殿'], ['jiaosan-council-hall', '蛟三聖女議事廳'],
    ['wuyang-vice-hall', '武陽副殿主殿'], ['six-path-wheel-hall', '六道輪迴盤大殿'], ['heavenly-lunhui-pool', '天道輪迴池'],
    ['asura-war-hall', '阿修羅戰堂'], ['lunhui-law-steles', '輪迴法則碑林'], ['past-life-hanli-room', '前世韓立時間密室'],
    ['zhangtianping-awaken-altar', '掌天瓶靈覺醒壇'], ['anti-tianting-point-terrace', '反天庭聯盟點將台'],
    ['huijie-manhuang-camp', '灰界—蠻荒聯軍營地'], ['cross-tianting-raid-portal', '跨天庭突襲傳送陣'],
    ['lunhui-rebirth-bridge', '輪迴往生橋'], ['lunhui-judgement-hall', '輪迴判官殿'], ['lunhui-soul-garden', '輪迴魂園'],
  ],
  'w-xianjie-beiming': [
    ['beiming-void-port', '北冥虛空渡口'], ['beiming-star-channel', '北冥星辰航道'], ['beiming-void-sea', '北冥無盡虛空海'],
    ['beiming-void-array', '跨界虛空陣'], ['beiming-backflow-altar', '逆向回溯台'], ['beiming-lingjie-node', '返靈界空間節點'],
    ['beiming-renjie-node', '返人界空間節點'], ['beiming-void-lighthouse', '虛空燈塔'], ['beiming-demon-hunt-ground', '域外天魔獵場'],
    ['beiming-void-whale-island', '虛空鯨島'], ['beiming-star-sand-beach', '星辰砂灘'], ['beiming-cold-moon-bay', '寒月灣'],
    ['beiming-void-storm-eye', '虛空暴風眼'], ['beiming-ancient-shipwreck', '古星舟殘骸'], ['beiming-void-gate', '北冥界門'],
    ['beiming-return-portal', '北冥歸途陣'],
  ],
  'w-xianjie-tianting': [
    ['lingxiao-step-1', '凌霄天階・第一重'], ['lingxiao-step-2', '凌霄天階・第二重'], ['xianyu-no-law-corridor', '天庭仙獄・禁法長廊'],
    ['xianyu-stargod-hall', '仙獄星官殿'], ['nine-heaven-gangfeng-gate', '九天罡風闕'], ['tianting-daobing-arena', '天庭道兵演武場'],
    ['good-corpse-terrace', '善屍問道台'], ['evil-corpse-terrace', '惡屍問道台'], ['self-corpse-terrace', '自我屍問道台'],
    ['time-source-sea', '時間本源海'], ['tianting-supreme-hall', '天庭至尊大殿'], ['transcendence-terrace', '超脫大道台'],
    ['tianting-thirtythird-heaven', '天庭三十三重天'], ['tianting-thirtysixth-heaven', '天庭三十六重天'],
    ['tianting-time-crystal-wall', '天庭時間晶壁殿'], ['tianting-daoist-array', '天庭道祖大陣'], ['tianting-dao-arena', '天庭道祖演法台'], ['tianting-final-battlefield', '天庭終局古戰場'],
  ],
};

// 每板塊的 2D 網格配置 [x0, y0, width]：以 row-major 格點排布，鄰接僅上下左右，方向不重複。
const GRID = {
  'w-xianjie-linghuan': [-8, 4, 8], 'w-xianjie-beihan': [-8, 12, 12], 'w-xianjie-heitu': [-8, -8, 7],
  'w-xianjie-jinyuan': [4, 12, 11], 'w-xianjie-moyu': [16, 4, 13], 'w-xianjie-manhuang': [16, 24, 13],
  'w-xianjie-huijie': [-24, 2, 9], 'w-xianjie-zhongtu': [4, -4, 8], 'w-xianjie-lunhui': [-24, -12, 7],
  'w-xianjie-tianting': [30, -2, 6], 'w-xianjie-heifeng': [-40, 20, 6],
  'w-xianjie-minghan': [-40, 12, 6], 'w-xianjie-heishan': [-40, 8, 6], 'w-xianjie-taisui': [40, 16, 6],
  'w-xianjie-jilin': [40, -12, 5], 'w-xianjie-beiming': [-16, -24, 4],
};

const PORTAL_LINKS = [
  ['w-xianjie-linghuan/linghuan-dais', 'w-xianjie-beihan/beihan-plaza'],
  ['w-xianjie-beihan/beihan-plaza', 'w-xianjie-heitu/heitu-wilds'],
  ['w-xianjie-heitu/heitu-wilds', 'w-xianjie-jinyuan/jinyuan-city'],
  ['w-xianjie-jinyuan/jinyuan-city', 'w-xianjie-moyu/moyu-space-rift'],
  ['w-xianjie-moyu/moyu-space-rift', 'w-xianjie-manhuang/manhuang-blood-plain'],
  ['w-xianjie-manhuang/manhuang-blood-plain', 'w-xianjie-huijie/huijie-yinyang-rift'],
  ['w-xianjie-huijie/huijie-yinyang-rift', 'w-xianjie-zhongtu/zhongtu-teleport-city'],
  ['w-xianjie-zhongtu/zhongtu-teleport-city', 'w-xianjie-lunhui/lunhui-passage'],
  ['w-xianjie-lunhui/lunhui-passage', 'w-xianjie-tianting/lingxiao-step-1'],
  ['w-xianjie-beihan/beihan-plaza', 'w-xianjie-minghan/minghan-xianfu-gate'],
  ['w-xianjie-zhongtu/zhongtu-teleport-city', 'w-xianjie-heishan/jukun-city'],
  ['w-xianjie-jinyuan/jinyuan-city', 'w-xianjie-taisui/taisui-outer-square'],
  ['w-xianjie-moyu/moyu-space-rift', 'w-xianjie-jilin/jilin-gate'],
  ['w-xianjie-heitu/heitu-wilds', 'w-xianjie-beiming/beiming-void-port'],
  ['w-xianjie-linghuan/linghuan-dais', 'w-xianjie-heifeng/heifeng-island-dock'],
  ['w-xianjie-beihan/beihan-plaza', 'w-xianjie-heifeng/heifeng-island-dock'],
  ['w-xianjie-heifeng/heifengdao-auction-isle', 'w-xianjie-heishan/heishan-city'],
  ['w-xianjie-beihan/shengkui-beihan-post', 'w-xianjie-heifeng/shengkui-outer-isles'],
];

// 核心角色出沒房（zone 本地房 id）。境界對齊 xianjie-sects.js XIANJIE_CHARACTERS。
const CHAR_ROOMS = {
  'w-xianjie-linghuan': [['husan', 'qinghu-island-pier'], ['lengyan-laozu', 'lengyan-quiet-room']],
  'w-xianjie-beihan': [
    ['bailiyan', 'bailiyan-peak'], ['huyan', 'huyan-cave'], ['yunni', 'yunni-pavilion'], ['xiongshan', 'xiongshan-hall'],
    ['baishuyuan', 'baishuyuan-spring'], ['baifengyi', 'shengkui-beihan-post'], ['luoqinghai', 'cangliu-coldmarrow-hall'],
    ['luyuqing', 'beihan-palace-outer'], ['fuling-laozu', 'fuling-sword-square'],
  ],
  'w-xianjie-minghan': [['wushengdaoren', 'wusheng-main-hall'], ['moyugray', 'taiyi-seal-cave']],
  'w-xianjie-heitu': [['jiaosan', 'jiaosan-secret-room'], ['chirong', 'chirong-intel-pavilion']],
  'w-xianjie-jinyuan': [['dongfangbai', 'dongfangbai-hall'], ['ziling', 'xiaoyao-inner-hall']],
  'w-xianjie-moyu': [
    ['shichuankong', 'shichuankong-arena'], ['shikongjie', 'shikongjie-altar'], ['guqianxun', 'xuancheng-lord-manor'], ['ekuai', 'kuicheng-lord-hall'],
  ],
  'w-xianjie-manhuang': [
    ['baize', 'baize-holy-hall'], ['yuemiao', 'yuemiao-goldenpeng-terrace'], ['liuqi', 'liuqi-illusion-palace'],
    ['muyan', 'dongyi-palace-ruin'], ['jinyuanzi', 'jinyuan-revenge-stele'], ['miluo', 'miluo-time-temple'],
  ],
  'w-xianjie-heishan': [['heze', 'shuiyan-palace-spring-pool']],
  'w-xianjie-huijie': [
    ['moguagn', 'xuhe-gray-immortal-tomb'], ['guohuang', 'guhuang-bone-throne'], ['youluo', 'youluo-secret-hall'], ['xishatianzun', 'xisha-source-spring'],
  ],
  'w-xianjie-zhongtu': [['gongshujiu', 'gongshujiu-hall'], ['liyuanjiu', 'liyuanjiu-hall']],
  'w-xianjie-lunhui': [['lunhui-dianzhu', 'past-life-hanli-room'], ['wuyang', 'wuyang-vice-hall']],
  'w-xianjie-tianting': [['guhuojin', 'tianting-supreme-hall'], ['qimozi', 'xianyu-stargod-hall']],
};
const CHAR_LEVEL = {
  husan: 3050, 'lengyan-laozu': 2520, bailiyan: 2788, huyan: 2680, yunni: 2560, xiongshan: 2650, baishuyuan: 2240,
  baifengyi: 2710, luoqinghai: 2880, wushengdaoren: 3400, luyuqing: 2520, moyugray: 3120, 'fuling-laozu': 2920,
  jiaosan: 3920, chirong: 3100, dongfangbai: 3620, ziling: 2860, shichuankong: 3580, shikongjie: 4260,
  guqianxun: 3410, ekuai: 3440, baize: 4380, yuemiao: 4200, liuqi: 4080, muyan: 4000, jinyuanzi: 4000, heze: 4050,
  miluo: 4400, moguagn: 3520, guohuang: 4420, youluo: 3650, xishatianzun: 3680, gongshujiu: 3280, liyuanjiu: 3220,
  'lunhui-dianzhu': 4480, wuyang: 3980, guhuojin: 4599, qimozi: 4150,
};
const CHAR_FEMALE = new Set(['yunni', 'baishuyuan', 'luyuqing', 'ziling']); // 與道侶名冊一致
const CHAR_DROPS = {
  'lengyan-laozu': ['xian/xiaobeidou-yugjian'],
  huyan: ['xian/zhenyan-hualun-yugjian', 'xian/zhongshui-zhenlun'],
  wushengdaoren: ['xian/wusheng-minghan-ling', 'xian/suiyue-shendeng'],
  baifengyi: ['xian/wankui-xianhe'],
  muyan: ['xian/dongyi-kurong-yugjian', 'xian/dongyi-shenmu-zhang'],
  jinyuanzi: ['xian/huanchen-baodian-yugjian'],
  heze: ['xian/shuiyan-sishi-yugjian', 'xian/xuantian-gourd'],
  miluo: ['xian/daxing-wuxing-yujian'],
  guqianxun: ['xian/zhenyu-xuansha-bei'],
  ekuai: ['xian/xuansha-jibing-sui'],
  shichuankong: ['xian/yingang-kongjian-yugjian', 'xian/yingang-liekong-ren'],
  shikongjie: ['xian/shikongjie-zhanji'],
  liuqi: ['xian/jiuwei-huanyue-jing'],
  jiaosan: ['xian/wuchang-mask'],
  xishatianzun: ['xian/xisha-qingling-ye'],
  gongshujiu: ['xian/xuantian-gourd', 'xian/jiuyuan-suotian-zhentu', 'xian/taiyi-yuxian-dan'],
  dongfangbai: ['xian/jinyuan-fenguang-jian'],
  ziling: ['xian/liuyun-zidian-jian'],
  moguagn: ['xian/xuhe-gray-body'],
  'lunhui-dianzhu': ['xian/liudao-lunhui-yugjian', 'xian/liudao-lunhui-pan', 'xian/zhanshanshi-xiang'],
  qimozi: ['xian/duanshi-liuhuo-yugjian'],
  guhuojin: ['xian/zhangtianping-unsealed'],
  baize: ['xian/daxing-wuxing-yujian'],
};
// 角色專屬仙術（用於 enable／abilities／攻擊訊息）。
const CHAR_ARTS = {
  husan: ['jiuwei-tianhu-meiyu', 'qinghu-huanshen-zhen'], 'lengyan-laozu': ['xiaobeidou-xingyuan-gong', 'beidou-suixing-quan'],
  bailiyan: ['zhenyan-hualun-jing', 'zhongshui-zhenlun-jianzhen'], huyan: ['zhenyan-hualun-jing', 'zhongshui-zhenlun-jianzhen'],
  yunni: ['zhenyan-hualun-jing', 'qiankui-heji-zhen'], xiongshan: ['zhenyan-hualun-jing', 'jiuyou-suoming-ci'],
  baishuyuan: ['zhenyan-hualun-jing', 'cangliu-kunlong-zhen'], baifengyi: ['wankui-yushen-jue', 'qiankui-heji-zhen'],
  luoqinghai: ['minghan-xuanbing-jue', 'cangliu-kunlong-zhen'], wushengdaoren: ['daxing-wuxing-huanshi-jue', 'zhenyan-baolun-wuxing-lingyu'],
  luyuqing: ['minghan-xuanbing-jue', 'cangliu-kunlong-zhen'], moyugray: ['xuhe-huixian-shen', 'jiuyou-yinsha-zhang'],
  'fuling-laozu': ['fuling-xuansha-jianjue', 'jiuyou-bingsuo-zhen'], dongfangbai: ['jinyuan-fenguang-jianjue', 'pusa-yin'],
  ziling: ['xiaoyao-liuyun-jianzhen', 'zidian-xinjing'], shichuankong: ['yingang-kongjian-jue', 'shengmo-liekong-zhan'],
  shikongjie: ['yingang-kongjian-jue', 'shengmo-liekong-zhan', 'xuantian-jinlei-po', 'shengmo-liekong-yin'],
  guqianxun: ['xuansha-potian-zhua', 'xuancheng-xuesha-dun'], ekuai: ['wankui-yushen-jue', 'qiankui-heji-zhen'],
  baize: ['zhenling-wanxiang-shen', 'bahuang-zhenshi-hou'], yuemiao: ['zhenling-wanxiang-shen', 'bahuang-zhenshi-hou'],
  liuqi: ['jiuwei-tianhu-meiyu', 'qinghu-huanshen-zhen'], muyan: ['dongyi-kurong-jing', 'zhenyan-baolun-wuxing-lingyu'],
  jinyuanzi: ['huanchen-baodian', 'zhenyan-baolun-wuxing-lingyu'], heze: ['shuiyan-sishi-jue', 'zhenyan-baolun-wuxing-lingyu'],
  miluo: ['daxing-wuxing-huanshi-jue', 'zhenyan-baolun-wuxing-lingyu'], moguagn: ['xuhe-huixian-shen', 'jiuyou-yinsha-zhang'],
  guohuang: ['jiuyou-yinsha-zhang', 'lunhui-niguang-zhan'], youluo: ['jiuyou-yinsha-zhang', 'xuhe-huixian-shen'],
  xishatianzun: ['jiuyou-yinsha-zhang', 'xisha-qingling-ye'].filter((x) => XIANJIE_ARTS[x]),
  gongshujiu: ['jiuyuan-suotian-zhen', 'xuantian-yubao-jue'], liyuanjiu: ['jiuyuan-suotian-zhen', 'xuantian-yubao-jue'],
  'lunhui-dianzhu': ['liudao-lunhui-gong', 'lunhui-niguang-zhan'], wuyang: ['huanchen-baodian', 'lunhui-niguang-zhan'],
  jiaosan: ['wuchang-niying-bu', 'jiuyou-suoming-ci'], chirong: ['wuchang-niying-bu', 'jiuyou-suoming-ci'],
  guhuojin: ['shijian-jingzhi-lingyu', 'tiandao-caijue-yin'], qimozi: ['duanshi-liuhuo-ji', 'jiuyou-suoming-ci'],
};
// 17 仙界家族的代表師尊者（既有核心角色，掛 master.family 即入 w.d.sect 師門譜系）。
const CHAR_MASTER = {
  'lengyan-laozu': 'xian-lengyan', bailiyan: 'xian-zhulong', luoqinghai: 'xian-cangliu', 'fuling-laozu': 'xian-fuling',
  baifengyi: 'xian-shengkui', jiaosan: 'xian-wuchang', dongfangbai: 'xian-jinyuan', ziling: 'xian-xiaoyao',
  guqianxun: 'xian-xuancheng', shichuankong: 'xian-shijia', baize: 'xian-dahuang', liuqi: 'xian-tianhu',
  muyan: 'xian-zhenyan', moguagn: 'xian-hui', gongshujiu: 'xian-jiuyuan', 'lunhui-dianzhu': 'xian-lunhui', guhuojin: 'xian-tianting',
};
// 劇情 NPC 的專屬仙術（MINGHAN_NPCS／STORY_NPCS／WUCHANG_NPCS）。
const NPC_ARTS = {
  gongshuhong: ['xuansha-potian-zhua'], pingyaozi: ['minghan-xuanbing-jue'], 'gujie-huashen': ['jiuyuan-suotian-zhen'],
  xuehan: ['fuling-xuansha-jianjue'], fangpan: ['fuling-xuansha-jianjue'], chongluan: ['fuling-xuansha-jianjue'],
  sunke: ['zhenyan-hualun-jing'], lukun: ['wuchang-niying-bu'], lumo: ['wuchang-niying-bu'], jiaoba: ['wuchang-niying-bu'],
  xueying: ['minghan-xuanbing-jue'], xiaojinhan: ['minghan-xuanbing-jue'], 'ouyang-kuishan': ['fuling-xuansha-jianjue'],
  'rehuo-xianzun': ['duanshi-liuhuo-ji', 'tiansha-zhenyugong'], 'jingyang-shangren': ['tiansha-zhenyugong'],
  'taiyi-shijinxian': ['xuhe-huixian-shen'], 'qinghu-daluo': ['jiuwei-tianhu-meiyu'],
  'bishe-xianzi': ['bahuang-zhenshi-hou'], chilong: ['shijian-jingzhi-lingyu'], suliu: ['shijian-jingzhi-lingyu'],
  gongshutian: ['shijian-jingzhi-lingyu', 'tiandao-caijue-yin'], 'husan-ally': ['jiuwei-tianhu-meiyu'],
  fengqingshui: ['jiuyou-yinsha-zhang'], 'yinchengquan-daozu': ['jiuyou-yinsha-zhang'], huajing: ['qinghu-huanshen-zhen'],
  xuedihou: ['xuancheng-xuesha-dun'], shijingyan: ['yingang-kongjian-jue'], mozhu: ['xuhe-huixian-shen', 'yingang-kongjian-jue'],
  'zhaogu-zhenren': ['tiansha-zhenyugong'], yingu: ['jiuyou-yinsha-zhang'], guimu: ['zhenling-wanxiang-shen'],
  yinxu: ['jiuyou-yinsha-zhang'], qulin: ['xuhe-huixian-shen'], leiyuce: ['zidian-xinjing', 'xiaoyao-liuyun-jianzhen'],
  liqima: ['xiaoyao-liuyun-jianzhen'], 'miaofa-xianzun': ['daxing-wuxing-huanshi-jue', 'zhenyan-baolun-wuxing-lingyu'],
  chimeng: ['jinyuan-fenguang-jianjue', 'pusa-yin'],
  'wc-jiexiu-t1': ['wuchang-niying-bu'], 'wc-jiexiu-t2': ['fuling-xuansha-jianjue'], 'wc-jiexiu-t3': ['jinyuan-fenguang-jianjue'],
  'wc-jiexiu-t4': ['jiuyuan-suotian-zhen'], 'wc-jiexiu-t5': ['jiuyou-yinsha-zhang'],
  'wc-jiexiu-t6': ['shijian-jingzhi-lingyu', 'tiandao-caijue-yin'],
};
const DEFAULT_ART_BY_ZONE = {
  'w-xianjie-linghuan': 'xiaobeidou-xingyuan-gong', 'w-xianjie-beihan': 'zhenyan-hualun-jing',
  'w-xianjie-heifeng': 'wuchang-niying-bu', 'w-xianjie-minghan': 'minghan-xuanbing-jue',
  'w-xianjie-heishan': 'tiansha-zhenyugong', 'w-xianjie-jinyuan': 'jinyuan-fenguang-jianjue',
  'w-xianjie-taisui': 'tiansha-zhenyugong', 'w-xianjie-manhuang': 'zhenling-wanxiang-shen',
  'w-xianjie-heitu': 'wuchang-niying-bu', 'w-xianjie-zhongtu': 'jiuyuan-suotian-zhen',
  'w-xianjie-moyu': 'xuansha-potian-zhua', 'w-xianjie-jilin': 'xuansha-potian-zhua',
  'w-xianjie-huijie': 'jiuyou-yinsha-zhang', 'w-xianjie-lunhui': 'liudao-lunhui-gong',
  'w-xianjie-beiming': 'yingang-kongjian-jue', 'w-xianjie-tianting': 'shijian-jingzhi-lingyu',
};
// 舊 full id → 新 full id（搬遷與去重後仍可以舊 id 解析；installXianjieWorld 寫入 world.roomAliases）。
export const XIANJIE_ROOM_ALIASES = Object.freeze([
  ['w-xianjie-linghuan/heifeng-cliff', 'w-xianjie-heifeng/heifeng-cliff'],
  ['w-xianjie-linghuan/heifeng-west-route', 'w-xianjie-heifeng/heifeng-west-route'],
  ['w-xianjie-linghuan/hongyue-market', 'w-xianjie-heifeng/hongyue-market'],
  ['w-xianjie-linghuan/hongyue-ancient-cave', 'w-xianjie-heifeng/hongyue-ancient-cave'],
  ['w-xianjie-linghuan/hongyue-gongshuhong-fort', 'w-xianjie-heifeng/hongyue-gongshuhong-fort'],
  ['w-xianjie-beihan/bingji-island-dange', 'w-xianjie-heifeng/bingji-island-dange'],
  ['w-xianjie-beihan/shengkui-outer-isles', 'w-xianjie-heifeng/shengkui-outer-isles'],
  ['w-xianjie-beihan/shengkui-forbidden-gate', 'w-xianjie-heifeng/shengkui-forbidden-gate'],
  ['w-xianjie-beihan/minghan-ice-lake-gate', 'w-xianjie-minghan/minghan-ice-lake-gate'],
  ['w-xianjie-beihan/minghan-outer-hall', 'w-xianjie-minghan/minghan-outer-hall'],
  ['w-xianjie-beihan/coldmarrow-corridor', 'w-xianjie-minghan/coldmarrow-corridor'],
  ['w-xianjie-beihan/wusheng-main-hall', 'w-xianjie-minghan/wusheng-main-hall'],
  ['w-xianjie-beihan/taiyi-seal-cave', 'w-xianjie-minghan/taiyi-seal-cave'],
  ['w-xianjie-beihan/years-lamp-terrace', 'w-xianjie-minghan/years-lamp-terrace'],
  ['w-xianjie-beihan/minghan-abyss-upper', 'w-xianjie-minghan/minghan-abyss-upper'],
  ['w-xianjie-beihan/minghan-abyss-bottom', 'w-xianjie-minghan/minghan-abyss-bottom'],
  // 去重合併掉的新板塊重複房（舊存檔仍可解析至同主題倖存房）
  ['w-xianjie-heifeng/hongyue-lava-cave', 'w-xianjie-heifeng/hongyue-ancient-cave'],
  ['w-xianjie-heifeng/hongyue-gongshu-fort', 'w-xianjie-heifeng/hongyue-gongshuhong-fort'],
  ['w-xianjie-heifeng/hongyue-reef', 'w-xianjie-heifeng/hongyue-outer-harbor'],
  ['w-xianjie-heifeng/bingji-purple-cave', 'w-xianjie-heifeng/bingji-isle'],
  ['w-xianjie-heifeng/bingji-pingyao-pavilion', 'w-xianjie-heifeng/bingji-island-dange'],
  ['w-xianjie-heifeng/sea-eye-whirlpool', 'w-xianjie-heifeng/leibao-sea-route'],
  ['w-xianjie-heifeng/leibao-thunder-reef', 'w-xianjie-heifeng/leibao-sea-route'],
  ['w-xianjie-heifeng/mist-conch-bay', 'w-xianjie-heifeng/wumeng-island-road'],
  ['w-xianjie-minghan/minghan-jade-step', 'w-xianjie-minghan/minghan-outer-hall'],
  ['w-xianjie-minghan/minghan-ice-coffin-chamber', 'w-xianjie-minghan/minghan-outer-hall'],
  ['w-xianjie-minghan/minghan-abyss-top', 'w-xianjie-minghan/minghan-abyss-upper'],
  ['w-xianjie-minghan/minghan-abyss-mid', 'w-xianjie-minghan/minghan-abyss-upper'],
  ['w-xianjie-minghan/minghan-abyss-low', 'w-xianjie-minghan/minghan-abyss-bottom'],
  ['w-xianjie-minghan/minghan-giant-rat-remains', 'w-xianjie-minghan/minghan-abyss-bottom'],
  ['w-xianjie-minghan/minghan-gray-immortal-tomb', 'w-xianjie-minghan/minghan-abyss-bottom'],
  ['w-xianjie-minghan/minghan-deep-core', 'w-xianjie-minghan/minghan-abyss-bottom'],
]);

// 無常盟秘店掌柜：全部 32 件仙界奇物皆可於此購得（保底取得來源，可典當／販賣）。
const XIAN_SHOPKEEPER = { zone: 'w-xianjie-heitu', room: 'wuchang-store-front', id: 'wuchang-steward', name: '無常盟掌櫃', level: 2600 };

function gridLayout(ids, [x0, y0, w]) {
  const coords = {};
  const edges = [];
  ids.forEach((id, i) => { coords[id] = [x0 + (i % w), y0 - Math.floor(i / w)]; });
  ids.forEach((id, i) => {
    if (i === 0) return;
    const col = i % w;
    edges.push([col > 0 ? ids[i - 1] : ids[i - w], id]);
  });
  // v122 十字街區：補上縱向（北）鄰接，板塊成為真正的 2D 網格而非單行走廊。
  ids.forEach((id, i) => {
    if (i < w || i % w === 0) return;
    edges.push([ids[i - w], id]);
  });
  return { coords, edges };
}

const DIRS = [
  [0, -1, 'north'], [0, 1, 'south'], [-1, 0, 'west'], [1, 0, 'east'],
];
function dirBetween(a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = (b[2] ?? 0) - (a[2] ?? 0);
  if (dz) return dz > 0 ? 'up' : 'down';
  for (const [ddx, ddy, name] of DIRS) if (ddx === dx && ddy === dy) return name;
  return null;
}
const REV = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' };

// v119 冥寒仙府新房的 NPC 生怪表（房 id → 本地 NPC key）。
const MINGHAN_ROOM_SPAWNS = Object.freeze({
  'hongyue-gongshuhong-fort': ['gongshuhong', 'lukun', 'lumo', 'jiaoba'],
  'bingji-island-dange': ['pingyaozi', 'gujie-huashen', 'xuehan'],
  'shengkui-outer-isles': ['fangpan', 'sunke'],
  'shengkui-forbidden-gate': ['chongluan'],
  'minghan-abyss-upper': [],
  'minghan-abyss-bottom': ['taiyi-shijinxian', 'qinghu-daluo'],
  'heitu-mask-broker-gallery': [],
  'minghan-outer-battlefield': ['bishe-xianzi', 'chilong', 'suliu', 'gongshutian', 'husan-ally'],
});
// v120 三大劇情新房（修羅城／太歲仙府／金源仙宮廢墟）NPC 生怪表。
const STORY_SPAWNS = Object.freeze({ ...STORY_ROOM_SPAWNS });

function flagsFor(rid, name) {
  const safe = /城|客棧|坊市|集市|店|樓|殿|宮|堂|廳|閣|居|院|密室|暗閣|靜室|哨塔|關$|台$|廣場|大道|坊|營|村/.test(name);
  // v125：仙界 zone 與房間統一 aura 為 xian_qi（AURAS／AURA_RULES 已補 xian_qi，修仙系統維持開啟）；保留 spirit_rich 旗標相容既有靈氣／cultivation 判定。
  const flags = ['spirit_rich', 'xian_qi', 'xianjie'];
  if (safe) flags.push('safe', 'city');
  else flags.push('outdoor');
  if (/客棧|靈泉坊|大廳/.test(name)) flags.push('inn');
  if (/坊市|集市|店|樓|拍賣行/.test(name)) flags.push('shop');
  if (/秘境|裂隙|密道|暗道|古塚|封印窟|裂谷|晶脈|深窟|碑林|遺址|廢墟/.test(name)) flags.push('boss-room');
  return flags;
}

// 仙界武器（不用 common/wand）：依 NPC 類別與境界配發仙劍／仙刃／仙杖。
function weaponForCat(cat, level) {
  if (cat === 'sword') return level >= 3000 ? 'xian/liuyun-zidian-jian' : 'xian/qingzhufengyun-jian';
  if (cat === 'blade') return 'xian/yingang-liekong-ren';
  if (cat === 'staff' || cat === 'unarmed') return 'xian/dongyi-shenmu-zhang';
  return level >= 3300 ? 'xian/jinyuan-fenguang-jian' : 'xian/qingzhufengyun-jian';
}

// NPC 專屬神通（非 Boss 也有仙界招法，避免全員同模板）。
function abilitySet(name, level) {
  const boost = level >= 3000 ? 1.15 : 1;
  return [
    { name: `${name}・仙靈一擊`, kind: 'damage', mult: 2.0 * boost, chance: 0.15, msg: `$N周身仙光凝聚，一記「${name}・仙靈一擊」直取$n的$l！` },
    { name: `${name}・仙域橫掃`, kind: 'aoe', mult: 1.4 * boost, chance: 0.09, msg: `$N展開仙域威壓，磅礴仙靈力向四周橫掃！` },
    { name: `${name}・回元`, kind: 'heal', amount: 0.1, chance: 0.07, below: 0.55, msg: `$N運轉仙元，傷勢緩緩回復。` },
  ];
}

function attackMsgsFor(name, level, { isAnimal = false, cat = 'spells' } = {}) {
  if (isAnimal) return [`$N低吼一聲，撲向$n的$l！`, `$N身形一縱，利爪利齒直取$n的$l！`];
  if (cat === 'sword') return [`$N仙劍出鞘，一道寒芒直取$n的$l！`, `$N催動「${name}」劍訣，劍光如虹斬向$n的$l！`];
  if (cat === 'blade') return [`$N仙刃一翻，刃光直取$n的$l！`, `$N催動「${name}」刀訣，仙光裂空劈向$n的$l！`];
  if (cat === 'unarmed' || cat === 'staff') return [`$N仙體一震，一拳一掌直取$n的$l！`, `$N催動「${name}」仙功，仙靈力轟向$n的$l！`];
  return [`$N掐訣催動「${name}」仙法，光芒直取$n的$l！`, `$N周身仙光流轉，一擊轟向$n的$l！`];
}

function enableFor(arts) {
  const enable = {};
  for (const a of arts) {
    const def = XIANJIE_ARTS[a];
    if (!def) continue;
    for (const c of def.cats || []) {
      if (c === 'parry') continue;
      if (!enable[c]) enable[c] = a;
    }
  }
  return enable;
}

function makeNpc(zone, key, name, level, opts = {}) {
  const cat = opts.cat || 'spells';
  const isAnimal = (opts.flags || []).includes('animal');
  const arts = [...new Set([...(opts.arts || []), ...(opts.art ? [opts.art] : [])])].filter((a) => XIANJIE_ARTS[a]);
  const skills = { force: level, [cat]: level, dodge: level, parry: level, literate: Math.min(level, 150) };
  for (const a of arts) skills[a] = level;
  const desc = opts.desc || `${name}——仙界${opts.title || '修士'}，周身仙靈力深沉如海。`;
  const drops = (opts.drops || []).map((id) => (typeof id === 'string' ? { item: id, chance: 0.45 } : id));
  const npc = {
    name, title: opts.title || `仙界${name}`, ids: [name, key, ...(opts.aliases || [])],
    gender: opts.gender || (isAnimal ? 'none' : 'male'),
    level, desc, kind: 'npc', zone, flags: [...new Set(['spar', ...(opts.flags || [])])],
    skills, enable: enableFor(arts),
    weapon: opts.weapon !== undefined ? opts.weapon : weaponForCat(cat, isAnimal ? 0 : level),
    wear: [], abilities: opts.abilities || abilitySet(name, level),
    attackMsgs: opts.attackMsgs || attackMsgsFor(name, level, { isAnimal, cat }),
    drops, ask: opts.ask || { 來歷: `${name}：${opts.title || '仙界修士'}。`, 仙界: '仙界自靈寰界飛昇，十大界域各據一方；天庭以時間法則鎮壓萬界。' },
    _xianjie: true, _v114: true,
  };
  if (isAnimal) delete npc.weapon;
  if (opts.shop) npc.shop = { sells: [...opts.shop] };
  if (opts.extraMenu) npc.ask = { ...npc.ask, ...opts.extraMenu };
  return [key, npc];
}

// 已定義的 MINGHAN/STORY/WUCHANG NPC 補上仙術 enable、abilities、專屬攻擊訊息與仙界武器。
function enrichNpcDef(zoneId, key, def) {
  const cat = ['sword', 'blade', 'spells', 'unarmed', 'staff'].find((c) => def.skills?.[c]) || 'spells';
  const isAnimal = (def.flags || []).includes('animal');
  const arts = [...new Set([...(def.arts || []), ...(NPC_ARTS[key] || []), ...(XIANJIE_ARTS[DEFAULT_ART_BY_ZONE[zoneId]] ? [DEFAULT_ART_BY_ZONE[zoneId]] : [])])].filter((a) => XIANJIE_ARTS[a]);
  const skills = { ...(def.skills || {}) };
  for (const a of arts) skills[a] = def.level;
  const drops = (def.drops || []).map((d) => (typeof d === 'string' ? { item: d, chance: 0.5 } : d));
  return {
    ...def, kind: 'npc', zone: zoneId,
    ids: [def.name, key, ...(def.aliases || [])],
    skills, enable: def.enable && Object.keys(def.enable).length ? def.enable : enableFor(arts),
    abilities: def.abilities && def.abilities.length ? def.abilities : abilitySet(def.name, def.level || 1),
    attackMsgs: def.attackMsgs && def.attackMsgs.length ? def.attackMsgs : attackMsgsFor(def.name, def.level || 1, { isAnimal, cat }),
    weapon: !def.weapon || def.weapon === 'common/wand' ? weaponForCat(cat, def.level || 1) : def.weapon,
    drops,
  };
}

function buildFillNpc(zoneId, spec) {
  const { key, room, ...opts } = spec;
  const arts = opts.arts || (opts.art ? [opts.art] : [DEFAULT_ART_BY_ZONE[zoneId]]).filter(Boolean);
  const [, npc] = makeNpc(zoneId, key, spec.name, spec.level, { ...opts, arts });
  npc._v124 = true;
  delete npc._v114;
  return npc;
}

function buildZone(region) {
  const zoneId = region.zone;
  const specs = ROOM_SPECS[zoneId];
  const extras = [...(MINGHAN_ROOM_DEFS[zoneId] || []), ...(STORY_ROOM_DEFS[zoneId] || [])];
  if (!specs || specs.length + extras.length !== region.rooms) throw new Error(`xianjie-world: ${zoneId} 房間數不符（${(specs?.length || 0) + extras.length} ≠ ${region.rooms}）`);
  const ids = specs.map(([id]) => id);
  const { coords, edges } = gridLayout(ids, GRID[zoneId]);
  const rooms = {};
  for (const [rid, name] of specs) {
    rooms[rid] = {
      id: rid, name, zone: zoneId, flags: flagsFor(rid, name), aura: 'xian_qi',
      desc: `${region.name}・${name}——${region.desc}`,
      details: { 地勢: `${name}位於${region.name}（${region.levels}）境內。`, 傳聞: `${region.name}仙灵氣濃郁，藏有仙器與機緣。` },
      exits: {}, spawns: [], portals: [],
      x: coords[rid][0], y: coords[rid][1], z: 0, floor: 0, block: zoneId, levelBand: region.levels,
    };
  }
  for (const [a, b] of edges) {
    const d = dirBetween(coords[a], coords[b]);
    if (!d || rooms[a].exits[d] || rooms[b].exits[REV[d]]) throw new Error(`xianjie-world: ${zoneId} ${a}↔${b} 方向衝突`);
    rooms[a].exits[d] = `${zoneId}/${b}`;
    rooms[b].exits[REV[d]] = `${zoneId}/${a}`;
  }
  // v119/v124 額外房間（含搬遷的冥寒／黑風 extra，垂直深淵 z=-1／-2）。
  for (const spec of extras) {
    const [x, y, z = 0] = spec.coords;
    rooms[spec.id] = {
      id: spec.id, name: spec.name, zone: zoneId,
      flags: [...new Set(['spirit_rich', 'xian_qi', 'xianjie', ...(spec.flags || [])])], aura: 'xian_qi',
      desc: spec.desc, details: spec.details || { 地勢: `${spec.name}位於${region.name}（${region.levels}）境內。`, 傳聞: `${region.name}仙靈氣濃郁，藏有仙器與機緣。` },
      exits: {}, spawns: ([...(MINGHAN_ROOM_SPAWNS[spec.id] || []), ...(STORY_SPAWNS[spec.id] || [])]).map((k) => ({ npc: k, max: 1 })), portals: [],
      x, y, z, floor: z, block: zoneId, levelBand: region.levels,
    };
  }
  for (const spec of extras) {
    for (const [a, b] of spec.edges || []) {
      const ra = rooms[a], rb = rooms[b];
      if (!ra || !rb) throw new Error(`xianjie-world: ${zoneId} 新房 ${a}↔${b} 缺房`);
      const d = dirBetween([ra.x, ra.y, ra.z], [rb.x, rb.y, rb.z]);
      if (!d || ra.exits[d] || rb.exits[REV[d]]) throw new Error(`xianjie-world: ${zoneId} ${a}↔${b} 方向衝突`);
      ra.exits[d] = `${zoneId}/${b}`;
      rb.exits[REV[d]] = `${zoneId}/${a}`;
    }
  }
  return { id: zoneId, name: region.name, block: zoneId, region: region.name, aura: 'xian_qi', rooms, npcs: {}, items: {} };
}

const charDefs = new Map();
const charRooms = new Map();
export const XIANJIE_ZONE_DEFS = Object.freeze(XIANJIE_ZONE_IDS.map((zoneId) => {
  const region = XIANJIE_REGIONS.find((r) => r.zone === zoneId);
  const zone = buildZone(region);
  for (const [cid, rid] of CHAR_ROOMS[zoneId] || []) {
    const ch = XIANJIE_CHARACTERS_BY_ID[cid];
    if (!ch) continue;
    const arts = CHAR_ARTS[cid] || [];
    const [key, def] = makeNpc(zoneId, cid, ch.name, CHAR_LEVEL[cid] || 2600, {
      title: ch.realm, desc: `${ch.name}：${ch.realm}。${ch.note}`,
      ...(CHAR_FEMALE.has(cid) ? { gender: 'female' } : {}),
      flags: ['boss', 'main'], drops: CHAR_DROPS[cid] || [], arts,
      aliases: cid === 'bailiyan' ? ['百里炎道主'] : [],
    });
    const fam = CHAR_MASTER[cid];
    if (fam) {
      for (const aid of XIANJIE_SECT_ART_MAP[fam] || []) {
        if (!XIANJIE_ARTS[aid]) continue;
        def.skills[aid] = def.level;
        const pc = XIANJIE_ARTS[aid].cats?.[0];
        if (pc && (def.skills[pc] || 0) < def.level) def.skills[pc] = def.level;
      }
      const teaches = { ...Object.fromEntries(Object.keys(def.skills).map((k) => [k, def.level])) };
      def.master = { family: fam, rank: 1, public: false, teaches };
    }
    zone.npcs[key] = def;
    charDefs.set(`${zoneId}/${key}`, def);
    charRooms.set(`${zoneId}/${key}`, rid);
    zone.rooms[rid].spawns.push({ npc: key, max: 1 });
  }
  // 無常盟掌櫃（全 32 件仙界奇物＋v119 冥寒仙府 10 件奇物販售來源）
  if (zoneId === XIAN_SHOPKEEPER.zone) {
    const [key, def] = makeNpc(zoneId, XIAN_SHOPKEEPER.id, XIAN_SHOPKEEPER.name, XIAN_SHOPKEEPER.level, {
      title: '無常盟秘店掌櫃', flags: ['shopkeeper', 'guide'],
      shop: [...XIANJIE_ITEMS.map((x) => x.id), ...MINGHAN_ITEM_IDS, ...STORY_ITEM_IDS],
      arts: ['wuchang-niying-bu'],
      desc: '無常盟秘店掌櫃半張臉藏在面具後，語氣不疾不徐；架上仙界奇物、秘笈與突破丹藥一應俱全。',
      ask: { 無常盟: '無常盟總壇黑土仙域，取無常面具即可兼修；暗殺、情報與輪迴殿外圍皆經此處。', 仙界奇物: '仙界三十三奇物，本店皆有標價，亦可典當秘笈。' },
    });
    def.flags = [...new Set([...def.flags, 'shopkeeper'])];
    zone.npcs[key] = def;
    zone.rooms[XIAN_SHOPKEEPER.room].spawns.push({ npc: key, max: 1 });
  }
  // v119 冥寒仙府／無常盟／天庭追兵與 v120 三大劇情 NPC（補仙術／abilities／仙界武器）。
  for (const [fullId, def] of [...(MINGHAN_NPCS[zoneId] || []), ...(STORY_NPCS[zoneId] || []), ...(WUCHANG_NPCS[zoneId] || [])]) {
    const key = fullId.split('/')[1];
    if (!zone.npcs[key]) zone.npcs[key] = enrichNpcDef(zoneId, key, def);
  }
  // v124/v126 仙界板塊內容填充：常規練功怪、商店／客棧掌櫃、引路人與仙界專屬掉落；
  // v126 追加 147 間空房四類模板 NPC（仙城／宗門／荒原秘境／高階禁地精英）。
  const fillSpecs = [...(XIANJIE_FILL_NPCS[zoneId] || []), ...(XIANJIE_FILL_V126[zoneId] || [])];
  for (const spec of fillSpecs) {
    if (zone.npcs[spec.key]) continue;
    const npcDef = buildFillNpc(zoneId, spec);
    if (String(spec.key || '').startsWith('v126-')) npcDef._v126 = true;
    zone.npcs[spec.key] = npcDef;
    const room = spec.room && zone.rooms[spec.room];
    if (room && !room.spawns.some((s) => s.npc === spec.key)) room.spawns.push({ npc: spec.key, max: 1 });
  }
  for (const [zid, rid, key] of [...MINGHAN_EXTRA_SPAWNS, ...STORY_EXTRA_SPAWNS, ...WUCHANG_EXTRA_SPAWNS]) {
    if (zid !== zoneId) continue;
    const room = zone.rooms[rid];
    if (!room || !zone.npcs[key]) continue;
    if (!room.spawns.some((s) => s.npc === key)) room.spawns.push({ npc: key, max: 1 });
  }
  return zone;
}));
// v130：17 派 rank1 接引執事／內門長老、原正主升 rank2 與功法／信物掉落（Node 端掛載前一次）。
applyXianjieV130(XIANJIE_ZONE_DEFS);

export const XIANJIE_NPC_IDS = Object.freeze(
  XIANJIE_ZONE_DEFS.flatMap((z) => Object.keys(z.npcs).map((k) => `${z.id}/${k}`)),
);

export const XIANJIE_GEOGRAPHY = Object.freeze(Object.fromEntries(
  XIANJIE_ZONE_DEFS.map((z) => [z.id, Object.freeze({
    name: z.name,
    coords: Object.freeze(Object.fromEntries(Object.values(z.rooms).map((r) => [r.id, [r.x, r.y]]))),
    edges: Object.freeze(Object.values(z.rooms).flatMap((r) => Object.entries(r.exits)
      .filter(([, to]) => to > r.zone + '/' || true).map(([dir, to]) => [r.id, to.split('/')[1], dir]))),
  })]),
));

/**
 * 掛載仙界十六大板塊 373 房與 17 勢力／42 奇物＋v130 師門雙階祕笈信物。冪等；回傳 { rooms, portals, zones }。
 */
export function installXianjieWorld(world) {
  if (!world?.protos) return { rooms: 0, portals: 0, zones: 0 };
  if (world.xianjieInstalled) return { rooms: world.xianjieRoomCount || 0, portals: world.xianjiePortalCount || 0, zones: XIANJIE_ZONE_IDS.length };
  installXianjieArts(world.content?.skills);
  installXianjieItems(world);
  installMinghanItems(world);
  installMinghanArts(world.content?.skills);
  installStoryItems(world);
  installWuchangCatalogItems(world);
  installXianjieFillItems(world);
  installXianjieV130Items(world);
  world.xianjieInstalled = true;
  for (const zone of XIANJIE_ZONE_DEFS) {
    if (!world.zones.has(zone.id)) world.mountZone(zone, { reset: false });
  }
  for (const zone of XIANJIE_ZONE_DEFS) {
    const mounted = world.zones.get(zone.id);
    if (mounted) world.resetZone(mounted);
  }
  // v124：舊 full id 透過 world.roomAliases（world.room() 已支援）解析至新板塊房間。
  if (world.roomAliases && typeof world.roomAliases.set === 'function') {
    for (const [from, to] of XIANJIE_ROOM_ALIASES) world.roomAliases.set(from, to);
  }
  // v124：17 仙界勢力家族併入 FAMILIES，w.d.sect 以既有 API 動態索引師門／家門。
  Object.assign(FAMILIES, XIANJIE_SECT_FAMILIES);
  // 跨域傳送陣（雙向）＋仙界房東向 portal。
  let portals = 0;
  for (const [from, to] of PORTAL_LINKS) {
    const a = world.room(from), b = world.room(to);
    if (!a || !b) continue;
    if (!a.portals.some((p) => p.to === to)) { a.portals.push({ to, label: `傳送至${b.name}`, kind: 'teleport' }); portals++; }
    if (!b.portals.some((p) => p.to === from)) { b.portals.push({ to: from, label: `傳送至${a.name}`, kind: 'teleport' }); portals++; }
  }
  world.xianjieRoomCount = XIANJIE_ZONE_DEFS.reduce((n, z) => n + Object.keys(z.rooms).length, 0);
  world.xianjiePortalCount = portals;
  world.xianjieZoneIds = [...XIANJIE_ZONE_IDS];
  return { rooms: world.xianjieRoomCount, portals, zones: XIANJIE_ZONE_IDS.length };
}

export default XIANJIE_ZONE_DEFS;
