// 修練：打坐、吐納、運功療傷、丹藥、修真境界突破與天劫。

import { swallow } from '../optional.js';
import { REALMS, fanrenStageOf, realmIndexOfLevel, UNIFIED_REALM_STAGES, ALL_REALM_STAGES } from '../realms.js';
import { RENJIE_MAINLINE } from '../content/renjie-stories.js';

// v111 統一 9 階破境條件表：依目標境界索引（1..8）列出突破丹與天劫／靈氣／真靈精血需求。
export const UNIFIED_TRIALS = Object.freeze({ 3: '小雷劫', 4: '心魔試煉', 5: '化神天劫', 8: '大乘天劫' });
export const UNIFIED_PILLS = Object.freeze({
  2: { key: 'zhuji', label: '築基丹', alt: ['zhuji-dan', '築基丹'] },
  3: { key: 'jindan', label: '凝金丹', alt: ['jindan-pill', '凝金丹'] },
  4: { key: 'yuanying', label: '降塵丹', alt: ['jiangchen-dan', '降塵丹', 'yuanying-dan'] },
  5: { key: 'huashen', label: '化神丹', alt: ['huashen-dan', '化神丹'] },
  6: { key: 'lianxu', label: '煉虛丹', alt: ['lianxu-dan', '煉虛丹'] },
  7: { key: 'heti', label: '合體丹或真靈精血', alt: ['heti-dan', '合體丹'] },
  11: { key: 'taiyi', label: '太乙玉仙丹', alt: ['taiyi-yuxian-dan', '太乙玉仙丹'] },
});
export default {
  init(world) {
    this.world = world;
  },

  // 打坐：內力上限的上限、每次打坐提升的內力上限都是原本的 DAZUO_MULT 倍
  DAZUO_MULT: 2,

  // 內力上限的上限＝有效內功×10×DAZUO_MULT；北冥神功之類的心法另有加成（capBonus，同時激發多門內功取最好的），
  // 再乘上多門內功的加乘（forceSynergy：主內功之外，次高的兩門依等級比例加乘）
  forceCap(l) {
    const S = this.world.d.skills;
    return Math.floor(S.eff(l, 'force') * 10 * this.DAZUO_MULT * S.forceBest(l, 'capBonus', 1) * S.forceSynergy(l));
  },

  // 北冥神功：每回合第一次打中敵人時（發動機率 30%～50%，功夫越高越容易）吸取對方內力（按對方內力上限的比例），最多吸到對方只剩一成。
  // 雙方等級差在 5 級以內基礎一成、你高出 5 級以上基礎三成、對方高出 5 級以上基礎半成，再乘上戰鬥吸取效率（北冥 540%～810%）。
  // 戰鬥吸取效率是吸星大法的 3 倍（540%～810%）；滿溢時拓寬丹田、提升內力上限，但拓寬只計「吸星效率」那部分（180%～270%）。
  // 吸星大法：absorb 是效率下限、absorbMax 是上限（功夫 200 級時）；180%～270%，吸取的內力直接補進自身內力
  // （超過上限的部分散掉），不會拓寬丹田。同時激發兩門時取效率最好的一門（北冥 5.4～8.1 > 吸星 1.8～2.7，取北冥）。
  absorbRate(l, fs) {
    const d = this.world.d.skills.def(fs);
    const lo = Number(d.absorb) || 0;
    const hi = d.absorbMax ?? lo;
    return lo + (hi - lo) * Math.min(1, (l.skills?.[fs] || 0) / 200);
  },

  // 拓寬丹田用的吸取效率：北冥神功「提升內力上限的吸取效率」與吸星大法相同（180%～270%）。
  // 不拓寬丹田的內功回傳 0；戰鬥總吸取效率另由 absorbRate 決定。
  growRate(l, fs) {
    const d = this.world.d.skills.def(fs);
    if (!d.grow) return 0;
    const lo = Number(d.absorbGrow) || 0;
    const hi = d.absorbGrowMax ?? lo;
    return lo + (hi - lo) * Math.min(1, (l.skills?.[fs] || 0) / 200);
  },

  absorb(a, t) {
    const w = this.world;
    const S = w.d.skills;
    const fs = S.forceWith(a, 'absorb');
    if (!fs || !(t.maxNeili > 0)) return;
    const round = Math.floor(w.pulses / 8);
    if (a.absorbRound === round) return;
    a.absorbRound = round;
    if (!w.rng.chance(w.d.combat.procChance(a, fs))) return; // 發動機率 30%～50%
    const gap = S.power(a) - S.power(t);
    const rate = this.absorbRate(a, fs);
    const grow = !!S.def(fs).grow;
    const gRate = grow ? this.growRate(a, fs) : 0;
    const pct = (gap > 5 ? 0.3 : gap < -5 ? 0.05 : 0.1) * rate;
    const floor = Math.ceil(t.maxNeili * 0.1);
    const before = a.neili;
    const take = Math.min(Math.round(t.maxNeili * pct), t.neili - floor);
    if (take <= 0) return;
    // 北冥總吸取是吸星的 3 倍，但拓寬丹田只計「吸星效率」那部分（約總量的 1/3），
    // 所以北冥提升內力上限的吸取效率等同吸星大法；多出的部分只補內力，超過上限就散掉。
    const growTake = grow && rate > 0 ? take * (gRate / rate) : 0;
    t.neili -= take;
    a.neili += take;
    let note = `{HIC}（${S.name(fs)}吸入對方 ${take} 點內力，約對方的 ${Math.round((take / t.maxNeili) * 1000) / 10}%）{NOR}`;
    if (a.neili > a.maxNeili) {
      const cap = this.forceCap(a);
      const baseMax = a.maxNeiliBase;
      const overGrow = grow ? Math.max(0, before + growTake - a.maxNeili) : 0;
      const up = a.isPlayer && grow && overGrow > 0 ? Math.min(Math.max(0, cap - baseMax), Math.max(1, Math.floor(overGrow / 10))) : 0;
      if (up > 0) {
        a.maxNeiliBase = baseMax + up;
        note += `{HIC}（丹田拓寬，內力上限 +${up}）{NOR}`;
      } else if (!grow) note += `{CYN}（${S.name(fs)}無法拓寬丹田，多出來的真氣散掉了）{NOR}`;
      else note += '{CYN}（多出的真氣散掉了）{NOR}';
      a.neili = a.maxNeili;
    }
    if (t.neili <= floor) note += '{CYN}（對方的內力已經吸乾，只剩最後一成護住心脈）{NOR}';
    if (a.isPlayer) a.tell(`${note}\n`);
    if (t.isPlayer) t.tell(`{YEL}你覺得體內的真氣被一股吸力扯了出去（-${take} 內力）。{NOR}\n`);
  },

  dazuo(me, n) {
    const w = this.world;
    const S = w.d.skills;
    if (me.isFighting()) return me.tell('戰鬥中不能打坐！\n');
    if (!n || n < 10) return me.tell('用法：dazuo 〈數值〉，至少要用 10 點氣血。\n');
    if (me.hp - n < me.maxHp * 0.3) return me.tell('你的氣血不足，勉強打坐只會傷了自己。\n');
    if (S.eff(me, 'force') < 1) return me.tell('你連最基本的內功都不會，坐了也是白坐。\n');
    me.hp -= n;
    me.busy = 3;
    me.act(`${me.name}盤膝坐下，閉目運起內功。\n`, '你盤膝坐下，閉上眼睛，緩緩運起內功……\n');
    w.callOut(() => {
      if (!me.env || me.unconscious > 0) return;
      const mult = S.forceBest(me, 'dazuo', 0.8) * S.forceSynergy(me);
      const aura = Number(w.d.lingjie?.cultivationMultiplier?.(me)) || 1;
      // 純靈界靈潮湧動：打坐吸收靈氣與丹田上限成長效率額外 +30%。
      const lingchao = w.pureLingjie ? (Number(w.d.nature?.lingchaoBonus?.()) || 1) : 1;
      const zhixianBonus = Number(w.d.fanren?.zhixianCultivateBonus?.(me)) || 0;
      const partnerBonus = (Number(w.d.partner?.cultivateRateBonus?.(me)) || 0)
        + (Number(w.d.partner?.stationedAuraBonus?.(me)) || 0)
        + (Number(w.d.pocket?.auraBonus?.(me)) || 0)
        + (Number(w.d.cave?.auraBonus?.(me)) || 0)
        + zhixianBonus;
      const partnerRate = 1 + Math.max(0, partnerBonus);
      const gain = Math.max(1, Math.round(n * (0.5 + S.eff(me, 'force') / 100) * mult * aura * lingchao * partnerRate));
      me.neili += gain;
      const cap = this.forceCap(me);
      let msg = `你將 ${n} 點氣血化為 ${gain} 點內力`;
      if (lingchao > 1) msg += `，{HIY}靈潮湧動令天地靈氣額外充沛（打坐效率 +30%）{NOR}`;
      if (partnerRate > 1) msg += `，{HIM}${w.d.cave?.auraBonus?.(me) ? '洞府靈脈與同修共鳴' : '《引龍訣》／同源靈根共鳴'}令修為轉化 +${Math.round((partnerRate - 1) * 100)}%{NOR}`;
      if (zhixianBonus > 0) msg += `，{HIG}芝仙化身（九曲靈參）操縱修煉反哺 +${Math.round(zhixianBonus * 100)}%{NOR}`;
      if (me.neili > me.maxNeili) {
        const baseMax = me.maxNeiliBase;
        if (baseMax < cap) {
          const up = Math.min(cap - baseMax, Math.round(Math.max(1, Math.floor(n / 30)) * this.DAZUO_MULT * lingchao * partnerRate));
          me.maxNeiliBase = baseMax + up;
          msg += `，丹田一陣溫熱，{HIC}內力上限提升了 ${up} 點{NOR}（基礎 ${me.maxNeiliBase}／丹田上限 ${cap}，境界加成後 ${me.maxNeili}）`;
        } else {
          msg += `，但你的內功修為只能容納 ${cap} 點內力，多餘的真氣散入四肢百骸`;
        }
        me.neili = me.maxNeili;
      }
      me.tell(msg + '。\n');
      me.room()?.broadcast(`${me.name}緩緩吐出一口濁氣，站了起來。\n`, me);
      if (S.forceSkill(me) && w.rng.chance(0.5)) S.improve(me, 'force', 1 + w.rng.int(3));
      w.d.login.sendVitals(me);
    }, 4);
  },

  tuna(me, n) {
    if (me.isFighting()) return me.tell('戰鬥中不能吐納！\n');
    const raw = typeof n === 'string' ? n.trim().toLowerCase() : n;
    if (raw === '' || raw === null || raw === undefined || raw === 'all' || raw === '滿' || raw === '全部') {
      const miss = Math.max(0, Math.floor((me.maxJing || 0) - (me.jing || 0)));
      if (miss <= 0) return me.tell('你現在精神飽滿，不需要吐納。\n');
      const avail = Math.floor(me.neili || 0);
      if (avail < 10) return me.tell('你的內力不足 10 點，無法吐納調息。\n');
      n = Math.min(avail, Math.max(10, miss));
    } else {
      n = Number(raw);
    }
    if (!Number.isFinite(n) || n < 10) return me.tell('用法：tuna [數值|all]，至少用 10 點內力（留空自動補滿精神）。\n');
    n = Math.floor(n);
    if (me.neili < n) return me.tell('你的內力不夠。\n');
    me.neili -= n;
    me.jing = Math.min(me.maxJing, me.jing + n);
    me.busy = 1;
    me.act(`${me.name}深深吸了一口氣，臉色好了許多。\n`, `你吐納調息，用 ${n} 點內力恢復了精神。\n`);
  },

  // 耗費隨內功提升（20 + 有效等級÷2），戰鬥中使用會佔掉下一回合
  recover(me) {
    const eff = this.world.d.skills.eff(me, 'force');
    const cost = 20 + Math.floor(eff / 2);
    if (me.neili < cost) return me.tell(`你的內力不夠（需要 ${cost} 點）。\n`);
    if (me.hp >= me.maxHp) return me.tell('你現在氣血充盈，不需要療傷。\n');
    me.neili -= cost;
    if (me.isFighting()) me.busy = Math.max(me.busy, 1);
    const heal = Math.round((30 + eff * 2) * (this.world.d?.jobtree?.healMult?.(me) || 1));
    me.hp = Math.min(me.maxHp, me.hp + heal);
    me.act(`${me.name}深吸一口氣，運功療傷，臉色紅潤了些。\n`, `你運起內力在體內流轉一周，恢復了 ${heal} 點氣血。\n`);
  },

  usePill(me, it) {
    const p = it.pill;
    if (p.effect === 'realm') return me.tell(`${it.name}要在突破境界時才派得上用場（輸入 breakthrough）。\n`);
    if (p.effect === 'soul') {
      if (!me.soulWoundStacks?.()) return me.tell('你的神魂安穩，用不著這丹。\n');
      me.soulWound = null;
    }
    if (p.effect === 'hp') me.hp = Math.min(me.maxHp, me.hp + Math.round(p.amount * (this.world.d?.jobtree?.healMult?.(me) || 1)));
    if (p.effect === 'jing') me.jing = Math.min(me.maxJing, me.jing + p.amount);
    if (p.effect === 'neili') me.neili = Math.min(me.maxNeili, me.neili + p.amount);
    me.act(`${me.name}服下一顆${it.name}。\n`, `你服下${it.name}，一股暖流在體內散開。\n`);
    it.moveTo(null);
    this.world.d.login.sendVitals(me);
  },

  // v111：靈界玩家走統一 9 階（凡人 0／練氣 1／築基 2／結丹 3／元嬰 4／化神 5／煉虛 6／合體 7／大乘 8），
  // 由 breakthroughStatus 判定；舊人界玩家沿用 p.realm+1 與 REALMS 門檻（相容 v42/v47/v63/v103）。
  nextRealmFor(me) {
    if (this.isUnifiedRealmPlayer(me)) {
      const st = this.breakthroughStatus(me);
      const idx = st.nextIndex;
      return { idx, next: st.next ? { ...REALMS[idx], ...st.next } : null, curLevel: st.level, enforceLevelGate: true, tracked: true, unified: true, status: st };
    }
    const w = this.world;
    const curLevel = w.d.leveling?.levelOf?.(me) ?? w.d.skills.power(me);
    const explicitLevel = me.level !== null && me.level !== undefined && Number.isFinite(Number(me.level));
    const enforceLevelGate = !!w.pureLingjie || explicitLevel || w.d.skills.power(me) > 6;
    if (!enforceLevelGate) {
      const nextIdx = me.realm + 1;
      return { idx: nextIdx, next: REALMS[nextIdx] || null, curLevel, enforceLevelGate };
    }
    // 舊人界凡人→練氣沿用無等級門檻（v111 靈界 9 階的 L19 門檻只作用於統一／靈界玩家）。
    if (me.realm === 0 && !w.pureLingjie) return { idx: 1, next: { ...REALMS[1], minLevel: 1, entryLevel: 1 }, curLevel, enforceLevelGate };
    let curIdx = 1;
    for (let i = 2; i < REALMS.length; i++) {
      if (curLevel >= (REALMS[i].entryLevel || 1)) curIdx = i;
    }
    const nextIdx = curIdx + 1;
    return { idx: nextIdx, next: REALMS[nextIdx] || null, curLevel, enforceLevelGate, tracked: true };
  },

  // ── v111 統一 9 階破境（靈界）：p.realm 0–8 ↔ p.level ↔ cap 單一真相 ──
  isUnifiedRealmPlayer(me) {
    const w = this.world;
    if (!me || me.isPlayer === false) return false;
    return !!(w?.pureLingjie || w?.d?.leveling?.isLingjiePlayer?.(me));
  },

  _pillMatches(o, spec) {
    if (!o) return false;
    if (o.pill?.effect === 'realm' && o.pill.realm === spec.key) return true;
    const bare = String(o.protoId || '').split('/').pop();
    const names = [bare, o.name, ...(o.ids || [])];
    return spec.alt.some((a) => names.includes(a));
  },

  // 這顆丹是下一關破境所需、且身上只剩一顆（服下當修為丹前要先確認）。
  isLastBreakthroughPill(me, it) {
    if (!this.isUnifiedRealmPlayer(me)) return false;
    const st = this.breakthroughStatus(me);
    const spec = st.next ? UNIFIED_PILLS[st.nextIndex] : null;
    if (!spec || !this._pillMatches(it, spec)) return false;
    return me.inv.filter((o) => this._pillMatches(o, spec)).length === 1;
  },

  // 破境丹的實際來源（依所在位面的貨架、首領掉落與主線贈送產生；內容固定，可快取）。
  pillSources(me, spec) {
    const w = this.world;
    const plane = w.d.quest?.planeOf?.(me) || 'lingjie';
    const key = `${spec.key}|${plane}`;
    this._pillSources ||= new Map();
    if (this._pillSources.has(key)) return this._pillSources.get(key);
    const match = (ref, zone) => {
      const proto = w.protos.get(w.resolveId(zone, ref));
      return !!proto && this._pillMatches({ protoId: proto.id, name: proto.name, ids: proto.ids, pill: proto.pill }, spec);
    };
    const prefix = `w-${plane}-`;
    const shops = [];
    let drops = false;
    for (const room of w.rooms.values()) {
      if (!room.zone.startsWith(prefix)) continue;
      for (const s of room.spawns || []) {
        const npc = w.protos.get(s.id);
        if (!npc || npc.kind !== 'npc') continue;
        if (shops.length < 2 && (npc.shop?.sells || []).some((r) => match(r, npc.zone))) shops.push(room.name);
        if (!drops && (npc.drops || []).some((d) => match(d?.item || d, npc.zone))) drops = true;
      }
    }
    const story = plane === 'renjie' && RENJIE_MAINLINE.some((c) => (c.reward?.items || []).some(([r]) => match(r, 'common')) || (c.midGift && match(c.midGift.item, 'common')));
    const parts = [
      ...(shops.length ? [`坊市：${shops.join('、')}`] : []),
      ...(drops ? ['首領掉落'] : []),
      ...(story ? ['人界主線贈送'] : []),
    ];
    const text = parts.join('；') || '本位面沒有來源';
    this._pillSources.set(key, text);
    return text;
  },

  _findPill(me, spec) {
    if (!spec || !Array.isArray(me?.inv)) return null;
    return me.inv.find((o) => this._pillMatches(o, spec)) || null;
  },

  _hasTrueBlood(me) {
    return (me?.inv || []).some((o) => o && (o.protoId === 'w-lingjie-wilds/zhenling-jingxue'
      || String(o.name || '').includes('真靈精血') || (o.ids || []).includes('真靈精血')));
  },

  _hasAwakenedRoot(me) {
    const f = me?.fanren || {};
    if (f.root || f.linggen) return true;
    try { return !!this.world.d.lingjie?.rootProfile?.(me)?.primary; } catch (err) { swallow('cultivate._hasAwakenedRoot', err); return false; }
  },

  _isSpiritRich(me) {
    const room = me?.room?.();
    if (room?.aura === 'spirit_rich' || room?.has?.('spirit_rich')) return true;
    try { return this.world.d.fanren?.auraOf?.(me) === 'spirit_rich'; } catch (err) { swallow('cultivate._isSpiritRich', err); return false; }
  },

  // 破境條件單一判定：realm 指令與 breakthrough 共用同一份 checks／missing。
  breakthroughStatus(me) {
    const w = this.world;
    const Lw = w.d.leveling;
    const lv = Lw?.levelOf?.(me) ?? (Number(me?.level) || 1);
    const stage = Lw?.realmInfoFor?.(me, lv) || null;
    const idx = Number.isFinite(stage?.index) ? stage.index : realmIndexOfLevel(lv);
    const cap = stage?.cap ?? lv;
    const gap = Math.max(0, cap - lv);
    const base = { mode: 'unified', level: lv, stage, stageIndex: idx, cap, gap, atCap: gap === 0, ready: false, missing: [], checks: [] };
    if (idx >= ALL_REALM_STAGES.length - 1) {
      return { ...base, top: true, next: null, nextIndex: null, missing: ['已立於仙界道祖圓滿（L4599）；超脫大道台為本作終局'] };
    }
    const nextIdx = idx + 1;
    const nextStageDef = ALL_REALM_STAGES[nextIdx] || null;
    const nextStage = Lw?.realmInfoFor?.(me, cap + 1) || null;
    const nextDef = REALMS[nextIdx] || {};
    const immortalNext = nextIdx >= 9;
    const trialLabel = immortalNext ? (nextStageDef?.trialLabel || '') : (UNIFIED_TRIALS[nextIdx] || '');
    const trial = trialLabel ? (immortalNext ? (nextStageDef?.trial || null) : (nextDef.trial || null)) : null;
    const next = {
      index: nextIdx,
      id: immortalNext ? (nextStageDef?.id || '') : (nextDef.id || nextStage?.key || ''),
      key: immortalNext ? (nextStageDef?.key || '') : (nextStage?.key || ''),
      name: immortalNext ? (nextStage?.name || nextStageDef?.name || '') : (nextStage?.name || nextDef.name || ''),
      entryLevel: nextStageDef?.min || nextDef.entryLevel || nextStage?.min || cap + 1, minLevel: nextDef.minLevel, cap: nextStage?.cap || cap,
      trial, trialLabel, immortal: immortalNext,
    };
    const checks = [];
    checks.push({ key: 'level', ok: gap === 0, text: gap === 0 ? `已達 L${cap}（${stage?.name || ''}圓滿）` : `等級需達 L${cap}（目前 L${lv}，還差 ${gap} 級）` });
    if (nextIdx === 1) checks.push({ key: 'root', ok: this._hasAwakenedRoot(me), text: `須覺醒靈根（到${w.d.quest?.planeOf?.(me) === 'renjie' ? '太南小會坊市' : '世家測靈廳'} linggen test）` });
    if (nextIdx <= 2 && nextDef.neili) checks.push({ key: 'neili', ok: (Number(me?.maxNeili) || 0) >= nextDef.neili, text: `內力上限需達 ${nextDef.neili}（目前 ${me?.maxNeili}）——dazuo 打坐提升` });
    const pillSpec = UNIFIED_PILLS[nextIdx];
    if (pillSpec) {
      const ok = nextIdx === 7 ? !!(this._findPill(me, pillSpec) || this._hasTrueBlood(me)) : !!this._findPill(me, pillSpec);
      checks.push({ key: 'pill', ok, text: `需${pillSpec.label}（${this.pillSources(me, pillSpec)}）` });
    }
    if (nextIdx === 6) checks.push({ key: 'spirit', ok: this._isSpiritRich(me), text: '需於靈氣充盈（spirit_rich）之地悟道' });
    if (next.trial) checks.push({ key: 'trial', ok: me?.trialPassed === next.id, text: `需渡過${trialLabel}（擊敗天劫化身後再輸入 breakthrough）` });
    if (nextIdx >= 9) {
      const LJ = w.d.lingjie;
      const xs = LJ?.syncXianjie?.(me) || LJ?.xianState?.(me) || {};
      if (nextIdx === 9) checks.push({ key: 'xianqiao', ok: Number(xs.xianqiao) >= 36, text: `仙竅需開啟 ≥36 處（目前 ${xs.xianqiao || 0}）——渡飛昇雷劫入仙界` });
      if (nextIdx === 10) {
        checks.push({ key: 'silk', ok: Number(xs.silk) >= 10, text: `法則晶絲需 ≥10 根（目前 ${xs.silk || 0}）——自動累積＋前期第 1–4 章即可湊足；首領、冥寒事件與仙元石兌換另有來源` });
        checks.push({ key: 'law', ok: !!LJ?.xianLawMastered?.(me), text: '需修成任一至尊法則本源（lingjie xianjie law 時間／空間／輪迴）' });
      }
      if (nextIdx === 11) checks.push({ key: 'pill', ok: !!this._findPill(me, { key: 'taiyi', alt: ['taiyi-yuxian-dan', '太乙玉仙丹'] }), text: '需太乙玉仙丹（金源仙域／九元觀）並渡三衰劫' });
      if (nextIdx === 12) checks.push({ key: 'xuankong', ok: Number(xs.xuankong) >= 360, text: `玄竅需開闢 ≥360 處（目前 ${xs.xuankong || 0}）——大羅法則靈域` });
      if (nextIdx === 13) {
        const ss = xs.shanshi || {};
        checks.push({ key: 'shanshi', ok: !!(ss.good && ss.evil && ss.self), text: '需斬盡善屍、惡屍、自我屍（L4100 起親臨天庭問道台擊敗化身：lingjie xianjie corpse 善／惡／自我）' });
        checks.push({ key: 'sanfa', ok: !!xs.sanfa, text: '需「時・空・輪」三法合一（L4320 於超脫大道台：lingjie xianjie merge）' });
      }
    }
    checks.push({ key: 'hp', ok: (Number(me?.hp) || 0) >= (Number(me?.maxHp) || 0) * 0.8, text: '氣血需在八成以上' });
    const missing = checks.filter((c) => !c.ok).map((c) => c.text);
    return { ...base, next, nextIndex: nextIdx, checks, missing, ready: missing.length === 0 };
  },

  _unifiedBreakthrough(me) {
    const w = this.world;
    const Lw = w.d.leveling;
    const say = (s) => { me.tell(String(s).endsWith('\n') ? s : `${s}\n`); return s; };
    if (me.isFighting()) return say('戰鬥中無法突破！');
    const rest = w.pureLingjie ? (Number(me.breakthroughRest) || 0) - Date.now() : 0;
    if (rest > 0) return say(`你的真氣尚在調息，約 ${Math.ceil(rest / 60000)} 分鐘後才能再次衝關。`);
    const st = this.breakthroughStatus(me);
    if (st.top || !st.next) {
      return say(`你已立於仙界道祖圓滿（L4599）！超脫大道台已在眼前，時間・空間・輪迴三法合一者，可登臨超脫大道。`);
    }
    const next = st.next;
    if (!st.atCap) {
      const extra = st.checks.filter((c) => !c.ok && c.key !== 'level').map((c) => c.text).join('；');
      return say(`距離【${next.name}】破境還差 ${st.gap} 級（需達 L${st.cap}，目前 L${st.level}）。${extra ? `達標後仍需：${extra}。` : ''}輸入 realm 查看完整破境條件。`);
    }
    const hardLacks = st.checks.filter((c) => !c.ok && c.key !== 'trial');
    if (hardLacks.length) {
      return say(`你想要突破到「${next.name}」境界，但是：\n  ${st.missing.join('\n  ')}`);
    }
    const trialCheck = st.checks.find((c) => c.key === 'trial');
    if (trialCheck && !trialCheck.ok) {
      const room = me.room();
      const ascDais = st.nextIndex === 9 && String(room?.id || '').endsWith('/feisheng-immortal-dais');
      if (!ascDais && (room?.has?.('city') || room?.has?.('safe'))) return say('天劫將至！在城裡渡劫會殃及無辜，請到荒郊野外再突破。');
      if (!next.trial) return say(`你需要先完成「${next.trialLabel}」試煉。`);
      if (!w.protos.has(next.trial)) w.protos.set(next.trial, this.trialProtoFor({ ...REALMS[st.nextIndex], trial: next.trial, entryLevel: next.entryLevel, minLevel: next.minLevel, name: next.name }, me));
      const trial = w.clone(next.trial);
      trial.trialFor = me;
      trial.moveTo(room);
      room.broadcast(`{HIM}天空驟然變色，${trial.name}降臨在${me.name}面前！{NOR}\n`, me);
      me.tell(`{HIM}你運起全身功力衝擊${next.name}關隘，天地感應，${trial.name}降臨了！擊敗它才能突破！{NOR}\n`);
      w.d.cave?.weakenTribulation?.(me, trial);
      w.d.combat.startFight(trial, me, 'kill');
      w.d.view?.ceremony(me, { kind: 'trial', from: st.stage?.name || null, to: next.name, name: trial.name });
      return `天劫降臨：${trial.name}`;
    }
    const pillSpec = UNIFIED_PILLS[st.nextIndex];
    const pill = pillSpec ? this._findPill(me, pillSpec) : null;
    let chance = 0.6 + ((Number(me.attr?.('con')) || 20) + (Number(me.attr?.('luck')) || 20) - 40) / 100 + (Number(me.breakthroughBonus) || 0) / 100
      + (Number(w.d.cave?.breakthroughBonus?.(me)) || 0);
    let bodyNote = '';
    if (st.nextIndex === 8) {
      const bm = w.d.body?.modifiers?.(me) || {};
      const res = Number(bm.resonanceBonus) || 1;
      const bonusBody = Math.max(0, Math.min(0.2, (res - 1) * 0.5 + (Number(me.fanren?.body?.tiLevel) || 1) / 40000));
      chance += bonusBody;
      if (bonusBody > 0) bodyNote = `；體修／法體共鳴加成 +${Math.round(bonusBody * 100)}%`;
    }
    chance = Math.max(0.05, Math.min(0.95, chance));
    // G-11（純靈界）：失敗消耗丹藥並調息 5 分鐘；連敗 3 次後，第 4 次必定成功。
    const sure = w.pureLingjie && (Number(me.breakthroughFails) || 0) >= 3;
    if (w.pureLingjie) {
      me.tell(sure ? '{HIY}三次受挫，道基反而圓融——此番衝關十拿九穩（必定成功）。{NOR}\n'
        : `衝關成功率約 ${Math.round(chance * 100)}%；失敗將${pill ? `耗去一枚${pill.name}，並` : ''}調息 5 分鐘、破境底蘊 +10%。\n`);
    }
    me.act(`${me.name}盤膝而坐，周身真氣鼓盪，衣袍無風自動。\n`, `你盤膝而坐，將全身真氣聚於丹田，向${next.name}的關隘發起衝擊……\n`);
    if (sure || w.rng.chance(chance)) {
      me.breakthroughFails = 0;
      if (pill) pill.moveTo(null);
      const fromLevel = st.level;
      const nextEntry = Number(next.entryLevel) || st.cap + 1;
      // 原子同步：p.realm(目標階)＋p.level(下一階起跳)＋p.exp(補足等級經驗下限)
      me.realm = st.nextIndex;
      Lw._setLevel(me, nextEntry);
      me.realm = st.nextIndex;
      if (me.fanren?.lingjie?.active) me.fanren.level = me.level;
      if (me.fanren?.lingjie?.active && st.nextIndex >= 9) {
        try {
          w.d.lingjie?.installXianjie?.();
          const xs = w.d.lingjie?.syncXianjie?.(me);
          if (xs && st.nextIndex === 9) { xs.trueImmortal = true; xs.xianyuanShi = Math.max(Number(xs.xianyuanShi) || 0, 1000); w.d.lingjie?.beginAscensionStage3?.(me); }
        } catch (err) { swallow('cultivate._unifiedBreakthrough', err); /* 仙界掛載失敗不影響突破 */ }
      }
      Lw.syncExpToLevel(me, me.level);
      me.breakthroughBonus = 0;
      me.trialPassed = null;
      me.fullHeal?.();
      me.food = me.maxFood; me.water = me.maxWater;
      try { w.d.login?.sendVitals?.(me); } catch (err) { swallow('cultivate._unifiedBreakthrough', err); /* 選配 */ }
      const capNow = Lw.realmInfoFor(me, me.level)?.cap ?? st.cap;
      const msg = `{HIY}一聲輕響在體內迴盪，桎梏應聲而破！你突破到了「${next.name}」境界！{NOR}\n目前境界：${fanrenStageOf(me.level)}・L${me.level} / 鎖頂 L${capNow}（L${fromLevel} → L${me.level}${bodyNote}）`;
      me.tell(`${msg}\n`);
      try { w.d.channel?.system?.(`{HIY}【天象】${me.name}突破至${next.name}境界，天邊隱隱傳來一聲清鳴。{NOR}`); } catch (err) { swallow('cultivate._unifiedBreakthrough', err); /* 選配 */ }
      try { w.d.login?.save?.(me); } catch (err) { swallow('cultivate._unifiedBreakthrough', err); /* 選配 */ }
      w.d.view?.ceremony(me, { kind: st.nextIndex === 9 ? 'ascend' : 'breakthrough', ...(st.nextIndex === 9 ? { plane: 'xianjie' } : {}), result: 'success', from: st.stage?.name || null, to: next.name, level: me.level });
      return msg;
    }
    const bonusNow = Math.min(35, (Number(me.breakthroughBonus) || 0) + (w.pureLingjie ? 10 : 5));
    me.breakthroughBonus = bonusNow;
    w.d.view?.ceremony(me, { kind: 'breakthrough', result: 'fail', from: st.stage?.name || null, to: next.name, level: st.level });
    if (w.pureLingjie) {
      me.breakthroughFails = (Number(me.breakthroughFails) || 0) + 1;
      me.breakthroughRest = Date.now() + 5 * 60 * 1000;
      pill?.moveTo(null);
      try { w.d.login?.save?.(me); } catch (err) { swallow('cultivate._unifiedBreakthrough', err); /* 選配 */ }
      return say(`{HIR}真氣在${next.name}關隘前反震而回，經脈隱隱作痛（連敗 ${me.breakthroughFails} 次）。${pill ? `${pill.name}藥力耗盡；` : ''}調息 5 分鐘後可再試，破境底蘊 +10%（目前 +${bonusNow}%）。{NOR}`);
    }
    return say(`{HIR}真氣在${next.name}關隘前反震而回，經脈微微發麻，道基未損；破境底蘊累積 +5%（目前 +${bonusNow}%）。整備後可再輸入 breakthrough。{NOR}`);
  },

  breakthrough(me) {
    if (this.isUnifiedRealmPlayer(me)) return this._unifiedBreakthrough(me);
    const w = this.world;
    const { idx: nextIdx, next, curLevel, enforceLevelGate } = this.nextRealmFor(me);
    if (!next) return me.tell('你已經到達這個世界所能容納的最高境界了。\n');
    if (me.isFighting()) return me.tell('戰鬥中無法突破！\n');
    const ALT_PILLS = {
      zhuji: ['zhuji-dan', '築基丹'],
      jindan: ['jiejin-dan', '結金丹', 'zhuji-dan', '凝金丹', 'jindan-pill'],
      yuanying: ['jiangchen-dan', '降塵丹', 'yuanying-fruit'],
      huashen: ['huashen-dan', 'butian-dan', '化神丹', '補天丹', 'lianxu-dan', '煉虛丹', 'heti-dan', '合體丹', 'dujie-dan', '渡劫丹'],
    };
    const hasRealmPill = (o, key) => {
      if (o.pill?.effect === 'realm' && o.pill.realm === key) return true;
      const alts = ALT_PILLS[key] || [];
      const bare = String(o.protoId || '').split('/').pop();
      return alts.includes(bare) || alts.includes(o.name);
    };
    const lacks = [];
    if (next.minLevel && enforceLevelGate && curLevel < next.minLevel) lacks.push(`等級需要達 L${next.minLevel}（目前 L${curLevel}）`);
    if (me.exp < next.exp) lacks.push(`經驗需要 ${next.exp}（目前 ${me.exp}）——打怪、切磋、劇情與懸賞都有經驗，hunt 看附近適合的對手`);
    if (me.maxNeili < next.neili) lacks.push(`內力上限需要 ${next.neili}（目前 ${me.maxNeili}）——dazuo 〈氣血〉 打坐提升內力上限，最多到內功等級允許的 ${this.forceCap(me)}${this.forceCap(me) < next.neili ? '，先把內功練高' : ''}`);
    const pill = next.item ? me.inv.find((o) => hasRealmPill(o, next.item)) : null;
    if (next.item && !pill) {
      const mat = [...w.protos.values()].find((x) => x.pill?.effect === 'realm' && x.pill.realm === next.item);
      lacks.push(`需要突破材料（${ITEM_NAMES[next.item]}）${mat ? `——${w.d.require.itemSource(mat.id, me) || '各地首領身上可能帶著'}（intel 材料 看全部）` : ''}`);
    }
    if (me.hp < me.maxHp * 0.8) lacks.push('氣血要在八成以上');
    if (lacks.length) return me.tell(`你想要突破到{HIY}${next.name}{NOR}境界，但是：\n  ${lacks.join('\n  ')}\n`);

    if (next.trial && me.trialPassed !== next.id) {
      const room = me.room();
      if (room.has('city') || room.has('safe')) return me.tell('天劫將至！在城裡渡劫會殃及無辜，請到荒郊野外再突破。\n');
      // v109：純靈界沒有人界的天劫怪原型——依目標境界動態生成對應天劫化身（雷劫／心魔／星劫）。
      if (!w.protos.has(next.trial)) w.protos.set(next.trial, this.trialProtoFor(next, me));
      const trial = w.clone(next.trial);
      trial.trialFor = me;
      trial.moveTo(room);
      room.broadcast(`{HIM}天空驟然變色，${trial.name}降臨在${me.name}面前！{NOR}\n`, me);
      me.tell(`{HIM}你運起全身功力衝擊${next.name}關隘，天地感應，${trial.name}降臨了！擊敗它才能突破！{NOR}\n`);
      w.d.cave?.weakenTribulation?.(me, trial);
      w.d.combat.startFight(trial, me, 'kill');
      return;
    }

    const S = w.d.skills;
    // 突破成功率吃有效根骨與福緣（玩家依境界加成）
    let chance = 0.6 + (me.attr('con') + me.attr('luck') - 40) / 100 - me.realm * 0.05 + (S.forceBest(me, 'breakthrough', 0) * S.forceSynergy(me)) / 100 + (Number(me.breakthroughBonus) || 0) / 100
      + (Number(w.d.cave?.breakthroughBonus?.(me)) || 0);
    chance = Math.max(0.05, Math.min(0.95, chance));
    if (pill) pill.moveTo(null);
    me.trialPassed = null;
    me.act(`${me.name}盤膝而坐，周身真氣鼓盪，衣袍無風自動。\n`, `你盤膝而坐，將全身真氣聚於丹田，向${next.name}的關隘發起衝擊……\n`);
    if (w.rng.chance(chance)) {
      me.realm = Math.max(me.realm, nextIdx);
      // v99／v102：破境成功「靈氣灌體」+5 級緩衝；新階起跳與舊存檔不降階由單一階梯對齊。
      const levelTracked = enforceLevelGate || me.level !== null && me.level !== undefined && Number.isFinite(Number(me.level));
      const targetEntry = levelTracked
        ? (next.entryLevel && next.entryLevel >= 230 ? Math.max(curLevel, next.entryLevel) : curLevel)
        : undefined;
      w.d.leveling?.onRealmBreakthrough?.(me, curLevel, targetEntry);
      me.breakthroughBonus = 0;
      me.fullHeal();
      me.food = me.maxFood;
      me.water = me.maxWater;
      me.tell(`{HIY}一聲輕響在體內迴盪，桎梏應聲而破！你突破到了「${next.name}」境界！{NOR}\n`);
      w.d.channel.system(`{HIY}【天象】${me.name}突破至${next.name}境界，天邊隱隱傳來一聲清鳴。{NOR}`);
      w.d.login.save(me);
    } else {
      me.neili = 0;
      if (w.d?.lingjie?.sagaDeviationBlock?.(me)) {
        me.tell('{HIY}真氣在經脈中暴走，卻被識海中的金剛舍利佛光一蕩而散——此次突破未成，並未走火入魔。{NOR}\n');
        me.room()?.broadcast(`${me.name}面色數變，最終緩緩吐出一口濁氣。\n`, me);
      } else {
        me.deviation = 600;
        me.hp = Math.min(me.hp, me.maxHp);
        me.tell('{HIR}真氣在經脈中亂竄，你「哇」地噴出一口鮮血——突破失敗，走火入魔了！（十分鐘內氣血上限降低兩成）{NOR}\n');
        me.room()?.broadcast(`${me.name}突然臉色慘白，噴出一口鮮血。\n`, me);
      }
    }
    w.d.login.sendVitals(me);
  },

  // 天劫化身原型（純靈界動態生成用）：等級對齊目標境界的關隘門檻，擊敗後才能突破。
  trialProtoFor(next, me) {
    const w = this.world;
    const id = next.trial;
    const L = Math.max(20, Math.round(Number(next.entryLevel || next.minLevel || me?.level || 100)));
    const label = ({ 'common/thunder-spirit': '天劫雷靈', 'common/heart-demon': '心魔', 'common/star-tribulation': '星劫化身', 'xian/feisheng-leijie': '飛昇雷劫' })[id]
      || `${next.name}天劫化身`;
    const weapon = w.protos.has('common/steel-sword') ? 'common/steel-sword' : null;
    const cat = weapon ? 'sword' : 'unarmed';
    return {
      id, kind: 'npc', zone: 'common', name: label, title: `${next.name}天劫`,
      desc: `修士衝擊${next.name}關隘時，天地靈氣與心念凝成的天劫化身「${label}」；擊敗它才能渡過此劫。`,
      gender: 'none', level: L, flags: ['boss', 'trial'],
      skills: { force: L, [cat]: L, dodge: L, parry: L, literate: Math.min(L, 150) },
      ...(weapon ? { weapon } : {}), wear: [],
      abilities: [
        { name: `${label}・劫雷`, kind: 'damage', mult: 1.8, chance: 0.16, msg: `$N周身劫雲翻湧，一記「${label}・劫雷」直劈$n的$l！` },
        { name: `${label}・天威`, kind: 'aoe', mult: 1.2, chance: 0.08, msg: `$N靈壓如山傾落，「${label}・天威」向四周碾壓而去！` },
      ],
      attackMsgs: [
        `$N周身劫雲翻湧，一擊轟向$n的$l！`,
        `$N靈壓如山，重重壓向$n的$l！`,
      ],
      drops: [],
      ask: { '天劫|渡劫|突破': `擊敗${label}後，趁天地靈氣未散再輸入 breakthrough 便可衝擊${next.name}。` },
    };
  },

  // 天劫 NPC 被打倒時呼叫
  // 天劫 NPC 被打倒時呼叫（兼容 legacy REALMS 與統一 9 階表）
  onTrialKilled(p, npc) {
    const next = this.nextRealmFor(p).next;
    if (!next || !next.trial || npc.protoId !== next.trial) return false;
    p.trialPassed = next.id;
    p.tell(`{HIY}你渡過了天劫！趁著天地靈氣還在，快輸入 breakthrough 突破到${next.name}！{NOR}\n`);
    return true;
  },
};
export const ITEM_NAMES = {
  zhuji: '築基丹', jindan: '凝金丹', yuanying: '降塵丹', huashen: '化神丹／煉虛丹／合體丹／渡劫丹',
};
