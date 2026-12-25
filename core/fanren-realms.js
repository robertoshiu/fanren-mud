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

// 仙界篇（L2027–L4599）v114 正式開啟：五大仙界境界 active=true。
export const IMMORTAL_REALMS = Object.freeze([
  { id: 'zhenxian', name: '真仙', min: 2027, max: 2344, mult: 5.0, suppress: 3.1, active: true, item: 'immortal/zhenxian', stages: ['初期', '中期', '後期', '圓滿'] },
  { id: 'jinxian', name: '金仙', min: 2345, max: 2788, mult: 6.0, suppress: 3.55, active: true, item: 'immortal/jinxian', stages: ['初期', '中期', '後期', '圓滿'] },
  { id: 'taiyi', name: '太乙', min: 2789, max: 3455, mult: 7.0, suppress: 4.05, active: true, item: 'immortal/taiyi', stages: ['初期', '中期', '後期', '圓滿'] },
  { id: 'daluo', name: '大羅', min: 3456, max: 4320, mult: 8.0, suppress: 4.6, active: true, item: 'immortal/daluo', stages: ['初期', '中期', '後期', '圓滿'] },
  { id: 'daozu', name: '道祖', min: 4321, max: 4599, mult: 10.0, suppress: 5.2, active: true, item: 'immortal/daozu', stages: ['初期', '中期', '後期', '圓滿'] },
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
  { index: 8, id: 'daxing', key: 'daxing', name: '大乘', min: 1688, cap: 2026, next: 2027, nextRealm: '真仙初期' },
]);

// v114 仙界五階階段表（index 9–13）：與凡人～大乘（0–8）連號成 14 階全階梯。
export const IMMORTAL_REALM_STAGES = Object.freeze([
  { index: 9, id: 'zhenxian', key: 'zhenxian', name: '真仙', min: 2027, cap: 2344, next: 2345, nextRealm: '金仙初期', plane: 'xianjie', trial: 'xian/feisheng-leijie', trialLabel: '飛昇雷劫' },
  { index: 10, id: 'jinxian', key: 'jinxian', name: '金仙', min: 2345, cap: 2788, next: 2789, nextRealm: '太乙初期', plane: 'xianjie' },
  { index: 11, id: 'taiyi', key: 'taiyi', name: '太乙', min: 2789, cap: 3455, next: 3456, nextRealm: '大羅初期', plane: 'xianjie', trial: 'common/heart-demon', trialLabel: '三衰劫' },
  { index: 12, id: 'daluo', key: 'daluo', name: '大羅', min: 3456, cap: 4320, next: 4321, nextRealm: '道祖初期', plane: 'xianjie' },
  { index: 13, id: 'daozu', key: 'daozu', name: '道祖', min: 4321, cap: 4599, next: 4600, nextRealm: '超脫大道', plane: 'xianjie', reservedNext: true },
]);
export const ALL_REALM_STAGES = Object.freeze([...UNIFIED_REALM_STAGES, ...IMMORTAL_REALM_STAGES]);

// 等級 → p.realm 索引（0..8）：單一真相，裝備需求與境界顯示共用。
// 等級 → p.realm 索引（0–13）：凡人～大乘 0–8、真仙～道祖 9–13；單一真相，裝備需求與境界顯示共用。
export function realmIndexOfLevel(level) {
  const L = Math.max(1, Math.round(Number(level) || 1));
  const hit = ALL_REALM_STAGES.find((s) => L >= s.min && L <= s.cap);
  return hit ? hit.index : ALL_REALM_STAGES[ALL_REALM_STAGES.length - 1].index;
}
export function realmStageByIndex(index) {
  const i = Math.max(0, Math.min(ALL_REALM_STAGES.length - 1, Math.round(Number(index) || 0)));
  return ALL_REALM_STAGES[i];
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

// v114 仙界全面開啟：靈界～仙界 L1–L4599 皆為現行遊玩上限。
export const ACTIVE_LEVEL_CAP = IMMORTAL_LEVEL_CAP;
export function activeLevelCap(levelOrPlane) {
  if (levelOrPlane === 'lingjie') return LINGJIE_LEVEL_CAP;
  return IMMORTAL_LEVEL_CAP;
}
export function isImmortalLevel(level) {
  return Number(level) >= 2027;
}
export function isImmortalRealm(id) {
  return IMMORTAL_REALMS.some((r) => r.id === id);
}

// 位面切換（v114 啟用）：仙界／靈界雙位面；飛昇後仙元石與仙靈力計量（1 仙元石 = 10,000 靈石）。
export const PLANES = Object.freeze({
  lingjie: {
    id: 'lingjie', name: '靈界', active: true, min: 1, max: LINGJIE_LEVEL_CAP,
    currency: '靈石', powerUnit: '靈力', expRate: 1, xpSource: '靈氣', desc: '靈界篇位面；大乘圓滿 L2026 止，於飛昇仙界接引台渡飛昇雷劫入仙界。',
  },
  xianjie: {
    id: 'xianjie', name: '仙界', active: true, min: 2027, max: IMMORTAL_LEVEL_CAP,
    currency: '仙元石', powerUnit: '仙靈力', expRate: 10, xpSource: '仙靈氣',
    exchange: { xianyuanShi: 10000, unit: '靈石' },
    xianqiaoCap: 1800, xuankongCap: 1800,
    desc: '仙界篇現行開啟：L2027 真仙至 L4599 道祖；飛昇後切換仙靈力／仙元石（1 仙元石＝10,000 靈石），經驗吸收率 ×10；法修開仙竅、體修開玄竅各最高 1,800 處。',
  },
});

// 仙界 17 大門派與勢力（保留既有 9 組 ID：xian-manhuang 對應大荒族並保留為別名；太歲仙府另列時空秘境節點）。
const XIANJIE_SECT_ROWS = [
  ['xian-lengyan', '冷焰宗', '靈寰界・古雲大陸', '星辰玄竅煉體', '冷焰老祖', '真仙初期（L2027）', ['小北斗星元功', '北斗碎星拳']],
  ['xian-zhulong', '燭龍道', '北寒仙域', '時間入門・重水劍陣', '道主百里炎；副道主呼言道人、雲霓、熊山', '真仙中期（L2100）', ['真言化輪經', '重水真輪劍陣']],
  ['xian-cangliu', '蒼流宮', '北寒仙域', '寒冰法則・仙府陣道', '洛青海', '真仙後期（L2200）', ['冥寒玄冰訣', '蒼流困龍陣']],
  ['xian-fuling', '伏凌宗', '北寒仙域', '寒煞劍道・冥寒奪寶', '伏凌老祖', '真仙後期（L2200）', ['伏凌玄煞劍訣', '九幽冰鎖陣']],
  ['xian-shengkui', '聖傀門', '北寒仙域／積鱗空境傀城', '仙傀煉製・傀儡法則', '副門主白奉義、厄膾', '真仙圓滿～金仙後期', ['萬傀御神訣', '千傀合擊陣']],
  ['xian-wuchang', '無常盟', '黑土仙域（跨界暗網）', '暗殺・情報・輪迴外圍', '蛟三、赤融', '取得無常面具即可加入（可兼修）', ['無常匿影步', '九幽索命刺']],
  ['xian-jinyuan', '金源仙宮', '金源仙域', '金系仙劍・仙宮秘術', '東方白', '金仙中期（L2460）', ['金源分光劍訣', '菩薩印']],
  ['xian-xiaoyao', '逍遙宮', '金源仙域・秘谷', '逍遙劍道・庇護清修', '紫靈', '金仙初期＋紫靈好感', ['逍遙流雲劍陣', '紫電心經']],
  ['xian-xuancheng', '積鱗空境・玄城', '積鱗空境', '玄煞煉體・鎮獄古法', '骨千尋', '金仙圓滿（與傀城互斥）', ['玄煞破天爪', '玄城血煞盾']],
  ['xian-shijia', '魔域・石穿空家族', '魔域・聖域', '空間法則・魔皇血脈', '魔主、石穿空、石空解', '金仙圓滿＋石穿空結拜', ['銀罡空間訣', '聖魔裂空斬']],
  ['xian-dahuang', '大荒族（蠻荒仙庭）', '蠻荒界域・八荒山', '真靈法則・血脈覺醒', '白澤、岳冕', '太乙初期（L2789）結盟', ['真靈萬象身', '八荒鎮世吼']],
  ['xian-tianhu', '天狐族', '蠻荒界域・青狐聖城', '幻魅法則・九尾天狐', '柳岐老祖、狐三', '靈寰界助狐三後結盟', ['九尾天狐魅域', '青狐幻神針']],
  ['xian-zhenyan', '真言門（遺脈）', '蠻荒界域・真言遺址', '大時間術・五行五宮', '彌羅老祖（殘靈）、五弟子遺脈', '太乙中期＋真言化輪經大成', ['大五行幻世訣', '時間靈域']],
  ['xian-hui', '灰界三大勢力（九幽／黑河／廣源）', '灰界', '煞氣・空間・灰仙奪舍', '骨皇、幽絡、洗煞天尊', '太乙後期＋攜帶灰界信物', ['九幽陰煞掌', '虛合灰仙身']],
  ['xian-jiuyuan', '九元觀', '中土仙域', '玄天仙器・鎮宗陣法', '公輸久、李元究', '太乙圓滿（敵對／潛入雙路線）', ['九元鎖天陣', '玄天御寶訣']],
  ['xian-lunhui', '輪迴殿', '輪迴秘境', '輪迴法則・反天庭聯盟', '輪迴殿主、武陽、蛟三', '大羅初期＋無常盟核心任務', ['六道輪迴功', '輪迴逆光斬']],
  ['xian-tianting', '天庭', '中土／九重天', '時間至尊法則・斬三屍', '古或今（道祖）、奇摩子', '大羅中期（效忠線或終局敵對線）', ['時間靜止靈域', '天道裁決印']],
];
export const IMMORTAL_SECTS = Object.freeze(XIANJIE_SECT_ROWS.map(([id, name, region, law, leader, join, arts]) => Object.freeze({
  id, name, region, law, leader, join, arts, style: law, players: 4,
  ...(id === 'xian-dahuang' ? { aliases: ['xian-manhuang', '蠻荒仙庭'] } : {}),
})));
// 註：core/fanren-realms.js 原預留 xian-taisui（太歲仙府）保留為北寒仙域時空秘境節點，不計入 17 勢力。
export const XIANJIE_SPECIAL_NODES = Object.freeze([
  { id: 'xian-taisui', name: '太歲仙府', region: '北寒仙域', law: '時空秘境', note: '全勢力可探險之時空秘境節點，位於冥寒仙府外碑林一帶。' },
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
  // v117 位面壓制：若傳入玩家／實體，先依所在位面換算有效等級（人界 L1110／靈界 L2026）。
  if (aLevel && typeof aLevel === 'object') aLevel = effectiveLevelForPlane(aLevel, playerCurrentPlane(aLevel));
  if (bLevel && typeof bLevel === 'object') bLevel = effectiveLevelForPlane(bLevel, playerCurrentPlane(bLevel));
  const gap = fanrenRealmGap(aLevel, bLevel);
  // 靈界／仙界前向公式：相對等級差 clamp ±50；本傳 L1–L1110 維持舊 ±45。
  const lim = Math.max(Number(aLevel) || 1, Number(bLevel) || 1) >= 1111 ? 50 : 45;
  const raw = Math.max(-lim, Math.min(lim, Math.round(Number(aLevel) - Number(bLevel))));
  if (gap === 0) return raw;
  const higher = gap > 0 ? fanrenRealmOf(aLevel) : fanrenRealmOf(bLevel);
  const base = higher.suppress || 1.2;
  return gap > 0 ? raw + 45 * (base - 1) * 4 : raw - 45 * (base - 1) * 4;
}

// ── v117 三界逆向回溯與位面功力壓制（靈界⇄人界／仙界⇄靈界） ──────────────
export const PLANE_LEVEL_CAPS = Object.freeze({
  renjie: FANREN_LEVEL_CAP,
  lingjie: LINGJIE_LEVEL_CAP,
  xianjie: IMMORTAL_LEVEL_CAP,
});
export const PLANE_SUPPRESSION_LABELS = Object.freeze({
  renjie: '化神巔峰 L1110',
  lingjie: '大乘巔峰 L2026',
  xianjie: '道祖巔峰 L4599',
});

export function normalizePlane(target) {
  const raw = String(target || '').trim().toLowerCase();
  if (!raw) return null;
  if (/^(renjie|ren|human|凡界|人界|人界篇)$/.test(raw)) return 'renjie';
  if (/^(lingjie|ling|spirit|靈界|灵界|靈界篇)$/.test(raw)) return 'lingjie';
  if (/^(xianjie|xian|immortal|仙界|仙界篇)$/.test(raw)) return 'xianjie';
  return null;
}

export function planeOfRoom(roomOrZone) {
  const id = typeof roomOrZone === 'string'
    ? roomOrZone
    : (roomOrZone?.zone || roomOrZone?.id || '');
  const s = String(id || '');
  if (s.startsWith('w-xianjie')) return 'xianjie';
  if (s.startsWith('w-lingjie')) return 'lingjie';
  if (s.startsWith('w-renjie') || s.startsWith('w-fanren-human')) return 'renjie';
  return null;
}

// 真實等級（玩家以 leveling.levelOf 為準；NPC／proto 用 level）
export function trueLevelOfPlayer(player) {
  if (typeof player === 'number') return Math.max(1, Math.round(Number(player) || 1));
  const viaLeveling = Number(player?.world?.d?.leveling?.levelOf?.(player));
  if (Number.isFinite(viaLeveling) && viaLeveling > 0) return Math.round(viaLeveling);
  const lv = Number(player?.level);
  return Number.isFinite(lv) && lv > 0 ? Math.round(lv) : 1;
}

// 指定目標位面時的有效等級：人界封頂化神巔峰 L1110、靈界封頂大乘巔峰 L2026、仙界 L4599。
export function effectiveLevelForPlane(player, targetPlane = 'renjie') {
  const real = trueLevelOfPlayer(player);
  const plane = normalizePlane(targetPlane) || targetPlane;
  const cap = PLANE_LEVEL_CAPS[plane] || IMMORTAL_LEVEL_CAP;
  return Math.max(1, Math.min(cap, real));
}

// 玩家當前所在位面（以所在房間 zone 為準；不在已知位面房時以真實等級推斷）。
export function playerCurrentPlane(player) {
  const room = typeof player?.room === 'function' ? player.room() : null;
  const p = planeOfRoom(room?.zone || room?.id || '');
  if (p) return p;
  const L = trueLevelOfPlayer(player);
  return L >= 2027 ? 'xianjie' : L > FANREN_LEVEL_CAP ? 'lingjie' : 'renjie';
}

export function planeSuppressionFor(player, targetPlaneOrRoom = null) {
  const realLevel = trueLevelOfPlayer(player);
  let plane = normalizePlane(targetPlaneOrRoom) || planeOfRoom(targetPlaneOrRoom);
  if (!plane) plane = playerCurrentPlane(player);
  const effectiveLevel = effectiveLevelForPlane(player, plane);
  const cap = PLANE_LEVEL_CAPS[plane] || IMMORTAL_LEVEL_CAP;
  const suppressed = realLevel > effectiveLevel;
  const label = PLANE_SUPPRESSION_LABELS[plane] || `L${cap}`;
  return {
    plane, realLevel, effectiveLevel, cap, suppressed, label,
    tag: suppressed ? `【位面壓制：${label}】` : '',
  };
}

export function planeSuppressionTag(player, targetPlaneOrRoom = null) {
  return planeSuppressionFor(player, targetPlaneOrRoom).tag;
}
