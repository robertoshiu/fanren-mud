// v115 靈寵系統（pet daemon）：4 大原著靈寵跨界化形進化、4 格專屬裝備、餵養與化形台詞。
// 資料存於 p.pets（id → 靈寵狀態）與 p.petActive；與 deploy 傀儡／跟班槽位並行（可同時 1 主戰靈寵＋1 deploy 跟班）。
import { swallow } from '../optional.js';
import { installPetItems, PET_ITEMS, PET_GEAR_SLOTS, PET_SLOT_NAMES, PET_EVOLVE_KEYS } from '../content/pet-items.js';

export const PET_SPECIES = Object.freeze({
  jingyan: {
    key: 'jingyan', id: 'pet_jingyan', name: '精炎火鳥', evolvedName: '精炎童子',
    aliases: ['精炎火鳥', '精炎火鸟', '精炎童子', 'pet_jingyan', 'jingyan', '火鳥', '火鸟'],
    tameLevel: 666, evolveLevel: 2345, tameFrom: '靈界・七焰扇火靈融合',
    evolveWhere: '仙界金源仙域・小金源仙域靈脈或北寒百造山火脈',
    evolveMaterials: PET_EVOLVE_KEYS.jingyan,
    skills: ['七焰焚天陣', '太陽真火護體'],
    evolvedQuote: '精炎童子甩了甩赤髮，笑道：「主人，我化形了！火系法寶拿來，我替你燒穿他們！」',
    desc: '火系法術砲台＋破冰解控；仙界化形後解鎖【七焰焚天陣】與【太陽真火護體】，可裝備仙界火系法寶。',
  },
  shijin: {
    key: 'shijin', id: 'pet_shijin', name: '噬金蟲王', evolvedName: '金童',
    aliases: ['噬金蟲王', '噬金虫王', '噬金蟲王完全體', '金童', 'pet_shijin', 'shijin'],
    tameLevel: 1369, evolveLevel: 2789, tameFrom: '靈界・萬蟲互噬成王',
    evolveWhere: '魔域／積鱗空境吞噬太乙金精與魔寶殘片',
    evolveMaterials: PET_EVOLVE_KEYS.shijin,
    skills: ['吞天噬法'],
    evolvedQuote: '金童打了個飽嗝，金色蟲翼一振：「主人，護盾和法則領域，都歸我吞了。」',
    desc: '萬物吞噬＋破盾真傷；仙界化形後解鎖【吞天噬法】（吞噬敵方護盾或法則領域並回血）。',
  },
  tihun: {
    key: 'tihun', id: 'pet_tihun', name: '啼魂獸', evolvedName: '刑獸啼魂',
    aliases: ['啼魂獸', '啼魂兽', '啼魂獸完全體', '啼魂', '刑獸啼魂', 'pet_tihun', 'tihun'],
    tameLevel: 1369, evolveLevel: 2789, tameFrom: '靈界・啼魂獸完全體',
    evolveWhere: '冥寒仙府或灰界・洗煞池吞噬高階陰魂與灰界煞氣',
    evolveMaterials: PET_EVOLVE_KEYS.tihun,
    skills: ['刑獸噬魂吼'],
    evolvedQuote: '刑獸啼魂喉間發出低沉咆哮：「魔修、灰仙、三屍——皆是我口中之食。」',
    desc: '神魂專殺＋灰界克星；仙界化形後解鎖【刑獸噬魂吼】（對魔修、灰仙、道祖三屍造成 1.4x 神魂真傷）。',
  },
  shuangwugong: {
    key: 'shuangwugong', id: 'pet_shuangwugong', name: '六翼霜蚣', evolvedName: '冰魄六翼蚣',
    aliases: ['六翼霜蚣', '六翼霜蜈', '冰魄六翼蚣', 'pet_shuangwugong', 'shuangwugong', '霜蚣'],
    tameLevel: 2345, evolveLevel: 2345, tameFrom: '靈界・上古靈蟲榜前十',
    evolveWhere: '冥寒仙府・寒髓冰廊吞噬冥寒玄冰，再於大墟秘境 L2 玄煞晶脈吞噬玄煞極冰髓',
    evolveMaterials: PET_EVOLVE_KEYS.shuangwugong,
    skills: ['六翼寒煞斬', '極冰法則封域'],
    evolvedQuote: '冰魄六翼蚣六翼齊展，寒霧凝成霜華：「凍結你的仙靈力，看你还怎麼回氣。」',
    desc: '極致冰凍控場＋減速；仙界化形後解鎖【六翼寒煞斬】與【極冰法則封域】（凍結敵方仙靈力回復）。',
  },
  baolin: {
    key: 'baolin', id: 'pet_baolin', name: '豹麟獸', evolvedName: '豹麟獸（化形）',
    aliases: ['豹麟獸', '豹麟兽', '豹麟獸化形', '豹麟兽化形', 'pet_baolin', 'baolin'],
    tameLevel: 0, evolveLevel: 0, eventOnly: true, tameFrom: '靈界・鎮魔鎖返程事件化形',
    evolveWhere: '鎮魔鎖返程事件（黃泉地火・混沌二氣之後）',
    evolveMaterials: [],
    skills: ['火雷協戰', '先手突襲'],
    evolvedQuote: '豹麟獸周身雷火一斂，化作人形少年立於你身側：「主人，這次換我替你搶先手！」',
    desc: '事件化形靈寵：鎮魔鎖返程途中覺醒化形，強化先手與火雷協戰，納入 pet 系統並支援 4 格靈寵裝備。',
  },
  liuji: {
    key: 'liuji', id: 'pet_liuji', name: '六極化身', evolvedName: '六極真魔相',
    aliases: ['六極化身', '六極真魔相', '六極', 'pet_liuji', 'liuji'],
    tameLevel: 0, evolveLevel: 1500, eventOnly: true, tameFrom: '《六極真魔功》L200+ 凝聚（pet condense liuji）',
    evolveWhere: '靈界／魔界進階六極真魔相',
    evolveMaterials: [],
    skills: ['六魔一體・凶命', '六魔一體・禍疾', '六魔一體・罰憂', '六魔一體・福貧', '六魔一體・醜惡', '六魔一體・賞弱'],
    evolvedQuote: '六極真魔相六面同鳴：「六魔合一，主上儘管出手，諸邪退避！」',
    desc: '單一主體六魔輔助化身：常駐凶命減傷(-15%/-22%)、禍疾增傷(+18%/+28%)、罰憂閃暴(+12%/+18%)、福貧禁制(15%/22%減防延遲)、醜惡敵命中-12%/-18%、賞弱每回合回HP/MP(5%/8%)。',
  },
  ziwenxie: {
    key: 'ziwenxie', id: 'pet_ziwenxie', name: '飛天紫紋蠍', evolvedName: '紫紋蠍皇',
    aliases: ['飛天紫紋蠍', '飞天紫纹蝎', '紫紋蠍', '紫紋蠍皇', 'pet_ziwenxie', 'ziwenxie'],
    tameLevel: 1111, evolveLevel: 2600, tameFrom: '靈界・奇蟲榜第十二飛天紫紋蠍收服',
    evolveWhere: '地淵妖巢與地淵陰靈石殿收集紫紋毒晶與修羅毒髓',
    evolveMaterials: PET_EVOLVE_KEYS.ziwenxie,
    skills: ['紫毒破罡尾', '飛天毒霧域'],
    evolvedQuote: '紫紋蠍皇雙翅紫霧翻湧：「主人，毒罡已成，妖魔護體在老夫尾針下形同虛設！」',
    desc: '毒系破甲奇蟲：對妖修、蟲族與魔類造成 1.35x 破甲毒傷；仙界化形為紫紋蠍皇並解鎖【紫毒破罡尾】與【飛天毒霧域】。',
  },
  xiaobai: {
    key: 'xiaobai', id: 'pet_xiaobai', name: '白玉貔貅・小白', evolvedName: '吞寶真靈小白',
    aliases: ['白玉貔貅・小白', '白玉貔貅', '小白', '吞寶真靈小白', '吞寶真靈', 'pet_xiaobai', 'xiaobai'],
    tameLevel: 2100, evolveLevel: 3100, tameFrom: '仙界・白玉貔貅隨行認主',
    evolveWhere: '金源仙宮藏寶閣與太歲仙傀殿收集白玉寶髓與吞寶精核',
    evolveMaterials: PET_EVOLVE_KEYS.xiaobai,
    skills: ['吞寶吐光', '聚財識寶'],
    evolvedQuote: '吞寶真靈小白抖了抖白玉長毛：「主人，仙傀和那些法寶的味道真不錯，再來幾個！」',
    desc: '吞寶真靈：對仙傀、仙衛與寶庫守衛造成 1.35x 破寶真傷；仙界化形為吞寶真靈小白並解鎖【吞寶吐光】與【聚財識寶】。',
  },
});

export const PET_SPECIES_LIST = Object.freeze(Object.values(PET_SPECIES));
export const PET_KEYS = Object.freeze(PET_SPECIES_LIST.map((s) => s.key));

function stripKey(id) {
  const s = String(id || '').trim();
  return s.includes('/') ? s.split('/').pop() : s;
}

export function resolvePetSpecies(ref) {
  const raw = String(ref || '').trim();
  if (!raw) return null;
  const low = raw.toLowerCase();
  for (const s of PET_SPECIES_LIST) {
    if (s.key === low || s.id === low || s.name === raw || s.evolvedName === raw) return s;
    if (s.aliases.some((a) => a.toLowerCase() === low)) return s;
  }
  return null;
}

export function resolvePetItemProto(ref) {
  const raw = String(ref || '').trim();
  if (!raw) return null;
  const low = raw.toLowerCase();
  return PET_ITEMS.find((x) => x.id === raw || x.key === low || x.name === raw || (x.ids || []).some((i) => String(i).toLowerCase() === low)) || null;
}

export default {
  init(world) {
    this.world = world;
    installPetItems(world);
  },

  ensure(p) {
    if (!p?.isPlayer) return null;
    if (!p.pets || typeof p.pets !== 'object' || Array.isArray(p.pets)) p.pets = {};
    if (p.petActive === undefined) p.petActive = null;
    if (this.world?.protos && !this.world.protos.has('pet/qiyan-huoyu-shan')) installPetItems(this.world);
    const L = Number(this.world?.d?.leveling?.levelOf?.(p) || p.level || 1);
    for (const s of PET_SPECIES_LIST) {
      if (!p.pets[s.id] && !s.eventOnly && L >= s.tameLevel) this._create(p, s);
    }
    return p.pets;
  },

  _create(p, species) {
    if (!p.pets || typeof p.pets !== 'object' || Array.isArray(p.pets)) p.pets = {};
    if (p.pets[species.id]) return p.pets[species.id];
    p.pets[species.id] = {
      id: species.id, key: species.key, name: species.name, stage: 'lingjie',
      level: 1, bond: 0, feedProgress: 0, feedCount: 0, evolutions: 0,
      slots: Object.fromEntries(PET_GEAR_SLOTS.map((s) => [s, null])),
      materials: {}, skills: [], evolvedAt: null,
    };
    return p.pets[species.id];
  },

  tame(p, ref) {
    this.ensure(p);
    const s = resolvePetSpecies(ref);
    if (!s) return `沒有「${ref}」這種靈寵；可選：${PET_SPECIES_LIST.map((x) => x.name).join('、')}。`;
    if (s.eventOnly) return `【${s.name}】須由劇情事件解鎖（${s.tameFrom}），無法直接收服。`;
    if (p.pets[s.id]) return `${s.name} 已在你的靈寵名冊中。`;
    this._create(p, s);
    return `已收服【${s.name}】（${s.tameFrom}）。輸入 pet status ${s.key} 查看 4 格專屬裝備與化形進度。`;
  },

  _get(p, ref) {
    this.ensure(p);
    const s = resolvePetSpecies(ref);
    if (!s) return { error: `沒有「${ref}」這種靈寵；可選：${PET_SPECIES_LIST.map((x) => x.name).join('、')}。` };
    const pet = p.pets[s.id];
    if (!pet) return { error: `尚未收服【${s.name}】${s.eventOnly ? `（${s.tameFrom}）` : s.tameLevel ? `（L${s.tameLevel}+ 可收服）` : ''}。` };
    return { species: s, pet };
  },

  slotKey(ref) {
    const raw = String(ref || '').trim();
    if (!raw) return null;
    if (PET_GEAR_SLOTS.includes(raw)) return raw;
    return PET_SLOT_NAMES[raw] && PET_GEAR_SLOTS.includes(PET_SLOT_NAMES[raw]) ? PET_SLOT_NAMES[raw] : PET_SLOT_NAMES[raw] || null;
  },

  // v119：靈寵裝備原型查詢（既有 39 件 PET_ITEMS＋仙界模組新增 petgear，如巨鼠尾骨）。
  _gearProto(ref) {
    const raw = String(ref || '').trim();
    const base = resolvePetItemProto(raw);
    if (base) return base;
    if (!raw || !this.world?.protos) return null;
    const low = raw.toLowerCase();
    for (const proto of this.world.protos.values()) {
      if (proto?.type !== 'petgear') continue;
      if (proto.id === raw || proto.name === raw || proto.key === low || (proto.ids || []).some((i) => String(i).toLowerCase() === low)) return proto;
    }
    return null;
  },
  // v120 仙界靈寵戰術克制：精炎童子（火）對鬼木 1.5x 真傷；大羅級金童破盾加成。
  counterMultiplier(a, t, cat) {
    if (!a?.isPlayer || !t) return 1;
    const key = `${t.name || ''}${t.title || ''}${t.protoId || ''}${t.id || ''}`;
    const pet = (a.pets || {})[a.petActive];
    if (!pet) return 1;
    if (pet.key === 'jingyan' && pet.stage === 'xianjie' && /鬼木|guimu/.test(key)) return 1.5;
    if (pet.key === 'tihun' && pet.stage === 'xianjie' && /陰煞|陰栝|陰墟|照骨|骨皇|陰鬼/.test(key)) return 1.4;
    if (pet.key === 'ziwenxie' && /妖|蟲|虫|魔|蛛|蠍|蝎|獸|兽/.test(key)) return 1.35;
    if (pet.key === 'xiaobai' && /傀|衛|卫|守|寶|宝|機|机|陣|阵|puppet|guard/i.test(key)) return 1.35;
    return 1;
  },

  // v120 金童（噬金蟲王・化形）吞噬曲鱗本源後晉階大羅級噬金仙。
  grantDaluoShijin(p) {
    if (!p?.isPlayer) return null;
    this.ensure(p);
    const s = PET_SPECIES.shijin;
    const pet = p.pets?.[s.id];
    if (!pet) return null;
    if (pet.stage !== 'xianjie') return null;
    if (!pet.daluo) {
      pet.daluo = true;
      pet.bond = (Number(pet.bond) || 0) + 15;
      pet.level = Math.max(1, (Number(pet.level) || 1) + 3);
    }
    pet.skills = [...new Set([...(pet.skills || []), '吞天噬法'] )];
    return pet;
  },

  isDaluoShijin(p) {
    this.ensure(p);
    return !!p?.pets?.[PET_SPECIES.shijin.id]?.daluo;
  },

  statusLine(s, pet, activeId) {
    const slots = PET_GEAR_SLOTS.map((slot) => `${slot}=${pet.slots[slot]?.name || '空'}`).join('、');
    const nm = pet.stage === 'xianjie' ? s.evolvedName : s.name;
    return [
      `  ${activeId === s.id ? '★' : '・'}【${nm}${pet.daluo ? '（大羅級噬金仙）' : ''}】${pet.stage === 'xianjie' ? (s.eventOnly ? '（化形形態）' : '（仙界化形）') : '（靈界形態）'} L${pet.level}｜好感 ${pet.bond}｜餵養進度 ${Math.min(100, pet.feedProgress)}%｜${slots}`,
      `      定位：${s.desc}`,
    ].join('\n');
  },

  statusText(p) {
    this.ensure(p);
    const lines = [
      `══════ 靈寵名冊（${PET_SPECIES_LIST.length} 種原著靈寵・跨界化形進化）══════`,
      `  主戰靈寵：${p.petActive ? (Object.values(p.pets).find((x) => x.id === p.petActive)?.name || '無') : '（未指定）'}｜可與 deploy 傀儡／跟班同時上場。`,
      '  4 格專屬裝備：pet_weapon（靈寶／爪刃）、pet_armor（護體靈甲）、pet_core（內丹／妖核）、pet_charm（契約靈環）',
    ];
    for (const s of PET_SPECIES_LIST) {
      const pet = p.pets[s.id];
      if (!pet) lines.push(s.eventOnly ? `  ・【${s.name}】尚未化形（${s.tameFrom}）` : `  ・【${s.name}】尚未收服（L${s.tameLevel}+ ${s.tameFrom}）`);
      else lines.push(this.statusLine(s, pet, p.petActive));
    }
    lines.push('  指令：pet active <靈寵>｜pet rest｜pet equip <靈寵> <裝備>｜pet unequip <靈寵> <槽>｜pet feed <靈寵> <素材>｜pet evolve <靈寵>｜pet status <靈寵>。');
    return lines.join('\n') + '\n';
  },

  infoText(p, ref) {
    const g = this._get(p, ref);
    if (g.error) return g.error + '\n';
    const { species: s, pet } = g;
    const mat = s.evolveMaterials.map((id) => `${resolvePetItemProto(id)?.name || id}${pet.materials[id] ? '✔' : '○'}`).join('、');
    const L = Number(this.world?.d?.leveling?.levelOf?.(p) || 1);
    const ready = pet.stage === 'lingjie' && pet.feedProgress >= 100 && L >= s.evolveLevel && s.evolveMaterials.every((id) => pet.materials[id]);
    return [
      `【${pet.stage === 'xianjie' ? s.evolvedName : s.name}${pet.daluo ? '（大羅級噬金仙）' : ''}】`,
      `  階段：${pet.stage === 'xianjie' ? '仙界化形' : '靈界形態'}｜等級 L${pet.level}｜好感 ${pet.bond}｜餵養進度 ${Math.min(100, pet.feedProgress)}%（已餵 ${pet.feedCount} 次）`,
      `  跨界化形：${s.name} → ${s.evolvedName}（需 L${s.evolveLevel}＋餵養 100%＋素材：${mat}）｜地點：${s.evolveWhere}`,
      `  專屬大招：${s.skills.join('、')}｜${s.desc}`,
      `  4 格裝備：${PET_GEAR_SLOTS.map((slot) => `${PET_SLOT_NAMES[slot]}=${pet.slots[slot]?.name || '空'}`).join('｜')}`,
      ready ? '  化形條件已達成！輸入 pet evolve ' + s.key + ' 化形。' : `  化形條件未齊：${!L ? '' : L < s.evolveLevel ? `等級不足 L${s.evolveLevel}；` : ''}${pet.feedProgress < 100 ? '餵養進度未滿；' : ''}${s.evolveMaterials.every((id) => pet.materials[id]) ? '' : '尚缺化形素材；'}`,
    ].join('\n') + '\n';
  },

  setActive(p, ref) {
    const g = this._get(p, ref);
    if (g.error) return g.error;
    if (p.petActive === g.pet.id) return `【${g.pet.name}】已為主戰靈寵。`;
    p.petActive = g.pet.id;
    let note = '';
    if (p.renjiePetActive) {
      p.renjiePetActive = null;
      note = '（原人界出戰靈寵已轉為常駐被動，不再雙重出擊；可 cave guard pet 派駐洞府護法。）';
      try { this.world?.d?.ui?.push?.(p, 'puppet'); } catch {}
    }
    try { this.world?.d?.guide?.hint?.(p, 'xiuxian_pet'); } catch (err) { swallow('pet.setActive', err); /* 選配 */ }
    return `主戰靈寵已設為【${g.pet.name}】（${g.pet.stage === 'xianjie' ? g.species.evolvedName : g.species.name}）；與 deploy 傀儡／跟班可同時出戰。${note}\n`;
  },

  rest(p) {
    if (!p?.petActive) return '目前沒有主戰靈寵出戰。\n';
    const nm = Object.values(p.pets || {}).find((x) => x.id === p.petActive)?.name || '靈寵';
    p.petActive = null;
    return `已收回主戰靈寵【${nm}】。\n`;
  },

  _findInvItem(p, ref) {
    const raw = String(ref || '').trim();
    if (!raw) return null;
    const low = raw.toLowerCase();
    const proto = this._gearProto(raw);
    const pkey = proto ? proto.key : null;
    return (p.inv || []).find((it) => {
      const bare = String(it.protoId || '').split('/').pop();
      if (proto && (it.protoId === proto.id || bare === proto.key)) return true;
      if (pkey && bare === pkey) return true;
      if (it.name === raw) return true;
      if ((it.ids || []).some((i) => String(i).toLowerCase() === low)) return true;
      return false;
    }) || null;
  },

  equip(p, petRef, itemRef) {
    const g = this._get(p, petRef);
    if (g.error) return g.error;
    const { species: s, pet } = g;
    const proto = this._gearProto(itemRef);
    const it = this._findInvItem(p, itemRef);
    if (!proto && !it) return `你沒有「${itemRef}」這件靈寵裝備；仙界與靈界靈寵裝備可於 pet status 查看需求。`;
    if (proto?.type !== 'petgear') return `「${proto?.name || itemRef}」不是靈寵專屬裝備（僅 pet_weapon／pet_armor／pet_core／pet_charm 4 格）。`;
    if (proto.petGearFor !== pet.key) return `【裝備不符】「${proto.name}」是${PET_SPECIES[proto.petGearFor]?.name || ''}專屬裝備，不能給${s.name}穿戴。`;
    if (proto.petStage === 'xianjie' && pet.stage !== 'xianjie') return `【尚未化形】「${proto.name}」為仙界化形裝備，須先將${s.name}化形為${s.evolvedName}（pet evolve ${s.key}）。`;
    const slot = proto.petEquipSlot;
    if (!PET_GEAR_SLOTS.includes(slot)) return `「${proto.name}」沒有有效的靈寵裝備槽。`;
    if (pet.slots[slot]) {
      const old = PET_ITEMS.find((x) => x.id === pet.slots[slot].protoId) || this.world?.protos?.get?.(pet.slots[slot].protoId);
      if (old) this.world?.d?.fanren?.grantItem?.(p, old.id, 1);
    }
    if (it) it.moveTo?.(null);
    pet.slots[slot] = { protoId: proto.id, name: proto.name, stats: proto.petStats || {} };
    return `已為【${pet.stage === 'xianjie' ? s.evolvedName : s.name}】穿戴「${proto.name}」→ ${PET_SLOT_NAMES[slot]}。\n`;
  },

  unequip(p, petRef, slotRef) {
    const g = this._get(p, petRef);
    if (g.error) return g.error;
    const { pet } = g;
    const slot = this.slotKey(slotRef);
    if (!slot || !PET_GEAR_SLOTS.includes(slot)) return `用法：pet unequip <靈寵> <pet_weapon|pet_armor|pet_core|pet_charm>。`;
    const cur = pet.slots[slot];
    if (!cur) return `該槽位（${PET_SLOT_NAMES[slot]}）目前是空的。\n`;
    pet.slots[slot] = null;
    try { this.world?.d?.fanren?.grantItem?.(p, cur.protoId, 1); } catch (err) { swallow('pet.unequip', err); /* 選配 */ }
    return `已卸下「${cur.name}」回背包。\n`;
  },

  feed(p, petRef, itemRef) {
    const g = this._get(p, petRef);
    if (g.error) return g.error;
    const { species: s, pet } = g;
    if (pet.stage === 'xianjie') return `【${s.evolvedName}】已完成仙界化形，仍可餵食提升好感（目前好感 ${pet.bond}）。` + (itemRef ? '' : '');
    const it = this._findInvItem(p, itemRef);
    if (!it) return `你沒有「${itemRef}」可餵食；可餵食靈藥、妖丹、礦石或化形素材（${s.evolveMaterials.map((id) => resolvePetItemProto(id)?.name).join('、')}）。`;
    const proto = resolvePetItemProto(it.protoId) || resolvePetItemProto(it.name) || PET_ITEMS.find((x) => x.id === it.protoId || x.key === stripKey(it.protoId));
    const gain = Number(proto?.petFeedValue) || 10;
    it.moveTo?.(null);
    pet.feedCount += 1;
    pet.bond += 1;
    pet.feedProgress = Math.min(100, (Number(pet.feedProgress) || 0) + gain);
    pet.level = Math.min(9999, (Number(pet.level) || 1) + (gain >= 50 ? 1 : 0));
    if (proto && s.evolveMaterials.includes(proto.id)) pet.materials[proto.id] = true;
    const ready = pet.feedProgress >= 100 && s.evolveMaterials.every((id) => pet.materials[id]);
    return `【${s.name}】吃下「${it.name}」：餵養進度 ${pet.feedProgress}%${proto && s.evolveMaterials.includes(proto.id) ? '（化形素材已記錄✔）' : ''}，等級 L${pet.level}，好感 ${pet.bond}。${ready ? `素材齊備！可於 L${s.evolveLevel}+ 輸入 pet evolve ${s.key} 化形為${s.evolvedName}。` : ''}\n`;
  },

  // v118：鎮魔鎖返程事件——豹麟獸正式化形，納入 pet 系統並沿用 4 格裝備。
  grantBaolin(p) {
    if (!p?.isPlayer) return null;
    this.ensure(p);
    const s = PET_SPECIES.baolin;
    const pet = p.pets[s.id] || this._create(p, s);
    if (pet.stage !== 'xianjie') {
      pet.stage = 'xianjie';
      pet.name = s.evolvedName;
      pet.evolutions = (Number(pet.evolutions) || 0) + 1;
      pet.evolvedAt = this.world?.pulses || 0;
      pet.bond = (Number(pet.bond) || 0) + 10;
      pet.level = Math.max(1, (Number(pet.level) || 1) + 2);
      pet.skills = [...new Set([...(pet.skills || []), ...s.skills])];
    }
    if (!p.petActive) {
      p.petActive = pet.id;
      if (p.renjiePetActive) {
        p.renjiePetActive = null;
        try { this.world?.d?.ui?.push?.(p, 'puppet'); } catch {}
      }
    }
    return pet;
  },

  evolve(p, petRef) {
    const g = this._get(p, petRef);
    if (g.error) return g.error;
    const { species: s, pet } = g;
    if (pet.stage === 'xianjie') return `【${s.evolvedName}】已完成${s.eventOnly ? '化形' : '仙界化形'}。\n`;
    if (s.eventOnly) return `【${s.name}】須由劇情事件化形（${s.tameFrom}），無法以餵養素材化形。\n`;
    const L = Number(this.world?.d?.leveling?.levelOf?.(p) || 1);
    const missing = [];
    if (L < s.evolveLevel) missing.push(`等級需達 L${s.evolveLevel}（目前 L${L}）`);
    if (pet.feedProgress < 100) missing.push(`餵養進度需 100%（目前 ${pet.feedProgress}%）`);
    const mats = [];
    for (const id of s.evolveMaterials) {
      if (pet.materials[id]) continue;
      const it = this._findInvItem(p, id);
      if (it) { it.moveTo?.(null); pet.materials[id] = true; mats.push(resolvePetItemProto(id)?.name || id); }
      else missing.push(`缺少化形素材【${resolvePetItemProto(id)?.name || id}】`);
    }
    if (missing.length) return `【化形未成】${missing.join('；')}。\n`;
    pet.stage = 'xianjie';
    pet.name = s.evolvedName;
    pet.evolutions += 1;
    pet.evolvedAt = this.world?.pulses || 0;
    pet.bond += 10;
    pet.level = Math.max(1, (Number(pet.level) || 1) + 2);
    pet.skills = [...new Set([...(pet.skills || []), ...s.skills])];
    return [
      `{HIY}【仙界化形・${s.name} → ${s.evolvedName}】${mats.length ? `耗用素材：${mats.join('、')}；` : ''}化形完成！{NOR}`,
      `  ${s.evolvedQuote}`,
      `  解鎖專屬大招：${s.skills.join('、')}；可穿戴仙界化形裝備；4 格裝備欄沿用。`,
    ].join('\n') + '\n';
  },

  // 主僕共鳴與靈寵裝備加成（戰鬥傷害用）
  bonus(p) {
    if (!p?.isPlayer || !p.petActive) return null;
    const pet = Object.values(p.pets || {}).find((x) => x.id === p.petActive);
    if (!pet) return null;
    const out = { atkPct: 0.15, hpPct: 0.15, skillPct: 0, resistPct: 0, pierce: 0, sync: 0, skills: pet.skills || [], stage: pet.stage, name: pet.name };
    for (const slot of PET_GEAR_SLOTS) {
      const st = pet.slots?.[slot]?.stats || {};
      for (const k of ['atkPct', 'hpPct', 'skillPct', 'resistPct', 'pierce', 'sync']) if (st[k]) out[k] += Number(st[k]) || 0;
    }
    return out;
  },

  // v135 六極化身：單一主體六魔輔助，須《六極真魔功》L200+、煉屍胚×1、六極真魔令或魔幡。
  condenseLiuji(p) {
    this.ensure(p);
    if (!p?.isPlayer) return { ok: false, text: '只有修士本人能凝聚六極化身。' };
    const s = PET_SPECIES.liuji;
    if (p.pets[s.id]) return { ok: true, pet: p.pets[s.id], text: '【六極化身】已凝聚於靈寵名冊中（pet active 六極化身）。' };
    const gongLv = Math.max(Number(p.skills?.['rj-liuji-zhenmo-gong']) || 0, Number(p.skills?.['liuji-zhenmo-gong']) || 0, Number(p.skills?.['liuji-zhenmo']) || 0);
    if (gongLv < 200) return { ok: false, text: `凝聚六極化身需《六極真魔功》達 L200+（目前 L${gongLv}）。` };
    const inv = p.inv || [];
    const embryo = inv.find((it) => /煉屍胚|鍊屍胚|lianshi-pei/.test(`${it.name || ''} ${it.protoId || ''}`));
    if (!embryo) return { ok: false, text: '缺少高階煉屍載體（銀甲煉屍胚／玄陰煉屍胚／古魔煉屍胚）。' };
    const token = inv.find((it) => /六極真魔令|六極魔幡|liuji-.*(token|ling|fan)/.test(`${it.name || ''} ${it.protoId || ''}`));
    if (!token) return { ok: false, text: '缺少信物（六極真魔令 或 六極魔幡）。' };
    embryo.moveTo?.(null);
    const pet = this._create(p, s);
    pet.skills = [...s.skills];
    pet.level = Math.max(1, Number(this.world?.d?.leveling?.levelOf?.(p) || p.level || 1));
    p.petActive = pet.id;
    let note = '';
    if (p.renjiePetActive) {
      p.renjiePetActive = null;
      note = '原人界出戰靈寵已轉為常駐被動，可 cave guard pet 派駐洞府護法。';
      try { this.world?.d?.ui?.push?.(p, 'puppet'); } catch {}
    }
    return { ok: true, pet, text: `{HIM}【六極化身凝聚成功】{NOR}六魔一體歸於輔助靈寵欄，已自動啟用（消耗${embryo.name}×1，保留${token.name}）。${note}\n` };
  },

  _activeLiuji(p) {
    if (!p?.isPlayer || p.petActive !== 'pet_liuji') return null;
    return p.pets?.pet_liuji || null;
  },

  critBonus(a) {
    const lj = this._activeLiuji(a);
    if (!lj) return 0;
    return lj.stage === 'xianjie' ? 0.18 : 0.12;
  },

  dodgeBonus(t) {
    const lj = this._activeLiuji(t);
    if (!lj) return 0;
    return lj.stage === 'xianjie' ? 0.18 : 0.12;
  },

  enemyHitPenalty(t) {
    const lj = this._activeLiuji(t);
    if (!lj) return 0;
    return lj.stage === 'xianjie' ? 0.18 : 0.12;
  },

  onAttackEffect(a, t, combat = null) {
    const lj = this._activeLiuji(a);
    if (!lj || !t || t.dead) return false;
    const chance = lj.stage === 'xianjie' ? 0.22 : 0.15;
    const rng = this.world?.rng;
    if (rng?.chance ? !rng.chance(chance) : Math.random() >= chance) return false;
    if (!t.debuffs || typeof t.debuffs !== 'object') t.debuffs = {};
    t.debuffs.liujiSeal = { defPenalty: 0.15, rounds: 1, appliedAt: this.world?.pulses || 0 };
    t.busy = Math.max(Number(t.busy) || 0, 1);
    const msg = `{HIM}【四魔禁制】{NOR}六極化身陣紋落向${t.name}，防禦下降 15% 且出手延遲 1 回合！\n`;
    if (combat?.msg && a.room?.()) combat.msg(a.room(), msg.trim(), a, t);
    else a.tell?.(msg);
    return true;
  },

  onCombatTick(p) {
    const lj = this._activeLiuji(p);
    if (!lj || !p || p.dead) return false;
    const pct = lj.stage === 'xianjie' ? 0.08 : 0.05;
    const hpGain = Math.max(1, Math.round((Number(p.maxHp) || 1) * pct));
    const mpMax = Number(p.maxNeili) || Number(p.maxMp) || 0;
    const mpGain = mpMax > 0 ? Math.max(1, Math.round(mpMax * pct)) : 0;
    const beforeHp = Number(p.hp) || 0;
    p.hp = Math.min(Number(p.maxHp) || beforeHp + hpGain, beforeHp + hpGain);
    if (mpGain > 0 && Number.isFinite(p.neili)) p.neili = Math.min(p.maxNeili, (Number(p.neili) || 0) + mpGain);
    let cleansed = false;
    const rng = this.world?.rng;
    if (p.debuffs && Object.keys(p.debuffs).length && (rng?.chance ? rng.chance(0.2) : Math.random() < 0.2)) {
      const firstKey = Object.keys(p.debuffs)[0];
      delete p.debuffs[firstKey];
      cleansed = true;
    }
    p.tell?.(`{HIG}【六魔・賞弱】{NOR}六極化身回復氣血 +${hpGain}${mpGain ? `、內力 +${mpGain}` : ''}${cleansed ? '，並驅散 1 層負面狀態' : ''}！\n`);
    return { hpGain, mpGain, cleansed };
  },

  outgoingMultiplier(a, t, cat) {
    if (!a?.isPlayer) return 1;
    const lj = this._activeLiuji(a);
    if (lj) return lj.stage === 'xianjie' ? 1.28 : 1.18;
    const b = this.bonus(a);
    if (!b) return 1;
    const isSpell = cat === 'spells';
    const base = 1 + (isSpell ? b.skillPct : b.atkPct);
    const ct = Number(this.counterMultiplier(a, t, cat)) || 1;
    return base * (ct > 0 ? ct : 1);
  },

  incomingMultiplier(t, a, opts = {}) {
    if (!t?.isPlayer) return 1;
    const lj = this._activeLiuji(t);
    if (lj) return lj.stage === 'xianjie' ? 0.78 : 0.85;
    const b = this.bonus(t);
    if (!b) return 1;
    return Math.max(0.6, 1 - Math.min(0.45, (Number(b.resistPct) || 0) + Math.min(0.1, Number(b.hpPct) * 0.05)));
  },

  command(p, arg) {
    const raw = String(arg || '').trim();
    const parts = raw ? raw.split(/\s+/) : [];
    const head = (parts[0] || '').toLowerCase();
    const rest = raw.slice(parts[0]?.length || 0).trim();
    if (!raw || /^(status|狀態|状态|list|列表|show|查看|寵物|寵獸|灵宠)$/.test(head)) {
      if (rest && !/^(all|全部)$/.test(rest)) return this.infoText(p, rest);
      return this.statusText(p);
    }
    if (/^(condense|凝聚|煉製|炼制)$/.test(head)) {
      if (/liuji|六極|六极/i.test(rest)) return this.condenseLiuji(p).text;
      return '用法：pet condense liuji（凝聚六極化身）。\n';
    }
    if (/^(active|出戰|出战|summon|召喚|召唤)$/.test(head)) {
      const ref = rest || parts.slice(1).join(' ');
      return this.setActive(p, ref);
    }
    if (/^(rest|休息|收回|收回靈寵)$/.test(head)) return this.rest(p);
    if (/^(tame|收服)$/.test(head)) return this.tame(p, rest);
    if (/^(equip|裝備|装备|穿戴)$/.test(head)) {
      const m = rest.match(/^(.+?)\s+(.+)$/);
      if (!m) return '用法：pet equip <靈寵> <裝備名稱>。\n';
      return this.equip(p, m[1], m[2]);
    }
    if (/^(unequip|卸下|解除裝備)$/.test(head)) {
      const m = rest.match(/^(.+?)\s+(.+)$/);
      if (!m) return '用法：pet unequip <靈寵> <pet_weapon|pet_armor|pet_core|pet_charm>。\n';
      return this.unequip(p, m[1], m[2]);
    }
    if (/^(feed|餵養|喂养|喂)$/.test(head)) {
      const m = rest.match(/^(.+?)\s+(.+)$/);
      if (!m) return '用法：pet feed <靈寵> <素材>。\n';
      return this.feed(p, m[1], m[2]);
    }
    if (/^(evolve|化形|進化|进化)$/.test(head)) return this.evolve(p, rest);
    return this.statusText(p);
  },
};
