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
  { key: 'xueyu-zhizhu', id: 'renjie_pet_xueyu', name: '血玉蜘蛛', aliases: ['血玉蜘蛛', '雙蛛', '双蛛', '血玉絲', 'xueyu-zhizhu'], minLevel: 400, egg: 'renjie/xueyu-zhizhu-luan', where: '亂星海拍賣會／虛天殿前置', bonus: '吐出「血玉寒絲」破禁並定身 Boss（虛天殿拉取虛天鼎必備）', skillName: '血玉寒絲', skillDesc: '吐出血玉寒絲造成額外傷害並有機率定身破禁 1 回合', skillKind: 'bind' },
  { key: 'shijin', id: 'renjie_pet_shijin', name: '噬金蟲', aliases: ['噬金蟲', '噬金虫', '噬金蟲群', '噬金虫群', 'shijin'], minLevel: 450, where: '亂星海魁星島古修遺物孵育', bonus: '無視防禦吞噬敵方法寶靈光與護盾（仙界進階金童）', skillName: '萬蟲噬盾', skillDesc: '群蟲啃蝕護罩，造成無視防禦的穿透真傷', skillKind: 'pierce' },
  { key: 'tihun', id: 'renjie_pet_tihun', name: '啼魂獸', aliases: ['啼魂獸', '啼魂兽', '啼魂', 'tihun'], minLevel: 550, where: '亂星海秘市／鬼霧事件覺醒', bonus: '專克鬼道與陰魂——對玄骨、王蟬、元剎分魂享 1.5x 神魂克制', skillName: '啼魂攝魄', skillDesc: '攝魂長嘯重創神魂，對鬼物陰魂與古魔殘魂傷害額外暴漲', skillKind: 'soul' },
  { key: 'liuyi-shuangwugong', id: 'renjie_pet_shuangwugong', name: '六翼霜蚣', aliases: ['六翼霜蚣', '六翼霜蜈', '霜蚣', 'liuyi-shuangwugong'], minLevel: 750, egg: 'renjie/liuyi-shuangwugong-luan', where: '大晉北極冰原／小極宮秘境', bonus: '【六翼寒煞斬】凍結敵方行動 1 回合（延續至靈界／仙界）', skillName: '六翼寒煞', skillDesc: '噴吐極寒霜煞造成額外寒傷並遲滯敵人行動 1 回合', skillKind: 'frost' },
  { key: 'yinyue', id: 'renjie_pet_yinyue', name: '銀月', aliases: ['銀月', '银月', '雪靈狐', '雪灵狐', '器靈', '器灵', 'yinyue'], minLevel: 860, where: '黃楓谷古寶／慕蘭大戰覺醒', bonus: '附身主角法寶提升全技能威力 +15%，墜魔谷／昆吾山隱藏引路', skillName: '銀月狼影', skillDesc: '器靈現身斬出銀月狼影並反哺少量內力', skillKind: 'lunar' },
  { key: 'tiehuo-yi', id: 'renjie_pet_tiehuoyi', name: '鐵火蟻', aliases: ['鐵火蟻', '铁火蚁', '鐵火蟻群', 'tiehuo-yi'], minLevel: 260, egg: 'renjie/tiehuo-yi-luan', where: '越國血色禁地墨蛟掉落／坊市奇蟲卵', bonus: '奇蟲榜火蟻：群蟻啃蝕法甲並附穿透灼傷', skillName: '蟻群焚甲', skillDesc: '群蟻撲咬法甲造成穿透灼傷', skillKind: 'burn' },
  { key: 'jinbei-yaotang', id: 'renjie_pet_jinbei', name: '金背妖螳', aliases: ['金背妖螳', '金背螳螂', '妖螳', 'jinbei-yaotang'], minLevel: 500, egg: 'renjie/jinbei-yaotang-luan', where: '亂星海外星海火蛟王掉落／奇蟲卵', bonus: '亂星海奇蟲：高速雙鐮連斬破敵護體靈光', skillName: '金鐮連斬', skillDesc: '雙鐮高速連斬兩段，爆發凌厲', skillKind: 'slash' },
  { key: 'bingpo-hanchan', id: 'renjie_pet_hanchan', name: '冰魄寒蟬', aliases: ['冰魄寒蟬', '冰魄寒蝉', '寒蟬', 'bingpo-hanchan'], minLevel: 780, egg: 'renjie/bingpo-hanchan-luan', where: '大晉北極冰原狼王掉落／極北寒蟲卵', bonus: '極北奇蟲：寒音震鳴遲滯敵身 1 回合', skillName: '寒蟬鳴霜', skillDesc: '寒音震鳴覆霜並遲滯敵人行動 1 回合', skillKind: 'chill' },
]);

export function resolveHumanPet(ref) {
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
    if (p.renjiePetActive === undefined) p.renjiePetActive = null;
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

  // 只讀查詢人界靈寵是否已派駐洞府護法（絕不呼叫 cave.ensureData，維持 A-02 存檔純淨）。
  _stationedCave(p, key) {
    const list = Array.isArray(p?.cave?.list) ? p.cave.list : [];
    for (const c of list) {
      const g = (c?.guards || []).find((x) => x.kind === 'pet' && (x.unit === key || x.id === key));
      if (g) return { cave: c, guard: g };
    }
    return null;
  },

  // 飛昇後（或已啟用靈／仙界靈寵）人界靈寵一律轉為「常駐被動／洞府護法」，不再與靈仙靈寵雙重出擊。
  isHumanPetAscended(p) {
    if (!p?.isPlayer) return false;
    if (p?.petActive && p?.pets?.[p.petActive]) return true;
    const z = String(p?.room?.()?.anchorZone || p?.room?.()?.zone || '');
    if (z.startsWith('w-lingjie-') || z.startsWith('w-xianjie-')) return true;
    const L = this.levelOf(p);
    if (L >= 987 && (p?.fanren?.ascended || p?.fanren?.lingjie?.active || (p?.pets && Object.keys(p.pets).length > 0))) return true;
    return false;
  },

  canHumanPetFight(p) {
    return Boolean(p?.isPlayer && this.world?.renjieInstalled && !this.isHumanPetAscended(p));
  },

  humanPetsSnapshot(p) {
    // 只讀快照：絕不寫入或修改玩家存檔（維持 A-02 存檔純淨）。
    const pets = p?.renjiePets && typeof p.renjiePets === 'object' && !Array.isArray(p.renjiePets) ? p.renjiePets : {};
    const ascended = this.isHumanPetAscended(p);
    const rawActiveKey = p?.renjiePetActive && pets[p.renjiePetActive] ? p.renjiePetActive : null;
    const activeKey = ascended || (rawActiveKey && this._stationedCave(p, rawActiveKey)) ? null : rawActiveKey;
    const activeDef = activeKey ? HUMAN_PETS.find((s) => s.key === activeKey) || null : null;
    return {
      ascended,
      mode: ascended ? 'passive_cave' : 'active',
      activeKey,
      activeName: activeDef ? activeDef.name : null,
      count: Object.keys(pets).length,
      pets: HUMAN_PETS.map((s) => {
        const post = this._stationedCave(p, s.key);
        return {
          key: s.key,
          id: s.id,
          name: s.name,
          minLevel: s.minLevel,
          egg: s.egg || null,
          where: s.where,
          bonus: s.bonus,
          skillName: s.skillName,
          skillDesc: s.skillDesc,
          owned: !!pets[s.key],
          active: !ascended && !post && activeKey === s.key,
          guardCave: post?.cave?.name || null,
          guardRoom: post?.guard?.roomKey || null,
        };
      }),
    };
  },

  ensurePets(p, opts = {}) {
    this.ensure(p);
    const w = this.world;
    if (!w?.renjieInstalled) return p.renjiePets;
    const F = w.d?.fanren;
    const L = this.levelOf(p);
    const silent = !!opts.silent;
    for (const s of HUMAN_PETS) {
      if (p.renjiePets[s.key]) continue;
      if (s.egg && F?.findItemInInv?.(p, s.egg)) {
        F.consumeItem(p, s.egg, 1);
        p.renjiePets[s.key] = { key: s.key, name: s.name, level: L, from: s.egg, at: Date.now() };
        if (!silent && p.tell && p.isPlayer) {
          p.tell(`{HIY}【人界靈寵解鎖】{NOR}已收錄人界靈寵【${s.name}】（${s.bonus}）！輸入 {HIW}pet active ${s.name}{NOR} 啟用出戰，或 {HIW}guide pet{NOR} 查看靈寵導引。\n`);
        }
        continue;
      }
      if (L >= s.minLevel) {
        p.renjiePets[s.key] = { key: s.key, name: s.name, level: L, from: s.where, at: Date.now() };
        if (!silent && p.tell && p.isPlayer) {
          p.tell(`{HIY}【人界靈寵解鎖】{NOR}已收錄人界靈寵【${s.name}】（${s.bonus}）！輸入 {HIW}pet active ${s.name}{NOR} 啟用出戰，或 {HIW}guide pet{NOR} 查看靈寵導引。\n`);
        }
      }
    }
    return p.renjiePets;
  },

  _resolveHumanPet(ref) {
    const raw = String(ref || '').trim();
    if (!raw) return null;
    const headless = raw.replace(/^(tame|收服|收|active|出戰|出战|summon|召喚|召唤|deploy|status|狀態|状态)\s*/i, '').trim();
    return resolveHumanPet(headless) || resolveHumanPet(raw);
  },

  humanPetDetailText(p, s) {
    const got = !!p.renjiePets?.[s.key];
    const ascended = this.isHumanPetAscended(p);
    const post = got ? this._stationedCave(p, s.key) : null;
    const isActive = got && !ascended && !post && p.renjiePetActive === s.key;
    const state = post
      ? `⛨ 洞府護法：${post.cave.name}（${post.guard.roomKey}）`
      : isActive
        ? '★ 出戰中'
        : got
          ? (ascended ? '✔ 常駐被動（可派駐洞府護法）' : '✔ 已收服（待啟用）')
          : '○ 尚未收服';
    const hint = post
      ? `  撤回：輸入 cave unguard ${s.name} 可自洞府護法撤回；詳見 guide pet。`
      : isActive
        ? '  提示：輸入 pet rest 可暫時休整；guide pet 查看完整人界靈寵導引。'
        : got
          ? (ascended
            ? `  飛昇後轉型：圖鑑被動常駐且不再與靈仙靈寵雙重出擊；輸入 cave guard pet ${s.name} [房間代號] 可派駐洞府護法。`
            : `  啟用：輸入 pet active ${s.name} 立即出戰觸發實戰神通（guide pet 看詳情）。`)
          : `  收服：達門檻或持靈寵卵自動收服，亦可直接輸入 pet tame ${s.name}；詳見 guide pet。`;
    const lines = [
      `【人界靈寵・${s.name}】${state}`,
      `  來源／條件：${s.where}（L${s.minLevel}+${s.egg ? `，或 ${s.egg}` : ''}）`,
      `  被動加成：${s.bonus}`,
      `  主動神通：【${s.skillName}】${s.skillDesc}`,
      hint,
    ];
    return lines.join('\n') + '\n';
  },

  setActiveHumanPet(p, ref = '') {
    this.ensurePets(p);
    const s = this._resolveHumanPet(ref);
    if (!s) return `沒有「${ref}」這種人界靈寵；可選：${HUMAN_PETS.map((x) => x.name).join('、')}。\n`;
    if (!p.renjiePets[s.key]) {
      return `尚未收服【${s.name}】——${s.where}（達 L${s.minLevel}+${s.egg ? ` 或持 ${s.egg}` : ''} 自動解鎖，亦可輸入 pet tame ${s.name} 收服；詳見 guide pet）。\n`;
    }
    if (this.isHumanPetAscended(p)) {
      if (p.renjiePetActive) p.renjiePetActive = null;
      try { this.world?.d?.ui?.push?.(p, 'puppet'); } catch {}
      return `{HIC}【常駐被動／洞府護法】{NOR}飛昇後（或已啟用靈／仙界靈寵期間），人界靈寵【${s.name}】已轉為「常駐被動／洞府護法」，不再與靈仙靈寵雙重出擊。\n`
        + `圖鑑被動持續生效；輸入 {HIW}cave guard pet ${s.name} [房間代號]{NOR} 可將其派駐為洞府護法（詳見 guide pet）。\n`;
    }
    const post = this._stationedCave(p, s.key);
    if (post) {
      return `【${s.name}】目前正駐守於洞府「${post.cave.name}」擔任護法，請先輸入 cave unguard ${s.name} 撤回後再出戰。\n`;
    }
    p.renjiePetActive = s.key;
    try { this.world?.d?.ui?.push?.(p, 'puppet'); } catch {}
    return `{HIY}【人界靈寵出戰】{NOR}已啟用【${s.name}】出戰（被動：${s.bonus}；主動神通：${s.skillName}——${s.skillDesc}）。輸入 pet rest 可暫時休整。\n`;
  },

  restHumanPet(p) {
    this.ensure(p);
    if (!p.renjiePetActive) return '目前沒有出戰中的人界靈寵。\n';
    const prev = HUMAN_PETS.find((s) => s.key === p.renjiePetActive)?.name || p.renjiePetActive;
    p.renjiePetActive = null;
    try { this.world?.d?.ui?.push?.(p, 'puppet'); } catch {}
    return `已讓人界靈寵【${prev}】暫時休整。\n`;
  },

  tamePet(p, ref = '') {
    this.ensure(p);
    const s = this._resolveHumanPet(ref);
    if (!s) return `沒有「${ref}」這種人界靈寵；可選：${HUMAN_PETS.map((x) => x.name).join('、')}。\n`;
    if (p.renjiePets[s.key]) {
      return this.isHumanPetAscended(p)
        ? `【${s.name}】已在你的靈寵名冊中（飛昇後為常駐被動／可輸入 cave guard pet ${s.name} [房間代號] 派駐洞府護法）。\n`
        : `【${s.name}】已在你的靈寵名冊中。輸入 pet active ${s.name} 可設為出戰（guide pet 查看導引）。\n`;
    }
    p.renjiePets[s.key] = { key: s.key, name: s.name, level: this.levelOf(p), from: '收服', at: Date.now() };
    let extra = '';
    if (this.isHumanPetAscended(p)) {
      extra = `（已飛昇轉為常駐被動，可輸入 cave guard pet ${s.name} [房間代號] 派駐洞府護法）`;
    } else if (!p.renjiePetActive) {
      p.renjiePetActive = s.key;
      extra = `並已自動啟用出戰（主動神通：【${s.skillName}】——${s.skillDesc}）`;
    } else {
      extra = `輸入 pet active ${s.name} 可切換出戰`;
    }
    try { this.world?.d?.ui?.push?.(p, 'puppet'); } catch {}
    return `已收服人界靈寵【${s.name}】（${s.where}）：${s.bonus}；${extra}。（詳見 guide pet）\n`;
  },

  petCommand(p, raw) {
    const text = String(raw || '').trim();
    if (!text) return null;
    this.ensure(p);
    if (!this.world?.renjieInstalled) return null;
    const low = text.toLowerCase();
    if (/^(renjie|人界靈寵|人界灵宠|pets|靈寵名冊|灵宠名册)$/i.test(text)) return this.humanPetsText(p);
    if (/^(renjie|人界靈寵|人界灵宠)\s+(rest|休息|收回|休整)$/i.test(text)) return this.restHumanPet(p);
    const parts = text.split(/\s+/);
    const head = parts[0].toLowerCase();
    const rest = parts.slice(1).join(' ').trim();
    // v125：只有人界靈寵子指令（tame／收服／收／status／狀態／active／summon／deploy）或單獨輸入靈寵名才攔截；
    // pet equip／feed／evolve／rename／unequip 等一律交回 pet.js（例如 pet equip 噬金蟲王 巨鼠尾骨）。
    const exactDef = HUMAN_PETS.find((s) => s.aliases.some((a) => a.toLowerCase() === low) || s.key === low || s.id === low);
    if (exactDef) {
      this.ensurePets(p);
      return this.humanPetDetailText(p, exactDef);
    }
    if (/^(tame|收服|收)$/i.test(head)) {
      if (!rest) return this.humanPetsText(p);
      return this._resolveHumanPet(rest) ? this.tamePet(p, rest) : null;
    }
    if (/^(active|出戰|出战|summon|召喚|召唤|deploy)$/i.test(head)) {
      if (!rest) return null;
      const s = this._resolveHumanPet(rest);
      if (!s) return null;
      return this.setActiveHumanPet(p, rest);
    }
    if (/^(status|狀態|状态)$/i.test(head)) {
      if (!rest) return null;
      const s = this._resolveHumanPet(rest);
      if (!s) return null;
      this.ensurePets(p);
      return this.humanPetDetailText(p, s);
    }
    return null;
  },

  humanPetsText(p) {
    this.ensurePets(p);
    const ascended = this.isHumanPetAscended(p);
    const rawActive = p.renjiePetActive && p.renjiePets?.[p.renjiePetActive] ? p.renjiePetActive : null;
    const activeDef = !ascended && rawActive && !this._stationedCave(p, rawActive)
      ? HUMAN_PETS.find((s) => s.key === rawActive)
      : null;
    const lines = [
      `══════ 人界靈寵（${HUMAN_PETS.length} 大原著靈寵）══════`,
      ascended
        ? '  狀態：已飛昇轉為【常駐被動／洞府護法】（不再與靈仙靈寵雙重出擊；圖鑑被動常駐，可 cave guard pet <靈寵> [房] 派駐守洞）'
        : `  當前出戰人界靈寵：${activeDef ? `★【${activeDef.name}】（主動神通：【${activeDef.skillName}】）` : '（未啟用——請輸入 pet active <靈寵名>）'}`,
    ];
    for (const s of HUMAN_PETS) {
      const got = !!p.renjiePets[s.key];
      const post = got ? this._stationedCave(p, s.key) : null;
      const act = got && !ascended && !post && p.renjiePetActive === s.key;
      const mark = post ? '⛨' : act ? '★' : got ? '✔' : '○';
      const guardNote = post ? ` [洞府護法：${post.cave.name}]` : '';
      lines.push(`  ${mark} ${s.name}${guardNote}：${got ? `${s.bonus}｜主動神通【${s.skillName}】` : `尚未收服——${s.where}（L${s.minLevel}+${s.egg ? `，或 ${s.egg}` : ''}）｜神通【${s.skillName}】`}`);
    }
    lines.push(
      ascended
        ? '  飛昇後指引：圖鑑被動持續生效；輸入 cave guard pet <靈寵> [房間代號] 派駐守洞（cave unguard <靈寵> 撤回）；詳見 guide pet。'
        : '  啟用教學：1) 達門檻或持靈寵卵自動收服（亦可 pet tame <靈寵>）；2) pet active <靈寵> 啟用出戰觸發實戰神通；3) pet rest 休整；詳見 guide pet。',
    );
    return lines.join('\n') + '\n';
  },

  humanPetBonus(p) {
    const pets = this.ensurePets(p, { silent: !p?.room?.() }) || {};
    return {
      count: Object.keys(pets).length,
      activeKey: p.renjiePetActive && pets[p.renjiePetActive] ? p.renjiePetActive : null,
      xueyu: !!pets['xueyu-zhizhu'],
      shijin: !!pets.shijin,
      tihun: !!pets.tihun,
      shuangwugong: !!pets['liuyi-shuangwugong'],
      yinyue: !!pets.yinyue,
      tiehuoyi: !!pets['tiehuo-yi'],
      jinbei: !!pets['jinbei-yaotang'],
      hanchan: !!pets['bingpo-hanchan'],
    };
  },

  isGhostTarget(t) {
    const text = `${t?.name || ''} ${t?.title || ''} ${t?.protoId || ''}`;
    return /玄骨|王蟬|王蝉|元剎|元刹|陰魂|阴魂|鬼|煞|魔魂|ghost|tihun|血焰/i.test(text);
  },

  humanPetAttack(a, t, combat) {
    if (!this.canHumanPetFight(a) || !t || t.dead || t.unconscious > 0) return false;
    const key = a.renjiePetActive;
    if (!key || !a.renjiePets?.[key] || this._stationedCave(a, key)) return false;
    const s = HUMAN_PETS.find((x) => x.key === key);
    if (!s) return false;
    const rng = this.world?.rng;
    if (rng?.chance ? !rng.chance(0.28) : Math.random() >= 0.28) return false;
    const L = this.levelOf(a);
    const room = a.room?.();
    let dmg = Math.max(45, Math.round(L * 1.45));
    let extraNote = '';
    if (key === 'xueyu-zhizhu') {
      dmg = Math.round(dmg * 1.05);
      if (rng?.chance ? rng.chance(0.5) : Math.random() < 0.5) {
        t.busy = Math.max(Number(t.busy) || 0, 1);
        extraNote = '，寒絲定身破禁 1 回合';
      }
    } else if (key === 'shijin') {
      dmg = Math.round(dmg * 1.15);
      extraNote = '（無視防禦穿透真傷）';
    } else if (key === 'tihun') {
      if (this.isGhostTarget(t)) {
        dmg = Math.round(dmg * 1.6);
        extraNote = '（神魂克制暴漲！）';
      }
    } else if (key === 'liuyi-shuangwugong') {
      dmg = Math.round(dmg * 1.1);
      t.busy = Math.max(Number(t.busy) || 0, 1);
      extraNote = '，霜煞遲滯敵方 1 回合';
    } else if (key === 'yinyue') {
      dmg = Math.round(dmg * 1.12);
      const mpMax = Number(a.maxNeili) || 0;
      if (mpMax > 0 && Number.isFinite(a.neili)) {
        const gain = Math.max(10, Math.round(mpMax * 0.03));
        a.neili = Math.min(mpMax, (Number(a.neili) || 0) + gain);
        extraNote = `，反哺內力 +${gain}`;
      }
    } else if (key === 'tiehuo-yi') {
      dmg = Math.round(dmg * 1.12);
      extraNote = '（群蟻啃甲穿透灼傷）';
    } else if (key === 'jinbei-yaotang') {
      dmg = Math.round(dmg * 1.25);
      extraNote = '（雙鐮疾斬兩段破罡）';
    } else if (key === 'bingpo-hanchan') {
      dmg = Math.round(dmg * 1.08);
      t.busy = Math.max(Number(t.busy) || 0, 1);
      extraNote = '，寒音覆霜遲滯敵方 1 回合';
    }
    const ignoreArmor = key === 'shijin' || key === 'tiehuo-yi';
    const finalDmg = ignoreArmor
      ? Math.max(1, dmg)
      : Math.max(1, Math.round(combat?.mitigate ? combat.mitigate(dmg, t) : dmg));
    const msg = `{HIY}【人界靈寵・${s.name}】{NOR}催動「${s.skillName}」襲向「${t.name}」，造成 {HIR}${finalDmg}{NOR} 點傷害${extraNote}！`;
    if (combat?.msg && room) combat.msg(room, msg, a, t);
    else a.tell?.(msg + '\n');
    if (combat?.receiveDamage) {
      combat.receiveDamage(t, finalDmg, a, { cat: 'spells', source: 'renjie-pet', entity: key, ...(ignoreArmor ? { ignoreArmor: true } : {}) });
    }
    return true;
  },

  outgoingMultiplier(a, t, cat) {
    if (!a?.isPlayer) return 1;
    const w = this.world;
    if (!w?.renjieInstalled) return 1;
    const b = this.humanPetBonus(a);
    if (!b.count && !this.quhunDeployed(a)) return 1;
    const canFight = this.canHumanPetFight(a);
    let mult = 1;
    const q = this.quhunInfo(a);
    if (this.quhunDeployed(a) && q.stage > 1) mult *= 1 + 0.05 * (q.stage - 1);
    if (b.count) mult *= 1 + 0.03 * b.count;
    if (canFight && b.activeKey && !this._stationedCave(a, b.activeKey)) mult *= 1.08;
    if (b.yinyue) mult *= 1.15;
    // 靈仙同名啼魂獸已出戰時不再雙重疊乘對鬼神魂克制。
    if (b.tihun && this.isGhostTarget(t) && a.petActive !== 'pet_tihun') mult *= 1.5;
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
