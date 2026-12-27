import { RENJIE_ZONE_META, RENJIE_SECTS, RENJIE_WOMEN, RENJIE_SECT_TIERS } from './renjie-sects.js';
import { RENJIE_ITEMS, installRenjieItems } from './renjie-items.js';
import { RENJIE_ARTS, RENJIE_SECT_ARTS, installRenjieArts, renjieEnableForArts, RENJIE_SECT_FORCE, RENJIE_SECT_ENTRY, RENJIE_SECT_ULTIMATE } from './renjie-arts.js';
import { FAMILIES } from '../realms.js';

export const RENJIE_ZONE_IDS = Object.freeze(RENJIE_ZONE_META.map((r) => r.zone));
export const RENJIE_ROOM_COUNT = RENJIE_ZONE_META.reduce((n, r) => n + r.rooms, 0); // 200（v127）

// v130 人界 13 板塊／246 房（天南一拆三、越國 +8 官道緩衝、外星海 +2 深水航道；13 區互斥全域座標帶）。
// - w-renjie-tiannan 18 房「天南・雲夢山與九國盟」：落雲宗 5／古劍門 4／百巧院 4／九國盟傳驛・雲夢古道・坊市・澤・湖心島。
// - w-renjie-modao 22 房「天南・魔道六宗腹地」：合歡宗／鬼靈門／魔焰門／御靈宗／化意門各 4 房＋會盟台＋黑煞暗市。
// - w-renjie-zhengdao 16 房「天南・正道盟與黃龍山」：太一門 5／天道盟 5／黃龍山交易會・靈脈谷・正魔古關・傳送大陣・斥候營。
// - w-renjie-yueguo 26 房（+8 官道緩衝）、w-renjie-waixinghai 16 房（+2 深水航道／妖獸礁區）。
// 所有被搬／改名房之舊 full id 均由 RENJIE_ROOM_ALIASES 保留可解析（舊存檔 savedLocation／舊指令相容）。
const ROOM_SPECS = Object.freeze({
  'w-renjie-jingzhou': [
    ['qixuan-outer-court', '七玄門外院'], ['luori-cliff', '落日峰試煉崖'], ['shenshou-garden', '神手谷藥園'],
    ['shenshou-chamber', '神手谷密室'], ['caixia-path', '彩霞山道'], ['jiayuan-south-street', '嘉元城南街'],
    ['mo-mansion', '墨府大宅'], ['tainan-gate', '太南谷口'], ['tainan-market', '太南小會坊市'],
    ['wanbao-tower', '萬寶樓'], ['yanjia-outer-post', '燕家堡外圍'], ['yueguo-post', '越國傳送驛站'],
    ['xi-country-gate', '溪國邊城門'], ['xi-country-street', '溪國長街'], ['xi-country-clan-hall', '溪國世家祠'],
    ['xi-country-market', '溪國坊市'], ['xi-country-ferry', '溪國古渡'], ['xi-country-bamboo-forest', '溪國竹林'],
    ['yue-country-old-road', '越國古道'], ['yue-country-fort', '越國關隘'], ['yue-country-village', '越國山村'],
    ['yue-country-herb-field', '越國藥田'], ['yue-country-sword-school', '越國劍館'], ['yue-country-spirit-vein', '越國靈脈'],
    ['yue-country-ancestral-tower', '越國祖塔'], ['yue-country-hidden-cave', '越國隱窟'],
  ],
  'w-renjie-yueguo': [
    ['huangfeng-gate', '黃楓谷山門'], ['yuelu-hall', '岳麓殿'], ['hongfu-cave', '紅拂洞府'],
    ['linghu-cliff', '令狐老祖崖'], ['huangfeng-herb-garden', '黃楓谷藥園'], ['huangfeng-sword-pavilion', '黃楓谷劍閣'],
    ['yanyue-main-hall', '掩月宗主殿'], ['yanyue-nangong-hall', '南宮婉靜居'], ['yanyue-qiongguai-tower', '穹老怪塔'],
    ['lingshou-main-hall', '靈獸山主殿'], ['xinruyin-cottage', '辛如音舊居'], ['fujia-manor-gate', '付家莊園正門'],
    ['xuese-entrance', '血色禁地入口'], ['xuese-qiaoqian-glade', '血色禁地遇險林'], ['xuese-underground-river', '血色地河'],
    ['fujia-ancestral-hall', '付家祖祠'], ['lingshou-beast-yard', '靈獸山百獸園'], ['yanyue-array-court', '掩月宗朱雀陣庭'],
    ['huangfeng-outer-road', '黃楓谷官道'], ['yanyue-outer-court', '掩月宗外庭'], ['yanyue-moon-pavilion', '掩月宗月華亭'],
    ['lingshou-beast-gate', '靈獸山獸門'], ['lingshou-ancient-forest', '靈獸山古林'], ['fujia-outer-village', '付家外莊'],
    ['fujia-grain-road', '付家官道'], ['xuese-outer-barrier', '血色禁地外障'],
  ],
  'w-renjie-tiannan': [
    ['luoyun-gate', '落雲山門'], ['luoyun-main-hall', '落雲宗大殿'], ['luoyun-pill-pavilion', '落雲宗百草丹閣'],
    ['luoyun-mupeiling-spring', '慕沛靈別院'], ['luoyun-bailing-peak', '百靈峰頂'],
    ['gujian-gate', '古劍山門'], ['gujian-main-hall', '古劍門劍閣'], ['gujian-sword-ridge', '古劍門試劍崖'],
    ['gujian-elder-peak', '古劍門問劍峰'],
    ['baishou-gate', '百巧院山門'], ['baishou-forge-pavilion', '百巧煉器閣'], ['liehuo-danqi-hall', '烈火丹器殿'],
    ['baishou-puppet-yard', '百巧院千機試傀場'],
    ['jiu-guo-post', '九國盟傳驛'], ['yunmeng-ancient-road', '雲夢古道'], ['yunmeng-market', '雲夢坊市'],
    ['yunmeng-marsh', '雲夢澤霧沼'], ['yunmeng-isle', '雲夢湖心島'],
  ],
  'w-renjie-modao': [
    ['hehuan-gate', '紅粉山門'], ['hehuan-garden', '媚香靈園'], ['hehuan-secret-hall', '合歡宗顛鳳秘殿'],
    ['hehuan-inner-sanctum', '合歡老魔密室'],
    ['guiling-gate', '黑霧山門'], ['guiling-blood-pool', '血靈池'], ['guiling-main-hall', '鬼靈門百鬼殿'],
    ['guiling-abyss', '幽冥鬼谷'],
    ['moyan-pass', '熔岩山口'], ['moyan-altar', '魔焰煉火壇'], ['moyan-fire-cave', '魔焰門修羅火窟'],
    ['moyan-liuyin-cave', '六陰秘窟'],
    ['yuling-gate', '百獸山門'], ['yuling-insect-valley', '靈蟲飼谷'], ['yuling-main-hall', '御靈宗萬獸殿'],
    ['yuling-elder-hall', '御靈長老殿'],
    ['huayi-gate', '毒瘴山門'], ['huayi-poison-garden', '毒聖藥圃'], ['huayi-main-hall', '化意門大殿'],
    ['huayi-weiwuya-cliff', '化意閉關崖'],
    ['modao-alliance-altar', '魔道六宗會盟台'], ['modao-dark-market', '黑煞暗市'],
  ],
  'w-renjie-zhengdao': [
    ['taiyi-gate', '太真山門'], ['taiyi-sword-court', '赤陽劍坪'], ['taiyi-main-hall', '太真門正陽殿'],
    ['taiyi-sun-terrace', '純陽金台'], ['taiyi-zhiyang-chamber', '至陽靜室'],
    ['tiandao-gate', '萬法山門'], ['tiandao-drill-ground', '正道演武場'], ['tiandao-main-hall', '天道盟萬法殿'],
    ['tiandao-scripture-tower', '萬法藏經樓'], ['tiandao-elder-hall', '萬法總壇'],
    ['tiannan-market', '天南坊市'], ['huanglong-trade-plaza', '黃龍山交易會廣場'], ['huanglong-spirit-valley', '黃龍靈脈谷'],
    ['zhengmo-border-pass', '正魔邊界古關'], ['tiannan-teleport-array', '天南傳送大陣'], ['mulan-frontline-camp', '天南邊境斥候營'],
  ],
  'w-renjie-zhuimo': [
    ['zhuimo-valley-gate', '墜魔谷谷口'], ['zhuimo-lingzhu-tree', '靈燭果古樹'], ['liumei-demon-pond', '柳眉魔變池'],
    ['zhuimo-ice-vein', '北極元晶冰脈'], ['zhuimo-magnetic-vein', '磁光獸脈'], ['zhuimo-hao-yin-glacier', '昊陰冰川'],
    ['zhuimo-abyss-mine', '墜魔谷深礦'], ['zhuimo-spirit-eye-spring', '靈眼之泉'], ['zhuimo-space-rift', '空間裂縫'],
    ['zhuimo-ancient-demon-altar', '古魔封印壇'], ['zhuimo-ancient-market', '墜魔谷古市'], ['zhuimo-bone-forest', '枯骨妖林'],
    ['zhuimo-blood-marsh', '血煞泥沼'], ['zhuimo-seal-stele', '鎮魔石碑'],
  ],
  'w-renjie-mulan': [
    ['mulan-border-fort', '邊境要塞'], ['shengqin-altar', '聖禽祭壇'], ['le-shangshi-tent', '樂上師聖女帳'],
    ['zhong-shenshi-camp', '仲神師大帳'], ['zhu-shenshi-camp', '祝神師大帳'], ['bi-shenshi-camp', '畢神師大帳'],
    ['mulan-secret-cave', '草原秘窟'], ['tianzhong-secret-chamber', '田鍾神師秘窟'], ['mulan-grass-sea', '慕蘭草原'],
    ['dayan-puppet-workshop', '大衍傀儡工坊'], ['mulan-battle-line-1', '慕蘭大戰西線'], ['mulan-battle-line-2', '慕蘭大戰中線'],
    ['mulan-battle-line-3', '慕蘭大戰東線'], ['meining-camp', '梅凝營帳'], ['songyu-scout-post', '宋玉斥候哨'],
    ['mulan-holy-pool', '聖禽血池'], ['tutu-prairie-camp', '突兀草原行帳'], ['mulan-outer-altar', '慕蘭外壇'],
  ],
  'w-renjie-neixinghai': [
    ['tianxing-city-gate', '天星城門'], ['tianxing-holy-mountain', '天星聖山'], ['tianxing-sacred-vault', '聖山秘庫'],
    ['tianxing-lingyuling-hall', '凌玉靈別苑'], ['tianxing-star-palace', '天星宮主殿'], ['tianxing-left-guard-hall', '左護法堂'],
    ['tianxing-right-guard-hall', '右護法堂'], ['tianxing-market', '天星坊市'],
    ['miaoyin-main-hall', '妙音門主殿'], ['miaoyin-ziling-pavilion', '紫靈琴閣'], ['miaoyin-wensiyue-room', '文思月靜室'],
    ['kuixing-island', '魁星島'], ['kuixing-yuanyao-cave', '元瑤洞府'], ['biling-island', '碧靈島'],
    ['biling-yanli-pavilion', '妍麗水榭'], ['nixing-altar', '逆星盟總壇'], ['xinggong-battle-sea', '星宮大戰海域'],
    ['xinggong-teleport-array', '星宮傳送陣'],
  ],
  'w-renjie-waixinghai': [
    ['waixing-auction-dock', '外星海拍賣碼頭'], ['jiyin-island', '極陰島'], ['jiyin-prison-chamber', '玄骨囚牢秘室'],
    ['wanfa-island', '萬法島'], ['qingyang-gate', '青陽門'], ['liefeng-island', '裂風妖島'],
    ['fengxi-den', '風希洞府'], ['jinjiao-cave', '金蛟王秘窟'], ['huojiao-volcano', '赤炎火山島'],
    ['xutian-entrance', '虛天殿入口'], ['xutian-ice-fire-road', '冰火道'], ['xutian-ghost-mist-corridor', '鬼霧迷廊'],
    ['xutian-pull-dais', '拉鼎高台'], ['xutian-inner-hall', '虛天內殿'], ['waixing-deep-channel', '外星海深水航道'],
    ['waixing-beast-reef', '妖獸礁區'],
  ],
  'w-renjie-dajin': [
    ['dajin-capital', '大晉皇都'], ['dajin-teahouse', '向之禮茶肆'], ['qianzhu-mountain', '千竹山'],
    ['dayan-remnant-hall', '大衍神君殘魂殿'], ['qianzhu-puppet-workshop', '千竹傀儡工坊'], ['yinluo-main-hall', '陰羅宗大殿'],
    ['yinluo-corpse-chamber', '陰羅煉屍室'], ['tianmo-main-hall', '天魔宗主殿'], ['tianmo-blood-altar', '天魔血壇'],
    ['baiguoer-old-hut', '白果兒舊居'], ['wanyao-valley', '萬妖谷'], ['feng-laoguai-pavilion', '風老怪隱世軒'],
    ['dajin-market', '大晉坊市'], ['dajin-arena', '大晉鬥法台'], ['qianzhu-bamboo-sea', '千竹竹海'],
    ['yinluo-underground-gate', '陰羅地宮門'], ['tianmo-demon-domain', '化神魔域'], ['dajin-sword-hall', '大晉劍閣'],
    ['dajin-black-market', '大晉黑市'], ['dajin-talisman-street', '符籙街'], ['dajin-pill-pavilion', '丹藥閣'],
    ['dajin-sea-dock', '大晉東海渡口'], ['dajin-imperial-palace', '大晉皇宮'], ['dajin-zhenguo-tower', '大晉鎮國塔'],
    ['kunwu-foot-hall', '昆吾山前殿'], ['dajin-south-border', '大晉南疆邊關'],
  ],
  'w-renjie-beiji': [
    ['xiaoji-palace-gate', '小極宮宮門'], ['xiaoji-hanli-dais', '寒驪台'], ['xiaoji-xuling-hall', '虛靈殿'],
    ['xiaoji-ice-pavilion', '冰閣'], ['xiaoji-frost-pool', '虛天寒潭'], ['xiaoji-sixwing-ice-cave', '六翼霜蚣冰穴'],
    ['xiaoji-baiyaoyi-hall', '白瑤怡別院'], ['xiaoji-beiji-icefield', '北極冰原'], ['baiguoer-hermit-valley', '白果兒隱居谷'],
    ['beiji-beast-plain', '極北妖獸原'], ['beiji-ice-sea-altar', '冰海寒壇'], ['xutian-outpost', '虛天殿前哨'],
  ],
  'w-renjie-kunwu': [
    ['kunwu-entrance', '昆吾山入口'], ['kunwu-silverwing-stone-forest', '銀翅夜叉石林'], ['kunwu-zhuling-hall', '鑄靈堂'],
    ['kunwu-zhenmo-tower-1', '鎮魔塔一層'], ['kunwu-zhenmo-tower-2', '鎮魔塔二層'], ['kunwu-zhenmo-tower-3', '鎮魔塔三層'],
    ['kunwu-zhenmo-altar', '鎮魔塔底祭壇'], ['kunwu-spirit-garden', '古藥園'], ['yinming-soul-gate', '陰冥之地入口'],
    ['wubian-sea-dock', '無邊海渡口'], ['kunwu-underground-palace', '昆吾地宮'], ['yinming-ghost-river', '陰冥魂河'],
    ['space-node-storm-eye', '空間節點暴風眼'], ['ascension-rift', '飛昇靈界裂隙'], ['qixuan-bridge', '跨界虹橋'],
    ['kunwu-array-gate', '昆吾陣門'],
  ],
  'w-renjie-wubianhai': [
    ['wubian-mist-channel', '無邊海迷霧航道'], ['wubian-ferry-dock', '無邊海渡船碼頭'], ['wubian-island', '無邊海孤島'],
    ['wubian-storm-eye-array', '暴風眼古傳送陣'], ['wubian-tide-cave', '無邊海潮穴'], ['yinming-beast-valley', '陰冥獸谷'],
    ['yinming-ghost-mist-rift', '鬼霧裂口'], ['yinming-ferry', '陰冥渡船'], ['yinming-altar', '陰冥祭台'],
    ['yinming-bone-waste', '陰冥骨原'],
  ],
});

// 人界擴容顯式接鄰房（沿用 gridLayout 的板塊：極北 4 房、無邊海 4 房）；座標已對齊 v130 互斥座標帶。
const ROOM_ADDITIONS = Object.freeze({
  'w-renjie-beiji': [
    { id: 'xiaoji-hanli-spire', name: '小極宮玄冰塔', x: -4, y: 26, link: 'xiaoji-palace-gate' },
    { id: 'xiaoji-jade-spring', name: '冰閣靈乳泉', x: 1, y: 26, link: 'xiaoji-ice-pavilion' },
    { id: 'beiji-aurora-glacier', name: '極光寒冰川', x: 1, y: 25, link: 'xiaoji-beiji-icefield' },
    { id: 'xutian-seal-altar', name: '虛天封禁台', x: -2, y: 23, link: 'xutian-outpost' },
  ],
  'w-renjie-wubianhai': [
    { id: 'wubian-reef-beacon', name: '迷霧礁石燈塔', x: 12, y: 1, link: 'wubian-mist-channel' },
    { id: 'wubian-whirlpool-abyss', name: '暴風眼旋渦深淵', x: 17, y: 1, link: 'wubian-storm-eye-array' },
    { id: 'yinming-ghost-dock', name: '陰冥鬼渡口', x: 17, y: 0, link: 'yinming-ferry' },
    { id: 'yinming-soul-tomb', name: '陰冥聚魂塚', x: 14, y: -1, link: 'yinming-altar' },
  ],
});

// 各板塊 2D 羅盤網格寬度（僅 gridLayout 板塊使用；顯式布局板塊見 ROOM_LAYOUTS）。
// center 取互斥座標帶內的實際中心，杜絕單軸橫向排布與跨區重疊。
const GRID = Object.freeze({
  'w-renjie-jingzhou': 5, 'w-renjie-zhuimo': 4, 'w-renjie-mulan': 5,
  'w-renjie-neixinghai': 5, 'w-renjie-dajin': 5, 'w-renjie-beiji': 4,
  'w-renjie-kunwu': 4, 'w-renjie-wubianhai': 4,
});

// v130 顯式 2D 布局：rows 由北（y0）至南逐列、每列由西（x0）至東；相鄰格自動生成互逆 exits。
// 天南三區（tiannan 18／modao 22／zhengdao 16）、越國 26（+8 官道緩衝）、外星海 16（+2 深水航道）。
const ROOM_LAYOUTS = Object.freeze({
  'w-renjie-tiannan': {
    x0: -1, y0: 7,
    rows: [
      [null, 'luoyun-gate', null, null],
      [null, 'luoyun-main-hall', 'luoyun-pill-pavilion', null],
      [null, 'luoyun-mupeiling-spring', 'luoyun-bailing-peak', null],
      [null, 'yunmeng-ancient-road', 'jiu-guo-post', null],
      [null, 'yunmeng-market', 'gujian-gate', 'gujian-main-hall'],
      ['yunmeng-isle', 'yunmeng-marsh', 'gujian-sword-ridge', 'gujian-elder-peak'],
      [null, 'baishou-gate', 'baishou-forge-pavilion', null],
      [null, 'baishou-puppet-yard', 'liehuo-danqi-hall', null],
    ],
  },
  'w-renjie-modao': {
    x0: -10, y0: 7,
    rows: [
      ['guiling-main-hall', 'guiling-abyss', null, 'hehuan-inner-sanctum', 'hehuan-secret-hall'],
      ['guiling-blood-pool', 'guiling-gate', 'modao-alliance-altar', 'hehuan-gate', 'hehuan-garden'],
      ['moyan-altar', 'moyan-pass', 'modao-dark-market', 'yuling-gate', 'yuling-insect-valley'],
      ['moyan-fire-cave', 'moyan-liuyin-cave', null, 'yuling-elder-hall', 'yuling-main-hall'],
      [null, null, null, 'huayi-gate', 'huayi-poison-garden'],
      [null, null, null, 'huayi-weiwuya-cliff', 'huayi-main-hall'],
    ],
  },
  'w-renjie-zhengdao': {
    x0: -12, y0: -3,
    rows: [
      [null, null, 'tiandao-gate', 'tiandao-drill-ground', 'tiandao-main-hall', 'tiandao-scripture-tower', null, null, null],
      [null, 'zhengmo-border-pass', 'huanglong-spirit-valley', 'huanglong-trade-plaza', 'tiannan-market', 'tiandao-elder-hall', 'taiyi-gate', 'taiyi-sword-court', null],
      ['mulan-frontline-camp', 'tiannan-teleport-array', null, null, null, null, null, 'taiyi-main-hall', 'taiyi-sun-terrace'],
      [null, null, null, null, null, null, null, null, 'taiyi-zhiyang-chamber'],
    ],
  },
  'w-renjie-yueguo': {
    x0: -2, y0: -4,
    rows: [
      ['huangfeng-outer-road', 'hongfu-cave', null, null, 'yanyue-nangong-hall', 'yanyue-qiongguai-tower', null],
      ['linghu-cliff', 'yuelu-hall', 'huangfeng-gate', 'yanyue-outer-court', 'yanyue-moon-pavilion', 'yanyue-main-hall', 'yanyue-array-court'],
      [null, 'huangfeng-sword-pavilion', 'huangfeng-herb-garden', null, null, null, null],
      [null, 'xuese-outer-barrier', 'xinruyin-cottage', 'lingshou-ancient-forest', 'lingshou-main-hall', 'lingshou-beast-yard', null],
      ['xuese-qiaoqian-glade', 'xuese-entrance', null, null, null, 'lingshou-beast-gate', null],
      [null, 'xuese-underground-river', null, null, 'fujia-grain-road', 'fujia-outer-village', null],
      [null, null, null, null, 'fujia-ancestral-hall', 'fujia-manor-gate', null],
    ],
  },
  'w-renjie-waixinghai': {
    x0: 22, y0: -12,
    rows: [
      ['jiyin-island', 'waixing-deep-channel', 'waixing-beast-reef', 'liefeng-island', null, null],
      ['jiyin-prison-chamber', 'waixing-auction-dock', null, 'fengxi-den', 'wanfa-island', 'jinjiao-cave'],
      [null, 'xutian-entrance', null, null, 'qingyang-gate', 'huojiao-volcano'],
      [null, 'xutian-ice-fire-road', 'xutian-ghost-mist-corridor', null, null, null],
      [null, null, 'xutian-pull-dais', 'xutian-inner-hall', null, null],
    ],
  },
});

// v130 跨區傳送陣拓撲網（19 對＝38 座，雙向對稱）：
// jingzhou↔yueguo↔tiannan↔modao／zhengdao／zhuimo；zhengdao↔mulan；modao↔kunwu↔dajin↔beiji；
// tiannan／yueguo↔wubianhai↔neixinghai↔waixinghai（另保留既有越國↔內星海、大晉↔內星海／慕蘭／無邊海）。
const PORTAL_LINKS = Object.freeze([
  // 天南核心動線
  ['w-renjie-jingzhou/tainan-gate', 'w-renjie-yueguo/huangfeng-gate'],
  ['w-renjie-yueguo/huangfeng-outer-road', 'w-renjie-tiannan/yunmeng-ancient-road'],
  ['w-renjie-tiannan/jiu-guo-post', 'w-renjie-modao/modao-alliance-altar'],
  ['w-renjie-tiannan/yunmeng-market', 'w-renjie-zhengdao/tiannan-market'],
  ['w-renjie-tiannan/jiu-guo-post', 'w-renjie-zhuimo/zhuimo-valley-gate'],
  // 正道盟 ↔ 慕蘭
  ['w-renjie-zhengdao/mulan-frontline-camp', 'w-renjie-mulan/mulan-border-fort'],
  // 魔道 ↔ 昆吾 ↔ 大晉 ↔ 極北
  ['w-renjie-modao/modao-alliance-altar', 'w-renjie-kunwu/kunwu-entrance'],
  ['w-renjie-dajin/qianzhu-mountain', 'w-renjie-kunwu/kunwu-entrance'],
  ['w-renjie-beiji/xiaoji-palace-gate', 'w-renjie-kunwu/kunwu-entrance'],
  ['w-renjie-dajin/dajin-capital', 'w-renjie-beiji/xiaoji-palace-gate'],
  // 大晉 ↔ 內星海／慕蘭／無邊海
  ['w-renjie-dajin/dajin-capital', 'w-renjie-neixinghai/tianxing-city-gate'],
  ['w-renjie-mulan/tutu-prairie-camp', 'w-renjie-dajin/dajin-south-border'],
  ['w-renjie-wubianhai/wubian-mist-channel', 'w-renjie-dajin/dajin-sea-dock'],
  ['w-renjie-wubianhai/wubian-mist-channel', 'w-renjie-kunwu/wubian-sea-dock'],
  // 跨海動線：天南／越國 ↔ 無邊海 ↔ 內星海 ↔ 外星海
  ['w-renjie-tiannan/yunmeng-isle', 'w-renjie-wubianhai/wubian-mist-channel'],
  ['w-renjie-yueguo/fujia-manor-gate', 'w-renjie-wubianhai/wubian-ferry-dock'],
  ['w-renjie-wubianhai/wubian-storm-eye-array', 'w-renjie-neixinghai/tianxing-city-gate'],
  ['w-renjie-neixinghai/xinggong-teleport-array', 'w-renjie-waixinghai/waixing-auction-dock'],
  // 既有越國傳送驛站 ↔ 內星海
  ['w-renjie-jingzhou/yueguo-post', 'w-renjie-neixinghai/tianxing-city-gate'],
]);

const EXTRA_EXITS = Object.freeze([
  ['w-renjie-yueguo', 'xuese-qiaoqian-glade', 'xuese-underground-river', 'down'],
  ['w-renjie-zhuimo', 'zhuimo-lingzhu-tree', 'zhuimo-abyss-mine', 'down'],
  ['w-renjie-kunwu', 'kunwu-zhenmo-tower-1', 'kunwu-zhenmo-tower-2', 'down'],
  ['w-renjie-kunwu', 'kunwu-zhenmo-tower-2', 'kunwu-zhenmo-tower-3', 'down'],
  ['w-renjie-kunwu', 'kunwu-zhenmo-tower-3', 'kunwu-zhenmo-altar', 'down'],
  ['w-renjie-kunwu', 'kunwu-entrance', 'kunwu-underground-palace', 'down'],
  ['w-renjie-waixinghai', 'xutian-entrance', 'xutian-inner-hall', 'down'],
]);

// 舊 full id → 新 full id（搬房／改名）；由 installRenjieWorld 寫入 w.roomAliases。
const ROOM_MOVES = Object.freeze([
  // 墜魔谷 7 房自 v124 暫駐的 w-renjie-tiannan 遷入 w-renjie-zhuimo（原始 w-renjie-beiji 舊路徑一併指向 zhuimo）。
  ['w-renjie-zhuimo', ['zhuimo-valley-gate', 'zhuimo-lingzhu-tree', 'liumei-demon-pond', 'zhuimo-ice-vein', 'zhuimo-magnetic-vein', 'zhuimo-hao-yin-glacier', 'zhuimo-abyss-mine'], ['w-renjie-tiannan', 'w-renjie-beiji']],
  // v130 天南一拆三：魔道六宗 5 房自 tiannan 遷入 w-renjie-modao（含原始 beiji 歷史路徑）。
  ['w-renjie-modao', ['hehuan-secret-hall', 'guiling-main-hall', 'moyan-fire-cave', 'yuling-main-hall', 'huayi-main-hall'], ['w-renjie-tiannan']],
  ['w-renjie-modao', ['hehuan-secret-hall', 'guiling-main-hall', 'moyan-fire-cave', 'yuling-main-hall'], ['w-renjie-beiji']],
  // v130 天南一拆三：正道盟兩派主殿與天南坊市自 tiannan 遷入 w-renjie-zhengdao。
  ['w-renjie-zhengdao', ['taiyi-main-hall', 'tiandao-main-hall', 'tiannan-market'], ['w-renjie-tiannan']],
  // 落雲宗 3 房自 beiji 回歸 tiannan（v126 歷史路徑仍有效）。
  ['w-renjie-tiannan', ['luoyun-main-hall', 'luoyun-mupeiling-spring', 'luoyun-bailing-peak'], ['w-renjie-beiji']],
]);
const ROOM_RENAMES = Object.freeze([
  ['w-renjie-jingzhou/tainan-council-market', 'w-renjie-jingzhou/tainan-market'],
  ['w-renjie-dajin/jinjiao-king-palace', 'w-renjie-dajin/dajin-sea-dock'],
  ['w-renjie-kunwu/kunwu-fire-cave', 'w-renjie-kunwu/yinming-soul-gate'],
  ['w-renjie-kunwu/kunwu-ancient-bridge', 'w-renjie-kunwu/wubian-sea-dock'],
  ['w-renjie-kunwu/kunwu-sword-tomb', 'w-renjie-kunwu/yinming-ghost-river'],
]);
export const RENJIE_ROOM_ALIASES = Object.freeze(Object.fromEntries([
  ...ROOM_MOVES.flatMap(([toZone, ids, fromZones]) => ids.flatMap((rid) => fromZones.map((fz) => [`${fz}/${rid}`, `${toZone}/${rid}`]))),
  ...ROOM_RENAMES,
]));

const REV = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' };
const DIRS = [[0, -1, 'north'], [0, 1, 'south'], [-1, 0, 'west'], [1, 0, 'east']];

function dirBetween(a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  for (const [ddx, ddy, name] of DIRS) if (ddx === dx && ddy === dy) return name;
  return null;
}

function gridLayout(ids, w, [cx, cy] = [0, 0]) {
  const n = ids.length;
  const rows = Math.max(1, Math.ceil(n / w));
  const x0 = cx - Math.floor(w / 2), y0 = cy + Math.floor(rows / 2);
  const coords = {};
  const edges = [];
  if (rows < 4 && n >= 4) {
    // v126 小屋板塊（10–12 房）：固定 4 行、首兩行鋪滿 w 欄，確保 x/y 各展開 ≥4 且板塊內 exits 全連通。
    const R = 4;
    const widths = Array.from({ length: R }, () => 1);
    let left = n - R;
    for (let r = 0; r < R && left > 0; r++) {
      const add = Math.min(w - 1, left);
      widths[r] += add; left -= add;
    }
    const y0b = cy + Math.floor(R / 2);
    const grid = [];
    let i = 0;
    for (let r = 0; r < R; r++) {
      const row = [];
      for (let c = 0; c < widths[r]; c++) {
        const id = ids[i++];
        coords[id] = [x0 + c, y0b - r];
        row.push(id);
      }
      grid.push(row);
    }
    for (let r = 0; r < R; r++) {
      for (let c = 1; c < grid[r].length; c++) edges.push([grid[r][c - 1], grid[r][c]]);
    }
    for (let r = 1; r < R; r++) {
      const lim = Math.min(grid[r].length, grid[r - 1].length);
      for (let c = 0; c < lim; c++) edges.push([grid[r - 1][c], grid[r][c]]);
    }
    return { coords, edges };
  }
  ids.forEach((id, i) => { coords[id] = [x0 + (i % w), y0 - Math.floor(i / w)]; });
  ids.forEach((id, i) => {
    if (i === 0) return;
    const col = i % w;
    edges.push([col > 0 ? ids[i - 1] : ids[i - w], id]);
  });
  // v122 十字街區：補上縱向（北）鄰接，板塊成為真正的 2D 羅盤網格而非單行走廊。
  ids.forEach((id, i) => {
    if (i < w || i % w === 0) return;
    edges.push([ids[i - w], id]);
  });
  return { coords, edges };
}

function flagsFor(rid, name) {
  const safe = /城|客棧|坊市|集市|店|樓|殿|宮|堂|廳|閣|居|院|密室|靜室|洞府|別院|營帳|總壇|秘庫|驛站|茶肆|錢莊|藥園|竹海/.test(name);
  // v124 P1 靈氣屬性：人界＝凡人界（mortal_thin），非靈界級 spirit_rich。
  const flags = ['mortal_thin', 'renjie'];
  if (safe) flags.push('safe', 'city');
  else flags.push('outdoor');
  if (/客棧|茶肆|大殿|主殿|主城/.test(name)) flags.push('inn');
  if (/坊市|集市|樓|拍賣行|黑市|當鋪|藥鋪|丹藥閣/.test(name)) flags.push('shop');
  if (/禁地|秘窟|秘室|地宮|塔|祭壇|深礦|冰川|副本|裂谷|漩渦|祭台|墓|石林|裂隙/.test(name)) flags.push('boss-room');
  return [...new Set(flags)];
}

function womanBase(name) {
  return String(name || '').replace(/（.*?）/g, '').replace(/\(.*?\)/g, '').trim();
}

function parseRole(text) {
  const m = String(text || '').match(/([\u4e00-\u9fa5]{2,10})\s*L(\d{2,4})/);
  if (!m) return null;
  let name = m[1];
  for (const prefix of ['現任', '代理', '前任', '太上長老', '副掌門', '副宗主', '副門主', '副盟主', '大長老', '二把手', '掌門', '門主', '宗主', '盟主', '神手谷', '結丹師叔', '劍閣長老', '核心長老', '核心女修', '執法長老', '監察使', '少門主', '煉屍長老', '傀儡長老', '冰閣長老', '大弟子', '二長老', '護法', '右使', '聖女', '長老', '毒蛟', '家主']) {
    if (name.startsWith(prefix) && name.length > prefix.length + 1) name = name.slice(prefix.length);
  }
  return { name, level: Number(m[2]) };
}

function rolePieces(text) {
  return String(text || '').split(/[；;、,，]/).map((x) => x.trim()).filter(Boolean);
}

const WOMAN_NAMES = new Set(RENJIE_WOMEN.map((w) => womanBase(w.name)));

const SECT_HOME = Object.freeze({
  'rj-huangfeng': ['w-renjie-yueguo', 'yuelu-hall'],
  'rj-yanyue': ['w-renjie-yueguo', 'yanyue-main-hall'],
  'rj-lingshou': ['w-renjie-yueguo', 'lingshou-main-hall'],
  'rj-luoyun': ['w-renjie-tiannan', 'luoyun-main-hall'],
  'rj-huayi': ['w-renjie-modao', 'huayi-main-hall'],
  'rj-gujian': ['w-renjie-tiannan', 'gujian-main-hall'],
  'rj-hehuan': ['w-renjie-modao', 'hehuan-secret-hall'],
  'rj-guiling': ['w-renjie-modao', 'guiling-main-hall'],
  'rj-moyan': ['w-renjie-modao', 'moyan-fire-cave'],
  'rj-yuling': ['w-renjie-modao', 'yuling-main-hall'],
  'rj-taizhen': ['w-renjie-zhengdao', 'taiyi-main-hall'],
  'rj-taiyi-mortal': ['w-renjie-dajin', 'dajin-sword-hall'],
  'rj-tiandao': ['w-renjie-zhengdao', 'tiandao-main-hall'],
  'rj-baishou': ['w-renjie-tiannan', 'liehuo-danqi-hall'],
  'rj-tianxing': ['w-renjie-neixinghai', 'tianxing-star-palace'],
  'rj-nixing': ['w-renjie-neixinghai', 'nixing-altar'],
  'rj-miaoyin': ['w-renjie-neixinghai', 'miaoyin-main-hall'],
  'rj-yinluo': ['w-renjie-dajin', 'yinluo-main-hall'],
  'rj-xiaoji': ['w-renjie-beiji', 'xiaoji-hanli-dais'],
  'rj-dayan': ['w-renjie-dajin', 'dayan-remnant-hall'],
  'rj-dajin-tianmo': ['w-renjie-dajin', 'tianmo-main-hall'],
  'rj-qixuan': ['w-renjie-jingzhou', 'qixuan-outer-court'],
  'rj-mulan': ['w-renjie-mulan', 'zhong-shenshi-camp'],
  'rj-jiyin': ['w-renjie-waixinghai', 'jiyin-island'],
  'rj-liefeng': ['w-renjie-waixinghai', 'liefeng-island'],
  'rj-fujia': ['w-renjie-yueguo', 'fujia-manor-gate'],
});
export const RENJIE_SECT_HOMES = SECT_HOME;

// v133：把人界 26 派接入標準 sect 系統（FAMILIES 由 sect daemon／bai／師門任務共用）。
const SECT_FAMILY_DEFS = {};
for (const s of RENJIE_SECTS) {
  SECT_FAMILY_DEFS[s.id] = Object.freeze({
    name: s.name, world: '凡人修仙・人界篇',
    home: `${SECT_HOME[s.id][0]}/${SECT_HOME[s.id][1]}`,
    force: RENJIE_SECT_FORCE[s.id],
    ranks: [`${s.name}記名弟子`, `${s.name}外門弟子`, `${s.name}內門弟子`, `${s.name}真傳弟子`, `${s.name}長老`, `${s.name}掌門`],
    roots: ['不限'], feature: `${s.region}：${s.arts.join('、')}`,
    desc: `${s.name}（${s.region}）：掌門 ${s.leader}，副手 ${s.deputy}；絕學 ${s.arts.join('、')}。`,
    sect: true, plane: 'renjie',
  });
}
export const RENJIE_SECT_FAMILIES = Object.freeze(SECT_FAMILY_DEFS);

function primaryCatOfArt(artId) {
  return RENJIE_ARTS[artId]?.cats?.[0] || null;
}

// 師承階梯：直接依據每門 special 技能的 cats[0] 注入對應基本功（零正則猜測，零斷檔）。
function masterFor(sect, level, rank = 1, extraTeaches = null) {
  const forceArt = RENJIE_SECT_FORCE[sect.id];
  const entryArt = RENJIE_SECT_ENTRY[sect.id];
  const ultimateArt = RENJIE_SECT_ULTIMATE[sect.id];
  const forceLim = rank === 2 ? 1110 : Math.min(Math.max(180, level), 600);
  const teaches = { force: forceLim, dodge: rank === 2 ? 1110 : level, parry: rank === 2 ? 1110 : level };
  if (forceArt && RENJIE_ARTS[forceArt]) teaches[forceArt] = forceLim;
  if (rank === 2) {
    if (ultimateArt && RENJIE_ARTS[ultimateArt]) teaches[ultimateArt] = 1110;
    if (sect.id === 'rj-liefeng' && RENJIE_ARTS['rj-jifeng-jiubian']) teaches['rj-jifeng-jiubian'] = 1110;
    for (const sk of (RENJIE_SECT_ARTS[sect.id] || [])) {
      if (RENJIE_ARTS[sk] && !teaches[sk]) teaches[sk] = 1110;
    }
  } else {
    if (entryArt && RENJIE_ARTS[entryArt]) teaches[entryArt] = level;
    for (const sk of (RENJIE_SECT_ARTS[sect.id] || [])) {
      if (RENJIE_ARTS[sk]?.cats?.[0] === 'dodge' && !teaches[sk]) teaches[sk] = level;
    }
  }
  for (const sk of (extraTeaches || [])) {
    if (RENJIE_ARTS[sk]) teaches[sk] = rank === 2 ? 1110 : Math.max(teaches[sk] || 0, level);
  }
  // 確保每一門 special 教授技能的主分類基本功上限 >= 該技能上限。
  for (const [sk, cap] of Object.entries({ ...teaches })) {
    const def = RENJIE_ARTS[sk];
    if (def?.type !== 'special') continue;
    const pc = def.cats?.[0];
    if (pc && (teaches[pc] || 0) < cap) teaches[pc] = cap;
  }
  return {
    family: sect.id, rank,
    ...(rank === 2 ? { minContrib: 20, minExp: 5000 } : {}),
    public: false, teaches,
  };
}

const EXTRA_NPCS = Object.freeze([
  { zone: 'w-renjie-beiji', room: 'xiaoji-xuling-hall', key: 'bai-mengxin', name: '白夢馨', level: 810, title: '小極宮元嬰長老', drops: ['renjie/fengli-bingyan'], flags: ['boss'] },
  { zone: 'w-renjie-beiji', room: 'xiaoji-xuling-hall', key: 'ouyang-zhanglao', name: '歐陽長老', level: 805, title: '小極宮元嬰長老', drops: ['renjie/heishui-bingyan'], flags: ['boss'] },
  { zone: 'w-renjie-beiji', room: 'xiaoji-xuling-hall', key: 'long-furen', name: '龍夫人', level: 795, title: '柳翠派長老', drops: ['renjie/xuanyu-hanyan', 'renjie/wannian-xuanyu'], flags: ['boss'] },
  { zone: 'w-renjie-beiji', room: 'xiaoji-xuling-hall', key: 'mojiu', name: '摩鳩', level: 820, title: '散修大能', drops: ['renjie/yinsha-hanyan', 'renjie/miejianzhu'], flags: ['boss'] },
  { zone: 'w-renjie-zhuimo', room: 'zhuimo-hao-yin-glacier', key: 'haoyin-guard', name: '冰川寒魄獸', level: 900, title: '昊陰守護妖獸', drops: ['renjie/haoyin-zhishi'], flags: ['boss', 'animal'] },
  { zone: 'w-renjie-waixinghai', room: 'jinjiao-cave', key: 'jinjiaowang', name: '金蛟王', level: 910, title: '十級化形妖王', drops: ['renjie/jinjiaowang-dan'], flags: ['boss', 'animal'] },
  { zone: 'w-renjie-waixinghai', room: 'huojiao-volcano', key: 'huojiaowang', name: '火蛟王', level: 900, title: '赤炎火山島妖王', drops: ['renjie/huojiao-dan'], flags: ['boss', 'animal'] },
  { zone: 'w-renjie-waixinghai', room: 'xutian-pull-dais', key: 'xutian-ghost', name: '虛天殿古魔殘魂', level: 860, title: '虛天殿守殿殘魂', drops: ['renjie/xutian-ding', 'renjie/qianlan-bingyan'], flags: ['boss'] },
  { zone: 'w-renjie-waixinghai', room: 'jiyin-island', key: 'xuan-gu', name: '玄骨上人', level: 790, title: '極陰島煉屍老祖', drops: ['renjie/xuanyin-lianji-juan', 'renjie/shayao-dan', 'renjie/xuanyin-guihuo'], flags: ['boss'] },
  { zone: 'w-renjie-dajin', room: 'dajin-teahouse', key: 'xiang-zhili', name: '向之禮', level: 1050, title: '化神中期散修', flags: ['boss'], ask: { 空間節點: '昆吾山鎮魔塔底封印著元剎分魂，欲飛昇靈界須先鎮壓此魔，再循空間節點而去。' } },
  { zone: 'w-renjie-dajin', room: 'wanyao-valley', key: 'che-laoyao', name: '車老妖', level: 1010, title: '萬妖谷化神老祖', flags: ['boss'] },
  { zone: 'w-renjie-dajin', room: 'feng-laoguai-pavilion', key: 'feng-laoguai', name: '風老怪', level: 1020, title: '隱世化神老怪', flags: ['boss'] },
  { zone: 'w-renjie-kunwu', room: 'kunwu-silverwing-stone-forest', key: 'yinchi-yecha', name: '銀翅夜叉', level: 915, title: '昆吾山煉屍妖王', drops: ['renjie/shayao-dan'], flags: ['boss'] },
  { zone: 'w-renjie-kunwu', room: 'kunwu-zhenmo-altar', key: 'yuancha-fenhun', name: '元剎聖祖分魂', level: 1080, title: '昆吾山鎮魔塔底最終 Boss', drops: ['renjie/baling-chi', 'renjie/qianlan-bingyan'], flags: ['boss'] },
]);

// v127：原 14 間空房（10 間從無駐點＋4 間因掌門／副手重名佔位而缺生怪）補齊駐點 NPC。
// 全為新名（不與既有 NPC／64 派模擬玩家名稱重複或互含），具備合理等級、中文 desc、drops、技能與 abilities。
const V127_NPCS = Object.freeze([
  // 荊州／越國 5 房
  { zone: 'w-renjie-jingzhou', room: 'shenshou-chamber', key: 'v127-shenshou-herb-boy', name: '神手谷藥童', level: 36, title: '神手谷藥童', flags: ['guide'], drops: ['renjie/liaoshang-dan', 'renjie/huangzhi-fulu'], desc: '神手谷密室中看守藥爐的藥童，腰繫藥囊、手執蒲扇，熟知墨居仁留下的藥理與丹方，見外人闖入密室便高聲喝問。' },
  { zone: 'w-renjie-jingzhou', room: 'yueguo-post', key: 'v127-yueguo-post-runner', name: '越國驛卒', level: 48, title: '越國傳送驛站驛卒', drops: ['renjie/huangzhi-fulu', 'common/neili-pill'], desc: '越國傳送驛站的驛卒，一身舊皂衣、腰懸傳驛木牌，奔走七派信令；盤查往來修士身分，動起手來拳腳也頗扎實。' },
  { zone: 'w-renjie-yueguo', room: 'hongfu-cave', key: 'v127-hongfu-maid', name: '紅拂門下侍女', level: 300, gender: 'female', title: '黃楓谷紅拂門下侍女', drops: ['renjie/canjian-qingyuan', 'renjie/huiling-dan'], desc: '侍奉紅拂女修的門下侍女，素衣執劍、神色沉靜，替主人看守洞府藥材與劍訣殘頁，奉令考校來客時出手毫不留情。' },
  { zone: 'w-renjie-yueguo', room: 'linghu-cliff', key: 'v127-linghu-sword-attendant', name: '令狐護法劍侍', level: 480, title: '令狐老祖崖護法劍侍', drops: ['renjie/canjian-qingyuan', 'renjie/qingfeng-sword'], desc: '追隨令狐老祖隱於崖上的護法劍侍，青衫負劍、劍意凝而不發，對擅登老祖崖者先出劍後問話，一劍快過一劍。' },
  { zone: 'w-renjie-yueguo', room: 'yanyue-qiongguai-tower', key: 'v127-yanyue-tower-patrol', name: '掩月宗巡樓女修', level: 440, gender: 'female', title: '掩月宗穹老怪塔巡樓女修', drops: ['renjie/huiling-dan', 'renjie/juling-san'], desc: '在穹老怪塔上巡樓值守的掩月宗女修，月白宮裝、袖藏素女迴環劍光，逐層巡查塔中禁制，遇闖塔者立即鳴鈴示警並出手攔阻。' },
  // 天南／慕蘭 6 房
  { zone: 'w-renjie-tiannan', room: 'jiu-guo-post', key: 'v127-jiuguo-post-clerk', name: '九國盟傳訊執事', level: 360, title: '九國盟傳驛傳訊執事', flags: ['guide'], drops: ['renjie/huangzhi-fulu', 'renjie/lingshi-pouch'], desc: '駐守九國盟傳驛的傳訊執事，手捧九國往來信簡與傳送陣符令，替各派修士傳遞訊息與商路行情，也兼查驗可疑過客。' },
  { zone: 'w-renjie-tiannan', room: 'baishou-gate', key: 'v127-baishou-beast-tamer', name: '百獸山馴獸弟子', level: 380, title: '百巧院山門前百獸山馴獸弟子', drops: ['common/beast-hide', 'renjie/lingmi-bing'], desc: '自百獸山遊歷至百巧院山門的馴獸弟子，腰間繫著靈獸鈴與獸糧袋，身邊靈獸雖未放出卻低吼不止，對挑釁者從不客氣。' },
  { zone: 'w-renjie-mulan', room: 'zhu-shenshi-camp', key: 'v127-zhu-shenshi-guard', name: '祝姓神師親衛', level: 780, title: '祝神師大帳親衛', drops: ['renjie/peiyuan-dan', 'renjie/hanbing-jian'], desc: '祝神師大帳前的親衛法士，身披獸皮鐵甲、手持長矛，恪守草原部族規矩；凡未經通報擅近大帳者一律格殺勿論。' },
  { zone: 'w-renjie-mulan', room: 'bi-shenshi-camp', key: 'v127-bi-shenshi-mage', name: '畢姓神師法士', level: 760, title: '畢神師大帳法士', drops: ['renjie/juling-san', 'renjie/huangzhi-fulu'], desc: '畢神師麾下法士，粗布法袍上繡著草原靈紋，雙手掐訣便引動風沙靈氣；奉命看守大帳物資，對外來修士滿懷戒心。' },
  { zone: 'w-renjie-mulan', room: 'tianzhong-secret-chamber', key: 'v127-tianzhong-guard-puppet', name: '天仲密室護法傀儡', level: 830, title: '田鍾神師秘窟密室護法傀儡', monster: true, kind: 'beast', drops: ['renjie/zhuji-dan'], desc: '藏於田鍾神師秘窟深處的密室護法傀儡，以草原古木與獸骨煉成，胸前嵌著古陣符紋，聞生人氣息便自暗處暴起撲擊。' },
  { zone: 'w-renjie-mulan', room: 'tutu-prairie-camp', key: 'v127-tutu-scout-mage', name: '突兀族斥候法士', level: 700, title: '突兀草原行帳斥候法士', drops: ['renjie/lingmi-bing', 'renjie/huiling-dan'], desc: '突兀族派駐草原行帳的斥候法士，臉塗草汁偽裝、背負短弓與獸皮囊，擅長借風沙隱身偵察，發現異動便鳴哨示警。' },
  // 大晉／星海 3 房
  { zone: 'w-renjie-dajin', room: 'qianzhu-mountain', key: 'v127-qianzhu-puppet-master', name: '千竹教背劍傀儡使', level: 860, title: '千竹山千竹教背劍傀儡使', drops: ['renjie/canjian-dafan'], desc: '千竹山上背負木劍傀儡的千竹教弟子，背後傀儡以靈竹關節驅動，隨其手訣踏步出劍；他奉教主之命鎮守山道，不許外人擅登千竹山。' },
  { zone: 'w-renjie-neixinghai', room: 'xinggong-teleport-array', key: 'v127-xinggong-array-deacon', name: '星宮傳送陣執事', level: 700, title: '天星宮傳送陣執事', drops: ['renjie/lingshi-pouch', 'renjie/huiling-dan'], desc: '看守天星宮傳送陣的執事，手握星紋令符、按陣紋開合傳送靈光，替宮中弟子校正落點；未持令符靠近陣眼者會被靈光反震彈開。' },
  { zone: 'w-renjie-waixinghai', room: 'fengxi-den', key: 'v127-fengxi-den-cub', name: '裂風獸幼妖', level: 840, title: '風希洞府前哨裂風獸幼妖', monster: true, kind: 'beast', drops: ['renjie/zhuji-dan', 'common/beast-hide'], desc: '伏在風希洞府前哨的裂風獸幼妖，形似瘦豹卻生著薄翼，爪鋒帶裂風之銳，動作迅疾無聲，是洞府外最警覺的看門妖獸。' },
]);

const RENJIE_SHOP = Object.freeze({ zone: 'w-renjie-jingzhou', room: 'wanbao-tower', key: 'wanbao-steward', name: '萬寶樓掌櫃', level: 80 });

// v126 人界坊市補齊：11 板塊各設 1 家商店（駐坊市／碼頭／要塞／宮門／古市房），連同荊州萬寶樓共 11 板塊各 ≥1 家商店。
// 商品全用實際存在的人界／通用物品 proto：renjie/* 丹藥兵器符籙食材盤纏（見 renjie-items.js）＋ common 補給品。
const RENJIE_SHOPS = Object.freeze([
  {
    zone: 'w-renjie-yueguo', room: 'huangfeng-gate', key: 'yueguo-market-steward', name: '黃楓谷坊市掌櫃', level: 60,
    title: '黃楓谷坊市掌櫃', flags: ['guide'],
    desc: '黃楓谷山門外坊市攤的掌櫃，笑臉迎人，攤上擺著療傷丹、乾糧、符籙與新鍛青鋒劍，往來七派弟子都愛在此補給。',
    ask: { 黃楓谷: '黃楓谷坊市：入谷弟子採買丹藥、符籙與兵器的補給攤，掌櫃熟知越國七派掌故。', 血色禁地: '禁地凶險，備足療傷丹與回靈丹再入林，切勿孤身深入血色地河。' },
    sells: ['renjie/liaoshang-dan', 'renjie/huiling-dan', 'renjie/lingmi-bing', 'renjie/qingfeng-sword', 'renjie/huangzhi-fulu', 'common/salve', 'common/dry-ration'],
  },
  {
    zone: 'w-renjie-tiannan', room: 'yunmeng-market', key: 'yunmeng-market-steward', name: '雲夢坊市掌櫃', level: 320,
    title: '雲夢坊市掌櫃', flags: ['pawn', 'bookshop', 'guide'],
    desc: '雲夢坊市的掌櫃，貨架上丹藥、符籙、兵器與功法殘頁一應俱全，也收購雲夢澤妖獸材料與多餘戰利品。',
    ask: { 雲夢坊市: '雲夢坊市：落雲宗、古劍門與百巧院三派交會的坊市，丹藥兵器符籙與秘笈皆有標價，亦兼典當收購。', 雲夢澤: '雲夢澤霧沼與湖心島多霧魅妖修，入澤前備足回靈丹與療傷丹。' },
    sells: ['renjie/huiling-dan', 'renjie/juling-san', 'renjie/peiyuan-dan', 'renjie/liaoshang-dan', 'renjie/qingfeng-sword', 'renjie/huangzhi-fulu', 'renjie/zhuji-dan', 'common/salve', 'common/neili-pill'],
  },
  {
    zone: 'w-renjie-modao', room: 'modao-dark-market', key: 'modao-dark-market-steward', name: '黑煞暗市掌櫃', level: 460,
    title: '黑煞暗市掌櫃', flags: ['pawn', 'bookshop'],
    desc: '藏身黑煞暗市的掌櫃，蒙著半張黑巾，攤上擺著魔道丹藥、符籙、兵器與魔功殘卷，專做魔道六宗與散修的生意。',
    ask: { 黑煞暗市: '黑煞暗市：魔道六宗會盟台旁的地下暗市，丹藥兵器符籙與魔功秘笈皆有，價高不退。', 會盟台: '魔道六宗會盟台在暗市之北，六宗長老議事之地，閒人勿近。' },
    sells: ['renjie/huiling-dan', 'renjie/juling-san', 'renjie/peiyuan-dan', 'renjie/liaoshang-dan', 'renjie/xuantie-dao', 'renjie/huangzhi-fulu', 'renjie/zhuji-dan', 'renjie/lingshi-pouch', 'common/salve', 'common/neili-pill'],
  },
  {
    zone: 'w-renjie-zhengdao', room: 'tiannan-market', key: 'tiannan-market-steward', name: '天南坊市掌櫃', level: 240,
    title: '天南坊市掌櫃', flags: ['pawn', 'bookshop', 'guide'],
    desc: '天南坊市的掌櫃，貨架上丹藥、符籙、兵器與功法殘頁一應俱全，也收購各類戰利品與秘笈。',
    ask: { 天南坊市: '天南坊市：九國盟與正道盟商旅交會處，丹藥兵器符籙與秘笈皆有標價，亦兼典當收購。', 墜魔谷: '墜魔谷煞氣逼人，入谷前備妥回靈丹與療傷丹；深礦靈燭果附近多凶獸。' },
    sells: ['renjie/huiling-dan', 'renjie/juling-san', 'renjie/peiyuan-dan', 'renjie/liaoshang-dan', 'renjie/qingfeng-sword', 'renjie/xuantie-dao', 'renjie/huangzhi-fulu', 'renjie/zhuji-dan', 'renjie/canjian-qingyuan', 'common/salve', 'common/neili-pill'],
  },
  {
    zone: 'w-renjie-mulan', room: 'mulan-border-fort', key: 'mulan-border-trader', name: '慕蘭邊市行商', level: 680,
    title: '慕蘭邊境行商', flags: ['pawn'],
    desc: '往來慕蘭草原與突兀大草原的邊市行商，行囊裡靈米餅、療傷丹、培元丹與符籙齊備，也收草原獸皮與多餘戰利品。',
    ask: { 慕蘭草原: '慕蘭草原：草原法士部族盤踞，邊市行商往來要塞與突兀草原，補給丹藥乾糧最要緊。', 聖禽祭壇: '聖禽祭壇與三神師大帳凶險異常，沒有元嬰修為莫近。' },
    sells: ['renjie/lingmi-bing', 'renjie/liaoshang-dan', 'renjie/huiling-dan', 'renjie/peiyuan-dan', 'renjie/huangzhi-fulu', 'common/salve', 'common/dry-ration', 'common/beast-hide'],
  },
  {
    zone: 'w-renjie-dajin', room: 'dajin-market', key: 'dajin-market-steward', name: '大晉坊市掌櫃', level: 670,
    title: '大晉坊市掌櫃', flags: ['pawn', 'bookshop', 'guide'],
    desc: '大晉皇都坊市的掌櫃，店面寬敞，青鋒劍、玄鐵刀、寒冰劍、丹藥符籙與功法殘頁琳琅滿目，也兼收秘笈與戰利品。',
    ask: { 大晉坊市: '大晉坊市：皇都最熱鬧的修士坊市，兵器丹藥、符籙秘笈俱全，亦兼典當收購。', 昆吾山: '昆吾山鎮魔塔封印鬆動，入塔前備足培元丹與療傷丹；塔底祭壇鎮著元剎分魂。' },
    sells: ['renjie/qingfeng-sword', 'renjie/xuantie-dao', 'renjie/hanbing-jian', 'renjie/peiyuan-dan', 'renjie/huiling-dan', 'renjie/juling-san', 'renjie/liaoshang-dan', 'renjie/huangzhi-fulu', 'renjie/zhuji-dan', 'renjie/canjian-dafan', 'common/salve', 'common/neili-pill'],
  },
  {
    zone: 'w-renjie-beiji', room: 'xiaoji-palace-gate', key: 'beiji-ice-trader', name: '極北冰原行商', level: 760,
    title: '極北冰原行商', flags: ['pawn'],
    desc: '守在小極宮宮門外賣貨的極北行商，裹著厚厚獸裘，攤上寒冰劍、培元丹、療傷丹與禦寒道袍供往來修士購置。',
    ask: { 小極宮: '小極宮寒驪台與虛靈殿藏著五色寒焰，宮門外行商賣丹藥兵器與道袍，入宮先備療傷丹。', 寒冰劍: '寒冰劍以極北寒鐵鑄成，劍身凝霜，出手便帶寒氣。' },
    sells: ['renjie/hanbing-jian', 'renjie/xuantie-dao', 'renjie/peiyuan-dan', 'renjie/liaoshang-dan', 'renjie/juling-san', 'renjie/huangzhi-fulu', 'common/salve', 'common/dry-ration', 'common/robe'],
  },
  {
    zone: 'w-renjie-kunwu', room: 'wubian-sea-dock', key: 'wubian-dock-merchant', name: '昆吾山行商', level: 860,
    title: '昆吾山行商', flags: ['pawn'],
    desc: '守在昆吾山無邊海渡口的行商，貨擔裡堆著靈石袋、培元丹、療傷丹、符籙與寒冰劍，專做往來昆吾山與渡海修士的生意。',
    ask: { 無邊海: '無邊海渡口：往陰冥之地與無邊海的水路都自此啟程，渡海前記得購齊丹藥與盤纏。', 陰冥之地: '陰冥之地入口往裡是陰冥魂河，陰氣極重，務必備足回靈丹與療傷丹。' },
    sells: ['renjie/hanbing-jian', 'renjie/peiyuan-dan', 'renjie/huiling-dan', 'renjie/liaoshang-dan', 'renjie/lingshi-pouch', 'renjie/huangzhi-fulu', 'common/salve', 'common/neili-pill'],
  },
  {
    zone: 'w-renjie-neixinghai', room: 'tianxing-market', key: 'tianxing-market-steward', name: '天星坊市掌櫃', level: 420,
    title: '天星坊市掌櫃', flags: ['pawn', 'bookshop', 'guide'],
    desc: '天星坊市的掌櫃，亂星海修士川流不息，靈石袋、丹藥、符籙、兵器與功法殘頁應有盡有，也收購海島戰利品與秘笈。',
    ask: { 天星坊市: '天星坊市：亂星海最大坊市，靈石袋、丹藥兵器符籙與秘笈俱全，兼典當收購。', 虛天殿: '外星海虛天殿古禁重重，入殿前備好血玉蜘蛛與丹藥，拉鼎高台有古魔殘魂守殿。' },
    sells: ['renjie/lingshi-pouch', 'renjie/qingfeng-sword', 'renjie/xuantie-dao', 'renjie/huiling-dan', 'renjie/juling-san', 'renjie/peiyuan-dan', 'renjie/liaoshang-dan', 'renjie/huangzhi-fulu', 'renjie/zhuji-dan', 'renjie/canjian-qingyuan', 'common/salve', 'common/neili-pill'],
  },
  {
    zone: 'w-renjie-waixinghai', room: 'waixing-auction-dock', key: 'waixing-auction-steward', name: '外星海拍賣碼頭管事', level: 460,
    title: '外星海拍賣碼頭管事', flags: ['pawn'],
    desc: '外星海拍賣碼頭的管事，拍賣會散場後仍在碼頭擺攤，賣靈石袋、丹藥、符籙、寒冰劍與血玉寒絲等海島奇貨，也收購多餘戰利品。',
    ask: { 拍賣碼頭: '外星海拍賣碼頭：亂星海拍賣會所在，散場後管事仍在碼頭擺攤售貨並收購戰利品。', 血玉蜘蛛: '血玉蜘蛛卵產自亂星海，孵化後吐出的血玉寒絲能破禁定身，虛天殿拉鼎必備。' },
    sells: ['renjie/lingshi-pouch', 'renjie/huiling-dan', 'renjie/juling-san', 'renjie/peiyuan-dan', 'renjie/liaoshang-dan', 'renjie/hanbing-jian', 'renjie/xueyu-lingsi', 'renjie/huangzhi-fulu', 'renjie/zhuji-dan', 'common/salve', 'common/neili-pill'],
  },
  {
    zone: 'w-renjie-zhuimo', room: 'zhuimo-ancient-market', key: 'zhuimo-ancient-trader', name: '墜魔谷古市行商', level: 500,
    title: '墜魔谷古市行商', flags: ['pawn', 'guide'],
    desc: '在墜魔谷古市擺攤的行商，攤上油布帳擋著谷中煞氣，賣療傷丹、回靈丹、培元丹、符籙與乾糧，也收谷中妖獸材料與戰利品。',
    ask: { 墜魔谷: '墜魔谷古市：入谷獵獸修士的補給點，備足回靈丹與療傷丹再探靈眼之泉、空間裂縫與古魔封印壇。', 靈眼之泉: '靈眼之泉在古市深處，泉眼靈光晝夜不熄，常有泉靈與煞氣獸盤踞。' },
    sells: ['renjie/huiling-dan', 'renjie/liaoshang-dan', 'renjie/peiyuan-dan', 'renjie/juling-san', 'renjie/huangzhi-fulu', 'common/salve', 'common/dry-ration'],
  },
  {
    zone: 'w-renjie-wubianhai', room: 'wubian-ferry-dock', key: 'wubian-ferry-trader', name: '無邊海渡船行商', level: 840,
    title: '無邊海渡船行商', flags: ['pawn', 'guide'],
    desc: '駐在無邊海渡船碼頭的行商，腳邊堆著纜繩與防水油布，賣靈石袋、丹藥、符籙、寒冰劍與乾糧，也收海獸材料與陰冥奇物。',
    ask: { 無邊海: '無邊海迷霧航道：由渡船碼頭登船可往孤島、潮穴與暴風眼古傳送陣，霧中多海獸與妖修。', 陰冥之地: '陰冥獸谷與鬼霧裂口在陰冥之地深處，陰氣侵體，備足回靈丹與療傷丹再往。' },
    sells: ['renjie/lingshi-pouch', 'renjie/hanbing-jian', 'renjie/peiyuan-dan', 'renjie/huiling-dan', 'renjie/liaoshang-dan', 'renjie/huangzhi-fulu', 'common/salve', 'common/neili-pill'],
  },
]);

// v124 P2：常規怪補遺（L1–L39 新手怪＋各板塊空房常規練功怪）。
// kind: 'beast'（妖獸／傀儡，gender none）｜'human'（散修／賊匪，可 spar）。
// v140：《顛鳳培元功》玉簡人界前期（練氣期）來源——嘉元城墨府／太南谷坊市（谷口）／燕家堡外圍。
const DIANFENG_EARLY_JADE = Object.freeze({ item: 'renjie/dianfeng-peiyuan-gong-yujian', chance: 0.15 });
const humanDropsWithJade = (level) => [...wildDrops(level, 'human'), { ...DIANFENG_EARLY_JADE }];
const WILDLIFE = Object.freeze([
  // ── 新手區 L2–L39：七玄門外院／溪國／越國古道・竹林・藥田 ─────────────
  { zone: 'w-renjie-jingzhou', room: 'caixia-path', key: 'caixia-grey-rabbit', name: '山道灰毛兔', level: 2, title: '彩霞山道野兔', kind: 'beast', desc: '一隻灰毛蓬鬆的山道野兔，後腿粗壯擅躍，耳朵警覺地豎著；雖是凡獸，吸了點山間靈氣後跑得飛快。' },
  { zone: 'w-renjie-jingzhou', room: 'yue-country-village', key: 'village-yellow-weasel', name: '村口偷雞鼬', level: 5, title: '越國山村偷雞黃鼠狼', kind: 'beast', desc: '身長不過尺許的黃鼠狼，尾巴蓬鬆沾著雞毛，專在越國山村籬下打洞偷雞，動作滑溜難纏。' },
  { zone: 'w-renjie-jingzhou', room: 'caixia-path', key: 'caixia-macaque', name: '山道頑劣獼猴', level: 7, title: '彩霞山道猴群', kind: 'beast', desc: '毛色褐黃的潑猴，成群結隊蹲在彩霞山道樹梢，見了行商便扔石子搶乾糧，尖牙利爪也不好惹。' },
  { zone: 'w-renjie-jingzhou', room: 'shenshou-garden', key: 'garden-grey-rabbit', name: '藥園偷藥灰兔', level: 9, title: '神手谷藥園灰兔', kind: 'beast', desc: '一窩在神手谷藥園偷啃靈草根莖的灰兔，毛尖泛著藥香與淡淡綠光，聚在田地裡十分囂張。' },
  { zone: 'w-renjie-jingzhou', room: 'jiayuan-south-street', key: 'jiayuan-bully', name: '嘉元街市潑皮', level: 10, title: '嘉元城南街地痞', kind: 'human', desc: '一身粗布短打的市井潑皮，腰間別根木棍，專在嘉元城南街收「過路錢」，欺軟怕硬卻也練過三招兩式。' },
  { zone: 'w-renjie-jingzhou', room: 'xi-country-street', key: 'xijie-pickpocket', name: '溪國長街扒手', level: 11, title: '溪國長街扒手', kind: 'human', desc: '身形瘦小的扒手，眼神游移在人潮袖口之間，指間藏著薄刃；被逮住時便亮刀硬闖。' },
  { zone: 'w-renjie-jingzhou', room: 'yanjia-outer-post', key: 'yanjia-mastiff', name: '燕家堡外圍惡犬', level: 12, title: '燕家堡護院惡犬', kind: 'beast', desc: '一頭吊睛黑背大犬，套著燕家堡的鐵頸圈，見生人即低吼撲咬，是燕家堡外圍最忠實的眼線。' },
  { zone: 'w-renjie-jingzhou', room: 'yanjia-outer-post', key: 'yanjia-outer-patrol', name: '燕家堡外圍巡哨護院', level: 20, title: '燕家堡外圍巡哨護院', kind: 'human', drops: humanDropsWithJade(20), desc: '披著燕家堡青灰短褂的巡哨護院，腰懸環首刀，沿外圍哨樓往返巡視；聽說他私藏著堡中流出的合歡宗舊玉簡。' },
  { zone: 'w-renjie-jingzhou', room: 'luori-cliff', key: 'luori-blue-wolf', name: '落日峰青毛狼', level: 13, title: '落日峰試煉崖野狼', kind: 'beast', desc: '毛色青灰的瘦削山狼，雙目在落日餘暉下泛著幽光，常趁暮色從崖石後撲出偷襲落單的七玄門弟子。' },
  { zone: 'w-renjie-jingzhou', room: 'xi-country-market', key: 'xishi-cutpurse', name: '溪國坊市刀客', level: 14, title: '溪國坊市流動刀客', kind: 'human', desc: '腰懸短刀的散修刀客，在溪國坊市攤位間晃蕩，賭輸了便尋釁搶靈石，一手刀法狠辣雜亂。' },
  { zone: 'w-renjie-jingzhou', room: 'xi-country-bamboo-forest', key: 'bamboo-green-snake', name: '竹林青竹蛇', level: 15, title: '溪國竹林毒蛇', kind: 'beast', desc: '盤在溪國竹林青枝間的翠綠毒蛇，鱗色與竹葉一模一樣，毒牙細小卻能令凡人手臂腫脹三日。' },
  { zone: 'w-renjie-jingzhou', room: 'shenshou-garden', key: 'garden-venom-bee', name: '藥園青紋靈蜂', level: 17, title: '神手谷藥園毒蜂', kind: 'beast', desc: '拳頭大小的青紋靈蜂，尾針泛著幽藍寒光，在神手谷藥園靈草間築巢，受驚便成群俯衝蟄刺。' },
  { zone: 'w-renjie-jingzhou', room: 'yue-country-old-road', key: 'oldroad-oneeye-wolf', name: '古道獨眼狼', level: 18, title: '越國古道惡狼', kind: 'beast', desc: '一頭瞎了左眼的健壯老狼，右眼透著凶光，沿越國古道專挑落單行人下手，撲咬時直取咽喉。' },
  { zone: 'w-renjie-jingzhou', room: 'xi-country-ferry', key: 'ferry-water-bandit', name: '古渡水匪', level: 20, title: '溪國古渡水匪', kind: 'human', desc: '赤著上身、腰纏水草繩的渡口水匪，撐著一條破船攔截過客，手上短槳也能敲碎人骨。' },
  { zone: 'w-renjie-jingzhou', room: 'yue-country-old-road', key: 'oldroad-highwayman', name: '古道響馬', level: 22, title: '越國古道馬賊', kind: 'human', desc: '騎著瘦馬的響馬賊，鈴聲未至刀光先到，專劫行商貨車；一招不成便策馬繞行再砍。' },
  { zone: 'w-renjie-jingzhou', room: 'yue-country-fort', key: 'fort-mountain-bandit', name: '關隘山賊', level: 24, title: '越國關隘山賊', kind: 'human', desc: '盤踞越國關隘的悍匪，披著破舊皮甲，手握缺口砍刀，凶悍地把守關口勒索來往旅人。' },
  { zone: 'w-renjie-jingzhou', room: 'mo-mansion', key: 'mo-mansion-guard', name: '墨府護院武師', level: 25, title: '嘉元城墨府護院武師', kind: 'human', drops: humanDropsWithJade(25), desc: '墨府請來的江湖武師，身板結實，拳腳帶風，對任何夜闖墨府大宅的人都毫不留情。' },
  { zone: 'w-renjie-jingzhou', room: 'xi-country-clan-hall', key: 'clan-hall-guard', name: '世家祠護院', level: 26, title: '溪國世家祠護院', kind: 'human', desc: '溪國世家祠的老護院，腰背挺直如槍，一雙鐵拳守著祖宗牌位，外人靠近祠堂便厲聲喝止。' },
  { zone: 'w-renjie-jingzhou', room: 'yue-country-herb-field', key: 'herbfield-venom-bee', name: '藥田赤尾毒蜂', level: 27, title: '越國藥田毒蜂', kind: 'beast', desc: '尾針赤紅的毒蜂，在越國藥田靈草花間嗡嗡盤旋，被螫中者神識昏沉、手腳麻痺。' },
  { zone: 'w-renjie-jingzhou', room: 'tainan-gate', key: 'tainan-road-blocker', name: '谷口攔路散修', level: 29, title: '太南谷口攔路散修', kind: 'human', drops: humanDropsWithJade(29), desc: '守在太南谷口的落魄散修，一身洗白的道袍，仗著練過幾手吐納便向過路新人索要靈石買路錢。' },
  { zone: 'w-renjie-jingzhou', room: 'xi-country-gate', key: 'xigate-guard', name: '溪國邊城守卒', level: 30, title: '溪國邊城門守卒', kind: 'human', desc: '溪國邊城門的老卒，披著半舊皮甲，長槍斜倚肩頭，盤查過往行人一絲不苟，動起手來槍勢沉穩。' },
  { zone: 'w-renjie-jingzhou', room: 'yue-country-spirit-vein', key: 'spiritvein-stone-lizard', name: '靈脈石甲蜥', level: 32, title: '越國靈脈石甲蜥', kind: 'beast', desc: '伏在越國靈脈石縫間的巨蜥，背甲灰白如岩，尾鞭一甩碎石飛濺；靈脈靈氣滋養下鱗甲堅硬勝鐵。' },
  { zone: 'w-renjie-jingzhou', room: 'yue-country-sword-school', key: 'swordschool-instructor', name: '越國劍館教習', level: 34, title: '越國劍館教習', kind: 'human', desc: '越國劍館的教習，青衫束袖，木劍在手中卻有真劍鋒芒；他常以實戰考校上門討教的年輕人。' },
  { zone: 'w-renjie-jingzhou', room: 'yue-country-ancestral-tower', key: 'tower-stone-puppet', name: '祖塔石傀', level: 36, title: '越國祖塔守傀', kind: 'beast', desc: '祖塔底層以古陣驅動的石傀，身軀由青石砌成，關節間流轉微弱靈紋，見人踏近祖塔便舉拳相向。' },
  { zone: 'w-renjie-jingzhou', room: 'yue-country-hidden-cave', key: 'cave-giant-bat', name: '隱窟妖蝠', level: 37, title: '越國隱窟妖蝠', kind: 'beast', desc: '雙翼展開近丈的洞窟妖蝠，倒懸在越國隱窟岩頂，猩紅雙眼在黑暗中一亮，便尖嘯著俯衝而下。' },
  { zone: 'w-renjie-jingzhou', room: 'xi-country-clan-hall', key: 'clan-hall-lone-wolf', name: '溪國夜行狼', level: 33, title: '溪國夜行青狼', kind: 'beast', desc: '專在溪國夜色中出沒的青狼，繞著世家祠外牆潛行覓食，嗅到血腥便雙目發亮。' },
  { zone: 'w-renjie-yueguo', room: 'lingshou-beast-yard', key: 'beastyard-lost-cub', name: '靈獸山走失幼獸', level: 31, title: '靈獸山百獸園走失幼獸', kind: 'beast', desc: '一頭從百獸園柵欄鑽出的幼年靈獸，形似小豹卻生著絨角，受驚時會噴出淡青靈霧並撲咬來人。' },
  { zone: 'w-renjie-yueguo', room: 'huangfeng-herb-garden', key: 'huangfeng-garden-bee', name: '黃楓谷藥園靈蜂', level: 33, title: '黃楓谷藥園靈蜂王', kind: 'beast', desc: '黃楓谷藥園裡體型最大的靈蜂王，腹紋金黃帶紫，振翅聲如低鼓，尾針蓄滿靈毒。' },
  { zone: 'w-renjie-yueguo', room: 'xinruyin-cottage', key: 'xinruyin-vine-demon', name: '舊居青藤妖', level: 35, title: '辛如音舊居青藤妖', kind: 'beast', desc: '盤踞辛如音舊居院牆的青藤吸足了殘餘靈氣，生出細密藤手，見人便自屋簷垂落纏繞。' },
  { zone: 'w-renjie-yueguo', room: 'fujia-ancestral-hall', key: 'fujia-tomb-puppet', name: '付家祖祠屍傀', level: 37, title: '付家祖祠守祠屍傀', kind: 'beast', desc: '付家以秘法拘在祖祠的煉屍傀儡，膚色鐵青，動作僵直卻力大無窮，守著祖宗牌位寸步不離。' },
  { zone: 'w-renjie-yueguo', room: 'yanyue-array-court', key: 'yanyue-vermilion-spirit', name: '朱雀陣庭火靈', level: 38, title: '掩月宗朱雀陣庭火靈', kind: 'beast', desc: '掩月宗朱雀法陣自行凝聚的火靈，形如赤羽小鳥，繞著陣庭梁柱疾飛，焚人衣袍不絕。' },
  { zone: 'w-renjie-yueguo', room: 'huangfeng-sword-pavilion', key: 'huangfeng-sword-puppet', name: '劍閣試劍傀儡', level: 38, title: '黃楓谷劍閣試劍傀儡', kind: 'beast', desc: '黃楓谷劍閣中以精鐵鑄成的試劍傀儡，雙臂各嵌一柄鈍劍，依劍訣自主出招供弟子試劍。' },
  { zone: 'w-renjie-yueguo', room: 'xuese-entrance', key: 'xuese-mist-beast', name: '血色禁地血霧獸', level: 39, title: '血色禁地入口血霧獸', kind: 'beast', desc: '由血色禁地入口滲出的血霧凝成的妖獸，形影不定，撲近時帶起腥風與血色霧刃。' },
  { zone: 'w-renjie-yueguo', room: 'xuese-underground-river', key: 'xuese-river-croc', name: '地河血鱷', level: 39, title: '血色禁地地河血鱷', kind: 'beast', desc: '潛伏在血色禁地地下暗河的巨鱷，鱗甲染血般殷紅，張口時利齒如鋸，血霧繚繞更添凶威。' },

  // ── 墜魔谷禁地（w-renjie-tiannan）L230–L950 ───────────────────────────
  { zone: 'w-renjie-zhuimo', room: 'zhuimo-valley-gate', key: 'zhuimo-miasma-beast', name: '谷口煞氣獸', level: 240, title: '墜魔谷谷口煞氣獸', kind: 'beast', desc: '由墜魔谷谷口瀰漫的煞氣與山岩凝成的凶獸，周身黑霧翻滾，一雙紅瞳在霧中忽明忽暗。' },
  { zone: 'w-renjie-zhuimo', room: 'zhuimo-lingzhu-tree', key: 'lingzhu-tree-demon', name: '靈燭果樹妖', level: 265, title: '靈燭果古樹樹妖', kind: 'beast', desc: '數人合抱的靈燭果古樹生出靈智，枝幹如臂，果實燭火般明滅；靠近採果者常被藤鞭抽得皮開肉綻。' },
  { zone: 'w-renjie-zhuimo', room: 'zhuimo-abyss-mine', key: 'abyss-mine-maggot', name: '深礦魔蚯', level: 285, title: '墜魔谷深礦魔蚯', kind: 'beast', desc: '在墜魔谷深礦岩脈中蠕行的巨蚯，環節泛著暗金魔光，鑽石如穿泥，猛然竄出時帶起一片碎石。' },
  { zone: 'w-renjie-zhuimo', room: 'zhuimo-ice-vein', key: 'icevein-crystal-spider', name: '元晶冰蛛', level: 780, title: '北極元晶冰脈冰蛛', kind: 'beast', desc: '結網於北極元晶冰脈的寒蛛，蛛絲如霜刃，通體半透明元晶質地，吐出的寒霧能凍僵修士經脈。' },
  { zone: 'w-renjie-zhuimo', room: 'zhuimo-magnetic-vein', key: 'magnetic-light-beast', name: '磁光獸', level: 820, title: '墜魔谷磁光獸脈異獸', kind: 'beast', desc: '在磁光獸脈中吸納元磁之力異變的妖獸，四足踏地便有磁光流轉，能牽引敵手法寶偏斜失控。' },

  // ── 天南雲夢三派（落雲宗）與魔道六宗（w-renjie-tiannan）L640–L830 ──────────
  { zone: 'w-renjie-tiannan', room: 'luoyun-bailing-peak', key: 'bailing-peak-hawk', name: '百靈峰妖鷹', level: 640, title: '落雲宗百靈峰妖鷹', kind: 'beast', desc: '棲於落雲宗百靈峰絕壁的青色妖鷹，雙翼展開近兩丈，俯衝時羽刃如刀，獵物無處可躲。' },
  { zone: 'w-renjie-beiji', room: 'xiaoji-ice-pavilion', key: 'ice-pavilion-frost-spirit', name: '冰閣霜靈', level: 760, title: '小極宮冰閣霜靈', kind: 'beast', desc: '小極宮冰閣千年寒氣凝成的霜靈，形似人形冰影，所過之處欄柱結霜，抬手便是冰棱飛射。' },
  { zone: 'w-renjie-beiji', room: 'xiaoji-sixwing-ice-cave', key: 'sixwing-frost-larva', name: '霜蚣幼蟲', level: 770, title: '六翼霜蚣冰穴幼蟲', kind: 'beast', desc: '六翼霜蚣巢穴中的幼蟲，指粗細卻生著透明晶翼，成群撲咬時寒毒入骨，修士亦須以真火相抗。' },
  { zone: 'w-renjie-beiji', room: 'xiaoji-baiyaoyi-hall', key: 'baiyaoyi-attendant', name: '白瑤怡侍女', level: 720, title: '小極宮白瑤怡別院侍女', kind: 'human', desc: '別院中侍奉白瑤怡的女修，素衣執劍，性情清冷；奉令考校來客身手時出手毫不含糊。' },
  { zone: 'w-renjie-beiji', room: 'xiaoji-beiji-icefield', key: 'beiji-snow-wolf', name: '極北雪原狼', level: 750, title: '極北冰原雪狼', kind: 'beast', desc: '出沒於極北冰原的雪白巨狼，毛皮與積雪融為一體，狼群耐心尾隨獵物數十里方才合圍。' },
  { zone: 'w-renjie-beiji', room: 'xiaoji-palace-gate', key: 'xiaoji-gate-ice-guard', name: '小極宮守門冰衛', level: 740, title: '小極宮宮門冰衛', kind: 'beast', desc: '小極宮宮門兩側的冰甲衛傀，身形高大如塔，手中冰戟斜指，非小極宮令符者靠近即受攻擊。' },

  // ── 大晉皇朝（w-renjie-dajin）L560–L1005 ──────────────────────────────
  { zone: 'w-renjie-dajin', room: 'baiguoer-old-hut', key: 'oldhut-herb-spirit', name: '舊居藥靈', level: 580, title: '白果兒舊居藥靈', kind: 'beast', desc: '白果兒舊居藥圃中靈藥化成的草木精靈，形如翠綠小人，見生人便躲，被逼急了會灑出致麻花粉。' },
  { zone: 'w-renjie-dajin', room: 'dajin-south-border', key: 'south-border-ranger', name: '南疆邊關斥候', level: 668, title: '大晉南疆邊關斥候', kind: 'human', desc: '大晉南疆邊關的斥候，短衣皮甲、腰佩短刀，長年巡邊練就一身狠辣近身功夫，對越境者先斬後奏。' },
  { zone: 'w-renjie-dajin', room: 'dajin-talisman-street', key: 'talisman-street-thief', name: '符籙街竊修', level: 672, title: '大晉符籙街竊修', kind: 'human', desc: '混跡大晉符籙街的散修，專偷攤上符紙靈墨，被抓時便掏出廉價符籙亂擲一通趁亂開溜。' },
  { zone: 'w-renjie-dajin', room: 'dajin-market', key: 'dajin-market-bully', name: '大晉坊市惡霸', level: 675, title: '大晉坊市惡霸', kind: 'human', desc: '大晉坊市的市霸，膀大腰圓、頸掛粗大靈石串，手下成群，向攤販收保護費時一言不合便動手。' },
  { zone: 'w-renjie-dajin', room: 'dajin-arena', key: 'dajin-arena-champion', name: '鬥法台擂主', level: 680, title: '大晉鬥法台擂主', kind: 'human', desc: '大晉鬥法台連勝十場的擂主，身上舊傷纍纍卻煞氣逼人，出手大開大闔，最愛把對手轟出台外。' },
  { zone: 'w-renjie-dajin', room: 'dajin-pill-pavilion', key: 'pill-pavilion-apprentice', name: '丹藥閣煉丹童子', level: 682, title: '大晉丹藥閣煉丹童子', kind: 'human', desc: '丹藥閣爐房守火童子，臉上沾著藥灰，抱著一柄蒲扇；別小看那柄扇，煽起爐火來也是一手火法。' },
  { zone: 'w-renjie-dajin', room: 'dajin-sword-hall', key: 'dajin-sword-apprentice', name: '劍閣試劍弟子', level: 678, title: '大晉劍閣試劍弟子', kind: 'human', desc: '大晉劍閣中試煉劍術的弟子，青袍負劍，眼神銳利，見外人登門便請戰試劍。' },
  { zone: 'w-renjie-dajin', room: 'dajin-black-market', key: 'blackmarket-thug', name: '黑市打手', level: 690, title: '大晉黑市打手', kind: 'human', desc: '大晉黑市巷口打手，黑衣蒙面，指節粗大帶繭，專門「招呼」不守規矩的買家與欠帳的賣家。' },
  { zone: 'w-renjie-dajin', room: 'dajin-capital', key: 'capital-golden-guard', name: '皇都金吾衛', level: 692, title: '大晉皇都金吾衛', kind: 'human', desc: '大晉皇都街道上巡行的金吾衛，明光鎧甲、長戟錚亮，皇都各坊規矩森嚴，當街鬧事者立時被拿下。' },
  { zone: 'w-renjie-dajin', room: 'qianzhu-puppet-workshop', key: 'qianzhu-runaway-puppet', name: '失控傀儡', level: 700, title: '千竹傀儡工坊失控傀儡', kind: 'beast', desc: '千竹工坊中失控的木石傀儡，關節咔咔作響，臂上鋼刃胡亂揮舞，見活物便當作目標撲上。' },
  { zone: 'w-renjie-dajin', room: 'dajin-sea-dock', key: 'seadock-tide-beast', name: '東海潮獸', level: 705, title: '大晉東海渡口潮獸', kind: 'beast', desc: '隨潮汐爬上大晉東海渡口的潮獸，形似甲魚卻大如磨盤，甲殼泛著水藍靈光，一口能咬斷船纜。' },
  { zone: 'w-renjie-dajin', room: 'qianzhu-bamboo-sea', key: 'zhuhai-mist-python', name: '竹海妖蟒', level: 720, title: '千竹竹海妖蟒', kind: 'beast', desc: '潛伏千竹竹海深處的碧鱗妖蟒，身軀粗如水缸，繞竹而行無聲，吐信時帶起一片腥風。' },
  { zone: 'w-renjie-dajin', room: 'yinluo-corpse-chamber', key: 'yinluo-iron-corpse', name: '煉屍室鐵屍', level: 780, title: '陰羅宗煉屍室鐵屍', kind: 'beast', desc: '陰羅宗煉屍室裡以鐵水淬過的煉屍，肌膚烏黑發亮，刀槍難入，力能撕裂精鐵。' },
  { zone: 'w-renjie-dajin', room: 'yinluo-underground-gate', key: 'yinluo-underground-guard', name: '地宮鐵衛', level: 790, title: '陰羅地宮門守衛鐵衛', kind: 'beast', desc: '守衛陰羅地宮門的青銅鐵衛，眼眶燃著幽綠屍火，手中銅戈沉重，見生人便機械地踏步刺出。' },
  { zone: 'w-renjie-dajin', room: 'tianmo-blood-altar', key: 'tianmo-blood-servant', name: '血壇魔僕', level: 810, title: '天魔宗血壇魔僕', kind: 'beast', desc: '天魔血壇邊侍立的魔僕，身上刻滿血色魔紋，雙目赤紅，以自身精血催動魔氣撲擊來犯者。' },
  { zone: 'w-renjie-dajin', room: 'tianmo-demon-domain', key: 'demon-domain-shadow', name: '化神魔域魔影', level: 830, title: '天魔宗化神魔域魔影', kind: 'beast', desc: '化神魔域中由魔氣凝成的黑影，無面無目，行動如煙，被其掠過者神識如墜冰窟。' },
  { zone: 'w-renjie-dajin', room: 'kunwu-foot-hall', key: 'kunwu-foot-golem', name: '昆吾山前殿石傀', level: 840, title: '昆吾山前殿守門石傀', kind: 'beast', desc: '昆吾山前殿遺存的守門石傀，甲胄上刻著鎮魔古紋，拳上青光流轉，專擋擅入昆吾山的修士。' },
  { zone: 'w-renjie-dajin', room: 'dajin-zhenguo-tower', key: 'zhenguo-tower-general', name: '鎮國塔守將', level: 1000, title: '大晉鎮國塔守將', kind: 'human', desc: '鎮守大晉鎮國塔的宿將，白髮披甲，長刀立於身側，一身殺伐之氣沉如淵岳。' },
  { zone: 'w-renjie-dajin', room: 'dajin-imperial-palace', key: 'imperial-palace-guard', name: '皇宮金甲衛', level: 1005, title: '大晉皇宮金甲衛', kind: 'human', desc: '大晉皇宮殿門前的金甲衛，甲片映著靈光，手持金戟紋絲不動，唯有宮令可使其讓道。' },

  // ── 慕蘭＆突兀大草原（w-renjie-mulan）L667–L760 ───────────────────────
  { zone: 'w-renjie-mulan', room: 'mulan-border-fort', key: 'border-fort-soldier', name: '邊境要塞守卒', level: 667, title: '慕蘭邊境要塞守卒', kind: 'human', desc: '慕蘭邊境要塞上的法士守卒，身披獸皮鱗甲，手持短矛，警惕地盯著草原盡頭的異動。' },
  { zone: 'w-renjie-mulan', room: 'mulan-grass-sea', key: 'grasssea-wind-wolf', name: '草原風狼', level: 670, title: '慕蘭草原風狼', kind: 'beast', desc: '奔馳於慕蘭草原的灰白風狼，四足踏草如風，狼嚎一起便引來整片草原的迴響。' },
  { zone: 'w-renjie-mulan', room: 'mulan-secret-cave', key: 'secretcave-blood-bat', name: '秘窟血蝠', level: 690, title: '慕蘭草原秘窟血蝠', kind: 'beast', desc: '群居草原秘窟的血蝠，翼膜透著暗紅，嗜血成性，振翅時發出的音波擾人心神。' },
  { zone: 'w-renjie-mulan', room: 'mulan-battle-line-1', key: 'battleline-wraith', name: '西線戰場煞靈', level: 700, title: '慕蘭大戰西線煞靈', kind: 'beast', desc: '慕蘭大戰西線積年煞氣凝成的戰場煞靈，手持殘戈虛影，重複著生前最後的衝鋒。' },
  { zone: 'w-renjie-mulan', room: 'mulan-battle-line-2', key: 'battleline2-wraith', name: '中線戰場煞靈', level: 705, title: '慕蘭大戰中線煞靈', kind: 'beast', desc: '慕蘭大戰中線遺留的煞靈，霧狀身軀隱約可見法士袍影，撲近時寒氣刺骨。' },
  { zone: 'w-renjie-mulan', room: 'mulan-battle-line-3', key: 'battleline3-wraith', name: '東線戰場煞靈', level: 710, title: '慕蘭大戰東線煞靈', kind: 'beast', desc: '慕蘭大戰東線煞氣所化之靈，周身纏著殘破符光，遇活物便如飛蛾撲火般撞來。' },
  { zone: 'w-renjie-mulan', room: 'dayan-puppet-workshop', key: 'mulan-bamboo-puppet', name: '大衍傀儡殘傀', level: 715, title: '大衍傀儡工坊殘傀', kind: 'beast', desc: '大衍傀儡工坊中被棄置的殘傀，機關半毀卻仍受殘存指令驅動，抬起斷臂迎向闖入者。' },
  { zone: 'w-renjie-mulan', room: 'mulan-holy-pool', key: 'holypool-blood-python', name: '聖禽血池血蟒', level: 730, title: '慕蘭聖禽血池血蟒', kind: 'beast', desc: '盤踞聖禽血池的赤鱗血蟒，以聖禽血池餘血為食，鱗甲鮮紅欲滴，蛇信吞吐間腥風撲面。' },
  { zone: 'w-renjie-mulan', room: 'mulan-outer-altar', key: 'outeraltar-beast-guard', name: '慕蘭外壇聖禽衛', level: 760, title: '慕蘭外壇聖禽守衛', kind: 'beast', desc: '守護慕蘭外壇祭台的聖禽後裔，羽翼帶金、喙爪如鉤，受祭壇靈氣加持後凶悍異常。' },
  { zone: 'w-renjie-mulan', room: 'shengqin-altar', key: 'shengqin-altar-raptor', name: '祭壇靈禽', level: 680, title: '慕蘭聖禽祭壇守壇靈禽', kind: 'beast', desc: '棲在慕蘭聖禽祭壇石柱上的靈禽，羽色斑斕如火焰，雙翼一振便帶起祭壇靈霧，專啄擅近祭台者。' },

  // ── 亂星海・內星海（w-renjie-neixinghai）L465–L895 ────────────────────
  { zone: 'w-renjie-neixinghai', room: 'tianxing-city-gate', key: 'tianxing-gate-guard', name: '天星城門衛', level: 465, title: '天星城門守衛', kind: 'human', desc: '天星城門的青衣守衛，腰佩星紋令劍，盤查入城修士身分，對鬧事者向來先兵後禮。' },
  { zone: 'w-renjie-neixinghai', room: 'tianxing-market', key: 'tianxing-market-pirate', name: '天星坊市海盜', level: 470, title: '天星坊市混入的海盜', kind: 'human', desc: '混入天星坊市的內海盜匪，一身鹹腥海風味，腰纏短刃，趁人多熱鬧時搶了靈石便跑。' },
  { zone: 'w-renjie-neixinghai', room: 'kuixing-island', key: 'kuixing-clam-demon', name: '魁星島妖蚌', level: 620, title: '魁星島礁石妖蚌', kind: 'beast', desc: '附在魁星島礁石上的巨蚌，蚌殼如精鐵，微微張合間吐出水箭，內藏一粒微光妖珠。' },
  { zone: 'w-renjie-neixinghai', room: 'biling-island', key: 'biling-water-demon', name: '碧靈島水妖', level: 600, title: '碧靈島淺灘水妖', kind: 'beast', desc: '盤踞碧靈島淺灘的水妖，上半身似人下半身是魚尾，尖嘯著捲起水鞭抽向岸上行人。' },
  { zone: 'w-renjie-neixinghai', room: 'tianxing-holy-mountain', key: 'holymountain-magnetic-puppet', name: '聖山元磁傀儡', level: 650, title: '天星聖山元磁傀儡', kind: 'beast', desc: '天星聖山道上的元磁傀儡，通體玄鐵，受山中元磁之力驅策，能牽引敵方兵器使之滯澀。' },
  { zone: 'w-renjie-neixinghai', room: 'tianxing-sacred-vault', key: 'sacredvault-puppet', name: '聖山秘庫守庫傀儡', level: 640, title: '天星聖山秘庫守庫傀儡', kind: 'beast', desc: '聖山秘庫門前的守庫傀儡，肩嵌元磁石核，行動沉穩，拳掌帶有磁力吸扯。' },
  { zone: 'w-renjie-neixinghai', room: 'tianxing-left-guard-hall', key: 'leftguard-captain', name: '左護法堂護法', level: 780, title: '天星宮左護法堂護法', kind: 'human', desc: '天星宮左護法堂的護法修士，黑袍繡星，一手元磁法劍冷冽凌厲，奉命試探來客深淺。' },
  { zone: 'w-renjie-neixinghai', room: 'tianxing-right-guard-hall', key: 'rightguard-captain', name: '右護法堂護法', level: 780, title: '天星宮右護法堂護法', kind: 'human', desc: '天星宮右護法堂的護法修士，白袍負手，指間元磁靈光流轉，對犯宮規者從不寬貸。' },
  { zone: 'w-renjie-neixinghai', room: 'xinggong-battle-sea', key: 'xinggong-war-remnant', name: '星宮戰場殘傀', level: 895, title: '星宮大戰海域殘傀', kind: 'beast', desc: '星宮大戰海域中遺留的戰鬥傀儡，半身殘破仍被元磁靈光支撐，循著舊指令在海面游弋索敵。' },

  // ── 亂星海・外星海（w-renjie-waixinghai）L475–L855 ────────────────────
  { zone: 'w-renjie-waixinghai', room: 'waixing-auction-dock', key: 'auction-dock-sea-hawk', name: '拍賣碼頭海梟', level: 475, title: '外星海拍賣碼頭海梟', kind: 'beast', desc: '盤旋於外星海拍賣碼頭桅杆上的海梟，翼展丈餘，專襲落單船客，爪上沾著海鹽與血跡。' },
  { zone: 'w-renjie-waixinghai', room: 'wanfa-island', key: 'wanfa-island-sea-beast', name: '萬法島海獸', level: 610, title: '萬法島淺海妖獸', kind: 'beast', desc: '游弋萬法島近海的鱗甲妖獸，背生骨刺，能噴吐鹹腥水柱，撞翻小舟如翻掌。' },
  { zone: 'w-renjie-waixinghai', room: 'qingyang-gate', key: 'qingyang-gate-guard', name: '青陽門護法', level: 625, title: '青陽門山門護法', kind: 'human', desc: '青陽門山門護法，青袍束髮，手上青陽靈光凝而不散，對擅闖山門者向來不假辭色。' },
  { zone: 'w-renjie-waixinghai', room: 'xutian-entrance', key: 'xutian-entrance-beast', name: '虛天殿入口守獸', level: 645, title: '虛天殿入口守獸', kind: 'beast', desc: '棲於虛天殿入口石階的守獸，形似石獅卻生鱗爪，受古陣餘威加持，撲擊時帶起腥風。' },
  { zone: 'w-renjie-waixinghai', room: 'xutian-ice-fire-road', key: 'icefire-road-spirit', name: '冰火道妖靈', level: 655, title: '虛天殿冰火道妖靈', kind: 'beast', desc: '冰火道中寒熱二氣交錯凝成的妖靈，半身凝霜半身燃焰，忽冷忽熱的攻勢最是難纏。' },
  { zone: 'w-renjie-waixinghai', room: 'xutian-ghost-mist-corridor', key: 'ghostmist-wraith', name: '鬼霧迷廊怨靈', level: 665, title: '虛天殿鬼霧迷廊怨靈', kind: 'beast', desc: '徘徊虛天殿鬼霧迷廊的怨靈，霧中隱約可見扭曲人面，嗚咽聲擾亂心神，撲近時陰寒刺骨。' },
  { zone: 'w-renjie-waixinghai', room: 'jiyin-prison-chamber', key: 'jiyin-prison-corpse', name: '囚牢裡煉屍', level: 760, title: '極陰島玄骨囚牢煉屍', kind: 'beast', desc: '關押在玄骨囚牢深處的煉屍，四肢鎖著玄鐵鏈，感應生人氣息便猛然掙鏈撲來。' },
  { zone: 'w-renjie-waixinghai', room: 'xutian-inner-hall', key: 'xutian-inner-spirit', name: '虛天內殿殿靈', level: 855, title: '虛天殿內殿殿靈', kind: 'beast', desc: '虛天殿內殿殘存禁制所化的殿靈，形如披甲虛影，守著內殿重寶，掌中虛天靈光一閃即至。' },

  // ── 極北／昆吾山／無邊海與陰冥之地（w-renjie-kunwu）L830–L980 ──────────
  { zone: 'w-renjie-kunwu', room: 'kunwu-entrance', key: 'kunwu-outer-beast', name: '昆吾山外圍妖獸', level: 845, title: '昆吾山外圍妖獸', kind: 'beast', desc: '遊蕩昆吾山外圍的灰鱗妖獸，嗅到生人氣息便伏低身軀，猛然自岩後竄出咬向咽喉。' },
  { zone: 'w-renjie-kunwu', room: 'kunwu-zhuling-hall', key: 'zhuling-hall-spirit', name: '鑄靈堂器靈', level: 885, title: '昆吾山鑄靈堂器靈', kind: 'beast', desc: '鑄靈堂中經千年爐火淬煉的器靈，形如赤紅小鼎，噴吐熾焰與金鐵碎屑逼退來者。' },
  { zone: 'w-renjie-kunwu', room: 'kunwu-zhenmo-tower-1', key: 'zhenmo-tower-guard-1', name: '鎮魔塔守衛傀儡', level: 900, title: '昆吾山鎮魔塔一層守衛傀儡', kind: 'beast', desc: '鎮魔塔一層的青銅守衛傀儡，胸口嵌著鎮魔符印，每一踏步都震得塔磚嗡響。' },
  { zone: 'w-renjie-kunwu', room: 'kunwu-zhenmo-tower-2', key: 'zhenmo-tower-guard-2', name: '鎮魔塔魔衛', level: 920, title: '昆吾山鎮魔塔二層魔衛', kind: 'beast', desc: '被塔中魔氣侵染的魔衛傀儡，甲片泛著暗紫魔光，出手狠戾，招招直取要害。' },
  { zone: 'w-renjie-kunwu', room: 'kunwu-zhenmo-tower-3', key: 'zhenmo-tower-guard-3', name: '鎮魔塔魔將', level: 945, title: '昆吾山鎮魔塔三層魔將', kind: 'beast', desc: '鎮魔塔三層的魔將傀儡，身披重甲、手持魔刃，魔氣凝成黑霧纏繞周身，威勢驚人。' },
  { zone: 'w-renjie-kunwu', room: 'kunwu-spirit-garden', key: 'spirit-garden-treant', name: '古藥園千年木妖', level: 860, title: '昆吾山古藥園千年木妖', kind: 'beast', desc: '昆吾山古藥園中吸足靈藥精氣的千年古木妖，樹心藏著一顆萬年青木精魂，藤臂揮動如鞭。' },
  { zone: 'w-renjie-kunwu', room: 'kunwu-underground-palace', key: 'kunwu-underground-guard', name: '昆吾地宮守衛', level: 875, title: '昆吾地宮守衛傀儡', kind: 'beast', desc: '昆吾地宮甬道中的守衛傀儡，身上刻滿鎮魔古文，手中石戟斜指，踏著古陣步法迎敵。' },
  { zone: 'w-renjie-kunwu', room: 'wubian-sea-dock', key: 'wubian-tide-beast', name: '無邊海潮獸', level: 830, title: '無邊海渡口潮獸', kind: 'beast', desc: '趁潮汐爬上無邊海渡口的潮獸，體覆青苔甲殼，口吐帶鹽水箭，一雙螯鉗足以夾斷船舵。' },
  { zone: 'w-renjie-kunwu', room: 'yinming-soul-gate', key: 'yinming-soul-guide', name: '陰冥引魂使', level: 890, title: '陰冥之地入口引魂使', kind: 'beast', desc: '守在陰冥之地入口的引魂使，身披灰白冥袍，手持引魂燈，燈火一晃便牽動生人神魂。' },
  { zone: 'w-renjie-kunwu', room: 'yinming-ghost-river', key: 'yinming-river-wraith', name: '陰冥魂河怨魂', level: 905, title: '陰冥魂河怨魂', kind: 'beast', desc: '自陰冥魂河浮起的怨魂，半透明身影帶著河水腥寒，哀嚎著伸手纏向活人腳踝。' },
  { zone: 'w-renjie-kunwu', room: 'kunwu-array-gate', key: 'kunwu-array-puppet', name: '昆吾陣門石傀', level: 915, title: '昆吾陣門守陣石傀', kind: 'beast', desc: '鎮守昆吾陣門的石傀，與門上陣紋相連，受擊時陣光流轉反震來敵。' },
  { zone: 'w-renjie-kunwu', room: 'qixuan-bridge', key: 'rainbow-bridge-spirit', name: '虹橋靈影', level: 950, title: '跨界虹橋靈影', kind: 'beast', desc: '跨界虹橋上流轉的空間靈影，形貌模糊不定，觸碰時空間微微扭曲，將人推離橋面。' },

  // ── v130 新板塊／新緩衝房常規怪（天南三區＋越國官道＋外星海航道，共 27 隻；確保 246/246 房皆有生怪）──
  { zone: 'w-renjie-modao', room: 'hehuan-garden', key: 'meixiang-flower-demon', name: '媚香花妖', level: 700, title: '媚香靈園花妖', kind: 'beast', desc: '在媚香靈園花叢中吸足合歡靈氣化形的花妖，花瓣裙裾間散著惑人幽香；見生人靠近便揚起帶刺藤鞭迎面抽來。' },
  { zone: 'w-renjie-modao', room: 'guiling-blood-pool', key: 'blood-pool-yin-puppet', name: '血池陰傀', level: 650, title: '血靈池陰傀', kind: 'beast', desc: '沉在血靈池底的血煉陰傀，周身血紋未乾，感應到生人氣息便自池中緩緩立起，指爪滴血撲來。' },
  { zone: 'w-renjie-modao', room: 'moyan-altar', key: 'moyan-altar-fire-puppet', name: '煉火壇火傀', level: 710, title: '魔焰煉火壇火傀', kind: 'beast', desc: '魔焰煉火壇上以魔火淬煉的火傀，通體赤黑、裂縫間透出熾焰，步伐沉重，舉拳便砸下一片火雨。' },
  { zone: 'w-renjie-modao', room: 'yuling-insect-valley', key: 'insect-valley-poison-scorpion', name: '靈蟲飼谷毒蠍', level: 600, title: '靈蟲飼谷毒蠍', kind: 'beast', desc: '飼谷靈蟲中逃出的赤尾毒蠍，尾針泛著幽綠毒光，伏在飼槽陰影裡，被人驚動便彈尾蜇向咽喉。' },
  { zone: 'w-renjie-modao', room: 'yuling-main-hall', key: 'yuling-hall-beast-puppet', name: '萬獸殿守殿妖傀', level: 720, title: '御靈宗萬獸殿守殿妖傀', kind: 'beast', desc: '御靈宗萬獸殿中以獸骨妖筋煉成的守殿妖傀，半獸半傀、低吼如雷，聞生人踏入殿門便撲出擋路。' },
  { zone: 'w-renjie-modao', room: 'modao-alliance-altar', key: 'modao-altar-enforcer', name: '會盟台魔道執法', level: 760, title: '魔道六宗會盟台執法使', kind: 'human', desc: '魔道六宗會盟台輪值的執法使，黑袍繡著六宗血紋，奉命查驗過往修士身分，一言不合便祭出魔器拿人。' },
  { zone: 'w-renjie-modao', room: 'huayi-main-hall', key: 'huayi-hall-poison-puppet', name: '化意殿毒瘴傀儡', level: 740, title: '化意門大殿毒瘴傀儡', kind: 'beast', desc: '以毒瘴濁氣與死士軀殼煉成的毒瘴傀儡，立於化意門大殿簷下，口鼻間濁綠毒霧翻湧，近身便噴出一蓬毒瘴。' },
  { zone: 'w-renjie-zhengdao', room: 'taiyi-gate', key: 'taiyi-gate-sword-puppet', name: '太真山門試劍傀', level: 700, title: '太真山門青銅試劍傀', kind: 'beast', desc: '太真門山門兩側試劍的青銅傀儡，劍臂上刻著純陽符紋，見外人未持令牌登門便揮劍擋下。' },
  { zone: 'w-renjie-zhengdao', room: 'taiyi-sword-court', key: 'taiyi-sword-court-puppet', name: '赤陽劍坪試劍傀', level: 760, title: '赤陽劍坪試劍傀儡', kind: 'beast', desc: '赤陽劍坪上供弟子試劍的赤銅傀儡，甲片映著日華如赤陽，踏步出劍、劍勢方正，一招一式全依太真劍規。' },
  { zone: 'w-renjie-zhengdao', room: 'taiyi-sun-terrace', key: 'taiyi-sun-terrace-spirit', name: '純陽金台金火靈', level: 790, title: '純陽金台金火之靈', kind: 'beast', desc: '純陽金台積年陽光凝成的金火之靈，形如展翼金鳥，振翅便灑下點點純陽真火，陰邪功法一觸即潰。' },
  { zone: 'w-renjie-zhengdao', room: 'tiandao-drill-ground', key: 'tiandao-drill-instructor', name: '正道演武場教習', level: 680, title: '正道演武場試招教習', kind: 'human', desc: '正道演武場上教習諸派弟子拆招的教習，青袍束袖、掌風沉穩，見外人下場便喝一聲「來得好」揮掌相迎。' },
  { zone: 'w-renjie-zhengdao', room: 'tiandao-scripture-tower', key: 'tiandao-scripture-puppet', name: '藏經樓墨傀', level: 700, title: '萬法藏經樓墨傀', kind: 'beast', desc: '以萬法藏經樓古墨與符紙煉成的墨傀，通體漆黑、身上墨字游走，守著經樓典籍不許閒人翻動一頁。' },
  { zone: 'w-renjie-zhengdao', room: 'huanglong-spirit-valley', key: 'huanglong-valley-fox', name: '靈脈谷吐納靈狐', level: 650, title: '黃龍靈脈谷吐納靈狐', kind: 'beast', desc: '在黃龍靈脈谷借靈脈吐納的雪白靈狐，尾尖靈光流轉，警覺異常；有人打斷牠吐納便亮出利爪撲咬。' },
  { zone: 'w-renjie-zhengdao', room: 'zhengmo-border-pass', key: 'zhengmo-pass-veteran', name: '古關守關老兵', level: 660, title: '正魔邊界古關守關老兵', kind: 'human', desc: '鎮守正魔邊界古關數十年的老兵，鬚髮斑白、甲胄磨得發亮，手持長戈盤查過關修士，正魔不兩立全寫在臉上。' },
  { zone: 'w-renjie-zhengdao', room: 'tiannan-teleport-array', key: 'tiannan-array-puppet', name: '傳送大陣陣傀', level: 700, title: '天南傳送大陣守陣傀儡', kind: 'beast', desc: '鎮守天南傳送大陣陣眼的石傀，身上刻滿傳送陣紋，擅近陣眼者會被陣光牽引，石傀隨即踏前阻攔。' },
  { zone: 'w-renjie-zhengdao', room: 'mulan-frontline-camp', key: 'mulan-camp-scout-captain', name: '前線斥候隊長', level: 690, title: '天南邊境斥候營隊長', kind: 'human', desc: '天南邊境斥候營的隊長，短衣皮甲、腰佩雙刀，常年監視慕蘭法士動向；對未通報擅近軍營者按姦細論處。' },
  { zone: 'w-renjie-tiannan', room: 'baishou-puppet-yard', key: 'baishou-runaway-puppet', name: '千機試傀場失控傀儡', level: 620, title: '百巧院千機試傀場失控傀儡', kind: 'beast', desc: '千機試傀場中機關失控的木石傀儡，關節咔咔作響，臂上鋼刃亂揮，把每一個闖進場中的活物都當作試招目標。' },
  { zone: 'w-renjie-tiannan', room: 'yunmeng-ancient-road', key: 'yunmeng-road-mist-wraith', name: '雲夢古道霧魅', level: 320, title: '雲夢古道霧魅', kind: 'beast', desc: '雲夢古道濃霧中凝成的霧魅，人形模糊、足不沾地，悄無聲息貼近行人，一觸便抽走一縷陽氣。' },
  { zone: 'w-renjie-tiannan', room: 'yunmeng-isle', key: 'yunmeng-isle-rogue-cultivator', name: '湖心島妖修', level: 360, title: '雲夢湖心島避世妖修', kind: 'human', desc: '避居雲夢湖心島的妖修，半人半獸、眼神冷冽，向來不喜外人登島，見舟靠近便踏水而來驅逐。' },
  { zone: 'w-renjie-yueguo', room: 'huangfeng-outer-road', key: 'huangfeng-road-bandit', name: '官道劫修', level: 150, title: '黃楓谷官道劫修', kind: 'human', desc: '埋伏在黃楓谷官道林間的劫修，蒙面短打、手執鋼刀，專挑落單的低階弟子下手，喝一聲「留下靈石」便撲上。' },
  { zone: 'w-renjie-yueguo', room: 'yanyue-outer-court', key: 'yanyue-outer-court-puppet', name: '外庭試劍傀儡', level: 280, title: '掩月宗外庭試劍傀儡', kind: 'beast', desc: '掩月宗外庭供外門弟子試劍的木甲傀儡，動作雖緩卻招招成環，闖庭者須先過它這一關。' },
  { zone: 'w-renjie-yueguo', room: 'yanyue-moon-pavilion', key: 'yanyue-moon-spirit', name: '月華亭月靈', level: 320, title: '掩月宗月華亭月靈', kind: 'beast', desc: '月華亭中汲取月華凝成的月靈，通體銀白、形如小兔，受驚時會灑出一片月華寒光凍人手足。' },
  { zone: 'w-renjie-yueguo', room: 'lingshou-beast-gate', key: 'lingshou-beast-gate-beast', name: '獸門守山妖獸', level: 200, title: '靈獸山獸門守山妖獸', kind: 'beast', desc: '伏在靈獸山獸門兩側的守山妖獸，形似青狼卻生獨角，對未持靈獸山腰牌者低吼示警，繼而撲咬。' },
  { zone: 'w-renjie-yueguo', room: 'fujia-outer-village', key: 'fujia-village-guard', name: '外莊護院武師', level: 220, title: '付家外莊護院武師', kind: 'human', desc: '付家外莊的護院武師，膀大腰圓、手持齊眉棍，盤查過往行商，對付家稍有微詞者便棍棒相向。' },
  { zone: 'w-renjie-yueguo', room: 'fujia-grain-road', key: 'fujia-road-corpse-puppet', name: '官道運糧屍傀', level: 180, title: '付家官道運糧屍傀', kind: 'beast', desc: '付家以秘法驅使搬運糧袋的屍傀，步履僵硬卻力大無窮，見生人靠近便放下糧袋機械地撲來。' },
  { zone: 'w-renjie-yueguo', room: 'xuese-outer-barrier', key: 'xuese-outer-barrier-puppet', name: '外障血霧傀儡', level: 260, title: '血色禁地外障血霧傀儡', kind: 'beast', desc: '血色禁地外障血霧中徘徊的血霧傀儡，身軀半實半虛，撲近時帶起腥甜血霧，扯人心神。' },
  { zone: 'w-renjie-waixinghai', room: 'waixing-deep-channel', key: 'deep-channel-sea-demon', name: '深水航道海妖', level: 560, title: '外星海深水航道海妖', kind: 'beast', desc: '游弋在外星海深水航道暗流中的海妖，身覆青鱗、觸腕如纜，專纏過往船隻的船舵與落水修士。' },
  { zone: 'w-renjie-waixinghai', room: 'waixing-beast-reef', key: 'beast-reef-pack', name: '礁區妖獸群', level: 600, title: '妖獸礁區妖獸群', kind: 'beast', desc: '盤踞妖獸礁區的妖獸群，礁石間獸瞳點點、此起彼落，見船靠近便成群躍出水面撕咬船纜。' },
  { zone: 'w-renjie-kunwu', room: 'space-node-storm-eye', key: 'stormeye-space-beast', name: '暴風眼空間獸', level: 960, title: '空間節點暴風眼空間獸', kind: 'beast', desc: '生存在空間節點暴風眼裂隙中的異獸，身軀半隱半現，每一次撲擊都帶起空間波紋。' },
  { zone: 'w-renjie-kunwu', room: 'ascension-rift', key: 'rift-spirit-guard', name: '裂隙靈衛', level: 980, title: '飛昇靈界裂隙靈衛', kind: 'beast', desc: '徘徊飛昇裂隙的靈衛，受靈界洩下的一縷靈氣滋養，通體靈光湛然，專逐妄圖擅越裂隙之輩。' },

  // ── v126 人界 11 板塊補遺：天南雲夢／墜魔谷禁地／極北冰原／無邊海與陰冥之地 ──
  { zone: 'w-renjie-tiannan', room: 'yunmeng-market', key: 'yunmeng-market-rogue', name: '雲夢坊市潑修', level: 300, title: '雲夢坊市潑皮散修', kind: 'human', desc: '在雲夢坊市攤位間遊蕩的散修，見外地客便抬價訛詐，袖裡藏著一柄短劍，翻臉比翻書還快。' },
  { zone: 'w-renjie-tiannan', room: 'yunmeng-marsh', key: 'yunmeng-marsh-toad', name: '雲夢澤毒蟾', level: 310, title: '雲夢澤霧沼毒蟾', kind: 'beast', desc: '盤踞雲夢澤霧沼的巨蟾，背生黃綠毒囊，遇人便噴出一蓬濁綠毒霧，澤中水氣盡帶腥甜。' },
  { zone: 'w-renjie-zhuimo', room: 'zhuimo-spirit-eye-spring', key: 'spirit-eye-spring-sprite', name: '靈眼泉靈', level: 330, title: '墜魔谷靈眼之泉泉靈', kind: 'beast', desc: '靈眼之泉泉水凝成的精靈，形如透明水人，泉眼靈光流轉間便有水箭激射，觸之冰寒刺骨。' },
  { zone: 'w-renjie-zhuimo', room: 'zhuimo-bone-forest', key: 'bone-forest-ghoul', name: '妖林遊屍', level: 400, title: '妖林遊屍', kind: 'human', desc: '誤入枯骨妖林而屍變的散修，步履蹣跚卻力大無窮，指爪烏黑帶煞，見活人便撲。' },
  { zone: 'w-renjie-zhuimo', room: 'zhuimo-blood-marsh', key: 'blood-marsh-bloodworm', name: '血煞沼蟒', level: 450, title: '血煞泥沼血蟒', kind: 'beast', desc: '潛伏血煞泥沼的赤鱗巨蟒，張口時血沫翻湧，蛇信吞吐間帶起腥風，纏上修士便往泥底拖。' },
  { zone: 'w-renjie-zhuimo', room: 'zhuimo-space-rift', key: 'space-rift-void-beast', name: '裂空虛獸', level: 520, title: '墜魔谷空間裂縫異獸', kind: 'beast', desc: '自空間裂縫竄出的異獸，身軀半隱於扭曲時空之中，忽而在左忽而在右，利爪過處空間泛起細碎裂紋。' },
  { zone: 'w-renjie-zhuimo', room: 'zhuimo-seal-stele', key: 'seal-stele-stone-guard', name: '鎮魔石碑衛', level: 560, title: '鎮魔石碑石衛', kind: 'beast', desc: '鎮魔石碑旁的石靈衛，碑文靈光一閃便自石中甦醒，拳腳沉重如碑石砸落，煞氣難以撼動其分毫。' },
  { zone: 'w-renjie-zhuimo', room: 'zhuimo-ancient-demon-altar', key: 'ancient-altar-demon-puppet', name: '封印古魔傀', level: 620, title: '古魔封印壇鎮壇古傀', kind: 'beast', desc: '古魔封印壇上鎮守封印的古魔傀儡，周身魔紋暗淡却仍流轉著上古煞氣，一舉一動皆有古魔餘威。' },
  { zone: 'w-renjie-beiji', room: 'beiji-beast-plain', key: 'beiji-plain-ice-wolf', name: '極北冰原狼王', level: 780, title: '極北妖獸原冰狼王', kind: 'beast', desc: '率領冰狼群橫行極北妖獸原的雪白狼王，額生冰晶獨角，仰天一嘯便捲起漫天風雪。' },
  { zone: 'w-renjie-beiji', room: 'beiji-ice-sea-altar', key: 'icesea-altar-frost-spirit', name: '冰海寒壇霜魅', level: 800, title: '冰海寒壇霜魅', kind: 'beast', desc: '冰海寒壇寒氣所化的霜魅，人形冰影在海風中時聚時散，笑聲清冷，呼出的寒氣能將法寶靈光凍裂。' },
  { zone: 'w-renjie-beiji', room: 'xutian-outpost', key: 'xutian-outpost-puppet', name: '虛天殿前哨古傀', level: 840, title: '虛天殿前哨古傀', kind: 'beast', desc: '鎮守極北虛天殿前哨的上古傀儡，甲胄上凝著萬年霜華，聞警即動，鐵拳裹著冰火殘威。' },
  { zone: 'w-renjie-wubianhai', room: 'wubian-mist-channel', key: 'mist-channel-fog-beast', name: '迷霧航道霧獸', level: 830, title: '無邊海迷霧航道霧獸', kind: 'beast', desc: '隱身於無邊海迷霧航道濃霧中的妖獸，唯見一雙幽綠獸瞳浮動，撲面而來的水腥霧氣令人神魂昏沉。' },
  { zone: 'w-renjie-wubianhai', room: 'wubian-island', key: 'wubian-island-hermit', name: '無邊海孤島散修', level: 840, title: '無邊海孤島避世散修', kind: 'human', desc: '避居無邊海孤島的散修，衣袍破舊却眼神銳利，常年與海獸搏殺，出手狠辣不講情面。' },
  { zone: 'w-renjie-wubianhai', room: 'wubian-storm-eye-array', key: 'storm-array-spirit', name: '古傳送陣陣靈', level: 860, title: '暴風眼古傳送陣陣靈', kind: 'beast', desc: '暴風眼古傳送陣靈光凝聚的陣靈，隨著陣紋明滅忽隱忽現，引動空間亂流牽扯修士身形。' },
  { zone: 'w-renjie-wubianhai', room: 'wubian-tide-cave', key: 'tide-cave-crab-demon', name: '潮穴巨蟹妖', level: 845, title: '無邊海潮穴巨蟹妖', kind: 'beast', desc: '盤踞無邊海潮穴的巨型蟹妖，雙螯開合如鐵閘，甲殼上附著層層海苔與碎貝，橫行處潮水翻湧。' },
  { zone: 'w-renjie-wubianhai', room: 'yinming-beast-valley', key: 'yinming-valley-soul-beast', name: '陰冥獸谷噬魂獸', level: 870, title: '陰冥獸谷噬魂獸', kind: 'beast', desc: '遊蕩陰冥獸谷的噬魂妖獸，形似無毛巨犬，脊背燃著幽綠鬼火，專噬修士神魂與靈光。' },
  { zone: 'w-renjie-wubianhai', room: 'yinming-ghost-mist-rift', key: 'ghostmist-rift-wraith', name: '鬼霧裂口怨靈', level: 880, title: '鬼霧裂口怨靈', kind: 'beast', desc: '鬼霧裂口中徘徊不散的怨靈，哭聲忽遠忽近，陰風掠過便抽走活人一絲陽氣。' },
  { zone: 'w-renjie-wubianhai', room: 'yinming-ferry', key: 'yinming-ferry-boatman', name: '陰冥渡船擺渡人', level: 890, title: '陰冥渡船擺渡人', kind: 'human', desc: '撐著烏篷船的陰冥擺渡人，斗笠壓得很低，只露出一截青灰下巴；船資是靈石，也是陽壽。' },
  { zone: 'w-renjie-wubianhai', room: 'yinming-altar', key: 'yinming-altar-soul-guard', name: '陰冥祭台魂衛', level: 900, title: '陰冥祭台魂衛', kind: 'beast', desc: '守護陰冥祭台的古魂衛，手持殘破魂幡，幡動間陰氣凝成鎖鏈缠向來者。' },
  { zone: 'w-renjie-wubianhai', room: 'yinming-bone-waste', key: 'yinming-bone-ossuary', name: '陰冥骨原骨妖', level: 910, title: '陰冥骨原骨妖', kind: 'beast', desc: '陰冥骨原無盡枯骨中爬起的骨妖，骨架拼湊如獸，眼眶中兩點魂火死死盯著生人。' },

  // ── v127 人界擴容 10 房常規怪（天南 2／極北 4／無邊海 4）L620–L895 ──────────
  { zone: 'w-renjie-tiannan', room: 'luoyun-pill-pavilion', key: 'luoyun-pill-guard-puppet', name: '千年靈草守護傀儡', level: 620, title: '落雲宗百草丹閣千年靈草守護傀儡', kind: 'beast', desc: '鎮守落雲宗百草丹閣靈草圃的千年古傀，木石為骨、靈草根鬚為筋，爐火餘威未散，凡伸手採藥者必遭其藤刃招呼。' },
  { zone: 'w-renjie-tiannan', room: 'gujian-sword-ridge', key: 'gujian-trial-disciple', name: '古劍門劍修弟子', level: 680, title: '古劍門試劍崖劍修弟子', kind: 'human', desc: '古劍門試劍崖上試劍的內門弟子，青衫負劍、鋒芒內斂，見外來修士登崖便拔劍相邀切磋，一出手便是古劍九霄劍意。' },
  { zone: 'w-renjie-beiji', room: 'xiaoji-hanli-spire', key: 'hanli-spire-ice-puppet', name: '寒冰傀儡', level: 800, title: '小極宮玄冰塔寒冰傀儡', kind: 'beast', desc: '小極宮玄冰塔中盤踞的寒冰傀儡，通體由千年玄冰凝成，關節間冰棱流轉，踏步便有霜環擴散，靠近塔心者立被冰刃穿身。' },
  { zone: 'w-renjie-beiji', room: 'xiaoji-jade-spring', key: 'jade-spring-frost-butterfly', name: '冰霜靈蝶', level: 765, title: '冰閣靈乳泉冰霜靈蝶', kind: 'beast', desc: '繞著冰閣靈乳泉泉眼翩飛的冰霜靈蝶，翼粉如霜雪，振翅落下點點寒露；受驚時群起撲面，寒毒入體經脈凝滯。' },
  { zone: 'w-renjie-beiji', room: 'beiji-aurora-glacier', key: 'aurora-glacier-snow-ape', name: '極北雪猿', level: 790, title: '極光寒冰川極北雪猿', kind: 'beast', desc: '盤踞極光寒冰川的雪白巨猿，毛皮厚密如裘，拳掌砸落冰川崩裂；極光流轉之夜雙目映出寒芒，嚎聲可傳數十里。' },
  { zone: 'w-renjie-beiji', room: 'xutian-seal-altar', key: 'xutian-seal-residual-spirit', name: '虛天封禁殘靈', level: 830, title: '虛天封禁台禁制殘靈', kind: 'beast', desc: '虛天封禁台古禁制崩散後遺留的殘靈，形貌如破碎符文聚合，靠近封禁台者神魂便被靈光牽引，禁制餘威護體難以擊散。' },
  { zone: 'w-renjie-wubianhai', room: 'wubian-reef-beacon', key: 'reef-beacon-mist-crab', name: '海霧妖蟹', level: 835, title: '迷霧礁石燈塔海霧妖蟹', kind: 'beast', desc: '攀附迷霧礁石燈塔基座的巨螯妖蟹，甲殼覆滿鹽晶與海霧，雙螯如鐵閘開合，引航燈火一暗便成群爬出礁縫。' },
  { zone: 'w-renjie-wubianhai', room: 'wubian-whirlpool-abyss', key: 'whirlpool-abyss-thunder-eel', name: '深海雷電鰻', level: 865, title: '暴風眼旋渦深淵深海雷電鰻', kind: 'beast', desc: '潛游暴風眼旋渦深淵的巨鰻，背脊電紋隨著旋流明滅，探出水面噴吐雷弧，旋渦水柱被電光劈得轟鳴作響。' },
  { zone: 'w-renjie-wubianhai', room: 'yinming-ghost-dock', key: 'yinming-dock-ghost-soldier', name: '陰冥渡口鬼卒', level: 885, title: '陰冥鬼渡口鬼卒', kind: 'human', desc: '把守陰冥鬼渡口的陰兵鬼卒，甲胄殘破、面目青灰，手持鏽蝕長戟盤查渡客，無引魂帖者一律攔下索取陽壽過渡資。' },
  { zone: 'w-renjie-wubianhai', room: 'yinming-soul-tomb', key: 'soul-tomb-fiend-corpse', name: '陰冥煞屍', level: 895, title: '陰冥聚魂塚陰冥煞屍', kind: 'beast', desc: '自陰冥聚魂塚魂土中爬出的煞屍，周身纏繞聚而不散的陰魂，指爪烏黑帶煞，屍氣過處草木枯敗，修士靈力亦被抽蝕。' },
  { zone: 'w-renjie-zhengdao', room: 'huanglong-trade-plaza', key: 'huanglong-trade-attendant', name: '黃龍山交易會執事', level: 640, title: '黃龍山交易會執事', kind: 'human', desc: '黃龍山交易會廣場上維持秩序的執事，青衫束帶、手持會牌，替元嬰修士登記寄售古寶材料，對鬧事者立時逐出會場。' },
]);

export const RENJIE_WILDLIFE_NAMES = Object.freeze(WILDLIFE.map((x) => x.name));

function wildDrops(level, kind) {
  if (kind === 'human') {
    return [
      { item: 'common/salve', chance: 0.28 },
      { item: 'common/neili-pill', chance: 0.12 },
      ...(level >= 600 ? [{ item: 'renjie/zhuji-dan', chance: 0.06 }] : []),
    ];
  }
  return [
    { item: 'common/beast-hide', chance: 0.35 },
    { item: 'common/dry-ration', chance: 0.18 },
    ...(level >= 230 ? [{ item: 'renjie/zhuji-dan', chance: 0.08 }] : []),
    ...(level >= 450 ? [{ item: 'common/neili-pill', chance: 0.18 }] : []),
  ];
}

function wildAbility(name, level, kind) {
  if (kind === 'beast') {
    return [
      { name: `${name}・撲噬`, kind: 'damage', mult: 1.35, chance: 0.14, msg: '$N低吼一聲猛然撲上，利爪直取$n要害！' },
      ...(level >= 20 ? [{ name: `${name}・凶煞威壓`, kind: 'busy', rounds: 1, chance: 0.06, msg: '$N凶威一放，$n一時氣息凝滯！' }] : []),
    ];
  }
  return [
    { name: `${name}・狠手`, kind: 'damage', mult: 1.3, chance: 0.12, msg: '$N咬牙運勁，一招狠手拍向$n！' },
    ...(level >= 500 ? [{ name: `${name}・靈光護體`, kind: 'heal', amount: 0.1, chance: 0.08, msg: '$N靈光一轉，傷勢稍緩。' }] : []),
  ];
}

function defaultHumanAbilities(name, level) {
  const out = [
    { name: `${name}・催勁一擊`, kind: 'damage', mult: 1.3, chance: 0.12, msg: '$N催動護體靈光，一招直取$n的$l！' },
  ];
  if (level >= 600) {
    out.push({ name: `${name}・護體靈罩`, kind: 'heal', amount: 0.08, chance: 0.08, msg: '$N靈罩一閃，護住心脈。' });
  }
  return out;
}

function defaultDropsFor(level, opts = {}) {
  if (Array.isArray(opts.drops)) return opts.drops.map((d) => (typeof d === 'string' ? { item: d, chance: 0.6 } : d));
  const base = [{ item: 'common/neili-pill', chance: 0.3 }];
  if (level >= 230) base.unshift({ item: 'renjie/zhuji-dan', chance: 0.18 });
  else base.unshift({ item: 'common/salve', chance: 0.3 });
  return base;
}

function defaultDesc(name, title, level, opts = {}) {
  if (opts.desc) return opts.desc;
  return `${title || '人界修士'}${name}，修為約 L${level}（${opts.zoneName || '人界'}）。${opts.lore || '他熟知本地掌故、險地與機緣，也明白人界靈氣稀薄、步步爭命的道理。'}`;
}

function makeNpc(zone, key, name, level, opts = {}) {
  const monster = !!opts.monster;
  const cat = opts.cat || (opts.sect ? sectCat(opts.arts) : 'unarmed');
  const skills = opts.skills || (monster
    ? { force: level, dodge: level, parry: level, [cat]: level }
    : { force: level, spells: level, dodge: level, parry: level, literate: Math.min(level, 150) });
  // v125：門派掌門／副手帶本派獨立功法（RENJIE_SECT_ARTS），enable 指向本派藝術。
  const sectArts = opts.sectFamily ? (RENJIE_SECT_ARTS[opts.sectFamily] || []).filter((a) => RENJIE_ARTS[a]) : [];
  for (const a of sectArts) skills[a] = level;
  const enable = sectArts.length ? renjieEnableForArts(sectArts) : {};
  const drops = defaultDropsFor(level, opts);
  const flags = [...new Set([
    'spar',
    ...(monster && opts.kind !== 'human' ? ['animal'] : []),
    ...(opts.flags || []),
  ])];
  const abilities = Array.isArray(opts.abilities) ? opts.abilities : (monster ? wildAbility(name, level, opts.kind || 'beast') : defaultHumanAbilities(name, level));
  const attackMsgs = opts.attackMsgs || (monster
    ? [
      `$N低吼一聲，張口撲向$n的$l！`,
      `$N身形一縱，利爪掃向$n的$l！`,
      `$N凶性大發，狠狠撞向$n的$l！`,
    ]
    : [
      `$N催動護體靈光，一掌拍向$n的$l！`,
      `$N法力一蕩，勁風直取$n的$l！`,
      `$N腳踏靈紋，法訣引動靈光射向$n的$l！`,
    ]);
  const npc = {
    name, title: opts.title || (monster ? `人界${name}` : `人界${name}`), ids: [name, key, ...(opts.aliases || [])],
    gender: opts.gender || (monster ? (opts.kind === 'human' ? 'male' : 'none') : 'male'),
    level, kind: 'npc', zone,
    flags,
    skills, enable, wear: [], abilities, attackMsgs, drops,
    desc: defaultDesc(name, opts.title, level, opts),
    ...(opts.master ? { master: opts.master } : {}),
    ...(opts.ask ? { ask: opts.ask } : {}),
    ...(opts.shop ? { shop: { sells: opts.shop } } : {}),
    _renjie: true, _v116: true, _lingjie: false,
    ...(opts.v124 ? { _v124: true } : {}),
  };
  return [key, npc];
}

function buildZone(region) {
  const zoneId = region.zone;
  const baseSpecs = ROOM_SPECS[zoneId] || [];
  const adds = ROOM_ADDITIONS[zoneId] || [];
  const layout = ROOM_LAYOUTS[zoneId];
  const specs = layout ? [...baseSpecs] : [...baseSpecs, ...adds.map((a) => [a.id, a.name])];
  if (!baseSpecs.length || specs.length !== region.rooms) throw new Error(`renjie-world: ${zoneId} 房間數不符（${specs.length} ≠ ${region.rooms}）`);
  const center = region.center || [0, 0, 0];
  let coords = {};
  let edges = [];
  if (layout) {
    const placed = new Set();
    const known = new Set(baseSpecs.map(([id]) => id));
    layout.rows.forEach((row, r) => {
      row.forEach((rid, c) => {
        if (!rid) return;
        if (!known.has(rid)) throw new Error(`renjie-world: ${zoneId} 布局房 ${rid} 未列於 ROOM_SPECS`);
        if (placed.has(rid)) throw new Error(`renjie-world: ${zoneId} 布局房 ${rid} 重複放置`);
        placed.add(rid);
        coords[rid] = [layout.x0 + c, layout.y0 - r];
      });
    });
    for (const rid of known) if (!placed.has(rid)) throw new Error(`renjie-world: ${zoneId} 布局漏置 ${rid}`);
    const at = (r, c) => (layout.rows[r] && layout.rows[r][c]) || null;
    layout.rows.forEach((row, r) => row.forEach((rid, c) => {
      if (!rid) return;
      const east = at(r, c + 1);
      if (east) edges.push([rid, east]);
      const south = at(r + 1, c);
      if (south) edges.push([rid, south]);
    }));
  } else {
    const ids = baseSpecs.map(([id]) => id);
    const res = gridLayout(ids, GRID[zoneId], center);
    coords = res.coords; edges = res.edges;
    for (const a of adds) {
      if (coords[a.id]) throw new Error(`renjie-world: ${zoneId} 新房 ${a.id} 與既有房重名`);
      if (!ids.includes(a.link)) throw new Error(`renjie-world: ${zoneId} 新房 ${a.id} 接鄰房 ${a.link} 不存在`);
      coords[a.id] = [a.x, a.y];
      edges.push([a.id, a.link]);
    }
  }
  // v130：座標帶檢核（板塊內房不得超出互斥全域座標帶）＋板塊內座標不得重複。
  const band = region.band;
  const seenXY = new Map();
  for (const [rid, [x, y]] of Object.entries(coords)) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error(`renjie-world: ${zoneId} ${rid} 座標非有限數`);
    if (band && (x < band.x[0] || x > band.x[1] || y < band.y[0] || y > band.y[1])) {
      throw new Error(`renjie-world: ${zoneId} ${rid} 座標 (${x},${y}) 超出座標帶 x[${band.x}] y[${band.y}]`);
    }
    const xy = `${x},${y}`;
    if (seenXY.has(xy)) throw new Error(`renjie-world: ${zoneId} 座標重複 ${xy}：${seenXY.get(xy)}／${rid}`);
    seenXY.set(xy, rid);
  }
  const rooms = {};
  for (const [rid, name] of specs) {
    rooms[rid] = {
      id: rid, name, zone: zoneId, flags: flagsFor(rid, name), aura: 'mortal_thin',
      desc: `${region.name}・${name}——${region.desc}`,
      details: { 地勢: `${name}位於${region.name}（${region.levels}）境內。`, 傳聞: `${region.name}藏有人界奇物、秘笈與靈寵機緣；人界靈氣稀薄（mortal_thin），修煉更須步步為營。` },
      exits: {}, spawns: [], portals: [],
      x: coords[rid][0], y: coords[rid][1], z: center[2] || 0, floor: center[2] || 0, block: zoneId, levelBand: region.levels,
    };
  }
  for (const [a, b] of edges) {
    const d = dirBetween(coords[a], coords[b]);
    if (!d || rooms[a].exits[d] || rooms[b].exits[REV[d]]) throw new Error(`renjie-world: ${zoneId} ${a}↔${b} 方向衝突`);
    rooms[a].exits[d] = `${zoneId}/${b}`;
    rooms[b].exits[REV[d]] = `${zoneId}/${a}`;
  }
  return { id: zoneId, name: region.name, block: zoneId, region: region.name, aura: 'mortal_thin', rooms, npcs: {}, items: {} };
}

const seenNames = new Set();
const zoneDefs = RENJIE_ZONE_IDS.map((zoneId) => buildZone(RENJIE_ZONE_META.find((r) => r.zone === zoneId)));

function addNpc(zoneId, rid, key, name, level, opts = {}) {
  const zone = zoneDefs.find((z) => z.id === zoneId);
  if (!zone || !zone.rooms[rid]) return false;
  if (seenNames.has(name)) return false;
  let safeName = name;
  if (safeName.includes('赤煞')) safeName = safeName.replace('赤煞', '赤火');
  if (safeName === '白果兒') safeName = '白果仙子';
  if (seenNames.has(safeName)) return false;
  const [k, def] = makeNpc(zoneId, key, safeName, level, {
    ...opts, zoneName: zone.name,
    ...(safeName === name ? {} : { aliases: [...(opts.aliases || []), name] }),
  });
  seenNames.add(safeName);
  zone.npcs[k] = def;
  zone.rooms[rid].spawns.push({ npc: k, max: opts.maxSpawn || 1 });
  return true;
}

for (const sect of RENJIE_SECTS) {
  const tiers = RENJIE_SECT_TIERS[sect.id];
  if (!tiers) throw new Error(`renjie-world: ${sect.id} 缺少師承階梯資料`);
  const cat = primaryCatOfArt(RENJIE_SECT_ENTRY[sect.id]) || primaryCatOfArt(RENJIE_SECT_FORCE[sect.id]) || 'spells';
  const arts = sect.arts.join('、');
  const r2 = tiers.rank2;
  const [z2, room2] = String(r2.room || '').split('/');
  const m2 = masterFor(sect, r2.level, 2, r2.extraTeaches);
  const ok2 = addNpc(z2, room2, `${sect.id}-master`, r2.name, r2.level, {
    title: r2.title || `${sect.name}掌門`,
    flags: ['boss', 'main'],
    sect: true, sectFamily: sect.id, arts, cat,
    desc: `${sect.name}掌門${r2.name}（${sect.region}），修為 L${r2.level}；坐鎮本派深處，鎮派內功與絕學「${arts}」盡得真傳，門下弟子遍及${sect.region}，威望素著。`,
    master: m2,
    skills: { ...m2.teaches },
    drops: [...(r2.drops || []), `renjie/${sect.id}-manual`, `renjie/${sect.id}-token`],
    ask: { 門派: `${sect.name}（${sect.region}）：掌門 ${r2.name}，入門師尊 ${tiers.rank1.map((m) => m.name).join('、')}；絕學 ${arts}。` },
  });
  if (!ok2) throw new Error(`renjie-world: ${sect.id} 掌門 ${r2.name} 未掛入 ${r2.room}`);
  tiers.rank1.forEach((m, i) => {
    const [z1, room1] = String(m.room || '').split('/');
    const key = i === 0 ? `${sect.id}-leader` : `${sect.id}-rank1-${i}`;
    const m1 = masterFor(sect, m.level, 1, m.extraTeaches);
    const ok = addNpc(z1, room1, key, m.name, m.level, {
      title: m.title || `${sect.name}入門師尊`,
      flags: ['elite', 'main'],
      sect: true, sectFamily: sect.id, arts, cat,
      desc: `${sect.name}${m.title || '入門師尊'}${m.name}（${sect.region}），L${m.level}；駐守本派山門／外殿，傳授基本功、鎮派內功與入門武學，並派發師門差事。`,
      master: m1,
      skills: { ...m1.teaches },
      ...(m.drops ? { drops: m.drops } : {}),
    });
    if (!ok) throw new Error(`renjie-world: ${sect.id} 師尊 ${m.name} 未掛入 ${m.room}`);
  });
}

for (const w of RENJIE_WOMEN) {
  const [zoneId, rid] = String(w.room || '').split('/');
  const ok = addNpc(zoneId, rid, `woman-${w.id}`, womanBase(w.name), w.level, {
    gender: 'female', title: w.title, flags: ['boss', 'main', 'renjie-woman'],
    desc: `${w.title}${womanBase(w.name)}（L${w.level}，${w.body}）：${w.passive}。${w.dualBonus}`,
    drops: ['renjie/zhuji-dan'],
    ask: {
      雙修: `${womanBase(w.name)}：${w.title}（非掌門）。可於此輸入 dualcult ${w.id} 收錄為雙修夥伴；被動：${w.passive}。`,
      顛鳳培元功: `《顛鳳培元功》可將隨行女修功力按比例反哺主角；${womanBase(w.name)}體質加乘 ×${w.mul}。`,
    },
  });
  if (!ok) throw new Error(`renjie-world: 女角 ${w.name} 未掛入房間 ${w.room}`);
}

for (const x of EXTRA_NPCS) addNpc(x.zone, x.room, x.key, x.name, x.level, x);

// v127：14 間原空房補駐點 NPC（與 10 間新房常規怪一併讓 200/200 房皆有生怪）。
for (const x of V127_NPCS) {
  const ok = addNpc(x.zone, x.room, x.key, x.name, x.level, {
    ...x, v124: true,
    ...(x.monster ? { monster: true, kind: x.kind || 'beast', cat: 'unarmed' } : {}),
  });
  if (!ok) throw new Error(`renjie-world: v127 NPC ${x.name} 未掛入 ${x.zone}/${x.room}`);
}

{
  const zone = zoneDefs.find((z) => z.id === RENJIE_SHOP.zone);
  const [key, def] = makeNpc(RENJIE_SHOP.zone, RENJIE_SHOP.key, RENJIE_SHOP.name, RENJIE_SHOP.level, {
    title: '萬寶樓掌櫃', flags: ['shopkeeper', 'guide'],
    shop: RENJIE_ITEMS.map((x) => x.id),
    desc: '萬寶樓掌櫃笑容可掬，貨架自人界奇物、靈寵卵、五色寒焰到《玄天煉器術》一應俱全。',
    ask: { 萬寶樓: '人界第一商樓：奇物、秘笈、靈寵契約與五行補根丹藥皆有標價。', 五色寒焰: '五色寒焰散落小極宮與虛天殿，萬寶樓亦可購得火種。' },
  });
  def.flags = [...new Set([...def.flags, 'shopkeeper'])];
  seenNames.add(RENJIE_SHOP.name);
  zone.npcs[key] = def;
  zone.rooms[RENJIE_SHOP.room].spawns.push({ npc: key, max: 1 });
}

// v125 其餘 8 板塊商店掛載（addNpc：登錄 zone.npcs 並掛入該房 spawns；flags 含 shopkeeper、shop.sells 指向實際物品 proto）。
for (const s of RENJIE_SHOPS) {
  const ok = addNpc(s.zone, s.room, s.key, s.name, s.level, {
    title: s.title, flags: ['shopkeeper', ...(s.flags || [])],
    shop: s.sells, desc: s.desc, ask: s.ask,
  });
  if (!ok) throw new Error(`renjie-world: 商店 ${s.name} 未掛入 ${s.zone}/${s.room}`);
}

// v140：太南小會坊市（安全區）《顛鳳培元功》玉簡事件 NPC（任務邏輯見 partner.onAsk）。
{
  const ok = addNpc('w-renjie-jingzhou', 'tainan-market', 'tainan-jade-broker', '玉簡掮客・老七', 40, {
    title: '太南小會玉簡掮客', flags: ['guide'], aliases: ['老七', '玉簡掮客', '掮客'],
    desc: '蹲在太南小會坊市牆角、攤開油布的瘦老頭，布上只擺幾枚舊玉簡；據說早年在合歡宗雜役房當過差，手裡還藏著一枚《顛鳳培元功》殘傳舊簡。',
    ask: { 顛鳳: 'ask 老七 about 玉簡，替我跑個腿，舊簡便歸你。', 玉簡: '練氣期也能參悟的雙修舊簡，一枚而已，要的話 ask 老七 about 玉簡 接事。' },
  });
  if (!ok) throw new Error('renjie-world: 玉簡掮客・老七 未掛入 tainan-market');
}

// v124 P2：常規怪（L1–L39 新手怪＋空房練功怪）入駐。
for (const w of WILDLIFE) {
  const ok = addNpc(w.zone, w.room, w.key, w.name, w.level, {
    title: w.title, monster: true, kind: w.kind || 'beast', cat: w.cat || 'unarmed',
    desc: w.desc, flags: w.flags, drops: w.drops || wildDrops(w.level, w.kind || 'beast'),
    abilities: w.abilities, v124: true, maxSpawn: w.maxSpawn || 1,
  });
  if (!ok) throw new Error(`renjie-world: 常規怪 ${w.name} 未掛入 ${w.zone}/${w.room}`);
}

for (const [zoneId, from, to, dir] of EXTRA_EXITS) {
  const zone = zoneDefs.find((z) => z.id === zoneId);
  const a = zone?.rooms[from], b = zone?.rooms[to];
  if (!a || !b) continue;
  if (a.exits[dir] || b.exits[REV[dir]]) continue;
  a.exits[dir] = `${zoneId}/${to}`;
  if (dir === 'down') b.z = (a.z || 0) - 1;
  else if (dir === 'up') b.z = (a.z || 0) + 1;
  b.exits[REV[dir]] = `${zoneId}/${from}`;
}

export const RENJIE_ZONE_DEFS = Object.freeze(zoneDefs);
export const RENJIE_NPC_IDS = Object.freeze(
  zoneDefs.flatMap((z) => Object.keys(z.npcs).map((k) => `${z.id}/${k}`)),
);
export const RENJIE_WOMAN_ROOMS = Object.freeze(
  Object.fromEntries(RENJIE_WOMEN.map((w) => [w.id, w.room])),
);
export const RENJIE_GEOGRAPHY = Object.freeze(Object.fromEntries(
  zoneDefs.map((z) => [z.id, Object.freeze({
    name: z.name,
    coords: Object.freeze(Object.fromEntries(Object.values(z.rooms).map((r) => [r.id, [r.x, r.y]]))),
    exits: Object.freeze(Object.fromEntries(Object.values(z.rooms).map((r) => [r.id, Object.freeze({ ...r.exits })]))),
  })]),
));

/**
 * 掛載人界篇 11 板塊 200 房（v127 擴容）、25 門派、17 女角、全部 renjie 奇物與常規怪。冪等。
 */
export function installRenjieWorld(world) {
  if (!world?.protos) return { rooms: 0, portals: 0, zones: 0 };
  if (world.renjieInstalled) return { rooms: world.renjieRoomCount || RENJIE_ROOM_COUNT, portals: world.renjiePortalCount || 0, zones: RENJIE_ZONE_IDS.length };
  installRenjieItems(world);
  // v125：人界 25 派獨立功法表（RENJIE_ARTS）注入世界技能表，師尊 teachings／NPC skills 才能通過 world.validate。
  if (!world.content) world.content = {};
  if (!world.content.skills) world.content.skills = {};
  installRenjieArts(world.content.skills);
  world.renjieInstalled = true;
  // v124：25 門派接入標準 sect 系統（純靈界世界由 world.validate 略過非 lj- 家族；非純世界於此註冊後 home 已存在）。
  Object.assign(FAMILIES, RENJIE_SECT_FAMILIES);
  for (const zone of RENJIE_ZONE_DEFS) {
    if (!world.zones.has(zone.id)) world.mountZone(zone, { reset: false });
  }
  for (const zone of RENJIE_ZONE_DEFS) {
    const mounted = world.zones.get(zone.id);
    if (mounted) world.resetZone(mounted);
  }
  // v130：純靈界單機版不再剝離人界 25 派功法——師尊（rank1／掌門 rank2）完整傳授本派鎮派內功與 2 門武學，
  let portals = 0;
  for (const [from, to] of PORTAL_LINKS) {
    const a = world.room(from), b = world.room(to);
    if (!a || !b) continue;
    if (!a.portals.some((p) => p.to === to)) { a.portals.push({ to, label: `傳送至${b.name}`, kind: 'teleport' }); portals++; }
    if (!b.portals.some((p) => p.to === from)) { b.portals.push({ to: from, label: `傳送至${a.name}`, kind: 'teleport' }); portals++; }
  }
  // v124：舊 full id 別名（舊存檔 savedLocation／舊指令／故事引用相容）。
  if (!world.roomAliases) world.roomAliases = new Map();
  for (const [oldId, newId] of Object.entries(RENJIE_ROOM_ALIASES)) if (world.rooms.has(newId)) world.roomAliases.set(oldId, newId);
  world.renjieRoomCount = RENJIE_ZONE_DEFS.reduce((n, z) => n + Object.keys(z.rooms).length, 0);
  world.renjiePortalCount = portals;
  world.renjieZoneIds = [...RENJIE_ZONE_IDS];
  world.renjieNpcIds = [...RENJIE_NPC_IDS];
  world.renjieWildlifeCount = WILDLIFE.length;
  return { rooms: world.renjieRoomCount, portals, zones: RENJIE_ZONE_IDS.length };
}

export default RENJIE_ZONE_DEFS;

