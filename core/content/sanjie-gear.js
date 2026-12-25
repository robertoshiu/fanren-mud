// v130《凡人修仙傳》三界裝備階梯池＋自動配裝／掉落補齊。
// 人界 5 階（T1 凡人／練氣～T5 化神）與仙界 5 階（X1 真仙～X5 道祖）：
// 每階 6 類武器（劍／刀／法器／拳套／棍／鞭）＋5 件防具（身甲・護冠・仙履・護手・佩飾），共 110 件。
// 靈界沿用既有 LINGJIE_GEAR 八境界帶 88 件；另補靈界補氣丹「靈元丹」供掉落與補藥分流。
// 本檔不 import 任何入口（fanren-index／index），可安全被 sim.js／combat.js／入口共用。

import { LINGJIE_GEAR, LINGJIE_GEAR_BANDS, lingjieGearBand } from './lingjie-gear.js';

export const SANJIE_GEAR_ZONE = 'sanjie-gear';

// 靈界丹藥（靈界 NPC／模擬玩家補藥與掉落用；不掛在 w-lingjie-gear/ 前綴，避免與靈界分級裝備清單混淆）。
export const LINGYUAN_DAN_ID = 'w-lingjie-pill/lingyuan-dan';
export const LINGYUAN_DAN = Object.freeze({
  id: LINGYUAN_DAN_ID, kind: 'item', zone: 'w-lingjie-pill',
  name: '靈元丹', key: 'lingyuan-dan',
  ids: ['靈元丹', 'lingyuan-dan', 'ling yuan dan'],
  unit: '顆', type: 'pill', weight: 1, value: 4000,
  pill: { effect: 'neili', amount: 360 },
  desc: '以靈界靈草與地脈靈泉煉成的補氣丹藥，服後回復內力 360 點；靈界修士行走各大陸常備之物。',
});

const WEAPON_UNIT = Object.freeze({ sword: '柄', blade: '把', spells: '支', unarmed: '副', staff: '根', whip: '條' });
const ARMOR_UNIT = Object.freeze({ body: '件', head: '頂', feet: '雙', hands: '雙', accessory: '件' });
export const SANJIE_WEAPON_SKILLS = Object.freeze(['sword', 'blade', 'spells', 'unarmed', 'staff', 'whip']);
export const SANJIE_ARMOR_SLOTS = Object.freeze(['body', 'head', 'feet', 'hands', 'accessory']);

// 10 階表（人界 T1–T5、仙界 X1–X5）；weapons: [skill, 名稱, damage]、armors: [slot, 名稱, ac]。
const TIER_SPECS = Object.freeze([
  // ── 人界 5 階 ──
  Object.freeze({
    key: 'rj-t1', plane: 'renjie', tier: 1, band: 'T1', realm: '凡人／練氣', min: 1, max: 229,
    dmg: Object.freeze([16, 32]), ac: Object.freeze([8, 14]), value: 3000,
    weapons: Object.freeze([
      Object.freeze(['sword', '青鋒鐵劍', 20]),
      Object.freeze(['blade', '百鍊靈刀', 26]),
      Object.freeze(['spells', '聚靈木杖', 18]),
      Object.freeze(['unarmed', '精鐵拳套', 22]),
      Object.freeze(['staff', '靈紋鐵棍', 24]),
      Object.freeze(['whip', '靈蠶軟鞭', 17]),
    ]),
    armors: Object.freeze([
      Object.freeze(['body', '青布道袍', 10]),
      Object.freeze(['head', '鐵木護冠', 9]),
      Object.freeze(['feet', '清風布靴', 8]),
      Object.freeze(['hands', '精鐵手套', 9]),
      Object.freeze(['accessory', '精鐵護腕', 11]),
    ]),
  }),
  Object.freeze({
    key: 'rj-t2', plane: 'renjie', tier: 2, band: 'T2', realm: '築基', min: 230, max: 458,
    dmg: Object.freeze([38, 65]), ac: Object.freeze([16, 24]), value: 35000,
    weapons: Object.freeze([
      Object.freeze(['sword', '玄鐵飛劍', 44]),
      Object.freeze(['blade', '霜鋒長刀', 50]),
      Object.freeze(['spells', '凝元法杖', 42]),
      Object.freeze(['unarmed', '靈鐵拳套', 46]),
      Object.freeze(['staff', '築基鐵棍', 52]),
      Object.freeze(['whip', '靈蠶索鞭', 40]),
    ]),
    armors: Object.freeze([
      Object.freeze(['body', '靈蠶法衣', 18]),
      Object.freeze(['head', '寒玉髮冠', 16]),
      Object.freeze(['feet', '清風靴', 17]),
      Object.freeze(['hands', '靈蠶護手', 17]),
      Object.freeze(['accessory', '玄鐵護腕', 20]),
    ]),
  }),
  Object.freeze({
    key: 'rj-t3', plane: 'renjie', tier: 3, band: 'T3', realm: '金丹', min: 459, max: 665,
    dmg: Object.freeze([75, 115]), ac: Object.freeze([26, 36]), value: 70000,
    weapons: Object.freeze([
      Object.freeze(['sword', '金雷竹劍', 85]),
      Object.freeze(['blade', '烏龍魔刀', 92]),
      Object.freeze(['spells', '丹火法杖', 80]),
      Object.freeze(['unarmed', '金絲拳套', 88]),
      Object.freeze(['staff', '玄光靈棍', 96]),
      Object.freeze(['whip', '縛靈長鞭', 78]),
    ]),
    armors: Object.freeze([
      Object.freeze(['body', '玄金法袍', 28]),
      Object.freeze(['head', '定風珠冠', 26]),
      Object.freeze(['feet', '踏雲靈靴', 27]),
      Object.freeze(['hands', '玄金護手', 28]),
      Object.freeze(['accessory', '星宮護心鏡', 30]),
    ]),
  }),
  Object.freeze({
    key: 'rj-t4', plane: 'renjie', tier: 4, band: 'T4', realm: '元嬰', min: 666, max: 986,
    dmg: Object.freeze([125, 175]), ac: Object.freeze([38, 50]), value: 100000,
    weapons: Object.freeze([
      Object.freeze(['sword', '古寶青元劍', 135]),
      Object.freeze(['blade', '古寶血魔刃', 150]),
      Object.freeze(['spells', '萬魂幡', 140]),
      Object.freeze(['unarmed', '古寶玄鐵拳', 130]),
      Object.freeze(['staff', '古寶驚雷棍', 145]),
      Object.freeze(['whip', '古寶鎖魂索', 128]),
    ]),
    armors: Object.freeze([
      Object.freeze(['body', '天蠶冰甲', 42]),
      Object.freeze(['head', '虛天玄冠', 40]),
      Object.freeze(['feet', '虛天踏雲履', 38]),
      Object.freeze(['hands', '古寶玄絲手套', 40]),
      Object.freeze(['accessory', '古寶玄玉珮', 44]),
    ]),
  }),
  Object.freeze({
    key: 'rj-t5', plane: 'renjie', tier: 5, band: 'T5', realm: '化神', min: 987, max: 1050,
    dmg: Object.freeze([185, 230]), ac: Object.freeze([52, 64]), value: 150000,
    weapons: Object.freeze([
      Object.freeze(['sword', '化神玄天劍', 205]),
      Object.freeze(['blade', '仿製靈寶玄天刃', 215]),
      Object.freeze(['spells', '化神聚靈杖', 195]),
      Object.freeze(['unarmed', '化神玄金拳套', 188]),
      Object.freeze(['staff', '化神鎮岳棍', 210]),
      Object.freeze(['whip', '化神縛仙索', 190]),
    ]),
    armors: Object.freeze([
      Object.freeze(['body', '化神金縷衣', 58]),
      Object.freeze(['head', '化神金冠', 54]),
      Object.freeze(['feet', '化神踏虛履', 52]),
      Object.freeze(['hands', '化神玄金護手', 55]),
      Object.freeze(['accessory', '化神護心鏡', 60]),
    ]),
  }),
  // ── 仙界 5 階 ──
  Object.freeze({
    key: 'x1', plane: 'xianjie', tier: 1, band: 'X1', realm: '真仙', min: 2027, max: 2600,
    dmg: Object.freeze([260, 420]), ac: Object.freeze([56, 70]), value: 310000,
    weapons: Object.freeze([
      Object.freeze(['sword', '青竹蜂雲劍（真仙）', 300]),
      Object.freeze(['blade', '真仙斬魔刃', 320]),
      Object.freeze(['spells', '真仙聚靈杖', 280]),
      Object.freeze(['unarmed', '真仙玄玉拳套', 270]),
      Object.freeze(['staff', '真仙鎮岳棍', 310]),
      Object.freeze(['whip', '真仙縛仙索', 265]),
    ]),
    armors: Object.freeze([
      Object.freeze(['body', '靈寰仙袍', 58]),
      Object.freeze(['head', '星元法冠', 56]),
      Object.freeze(['feet', '真仙雲履', 57]),
      Object.freeze(['hands', '真仙玉紋護手', 58]),
      Object.freeze(['accessory', '真仙護心鏡', 60]),
    ]),
  }),
  Object.freeze({
    key: 'x2', plane: 'xianjie', tier: 2, band: 'X2', realm: '金仙', min: 2601, max: 3200,
    dmg: Object.freeze([460, 680]), ac: Object.freeze([74, 92]), value: 360000,
    weapons: Object.freeze([
      Object.freeze(['sword', '冥寒玄冰劍', 520]),
      Object.freeze(['blade', '金仙破空刃', 560]),
      Object.freeze(['spells', '金仙引雷杖', 500]),
      Object.freeze(['unarmed', '金仙罡氣拳套', 480]),
      Object.freeze(['staff', '金仙玄金棍', 540]),
      Object.freeze(['whip', '金仙縛神索', 470]),
    ]),
    armors: Object.freeze([
      Object.freeze(['body', '北寒仙甲', 78]),
      Object.freeze(['head', '金仙道冠', 74]),
      Object.freeze(['feet', '金仙道履', 76]),
      Object.freeze(['hands', '金仙寒鐵護手', 76]),
      Object.freeze(['accessory', '金仙護心鏡', 80]),
    ]),
  }),
  Object.freeze({
    key: 'x3', plane: 'xianjie', tier: 3, band: 'X3', realm: '太乙', min: 3201, max: 3700,
    dmg: Object.freeze([720, 920]), ac: Object.freeze([96, 118]), value: 430000,
    weapons: Object.freeze([
      Object.freeze(['sword', '金源分光仙劍', 800]),
      Object.freeze(['blade', '太乙裂空刃', 820]),
      Object.freeze(['spells', '太乙仙靈杖', 760]),
      Object.freeze(['unarmed', '太乙罡元拳套', 740]),
      Object.freeze(['staff', '太乙鎮天棍', 840]),
      Object.freeze(['whip', '太乙縛仙索', 730]),
    ]),
    armors: Object.freeze([
      Object.freeze(['body', '太歲玄冥仙甲', 100]),
      Object.freeze(['head', '太乙星斗冠', 96]),
      Object.freeze(['feet', '太乙踏仙履', 98]),
      Object.freeze(['hands', '太乙星辰護手', 99]),
      Object.freeze(['accessory', '太乙護心鏡', 104]),
    ]),
  }),
  Object.freeze({
    key: 'x4', plane: 'xianjie', tier: 4, band: 'X4', realm: '大羅', min: 3701, max: 4200,
    dmg: Object.freeze([960, 1150]), ac: Object.freeze([122, 145]), value: 530000,
    weapons: Object.freeze([
      Object.freeze(['sword', '大羅誅仙劍', 1020]),
      Object.freeze(['blade', '大羅聖魔戟', 1080]),
      Object.freeze(['spells', '大羅輪迴杖', 1000]),
      Object.freeze(['unarmed', '大羅玄金拳套', 970]),
      Object.freeze(['staff', '大羅鎮元棍', 1060]),
      Object.freeze(['whip', '大羅縛天索', 965]),
    ]),
    armors: Object.freeze([
      Object.freeze(['body', '輪迴玄金袍', 126]),
      Object.freeze(['head', '九元鎮仙冠', 122]),
      Object.freeze(['feet', '大羅步虛履', 124]),
      Object.freeze(['hands', '大羅玄金護手', 125]),
      Object.freeze(['accessory', '九元護心鏡', 128]),
    ]),
  }),
  Object.freeze({
    key: 'x5', plane: 'xianjie', tier: 5, band: 'X5', realm: '道祖', min: 4201, max: 4500,
    dmg: Object.freeze([1200, 1450]), ac: Object.freeze([150, 180]), value: 660000,
    weapons: Object.freeze([
      Object.freeze(['sword', '混沌道祖劍', 1350]),
      Object.freeze(['blade', '道祖開天刃', 1380]),
      Object.freeze(['spells', '道祖本源杖', 1280]),
      Object.freeze(['unarmed', '混沌道祖拳', 1240]),
      Object.freeze(['staff', '混沌鎮天棍', 1320]),
      Object.freeze(['whip', '混沌縛道索', 1210]),
    ]),
    armors: Object.freeze([
      Object.freeze(['body', '天庭紫微神甲', 158]),
      Object.freeze(['head', '時間法則玉冠', 150]),
      Object.freeze(['feet', '混沌步虛履', 152]),
      Object.freeze(['hands', '混沌法則護手', 154]),
      Object.freeze(['accessory', '混沌道祖珮', 156]),
    ]),
  }),
]);

const TIER_REQ_REALM = Object.freeze({
  'rj-t1': 0, 'rj-t2': 2, 'rj-t3': 3, 'rj-t4': 4, 'rj-t5': 5,
  x1: 8, x2: 8, x3: 8, x4: 8, x5: 8,
});

// 穿戴等級下限（E-02）：人界取分階起始等級；仙界取真仙／金仙／太乙／大羅／道祖入門等級。
export const TIER_REQ_LEVEL = Object.freeze({
  'rj-t1': 1, 'rj-t2': 230, 'rj-t3': 459, 'rj-t4': 666, 'rj-t5': 987,
  x1: 2027, x2: 2345, x3: 2789, x4: 3456, x5: 4321,
});

// 凡人 T0 凡階裝備（L1–L19；req.realm = 0，絕不含「築基」「結丹」字樣，獨立於 SANJIE_GEAR 100 件與 w-lingjie-gear 70 件之外）。
const MORTAL_T0_ZONE = 'w-mortal-gear';
export const MORTAL_T0_GEAR = Object.freeze((() => {
  const out = {};
  const weapons = [
    ['sword', '凡鐵木劍', 10],
    ['blade', '粗鐵柴刀', 12],
    ['spells', '青竹短杖', 9],
    ['unarmed', '粗布拳套', 10],
    ['staff', '棗木長棍', 11],
    ['whip', '麻繩軟鞭', 9],
  ];
  const armors = [
    ['body', '麻布道袍', 4],
    ['head', '青布頭巾', 2],
    ['feet', '粗麻草履', 2],
    ['hands', '粗布手套', 2],
    ['accessory', '粗布護腕', 2],
  ];
  const req = Object.freeze({ realm: 0 });
  for (const [skill, name, damage] of weapons) {
    const key = `mortal-t0-${skill}`;
    const id = `${MORTAL_T0_ZONE}/${key}`;
    out[id] = Object.freeze({
      id, key, kind: 'item', zone: MORTAL_T0_ZONE,
      name, ids: Object.freeze([name, key, `mortal ${skill}`]),
      unit: WEAPON_UNIT[skill], type: 'weapon', weight: 2, value: 300,
      dropLevel: 19, tierKey: 't0', tierNo: 0, req,
      weapon: Object.freeze({ skill, damage }),
      desc: `凡人與初入道途者使用的粗製「${name}」，無境界門檻，凡夫亦可輕鬆揮使。`,
    });
  }
  for (const [slot, name, ac] of armors) {
    const key = `mortal-t0-${slot}`;
    const id = `${MORTAL_T0_ZONE}/${key}`;
    out[id] = Object.freeze({
      id, key, kind: 'item', zone: MORTAL_T0_ZONE,
      name, ids: Object.freeze([name, key, `mortal ${slot}`]),
      unit: ARMOR_UNIT[slot], type: 'armor', weight: 1, value: 240,
      dropLevel: 19, tierKey: 't0', tierNo: 0, req,
      armor: Object.freeze({ slot, ac }),
      desc: `凡人與初入道途者穿戴的粗製「${name}」，無境界門檻，凡夫亦可穿戴護身。`,
    });
  }
  return out;
})());
export const MORTAL_T0_GEAR_LIST = Object.freeze(Object.values(MORTAL_T0_GEAR));

const GEAR_DEFS = new Map();
const TIERS = [];
for (const spec of TIER_SPECS) {
  const zone = spec.plane === 'renjie' ? 'renjie' : 'xian';
  const req = Object.freeze({ realm: TIER_REQ_REALM[spec.key] ?? 0, level: TIER_REQ_LEVEL[spec.key] ?? 1 });
  const levelNote = spec.plane === 'xianjie' ? `${spec.realm}階（${spec.band}・需 L${req.level}）` : `${spec.realm}階（${spec.band}・L${spec.min}–L${spec.max}）`;
  const weapons = {};
  const armors = {};
  for (const [skill, name, damage] of spec.weapons) {
    const key = `sj-${spec.key}-${skill}`;
    const id = `${zone}/${key}`;
    weapons[skill] = id;
    GEAR_DEFS.set(id, Object.freeze({
      id, key, kind: 'item', zone,
      name, ids: Object.freeze([name, key, `sanjie ${spec.key} ${skill}`]),
      unit: WEAPON_UNIT[skill], type: 'weapon', weight: 3, value: spec.value,
      dropLevel: spec.max, tierKey: spec.key, tierNo: spec.tier, gearPlane: spec.plane, req,
      weapon: Object.freeze({ skill, damage }),
      desc: `${levelNote}法器「${name}」，${spec.plane === 'renjie' ? '人界修士以靈礦精鐵與獸骨靈砂反复淬煉而成' : '仙界仙匠以仙靈礦材與法則靈紋溫養而成'}，锋刃所向靈氣自鳴。`,
    }));
  }
  for (const [slot, name, ac] of spec.armors) {
    const key = `sj-${spec.key}-${slot}`;
    const id = `${zone}/${key}`;
    armors[slot] = id;
    GEAR_DEFS.set(id, Object.freeze({
      id, key, kind: 'item', zone,
      name, ids: Object.freeze([name, key, `sanjie ${spec.key} ${slot}`]),
      unit: ARMOR_UNIT[slot], type: 'armor', weight: 2, value: Math.round(spec.value * 0.8),
      dropLevel: spec.max, tierKey: spec.key, tierNo: spec.tier, gearPlane: spec.plane, req,
      armor: Object.freeze({ slot, ac }),
      desc: `${levelNote}護具「${name}」，${slot === 'body' ? '護身甲袍以靈蠶絲線與仙礦薄片層疊織就' : slot === 'head' ? '護冠以聚靈玉料溫養神識' : slot === 'feet' ? '仙履輕盈，踏雲乘風如履平地' : slot === 'hands' ? '護手以靈蠶絲與玄金細鱗編就，掐訣運掌靈力不散' : '佩飾懸於腰間，暗暗穩固周身靈氣'}。`,
    }));
  }
  TIERS.push(Object.freeze({
    key: spec.key, plane: spec.plane, tier: spec.tier, band: spec.band, realm: spec.realm,
    min: spec.min, max: spec.max, reqRealm: req.realm,
    dmgRange: Object.freeze([...spec.dmg]), acRange: Object.freeze([...spec.ac]),
    weapons: Object.freeze(weapons), armors: Object.freeze(armors),
    weaponIds: Object.freeze(Object.values(weapons)),
    armorIds: Object.freeze(Object.values(armors)),
    itemIds: Object.freeze([...Object.values(weapons), ...Object.values(armors)]),
  }));
}

export const SANJIE_GEAR = Object.freeze(Object.fromEntries(GEAR_DEFS));
export const SANJIE_GEAR_LIST = Object.freeze([...GEAR_DEFS.values()]);
export const SANJIE_GEAR_IDS = Object.freeze([...GEAR_DEFS.keys()]);
export const SANJIE_GEAR_COUNT = GEAR_DEFS.size;
export const SANJIE_GEAR_TIERS = Object.freeze(TIERS);
export const SANJIE_GEAR_TIER_BY_KEY = Object.freeze(Object.fromEntries(TIERS.map((t) => [t.key, t])));
export const SANJIE_GEAR_TIERS_BY_PLANE = Object.freeze({
  renjie: Object.freeze(TIERS.filter((t) => t.plane === 'renjie')),
  xianjie: Object.freeze(TIERS.filter((t) => t.plane === 'xianjie')),
});
export const SANJIE_TIER_COUNT = TIERS.length;

const SKILL_ALIASES = Object.freeze({
  sword: 'sword', blade: 'blade', spells: 'spells', wand: 'spells', magic: 'spells',
  unarmed: 'unarmed', fist: 'unarmed', staff: 'staff', spear: 'staff', whip: 'whip',
});
export function gearWeaponSkill(skill) {
  const k = String(skill || '').toLowerCase();
  return SKILL_ALIASES[k] || 'sword';
}

// 依位面與等級取階梯（人界 T1–T5、仙界 X1–X5；低於下限取首階、高於上限取末階）。
export function tierForLevel(plane, level) {
  const list = SANJIE_GEAR_TIERS_BY_PLANE[plane];
  if (!list?.length) return null;
  const L = Math.max(1, Math.round(Number(level) || 1));
  return list.find((t) => L >= t.min && L <= t.max) || (L < list[0].min ? list[0] : list[list.length - 1]);
}

// 依 (plane, level, weaponSkill) 配 1 武器＋2 防具（身甲＋依等級在頭／腳／手／飾品四槽輪替的第二件）：
// - renjie/xianjie：新階梯池（絕對 proto id，如 renjie/sj-rj-t3-sword、xian/sj-x3-body）
// - lingjie：沿用既有 LINGJIE_GEAR 七境界帶（w-lingjie-gear/lj-gear-<band>-<skill>）
// 第二件防具四槽輪替（舊版寫死 L%2 頭／腳，護手與飾品永遠配不到一般戰鬥怪）。
const SECOND_ARMOR_SLOTS = Object.freeze(['head', 'feet', 'hands', 'accessory']);
const SECOND_LINGJIE_ARMORS = Object.freeze(['crown', 'boots', 'gauntlets', 'belt']);

export function slotArmorIdsFor(plane, level, opts = {}) {
  const L = Math.max(1, Math.round(Number(level) || 1));
  if (plane === 'lingjie') {
    if (L <= 50 && opts.allowMortalT0) {
      return {
        hands: `${MORTAL_T0_ZONE}/mortal-t0-hands`,
        accessory: `${MORTAL_T0_ZONE}/mortal-t0-accessory`,
      };
    }
    const band = lingjieGearBand(L);
    const base = `w-lingjie-gear/lj-gear-${band.key}`;
    return { hands: `${base}-gauntlets`, accessory: `${base}-belt` };
  }
  const tier = tierForLevel(plane, L);
  if (!tier) return { hands: null, accessory: null };
  return { hands: tier.armors.hands || null, accessory: tier.armors.accessory || null };
}

export function pickGearFor(plane, level, weaponSkill = 'sword', opts = {}) {
  const L = Math.max(1, Math.round(Number(level) || 1));
  const slotIdx = Math.max(0, Math.round(Number(opts.slotIndex ?? L) || 0));
  const skill = gearWeaponSkill(weaponSkill);
  if (plane === 'lingjie') {
    if (L <= 50 && opts.allowMortalT0) {
      const weapon = `${MORTAL_T0_ZONE}/mortal-t0-${skill}`;
      const body = `${MORTAL_T0_ZONE}/mortal-t0-body`;
      const second = `${MORTAL_T0_ZONE}/mortal-t0-${SECOND_ARMOR_SLOTS[slotIdx % 4]}`;
      const armors = [body, second];
      const wdef = MORTAL_T0_GEAR[weapon] || null;
      return Object.freeze({
        plane, level: L, skill, tierKey: 't0', tierMin: 1, tierMax: 50,
        dmgRange: Object.freeze([wdef?.weapon?.damage ?? 0, wdef?.weapon?.damage ?? 0]),
        acRange: Object.freeze([0, 0]),
        weapon, armors: Object.freeze(armors),
        itemIds: Object.freeze([weapon, ...armors]),
        weaponDef: wdef,
        armorDefs: Object.freeze(armors.map((id) => MORTAL_T0_GEAR[id] || null)),
      });
    }
    const band = lingjieGearBand(L);
    const base = `w-lingjie-gear/lj-gear-${band.key}`;
    const weapon = `${base}-${skill}`;
    const body = `${base}-robe`;
    const second = `${base}-${SECOND_LINGJIE_ARMORS[slotIdx % 4]}`;
    const armors = [body, second];
    const wdef = LINGJIE_GEAR[`lj-gear-${band.key}-${skill}`];
    return Object.freeze({
      plane, level: L, skill, tierKey: band.key, tierMin: band.min, tierMax: band.cap,
      dmgRange: Object.freeze([wdef?.weapon?.damage ?? 0, wdef?.weapon?.damage ?? 0]),
      acRange: Object.freeze([0, 0]),
      weapon, armors: Object.freeze(armors),
      itemIds: Object.freeze([weapon, ...armors]),
      weaponDef: wdef || null,
      armorDefs: Object.freeze(armors.map((id) => LINGJIE_GEAR[id.replace('w-lingjie-gear/', '')] || null)),
    });
  }
  const tier = tierForLevel(plane, L);
  if (!tier) return null;
  const weapon = tier.weapons[skill] || tier.weapons.sword;
  const body = tier.armors.body;
  const second = tier.armors[SECOND_ARMOR_SLOTS[slotIdx % 4]] || tier.armors.head;
  const armors = [body, second];
  return Object.freeze({
    plane, level: L, skill, tierKey: tier.key, tierMin: tier.min, tierMax: tier.max,
    dmgRange: tier.dmgRange, acRange: tier.acRange,
    weapon, armors: Object.freeze(armors),
    itemIds: Object.freeze([weapon, ...armors]),
    weaponDef: SANJIE_GEAR[weapon] || null,
    armorDefs: Object.freeze(armors.map((id) => SANJIE_GEAR[id] || null)),
  });
}

// 模擬玩家／NPC 對應位面丹藥掉落表（combat 與 sim 共用）。
export const SANJIE_PLANE_PILLS = Object.freeze({
  renjie: Object.freeze([
    Object.freeze({ item: 'common/salve', chance: 0.4 }),
    Object.freeze({ item: 'common/neili-pill', chance: 0.25 }),
    Object.freeze({ item: 'common/dry-ration', chance: 0.3 }),
    Object.freeze({ item: 'renjie/zhuji-dan', chance: 0.15 }),
  ]),
  lingjie: Object.freeze([
    Object.freeze({ item: LINGYUAN_DAN_ID, chance: 0.4 }),
    Object.freeze({ item: 'w-lingjie-mortal/bigu-pill', chance: 0.15 }),
    Object.freeze({ item: 'common/dry-ration', chance: 0.25 }),
  ]),
  xianjie: Object.freeze([
    Object.freeze({ item: 'xian/xianyuan-shi-sui', chance: 0.4 }),
    Object.freeze({ item: 'xian/wc-pill-jinhun-dan', chance: 0.25 }),
    Object.freeze({ item: 'xian/wc-pill-peiyuan-dan', chance: 0.15 }),
  ]),
});

// 擊殺一般怪時的隨機補藥（combat.js makeCorpse）：人界沿用 common/salve／neili-pill；靈界改靈元丹；仙界改仙元石碎塊／仙丹。
export const SANJIE_RANDOM_PILLS = Object.freeze({
  renjie: Object.freeze({ low: 'common/salve', high: 'common/neili-pill' }),
  lingjie: Object.freeze(['w-lingjie-pill/lingyuan-dan', 'w-lingjie-mortal/bigu-pill']),
  xianjie: Object.freeze(['xian/xianyuan-shi-sui', 'xian/wc-pill-jinhun-dan', 'xian/wc-pill-susha-dan']),
});

const ALL_PLANES = Object.freeze(['renjie', 'lingjie', 'xianjie']);

// 注入裝備原型：依需要的位面注入（不要求的位面不進世界，維持舊世界／純靈界原型精簡與 validate 乾淨）。
export function installGearItems(world, planes = ALL_PLANES) {
  if (!world?.protos) return 0;
  const want = new Set(planes);
  let n = 0;
  for (const def of SANJIE_GEAR_LIST) {
    const owner = def.zone === 'renjie' ? 'renjie' : 'xianjie';
    if (!want.has(owner)) continue;
    if (world.protos.has(def.id)) continue;
    world.protos.set(def.id, { ...def });
    if (world.content?.items && !world.content.items[def.id]) world.content.items[def.id] = { ...def };
    n++;
  }
  if (want.has('lingjie')) {
    for (const def of MORTAL_T0_GEAR_LIST) {
      if (world.protos.has(def.id)) continue;
      world.protos.set(def.id, { ...def });
      if (world.content?.items && !world.content.items[def.id]) world.content.items[def.id] = { ...def };
      n++;
    }
  }
  if (want.has('lingjie') && !world.protos.has(LINGYUAN_DAN_ID)) {
    world.protos.set(LINGYUAN_DAN_ID, { ...LINGYUAN_DAN });
    if (world.content?.items && !world.content.items[LINGYUAN_DAN_ID]) world.content.items[LINGYUAN_DAN_ID] = { ...LINGYUAN_DAN };
    n++;
  }
  return n;
}

// ---------- 非模擬 NPC 自動配裝／掉落補齊（冪等） ----------
const GEAR_CHANCE = Object.freeze({ boss: 0.9, main: 0.85, elite: 0.65, normal: 0.35 });
const PLAYER_GEAR_SKILLS = SANJIE_WEAPON_SKILLS;
const LINGJIE_CLASSES = Object.freeze(['sword', 'blade', 'unarmed', 'spells', 'whip', 'staff', 'robe', 'crown', 'boots', 'gauntlets', 'belt']);
const LINGJIE_BAND_ORDER = Object.freeze(['lianqi', 'lianqi_zhuji', 'jiedan', 'yuanying', 'huashen', 'lianxu', 'heti', 'daxing']);

const isShopNpc = (p) => !!(p.shop || (p.flags || []).includes('shopkeeper'));
const isCommonRef = (ref) => /^common\//.test(String(ref || ''));

export function gearPlaneOf(proto) {
  if (!proto) return null;
  const z = String(proto.zone || proto.id || '');
  if (proto.sim?.realm) return proto.sim.realm;
  if (z.startsWith('w-xianjie-') || z === 'w-xianjie' || proto._xianjie === true) return 'xianjie';
  if (z.startsWith('w-lingjie-') || z === 'w-lingjie' || proto._lingjie === true || proto.sim?.lingjie) return 'lingjie';
  if (z.startsWith('w-renjie-') || z === 'w-renjie' || proto._renjie === true) return 'renjie';
  return null;
}

function primarySkillOf(world, p) {
  if (p.weapon) {
    const wp = world.protos.get(world.resolveId(p.zone || 'common', p.weapon));
    if (wp?.weapon?.skill) return gearWeaponSkill(wp.weapon.skill);
  }
  if (p.cat) return gearWeaponSkill(p.cat);
  const skills = p.skills || {};
  const hit = PLAYER_GEAR_SKILLS.find((k) => skills[k] !== undefined);
  if (hit) return hit;
  const teaches = p.master?.teaches || {};
  const mt = PLAYER_GEAR_SKILLS.find((k) => teaches[k] !== undefined);
  return mt || 'sword';
}

function gearDropChance(p) {
  const flags = p.flags || [];
  if (flags.includes('boss') || flags.includes('final-boss') || p.rank === 'boss') return GEAR_CHANCE.boss;
  if (flags.includes('main')) return GEAR_CHANCE.main;
  if (flags.includes('elite') || flags.includes('leader') || p.rank === 'elite') return GEAR_CHANCE.elite;
  return GEAR_CHANCE.normal;
}

function addDrop(world, p, itemId, chance) {
  if (!itemId || !world.protos.has(itemId)) return false;
  if (!Array.isArray(p.drops)) p.drops = [];
  if (p.drops.some((d) => world.resolveId(p.zone || 'common', d?.item) === itemId)) return false;
  p.drops.push({ item: itemId, chance });
  return true;
}

const hashStr = (s) => {
  let h = 2166136261;
  for (const ch of String(s)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

const emptyStats = () => ({
  installed: 0, sig: '',
  renjie: { npc: 0, weapon: 0, armor: 0, drops: 0, dropsFilled: 0 },
  lingjie: { npc: 0, weapon: 0, armor: 0, drops: 0, dropsFilled: 0 },
  xianjie: { npc: 0, weapon: 0, armor: 0, drops: 0, dropsFilled: 0 },
  coverage: 0, missing: 0,
});

// 掃描世界所有非模擬戰鬥 NPC（師尊／Boss／一般怪；商店略過配裝），補齊所屬位面裝備階梯：
// 1) 武器／防具為空或 common/* → 換成該位面該等級階梯（靈界沿用 LINGJIE_GEAR、人界 T1–T5、仙界 X1–X5）；
// 2) 已合理配置（非 common）不覆寫、不刪既有 drops；
// 3) 配到的裝備同步加入 drops（一般 18%、菁英 40%、Boss／主線 85%）；
// 4) 仙界缺 drops 的 NPC 補上階梯裝備＋仙元石碎塊／仙丹；
// 5) 階梯每件裝備至少一個 NPC 掉落來源（itemSource>0）。
// 靈界「練氣／築基」帶法器靈甲在 v129 前因無低階 NPC 來源，需求境界為練氣（1）；
// v130 補齊低階 NPC 配裝後 sourceLevels 被拉到 L3，reqRealm 會誤降為凡人（0），
// 故對該帶裝備固定 req.realm = 1（其餘各帶最低 NPC 均在帶內門檻，不受影響）。
const LINGJIE_BAND_REQ_REALM = Object.freeze({
  lianqi: 1, lianqi_zhuji: 2, jiedan: 3, yuanying: 4, huashen: 5, lianxu: 6, heti: 7, daxing: 8,
});

const lingjieGearBandMin = (key) => LINGJIE_GEAR_BANDS.find((b) => b.key === key)?.min ?? 1;

export function pinLingjieLowBandReqs(world) {
  let n = 0;
  for (const p of world.protos.values()) {
    if (p.kind !== 'item') continue;
    const m = String(p.id).match(/^w-lingjie-gear\/lj-gear-([a-z_]+)-/);
    if (!m) continue;
    const want = LINGJIE_BAND_REQ_REALM[m[1]];
    if (want === undefined) continue;
    const level = lingjieGearBandMin(m[1]);
    if (p.req?.realm === want && (p.req?.level ?? 1) === level) continue;
    p.req = Object.freeze({ realm: want, level });
    n++;
  }
  return n;
}

function replaceMortalOverTierRef(ref, level) {
  const s = String(ref || '');
  const m = s.match(/^w-lingjie-gear\/lj-gear-(?:lianqi|lianqi_zhuji)-(.+)$/);
  if (!m) return ref;
  const cls = m[1];
  const map = { robe: 'body', crown: 'head', boots: 'feet', gauntlets: 'hands', belt: 'accessory' };
  const target = map[cls] || cls;
  return `${MORTAL_T0_ZONE}/mortal-t0-${target}`;
}

export function syncLiveDrops(world) {
  let n = 0;
  if (!world?.livings) return n;
  for (const l of world.livings.values()) {
    if (l.isPlayer || !l.proto) continue;
    const pDrops = Array.isArray(l.proto.drops) ? l.proto.drops : [];
    l.drops = pDrops.map((d) => (d && typeof d === 'object' ? { ...d } : d));
    n++;
  }
  return n;
}

export function ensureTieredGear(world) {
  const stats = emptyStats();
  const w = world;
  if (!w?.protos) return stats;
  const npcs = [...w.protos.values()].filter((p) => p.kind === 'npc');
  const planes = new Set();
  for (const p of npcs) {
    const pl = gearPlaneOf(p);
    if (pl) planes.add(pl);
  }
  if (!planes.size) return stats;
  const installed = installGearItems(w, [...planes]);
  pinLingjieLowBandReqs(w);
  const sig = `${w.protos.size}:${w.rooms?.size || 0}:${[...planes].sort().join(',')}`;
  if (w._sanjieGearSig === sig && w._sanjieGearStats) {
    syncLiveDrops(w);
    return w._sanjieGearStats;
  }
  stats.sig = sig;
  stats.installed = installed;

  const ordered = npcs
    .filter((p) => !p.sim && planes.has(gearPlaneOf(p)))
    .map((p) => [p, gearPlaneOf(p)])
    .sort((a, b) => String(a[0].id).localeCompare(String(b[0].id)));
  const counters = { renjie: 0, lingjie: 0, xianjie: 0 };
  for (const [p, plane] of ordered) {
    const s = stats[plane];
    if (!s) continue;
    s.npc++;
    // 複製 drops 陣列：w.protos 的 NPC 可能與 content zones 原型共用 drops 參照，
    // 直接 push 會污染原始內容（並連帶改變 items.sourceLevels/裝備需求境界與其他世界）。
    p.drops = Array.isArray(p.drops) ? p.drops.slice() : [];
    const idx = counters[plane]++;
    const shop = isShopNpc(p);
    const level = Number(p.level) || 1;
    // L1–L50 凡人怪不得穿戴或掉落「築基」名裝備（lj-gear-lianqi_zhuji-*，req.realm=1）；統一換為凡人 T0 凡階裝（req.realm=0）。
    if (level <= 50) {
      if (p.weapon && /^w-lingjie-gear\/lj-gear-(?:lianqi|lianqi_zhuji)-/.test(p.weapon)) {
        p.weapon = replaceMortalOverTierRef(p.weapon, level);
      }
      if (Array.isArray(p.wear)) {
        p.wear = p.wear.map((ref) => replaceMortalOverTierRef(ref, level));
      }
      const seenD = new Set();
      p.drops = p.drops.map((d) => {
        if (!d?.item) return d;
        const nextItem = replaceMortalOverTierRef(d.item, level);
        return nextItem === d.item ? d : { ...d, item: nextItem };
      }).filter((d) => {
        if (!d?.item) return true;
        const k = w.resolveId(p.zone || 'common', d.item);
        if (seenD.has(k)) return false;
        seenD.add(k);
        return true;
      });
    }
    const skill = primarySkillOf(w, p);
    const gear = pickGearFor(plane, level, skill, { allowMortalT0: true, slotIndex: idx });
    if (!gear) continue;
    const chance = gearDropChance(p);
    const wear = Array.isArray(p.wear) ? p.wear : [];
    const wearNeedsFix = wear.length === 0 || wear.every((ref) => isCommonRef(ref));

    if (!shop) {
      // 武器：空或仍為 common/* 新手裝（等級門檻依規格：Lv≥300 必換；本輪低階一併補上 T1/T0 新手階梯裝）
      if (!p.weapon || isCommonRef(p.weapon)) {
        p.weapon = gear.weapon;
        s.weapon++;
      }
      // 防具：空或全 common/* → 補 2 件（body＋head/feet/hands/accessory 輪替）
      if (wearNeedsFix) {
        p.wear = gear.armors.slice();
        s.armor += p.wear.length;
      }
    }

    // 仙界缺 drops 的 NPC（含商店）補基本掉落：仙元石碎塊＋仙丹 (+ 下方裝備)。
    if (!Array.isArray(p.drops) || p.drops.length === 0) {
      s.dropsFilled++;
      if (plane === 'xianjie') {
        if (addDrop(w, p, 'xian/xianyuan-shi-sui', 0.35)) s.drops++;
        if (addDrop(w, p, 'xian/wc-pill-jinhun-dan', 0.25)) s.drops++;
      } else if (plane === 'lingjie') {
        if (addDrop(w, p, LINGYUAN_DAN_ID, 0.3)) s.drops++;
      } else if (plane === 'renjie') {
        if (addDrop(w, p, 'renjie/zhuji-dan', 0.2)) s.drops++;
        if (addDrop(w, p, 'common/salve', 0.3)) s.drops++;
      }
    }

    // 把配到的裝備同步加入 drops（商店只有原本缺 drops 時才補；此處僅戰鬥 NPC 加裝備 drop）。
    if (!shop) {
      if (p.weapon) {
        const wid = w.resolveId(p.zone || 'common', p.weapon);
        if (addDrop(w, p, wid, chance)) s.drops++;
      }
      for (const ref of p.wear || []) {
        const aid = w.resolveId(p.zone || 'common', ref);
        if (addDrop(w, p, aid, chance)) s.drops++;
      }
      // 確保三界／靈界所有戰鬥怪皆有同階護手（hands）與飾品（accessory）掉落來源，不受等級奇偶／4 的倍數影響。
      const { hands, accessory } = slotArmorIdsFor(plane, level, { allowMortalT0: true });
      const extraChance = chance >= 0.65 ? chance : Math.round(chance * 0.8 * 100) / 100;
      if (hands && addDrop(w, p, hands, extraChance)) s.drops++;
      if (accessory && addDrop(w, p, accessory, extraChance)) s.drops++;
      // 若此 NPC 仍無任何非 common 裝備在 weapon/wear/drops（保險），補一件同階防具 drop。
      const hasGear = (() => {
        if (p.weapon && !isCommonRef(p.weapon) && w.protos.has(w.resolveId(p.zone || 'common', p.weapon))) {
          const wp = w.protos.get(w.resolveId(p.zone || 'common', p.weapon));
          if (wp?.weapon) return true;
        }
        if ((p.wear || []).some((ref) => {
          if (isCommonRef(ref)) return false;
          const ap = w.protos.get(w.resolveId(p.zone || 'common', ref));
          return !!ap?.armor;
        })) return true;
        return (p.drops || []).some((d) => {
          const id = w.resolveId(p.zone || 'common', d?.item);
          if (isCommonRef(id)) return false;
          const dp = w.protos.get(id);
          return !!(dp?.weapon || dp?.armor);
        });
      })();
      if (!hasGear) {
        const addId = gear.weapon || gear.armors[0];
        if (addDrop(w, p, addId, chance)) s.drops++;
      }
    }
  }

  // 來源覆蓋：新階梯每件裝備至少進一個同階 NPC 的 drops（itemSource>0）。
  if (planes.has('renjie') || planes.has('xianjie')) {
    const sourced = new Set();
    for (const p of w.protos.values()) {
      if (p.kind !== 'npc') continue;
      for (const d of p.drops || []) if (d?.item) sourced.add(w.resolveId(p.zone || 'common', d.item));
    }
    for (const plane of ['renjie', 'xianjie']) {
      if (!planes.has(plane)) continue;
      const cands = ordered.filter(([p, pl]) => pl === plane && !isShopNpc(p)).map(([p]) => p);
      for (const tier of SANJIE_GEAR_TIERS_BY_PLANE[plane]) {
        for (const id of tier.itemIds) {
          if (sourced.has(id)) continue;
          const inTier = cands.filter((p) => {
            const L = Number(p.level) || 1;
            return L >= tier.min && L <= tier.max;
          });
          const pool = inTier.length ? inTier : cands;
          if (!pool.length) continue;
          const target = pool[hashStr(id) % pool.length];
          if (addDrop(w, target, id, gearDropChance(target))) {
            sourced.add(id);
            stats.coverage++;
          }
        }
      }
    }
    // 靈界沿用 LINGJIE_GEAR：若某件仍無來源，補到同境界帶的戰鬥 NPC（lianqi_zhuji 限 L20+，避免污染凡人怪）。
    if (planes.has('lingjie')) {
      const cands = ordered.filter(([p, pl]) => pl === 'lingjie' && !isShopNpc(p)).map(([p]) => p);
      for (const bkey of LINGJIE_BAND_ORDER) {
        for (const cls of LINGJIE_CLASSES) {
          const id = `w-lingjie-gear/lj-gear-${bkey}-${cls}`;
          if (!w.protos.has(id) || sourced.has(id)) continue;
          const inBand = cands.filter((p) => lingjieGearBand(p.level || 1).key === bkey && (!bkey.startsWith('lianqi') || (p.level || 1) >= 51));
          const pool = inBand.length ? inBand : cands.filter((p) => (p.level || 1) >= 51);
          if (!pool.length) continue;
          const target = pool[hashStr(id) % pool.length];
          if (addDrop(w, target, id, gearDropChance(target))) {
            sourced.add(id);
            stats.coverage++;
          }
        }
      }
    }
  }

  // 無效 protoId 檢查（drops／weapon／wear／carry）。
  for (const p of npcs) {
    for (const ref of [p.weapon, ...(Array.isArray(p.wear) ? p.wear : []), ...(Array.isArray(p.carry) ? p.carry : []), ...((p.drops || []).map((d) => d?.item))]) {
      if (ref && !w.protos.has(w.resolveId(p.zone || 'common', ref))) stats.missing++;
    }
  }

  syncLiveDrops(w);
  w._sanjieGearSig = sig;
  w._sanjieGearStats = stats;
  return stats;
}

// 入口掛鉤：install／installRenjie／installXianjie 後自動冪等補階（動態掛載新位面也生效）。
export function attachGearHooks(world) {
  const L = world?.d?.lingjie;
  if (!L || L._sanjieGearHooked) return false;
  L._sanjieGearHooked = true;
  for (const name of ['install', 'installRenjie', 'installXianjie']) {
    const orig = L[name];
    if (typeof orig !== 'function') continue;
    L[name] = function gearHook(...args) {
      const r = orig.apply(this, args);
      ensureTieredGear(world);
      return r;
    };
  }
  return true;
}

export default SANJIE_GEAR;
