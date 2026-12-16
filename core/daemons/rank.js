// RANK_D：依門派與境界給稱號；劍聖是全伺服器唯一的稱號。

import { FAMILIES, NO_FAMILY_RANKS, REALMS } from '../realms.js';

export default {
  init(world) {
    this.world = world;
  },

  familyName(f) {
    return FAMILIES[f]?.name || '無門無派';
  },

  rankNameFor(family, realm) {
    const list = FAMILIES[family]?.ranks || NO_FAMILY_RANKS;
    return list[Math.min(realm || 0, list.length - 1)];
  },

  rankName(p) {
    return this.rankNameFor(p.family, p.realm);
  },

  title(p) {
    const parts = [];
    if (this.world.state.kensei === p.id) parts.push('{HIY}【劍聖】{NOR}');
    else if (p.wiz >= 1) parts.push(`{HIM}【${WIZ_NAMES[p.wiz]}】{NOR}`);
    if (p.nation) {
      const n = this.world.state.nations[p.nation];
      if (n) parts.push(`{HIG}${n.name}${n.members[p.id] || '國民'}{NOR}`);
    }
    const sects = p.sectList?.() || (p.family ? [{ family: p.family }] : []);
    if (sects.length) parts.push(`{CYN}${sects.map((s) => `${this.familyName(s.family)}${this.rankNameFor(s.family, p.realm)}`).join('、')}{NOR}`);
    else parts.push(`{CYN}${this.familyName(null)}${this.rankNameFor(null, p.realm)}{NOR}`);
    if (p.title) parts.push(`「${p.title}」`);
    return parts.join(' ');
  },

  realmName(p) {
    return REALMS[p.realm || 0].name;
  },
};

export const WIZ_NAMES = ['玩家', '仙人', '見習巫師', '巫師', '大巫師', '天神'];
export const WIZ_IDS = ['(player)', '(immortal)', '(apprentice)', '(wizard)', '(arch)', '(admin)'];
