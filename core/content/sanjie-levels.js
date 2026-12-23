// M-02：區內等級帶、出身點與第一章路線的主動怪、高等模擬修士的活動範圍。
import { RENJIE_ZONE_META } from './renjie-sects.js';
import { LINGJIE_BLOCKS } from './lingjie-sects.js';
import { XIANJIE_REGIONS } from './xianjie-sects.js';
import { RENJIE_MAINLINE } from './renjie-stories.js';

export const NOVICE_STARTS = Object.freeze(['w-renjie-jingzhou/qixuan-outer-court', 'w-lingjie-mortal/border-town']);
export const ORIGINS = Object.freeze([
  ['w-renjie-jingzhou/qixuan-outer-court', 1], ['w-lingjie-mortal/border-town', 1],
  ['w-lingjie-tianyuan/feisheng-platform', 987], ['w-xianjie-linghuan/luopo-valley', 2027],
]);
export const NOVICE_STEPS = 5;
export const NOVICE_SIM_CAP = 200;
export const BAND_SLACK = 0.2;

export function zoneBand(zone) {
  const meta = [...RENJIE_ZONE_META, ...LINGJIE_BLOCKS, ...XIANJIE_REGIONS].find((m) => m.zone === zone || m.id === zone);
  const m = String(meta?.levels || '').match(/L?(\d+)\D+(\d+)/);
  return m ? [Number(m[1]), Number(m[2])] : null;
}

export function within(w, start, steps) {
  const seen = new Map([[start, 0]]);
  const queue = [start];
  while (queue.length) {
    const id = queue.shift();
    if (seen.get(id) >= steps) continue;
    for (const to of Object.values(w.room(id)?.exits || {})) if (w.room(to) && !seen.has(to)) { seen.set(to, seen.get(id) + 1); queue.push(to); }
  }
  return new Set(seen.keys());
}

function path(w, from, to) {
  const prev = new Map([[from, null]]);
  const queue = [from];
  while (queue.length && !prev.has(to)) {
    const id = queue.shift();
    for (const next of Object.values(w.room(id)?.exits || {})) if (w.room(next) && !prev.has(next)) { prev.set(next, id); queue.push(next); }
  }
  const out = [];
  for (let id = prev.has(to) ? to : null; id; id = prev.get(id)) out.push(id);
  return out;
}

// 通用怪（靈獸、練功對象、渡口守衛）不是劇情人物，等級要落在區帶 ±20% 內。
const generic = (p) => !p.master && !p.shop && !p.sim && !(p.flags || []).some((f) => ['boss', 'main', 'sim', 'guard', 'friendly'].includes(f))
  && ((p.flags || []).includes('animal') || p.title === '靈界修士');

function calmDown(w, proto) {
  if (!(proto?.flags || []).includes('aggressive')) return false;
  proto.flags = proto.flags.filter((f) => f !== 'aggressive');
  for (const l of w.livings.values()) if (l.protoId === proto.id) l.flags?.delete?.('aggressive');
  return true;
}

export function applySanjieLevels(w) {
  const stats = { scaled: 0, calmed: 0, moved: 0 };
  for (const room of w.rooms.values()) {
    const band = zoneBand(room.zone);
    if (!band) continue;
    const zone = w.zones.get(room.zone);
    if (zone) zone.levelBand = band;
    for (const s of room.spawns || []) {
      const p = s.kind === 'npc' ? w.protos.get(s.id) : null;
      if (!p?.level || !generic(p)) continue;
      const lo = Math.ceil(band[0] * (1 - BAND_SLACK));
      const hi = Math.floor(band[1] * (1 + BAND_SLACK));
      const next = Math.min(hi, Math.max(lo, p.level));
      if (next === p.level) continue;
      const ratio = next / p.level;
      p.level = next;
      // 依舊等級注入的分級裝備（手持、穿戴、掉落）拿掉，最後的裝備同步會按新等級重發。
      const tiered = (ref) => /(?:^|\/)(?:lj-gear-|sj-)/.test(String(ref));
      p.drops = (p.drops || []).filter((d) => !tiered(d.item));
      if (tiered(p.weapon)) delete p.weapon;
      if (Array.isArray(p.wear)) p.wear = p.wear.filter((ref) => !tiered(ref));
      for (const l of w.livings.values()) if (l.protoId === p.id) for (const it of [...l.inv]) if (tiered(it.protoId)) it.moveTo(null);
      p.skills = Object.fromEntries(Object.entries(p.skills || {}).map(([k, v]) => [k, Math.max(1, Math.round(v * ratio))]));
      for (const l of w.livings.values()) if (l.protoId === p.id) { l.level = next; l.skills = { ...p.skills }; }
      stats.scaled++;
    }
  }
  // 出身點附近與第一章路上，不放會主動攻擊、又高出太多的怪。
  const calmRoom = (id, limit) => {
    for (const s of w.room(id)?.spawns || []) {
      const p = s.kind === 'npc' ? w.protos.get(s.id) : null;
      if (p && !(p.flags || []).includes('boss') && p.level > limit && calmDown(w, p)) stats.calmed++;
    }
  };
  for (const [start, level] of ORIGINS) for (const id of within(w, start, NOVICE_STEPS)) calmRoom(id, level + 5);
  const chapter = RENJIE_MAINLINE[0];
  let from = NOVICE_STARTS[0];
  for (const to of chapter.rooms) {
    for (const id of path(w, from, to)) calmRoom(id, 11);
    from = to;
  }
  // 高等模擬修士離開新手區。
  w.noviceRooms = new Set(NOVICE_STARTS.flatMap((s) => [...within(w, s, NOVICE_STEPS)]));
  for (const l of [...w.livings.values()]) {
    if (!l.sim || !w.noviceRooms.has(l.room?.()?.id) || (l.level || 0) <= NOVICE_SIM_CAP) continue;
    const zone = l.room().zone;
    const target = [...w.rooms.values()].find((r) => r.zone === zone && !w.noviceRooms.has(r.id) && !r.has('safe'))
      || [...w.rooms.values()].find((r) => r.zone.startsWith('w-lingjie-tianyuan') && !r.has('safe'));
    if (target) { l.moveTo(target); stats.moved++; }
  }
  return stats;
}
