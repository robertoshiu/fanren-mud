import { swallow } from '../optional.js';
import { Npc } from '../entity.js';
import { link } from '../text.js';
import { REALMS, realmIndexOfLevel } from '../realms.js';
import { RENJIE_WOMEN, RENJIE_WOMAN_BY_ID } from '../content/renjie-sects.js';
import { LINGJIE_WOMEN, LINGJIE_WOMAN_BY_ID, LINGJIE_STYLE_LABELS } from '../content/lingjie-abyss.js';
import { XIANJIE_WOMEN, XIANJIE_WOMAN_BY_ID, XIANJIE_STYLE_LABELS } from '../content/xianjie-minghan.js';
import {
  ADULT_PARTNER_IDS, RETIRED_PARTNER_IDS, REMOVED_PARTNER_IDS, PARTNER_PERSON_IDS,
} from '../content/partner-roster.js';
import {
  DUAL_CULT_STAGES, DUAL_CULT_PILLS, DUAL_CULT_SCENES, PARTNER_APPEARANCES, partnerAppearanceOf, renderDualCultNarrative,
} from '../content/partner-dualcult-scenes.js';

export { DUAL_CULT_STAGES, DUAL_CULT_SCENES, PARTNER_APPEARANCES, partnerAppearanceOf };

export const DIANFENG_TIERS = Object.freeze([
  { tier: 1, name: '培元固本', level: 20, pct: 0.06 },    // 練氣初期：開卷即可修煉
  { tier: 2, name: '陰陽合鳴', level: 230, pct: 0.12 },   // 築基：開啟特殊體質倍率
  { tier: 3, name: '金丹共鳴', level: 459, pct: 0.18 },
  { tier: 4, name: '顛鳳涅槃', level: 666, pct: 0.25 },   // 元嬰
  { tier: 5, name: '道侶圓滿', level: 987, pct: 0.35 },   // 化神：後備光環 ×1.30
]);
export const JADE_BROKER_KEY = 'tainan-jade-broker';
export const JADE_EVENT_NEEDS = Object.freeze([
  { item: 'common/salve', name: '金創藥', count: 3 },
  { item: 'common/neili-pill', name: '回氣丹', count: 2 },
]);
export const DIANFENG_MIN_LEVEL = 20;          // 《顛鳳培元功》修煉門檻（練氣初期）
export const DIANFENG_SPECIAL_BODY_TIER = 2;   // 築基起，特殊體質倍率才生效
export const DIANFENG_BENCH_AURA_TIER = 5;     // 化神起，後備光環 ×1.30
export const DIANFENG_BENCH_AURA_MUL = 1.30;
export const PARTNER_ACTIVE_LIMIT = 5;
// 5 槽隨行道侶中每回合隨機出擊的人數。
export const PARTNER_STRIKES_PER_ROUND = 2;
// S-01 反哺上限（%）：隨行合計；後備與放飛合計。
export const PARTNER_ACTIVE_CAP = 45;
export const PARTNER_PASSIVE_CAP = 15;
export const PARTNER_BENCH_PASSIVE = 0.30;
export const PARTNER_RELEASED_PASSIVE = 0.15;
export const PARTNER_STATION_AURA_BONUS = 0.05;
export const PARTNER_ROAM_INTERVAL_TICKS = 12;
export const PARTNER_EQUIP_SLOTS = Object.freeze(['weapon', 'body', 'head', 'feet', 'hands', 'accessory']);
export const DIANFENG_MANUAL = 'renjie/dianfeng-peiyuan-gong-yujian';
export const YINLONG_MANUAL = 'renjie/yinlong-jue-yujian';
export const NIEPAN_MANUAL = 'w-lingjie-tianyuan/niepan-shengling-dafa-yujian';
export const NIEPAN_MIN_LEVEL = 987;
export const NIEPAN_REBIRTH_CD_MS = 180 * 1000;
export const FIVE_ELEMENTS = Object.freeze(['metal', 'wood', 'water', 'fire', 'earth']);
export const MO_SISTERS_IDS = Object.freeze(['rj-mo-caihuan', 'rj-mo-yuzhu', 'rj-mo-fengwu']);
export const ROOT_LABELS = Object.freeze({
  metal: '金', wood: '木', water: '水', fire: '火', earth: '土',
  wind: '風', thunder: '雷', ice: '冰', dark: '暗',
});
const WOMAN_ROOTS_BY_KEY = Object.freeze({
  nangong: ['water', 'ice'], '南宮婉': ['water', 'ice'],
  'yan-ruyan': ['ice'], '燕如嫣': ['ice'],
  chenqiaoqian: ['wood'], '陳巧倩': ['wood'],
  hanyunzhi: ['fire', 'wood'], '菡雲芝': ['fire', 'wood'],
  dongxuaner: ['fire', 'dark'], '董萱兒': ['fire', 'dark'],
  ziling: ['dark', 'fire'], '紫靈': ['dark', 'fire'],
  meining: ['wood', 'earth'], '梅凝': ['wood', 'earth'],
  yuanyao: ['water', 'dark'], '元瑤': ['water', 'dark'],
  wensiyue: ['metal', 'water'], '文思月': ['metal', 'water'],
  songyu: ['metal', 'earth'], '宋玉': ['metal', 'earth'],
  yinyue: ['wind', 'dark'], '銀月': ['wind', 'dark'],
  bingpo: ['ice', 'water'], '冰魄仙子': ['ice', 'water'],
  chimeng: ['metal', 'fire'], '赤夢': ['metal', 'fire'],
  miaofa: ['metal', 'wood', 'water', 'fire', 'earth'], '妙法仙尊': ['metal', 'wood', 'water', 'fire', 'earth'],
  ganjiuzhen: ['dark', 'earth'], '甘九真': ['dark', 'earth'],
  '墨彩環': ['wood', 'water'], '墨玉珠': ['metal', 'water'], '墨鳳舞': ['fire', 'wind'],
  '辛如音': ['metal', 'earth'], '林銀屏': ['wind', 'wood'], '聶盈': ['wood', 'water'],
  '鍾衛娘': ['fire', 'metal'], '鐘衛娘': ['fire', 'metal'], '田琴兒': ['earth', 'wood'],
  '柳水兒': ['ice', 'water'], '雷蘭': ['thunder', 'wind'], '芝仙': ['wood', 'earth'],
  '冰鳳': ['ice', 'wind'], '寶花分身': ['wood', 'dark'], '寶花始祖': ['wood', 'fire', 'dark'], '葉穎': ['metal', 'water'], '朱果兒': ['fire', 'wood'],
  '雲霓': ['water', 'fire'], '藍顏': ['metal', 'wood', 'water'],
  '白素媛': ['ice', 'water'], '柳樂兒': ['wind', 'fire'],
});
export const YAN_RUYAN_WOMAN = Object.freeze({
  id: 'woman-yan-ruyan', name: '燕如嫣', title: '燕家堡少主（天靈根）',
  level: 115, mul: 1.25, body: '天靈根・冰心玉體',
  room: 'w-renjie-yueguo/yanyue-creek',
  roots: Object.freeze(['ice']),
  styleKey: 'ice', style: '冰靈', skill: '玄冰劍氣',
  skillTree: Object.freeze(['玄冰劍氣', '血靈秘術', '冰心凝霜']),
  desc: '越國燕家堡少主，單屬性冰天靈根；與《顛鳳培元功》及《引龍訣》具備極高共鳴，可隨主人飛昇並穿戴全套武器防具。',
});
// v138 擴編 +21 位原著雙修女角（28 → 49：人界 26、靈界 13、仙界 10）
export const V138_RENJIE_WOMEN = Object.freeze([
  { id: 'rj-mo-caihuan', name: '墨彩環', title: '墨府四小姐', level: 12, mul: 1.05, body: '凡塵柔心', room: 'w-renjie-jingzhou/jiayuan-mo-pavilion', roots: ['wood', 'water'], styleKey: 'wood', style: '墨府武學', skill: '墨家劍法', skillTree: ['墨家劍法', '青鋒點穴'], desc: '嘉元城墨居仁之女，年二十，雖無靈根卻與韓立有深厚凡塵情緣；與墨玉珠、墨鳳舞齊聚觸發【墨府三嬌】。' },
  { id: 'rj-mo-yuzhu', name: '墨玉珠', title: '墨府三小姐', level: 18, mul: 1.05, body: '蘭心蕙質', room: 'w-renjie-jingzhou/mo-mansion', roots: ['metal', 'water'], styleKey: 'metal', style: '墨府家學', skill: '七玄身法', skillTree: ['七玄身法', '驚蛟劍影'], desc: '墨府三小姐，年二十三，聰慧果決；與墨彩環、墨鳳舞齊聚觸發【墨府三嬌】。' },
  { id: 'rj-mo-fengwu', name: '墨鳳舞', title: '墨府二小姐', level: 22, mul: 1.08, body: '英氣靈秀', room: 'w-renjie-jingzhou/mo-mansion', roots: ['fire', 'wind'], styleKey: 'fire', style: '墨府武學', skill: '鳳舞雙刀', skillTree: ['鳳舞雙刀', '落英掌勁'], desc: '墨府二小姐，年二十五，性情颯爽；與墨彩環、墨玉珠齊聚觸發【墨府三嬌】。' },
  { id: 'rj-xin-ruyin', name: '辛如音', title: '陣法奇才', level: 140, mul: 1.20, body: '龍吟之體・陣道靈心', room: 'w-renjie-tiannan/xinruyin-array-room', roots: ['metal', 'earth'], styleKey: 'metal', style: '陣法', skill: '顛倒五行陣', skillTree: ['顛倒五行陣', '古陣困靈', '陣旗引雷'], desc: '天生龍吟之體的陣法宗師，修復古傳送陣與顛倒五行陣之關鍵人物。' },
  { id: 'rj-lin-yinping', name: '林銀屏', title: '突兀族聖女', level: 680, mul: 1.22, body: '突兀聖體', room: 'w-renjie-mulan/le-shangshi-tent', roots: ['wind', 'wood'], styleKey: 'wind', style: '天瀾聖殿', skill: '天瀾聖獸影', skillTree: ['天瀾聖獸影', '冰魄靈光', '銀屏劍陣'], desc: '突兀族天瀾聖殿聖女，法力精純，與慕蘭法士線息息相關。' },
  { id: 'rj-nie-ying', name: '聶盈', title: '黃楓谷師姐', level: 110, mul: 1.05, body: '青木靈體', room: 'w-renjie-yueguo/huangfeng-herb-garden', roots: ['wood', 'water'], styleKey: 'wood', style: '黃楓谷', skill: '青光劍訣', skillTree: ['青光劍訣', '黃楓靈斬'], desc: '黃楓谷女弟子，性情溫婉，擅長靈草照料與木系法術。' },
  { id: 'rj-zhong-weiniang', name: '鍾衛娘', title: '黃楓谷劍修女徒', level: 125, mul: 1.05, body: '赤鋒劍意', room: 'w-renjie-yueguo/huangfeng-sword-pavilion', roots: ['fire', 'metal'], styleKey: 'fire', style: '黃楓谷', skill: '紅拂火訣', skillTree: ['紅拂火訣', '流焰劍氣'], desc: '黃楓谷李化元門下女弟子，劍法凌厲，與韓立同門交誼甚篤。' },
  { id: 'rj-tian-qiner', name: '田琴兒', title: '落雲宗丹道弟子', level: 210, mul: 1.05, body: '溫厚靈脈', room: 'w-renjie-tiannan/luoyun-pill-pavilion', roots: ['earth', 'wood'], desc: '落雲宗藥園與丹閣女修，通曉培植靈藥與丹火溫養。' },
]);
export const V138_LINGJIE_WOMEN = Object.freeze([
  { id: 'lj-liu-shuier', name: '柳水兒', title: '冰海仙子・韓立女弟子', level: 1060, mul: 1.25, lingjie: true, body: '玄冰靈體', room: 'w-lingjie-tianyuan/tianyuan-elder-hall', roots: ['ice', 'water'], styleKey: 'ice', style: '玄冰', skill: '冰海寒潮', skillTree: ['冰海寒潮', '玄冰護體'], passive: '冰水屬性傷害 +10%', desc: '韓立在靈界收下的女弟子，冰系神通極為精純。' },
  { id: 'lj-lei-lan', name: '雷蘭', title: '飛靈天鵬戰女', level: 1380, mul: 1.28, lingjie: true, body: '風雷禽血', room: 'w-lingjie-feiling/qianqiu-trial-stage', roots: ['thunder', 'wind'], styleKey: 'thunder', style: '風雷', skill: '聖禽雷鳴', skillTree: ['聖禽雷鳴', '風雷雙翼'], passive: '風雷遁速與爆擊率提升', desc: '飛靈族天鵬聖地年輕一輩翹楚，兼修風雷秘術。' },
  { id: 'lj-zhixian', name: '芝仙', title: '千年靈芝化形', level: 1420, mul: 1.30, lingjie: true, body: '木靈聖軀', room: 'w-lingjie-lingzu/muzu-tree-heart', roots: ['wood', 'earth'], styleKey: 'wood', style: '靈木', skill: '萬木回春', skillTree: ['萬木回春', '乙木護盾'], passive: '打坐與氣血回復 +12%', desc: '萬年靈藥化形之仙子，對草木與煉丹有天生感應。' },
  { id: 'lj-bingfeng-true', name: '冰鳳（靈界真身）', title: '真靈冰鳳', level: 1520, mul: 1.35, lingjie: true, body: '真靈鳳體', room: 'w-lingjie-tianling/ice-phoenix-peak', roots: ['ice', 'wind'], styleKey: 'ice', style: '真靈', skill: '冰鳳天域', skillTree: ['冰鳳天域', '玄霜羽盾'], passive: '冰屬性法傷與抗性 +15%', desc: '飛昇靈界後回復真靈本體之冰鳳仙子，威震天靈冰峰。' },
  { id: 'lj-baohua-avatar', name: '寶花分身', title: '魔界始祖化身', level: 1780, mul: 1.40, lingjie: true, body: '百花玄體', room: 'w-lingjie-mojie/baohua-flower-sea', roots: ['wood', 'dark'], styleKey: 'dark', style: '百花', skill: '百花玄界', skillTree: ['百花玄界', '幻花纏絲'], passive: '雙修反哺與法力上限額外提升', desc: '寶花始祖凝練之分魂化身，身懷玄天靈寶百花玄界。' },
  { id: 'lj-ye-ying', name: '葉穎', title: '大晉葉家飛昇女修', level: 940, mul: 1.18, lingjie: true, body: '玉骨靈心', room: 'w-lingjie-tianyuan/tianyuan-yeying-garden', roots: ['metal', 'water'], styleKey: 'metal', style: '世家', skill: '葉家靈劍', skillTree: ['葉家靈劍', '玉泉護脈'], passive: '破甲與飛劍命中提升', desc: '大晉葉家後人，飛昇靈界後駐足天淵別苑。' },
  { id: 'lj-zhu-guoer', name: '朱果兒', title: '小靈天《素女輪迴功》女修', level: 860, mul: 1.15, lingjie: true, body: '赤火靈軀', room: 'w-lingjie-tianyuan/tianyuan-disciples-court', roots: ['fire', 'wood'], styleKey: 'fire', style: '丹火', skill: '靈炎丹心', skillTree: ['靈炎丹心', '朱果護體'], passive: '煉丹與火屬性傷害 +10%', desc: '出身小靈天、曾受南宮婉指點修習《素女輪迴功》的女修，自萬奴塔獲救後隨韓立一行歷練，生性純良而悟性極高。' },
  {
    id: 'lj-baohua-shizu', name: '寶花始祖', title: '魔界三大始祖之一・寶煌聖花真身',
    level: 1930, mul: 1.45, lingjie: true, special: true, isAncestor: true,
    body: '寶煌聖花・玄天靈軀', room: 'w-lingjie-mojie/baohua-palace',
    roots: ['wood', 'fire', 'dark'], styleKey: 'baohua', style: '玄天靈域',
    skill: '玄天靈域',
    skillTree: ['玄天靈域', '幻日大法', '落日真焰', '憐花指', '移星換月'],
    passive: '木／火／暗三系術法威力 +18%，玄天靈域壓制敵方天地元氣',
    dualBonus: '魔界智魔本尊親臨協戰，施展幻日大法、落日真焰、憐花指、移星換月與玄天靈域；反哺倍率 ×1.45',
    desc: '魔界三大始祖之一「智魔」寶花始祖本尊，本體乃上古奇花寶煌聖花，赤足白裙、姿容無雙；與韓立共抗螟蟲之母、重奪始祖之位後結為至交道侶。',
  },
]);
export const V138_XIANJIE_WOMEN = Object.freeze([
  { id: 'xj-nangong-wan', name: '南宮婉（仙界重逢版）', title: '輪迴真仙', level: 3450, mul: 1.42, xianjie: true, body: '素女仙體', room: 'w-xianjie-jinyuan/nangongwan-memory-pavilion', roots: ['water', 'ice'], styleKey: 'water', style: '輪迴', skill: '素女仙輪', skillTree: ['素女仙輪', '輪迴淨心'], passive: '冰水仙法威力 +18%', desc: '飛昇仙界後於金源記憶甦醒亭與韓立重逢之南宮婉，重掌輪迴玄功。' },
  { id: 'xj-yunni', name: '雲霓', title: '燭龍道副道主', level: 2860, mul: 1.30, xianjie: true, body: '流雲仙體', room: 'w-xianjie-beihan/yunni-pavilion', roots: ['water', 'fire'], styleKey: 'water', style: '燭龍', skill: '流雲真輪', skillTree: ['流雲真輪', '雲水雙化'], passive: '法力恢復速度 +12%', desc: '北寒燭龍道副道主，執掌宗門庶務且慧眼識英才。' },
  { id: 'xj-lanyan', name: '藍顏', title: '真言傳承女仙', level: 2780, mul: 1.32, xianjie: true, body: '真言靈眸', room: 'w-xianjie-beihan/lanyan-quiet-room', roots: ['metal', 'wood', 'water'], styleKey: 'metal', style: '真言', skill: '藍顏時光印', skillTree: ['藍顏時光印', '真言定身'], passive: '時間與五行術法威力提升', desc: '真言門核心女修，引導韓立追尋東乙神木與幻辰沙秘辛。' },
  { id: 'xj-bai-suyuan', name: '白素媛', title: '北寒玄冰仙子', level: 2640, mul: 1.28, xianjie: true, body: '寒泉仙體', room: 'w-xianjie-beihan/baishuyuan-spring', roots: ['ice', 'water'], styleKey: 'ice', style: '玄冰', skill: '素媛寒域', skillTree: ['素媛寒域', '冰鏡護心'], passive: '冰屬性抗性與控場提升', desc: '隱居北寒靈泉之女仙，精於玄冰陣法與寒系術法。' },
  { id: 'xj-liu-leer', name: '柳樂兒', title: '青狐族靈女', level: 2280, mul: 1.30, xianjie: true, body: '青狐仙脈', room: 'w-xianjie-linghuan/liuleer-courtyard', roots: ['wind', 'fire'], styleKey: 'wind', style: '青狐', skill: '青狐幻月', skillTree: ['青狐幻月', '九尾迷煙'], passive: '閃避與暴擊率提升', desc: '韓立初入靈寰仙界所照拂之青狐族少女，情深義重。' },
]);

function prefixWomanId(w, prefix) {
  const origId = String(w.id || '').trim();
  const base = origId.replace(/^woman-/, '');
  const id = /^(rj|lj|xj)-/.test(base) ? base : `${prefix}-${base}`;
  const room = w.room === 'w-lingjie-tianyuan/ice-phoenix-peak' ? 'w-lingjie-tianling/ice-phoenix-peak' : w.room;
  return { ...w, origId, id, room };
}
function attachRoots(w) {
  if (!w || typeof w !== 'object') return w;
  const bn = String(w.name || '').replace(/（.*?）/g, '').replace(/\(.*?\)/g, '').trim();
  const r = (Array.isArray(w.roots) && w.roots.length) ? w.roots : (WOMAN_ROOTS_BY_KEY[bn] || WOMAN_ROOTS_BY_KEY[w.origId] || WOMAN_ROOTS_BY_KEY[w.id] || ['water', 'wood']);
  return Object.freeze({ ...w, roots: Object.freeze([...r]) });
}

const _allRenjieWomen = [...RENJIE_WOMEN, YAN_RUYAN_WOMAN, ...V138_RENJIE_WOMEN].map((w) => attachRoots(prefixWomanId(w, 'rj')));
const _allLingjieWomen = [...LINGJIE_WOMEN, ...V138_LINGJIE_WOMEN].map((w) => attachRoots(prefixWomanId(w, 'lj')));
const _allXianjieWomen = [...XIANJIE_WOMEN, ...V138_XIANJIE_WOMEN].map((w) => attachRoots(prefixWomanId(w, 'xj')));
const retired = new Set(RETIRED_PARTNER_IDS);
const adults = new Set(ADULT_PARTNER_IDS);
const finalize = (list) => list.filter((w) => !retired.has(w.id)).map((w) => Object.freeze({
  ...w, adult: adults.has(w.id), personId: PARTNER_PERSON_IDS[w.id] || w.id, gender: w.gender || 'female',
}));
export const PARTNER_WOMEN = Object.freeze(finalize([..._allRenjieWomen, ..._allLingjieWomen, ..._allXianjieWomen]));
const _rawAllWomen = PARTNER_WOMEN;
const planeWomen = (prefix) => PARTNER_WOMEN.filter((w) => w.id.startsWith(`${prefix}-`));

const _aliasMap = {};
const _byIdObj = {};
for (const w of _rawAllWomen) {
  _byIdObj[w.id] = w;
  if (w.origId && w.origId !== w.id && !_aliasMap[w.origId]) _aliasMap[w.origId] = w.id;
}
export const PARTNER_ID_ALIASES = Object.freeze(_aliasMap);
for (const [oldId, canonId] of Object.entries(_aliasMap)) {
  if (_byIdObj[oldId]) continue;
  Object.defineProperty(_byIdObj, oldId, { value: _byIdObj[canonId], enumerable: false, configurable: false });
}
export const PARTNER_WOMAN_BY_ID = Object.freeze(_byIdObj);

export function canonicalPartnerId(id) {
  const k = String(id || '').trim();
  if (!k) return k;
  if (PARTNER_WOMAN_BY_ID[k]) return PARTNER_WOMAN_BY_ID[k].id;
  return PARTNER_ID_ALIASES[k] || k;
}

function baseName(name) {
  return String(name || '').replace(/（.*?）/g, '').replace(/\(.*?\)/g, '').trim();
}

function levelOfWorld(p) {
  const raw = p?.world?.d?.leveling?.levelOf?.(p) ?? p?.level;
  const n = Number(raw);
  return Number.isFinite(n) ? Math.max(1, Math.round(n)) : 1;
}

function slotNameOf(slot) {
  return ({ weapon: '武器', body: '身甲', head: '頭冠', feet: '靴履', hands: '護手', accessory: '飾品' })[slot] || slot;
}

function normalizeEquipSlot(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (/^(weapon|武器|兵|法器|劍|刀|棍|鞭|杖)$/.test(s)) return 'weapon';
  if (/^(body|armor|robe|身甲|法袍|道袍|衣|甲|衣服)$/.test(s)) return 'body';
  if (/^(head|crown|hat|頭冠|頭|冠|帽)$/.test(s)) return 'head';
  if (/^(feet|boots|shoes|靴履|靴|鞋|履)$/.test(s)) return 'feet';
  if (/^(hands|gloves|護手|手|手套|拳套)$/.test(s)) return 'hands';
  if (/^(accessory|belt|ring|jade|飾品|佩飾|玉帶|護腕|配飾)$/.test(s)) return 'accessory';
  return PARTNER_EQUIP_SLOTS.includes(s) ? s : null;
}

export function resolvePartnerWoman(ref, p = null) {
  const raw = String(ref || '').trim();
  if (!raw) return null;
  const norm = raw === '鐘衛娘' ? '鍾衛娘' : raw;
  const low = norm.toLowerCase();
  let hits = PARTNER_WOMEN.filter((w) => w.id === low || w.origId === low || w.name === norm || baseName(w.name) === baseName(norm));
  if (!hits.length) hits = PARTNER_WOMEN.filter((w) => baseName(w.name).includes(baseName(norm)));
  if (!hits.length) return null;
  if (hits.length === 1 || !p) return hits[0];
  const L = levelOfWorld(p);
  const room = p.room?.()?.id || '';
  const exactRoom = hits.find((w) => room === w.room);
  if (exactRoom) return exactRoom;
  const ok = hits.filter((w) => L >= w.level);
  return ok.find((w) => w.xianjie) || ok.find((w) => w.lingjie) || ok[0] || hits[0];
}

export default {
  init(world) { this.world = world; },

  ensure(p) {
    if (!p || !p.isPlayer) return null;
    if (!p.partner || typeof p.partner !== 'object' || Array.isArray(p.partner)) {
      p.partner = { learned: false, yinlongLearned: false, niepanLearned: false, niepanRebirthAt: 0, niepanEvent: null, dualCount: 0, dualPoints: 0, dualSceneIdx: 0, roster: {}, active: [], bench: [], released: {} };
    }
    const s = p.partner;
    s.learned = !!s.learned;
    s.yinlongLearned = !!s.yinlongLearned;
    s.niepanLearned = !!s.niepanLearned;
    s.niepanRebirthAt = Number(s.niepanRebirthAt) || 0;
    s.niepanEvent = s.niepanEvent || null;
    s.dualCount = Number(s.dualCount) || 0;
    s.dualPoints = Number(s.dualPoints) || 0;
    s.dualSceneIdx = Number(s.dualSceneIdx) || 0;
    if (!s.roster || typeof s.roster !== 'object' || Array.isArray(s.roster)) s.roster = {};
    if (!Array.isArray(s.active)) s.active = [];
    if (!Array.isArray(s.bench)) s.bench = [];
    if (!s.released || typeof s.released !== 'object' || Array.isArray(s.released)) s.released = {};
    this._retire(p, s);
    // v138 舊存檔 ID 遷移至含位面前綴的唯一規範 ID
    const newRoster = {};
    for (const [rawId, rec] of Object.entries(s.roster)) {
      const cid = canonicalPartnerId(rawId);
      const def = PARTNER_WOMAN_BY_ID[cid];
      if (!def || !rec) continue;
      if (!rec.equip || typeof rec.equip !== 'object' || Array.isArray(rec.equip)) rec.equip = {};
      rec.intimacy = Number(rec.intimacy) || 0;
      rec.id = cid;
      if (!newRoster[cid]) newRoster[cid] = rec;
    }
    s.roster = newRoster;
    const newReleased = {};
    for (const [rawId, rel] of Object.entries(s.released)) {
      const cid = canonicalPartnerId(rawId);
      if (!s.roster[cid] || !rel || typeof rel !== 'object') continue;
      newReleased[cid] = {
        id: cid,
        mode: rel.mode === 'roam' ? 'roam' : rel.mode === 'pocket' ? 'pocket' : 'station',
        roomId: rel.roomId || PARTNER_WOMAN_BY_ID[cid]?.room || '',
        homeRoom: rel.homeRoom || PARTNER_WOMAN_BY_ID[cid]?.room || '',
        stepCount: Number(rel.stepCount) || 0,
        tickCount: Number(rel.tickCount) || 0,
        pendingLoot: Array.isArray(rel.pendingLoot) ? rel.pendingLoot : [],
      };
    }
    s.released = newReleased;
    // 派駐洞府守洞的道侶視同放飛：不在隨行與後備欄裡。
    const releasedIds = new Set([...Object.keys(s.released), ...(this.world?.d?.cave?.guardIds?.(p) || [])]);
    s.active = [...new Set(s.active.map(canonicalPartnerId).filter((id) => s.roster[id] && !releasedIds.has(id)))].slice(0, PARTNER_ACTIVE_LIMIT);
    const activeSet = new Set(s.active);
    s.bench = [...new Set(s.bench.map(canonicalPartnerId).filter((id) => s.roster[id] && !activeSet.has(id) && !releasedIds.has(id)))];
    return s;
  },

  levelOf(p) {
    return levelOfWorld(p);
  },

  // S-01：移出道侶池的角色改為師友、同一人物只留最高版本；身上裝備全數退回背包。
  _retire(p, s) {
    const drop = [];
    const best = new Map();
    for (const [rawId, rec] of Object.entries(s.roster)) {
      const cid = canonicalPartnerId(rawId);
      if (RETIRED_PARTNER_IDS.includes(cid)) { drop.push([rawId, rec, true]); continue; }
      if (REMOVED_PARTNER_IDS.includes(cid)) { drop.push([rawId, rec, false, true]); continue; }
      const def = PARTNER_WOMAN_BY_ID[cid];
      if (!def) continue;
      const cur = best.get(def.personId);
      if (!cur) best.set(def.personId, [rawId, rec, def]);
      else if (def.level > cur[2].level) { drop.push([cur[0], cur[1], false]); best.set(def.personId, [rawId, rec, def]); }
      else drop.push([rawId, rec, false]);
    }
    if (!drop.length) return;
    const I = this.world?.d?.items;
    const names = [];
    const removed = [];
    for (const [rawId, rec, isRetired, isRemoved] of drop) {
      for (const snap of Object.values(rec?.equip || {})) {
        const it = I?.fromJSON?.(snap);
        if (it) { it.equipped = null; it.moveTo(p); }
      }
      delete s.roster[rawId];
      if (s.released) delete s.released[rawId];
      if (isRetired) names.push(rec?.name || rawId);
      if (isRemoved) removed.push(rec?.name || rawId);
    }
    if (removed.length) p.tell?.(`{CYN}${removed.join('、')}不再列入道侶名冊；身上裝備已退回背包。{NOR}\n`);
    if (names.length) {
      s.mentors = [...new Set([...(s.mentors || []), ...names])];
      p.tell?.(`{CYN}${names.join('、')}改為師友，不再列入道侶名冊；身上裝備已退回背包。{NOR}\n`);
    }
  },

  // 與這位道侶相見的房間（本尊在同區別處時以本尊所在為準）。
  homeRoom(def) {
    return this.world?.partnerRooms?.get(def.id) || def.room;
  },

  _flagUnlocked(p, flag) {
    try {
      const xs = this.world?.d?.lingjie?.xianState?.(p);
      return !!(xs?.minghan?.events?.[flag] || xs?.story?.events?.[flag]);
    } catch (err) { swallow('partner._flagUnlocked', err); return false; }
  },

  tierOf(p) {
    const L = this.levelOf(p);
    let cur = 0;
    for (const t of DIANFENG_TIERS) if (L >= t.level) cur = t.tier;
    return cur;
  },

  tierInfo(p) {
    return DIANFENG_TIERS.find((t) => t.tier === this.tierOf(p)) || null;
  },

  learnDianfeng(p) {
    const s = this.ensure(p);
    if (!s) return { ok: false, error: '只有修士本人能修習《顛鳳培元功》。' };
    if (s.learned) return { ok: false, error: '你已修成《顛鳳培元功》。' };
    const F = this.world?.d?.fanren;
    const L = this.levelOf(p);
    if (L < DIANFENG_MIN_LEVEL) return { ok: false, error: `《顛鳳培元功》第一重・培元固本須達練氣初期（L${DIANFENG_MIN_LEVEL}+），目前 L${L}。` };
    if (!F?.findItemInInv?.(p, DIANFENG_MANUAL) && !F?.findItemInInv?.(p, 'dianfeng-peiyuan-gong-yujian')) {
      return { ok: false, error: '你身上沒有《顛鳳培元功》玉簡；可於嘉元城墨府、太南谷坊市、燕家堡外圍、合歡宗顛鳳秘殿或萬寶樓取得。' };
    }
    F.consumeItem(p, DIANFENG_MANUAL, 1);
    s.learned = true;
    this.world?.d?.ui?.push?.(p, 'partner');
    return { ok: true, tier: this.tierOf(p), text: `已修成《顛鳳培元功》！目前第 ${Math.max(1, this.tierOf(p))} 重，隨行女修功力反哺比例 ${Math.round((this.tierInfo(p)?.pct || 0.06) * 100)}%。` };
  },

  // v140 太南小會坊市（安全區）取得《顛鳳培元功》玉簡的 NPC 事件：玉簡掮客・老七。
  // 流程：ask 老七 about 玉簡 → 接取（備齊 金創藥×3＋回氣丹×2）→ 再次 ask 交付換取玉簡（每角限一次）。
  onAsk(p, npc, topic) {
    if (!npc) return false;
    const pid = String(npc.protoId || '');
    const tStr = String(topic || '');
    // v158：靈界天淵葉家飛昇別苑「葉穎」交付《涅磐聖靈大法》玉簡事件。
    if (pid.endsWith('/yeying') && /涅磐|涅槃|聖靈|圣灵|天鳳|天凤|雙修|双修|niepan/i.test(tStr)) {
      const s = this.ensure(p);
      if (!s) return false;
      const F = this.world?.d?.fanren;
      if (s.niepanLearned) {
        npc.say('道友既已修成《涅磐聖靈大法》，天鳳真血護體，往後魔劫之中自多一份生機。');
        return true;
      }
      if (s.niepanEvent === 'done') {
        const owns = !!(F?.findItemInInv?.(p, NIEPAN_MANUAL) || F?.findItemInInv?.(p, 'niepan-shengling-dafa-yujian'));
        npc.say(owns
          ? '玉簡已在道友身上，修成《顛鳳培元功》並達化神期（L987+）後輸入 partner learn niepan 即可參悟。'
          : '我手頭只有這一枚家傳舊簡；若已遺失，可至天淵拍賣會主事、百造兵甲閣掌櫃購得，或挑戰涅槃始祖與葉家大長老奪取。');
        return true;
      }
      const L = this.levelOf(p);
      if (L < NIEPAN_MIN_LEVEL && !s.roster['lj-ye-ying']) {
        npc.say(`《涅磐聖靈大法》乃我葉家天鳳真血雙修秘術，須達化神期（L${NIEPAN_MIN_LEVEL}+）或與我結為道侶後方可相託（目前 L${L}）。`);
        return true;
      }
      F?.grantItem?.(p, NIEPAN_MANUAL, 1);
      s.niepanEvent = 'done';
      npc.say('既是有緣之人，這枚葉家秘傳《涅磐聖靈大法》玉簡便託付予你！修成《顛鳳培元功》後輸入 partner learn niepan，便可改易體質、得不死火鳳重生之能。');
      p.tell?.('{HIY}【葉家秘傳・涅磐聖靈】獲得《涅磐聖靈大法》玉簡！輸入 partner learn niepan 修習。{NOR}\n');
      this.world?.d?.ui?.push?.(p, 'inv');
      return true;
    }
    if (!pid.endsWith(`/${JADE_BROKER_KEY}`)) return false;
    if (!/顛鳳|颠凤|玉簡|玉简|雙修|双修|培元|道侶|道侣|dianfeng|jade|任務|任务|quest/i.test(tStr)) return false;
    const s = this.ensure(p);
    if (!s) return false;
    const F = this.world?.d?.fanren;
    const need = JADE_EVENT_NEEDS;
    const lines = need.map((n) => `${n.name}×${n.count}（現有 ${F?.countItem?.(p, n.item) || 0}）`).join('、');
    const owns = !!(F?.findItemInInv?.(p, DIANFENG_MANUAL) || F?.findItemInInv?.(p, 'dianfeng-peiyuan-gong-yujian'));
    if (s.learned) {
      npc.say('你已修成《顛鳳培元功》，老頭子這兒再沒什麼好賣的了；有了道侶，記得多照拂人家。');
      return true;
    }
    if (s.jadeEvent === 'done') {
      npc.say(owns
        ? '玉簡就在你身上，找個清靜處 partner learn 便是（須練氣 L20 以上）。'
        : '舊簡我只有那一枚，已經給了你。若遺失，去嘉元城墨府、太南谷口或燕家堡外圍的護院身上找找，偶有流出。');
      return true;
    }
    if (s.jadeEvent !== 'offered') {
      s.jadeEvent = 'offered';
      npc.say('嘿，小道友也對合歡宗那門雙修心法有興趣？我手裡有一枚《顛鳳培元功》舊玉簡，練氣期便能參悟。'
        + `不白給——替我備齊${lines.replace(/（現有 \d+）/g, '')}，我要帶去嘉元城墨府走禮。備好後再來 ask 老七 about 玉簡。`);
      p.tell?.('{HIC}【太南小會・舊簡奇緣】已接取：備齊金創藥×3、回氣丹×2，交給玉簡掮客・老七換取《顛鳳培元功》玉簡。{NOR}\n');
      this.world?.d?.ui?.push?.(p, 'quest');
      return true;
    }
    const lacking = need.filter((n) => (F?.countItem?.(p, n.item) || 0) < n.count);
    if (lacking.length) {
      npc.say(`東西還沒備齊呢：${lines}。`);
      return true;
    }
    for (const n of need) F.consumeItem(p, n.item, n.count);
    F.grantItem(p, DIANFENG_MANUAL, 1);
    s.jadeEvent = 'done';
    npc.say('痛快！這枚《顛鳳培元功》玉簡歸你了。記住：練氣 L20 便可 partner learn，往後境界越高，道侶反哺越厚。');
    p.tell?.('{HIY}【太南小會・舊簡奇緣】完成！獲得《顛鳳培元功》玉簡。{NOR}\n');
    this.world?.d?.ui?.push?.(p, 'quest');
    this.world?.d?.ui?.push?.(p, 'inv');
    return true;
  },

  // 道侶等級統一同步為玩家八成（上限 L4599）
  sync(p) {
    const s = this.ensure(p);
    if (!s) return;
    const L = this.levelOf(p);
    const syncLv = Math.max(1, Math.min(4599, Math.floor(L * 0.8)));
    for (const id of Object.keys(s.roster)) {
      const w = PARTNER_WOMAN_BY_ID[id];
      const rec = s.roster[id];
      if (!w || !rec) continue;
      rec.level = syncLv;
    }
  },

  // ── 道侶裝備系統（weapon / body / head / feet / hands / accessory）──
  gearBonusOf(rec) {
    const out = { dmg: 0, dmgPct: 0, ac: 0, hp: 0, ward: 0, count: 0 };
    const equip = rec?.equip;
    if (!equip || typeof equip !== 'object') return out;
    const I = this.world?.d?.items;
    for (const data of Object.values(equip)) {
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

  totalGearBonus(p) {
    const s = this.ensure(p);
    const out = { dmg: 0, dmgPct: 0, ac: 0, hp: 0, ward: 0, count: 0 };
    if (!s) return out;
    for (const id of s.active) {
      const g = this.gearBonusOf(s.roster[id]);
      out.dmg += g.dmg; out.dmgPct += g.dmgPct; out.ac += g.ac; out.hp += g.hp; out.ward += g.ward; out.count += g.count;
    }
    return out;
  },

  _findInvItem(p, itemRef) {
    const raw = String(itemRef || '').trim();
    if (!raw) return null;
    if (raw.startsWith('@')) {
      const uid = Number(raw.slice(1));
      return (p.inv || []).find((it) => it && it.uid === uid && (it.weapon || it.armor)) || null;
    }
    const low = raw.toLowerCase();
    return (p.inv || []).find((it) => it && (it.weapon || it.armor) && !it.equipped && (it.name === raw || (it.ids || []).some((x) => String(x).toLowerCase() === low) || (it.protoId || '').toLowerCase() === low || (it.protoId || '').toLowerCase().endsWith('/' + low)))
      || (p.inv || []).find((it) => it && (it.weapon || it.armor) && !it.equipped && (it.name || '').includes(raw))
      || null;
  },

  equipPartner(p, partnerRef, itemRef) {
    const s = this.ensure(p);
    if (!s) return { ok: false, error: '只有修士本人能為道侶配裝。' };
    this.sync(p);
    const w = resolvePartnerWoman(partnerRef, p);
    if (!w || !s.roster[w.id]) {
      const msg = `尚未收錄道侶「${partnerRef}」。`;
      return { ok: false, error: msg };
    }
    const rec = s.roster[w.id];
    const it = this._findInvItem(p, itemRef);
    if (!it) return { ok: false, error: `背包中找不到可裝備的「${itemRef}」（須先卸下玩家自身穿戴）。` };
    if (it.equipped) return { ok: false, error: `請先卸下${it.name}再交給道侶。` };
    const I = this.world?.d?.items;
    const slot = it.weapon ? 'weapon' : (it.armor?.slot || null);
    if (!slot || !PARTNER_EQUIP_SLOTS.includes(slot)) {
      return { ok: false, error: `${it.name}不是可穿戴的武器或防具。` };
    }
    const partnerLevel = rec.level || w.level || 1;
    if (I && !I.meetsReq(it, partnerLevel)) {
      return { ok: false, error: `道侶境界不足（${I.reqLabel(it)}；${baseName(w.name)}目前 L${partnerLevel}），${it.name}已留在背包中。` };
    }
    rec.equip ||= {};
    // 若該部位已有裝備，退回背包（0 吞裝）
    let returned = null;
    if (rec.equip[slot]) {
      const old = I?.fromJSON ? I.fromJSON(rec.equip[slot]) : null;
      if (old) { old.equipped = null; old.moveTo?.(p); returned = old.name; }
    }
    const snap = it.toJSON ? it.toJSON() : { p: it.protoId, name: it.name };
    if (!snap.name) snap.name = it.name;
    snap.equipped = null;
    it.moveTo?.(null);
    rec.equip[slot] = snap;
    this.syncEntities(p);
    this.world?.d?.ui?.push?.(p, 'partner');
    this.world?.d?.ui?.push?.(p, 'inv');
    const msg = `已為道侶【${baseName(w.name)}】裝備【${slotNameOf(slot)}】${it.name}${returned ? `（原${returned}已退回背包）` : ''}。`;
    return { ok: true, slot, item: it.name, returned, msg };
  },

  unequipPartner(p, partnerRef, slotRef) {
    const s = this.ensure(p);
    if (!s) return { ok: false, error: '只有修士本人能操作道侶裝備。' };
    const w = resolvePartnerWoman(partnerRef, p);
    if (!w || !s.roster[w.id]) return { ok: false, error: `尚未收錄道侶「${partnerRef}」。` };
    const rec = s.roster[w.id];
    rec.equip ||= {};
    const rawSlot = String(slotRef || '').trim();
    if (/^(all|全部)$/i.test(rawSlot)) {
      const names = [];
      for (const [sl, data] of Object.entries(rec.equip)) {
        const it = this.world?.d?.items?.fromJSON?.(data);
        if (it) { it.equipped = null; it.moveTo?.(p); names.push(it.name); }
        delete rec.equip[sl];
      }
      this.syncEntities(p);
      this.world?.d?.ui?.push?.(p, 'partner');
      this.world?.d?.ui?.push?.(p, 'inv');
      return { ok: true, returned: names, msg: names.length ? `已卸下【${baseName(w.name)}】全部裝備：${names.join('、')}，均已退回背包。` : `${baseName(w.name)}身上沒有穿戴任何裝備。` };
    }
    const slot = normalizeEquipSlot(rawSlot);
    if (!slot || !rec.equip[slot]) {
      return { ok: false, error: `${baseName(w.name)}的【${slot ? slotNameOf(slot) : rawSlot}】部位目前是空的。` };
    }
    const it = this.world?.d?.items?.fromJSON?.(rec.equip[slot]);
    delete rec.equip[slot];
    if (it) { it.equipped = null; it.moveTo?.(p); }
    this.syncEntities(p);
    this.world?.d?.ui?.push?.(p, 'partner');
    this.world?.d?.ui?.push?.(p, 'inv');
    const msg = `已卸下【${baseName(w.name)}】的【${slotNameOf(slot)}】${it?.name || '裝備'}，已完整退回背包。`;
    return { ok: true, slot, item: it?.name || null, msg };
  },

  // ── 房間實體化（比照 fatima.js：跟隨移動、look 顯示、點擊查看、不參與誤傷；放飛道侶駐守於指定/漫遊房不跟隨 moveTo）──
  despawnEntities(p) {
    if (!p) return;
    const list = Array.isArray(p.partnerNpcs) ? p.partnerNpcs : [];
    for (const npc of list) {
      p.followers = (p.followers || []).filter((x) => x !== npc);
      this.world?.removeLiving?.(npc);
    }
    p.partnerNpcs = [];
  },

  syncEntities(p) {
    const w = this.world;
    if (!p?.isPlayer || !w || !p.room?.()) return;
    const s = this.ensure(p);
    if (!s || p.ghost) { this.despawnEntities(p); return; }
    this.sync(p);
    const activeSet = new Set(s.active);
    const releasedMap = s.released || {};
    const keepIds = new Set([...s.active, ...Object.keys(releasedMap)]);
    p.partnerNpcs = Array.isArray(p.partnerNpcs) ? p.partnerNpcs : [];
    // 移除已不再隨行且非放飛的實體
    for (const npc of [...p.partnerNpcs]) {
      if (!keepIds.has(npc.partnerId) || !npc.env) {
        p.followers = (p.followers || []).filter((x) => x !== npc);
        w.removeLiving?.(npc);
        p.partnerNpcs = p.partnerNpcs.filter((x) => x !== npc);
      }
    }
    const room = p.room();
    for (const id of keepIds) {
      const def = PARTNER_WOMAN_BY_ID[id];
      const rec = s.roster[id];
      if (!def || !rec) continue;
      const isActive = activeSet.has(id);
      const rel = !isActive ? releasedMap[id] : null;
      const targetRoom = isActive ? room : (w.room?.(rel?.roomId) || w.rooms.get(rel?.roomId) || room);
      const nm = baseName(def.name);
      const app = partnerAppearanceOf(def);
      const disp = rel ? `${nm}〔${rel.mode === 'roam' ? '漫遊' : rel.mode === 'pocket' ? '空間' : '駐守'}〕` : `${nm}`;
      const descText = rel
        ? `${p.name}的放飛道侶・${nm}（${rel.mode === 'roam' ? '遊歷採集中' : rel.mode === 'pocket' ? '隨身空間靜修中' : '洞府駐守中'}，${def.title || '道侶'}）。${app.appearance}`
        : `${p.name}的雙修道侶・${nm}（${def.title || '道侶'}）。${app.appearance}`;
      let npc = p.partnerNpcs.find((x) => x.partnerId === id);
      if (!npc) {
        npc = new Npc(w, {
          id: null, name: disp, title: def.title || '雙修道侶',
          ids: [id, def.origId || id, nm, 'partner', '道侶', `partner-${id}`],
          gender: def.gender || 'female', level: rec.level || def.level,
          flags: ['nosave', 'nokill', 'companion'],
          desc: descText,
        });
        npc.isPartner = true;
        npc.isCompanion = true;
        npc.partnerId = id;
        npc.owner = p;
        npc.flags.add('nokill');
        npc.flags.add('nosave');
        npc.flags.add('companion');
        p.partnerNpcs.push(npc);
        w.livings.add(npc);
      } else {
        npc.name = disp;
        npc.title = def.title || '雙修道侶';
        npc.level = rec.level || def.level;
        npc.desc = descText;
      }
      npc.isReleasedPartner = !!rel;
      npc.partnerMode = rel ? rel.mode : 'active';
      npc.leader = isActive ? p : null;
      if (isActive) {
        if (!p.followers.includes(npc)) p.followers.push(npc);
      } else {
        p.followers = (p.followers || []).filter((x) => x !== npc);
      }
      if (npc.room() !== targetRoom && targetRoom) npc.moveTo(targetRoom);
    }
  },

  followPartners(p) {
    if (!p?.isPlayer || p.ghost) return;
    this.syncEntities(p);
  },

  inspectText(p, id) {
    const s = this.ensure(p);
    const cid = canonicalPartnerId(id);
    const def = PARTNER_WOMAN_BY_ID[cid];
    const rec = s?.roster?.[cid];
    if (!def || !rec) return '找不到該位道侶資訊。\n';
    this.sync(p);
    const nm = baseName(def.name);
    const app = partnerAppearanceOf(def);
    const isActive = s.active.includes(cid);
    const rel = s.released?.[cid] || null;
    const style = this.styleOf(cid);
    const tier = this.tierInfo(p);
    const mul = this.tierOf(p) >= DIANFENG_SPECIAL_BODY_TIER ? (Number(rec.mul) || Number(def.mul) || 1) : 1;
    const ratio = isActive ? 1 : rel ? PARTNER_RELEASED_PASSIVE : PARTNER_BENCH_PASSIVE;
    const pct = tier ? Math.round(tier.pct * 100 * mul * ratio * 10) / 10 : 0;
    const stateLabel = isActive ? '隨行出戰' : rel ? (rel.mode === 'roam' ? `放飛漫遊（${rel.roomId}）` : `放飛駐地（${rel.roomId}）`) : '後備欄';
    const eqLines = PARTNER_EQUIP_SLOTS.map((sl) => {
      const d = rec.equip?.[sl];
      return `    ${slotNameOf(sl)}：${d ? d.name : '（空）'}`;
    });
    return [
      `{HIM}◎ 道侶詳情：${nm}（${def.title || '道侶'}）◎{NOR}`,
      `  歸屬：${p.name}的道侶｜狀態：${stateLabel}｜同步等級：L${rec.level}｜共修：${rec.intimacy || 0} 次`,
      `  體質：${def.body || '—'}（×${def.mul}）｜流派：${style?.style || '—'}${style?.skill ? `｜主動：${style.skill}` : ''}`,
      `  外貌風姿：${app.appearance}`,
      `  反哺：+${pct}%（${isActive ? '100% 隨行' : rel ? '15% 遠距心印' : '30% 後備'}）`,
      '  穿戴裝備：',
      ...eqLines,
      `  快捷：partner bench ${cid}｜partner active ${cid}｜partner release ${cid} station here｜partner recall ${cid}`,
    ].join('\n') + '\n';
  },

  dualcult(p, ref = '') {
    const s = this.ensure(p);
    if (!s) return '只有修士本人能收錄雙修夥伴。\n';
    const raw = String(ref || '').trim();
    if (!raw || /^(list|status|名冊|名册|狀態|状态)$/i.test(raw)) return this.statusText(p);
    if (/^(learn|修習|修习|學習|学习)$/i.test(raw)) { const r = this.learnDianfeng(p); return (r.ok ? r.text : r.error) + String.fromCharCode(10); }
    if (!s.learned) return '尚未修成《顛鳳培元功》：請先取得玉簡並輸入 partner learn。\n';
    const tier = this.tierOf(p);
    if (tier < 1) return `尚未達《顛鳳培元功》第一重（L20），無法開啟 dualcult。\n`;
    const w = resolvePartnerWoman(raw, p);
    if (!w) return `沒有「${raw}」這位可結侶的道侶；可選：${PARTNER_WOMEN.map((x) => baseName(x.name)).join('、')}。\n`;
    if (w.requireFlag && !this._flagUnlocked(p, w.requireFlag)) {
      return `【劇情未達】${baseName(w.name)}須先完成仙界劇情事件 ${String(w.requireFlag).toUpperCase()}（lingjie xianjie minghan｜lingjie xianjie story）後方可收錄雙修。\n`;
    }
    const room = p.room?.()?.id || '';
    if (room !== w.room && room !== this.homeRoom(w) && this.levelOf(p) < w.level) {
      return `須至「${this.world?.room?.(this.homeRoom(w))?.name || '其所在之處'}」與${baseName(w.name)}相見，或等級達 L${w.level} 後方能收錄（目前 L${this.levelOf(p)}）。\n`;
    }
    if (s.roster[w.id]) {
      if (s.active.includes(w.id)) return `${baseName(w.name)}已在隨行雙修隊伍中（${s.active.length}/${PARTNER_ACTIVE_LIMIT}）。\n`;
      return this.setActive(p, w.id);
    }
    const app = partnerAppearanceOf(w);
    // 同一人物的跨界版本：原地升級，不另佔名額。
    const oldId = Object.keys(s.roster).find((id) => PARTNER_WOMAN_BY_ID[id]?.personId === w.personId);
    if (oldId) {
      const old = PARTNER_WOMAN_BY_ID[oldId];
      if (w.level <= old.level) return `${baseName(w.name)}早已與你結侶（同一位道侶，不重複計算）。\n`;
      const rec = s.roster[oldId];
      delete s.roster[oldId];
      s.roster[w.id] = { ...rec, id: w.id, name: baseName(w.name), baseLevel: w.level, level: Math.max(w.level, rec.level || 1), mul: w.mul, special: !!w.special, body: w.body, style: w.style || null, styleKey: w.styleKey || null, skill: w.skill || null };
      s.active = s.active.map((id) => (id === oldId ? w.id : id));
      s.bench = s.bench.map((id) => (id === oldId ? w.id : id));
      if (s.released?.[oldId]) { s.released[w.id] = { ...s.released[oldId], id: w.id }; delete s.released[oldId]; }
      this.sync(p);
      this.syncEntities(p);
      this.world?.d?.ui?.push?.(p, 'partner');
      this.world?.d?.login?.sendRoom?.(p);
      return `${baseName(w.name)}修為精進——【${w.name}】與你再續前緣（原有裝備與出戰位保留）。\n{HIC}【芳容映目】${baseName(w.name)}${app.appearance}{NOR}\n`;
    }
    const styleSrc = LINGJIE_WOMAN_BY_ID[w.id] || w;
    s.roster[w.id] = {
      id: w.id, name: baseName(w.name), baseLevel: w.level, level: Math.max(1, Math.floor((this.levelOf(p) || 1) * 0.8)),
      mul: w.mul, special: !!w.special, body: w.body,
      style: styleSrc.style || null, styleKey: styleSrc.styleKey || null,
      skill: styleSrc.skill || null, pool: w.lingjie ? 'lingjie' : w.xianjie ? 'xianjie' : 'renjie',
      equip: {}, at: Date.now(),
    };
    if (s.active.length < PARTNER_ACTIVE_LIMIT) s.active.push(w.id);
    else s.bench.push(w.id);
    this.sync(p);
    this.syncEntities(p);
    this.world?.d?.ui?.push?.(p, 'partner');
    this.world?.d?.login?.sendRoom?.(p);
    const inActive = s.active.includes(w.id);
    const where = inActive ? `隨行出戰位（${s.active.length}/${PARTNER_ACTIVE_LIMIT}）` : '後備欄（背景被動）';
    const styleTag = styleSrc.style ? `，流派【${styleSrc.style}】` : '';
    const appear = inActive ? `${baseName(w.name)} 已現身於房內隨行左右；` : '';
    const roleNote = w.isAncestor ? '' : '，非掌門';
    return `已與【${baseName(w.name)}】（${w.title}${roleNote}${styleTag}）雙修結侶！收錄至${where}；${appear}《顛鳳》反哺比例 ${Math.round((this.tierInfo(p)?.pct || 0.06) * 100)}%，體質加乘 ×${w.mul}。\n{HIC}【芳容映目】${baseName(w.name)}${app.appearance}{NOR}\n`;
  },

  // 派駐洞府守衛中的道侶不能同時隨行、待命或放飛。
  guardedNotice(p, w) {
    const posted = this.world?.d?.cave?.findGuardAssignment?.(p, 'partner', w.id);
    return posted ? `「${baseName(w.name)}」目前派駐於洞府【${posted.cave.name}】擔任護衛，請先輸入 cave unguard ${baseName(w.name)} 撤回。` : null;
  },

  setActive(p, ref = '') {
    const s = this.ensure(p);
    if (!s) return '';
    const w = resolvePartnerWoman(ref, p);
    if (!w || !s.roster[w.id]) return `尚未收錄「${ref}」；先輸入 dualcult ${ref} 或 partner list 查看名冊。\n`;
    if (s.active.includes(w.id)) return `${baseName(w.name)}已在隨行出戰位（${s.active.length}/${PARTNER_ACTIVE_LIMIT}）。\n`;
    const posted = this.guardedNotice(p, w);
    if (posted) return `${posted}\n`;
    s.bench = s.bench.filter((id) => id !== w.id);
    if (s.released?.[w.id]) delete s.released[w.id];
    let swapped = null;
    if (s.active.length >= PARTNER_ACTIVE_LIMIT) swapped = s.active.shift();
    s.active.push(w.id);
    if (swapped) s.bench.push(swapped);
    this.syncEntities(p);
    this.world?.d?.ui?.push?.(p, 'partner');
    this.world?.d?.login?.sendRoom?.(p);
    return `隨行雙修位已設為【${baseName(w.name)}】（${s.active.length}/${PARTNER_ACTIVE_LIMIT}），${baseName(w.name)} 已現身於房內隨行左右${swapped ? `；${baseName(PARTNER_WOMAN_BY_ID[swapped]?.name || swapped)} 替換轉入後備欄（被動 30%）` : ''}。\n`;
  },

  setBench(p, ref = '') {
    const s = this.ensure(p);
    if (!s) return '';
    const w = resolvePartnerWoman(ref, p);
    if (!w || !s.roster[w.id]) return `尚未收錄「${ref}」。\n`;
    if (s.bench.includes(w.id)) return `${baseName(w.name)}已在後備欄（背景被動 30%）。\n`;
    const posted = this.guardedNotice(p, w);
    if (posted) return `${posted}\n`;
    s.active = s.active.filter((id) => id !== w.id);
    if (s.released?.[w.id]) delete s.released[w.id];
    if (!s.bench.includes(w.id)) s.bench.push(w.id);
    this.syncEntities(p);
    this.world?.d?.ui?.push?.(p, 'partner');
    this.world?.d?.login?.sendRoom?.(p);
    return `已將【${baseName(w.name)}】替換轉入後備欄：不佔出戰位，持續提供背景被動加成（30%${this.tierOf(p) >= DIANFENG_BENCH_AURA_TIER ? '，道侶圓滿後備光環 ×1.30' : ''}）；已穿裝備保留在身，可隨時 partner active ${w.id} 輪換。\n`;
  },

  hasMoSistersSynergy(p) {
    const s = this.ensure(p);
    if (!s) return false;
    return MO_SISTERS_IDS.every((id) => !!s.roster[id]);
  },

  // ── 雙修放飛系統（released 與 active／bench 三態互斥；支援 pocket／station／roam）──
  releasePartner(p, ref = '', modeRaw = 'station', here = false) {
    const s = this.ensure(p);
    if (!s) return { ok: false, error: '只有修士本人能放飛道侶。' };
    const w = resolvePartnerWoman(ref, p);
    if (!w || !s.roster[w.id]) return { ok: false, error: `尚未收錄「${ref}」。` };
    const posted = this.guardedNotice(p, w);
    if (posted) return { ok: false, error: posted };
    const isPocket = /^(pocket|空間|空间|洞天|芥子|花枝)$/i.test(String(modeRaw || ''));
    const isRoam = !isPocket && /^(roam|漫遊|漫游|遊歷|游历)$/i.test(String(modeRaw || ''));
    const mode = isPocket ? 'pocket' : isRoam ? 'roam' : 'station';
    let roomId;
    if (isPocket) {
      const PK = this.world?.d?.pocket;
      const stInfo = PK?.stageInfo?.(p);
      if (!PK || !stInfo || stInfo.stage <= 0) {
        return { ok: false, error: '尚未解鎖隨身空間：需練氣初期（L20+）且修成《顛鳳培元功》或執行 pocket open（或煉化花枝洞天法寶胚）。' };
      }
      PK.installRooms?.();
      roomId = stInfo.partnerHome || stInfo.mainRoom;
    } else {
      const curRoom = p.room?.()?.id || w.room;
      roomId = isRoam ? curRoom : (here ? curRoom : (this.world?.rooms?.has(w.room) ? w.room : curRoom));
    }
    s.active = s.active.filter((id) => id !== w.id);
    s.bench = s.bench.filter((id) => id !== w.id);
    const prevLoot = Array.isArray(s.released[w.id]?.pendingLoot) ? s.released[w.id].pendingLoot : [];
    s.released[w.id] = {
      id: w.id, mode, roomId, homeRoom: w.room || roomId,
      stepCount: 0, tickCount: 0, pendingLoot: prevLoot,
    };
    this.syncEntities(p);
    this.world?.d?.ui?.push?.(p, 'partner');
    this.world?.d?.ui?.push?.(p, 'pocket');
    this.world?.d?.ui?.push?.(p, 'map');
    this.world?.d?.login?.sendRoom?.(p);
    const rName = this.world?.room?.(roomId)?.name || this.world?.rooms?.get(roomId)?.name || roomId;
    const msg = isPocket
      ? `已將【${baseName(w.name)}】放飛至隨身空間・【${rName}】，將於空間內自在走動、照料靈藥並定期產出靈草（維持 15% 遠距心印反哺，裝備全保留）。\n`
      : isRoam
        ? `已放飛【${baseName(w.name)}】開啟自由漫遊（起點：${rName}），期間每回合維持 15% 遠距心印反哺，並會沿同界雙向出口遊歷採集靈物。\n`
        : `已將【${baseName(w.name)}】放飛駐守於【${rName}】（${roomId}），維持 15% 遠距心印反哺；與其同房打坐額外 +5% 洞府靈氣加成。\n`;
    return { ok: true, id: w.id, mode, roomId, msg };
  },

  recallPartner(p, ref = '') {
    const s = this.ensure(p);
    if (!s) return { ok: false, error: '只有修士本人能召回道侶。' };
    const w = resolvePartnerWoman(ref, p);
    if (!w || !s.roster[w.id]) return { ok: false, error: `尚未收錄「${ref}」。` };
    if (!s.released[w.id]) return { ok: false, error: `【${baseName(w.name)}】目前並非放飛狀態。` };
    delete s.released[w.id];
    let dest = 'bench';
    if (s.active.length < PARTNER_ACTIVE_LIMIT) {
      s.active.push(w.id);
      dest = 'active';
    } else if (!s.bench.includes(w.id)) {
      s.bench.push(w.id);
    }
    this.syncEntities(p);
    this.world?.d?.ui?.push?.(p, 'partner');
    this.world?.d?.ui?.push?.(p, 'pocket');
    this.world?.d?.ui?.push?.(p, 'map');
    this.world?.d?.login?.sendRoom?.(p);
    const msg = `已召回【${baseName(w.name)}】，歸入${dest === 'active' ? `隨行出戰位（${s.active.length}/${PARTNER_ACTIVE_LIMIT}）` : '後備欄（背景被動 30%）'}。\n`;
    return { ok: true, id: w.id, dest, msg };
  },

  whereReleased(p, ref = '') {
    const s = this.ensure(p);
    if (!s) return '只有修士本人能查詢放飛道侶。\n';
    const ids = Object.keys(s.released || {});
    if (!ids.length) return '目前沒有放飛中的道侶。可用 partner release <女角> pocket|station [here]|roam 放飛。\n';
    let targetIds = ids;
    if (ref && String(ref).trim()) {
      const w = resolvePartnerWoman(ref, p);
      if (!w || !s.released[w.id]) return `找不到放飛中的道侶「${ref}」。\n`;
      targetIds = [w.id];
    }
    const lines = ['◎ 放飛道侶位置總覽 ◎'];
    for (const id of targetIds) {
      const rel = s.released[id];
      const def = PARTNER_WOMAN_BY_ID[id];
      const rm = this.world?.room?.(rel.roomId) || this.world?.rooms?.get(rel.roomId);
      const lootCount = (rel.pendingLoot || []).reduce((acc, x) => acc + (Number(x.qty) || 1), 0);
      const mLabel = rel.mode === 'roam' ? '漫遊採集' : rel.mode === 'pocket' ? '空間靜修' : '駐地守候';
      lines.push(`  ・【${baseName(def?.name || id)}】模式：${mLabel}｜所在：${rm?.name || rel.roomId}（${rel.roomId}）｜已遊歷 ${rel.stepCount || 0} 步｜待領戰利：${lootCount} 件`);
    }
    return lines.join('\n') + '\n';
  },

  collectReleasedLoot(p, ref = '') {
    const s = this.ensure(p);
    if (!s) return { ok: false, error: '只有修士本人能領取戰利品。' };
    const ids = Object.keys(s.released || {});
    if (!ids.length) return { ok: false, error: '目前沒有放飛中的道侶。' };
    let targetIds = ids;
    if (ref && String(ref).trim()) {
      const w = resolvePartnerWoman(ref, p);
      if (!w || !s.released[w.id]) return { ok: false, error: `「${ref}」目前並非放飛狀態。` };
      targetIds = [w.id];
    }
    const collected = [];
    for (const id of targetIds) {
      const rel = s.released[id];
      const list = Array.isArray(rel?.pendingLoot) ? rel.pendingLoot : [];
      if (!list.length) continue;
      for (const entry of list) {
        const qty = Math.max(1, Number(entry.qty) || 1);
        for (let i = 0; i < qty; i++) {
          if (entry.protoId && this.world?.protos?.has(entry.protoId)) {
            const it = this.world.clone(entry.protoId);
            if (it) { it.moveTo?.(p); collected.push(it.name || entry.name || entry.protoId); continue; }
          }
          p.lingshi = (Number(p.lingshi) || 0) + (Number(entry.lingshi) || 50);
          collected.push(entry.name || '靈石×50');
        }
      }
      rel.pendingLoot = [];
    }
    if (!collected.length) return { ok: false, error: '放飛道侶暫無可領取的採集物品。' };
    this.world?.d?.ui?.push?.(p, 'partner');
    this.world?.d?.ui?.push?.(p, 'pocket');
    this.world?.d?.ui?.push?.(p, 'map');
    this.world?.d?.ui?.push?.(p, 'inv');
    const msg = `已領取放飛道侶帶回的戰利品（共 ${collected.length} 件）：${collected.slice(0, 12).join('、')}${collected.length > 12 ? '…' : ''}。\n`;
    return { ok: true, count: collected.length, items: collected, msg };
  },

  stationedAuraBonus(p) {
    const s = this.ensure(p);
    if (!s || !p?.room?.()) return 0;
    const roomId = p.room().id;
    for (const rel of Object.values(s.released || {})) {
      if (rel?.mode === 'station' && rel.roomId === roomId) return PARTNER_STATION_AURA_BONUS;
    }
    return 0;
  },

  _planePrefixOfRoom(roomId) {
    const id = String(roomId || '');
    if (id.startsWith('w-renjie-')) return 'w-renjie-';
    if (id.startsWith('w-lingjie-')) return 'w-lingjie-';
    if (id.startsWith('w-xianjie-')) return 'w-xianjie-';
    return '';
  },

  _pickRoamLoot(planePrefix) {
    const pool = planePrefix === 'w-xianjie-'
      ? [{ protoId: 'common/jindan-pill', name: '仙靈玉丹', qty: 1 }, { protoId: 'w-lingjie-tianyuan/fabao-temper-stone', name: '淬寶靈晶', qty: 1 }, { protoId: null, name: '仙元石×80', lingshi: 80, qty: 1 }]
      : planePrefix === 'w-lingjie-'
        ? [{ protoId: 'w-lingjie-leiming/taiyi-herb', name: '太乙靈草', qty: 1 }, { protoId: 'w-lingjie-xuetian/xuehai-spirit-crystal', name: '血海靈晶', qty: 1 }, { protoId: 'common/neili-pill', name: '凝元丹', qty: 1 }]
        : [{ protoId: 'common/neili-pill', name: '凝元丹', qty: 1 }, { protoId: 'w-lingjie-mortal/bigu-pill', name: '辟穀丹', qty: 1 }, { protoId: null, name: '下品靈石×40', lingshi: 40, qty: 1 }];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick.protoId && !this.world?.protos?.has(pick.protoId)) return { protoId: null, name: '靈石×50', lingshi: 50, qty: 1 };
    return { ...pick };
  },

  tickReleased(p, opts = {}) {
    const w = this.world;
    if (!p?.isPlayer || p.ghost || !w) return 0;
    const s = this.ensure(p);
    if (!s) return 0;
    const force = !!opts.force;
    let moved = 0;
    for (const [id, rel] of Object.entries(s.released || {})) {
      if (rel.mode !== 'roam' && rel.mode !== 'pocket') continue;
      rel.tickCount = (Number(rel.tickCount) || 0) + 1;
      if (!force && rel.tickCount < PARTNER_ROAM_INTERVAL_TICKS) continue;
      rel.tickCount = 0;
      if (rel.mode === 'pocket') {
        const unlocked = (w.d?.pocket?.unlockedRooms?.(p) || []).map((r) => r.id);
        if (!unlocked.length) continue;
        const others = unlocked.filter((rid) => rid !== rel.roomId);
        const nextId = others.length ? others[Math.floor(Math.random() * others.length)] : rel.roomId;
        rel.roomId = nextId;
        rel.stepCount = (Number(rel.stepCount) || 0) + 1;
        moved++;
        const totalLoot = (rel.pendingLoot || []).reduce((acc, x) => acc + (Number(x.qty) || 1), 0);
        if (totalLoot < 10 && (force || Math.random() < 0.45)) {
          rel.pendingLoot ||= [];
          rel.pendingLoot.push(this._pickRoamLoot('w-lingjie-'));
        }
        const npc = (p.partnerNpcs || []).find((x) => x.partnerId === id);
        const nextRoom = w.room?.(nextId);
        if (npc && nextRoom) npc.moveTo(nextRoom);
        continue;
      }
      const cur = w.rooms.get(rel.roomId);
      if (!cur) continue;
      const planePrefix = this._planePrefixOfRoom(rel.roomId);
      const candidates = [];
      for (const targetId of Object.values(cur.exits || {})) {
        if (!targetId || targetId === rel.roomId) continue;
        if (planePrefix && !String(targetId).startsWith(planePrefix)) continue;
        const next = w.rooms.get(targetId);
        if (!next) continue;
        // 必須為雙向連通出口
        if (!Object.values(next.exits || {}).includes(rel.roomId)) continue;
        candidates.push(targetId);
      }
      if (!candidates.length) continue;
      const nextId = candidates[Math.floor(Math.random() * candidates.length)];
      rel.roomId = nextId;
      rel.stepCount = (Number(rel.stepCount) || 0) + 1;
      moved++;
      const totalLoot = (rel.pendingLoot || []).reduce((acc, x) => acc + (Number(x.qty) || 1), 0);
      if (totalLoot < 10 && (force || Math.random() < 0.35)) {
        rel.pendingLoot ||= [];
        rel.pendingLoot.push(this._pickRoamLoot(planePrefix));
      }
      const npc = (p.partnerNpcs || []).find((x) => x.partnerId === id);
      const nextRoom = w.rooms.get(nextId);
      if (npc && nextRoom) npc.moveTo(nextRoom);
    }
    return moved;
  },

  /**
   * 功力反哺：隨行女修 100%、後備 30%、放飛遠距心印 15%；齊集墨府三嬌額外 +8%。
   */
  bonus(p) {
    const s = this.ensure(p);
    const out = { learned: !!s?.learned, tier: 0, tierName: null, activePct: 0, benchPct: 0, releasedPct: 0, passivePct: 0, moSistersBonus: 0, totalPct: 0, atkPct: 0, neiliPct: 0, bench: 0, active: 0, released: 0, roster: 0 };
    if (!s || !s.learned) return out;
    this.sync(p);
    const tier = this.tierOf(p);
    const info = DIANFENG_TIERS.find((t) => t.tier === tier);
    out.tier = tier;
    out.tierName = info?.name || null;
    if (!info) return out;
    let activePct = 0;
    for (const id of s.active) {
      const w = PARTNER_WOMAN_BY_ID[id];
      const rec = s.roster[id];
      if (!w || !rec) continue;
      const mul = tier >= DIANFENG_SPECIAL_BODY_TIER ? (Number(rec.mul) || Number(w.mul) || 1) : 1;
      activePct += info.pct * 100 * mul;
    }
    let benchPct = 0;
    for (const id of s.bench) {
      const w = PARTNER_WOMAN_BY_ID[id];
      const rec = s.roster[id];
      if (!w) continue;
      const mul = tier >= DIANFENG_SPECIAL_BODY_TIER ? (Number(rec?.mul) || Number(w.mul) || 1) : 1;
      const benchMul = tier >= DIANFENG_BENCH_AURA_TIER ? DIANFENG_BENCH_AURA_MUL : 1;
      benchPct += info.pct * 100 * PARTNER_BENCH_PASSIVE * mul * benchMul;
    }
    let releasedPct = 0;
    const releasedIds = Object.keys(s.released || {});
    for (const id of releasedIds) {
      const w = PARTNER_WOMAN_BY_ID[id];
      const rec = s.roster[id];
      if (!w) continue;
      const mul = tier >= DIANFENG_SPECIAL_BODY_TIER ? (Number(rec?.mul) || Number(w.mul) || 1) : 1;
      releasedPct += info.pct * 100 * PARTNER_RELEASED_PASSIVE * mul;
    }
    const moBonus = this.hasMoSistersSynergy(p) ? 8 : 0;
    // S-01：隨行封頂 45%；後備與放飛共用 15%（依原比例分攤）。
    const activeCapped = Math.min(PARTNER_ACTIVE_CAP, activePct);
    const passiveRaw = benchPct + releasedPct;
    const scale = passiveRaw > PARTNER_PASSIVE_CAP ? PARTNER_PASSIVE_CAP / passiveRaw : 1;
    out.activeRawPct = Math.round(activePct * 100) / 100;
    out.passiveRawPct = Math.round(passiveRaw * 100) / 100;
    out.activeCapped = activePct > PARTNER_ACTIVE_CAP;
    out.passiveCapped = passiveRaw > PARTNER_PASSIVE_CAP;
    benchPct *= scale;
    releasedPct *= scale;
    const total = activeCapped + benchPct + releasedPct + moBonus;
    out.activePct = Math.round(activeCapped * 100) / 100;
    out.benchPct = Math.round(benchPct * 100) / 100;
    out.releasedPct = Math.round(releasedPct * 100) / 100;
    out.passivePct = Math.round((benchPct + releasedPct) * 100) / 100;
    out.moSistersBonus = moBonus;
    out.totalPct = Math.round(total * 100) / 100;
    out.atkPct = out.totalPct;
    out.neiliPct = out.totalPct;
    out.active = s.active.length;
    out.bench = s.bench.length;
    out.released = releasedIds.length;
    out.roster = Object.keys(s.roster).length;
    return out;
  },

  outgoingMultiplier(a, t, cat) {
    if (!a?.isPlayer) return 1;
    const s = this.ensure(a);
    const b = this.bonus(a);
    const g = this.totalGearBonus(a);
    let m = 1;
    if (b.totalPct) m += Math.min(0.6, (b.totalPct / 100) * 0.6);
    if (g.dmg > 0 || g.dmgPct > 0) m += Math.min(0.25, g.dmg * 0.001 + g.dmgPct * 0.005);
    if (s?.niepanLearned) {
      const tri = !!(s.learned && s.yinlongLearned && s.niepanLearned);
      m += tri ? 0.15 : 0.10;
    }
    return m;
  },

  partnerAuto(p, target, combat) {
    const s = this.ensure(p);
    if (!s || (!s.learned && !s.yinlongLearned && !s.niepanLearned) || !s.active.length) return [];
    if (!target || target.dead || target.unconscious > 0 || target.room() !== p.room()) return [];
    const tier = this.tierOf(p);
    const tierRates = { 1: 0.45, 2: 0.55, 3: 0.65, 4: 0.70, 5: 0.75 };
    const both = !!(s.learned && s.yinlongLearned);
    const rng = this.world?.rng;
    const triggered = (both || !!(s.learned && s.niepanLearned)) ? true : (rng ? rng.chance(tierRates[tier] || 0.45) : true);
    if (!triggered) return [];
    this.sync(p);
    // 5 槽隨行道侶每回合隨機取最多 2 位出擊（第二位為合擊）
    const pool = s.active.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = rng?.int ? rng.int(i + 1) : Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const picks = pool.slice(0, PARTNER_STRIKES_PER_ROUND).map((id, k) => ({ id, combo: k > 0 }));
    const out = [];
    for (const pick of picks) {
      const wDef = PARTNER_WOMAN_BY_ID[pick.id];
      const rec = s.roster[pick.id];
      if (!wDef || !rec) continue;
      const nm = baseName(wDef.name);
      const pLv = Math.max(1, Number(rec.level) || Math.floor((this.levelOf(p) || 1) * 0.8));
      const mul = Number(rec.mul) || Number(wDef.mul) || 1;
      const st = this.styleOf(pick.id);
      const moves = (st?.skillTree && st.skillTree.length)
        ? st.skillTree
        : (st?.skill ? [st.skill] : (rec.skill ? [rec.skill] : ['雙修合擊']));
      const mIdx = ((Number(p._partnerMoveIdx) || 0) + 1) >>> 0;
      p._partnerMoveIdx = mIdx;
      const move = moves[(mIdx - 1) % moves.length];
      const g = this.gearBonusOf(rec);
      let base = Math.max(30, Math.round((pLv * 0.45 + (g.dmg || 0) * 1.1) * mul));
      if (g.dmgPct > 0) base = Math.round(base * (1 + Math.min(0.5, g.dmgPct / 100)));
      const elem = this.inferElement(move) || wDef.roots?.[0] || null;
      const rm = elem ? this.rootDamageMultiplier(p, elem) : 1;
      if (rm > 1) base = Math.round(base * rm);
      const mitigated = combat && typeof combat.mitigate === 'function' ? combat.mitigate(base, target) : base;
      const dmg = Math.max(1, Math.round(mitigated));
      const cat = /劍|sword/i.test(move) ? 'sword' : /刀|blade/i.test(move) ? 'blade' : /拳|掌|爪|指|unarmed/i.test(move) ? 'unarmed' : 'spells';
      out.push({
        id: pick.id,
        name: nm,
        cat,
        skill: move,
        dmg,
        msg: `{HIM}【${pick.combo ? '龍鳳和鳴・雙修合擊' : '道侶協戰'}】{NOR}${nm}（L${pLv}）身法輕掠，施展「${move}」攻向「${target.name}」，造成 {HIR}${dmg}{NOR} 點傷害！`,
      });
    }
    return out;
  },

  incomingMultiplier(t, a, opts = {}) {
    if (!t?.isPlayer) return 1;
    const s = this.ensure(t);
    const b = this.bonus(t);
    const g = this.totalGearBonus(t);
    let m = 1;
    if (b.totalPct) m -= Math.min(0.3, (b.totalPct / 100) * 0.3);
    if (g.ac > 0 || g.ward > 0) m -= Math.min(0.25, g.ac * 0.0012 + g.ward * 0.004);
    if (s?.niepanLearned) m -= 0.08;
    return Math.max(0.55, m);
  },

  maxNeiliMult(p) {
    const s = this.ensure(p);
    const b = this.bonus(p);
    let mult = b.totalPct ? (1 + Math.min(0.35, b.totalPct / 100)) : 1;
    if (s?.niepanLearned) mult += 0.12;
    return mult;
  },

  styleOf(ref) {
    const raw = String(ref || '').trim();
    const low = raw.toLowerCase();
    const byId = PARTNER_WOMEN.find((x) => x.id === low || x.origId === low);
    const byName = PARTNER_WOMEN.filter((x) => x.name === raw || baseName(x.name) === baseName(raw));
    const byInc = PARTNER_WOMEN.filter((x) => baseName(x.name).includes(baseName(raw)));
    const w = (byId && byId.style ? byId : null)
      || byName.find((x) => x.style)
      || byId
      || byName[0]
      || byInc.find((x) => x.style)
      || byInc[0];
    if (!w) return null;
    return {
      id: w.id, name: baseName(w.name), style: w.style || null,
      styleLabel: LINGJIE_STYLE_LABELS[w.styleKey] || XIANJIE_STYLE_LABELS[w.styleKey] || w.style || null,
      skill: w.skill || null, skillTree: w.skillTree || (w.skill ? [w.skill] : []), passive: w.passive || null, dualBonus: w.dualBonus || null,
    };
  },

  stylesText() {
    const lines = [`══════ 人界雙修池・${planeWomen('rj').length} 位（全非掌門，可隨主人飛昇同步突破至 L4599）══════`];
    for (const w of planeWomen('rj')) {
      lines.push(`  ・【${baseName(w.name)}】(${w.id}) L${w.level}×${w.mul}｜稱號：${w.title || '道侶'}｜體質：${w.body || '凡軀'}｜駐地：${w.room}`);
    }
    lines.push(`══════ 靈界雙修池・${planeWomen('lj').length} 位（含寶花始祖）══════`);
    for (const w of planeWomen('lj')) {
      lines.push(`  ・【${baseName(w.name)}】(${w.id}) L${w.level}×${w.mul}｜流派：${w.style || '—'}｜主動：${w.skill || '—'}｜技能樹：${(w.skillTree || []).join('／')}`);
      if (w.passive) lines.push(`　　共存後備被動：${w.passive}`);
    }
    lines.push(`══════ 仙界雙修池・${planeWomen('xj').length} 位（全非掌門）══════`);
    for (const w of planeWomen('xj')) {
      lines.push(`  ・【${baseName(w.name)}】(${w.id}) L${w.level}×${w.mul}｜流派：${w.style || '—'}｜主動：${w.skill || '—'}｜技能樹：${(w.skillTree || []).join('／')}${w.requireFlag ? `｜解鎖：${String(w.requireFlag).toUpperCase()}` : ''}`);
      if (w.passive) lines.push(`　　共存後備被動：${w.passive}`);
    }
    lines.push('  指令：dualcult <女角> 收錄｜partner active／bench 輪換｜partner release/recall/where/collect 放飛｜partner style <女角>。');
    return lines.join('\n') + '\n';
  },

  statusText(p) {
    const s = this.ensure(p);
    const b = this.bonus(p);
    const g = this.totalGearBonus(p);
    const L = this.levelOf(p);
    const nameOf = (id) => {
      const rec = s.roster[id];
      const eq = Object.keys(rec?.equip || {}).length;
      return `${baseName(PARTNER_WOMAN_BY_ID[id]?.name || id)}(L${rec?.level || 1}${eq ? `・裝${eq}` : ''})`;
    };
    const relIds = Object.keys(s.released || {});
    const tri = !!(s.learned && s.yinlongLearned && s.niepanLearned);
    const cdLeft = s.niepanLearned ? Math.max(0, Math.ceil((NIEPAN_REBIRTH_CD_MS - (Date.now() - (Number(s.niepanRebirthAt) || 0))) / 1000)) : 0;
    const lines = [
      `══════ 道侶雙修系統・《顛鳳培元功》＆《引龍訣》＆《涅磐聖靈大法》（三界可結侶 ${PARTNER_WOMEN.length} 位，皆成年）══════`,
      `  《顛鳳培元功》：${s.learned ? `已修成（第 ${Math.max(1, b.tier)} 重${b.tierName ? `・${b.tierName}` : ''}）` : '未修成（partner learn 消耗《顛鳳培元功》玉簡，需 L20+）'}${b.moSistersBonus ? '｜【墨府三嬌】共鳴 +8%' : ''}`,
      `  《引龍訣》：${s.yinlongLearned ? '已修成（打坐與雙修轉化 +20%～+35%）' : '未修成（partner learn yinlong，需 L230+）'}${s.learned && s.yinlongLearned && !tri ? '｜【龍鳳和鳴】雙心法協同' : ''}`,
      `  《涅磐聖靈大法》：${s.niepanLearned ? `已修成（火脈+1・修煉+25%・不死火鳳重生${cdLeft > 0 ? `冷卻 ${cdLeft}s` : '就緒'}）` : `未修成（partner learn niepan，需顛鳳已成且 L${NIEPAN_MIN_LEVEL}+）`}${tri ? '｜【三法涅槃・鳳鳴九天】三心法協同' : ''}`,
      `  境界 ${L}：${b.tier ? `反哺比例 ${Math.round((DIANFENG_TIERS.find((t) => t.tier === b.tier)?.pct || 0) * 100)}%（特殊體質第 2 重起 ×1.25–1.45）` : '未達第一重 L20'}`,
      `  隨行雙修位（${s.active.length}/${PARTNER_ACTIVE_LIMIT}）：${s.active.map(nameOf).join('、') || '（空）'}｜隨行 ${b.activePct}%${b.activeCapped ? '（已達上限）' : ''}${g.count ? `｜裝備協戰 攻+${g.dmg}／甲+${g.ac}` : ''}`,
      `  後備欄（${s.bench.length}）：${s.bench.map(nameOf).join('、') || '（空）'}｜背景被動 30% 合計 ${b.benchPct}%（後備與放飛共 ${b.passivePct}%${b.passiveCapped ? '，已達上限' : ''}）${b.tier >= DIANFENG_BENCH_AURA_TIER ? '（道侶圓滿後備光環 ×1.30）' : ''}`,
      `  放飛道侶（${relIds.length}）：${relIds.map((id) => `${nameOf(id)}[${s.released[id].mode === 'roam' ? '漫遊' : '駐地'}]`).join('、') || '（空）'}｜遠距心印 15% 合計 ${b.releasedPct}%`,
      `  合計功力加乘：+${b.totalPct}%（攻擊／法力上限同步增幅；已收錄道侶隨主人飛昇同步突破至 L4599）`,
      (() => {
        const dv = this.dualVenueInfo(p);
        const st = dv.stage;
        const venueDesc = dv.canHere ? `${dv.venueName}（效率 ×${dv.venueMult.toFixed(2)}，可雙修）` : '外部世界（須進入洞府 cave return 或隨身空間 pocket enter）';
        return `  靜室雙修：${st.name}（累計 ${dv.count} 次｜契合點 ${dv.points}${st.nextMinPts ? `/${st.nextMinPts}` : '・已臻圓滿'}｜打坐加成 +${Math.round(st.cultBonus * 100)}%）｜當前場地：${venueDesc}`;
      })(),
      `  人界雙修池（${planeWomen('rj').length} 位）：${planeWomen('rj').map((w) => `${baseName(w.name)}(L${w.level}×${w.mul})`).join('、')}`,
      `  靈界雙修池（${planeWomen('lj').length} 位）：${planeWomen('lj').map((w) => `${baseName(w.name)}(L${w.level}×${w.mul})`).join('、')}`,
      `  仙界雙修池（${planeWomen('xj').length} 位）：${planeWomen('xj').map((w) => `${baseName(w.name)}(L${w.level}×${w.mul})`).join('、')}`,
      '  收錄：親至其所在地，或自身等級達到對方等級後，輸入 dualcult 〈名字〉。',
      '  指令：partner learn [yinlong|niepan]｜shuangxiu [道侶] [丹藥]｜partner practice [道侶]｜dualcult <女角>｜partner active/bench <女角>｜partner release <女角> pocket|station [here]|roam｜partner recall <女角>｜partner where｜partner collect。',
    ];
    return lines.join('\n') + '\n';
  },

  // v135 《引龍訣》採補心法＋雙修靈根補全／重複共鳴／元磁神光連動。
  learnYinlong(p) {
    const s = this.ensure(p);
    if (!s) return { ok: false, error: '只有修士本人能修習《引龍訣》。' };
    if (s.yinlongLearned) return { ok: false, error: '你已修成《引龍訣》。' };
    const F = this.world?.d?.fanren;
    const L = this.levelOf(p);
    if (L < 230) return { ok: false, error: `《引龍訣》須達築基初期（L230+），目前 L${L}。` };
    if (!F?.findItemInInv?.(p, YINLONG_MANUAL) && !F?.findItemInInv?.(p, 'yinlong-jue-yujian') && !F?.findItemInInv?.(p, '引龍訣玉簡')) {
      return { ok: false, error: '你身上沒有《引龍訣》玉簡；取得方式：① 擊殺合歡宗顛鳳秘殿「雲露老魔」或合歡密室「合歡老魔」掉落；② 於魔道六宗「黑煞暗市掌櫃」或「大晉坊市掌櫃」花費 18,000 靈石購得，取得後輸入 partner learn yinlong 修習。' };
    }
    F.consumeItem?.(p, YINLONG_MANUAL, 1);
    s.yinlongLearned = true;
    this.world?.d?.ui?.push?.(p, 'partner');
    const both = s.learned && s.yinlongLearned;
    return {
      ok: true,
      both,
      text: `已修成《引龍訣》！打坐與雙修修為轉化額外 +20%～+35%${both ? '，並觸發【龍鳳和鳴】雙心法協同（反哺 +10%、靈根共鳴 ×1.2、合擊冷卻 -1 回合）！' : '。'}`,
    };
  },

  // v158 《涅磐聖靈大法》葉家天鳳真血雙修秘術：體質改易＋不死火鳳重生。
  learnNiepan(p) {
    const s = this.ensure(p);
    if (!s) return { ok: false, error: '只有修士本人能修習《涅磐聖靈大法》。' };
    if (s.niepanLearned) return { ok: false, error: '你已修成《涅磐聖靈大法》。' };
    if (!s.learned) return { ok: false, error: '須先修成《顛鳳培元功》（partner learn），方可參悟《涅磐聖靈大法》。' };
    const F = this.world?.d?.fanren;
    const L = this.levelOf(p);
    if (L < NIEPAN_MIN_LEVEL) return { ok: false, error: `《涅磐聖靈大法》須達化神初期（L${NIEPAN_MIN_LEVEL}+），目前 L${L}。` };
    if (!F?.findItemInInv?.(p, NIEPAN_MANUAL)
      && !F?.findItemInInv?.(p, 'niepan-shengling-dafa-yujian')
      && !F?.findItemInInv?.(p, '《涅磐聖靈大法》玉簡')
      && !F?.findItemInInv?.(p, '《涅槃聖靈大法》玉簡')) {
      return { ok: false, error: '你身上沒有《涅磐聖靈大法》玉簡；取得方式：① 至靈界天淵葉家飛昇別苑向葉穎詢問 ask 葉穎 about 涅磐聖靈大法（達 L987+ 或已結侶即贈）；② 擊敗魔界涅槃始祖或靈界葉家大長老掉落；③ 於天淵拍賣會主事或百造兵甲閣掌櫃購得，取得後輸入 partner learn niepan 修習。' };
    }
    F.consumeItem?.(p, NIEPAN_MANUAL, 1);
    s.niepanLearned = true;
    this.world?.d?.ui?.push?.(p, 'partner');
    const tri = !!(s.learned && s.yinlongLearned && s.niepanLearned);
    return {
      ok: true,
      tri,
      text: `已修成《涅磐聖靈大法》！開啟【天鳳體質改易】（火脈共鳴 +1、修煉 +25%、收錄葉穎再 +10%、攻防與法力上限提升）與【不死火鳳・涅槃重生】（瀕死回血 60%＋回內 40% 並火浪反震，冷卻 180 秒）${tri ? '，並觸發【三法涅槃・鳳鳴九天】三心法協同（靈根共鳴 ×1.35、傷害再 +15%）！' : '。'}`,
    };
  },

  tryNiepanRebirth(t, dmg, attacker = null) {
    if (!t?.isPlayer) return false;
    const s = this.ensure(t);
    if (!s?.niepanLearned) return false;
    if ((Number(t.hp) || 0) - (Number(dmg) || 0) > 0) return false;
    const now = Date.now();
    if (now - (Number(s.niepanRebirthAt) || 0) < NIEPAN_REBIRTH_CD_MS) return false;
    s.niepanRebirthAt = now;
    t.hp = Math.max(1, Math.round((Number(t.maxHp) || 1) * 0.6));
    t.neili = Math.min(Number(t.maxNeili) || 0, (Number(t.neili) || 0) + Math.round((Number(t.maxNeili) || 0) * 0.4));
    try { this.world?.d?.login?.sendVitals?.(t); } catch (err) { swallow('partner.tryNiepanRebirth', err); }
    const room = t.room?.();
    if (room && this.world?.d?.combat?.msg) {
      this.world.d.combat.msg(room, '{HIR}【涅磐聖靈大法・不死火鳳重生】{NOR}$N體內天鳳真血驟燃，於瀕死之際涅槃再生，氣血與真元轟然回湧！', t, t);
    } else {
      t.tell?.('{HIR}【涅磐聖靈大法・不死火鳳重生】{NOR}體內天鳳真血驟燃，於瀕死之際涅槃再生，氣血與真元轟然回湧！\n');
    }
    if (attacker && !attacker.dead && attacker.room?.() === room) {
      const burn = Math.max(50, Math.round((Number(t.maxHp) || 1) * 0.08));
      attacker.hp = Math.max(1, (Number(attacker.hp) || 1) - burn);
      if (room && this.world?.d?.combat?.msg) {
        this.world.d.combat.msg(room, `{HIY}天鳳涅槃火浪向四周炸裂，反震${attacker.name} {HIR}${burn}{NOR} 點灼傷！`, t, attacker);
      }
    }
    return true;
  },

  _playerBaseRoots(p) {
    const out = [];
    const rr = p?.fanren?.root || this.world?.d?.fanren?.rootOf?.(p) || null;
    const raw = Array.isArray(rr?.elements) ? rr.elements
      : Array.isArray(p?.roots) ? p.roots
        : rr?.id ? [String(rr.id)] : [];
    const map = { 金: 'metal', 木: 'wood', 水: 'water', 火: 'fire', 土: 'earth', 風: 'wind', 雷: 'thunder', 冰: 'ice', 暗: 'dark', metal: 'metal', wood: 'wood', water: 'water', fire: 'fire', earth: 'earth', wind: 'wind', thunder: 'thunder', ice: 'ice', dark: 'dark' };
    for (const x of raw) {
      const k = map[String(x || '').toLowerCase()] || map[String(x || '')];
      if (k) out.push(k);
    }
    if (rr?.type === '五行' || rr?.id === 'zhen' || rr?.id === 'wei') {
      for (const e of FIVE_ELEMENTS) if (!out.includes(e)) out.push(e);
    }
    return out;
  },

  _synergyMult(s) {
    if (s?.learned && s?.yinlongLearned && s?.niepanLearned) return 1.35;
    if (s?.learned && s?.niepanLearned) return 1.25;
    if (s?.learned && s?.yinlongLearned) return 1.2;
    return 1;
  },

  effectiveRoots(p) {
    const s = this.ensure(p);
    const counts = new Map();
    const bump = (r) => {
      if (!r) return;
      counts.set(r, (counts.get(r) || 0) + 1);
    };
    for (const r of this._playerBaseRoots(p)) bump(r);
    if (s?.niepanLearned) bump('fire');
    if (s && (s.learned || s.yinlongLearned || s.niepanLearned)) {
      for (const id of s.active) {
        const w = PARTNER_WOMAN_BY_ID[id];
        if (!w) continue;
        for (const r of w.roots || []) bump(r);
      }
    }
    const elements = new Set(counts.keys());
    const missingFive = FIVE_ELEMENTS.filter((e) => !elements.has(e));
    const syn = this._synergyMult(s);
    const resonances = [];
    for (const [r, c] of counts.entries()) {
      if (c >= 2) {
        const stacks = Math.min(3, c - 1);
        const pct = Math.round((stacks * 12) * syn);
        resonances.push({ root: r, label: ROOT_LABELS[r] || r, count: c, stacks, bonusPct: pct });
      }
    }
    return {
      counts,
      elements,
      hasFiveElements: missingFive.length === 0,
      missingFive: missingFive.map((e) => ROOT_LABELS[e] || e),
      missingFiveKeys: missingFive,
      resonances,
      bothArts: Boolean(s?.learned && s?.yinlongLearned),
      niepanLearned: Boolean(s?.niepanLearned),
      triArts: Boolean(s?.learned && s?.yinlongLearned && s?.niepanLearned),
    };
  },

  inferElement(text) {
    const t = String(text || '');
    if (/冰|寒|霜|雪|玄冰|ice|frost/i.test(t)) return 'ice';
    if (/火|炎|焰|焚|赤陽|純陽|落日|幻日|fire|flame/i.test(t)) return 'fire';
    if (/水|海|浪|泉|水衍|water/i.test(t)) return 'water';
    if (/木|青木|藤|枯榮|憐花|花|wood/i.test(t)) return 'wood';
    if (/金|庚金|劍氣|太白|metal/i.test(t)) return 'metal';
    if (/土|山嶽|重岳|地脈|earth/i.test(t)) return 'earth';
    if (/雷|電|紫霄|辟邪|thunder/i.test(t)) return 'thunder';
    if (/風|疾風|風雷|移星|wind/i.test(t)) return 'wind';
    if (/暗|魔|煞|陰|鬼|玄天靈域|dark/i.test(t)) return 'dark';
    return null;
  },

  rootDamageMultiplier(p, element) {
    const s = this.ensure(p);
    if (!s || (!s.learned && !s.yinlongLearned && !s.niepanLearned) || !element) return 1;
    const eff = this.effectiveRoots(p);
    const c = eff.counts.get(element) || 0;
    if (c < 2) return 1;
    const stacks = Math.min(3, c);
    const rawBonus = Math.min(0.36, stacks * 0.12);
    const syn = this._synergyMult(s);
    return 1 + rawBonus * syn;
  },

  dualStageOf(p) {
    const s = this.ensure(p);
    const pts = Number(s?.dualPoints) || 0;
    let curIdx = 0;
    for (let i = 0; i < DUAL_CULT_STAGES.length; i++) {
      if (pts >= DUAL_CULT_STAGES[i].minPts) curIdx = i;
    }
    const cur = DUAL_CULT_STAGES[curIdx];
    const next = DUAL_CULT_STAGES[curIdx + 1] || null;
    return { ...cur, nextMinPts: next ? next.minPts : null, nextName: next ? next.name : null };
  },

  dualVenueInfo(p) {
    const w = this.world;
    const s = this.ensure(p);
    const stage = this.dualStageOf(p);
    const count = Number(s?.dualCount) || 0;
    const points = Number(s?.dualPoints) || 0;
    const cost = Math.max(10, Math.round(20 + this.levelOf(p) * 0.06));
    const room = p?.room?.();
    const roomId = room?.id || '';

    let canHere = false;
    let venueType = null;
    let venueName = room?.name || '';
    let roomKey = '';
    let venueMult = 1;
    let curCave = null;

    const cave = w?.d?.cave?.currentCave?.(p) || null;
    if (cave) {
      curCave = cave;
      canHere = true;
      venueType = 'cave';
      roomKey = room?.caveKey || 'hall';
      const tierBase = ({ 1: 1.10, 2: 1.25, 3: 1.40 })[cave.tier] || 1.10;
      const roomBonus = ['hall', 'chamber', 'immortal_spring', 'time_tower'].includes(roomKey) ? 0.15 : 0;
      venueMult = Math.round((tierBase + roomBonus) * 100) / 100;
      venueName = room?.name || cave.name;
    } else if (w?.d?.pocket?.inPocket?.(p)) {
      canHere = true;
      venueType = 'pocket';
      roomKey = String(roomId).split('/').pop();
      const pStage = Number(w.d.pocket.stageOf?.(p)) || 1;
      const stageBase = ({ 1: 1.10, 2: 1.25, 3: 1.45 })[pStage] || 1.10;
      const roomBonus = ['nuancui-pavilion', 'time-spirit-tower'].includes(roomKey) ? 0.15 : 0;
      venueMult = Math.round((stageBase + roomBonus) * 100) / 100;
      venueName = room?.name || w.d.pocket.stageInfo?.(p)?.name || '隨身空間';
    }

    const eligible = [];
    if (s) {
      const seen = new Set();
      const pushElig = (id, where, prio) => {
        if (!id || seen.has(id)) return;
        const def = PARTNER_WOMAN_BY_ID[id];
        const rec = s.roster[id];
        if (!def || !rec) return;
        seen.add(id);
        eligible.push({
          id,
          name: baseName(def.name),
          title: def.title || '道侶',
          mul: Number(rec.mul) || Number(def.mul) || 1,
          intimacy: Number(rec.intimacy) || 0,
          where,
          prio,
        });
      };
      // Priority 1: 同房實體（放飛駐地於此或同房洞府護衛；漫遊中須先 recall 召回）
      for (const [id, rel] of Object.entries(s.released || {})) {
        if (rel?.mode !== 'roam' && rel?.roomId && rel.roomId === roomId) pushElig(id, 'here', 1);
      }
      if (curCave) {
        for (const g of curCave.guards || []) {
          if (g?.kind === 'partner' && g.id && s.roster[g.id]) {
            if (g.roomKey === roomKey) pushElig(g.id, 'here', 1);
          }
        }
      }
      // Priority 2: 隨行道侶
      for (const id of s.active) pushElig(id, 'active', 2);
      // Priority 3: 空間放飛（身在空間）或本洞府護衛（身在本洞府）
      if (venueType === 'pocket') {
        for (const [id, rel] of Object.entries(s.released || {})) {
          if (rel?.mode === 'pocket') pushElig(id, 'pocket', 3);
        }
      }
      if (curCave) {
        for (const g of curCave.guards || []) {
          if (g?.kind === 'partner' && g.id && s.roster[g.id]) pushElig(g.id, 'cave_guard', 3);
        }
      }
      // Priority 4: 後備欄道侶（可邀入靜室共修）
      for (const id of s.bench) pushElig(id, 'bench', 4);
      eligible.sort((a, b) => a.prio - b.prio || b.intimacy - a.intimacy);
    }

    let reason = '';
    if (!canHere) reason = '須進入自家洞府（cave return）或隨身空間（pocket enter）方可與道侶靜室雙修。';
    else if (!s?.learned) reason = '尚未修成《顛鳳培元功》（請先取得玉簡並輸入 partner learn）。';
    else if (!eligible.length) reason = '尚無可共修之已收錄道侶，請先 dualcult <女角> 結侶或召回放飛道侶。';

    return {
      canHere,
      venueType,
      venueName,
      roomKey,
      venueMult,
      cost,
      stage,
      count,
      points,
      eligible,
      reason,
      pillHint: '回氣丹／凝元丹／回靈丹／培元丹／靈元丹',
    };
  },

  _dualPillRule(it) {
    if (!it) return null;
    const tail = String(it.protoId || '').split('/').pop();
    const nm = String(it.name || '');
    if (DUAL_CULT_PILLS[tail]) return DUAL_CULT_PILLS[tail];
    for (const rule of Object.values(DUAL_CULT_PILLS)) {
      if (rule.names.some((x) => nm === x)) return rule;
    }
    return null;
  },

  _dualHardBlocked(it) {
    if (!it) return '無效物品';
    if (it.equipped) return `「${it.name}」正在裝備中`;
    if (it.locked) return `「${it.name}」已鎖定（輸入 keep ${it.name} off 解除）`;
    if (it.has?.('quest') || it.proto?.flags?.includes?.('quest')) return `「${it.name}」為任務／劇情物品`;
    if (it.fabao || it.type === 'fabao' || it.proto?.fabao) return `「${it.name}」為法寶`;
    if (it.weapon || it.armor || it.type === 'weapon' || it.type === 'armor') return `「${it.name}」為武器／防具`;
    if (it.book || it.type === 'book' || /manual|yujian|玉簡|秘笈|秘籍|圖譜|秘卷/.test(`${it.protoId || ''} ${it.name || ''}`)) return `「${it.name}」為功法玉簡／秘笈`;
    if (it.pill?.effect === 'realm' || /結金丹|降塵丹|化神丹|補天丹|凝嬰丹|築基丹|凝金丹|煉虛丹|合體丹|破境/.test(it.name || '')) return `「${it.name}」為破境丹藥`;
    if (/煉屍胚|lianshi-pei|煞妖丹|玄陰鬼火|玄陰煉屍|分魂玉簡|魔令|魔幡/.test(`${it.protoId || ''} ${it.name || ''}`)) return `「${it.name}」為傀儡／靈寵／化身進階素材`;
    return null;
  },

  dualCultivateSession(p, arg = '') {
    const w = this.world;
    const s = this.ensure(p);
    if (!s) return { ok: false, error: '只有修士本人能進行雙修。' };
    if (p.isFighting?.()) {
      const msg = '戰鬥中無法與道侶雙修。';
      p.tell?.(`${msg}\n`);
      return { ok: false, error: msg };
    }
    const v = this.dualVenueInfo(p);
    if (!v.canHere) {
      const msg = '此地非清靜道場，無法進行雙修修煉。請先進入自家洞府（cave return）或隨身芥子／花枝／掌天空間（pocket enter）再與道侶雙修。';
      p.tell?.(`{YEL}${msg}{NOR}\n`);
      return { ok: false, error: v.reason || msg };
    }
    if (!s.learned) {
      const msg = '尚未修成《顛鳳培元功》，請先輸入 partner learn 修習後再進行雙修。';
      p.tell?.(`{YEL}${msg}{NOR}\n`);
      return { ok: false, error: v.reason || msg };
    }
    if (!Object.keys(s.roster).length) {
      const msg = '你尚未收錄任何道侶，請先輸入 dualcult <女角> 結侶。';
      p.tell?.(`{YEL}${msg}{NOR}\n`);
      return { ok: false, error: msg };
    }

    const raw = String(arg || '').trim();
    const parts = raw ? raw.split(/\s+/).filter(Boolean) : [];
    let partnerRef = '';
    let pillRef = '';
    if (parts.length >= 2) {
      partnerRef = parts[0];
      pillRef = parts.slice(1).join(' ');
    } else if (parts.length === 1) {
      const tok = parts[0];
      const maybePartner = resolvePartnerWoman(tok, p);
      if (maybePartner && s.roster[maybePartner.id]) partnerRef = tok;
      else {
        const low = tok.toLowerCase();
        const maybeItem = (p.inv || []).find((it) => it && ((it.name || '').toLowerCase() === low || (it.name || '').includes(tok) || String(it.protoId || '').toLowerCase().includes(low)));
        if (maybeItem) pillRef = tok;
        else partnerRef = tok;
      }
    }

    // 選擇道侶
    let def = null;
    if (partnerRef) {
      const found = resolvePartnerWoman(partnerRef, p);
      if (!found || !s.roster[found.id]) {
        const msg = `尚未收錄道侶「${partnerRef}」；可共修：${v.eligible.map((x) => x.name).join('、') || '（暫無）'}。`;
        p.tell?.(`{YEL}${msg}{NOR}\n`);
        return { ok: false, error: msg };
      }
      if (!v.eligible.some((x) => x.id === found.id)) {
        const posted = w?.d?.cave?.findGuardAssignment?.(p, 'partner', found.id);
        const msg = posted
          ? `「${baseName(found.name)}」目前派駐於其他洞府【${posted.cave.name}】，請先 cave unguard ${baseName(found.name)} 或返回該座洞府。`
          : `「${baseName(found.name)}」目前正在外界放飛中，請先 partner recall ${baseName(found.name)} 召回後再共修。`;
        p.tell?.(`{YEL}${msg}{NOR}\n`);
        return { ok: false, error: msg };
      }
      def = found;
    } else {
      if (!v.eligible.length) {
        const msg = '目前沒有可邀入靜室共修的道侶（放飛中請先 partner recall）。';
        p.tell?.(`{YEL}${msg}{NOR}\n`);
        return { ok: false, error: msg };
      }
      def = PARTNER_WOMAN_BY_ID[v.eligible[0].id];
    }
    const rec = s.roster[def.id];
    const pName = baseName(def.name);

    // 檢查指定丹藥（安全白名單與硬性禁吃）
    let usedPill = null;
    let pillRule = null;
    if (pillRef) {
      const low = pillRef.toLowerCase();
      const targetItem = (p.inv || []).find((it) => it && ((it.name || '').toLowerCase() === low || String(it.protoId || '').toLowerCase() === low || String(it.protoId || '').toLowerCase().endsWith('/' + low)))
        || (p.inv || []).find((it) => it && (it.name || '').includes(pillRef));
      if (!targetItem) {
        const msg = `背包中找不到養元丹藥「${pillRef}」（白名單：${v.pillHint}）。`;
        p.tell?.(`{YEL}${msg}{NOR}\n`);
        return { ok: false, error: msg };
      }
      const blocked = this._dualHardBlocked(targetItem);
      if (blocked) {
        const msg = `不可用於雙修：${blocked}。僅可使用養元丹藥（${v.pillHint}）。`;
        p.tell?.(`{HIR}${msg}{NOR}\n`);
        return { ok: false, blocked: true, error: msg };
      }
      pillRule = this._dualPillRule(targetItem);
      if (!pillRule) {
        const msg = `「${targetItem.name}」不在雙修養元丹藥白名單內（僅可使用：${v.pillHint}）。`;
        p.tell?.(`{YEL}${msg}{NOR}\n`);
        return { ok: false, blocked: true, error: msg };
      }
      usedPill = targetItem;
    }

    let pillBonus = 1;
    let materialUsed = '';
    if (usedPill) {
      const usedProto = usedPill.protoId;
      const usedName = usedPill.name || usedProto;
      pillBonus = pillRule.bonus;
      usedPill.moveTo?.(null);
      const remain = (p.inv || []).filter((it) => it && it.protoId === usedProto).length;
      materialUsed = `【${usedName} ×1】（剩餘 ${remain} 份，丹藥增幅 ×${pillBonus.toFixed(2)}）`;
    } else if ((Number(p.gold) || 0) >= v.cost) {
      p.gold = (Number(p.gold) || 0) - v.cost;
      materialUsed = `靈石（${v.cost}）`;
    } else {
      const msg = `布設雙修聚靈香陣需消耗 ${v.cost} 靈石（目前持有 ${p.gold || 0}）；亦可備妥${v.pillHint}搭配雙修。`;
      p.tell?.(`{YEL}${msg}{NOR}\n`);
      return { ok: false, error: msg };
    }

    const tier = Math.max(1, this.tierOf(p));
    const partnerMul = Number(rec.mul) || Number(def.mul) || 1;
    const beforeStage = this.dualStageOf(p);
    const artsMult = this._synergyMult(s);
    const isMo = this.hasMoSistersSynergy(p) && MO_SISTERS_IDS.includes(def.id);
    const moMult = this.hasMoSistersSynergy(p) ? 1.08 : 1.0;
    const lingchao = w?.pureLingjie ? (Number(w.d.nature?.lingchaoBonus?.()) || 1) : 1;
    const totalMult = v.venueMult * (0.7 + partnerMul * 0.3) * beforeStage.sessionMult * artsMult * moMult * pillBonus * lingchao;

    const dualGain = Math.max(3, Math.round(6 * v.venueMult * partnerMul * pillBonus));
    s.dualCount = (Number(s.dualCount) || 0) + 1;
    s.dualPoints = (Number(s.dualPoints) || 0) + dualGain;
    rec.intimacy = (Number(rec.intimacy) || 0) + 1;
    const afterStage = this.dualStageOf(p);
    const promoted = afterStage.id !== beforeStage.id;

    // 基本功夫與特殊功夫經驗點數提升（受技能上限 cap 保護）
    const S = w?.d?.skills;
    const skillGains = [];
    if (S?.improve && S?.cap && S?.need && S?.def) {
      const cap = S.cap(p);
      const basicPriority = [...new Set(['force', S.attackCat?.(p) || 'unarmed', 'dodge', 'parry'])];
      const learnedBasics = Object.keys(p.skills || {})
        .filter((sk) => (p.skills[sk] || 0) > 0 && S.def(sk)?.type === 'basic' && (p.skills[sk] || 0) < cap)
        .sort((a, b) => {
          const ia = basicPriority.indexOf(a);
          const ib = basicPriority.indexOf(b);
          const pa = ia >= 0 ? ia : 99;
          const pb = ib >= 0 ? ib : 99;
          return pa !== pb ? pa - pb : (p.skills[a] || 0) - (p.skills[b] || 0);
        })
        .slice(0, 2);
      const roots = new Set(def.roots || []);
      const learnedSpecials = Object.keys(p.skills || {})
        .filter((sk) => {
          const d = S.def(sk);
          return !!d && (p.skills[sk] || 0) > 0 && d.type !== 'basic' && (p.skills[sk] || 0) < cap;
        })
        .sort((a, b) => {
          const ea = (S.enabledAs?.(p, a)?.length || 0) > 0 ? 0 : 1;
          const eb = (S.enabledAs?.(p, b)?.length || 0) > 0 ? 0 : 1;
          if (ea !== eb) return ea - eb;
          const ra = roots.has(this.inferElement(S.name(a))) ? 0 : 1;
          const rb = roots.has(this.inferElement(S.name(b))) ? 0 : 1;
          if (ra !== rb) return ra - rb;
          return (p.skills[a] || 0) - (p.skills[b] || 0);
        })
        .slice(0, 2);
      for (const sk of [...learnedBasics, ...learnedSpecials]) {
        const curLv = p.skills[sk] || 0;
        const pts = Math.max(12, Math.round(S.need(curLv) * 0.22 * totalMult));
        const up = S.improve(p, sk, pts);
        skillGains.push({ skill: sk, name: S.name(sk), type: S.def(sk)?.type || 'special', pts, up });
      }
    }

    // 修為累積或舊版潛能
    const cultPct = Math.round((8 + Math.min(8, tier * 1.2)) * totalMult * 10) / 10;
    let levelsGained = 0;
    let potGain = 0;
    if (w?.pureLingjie && w.d.leveling?.gainCultivation) {
      levelsGained = w.d.leveling.gainCultivation(p, cultPct, { quiet: true }) || 0;
    } else {
      potGain = Math.max(15, Math.round(this.levelOf(p) * 0.5 * totalMult));
      const pCap = w?.d?.combat?.potCap?.(p) || ((Number(p.pot) || 0) + potGain);
      p.pot = Math.min(pCap, (Number(p.pot) || 0) + potGain);
    }

    // 氣血、精神、內力溫潤回復 20% 並緩步溫養丹田上限
    if (p.maxHp) p.hp = Math.min(p.maxHp, (Number(p.hp) || 0) + Math.round(p.maxHp * 0.2));
    if (p.maxJing) p.jing = Math.min(p.maxJing, (Number(p.jing) || 0) + Math.round(p.maxJing * 0.2));
    if (p.maxNeili) p.neili = Math.min(p.maxNeili, (Number(p.neili) || 0) + Math.round(p.maxNeili * 0.2));
    const fCap = w?.d?.cultivate?.forceCap?.(p) || 0;
    let neiliCapGain = 0;
    if (fCap > (Number(p.maxNeiliBase) || 0)) {
      neiliCapGain = Math.min(fCap - (Number(p.maxNeiliBase) || 0), Math.max(2, Math.round((4 + tier * 2) * v.venueMult * artsMult * lingchao)));
      p.maxNeiliBase = (Number(p.maxNeiliBase) || 0) + neiliCapGain;
    }

    const sceneIdx = Number(s.dualSceneIdx) || 0;
    s.dualSceneIdx = sceneIdx + 1;
    const narrative = renderDualCultNarrative({
      venue: v,
      partnerDef: def,
      partnerName: pName,
      stage: afterStage,
      arts: { learned: s.learned, yinlong: s.yinlongLearned, niepan: s.niepanLearned },
      intimacy: rec.intimacy,
      isMoSisters: isMo,
      index: sceneIdx,
    });

    const skLine = skillGains.length
      ? skillGains.map((g) => `${g.name}+${g.pts}點${g.up ? `(升${g.up}級)` : ''}`).join('、')
      : '（暫無可提升之未滿級武功）';
    const gainParts = [
      w?.pureLingjie ? `修為 +${cultPct}%${levelsGained ? `（突破 +${levelsGained} 級）` : ''}` : `潛能 +${potGain}`,
      neiliCapGain > 0 ? `丹田上限 +${neiliCapGain}` : null,
      `契合 +${dualGain}（${afterStage.name}・${s.dualPoints}${afterStage.nextMinPts ? `/${afterStage.nextMinPts}` : ''}）`,
      `共修 ${rec.intimacy} 次`,
    ].filter(Boolean);
    const summaryText = [
      narrative.fullText,
      `{HIG}◎ 雙修結算（${v.venueName}・×${v.venueMult.toFixed(2)}｜消耗 ${materialUsed}${lingchao > 1 ? '｜靈潮 +30%' : ''}）：{NOR}`,
      `  ${gainParts.join('｜')}`,
      `  功法感悟：${skLine}`,
      promoted ? `{HIY}★ 契合突破！雙修境界晉升為【${afterStage.name}】（打坐轉化加成 +${Math.round(afterStage.cultBonus * 100)}%，雙修效率 ×${afterStage.sessionMult.toFixed(2)}）！{NOR}` : null,
    ].filter(Boolean).join('\n');

    p.tell?.(summaryText + '\n');
    w?.d?.login?.sendVitals?.(p);
    w?.d?.ui?.push?.(p, 'partner');
    w?.d?.ui?.push?.(p, 'skills');
    if (v.venueType === 'pocket') w?.d?.ui?.push?.(p, 'pocket');
    if (v.venueType === 'cave') w?.d?.ui?.push?.(p, 'cave');
    if (usedPill) w?.d?.ui?.push?.(p, 'inv');

    return {
      ok: true,
      partnerId: def.id,
      partnerName: pName,
      venueType: v.venueType,
      venueName: v.venueName,
      venueMult: v.venueMult,
      cost: usedPill ? 0 : v.cost,
      material: materialUsed,
      dualGain,
      dualCount: s.dualCount,
      dualPoints: s.dualPoints,
      stage: afterStage,
      promoted,
      intimacy: rec.intimacy,
      cultPct,
      levelsGained,
      potGain,
      skillGains,
      neiliCapGain,
      narrative,
      msg: summaryText,
    };
  },

  cultivateRateBonus(p) {
    const s = this.ensure(p);
    if (!s) return 0;
    let bonus = 0;
    if (s.yinlongLearned) {
      const t = this.tierOf(p);
      bonus += t >= 5 ? 0.35 : t >= 4 ? 0.30 : t >= 3 ? 0.25 : 0.20;
    }
    if (s.niepanLearned) {
      bonus += 0.25;
      if (s.roster?.['lj-ye-ying']) bonus += 0.10;
    }
    if (s.learned || s.yinlongLearned || s.niepanLearned) {
      const eff = this.effectiveRoots(p);
      const totalStacks = eff.resonances.reduce((acc, r) => acc + r.stacks, 0);
      bonus += totalStacks * 0.15;
    }
    if (this.hasMoSistersSynergy(p)) bonus += 0.08;
    bonus += (this.dualStageOf(p)?.cultBonus || 0);
    return bonus;
  },

  command(p, arg = '') {
    const s = this.ensure(p);
    if (!s) return '只有修士本人能使用雙修系統。\n';
    const raw = String(arg || '').trim();
    if (!raw || /^(status|狀態|状态|list|列表|名冊|名册|show)$/i.test(raw)) return this.statusText(p);
    const parts = raw.split(/\s+/);
    const head = parts[0].toLowerCase();
    const rest = parts.slice(1).join(' ').trim();
    if (/^(practice|shuangxiu|cultivate|共修|同修|合修|修煉|修炼|互動|互动)$/i.test(head)) {
      this.dualCultivateSession(p, rest);
      return '';
    }
    if (/^(learn|修習|修习|學習|学习)$/i.test(head)) {
      if (/yinlong|引龍|引龙/i.test(rest)) {
        const r = this.learnYinlong(p);
        return (r.ok ? r.text : r.error) + '\n';
      }
      if (/niepan|shengling|涅磐|涅槃|聖靈|圣灵/i.test(rest)) {
        const r = this.learnNiepan(p);
        return (r.ok ? r.text : r.error) + '\n';
      }
      const r = this.learnDianfeng(p);
      return (r.ok ? r.text : r.error) + '\n';
    }
    if (/^(styles|流派|流派列表)$/i.test(head)) return this.stylesText();
    if (/^(style|tree|流派樹|技能樹)$/i.test(head)) {
      const info = this.styleOf(rest || raw);
      if (!info) return `沒有「${rest || raw}」這位雙修女角。\n`;
      return `【${info.name}】流派：${info.style || '（未標記）'}${info.styleLabel ? `（${info.styleLabel}）` : ''}｜主動技能：${info.skill || '無'}｜技能樹：${(info.skillTree || []).join('、') || '無'}\n  共存後備被動：${info.passive || '無'}\n  共鳴：${info.dualBonus || '無'}\n`;
    }
    if (/^(inspect|view|查看|詳情)$/i.test(head)) {
      const w = resolvePartnerWoman(rest, p);
      if (!w || !s.roster[w.id]) return `尚未收錄「${rest}」。\n`;
      return this.inspectText(p, w.id);
    }
    if (/^(equip|裝備|装备|穿戴)$/i.test(head)) {
      if (parts.length < 3) return '用法：partner equip <道侶> <裝備>。\n';
      const r = this.equipPartner(p, parts[1], parts.slice(2).join(' '));
      return (r.ok ? r.msg : r.error) + '\n';
    }
    if (/^(unequip|卸下|脫下|脱下)$/i.test(head)) {
      if (parts.length < 3) return '用法：partner unequip <道侶> <部位|all>。\n';
      const r = this.unequipPartner(p, parts[1], parts.slice(2).join(' '));
      return (r.ok ? r.msg : r.error) + '\n';
    }
    if (/^(release|放飛|放飞)$/i.test(head)) {
      if (parts.length < 2) return '用法：partner release <女角> station [here]｜partner release <女角> roam。\n';
      const mode = parts[2] || 'station';
      const here = /^(here|此處|此处|這裡|这里)$/i.test(parts[3] || '');
      const r = this.releasePartner(p, parts[1], mode, here);
      return r.ok ? r.msg : (r.error + '\n');
    }
    if (/^(recall|召回)$/i.test(head)) {
      if (!rest) return '用法：partner recall <女角>。\n';
      const r = this.recallPartner(p, rest);
      return r.ok ? r.msg : (r.error + '\n');
    }
    if (/^(where|在哪|位置)$/i.test(head)) return this.whereReleased(p, rest);
    if (/^(collect|領取|领取|收取)$/i.test(head)) {
      const r = this.collectReleasedLoot(p, rest);
      return r.ok ? r.msg : (r.error + '\n');
    }
    if (/^(active|出戰|出战|隨行|随行)$/i.test(head)) return rest ? this.setActive(p, rest) : this.statusText(p);
    if (/^(bench|後備|后备|替補|替补)$/i.test(head)) return rest ? this.setBench(p, rest) : this.statusText(p);
    if (/^(dualcult|雙修|双修|收錄|收录)$/i.test(head)) return this.dualcult(p, rest);
    return `用法：partner [status]｜partner learn [yinlong|niepan]｜shuangxiu [道侶] [丹藥]｜partner practice [道侶]｜partner styles｜partner active/bench <女角>｜partner release <女角> pocket|station [here]|roam｜partner recall <女角>｜partner where｜partner collect｜dualcult <女角>。\n`;
  },
};
