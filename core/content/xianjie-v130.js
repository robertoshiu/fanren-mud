// v130：《凡人修仙傳・仙界篇》師門雙階與 17 派功法／秘笈／信物補齊。
// - 17 派各補 1 位 rank1 接引執事／內門長老（新 NPC，駐本派山門或接待殿）。
// - 17 派原正主（冷焰老祖、百里炎、洛青海、陰丞全、白奉義等）升 rank2（minContrib 20／minExp 5000）。
// - 每派補 1 冊以本派鎮派內功為技能之秘笈與 1 件專屬信物令牌（xian/* 原型，師尊掉落取得）。
// - w-xianjie-beihan 32 → 36 房（冰原通道／四宗緩衝），四宗主殿分據四角不貼鄰。
import { XIANJIE_SECTS, XIANJIE_SECT_FOUNDERS } from './xianjie-sects.js';
import { XIANJIE_ARTS, XIANJIE_SECT_ART_MAP, XIANJIE_SECT_FORCES } from './xianjie-arts.js';
import { RECLASSIFY } from './dodge-parry-arts.js';

const SHORT = {
  'xian-lengyan': 'lengyan', 'xian-zhulong': 'zhulong', 'xian-cangliu': 'cangliu', 'xian-fuling': 'fuling',
  'xian-shengkui': 'shengkui', 'xian-wuchang': 'wuchang', 'xian-jinyuan': 'jinyuan', 'xian-xiaoyao': 'xiaoyao',
  'xian-xuancheng': 'xuancheng', 'xian-shijia': 'shijia', 'xian-dahuang': 'dahuang', 'xian-tianhu': 'tianhu',
  'xian-zhenyan': 'zhenyan', 'xian-hui': 'hui', 'xian-jiuyuan': 'jiuyuan', 'xian-lunhui': 'lunhui', 'xian-tianting': 'tianting',
};

// [family, key, name, title, level, room]
const RANK1_DEFS = [
  ['xian-lengyan', 'lengyan-jieyin-zhishi', '冷焰宗接引執事', '冷焰宗接引執事', 2080, 'w-xianjie-linghuan/lengyan-gate'],
  ['xian-zhulong', 'zhulong-jieyin-zhishi', '燭龍道接引執事', '燭龍道接引執事', 2140, 'w-xianjie-beihan/zhulong-gate'],
  ['xian-cangliu', 'cangliu-jieyin-zhanglao', '蒼流宮接引長老', '蒼流宮接引長老', 2260, 'w-xianjie-beihan/cangliu-front-hall'],
  ['xian-fuling', 'fuling-jieyin-zhishi', '伏凌宗接引執事', '伏凌宗接引執事', 2260, 'w-xianjie-beihan/fuling-gate'],
  ['xian-shengkui', 'shengkui-neimen-zhishi', '聖傀門內門執事', '聖傀門內門執事', 2320, 'w-xianjie-beihan/shengkui-beihan-post'],
  ['xian-wuchang', 'wuchang-jieyin-zhishi', '無常盟接引執事', '無常盟接引執事', 2100, 'w-xianjie-heitu/wuchang-bounty-wall'],
  ['xian-jinyuan', 'jinyuan-jieyin-zhanglao', '金源仙宮接引長老', '金源仙宮接引長老', 2500, 'w-xianjie-jinyuan/jinyuan-south-gate'],
  ['xian-xiaoyao', 'xiaoyao-jieyin-zhishi', '逍遙宮接引執事', '逍遙宮接引執事', 2380, 'w-xianjie-jinyuan/xiaoyao-gate'],
  ['xian-xuancheng', 'xuancheng-jieyin-zhishi', '玄城接引執事', '玄城接引執事', 2740, 'w-xianjie-moyu/xuancheng-iron-gate'],
  ['xian-shijia', 'shijia-jieyin-zhishi', '石家接引執事', '石家接引執事', 2740, 'w-xianjie-moyu/shijia-ancestral-court'],
  ['xian-dahuang', 'dahuang-jieyin-zhishi', '大荒族接引執事', '大荒族接引執事', 2820, 'w-xianjie-manhuang/dahuang-ancestral-square'],
  ['xian-tianhu', 'tianhu-jieyin-zhishi', '天狐族接引執事', '天狐族接引執事', 2140, 'w-xianjie-manhuang/tianhu-ancestral-forbidden-forest'],
  ['xian-zhenyan', 'zhenyan-jieyin-zhanglao', '真言門接引長老', '真言門接引長老', 2960, 'w-xianjie-manhuang/zhenyan-ruin-gate'],
  ['xian-hui', 'huijie-jieyin-zhishi', '灰界接引執事', '灰界接引執事', 3190, 'w-xianjie-huijie/huijie-yinyang-rift'],
  ['xian-jiuyuan', 'jiuyuan-jieyin-zhishi', '九元觀接引執事', '九元觀接引執事', 3340, 'w-xianjie-zhongtu/jiuyuan-gate'],
  ['xian-lunhui', 'lunhui-jieyin-zhishi', '輪迴殿接引執事', '輪迴殿接引執事', 3500, 'w-xianjie-lunhui/lunhui-passage'],
  ['xian-tianting', 'tianting-jieyin-xianguan', '天庭接引仙官', '天庭接引仙官', 3700, 'w-xianjie-tianting/lingxiao-step-1'],
];

const SECT_BY_ID = Object.fromEntries(XIANJIE_SECTS.map((s) => [s.id, s]));
const forceOf = (fid) => (XIANJIE_SECT_ART_MAP[fid] || []).find((a) => XIANJIE_SECT_FORCES[a]) || (XIANJIE_SECT_ART_MAP[fid] || [])[0];
const artsOf = (fid) => [...(XIANJIE_SECT_ART_MAP[fid] || [])];

function buildItems() {
  const out = [];
  for (const sect of XIANJIE_SECTS) {
    const fid = sect.id, short = SHORT[fid], force = forceOf(fid);
    const forceDef = XIANJIE_SECT_FORCES[force] || XIANJIE_ARTS[force] || { name: force };
    const manualKey = `v130-${short}-manual`;
    out.push({
      id: `xian/${manualKey}`, key: manualKey, name: `《${forceDef.name}》宗門秘笈`, desc: `${sect.name}直傳《${forceDef.name}》修煉秘笈，記載本派鎮派內功行功路線與仙域修煉要訣；研讀可習得本派內功，亦可於坊市典當。`,
      type: 'book', unit: '冊', value: 360000, weight: 1, book: { skill: force, max: 4500 }, manualTier: 'v130',
      ids: [`${forceDef.name}秘笈`, `${sect.name}秘笈`, `${short}-manual`, manualKey], _v130: true,
    });
    const tokenKey = `v130-${short}-token`;
    out.push({
      id: `xian/${tokenKey}`, key: tokenKey, name: `${sect.name}信物令牌`, desc: `${sect.name}弟子行走仙域的專屬信物令牌，令牌正面刻著本派徽記、背面流轉一道仙靈印紋；持之可證明師門來歷，亦可作煉器與陣法信物。`,
      type: 'misc', unit: '面', value: 180000, weight: 1, ids: [`${sect.name}令牌`, `${sect.name}信物`, `${short}-token`, tokenKey], _v130: true,
    });
  }
  return out;
}
export const XIANJIE_V130_ITEMS = Object.freeze(buildItems());
export const XIANJIE_V130_ITEM_IDS = Object.freeze(XIANJIE_V130_ITEMS.map((x) => x.id));
const manualIdOf = (fid) => `xian/v130-${SHORT[fid]}-manual`;
const tokenIdOf = (fid) => `xian/v130-${SHORT[fid]}-token`;

export function installXianjieV130Items(world) {
  if (!world?.protos) return 0;
  let n = 0;
  for (const def of XIANJIE_V130_ITEMS) {
    if (world.protos.has(def.id)) continue;
    const proto = { ...def, kind: 'item', zone: 'xian' };
    world.protos.set(def.id, proto);
    if (world.content?.items && !world.content.items[def.id]) world.content.items[def.id] = { ...proto };
    n++;
  }
  return n;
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

function abilitySet(name, level) {
  const boost = level >= 3000 ? 1.15 : 1;
  return [
    { name: `${name}・仙靈一擊`, kind: 'damage', mult: 2.0 * boost, chance: 0.15, msg: `$N周身仙光凝聚，一記「${name}・仙靈一擊」直取$n的$l！` },
    { name: `${name}・仙域橫掃`, kind: 'aoe', mult: 1.4 * boost, chance: 0.09, msg: `$N展開仙域威壓，磅礴仙靈力向四周橫掃！` },
    { name: `${name}・回元`, kind: 'heal', amount: 0.1, chance: 0.07, below: 0.55, msg: `$N運轉仙元，傷勢緩緩回復。` },
  ];
}

function weaponFor(cat, level) {
  if (cat === 'sword') return level >= 3000 ? 'xian/liuyun-zidian-jian' : 'xian/qingzhufengyun-jian';
  if (cat === 'blade') return 'xian/yingang-liekong-ren';
  if (cat === 'staff' || cat === 'unarmed') return 'xian/dongyi-shenmu-zhang';
  return level >= 3300 ? 'xian/jinyuan-fenguang-jian' : 'xian/qingzhufengyun-jian';
}

function makeRank1(fid, [key, name, title, level, room]) {
  const sect = SECT_BY_ID[fid];
  const force = forceOf(fid);
  const arts = artsOf(fid);
  const nonForce = arts.filter((a) => a !== force);
  const introArt = nonForce[0] || force;
  const artCat = (XIANJIE_ARTS[introArt]?.cats || []).find((c) => ['sword', 'blade', 'unarmed', 'spells', 'staff'].includes(c)) || 'spells';
  const cat = artCat;
  const dodgeParry = nonForce.filter((a) => {
    const c0 = XIANJIE_ARTS[a]?.cats?.[0];
    return c0 === 'dodge' || c0 === 'parry' || RECLASSIFY[a] === 'dodge' || RECLASSIFY[a] === 'parry';
  });
  const teachArts = [...new Set([introArt, ...dodgeParry])];
  const baseCats = [...new Set(['force', 'dodge', 'parry', cat,
    ...teachArts.flatMap((a) => XIANJIE_ARTS[a]?.cats || [])])];
  const teaches = {
    ...Object.fromEntries(baseCats.map((c) => [c, level])),
    [force]: level,
    ...Object.fromEntries(teachArts.map((a) => [a, level])),
  };
  const skills = { ...teaches, literate: Math.min(level, 150) };
  const enable = enableFor([force, ...teachArts]);
  const zone = room.split('/')[0];
  return {
    name, title, ids: [name, key, `${SHORT[fid]} jieyin`], gender: key.length % 2 ? 'female' : 'male',
    level, desc: `${name}——${sect.name}派駐仙域山門的接引執事，專責接待前來拜師的修士、核驗信物並傳授入門基本功與本派內功；其修為${level}級，氣度沉穩，仙光內斂。`,
    kind: 'npc', zone,
    flags: ['spar', 'sect-master', 'guide'],
    skills, enable, master: { family: fid, rank: 1, public: false, teaches },
    weapon: weaponFor(cat, level), wear: [], abilities: abilitySet(name, level),
    attackMsgs: cat === 'sword' ? ['$N仙劍出鞘，一道寒芒直取$n的$l！', `$N催動「${name}」劍訣，劍光如虹斬向$n的$l！`]
      : cat === 'blade' ? ['$N仙刃一翻，刃光直取$n的$l！', `$N催動「${name}」刀訣，仙光裂空劈向$n的$l！`]
        : cat === 'unarmed' ? ['$N仙體一震，一拳一掌直取$n的$l！', `$N催動「${name}」仙功，仙靈力轟向$n的$l！`]
          : ['$N掐訣催動「${name}」仙法，光芒直取$n的$l！', `$N周身仙光流轉，一擊轟向$n的$l！`],
    drops: [{ item: manualIdOf(fid), chance: 0.4 }, { item: tokenIdOf(fid), chance: 0.5 }, { item: 'common/salve', chance: 0.4 }],
    ask: {
      '來歷|身分|身份': `${name}：${sect.name}${title}。`,
      '拜師|入門': `欲入我${sect.name}？先於山門登記，我傳你基本功與本派內功；本派鎮派絕學須拜見掌門、貢獻與經驗達標後再傳。`,
      '修煉|指點': '真仙初期先修基本功與派內內功，待仙元穩固再向掌門請益二階絕學；功法和信物可於我派師尊身上求得。',
      '仙界|局勢': '仙界十大界域各據一方，天庭以時間法則鎮壓萬界；本派於北寒／仙域設有山門，往來修士可依傳送陣而行。',
    },
    _xianjie: true, _v130: true, _v130_room: room,
  };
}

/** 套用仙界 v130 師門雙階（在 XIANJIE_ZONE_DEFS 建好之後呼叫一次）。 */
export function applyXianjieV130(zoneDefs) {
  const byZone = new Map(zoneDefs.map((z) => [z.id, z]));
  const npcByFull = new Map();
  for (const z of zoneDefs) for (const [k, p] of Object.entries(z.npcs || {})) npcByFull.set(`${z.id}/${k}`, p);
  // 1) 新 rank1 引路執事。
  let added = 0;
  for (const row of RANK1_DEFS) {
    const fid = row[0], key = row[1], roomFull = row[5];
    if ([...npcByFull.keys()].some((id) => id.endsWith(`/${key}`))) continue;
    const def = makeRank1(fid, row.slice(1));
    const zone = byZone.get(def.zone);
    if (!zone) throw new Error(`v130 xian: missing zone for ${key}`);
    zone.npcs[key] = def;
    npcByFull.set(`${zone.id}/${key}`, def);
    const rid = roomFull.split('/')[1];
    const room = zone.rooms[rid];
    if (!room) throw new Error(`v130 xian: missing room ${roomFull}`);
    if (!room.spawns.some((s) => s.npc === `${zone.id}/${key}` || s.npc === key)) room.spawns.push({ npc: `${zone.id}/${key}`, max: 1 });
    added++;
  }
  // 2) 原正主升 rank2＋傳授全派內功與武學。
  let promoted = 0;
  for (const sect of XIANJIE_SECTS) {
    const fid = sect.id;
    const ms = XIANJIE_SECT_FOUNDERS[fid];
    const proto = ms && npcByFull.get(ms.id);
    if (!proto) continue;
    const force = forceOf(fid);
    const arts = artsOf(fid);
    proto.master ||= { family: fid, rank: 1, public: false, teaches: {} };
    proto.master.family = fid;
    proto.master.rank = 2;
    proto.master.public = false;
    proto.master.minContrib = 20;
    proto.master.minExp = 5000;
    const teaches = { ...(proto.master.teaches || {}) };
    const baseCats = ['force', 'dodge', 'parry', ...arts.flatMap((a) => XIANJIE_ARTS[a]?.cats || [])];
    for (const c of baseCats) if (!(c in teaches)) teaches[c] = proto.level;
    if (force) teaches[force] = proto.level;
    for (const a of arts) teaches[a] = proto.level;
    proto.master.teaches = teaches;
    proto.skills ||= {};
    for (const sid of [force, ...arts]) if (sid) proto.skills[sid] = proto.level;
    proto.drops ||= [];
    for (const item of [manualIdOf(fid), tokenIdOf(fid)]) {
      if (!proto.drops.some((d) => (typeof d === 'string' ? d : d.item) === item)) {
        proto.drops.push({ item, chance: item.endsWith('-manual') ? 0.55 : 0.8 });
      }
    }
    proto.flags = [...new Set([...(proto.flags || []), 'sect-master'])];
    promoted++;
  }
  return { added, promoted };
}

export default XIANJIE_V130_ITEMS;
