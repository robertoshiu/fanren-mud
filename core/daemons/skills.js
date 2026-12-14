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
  eff(l, cat) {
    const base = l.skills[cat] || 0;
    const sp = l.enabled[cat];
    const special = sp ? l.skills[sp] || 0 : 0;
    const buff = l.buffs?.[cat]?.amount || 0;
    return Math.floor(base / 2) + special + buff;
  },

  // 技能上限 = ∛(exp×10 + 1000) × 悟性倍率 × 境界倍率
  cap(l) {
    const wx = 1 + ((l.attrs.int || 20) - 20) * 0.01;
    return Math.floor(Math.cbrt(l.exp * 10 + 1000) * wx * REALMS[l.realm || 0].mult);
  },

  // 加技能點，回傳升了幾級；超過上限就卡住
  improve(l, skill, amount) {
    if (!l.skills[skill]) l.skills[skill] = 0;
    l.pts[skill] = (l.pts[skill] || 0) + amount;
    let up = 0;
    const cap = this.cap(l);
    while (l.pts[skill] >= (l.skills[skill] + 1) ** 2) {
      if (l.skills[skill] + 1 > cap) {
        l.pts[skill] = (l.skills[skill] + 1) ** 2 - 1;
        l.tell?.(`你的${this.name(skill)}已經到了目前經驗所能領悟的極限（${cap} 級）。\n`);
        break;
      }
      l.pts[skill] -= (l.skills[skill] + 1) ** 2;
      l.skills[skill]++;
      up++;
    }
    if (up) l.tell?.(`{HIC}你的「${this.name(skill)}」進步了！目前 ${l.skills[skill]} 級。{NOR}\n`);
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
    const sp = l.enabled[cat];
    if (l.attackMsgs) return rng.pick(l.attackMsgs);
    const list = (sp && this.defs[sp]?.actions) || this.defs[cat]?.actions || this.defs.unarmed.actions;
    return rng.pick(list);
  },

  dodgeMsg(l) {
    const sp = l.enabled.dodge;
    return this.world.rng.pick((sp && this.defs[sp]?.dodgeMsgs) || DEFAULT_DODGE);
  },

  parryMsg(l) {
    const sp = l.enabled.parry;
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
  performsOf(l) {
    const out = [];
    for (const [cat, sp] of Object.entries(l.enabled)) {
      const d = this.defs[sp];
      if (!d?.performs) continue;
      if (d.cats[0] !== cat) continue;
      for (const [key, pf] of Object.entries(d.performs)) out.push({ cat, skill: sp, key, ...pf });
    }
    return out;
  },

  // 依技能等級與經驗估算整體實力（consider 與經驗獎勵用）
  power(l) {
    if (!l.isPlayer && l.level) return l.level;
    const cats = ['force', 'dodge', 'parry', this.attackCat(l)];
    return Math.max(1, Math.round((cats.reduce((a, c) => a + this.eff(l, c), 0) / cats.length) * 2));
  },
};
