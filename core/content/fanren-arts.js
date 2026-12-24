// 《凡人修仙傳・人界篇》19 派內功＋21 門鎮派特殊武學＋21 本秘笈（v94）。
// 直接注入 content/skills.js 的 skills 物件；另把秘笈放進 w-fanren-human 的 items。
import skills from './skills.js';
import { applyPerformRenames, PERFORM_PATCHES } from './perform-renames.js';
import { WUZI_PUPPET_TOME } from './wuzi-tome.js';

const FORCE_DEFS = [
  ['fr-huangfeng-force', '黃楓谷·青元心法', 'fr-huangfeng', '黃楓谷弟子吐納青木靈氣、溫養經脈的入門內功，劍意自此而生。'],
  ['fr-yanyue-force', '掩月宗·素月心經', 'fr-yanyue', '掩月宗以月華陰柔之氣淬鍊經脈，內息綿長而清冷。'],
  ['fr-lingshou-force', '靈獸山·百獸心訣', 'fr-lingshou', '靈獸山弟子與靈獸共感生機、同呼吸的御獸內功。'],
  ['fr-luoyun-force', '落雲宗·落雲心法', 'fr-luoyun', '落雲宗吐納雲霞靈氣、以百脈溫養法寶的內功。'],
  ['fr-huayi-force', '化意門·化意心經', 'fr-huayi', '化意門將萬法化入己意的內功，進退從容、剛柔並濟。'],
  ['fr-gujian-force', '古劍門·古劍心訣', 'fr-gujian', '古劍門溫養本命劍意、人劍合一的內功。'],
  ['fr-hehuan-force', '合歡宗·合歡心法', 'fr-hehuan', '合歡宗以情絲陰柔之氣入道，法力詭譎難測。'],
  ['fr-guiling-force', '鬼靈門·鬼靈心經', 'fr-guiling', '鬼靈門吸納陰煞之氣、煉血養魂的陰寒內功。'],
  ['fr-moyan-force', '魔焰門·魔焰心訣', 'fr-moyan', '魔焰門以地火魔焰淬體，真氣熾烈如火。'],
  ['fr-yuling-force', '御靈宗·御靈心法', 'fr-yuling', '御靈宗以靈蟲妖獸精血溫養神魂的奇異內功。'],
  ['fr-taiyi-force', '太一門·太一陽氣', 'fr-taiyi', '太一門至剛至陽的純陽內功，真氣浩蕩如日。'],
  ['fr-wanfa-force', '天道盟·萬法心經', 'fr-wanfa', '天道盟參悟五行萬法、真靈根專修的浩然內功。'],
  ['fr-tianxing-force', '天星宮·天星心法', 'fr-tianxing', '天星宮感應星辰元磁、借周天星力入道的內功。'],
  ['fr-nixing-force', '逆星盟·逆星心訣', 'fr-nixing', '逆星盟逆行周天星力、以魔氣淬體的霸道內功。'],
  ['fr-miaoyin-force', '妙音門·妙音心法', 'fr-miaoyin', '妙音門以音律入道，神識隨樂音流轉、懾人心魄。'],
  ['fr-yinluo-force', '陰羅宗·陰羅心經', 'fr-yinluo', '陰羅宗養五子同心魔、同命同魂的詭異內功。'],
  ['fr-xiaoji-force', '小極宮·寒髓心訣', 'fr-xiaoji', '小極宮凝極寒靈力入髓，真氣如萬年玄冰。'],
  ['fr-dayan-force', '大衍宗·大衍心法', 'fr-dayan', '大衍宗推演天機、以神識御傀的玄妙內功。'],
  ['fr-tianmo-force', '天魔宗·天魔心經', 'fr-tianmo', '大晉天魔宗至高魔功，魔意焚心、威壓一方。'],
];

// [id, 名稱, 攻擊類別, family, 招名1, 絕招1, 絕招2, 描述]
const ART_DEFS = [
  ['qingyuan-jianjue', '青元劍訣', 'sword', 'fr-huangfeng', '護體劍盾', '劍影分光術', '青元劍芒', '黃楓谷鎮派劍訣：四層凝護體劍盾、六層施劍影分光術、高深處斬出青元劍芒。'],
  ['sunv-lunhui', '素女輪迴功', 'sword', 'fr-yanyue', '素女劍影', '輪迴一劍', '素女問情', '掩月宗鎮派神功，劍意輪轉如月華圓缺，生生不息。'],
  ['yuling-qushou', '御靈驅獸訣', 'unarmed', 'fr-lingshou', '驅獸掌', '百獸奔騰', '靈獸合擊', '靈獸山秘術，以靈識號令群獸、借獸力搏殺。'],
  ['baimai-lianbao', '百脈煉寶訣', 'unarmed', 'fr-luoyun', '百脈掌', '百脈歸元', '煉寶真解', '落雲宗以自身百脈溫養法寶，掌力雄渾綿長。'],
  ['huayi-shengong', '化意神功', 'unarmed', 'fr-huayi', '化意掌', '萬法歸意', '化意無形', '化意門鎮派神功，化敵招為己意，一掌拍出如天地倒轉。'],
  ['wanjian-guiyi', '萬劍歸一', 'sword', 'fr-gujian', '萬劍訣', '萬劍歸一', '古劍長河', '古劍門不傳之秘，萬千劍氣終歸一劍，勢可斷江。'],
  ['hongfen-kulou', '紅粉骷髏訣', 'unarmed', 'fr-hehuan', '紅粉掌', '紅粉骷髏', '傾城一夢', '合歡宗陰柔殺法，掌影如紅粉，中者精血漸枯。'],
  ['xueling-dafa', '血靈大法', 'spells', 'fr-guiling', '血靈魔爪', '血靈噬天', '血海浮屠', '鬼靈門與血靈門秘術，化真元為血靈魔光與血靈鑽、血魔劍，威力絕倫。'],
  ['moyan-zhenhuo', '魔焰真火', 'spells', 'fr-moyan', '魔焰彈', '魔焰焚天', '真火煉魂', '魔焰門真火，色作暗紅，燃盡法力與血肉。'],
  ['lingchong-peiyu', '靈蟲培育術', 'unarmed', 'fr-yuling', '靈蟲噬', '萬蟲噬心', '靈蟲大陣', '御靈宗培育靈蟲的秘術，成群靈蟲撲上，防不勝防。'],
  ['taiyi-chunyang', '太一純陽訣', 'unarmed', 'fr-taiyi', '太一陽掌', '純陽貫日', '太一焚天', '太一門至陽神功，掌力如烈日當空，邪祟辟易。'],
  ['wuxing-wanfa', '五行萬法決', 'spells', 'fr-wanfa', '五行法彈', '五行輪轉', '萬法歸元', '天道盟五行法術總綱，金木水火土相生相剋、變化無窮。'],
  ['yuanci-shenguang', '元磁神光', 'spells', 'fr-tianxing', '五色元磁光', '五色元磁光', '元磁神山', '天星宮借五行元磁之力，刷落五行法寶、施展重力壓制。'],
  ['liuji-zhenmo', '六極真魔功', 'spells', 'fr-nixing', '魔氣護體', '六極魔煞', '魔威鎮天', '逆星盟鎮派魔功，顯化六極魔相與魔焰，令人如陷煉獄。'],
  ['yinlv-shenshi', '音律神識', 'spells', 'fr-miaoyin', '攝魂音', '音律神識', '天音鎮魂', '妙音門以樂音入神識，殺人於無形，聞者神魂動搖。'],
  ['yinluo-shehun', '陰羅攝魂功', 'spells', 'fr-yinluo', '陰羅鬼爪', '攝魂魔音', '陰羅鬼域', '陰羅宗以陰魂煉爪、魔音攝魂的鎮派魔功；五子同心魔另以魔匣、魔幡操縱，不再列為可修煉法術。'],
  ['hansui-xuanbing', '寒髓玄冰訣', 'sword', 'fr-xiaoji', '寒髓劍氣', '玄冰封天', '寒髓貫脈', '小極宮極寒劍訣，劍鋒未至，寒氣已凍徹骨髓。'],
  ['dayan-jue', '大衍決', 'spells', 'fr-dayan', '寄神術', '寄神術', '神念化劍', '大衍神君所創分魂神識秘法，核心戰技為寄神術與神念化劍，並為千竹傀儡御神之基。'],
  ['fansheng-zhenmo', '梵聖真魔功', 'spells', 'fr-tianmo', '梵聖法相', '梵聖法相', '梵聖魔火', '大晉天魔宗鎮派魔功，顯化梵聖法相與梵聖魔火淬體生威。'],
  ['bixie-shenlei', '辟邪神雷', 'spells', 'fr-huangfeng', '辟邪雷球', '辟邪雷球', '金弧電網', '青竹蜂雲劍所蘊至陽神雷，催動時化作辟邪雷球或金弧電網辟除邪魔。'],
  ['dageng-jianzhen', '大庚劍陣', 'sword', 'fr-gujian', '金色劍絲', '金色劍絲', '青蓮劍陣', '七十二口青竹蜂雲劍布成的殺陣，庚金生金色劍絲，劍陣展開化作青蓮劍陣。'],
];

// 各門絕招名（避免與其他武學撞名；v30 只檢查招式名出現在描述中）。
const PERFORMS = {
  'qingyuan-jianjue': ['護體劍盾', '劍影分光術', '青元劍芒'],
  'sunv-lunhui': ['輪迴一劍', '素女問情'],
  'yuling-qushou': ['百獸奔騰', '靈獸合擊'],
  'baimai-lianbao': ['百脈歸元', '煉寶真解'],
  'huayi-shengong': ['萬法歸意', '化意無形'],
  'wanjian-guiyi': ['萬劍歸一', '古劍長河'],
  'hongfen-kulou': ['紅粉骷髏', '傾城一夢'],
  'xueling-dafa': ['血靈噬天', '血海浮屠'],
  'moyan-zhenhuo': ['魔焰焚天', '真火煉魂'],
  'lingchong-peiyu': ['萬蟲噬心', '靈蟲大陣'],
  'taiyi-chunyang': ['純陽貫日', '太一焚天'],
  'wuxing-wanfa': ['五行輪轉', '萬法歸元'],
  'yuanci-shenguang': ['五色元磁光', '元磁神山'],
  'liuji-zhenmo': ['六極魔煞', '魔威鎮天'],
  'yinlv-shenshi': ['音律神識', '天音鎮魂'],
  'yinluo-shehun': ['攝魂魔音', '陰羅鬼域'],
  'hansui-xuanbing': ['玄冰封天', '寒髓貫脈'],
  'dayan-jue': ['寄神術', '神念化劍'],
  'fansheng-zhenmo': ['梵聖法相', '梵聖魔火'],
  'bixie-shenlei': ['辟邪雷球', '金弧電網'],
  'dageng-jianzhen': ['金色劍絲', '青蓮劍陣'],
};

export const FANREN_FORCES = Object.fromEntries(FORCE_DEFS.map(([id, name, family, desc]) => [id, {
  name, type: 'special', cats: ['force'], family, dazuo: 1.25, breakthrough: 18, desc,
}]));

export const FANREN_ARTS = Object.fromEntries(ART_DEFS.map(([id, name, attack, family, move1, move2, move3, desc]) => {
  const weapon = attack === 'sword';
  const w = weapon ? '$w' : '';
  const [p1, p2, p3] = PERFORMS[id];
  const actions = weapon
    ? [
        `$N手中${w}一振，使出「${name}」的「${move1}」，一道劍光直取$n的$l。`,
        `$N步踏星斗，${w}斜斜一引，「${name}」的「${move2}」綿綿不絕地罩向$n的$l。`,
        `$N低喝一聲，${w}帶著「${name}」的「${move3}」之勢，自側面削向$n的$l。`,
      ]
    : [
        `$N掌心凝起靈光，使出「${name}」的「${move1}」，直取$n的$l。`,
        `$N身形一晃，「${name}」的「${move2}」後發先至，重重擊向$n的$l。`,
        `$N低喝一聲，「${name}」的「${move3}」之勢鋪天蓋地，罩向$n的$l。`,
      ];
  const performs = id === 'qingyuan-jianjue'
    ? {
        p1: { name: p1, kind: 'damage', mult: 1.95, cost: 35, minLevel: 20, msg: `{HIY}$N手中${w}催動「${name}」，「${p1}」凝盾護身並震出劍氣反擊$n的$l！{NOR}` },
        p2: { name: p2, kind: 'multi', hits: 3, cost: 60, minLevel: 50, msg: `{HIY}$N手中${w}催動「${name}」，絕招「${p2}」一化三、三化九，劍影連綿斬向$n的$l！{NOR}` },
        p3: { name: p3, kind: 'damage', mult: 2.9, cost: 90, minLevel: 80, msg: `{HIY}$N周身青元靈光大盛，「${name}」的絕招「${p3}」凝成丈許青芒，破空斬向$n的$l！{NOR}` },
      }
    : {
        p1: { name: p1, kind: 'damage', mult: 2.7, cost: 65, minLevel: 60, msg: `{HIY}$N催動「${name}」，絕招「${p1}」破空而出，凌厲勁力直取$n的$l！{NOR}` },
        p2: { name: p2, kind: 'aoe', mult: 1.85, cost: 95, minLevel: 80, msg: `{HIY}$N周身靈光大盛，「${name}」的絕招「${p2}」如狂潮般捲向四周，$n被逼得連退數步！{NOR}` },
      };
  return [id, {
    name, type: 'special', cats: [attack, 'parry'], family, breakthrough: 18, dazuo: 1.3, desc,
    actions,
    parryMsgs: [`$n身前靈光一閃，以「${name}」的護體真氣化去這一擊。`],
    performs,
  }];
}));

export const FANREN_BOOKS = Object.fromEntries(ART_DEFS.map(([id, name]) => [`${id}-manual`, {
  name: `《${name}》秘笈`, unit: '冊',
  ids: [`${id} manual`, `${id}-manual`, `${name}秘笈`, `《${name}》秘笈`, name],
  type: 'book', book: { skill: id, max: 150 }, value: 22000, weight: 1,
  desc: `記載「${name}」修練法門的古老秘笈，紙頁泛黃、靈光內蘊；study 可修習${name}。`,
}]));

// 五子同心魔不是技能書，而是操縱類實體道具的祭煉／解鎖圖譜：
// 持有《五子同心魔》圖譜、魔匣或魔幡後以 deploy 操縱出戰，佔 1 個獨立實體槽。
export const FANREN_PUPPET_TOMES = Object.freeze({
  'wuzi-tongxinmo-manual': WUZI_PUPPET_TOME,
});

let installed = false;

// installFanrenArts(zoneData)：注入 skills 與 zoneData.items；installFanrenArts(skills) 也可（只注入技能）。
export function installFanrenArts(target) {
  for (const [id, def] of Object.entries({ ...FANREN_FORCES, ...FANREN_ARTS })) {
    if (!skills[id]) skills[id] = def;
  }
  const zone = target && typeof target === 'object' && target.items ? target : null;
  if (zone) {
    for (const [id, item] of Object.entries(FANREN_BOOKS)) if (!zone.items[id]) zone.items[id] = item;
    for (const [id, item] of Object.entries(FANREN_PUPPET_TOMES)) if (!zone.items[id]) zone.items[id] = item;
    // 故事／系統慣用的別名（與 skill 同名，但屬於物品命名空間）。
    for (const alias of ['bixie-shenlei', 'dageng-jianzhen']) {
      if (!zone.items[alias]) zone.items[alias] = { ...FANREN_BOOKS[`${alias}-manual`], ids: [alias, `${alias}-manual`, FANREN_BOOKS[`${alias}-manual`].name] };
    }
    if (!zone.items['wuzi-tongxinmo']) zone.items['wuzi-tongxinmo'] = { ...FANREN_PUPPET_TOMES['wuzi-tongxinmo-manual'], ids: ['wuzi-tongxinmo', '五子同心魔', '五子同心魔圖譜'] };
  }
  installed = true;
  return skills;
}

export function fanrenArtsInstalled() { return installed; }

applyPerformRenames(FANREN_ARTS, PERFORM_PATCHES.fanren);
