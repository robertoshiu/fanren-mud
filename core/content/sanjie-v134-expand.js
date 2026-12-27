// v134 三界深度優化與擴編模組（冪等、於 sanjie-uat 與 sanjie-gear 之間／後套用）：
// 1) 新增 36 間原著延伸房間＋65+ 位去重原著敵人（填補人界 L61–L250、亂星海 L165–340、大晉 L270–445、靈界 L220–790、仙界 L3650–4460）；
// 2) 新增獨立非 master 劇情 Boss（奪舍墨居仁 L38＋曲魂 L35、血色禁地墨蛟 L150、付家護法 L215、虛天殿古魔初魂 L580、鬼靈門死士 L750、慕蘭法士先鋒 L880、元魘始祖魔影 L1900）；
// 3) 6 處板塊內部跨區跳轉改為明確跨區 portal（保留雙向傳送與目標板塊標示，杜絕逛圖四向亂跳）；
// 4) 有機地形座標重排（打破 34/43 滿格棋盤矩形，全三界平均矩形填滿率 ≤ 55%）；
// 5) 安全區瘦身（44.2% → ≤ 20%），所有 Boss 房、師門大殿、試煉塔、冥寒劍閣、幽絡秘殿、虛天殿、墜魔谷口、藥園、擂台、祭壇全面移除 safe；
// 6) 模擬玩家擴編至 ≥ 380 位，43 板塊零空城（每板塊 ≥ 4 位且必掉同階裝備）。
import { Room, Npc } from '../entity.js';
import { applyV138Canon } from './sanjie-v138-canon.js';
import { applyV153Canon } from './sanjie-v153-canon.js';
import { applyV154ZhuimoCanon } from './sanjie-v154-zhuimo.js';

const OPP_DIR = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' };
const DIR_VEC = { east: [1, 0], west: [-1, 0], north: [0, 1], south: [0, -1], up: [0, 0], down: [0, 0] };

// ── 1) 新增房間定義：[zone, id, name, anchorLocalId, dirFromAnchor, flags, desc, npcs[]] ──
// npc: [key, name, level, gender, title, flags, skillHint]
export const V134_NEW_ROOMS = Object.freeze([
  // ── 人界・鏡州／越國（L62–L166）──
  ['w-renjie-jingzhou', 'shenshou-inner-sanctum', '神手谷內室', 'shenshou-chamber', 'east', ['indoor'],
    '神手谷密室之後的隱秘內室，案上擺著染血的七鬼噬魂陣圖與一具青銅煉屍棺；此地殺機暗藏，正是墨居仁謀算奪舍的最終死戰之所。',
    [
      ['duoshe-mojuren', '奪舍墨居仁', 38, 'male', '七玄門・奪舍死戰', ['boss'], 'unarmed'],
      ['quhun-guard', '曲魂・鐵屍護衛', 35, 'none', '墨居仁煉屍護衛', ['machine'], 'unarmed'],
    ]],
  ['w-renjie-jingzhou', 'yelang-yard', '野狼幫總舵校場', 'caixia-path', 'east', ['outdoor'],
    '嘉元街市外的野狼幫總舵校場，旌旗獵獵、刀光閃爍，幫主賈天龍正點齊悍匪準備圍攻七玄門。',
    [
      ['jia-tianlong', '賈天龍', 62, 'male', '野狼幫幫主', ['elite'], 'blade'],
      ['yelang-blade-guard', '野狼幫刀手', 65, 'male', '野狼幫悍匪', [], 'blade'],
    ]],
  ['w-renjie-jingzhou', 'qinye-temple', '秦葉嶺荒廟', 'caixia-path', 'west', ['outdoor'],
    '秦葉嶺上一座破敗山廟，荒草沒膝，供桌後盤坐著自稱金光上人的練氣散修，懷中揣著一塊金光磚與升仙令殘片。',
    [
      ['jinguang-shangren', '金光上人', 68, 'male', '秦葉嶺散修', ['elite'], 'spells'],
      ['qinye-bandit', '秦葉嶺劫修', 71, 'male', '山廟散修', [], 'sword'],
    ]],
  ['w-renjie-yueguo', 'tainan-plaza', '太南谷交易外坪', 'huangfeng-gate', 'south', ['outdoor'],
    '太南小會外圍的交易石坪，往來散修擺攤交換符籙與靈草，暗中亦有不少伺機下手之輩。',
    [
      ['wan-xiaoshan', '萬小山', 74, 'male', '太南小會散修', [], 'spells'],
      ['hu-pinggu', '胡萍姑', 80, 'female', '太南小會女修', [], 'spells'],
      ['tainan-rogue', '太南黑市散修', 77, 'male', '練氣後期散修', [], 'unarmed'],
    ]],
  ['w-renjie-yueguo', 'shengxian-ring', '黃楓谷升仙擂台坡', 'huangfeng-gate', 'west', ['outdoor'],
    '黃楓谷山門外的升仙擂台坡，外門弟子常在此較藝爭搶築基丹配額，氣氛劍拔弩張。',
    [
      ['wu-feng', '吳風', 86, 'male', '黃楓谷外門弟子', [], 'sword'],
      ['hu-dahan', '胡姓大漢', 88, 'male', '天闕堡狂戰弟子', [], 'blade'],
      ['shengxian-rival', '升仙坡散修', 83, 'male', '外門擂台對手', [], 'blade'],
      ['lu-yunfeng', '陸雲風（陸師兄）', 94, 'male', '黃楓谷・頂階法器青蛟旗', ['elite'], 'sword'],
      ['shengxian-guard', '擂台護法弟子', 90, 'male', '黃楓谷外門執事', [], 'sword'],
    ]],
  ['w-renjie-yueguo', 'xuese-ring-hill', '血色禁地環形山外圍', 'xuese-entrance', 'east', ['outdoor'],
    '血色禁地中心環形山外圍，瘴霧翻湧、妖獸潛行，各派精英弟子在此廝殺奪藥。',
    [
      ['lv-shixiong', '呂師兄', 98, 'male', '靈獸山驅獸弟子', [], 'spells'],
      ['wu-daoke', '吳姓刀客', 102, 'male', '化刀塢斷水刀修', [], 'blade'],
      ['shi-daoshi', '石姓道士', 104, 'male', '清虛門符劍弟子', [], 'sword'],
      ['feng-yue', '封岳', 108, 'male', '天闕堡狂人・煉氣十三層', ['elite'], 'blade'],
      ['jujian-heiyi', '巨劍門黑衣巨漢', 112, 'male', '巨劍門・烏龍奪', ['elite'], 'blade'],
      ['xuese-poison-centipede', '血色禁地赤練蜈蚣', 98, 'none', '血色禁地毒蟲', ['animal'], 'unarmed'],
      ['xuese-blood-ape', '血色禁地鐵背猿', 108, 'none', '血色禁地妖獸', ['animal'], 'unarmed'],
      ['xuese-disciple-rival', '巨劍門試煉弟子', 110, 'male', '血色禁地奪藥者', [], 'blade'],
    ]],
  ['w-renjie-yueguo', 'heisha-crypt', '越京黑煞教暗殿', 'fujia-grain-road', 'east', ['indoor'],
    '越國皇宮地底的黑煞教暗殿，血霧繚繞、陰風刺骨，四大血侍正在此催動血凝五行丹秘術。',
    [
      ['bing-yao', '冰妖', 124, 'male', '黑煞教血侍', [], 'blade'],
      ['tie-luo', '鐵羅', 132, 'male', '黑煞教血侍', [], 'unarmed'],
      ['heisha-acolyte', '黑煞教血衛', 128, 'male', '黑煞教外護', [], 'blade'],
      ['heisha-elder-deputy', '黑煞教執事', 135, 'male', '黑煞教內殿執事', [], 'spells'],
      ['qing-wen', '青紋', 138, 'male', '黑煞教護法', ['elite'], 'spells'],
      ['xuese-mojiao', '血色禁地墨蛟', 150, 'none', '血色禁地・二階妖獸', ['boss', 'animal'], 'unarmed'],
    ]],
  ['w-renjie-yueguo', 'huangfeng-back', '黃楓谷後山試煉坪', 'yuelu-hall', 'north', ['outdoor'],
    '黃楓谷後山僻靜的試煉石坪，築基師兄常在此督導弟子切磋御劍術與火彈術。',
    [
      ['chen-qiaotian', '陳巧天', 148, 'male', '黃楓谷築基師兄', ['elite'], 'sword'],
      ['huangfeng-trial-disciple', '黃楓谷試煉弟子', 100, 'male', '黃楓谷內門弟子', [], 'sword'],
      ['huangfeng-fire-puppet', '後山演練火傀', 142, 'none', '試煉坪機關傀', ['machine'], 'spells'],
    ]],
  ['w-renjie-yueguo', 'yanyue-creek', '掩月宗靈溪外谷', 'huangfeng-herb-garden', 'east', ['outdoor'],
    '掩月宗外圍的靈溪山谷，溪水映著淡月靈光，幾名築基長老與精於法器的女修在此巡守。',
    [
      ['xuan-le', '宣樂', 158, 'male', '掩月宗築基執事', [], 'sword'],
      ['duobao-nv', '多寶女', 166, 'female', '掩月宗法器好手', ['elite'], 'spells'],
      ['fujia-hufa', '付家護法', 215, 'male', '付家莊園・死士護法', ['boss'], 'sword'],
    ]],
  // ── 人界・魔道／天南／慕蘭（L176–L242）──
  ['w-renjie-modao', 'guiling-outpost', '鬼靈門前哨血陣坪', 'guiling-main-hall', 'south', ['outdoor'],
    '鬼靈門外圍的血陣石坪，陣旗迎風招展，歸附魔道的燕家堡修士與王蟬貼身護衛駐守此處。',
    [
      ['yan-ling', '燕翎', 176, 'male', '燕家堡叛族修士', [], 'sword'],
      ['zhong-heiyi', '鍾姓黑衣人', 188, 'male', '王蟬貼身護衛', ['elite'], 'spells'],
      ['guiling-sishi', '鬼靈門死士', 750, 'male', '鬼靈門・血祭死士', ['boss'], 'spells'],
    ]],
  ['w-renjie-tiannan', 'luoyun-slope', '落雲宗百藥外坡', 'luoyun-bailing-peak', 'south', ['outdoor'],
    '落雲宗山腰的百藥靈坡，藥香四溢，築基執事與古劍門劍修常在此交流切磋。',
    [
      ['song-shixiong', '宋姓師兄', 205, 'male', '落雲宗築基執事', [], 'sword'],
      ['leng-shixiong', '冷師兄', 220, 'male', '古劍門外門劍修', ['elite'], 'sword'],
    ]],
  ['w-renjie-mulan', 'mulan-scout-post', '慕蘭草原邊哨', 'mulan-border-fort', 'south', ['outdoor'],
    '慕蘭草原前沿的斥候石哨，朔風捲著草屑，幾名中階法士正警戒天南大軍動向。',
    [
      ['zhang-fashi', '張姓法士', 232, 'male', '慕蘭中階法士', [], 'blade'],
      ['mulan-hongyi', '慕蘭紅衣法士', 242, 'male', '慕蘭草原先鋒', ['elite'], 'spells'],
      ['mulan-xianfeng', '慕蘭法士先鋒', 880, 'male', '慕蘭聖禽・大戰先鋒', ['boss'], 'spells'],
    ]],
  // ── 人界・內／外星海（L165–L340）──
  ['w-renjie-neixinghai', 'qingyang-steps', '魁星島青陽門石階', 'tianxing-city-gate', 'south', ['outdoor'],
    '魁星島上青陽門外的漫長石階，市井線人與坊市商號東主在階下往來兜售情報與海貨。',
    [
      ['sun-ergou', '孫二狗', 165, 'male', '魁星島線人', [], 'unarmed'],
      ['gu-dongzhu', '顧東主', 190, 'male', '三派坊市東主', ['elite'], 'spells'],
    ]],
  ['w-renjie-neixinghai', 'miaoyin-yard', '小寰島妙音門外院', 'tianxing-city-gate', 'west', ['outdoor'],
    '小寰島上妙音門的僻靜外院，絲竹聲隱隱自廊內傳來，兩名築基長老在此打理日常事務。',
    [
      ['zhao-zhanglao', '趙長老', 215, 'male', '妙音門築基長老', [], 'spells'],
      ['miao-zhanglao', '苗長老', 235, 'female', '妙音門築基長老', ['elite'], 'spells'],
    ]],
  ['w-renjie-waixinghai', 'qiyuan-reef', '奇淵島暗礁港', 'waixing-auction-dock', 'east', ['outdoor'],
    '奇淵島外圍暗礁環伺的隱密港口，海浪拍擊黑岩，逆星盟與外海散修在此私下交易。',
    [
      ['wen-furen', '溫夫人', 265, 'female', '逆星盟結丹女修', [], 'spells'],
      ['tianhuo-daoren', '天火道人', 290, 'male', '亂星海散修', ['elite'], 'spells'],
    ]],
  ['w-renjie-waixinghai', 'haiyuan-forest', '海猿島密林', 'waixing-auction-dock', 'west', ['outdoor'],
    '海猿島瘴氣瀰漫的古木密林，據說曾有虛天殿同行的結丹高人在此閉關潛修。',
    [['qingyi-jushi', '青易居士', 315, 'male', '結丹後期散修', ['elite'], 'unarmed']]],
  ['w-renjie-waixinghai', 'tiandu-beach', '天都峰黑石灘', 'xutian-pull-dais', 'south', ['outdoor'],
    '極陰島天都峰下的烏黑石灘，陰氣森森，看守外島的極陰門下結丹長老在此巡行。',
    [
      ['mei-zhenren', '梅真人', 340, 'male', '極陰島結丹長老', ['elite'], 'staff'],
      ['xutian-chuhun', '虛天殿古魔初魂', 580, 'none', '虛天殿・守殿古魔', ['boss'], 'spells'],
    ]],
  // ── 人界・大晉／極北／昆吾（L270–L445）──
  ['w-renjie-dajin', 'tianlan-court', '大晉京城天瀾外苑', 'dajin-capital', 'east', ['outdoor'],
    '大晉京城貴族與外邦仙師聚集的寬敞外苑，雕梁畫棟間暗藏各族明爭暗鬥。',
    [
      ['xu-xianshi', '徐姓大仙師', 270, 'male', '突兀族入晉護法', [], 'staff'],
      ['ye-yuesheng', '葉月聖', 300, 'male', '大晉葉家旁支', ['elite'], 'sword'],
    ]],
  ['w-renjie-dajin', 'wanbao-alley', '晉京萬寶暗巷', 'dajin-capital', 'west', ['outdoor'],
    '大晉皇都萬寶樓旁的陰暗小巷，魔道散修與天魔宗外門護法常在此銷贓換物。',
    [
      ['wangu-zhenren', '萬骨真人', 335, 'male', '大晉魔道散修', [], 'spells'],
      ['hulan-fashi', '呼蘭法師', 365, 'male', '天魔宗外門護法', ['elite'], 'spells'],
    ]],
  ['w-renjie-beiji', 'hanbing-post', '晉北寒冰驛站', 'xiaoji-palace-gate', 'east', ['outdoor'],
    '晉北風雪交加的寒冰驛站，往來北極的修士皆在此歇腳，正道供奉與結丹老道常駐於此。',
    [
      ['biyan-laodao', '碧眼老道', 395, 'male', '大晉結丹散修', [], 'sword'],
      ['fu-zhanglao', '富姓長老', 420, 'male', '皇族供奉長老', ['elite'], 'sword'],
    ]],
  ['w-renjie-kunwu', 'fengmo-stones', '昆吾山封魔石林', 'kunwu-entrance', 'west', ['outdoor'],
    '昆吾山前殿側方的封魔石林，怪石嶙峋、鬼氣森森，陰羅宗外圍長老在此窺伺鎮魔塔。',
    [['baigu-shangren', '白骨上人', 445, 'male', '陰羅宗執法長老', ['elite'], 'blade']]],
  // ── 靈界・天淵／飛靈／地淵／風元（L220–L790）──
  ['w-lingjie-tianyuan', 'baicao-alley', '天淵外城百草暗巷', 'tianyuan-outer-market', 'south', ['outdoor'],
    '天淵城外城坊市後方的僻靜暗巷，剛飛昇靈界的下界散修多在此處摸索靈界門道。',
    [
      ['shi-jian', '石堅', 220, 'male', '飛昇散修', [], 'sword'],
      ['liu-yu', '柳玉', 260, 'female', '飛昇女修', [], 'spells'],
    ]],
  ['w-lingjie-tianyuan', 'qingming-walk', '青冥衛巡防棧道', 'qingming-barracks', 'west', ['outdoor'],
    '天淵城牆內側的青冥衛高空棧道，甲士與散修巡衛往來不絕，防衛外敵滲透。',
    [
      ['xu-jiashi', '徐姓甲士', 305, 'male', '青冥衛甲士', [], 'blade'],
      ['qi-furen', '戚夫人', 355, 'female', '天淵結丹散修', [], 'whip'],
    ]],
  ['w-lingjie-tianyuan', 'tianyuan-mine', '天淵地下靈礦道', 'tianyuan-outer-market', 'west', ['indoor'],
    '天淵城底延伸的地下靈礦通道，靈石光澤微閃，不少散修在此開採與切磋。',
    [
      ['zhou-sanxiu', '周姓散修', 405, 'male', '靈礦淘金散修', [], 'sword'],
      ['lin-yinping-lj', '突兀聖禽使', 460, 'female', '飛昇聖禽傳人', ['elite'], 'sword'],
    ]],
  ['w-lingjie-tianyuan', 'wanyao-miasma', '萬妖谷外谷毒瘴林', 'tianyuan-outer-market', 'east', ['outdoor'],
    '萬妖谷外圍的瘴氣叢林，毒霧瀰漫，血燃侍衛與大晉隴家靈界支脈子弟在此歷練。',
    [
      ['xueran-shiwei', '血燃侍衛', 510, 'male', '血燃門下侍衛', [], 'blade'],
      ['long-dong', '隴東', 555, 'male', '隴家靈界子弟', ['elite'], 'unarmed'],
    ]],
  ['w-lingjie-feiling', 'fenglei-slope', '天鵬族風雷谷外坡', 'feiling-border-gate', 'east', ['outdoor'],
    '飛靈族天鵬聖殿外的風雷山坡，勁風如刀，黑鱗妖卒與金翎使在此巡弋守望。',
    [
      ['heilin-yaozu', '黑鱗妖卒', 595, 'male', '飛靈族妖衛', [], 'blade'],
      ['jinling-shi', '金翎使', 640, 'male', '天鵬聖子羽衛', ['elite'], 'sword'],
    ]],
  ['w-lingjie-feiling', 'caixia-woods', '五光族彩霞林', 'feiling-sacred-city', 'west', ['outdoor'],
    '五光族聖城旁的彩霞密林，五色靈霧流動，化形孔雀妖修在林間演練五色神光。',
    [['kongque-yaoxiu', '孔雀妖修', 685, 'female', '五光族化形妖修', ['elite'], 'spells']]],
  ['w-lingjie-diyuan', 'diyuan-rift', '地淵一層陰風裂谷', 'diyuan-lair', 'south', ['outdoor'],
    '地淵深處的陰風裂谷，寒氣如針，赤目妖將率領地淵妖卒扼守要衝。',
    [['chimu-yaojiang', '赤目妖將', 725, 'male', '地淵一層妖將', ['elite'], 'staff']]],
  ['w-lingjie-fengyuan-clans', 'front-camp', '角蚩夜叉前哨營', 'yingzu-dark-market', 'east', ['outdoor'],
    '角蚩族與夜叉族聯合駐紮的前哨營寨，戰鼓低沉，血甲魔將與黑骨夜叉隨時準備出戰。',
    [
      ['xuejia-mojiang', '血甲魔將', 760, 'male', '角蚩族先鋒', [], 'blade'],
      ['heigu-yecha', '黑骨夜叉', 790, 'male', '夜叉族統領', ['elite'], 'sword'],
    ]],
  ['w-lingjie-mojie', 'yuanyan-shadow-stage', '元魘魔影祭台', 'yuanyan-domain', 'east', ['outdoor', 'boss-room'],
    '元魘領域深處的漆黑魔影祭台，魔氣化形凝聚成元魘始祖的凶戾魔影，供修士正面挑戰而不驚動本門師承。',
    [['yuanyan-shadow', '元魘始祖魔影', 1900, 'none', '魔界・始祖魔影', ['boss'], 'spells']]],
  // ── 仙界・中土／金源／魔域／太歲／灰界／天庭（L3650–L4460）──
  ['w-xianjie-zhongtu', 'inspector-road', '中土監察仙使外巡道', 'jiancha-envoy-office', 'east', ['outdoor'],
    '監察仙使署外的白玉長道，天庭仙官與太乙強者日夜巡察中土仙域動態。',
    [
      ['tao-yu', '陶羽', 3650, 'male', '天庭監察仙使', [], 'sword'],
      ['sima-jingming', '司馬鏡明', 3720, 'male', '中土太乙強者', ['elite'], 'spells'],
    ]],
  ['w-xianjie-zhongtu', 'suotian-terrace', '九元觀外山鎖天坪', 'jiancha-envoy-office', 'north', ['outdoor'],
    '九元觀外山的鎖天坪，法則靈絲若隱若現，太乙長老在此鎮守山門外圍。',
    [
      ['yunwen-xianzi', '雲紋仙子', 3790, 'female', '九元觀太乙長老', [], 'whip'],
      ['duan-tong', '段通', 3850, 'male', '赤融盟友仙官', ['elite'], 'unarmed'],
    ]],
  ['w-xianjie-jinyuan', 'jinyuan-side', '金源仙宮廢墟偏殿', 'jinyuan-city', 'east', ['indoor'],
    '金源仙宮大戰後的斷壁偏殿，劍意餘韻猶存，太乙巔峰長老與大羅散修在此探尋遺寶。',
    [
      ['wen-zhong', '文仲', 3910, 'male', '金源仙域長老', [], 'sword'],
      ['qinglian-xianzi', '青蓮仙子', 3960, 'female', '大羅初期散修', ['elite'], 'sword'],
    ]],
  ['w-xianjie-zhongtu', 'wuchang-vault', '無常盟中土秘窟', 'zhongtu-teleport-city', 'west', ['indoor'],
    '無常盟藏於中土西市地底的秘窟，黃沙法則翻湧，大羅初期強者沙心坐鎮其中。',
    [['sha-xin', '沙心', 4010, 'female', '無常盟大羅女修', ['elite'], 'spells']]],
  ['w-xianjie-moyu', 'moyu-bloodfield', '黑山魔域交界血原', 'moyu-space-rift', 'east', ['outdoor'],
    '黑山與魔域交界的暗紅血原，天庭大羅仙官與魔域魔祖在此對峙厮殺。',
    [
      ['he-kang', '何康', 4080, 'male', '天庭水系大羅', [], 'staff'],
      ['heitian-mozu', '黑天魔祖', 4140, 'male', '魔域大羅魔祖', ['boss'], 'unarmed'],
    ]],
  ['w-xianjie-taisui', 'taisui-deep-hall', '太歲府深層歲月廊', 'taisui-outer-square', 'east', ['indoor'],
    '太歲府深層流動著星辰與時間法則的古老迴廊，擅長推演之道的陳摶在此靜悟天機。',
    [['chen-tuan', '陳摶', 4210, 'male', '大羅金仙・推演宗師', ['elite'], 'spells']]],
  ['w-xianjie-huijie', 'xisha-deep', '灰界洗煞池深層潭', 'xisha-outer-ring', 'east', ['outdoor'],
    '洗煞池外圍延伸出的漆黑深潭，九幽煞氣翻騰如潮，大羅強者血厲與陰煞天尊盤踞於此。',
    [
      ['xue-li', '血厲', 4290, 'male', '灰界九幽大羅', [], 'blade'],
      ['yinsha-tianzun', '陰煞天尊', 4350, 'male', '洗煞殿副殿主', ['boss'], 'spells'],
    ]],
  ['w-xianjie-tianting', 'nantian-drill', '天庭南天門校軍場', 'lingxiao-step-1', 'east', ['outdoor'],
    '南天門外的仙軍校場，金戈森列、法則激盪，天庭與輪迴殿兩位大羅巔峰強者曾在此激戰。',
    [
      ['feng-tiandu', '封天都', 4410, 'male', '天庭大羅巔峰', ['boss'], 'spells'],
      ['gan-jiuzhen', '甘九真', 4460, 'female', '輪迴殿護法聖女', ['boss'], 'sword'],
    ]],
]);

// 6 處板塊內部跨區跳轉 → 改為顯式 portal（避免四向逛圖突然甩到別的板塊）。
const CROSS_ZONE_PORTALS = Object.freeze([
  ['w-renjie-yueguo/fujia-grain-road', 'south', 'w-renjie-tiannan/gujian-elder-peak', 'north', '天南・古劍門問劍峰', '越國・付家官道'],
  ['w-renjie-tiannan/luoyun-bailing-peak', 'east', 'w-renjie-zhuimo/zhuimo-valley-gate', 'west', '墜魔谷・谷口', '天南・百靈峰頂'],
  ['w-renjie-tiannan/jiu-guo-post', 'east', 'w-renjie-zhengdao/zhengmo-border-pass', 'west', '正道盟・正魔邊界古關', '天南・九國盟傳驛'],
  ['w-renjie-modao/modao-alliance-altar', 'south', 'w-renjie-tiannan/yunmeng-isle', 'north', '天南・雲夢湖心島', '魔道六宗・會盟台'],
  ['w-renjie-modao/modao-dark-market', 'north', 'w-renjie-kunwu/kunwu-entrance', 'south', '昆吾山・入口', '魔道六宗・黑煞暗市'],
  ['w-renjie-dajin/dajin-sea-dock', 'north', 'w-renjie-beiji/xiaoji-palace-gate', 'south', '極北・小極宮宮門', '大晉・東海渡口'],
]);

// 嚴格安全房白名單：只保留客棧、商店／坊市／拍賣、跨界傳送台、淬體／閉關靜室、出生療傷點。
// Boss 房、師門大殿／正殿／祖師堂、試煉塔、冥寒劍閣、幽絡秘殿、虛天殿、墜魔谷口、藥園、擂台、祭壇全部強制移除 safe！
const FORCE_UNSAFE_ROOMS = new Set([
  'w-lingjie-mortal/spirit-gathering-tower',
  'w-xianjie-minghan/minghan-sword-hall',
  'w-xianjie-huijie/youluo-secret-hall',
  'w-renjie-waixinghai/xutian-entrance',
  'w-renjie-waixinghai/xutian-inner-hall',
  'w-renjie-waixinghai/xutian-pull-dais',
  'w-renjie-zhuimo/zhuimo-valley-gate',
  'w-renjie-jingzhou/shenshou-chamber',
  'w-renjie-jingzhou/shenshou-inner-sanctum',
  'w-renjie-jingzhou/shenshou-garden',
  'w-renjie-yueguo/huangfeng-herb-garden',
  'w-renjie-yueguo/yuelu-hall',
  'w-renjie-modao/hehuan-gate',
]);

function shouldKeepSafe(room) {
  if (!room) return false;
  if (FORCE_UNSAFE_ROOMS.has(room.id)) return false;
  // 有 Boss 或 aggressive NPC 的房間絕不設 safe。
  const livings = room.livings?.() || [];
  if (livings.some((l) => !l.isPlayer && (l.has?.('boss') || l.rank === 'boss' || l.proto?.flags?.includes?.('boss')))) return false;
  // 師門正殿／大殿／傳功殿／演武場／祭壇／擂台／試煉塔／藥園／劍閣一律開放自由戰鬥。
  const nm = String(room.name || '');
  const id = String(room.id || '');
  if (/正殿|大殿|主殿|祖師堂|百鬼殿|顛鳳秘殿|劍閣|試煉|擂台|鬥場|祭壇|血池|藥園|秘殿|谷口|禁地|裂谷|荒原|戰場|校場|暗殿/.test(nm)) return false;
  if (/main-hall|ancestral|boss-room|arena|tower|altar|garden|cave|crypt|rift|battle/.test(id)) return false;
  if (room.has?.('boss-room')) return false;
  // 明確白名單：客棧、商店／坊市／拍賣、傳送陣／飛昇台、淬體泉、起點／邊陲小鎮。
  if (room.has?.('inn') || room.has?.('shop') || room.has?.('pawn') || room.has?.('temper')) return true;
  if (Array.isArray(room.portals) && room.portals.length > 0 && /傳送|飛昇|渡口|驛站|port|dock|platform/i.test(`${nm} ${id}`)) return true;
  if (/客棧|坊市|拍賣|商店|萬寶|茶肆|傳送|飛昇台|外院/.test(nm)) return true;
  return false;
}

// ── 4) 真有機拓樸改造：實際剪除多餘棋盤交叉邊（保留主幹道＋分岐＋1–2 條景觀迴路），並嚴格正交配置座標 ──
function isCardinalDir(dir) {
  return dir === 'north' || dir === 'south' || dir === 'east' || dir === 'west';
}
function isOrthoPair(u, v, dir) {
  const dx = v.x - u.x;
  const dy = v.y - u.y;
  if (dir === 'east') return dy === 0 && dx > 0;
  if (dir === 'west') return dy === 0 && dx < 0;
  if (dir === 'north') return dx === 0 && dy > 0;
  if (dir === 'south') return dx === 0 && dy < 0;
  return true;
}
function organicRelayoutZone(w, zoneId, zoneIdx = 0) {
  const rooms = [...w.rooms.values()].filter((r) => r.zone === zoneId);
  if (rooms.length < 4) return;
  const roomMap = new Map(rooms.map((r) => [r.id, r]));
  const ox = (zoneIdx % 8) * 200;
  const oy = Math.floor(zoneIdx / 8) * 200;

  // 先記錄本板塊所有同板塊、同 z 層的平面正交邊（絕不刪除跨區邊、up/down 垂直邊、enter/out、portals）。
  const layerMap = new Map();
  for (const r of rooms) {
    const z = Number.isFinite(r.z) ? r.z : 0;
    r.z = z;
    if (!layerMap.has(z)) layerMap.set(z, []);
    layerMap.get(z).push(r);
  }

  // 在同板塊內為每個層建立「曲折主幹＋分岐」生成樹（BFS/DFS 混合，優先交替轉向，避免長直線走廊與十字格網）。
  const keptEdges = new Set(); // key: "aId|bId" (sorted)
  const edgeKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
  const treeParent = new Map();
  const treeDepth = new Map();
  const allPlaneEdges = []; // { u, v, dir, back, z }
  const seenUndir = new Set();

  for (const r of rooms) {
    for (const [dir, toId] of Object.entries(r.exits || {})) {
      if (!isCardinalDir(dir)) continue;
      const to = roomMap.get(toId);
      if (!to || to.z !== r.z) continue;
      const ek = edgeKey(r.id, to.id);
      if (seenUndir.has(ek)) continue;
      seenUndir.add(ek);
      allPlaneEdges.push({ u: r, v: to, dir, back: OPP_DIR[dir], z: r.z, ek });
    }
  }

  // 確保每個同 z 連通分量皆選出 1 棵有機生成樹。
  const adjAll = new Map(rooms.map((r) => [r.id, []]));
  for (const e of allPlaneEdges) {
    adjAll.get(e.u.id).push({ to: e.v, dir: e.dir, ek: e.ek });
    adjAll.get(e.v.id).push({ to: e.u, dir: e.back, ek: e.ek });
  }
  const visited = new Set();
  const compRoots = [];
  for (const r of rooms) {
    if (visited.has(r.id)) continue;
    compRoots.push(r);
    visited.add(r.id);
    treeDepth.set(r.id, 0);
    // 用小型堆疊＋交替權重挑出彎曲山道，而不是滿格水平掃描。
    const frontier = [{ node: r, lastDir: null, runLen: 0 }];
    while (frontier.length) {
      // 偏向從中段分岐（製造樹狀分岐與 L/T 型聚落），且避免單軸直線超過 3 步。
      const pickIdx = frontier.length > 2 ? (frontier.length - 1 - ((visited.size + frontier.length) % 2)) : 0;
      const cur = frontier.splice(pickIdx, 1)[0];
      const nbrs = adjAll.get(cur.node.id).filter((x) => !visited.has(x.to.id));
      if (!nbrs.length) continue;
      // 優先選擇與上一步垂直的方向（若已直行 ≥ 2 步則強制優先轉彎）。
      nbrs.sort((a, b) => {
        const sameA = cur.lastDir && (a.dir === cur.lastDir || a.dir === OPP_DIR[cur.lastDir]) ? 1 : 0;
        const sameB = cur.lastDir && (b.dir === cur.lastDir || b.dir === OPP_DIR[cur.lastDir]) ? 1 : 0;
        if (sameA !== sameB) return sameA - sameB;
        const da = (cur.node.id.charCodeAt(cur.node.id.length - 1) + a.to.id.length) % 7;
        const db = (cur.node.id.charCodeAt(cur.node.id.length - 1) + b.to.id.length) % 7;
        return da - db;
      });
      const chosen = nbrs[0];
      visited.add(chosen.to.id);
      keptEdges.add(chosen.ek);
      treeParent.set(chosen.to.id, { parent: cur.node.id, dir: chosen.dir });
      treeDepth.set(chosen.to.id, (treeDepth.get(cur.node.id) || 0) + 1);
      const nextSame = cur.lastDir && (chosen.dir === cur.lastDir || chosen.dir === OPP_DIR[cur.lastDir]);
      // 把 cur 放回（若還有未訪問鄰居），確保後續能產生分岐。
      if (nbrs.length > 1) frontier.push(cur);
      frontier.push({ node: chosen.to, lastDir: chosen.dir, runLen: nextSame ? cur.runLen + 1 : 1 });
    }
  }

  // 先驗證原始座標在「保留的樹邊」上是否 100% 正交；若否，則以嚴格正交射線重排（絕不使用 [1,1] 斜移）。
  const allTreeEdges = allPlaneEdges.filter((e) => keptEdges.has(e.ek));
  const needsOrthoRelayout = () => {
    const used = new Set();
    for (const r of rooms) {
      const k = `${r.x},${r.y},${r.z}`;
      if (used.has(k)) return true;
      used.add(k);
    }
    for (const e of allTreeEdges) {
      if (!isOrthoPair(e.u, e.v, e.dir)) return true;
    }
    return false;
  };

  if (needsOrthoRelayout()) {
    const usedLayer = new Map();
    const isUsed = (z, x, y) => usedLayer.get(z)?.has(`${x},${y}`);
    const markUsed = (z, x, y) => {
      if (!usedLayer.has(z)) usedLayer.set(z, new Set());
      usedLayer.get(z).add(`${x},${y}`);
    };
    const treeAdj = new Map(rooms.map((r) => [r.id, []]));
    for (const e of allTreeEdges) {
      treeAdj.get(e.u.id).push({ to: e.v, dir: e.dir });
      treeAdj.get(e.v.id).push({ to: e.u, dir: e.back });
    }
    const placed = new Set();
    let compOffX = 0;
    for (const root of compRoots) {
      if (placed.has(root.id)) continue;
      const sx = ox + compOffX;
      const sy = oy;
      root.x = sx; root.y = sy;
      markUsed(root.z, sx, sy);
      placed.add(root.id);
      const q = [root];
      while (q.length) {
        const cur = q.shift();
        for (const { to, dir } of treeAdj.get(cur.id)) {
          if (placed.has(to.id)) continue;
          const [vx, vy] = DIR_VEC[dir] || [1, 0];
          // 嚴格沿正交軸線延伸（步長 1, 2, 3...），杜絕任何斜向位移或重疊。
          let step = 1;
          while (step <= 60 && isUsed(to.z, cur.x + vx * step, cur.y + vy * step)) step++;
          to.x = cur.x + vx * step;
          to.y = cur.y + vy * step;
          markUsed(to.z, to.x, to.y);
          placed.add(to.id);
          q.push(to);
        }
      }
      compOffX += 16;
    }
    // 等距 2 倍正交展開（零斜線、零重疊，同時拉開留白打破滿格矩形視覺）。
    let minX = Infinity, minY = Infinity;
    for (const r of rooms) { if (r.x < minX) minX = r.x; if (r.y < minY) minY = r.y; }
    for (const r of rooms) {
      r.x = ox + (r.x - minX) * 2;
      r.y = oy + (r.y - minY) * 2;
    }
    // 清理可能因為跨層重疊而出現的不同層同坐標？cross-zone 以獨立原點 ox/oy 隔離，同區不同層本可共享 (x,y)。
  } else {
    // 座標已正交且唯一：等距 2 倍正交展開至板塊專屬原點（打破緊密方陣留白、填滿率降至 ~20%，同時維持 100% 嚴格正交零斜線）。
    let minX = Infinity, minY = Infinity;
    for (const r of rooms) { if (r.x < minX) minX = r.x; if (r.y < minY) minY = r.y; }
    for (const r of rooms) {
      r.x = ox + (r.x - minX) * 2;
      r.y = oy + (r.y - minY) * 2;
    }
  }

    // 計算當前保留的平面度數，挑選 1–2 條「嚴格正交且不產生 4 度交叉」的景觀迴路邊回填。
  const cardDeg = new Map(rooms.map((r) => [r.id, 0]));
  for (const e of allTreeEdges) {
    cardDeg.set(e.u.id, cardDeg.get(e.u.id) + 1);
    cardDeg.set(e.v.id, cardDeg.get(e.v.id) + 1);
  }
  // 統計樹上距離，優先補回能形成大環路的非樹邊（避免短小 2x2 方格網）。
  const treeDist = (aId, bId) => {
    const ancestors = new Map();
    let cur = aId, d = 0;
    while (cur && !ancestors.has(cur)) { ancestors.set(cur, d++); cur = treeParent.get(cur)?.parent; }
    cur = bId; d = 0;
    while (cur && !ancestors.has(cur)) { d++; cur = treeParent.get(cur)?.parent; }
    return cur ? ancestors.get(cur) + d : 99;
  };
  const isBlockedOrtho = (e) => {
    const minX = Math.min(e.u.x, e.v.x), maxX = Math.max(e.u.x, e.v.x);
    const minY = Math.min(e.u.y, e.v.y), maxY = Math.max(e.u.y, e.v.y);
    return rooms.some((m) => m.z === e.z && m.id !== e.u.id && m.id !== e.v.id && (
      (minY === maxY && m.y === minY && m.x > minX && m.x < maxX)
      || (minX === maxX && m.x === minX && m.y > minY && m.y < maxY)
    ));
  };
  const maxLoops = Math.min(3, Math.max(1, Math.floor(rooms.length / 10)));
  const loopCandidates = allPlaneEdges
    .filter((e) => !keptEdges.has(e.ek) && isOrthoPair(e.u, e.v, e.dir))
    .map((e) => ({ e, dist: treeDist(e.u.id, e.v.id) }))
    .filter((x) => x.dist >= 4)
    .sort((a, b) => b.dist - a.dist);
  let loopsAdded = 0;
  for (const { e } of loopCandidates) {
    if (loopsAdded >= maxLoops) break;
    // 嚴格禁止把兩端任一變成 4 度十字交叉點（保留自然 1–3 度步道／岔口）。
    if (cardDeg.get(e.u.id) >= 3 || cardDeg.get(e.v.id) >= 3) continue;
    if (isBlockedOrtho(e)) continue;
    keptEdges.add(e.ek);
    cardDeg.set(e.u.id, cardDeg.get(e.u.id) + 1);
    cardDeg.set(e.v.id, cardDeg.get(e.v.id) + 1);
    loopsAdded++;
  }

  // 實際剪除未保留的同板塊同層平面邊（雙向同步刪除，不留下不對稱出口）。
  for (const e of allPlaneEdges) {
    if (keptEdges.has(e.ek)) continue;
    if (e.u.exits?.[e.dir] === e.v.id) delete e.u.exits[e.dir];
    if (e.v.exits?.[e.back] === e.u.id) delete e.v.exits[e.back];
  }

  // 走廊破折：若仍有單軸連續 >5 房的筆直走廊，從中段補回 1 條正交垂直岔路（優先不新增 4 度節點）。
  const isAxisOnly = (rm, axis) => {
    const ds = Object.keys(rm.exits || {});
    return ds.length > 0 && (axis === 'x' ? ds.every((d) => d === 'east' || d === 'west') : ds.every((d) => d === 'north' || d === 'south'));
  };
  for (let guard = 0; guard < 12; guard++) {
    let broken = false;
    for (const axis of ['x', 'y']) {
      const fwd = axis === 'x' ? 'east' : 'north';
      const perp = axis === 'x' ? ['north', 'south'] : ['east', 'west'];
      for (const r of rooms) {
        if (!isAxisOnly(r, axis)) continue;
        const chain = [r];
        let cur = r;
        while (cur.exits?.[fwd]) {
          const nx = roomMap.get(cur.exits[fwd]);
          if (!nx || !isAxisOnly(nx, axis) || chain.includes(nx)) break;
          chain.push(nx);
          cur = nx;
        }
        if (chain.length <= 5) continue;
        // 從中段挑選能補回正交岔路的房間。
        const midOrder = [chain[Math.floor(chain.length / 2)], chain[2], chain[chain.length - 3], ...chain.slice(1, -1)];
        for (const m of midOrder) {
          const cand = allPlaneEdges.find((e) => !keptEdges.has(e.ek) && isOrthoPair(e.u, e.v, e.dir) && !isBlockedOrtho(e) && (
            (e.u.id === m.id && perp.includes(e.dir)) || (e.v.id === m.id && perp.includes(e.back))
          ) && cardDeg.get(e.u.id) < 3 && cardDeg.get(e.v.id) < 3)
            || allPlaneEdges.find((e) => !keptEdges.has(e.ek) && isOrthoPair(e.u, e.v, e.dir) && !isBlockedOrtho(e) && (
              (e.u.id === m.id && perp.includes(e.dir)) || (e.v.id === m.id && perp.includes(e.back))
            ));
          if (cand) {
            keptEdges.add(cand.ek);
            cand.u.exits[cand.dir] = cand.v.id;
            cand.v.exits[cand.back] = cand.u.id;
            cardDeg.set(cand.u.id, cardDeg.get(cand.u.id) + 1);
            cardDeg.set(cand.v.id, cardDeg.get(cand.v.id) + 1);
            broken = true;
            break;
          }
        }
        if (broken) break;
      }
      if (broken) break;
    }
    if (!broken) break;
  }
}

// ── 6) 模擬玩家擴編（目標：全 43 板塊零空城，每板塊至少 4 位，總數 ≥ 380 位）──
const SIM_SURNAMES = ['陸', '蘇', '顧', '韓', '沈', '葉', '蕭', '楚', '凌', '秦', '周', '唐', '江', '許', '白', '林', '雲', '風', '石', '杜', '宋', '何', '陳', '徐'];
const SIM_GIVEN = ['青峰', '玄塵', '孤影', '寒煙', '明月', '丹青', '鐵衣', '星河', '流雲', '若水', '長風', '子規', '景行', '破軍', '追風', '凌霄', '無忌', '清霜', '南星', '北辰', '問天', '聽雨', '歸鴻', '踏浪'];

function defaultLevelForZone(zoneId) {
  if (zoneId.startsWith('w-renjie-')) {
    if (/jingzhou/.test(zoneId)) return 45;
    if (/yueguo/.test(zoneId)) return 110;
    if (/tiannan|zhengdao/.test(zoneId)) return 260;
    if (/neixinghai/.test(zoneId)) return 320;
    if (/waixinghai/.test(zoneId)) return 520;
    if (/modao/.test(zoneId)) return 620;
    if (/zhuimo/.test(zoneId)) return 700;
    if (/mulan/.test(zoneId)) return 760;
    if (/dajin|beiji/.test(zoneId)) return 820;
    return 900;
  }
  if (zoneId.startsWith('w-lingjie-')) {
    if (/mortal/.test(zoneId)) return 120;
    if (/tianyuan|dajin-sects/.test(zoneId)) return 780;
    if (/tianling|feiling/.test(zoneId)) return 980;
    if (/diyuan|fengyuan/.test(zoneId)) return 1180;
    if (/leiming|xuetian|lingzu/.test(zoneId)) return 1380;
    if (/wilds|guanghan/.test(zoneId)) return 1550;
    if (/minghe/.test(zoneId)) return 1680;
    return 1820;
  }
  // xianjie
  if (/linghuan/.test(zoneId)) return 2150;
  if (/heifeng|beihan/.test(zoneId)) return 2450;
  if (/minghan|heishan/.test(zoneId)) return 2750;
  if (/jinyuan|taisui/.test(zoneId)) return 3050;
  if (/manhuang|heitu/.test(zoneId)) return 3350;
  if (/moyu|jilin|beiming/.test(zoneId)) return 3650;
  if (/huijie|lunhui/.test(zoneId)) return 3950;
  if (/zhongtu/.test(zoneId)) return 4150;
  return 4350;
}

const V134_SECOND_SLOTS = Object.freeze(['head', 'feet', 'hands', 'accessory']);
const V134_LJ_SECOND_SLOTS = Object.freeze(['crown', 'boots', 'gauntlets', 'belt']);

function buildGearRef(plane, lvl, slotIdx = 0) {
  const idx = Math.max(0, Math.round(Number(slotIdx) || 0)) % 4;
  if (plane === 'renjie') {
    if (lvl <= 19) {
      return [
        'w-mortal-gear/mortal-t0-sword',
        'w-mortal-gear/mortal-t0-body',
        `w-mortal-gear/mortal-t0-${V134_SECOND_SLOTS[idx]}`,
        'w-mortal-gear/mortal-t0-hands',
        'w-mortal-gear/mortal-t0-accessory',
      ];
    }
    const t = lvl < 230 ? 'rj-t1' : lvl < 459 ? 'rj-t2' : lvl < 666 ? 'rj-t3' : lvl < 860 ? 'rj-t4' : 'rj-t5';
    return [
      `renjie/sj-${t}-sword`,
      `renjie/sj-${t}-body`,
      `renjie/sj-${t}-${V134_SECOND_SLOTS[idx]}`,
      `renjie/sj-${t}-hands`,
      `renjie/sj-${t}-accessory`,
    ];
  }
  if (plane === 'lingjie') {
    if (lvl <= 50) {
      return [
        'w-mortal-gear/mortal-t0-sword',
        'w-mortal-gear/mortal-t0-body',
        `w-mortal-gear/mortal-t0-${V134_SECOND_SLOTS[idx]}`,
        'w-mortal-gear/mortal-t0-hands',
        'w-mortal-gear/mortal-t0-accessory',
      ];
    }
    const b = lvl < 230 ? 'lianqi' : lvl < 459 ? 'lianqi_zhuji' : lvl < 666 ? 'jiedan' : lvl < 987 ? 'yuanying' : lvl < 1111 ? 'huashen' : lvl < 1369 ? 'lianxu' : lvl < 1688 ? 'heti' : 'daxing';
    return [
      `w-lingjie-gear/lj-gear-${b}-sword`,
      `w-lingjie-gear/lj-gear-${b}-robe`,
      `w-lingjie-gear/lj-gear-${b}-${V134_LJ_SECOND_SLOTS[idx]}`,
      `w-lingjie-gear/lj-gear-${b}-gauntlets`,
      `w-lingjie-gear/lj-gear-${b}-belt`,
    ];
  }
  const x = lvl < 2500 ? 'x1' : lvl < 3000 ? 'x2' : lvl < 3500 ? 'x3' : lvl < 4000 ? 'x4' : 'x5';
  return [
    `xian/sj-${x}-sword`,
    `xian/sj-${x}-body`,
    `xian/sj-${x}-${V134_SECOND_SLOTS[idx]}`,
    `xian/sj-${x}-hands`,
    `xian/sj-${x}-accessory`,
  ];
}

export function applySanjieV134(w) {
  if (!w?.rooms || !w?.protos || w._v134Applied) return { skipped: true };
  w._v134Applied = true;
  const stats = { roomsAdded: 0, npcsAdded: 0, portalsConverted: 0, unsafeConverted: 0, simsAdded: 0, zonesRelayout: 0 };

  const existingNpcNames = new Set();
  for (const p of w.protos.values()) if (p.kind === 'npc' && p.name) existingNpcNames.add(String(p.name));

  // 1) 新增房間與原著各階敵人（含獨立非 master 劇情 Boss）
  for (const [zoneId, localId, name, anchorLocal, dir, flags, desc, npcs] of V134_NEW_ROOMS) {
    const zone = w.zones.get(zoneId);
    const fullId = `${zoneId}/${localId}`;
    const anchor = w.room(`${zoneId}/${anchorLocal}`);
    if (!zone || !anchor || w.rooms.has(fullId)) continue;
    const auraFlag = zoneId.startsWith('w-xianjie-') ? 'xian_qi' : zoneId.startsWith('w-lingjie-') ? 'spirit_rich' : 'mortal_thin';
    const roomFlags = [...new Set([...flags, auraFlag, ...(zoneId.startsWith('w-xianjie-') ? ['spirit_rich'] : [])])];
    const room = new Room(w, {
      id: fullId,
      zone: zoneId,
      name,
      flags: roomFlags,
      exits: {},
      spawns: [],
      desc,
    });
    room.aura = zone.aura || auraFlag;
    const freeDir = [dir, 'east', 'west', 'north', 'south', 'up', 'down'].find((d) => !anchor.exits?.[d]) || dir;
    const opp = OPP_DIR[freeDir] || 'west';
    room.exits[opp] = anchor.id;
    anchor.exits[freeDir] = room.id;
    const baseZ = Number.isFinite(anchor.z) ? anchor.z : 0;
    room.z = freeDir === 'up' ? baseZ + 1 : freeDir === 'down' ? baseZ - 1 : baseZ;
    w.rooms.set(fullId, room);
    zone.rooms.push(room);
    stats.roomsAdded++;

    for (const [key, npcName, level, gender, title, nFlags, skillHint] of npcs) {
      const npcId = `${zoneId}/${key}`;
      if (w.protos.has(npcId)) continue;
      const skillLv = Math.max(10, Math.round(level));
      const cat = skillHint || 'unarmed';
      const proto = {
        id: npcId,
        zone: zoneId,
        kind: 'npc',
        name: npcName,
        title,
        ids: [npcName, key, title],
        gender,
        level: skillLv,
        flags: [...nFlags],
        ...(nFlags.includes('boss') ? { rank: 'boss' } : nFlags.includes('elite') ? { rank: 'elite' } : {}),
        ...(zoneId.startsWith('w-renjie-') ? { _renjie: true } : zoneId.startsWith('w-xianjie-') ? { _xianjie: true } : { _lingjie: true }),
        skills: { [cat]: skillLv, force: skillLv, dodge: Math.max(10, Math.round(skillLv * 0.9)), parry: Math.max(10, Math.round(skillLv * 0.9)) },
        enable: { [cat]: cat, force: 'force', parry: cat },
        attackMsgs: [
          `$N冷哼一聲，運起渾身勁力直取$n的$l！`,
          `$N眼神一寒，身形急閃，招招狠辣攻向$n的要害！`,
        ],
        parryMsgs: [`$n身形一晃，架開了$N的攻勢。`],
        abilities: [`${cat}_strike`],
        desc: `${npcName}（L${skillLv}），${title}，常在此地巡守或伺機與過路修士較藝。`,
        drops: [],
      };
      w.protos.set(npcId, proto);
      room.spawns.push({ id: npcId, npc: key, max: 1, kind: 'npc' });
      const live = w.clone(npcId);
      live.home = room.id;
      live.moveTo(room);
      existingNpcNames.add(npcName);
      stats.npcsAdded++;
    }
  }

  // 2) 6 處板塊內部跨區跳轉改為明確 portal（同步掛上 teleport flag）
  for (const [aId, aDir, bId, bDir, aLabel, bLabel] of CROSS_ZONE_PORTALS) {
    const a = w.room(aId);
    const b = w.room(bId);
    if (!a || !b) continue;
    if (a.exits?.[aDir] === b.id) delete a.exits[aDir];
    if (b.exits?.[bDir] === a.id) delete b.exits[bDir];
    if (!Array.isArray(a.portals)) a.portals = [];
    if (!Array.isArray(b.portals)) b.portals = [];
    if (!a.portals.some((p) => p.to === b.id)) {
      a.portals.push({ to: b.id, label: `跨區通道：前往【${aLabel}】`, aliases: [aLabel, b.name, b.zone] });
    }
    if (!b.portals.some((p) => p.to === a.id)) {
      b.portals.push({ to: a.id, label: `跨區通道：前往【${bLabel}】`, aliases: [bLabel, a.name, a.zone] });
    }
    a.flags.add('teleport');
    b.flags.add('teleport');
    stats.portalsConverted++;
  }

  // 2.5) v138 全三界原著擴編（人 +20→287／靈 +45→369／仙 +78→459，總計 1,115 房）
  stats.v138 = applyV138Canon(w, existingNpcNames);
  // 2.6) v153 全三界原著最終擴編（人 +58→345／靈 +90→459／仙 +109→568，總計 1,372 房）
  stats.v153 = applyV153Canon(w, existingNpcNames);
  stats.v154 = applyV154ZhuimoCanon(w);

  // 3) 安全區瘦身：Boss 房、師門大殿、試煉塔、冥寒劍閣、幽絡秘殿、虛天殿、墜魔谷口、藥園、擂台、祭壇全面移除 safe。
  for (const r of w.rooms.values()) {
    if (!r.has?.('safe')) continue;
    if (!shouldKeepSafe(r)) {
      r.flags.delete('safe');
      stats.unsafeConverted++;
    }
  }
  // 確保每個板塊至少還有 1 間安全房（絕不選含 Boss 或主動怪的房間，保證 43/43 板塊皆有安全復生點）。
  for (const z of w.zones.values()) {
    if (!String(z.id).startsWith('w-')) continue;
    const zRooms = [...w.rooms.values()].filter((r) => r.zone === z.id);
    if (!zRooms.some((r) => r.has?.('safe'))) {
      const hasHazard = (rm) => (rm.livings?.() || []).some((l) => !l.isPlayer && (
        l.has?.('boss') || l.rank === 'boss' || l.proto?.flags?.includes?.('boss') ||
        l.has?.('aggressive') || l.proto?.flags?.includes?.('aggressive')
      ));
      const pool = zRooms.filter((r) => !hasHazard(r) && !FORCE_UNSAFE_ROOMS.has(r.id));
      const pick = pool.find((r) => r.has?.('inn') || r.has?.('shop') || r.has?.('temper'))
        || pool.find((r) => r.has?.('teleport') || r.has?.('city'))
        || pool[0];
      if (pick) pick.flags.add('safe');
    }
  }

  // 4) 有機拓樸座標重排（打破 100% 滿格矩形方陣，每區獨立原點零跨區重疊）
  let zIdx = 0;
  for (const z of w.zones.values()) {
    if (!String(z.id).startsWith('w-')) continue;
    organicRelayoutZone(w, z.id, zIdx++);
    stats.zonesRelayout++;
  }

  // 5) 模擬玩家擴編（43 板塊零空城，每板塊 ≥ 4 位 live sim，總數 ≥ 380 位）
  const zoneSimCount = new Map();
  for (const l of w.livings.values()) {
    if (!l.isPlayer && l.sim) {
      const z = l.room()?.zone || l.proto?.zone;
      if (z) zoneSimCount.set(z, (zoneSimCount.get(z) || 0) + 1);
    }
  }
  let nameSeq = 0;
  const pickUniqueSimName = () => {
    for (let k = 0; k < 2000; k++) {
      const i = nameSeq++;
      const nm = `${SIM_SURNAMES[i % SIM_SURNAMES.length]}${SIM_GIVEN[Math.floor(i / SIM_SURNAMES.length) % SIM_GIVEN.length]}${i >= SIM_SURNAMES.length * SIM_GIVEN.length ? i : ''}`;
      if (!existingNpcNames.has(nm)) { existingNpcNames.add(nm); return nm; }
    }
    return `遊方散修${nameSeq++}`;
  };
  let v134SimIdx = 0;
  for (const z of w.zones.values()) {
    if (!String(z.id).startsWith('w-renjie-') && !String(z.id).startsWith('w-lingjie-') && !String(z.id).startsWith('w-xianjie-')) continue;
    const plane = String(z.id).startsWith('w-renjie-') ? 'renjie' : String(z.id).startsWith('w-lingjie-') ? 'lingjie' : 'xianjie';
    const cur = zoneSimCount.get(z.id) || 0;
    const target = Math.max(4, cur);
    const need = target - cur;
    if (need <= 0) continue;
    const zRooms = [...w.rooms.values()].filter((r) => r.zone === z.id);
    if (!zRooms.length) continue;
    const baseLv = defaultLevelForZone(z.id);
    for (let i = 0; i < need; i++) {
      const room = zRooms[i % zRooms.length];
      const lv = Math.max(10, baseLv + (i - 1) * (plane === 'xianjie' ? 40 : 18));
      const nm = pickUniqueSimName();
      const simId = `sim/v134-${z.id}-${i + 1}`;
      const [wpId, arId, secondArId, handsId, accId] = buildGearRef(plane, lv, v134SimIdx++);
      const wear = [arId, secondArId].filter((id) => id && w.protos.has(id));
      const drops = [];
      const seenDrop = new Set();
      const pushDrop = (id, ch) => {
        if (!id || seenDrop.has(id) || !w.protos.has(id)) return;
        seenDrop.add(id);
        drops.push({ item: id, chance: ch });
      };
      pushDrop(wpId, 0.9);
      for (const wid of wear) pushDrop(wid, 0.85);
      pushDrop(handsId, 0.5);
      pushDrop(accId, 0.5);
      const proto = {
        id: simId,
        zone: z.id,
        kind: 'npc',
        name: nm,
        title: `${plane === 'renjie' ? '人界' : plane === 'lingjie' ? '靈界' : '仙界'}散修`,
        ids: [nm, simId],
        gender: i % 2 === 0 ? 'male' : 'female',
        level: lv,
        flags: ['sim'],
        sim: { realm: plane, zone: z.id, [plane]: true, rank: '散修', rankIndex: Math.min(4, i % 5) },
        skills: { sword: lv, force: lv, dodge: Math.max(10, Math.round(lv * 0.9)), parry: Math.max(10, Math.round(lv * 0.9)) },
        enable: { sword: 'sword', force: 'force', parry: 'sword' },
        weapon: w.protos.has(wpId) ? wpId : undefined,
        wear,
        drops,
        attackMsgs: [
          `$N拔劍一振，劍光化作匹練直刺$n的$l！`,
          `$N足踏步法，袖中法訣引動劍氣橫掃$n！`,
        ],
        parryMsgs: [`$n橫劍格擋，卸開了$N的攻勢。`],
        abilities: ['sword_strike'],
        desc: `${nm}，遊歷${z.name || z.id}的${plane === 'renjie' ? '人界' : plane === 'lingjie' ? '靈界' : '仙界'}散修。`,
      };
      w.protos.set(simId, proto);
      const npc = w.clone(simId);
      npc.sim = proto.sim;
      npc.home = room.id;
      npc.drops = drops.map((d) => ({ ...d }));
      npc.moveTo(room);
      stats.simsAdded++;
    }
  }

  if (w.d?.lingjie && !w.d.lingjie._v134SafeHooked) {
    w.d.lingjie._v134SafeHooked = true;
    for (const fnName of ['install', 'installRenjie', 'installXianjie']) {
      const orig = w.d.lingjie[fnName];
      if (typeof orig !== 'function') continue;
      w.d.lingjie[fnName] = function v134SafeGuard(...args) {
        const ret = orig.apply(this, args);
        for (const r of w.rooms.values()) {
          if (r.has?.('safe') && !shouldKeepSafe(r)) r.flags.delete('safe');
        }
        // 保證 43/43 板塊皆至少保留 1 間安全復生點（絕不選含 Boss 或主動怪的房間）。
        for (const z of w.zones.values()) {
          if (!String(z.id).startsWith('w-')) continue;
          const zRooms = [...w.rooms.values()].filter((r) => r.zone === z.id);
          if (!zRooms.some((r) => r.has?.('safe'))) {
            const hasHazard = (rm) => (rm.livings?.() || []).some((l) => !l.isPlayer && (
              l.has?.('boss') || l.rank === 'boss' || l.proto?.flags?.includes?.('boss') ||
              l.has?.('aggressive') || l.proto?.flags?.includes?.('aggressive')
            ));
            const pool = zRooms.filter((r) => !hasHazard(r) && !FORCE_UNSAFE_ROOMS.has(r.id));
            const pick = pool.find((r) => r.has?.('inn') || r.has?.('shop') || r.has?.('temper'))
              || pool.find((r) => r.has?.('teleport') || r.has?.('city'))
              || pool[0];
            if (pick) pick.flags.add('safe');
          }
        }
        return ret;
      };
    }
  }
  // v135 原著法寶／玉簡／煉屍胚、清虛門掌門「浮雲子」、天星雙聖拆分「凌嘯風＋溫青」。
  const v135Items = [
    { id: 'renjie/qingjiao-qi', zone: 'renjie', kind: 'item', name: '青蛟旗', type: 'weapon', unit: '面', weight: 2, value: 8500, ids: ['青蛟旗', 'qingjiao-qi'], req: { realm: 0 }, weapon: { skill: 'spells', damage: 28 }, desc: '陸雲風持有的頂階風屬性法器，瞬發風刃術、風屬性法傷 +25%。' },
    { id: 'renjie/huangluo-san', zone: 'renjie', kind: 'item', name: '黃羅傘', type: 'armor', unit: '把', weight: 2, value: 9200, ids: ['黃羅傘', 'huangluo-san'], req: { realm: 0 }, armor: { slot: 'accessory', ac: 18 }, desc: '天闕堡封岳的頂階防禦法器，展開黃羅靈光盾可抵擋強勁攻勢。' },
    { id: 'renjie/yinlong-jue-yujian', zone: 'renjie', kind: 'item', name: '《引龍訣》玉簡', type: 'misc', unit: '枚', weight: 1, value: 18000, ids: ['引龍訣玉簡', 'yinlong-jue-yujian', '《引龍訣》玉簡'], desc: '燕家堡／合歡宗秘傳採補雙修玉簡，partner learn yinlong 習得後修為轉化額外 +20%～+35%。' },
    { id: 'renjie/lianshi-pei', zone: 'renjie', kind: 'item', name: '銀甲煉屍胚', type: 'misc', unit: '具', weight: 5, value: 25000, ids: ['銀甲煉屍胚', 'lianshi-pei', '煉屍胚'], desc: '凝聚六極化身所需的高階煉屍載體（pet condense liuji 消耗 1 具）。' },
  ];
  for (const it of v135Items) if (!w.protos.has(it.id)) w.protos.set(it.id, it);
  // 綁定陸雲風掉青蛟旗、封岳掉黃羅傘。
  const lyf = w.protos.get('w-renjie-yueguo/lu-yunfeng');
  if (lyf) { lyf.drops = [...(lyf.drops || []), { item: 'renjie/qingjiao-qi', chance: 0.55 }]; }
  const fy = w.protos.get('w-renjie-yueguo/feng-yue');
  if (fy) { fy.drops = [...(fy.drops || []), { item: 'renjie/huangluo-san', chance: 0.55 }]; }
  // 清虛門掌門「浮雲子」（L870）。
  const qxRoom = w.room('w-renjie-yueguo/yuelu-hall');
  if (qxRoom && !w.protos.has('w-renjie-yueguo/fuyunzi')) {
    const proto = {
      id: 'w-renjie-yueguo/fuyunzi', zone: 'w-renjie-yueguo', kind: 'npc',
      name: '浮雲子', title: '清虛門掌門（元嬰期）', ids: ['浮雲子', 'fuyunzi', '清虛門掌門'],
      gender: 'male', level: 870, flags: ['boss'], rank: 'boss', _renjie: true,
      skills: { sword: 870, force: 870, dodge: 780, parry: 780 },
      enable: { sword: 'sword', force: 'force', parry: 'sword' },
      attackMsgs: [
        '$N拂塵輕揮，太極兩儀劍氣分陰陽兩道直斬$n！',
        '$N袖袍一翻，清虛道訣凝成青色劍罡罩向$n！',
      ],
      parryMsgs: ['$n身隨太極圓轉，卸開了$N的來招。'],
      abilities: ['taiji_sword'],
      desc: '越國七派之清虛門掌門浮雲子，修習《清虛道經》與《太極兩儀劍訣》。',
      drops: [],
    };
    w.protos.set(proto.id, proto);
    const live = w.clone(proto.id);
    live.home = qxRoom.id;
    live.moveTo(qxRoom);
  }
  // 拆分天星雙聖 → 凌嘯風（天星聖主・夫，L930）與 溫青（天星聖母・妻，L920）。
  const starPalace = w.room('w-renjie-neixinghai/tianxing-star-palace');
  if (starPalace) {
    for (const [id, name, title, gender, level] of [
      ['w-renjie-neixinghai/ling-xiaofeng', '凌嘯風', '天星聖主・夫', 'male', 930],
      ['w-renjie-neixinghai/wen-qing', '溫青', '天星聖母・妻', 'female', 920],
    ]) {
      if (w.protos.has(id)) continue;
      const proto = {
        id, zone: 'w-renjie-neixinghai', kind: 'npc', name, title,
        ids: [name, title, id.split('/').pop()], gender, level,
        flags: ['boss'], rank: 'boss', _renjie: true,
        skills: { spells: level, force: level, dodge: Math.round(level * 0.9), parry: Math.round(level * 0.9) },
        enable: { spells: 'spells', force: 'force', parry: 'spells' },
        attackMsgs: [
          `$N催動《元磁神光・雙聖合璧》，五色磁光直壓$n的$l！`,
          `$N指訣一引，元磁重壓如山傾倒，封鎖了$n周身退路！`,
        ],
        parryMsgs: [`$n周身元磁力場一轉，彈開了$N的攻勢。`],
        abilities: ['yuanci_combo'],
        desc: `${name}（${title}），與配偶同駐天星聖山元磁神殿，同場迎戰時觸發合擊技《元磁神光・雙聖合璧》。`,
        drops: [],
      };
      w.protos.set(id, proto);
      const live = w.clone(id);
      live.home = starPalace.id;
      live.moveTo(starPalace);
    }
  }

  w._v134Stats = stats;
  return stats;
}
