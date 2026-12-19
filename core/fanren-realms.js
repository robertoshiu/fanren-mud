// 《凡人修仙傳・人界篇》等級階梯（v94–v97 整合定案）＋《靈界篇》續作延伸。
// 本傳 L1–L458 舊界武道主體（練氣～築基）100% 不動；L459 起進入修真結丹／元嬰／化神。
// 既有 legacy REALMS（九階玩家突破表）保留作舊存檔相容；本檔是「境界階段／初期起跳」
// 的唯一顯示與檢核依據，供 fanren daemon、combat 大境界壓制、ascend export 共用。
// 續作相容策略：FANREN_LEVEL_CAP／FANREN_REALMS／FANREN_LADDER 舊語意不變（人界舊存檔），
// 另外以 LINGJIE_LEVEL_CAP／IMMORTAL_LEVEL_CAP／LINGJIE_REALMS／IMMORTAL_REALMS 擴充。

export const FANREN_LEVEL_CAP = 1110;
export const LINGJIE_LEVEL_CAP = 2026;
export const IMMORTAL_LEVEL_CAP = 4599;
export const ABSOLUTE_LEVEL_CAP = IMMORTAL_LEVEL_CAP;
// v2.3 上游統一階梯別名：全階梯顯示上限 L4599；現行遊玩上限仍由 activeLevelCap() 決定。
export const UNIFIED_LEVEL_CAP = ABSOLUTE_LEVEL_CAP;
// 舊名相容：仙界未開啟前的「全宇宙終極上限」；實際遊玩上限由 activeLevelCap() 決定。
export const MAX_LEVEL_CAP = IMMORTAL_LEVEL_CAP;

// 三個高階大境界：初期起跳門檻、圓滿上限、境界壓制係數（同階 diff clamp ±45）。
export const FANREN_REALMS = [
  { id: 'jiedan', name: '結丹', min: 459, max: 665, mult: 2.0, suppress: 1.18, item: 'fanren/jindan', stages: ['初期', '中期', '後期', '圓滿'] },
  { id: 'yuanying', name: '元嬰', min: 666, max: 986, mult: 2.35, suppress: 1.42, item: 'fanren/yuanying', stages: ['初期', '中期', '後期', '圓滿'] },
  { id: 'huashen', name: '化神', min: 987, max: 1110, mult: 2.85, suppress: 1.72, item: 'fanren/huashen', stages: ['初期', '中期', '後期', '圓滿'] },
];

// 靈界篇新開三階（本傳 FANREN_REALMS 保持三階不變，避免舊存檔與舊測試的語意漂移）。
export const LINGJIE_REALMS_CONTINUATION = [
  { id: 'lianxu', name: '煉虛', min: 1111, max: 1368, mult: 3.25, suppress: 2.05, item: 'lingjie/lianxu', stages: ['初期', '中期', '後期', '圓滿'] },
  { id: 'heti', name: '合體', min: 1369, max: 1687, mult: 3.7, suppress: 2.38, item: 'lingjie/heti', stages: ['初期', '中期', '後期', '圓滿'] },
  { id: 'daxing', name: '大乘', min: 1688, max: 2026, mult: 4.2, suppress: 2.75, item: 'lingjie/daxing', stages: ['初期', '中期', '後期', '圓滿'] },
];

// 仙界篇（L2027–L4599）純資料預留：active=false，現行版本 activeLevelCap() 只到 2026。
export const IMMORTAL_REALMS = Object.freeze([
  { id: 'zhenxian', name: '真仙', min: 2027, max: 2344, mult: 5.0, suppress: 3.1, active: false, item: 'immortal/zhenxian', stages: ['初期', '中期', '後期', '圓滿'] },
  { id: 'jinxian', name: '金仙', min: 2345, max: 2788, mult: 6.0, suppress: 3.55, active: false, item: 'immortal/jinxian', stages: ['初期', '中期', '後期', '圓滿'] },
  { id: 'taiyi', name: '太乙', min: 2789, max: 3455, mult: 7.0, suppress: 4.05, active: false, item: 'immortal/taiyi', stages: ['初期', '中期', '後期', '圓滿'] },
  { id: 'daluo', name: '大羅', min: 3456, max: 4320, mult: 8.0, suppress: 4.6, active: false, item: 'immortal/daluo', stages: ['初期', '中期', '後期', '圓滿'] },
  { id: 'daozu', name: '道祖', min: 4321, max: 4599, mult: 10.0, suppress: 5.2, active: false, item: 'immortal/daozu', stages: ['初期', '中期', '後期', '圓滿'] },
]);

// v111 統一 9 階境界表（凡人～大乘）：p.realm 索引 0–8 ↔ 等級區間 ↔ 鎖頂 cap 嚴格 1 對 1。
export const UNIFIED_REALM_STAGES = Object.freeze([
  { index: 0, id: 'mortal', key: 'mortal', name: '凡人', min: 1, cap: 19, next: 20, nextRealm: '練氣初期' },
  { index: 1, id: 'lianqi', key: 'lianqi', name: '練氣', min: 20, cap: 229, next: 230, nextRealm: '築基初期' },
  { index: 2, id: 'zhuji', key: 'zhuji', name: '築基', min: 230, cap: 458, next: 459, nextRealm: '結丹初期' },
  { index: 3, id: 'jiedan', key: 'jiedan', name: '結丹', min: 459, cap: 665, next: 666, nextRealm: '元嬰初期' },
  { index: 4, id: 'yuanying', key: 'yuanying', name: '元嬰', min: 666, cap: 986, next: 987, nextRealm: '化神初期' },
  { index: 5, id: 'huashen', key: 'huashen', name: '化神', min: 987, cap: 1110, next: 1111, nextRealm: '煉虛初期' },
  { index: 6, id: 'lianxu', key: 'lianxu', name: '煉虛', min: 1111, cap: 1368, next: 1369, nextRealm: '合體初期' },
  { index: 7, id: 'heti', key: 'heti', name: '合體', min: 1369, cap: 1687, next: 1688, nextRealm: '大乘初期' },
  { index: 8, id: 'daxing', key: 'daxing', name: '大乘', min: 1688, cap: 2026, next: 2027, nextRealm: '真仙初期（仙界資料片預留）', reservedNext: true },
]);

// 等級 → p.realm 索引（0..8）：單一真相，裝備需求與境界顯示共用。
export function realmIndexOfLevel(level) {
  const L = Math.max(1, Math.round(Number(level) || 1));
  const hit = UNIFIED_REALM_STAGES.find((s) => L >= s.min && L <= s.cap);
  return hit ? hit.index : UNIFIED_REALM_STAGES[UNIFIED_REALM_STAGES.length - 1].index;
}
export function realmStageByIndex(index) {
  const i = Math.max(0, Math.min(UNIFIED_REALM_STAGES.length - 1, Math.round(Number(index) || 0)));
  return UNIFIED_REALM_STAGES[i];
}
export function realmStageOfLevel(level) {
  return realmStageByIndex(realmIndexOfLevel(level));
}

// 現行資料片完整境界階梯：凡人～大乘（9 階；L1–L2026）。
export const MORTAL_REALM = Object.freeze({ id: 'mortal', name: '凡人', min: 1, max: 19, mult: 1.0, suppress: 1.0, stages: ['初期', '中期', '後期', '圓滿'] });
export const LINGJIE_REALMS = Object.freeze([
  MORTAL_REALM,
  { id: 'lianqi', name: '練氣', min: 20, max: 229, mult: 1.0, suppress: 1.0, stages: ['初期', '中期', '後期', '圓滿'] },
  { id: 'zhuji', name: '築基', min: 230, max: 458, mult: 1.0, suppress: 1.0, stages: ['初期', '中期', '後期', '圓滿'] },
  ...FANREN_REALMS,
  ...LINGJIE_REALMS_CONTINUATION,
]);

// 規格書的 9 列境界表（凡人／練氣／築基各自獨立鎖頂，L1–L2026）。
const STAGE_UNLOCKS = {
  mortal: '靈界本土凡人開局；靈氣 3x–5x 加速；覺醒靈根後方可引氣入體',
  lianqi: '風元外城四宗分脈與低階妖林；L229 服築基丹破境',
  zhuji: '天淵城外城、青冥衛與地淵妖巢；渡小雷劫後結丹',
  jiedan: '外城門派外門試煉、低階靈礦與外圍妖林；心魔試煉後元嬰',
  yuanying: '天淵城外圍世家大比、青冥衛預備營；化神天劫後化神',
  huashen: '三大出身匯流點、靈界飛昇台起點與青冥衛初階任務；煉虛丹破境',
  lianxu: '地淵妖巢深層、雷鳴大陸洗靈池與廣寒界殘門；真靈精血或合體丹破境',
  heti: '超十級真靈神獸雷鵬、噬金蟲王／啼魂獸完全體、蠻荒與魔劫前線；大乘天劫後大乘',
  daxing: '飛昇仙界門檻；莫簡離、八大真靈王、魔界三始祖、蟹道人、火須子、魔光與魔王馬良',
};
export const LINGJIE_REALM_STAGES = Object.freeze(
  UNIFIED_REALM_STAGES.map((s) => ({ ...s, max: s.cap, active: true, unlock: STAGE_UNLOCKS[s.id] || '' })),
);

export const ALL_REALMS = Object.freeze([...LINGJIE_REALMS, ...IMMORTAL_REALMS]);
export const REALM_LADDER = ALL_REALMS;

// 靈界資料片（現行）開放到大乘大圓滿；L2027 起仙界資料片保留。
export const ACTIVE_LEVEL_CAP = LINGJIE_LEVEL_CAP;
export function activeLevelCap(levelOrPlane) {
  if (levelOrPlane === 'xianjie' || levelOrPlane === 'immortal') return IMMORTAL_LEVEL_CAP;
  if (typeof levelOrPlane === 'number' && Number.isFinite(levelOrPlane) && levelOrPlane > LINGJIE_LEVEL_CAP) {
    // 仙界資料片未開啟：探望遠期境界資料時仍回傳全宇宙上限，僅作前向規劃。
    return IMMORTAL_LEVEL_CAP;
  }
  return LINGJIE_LEVEL_CAP;
}
export function isImmortalLevel(level) {
  return Number(level) >= 2027;
}
export function isImmortalRealm(id) {
  return IMMORTAL_REALMS.some((r) => r.id === id);
}

// 位面切換（仙界資料片預留）：現行只啟用靈界，仙靈力／仙元石不更動現有計量。
export const PLANES = Object.freeze({
  lingjie: {
    id: 'lingjie', name: '靈界', active: true, min: 1, max: LINGJIE_LEVEL_CAP,
    currency: '靈石', powerUnit: '靈力', expRate: 1, xpSource: '靈氣', desc: '靈界篇現行位面；大乘圓滿 L2026 止。',
  },
  xianjie: {
    id: 'xianjie', name: '仙界', active: false, min: 2027, max: IMMORTAL_LEVEL_CAP,
    currency: '仙元石', powerUnit: '仙靈力', expRate: 10, xpSource: '仙靈氣',
    desc: '後續仙界資料片預留：L2027 真仙至 L4599 道祖；飛昇後切換仙靈力／仙元石，經驗吸收率 ×10。',
  },
});

// 仙界未來九大勢力預留（與靈界 12 派合計 21 勢力）。只做資料，不安裝成現行可拜師門派。
export const IMMORTAL_SECTS = Object.freeze([
  { id: 'xian-tianting', name: '天庭', law: '時間法則', players: 4 },
  { id: 'xian-lunhui', name: '輪迴殿', law: '輪迴法則', players: 4 },
  { id: 'xian-zhenyan', name: '真言門', law: '時間古宗・彌羅老祖', players: 4 },
  { id: 'xian-zhulong', name: '燭龍道', law: '北寒仙域真仙入門', players: 4 },
  { id: 'xian-jiuyuan', name: '九元觀', law: '掌天瓶與玄天仙器', players: 4 },
  { id: 'xian-jinyuan', name: '金源仙宮', law: '金系仙劍', players: 4 },
  { id: 'xian-taisui', name: '太歲仙府', law: '防禦與仙傀', players: 4 },
  { id: 'xian-manhuang', name: '蠻荒仙庭', law: '法則真靈', players: 4 },
  { id: 'xian-hui', name: '灰界／九幽魔宗', law: '空間與煞氣法則', players: 4 },
]);

// 全階梯（v111 加回凡人 L1–L19；練氣 L20–L229、築基 L230–L458，人物等級完全不動）。
export const FANREN_LADDER = [
  { id: 'mortal', name: '凡人', min: 1, max: 19 },
  { id: 'lianqi', name: '練氣', min: 20, max: 229 },
  { id: 'zhuji', name: '築基', min: 230, max: 458 },
  ...FANREN_REALMS,
  ...LINGJIE_REALMS_CONTINUATION,
  ...IMMORTAL_REALMS,
];

export const FANREN_SUBSTAGE_THRESHOLDS = Object.freeze({
  mortal: [1, 6, 11, 16],
  lianqi: [20, 70, 120, 180],
  zhuji: [230, 300, 370, 430],
  jiedan: [459, 500, 560, 620],
  yuanying: [666, 720, 800, 900],
  huashen: [987, 1020, 1060, 1090],
  lianxu: [1111, 1170, 1250, 1320],
  heti: [1369, 1440, 1540, 1620],
  daxing: [1688, 1770, 1880, 1970],
  zhenxian: [2027, 2100, 2200, 2280],
  jinxian: [2345, 2460, 2600, 2700],
  taiyi: [2789, 2950, 3150, 3330],
  daluo: [3456, 3660, 3900, 4130],
  daozu: [4321, 4460, 4520, 4560],
});

export function fanrenRealmOf(level) {
  // 境界查詢涵蓋完整前向階梯（L4599）；遊玩上限另由 activeLevelCap／leveling 控制。
  const L = Math.max(1, Math.min(ABSOLUTE_LEVEL_CAP, Math.round(Number(level) || 1)));
  return FANREN_LADDER.find((r) => L >= r.min && L <= r.max) || FANREN_LADDER[FANREN_LADDER.length - 1];
}

export function fanrenSubStage(level) {
  const L = Math.max(1, Math.min(ABSOLUTE_LEVEL_CAP, Math.round(Number(level) || 1)));
  const realm = fanrenRealmOf(L);
  const th = FANREN_SUBSTAGE_THRESHOLDS[realm.id];
  if (!th) return L <= 19 ? '初期' : L <= 229 ? '中期' : '後期';
  let idx = 0;
  for (let i = 0; i < th.length; i++) if (L >= th[i]) idx = i;
  return ['初期', '中期', '後期', '圓滿'][idx] || '初期';
}

export function fanrenStageOf(level) {
  const realm = fanrenRealmOf(level);
  return `${realm.name}${fanrenSubStage(level)}`;
}

export function fanrenRealmIndex(level) {
  return FANREN_LADDER.findIndex((r) => r.id === fanrenRealmOf(level).id);
}

export function fanrenRealmGap(aLevel, bLevel) {
  return fanrenRealmIndex(aLevel) - fanrenRealmIndex(bLevel);
}

// 續作語意別名：同一個境界表，仙界五階已預留但 active=false。
export const lingjieRealmOf = fanrenRealmOf;
export const lingjieStageOf = fanrenStageOf;
export const immortalRealmOf = (level) => {
  const r = fanrenRealmOf(level);
  return isImmortalRealm(r.id) ? r : null;
};

// 同階相對等級差 clamp(diff, -45, +45)；跨大境界另乘大境界壓制係數。
export function fanrenLevelGap(aLevel, bLevel) {
  const gap = fanrenRealmGap(aLevel, bLevel);
  // 靈界／仙界前向公式：相對等級差 clamp ±50；本傳 L1–L1110 維持舊 ±45。
  const lim = Math.max(Number(aLevel) || 1, Number(bLevel) || 1) >= 1111 ? 50 : 45;
  const raw = Math.max(-lim, Math.min(lim, Math.round(Number(aLevel) - Number(bLevel))));
  if (gap === 0) return raw;
  const higher = gap > 0 ? fanrenRealmOf(aLevel) : fanrenRealmOf(bLevel);
  const base = higher.suppress || 1.2;
  return gap > 0 ? raw + 45 * (base - 1) * 4 : raw - 45 * (base - 1) * 4;
}
