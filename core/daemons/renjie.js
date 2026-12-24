export const QUHUN_STAGES = Object.freeze([
  { stage: 1, name: '曲魂', form: '凡軀鐵屍', minLevel: 1, maxHp: 800, mult: 1.0, skills: ['凡軀鐵骨'], desc: '墨居仁煉屍；無視低階毒霧與疼痛，主動替主角承擔 30% 近戰傷害。' },
  { stage: 2, name: '血煉曲魂', form: '血煉築基', minLevel: 250, maxHp: 2600, mult: 1.25, skills: ['血煞重擊'], desc: '以血凝五行丹與築基妖丹祭煉；可雙線分神控寶，解鎖【血煞重擊】。' },
  { stage: 3, name: '玄骨煞妖曲魂', form: '玄骨煞妖', minLevel: 500, maxHp: 5600, mult: 1.55, items: ['renjie/xuanyin-lianji-juan', 'renjie/shayao-dan', 'renjie/xuanyin-guihuo'], skills: ['玄陰鬼爪', '修羅鬼火盾', '玄魂替死'], desc: '與玄骨上人交易／反制，取得《玄陰煉屍秘卷》＋玄陰鬼火＋煞妖丹重煉；戰力躍升結丹後期。' },
  { stage: 4, name: '血煞魔屍曲魂', form: '血煞元嬰', minLevel: 750, maxHp: 10800, mult: 1.9, skills: ['大衍傀儡陣紋', '血煞魔威'], desc: '融合大衍神君傀儡陣紋與古魔煞氣，戰力達元嬰中期，可於星宮大戰與昆吾山硬扛元嬰強敵。' },
]);

export const QUHUN_MAT_SOURCES = Object.freeze({
  'renjie/xuanyin-lianji-juan': '外星海極陰島／玄骨上人',
  'renjie/shayao-dan': '亂星海高階妖獸／萬寶樓',
  'renjie/xuanyin-guihuo': '外星海極陰島／玄骨上人',
});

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
    if (!p.quhun || typeof p.quhun !== 'object' || Array.isArray(p.quhun)) p.quhun = { stage: 1, prompted: {} };
    p.quhun.stage = Math.max(1, Math.min(4, Math.floor(Number(p.quhun.stage) || 1)));
    if (!p.quhun.prompted || typeof p.quhun.prompted !== 'object') p.quhun.prompted = {};
    if (!p.renjiePets || typeof p.renjiePets !== 'object' || Array.isArray(p.renjiePets)) p.renjiePets = {};
    return p;
  },

  levelOf(p) {
    const L = Number(this.world?.d?.leveling?.levelOf?.(p) ?? p?.level ?? 1);
    return Number.isFinite(L) ? Math.max(1, Math.round(L)) : 1;
  },

  quhunScaledHp(playerLevel, stageDef) {
    const L = Math.max(1, Math.round(Number(playerLevel) || 1));
    const effLv = Math.max(stageDef.minLevel || 1, L);
    const mult = stageDef.mult || 1;
    // 隨玩家等級成長（L10≈800, L250≈3000+, L1200≈18000+, L2500≈48000+），絕不低於靜態基底。
    const scaled = Math.round((680 + effLv * 12) * mult);
    return Math.max(stageDef.maxHp || 800, scaled);
  },

  quhunInfo(p) {
    this.ensure(p);
    const s = QUHUN_STAGES.find((x) => x.stage === p.quhun.stage) || QUHUN_STAGES[0];
    const L = this.levelOf(p);
    const maxHp = this.quhunScaledHp(L, s);
    return { ...s, stage: p.quhun.stage, effectiveLevel: Math.max(s.minLevel || 1, L), maxHp, baseMaxHp: s.maxHp };
  },

  quhunNextInfo(p) {
    this.ensure(p);
    const cur = this.quhunInfo(p);
    const next = QUHUN_STAGES.find((x) => x.stage === cur.stage + 1) || null;
    if (!next) return null;
    const L = this.levelOf(p);
    const F = this.world?.d?.fanren;
    const items = (next.items || []).map((id) => {
      const name = this.world?.protos?.get?.(id)?.name || shortKey(id);
      const has = !!F?.findItemInInv?.(p, id);
      return { id, name, has, source: QUHUN_MAT_SOURCES[id] || '極陰島／萬寶樓' };
    });
    const missing = items.filter((x) => !x.has);
    const levelOk = L >= next.minLevel;
    return {
      stage: next.stage, name: next.name, form: next.form, minLevel: next.minLevel,
      skills: next.skills, desc: next.desc, items, missing, levelOk,
      canUpgrade: levelOk && missing.length === 0,
    };
  },

  checkQuhunPrompt(p, itemProtoId = null) {
    if (!p?.isPlayer) return null;
    this.ensure(p);
    const next = this.quhunNextInfo(p);
    if (!next) return null;
    const key = `stage${next.stage}`;
    if (itemProtoId && QUHUN_MAT_SOURCES[itemProtoId]) {
      const matName = this.world?.protos?.get?.(itemProtoId)?.name || shortKey(itemProtoId);
      const mkey = `mat:${itemProtoId}`;
      if (!p.quhun.prompted[mkey]) {
        p.quhun.prompted[mkey] = true;
        const msg = `{HIY}【曲魂進階素材】{NOR}你獲得了【${matName}】！${next.canUpgrade ? `已可立即進階曲魂至【${next.name}・${next.form}】（輸入 quhun upgrade 或於傀儡面板點擊「可進階」）。` : `集齊所需素材並達 L${next.minLevel} 後，輸入 quhun upgrade 可進階【${next.name}】。`}\n`;
        p.tell?.(msg);
        return msg;
      }
    }
    if (next.levelOk && !p.quhun.prompted[key]) {
      p.quhun.prompted[key] = true;
      const lackText = next.missing.length
        ? `尚缺：${next.missing.map((m) => `${m.name}（來源：${m.source}）`).join('、')}。`
        : '所有條件齊備！輸入 quhun upgrade 或於傀儡面板點擊「可進階」即可進化。';
      const msg = `{HIY}【曲魂可進階提醒】{NOR}你已達 L${next.minLevel}，曲魂滿足【${next.name}・${next.form}】進化門檻！${lackText}\n`;
      p.tell?.(msg);
      return msg;
    }
    return null;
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
    const equip = q.slot.equip && typeof q.slot.equip === 'object' ? q.slot.equip : {};
    q.f.slots[q.idx] = { ...q.slot, unit: 'quhun', id: 'quhun', name: info.name, level: info.effectiveLevel, maxHp: info.maxHp, hp: info.maxHp, equip };
    this.world?.d?.fanren?.syncPuppetEntities?.(p);
  },

  upgradeQuhun(p) {
    this.ensure(p);
    const cur = this.quhunInfo(p);
    const nextInfo = this.quhunNextInfo(p);
    const next = QUHUN_STAGES.find((x) => x.stage === cur.stage + 1);
    if (!next || !nextInfo) return `曲魂已達最終階段【${cur.name}・${cur.form}】。\n`;
    const L = this.levelOf(p);
    if (L < next.minLevel) return `曲魂強化至【${next.name}・${next.form}】須達 L${next.minLevel}（目前 L${L}）。\n`;
    const F = this.world?.d?.fanren;
    if (nextInfo.missing.length) {
      const desc = nextInfo.missing.map((m) => `${m.name}（${m.source}）`).join('、');
      return `曲魂強化至【${next.name}・${next.form}】尚缺：${desc}。\n`;
    }
    for (const id of next.items || []) F?.consumeItem?.(p, id, 1);
    p.quhun.stage = next.stage;
    this._syncQuhunSlot(p);
    const updated = this.quhunInfo(p);
    this.world?.d?.ui?.push?.(p, 'puppet');
    return `曲魂吸收祭煉之力，進化為【${updated.name}・${updated.form}】（L${updated.effectiveLevel}・HP ${updated.maxHp}）！解鎖：${updated.skills.map((s) => `【${s}】`).join('')}。${updated.desc}\n`;
  },

  quhun(p, arg = '') {
    this.ensure(p);
    const raw = String(arg || '').trim();
    const info = this.quhunInfo(p);
    if (!raw || /^(status|狀態|状态|查看|show)$/i.test(raw)) {
      const nextInfo = this.quhunNextInfo(p);
      const dep = this._quhunSlot(p);
      const nextLine = nextInfo
        ? `【${nextInfo.name}・${nextInfo.form}】需 L${nextInfo.minLevel}${nextInfo.items.length ? `＋${nextInfo.items.map((m) => `${m.has ? '✔' : '○'}${m.name}（${m.source}）`).join('、')}` : ''}${nextInfo.canUpgrade ? '【可進階！】' : ''}（quhun upgrade）`
        : '已至最終形態（血煞元嬰）';
      const lines = [
        '══════ 跟班・曲魂（玄骨上人強化進化鏈）══════',
        `  形態：第 ${info.stage}/4 階【${info.name}】（${info.form}）｜同步 L${info.effectiveLevel}｜HP ${info.maxHp}（倍率 ×${info.mult}）｜${dep ? `已 deploy 第 ${dep.idx + 1} 槽（HP ${dep.slot.hp}/${dep.slot.maxHp}）` : '未 deploy（quhun deploy 或 deploy <1-3> 曲魂）'}`,
        `  技能：${info.skills.map((s) => `【${s}】`).join('')}`,
        `  簡介：${info.desc}`,
        `  下一階段：${nextLine}`,
        '  指令：quhun｜quhun upgrade｜quhun deploy｜quhun recall｜puppet equip/repair。',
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

  quhunAbsorb(p, dmg) {
    const q = this._quhunSlot(p);
    if (!q || (q.slot.hp || 0) <= 0) return 0;
    const incoming = Math.max(0, Math.round(Number(dmg) || 0));
    if (incoming <= 0) return 0;
    const gear = this.world?.d?.fanren?.puppetGearBonus?.(q.slot);
    const dr = Math.min(0.45, (gear?.ward || 0) / 100 + (gear?.ac || 0) * 0.002);
    const effective = Math.max(1, Math.round(incoming * 0.30));
    const slotLoss = Math.max(1, Math.round(effective * (1 - dr)));
    const actualLoss = Math.min(q.slot.hp, slotLoss);
    q.slot.hp -= actualLoss;
    return Math.min(incoming, effective);
  },

  quhunAuto(p, target, combat) {
    if (!p?.isPlayer || !target || target.dead || target.unconscious > 0 || target.room() !== p.room()) return null;
    const q = this._quhunSlot(p);
    if (!q || !q.slot) return null;
    const { f, idx, slot } = q;
    if ((slot.hp || 0) <= 0) {
      return { skip: true, msg: `{CYN}【曲魂】${slot.name || '曲魂'}煞氣耗盡，暫退一旁溫養。{NOR}` };
    }
    const info = this.quhunInfo(p);
    const stageMult = ({ 1: 0.65, 2: 0.95, 3: 1.25, 4: 1.55 })[info.stage] || 0.65;
    const stageMoves = ({
      1: ['凡軀鐵骨', '鐵屍重拳'],
      2: ['血煞重擊'],
      3: ['玄陰鬼爪', '修羅鬼火'],
      4: ['大衍傀儡陣紋', '血煞魔威'],
    })[info.stage] || ['凡軀鐵骨'];
    const turn = ((Number(p._quhunTurnIdx) || 0) + 1) >>> 0;
    p._quhunTurnIdx = turn;
    const move = stageMoves[(turn - 1) % stageMoves.length];
    const effLv = Math.max(Number(slot.level) || 1, info.effectiveLevel || 1);
    const g = this.world?.d?.fanren?.puppetGearBonus?.(slot) || { dmg: 0, dmgPct: 0 };
    let base = Math.max(50, Math.round((effLv * 1.5 + (g.dmg || 0) * 1.4) * stageMult));
    if (g.dmgPct > 0) base = Math.round(base * (1 + Math.min(0.5, g.dmgPct / 100)));
    const mode = f?.avatarMode || slot.mode || '攻伐';
    if (mode === '替劫') base = Math.round(base * 0.7);
    const mitigated = combat && typeof combat.mitigate === 'function' ? combat.mitigate(base, target) : base;
    const dmg = Math.max(1, Math.round(mitigated));
    const cat = info.stage >= 3 ? 'spells' : 'unarmed';
    return {
      dmg,
      slot: idx + 1,
      stage: info.stage,
      cat,
      skill: move,
      msg: `{HIC}【曲魂・${info.form}】{NOR}${info.name}（第 ${idx + 1} 槽・L${effLv}）運轉「${move}」，攻向「${target.name}」，造成 {HIR}${dmg}{NOR} 點傷害！`,
    };
  },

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
    if (/^(renjie|人界靈寵|人界灵宠|pets|靈寵名冊|灵宠名册)$/i.test(text)) return this.humanPetsText(p);
    const parts = text.split(/\s+/);
    const head = parts[0].toLowerCase();
    const rest = parts.slice(1).join(' ').trim();
    // v125：只有人界靈寵子指令（tame／收服／收／status／狀態／active）或單獨輸入靈寵名才攔截；
    // pet equip／feed／evolve／rename／unequip 等一律交回 pet.js（例如 pet equip 噬金蟲王 巨鼠尾骨）。
    const exactPet = HUMAN_PETS.some((s) => s.aliases.some((a) => a.toLowerCase() === low) || s.key === low || s.id === low);
    if (exactPet) return this.humanPetsText(p);
    if (/^(tame|收服|收)$/i.test(head)) {
      if (!rest) return this.humanPetsText(p);
      return this._resolveHumanPet(rest) ? this.tamePet(p, rest) : null;
    }
    if (/^(active|出戰|出战|status|狀態|状态)$/i.test(head)) {
      if (!rest) return null;
      const s = this._resolveHumanPet(rest);
      if (!s) return null;
      if (!p.renjiePets[s.key]) return `尚未收服【${s.name}】${s.egg ? `（${s.where}；L${s.minLevel}+ 或靈寵卵）` : `（L${s.minLevel}+，${s.where}）`}。\n`;
      return `【${s.name}】已收服：${s.bonus}。\n`;
    }
    return null;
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
    if ((b.xueyu || b.shuangwugong) && this.isGhostTarget(a)) return 0.92;
    return 1;
  },
};
