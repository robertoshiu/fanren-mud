// 靈界突破丹（七階）：純靈界沒有人界 zone 的 zhuji-dan／jiangchen-dan／huashen-dan，
// 突破流程會因缺材料而完全卡死。本檔補齊各境界突破丹原型、坊市販售與同帶首領／菁英掉落，
// 並由 cultivate.js 在缺少天劫怪原型時依目標境界動態生成天劫化身。
import { lingjieGearBand } from './lingjie-gear.js';

const REALM_NAMES = Object.freeze({
  zhuji: '築基', jindan: '金丹', yuanying: '元嬰', huashen: '化神', lianxu: '煉虛', heti: '合體', daxing: '大乘',
});

// existing: true 表示原型已存在（凝金丹 common/jindan-pill 自帶 pill.realm = jindan），只需補供給。
export const LINGJIE_BREAKTHROUGH_PILLS = Object.freeze({
  zhuji: { id: 'common/zhuji-dan', name: '築基丹', value: 8000 },
  jindan: { id: 'common/jindan-pill', name: '凝金丹', existing: true },
  yuanying: { id: 'common/yuanying-dan', name: '降塵丹', value: 40000 },
  huashen: { id: 'common/huashen-dan', name: '化神丹', value: 150000 },
  lianxu: { id: 'common/lianxu-dan', name: '煉虛丹', value: 400000 },
  heti: { id: 'common/heti-dan', name: '合體丹', value: 900000 },
  daxing: { id: 'common/dujie-dan', name: '渡劫丹', value: 2000000 },
});

// 各境界突破丹的販售掌櫃（同一丹至少兩處買得到，避免單點缺失）。
const VENDORS = Object.freeze({
  'w-lingjie-mortal/border-innkeeper': ['zhuji'],
  'w-lingjie-mortal/rogue-merchant': ['zhuji'],
  'w-lingjie-lingzu/lingzu-merchant': ['zhuji'],
  'w-lingjie-tianyuan/tianling-merchant': ['jindan'],
  'w-lingjie-leiming/leiming-ferryman': ['jindan'],
  'w-lingjie-tianyuan/baizao-forge-master': ['jindan'],
  'w-lingjie-fengyuan-clans/feiling-merchant': ['yuanying'],
  'w-lingjie-xuetian/xuetian-innkeeper': ['yuanying'],
  'w-lingjie-fengyuan-clans/yingzu-black-merchant': ['yuanying', 'huashen'],
  'w-lingjie-xuetian/tianyun-merchant': ['huashen'],
  'w-lingjie-fengyuan-clans/myriad-auction-host': ['huashen'],
  'w-lingjie-wilds/wilds-market-host': ['lianxu'],
  'w-lingjie-mojie/allied-supply-officer': ['lianxu', 'heti', 'daxing'],
});

// 靈界境界帶（對齊 lingjie-gear.js 的七帶）→ 該帶怪物掉落的突破丹。
const BAND_PILL = Object.freeze({
  lianqi: 'zhuji', lianqi_zhuji: 'zhuji', jiedan: 'jindan', yuanying: 'yuanying', huashen: 'huashen',
  lianxu: 'lianxu', heti: 'heti', daxing: 'daxing',
});

export const LINGJIE_PILL_DROP_CHANCE = 0.3;

export function installLingjieBreakthrough(world) {
  if (!world?.protos) return { pills: 0, sold: 0, drops: 0 };
  const w = world;
  let pills = 0;
  for (const [realm, def] of Object.entries(LINGJIE_BREAKTHROUGH_PILLS)) {
    if (def.existing || w.protos.has(def.id)) continue;
    w.protos.set(def.id, {
      id: def.id, kind: 'item', zone: 'common', name: def.name,
      ids: [def.name, def.id.split('/').pop()], unit: '顆', type: 'pill',
      value: def.value, weight: 1, pill: { effect: 'realm', realm },
      desc: `凝聚天地靈氣的${def.name}，可助修士衝擊「${REALM_NAMES[realm] || realm}」境界；突破時服用。`,
    });
    pills++;
  }

  let sold = 0;
  for (const [npcId, realms] of Object.entries(VENDORS)) {
    const npc = w.protos.get(npcId);
    if (!npc?.shop?.sells) continue;
    for (const realm of realms) {
      const def = LINGJIE_BREAKTHROUGH_PILLS[realm];
      if (!def || npc.shop.sells.includes(def.id)) continue;
      npc.shop.sells.push(def.id);
      sold++;
    }
  }

  // 掉落：各靈界境界帶的首領／菁英掉同帶突破丹；該帶沒有首領時往同帶最強可擊殺怪補來源。
  let drops = 0;
  const realmDropped = new Set();
  const candidates = [];
  for (const p of w.protos.values()) {
    if (p.kind !== 'npc' || !String(p.zone || '').startsWith('w-lingjie')) continue;
    if (!(p.master || (p.level || 0) > 50 || !(p.flags || []).includes('nokill'))) continue;
    candidates.push(p);
  }
  const addDrop = (npc, itemId) => {
    if (!Array.isArray(npc.drops)) npc.drops = [];
    if (npc.drops.some((d) => String(d.item) === itemId)) return false;
    npc.drops.push({ item: itemId, chance: LINGJIE_PILL_DROP_CHANCE });
    drops++;
    realmDropped.add(itemId);
    return true;
  };
  for (const p of candidates) {
    const flags = p.flags || [];
    if (!flags.some((f) => f === 'boss' || f === 'leader' || f === 'elite')) continue;
    if (p.master) continue;
    const realm = BAND_PILL[lingjieGearBand(p.level || 1).key];
    const def = realm && LINGJIE_BREAKTHROUGH_PILLS[realm];
    if (def) addDrop(p, def.id);
  }
  for (const [band, realm] of Object.entries(BAND_PILL)) {
    const def = LINGJIE_BREAKTHROUGH_PILLS[realm];
    if (!def || realmDropped.has(def.id)) continue;
    const inBand = candidates.filter((p) => !p.master && lingjieGearBand(p.level || 1).key === band)
      .sort((a, b) => (b.level || 0) - (a.level || 0));
    if (inBand[0]) addDrop(inBand[0], def.id);
  }
  return { pills, sold, drops };
}

export default LINGJIE_BREAKTHROUGH_PILLS;
