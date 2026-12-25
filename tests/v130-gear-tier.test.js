// v130 三界裝備階梯回歸：10 階裝備池完整、234 位模擬玩家與三界非模擬戰鬥 NPC 自動配裝／掉落、
// 實際擊殺（人界 L500／靈界 L1500／仙界 L3500 各 1 模擬玩家＋1 Boss）屍體必含對應等階裝備。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar } from './helpers.js';
import {
  SANJIE_GEAR, SANJIE_GEAR_LIST, SANJIE_GEAR_IDS, SANJIE_GEAR_COUNT, SANJIE_GEAR_TIERS,
  SANJIE_GEAR_TIERS_BY_PLANE, SANJIE_TIER_COUNT, SANJIE_WEAPON_SKILLS, SANJIE_ARMOR_SLOTS,
  SANJIE_PLANE_PILLS, LINGYUAN_DAN_ID, tierForLevel, pickGearFor, gearWeaponSkill, ensureTieredGear,
} from '../core/content/sanjie-gear.js';
import { SANJIE_SIM_BY_ID } from '../core/content/sanjie-sim.js';
import { lingjieGearBand, LINGJIE_GEAR } from '../core/content/lingjie-gear.js';

const pureWorld = (seed = 130) => makeWorld({ pureLingjie: true, seed });
const BANNED = /星團|星墜|星門|王都|法提瑪|Fatima|fatima|式神|shikigami|機甲|mecha|\bMH\b|彗星|comet|武俠|wuxia|weilu|韋小寶|KOK|國戰|nation|FSS|fss-mud|異界|究加|史坦德|伊斯塔|格利斯|德爾塔|利奇馬/;
const isCommon = (id) => String(id || '').startsWith('common/');
const planeOfZone = (z) => {
  const s = String(z || '');
  if (s.startsWith('w-renjie')) return 'renjie';
  if (s.startsWith('w-lingjie')) return 'lingjie';
  if (s.startsWith('w-xianjie')) return 'xianjie';
  return null;
};
const isShop = (p) => !!(p.shop || (p.flags || []).includes('shopkeeper'));
const gearProtoOf = (w, id) => {
  const p = w.protos.get(id);
  return p && (p.weapon || p.armor) ? p : null;
};

// 屍體裡是否含對應等階裝備：人界／仙界須落入該等級階梯的傷害／護甲區間；靈界須同境界帶。
function corpseHasTierGear(w, corpse, plane, level) {
  const gearItems = (corpse?.inv || []).filter((it) => w.d.items.isGear(it));
  if (!gearItems.length) return false;
  if (plane === 'lingjie') {
    const band = lingjieGearBand(level);
    return gearItems.some((it) => {
      if (!String(it.protoId || '').startsWith('w-lingjie-gear/')) return false;
      const def = LINGJIE_GEAR[String(it.protoId).replace('w-lingjie-gear/', '')];
      return !!def && lingjieGearBand(def.dropLevel).key === band.key;
    });
  }
  const tier = tierForLevel(plane, level);
  return gearItems.some((it) => {
    const def = SANJIE_GEAR[it.protoId];
    if (!def || def.tierKey !== tier.key) return false;
    if (def.weapon) return def.weapon.damage >= tier.dmgRange[0] && def.weapon.damage <= tier.dmgRange[1];
    return def.armor.ac >= tier.acRange[0] && def.armor.ac <= tier.acRange[1];
  });
}

test('v130 裝備階梯表：人界 T1–T5＋仙界 X1–X5 共 10 階 110 件，數值區間、id／名唯一且不撞既有 proto、無禁用字', () => {
  assert.equal(SANJIE_TIER_COUNT, 10, '10 階齊全');
  assert.equal(SANJIE_GEAR_TIERS_BY_PLANE.renjie.length, 5, '人界 5 階');
  assert.equal(SANJIE_GEAR_TIERS_BY_PLANE.xianjie.length, 5, '仙界 5 階');
  assert.equal(SANJIE_GEAR_COUNT, 110, '每階 6 武器＋5 防具（含護手）＝110 件');
  assert.equal(SANJIE_GEAR_IDS.length, 110);
  const expectRange = {
    'rj-t1': [1, 229, 16, 32, 8, 14], 'rj-t2': [230, 458, 38, 65, 16, 24],
    'rj-t3': [459, 665, 75, 115, 26, 36], 'rj-t4': [666, 986, 125, 175, 38, 50],
    'rj-t5': [987, 1050, 185, 230, 52, 64],
    x1: [2027, 2600, 260, 420, 56, 70], x2: [2601, 3200, 460, 680, 74, 92],
    x3: [3201, 3700, 720, 920, 96, 118], x4: [3701, 4200, 960, 1150, 122, 145],
    x5: [4201, 4500, 1200, 1450, 150, 180],
  };
  const ids = new Set();
  const names = new Set();
  for (const tier of SANJIE_GEAR_TIERS) {
    const [lo, hi, dLo, dHi, aLo, aHi] = expectRange[tier.key];
    assert.equal(tier.min, lo, `${tier.key} 下限`);
    assert.equal(tier.max, hi, `${tier.key} 上限`);
    assert.deepEqual([...tier.dmgRange], [dLo, dHi], `${tier.key} 武器傷害區間`);
    assert.deepEqual([...tier.acRange], [aLo, aHi], `${tier.key} 防具護甲區間`);
    for (const skill of SANJIE_WEAPON_SKILLS) {
      const id = tier.weapons[skill];
      assert.ok(id && SANJIE_GEAR[id], `${tier.key} 有 ${skill} 武器`);
      const def = SANJIE_GEAR[id];
      assert.equal(def.type, 'weapon');
      assert.equal(def.weapon.skill, skill, `${id} skill`);
      assert.ok(def.weapon.damage >= dLo && def.weapon.damage <= dHi, `${id} 傷害 ${def.weapon.damage} 落在 ${dLo}–${dHi}`);
    }
    for (const slot of SANJIE_ARMOR_SLOTS) {
      const id = tier.armors[slot];
      assert.ok(id && SANJIE_GEAR[id], `${tier.key} 有 ${slot} 防具`);
      const def = SANJIE_GEAR[id];
      assert.equal(def.type, 'armor');
      assert.equal(def.armor.slot, slot, `${id} slot`);
      assert.ok(def.armor.ac >= aLo && def.armor.ac <= aHi, `${id} 護甲 ${def.armor.ac} 落在 ${aLo}–${aHi}`);
    }
    assert.equal(tier.itemIds.length, 11, `${tier.key} 每階 11 件`);
  }
  // 階梯查表：未滿下限取首階、超上限取末階。
  assert.equal(tierForLevel('renjie', 1).key, 'rj-t1');
  assert.equal(tierForLevel('renjie', 229).key, 'rj-t1');
  assert.equal(tierForLevel('renjie', 500).key, 'rj-t3');
  assert.equal(tierForLevel('renjie', 1050).key, 'rj-t5');
  assert.equal(tierForLevel('xianjie', 2050).key, 'x1');
  assert.equal(tierForLevel('xianjie', 3500).key, 'x3');
  assert.equal(tierForLevel('xianjie', 4480).key, 'x5');
  assert.equal(tierForLevel('xianjie', 4599).key, 'x5');
  // pickGearFor：符合技能、回傳 1 武器＋1–2 防具，且皆屬同階。
  for (const tier of SANJIE_GEAR_TIERS) {
    for (const skill of SANJIE_WEAPON_SKILLS) {
      const g = pickGearFor(tier.plane, tier.min, skill);
      assert.equal(g.tierKey, tier.key);
      assert.equal(g.weapon, tier.weapons[skill]);
      assert.ok(g.armors.length >= 1 && g.armors.length <= 2);
      assert.equal(g.armors[0], tier.armors.body, '必有身甲');
    }
  }
  const ling = pickGearFor('lingjie', 1500, 'sword');
  assert.equal(ling.weapon, `w-lingjie-gear/lj-gear-${lingjieGearBand(1500).key}-sword`);
  assert.ok(ling.armors.every((id) => id.startsWith('w-lingjie-gear/') && LINGJIE_GEAR[id.replace('w-lingjie-gear/', '')]));

  // 無禁用字、id／名稱唯一，且不撞純三界世界既有 proto（含安裝後檢查）。
  const w = pureWorld();
  const existingName = new Map();
  for (const p of w.protos.values()) {
    if (SANJIE_GEAR[p.id]) continue;
    if (p.name && !existingName.has(p.name)) existingName.set(p.name, p.id);
  }
  const existingIds = new Set([...w.protos.keys()].filter((id) => !SANJIE_GEAR[id]));
  for (const def of SANJIE_GEAR_LIST) {
    assert.equal(ids.has(def.id), false, `id 重複 ${def.id}`);
    ids.add(def.id);
    assert.equal(names.has(def.name), false, `名稱重複 ${def.name}`);
    names.add(def.name);
    assert.equal(existingIds.has(def.id), false, `${def.id} 不撞既有 proto id`);
    assert.equal(existingName.has(def.name), false, `${def.name} 不撞既有 proto 名稱 ${existingName.get(def.name)}`);
    assert.equal(BANNED.test(def.name), false, `${def.name} 不得含禁用字`);
    assert.equal(BANNED.test(def.desc || ''), false, `${def.id} desc 不得含禁用字`);
    // 安裝後世界原型齊備、技能存在、可被 require.itemSource 查到來源。
    const proto = w.protos.get(def.id);
    assert.ok(proto && proto.kind === 'item', `${def.id} 已注入 world.protos`);
    if (def.weapon) {
      assert.equal(w.d.skills.def(def.weapon.skill)?.type, 'basic', `${def.id} 使用基本功`);
      assert.ok(proto.weapon && proto.weapon.damage > 0);
    } else {
      assert.ok(proto.armor && proto.armor.ac > 0);
      assert.equal(proto.armor.slot, def.armor.slot);
    }
    assert.ok(w.d.require.itemSource(def.id).length > 0, `${def.name} 至少有 1 個取得來源`);
  }
  assert.ok(w.protos.has(LINGYUAN_DAN_ID), '靈界丹藥靈元丹已注入');
  assert.equal(w.protos.get(LINGYUAN_DAN_ID).pill?.effect, 'neili');
});

test('v130 234 位模擬玩家自動配裝：無 common 裝備，武器傷害／防具 ac 落入位面等級區間，drops 含裝備與位面丹藥', () => {
  const w = pureWorld();
  const sims = w.d.sim.all();
  assert.equal(sims.length, 624, '三界 234 位模擬玩家');
  const D = w.d.sim;
  const stats = { renjie: 0, lingjie: 0, xianjie: 0 };
  for (const s of sims) {
    const sect = SANJIE_SIM_BY_ID[s.sim?.sect];
    assert.ok(sect, `${s.name} 屬於三界門派 ${s.sim?.sect}`);
    const plane = D.planeOf(D.sect(sect.id));
    const level = s.level;
    const weapon = s.equip.weapon;
    assert.ok(weapon?.weapon, `${s.name} 有武器`);
    const wpProto = w.protos.get(weapon.protoId);
    assert.ok(wpProto?.weapon, `${s.name} 武器 ${weapon.protoId} 原型存在`);
    if (level >= 100) assert.equal(isCommon(weapon.protoId), false, `${s.name}（L${level}）不得穿戴 common/* 武器`);
    assert.equal(isCommon(weapon.protoId), false, `${s.name} 全面脫離 common/* 武器`);
    const armors = Object.values(s.equip).filter((it) => it?.armor);
    assert.ok(armors.length >= 1 && armors.length <= 2, `${s.name} 穿戴 1–2 件防具（實得 ${armors.length}）`);
    for (const a of armors) {
      assert.equal(isCommon(a.protoId), false, `${s.name} 防具 ${a.protoId} 不得是 common/*`);
      assert.notEqual(a.protoId, 'common/robe', `${s.name} 不得穿 common/robe`);
    }
    // 武功類別對齊門派 cat。
    assert.equal(wpProto.weapon.skill, gearWeaponSkill(sect.cat), `${s.name} 武器技能對齊 ${sect.cat}`);
    if (plane === 'lingjie') {
      const band = lingjieGearBand(level);
      assert.ok(weapon.protoId.startsWith(`w-lingjie-gear/lj-gear-${band.key}-`), `${s.name} 武器同境界帶 ${band.key}`);
      for (const a of armors) assert.ok(a.protoId.startsWith(`w-lingjie-gear/lj-gear-${band.key}-`), `${s.name} 防具同境界帶`);
      assert.ok(wpProto.weapon.damage > 0);
      for (const a of armors) assert.ok(a.armor.ac > 0);
    } else {
      const tier = tierForLevel(plane, level);
      assert.equal(wpProto.tierKey, tier.key, `${s.name} 武器階梯 ${tier.key}`);
      assert.ok(wpProto.weapon.damage >= tier.dmgRange[0] && wpProto.weapon.damage <= tier.dmgRange[1], `${s.name} 武器傷害 ${wpProto.weapon.damage} 落在 ${tier.key} ${tier.dmgRange.join('–')}`);
      for (const a of armors) {
        const ap = w.protos.get(a.protoId);
        assert.equal(ap.tierKey, tier.key, `${s.name} 防具階梯 ${tier.key}`);
        assert.ok(ap.armor.ac >= tier.acRange[0] && ap.armor.ac <= tier.acRange[1], `${s.name} 防具 ac ${ap.armor.ac} 落在 ${tier.key} ${tier.acRange.join('–')}`);
      }
    }
    // 仙界模擬玩家硬門檻：傷害 ≥ 260、護甲 ≥ 56。
    if (plane === 'xianjie') {
      assert.ok(wpProto.weapon.damage >= 260, `${s.name} 仙界武器傷害 ${wpProto.weapon.damage} >= 260`);
      for (const a of armors) assert.ok(a.armor.ac >= 56, `${s.name} 仙界防具 ac ${a.armor.ac} >= 56`);
    }
    // drops 含自身武器、防具與位面丹藥（廢除舊 common-only 掉落表）。
    const proto = w.protos.get(s.protoId);
    const dropIds = new Set((proto?.drops || []).map((d) => d.item));
    assert.ok(dropIds.has(weapon.protoId), `${s.name} drops 含武器`);
    for (const a of armors) assert.ok(dropIds.has(a.protoId), `${s.name} drops 含防具 ${a.protoId}`);
    for (const pill of SANJIE_PLANE_PILLS[plane]) {
      if (w.protos.has(pill.item)) assert.ok(dropIds.has(pill.item), `${s.name} drops 含位面丹藥 ${pill.item}`);
    }
    stats[plane]++;
  }
  assert.deepEqual(stats, { renjie: 168, lingjie: 222, xianjie: 234 }, '三界模擬玩家 88／84／62');
});

test('v130 三界非模擬戰鬥 NPC：0 無效 protoId、無 common 武器／防具缺口，仙界缺 drops 全部補齊，冪等', () => {
  const w = pureWorld();
  const npcs = [...w.protos.values()].filter((p) => p.kind === 'npc' && !p.sim);
  const counts = { renjie: 0, lingjie: 0, xianjie: 0, shop: 0, noDrops: 0, commonWeapon: 0, noWeapon: 0, noWear: 0, noGear: 0 };
  let invalidRefs = 0;
  for (const p of npcs) {
    const plane = planeOfZone(p.zone);
    if (!plane) continue;
    counts[plane]++;
    for (const ref of [p.weapon, ...(p.wear || []), ...(p.carry || []), ...(p.drops || []).map((d) => d.item)]) {
      if (ref && !w.protos.has(w.resolveId(p.zone, ref))) invalidRefs++;
    }
    assert.ok(Array.isArray(p.drops) && p.drops.length >= 1, `${p.id} 有 drops`);
    if (isShop(p)) { counts.shop++; continue; }
    if (!p.weapon) counts.noWeapon++;
    if (!(p.wear || []).length) counts.noWear++;
    if (isCommon(p.weapon)) counts.commonWeapon++;
    if (plane !== 'lingjie') {
      assert.ok(p.weapon && !isCommon(p.weapon), `${p.id}（${plane}）配非 common 武器：${p.weapon}`);
      assert.ok((p.wear || []).length >= 1 && (p.wear || []).every((r) => !isCommon(r)), `${p.id}（${plane}）配非 common 防具`);
      for (const ref of p.wear || []) assert.ok(gearProtoOf(w, w.resolveId(p.zone, ref))?.armor, `${p.id} 防具 ${ref} 可解析`);
      assert.ok(gearProtoOf(w, w.resolveId(p.zone, p.weapon))?.weapon, `${p.id} 武器 ${p.weapon} 可解析`);
      // 配裝裝備同步進 drops。
      const dropIds = new Set((p.drops || []).map((d) => w.resolveId(p.zone, d.item)));
      assert.ok(dropIds.has(w.resolveId(p.zone, p.weapon)), `${p.id} drops 含武器`);
    } else {
      assert.equal(isCommon(p.weapon), false, `${p.id} 靈界非商店 NPC 不再拿 common 武器：${p.weapon}`);
      assert.ok(p.weapon && gearProtoOf(w, w.resolveId(p.zone, p.weapon)), `${p.id} 靈界武器 ${p.weapon} 可解析`);
      assert.ok((p.wear || []).length >= 1 && (p.wear || []).every((r) => !isCommon(r)), `${p.id} 靈界防具非 common`);
    }
    // 三界非商店戰鬥 NPC（含 Lv<50）皆至少 1 件非 common 裝備在 weapon／wear／drops 其一。
    const hasGear = (p.weapon && !isCommon(p.weapon) && gearProtoOf(w, w.resolveId(p.zone, p.weapon))?.weapon)
      || (p.wear || []).some((r) => !isCommon(r) && gearProtoOf(w, w.resolveId(p.zone, r))?.armor)
      || (p.drops || []).some((d) => {
        const id = w.resolveId(p.zone, d.item);
        return !isCommon(id) && gearProtoOf(w, id);
      });
    if (!hasGear) counts.noGear++;
  }
  assert.equal(invalidRefs, 0, '武器／防具／隨身／掉落 0 無效 protoId');
  assert.equal(counts.noGear, 0, '所有非商店戰鬥 NPC 至少 1 件非 common 裝備');
  assert.equal(counts.noWeapon, 0, '人界／仙界非商店武器無缺口');
  assert.equal(counts.noWear, 0, '三界非商店防具無缺口');
  assert.equal(counts.commonWeapon, 0, '非商店 NPC 無 common 武器');
  assert.equal(counts.noDrops, 0, '含仙界 141 位在內全員有 drops');
  assert.ok(counts.renjie >= 291, `人界非模擬 NPC ≥ 291（實際 ${counts.renjie}）`);
  assert.ok(counts.lingjie >= 303, `靈界非模擬 NPC ≥ 303（實際 ${counts.lingjie}）`);
  assert.ok(counts.xianjie >= 420, `仙界非模擬 NPC ≥ 420（實際 ${counts.xianjie}）`);
  // 仙界缺 drops 的 NPC 已補仙元石碎塊／仙丹與裝備。
  const xian = npcs.filter((p) => planeOfZone(p.zone) === 'xianjie');
  assert.equal(w.protos.has('xian/xianyuan-shi-sui'), true);
  assert.ok(xian.some((p) => (p.drops || []).some((d) => d.item === 'xian/xianyuan-shi-sui')), '仙界 drops 含仙元石碎塊');
  assert.ok(xian.every((p) => (p.drops || []).length >= 1), '仙界 420 位皆有 drops（原 141 位缺 drops 已補）');
  // 世界驗證：不得有物品參照相關問題。
  const probs = w.validate().filter((msg) => /參照物品|掉落|販售/.test(msg));
  assert.deepEqual(probs, [], 'world.validate 無物品參照問題');
  // 冪等：重跑 ensureTieredGear（清快取強制重算）不重複加 drops、不改配裝。
  const snapshot = () => JSON.stringify([...w.protos.values()].filter((p) => p.kind === 'npc').map((p) => [p.id, p.weapon, p.wear, (p.drops || []).length]));
  const before = snapshot();
  delete w._sanjieGearSig;
  delete w._sanjieGearStats;
  const stats = ensureTieredGear(w);
  assert.equal(stats.missing, 0, 'ensureTieredGear 回報 0 無效參照');
  assert.equal(stats.renjie.weapon, 0, '重跑不再改人界武器');
  assert.equal(stats.xianjie.armor, 0, '重跑不再補仙界防具');
  assert.equal(snapshot(), before, 'ensureTieredGear 冪等：裝備與 drops 不變');
});

test('v130 實際擊殺：人界 L500、靈界 L1500、仙界 L3500 各 1 模擬玩家＋1 Boss，屍體必含對應等階裝備；補藥依位面分流', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vkillgear', '掉落測試', '20 20 20 20', '3');
  const p = c.player;
  const D = w.d.sim;
  const sims = D.all();
  const findCorpse = (room, name) => room.inv.find((o) => o.type === 'corpse' && o.name.startsWith(name));
  const oldChance = w.rng.chance;
  try {
    // ── 模擬玩家：人界 T3（L459–665，L500 附近）、靈界 合體帶（L1369–1687，L1500 附近）、仙界 X3（L3201–3700，L3500 附近）──
    for (const [plane, lo, hi, label] of [['renjie', 459, 665, '人界 L500'], ['lingjie', 1369, 1687, '靈界 L1500'], ['xianjie', 3201, 3700, '仙界 L3500']]) {
      const sim = sims.find((s) => D.planeOf(D.sect(s.sim?.sect)) === plane && s.level >= lo && s.level <= hi);
      assert.ok(sim, `${label} 附近有模擬玩家`);
      const room = sim.room();
      w.d.combat.die(sim, p);
      const corpse = findCorpse(room, sim.name);
      assert.ok(corpse, `${sim.name} 屍體存在`);
      assert.ok(corpseHasTierGear(w, corpse, plane, sim.level), `${label} 模擬玩家 ${sim.name}（L${sim.level}）屍體含對應等階裝備：${corpse.inv.map((o) => o.protoId).join(',')}`);
    }
    // ── Boss：同區間各 1 隻，全骰中確保屍體含同階裝備 ──
    for (const [plane, lo, hi] of [['renjie', 459, 665], ['lingjie', 1369, 1687], ['xianjie', 3201, 3700]]) {
      const zPre = plane === 'renjie' ? 'w-renjie' : plane === 'lingjie' ? 'w-lingjie' : 'w-xianjie';
      const bossProto = [...w.protos.values()].find((q) => q.kind === 'npc' && !q.sim && String(q.zone).startsWith(zPre)
        && (q.flags || []).includes('boss') && q.level >= lo && q.level <= hi);
      assert.ok(bossProto, `${plane} L${lo}–${hi} 有 Boss`);
      const boss = w.clone(bossProto.id);
      boss.moveTo(p.room());
      w.rng.chance = () => true;
      w.d.combat.die(boss, p);
      w.rng.chance = oldChance;
      const corpse = findCorpse(p.room(), boss.name);
      assert.ok(corpse, `${bossProto.name} 屍體存在`);
      assert.ok(corpseHasTierGear(w, corpse, plane, bossProto.level), `${plane} Boss ${bossProto.name}（L${bossProto.level}）屍體含對應等階裝備：${corpse.inv.map((o) => o.protoId).join(',')}`);
    }
    // ── 補藥分流：人界 common/salve 或 neili-pill；靈界靈元丹等靈界丹藥；仙界仙元石碎塊／仙丹 ──
    for (const pre of ['w-renjie-', 'w-lingjie-', 'w-xianjie-']) {
      const proto = [...w.protos.values()].find((q) => q.kind === 'npc' && !q.sim && !isShop(q) && String(q.zone).startsWith(pre) && (q.level || 0) > 50);
      assert.ok(proto, `${pre} 有一般怪`);
      const m = w.clone(proto.id);
      m.moveTo(p.room());
      w.rng.chance = () => true;
      w.d.combat.die(m, p);
      w.rng.chance = oldChance;
      const corpse = findCorpse(p.room(), m.name);
      const ids = (corpse?.inv || []).map((o) => o.protoId);
      if (pre === 'w-renjie-') {
        assert.ok(ids.some((id) => id === 'common/salve' || id === 'common/neili-pill'), `人界補藥維持 common/salve／neili-pill：${ids.join(',')}`);
      } else if (pre === 'w-lingjie-') {
        assert.ok(ids.some((id) => id === LINGYUAN_DAN_ID || id === 'w-lingjie-mortal/bigu-pill'), `靈界補藥改靈界丹藥：${ids.join(',')}`);
        assert.ok(ids.some((id) => String(id).startsWith('w-lingjie-gear/')), `靈界怪掉靈界裝備：${ids.join(',')}`);
      } else {
        assert.ok(ids.some((id) => id === 'xian/xianyuan-shi-sui' || String(id).startsWith('xian/wc-pill-')), `仙界補藥改仙元石碎塊／仙丹：${ids.join(',')}`);
        assert.ok(ids.some((id) => SANJIE_GEAR[id] || String(id).startsWith('xian/')), `仙界怪掉仙界裝備：${ids.join(',')}`);
      }
    }
  } finally {
    w.rng.chance = oldChance;
  }
});
