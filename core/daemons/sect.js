// SECT_D：師門索引與查詢層（供 sect 指令、help family、nav 尋路、UI 師門面板共用）。
// 所有資料由目前世界實際存在的 FAMILIES、師尊 proto、房間、w.content.skills 動態組裝並快取：
// - shared 世界：人界各派（＋已 install 靈界時的 22 派）
// - 純三界（w.pureLingjie）：人界 25 派（4 門）＋靈界 22 派（4 門）＋仙界 17 派（3 門），合計 11 門。

import { swallow } from '../optional.js';
import {
  FAMILIES, EXTRA_SECT_WORLDS, SECT_TOTAL_SLOTS, TOTAL_SECT_SLOTS,
  LINGJIE_WORLD_REGION, LINGJIE_SECT_SLOTS, RENJIE_WORLD_REGION, RENJIE_SECT_SLOTS,
  XIANJIE_WORLD_REGION, XIANJIE_SECT_SLOTS, SANJIE_TOTAL_SECT_SLOTS,
  isRenjieWorldRegion, normalizeSectRegion, normalizeRenjieFamilyWorlds, sectLimit,
} from '../realms.js';
import LODGES from '../content/lodges.js';
import { LINGJIE_SECT_MASTERS } from '../content/lingjie-sects.js';
import { sectContribTitle } from '../content/sect-titles.js';

export const SECT_CONTRIB_COSTS = Object.freeze({ rank2: 20, manual: 12, token: 8, comet: 6, title: 30 });

const CAT_LABEL = {
  force: '內功', unarmed: '拳腳', sword: '劍法', blade: '刀法', staff: '棍／槍',
  dodge: '輕功', parry: '招架', spells: '法術', throwing: '暗器', dagger: '短兵',
};

const isLingjieFamily = (id) => String(id || '').startsWith('lj-');
const LINGJIE_MASTER_BY_FAMILY = Object.freeze(Object.fromEntries(
  LINGJIE_SECT_MASTERS.map((m) => [m.family, m.masterId]),
));

// v126：三界門派與師尊 NPC 建立後，依 proto.master.family 反向歸戶，
// 回填該派代表師尊（rank1／掌門）的 full proto id；先看 FAMILIES.master／
// 靈界師尊表／人界 -leader，再退回 rank1 清單首位。
function pickSectMasterId(famId, famDef, masters = [], rank1 = []) {
  const pool = rank1.length ? rank1 : masters;
  if (!pool.length) return null;
  const byId = (wanted) => (wanted
    ? pool.find((m) => m.id === wanted || String(m.id).endsWith(`/${wanted}`))
    : null);
  const canonical = byId(famDef?.master)
    || byId(LINGJIE_MASTER_BY_FAMILY[famId])
    || byId(`${famId}-leader`)
    || pool.find((m) => String(m.id).endsWith('-leader'));
  return canonical?.id || pool[0]?.id || null;
}

export default {
  init(world) {
    this.world = world;
    this._cache = null;
    this._cacheKey = '';
  },

  _skillPerforms(skillDef) {
    const out = [];
    for (const [key, pf] of Object.entries(skillDef?.performs || {})) {
      if (!pf?.name) continue;
      out.push({
        key,
        name: pf.name,
        kind: pf.kind || 'dmg',
        cost: Number(pf.cost) || 0,
        minLevel: Number(pf.minLevel) || 1,
      });
    }
    return out;
  },

  // 尋路用的交通說明；v2.2 靈界八板塊同屬「凡人修仙傳・靈界篇」，不可被誤判為星團本土。
  // v129：人界（w-renjie-*）／靈界（w-lingjie-*）／仙界（w-xianjie-*）各回傳對應大界名與名額（4／4／3）。
  transportInfo(roomId) {
    const w = this.world;
    const nav = w?.d?.nav;
    if (!roomId || !nav) return { kind: 'local', label: '未知', cmd: null, planetName: '星團' };
    const zoneId = String(roomId).split('/')[0];
    const sanjie = zoneId.startsWith('w-renjie-')
      ? { key: 'renjie', label: '人界', world: RENJIE_WORLD_REGION, slots: RENJIE_SECT_SLOTS }
      : zoneId.startsWith('w-lingjie-')
        ? { key: 'lingjie', label: '靈界', world: LINGJIE_WORLD_REGION, slots: LINGJIE_SECT_SLOTS }
        : zoneId.startsWith('w-xianjie-')
          ? { key: 'xianjie', label: '仙界', world: XIANJIE_WORLD_REGION, slots: XIANJIE_SECT_SLOTS }
          : null;
    if (sanjie) {
      // 純三界世界以傳送陣 travel 直達；共享舊世界（有星門大廳）才走星門 portal。
      const pure = w.pureLingjie === true || !w.rooms?.has('gate/hall');
      return {
        kind: 'portal',
        label: pure
          ? `${sanjie.label}「${sanjie.world}」傳送陣（travel 直達；本界師門名額 ${sanjie.slots} 門）`
          : `異界「${sanjie.world}」（星門 portal ${sanjie.key}）`,
        cmd: pure ? null : `portal ${sanjie.key}`,
        key: sanjie.key,
        planetName: sanjie.world,
      };
    }
    const p = nav.planet(roomId);
    const planetName = nav.planetName(p) || '星團';
    if (p === 'delta') {
      return { kind: 'delta', label: '星團本土（可直接 travel）', cmd: null, planetName };
    }
    if (String(p).startsWith('world:')) {
      const zone = String(p).slice(6);
      const wInfo = (nav.worlds?.() || []).find((x) => x.zone === zone);
      const key = wInfo?.key || zone.replace(/^w-/, '');
      return {
        kind: 'portal',
        label: `異界「${planetName}」（星門 portal ${key}）`,
        cmd: `portal ${key}`,
        key,
        planetName,
      };
    }
    return {
      kind: 'fly',
      label: `外星系「${planetName}」（星港 fly ${p}）`,
      cmd: `fly ${p}`,
      key: p,
      planetName,
    };
  },

  _buildIndex() {
    const w = this.world;
    normalizeRenjieFamilyWorlds();
    const skills = w.content?.skills || {};
    const key = `${w.protos.size}:${w.rooms.size}:${Object.keys(skills).length}:${Object.keys(FAMILIES).length}`;
    if (this._cache && this._cacheKey === key) return this._cache;

    const nav = w.d.nav;
    // v129：三界順序固定（人界→靈界→仙界），再排其他舊世界（星團等）。
    const navNames = (nav?.worlds?.() || []).map((x) => normalizeSectRegion(x.name));
    const worldOrder = [...new Set([
      RENJIE_WORLD_REGION, LINGJIE_WORLD_REGION, XIANJIE_WORLD_REGION, '星團', ...navNames,
    ])];
    const orderIdx = (worldName) => {
      const idx = worldOrder.indexOf(normalizeSectRegion(worldName));
      return idx >= 0 ? idx : worldOrder.length;
    };

    // 先依 family 整理目前世界實際存在的師尊 proto。
    // 關鍵：純靈界不載入人界 zone／NPC；FAMILIES 即使曾被其他世界併入靈界條目，
    // 也必須以「本世界有哪些師尊／房間」為準，避免 shared 或純靈界互相污染。
    const mastersByFamily = new Map();
    for (const proto of w.protos.values()) {
      if (proto.kind !== 'npc' || !proto.master || proto.master.public) continue;
      const fid = proto.master.family;
      if (!fid) continue;
      if (!mastersByFamily.has(fid)) mastersByFamily.set(fid, []);
      mastersByFamily.get(fid).push(proto);
    }

    // 整理每個門派對應的道具／秘笈／信物（以 book.skill 的 family 與 id 前綴對應）。
    const itemsByFamily = new Map();
    const pushItem = (fid, proto) => {
      if (!fid || !proto) return;
      if (!itemsByFamily.has(fid)) itemsByFamily.set(fid, new Map());
      itemsByFamily.get(fid).set(proto.id, proto);
    };
    const famEntries = Object.entries(FAMILIES);
    for (const proto of w.protos.values()) {
      if (proto.kind !== 'item') continue;
      const pid = String(proto.id);
      if (proto.book?.skill) {
        const sk = skills[proto.book.skill];
        if (sk?.family && FAMILIES[sk.family]) pushItem(sk.family, proto);
        else if (sk?.school && FAMILIES[sk.school]) pushItem(sk.school, proto);
      }
      for (const [fid, fam] of famEntries) {
        const zoneId = (fam.home || '').split('/')[0];
        if (!zoneId) continue;
        const shortFid = fid.replace(/^fr-/, '');
        if (pid.startsWith(`${zoneId}/${fid}-`) || (shortFid !== fid && pid.startsWith(`${zoneId}/${shortFid}-`))) {
          pushItem(fid, proto);
        }
      }
    }

    const list = [];
    const byId = new Map();
    for (const [id, fam] of famEntries) {
      const rawMasters = mastersByFamily.get(id) || [];
      const hasHome = !!(fam.home && w.rooms.has(fam.home));
      // 只收本世界實際有師尊或房產的師門：純靈界只會留下 22 派，shared 則收人界＋已安裝靈界。
      if (!rawMasters.length && !hasHome) continue;

      const worldName = normalizeSectRegion(fam.world || '星團');
      const masters = rawMasters.map((mp) => {
        const roomId = nav?.spawnRoomOf?.(mp.id) || fam.home || null;
        const roomName = roomId ? (w.room(roomId)?.name || roomId) : '未知';
        const rank = mp.master.rank === 2 ? 2 : 1;
        const ids = Array.isArray(mp.ids) && mp.ids.length ? [...mp.ids] : [mp.name];
        const teaches = Object.entries(mp.master.teaches || {}).map(([sid, max]) => {
          const def = skills[sid];
          if (!def) return null;
          return {
            id: sid,
            name: def.name || sid,
            type: def.type || 'special',
            cats: def.cats || [],
            catText: (def.cats || []).map((c) => CAT_LABEL[c] || c).join('／'),
            max: Number(max) || 0,
            performs: this._skillPerforms(def),
          };
        }).filter(Boolean);
        return {
          id: mp.id,
          name: mp.name,
          engName: mp.engName || ids.find((x) => /^[a-z][a-z0-9-]*$/i.test(String(x))) || mp.name,
          ids,
          rank,
          level: mp.level || 1,
          minExp: mp.master.minExp || 0,
          minContrib: mp.master.minContrib ?? (rank === 2 ? SECT_CONTRIB_COSTS.rank2 : 0),
          roomId,
          roomName,
          transport: this.transportInfo(roomId),
          teaches,
          drops: (mp.drops || [])
            .map((d) => w.resolveId(mp.zone, d.item))
            .filter((ref) => ref && w.protos.has(ref)),
        };
      }).sort((a, b) => (a.rank - b.rank) || (a.level - b.level));

      const rank1 = masters.filter((m) => m.rank !== 2);
      const rank2 = masters.filter((m) => m.rank === 2);

      // 彙整本派武功（含內功、師父傳授與歸屬 family 的特殊武學）。
      const skillMap = new Map();
      const upsertSkill = (sid, patch = {}) => {
        const def = skills[sid];
        if (!def) return;
        const cur = skillMap.get(sid) || {
          id: sid,
          name: def.name || sid,
          type: def.type || 'special',
          cats: def.cats || [],
          catText: (def.cats || []).map((c) => CAT_LABEL[c] || c).join('／'),
          desc: def.desc || '',
          max: 0,
          rankRequired: 1,
          learnedFrom: [],
          performs: this._skillPerforms(def),
          isFamilyForce: sid === fam.force,
        };
        if ((patch.max || 0) > cur.max) cur.max = patch.max;
        if (patch.rankRequired && (!cur.learnedFrom.length || patch.rankRequired < cur.rankRequired)) {
          cur.rankRequired = patch.rankRequired;
        }
        if (patch.masterName && !cur.learnedFrom.includes(patch.masterName)) cur.learnedFrom.push(patch.masterName);
        skillMap.set(sid, cur);
      };
      if (fam.force) upsertSkill(fam.force, { isFamilyForce: true });
      for (const m of masters) {
        for (const t of m.teaches) {
          const def = skills[t.id];
          if (def?.type === 'basic') continue;
          // 以師尊實際傳授為準：靈界各派會傳授跨家族／人界來源的鎮派武學（如太一門教太一純陽訣、
          // 青元宮教青元劍訣），不可因 def.family 不是本派 id 就漏列。
          upsertSkill(t.id, { max: t.max, rankRequired: m.rank, masterName: m.name });
        }
      }
      for (const [sid, def] of Object.entries(skills)) {
        if (def?.family === id) upsertSkill(sid);
      }

      // 整理休息處（人界師門有 LODGES；靈界目前無此資料時為 null）。
      let lodge = null;
      for (const rid of [fam.home, ...masters.map((m) => m.roomId)]) {
        if (rid && LODGES[rid]) {
          lodge = { roomId: rid, roomName: w.room(rid)?.name || rid, ...LODGES[rid] };
          break;
        }
      }

      // 整理門派物品。
      const collected = itemsByFamily.get(id) || new Map();
      const masterDropIds = new Set();
      for (const m of masters) {
        for (const dropId of m.drops) {
          masterDropIds.add(dropId);
          const dp = w.protos.get(dropId);
          if (dp) collected.set(dropId, dp);
        }
      }
      const itemsAll = [...collected.values()].map((it) => ({
        id: it.id,
        name: it.name,
        type: it.type || 'misc',
        value: it.value || 0,
        bookSkill: it.book?.skill || null,
      }));
      const isGen = (x) => !!w.protos.get(x.id)?._generatedManual;
      const manual = itemsAll.find((x) => x.type === 'book' && x.bookSkill === fam.force && !isGen(x))
        || itemsAll.find((x) => x.type === 'book' && masterDropIds.has(x.id) && !isGen(x))
        || itemsAll.find((x) => x.type === 'book' && !isGen(x))
        || itemsAll.find((x) => x.type === 'book' && x.bookSkill === fam.force)
        || itemsAll.find((x) => x.type === 'book' && masterDropIds.has(x.id))
        || itemsAll.find((x) => x.type === 'book')
        || null;
      const token = itemsAll.find((x) => x.type === 'misc' && /token|徽|令|印|牌|佛珠|布袋|玉符|玉佩|信物/.test(`${x.name} ${x.id}`))
        || itemsAll.find((x) => x.type === 'misc')
        || null;
      const gear = itemsAll.filter((x) => x.type === 'weapon' || x.type === 'armor');

      const forceDef = fam.force ? skills[fam.force] : null;
      const primaryRoomId = rank1[0]?.roomId || rank2[0]?.roomId || fam.home || null;
      const masterId = pickSectMasterId(id, fam, masters, rank1);
      const masterInfo = masters.find((m) => m.id === masterId) || null;
      const entry = {
        id,
        name: fam.name,
        world: worldName,
        alignment: fam.alignment || null,
        desc: fam.desc || fam.feature || '',
        feature: fam.feature || null,
        roots: Array.isArray(fam.roots) ? fam.roots : null,
        ranks: fam.ranks || [],
        force: fam.force ? { id: fam.force, name: forceDef?.name || fam.force, desc: forceDef?.desc || '' } : null,
        home: fam.home || null,
        homeName: fam.home ? (w.room(fam.home)?.name || fam.home) : null,
        primaryRoomId,
        primaryRoomName: primaryRoomId ? (w.room(primaryRoomId)?.name || primaryRoomId) : '未知',
        transport: this.transportInfo(primaryRoomId),
        master: masterId,
        masterName: masterInfo?.name || fam.masterName || null,
        masterRoomId: masterInfo?.roomId || null,
        lodge,
        masters,
        rank1,
        rank2,
        skills: [...skillMap.values()].sort((a, b) => Number(b.isFamilyForce) - Number(a.isFamilyForce) || a.rankRequired - b.rankRequired),
        items: { manual, token, gear, all: itemsAll },
        title: sectContribTitle(id, fam.name),
        limit: sectLimit(worldName),
        isLingjie: isLingjieFamily(id),
      };
      list.push(entry);
      byId.set(id, entry);
    }

    // 同世界內維持 FAMILIES 定義順序（靈界 22 派即規格表順序）。
    list.sort((a, b) => orderIdx(a.world) - orderIdx(b.world));
    const worldsMap = new Map();
    for (const s of list) {
      if (!worldsMap.has(s.world)) {
        worldsMap.set(s.world, { world: s.world, limit: sectLimit(s.world), sects: [] });
      }
      worldsMap.get(s.world).sects.push(s);
    }

    this._cache = { list, byId, worlds: [...worldsMap.values()] };
    this._cacheKey = key;
    return this._cache;
  },

  all() {
    return this._buildIndex().list;
  },

  get(familyId) {
    if (!familyId) return null;
    const key = String(familyId);
    return this._buildIndex().byId.get(key) || this._buildIndex().byId.get(key.toLowerCase()) || null;
  },

  worlds() {
    return this._buildIndex().worlds;
  },

  // 本世界師門總名額：純三界＝各掛載界 limit 相加（人界 4＋靈界 4＋仙界 3＝11）；
  // shared（人界＋靈界）=TOTAL_SECT_SLOTS 17、未載入靈界的 shared 人界=SECT_TOTAL_SLOTS 13。
  totalSlots() {
    const worlds = this.worlds();
    if (!worlds.length) return 0;
    if (this.world?.pureLingjie) return worlds.reduce((sum, wg) => sum + (wg.limit || 1), 0);
    const hasHuman = worlds.some((wg) => wg.world !== LINGJIE_WORLD_REGION);
    const hasLingjie = worlds.some((wg) => wg.world === LINGJIE_WORLD_REGION);
    if (hasHuman && hasLingjie) return TOTAL_SECT_SLOTS;
    if (hasLingjie) return sectLimit(LINGJIE_WORLD_REGION);
    return SECT_TOTAL_SLOTS;
  },

  // 依關鍵字查世界（支援世界中文名、新舊人界名、w-xxx zone 三界前綴、短名／nav key 與部分關鍵字）。
  findWorld(query) {
    const q = String(query || '').trim();
    if (!q) return null;
    const lower = q.toLowerCase();
    const worlds = this.worlds();
    const exact = worlds.find((wg) => wg.world === q || wg.world.toLowerCase() === lower);
    if (exact) return exact;
    // 舊人界大界名（少「傳」字）雙向相容。
    if (isRenjieWorldRegion(q)) return worlds.find((wg) => wg.world === RENJIE_WORLD_REGION) || null;
    const navWorld = (this.world?.d?.nav?.worlds?.() || []).find((nw) => nw.key?.toLowerCase() === lower
      || nw.zone?.toLowerCase() === lower || nw.name === q || nw.name?.toLowerCase() === lower);
    if (navWorld) {
      const hit = worlds.find((wg) => wg.world === navWorld.name || wg.world === normalizeSectRegion(navWorld.name));
      if (hit) return hit;
    }
    // v129：三界板塊前綴（w-renjie-／w-lingjie-／w-xianjie-）一律對應對應大界師門一覽。
    if (q.startsWith('w-renjie-')) return worlds.find((wg) => wg.world === RENJIE_WORLD_REGION) || null;
    if (q.startsWith('w-lingjie-')) return worlds.find((wg) => wg.world === LINGJIE_WORLD_REGION) || null;
    if (q.startsWith('w-xianjie-')) return worlds.find((wg) => wg.world === XIANJIE_WORLD_REGION) || null;
    // 短名：人界／靈界／仙界（含「篇」）。
    const shortWorld = {
      人界: RENJIE_WORLD_REGION, 人界篇: RENJIE_WORLD_REGION,
      靈界: LINGJIE_WORLD_REGION, 靈界篇: LINGJIE_WORLD_REGION,
      仙界: XIANJIE_WORLD_REGION, 仙界篇: XIANJIE_WORLD_REGION,
    }[q];
    if (shortWorld) return worlds.find((wg) => wg.world === shortWorld) || null;
    const part = worlds.filter((wg) => wg.world.includes(q) || wg.world.toLowerCase().includes(lower));
    return part.length === 1 ? part[0] : null;
  },

  // 依門派 id / 門派名 / 師父名 / 師父 proto id / 英文代號查詢師門。
  // 回傳 { sect, matches, matchedMaster }。
  find(query) {
    const q = String(query || '').trim();
    if (!q) return { sect: null, matches: [], matchedMaster: null };
    const lower = q.toLowerCase();
    const list = this.all();

    // 1. 精確匹配 familyId 或門派名稱
    const exactSect = list.find((s) => s.id.toLowerCase() === lower || s.name === q);
    if (exactSect) return { sect: exactSect, matches: [exactSect], matchedMaster: null };

    // 2. 精確匹配師父名稱／proto id／英文代號（先本名／id，再查別名 ids；三界排序後不讓他人道侶別名搶先）
    for (const strict of [true, false]) {
      for (const s of list) {
        const m = s.masters.find((mm) => mm.name === q
          || String(mm.id).toLowerCase() === lower
          || String(mm.engName || '').toLowerCase() === lower
          || (!strict && (mm.ids || []).some((i) => String(i).toLowerCase() === lower)));
        if (m) return { sect: s, matches: [s], matchedMaster: m };
      }
    }

    // 3. 部分匹配門派名或 id
    const partSects = list.filter((s) => s.name.includes(q) || s.id.toLowerCase().includes(lower));
    if (partSects.length === 1) return { sect: partSects[0], matches: partSects, matchedMaster: null };
    if (partSects.length > 1) return { sect: null, matches: partSects, matchedMaster: null };

    // 4. 部分匹配師父名／英文代號
    const byMaster = [];
    for (const s of list) {
      const m = s.masters.find((mm) => mm.name.includes(q)
        || String(mm.engName || '').toLowerCase().includes(lower)
        || (mm.ids || []).some((i) => String(i).toLowerCase().includes(lower)));
      if (m) byMaster.push({ sect: s, master: m });
    }
    if (byMaster.length === 1) return { sect: byMaster[0].sect, matches: [byMaster[0].sect], matchedMaster: byMaster[0].master };
    if (byMaster.length > 1) return { sect: null, matches: byMaster.map((x) => x.sect), matchedMaster: null };

    return { sect: null, matches: [], matchedMaster: null };
  },

  // 供 nav.resolve 使用：把門派名／familyId／師父名／師父 id 解析成房間 ID。
  resolveRoom(word, herePlanet = null) {
    const q = String(word || '').trim();
    if (!q) return null;
    const lower = q.toLowerCase();
    const list = this.all();
    const nav = this.world?.d?.nav;
    const sortByHere = (items, roomOf) => [...items].sort((a, b) => {
      const ra = roomOf(a);
      const rb = roomOf(b);
      const pa = ra && nav ? nav.planet(ra) === herePlanet : false;
      const pb = rb && nav ? nav.planet(rb) === herePlanet : false;
      return Number(pb) - Number(pa);
    });

    // 精確門派
    const exactSect = list.find((s) => s.id.toLowerCase() === lower || s.name === q);
    if (exactSect?.primaryRoomId) return exactSect.primaryRoomId;

    // 精確師父（可能同世界或跨世界有師父）
    const exactMasters = [];
    for (const s of list) {
      for (const m of s.masters) {
        if (m.name === q || String(m.id).toLowerCase() === lower || String(m.engName || '').toLowerCase() === lower
          || (m.ids || []).some((i) => String(i).toLowerCase() === lower)) {
          exactMasters.push(m);
        }
      }
    }
    if (exactMasters.length) {
      const picked = sortByHere(exactMasters, (m) => m.roomId)[0];
      if (picked?.roomId) return picked.roomId;
    }

    // 部分門派
    const partSects = sortByHere(
      list.filter((s) => s.name.includes(q) || s.id.toLowerCase().includes(lower)),
      (s) => s.primaryRoomId,
    );
    if (partSects[0]?.primaryRoomId) return partSects[0].primaryRoomId;

    // 部分師父
    const partMasters = [];
    for (const s of list) {
      for (const m of s.masters) {
        if (m.name.includes(q) || String(m.engName || '').toLowerCase().includes(lower)) partMasters.push(m);
      }
    }
    if (partMasters.length) {
      const picked = sortByHere(partMasters, (m) => m.roomId)[0];
      if (picked?.roomId) return picked.roomId;
    }
    return null;
  },

  // 簡要規則摘要（help family 無參數模式使用，避免洗版）。
  rulesSummary(me) {
    const joined = me?.sectList?.() || [];
    const worlds = this.worlds();
    const total = this.totalSlots();
    const pure = this.world?.pureLingjie === true;
    const singleCount = worlds.filter((wg) => wg.limit === 1).length;
    const extras = EXTRA_SECT_WORLDS.filter((world) => worlds.some((wg) => wg.world === world));
    const lingjie = worlds.find((wg) => wg.world === LINGJIE_WORLD_REGION);
    const renjie = worlds.find((wg) => wg.world === RENJIE_WORLD_REGION);
    const xianjie = worlds.find((wg) => wg.world === XIANJIE_WORLD_REGION);
    const crystalName = this.world?.pureLingjie ? '靈汐晶' : '彗星碎晶';
    const quotaParts = [];
    const sanjie = [renjie, lingjie, xianjie].filter(Boolean);
    if (pure && sanjie.length) {
      // 純三界：人界 4 門、靈界 4 門、仙界 3 門，三界合計最多 11 門（依實際掛載界動態）。
      const parts = [];
      if (renjie) parts.push(`人界 ${renjie.limit} 門`);
      if (lingjie) parts.push(`靈界 ${lingjie.limit} 門`);
      if (xianjie) parts.push(`仙界 ${xianjie.limit} 門`);
      quotaParts.push(`${parts.join('、')}，${sanjie.length === 3 ? '三界合計最多' : '目前合計最多'} ${total} 門`);
    } else {
      if (singleCount) quotaParts.push('星團與多數異界每區可拜 1 門');
      if (extras.length) quotaParts.push(`{HIY}${extras.join('、')}{NOR} 門派較大，各可多拜 1 門（每區最多 2 門）`);
      if (lingjie) quotaParts.push(`{HIY}${LINGJIE_WORLD_REGION}{NOR}可拜 ${lingjie.limit} 門`);
    }
    const quota = quotaParts.join('；');
    return `{HIY}◎ 師門拜師與進階規則摘要 ◎{NOR}
  ・拜師入門：找各派入門師父（rank 1）輸入 {HIW}bai 〈師父〉{NOR}，即可拜入（不限經驗；可 ask 師父 about 拜師）。
  ・名額上限：${quota || '依各世界規定'}；全服最多同時保有 {HIY}${total} 門{NOR}師門（你目前已拜 ${joined.length}/${total} 門）。
  ・二階掌門（若該派有二階師父）：本門師門貢獻達 {HIY}${SECT_CONTRIB_COSTS.rank2} 點{NOR}、經驗達標後再 {HIW}bai 〈掌門〉{NOR}，成為親傳弟子並解鎖高階武學。
  ・師門貢獻：接師門任務（ask 師父 about 任務，可多派同時進行）累積；在師父面前 {HIW}contribute exchange{NOR} 可換秘笈（${SECT_CONTRIB_COSTS.manual}）、信物（${SECT_CONTRIB_COSTS.token}）、${crystalName}（${SECT_CONTRIB_COSTS.comet}）、專屬稱號（${SECT_CONTRIB_COSTS.title}）。
  ・叛師規則：{HIW}betray 〈門派或世界〉 yes{NOR}；原門派已學武功與絕招全部保留，日後亦可重新拜入。

{HIC}▶ 快速查詢各派師父、房間、武功與一鍵尋路：{NOR}
  ・{LINK=sect|cmd}sect{/LINK}                    依世界總覽師門與各區剩餘名額
  ・{HIW}sect 〈世界名〉{NOR}           只列該世界所有師門與師父位置（如：sect ${worlds[0]?.world || '星團'}）
  ・{HIW}sect 〈門派或師父名〉{NOR}     單一師門詳情卡（簡介、師父、房間、武功絕招、裝備、travel 連結）
  ・{HIW}travel 〈門派或師父名〉{NOR}   直接自動導航前往該門派師父所在地
  ・{LINK=sect all|cmd}sect all{/LINK}（或 {HIW}help family all{/LINK}）顯示本世界全部師門文字名單\n`;
  },

  // 給 sect <世界> / sect / sect all 格式化文字輸出。
  formatOverview(me) {
    const worlds = this.worlds();
    const list = this.all();
    const joinedSet = new Set((me?.sectList?.() || []).map((s) => s.family));
    const total = this.totalSlots();
    const pure = this.world?.pureLingjie === true
      || (worlds.length === 1 && worlds[0].world === LINGJIE_WORLD_REGION);
    const sanjie = worlds.filter((wg) => [RENJIE_WORLD_REGION, LINGJIE_WORLD_REGION, XIANJIE_WORLD_REGION].includes(wg.world));
    const title = pure
      ? (sanjie.length > 1 ? '凡人修仙傳・三界師門總覽（人界／靈界／仙界）' : `${sanjie[0]?.world || LINGJIE_WORLD_REGION}・師門總覽`)
      : '星團與九大異界師門總覽';
    let o = `{HIY}◎ ${title}（共 ${list.length} 派，已拜 ${joinedSet.size}/${total} 門）◎{NOR}\n`;
    for (const wg of worlds) {
      const usedInWorld = (me?.sectsInRegion?.(wg.world) || []).length;
      const quotaTag = wg.limit > 1 ? `可拜 ${wg.limit} 門` : '可拜 1 門';
      const usedTag = usedInWorld > 0 ? `｜已拜 ${usedInWorld}/${wg.limit}` : '';
      o += `\n{HIY}▸ ${wg.world}（${wg.sects.length} 派｜${quotaTag}${usedTag}）{NOR}  {LINK=sect ${wg.world}|cmd}篩選本界{/LINK}\n`;
      for (const s of wg.sects) {
        const mark = joinedSet.has(s.id) ? '{HIG}[已拜]{NOR} ' : '       ';
        const r1 = s.rank1.map((m) => m.name).join('、') || '（無）';
        const r2 = s.rank2.map((m) => m.name).join('、') || '（無）';
        const align = s.alignment ? `[${s.alignment}]` : '';
        o += `  ${mark}{LINK=sect ${s.id}|cmd}${s.name}{/LINK}${align}（${s.id}）  入門：${r1} → 掌門：${r2}  〔${s.primaryRoomName}〕\n`;
      }
    }
    o += '\n{CYN}用法：sect 〈世界名〉｜sect 〈門派／師父名〉｜travel 〈門派／師父名〉｜help family 看規則。{NOR}\n';
    return o;
  },

  formatWorld(me, wg) {
    const joinedSet = new Set((me?.sectList?.() || []).map((s) => s.family));
    const used = (me?.sectsInRegion?.(wg.world) || []).length;
    let o = `{HIY}◎ ${wg.world}・師門一覽（共 ${wg.sects.length} 派｜已拜 ${used}/${wg.limit} 門）◎{NOR}\n`;
    for (const s of wg.sects) {
      const mark = joinedSet.has(s.id) ? '{HIG}[已拜]{NOR} ' : '';
      const r1 = s.rank1.map((m) => `${m.name}(Lv${m.level})`).join('、') || '無';
      const r2 = s.rank2.map((m) => `${m.name}(Lv${m.level})`).join('、') || '無';
      o += `\n  ${mark}{HIY}{LINK=sect ${s.id}|cmd}${s.name}{/LINK}{NOR}（${s.id}）${s.alignment ? `【${s.alignment}】` : ''}\n`;
      if (s.desc) o += `    簡介：${s.desc}\n`;
      if (s.roots) o += `    靈根：${s.roots.join('、')}\n`;
      o += `    入門師父：${r1}　二階掌門：${r2}\n`;
      o += `    位置：${s.primaryRoomName}（${s.primaryRoomId || '—'}｜${s.transport.label}）`;
      if (s.primaryRoomId) o += `  {LINK=travel ${s.primaryRoomId}|dir}前往{/LINK} {LINK=path ${s.primaryRoomId}|dir}看路線{/LINK}`;
      o += '\n';
      if (s.force) o += `    內功：${s.force.name}\n`;
    }
    return o;
  },

  formatDetail(me, s, matchedMaster = null) {
    const mem = me?.sectForFamily?.(s.id);
    const usedInWorld = (me?.sectsInRegion?.(s.world) || []).length;
    let o = `{HIY}◎ ${s.name}（${s.id}）◎{NOR}\n`;
    o += `  所屬世界：${s.world}${s.alignment ? `｜陣營：${s.alignment}` : ''}｜本區名額：已拜 ${usedInWorld}/${s.limit} 門\n`;
    o += `  拜入狀態：${mem ? `{HIG}已拜入（師父：${this.world.protos.get(mem.master)?.name || mem.master}｜貢獻 ${mem.contrib}）{NOR}` : '尚未拜入'}\n`;
    if (s.desc) o += `  門派簡介：${s.desc}\n`;
    if (s.feature && s.feature !== s.desc) o += `  門派特色：${s.feature}\n`;
    if (s.roots) o += `  靈根需求：${s.roots.join('、')}\n`;
    if (s.ranks.length) o += `  階級稱號：${s.ranks.join(' → ')}\n`;
    if (s.lodge) {
      o += `  門派休息處：${s.lodge.place}（${s.lodge.roomName}｜${s.lodge.roomId}）\n`;
    }
    if (matchedMaster) {
      o += `  {CYN}（由師父「${matchedMaster.name}」對應至本派）{NOR}\n`;
    }

    o += '\n{HIY}〔師父定位與交通〕{NOR}\n';
    if (!s.masters.length) {
      o += '  （尚無師父資料）\n';
    } else {
      for (const m of s.masters) {
        const tier = m.rank === 2 ? '二階掌門' : '入門師父';
        const req = m.rank === 2 ? `（需貢獻 ${m.minContrib}、經驗 ${m.minExp}）` : '（不限經驗可直接 bai）';
        const navLinks = m.roomId ? `  {LINK=travel ${m.roomId}|dir}前往{/LINK} {LINK=path ${m.roomId}|dir}看路線{/LINK}` : '';
        o += `  ・【${tier}】{HIW}${m.name}{NOR}（Lv${m.level}）${req}\n`;
        o += `    所在房間：${m.roomName}（${m.roomId || '—'}）｜${m.transport.label}${navLinks}\n`;
      }
    }

    o += '\n{HIY}〔傳授武功與絕招〕{NOR}\n';
    if (s.force) {
      o += `  ・【本門內功】{HIC}${s.force.name}{NOR}（${s.force.id}）${s.force.desc ? `：${s.force.desc}` : ''}\n`;
    }
    for (const sk of s.skills) {
      if (sk.isFamilyForce) continue;
      const tier = sk.rankRequired === 2 ? '[二階] ' : '';
      const fromText = sk.learnedFrom.length ? `｜師承：${sk.learnedFrom.join('、')}` : '';
      const maxText = sk.max ? `（上限 ${sk.max} 級）` : '';
      o += `  ・${tier}{HIG}${sk.name}{NOR}（${sk.id}${sk.catText ? `｜${sk.catText}` : ''}）${maxText}${fromText}\n`;
      if (sk.performs.length) {
        o += `    絕招：${sk.performs.map((pf) => `${pf.name}（Lv${pf.minLevel}，內力 ${pf.cost}）`).join('、')}\n`;
      }
    }

    o += '\n{HIY}〔門派道具與貢獻兌換〕{NOR}\n';
    const ex = [];
    if (s.items.manual) ex.push(`秘笈：${s.items.manual.name}（${SECT_CONTRIB_COSTS.manual} 點）`);
    if (s.items.token) ex.push(`信物：${s.items.token.name}（${SECT_CONTRIB_COSTS.token} 點）`);
    ex.push(`${this.world?.pureLingjie ? '靈汐晶' : '彗星碎晶'}（${SECT_CONTRIB_COSTS.comet} 點）`);
    ex.push(`專屬稱號「${s.title}」（${SECT_CONTRIB_COSTS.title} 點）`);
    o += `  ・貢獻兌換（contribute exchange）：${ex.join('、')}\n`;
    if (s.items.gear.length) {
      o += `  ・相關裝備：${s.items.gear.slice(0, 8).map((g) => g.name).join('、')}\n`;
    }
    return o;
  },

  // 殺師即叛師：玩家（或其傀儡／雙修伴侶／靈獸／盟友）以生死搏殺擊殺本門掌門或副手／長老時自動逐出師門。
  forceBetray(player, fam, victim = null) {
    const w = this.world;
    if (!player?.isPlayer || !fam) return false;
    const mem = player.sectForFamily?.(fam);
    if (!mem) return false;
    const famName = FAMILIES[fam]?.name || fam;
    const roleLabel = (victim?.master?.rank === 2 || victim?.proto?.sectRole === 'leader' || victim?.sectRole === 'leader')
      ? '掌門'
      : '副手／長老';
    const victimName = victim?.name || '師門高層';
    player.removeSect?.(fam);
    if (!Array.isArray(player.betrayedSects)) player.betrayedSects = [];
    if (!player.betrayedSects.includes(fam)) player.betrayedSects.push(fam);
    player.betrayals = (Number(player.betrayals) || 0) + 1;
    // 中止該派進行中的師門任務與密函道具。
    for (const qs of w.d.quest?.sectQuestList?.(player) || []) {
      if (qs.family !== fam) continue;
      w.d.quest.dropSectErrandItems?.(player, qs);
      w.d.quest.removeSectQuest?.(player, qs.family);
    }
    const roomName = victim?.room?.()?.name || player.room?.()?.name || '某處';
    player.tell(`{HIR}你親手格殺【${famName}】${roleLabel}【${victimName}】，欺師滅祖，即刻起逐出【${famName}】師門！{NOR}\n`);
    player.tell(`{YEL}已學得的功法、武學與絕招全數保留；你現在已恢復散修身分，可前往他派另投新師。{NOR}\n`);
    w.d.channel?.news?.(`【門派震動】${player.name} 於 ${roomName} 悍然格殺【${famName}】${victimName}，已被逐出師門！`, '{HIR}');
    try { w.d.ui?.push?.(player); } catch (err) { swallow('sect.forceBetray', err); /* 選配 UI */ }
    return true;
  },
};
