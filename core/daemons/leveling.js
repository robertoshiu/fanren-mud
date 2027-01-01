// 等級進度 daemon（v99）：越級平均數跳級＋大境界瓶頸鎖頂＋百分比推進＋破境緩衝＋小幅越級經驗倍率。
// 所有玩家都參與等級進度；p.level 未明設（舊存檔 null）時以技能上限估算，首次跳級再落地並同步補足經驗。
import { swallow } from '../optional.js';
import { REALMS, UNIFIED_REALM_STAGES, realmIndexOfLevel, realmStageByIndex, realmStageOfLevel } from '../realms.js';
import { planeSuppressionFor } from '../fanren-realms.js';
export const REALM_CAPS = Object.freeze([
  { key: 'lianqi_zhuji', name: '練氣～築基', min: 1, cap: 458, next: 459, nextRealm: '結丹初期' },
  { key: 'jiedan', name: '結丹', min: 459, cap: 665, next: 666, nextRealm: '元嬰初期' },
  { key: 'yuanying', name: '元嬰', min: 666, cap: 986, next: 987, nextRealm: '化神初期' },
  { key: 'huashen', name: '化神', min: 987, cap: 1110, next: 1111, nextRealm: '煉虛初期' },
  { key: 'lianxu', name: '煉虛', min: 1111, cap: 1368, next: 1369, nextRealm: '合體初期' },
  { key: 'heti', name: '合體', min: 1369, cap: 1687, next: 1688, nextRealm: '大乘初期' },
  { key: 'daxing', name: '大乘', min: 1688, cap: 4599, next: 4600, nextRealm: '飛昇' },
]);
export const REALM_BRACKETS = REALM_CAPS;

// 《靈界篇》現行大境界鎖頂（L2026 大乘大圓滿止）；舊 EXPORT REALM_CAPS 保留人界／舊版語意。
// v111 靈界統一 9 階鎖頂（凡人～大乘；p.realm 0–8 與等級區間嚴格 1 對 1）。
export const LINGJIE_REALM_CAPS = Object.freeze(UNIFIED_REALM_STAGES.map((s) => Object.freeze({
  key: s.id, name: s.name, min: s.min, cap: s.cap, next: s.next, nextRealm: s.nextRealm,
  index: s.index, plane: 'lingjie', active: true,
  ...(s.reservedNext ? { reservedNext: true } : {}),
})));
export const LINGJIE_ACTIVE_CAPS = LINGJIE_REALM_CAPS;
// 仙界五階（L2027–L4599）v114 正式開啟：active=true，index 9–13。
export const IMMORTAL_REALM_CAPS = Object.freeze([
  { key: 'zhenxian', name: '真仙', min: 2027, cap: 2344, next: 2345, nextRealm: '金仙初期', plane: 'xianjie', active: true, index: 9 },
  { key: 'jinxian', name: '金仙', min: 2345, cap: 2788, next: 2789, nextRealm: '太乙初期', plane: 'xianjie', active: true, index: 10 },
  { key: 'taiyi', name: '太乙', min: 2789, cap: 3455, next: 3456, nextRealm: '大羅初期', plane: 'xianjie', active: true, index: 11 },
  { key: 'daluo', name: '大羅', min: 3456, cap: 4320, next: 4321, nextRealm: '道祖初期', plane: 'xianjie', active: true, index: 12 },
  { key: 'daozu', name: '道祖', min: 4321, cap: 4599, next: 4600, nextRealm: '超脫大道', plane: 'xianjie', active: true, index: 13 },
]);
export const REALM_CAPS_FULL = Object.freeze([...LINGJIE_REALM_CAPS, ...IMMORTAL_REALM_CAPS]);

export const MAX_LEAPFROG = 60;
// G-03（純靈界）：單次越級頓悟最多 9 級。
export const PURE_MAX_LEAPFROG = 9;
// G-03：同級擊殺幾隻升一級（依自身境界）；整體快慢用 CULTIVATION_RATE 調整，不逐境界改表。
export const KILLS_PER_LEVEL = Object.freeze({
  mortal: 1, lianqi: 1.5, zhuji: 2, jiedan: 2.5, yuanying: 2.5, huashen: 3, lianxu: 3, heti: 3,
  daxing: 3.5, zhenxian: 3.5, jinxian: 3.5, taiyi: 4, daluo: 4, daozu: 5,
});
export const CULTIVATION_RATE = 1;

// 一次擊殺的修為百分比：低 10 級以上 0；低 5–9 級 30%；±4 級 100%；高 5–9 級 130%；高 10 級以上交給越級頓悟。
export function killCultivation(playerLevel, enemy, share = 1) {
  const L = Math.max(1, Math.round(Number(playerLevel) || 1));
  const diff = Math.round(Number(enemy?.level) || 0) - L;
  const factor = diff <= -10 ? 0 : diff <= -5 ? 0.3 : diff <= 4 ? 1 : diff <= 9 ? 1.3 : 0;
  if (!factor || !(share > 0)) return 0;
  const rank = enemy?.rank === 'boss' ? 5 : enemy?.rank === 'elite' ? 2 : 1;
  const summoned = enemy?.summoned ? 0.3 : 1;
  const need = KILLS_PER_LEVEL[realmStageOfLevel(L).id] || 3;
  return (100 / need) * factor * rank * summoned * Math.min(1, share) * CULTIVATION_RATE;
}
export const MIN_LEAPFROG_DIFF = 10;
export const MIN_DAMAGE_SHARE = 0.30;
export const LEAPFROG_RATE = 0.30;
export const LEAPFROG_SKILL_RATE = 0.5;

// D-03：越級規則的說明文字一律由常數產生。
export function leapfrogRuleText(pure) {
  return `單挑高出 ≥${MIN_LEAPFROG_DIFF} 級且傷害占比 ≥${Math.round(MIN_DAMAGE_SHARE * 100)}% 可跳級（跳 ⌊等級差 × ${LEAPFROG_RATE}⌋ 級，單次最多 ${pure ? PURE_MAX_LEAPFROG : MAX_LEAPFROG} 級；基本與特殊功法歷練增幅 ×${LEAPFROG_SKILL_RATE}）`;
}
export const BREAKTHROUGH_BUFFER = 5;
export const BREAKTHROUGH_BONUS_MAX = 35;

// 讓 p.exp 對應到的「技能上限」至少達到 target 級（與 skills.cap 的公式互為反函數）。
// 可傳 expForCap(目標等級, 玩家) 或 expForCap(玩家, 目標等級)；未給玩家時用凡人／悟性 20 的基準曲線。
export function expForCap(a, b) {
  let p = null;
  let target;
  if (a && typeof a === 'object') {
    p = a;
    target = Number(b);
  } else {
    target = Number(a);
    p = b && typeof b === 'object' ? b : null;
  }
  if (!Number.isFinite(target)) return 0;
  target = Math.max(1, Math.ceil(target));
  const int = p ? (typeof p.attr === 'function' ? Number(p.attr('int')) : Number(p.attrs?.int)) : 20;
  const wx = 1 + ((Number.isFinite(int) ? int : 20) - 20) * 0.01;
  const mult = Number(REALMS[p?.realm || 0]?.mult) || 1;
  const raw = target / Math.max(0.01, wx * mult);
  const exp = Math.ceil((raw ** 3 - 1000) / 10 - 1e-9);
  return Math.max(0, exp);
}

export function expForLevel(player, targetLevel) {
  return expForCap(targetLevel, player);
}

// 劇情里程碑只用於舊伺服器版的劇情線；單機版沒有這些劇情（主線獎勵直接給等級，見 G-07）。
export const MILESTONES = Object.freeze({
  'w-fanren-xutian': 0.20,
  'w-fanren-yuanci': 0.25,
  'w-fanren-hulaoguai': 0.30,
});

// 丹藥推進：同時接受 item id、去 zone 前綴 id 與中文名；結金丹／降塵丹／化神丹（補天丹視為化神級）。
export const PILL_PROGRESS = Object.freeze({
  'zhuji-dan': 0.15, 'w-fanren-human/zhuji-dan': 0.15, '結金丹': 0.15, '築基丹': 0.15,
  'jiangchen-dan': 0.20, 'w-fanren-human/jiangchen-dan': 0.20, '降塵丹': 0.20,
  'huashen-dan': 0.25, 'w-fanren-human/huashen-dan': 0.25, '化神丹': 0.25,
  'butian-dan': 0.25, 'w-fanren-human/butian-dan': 0.25, '補天丹': 0.25,
});

// G-05（純靈界）：修為丹只在對應境界有效；pct＝單顆推進境界跨度比例。
export const PILL_RULES = Object.freeze({
  'zhuji-dan': Object.freeze({ name: '築基丹', realm: 'lianqi', pct: 0.05 }),
  'jindan-pill': Object.freeze({ name: '凝金丹', realm: 'zhuji', pct: 0.05 }),
  'jiangchen-dan': Object.freeze({ name: '降塵丹', realm: 'jiedan', pct: 0.05 }),
  'yuanying-dan': Object.freeze({ name: '降塵丹', realm: 'jiedan', pct: 0.05 }),
  'huashen-dan': Object.freeze({ name: '化神丹', realm: 'yuanying', pct: 0.05 }),
  'butian-dan': Object.freeze({ name: '補天丹', realm: 'yuanying', pct: 0.05 }),
});

export const PILLS_PER_REALM = 3;

export function pillRuleFor(itemIdOrName) {
  const raw = String(itemIdOrName ?? '').trim();
  if (!raw) return null;
  return PILL_RULES[raw.split('/').pop()] || Object.values(PILL_RULES).find((r) => raw.includes(r.name)) || null;
}

export function getRealmInfo(level) {
  const L = Number(level);
  const n = Number.isFinite(L) ? Math.max(1, Math.round(L)) : 1;
  return REALM_CAPS.find((r) => n >= r.min && n <= r.cap) || (n < 1 ? REALM_CAPS[0] : REALM_CAPS[REALM_CAPS.length - 1]);
}

// 靈界續作完整表（含仙界預留）；現行遊玩 L2026 止。
export function getFullRealmInfo(level) {
  const L = Number(level);
  const n = Number.isFinite(L) ? Math.max(1, Math.round(L)) : 1;
  return REALM_CAPS_FULL.find((r) => n >= r.min && n <= r.cap) || (n < 1 ? REALM_CAPS_FULL[0] : REALM_CAPS_FULL[REALM_CAPS_FULL.length - 1]);
}
export const getLingjieRealmInfo = getFullRealmInfo;
export const getLingJieRealmInfo = getFullRealmInfo;

export function getRealmKey(level) {
  return getRealmInfo(level).key;
}

export function getCurrentRealmCap(level) {
  return getRealmInfo(level).cap;
}

export function clamp01(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(1, v));
}

export function _gapLevel(x) {
  if (typeof x === 'number') return Number.isFinite(x) ? x : 0;
  const own = Number(x?.level);
  if (Number.isFinite(own)) return own;
  const proto = Number(x?.proto?.level);
  if (Number.isFinite(proto)) return proto;
  return 0;
}

// 小幅越級倍率：3→1.5、6→2.0、9→2.5；其餘（含 <3 或 >=10）1。
export function smallGapMultiplier(playerOrLevel, enemyOrLevel) {
  const p = _gapLevel(playerOrLevel);
  const e = _gapLevel(enemyOrLevel);
  const diff = e - p;
  if (diff >= 3 && diff <= 9) return 1.5 + (diff - 3) / 6;
  return 1;
}

const NOVICE_HP_LEVEL = 20; // 氣血保底適用到凡人境界的鎖頂

export default {
  REALM_CAPS,
  REALM_BRACKETS,
  LINGJIE_REALM_CAPS,
  LINGJIE_ACTIVE_CAPS,
  IMMORTAL_REALM_CAPS,
  REALM_CAPS_FULL,
  MAX_LEAPFROG,
  MIN_LEAPFROG_DIFF,
  MIN_DAMAGE_SHARE,
  LEAPFROG_SKILL_RATE,
  BREAKTHROUGH_BUFFER,
  BREAKTHROUGH_BONUS_MAX,
  MILESTONES,
  PILL_PROGRESS,
  getRealmInfo,
  getLingjieRealmInfo,
  getFullRealmInfo,
  getRealmKey,
  getCurrentRealmCap,
  smallGapMultiplier,
  expForCap,
  expForLevel,

  init(world) {
    this.world = world;
  },

  // 惰性初始化：不設定 p.level（預設 null），保持舊玩家／舊測試行為。
  ensure(p) {
    if (!p || typeof p !== 'object') return p;
    if (!p.leapfrogClaimed || typeof p.leapfrogClaimed !== 'object' || Array.isArray(p.leapfrogClaimed)) p.leapfrogClaimed = {};
    for (const k of Object.keys(p.leapfrogClaimed)) if (!Array.isArray(p.leapfrogClaimed[k])) p.leapfrogClaimed[k] = [];
    if (!Number.isFinite(Number(p.breakthroughBonus))) p.breakthroughBonus = 0;
    p.breakthroughBonus = Math.max(0, Math.min(BREAKTHROUGH_BONUS_MAX, Math.round(Number(p.breakthroughBonus) || 0)));
    return p;
  },

  // 靈界續作玩家（開局、匯入或站在靈界房間）使用完整鎖頂表；舊玩家／舊測試維持舊表。
  realmModeOf(p) {
    if (!p) return 'legacy';
    if (p.realmMode === 'lingjie' || p.realmMode === 'fanren-mud') return 'lingjie';
    if (p.fanren?.lingjie?.active) return 'lingjie';
    const zone = typeof p.room === 'function' ? p.room()?.zone : p.roomZone;
    if (typeof zone === 'string' && zone.startsWith('w-lingjie')) return 'lingjie';
    return 'legacy';
  },

  isLingjiePlayer(p) {
    return this.realmModeOf(p) === 'lingjie';
  },

  realmInfoFor(p, level = this.levelOf(p)) {
    return this.isLingjiePlayer(p) ? getFullRealmInfo(level) : getRealmInfo(level);
  },

  currentCapFor(p, level = this.levelOf(p)) {
    return this.realmInfoFor(p, level).cap;
  },

  // v111 單一真相：靈界玩家的 p.realm（0–8）永遠由 p.level 推得；舊存檔登入自動校準。
  _syncRealmFromLevel(p) {
    if (!p || !this.isLingjiePlayer(p)) return p?.realm;
    const lv = Number(p.level);
    if (!Number.isFinite(lv)) return p.realm;
    const idx = realmIndexOfLevel(lv);
    if (p.realm !== idx) p.realm = idx;
    return idx;
  },

  calibrateRealm(p) {
    if (!p) return 0;
    if (this.isLingjiePlayer(p)) return this._syncRealmFromLevel(p);
    return Number(p.realm) || 0;
  },

  // 裝備需求與境界顯示共用的同一判定：靈界玩家依等級推得境界索引，其餘沿用 p.realm。
  playerRealmIndex(p) {
    if (!p) return 0;
    if (this.isLingjiePlayer(p)) return realmIndexOfLevel(this.levelOf(p));
    return Math.max(0, Math.round(Number(p.realm) || 0));
  },

  stageOfRealm(p) {
    return realmStageByIndex(this.playerRealmIndex(p));
  },

  isActive(p) {
    // 預設 Player 的 p.level 仍可為 null（等待第一次越級或兼容舊存檔），但不再被當成「未啟用」。
    return !!p && ((typeof p.level === 'number' && Number.isFinite(p.level)) || p.isPlayer === true);
  },

  // U-07：畫面上一律顯示主等級；NPC 用自身等級，power 只供內部計算。
  shownLevel(x) {
    if (!x) return 1;
    if (x.isPlayer) return this.levelOf(x);
    const own = Number(x.level);
    return Number.isFinite(own) && own > 0 ? Math.round(own) : Math.max(1, Number(this.world?.d?.skills?.power?.(x)) || 1);
  },

  levelOf(p) {
    if (!p) return 1;
    // 單機版：主等級就是 p.level，不讓武功戰力另起一套數字。
    if (this.world?.pureLingjie && p.isPlayer && typeof p.level === 'number' && Number.isFinite(p.level) && p.level > 0) return Math.round(p.level);
    const S = this.world?.d?.skills;
    // 單一等級口徑（v101）：p.level、實戰武功 power 與法修軌取較高者，score／公告／跳級／HUD 全部共用。
    const power = S?.power && typeof p.weapon === 'function' ? Number(S.power(p)) : NaN;
    const fanrenLv = Number(p.fanren?.level);
    const hasPower = Number.isFinite(power) && power > 0 ? Math.round(power) : 0;
    const hasFanren = Number.isFinite(fanrenLv) && fanrenLv > 0 ? Math.round(fanrenLv) : 0;
    const stored = typeof p.level === 'number' && Number.isFinite(p.level) ? Math.round(p.level) : 0;
    // 靈界篇 p.level 是法體主等級的權威（fanren.setLevel／body.syncMain 會同步武功）；不讓殘留武功反蓋回低等測試設定。
    if (p.fanren?.lingjie?.active && stored > 0) return Math.max(1, stored);
    const high = Math.max(stored, hasPower, hasFanren);
    if (this.isActive(p) && high > 0) return high;
    if (high > 0) return high;
    const cap = Number(S?.cap?.(p));
    if (Number.isFinite(cap) && cap > 0) return Math.max(1, Math.floor(cap));
    const expLevel = Math.floor(Math.cbrt((Number(p.exp) || 0) * 10 + 1000));
    return Number.isFinite(expLevel) && expLevel > 0 ? expLevel : 1;
  },

  // 實戰越級口徑與 levelOf 完全對齊，確保 score、全服公告、realm 與越級跳級採同一基準。
  combatLevelOf(p) {
    return this.levelOf(p);
  },

  // 把 p.exp 補到目前 p.level 所需的技能上限經驗下限（只升不降，避免蓋掉既有的更高經驗）。
  syncExpFloor(p) {
    if (!p || !Number.isFinite(Number(p.level))) return Number(p?.exp) || 0;
    const floor = expForCap(Number(p.level), p);
    p.exp = Math.max(Number(p.exp) || 0, floor);
    return p.exp;
  },

  // 跳級／推進後同步補齊 p.exp，讓武功技能上限與顯示等級和 p.level 一致。
  syncExpToLevel(p, targetLevel) {
    if (!p || !Number.isFinite(Number(targetLevel))) return 0;
    const need = expForCap(Math.max(1, Math.round(Number(targetLevel))), p);
    const before = Number(p.exp) || 0;
    if (need > before) { p.exp = need; return need - before; }
    return 0;
  },

  // 跳級／推進後同步拉升武功（雨露均霑兩階段）：
  // 階段 0：所有已學基本功＋所有已學特殊功合併同一分配池，每次挑目前等級最低者 +1（特殊功升級同步主激發技能），
  //         直到有限配額（jump 起、最多 4×jump 或 技能數×jump）或 S.power 達到 goal。
  // 階段 1：若戰力仍不足，核心四類基本功（內功／輕功／招架／主攻）與各類已激發主力特殊功合併，
  //         依最低等優先輪流補到 goal（必要時再放開至 cap），直到 S.power(p) >= goal。
  // v159：傳入 opts.scale（如跳級機制 LEAPFROG_SKILL_RATE = 0.5）時，戰力目標差與雨露配額依比例縮減；
  //       小數餘數折算進核心與池內武功的 p.pts（鎖於 need - 1 確保戰力精確符合減半目標）。
  syncSkillsToPower(p, targetLevel, jumpHint = null, opts = {}) {
    const S = this.world?.d?.skills;
    if (!p?.isPlayer || typeof p.weapon !== 'function' || !S?.power || !S?.cap || !S?.list) return [];
    const cap = Number(S.cap(p, { byExp: true })) || 1;
    const beforePower = S.power(p);
    const fullGoal = Math.min(Math.round(Number(targetLevel) || 1), cap);
    if (beforePower >= fullGoal) return [];

    const rawScale = opts?.scale !== undefined ? Number(opts.scale) : 1;
    const scale = Number.isFinite(rawScale) ? Math.max(0, Math.min(1, rawScale)) : 1;
    if (scale <= 0) return [];

    const rawDelta = fullGoal - beforePower;
    const exactScaled = rawDelta * scale;
    const scaledDelta = scale < 1 ? Math.floor(exactScaled) : rawDelta;
    const frac = scale < 1 ? (exactScaled - scaledDelta) : 0;
    const goal = beforePower + scaledDelta;

    p.skills = p.skills || {};
    p.enabled = p.enabled || {};
    const cats = [...new Set(['force', 'dodge', 'parry', S.attackCat(p)])];
    const raised = new Set();

    const pickLowest = (list, limit) => {
      let pick = null;
      let minLv = Infinity;
      for (const entry of list) {
        const cur = p.skills[entry.skill] || 0;
        if (cur >= limit) continue;
        if (cur < minLv) {
          minLv = cur;
          pick = entry;
        }
      }
      return pick;
    };

    // 階段 0（雨露均霑）：所有已學基本功＋所有已學特殊功，最低等優先輪流 +1，直到有限配額或到達 goal。
    const allPool = Object.keys(p.skills)
      .filter((sk) => (p.skills[sk] || 0) > 0 && S.def?.(sk))
      .map((sk) => ({ skill: sk, isSpecial: S.def?.(sk)?.type !== 'basic' }));
    const baseJump = Math.max(1, Math.round(Number(jumpHint) || rawDelta));
    // 讓每門已學技能平均分到點數，但總量受 jump 與技能數控制；到達 goal 即提前停止。
    const fullSpreadQuota = Math.max(baseJump, Math.min(allPool.length * baseJump, baseJump * 4));
    const spreadQuota = scale < 1 ? Math.floor(fullSpreadQuota * scale) : fullSpreadQuota;
    for (let i = 0; i < spreadQuota && scaledDelta > 0 && S.power(p) < goal; i++) {
      const pick = pickLowest(allPool, goal);
      if (!pick) break;
      p.skills[pick.skill] = (p.skills[pick.skill] || 0) + 1;
      raised.add(pick.skill);
      if (pick.isSpecial) {
        for (const c of S.enabledAs?.(p, pick.skill) || []) S.syncPrimary?.(p, c);
      }
    }

    // 核心四類：只包含真正決定 skills.power 的基本功＋每類已激發的主力特殊功（最多 4 門）
    const coreBasicPool = cats.map((cat) => ({ skill: cat, isSpecial: false }));
    const coreSpecialPool = [];
    const seenSpecial = new Set();
    for (const cat of cats) {
      const specials = S.list(p, cat);
      if (!specials.length) continue;
      const top = specials.reduce((a, b) => ((p.skills[b] || 0) >= (p.skills[a] || 0) ? b : a));
      if (!seenSpecial.has(top)) {
        seenSpecial.add(top);
        coreSpecialPool.push({ skill: top, isSpecial: true });
      }
    }

    // 階段 1（保底戰力）：若雨露均霑後 S.power(p) 仍未達 goal，再補核心四類（基本功與已激發主力特殊功）到 goal，必要時才放開到 cap
    const corePool = [...coreBasicPool, ...coreSpecialPool];
    let guard = 0;
    const maxSteps = Math.max(2000, corePool.length * (cap + 1));
    while (scaledDelta > 0 && S.power(p) < goal && guard++ < maxSteps) {
      const pick = pickLowest(corePool, goal) || pickLowest(corePool, cap);
      if (!pick) break;
      p.skills[pick.skill] = (p.skills[pick.skill] || 0) + 1;
      raised.add(pick.skill);
      if (pick.isSpecial) {
        for (const c of S.enabledAs?.(p, pick.skill) || []) S.syncPrimary?.(p, c);
      }
    }

    // v159：減半後的餘數經驗點數寫入 p.pts（鎖於 need - 1，不溢位升級，確保戰力與餘數點數精準一致）。
    if (scale < 1 && frac > 0 && S.need) {
      p.pts = p.pts && typeof p.pts === 'object' ? p.pts : {};
      const ptsTargets = [...corePool];
      const seenPts = new Set(ptsTargets.map((e) => e.skill));
      if (scaledDelta === 0) {
        const extraLimit = Math.max(1, spreadQuota);
        const sortedAll = [...allPool].sort((a, b) => (p.skills[a.skill] || 0) - (p.skills[b.skill] || 0));
        for (const entry of sortedAll.slice(0, extraLimit)) {
          if (!seenPts.has(entry.skill)) { ptsTargets.push(entry); seenPts.add(entry.skill); }
        }
      }
      for (const entry of ptsTargets) {
        const cur = p.skills[entry.skill] || 0;
        if (cur >= cap) continue;
        const need = S.need(cur);
        if (!Number.isFinite(need) || need <= 1) continue;
        const addPts = Math.max(1, Math.floor(need * frac));
        p.pts[entry.skill] = Math.min(need - 1, (Number(p.pts[entry.skill]) || 0) + addPts);
        raised.add(entry.skill);
      }
    }
    return [...raised];
  },

  // v106：主等級推進後同步拉高丹田基礎上限與氣血／精神／內力差額。
  // maxNeiliBase 保底 level × 10（對齊 NPC 的丹田基準），仍留空間給打坐把內力練到 forceCap 以上。
  syncVitalsToLevel(p, level, prevMax = null) {
    if (!p?.isPlayer) return;
    const L = Math.max(1, Math.round(Number(level) || 1));
    const neiliFloor = L * 10;
    if ((p.maxNeiliBase || 0) < neiliFloor) p.maxNeiliBase = neiliFloor;
    const afterHp = p.maxHp;
    const afterJing = p.maxJing;
    const afterNeili = p.maxNeili;
    if (prevMax) {
      if (afterHp > prevMax.hp) p.hp = Math.min(afterHp, p.hp + (afterHp - prevMax.hp));
      if (afterJing > prevMax.jing) p.jing = Math.min(afterJing, p.jing + (afterJing - prevMax.jing));
      if (afterNeili > prevMax.neili) p.neili = Math.min(afterNeili, p.neili + (afterNeili - prevMax.neili));
    } else {
      p.hp = Math.min(afterHp, Math.max(p.hp, afterHp));
      p.jing = Math.min(afterJing, Math.max(p.jing, afterJing));
      p.neili = Math.min(afterNeili, Math.max(p.neili, afterNeili));
    }
    try {
      if (p.fanren?.slots?.some(Boolean)) {
        this.world?.d?.fanren?.ensure?.(p);
        this.world?.d?.fanren?.syncPuppetEntities?.(p);
      }
      if (p.partner?.roster && Object.keys(p.partner.roster).length) {
        this.world?.d?.partner?.sync?.(p);
        this.world?.d?.partner?.syncEntities?.(p);
      }
      this.world?.d?.renjie?.checkQuhunPrompt?.(p);
    } catch (err) { swallow('leveling.syncVitalsToLevel', err); /* 選配 */ }
  },

  // 新手氣血保底：20 級以內升級時，記住升級前的氣血上限（不含裝備），直到正常成長追上為止。
  // 體修等級落後會失去最多 25% 的法體共鳴，新手一升級反而變弱。
  noviceHp(p) {
    if (!this.world?.pureLingjie || !p?.isPlayer) return null;
    return { level: this.levelOf(p), hp: p.level > 1 ? Math.max(p.hpFloor || 0, p.hpBody()) : p.hpBody() };
  },
  keepNoviceHp(p, before) {
    if (!before) return;
    const floor = p.level <= NOVICE_HP_LEVEL ? before.hp : p.hpFloor || 0;
    p.hpFloor = p.level > before.level && floor > p.hpBody() ? Math.round(floor) : 0;
  },

  _setLevel(p, level, opts = {}) {
    const novice = this.noviceHp(p);
    const prevMax = p?.isPlayer ? { hp: p.maxHp, jing: p.maxJing, neili: p.maxNeili } : null;
    p.level = Math.max(1, Math.round(Number(level) || 1));
    this._syncRealmFromLevel(p);
    this.syncExpToLevel(p, p.level);
    this.syncSkillsToPower(p, p.level, opts.jumpHint ?? null, opts.skillScale !== undefined ? { scale: opts.skillScale } : {});
    if (opts.skillScale === undefined && (Number(p.leapfrogSyncedLevel) || 0) < p.level) p.leapfrogSyncedLevel = 0;
    if (!opts.fromBody) {
      try { this.world?.d?.body?.recordFaLevel?.(p, p.level); } catch (err) { swallow('leveling._setLevel', err); /* 選配 */ }
    }
    this.keepNoviceHp(p, novice);
    this.syncVitalsToLevel(p, p.level, prevMax);
    return p.level;
  },

  setLevel(p, n) {
    const v = Number(n);
    if (!p || !Number.isFinite(v)) return null;
    this.ensure(p);
    return this._setLevel(p, v);
  },

  _gapLevel(x) {
    if (typeof x === 'number') return x;
    if (x?.isPlayer) return this.levelOf(x);
    if (typeof x?.level === 'number' && Number.isFinite(x.level)) return x.level;
    const own = Number(x?.level);
    if (Number.isFinite(own)) return own;
    if (x?.isPlayer) return this.levelOf(x);
    const proto = Number(x?.proto?.level);
    return Number.isFinite(proto) ? proto : 0;
  },

  smallGapMultiplier(playerOrLevel, enemyOrLevel) {
    return smallGapMultiplier(this._gapLevel(playerOrLevel), this._gapLevel(enemyOrLevel));
  },

  _tell(p, text) {
    p?.tell?.(`${text}\n`);
  },

  _addBreakthroughBonus(p, overflow) {
    const add = Math.max(0, Math.round(Number(overflow) || 0)) * 2;
    p.breakthroughBonus = Math.min(BREAKTHROUGH_BONUS_MAX, Math.max(0, Number(p.breakthroughBonus) || 0) + add);
    return p.breakthroughBonus;
  },

  // 戰鬥／直接擊殺後結算：小幅越級經驗（非 combat 時）＋越級平均數跳級（diff>=10、傷害占比>=0.30）。
  onEnemyDefeated(player, enemy, damageShare = 1, opts = {}) {
    const p = player;
    if (!p) return { leaped: false, rawJump: 0, regularExp: 0, multiplier: 1 };
    if (damageShare && typeof damageShare === 'object') {
      opts = damageShare;
      damageShare = opts.share ?? 1;
    }
    this.ensure(p);
    // v117 位面壓制：壓制期間下界擊殺不發放跨階經驗、不觸發越級跳級（任務／掉落／靈寵成長仍照常）。
    try {
      const ps = planeSuppressionFor(p);
      if (ps?.suppressed) {
        return {
          leaped: false, rawJump: 0, regularExp: 0, multiplier: 1, target: this.levelOf(p),
          capped: false, overflow: 0, realmKey: this.realmInfoFor(p, this.levelOf(p)).key,
          reason: 'plane_suppressed', planeSuppressed: true, plane: ps.plane, effectiveLevel: ps.effectiveLevel,
        };
      }
    } catch (err) { swallow('leveling.onEnemyDefeated', err); /* 選配 */ }
    try { this.world?.d?.guide?.checkHints?.(p); } catch (err) { swallow('leveling.onEnemyDefeated', err); /* 提示為選配 */ }
    const playerLevel = Number.isFinite(Number(opts.playerLevel))
      ? Math.max(1, Math.round(Number(opts.playerLevel)))
      : this.combatLevelOf(p);
    const storedLevel = p.level !== null && p.level !== undefined && Number.isFinite(Number(p.level))
      ? Math.max(1, Math.round(Number(p.level))) : playerLevel;
    const curLevel = storedLevel;
    const enemyLevel = Math.max(0, Math.round(Number(enemy?.level ?? enemy?.proto?.level ?? opts.enemyLevel ?? 0)));
    const diff = enemyLevel - playerLevel;
    const rawShare = opts.share !== undefined ? opts.share : damageShare;
    const share = rawShare === undefined || rawShare === null ? 1 : clamp01(rawShare);
    const multiplier = smallGapMultiplier(playerLevel, enemyLevel);
    const enemyId = enemy?.protoId || enemy?.id || enemy?.name || 'unknown';
    let regularExp = 0;

    // Step 1：非 combat 來源才自行加經驗；combat.reward 已處理，不重複加。
    if (!opts.fromCombat) {
      const S = this.world?.d?.skills;
      const cap = S?.cap ? Number(S.cap(p)) : 1;
      const factor = Math.max(0.1, Math.min(1.5, enemyLevel / Math.max(1, cap || 1)));
      const rank = enemy?.rank || enemy?.proto?.rank;
      const rankMul = rank === 'boss' ? 2 : rank === 'elite' ? 1.5 : 1;
      const summonMul = enemy?.summoned ? 0.3 : 1;
      regularExp = Math.round((10 + enemyLevel * enemyLevel * 1.5) * factor * share * rankMul * summonMul * multiplier);
      if (regularExp > 0) p.exp = (Number(p.exp) || 0) + regularExp;
    }

    const realmInfo = this.realmInfoFor(p, curLevel);
    const realmKey = realmInfo.key;
    const claimed = Array.isArray(p.leapfrogClaimed[realmKey]) ? p.leapfrogClaimed[realmKey] : (p.leapfrogClaimed[realmKey] = []);
    const resultBase = {
      leaped: false, rawJump: 0, target: curLevel, capped: false, overflow: 0,
      realmKey, regularExp, multiplier, share, diff, playerLevel, enemyLevel, enemyId,
    };

    // 情況 B：1–9 級小幅越級，明確提示（3–9 級附加經驗倍率；1–2 級告知未達跳級門檻）。
    if (diff >= 1 && diff < MIN_LEAPFROG_DIFF) {
      const multText = multiplier > 1
        ? `，觸發小幅越級歷練加成（經驗 ×${Number(multiplier.toFixed(2))}）`
        : '（10 級內小幅越級，不觸發平均數跳級）';
      this._tell(p, `{HIC}【越級成功】你以 ${playerLevel} 級擊敗高出 ${diff} 級的 ${enemy?.name || '強敵'}（${enemyLevel} 級）${multText}！{NOR}`);
      return { ...resultBase, overleveled: true };
    }

    // Step 2：未達越級門檻 → 不跳級。
    if (diff < MIN_LEAPFROG_DIFF) return resultBase;

    // 情況 A-1：越級但傷害占比不足 30% → 明確告知原因（僅結算常規經驗）。
    if (share < MIN_DAMAGE_SHARE) {
      const pct = Math.round(share * 100);
      this._tell(p, `【未觸發越級頓悟】你對 ${enemy?.name || '強敵'} 的傷害佔比為 ${pct}%（須達 30% 以上方可觸發等級差距平均數跳級），本次僅結算常規戰鬥經驗。`);
      try { this.world?.d?.guide?.checkHints?.(p); } catch (err) { swallow('leveling.onEnemyDefeated', err); /* 提示為選配 */ }
      return { ...resultBase, reason: 'low_share', pct };
    }

    if (claimed.includes(enemyId)) {
      this._tell(p, `【已領取越級頓悟】你已在「${realmInfo.name}」擊敗過 ${enemy?.name || enemyId}，同一對手每個大境界只觸發一次越級跳級（越級頓悟已認領）；本次僅結算常規戰鬥經驗。`);
      return { ...resultBase, reason: 'already_claimed', alreadyClaimed: true };
    }
    // v116 3 成收斂：越級跳級幅度 = floor((目標等級 - 玩家等級) × 0.30)（不再乘傷害占比；占比僅作門檻）。
    const rawJump = Math.min(Math.floor(diff * LEAPFROG_RATE), this.world?.pureLingjie ? PURE_MAX_LEAPFROG : MAX_LEAPFROG);
    if (rawJump <= 0) return { ...resultBase, rawJump };

    const cap = realmInfo.cap;
    const targetRaw = curLevel + rawJump;
    claimed.push(enemyId);
    if (targetRaw >= cap) {
      const overflow = targetRaw - cap;
      this._setLevel(p, cap, { skillScale: LEAPFROG_SKILL_RATE, jumpHint: Math.max(1, cap - curLevel) });
      p.leapfrogSyncedLevel = cap;
      this._addBreakthroughBonus(p, overflow);
      this.world?.d?.login?.sendVitals?.(p);
      this._tell(p, `{HIY}【越級成功】【大境界瓶頸鎖頂】你以 ${playerLevel} 級擊敗高出 ${diff} 級的 ${enemy?.name || '強敵'}（${enemyLevel} 級），已達當前境界大圓滿（L${cap}），溢出頓悟轉存為破境底蘊（+${p.breakthroughBonus}%；基本與特殊功夫歷練增幅減半）。請輸入 realm 查看破境條件，備齊丹藥或完成試煉後輸入 breakthrough 突破！{NOR}`);
      try { this.world?.d?.guide?.checkHints?.(p); } catch (err) { swallow('leveling.onEnemyDefeated', err); /* 提示為選配 */ }
      return { ...resultBase, leaped: true, rawJump, target: cap, capped: true, overflow, expFloor: expForCap(cap, p), exp: p.exp };
    }
    if (targetRaw <= curLevel) {
      this.syncExpToLevel(p, curLevel);
      this.syncSkillsToPower(p, curLevel, rawJump, { scale: LEAPFROG_SKILL_RATE });
      p.leapfrogSyncedLevel = Math.max(Number(p.leapfrogSyncedLevel) || 0, curLevel);
      const capAfter = this.world?.d?.skills?.cap?.(p) ?? curLevel;
      this.world?.d?.login?.sendVitals?.(p);
      this._tell(p, `{HIY}【越級成功】你以 ${playerLevel} 級擊敗高出 ${diff} 級的 ${enemy?.name || '強敵'}（${enemyLevel} 級），目前進度已達 L${curLevel}（高於本次頓悟目標 L${targetRaw}，技能上限 ${capAfter} 級）！{NOR}`);
      return { ...resultBase, leaped: false, rawJump, target: curLevel, capped: false, overflow: 0, reason: 'already_higher' };
    }
    const addedExp = this.syncExpToLevel(p, targetRaw);
    const novice = this.noviceHp(p);
    const prevMaxVitals = p?.isPlayer ? { hp: p.maxHp, jing: p.maxJing, neili: p.maxNeili } : null;
    p.level = targetRaw;
    this.syncSkillsToPower(p, targetRaw, rawJump, { scale: LEAPFROG_SKILL_RATE });
    const actualPower = typeof p.weapon === 'function' ? Number(this.world?.d?.skills?.power?.(p)) : NaN;
    const finalLevel = Math.min(cap, Math.max(targetRaw, Number.isFinite(actualPower) && actualPower > 0 ? Math.round(actualPower) : targetRaw));
    p.level = finalLevel;
    p.leapfrogSyncedLevel = finalLevel;
    this._syncRealmFromLevel(p);
    this.keepNoviceHp(p, novice);
    this.syncVitalsToLevel(p, finalLevel, prevMaxVitals);
    const capAfter = this.world?.d?.skills?.cap?.(p) ?? finalLevel;
    this.world?.d?.login?.sendVitals?.(p);
    this._tell(p, `{HIY}【越級成功・臨陣頓悟】你以 ${playerLevel} 級擊敗高出 ${diff} 級的 ${enemy?.name || '強敵'}（${enemyLevel} 級），連升 ${finalLevel - playerLevel} 級（L${playerLevel} → L${finalLevel}，技能上限同步至 ${capAfter} 級，基本與特殊功夫歷練增幅減半${addedExp > 0 ? `，補齊經驗 +${addedExp}` : ''}）！{NOR}`);
    try { this.world?.d?.guide?.hint?.(p, 'xiuxian_realm'); } catch (err) { swallow('leveling.onEnemyDefeated', err); /* 提示為選配 */ }
    return { ...resultBase, leaped: true, rawJump: finalLevel - playerLevel, target: finalLevel, capped: false, overflow: 0, expFloor: expForCap(finalLevel, p), exp: p.exp };
  },

  // 百分比推進：當前境界 min..cap 的 span×percent，至少 +1 級；不可跨境界，溢出轉破境契機。
  advanceRealmPercent(player, percent, opts = {}) {
    const p = player;
    if (!p) return { from: 0, to: 0, gain: 0, capped: false, overflow: 0 };
    this.ensure(p);
    try { this.world?.d?.guide?.checkHints?.(p); } catch (err) { swallow('leveling.advanceRealmPercent', err); /* 提示為選配 */ }
    const from = this.levelOf(p);
    const info = this.realmInfoFor(p, from);
    const span = info.cap - info.min;
    const pct = Math.max(0, Math.min(0.5, Number(percent) || 0));
    const gain = Math.max(1, Math.round(span * pct));
    const raw = from + gain;
    if (raw >= info.cap) {
      const overflow = raw - info.cap;
      this._setLevel(p, info.cap);
      this._addBreakthroughBonus(p, overflow);
      this.world?.d?.login?.sendVitals?.(p);
      this._tell(p, `【大境界瓶頸鎖頂】你已達「${info.name}」大圓滿（L${info.cap}），溢出的越級頓悟已轉存為破境底蘊（+${p.breakthroughBonus}%）。請輸入 realm 查看破境條件，備齊丹藥或完成試煉後輸入 breakthrough 突破！`);
      return { from, to: info.cap, gain, capped: true, overflow, realmKey: info.key, percent: pct, ...(opts.source ? { source: opts.source } : {}) };
    }
    this._setLevel(p, raw);
    this.world?.d?.login?.sendVitals?.(p);
    this._tell(p, `你於「${info.name}」更進一步（L${from} → L${raw}，+${gain} 級）。`);
    return { from, to: raw, gain, capped: false, overflow: 0, realmKey: info.key, percent: pct, ...(opts.source ? { source: opts.source } : {}) };
  },

  // 完成人界大主線的百分比推進（只對已啟用 level 的玩家生效）。
  onStoryComplete(p, storyId) {
    this.ensure(p);
    const pct = MILESTONES[storyId];
    if (!Number.isFinite(pct)) return { skipped: true, reason: 'not-milestone', storyId };
    if (!this.isActive(p)) return { skipped: true, reason: 'inactive', storyId };
    const res = this.advanceRealmPercent(p, pct, { source: 'story', storyId });
    return { ...res, storyId, milestone: pct };
  },

  _pillPercent(itemIdOrName) {
    if (itemIdOrName === undefined || itemIdOrName === null) return null;
    const raw = String(itemIdOrName).trim();
    if (Object.prototype.hasOwnProperty.call(PILL_PROGRESS, raw)) return PILL_PROGRESS[raw];
    const bare = raw.includes('/') ? raw.slice(raw.lastIndexOf('/') + 1) : raw;
    if (Object.prototype.hasOwnProperty.call(PILL_PROGRESS, bare)) return PILL_PROGRESS[bare];
    for (const [k, v] of Object.entries(PILL_PROGRESS)) {
      if (k.includes('/')) continue;
      if (raw.includes(k) || bare.includes(k)) return v;
    }
    return null;
  },

  // 回傳 null＝可服用；字串＝不能服用的原因（呼叫端不得扣丹藥）。
  pillBlock(p, itemIdOrName) {
    const rule = this.world?.pureLingjie ? pillRuleFor(itemIdOrName) : null;
    if (!rule) return null;
    const stage = realmStageOfLevel(this.levelOf(p));
    const want = UNIFIED_REALM_STAGES.find((s) => s.id === rule.realm);
    if (stage.index > want.index) return `藥力已不足以助你：${rule.name}只對${want.name}期修士有效。`;
    if (stage.index < want.index) return `以你目前的修為還承受不住${rule.name}的藥力，到${want.name}期才能服用。`;
    if ((Number(p.pillUse?.[rule.realm]) || 0) >= PILLS_PER_REALM) return `${rule.name}在${want.name}期已服滿 ${PILLS_PER_REALM} 顆，藥力積蓄難化。`;
    return null;
  },

  // 修為累積：滿 100% 升一級；到達鎖頂即停止，提示破境。回傳實際升級數。
  gainCultivation(p, pct, { quiet = false } = {}) {
    if (!this.world?.pureLingjie || !p?.isPlayer || !(pct > 0)) return 0;
    this.ensure(p);
    const from = this.levelOf(p);
    const cap = this.realmInfoFor(p, from).cap;
    if (from >= cap) {
      p.cultivation = 0;
      p.capNotice ||= {};
      if (!p.capNotice[cap]) {
        p.capNotice[cap] = true;
        this._tell(p, `{HIY}修為已達鎖頂（L${cap}），需破境才能再進。輸入 realm 查看破境條件。{NOR}`);
      }
      return 0;
    }
    let total = (Number(p.cultivation) || 0) + pct;
    let level = from;
    while (total >= 100 && level < cap) {
      total -= 100;
      level++;
    }
    p.cultivation = level >= cap ? 0 : total;
    if (level > from) {
      this._setLevel(p, level);
      this._tell(p, `{HIG}修為精進！L${from} → L${level}${level >= cap ? '（已達鎖頂，需破境）' : ''}{NOR}`);
      try { this.world.d.guide?.checkHints?.(p); } catch (err) { swallow('leveling.gainCultivation', err); /* 提示為選配 */ }
    } else if (!quiet) this._tell(p, `{CYN}修為 ${Math.floor(p.cultivation)}%{NOR}`);
    this.world.d.login?.sendVitals?.(p);
    return level - from;
  },

  // 直接給 n 級（劇情獎勵等）：不越過本境界鎖頂，溢出轉為破境底蘊。
  advanceLevels(p, n) {
    this.ensure(p);
    const from = this.levelOf(p);
    const cap = this.realmInfoFor(p, from).cap;
    const raw = from + Math.max(0, Math.round(Number(n) || 0));
    const to = Math.min(cap, raw);
    if (to > from) this._setLevel(p, to);
    if (raw > cap) this._addBreakthroughBonus(p, raw - cap);
    this.world?.d?.login?.sendVitals?.(p);
    return { from, to: Math.max(from, to), overflow: Math.max(0, raw - cap) };
  },

  onPill(p, itemIdOrName) {
    this.ensure(p);
    const rule = this.world?.pureLingjie ? pillRuleFor(itemIdOrName) : null;
    if (rule && this.pillBlock(p, itemIdOrName)) return { skipped: true, reason: 'wrong-realm', item: itemIdOrName };
    const pct = rule ? rule.pct : this._pillPercent(itemIdOrName);
    if (pct === null) return { skipped: true, reason: 'unknown-pill', item: itemIdOrName };
    if (!this.isActive(p)) return { skipped: true, reason: 'inactive', item: itemIdOrName, percent: pct };
    if (rule) {
      p.pillUse ||= {};
      p.pillUse[rule.realm] = (Number(p.pillUse[rule.realm]) || 0) + 1;
    }
    const res = this.advanceRealmPercent(p, pct, { source: 'pill', item: itemIdOrName });
    return { ...res, percent: pct, item: itemIdOrName };
  },

  // 破境成功「靈氣灌體」：+5 級緩衝，但不跨當前境界 cap；預設玩家沒有 p.level 時完全不動。
  onRealmBreakthrough(p, fromLevel, toLevel) {
    if (!p) return { skipped: true };
    this.ensure(p);
    const tracked = p.level !== null && p.level !== undefined && Number.isFinite(Number(p.level));
    if (!tracked && !Number.isFinite(Number(toLevel))) return { skipped: true, reason: 'inactive' };
    const before = this.levelOf(p);
    const newLevel = Number.isFinite(Number(toLevel)) ? Math.round(Number(toLevel)) : before;
    const cap = this.realmInfoFor(p, newLevel).cap;
    const target = Math.min(cap, newLevel + BREAKTHROUGH_BUFFER);
    this._setLevel(p, target);
    const from = Number.isFinite(Number(fromLevel)) ? Number(fromLevel) : before;
    const buffer = target - newLevel;
    if (buffer > 0) this._tell(p, `破境成功，靈氣灌體！境界穩固（L${from} → L${target}，+${buffer} 級緩衝）。`);
    return { from, to: target, buffer, newLevel, cap };
  },

  onBreakthrough(p) {
    if (!p) return { skipped: true };
    this.ensure(p);
    if (p.level === null || p.level === undefined || !Number.isFinite(Number(p.level))) return { skipped: true, reason: 'inactive' };
    const before = this.levelOf(p);
    const cap = this.realmInfoFor(p, before).cap;
    const target = Math.min(cap, before + BREAKTHROUGH_BUFFER);
    this._setLevel(p, target);
    const buffer = target - before;
    if (buffer > 0) this._tell(p, `破境成功，靈氣灌體！（L${before} → L${target}，+${buffer} 級緩衝）`);
    return { from: before, to: target, buffer, cap };
  },

  // 顯示：經驗進度、越級規則與本境界已認領名單（破境條件與執行改由 realm／breakthrough 專責）。
  statusText(p) {
    this.ensure(p);
    const L = this.levelOf(p);
    const info = this.realmInfoFor(p, L);
    const active = this.isActive(p);
    let o = `◎ 境界進度（${active ? '已啟用 p.level' : '未啟用（以戰力估算）'}）◎\n`;
    o += `  等級：${L}｜境界：${info.name}（L${info.min}–L${info.cap}）\n`;
    o += `  當前等級上限：L${info.cap}｜技能上限：${this.world?.d?.skills?.cap?.(p) ?? '—'} 級\n`;
    o += `  破境契機（越級溢出累積）：${Number(p.breakthroughBonus) || 0}/${BREAKTHROUGH_BONUS_MAX}（突破成功率 +${Number(p.breakthroughBonus) || 0}%）\n`;
    const claims = p.leapfrogClaimed || {};
    const entries = Object.entries(claims).filter(([, v]) => Array.isArray(v) && v.length);
    if (entries.length) {
      o += '  已認領越級跳級（本境界同目標只跳一次）：\n';
      for (const [k, list] of entries) {
        const name = (UNIFIED_REALM_STAGES.find((r) => r.id === k) || REALM_CAPS.find((r) => r.key === k) || {}).name || k;
        o += `    ${name}：${list.join('、')}\n`;
      }
    } else o += '  已認領越級跳級：尚無\n';
    o += '  越級規則：越級差 ≥10、傷害占比 ≥30%、跳級幅度為等級差距 3 成（無條件捨去，單次最多 +60 級；跳級同步之基本功與特殊功增幅減半）；達當前鎖頂即停，溢出轉破境底蘊。\n';
    o += '  （破境條件與執行請輸入 realm／breakthrough；本指令只管經驗進度與越級名單）\n';
    return o;
  },
};
