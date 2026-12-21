import { RENJIE_WOMEN, RENJIE_WOMAN_BY_ID } from '../content/renjie-sects.js';
import { LINGJIE_WOMEN, LINGJIE_WOMAN_BY_ID, LINGJIE_STYLE_LABELS } from '../content/lingjie-abyss.js';
import { XIANJIE_WOMEN, XIANJIE_WOMAN_BY_ID, XIANJIE_STYLE_LABELS } from '../content/xianjie-minghan.js';

export const DIANFENG_TIERS = Object.freeze([
  { tier: 1, name: '培元固本', level: 230, pct: 0.10 },
  { tier: 2, name: '陰陽合鳴', level: 459, pct: 0.18 },
  { tier: 3, name: '顛鳳涅槃', level: 666, pct: 0.25 },
  { tier: 4, name: '道侶圓滿', level: 987, pct: 0.35 },
]);
export const PARTNER_ACTIVE_LIMIT = 3;
export const PARTNER_BENCH_PASSIVE = 0.30;
export const DIANFENG_MANUAL = 'renjie/dianfeng-peiyuan-gong-yujian';
export const PARTNER_WOMEN = Object.freeze([...RENJIE_WOMEN, ...LINGJIE_WOMEN, ...XIANJIE_WOMEN]);
export const PARTNER_WOMAN_BY_ID = Object.freeze({ ...RENJIE_WOMAN_BY_ID, ...LINGJIE_WOMAN_BY_ID, ...XIANJIE_WOMAN_BY_ID });

function baseName(name) {
  return String(name || '').replace(/（.*?）/g, '').replace(/\(.*?\)/g, '').trim();
}

function levelOfWorld(p) {
  const raw = p?.world?.d?.leveling?.levelOf?.(p) ?? p?.level;
  const n = Number(raw);
  return Number.isFinite(n) ? n : 1;
}

export function resolvePartnerWoman(ref, p = null) {
  const raw = String(ref || '').trim();
  if (!raw) return null;
  const low = raw.toLowerCase();
  let hits = PARTNER_WOMEN.filter((w) => w.id === low || w.name === raw || baseName(w.name) === baseName(raw));
  if (!hits.length) hits = PARTNER_WOMEN.filter((w) => baseName(w.name).includes(baseName(raw)));
  if (!hits.length) return null;
  if (hits.length === 1 || !p) return hits[0];
  const L = levelOfWorld(p);
  const room = p.room?.()?.id || '';
  const ok = hits.filter((w) => room === w.room || L >= w.level);
  return ok.find((w) => w.lingjie || w.xianjie) || ok[0] || hits[0];
}

export default {
  init(world) { this.world = world; },

  ensure(p) {
    if (!p || !p.isPlayer) return null;
    if (!p.partner || typeof p.partner !== 'object' || Array.isArray(p.partner)) {
      p.partner = { learned: false, roster: {}, active: [], bench: [] };
    }
    const s = p.partner;
    s.learned = !!s.learned;
    if (!s.roster || typeof s.roster !== 'object' || Array.isArray(s.roster)) s.roster = {};
    if (!Array.isArray(s.active)) s.active = [];
    if (!Array.isArray(s.bench)) s.bench = [];
    for (const id of Object.keys(s.roster)) if (!PARTNER_WOMAN_BY_ID[id]) delete s.roster[id];
    s.active = [...new Set(s.active.filter((id) => s.roster[id]))].slice(0, PARTNER_ACTIVE_LIMIT);
    s.bench = [...new Set(s.bench.filter((id) => s.roster[id] && !s.active.includes(id)))];
    return s;
  },

  levelOf(p) {
    return levelOfWorld(p);
  },

  _flagUnlocked(p, flag) {
    try {
      const xs = this.world?.d?.lingjie?.xianState?.(p);
      return !!(xs?.minghan?.events?.[flag] || xs?.story?.events?.[flag]);
    } catch { return false; }
  },

  tierOf(p) {
    const L = this.levelOf(p);
    let cur = 0;
    for (const t of DIANFENG_TIERS) if (L >= t.level) cur = t.tier;
    return cur;
  },

  tierInfo(p) {
    return DIANFENG_TIERS.find((t) => t.tier === this.tierOf(p)) || null;
  },

  learnDianfeng(p) {
    const s = this.ensure(p);
    if (!s) return { ok: false, error: '只有修士本人能修習《顛鳳培元功》。' };
    if (s.learned) return { ok: false, error: '你已修成《顛鳳培元功》。' };
    const F = this.world?.d?.fanren;
    const L = this.levelOf(p);
    if (L < 230) return { ok: false, error: `《顛鳳培元功》第一重・培元固本須達築基初期（L230+），目前 L${L}。` };
    if (!F?.findItemInInv?.(p, DIANFENG_MANUAL) && !F?.findItemInInv?.(p, 'dianfeng-peiyuan-gong-yujian')) {
      return { ok: false, error: '你身上沒有《顛鳳培元功》玉簡；可於合歡宗顛鳳秘殿、燕家堡外圍或萬寶樓取得。' };
    }
    F.consumeItem(p, DIANFENG_MANUAL, 1);
    s.learned = true;
    return { ok: true, tier: this.tierOf(p), text: `已修成《顛鳳培元功》！目前第 ${Math.max(1, this.tierOf(p))} 重，隨行女修功力反哺比例 ${Math.round((this.tierInfo(p)?.pct || 0.10) * 100)}%。` };
  },

  sync(p) {
    const s = this.ensure(p);
    if (!s) return;
    const L = this.levelOf(p);
    for (const id of Object.keys(s.roster)) {
      const w = PARTNER_WOMAN_BY_ID[id];
      const rec = s.roster[id];
      if (!w || !rec) continue;
      rec.level = Math.max(w.level, Math.min(w.xianjie ? 4599 : w.lingjie ? 2026 : 1110, L));
    }
  },

  dualcult(p, ref = '') {
    const s = this.ensure(p);
    if (!s) return '只有修士本人能收錄雙修夥伴。\n';
    const raw = String(ref || '').trim();
    if (!raw || /^(list|status|名冊|名册|狀態|状态)$/i.test(raw)) return this.statusText(p);
    if (/^(learn|修習|修习|學習|学习)$/i.test(raw)) { const r = this.learnDianfeng(p); return (r.ok ? r.text : r.error) + String.fromCharCode(10); }
    if (!s.learned) return '尚未修成《顛鳳培元功》：請先取得玉簡並輸入 partner learn。\n';
    const tier = this.tierOf(p);
    if (tier < 1) return `尚未達《顛鳳培元功》第一重（L230），無法開啟 dualcult。\n`;
    const w = resolvePartnerWoman(raw, p);
    if (!w) return `沒有「${raw}」這位可雙修女角；可選：${PARTNER_WOMEN.map((x) => baseName(x.name)).join('、')}。\n`;
    if (w.requireFlag && !this._flagUnlocked(p, w.requireFlag)) {
      return `【劇情未達】${baseName(w.name)}須先完成仙界劇情事件 ${String(w.requireFlag).toUpperCase()}（lingjie xianjie minghan｜lingjie xianjie story）後方可收錄雙修。\n`;
    }
    const room = p.room?.()?.id || '';
    if (room !== w.room && this.levelOf(p) < w.level) {
      return `須至「${w.room}」與${baseName(w.name)}相見，或等級達 L${w.level} 後方能收錄（目前 L${this.levelOf(p)}）。\n`;
    }
    if (s.roster[w.id]) {
      if (s.active.includes(w.id)) return `${baseName(w.name)}已在隨行雙修隊伍中（${s.active.length}/${PARTNER_ACTIVE_LIMIT}）。\n`;
      return this.setActive(p, w.id);
    }
    const styleSrc = LINGJIE_WOMAN_BY_ID[w.id] || w;
    s.roster[w.id] = {
      id: w.id, name: baseName(w.name), baseLevel: w.level, level: Math.max(w.level, this.levelOf(p)),
      mul: w.mul, special: !!w.special, body: w.body,
      style: styleSrc.style || null, styleKey: styleSrc.styleKey || null,
      skill: styleSrc.skill || null, pool: w.lingjie ? 'lingjie' : w.xianjie ? 'xianjie' : 'renjie', at: Date.now(),
    };
    if (s.active.length < PARTNER_ACTIVE_LIMIT) s.active.push(w.id);
    else s.bench.push(w.id);
    this.sync(p);
    const where = s.active.includes(w.id) ? `隨行出戰位（${s.active.length}/${PARTNER_ACTIVE_LIMIT}）` : '後備欄（背景被動）';
    const styleTag = styleSrc.style ? `，流派【${styleSrc.style}】` : '';
    return `已與【${baseName(w.name)}】（${w.title}，非掌門${styleTag}）雙修結侶！收錄至${where}；《顛鳳》反哺比例 ${Math.round((this.tierInfo(p)?.pct || 0.10) * 100)}%，體質加乘 ×${w.mul}。\n`;
  },

  setActive(p, ref = '') {
    const s = this.ensure(p);
    if (!s) return '';
    const w = resolvePartnerWoman(ref, p);
    if (!w || !s.roster[w.id]) return `尚未收錄「${ref}」；先輸入 dualcult ${ref} 或 partner list 查看名冊。\n`;
    if (s.active.includes(w.id)) return `${baseName(w.name)}已在隨行出戰位（${s.active.length}/${PARTNER_ACTIVE_LIMIT}）。\n`;
    s.bench = s.bench.filter((id) => id !== w.id);
    let swapped = null;
    if (s.active.length >= PARTNER_ACTIVE_LIMIT) swapped = s.active.shift();
    s.active.push(w.id);
    if (swapped) s.bench.push(swapped);
    return `隨行雙修位已設為【${baseName(w.name)}】（${s.active.length}/${PARTNER_ACTIVE_LIMIT}）${swapped ? `；${baseName(PARTNER_WOMAN_BY_ID[swapped]?.name || swapped)} 替換轉入後備欄（被動 30%）` : ''}。\n`;
  },

  setBench(p, ref = '') {
    const s = this.ensure(p);
    if (!s) return '';
    const w = resolvePartnerWoman(ref, p);
    if (!w || !s.roster[w.id]) return `尚未收錄「${ref}」。\n`;
    if (s.bench.includes(w.id)) return `${baseName(w.name)}已在後備欄（背景被動 30%）。\n`;
    s.active = s.active.filter((id) => id !== w.id);
    if (!s.bench.includes(w.id)) s.bench.push(w.id);
    return `已將【${baseName(w.name)}】替換轉入靈寵後備欄：不佔出戰位，持續提供背景被動加成（30%${this.tierOf(p) >= 4 ? '，道侶圓滿後備光環 ×1.30' : ''}）；可隨時 partner active ${w.id} 輪換。\n`;
  },

  /**
   * 功力反哺：隨行女修總攻擊／法力按《顛鳳》比例加乘給主角；後備 30% 被動。
   * 回傳百分比（數字，例如 18.5 表示 +18.5%）。
   */
  bonus(p) {
    const s = this.ensure(p);
    const out = { learned: !!s?.learned, tier: 0, tierName: null, activePct: 0, benchPct: 0, totalPct: 0, atkPct: 0, neiliPct: 0, bench: 0, active: 0, roster: 0 };
    if (!s || !s.learned) return out;
    this.sync(p);
    const tier = this.tierOf(p);
    const info = DIANFENG_TIERS.find((t) => t.tier === tier);
    out.tier = tier;
    out.tierName = info?.name || null;
    if (!info) return out;
    let activePct = 0;
    for (const id of s.active) {
      const w = PARTNER_WOMAN_BY_ID[id];
      const rec = s.roster[id];
      if (!w || !rec) continue;
      const mul = tier >= 2 ? (Number(rec.mul) || Number(w.mul) || 1) : 1;
      activePct += info.pct * 100 * mul;
    }
    let benchPct = 0;
    for (const id of s.bench) {
      const w = PARTNER_WOMAN_BY_ID[id];
      const rec = s.roster[id];
      if (!w) continue;
      const mul = tier >= 2 ? (Number(rec?.mul) || Number(w.mul) || 1) : 1;
      const benchMul = tier >= 4 ? 1.30 : 1;
      benchPct += info.pct * 100 * PARTNER_BENCH_PASSIVE * mul * benchMul;
    }
    const total = activePct + benchPct;
    out.activePct = Math.round(activePct * 100) / 100;
    out.benchPct = Math.round(benchPct * 100) / 100;
    out.totalPct = Math.round(total * 100) / 100;
    out.atkPct = out.totalPct;
    out.neiliPct = out.totalPct;
    out.active = s.active.length;
    out.bench = s.bench.length;
    out.roster = Object.keys(s.roster).length;
    return out;
  },

  outgoingMultiplier(a, t, cat) {
    if (!a?.isPlayer) return 1;
    const b = this.bonus(a);
    if (!b.totalPct) return 1;
    return 1 + Math.min(0.6, (b.totalPct / 100) * 0.6);
  },

  incomingMultiplier(t, a, opts = {}) {
    if (!t?.isPlayer) return 1;
    const b = this.bonus(t);
    if (!b.totalPct) return 1;
    return Math.max(0.7, 1 - Math.min(0.3, (b.totalPct / 100) * 0.3));
  },

  maxNeiliMult(p) {
    const b = this.bonus(p);
    if (!b.totalPct) return 1;
    return 1 + Math.min(0.35, b.totalPct / 100);
  },

  styleOf(ref) {
    const raw = String(ref || '').trim();
    const low = raw.toLowerCase();
    const w = LINGJIE_WOMEN.find((x) => x.id === low || x.name === raw || baseName(x.name) === baseName(raw))
      || PARTNER_WOMEN.find((x) => x.id === low || x.name === raw || baseName(x.name) === baseName(raw))
      || PARTNER_WOMEN.find((x) => baseName(x.name).includes(baseName(raw)));
    if (!w) return null;
    return {
      id: w.id, name: baseName(w.name), style: w.style || null,
      styleLabel: LINGJIE_STYLE_LABELS[w.styleKey] || XIANJIE_STYLE_LABELS[w.styleKey] || w.style || null,
      skill: w.skill || null, skillTree: w.skillTree || (w.skill ? [w.skill] : []), passive: w.passive || null, dualBonus: w.dualBonus || null,
    };
  },

  stylesText() {
    const lines = ['══════ 靈界雙修池・六大流派（全非掌門）══════'];
    for (const w of LINGJIE_WOMEN) {
      lines.push(`  ・【${baseName(w.name)}】L${w.level}×${w.mul}｜流派：${w.style}（${LINGJIE_STYLE_LABELS[w.styleKey] || w.style}）｜主動：${w.skill}｜技能樹：${(w.skillTree || []).join('／')}`);
      lines.push(`　　共存後備被動：${w.passive}`);
    }
    lines.push(`══════ 仙界雙修池・${XIANJIE_WOMEN.length} 位（全非掌門，隨冥寒仙府事件與仙界劇情解鎖）══════`);
    for (const w of XIANJIE_WOMEN) {
      lines.push(`  ・【${baseName(w.name)}】L${w.level}×${w.mul}｜流派：${w.style}（${XIANJIE_STYLE_LABELS[w.styleKey] || w.style}）｜主動：${w.skill}｜技能樹：${(w.skillTree || []).join('／')}｜解鎖：${String(w.requireFlag || '').toUpperCase()}`);
      lines.push(`　　共存後備被動：${w.passive}`);
    }
    lines.push('  指令：dualcult <女角> 收錄｜partner active／bench 輪換｜partner style <女角> 查看流派技能樹。');
    return lines.join('\n') + '\n';
  },

  statusText(p) {
    const s = this.ensure(p);
    const b = this.bonus(p);
    const L = this.levelOf(p);
    const nameOf = (id) => baseName(PARTNER_WOMAN_BY_ID[id]?.name || id);
    const lines = [
      '══════ 女修雙修系統・《顛鳳培元功》══════',
      `  心法：${s.learned ? `已修成（第 ${Math.max(1, b.tier)} 重${b.tierName ? `・${b.tierName}` : ''}）` : '未修成（partner learn 消耗《顛鳳培元功》玉簡，需 L230+）'}`,
      `  境界 ${L}：${b.tier ? `反哺比例 ${Math.round((DIANFENG_TIERS.find((t) => t.tier === b.tier)?.pct || 0) * 100)}%（特殊體質第 2 重起 ×1.25–1.4）` : '未達第一重 L230'}`,
      `  隨行雙修位（${s.active.length}/${PARTNER_ACTIVE_LIMIT}）：${s.active.map(nameOf).join('、') || '（空）'}｜總反哺 ${b.activePct}%`,
      `  後備靈寵欄（${s.bench.length}）：${s.bench.map(nameOf).join('、') || '（空）'}｜背景被動 30% 合計 ${b.benchPct}%${b.tier >= 4 ? '（道侶圓滿後備光環 ×1.30）' : ''}`,
      `  合計功力加乘：+${b.totalPct}%（攻擊／法力上限同步增幅；戰鬥攻防已套用）`,
      `  可收錄女角（17 位全非掌門）：${RENJIE_WOMEN.map((w) => `${baseName(w.name)}(L${w.level}×${w.mul})`).join('、')}`,
      `  靈界雙修池（6 位・L1350–L1820・流派：忘情訣／大乘冰魄／魔道／鬼道／修羅蛛／空魚族）：${LINGJIE_WOMEN.map((w) => `${baseName(w.name)}(L${w.level}×${w.mul}・${w.style})`).join('、')}`,
      `  仙界雙修池（${XIANJIE_WOMEN.length} 位・L${Math.min(...XIANJIE_WOMEN.map((w) => w.level))}–L${Math.max(...XIANJIE_WOMEN.map((w) => w.level))}・全非掌門・隨仙界劇情解鎖）：${XIANJIE_WOMEN.map((w) => `${baseName(w.name)}(L${w.level}×${w.mul}・${w.style})`).join('、')}`,
      '  指令：partner learn｜dualcult <女角／id>｜partner active <女角>｜partner bench <女角>｜partner styles｜partner status。',
    ];
    return lines.join('\n') + '\n';
  },

  command(p, arg = '') {
    const s = this.ensure(p);
    if (!s) return '只有修士本人能使用雙修系統。\n';
    const raw = String(arg || '').trim();
    if (!raw || /^(status|狀態|状态|list|列表|名冊|名册|show)$/i.test(raw)) return this.statusText(p);
    const parts = raw.split(/\s+/);
    const head = parts[0].toLowerCase();
    const rest = parts.slice(1).join(' ').trim();
    if (/^(learn|修習|修习|學習|学习)$/i.test(head)) {
      const r = this.learnDianfeng(p);
      return (r.ok ? r.text : r.error) + '\n';
    }
    if (/^(styles|流派|流派列表)$/i.test(head)) return this.stylesText();
    if (/^(style|tree|流派樹|技能樹)$/i.test(head)) {
      const info = this.styleOf(rest || raw);
      if (!info) return `沒有「${rest || raw}」這位雙修女角。\n`;
      return `【${info.name}】流派：${info.style || '（未標記）'}${info.styleLabel ? `（${info.styleLabel}）` : ''}｜主動技能：${info.skill || '無'}｜技能樹：${(info.skillTree || []).join('、') || '無'}\n  共存後備被動：${info.passive || '無'}\n  共鳴：${info.dualBonus || '無'}\n`;
    }
    if (/^(active|出戰|出战|隨行|随行)$/i.test(head)) return rest ? this.setActive(p, rest) : this.statusText(p);
    if (/^(bench|後備|后备|替補|替补)$/i.test(head)) return rest ? this.setBench(p, rest) : this.statusText(p);
    if (/^(dualcult|雙修|双修|收錄|收录)$/i.test(head)) return this.dualcult(p, rest);
    return `用法：partner [status]｜partner learn｜partner styles｜partner style <女角>｜partner active <女角>｜partner bench <女角>｜dualcult <女角>。\n`;
  },
};
