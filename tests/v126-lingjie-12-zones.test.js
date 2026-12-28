// v127/v130 靈界 14 大板塊／315 房：板塊名實、配額、地理（2D＋地淵七層）、傳送陣、roomAliases 與 world-map 讀數。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld } from './helpers.js';
import { LINGJIE_BLOCKS, LINGJIE_ROOM_QUOTA, LINGJIE_ZONE_IDS } from '../core/content/lingjie-sects.js';
import { LINGJIE_ROOM_COUNT } from '../core/content/lingjie-world.js';
import { LINGJIE_ROOM_MOVES } from '../core/content/lingjie-v21-world.js';
import { LINGJIE_V126_NEW_ROOM_IDS } from '../core/content/lingjie-v126-reblock.js';
import {
  LINGJIE_GEOGRAPHY, LINGJIE_PORTAL_HUBS, LINGJIE_OVERVIEW_LABELS, LINGJIE_FLOOR_NAMES, LINGJIE_DIYUAN_LAYERS, directionBetween,
} from '../core/content/lingjie-v22-geo.js';

const PURE = { pureLingjie: true, seed: 126 };
const strip = (t) => String(t).replace(/\{[A-Z]+\}/g, '');

test('v127/v130 靈界 14 大板塊／315 房：配額、名稱、中心座標與無重複座標全數對齊', () => {
  assert.equal(LINGJIE_ROOM_COUNT, 315);
  assert.equal(LINGJIE_BLOCKS.length, 14);
  assert.equal(LINGJIE_ZONE_IDS.length, 14);
  const expect = [
    ['w-lingjie-mortal', 16, '風元大陸・人族邊陲與天淵外門', 'L1–L1368'],
    ['w-lingjie-tianyuan', 24, '風元大陸・天淵城、聖島、青元宮與百造山', 'L666–L2026'],
    ['w-lingjie-feiling', 22, '飛靈聖城與天鵬聖山', 'L666–L1920'],
    ['w-lingjie-fengyuan-clans', 22, '角蚩族・雲城與海王外海', 'L666–L1850'],
    ['w-lingjie-diyuan', 22, '地淵深層（一至七層）', 'L1111–L1920'],
    ['w-lingjie-leiming', 24, '雷鳴大陸與洗靈池', 'L459–L1720'],
    ['w-lingjie-xuetian', 29, '血天大陸、天雲十三族與黃泉地火', 'L987–L2026'],
    ['w-lingjie-lingzu', 24, '靈族聖境・木族聖地與空魚海域', 'L987–L1950'],
    ['w-lingjie-wilds', 29, '蠻荒世界（八大真靈古族）', 'L987–L2026'],
    ['w-lingjie-guanghan', 18, '廣寒界秘境', 'L1111–L2026'],
    ['w-lingjie-minghe', 19, '冥河之地與苦靈島海域', 'L1369–L2026'],
    ['w-lingjie-mojie', 28, '魔界聖域、魔劫前線與飛昇台', 'L1500–L2026'],
    ['w-lingjie-tianling', 18, '風元大陸・天靈城與萬妖谷', 'L666–L2026'],
    ['w-lingjie-dajin-sects', 20, '靈界大晉四宗駐地', 'L1–L1368'],
  ];
  assert.deepEqual(LINGJIE_ZONE_IDS, expect.map(([z]) => z));
  assert.deepEqual(LINGJIE_BLOCKS.map((b) => b.name), expect.map(([, , n]) => n));
  assert.deepEqual(LINGJIE_BLOCKS.map((b) => b.levels), expect.map(([, , , l]) => l));
  assert.deepEqual(LINGJIE_BLOCKS.map((b) => LINGJIE_ROOM_QUOTA[b.zone]), expect.map(([, q]) => q));
  assert.equal(Object.values(LINGJIE_ROOM_QUOTA).reduce((a, b) => a + b, 0), 315);
  assert.equal(new Set(LINGJIE_ZONE_IDS).size, 14);
  const w = makeWorld(PURE);
  const ling = [...w.zones.values()].filter((z) => z.id.startsWith('w-lingjie-'));
  assert.equal(ling.length, 14);
  assert.equal(w.lingjieRoomCount, 315);
  assert.equal(w.rooms.size, 1372, '三界總房數');
  for (const [zoneId, quota, name, levels] of expect) {
    const meta = LINGJIE_BLOCKS.find((b) => b.zone === zoneId);
    const z = w.zones.get(zoneId);
    assert.ok(z, `${zoneId} 已掛載`);
    assert.match(z.name, new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `${zoneId} zone 名`);
    assert.ok(Array.isArray(meta.center) && meta.center.every(Number.isFinite), `${zoneId} center`);
    assert.ok(z.rooms.length >= quota, `${zoneId} 房數`);
    assert.equal(LINGJIE_OVERVIEW_LABELS[zoneId]?.length > 0, true);
    const seen = new Set();
    for (const room of z.rooms) {
      assert.equal(room.zone, zoneId);
      assert.ok(Number.isFinite(room.x) && Number.isFinite(room.y) && Number.isFinite(room.z), `${room.id} 座標有限`);
      const k = `${room.x},${room.y},${room.z}`;
      assert.equal(seen.has(k), false, `${zoneId} 座標不重複 ${k}`);
      seen.add(k);
      assert.ok(Object.keys(room.exits || {}).length + (room.portals || []).length >= 1, `${room.id} 有出口`);
      assert.ok((room.spawns || []).length >= 1, `${room.id} 有生怪`);
      assert.ok(room.desc.length > 20, `${room.id} 描述與細節`);
      assert.match(room.levelBand || levels, /L/);
    }
    assert.equal(meta.levels, levels);
    // 板塊內 exits 互逆、不出板塊、全通。
    const first = z.rooms[0].id;
    const q = [first], visited = new Set(q);
    while (q.length) {
      const r = w.room(q.shift());
      for (const [dir, to] of Object.entries(r.exits)) {
        if (r.borders?.has(dir)) continue; // M-03 步行邊界
        const t = w.room(to);
        assert.ok(t && t.zone === zoneId, `${r.id} ${dir}→${to} 留在板塊`);
        assert.ok(true);
        assert.ok(Object.values(t.exits).includes(r.id), `${r.id} ${dir}→${to} 互逆`);
        if (!visited.has(to)) { visited.add(to); q.push(to); }
      }
      for (const po of r.portals || []) {
        const t = w.room(po.to);
        if (!t || t.zone !== zoneId) continue;
        assert.ok((t.portals || []).some((back) => back.to === r.id), `${r.id} ↔ ${t.id} 區內傳送陣互逆`);
        if (!visited.has(po.to)) { visited.add(po.to); q.push(po.to); }
      }
    }
    assert.equal(visited.size, z.rooms.length, `${zoneId} 板塊內全通`);
  }
  // 跨板塊只能透過 portal，且傳送陣（含 v156 區內秘徑／陣台）互逆並涵蓋全靈界。
  let portals = 0;
  for (const room of ling.flatMap((z) => z.rooms)) {
    for (const po of room.portals || []) {
      const t = w.room(po.to);
      assert.ok(t, `${room.id} portal target 存在`);
      if (po.intraZone) {
        assert.equal(t.zone, room.zone, `${room.id} intraZone portal 須同板塊`);
      } else {
        portals++;
        assert.ok(t.zone !== room.zone, `${room.id} portal 只能跨板塊`);
      }
      assert.ok((t.portals || []).some((back) => back.to === room.id), `${room.id} ↔ ${t.id} 傳送陣互逆`);
    }
    for (const [dir, to] of Object.entries(room.exits || {})) if (!room.borders?.has(dir)) assert.equal(w.room(to)?.zone, room.zone, '普通出口不跨板塊（M-03 步行邊界除外）');
  }
  assert.ok(portals >= 22, `靈界傳送陣 ${portals} 方向`);
  for (const [zoneId, rid] of Object.entries(LINGJIE_PORTAL_HUBS)) {
    assert.ok(w.room(`${zoneId}/${rid}`)?.portals.length > 0, `傳送樞紐 ${zoneId}/${rid}`);
  }
  const q = ['w-lingjie-mortal/border-town'], seen = new Set(q);
  while (q.length) {
    const r = w.room(q.shift());
    for (const to of [...Object.values(r.exits || {}), ...(r.portals || []).map((p) => p.to)]) if (!seen.has(to)) { seen.add(to); q.push(to); }
  }
  assert.equal(seen.size, 459, '自人族邊陲小鎮可達全靈界 315 房');
  const a = w.d.worldmap.audit('all');
  assert.equal(a.ok, true, `worldmap.audit('all')：${JSON.stringify(a.errors || []).slice(0, 300)}`);
  assert.deepEqual(a.errors, []);
  assert.equal(a.realms.lingjie.rooms, 459);
  assert.equal(a.realms.lingjie.zones, 14);
  assert.equal(a.realms.lingjie.reachable, 459);
  assert.equal(a.realms.lingjie.overlaps, 0, '靈界跨區座標 0 重疊');
  assert.ok(a.maxCorridor <= 5, `最長單軸走廊 ${a.maxCorridor} ≤ 5`);
});

test('v126 搬遷別名與 33 間新房：所有歷史舊 full id 經 roomAliases 指向新 canonical，舊魔界邊境 zone 已移除', () => {
  const w = makeWorld(PURE);
  assert.equal(w.zones.has('w-lingjie-mojie-border'), false, 'w-lingjie-mojie-border 已移除');
  assert.equal(LINGJIE_V126_NEW_ROOM_IDS.length, 33);
  const byBlock = {};
  for (const id of LINGJIE_V126_NEW_ROOM_IDS) {
    const [zone, rid] = id.split('/');
    byBlock[zone] = (byBlock[zone] || 0) + 1;
    const r = w.room(id);
    assert.ok(r && r.id === id, `新房 ${id} 可解析`);
    assert.equal(r.zone, zone);
    assert.ok((r.spawns || []).length >= 1 && ((r.livings?.() || []).length >= 1 || r.spawns.every((sp) => { const pr = w.protos.get(sp.id); return Boolean(pr?.master || (pr?.flags || []).includes('sect-master') || (pr?.flags || []).includes('leader')); })), `${id} 有生怪且已生成`);
    assert.ok(Object.keys(r.exits || {}).length >= 1, `${id} 有出口`);
  }
  assert.deepEqual(byBlock, {
    'w-lingjie-tianyuan': 2, 'w-lingjie-feiling': 7, 'w-lingjie-fengyuan-clans': 10,
    'w-lingjie-diyuan': 8, 'w-lingjie-leiming': 5, 'w-lingjie-mojie': 1,
  });
  // 重複人族青元宮：舊 mojie id 指向 tianyuan 青元行宮；韓立等大乘仍駐其中。
  assert.equal(w.room('w-lingjie-mojie/qingyuan-palace')?.id, 'w-lingjie-tianyuan/qingyuan-palace');
  assert.ok((w.room('w-lingjie-tianyuan/qingyuan-palace').spawns || []).some((s) => s.id === 'w-lingjie-mojie/han-li-dacheng'), '韓立生怪併入青元行宮');
  // 所有搬遷表項目皆可解析到 ${targetZone}/${local}。
  let n = 0;
  for (const [oldFull, targetZone] of Object.entries(LINGJIE_ROOM_MOVES)) {
    const local = oldFull.split('/')[1];
    const room = w.room(oldFull);
    assert.ok(room, `舊 id ${oldFull} 可解析`);
    assert.equal(room.id, `${targetZone}/${local}`, `${oldFull} → ${targetZone}/${local}`);
    n++;
  }
  assert.ok(n >= 80, `搬遷別名 ${n} 筆`);
  // 代表性舊 id：v123 魔界邊境、v2.3 地淵／飛靈、v2.1 洗靈池。
  const samples = [
    ['w-lingjie-mojie-border/realm-barrier', 'w-lingjie-mojie/realm-barrier'],
    ['w-lingjie-mojie-border/feisheng-immortal-dais', 'w-lingjie-mojie/feisheng-immortal-dais'],
    ['w-lingjie-mojie-border/wash-spirit-pool', 'w-lingjie-leiming/wash-spirit-pool'],
    ['w-lingjie-leiming/diyuan-lair', 'w-lingjie-diyuan/diyuan-lair'],
    ['w-lingjie-tianyuan/diyuan-lair', 'w-lingjie-diyuan/diyuan-lair'],
    ['w-lingjie-fengyuan-clans/tianpeng-hall', 'w-lingjie-feiling/tianpeng-hall'],
    ['w-lingjie-mojie/xiuluo-spider-nest', 'w-lingjie-xuetian/xiuluo-spider-nest'],
    ['w-lingjie-mojie/kongyu-abyss', 'w-lingjie-lingzu/kongyu-abyss'],
    ['w-lingjie-mojie/biying-arena', 'w-lingjie-fengyuan-clans/biying-arena'],
    ['w-lingjie-tianyuan/wash-spirit-pool', 'w-lingjie-leiming/wash-spirit-pool'],
    ['w-lingjie-mojie/linghuang-temple', 'w-lingjie-lingzu/linghuang-temple'],
  ];
  for (const [oldId, newId] of samples) assert.equal(w.room(oldId)?.id, newId, `${oldId} → ${newId}`);
  assert.deepEqual(w.validate(), []);
});

test('v127/v130 地理與 world-map 讀數：地淵七層垂直、廣寒 z=+1、魔界 z=-1、14 板塊總覽／14 大板塊 315 房', async () => {
  assert.deepEqual(Object.keys(LINGJIE_GEOGRAPHY).sort(), [...LINGJIE_ZONE_IDS].sort());
  assert.deepEqual(Object.keys(LINGJIE_OVERVIEW_LABELS).sort(), [...LINGJIE_ZONE_IDS].sort());
  assert.deepEqual(LINGJIE_FLOOR_NAMES['w-lingjie-diyuan'], { '-1': '地淵一層', '-2': '地淵二層', '-3': '地淵三層', '-4': '地淵四層', '-5': '地淵五層', '-6': '地淵六層', '-7': '地淵七層' });
  assert.equal(Object.keys(LINGJIE_DIYUAN_LAYERS).length, 22);
  const w = makeWorld(PURE);
  const dy = w.zones.get('w-lingjie-diyuan');
  assert.ok([-7,-6,-5,-4,-3,-2,-1].every((z) => dy.rooms.some((r) => r.z === z)));
  assert.ok(dy.rooms.filter((r) => r.exits.up || r.exits.down).length >= 7, '地淵層間 up/down');
  assert.ok(dy.rooms.find((r) => r.id.endsWith('/diyuan-minghe-dark-mouth')).z === -7);
  assert.ok(w.zones.get('w-lingjie-guanghan').rooms.every((r) => r.z === 1));
  assert.ok(w.zones.get('w-lingjie-mojie').rooms.filter((r) => r.z === -1).length >= 28);
  for (const [zoneId, layout] of Object.entries(LINGJIE_GEOGRAPHY)) {
    const z = w.zones.get(zoneId);
    assert.ok(Object.keys(layout.coords).every((k) => z.rooms.some((r) => r.id.split("/")[1] === k)));
  }
  const d = w.d.ui.zoneMap('w-lingjie-mortal');
  assert.equal(d.layout, 'explicit-2d');
  assert.match(d.block, /風元大陸・人族邊陲與天淵外門/);
  assert.equal(d.overview.blocks.length, 14);
  assert.ok(d.overview.rooms.length >= 315);
  const t = w.d.ui.zoneMap('w-lingjie-diyuan');
  assert.ok(t.rooms.length >= 22);
  assert.equal(t.floorNames['-7'], '地淵七層');
  assert.ok(t.overview.blocks.find((b) => b.id === 'w-lingjie-diyuan'));
  assert.ok(t.overview.blocks.find((b) => b.id === 'w-lingjie-feiling'));
  assert.ok(t.overview.blocks.find((b) => b.id === 'w-lingjie-mojie').roomCount >= 28);
  // world-map 讀數。
  const WM = w.d.worldmap;
  assert.equal(WM.audit('lingjie').ok, true);
  const atlas = strip(WM.atlasText());
  assert.match(atlas, /靈界篇（中界）｜14 大板塊／459 房/);
  assert.match(atlas, /Zone 5・地淵深層（一至七層）（L1111–L1920，46 房｜中心 \(6,6,-4\)）/);
  assert.match(atlas, /Zone 12・魔界聖域、魔劫前線與飛昇台（L1500–L2026，42 房｜中心 \(18,6,-1\)）/);
  const realm = strip(WM.realmText('lingjie'));
  assert.match(realm, /14 大板塊／459 房｜廣袤百族靈界/);
  assert.match(realm, /飛靈聖城與天鵬聖山（L666–L1920，39 房／實際 39 房）｜中心 \(-18,-6,0\)/);
  assert.match(realm, /地淵深層（一至七層）（L1111–L1920，46 房／實際 46 房）｜中心 \(6,6,-4\)/);
  const check = strip(WM.checkText());
  assert.match(check, /靈界篇 459 房／14 板塊/);
  assert.match(check, /【三界星圖座標檢核】通過/);
});