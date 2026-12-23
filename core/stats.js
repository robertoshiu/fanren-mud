// D-01：文件與畫面上的數字一律由世界實際內容算出。
// 遊戲內文字寫 {STAT:名稱}，輸出時填入；README、登入頁等靜態檔由 tools/stats.mjs 產生。
const PLANES = [['rj', 'renjie'], ['lj', 'lingjie'], ['xj', 'xianjie']];

// 尚未掛載某位面的世界（舊伺服器版）沒有房間可數時的備用值。
const FALLBACK = { rj_rooms: 287, lj_rooms: 369, xj_rooms: 459, rj_zones: 13, lj_zones: 14, xj_zones: 16, rj_sects: 34, lj_sects: 38, xj_sects: 39, sims: 624 };

export function worldStats(w) {
  const out = {};
  const planeOf = (id) => String(id || '').match(/^w-(renjie|lingjie|xianjie)-/)?.[1] || null;
  const rooms = {};
  const zones = {};
  for (const r of w.rooms.values()) {
    const plane = planeOf(r.id);
    if (!plane) continue;
    rooms[plane] = (rooms[plane] || 0) + 1;
    (zones[plane] ||= new Set()).add(r.zone);
  }
  const sects = {};
  for (const p of w.protos.values()) {
    if (!p.master || p.master.public) continue;
    const plane = planeOf(p.id) || planeOf(w.d.nav?.spawnRoomOf?.(p.id));
    if (plane) (sects[plane] ||= new Set()).add(p.master.family);
  }
  for (const [short, plane] of PLANES) {
    out[`${short}_rooms`] = rooms[plane] || FALLBACK[`${short}_rooms`];
    out[`${short}_zones`] = zones[plane]?.size || FALLBACK[`${short}_zones`];
    out[`${short}_sects`] = sects[plane]?.size || FALLBACK[`${short}_sects`];
  }
  out.sims = w.d.sim?.all?.().length || FALLBACK.sims;
  out.rooms = out.rj_rooms + out.lj_rooms + out.xj_rooms;
  out.zones = out.rj_zones + out.lj_zones + out.xj_zones;
  out.sects = out.rj_sects + out.lj_sects + out.xj_sects;
  return out;
}

export function fillStats(world, text) {
  if (typeof text !== 'string' || !text.includes('{STAT:')) return text;
  world.statsCache ||= worldStats(world);
  return text.replace(/\{STAT:([a-z_]+)\}/g, (m, key) => (key in world.statsCache ? String(world.statsCache[key]) : m));
}
