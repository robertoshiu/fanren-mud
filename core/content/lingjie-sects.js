// 《凡人修仙傳・靈界篇》v2.1 浩瀚靈界：8 大板塊、22 可加入門派、99 位模擬玩家與仙界 9 勢力預留。
// 本檔只放資料；installLingjie 時把 22 派、對應內功與 99 位模擬玩家加入世界。
// v2.5：門派 arts 全部改由獨立 lingjie-arts.js 的 LINGJIE_SECT_ARTS 指派，不再共用人界武學。
import { LINGJIE_SECT_ARTS, LINGJIE_ARTS, lingjieManualId } from './lingjie-arts.js';

export const LINGJIE_ZONE_IDS = Object.freeze([
  'w-lingjie-mortal', 'w-lingjie-tianyuan', 'w-lingjie-feiling', 'w-lingjie-fengyuan-clans',
  'w-lingjie-diyuan', 'w-lingjie-leiming', 'w-lingjie-xuetian', 'w-lingjie-lingzu',
  'w-lingjie-wilds', 'w-lingjie-guanghan', 'w-lingjie-minghe', 'w-lingjie-mojie',
  'w-lingjie-tianling', 'w-lingjie-dajin-sects',
]);

export const LINGJIE_ROOM_QUOTA = Object.freeze({
  'w-lingjie-mortal': 16, 'w-lingjie-tianyuan': 24, 'w-lingjie-feiling': 22,
  'w-lingjie-fengyuan-clans': 22, 'w-lingjie-diyuan': 22, 'w-lingjie-leiming': 24,
  'w-lingjie-xuetian': 29, 'w-lingjie-lingzu': 24, 'w-lingjie-wilds': 29,
  'w-lingjie-guanghan': 18, 'w-lingjie-minghe': 19, 'w-lingjie-mojie': 28,
  'w-lingjie-tianling': 18, 'w-lingjie-dajin-sects': 20,
});

export const LINGJIE_BLOCKS = Object.freeze([
  { id: 'block0', index: 0, zone: 'w-lingjie-mortal', name: '風元大陸・人族邊陲與天淵外門', levels: 'L1–L1368', center: [-18, -18, 0], aura: 'spirit_rich',
    desc: '人族邊陲小鎮與靈田、淵天外門演武場與聚靈試煉塔、外城坊市與傳送廣場；靈界本土凡人自此踏上仙途，修成後可往大晉四宗駐地拜師。' },
  { id: 'block1', index: 1, zone: 'w-lingjie-tianyuan', name: '風元大陸・天淵城、聖島、青元宮與百造山', levels: 'L666–L2026', center: [-6, -18, 0], aura: 'spirit_rich',
    desc: '靈界人族四勢力核心：天淵城（外城坊市、拍賣分廳、青冥衛任務殿、百造閣、長老會、傳送大殿）、聖島三皇聖殿／玉階／渡口／劍坪／藥圃、青元行宮與外殿／劍氣台、百造山傀儡爐與外坊。' },
  { id: 'block2', index: 2, zone: 'w-lingjie-feiling', name: '飛靈聖城與天鵬聖山', levels: 'L666–L1920', center: [-18, -6, 0], aura: 'spirit_rich',
    desc: '飛靈族聖城坊市、越隆大殿與金悅閣、天鵬聖殿／試煉台／秘殿與翎羽台、五光長廊／靈台／靈瀑、七十二地煞族區；飛靈傳送陣通往靈界諸大陸。' },
  { id: 'block3', index: 3, zone: 'w-lingjie-fengyuan-clans', name: '角蚩族・雲城與海王外海', levels: 'L666–L1850', center: [-6, -6, 0], aura: 'spirit_rich',
    desc: '角蚩海濱／戰船埠／圖騰殿、海王珊瑚殿與外海礁島、雲城坊市與萬族拍賣會／議事壇、影族暗市與密道、夜叉鬼淵、碧影強者擂台（萬族強者之戰）。' },
  { id: 'block4', index: 4, zone: 'w-lingjie-diyuan', name: '地淵深層（一至七層）', levels: 'L1111–L1920', center: [6, 6, -4], aura: 'spirit_rich',
    desc: '垂直七層立體迷宮：一層地淵妖巢與入口營地、二層陰風裂谷與腐骨沼、三層青木妖殿（祭雷術／五色孔雀真血）、四層陰靈石殿與魔煞石林、五層紫血煉傀窟與妖王偏殿、六層陰甲玄鬼潭（解救元瑤與妍麗）、七層冥河暗口與冥渡。' },
  { id: 'block5', index: 5, zone: 'w-lingjie-leiming', name: '雷鳴大陸與洗靈池', levels: 'L459–L1720', center: [6, -6, 0], aura: 'spirit_rich',
    desc: '雷鳴渡口、雷暴荒原、千雷谷與古雷陣台、天雷宗山門／練雷坪／正殿、雷鳴古戰場、角蚩雷營、魚氏奇物閣、古佛金剛遺蹟、蠻荒古道入口，以及能重塑靈根的洗靈池／洗靈谷／洗靈池畔。' },
  { id: 'block6', index: 6, zone: 'w-lingjie-xuetian', name: '血天大陸、天雲十三族與黃泉地火', levels: 'L987–L2026', center: [-18, 6, 0], aura: 'spirit_rich',
    desc: '血天赤原邊城、血沙荒漠、血骨煉血堂與總壇、血煞煉體淵、血原古道（西段／東段／驛站）、血海海岸／靈脈／祭台、天雲聖城與晶族聖殿、赤融火山、天晶城坊市、火陽族聖壇、角魔族前哨、百族大戰前線、黃泉地火之地（黑雨上人／黃粱石靈）與修羅蛛聖巢。' },
  { id: 'block7', index: 7, zone: 'w-lingjie-lingzu', name: '靈族聖境・木族聖地與空魚海域', levels: 'L987–L1950', center: [18, -6, 0], aura: 'spirit_rich',
    desc: '靈皇聖殿與靈族外城坊市、化靈閣與化靈池、靈衛校場、玄天靈樹與祭壇、靈境傳送陣、木族聖樹林與木棉聖樹核心（木生珠）、木族青瀑口與萬木靈樹殿、空魚靈淵（藍藥）。' },
  { id: 'block8', index: 8, zone: 'w-lingjie-wilds', name: '蠻荒世界（八大真靈古族）', levels: 'L987–L2026', center: [-6, 6, 0], aura: 'spirit_rich',
    desc: '蠻荒八族邊境與集市、八荒山真靈王殿（白澤・岳冕・墨玉・山嶽巨猿・柳岐・羅睺・朱厭・檮杌，分流至偏殿與真靈祭壇）、八荒真靈古道、真靈血池與雷鵬古巢、上古真靈禁地、蠻荒古傳送壇、天狼古原、巨猿石道與演武崖、白澤天機亭、羅睺吞魔淵、神識秘境。' },
  { id: 'block9', index: 9, zone: 'w-lingjie-guanghan', name: '廣寒界秘境', levels: 'L1111–L2026', center: [6, 18, 1], aura: 'spirit_rich',
    desc: '廣寒令傳送殿、廣寒界殘門、上古仙界靈藥園、蟹道人覺醒古殿、真極之膜碎片、廣寒月池與仙界古陣；全境位於上層 z=+1。' },
  { id: 'block10', index: 10, zone: 'w-lingjie-minghe', name: '冥河之地與苦靈島海域', levels: 'L1369–L2026', center: [-6, 18, 0], aura: 'spirit_rich',
    desc: '冥河陰潭岸邊與陰島、冥河神乳潭、青元渡劫台（斬黃元子與不滅天尊）、冥河魂林、苦靈島渡口／海市／劍塚／風暴崖、玄天劍壇與寒冰密洞。' },
  { id: 'block11', index: 11, zone: 'w-lingjie-mojie', name: '魔界聖域、魔劫前線與飛昇台', levels: 'L1500–L2026', center: [18, 6, -1], aura: 'spirit_rich',
    desc: '魔界聖域入口與涅槃始祖殿、寶花始祖行宮、元魘始祖魔域、六極魔壇、血光魔海、風元血祭祭壇（血祭魔王馬良）、魔劫前線戰場與聯軍補給營、洗煞池、魔界空間裂隙、飛昇雷劫台與飛昇仙界接引台。' },
  { id: 'block12', index: 12, zone: 'w-lingjie-tianling', name: '風元大陸・天靈城與萬妖谷', levels: 'L666–L2026', center: [6, -18, 0], aura: 'spirit_rich',
    desc: '自天淵拆出的妖族板塊：人妖界碑、天靈妖市與迎賓殿、妖聖殿、天靈聖殿與妖祖塔、冰鳳雪峰／巢穴、天靈月池與靈泉、萬妖谷外谷／總壇／萬妖大殿、萬妖試煉崖、萬妖獸嶺、煉骨坊與血谷（天靈城・妖族聖殿、萬妖谷二派駐地）。' },
  { id: 'block13', index: 13, zone: 'w-lingjie-dajin-sects', name: '靈界大晉四宗駐地', levels: 'L1–L1368', center: [18, -18, 0], aura: 'spirit_rich',
    desc: '自風元外城拆出的大晉飛昇四宗靈界駐地：西北太一門（太一純陽分壇山門／劍殿／淵天閣／純陽台）、東北小極宮（寒髓冰徑／寒冰閣／鐵血藥泉／寒泉殿）、西南大衍神宗（千竹機關嶺／神識殿／深層靈礦／千竹院）、東南天魔宗（黑煞魔谷／煉體壇／靈獸深林／天魔煞窟），四宗分據四角、以四房山道緩衝隔開。' },
]);

export const LINGJIE_WORLD_NAME = '凡人修仙傳・靈界篇';
export const LINGJIE_SECT_SLOTS = 4;
export const LINGJIE_MAX_SECTS = LINGJIE_SECT_SLOTS;
export const LINGJIE_WORLD = Object.freeze({
  key: 'lingjie', name: LINGJIE_WORLD_NAME, levels: '1–2026', homage: '凡人修仙傳・靈界篇',
  entry: 'w-lingjie-mortal/border-town', plane: 'lingjie',
});

// 22 可加入門派各一門內功；另保留寶花、元魘兩門分支內功供涅槃聖祖宮三殿師尊傳授（不增加可拜師門派數）。
const FORCE_SPECS = [
  ['lj-tianyuan-outer-force', '天淵外門引氣訣', 'lj-tianyuan-outer', 12, '外門引氣', '外門護體氣', '天淵外門由凡入修的引氣根基，法體兼修第一課。'],
  ['lj-taiyi-force', '太一化清經', 'lj-taiyi', 15, '化清純陽氣', '太一靈光罩', '靈界太一門化清純陽心法，新手最穩健的正道法體入門。'],
  ['lj-xiaoji-force', '寒髓玄冰真經', 'lj-xiaoji', 15, '寒髓凍脈', '玄冰真元盾', '小極宮寒髓玄冰心法，以極寒護體與水冰法術控場。'],
  ['lj-dayan-force', '大衍神識訣', 'lj-dayan', 15, '神識威壓', '千竹念絲', '大衍神宗神識推演與千竹傀儡煉製心法。'],
  ['lj-tianmo-force', '天魔煉體訣', 'lj-tianmo', 15, '魔煞鍛骨', '天魔戰體', '天魔宗煞氣鍛骨入門，為梵聖真魔功打下魔道體修根基。'],
  ['lj-wanyaogu-force', '萬妖血脈訣', 'lj-wanyaogu', 14, '妖血沸湧', '萬妖共鳴', '萬妖谷妖血淬體與妖族法術入門心法。'],
  ['lj-hualingge-force', '化靈五行心法', 'lj-hualingge', 15, '五行吐納', '化靈護元', '靈族化靈閣五行吐納與低階靈修純法入門。'],
  ['lj-qingming-force', '青冥巡天訣', 'lj-qingmingwei', 16, '青冥風雷氣', '巡天破邪光', '青冥衛巡守天淵城、以雷風靈氣淬鍊神識的入門內功。'],
  ['lj-qianji-force', '百造千機訣', 'lj-baizao', 15, '千機御器', '神識溫傀', '百造山千機閣以神識御器、溫養傀儡的匠道內功。'],
  ['lj-juyuan-force', '慶猿山嶽戰體訣', 'lj-juyuan', 18, '慶猿戰氣', '山嶽法體', '巨猿慶猿聖族以肉身體魄承載天地之力的戰體功法。'],
  ['lj-xuegumen-force', '血骨煉體經', 'lj-xuegumen', 19, '妖血淬臟', '血骨不滅氣', '血骨門以妖血鍛骨煉臟的血道體修心法。'],
  ['lj-tianling-force', '天靈妖聖典', 'lj-tianling', 21, '妖聖化靈氣', '天靈歸元', '天靈城妖族聖殿化形法體雙修根本典籍。'],
  ['lj-tianpeng-force', '扶搖風雷經', 'lj-tianpeng', 20, '扶搖禦風', '風雷淬羽', '天鵬聖族效鯤鵬摶風、御風雷極速的內功。'],
  ['lj-wuguang-force', '五光破法訣', 'lj-wuguang', 20, '五光流轉', '破法靈元', '五光聖族五行破法與五色神光流轉心法。'],
  ['lj-tianlei-force', '九霄天雷典', 'lj-tianlei', 23, '雷元灌體', '九霄雷盾', '雷鳴天雷宗引九霄雷霆入體，雷靈根炮台的根本內功。'],
  ['lj-shengdao-force', '聖島護道經', 'lj-shengdao', 21, '聖島正氣', '護道金鐘', '人族聖島長老會的正統護道法修心法。'],
  ['lj-linghuang-force', '靈皇五行本源經', 'lj-linghuang', 23, '五行本源氣', '靈皇真元潮', '靈皇聖殿五行本源正宗，靈族高真元法術炮台根基。'],
  ['lj-tianyun-force', '天雲晶陣訣', 'lj-tianyun', 22, '晶源共鳴', '天雲護陣氣', '天雲十三族晶族陣法、晶源與神識共鳴心法。'],
  ['lj-zhenling-force', '八荒真靈契', 'lj-zhenling', 22, '真靈血契', '八荒合靈', '八荒山真靈王盟與真靈訂契、融合真血的傳承心法。'],
  ['lj-shenshi-force', '幻月天外神識訣', 'lj-shenshi', 25, '雙識共鳴', '神識海潮', '天外神識秘宗專修神識海、幻術破防與雙神識寄宿增幅。'],
  ['lj-qingyuan-force', '大乘青元經', 'lj-qingyuan', 24, '浩然青元氣', '青元養劍訣', '青元宮直傳的浩然青元心法，溫養七十二口本命飛劍。'],
  ['lj-niepan-force', '梵聖涅槃經', 'lj-niepan', 26, '魔氣涅槃', '梵聖金剛氣', '涅槃聖祖宮根本魔典，直指本脈梵聖涅槃三變與三頭六臂。'],
  ['lj-baohua-force', '玄天寶花仙藤訣', 'lj-niepan', 21, '仙藤生機', '寶花毒元', '寶花始祖一脈分支：以玄天仙藤生機馭靈植、催熟毒傷。'],
  ['lj-yuanyan-force', '元魘三首魔典', 'lj-niepan', 22, '暗靈魔元', '三首魔威', '元魘始祖一脈分支：暗靈根魔器流與三首魔蛟之力。'],
];

export const LINGJIE_SECT_FORCES = Object.fromEntries(FORCE_SPECS.map(([id, name, family, breakthrough, m1, m2, desc]) => [id, {
  name, type: 'special', cats: ['force'], family, breakthrough, dazuo: 1.35, desc,
  actions: [
    `$N運轉「${name}」，周身靈力激盪化作「${m1}」，直壓$n的$l。`,
    `$N口吐玄訣，催動「${name}」護體真元，「${m2}」如潮汐般湧向$n的$l。`,
    `$N丹田氣海轟鳴，「${name}」靈壓貫日，重重震向$n的$l。`,
  ],
  performs: {
    [`${id}-1`]: { name: m1, kind: 'damage', mult: 2.0, cost: 50, minLevel: 680, msg: `{HIY}$N全力運轉「${name}」，絕招「${m1}」真元貫湧，直擊$n的$l！{NOR}` },
    [`${id}-2`]: { name: m2, kind: 'aoe', mult: 1.75, cost: 75, minLevel: 760, msg: `{HIY}$N靈光大盛，「${name}」的「${m2}」向四周席捲而出，$n被雄渾氣浪震退數步！{NOR}` },
  },
}]));

const ranks = (first, second, third, fourth, fifth, sixth) => [first, second, third, fourth, fifth, sixth];

// 依規格順序的 22 可加入門派（id 與入門檻、代表師尊、模擬玩家數均照 v2.1 總表）。
const SECT_SPECS = [
  { id: 'lj-tianyuan-outer', name: '天淵外門', block: 'block0', force: 'lj-tianyuan-outer-force', minLevel: 1,
    home: 'w-lingjie-mortal/tianyuan-outer-yard', cat: 'sword', master: 'outer-instructor', masterName: '天淵外門教習',
    roots: ['不限'], style: '法體兼修入門', feature: '天淵城設於人族外城的入門道場；L1 凡人由此習吐納、練拳劍，可一路晉入天淵城。',
    ranks: ranks('外門童子', '外門學徒', '外門弟子', '外門執事', '外門教習', '外門首座'),
    arts: [...LINGJIE_SECT_ARTS['lj-tianyuan-outer']], sims: [['趙鐵山', 'm'], ['周青', 'm'], ['林小山', 'm'], ['陳阿牛', 'm'], ['孫翠兒', 'f'], ['吳大勇', 'm']],
    simLevels: [15, 440], manual: lingjieManualId(LINGJIE_SECT_ARTS['lj-tianyuan-outer'][0]), weapon: 'common/steel-sword' },
  { id: 'lj-taiyi', name: '靈界・太一門（大晉正脈）', block: 'block13', force: 'lj-taiyi-force', minLevel: 1,
    home: 'w-lingjie-dajin-sects/taiyi-sun-hall', cat: 'sword', master: 'taiyi-elder', masterName: '太一純陽長老',
    roots: ['金', '火', '不限'], style: '純陽法體雙修', feature: '大晉正道第一宗流傳靈界的外城分脈，修《太一純陽心法》，火金劍氣兼修純陽金身。',
    ranks: ranks('純陽童子', '外壇弟子', '純陽弟子', '純陽真傳', '純陽長老', '太一門主'),
    arts: [...LINGJIE_SECT_ARTS['lj-taiyi']], sims: [['李純陽', 'm'], ['火工道人', 'm'], ['白芷', 'f'], ['石中火', 'm'], ['清風道童', 'm']],
    simLevels: [20, 620], manual: lingjieManualId(LINGJIE_SECT_ARTS['lj-taiyi'][0]), weapon: 'common/steel-sword' },
  { id: 'lj-xiaoji', name: '靈界・小極宮（大晉冰脈）', block: 'block13', force: 'lj-xiaoji-force', minLevel: 1,
    home: 'w-lingjie-dajin-sects/xiaoji-ice-palace', cat: 'spells', master: 'xiaoji-master', masterName: '寒髓宮主',
    roots: ['水', '冰', '不限'], style: '寒冰純法修', feature: '大晉北極冰宮之靈界分脈，修《寒髓玄冰真經》，水冰法術控場與極寒護體，後期與冰鳳支線相連。',
    ranks: ranks('寒髓童子', '冰宮外徒', '冰宮弟子', '寒髓真傳', '冰宮長老', '小極宮主'),
    arts: [...LINGJIE_SECT_ARTS['lj-xiaoji']], sims: [['寒梅', 'f'], ['冰靈兒', 'f'], ['雪師兄', 'm'], ['霜兒', 'f'], ['玄冰子', 'm']],
    simLevels: [20, 620], manual: lingjieManualId(LINGJIE_SECT_ARTS['lj-xiaoji'][0]), weapon: 'common/wand' },
  { id: 'lj-dayan', name: '靈界・大衍神宗（大晉神識）', block: 'block13', force: 'lj-dayan-force', minLevel: 1,
    home: 'w-lingjie-dajin-sects/dayan-puppet-hall', cat: 'spells', master: 'dayan-master', masterName: '大衍宗主',
    roots: ['不限'], style: '神識＋傀儡', feature: '大晉大衍宗與千竹教一脈，修《大衍神識訣》，凡人期即可體驗神識壓制與隨行傀儡。',
    ranks: ranks('千竹童子', '機關學徒', '大衍弟子', '神識真傳', '大衍長老', '大衍宗主'),
    arts: [...LINGJIE_SECT_ARTS['lj-dayan']], sims: [['墨竹', 'm'], ['機關童子', 'm'], ['木師姐', 'f'], ['千竹客', 'm'], ['神識子', 'm']],
    simLevels: [25, 650], manual: lingjieManualId(LINGJIE_SECT_ARTS['lj-dayan'][0]), weapon: 'common/wand' },
  { id: 'lj-tianmo', name: '靈界・天魔宗（大晉魔脈）', block: 'block13', force: 'lj-tianmo-force', minLevel: 1,
    home: 'w-lingjie-dajin-sects/tianmo-altar', cat: 'unarmed', master: 'tianmo-master', masterName: '天魔宗主',
    roots: ['暗', '火', '不限'], style: '魔道體修入門', feature: '大晉魔道第一宗之靈界分脈，修《天魔煉體訣》與梵聖入門篇，以煞氣鍛骨，後期接續魔界洗煞池與涅槃三變。',
    ranks: ranks('天魔童子', '魔宗外徒', '天魔弟子', '煉體真傳', '天魔長老', '天魔宗主'),
    arts: [...LINGJIE_SECT_ARTS['lj-tianmo']], sims: [['毒龍尊者', 'm'], ['陰煞魔君', 'm'], ['黑瞳', 'm'], ['紫血', 'f'], ['魔道玉女', 'f']],
    simLevels: [25, 650], manual: lingjieManualId(LINGJIE_SECT_ARTS['lj-tianmo'][0]), weapon: 'common/knuckles' },
  { id: 'lj-wanyaogu', name: '萬妖谷', block: 'block12', force: 'lj-wanyaogu-force', minLevel: 1,
    home: 'w-lingjie-tianling/wanyao-valley', cat: 'unarmed', master: 'yinlang-yaoshuai', masterName: '銀狼妖帥',
    roots: ['不限'], style: '妖血體修入門', feature: '天靈城外萬妖谷，收人族與妖族弟子，以妖血淬體、妖法入門，L15 起即可在外谷歷練。',
    ranks: ranks('萬妖谷小妖', '外谷妖徒', '萬妖谷妖衛', '內谷妖將', '萬妖谷妖帥', '萬妖谷主'),
    arts: [...LINGJIE_SECT_ARTS['lj-wanyaogu']], sims: [['白狐兒', 'f'], ['狼小七', 'm'], ['虎妞', 'f'], ['熊三', 'm'], ['蛇姬', 'f']],
    simLevels: [15, 640], manual: lingjieManualId(LINGJIE_SECT_ARTS['lj-wanyaogu'][0]), weapon: 'common/knuckles' },
  { id: 'lj-hualingge', name: '靈族・化靈閣', block: 'block7', force: 'lj-hualingge-force', minLevel: 1,
    home: 'w-lingjie-lingzu/hualingge', cat: 'spells', master: 'lingmu-elder', masterName: '靈木長老',
    roots: ['五行均衡', '不限'], style: '五行純法入門', feature: '靈族聖域外殿接引堂，L1 凡人或靈修皆可入閣，修五行純法並以五行靈泉谷低階靈氣成長。',
    ranks: ranks('化靈童子', '化靈外徒', '化靈閣弟子', '化靈真傳', '化靈閣長老', '化靈閣主'),
    arts: [...LINGJIE_SECT_ARTS['lj-hualingge']], sims: [['青蘿', 'f'], ['木靈兒', 'f'], ['石敢當', 'm'], ['水月', 'f'], ['火桐', 'm']],
    simLevels: [30, 660], manual: lingjieManualId(LINGJIE_SECT_ARTS['lj-hualingge'][0]), weapon: 'common/wand' },
  { id: 'lj-qingmingwei', name: '天淵城・青冥衛', block: 'block1', force: 'lj-qingming-force', minLevel: 459,
    home: 'w-lingjie-tianyuan/qingming-hall', cat: 'sword', master: 'jin-qing', masterName: '金青',
    roots: ['雷', '風', '不限'], style: '巡邏戰技、《驚蟄十二變》入門', feature: '青冥衛巡守天淵城，長於實戰歷練與真靈法相入門；完成地淵巡查可獲青冥衛資源。',
    ranks: ranks('青冥衛預備役', '青冥衛巡丁', '青冥衛什長', '青冥衛隊長', '青冥衛統領', '青冥衛大統領'),
    arts: [...LINGJIE_SECT_ARTS['lj-qingmingwei']], sims: [['柳水兒', 'f'], ['石昆', 'm'], ['白果兒', 'f'], ['雷薇', 'f'], ['衛青羽', 'm']],
    simLevels: [480, 1320], manual: lingjieManualId(LINGJIE_SECT_ARTS['lj-qingmingwei'][0]), weapon: 'common/steel-sword' },
  { id: 'lj-baizao', name: '百造山／千機閣', block: 'block1', force: 'lj-qianji-force', minLevel: 459,
    home: 'w-lingjie-tianyuan/baizao-pavilion', cat: 'spells', master: 'qianji-laozu', masterName: '千機老祖',
    roots: ['金', '土', '不限'], style: '煉器／高階傀儡', feature: '百造山與千機閣合流，靈界傀儡、法寶、陣盤第一匠門；可溫養本命法寶與三槽化身傀儡。',
    ranks: ranks('百造山器童', '千機閣學徒', '百造山匠師', '千機閣大匠', '百造山長老', '千機閣閣主'),
    arts: [...LINGJIE_SECT_ARTS['lj-baizao']], sims: [['百機子', 'm'], ['玄衡子', 'm'], ['公孫杏', 'f'], ['魯百巧', 'm']],
    simLevels: [480, 1550], manual: lingjieManualId(LINGJIE_SECT_ARTS['lj-baizao'][0]), weapon: 'common/wand' },
  { id: 'lj-juyuan', name: '巨猿／慶猿聖族', block: 'block8', force: 'lj-juyuan-force', minLevel: 459,
    home: 'w-lingjie-wilds/juyuan-cliff', cat: 'unarmed', master: 'shanyue-juyuan', masterName: '山嶽巨猿',
    roots: ['土', '體修', '不限'], style: '純體修之巔', feature: '巨猿與慶猿聖族以山嶽巨猿為王，棲於風元異族疆域巨猿演武崖，專修肉身法體、近戰爆發與坦傷。',
    ranks: ranks('慶猿戰士', '巨猿力士', '聖族勇士', '聖族戰將', '聖族大長老', '聖族戰王'),
    arts: [...LINGJIE_SECT_ARTS['lj-juyuan']], sims: [['袁罡', 'm'], ['蒙山', 'm'], ['石猛', 'm'], ['熊闊', 'm']],
    simLevels: [500, 1890], manual: lingjieManualId(LINGJIE_SECT_ARTS['lj-juyuan'][0]), weapon: 'common/knuckles' },
  { id: 'lj-xuegumen', name: '血骨門', block: 'block6', force: 'lj-xuegumen-force', minLevel: 459,
    home: 'w-lingjie-xuetian/xuegu-main-hall', cat: 'blade', master: 'xuegu-master', masterName: '血骨門主',
    roots: ['血', '火', '不限'], style: '血道體修／吸血', feature: '血天大陸弱肉強食的血道大宗，外山至總壇以血煞妖血煉體，近戰吸血與肉身恢復極為強悍。',
    ranks: ranks('血骨外徒', '血骨門徒', '煉血堂弟子', '血骨真傳', '血骨長老', '血骨門主'),
    arts: [...LINGJIE_SECT_ARTS['lj-xuegumen']], sims: [['血光道人', 'm'], ['枯骨', 'm'], ['六足', 'm'], ['花影', 'f']],
    simLevels: [500, 1650], manual: lingjieManualId(LINGJIE_SECT_ARTS['lj-xuegumen'][0]), weapon: 'common/iron-blade' },
  { id: 'lj-tianling', name: '天靈城・妖族聖殿', block: 'block12', force: 'lj-tianling-force', minLevel: 666,
    home: 'w-lingjie-tianling/tianling-palace', cat: 'spells', master: 'tianling-master', masterName: '敖嘯老祖',
    roots: ['不限'], style: '化形法體雙修', feature: '妖族天靈城最高聖殿，由敖嘯老祖與冰鳳共同鎮守，傳妖聖化形法體雙修之道，與萬妖谷、天狼古原相連。',
    ranks: ranks('妖城侍者', '天靈妖衛', '天靈妖將', '天靈聖使', '天靈聖長老', '天靈聖主'),
  arts: [...LINGJIE_SECT_ARTS['lj-tianling']], sims: [['冰羽侍兒', 'f'], ['狼族少主', 'm'], ['霜月妖女', 'f'], ['天狼侍', 'm']],
    simLevels: [680, 1850], manual: lingjieManualId(LINGJIE_SECT_ARTS['lj-tianling'][0]), weapon: 'common/wand' },
  { id: 'lj-tianpeng', name: '天鵬聖族', block: 'block2', force: 'lj-tianpeng-force', minLevel: 666,
    home: 'w-lingjie-feiling/tianpeng-hall', cat: 'sword', master: 'yuemiao', masterName: '岳冕',
    roots: ['風', '雷'], style: '風雷遁速劍體', feature: '天鵬聖族承鯤鵬扶搖血脈與雷鵬風雷極速，居風元異族疆域天鵬聖殿，先手、遁速與風雷爆發冠絕飛靈諸族。',
    ranks: ranks('天鵬羽民', '天鵬獵手', '天鵬風衛', '天鵬雷衛', '天鵬聖使', '天鵬聖王'),
  arts: [...LINGJIE_SECT_ARTS['lj-tianpeng']], sims: [['金羽鵬使', 'f'], ['白鳳', 'f'], ['魚伙計', 'm'], ['青羽鵬將', 'm']],
    simLevels: [680, 1910], manual: lingjieManualId(LINGJIE_SECT_ARTS['lj-tianpeng'][0]), weapon: 'common/steel-sword' },
  { id: 'lj-wuguang', name: '五光聖族', block: 'block2', force: 'lj-wuguang-force', minLevel: 666,
    home: 'w-lingjie-feiling/wuguang-altar', cat: 'spells', master: 'wuguang-master', masterName: '五光大長老',
    roots: ['五行均衡', '不限'], style: '五色神光破法流', feature: '飛靈族五光聖族居五光長廊深處，五色孔雀血脈、五色孔雀神光與五光破法印相輔相成，破法鎮靈。',
    ranks: ranks('五光童子', '五光靈徒', '五光靈衛', '五光真傳', '五光長老', '五光族長'),
    arts: [...LINGJIE_SECT_ARTS['lj-wuguang']], sims: [['五光童子', 'm'], ['孔雀明', 'm'], ['青霞', 'f'], ['彩雲', 'f']],
    simLevels: [680, 1520], manual: lingjieManualId(LINGJIE_SECT_ARTS['lj-wuguang'][0]), weapon: 'common/wand' },
  { id: 'lj-tianlei', name: '雷鳴・天雷宗', block: 'block5', force: 'lj-tianlei-force', minLevel: 666,
    home: 'w-lingjie-leiming/tianlei-temple', cat: 'spells', master: 'leigang-zunzhe', masterName: '雷罡尊者',
    roots: ['雷', '天'], style: '九天紫霄雷法＋雷淬', feature: '雷鳴大陸第一雷修宗門，以九天紫霄雷法、天雷淬體訣與雷霆萬鈞入道；天雷正殿與千雷谷為其根本聖地。',
    ranks: ranks('天雷宗雷童', '天雷宗外門弟子', '天雷宗內門弟子', '天雷宗真傳弟子', '天雷宗雷使', '天雷宗宗主'),
    arts: [...LINGJIE_SECT_ARTS['lj-tianlei']], sims: [['林清屏', 'f'], ['金越禪師', 'm'], ['葉穎', 'f'], ['趙無歸', 'm']],
    simLevels: [700, 1500], manual: lingjieManualId(LINGJIE_SECT_ARTS['lj-tianlei'][0]), weapon: 'common/wand' },
  { id: 'lj-shengdao', name: '人族聖島・長老會', block: 'block1', force: 'lj-shengdao-force', minLevel: 987,
    home: 'w-lingjie-tianyuan/shengdao-hall', cat: 'sword', master: 'shengdao-elder', masterName: '聖島大長老',
    roots: ['不限'], style: '正統護道法修', feature: '人族聖島玉階之上的三皇聖殿與長老會，是風元人族正道魁首，主修護道法術與飛劍。',
    ranks: ranks('聖島記名', '聖島弟子', '聖島真傳', '聖島護法', '聖島長老', '聖島大長老'),
    arts: [...LINGJIE_SECT_ARTS['lj-shengdao']], sims: [['聖島執事', 'm'], ['玉衡道人', 'm'], ['護島劍客', 'm'], ['玄澄', 'm']],
    simLevels: [1000, 1820], manual: lingjieManualId(LINGJIE_SECT_ARTS['lj-shengdao'][0]), weapon: 'common/steel-sword' },
  { id: 'lj-linghuang', name: '靈皇聖殿', block: 'block7', force: 'lj-linghuang-force', minLevel: 987,
    home: 'w-lingjie-lingzu/linghuang-temple', cat: 'spells', master: 'linghuang', masterName: '靈皇',
    roots: ['五行均衡', '雷', '火'], style: '純法修之巔', feature: '靈族聖域最深處的至高聖殿，靈皇親授五行元磁法術，真元雄厚、法術炮台與法寶連攜威力驚人。',
    ranks: ranks('靈皇殿侍', '靈皇殿衛', '靈皇殿法師', '靈皇殿祭師', '靈皇殿長老', '靈皇殿大祭司'),
    arts: [...LINGJIE_SECT_ARTS['lj-linghuang']], sims: [['木青', 'm'], ['彩靈罌', 'f'], ['金靈子', 'm'], ['彩霞', 'f'], ['風靈兒', 'f']],
    simLevels: [1020, 2010], manual: lingjieManualId(LINGJIE_SECT_ARTS['lj-linghuang'][0]), weapon: 'common/wand' },
  { id: 'lj-tianyun', name: '天雲十三族・晶族殿', block: 'block6', force: 'lj-tianyun-force', minLevel: 987,
    home: 'w-lingjie-xuetian/tianyun-crystal-palace', cat: 'spells', master: 'tianyun-priest', masterName: '晶族大祭司',
    roots: ['土', '雷', '不限'], style: '陣法／元磁神識', feature: '雷鳴大陸天雲十三族同盟（晶族、萬古族、石繭族、雲族、青族、墨綠族、水魅、多手、陰妖、沙、火月等諸族共生，輔以心魅、黑儒附庸二席），以晶石陣法、萬古機關傀儡、元磁神識與廣寒界／伏蛟城傳承聞名。',
    ranks: ranks('晶族侍者', '晶族衛士', '晶族法師', '晶族祭師', '晶族長老', '晶族大祭司'),
    arts: [...LINGJIE_SECT_ARTS['lj-tianyun']], sims: [['晶族祭司', 'm'], ['赤炎少主', 'm'], ['元磁子', 'm'], ['晶瑩', 'f']],
    simLevels: [1000, 1720], manual: lingjieManualId(LINGJIE_SECT_ARTS['lj-tianyun'][0]), weapon: 'common/wand' },
  { id: 'lj-zhenling', name: '八荒山・真靈王盟', block: 'block8', force: 'lj-zhenling-force', minLevel: 1111,
    home: 'w-lingjie-wilds/bahuang-zhenling-palace', cat: 'spells', master: 'baize', masterName: '白澤',
    roots: ['不限', '五行均衡'], style: '真靈法體雙修', feature: '八荒山八大真靈王共盟，掌《蠻荒法典》與驚蟄十二變真血試煉；最適合鑽研真靈法相者。',
    ranks: ranks('真靈盟記名', '真靈盟試煉者', '真靈盟傳承者', '真靈盟護法', '真靈盟真君', '真靈盟令主'),
    arts: [...LINGJIE_SECT_ARTS['lj-zhenling']], sims: [['鐵騎馬', 'm'], ['小白', 'f'], ['柳自在', 'm'], ['車騎松', 'm']],
    simLevels: [1150, 1920], manual: lingjieManualId(LINGJIE_SECT_ARTS['lj-zhenling'][0]), weapon: 'common/wand' },
  { id: 'lj-shenshi', name: '天外神識秘宗', block: 'block8', force: 'lj-shenshi-force', minLevel: 1111,
    home: 'w-lingjie-wilds/shenshi-sanctum', cat: 'spells', master: 'huanyue-laozu', masterName: '幻月老祖',
    roots: ['風', '暗', '天'], style: '神識／御魂', feature: '不顯於世的秘宗，居神識秘境鑽研神識海、幻術破防與寄宿增幅；入門需煉虛以上神識。',
    ranks: ranks('秘宗外門', '秘宗內門', '秘宗真傳', '秘宗護法', '秘宗長老', '秘宗宗主'),
    arts: [...LINGJIE_SECT_ARTS['lj-shenshi']], sims: [['心魔子', 'm'], ['幻月散人', 'm'], ['夢月兒', 'f'], ['幻心', 'f']],
    simLevels: [1150, 1960], manual: lingjieManualId(LINGJIE_SECT_ARTS['lj-shenshi'][0]), weapon: 'common/wand' },
  { id: 'lj-qingyuan', name: '青元宮', block: 'block1', force: 'lj-qingyuan-force', minLevel: 1369,
    home: 'w-lingjie-tianyuan/qingyuan-palace', cat: 'sword', master: 'han-li-dacheng', masterName: '大乘韓立',
    roots: ['雷', '金', '不限'], style: '法體雙修極致', feature: '大乘韓立坐鎮的人族青元宮，主修辟邪神雷與青竹蜂雲劍陣，人族靈界第一劍道正統。',
    ranks: ranks('青元宮記名弟子', '青元宮外門弟子', '青元宮內門弟子', '青元宮真傳弟子', '青元宮長老', '青元宮道主'),
    arts: [...LINGJIE_SECT_ARTS['lj-qingyuan']], sims: [['海大少', 'm'], ['田飛兒', 'f'], ['石堅', 'm'], ['白璃', 'f'], ['李元化', 'm']],
    simLevels: [1380, 2000], manual: lingjieManualId(LINGJIE_SECT_ARTS['lj-qingyuan'][0]), weapon: 'common/steel-sword' },
  { id: 'lj-niepan', name: '涅槃聖祖宮（含寶花／元魘支線）', block: 'block11', force: 'lj-niepan-force', minLevel: 1500,
    home: 'w-lingjie-mojie/nirvana-palace', cat: 'spells', master: 'niepan-shizu', masterName: '涅槃始祖',
    roots: ['暗', '火', '木', '不限'], style: '魔體雙修／玄天', feature: '魔界聖域最高魔殿，涅槃始祖親授梵聖真魔功；門下寶花、元魘二支可習玄天寶花仙藤訣與三首魔典。',
    ranks: ranks('涅槃宮魔徒', '涅槃宮魔衛', '涅槃宮魔將', '涅槃宮魔君', '涅槃宮護法', '涅槃宮聖子'),
  arts: [...LINGJIE_SECT_ARTS['lj-niepan']], sims: [['黑鄂', 'm'], ['碧焰魔使', 'f'], ['赤煞', 'm'], ['玄冥子', 'm']],
    simLevels: [1520, 1970], manual: lingjieManualId(LINGJIE_SECT_ARTS['lj-niepan'][0]), weapon: 'common/wand' },
];

export const LINGJIE_SECTS = Object.freeze(SECT_SPECS.map((s) => Object.freeze({
  ...s, world: LINGJIE_WORLD_NAME, plane: 'lingjie', memberCount: s.sims.length,
})));

export const LINGJIE_SECT_FAMILIES = Object.fromEntries(SECT_SPECS.map((s) => [s.id, {
  name: s.name, world: LINGJIE_WORLD_NAME, force: s.force, home: s.home,
  ranks: s.ranks, roots: s.roots, feature: s.feature, desc: `${s.name}：${s.feature}`,
  block: s.block, style: s.style, plane: 'lingjie', minLevel: s.minLevel, sect: true,
}]));

export const LINGJIE_SECT_MASTERS = Object.freeze(SECT_SPECS.map((s) => Object.freeze({
  family: s.id, sectName: s.name, npcName: s.masterName, masterId: s.master,
  room: s.home, cat: s.cat, force: s.force, arts: [...s.arts], weapon: s.weapon, minLevel: s.minLevel,
})));

// v2.1 的 99 名模擬玩家等級金字塔：凡人～築基 30、結丹～元嬰 28、化神～煉虛 21、合體～大乘 20。
// 每筆等級都落在該門派表訂的 min–max 僱用範圍內；不只依範圍亂數，讓新星分層穩定可測。
const SIM_LEVEL_PLAN = {
  'lj-tianyuan-outer': [15, 70, 150, 260, 350, 440],
  'lj-taiyi': [20, 120, 210, 320, 450],
  'lj-xiaoji': [20, 135, 240, 350, 455],
  'lj-dayan': [25, 140, 260, 380, 455],
  'lj-tianmo': [25, 150, 270, 390, 455],
  'lj-wanyaogu': [15, 100, 220, 440, 480],
  'lj-hualingge': [460, 500, 550, 600, 660],
  'lj-qingmingwei': [480, 600, 720, 850, 986],
  'lj-baizao': [500, 640, 800, 986],
  'lj-juyuan': [520, 680, 850, 986],
  'lj-xuegumen': [500, 700, 986, 1400],
  'lj-tianling': [700, 986, 1400, 1600],
  'lj-tianpeng': [720, 986, 1500, 1700],
  'lj-wuguang': [750, 1400, 1480, 1520],
  'lj-tianlei': [800, 1368, 1460, 1500],
  'lj-shengdao': [1000, 1080, 1200, 1300],
  'lj-linghuang': [1020, 1100, 1200, 1300, 2010],
  'lj-tianyun': [1000, 1100, 1250, 1340],
  'lj-zhenling': [1150, 1220, 1300, 1368],
  'lj-shenshi': [1150, 1240, 1320, 1368],
  'lj-qingyuan': [1380, 1450, 1600, 1800, 2000],
  'lj-niepan': [1520, 1650, 1800, 1970],
};

export const LINGJIE_SIM_SECTS = Object.freeze(SECT_SPECS.map((s) => {
  const block = LINGJIE_BLOCKS.find((b) => b.id === s.block);
  return Object.freeze({
    id: s.id, zone: block?.zone || 'w-lingjie-tianyuan', zones: [...LINGJIE_ZONE_IDS],
    levels: [...s.simLevels], name: s.name, force: s.force, cat: s.cat,
    weapon: s.weapon, wear: ['common/robe'], manual: s.manual,
    bonusDrops: [{ item: `w-lingjie-tianyuan/${s.id.replace(/^lj-/, '')}-token`, chance: 0.15 }],
    extra: (() => { const e = { parry: s.arts[0] }; for (const art of s.arts) { const cat = LINGJIE_ARTS[art]?.cats?.[0] || s.cat; if (!e[cat]) e[cat] = art; } return e; })(),
    members: s.sims.map(([name, g], i) => {
      const [lo, hi] = s.simLevels;
      const planned = SIM_LEVEL_PLAN[s.id]?.[i];
      const level = Number.isFinite(planned) ? Math.max(lo, Math.min(hi, planned)) : Math.round(lo + ((hi - lo) * (s.sims.length > 1 ? i / (s.sims.length - 1) : 0.5)));
      return { key: `m${i + 1}`, name, eng: `${s.id.replace(/^lj-/, '')}${i + 1}`, gender: g === 'f' ? 'female' : 'male', level };
    }),
  });
}));

export const LINGJIE_SIM_MEMBERS = Object.freeze(LINGJIE_SIM_SECTS.flatMap((s) => s.members.map((m) => ({
  ...m, sect: s.id, sectName: s.name,
}))));
export const LINGJIE_SIM_PLAYER_COUNT = LINGJIE_SIM_MEMBERS.length; // 99
export const LINGJIE_SIM_PLAYERS_COUNT = LINGJIE_SIM_PLAYER_COUNT;
export const LINGJIE_SIM_PLAYERS = LINGJIE_SIM_MEMBERS;

// 仙界篇 9 大勢力（36 名預留模擬玩家；本版不安裝）。
export const IMMORTAL_SECT_SPECS = Object.freeze([
  { id: 'xian-tianting', name: '天庭', law: '時間法則', style: '時間法則・仙庭秩序', root: '時間', players: 4, reserved: true },
  { id: 'xian-lunhui', name: '輪迴殿', law: '輪迴法則', style: '輪迴法則・生死簿', root: '輪迴', players: 4, reserved: true },
  { id: 'xian-zhenyan', name: '真言門', law: '時間古宗・彌羅老祖', style: '時間真言・古宗傳承', root: '時間', players: 4, reserved: true },
  { id: 'xian-zhulong', name: '燭龍道', law: '北寒仙域真仙入門', style: '北寒仙域・真仙道統', root: '冰', players: 4, reserved: true },
  { id: 'xian-jiuyuan', name: '九元觀', law: '掌天瓶與玄天仙器', style: '掌天瓶・玄天仙器', root: '不限', players: 4, reserved: true },
  { id: 'xian-jinyuan', name: '金源仙宮', law: '金系仙劍', style: '金系仙劍・銳金破法', root: '金', players: 4, reserved: true },
  { id: 'xian-taisui', name: '太歲仙府', law: '防禦與仙傀', style: '仙府防禦・仙傀大軍', root: '土', players: 4, reserved: true },
  { id: 'xian-manhuang', name: '蠻荒仙庭', law: '法則真靈', style: '法則真靈・仙庭蠻荒', root: '不限', players: 4, reserved: true },
  { id: 'xian-hui', name: '灰界／九幽魔宗', law: '空間與煞氣法則', style: '空間法則・九幽煞氣', root: '暗', players: 4, reserved: true },
]);

export const RESERVED_IMMORTAL_PLAYER_COUNT = IMMORTAL_SECT_SPECS.reduce((n, s) => n + s.players, 0); // 36
export const TOTAL_FACTIONS = LINGJIE_SECTS.length + IMMORTAL_SECT_SPECS.length; // 31
export const LINGJIE_LEGACY_BRANCH_FORCES = Object.freeze({ baohua: 'lj-baohua-force', yuanyan: 'lj-yuanyan-force' });

export default {
  LINGJIE_BLOCKS, LINGJIE_ROOM_QUOTA, LINGJIE_SECT_SLOTS, LINGJIE_MAX_SECTS,
  LINGJIE_SECTS, LINGJIE_SECT_FAMILIES, LINGJIE_SECT_FORCES, LINGJIE_SECT_MASTERS,
  LINGJIE_SIM_SECTS, LINGJIE_SIM_MEMBERS, LINGJIE_SIM_PLAYER_COUNT, LINGJIE_SIM_PLAYERS_COUNT,
  LINGJIE_SIM_PLAYERS, IMMORTAL_SECT_SPECS, RESERVED_IMMORTAL_PLAYER_COUNT, TOTAL_FACTIONS,
};
