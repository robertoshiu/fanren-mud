// 靈界分級裝備：依靈界八大境界帶（練氣、築基、結丹、元嬰、化神、煉虛、合體、大乘）
// 產生法器（六類攻擊武功各一）、防具（法袍／玉冠／法靴／護手）與飾品（玉帶）。
// 由 installLingjieLoot(world) 注入靈界可擊殺怪的 drops，讓打怪同樣會掉符合等級的裝備。
// 刻意不沿用 level-loot.js（那套依賴人界 SECT_GEAR），純靈界單機版沒有那些人界裝備原型。

export const LINGJIE_GEAR_BANDS = Object.freeze([
  { key: 'lianqi', name: '練氣', min: 1, cap: 229 },
  { key: 'lianqi_zhuji', name: '築基', min: 230, cap: 458 },
  { key: 'jiedan', name: '結丹', min: 459, cap: 665 },
  { key: 'yuanying', name: '元嬰', min: 666, cap: 986 },
  { key: 'huashen', name: '化神', min: 987, cap: 1110 },
  { key: 'lianxu', name: '煉虛', min: 1111, cap: 1368 },
  { key: 'heti', name: '合體', min: 1369, cap: 1687 },
  { key: 'daxing', name: '大乘', min: 1688, cap: 2026 },
]);

export function lingjieGearBand(level) {
  const L = Math.max(1, Math.round(Number(level) || 1));
  return LINGJIE_GEAR_BANDS.find((b) => L <= b.cap) || LINGJIE_GEAR_BANDS[LINGJIE_GEAR_BANDS.length - 1];
}

export const LINGJIE_GEAR_ZONE = 'w-lingjie-gear';

// 法器（weapon.skill 必須是基本武功 id；純靈界技能表都保留 basic 技能）。
const WEAPON_TYPES = Object.freeze([
  { key: 'sword', label: '靈紋法劍', unit: '把' },
  { key: 'blade', label: '玄鐵魔刀', unit: '把' },
  { key: 'unarmed', label: '靈霧拳套', unit: '副' },
  { key: 'spells', label: '聚靈法杖', unit: '支' },
  { key: 'whip', label: '縛靈長鞭', unit: '條' },
  { key: 'staff', label: '鎮岳靈棍', unit: '根' },
]);
// 防具與飾品（護甲值見 BAND_AC，順序：法袍、玉冠、法靴、護手、玉帶）。
const ARMOR_TYPES = Object.freeze([
  { key: 'robe', label: '靈紋法袍', unit: '件', slot: 'body' },
  { key: 'crown', label: '聚靈玉冠', unit: '頂', slot: 'head' },
  { key: 'boots', label: '踏雲法靴', unit: '雙', slot: 'feet' },
  { key: 'gauntlets', label: '靈紋護手', unit: '雙', slot: 'hands' },
  { key: 'belt', label: '納靈玉帶', unit: '條', slot: 'accessory' },
]);

// E-03：單件價＝該階起始等級約 1.5 小時的擊殺收入（防具 0.8 倍）；與人界同階相同。
const BAND_VALUE = Object.freeze({
  lianqi: 3000, lianqi_zhuji: 35000, jiedan: 70000, yuanying: 100000, huashen: 150000, lianxu: 170000, heti: 210000, daxing: 260000,
});
// 同階兵甲數值對齊人界 T1–T5（±15%），之上三階接續到仙界 X1（300）。
const BAND_DAMAGE = Object.freeze({
  lianqi: 21, lianqi_zhuji: 46, jiedan: 87, yuanying: 138, huashen: 200, lianxu: 225, heti: 255, daxing: 290,
});
const BAND_AC = Object.freeze({
  lianqi: [10, 9, 8, 9, 11], lianqi_zhuji: [18, 16, 17, 17, 20], jiedan: [28, 26, 27, 27, 30], yuanying: [42, 40, 38, 40, 44],
  huashen: [58, 54, 52, 55, 60], lianxu: [64, 60, 57, 61, 66], heti: [71, 66, 63, 67, 73], daxing: [78, 73, 70, 74, 80],
});
const BAND_REQ_REALM = Object.freeze({
  lianqi: 1, lianqi_zhuji: 2, jiedan: 3, yuanying: 4, huashen: 5, lianxu: 6, heti: 7, daxing: 8,
});

export const LINGJIE_GEAR = Object.freeze((() => {
  const out = {};
  for (const band of LINGJIE_GEAR_BANDS) {
    const damage = BAND_DAMAGE[band.key];
    const value = BAND_VALUE[band.key] || 1500;
    const req = Object.freeze({ realm: BAND_REQ_REALM[band.key] ?? 1, level: band.min });
    for (const w of WEAPON_TYPES) {
      const key = `lj-gear-${band.key}-${w.key}`;
      out[key] = {
        id: `${LINGJIE_GEAR_ZONE}/${key}`, name: `${band.name}${w.label}`, ids: [`${band.name}${w.label}`, `lj ${band.key} ${w.key}`],
        unit: w.unit, type: 'weapon', weight: 3, value, dropLevel: band.cap, req,
        weapon: { skill: w.key, damage },
        desc: `靈界${band.name}境界修士慣用的法器「${band.name}${w.label}」，靈氣內蘊、鋒芒自生。`,
      };
    }
    for (const [slotIndex, a] of ARMOR_TYPES.entries()) {
      const key = `lj-gear-${band.key}-${a.key}`;
      out[key] = {
        id: `${LINGJIE_GEAR_ZONE}/${key}`, name: `${band.name}${a.label}`, ids: [`${band.name}${a.label}`, `lj ${band.key} ${a.key}`],
        unit: a.unit, type: 'armor', weight: 2, value: Math.round(value * 0.8), dropLevel: band.cap, req,
        armor: { slot: a.slot, ac: BAND_AC[band.key][slotIndex] },
        desc: `靈界${band.name}境界修士慣用的護身之物「${band.name}${a.label}」，以靈蠶銀絲與靈礦織就。`,
      };
    }
  }
  return out;
})());

export const LINGJIE_GEAR_CHANCE = 0.45; // 一般怪 45%（非首領在 combat.js 再乘 1.5）
export const LINGJIE_BOSS_GEAR_CHANCE = 0.95; // 菁英／首領 95%

const isBossProto = (p) => p.rank === 'boss' || p.rank === 'elite' || (p.flags || []).some((f) => f === 'boss' || f === 'leader' || f === 'elite');

// 靈界分級掉落注入（shared 與純靈界單機版共用）：
// 1) 先把 LINGJIE_GEAR 的裝備原型放進 world.protos；
// 2) 靈界（w-lingjie-*）可擊殺怪依自身等級的靈界境界帶輪替分到法器／防具／飾品；
// 3) 該帶若沒有可擊殺怪，裝備改由最近有怪的帶承接，確保每件裝備至少有一個來源；
// 4) 首領（boss／leader／elite）額外取得同帶全套的較高機率來源。
export function installLingjieLoot(world) {
  if (!world?.protos) return { killables: 0, items: 0, sources: 0 };
  const gearDefs = Object.values(LINGJIE_GEAR);
  if (world._lingjieLootInstalled) return { killables: 0, items: gearDefs.length, sources: 0 };
  world._lingjieLootInstalled = true;
  for (const def of gearDefs) {
    if (!world.protos.has(def.id)) world.protos.set(def.id, { ...def, kind: 'item', zone: LINGJIE_GEAR_ZONE });
  }

  const killables = [];
  for (const p of world.protos.values()) {
    if (p.kind !== 'npc' || p._lingjieLoot) continue;
    if (!(typeof p.zone === 'string' && p.zone.startsWith('w-lingjie'))) continue;
    // 與 level-loot.isKillable 同一規則：有 master、等級 > 50 或非 nokill 才算可擊殺。
    if (!(p.master || (p.level || 0) > 50 || !(p.flags || []).includes('nokill'))) continue;
    killables.push(p);
  }
  if (!killables.length) return { killables: 0, items: gearDefs.length, sources: 0 };

  const bandKeys = LINGJIE_GEAR_BANDS.map((b) => b.key);
  const itemsByBand = new Map(bandKeys.map((k) => [k, []]));
  for (const def of gearDefs) itemsByBand.get(lingjieGearBand(def.dropLevel).key).push(def.id);
  const npcsByBand = new Map(bandKeys.map((k) => [k, []]));
  for (const p of killables) npcsByBand.get(lingjieGearBand(p.level || 1).key).push(p);
  for (const list of npcsByBand.values()) list.sort((a, b) => String(a.id || '').localeCompare(String(b.id || '')));

  // 沒有可擊殺怪的帶：裝備往最近有怪的帶借，避免裝備永遠沒人掉。
  const nearestBandWithNpc = (key) => {
    const idx = bandKeys.indexOf(key);
    return bandKeys.filter((k) => npcsByBand.get(k).length)
      .sort((a, b) => Math.abs(bandKeys.indexOf(a) - idx) - Math.abs(bandKeys.indexOf(b) - idx))[0] || null;
  };
  for (const key of bandKeys) {
    if (npcsByBand.get(key).length || !itemsByBand.get(key).length) continue;
    const target = nearestBandWithNpc(key);
    if (!target) continue;
    itemsByBand.get(target).push(...itemsByBand.get(key));
    itemsByBand.set(key, []);
  }

  // 既有 drops 參照（含原本就帶區前綴的），避免重複追加。
  const have = new Map(killables.map((p) => [p, new Set((p.drops || []).map((d) => {
    const ref = String(d?.item ?? '');
    return ref.includes('/') ? ref : `${p.zone}/${ref}`;
  }))]));
  let sources = 0;
  const addDrop = (p, itemId, chance) => {
    const set = have.get(p);
    if (!set || !p || set.has(itemId)) return;
    set.add(itemId);
    if (!Array.isArray(p.drops)) p.drops = [];
    p.drops.push({ item: itemId, chance });
    sources++;
  };
  const distribute = (npcs, items, chance) => {
    if (!npcs.length || !items.length) return;
    const n = Math.max(npcs.length, items.length);
    for (let i = 0; i < n; i++) addDrop(npcs[i % npcs.length], items[i % items.length], chance);
  };

  for (const key of bandKeys) {
    const npcs = npcsByBand.get(key);
    const items = itemsByBand.get(key);
    distribute(npcs, items, LINGJIE_GEAR_CHANCE);
    distribute(npcs.filter(isBossProto), items, LINGJIE_BOSS_GEAR_CHANCE);
  }
  for (const p of killables) p._lingjieLoot = true;
  return { killables: killables.length, items: gearDefs.length, sources };
}

export default LINGJIE_GEAR;
