// COMBAT_D：先閃避、後招架、皆失敗才命中（判定順序依北大俠客行），昏迷、死亡、屍體、獎勵。

import { swallow } from '../optional.js';
import { killCultivation } from './leveling.js';
import { Npc, Player, Item } from '../entity.js';
import { fill, pronoun, span, markMoves, resolveSpans, WEAPON_COLOR } from '../text.js';
import {
  FANREN_LEVEL_CAP, LINGJIE_LEVEL_CAP, IMMORTAL_LEVEL_CAP,
  fanrenRealmOf, fanrenStageOf, fanrenRealmGap, fanrenLevelGap,
  effectiveLevelForPlane, planeOfRoom, planeSuppressionFor,
} from '../fanren-realms.js';
import {
  AWE_SHOCK_TYPE, AWE_SHOCK_ROUNDS, WUXING_FLAME_AWE,
  YUANCI_AWE_TEXT, SHILING_AWE_TEXT, fillAweText,
} from '../content/awe-shock.js';

// 閃避與招架判定的權重（0.5 讓命中率約五到六成，戰鬥節奏較快）
const DEFENSE = 0.5;
// 輕功、招架同時激發多門時成功率加總，但每一層有上限：對上同等級的對手 85%，
// 對手每高我 1 級上限少 3%、每低我 1 級多 3%（最低 5%、最高 95%，免得完全躲不掉或完全打不中）
const MAX_DEFENSE = 0.85;
const CAP_PER_LEVEL = 0.03;
const CAP_MIN = 0.05;
const CAP_MAX = 0.95;

// v94：凡修大境界（結丹 459–665／元嬰 666–986／化神 987–1110）戰鬥壓制。
// 同大境界只看 clamp 後的等級差（±45）；跨大境界再乘大境界壓制係數。
// 係數上下界 0.25–2.2，避免高階一擊爆表或雙方互打變成 0/Infinity。
export const LEVEL_DIFF_CLAMP = 45;
export const LINGJIE_LEVEL_DIFF_CLAMP = 50;
export const LEVEL_FACTOR_MIN = 0.25;
export const LEVEL_FACTOR_MAX = 2.2;
export const LEVEL_DIFF_SLOPE = 0.35;
// 單次傷害的硬上限：避免外部呼叫 receiveDamage 傳入 Infinity／天文數字造成負值或溢位。
export const MAX_HIT_DAMAGE = 1_000_000_000;

// 有效屬性（玩家依境界加成；NPC 維持基礎值；假物件退回 attrs）
const attrOf = (l, k) => (typeof l?.attr === 'function' ? l.attr(k) : (l?.attrs?.[k] ?? 20));

// 傷害歸屬：玩家本人、法提瑪、式神、召喚物／傀儡（owner／master）、結盟模擬玩家都算在對應玩家頭上。
// 只認 isPlayer===true 的擁有者；NPC 的 master 是師徒資料，不是主人，因此不會被誤認。
function creditedPlayerOf(source) {
  let cur = source;
  const seen = new Set();
  for (let i = 0; i < 8 && cur && !seen.has(cur); i++) {
    if (cur.isPlayer === true) return cur;
    seen.add(cur);
    cur = cur.ally?.leader || cur.owner || cur.ownerPlayer || cur.master || null;
  }
  return null;
}

function damageCreditKey(source) {
  return creditedPlayerOf(source)?.id || 'other';
}

// 把 living／proto／等級數字統一成有限等級；非數字退回 1，避免 NaN 傳入戰鬥公式。
function _levelOf(x) {
  if (typeof x === 'number') return Number.isFinite(x) ? Math.max(1, Math.round(x)) : 1;
  if (x && x.level !== null && x.level !== undefined && Number.isFinite(Number(x.level))) return Math.max(1, Math.round(Number(x.level)));
  // 預設玩家 p.level=null：用與畫面、獎勵、跳級相同的 leveling.levelOf（技能上限）換算，不再誤當 1 級。
  if (x?.isPlayer) {
    const lv = Number(x.world?.d?.leveling?.levelOf?.(x));
    if (Number.isFinite(lv)) return Math.max(1, Math.round(lv));
  }
  // 玩家沒有獨立的 level 欄位，實戰等級同 S.power（主要武功有效等級 ÷ 1.5）。
  const power = Number(x?.world?.d?.skills?.power?.(x));
  return Number.isFinite(power) ? Math.max(1, Math.round(power)) : 1;
}
// v117 位面壓制：依所在房間位面換算有效等級（人界 L1110／靈界 L2026／仙界 L4599）。
function _planeOfEntity(x) {
  if (!x || typeof x !== 'object') return null;
  const room = typeof x.room === 'function' ? x.room() : null;
  return planeOfRoom(room?.zone || room?.id || '');
}
function _effectiveLevelOf(x) {
  const base = _levelOf(x);
  const plane = _planeOfEntity(x);
  return plane ? effectiveLevelForPlane({ level: base }, plane) : base;
}

// 對外公開：目前等級在凡修三境的那一境、哪個小階段。
export function levelInfo(level) {
  const L = _levelOf(level);
  const realm = fanrenRealmOf(L);
  const cap = L > LINGJIE_LEVEL_CAP ? IMMORTAL_LEVEL_CAP : L > FANREN_LEVEL_CAP ? LINGJIE_LEVEL_CAP : FANREN_LEVEL_CAP;
  return {
    level: L,
    realm: realm.id,
    realmName: realm.name,
    name: realm.name,
    stage: fanrenStageOf(L),
    min: realm.min,
    max: realm.max,
    suppress: realm.suppress || 1,
    cap,
  };
}

// 未經大境界修正的原始等級差（clamp ±45）；供 UI／測試對照。
export function rawLevelGap(aLevel, bLevel) {
  const a = _effectiveLevelOf(aLevel);
  const b = _effectiveLevelOf(bLevel);
  const lim = Math.max(a, b) >= 1111 ? LINGJIE_LEVEL_DIFF_CLAMP : LEVEL_DIFF_CLAMP;
  return Math.max(-lim, Math.min(lim, Math.round(a - b)));
}

// 完整等級差：同大境界為 clamp 後的 ±45；跨大境界由 fanrenLevelGap 再加權重，
// 讓「差 500 級」仍被限制在有限範圍（約 ±174.6），而不是無限放大。
export function levelGap(aLevel, bLevel) {
  return fanrenLevelGap(_effectiveLevelOf(aLevel), _effectiveLevelOf(bLevel));
}

// 大境界壓制係數：高境界打低境界 >1（元嬰 1.42、化神 1.72；跨兩境平方），
// 低打高為倒數。L1–458 的 legacy 境界不參與此倍率，維持既有戰鬥手感。
export function realmSuppression(aLevel, bLevel) {
  const a = _effectiveLevelOf(aLevel);
  const b = _effectiveLevelOf(bLevel);
  const gap = fanrenRealmGap(a, b);
  if (!gap) return 1;
  const higherLevel = gap > 0 ? a : b;
  if (higherLevel < 459) return 1;
  const higher = fanrenRealmOf(higherLevel);
  const base = Number(higher.suppress) || 1.2;
  const factor = Math.pow(base, Math.abs(gap));
  return Number.isFinite(factor) ? (gap > 0 ? factor : 1 / factor) : 1;
}

// 最終傷害係數：同階等級差（±35%）× 大境界壓制，整體夾在 0.25–2.2。
// 對 L1–458 雙方（既有江湖／新地圖前期）一律回 1，不擾動舊有戰鬥公式與測試。
export function levelFactor(a, b) {
  const aLevel = _effectiveLevelOf(a);
  const bLevel = _effectiveLevelOf(b);
  if (Math.max(aLevel, bLevel) < 459) return 1;
  const lim = Math.max(aLevel, bLevel) >= 1111 ? LINGJIE_LEVEL_DIFF_CLAMP : LEVEL_DIFF_CLAMP;
  const rawGap = Math.max(-lim, Math.min(lim, Math.round(aLevel - bLevel)));
  const sameRealm = 1 + (rawGap / lim) * LEVEL_DIFF_SLOPE;
  const withRealm = sameRealm * realmSuppression(aLevel, bLevel);
  if (!Number.isFinite(withRealm)) return 1;
  return Math.max(LEVEL_FACTOR_MIN, Math.min(LEVEL_FACTOR_MAX, withRealm));
}

// attack() 使用的公開別名；接受 Living／proto／等級數字。
export function damageFactor(a, b) {
  return levelFactor(a, b);
}

// v99：辟邪神雷對棄天帝／異度魔界等魔類目標 +40%；需玩家已學或已激發 bixie-shenlei。
export function bixieMultiplier(a, t) {
  if (!a?.isPlayer) return 1;
  const learned = (Number(a.skills?.['bixie-shenlei']) || 0) > 0
    || (Number(a.skills?.['dageng-jianzhen']) || 0) > 0
    || !!a.fanren?.fabao?.natal?.bixie
    || a.enabled?.force === 'bixie-shenlei'
    || Object.values(a.enabledSet || {}).some((v) => (Array.isArray(v) ? v.includes('bixie-shenlei') : v === 'bixie-shenlei'));
  if (!learned) return 1;
  let base = 1;
  if (t) {
    const w = a.world || t.world;
    let flag;
    try { flag = w?.d?.fanren?.isBixieTarget?.(t); } catch (err) { swallow('combat.bixieMultiplier', err); flag = undefined; }
    if (flag !== undefined && flag !== null) base = flag ? 1.4 : 1;
    else {
      const id = t.protoId || t.id || '';
      const flags = t.flags || t.proto?.flags || [];
      const has = (f) => (typeof t.has === 'function' ? t.has(f) : flags.includes(f));
      const txt = `${t.name || ''} ${t.title || ''} ${t.proto?.name || ''} ${t.proto?.title || ''}`;
      if (id === 'w-pili/qitiandi-true' || id === 'w-pili/qitiandi' || has('demon') || has('yidu') || has('moyu') || /棄天帝|異度魔界/.test(txt)) base = 1.4;
    }
  }
  // 靈界《驚蟄十二變》雷鵬法相：與辟邪神雷連動再 +25%（乘法疊乘；未展開法相為 1）。
  let form = 0;
  try { form = a.world?.d?.lingjie?.bixieFormBonus?.(a) || 0; } catch (err) { swallow('combat.bixieMultiplier', err); form = 0; }
  return base * (1 + Math.max(0, form));
}

// v99：w-xiuzhen 丹武減傷（透過 bridge fanren 的 hybridDamageReduction／martialResistance；無 helper 時 0）。
export function hybridDamageReduction(t) {
  if (!t?.isPlayer) return 0;
  const w = t.world;
  const zoneId = t.room?.()?.zone;
  const aura = w?.zones?.get?.(zoneId)?.aura;
  const hybridZone = zoneId === 'w-xiuzhen' || aura === 'xiuzhen_hybrid' || !!w?.d?.fanren?.isHybridZone?.(zoneId);
  if (!hybridZone) return 0;
  const F = w?.d?.fanren;
  let red;
  try { red = F?.hybridDamageReduction?.(t); } catch (err) { swallow('combat.hybridDamageReduction', err); red = undefined; }
  if (red && typeof red === 'object') red = red.reduction ?? red.percent ?? red.value;
  if (!Number.isFinite(Number(red))) {
    let mr;
    try { mr = F?.martialResistance?.(t); } catch (err) { swallow('combat.hybridDamageReduction', err); mr = undefined; }
    if (mr && typeof mr === 'object') mr = mr.value ?? mr.resistance ?? mr.reduction;
    if (Number.isFinite(Number(mr))) red = Math.min(0.35, Math.max(0, Number(mr) / 1000));
  }
  let r = Number(red) || 0;
  if (r > 1) r = r / 100;
  return Math.max(0, Math.min(0.9, r));
}

// 化身／傀儡 5 槽中每回合隨機出擊的槽數。
export const DEPLOY_ACTIVE_PER_ROUND = 3;

export default {
  LEVEL_DIFF_CLAMP,
  MAX_HIT_DAMAGE,
  levelInfo,
  levelGap,
  rawLevelGap,
  realmSuppression,
  levelFactor,
  damageFactor,
  bixieMultiplier,
  hybridDamageReduction,

  init(world) {
    this.world = world;
  },

  // 師傅與 50 級以上的高階對手不吃 nokill：可以挑戰、擊殺；人物角色陣亡會公告（野獸／怪物等非人物不公告）。
  // 50 級以下的一般 NPC（村民、掌櫃、說書人等）仍保留 nokill 的保護。
  isProtected(l) {
    if (!l) return false;
    const flagged = typeof l.has === 'function' ? l.has('nokill') : (l.flags || []).includes('nokill');
    if (!flagged) return false;
    if (l.master) return false;
    return (l.level || 0) <= 50;
  },

  // 禁止打鬥（safe）房間的高階對手解鎖：等級 >50 的 NPC 與師門師父可以動手（含擊殺）；
  // 50 級以下的一般 NPC、玩家與法提瑪仍受清靜之地保護。
  isUnlockedInSafe(t) {
    return t instanceof Npc && ((t.level || 0) > 50 || !!t.master);
  },

  // 是不是「人物角色」：有男女性別、且不是野獸／機械／無性別怪物。
  // 高階擊殺公告與以弱勝強公告只發給人物；一般高階野獸、怪物、傀儡、幻影等非人物角色不公告。
  isHumanoid(l) {
    if (!l) return false;
    const has = (f) => (typeof l.has === 'function' ? l.has(f) : (l.flags || l.proto?.flags || []).includes(f));
    if (has('animal') || has('machine')) return false;
    return l.gender === 'male' || l.gender === 'female';
  },

  isBoss(l) {
    if (!l) return false;
    const has = (f) => (typeof l.has === 'function' ? l.has(f) : (l.flags || l.proto?.flags || []).includes(f));
    return l.rank === 'boss' || has('boss');
  },

  isBeast(l) {
    if (!l) return false;
    const has = (f) => (typeof l.has === 'function' ? l.has(f) : (l.flags || l.proto?.flags || []).includes(f));
    return has('animal');
  },

  // 擊殺公告對象：
  // - 人物角色：80 級以上，或師門師父（80 級以下的一般人物如 56 級金錢幫死士不公告）
  // - 野獸：90 級以上（不到 90 級不公告，也不發以弱勝強）
  // - Boss：超過 80 級（含非人物 Boss，如天劫、心魔、影魔塔主、機械 Boss）
  // 一般怪物、機械、幻影（非 Boss）不公告。
  // 公告分水嶺：80 級起才列入公告；80 級以下一律不公告。
  isAnnounceTarget(l) {
    return (l?.level || 0) >= 80;
  },

  // 複數型對手：一般會重生、可重複出現的普通怪物（含主動怪、非人類被動怪與召喚出來的手下）。
  // 非複數型：人物角色（含師父、切磋型名人物、主線角色）、首領、菁英、試煉塔守關者、非主動人形角色。
  // 複數型 > 玩家 10 級以上（弱勝強）才公告；非複數型 80 級以上一律公告。
  isPluralTarget(t) {
    if (!t) return false;
    const has = (f) => (typeof t.has === 'function' ? t.has(f) : (t.flags || t.proto?.flags || []).includes(f));
    if (t.summoned) return true;
    if (has('unique') || has('singular')) return false;
    if (has('plural')) return true;
    if (t.master || has('main') || this.isBoss(t) || t.rank === 'elite' || has('elite') || has('tower')) return false;
    // v131：野外主動怪即使沿用舊 spar flag，仍屬可重生的複數型（同區師門稱號才能威懾，UAT-11）。
    if (has('aggressive')) return true;
    if (has('spar')) return false;
    return !this.isHumanoid(t);
  },

  // 非複數型且 80 級以上：一律公告。
  isAlwaysAnnounceTarget(t) {
    return (t?.level || 0) >= 80 && !this.isPluralTarget(t);
  },

  // 是否可以出手；回傳錯誤訊息或 null
  canAttack(a, t, mode) {
    const room = a.room();
    if (!t || t === a) return '你不能攻擊自己。';
    if (a.ghost) return '你現在只是一縷魂魄，碰不到任何東西。';
    if (t.ghost) return '對方只是一縷魂魄。';
    if (t.room() !== room) return '對方不在這裡。';
    if (t.dead) return `${t.name}已經倒下了。`;
    if (mode === 'kill' && t instanceof Npc && (t.has?.('subdue') || (t.proto?.flags || []).includes('subdue') || this.world.d.story?.isSubdueTarget?.(a, t.protoId))) {
      return `「${t.name}」只能切磋制服，不可擊殺；請用 fight／duel 打到規定血量。`;
    }
    if (room.has('safe') && !this.isUnlockedInSafe(t)) return '這裡是清靜之地，禁止打鬥。';
    if (this.isProtected(t)) return `${t.name}不是你能動手的對象。`;
    if (t.isPuppet || t.isPartner || t.isCompanion) {
      return `「${t.name}」是己方／修士隨行夥伴，不可攻擊。`;
    }
    if (t.isFatima) {
      if (a.isPlayer) {
        a.wanted += 2000;
        this.world.d.channel?.system(`{HIR}【星團法】${a.name}企圖傷害法提瑪，已遭全星團通緝！{NOR}`);
      }
      return '{HIR}星團法嚴禁傷害法提瑪！你的舉動已被記錄，你被通緝了。{NOR}';
    }
    if (a.isPlayer && t.isPlayer && mode !== 'fight') {
      const war = room.has('war');
      if (!war && room.has('city')) return '城裡禁止私鬥，衛兵會找上門的。想切磋請用 fight。';
      if (!war && (a.exp < 1000 || t.exp < 1000)) return '新手受到修行界鐵律保護，不能殺害或被殺害（經驗 1000 以下）。';
    }
    const block = this.challengeBlock(a, t);
    if (block) return this.blockText(a, t, block);
    return null;
  },

  // ---------- 勝算、再戰限制、不可挑戰 ----------
  // 敗給某個對手後，REMATCH_ROUNDS 回合內不能再挑戰對方，對方也不會主動找你；
  // 如果對方等級高出 20 以上、或估計勝算不到三成，在你變強之前都標示「不可挑戰」。
  REMATCH_ROUNDS: 30,

  // 估計 me 對上 t 的勝算（0～1）：等級比加上首領／菁英的加成，用首領模擬校正過
  winChance(me, t) {
    const S = this.world.d.skills;
    const x = (S.power(me) + 10) / (S.power(t) + 10);
    const c = t.rank === 'boss' ? 0.93 : t.rank === 'elite' ? 0.85 : 0.75;
    return 1 / (1 + Math.exp(-9 * (x - c)));
  },

  tooStrong(me, t) {
    const S = this.world.d.skills;
    return S.power(t) - S.power(me) >= 20 || this.winChance(me, t) < 0.3;
  },

  // v106：任務／事件對手（劇情、師門、懸賞、緝捕、試煉、押鏢、爬塔、事件臨時怪）不吃「不可挑戰」與再戰鎖定，
  // 免得打輸一次就卡關。
  isQuestOrEventTarget(p, t) {
    if (!p?.isPlayer || !t?.protoId) return false;
    const pid = t.protoId;
    // 1. 劇情線（kill / duel / survive / subdue）
    const story = this.world.d.story;
    for (const [id, st] of Object.entries(p.quests?.lines || {})) {
      const line = story?.lines?.get(id);
      const step = line?.steps?.[st?.step];
      if (step?.goal?.target === pid) return true;
    }
    // 2. 師門任務（含多師門與舊單一欄位；舊存檔 quests 未正規化時 getter 可能拋錯，整段包 try）
    try {
      if (p.quests?.sect?.target === pid) return true;
    } catch (err) { swallow('combat.isQuestOrEventTarget', err); /* 舊存檔 quests 未正規化 */ }
    for (const q of Object.values(p.quests?.sects || {})) {
      if (q?.target === pid) return true;
    }
    // 3. 懸賞與緝捕
    if (p.quests?.bounty?.target === pid) return true;
    if (p.track?.target === pid) return true;
    // 4. 試煉／押鏢／爬塔／事件臨時生成怪
    if (t.isTrial || t.trialFor || t.eventTarget || t.escortAmbush || t.towerMob || t.proto?.questTarget) return true;
    return false;
  },

  // 玩家現在能不能挑戰這個 NPC；不能的話回傳原因
  challengeBlock(p, t) {
    if (!p?.isPlayer || !(t instanceof Npc) || !t.protoId || this.isProtected(t)) return null;
    if (this.isQuestOrEventTarget(p, t)) return null;
    const until = p.rematch?.[t.protoId] || 0;
    if (until > this.world.pulses) return { kind: 'rematch', rounds: Math.ceil((until - this.world.pulses) / 8) };
    if (p.lostTo?.[t.protoId] && this.tooStrong(p, t)) return { kind: 'strong' };
    return null;
  },

  blockText(p, t, block) {
    const S = this.world.d.skills;
    if (block.kind === 'rematch') return `你剛敗在${t.name}手下，還要 ${block.rounds} 回合才能再挑戰${t.pro}。`;
    return `{HIR}${t.name}不可挑戰{NOR}：你曾敗在${t.pro}手下，${t.pro}的等級 ${this.world.d.leveling?.shownLevel(t) ?? S.power(t)} 遠高於你的 ${this.world.d.leveling?.shownLevel(p) ?? S.power(p)}，勝算不到三成。等實力接近了再來。`;
  },

  winText(p, t) {
    const r = Math.round(this.winChance(p, t) * 10);
    return r >= 10 ? '十拿九穩' : r <= 0 ? '幾乎沒有勝算' : `約 ${r} 成`;
  },

  startFight(a, t, mode = 'fight') {
    if (a.isPlayer) this.world.d.guide?.hint(a, 'firstFight');
    if (t.isPlayer) this.world.d.guide?.hint(t, 'firstFight');
    // 新的一場戰鬥（尚未有其他對手）才重置同步共鳴的「本場已使用」紀錄；
    // 已蓄勢的共鳴（_resonanceArmed）不受影響，可以在開戰前先蓄好。
    if (a.isPlayer && !a.targets.length) a._resonanceUsedKey = null;
    if (t.isPlayer && !t.targets.length) t._resonanceUsedKey = null;
    // 記住是誰先動手：怪物先撲向玩家（伏擊），之後被打倒時才會先昏倒；玩家自己先出手的，打倒就直接死
    if (a instanceof Npc && t instanceof Player && !t.targets.includes(a)) (a.ambushed ||= new Set()).add(t);
    if (!a.targets.includes(t)) a.targets.push(t);
    if (!t.targets.includes(a)) t.targets.push(a);
    this.world.d.formation?.onCombatStart?.(a, t);
    if (mode === 'kill') {
      a.killers.add(t);
      if (t instanceof Npc) t.killers.add(a);
    }
    if (t instanceof Npc && mode === 'kill') t.killers.add(a);
    this.world.d.login.sendVitals(a);
  },

  // U-13：連續的護主只在第一下播報，其後累計，戰鬥結束時合併成一行（單機版）。
  guard(t, kind, amount, text, attacker) {
    if (this.world.pureLingjie) {
      const tally = (t.guardTally ||= {});
      if (tally[kind]) {
        tally[kind].total += amount;
        tally[kind].n += 1;
        return;
      }
      tally[kind] = { total: 0, n: 0 };
    }
    this.msg(t.room(), text, attacker, t, {}, { lv: 'minor' });
  },

  flushGuard(p) {
    if (!p.guardTally || p.isFighting?.()) return;
    for (const [kind, e] of Object.entries(p.guardTally)) if (e.n) p.tell(`{HIM}【${kind}】{NOR}其後又替你擋下 ${e.n} 次、共 ${e.total} 點傷害。\n`);
    p.guardTally = null;
  },

  stopFight(a, t) {
    a.targets = a.targets.filter((x) => x !== t);
    t.targets = t.targets.filter((x) => x !== a);
    a.killers.delete(t);
    t.killers.delete(a);
    this.world.d.formation?.onCombatEnd?.([a, t]);
    if (a.spar?.player === t) this.endSpar(a);
    else if (t.spar?.player === a) this.endSpar(t);
    this._clearAweShock(a);
    this._clearAweShock(t);
    // 戰鬥中暫停的相關廣播，戰後合併成一行。
    for (const x of [a, t]) if (x.isPlayer) { this.flushGuard(x); this.world.d.channel?.flushHeld?.(x); }
  },

  // ---------- 切磋練功：和標了 spar 的正義人物過招 ----------
  // 對方會收斂功力，用與你相當的實力出手，任一方氣血低於一半就停手，不會死、不掉寶；
  // 打完對方會指點幾句：經驗、潛能，主要武功也會長進。同一位高手要隔一段時間才能再請教。
  SPAR_COOLDOWN: 1200,

  sparCheck(p, npc) {
    const w = this.world;
    if (p.ghost) return '你現在只是一縷魂魄。';
    if (npc.room() !== p.room()) return '對方不在這裡。';
    if (npc.spar || npc.isFighting() || npc.unconscious > 0) return `${npc.name}正在和人過招，等一下吧。`;
    if (p.isFighting()) return '你正在戰鬥中，沒空切磋。';
    if (p.mech) return '駕著 MH 怎麼切磋？先下機吧。';
    if (p.wanted > 0) return `${npc.name}搖搖頭：「你身上還背著官司，我不和通緝在身的人過招。」`;
    if (p.hp < p.maxHp * 0.6) return `${npc.name}看了你一眼：「你傷還沒好，先去歇著，養好了再來。」`;
    const until = p.sparCd?.[npc.protoId] || 0;
    if (until > w.pulses) {
      const min = Math.ceil((until - w.pulses) / 240);
      return `${npc.name}擺擺手：「剛才那一場你還沒消化完，過 ${min} 分鐘再來。」`;
    }
    return null;
  },

  sparRealm(L) {
    return L >= 200 ? 5 : L >= 120 ? 4 : L >= 80 ? 3 : L >= 45 ? 2 : L >= 20 ? 1 : 0;
  },

  beginSpar(p, npc) {
    const w = this.world;
    const L = Math.max(5, Math.min(npc.level, w.d.skills.power(p)));
    // 劇情檢定戰：壓制真身的功力時，也把武功與內力依等級比例壓到和玩家相當，
    // 否則十階 Boss 的空手/內功仍是 350 級，氣血再低也能一掌打穿玩家，檢定戰無法取勝。
    const duelCheck = !!w.d.story?.isDuelTarget?.(p, npc.protoId || npc.id);
    const savedSkills = duelCheck ? { ...npc.skills } : null;
    const savedMaxNeili = npc.maxNeili;
    const savedNeili = npc.neili;
    const savedBonusJing = npc.bonusJing;
    const savedEquip = duelCheck ? { ...npc.equip } : null;
    const savedAbilities = duelCheck ? npc.abilities : null;
    const savedHpMult = npc.hpMult;
    npc.spar = {
      player: p, L, level: npc.level, realm: npc.realm, dmgBonus: npc.dmgBonus, attrs: { ...npc.attrs },
      skills: savedSkills, maxNeili: savedMaxNeili, neili: savedNeili, bonusJing: savedBonusJing,
      equip: savedEquip, abilities: savedAbilities, hpMult: savedHpMult,
    };
    npc.level = L;
    npc.realm = this.sparRealm(L);
    npc.dmgBonus = Math.round(L * 0.4);
    const base = Math.min(40, 15 + Math.floor(L / 10));
    npc.attrs = { ...npc.attrs, str: base, int: base, con: base, dex: base };
    if (duelCheck) {
      const ratio = L / Math.max(1, npc.spar.level);
      const scaled = {};
      for (const [k, v] of Object.entries(npc.skills || {})) scaled[k] = typeof v === 'number' ? Math.max(1, Math.round(v * ratio)) : v;
      npc.skills = scaled;
      npc.bonusJing = Math.round((savedBonusJing || 0) * ratio);
      npc.maxNeili = Math.max(10, Math.round(L * 10));
      npc.neili = npc.maxNeili;
      // 檢定戰只比功力與招式：收起真身的神兵、防具與 Boss 絕招加成，讓中段玩家有機會取勝。
      npc.equip = {};
      npc.abilities = [];
      npc.hpMult = 1;
      npc.dmgBonus = 0;
    }
    npc.hp = npc.maxHp;
    p.act(`${p.name}對著${npc.name}抱拳說道：「請前輩指教！」\n`, `你對著${npc.name}抱拳說道：「請前輩指教！」\n`);
    npc.say(L < npc.spar.level ? '好，我只用與你相當的功力，你儘管出招。' : '好，讓我看看你的本事。');
    this.startFight(p, npc, 'fight');
  },

  endSpar(npc) {
    const w = this.world;
    const s = npc.spar;
    if (!s) return;
    const p = s.player;
    const playerLost = p.hp < p.maxHp * 0.5 || p.unconscious > 0;
    const npcThreshold = w.d.story?.sparThreshold?.(p, npc.protoId || npc.id) ?? 0.5;
    const npcLost = npc.hp <= npc.maxHp * npcThreshold || npc.unconscious > 0;
    // 收回配合的功力，回到原本的模樣
    npc.spar = null;
    npc.level = s.level;
    npc.realm = s.realm;
    npc.dmgBonus = s.dmgBonus;
    npc.attrs = s.attrs;
    if (s.skills) npc.skills = s.skills;
    if (s.maxNeili !== undefined) npc.maxNeili = s.maxNeili;
    if (s.neili !== undefined) npc.neili = s.neili;
    if (s.bonusJing !== undefined) npc.bonusJing = s.bonusJing;
    if (s.equip) npc.equip = s.equip;
    if (s.abilities) npc.abilities = s.abilities;
    if (s.hpMult !== undefined) npc.hpMult = s.hpMult;
    npc.unconscious = 0;
    npc.busy = 0;
    npc.hp = npc.maxHp;
    p.sparCd ||= {};
    if (!playerLost && !npcLost) {
      // 中途離開或逃跑：沒有指點，稍等一下就能再來
      p.sparCd[npc.protoId] = w.pulses + 240;
      if (p.room() === npc.room()) p.tell(`${npc.name}收了招：「這就不打了？也好，改天再來。」\n`);
      return;
    }
    p.sparCd[npc.protoId] = w.pulses + this.SPAR_COOLDOWN;
    this.sparReward(p, npc, s.L, npcLost && !playerLost);
    // 劇情檢定戰：玩家在切磋中獲勝才推進 duel 步驟（輸掉／中途逃走都不算）。
    if (npcLost && !playerLost) w.d.story?.onSparWin?.(p, npc);
  },

  sparReward(p, npc, L, won) {
    const w = this.world;
    const S = w.d.skills;
    const exp = Math.round((10 + L * L * 1.5) * (won ? 0.5 : 0.25) * (w.d.nation?.expBonus(p) || 1));
    const pot = Math.round(exp / 2) + 1;
    p.exp += exp;
    p.pot = Math.min(this.potCap(p), p.pot + pot);
    // 指點：攻擊用的基本功與激發的特殊功進一大截，輕功、招架、內功也有長進（只限已經會的功夫）；
    // 基本功、特殊功都是原本的 COMBAT_MULT 倍；雙手兵器時兩手的武功都算攻擊用的
    const main = S.attackCats(p).flatMap((cat) => [cat, ...S.list(p, cat)]);
    const side = ['dodge', ...S.list(p, 'dodge'), 'parry', ...S.list(p, 'parry'), 'force', ...S.list(p, 'force')];
    const trained = [];
    for (const k of [...new Set([...main, ...side])]) {
      if (!S.def(k) || !((p.skills[k] || 0) > 0 || (p.pts?.[k] || 0) > 0)) continue;
      const share = main.includes(k) ? (won ? 0.2 : 0.1) : won ? 0.12 : 0.06;
      S.improve(p, k, Math.max(1, Math.round(S.need(p.skills[k] || 0) * share)) * S.COMBAT_MULT);
      trained.push(S.name(k));
    }
    const line = won
      ? (npc.proto?.sparWin || '好！這幾招使得漂亮。記住剛才的感覺，回去多練。')
      : (npc.proto?.sparLose || '不錯了，只是出手還太急。看清楚對手再動，才不會被我抓到破綻。');
    npc.say(line);
    p.tell(`{HIG}${won ? '你在切磋中勝了一場！' : '這一場你輸了，但收穫不小。'}${npc.name}的指點讓你獲得 ${exp} 點經驗、${pot} 點潛能${trained.length ? `，${trained.join('、')}都有長進` : ''}。{NOR}\n`);
    w.d.login.sendVitals(p);
  },

  // 這場是不是拚命的：自己要殺對方，或對方是要你命的怪物（被主動追殺時你也可以取牠的命）
  lethal(a, t) {
    return a.killers.has(t) || (t instanceof Npc && t.killers.has(a));
  },

  stopAll(a) {
    for (const t of [...a.targets]) this.stopFight(a, t);
    for (const l of this.world.livings) {
      if (l.targets.includes(a)) this.stopFight(l, a);
    }
    a.targets = [];
    a.killers.clear();
  },

  // 每 2 秒一回合
  round(a) {
    const room = a.room();
    a.targets = a.targets.filter((t) => t.env && t.room() === room && !t.dead);
    // 切磋的對手不見了（離開、斷線）：收招
    if (a.spar && !a.targets.includes(a.spar.player)) this.endSpar(a);
    if (!a.targets.length) {
      a.killers.clear();
      return;
    }
    if (a.busy > 0 || a.unconscious > 0) return;
    // v118 元罡罩 3 回合倒數（護罡期間全傷減免 45% 並免疫控場）。
    if (a.isPlayer) { try { this.world.d.lingjie?.tickAbyssTurn?.(a); } catch (err) { swallow('combat.round', err); /* v118 選配 */ } }
    // v117 震撼失神（awe_shock）：心神劇震、驚呆失神；無視一般物理掙脫。每回合消耗 1 回，期滿回神。
    if (a.fiveElementSeal?.rounds > 0) {
      a.fiveElementSeal.rounds--;
      if (a.fiveElementSeal.rounds <= 0) delete a.fiveElementSeal;
    }
    if (a.aweShock?.type === AWE_SHOCK_TYPE && a.aweShock.rounds > 0) {
      const sh = a.aweShock;
      sh.rounds--;
      if (sh.rounds <= 0) {
        const lab = sh.label || '震撼失神';
        delete a.aweShock;
        if (a.stunType === AWE_SHOCK_TYPE) delete a.stunType;
        if (a.isPlayer) a.tell(`{HIY}你從【${lab}】的震撼失神中回過神來，重新掌握了身體！{NOR}\n`);
        else if (a.room?.()) this.msg(a.room(), `{HIC}$n從【${lab}】的震撼失神中回過神來。{NOR}`, a, a);
      } else if (a.isPlayer) {
        a.tell(`{HIY}你仍陷於【${sh.label || '震撼失神'}】的震撼失神中（剩 ${sh.rounds} 回合），動彈不得！{NOR}\n`);
      }
      return;
    }
    // 拚命的戰鬥裡，有人昏倒就先補上致命的一擊，免得他醒來又爬起來
    let t = a.targets.find((x) => x.unconscious > 0 && this.lethal(a, x)) || a.targets.find((x) => x.unconscious <= 0) || a.targets[0];
    if (t.unconscious > 0) {
      if (this.lethal(a, t)) {
        this.msg(room, '{HIR}$N趁$n昏迷不醒，下了殺手！{NOR}', a, t);
        return this.die(t, a);
      }
      this.stopFight(a, t);
      return;
    }
    // v136 四魔禁制：若跨越完整回合未被擊中則自動遞減清除。
    if (a.debuffs?.liujiSeal?.rounds > 0) {
      const age = (this.world?.pulses || 0) - (Number(a.debuffs.liujiSeal.appliedAt) || 0);
      if (age >= 10) {
        a.debuffs.liujiSeal.rounds--;
        if (a.debuffs.liujiSeal.rounds <= 0) delete a.debuffs.liujiSeal;
      }
    }
    // v136 六魔・賞弱：每回合戰鬥 heart_beat 觸發回復（未命中／遭閃避仍正常回復）。
    if (a.isPlayer) { try { this.world.d.pet?.onCombatTick?.(a); } catch (err) { swallow('combat.round', err); /* 選配 */ } }
    if (a instanceof Npc && a.abilities.length && this.useAbility(a, t)) return;
    this.attack(a, t);
    if (t.dead || !a.env) return;
    this.martialFollow(a, t);
    if (t.dead || !a.env) return;
    const extra = (attrOf(a, 'dex') - attrOf(t, 'dex')) / 100 + (this.world.d.items?.bonus(a, 'extra') || 0) / 100;
    if (extra > 0 && this.world.rng.chance(extra) && t.unconscious <= 0 && a.targets.includes(t)) this.attack(a, t);
    // v2.5：五子同心魔是 deploy 的操縱類實體，由實體本身在主人回合中自行施展五魔合擊；
    // 它不佔用角色技能表、不靠角色武器，也不依賴角色是否學過任何「五子同心魔」技能。
    if (a instanceof Player && !a.unconscious && !a.dead && a.env && a.targets.length) this.deployedEntityRound(a);
    if (a instanceof Player && !a.unconscious && !a.dead && a.env && a.targets.length) {
      try { this.world.d.fanren?.treasureRound?.(a, this); } catch (err) { swallow('combat.round', err); /* 法寶選配 */ }
    }
    // 撐招檢定：玩家在自己的回合結束時仍站著、且對手仍在場，才計入一回合。
    if (a instanceof Player && !a.unconscious && !a.dead && a.env) {
      const live = a.targets.filter((x) => x && !x.dead && x.env);
      if (live.length) this.world.d.story?.onCombatRound?.(a, live);
    }
  },

  // 部署實體與隨行道侶自動出擊：第 1–5 槽（五子同心魔／掌門身外化身／曲魂／其餘傀儡）每回合隨機取 3 槽出擊，之後為隨行雙修道侶（5 槽隨機 2 位）。
  // 傀儡／化身／曲魂於攻伐模式全力出擊；替劫模式降為七成威力，並在 receiveDamage 中替主人代承部分傷害。
  deployedEntityRound(a) {
    if (!a?.targets?.length) return false;
    const t = a.targets.find((x) => x && x.env && !x.dead && x.unconscious <= 0 && x.room() === a.room());
    if (!t) return false;
    let acted = false;
    const slotActions = [];
    const r = this.world.d.fanren?.wuziAuto?.(a, t, this);
    if (r) {
      slotActions.push(() => {
        if (r.msg) this.msg(a.room(), r.msg, a, t);
        if (!r.skip && r.dmg > 0) {
          this.receiveDamage(t, r.dmg, a, { cat: 'unarmed', source: 'deployed-entity', entity: 'wuzi-tongxinmo', fx: { cat: 'unarmed', special: r.skill } });
          if (a.wuziUpgraded && !t.dead && t.unconscious <= 0) this.triggerWuxingAwe(a, t);
          acted = true;
        }
      });
    }
    const avList = this.world.d.fanren?.avatarAuto?.(a, t, this) || [];
    for (const av of avList) {
      if (!av) continue;
      slotActions.push(() => {
        if (av.msg) this.msg(a.room(), av.msg, a, t);
        if (!av.skip && av.dmg > 0) {
          this.receiveDamage(t, av.dmg, a, { cat: av.cat || 'spells', source: 'avatar-entity', entity: av.protoId, fx: { cat: av.cat || 'spells', special: av.skill } });
          acted = true;
        }
      });
    }
    const qh = this.world.d.renjie?.quhunAuto?.(a, t, this);
    if (qh) {
      slotActions.push(() => {
        if (qh.msg) this.msg(a.room(), qh.msg, a, t);
        if (!qh.skip && qh.dmg > 0) {
          const cat = qh.cat || 'unarmed';
          this.receiveDamage(t, qh.dmg, a, {
            cat, source: 'quhun-entity', entity: 'quhun',
            ...(qh.skill ? { fx: { cat, special: qh.skill } } : {}),
          });
          acted = true;
        }
      });
    }
    const ppList = this.world.d.fanren?.puppetAuto?.(a, t, this) || [];
    for (const pp of ppList) {
      if (!pp) continue;
      slotActions.push(() => {
        if (pp.msg) this.msg(a.room(), pp.msg, a, t);
        if (!pp.skip && pp.dmg > 0) {
          const cat = pp.cat || 'unarmed';
          this.receiveDamage(t, pp.dmg, a, {
            cat, source: 'puppet-entity', entity: pp.unit,
            ...(pp.skill ? { fx: { cat, special: pp.skill } } : {}),
          });
          acted = true;
        }
      });
    }
    // 5 槽隨機洗牌，每回合隨機取最多 3 槽出擊（DEPLOY_ACTIVE_PER_ROUND）
    for (let i = slotActions.length - 1; i > 0; i--) {
      const j = this.world?.rng?.int ? this.world.rng.int(i + 1) : Math.floor(Math.random() * (i + 1));
      [slotActions[i], slotActions[j]] = [slotActions[j], slotActions[i]];
    }
    for (const act of slotActions.slice(0, DEPLOY_ACTIVE_PER_ROUND)) {
      if (t.dead || !t.env) break;
      act();
    }
    // 5. 隨行雙修道侶輪番協戰
    const ptList = (!t.dead && t.env) ? (this.world.d.partner?.partnerAuto?.(a, t, this) || []) : [];
    for (const pt of ptList) {
      if (!pt || t.dead || !t.env) break;
      if (pt.msg) this.msg(a.room(), pt.msg, a, t);
      if (!pt.skip && pt.dmg > 0) {
        const cat = pt.cat || 'spells';
        this.receiveDamage(t, pt.dmg, a, {
          cat, source: 'partner-entity', entity: pt.id,
          ...(pt.skill ? { fx: { cat, special: pt.skill } } : {}),
        });
        acted = true;
      }
    }
    return acted;
  },

  // 北冥神功、吸星大法、乾坤大挪移、斗轉星移的發動機率：功夫越高越容易，三成起、200 級時五成
  procChance(l, skill) {
    return 0.3 + 0.2 * Math.min(1, (l.skills?.[skill] || 0) / 200);
  },

  // 防守方是否發動某門激發中的神功
  procs(t, slot, skill) {
    const cur = t.defending?.[slot] ?? t.enabled?.[slot];
    return cur === skill && this.world.rng.chance(this.procChance(t, skill));
  },

  // ---------- 輕功／招架的成功率 ----------
  // 每一門激發中的功夫各有自己的成功率（用這門的等級算），多門時加總：A 30% + B 20% + C 15% = 65%（上限見 defenseCap）。
  // 等級低的副功夫依「本身等級 ÷ 最高那門等級」打折，免得一堆一級的功夫也能疊上去。
  // 同門派的內功有激發時，這門的成功率再乘上內功加成；攻擊方用的招式若有同門派內功加成，防守成功率反過來除以它。
  // 回傳 { total, parts: [{ sp, chance }] }；成功後再依各門成功率高低抽一門出來應對。
  defenseChance(a, t, slot, ap, atkBoost = 1) {
    const w = this.world;
    const S = w.d.skills;
    const L = S.list(t, slot);
    const nb = this.neiliBonus(t);
    const extra = slot === 'dodge' ? (w.d.items?.bonus(t, 'dodge') || 0) : 0;
    const attr = slot === 'dodge' ? attrOf(t, 'dex') : attrOf(t, 'str') / 2;
    const guard = slot === 'parry' && t.guard > 0 ? 2 : 1;
    const power = (lv, sp) => (lv + extra) * 2 * (slot === 'dodge' ? (S.def(sp)?.dodgeBonus || 1) : 1) + attr + nb;
    const one = (p, sp) => (DEFENSE * guard * p) / (ap + p) * S.forceBoost(t, sp) / atkBoost;
    let parts;
    if (L.length <= 1 || !t.isPlayer) {
      const sp = L.length > 1 ? S.pick(t, slot) : L[0] || null;
      parts = [{ sp, chance: one(power(S.eff(t, slot), sp), sp) }];
    } else {
      const base = S.basicEff(t, slot) + (t.buffs?.[slot]?.amount || 0);
      const top = Math.max(1, ...L.map((sp) => t.skills[sp] || 0));
      parts = L.map((sp) => {
        const lv = t.skills[sp] || 0;
        return { sp, chance: one(power(base + lv, sp), sp) * (lv / top) };
      });
    }
    const total = Math.min(this.defenseCap(a, t), parts.reduce((s, x) => s + x.chance, 0));
    return { total, parts };
  },

  // 每一層（輕功、招架）成功率的上限：防守方 t 對上攻擊方 a，同等級 85%，對手每高 1 級 −3%、每低 1 級 +3%
  defenseCap(a, t) {
    const S = this.world.d.skills;
    const gap = a ? S.power(t) - S.power(a) : 0;
    return Math.max(CAP_MIN, Math.min(CAP_MAX, Math.round((MAX_DEFENSE + gap * CAP_PER_LEVEL) * 1000) / 1000));
  },

  // 持兵器時拳腳也能趁隙出手：拳腳（unarmed）有效等級越高越常補上一記（最多三成），傷害六成、不算兵器
  martialFollow(a, t) {
    if (!a.weapon() || t.dead || t.unconscious > 0 || !a.targets.includes(t) || a.busy > 0) return;
    const w = this.world;
    const S = w.d.skills;
    const lv = S.eff(a, 'unarmed');
    if (lv < 10 || !w.rng.chance(Math.min(0.3, lv / 400))) return;
    const sp = S.pick(a, 'unarmed');
    const art = sp ? `使出「${S.name(sp)}」，` : '';
    const tpl = w.rng.pick([
      `$N趁著$w逼開$n的空檔，${art}一記掃腿踢向$n的$l！`,
      `$N手中$w虛晃一招，${art}另一掌拍向$n的$l！`,
      `$N欺身而上，${art}一肘撞向$n的$l！`,
    ]);
    this.attack(a, t, { cat: 'unarmed', bare: true, mult: 0.6, tpl, skill: sp });
  },

  // 個人化訊息：攻擊者看到「你」，目標也看到「你」
  // opts.minor：沒打中的招式，簡略模式（set combat brief）下旁觀者看不到
  // opts.dmg：傷害數字，只給攻守雙方看（set numbers off 可以關掉）
  msg(room, tpl, a, t, v = {}, opts = {}) {
    if (!room) return;
    // 武器與招式各上一種顏色
    tpl = markMoves(tpl);
    const vars = { ...v };
    if (vars.w) vars.w = span(vars.w, WEAPON_COLOR);
    for (const viewer of room.livings()) {
      const party = viewer === a || viewer === t;
      if (opts.minor && !party && viewer.settings?.combat === 'brief') continue;
      let text = fill(tpl, {
        ...vars,
        N: viewer === a ? '你' : a.name,
        n: t ? (viewer === t ? '你' : t.name) : '',
        P: viewer === a ? '你' : pronoun(a),
        p: t ? (viewer === t ? '你' : pronoun(t)) : '',
      });
      if (opts.dmg && party && viewer.settings?.numbers !== false) text += ` {WHT}(${viewer === t ? '-' : ''}${opts.dmg}){NOR}`;
      const line = resolveSpans(text) + '\n';
      // 圖形版：連同重要程度送出，由畫面決定逐行顯示或合併；文字內容相同
      if (viewer.session?.conn.gfx) viewer.session.data('fightText', { text: line, level: opts.lv || (opts.big || !(opts.dmg || opts.minor) ? 'major' : 'normal') });
      else viewer.tell(line);
    }
  },

  // 內力加成：目前內力的平方根，同時加在攻擊、閃避、招架上（不消耗內力；被吸走內力的一方攻防也跟著下降）
  neiliBonus(l) {
    return Math.sqrt(Math.max(0, l.neili || 0));
  },

  attackPower(a, cat) {
    let ap = this.world.d.skills.eff(a, cat) * 2 + (cat === 'spells' ? attrOf(a, 'int') : attrOf(a, 'str')) + Math.cbrt(Math.max(0, a.exp)) + this.neiliBonus(a);
    if (a.isPlayer && this.world.d.fatima?.present(a)) ap *= 1.1;
    return ap;
  },

  // 多兵器（六類御寶槽）：指定類別（絕招）就用那類兵器；否則依御使順序輪流出招。
  // 回傳這一擊用的兵器（空手回傳 null）
  pickHand(a, opts = {}) {
    const ws = a.weapons?.() || [];
    if (!ws.length) return null;
    if (ws.length === 1) return ws[0];
    if (opts.cat) return ws.find((x) => x.weapon.skill === opts.cat) || ws[0];
    const i = a._nextWeaponIdx || 0;
    a._nextWeaponIdx = (i + 1) % ws.length;
    return ws[i % ws.length];
  },

  // 單次攻擊；opts.mult 傷害倍率、opts.tpl 自訂敘述、opts.noDefense 不能閃避招架、opts.skill 這一招用哪一門特殊功、opts.cat 指定類別
  // 戰鬥中自然提升：基本功與這一招實際用到的特殊功夫都加點（同一個點數、COMBAT_MULT 倍）。
  // 特殊功夫和 practice 一樣，要比基本功低才練得上去。
  combatGain(l, cat, sp, n) {
    const S = this.world.d.skills;
    S.improve(l, cat, n);
    const d = sp && sp !== cat && S.def(sp);
    if (d?.type === 'special' && (l.skills[sp] || 0) > 0 && (l.skills[sp] || 0) < (l.skills[cat] || 0)) S.improve(l, sp, n);
  },

  attack(a, t, opts = {}) {
    const w = this.world;
    if (w.d.mecha && (a.mech || t.mech)) return w.d.mecha.attack(a, t, opts);
    const S = w.d.skills;
    const rng = w.rng;
    const room = a.room();
    // 雙手兵器左右手輪流出招：這一擊只寫這隻手的兵器，用這把兵器的武功（劍用劍法、刀用刀法）
    const hand = opts.bare ? a.weapon() : this.pickHand(a, opts);
    const cat = opts.cat || (!opts.bare && hand?.weapon ? hand.weapon.skill : S.attackCat(a));
    const vars = { w: hand ? hand.name : '雙手', l: S.bodyPart() };
    // 這一招由哪一門使出（同類激發多門時隨機）；同門派的內功有激發就加成這一招的成功率
    const sp = opts.skill !== undefined ? opts.skill : S.pick(a, cat);
    const atkBoost = S.forceBoost(a, sp);
    const ap = this.attackPower(a, cat);
    // v94：凡修大境界戰鬥壓制（L459+ 才生效；L1–458 維持 1）。
    const lvFactor = damageFactor(a, t);
    // 輕功、招架同時激發多門時成功率加總；由哪一門應對依各門成功率高低抽出（神功的發動也看這一門）
    const dodge = this.defenseChance(a, t, 'dodge', ap, atkBoost);
    const parry = this.defenseChance(a, t, 'parry', ap, atkBoost);
    if (t.isPlayer) {
      const jd = w.d.jobtree?.dodgeBonus?.(t) || 0;
      const ld = w.d.pet?.dodgeBonus?.(t) || 0;
      const hpPen = w.d.pet?.enemyHitPenalty?.(t) || 0;
      const extra = jd + ld + hpPen;
      if (extra) dodge.total = Math.min(0.95, dodge.total + extra);
    }
    t.defending = { dodge: S.weightedPick(dodge.parts), parry: S.weightedPick(parry.parts) };
    const tpl = opts.tpl || S.attackAction(a, cat, sp);
    // 斗轉星移（防守方激發在輕功）：閃開對方的絕招，並用對方那一招的五成力道反擊回去（反彈的是對方的招式，不是自己的）
    if (opts.special && this.procs(t, 'dodge', 'douzhuan-xingyi')) {
      const would = this.mitigate(this.baseDamage(a, cat) * (opts.mult || 1) * (0.7 + rng.random() * 0.6) * lvFactor, t);
      const back = Math.max(1, Math.round(would * 0.5));
      const move = typeof opts.special === 'string' ? `【${opts.special}】` : '這一招';
      this.msg(room, `${tpl}{HIC}但$n身形一轉，使出「斗轉星移」，$N的${move}落了空，反被原式奉還，五成力道打回$N自己身上！{NOR}`, a, t, vars, { dmg: back });
      this.receiveDamage(a, back, t);
      return { result: 'reflect', dmg: back };
    }
    const fx = { cat, sp, special: opts.special }; // 畫面事件用
    let result;
    if (!opts.noDefense && rng.random() < dodge.total) result = 'dodge';
    else if (!opts.noDefense && rng.random() < parry.total) result = 'parry';
    else result = 'hit';

    if (result === 'dodge') {
      w.d.view?.attack(a, t, fx, 'dodge');
      this.msg(room, `${tpl}${S.dodgeMsg(t, t.defending.dodge)}`, a, t, vars, { minor: true, big: !!opts.special });
      if (t.isPlayer && rng.chance(0.3)) this.combatGain(t, 'dodge', t.defending.dodge, (1 + rng.int(3)) * S.COMBAT_MULT);
      return { result };
    }
    if (result === 'parry') {
      // 招架敘述裡的 $w 是防守方自己的兵器，先換掉（其他 $n 之類的留給 msg 依觀看者代換）
      // 雙手兵器時，用和這門招架功夫同類的那一把（劍法招架就寫劍）
      const pcats = S.def(t.defending.parry)?.cats || [];
      const pw = (t.weapons?.() || []).find((x) => pcats.includes(x.weapon.skill)) || t.weapon();
      const own = S.parryMsg(t, t.defending.parry).replace(/\$w/g, span(pw ? pw.name : '雙手', WEAPON_COLOR));
      w.d.view?.attack(a, t, fx, 'parry');
      this.msg(room, `${tpl}${own}`, a, t, vars, { minor: true, big: !!opts.special });
      if (t.isPlayer && rng.chance(0.3)) this.combatGain(t, 'parry', t.defending.parry, (1 + rng.int(3)) * S.COMBAT_MULT);
      return { result };
    }
    let base = this.baseDamage(a, cat, opts.bare);
    if (a.enforce > 0 && a.neili >= a.enforce) {
      a.neili -= a.enforce;
      base += a.enforce;
    }
    const I = w.d.items;
    const critChance = (I?.bonus(a, 'crit') || 0) / 100 + (a.isPlayer ? (w.d.jobtree?.critChance?.(a) || 0) + (w.d.pet?.critBonus?.(a) || 0) : 0);
    const crit = critChance > 0 ? rng.chance(Math.min(0.9, critChance)) : false;
    const critFactor = crit ? 2 * (a.isPlayer ? (w.d.jobtree?.critMult?.(a) || 1) : 1) : 1;
    let dmg = this.mitigate(base * (opts.mult || 1) * critFactor * (0.7 + rng.random() * 0.6), t, I?.bonus(a, 'pierce') || 0);
    // 套用等級／大境界係數後再進護符、防禦、乾坤大挪移等減傷；保持至少 1 點。
    dmg = Math.max(1, Math.round(dmg * lvFactor));
    const ward = I?.bonus(t, 'ward') || 0;
    if (ward) dmg = Math.max(1, Math.round(dmg * (1 - Math.min(40, ward) / 100)));
    if (t.guard > 0) dmg = Math.max(1, Math.round(dmg / 2));
    // 乾坤大挪移：之前卸開蓄著的力道，疊加在這一擊上
    const released = a.nuoyi > 0 ? a.nuoyi : 0;
    if (released) {
      dmg += released;
      a.nuoyi = 0;
    }
    // 乾坤大挪移（防守方激發在招架）：七成力道卸開、蓄到自己下一擊，只受三成
    let stored = 0;
    if (this.procs(t, 'parry', 'qiankun-danuoyi')) {
      stored = Math.round(dmg * 0.7);
      dmg = Math.max(1, dmg - stored);
      t.nuoyi = Math.min(t.maxHp, (t.nuoyi || 0) + stored);
    }
    const fm = w.d.formation?.attackDamage?.(a, t, dmg);
    if (fm) {
      dmg = fm.dmg;
      if (fm.note) this.msg(room, fm.note, a, t, vars, { minor: true });
    }
    // v99：苦境辟邪神雷 +40%（棄天帝／異度魔界等魔類目標；需已學或已激發辟邪神雷）。
    const bixie = bixieMultiplier(a, t);
    if (bixie > 1) dmg = Math.max(1, Math.round(dmg * bixie));
    // 靈界續作：驚蟄法相、梵聖涅槃三變、法體雙修等實戰增傷（非靈界玩家為 1）。
    let lingjieMult = 1;
    try { if (w.d.lingjie?.isActive?.(a)) lingjieMult = w.d.lingjie.damageMultiplier(a, t); } catch (err) { swallow('combat.attack', err); lingjieMult = 1; }
    if (lingjieMult !== 1) dmg = Math.max(1, Math.round(dmg * lingjieMult));
    // v2.1 法體雙修：純法修、純體修與法體共鳴的攻防加成（舊世界／未入靈界玩家為 1）。
    try {
      const bodyMult = w.d.body?.outgoingMultiplier?.(a, t, cat) || 1;
      if (bodyMult !== 1) dmg = Math.max(1, Math.round(dmg * bodyMult));
    } catch (err) { swallow('combat.attack', err); /* 法體模組選配 */ }
    // v115 主戰靈寵：靈寵與 4 格專屬裝備的攻擊／法術大招加成（無主戰靈寵為 1）。
    try {
      const petMult = w.d.pet?.outgoingMultiplier?.(a, t, cat) || 1;
      if (petMult !== 1) dmg = Math.max(1, Math.round(dmg * petMult));
    } catch (err) { swallow('combat.attack', err); /* 靈寵模組選配 */ }
    // v116 女修雙修反哺／人界跟班靈寵／噬靈天火（未啟用時皆為 1）。
    for (const key of ['partner', 'renjie', 'flame']) {
      try {
        const m = w.d[key]?.outgoingMultiplier?.(a, t, cat) || 1;
        if (Number.isFinite(m) && m > 0 && m !== 1) dmg = Math.max(1, Math.round(dmg * m));
      } catch (err) { swallow('combat.attack', err); /* v116 選配 */ }
    }
    // v118 全階段傀儡：魔晶傀儡魔晶重斬／元後傀儡／紫血傀儡出戰增幅。
    try {
      const pm = w.d.fanren?.puppetOutgoingMultiplier?.(a, t, cat) || 1;
      if (Number.isFinite(pm) && pm > 0 && pm !== 1) dmg = Math.max(1, Math.round(dmg * pm));
    } catch (err) { swallow('combat.attack', err); /* v118 選配 */ }
    // v135 雙修同源靈根共鳴增傷（依技能／法寶元素屬性）。
    if (a.isPlayer && w.d.partner?.rootDamageMultiplier) {
      try {
        const sDef = w.d.skills?.def?.(sp);
        const elem = opts.element || sDef?.element || w.d.partner.inferElement?.(`${sp || ''} ${sDef?.name || ''} ${opts.special || ''}`);
        if (elem) {
          const rm = w.d.partner.rootDamageMultiplier(a, elem);
          if (Number.isFinite(rm) && rm > 1) dmg = Math.max(1, Math.round(dmg * rm));
        }
      } catch (err) { swallow('combat.attack', err); /* 選配 */ }
    }
    // v136 四魔・福貧「四魔禁制」：目標防禦下降 15%（實際傷害 +15%），結算後遞減並清除。
    if (t.debuffs?.liujiSeal?.rounds > 0) {
      const pen = Number(t.debuffs.liujiSeal.defPenalty) || 0.15;
      dmg = Math.max(1, Math.round(dmg * (1 + pen)));
      t.debuffs.liujiSeal.rounds--;
      if (t.debuffs.liujiSeal.rounds <= 0) delete t.debuffs.liujiSeal;
    }
    // v138 原著法寶／裝備特效：破盾穿透、寒冰／重水增傷、歲月遲滯、魔祖吸血。
    if (a.isPlayer && I?.bonus) {
      const sb = Number(I.bonus(a, 'shieldBreak')) || 0;
      if (sb > 0) dmg = Math.max(1, Math.round(dmg * (1 + Math.min(0.45, sb * (t.guard > 0 ? 1.5 : 0.6)))));
      const elemNow = opts.element || w.d.skills?.def?.(sp)?.element || w.d.partner?.inferElement?.(`${sp || ''} ${w.d.skills?.def?.(sp)?.name || ''} ${opts.special || ''}`);
      if (elemNow === 'ice') {
        const ib = Number(I.bonus(a, 'iceDmgPct')) || 0;
        if (ib > 0) dmg = Math.max(1, Math.round(dmg * (1 + ib / 100)));
      }
      if (elemNow === 'water') {
        const wb = Number(I.bonus(a, 'waterDmgPct')) || 0;
        if (wb > 0) dmg = Math.max(1, Math.round(dmg * (1 + wb / 100)));
      }
      const ts = Number(I.bonus(a, 'timeSlow')) || 0;
      if (ts > 0 && t && !t.dead && rng.chance(0.22)) {
        t.busy = Math.max(Number(t.busy) || 0, 1);
      }
      const ls = Number(I.bonus(a, 'lifeSteal')) || 0;
      if (ls > 0 && a.hp > 0) a.hp = Math.min(a.maxHp, a.hp + Math.ceil(dmg * ls));
    }
    this.msg(room, `${tpl}${crit ? '{HIY}【暴擊】{NOR}' : ''}${released ? `{HIY}【挪移之力 +${released}】{NOR}` : ''}${this.hitText(dmg, t)}${t.guard > 0 ? '（防禦擋下了一半的力道）' : ''}`, a, t, vars, { dmg, big: !!opts.special || crit });
    // v135 六極化身：四魔禁制命中觸發（六魔賞弱回復已移至 round() 每回合結算）。
    try { w.d.pet?.onAttackEffect?.(a, t, this); } catch (err) { swallow('combat.attack', err); /* 選配 */ }
    // v154 人界靈寵：出戰中的人界原著靈寵主動觸發神通。
    try { w.d.renjie?.humanPetAttack?.(a, t, this); } catch (err) { swallow('combat.renjiePet', err); /* 選配 */ }
    if (stored) this.msg(room, `{HIC}$n運起「乾坤大挪移」，將七成力道（${stored}）卸開、蓄在掌中，只受了三成。{NOR}`, a, t);
    const leech = I?.bonus(a, 'leech') || 0;
    if (leech && a.hp > 0) a.hp = Math.min(a.maxHp, a.hp + Math.ceil((dmg * leech) / 100));
    if (a.isPlayer && rng.chance(0.25)) this.combatGain(a, cat, sp, (1 + rng.int(3)) * S.COMBAT_MULT);
    w.d.cultivate?.absorb(a, t);
    this.receiveDamage(t, dmg, a, { crit, cat, fx: { ...fx, crit } });
    if (a.isPlayer && t && !t.dead && t.env) this.maybeAweShockOnAttack(a, t, opts);
    if (a.isPlayer) w.d.jobtree?.onDealDamage?.(a, t, dmg);
    if (a.isPlayer) w.d.enchant?.onHit?.(a, t, dmg, { crit, cat });
    return { result, dmg };
  },

  // ---------- v117 震撼失神（awe_shock）控場 ----------
  isAweShocked(t) {
    return !!(t?.aweShock && t.aweShock.type === AWE_SHOCK_TYPE && t.aweShock.rounds > 0);
  },
  aweShockRemaining(t) {
    return this.isAweShocked(t) ? t.aweShock.rounds : 0;
  },
  _clearAweShock(t) {
    if (!t) return;
    if (t.aweShock) delete t.aweShock;
    if (t.stunType === AWE_SHOCK_TYPE) delete t.stunType;
    if (t.fiveElementSeal) delete t.fiveElementSeal;
  },
  applyAweShock(t, a, kind = 'wuxing', opts = {}) {
    if (!t || t.dead || t.unconscious > 0) return false;
    if (this.isAweShocked(t)) return false;
    // v118 元罡罩開啟期間免疫多數負面控場（震撼失神／五行封禁）。
    if (t.isPlayer) {
      try { if (this.world.d.lingjie?.immuneControl?.(t)) return false; } catch (err) { swallow('combat.applyAweShock', err); /* v118 選配 */ }
    }
    const rounds = Number(opts.rounds) || AWE_SHOCK_ROUNDS[kind] || 2;
    const label = opts.label || ({ wuxing: '五色寒焰', yuanci: '元磁神光', shiling: '噬靈天火' })[kind] || '震撼失神';
    t.aweShock = {
      type: AWE_SHOCK_TYPE, stunType: AWE_SHOCK_TYPE, kind, rounds, label,
      source: a?.id || null, at: this.world?.pulses || 0,
    };
    t.stunType = AWE_SHOCK_TYPE;
    this.world.d.view?.awe(a || t, t, kind, label);
    if (kind === 'yuanci') {
      t.fiveElementSeal = { type: 'five_element_seal', rounds, at: this.world?.pulses || 0 };
    }
    return true;
  },
  _aweMsg(a, t, text) {
    const room = a?.room?.() || t?.room?.();
    if (!room) return;
    this.msg(room, text, a, t, {}, { minor: false });
  },
  _qualifiesWuxingAwe(t) {
    if (!t || t.dead) return false;
    const lvl = _effectiveLevelOf(t);
    const flags = t.flags instanceof Set ? [...t.flags] : (Array.isArray(t.flags) ? t.flags : (t.proto?.flags || []));
    const demon = flags.some((f) => ['demon', 'mo', 'moyu', 'mohua', 'yidu'].includes(f))
      || /魔修|魔道|魔門|魔门|魔族|魔君|魔祖|魔帝|元剎|元刹|古魔|魔魂|聖祖|圣祖|demon/i.test(`${t.name || ''} ${t.title || ''} ${t.protoId || ''}`);
    return demon || lvl <= 986;
  },
  triggerWuxingAwe(a, t) {
    if (!a || !t || t.dead || t.unconscious > 0) return false;
    if (!this._qualifiesWuxingAwe(t)) return false;
    const pick = this.world?.rng?.pick ? this.world.rng.pick(WUXING_FLAME_AWE) : WUXING_FLAME_AWE[0];
    if (!this.applyAweShock(t, a, 'wuxing', { rounds: 2, label: pick.name })) return false;
    this._aweMsg(a, t, `{HIM}【五色寒焰・${pick.name}】{NOR}${fillAweText(pick.text, t.name)}`);
    return true;
  },
  triggerYuanciAwe(a, t) {
    if (!a || !t || t.dead) return false;
    if (!this.applyAweShock(t, a, 'yuanci', { rounds: 3, label: '元磁神光' })) return false;
    this._aweMsg(a, t, fillAweText(YUANCI_AWE_TEXT, t.name));
    return true;
  },
  triggerShilingAwe(a, t) {
    if (!a || !t || t.dead) return false;
    const w = this.world;
    if (t.flameAweUntil && (w?.pulses || 0) < t.flameAweUntil) return false;
    if (!this.applyAweShock(t, a, 'shiling', { rounds: 3, label: '噬靈天火' })) return false;
    t.flameAweUntil = (w?.pulses || 0) + 32;
    if (a.isPlayer && Number.isFinite(a.maxNeili)) {
      const before = Number(a.neili) || 0;
      const gain = Math.max(1, Math.round(a.maxNeili * 0.1));
      a.neili = Math.min(a.maxNeili, before + gain);
      if (a.neili > before && typeof a.tell === 'function') {
        a.tell(`{HIG}噬靈天火吞噬${t.name}的法寶靈力與魔氣，為你回復 ${a.neili - before} 點內力！{NOR}\n`);
      }
    }
    this._aweMsg(a, t, fillAweText(SHILING_AWE_TEXT, t.name));
    return true;
  },
  maybeAweShockOnAttack(a, t, opts = {}) {
    if (!a?.isPlayer || !t || t.dead || t.unconscious > 0) return false;
    const sp = String(opts.skill || '');
    const name = String(opts.special || '');
    if (sp === 'yuanci-shenguang' || /元磁神光|五色元磁光|元磁神山|元磁禁錮|元磁鎮壓|元磁镇压/.test(name)) return this.triggerYuanciAwe(a, t);
    let stage = 0;
    try { stage = Number(this.world?.d?.flame?.stageOf?.(a)) || 0; } catch (err) { swallow('combat.maybeAweShockOnAttack', err); stage = 0; }
    if (stage >= 5) return this.triggerShilingAwe(a, t);
    return false;
  },
  baseDamage(a, cat, bare = false) {
    // 怪物的強度已經由等級決定，武器只算一半，免得帶把好兵器的首領傷害翻倍。
    // v110 多兵器：主兵器 100%，其餘每把折算 25%（學《百脈煉寶訣》後 35%）；總倍率上限 2.0（煉寶訣 2.4）。
    const I = this.world.d.items;
    const wps = bare ? [] : a.weapons();
    let weaponDmg = 0;
    if (wps.length) {
      const dmgOf = (wp) => (I ? I.weaponDamage(wp) : wp.weapon.damage);
      const hasLianbao = (a.skills?.['baimai-lianbao-jue'] || 0) > 0;
      const spareRatio = hasLianbao ? 0.35 : 0.25;
      const capMul = hasLianbao ? 2.4 : 2.0;
      const main = dmgOf(wps[0]);
      const extras = wps.slice(1).reduce((s, wp) => s + dmgOf(wp), 0);
      const weighted = Math.min(main * capMul, main + extras * spareRatio);
      weaponDmg = weighted * (a.isPlayer ? 1 : 0.5);
    }
    let raw = weaponDmg + (cat === 'spells' ? attrOf(a, 'int') : attrOf(a, 'str')) / 2 + this.world.d.skills.eff(a, cat) / 3 + (a.dmgBonus || 0);
    if (a.isPlayer) raw *= this.world.d.jobtree?.damageMult?.(a, cat) || 1;
    return raw * (a.enraged || 1);
  },

  // 護甲按比例減傷：ac / (ac + 50)。怪物的強度已由等級決定，身上的防具只是裝扮與掉落，不額外減傷
  mitigate(raw, t, pierce = 0) {
    const ac = t.isPlayer ? (t.ac || 0) * (1 - Math.min(80, pierce) / 100) : 0;
    return Math.max(1, Math.round(raw * (1 - ac / (ac + 50))));
  },

  hitText(dmg, t) {
    const r = dmg / Math.max(1, t.maxHp);
    if (r < 0.03) return '結果只是輕輕地碰到$n，比拍蒼蠅稍微重了點。';
    if (r < 0.07) return '結果「噗」地一聲擊中，$n痛得皺起了眉頭。';
    if (r < 0.12) return '結果一擊命中，$n悶哼一聲，退了兩步。';
    if (r < 0.2) return '{RED}結果重重地擊中，$n「哇」地一聲吐出一口鮮血！{NOR}';
    return '{HIR}結果「轟」的一聲正中要害，$n被打得倒飛出去！{NOR}';
  },

  receiveDamage(t, dmg, a, opts = {}) {
    if (this.world.d.jobtree && t.isPlayer) dmg = this.world.d.jobtree.reduceDamage(t, dmg, a);
    if (this.world.d.formation) dmg = this.world.d.formation.reduceDamage(t, dmg, a);
    // v94：所有入口的傷害先夾成有限整數；上限兼顧 1110 級 NPC 的氣血與超額擊殺，
    // 但不讓非法值（NaN／Infinity／負數）把 hp 變成 Infinity 或回血。
    let incoming = Number(dmg);
    if (!Number.isFinite(incoming) || incoming <= 0) incoming = 1;
    const hitCap = Math.min(MAX_HIT_DAMAGE, Math.max(1_000_000, (Number(t.maxHp) || 1) * 1000));
    dmg = Math.max(1, Math.min(hitCap, Math.round(incoming)));
    // v99：w-xiuzhen 丹武減傷（優先 bridge fanren 的 hybridDamageReduction／martialResistance；其他區域不受影響）。
    if (t.isPlayer) {
      const hr = hybridDamageReduction(t);
      if (hr > 0) dmg = Math.max(1, Math.round(dmg * (1 - hr)));
      // 靈界續作：玄天／真龍等防禦法相與梵聖涅槃三變減傷（未展開法相為 1）。
      let taken = 1;
      try { taken = t.world?.d?.lingjie?.combatModifiers?.(t)?.damageTakenMult || 1; } catch (err) { swallow('combat.receiveDamage', err); taken = 1; }
      if (Number.isFinite(taken) && taken > 0 && taken < 1) dmg = Math.max(1, Math.round(dmg * taken));
      try {
        const bodyTaken = t.world?.d?.body?.incomingMultiplier?.(t, a, opts) || 1;
        if (Number.isFinite(bodyTaken) && bodyTaken > 0 && bodyTaken !== 1) dmg = Math.max(1, Math.round(dmg * bodyTaken));
      } catch (err) { swallow('combat.receiveDamage', err); /* 法體模組選配 */ }
      try {
        const petTaken = t.world?.d?.pet?.incomingMultiplier?.(t, a, opts) || 1;
        if (Number.isFinite(petTaken) && petTaken > 0 && petTaken !== 1) dmg = Math.max(1, Math.round(dmg * petTaken));
      } catch (err) { swallow('combat.receiveDamage', err); /* 靈寵模組選配 */ }
      for (const key of ['flame', 'partner', 'renjie']) {
        try {
          const m = t.world?.d?.[key]?.incomingMultiplier?.(t, a, opts) || 1;
          if (Number.isFinite(m) && m > 0 && m !== 1) dmg = Math.max(1, Math.round(dmg * m));
        } catch (err) { swallow('combat.receiveDamage', err); /* v116 選配 */ }
      }
      // 法寶護體（虛天鼎、風雷翅等出手後數回合）。
      try {
        const ft = t.world?.d?.fanren?.fabaoIncomingMultiplier?.(t) || 1;
        if (ft > 0 && ft < 1) dmg = Math.max(1, Math.round(dmg * ft));
      } catch (err) { swallow('combat.receiveDamage', err); /* 法寶選配 */ }
      // v118 魔晶傀儡盾牆／紫血傀儡護甲減傷。
      try {
        const pt = t.world?.d?.fanren?.puppetIncomingMultiplier?.(t, a, opts) || 1;
        if (Number.isFinite(pt) && pt > 0 && pt !== 1) dmg = Math.max(1, Math.round(dmg * pt));
      } catch (err) { swallow('combat.receiveDamage', err); /* v118 選配 */ }
    }
    // 法提瑪共鳴代償防禦：玩家在 MH 上、已蓄勢 guard，且這一擊本來會令氣血歸零時，
    // 由光盾承傷並保留 1 點氣血＋回復部分氣血（mecha.triggerGuard 會消耗共鳴與冷卻）。
    if (t.isPlayer && t.mech && t.hp - dmg <= 0 && this.world.d.mecha?.armedResonance?.(t, 'guard')) {
      const g = this.world.d.mecha.triggerGuard(t);
      if (g) {
        this.msg(t.room(), `{HIM}${g.label}！${t.name}的座機與法提瑪的共鳴化為光盾，致命傷被硬生生抵銷！{NOR}`, a, t, {}, { minor: true });
        return;
      }
    }
    // v2.5：五子同心魔「替劫」模式由實體獨立 HP 代主人承受部分傷害（最多 35%），
    // 不是玩家技能或護盾；實體 HP 耗盡後不再代承，直到收回再重新 deploy。
    if (t.isPlayer) {
      const absorbed = this.world.d.fanren?.wuziIntercept?.(t, dmg) || 0;
      if (absorbed > 0) {
        const wzName = this.world.d.fanren?.wuziName?.(t) || '五子同心魔';
        dmg = Math.max(1, dmg - absorbed);
        this.world.d.view?.guard(t, 'wuzi', absorbed);
        this.guard(t, `${wzName}・替劫`, absorbed, `{HIM}【${wzName}・替劫】{NOR}五子魔幡一展，實體替「${t.name}」承受了 ${absorbed} 點傷害！`, a);
      }
    // v116 曲魂：出戰時主動替主角承擔 30% 近戰傷害（扣曲魂實體 HP）。
    if (t.isPlayer) {
      const qhAbsorbed = this.world.d.renjie?.quhunAbsorb?.(t, dmg) || 0;
      if (qhAbsorbed > 0) {
        dmg = Math.max(1, dmg - qhAbsorbed);
        this.world.d.view?.guard(t, 'quhun', qhAbsorbed);
        this.guard(t, '曲魂護主', qhAbsorbed, `{HIM}【曲魂護主】{NOR}曲魂踏前一步，替「${t.name}」承擔了 ${qhAbsorbed} 點近戰傷害！`, a);
      }
      // v136 身外化身「替劫」代承傷害（最多 25%，扣減化身 HP）。
      const avAbs = this.world.d.fanren?.avatarIntercept?.(t, dmg);
      if (avAbs && avAbs.absorbed > 0) {
        dmg = Math.max(1, dmg - avAbs.absorbed);
        this.world.d.view?.guard(t, 'avatar', avAbs.absorbed);
        this.guard(t, '化身護主', avAbs.absorbed, `{HIM}【化身護主】{NOR}【化身】${avAbs.name}橫身擋在「${t.name}」身前，替主人承受了 ${avAbs.absorbed} 點傷害！`, a);
      }
      // v154 圭靈（玄岩龜・土屬性十級妖獸）：防禦極高，替主人硬扛 30%–40% 攻勢。
      const glAbs = this.world.d.fanren?.guilingAbsorb?.(t, dmg) || 0;
      if (glAbs > 0) {
        dmg = Math.max(1, dmg - glAbs);
        this.world.d.view?.guard?.(t, 'puppet', glAbs);
        this.guard(t, '圭靈・玄岩龜甲', glAbs, `{HIY}【圭靈・玄岩龜甲】{NOR}圭靈化出玄岩巨龜虛影，替「${t.name}」硬扛了 {HIC}${glAbs}{NOR} 點攻勢！`, a);
      }
    }
    }
    // v118：紫血傀儡反彈 20% 煞氣傷害；木生珠「不滅之體」致命傷免死一次（滿血再生）。
    if (t.isPlayer) {
      try {
        const refl = this.world.d.fanren?.puppetReflect?.(t, a, dmg) || 0;
        if (refl > 0 && a instanceof Npc && !a.dead && a.env) {
          this.msg(t.room(), `{HIM}【紫血符爆】{NOR}${t.name}的紫血傀儡血煞符陣一震，反彈 ${refl} 點煞氣傷害！`, t, a);
          this.receiveDamage(a, refl, t, { cat: 'spells', source: 'zixue-puppet' });
        }
      } catch (err) { swallow('combat.receiveDamage', err); /* v118 選配 */ }
      try {
        if (this.world.d.lingjie?.tryMushengRebirth?.(t, dmg)) return;
        if (this.world.d.partner?.tryNiepanRebirth?.(t, dmg, a)) return;
      } catch (err) { swallow('combat.receiveDamage', err); /* v118/v158 選配 */ }
    }
    // v99：記錄 NPC 受到的傷害占比（供越級跳級判定：需玩家傷害占比 ≥30%；友方模擬玩家計入其盟主）。
    if (t instanceof Npc) {
      const key = damageCreditKey(a);
      t.damageBy = t.damageBy || {};
      t.damageBy[key] = (Number(t.damageBy[key]) || 0) + dmg;
      t.damageTotal = (Number(t.damageTotal) || 0) + dmg;
    }
    t.hp -= dmg;
    if (a) this.world.d.view?.attack(a, t, opts.fx || { cat: opts.cat, special: opts.source ? true : null }, 'hit', dmg, opts.entity);
    if (t.isPlayer) this.world.d.login.sendVitals(t);
    const subdueOwner = t instanceof Npc ? (a?.isPlayer ? a : (t.spar?.player || null)) : null;
    if (subdueOwner && this.world.d.story?.isSubdueTarget?.(subdueOwner, t.protoId || t.id) && t.hp <= 0) {
      // 制服檢定：即使最後一擊超過傷害，也不可令真身死亡；夾到指定血量並由 endSpar 判定勝利。
      const thr = this.world.d.story?.sparThreshold?.(subdueOwner, t.protoId || t.id) ?? 0.2;
      t.hp = Math.max(1, Math.floor(t.maxHp * thr));
      t.knockedOut = false;
      t.unconscious = 0;
      this.msg(t.room(), `{HIR}${t.name}氣血見底，身形一軟跪倒在地——只聽得「住手！」的喝聲，他已無力再戰！{NOR}`, a, t);
      this.stopFight(a, t);
      return;
    }
    if (t.hp > 0) {
      const threshold = subdueOwner ? (this.world.d.story?.sparThreshold?.(subdueOwner, t.protoId || t.id) ?? 0.5) : 0.5;
      if (a && !this.lethal(a, t) && !t.killers.has(a) && t.hp <= t.maxHp * threshold && t.targets.includes(a)) {
        const room = t.room();
        const sparring = t.spar?.player === a || a.spar?.player === t;
        this.msg(room, sparring ? '$n收住招式，向後一躍：「好，就到這裡。」' : '$n向後一躍，拱手說道：「承讓了！」', a, t);
        this.stopFight(a, t);
        if (a.isPlayer && t instanceof Npc && !sparring) a.tell('你在切磋中佔了上風。\n');
      }
      return;
    }
    t.hp = 0;
    // 拚命的戰鬥裡，怪物被打倒：
    //   先撲向你的主動攻擊敵人——最後一擊是暴擊當場斃命；普通一擊先昏倒（下一擊才致命）；昏倒過一次、傷還沒養好的再被打倒直接死
    //   其他（包括你先出手的主動攻擊敵人）——直接死
    // 玩家被打倒照舊先昏倒，再被對方補刀
    if (a && this.lethal(a, t) && !t.isPlayer) {
      const ambusher = t.has?.('aggressive') && [...(t.ambushed || [])].some((x) => x === a || a.ally?.leader === x);
      if (!ambusher) {
        if (opts.crit) this.msg(t.room(), '{HIR}這一擊正中要害！{NOR}', a, t);
        return this.die(t, a);
      }
      if (opts.crit) {
        this.msg(t.room(), '{HIR}這一擊正中要害，$n當場斃命！{NOR}', a, t);
        return this.die(t, a);
      }
      if (t.knockedOut) {
        this.msg(t.room(), '{HIR}$n已經撐不住了，這一倒就再也沒有起來。{NOR}', a, t);
        return this.die(t, a);
      }
      t.knockedOut = true;
    }
    this.knockOut(t, a);
  },

  knockOut(t, a) {
    const room = t.room();
    t.unconscious = 4;
    t.busy = 0;
    this._clearAweShock(t);
    this.world.d.view?.down(t, a, false);
    if (room) this.msg(room, '{HIR}$n眼前一黑，腳下一個踉蹌，昏倒在地。{NOR}', a || t, t);
    for (const x of [...t.targets]) if (!this.lethal(x, t)) this.stopFight(x, t);
    if (t.isPlayer) t.tell('{HIR}你眼前一黑，什麼都不知道了……{NOR}\n');
  },

  wake(t) {
    this._clearAweShock(t);
    t.unconscious = 0;
    t.hp = Math.max(t.hp, Math.ceil(t.maxHp * 0.1));
    t.room()?.broadcast(`${t.name}慢慢睜開眼睛，清醒了過來。\n`, t);
    t.tell('你慢慢恢復了知覺，渾身疼痛。\n');
  },

  die(t, killer) {
    const w = this.world;
    const room = t.room();
    if (t.dead) return;
    // 制服（subdue）目標的保險：即使有致命傷害，也不可令其死亡；夾到規定血量並讓切磋以制服收場。
    if (t instanceof Npc) {
      const tid = t.protoId || t.id;
      let owner = null;
      if (killer?.isPlayer && w.d.story?.isSubdueTarget?.(killer, tid)) owner = killer;
      else if (t.spar?.player?.isPlayer && w.d.story?.isSubdueTarget?.(t.spar.player, tid)) owner = t.spar.player;
      if (owner) {
        const thr = w.d.story?.sparThreshold?.(owner, tid) ?? 0.2;
        t.hp = Math.max(1, Math.floor(t.maxHp * thr));
        t.dead = false;
        t.knockedOut = false;
        t.unconscious = 0;
        if (room) this.msg(room, `{HIR}${t.name}仆倒在地，卻仍有氣息——制服檢定不可取他性命！{NOR}`, killer || owner, t);
        if (t.spar?.player === owner) this.stopFight(owner, t);
        else if (killer) this.stopFight(killer, t);
        return;
      }
    }
    w.d.formation?.onDeath?.(t);
    w.d.view?.down(t, killer, true);
    if (room) this.msg(room, '{HIR}$n慘叫一聲，倒在地上，死了。{NOR}', killer || t, t);
    this.stopAll(t);
    if (t instanceof Player) return w.d.death.playerDie(t, killer);
    t.dead = true;
    // v108：屍體、獎勵、掉落、任務與模擬玩家鉤子任一步拋錯時，finally 仍移除屍體怪，
    // 不會在房裡留下 t.dead === true 的殭屍（曾造成卡在〈戰鬥中〉且永遠打不死）。
    try {
      this._dieOutcome(t, killer, room);
    } finally {
      w.removeLiving(t);
    }
  },

  isTier10DemonBeast(t) {
    if (!t || t.isPlayer) return false;
    if (t.has?.('tier10_beast')) return true;
    if (Array.isArray(t.flags) && t.flags.includes('tier10_beast')) return true;
    if (t.flags instanceof Set && t.flags.has('tier10_beast')) return true;
    const pid = t.protoId || t.id;
    const proto = pid ? this.world?.protos?.get?.(pid) : (t.proto || null);
    if (Array.isArray(proto?.flags) && proto.flags.includes('tier10_beast')) return true;
    if (proto?.flags instanceof Set && proto.flags.has('tier10_beast')) return true;
    if (proto?.tier === '十級妖獸' || t.tier === '十級妖獸') return true;
    return /十級(化形)?(妖獸|大妖|妖王|真靈)/.test(String(t.title || proto?.title || ''));
  },

  // die() 的屍體與獎勵結算（獨立成方法，讓呼叫端以 try/finally 保證 removeLiving）。
  _dieOutcome(t, killer, room) {
    const w = this.world;
    const corpse = this.makeCorpse(t);
    if (room) corpse.moveTo(room);
    // 模擬玩家：被誰殺死都公告；模擬玩家打贏怪物也可能升級
    if (t.sim) w.d.sim?.onDeath(t, killer, room);
    if (killer?.sim && !t.sim) w.d.sim?.onKill(killer, t);
    // 法提瑪、式神、靈寵、傀儡或結盟模擬玩家打倒的，都算在其主人／盟主頭上：經驗、任務、懸賞都算。
    let player = creditedPlayerOf(killer) || killer;
    let announcedStrong = false;
    const S = w.d.skills;
    const targetLevel = t.level || S.power(t);
    const pluralTarget = this.isPluralTarget(t);
    const alwaysAnnounce = targetLevel >= 80 && !pluralTarget;
    if (player instanceof Player) {
      if (player.lostTo?.[t.protoId]) delete player.lostTo[t.protoId];
      // 在發放本場經驗前先快照玩家戰前等級，避免 reward 拉高 skills.cap／exp 干擾本場越級判定。
      const beforeLevel = w.d.leveling ? w.d.leveling.combatLevelOf(player) : S.power(player);
      // 以弱勝強：對手 80 級起、且比玩家高 10 級以上才公告（複數型對手只有這種情況會公告）。
      const gap = S.power(t) - beforeLevel;
      if (gap > 10 && targetLevel >= 80) {
        announcedStrong = true;
        const help = killer !== player && killer?.sim ? `在模擬玩家${killer.name}相助下，` : '';
        w.d.channel.news?.(`${player.name}（${beforeLevel} 級）${help}擊敗了比自己高 ${gap} 級的${t.name}（${w.d.leveling?.shownLevel(t) ?? S.power(t)} 級）！`, '{HIC}');
      }
      this.reward(player, t, corpse, 1, { playerLevel: beforeLevel });
      w.d.team?.share(player, t);
      w.d.quest?.onKill(player, t);
      // v99／v101：所有玩家都自動結算越級跳級；以戰前實戰等級快照為準，首次跳級後落地並同步經驗與武功。
      // 傷害占比以 receiveDamage 的累計為準（無紀錄則視為全額）。
      if (w.d.leveling) {
        const total = Number(t.damageTotal) || 0;
        const share = total > 0 ? Math.max(0, Math.min(1, (Number(t.damageBy?.[player.id]) || 0) / total)) : 1;
        w.d.leveling.onEnemyDefeated(player, t, share, { fromCombat: true, playerLevel: beforeLevel });
      }
      if (player.settings?.autoloot && player.room() === room) this.loot(player, corpse, true);
      // 殺師即叛師：非切磋（kill）擊殺己方當前門派掌門或副手／長老，自動逐出師門（傀儡／伴侶尾刀已由 creditedPlayerOf 追溯）。
      const victimFam = t.master?.family || t.proto?.master?.family;
      if (victimFam && !t.spar && !killer?.caveGuardOwner && player.sectForFamily?.(victimFam)) { // 洞府護衛自衛不算叛師
        try { w.d.sect?.forceBetray?.(player, victimFam, t); } catch (e) { swallow('combat._dieOutcome', e); w.log?.('forceBetray error', e?.stack || e); }
      }
      // v135 身外化身收服：已完成曲魂分魂煉化（avatarUnlocked）且擊殺任意掌門／副手，或 v154 十級妖獸，屍體可煉化為化身。
      const isTier10Beast = this.isTier10DemonBeast(t);
      if ((victimFam || isTier10Beast) && !t.spar && player.fanren?.avatarUnlocked && corpse) {
        corpse.capturableMaster = {
          protoId: t.protoId || t.id,
          name: t.name,
          homeRoom: t.home || w.d.nav?.spawnRoomOf?.(t.protoId) || room?.id || null,
          family: victimFam || (isTier10Beast ? '十級妖獸' : null),
          isBeast: isTier10Beast,
          skills: { ...(t.skills || t.proto?.skills || {}) },
          level: Number(t.level || t.proto?.level || 1),
        };
        if (isTier10Beast) {
          player.tell(`{HIM}【十級妖獸分魂可煉】${t.name}剛隕落，十級妖魂未散！可輸入 {HIW}avatar capture ${t.name}{HIM} 將其煉為身外化身。{NOR}\n`);
        } else {
          player.tell(`{HIM}【分魂可煉】${t.name}剛隕落，殘魂未散！可輸入 {HIW}avatar capture ${t.name}{HIM} 將其煉為身外化身。{NOR}\n`);
        }
      }
    }
    // 80 級以上非複數型對手一律公告（包含比玩家低、人物、Boss、師門師父與非野獸怪物）；已由「以弱勝強」公告者不重複。
    // 複數型對手不走這裡：只有比玩家高 10 級以上（弱勝強）才會公告。
    if (t instanceof Npc && !t.sim && alwaysAnnounce && !announcedStrong && killer && killer !== t) {
      const who = player instanceof Player
        ? `${player.name}（${w.d.leveling?.shownLevel(player) ?? S.power(player)} 級）`
        : killer.sim
          ? `${killer.name}（模擬玩家，${killer.level || S.power(killer)} 級）`
          : `${killer.name}（${w.d.leveling?.shownLevel(killer) ?? S.power(killer)} 級）`;
      const label = t.master ? '師門師父' : this.isBeast(t) ? '高階野獸' : '高階高手';
      w.d.channel.news?.(`${who}在「${room?.name || '某處'}」擊殺了${label}${t.name}（${targetLevel} 級）！`, '{HIR}', { actors: [player], room, family: killer.sim?.sect });
    }
    // 模擬玩家結盟的討伐目標倒下：任務完成、解除結盟
    w.d.sim?.onTargetDead(t, killer);
  },

  // 把屍體裡的東西全部拿走
  loot(p, corpse, auto = false) {
    const items = corpse.inv.filter((o) => o instanceof Item);
    if (!items.length && !corpse.gold) {
      if (!auto) p.tell(`${corpse.name}裡什麼也沒有。\n`);
      return;
    }
    const got = [];
    for (const it of items) {
      it.moveTo(p);
      got.push(it.short());
      this.world.d.quest?.onGet(p, it);
    }
    if (corpse.gold) {
      p.gold += corpse.gold;
      got.push(`${corpse.gold} 枚靈石`);
      corpse.gold = 0;
    }
    p.tell(`{CYN}你從${corpse.name}上${auto ? '順手' : ''}拿走了：${got.join('、')}。{NOR}\n`);
  },

  // ---------- 菁英與首領的特殊招式 ----------
  useAbility(a, t) {
    const w = this.world;
    const room = a.room();
    if (a.charging) {
      const ab = a.charging;
      a.charging = null;
      this.execAbility(a, t, ab);
      return true;
    }
    const ratio = a.hp / a.maxHp;
    for (const ab of a.abilities) {
      if (ab.once && a.usedOnce.has(ab.name)) continue;
      if (ab.below && ratio >= ab.below) continue;
      if (ab.kind === 'heal' && ratio > 0.9) continue;
      if (!w.rng.chance(ab.chance ?? 0.15)) continue;
      if (ab.once) a.usedOnce.add(ab.name);
      if (ab.charge) {
        a.charging = ab;
        this.msg(room, `{HIY}⚠ ${ab.warn || `$N開始蓄力，準備施展「${ab.name}」！`}{NOR}`, a, t);
        for (const p of a.targets) if (p.isPlayer && p.room() === room) p.tell('{YEL}（輸入 defend 架起防禦可以擋下一半傷害，或 flee 逃跑。）{NOR}\n');
        return true;
      }
      this.execAbility(a, t, ab);
      return true;
    }
    return false;
  },

  execAbility(a, t, ab) {
    const w = this.world;
    const room = a.room();
    const title = `{HIM}【${ab.name}】{NOR}`;
    if (ab.kind !== 'damage') w.d.view?.ability(a, t, ab.name, ab.kind);
    switch (ab.kind) {
      case 'damage':
        this.attack(a, t, { mult: ab.mult || 2, tpl: `${title}${ab.msg || '$N使出全力攻向$n！'}`, special: ab.name || true });
        break;
      case 'aoe':
        this.msg(room, `${title}${ab.msg || '$N的攻擊席捲了四周！'}`, a, t);
        for (const x of [...a.targets]) if (x.room() === room && !x.dead && x.unconscious <= 0) this.attack(a, x, { mult: ab.mult || 1.5, tpl: '', special: ab.name || true });
        break;
      case 'busy':
        this.msg(room, `${title}${ab.msg || '$N困住了$n！'}`, a, t);
        t.busy = Math.max(t.busy, ab.rounds || 2);
        this.msg(room, '{HIY}$n一時動彈不得！{NOR}', a, t);
        break;
      case 'heal': {
        const heal = Math.round(a.maxHp * (ab.amount || 0.15));
        a.hp = Math.min(a.maxHp, a.hp + heal);
        this.msg(room, `${title}${ab.msg || '$N的傷勢迅速復原了。'}`, a, t);
        break;
      }
      case 'summon': {
        this.msg(room, `${title}${ab.msg || '$N召來了幫手！'}`, a, t);
        const id = w.resolveId(a.proto?.zone || 'common', ab.npc);
        if (!w.protos.has(id)) break;
        for (let i = 0; i < (ab.count || 1); i++) {
          const m = w.clone(id);
          m.summoned = true;
          // 召喚出來的手下比較弱：氣血與傷害打六折
          m.hpMult = (m.hpMult || 1) * 0.6;
          m.dmgBonus = Math.round((m.dmgBonus || 0) * 0.6);
          m.hp = m.maxHp;
          m.moveTo(room);
          this.startFight(m, t, 'kill');
          w.callOut(() => {
            if (m.env && !m.isFighting()) {
              m.room()?.broadcast(`${m.name}消失在暗處。\n`, m);
              w.removeLiving(m);
            }
          }, 300);
        }
        break;
      }
      case 'enrage':
        a.enraged = ab.mult || 1.5;
        this.msg(room, `${title}{HIR}${ab.msg || '$N陷入狂暴！'}{NOR}`, a, t);
        break;
      default:
        this.attack(a, t);
    }
  },

  // 難度顏色：給房間清單與 consider 用
  diffColor(me, t) {
    const S = this.world.d.skills;
    const r = S.power(t) / Math.max(1, S.power(me));
    if (r < 0.6) return '{HIG}';
    if (r < 0.9) return '{GRN}';
    if (r < 1.15) return '{HIY}';
    if (r < 1.6) return '{YEL}';
    if (r < 2.5) return '{HIR}';
    return '{MAG}';
  },

  // 逃跑：指令與自動逃跑（wimpy）共用
  flee(me, auto = false) {
    const w = this.world;
    const room = me.room();
    const exits = Object.entries(room.exits).filter(([, to]) => {
      const r = w.room(to);
      return r && (!me.mech || r.mhAllowed()) && r.zone !== 'ghost' && !(r.floor && r.floor > (me.tower || 0) + 1);
    }).map(([dir, to]) => {
      const r = w.room(to);
      const lv = w.d.service?.dangerFor?.(me, to);
      const score = (r.has?.('safe') ? -2 : 0) + (lv === 'deadly' ? 2 : lv === 'risky' ? 1 : 0) + (r.zone !== room.zone ? 3 : 0);
      return { dir, to, score };
    });
    if (!exits.length) return me.tell('這裡無路可逃！\n');
    const enemyDex = Math.max(...me.targets.map((x) => attrOf(x, 'dex')), 0);
    let chance = 0.4 + (attrOf(me, 'dex') - enemyDex) / 100 + w.d.skills.eff(me, 'dodge') / 300;
    // UAT-10：鄰房即安全區時，撤退必定成功（主動怪追殺不進安全區）。
    if (exits.some((x) => w.room(x.to).has?.('safe'))) chance = 1;
    if (chance < 1 && !w.rng.chance(Math.max(0.1, Math.min(0.9, chance)))) {
      me.busy = 1;
      return me.act(`${me.name}想要逃跑，卻被攔了回來！\n`, `${auto ? '{YEL}你想趁亂撤退，' : '你想要逃跑，'}卻被攔了回來！{NOR}\n`);
    }
    const best = Math.min(...exits.map((x) => x.score));
    const pool = exits.filter((x) => x.score === best).map((x) => [x.dir, x.to]);
    const [dir, to] = w.rng.pick(pool);
    this.stopAll(me);
    me.tell(auto ? '{HIY}你的氣血太低，自動找空隙撤退了！（set wimpy 可以調整）{NOR}\n' : '{HIY}你找到空隙，拔腿就跑！{NOR}\n');
    w.d.move.moveLiving(me, w.room(to), dir);
  },

  // kill／fight 沒指定對象時，自動挑一個：先挑正在打我的，再挑主動怪，最後挑一般怪（不挑商人、師父、衛兵、法提瑪、己方傀儡與道侶）
  autoTarget(me) {
    const room = me.room();
    const npcs = room.livings().filter((l) => l instanceof Npc && !this.isProtected(l) && !l.isFatima && !l.isPuppet && !l.isPartner && !l.isCompanion && l.unconscious <= 0 && !l.ghost && !this.challengeBlock(me, l));
    const safeToHit = (l) => !l.shop && !l.master && !l.has('guard') && !l.claimGuard && !l.sim;
    return npcs.find((l) => l.targets.includes(me)) || npcs.find((l) => l.has('aggressive')) || npcs.find(safeToHit) || null;
  },

  makeCorpse(t) {
    const w = this.world;
    const c = new Item(w, { name: `${t.name}的屍體`, ids: ['corpse', '屍體'], desc: `${t.name}的屍體，看起來死了沒多久。`, flags: ['nosave'] });
    c.type = 'corpse';
    c.unit = '具';
    c.weight = 50;
    c.flags.add('noget');
    // 身上帶的東西一定掉；穿戴中的武器防具：主要角色（main）與 Boss 必掉、菁英一半機率、一般四分之一（避免每殺一隻就掉一把好劍），drops 另外計算
    const wornChance = (t.has?.('main') || t.rank === 'boss') ? 1 : t.rank === 'elite' ? 0.5 : 0.25;
    for (const it of [...t.inv]) {
      const worn = !!it.equipped;
      it.equipped = null;
      // 模擬玩家身上的東西全部留在屍體裡
      if (!worn || t.sim || w.rng.chance(wornChance)) it.moveTo(c);
      else it.moveTo(null);
    }
    const rank = t.rank || null;
    c.gold = t.gold || 0;
    const L = t.level || 1;
    const flags = t.proto?.flags || [];
    const machine = flags.includes('machine');
    // v108：機關類怪物不再算野獸（不掉獸皮／獸肉，改折成靈石）。
    const beast = !machine && (flags.includes('animal') || t.gender === 'none');
    // 人形、妖獸妖丹與機關核心都能折成靈石；菁英／首領加權，避免屍體空空如也。
    if (!c.gold && !t.summoned && t.level) {
      const mul = rank === 'boss' ? 2 : rank === 'elite' ? 1.5 : 1;
      c.gold = Math.round(w.rng.range(L, L * 3) * mul);
    }
    if (beast && !t.summoned && w.rng.chance(0.6)) {
      const hide = L < 30 ? 'common/beast-hide' : L < 80 ? 'common/fine-hide' : 'common/rare-hide';
      if (w.protos.has(hide)) w.clone(hide).moveTo(c);
    }
    const liveDrops = (Array.isArray(t.proto?.drops) && t.proto.drops.length ? t.proto.drops : (t.drops || []));
    // 食物：野獸割得到肉、人形的敵人身上常帶著乾糧（本身已經會掉食物的就不重複；原型不存在就略過，絕不因此中斷結算）
    if (!t.summoned && t.level && !machine) {
      const ownFood = liveDrops.some((d) => w.protos.get(w.resolveId(t.proto?.zone || 'common', d.item))?.type === 'food');
      if (!ownFood && beast && w.protos.has('common/beast-meat') && w.rng.chance(0.5)) w.clone('common/beast-meat').moveTo(c);
      else if (!ownFood && !beast && w.protos.has('common/dry-ration') && w.rng.chance(0.3)) w.clone('common/dry-ration').moveTo(c);
    }
    // 一般怪物的掉落機率提高五成；模擬玩家照表定機率（秘笈 20%、信物 15%）；另外有機會掉一份藥
    const dropMult = rank ? 1 : (t.sim ? 1 : 1.5);
    const vicePool = Array.isArray(t.proto?._viceMasterManualPool)
      ? t.proto._viceMasterManualPool.filter((id) => w.protos.has(id))
      : null;
    const viceSet = vicePool?.length ? new Set(vicePool) : null;
    for (const d of liveDrops) {
      const id = w.resolveId(t.proto?.zone || 'common', d.item);
      if (viceSet && viceSet.has(id)) continue;
      if (w.protos.has(id) && w.rng.chance(Math.min(1, (d.chance ?? 1) * dropMult))) w.clone(id).moveTo(c);
    }
    // 掌門被擊殺必掉所有自身功法秘笈
    if (Array.isArray(t.proto?._masterManualDrops)) {
      const haveManuals = new Set(c.inv.map((it) => it.protoId).filter(Boolean));
      for (const id of t.proto._masterManualDrops) {
        if (w.protos.has(id) && !haveManuals.has(id)) {
          w.clone(id).moveTo(c);
          haveManuals.add(id);
        }
      }
    }
    // 二把手被擊殺必掉門派兩種功法其中一本
    if (vicePool?.length) {
      const chosenManual = w.rng.pick(vicePool);
      if (w.protos.has(chosenManual)) w.clone(chosenManual).moveTo(c);
    }
    if (!t.summoned && t.level && w.rng.chance(0.12)) {
      // v130：補藥依位面分流——人界沿用金創藥／回氣丹；靈界改靈元丹；仙界改仙元石碎塊／仙丹。
      const tz = String(t.proto?.zone || t.room()?.zone || '');
      const xian = tz.startsWith('w-xianjie-') || tz === 'w-xianjie' || t.proto?._xianjie === true || t.sim?.xianjie === true || t.sim?.realm === 'xianjie';
      const ling = !xian && (tz.startsWith('w-lingjie-') || tz === 'w-lingjie' || t.proto?._lingjie === true || t.sim?.lingjie === true || t.sim?.realm === 'lingjie');
      let pool;
      if (xian) pool = ['xian/xianyuan-shi-sui', 'xian/xianyuan-shi-sui', 'xian/wc-pill-jinhun-dan', 'xian/wc-pill-susha-dan'];
      else if (ling) pool = ['w-lingjie-pill/lingyuan-dan', 'w-lingjie-mortal/bigu-pill'];
      else pool = [L < 60 ? 'common/salve' : 'common/neili-pill'];
      const avail = pool.filter((pid) => w.protos.has(pid));
      const fallback = L < 60 ? 'common/salve' : 'common/neili-pill';
      const id = avail.length ? w.rng.pick(avail) : fallback;
      if (w.protos.has(id)) w.clone(id).moveTo(c);
    }
    // 異界的菁英與首領也會掉彗星碎晶（強化 +4 以上的材料），不必回星團才拿得到
    const zone = w.zones.get(t.proto?.zone);
    if (zone?.world && !t.summoned && (rank === 'boss' || rank === 'elite') && w.protos.has('common/comet-crystal')) {
      if (w.rng.chance(rank === 'boss' ? 0.35 : 0.06)) w.clone('common/comet-crystal').moveTo(c);
    }
    // v108/v134 裝備保底：Boss 100% 1–2 件、菁英 90%、模擬玩家 100%、一般怪若未掉出裝備則 50% 保底從裝備池抽 1 件。
    if (!t.summoned && w.d.items) {
      const gearIds = liveDrops
        .map((d) => w.resolveId(t.proto?.zone || 'common', d.item))
        .filter((id) => { const pr = w.protos.get(id); return pr && (pr.type === 'weapon' || pr.type === 'armor'); });
      const currentGear = c.inv.filter((it) => w.d.items.isGear(it)).length;
      if (gearIds.length) {
        if (rank === 'boss') {
          if (currentGear < 1) w.clone(w.rng.pick(gearIds)).moveTo(c);
          if (currentGear < 2 && gearIds.length >= 2 && w.rng.chance(0.7)) w.clone(w.rng.pick(gearIds)).moveTo(c);
        } else if (t.sim && currentGear < 1) {
          w.clone(w.rng.pick(gearIds)).moveTo(c);
        } else if (rank === 'elite' && currentGear < 1 && w.rng.chance(0.9)) {
          w.clone(w.rng.pick(gearIds)).moveTo(c);
        } else if (!rank && currentGear < 1 && w.rng.chance(0.5)) {
          w.clone(w.rng.pick(gearIds)).moveTo(c);
        }
      }
    }
    // 每種可擊殺 NPC 擊殺必掉至少 1 件物品：前面都沒中就從自身 drops 抽一件，否則補通用材料／丹藥。
    if (!t.summoned && t.level && c.inv.length === 0) {
      const validDrops = liveDrops
        .map((d) => w.resolveId(t.proto?.zone || 'common', d.item))
        .filter((id) => w.protos.has(id));
      const fallbackPool = [
        L >= 80 ? 'common/lingxi-crystal' : 'common/salve',
        L >= 60 ? 'common/neili-pill' : 'common/salve',
        L < 30 ? 'common/beast-hide' : L < 80 ? 'common/fine-hide' : 'common/rare-hide',
      ].filter((id) => w.protos.has(id));
      const pick = validDrops.length ? w.rng.pick(validDrops) : (fallbackPool.length ? w.rng.pick(fallbackPool) : null);
      if (pick) w.clone(pick).moveTo(c);
    }
    // 掉落的兵器護具依怪物階級擲品質：精良 1 個詞綴、稀有 2 個、傳說 3 個（召喚物不掉好東西）
    if (w.d.items && !t.summoned) for (const it of c.inv) if (w.d.items.isGear(it) && it.quality === 'common') w.d.items.applyQuality(it, w.d.items.rollQuality(rank));
    if (w.state.comet?.active && w.protos.has('common/comet-crystal') && w.rng.chance(0.15)) w.clone('common/comet-crystal').moveTo(c);
    // 洞府內伏誅的侵入者：屍身物品與靈石收歸洞府倉庫；洞府護衛陣亡則排定重新凝聚。
    w.d.cave?.onCorpseCreated?.(t, c, t.room());
    w.callOut(() => {
      if (!c.env) return;
      c.env.broadcast?.(`${c.name}化成了一堆塵土，隨風散去。\n`);
      c.moveTo(null);
    }, 300);
    return c;
  },

  reward(p, npc, corpse = null, share = 1, opts = {}) {
    const w = this.world;
    const S = w.d.skills;
    const L = npc.level || 1;
    const factor = Math.max(0.1, Math.min(1.5, L / Math.max(1, S.cap(p))));
    let exp = Math.round((10 + L * L * 1.5) * factor * share * (npc.rank === 'boss' ? 2 : npc.rank === 'elite' ? 1.5 : 1) * (npc.summoned ? 0.3 : 1));
    if (w.state.comet?.active) exp = Math.round(exp * 1.5);
    exp = Math.round(exp * (w.d.nation?.expBonus(p) || 1));
    // 靈界本土凡人檔：靈界靈氣 3x–5x 加速修煉，實際套用於戰鬥經驗（其他出身／舊玩家為 1）。
    let lingjieExp = 1;
    try { lingjieExp = w.d.lingjie?.expMultiplier?.(p) || 1; } catch (err) { swallow('combat.reward', err); lingjieExp = 1; }
    if (lingjieExp > 1) exp = Math.round(exp * lingjieExp);
    // v99／v101：小幅越級經驗倍率（3–9 級差：1.5→2.5 倍）；優先採用戰前快照或實戰等級。
    let gapMult = 1;
    if (w.d.leveling) {
      const pLvl = Number.isFinite(Number(opts?.playerLevel))
        ? Number(opts.playerLevel)
        : (w.d.leveling.combatLevelOf?.(p) ?? p);
      gapMult = Number(w.d.leveling.smallGapMultiplier?.(pLvl, npc)) || 1;
      if (gapMult > 1) exp = Math.round(exp * gapMult);
    }
    // v117 位面壓制：下界目標不額外發放跨階溢出經驗（任務、掉落、擊殺與靈寵成長仍照常）。
    let planeSuppressed = false;
    try {
      const ps = planeSuppressionFor(p);
      if (ps?.suppressed) { planeSuppressed = true; exp = 0; }
    } catch (err) { swallow('combat.reward', err); /* 選配 */ }
    const pot = Math.round(exp / 2) + 1;
    p.exp += exp;
    p.pot = Math.min(this.potCap(p), p.pot + pot);
    const G = w.d.guide;
    if (G && share === 1) {
      G.hint(p, 'firstKill');
      if (p.realm === 0 && p.exp >= 1000) G.hint(p, 'breakthrough');
      if (p.pot >= 30 && Object.values(p.skills).reduce((x, y) => x + y, 0) < 15) G.hint(p, 'pot');
    }
    if (share === 1) {
      p.kills++;
      p.fame += Math.max(0, Math.floor(L / 10));
    }
    p.tell(`{HIG}你${share < 1 ? '和隊友一起作戰，' : ''}獲得了 ${exp} 點${w.pureLingjie ? '閱歷' : '經驗'}、${pot} 點潛能。${!opts?.playerLevel && gapMult > 1 ? `（越級歷練 ×${gapMult}）` : ''}${lingjieExp > 1 ? `（靈界靈氣加速 ×${lingjieExp}）` : ''}${planeSuppressed ? '（位面壓制：不發放跨階下界經驗）' : ''}{NOR}\n`);
    w.d.fatima?.onKill(p, npc);
    // G-03：純靈界的主等級由同級擊殺累積修為提升（越級 10 級以上另走越級頓悟）。
    if (w.pureLingjie && !planeSuppressed && w.d.leveling) {
      const lvl = Number.isFinite(Number(opts?.playerLevel)) ? Number(opts.playerLevel) : w.d.leveling.levelOf(p);
      w.d.leveling.gainCultivation(p, killCultivation(lvl, npc, share), { quiet: share < 1 });
    }
  },

  onEnemyDefeated(player, enemy, damageShare = 1, opts = {}) {
    return this.world.d.leveling?.onEnemyDefeated?.(player, enemy, damageShare, opts) ?? { leaped: false };
  },

  potCap(p) {
    return 200 + Math.floor(p.exp / 5);
  },

  consider(me, t) {
    const S = this.world.d.skills;
    const mine = S.power(me);
    const theirs = S.power(t);
    const r = theirs / Math.max(1, mine);
    let s;
    if (r < 0.3) s = '不堪一擊，簡直是送上門的經驗';
    else if (r < 0.6) s = '武功遠不如你，你可以輕鬆取勝';
    else if (r < 0.9) s = '稍遜於你，應該不難應付';
    else if (r < 1.15) s = '和你在伯仲之間，勝負難料';
    else if (r < 1.6) s = '比你強上一些，要小心應付';
    else if (r < 2.5) s = '武功遠在你之上，硬拚只怕凶多吉少';
    else s = '深不可測，你根本看不出對方的深淺';
    let extra = '';
    if (t.mech && !me.mech) extra = '\n對方駕駛著 MH，生身與機甲對抗只能造成一成傷害（金丹以上的高手例外）。';
    let info = '';
    if (t instanceof Npc) {
      info = `\n等級 ${theirs}（你 ${mine}）　勝算：${this.winText(me, t)}`;
      const block = this.challengeBlock(me, t);
      if (block) info += `\n${this.blockText(me, t, block)}`;
    }
    me.tell(`你仔細打量${t.name}，覺得${t.pro}${s}。${info}${extra}\n`);
  },
};
