// v126：靈界板塊徹底正名與擴容（11 → 12 大板塊／266 房）
// 在 v2.3 的 11 板塊（234 房）佈局上再做一次整併：
//  - 飛靈聖城與天鵬聖山獨立成 w-lingjie-feiling（18 房）
//  - 地淵深層獨立成 w-lingjie-diyuan（18 房，一至七層）
//  - 原 w-lingjie-mojie-border 併入 w-lingjie-mojie（28 房）；重複「人族青元宮」併入 w-lingjie-tianyuan/qingyuan-palace
// 全部舊 full id 由 LINGJIE_ROOM_MOVES 寫入 world.roomAliases 保持可解析。
import { LINGJIE_BLOCKS, LINGJIE_WORLD_NAME } from './lingjie-sects.js';

const BLOCK = Object.fromEntries(LINGJIE_BLOCKS.map((b) => [b.zone, b]));

// v2.3（11 板塊）full id → v1.26 最終板塊 zone id。
export const V126_FINAL_ZONE = Object.freeze({
  // ── 板塊三：飛靈聖城與天鵬聖山（自原 fengyuan-clans 遷入 11 房）──
  'w-lingjie-fengyuan-clans/feiling-border-gate': 'w-lingjie-feiling',
  'w-lingjie-fengyuan-clans/feiling-sacred-city': 'w-lingjie-feiling',
  'w-lingjie-fengyuan-clans/feiling-training-ground': 'w-lingjie-feiling',
  'w-lingjie-fengyuan-clans/feiling-teleport-array': 'w-lingjie-feiling',
  'w-lingjie-fengyuan-clans/tianpeng-outer-forest': 'w-lingjie-feiling',
  'w-lingjie-fengyuan-clans/tianpeng-hall': 'w-lingjie-feiling',
  'w-lingjie-fengyuan-clans/tianpeng-trial-ground': 'w-lingjie-feiling',
  'w-lingjie-fengyuan-clans/wuguang-corridor': 'w-lingjie-feiling',
  'w-lingjie-fengyuan-clans/wuguang-altar': 'w-lingjie-feiling',
  'w-lingjie-fengyuan-clans/yuelong-palace': 'w-lingjie-feiling',
  'w-lingjie-fengyuan-clans/jinyue-pavilion': 'w-lingjie-feiling',
  // ── 板塊七：靈族聖境・木族聖地與空魚海域 ──
  'w-lingjie-fengyuan-clans/muzu-waterfall-gate': 'w-lingjie-lingzu',
  'w-lingjie-fengyuan-clans/muzu-tree-hall': 'w-lingjie-lingzu',
  'w-lingjie-fengyuan-clans/mumian-forest': 'w-lingjie-lingzu',
  'w-lingjie-mojie/kongyu-abyss': 'w-lingjie-lingzu',
  // ── 板塊八：蠻荒世界（八大真靈古族）──
  'w-lingjie-fengyuan-clans/juyuan-cliff': 'w-lingjie-wilds',
  'w-lingjie-mojie/bahuang-baize-court': 'w-lingjie-wilds',
  'w-lingjie-mojie/bahuang-luohou-abyss': 'w-lingjie-wilds',
  'w-lingjie-mojie/juyuan-stone-road': 'w-lingjie-wilds',
  // ── 板塊四：地淵深層（一至七層）──
  'w-lingjie-leiming/diyuan-gate': 'w-lingjie-diyuan',
  'w-lingjie-leiming/diyuan-layer-1': 'w-lingjie-diyuan',
  'w-lingjie-leiming/diyuan-layer-4': 'w-lingjie-diyuan',
  'w-lingjie-leiming/diyuan-lair': 'w-lingjie-diyuan',
  'w-lingjie-leiming/diyuan-qingmu-hall': 'w-lingjie-diyuan',
  'w-lingjie-leiming/diyuan-yinling-hall': 'w-lingjie-diyuan',
  'w-lingjie-leiming/diyuan-zixue-cavern': 'w-lingjie-diyuan',
  'w-lingjie-leiming/diyuan-yinjia-pool': 'w-lingjie-diyuan',
  'w-lingjie-leiming/diyuan-second-layer': 'w-lingjie-diyuan',
  'w-lingjie-leiming/diyuan-sixth-gate': 'w-lingjie-diyuan',
  // ── 板塊二：天淵城（收回萬妖谷外谷／妖血淬體潭；重複青元宮併入）──
  'w-lingjie-mojie/wanyao-valley-outer': 'w-lingjie-tianyuan',
  'w-lingjie-mojie/yaoxue-pool': 'w-lingjie-tianyuan',
  'w-lingjie-mojie/qingyuan-palace': 'w-lingjie-tianyuan',
  // ── 板塊六：血天大陸、天雲十三族與黃泉地火 ──
  'w-lingjie-mojie/huangquan-earthfire': 'w-lingjie-xuetian',
  'w-lingjie-mojie/xiuluo-spider-nest': 'w-lingjie-xuetian',
  // ── 板塊三：角蚩族・雲城與海王外海（影族幽暗谷／夜叉鬼淵／碧影擂台）──
  'w-lingjie-mojie/yingzu-dark-valley': 'w-lingjie-fengyuan-clans',
  'w-lingjie-mojie/yecha-abyss': 'w-lingjie-fengyuan-clans',
  'w-lingjie-mojie/biying-arena': 'w-lingjie-fengyuan-clans',
  // ── 板塊五：雷鳴大陸與洗靈池（遷回洗靈池／洗靈谷／洗靈池畔）──
  'w-lingjie-mojie-border/wash-spirit-pool': 'w-lingjie-leiming',
  'w-lingjie-mojie-border/wash-spirit-valley': 'w-lingjie-leiming',
  'w-lingjie-mojie-border/xiling-pool-bank': 'w-lingjie-leiming',
  // ── 板塊十一：魔界聖域、魔劫前線與飛昇台（原魔界邊境 15 房併入）──
  'w-lingjie-mojie-border/realm-barrier': 'w-lingjie-mojie',
  'w-lingjie-mojie-border/allied-supply-camp': 'w-lingjie-mojie',
  'w-lingjie-mojie-border/majie-frontline': 'w-lingjie-mojie',
  'w-lingjie-mojie-border/demon-gold-outer': 'w-lingjie-mojie',
  'w-lingjie-mojie-border/demon-gold-deep': 'w-lingjie-mojie',
  'w-lingjie-mojie-border/sha-temper-outer': 'w-lingjie-mojie',
  'w-lingjie-mojie-border/sha-temper-pool': 'w-lingjie-mojie',
  'w-lingjie-mojie-border/nirvana-front-hall': 'w-lingjie-mojie',
  'w-lingjie-mojie-border/feisheng-immortal-dais': 'w-lingjie-mojie',
  'w-lingjie-mojie-border/mojie-rift-gate': 'w-lingjie-mojie',
  'w-lingjie-mojie-border/mojie-border-road': 'w-lingjie-mojie',
  'w-lingjie-mojie-border/mojie-ancestor-battlefield': 'w-lingjie-mojie',
  'w-lingjie-mojie-border/majie-ascension-platform': 'w-lingjie-mojie',
  'w-lingjie-mojie-border/mojie-supply-port': 'w-lingjie-mojie',
  'w-lingjie-mojie-border/mojie-scout-camp': 'w-lingjie-mojie',
});

// v2.1 早期搬遷（不經 reblock）的舊 full id → 最終 zone。
const EXTRA_ALIASES = Object.freeze({
  'w-lingjie-tianyuan/leiming-continent': 'w-lingjie-leiming',
  'w-lingjie-tianyuan/wash-spirit-pool': 'w-lingjie-leiming',
  'w-lingjie-tianyuan/guanghan-ruin': 'w-lingjie-guanghan',
  'w-lingjie-mojie/linghuang-temple': 'w-lingjie-lingzu',
});

/**
 * 由 v2.3 的搬遷表與 v126 最終板塊表，合併出所有歷史舊 full id → 最終 zone 的對照表。
 * 供 lingjie.js install 寫入 world.roomAliases（舊存檔／舊指令／舊測試相容）。
 */
export function buildLingjieV126RoomMoves(oldTargets) {
  const moves = {};
  for (const [oldFull, v123Zone] of Object.entries(oldTargets)) {
    const [srcZone, local] = oldFull.split('/');
    const finalZone = V126_FINAL_ZONE[`${v123Zone}/${local}`] || v123Zone;
    if (finalZone !== srcZone) moves[oldFull] = finalZone;
  }
  for (const [v123Full, finalZone] of Object.entries(V126_FINAL_ZONE)) {
    const [srcZone] = v123Full.split('/');
    if (finalZone !== srcZone) moves[v123Full] = finalZone;
  }
  for (const [oldFull, finalZone] of Object.entries(EXTRA_ALIASES)) {
    if (oldFull.split('/')[0] !== finalZone) moves[oldFull] = finalZone;
  }
  return Object.freeze(moves);
}

// 新增 33 房（每房 1–2 隻生怪，沿用既有靈界 NPC 原型 full id）。
// [id, 名稱, 旗標, 生怪(full id 逗號分隔), 描述]
const NEW_ROOMS = Object.freeze({
  'w-lingjie-tianyuan': [
    ['tianyuan-auction-branch', '天淵拍賣分廳', 'safe,city,shop,pawn', 'w-lingjie-tianyuan/auction-master,w-lingjie-tianyuan/tianyuan-gate-guard',
      '天淵城外城拍賣分廳專拍靈界同階靈寶與真靈材料，紫金拍賣槌一落，滿場修士屏息競價；分廳管事坐鎮高台，亦收購功法秘笈與多餘戰利品。'],
    ['shengdao-sword-ground', '聖島劍坪', 'safe,outdoor,sect-hall', 'w-lingjie-tianyuan/shengdao-disciple,w-lingjie-tianyuan/qingyuan-gate-disciple',
      '聖島玉階之上的劍坪，三十六道劍痕深嵌青石，聖島弟子與青元宮門人在此試劍論道；坪邊石碑刻著「護道」二字，劍意清正綿長。'],
  ],
  'w-lingjie-feiling': [
    ['disha-clan-zone', '七十二地煞族區', 'safe,outdoor', 'w-lingjie-fengyuan-clans/feiling-gate-guard,w-lingjie-fengyuan-clans/tianpeng-forest-hawk',
      '飛靈族七十二地煞支脈聚居的街區，七十二面地煞獸旗沿山道排列，各支以地煞之氣淬體煉法；往來族人多帶飛靈羽飾，也接納外界散修交換妖材。'],
    ['tianpeng-secret-hall', '天鵬秘殿', 'safe,sect-hall', 'w-lingjie-fengyuan-clans/tianpeng-guard',
      '天鵬聖山深處的秘殿，殿頂懸著一對金翅鵬羽，殿壁刻滿扶搖風雷經文；唯有天鵬真傳與得其認可者方能入內參悟風雷極速奧義。'],
    ['wuguang-spirit-falls', '五光靈瀑', 'safe,outdoor,water', 'w-lingjie-fengyuan-clans/wuguang-page,w-lingjie-fengyuan-clans/wuguang-master',
      '五光聖族靈瀑自五色峰壁傾瀉而下，瀑水在日光中折射金木水火土五色神光；瀑底水潭靈氣濃郁，五光族弟子常在此洗鍊法體與五色靈光。'],
    ['feiling-sacred-palace', '飛靈聖城主殿', 'safe,city,sect-hall', 'w-lingjie-fengyuan-clans/feiling-gate-guard,w-lingjie-fengyuan-clans/feiling-merchant',
      '飛靈聖城中央主殿，殿柱盤著展翼飛靈浮雕，城徽懸於殿門之上；飛靈族長老與越隆老祖於此議事，亦在此接見自天淵、雲城前來拜訪的各族修士。'],
    ['tianpeng-feather-terrace', '天鵬翎羽台', 'outdoor', 'w-lingjie-fengyuan-clans/tianpeng-forest-hawk',
      '天鵬聖山半腰的翎羽台，台面散落著天鵬換羽時遺落金翎，風起時翎羽嗡鳴如雷；天鵬族青年在此比試御風之術，勝者可獲長老贈羽。'],
    ['yuelong-courtyard', '越隆別院', 'safe,city,inn', 'w-lingjie-fengyuan-clans/yuelong-laozu',
      '飛靈聖城越隆大殿旁的別院，院中植著千年靈槐，清泉繞階；越隆老祖閉關之餘常在此點撥後輩，院中侍者備有靈茶與客房供遠來修士歇腳。'],
    ['jinyue-garden', '金悅靈園', 'safe,outdoor', 'w-lingjie-fengyuan-clans/jinyue-xianzi,w-lingjie-fengyuan-clans/feiling-merchant',
      '金悅仙子打理的金悅靈園，園內遍植靈桂與雷紋藤，花瓣落處流淌淡金雷光；仙子於園中傳授遁術與雷法，亦與來客交換珍稀靈材。'],
  ],
  'w-lingjie-fengyuan-clans': [
    ['yuncheng-market', '雲城坊市', 'safe,city,inn,shop,pawn', 'w-lingjie-fengyuan-clans/jiaochi-sea-guard,w-lingjie-fengyuan-clans/yingzu-black-merchant',
      '雲城坊市依角蚩族海港而建，青石長街兩旁商鋪懸著各族旗幡，海風裹著鹹腥與靈藥香；散修與海族在此交換妖丹、靈材與消息，拍賣會前夕更是人聲鼎沸。'],
    ['yuncheng-teleport-array', '雲城傳送陣', 'safe,outdoor,teleport', 'w-lingjie-fengyuan-clans/jiaochi-sea-guard',
      '雲城傳送陣以海藍晶石嵌成，陣紋如潮汐般起伏明滅，可通靈界諸大陸；守陣衛士核對往來令牌，並提醒修士跨海傳送需避開魔潮與風暴。'],
    ['yuncheng-sea-market', '雲城海市樓', 'safe,city,shop,pawn', 'w-lingjie-fengyuan-clans/myriad-auction-host,w-lingjie-fengyuan-clans/yingzu-black-merchant',
      '雲城海市樓臨海而立，樓中陳列著海王外海打撈的珊瑚靈材、角蚩戰甲與萬族奇物；掌櫃與各族商隊關係深厚，凡有珍寶多先送至此估價。'],
    ['haiwang-outer-reef', '海王外海礁島', 'outdoor,water', 'w-lingjie-fengyuan-clans/jiaochi-sea-guard',
      '海王外海礁島錯落於怒濤之間，礁石被海獸撞出交錯裂紋，潮退時可見礁縫間閃爍的深海靈晶；角蚩海衛於此設哨，警戒深海妖獸與外來戰船。'],
    ['haiwang-coral-garden', '海王珊瑚園', 'safe,outdoor,water', 'w-lingjie-fengyuan-clans/jiaochi-sea-guard',
      '海王珊瑚園生於外海淺灣，五彩珊瑚組成千步迷宮，水中靈氣溫潤如春；海王蛟將遣衛看守，尋常人未得允許不得採摘園中靈珊。'],
    ['jiaochi-warship-dock', '角蚩戰船埠', 'safe,outdoor,water', 'w-lingjie-fengyuan-clans/jiaochi-sea-guard,w-lingjie-fengyuan-clans/yecha-ghost-general',
      '角蚩戰船埠泊著數十艘以妖骨與玄鐵加固的樓船，船首刻著猙獰角蚩圖騰；水手與海衛在此搬運海獸妖丹與戰備靈材，戰船一出便巡弋海王外海。'],
    ['jiaochi-totem-hall', '角蚩圖騰殿', 'safe,sect-hall', 'w-lingjie-fengyuan-clans/jiaochi-sea-king,w-lingjie-fengyuan-clans/jiaochi-sea-guard',
      '角蚩圖騰殿供奉著歷代海王與戰神圖騰，殿壁以深海玄晶拼成角蚩圖紋；海王蛟將於此坐鎮，族中強者在殿前受封戰號、領取戰甲。'],
    ['yingzu-secret-passage', '影族密道', 'outdoor', 'w-lingjie-fengyuan-clans/yingzu-shadow-assassin',
      '影族密道藏於雲城地下的暗渠之間，甬道曲折幽暗，壁間以影族秘紋吸納微光；影族刺客在此往來傳遞密信，外人若無引路人極易迷失其中。'],
    ['yecha-ghost-palace', '夜叉鬼殿', 'outdoor,boss-room', 'w-lingjie-fengyuan-clans/yecha-ghost-general',
      '夜叉鬼殿依海蝕洞窟而成，殿中鬼火幽藍，供著面目猙獰的夜叉神像；夜叉鬼將率鬼卒盤踞於此，怨魂被殿中鬼氣牽引，成為海上一處凶名遠播的險地。'],
    ['biying-arena-forecourt', '碧影擂台前庭', 'safe,outdoor', 'w-lingjie-mojie/biying,w-lingjie-mojie/xiongsi-wang',
      '碧影強者擂台懸於雲城外海虛空，前庭以萬族石碑列名歷屆強者；碧影與凶司王、佛骨王常駐擂中，凡欲奪元罡罩者須先至此登記。'],
  ],
  'w-lingjie-diyuan': [
    ['diyuan-wind-rift', '地淵二層・陰風裂谷', 'outdoor', 'w-lingjie-tianyuan/diyuan-bat,w-lingjie-tianyuan/diyuan-bone-demon',
      '地淵二層的陰風裂谷深不見底，裂谷兩壁滲著冷冽陰氣，罡風如刀自谷底倒捲而上；地淵陰蝠成群結隊貼壁飛行，骨魔則在風隙間伺機撲擊來者。'],
    ['diyuan-bone-marsh', '地淵二層・腐骨沼', 'outdoor', 'w-lingjie-tianyuan/diyuan-bat,w-lingjie-tianyuan/diyuan-deep-fiend',
      '腐骨沼泥濘腥黑，爛泥中半埋著不知多少修士與妖獸的白骨，沼面浮著幽綠鬼火；陰蝠與地淵骨魔循著死氣聚來，沼氣吸久了連法力都會凝滯。'],
    ['diyuan-thunder-wood', '地淵三層・雷紋木林', 'outdoor', 'w-lingjie-tianyuan/diyuan-bone-demon,w-lingjie-leiming/thunder-python',
      '地淵三層深處竟生著一片雷紋木林，古木枝幹纏繞著淡紫雷紋，林間雷靈氣與地淵妖氣交織；千雷蟒自地上雷谷誤入此處，盤踞林中吞吐雷霆。'],
    ['diyuan-demon-stone-forest', '地淵四層・魔煞石林', 'outdoor', 'w-lingjie-tianyuan/diyuan-deep-fiend,w-lingjie-tianyuan/diyuan-bone-demon',
      '魔煞石林石峰林立如戟，峰面被魔煞之氣染成暗紫，石隙間流淌著粘稠魔霧；地淵魔將在此操練妖兵，骨魔守衛著通往五層的甬道。'],
    ['diyuan-yaowang-side-hall', '地淵五層・妖王偏殿', 'safe,outdoor,sect-hall', 'w-lingjie-tianyuan/diyuan-yaojiang,w-lingjie-tianyuan/diyuan-yaowang',
      '妖王偏殿以巨獸骸骨為樑柱，殿中石座覆著漆黑妖皮；地淵妖王在此接見各族妖將，偏殿後方另有秘道通向紫血煉傀窟。'],
    ['diyuan-puppet-grave', '地淵五層・傀儡墓', 'outdoor', 'w-lingjie-tianyuan/diyuan-bone-demon,w-lingjie-tianyuan/dixue-laoguai',
      '傀儡墓中堆滿煉廢的傀儡殘軀與符文斷臂，斷裂的傀儡臂偶爾還會抽動一下；地血老怪的煉傀廢料皆棄於此，殘留的血煞符陣令墓中陰風更寒。'],
    ['diyuan-minghe-dark-mouth', '地淵七層・冥河暗口', 'outdoor,boss-room,danger', 'w-lingjie-tianyuan/diyuan-deep-fiend,w-lingjie-tianyuan/diyuan-bat',
      '地淵第七層的冥河暗口幽深如咽喉，暗河自石壁裂隙湧出，河水腥冷泛著冥河特有的幽光；陰甲玄鬼的餘魂與地淵魔將徘徊暗口，不時傳來低沉水聲。'],
    ['diyuan-nether-ferry', '地淵七層・冥渡', 'safe,outdoor,water', 'w-lingjie-tianyuan/diyuan-bat',
      '冥渡是地淵七層唯一一處渡口，一條以陰木紮成的渡船繫在石樁上，船頭掛著引魂燈；傳說能由此順暗河漂往冥河之地，但渡船需以陰煞靈石為資。'],
  ],
  'w-lingjie-leiming': [
    ['jiaochi-thunder-camp', '角蚩雷營', 'safe,outdoor', 'w-lingjie-leiming/jiaochi-Outpost-warrior,w-lingjie-leiming/thunder-plains-eagle',
      '角蚩族派駐雷鳴大陸的雷營，營帳以絕緣雷紋獸皮縫成，營中立著引雷銅柱；角蚩雷衛在此淬鍊雷靈之氣，也監視千雷谷與蠻荒古道的異動。'],
    ['ancient-thunder-array', '古雷陣台', 'safe,outdoor,temper', 'w-lingjie-leiming/tianlei-drill-elder,w-lingjie-leiming/thousand-thunder-spirit',
      '古雷陣台是上古雷修遺留的九柱陣台，石柱間雷弧自行往來，台面雷紋深深刻入岩層；天雷宗教習常帶弟子在此引九天雷霆淬體，陣台深處仍封著一縷遠古雷靈。'],
    ['wash-spirit-lower-court', '洗靈池下院', 'safe,city,inn', 'w-lingjie-leiming/wash-spirit-guide,w-lingjie-leiming/leiming-ferryman',
      '洗靈池下院依洗靈谷而建，青瓦小院中晾著藥草與靈布，院角引池水成渠；前來洗靈的修士多在此歇腳淨身，院中靈童熟知洗靈流程與忌諱。'],
    ['leiming-thunder-herb-valley', '雷鳴藥谷', 'outdoor', 'w-lingjie-leiming/thunder-lion-cub,w-lingjie-leiming/thunderstorm-wraith',
      '雷鳴藥谷中雷擊木與雷紋草遍地生長，空氣裡瀰漫清苦藥香與淡淡焦味；谷中雷靈氣濃得化作薄霧，雷暴幼獅與雷暴遊魂常循藥香而來。'],
    ['leiming-ancient-dock', '雷鳴古渡', 'safe,outdoor,water', 'w-lingjie-leiming/leiming-ferryman,w-lingjie-leiming/thunder-plains-eagle',
      '雷鳴古渡的石階被河水沖刷得圓滑，渡口老船繫在木樁上隨浪輕晃；往來天淵、雷鳴與廣寒界的修士多在此搭船，船夫也兼售乾糧與渡口消息。'],
  ],
  'w-lingjie-mojie': [
    ['allied-command-tent', '聯軍統帥大帳', 'safe,outdoor,sect-hall', 'w-lingjie-mojie/allied-supply-officer,w-lingjie-mojie/frontline-veteran',
      '聯軍統帥大帳立於魔劫前線後方高坡，帳頂懸著人族、靈族與蠻荒八族的聯軍旗；帳中沙盤擺著魔界裂隙與洗煞池地形，統領與老兵日夜在此調度抗魔軍務。'],
  ],
});

function makeRoomV126(zoneId, [id, name, flagsCsv, spawnCsv, desc]) {
  const block = BLOCK[zoneId];
  const flags = ['spirit_rich', ...String(flagsCsv || '').split(',').filter(Boolean)];
  if (flags.includes('temper')) flags.push('tempering-site');
  const spawns = String(spawnCsv || '').split(',').map((s) => s.trim()).filter(Boolean).map((npc) => ({ npc, max: 1 }));
  return {
    id, name, zone: zoneId, block: block?.id, region: block?.name,
    desc: desc || `${name}位於${block?.name || ''}（${block?.levels || ''}）。`,
    flags: [...new Set(flags)], aura: 'spirit_rich', exits: {}, portals: [], spawns,
    details: {
      '地勢': `${name}靈氣與${block?.name || '靈界'}地脈相連，四周靈壓隨深淺而異。`,
      '傳聞': `${name}是靈界${block?.levels || ''}修士歷練、交易或拜師的重要去處。`,
    },
    levelBand: block?.levels,
  };
}

/**
 * v126 第二階段整併：在 v2.3 reblock 完成後執行（geography 之前）。
 * - 搬移 V126_FINAL_ZONE 所列房間到最終板塊（同名重複房合併生怪，如人族青元宮）。
 * - 補上 33 間新房。
 * - 移除已騰空的臨時板塊（w-lingjie-mojie-border）。
 */
export function applyLingjieV126Reblock(byId, zones) {
  const metaOf = (zoneId) => {
    const block = BLOCK[zoneId];
    return {
      block: block?.id,
      region: block?.name,
      levelBand: block?.levels,
      name: `${LINGJIE_WORLD_NAME}・${block?.name || zoneId}`,
    };
  };
  // 1) 搬房／合併重複房。
  for (const [full, targetZoneId] of Object.entries(V126_FINAL_ZONE)) {
    const [srcZoneId, local] = full.split('/');
    const src = byId.get(srcZoneId), dst = byId.get(targetZoneId);
    if (!src || !dst || !src.rooms?.[local]) throw new Error(`v126 reblock: missing room ${full}`);
    const room = src.rooms[local];
    if (dst.rooms[local]) {
      const existing = dst.rooms[local];
      for (const s of room.spawns || []) {
        if (!s.npc) continue;
        const npc = String(s.npc).includes('/') ? s.npc : `${srcZoneId}/${s.npc}`;
        if (!(existing.spawns || []).some((e) => e.npc === npc)) existing.spawns.push({ npc, max: s.max || 1 });
      }
      delete src.rooms[local];
      continue;
    }
    delete src.rooms[local];
    room.spawns = (room.spawns || []).map((s) => (s.npc
      ? { ...s, npc: String(s.npc).includes('/') ? s.npc : `${srcZoneId}/${s.npc}` }
      : s));
    const meta = metaOf(dst.id);
    room.zone = dst.id;
    room.block = meta.block || room.block;
    room.region = meta.region || room.region;
    room.levelBand = meta.levelBand || room.levelBand;
    dst.rooms[local] = room;
  }
  // 2) 補新房。
  for (const [zoneId, specs] of Object.entries(NEW_ROOMS)) {
    const zone = byId.get(zoneId);
    if (!zone) throw new Error(`v126 reblock: missing zone ${zoneId}`);
    for (const spec of specs) {
      if (zone.rooms[spec[0]]) continue;
      zone.rooms[spec[0]] = makeRoomV126(zoneId, spec);
    }
  }
  // 3) 移除已騰空的區域（例如原 w-lingjie-mojie-border）。
  for (let i = zones.length - 1; i >= 0; i--) {
    const z = zones[i];
    if (z && Object.keys(z.rooms || {}).length === 0) {
      zones.splice(i, 1);
      byId.delete(z.id);
    }
  }
  return { zones: zones.length };
}

export const LINGJIE_V126_NEW_ROOM_IDS = Object.freeze(
  Object.entries(NEW_ROOMS).flatMap(([zone, specs]) => specs.map((s) => `${zone}/${s[0]}`)),
);

export default V126_FINAL_ZONE;
