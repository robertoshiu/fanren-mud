// SIM_D：模擬玩家。在各世界的練功路線上自行遊走、找怪練功的 NPC（內容見 content/sims.js）。
// - 全世界常駐：開服就在各自的練功路線上生成，不管有沒有玩家都真的在走動、打怪、升級、陣亡
// - 每個門派最多 2 名；死了 RESPAWN_SEC 秒後在路線上重新出現
// - 等級：生成時依這條路線的怪物等級隨機，打贏怪物有機會升一級；不因玩家等級被壓低（放開等級限制）
// - 不會主動攻擊玩家；被玩家或其他 NPC 殺死都會公告；屍體裡身上的東西全部都在
// 模擬玩家的決策與他們參與的戰鬥都用獨立的亂數（life 在 world.withRng 裡跑他們的回合），不影響世界亂數。

import { NOVICE_SIM_CAP } from '../content/sanjie-levels.js';
import { Npc } from '../entity.js';
import { makeRng } from '../rng.js';
import { pad } from '../text.js';
import { REALMS, FAMILIES } from '../realms.js';
import { holdsSectTitle, sectContribTitle, SECT_TITLE_PERKS } from '../content/sect-titles.js';
// v126/v127：三界（人界 25 派 88 位＋靈界 22 派 84 位＋仙界 17 派 62 位）模擬玩家總表，於純三界世界啟用。
import { SANJIE_SIM_SECTS, SANJIE_ZONE_FALLBACKS, SANJIE_SIM_PLAYER_COUNT } from '../content/sanjie-sim.js';
import {
  installGearItems, pickGearFor, slotArmorIdsFor, gearWeaponSkill, SANJIE_PLANE_PILLS,
} from '../content/sanjie-gear.js';
// 舊星團／人界模擬玩家內容由共用入口 core/index.js 注入 world.legacySimSects；
// 純靈界入口不載入該檔，只使用 lingjie.install 掛上的 99 位靈界模擬玩家。

export default {
  RESPAWN_SEC: 540, // 陣亡後 9 分鐘才重生
  // v2.1：舊星團／人界共享世界沿用 22 個靈界師門 99 位模擬玩家，故每團上限放寬到 6；
  // v126 三界 64 派嚴格 2–5 人（最多 5），總數 234（v127）。
  MAX_PER_SECT: 6,
  MAX_ALLIES: 4,
  ALLY_GAP: 5, // 結盟討伐的目標要比玩家高 5 級以上（含 5 級，和隔壁房間的危險警示同一個門檻）
  // v126 效能分片：三界模擬玩家依位面（人界／靈界／仙界）分片心跳。
  // 線上玩家所在位面每 tick 優先驅動；其他位面每 5 tick 輪詢一次（相位錯開，5 tick 內必輪到、無漏）。
  SHARD_PLANES: ['renjie', 'lingjie', 'xianjie'],
  SHARD_PHASE: { renjie: 0, lingjie: 1, xianjie: 2 },
  SHARD_MID_EVERY: 3, // v139：同界遠區每 3 tick 驅動
  SHARD_COLD_EVERY: 5, // 異界每 5 tick 驅動
  ROOM_SIM_SOFT_CAP: 2, // v139：單房超過 2 名模擬玩家優先疏散至鄰房

  init(world) {
    this.world = world;
    this.rng = makeRng(20261215);
    this.respawnAt = new Map(); // protoId → 可以重生的 pulse
    this._sanjieSects = null;
    this._sanjieSig = '';
    this._syncing = false;
    this._sectMap = null;
    this._sectMapList = null;
    this._zoneCache = { sig: '', map: new Map() };
    this._tickPulse = null;
    this._tick = 0;
    this._hotTick = null;
    this._hotPlanes = new Set();
    this._driveCounts = { renjie: 0, lingjie: 0, xianjie: 0 };
    this._skipCounts = { renjie: 0, lingjie: 0, xianjie: 0 };
  },

  sects() {
    if (this.sanjieActive()) {
      if (!this._syncing) this.syncSanjie();
      return this._sanjieSects || [];
    }
    const extra = this.world?.lingjieSimSects || [];
    if (this.world?.pureLingjie) return [...extra];
    const legacy = this.world?.legacySimSects || [];
    return extra.length ? [...legacy, ...extra] : legacy;
  },

  // v126：三界模擬玩家（64 派 234 位）只在三界世界（純靈界單機預載三界）或明確啟用時取代舊模擬玩家表。
  sanjieActive() {
    return !!(this.world && (this.world.pureLingjie || this.world.sanjieSim));
  },

  sect(id) {
    const list = this.sects();
    if (this._sectMapList !== list) {
      this._sectMap = new Map(list.map((s) => [s.id, s]));
      this._sectMapList = list;
    }
    return this._sectMap.get(id) || null;
  },

  // 門派活動的區域：zones（幾個區域，例如王國本土）或 zone 一個
  zonesOf(sect) {
    const declared = sect.zones || [sect.zone];
    if (!sect.sanjie) return declared;
    return this.effectiveZones(sect);
  },

  // v126：三界門派的主城板塊若尚未建立（板塊施工／拆分中），以同一位面的既有板塊 fallback，
  // 保留 sect.zone 宣告名稱，不跨位面、不傳送到 undefined 房。
  effectiveZones(sect) {
    const w = this.world;
    const declared = sect.zones || [sect.zone];
    const sig = `${w.zones.size}:${w.rooms.size}`;
    if (this._zoneCache.sig !== sig) this._zoneCache = { sig, map: new Map() };
    const cached = this._zoneCache.map.get(sect.id);
    if (cached) return cached;
    const hasRooms = (z) => (w.zones.get(z)?.rooms?.length || 0) > 0;
    const hasActive = (z) => (w.zones.get(z)?.rooms || []).some((r) => !r.has('safe'));
    const realm = sect.realm || /^w-(renjie|lingjie|xianjie)-/.exec(String(sect.zone || ''))?.[1];
    let out = declared.filter(hasRooms);
    if (!out.length) {
      const tries = [...(sect.fallbackZones || []), ...(SANJIE_ZONE_FALLBACKS[realm] || [])];
      for (const z of tries) if (hasRooms(z)) { out = [z]; break; }
      if (!out.length && realm) {
        const any = [...w.zones.keys()].find((z) => z.startsWith(`w-${realm}-`) && hasRooms(z));
        if (any) out = [any];
      }
    }
    // v127：成員宣告的出沒板塊（如無常盟分舵在黑風海域、晶曜祭師在角蚩雲城）已掛載時納入活動範圍；
    // 尚未掛載（或全為清靜房）時仍 fallback 本派主城，不跨位面。
    for (const z of new Set((sect.members || []).map((m) => m.zone))) {
      if (z && z !== sect.zone && !out.includes(z) && hasRooms(z)) out.push(z);
    }
    if (out.length && !out.some(hasActive)) {
      const alt = [...(sect.fallbackZones || [])].find(hasActive);
      if (alt) out = [alt];
    }
    const frozen = out.length ? out : declared;
    this._zoneCache.map.set(sect.id, frozen);
    return frozen;
  },

  // 門派的活動範圍：這些區域裡所有不是清靜之地（safe）的房間，練功路線、城鎮、野外都會走到
  // M-02：高等模擬修士不在新手區生成、遊走。
  allowedRoom(room, level) {
    return !this.world.noviceRooms?.has(room?.id) || (Number(level) || 0) <= NOVICE_SIM_CAP;
  },

  region(sect) {
    return this.zonesOf(sect).flatMap((z) => this.world.zones.get(z)?.rooms || []).filter((r) => !r.has('safe'));
  },

  inRegion(sect, room) {
    return !!room && this.zonesOf(sect).includes(room.zone) && !room.has('safe');
  },

  // 決定生成等級用的房間：這個世界的練功路線（沒有的話整個區域）
  levelRooms(sect) {
    const train = this.region(sect).filter((r) => r.id.split('/')[1].startsWith('train-'));
    return train.length ? train : this.region(sect);
  },

  alive(protoId) {
    for (const l of this.world.livings) if (l.protoId === protoId && l.env && !l.dead) return l;
    return null;
  },

  all() {
    if (this.sanjieActive() && !this._syncing) this.syncSanjie();
    return [...this.world.livings].filter((l) => l.sim && l.env && !l.dead);
  },

  // ---------- 生成 ----------
  // 區域裡有沒有玩家（鬼魂不算）
  zoneHasPlayer(zoneId) {
    for (const p of this.world.players.values()) if (!p.ghost && p.room()?.zone === zoneId) return true;
    return false;
  },

  // 生成缺的模擬玩家（每個門派補到最多 2 名；剛死的要等冷卻）
  spawnAll() {
    for (const s of this.sects()) {
      // 在門派的大本營（zone）出生，之後才慢慢走遍整個活動範圍；
      // v127：宣告了出沒板塊 zone 的成員優先落在該板塊（未掛載時 fallback 本派主城）。
      let n = 0;
      for (const m of s.members) {
        const id = `sim/${s.id}-${m.key}`;
        if (n >= this.MAX_PER_SECT) break;
        if (this.alive(id)) { n++; continue; }
        if ((this.respawnAt.get(id) || 0) > this.world.pulses) continue;
        if (!this.world.protos.has(id)) continue;
        const rooms = this.spawnRooms(s, m);
        if (!rooms.length) continue;
        this.spawn(s, id, rooms);
        n++;
      }
    }
  },

  // v126：生成候選房＝本派主城板塊內非清靜房；主城 zone 尚未建立／全為安全房時往同 realm fallback。
  // v127：成員可宣告自己的出沒板塊（member.zone），該板塊有房時優先，否則 fallback 本派主城（同界）。
  spawnRooms(sect, member = null) {
    const all = this.region(sect);
    if (member?.zone && member.zone !== sect.zone) {
      const mz = all.filter((r) => r.zone === member.zone);
      if (mz.length) return mz;
    }
    const home = all.filter((r) => r.zone === sect.zone);
    if (home.length) return home;
    if (all.length) return all;
    for (const z of sect.fallbackZones || []) {
      const rooms = (this.world.zones.get(z)?.rooms || []).filter((r) => !r.has('safe'));
      if (rooms.length) return rooms;
    }
    return [];
  },

  // ---------- v126/v127：三界模擬玩家（64 派 234 位）同步 ----------
  sanjieRealms() {
    const w = this.world;
    return ['renjie', 'lingjie', 'xianjie'].filter((r) => (r === 'renjie' ? w.renjieInstalled : r === 'lingjie' ? w.lingjieInstalled : w.xianjieInstalled));
  },

  // 依世界目前已掛載的位面（靈界／人界／仙界）裁出模擬玩家表並補齊原型與場上實例。
  // 只在位面清單或房間規模變動時重跑；之後 sects()/all() 皆為 O(1) 檢查。
  syncSanjie() {
    const w = this.world;
    if (!w || this._syncing) return;
    if (!this.sanjieActive()) return;
    const realms = this.sanjieRealms();
    const sig = `${realms.join(',')}|${w.zones.size}:${w.rooms.size}`;
    if (this._sanjieSig === sig && this._sanjieSects) return;
    this._syncing = true;
    try {
      this._sanjieSig = sig;
      const active = new Set(realms);
      this._sanjieSects = SANJIE_SIM_SECTS.filter((s) => active.has(s.realm));
      w.sanjieSimSects = this._sanjieSects;
      w.sanjieSimRealms = [...realms];
      w.sanjieSimPlayerCount = SANJIE_SIM_PLAYER_COUNT;
      this._sectMap = null;
      this._sectMapList = null;
      this._zoneCache = { sig: '', map: new Map() };
      this.installSanjieProtos(this._sanjieSects);
      // 清掉舊世代模擬玩家（含 v2.1 舊靈界 99 位與多餘成員），依三界總表重新生成。
      for (const l of [...w.livings]) if (l.sim) w.removeLiving(l);
      this.respawnAt.clear();
      this.spawnAll();
    } finally {
      this._syncing = false;
    }
  },

  // 安裝三界模擬玩家原型：只放進位面已載入且技能／物品原型齊備的欄位（缺項自動略過，不產生壞參照）。
  installSanjieProtos(sects = this._sanjieSects || []) {
    const w = this.world;
    if (!w?.protos) return 0;
    const skills = w.content?.skills || {};
    const has = (ref) => !!ref && w.protos.has(w.resolveId('sim', ref));
    const canonical = new Set();
    for (const sect of sects) for (const m of sect.members) canonical.add(`sim/${sect.id}-${m.key}`);
    // 只清掉本模組管轄的三界門派舊原型（其他世界／舊星團 legacy sim 不動）。
    const managed = new Set(SANJIE_SIM_SECTS.map((s) => s.id));
    for (const [pid, p] of [...w.protos]) {
      if (!p?.sim || !String(pid).startsWith('sim/')) continue;
      if (managed.has(p.sim.sect) && !canonical.has(pid)) w.protos.delete(pid);
    }
    const realms = [...new Set(sects.map((s) => s.realm))];
    installGearItems(w, realms);
    let n = 0;
    let simIdx = 0;
    for (const sect of sects) {
      const protoSkills = {};
      for (const [k, v] of Object.entries(sect.skills || {})) if (skills[k]) protoSkills[k] = v;
      if (!protoSkills.force) protoSkills.force = 10;
      const protoEnable = {};
      for (const [cat, art] of Object.entries(sect.enable || {})) if (skills[art]) protoEnable[cat] = art;
      const plane = sect.realm;
      const skill = gearWeaponSkill(sect.cat || 'sword');
      const planePills = (SANJIE_PLANE_PILLS[plane] || []).filter((d) => has(d.item));
      for (const m of sect.members) {
        const id = `sim/${sect.id}-${m.key}`;
        const eng = String(m.eng || '').toLowerCase();
        // v130：依 (位面, 等級, 主修武功) 從裝備階梯配 1 武器＋2 防具（四槽均勻輪替），並補入護手／飾品掉落。
        const gear = pickGearFor(plane, m.level, skill, { slotIndex: simIdx++ });
        const weaponId = gear?.weapon && has(gear.weapon) ? gear.weapon : (has(sect.weapon) ? sect.weapon : null);
        const wear = (gear?.armors || []).filter(has);
        const extra = slotArmorIdsFor(plane, m.level);
        const extraDropIds = [extra.hands, extra.accessory].filter((eid) => eid && !wear.includes(eid) && has(eid));
        const drops = [
          ...(sect.manual ? [{ item: sect.manual, chance: 0.2 }] : []),
          ...(sect.bonusDrops || []),
          ...(weaponId ? [{ item: weaponId, chance: 0.35 }] : []),
          ...wear.map((wid) => ({ item: wid, chance: 0.25 })),
          ...extraDropIds.map((eid) => ({ item: eid, chance: 0.25 })),
          ...planePills,
        ].filter((d) => has(d.item));
        const proto = {
          name: m.name, title: `〔模擬玩家〕${sect.name}・${m.rank}`,
          ids: [eng, m.name, `${eng} sim`, 'sim', '模擬玩家'],
          desc: `一位${sect.name}${m.rank ? `的${m.rank}` : '弟子'}（${m.gender === 'female' ? '女' : '男'}），在${sect.world || ''}本宗門一帶歷練；身上帶有本派功法與補給。`,
          gender: m.gender, level: 10,
          skills: protoSkills, enable: protoEnable,
          ask: {
            '來歷|身分|身份|是誰': `${m.name}：${sect.name}${m.rank || '弟子'}，在本宗門一帶歷練。`,
            '門派|師門': `${sect.name}的功法自有傳承，想學得先拜入山門。`,
            default: `${m.name}搖了搖頭：「這個我不太清楚。可以問問我的來歷，或是我的師門。」`,
          },
          ...(weaponId ? { weapon: weaponId } : {}),
          ...(wear.length ? { wear } : {}),
          attackMsgs: [
            `$N使出${sect.name}的本門招式，靈光直取$n的$l！`,
            `$N身形一晃，一招${sect.name}絕學攻向$n的$l。`,
            `$N運起本門內功，掌風與靈光同時掃向$n的$l！`,
          ],
          drops,
          flags: sect.realm === 'lingjie' ? ['sim', 'lingjie'] : ['sim'],
          ...(sect.realm === 'lingjie' ? { _lingjie: true } : {}),
          ...(sect.realm === 'xianjie' ? { _xianjie: true } : {}),
          sim: { sect: sect.id, member: m.key, realm: sect.realm, rank: m.rank },
          id, kind: 'npc', zone: 'sim',
        };
        w.protos.set(id, proto);
        n++;
      }
    }
    return n;
  },

  spawn(sect, id, rooms = this.region(sect)) {
    const planned = sect.members?.find((m) => `sim/${sect.id}-${m.key}` === id)?.level;
    let open = (rooms || []).filter((r) => r && !r.has('safe') && this.allowedRoom(r, planned));
    // 整個駐地都在新手區的高等修士，改到同區的其他房間。
    if (!open.length) open = this.region(sect).filter((r) => this.allowedRoom(r, planned));
    if (!open.length) return null;
    const npc = this.world.clone(id);
    // v139：優先挑模擬玩家數量最少的房間（符合 ROOM_SIM_SOFT_CAP = 2 疏散）
    const simCount = (rm) => rm.livings().filter((l) => l.sim && !l.dead).length;
    const minCnt = Math.min(...open.map(simCount));
    const leastCrowded = open.filter((rm) => simCount(rm) <= Math.max(minCnt, this.ROOM_SIM_SOFT_CAP - 1));
    const room = this.rng.pick(leastCrowded.length ? leastCrowded : open);
    const member = sect.members?.find((m) => `sim/${sect.id}-${m.key}` === id);
    const realm = sect.realm || (String(sect.id).startsWith('lj-') ? 'lingjie' : String(sect.id).startsWith('xian-') ? 'xianjie' : String(sect.id).startsWith('rj-') ? 'renjie' : null);
    npc.sim = {
      sect: sect.id,
      ...(String(sect.id).startsWith('lj-') ? { lingjie: true } : {}),
      ...(realm ? { realm, plane: realm } : {}),
      ...(member?.rank ? { rank: member.rank, rankIndex: member.rankIndex } : {}),
    };
    npc.gold = this.rng.range(20, 80);
    npc.moveTo(room);
    // 等級：在這條路線的怪物等級範圍內隨機；不因玩家在場而壓低（放開等級限制）
    const [lo, hi] = this.regionLevels(sect);
    const L = Number.isFinite(member?.level) ? member.level : lo + this.rng.int(hi - lo + 1);
    this.setLevel(npc, L);
    npc.hp = npc.maxHp;
    npc.neili = npc.maxNeili;
    room.broadcast(`${npc.name}走了過來，看樣子是來這一帶練功的。\n`, npc);
    return npc;
  },

  regionLevels(sect) {
    if (sect.levels) return sect.levels;
    const lv = [];
    for (const r of this.levelRooms(sect)) for (const s of r.spawns) if (s.kind === 'npc') lv.push(this.world.protos.get(s.id)?.level || 0);
    const ok = lv.filter(Boolean);
    return ok.length ? [Math.min(...ok), Math.max(...ok)] : [20, 20];
  },

  // 每分鐘：補上死掉後冷卻結束的
  // 等級限制已放開：玩家進入區域不再壓低模擬玩家等級（保留方法供 move／login 呼叫）
  onEnter() {},

  minute() {
    this.spawnAll();
  },

  // ---------- 等級 ----------
  setLevel(npc, L) {
    L = Math.max(1, Math.round(L));
    const ratio = npc.hp / Math.max(1, npc.maxHp);
    npc.level = L;
    npc.realm = L >= 200 ? 5 : L >= 120 ? 4 : L >= 80 ? 3 : L >= 45 ? 2 : L >= 20 ? 1 : 0;
    npc.dmgBonus = Math.round(L * 0.4);
    const base = Math.min(40, 15 + Math.floor(L / 10));
    npc.attrs = { ...npc.attrs, str: base, int: base, con: base, dex: base };
    npc.exp = Math.round((L * L * L) / 8);
    npc.maxNeili = L * 10;
    npc.neili = Math.min(npc.neili, npc.maxNeili);
    npc.bonusJing = L * 3;
    for (const k of Object.keys(npc.skills)) npc.skills[k] = L;
    npc.hp = Math.max(1, Math.round(npc.maxHp * ratio));
  },

  // ---------- v126 效能分片心跳 ----------
  // tick 以心跳（每 8 pulse）為單位遞增；同一 heartbeat 內所有 act 共用同一個 tick 與熱點快取。
  tick() {
    const pulse = this.world?.pulses ?? 0;
    if (this._tickPulse !== pulse) {
      this._tickPulse = pulse;
      this._tick = (this._tick || 0) + 1;
      this._hotTick = null;
    }
    return this._tick || 1;
  },

  planeOf(sect) {
    if (!sect) return null;
    if (sect.realm) return sect.realm;
    const m = /^w-(renjie|lingjie|xianjie)-/.exec(String(sect.zone || ''));
    return m ? m[1] : null;
  },

  // 線上玩家（非鬼魂）所在的三界位面與鄰接區域；每 tick 最多掃一次 players。
  hotPlanes() {
    const t = this.tick();
    if (this._hotTick === t) return this._hotPlanes;
    const hot = new Set();
    const hotZones = new Set();
    const w = this.world;
    for (const p of w?.players?.values?.() || []) {
      if (p.ghost) continue;
      const rm = p.room?.();
      const zid = String(rm?.zone || '');
      const m = /^w-(renjie|lingjie|xianjie)-/.exec(zid);
      if (m) hot.add(m[1]);
      if (zid) {
        hotZones.add(zid);
        // 相鄰區域（含出口或傳送陣連接的區域）亦視作熱區，每 tick 驅動
        for (const to of [...Object.values(rm?.exits || {}), ...(rm?.portals || []).map((x) => x.to)]) {
          const nz = w?.room?.(to)?.zone;
          if (nz) hotZones.add(nz);
        }
      }
    }
    this._hotPlanes = hot;
    this._hotZones = hotZones;
    this._hotTick = t;
    return hot;
  },

  hotZones() {
    this.hotPlanes();
    return this._hotZones || new Set();
  },

  // v139 雙層分片心跳：
  // 1) 玩家當前與相鄰區域：每 tick (1) 驅動
  // 2) 同位面遠區：每 SHARD_MID_EVERY (3) tick 驅動
  // 3) 異位面：每 SHARD_COLD_EVERY (5) tick 驅動
  shouldDrive(npc, sect) {
    if (!sect?.sanjie) return true;
    const plane = this.planeOf(sect);
    if (!plane) return true;
    const hot = this.hotPlanes();
    const hz = this._hotZones || new Set();
    const curZone = npc?.room?.()?.zone || sect.zone;
    if (hz.has(curZone)) return true;
    const t = this.tick();
    if (hot.has(plane)) {
      const mid = this.SHARD_MID_EVERY || 3;
      return t % mid === (this.SHARD_PHASE?.[plane] ?? 0) % mid;
    }
    const every = this.SHARD_COLD_EVERY || 5;
    return t % every === (this.SHARD_PHASE?.[plane] ?? 0) % every;
  },

  shardStats() {
    return {
      tick: this._tick || 0,
      driven: { ...this._driveCounts },
      skipped: { ...this._skipCounts },
      hot: [...(this._hotPlanes || [])],
      hotZones: [...(this._hotZones || [])],
      softCap: this.ROOM_SIM_SOFT_CAP,
    };
  },

  // v139 ROOM_SIM_SOFT_CAP = 2：單房超過 2 名模擬玩家時，優先往鄰房疏散
  evacuateIfCrowded(npc, sect, room) {
    if (!room || !sect) return false;
    const cap = this.ROOM_SIM_SOFT_CAP || 2;
    const simsHere = room.livings().filter((l) => l.sim && !l.dead);
    if (simsHere.length <= cap) return false;
    const opts = Object.entries(room.exits || {})
      .map(([dir, to]) => [dir, this.world.room(to)])
      .filter(([, rm]) => rm && this.inRegion(sect, rm));
    if (!opts.length) return false;
    const countOf = (rm) => rm.livings().filter((l) => l.sim && !l.dead).length;
    opts.sort((a, b) => countOf(a[1]) - countOf(b[1]));
    const [dir, target] = opts[0];
    if (countOf(target) >= simsHere.length) return false;
    this.world.d.move.moveLiving(npc, target, dir, { silent: true });
    return true;
  },

  // ---------- 行為（每次心跳，沒在打架時） ----------
  act(npc) {
    const room = npc.room();
    const sect = this.sect(npc.sim?.sect);
    if (!room || !sect) return;
    if (npc.ally) return this.allyAct(npc, room);
    // 闖進玩家洞府的模擬玩家脫戰後退回洞外。
    if (room.caveOwner) {
      const post = this.world.d.cave?.playerCaves.get(`${room.caveOwner}:${room.caveId}`);
      const out = this.world.room(post?.anchorRoomId);
      if (out) this.world.d.move.moveLiving(npc, out, 'out', { silent: true });
      return;
    }
    if (this.sectmateAssist(npc, room)) return;
    const plane = sect.sanjie ? this.planeOf(sect) : null;
    if (!this.shouldDrive(npc, sect)) {
      if (plane && plane in this._skipCounts) this._skipCounts[plane]++;
      return;
    }
    if (plane && plane in this._driveCounts) this._driveCounts[plane]++;
    if (!this.inRegion(sect, room)) {
      const inArea = this.region(sect).filter((r) => this.allowedRoom(r, npc.level));
      const pool = inArea.length ? inArea : this.spawnRooms(sect);
      const back = pool.length ? this.rng.pick(pool) : null;
      if (back) this.world.d.move.moveLiving(npc, back, 'out', { silent: true });
      return;
    }
    // v139 防擠房疏散
    if (this.evacuateIfCrowded(npc, sect, room)) return;
    if (npc.hp < npc.maxHp * 0.6) return; // 先調息
    const prey = this.pickPrey(npc, room);
    if (prey && this.rng.chance(0.5)) {
      room.broadcast(`${npc.name}看準了${prey.name}，抱拳喝道：「拿你練練手！」\n`, npc);
      this.world.d.combat.startFight(npc, prey, 'kill');
      return;
    }
    if (this.rng.chance(0.2)) this.wander(npc, sect, room);
  },

  // 練功對象：房間裡等級不超過自己 +2 的一般怪物（不打人物、商人、首領、其他模擬玩家；城裡不動手）
  // 師傅例外：模擬玩家等級低於師傅時可以挑戰師傅（不限等級差）；50 級以上高階 NPC 一律不挑戰。
  pickPrey(npc, room) {
    const S = this.world.d.skills;
    if (room.has('city')) return null;
    const ok = room.livings().filter((l) => {
      if (!(l instanceof Npc) || l === npc || l.sim || l.dead || l.unconscious > 0 || l.isFighting() || !l.protoId || l.isFatima) return false;
      // 師傅：只在模擬玩家等級低於師傅時可挑戰（不限等級差）
      if (l.master) return npc.level < l.level;
      // 其他：50 級以上高階對手（含高階劇情人物、商人）一律不挑戰
      if ((l.level || 0) > 50) return false;
      if (l.shop || this.world.d.combat.isProtected(l)) return false;
      // 有名有姓、會說話的人物（劇情、任務 NPC）不打，免得壞了玩家的任務
      if (l.proto?.title || Object.keys(l.ask || {}).length) return false;
      return !['boss', 'shopkeeper', 'spar', 'guard', 'tower'].some((f) => l.has(f)) && S.power(l) <= npc.level + 2;
    });
    if (!ok.length) return null;
    return ok.reduce((a, b) => (S.power(b) > S.power(a) ? b : a));
  },

  // 路過玩家洞府秘徑：修為看得穿隱匿、非賓客時，四分之一機率強闖（禁制與大陣由洞府系統判定）。
  tryCaveRaid(npc, room) {
    const C = this.world.d.cave;
    if (!C || npc.ally || !room.caveExits) return false;
    const open = Object.entries(room.caveExits)
      .map(([dir, to]) => [dir, this.world.room(to)])
      .filter(([, rm]) => rm?.caveOwner && this.world.players.has(rm.caveOwner) && (npc.level || 1) >= (rm.detectLevel || 0) && !C.isWelcome(npc, rm.caveOwner, rm.caveId));
    if (!open.length || !this.rng.chance(0.25)) return false;
    const [dir, gate] = this.rng.pick(open);
    if (C.tryEnterCave(npc, room, gate, dir)) this.world.d.move.moveLiving(npc, gate, dir);
    return true;
  },

  wander(npc, sect, room) {
    if (this.tryCaveRaid(npc, room)) return;
    const opts = Object.entries(room.exits)
      .map(([dir, to]) => [dir, this.world.room(to)])
      .filter(([, rm]) => rm && this.inRegion(sect, rm) && this.allowedRoom(rm, npc.level));
    if (!opts.length) return;
    // v139：優先挑低於軟上限 ROOM_SIM_SOFT_CAP 的鄰房
    const under = opts.filter(([, rm]) => rm.livings().filter((l) => l.sim && !l.dead).length < (this.ROOM_SIM_SOFT_CAP || 2));
    const [dir, target] = this.rng.pick(under.length ? under : opts);
    this.world.d.move.moveLiving(npc, target, dir);
  },

  // 打架時氣血太低：往路線上的隔壁房間撤（一半機率成功）
  maybeFlee(npc) {
    // 結盟中的模擬玩家跟著盟主拚到底，不逃
    if (npc.ally || npc.hp >= npc.maxHp * 0.2 || npc.busy > 0) return false;
    const sect = this.sect(npc.sim?.sect);
    const room = npc.room();
    if (!sect || !room || !this.rng.chance(0.5)) return false;
    const opts = Object.entries(room.exits).filter(([, to]) => this.inRegion(sect, this.world.room(to)));
    if (!opts.length) return false;
    const [dir, to] = this.rng.pick(opts);
    room.broadcast(`${npc.name}見勢不妙，虛晃一招，往外撤了出去。\n`, npc);
    this.world.d.combat.stopAll(npc);
    this.world.d.move.moveLiving(npc, this.world.room(to), dir, { silent: true });
    return true;
  },

  // ---------- 勝負 ----------
  onKill(npc, victim) {
    const S = this.world.d.skills;
    if (S.power(victim) >= npc.level - 5 && this.rng.chance(0.3)) {
      this.setLevel(npc, npc.level + 1);
      npc.room()?.broadcast(`${npc.name}收招調息，看起來功力又精進了一些。\n`, npc);
    }
  },

  onDeath(npc, killer, room) {
    const sect = this.sect(npc.sim?.sect);
    const by = killer && killer !== npc ? `被${killer.name}${killer.isPlayer ? '' : killer.sim ? '（模擬玩家）' : ''}殺死了` : '倒下了';
    const side = npc.ally ? `（與${npc.ally.leader.name}結盟討伐${npc.ally.target.name}時）` : '';
    this.world.d.channel?.news(`${sect?.name || ''}的${npc.name}（模擬玩家，${npc.level} 級）${side}在「${room?.name || '某處'}」${by}。`, '{HIR}');
    if (npc.ally) this.leave(npc, '陣亡');
    this.respawnAt.set(npc.protoId, this.world.pulses + this.RESPAWN_SEC * 4);
  },

  // ---------- 結盟討伐：比你高 5 級以上的敵人，可以找最多 4 名模擬玩家結盟 ----------
  // 每位盟友可以指定不同的討伐目標；結盟後跟著你走，你打架時全部出手，自己的目標在場也會一併打。
  // 目標被擊殺（任務完成）只解除負責該目標的盟友，其他盟友繼續；盟友打倒的敵人算你的（經驗、任務、懸賞）。
  alliance(p) {
    const sims = this.all().filter((s) => s.ally?.leader === p);
    if (!sims.length) return null;
    const byTarget = new Map();
    for (const s of sims) {
      const t = s.ally.target;
      if (!byTarget.has(t)) byTarget.set(t, []);
      byTarget.get(t).push(s);
    }
    return { target: sims[0].ally.target, targets: [...byTarget.keys()], byTarget: [...byTarget.entries()], sims };
  },

  // ---------- 挑選討伐目標 ----------
  // 從玩家所在房間出發，沿著出口算每個房間要走幾步（走不到的算無限遠）
  distances(p) {
    const w = this.world;
    const start = p.room();
    const dist = new Map();
    if (!start) return dist;
    dist.set(start.id, 0);
    const queue = [start.id];
    for (let i = 0; i < queue.length; i++) {
      const id = queue[i];
      const d = dist.get(id);
      for (const to of Object.values(w.room(id)?.exits || {})) {
        if (dist.has(to) || !w.rooms.has(to)) continue;
        dist.set(to, d + 1);
        queue.push(to);
      }
    }
    return dist;
  },

  stepsTo(dist, l) {
    return dist.get(l.room()?.id) ?? Infinity;
  },

  stepsText(steps) {
    return steps === Infinity ? '走不到' : steps === 0 ? '就在這裡' : `${steps} 步`;
  },

  // 可以討伐的對象（不看等級；名單用）：師傅可列，但實際結盟時要求模擬玩家等級低於師傅；
  // 非師傅只列 50 級以下、非商人、非 nokill 的對象（>50 級高階劇情人物與商人不能挑戰）。
  huntable(l, sim = null) {
    if (!(l instanceof Npc) || l.sim || l.dead || !l.env || l.isFatima) return false;
    if (l.master) return sim ? sim.level < l.level : true;
    if (l.shop || (l.level || 0) > 50) return false;
    return !this.world.d.combat.isProtected(l);
  },

  // 玩家把兵器／防裝交給模擬玩家：空著就裝備；比身上好的才替換，較差或同級的不收。
  // 換下的舊裝備留在模擬玩家的包袱裡（陣亡時一併掉出）；贈裝只影響本次生成，重生後恢復原本門派裝備。
  giveGear(player, npc, it) {
    const w = this.world;
    const I = w.d.items;
    if (!I?.isGear(it)) return false;
    if (npc.isFighting()) {
      player.tell(`${npc.name}正忙著交手，沒空理你。\n`);
      return true;
    }
    const slot = it.weapon ? 'weapon' : it.armor.slot;
    const cur = npc.equip[slot] || null;
    if (cur && !I.betterGear(it, cur)) {
      player.tell(`${npc.name}看了看${it.short()}，搖了搖頭：「我身上的${cur.name}比較稱手。」\n`);
      return true;
    }
    it.moveTo(npc);
    if (cur) {
      cur.equipped = null;
      delete npc.equip[slot];
    }
    npc.equip[slot] = it;
    it.equipped = slot;
    const verb = slot === 'weapon' ? '握起' : '穿上';
    player.tell(`你把${it.short()}交給${npc.name}；${npc.name}${verb}了它${cur ? `，把${cur.name}收進包袱` : ''}。\n`);
    npc.room()?.broadcast(`${npc.name}接過${it.short()}，${verb}了它${cur ? `，換下${cur.name}` : ''}。\n`, npc, player);
    return true;
  },

  // 夠格結盟討伐：比玩家高 ALLY_GAP 級以上
  worthy(p, l) {
    const S = this.world.d.skills;
    // 師傅要真的有模擬玩家等級比他低才列入；沒有的話列出來也沒有人能挑戰。
    if (l.master && !this.all().some((s) => s.level < l.level)) return false;
    return this.huntable(l) && S.power(l) - S.power(p) >= this.ALLY_GAP;
  },

  // ally targets：玩家所在區域裡所有夠格討伐的敵人（不限距離、不限數量），近的優先、同距離等級高的優先
  candidates(p) {
    const S = this.world.d.skills;
    const zone = p.room()?.zone;
    const dist = this.distances(p);
    return [...this.world.livings]
      .filter((l) => this.worthy(p, l) && l.room()?.zone === zone)
      .sort((a, b) => this.stepsTo(dist, a) - this.stepsTo(dist, b) || S.power(b) - S.power(a));
  },

  // 隔壁有危險警示、但那裡的敵人現在不在（被打倒了，還沒重生）：說明一下，免得以為 ally targets 壞了
  absentDangers(p) {
    const w = this.world;
    const Sv = w.d.service;
    const room = p.room();
    if (!Sv || !room) return [];
    const out = [];
    for (const [dir, to] of Object.entries(room.exits || {})) {
      if (!Sv.dangerFor(p, to)) continue;
      const r = w.room(to);
      const lv = Sv.dangerOf(to);
      const here = r?.livings().some((l) => l instanceof Npc && l.has('aggressive') && this.worthy(p, l));
      if (!here) out.push(`往 ${dir}（${r?.name || to}）的警示敵人（約 ${lv} 級）現在不在那裡——可能剛被打倒或走開了，過一陣子會重生。`);
      else if (r.zone !== room.zone) out.push(`往 ${dir}（${r.name}）的警示敵人在隔壁的區域，ally targets 只列這一區的；走過去再輸入一次就會列出。`);
    }
    return out;
  },

  // 同一間房裡同名的併成一組：[{ l: 代表的那一隻, n: 隻數 }]
  groupTargets(list) {
    const groups = [];
    const byKey = new Map();
    for (const l of list) {
      const k = `${l.name}@${l.room()?.id}`;
      if (byKey.has(k)) byKey.get(k).n++;
      else {
        const g = { l, n: 1 };
        byKey.set(k, g);
        groups.push(g);
      }
    }
    return groups;
  },

  // 列出一串目標並記在玩家身上，之後可以用編號指定。同一間房裡同名的併成一行（×N），編號指向其中一隻
  targetListText(p, list, title) {
    const S = this.world.d.skills;
    const dist = this.distances(p);
    const groups = this.groupTargets(list);
    p.allyTargets = groups.map((g) => g.l);
    const L = [title];
    groups.forEach(({ l, n }, i) => {
      const steps = this.stepsTo(dist, l);
      const where = `${l.room()?.name || '？'}${l.room()?.zone !== p.room()?.zone ? `（${this.world.zones.get(l.room()?.zone)?.world?.name || this.world.zones.get(l.room()?.zone)?.name || ''}）` : ''}`;
      const ok = this.worthy(p, l) ? '' : '　{YEL}（不夠格：沒有比你高 5 級以上，或不能討伐）{NOR}';
      L.push(`  ${pad(`${i + 1}.`, 5)}${pad(`${l.name}${n > 1 ? ` ×${n}` : ''}`, 16)}${pad(`${this.world.d.leveling.shownLevel(l)} 級`, 8)}${pad(this.stepsText(steps), 10)}${where}${ok}`);
    });
    L.push('用 ally 〈模擬玩家〉 〈編號〉 指定目標，例如 ally ' + `${this.all().find((s) => s.room() === p.room())?.ids?.[0] || '〈模擬玩家〉'} 1。`);
    return L.join('\n') + '\n';
  },

  // 解析 ally 的目標：編號（上一次列表）、名字（可以只打一部分）。
  // 回傳 { target } 或 { text }（要玩家再挑一次的列表）或 { error }
  resolveTarget(p, word) {
    word = String(word || '').trim();
    if (!word) return { error: '用法：ally 〈模擬玩家〉 〈目標名稱或編號〉（ally targets 列出附近可以討伐的敵人）' };
    if (/^\d+$/.test(word)) {
      const list = p.allyTargets || this.groupTargets(this.candidates(p)).map((g) => g.l);
      const t = list[Number(word) - 1];
      if (!t) return { error: `沒有第 ${word} 個目標。先用 ally targets 看清單。` };
      if (t.dead || !t.env) return { error: `第 ${word} 個目標（${t.name}）已經不在了，請重新 ally targets。` };
      return { target: t };
    }
    const low = word.toLowerCase();
    const all = [...this.world.livings].filter((l) => l instanceof Npc && !l.sim && !l.dead && l.env);
    const exact = all.filter((l) => l.name === word || (l.ids || []).some((x) => String(x).toLowerCase() === low));
    const matches = exact.length ? exact : all.filter((l) => l.name.includes(word) || (l.ids || []).some((x) => String(x).toLowerCase().includes(low)));
    if (!matches.length) return { error: `找不到「${word}」這個討伐目標。（ally targets 列出附近可以討伐的敵人）` };
    const dist = this.distances(p);
    const S = this.world.d.skills;
    const sorted = matches.sort((a, b) => this.stepsTo(dist, a) - this.stepsTo(dist, b) || S.power(b) - S.power(a));
    // 全都是同一種（同名）：挑最近的那一隻
    if (new Set(sorted.map((l) => l.name)).size === 1) return { target: sorted[0] };
    return { text: this.targetListText(p, sorted.slice(0, 15), `{HIY}符合「${word}」的不只一個，請用編號指定：{NOR}`) };
  },

  // 回傳錯誤訊息或 null
  allyCheck(p, sim, target) {
    const S = this.world.d.skills;
    if (!sim?.sim) return '只能和模擬玩家結盟。';
    if (sim.room() !== p.room()) return `${sim.name}不在這裡。`;
    if (sim.ally && sim.ally.leader !== p) return `${sim.name}已經和${sim.ally.leader.name}結盟了。`;
    if (sim.ally?.leader === p) return `${sim.name}已經是你的盟友了。`;
    if (!target) return '找不到這個討伐目標。';
    if (this.world.d.combat.isProtected(target) || target.isFatima) return `${target.name}不是能討伐的對象。`;
    if (target.master) {
      if (!(sim.level < target.level)) return `${target.name}（${target.level} 級）沒有比${sim.name}（${sim.level} 級）高；模擬玩家只能挑戰等級比自己高的師傅。`;
    } else if (target.shop || (target.level || 0) > 50) {
      return `${target.name}是 50 級以上的高階對手或商人，模擬玩家不能挑戰。`;
    }
    const gap = S.power(target) - S.power(p);
    if (gap < this.ALLY_GAP) return `${target.name}（${this.world.d.leveling.shownLevel(target)} 級）沒有比你（${this.world.d.leveling.shownLevel(p)} 級）高 ${this.ALLY_GAP} 級以上，自己來吧。`;
    if (target.dead || !target.env) return `${target.name}已經不在了，請重新 ally targets 選目標。`;
    const cur = this.alliance(p);
    if (cur && cur.sims.length >= this.MAX_ALLIES) return `你最多只能和 ${this.MAX_ALLIES} 名模擬玩家結盟。`;
    return null;
  },

  join(p, sim, target) {
    const S = this.world.d.skills;
    const err = this.allyCheck(p, sim, target);
    if (err) return err;
    sim.ally = { leader: p, target };
    sim.leader = p;
    p.allyLastTarget = target;
    if (!p.followers.includes(sim)) p.followers.push(sim);
    sim.say(`討伐${target.name}？好，算我一份！${p.name}，你往哪走我就跟到哪。`);
    const steps = this.stepsText(this.stepsTo(this.distances(p), target));
    p.tell(`{HIG}${sim.name}（${this.world.d.leveling.shownLevel(sim)} 級）答應和你結盟，討伐${target.name}（${this.world.d.leveling.shownLevel(target)} 級，在「${target.room()?.name || '？'}」，距離 ${steps}）。你打架時盟友都會出手，目標倒下後負責該目標的盟友會自動離去。{NOR}\n`);
    this.world.d.channel?.news(`${p.name}與模擬玩家${sim.name}結盟，誓要討伐${target.name}（${this.world.d.leveling.shownLevel(target)} 級）！`, '{HIG}');
    return null;
  },

  // 單一盟友離開（陣亡、解散、任務完成）
  leave(sim, why) {
    const p = sim.ally?.leader;
    sim.ally = null;
    // 解除後立刻停手：不然已解除的盟友仍可能打死其他目標，擊殺不會算到盟主頭上
    this.world.d.combat.stopAll(sim);
    if (p) p.followers = p.followers.filter((x) => x !== sim);
    if (sim.leader === p) sim.leader = null;
    if (why === '陣亡' && p && !this.alliance(p)) p.tell('{YEL}你的盟友都倒下了，結盟解除。{NOR}\n');
  },

  // 盟友各自回到原本的練功路線
  sendHome(sim) {
    if (!sim.env || sim.dead) return;
    const sect = this.sect(sim.sim?.sect);
    const room = sim.room();
    if (!sect || this.inRegion(sect, room)) return;
    const back = this.rng.pick(this.region(sect));
    if (!back) return;
    this.world.d.combat.stopAll(sim);
    this.world.d.move.teleport(sim, back, `${sim.name}拱了拱手，轉身離去。\n`, `${sim.name}走了過來，看樣子是回來繼續練功的。\n`);
  },

  dissolve(p, why = 'dismiss') {
    const cur = this.alliance(p);
    if (!cur) return false;
    for (const s of cur.sims) {
      this.leave(s, why);
      if (why === 'dismiss') s.say?.('既然如此，咱們就此別過，後會有期。');
      this.sendHome(s);
    }
    return true;
  },

  // 討伐目標倒下：任務完成，自動解除結盟
  onTargetDead(t, killer) {
    const S = this.world.d.skills;
    const done = new Map();
    for (const s of this.all()) if (s.ally?.target === t) done.set(s.ally.leader, [...(done.get(s.ally.leader) || []), s]);
    for (const [p, sims] of done) {
      for (const s of sims) {
        this.leave(s, 'done');
        if (s.room() === p.room()) s.say?.(`${t.name}已經伏誅，這一趟痛快！${p.name}，後會有期。`);
        this.sendHome(s);
      }
      const names = sims.map((s) => s.name).join('、');
      const rest = this.alliance(p);
      if (rest) {
        const more = rest.byTarget.map(([x, ss]) => `${x.name}（${ss.map((s) => s.name).join('、')}）`).join('、');
        p.tell(`{HIY}討伐目標${t.name}已經倒下，${names}完成任務離去；其他盟友仍在，目標：${more}。{NOR}\n`);
      } else {
        p.tell(`{HIY}討伐目標${t.name}已經倒下，結盟任務完成，盟友各自回去練功了。{NOR}\n`);
      }
      this.world.d.channel?.news(`${p.name}與模擬玩家${names}聯手討伐${t.name}（${this.world.d.leveling.shownLevel(t)} 級），任務完成！`, '{HIY}');
    }
  },

  // 結盟中的行為：盟主不在了就解散；跟上盟主；盟主打架就出手
  allyAct(npc, room) {
    const w = this.world;
    const { leader, target } = npc.ally;
    if (!leader.env || leader.ghost || !w.players.has(leader.id)) {
      this.leave(npc, 'gone');
      this.sendHome(npc);
      return;
    }
    if (!target.env || target.dead) {
      this.onTargetDead(target, null);
      return;
    }
    const lr = leader.room();
    if (lr !== room) {
      if (lr && lr.zone !== 'ghost') w.d.move.teleport(npc, lr, `${npc.name}快步跟了上去。\n`, `${npc.name}快步趕了過來，跟在${leader.name}身邊。\n`);
      return;
    }
    const foes = leader.targets.filter((t) => t.room() === room && !t.dead && t !== npc);
    if (!foes.length) return;
    // 盟主開打時，盟友會出手；若自己負責的討伐目標也在同房，一併打它
    const mine = target && target.room() === room && !target.dead && target !== npc ? [target] : [];
    let joined = false;
    for (const t of new Set([...mine, ...foes])) {
      if (npc.targets.includes(t)) continue;
      w.d.combat.startFight(npc, t, 'kill');
      joined = true;
    }
    if (joined) room.broadcast(`${npc.name}大喝一聲：「${leader.name}，我來助你！」搶上前去。\n`, npc);
  },

  // ---------- 師門稱號特權：同門模擬玩家自動結盟助陣 ----------
  // 持有本門專屬師門稱號（且仍是本門弟子）的玩家在同房交手時，同門模擬修士不看等級差、自動結盟出手，
  // 討伐目標為玩家眼前的對手；每位玩家最多 SECT_TITLE_PERKS.maxSectAllies 名同門助陣（計入結盟上限 4 名）。
  sectmateAssist(npc, room) {
    const fam = npc.sim?.sect;
    if (!fam || npc.ally || npc.unconscious > 0 || npc.hp < npc.maxHp * 0.3) return false;
    const famName = FAMILIES[fam]?.name || this.sect(fam)?.name || null;
    for (const p of room.livings()) {
      if (!p.isPlayer || p.ghost || !p.isFighting()) continue;
      if (!holdsSectTitle(p, fam, famName)) continue;
      const foe = (p.targets || []).find((t) => t !== npc && !t.dead && t.env && t.room() === room
        && !t.isPlayer && !t.sim && !this.world.d.combat.isProtected(t));
      if (!foe) continue;
      const cur = this.alliance(p);
      if (cur && cur.sims.length >= this.MAX_ALLIES) continue;
      if ((cur?.sims || []).filter((s) => s.ally?.sect).length >= SECT_TITLE_PERKS.maxSectAllies) continue;
      const title = sectContribTitle(fam, famName);
      npc.ally = { leader: p, target: foe, sect: true };
      npc.leader = p;
      if (!p.followers.includes(npc)) p.followers.push(npc);
      npc.say?.(`${title}在此，同門豈能袖手！${p.name}道友，我來助你！`);
      p.tell(`{HIG}【同門助陣】${famName || ''}同門模擬修士${npc.name}（${this.world.d.leveling.shownLevel(npc)} 級）認出你的師門稱號「${title}」，自動與你結盟，一同討伐${foe.name}。{NOR}\n`);
      this.world.d.combat.startFight(npc, foe, 'kill');
      return true;
    }
    return false;
  },

  // ---------- inspect：完整狀態與可掉落物品 ----------
  statusText(t, me) {
    const w = this.world;
    const S = w.d.skills;
    const I = w.d.items;
    const sect = this.sect(t.sim?.sect);
    const L = [];
    L.push(`{HIY}≡ ${t.name}（${t.ids?.[0] || ''}）的完整狀態 ≡{NOR}`);
    L.push(`門派：${sect?.name || '—'}　身分：模擬玩家　性別：${t.gender === 'female' ? '女' : '男'}　境界：${REALMS[t.realm]?.name || '凡人'}`);
    L.push(`等級：${this.world.d.leveling.shownLevel(t)}（你 ${this.world.d.leveling.shownLevel(me)}）　勝算：${w.d.combat.winText(me, t)}　狀態：${t.isFighting() ? `正在和${t.targets.map((x) => x.name).join('、')}交手` : t.unconscious > 0 ? '昏迷' : t.ally ? '隨盟主行動' : '閒逛練功'}`);
    L.push(t.ally ? `{HIG}結盟：與${t.ally.leader.name}結盟，討伐${t.ally.target.name}（${this.world.d.leveling.shownLevel(t.ally.target)} 級）{NOR}` : `結盟：無（ally ${t.ids?.[0] || t.name} 〈目標〉 可以邀他討伐比你高 ${this.ALLY_GAP} 級以上的敵人）`);
    L.push(`氣血：${t.hp}/${t.maxHp}　精神：${t.jing}/${t.maxJing}　內力：${t.neili}/${t.maxNeili}`);
    L.push(`膂力 ${t.attrs.str}　悟性 ${t.attrs.int}　根骨 ${t.attrs.con}　身法 ${t.attrs.dex}　福緣 ${t.attrs.luck}`);
    const area = sect ? this.zonesOf(sect).map((z) => w.zones.get(z)?.world?.name || w.zones.get(z)?.name).filter(Boolean) : [];
    L.push(`所在：${t.room()?.name || '—'}（活動範圍：${area.length > 3 ? `${area.slice(0, 3).join('、')}等 ${area.length} 個區域` : area.join('、')}）`);
    L.push('{HIY}〔武功〕{NOR}');
    for (const k of Object.keys(t.skills)) {
      const used = S.enabledAs(t, k).filter((c) => c !== k).map((c) => S.name(c));
      L.push(`  ${pad(S.name(k), 14)}${pad(`${t.skills[k]} 級`, 8)}${used.length ? `{HIC}← 激發為${used.join('、')}{NOR}` : ''}`);
    }
    const fs = S.list(t, 'force');
    if (fs.length) L.push(`  內功突破加成 ${S.forceBest(t, 'breakthrough', 0)}%　同門加成：${fs.map((f) => S.forceSchoolName(f)).filter(Boolean).join('、') || '—'}`);
    L.push('{HIY}〔裝備與隨身〕{NOR}（死後全部留在屍體裡）');
    const gear = t.inv.filter((o) => !o.isLiving);
    if (!gear.length) L.push('  （身無長物）');
    const SLOT = { weapon: '兵器', body: '身上', head: '頭上', feet: '腳上', hands: '手上', accessory: '飾品', legs: '腿上', waist: '腰間' };
    for (const it of gear) L.push(`  ${it.equipped ? `{CYN}[${SLOT[it.equipped] || it.equipped}]{NOR} ` : ''}${it.short ? it.short() : it.name}${I?.isGear?.(it) ? `　${I.stats(it)}` : ''}`);
    L.push(`  星團幣 ${t.gold || 0} 枚`);
    L.push('{HIY}〔可掉落物品〕{NOR}');
    for (const d of t.drops || []) {
      const p = w.protos.get(w.resolveId(t.proto?.zone || 'sim', d.item));
      if (!p) continue;
      const teach = p.book ? `（研讀可學 ${S.name(p.book.skill)}）` : '';
      L.push(`  ${pad(p.name, 20)}${Math.round(Math.min(1, d.chance ?? 1) * 100)}%${teach}`);
    }
    L.push('  另有機會掉落：獸肉／乾糧、金創藥或回氣丹（一般怪物的掉落規則）');
    L.push('{CYN}模擬玩家不會主動攻擊你；被打倒時會公告，屍體可以 loot 撿取。{NOR}');
    return L.join('\n') + '\n';
  },

  // inspect：預設列出你所在區域的模擬玩家；all（inspect list）列出全世界
  listText(me, all = false) {
    const S = this.world.d.skills;
    const zone = me.room()?.zone;
    const dist = this.distances(me);
    const here = this.all().filter((s) => s.room()?.zone === zone);
    const list = (all ? this.all() : here)
      .sort((a, b) => (a.room()?.zone === zone ? 0 : 1) - (b.room()?.zone === zone ? 0 : 1) || this.stepsTo(dist, a) - this.stepsTo(dist, b));
    const zname = this.world.zones.get(zone)?.world?.name || this.world.zones.get(zone)?.name || '這裡';
    if (!list.length) return all ? '目前沒有模擬玩家在活動。\n' : `「${zname}」這一區現在沒有模擬玩家。輸入 inspect list 看全世界的模擬玩家在哪裡。\n`;
    const L = [all
      ? `{HIY}全世界活動中的模擬玩家 ${list.length} 名（inspect 〈名字〉 查看完整狀態）：{NOR}`
      : `{HIY}「${zname}」這一區的模擬玩家 ${list.length} 名（近的在前；inspect list 看全世界，inspect 〈名字〉 查看完整狀態）：{NOR}`];
    for (const t of list) {
      const z = this.world.zones.get(t.room()?.zone);
      L.push(`  ${pad(t.name, 8)}${pad(this.sect(t.sim?.sect)?.name || '', 14)}${pad(`${this.world.d.leveling.shownLevel(t)} 級`, 8)}${z?.world?.name || z?.name || ''}・${t.room()?.name || ''}${t.isFighting() ? '（交手中）' : ''}`);
    }
    return L.join('\n') + '\n';
  },
};
