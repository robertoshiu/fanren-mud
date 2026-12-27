// v130：靈界 12 → 14 板塊（287 → 315 房）＋師門 rank1／rank2 雙階與功法／秘笈／信物完整化。
// ── 板塊拆分 ──
//   1) 原 w-lingjie-mortal（30 房・5 派）拆為：
//        w-lingjie-mortal（16 房：邊陲小鎮與天淵外門 1 派）
//        w-lingjie-dajin-sects（20 房：靈界大晉四宗駐地 4 派，四宗各 4 房分據四角＋4 房山道緩衝）
//   2) 原 w-lingjie-tianyuan（26 房）拆出妖族：
//        w-lingjie-tianyuan（24 房：人族天淵城、聖島、青元宮、百造山）
//        w-lingjie-tianling（18 房：天靈城與萬妖谷 2 派）
//   3) w-lingjie-wilds +3 房（真靈王殿偏殿、真靈祭壇、八荒真靈古道），真靈王殿 8 NPC 分流。
//   4) w-lingjie-xuetian +3 房（血原古道東西段、血原古道驛站），隔開血骨門與天雲晶族殿。
// 所有被搬 room 的舊 full id 由 V130_ROOM_MOVES 併入 LINGJIE_ROOM_MOVES（world.roomAliases）；
// 既有 NPC／物品 full id 原封不動（生怪改寫成原 zone full id）。
import { LINGJIE_BLOCKS, LINGJIE_SECTS, LINGJIE_WORLD_NAME, LINGJIE_WORLD } from './lingjie-sects.js';
import { LINGJIE_SECT_ARTS, LINGJIE_ARTS } from './lingjie-arts.js';

const BLOCK = Object.fromEntries(LINGJIE_BLOCKS.map((b) => [b.zone, b]));
// ── 搬遷表：舊 full id → 新 zone（local id 不變）─────────────────────────────
export const V130_ROOM_MOVES = Object.freeze({
  // mortal → dajin-sects（4 宗 12 房＋2 房轉作山道樞紐）
  'w-lingjie-mortal/taiyi-outer-gate': 'w-lingjie-dajin-sects',
  'w-lingjie-mortal/taiyi-sun-hall': 'w-lingjie-dajin-sects',
  'w-lingjie-mortal/yuantian-pavilion': 'w-lingjie-dajin-sects',
  'w-lingjie-mortal/xiaoji-frost-path': 'w-lingjie-dajin-sects',
  'w-lingjie-mortal/xiaoji-ice-palace': 'w-lingjie-dajin-sects',
  'w-lingjie-mortal/body-tempering-spring': 'w-lingjie-dajin-sects',
  'w-lingjie-mortal/dayan-bamboo-ridge': 'w-lingjie-dajin-sects',
  'w-lingjie-mortal/dayan-puppet-hall': 'w-lingjie-dajin-sects',
  'w-lingjie-mortal/low-spirit-mine-deep': 'w-lingjie-dajin-sects',
  'w-lingjie-mortal/tianmo-ash-valley': 'w-lingjie-dajin-sects',
  'w-lingjie-mortal/tianmo-altar': 'w-lingjie-dajin-sects',
  'w-lingjie-mortal/spirit-beast-deep': 'w-lingjie-dajin-sects',
  'w-lingjie-mortal/tianyuan-city-gate': 'w-lingjie-dajin-sects',
  'w-lingjie-mortal/outer-dormitory': 'w-lingjie-dajin-sects',
  // tianyuan → tianling（妖族 2 派 7 房）
  'w-lingjie-tianyuan/tianling-border': 'w-lingjie-tianling',
  'w-lingjie-tianyuan/tianling-market': 'w-lingjie-tianling',
  'w-lingjie-tianyuan/tianling-palace': 'w-lingjie-tianling',
  'w-lingjie-tianyuan/ice-phoenix-peak': 'w-lingjie-tianling',
  'w-lingjie-tianyuan/wanyao-valley': 'w-lingjie-tianling',
  'w-lingjie-tianyuan/wanyao-valley-outer': 'w-lingjie-tianling',
  'w-lingjie-tianyuan/yaoxue-pool': 'w-lingjie-tianling',
});

// ── 新房：[id, 名稱, 旗標, 生怪(逗號分隔；無 '/' 者以本 zone 為前綴), 描述] ──────
const NEW_ROOMS = Object.freeze({
  'w-lingjie-mortal': Object.freeze([]),
  'w-lingjie-tianyuan': Object.freeze([
    Object.freeze(['tianyuan-lord-hall', '天淵城主府', 'safe,city,sect-hall', 'w-lingjie-tianyuan/elder-hall-elder,w-lingjie-tianyuan/tianyuan-gate-guard',
      '天淵城主府坐落於天淵城中軸，府門青石階磨得光滑，府內案牘堆滿人族邊防軍報與靈界疆域圖；長老會執事與守衛日夜輪值，統籌天淵城、聖島、青元宮與百造山四大人族勢力的聯防。',
      { 地勢: '城主府與長老會大殿同在中軸北側，南門大道經此直抵天淵傳送大殿。', 傳聞: '府中藏著人族歷代飛昇大乘的名錄，是靈界人族最看重的鎮城之寶。' }]),
    Object.freeze(['shengdao-herb-garden', '聖島藥圃', 'safe,outdoor,water', 'w-lingjie-tianyuan/shengdao-disciple,w-lingjie-leiming/guanghan-herb-spirit',
      '聖島玉階之後的藥圃依海崖而闢，靈霧自海面升騰，圃中靈草按五行分畦，葉片凝著細密靈露；聖島弟子在圃間照料靈藥，月華藥靈於草葉間幽幽游走，聖島丹藥多出於此。',
      { 地勢: '藥圃位於聖島玉階與三皇聖殿之間，海風靈氣與島心靈脈交會。', 傳聞: '藥圃深處有一株千年靈芝，須持聖島令者方可採摘。' }]),
    Object.freeze(['baizao-outer-yard', '百造山外坊', 'safe,city,shop,pawn', 'w-lingjie-tianyuan/baizao-forge-master,w-lingjie-mortal/bamboo-construct-puppet',
      '百造山外坊臨天淵城外城西街而建，坊間鐵爐聲與傀儡齒輪聲交錯，架上陳列著機關核心、玄陽溫養石與各式法器胚；百造山匠師在此估價收購，也替往來修士校準傀儡與溫養本命法寶。',
      { 地勢: '外坊與百造山傀儡爐相通，後院貨道直通聚靈試煉塔。', 傳聞: '百造山外坊的機關零件多半來自千機閣，偶有靈界奇物混雜其中。' }]),
    Object.freeze(['tianyuan-star-terrace', '天淵觀星台', 'outdoor', 'w-lingjie-tianyuan/teleport-hall-elder,w-lingjie-tianyuan/tianyuan-gate-guard',
      '天淵觀星台築於天淵城西北高台，台面鑲著周天星圖石盤，夜間星輝落入盤紋便映出靈界諸大陸靈脈走向；傳送大殿執事常登台校對跨大陸傳送陣方位，守衛則在台階巡查。',
      { 地勢: '觀星台與天淵傳送大殿遙遙相對，台基以玄青巨石壘成，可俯瞰外城坊市。', 傳聞: '星圖石盤每逢靈潮便自行轉動，據說能照見廣寒界與地淵深處。' }]),
    Object.freeze(['qingyuan-outer-hall', '青元行宮外殿', 'safe,city,sect-hall', 'w-lingjie-tianyuan/qingyuan-reception-elder,w-lingjie-mojie/mo-jianli,w-lingjie-mojie/moguang',
      '青元行宮外殿面朝天淵城東門，殿柱纏著青竹紋，殿前玉階刻著青元宮歷代劍訣；知客長老於殿中接待來訪修士，莫簡離與魔光常於殿側靜候，凡欲拜入青元宮者皆先至此通報。',
      { 地勢: '青元行宮外殿與青元山門、青元行宮正殿、青元宮劍氣台相連，殿前大道直通天淵南門。', 傳聞: '外殿懸著一柄青竹蜂雲劍影，遇雷雨天會自行嗡鳴。' }]),
  ]),
  'w-lingjie-tianling': Object.freeze([
    Object.freeze(['tianling-yaosheng-hall', '妖聖殿', 'safe,sect-hall', 'w-lingjie-tianyuan/tianling-border-guard,w-lingjie-tianyuan/tianling-merchant',
      '天靈城妖聖殿位於天靈聖殿之前，殿柱盤著九尾妖狐與冰鳳浮雕，殿中香火蘊著淡淡妖氣；妖族接引執事在殿中審驗血脈、傳授化形入門，凡欲入天靈聖殿或萬妖谷者都先至此登記。',
      { 地勢: '妖聖殿與天靈聖殿、天靈妖市以東的街巷相通，殿後長階直上冰鳳雪峰。', 傳聞: '殿心供奉的妖聖牌位每逢月圓便流轉冰藍靈光。' }]),
    Object.freeze(['tianling-ancestral-tower', '天靈妖祖塔', 'outdoor,boss-room', 'w-lingjie-tianyuan/ice-phoenix-echo',
      '天靈妖祖塔高懸於天靈城北崖，塔身以妖骨與寒玉砌成，九層塔檐各懸風鈴；塔中封存歷代妖聖遺蛻，冰鳳靈影在塔頂盤旋不去，尋常妖修未得族老允許不得登塔。',
      { 地勢: '妖祖塔立於天靈聖殿之後，塔基靈脈與冰鳳雪峰相連。', 傳聞: '塔頂風鈴一響，便是妖聖殿有大事將議。' }]),
    Object.freeze(['tianling-moon-pool', '天靈月池', 'safe,outdoor,water,temper', 'w-lingjie-tianyuan/yaoxue-pool-guardian,w-lingjie-tianyuan/wanyao-outer-imp',
      '天靈月池藏於天靈妖市以北的山坳，池水在月下泛著銀藍光澤，池畔妖草散發幽香；妖族修士常在此汲取月華妖氣淬鍊形體，池畔守衛握著骨矛，不許外人驚擾閉關妖修。',
      { 地勢: '月池與天靈妖市北巷相接，池底陰脈通冰鳳雪峰寒泉。', 傳聞: '月池之水可助妖族穩固化形，但人族修士浸泡太久會被妖氣侵體。' }]),
    Object.freeze(['tianling-ice-cave', '冰鳳巢穴', 'outdoor', 'w-lingjie-tianyuan/ice-phoenix-echo,w-lingjie-tianyuan/wanyao-outer-imp',
      '冰鳳巢穴位於冰鳳雪峰之陰的冰壁深處，洞口垂著百丈冰稜，洞內寒霧繚繞，地面留著巨大鳳爪印；冰鳳靈影時而於巢中振翼，遺落翎羽蘊著精純寒鳳靈氣。',
      { 地勢: '巢穴與冰鳳雪峰同屬一脈山體，洞口向西通往天靈妖市後巷。', 傳聞: '冰鳳每逢百年蛻羽一次，巢穴深處的鳳羽可煉寒系極品法寶。' }]),
    Object.freeze(['tianling-spirit-spring', '天靈靈泉', 'safe,outdoor,water,temper', 'w-lingjie-tianyuan/yaoxue-pool-guardian,w-lingjie-tianyuan/ice-phoenix-echo',
      '天靈靈泉自天靈城地脈湧出，泉眼四周壘著青玉欄，泉水溫潤帶著淡淡妖靈氣；妖族年輕一輩常來泉邊吐納淬體，路過修士亦可在此歇腳淨手，泉水入口甘冽如瓊漿。',
      { 地勢: '靈泉位於天靈迎賓殿之後，泉脈向南流經妖血淬體潭。', 傳聞: '此泉與妖血淬體潭同源，只是泉性溫和，宜日常吐納。' }]),
    Object.freeze(['tianling-guest-hall', '天靈迎賓殿', 'safe,city,inn,shop', 'w-lingjie-tianyuan/tianling-merchant,w-lingjie-tianyuan/wanyao-outer-imp',
      '天靈迎賓殿專接待自人族與各族前來天靈城的修士，殿中擺著妖紋木桌與靈茶，掌櫃笑臉相迎；殿側闢有客房與小市，販售妖血、靈草與各族雜貨，是妖族地界少有的安穩落腳處。',
      { 地勢: '迎賓殿位於天靈妖市西口，與人妖界碑以石道相連。', 傳聞: '迎賓殿的掌櫃雖是妖族，卻能說人族各地方言，最會做兩族生意。' }]),
    Object.freeze(['wanyao-great-hall', '萬妖大殿', 'safe,sect-hall', 'w-lingjie-tianyuan/yinlang-yaoshuai,w-lingjie-tianyuan/yaoxue-pool-guardian',
      '萬妖大殿矗立於萬妖谷深處，殿樑以巨獸骸骨架成，殿壁刻滿百妖圖騰；銀狼妖帥在此坐鎮傳令，萬妖谷各支妖修輪值殿前，凡欲拜入谷中者皆於殿前聽訓。',
      { 地勢: '萬妖大殿與萬妖谷總壇、外谷以獸徑相連，殿後石階通往萬妖試煉崖。', 傳聞: '殿中百妖圖騰夜裡會亮起幽光，似在回應谷中妖獸長鳴。' }]),
    Object.freeze(['wanyao-trial-cliff', '萬妖試煉崖', 'outdoor,temper', 'w-lingjie-tianyuan/wanyao-outer-imp,w-lingjie-tianyuan/yinlang-yaoshuai',
      '萬妖試煉崖峭壁千仞，崖面滿是爪痕與撞擊坑洞，崖下血池翻著暗紅妖氣；妖族子弟須在此接連抵擋妖獸試煉，方有資格拜入萬妖殿深處，崖風中夾著濃烈妖腥。',
      { 地勢: '試煉崖位於萬妖大殿之後，崖底獸徑直通妖血淬體潭。', 傳聞: '據說能徒手攀上崖頂的妖修，日後必成一方妖將。' }]),
    Object.freeze(['wanyao-beast-ridge', '萬妖獸嶺', 'outdoor', 'w-lingjie-tianyuan/yaoxue-pool-guardian,w-lingjie-tianyuan/wanyao-outer-imp',
      '萬妖獸嶺山勢連綿如臥獸，嶺間林木幽深，靈狼與妖禽成群出沒；萬妖谷妖修常驅使嶺中妖獸與來犯者纏鬥，嶺脊石道亦是通往天狼古原的捷徑之一。',
      { 地勢: '獸嶺位於萬妖谷總壇以西，林間獸道通往天靈城外圍。', 傳聞: '嶺中獸王久未現身，族中妖修都說牠在暗中蛻骨。' }]),
    Object.freeze(['wanyao-bone-forge', '萬妖煉骨坊', 'safe,outdoor,shop', 'w-lingjie-tianyuan/tianling-merchant,w-lingjie-tianyuan/yaoxue-pool-guardian',
      '萬妖煉骨坊以妖骨為爐、地火為薪，坊間懸著各式骨甲與妖丹；妖匠將萬妖谷獵得的妖獸骸骨煉成兵器與護具，也收購各族修士帶來的妖材靈礦，火星在昏暗坊內四濺。',
      { 地勢: '煉骨坊位於萬妖試煉崖之下，坊後骨道通往妖血淬體潭。', 傳聞: '坊中鎮爐骨刀以妖帥蛻骨煉成，尋常法器一觸即斷。' }]),
    Object.freeze(['wanyao-blood-valley', '萬妖血谷', 'outdoor', 'w-lingjie-tianyuan/yaoxue-pool-guardian,w-lingjie-tianyuan/ice-phoenix-echo',
      '萬妖血谷兩壁赤紅如血，谷底溪流泛著暗紅妖光，谷中妖獸爭食妖血而格外兇悍；萬妖谷妖修以谷中獸血淬體，也在此試煉新晉妖族，谷口石碑刻著萬妖谷的古妖紋。',
      { 地勢: '血谷位於妖血淬體潭上游，谷溪一路注入淬體潭。', 傳聞: '谷中獸血雖能淬體，但血氣入骨過深也會引來妖獸氣味。' }]),
  ]),
  'w-lingjie-dajin-sects': Object.freeze([
    Object.freeze(['taiyi-chunyang-terrace', '太一純陽台', 'safe,outdoor,sect-hall', 'w-lingjie-mortal/taiyi-gate-disciple,w-lingjie-mortal/clan-elder',
      '太一純陽台築於大晉四宗駐地西北角，台面刻著純陽金火陣紋，日光照落便泛起金紅靈光；太一門弟子常在此吐納純陽真氣、演練太一純陽劍法，守山弟子輪值台階。',
      { 地勢: '純陽台與太一純陽劍殿相連，台後石階通往大晉四宗北山道。', 傳聞: '台心那塊純陽火石自大晉靈脈分出，是太一門靈界分脈的根基。' }]),
    Object.freeze(['xiaoji-frost-hall', '小極寒泉殿', 'safe,sect-hall', 'w-lingjie-mortal/frost-ice-spirit,w-lingjie-mortal/xiaoji-master',
      '小極寒泉殿建於大晉四宗駐地東北角寒潭之上，殿中寒泉終年不凍，泉面浮著細碎冰晶；小極宮弟子在殿內修習寒髓玄冰真經，寒氣自九根冰柱間流轉，外人未得允許難以久立。',
      { 地勢: '寒泉殿與小極寒冰閣以冰徑相連，東側冰道通往大晉四宗東山道。', 傳聞: '寒泉底通著一條北地冰脈，泉眼冰晶可用來溫養水冰法寶。' }]),
    Object.freeze(['dayan-bamboo-court', '大衍千竹院', 'safe,outdoor,sect-hall', 'w-lingjie-mortal/bamboo-construct-puppet,w-lingjie-mortal/dayan-master',
      '大衍千竹院坐落於大晉四宗駐地西南角，院中青竹成林、竹節間嵌著細小機關齒輪，風過竹林時發出低低機括聲；大衍神宗弟子在此研習千竹傀儡與大衍神識訣，竹下常見待校準的木傀。',
      { 地勢: '千竹院與千竹機關嶺、大衍神識殿相連，院外石階通往大晉四宗西山道。', 傳聞: '院中每株青竹的根系都連著千竹機關的操控紋路。' }]),
    Object.freeze(['tianmo-demonic-cavern', '天魔煞窟', 'outdoor,boss-room', 'w-lingjie-mortal/black-ash-demon,w-lingjie-mortal/tianmo-master',
      '天魔煞窟位於大晉四宗駐地東南角山腹，洞口黑霧翻湧，石壁滲著暗紅煞氣；天魔宗弟子在此以煞氣鍛骨煉體，窟深處常見黑煞魔卒巡行，煞氣濃得令尋常法寶靈光黯淡。',
      { 地勢: '煞窟與黑煞魔谷、天魔煉體壇以山道相接，窟外石階通往大晉四宗南山道。', 傳聞: '煞窟深處鎮著一縷上古天魔煞氣，天魔宗視為立宗根本。' }]),
    Object.freeze(['dajin-sect-road-west', '大晉四宗山道西', 'safe,outdoor', 'w-lingjie-mortal/stone-borer,w-lingjie-mortal/taiyi-gate-disciple',
      '大晉四宗山道西段自太一純陽台西側蜿蜒而下，石階兩旁古松夾道，路邊立著刻有四宗徽記的石碑；往來四宗的弟子與送貨散修多經此道，山道轉角設有供人歇腳的石亭。',
      { 地勢: '西山道連接西北太一門與西南大衍神宗，中途與東山道隔著四宗中央空地。', 傳聞: '山道石碑上的四宗徽記每逢四宗會盟便會重新描金。' }]),
    Object.freeze(['dajin-sect-road-east', '大晉四宗山道東', 'safe,outdoor', 'w-lingjie-mortal/mine-stone-lizard,w-lingjie-mortal/xiaoji-master',
      '大晉四宗山道東段自小極寒泉殿東側盤旋而下，路旁寒松掛著冰稜，山風帶著細碎冰屑；東山道連接東北小極宮與東南天魔宗，沿途設有寒泉茶棚供四宗弟子歇息。',
      { 地勢: '東山道連接東北小極宮與東南天魔宗，中途與西山道隔著四宗中央空地。', 傳聞: '東山道冬夜常有冰靈出沒，四宗弟子會結伴通行。' }]),
  ]),
  'w-lingjie-wilds': Object.freeze([
    Object.freeze(['bahuang-zhenling-side-hall', '真靈王殿偏殿', 'safe,sect-hall', 'w-lingjie-wilds/moyu,w-lingjie-wilds/liuqi,w-lingjie-wilds/zhuya',
      '真靈王殿偏殿位於正殿東側，殿中石壁刻著八荒真靈側面神形，香爐升起的靈煙隱隱凝成獸影；墨玉、柳岐與朱厭三位真靈王常於偏殿靜坐議事，接見前來求取真靈血脈的各族修士。',
      { 地勢: '偏殿與真靈王殿以東的八荒真靈古道相接，殿後石階通往巨猿石道。', 傳聞: '偏殿神形入夜會映出真靈真身虛影，血脈相近者能感應共鳴。' }]),
    Object.freeze(['bahuang-zhenling-altar', '真靈祭壇', 'safe,outdoor,temper', 'w-lingjie-wilds/shanyue-juyuan,w-lingjie-wilds/taowu',
      '真靈祭壇築於真靈王殿之西，壇面刻著十二地支真靈符紋，壇心懸著一團流轉不定的真靈血氣；山嶽巨猿與檮杌兩位真靈王鎮守壇側，凡欲以真靈血脈淬體者皆須登壇受祭。',
      { 地勢: '祭壇與真靈王殿之間隔著八荒真靈古道，壇後獸徑通往真靈血池。', 傳聞: '壇心血氣能引動驚蟄十二變真血共鳴，是蠻荒最神聖的傳承之地。' }]),
    Object.freeze(['bahuang-zhenling-road', '八荒真靈古道', 'safe,outdoor', 'w-lingjie-wilds/bahuang-trial-guard,w-lingjie-wilds/bahuang-stone-golem',
      '八荒真靈古道自八荒山腳蜿蜒通往真靈王殿，青石路面被歷代朝聖者的足跡磨得光滑，道旁每隔百步立著一尊真靈石像；試煉守衛與山道石衛一路巡守，將真靈王殿與巨猿演武崖隔出兩重山勢。',
      { 地勢: '古道連接八荒山腳、真靈王殿偏殿與真靈祭壇，中段與巨猿石道相距兩格山勢。', 傳聞: '古道石像在真靈血脈共鳴時會微微轉首，替有緣者指路。' }]),
  ]),
  'w-lingjie-xuetian': Object.freeze([
    Object.freeze(['xueyuan-ancient-road-west', '血原古道・西段', 'outdoor', 'w-lingjie-xuetian/blood-sand-scorpion,w-lingjie-xuetian/xuegu-outer-disciple',
      '血原古道西段自血天赤原邊城往東延伸，道旁血土龜裂，枯骨半埋於赤紅荒草間；古道兩側殘留著歷代血道修士與晶族陣師交戰的痕跡，血沙魔蠍與血骨外門徒常在道旁遊蕩。',
      { 地勢: '古道西段位於血骨總壇以東，東端接血原古道東段，將血骨門與天雲晶族殿隔開兩格。', 傳聞: '古道石板刻著血天十三族舊盟約，風沙打磨後仍依稀可辨。' }]),
    Object.freeze(['xueyuan-ancient-road-east', '血原古道・東段', 'outdoor', 'w-lingjie-xuetian/blood-sand-ghoul,w-lingjie-xuetian/crystal-guard',
      '血原古道東段朝血天大陸東部延伸，路旁赤岩嶙峋，岩面凝著血晶碎屑；晶族護衛與血沙屍傀在道旁對峙，往來修士須憑本事方能安然穿過這條隔開血骨門與晶族聖殿的古道。',
      { 地勢: '古道東段西接西段，南側通往天雲晶族殿，兩側荒原皆為血天道。', 傳聞: '古道東段入夜常有血沙屍傀成群遊蕩，白日則有晶族巡衛把守。' }]),
    Object.freeze(['xueyuan-inn', '血原古道驛站', 'safe,outdoor,inn,shop', 'w-lingjie-xuetian/xuetian-innkeeper',
      '血原古道驛站築於東西古道交界的高坡，驛牆以血岩壘成，院中水井深凿百尺；往來血天大陸的血修與晶族商旅多在驛中歇腳，掌櫃備有靈茶、乾糧與血天特產，也打聽各路人馬消息。',
      { 地勢: '驛站位於血原古道中段高坡，北望血骨外山，南眺天雲邊境關。', 傳聞: '驛站掌櫃認得血天各族商隊的旗號，消息比邊城坊市還靈通。' }]),
  ]),
});

// 生怪字串內若有錯誤佔位會於載入時被抓出；改以函式生成小 NPC 表（見下）。
const ROOM_DEFS = {};
for (const [zoneId, list] of Object.entries(NEW_ROOMS)) ROOM_DEFS[zoneId] = list;

// ── 新房固定排序（決定 2D 網格位置；未列者維持原順序）──────────────────────
export const V130_ROOM_ORDER = Object.freeze({
  'w-lingjie-mortal': Object.freeze([
    'border-town', 'spirit-herb-fields', 'clan-root-hall', 'tianyuan-outer-yard', 'low-spirit-mine',
    'spirit-beast-woods', 'spirit-gathering-tower', 'outer-teleport-square', 'border-inn', 'spirit-spring-creek',
    'village-bamboo-grove', 'mortal-militia-yard', 'outer-rogue-market', 'rogue-teahouse', 'qingxi-herb-valley', 'qingxi-deep-gorge',
  ]),
  'w-lingjie-tianyuan': Object.freeze([
    'feisheng-platform', 'tianyuan-outer-market', 'qingming-hall', 'baizao-pavilion', 'tianyuan-south-gate',
    'tianyuan-zuixian-inn', 'qingming-barracks', 'tianyuan-elder-hall', 'tianyuan-teleport-hall', 'shengdao-pier',
    'shengdao-square', 'shengdao-hall', 'qingyuan-mountain-gate', 'qingyuan-palace', 'tianyuan-auction-branch',
    'shengdao-sword-ground', 'tianyuan-qingming-guard', 'qingyuan-sword-terrace', 'baizao-forge',
    'tianyuan-lord-hall', 'shengdao-herb-garden', 'baizao-outer-yard', 'tianyuan-star-terrace', 'qingyuan-outer-hall',
  ]),
  'w-lingjie-tianling': Object.freeze([
    'tianling-border', 'tianling-market', 'tianling-palace', 'ice-phoenix-peak', 'wanyao-valley', 'wanyao-valley-outer',
    'yaoxue-pool', 'tianling-yaosheng-hall', 'tianling-ancestral-tower', 'tianling-moon-pool', 'tianling-ice-cave',
    'tianling-spirit-spring', 'tianling-guest-hall', 'wanyao-great-hall', 'wanyao-trial-cliff', 'wanyao-beast-ridge',
    'wanyao-bone-forge', 'wanyao-blood-valley',
  ]),
  'w-lingjie-dajin-sects': Object.freeze([
    'taiyi-outer-gate', 'taiyi-sun-hall', 'yuantian-pavilion', 'taiyi-chunyang-terrace',
    'xiaoji-frost-path', 'xiaoji-ice-palace', 'body-tempering-spring', 'xiaoji-frost-hall',
    'dayan-bamboo-ridge', 'dayan-puppet-hall', 'low-spirit-mine-deep', 'dayan-bamboo-court',
    'tianmo-ash-valley', 'tianmo-altar', 'spirit-beast-deep', 'tianmo-demonic-cavern',
    'tianyuan-city-gate', 'outer-dormitory', 'dajin-sect-road-west', 'dajin-sect-road-east',
  ]),
  'w-lingjie-wilds': Object.freeze([
    'wilds-border', 'bahuang-foothills', 'bahuang-zhenling-palace', 'zhenling-blood-pool', 'leipeng-nest', 'ancient-zhenling-forbidden',
    'wilds-ancient-altar', 'cross-clan-camp', 'wilds-market-camp', 'miasma-swamp-outer', 'miasma-swamp-deep', 'tianlang-plains-south',
    'tianlang-plains-north', 'bahuang-foothill-gate', 'bahuang-trail', 'leipeng-peak-path', 'xuanwu-ice-abyss', 'shenlong-illusion-sea',
    'shenshi-illusion-forest', 'shenshi-sanctum', 'bahuang-tianlang-steppe', 'bahuang-ape-ridge', 'bahuang-zhenling-road', 'juyuan-cliff',
    'juyuan-stone-road', 'bahuang-baize-court', 'bahuang-zhenling-side-hall', 'bahuang-zhenling-altar', 'bahuang-luohou-abyss',
  ]),
  'w-lingjie-xuetian': Object.freeze([
    'xuetian-crimson-border', 'blood-sand-east', 'blood-sand-west', 'xuegu-outer-mountain', 'xuegu-blood-hall', 'xuegu-main-hall',
    'blood-sha-temper-abyss', 'xueyuan-ancient-road-west', 'xueyuan-ancient-road-east', 'xueyuan-inn', 'xuetian-ancient-battlefield', 'fengyuan-blood-outpost',
    'tianyun-border-gate', 'tianyun-sacred-market', 'tianyun-trial-ground', 'crystal-outer-hall', 'tianyun-crystal-palace', 'tianjing-city',
    'chirong-foothills', 'chirong-volcano', 'blood-sea-coast', 'blood-sea-spirit-vein', 'blood-sea-altar', 'xuetian-ancient-teleport',
    'huoyang-altar', 'jiaomo-outpost', 'hundred-clans-battlefield', 'huangquan-earthfire', 'xiuluo-spider-nest',
  ]),
});

// ── rank1 入門執事／長老 17 位：沿用既有 NPC full id（不新增靈界 NPC，保持 v105 303 位）──
// from：既有 NPC full id（原 zone/key 不變）；applyLingjieV130 將其升為 master.rank=1 並改寫
// 名稱／稱謂／等級／描述／師承（只教基本功＋本派內功＋一門入門武學）／掉落。
export const V130_NEW_MASTERS = Object.freeze([
  Object.freeze({ from: 'w-lingjie-mortal/militia-instructor', family: 'lj-tianyuan-outer', name: '天淵外門執事', title: '天淵外門入門執事', level: 360, gender: 'male',
    room: 'w-lingjie-mortal/mortal-militia-yard', cat: 'sword', force: 'lj-tianyuan-outer-force', arts: ['tianyuan-yinqi-jian', 'tianyuan-yufeng-dun'],
    desc: '天淵外門執事一襲青灰武袍，腰懸外門令劍，負責在演武場教導入門弟子吐納與引氣劍式，說話和氣卻極重根基。' }),
  Object.freeze({ from: 'w-lingjie-mortal/taiyi-gate-disciple', family: 'lj-taiyi', name: '太一純陽接引執事', title: '靈界太一門接引執事', level: 320, gender: 'male',
    room: 'w-lingjie-dajin-sects/taiyi-outer-gate', cat: 'sword', force: 'lj-taiyi-force', arts: ['chunyang-pomo-jian'],
    desc: '太一門接引執事身著繡金道袍，面容清正，立于分壇山門前接待來訪修士，負責指點純陽入門心法與山門規矩。' }),
  Object.freeze({ from: 'w-lingjie-mortal/mine-guard', family: 'lj-dayan', name: '大衍千竹執事', title: '靈界大衍神宗千竹執事', level: 340, gender: 'male',
    room: 'w-lingjie-mortal/low-spirit-mine', cat: 'spells', force: 'lj-dayan-force', arts: ['lj-lianshen-shu'],
    desc: '大衍神宗千竹執事袖口藏著細小李傀齒輪，正站在千竹機關嶺下校對傀儡紋路，為新入門弟子講解神識馭傀之法。' }),
  Object.freeze({ from: 'w-lingjie-mortal/blood-spring-guardian', family: 'lj-tianmo', name: '天魔煉體執事', title: '靈界天魔宗煉體執事', level: 360, gender: 'male',
    room: 'w-lingjie-dajin-sects/body-tempering-spring', cat: 'unarmed', force: 'lj-tianmo-force', arts: ['tianmo-shanti-jue'],
    desc: '天魔煉體執事赤著上身立於黑煞魔谷口，一身筋肉泛著暗紅煞紋，替天魔宗考較入門弟子的體魄與膽識。' }),
  Object.freeze({ from: 'w-lingjie-tianyuan/yaoxue-pool-guardian', family: 'lj-wanyaogu', name: '萬妖谷外谷執事', title: '萬妖谷外谷執事', level: 300, gender: 'male',
    room: 'w-lingjie-tianling/yaoxue-pool', cat: 'unarmed', force: 'lj-wanyaogu-force', arts: ['wanyao-shouwang-bian'],
    desc: '萬妖谷外谷執事身形魁梧，臂上刺著狼牙妖紋，站在外谷柵門前盤查前來拜谷的妖修與人族修士。' }),
  Object.freeze({ from: 'w-lingjie-lingzu/hualing-page', family: 'lj-hualingge', name: '化靈閣接引長老', title: '靈族化靈閣接引長老', level: 420, gender: 'female',
    room: 'w-lingjie-lingzu/hualingge-courtyard', cat: 'spells', force: 'lj-hualingge-force', arts: ['hualing-wuxing-jue', 'wuxing-lingdun'],
    desc: '化靈閣接引長老一襲青木長裙，周身五行靈光溫潤如玉，於前庭接引新弟子入閣並傳授五行吐納入門。' }),
  Object.freeze({ from: 'w-lingjie-tianyuan/qingming-drill-captain', family: 'lj-qingmingwei', name: '青冥衛巡防執事', title: '天淵城青冥衛巡防執事', level: 820, gender: 'male',
    room: 'w-lingjie-tianyuan/qingming-barracks', cat: 'sword', force: 'lj-qingming-force', arts: ['qingming-zhanmo-jian'],
    desc: '青冥衛巡防執事身披玄青軟甲，腰佩巡衛長劍，在巡衛營前校閱新入青冥衛的巡丁，最重紀律與擔當。' }),
  Object.freeze({ from: 'w-lingjie-fengyuan-clans/juyuan-trial-elder', family: 'lj-juyuan', name: '巨猿試煉執事', title: '巨猿族試煉執事', level: 800, gender: 'male',
    room: 'w-lingjie-wilds/juyuan-cliff', cat: 'unarmed', force: 'lj-juyuan-force', arts: ['shanyue-juyuan-quan', 'jingang-bumie-ti'],
    desc: '巨猿試煉執事身形如鐵塔，赤足立於巨猿石道入口，替巨猿演武崖考驗前來拜入巨猿族的修士體魄。' }),
  Object.freeze({ from: 'w-lingjie-xuetian/xuegu-blood-elder', family: 'lj-xuegumen', name: '血骨外門執事', title: '血骨門外門執事', level: 780, gender: 'male',
    room: 'w-lingjie-xuetian/xuegu-blood-hall', cat: 'blade', force: 'lj-xuegumen-force', arts: ['xuegu-shihun-zhua', 'xuegu-huaying-dun'],
    desc: '血骨外門執事臉色蒼白如紙，十指修長泛著血光，在煉血堂中督導外門弟子以妖血淬體，語氣陰冷。' }),
  Object.freeze({ from: 'w-lingjie-tianyuan/tianling-border-guard', family: 'lj-tianling', name: '天靈聖殿接引執事', title: '天靈城妖聖殿接引執事', level: 820, gender: 'female',
    room: 'w-lingjie-tianling/tianling-border', cat: 'spells', force: 'lj-tianling-force', arts: ['tianling-huaxing-jue'],
    desc: '天靈聖殿接引執事額生一對小巧冰藍鳳角，身披雪羽長袍，在妖聖殿中為前來拜入天靈城化形法體的修士登記血脈。' }),
  Object.freeze({ from: 'w-lingjie-fengyuan-clans/wuguang-page', family: 'lj-wuguang', name: '五光靈台接引執事', title: '五光聖族靈台接引執事', level: 780, gender: 'female',
    room: 'w-lingjie-feiling/wuguang-corridor', cat: 'spells', force: 'lj-wuguang-force', arts: ['wuse-kongque-shenguang'],
    desc: '五光靈台接引執事身披五色靈羽披風，站在五光長廊盡頭，接待前來參悟五色神光與破法印的各族修士。' }),
  Object.freeze({ from: 'w-lingjie-tianyuan/shengdao-disciple', family: 'lj-shengdao', name: '聖島玉階接引執事', title: '人族聖島玉階接引執事', level: 1100, gender: 'male',
    room: 'w-lingjie-tianyuan/shengdao-square', cat: 'sword', force: 'lj-shengdao-force', arts: ['shengdao-hudao-jian'],
    desc: '聖島玉階接引執事白衣佩劍，立於玉階中段，凡登聖島拜訪三皇聖殿或求入長老會者，皆由他先驗明來意。' }),
  Object.freeze({ from: 'w-lingjie-lingzu/linghuang-outer-guard', family: 'lj-linghuang', name: '靈皇殿接引長老', title: '靈族靈皇殿接引長老', level: 1250, gender: 'male',
    room: 'w-lingjie-lingzu/linghuang-outer-hall', cat: 'spells', force: 'lj-linghuang-force', arts: ['wuxing-benyuan-lingjue', 'hualing-tianmu'],
    desc: '靈皇殿接引長老身著五色靈袍，神態溫和，於靈皇外殿接待前來聆聽靈皇講道的靈族與人族修士。' }),
  Object.freeze({ from: 'w-lingjie-xuetian/crystal-guard', family: 'lj-tianyun', name: '晶族外殿接引執事', title: '天雲晶族外殿接引執事', level: 1020, gender: 'male',
    room: 'w-lingjie-xuetian/crystal-outer-hall', cat: 'spells', force: 'lj-tianyun-force', arts: ['xuanjing-shenguang-zhen', 'jingyuan-dun'],
    desc: '晶族外殿接引執事身上嵌著數枚靈晶，說話時晶光微微共振，在晶族外殿為新來修士講解晶石陣法入門。' }),
  Object.freeze({ from: 'w-lingjie-wilds/bahuang-pilgrim-guide', family: 'lj-zhenling', name: '真靈王盟接引執事', title: '八荒山真靈王盟接引執事', level: 1220, gender: 'male',
    room: 'w-lingjie-wilds/bahuang-foothill-gate', cat: 'spells', force: 'lj-zhenling-force', arts: ['zhenling-xuemai-mishu'],
    desc: '真靈王盟接引執事身穿八族混織獸皮袍，在八荒山腳接待前來求見真靈王、嘗試真靈血脈試煉的各族修士。' }),
  Object.freeze({ from: 'w-lingjie-wilds/manhuang-guide', family: 'lj-shenshi', name: '神識秘境引路執事', title: '天外神識秘宗引路執事', level: 1250, gender: 'male',
    room: 'w-lingjie-wilds/wilds-border', cat: 'spells', force: 'lj-shenshi-force', arts: ['huanyue-mishen-shu'],
    desc: '神識秘境引路執事面容隱在淡淡月霧之中，聲音似遠似近，引領神識有天賦的修士穿過幻林前往神識秘境。' }),
  Object.freeze({ from: 'w-lingjie-mojie/nirvana-front-attendant', family: 'lj-niepan', name: '涅槃前殿接引執事', title: '涅槃聖祖宮前殿接引執事', level: 1550, gender: 'male',
    room: 'w-lingjie-mojie/nirvana-front-hall', cat: 'spells', force: 'lj-niepan-force', arts: ['fansheng-niepan-bian'],
    desc: '涅槃前殿接引執事身披暗紅袈袍，眉心一點魔蓮印，在前殿守候前來參悟梵聖真魔功的魔道修士。' }),
]);

// 既有師尊升階名單（17 單師尊派直接升原師尊；5 多師尊派取自最高階）
export const V130_PROMOTE_HIGHEST_FAMILIES = Object.freeze([
  'lj-xiaoji', 'lj-baizao', 'lj-tianpeng', 'lj-tianlei', 'lj-qingyuan',
]);

// 6) 補齊 5 派 sect.items.manual 指向的人界舊秘笈來源（師尊掉落，確保 sect.items.manual 可取得）。
const V130_LEGACY_MANUALS = Object.freeze({
  'lj-taiyi': 'w-fanren-human/taiyi-chunyang-manual',
  'lj-xiaoji': 'w-fanren-human/hansui-xuanbing-manual',
  'lj-dayan': 'w-fanren-human/dayan-jue-manual',
  'lj-tianmo': 'w-fanren-human/fansheng-zhenmo-manual',
  'lj-qingyuan': 'w-fanren-human/qingyuan-jianjue-manual',
});
// 缺漏／需補齊信物對照（每派 master 掉對應信物 full id；皆為既有道具原型）
const V130_SECT_TOKENS = Object.freeze({
  'lj-tianyuan-outer': 'w-lingjie-tianyuan/tianyuan-outer-token',
  'lj-taiyi': 'w-lingjie-tianyuan/taiyi-token',
  'lj-xiaoji': 'w-lingjie-tianyuan/xiaoji-token',
  'lj-dayan': 'w-lingjie-tianyuan/dayan-token',
  'lj-tianmo': 'w-lingjie-tianyuan/tianmo-token',
  'lj-wanyaogu': 'w-lingjie-tianyuan/wanyaogu-token',
  'lj-hualingge': 'w-lingjie-tianyuan/hualingge-token',
  'lj-qingmingwei': 'w-lingjie-tianyuan/qingmingwei-token',
  'lj-baizao': 'w-lingjie-tianyuan/baizao-token',
  'lj-juyuan': 'w-lingjie-tianyuan/juyuan-token',
  'lj-xuegumen': 'w-lingjie-tianyuan/xuegumen-token',
  'lj-tianling': 'w-lingjie-tianyuan/tianling-token',
  'lj-tianpeng': 'w-lingjie-tianyuan/tianpeng-token',
  'lj-wuguang': 'w-lingjie-tianyuan/wuguang-token',
  'lj-tianlei': 'w-lingjie-tianyuan/tianlei-token',
  'lj-shengdao': 'w-lingjie-tianyuan/shengdao-token',
  'lj-linghuang': 'w-lingjie-tianyuan/linghuang-token',
  'lj-tianyun': 'w-lingjie-tianyuan/tianyun-token',
  'lj-zhenling': 'w-lingjie-tianyuan/zhenling-token',
  'lj-shenshi': 'w-lingjie-tianyuan/shenshi-token',
  'lj-qingyuan': 'w-lingjie-tianyuan/qingyuan-token',
  'lj-niepan': 'w-lingjie-tianyuan/niepan-token',
});

const ABILITIES = (name, level) => {
  const boost = level >= 1688 ? 1.16 : 1;
  return [
    { name: `${name}・本命一擊`, kind: 'damage', mult: 2.3 * boost, chance: 0.2, charge: level >= 987, warn: `{HIR}${name}周身靈光大盛，正在蓄積本命一擊！{NOR}`, msg: `$N催動靈光，一記「${name}・本命一擊」直取$n的$l！` },
    { name: `${name}・靈域橫掃`, kind: 'aoe', mult: 1.55 * boost, chance: 0.12, msg: `$N展開靈域，「${name}・靈域橫掃」向四周橫掃，$n被逼得連退數步！` },
    { name: `${name}・回元秘術`, kind: 'heal', amount: 0.14, chance: 0.1, below: 0.55, msg: `$N掐訣運轉回元秘術，周身靈力倒卷，傷勢以肉眼可見的速度恢復。` },
  ];
};
const SALVE = { item: 'common/salve', chance: 0.4 };

function makeLingjieNpc(zoneId, def) {
  const level = def.level;
  const cat = def.cat || 'spells';
  const force = def.force;
  const arts = [...def.arts];
  const baseCats = [...new Set(['force', 'dodge', 'parry', cat, ...arts.flatMap((a) => LINGJIE_ARTS[a]?.cats || [])])];
  const teaches = {
    ...Object.fromEntries(baseCats.map((c) => [c, level])),
    ...(force ? { [force]: level } : {}),
    ...Object.fromEntries(arts.map((a) => [a, level])),
  };
  const skills = { ...teaches };
  skills.literate = Math.min(level, 150);
  const flags = [...new Set([...(def.flags || []), 'sect-master', 'spar'])];
  const proto = {
    name: def.name, title: def.title, ids: [def.name, def.key, ...(def.aliases || [])],
    gender: def.gender || 'male', level, desc: def.desc, kind: 'npc', zone: zoneId,
    flags, skills,
    enable: { force, [cat]: arts[0] },
    master: { family: def.family, rank: 1, public: false, teaches },
    weapon: def.weapon || 'common/steel-sword', wear: [],
    abilities: ABILITIES(def.name, level),
    attackMsgs: [`$N抬手凝出一道靈光，直取$n的$l！`, `$N周身法力一盪，威力駭人地轟向$n的$l！`],
    drops: def.drops || [{ item: 'common/salve', chance: 0.4 }, { item: 'common/neili-pill', chance: 0.2 }],
    ask: {
      '來歷|身分|身份': `${def.name}：${def.title}。`,
      '拜師|入門': `欲入我${def.family} 一脈，先於此登記；入門後我先傳吐納與基本功，再引你去見掌門修習本派絕學。`,
      '修煉|指點': '凡入門者先練基本功與本派內功，待根基穩固再向掌門請教；掌門座前須貢獻與經驗達標方能拜入二階。',
      ...(def.ask || {}),
    },
    _lingjie: true,
    _v130: true,
  };
  if (force) skills[force] = level;
  for (const a of arts) skills[a] = level;
  return proto;
}

function findZoneOfNpc(byId, fullId) {
  const [zoneId, key] = fullId.split('/');
  return byId.get(zoneId)?.npcs?.[key] ? { zone: byId.get(zoneId), proto: byId.get(zoneId).npcs[key], key, zoneId } : null;
}

function allLingjieMasters(byId) {
  const out = [];
  for (const z of byId.values()) {
    for (const [key, proto] of Object.entries(z.npcs || {})) {
      if (proto?.kind === 'npc' && proto.master?.family) out.push({ zone: z, key, proto, fullId: `${z.id}/${key}` });
    }
  }
  return out;
}

function ensureMasterTeachAll(proto, sect, arts, force) {
  if (!proto?.master) return;
  const m = proto.master;
  m.teaches = { ...(m.teaches || {}) };
  const baseCats = ['force', 'dodge', 'parry', ...arts.flatMap((a) => LINGJIE_ARTS[a]?.cats || [])];
  for (const c of baseCats) if (!(c in m.teaches)) m.teaches[c] = proto.level;
  if (force) m.teaches[force] = proto.level;
  for (const a of arts) m.teaches[a] = proto.level;
  for (const sid of Object.keys(m.teaches)) {
    proto.skills ||= {};
    if (proto.skills[sid] === undefined && (sid === force || arts.includes(sid))) proto.skills[sid] = proto.level;
  }
}

function markRank2(proto, sectId) {
  if (!proto?.master) return;
  proto.master.rank = 2;
  proto.master.public = false;
  proto.master.minContrib = 20;
  proto.master.minExp = 5000;
  const sect = LINGJIE_SECTS.find((s) => s.id === sectId);
  if (sect) ensureMasterTeachAll(proto, sect, LINGJIE_SECT_ARTS[sectId] || [], sect.force);
  proto.flags = [...new Set([...(proto.flags || []), 'sect-master'])];
}

function addDrop(proto, item, chance = 0.5) {
  if (!proto || !item) return;
  proto.drops ||= [];
  if (!proto.drops.some((d) => (typeof d === 'string' ? d : d.item) === item)) proto.drops.push({ item, chance });
}

function makeRoomV130(zoneId, [id, name, flagsCsv, spawnCsv, desc, details]) {
  const block = BLOCK[zoneId];
  const flags = ['spirit_rich', ...String(flagsCsv || '').split(',').filter(Boolean)];
  if (flags.includes('boss-room') && !flags.includes('danger')) flags.push('danger');
  if (flags.includes('temper')) flags.push('tempering-site');
  const spawns = String(spawnCsv || '').split(',').map((s) => s.trim()).filter(Boolean).map((npc) => ({ npc, max: 1 }));
  return {
    id, name, zone: zoneId, block: block?.id, region: block?.name, levelBand: block?.levels,
    desc: desc || `${name}位於${block?.name || ''}（${block?.levels || ''}）。`,
    flags: [...new Set(flags)], aura: 'spirit_rich', exits: {}, portals: [], spawns,
    details: details || {
      '地勢': `${name}靈氣與${block?.name || '靈界'}地脈相連，四周靈壓隨深淺而異。`,
      '傳聞': `${name}是靈界${block?.levels || ''}修士歷練、交易或拜師的重要去處。`,
    },
  };
}

function metaOf(zoneId) {
  const block = BLOCK[zoneId];
  return { block: block?.id || undefined, region: block?.name, levelBand: block?.levels };
}

function moveRoom(byId, srcZoneId, local, dstZoneId) {
  const src = byId.get(srcZoneId), dst = byId.get(dstZoneId);
  if (!src || !dst) throw new Error(`v130 move: missing zone ${srcZoneId}→${dstZoneId}`);
  if (!src.rooms[local]) throw new Error(`v130 move: missing room ${srcZoneId}/${local}`);
  if (dst.rooms[local]) throw new Error(`v130 move: duplicate room ${dstZoneId}/${local}`);
  const room = src.rooms[local];
  delete src.rooms[local];
  room.spawns = (room.spawns || []).map((s) => ({
    ...s,
    npc: s.npc ? (String(s.npc).includes('/') ? s.npc : `${srcZoneId}/${s.npc}`) : s.npc,
  }));
  room.zone = dstZoneId;
  const meta = metaOf(dstZoneId);
  if (meta.block) room.block = meta.block;
  if (meta.region) room.region = meta.region;
  if (meta.levelBand) room.levelBand = meta.levelBand;
  dst.rooms[local] = room;
}

function reorderRooms(zone, order) {
  if (!order) return;
  const next = {};
  for (const id of order) if (zone.rooms[id]) next[id] = zone.rooms[id];
  for (const [id, room] of Object.entries(zone.rooms)) if (!next[id]) next[id] = room;
  zone.rooms = next;
}

/** 把 V130 的搬遷、新房、NPC、排序套用到 byId/v21 zones（geography 之前）。 */
export function applyLingjieV130(byId, zones) {
  // 0) 確保 v126 清空板塊後重建的兩個新板塊存在（tianling／dajin-sects）。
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
  // 1) 搬房。
  for (const [oldFull, targetZoneId] of Object.entries(V130_ROOM_MOVES)) {
    const [srcZoneId, local] = oldFull.split('/');
    moveRoom(byId, srcZoneId, local, targetZoneId);
  }
  // 2) 補新房。
  let roomsAdded = 0;
  for (const [zoneId, specs] of Object.entries(ROOM_DEFS)) {
    const zone = byId.get(zoneId);
    if (!zone) throw new Error(`v130 expand: missing zone ${zoneId}`);
    for (const spec of specs) {
      if (zone.rooms[spec[0]]) continue;
      zone.rooms[spec[0]] = makeRoomV130(zoneId, spec);
      roomsAdded++;
    }
  }
  // 3) 房間順序（地圖網格配置）。
  for (const [zoneId, order] of Object.entries(V130_ROOM_ORDER)) {
    const zone = byId.get(zoneId);
    if (zone) reorderRooms(zone, order);
  }
  // 4) rank1 入門師尊：沿用既有 NPC full id（不新增靈界 NPC，v105 npcCount 維持 303）。
  let npcsAdded = 0;
  for (const def of V130_NEW_MASTERS) {
    const [srcZone, srcKey] = String(def.from).split('/');
    const proto = byId.get(srcZone)?.npcs?.[srcKey];
    if (!proto) throw new Error(`v130 reuse rank1 missing ${def.from}`);
    const level = def.level, cat = def.cat, force = def.force, arts = [...def.arts];
    const baseCats = [...new Set(['force', 'dodge', 'parry', cat, ...arts.flatMap((a) => LINGJIE_ARTS[a]?.cats || [])])];
    const teaches = {
      ...Object.fromEntries(baseCats.map((c) => [c, level])),
      [force]: level,
      ...Object.fromEntries(arts.map((a) => [a, level])),
    };
    const weaponOf = cat === 'sword' ? 'common/steel-sword' : cat === 'blade' ? 'common/iron-blade' : cat === 'unarmed' ? 'common/knuckles' : 'common/wand';
    proto.name = def.name;
    proto.title = def.title;
    proto.level = level;
    proto.gender = def.gender || proto.gender || 'male';
    proto.desc = def.desc;
    proto.ids = [...new Set([def.name, srcKey, ...(proto.ids || [])])];
    proto.flags = [...new Set([...(proto.flags || []).filter((f) => !['nokill', 'boss', 'elite', 'animal', 'machine', 'shopkeeper', 'main'].includes(f)), 'sect-master', 'spar', 'guide'])];
    proto.skills = { ...teaches, literate: Math.min(level, 150) };
    proto.enable = { force, [cat]: arts[0] };
    proto.master = { family: def.family, rank: 1, public: false, teaches };
    proto.weapon = weaponOf;
    proto.wear = [...(proto.wear || [])];
    proto.abilities = ABILITIES(def.name, level);
    proto.attackMsgs = [`$N抬手凝出一道靈光，直取$n的$l！`, `$N周身法力一盪，威力駭人地轟向$n的$l！`];
    proto.drops = [...(proto.drops || []).slice(0, 3), { item: 'common/salve', chance: 0.4 }, { item: 'common/neili-pill', chance: 0.2 }];
    proto.ask = {
      ...(proto.ask || {}),
      '來歷|身分|身份': `${def.name}：${def.title}。`,
      '拜師|入門': `欲入我${def.family} 一脈，先於此登記；入門後我先傳吐納與基本功，再引你去見掌門修習本派絕學。`,
      '修煉|指點': '凡入門者先練基本功與本派內功，待根基穩固再向掌門請教；掌門座前須貢獻與經驗達標方能拜入二階。',
    };
    proto._lingjie = true;
    proto._v130 = true;
    proto._v130_reuse = true;
    proto._v130_room = def.room;
    npcsAdded++;
  }
  void npcsAdded;
  // 5) 師尊升階：rank2＋minContrib 20／minExp 5000。
  const masters = allLingjieMasters(byId);
  const promoted = new Set();
  // 5a) 17 單師尊派：既有單師尊升 rank2（新 rank1 已於上一步建立）。
  for (const sect of LINGJIE_SECTS) {
    if (V130_PROMOTE_HIGHEST_FAMILIES.includes(sect.id)) continue;
    const list = masters.filter((m) => m.proto.master.family === sect.id);
    if (!list.length) continue;
    // 單師尊派；若有多位（舊資料異常）取最高等者。
    list.sort((a, b) => (b.proto.level || 0) - (a.proto.level || 0));
    markRank2(list[0].proto, sect.id);
    promoted.add(sect.id);
  }
  // 5b) 已有 2–3 位師尊派：取最高等者升 rank2。
  for (const fid of V130_PROMOTE_HIGHEST_FAMILIES) {
    const list = masters.filter((m) => m.proto.master.family === fid);
    if (!list.length) continue;
    list.sort((a, b) => (b.proto.level || 0) - (a.proto.level || 0));
    markRank2(list[0].proto, fid);
    promoted.add(fid);
  }
  // 6) 信物與秘笈來源：確保每派有 master 掉本派信物（既有道具原型）與秘笈。
  for (const sect of LINGJIE_SECTS) {
    const list = masters.filter((m) => m.proto.master.family === sect.id);
    const token = V130_SECT_TOKENS[sect.id];
    const manual = sect.manual || null;
    const legacyManual = V130_LEGACY_MANUALS[sect.id] || null;
    for (const m of list) {
      if (m.proto.master.rank === 2) {
        addDrop(m.proto, token, 0.8);
        if (manual) addDrop(m.proto, manual, 0.5);
        if (legacyManual) addDrop(m.proto, legacyManual, 0.4);
      }
    }
    if (!list.some((m) => (m.proto.drops || []).some((d) => (typeof d === 'string' ? d : d.item) === token))) {
      const target = list.find((m) => m.proto.master.rank === 2) || list[0];
      if (target) addDrop(target.proto, token, 0.8);
    }
  }
  // 7) 青元行宮 7 位 NPC 分流：青元行宮（韓立／青元子／南宮婉）→ 外殿（知客／莫簡離／魔光）→ 劍氣台（蟹道人）。
  const qingyuan = byId.get('w-lingjie-tianyuan')?.rooms?.['qingyuan-palace'];
  if (qingyuan) {
    const keep = new Set(['w-lingjie-mojie/han-li-dacheng', 'w-lingjie-mojie/qingyuanzi', 'w-lingjie-mojie/nangong-wan']);
    qingyuan.spawns = qingyuan.spawns.filter((s) => keep.has(s.npc));
    const terrace = byId.get('w-lingjie-tianyuan')?.rooms?.['qingyuan-sword-terrace'];
    if (terrace && !terrace.spawns.some((s) => s.npc === 'w-lingjie-mojie/xiedaoren')) {
      terrace.spawns.push({ npc: 'w-lingjie-mojie/xiedaoren', max: 1 });
    }
  }
  // 8) 真靈王殿 8 NPC 分流：正殿（白澤／岳冕／羅睺）、偏殿（墨玉／柳岐／朱厭）、祭壇（山嶽巨猿／檮杌）。
  const palace = byId.get('w-lingjie-wilds')?.rooms?.['bahuang-zhenling-palace'];
  if (palace) {
    const keep = new Set(['baize', 'yuemiao', 'luohou',
      'w-lingjie-wilds/baize', 'w-lingjie-wilds/yuemiao', 'w-lingjie-wilds/luohou']);
    palace.spawns = (palace.spawns || []).filter((s) => keep.has(s.npc));
    for (const s of palace.spawns) if (!String(s.npc).includes('/')) s.npc = `w-lingjie-wilds/${s.npc}`;
  }
  return { roomsAdded, npcsAdded, promoted: promoted.size };
}

// 自訂 2D 座標：大晉四宗駐地（5×5 棋盤，四宗分據四角＋4 房山道緩衝＋中央空地）
const DAJIN_COORDS = Object.freeze({
  'taiyi-outer-gate': [0, 0], 'taiyi-sun-hall': [1, 0], 'yuantian-pavilion': [0, 1], 'taiyi-chunyang-terrace': [1, 1],
  'xiaoji-frost-path': [3, 0], 'xiaoji-ice-palace': [4, 0], 'body-tempering-spring': [3, 1], 'xiaoji-frost-hall': [4, 1],
  'dayan-bamboo-ridge': [0, 3], 'dayan-puppet-hall': [1, 3], 'low-spirit-mine-deep': [0, 4], 'dayan-bamboo-court': [1, 4],
  'tianmo-ash-valley': [3, 3], 'tianmo-altar': [4, 3], 'spirit-beast-deep': [3, 4], 'tianmo-demonic-cavern': [4, 4],
  'tianyuan-city-gate': [2, 1], 'dajin-sect-road-west': [1, 2], 'dajin-sect-road-east': [3, 2], 'outer-dormitory': [2, 3],
});

/** v130 後置：v110 原著角色（冰魄仙子／車老妖／雷羅等）在 v21 之後才掛入師承，
 * 於全部 zones 建立完成後，重算 5 個多師尊派「取最高等者升 rank2」。 */
export function applyLingjieV130Post(byId) {
  const masters = allLingjieMasters(byId);
  for (const fid of V130_PROMOTE_HIGHEST_FAMILIES) {
    const list = masters.filter((m) => m.proto.master?.family === fid);
    if (!list.length) continue;
    for (const m of list) {
      if (m.proto.master.rank === 2) {
        delete m.proto.master.minContrib;
        delete m.proto.master.minExp;
      }
      m.proto.master.rank = 1;
    }
    list.sort((a, b) => (b.proto.level || 0) - (a.proto.level || 0));
    markRank2(list[0].proto, fid);
    const sect = LINGJIE_SECTS.find((s) => s.id === fid);
    if (sect) {
      addDrop(list[0].proto, V130_SECT_TOKENS[fid], 0.8);
      if (sect.manual) addDrop(list[0].proto, sect.manual, 0.5);
      if (V130_LEGACY_MANUALS[fid]) addDrop(list[0].proto, V130_LEGACY_MANUALS[fid], 0.4);
    }
  }
  return true;
}
export const V130_CUSTOM_LAYOUTS = Object.freeze({
  'w-lingjie-dajin-sects': Object.freeze({
    coords: Object.freeze(Object.fromEntries(Object.entries(DAJIN_COORDS).map(([k, [gx, gy]]) => [k, Object.freeze([16 + gx, -20 + gy, 0])]))),
    edges: Object.freeze((() => {
      const arr = [];
      const entries = Object.entries(DAJIN_COORDS);
      for (let i = 0; i < entries.length; i++) {
        for (let j = i + 1; j < entries.length; j++) {
          const [a, [ax, ay]] = entries[i];
          const [b, [bx, by]] = entries[j];
          if (Math.abs(ax - bx) + Math.abs(ay - by) === 1) arr.push(Object.freeze([a, b]));
        }
      }
      return arr;
    })()),
  }),
});

export default V130_ROOM_MOVES;
