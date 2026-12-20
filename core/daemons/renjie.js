// v116 人界篇：開局曲魂四階強化鏈（凡軀鐵屍→血煉曲魂→玄骨煞妖→血煞魔屍）與
// 人界五靈寵（血玉蜘蛛・六翼霜蚣・噬金蟲・啼魂・銀月）。
export const QUHUN_STAGES = Object.freeze([
  { stage: 1, name: '曲魂', form: '凡軀鐵屍', minLevel: 1, maxHp: 800, skills: ['七玄鐵拳'], desc: '墨居仁煉屍；無視低階毒霧與疼痛，主動替主角承擔 30% 近戰傷害。' },
  { stage: 2, name: '血煉曲魂', form: '血煉築基', minLevel: 250, maxHp: 2600, skills: ['血煞重擊'], desc: '以血凝五行丹與築基妖丹祭煉；可雙線分神控寶，解鎖【血煞重擊】。' },
  { stage: 3, name: '玄骨煞妖曲魂', form: '玄骨煞妖', minLevel: 500, maxHp: 5600, items: ['renjie/xuanyin-lianji-juan', 'renjie/shayao-dan', 'renjie/xuanyin-guihuo'], skills: ['玄陰鬼爪', '修羅鬼火盾', '玄魂替死'], desc: '與玄骨上人交易／反制，取得《玄陰煉屍秘卷》＋玄陰鬼火＋煞妖丹重煉；戰力躍升結丹後期。' },
  { stage: 4, name: '血煞魔屍曲魂', form: '血煞元嬰', minLevel: 750, maxHp: 10800, skills: ['大衍傀儡陣紋', '血煞魔威'], desc: '融合大衍神君傀儡陣紋與古魔煞氣，戰力達元嬰中期，可於星宮大戰與昆吾山硬扛元嬰強敵。' },
]);

export const HUMAN_PETS = Object.freeze([
  { key: 'xueyu-zhizhu', id: 'renjie_pet_xueyu', name: '血玉蜘蛛', aliases: ['血玉蜘蛛', '雙蛛', '双蛛', '血玉絲', 'xueyu-zhizhu'], minLevel: 400, egg: 'renjie/xueyu-zhizhu-luan', where: '亂星海拍賣會／虛天殿前置', bonus: '吐出「血玉寒絲」破禁並定身 Boss（虛天殿拉取虛天鼎必備）' },
  { key: 'shijin', id: 'renjie_pet_shijin', name: '噬金蟲', aliases: ['噬金蟲', '噬金虫', '噬金蟲群', '噬金虫群', 'shijin'], minLevel: 450, where: '亂星海魁星島古修遺物孵育', bonus: '無視防禦吞噬敵方法寶靈光與護盾（仙界進階金童）' },
  { key: 'tihun', id: 'renjie_pet_tihun', name: '啼魂獸', aliases: ['啼魂獸', '啼魂兽', '啼魂', 'tihun'], minLevel: 550, where: '亂星海秘市／鬼霧事件覺醒', bonus: '專克鬼道與陰魂——對玄骨、王蟬、元剎分魂享 1.5x 神魂克制' },
  { key: 'liuyi-shuangwugong', id: 'renjie_pet_shuangwugong', name: '六翼霜蚣', aliases: ['六翼霜蚣', '六翼霜蜈', '霜蚣', 'liuyi-shuangwugong'], minLevel: 750, egg: 'renjie/liuyi-shuangwugong-luan', where: '大晉北極冰原／小極宮秘境', bonus: '【六翼寒煞斬】凍結敵方行動 1 回合（延續至靈界／仙界）' },
  { key: 'yinyue', id: 'renjie_pet_yinyue', name: '銀月', aliases: ['銀月', '银月', '雪靈狐', '雪灵狐', '器靈', '器灵', 'yinyue'], minLevel: 860, where: '黃楓谷古寶／慕蘭大戰覺醒', bonus: '附身主角法寶提升全技能威力 +15%，墜魔谷／昆吾山隱藏引路' },
]);

function resolveHumanPet(ref) {
  const raw = String(ref || '').trim();
  if (!raw) return null;
  const low = raw.toLowerCase();
  return HUMAN_PETS.find((p) => p.key === low || p.id === low || p.name === raw || p.aliases.some((a) => a.toLowerCase() === low)) || null;
}

function shortKey(id) {
  const s = String(id || '').trim();
  return s.includes('/') ? s.split('/').pop() : s;
}

export default {
  init(world) { this.world = world; },

  ensure(p) {
    if (!p || !p.isPlayer) return null;
    if (!p.quhun || typeof p.quhun !== 'object' || Array.isArray(p.quhun)) p.quhun = { stage: 1 };
    p.quhun.stage = Math.max(1, Math.min(4, Math.floor(Number(p.quhun.stage) || 1)));
    if (!p.renjiePets || typeof p.renjiePets !== 'object' || Array.isArray(p.renjiePets)) p.renjiePets = {};
    return p;
  },

  levelOf(p) {
    const L = Number(this.world?.d?.leveling?.levelOf?.(p) ?? p?.level ?? 1);
    return Number.isFinite(L) ? L : 1;
  },

  // ---------- 曲魂四階 ----------
  quhunInfo(p) {
    this.ensure(p);
    const s = QUHUN_STAGES.find((x) => x.stage === p.quhun.stage) || QUHUN_STAGES[0];
    return { ...s, stage: p.quhun.stage };
  },

  quhunStage(p) { return this.quhunInfo(p).stage; },

  _quhunSlot(p) {
    const F = this.world?.d?.fanren;
    const f = F?.ensure?.(p);
    const idx = (f?.slots || []).findIndex((s) => s?.unit === 'quhun');
    return idx >= 0 ? { f, idx, slot: f.slots[idx] } : null;
  },

  quhunDeployed(p) {
    const q = this._quhunSlot(p);
    return !!(q && q.slot && (q.slot.hp || 0) > 0);
  },

  _syncQuhunSlot(p) {
    const q = this._quhunSlot(p);
    if (!q) return;
    const info = this.quhunInfo(p);
    q.f.slots[q.idx] = { ...q.slot, unit: 'quhun', id: 'quhun', name: info.name, maxHp: info.maxHp, hp: info.maxHp };
  },

  upgradeQuhun(p) {
    this.ensure(p);
    const cur = this.quhunInfo(p);
    const next = QUHUN_STAGES.find((x) => x.stage === cur.stage + 1);
    if (!next) return `曲魂已達最終階段【${cur.name}・${cur.form}】。\n`;
    const L = this.levelOf(p);
    if (L < next.minLevel) return `曲魂強化至【${next.name}・${next.form}】須達 L${next.minLevel}（目前 L${L}）。\n`;
    const F = this.world?.d?.fanren;
    const lacks = (next.items || []).filter((id) => !F?.findItemInInv?.(p, id));
    if (lacks.length) {
      const names = lacks.map((id) => this.world?.protos?.get?.(id)?.name || shortKey(id));
      return `曲魂強化至【${next.name}・${next.form}】尚缺：${names.join('、')}（玄骨上人／極陰島、萬寶樓）。\n`;
    }
    for (const id of next.items || []) F?.consumeItem?.(p, id, 1);
    p.quhun.stage = next.stage;
    this._syncQuhunSlot(p);
    return `曲魂吸收祭煉之力，進化為【${next.name}・${next.form}】（HP ${next.maxHp}）！解鎖：${next.skills.map((s) => `【${s}】`).join('')}。${next.desc}\n`;
  },

  quhun(p, arg = '') {
    this.ensure(p);
    const raw = String(arg || '').trim();
    const info = this.quhunInfo(p);
    if (!raw || /^(status|狀態|状态|查看|show)$/i.test(raw)) {
      const next = QUHUN_STAGES.find((x) => x.stage === info.stage + 1);
      const dep = this._quhunSlot(p);
      const lines = [
        '══════ 跟班・曲魂（玄骨上人強化進化鏈）══════',
        `  形態：第 ${info.stage}/4 階【${info.name}】（${info.form}）｜HP ${info.maxHp}｜${dep ? `已 deploy 第 ${dep.idx + 1} 槽（HP ${dep.slot.hp}/${dep.slot.maxHp}）` : '未 deploy（quhun deploy 或 deploy <1-3> 曲魂）'}`,
        `  技能：${info.skills.map((s) => `【${s}】`).join('')}`,
        `  簡介：${info.desc}`,
        `  下一階段：${next ? `【${next.name}・${next.form}】需 L${next.minLevel}${next.items?.length ? `＋${next.items.map((id) => this.world?.protos?.get?.(id)?.name || shortKey(id)).join('、')}` : ''}（quhun upgrade）` : '已至最終形態（血煞元嬰）'}`,
        '  指令：quhun｜quhun upgrade｜quhun deploy｜quhun recall。',
      ];
      return lines.join('\n') + '\n';
    }
    if (/^(upgrade|升級|升级|強化|强化|進化|进化)$/i.test(raw)) return this.upgradeQuhun(p);
    if (/^(deploy|出戰|出战|上陣|上阵)$/i.test(raw)) {
      const F = this.world?.d?.fanren;
      if (!F?.deploy) return '化身系統尚未開啟。\n';
      const f = F.ensure(p);
      const existing = this._quhunSlot(p);
      if (existing) return `曲魂已在第 ${existing.idx + 1} 槽出戰（HP ${existing.slot.hp}/${existing.slot.maxHp}）。\n`;
      const free = (f.slots || []).findIndex((s) => !s);
      const slot = free >= 0 ? free + 1 : 1;
      return String(F.deploy(p, `${slot} 曲魂`));
    }
    if (/^(recall|收回|召回|休息)$/i.test(raw)) {
      const F = this.world?.d?.fanren;
      const q = this._quhunSlot(p);
      if (!q) return '曲魂目前未出戰。\n';
      return String(F?.recall?.(p, String(q.idx + 1)) || '已收回曲魂。\n');
    }
    return '用法：quhun（狀態）｜quhun upgrade｜quhun deploy｜quhun recall。\n';
  },

  // 近戰承傷：開局曲魂主動替主角承擔 30% 近戰傷害（扣實體 HP）。
  quhunAbsorb(p, dmg) {
    const q = this._quhunSlot(p);
    if (!q || (q.slot.hp || 0) <= 0) return 0;
    const incoming = Math.max(0, Math.round(Number(dmg) || 0));
    if (incoming <= 0) return 0;
    const want = Math.min(q.slot.hp, Math.max(1, Math.round(incoming * 0.30)));
    q.slot.hp -= want;
    return want;
  },

  // ---------- 人界五靈寵 ----------
  ensurePets(p) {
    this.ensure(p);
    const w = this.world;
    if (!w?.renjieInstalled) return p.renjiePets;
    const F = w.d?.fanren;
    const L = this.levelOf(p);
    for (const s of HUMAN_PETS) {
      if (p.renjiePets[s.key]) continue;
      if (s.egg && F?.findItemInInv?.(p, s.egg)) {
        F.consumeItem(p, s.egg, 1);
        p.renjiePets[s.key] = { key: s.key, name: s.name, level: L, from: s.egg, at: Date.now() };
        continue;
      }
      if (L >= s.minLevel) p.renjiePets[s.key] = { key: s.key, name: s.name, level: L, from: s.where, at: Date.now() };
    }
    return p.renjiePets;
  },

  _resolveHumanPet(ref) {
    const raw = String(ref || '').trim();
    if (!raw) return null;
    const headless = raw.replace(/^(tame|收服|active|出戰|出战|status|狀態|状态)\s*/i, '').trim();
    return resolveHumanPet(headless) || resolveHumanPet(raw);
  },

  tamePet(p, ref = '') {
    this.ensure(p);
    const s = this._resolveHumanPet(ref);
    if (!s) return `沒有「${ref}」這種人界靈寵；可選：${HUMAN_PETS.map((x) => x.name).join('、')}。\n`;
    if (p.renjiePets[s.key]) return `【${s.name}】已在你的靈寵名冊中。\n`;
    p.renjiePets[s.key] = { key: s.key, name: s.name, level: this.levelOf(p), from: '收服', at: Date.now() };
    return `已收服人界靈寵【${s.name}】（${s.where}）：${s.bonus}。\n`;
  },

  petCommand(p, raw) {
    const text = String(raw || '').trim();
    if (!text) return null;
    this.ensure(p);
    if (!this.world?.renjieInstalled) return null;
    const low = text.toLowerCase();
    const humanName = HUMAN_PETS.some((s) => s.aliases.some((a) => a.toLowerCase() === low || text.includes(a)));
    if (!/^(renjie|人界靈寵|人界灵宠|pets|靈寵名冊)$/i.test(text) && !humanName) return null;
    const parts = text.split(/\s+/);
    const head = parts[0].toLowerCase();
    const rest = parts.slice(1).join(' ').trim();
    if (!rest && (/^(renjie|人界靈寵|人界灵宠)$/i.test(head) || /^(status|狀態|状态|pets)$/i.test(head))) return this.humanPetsText(p);
    if (/^(tame|收服|收)$/i.test(head)) return this.tamePet(p, rest);
    if (/^(active|出戰|出战|status|狀態|状态)$/i.test(head)) {
      const s = this._resolveHumanPet(rest);
      if (!s) return null;
      if (!p.renjiePets[s.key]) return `尚未收服【${s.name}】${s.egg ? `（${s.where}；L${s.minLevel}+ 或靈寵卵）` : `（L${s.minLevel}+，${s.where}）`}。\n`;
      return `【${s.name}】${p.renjiePets[s.key] ? '已收服' : '未收服'}：${s.bonus}。\n`;
    }
    return this.humanPetsText(p);
  },

  humanPetsText(p) {
    this.ensurePets(p);
    const lines = ['══════ 人界靈寵（5 大原著靈寵）══════'];
    for (const s of HUMAN_PETS) {
      const got = !!p.renjiePets[s.key];
      lines.push(`  ${got ? '✔' : '○'} ${s.name}：${got ? s.bonus : `尚未收服——${s.where}（L${s.minLevel}+${s.egg ? `，或 ${s.egg}` : ''}）`}`);
    }
    lines.push('  指令：pet tame <靈寵>｜pet status <靈寵>｜pet 人界靈寵。');
    return lines.join('\n') + '\n';
  },

  humanPetBonus(p) {
    const pets = this.ensurePets(p) || {};
    return {
      count: Object.keys(pets).length,
      xueyu: !!pets['xueyu-zhizhu'],
      shijin: !!pets.shijin,
      tihun: !!pets.tihun,
      shuangwugong: !!pets['liuyi-shuangwugong'],
      yinyue: !!pets.yinyue,
    };
  },

  isGhostTarget(t) {
    const text = `${t?.name || ''} ${t?.title || ''} ${t?.protoId || ''}`;
    return /玄骨|王蟬|王蝉|元剎|元刹|陰魂|阴魂|鬼|煞|魔魂|ghost|tihun/i.test(text);
  },

  outgoingMultiplier(a, t, cat) {
    if (!a?.isPlayer) return 1;
    const w = this.world;
    if (!w?.renjieInstalled) return 1;
    const b = this.humanPetBonus(a);
    if (!b.count && !this.quhunDeployed(a)) return 1;
    let mult = 1;
    const q = this.quhunInfo(a);
    if (this.quhunDeployed(a) && q.stage > 1) mult *= 1 + 0.05 * (q.stage - 1);
    if (b.count) mult *= 1 + 0.03 * b.count;
    if (b.yinyue) mult *= 1.15;
    if (b.tihun && this.isGhostTarget(t)) mult *= 1.5;
    return mult;
  },

  incomingMultiplier(t, a, opts = {}) {
    if (!t?.isPlayer) return 1;
    const w = this.world;
    if (!w?.renjieInstalled) return 1;
    const b = this.humanPetBonus(t);
    if (!b.count) return 1;
    // 血玉蜘蛛寒絲破禁、六翼霜蚣凍結：面對鬼道／妖獸攻勢略減傷。
    if ((b.xueyu || b.shuangwugong) && this.isGhostTarget(a)) return 0.92;
    return 1;
  },
};
