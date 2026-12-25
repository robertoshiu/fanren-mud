// v133 人界 13 板塊／246 房／26 派（拆分天南・太真門 rj-taizhen 與大晉・太一門 rj-taiyi-mortal）。
// 13 板塊各佔互斥全域座標帶（x,y），總覽圖跨區 0 重疊格；板塊內相對拓撲不變，板塊間僅傳送陣。
export const RENJIE_ZONE_META = Object.freeze([
  { zone: 'w-renjie-jingzhou', no: 1, name: '天南・越國與溪國', levels: 'L1–L120', rooms: 26, center: [-9, -17, 0], band: { x: [-12, -6], y: [-20, -14] }, desc: '凡人開局起點：越國七玄門外院、神手谷、嘉元城墨府、太南小會坊市與溪國邊城（2D 羅盤 +X,+Y 真實地理）。' },
  { zone: 'w-renjie-yueguo', no: 2, name: '越國七派與血色禁地', levels: 'L80–L580', rooms: 26, center: [1, -7, 0], band: { x: [-2, 4], y: [-10, -4] }, desc: '越國七派（黃楓谷、掩月宗、靈獸山）、血色禁地入口／遇險林／地河／外障、付家莊園與元武邊境；五方山門以官道緩衝拉開 2–3 格（2D 羅盤 +X,-Y）。' },
  { zone: 'w-renjie-tiannan', no: 3, name: '天南・雲夢山與九國盟', levels: 'L230–L950', rooms: 18, center: [0, 4, 0], band: { x: [-2, 6], y: [0, 7] }, desc: '天南雲夢山：落雲宗（山門／大殿／百草丹閣／慕沛靈別院／百靈峰頂）、古劍門（山門／劍閣／試劍崖／問劍峰）、百巧院（山門／煉器閣／烈火丹器殿／千機試傀場），九國盟傳驛、雲夢古道、雲夢坊市、雲夢澤與雲夢湖心島（2D 羅盤中心）。' },
  { zone: 'w-renjie-modao', no: 4, name: '天南・魔道六宗腹地', levels: 'L230–L950', rooms: 22, center: [-8, 6, 0], band: { x: [-12, -4], y: [2, 9] }, desc: '天南魔道六宗腹地：合歡宗（紅粉山門／媚香靈園／顛鳳秘殿／合歡老魔密室）、鬼靈門（黑霧山門／血靈池／百鬼殿／幽冥鬼谷）、魔焰門（熔岩山口／煉火壇／修羅火窟／六陰秘窟）、御靈宗（百獸山門／靈蟲飼谷／萬獸殿／御靈長老殿）、化意門（毒瘴山門／毒聖藥圃／化意大殿／化意閉關崖），以及魔道六宗會盟台與黑煞暗市（2D 羅盤西北）。' },
  { zone: 'w-renjie-zhengdao', no: 5, name: '天南・正道盟與黃龍山', levels: 'L230–L950', rooms: 16, center: [-8, -4, 0], band: { x: [-12, -4], y: [-10, -3] }, desc: '天南正道盟與黃龍山：太真門（山門／赤陽劍坪／正陽殿／純陽金台／至陽靜室）、天道盟萬法門（山門／正道演武場／萬法殿／萬法藏經樓／萬法總壇），黃龍山交易會廣場、黃龍靈脈谷、正魔邊界古關、天南傳送大陣與天南邊境斥候營（2D 羅盤西南）。' },
  { zone: 'w-renjie-zhuimo', no: 6, name: '墜魔谷禁地', levels: 'L230–L950', rooms: 14, center: [11, 9, 0], band: { x: [8, 14], y: [6, 12] }, desc: '墜魔谷外圍禁地：谷口、靈燭果古樹、柳眉魔變池、北極元晶冰脈、磁光獸脈、昊陰冰川、深礦，以及靈眼之泉、空間裂縫、古魔封印壇、古市、枯骨妖林、血煞泥沼、鎮魔石碑（2D 羅盤東北）。' },
  { zone: 'w-renjie-mulan', no: 7, name: '慕蘭＆突兀大草原', levels: 'L666–L986', rooms: 18, center: [-19, -7, 0], band: { x: [-22, -16], y: [-10, -4] }, desc: '邊境要塞、聖禽祭壇三神師、樂上師聖女帳、突兀草原與隱藏田鍾神師秘窟（2D 羅盤正西）。' },
  { zone: 'w-renjie-neixinghai', no: 8, name: '亂星海・內星海', levels: 'L400–L940', rooms: 18, center: [15, -11, 0], band: { x: [12, 18], y: [-14, -8] }, desc: '天星城垂直聖山諸房、魁星島、妙音門、逆星盟與星宮大戰海域（2D 羅盤東南）。' },
  { zone: 'w-renjie-waixinghai', no: 9, name: '亂星海・外星海', levels: 'L459–L920', rooms: 16, center: [25, -14, 0], band: { x: [22, 28], y: [-18, -12] }, desc: '極陰島與玄骨囚牢、外星海深水航道與妖獸礁區（拉開兩島海域）、裂風妖島、萬法島、青陽門、金蛟王秘窟與虛天殿立體秘境（2D 羅盤遠東南）。' },
  { zone: 'w-renjie-dajin', no: 10, name: '大晉皇朝', levels: 'L666–L1050', rooms: 26, center: [-17, 14, 0], band: { x: [-20, -14], y: [12, 18] }, desc: '大晉皇都、太一門（玄青子／白老怪）、大衍神君殘魂、千竹山、陰羅宗、天魔宗與昆吾山前殿（2D 羅盤西北）。' },
  { zone: 'w-renjie-beiji', no: 11, name: '極北冰原・小極宮', levels: 'L750–L1110', rooms: 16, center: [-1, 24, 0], band: { x: [-4, 2], y: [22, 26] }, desc: '小極宮寒驪台、玄冰塔、虛靈殿五焰戰場、冰閣與靈乳泉、六翼霜蚣冰穴、白瑤怡別院、白果兒隱居谷，以及極北妖獸原、極光寒冰川、冰海寒壇、虛天封禁台與虛天殿前哨（2D 羅盤正北）。' },
  { zone: 'w-renjie-kunwu', no: 12, name: '大晉・昆吾山與空間節點', levels: 'L850–L1110', rooms: 16, center: [-17, 5, 0], band: { x: [-20, -14], y: [2, 8] }, desc: '昆吾山古藥園、鑄靈堂、地宮、鎮魔塔五層、無邊海渡口與陰冥之地入口／魂河，以及空間節點暴風眼與飛昇裂隙（2D 羅盤西偏北）。' },
  { zone: 'w-renjie-wubianhai', no: 13, name: '無邊海與陰冥之地', levels: 'L830–L1000', rooms: 14, center: [15, -1, 0], band: { x: [12, 18], y: [-4, 2] }, desc: '無邊海迷霧航道、礁石燈塔、渡船碼頭、孤島、潮穴與暴風眼古傳送陣／旋渦深淵；陰冥獸谷、鬼霧裂口、陰冥渡船與鬼渡口、陰冥祭台、聚魂塚與陰冥骨原（2D 羅盤正東跨海動線）。' },
]);

// 26 派人界師承：rank2 掌門（原著老祖／宗主）鎮守門派深處；rank1 入門師尊教基本功與入門武學。
const SECT_DEFS = [
  {
    id: 'rj-huangfeng', name: '黃楓谷', region: '越國・天南七派',
    arts: ['真陽訣', '三轉重元功', '青元劍訣'],
    rank2: { name: '令狐老祖', level: 860, room: 'w-renjie-yueguo/linghu-cliff', title: '黃楓谷掌門' },
    rank1: [
      { name: '李化元', level: 520, room: 'w-renjie-yueguo/yuelu-hall', title: '黃楓谷外殿師尊' },
      { name: '雷萬鶴', level: 530, room: 'w-renjie-yueguo/huangfeng-sword-pavilion', title: '黃楓谷劍閣長老' },
      { name: '紅拂', level: 540, room: 'w-renjie-yueguo/hongfu-cave', title: '黃楓谷結丹長老' },
      { name: '鍾靈道', level: 550, room: 'w-renjie-yueguo/huangfeng-gate', title: '黃楓谷代掌門' },
    ],
  },
  {
    id: 'rj-yanyue', name: '掩月宗', region: '越國・天南七派',
    arts: ['素女輪迴功', '素女迴環劍', '輪迴神光'],
    rank2: { name: '掩月大長老', level: 890, room: 'w-renjie-yueguo/yanyue-main-hall', title: '掩月宗掌門' },
    rank1: [
      { name: '穹老怪', level: 870, room: 'w-renjie-yueguo/yanyue-qiongguai-tower', title: '掩月宗二把手' },
    ],
  },
  {
    id: 'rj-lingshou', name: '靈獸山', region: '越國・天南七派',
    arts: ['御獸訣', '附靈術', '狂暴之術'],
    rank2: { name: '鍾吾長老', level: 510, room: 'w-renjie-yueguo/lingshou-main-hall', title: '靈獸山掌門' },
    rank1: [
      { name: '靈獸大長老', level: 540, room: 'w-renjie-yueguo/lingshou-ancient-forest', title: '靈獸山副掌門' },
    ],
  },
  {
    id: 'rj-luoyun', name: '落雲宗', region: '天南・正道',
    arts: ['百脈煉寶訣・殘篇', '乾浪訣', '落雲劍陣'],
    rank2: { name: '程天坤', level: 750, room: 'w-renjie-tiannan/luoyun-bailing-peak', title: '落雲宗掌門' },
    rank1: [
      { name: '呂洛', level: 730, room: 'w-renjie-tiannan/luoyun-main-hall', title: '落雲宗外殿師尊' },
      { name: '銀光老道', level: 610, room: 'w-renjie-tiannan/luoyun-gate', title: '落雲宗山門長老' },
    ],
  },
  {
    id: 'rj-huayi', name: '化意門', region: '天南・九國盟',
    arts: ['化意毒經', '玄毒霧雲訣', '萬毒化骨掌'],
    rank2: { name: '魏無涯', level: 920, room: 'w-renjie-modao/huayi-weiwuya-cliff', title: '化意門掌門' },
    rank1: [
      { name: '化意二長老', level: 740, room: 'w-renjie-modao/huayi-gate', title: '化意門山門師尊' },
      { name: '毒聖長老', level: 790, room: 'w-renjie-modao/huayi-poison-garden', title: '化意門副門主' },
    ],
  },
  {
    id: 'rj-gujian', name: '古劍門', region: '天南・正道',
    arts: ['古劍心訣', '雪風劍法', '太白化氣手'],
    rank2: { name: '劍元長老', level: 710, room: 'w-renjie-tiannan/gujian-elder-peak', title: '古劍門掌門' },
    rank1: [
      { name: '無劍子', level: 680, room: 'w-renjie-tiannan/gujian-main-hall', title: '古劍門副掌門' },
      { name: '青鋒真人', level: 620, room: 'w-renjie-tiannan/gujian-gate', title: '古劍門山門師尊' },
    ],
  },
  {
    id: 'rj-hehuan', name: '合歡宗', region: '天南・魔道六宗',
    arts: ['顛鳳培元功', '玄月吸陰功', '合歡大法'],
    rank2: { name: '合歡老魔', level: 920, room: 'w-renjie-modao/hehuan-inner-sanctum', title: '合歡宗掌門' },
    rank1: [
      { name: '紅粉老婦', level: 720, room: 'w-renjie-modao/hehuan-gate', title: '合歡宗山門師尊' },
      { name: '雲露老魔', level: 860, room: 'w-renjie-modao/hehuan-secret-hall', title: '合歡宗副宗主' },
    ],
  },
  {
    id: 'rj-guiling', name: '鬼靈門', region: '天南・魔道六宗',
    arts: ['萬靈真經', '血靈大法', '血靈魔煞'],
    rank2: { name: '王天古', level: 740, room: 'w-renjie-modao/guiling-abyss', title: '鬼靈門掌門' },
    rank1: [
      { name: '王蟬', level: 620, room: 'w-renjie-modao/guiling-main-hall', title: '鬼靈門少門主' },
      { name: '王天勝', level: 680, room: 'w-renjie-modao/guiling-gate', title: '鬼靈門長老' },
    ],
  },
  {
    id: 'rj-moyan', name: '魔焰門', region: '天南・魔道六宗',
    arts: ['魔焰真火訣', '赤魔焚元術', '魔焰噬心掌'],
    rank2: { name: '六陰祖師', level: 690, room: 'w-renjie-modao/moyan-liuyin-cave', title: '魔焰門掌門' },
    rank1: [
      { name: '魔焰長老', level: 730, room: 'w-renjie-modao/moyan-fire-cave', title: '魔焰門護法' },
      { name: '赤煞長老', level: 630, room: 'w-renjie-modao/moyan-pass', title: '魔焰門山門師尊' },
    ],
  },
  {
    id: 'rj-yuling', name: '御靈宗', region: '天南・魔道六宗',
    arts: ['御靈心經', '蟲甲術', '炫光化物訣'],
    rank2: { name: '東門圖', level: 750, room: 'w-renjie-modao/yuling-elder-hall', title: '御靈宗掌門' },
    rank1: [
      { name: '至木長老', level: 720, room: 'w-renjie-modao/yuling-gate', title: '御靈宗山門師尊' },
    ],
  },
  {
    id: 'rj-taizhen', name: '太真門', region: '天南・正道盟',
    arts: ['太真純陽訣', '太阿純陽劍', '純陽無極印'],
    rank2: { name: '至陽上人', level: 920, room: 'w-renjie-zhengdao/taiyi-zhiyang-chamber', title: '太真門掌門' },
    rank1: [
      { name: '赤陽上人', level: 760, room: 'w-renjie-zhengdao/taiyi-gate', title: '太真門山門師尊' },
      { name: '天陽子', level: 820, room: 'w-renjie-zhengdao/taiyi-main-hall', title: '太真門副門主' },
    ],
  },
  {
    id: 'rj-taiyi-mortal', name: '太一門', region: '大晉・正道魁首',
    arts: ['太一化清訣', '太一玄元劍', '太清鎮魔印'],
    rank2: { name: '白老怪', level: 1010, room: 'w-renjie-dajin/dajin-zhenguo-tower', title: '太一門化神期太上長老' },
    rank1: [
      { name: '玄青子', level: 860, room: 'w-renjie-dajin/dajin-sword-hall', title: '太一門元嬰後期掌門' },
    ],
  },
  {
    id: 'rj-tiandao', name: '天道盟（萬法門）', region: '天南・正道盟',
    arts: ['浩然正氣訣', '天羅真功', '正道伏魔印'],
    rank2: { name: '萬法長老', level: 720, room: 'w-renjie-zhengdao/tiandao-elder-hall', title: '天道盟掌門' },
    rank1: [
      { name: '玄法長老', level: 650, room: 'w-renjie-zhengdao/tiandao-gate', title: '天道盟山門師尊' },
      { name: '天晶真人', level: 700, room: 'w-renjie-zhengdao/tiandao-main-hall', title: '天道盟副盟主' },
    ],
  },
  {
    id: 'rj-baishou', name: '百巧院', region: '天南・正道盟',
    arts: ['百巧千機訣', '百巧流火陣', '赤炎控火術'],
    rank2: { name: '烈火老怪', level: 780, room: 'w-renjie-tiannan/liehuo-danqi-hall', title: '百巧院掌門' },
    rank1: [
      { name: '百巧匠師', level: 560, room: 'w-renjie-tiannan/baishou-forge-pavilion', title: '百巧院煉器長老' },
    ],
  },
  {
    id: 'rj-tianxing', name: '天星宮', region: '亂星海・天星城',
    arts: ['星宮引靈訣', '泰陽訣', '金真功'],
    rank2: { name: '天星雙聖', level: 930, room: 'w-renjie-neixinghai/tianxing-star-palace', title: '天星宮掌門' },
    rank1: [
      { name: '星宮左右護法', level: 790, room: 'w-renjie-neixinghai/tianxing-left-guard-hall', title: '天星宮外殿師尊' },
    ],
  },
  {
    id: 'rj-nixing', name: '逆星盟（六道魔門）', region: '亂星海・逆星總壇',
    arts: ['六極真魔功', '托天魔功', '解體化形術'],
    rank2: { name: '六道極聖', level: 940, room: 'w-renjie-neixinghai/nixing-altar', title: '逆星盟盟主', drops: ['renjie/liudao-moyin'] },
    rank1: [
      { name: '萬三姑', level: 880, room: 'w-renjie-neixinghai/nixing-altar', title: '逆星盟副盟主' },
      { name: '蠻鬍子', level: 850, room: 'w-renjie-neixinghai/xinggong-battle-sea', title: '逆星盟護法' },
    ],
  },
  {
    id: 'rj-miaoyin', name: '妙音門', region: '亂星海・魁星／天星',
    arts: ['妙音清心訣', '妙音天魅訣', '天音攝魂曲'],
    rank2: { name: '范靜梅', level: 580, room: 'w-renjie-neixinghai/miaoyin-main-hall', title: '妙音門掌門' },
    rank1: [
      { name: '卓如婷', level: 560, room: 'w-renjie-neixinghai/miaoyin-ziling-pavilion', title: '妙音門右使' },
    ],
  },
  {
    id: 'rj-yinluo', name: '陰羅宗', region: '大晉・魔道',
    arts: ['天剎真魔功', '血羅罩', '化劫大法'],
    rank2: { name: '乾老魔', level: 925, room: 'w-renjie-dajin/yinluo-underground-gate', title: '陰羅宗掌門', drops: ['renjie/wuzi-tongxin-mo'] },
    rank1: [
      { name: '陰羅四長老', level: 780, room: 'w-renjie-dajin/yinluo-corpse-chamber', title: '陰羅宗副宗主' },
      { name: '鬼面老者', level: 710, room: 'w-renjie-dajin/yinluo-main-hall', title: '陰羅宗煉屍長老' },
    ],
  },
  {
    id: 'rj-xiaoji', name: '小極宮', region: '大晉・北極冰原',
    arts: ['小極冰心訣', '萬載玄冰掌', '玄冰凝煞訣'],
    rank2: { name: '寒驪上人', level: 945, room: 'w-renjie-beiji/xiaoji-hanli-dais', title: '小極宮掌門', drops: ['renjie/ganlan-ding'] },
    rank1: [
      { name: '白瑤怡', level: 850, room: 'w-renjie-beiji/xiaoji-baiyaoyi-hall', title: '小極宮大長老' },
      { name: '玄冰仙子', level: 760, room: 'w-renjie-beiji/xiaoji-ice-pavilion', title: '小極宮冰閣長老' },
    ],
  },
  {
    id: 'rj-dayan', name: '大衍宗（千竹教）', region: '大晉・千竹山',
    arts: ['大衍訣', '驚神刺', '五鬼鎖神大法'],
    rank2: { name: '大衍神君殘魂', level: 880, room: 'w-renjie-dajin/dayan-remnant-hall', title: '大衍宗掌門', drops: ['renjie/dayan-jue-yujian'] },
    rank1: [
      { name: '千竹大長老', level: 710, room: 'w-renjie-dajin/qianzhu-mountain', title: '大衍宗代理教主' },
      { name: '木傀真人', level: 640, room: 'w-renjie-dajin/qianzhu-puppet-workshop', title: '大衍宗傀儡長老' },
    ],
  },
  {
    id: 'rj-dajin-tianmo', name: '大晉天魔宗', region: '大晉・魔道',
    arts: ['大天魔功', '天魔降臨術', '天煞反噬訣'],
    rank2: { name: '呼老怪', level: 1035, room: 'w-renjie-dajin/tianmo-demon-domain', title: '天魔宗掌門' },
    rank1: [
      { name: '呼延老魔', level: 890, room: 'w-renjie-dajin/tianmo-main-hall', title: '天魔宗副宗主' },
      { name: '血影魔尊', level: 820, room: 'w-renjie-dajin/tianmo-blood-altar', title: '天魔宗長老' },
    ],
  },
  {
    id: 'rj-qixuan', name: '七玄門', region: '越國・鏡州',
    arts: ['正陽勁', '象甲功', '羅煙步', '眨眼劍法'],
    rank2: { name: '王絕楚', level: 60, room: 'w-renjie-jingzhou/qixuan-outer-court', title: '七玄門掌門', extraTeaches: ['rj-luoyan-bu'] },
    rank1: [
      { name: '馬榮', level: 45, room: 'w-renjie-jingzhou/qixuan-outer-court', title: '七玄門副門主', extraTeaches: ['rj-luoyan-bu'] },
      { name: '墨居仁', level: 40, room: 'w-renjie-jingzhou/shenshou-chamber', title: '七玄門神手谷大夫', drops: ['renjie/zhuji-dan'], extraTeaches: ['rj-changchun-gong', 'rj-luoyan-bu'] },
    ],
  },
  {
    id: 'rj-mulan', name: '慕蘭法士部族', region: '慕蘭草原',
    arts: ['柔風訣', '紅塵萬丈', '晶冰盾'],
    rank2: { name: '仲神師', level: 910, room: 'w-renjie-mulan/zhong-shenshi-camp', title: '慕蘭法士部族掌門' },
    rank1: [
      { name: '祝神師', level: 900, room: 'w-renjie-mulan/zhu-shenshi-camp', title: '慕蘭祝神師' },
      { name: '畢神師', level: 895, room: 'w-renjie-mulan/bi-shenshi-camp', title: '慕蘭畢神師' },
      { name: '田鍾神師', level: 965, room: 'w-renjie-mulan/tianzhong-secret-chamber', title: '慕蘭隱藏第四神師' },
    ],
  },
  {
    id: 'rj-jiyin', name: '極陰島', region: '亂星海・外星海',
    arts: ['玄陰經', '天都屍火', '離魂術'],
    rank2: { name: '極陰祖師', level: 780, room: 'w-renjie-waixinghai/jiyin-prison-chamber', title: '極陰島掌門', drops: ['renjie/tiandushi-tupu'] },
    rank1: [
      { name: '烏醜', level: 520, room: 'w-renjie-waixinghai/jiyin-island', title: '極陰島大弟子' },
    ],
  },
  {
    id: 'rj-liefeng', name: '裂風妖島', region: '亂星海・外星海',
    arts: ['疾風九變', '血影遁', '匿風術'],
    rank2: { name: '風希', level: 890, room: 'w-renjie-waixinghai/fengxi-den', title: '裂風妖島掌門', drops: ['renjie/fenglei-chi'] },
    rank1: [
      { name: '龜妖', level: 760, room: 'w-renjie-waixinghai/liefeng-island', title: '裂風妖島護法' },
    ],
  },
  {
    id: 'rj-fujia', name: '越國付家', region: '越國・元武邊境',
    arts: ['付家靈訣', '血脈引靈術', '焚血禁術'],
    rank2: { name: '付家老祖', level: 580, room: 'w-renjie-yueguo/fujia-ancestral-hall', title: '越國付家掌門' },
    rank1: [
      { name: '付宏', level: 420, room: 'w-renjie-yueguo/fujia-manor-gate', title: '越國付家家主' },
    ],
  },
];

export const RENJIE_SECT_TIERS = Object.freeze(Object.fromEntries(SECT_DEFS.map((s) => [s.id, Object.freeze({
  rank2: Object.freeze({ ...s.rank2 }),
  rank1: Object.freeze(s.rank1.map((m) => Object.freeze({ ...m }))),
})])));

export const RENJIE_SECTS = Object.freeze(SECT_DEFS.map((s) => Object.freeze({
  id: s.id, name: s.name,
  leader: `${s.rank2.name} L${s.rank2.level}`,
  deputy: s.rank1.map((m) => `${m.name} L${m.level}`).join('；'),
  region: s.region,
  arts: Object.freeze([...s.arts]),
})));

export const RENJIE_WOMEN = Object.freeze([
  { id: 'nangong-wan', name: '南宮婉', title: '掩月宗核心長老', level: 860, room: 'w-renjie-yueguo/yanyue-nangong-hall', skill: '素女輪迴劍', passive: '境界突破抗心魔 +20%，每日自動回復靈力 15%', mul: 1.3, special: true, body: '輪迴素女體', dualBonus: '高階法攻＋破魔；與《素女輪迴功》共鳴反哺 ×1.3' },
  { id: 'ziling', name: '紫靈（汪凝）', title: '妙音門前任少主／客卿', level: 840, room: 'w-renjie-neixinghai/miaoyin-ziling-pavilion', skill: '天魅幻音殺', passive: '坊市／拍賣行購物折扣 -15%，戰利品靈石 +15%', mul: 1.25, special: true, body: '天魅體質', dualBonus: '群體魅惑減防；《顛鳳》暴傷與反哺 ×1.25' },
  { id: 'leshangshi', name: '樂上師', title: '慕蘭草原聖女', level: 720, room: 'w-renjie-mulan/le-shangshi-tent', skill: '聖禽降神斬', passive: '草原／秘境探寶稀有度 +15%，雙修回藍 +20%', mul: 1.25, special: true, body: '聖禽靈脈', dualBonus: '法士高爆法傷＋全隊法抗 +20%；主角法力上限額外 +18%' },
  { id: 'meining', name: '梅凝', title: '落雲宗外門機緣', level: 380, room: 'w-renjie-mulan/meining-camp', skill: '鳳髓回元光', passive: '閉關打坐（meditate）修為轉化率常駐 +22%', mul: 1.4, special: true, body: '通玉鳳髓體', dualBonus: '每回合大額回藍；《顛鳳》最高雙修加乘（反哺 ×1.4）' },
  { id: 'chen-qiaoqian', name: '陳巧倩', title: '黃楓谷女修', level: 240, room: 'w-renjie-yueguo/xuese-qiaoqian-glade', skill: '青雲連環劍', passive: '初期資源採集與門派任務貢獻 +15%', mul: 1.0, body: '黃楓劍體', dualBonus: '雙連劍擊；練氣～結丹修煉 +18%' },
  { id: 'dong-xuaner', name: '董萱兒', title: '紅拂弟子／合歡宗女修', level: 480, room: 'w-renjie-yueguo/hongfu-cave', skill: '合歡紅粉陣', passive: '任務好感度獲取 +20%，降低魔道勢力敵意', mul: 1.1, body: '紅粉合歡體', dualBonus: '魅惑降敵命中；與《顛鳳》同源，合擊冷卻 -1 回合' },
  { id: 'yuanyao', name: '元瑤', title: '魁星島／碧靈島散修', level: 580, room: 'w-renjie-neixinghai/kuixing-yuanyao-cave', skill: '幽冥還魂術', passive: '探索陰暗／魔窟地圖免受陰煞抽藍 debuff', mul: 1.1, body: '鬼道靈體', dualBonus: '單體復活／大額回血；鬼道抗性 +20%' },
  { id: 'yanli', name: '妍麗', title: '元瑤師姐', level: 540, room: 'w-renjie-neixinghai/biling-yanli-pavilion', skill: '碧靈護魂陣', passive: '洞府聚靈陣效果 +15%，靈寵回復加速 +20%', mul: 1.1, body: '碧靈魂體', dualBonus: '全隊護盾＋驅散負面；同隊元瑤觸發【雙嬌還魂陣】' },
  { id: 'ling-yuling', name: '凌玉靈', title: '天星宮少主', level: 760, room: 'w-renjie-neixinghai/tianxing-lingyuling-hall', skill: '天星元磁劍', passive: '亂星海傳送陣免費，天星城坊市開放隱藏秘寶', mul: 1.15, body: '天星元磁體', dualBonus: '破甲雷劍；全隊法寶傷害 +15%' },
  { id: 'wensiyue', name: '文思月', title: '妙音門女修／散修', level: 460, room: 'w-renjie-neixinghai/miaoyin-wensiyue-room', skill: '水月清心訣', passive: '靈藥採集成功率 +20%，服用丹藥藥效 +15%', mul: 1.05, body: '水月清心體', dualBonus: '持續群療；法力消耗 -12%' },
  { id: 'mupeiling', name: '慕沛靈', title: '落雲宗名義侍妾', level: 520, room: 'w-renjie-tiannan/luoyun-mupeiling-spring', skill: '落雲金光盾', passive: '煉丹與煉器成功率 +20%，節省 10% 丹材', mul: 1.1, body: '落雲金靈體', dualBonus: '分擔法術傷害＋陣法增幅' },
  { id: 'songyu', name: '宋玉', title: '落雲宗女修', level: 490, room: 'w-renjie-mulan/songyu-scout-post', skill: '碧波靈針', passive: '降低隨機遇敵與野外偷襲機率 -25%', mul: 1.05, body: '碧波靈體', dualBonus: '單體點控減速；閃避率 +10%' },
  { id: 'baiguoer', name: '白果兒', title: '大晉散修', level: 560, room: 'w-renjie-beiji/baiguoer-hermit-valley', skill: '靈果生機術', passive: '秘境寶箱／掉落稀有度提升 +12%', mul: 1.15, body: '冰髓寒魄體', dualBonus: '清除劇毒＋持續回血；可感應昊陰之石' },
  { id: 'liumei', name: '柳眉', title: '御靈宗聖女', level: 690, room: 'w-renjie-zhuimo/liumei-demon-pond', skill: '陰魔無相斬', passive: '魔功／煉體功法修煉速度 +18%', mul: 1.2, body: '陰魔體', dualBonus: '無視護盾暗系高傷；陰魔體使魔功反哺 +20%' },
  { id: 'hanyunzhi', name: '菡雲芝', title: '靈獸山／御靈宗女修', level: 420, room: 'w-renjie-yueguo/lingshou-beast-gate', skill: '靈獸協擊笛', passive: '靈寵餵養經驗與忠誠度獲取 +25%', mul: 1.1, body: '靈獸契體', dualBonus: '強化場上曲魂與靈寵攻防 +18%' },
  { id: 'bingfeng', name: '冰鳳', title: '極北冰海十級化形真靈', level: 960, room: 'w-renjie-beiji/xiaoji-frost-pool', skill: '萬載玄冰鳳域', passive: '全隊冰系抗性 +30%；探索極寒、空間節點與苦靈島地圖免受寒毒與空間亂流持續掉血', mul: 1.35, special: true, body: '寒冰真靈體', dualBonus: '大範圍極冰法傷＋降敵攻速 25%；與乾藍冰焰／太陰真火共鳴，《驚蟄十二變》天鳳變傷害 +25%' },
  { id: 'mingxin', name: '明馨仙子', title: '百巧院女修長老', level: 620, room: 'w-renjie-tiannan/baishou-forge-pavilion', skill: '百巧流火陣', passive: '後備欄：法寶與靈寵裝備鍛造／重鑄成功率 +25%，材料消耗 -15%', mul: 1.2, special: true, body: '百巧火靈體', dualBonus: '火系法器陣列連射並附加破甲 15%；雙修時提升主角法寶溫養速度 +20%' },
]);

export const RENJIE_WOMAN_BY_ID = Object.freeze(Object.fromEntries(RENJIE_WOMEN.map((w) => [w.id, w])));
export const RENJIE_SECT_BY_ID = Object.freeze(Object.fromEntries(RENJIE_SECTS.map((s) => [s.id, s])));
export const RENJIE_REGION_ROOM_TOTAL = RENJIE_ZONE_META.reduce((n, r) => n + r.rooms, 0); // 246（v130）
export default RENJIE_SECTS;
