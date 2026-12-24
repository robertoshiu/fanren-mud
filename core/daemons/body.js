// BODY_D：v2.1 法體雙修──獨立體修八階、流派判定、法體共鳴、淬體聖地與禁法反制。
// 與 fanren.ensure 同步狀態：p.fanren.body（舊存檔自動補齊，不影響既有數值）。
import { swallow } from '../optional.js';

export const BODY_STAGES = Object.freeze([
  { id: 'tongpi', name: '銅皮境', label: '凡胎鍛骨 → 銅皮境', min: 1, max: 229,
    passive: '物理減傷 +8%，解鎖 temper 藥浴淬體', dr: 0.08, hpMult: 1, meleePen: 0.03, resistSeal: false },
  { id: 'tiegu', name: '鐵骨境', label: '鐵骨境', min: 230, max: 458,
    passive: '氣血上限 +20%，近戰破防，築基起飢渴消耗減半', dr: 0.08, hpMult: 1.20, meleePen: 0.10, resistSeal: false, hungerMult: 0.5 },
  { id: 'yinxue', name: '銀血境', label: '銀血境', min: 459, max: 665,
    passive: '自動辟穀（不再扣飽食飲水），解鎖《百脈煉寶訣》溫養法寶', dr: 0.10, hpMult: 1.20, meleePen: 0.15, resistSeal: false, bigu: true },
  { id: 'jinshen', name: '金身境', label: '金身境', min: 666, max: 986,
    passive: '抗禁法／抽藍，法力見底時可燃血強行出招', dr: 0.14, hpMult: 1.20, meleePen: 0.20, resistSeal: true, bloodCast: true },
  { id: 'xuant', name: '玄體境', label: '玄體境', min: 987, max: 1110,
    passive: '渡劫減傷 +15%，承載驚蟄真靈法相第一階段', dr: 0.18, hpMult: 1.20, meleePen: 0.25, resistSeal: true, tribulationDR: 0.15 },
  { id: 'shengqu', name: '聖軀境', label: '聖軀境', min: 1111, max: 1368,
    passive: '硬接同階靈寶一擊減傷 30%，開放千雷谷九天雷淬', dr: 0.22, hpMult: 1.20, meleePen: 0.30, resistSeal: true, treasureDR: 0.30 },
  { id: 'zhenling', name: '真靈法體', label: '真靈法體', min: 1369, max: 1687,
    passive: '梵聖金銀雙相，真靈血池淬體倍率翻倍', dr: 0.25, hpMult: 1.20, meleePen: 0.36, resistSeal: true, temperPoolMult: 2 },
  { id: 'bumie', name: '不滅仙軀', label: '不滅仙軀（涅槃三變）', min: 1688, max: 2026,
    passive: '三頭六臂同驅雙法寶＋肉身連擊，大乘天劫成功率 +25%', dr: 0.30, hpMult: 1.20, meleePen: 0.45, resistSeal: true, tribulationSuccess: 0.25 },
]);

export const BODY_SCHOOLS = Object.freeze({
  pure_fa: { id: 'pure_fa', name: '純法修', desc: '法術與本命飛劍 +20%、法寶冷卻 -1 回合、資源耗費 1.0x；禁法／抽藍環境輸出衰減 50%。' },
  pure_ti: { id: 'pure_ti', name: '純體修', desc: '氣血 +45%、物理與法術雙抗 +25%、完全免疫禁法與抽藍，近戰破甲大增。' },
  dual: { id: 'dual', name: '法體雙修', desc: '法修與體修並進；比例達 0.75 觸發法體共鳴，最高攻防與破境底蘊 +25%。' },
});

// 法體雙修四大連攜技（由體修境界與流派共同解鎖；UI、戰鬥判定與測試共用同一份資料）。
export const BODY_COMBO_SKILLS = Object.freeze([
  { id: 'spirit-channel', name: '靈力灌體', minLevel: 230, effect: '引內力灌注肉身，近戰附帶靈根真傷；真元見底時仍可一擊。' },
  { id: 'hundred-meridians', name: '百脈煉寶', minLevel: 459, effect: '以體修真元同步溫養本命法寶，每次淬體提升溫養進度（最高 9 層）。' },
  { id: 'fansheng-sword', name: '梵聖禦劍', minLevel: 1369, effect: '梵聖真魔法相禦使本命飛劍；金銀雙相可化出第二劍意協同夾擊。' },
  { id: 'seal-break', name: '禁法破局', minLevel: 666, effect: '金身／純體修免疫禁法抽藍，更可以肉身直破地獄冥河、血煞淵與馬良真仙的禁法陣眼。' },
]);

// 三界淬體聖地（房名由 world flags 標 temper；level 是建議門檻；人界 4／靈界 8／仙界 3）。
export const TEMPER_SITES = Object.freeze([
  // ── 人界 4 座淬體聖地（L1–L986） ──
  { id: 'w-renjie-jingzhou/shenshou-garden', plane: 'renjie', name: '鏡州鍛骨藥池', min: 1, pill: 'mortal-temper-powder', mult: 1.0 },
  { id: 'w-renjie-zhengdao/huanglong-spirit-valley', plane: 'renjie', name: '黃龍靈泉煉體谷', min: 230, pill: 'low-demon-blood', mult: 1.15 },
  { id: 'w-renjie-dajin/dajin-zhenguo-tower', plane: 'renjie', name: '大晉明王金剛煉體壇', min: 459, pill: 'mid-demon-blood', mult: 1.35 },
  { id: 'w-renjie-beiji/xiaoji-jade-spring', plane: 'renjie', name: '極北寒髓洗骨潭', min: 666, pill: 'thunder-crystal', mult: 1.55 },
  // ── 靈界 8 座淬體聖地（L1–L2026） ──
  { id: 'w-lingjie-dajin-sects/body-tempering-spring', aliases: ['w-lingjie-mortal/body-tempering-spring'], plane: 'lingjie', name: '外城鐵血藥泉', min: 1, pill: 'mortal-temper-powder', mult: 1.0 },
  { id: 'w-lingjie-dajin-sects/tianmo-altar', aliases: ['w-lingjie-mortal/tianmo-altar'], plane: 'lingjie', name: '天魔煉體壇', min: 1, pill: 'mortal-temper-powder', mult: 1.05 },
  { id: 'w-lingjie-tianling/yaoxue-pool', aliases: ['w-lingjie-tianyuan/yaoxue-pool'], plane: 'lingjie', name: '妖血淬體潭', min: 230, pill: 'low-demon-blood', mult: 1.15 },
  { id: 'w-lingjie-wilds/juyuan-cliff', aliases: ['w-lingjie-fengyuan-clans/juyuan-cliff'], plane: 'lingjie', name: '巨猿演武崖', min: 459, pill: 'mid-demon-blood', mult: 1.25 },
  { id: 'w-lingjie-leiming/thousand-thunder-core', plane: 'lingjie', name: '千雷谷核心', min: 666, pill: 'thunder-crystal', mult: 1.4 },
  { id: 'w-lingjie-xuetian/blood-sha-temper-abyss', plane: 'lingjie', name: '血煞煉體淵', min: 987, pill: 'high-demon-blood', mult: 1.55 },
  { id: 'w-lingjie-wilds/zhenling-blood-pool', plane: 'lingjie', name: '真靈血池遺址', min: 1111, pill: 'high-demon-blood', mult: 1.75, pool: true },
  { id: 'w-lingjie-mojie/sha-temper-pool', plane: 'lingjie', name: '魔界洗煞池', min: 1500, pill: 'supreme-demon-blood', mult: 2.0 },
  // ── 仙界 3 座高階淬體聖地（L2027–L4500） ──
  { id: 'w-xianjie-beihan/cangliu-coldmarrow-hall', plane: 'xianjie', name: '北寒冰髓淬體泉', min: 2027, pill: 'xianyuan-shi-sui', mult: 2.2 },
  { id: 'w-xianjie-manhuang/wanling-blood-pool', plane: 'xianjie', name: '蠻荒真靈血池', min: 2601, pill: 'high-demon-blood', mult: 2.5, pool: true },
  { id: 'w-xianjie-huijie/xisha-source-spring', plane: 'xianjie', name: '灰界混沌煉體壇', min: 3456, pill: 'supreme-demon-blood', mult: 2.8, pool: true },
]);

export function bodyStageIndex(level) {
  const L = Math.max(1, Math.round(Number(level) || 1));
  let idx = 0;
  for (let i = 0; i < BODY_STAGES.length; i++) if (L >= BODY_STAGES[i].min) idx = i;
  return Math.max(0, idx);
}
export function bodyStageAt(level) {
  return BODY_STAGES[bodyStageIndex(level)];
}

const int = (v, fallback = 1) => (Number.isFinite(Number(v)) ? Math.round(Number(v)) : fallback);
const clampFaLevel = (n) => Math.max(1, Math.min(4599, int(n, 1)));
const clampTiLevel = (n) => Math.max(1, Math.min(2026, int(n, 1)));

const bodyDaemon = {
  BODY_STAGES, BODY_SCHOOLS, TEMPER_SITES,
  world: null,

  init(world) {
    this.world = world;
    const cult = world.d?.cultivate;
    if (cult && !cult.__bodyPillWrapped) {
      const orig = cult.usePill;
      cult.usePill = function (me, it) {
        if (it?.pill?.effect === 'bigu' || it?.bigu) {
          if (me.isFighting?.()) return me.tell?.('戰鬥中不宜服辟穀丹。\n');
          const b = world.d.body.ensure(me);
          b.bigu = true;
          b.biguPills = (b.biguPills || 0) + 1;
          it.moveTo?.(null);
          me.act?.(`${me.name}服下一顆${it.name}，周身氣息漸趨清淨。\n`, `你服下${it.name}，一股清氣流轉五臟，自此不食五穀亦無飢渴之苦。\n`);
          world.d.login?.sendVitals?.(me);
          return;
        }
        return orig.call(this, me, it);
      };
      cult.__bodyPillWrapped = true;
    }
    // 舊檔缺失時在第一次心跳補齊（ensure 本身只補欄位，不改血量）。
    const life = world.d?.life;
    if (life && !life.__bodyMinuteWrapped) {
      const orig = life.minute;
      life.minute = function () {
        for (const p of world.players.values()) {
          if (!p.ghost) world.d.body?.tickMinute?.(p);
        }
        return orig.call(this);
      };
      life.__bodyMinuteWrapped = true;
    }
  },

  ensure(p) {
    if (!p || typeof p !== 'object') return null;
    if (!p.fanren || typeof p.fanren !== 'object') p.fanren = {};
    const f = p.fanren;
    if (!f.body || typeof f.body !== 'object' || Array.isArray(f.body)) f.body = {};
    const b = f.body;
    if (!Number.isFinite(Number(b.tiLevel))) b.tiLevel = 1;
    b.tiLevel = clampTiLevel(b.tiLevel);
    if (!Number.isFinite(Number(b.faLevel))) b.faLevel = clampFaLevel(Number(p.level) || Number(f.level) || 1);
    b.faLevel = clampFaLevel(b.faLevel);
    if (!Number.isFinite(Number(b.temperCount))) b.temperCount = 0;
    if (!Number.isFinite(Number(b.temperPoints))) b.temperPoints = 0;
    if (!Number.isFinite(Number(b.temperedFabao))) b.temperedFabao = 0;
    if (b.bigu === undefined) b.bigu = false;
    if (!b.stance || !['fa', 'ti', 'dual'].includes(b.stance)) b.stance = 'dual';
    return b;
  },

  // 主等級（法修／主戰力）唯一權威：leveling.levelOf（打怪、越級跳級、破境推進）。
  // 沒有 leveling 的舊測試／假玩家才退回 p.level，再退回 ensure 的記錄值。
  mainLevel(p) {
    const b = this.ensure(p);
    const L = Number(this.world?.d?.leveling?.levelOf?.(p));
    if (Number.isFinite(L) && L > 0) return clampFaLevel(Math.round(L));
    const own = Number(p?.level);
    if (Number.isFinite(own) && own > 0) return clampFaLevel(Math.round(own));
    return b?.faLevel || 1;
  },

  // 法修升級（leveling／fanren.setLevel）時記錄鏡像；體修自己提升不呼叫。
  recordFaLevel(p, n) {
    const b = this.ensure(p);
    if (!b) return null;
    b.faLevel = clampFaLevel(n);
    return this.syncMain(p);
  },

  // 法修等級＝主等級：體修 tiLevel 是獨立鍛鍊線，不再拉高或改寫主等級。
  faLevel(p) { return this.mainLevel(p); },
  tiLevel(p) { return this.ensure(p)?.tiLevel || 1; },

  // 只同步鏡像欄位（法修記錄、靈界主等級），絕不覆寫 p.level。
  syncMain(p) {
    const b = this.ensure(p);
    if (!b) return 1;
    const main = this.mainLevel(p);
    if (b.faLevel !== main) b.faLevel = main;
    if (p.fanren?.lingjie?.active) p.fanren.level = main;
    return main;
  },

  // 雙修比例＝min(主等級, 體修) / max(主等級, 體修)。
  ratio(p) {
    const b = this.ensure(p);
    if (!b) return 1;
    const fa = this.faLevel(p);
    const lo = Math.min(fa, b.tiLevel), hi = Math.max(fa, b.tiLevel);
    return hi > 0 ? lo / hi : 0;
  },

  school(p) {
    const b = this.ensure(p);
    if (!b) return BODY_SCHOOLS.dual;
    const fa = this.faLevel(p);
    if (b.tiLevel / Math.max(1, fa) < 0.5) return BODY_SCHOOLS.pure_fa;
    if (fa / Math.max(1, b.tiLevel) < 0.5) return BODY_SCHOOLS.pure_ti;
    return BODY_SCHOOLS.dual;
  },

  resonanceActive(p) {
    return this.school(p).id === 'dual' && this.ratio(p) >= 0.75;
  },

  resonanceBonus(p) {
    if (!this.resonanceActive(p)) return 1;
    const saga = Number(this.world?.d?.lingjie?.sagaResonanceCapBonus?.(p)) || 0;
    return 1 + 0.25 * this.ratio(p) + saga;
  },

  stage(p) { return bodyStageAt(this.tiLevel(p)); },

  isActive(p) {
    return !!p && (this.world?.pureLingjie === true || p.fanren?.lingjie?.active === true || p.fanren?.body?.forceActive === true);
  },

  modifiers(p) {
    const b = this.ensure(p);
    const stage = bodyStageAt(b?.tiLevel || 1);
    if (!this.isActive(p)) {
      return { stage: stage.name, stageId: stage.id, school: 'dual', ratio: 1, resonance: false, resonanceBonus: 1,
        physicalDamageTakenMult: 1, spellDamageTakenMult: 1, maxHpMult: 1, spellDamageMult: 1, weaponDamageMult: 1,
        armorPen: 0, treasureCooldownDelta: 0, resourceCostMult: 1, sealImmune: false, banfaOutputMult: 1,
        tribulationDR: 0, treasureDR: 0, tribulationSuccess: 0, temperPoolMult: 1, autoBigu: false, hungerMult: 1 };
    }
    const school = this.school(p).id;
    const ratio = this.ratio(p);
    const resonanceBonus = this.resonanceBonus(p);
    // 辟穀／飢渴門檻看「主等級或體修任一達標」，體修境界本身也各自帶被動。
    const majorLevel = Math.max(this.faLevel(p), b.tiLevel);
    const autoBigu = !!b.bigu || !!stage.bigu || majorLevel >= 459;
    const hungerMult = autoBigu ? 0 : (majorLevel >= 230 ? 0.5 : (stage.hungerMult ?? 1));
    return {
      stage: stage.name, stageId: stage.id, school, ratio, resonance: ratio >= 0.75 && school === 'dual', resonanceBonus,
      physicalDamageTakenMult: Math.max(0.35, 1 - (stage.dr || 0)),
      spellDamageTakenMult: Math.max(0.4, 1 - (stage.dr || 0) * 0.6),
      maxHpMult: (stage.hpMult || 1) * (school === 'pure_ti' ? 1.45 : school === 'dual' ? resonanceBonus : 1),
      spellDamageMult: school === 'pure_fa' ? 1.2 : school === 'dual' ? resonanceBonus : 1,
      weaponDamageMult: school === 'pure_fa' ? 1.2 : school === 'dual' ? resonanceBonus : 1,
      armorPen: school === 'pure_ti' ? 0.35 + (stage.meleePen || 0) : stage.meleePen || 0,
      treasureCooldownDelta: school === 'pure_fa' ? -1 : 0,
      resourceCostMult: 1,
      sealImmune: school === 'pure_ti' || !!stage.resistSeal,
      banfaOutputMult: school === 'pure_fa' ? 0.5 : 1,
      tribulationDR: stage.tribulationDR || 0,
      treasureDR: stage.treasureDR || 0,
      tribulationSuccess: stage.tribulationSuccess || 0,
      temperPoolMult: stage.temperPoolMult || 1,
      autoBigu,
      hungerMult,
    };
  },

  maxHpMult(p) {
    if (!p?.isPlayer || !p.fanren?.body || !this.isActive(p)) return 1;
    const b = p.fanren.body;
    if (!Number.isFinite(Number(b.tiLevel))) return 1;
    return this.modifiers(p).maxHpMult;
  },

  outgoingMultiplier(a, t, cat = '') {
    if (!a?.isPlayer) return 1;
    const m = this.modifiers(a);
    let out = cat === 'spells' ? m.spellDamageMult : (['unarmed', 'sword', 'blade', 'whip', 'staff'].includes(cat) ? m.weaponDamageMult : 1);
    if (t?.banfa || a.banfaField || this.world?.d?.combat?.banfaActive?.(a, t)) out *= m.banfaOutputMult;
    out *= Number(this.world?.d?.lingjie?.sagaOutgoingMultiplier?.(a, t, cat)) || 1;
    return out;
  },

  incomingMultiplier(t, a, opts = {}) {
    if (!t?.isPlayer) return 1;
    const m = this.modifiers(t);
    let out = (opts.cat === 'spells' || opts.magic) ? m.spellDamageTakenMult : m.physicalDamageTakenMult;
    if (m.school === 'pure_ti') out *= 0.75;
    // 法體共鳴：防禦底蘊小幅提升（不是直接疊乘 maxHp，避免數值爆炸）。
    if (m.resonance) out *= 1 - (m.resonanceBonus - 1) * 0.4;
    out *= Number(this.world?.d?.lingjie?.sagaIncomingMultiplier?.(t, a, opts)) || 1;
    return out;
  },

  autoBigu(p) { return this.modifiers(p).autoBigu; },
  canBigu(p) { return !!this.ensure(p)?.bigu || this.modifiers(p).autoBigu; },
  hungerMultiplier(p) {
    if (!p) return 1;
    const m = this.modifiers(p);
    if (m.autoBigu) return 0;
    return m.hungerMult;
  },
  tickMinute(p) { this.ensure(p); },

  comboSkills(p) {
    const b = this.ensure(p);
    const m = this.modifiers(p);
    return BODY_COMBO_SKILLS.map((s) => {
      let available;
      if (s.id === 'seal-break') available = m.sealImmune || (b.tiLevel >= 666 && m.resonance);
      else available = b.tiLevel >= s.minLevel && this.isActive(p);
      return { ...s, unlocked: b.tiLevel >= s.minLevel || (s.id === 'seal-break' && m.sealImmune), available };
    });
  },

  planeOf(p) {
    const z = String(p?.room?.()?.zone || '');
    if (z.startsWith('w-renjie-')) return 'renjie';
    if (z.startsWith('w-xianjie-')) return 'xianjie';
    if (z.startsWith('w-lingjie-')) return 'lingjie';
    const lo = p?.fanren?.lingjie?.origin;
    if (lo === 'renjie') return 'renjie';
    if (lo === 'xian') return 'xianjie';
    const po = String(p?.origin || '');
    if (po === 'fanren-renjie') return 'renjie';
    if (po === 'fanren-xianjie') return 'xianjie';
    return 'lingjie';
  },

  planeLabel(plane) {
    return plane === 'renjie' ? '人界' : plane === 'xianjie' ? '仙界' : '靈界';
  },

  sitesFor(p) {
    const plane = this.planeOf(p);
    return TEMPER_SITES.filter((s) => s.plane === plane);
  },

  findSiteForRoom(room) {
    if (!room) return null;
    if (room.has?.('pocket') && (room.has?.('temper') || room.has?.('tempering-site'))) {
      return { id: room.id, name: room.name || '煉器淬體室', plane: 'lingjie', min: 1, mult: 1.25, note: '隨身空間安全淬體密室' };
    }
    return TEMPER_SITES.find((s) => s.id === room.id || s.id === room.protoId || (s.aliases || []).includes(room.id) || (s.aliases || []).includes(room.protoId)) || null;
  },

  // 在淬體聖地使用：消耗持有材料中最合適的一份，依境界、靈氣倍率、地點與共鳴成長。
  temper(p, materialArg = '') {
    const w = this.world;
    const b = this.ensure(p);
    if (!b) return { ok: false, error: '無法淬體。' };
    const room = p.room?.();
    const plane = this.planeOf(p);
    const pLabel = this.planeLabel(plane);
    const localSites = this.sitesFor(p);
    if (!room || !(room.has?.('temper') || room.has?.('tempering-site'))) {
      const names = localSites.map((s) => `${s.name}(L${s.min}+)`).join('、');
      const msg = `這裡沒有淬體聖地。${pLabel}淬體聖地（${localSites.length} 處）：${names}（輸入 body 查詢）。`;
      p.tell?.(`{YEL}${msg}{NOR}\n`);
      return { ok: false, error: msg };
    }
    if (p.isFighting?.()) { p.tell?.('戰鬥中不能淬體。\n'); return { ok: false, error: '戰鬥中不能淬體。' }; }
    const site = this.findSiteForRoom(room);
    const current = this.stage(p);
    const qualLevel = Math.max(b.tiLevel, this.faLevel(p));
    if (site && qualLevel < site.min && current.id !== 'bumie') {
      const msg = `${site.name}至少要 L${site.min} 根基才承受得住（目前體修 L${b.tiLevel}／法修 L${this.faLevel(p)}）；先往低階淬體聖地，或提升修為。`;
      p.tell?.(`{YEL}${msg}{NOR}\n`);
      return { ok: false, error: msg };
    }
    // 三層防誤吃保護：① 硬性禁吃（已裝備／武器／防具／法寶／秘笈／任務／破境丹／傀儡靈寵素材／鎖定）
    // ② 白名單專屬淬體耗材自動挑選（優先本聖地對應 → 最低階淬體耗材 → 靈石保底）
    // ③ 高價稀缺耗材與白裝熔煉（temper melt <物> yes）強制二次確認
    const F = w.d.fanren;
    const pillNames = {
      'mortal-temper-powder': '凡階淬體藥散',
      'low-demon-blood': '低階妖血',
      'mid-demon-blood': '中階妖血',
      'high-demon-blood': '高階妖血',
      'supreme-demon-blood': '頂階妖血',
      'thunder-crystal': '天雷晶',
      'xianyuan-shi-sui': '仙元石碎塊',
    };
    const WHITELIST_IDS = new Set(Object.keys(pillNames));
    const RARE_IDS = new Set(['supreme-demon-blood', 'thunder-crystal', 'xianyuan-shi-sui']);
    const idTail = (it) => String(it?.protoId || '').split('/').pop();
    const isHardBlocked = (it) => {
      if (!it) return '無效物品';
      if (it.equipped) return `「${it.name}」正在裝備中`;
      if (it.locked) return `「${it.name}」已鎖定（輸入 keep ${it.name} off 解除）`;
      if (it.has?.('quest') || it.proto?.flags?.includes?.('quest')) return `「${it.name}」為任務／劇情物品`;
      if (it.fabao || it.type === 'fabao' || it.proto?.fabao) return `「${it.name}」為法寶`;
      if (it.weapon || it.armor || it.type === 'weapon' || it.type === 'armor') return `「${it.name}」為武器／防具`;
      if (it.book || it.type === 'book' || /manual|yujian|玉簡|秘笈|秘籍|圖譜|秘卷/.test(`${it.protoId || ''} ${it.name || ''}`)) return `「${it.name}」為功法玉簡／秘笈`;
      if (it.pill?.effect === 'realm' || /結金丹|降塵丹|化神丹|補天丹|凝嬰丹|破境/.test(it.name || '')) return `「${it.name}」為破境丹藥`;
      if (/煉屍胚|lianshi-pei|煞妖丹|玄陰鬼火|玄陰煉屍|分魂玉簡|魔令|魔幡/.test(`${it.protoId || ''} ${it.name || ''}`)) return `「${it.name}」為傀儡／靈寵／化身進階素材`;
      return null;
    };
    const isTemperWhitelist = (it) => {
      if (!it || isHardBlocked(it)) return false;
      const tail = idTail(it);
      return WHITELIST_IDS.has(tail) || Number(it.temperValue) > 0 || it.temperTier !== null && it.temperTier !== undefined || it.bigu === true;
    };
    const isWhiteGear = (it) => it && !it.equipped && !it.locked && !it.has?.('quest') && !it.fabao && (it.weapon || it.armor) && (!it.quality || it.quality === 'common') && !it.plus;
    const rawArg = String(materialArg || '').trim();
    const parts = rawArg.split(/\s+/).filter(Boolean);
    const confirmed = parts.length > 0 && /^(yes|y|確認|確定)$/i.test(parts[parts.length - 1]);
    const cleanParts = confirmed ? parts.slice(0, -1) : parts;
    // 子指令：temper mark <未裝備白裝>（標記／取消淬體肥料）
    if (cleanParts[0] && /^(mark|fertilizer|肥料|標記)$/i.test(cleanParts[0])) {
      const targetName = cleanParts.slice(1).join(' ');
      if (!targetName) {
        const msg = '用法：temper mark <未裝備白裝>（標記／取消作為淬體肥料，新獲得裝備預設安全不吃）。';
        p.tell?.(`${msg}\n`);
        return { ok: false, error: msg };
      }
      const it = F?.findItemInInv?.(p, targetName) || (p.inv || []).find((x) => (x?.name || '').includes(targetName));
      if (!it) { const msg = `背包中找不到「${targetName}」。`; p.tell?.(`${msg}\n`); return { ok: false, error: msg }; }
      if (!isWhiteGear(it)) {
        const msg = `「${it.name}」不能標記為淬體肥料（僅限未裝備、未鎖定、非強化、普通品質之白裝）。`;
        p.tell?.(`{YEL}${msg}{NOR}\n`);
        return { ok: false, error: msg };
      }
      it.temperFertilizer = !it.temperFertilizer;
      const msg = it.temperFertilizer
        ? `已將「${it.name}」標記為淬體肥料（下次無參數 temper 僅於無藥散時使用；亦可 temper melt ${it.name} yes）。`
        : `已取消「${it.name}」的淬體肥料標記，恢復安全保護。`;
      p.tell?.(`{CYN}${msg}{NOR}\n`);
      return { ok: true, marked: it.temperFertilizer, item: it.name, msg };
    }
    // 子指令：temper melt <未裝備白裝> yes（明確熔煉白裝淬體，強制二次確認）
    let meltMode = false;
    let want = '';
    if (cleanParts[0] && /^(melt|熔煉|熔)$/i.test(cleanParts[0])) {
      meltMode = true;
      want = cleanParts.slice(1).join(' ').toLowerCase();
      if (!want) {
        const msg = '用法：temper melt <未裝備白裝> yes';
        p.tell?.(`${msg}\n`);
        return { ok: false, error: msg };
      }
    } else {
      want = cleanParts.join(' ').toLowerCase();
    }
    const inv = (p.inv || []).filter((it) => isTemperWhitelist(it));
    const fertilizers = (p.inv || []).filter((it) => it?.temperFertilizer && isWhiteGear(it));
    const tierOrder = (it) => {
      const tail = idTail(it);
      const idx = ['mortal-temper-powder', 'low-demon-blood', 'mid-demon-blood', 'high-demon-blood', 'supreme-demon-blood', 'thunder-crystal', 'xianyuan-shi-sui'].indexOf(tail);
      if (idx >= 0) return idx;
      if (Number.isFinite(Number(it?.temperTier))) return Number(it.temperTier);
      return it?.bigu ? 1 : 2;
    };
    let mat = null;
    if (meltMode) {
      const target = F?.findItemInInv?.(p, want) || (p.inv || []).find((x) => (x?.name || '').toLowerCase().includes(want) || String(x?.protoId || '').toLowerCase().includes(want));
      if (!target) { const msg = `背包中找不到「${want}」。`; p.tell?.(`${msg}\n`); return { ok: false, error: msg }; }
      if (!isWhiteGear(target)) {
        const msg = `不可熔煉：${target.name}（僅限未裝備、未鎖定、非強化、普通品質之武器／防具）。`;
        p.tell?.(`{YEL}${msg}{NOR}\n`);
        return { ok: false, error: msg };
      }
      if (!confirmed) {
        const msg = `【確認熔煉淬體】即將熔煉白裝「${target.name}」轉化淬體進度，無法復原。確認請輸入：temper melt ${target.name} yes`;
        p.tell?.(`{HIY}${msg}{NOR}\n`);
        return { ok: false, needConfirm: true, item: target.name, error: msg };
      }
      mat = target;
    } else if (want) {
      const found = F?.findItemInInv?.(p, want) || (p.inv || []).find((x) => (x?.name || '').toLowerCase().includes(want) || String(x?.protoId || '').toLowerCase().includes(want));
      if (!found) {
        const msg = `背包中找不到淬體材料「${want}」。`;
        p.tell?.(`{YEL}${msg}{NOR}\n`);
        return { ok: false, error: msg };
      }
      const blockedReason = isHardBlocked(found);
      if (blockedReason) {
        const msg = `不可淬體：${blockedReason}。若要轉化多餘白裝，請先卸下後執行 temper melt <白裝名> yes。`;
        p.tell?.(`{HIR}${msg}{NOR}\n`);
        return { ok: false, blocked: true, error: msg };
      }
      if (!isTemperWhitelist(found)) {
        const msg = `不可淬體：「${found.name}」不在淬體耗材白名單內（僅可使用凡階淬體藥散、妖血、天雷晶、仙元石碎塊、辟穀丹）。`;
        p.tell?.(`{YEL}${msg}{NOR}\n`);
        return { ok: false, blocked: true, error: msg };
      }
      mat = found;
    } else {
      if (site?.pill) {
        const preferred = inv.find((it) => it.protoId?.endsWith(`/${site.pill}`) || it.protoId === site.pill || it.name === pillNames[site.pill]);
        if (preferred) mat = preferred;
      }
      if (!mat && inv.length) {
        // 先優先非稀缺的普通淬體耗材（最低階優先），以免默認自動吃掉天雷晶／頂階妖血／仙元石碎塊。
        const normal = inv.filter((it) => !RARE_IDS.has(idTail(it))).sort((a, b) => tierOrder(a) - tierOrder(b));
        const rare = inv.filter((it) => RARE_IDS.has(idTail(it))).sort((a, b) => tierOrder(a) - tierOrder(b));
        mat = normal[0] || rare[0] || null;
      }
      if (!mat && fertilizers.length) mat = fertilizers[0];
    }
    const fallbackCost = Math.max(10, Math.round(20 + b.tiLevel * 0.05));
    let materialUsed = null;
    let value = 0;
    if (mat && !meltMode && RARE_IDS.has(idTail(mat)) && !confirmed) {
      const msg = `【高階耗材確認】即將消耗稀缺材料「${mat.name} ×1」淬體。確認請輸入：temper yes（或 temper ${mat.name} yes）。`;
      p.tell?.(`{HIY}${msg}{NOR}\n`);
      return { ok: false, needConfirm: true, item: mat.name, error: msg };
    }
    if (mat) {
      const usedProto = mat.protoId;
      const usedName = mat.name || mat.protoId;
      value = meltMode || mat.temperFertilizer
        ? Math.max(4, Math.min(10, Math.round((Number(mat.value) || 20) / 25)))
        : (Number(mat.temperValue) || (mat.bigu ? 8 : 0) || (idTail(mat) === 'xianyuan-shi-sui' ? 16 : 0) || 10);
      mat.moveTo?.(null);
      const remain = (p.inv || []).filter((it) => it && it.protoId === usedProto).length;
      materialUsed = `【${usedName} ×1】（剩餘 ${remain} 份）`;
    } else if (p.gold >= fallbackCost) {
      p.gold -= fallbackCost;
      value = 10;
      materialUsed = `${plane === 'xianjie' ? '仙元石／靈石' : '靈石'}（${fallbackCost}）`;
    } else {
      const firstSite = localSites[0]?.name || '淬體聖地';
      const msg = `你沒有淬體藥散、妖血或足夠靈石；可向各城掌櫃購買凡階淬體藥散／妖血，或到${firstSite}以靈石淬體。`;
      p.tell?.(`{YEL}${msg}{NOR}\n`);
      return { ok: false, error: msg };
    }
    const lingjieMult = Number(w.d.lingjie?.cultivationMultiplier?.(p)) || 1;
    // 純靈界靈潮湧動：淬體吸收靈氣效率額外 +30%。
    const lingchao = w.pureLingjie ? (Number(w.d.nature?.lingchaoBonus?.()) || 1) : 1;
    const m = this.modifiers(p);
    const siteMult = site?.mult || 1;
    const gainRaw = value * lingjieMult * siteMult * m.resonanceBonus * (site?.pool ? m.temperPoolMult : 1) * 0.35 * lingchao;
    const gain = Math.max(1, Math.round(gainRaw));
    const before = b.tiLevel;
    b.tiLevel = clampTiLevel(b.tiLevel + gain);
    b.temperCount++;
    try { this.world?.d?.lingjie?.noteSagaTemper?.(p, room); } catch (err) { swallow('body.temper', err); /* 劇情同步失敗不影響淬體 */ }
    b.temperPoints = (b.temperPoints || 0) + gain;
    // 百脈煉寶（L459+ 體修或法修達標且持有本命法寶）：同步溫養本命法寶。
    let fabaoNote = '';
    if ((b.tiLevel >= 459 || this.faLevel(p) >= 459) && p.fanren?.fabao?.natal?.unlocked) {
      p.fanren.fabao.natal.temper = Math.min(9, (Number(p.fanren.fabao.natal.temper) || 0) + 1);
      b.temperedFabao = Math.min(9, (Number(b.temperedFabao) || 0) + 1);
      fabaoNote = `本命法寶同步溫養（百脈煉寶 ${b.temperedFabao}/9，劍陣溫養 ${p.fanren.fabao.natal.temper}）。`;
    }
    const main = this.syncMain(p);
    const after = this.stage(p);
    const msg = `你在${site?.name || room.name}消耗${materialUsed}淬體：體修 L${before} → L${b.tiLevel}（+${gain}）${lingchao > 1 ? '（靈潮加成 +30%）' : ''}，境界【${after.name}】，主等級 L${main} 不變（體修獨立鍛鍊，不再覆寫主等級）。${fabaoNote}`;
    p.tell?.(`{HIG}${msg}{NOR}\n`);
    w.d.login?.sendVitals?.(p);
    return { ok: true, gain, from: before, to: b.tiLevel, tiLevel: b.tiLevel, mainLevel: main, stage: after.name, material: materialUsed, fabaoTempered: !!fabaoNote, msg };
  },

  setStance(p, arg = '') {
    const b = this.ensure(p);
    const key = String(arg || '').trim().toLowerCase();
    const id = ({ fa: 'fa', 法: 'fa', 法修: 'fa', ti: 'ti', 體: 'ti', 體修: 'ti', dual: 'dual', 法體: 'dual', 雙修: 'dual' })[key] || key;
    if (!['fa', 'ti', 'dual'].includes(id)) {
      p.tell?.('用法：stance fa（法修禦寶）｜stance ti（體修硬扛）｜stance dual（法體連攜）。\n');
      return { ok: false, error: 'stance 必須是 fa／ti／dual' };
    }
    b.stance = id;
    const role = id === 'fa' ? '法修禦寶' : id === 'ti' ? '體修硬扛' : '法體連攜';
    p.tell?.(`{HIG}你調整架勢為【${BODY_SCHOOLS[id === 'fa' ? 'pure_fa' : id === 'ti' ? 'pure_ti' : 'dual'].name}・${role}】；戰鬥中可隨時以 stance 切換。{NOR}\n`);
    return { ok: true, stance: id };
  },

  bodyText(p) {
    const b = this.ensure(p);
    const m = this.modifiers(p);
    const stage = this.stage(p);
    const idx = bodyStageIndex(b.tiLevel);
    const plane = this.planeOf(p);
    const pLabel = this.planeLabel(plane);
    const localSites = this.sitesFor(p);
    const progressText = idx >= BODY_STAGES.length - 1 ? '已達體修最高階' : `下一階：${BODY_STAGES[idx + 1].name}（L${BODY_STAGES[idx + 1].min}）`;
    let o = `{HIY}◎ 法體雙修・體修八階（${pLabel}） ◎{NOR}\n`;
    if (p.title) o += `  稱號：{HIY}【${p.title}】{NOR}${p.name || ''}${Array.isArray(p.titles) && p.titles.length > 1 ? `（另有 ${p.titles.length - 1} 個稱號；title 切換）` : ''}\n`;
    o += `  主等級 L${this.faLevel(p)}（法修軌，僅由打怪／越級跳級／破境推進）｜體修 L${b.tiLevel}（獨立鍛鍊，不覆寫主等級）\n`;
    o += `  體修境界：{HIG}${stage.label}{NOR}（第 ${idx + 1}/${BODY_STAGES.length} 階）｜${progressText}\n`;
    o += `  被動：${stage.passive}\n`;
    o += `  流派：{HIY}${m.school ? BODY_SCHOOLS[m.school].name : ''}{NOR}（比例 ${(m.ratio * 100).toFixed(0)}%）｜法體共鳴 ${m.resonance ? `已觸發 ×${m.resonanceBonus.toFixed(3)}（+${Math.round((m.resonanceBonus - 1) * 100)}%）` : '未觸發（需雙修比例 ≥75%）'}\n`;
    o += `  實戰：氣血 ×${m.maxHpMult.toFixed(2)}｜法術 ×${m.spellDamageMult.toFixed(2)}｜近戰破甲 ${Math.round(m.armorPen * 100)}%｜${m.sealImmune ? '免疫禁法抽藍' : '禁法抗性依境界'}${m.school === 'pure_fa' ? '（禁法環境輸出 −50%）' : ''}\n`;
    o += `  辟穀：${m.autoBigu ? '{HIG}已自動辟穀，不扣飽食飲水{NOR}' : m.hungerMult < 1 ? '築基減半飢渴消耗' : '仍會飢渴（輸入 eat／drink 或 supply）'}${b.bigu ? '（辟穀丹效力）' : ''}\n`;
    o += `  淬體：完成 ${b.temperCount} 次／累積 ${b.temperPoints} 點｜百脈煉寶溫養 ${b.temperedFabao}/9 次｜架勢：${b.stance}\n`;
    o += `  {HIC}指令：{NOR}temper [藥散|妖血] 淬體｜stance fa|ti|dual 切換架勢｜body 檢視\n`;
    o += `  {HIC}${pLabel}淬體聖地（${localSites.length} 座）：{NOR}${localSites.map((s) => `${s.name}(L${s.min})+`).join('、')}\n`;
    o += `  {HIY}四大連攜：{NOR}${this.comboSkills(p).map((s) => `${s.available ? '【已解鎖】' : '【未解鎖】'}${s.name}(L${s.minLevel}+)`).join('、')}。\n`;
    return o;
  },

  command(p, arg = '') {
    const sub = String(arg || '').trim().toLowerCase();
    if (!sub) return p.tell?.(this.bodyText(p));
    if (/^(狀態|狀態欄|status)$/.test(sub)) return p.tell?.(this.bodyText(p));
    p.tell?.('用法：body（檢視雙軌境界）｜temper [藥散|妖血]（在淬體聖地淬體）｜stance fa|ti|dual（切換架勢）。\n');
  },
};

export default bodyDaemon;
