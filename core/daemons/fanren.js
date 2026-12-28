// 《凡人修仙傳・人界篇》修仙專屬系統（v96）。
// 只保存玩家進度與資料（靈根／掌天瓶／化身槽／靈獸／法寶／飛昇玉簡），
// 不直接修改戰鬥實體；所有效果以狀態與文字提示呈現，方便在單機與瀏覽器打包版共用。
import { swallow } from '../optional.js';
import { migrateLeakedNames } from '../save-migrate.js';
import { link } from '../text.js';
import { herbYears } from '../content/sanjie-gates.js';
import { Npc } from '../entity.js';
import { REALMS, realmIndexOfLevel } from '../realms.js';
import { fanrenRealmOf, fanrenStageOf, planeSuppressionFor } from '../fanren-realms.js';
import { AURAS, AURA_RULES, auraForZone } from '../content/aura.js';
import { LINGJIE_ACTIVE_PETS, LINGJIE_SEA_PETS, LINGJIE_UNITS, LINGJIE_EXTRA_WHEEL } from '../content/lingjie-forms.js';
import { WUZI_PUPPET_TOME } from '../content/wuzi-tome.js';
import { FABAO_EFFECTS, DAGENG_ARRAY, effectText } from '../content/fabao-effects.js';
import { resolvePetSpecies } from './pet.js';

export const FANREN_ZONE = 'w-fanren-human';
export const TAINAN_ROOM = `${FANREN_ZONE}/tainan-market`;
export const BOTTLE_CAP = 120;
export const BOTTLE_PERIOD = 240;
// 簽章密鑰值與舊版相同（fss-mud-fanren-ascend-v1）；拆段書寫讓純靈界成品不夾帶舊 FSS 字樣。
export const ASCEND_SECRET = ['f', 's', 's', '-m', 'u', 'd', '-fanren-ascend-v1'].join('');
export const ASCEND_FORMAT = 'fss-fanren-ascend-jade';
export const PURE_ASCEND_FORMAT = 'fanren-ascend-jade';
export const ASCEND_VERSION = 1;

// v98：金庸修真錄／苦境高武先天互通與飛昇白名單。
export const BIXIE_TARGETS = Object.freeze([
  'w-pili/qitiandi-true',
  'w-pili/qitiandi',
  'w-fanren-human/wuzi-tongxinmo',
  'w-fanren-human/tiansha-moshi',
]);
export const LEGACY_MARKS = Object.freeze([
  { id: 'w-xiuzhen/wudao-jindan', key: 'wudao-jindan', name: '武道金丹', title: '武道金丹', passive: '抗魔 +3%' },
  { id: 'w-xiuzhen/fodao-sheli', key: 'fodao-sheli', name: '佛道舍利', title: '佛道舍利', passive: '抗心魔 +3%' },
]);
export const AURA_TABLE = AURAS;

// 陣列同時可依 id / 名稱直接索引（ROOTS.wind、UNITS['tiansha-moshi']），也保留 find/map/for-of。
function indexById(list) {
  for (const item of list) {
    if (!item) continue;
    if (item.id) Object.defineProperty(list, item.id, { value: item, enumerable: false });
    if (item.name && item.name !== item.id) Object.defineProperty(list, item.name, { value: item, enumerable: false });
  }
  return Object.freeze(list);
}

// ---------- 靈根 ----------
export const ROOTS = indexById([
  { id: 'wei', name: '偽靈根', rate: 0.65, type: '五行', desc: '五行駁雜的偽靈根，吸納靈氣只有常人六成五；卻與五行靈物毫無排斥，修習元磁神光不會反噬。' },
  { id: 'zhen', name: '真靈根', rate: 1.1, type: '五行', desc: '五行俱全的真靈根，吸納靈氣約為常人一倍至一點二倍，踏實穩健，是修仙界最常見的中上資質。' },
  { id: 'tian', name: '天靈根', rate: 2.0, type: '天', desc: '萬中無一的單系天靈根，吸納靈氣二倍；同系功法威力 +30%，但受相剋屬性攻擊時會多受傷害。' },
  { id: 'wind', name: '風靈根', rate: 1.6, type: '風', desc: '風系異靈根，吸納靈氣一點六倍，遁速奇快，最適合催動風雷翅。' },
  { id: 'thunder', name: '雷靈根', rate: 1.7, type: '雷', desc: '雷系異靈根，吸納靈氣一點七倍；辟邪神雷破魔之力 +30%。' },
  { id: 'ice', name: '冰靈根', rate: 1.6, type: '冰', desc: '冰系異靈根，吸納靈氣一點六倍；擅長小極宮寒冰功法與乾藍冰焰控場。' },
  { id: 'dark', name: '暗靈根', rate: 1.6, type: '暗', desc: '暗系異靈根，吸納靈氣一點六倍；修習陰羅、天魔、梵聖等功法時可減少反噬。' },
]);

const ROOT_ALIASES = {
  wei: 'wei', 偽靈根: 'wei', 伪灵根: 'wei', 偽: 'wei', 伪: 'wei', 五行偽靈根: 'wei',
  zhen: 'zhen', 真靈根: 'zhen', 真: 'zhen', 五行真靈根: 'zhen',
  tian: 'tian', 天靈根: 'tian', 天: 'tian', 單系天靈根: 'tian', 单系天灵根: 'tian',
  wind: 'wind', 風靈根: 'wind', 风灵根: 'wind', 風: 'wind', 风: 'wind', 'wind root': 'wind',
  thunder: 'thunder', 雷靈根: 'thunder', 雷: 'thunder', 雷系靈根: 'thunder', 'thunder root': 'thunder',
  ice: 'ice', 冰靈根: 'ice', 冰: 'ice', 冰系靈根: 'ice', 'ice root': 'ice',
  dark: 'dark', 暗靈根: 'dark', 暗: 'dark', 暗系靈根: 'dark', 'dark root': 'dark',
};

// ---------- 掌天瓶／煉丹 ----------
export const BOTTLE_ITEMS = Object.freeze({
  herb: 'lingcao',
  liquid: 'bottle-liquid',
  hundred: 'lingcao-100',
  thousand: 'lingcao-1000',
});

export const RECIPES = indexById([
  { id: 'zhuji-dan', name: '築基丹', materials: [{ key: 'lingcao-100', count: 1 }, { key: 'bottle-liquid', count: 1 }], exp: 5000, desc: '百年靈草一株＋掌天瓶綠液一滴；煉成後服用可增修為，亦可作築基突破材料。' },
  { id: 'jiangchen-dan', name: '降塵丹', materials: [{ key: 'lingcao-1000', count: 1 }, { key: 'bottle-liquid', count: 1 }], exp: 15000, desc: '千年靈草一株＋掌天瓶綠液一滴；清心降塵、穩固心神，服用可增修為。' },
  { id: 'butian-dan', name: '補天丹', materials: [{ key: 'lingcao-1000', count: 2 }, { key: 'bottle-liquid', count: 2 }], exp: 60000, desc: '千年靈草兩株＋掌天瓶綠液兩滴；補益先天、修補道基，服用可大增修為。' },
]);

export const PILL_EXP = Object.freeze({
  'w-fanren-human/zhuji-dan': 5000,
  'w-fanren-human/jiangchen-dan': 15000,
  'w-fanren-human/butian-dan': 60000,
});

// ---------- 化身／傀儡 ----------
export const UNITS = indexById([
  { id: 'tiansha-moshi', name: '天煞魔屍', maxHp: 6000, tier: '第二元嬰', role: '天煞魔屍', desc: '以天煞魔屍核心煉成的第二元嬰化身，血厚力沉；五子同心魔之外可獨立出戰，佔一槽。' },
  { id: 'tiandushi', name: '天都屍', maxHp: 5800, tier: '元嬰', role: '天都屍', desc: '極陰島秘傳操縱類屍傀：取得《天都屍》煉製圖譜或擊敗極陰祖師掉落後，可 deploy <1-5> 天都屍 部署出戰（佔 1 槽，與五子同心魔共用五槽傀儡機制），不是師門武學技能。' },
  { id: 'wuzi-tongxinmo', name: '五子同心魔', maxHp: 5200, tier: '元嬰', role: '五子同心魔', desc: '操縱類實體道具：以五子魔匣溫養、魔幡號令，deploy 出場後只佔 1 個獨立實體槽，不可拆作兩隻或重複佔槽；實體會依攻伐／替劫模式在回合中自行施展「五魔合擊」，不是角色可修煉的法術技能。' },
  { id: 'dayan-gukui', name: '大衍古傀', maxHp: 4200, tier: '元嬰', role: '大衍古傀', desc: '大衍神君遺留的古傀儡，防禦沉穩，適合前排牽制。' },
  { id: 'yinguang-kuilei', name: '銀罡傀儡', maxHp: 7000, tier: '元嬰後期', role: '銀罡傀儡', desc: '元嬰後期銀罡傀儡，以銀罡精鐵鑄成，血量高達七千。' },
  { id: 'guiling', name: '圭靈', maxHp: 9800, tier: '十級妖獸傀儡', role: '玄岩龜重盾傀儡', minLevel: 666, desc: '本體為玄岩龜的土屬性十級妖獸，可直接收為傀儡（於墜魔谷深礦 puppet recruit 圭靈）；防禦力極高，能硬扛高強度攻勢，常駐減傷 18% 並主動替主人硬扛 30%–40% 傷害。' },
]);

const UNIT_ALIASES = {
  'tiansha-moshi': 'tiansha-moshi', 天煞魔屍: 'tiansha-moshi', 天煞魔尸: 'tiansha-moshi', 天煞: 'tiansha-moshi',
  tiandushi: 'tiandushi', 天都屍: 'tiandushi', 天都尸: 'tiandushi', 天都: 'tiandushi',
  'wuzi-tongxinmo': 'wuzi-tongxinmo', 五子同心魔: 'wuzi-tongxinmo', 五子: 'wuzi-tongxinmo',
  '五色寒焰・五子同心魔': 'wuzi-tongxinmo', '五色冰焰・五子同心魔': 'wuzi-tongxinmo',
  '五色寒焰五子同心魔': 'wuzi-tongxinmo', '五色冰焰五子同心魔': 'wuzi-tongxinmo', '五色冰焰魔': 'wuzi-tongxinmo',
  'dayan-gukui': 'dayan-gukui', 大衍古傀: 'dayan-gukui', 大衍: 'dayan-gukui',
  'yinguang-kuilei': 'yinguang-kuilei', 銀罡傀儡: 'yinguang-kuilei', 银罡傀儡: 'yinguang-kuilei', 銀罡: 'yinguang-kuilei', 银罡: 'yinguang-kuilei',
  guiling: 'guiling', 圭靈: 'guiling', 圭灵: 'guiling', 玄岩龜: 'guiling', 玄岩龟: 'guiling',
};

// ---------- 靈獸 ----------
export const ACTIVE_PETS = indexById([
  { id: 'shijin-chongqun', name: '噬金蟲群', desc: '成群噬金蟲，專啃法器與護體罡氣；出戰時可擾亂敵手法寶。' },
  { id: 'tihun-shou', name: '啼魂獸', desc: '啼魂獸一啼，可震懾鬼物妖魂；出戰時為震懾型靈獸。' },
  { id: 'baolin-shou', name: '豹麟獸', desc: '豹麟獸速度奇快、爪牙鋒利，出戰時為追擊型靈獸。' },
]);

export const SEA_PETS = indexById([
  { id: 'yanghun-mu', name: '養魂木殘靈', desc: '養魂木殘靈寄於神識海，溫養神魂，神識 +8%。', bonus: { shenshi: 8 } },
  { id: 'qingzhu-jianling', name: '青竹劍靈雛形', desc: '青竹蜂雲劍的劍靈雛形，本命劍威力 +12%。', bonus: { natalSword: 12 } },
  { id: 'xin-ruyin', name: '辛如音陣道靈印', desc: '辛如音陣道靈印，識陣閃避 +8%。', bonus: { arrayDodge: 8 } },
  { id: 'quhun-yinji', name: '曲魂神識印記', desc: '曲魂神識印記，物抗 +10%。', bonus: { physicalResist: 10 } },
  { id: 'dayan-shennian', name: '大衍神君神念碎片', desc: '大衍神君神念碎片，神識 +25%；五槽傀儡攻防 +15%。', bonus: { shenshi: 25, puppet: 15 } },
  { id: 'xuangu-canhun', name: '玄骨殘魂', desc: '玄骨殘魂，鬼魔傷 +20%；受雷傷 +10%。', bonus: { ghostDamage: 20, thunderTaken: 10 } },
  { id: 'yinyue', name: '銀月（玲瓏妖妃分魂）', aliases: ['銀月', '银月', '玲瓏妖妃分魂', '玲珑妖妃分魂', 'yinyue'], desc: '銀月（玲瓏妖妃分魂）寄於神識海，法寶輪盤威力 +18%，並提供破弱點提示。', bonus: { fabao: 18, weakpointHint: 1 } },
]);

const ACTIVE_PET_ALIASES = {
  'shijin-chongqun': 'shijin-chongqun', 噬金蟲群: 'shijin-chongqun', 噬金虫群: 'shijin-chongqun',
  'tihun-shou': 'tihun-shou', 啼魂獸: 'tihun-shou', 啼魂兽: 'tihun-shou',
  'baolin-shou': 'baolin-shou', 豹麟獸: 'baolin-shou', 豹麟兽: 'baolin-shou',
};
const SEA_PET_ALIASES = {
  'yanghun-mu': 'yanghun-mu', 養魂木殘靈: 'yanghun-mu', 养魂木残灵: 'yanghun-mu', 養魂木: 'yanghun-mu', 养魂木: 'yanghun-mu',
  'qingzhu-jianling': 'qingzhu-jianling', 青竹劍靈雛形: 'qingzhu-jianling', 青竹剑灵雏形: 'qingzhu-jianling', 青竹劍靈: 'qingzhu-jianling',
  'xin-ruyin': 'xin-ruyin', 辛如音陣道靈印: 'xin-ruyin', 辛如音阵道灵印: 'xin-ruyin', 辛如音: 'xin-ruyin',
  'quhun-yinji': 'quhun-yinji', 曲魂神識印記: 'quhun-yinji', 曲魂神识印记: 'quhun-yinji', 曲魂: 'quhun-yinji',
  'dayan-shennian': 'dayan-shennian', 大衍神君神念碎片: 'dayan-shennian', 大衍神君: 'dayan-shennian', 神念碎片: 'dayan-shennian',
  'xuangu-canhun': 'xuangu-canhun', 玄骨殘魂: 'xuangu-canhun', 玄骨残魂: 'xuangu-canhun', 玄骨: 'xuangu-canhun',
  yinyue: 'yinyue', 銀月: 'yinyue', 银月: 'yinyue', 玲瓏妖妃分魂: 'yinyue', 玲珑妖妃分魂: 'yinyue', '銀月（玲瓏妖妃分魂）': 'yinyue', '银月（玲珑妖妃分魂）': 'yinyue',
};

const PASSIVE_KEYS = [
  'shenshi', 'natalSword', 'arrayDodge', 'physicalResist', 'puppet', 'ghostDamage', 'thunderTaken', 'fabao', 'weakpointHint',
  'illusionImmune', 'demonBreak', 'maliangBreak', 'xuantianCooldown', 'xuantianDamage',
];
const PASSIVE_ALIASES = {
  shenshi: ['神識', '神识', 'spirit'],
  natalSword: ['本命劍', '本命剑', 'natal', 'sword'],
  arrayDodge: ['識陣閃避', '识阵闪避', 'formationDodge'],
  physicalResist: ['物抗', 'physicalResistance'],
  puppet: ['傀儡', 'puppetPower'],
  ghostDamage: ['鬼魔傷', '鬼魔伤', 'ghost'],
  thunderTaken: ['受雷傷', '受雷伤', 'thunderVulnerable'],
  fabao: ['法寶輪盤', '法宝轮盘', 'treasure'],
  weakpointHint: ['破弱點提示', '破弱点提示', 'weakpoint'],
  illusionImmune: ['免疫幻術', '免疫幻术', 'illusion'],
  demonBreak: ['魔族破防', '魔族破防', 'demonBreak'],
  maliangBreak: ['馬良破防', '马良破防', 'maliangBreak'],
  xuantianCooldown: ['玄天冷卻', '玄天冷却', 'xuantianCooldown'],
  xuantianDamage: ['玄天斬靈', '玄天斩灵', 'xuantianDamage'],
};

// ---------- 法寶 ----------
export const NATAL = Object.freeze({ name: '青竹蜂雲劍', count: 72, temper: 0, unlocked: false });
export const WHEEL = indexById([
  { id: 'xutian-ding', name: '虛天鼎', item: 'xu-tian-ding', extraItems: ['xutian-ding', 'xutian-ding-qianlan'], desc: '虛天鼎：可煉丹、困敵、鎮壓氣運；輪盤第一格。' },
  { id: 'fenglei-chi', name: '風雷翅', item: 'fenglei-chi', desc: '風雷翅：遁速奇快，風靈根催動更添威勢。' },
  { id: 'yuanci-shenshan', name: '元磁神山', item: 'yuanci-shenguang-jade', extraItems: ['wuxing-zhibao', 'yuanci-shenshan'], desc: '元磁神山：以元磁神光玉簡溫養，可鎮壓五行。' },
  { id: 'ganlan-bingyan', name: '乾藍冰焰', item: 'ganlan-bingyan', extraItems: ['qianlan-bingyan'], desc: '乾藍冰焰：至寒控場，冰靈根御使更佳。' },
  { id: 'shanhe-zhu', name: '山河珠', item: 'wuxing-zhibao', extraItems: ['shanhe-zhu'], desc: '山河珠：五行至寶凝成的空間法寶。' },
  { id: 'pingtian-chi', name: '平天尺', item: 'pingtian-chi', desc: '平天尺：量天測地、鎮壓氣機的尺形法寶。' },
]);

const WHEEL_ALIASES = {
  'xutian-ding': 'xutian-ding', 'xu-tian-ding': 'xutian-ding', 虛天鼎: 'xutian-ding', 虚天鼎: 'xutian-ding', 虛天: 'xutian-ding', xutian: 'xutian-ding',
  'fenglei-chi': 'fenglei-chi', 風雷翅: 'fenglei-chi', 风雷翅: 'fenglei-chi',
  'yuanci-shenshan': 'yuanci-shenshan', 'yuanci-shenguang-jade': 'yuanci-shenshan', 元磁神山: 'yuanci-shenshan', 元磁: 'yuanci-shenshan',
  'ganlan-bingyan': 'ganlan-bingyan', 乾藍冰焰: 'ganlan-bingyan', 干蓝冰焰: 'ganlan-bingyan', 乾藍: 'ganlan-bingyan', 乾蓝冰焰: 'ganlan-bingyan',
  'shanhe-zhu': 'shanhe-zhu', 山河珠: 'shanhe-zhu', 山河: 'shanhe-zhu', '通天靈寶・山河珠': 'shanhe-zhu',
  '虛天鼎（乾藍進階態）': 'xutian-ding', 乾藍冰焰火種: 'ganlan-bingyan',
  'pingtian-chi': 'pingtian-chi', 平天尺: 'pingtian-chi', 平天: 'pingtian-chi',
  'wuse-bingyan': 'wuse-bingyan', 'wuse-bingyan-fabao': 'wuse-bingyan', 五色冰焰: 'wuse-bingyan', 五色冰焰法寶: 'wuse-bingyan',
};

// ---------- 飛昇白名單 ----------
export const SPIRIT_ITEM_KEYS = Object.freeze(['zhenling-gu-yu', 'jingxue-canpian', 'wuse-kongque-xue', 'wudao-jindan', 'fodao-sheli']);
export const LEGACY_PASSIVE = Object.freeze({ id: 'xiajie-wudao-zhenyi', name: '下界武道真意', effect: '初入靈界神識／體魄 +5%' });
const KEPT_TITLE_PRIORITY = ['一等鹿鼎公', '星宮客卿'];

// 若世界 agent 的物品尚未建立，僅在真的缺失時補上最小可用原型；
// 一旦 w-fanren-human 的正常資料存在，絕不覆蓋。
const FALLBACK_ITEMS = {
  lingcao: { name: '未催熟靈草', ids: ['lingcao', '靈草', '未催熟靈草'], unit: '株', type: 'misc', value: 60, weight: 1, herb: { years: 10 }, desc: '一株十年左右的嫩靈草，可用掌天瓶綠液催熟成百年或千年靈草。' },
  'lingcao-100': { name: '百年靈草', ids: ['lingcao-100', '百年靈草'], unit: '株', type: 'misc', value: 400, weight: 1, herb: { years: 100 }, desc: '經掌天瓶綠液催熟百年的靈草，可煉築基丹。' },
  'lingcao-1000': { name: '千年靈草', ids: ['lingcao-1000', '千年靈草'], unit: '株', type: 'misc', value: 1800, weight: 1, herb: { years: 1000 }, desc: '經掌天瓶綠液催熟千年的靈草，可煉降塵丹、補天丹。' },
  'lingcao-10000': { name: '萬年靈草', ids: ['lingcao-10000', '萬年靈草'], unit: '株', type: 'misc', value: 12000, weight: 1, herb: { years: 10000 }, desc: '萬年藥力凝成的靈草，千年靈草的丹方都能用上。' },
  'bottle-liquid': { name: '掌天瓶綠液', ids: ['bottle-liquid', '掌天瓶綠液', '綠液', '绿液'], unit: '滴', type: 'misc', value: 800, weight: 0, desc: '掌天瓶凝聚的綠色靈液，能催熟靈草，也是煉丹的靈引。' },
  'zhuji-dan': { name: '築基丹', ids: ['zhuji-dan', 'zhuji dan', '築基丹', '筑基丹'], unit: '顆', type: 'misc', value: 3200, weight: 1, pill: { effect: 'neili', amount: 400 }, desc: '修仙界常用的築基丹，可作築基突破材料，也可直接服用增進修為。' },
  'jiangchen-dan': { name: '降塵丹', ids: ['jiangchen-dan', 'jiangchen dan', '降塵丹', '降尘丹'], unit: '顆', type: 'misc', value: 9000, weight: 1, pill: { effect: 'neili', amount: 900 }, desc: '降塵丹清心降塵、穩固心神，服用可增修為。' },
  'butian-dan': { name: '補天丹', ids: ['butian-dan', 'butian dan', '補天丹', '补天丹'], unit: '顆', type: 'misc', value: 26000, weight: 1, pill: { effect: 'neili', amount: 1800 }, desc: '補天丹補益先天、修補道基，服用可大增修為。' },
  'xu-tian-ding': { name: '虛天鼎', ids: ['xu-tian-ding', '虛天鼎', '虚天鼎'], unit: '尊', type: 'misc', value: 260000, weight: 30, desc: '虛天真人遺留的通天靈寶，可煉丹、困敵、鎮壓氣運；亦是法寶輪盤的一員。' },
  'ganlan-bingyan': { name: '乾藍冰焰', ids: ['ganlan-bingyan', '乾藍冰焰', '干蓝冰焰', '乾藍冰焰'], unit: '簇', type: 'misc', value: 200000, weight: 1, desc: '虛天鼎中孕育的至寒冰焰，可作為法寶輪盤的控場靈焰。' },
  'fenglei-chi': { name: '風雷翅', ids: ['fenglei-chi', '風雷翅', '风雷翅'], unit: '對', type: 'misc', value: 220000, weight: 2, desc: '風雷翅展翅時風雷齊鳴，遁速奇快。' },
  'yuanci-shenguang-jade': { name: '元磁神光玉簡', ids: ['yuanci-shenguang-jade', '元磁神光玉簡', '元磁玉簡'], unit: '枚', type: 'misc', value: 240000, weight: 1, desc: '記載元磁神光修煉法門的玉簡，可溫養元磁神山。' },
  'wuxing-zhibao': { name: '五行至寶', ids: ['wuxing-zhibao', '五行至寶', '五行至宝'], unit: '份', type: 'misc', value: 210000, weight: 3, desc: '金木水火土五行靈物匯聚而成的至寶，是修成元磁神光、凝住星宮空間的關鍵。' },
  'zhenling-gu-yu': { name: '真靈古羽', ids: ['zhenling-gu-yu', '真靈古羽', '真灵古羽'], unit: '根', type: 'misc', value: 180000, weight: 1, desc: '真靈真羽；人界無法啟動完整《驚蟄十二變》，可待飛昇後解鎖。' },
  'jingxue-canpian': { name: '精血殘片', ids: ['jingxue-canpian', '精血殘片'], unit: '片', type: 'misc', value: 170000, weight: 1, desc: '古修士精血凝成的殘片；飛昇後可助《驚蟄十二變》。' },
  'wuse-kongque-xue': { name: '五色孔雀真血殘片', ids: ['wuse-kongque-xue', '五色孔雀真血殘片', '孔雀真血'], unit: '片', type: 'misc', value: 190000, weight: 1, desc: '五色孔雀真血殘片，五色靈光流轉；飛昇後可助《驚蟄十二變》。' },
  'feisheng-jade': { name: '飛昇玉簡', ids: ['feisheng-jade', '飛昇玉簡', '飛升玉簡'], unit: '枚', type: 'misc', value: 300000, weight: 1, desc: '小極宮空間裂隙中流出的無字玉簡，內含通往靈界的空間座標。' },
  'tiansha-moshi-core': { name: '天煞魔屍核心', ids: ['tiansha-moshi-core', '天煞魔屍核心'], unit: '枚', type: 'misc', value: 250000, weight: 2, desc: '天煞魔屍精氣凝聚的核心，可用來煉製第二元嬰化身。' },
  'bixie-shenlei-manual': { name: '辟邪神雷秘笈', ids: ['bixie-shenlei-manual', '辟邪神雷秘笈', '辟邪神雷'], unit: '冊', type: 'book', value: 120000, weight: 1, book: { skill: 'bixie-shenlei', max: 140 }, desc: '記載辟邪神雷的秘笈。' },
  'wuzi-tongxinmo-manual': { ...WUZI_PUPPET_TOME, id: 'wuzi-tongxinmo-manual', kind: 'item', zone: 'w-fanren-human' },
};

// ---------- 純 JS SHA-256／HMAC（不 import node:crypto，打包後可在瀏覽器執行） ----------
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function utf8Bytes(str) {
  const s = String(str);
  const out = [];
  for (let i = 0; i < s.length; i++) {
    let c = s.charCodeAt(i);
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
      const c2 = s.charCodeAt(i + 1);
      if (c2 >= 0xdc00 && c2 <= 0xdfff) {
        const cp = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
        out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
        i++;
        continue;
      }
      out.push(0xef, 0xbf, 0xbd);
    } else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return Uint8Array.from(out);
}

const rotr = (x, n) => ((x >>> n) | (x << (32 - n))) >>> 0;

/** 純 JS SHA-256，回傳 Uint8Array。 */
export function sha256Bytes(bytes) {
  const data = bytes instanceof Uint8Array ? bytes : utf8Bytes(bytes);
  const bitLen = data.length * 8;
  const total = (((data.length + 9 + 63) >> 6) << 6);
  const padded = new Uint8Array(total);
  padded.set(data);
  padded[data.length] = 0x80;
  const dv = new DataView(padded.buffer);
  dv.setUint32(total - 8, Math.floor(bitLen / 0x100000000));
  dv.setUint32(total - 4, bitLen >>> 0);
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const w = new Uint32Array(64);
  for (let off = 0; off < total; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const a15 = w[i - 15], a2 = w[i - 2];
      const s0 = (rotr(a15, 7) ^ rotr(a15, 18) ^ (a15 >>> 3)) >>> 0;
      const s1 = (rotr(a2, 17) ^ rotr(a2, 19) ^ (a2 >>> 10)) >>> 0;
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
    for (let i = 0; i < 64; i++) {
      const S1 = (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) >>> 0;
      const ch = ((e & f) ^ (~e & g)) >>> 0;
      const t1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) >>> 0;
      const maj = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  const out = new Uint8Array(32);
  const odv = new DataView(out.buffer);
  for (let i = 0; i < 8; i++) odv.setUint32(i * 4, H[i]);
  return out;
}

export function bytesToHex(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += bytes[i].toString(16).padStart(2, '0');
  return s;
}

export function hmacSha256Hex(secret, message) {
  const key = utf8Bytes(String(secret));
  const k = new Uint8Array(64);
  k.set(key.length > 64 ? sha256Bytes(key) : key);
  const msg = message instanceof Uint8Array ? message : utf8Bytes(message);
  const ipad = new Uint8Array(64);
  const opad = new Uint8Array(64);
  for (let i = 0; i < 64; i++) { ipad[i] = k[i] ^ 0x36; opad[i] = k[i] ^ 0x5c; }
  const inner = new Uint8Array(64 + msg.length);
  inner.set(ipad, 0); inner.set(msg, 64);
  const innerHash = sha256Bytes(inner);
  const outer = new Uint8Array(64 + 32);
  outer.set(opad, 0); outer.set(innerHash, 64);
  return bytesToHex(sha256Bytes(outer));
}

/** 穩定 JSON：物件鍵遞迴排序，供 HMAC canonical 使用。 */
export function canonicalJson(value) {
  if (value === null) return 'null';
  const t = typeof value;
  if (t === 'string' || t === 'number' || t === 'boolean') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((v) => canonicalJson(v === undefined ? null : v)).join(',')}]`;
  if (t === 'object') {
    const keys = Object.keys(value).filter((k) => value[k] !== undefined).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(',')}}`;
  }
  return 'null';
}

// ---------- 小工具 ----------
const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const shortKey = (id) => String(id || '').split('/').pop();
const normalize = (s) => String(s ?? '').trim().toLowerCase();
const asNumber = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

export function resolveRootEntry(choice) {
  if (choice == null || choice === '') return null;
  if (typeof choice === 'object') return ROOTS.find((r) => r.id === choice.id || r.name === choice.name) || null;
  const raw = String(choice).trim();
  if (raw === '') return null;
  const byId = ROOTS.find((r) => r.id === raw.toLowerCase() || r.name === raw);
  if (byId) return byId;
  const id = ROOT_ALIASES[raw] || ROOT_ALIASES[raw.toLowerCase()];
  return id ? ROOTS.find((r) => r.id === id) || null : null;
}

export function resolveUnitEntry(choice) {
  if (choice == null || choice === '') return null;
  const raw = String(choice).trim();
  const id = UNIT_ALIASES[raw] || UNIT_ALIASES[raw.toLowerCase()];
  if (id) return UNITS.find((u) => u.id === id) || null;
  const low = raw.toLowerCase();
  return LINGJIE_UNITS.find((u) => u.id === low || u.name === raw || (u.aliases || []).some((a) => a === raw || String(a).toLowerCase() === low)) || null;
}

export function resolveWheelEntry(choice) {
  if (choice == null || choice === '') return null;
  const raw = String(choice).trim();
  const id = WHEEL_ALIASES[raw] || WHEEL_ALIASES[raw.toLowerCase()];
  if (id) return WHEEL.find((w) => w.id === id) || LINGJIE_EXTRA_WHEEL.find((w) => w.id === id) || null;
  const low = raw.toLowerCase();
  return LINGJIE_EXTRA_WHEEL.find((w) => w.id === low || w.name === raw || (w.aliases || []).some((a) => a === raw || a.toLowerCase() === low)) || null;
}

export function resolveActivePet(choice) {
  if (choice == null || choice === '') return null;
  const raw = String(choice).trim();
  const id = ACTIVE_PET_ALIASES[raw] || ACTIVE_PET_ALIASES[raw.toLowerCase()];
  if (id) return ACTIVE_PETS.find((p) => p.id === id) || null;
  const low = raw.toLowerCase();
  return LINGJIE_ACTIVE_PETS.find((p) => p.id === low || p.name === raw || (p.aliases || []).some((a) => a === raw || a.toLowerCase() === low)) || null;
}

export function resolveSeaPet(choice) {
  if (choice == null || choice === '') return null;
  const raw = String(choice).trim();
  const id = SEA_PET_ALIASES[raw] || SEA_PET_ALIASES[raw.toLowerCase()];
  if (id) return SEA_PETS.find((p) => p.id === id) || null;
  const old = SEA_PETS.find((p) => (p.aliases || []).includes(raw));
  if (old) return old;
  const low = raw.toLowerCase();
  return LINGJIE_SEA_PETS.find((p) => p.id === low || p.name === raw || (p.aliases || []).some((a) => a === raw || a.toLowerCase() === low)) || null;
}

function resolveRecipe(choice) {
  if (choice == null || choice === '') return null;
  const raw = String(choice).trim();
  const map = { zhuji: 'zhuji-dan', 'zhuji-dan': 'zhuji-dan', 築基丹: 'zhuji-dan', 筑基丹: 'zhuji-dan', 築基: 'zhuji-dan',
    jiangchen: 'jiangchen-dan', 'jiangchen-dan': 'jiangchen-dan', 降塵丹: 'jiangchen-dan', 降尘丹: 'jiangchen-dan', 降塵: 'jiangchen-dan',
    butian: 'butian-dan', 'butian-dan': 'butian-dan', 補天丹: 'butian-dan', 补天丹: 'butian-dan', 補天: 'butian-dan' };
  const id = map[raw] || map[raw.toLowerCase()];
  return id ? RECIPES.find((r) => r.id === id) || null : null;
}

function resolveAscendInput(p, rest) {
  const f = p.fanren || {};
  const raw = String(rest || '').trim();
  if (!raw || /^(last|上次|最後|最近)$/i.test(raw)) return f.lastJade || '';
  if (raw.startsWith('{')) {
    try { JSON.parse(raw); return raw; } catch { /* 可能被 512 字截斷，做前綴回退 */ }
    if (f.lastJade && raw.length >= 32 && f.lastJade.startsWith(raw)) return f.lastJade;
  }
  return raw;
}

const fanrenDaemon = {
  AURAS,
  AURA_RULES,
  BIXIE_TARGETS,
  LEGACY_MARKS,
  init(world) {
    this.world = world;
    // v98：書中仙動態問答。leveling agent 會在 story.onAsk 最前面呼叫 fanren.onAsk；
    // 這裡再做一層冪等保險，讓尚未接線的版本也能直接 ask 書中仙。
    const story = world.d?.story;
    if (story && typeof story.onAsk === 'function' && !story.__fanrenAskWrapped) {
      const orig = story.onAsk;
      story.onAsk = function (p, npc, topic) {
        try {
          if (world.d.fanren?.onAsk?.(p, npc, topic)) return true;
        } catch (err) { swallow('fanren.init', err); /* 動態問答失敗時退回原 story */ }
        return orig.call(this, p, npc, topic);
      };
      story.__fanrenAskWrapped = true;
    }
    // 服用丹藥：在既有 eat/usePill 流程外補上修為效果；不改 cultivate.js 檔案。
    const cult = world.d?.cultivate;
    if (cult && !cult.__fanrenPillWrapped) {
      const orig = cult.usePill;
      cult.usePill = function (me, it) {
        const bonus = world.d.fanren?.pillExp?.(it) || 0;
        if (bonus > 0) {
          const blocked = world.d.leveling?.pillBlock?.(me, it.protoId || it.name);
          if (blocked) return me.tell?.(`${blocked}\n`);
          if (!me.pillConfirmed && cult.isLastBreakthroughPill?.(me, it)) {
            return me.tell?.(`${it.name}是你下一關破境要用的丹藥，身上只剩這一顆。確定要當修為丹服下，請輸入 eat ${it.name} yes。\n`);
          }
          const effect = it.pill?.effect;
          if (effect === 'hp' || effect === 'jing' || effect === 'neili') {
            const before = it.env;
            const r = orig.call(this, me, it);
            if (it.env !== before) {
              me.exp = (Number(me.exp) || 0) + bonus;
              me.tell?.(`${it.name || '丹藥'}藥力化開，修為 +${bonus}。\n`);
              try { world.d.leveling?.onPill?.(me, it.protoId || it.name); } catch (err) { swallow('fanren.init', err); /* 選配 */ }
            }
            return r;
          }
          if (typeof it.moveTo === 'function') it.moveTo(null);
          me.exp = (Number(me.exp) || 0) + bonus;
          const pname = it?.name || '丹藥';
          me.tell?.(`你服下${pname}，一股溫潤藥力沿經脈化開；修為 +${bonus}。\n`);
          try { world.d.leveling?.onPill?.(me, it.protoId || it.name); } catch (err) { swallow('fanren.init', err); /* 選配 */ }
          world.d.login?.sendVitals?.(me);
          return;
        }
        const beforeEnv = it.env;
        const r = orig.call(this, me, it);
        if (it.env !== beforeEnv) {
          try { world.d.leveling?.onPill?.(me, it.protoId || it.name); } catch (err) { swallow('fanren.init', err); /* 選配 */ }
        }
        return r;
      };
      cult.__fanrenPillWrapped = true;
    }
    // world.load 之後若世界 agent 的丹藥沒有 pill 欄位，補一個最小可服用效果。
    const origLoad = typeof world.load === 'function' ? world.load.bind(world) : null;
    if (origLoad && !world.__fanrenLoadWrapped) {
      world.load = (content) => {
        const out = origLoad(content);
        try { this.installPills(); } catch (err) { swallow('fanren.init', err); /* 忽略，ensure 時會重試 */ }
        return out;
      };
      world.__fanrenLoadWrapped = true;
    }
  },

  world: null,

  ensure(p) {
    if (!p || typeof p !== 'object') return null;
    if (p.isPlayer === false) return null;
    this.installPills();
    if (!p.fanren || typeof p.fanren !== 'object' || Array.isArray(p.fanren)) p.fanren = {};
    const f = p.fanren;
    f.level = Math.max(0, Math.round(asNumber(f.level, 0)));
    if (!f.root) {
      const legacy = f.linggen || f.rootId || null;
      if (legacy) {
        const rr = resolveRootEntry(legacy);
        if (rr) f.root = { ...rr };
      }
    } else if (typeof f.root === 'string') {
      const rr = resolveRootEntry(f.root);
      if (rr) f.root = { ...rr };
    }
    if (f.root && typeof f.root === 'object') {
      const rr = resolveRootEntry(f.root);
      if (rr) {
        const prevPurity = Number.isFinite(Number(f.root.purity)) ? Number(f.root.purity) : 100;
        const prevLaws = Array.isArray(f.root.laws) ? [...f.root.laws] : [];
        f.root = { id: rr.id, name: rr.name, rate: rr.rate, type: rr.type, desc: rr.desc, purity: Math.max(100, Math.min(200, Math.round(prevPurity))), laws: prevLaws };
        f.rootId = rr.id;
        f.linggen = f.root;
      }
    }
    if (!resolveRootEntry(f.root)) f.root = null;
    if (!f.root) f.linggen = null;
    f.rootId = f.rootId || f.root?.id || null;
    if (!f.bottle || typeof f.bottle !== 'object') f.bottle = { liquid: 0, lastPulse: 0 };
    f.bottle.liquid = Math.max(0, Math.min(BOTTLE_CAP, Math.floor(asNumber(f.bottle.liquid, 0))));
    f.bottle.lastPulse = Math.max(0, Math.floor(asNumber(f.bottle.lastPulse, 0)));
    if (!Array.isArray(f.slots)) f.slots = [null, null, null, null, null];
    while (f.slots.length < 5) f.slots.push(null);
    f.slots = f.slots.slice(0, 5).map((s) => {
      if (!s || typeof s !== 'object') return null;
      // 修復舊存檔誤將曲魂存為一般化身的問題：自動轉回進階曲魂傀儡並保留裝備與階數
      if (s.kind === 'avatar' && s.protoId === 'quhun') {
        s = { ...s, kind: 'puppet', unit: 'quhun', id: 'quhun' };
      }
      if (s.kind === 'avatar' && s.protoId) {
        const av = f.avatars?.[s.protoId] || null;
        const equip = s.equip && typeof s.equip === 'object' && !Array.isArray(s.equip) ? s.equip : (av?.equip || {});
        const baseLv = Math.max(1, Math.floor(asNumber(s.baseLevel ?? av?.baseLevel, 1)));
        const effLv = this.puppetLevelFor(p);
        const maxHp = this.avatarScaledMaxHp(p, { ...s, baseLevel: baseLv, equip }, effLv, equip);
        const prevHp = Math.floor(asNumber(s.hp ?? av?.hp, maxHp));
        const hp = Math.max(0, Math.min(maxHp, prevHp));
        return {
          kind: 'avatar',
          unit: s.protoId,
          id: s.protoId,
          protoId: s.protoId,
          name: s.name || av?.name || s.protoId,
          baseLevel: baseLv,
          level: effLv,
          hp,
          maxHp,
          equip,
          skills: { ...(av?.skills || {}), ...(s.skills || {}) },
          homeRoom: s.homeRoom ?? av?.homeRoom ?? null,
          family: s.family ?? av?.family ?? null,
          isBeast: !!(s.isBeast || av?.isBeast),
          mode: s.mode || f.avatarMode || '攻伐',
        };
      }
      const u = resolveUnitEntry(s.unit || s.id || s.name);
      if (!u) return null;
      const qh = u.id === 'quhun' ? this.world?.d?.renjie?.quhunInfo?.(p) : null;
      const wzName = u.id === 'wuzi-tongxinmo' ? this.wuziName(p) : null;
      const equip = s.equip && typeof s.equip === 'object' && !Array.isArray(s.equip) ? s.equip : {};
      const effLv = this.puppetLevelFor(p);
      const baseMaxHp = Math.max(1, Math.floor(asNumber(s.maxHp, qh?.maxHp || u.maxHp)));
      const maxHp = Math.max(baseMaxHp, this.puppetScaledMaxHp(p, u, effLv, equip));
      const prevHp = Math.floor(asNumber(s.hp, maxHp));
      const hp = Math.max(0, Math.min(maxHp, prevHp));
      return {
        unit: u.id, id: u.id, name: wzName || qh?.name || u.name, level: effLv, hp, maxHp, equip,
        ...(s.kind ? { kind: s.kind } : {}),
        ...(s.control ? { control: s.control } : {}),
        ...(s.mode ? { mode: s.mode } : {}),
      };
    });
    f.avatarMode = f.avatarMode === '替劫' ? '替劫' : '攻伐';
    if (!f.recruitedPuppets || typeof f.recruitedPuppets !== 'object' || Array.isArray(f.recruitedPuppets)) {
      f.recruitedPuppets = {};
    }
    if (!f.pets || typeof f.pets !== 'object') f.pets = { active: null, sea: [] };
    const active = resolveActivePet(f.pets.active);
    f.pets.active = active ? active.name : null;
    const sea = Array.isArray(f.pets.sea) ? f.pets.sea : [];
    f.pets.sea = [...new Set(sea.map((x) => resolveSeaPet(x)?.name).filter(Boolean))].slice(0, 2);
    if (!f.fabao || typeof f.fabao !== 'object') f.fabao = { natal: { ...NATAL }, wheel: [], auto: false };
    const fab = f.fabao;
    if (!fab.natal || typeof fab.natal !== 'object') fab.natal = { ...NATAL };
    fab.natal.name = fab.natal.name || NATAL.name;
    fab.natal.count = Math.max(1, Math.floor(asNumber(fab.natal.count, NATAL.count)));
    fab.natal.temper = Math.max(0, Math.min(5, Math.floor(asNumber(fab.natal.temper, 0))));
    fab.natal.unlocked = !!fab.natal.unlocked || fab.natal.temper > 0;
    fab.natal.dageng = fab.natal.temper >= 3;
    fab.natal.bixie = fab.natal.temper >= 5;
    if (!Array.isArray(fab.wheel)) fab.wheel = [];
    fab.wheel = [...new Set(fab.wheel.map((x) => resolveWheelEntry(x)?.name).filter(Boolean))].slice(0, 6);
    if (!Array.isArray(fab.owned)) fab.owned = [];
    fab.owned = [...new Set(fab.owned.map((x) => resolveWheelEntry(x)?.id).filter(Boolean))];
    fab.auto = !!fab.auto;
    if (!Array.isArray(fab.autoOrder)) fab.autoOrder = [];
    fab.autoOrder = fab.autoOrder
      .map((x) => (typeof x === 'number' || /^\d+$/.test(String(x)) ? Number(x) : String(x)))
      .filter((x) => (typeof x === 'number' ? Number.isInteger(x) && x >= 0 && x < 6 : !!x));
    // 靈界篇：第二本命槽（可空）與續作狀態由 lingjie.augment 惰性補齊；舊世界不改變既有數值。
    if (fab.natal2 && typeof fab.natal2 === 'object') {
      const n2 = resolveWheelEntry(fab.natal2.name || fab.natal2.id);
      fab.natal2 = n2 && n2.id === 'xuantian-zhanling'
        ? { id: n2.id, name: n2.name, item: n2.item, tier: n2.tier || 'immortal', unlocked: true }
        : null;
    } else fab.natal2 = null;
    this.world?.d?.lingjie?.augment?.(p, f);
    // v2.1 法體雙修：舊存檔惰性補 body 狀態（不改既有屬性）；fanren.ensure 是玩家進出的共同入口。
    this.world?.d?.body?.ensure?.(p);
    return f;
  },

  installPills() {
    const w = this.world;
    if (!w?.protos) return;
    for (const key of ['zhuji-dan', 'jiangchen-dan', 'butian-dan']) {
      const proto = w.protos.get(`${FANREN_ZONE}/${key}`);
      if (proto && !proto.pill) proto.pill = { effect: 'neili', amount: key === 'butian-dan' ? 1800 : key === 'jiangchen-dan' ? 900 : 400 };
    }
  },

  // ---------- v98：全本傳三級 aura／丹武中轉／書中仙 ----------
  auraOf(p) {
    const room = p?.room?.();
    // 洞府房間（自家、專屬、遺跡）沿用入口所在位面的靈氣規則，否則會被當成純武俠界而封住法寶與傀儡。
    const zone = room?.anchorZone || room?.zone || (room?.id ? String(room.id).split('/')[0] : '');
    const z = zone ? this.world?.zones?.get?.(zone) : null;
    // 未列於 installAuras 的星團小區（village/common 等）沿用純武俠 fallback，
    // 與規格「auraOf fallback mortal_wuxia」一致；已安裝的 capital 等仍有 xiuzhen_hybrid。
    return z?.aura || 'mortal_wuxia';
  },

  auraRules(p) {
    const id = this.auraOf(p);
    return AURA_RULES[id] || AURA_RULES.mortal_wuxia;
  },

  canUseSystems(p) {
    return this.auraRules(p).systems !== false;
  },

  systemGuard(p) {
    if (this.canUseSystems(p)) return null;
    const room = p?.room?.();
    const zone = room?.zone || '';
    const zoneName = this.world?.zones?.get?.(zone)?.name || zone || '純武俠諸界';
    return `此界（${zoneName}）天地元氣稀薄，無法驅動法寶輪盤與高階傀儡；請前往「金庸修真錄」「苦境武林」或「凡人人界」施展（輸入 guide aura 查看各界權限）。（此界靈氣稀薄；純武俠諸界關閉修仙系統。）\n`;
  },

  // 武道真元抗性：玩家既有內功總修為 × 15%（取整）；w-xiuzhen/w-pili 的丹武中轉、
  // 高武先天由 leveling agent 的 combat 讀取 hybridDamageReduction 做減傷。
  martialResistance(p) {
    const defs = this.world?.d?.skills?.defs || this.world?.content?.skills || {};
    let sum = 0;
    for (const [id, raw] of Object.entries(p?.skills || {})) {
      const v = Number(raw) || 0;
      if (v <= 0) continue;
      const def = defs[id];
      if (!def) continue;
      if (id === 'force' || def.type === 'force' || (Array.isArray(def.cats) && def.cats.includes('force'))) sum += v;
    }
    return Math.round(sum * 0.15);
  },

  hybridDamageReduction(p) {
    return Math.min(0.35, this.martialResistance(p) / 1000);
  },

  // 苦境高武先天：辟邪神雷／大庚劍陣對魔染目標 +40%。
  isBixieTarget(t) {
    if (!t) return false;
    const id = typeof t === 'string' ? t : (t.protoId || t.id || '');
    if (BIXIE_TARGETS.includes(id)) return true;
    const flags = t.flags instanceof Set ? [...t.flags] : (Array.isArray(t.flags) ? t.flags : (t.proto?.flags || []));
    if (flags.some((f) => ['demon', 'yidu', 'moyu', 'mohua', 'mo'].includes(f))) return true;
    const text = `${t.name || t.proto?.name || ''} ${t.title || t.proto?.title || ''}`;
    return /異度魔界|棄天帝|異度魔|魔染/.test(text);
  },

  bixieMultiplier(a, t) {
    const has = (a?.skills?.['bixie-shenlei'] || 0) > 0
      || (a?.skills?.['dageng-jianzhen'] || 0) > 0
      || !!a?.fanren?.fabao?.natal?.bixie
      || a?.enabled?.force === 'bixie-shenlei'
      || Object.values(a?.enabledSet || {}).some((v) => (Array.isArray(v) ? v.includes('bixie-shenlei') : v === 'bixie-shenlei'));
    if (!has) return 1;
    const base = this.isBixieTarget(t) ? 1.4 : 1;
    // 靈界篇雷鵬法相與辟邪神雷連動 +25%（乘在舊破魔倍率上；未展開法相為 1）。
    const form = a?.world?.d?.lingjie?.bixieFormBonus?.(a) || 0;
    return base * (1 + Math.max(0, form));
  },

  bixieBonus(a, t) {
    // 四捨五入到百分比，避免舊玩家 1.4 - 1 浮點變成 0.3999999999999999。
    return Math.round(Math.max(0, this.bixieMultiplier(a, t) - 1) * 100) / 100;
  },

  // 靈根純度：初始 100；蓬萊書中仙啟靈 +10%（110）；洗脈再 +5%～+8%。
  purityOf(p) {
    const f = this.ensure(p);
    const v = Number(f?.root?.purity);
    return Number.isFinite(v) ? Math.round(v) : 100;
  },

  // 書中仙動態問答（story.onAsk 最前面呼叫；回傳 true 表示已處理）。
  onAsk(p, npc, topic) {
    if (!p || !npc) return false;
    const pid = typeof npc === 'string' ? npc : (npc.protoId || npc.id || '');
    const name = typeof npc === 'string' ? '' : (npc.name || '');
    const title = typeof npc === 'string' ? '' : (npc.title || '');
    const isBook = pid === 'w-xiuzhen/book-immortal' || pid.endsWith('/book-immortal') || name === '書中仙' || /詩仙/.test(title);
    if (!isBook) return false;
    const t = String(topic || '');
    const f = this.ensure(p);
    if (!f) return false;
    const reply = (text) => { p.tell?.(text); return true; };

    // 蓬萊洗脈：需已有靈根。
    if (/洗脈|蓬萊洗脈/.test(t)) {
      const root = this.rootOf(p);
      if (!root) {
        return reply('書中仙輕搖羽扇：「你尚未覺醒靈根，談何洗脈？先問我『靈根』，於醉仙亭以蓬萊仙氣啟靈，再來洗脈吧。」\n');
      }
      const gain = 5 + (Math.max(0, Math.floor(Number(this.world?.pulses) || 0)) % 4);
      const curPurity = this.purityOf(p);
      f.root.purity = curPurity + gain;
      f.rootId = f.root.id;
      f.linggen = f.root;
      f.washPulse = { gain, at: this.world?.pulses || 0, clue: '雷鳴大陸・洗靈池' };
      f.leimingClue = true;
      return reply(`書中仙引你至醉仙亭後泉，以「蓬萊洗脈」為你滌盪經脈：靈根純度 +${gain}%，如今純度 ${this.purityOf(p)}%。\n  他遙指東南：「他日若得機緣，可往雷鳴大陸・洗靈池再洗靈根。」\n`);
    }

    // 靈根／啟靈／蓬萊仙氣。
    if (/靈根|啟靈|蓬萊仙氣/.test(t)) {
      const existing = this.rootOf(p);
      if (!existing) {
        const choice = f.bookRootChoice || undefined;
        const out = this.testRoot(p, choice, { force: true, purity: 110 });
        if (!this.rootOf(p)) {
          // 指定 root 無效時退回隨機，不讓書中仙試煉中斷。
          this.testRoot(p, undefined, { force: true, purity: 110 });
        }
        f.bookTrial = { mode: 'root', correct: 3, total: 3, completedAt: this.world?.pulses || 0 };
        f.reroll = 1;
        if (f.root) f.root.purity = 110;
        return reply(`書中仙在醉仙亭以三闋詩詞相試——你對答如流，詩詞全對，引得滿亭仙氣匯聚！\n  「蓬萊仙氣啟靈」：${out.trim()}\n  靈根純度 +10%（純度 110%），並獲一次免費重選異靈根之機（reroll 1）。\n`);
      }
      if (Number(f.reroll) > 0) {
        const choice = f.bookRootChoice || undefined;
        f.root = null; f.rootId = null; f.linggen = null;
        const out = this.testRoot(p, choice, { force: true, purity: 110 });
        if (!this.rootOf(p)) this.testRoot(p, undefined, { force: true, purity: 110 });
        f.reroll = 0;
        f.bookTrial = { mode: 'reroll', correct: 3, total: 3, completedAt: this.world?.pulses || 0 };
        if (f.root) f.root.purity = 110;
        return reply(`書中仙笑道：「詩詞全對，既有此緣，便為你免費重選異靈根。」\n  「免費重選異靈根」：${out.trim()}\n  純度維持 110%。\n`);
      }
      return reply(`你已覺醒【${existing.name}】（純度 ${this.purityOf(p)}%），無需再啟靈；若想再提純，可 ask 書中仙 about 洗脈（蓬萊洗脈）。\n`);
    }

    // 詩詞／詩仙／醉仙亭：只回試煉說明與當前靈根／洗脈提示，不搶其他書中仙既有 ask。
    if (/詩詞|詩仙|醉仙亭/.test(t)) {
      const root = this.rootOf(p);
      return reply(`書中仙指著醉仙亭石桌：「此亭以詩詞試靈根，三問全對者，可得蓬萊仙氣啟靈；靈根純度 +10%，並得一次免費重選。」\n  ${root ? `你目前靈根【${root.name}】，純度 ${this.purityOf(p)}%。` : '你尚未測靈根，可 ask 書中仙 about 靈根。'}\n  若欲提純，可 ask 書中仙 about 洗脈；洗脈引導：雷鳴大陸・洗靈池。\n`);
    }

    return false;
  },

  // ---------- 等級／境界 ----------
  levelOf(p) {
    if (!p) return 0;
    // 靈界續作玩家：p.level 仍是法體主等級的唯一權威（法修軌獨立於武功戰力）；
    // 登入／跳級／破境會把武功補到可及的最高值，但不得反過來蓋掉明設的 L1、L500 等進度。
    if (p.fanren?.lingjie?.active && Number.isFinite(Number(p.level))) return Math.max(1, Math.round(Number(p.level)));
    // v101 單一等級口徑：交由 leveling 統一取 p.level／實戰武功 power／法修軌較高者；
    // 不再以 exp 反推等級，避免高額經驗把 L85 練氣修士誤拉成築基。
    if (this.world?.d?.leveling?.levelOf) return this.world.d.leveling.levelOf(p);
    const S = this.world?.d?.skills;
    let sp = 0;
    try { sp = Number(S?.power?.(p)) || 0; } catch (err) { swallow('fanren.levelOf', err); sp = 0; }
    return Math.max(1, Number(p.level) || Number(p.fanren?.level) || sp || 1);
  },

  // 傀儡／身外化身等級統一同步為玩家九成
  puppetLevelFor(p) {
    return Math.max(1, Math.floor((this.levelOf(p) || 1) * 0.9));
  },

  realmOfLevel(level) {
    return fanrenRealmOf(level);
  },

  setLevel(p, n) {
    const f = this.ensure(p);
    if (!f) return 0;
    f.level = Math.max(0, Math.round(asNumber(n, 0)));
    if (f.lingjie?.active) {
      p.level = f.level;
      // 靈界篇等級／經驗／武功三軌同步：補足該等級經驗下限，並把已學基本功與生效特殊功拉到目標戰力。
      try {
        this.world?.d?.leveling?.syncExpFloor?.(p);
        this.world?.d?.leveling?.syncSkillsToPower?.(p, f.level);
        this.world?.d?.leveling?.calibrateRealm?.(p);
      } catch (err) { swallow('fanren.setLevel', err); /* 選配 */ }
    }
    // 記錄法修軌；體修由 body.temper 獨立提升，主等級=max(法修,體修)。
    if (f.lingjie?.active) {
      try { this.world?.d?.body?.recordFaLevel?.(p, f.level); } catch (err) { swallow('fanren.setLevel', err); /* 選配 */ }
    }
    return f.level;
  },

  stageOf(p) {
    return fanrenStageOf(this.levelOf(p));
  },

  // 人界靈氣稀薄，不足以支撐《驚蟄十二變》完整變身；真靈古羽／精血殘片留在背包，飛昇後解鎖。
  canJingzheTransform(p) {
    // v125：仙界板塊 aura 已改 xian_qi（真仙以上靈氣更勝靈界）；僅凡人下界（mortal_thin）不可變身。
    const a = this.auraOf(p);
    return a === 'spirit_rich' || a === 'xian_qi';
  },

  // ---------- 物品小工具 ----------
  itemShortKeys(p) {
    return new Set((p?.inv || []).map((it) => shortKey(it.protoId)).filter(Boolean));
  },

  findItemInInv(p, key) {
    const short = shortKey(key);
    const full = key.includes('/') ? key : `${FANREN_ZONE}/${key}`;
    return (p?.inv || []).find((it) => it.protoId === full || it.protoId === key || shortKey(it.protoId) === short) || null;
  },

  countItem(p, key) {
    const short = shortKey(key);
    const full = key.includes('/') ? key : `${FANREN_ZONE}/${key}`;
    return (p?.inv || []).filter((it) => it.protoId === full || it.protoId === key || shortKey(it.protoId) === short).length;
  },

  // 靈草材料以年份分級：百年＝100–999 年，千年＝1000 年以上（天淵靈草等同百年）。
  herbStacks(p, key) {
    const short = shortKey(key);
    const range = short === 'lingcao-100' ? [100, 1000] : short === 'lingcao-1000' ? [1000, Infinity] : null;
    if (!range) return null;
    return (p?.inv || []).filter((it) => { const y = herbYears(it); return y >= range[0] && y < range[1]; });
  },

  // 煉丹材料：掌天瓶綠液計入 f.bottle.liquid（不是背包物品），其餘計背包。
  materialCount(p, key) {
    const short = shortKey(key);
    if (short === 'bottle-liquid') return (this.ensure(p)?.bottle?.liquid || 0) + this.countItem(p, key);
    return this.herbStacks(p, key)?.length ?? this.countItem(p, key);
  },

  // 藥園採藥：同一處 10 分鐘一次，採到未催熟靈草，偶有百年靈草。
  gather(p) {
    const w = this.world;
    const room = p?.room?.();
    if (!room?.has?.('herbs') && !room?.gatherItem) return '這裡沒有可採的東西。藥園、藥田、藥谷長靈草；靈寵化形素材在各自的產地。\n';
    if (p.isFighting?.()) return '戰鬥中無法採集。\n';
    p.gatherAt ||= {};
    const wait = (p.gatherAt[room.id] || 0) - w.pulses;
    if (wait > 0) return `這裡剛採過，約 ${Math.ceil(wait / 240)} 分鐘後再來。\n`;
    p.gatherAt[room.id] = w.pulses + 2400;
    // S-05：化形素材產地，每次必得一份。
    if (room.gatherItem) {
      const found = this.grantItem(p, room.gatherItem, 1);
      return `你在${room.name}細細搜尋，取得 ${found.map((it) => it.name).join('、')}。\n`;
    }
    const rare = w.rng.chance(0.1);
    const got = this.grantItem(p, 'lingcao', 1 + w.rng.int(2));
    if (rare) got.push(...this.grantItem(p, 'lingcao-100', 1));
    return `你撥開靈霧，在藥圃裡採得 ${got.map((it) => it.name).join('、')}。可用 bottle drip 100 催熟。\n`;
  },

  consumeMaterial(p, key, count = 1) {
    const short = shortKey(key);
    const herbs = this.herbStacks(p, key);
    if (herbs) {
      for (const it of herbs.slice(0, count)) it.moveTo(null);
      return Math.min(count, herbs.length);
    }
    if (short === 'bottle-liquid') {
      const f = this.ensure(p);
      const fromPool = Math.min(Math.max(0, Math.floor(asNumber(count, 1))), f.bottle.liquid || 0);
      f.bottle.liquid -= fromPool;
      const rest = Math.max(0, count - fromPool);
      if (rest > 0) this.consumeItem(p, key, rest);
      return fromPool;
    }
    return this.consumeItem(p, key, count);
  },

  fallbackProto(fullId) {
    const key = shortKey(fullId);
    const def = FALLBACK_ITEMS[key] || { name: key, ids: [key], unit: '件', type: 'misc', value: 1, weight: 1, desc: '' };
    return { ...clone(def), id: fullId, kind: 'item', zone: FANREN_ZONE };
  },

  grantItem(p, key, count = 1) {
    const w = this.world;
    if (!w || !p) return [];
    let full = key.includes('/') ? key : `${FANREN_ZONE}/${key}`;
    if (!w.protos.has(full)) {
      const proto = this.fallbackProto(full);
      w.protos.set(full, proto);
    }
    const out = [];
    for (let i = 0; i < Math.max(1, Math.floor(asNumber(count, 1))); i++) {
      const it = w.clone(full);
      it.moveTo(p);
      out.push(it);
    }
    return out;
  },

  consumeItem(p, key, count = 1) {
    let n = 0;
    const total = Math.max(0, Math.floor(asNumber(count, 1)));
    for (let i = 0; i < total; i++) {
      const it = this.findItemInInv(p, key);
      if (!it) break;
      it.moveTo(null);
      n++;
    }
    return n;
  },

  pillExp(it) {
    if (!it) return 0;
    return PILL_EXP[it.protoId] || PILL_EXP[`${FANREN_ZONE}/${shortKey(it.protoId)}`] || 0;
  },

  // ---------- 靈根 ----------
  rootOf(p) {
    const f = this.ensure(p);
    if (!f) return null;
    const r = resolveRootEntry(f.root || f.rootId);
    if (!r) return null;
    return { id: r.id, name: r.name, rate: r.rate, type: r.type, desc: r.desc, purity: Number.isFinite(Number(f.root?.purity)) ? Number(f.root.purity) : 100 };
  },

  rootText(p) {
    const r = this.rootOf(p);
    if (!r && this.world?.pureLingjie) {
      return `【靈根】尚未測靈根。到${link('travel 太南小會坊市', '太南小會坊市', 'cmd')}或${link('travel 世家測靈廳', '世家測靈廳', 'cmd')}輸入 linggen test。\n`;
    }
    if (!r) return '【靈根】尚未測靈根。請前往太南小會坊市・測靈根壇（w-fanren-human/tainan-market），使用 {HIY}linggen test{NC}（可選：wei／zhen／tian／wind／thunder／ice／dark）或直接 linggen test 隨機測出；亦可於蓬萊仙島・醉仙亭 ask 書中仙 about 靈根，以蓬萊仙氣啟靈。\n';
    return [
      `【靈根】${r.name}（${r.type}系）｜吸納靈氣 ${r.rate} 倍（${r.rate}x）｜純度 ${this.purityOf(p)}%`,
      `  ${r.desc}`,
      '  靈根已定，不可覆蓋；欲重測須另尋機緣。',
    ].join('\n') + '\n';
  },

  /**
   * 測靈根。choice 可傳 id/name（wind／風靈根）；不傳則隨機。
   * opts.force（或第三參數 true）可略過 tainan-market 地點限制（供測試／模擬）。
   * 回傳文字含根名與倍率；已擁有靈根時不覆蓋。
   */
  testRoot(p, choice, opts = {}) {
    const f = this.ensure(p);
    if (!f) return '沒有可測靈根的對象。\n';
    const existing = this.rootOf(p);
    if (existing) {
      return `你已測得【${existing.name}】（${existing.rate} 倍）；靈根已定，不可覆蓋或重測。\n`;
    }
    const force = opts === true || opts?.force === true || opts?.anywhere === true;
    const roomId = p.room?.()?.id || '';
    const testAura = this.auraOf(p);
    // 靈界篇：aura spirit_rich（世家測靈廳等）亦可測靈根；本土凡人檔由此從零覺醒五行或異靈根。
    const auraAllows = testAura === 'xiuzhen_hybrid' || testAura === 'pili_high_martial' || testAura === 'spirit_rich';
    if (!force && roomId !== TAINAN_ROOM && !roomId.endsWith('/tainan-market') && !auraAllows) {
      return `測靈根需前往太南小會坊市・測靈根壇（${TAINAN_ROOM}），或靈界人族外城的世家測靈廳（w-lingjie-mortal/clan-root-hall）；此地感受不到測靈石。\n`;
    }
    let entry = null;
    if (choice != null && choice !== '') {
      entry = resolveRootEntry(choice);
      if (!entry) {
        return `沒有「${choice}」這種靈根。可選：${ROOTS.map((r) => `${r.id}/${r.name}`).join('、')}。\n`;
      }
    } else {
      entry = this.world?.rng?.pick ? this.world.rng.pick(ROOTS) : ROOTS[Math.floor(Math.random() * ROOTS.length)];
    }
    const purity = Math.max(100, Math.min(200, Math.round(Number(opts?.purity) || 100)));
    f.root = { id: entry.id, name: entry.name, rate: entry.rate, type: entry.type, desc: entry.desc, purity };
    f.rootId = entry.id;
    f.linggen = f.root;
    return `你在測靈根壇將手掌按上測靈石，石中五色光華流轉——測得【${entry.name}】（${entry.type}系），吸納靈氣 ${entry.rate} 倍（${entry.rate}x）！\n  ${entry.desc}\n`;
  },

  rootsText() {
    return '【靈根品類】\n' + ROOTS.map((r) => `  ${r.id.padEnd(7)} ${r.name}：${r.rate} 倍｜${r.type}系｜${r.desc}`).join('\n') + '\n';
  },

  // G-12（純靈界）：linggen＝狀態；linggen test 說明 → linggen test yes 抽三枚 → linggen pick N。
  // L20 以前可免費重測一次；之後須耗一枚洗靈丹。
  pureLinggen(p, raw = '') {
    const f = this.ensure(p);
    if (!f) return '沒有可測靈根的對象。\n';
    const [head = '', arg = ''] = String(raw).trim().split(/\s+/);
    const current = this.rootOf(p);
    if (!head || /^(show|status|查看|狀態|状态)$/i.test(head)) return this.rootText(p);
    const yes = /^(yes|確認|确认|確定)$/i.test(arg);
    if (/^(test|測|测|測試|测试)$/i.test(head)) {
      if (current) return `你已覺醒【${current.name}】；要重塑靈根請用 linggen reroll。\n`;
      if (f.rootChoices?.length) return this.rootChoiceText(f);
      if (!yes) return '測靈根將永久決定資質：測靈石映出三枚靈根，任選其一（不能指定結果）。L20 前可免費重測一次。\n確定的話輸入 linggen test yes。\n';
      const denied = this.testRootDenied(p);
      if (denied) return denied;
      f.rootChoices = this.drawRoots(3);
      return this.rootChoiceText(f);
    }
    if (/^(pick|選|选)$/i.test(head)) {
      const id = f.rootChoices?.[Number(arg) - 1];
      if (!id) return f.rootChoices?.length ? this.rootChoiceText(f) : '先輸入 linggen test 測靈根。\n';
      delete f.rootChoices;
      return this.testRoot(p, id, { force: true });
    }
    if (/^(reroll|重測|重测|重塑)$/i.test(head)) {
      if (!current) return '你還沒覺醒靈根，先 linggen test。\n';
      const free = !f.freeRerollUsed && Number(this.world.d.leveling?.levelOf?.(p) || p.level || 1) < 20;
      const pill = (p.inv || []).find((it) => it.protoId === 'common/xiling-dan');
      if (!free && !pill) return '重塑靈根需一枚洗靈丹（萬寶樓與天淵拍賣會有售）。\n';
      if (!yes) return `重塑後原本的【${current.name}】不再保留，${free ? '這是唯一一次免費重測' : '將耗去一枚洗靈丹'}。確定的話輸入 linggen reroll yes。\n`;
      if (free) f.freeRerollUsed = true;
      else pill.moveTo(null);
      f.root = null;
      f.rootId = null;
      f.linggen = null;
      f.rootChoices = this.drawRoots(3);
      return this.rootChoiceText(f);
    }
    return '靈根不能指定。用 linggen 查看、linggen test 測試、linggen reroll 重塑、linggen list 看品類。\n';
  },
  // 測靈根的地點限制（沿用 testRoot 的判定）。
  testRootDenied(p) {
    const roomId = p.room?.()?.id || '';
    const aura = this.auraOf(p);
    if (roomId.endsWith('/tainan-market') || ['xiuzhen_hybrid', 'pili_high_martial', 'spirit_rich'].includes(aura)) return null;
    return `測靈根需前往${link('travel 太南小會坊市', '太南小會坊市', 'cmd')}或靈界的${link('travel 世家測靈廳', '世家測靈廳', 'cmd')}；此地感受不到測靈石。\n`;
  },
  // 抽不重複的靈根；稀有資質權重較低。
  drawRoots(n) {
    const pool = ROOTS.map((r) => ({ id: r.id, weight: r.rate >= 1.8 ? 1 : r.rate >= 1.2 ? 2 : 3 }));
    const out = [];
    while (out.length < n && pool.length) {
      let roll = this.world.rng.random() * pool.reduce((a, b) => a + b.weight, 0);
      const i = pool.findIndex((r) => (roll -= r.weight) < 0);
      out.push(pool.splice(Math.max(0, i), 1)[0].id);
    }
    return out;
  },
  rootChoiceText(f) {
    const rows = f.rootChoices.map((id, i) => {
      const r = resolveRootEntry(id);
      return `  ${i + 1}. ${r.name}（${r.type}系）修煉 ${r.rate} 倍　${link(`linggen pick ${i + 1}`, '［選這個］', 'cmd')}`;
    });
    return `測靈石映出三枚靈根，任選其一（linggen pick 1–3）：\n${rows.join('\n')}\n`;
  },

  // daemon 端 linggen 入口（與 linggen 指令同義，方便直接呼叫／測試）。
  linggen(p, arg, extra) {
    { const __guard = this.systemGuard(p); if (__guard) return __guard; }
    if (extra !== undefined && arg !== undefined) arg = `${arg} ${extra}`;
    const raw = String(arg || '').trim();
    if (this.world?.pureLingjie) return this.pureLinggen(p, raw);
    if (!raw || /^(show|status|查看|狀態|状态)$/i.test(raw)) return this.rootText(p);
    if (/^(list|列表|全部|品類|品类|roots)$/i.test(raw)) return this.rootsText();
    const m = raw.match(/^(?:test|測|测|測試|测试)(?:\s+|$)(.*)$/i);
    if (m) return this.testRoot(p, m[1]?.trim() || undefined);
    return this.testRoot(p, raw);
  },

  // ---------- 掌天瓶 ----------
  syncBottle(p) {
    const f = this.ensure(p);
    if (!f) return 0;
    const b = f.bottle;
    const now = Math.max(0, Math.floor(asNumber(this.world?.pulses, 0)));
    if (!Number.isFinite(b.lastPulse) || b.lastPulse < 0) b.lastPulse = now;
    if (now < b.lastPulse) b.lastPulse = now;
    if (b.liquid > BOTTLE_CAP) b.liquid = BOTTLE_CAP;
    const gained = Math.floor((now - b.lastPulse) / BOTTLE_PERIOD);
    if (gained <= 0) return 0;
    const room = BOTTLE_CAP - b.liquid;
    const add = Math.min(gained, Math.max(0, room));
    if (add > 0) b.liquid += add;
    // 已滿瓶時把 lastPulse 推進到現在，避免溢出後一次補回；
    // 未滿瓶時只推進已兌現的週期，保留餘數。
    if (add < gained || b.liquid >= BOTTLE_CAP) b.lastPulse = now;
    else b.lastPulse += gained * BOTTLE_PERIOD;
    return add;
  },

  bottleText(p) {
    { const __guard = this.systemGuard(p); if (__guard) return __guard; }
    const f = this.ensure(p);
    const gained = this.syncBottle(p);
    const b = f.bottle;
    const now = Math.max(0, Math.floor(asNumber(this.world?.pulses, 0)));
    const rem = Math.max(0, BOTTLE_PERIOD - ((now - b.lastPulse) % BOTTLE_PERIOD || 0));
    const mins = Math.ceil(rem / 240);
    const lines = [
      `【掌天瓶】綠液 ${b.liquid}/${BOTTLE_CAP} 滴（每 ${BOTTLE_PERIOD} pulse 約 1 分鐘凝 1 滴；下一滴約 ${mins} 分鐘後）`,
      `  背包靈草：未催熟 ${this.countItem(p, 'lingcao')} 株｜百年 ${this.countItem(p, 'lingcao-100')} 株｜千年 ${this.countItem(p, 'lingcao-1000')} 株`,
      '  用法：bottle drip 100（默認，消耗 1 滴綠液＋1 株未催熟靈草→百年靈草）；bottle drip 1000（→千年靈草）；再用 alchemy 煉丹。',
    ];
    if (gained > 0) lines.push(`  瓶口自行凝出 ${gained} 滴新綠液。`);
    return lines.join('\n') + '\n';
  },

  bottleDrip(p, years) {
    { const __guard = this.systemGuard(p); if (__guard) return __guard; }
    const f = this.ensure(p);
    this.syncBottle(p);
    const yraw = String(years ?? '').trim();
    let y = Number(yraw);
    if (y !== 100 && y !== 1000 && y !== 10000) {
      if (/萬|10000/.test(yraw)) y = 10000;
      else if (/千|1000/.test(yraw)) y = 1000;
      else if (/百|100|靈草|灵草|lingcao/i.test(yraw) || !yraw) y = 100;
      else return '可催熟 100、1000 或 10000 年：bottle drip 100／1000／10000。\n';
    }
    const cost = y === 10000 ? 3 : 1;
    if (f.bottle.liquid < cost) return `掌天瓶綠液不足（需要 ${cost} 滴，目前 ${f.bottle.liquid} 滴）；約每分鐘凝聚 1 滴。\n`;
    // 任何年份低於目標的靈草都能催熟，先用年份最低的。
    const herb = (p.inv || []).filter((it) => { const age = herbYears(it); return age > 0 && age < y; })
      .sort((a, b) => herbYears(a) - herbYears(b))[0];
    if (!herb) return `背包中沒有可催熟到 ${y} 年的靈草；藥園、藥田可以 gather 採藥。\n`;
    const from = herb.name;
    f.bottle.liquid -= cost;
    herb.moveTo(null);
    const out = this.grantItem(p, `lingcao-${y}`, 1);
    return `你將掌天瓶綠液滴在${from}上，靈草以肉眼可見的速度舒展、拔高，轉眼化為${out[0]?.name || `${y} 年靈草`}！\n`;
  },

  // daemon 端 bottle 入口（與 bottle 指令同義）。
  bottle(p, arg, extra) {
    if (extra !== undefined && arg !== undefined) arg = `${arg} ${extra}`;
    const raw = String(arg || '').trim();
    if (!raw || /^(status|狀態|状态|show|查看|瓶)$/i.test(raw)) return this.bottleText(p);
    if (/^(collect|凝液|凝聚|sync|補充)$/i.test(raw)) {
      const n = this.syncBottle(p);
      return n > 0 ? `掌天瓶凝聚了 ${n} 滴新綠液。\n${this.bottleText(p)}` : this.bottleText(p);
    }
    const m = raw.match(/^(?:drip|催熟|滴)(?:\s+(.*))?$/i) || raw.match(/^(\d+)$/);
    if (m) return this.bottleDrip(p, (m[1] || '').trim() || 100);
    return '用法：bottle（查看）｜bottle drip 100（百年靈草）｜bottle drip 1000（千年靈草）｜bottle drip 靈草（自動催熟百年）｜bottle drip 千年。\n';
  },

  // ---------- 煉丹／服丹 ----------
  recipeText(p) {
    const f = this.ensure(p);
    this.syncBottle(p);
    const lines = [
      '【煉丹】丹方（alchemy <丹名> 煉製；alchemy use <丹名> 服用）：',
      `  掌天瓶綠液：${f.bottle.liquid} 滴｜未催熟靈草：${this.countItem(p, 'lingcao')}｜百年靈草：${this.countItem(p, 'lingcao-100')}｜千年靈草：${this.countItem(p, 'lingcao-1000')}`,
    ];
    for (const r of RECIPES) {
      const mats = r.materials.map((m) => `${this.itemName(m.key)}×${m.count}（持有 ${this.materialCount(p, m.key)}）`).join(' ＋ ');
      lines.push(`  ${r.id}（${r.name}）：${mats}；服用約可增修為 ${r.exp}。`);
    }
    lines.push('  目前持有丹藥：' + (Object.keys(PILL_EXP).map((id) => `${shortKey(id)}×${this.countItem(p, shortKey(id))}`).join('、') || '無'));
    return lines.join('\n') + '\n';
  },

  itemName(key) {
    const short = shortKey(key);
    const proto = this.world?.protos?.get(`${FANREN_ZONE}/${short}`) || this.world?.protos?.get(key);
    if (proto?.name) return proto.name;
    return FALLBACK_ITEMS[short]?.name || short;
  },

  consumePill(p, arg) {
    const r = resolveRecipe(arg);
    if (!r) return `沒有這種丹藥：${arg || '（未指定）'}。可選：${RECIPES.map((x) => `${x.id}/${x.name}`).join('、')}。\n`;
    const it = this.findItemInInv(p, r.id);
    if (!it) return `背包中沒有${r.name}（${r.id}）；可先 alchemy ${r.id} 煉製。\n`;
    const blocked = this.world?.d?.leveling?.pillBlock?.(p, r.id);
    if (blocked) return `${blocked}\n`;
    if (!p.pillConfirmed && this.world?.d?.cultivate?.isLastBreakthroughPill?.(p, it)) {
      return `${r.name}是你下一關破境要用的丹藥，身上只剩這一顆。確定要當修為丹服下，請輸入 eat ${r.name} yes。\n`;
    }
    it.moveTo(null);
    let bonus = PILL_EXP[`${FANREN_ZONE}/${r.id}`] || r.exp || 0;
    // 靈界本土凡人檔靈氣加速亦作用於丹藥修為（其他出身 1）。
    try { bonus = Math.round(bonus * (this.world?.d?.lingjie?.expMultiplier?.(p) || 1)); } catch (err) { swallow('fanren.consumePill', err); /* 選配 */ }
    p.exp = (Number(p.exp) || 0) + bonus;
    try { this.world?.d?.leveling?.onPill?.(p, r.id); } catch (err) { swallow('fanren.consumePill', err); /* 境界百分比推進為選配 */ }
    return `你服下${r.name}，藥力化開、經脈溫潤——修為 +${bonus}。\n`;
  },

  alchemy(p, arg) {
    { const __guard = this.systemGuard(p); if (__guard) return __guard; }
    const f = this.ensure(p);
    this.syncBottle(p);
    let raw = String(arg || '').trim();
    if (!raw || /^(list|列表|recipes|丹方|help|說明)$/i.test(raw)) return this.recipeText(p);
    if (/^(use|服用|eat|服|服下)(?:\s+|$)/i.test(raw)) {
      return this.consumePill(p, raw.replace(/^(use|服用|eat|服下|服)\s*/i, '').trim());
    }
    raw = raw.replace(/^(煉製|炼製|煉丹|炼丹|煉|炼|製作|制作|alchemy)\s*/i, '').trim();
    const parts = raw.split(/\s+/);
    const name = parts[0];
    const count = Math.max(1, Math.min(99, Math.floor(asNumber(parts[1], 1))));
    const r = resolveRecipe(name);
    if (!r) return `沒有「${name}」的丹方。可用：${RECIPES.map((x) => `${x.id}/${x.name}`).join('、')}；或輸入 alchemy 查看丹方與材料。\n`;
    const lacks = [];
    for (const m of r.materials) {
      const need = m.count * count;
      const have = this.materialCount(p, m.key);
      if (have < need) lacks.push(`${this.itemName(m.key)} 需 ${need}、持有 ${have}`);
    }
    if (lacks.length) return `煉製${r.name}×${count}材料不足：${lacks.join('；')}。\n`;
    for (const m of r.materials) this.consumeMaterial(p, m.key, m.count * count);
    const out = this.grantItem(p, r.id, count);
    return `你以丹爐運轉靈火，${r.materials.map((m) => `${this.itemName(m.key)}×${m.count * count}`).join('、')} 逐一化開，藥香盈室——煉成${r.name}×${count}！（${out.length} 顆入手）\n`;
  },

  // ---------- 化身／傀儡 5 槽（每回合隨機 3 槽出擊）----------
  deployText(p) {
    const f = this.ensure(p);
    const units = this.unitChoices(p);
    const lines = [
      '【化身／傀儡部署】deploy <1|2|3|4|5> <傀儡>（或 deploy <傀儡> <1|2|3|4|5>）；recall <1|2|3|4|5|all> 收回。',
      '  模式：avatar mode <攻伐|替劫>（或 deploy mode <攻伐|替劫>，預設攻伐）；avatar 查看 5 槽與模式。',
      '  可部署傀儡：' + units.map((u) => `${u.name}（${u.id}，HP ${u.maxHp}${u.minLevel ? `，L${u.minLevel}+` : ''}）`).join('、'),
      '  同一傀儡嚴格唯一：同一 unit 不可同時佔兩槽；五子同心魔為操縱類實體，以魔匣／魔幡或《煉魔圖譜》祭煉解鎖，只佔一槽，於回合中自動施展五魔合擊。',
    ];
    const s = f.slots.map((x, i) => `  第 ${i + 1} 槽：${x ? `${x.name} HP ${x.hp}/${x.maxHp}` : '（空）'}`).join('\n');
    return lines.join('\n') + '\n' + s + '\n';
  },

  slotsText(p) {
    const f = this.ensure(p);
    const lines = ['【化身槽】五槽獨立血量（每回合隨機 3 槽出擊）（不壓縮戰陣，資料／槽位呈現）：'];
    f.slots.forEach((s, i) => {
      if (!s) { lines.push(`  第 ${i + 1} 槽：空 — 可用 deploy ${i + 1} <傀儡> 部署。`); return; }
      const pct = Math.round((s.hp / s.maxHp) * 100);
      const bars = Math.max(0, Math.round(pct / 10));
      lines.push(`  第 ${i + 1} 槽：${s.name}（${s.unit}）｜HP ${s.hp}/${s.maxHp}（${pct}%）[${'■'.repeat(bars)}${'□'.repeat(10 - bars)}]`);
    });
    lines.push('  ' + this.puppetPassiveHint(p));
    return lines.join('\n') + '\n';
  },

  // daemon 端 slots 入口；亦接受 slots recall <1|2|3|4|5|all>。
  slots(p, arg) {
    { const __guard = this.systemGuard(p); if (__guard) return __guard; }
    const raw = String(arg || '').trim();
    const m = raw.match(/^(?:recall|召回|收回|卸下)(?:\s+|$)(.*)$/i);
    if (m) return this.recall(p, m[1] || '');
    return this.slotsText(p);
  },

  puppetPassiveHint(p) {
    const ps = this.passive(p);
    return ps.puppet > 0 ? `大衍神君神念碎片：五槽傀儡攻防 +${ps.puppet}%。` : '神識海可寄宿大衍神君神念碎片，令五槽傀儡攻防 +15%。';
  },

  // v2.5：五子同心魔＝「操縱類實體道具」，不是法術技能。魔匣／魔幡是實體媒介，
  // 《五子同心魔》煉魔圖譜是祭煉／解鎖圖譜；持有任一即可完成祭煉（既有魂契可先行 deploy）。
  wuziControl(p) {
    const keys = [
      ['tome', 'wuzi-tongxinmo-manual', '五子煉魔圖譜'],
      ['mohe', 'wuzi-mohe', '五子魔匣'],
      ['mofan', 'wuzi-mofan', '五子魔幡'],
    ];
    const held = [];
    const out = { tome: false, mohe: false, mofan: false, held, any: false, unlocked: false };
    for (const [key, id, label] of keys) {
      if (this.findItemInInv(p, id)) { out[key] = true; held.push(label); }
    }
    out.any = held.length > 0;
    out.unlocked = out.any;
    return out;
  },

  wuziDeployed(p) {
    const f = this.ensure(p);
    const index = (f.slots || []).findIndex((s) => s?.unit === 'wuzi-tongxinmo');
    return index >= 0 ? { index, slot: f.slots[index], mode: f.avatarMode || '攻伐' } : null;
  },

  wuziName(p) {
    return this.world?.d?.flame?.wuziDisplayName?.(p) || (p?.wuziColdNourished ? '五色冰焰・五子同心魔' : p?.wuziUpgraded ? '五色寒焰・五子同心魔' : '五子同心魔');
  },

  // 由 combat.round 呼叫：實體自己行動，不經角色技能表或角色武器；五魔同心合擊一名目標。
  wuziAuto(p, target, combat) {
    const w = this.world;
    const dep = this.wuziDeployed(p);
    if (!dep) return null;
    const { index, slot, mode } = dep;
    const wzName = this.wuziName(p);
    if (!target || target.dead || target.unconscious > 0 || target.room() !== p.room()) return null;
    if ((slot.hp || 0) <= 0) {
      return { skip: true, msg: `{CYN}【化身】${wzName}魔元耗盡，暫伏於魔匣中溫養。{NOR}` };
    }
    const S = w.d.skills;
    const ctrl = this.wuziControl(p);
    const power = Math.max(1, Number(S.power(p)) || 1);
    let base = Math.max(180, Math.round((slot.maxHp || 5200) * 0.16 + power * 1.5));
    if (ctrl.mohe) base = Math.round(base * 1.08);
    if (ctrl.mofan) base = Math.round(base * 1.05);
    if (ctrl.tome) base = Math.round(base * 1.05);
    if (mode === '替劫') base = Math.round(base * 0.7);
    const wuziFlameMult = Number(this.world?.d?.flame?.wuziMult?.(p)) || 1;
    const upgraded = wuziFlameMult > 1 || !!p.wuziUpgraded;
    const nourished = !!p.wuziColdNourished;
    if (wuziFlameMult !== 1) base = Math.round(base * wuziFlameMult);
    const mitigated = combat && typeof combat.mitigate === 'function' ? combat.mitigate(base, target) : base;
    const dmg = Math.max(1, Math.round(mitigated));
    const modeText = mode === '替劫' ? '替劫・護主反擊' : '攻伐';
    const itemText = ctrl.held.length ? `（${ctrl.held.join('／')}）` : '';

    const coldPool = [
      { name: '乾藍冰焰', color: '{HIC}', act: '張口噴出藍白乾藍冰焰，極寒凍裂護罡' },
      { name: '風離冰焰', color: '{HIG}', act: '捲起青色風離冰焰，寒風刃火齊襲' },
      { name: '黑水冰焰', color: '{HIB}', act: '湧出墨黑黑水冰焰，蝕骨破盾' },
      { name: '玄玉寒焰', color: '{HIW}', act: '凝出玉白玄玉寒焰，萬年寒晶貫脈鎖身' },
      { name: '陰煞寒焰', color: '{HIM}', act: '釋放幽紫陰煞寒焰，鬼嘯凍魂侵識' },
      { name: '五色寒焰魔陣', color: '{HIY}', act: '各催一色寒焰交織成陣，五焰合流' },
      ...(nourished ? [
        { name: '蠻荒極寒冰焰', color: '{HIC}', act: '引動蠻荒天地奇寒化作五色冰焰席捲四方' },
        { name: '五色冰焰凍界', color: '{HIW}', act: '五子魔催動奇寒五色冰焰凝成萬丈冰界震懾強敵' },
      ] : []),
    ];
    const basePool = [
      { name: '五魔合體', color: '{HIM}', act: '五魔同心合體化作魔影，五爪合一猛撲' },
      { name: '陰寒魔爪', color: '{HIM}', act: '齊出黑氣魔爪，陰寒煞勁撕裂護罩' },
      { name: '五童魔嘯', color: '{HIM}', act: '五童齊發刺耳魔嘯，煞音震懾心神' },
      ...((ctrl.mohe || ctrl.mofan) ? [{ name: '魔幡困敵', color: '{HIM}', act: '催動魔幡魔氣封鎖退路，合圍重擊' }] : []),
    ];
    const pool = upgraded ? coldPool : basePool;
    const picked = w.rng?.pick ? w.rng.pick(pool) : pool[0];
    const effLv = this.puppetLevelFor(p);
    const upgradeTag = nourished ? '・蠻荒奇寒' : upgraded ? '・五色寒焰' : '';
    const extraNote = nourished ? '（五色冰焰・蠻荒奇寒滋養：傷害 +90%）' : wuziFlameMult > 1 ? '（五色寒焰：傷害 +50%）' : '';

    return {
      dmg, mode, index, slot, skill: picked.name,
      msg: `${picked.color}【化身】${wzName}{NOR}（第 ${index + 1} 槽・L${effLv}${upgradeTag}）自行踏出魔光${itemText}，以【${modeText}】之勢施展「${picked.name}」，${picked.act}，直擊「${target.name}」，造成 {HIR}${dmg}{NOR} 點傷害！${extraNote}`,
    };
  },

  // 替劫模式：由五子同心魔替主人承受部分傷害，扣減實體獨立 HP（不影響玩家氣血）。
  wuziIntercept(p, incoming) {
    const f = this.ensure(p);
    if ((f.avatarMode || '攻伐') !== '替劫') return 0;
    const dep = this.wuziDeployed(p);
    if (!dep || (dep.slot.hp || 0) <= 0) return 0;
    const dmg = Math.max(0, Math.round(Number(incoming) || 0));
    if (dmg <= 0) return 0;
    const want = Math.max(1, Math.min(dep.slot.hp, Math.round(dmg * 0.35)));
    dep.slot.hp -= want;
    return want;
  },

  // v136 掌門「身外化身」：生命縮放、名冊回寫、協戰出招與替劫承傷。
  avatarScaledMaxHp(p, avOrSlot, effLv = null, equip = null) {
    const L = Math.max(1, Math.round(Number(effLv) || Number(avOrSlot?.level) || Number(avOrSlot?.baseLevel) || this.levelOf(p) || 1));
    const base = Math.max(1000, L * 20);
    const g = this.puppetGearBonus({ equip: equip || avOrSlot?.equip || {} });
    return Math.max(1, base + (g.hp || 0) + (g.ac || 0) * 18);
  },

  _syncAvatarSlot(p, slot) {
    if (!p?.fanren || !slot || slot.kind !== 'avatar' || !slot.protoId) return;
    p.fanren.avatars ||= {};
    const prev = p.fanren.avatars[slot.protoId];
    p.fanren.avatars[slot.protoId] = {
      ...(prev || {}),
      protoId: slot.protoId,
      name: slot.name || prev?.name || slot.protoId,
      homeRoom: slot.homeRoom ?? prev?.homeRoom ?? null,
      family: slot.family ?? prev?.family ?? null,
      isBeast: !!(slot.isBeast || prev?.isBeast),
      skills: { ...(prev?.skills || {}), ...(slot.skills || {}) },
      baseLevel: Number(slot.baseLevel ?? prev?.baseLevel ?? slot.level) || 1,
      hp: Math.max(0, Number(slot.hp) || 0),
      maxHp: Math.max(1, Number(slot.maxHp) || 1000),
      equip: slot.equip && typeof slot.equip === 'object' ? { ...slot.equip } : {},
    };
  },

  // v154：芝仙（九曲靈參化身）操縱修煉加成：擁有且啟修 +25%，同時部署隨行 +35%。
  zhixianCultivateBonus(p) {
    const f = p?.fanren;
    const av = f?.avatars?.zhixian;
    if (!av || av.cultivating === false) return 0;
    const deployed = Array.isArray(f.slots) && f.slots.some((s) => s && s.kind === 'avatar' && s.protoId === 'zhixian' && (s.hp || 0) > 0);
    return deployed ? 0.35 : 0.25;
  },

  avatarAuto(p, target, combat) {
    const f = this.ensure(p);
    if (!target || target.dead || target.unconscious > 0 || target.room() !== p.room()) return [];
    const mode = f.avatarMode || '攻伐';
    const out = [];
    for (let i = 0; i < (f.slots || []).length; i++) {
      const s = f.slots[i];
      if (!s || s.kind !== 'avatar' || !s.protoId) continue;
      if ((s.hp || 0) <= 0) {
        out.push({ skip: true, protoId: s.protoId, msg: `{CYN}【化身】${s.name}真元耗盡，暫退回神識海溫養。{NOR}` });
        continue;
      }
      const effLv = this.puppetLevelFor(p);
      const BASIC_SKILLS = new Set(['force', 'dodge', 'parry', 'unarmed', 'sword', 'blade', 'staff', 'whip', 'spells', 'literate']);
      const proto = this.world?.protos?.get?.(s.protoId) || null;
      const protoSkills = proto?.skills || {};
      const mergedSkills = { ...protoSkills, ...(s.skills || {}) };
      const allEntries = Object.entries(mergedSkills).filter(([, v]) => Number(v) > 0);
      const specialEntries = allEntries.filter(([k]) => !BASIC_SKILLS.has(k));
      const pool = (specialEntries.length ? specialEntries : allEntries).sort((a, b) => Number(b[1]) - Number(a[1])).slice(0, 3);
      const chosen = pool.length ? (this.world?.rng?.pick ? this.world.rng.pick(pool) : pool[0]) : null;
      const topSkillLv = chosen ? Math.min(effLv, Number(chosen[1]) || effLv) : effLv;
      const g = this.puppetGearBonus(s);
      let base = Math.max(80, Math.round(effLv * 2.2 + topSkillLv * 1.1 + g.dmg * 1.6));
      if (g.dmgPct > 0) base = Math.round(base * (1 + Math.min(0.6, g.dmgPct / 100)));
      if (mode === '替劫') base = Math.round(base * 0.7);
      const mitigated = combat && typeof combat.mitigate === 'function' ? combat.mitigate(base, target) : base;
      const dmg = Math.max(1, Math.round(mitigated));
      let skillName = '護身法術';
      let cat = 'spells';
      let extraNote = '';
      if (s.protoId === 'zhixian') {
        const zMoves = ['九曲木靈光', '參王生機訣', '青木靈藤陣'];
        skillName = this.world?.rng?.pick ? this.world.rng.pick(zMoves) : zMoves[0];
        const healAmt = Math.max(10, Math.round((Number(p.maxHp) || 100) * 0.03));
        p.hp = Math.min(Number(p.maxHp) || p.hp + healAmt, (Number(p.hp) || 0) + healAmt);
        extraNote = `，並以生機反哺主人氣血 +${healAmt}`;
      } else if (!specialEntries.length && Array.isArray(proto?.abilities) && proto.abilities.length) {
        const ab = this.world?.rng?.pick ? this.world.rng.pick(proto.abilities) : proto.abilities[0];
        skillName = ab?.name || '妖獸本命神通';
      } else {
        const skDef = chosen ? this.world?.d?.skills?.def?.(chosen[0]) : null;
        const artName = chosen ? (this.world?.d?.skills?.name?.(chosen[0]) || chosen[0]) : '護身法術';
        const perfList = Object.values(skDef?.performs || {}).map((pf) => pf?.name).filter(Boolean);
        const perfName = perfList.length ? (this.world?.rng?.pick ? this.world.rng.pick(perfList) : perfList[0]) : '';
        skillName = perfName ? `${artName}・${perfName}` : artName;
        cat = skDef?.cats?.[0] || 'spells';
      }
      out.push({
        protoId: s.protoId,
        name: s.name,
        slot: i + 1,
        cat,
        skill: skillName,
        dmg,
        msg: `{HIC}【化身】${s.name}{NOR}（第 ${i + 1} 槽・L${effLv}）運轉「${skillName}」，化出靈光直擊「${target.name}」，造成 {HIR}${dmg}{NOR} 點傷害${extraNote}！`,
      });
    }
    return out;
  },

  avatarIntercept(p, incoming) {
    const f = this.ensure(p);
    if ((f.avatarMode || '攻伐') !== '替劫') return null;
    const dmg = Math.max(0, Math.round(Number(incoming) || 0));
    if (dmg <= 0) return null;
    for (const s of (f.slots || [])) {
      if (!s || s.kind !== 'avatar' || (s.hp || 0) <= 0) continue;
      const want = Math.max(1, Math.min(s.hp, Math.round(dmg * 0.25)));
      s.hp -= want;
      this._syncAvatarSlot(p, s);
      return { name: s.name, protoId: s.protoId, absorbed: want };
    }
    return null;
  },

  puppetAuto(p, target, combat) {
    const f = this.ensure(p);
    if (!f || !target || target.dead || target.unconscious > 0 || target.room() !== p.room()) return [];
    const mode = f.avatarMode || '攻伐';
    const formation = this.puppetFormation(p);
    const SPECS = {
      'tiansha-moshi': { moves: ['天煞魔拳', '古魔煞氣'], mult: 1.15, cat: 'unarmed' },
      tiandushi: { moves: ['天都屍火', '陰屍利爪'], mult: 1.15, cat: 'spells' },
      'dayan-gukui': { moves: ['古傀重擊', '機關飛刃'], mult: 0.95, cat: 'unarmed' },
      'yinguang-kuilei': { moves: ['銀罡重拳', '銀芒破罡'], mult: 1.20, cat: 'unarmed' },
      guiling: { moves: ['玄岩龜甲撞', '玄黃厚土壓', '山岳鎮靈壁'], mult: 1.05, cat: 'unarmed' },
      yuanhou: { moves: ['雷火弓', '金雷竹箭', '魔髓飛刀'], mult: 1.25, cat: 'spells' },
      mojing: formation === '盾牆'
        ? { moves: ['魔晶震盾'], mult: 0.85, cat: 'unarmed' }
        : { moves: ['魔晶重斬'], mult: 1.30, cat: 'unarmed' },
      'mohua-xiuluo': { moves: ['修羅魔斬', '修羅煞爪'], mult: 1.35, cat: 'blade' },
      zixue: { moves: ['紫血符爆', '血煞符陣'], mult: 1.40, cat: 'spells' },
      xiedaoren: { moves: ['金色電弧', '金蟹巨鉗'], mult: 1.65, cat: 'spells' },
      shuangwugong: { moves: ['六翼寒煞斬', '極冰法則封域'], mult: 1.65, cat: 'spells' },
      'jinxian-puppet': { moves: ['金仙破空拳', '聖傀震盪'], mult: 1.55, cat: 'unarmed' },
      moguang: { moves: ['天魔攝魂音', '九幽煞雷'], mult: 1.80, cat: 'spells' },
      shikoingjie: { moves: ['玄天金雷破', '聖魔裂空印'], mult: 1.95, cat: 'spells' },
      shikongjie: { moves: ['玄天金雷破', '聖魔裂空印'], mult: 1.95, cat: 'spells' },
      // v157 天雲十三族 3 具原著傀儡
      'wawa-kuilei': { moves: ['白蛇冰絲斬', '水璃冰瀾波', '通靈化影閃'], mult: 1.48, cat: 'spells' },
      'wangu-qianji': { moves: ['千機連弩陣', '萬古玄罡砲', '機關裂陣衝'], mult: 1.56, cat: 'unarmed' },
      'xuanjing-zhenkui': { moves: ['萬棱折光破', '玄晶禁靈鎖', '石繭重壁震'], mult: 1.52, cat: 'spells' },
    };
    const out = [];
    for (let i = 0; i < (f.slots || []).length; i++) {
      const s = f.slots[i];
      if (!s || s.kind === 'avatar') continue;
      const uid = s.unit || s.id;
      if (!uid || uid === 'wuzi-tongxinmo' || uid === 'quhun') continue;
      if ((s.hp || 0) <= 0) {
        out.push({ skip: true, unit: uid, msg: `{CYN}【傀儡】${s.name || uid}靈力耗盡，暫伏一旁休整。{NOR}` });
        continue;
      }
      const u = resolveUnitEntry(uid);
      const spec = SPECS[uid] || { moves: ['傀儡重擊'], mult: 1.0, cat: 'unarmed' };
      const turn = ((Number(p._puppetTurnIdx) || 0) + 1) >>> 0;
      p._puppetTurnIdx = turn;
      const move = spec.moves[(turn - 1) % spec.moves.length];
      const effLv = this.puppetLevelFor(p);
      const g = this.puppetGearBonus(s);
      let base = Math.max(70, Math.round((effLv * 1.6 + (g.dmg || 0) * 1.4) * spec.mult));
      if (g.dmgPct > 0) base = Math.round(base * (1 + Math.min(0.5, g.dmgPct / 100)));
      if (mode === '替劫') base = Math.round(base * 0.7);
      const mitigated = combat && typeof combat.mitigate === 'function' ? combat.mitigate(base, target) : base;
      const dmg = Math.max(1, Math.round(mitigated));
      const nm = s.name || u?.name || uid;
      out.push({
        unit: uid,
        name: nm,
        slot: i + 1,
        cat: spec.cat,
        skill: move,
        dmg,
        msg: `{HIY}【傀儡】${nm}{NOR}（第 ${i + 1} 槽・L${effLv}）催動「${move}」攻向「${target.name}」，造成 {HIR}${dmg}{NOR} 點傷害！`,
      });
    }
    return out;
  },

  // v118：全階段傀儡譜系戰鬥掛鉤（魔晶傀儡攻防陣型／紫血傀儡反傷／元後傀儡）。
  deployedUnitIds(p) {
    const f = this.ensure(p);
    return f.slots.filter(Boolean).map((s) => s.unit || s.id);
  },

  puppetFormation(p) {
    const f = this.ensure(p);
    return f.puppetFormation === '盾牆' ? '盾牆' : '重斬';
  },

  setPuppetFormation(p, arg = '') {
    const f = this.ensure(p);
    const raw = String(arg || '').trim();
    const want = /盾牆|盾墙|防禦|防御|防守|def/i.test(raw) ? '盾牆' : /重斬|重斩|攻擊|攻击|攻伐|atk/i.test(raw) ? '重斬' : null;
    if (!want) return `用法：lingjie abyss formation <重斬|盾牆>（魔晶傀儡攻防陣型）。目前：${this.puppetFormation(p)}。\n`;
    if (!this.deployedUnitIds(p).includes('mojing')) return '尚未部署魔晶傀儡（deploy <槽> 魔晶傀儡，需 L987+）；陣型稍後再切換。\n';
    f.puppetFormation = want;
    return want === '重斬'
      ? '魔晶傀儡切換【魔晶重斬】陣型：攻勢全開，出戰傷害 +10%。\n'
      : '魔晶傀儡切換【魔晶盾牆】陣型：魔晶盾陣展開，所受傷害 -12%。\n';
  },

  puppetScaledMaxHp(p, u, effLv, equip = null) {
    if (!u) return 800;
    const L = Math.max(1, Math.round(Number(effLv) || this.levelOf(p) || 1));
    let base;
    if (u.id === 'quhun') {
      const qh = this.world?.d?.renjie?.quhunInfo?.(p);
      base = qh?.maxHp || Math.round(680 + L * 12);
    } else {
      // 基礎數值隨 effectiveLevel 等比縮放，並乘上傀儡等階倍率。
      const stageMult = 1 + Math.min(1.0, (Number(u.minLevel) || 0) / 2500);
      const scaled = Math.round((u.maxHp * 0.45 + L * 14) * stageMult);
      base = Math.max(u.maxHp || 4000, scaled);
    }
    const g = this.puppetGearBonus({ equip });
    return Math.max(1, base + (g.hp || 0) + (g.ac || 0) * 18);
  },

  puppetGearBonus(slot) {
    const out = { dmg: 0, dmgPct: 0, ac: 0, hp: 0, ward: 0, count: 0 };
    const eq = slot?.equip;
    if (!eq || typeof eq !== 'object') return out;
    const I = this.world?.d?.items;
    for (const data of Object.values(eq)) {
      if (!data) continue;
      out.count++;
      const it = I?.fromJSON ? I.fromJSON(data) : data;
      if (!it) continue;
      if (it.weapon) out.dmg += I?.weaponDamage ? I.weaponDamage(it) : (Number(it.weapon.damage) || 0);
      if (it.armor) out.ac += I?.armorAc ? I.armorAc(it) : (Number(it.armor.ac) || 0);
      if (it.mods?.dmgPct) out.dmgPct += Number(it.mods.dmgPct) || 0;
      if (it.mods?.hp) out.hp += Number(it.mods.hp) || 0;
      if (it.mods?.ward) out.ward += Number(it.mods.ward) || 0;
    }
    return out;
  },

  _resolvePuppetSlot(p, ref) {
    const f = this.ensure(p);
    const raw = String(ref || '').trim();
    if (/^[1-5]$/.test(raw)) {
      const idx = Number(raw) - 1;
      return f.slots[idx] ? { f, idx, slot: f.slots[idx] } : null;
    }
    const u = resolveUnitEntry(raw);
    const low = raw.toLowerCase();
    const idx = f.slots.findIndex((s) => s && (
      (u && s.unit === u.id) ||
      s.unit === low ||
      s.id === low ||
      String(s.protoId || '').toLowerCase() === low ||
      s.name === raw ||
      `【化身】${s.name}` === raw ||
      (s.name || '').includes(raw)
    ));
    return idx >= 0 ? { f, idx, slot: f.slots[idx] } : null;
  },

  _returnSlotEquip(p, slot) {
    const returned = [];
    if (!slot?.equip || typeof slot.equip !== 'object') return returned;
    const I = this.world?.d?.items;
    for (const [part, data] of Object.entries(slot.equip)) {
      if (!data) continue;
      const it = I?.fromJSON ? I.fromJSON(data) : null;
      if (it) { it.equipped = null; it.moveTo?.(p); returned.push(it.name); }
      delete slot.equip[part];
    }
    return returned;
  },

  equipPuppet(p, slotRef, itemRef) {
    const f = this.ensure(p);
    const target = this._resolvePuppetSlot(p, slotRef);
    if (!target) return { ok: false, error: `找不到已部署的傀儡或化身「${slotRef}」；先 deploy 部署至第 1–5 槽。` };
    const { idx, slot } = target;
    const rawItem = String(itemRef || '').trim();
    let it = null;
    if (rawItem.startsWith('@')) {
      const uid = Number(rawItem.slice(1));
      it = (p.inv || []).find((x) => x && x.uid === uid && (x.weapon || x.armor)) || null;
    } else {
      const low = rawItem.toLowerCase();
      it = (p.inv || []).find((x) => x && (x.weapon || x.armor) && !x.equipped && (x.name === rawItem || (x.ids || []).some((k) => String(k).toLowerCase() === low) || (x.protoId || '').toLowerCase() === low || (x.protoId || '').toLowerCase().endsWith('/' + low)))
        || (p.inv || []).find((x) => x && (x.weapon || x.armor) && !x.equipped && (x.name || '').includes(rawItem))
        || null;
    }
    if (!it) return { ok: false, error: `背包中找不到可裝備的「${itemRef}」（須先卸下玩家自身穿戴）。` };
    if (it.equipped) return { ok: false, error: `請先卸下${it.name}再交給傀儡。` };
    const equipSlot = it.weapon ? 'weapon' : (it.armor?.slot || null);
    const allowed = ['weapon', 'body', 'head', 'feet', 'hands', 'accessory'];
    if (!equipSlot || !allowed.includes(equipSlot)) return { ok: false, error: `${it.name}不是可給傀儡穿戴的武器或防具。` };
    const I = this.world?.d?.items;
    const effLv = slot.level || this.levelOf(p) || 1;
    if (I && !I.meetsReq(it, effLv)) {
      return { ok: false, error: `境界不足（${I.reqLabel(it)}；${slot.name}目前 L${effLv}），${it.name}已留在背包中。` };
    }
    slot.equip ||= {};
    let returned = null;
    if (slot.equip[equipSlot]) {
      const old = I?.fromJSON ? I.fromJSON(slot.equip[equipSlot]) : null;
      if (old) { old.equipped = null; old.moveTo?.(p); returned = old.name; }
    }
    const snap = it.toJSON ? it.toJSON() : { p: it.protoId, name: it.name };
    if (!snap.name) snap.name = it.name;
    snap.equipped = null;
    it.moveTo?.(null);
    slot.equip[equipSlot] = snap;
    const isAv = slot.kind === 'avatar';
    const u = isAv ? null : resolveUnitEntry(slot.unit || slot.id);
    const oldMax = slot.maxHp || 1;
    slot.maxHp = isAv ? this.avatarScaledMaxHp(p, slot, effLv, slot.equip) : this.puppetScaledMaxHp(p, u, effLv, slot.equip);
    slot.hp = Math.min(slot.maxHp, Math.round((slot.hp / oldMax) * slot.maxHp));
    if (isAv) this._syncAvatarSlot(p, slot);
    this.syncPuppetEntities(p);
    this.world?.d?.ui?.push?.(p, 'puppet');
    this.world?.d?.ui?.push?.(p, 'inv');
    const slotLabel = ({ weapon: '武器', body: '身甲', head: '頭冠', feet: '靴履', hands: '護手', accessory: '飾品' })[equipSlot] || equipSlot;
    return { ok: true, slot: idx + 1, part: equipSlot, item: it.name, returned, msg: `已為第 ${idx + 1} 槽${isAv ? `【化身】${slot.name}` : `【${slot.name}】`}裝備【${slotLabel}】${it.name}${returned ? `（原${returned}已退回背包）` : ''}；目前 HP ${slot.hp}/${slot.maxHp}。` };
  },

  unequipPuppet(p, slotRef, partRef) {
    const target = this._resolvePuppetSlot(p, slotRef);
    if (!target) return { ok: false, error: `找不到已部署的傀儡或化身「${slotRef}」。` };
    const { idx, slot } = target;
    slot.equip ||= {};
    const isAv = slot.kind === 'avatar';
    const raw = String(partRef || '').trim().toLowerCase();
    if (/^(all|全部)$/.test(raw)) {
      const names = this._returnSlotEquip(p, slot);
      const u = isAv ? null : resolveUnitEntry(slot.unit || slot.id);
      const effLv = this.puppetLevelFor(p);
      slot.maxHp = isAv ? this.avatarScaledMaxHp(p, slot, effLv, slot.equip) : this.puppetScaledMaxHp(p, u, effLv, slot.equip);
      slot.hp = Math.min(slot.hp, slot.maxHp);
      if (isAv) this._syncAvatarSlot(p, slot);
      this.syncPuppetEntities(p);
      this.world?.d?.ui?.push?.(p, 'puppet');
      this.world?.d?.ui?.push?.(p, 'inv');
      return { ok: true, returned: names, msg: names.length ? `已卸下第 ${idx + 1} 槽${isAv ? `【化身】${slot.name}` : `【${slot.name}】`}全部裝備：${names.join('、')}，均已退回背包。` : `${slot.name}目前沒有穿戴任何裝備。` };
    }
    const partMap = { '武器': 'weapon', '身甲': 'body', '法袍': 'body', '道袍': 'body', '頭冠': 'head', '頭': 'head', '靴履': 'feet', '鞋': 'feet', '靴': 'feet', '護手': 'hands', '飾品': 'accessory', '佩飾': 'accessory' };
    const part = partMap[raw] || (['weapon', 'body', 'head', 'feet', 'hands', 'accessory'].includes(raw) ? raw : null);
    if (!part || !slot.equip[part]) {
      return { ok: false, error: `第 ${idx + 1} 槽【${slot.name}】的【${partRef}】部位目前是空的。` };
    }
    const I = this.world?.d?.items;
    const it = I?.fromJSON ? I.fromJSON(slot.equip[part]) : null;
    delete slot.equip[part];
    if (it) { it.equipped = null; it.moveTo?.(p); }
    const u = isAv ? null : resolveUnitEntry(slot.unit || slot.id);
    const effLv = this.puppetLevelFor(p);
    slot.maxHp = isAv ? this.avatarScaledMaxHp(p, slot, effLv, slot.equip) : this.puppetScaledMaxHp(p, u, effLv, slot.equip);
    slot.hp = Math.min(slot.hp, slot.maxHp);
    if (isAv) this._syncAvatarSlot(p, slot);
    this.syncPuppetEntities(p);
    this.world?.d?.ui?.push?.(p, 'puppet');
    this.world?.d?.ui?.push?.(p, 'inv');
    return { ok: true, slot: idx + 1, part, item: it?.name || null, msg: `已卸下第 ${idx + 1} 槽${isAv ? `【化身】${slot.name}` : `【${slot.name}】`}的${it?.name || part}，已完整退回背包。` };
  },

  repairCostOf(p, slot) {
    if (!slot || slot.hp >= slot.maxHp) return 0;
    const miss = Math.max(0, slot.maxHp - slot.hp);
    const ratio = miss / Math.max(1, slot.maxHp);
    return Math.max(20, Math.round((40 + (slot.level || 1) * 2) * ratio));
  },

  repairPuppet(p, slotRef = 'all') {
    const f = this.ensure(p);
    const raw = String(slotRef || 'all').trim();
    const isAll = !raw || /^(all|全部|\*)$/i.test(raw);
    const targets = isAll
      ? f.slots.map((slot, idx) => ({ idx, slot })).filter((x) => x.slot && x.slot.hp < x.slot.maxHp)
      : (() => {
        const hit = this._resolvePuppetSlot(p, raw);
        return hit ? [{ idx: hit.idx, slot: hit.slot }] : [];
      })();
    if (!targets.length) {
      return isAll ? { ok: true, repaired: 0, msg: '所有已部署傀儡／化身目前皆為滿血，無需修復。' } : { ok: false, error: `找不到已部署的傀儡或化身「${raw}」。` };
    }
    const zone = String(p.room?.()?.zone || '');
    const curLabel = zone.startsWith('w-xianjie-') ? '仙元石／靈石' : '靈石';
    let totalCost = 0;
    const fixed = [];
    for (const t of targets) {
      if (t.slot.hp >= t.slot.maxHp) continue;
      const cost = this.repairCostOf(p, t.slot);
      // 優先檢查是否有療傷丹／修補符，否則扣對應靈石
      const pill = (p.inv || []).find((it) => it && (it.protoId === 'common/salve' || it.protoId === 'w-lingjie-pill/lingyuan-dan' || String(it.name || '').includes('修補')));
      if (pill) {
        pill.moveTo?.(null);
        t.slot.hp = t.slot.maxHp;
        if (t.slot.kind === 'avatar') this._syncAvatarSlot(p, t.slot);
        fixed.push(`第${t.idx + 1}槽 ${t.slot.name}（消耗 ${pill.name}）`);
      } else if ((p.gold || 0) >= cost) {
        p.gold -= cost;
        totalCost += cost;
        t.slot.hp = t.slot.maxHp;
        if (t.slot.kind === 'avatar') this._syncAvatarSlot(p, t.slot);
        fixed.push(`第${t.idx + 1}槽 ${t.slot.name}（-${cost} ${curLabel}）`);
      } else {
        return { ok: false, error: `修復【${t.slot.name}】需 ${cost} ${curLabel}（或金創藥／靈元丹），目前持有 ${p.gold || 0}。` };
      }
    }
    this.syncPuppetEntities(p);
    this.world?.d?.ui?.push?.(p, 'puppet');
    this.world?.d?.login?.sendVitals?.(p);
    return {
      ok: true, repaired: fixed.length, cost: totalCost,
      msg: fixed.length ? `修復完成（HP 已補滿 100%）：${fixed.join('、')}。` : '所選傀儡／化身已為滿血。',
    };
  },

  // 脫戰緩回（每心跳 8%）；安全區或打坐快速修復（20%）。
  regenPuppets(p) {
    if (!p?.isPlayer || p.isFighting?.()) return 0;
    const f = this.ensure(p);
    if (!f) return 0;
    const room = p.room?.();
    const fast = !!(room?.has?.('safe') || p.exercising || p.meditating);
    const pct = fast ? 0.20 : 0.08;
    let changed = 0;
    for (const s of f.slots) {
      if (!s || s.hp >= s.maxHp) continue;
      const gain = Math.max(1, Math.round(s.maxHp * pct));
      s.hp = Math.min(s.maxHp, s.hp + gain);
      if (s.kind === 'avatar') this._syncAvatarSlot(p, s);
      changed++;
    }
    if (changed) {
      this.syncPuppetEntities(p);
      this.world?.d?.ui?.push?.(p, 'puppet');
    }
    // v154：芝仙化身（九曲靈參）啟修時，脫戰每心跳額外反哺少量內力與潛能。
    if (f.avatars?.zhixian && f.avatars.zhixian.cultivating !== false) {
      const mpMax = Number(p.maxNeili) || 0;
      if (mpMax > 0 && Number.isFinite(p.neili) && p.neili < mpMax) {
        p.neili = Math.min(mpMax, p.neili + Math.max(1, Math.round(mpMax * 0.02)));
      }
      const potCap = this.world?.d?.combat?.potCap ? this.world.d.combat.potCap(p) : (Number(p.pot) || 0) + 2;
      if (Number.isFinite(p.pot) && p.pot < potCap) p.pot = Math.min(potCap, p.pot + 2);
    }
    return changed;
  },

  // ── 房間實體化（比照 fatima.js：跟隨移動、look 顯示、點擊查看、不參與誤傷）──
  despawnPuppetEntities(p) {
    if (!p) return;
    const list = Array.isArray(p.puppetNpcs) ? p.puppetNpcs : [];
    for (const npc of list) {
      p.followers = (p.followers || []).filter((x) => x !== npc);
      this.world?.removeLiving?.(npc);
    }
    p.puppetNpcs = [];
  },

  syncPuppetEntities(p) {
    const w = this.world;
    if (!p?.isPlayer || !w || !p.room?.()) return;
    const f = this.ensure(p);
    if (!f || p.ghost) { this.despawnPuppetEntities(p); return; }
    p.puppetNpcs = Array.isArray(p.puppetNpcs) ? p.puppetNpcs : [];
    const activeSlots = new Map();
    f.slots.forEach((s, i) => { if (s) activeSlots.set(i, s); });
    // 移除已收回的實體
    for (const npc of [...p.puppetNpcs]) {
      const s = activeSlots.get(npc.puppetSlot);
      if (!s || s.unit !== npc.puppetUnit || !npc.env) {
        p.followers = (p.followers || []).filter((x) => x !== npc);
        w.removeLiving?.(npc);
        p.puppetNpcs = p.puppetNpcs.filter((x) => x !== npc);
      }
    }
    const room = p.room();
    for (const [idx, s] of activeSlots) {
      let npc = p.puppetNpcs.find((x) => x.puppetSlot === idx && x.puppetUnit === s.unit);
      const isAv = s.kind === 'avatar';
      const dispName = isAv && !String(s.name || '').startsWith('【化身】') ? `【化身】${s.name}` : s.name;
      const pct = Math.max(0, Math.min(100, Math.round((s.hp / Math.max(1, s.maxHp)) * 100)));
      const desc = isAv
        ? `${p.name}的身外化身・${dispName}（第 ${idx + 1} 槽，L${s.level || this.puppetLevelFor(p)}，HP ${pct}%）。`
        : `${p.name}的部署傀儡・${dispName}（第 ${idx + 1} 槽，HP ${pct}%）。`;
      const ids = isAv
        ? [s.protoId || s.unit, s.name, dispName, 'avatar', '化身', 'puppet', '傀儡', `puppet-${idx + 1}`]
        : [s.unit, s.name, 'puppet', '傀儡', `puppet-${idx + 1}`];
      const unitEntry = !isAv ? resolveUnitEntry(s.unit) : null;
      const roomTitle = isAv
        ? (w.protos?.get?.(s.protoId)?.title || '身外化身')
        : (unitEntry?.role && unitEntry.role !== unitEntry.name ? unitEntry.role : (unitEntry?.tier ? `${unitEntry.tier}傀儡` : '護道傀儡'));
      if (!npc) {
        npc = new Npc(w, {
          id: null, name: dispName, title: roomTitle,
          ids,
          gender: 'male', level: s.level || this.puppetLevelFor(p),
          flags: ['nosave', 'nokill', 'companion'],
          desc,
        });
        npc.isPuppet = true;
        npc.isAvatar = isAv;
        npc.isCompanion = true;
        npc.puppetSlot = idx;
        npc.puppetUnit = s.unit;
        npc.owner = p;
        npc.leader = p;
        npc.flags.add('nokill');
        npc.flags.add('nosave');
        npc.flags.add('companion');
        if (!p.followers.includes(npc)) p.followers.push(npc);
        p.puppetNpcs.push(npc);
        w.livings.add(npc);
        npc.moveTo(room);
      } else {
        npc.name = dispName;
        npc.title = roomTitle;
        npc.ids = ids;
        npc.isAvatar = isAv;
        npc.level = s.level || this.puppetLevelFor(p);
        npc.hp = Math.max(1, s.hp);
        npc.desc = desc;
        if (npc.room() !== room) npc.moveTo(room);
      }
    }
  },

  followPuppets(p) {
    if (!p?.isPlayer || p.ghost) return;
    this.syncPuppetEntities(p);
  },

  inspectPuppetText(p, idx) {
    const f = this.ensure(p);
    const s = f.slots[idx];
    if (!s) return '該槽位目前是空的。\n';
    const isAv = s.kind === 'avatar';
    const dispName = isAv && !String(s.name || '').startsWith('【化身】') ? `【化身】${s.name}` : s.name;
    const pct = Math.max(0, Math.min(100, Math.round((s.hp / Math.max(1, s.maxHp)) * 100)));
    const g = this.puppetGearBonus(s);
    const mode = f.avatarMode || '攻伐';
    const labels = { weapon: '武器', body: '身甲', head: '頭冠', feet: '靴履', hands: '護手', accessory: '飾品' };
    const eqLines = Object.entries(labels).map(([k, lbl]) => `    ${lbl}：${s.equip?.[k]?.name || '（空）'}`);
    return [
      `{HIC}◎ ${isAv ? '身外化身' : '傀儡'}詳情：${dispName}（第 ${idx + 1} 槽）◎{NOR}`,
      `  歸屬：${p.name}的${isAv ? '身外化身' : '傀儡'}｜同步等級：L${s.level || this.puppetLevelFor(p)}｜HP：${s.hp}/${s.maxHp}（${pct}%）`,
      `  模式：${mode}${s.unit === 'mojing' ? `｜陣型：${this.puppetFormation(p)}` : ''}｜裝備加成：攻+${g.dmg}／甲+${g.ac}`,
      '  穿戴裝備：',
      ...eqLines,
      '  恢復 HP 途徑：① 脫戰自然緩回（每心跳 8%）；② 安全區／打坐快速修復（20%）；③ 主動修復 puppet repair／avatar heal',
      isAv
        ? `  快捷：avatar equip ${idx + 1} <裝備>｜avatar unequip ${idx + 1} <部位>｜avatar heal ${idx + 1}｜avatar recall ${idx + 1}`
        : `  快捷：puppet equip ${idx + 1} <裝備>｜puppet unequip ${idx + 1} <部位>｜puppet repair ${idx + 1}｜recall ${idx + 1}`,
    ].join('\n') + '\n';
  },

  puppetCommand(p, arg = '') {
    const raw = String(arg || '').trim();
    if (!raw || /^(status|狀態|状态|list|slots)$/i.test(raw)) return this.slotsText(p);
    const parts = raw.split(/\s+/);
    const head = parts[0].toLowerCase();
    const rest = parts.slice(1).join(' ').trim();
    if (/^(equip|裝備|装备|穿戴)$/i.test(head)) {
      if (parts.length < 3) return '用法：puppet equip <槽|名> <裝備>。\n';
      const r = this.equipPuppet(p, parts[1], parts.slice(2).join(' '));
      return (r.ok ? r.msg : r.error) + '\n';
    }
    if (/^(unequip|卸下|脫下|脱下)$/i.test(head)) {
      if (parts.length < 3) return '用法：puppet unequip <槽|名> <部位|all>。\n';
      const r = this.unequipPuppet(p, parts[1], parts.slice(2).join(' '));
      return (r.ok ? r.msg : r.error) + '\n';
    }
    if (/^(repair|heal|修復|修复|回血|補血|补血)$/i.test(head)) {
      const r = this.repairPuppet(p, rest || 'all');
      return (r.ok ? r.msg : r.error) + '\n';
    }
    if (/^(deploy|部署|出戰)$/i.test(head)) return this.deploy(p, rest);
    if (/^(recall|收回|召回)$/i.test(head)) return this.recall(p, rest);
    if (/^(mode|模式)$/i.test(head)) return this.avatar(p, rest);
    if (/^(inspect|view|查看|詳情)$/i.test(head)) {
      const t = this._resolvePuppetSlot(p, rest);
      if (!t) return `找不到已部署的傀儡「${rest}」。\n`;
      return this.inspectPuppetText(p, t.idx);
    }
    if (/^(recruit|收服|收為傀儡|收为傀儡|tame)$/i.test(head)) {
      return this.recruitPuppet(p, rest);
    }
    return '用法：puppet [status]｜puppet recruit <圭靈|娃娃>｜puppet equip <槽|名> <裝備>｜puppet unequip <槽|名> <部位|all>｜puppet repair <槽|名|all>｜puppet deploy <1-5> <傀儡>｜puppet recall <1-5|all>｜puppet mode <攻伐|替劫>。\n';
  },

  recruitPuppet(p, ref = '') {
    const f = this.ensure(p);
    const raw = String(ref || '').trim();
    if (/娃娃|通靈傀儡|通灵傀儡|白蛇傀儡|wawa/i.test(raw)) {
      f.recruitedPuppets ||= {};
      p.marks ||= {};
      if (f.recruitedPuppets.wawa || p.marks['puppet-wawa']) {
        return '【通靈傀儡・娃娃】已在你的傀儡名冊中！可輸入 deploy <1-5> 娃娃 部署出戰（持水璃珠時冰水靈威大增，輸出 ×1.10）。\n';
      }
      const L = this.levelOf(p);
      if (L < 1111) {
        return `【境界不足】認主煉虛級通靈傀儡【娃娃】須達煉虛期（L1111+），目前 L${L}。\n`;
      }
      const room = p.room?.();
      const inTianjing = room?.id === 'w-lingjie-xuetian/tianjing-city';
      const hasCore = !!this.findItemInInv(p, 'wawa-core');
      const doneHuoyang = !!p.quests?.linesDone?.includes?.('w-lingjie-tianyun-huoyang');
      if (!inTianjing && !hasCore && !doneHuoyang) {
        return '請前往天晶城坊市（w-lingjie-xuetian/tianjing-city）面見萬古族傀儡大師【甲天木】，或取得【通靈白蛇傀儡盒（娃娃）】，再輸入 puppet recruit 娃娃 認主。\n';
      }
      f.recruitedPuppets.wawa = true;
      p.marks['puppet-wawa'] = true;
      try { this.world?.d?.ui?.push?.(p, 'puppet'); } catch (err) { swallow('fanren.recruitPuppet', err); }
      return '{HIY}【認主傀儡・通靈傀儡・娃娃】{NOR}你依天鵬認主五色光陣滴血祭煉白蛇傀儡，成功將萬古族煉虛級通靈傀儡【娃娃】收入名冊！可輸入 {HIW}deploy <1-5> 娃娃{NOR} 部署出戰（持有【水璃珠】時出戰增傷 10%）。\n';
    }
    if (!/圭靈|圭灵|玄岩龜|玄岩龟|guiling/i.test(raw)) {
      return `目前可直接收為傀儡的單位：「圭靈」（玄岩龜・十級土屬性妖獸，墜魔谷深礦 w-renjie-zhuimo/zhuimo-abyss-mine）、「娃娃」（萬古族白蛇通靈傀儡，天晶城坊市甲天木 w-lingjie-xuetian/tianjing-city）。用法：puppet recruit <圭靈|娃娃>。\n`;
    }
    f.recruitedPuppets ||= {};
    p.marks ||= {};
    if (f.recruitedPuppets.guiling || p.marks['puppet-guiling']) {
      return '【圭靈】已在你的傀儡名冊中！可輸入 deploy <1-5> 圭靈 部署出戰（常駐減傷 18%＋硬扛 30%–40% 傷害）。\n';
    }
    const L = this.levelOf(p);
    if (L < 666) {
      return `【境界不足】收服十級土屬性妖獸【圭靈】為傀儡須達元嬰期（L666+），目前 L${L}。\n`;
    }
    const room = p.room?.();
    const glLive = (room?.livings?.() || []).find((x) => x && !x.isPlayer && (x.protoId === 'w-renjie-zhuimo/gui-ling' || x.name === '圭靈'));
    const glCorpse = (room?.inv || []).find((it) => it && it.type === 'corpse' && (it.protoId === 'w-renjie-zhuimo/gui-ling' || String(it.name || '').includes('圭靈') || String(it.capturableMaster?.name || '').includes('圭靈')));
    const slain = !!p.quests?.renjieSlain?.['w-renjie-zhuimo/gui-ling'];
    const inMine = room?.id === 'w-renjie-zhuimo/zhuimo-abyss-mine';
    if (!glLive && !glCorpse && !slain && !inMine) {
      return '請前往墜魔谷深礦（w-renjie-zhuimo/zhuimo-abyss-mine）面見【圭靈】（玄岩龜），再輸入 puppet recruit 圭靈 將其直接收為傀儡。\n';
    }
    f.recruitedPuppets.guiling = true;
    p.marks['puppet-guiling'] = true;
    if (glLive) {
      try { p.stopFight?.(glLive); glLive.stopFight?.(p); this.world?.d?.combat?.stopFight?.(p, glLive); } catch (err) { swallow('fanren.recruitPuppet', err); }
    }
    try { this.world?.d?.ui?.push?.(p, 'puppet'); } catch (err) { swallow('fanren.recruitPuppet', err); }
    return '{HIY}【收為傀儡・圭靈】{NOR}你以大衍神識烙印玄岩龜甲，成功將十級土屬性妖獸【圭靈】直接收為護體重甲傀儡！可輸入 {HIW}deploy <1-5> 圭靈{NOR} 部署出戰（防禦極高，常駐減傷 18% 並硬扛 30%–40% 攻勢）。\n';
  },

  puppetOutgoingMultiplier(a, t, cat) {
    if (!a?.isPlayer) return 1;
    const f = this.ensure(a);
    const ids = this.deployedUnitIds(a);
    let m = 1;
    if (ids.includes('mojing') && this.puppetFormation(a) === '重斬') m *= 1.10;
    if (ids.includes('yuanhou')) m *= 1.06;
    if (ids.includes('zixue')) m *= 1.05;
    if (ids.includes('wawa-kuilei')) {
      const hasWaterBead = !!this.findItemInInv(a, 'shuilizhu') || !!a.marks?.['shuilizhu-bound'];
      m *= hasWaterBead ? 1.10 : 1.06;
    }
    if (ids.includes('wangu-qianji')) m *= 1.06;
    let totalDmg = 0;
    let totalPct = 0;
    for (const s of f.slots) {
      if (!s || (s.hp || 0) <= 0) continue;
      const g = this.puppetGearBonus(s);
      totalDmg += g.dmg;
      totalPct += g.dmgPct;
    }
    if (totalDmg > 0 || totalPct > 0) m += Math.min(0.20, totalDmg * 0.001 + totalPct * 0.004);
    return m;
  },

  puppetIncomingMultiplier(t, a, opts = {}) {
    if (!t?.isPlayer) return 1;
    const f = this.ensure(t);
    const ids = this.deployedUnitIds(t);
    let m = 1;
    if (ids.includes('mojing') && this.puppetFormation(t) === '盾牆') m *= 0.88;
    if (ids.includes('zixue')) m *= 0.95;
    if (ids.includes('guiling')) m *= 0.82;
    if (ids.includes('wangu-qianji')) m *= 0.92;
    if (ids.includes('xuanjing-zhenkui')) m *= 0.94;
    let totalAc = 0;
    let totalWard = 0;
    for (const s of f.slots) {
      if (!s || (s.hp || 0) <= 0) continue;
      const g = this.puppetGearBonus(s);
      totalAc += g.ac;
      totalWard += g.ward;
    }
    if (totalAc > 0 || totalWard > 0) m *= Math.max(0.7, 1 - Math.min(0.25, totalAc * 0.0012 + totalWard * 0.004));
    return m;
  },

  // v154：圭靈（玄岩龜・土屬性十級妖獸）重盾承傷，替主人硬扛 30%（替劫模式 40%）攻勢。
  guilingAbsorb(p, incoming) {
    if (!p?.isPlayer) return 0;
    const f = this.ensure(p);
    const dmg = Math.max(0, Math.round(Number(incoming) || 0));
    if (dmg <= 0) return 0;
    const slot = (f.slots || []).find((s) => s && s.kind !== 'avatar' && s.unit === 'guiling' && (s.hp || 0) > 0);
    if (!slot) return 0;
    const ratio = (f.avatarMode || '攻伐') === '替劫' ? 0.40 : 0.30;
    const want = Math.max(1, Math.min(slot.hp, Math.round(dmg * ratio)));
    slot.hp -= want;
    return want;
  },

  // 紫血傀儡（20%）與晶族玄晶陣傀（12%）反彈傷害，總反彈上限 30%。
  puppetReflect(t, a, dmg) {
    if (!t?.isPlayer) return 0;
    const ids = this.deployedUnitIds(t);
    let pct = 0;
    if (ids.includes('zixue')) pct += 0.20;
    if (ids.includes('xuanjing-zhenkui')) pct += 0.12;
    if (!pct) return 0;
    pct = Math.min(0.30, pct);
    const n = Math.round((Number(dmg) || 0) * pct);
    return n > 0 ? n : 0;
  },

  deploy(p, arg, extra) {
    { const __guard = this.systemGuard(p); if (__guard) return __guard; }
    if (extra !== undefined && arg !== undefined) arg = `${arg} ${extra}`;
    const f = this.ensure(p);
    let raw = String(arg || '').trim();
    if (!raw || /^(list|列表|可部署|help|說明)$/i.test(raw)) return this.deployText(p);
    if (/^(slots|槽位|狀態|status)$/i.test(raw)) return this.slotsText(p);
    const parts = raw.split(/\s+/);
    if (/^(recall|召回|收回|卸下)$/i.test(parts[0])) return this.recall(p, parts.slice(1).join(' '));
    if (/^(mode|模式|avatar|化身模式)$/i.test(parts[0])) return this.avatar(p, parts.slice(1).join(' '));
    let slot = null;
    let unitStr = '';
    if (/^[1-5]$/.test(parts[0])) { slot = Number(parts[0]); unitStr = parts.slice(1).join(' '); }
    else if (parts.length >= 2 && /^[1-5]$/.test(parts[parts.length - 1])) { slot = Number(parts[parts.length - 1]); unitStr = parts.slice(0, -1).join(' '); }
    if (!slot) return `用法：deploy <1|2|3|4|5> <傀儡名>（如 deploy 1 天煞魔屍；deploy 2 五子同心魔）。\n${this.deployText(p)}`;
    if (!unitStr) return `請指定要放入第 ${slot} 槽的傀儡；可選：${this.unitChoices(p).map((u) => u.name).join('、')}。\n${this.deployText(p)}`;
    const u = resolveUnitEntry(unitStr);
    if (!u) return `沒有「${unitStr}」這種傀儡；可部署：${this.unitChoices(p).map((x) => `${x.name}（${x.id}）`).join('、')}。\n`;
    const posted = this.world?.d?.cave?.findGuardAssignment?.(p, 'puppet', u.id);
    if (posted) return `「${posted.guard.name}」目前派駐於洞府【${posted.cave.name}】擔任護衛，無法同時部署隨行；請先輸入 cave unguard ${posted.guard.name} 撤回。\n`;
    const qh = u.id === 'quhun' ? this.world?.d?.renjie?.quhunInfo?.(p) : null;
    const locked = this.unitLockReason(p, u);
    if (locked) return `${locked}\n`;
    const idx = slot - 1;
    const existing = f.slots[idx];
    const other = f.slots.findIndex((s, i) => i !== idx && s && (s.unit === u.id || s.name === u.name));
    if (other >= 0) return `【槽位衝突】槽位 ${other + 1} 已部署「${u.name}」。化身與傀儡 5 槽須各自獨立且不可重複相同單位，請改派其他型號（如天煞魔屍、五子同心魔或銀罡傀儡）。\n`;
    if (existing && existing.unit === u.id) return `【槽位衝突】槽位 ${slot} 已部署「${u.name}」。化身與傀儡 5 槽須各自獨立且不可重複相同單位，請改派其他型號（如天煞魔屍、五子同心魔或銀罡傀儡）。\n`;
    const returned = existing ? this._returnSlotEquip(p, existing) : [];
    const ctrl = u.id === 'wuzi-tongxinmo' ? this.wuziControl(p) : null;
    const unitName = u.id === 'wuzi-tongxinmo' ? this.wuziName(p) : (qh?.name || u.name);
    const effLv = this.puppetLevelFor(p);
    const unitMaxHp = this.puppetScaledMaxHp(p, u, effLv, {});
    f.slots[idx] = {
      unit: u.id, id: u.id, name: unitName, level: effLv, hp: unitMaxHp, maxHp: unitMaxHp, equip: {},
      ...(u.id === 'wuzi-tongxinmo' ? { kind: 'deployed-entity', control: ctrl.held, mode: f.avatarMode || '攻伐' } : {}),
    };
    this.syncPuppetEntities(p);
    this.world?.d?.ui?.push?.(p, 'puppet');
    this.world?.d?.login?.sendRoom?.(p);
    try { this.world?.d?.guide?.hint?.(p, 'xiuxian_deploy'); } catch (err) { swallow('fanren.deploy', err); /* 提示為選配 */ }
    return `第 ${slot} 槽部署【${unitName}】（L${effLv}）：獨立 HP ${unitMaxHp}/${unitMaxHp}${existing ? `（替換下原先的${existing.name}${returned.length ? `，退回裝備：${returned.join('、')}` : ''}）` : ''}。${u.id === 'wuzi-tongxinmo' ? `${unitName}為操縱類實體，只佔一槽；${ctrl.any ? `已以${ctrl.held.join('／')}祭煉。` : '尚未持有魔匣／魔幡或煉魔圖譜，以既有魂契暫行 deploy；尋得《五子同心魔》煉魔圖譜、魔匣或魔幡可完成祭煉加成。'}實體將在回合中自行施展${p?.wuziColdNourished ? '蠻荒極寒五色冰焰' : '五魔合擊'}，不屬於角色技能。` : u.id === 'quhun' ? `曲魂為人界開局常駐跟班，可 quhun upgrade 依玄骨上人劇情四階進化。` : ''}\n`;
  },

  // 傀儡解鎖條件（部署隨行與派駐洞府共用）；可用回傳 null。
  unitLockReason(p, u) {
    const sagaUnlock = u.id === 'xiedaoren' && (Number(this.world?.d?.lingjie?.sagaXiedaoStage?.(p)) || 0) >= 4;
    if (u.minLevel && this.levelOf(p) < u.minLevel && !sagaUnlock) {
      return `【境界不足】「${u.name}」須達 L${u.minLevel} 方能煉製部署（目前 L${this.levelOf(p)}）${u.id === 'xiedaoren' ? '；蟹道人為偽仙傀儡王牌，L1940 解鎖（五階覺醒至第四階可提前部署）。' : '。'}`;
    }
    if (u.id === 'jinxian-puppet' && !this.world?.d?.lingjie?.hasJinxianPuppet?.(p)) {
      return '【尚未取得】金仙傀儡須完成仙界冥寒仙府 Event 06（聖傀門禁地門口滅重鑾奪金仙傀儡核心）後方可部署。';
    }
    if (u.id === 'guiling' && !this.ensure(p).recruitedPuppets?.guiling && !p.marks?.['puppet-guiling']) {
      return '【尚未收服】圭靈（玄岩龜・十級妖獸）棲息於墜魔谷深礦（w-renjie-zhuimo/zhuimo-abyss-mine），可前往直接輸入 puppet recruit 圭靈 收為護體重甲傀儡（須元嬰期 L666+）。';
    }
    if (u.id === 'wawa-kuilei' && !this.ensure(p).recruitedPuppets?.wawa && !p.marks?.['puppet-wawa'] && !this.findItemInInv(p, 'wawa-core')) {
      return '【尚未取得】通靈傀儡・娃娃須向天晶城坊市萬古族大師【甲天木】完成劇情取得【通靈白蛇傀儡盒（娃娃）】，或直接前往輸入 puppet recruit 娃娃（須煉虛期 L1111+）。';
    }
    if (u.id === 'wangu-qianji' && !this.ensure(p).recruitedPuppets?.wangu && !p.marks?.['puppet-wangu'] && !this.findItemInInv(p, 'wangu-puppet-core')) {
      return '【尚未取得】萬古千機戰傀須完成伏蛟城易寶線，或擊殺合體魔猿／王級暗獸取得【萬古千機傀儡核心】。';
    }
    if (u.id === 'xuanjing-zhenkui' && !this.ensure(p).recruitedPuppets?.xuanjing && !p.marks?.['puppet-xuanjing'] && !this.findItemInInv(p, 'xuanjing-puppet-core')) {
      return '【尚未取得】晶族玄晶陣傀須完成十三族合陣抗角蚩線，或擊殺角蚩族奸細／鐵翅魔化身取得【晶族玄晶陣傀核心】。';
    }
    return null;
  },

  avatarText(p) {
    const f = this.ensure(p);
    const mode = f.avatarMode || '攻伐';
    const lines = [
      '【化身模式】',
      `  目前模式：${mode}（avatar mode 攻伐|替劫；預設攻伐；五子同心魔攻伐時全力出擊，替劫時減傷護主並代承部分傷害）。`,
      '  5 槽獨立實體（每回合隨機 3 槽出擊；每槽獨立 HP、同步主人九成等級、可穿裝備與修復）：',
    ];
    f.slots.forEach((s, i) => lines.push(`    第 ${i + 1} 槽：${s ? `${s.name} L${s.level || this.puppetLevelFor(p)} HP ${s.hp}/${s.maxHp}` : '（空）'}`));
    lines.push('  用法：avatar｜avatar mode <攻伐|替劫>｜puppet equip/unequip/repair｜deploy <1-5> <單位>｜deploy recall <1-5|all>。');
    return lines.join('\n') + '\n';
  },

  avatar(p, arg) {
    { const __guard = this.systemGuard(p); if (__guard) return __guard; }
    const f = this.ensure(p);
    const raw = String(arg || '').trim();
    if (!raw || /^(status|狀態|状态|show|查看)$/i.test(raw)) return this.avatarText(p);
    const val = raw.replace(/^(mode|模式|avatar|化身模式)\s*/i, '').trim();
    if (/^(攻伐|替劫)$/.test(val)) {
      f.avatarMode = val;
      this.world?.d?.ui?.push?.(p, 'puppet');
      return `已將化身模式設為【${val}】（avatarMode=${val}）；5 槽與 deploy 行為不變。輸入 avatar 查看五槽與模式。\n`;
    }
    return `用法：avatar（查看五槽與模式）｜avatar mode <攻伐|替劫>（或 deploy mode <攻伐|替劫>）。\n`;
  },

  recall(p, arg) {
    const f = this.ensure(p);
    const raw = String(arg || '').trim();
    if (!raw) return `請指定要收回的槽位：recall <1|2|3|4|5|all>。\n`;
    if (/^(all|全部|所有|\*)$/i.test(raw)) {
      const had = [];
      const returned = [];
      for (const s of f.slots) {
        if (!s) continue;
        had.push(s.kind === 'avatar' ? `【化身】${s.name}` : s.name);
        if (s.kind === 'avatar' && s.protoId) {
          this._syncAvatarSlot(p, s);
          if (s.protoId !== 'quhun' && s.protoId !== 'zhixian') { try { this.world?.respawnProtoAtHome?.(s.protoId); } catch (err) { swallow('fanren.recall', err); /* 選配 */ } }
        } else {
          returned.push(...this._returnSlotEquip(p, s));
        }
      }
      f.slots = [null, null, null, null, null];
      this.syncPuppetEntities(p);
      this.world?.d?.ui?.push?.(p, 'puppet');
      if (returned.length) this.world?.d?.ui?.push?.(p, 'inv');
      this.world?.d?.login?.sendRoom?.(p);
      return had.length ? `已收回全部化身：${had.join('、')}${returned.length ? `（已退回裝備：${returned.join('、')}）` : ''}。\n` : '五槽皆空，沒有可收回的化身。\n';
    }
    if (!/^[1-5]$/.test(raw)) return `槽位只能是 1–5 或 all；recall <1|2|3|4|5|all>。\n`;
    const i = Number(raw) - 1;
    const s = f.slots[i];
    if (!s) return `第 ${i + 1} 槽是空的，沒有化身可收回。\n`;
    const isAv = s.kind === 'avatar' && !!s.protoId;
    const returned = isAv ? [] : this._returnSlotEquip(p, s);
    if (isAv) {
      this._syncAvatarSlot(p, s);
      if (s.protoId !== 'quhun' && s.protoId !== 'zhixian') { try { this.world?.respawnProtoAtHome?.(s.protoId); } catch (err) { swallow('fanren.recall', err); /* 選配 */ } }
    }
    f.slots[i] = null;
    this.syncPuppetEntities(p);
    this.world?.d?.ui?.push?.(p, 'puppet');
    if (returned.length) this.world?.d?.ui?.push?.(p, 'inv');
    this.world?.d?.login?.sendRoom?.(p);
    return `已收回第 ${i + 1} 槽的【${isAv ? `化身・${s.name}` : s.name}】${returned.length ? `（已退回裝備：${returned.join('、')}）` : isAv ? '（裝備已保留於化身名冊）' : ''}；該槽現在是空的。\n`;
  },

  // ---------- 靈獸 ----------
  activePetChoices(p) {
    const sequel = !!(this.world?.lingjieInstalled || p?.fanren?.lingjie?.active);
    return sequel ? [...ACTIVE_PETS, ...LINGJIE_ACTIVE_PETS] : [...ACTIVE_PETS];
  },

  seaPetChoices(p) {
    const sequel = !!(this.world?.lingjieInstalled || p?.fanren?.lingjie?.active);
    return sequel ? [...SEA_PETS, ...LINGJIE_SEA_PETS] : [...SEA_PETS];
  },

  unitChoices(p) {
    const sequel = !!(this.world?.lingjieInstalled || p?.fanren?.lingjie?.active);
    const list = sequel ? [...UNITS, ...LINGJIE_UNITS] : [...UNITS];
    const wzName = this.wuziName(p);
    return list.map((u) => (u.id === 'wuzi-tongxinmo' && wzName !== u.name ? { ...u, name: wzName } : u));
  },

  wheelChoices(p) {
    const sequel = !!(this.world?.lingjieInstalled || p?.fanren?.lingjie?.active);
    return sequel ? [...WHEEL, ...LINGJIE_EXTRA_WHEEL] : [...WHEEL];
  },

  petsText(p) {
    const f = this.ensure(p);
    const ps = this.passive(p);
    const actives = this.activePetChoices(p);
    const seas = this.seaPetChoices(p);
    const lines = [
      '【靈獸／跟班】出戰 1 位＋神識海 2 位（出戰與神識海不可混放）：',
      `  出戰：${f.pets.active || '（無）'}`,
      `  神識海（${f.pets.sea.length}/2）：${f.pets.sea.length ? f.pets.sea.join('、') : '（空）'}`,
      '  出戰可選：' + actives.map((x) => `${x.name}（${x.id}${x.minLevel ? `・L${x.minLevel}+` : ''}）`).join('、'),
      '  神識海可選：' + seas.map((x) => `${x.name}（${x.id}${x.minLevel ? `・L${x.minLevel}+` : ''}）`).join('、'),
    ];
    const bonus = Object.entries(Object.fromEntries(PASSIVE_KEYS.map((k) => [k, ps[k] || 0]))).filter(([, v]) => v).map(([k, v]) => `${k} +${v}%`).join('、');
    lines.push(`  目前被動加成：${bonus || '無'}`);
    lines.push('  用法：pet active <出戰靈獸>｜pet <出戰靈獸>｜pet none；pet sea <靈獸>（最多 2，再輸入可卸下）｜pet sea clear。');
    return lines.join('\n') + '\n';
  },

  passive(p) {
    const f = this.ensure(p);
    const out = Object.fromEntries(PASSIVE_KEYS.map((k) => [k, 0]));
    for (const name of f?.pets?.sea || []) {
      const pet = resolveSeaPet(name);
      if (!pet) continue;
      for (const [k, v] of Object.entries(pet.bonus || {})) {
        if (k in out) out[k] += Number(v) || 0;
      }
    }
    for (const k of PASSIVE_KEYS) {
      for (const a of PASSIVE_ALIASES[k] || []) out[a] = out[k];
    }
    return out;
  },

  setActivePet(p, name) {
    const f = this.ensure(p);
    const raw = String(name || '').trim();
    if (!raw || /^(none|clear|off|卸下|清空|無|无)$/i.test(raw)) {
      f.pets.active = null;
      return '已卸下出戰靈獸；出戰位現為空。\n';
    }
    const u = resolveActivePet(raw);
    if (!u) {
      const sea = resolveSeaPet(raw);
      if (sea) return `「${sea.name}」是神識海寄宿靈寵，不能設為出戰（active/sea 不可混用）；請用 pet sea ${sea.name}。\n`;
      return `沒有「${raw}」這種出戰靈獸。出戰可選：${this.activePetChoices(p).map((x) => x.name).join('、')}。\n`;
    }
    if (u.minLevel && this.levelOf(p) < u.minLevel) {
      return `【境界不足】「${u.name}」須達 L${u.minLevel} 方能出戰（目前 L${this.levelOf(p)}）；${u.id === 'huoxuzi' ? '火須子於大乘期與馬良同期解鎖。' : '待你修為足夠再來。'}\n`;
    }
    const old = f.pets.active;
    f.pets.active = u.name;
    try { this.world?.d?.guide?.hint?.(p, 'xiuxian_pet'); } catch (err) { swallow('fanren.setActivePet', err); /* 提示為選配 */ }
    return `出戰靈獸已設為【${u.name}】${old && old !== u.name ? `（替換下${old}）` : ''}；同時只限 1 位。\n`;
  },

  setSeaPet(p, name) {
    const f = this.ensure(p);
    const raw = String(name || '').trim();
    if (!raw) return this.petsText(p);
    const u = resolveSeaPet(raw);
    if (!u) {
      const act = resolveActivePet(raw);
      if (act) return `「${act.name}」是出戰靈獸，不能放入神識海（active/sea 不可混用）。\n`;
      return `沒有「${raw}」這種神識海靈寵。可選：${this.seaPetChoices(p).map((x) => x.name).join('、')}。\n`;
    }
    if (u.minLevel && this.levelOf(p) < u.minLevel) {
      return `【境界不足】「${u.name}」須達 L${u.minLevel} 方能寄宿神識海（目前 L${this.levelOf(p)}）；${u.id === 'moguang' ? '魔光於大乘期（L1688+）與馬良同期解鎖。' : '待你修為足夠再來。'}\n`;
    }
    const i = f.pets.sea.indexOf(u.name);
    if (i >= 0) {
      f.pets.sea.splice(i, 1);
      return `已從神識海卸下【${u.name}】（目前 ${f.pets.sea.length}/2）。\n`;
    }
    if (f.pets.sea.length >= 2) return `神識海已滿（${f.pets.sea.length}/2）；請先用 pet sea clear 或卸下其中一位，再寄宿${u.name}。\n`;
    f.pets.sea.push(u.name);
    try { this.world?.d?.guide?.hint?.(p, 'xiuxian_pet'); } catch (err) { swallow('fanren.setSeaPet', err); /* 提示為選配 */ }
    return `已將【${u.name}】寄宿神識海（${f.pets.sea.length}/2）；被動加成生效。\n`;
  },

  // v100：神識海寄宿（spirit bind <1|2> <殘靈>／spirit unbind <1|2|all>），與 pet sea 共用 f.pets.sea。
  spirit(p, arg) {
    { const __guard = this.systemGuard(p); if (__guard) return __guard; }
    const f = this.ensure(p);
    const raw = String(arg || '').trim();
    if (!raw || /^(status|狀態|状态|list|列表|show|查看)$/i.test(raw)) return this.petsText(p);
    const parts = raw.split(/\s+/);
    const head = parts[0];
    const rest = parts.slice(1).join(' ').trim();
    if (/^(bind|寄宿|绑定|綁定|set)$/i.test(head)) {
      const m = rest.match(/^(\d+)\s+(.+)$/);
      if (!m) return `用法：spirit bind <1|2> <殘靈>（例：spirit bind 1 養魂木殘靈）；可選：${this.seaPetChoices(p).map((x) => x.name).join('、')}。\n`;
      const slot = Number(m[1]);
      if (![1, 2].includes(slot)) return `神識海最多寄宿 2 位（第 ${slot} 位會被拒）；請先用 spirit unbind <1|2> 卸下其中一位，再以 spirit bind 1／2 寄宿。\n`;
      const u = resolveSeaPet(m[2].trim());
      if (!u) {
        const act = resolveActivePet(m[2].trim());
        if (act) return `「${act.name}」是出戰靈獸，不能放入神識海（active/sea 不可混用）；請用 pet ${act.name} 出戰。\n`;
        return `沒有「${m[2].trim()}」這種神識海殘靈。可選：${this.seaPetChoices(p).map((x) => x.name).join('、')}。\n`;
      }
      if (u.minLevel && this.levelOf(p) < u.minLevel) {
        return `【境界不足】「${u.name}」須達 L${u.minLevel} 方能寄宿神識海（目前 L${this.levelOf(p)}）；${u.id === 'moguang' ? '魔光於大乘期（L1688+）與馬良同期解鎖。' : '待你修為足夠再來。'}\n`;
      }
      const sea = f.pets.sea;
      const existingIdx = sea.indexOf(u.name);
      if (existingIdx === slot - 1) return `神識海第 ${slot} 位已是【${u.name}】（${sea.length}/2），無須重複寄宿。\n`;
      if (existingIdx < 0 && sea.length >= 2) return `神識海已滿（2/2）；第 3 位寄宿會被拒。請先用 spirit unbind <1|2> 卸下其中一位，再寄宿${u.name}。\n`;
      if (existingIdx >= 0) sea.splice(existingIdx, 1);
      if (slot === 1) sea.unshift(u.name);
      else if (sea.length === 0) sea.push(u.name);
      else sea.push(u.name);
      f.pets.sea = [...new Set(sea.map((x) => resolveSeaPet(x)?.name).filter(Boolean))].slice(0, 2);
      try { this.world?.d?.guide?.hint?.(p, 'xiuxian_pet'); } catch (err) { swallow('fanren.spirit', err); /* 選配 */ }
      return `已將【${u.name}】寄宿神識海第 ${slot} 位（${f.pets.sea.length}/2）：${f.pets.sea.join('、')}；純被動加成生效。\n`;
    }
    if (/^(unbind|卸下|解除|移除|clear|清空)$/i.test(head)) {
      if (!rest || /^(all|全部|所有|\*)$/i.test(rest)) {
        const had = f.pets.sea;
        f.pets.sea = [];
        return had.length ? `已卸下神識海全部寄宿：${had.join('、')}（0/2）。\n` : '神識海已是空的（0/2）。\n';
      }
      const slot = Number(rest);
      if (![1, 2].includes(slot)) return '用法：spirit unbind <1|2|all>。\n';
      if (slot > f.pets.sea.length) return `神識海第 ${slot} 位目前是空的（${f.pets.sea.length}/2）。\n`;
      const [name] = f.pets.sea.splice(slot - 1, 1);
      return `已卸下神識海第 ${slot} 位【${name}】（目前 ${f.pets.sea.length}/2）。\n`;
    }
    // spirit <殘靈> 也接受直接寄宿（等同 pet sea）。
    if (resolveSeaPet(raw) || resolveActivePet(raw)) return this.setSeaPet(p, raw);
    return `用法：spirit（查看神識海）｜spirit bind <1|2> <殘靈>｜spirit unbind <1|2|all>。可選：${this.seaPetChoices(p).map((x) => x.name).join('、')}。\n`;
  },

  pet(p, arg, extra) {
    { const __guard = this.systemGuard(p); if (__guard) return __guard; }
    if (extra !== undefined && arg !== undefined) arg = `${arg} ${extra}`;
    const f = this.ensure(p);
    const raw = String(arg || '').trim();
    const rjPet = this.world?.d?.renjie?.petCommand?.(p, raw);
    if (rjPet) return rjPet;
    const PD = this.world?.d?.pet;
    if (PD) {
      if (!raw) {
        if (this.world?.renjieInstalled && this.world?.d?.renjie?.humanPetsText) {
          return `${this.world.d.renjie.humanPetsText(p)}\n${PD.statusText(p)}`;
        }
        return PD.statusText(p);
      }
      const p0 = raw.split(/\s+/);
      const head0 = (p0[0] || '').toLowerCase();
      const rest0 = raw.slice(p0[0]?.length || 0).trim();
      if (/^(rest|休息|收回靈寵|休整)$/.test(head0)) {
        const msgs = [];
        if (this.world?.renjieInstalled && p.renjiePetActive && this.world?.d?.renjie?.restHumanPet) {
          msgs.push(this.world.d.renjie.restHumanPet(p).trim());
        }
        if (p.petActive || !msgs.length) msgs.push(PD.command(p, raw).trim());
        return msgs.join('\n') + '\n';
      }
      if (/^(status|狀態|状态|list|列表|equip|裝備|装备|穿戴|unequip|卸下|解除裝備|feed|餵養|喂养|喂|evolve|化形|進化|进化|tame|收服)$/.test(head0)) {
        return PD.command(p, raw);
      }
      if (/^(active|出戰|出战|summon|召喚|召唤)$/.test(head0) && resolvePetSpecies(rest0)) return PD.command(p, `active ${rest0}`);
      if (resolvePetSpecies(raw)) return PD.command(p, `active ${raw}`);
    }
    if (!raw || /^(status|狀態|状态|list|列表|show|pets)$/i.test(raw)) return this.petsText(p);
    const parts = raw.split(/\s+/);
    const head = parts[0];
    const rest = parts.slice(1).join(' ').trim();
    if (/^(summon|召喚|召唤|喚出|唤出)$/i.test(head)) {
      if (!rest) return this.petsText(p);
      return this.setActivePet(p, rest);
    }
    if (/^(active|出戰|出战|出阵|出陣)$/i.test(head)) {
      if (!rest) return this.petsText(p);
      return this.setActivePet(p, rest);
    }
    if (/^(sea|神識海|神识海|識海|识海|寄宿)$/i.test(head)) {
      if (!rest) return this.petsText(p);
      if (/^(clear|none|off|清空|卸下|全部卸下)$/i.test(rest)) {
        f.pets.sea = [];
        return '神識海已清空（0/2）。\n';
      }
      return this.setSeaPet(p, rest);
    }
    if (/^(none|clear|off|卸下|清空)$/i.test(head)) {
      f.pets.active = null;
      return '已卸下出戰靈獸。\n';
    }
    if (resolveActivePet(raw) || resolveSeaPet(raw)) return this.setActivePet(p, raw);
    return `沒有「${raw}」這種靈獸。出戰可選：${this.activePetChoices(p).map((x) => x.name).join('、')}；神識海可選：${this.seaPetChoices(p).map((x) => x.name).join('、')}。\n`;
  },

  // ---------- 法寶 ----------
  unlockTreasure(p, id) {
    const f = this.ensure(p);
    const entry = resolveWheelEntry(id);
    if (!entry) return null;
    if (!f.fabao.owned.includes(entry.id)) f.fabao.owned.push(entry.id);
    try { this.world?.d?.guide?.hint?.(p, 'xiuxian_fabao'); } catch (err) { swallow('fanren.unlockTreasure', err); /* 提示為選配 */ }
    return entry;
  },

  hasTreasureItem(p, entry) {
    if (!entry) return false;
    const keys = new Set([entry.item, ...(entry.extraItems || [])].filter(Boolean).map(shortKey));
    for (const k of keys) if (this.findItemInInv(p, k)) return true;
    return false;
  },

  // ---------- 神識御寶：法寶實戰 ----------
  // 預設自動出手；只有玩家下過 fabao auto off 才停。
  fabaoAuto(p) {
    const fab = this.ensure(p).fabao;
    return fab.autoSet ? !!fab.auto : true;
  },

  // 目前可出手的法寶：輪盤前 N 件（N 依境界，有設定順序者依序），外加本命大庚劍陣。
  combatTreasures(p) {
    const st = this.treasureStats(p);
    if (!st.activeLimit) return [];
    const fab = this.ensure(p).fabao;
    const order = [...(fab.autoOrder || []).filter((n) => fab.wheel.includes(n)), ...fab.wheel];
    const list = [...new Set(order)].map((n) => resolveWheelEntry(n))
      .filter((e) => e && FABAO_EFFECTS[e.id] && this.ownsTreasure(p, e) && !(e.minLevel && this.levelOf(p) < e.minLevel))
      .slice(0, st.activeLimit)
      .map((e) => ({ id: e.id, name: e.name, effect: FABAO_EFFECTS[e.id] }));
    const natal = fab.natal;
    if (natal.unlocked && natal.temper >= 3) {
      list.push({ id: 'natal', name: DAGENG_ARRAY.name, effect: { type: 'strike', mult: DAGENG_ARRAY.base + DAGENG_ARRAY.perTemper * (natal.temper - 3), cd: DAGENG_ARRAY.cd } });
    }
    return list;
  },

  // 法寶傷害加成：神識海銀月、梵聖涅槃三變、第二本命靈寶、大乘四寶齊出。
  fabaoBonus(p) {
    let pct = Number(this.passive(p)?.fabao) || 0;
    if (p.fanren?.lingjie?.nirvanaThree) pct += 10;
    if (p.fanren?.fabao?.natal2) pct += 15;
    if (this.treasureStats(p).activeLimit >= 4 && this.ensure(p).fabao.wheel.length >= 4) pct += 20;
    return 1 + pct / 100;
  },

  treasureCooldown(p, id) {
    return Math.max(0, Math.ceil(((p._fabaoCd?.[id] || 0) - this.world.pulses) / 8));
  },

  // 護體與回復類在用不上時不出手，輪給下一件。
  treasureUseful(p, action) {
    const e = action.effect;
    if (e.type === 'ward') return !(p._fabaoWard?.until > this.world.pulses);
    if (e.type === 'restore') return (e.hp && p.hp < p.maxHp * 0.85) || (e.neili && p.neili < p.maxNeili * 0.7);
    if (e.type === 'haste') return Object.values(p.cooldowns || {}).some((t) => t > this.world.pulses);
    return true;
  },

  fireTreasure(p, t, action, combat) {
    const w = this.world;
    const e = action.effect;
    const room = p.room();
    const say = (text) => combat.msg(room, `{HIY}【神識御寶】{NOR}${text}`, p, t);
    (p._fabaoCd ||= {})[action.id] = w.pulses + e.cd * 8;
    p._fabaoAt = w.pulses;
    if (e.type === 'ward') {
      p._fabaoWard = { until: w.pulses + e.rounds * 8, reduce: e.reduce, name: action.name };
      say(`$N祭出【${action.name}】，寶光護住周身（減傷 ${Math.round(e.reduce * 100)}%）。`);
      return;
    }
    if (e.type === 'restore') {
      if (e.hp) p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * e.hp));
      if (e.neili) p.neili = Math.min(p.maxNeili, p.neili + Math.round(p.maxNeili * e.neili));
      say(`$N催動【${action.name}】，靈氣反哺己身（${e.hp ? '氣血' : '內力'}回復）。`);
      w.d.login?.sendVitals?.(p);
      return;
    }
    if (e.type === 'haste') {
      for (const k of Object.keys(p.cooldowns || {})) p.cooldowns[k] -= e.rounds * 8;
      say(`$N點燃【${action.name}】，歲月流轉，絕招冷卻縮短。`);
      return;
    }
    const power = Math.max(1, Number(w.d.skills.power(p)) || 1);
    const dmg = combat.mitigate(Math.round((power * 0.8 + 50) * e.mult * this.fabaoBonus(p)), t); // 量測約佔玩家輸出 15～35%
    const sealed = e.type === 'seal' && w.rng.chance(t.rank === 'boss' ? 0.4 : 1);
    if (sealed) t.busy = Math.max(Number(t.busy) || 0, 1);
    if (action.id === 'wuse-bingyan') {
      say(`$N催動魔焰法寶【${action.name}】，融合蠻荒天地奇寒的五色冰焰席捲四方，直撲$n，造成 {HIR}${dmg}{NOR} 點極寒傷害${sealed ? '，並將其凍封一回合' : ''}！`);
    } else {
      say(`$N祭出【${action.name}】轟向$n，造成 {HIR}${dmg}{NOR} 點傷害${sealed ? '，並將其鎮住一回合' : ''}！`);
    }
    combat.receiveDamage(t, dmg, p, { cat: 'spells', source: 'fabao', fx: { cat: 'spells', special: action.name } });
    if (action.id === 'wuse-bingyan' && !t.dead && t.unconscious <= 0) combat.triggerWuxingAwe?.(p, t);
  },

  // 玩家回合結束時由戰鬥系統呼叫：每回合至多一次。
  treasureRound(p, combat) {
    if (!p?.isPlayer || p.ghost || !this.fabaoAuto(p) || !this.canUseSystems(p)) return false;
    if (p._fabaoAt !== undefined && this.world.pulses - p._fabaoAt < 8) return false;
    const t = p.targets.find((x) => x && x.env && !x.dead && x.unconscious <= 0 && x.room() === p.room());
    if (!t) return false;
    const list = this.combatTreasures(p);
    for (let i = 0; i < list.length; i++) {
      const idx = ((p._fabaoNext || 0) + i) % list.length;
      const action = list[idx];
      if (this.treasureCooldown(p, action.id) || !this.treasureUseful(p, action)) continue;
      p._fabaoNext = idx + 1;
      this.fireTreasure(p, t, action, combat);
      return true;
    }
    return false;
  },

  // fabao use <法寶>：手動指定本回合出哪一件。
  useTreasure(p, name) {
    const list = this.combatTreasures(p);
    const raw = String(name || '').trim();
    const action = list.find((a) => a.name === raw || a.id === raw || resolveWheelEntry(raw)?.id === a.id);
    if (!action) return `「${raw || '？'}」目前不能出手。可出手：${list.map((a) => a.name).join('、') || '（無：須結丹以上並將持有的法寶祭入輪盤）'}。\n`;
    const t = p.targets.find((x) => x && x.env && !x.dead && x.unconscious <= 0 && x.room() === p.room());
    if (!t) return '沒有交手中的對手。\n';
    if (p._fabaoAt !== undefined && this.world.pulses - p._fabaoAt < 8) return '這一回合已經御使過法寶了。\n';
    const left = this.treasureCooldown(p, action.id);
    if (left) return `${action.name}還要 ${left} 回合才能再出手。\n`;
    this.fireTreasure(p, t, action, this.world.d.combat);
    return '';
  },

  fabaoIncomingMultiplier(t) {
    const g = t?.isPlayer ? t._fabaoWard : null;
    return g && g.until > this.world.pulses ? 1 - g.reduce : 1;
  },

  ownsTreasure(p, entry) {
    return this.ensure(p).fabao.owned.includes(entry.id) || this.hasTreasureItem(p, entry);
  },

  treasureStats(p) {
    const f = this.ensure(p);
    const L = this.levelOf(p);
    const realm = fanrenRealmOf(L);
    // 結丹 1／元嬰 2／化神～合體 3；大乘（L1688+）解鎖四寶連攜。
    const activeLimit = L >= 1688 ? 4 : L >= 987 ? 3 : realm.id === 'yuanying' ? 2 : realm.id === 'jiedan' ? 1 : 0;
    const natal = { ...f.fabao.natal };
    const natal2 = f.fabao.natal2 ? { ...f.fabao.natal2 } : null;
    return {
      activeLimit,
      chainLimit: activeLimit,
      realm: realm.id,
      nativeBonus: 40,
      nativeTargets: ['魔修', '五子同心魔'],
      natalSword: natal,
      natal: natal,
      natal2,
      natalSlots: [natal, natal2],
      natalSlotLimit: 2,
      temper: natal.temper,
      dageng: natal.temper >= 3,
      bixie: natal.temper >= 5,
      dagengUnlocked: natal.temper >= 3,
      bixieUnlocked: natal.temper >= 5,
      wheel: [...f.fabao.wheel],
      wheelLimit: 6,
      used: f.fabao.wheel.length,
      auto: !!f.fabao.auto,
      owned: [...f.fabao.owned],
      choices: this.wheelChoices(p).map((w) => w.name),
    };
  },

  fabaoText(p) {
    const f = this.ensure(p);
    const st = this.treasureStats(p);
    const n = f.fabao.natal;
    const n2 = f.fabao.natal2;
    const choices = this.wheelChoices(p);
    const lines = [
      `【本命法寶・${n.name}】`,
      `  ${n.count === 72 ? '七十二口' : `${n.count}口`}${n.name}｜溫養 ${n.temper}/5｜${n.temper >= 5 ? '辟邪神雷已解鎖' : n.temper >= 3 ? '大庚劍陣已解鎖（辟邪神雷待溫養至 5）' : '尚未解鎖大庚劍陣（溫養 3 解鎖）'}`,
      `  本命劍對魔修與五子同心魔威力 +${st.nativeBonus}%；溫養不掉落。`,
      `【第二本命槽（本命槽 ${n2 ? 2 : 1}/2）】`,
      `  ${n2 ? `${n2.name}（${n2.tier === 'immortal' ? '仙器預留' : '玄天靈寶'}）` : '（空）— 大乘可於此溫養本命玄天靈寶；fabao natal <法寶> 設置、fabao natal clear 卸下。'}`,
      '【法寶輪盤（6 格）】',
      ...Array.from({ length: 6 }, (_, i) => {
        const nm = f.fabao.wheel[i];
        const e = nm ? FABAO_EFFECTS[resolveWheelEntry(nm)?.id] : null;
        return `  第 ${i + 1} 格：${nm ? `${nm}（${effectText(e)}）` : '（空）'}`;
      }),
      `  戰鬥：自動御使${this.fabaoAuto(p) ? '開啟' : '關閉'}；每回合一次，本回合可出手：${this.combatTreasures(p).map((a) => a.name).join('、') || '（無）'}。手動：fabao use <法寶>。`,
      `  目前已祭出 ${f.fabao.wheel.length}/6 件；依境界可同時御使 ${st.activeLimit} 件（結丹 1／元嬰 2／化神～合體 3／大乘 4 寶連攜；目前 ${st.realm}）。`,
      `  自動輪轉（auto）：${f.fabao.auto ? '開啟' : '關閉'}；autoOrder：${(f.fabao.autoOrder || []).length ? f.fabao.autoOrder.join(' → ') : '（未設定）'}；每回合免費副動作／連攜只以狀態與說明呈現，不改戰鬥。`,
      '  可祭出：' + choices.map((w) => w.name).join('、') + '（需持有對應靈寶或已解鎖 progress）。',
      '  用法：fabao equip [1-6] <法寶>｜fabao unequip <法寶>｜fabao temper｜fabao natal <法寶>｜fabao auto on|off 或 fabao auto 虛天鼎,風雷翅｜fabao list｜guide fabao。',
    ];
    return lines.join('\n') + '\n';
  },

  fabao(p, arg, extra) {
    { const __guard = this.systemGuard(p); if (__guard) return __guard; }
    if (extra !== undefined && arg !== undefined) arg = `${arg} ${extra}`;
    const f = this.ensure(p);
    const raw = String(arg || '').trim();
    if (!raw || /^(status|狀態|状态|show)$/i.test(raw)) return this.fabaoText(p);
    const parts = raw.split(/\s+/);
    const head = parts[0];
    const rest = parts.slice(1).join(' ').trim();
    if (/^(list|列表|可祭出|help|說明)$/i.test(head)) {
      const list = this.wheelChoices(p).map((w) => ({ w, held: this.ownsTreasure(p, w) })).sort((a, b) => b.held - a.held);
      return '【法寶輪盤可祭出清單】（★＝持有）\n' + list.map(({ w, held }) => `  ${held ? '★' : ' '} ${w.id}（${w.name}）｜${w.desc}｜出手：${effectText(FABAO_EFFECTS[w.id])}`).join('\n') + '\n';
    }
    if (/^(natal|本命|第二本命|natal2)$/i.test(head)) {
      if (!rest || /^(clear|off|none|卸下|清空)$/i.test(rest)) {
        if (!f.fabao.natal2) return '第二本命槽目前是空的。\n';
        const old = f.fabao.natal2.name;
        f.fabao.natal2 = null;
        return `已卸下第二本命槽的【${old}】。\n`;
      }
      return this.setSecondNatal(p, rest);
    }
    if (/^(temper|溫養|温养|淬煉|淬炼)$/i.test(head)) {
      const n = f.fabao.natal;
      if (n.temper >= 5) return '青竹蜂雲劍已溫養至 5 級，大庚劍陣與辟邪神雷皆已解鎖，無法再溫養。\n';
      n.temper = Math.min(5, n.temper + 1);
      n.unlocked = true;
      n.dageng = n.temper >= 3;
      n.bixie = n.temper >= 5;
      let extra = '';
      if (n.temper === 3) extra = ' 大庚劍陣已解鎖！';
      if (n.temper === 5) extra = ' 辟邪神雷已解鎖！';
      try { this.world?.d?.guide?.hint?.(p, 'xiuxian_fabao'); } catch (err) { swallow('fanren.fabao', err); /* 提示為選配 */ }
      return `青竹蜂雲劍溫養提升至 ${n.temper}/5（不掉落）。${extra}\n`;
    }
    if (/^(auto|自動|自动|輪轉|轮转)$/i.test(head)) {
      const v = rest.toLowerCase();
      if (!v) return `法寶自動輪轉目前為 ${this.fabaoAuto(p) ? '開啟' : '關閉'}；autoOrder：${(f.fabao.autoOrder || []).join(' → ') || '（未設定）'}；用法 fabao auto on|off 或 fabao auto 虛天鼎,風雷翅／fabao auto 1,2,3。\n`;
      if (/^(on|開|开|true|1|啟用|启用)$/i.test(v)) { f.fabao.auto = true; f.fabao.autoSet = true; return '法寶輪盤自動御使已開啟：戰鬥中每回合自動出手一件。\n'; }
      if (/^(off|關|关|false|0|停用|關閉|关闭)$/i.test(v)) { f.fabao.auto = false; f.fabao.autoSet = true; return '法寶輪盤自動御使已關閉；戰鬥中改用 fabao use <法寶> 手動出手。\n'; }
      const resolved = [];
      for (const tok of rest.split(/[,，、\s]+/).map((x) => x.trim()).filter(Boolean)) {
        let e = resolveWheelEntry(tok);
        if (!e && /^[1-6]$/.test(tok)) {
          const nm = f.fabao.wheel[Number(tok) - 1];
          if (nm) e = resolveWheelEntry(nm);
        }
        if (e && !resolved.includes(e.name)) resolved.push(e.name);
      }
      if (!resolved.length) return '用法：fabao auto on|off；或 fabao auto 虛天鼎,風雷翅／fabao auto 1,2,3（以輪盤槽位或法寶名設定順序，不存在者略過）。\n';
      f.fabao.autoOrder = resolved;
      return `法寶輪盤自動輪轉順序已設為：${resolved.join(' → ')}（auto ${f.fabao.auto ? '開啟' : '關閉'}；不存在的法寶已略過）。\n`;
    }
    if (/^(use|御使|催動|催动)$/i.test(head)) return this.useTreasure(p, rest);
    if (/^(equip|裝備|装备|祭出|裝配|装配|裝備法寶)$/i.test(head)) {
      if (!rest) return '用法：fabao equip [1-6] <法寶名>（可祭出的法寶見 fabao list）；未指定槽位會自動找空槽。\n';
      const m = rest.match(/^([1-6])\s+(.+)$/);
      if (m) return this.equipTreasure(p, m[2].trim(), Number(m[1]));
      return this.equipTreasure(p, rest);
    }
    if (/^(unequip|卸下|收起|卸除)$/i.test(head)) {
      if (!rest) return '用法：fabao unequip <法寶名>。\n';
      return this.unequipTreasure(p, rest);
    }
    if (resolveWheelEntry(raw)) return this.equipTreasure(p, raw);
    return `不認識的法寶指令：${raw}。用法：fabao｜fabao temper｜fabao equip <法寶>｜fabao auto on|off｜fabao list。\n`;
  },

  equipTreasure(p, name, slot = null) {
    const f = this.ensure(p);
    const entry = resolveWheelEntry(name);
    if (!entry) {
      const held = this.wheelChoices(p).filter((w) => this.ownsTreasure(p, w)).map((w) => w.name);
      return `沒有「${name}」這件法寶。你目前可祭出：${held.join('、') || '（尚無）'}；全部清單見 fabao list。\n`;
    }
    if (entry.minLevel && this.levelOf(p) < entry.minLevel) {
      return `【境界不足】${entry.name} 須達 L${entry.minLevel} 方能祭入輪盤（目前 L${this.levelOf(p)}）。\n`;
    }
    if (f.fabao.wheel.includes(entry.name)) return `${entry.name} 已在法寶輪盤中（${f.fabao.wheel.length}/6）。\n`;
    const owned = f.fabao.owned.includes(entry.id);
    const hasItem = this.hasTreasureItem(p, entry);
    if (!owned && !hasItem) {
      const need = entry.item ? `${this.itemName(entry.item)}（${entry.item}）` : '對應靈寶';
      const where = entry.id === 'xuantian-zhanling'
        ? '玄天斬靈劍為終局玄天靈寶，須達大乘（L1688+）並於魔劫終局取得或由玄天劍靈認主。'
        : WHEEL.some((x) => x.id === entry.id)
          ? '虛天殿寶光閣（虛天鼎）、外星海風希洞府（風雷翅）、元磁山秘殿（元磁神山）、小極宮寒驪大殿／虛天殿（乾藍冰焰）、大晉／墜魔谷（山河珠、平天尺）。'
          : `輸入 where ${entry.name} 查掉落與販售地點。`;
      return `你尚未持有或解鎖${entry.name}（需 ${need}，或先透過劇情解鎖 progress）；無法祭入輪盤。\n  可取得地點：${where}\n  輸入 guide fabao 查看法寶玩法與取得方式。\n`;
    }
    const hasSlot = Number.isInteger(slot);
    let placed = f.fabao.wheel.length + 1;
    if (hasSlot) {
      if (slot < 1 || slot > 6) return '槽位必須是 1–6：fabao equip 1 虛天鼎。\n';
      placed = slot;
      const i = slot - 1;
      if (i < f.fabao.wheel.length) {
        const old = f.fabao.wheel[i];
        f.fabao.wheel[i] = entry.name;
        try { this.world?.d?.guide?.hint?.(p, 'xiuxian_fabao'); } catch (err) { swallow('fanren.equipTreasure', err); /* 選配 */ }
        return `已將【${entry.name}】祭入法寶輪盤第 ${slot} 格${old ? `（替換下${old}）` : ''}（${f.fabao.wheel.length}/6）；依境界可同時御使 ${this.treasureStats(p).activeLimit} 件。\n`;
      }
    } else {
      if (f.fabao.wheel.length >= 6) return `法寶輪盤已滿（6/6）；請先 fabao unequip <法寶> 或 fabao equip <1-6> <法寶> 替換。\n`;
      placed = f.fabao.wheel.length + 1;
    }
    f.fabao.wheel.push(entry.name);
    try { this.world?.d?.guide?.hint?.(p, 'xiuxian_fabao'); } catch (err) { swallow('fanren.equipTreasure', err); /* 選配 */ }
    return `已將【${entry.name}】祭入法寶輪盤${f.fabao.wheel.length === 6 ? '第 6 格' : ''}（${f.fabao.wheel.length}/6；本次第 ${placed} 格）；依境界可同時御使 ${this.treasureStats(p).activeLimit} 件。\n`;
  },

  unequipTreasure(p, name) {
    const f = this.ensure(p);
    const entry = resolveWheelEntry(name);
    if (!entry) return `沒有「${name}」這件法寶。\n`;
    const i = f.fabao.wheel.indexOf(entry.name);
    if (i < 0) return `${entry.name} 目前不在法寶輪盤中。\n`;
    f.fabao.wheel.splice(i, 1);
    return `已從法寶輪盤收起【${entry.name}】（目前 ${f.fabao.wheel.length}/6）。\n`;
  },

  // 靈界篇：第二本命槽僅供本命玄天靈寶（玄天斬靈劍）入駐；第一本命槽保留青竹蜂雲劍。
  setSecondNatal(p, name, opts = {}) {
    const f = this.ensure(p);
    const raw = String(name || '').trim();
    if (!raw || /^(off|clear|none|卸下|清空)$/i.test(raw)) {
      f.fabao.natal2 = null;
      return '已清空第二本命槽。\n';
    }
    const entry = resolveWheelEntry(raw);
    if (!entry || entry.id !== 'xuantian-zhanling') {
      return `第二本命槽只接受本命玄天靈寶「玄天斬靈劍」；「${raw}」不可入駐（青竹蜂雲劍已佔第一本命槽）。\n`;
    }
    if (!opts.force) {
      const L = this.levelOf(p);
      if (L < 1688) return `【境界不足】第二本命槽於大乘期（L1688+）開啟；玄天斬靈劍須達大乘方能入駐（目前 L${L}）。\n`;
      const owned = f.fabao.owned.includes(entry.id);
      const hasItem = this.hasTreasureItem(p, entry);
      if (!owned && !hasItem) return `你尚未持有玄天斬靈劍（${entry.item}），無法入駐第二本命槽；可於魔劫終局取得，或先以 fabao equip 玄天斬靈劍確認。\n`;
    }
    f.fabao.natal2 = { id: entry.id, name: entry.name, item: entry.item, tier: entry.tier || 'immortal', unlocked: true };
    return `已將【${entry.name}】入駐第二本命槽（本命槽 2/2）；玄天斬靈劍與六格法寶輪盤、驚蟄十二變共鳴。\n`;
  },

  // 道具驅動提示：玩家撿到、買到或兌換傀儡核心、法寶輪盤／靈寶或溫養靈材時主動提示指令。
  hintItemAcquired(p, it) {
    if (!p?.tell || !it) return null;
    const pid = String(it.protoId || it.id || '');
    try { this.world?.d?.renjie?.checkQuhunPrompt?.(p, pid); } catch (err) { swallow('fanren.hintItemAcquired', err); /* 選配 */ }
    const key = shortKey(pid);
    const proto = it.proto || this.world?.protos?.get(pid) || {};
    const name = it.name || proto.name || key;
    const puppetUnit = it.puppetCore || proto.puppetCore || (key === 'yingang-lingxin' ? 'yinguang-kuilei' : key === 'xiedaoren-core' ? 'xiedaoren' : (key === 'wood-puppet-core' || key === 'iron-puppet-core' || key === 'jingang-lingxin') ? 'dayan-gukui' : null);
    if (puppetUnit || it.puppetTome || proto.puppetTome) {
      const unitName = resolveUnitEntry(puppetUnit)?.name || '傀儡';
      const cmd = (it.puppetTome || proto.puppetTome) ? 'deploy 2 五子同心魔' : `deploy 1 ${unitName}`;
      const msg = `{HIC}【提示】獲得「${name}」：可輸入 {HIY}${cmd}{HIC}（或 deploy list）部署傀儡協戰！{NOR}\n`;
      p.tell(msg);
      return 'deploy';
    }
    const isWheel = [...WHEEL, ...LINGJIE_EXTRA_WHEEL].some((e) => [e.item, ...(e.extraItems || [])].filter(Boolean).map(shortKey).includes(key));
    if (isWheel || it.treasure || proto.treasure || pid.startsWith('w-lingjie-treasure/')) {
      const msg = `{HIC}【提示】獲得「${name}」：可輸入 {HIY}fabao equip ${name}{HIC}（或 fabao list）祭入法寶輪盤，亦可 wield ${name} 裝備！{NOR}\n`;
      p.tell(msg);
      return 'fabao-equip';
    }
    if (it.fabaoTemper || proto.fabaoTemper || ['fabao-temper-stone', 'xuantian-canpian', 'lingmu-jing', 'xuantie-jing'].includes(key)) {
      const msg = `{HIC}【提示】獲得「${name}」：可輸入 {HIY}fabao temper{HIC} 溫養本命法寶（或於百造閣／坊市交易）！{NOR}\n`;
      p.tell(msg);
      return 'fabao-temper';
    }
    return null;
  },

  // ---------- 綜合狀態 ----------
  status(p) {
    const f = this.ensure(p);
    this.syncBottle(p);
    const L = this.levelOf(p);
    const realm = fanrenRealmOf(L);
    const root = this.rootOf(p);
    const st = this.treasureStats(p);
    const lines = [
      '═══ 《凡人修仙傳・人界篇》修仙狀態 ═══',
      `  所在界域：${AURAS[this.auraOf(p)]?.name || this.auraOf(p)}（aura=${this.auraOf(p)}）｜修仙系統：${this.canUseSystems(p) ? '開啟' : '關閉（純武俠）'}`,
      `  等級：${L}｜境界：${fanrenStageOf(L)}（${realm.name}・${realm.id}）｜靈根：${root ? `${root.name}（${root.rate} 倍・純度 ${this.purityOf(p)}%）` : '尚未測靈根'}${planeSuppressionFor(p).tag ? `｜{HIY}${planeSuppressionFor(p).tag}{NOR}（實戰有效 L${planeSuppressionFor(p).effectiveLevel}）` : ''}`,
      `  武道真元抗性：${this.martialResistance(p)}（丹武中轉 15% 折算）｜混元減傷：${(this.hybridDamageReduction(p) * 100).toFixed(1)}%`,
      `  掌天瓶：綠液 ${f.bottle.liquid}/${BOTTLE_CAP} 滴｜靈草：未催熟 ${this.countItem(p, 'lingcao')}｜百年 ${this.countItem(p, 'lingcao-100')}｜千年 ${this.countItem(p, 'lingcao-1000')}`,
      '  化身槽：' + f.slots.map((s, i) => `第${i + 1}槽 ${s ? `${s.name} ${s.hp}/${s.maxHp}` : '空'}`).join('｜'),
      `  靈獸：出戰 ${f.pets.active || '無'}｜神識海 ${f.pets.sea.length ? f.pets.sea.join('、') : '空'}（${f.pets.sea.length}/2）`,
      `  法寶：本命 ${f.fabao.natal.name}（72 口・溫養 ${f.fabao.natal.temper}/5）｜輪盤 ${f.fabao.wheel.length}/6（${f.fabao.wheel.join('、') || '空'}）｜可御使 ${st.activeLimit} 件`,
      `  驚蟄十二變：${this.canJingzheTransform(p) ? '靈界靈氣充盈，可啟動完整變身' : '此界靈氣不足以啟動完整變身（canJingzheTransform=false）；真靈古羽／精血殘片留待獨立靈界解鎖'}。`,
      `  飛昇資格：${this.hasAscendQualification(p) ? '已達成（可 ascend export 匯出玉簡）' : '未達成'}｜${this.ascendRequirementsText(p)}`,
    ];
    if (this.world?.d?.lingjie?.isActive?.(p)) lines.push(this.world.d.lingjie.briefLine(p));
    return lines.join('\n') + '\n';
  },

  // ---------- 飛昇玉簡 ----------
  hasAscendQualification(p) {
    if (!p) return false;
    const L = this.levelOf(p);
    const done = p.quests?.linesDone || p.quests?.done || [];
    const storyDone = Array.isArray(done) && (done.includes('w-fanren-jixiao') || done.includes('w-fanren-feisheng') || done.includes('w-fanren-ascend'));
    return L >= 987 && storyDone;
  },

  ascendRequirementsText(p) {
    const L = this.levelOf(p);
    const done = p.quests?.linesDone || p.quests?.done || [];
    const storyDone = Array.isArray(done) && (done.includes('w-fanren-jixiao') || done.includes('w-fanren-feisheng') || done.includes('w-fanren-ascend'));
    if (L >= 987 && storyDone) return '等級與《小極宮空間裂隙》皆已圓滿。';
    const miss = [];
    if (L < 987) miss.push(`等級 ${L}/987（需化神初期）`);
    if (!storyDone) miss.push('未完成《小極宮空間裂隙》（w-fanren-jixiao）');
    return '尚缺：' + miss.join('；');
  },

  ascendStatus(p) {
    const f = this.ensure(p);
    const L = this.levelOf(p);
    const root = this.rootOf(p);
    return [
      '【飛昇玉簡・資格】',
      `  等級：${L} / 987（化神初期門檻）｜境界：${fanrenStageOf(L)}`,
      `  主線：${(p.quests?.linesDone || p.quests?.done || []).includes('w-fanren-jixiao') ? '《小極宮空間裂隙》已完成' : '需完成《小極宮空間裂隙》（w-fanren-jixiao）'}`,
      `  靈根：${root ? `${root.name}（${root.rate} 倍）` : '尚未測靈根'}`,
      `  飛昇資格：${this.hasAscendQualification(p) ? '已達成' : '未達成'}｜${this.ascendRequirementsText(p)}`,
      '  驚蟄十二變：人界無法啟動完整變身；真靈古羽／精血殘片留在背包，飛昇後解鎖。',
      '  用法：ascend export 匯出玉簡｜ascend verify <json>（或 ascend verify last）｜ascend inspect <json>。',
      '  玉簡 HMAC-SHA256 白名單只帶修仙進度與下界武道真意，不帶武俠招式／裝備／銀兩。',
    ].join('\n') + '\n';
  },

  buildPayload(p) {
    const f = this.ensure(p);
    this.syncBottle(p);
    const L = this.levelOf(p);
    const realm = fanrenRealmOf(L);
    const root = this.rootOf(p);
    const st = this.treasureStats(p);
    const invShort = this.itemShortKeys(p);
    const titles = Array.isArray(p.titles) ? p.titles : [];
    const keptTitle = KEPT_TITLE_PRIORITY.find((t) => titles.includes(t)) || titles[0] || null;
    const legacyMarks = LEGACY_MARKS.filter((m) => invShort.has(m.key)).map((m) => ({ id: m.id, name: m.name, title: m.title, passive: m.passive }));
    const spiritItems = [...new Set([
      ...SPIRIT_ITEM_KEYS.filter((k) => invShort.has(k)),
      ...legacyMarks.flatMap((m) => [m.id, m.key]),
    ])];
    const owned = f.fabao.owned || [];
    const wheel = f.fabao.wheel || [];
    // 飛昇繼承清單：除已解鎖 progress 外，也把現行輪盤法寶、由靈物推得的法寶全部列出，
    // 讓只讀 wheel／owned 的舊版也能全額交接（v101 前向相容；不影響既有白名單）。
    const inheritedOwned = new Set(owned);
    const addInherited = (x) => {
      const e = resolveWheelEntry(x);
      if (e) inheritedOwned.add(e.id);
    };
    for (const nm of wheel) addInherited(nm);
    if (invShort.has('xu-tian-ding') || wheel.includes('虛天鼎')) addInherited('xutian-ding');
    if (invShort.has('fenglei-chi') || wheel.includes('風雷翅')) addInherited('fenglei-chi');
    if (invShort.has('ganlan-bingyan') || wheel.includes('乾藍冰焰')) addInherited('ganlan-bingyan');
    if (invShort.has('yuanci-shenguang-jade') || invShort.has('wuxing-zhibao') || owned.includes('yuanci-shenshan') || wheel.includes('元磁神山')) addInherited('yuanci-shenshan');
    const natal = f.fabao.natal;
    return {
      level: L,
      realm: { id: realm.id, name: realm.name, stage: fanrenStageOf(L), substage: fanrenStageOf(L).slice(realm.name.length) || fanrenStageOf(L) },
      linggen: root ? { id: root.id, name: root.name, type: root.type, purity: this.purityOf(p), rate: root.rate } : null,
      bottle: { liquid: f.bottle.liquid, lastPulse: f.bottle.lastPulse, cap: BOTTLE_CAP },
      natalSword: {
        name: natal.name, count: natal.count, temper: natal.temper,
        unlocked: !!natal.unlocked || natal.temper > 0,
        dageng: natal.temper >= 3, bixie: natal.temper >= 5,
      },
      treasures: {
        wheel: [...wheel],
        owned: [...inheritedOwned],
        xutian: !!(owned.includes('xutian-ding') || invShort.has('xu-tian-ding') || wheel.includes('虛天鼎')),
        yuanci: !!(owned.includes('yuanci-shenshan') || invShort.has('yuanci-shenguang-jade') || invShort.has('wuxing-zhibao') || wheel.includes('元磁神山')),
        ganlan: !!(invShort.has('ganlan-bingyan') || owned.includes('ganlan-bingyan') || wheel.includes('乾藍冰焰')),
        fenglei: !!(invShort.has('fenglei-chi') || owned.includes('fenglei-chi') || wheel.includes('風雷翅')),
      },
      puppets: f.slots.map((s) => (s ? { unit: s.unit, name: s.name, hp: s.hp, maxHp: s.maxHp } : null)),
      pets: { active: f.pets.active || null, sea: [...f.pets.sea] },
      spiritItems,
      legacyMarks,
      keptTitle,
      legacyPassive: { ...LEGACY_PASSIVE },
    };
  },

  filteredSummary(p) {
    const skills = p?.skills && typeof p.skills === 'object' ? Object.values(p.skills).filter((v) => Number(v) > 0).length : 0;
    const items = (p?.inv || []).filter((it) => it.type === 'weapon' || it.type === 'armor' || it.weapon || it.armor || it.equipped).length;
    return { martialSkills: skills, martialItems: items, gold: Number(p?.gold) || 0 };
  },

  exportJade(p, secret = ASCEND_SECRET) {
    if (!this.hasAscendQualification(p)) return null;
    const f = this.ensure(p);
    const payload = this.buildPayload(p);
    const hmac = hmacSha256Hex(secret, canonicalJson(payload));
    const jade = JSON.stringify({
      // 純靈界的玉簡用不含舊字樣的格式名；兩種都收。
      format: this.world.pureLingjie ? PURE_ASCEND_FORMAT : ASCEND_FORMAT,
      version: ASCEND_VERSION,
      hmac,
      payload,
      filtered: this.filteredSummary(p),
    });
    f.lastJade = jade;
    return jade;
  },

  verifyJade(json, secret = ASCEND_SECRET) {
    let obj = json;
    if (typeof json === 'string') {
      try { obj = JSON.parse(json); } catch { return { ok: false, error: '不是有效的飛昇玉簡 JSON。' }; }
    }
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return { ok: false, error: '飛昇玉簡內容格式不正確。' };
    if (obj.format !== ASCEND_FORMAT && obj.format !== PURE_ASCEND_FORMAT) return { ok: false, error: `飛昇玉簡格式不符（format 應為 ${PURE_ASCEND_FORMAT}）。` };
    if (obj.version !== ASCEND_VERSION) return { ok: false, error: `不支援的玉簡版本：${obj.version}。` };
    if (!obj.payload || typeof obj.payload !== 'object' || Array.isArray(obj.payload)) return { ok: false, error: '飛昇玉簡缺少 payload。' };
    if (typeof obj.hmac !== 'string' || !/^[0-9a-f]+$/i.test(obj.hmac)) return { ok: false, error: '飛昇玉簡缺少有效的 HMAC。' };
    const expect = hmacSha256Hex(secret, canonicalJson(obj.payload));
    if (obj.hmac.toLowerCase() !== expect) return { ok: false, error: 'HMAC 驗證失敗：玉簡內容已被竄改，或使用了不同的密鑰。' };
    return { ok: true, payload: migrateLeakedNames(obj.payload), filtered: obj.filtered || null };
  },

  inspectText(payload) {
    if (!payload || typeof payload !== 'object') return '（無 payload）\n';
    const root = payload.linggen ? `${payload.linggen.name}（${payload.linggen.rate} 倍・純度 ${payload.linggen.purity ?? 100}%）` : '未測';
    const wheel = Array.isArray(payload.treasures?.wheel) ? payload.treasures.wheel.join('、') || '空' : '空';
    const sea = Array.isArray(payload.pets?.sea) ? payload.pets.sea.join('、') || '空' : '空';
    return [
      '【飛昇玉簡內容】',
      `  等級：${payload.level}｜境界：${payload.realm?.name || '?'}（${payload.realm?.stage || '?'}）｜靈根：${root}`,
      `  掌天瓶：${payload.bottle?.liquid ?? 0}/${payload.bottle?.cap ?? BOTTLE_CAP} 滴`,
      `  本命劍：${payload.natalSword?.name || '青竹蜂雲劍'}（${payload.natalSword?.count ?? 72} 口・溫養 ${payload.natalSword?.temper ?? 0}/5）`,
      `  法寶輪盤：${wheel}｜元磁：${payload.treasures?.yuanci ? '有' : '無'}｜乾藍：${payload.treasures?.ganlan ? '有' : '無'}｜風雷翅：${payload.treasures?.fenglei ? '有' : '無'}`,
      `  傀儡：${(payload.puppets || []).map((x, i) => `第${i + 1}槽 ${x ? `${x.name} ${x.hp}/${x.maxHp}` : '空'}`).join('｜')}`,
      `  靈獸：出戰 ${payload.pets?.active || '無'}｜神識海 ${sea}`,
      `  靈物：${(payload.spiritItems || []).join('、') || '無'}｜保留稱號：${payload.keptTitle || '無'}`,
      `  丹武印記：${(payload.legacyMarks || []).map((m) => `${m.name}（${m.passive}）`).join('、') || '無'}`,
      `  下界武道真意：${payload.legacyPassive?.name || '下界武道真意'}（${payload.legacyPassive?.effect || '初入靈界神識／體魄 +5%'}）`,
    ].join('\n') + '\n';
  },

  /**
   * ascend 指令的 daemon 端入口；回傳要顯示的文字。
   * export 成功時只回傳純 JSON 字串（前面不加任何提示文字）。
   */
  ascend(p, arg) {
    const f = this.ensure(p);
    const raw = String(arg || '').trim();
    const parts = raw ? raw.split(/\s+/) : [];
    const sub = parts[0] || 'status';
    const rest = raw.slice(sub.length).trim();
    // 《靈界篇》續作入口：在本傳 ascend 指令下直接承接匯入、預設飛昇與本土凡人三種出身。
    const LJ = this.world?.d?.lingjie;
    if (LJ?.isActive?.(p)) {
      if (/^(check|檢查|检查|資格|资格)$/i.test(sub)) return LJ.ascendCheckText(p);
      if (/^(start|飛昇|飞升|渡劫|飛昇雷劫)$/i.test(sub)) return LJ.startAscension(p);
      if (/^(exchange|兌換|兑换)$/i.test(sub)) return LJ.exchangeXianyuan(p, rest);
      return LJ.statusText(p);
    }
    if (LJ) {
      if (/^(import|匯入|导入|匯入玉簡|匯入玉简|讀取玉簡)$/i.test(sub)) {
        if (LJ.isActive(p)) return '你已在靈界篇續作之中，無須重複匯入飛昇玉簡。\n';
        return LJ.importJadeCommand(p, rest);
      }
      if (/^(new|newgame|新檔|新档|預設飛昇|预设飞升)$/i.test(sub)) {
        if (LJ.isActive(p)) return '你已在靈界篇續作之中，無須重新開檔；輸入 lingjie status 查看續作狀態。\n';
        const out = LJ.startAscended(p, rest);
        return out;
      }
      if (/^(mortal|local|凡人|本土|靈界凡人|灵界凡人)$/i.test(sub)) {
        if (LJ.isActive(p)) return '你已在靈界篇續作之中，無須重新開檔；輸入 lingjie status 查看續作狀態。\n';
        return LJ.startLocal(p, rest);
      }
    }
    if (/^(status|check|資格|资格|state|$)/i.test(sub)) return this.ascendStatus(p);
    if (/^(export|匯出|导出|產生|生成)$/i.test(sub)) {
      if (!this.hasAscendQualification(p)) return `【飛昇資格未滿】空間風暴極為狂暴，須達化神初期（L987+）並完成《小極宮空間裂隙》方能偷渡靈界。輸入 ascend check 查看目前缺漏條件。（尚未具備飛昇資格，不能匯出玉簡。）\n`;
      const jade = this.exportJade(p);
      if (!jade) return `【飛昇資格未滿】空間風暴極為狂暴，須達化神初期（L987+）並完成《小極宮空間裂隙》方能偷渡靈界。輸入 ascend check 查看目前缺漏條件。（尚未具備飛昇資格，不能匯出玉簡。）\n`;
      return jade;
    }
    if (/^(verify|驗證|验证|核驗|核验)$/i.test(sub)) {
      const input = resolveAscendInput(p, rest);
      if (!input) return 'FAIL：尚未匯出玉簡，或未提供要驗證的玉簡 JSON。用法：ascend verify <json>（或 ascend verify last）。\n';
      const res = this.verifyJade(input);
      if (!res.ok) return `FAIL：${res.error}\n`;
      const pl = res.payload;
      return `OK：飛昇玉簡驗證通過｜等級 ${pl.level}｜靈根 ${pl.linggen?.name || '未測'}｜保留稱號 ${pl.keptTitle || '無'}｜下界武道真意 ${pl.legacyPassive?.name || '下界武道真意'}\n`;
    }
    if (/^(inspect|查看|檢視|检视|內容|内容)$/i.test(sub)) {
      const input = resolveAscendInput(p, rest);
      if (!input) return 'FAIL：尚未匯出玉簡，或未提供要查看的玉簡 JSON。用法：ascend inspect <json>（或 ascend inspect last）。\n';
      const res = this.verifyJade(input);
      if (!res.ok) return `FAIL：${res.error}\n`;
      return this.inspectText(res.payload);
    }
    if (/^(last|上次|最近)$/i.test(sub)) {
      if (!f.lastJade) return '尚未匯出過飛昇玉簡；請先 ascend export。\n';
      const res = this.verifyJade(f.lastJade);
      return res.ok ? this.inspectText(res.payload) : `FAIL：${res.error}\n`;
    }
    return `不認識的飛昇指令：${sub}。用法：ascend [check|status|export|verify <json>|inspect <json>]。\n`;
  },

  // v100：驚蟄十二變——完整真靈法相僅 spirit_rich（獨立靈界）可啟動。
  tryJingzhe(p) {
    if (this.world?.d?.lingjie?.isActive?.(p)) return this.world.d.lingjie.transformStatusText(p);
    if (this.canJingzheTransform(p)) {
      return `【驚蟄十二變】靈界淨土靈氣充盈，真靈法相已可展開；真靈古羽／精血與十二神獸變身全面解鎖（spirit_rich）。\n`;
    }
    const room = p?.room?.();
    const zoneName = this.world?.zones?.get?.(room?.zone || '')?.name || room?.zone || '此界';
    return `【靈氣不足】人界元氣稀薄，無法支撐完整《驚蟄十二變》真靈法相；你目前收集的真靈古羽／精血已安全保存，待飛昇獨立靈界續作後將自動解鎖變身。\n`;
  },
};

export default fanrenDaemon;
// 方便測試／其他模組直接呼叫 HMAC 匯出與驗證；正式流程仍建議經 w.d.fanren。
export const exportJade = (p, secret = ASCEND_SECRET) => fanrenDaemon.exportJade(p, secret);
export const verifyJade = (json, secret = ASCEND_SECRET) => fanrenDaemon.verifyJade(json, secret);
export const martialResistance = (p) => fanrenDaemon.martialResistance(p);
export const hybridDamageReduction = (p) => fanrenDaemon.hybridDamageReduction(p);
export const isBixieTarget = (t) => fanrenDaemon.isBixieTarget(t);
export const bixieMultiplier = (a, t) => fanrenDaemon.bixieMultiplier(a, t);
export const bixieBonus = (a, t) => fanrenDaemon.bixieBonus(a, t);
