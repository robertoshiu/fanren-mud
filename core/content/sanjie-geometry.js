// M-03：路網與座標。各區以固定格距重排（上下只改高度）、死路接成環、相鄰板塊補步行邊界、
// 剩下的死路房給採集點。慣例：北 +y、東 +x、格距 2。
import { RENJIE_ZONE_META } from './renjie-sects.js';
import { LINGJIE_BLOCKS } from './lingjie-sects.js';
import { XIANJIE_REGIONS } from './xianjie-sects.js';

const PLANE = /^w-(renjie|lingjie|xianjie)-/;
const STEP = 2;
const VEC = { north: [0, 1], south: [0, -1], east: [1, 0], west: [-1, 0], northeast: [1, 1], northwest: [-1, 1], southeast: [1, -1], southwest: [-1, -1] };
const REV = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up', northeast: 'southwest', southwest: 'northeast', northwest: 'southeast', southeast: 'northwest', enter: 'out', out: 'enter' };
export const DEAD_END_MAX = 0.2;
export const BORDER_PAIRS_MIN = 8;

const zonesOf = (w) => {
  const out = new Map();
  for (const r of w.rooms.values()) if (PLANE.test(r.zone || '')) (out.get(r.zone) || out.set(r.zone, []).get(r.zone)).push(r);
  return out;
};
export const degree = (r) => Object.keys(r.exits || {}).length + (r.portals || []).length + (r.gates || []).length;
const isSafe = (r) => r.has?.('safe');

// 同一板塊裡水平相連的房間（同一層的一整塊）。
function flatChunk(w, ids, start) {
  const seen = new Set([start]);
  const queue = [start];
  while (queue.length) {
    for (const [dir, next] of Object.entries(w.room(queue.shift()).exits)) {
      if (VEC[dir] && ids.has(next) && !seen.has(next)) { seen.add(next); queue.push(next); }
    }
  }
  return seen;
}

// 上下出口兩端同高的（原資料少數幾處）：讓下面那一塊降一層；若兩端還能走平路相通，先剪掉那段水平出口。
function separateFloors(w, rooms) {
  const ids = new Set(rooms.map((r) => r.id));
  const connected = () => {
    const seen = new Set([rooms[0].id]);
    const queue = [rooms[0].id];
    while (queue.length) {
      for (const next of Object.values(w.room(queue.shift()).exits)) if (ids.has(next) && !seen.has(next)) { seen.add(next); queue.push(next); }
    }
    return seen.size;
  };
  const whole = connected();
  let cut = 0;
  const cutOne = (from, to) => {
    const prev = new Map([[from, null]]);
    const queue = [from];
    while (queue.length && !prev.has(to)) {
      const id = queue.shift();
      for (const [dir, next] of Object.entries(w.room(id).exits)) {
        if (VEC[dir] && ids.has(next) && !prev.has(next)) { prev.set(next, [id, dir]); queue.push(next); }
      }
    }
    for (let id = to; prev.get(id); id = prev.get(id)[0]) {
      const [a, dir] = prev.get(id);
      const ra = w.room(a);
      const rb = w.room(id);
      delete ra.exits[dir];
      const back = rb.exits[REV[dir]] === a;
      if (back) delete rb.exits[REV[dir]];
      if (connected() === whole) { cut++; return true; }
      ra.exits[dir] = id;
      if (back) rb.exits[REV[dir]] = a;
    }
    return false;
  };
  // 只處理含同高樓梯的直井：依上下關係算出每房應在的高度（最高的房維持原高度）。
  const target = new Map();
  const done = new Set();
  for (const root of rooms) {
    if (done.has(root.id) || !(root.exits.up || root.exits.down)) continue;
    const level = new Map([[root.id, 0]]);
    const shaft = [root.id];
    let flat = false;
    for (const id of shaft) {
      done.add(id);
      for (const [dir, next] of Object.entries(w.room(id).exits)) {
        if (!(dir === 'up' || dir === 'down') || !ids.has(next)) continue;
        if (w.room(next).z === w.room(id).z) flat = true;
        if (!level.has(next)) { level.set(next, level.get(id) + (dir === 'up' ? 1 : -1)); shaft.push(next); }
      }
    }
    if (!flat) continue;
    const topLevel = Math.max(...level.values());
    const topZ = w.room(shaft.find((id) => level.get(id) === topLevel)).z;
    for (const id of shaft) target.set(id, topZ + level.get(id) - topLevel);
  }
  // 高度不同的兩房不能走平路相通。
  const list = [...target.keys()];
  for (const a of list) {
    for (const b of list) {
      if (target.get(a) <= target.get(b)) continue;
      while (flatChunk(w, ids, a).has(b) && cutOne(a, b));
    }
  }
  const placed = new Set();
  // 由高往低設定整塊高度。
  for (const id of list.sort((a, b) => target.get(b) - target.get(a))) {
    if (placed.has(id)) continue;
    for (const member of flatChunk(w, ids, id)) {
      w.room(member).z = target.get(id);
      placed.add(member);
    }
  }
  return cut;
}

// 依出口方向重新擺放一個板塊；回傳相對座標。樓層沿用原值，只重排平面位置：
// 先把水平相連的房間各自排成一塊（方向必然正交），再以上下／進出出口把整塊平移到樓梯正上下方。
function layout(w, rooms) {
  const ids = new Set(rooms.map((r) => r.id));
  const chunkOf = new Map();
  const chunks = [];
  for (const root of [...rooms].sort((a, b) => degree(b) - degree(a) || a.id.localeCompare(b.id))) {
    if (chunkOf.has(root.id)) continue;
    const local = new Map([[root.id, [0, 0]]]);
    const used = new Set(['0,0']);
    const queue = [root];
    chunkOf.set(root.id, chunks.length);
    while (queue.length) {
      const room = queue.shift();
      const at = local.get(room.id);
      for (const [dir, to] of Object.entries(room.exits)) {
        const vec = VEC[dir];
        if (!vec || !ids.has(to) || chunkOf.has(to)) continue;
        let p = [at[0] + vec[0] * STEP, at[1] + vec[1] * STEP];
        // 撞格時沿出口方向再往外推，方向不變。
        while (used.has(p.join(','))) p = [p[0] + vec[0] * STEP, p[1] + vec[1] * STEP];
        local.set(to, p);
        used.add(p.join(','));
        chunkOf.set(to, chunks.length);
        queue.push(w.room(to));
      }
    }
    chunks.push(local);
  }
  const pos = new Map();
  const used = new Set();
  const settle = (index, wantX, wantY, anchor) => {
    const chunk = chunks[index];
    const [ax, ay] = chunk.get(anchor);
    const bx = wantX - ax;
    const by = wantY - ay;
    const fits = (dx, dy) => [...chunk].every(([id, [x, y]]) => !used.has(`${x + dx},${y + dy},${w.room(id).z}`));
    for (let ring = 0; ring <= 60; ring++) {
      for (let ox = -ring; ox <= ring; ox++) {
        for (let oy = -ring; oy <= ring; oy++) {
          if (Math.max(Math.abs(ox), Math.abs(oy)) !== ring || !fits(bx + ox * STEP, by + oy * STEP)) continue;
          for (const [id, [x, y]] of chunk) {
            const p = [x + bx + ox * STEP, y + by + oy * STEP];
            pos.set(id, p);
            used.add(`${p[0]},${p[1]},${w.room(id).z}`);
          }
          return;
        }
      }
    }
  };
  for (let start = 0; start < chunks.length; start++) {
    const first = chunks[start].keys().next().value;
    if (pos.has(first)) continue;
    settle(start, 0, 0, first);
    const queue = [start];
    while (queue.length) {
      for (const id of chunks[queue.shift()].keys()) {
        const at = pos.get(id);
        for (const [dir, to] of Object.entries(w.room(id).exits)) {
          if (VEC[dir] || !ids.has(to) || pos.has(to)) continue;
          const vertical = dir === 'up' || dir === 'down';
          settle(chunkOf.get(to), vertical ? at[0] : at[0] + STEP, at[1], to);
          queue.push(chunkOf.get(to));
        }
      }
    }
  }
  return pos;
}

// 寬高比超過 4:1 時，把短軸邊緣的盡頭房沿出口方向再推出一格。
function squareUp(rooms) {
  for (let guard = 0; guard < 8; guard++) {
    const span = (k) => Math.max(...rooms.map((r) => r[k])) - Math.min(...rooms.map((r) => r[k])) + 1;
    const long = span('x') >= span('y') ? 'x' : 'y';
    const short = long === 'x' ? 'y' : 'x';
    if (span(long) / span(short) <= 4) return;
    const lo = Math.min(...rooms.map((r) => r[short]));
    const hi = Math.max(...rooms.map((r) => r[short]));
    const [toLo, toHi] = short === 'y' ? ['north', 'south'] : ['east', 'west'];
    const leaf = rooms.find((r) => Object.keys(r.exits).length === 1 && ((r[short] === lo && r.exits[toLo]) || (r[short] === hi && r.exits[toHi])));
    if (!leaf) return;
    leaf[short] += leaf[short] === lo ? -STEP : STEP;
  }
}

// 把死路接到格網上相鄰、雙方該方向都還空著的房間。
function closeLoops(w, rooms) {
  let added = 0;
  const at = new Map(rooms.map((r) => [`${r.x},${r.y},${r.z}`, r]));
  const dead = () => rooms.filter((r) => degree(r) <= 1);
  const limit = Math.floor(rooms.length * DEAD_END_MAX - 0.001);
  const link = (room, maxSteps, dirs) => {
    for (let k = 1; k <= maxSteps; k++) {
      const options = [];
      for (const dir of dirs) {
        if (room.exits[dir]) continue;
        const [vx, vy] = VEC[dir];
        const other = at.get(`${room.x + vx * STEP * k},${room.y + vy * STEP * k},${room.z}`);
        if (!other || other.exits[REV[dir]] || Object.values(room.exits).includes(other.id)) continue;
        // 不製造太多十字路口（總覽圖檢核：四向節點 ≤15%）。
        if (['north', 'south', 'east', 'west'].filter((d) => other.exits[d]).length >= 3) continue;
        // 中間不可越過別的房間。
        let blocked = false;
        for (let j = 1; j < k; j++) if (at.has(`${room.x + vx * STEP * j},${room.y + vy * STEP * j},${room.z}`)) blocked = true;
        if (!blocked) options.push([dir, other]);
      }
      // 優先接另一個死路（一次解決兩間）。
      options.sort((a, b) => degree(a[1]) - degree(b[1]) || Number(isSafe(a[1])) - Number(isSafe(b[1])));
      if (options.length) {
        const [dir, other] = options[0];
        room.exits[dir] = other.id;
        other.exits[REV[dir]] = room.id;
        added++;
        return true;
      }
    }
    return false;
  };
  // 四正向優先（羅盤好辨認）；仍超標的板塊才接斜向。
  const cardinal = ['north', 'south', 'east', 'west'];
  const diagonal = ['northeast', 'northwest', 'southeast', 'southwest'];
  for (const [steps, dirs] of [[1, cardinal], [3, cardinal], [10, cardinal], [1, diagonal], [3, diagonal], [10, [...cardinal, ...diagonal]]]) {
    for (const room of dead()) {
      if (dead().length <= limit) return added;
      if (degree(room) <= 1) link(room, steps, dirs);
    }
  }
  return added;
}

const centers = () => new Map([...RENJIE_ZONE_META, ...LINGJIE_BLOCKS, ...XIANJIE_REGIONS].map((m) => [m.zone || m.id, m.center || m.coords || [0, 0, 0]]));

// 相鄰板塊之間補步行邊界，直到每界至少 BORDER_PAIRS_MIN 對。
function openBorders(w, byZone, avoid) {
  const center = centers();
  const planeOf = (z) => z.match(PLANE)?.[1];
  let added = 0;
  for (const plane of ['renjie', 'lingjie', 'xianjie']) {
    const zones = [...byZone.keys()].filter((z) => planeOf(z) === plane);
    const linked = new Set();
    for (const z of zones) {
      for (const r of byZone.get(z)) {
        for (const to of Object.values(r.exits)) {
          const t = w.room(to);
          if (t && t.zone !== z && planeOf(t.zone) === plane) linked.add([z, t.zone].sort().join('|'));
        }
      }
    }
    const pairs = [];
    for (let i = 0; i < zones.length; i++) {
      for (let j = i + 1; j < zones.length; j++) {
        const a = center.get(zones[i]) || [0, 0];
        const b = center.get(zones[j]) || [0, 0];
        pairs.push([Math.hypot(a[0] - b[0], a[1] - b[1]), zones[i], zones[j]]);
      }
    }
    pairs.sort((a, b) => a[0] - b[0]);
    for (const [, za, zb] of pairs) {
      if (linked.size >= BORDER_PAIRS_MIN) break;
      const id = [za, zb].sort().join('|');
      if (linked.has(id)) continue;
      const a = center.get(za) || [0, 0];
      const b = center.get(zb) || [0, 0];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const prefer = Math.abs(dx) >= Math.abs(dy) ? [dx >= 0 ? 'east' : 'west', dy >= 0 ? 'north' : 'south'] : [dy >= 0 ? 'north' : 'south', dx >= 0 ? 'east' : 'west'];
      const usable = (zone, dir) => byZone.get(zone)
        .filter((r) => !r.exits[dir] && !avoid.has(r.id) && !(r.spawns || []).some((s) => (w.protos.get(s.id)?.flags || []).some((f) => f === 'boss' || f === 'aggressive')))
        // 朝向對方的最外緣房間優先；安全房與傳送房更像邊界驛道。
        .sort((p, q) => (VEC[dir][0] * (q.x - p.x) + VEC[dir][1] * (q.y - p.y)) || Number(isSafe(q)) - Number(isSafe(p)) || p.id.localeCompare(q.id))[0];
      for (const dir of [...prefer, 'east', 'west', 'north', 'south']) {
        const from = usable(za, dir);
        const to = usable(zb, REV[dir]);
        if (!from || !to) continue;
        from.exits[dir] = to.id;
        to.exits[REV[dir]] = from.id;
        // 記下步行邊界的出口，方便辨認哪些是跨區陸路。
        (from.borders ||= new Set()).add(dir);
        (to.borders ||= new Set()).add(REV[dir]);
        linked.add(id);
        added++;
        break;
      }
    }
  }
  return added;
}

export const hasPurpose = (w, r) => r.has?.('herbs') || !!r.gatherItem || !!r.gates?.length || !!r.portals?.length
  || (r.spawns || []).some((s) => {
    const p = w.protos.get(s.id);
    return s.kind === 'item' || (p && (p.master || p.shop || Object.keys(p.ask || {}).length || (p.flags || []).some((f) => f === 'boss' || f === 'elite')));
  });

export function applySanjieGeometry(w) {
  const stats = { loops: 0, borders: 0, purposes: 0 };
  const byZone = zonesOf(w);
  for (const rooms of byZone.values()) {
    stats.cut = (stats.cut || 0) + separateFloors(w, rooms);
    const pos = layout(w, rooms);
    // 放回原本的包圍盒起點，板塊之間不會互相重疊。
    const minX = Math.min(...rooms.map((r) => r.x));
    const minY = Math.min(...rooms.map((r) => r.y));
    const relX = Math.min(...[...pos.values()].map((p) => p[0]));
    const relY = Math.min(...[...pos.values()].map((p) => p[1]));
    for (const r of rooms) {
      const p = pos.get(r.id);
      r.x = p[0] - relX + minX;
      r.y = p[1] - relY + minY;
    }
    stats.loops += closeLoops(w, rooms);
    squareUp(rooms);
  }
  // 邊界不開在四個出身點附近（新手區不被別區的怪打擾）。
  const avoid = new Set();
  for (const start of ['w-renjie-jingzhou/qixuan-outer-court', 'w-lingjie-mortal/border-town', 'w-lingjie-tianyuan/feisheng-platform', 'w-xianjie-linghuan/luopo-valley']) {
    let frontier = [start];
    avoid.add(start);
    for (let i = 0; i < 6; i++) {
      frontier = frontier.flatMap((id) => Object.values(w.room(id)?.exits || {})).filter((id) => !avoid.has(id));
      frontier.forEach((id) => avoid.add(id));
    }
  }
  stats.borders = openBorders(w, byZone, avoid);
  for (const rooms of byZone.values()) {
    for (const r of rooms) {
      if (degree(r) > 1 || hasPurpose(w, r)) continue;
      r.flags?.add?.('herbs');
      r.details = { ...(r.details || {}), 靈草叢: '路到了盡頭，石縫間長著一叢靈草（可輸入 gather 採集）。' };
      stats.purposes++;
    }
  }
  return stats;
}
