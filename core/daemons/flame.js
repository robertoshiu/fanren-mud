import { swallow } from '../optional.js';

export const COLD_FLAMES = Object.freeze([
  { key: 'qianlan', id: 'renjie/qianlan-bingyan', name: '乾藍冰焰', aliases: ['乾藍冰焰', '干蓝冰焰', 'qianlan', 'qianlan-bingyan'], where: '虛天殿拉鼎台／寒驪上人' },
  { key: 'fengli', id: 'renjie/fengli-bingyan', name: '風離冰焰', aliases: ['風離冰焰', '风离冰焰', 'fengli', 'fengli-bingyan'], where: '小極宮白夢馨（L810）' },
  { key: 'heishui', id: 'renjie/heishui-bingyan', name: '黑水冰焰', aliases: ['黑水冰焰', 'heishui', 'heishui-bingyan'], where: '小極宮歐陽長老（L805）' },
  { key: 'xuanyu', id: 'renjie/xuanyu-hanyan', name: '玄玉寒焰', aliases: ['玄玉寒焰', '玄玉冰焰', 'xuanyu', 'xuanyu-hanyan'], where: '虛靈殿龍夫人／萬年玄玉' },
  { key: 'yinsha', id: 'renjie/yinsha-hanyan', name: '陰煞寒焰', aliases: ['陰煞寒焰', '阴煞寒焰', 'yinsha', 'yinsha-hanyan'], where: '散修大能摩鳩（L820）' },
]);

export const FIVE_ROOTS = Object.freeze([
  { key: 'jin', name: '金', pill: 'renjie/jinjiaowang-dan', pillName: '金蛟王妖丹', effect: '金系飛劍傷害 +10%' },
  { key: 'mu', name: '木', pill: 'renjie/qingmu-heart', pillName: '萬年青木精魂', effect: '氣血回復與靈藥催熟 +10%' },
  { key: 'shui', name: '水', pill: 'renjie/xuanbing-bead', pillName: '玄冰寒髓珠', effect: '極寒／水系抗性 +12%' },
  { key: 'huo', name: '火', pill: 'renjie/huojiao-dan', pillName: '九級火蛟妖丹', effect: '火焰法術與噬靈天火親和 +12%' },
  { key: 'tu', name: '土', pill: 'renjie/xuanhuang-milk', pillName: '玄黃地心乳', effect: '肉身防禦與重力抗性 +12%' },
]);

export const FIVE_MOUNTAINS = Object.freeze([
  { id: 'yuanci-jishan', name: '元磁極山', aliases: ['元磁極山', '元磁极山', 'yuanci-jishan', '元磁神山'], materials: ['renjie/yuanci-shenshan', 'renjie/yuanci-tu', 'renjie/yinke-wen'], desc: '五行磁力場：五行法術減傷 +30%、阻斷雷電、克制影族與五行法寶。' },
  { id: 'taiyi-jishan', name: '太乙青光極山', aliases: ['太乙青光極山', '太乙青山', 'taiyi-jishan'], materials: ['renjie/taiyi-qingguang'], desc: '太乙青光禁制：定身破甲，與元磁神光相剋。' },
  { id: 'beiji-jishan', name: '北極元光極山', aliases: ['北極元光極山', '北極元山', 'beiji-jishan'], materials: ['renjie/beiji-yuanjing'], desc: '北極元光：無視 35% 法術防禦，專破魔界護盾。' },
  { id: 'haoyin-jishan', name: '昊陰寒魄極山', aliases: ['昊陰寒魄極山', '昊陰寒魄山', 'haoyin-jishan'], materials: ['renjie/haoyin-zhishi'], desc: '萬丈奇寒白氣：凍結敵方施法速度與神識（需白果兒冰髓寒魄體感應昊陰之石）。' },
  { id: 'yinyang-jishan', name: '陰陽大五行極山', aliases: ['陰陽大五行極山', '陰陽大五行山', 'yinyang-jishan'], materials: ['renjie/ciguang-shou-mohe', 'renjie/yinyang-dawuxing-zhenguang'], desc: '陰陽大五行真光：五色刺芒震懾視線，全抗 +25%。' },
]);

export const FIRE_STAGES = Object.freeze([
  { stage: 1, key: 'qianlan', name: '乾藍冰焰', desc: '至陰至寒，凍結敵方靈力回復。' },
  { stage: 2, key: 'puluo', name: '紫羅極火', desc: '乾藍＋六翼霜蚣寒氣融合；收服太陰真火的關鍵牽制。' },
  { stage: 3, key: 'taiyin', name: '太陰真火', desc: '太陰凍魂降低敵方全攻 20%；吸收萬年玄玉寒氣更可大進。' },
  { stage: 4, key: 'taiyang', name: '太陽精火', desc: '至陽真靈之火；太陰＋紫羅＋五色寒焰三路合圍方能收服。' },
  { stage: 5, key: 'shiling', name: '噬靈天火', desc: '三火合一吞噬靈族噬炎，化形五色火鳥自主協戰，吞噬法寶靈力與魔氣。' },
]);

function shortKey(id) {
  const s = String(id || '').trim();
  return s.includes('/') ? s.split('/').pop() : s;
}

function resolveCold(ref) {
  const raw = String(ref || '').trim();
  const low = raw.toLowerCase();
  return COLD_FLAMES.find((f) => f.key === low || f.name === raw || f.aliases.some((a) => a.toLowerCase() === low)) || null;
}

function resolveMountain(ref) {
  const raw = String(ref || '').trim();
  const low = raw.toLowerCase();
  return FIVE_MOUNTAINS.find((m) => m.id === low || m.name === raw || m.aliases.some((a) => a.toLowerCase() === low)) || null;
}

function resolveRootPill(ref) {
  const raw = String(ref || '').trim();
  const sk = shortKey(raw);
  return FIVE_ROOTS.find((r) => shortKey(r.pill) === sk || r.pill === raw || r.pillName === raw || r.name === raw || r.key === raw.toLowerCase()) || null;
}

// 五子同心魔的祭煉道具：原本沒有任何取得途徑，隨五子同心魔由同一首領掉落。
const WUZI_RELICS = Object.freeze(['w-lingjie-mojie/wuzi-mohe', 'w-lingjie-mojie/wuzi-mofan', 'w-fanren-human/wuzi-tongxinmo-manual']);

export default {
  init(world) { this.world = world; },

  installWuziRelics() {
    const w = this.world;
    for (const npc of w.protos.values()) {
      if (npc.kind !== 'npc' || !(npc.drops || []).some((d) => w.resolveId(npc.zone, d.item) === 'renjie/wuzi-tongxin-mo')) continue;
      const have = new Set(npc.drops.map((d) => w.resolveId(npc.zone, d.item)));
      npc.drops = [...npc.drops, ...WUZI_RELICS.filter((id) => w.protos.has(id) && !have.has(id)).map((item) => ({ item, chance: 0.6 }))];
    }
  },

  // 物品的實際取得途徑（依目前世界的掉落與貨架），導引用。
  sourcesOf(itemId, limit = 3) {
    const w = this.world;
    const roomOf = new Map();
    for (const r of w.rooms.values()) for (const s of r.spawns || []) if (!roomOf.has(s.id)) roomOf.set(s.id, r.name);
    const drops = [];
    const shops = [];
    for (const n of w.protos.values()) {
      if (n.kind !== 'npc' || !roomOf.has(n.id)) continue;
      if ((n.drops || []).some((d) => w.resolveId(n.zone, d.item) === itemId)) drops.push(`擊敗 ${n.name}（L${n.level}・${roomOf.get(n.id)}）`);
      if ((n.shop?.sells || []).some((x) => w.resolveId(n.zone, typeof x === 'string' ? x : x.item) === itemId)) shops.push(`向 ${n.name} 購買（${roomOf.get(n.id)}）`);
    }
    return [...drops, ...shops].slice(0, limit).join('；') || '目前沒有固定來源';
  },

  itemLabel(id) {
    return this.world.protos.get(id)?.name || shortKey(id);
  },

  wuziGuide(p) {
    this.ensure(p);
    const F = this.world.d.fanren;
    const owned = this._has(p, 'renjie/wuzi-tongxin-mo');
    const deployed = !!F?.wuziDeployed?.(p);
    const ctrl = F?.wuziControl?.(p) || {};
    const have = p.coldFlames.length;
    const mark = (ok) => (ok ? '{HIG}✔{NOR}' : '○');
    const lines = [
      '{HIM}══════ 五子同心魔・五色寒焰魔陣 進階指引 ══════{NOR}',
      `${mark(owned || deployed)} ① 讓五子同心魔就位：部署中或持有魔寶其一即可`,
      `     部署：deploy <1-5> 五子同心魔（佔 1 槽，戰鬥中自行出擊）${deployed ? '——已部署' : ''}`,
      `     魔寶：${owned ? '已持有' : this.sourcesOf('renjie/wuzi-tongxin-mo')}`,
      `${mark(have >= 5 || p.wuziUpgraded)} ② 收集五色寒焰（${have}/5）：拿到火種後逐一輸入 flame absorb <寒焰名>`,
    ];
    for (const f of COLD_FLAMES) {
      const done = p.coldFlames.includes(f.key);
      const held = !done && this._has(p, f.id);
      lines.push(`     ${mark(done)} ${f.name}${done ? '（已收）' : held ? `——背包裡有火種，輸入 flame absorb ${f.name}` : `——${this.sourcesOf(f.id)}`}`);
    }
    lines.push(
      `${mark(p.wuziUpgraded)} ③ 升級：refine puppet wuzi wuse-hanyan${p.wuziUpgraded ? '（已完成進階：五色寒焰・五子同心魔）' : ''}`,
      '④ 升級後效果：傷害 +50%；命中魔道或 L986 以下的對手時觸發「五色寒焰」震撼失神 2 回合。',
      `${mark(p.wuziColdNourished)} ⑤ 蠻荒天地奇寒滋養：flame absorb 蠻荒天地奇寒${p.wuziColdNourished ? '（已完成：五色冰焰・五子同心魔，傷害 +90%）' : `——${this.sourcesOf('w-lingjie-canon/manhuang-qihan')}`}`,
      `${mark(p.wuziFabaoRefined)} ⑥ 煉化五色冰焰法寶：refine fabao 五色冰焰${p.wuziFabaoRefined ? '（已完成：可 fabao equip 五色冰焰 祭入輪盤）' : '（須先完成 ③ 與 ⑤）'}`,
      `選用祭煉（持有即生效）：五子魔匣 +8%${ctrl.mohe ? '✔' : ''}、五子魔幡 +5%${ctrl.mofan ? '✔' : ''}、煉魔圖譜 +5%${ctrl.tome ? '✔' : ''}——${this.sourcesOf('w-lingjie-mojie/wuzi-mohe')}`,
    );
    const next = p.wuziFabaoRefined ? '已完成五色冰焰法寶煉化（fabao equip 五色冰焰）。'
      : p.wuziColdNourished ? 'refine fabao 五色冰焰'
      : p.wuziUpgraded ? (this._has(p, 'w-lingjie-canon/manhuang-qihan') ? 'flame absorb 蠻荒天地奇寒' : `取得蠻荒天地奇寒：${this.sourcesOf('w-lingjie-canon/manhuang-qihan', 1)}`)
      : !(owned || deployed) ? '先 deploy 五子同心魔，或取得魔寶。'
      : have < 5 ? (() => { const f = COLD_FLAMES.find((x) => !p.coldFlames.includes(x.key)); return this._has(p, f.id) ? `flame absorb ${f.name}` : `取得${f.name}火種：${this.sourcesOf(f.id, 1)}`; })()
      : 'refine puppet wuzi wuse-hanyan';
    lines.push(`{HIY}下一步：${next}{NOR}`);
    return `${lines.join('\n')}\n`;
  },

  wuziDisplayName(p) {
    if (!p) return '五子同心魔';
    if (p.wuziColdNourished) return '五色冰焰・五子同心魔';
    if (p.wuziUpgraded) return '五色寒焰・五子同心魔';
    return '五子同心魔';
  },

  syncWuziDisplay(p) {
    if (!p?.isPlayer) return;
    const name = this.wuziDisplayName(p);
    const slots = p.fanren?.slots;
    if (Array.isArray(slots)) {
      for (const s of slots) {
        if (s && s.unit === 'wuzi-tongxinmo') s.name = name;
      }
    }
    const caves = p.cave?.list || p.fanren?.caves?.list;
    if (Array.isArray(caves)) {
      for (const c of caves) {
        for (const g of c?.guards || []) {
          if (g && g.kind === 'puppet' && (g.unit === 'wuzi-tongxinmo' || g.id === 'wuzi-tongxinmo')) g.name = name;
        }
      }
    }
    try { this.world?.d?.fanren?.syncPuppetEntities?.(p); } catch (err) { swallow('flame.syncWuziDisplay.puppet', err); }
    try { if (this.world?.d?.cave?.ensureData?.(p)?.list?.length) this.world.d.cave.syncPlayerGuards(p); } catch (err) { swallow('flame.syncWuziDisplay.cave', err); }
    try { this.world?.d?.ui?.push?.(p, 'puppet'); } catch (err) { swallow('flame.syncWuziDisplay.uiPuppet', err); }
    try { this.world?.d?.ui?.push?.(p, 'fabao'); } catch (err) { swallow('flame.syncWuziDisplay.uiFabao', err); }
    try { this.world?.d?.login?.sendRoom?.(p); } catch (err) { swallow('flame.syncWuziDisplay.room', err); }
  },

  ensure(p) {
    if (!p || !p.isPlayer) return null;
    if (!Array.isArray(p.coldFlames)) p.coldFlames = [];
    if (typeof p.wuziUpgraded !== 'boolean') p.wuziUpgraded = false;
    if (typeof p.wuziColdNourished !== 'boolean') p.wuziColdNourished = false;
    if (typeof p.wuziFabaoRefined !== 'boolean') p.wuziFabaoRefined = false;
    if (!Array.isArray(p.fiveMountains)) p.fiveMountains = [];
    if (typeof p.yuanheWujishan !== 'boolean') p.yuanheWujishan = false;
    if (!p.fiveRoots || typeof p.fiveRoots !== 'object' || Array.isArray(p.fiveRoots)) p.fiveRoots = { jin: false, mu: false, shui: false, huo: false, tu: false };
    for (const r of FIVE_ROOTS) if (typeof p.fiveRoots[r.key] !== 'boolean') p.fiveRoots[r.key] = false;
    if (!p.flames || typeof p.flames !== 'object' || Array.isArray(p.flames)) {
      p.flames = { stage: 0, has: { qianlan: false, puluo: false, taiyin: false, taiyang: false, shiling: false }, taiyinBoosted: false, infuse: null };
    }
    const fl = p.flames;
    if (!fl.has || typeof fl.has !== 'object') fl.has = {};
    for (const k of ['qianlan', 'puluo', 'taiyin', 'taiyang', 'shiling']) if (typeof fl.has[k] !== 'boolean') fl.has[k] = false;
    fl.stage = Math.max(0, Math.min(5, Math.floor(Number(fl.stage) || 0)));
    fl.taiyinBoosted = !!fl.taiyinBoosted;
    if (p.coldFlames.includes('qianlan') && fl.stage === 0) { fl.has.qianlan = true; fl.stage = 1; }
    return p;
  },

  _has(p, key) {
    const F = this.world?.d?.fanren;
    return !!(F?.findItemInInv?.(p, key) || F?.findItemInInv?.(p, shortKey(key)));
  },

  _consume(p, key, n = 1) {
    const F = this.world?.d?.fanren;
    const before = F?.countItem?.(p, key) ?? 0;
    const used = F?.consumeItem?.(p, key, n) ?? 0;
    return before >= n && used >= n;
  },

  hasCold(p, key) {
    this.ensure(p);
    return p.coldFlames.includes(key);
  },

  collectCold(p, ref) {
    this.ensure(p);
    const flame = resolveCold(ref);
    if (!flame) return { ok: false, error: `沒有「${ref}」這種寒焰；五色寒焰：${COLD_FLAMES.map((f) => f.name).join('、')}。` };
    if (p.coldFlames.includes(flame.key)) return { ok: true, already: true, text: `【${flame.name}】已在五色寒焰收集冊中（${p.coldFlames.length}/5）。` };
    if (!this._has(p, flame.id)) return { ok: false, error: `你身上沒有【${flame.name}】火種（${flame.id}）；來源：${flame.where}。` };
    const used = this._consume(p, flame.id, 1);
    if (!used) return { ok: false, error: `煉化【${flame.name}】火種失敗（火種不足）。` };
    p.coldFlames.push(flame.key);
    // 火種煉掉了，乾藍冰焰仍可祭入法寶輪盤。
    if (flame.key === 'qianlan') this.world.d.fanren?.unlockTreasure?.(p, '乾藍冰焰');
    const fl = p.flames;
    if (flame.key === 'qianlan') { fl.has.qianlan = true; if (fl.stage < 1) fl.stage = 1; }
    return { ok: true, key: flame.key, count: p.coldFlames.length, text: `已收取【${flame.name}】火種入五色寒焰收集冊（${p.coldFlames.length}/5）。${p.coldFlames.length >= 5 ? '五焰齊備！可 refine puppet wuzi wuse-hanyan 升級五子同心魔。' : '（完整步驟：guide wuzi）'}` };
  },

  hasShuangwugong(p) {
    this.ensure(p);
    this.world?.d?.renjie?.ensurePets?.(p);
    return !!(p.pets?.pet_shuangwugong || p.renjiePets?.['liuyi-shuangwugong'] || (p.fanren?.pets?.active || '').includes('六翼霜蚣'));
  },

  _stageOf(p) {
    const fl = this.ensure(p).flames;
    if (fl.has.shiling) return 5;
    if (fl.has.taiyang) return 4;
    if (fl.has.taiyin) return 3;
    if (fl.has.puluo) return 2;
    if (fl.has.qianlan) return 1;
    return 0;
  },

  _syncStage(p) {
    this.ensure(p);
    return this._stageOf(p);
  },

  absorbFire(p, which) {
    this.ensure(p);
    const raw = String(which || '').trim();
    if (/^(taiyin|太陰真火|太阴真火|太陰|太阴)$/i.test(raw)) {
      if (p.flames.has.taiyin) return { ok: true, already: true, text: '太陰真火已在火焰體系中（第 3 階）。' };
      if (!p.flames.has.puluo) return { ok: false, error: '須先以【紫羅極火】牽制，方能收服太陰真火（先 flame fuse qianlan shuangwugong）。' };
      if (!this._has(p, 'renjie/taiyin-zhenhuo')) return { ok: false, error: '你身上沒有【太陰真火】火種（崑吾山火鳥／靈體）；可用 flame absorb taiyin 收取。' };
      this._consume(p, 'renjie/taiyin-zhenhuo', 1);
      p.flames.has.taiyin = true;
      p.flames.stage = 3;
      return { ok: true, stage: 3, text: '已收服【太陰真火】（第 3 階）！附帶「太陰凍魂」降低敵方全攻 20%；可吸收小極宮萬年玄玉寒氣壯大。' };
    }
    if (/^(taiyang|太陽精火|太阳精火|太陽|太阳)$/i.test(raw)) {
      if (p.flames.has.taiyang) return { ok: true, already: true, text: '太陽精火已在火焰體系中（第 4 階）。' };
      if (!p.flames.has.puluo || !p.flames.has.taiyin) return { ok: false, error: '須同時具備【太陰真火】與【紫羅極火】，方能合圍收服太陽精火。' };
      if (!p.wuziUpgraded) return { ok: false, error: '收服太陽精火須以【五色寒焰・五子同心魔】合圍（先 refine puppet wuzi wuse-hanyan）。' };
      if (!this._has(p, 'renjie/taiyang-jinghuo')) return { ok: false, error: '你身上沒有【太陽精火】火種；須於大晉／靈界極陽古地取得。' };
      this._consume(p, 'renjie/taiyang-jinghuo', 1);
      p.flames.has.taiyang = true;
      p.flames.stage = 4;
      return { ok: true, stage: 4, text: '已收服【太陽精火】（第 4 階）！至陽真靈之火可焚毀魔氣領域；再吞噬靈族噬炎即可蛻變噬靈天火。' };
    }
    if (/^(wannian-xuanyu|萬年玄玉|万年玄玉|玄玉寒氣|玄玉寒气)$/i.test(raw)) {
      if (p.flames.taiyinBoosted) return { ok: true, already: true, text: '太陰真火已吸納萬年玄玉寒氣。' };
      if (!p.flames.has.taiyin) return { ok: false, error: '須先收服太陰真火，方能吸收萬年玄玉寒氣壯大。' };
      if (!this._has(p, 'renjie/wannian-xuanyu')) return { ok: false, error: '你身上沒有【萬年玄玉】；可於小極宮虛靈殿取得。' };
      this._consume(p, 'renjie/wannian-xuanyu', 1);
      p.flames.taiyinBoosted = true;
      return { ok: true, boosted: true, text: '太陰真火已吸收小極宮萬年玄玉寒氣，威力大進。' };
    }
    if (/^(manhuang-qihan|蠻荒天地奇寒|蛮荒天地奇寒|天地奇寒|蠻荒奇寒|蛮荒奇寒|蠻荒玄冰奇寒|奇寒)$/i.test(raw)) {
      if (p.wuziColdNourished) return { ok: true, already: true, text: '蠻荒天地奇寒已融入五色寒焰，【五色冰焰・五子同心魔】威能已暴漲。' };
      if (!p.wuziUpgraded) return { ok: false, error: '須先集齊五色寒焰並升級為【五色寒焰・五子同心魔】（refine puppet wuzi wuse-hanyan），方能融入蠻荒天地奇寒。' };
      if (!this._has(p, 'w-lingjie-canon/manhuang-qihan')) return { ok: false, error: '你身上沒有【蠻荒天地奇寒】；可深入靈界蠻荒「蠻荒天地奇寒淵」擊敗蠻荒玄冰奇靈奪取。' };
      this._consume(p, 'w-lingjie-canon/manhuang-qihan', 1);
      p.wuziColdNourished = true;
      this.syncWuziDisplay(p);
      return { ok: true, nourished: true, text: '你引動【蠻荒天地奇寒】融入五色寒焰，極寒威能再度暴漲！寄宿其中的五子魔亦獲奇寒滋養，顯示名稱進階為【五色冰焰・五子同心魔】（傷害 +90%）。現在可輸入 refine fabao 五色冰焰 將其煉化為法寶！' };
    }
    if (resolveCold(raw)) return this.collectCold(p, raw);
    return { ok: false, error: `不認識的火焰「${raw}」；可吸收：${COLD_FLAMES.map((f) => f.name).join('、')}、太陰真火、太陽精火、萬年玄玉、蠻荒天地奇寒。` };
  },

  fuse(p, arg = '') {
    this.ensure(p);
    const raw = String(arg || '').trim();
    const low = raw.toLowerCase();
    if (!raw || /^(shiling|噬靈天火|噬灵天火|三火合一|all)$/i.test(raw)) {
      if (p.flames.has.shiling) return { ok: true, already: true, text: '噬靈天火（第 5 階）已成形，可 flame infuse <兵器> 附魔。' };
      if (!(p.flames.has.puluo && p.flames.has.taiyin && p.flames.has.taiyang)) {
        return { ok: false, error: '三火合一尚缺火焰：須集齊紫羅極火、太陰真火與太陽精火。' };
      }
      if (!this._has(p, 'renjie/lingzu-shiyan')) return { ok: false, error: '尚缺【靈族噬炎】火種，無法完成三火合一蛻變噬靈天火。' };
      this._consume(p, 'renjie/lingzu-shiyan', 1);
      p.flames.has.shiling = true;
      p.flames.stage = 5;
      return { ok: true, stage: 5, text: '【噬靈天火】誕生（第 5 階）！太陰火鳥吞噬紫羅極火、太陽精火與靈族噬炎，化形五色火鳥自主協戰；可吞噬敵方法寶靈力與魔氣。' };
    }
    if (/^(qianlan|乾藍|干蓝|qianlan-bingyan|shuangwugong|六翼霜蚣|紫羅極火|紫罗极火|puluo)$/i.test(raw) || (raw.includes('乾藍') || raw.includes('qianlan'))) {
      if (p.flames.has.puluo) return { ok: true, already: true, text: '紫羅極火已在火焰體系中（第 2 階）。' };
      if (!p.coldFlames.includes('qianlan')) return { ok: false, error: '尚未收取【乾藍冰焰】本源火種（flame absorb qianlan）。' };
      if (!this.hasShuangwugong(p)) return { ok: false, error: '缺少【六翼霜蚣】：須先收服六翼霜蚣，以其寒氣與乾藍冰焰融合。' };
      p.flames.has.puluo = true;
      p.flames.stage = 2;
      return { ok: true, stage: 2, text: '已將【乾藍冰焰】與六翼霜蚣寒氣融合，煉成【紫羅極火】（第 2 階）！威力遠勝乾藍，可牽制收服太陰真火。' };
    }
    return { ok: false, error: '用法：flame fuse qianlan shuangwugong（乾藍＋六翼霜蚣→紫羅極火）｜flame fuse（三火合一→噬靈天火）。' };
  },

  wuziMult(p) {
    this.ensure(p);
    if (p.wuziColdNourished) return 1.9;
    return p.wuziUpgraded ? 1.5 : 1;
  },

  refineWuzi(p) {
    this.ensure(p);
    if (p.wuziUpgraded) {
      this.syncWuziDisplay(p);
      return { ok: true, already: true, text: `五子同心魔已升級為【${this.wuziDisplayName(p)}】。` };
    }
    if (p.coldFlames.length < 5) return { ok: false, error: `五色寒焰尚未集齊（${p.coldFlames.length}/5）：尚缺${COLD_FLAMES.filter((f) => !p.coldFlames.includes(f.key)).map((f) => f.name).join('、')}。` };
    const F = this.world?.d?.fanren;
    const hasWuzi = this._has(p, 'renjie/wuzi-tongxin-mo') || !!F?.wuziDeployed?.(p);
    if (!hasWuzi) return { ok: false, error: '須持有或已 deploy【五子同心魔】（renjie/wuzi-tongxin-mo；大晉陰羅宗乾老魔）。' };
    p.wuziUpgraded = true;
    this.syncWuziDisplay(p);
    return { ok: true, text: '已將五色寒焰分別祭入五子同心魔：升級為【五色寒焰・五子同心魔】！五子同心魔傷害 +50%，命中魔道或 L986 以下對手時觸發「五色寒焰」震撼失神 2 回合。' };
  },

  refineWuziFabao(p) {
    this.ensure(p);
    const F = this.world?.d?.fanren;
    if (p.wuziFabaoRefined) {
      F?.unlockTreasure?.(p, '五色冰焰');
      this.syncWuziDisplay(p);
      return { ok: true, already: true, text: '【五色冰焰】法寶早已煉化成型，可用 fabao equip 五色冰焰 祭入六格法寶輪盤。' };
    }
    if (!p.wuziUpgraded) return { ok: false, error: '須先集齊五色寒焰並升級【五色寒焰・五子同心魔】（refine puppet wuzi wuse-hanyan）。' };
    if (!p.wuziColdNourished) return { ok: false, error: '須先於靈界蠻荒取得【蠻荒天地奇寒】並輸入 flame absorb 蠻荒天地奇寒 融入五色寒焰滋養五子魔，方可煉化【五色冰焰】法寶！' };
    const hasWuzi = this._has(p, 'renjie/wuzi-tongxin-mo') || !!F?.wuziDeployed?.(p) || !!this.world?.d?.cave?.findGuardAssignment?.(p, 'puppet', 'wuzi-tongxinmo');
    if (!hasWuzi) return { ok: false, error: '須持有或已 deploy【五子同心魔】（或其進階形態）方可煉化五色冰焰法寶。' };
    p.wuziFabaoRefined = true;
    if (!this._has(p, 'w-lingjie-canon/wuse-bingyan-fabao') && this.world?.protos?.has('w-lingjie-canon/wuse-bingyan-fabao')) {
      const it = this.world.clone('w-lingjie-canon/wuse-bingyan-fabao');
      it.moveTo(p);
    }
    F?.unlockTreasure?.(p, '五色冰焰');
    this.syncWuziDisplay(p);
    return { ok: true, text: '五子魔與蠻荒天地奇寒徹底交融，成功煉化出魔焰法寶【五色冰焰】！已納入法寶候選，輸入 fabao equip 五色冰焰 即可祭入六格法寶輪盤。' };
  },

  forgeMountain(p, ref) {
    this.ensure(p);
    const m = resolveMountain(ref);
    if (!m) return { ok: false, error: `不認識的極山「${ref}」；可煉：${FIVE_MOUNTAINS.map((x) => x.name).join('、')}。` };
    if (p.fiveMountains.includes(m.id)) return { ok: true, already: true, text: `【${m.name}】已煉成。` };
    const lacks = m.materials.filter((mat) => !this._has(p, mat));
    if (lacks.length) {
      const names = lacks.map((k) => {
        const it = this.world?.protos?.get?.(k);
        return it?.name || shortKey(k);
      });
      return { ok: false, error: `煉製【${m.name}】尚缺材料：${names.join('、')}。` };
    }
    for (const mat of m.materials) this._consume(p, mat, 1);
    // 元磁神山煉成極山後仍可祭入法寶輪盤。
    if (m.id === 'yuanci-jishan') this.world.d.fanren?.unlockTreasure?.(p, '元磁神山');
    p.fiveMountains.push(m.id);
    return { ok: true, id: m.id, count: p.fiveMountains.length, text: `已煉成【${m.name}】（${p.fiveMountains.length}/5）：${m.desc}` };
  },

  mergeYuanhe(p) {
    this.ensure(p);
    if (p.yuanheWujishan) return { ok: true, already: true, text: '元合五極山已合一煉成（後天玄天之寶）。' };
    if (p.fiveMountains.length < 5) {
      const missing = FIVE_MOUNTAINS.filter((m) => !p.fiveMountains.includes(m.id)).map((m) => m.name);
      return { ok: false, error: `元合五極山合一尚缺 ${missing.length} 座極山：${missing.join('、')}。` };
    }
    const L = Number(this.world?.d?.leveling?.levelOf?.(p) ?? p.level ?? 1);
    if (L < 1550) return { ok: false, error: `五山合一須合體後期（L1550+），目前 L${L}。` };
    if (!this._has(p, 'renjie/xuantian-lianqishu')) return { ok: false, error: '尚缺《玄天煉器術》（魔金山脈金闕玉書外頁；renjie/xuantian-lianqishu）。' };
    p.yuanheWujishan = true;
    return { ok: true, text: '五山合一！後天玄天之寶【元合五極山】成型：【五極鎮天域】壓制敵方遁速與閃避 -40%、五行神通傷害 -35%；渡大乘天劫／魔劫／飛昇仙雷時自動削弱雷劫總威能 35%。' };
  },

  consume(p, ref = '') {
    this.ensure(p);
    const raw = String(ref || '').trim();
    if (!raw || /^(check|檢查|检查|status|狀態|状态|roots|靈根|灵根)$/i.test(raw)) return this.rootsText(p);
    const r = resolveRootPill(raw);
    if (!r) return `不認識的補根奇物「${raw}」；五行補靈根：${FIVE_ROOTS.map((x) => `${x.pillName}（${x.name}）`).join('、')}。\n`;
    if (p.fiveRoots[r.key]) return `【${r.name}靈根】已補全，無須重複服用${r.pillName}。\n`;
    if (!this._has(p, r.pill)) return `你身上沒有【${r.pillName}】；無法補全${r.name}靈根。\n${this.rootsText(p)}`;
    const used = this._consume(p, r.pill, 1);
    if (!used) return `服用【${r.pillName}】失敗（奇物不足）。\n`;
    p.fiveRoots[r.key] = true;
    const left = FIVE_ROOTS.filter((x) => !p.fiveRoots[x.key]).map((x) => x.name);
    return `已服用【${r.pillName}】，補全${r.name}靈根！${r.effect}。${left.length ? `尚缺：${left.join('、')}靈根。` : '五行靈根已全！（金、木、水、火、土俱全，可修元磁神光。）'}\n`;
  },

  rootsText(p) {
    this.ensure(p);
    const lines = ['══════ 五行補靈根檢核 ══════'];
    for (const r of FIVE_ROOTS) {
      lines.push(`  ${p.fiveRoots[r.key] ? '✔' : '○'} ${r.name}靈根：${p.fiveRoots[r.key] ? `已補全（${r.effect}）` : `缺——服用【${r.pillName}】（${r.pill}，consume ${shortKey(r.pill)}）`}`);
    }
    const missing = FIVE_ROOTS.filter((r) => !p.fiveRoots[r.key]).length;
    lines.push(`  狀態：${missing ? `尚缺 ${missing} 行靈根；五行俱全即可參悟元磁神光（完整步驟：guide yuanci）。` : '五行俱全！可輸入 lingjie yuanci learn 參悟元磁神光。'}`);
    return lines.join('\n') + '\n';
  },

  stageOf(p) {
    this.ensure(p);
    return this._stageOf(p);
  },

  flameText(p) {
    this.ensure(p);
    const fl = p.flames;
    const stage = this._stageOf(p);
    const wName = this.wuziDisplayName(p);
    const lines = [
      '══════ 火焰體系・五色寒焰／噬靈天火 ══════',
      `  五色寒焰（${p.coldFlames.length}/5）：${COLD_FLAMES.map((f) => `${p.coldFlames.includes(f.key) ? '✔' : '○'}${f.name}`).join('、')}`,
      `  五子同心魔：${p.wuziColdNourished ? `✔ ${wName}（蠻荒奇寒滋養，傷害 +90%）` : p.wuziUpgraded ? `✔ ${wName}（傷害 +50%，五色寒焰震撼）` : '○ 尚未升級（完整步驟：guide wuzi）'}`,
      `  五色冰焰法寶：${p.wuziFabaoRefined ? '✔ 已煉化（fabao equip 五色冰焰）' : p.wuziColdNourished ? '○ 可煉化（refine fabao 五色冰焰）' : '○ 須先融入蠻荒天地奇寒'}`,
      `  大火焰五階（目前第 ${stage} 階）：${FIRE_STAGES.map((f) => `${fl.has[f.key] ? '✔' : '○'}${f.name}`).join(' → ')}`,
      `  太陰真火吸納萬年玄玉：${fl.taiyinBoosted ? '✔ 已壯大' : '○ 未吸收'}｜附魔：${fl.infuse ? `${fl.infuse.weapon}（第 ${fl.infuse.stage} 階）` : '未附魔'}`,
      `  五行靈根：${FIVE_ROOTS.map((r) => `${p.fiveRoots[r.key] ? '✔' : '○'}${r.name}`).join(' ')}｜${p.fiveRoots.jin && p.fiveRoots.mu && p.fiveRoots.shui && p.fiveRoots.huo && p.fiveRoots.tu ? '五行俱全' : '尚有缺口（consume <補根奇物>）'}`,
      `  元合五極山（${p.fiveMountains.length}/5）：${p.fiveMountains.map((id) => FIVE_MOUNTAINS.find((m) => m.id === id)?.name || id).join('、') || '（尚未煉製）'}${p.yuanheWujishan ? '｜★已合一（渡劫削雷 35%、五行減傷 30%）' : ''}`,
      '  指令：flame｜flame absorb <寒焰／火焰素材／蠻荒天地奇寒>｜flame fuse qianlan shuangwugong｜flame fuse｜flame infuse <兵器>｜consume <補根奇物>｜refine puppet wuzi wuse-hanyan｜refine fabao <五色冰焰｜極山｜yuanhe-wujishan>。',
    ];
    return lines.join('\n') + '\n';
  },

  infuse(p, weapon = '') {
    this.ensure(p);
    const stage = this._stageOf(p);
    if (stage < 1) return '尚未收取任何火焰（先 flame absorb qianlan）。\n';
    const name = String(weapon || '').trim() || '青竹蜂雲劍';
    p.flames.infuse = { weapon: name, stage, at: Date.now() };
    return `已將第 ${stage} 階火焰附魔於【${name}】${stage >= 5 ? '（噬靈天火：吞噬敵方法寶靈力與魔氣）' : ''}。\n`;
  },

  command(p, arg = '') {
    this.ensure(p);
    const raw = String(arg || '').trim();
    if (!raw || /^(status|狀態|状态|show|查看)$/i.test(raw)) return this.flameText(p);
    const parts = raw.split(/\s+/);
    const head = parts[0].toLowerCase();
    const rest = parts.slice(1).join(' ').trim();
    if (/^(absorb|吸收|收取|吞|收)$/i.test(head)) {
      const r = this.absorbFire(p, rest);
      return (r.ok ? r.text : r.error) + '\n';
    }
    if (/^(fuse|融合|合一|吞火)$/i.test(head)) {
      const r = this.fuse(p, rest);
      return (r.ok ? r.text : r.error) + '\n';
    }
    if (/^(infuse|附魔|灌入)$/i.test(head)) return this.infuse(p, rest);
    return `用法：flame｜flame absorb <寒焰／太陰真火／太陽精火／萬年玄玉／蠻荒天地奇寒>｜flame fuse qianlan shuangwugong｜flame fuse｜flame infuse <兵器>。\n`;
  },

  refine(p, arg = '') {
    const raw = String(arg || '').trim();
    if (/^(puppet|傀儡)\b/i.test(raw)) {
      const rest = raw.replace(/^(puppet|傀儡)\s*/i, '');
      if (/wuzi/i.test(rest) && /(fabao|法寶|法宝)/i.test(rest)) {
        const r = this.refineWuziFabao(p);
        return r.ok ? r.text + '\n' : r.error + '\n';
      }
      if (/wuzi/i.test(rest) && /(wuse-hanyan|wuse-bingyan|wuse|五色寒焰|五色冰焰|五色寒焰魔陣|五色)/i.test(rest)) {
        const r = this.refineWuzi(p);
        return r.ok ? r.text + '\n' : r.error + '\n';
      }
      return '用法：refine puppet wuzi wuse-hanyan（升級五色寒焰・五子同心魔）｜refine puppet wuzi fabao（融入奇寒後煉化五色冰焰法寶）。\n';
    }
    if (/^(fabao|法寶|法宝)\b/i.test(raw)) {
      const rest = raw.replace(/^(fabao|法寶|法宝)\s*/i, '').trim();
      if (!rest) return this.mountainText(p);
      if (/^(wuse-bingyan|wuse-bingyan-fabao|五色冰焰|五色冰焰法寶|五色冰焰法宝)$/i.test(rest)) {
        const r = this.refineWuziFabao(p);
        return r.ok ? r.text + '\n' : r.error + '\n';
      }
      if (/^(yuanhe-wujishan|元合五極山|元合五极山|yuanhe|五山合一)$/i.test(rest)) {
        const r = this.mergeYuanhe(p);
        return r.ok ? r.text + '\n' : r.error + '\n';
      }
      const r = this.forgeMountain(p, rest);
      return r.ok ? r.text + '\n' : r.error + '\n';
    }
    return null;
  },

  mountainText(p) {
    this.ensure(p);
    const lines = ['══════ 元合五極山 ══════'];
    for (const m of FIVE_MOUNTAINS) {
      const done = p.fiveMountains.includes(m.id);
      lines.push(`  ${done ? '✔' : '○'} ${m.name}${done ? `（${m.desc}）` : `——材料：${m.materials.join('、')}`}`);
    }
    lines.push(`  五山合一：${p.yuanheWujishan ? '已完成（元合五極山）' : '須集齊五山＋《玄天煉器術》＋L1550+，輸入 refine fabao yuanhe-wujishan。'}`);
    return lines.join('\n') + '\n';
  },

  isTrialAttacker(a) {
    if (!a) return false;
    const flags = a.flags instanceof Set ? [...a.flags] : (Array.isArray(a.flags) ? a.flags : (a.proto?.flags || []));
    if (flags.includes('trial')) return true;
    if (a.trialFor) return true;
    return /trial|thunder|star-tribulation|heart-demon|feisheng-leijie/.test(String(a.protoId || a.id || ''));
  },

  trialThunderReduction(p) {
    this.ensure(p);
    return p.yuanheWujishan ? 0.35 : 0;
  },

  outgoingMultiplier(a, t, cat) {
    if (!a?.isPlayer) return 1;
    this.ensure(a);
    const stage = this._stageOf(a);
    const base = [1, 1.05, 1.10, 1.15, 1.22, 1.35][stage] || 1;
    return a.wuziColdNourished ? base + 0.08 : base;
  },

  incomingMultiplier(t, a, opts = {}) {
    if (!t?.isPlayer) return 1;
    this.ensure(t);
    let mult = 1;
    const hasYuanci = this._has(t, 'renjie/yuanci-shenshan') || t.fiveMountains.includes('yuanci-jishan') || t.yuanheWujishan;
    const cat = opts?.cat || '';
    if (hasYuanci && cat === 'spells') mult *= 0.70;
    if (t.yuanheWujishan) {
      if (cat === 'spells') mult *= 0.70;
      if (this.isTrialAttacker(a)) mult *= 1 - 0.35;
    }
    return Math.max(0.3, mult);
  },
};
