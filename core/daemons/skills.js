// SKILL_D：有效等級、技能上限、升級、攻擊技能選擇、招式敘述。

import { REALMS } from '../realms.js';
import { BODY_PARTS, DEFAULT_DODGE, DEFAULT_PARRY_HAND, DEFAULT_PARRY_WEAPON } from '../content/skills.js';

export default {
  init(world) {
    this.world = world;
  },

  get defs() {
    return this.world.content.skills || {};
  },

  def(id) {
    return this.defs[id] || null;
  },

  name(id) {
    return this.defs[id]?.name || id;
  },

  // 有效等級 = 基本功 ÷ 2 + 激發的特殊功（加上暫時的 buff）
  // NPC 一律用等級換算（0.75 × level），不受內容檔裡技能寫多高影響，難度只看 level 與菁英／首領標記
  eff(l, cat) {
    if (!l.isPlayer && l.level) return Math.round(l.level * 0.75) + (l.buffs?.[cat]?.amount || 0);
    const base = l.skills[cat] || 0;
    const special = Math.max(0, ...this.list(l, cat).map((sp) => l.skills[sp] || 0));
    const buff = l.buffs?.[cat]?.amount || 0;
    return Math.floor(base / 2) + special + buff;
  },

  // ---------- 同一類可以同時激發多門特殊功夫（內功只能一門） ----------
  // enabled[cat] 是主技能（等級最高的那門），enabledSet[cat] 是這一類激發中的全部
  list(l, cat) {
    const set = l.enabledSet?.[cat];
    if (set?.length) return set;
    return l.enabled?.[cat] ? [l.enabled[cat]] : [];
  },

  // 這一招隨機用哪一門
  pick(l, cat) {
    const L = this.list(l, cat);
    return L.length > 1 ? this.world.rng.pick(L) : L[0] || null;
  },

  isEnabled(l, cat, sp) {
    return this.list(l, cat).includes(sp);
  },

  syncPrimary(l, cat) {
    const L = this.list(l, cat);
    if (!L.length) { delete l.enabled[cat]; if (l.enabledSet) delete l.enabledSet[cat]; return; }
    l.enabled[cat] = L.reduce((a, b) => ((l.skills[b] || 0) > (l.skills[a] || 0) ? b : a));
  },

  enableAdd(l, cat, sp) {
    if (cat === 'force') { l.enabled.force = sp; if (l.enabledSet) delete l.enabledSet.force; return; }
    const L = [...this.list(l, cat)];
    if (!L.includes(sp)) L.push(sp);
    l.enabledSet = { ...(l.enabledSet || {}), [cat]: L };
    this.syncPrimary(l, cat);
  },

  enableRemove(l, cat, sp) {
    const L = sp ? this.list(l, cat).filter((x) => x !== sp) : [];
    l.enabledSet = { ...(l.enabledSet || {}), [cat]: L };
    this.syncPrimary(l, cat);
  },

  // 這門功夫被激發在哪些類別
  enabledAs(l, sp) {
    const cats = new Set([...Object.keys(l.enabled || {}), ...Object.keys(l.enabledSet || {})]);
    return [...cats].filter((c) => this.isEnabled(l, c, sp));
  },

  // 技能上限 = ∛(exp×10 + 1000) × 悟性倍率 × 境界倍率
  cap(l) {
    const wx = 1 + ((l.attrs.int || 20) - 20) * 0.01;
    return Math.floor(Math.cbrt(l.exp * 10 + 1000) * wx * REALMS[l.realm || 0].mult);
  },

  // 從 lv 級升到 lv+1 級要多少技能點：線性的平緩曲線（舊版是 (lv+1)²，高等級時太陡）
  need(lv) {
    return 6 * (lv + 1) + 20;
  },

  // 加技能點，回傳升了幾級；超過上限就卡住
  improve(l, skill, amount) {
    if (!l.skills[skill]) l.skills[skill] = 0;
    l.pts[skill] = (l.pts[skill] || 0) + amount;
    let up = 0;
    const before = l.skills[skill];
    const cap = this.cap(l);
    while (l.pts[skill] >= this.need(l.skills[skill])) {
      if (l.skills[skill] + 1 > cap) {
        l.pts[skill] = this.need(l.skills[skill]) - 1;
        l.tell?.(`你的${this.name(skill)}已經到了目前經驗所能領悟的極限（${cap} 級）。\n`);
        break;
      }
      l.pts[skill] -= this.need(l.skills[skill]);
      l.skills[skill]++;
      up++;
    }
    if (up) l.tell?.(`{HIC}你的「${this.name(skill)}」進步了！目前 ${l.skills[skill]} 級。{NOR}\n`);
    if (up && l.isPlayer) for (const c of this.enabledAs(l, skill)) this.syncPrimary(l, c);
    // 練到絕招需要的等級：當場告訴玩家怎麼施展
    const d = up && l.isPlayer ? this.defs[skill] : null;
    for (const [key, pf] of Object.entries(d?.performs || {})) {
      if (pf.minLevel <= before || pf.minLevel > l.skills[skill]) continue;
      const primary = d.cats[0];
      l.tell(`{HIY}★ 你的${d.name}練到 ${pf.minLevel} 級，領悟了絕招「${pf.name}」！戰鬥中輸入 perform ${primary}.${key} 施展（耗內力 ${pf.cost}）。{NOR}\n`);
    }
    return up;
  },

  // 攻擊時用哪一類技能
  attackCat(l) {
    const wp = l.weapon();
    if (wp?.weapon) return wp.weapon.skill;
    if (l.enabled.spells && this.eff(l, 'spells') >= this.eff(l, 'unarmed')) return 'spells';
    return 'unarmed';
  },

  attackAction(l, cat) {
    const rng = this.world.rng;
    const sp = this.pick(l, cat);
    if (l.attackMsgs) return rng.pick(l.attackMsgs);
    const list = (sp && this.defs[sp]?.actions) || this.defs[cat]?.actions || this.defs.unarmed.actions;
    return rng.pick(list);
  },

  dodgeMsg(l, sp = this.pick(l, 'dodge')) {
    return this.world.rng.pick((sp && this.defs[sp]?.dodgeMsgs) || DEFAULT_DODGE);
  },

  parryMsg(l, sp = this.pick(l, 'parry')) {
    if (sp && this.defs[sp]?.parryMsgs) return this.world.rng.pick(this.defs[sp].parryMsgs);
    return this.world.rng.pick(l.weapon() ? DEFAULT_PARRY_WEAPON : DEFAULT_PARRY_HAND);
  },

  bodyPart() {
    return this.world.rng.pick(BODY_PARTS);
  },

  forceSkill(l) {
    return l.enabled.force || null;
  },

  // 列出某人能 perform 的招式
  // 絕招進度：已練成的、差等級的、要先激發的、本門派還沒學的都列出來（perform、武功面板、提示共用）
  performGuide(l) {
    const out = [];
    for (const [sp, d] of Object.entries(this.defs)) {
      if (!d.performs) continue;
      const known = (l.skills[sp] || 0) > 0 || (l.pts?.[sp] || 0) > 0;
      const mine = !!d.family && d.family === l.family;
      if (!known && !mine) continue;
      const primary = d.cats[0];
      const lv = l.skills[sp] || 0;
      for (const [key, pf] of Object.entries(d.performs)) {
        let state = 'ok';
        let need = '';
        if (!known) [state, need] = ['learn', `先向師父學「${d.name}」（learn），練到 ${pf.minLevel} 級`];
        else if (lv < pf.minLevel) [state, need] = ['level', `${d.name}要 ${pf.minLevel} 級（目前 ${lv}）——向師父 learn 或 practice ${primary}`];
        out.push({ cat: primary, skill: sp, skillName: d.name, key, name: pf.name, cost: pf.cost, minLevel: pf.minLevel, state, need });
      }
    }
    return out.sort((a, b) => (a.state === 'ok' ? 0 : 1) - (b.state === 'ok' ? 0 : 1) || a.minLevel - b.minLevel);
  },

  // 會的絕招全部都能用（不必先激發；NPC 仍看自己激發的功夫）
  performsOf(l) {
    const out = [];
    const ids = l.isPlayer ? Object.keys(l.skills).filter((k) => (l.skills[k] || 0) > 0) : Object.values(l.enabled);
    for (const sp of new Set(ids)) {
      const d = this.defs[sp];
      if (!d?.performs) continue;
      const cat = d.cats[0];
      if (!l.isPlayer && l.enabled[cat] !== sp) continue;
      for (const [key, pf] of Object.entries(d.performs)) out.push({ cat, skill: sp, key, ...pf });
    }
    return out;
  },

  // 絕招冷卻（回合數）：傷害 3、範圍 4、控場 5，可在武功定義裡用 cd 覆寫
  cooldownRounds(pf) {
    return pf.cd ?? (pf.kind === 'busy' ? 5 : pf.kind === 'aoe' ? 4 : 3);
  },

  cooldownLeft(l, pf) {
    const until = l.cooldowns?.[`${pf.cat}.${pf.key}`] || 0;
    return Math.max(0, Math.ceil((until - this.world.pulses) / 4));
  },

  // 給客戶端快捷列：能用的絕招與冷卻狀態
  performStatus(l) {
    return this.performsOf(l)
      .filter((pf) => (l.skills[pf.skill] || 0) >= pf.minLevel && this.attackCat(l) === pf.cat)
      .map((pf) => ({ key: `${pf.cat}.${pf.key}`, name: pf.name, cost: pf.cost, wait: this.cooldownLeft(l, pf), ok: l.neili >= pf.cost }));
  },

  // 整體實力，和 NPC 的 level 同一把尺：NPC 直接用 level；玩家用主要武功的有效等級 ÷ 1.5，
  // 再加 5 當作先天體能的底子（新角色約等於 5 級的怪）
  power(l) {
    if (!l.isPlayer && l.level) return l.level;
    const cats = ['force', 'dodge', 'parry', this.attackCat(l)];
    const avg = cats.reduce((a, c) => a + this.eff(l, c), 0) / cats.length;
    return Math.round(avg / 1.5) + 5;
  },
};
