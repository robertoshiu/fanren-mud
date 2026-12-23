// v122 三界星圖 daemon：人界／靈界／仙界三界疆域總覽、板塊座標圖與座標拓撲檢核。
// 檢核（audit）：座標有限整數、出口／傳送陣目標存在且雙向對稱、無孤立房、板塊內無單軸走廊超過 5 房、無重複座標。
// 指令入口：map atlas｜map renjie|lingjie|xianjie｜map zone｜map check｜map world｜atlas。
import { RENJIE_ZONE_META } from '../content/renjie-sects.js';
import { LINGJIE_BLOCKS, LINGJIE_ROOM_QUOTA } from '../content/lingjie-sects.js';
import { XIANJIE_REGIONS } from '../content/xianjie-sects.js';

const REV = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up', northeast: 'southwest', southwest: 'northeast', northwest: 'southeast', southeast: 'northwest', enter: 'out', out: 'enter' };
const DIR_NAMES = { north: '北', south: '南', east: '東', west: '西', up: '上', down: '下', enter: '內', out: '外' };
const REALM_ORDER = ['renjie', 'lingjie', 'xianjie'];
const REALMS = Object.freeze({
  renjie: {
    key: 'renjie', label: '人界篇（下界）', prefix: 'w-renjie-', scale: 'L1–L1110',
    view: '極北小極宮 → 中北大晉 → 西側慕蘭 → 東南天南 → 遠東無邊海 → 極東南亂星海',
    zones: () => RENJIE_ZONE_META, coord: (m) => m.center, quota: (m) => m.rooms,
  },
  lingjie: {
    key: 'lingjie', label: '靈界篇（中界）', prefix: 'w-lingjie-', scale: 'L1–L2026',
    view: '風元大陸為心（人族邊陲小鎮與天淵外門、大晉四宗駐地、天淵城／聖島／青元宮／百造山、天靈城與萬妖谷），東飛靈聖城天鵬聖山、西角蚩雲城外海、下層地淵深層七層、北雷鳴洗靈池、血天十三族與血原古道、東南靈族木族空魚、南蠻荒真靈八族，外掛廣寒界・冥河苦靈島・魔界聖域前線飛昇台',
    zones: () => LINGJIE_BLOCKS, coord: (m) => m.center || null, quota: (m, w) => w?.zones?.get(m.zone)?.rooms.length || LINGJIE_ROOM_QUOTA[m.zone] || 0,
  },
  xianjie: {
    key: 'xianjie', label: '仙界篇（至高大界）', prefix: 'w-xianjie-', scale: 'L2027–L4599',
    view: '中土仙域為核心，北寒內陸・黑風海域・黑山・大金源・古雲・蠻荒・靈寰環繞四方，外掛冥寒仙府・太歲府・修羅城・積鱗空境・輪迴殿・北冥虛空・天庭三十六重天',
    zones: () => XIANJIE_REGIONS, coord: (m) => m.coords, quota: (m) => m.rooms,
  },
});

// v127：界域規模倍數改依「實際已掛載該界房數」即時算出（沒掛載時用該界 meta 配額總和），保留 2 位小數；
// 分母為 0 時不除（回 '—'），避免 NaN／Infinity。
function realmRoomTotal(world, key) {
  const R = REALMS[key];
  if (!R) return 0;
  let mounted = 0;
  for (const r of world?.rooms?.values?.() || []) if (String(r.zone || '').startsWith(R.prefix)) mounted++;
  if (mounted > 0) return mounted;
  return R.zones().reduce((n, m) => n + Number(R.quota(m, world) || 0), 0);
}
function ratio2(num, den) {
  return den > 0 && Number.isFinite(num) && Number.isFinite(den) ? (Math.round((num / den) * 100) / 100).toFixed(2) : '—';
}
function realmSizeText(world, key) {
  if (key === 'renjie') return '基礎凡人界（1.0×）';
  const ren = realmRoomTotal(world, 'renjie');
  const ling = realmRoomTotal(world, 'lingjie');
  const xian = realmRoomTotal(world, 'xianjie');
  if (key === 'lingjie') return `廣袤百族靈界（${ratio2(ling, ren)}× 人界）`;
  if (key === 'xianjie') return `真仙至高大界（${ratio2(xian, ren)}× 人界・${ratio2(xian, ling)}× 靈界）`;
  return '';
}

// v124 可達性檢核起點：人界七玄門外院、靈界人族邊陲小鎮、仙界靈寰界落魄山谷（皆為各界定義的開局起點）。
const REALM_STARTS = Object.freeze({
  renjie: ['w-renjie-jingzhou/qixuan-outer-court', 'w-renjie-jingzhou/tainan-gate'],
  lingjie: ['w-lingjie-mortal/border-town', 'w-lingjie-tianyuan/feisheng-platform'],
  xianjie: ['w-xianjie-linghuan/luopo-valley', 'w-xianjie-zhongtu/zhongtu-teleport-city'],
});

// 單軸走廊鏈：沿同一軸向（東／西 或 南／北）連續相接、且本身無垂直岔路的房間數。
function corridorRun(room, dir, world, axisOk) {
  const axis = dir === 'east' || dir === 'west' ? 'x' : 'y';
  const isAxis = (r) => axisOk(r, axis);
  if (!isAxis(room)) return 0;
  let n = 1;
  let cur = room;
  const seen = new Set([room.id]);
  while (cur.exits?.[dir]) {
    const nx = world.rooms.get(cur.exits[dir]);
    if (!nx || !isAxis(nx) || seen.has(nx.id) || nx.zone !== room.zone) break;
    seen.add(nx.id);
    n++;
    cur = nx;
  }
  return n;
}

function axisOk(room, axis) {
  const dirs = Object.keys(room.exits || {});
  if (!dirs.length) return false;
  return axis === 'x' ? dirs.every((d) => d === 'east' || d === 'west') : dirs.every((d) => d === 'north' || d === 'south');
}

export default {
  init(world) {
    this.world = world;
  },

  realmOfZone(zoneId) {
    for (const k of REALM_ORDER) if (String(zoneId || '').startsWith(REALMS[k].prefix)) return k;
    return null;
  },

  realmRooms(realmKey) {
    const w = this.world;
    const pre = REALMS[realmKey]?.prefix;
    if (!w || !pre) return [];
    return [...w.rooms.values()].filter((r) => String(r.zone || '').startsWith(pre));
  },

  // 座標拓撲檢核：回傳 { ok, errors, zones, rooms, portals, maxCorridor, realms }。
  audit(realm = 'all') {
    const w = this.world;
    const keys = realm === 'all' || !realm ? [...REALM_ORDER] : [realm];
    if (keys.some((k) => !REALMS[k])) {
      return { ok: false, errors: [`未知位面：${realm}（可用：renjie／lingjie／xianjie／all）`], zones: 0, rooms: 0, portals: 0, maxCorridor: 0, realms: {} };
    }
    const errors = [];
    const summary = {};
    let totalRooms = 0;
    let totalZones = 0;
    let totalPortals = 0;
    let maxCorridor = 0;
    for (const key of keys) {
      const rooms = this.realmRooms(key);
      const zones = new Map();
      const incoming = new Map();
      const coords = new Map();
      const planeCoords = new Map();
      let portals = 0;
      let corridor = 0;
      let safeRooms = 0;
      let missingTeleport = 0;
      for (const room of rooms) {
        if (!zones.has(room.zone)) zones.set(room.zone, []);
        zones.get(room.zone).push(room);
        if (!Number.isFinite(room.x) || !Number.isFinite(room.y) || !Number.isFinite(room.z)) {
          errors.push(`缺少座標：${room.id}`);
          continue;
        }
        const ck = `${room.zone}|${Math.round(room.x)},${Math.round(room.y)},${Math.round(room.z)}`;
        if (!coords.has(ck)) coords.set(ck, []);
        coords.get(ck).push(room.id);
        const pk = `${Math.round(room.x)},${Math.round(room.y)},${Math.round(room.z)}`;
        if (!planeCoords.has(pk)) planeCoords.set(pk, new Set());
        planeCoords.get(pk).add(room.zone);
        for (const [dir, to] of Object.entries(room.exits || {})) {
          const t = w.rooms.get(to);
          if (!t) { errors.push(`出口指向不存在房間：${room.id} ${dir}→${to}`); continue; }
          incoming.set(to, (incoming.get(to) || 0) + 1);
          const back = REV[dir];
          if (back && t.exits?.[back] !== room.id) errors.push(`出口不對稱：${room.id} ${dir}→${to}（對方無 ${back} 回 ${room.id}）`);
        }
        for (const p of room.portals || []) {
          portals++;
          const t = w.rooms.get(p?.to);
          if (!t) { errors.push(`傳送陣指向不存在房間：${room.id}→${p?.to}`); continue; }
          incoming.set(t.id, (incoming.get(t.id) || 0) + 1);
          if (!(t.portals || []).some((q) => q.to === room.id)) errors.push(`傳送陣不對稱：${room.id}↔${t.id}`);
        }
      }
      for (const [ck, list] of coords) {
        if (list.length > 1) errors.push(`座標重複：${ck}（${list.length} 房：${list.join('、')}）`);
      }
      // v130：跨板塊座標重疊檢核（同一 (x,y,z) 僅能屬於單一板塊；三界總覽圖 0 重疊）。
      let overlaps = 0;
      for (const [pk, zs] of planeCoords) {
        if (zs.size > 1) {
          overlaps++;
          errors.push(`跨板塊座標重疊：${pk}（${[...zs].sort().join('、')}）`);
        }
      }
      for (const room of rooms) {
        const hasExit = Object.keys(room.exits || {}).length > 0;
        const hasPortal = (room.portals || []).length > 0;
        if (!hasExit && !hasPortal && !(incoming.get(room.id) > 0)) errors.push(`孤立房間：${room.id}`);
        if (room.has?.('safe') || room.flags?.has?.('safe')) safeRooms++;
        // UAT-17 ④：所有含 portals 的房間皆須具 teleport flag（2D 地圖與安全檢查辨識傳送樞紐）。
        if (hasPortal && !(room.has?.('teleport') || room.flags?.has?.('teleport'))) {
          missingTeleport++;
          errors.push(`傳送陣房缺 teleport flag：${room.id}`);
        }
      }
      // UAT-17 ③：每個板塊至少一間 safe 房（死亡復生與傳送落腳安全）。
      let safeZones = 0;
      for (const [zoneId, zr] of zones) {
        if (zr.some((r) => r.has?.('safe') || r.flags?.has?.('safe'))) safeZones++;
        else errors.push(`板塊缺少安全房：${zoneId}`);
      }
      // v124：同位面可達性檢核——自起點經 exits＋portals 必須覆蓋本位面全部房間（抓跨板塊斷鏈）。
      let reachable = 0;
      let reachStart = null;
      if (rooms.length) {
        reachStart = (REALM_STARTS[key] || []).find((id) => w.rooms.has(id)) || null;
        if (!reachStart) {
          errors.push(`缺少起點：${REALMS[key].label} 無可用起點房（${(REALM_STARTS[key] || []).join('／')}）`);
        } else {
          const seen = new Set([reachStart]);
          const queue = [reachStart];
          while (queue.length) {
            const cur = w.rooms.get(queue.shift());
            if (!cur) continue;
            const nexts = [...Object.values(cur.exits || {}), ...(cur.portals || []).map((q) => q?.to)];
            for (const to of nexts) {
              if (!to || seen.has(to) || !w.rooms.has(to)) continue;
              seen.add(to);
              queue.push(to);
            }
          }
          for (const r of rooms) if (seen.has(r.id)) reachable++;
          for (const r of rooms) {
            if (!seen.has(r.id)) errors.push(`不可達：${r.id}（自 ${reachStart} 經 exits+portals 無法抵達）`);
          }
        }
      }
      let nonOrtho = 0;
      let maxDeg4 = 0;
      let maxDeg4Pct = 0;
      for (const [zoneId, zr] of zones) {
        let deg4 = 0;
        for (const room of zr) {
          const cardDirs = ['north', 'south', 'east', 'west'].filter((d) => room.exits?.[d] && w.rooms.get(room.exits[d])?.zone === zoneId);
          if (cardDirs.length >= 4) deg4++;
          for (const d of cardDirs) {
            const t = w.rooms.get(room.exits[d]);
            const dx = t.x - room.x, dy = t.y - room.y;
            const ok = (d === 'north' && dx === 0 && dy > 0) || (d === 'south' && dx === 0 && dy < 0)
              || (d === 'east' && dx > 0 && dy === 0) || (d === 'west' && dx < 0 && dy === 0);
            if (!ok) {
              nonOrtho++;
              errors.push(`非正交連線：${room.id}(${room.x},${room.y},${room.z}) ${d}→${t.id}(${t.x},${t.y},${t.z})`);
            }
          }
          for (const dir of ['east', 'south']) {
            const n = corridorRun(room, dir, w, axisOk);
            if (n > corridor) corridor = n;
            if (n > 5) errors.push(`單軸連續 ${n} 房（超過 5）：${zoneId}・${room.name}（${room.id}）沿 ${DIR_NAMES[dir]} 走廊`);
          }
        }
        const pct = zr.length ? deg4 / zr.length : 0;
        if (deg4 > maxDeg4) maxDeg4 = deg4;
        if (pct > maxDeg4Pct) maxDeg4Pct = pct;
        if (pct > 0.15) errors.push(`棋盤十字交叉過多：${zoneId} 4 度節點 ${deg4}/${zr.length}（${Math.round(pct * 100)}% > 15%）`);
      }
      const zoneCount = zones.size;
      totalRooms += rooms.length;
      totalZones += zoneCount;
      totalPortals += portals;
      if (corridor > maxCorridor) maxCorridor = corridor;
      summary[key] = { rooms: rooms.length, zones: zoneCount, portals, maxCorridor: corridor, reachable, start: reachStart, overlaps, safeRooms, safeZones, missingTeleport, maxDeg4, maxDeg4Pct, nonOrtho };
    }
    return { ok: errors.length === 0, errors, zones: totalZones, rooms: totalRooms, portals: totalPortals, maxCorridor, realms: summary };
  },

  atlasText() {
    const w = this.world;
    const lines = ['══════ 《凡人修仙・三界星圖》v122 三界疆域總覽 ══════'];
    for (const key of REALM_ORDER) {
      const R = REALMS[key];
      const meta = R.zones();
      const quota = meta.reduce((n, m) => n + Number(R.quota(m, w) || 0), 0);
      const mounted = this.realmRooms(key).length;
      // D-01：已掛載就只寫實際房數；未掛載才用設計配額。
      lines.push(`${R.label}｜${meta.length} 大板塊／${mounted || quota} 房｜${R.scale}｜${realmSizeText(w, key)}`);
      lines.push(`  格局：${R.view}`);
      for (const m of meta) {
        const c = R.coord(m);
        const coordTxt = c ? `｜中心 (${c[0]},${c[1] !== undefined ? c[1] : 0},${c[2] !== undefined ? c[2] : 0})` : '';
        lines.push(`  Zone ${m.zoneNo ?? m.no ?? m.index + 1}・${m.name}（${m.levels}，${R.quota(m, w)} 房${coordTxt}）`);
      }
    }
    lines.push('  指令：map atlas｜map renjie｜map lingjie｜map xianjie｜map zone｜map check。');
    return lines.join('\n') + '\n';
  },

  realmText(key) {
    const R = REALMS[key];
    if (!R) return `未知位面：${key}（可用：renjie／lingjie／xianjie）。\n`;
    const w = this.world;
    const meta = R.zones();
    const anyMounted = meta.some((m) => w?.zones?.has(m.zone));
    const lines = [`══════ 三界星圖・${R.label}（${R.scale}）══════`];
    lines.push(`  ${meta.length} 大板塊／${this.realmRooms(key).length || meta.reduce((n, m) => n + Number(R.quota(m, w) || 0), 0)} 房｜${realmSizeText(w, key)}${anyMounted ? '' : '｜（尚未掛載此界）'}`);
    for (const m of meta) {
      const z = w?.zones?.get(m.zone);
      const c = R.coord(m);
      const coordTxt = c ? `中心 (${c[0]},${c[1] !== undefined ? c[1] : 0},${c[2] !== undefined ? c[2] : 0})` : '2D 板塊拓撲';
      const actual = z ? `／實際 ${z.rooms.length} 房` : '';
      lines.push(`  Zone ${m.zoneNo ?? m.no ?? m.index + 1}・${m.name}（${m.levels}，${R.quota(m, w)} 房${actual}）｜${coordTxt}`);
      if (m.desc) lines.push(`      ${m.desc}`);
    }
    lines.push('  指令：map zone（當前板塊座標圖）｜map atlas｜map check。');
    return lines.join('\n') + '\n';
  },

  zoneText(p) {
    const room = p?.room?.();
    const w = this.world;
    if (!room) return '你不在任何房間中。\n';
    const zr = this.realmRooms(this.realmOfZone(room.zone));
    const list = zr.filter((r) => r.zone === room.zone && Number.isFinite(r.x) && Number.isFinite(r.y));
    if (!list.length) return `${w.zones.get(room.zone)?.name || room.zone} 沒有座標資料。\n`;
    const xs = list.map((r) => Math.round(r.x));
    const ys = list.map((r) => Math.round(r.y));
    const minX = Math.min(...xs); const maxX = Math.max(...xs);
    const minY = Math.min(...ys); const maxY = Math.max(...ys);
    const layers = [...new Set(list.map((r) => Math.round(r.z || 0)))].sort((a, b) => b - a);
    const CELL = 8;
    const pad = (s, n) => {
      const s2 = String(s);
      const wdt = [...s2].reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2e80 ? 2 : 1), 0);
      if (wdt >= n) return s2;
      return s2 + ' '.repeat(n - wdt);
    };
    const lines = [`{HIC}${w.zones.get(room.zone)?.name || room.zone}・板塊座標圖{NOR}（${minX}..${maxX}, ${minY}..${maxY}，共 ${list.length} 房）`];
    for (const z of layers) {
      const lr = list.filter((r) => Math.round(r.z || 0) === z);
      lines.push(`  Z=${z}${z === Math.round(room.z || 0) ? '（當前層）' : ''}${z < 0 ? ' ▼地下' : z > 0 ? ' ▲上層' : ''}`);
      for (let y = maxY; y >= minY; y--) {
        let row = `    y=${String(y).padStart(3)} `;
        for (let x = minX; x <= maxX; x++) {
          const r = lr.find((q) => Math.round(q.x) === x && Math.round(q.y) === y);
          if (!r) { row += ' '.repeat(CELL); continue; }
          const mark = r.id === room.id ? '★' : '';
          const vert = r.exits?.up ? '▲' : r.exits?.down ? '▼' : '';
          row += pad(`[${mark}${r.name.slice(0, 2)}${vert}]`, CELL);
        }
        if (row.trim()) lines.push(row.trimEnd());
      }
    }
    const exits = Object.entries(room.exits || {}).map(([d, to]) => `${DIR_NAMES[d] || d}→${w.room(to)?.name || to}`);
    const portals = (room.portals || []).map((q) => `傳送→${w.room(q.to)?.name || q.to}`);
    lines.push(`  當前：${room.name}（x=${room.x}, y=${room.y}, z=${room.z}）｜${[...exits, ...portals].join('、') || '無出口'}`);
    lines.push('  （★當前房；▲有上層出口 ▼有下層出口）');
    return lines.join('\n') + '\n';
  },

  checkText() {
    const r = this.audit('all');
    const parts = REALM_ORDER.map((k) => `${REALMS[k].label.split('（')[0]} ${r.realms?.[k]?.rooms ?? 0} 房／${r.realms?.[k]?.zones ?? 0} 板塊（可達 ${r.realms?.[k]?.reachable ?? 0}）`);
    if (r.ok) {
      return `{HIG}【三界星圖座標檢核】通過{NOR}：${parts.join('、')}（共 ${r.rooms} 房、${r.portals} 座傳送陣）；出口與傳送陣全雙向對稱、無孤立房、無重複座標、各界自起點經 exits+portals 全員可達、最長單軸走廊 ${r.maxCorridor} 房（≤5）。\n`;
    }
    const head = `{HIR}【三界星圖座標檢核】未通過{NOR}：${parts.join('、')}（共 ${r.rooms} 房）；最長單軸走廊 ${r.maxCorridor} 房；問題 ${r.errors.length} 項：\n`;
    return head + r.errors.slice(0, 20).map((e) => `  ✖ ${e}`).join('\n') + (r.errors.length > 20 ? `\n  ……其餘 ${r.errors.length - 20} 項` : '') + '\n';
  },

  command(me, arg) {
    const w = this.world;
    const raw = String(arg || '').trim();
    const low = raw.toLowerCase();
    const here = me?.room?.();
    const realmHere = this.realmOfZone(here?.zone);
    if (!raw) return me.tell(this.atlasText());
    if (/^(atlas|星圖|三界|三界星圖|總覽)$/.test(low)) return me.tell(this.atlasText());
    if (/^(check|audit|檢核|验证|驗證)$/.test(low)) return me.tell(this.checkText());
    if (/^(zone|here|板塊|板块|當前|now)$/.test(low)) return me.tell(this.zoneText(me));
    if (/^(world|界|當前界)$/.test(low)) return me.tell(this.realmText(realmHere || 'lingjie'));
    if (/^(renjie|人界|人界篇)$/.test(low)) return me.tell(this.realmText('renjie'));
    if (/^(lingjie|靈界|灵界|靈界篇)$/.test(low)) return me.tell(this.realmText('lingjie'));
    if (/^(xianjie|仙界|仙界篇)$/.test(low)) return me.tell(this.realmText('xianjie'));
    return me.tell(`三界星圖指令：map atlas（三界總覽）｜map renjie／lingjie／xianjie（各界全圖）｜map zone（當前板塊座標圖）｜map check（座標拓撲檢核）｜map world（當前位面）。\n`);
  },
};
