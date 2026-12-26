// 世界：原型註冊、實例化、排程（pulse 250ms、heart_beat 2 秒、每分鐘、zone reset）、call_out。

import { swallow } from './optional.js';
import { Room, Item, Npc, Living, Player } from './entity.js';
import { makeRng } from './rng.js';
import { FAMILIES } from './realms.js';
import { FANREN_LEVEL_CAP, LINGJIE_LEVEL_CAP, IMMORTAL_LEVEL_CAP } from './fanren-realms.js';
import { LINGJIE_SIM_PLAYER_COUNT } from './content/lingjie-sects.js';

export const PULSE_MS = 250;
const PULSES_PER_HB = 8; // 2 秒
import { SANJIE_SIM_PLAYER_COUNT } from './content/sanjie-sim.js';
const PULSES_PER_MIN = 240;
// v94：全服模擬玩家固定 222 位；啟動與 validate 都據此驗收。
export const EXPECTED_SIM_PLAYERS = 222;

// 同一人物被寫在多處時，留在劇情指定的所在（其餘留在任務導航指向的第一處）。
const SINGULAR_HOMES = Object.freeze({
  'w-lingjie-wilds/yinyue': 'w-lingjie-wilds/bahuang-tianlang-steppe', // 道侶劇情的天狼月原
  'w-lingjie-fengyuan-clans/jinyue': 'w-lingjie-feiling/jinyue-pavilion', // 驚蟄引導指的金悅閣
});

export class World {
  constructor({ storage, seed, config = {}, logger, pureLingjie = false } = {}) {
    this.storage = storage;
    this.config = { startRoom: 'village/clinic', autosaveMin: 5, cometEveryMin: 120, cometLastMin: 15, ...config };
    if (pureLingjie) {
      delete this.config.cometEveryMin;
      delete this.config.cometLastMin;
      if (this.config.lingchaoEveryMin == null) this.config.lingchaoEveryMin = 60;
      if (this.config.lingchaoLastMin == null) this.config.lingchaoLastMin = 10;
    }
    this.rng = makeRng(seed);
    this.log = logger || ((...a) => console.log('[world]', ...a));
    this.protos = new Map();
    this.zones = new Map();
    this.rooms = new Map();
    this.pocketRooms = new Map();
    this.caveRooms = new Map(); // 動態掛接的洞府房間（玩家定點洞府、原著人物洞府）
    this.roomAliases = new Map();
    this.livings = new Set();
    this.players = new Map();
    this.d = {};
    this.cmds = new Map();
    this.cmdList = [];
    this.content = {};
    this.state = pureLingjie
      ? { claims: {}, top: {}, epoch: Date.now(), lingchao: null }
      : { nations: {}, claims: {}, top: {}, kensei: null, epoch: Date.now(), comet: null, nextNation: 1 };
    this.pulses = 0;
    this.timers = [];
    this.interval = null;
  }

  // ---------- 載入 ----------
  registerDaemon(name, daemon) {
    this.d[name] = daemon;
    if (daemon.init) daemon.init(this);
  }

  registerCommands(list) {
    for (const c of list) {
      this.cmdList.push(c);
      for (const n of [c.name, ...(c.aliases || [])]) this.cmds.set(n, c);
    }
  }

  resolveId(zoneId, ref) {
    return String(ref).includes('/') ? ref : `${zoneId}/${ref}`;
  }

  load(content) {
    this.content = content;
    for (const z of content.zones) this.mountZone(z, { reset: false });
    // 詩號補充檔（content/poems.js）覆蓋區域檔裡的 poem
    for (const [id, lines] of Object.entries(content.poems || {})) {
      const p = this.protos.get(id);
      if (!p || p.kind !== 'npc') this.log(`警告：詩號補充檔裡的 ${id} 不是存在的 NPC`);
      else p.poem = Array.isArray(lines) && lines.filter(Boolean).length ? lines.filter(Boolean) : null;
    }
    for (const zone of this.zones.values()) this.resetZone(zone);
    // 模擬玩家：開服就在各世界的練功路線上生成（見 daemons/sim.js）
    if (this.zones.has('sim')) this.safe(() => this.d.sim?.spawnAll());
    syncAllMasterBasicSkills(this);
  }

  // 把單一 zone 資料掛進執行中的世界（load 與靈界續作延遲載入共用）。
  // 已存在同 id 時直接略過，保持冪等；不重載其他 zone。
  mountZone(z, opts = {}) {
    if (!z?.id || this.zones.has(z.id)) return false;
    this.zones.set(z.id, {
      id: z.id, name: z.name, reset: z.reset || 600, nextReset: 0, rooms: [],
      world: z.world || null, aura: z.aura || null, story: z.story || null,
      stories: [z.story, ...(z.stories || [])].filter(Boolean), region: z.region || null, block: z.block || null,
    });
    for (const [lid, p] of Object.entries(z.npcs || {})) {
      const npc = { ...p, id: `${z.id}/${lid}`, kind: 'npc', zone: z.id };
      // 師傅與 50 級以上高階對手不吃 nokill：載入時拿掉 nokill，可挑戰、可擊殺、陣亡公告。
      // 50 級以下的一般 NPC（村民、掌櫃、說書人）仍保留 nokill。
      if (Array.isArray(npc.flags) && npc.flags.includes('nokill') && ((npc.level || 0) > 50 || npc.master)) {
        npc.flags = npc.flags.filter((f) => f !== 'nokill');
      }
      this.protos.set(`${z.id}/${lid}`, npc);
    }
    for (const [lid, p] of Object.entries(z.items || {})) {
      if (z.npcs?.[lid]) this.log(`警告：${z.id}/${lid} 同時是 NPC 與物品，物品版本被忽略`);
      else this.protos.set(`${z.id}/${lid}`, { ...p, id: `${z.id}/${lid}`, kind: 'item', zone: z.id });
    }
    const zone = this.zones.get(z.id);
    for (const [lid, p] of Object.entries(z.rooms || {})) {
      const id = `${z.id}/${lid}`;
      const exits = {};
      for (const [dir, to] of Object.entries(p.exits || {})) exits[dir] = this.resolveId(z.id, to);
      const spawns = (p.spawns || []).map((s) => ({
        kind: s.npc ? 'npc' : 'item',
        id: this.resolveId(z.id, s.npc || s.item),
        max: s.max || 1,
      }));
      const proto = { ...p, id, zone: z.id, exits, spawns, kind: 'room' };
      const room = new Room(this, proto);
      this.rooms.set(id, room);
      zone.rooms.push(room);
    }
    if (opts.reset !== false) this.resetZone(zone);
    return true;
  }

  // 暫時換一組亂數執行 fn（模擬玩家的戰鬥用自己的亂數，不影響世界亂數）
  withRng(rng, fn) {
    const old = this.rng;
    this.rng = rng;
    try {
      return fn();
    } finally {
      this.rng = old;
    }
  }

  // 檢查所有參照：給測試與啟動時用
  validate() {
    const problems = [];
    const pure = this.pureLingjie === true;
    for (const room of this.rooms.values()) {
      for (const [dir, to] of Object.entries(room.exits)) if (!this.rooms.has(to) && !this.caveRooms.has(to)) problems.push(`${room.id} 出口 ${dir} → ${to} 不存在`);
      for (const s of room.spawns) if (!this.protos.has(s.id)) problems.push(`${room.id} spawn ${s.id} 不存在`);
    }
    const skills = this.content.skills || {};
    // 全域招式名不得重複（跨全部武功檔；含新增／補遺／修仙武功）。舊存檔只存技能 id，重載即套用最新招式名。
    const performOwners = new Map();
    for (const [artId, def] of Object.entries(skills)) {
      for (const [key, pf] of Object.entries(def?.performs || {})) {
        const name = String(pf?.name || '').trim();
        if (!name) continue;
        const owner = `${artId}.${key}`;
        if (performOwners.has(name)) problems.push(`招式名稱重複「${name}」：${performOwners.get(name)} 與 ${owner}`);
        else performOwners.set(name, owner);
      }
    }
    for (const [id, f] of Object.entries(FAMILIES)) {
      if (pure && !String(id).startsWith('lj-')) continue;
      // 靈界家族在首次 install 時惰性註冊到共享 FAMILIES；未載入靈界的世界不應因它們的 home 不在而報錯。
      if (!this.lingjieInstalled && String(id).startsWith('lj-')) continue;
      if (f.v139 && !this.protos.has(f.master)) continue;
      if (!this.rooms.has(f.home)) problems.push(`門派 ${id} 的 home ${f.home} 不存在`);
      if (f.force && !skills[f.force]) problems.push(`門派 ${id} 的內功 ${f.force} 不存在`);
      if ((f.ranks || []).length !== 6) problems.push(`門派 ${id} 的稱號要有 6 個`);
      if (!f.world) problems.push(`門派 ${id} 沒有 world`);
    }
    for (const p of this.protos.values()) {
      if (p.kind === 'npc') {
        for (const ref of [p.weapon, ...(p.wear || []), ...(p.carry || []), ...(p.drops || []).map((d) => d.item)]) {
          if (ref && !this.protos.has(this.resolveId(p.zone, ref))) problems.push(`${p.id} 參照物品 ${ref} 不存在`);
        }
        for (const s of Object.keys(p.skills || {})) if (!skills[s]) problems.push(`${p.id} 技能 ${s} 不存在`);
        for (const s of Object.keys(p.master?.teaches || {})) if (!skills[s]) problems.push(`${p.id} 教授 ${s} 不存在`);
        if (p.master && !p.master.public && !FAMILIES[p.master.family]) problems.push(`${p.id} 拜師門派 ${p.master.family} 不存在`);
        for (const ref of p.shop?.sells || []) if (!this.protos.has(this.resolveId(p.zone, ref))) problems.push(`${p.id} 販售 ${ref} 不存在`);
      }
      if (p.kind === 'item' && p.weapon && !skills[p.weapon.skill]) problems.push(`${p.id} 武器技能 ${p.weapon.skill} 不存在`);
    }
    // v94：所有具等級的 proto（NPC／模擬玩家）必須是有限數字。
    // 舊世界／人界 NPC 上限 1110；靈界續作 zone 的 NPC 開放到 L2026；仙界 zone／_xianjie 開放到 L4599。
    for (const p of this.protos.values()) {
      if (p.kind !== 'npc' && p.level === undefined) continue;
      const xian = p._xianjie || (typeof p.zone === 'string' && p.zone.startsWith('w-xianjie'));
      const cap = xian ? IMMORTAL_LEVEL_CAP : p._lingjie || (typeof p.zone === 'string' && p.zone.startsWith('w-lingjie')) ? LINGJIE_LEVEL_CAP : FANREN_LEVEL_CAP;
      if (!Number.isFinite(p.level)) problems.push(`${p.id} 等級不是有限數字：${p.level}`);
      else if (p.level > cap) problems.push(`${p.id} 等級 ${p.level} 超過上限 ${cap}`);
    }
    // v94：222 位模擬玩家啟動防重名（不改世界狀態；只讀目前存活且在場的模擬玩家）。
    const sims = this.d.sim?.all?.() || [];
    // v126/v127：三界（靈界 12＋人界 11＋仙界 16）模式改以 64 門派 234 位模擬玩家為準。
    const sanjieSims = !!this.d.sim?.sanjieActive?.();
    const expectedSims = sanjieSims ? SANJIE_SIM_PLAYER_COUNT : (pure ? LINGJIE_SIM_PLAYER_COUNT : this.lingjieInstalled ? EXPECTED_SIM_PLAYERS + LINGJIE_SIM_PLAYER_COUNT : EXPECTED_SIM_PLAYERS);
    if (sims.length !== expectedSims) {
      problems.push(`模擬玩家應有 ${expectedSims} 位，實際 ${sims.length} 位`);
    }
    const simNames = new Set(sims.map((s) => s.name));
    if (simNames.size !== expectedSims) {
      problems.push(`模擬玩家應有 ${expectedSims} 個唯一名稱，實際 ${simNames.size} 個`);
    }
    const npcNames = [...new Set([...this.protos.values()]
      .filter((p) => p.kind === 'npc' && !p.sim && p.zone !== 'sim')
      .map((p) => p.name)
      .filter((n) => typeof n === 'string' && n.length > 0))];
    const seenCollision = new Set();
    for (const sim of sims) {
      const m = sim.name;
      if (typeof m !== 'string' || !m) continue;
      for (const n of npcNames) {
        const hit = m === n || (m !== n && (m.includes(n) || n.includes(m)));
        if (!hit) continue;
        const key = `${m}\u0000${n}`;
        if (seenCollision.has(key)) continue;
        seenCollision.add(key);
        problems.push(`模擬玩家「${m}」與 NPC「${n}」名稱重複或互含`);
      }
    }
    for (const s of sims) {
      const simRealm = s.sim?.realm || (s.sim?.xianjie ? 'xianjie' : (s.sim?.renjie ? 'renjie' : null));
      const simCap = simRealm === 'xianjie' ? IMMORTAL_LEVEL_CAP : (s.sim?.lingjie || (typeof s.sim?.sect === 'string' && s.sim.sect.startsWith('lj-'))) ? LINGJIE_LEVEL_CAP : FANREN_LEVEL_CAP;
      if (!Number.isFinite(s.level)) problems.push(`模擬玩家 ${s.name || s.protoId || '?'} 等級不是有限數字`);
      else if (s.level > simCap) problems.push(`模擬玩家 ${s.name || s.protoId || '?'} 等級 ${s.level} 超過上限 ${simCap}`);
    }
    return problems;
  }

  // 純靈界單機版：只保留基本功夫與靈界 12 派／導師／NPC／秘笈實際引用的武功定義。
  prunePureLingjie() {
    if (!this.pureLingjie) return 0;
    const skills = this.content.skills || {};
    const keep = new Set();
    for (const [id, d] of Object.entries(skills)) {
      if (d?.type === 'basic' || id === 'pilot') keep.add(id);
      // v2.5：元磁神光等 Lingjie 機緣／特殊藝術不掛任何常規門派或 NPC，仍須保留在技能表供機緣參悟。
      if (d?.lingjieArt || d?.lingjieOpportunity) keep.add(id);
      // 七門本脈繼承藝術：即使測試／共享模組先載入人界版技能物件，純靈界必須以靈界 own family 呈現，
      // 不共享同一物件（不污染人界 skill.family）。
      if (d?.lingjieInherited) {
        const owner = d.lingjieOwner || d.family;
        if (owner) skills[id] = { ...d, family: owner, owner, lingjieOwner: owner, lingjieInherited: true };
        keep.add(id);
      }
      if (String(id).startsWith('lj-')) keep.add(id);
    }
    for (const p of this.protos.values()) {
      if (p.kind === 'npc') {
        for (const id of Object.keys(p.skills || {})) keep.add(id);
        for (const id of Object.keys(p.master?.teaches || {})) keep.add(id);
        for (const id of Object.values(p.enable || {})) if (typeof id === 'string') keep.add(id);
      }
      if (p.kind === 'item' && p.book?.skill) keep.add(p.book.skill);
    }
    for (const id of Object.keys(skills)) if (!keep.has(id)) delete skills[id];
    this.pureSkillCount = Object.keys(skills).length;
    return this.pureSkillCount;
  }

  // ---------- 實例 ----------
  clone(id) {
    const proto = this.protos.get(id);
    if (!proto) throw new Error(`沒有這個原型：${id}`);
    if (proto.kind === 'item') return new Item(this, proto);
    if (proto.kind === 'npc') {
      const npc = new Npc(this, proto);
      this.livings.add(npc);
      const equipOne = (ref, slotHint) => {
        const it = this.clone(this.resolveId(proto.zone, ref));
        it.moveTo(npc);
        const slot = slotHint || it.armor?.slot;
        if (slot) {
          it.equipped = slot;
          npc.equip[slot] = it;
        }
      };
      if (proto.weapon) equipOne(proto.weapon, 'weapon');
      for (const w of proto.wear || []) equipOne(w);
      for (const c of proto.carry || []) this.clone(this.resolveId(proto.zone, c)).moveTo(npc);
      return npc;
    }
    throw new Error(`${id} 不能 clone`);
  }

  room(id) {
    return this.rooms.get(id) || this.rooms.get(this.roomAliases.get(id)) || this.pocketRooms?.get(id) || this.caveRooms?.get(id) || null;
  }

  // 移除一個活物（死亡、下線）
  removeLiving(l) {
    if (this.d.combat) this.d.combat.stopAll(l);
    l.moveTo(null);
    this.livings.delete(l);
    if (l instanceof Player) this.players.delete(l.id);
  }

  addPlayer(p) {
    this.players.set(p.id, p);
    this.livings.add(p);
  }

  findPlayer(word) {
    const w = String(word || '').toLowerCase();
    for (const p of this.players.values()) if (p.id === w || p.name === word) return p;
    return null;
  }

  onlinePlayers() {
    return [...this.players.values()].filter((p) => p.session);
  }

  broadcastAll(text, filter = () => true) {
    for (const p of this.players.values()) if (filter(p)) p.tell(text);
  }

  // ---------- 排程 ----------
  callOut(fn, seconds) {
    const t = { at: this.pulses + Math.max(1, Math.round((seconds * 1000) / PULSE_MS)), fn };
    this.timers.push(t);
    return t;
  }

  removeCallOut(t) {
    const i = this.timers.indexOf(t);
    if (i >= 0) this.timers.splice(i, 1);
  }

  pulse() {
    this.pulses++;
    if (this.timers.length) {
      const due = this.timers.filter((t) => t.at <= this.pulses);
      if (due.length) {
        this.timers = this.timers.filter((t) => t.at > this.pulses);
        for (const t of due) this.safe(t.fn);
      }
    }
    if (this.pulses % PULSES_PER_HB === 0) this.heartbeat();
    if (this.pulses % PULSES_PER_MIN === 0) this.minute();
    if (this.pulses % 4 === 0) {
      const sec = this.pulses / 4;
      for (const z of this.zones.values()) if (sec >= z.nextReset) this.resetZone(z);
      if (sec % 90 === 0) this.respawnPractice();
    }
    if (this.d.view) this.safe(() => this.d.view.flush());
  }

  // M-05：練功怪每 90 秒補滿（主線與首領房照原本的區域重置週期）。
  respawnPractice() {
    const count = new Map();
    for (const l of this.livings) if (l.env && l.home) count.set(`${l.protoId}|${l.home}`, (count.get(`${l.protoId}|${l.home}`) || 0) + 1);
    for (const room of this.rooms.values()) {
      for (const s of room.spawns || []) {
        if (!s.practice || !this.protos.has(s.id) || this.isSingular(s.id)) continue;
        for (let n = count.get(`${s.id}|${room.id}`) || 0, max = Math.max(s.max, this.beastFloor(s.id)); n < max; n++) {
          const npc = this.clone(s.id);
          npc.home = room.id;
          npc.moveTo(room);
        }
      }
    }
  }

  // 測試用：快轉 n 秒
  advance(seconds) {
    const n = Math.round((seconds * 1000) / PULSE_MS);
    for (let i = 0; i < n; i++) this.pulse();
  }

  heartbeat() {
    for (const l of [...this.livings]) {
      if (!l.env) continue;
      this.safe(() => this.d.life.heartBeat(l));
      if (l.isPlayer) this.safe(() => this.d.partner?.tickReleased?.(l));
      if (l.isPlayer) this.safe(() => this.d.cave?.followOwnerLevel?.(l));
    }
  }

  minute() {
    this.safe(() => this.d.life.minute());
    this.safe(() => this.d.nature.minute());
    this.safe(() => this.d.cave?.minute?.());
    if (this.zones.has('sim')) this.safe(() => this.d.sim?.minute());
    const m = this.pulses / PULSES_PER_MIN;
    if (m % this.config.autosaveMin === 0) this.safe(() => this.saveAll());
  }

  // 低等區域（入口等級 60 以下）的一般怪物多生一隻、重生得比較快，新手才有東西打
  isLowZone(zone) {
    const lv = this.d.items?.zoneLevel(zone.id);
    return lv !== undefined && lv <= 60;
  }

  extraSpawn(protoId, zone) {
    const p = this.protos.get(protoId);
    if (!p?.level || (!this.isLowZone(zone) && p.level > 60)) return 0;
    // 主線指定要打的那一隻不加（例如墜落地點的晶化野獸），免得新手被兩隻圍毆
    if ((this.legacyMainQuests || []).some((q) => q.goal?.target === protoId)) return 0;
    const f = p.flags || [];
    // 只加不主動攻擊的「怪物」：野獸、機械、非人的東西；師父、會說話的人物、商人、試煉塔的關卡都不加
    if (['boss', 'elite', 'shopkeeper', 'guard', 'tower'].some((x) => f.includes(x))) return 0;
    if (this.d.combat.isProtected(p)) return 0;
    if (p.master || p.shop || p.ask) return 0;
    // 主動攻擊的不加：成群的主動怪多一隻，同等級的玩家就打不過了
    if (f.includes('aggressive')) return 0;
    const monster = f.includes('animal') || f.includes('machine') || p.gender === 'none';
    return monster ? 1 : 0;
  }

  // 三界的妖獸（含傀儡等非人之物）；人物、師長、商人、嚮導不算。
  isWildBeast(protoId) {
    const p = this.protos.get(protoId);
    if (!p || p.kind !== 'npc' || !/^w-(renjie|lingjie|xianjie|fanren)-/.test(String(protoId))) return false;
    const f = p.flags || [];
    if (!(['animal', 'beast', 'machine'].some((x) => f.includes(x)) || p.gender === 'none' || p.monster)) return false;
    if (p.master || p.shop || ['guide', 'sect-master', 'leader', 'shopkeeper'].some((x) => f.includes(x))) return false;
    return !this.d.combat.isProtected(p);
  }

  // 獨一無二者：三界的首領與主線人物（含頂級妖獸），全世界只有一位，任務也只要求討伐一次。
  isSingular(protoId) {
    const p = this.protos.get(protoId);
    if (!p || p.kind !== 'npc' || !/^w-(renjie|lingjie|xianjie|fanren)-/.test(String(protoId))) return false;
    return (p.flags || []).some((f) => f === 'boss' || f === 'main' || f === 'final-boss');
  }

  // 頂級妖獸：獨一無二的妖獸。
  isApexBeast(protoId) {
    return this.isSingular(protoId) && this.isWildBeast(protoId);
  }

  // 一般妖獸保底：任務、懸賞與事件要打的每個生成點一定有複數隻。
  // 不主動攻擊的 3 隻；主動攻擊、菁英 2 隻。首領與有專屬洞府的妖獸不加量。
  beastFloor(protoId) {
    if (!this.isWildBeast(protoId) || this.isApexBeast(protoId) || this.d.cave?.isCanonOwner?.(protoId)) return 0;
    const f = this.protos.get(protoId).flags || [];
    return ['aggressive', 'elite'].some((x) => f.includes(x)) ? 2 : 3;
  }

  // 一個生成點應有的 NPC 數量。
  spawnMax(s, zone) {
    return Math.max((Number(s.max) || 1) + this.extraSpawn(s.id, zone), this.beastFloor(s.id));
  }

  // 頂級妖獸撤走分身後空下來的房間，改放同區一般妖獸：優先不主動攻擊、等級不高於首領且最接近者。
  standInBeast(room, apexId) {
    const top = this.protos.get(apexId).level || 0;
    const rank = (id) => {
      const p = this.protos.get(id);
      return [(p.flags || []).includes('aggressive') ? 1 : 0, (p.level || 0) > top ? 1 : 0, Math.abs((p.level || 0) - top)];
    };
    const pool = [...this.rooms.values()].filter((r) => r.zone === room.zone).flatMap((r) => (r.spawns || []).map((s) => s.id)).filter((id) => this.beastFloor(id));
    return pool.sort((a, b) => rank(a).reduce((d, v, i) => d || v - rank(b)[i], 0))[0] || null;
  }

  // 開機掛載完所有內容後校正妖獸（掛載途中才補上旗標的原型，第一次生成時可能還認不出來）：
  // 一般妖獸補足數量；首領（人物與頂級妖獸）收成一位，留在任務導航指向的所在。
  fillBeasts() {
    const apex = new Set([...this.rooms.values()].flatMap((r) => (r.spawns || []).map((s) => s.id)).filter((id) => this.isSingular(id)));
    for (const id of apex) {
      const preferred = this.room(SINGULAR_HOMES[id] || '');
      const home = preferred?.spawns?.some((s) => s.id === id) ? preferred : this.room(this.d.nav.spawnRoomOf(id));
      for (const room of this.rooms.values()) {
        if (room === home || !(room.spawns || []).some((s) => s.id === id)) continue;
        room.spawns = room.spawns.filter((s) => s.id !== id);
        if (room.spawns.some((s) => s.kind === 'npc')) continue;
        const standIn = this.standInBeast(room, id);
        if (standIn) room.spawns.push({ id: standIn, kind: 'npc', max: 1 });
      }
      const all = [...this.livings].filter((l) => l.protoId === id && l.env && !l.puppetOwner && !l.isCompanion);
      const keep = all.find((l) => l.env === home) || this.clone(id);
      for (const l of all) if (l !== keep) this.removeLiving(l);
      keep.home = home.id;
      if (keep.env !== home) keep.moveTo(home);
    }
    const count = new Map();
    for (const l of this.livings) if (l.env && l.home) count.set(`${l.protoId}|${l.home}`, (count.get(`${l.protoId}|${l.home}`) || 0) + 1);
    for (const room of this.rooms.values()) {
      for (const s of room.spawns || []) {
        if (!this.beastFloor(s.id)) continue;
        for (let n = count.get(`${s.id}|${room.id}`) || 0, max = this.spawnMax(s, this.zones.get(room.zone)); n < max; n++) {
          const npc = this.clone(s.id);
          npc.home = room.id;
          npc.moveTo(room);
        }
      }
    }
  }

  // v135 唯一性駐地停刷鎖定：若某掌門 protoId 已被在線玩家部署為身外化身，跳過原駐地重生。
  isAvatarDeployed(protoId) {
    return !!this.findAvatarOwner(protoId);
  }

  // 化身隨行出戰或派駐洞府守衛，都算離開原駐地。
  findAvatarOwner(protoId) {
    if (!protoId) return null;
    for (const p of this.players?.values?.() || []) {
      const slots = p?.fanren?.slots;
      if (Array.isArray(slots) && slots.some((s) => s && s.kind === 'avatar' && s.protoId === protoId)) return p;
      if (p?.cave?.list?.some((c) => (c.guards || []).some((g) => g.kind === 'avatar' && g.id === protoId))) return p;
    }
    return null;
  }

  respawnProtoAtHome(protoId) {
    if (!protoId || !this.protos.has(protoId) || this.isAvatarDeployed(protoId)) return null;
    const homeId = this.d?.nav?.spawnRoomOf?.(protoId);
    const room = homeId ? this.room(homeId) : null;
    if (!room) return null;
    for (const l of this.livings) if (l.protoId === protoId && l.env) return l;
    const npc = this.clone(protoId);
    npc.home = room.id;
    npc.moveTo(room);
    return npc;
  }

  resetZone(zone) {
    zone.nextReset = this.pulses / 4 + Math.min(zone.reset, this.isLowZone(zone) ? 240 : 420);
    for (const room of zone.rooms) {
      for (const s of room.spawns) {
        if (!this.protos.has(s.id)) continue;
        if (s.kind === 'npc') {
          if (this.isAvatarDeployed(s.id)) continue;
          if (this.d?.cave?.isCanonInCave?.(s.id)) continue; // 原著人物正坐鎮專屬洞府：常駐點不重生
          const pr = this.protos.get(s.id);
          const isUniqueMaster = Boolean((pr?.master || (pr?.flags || []).includes('sect-master') || (pr?.flags || []).includes('leader')) && !(pr?.flags || []).includes('guide') && !(pr?.flags || []).includes('animal'));
          const isUnique = isUniqueMaster || this.isSingular(s.id);
          let n = 0;
          for (const l of this.livings) {
            if (l.protoId !== s.id || !l.env || l.puppetOwner || l.isCompanion) continue;
            if (isUnique || l.home === room.id) n++;
          }
          const max = isUnique ? 1 : this.spawnMax(s, zone);
          for (; n < max; n++) {
            const npc = this.clone(s.id);
            npc.home = room.id;
            npc.moveTo(room);
          }
        } else {
          let n = room.inv.filter((o) => o.protoId === s.id).length;
          for (; n < s.max; n++) this.clone(s.id).moveTo(room);
        }
      }
    }
  }

  safe(fn) {
    try {
      const r = fn();
      if (r && typeof r.catch === 'function') r.catch((e) => this.log('非同步錯誤', e?.stack || e));
    } catch (e) { swallow('world.safe', e);
      this.log('錯誤', e?.stack || e);
    }
  }

  // 對外便利入口：等價於 w.d.lingjie.install()（重複呼叫冪等）。
  installLingjie() {
    return this.d?.lingjie?.install?.() || false;
  }

  async saveAll() {
    for (const p of this.players.values()) await this.d.login.save(p);
    await this.storage.saveState(this.state);
  }

  start() {
    if (this.interval) return;
    this.interval = setInterval(() => this.pulse(), PULSE_MS);
  }

  stop() {
    clearInterval(this.interval);
    this.interval = null;
  }
}

export function syncAllMasterBasicSkills(world) {
  if (!world?.protos) return { synced: 0, skillsAdded: 0 };
  const skills = world.content?.skills || {};
  let synced = 0;
  let skillsAdded = 0;
  for (const proto of world.protos.values()) {
    if (proto?.kind !== 'npc' || !proto.master?.teaches) continue;
    const fam = String(proto.master.family || '');
    if (!/^(rj-|lj-|xian-)/.test(fam)) continue;
    let touched = false;
    const teaches = proto.master.teaches;
    proto.skills ||= {};
    for (const [sk, capRaw] of Object.entries({ ...teaches })) {
      const cap = Number(capRaw) || 0;
      const def = skills[sk];
      if (!def || def.type !== 'special') continue;
      const pc = def.cats?.[0];
      if (!pc || !skills[pc]) continue;
      if ((Number(teaches[pc]) || 0) < cap) {
        teaches[pc] = cap;
        skillsAdded++;
        touched = true;
      }
      if ((Number(proto.skills[pc]) || 0) < cap) {
        proto.skills[pc] = cap;
        touched = true;
      }
    }
    for (const [sk, capRaw] of Object.entries(teaches)) {
      const cap = Number(capRaw) || 0;
      if ((Number(proto.skills[sk]) || 0) < cap) {
        proto.skills[sk] = cap;
        touched = true;
      }
    }
    if (touched) synced++;
  }
  for (const l of world.livings || []) {
    if (l?.kind !== 'npc' && !l?.master?.teaches) continue;
    const proto = l.protoId ? world.protos.get(l.protoId) : null;
    if (!proto?.master?.teaches) continue;
    l.master.teaches = { ...proto.master.teaches };
    for (const [sk, cap] of Object.entries(proto.skills || {})) {
      if ((Number(l.skills?.[sk]) || 0) < (Number(cap) || 0)) {
        l.skills ||= {};
        l.skills[sk] = cap;
      }
    }
  }
  return { synced, skillsAdded };
}

export { Living, Player, Npc, Item, Room };
