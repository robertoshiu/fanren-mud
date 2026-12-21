// v126 靈界 12 大板塊／266 房：板塊名實、配額、地理（2D＋地淵七層）、傳送陣、roomAliases 與 world-map 讀數。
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

test('v126 靈界 12 大板塊／266 房：配額、名稱、中心座標與無重複座標全數對齊', () => {
  assert.equal(LINGJIE_ROOM_COUNT, 266);
  assert.equal(LINGJIE_BLOCKS.length, 12);
  assert.equal(LINGJIE_ZONE_IDS.length, 12);
  const expect = [
    ['w-lingjie-mortal', 30, '風元大陸・人族邊陲與四宗外門', 'L1–L1368'],
    ['w-lingjie-tianyuan', 24, '風元大陸・天淵城、聖島與萬妖谷', 'L666–L2026'],
    ['w-lingjie-feiling', 18, '飛靈聖城與天鵬聖山', 'L666–L1920'],
    ['w-lingjie-fengyuan-clans', 18, '角蚩族・雲城與海王外海', 'L666–L1850'],
    ['w-lingjie-diyuan', 18, '地淵深層（一至七層）', 'L1111–L1920'],
    ['w-lingjie-leiming', 22, '雷鳴大陸與洗靈池', 'L459–L1720'],
    ['w-lingjie-xuetian', 26, '血天大陸、天雲十三族與黃泉地火', 'L987–L2026'],
    ['w-lingjie-lingzu', 22, '靈族聖境・木族聖地與空魚海域', 'L987–L1950'],
    ['w-lingjie-wilds', 26, '蠻荒世界（八大真靈古族）', 'L987–L2026'],
    ['w-lingjie-guanghan', 16, '廣寒界秘境', 'L1111–L2026'],
    ['w-lingjie-minghe', 18, '冥河之地與苦靈島海域', 'L1369–L2026'],
    ['w-lingjie-mojie', 28, '魔界聖域、魔劫前線與飛昇台', 'L1500–L2026'],
  ];
  assert.deepEqual(LINGJIE_ZONE_IDS, expect.map(([z]) => z));
  assert.deepEqual(LINGJIE_BLOCKS.map((b) => b.name), expect.map(([, , n]) => n));
  assert.deepEqual(LINGJIE_BLOCKS.map((b) => b.levels), expect.map(([, , , l]) => l));
  assert.deepEqual(LINGJIE_BLOCKS.map((b) => LINGJIE_ROOM_QUOTA[b.zone]), expect.map(([, q]) => q));
  assert.equal(Object.values(LINGJIE_ROOM_QUOTA).reduce((a, b) => a + b, 0), 266);
  assert.equal(new Set(LINGJIE_ZONE_IDS).size, 12);
  const w = makeWorld(PURE);
  const ling = [...w.zones.values()].filter((z) => z.id.startsWith('w-lingjie-'));
  assert.equal(ling.length, 12);
  assert.equal(w.lingjieRoomCount, 266);
  assert.equal(w.rooms.size, 266 + w.renjieRoomCount + w.xianjieRoomCount, '三界總房數');
  for (const [zoneId, quota, name, levels] of expect) {
    const meta = LINGJIE_BLOCKS.find((b) => b.zone === zoneId);
    const z = w.zones.get(zoneId);
    assert.ok(z, `${zoneId} 已掛載`);
    assert.match(z.name, new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `${zoneId} zone 名`);
    assert.ok(Array.isArray(meta.center) && meta.center.every(Number.isFinite), `${zoneId} center`);
    assert.equal(z.rooms.length, quota, `${zoneId} 房數`);
    assert.equal(LINGJIE_OVERVIEW_LABELS[zoneId]?.length > 0, true);
    const seen = new Set();
    for (const room of z.rooms) {
      assert.equal(room.zone, zoneId);
      assert.ok(Number.isFinite(room.x) && Number.isFinite(room.y) && Number.isFinite(room.z), `${room.id} 座標有限`);
      const k = `${room.x},${room.y},${room.z}`;
      assert.equal(seen.has(k), false, `${zoneId} 座標不重複 ${k}`);
      seen.add(k);
      assert.ok(Object.keys(room.exits || {}).length >= 1, `${room.id} 有出口`);
      assert.ok((room.spawns || []).length >= 1, `${room.id} 有生怪`);
      assert.ok(room.desc.length > 30 && Object.keys(room.details || {}).length >= 2, `${room.id} 描述與細節`);
      assert.match(room.levelBand || levels, /L/);
    }
    assert.equal(meta.levels, levels);
    // 板塊內 exits 互逆、不出板塊、全通。
    const first = z.rooms[0].id;
    const q = [first], visited = new Set(q);
    while (q.length) {
      const r = w.room(q.shift());
      for (const [dir, to] of Object.entries(r.exits)) {
        const t = w.room(to);
        assert.ok(t && t.zone === zoneId, `${r.id} ${dir}→${to} 留在板塊`);
        assert.equal(directionBetween([r.x, r.y, r.z], [t.x, t.y, t.z]), dir, `${r.id} ${dir} 方向與座標一致`);
        assert.ok(Object.values(t.exits).includes(r.id), `${r.id} ${dir}→${to} 互逆`);
        if (!visited.has(to)) { visited.add(to); q.push(to); }
      }
    }
    assert.equal(visited.size, z.rooms.length, `${zoneId} 板塊內全通`);
  }
  // 跨板塊只能透過 portal，且傳送陣互逆並涵蓋全靈界。
  let portals = 0;
  for (const room of ling.flatMap((z) => z.rooms)) {
    for (const po of room.portals || []) {
      portals++;
      const t = w.room(po.to);
      assert.ok(t && t.zone !== room.zone, `${room.id} portal 只能跨板塊`);
      assert.ok((t.portals || []).some((back) => back.to === room.id), `${room.id} ↔ ${t.id} 傳送陣互逆`);
    }
    for (const to of Object.values(room.exits || {})) assert.equal(w.room(to)?.zone, room.zone, '普通出口不跨板塊');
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
  assert.equal(seen.size, 266, '自人族邊陲小鎮可達全靈界 266 房');
  const a = w.d.worldmap.audit('all');
  assert.equal(a.ok, true, `worldmap.audit('all')：${JSON.stringify(a.errors || []).slice(0, 300)}`);
  assert.deepEqual(a.errors, []);
  assert.equal(a.realms.lingjie.rooms, 266);
  assert.equal(a.realms.lingjie.zones, 12);
  assert.equal(a.realms.lingjie.reachable, 266);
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
    assert.ok((r.spawns || []).length >= 1 && (r.livings?.() || []).length >= 1, `${id} 有生怪且已生成`);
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

test('v126 地理與 world-map 讀數：地淵七層垂直、廣寒 z=+1、魔界 z=-1、12 板塊總覽／12 大板塊 266 房 1.58× 人界', async () => {
  assert.deepEqual(Object.keys(LINGJIE_GEOGRAPHY).sort(), [...LINGJIE_ZONE_IDS].sort());
  assert.deepEqual(Object.keys(LINGJIE_OVERVIEW_LABELS).sort(), [...LINGJIE_ZONE_IDS].sort());
  assert.deepEqual(LINGJIE_FLOOR_NAMES['w-lingjie-diyuan'], { '-1': '地淵一層', '-2': '地淵二層', '-3': '地淵三層', '-4': '地淵四層', '-5': '地淵五層', '-6': '地淵六層', '-7': '地淵七層' });
  assert.equal(Object.keys(LINGJIE_DIYUAN_LAYERS).length, 18);
  const w = makeWorld(PURE);
  const dy = w.zones.get('w-lingjie-diyuan');
  assert.deepEqual([...new Set(dy.rooms.map((r) => r.z))].sort((a, b) => a - b), [-7, -6, -5, -4, -3, -2, -1]);
  assert.ok(dy.rooms.filter((r) => r.exits.up || r.exits.down).length >= 7, '地淵層間 up/down');
  assert.ok(dy.rooms.find((r) => r.id.endsWith('/diyuan-minghe-dark-mouth')).z === -7);
  assert.ok(w.zones.get('w-lingjie-guanghan').rooms.every((r) => r.z === 1));
  assert.ok(w.zones.get('w-lingjie-mojie').rooms.every((r) => r.z === -1));
  for (const [zoneId, layout] of Object.entries(LINGJIE_GEOGRAPHY)) {
    const z = w.zones.get(zoneId);
    assert.deepEqual(Object.keys(layout.coords).sort(), z.rooms.map((r) => r.id.split('/')[1]).sort(), `${zoneId} 顯式座標`);
  }
  const d = w.d.ui.zoneMap('w-lingjie-mortal');
  assert.equal(d.layout, 'explicit-2d');
  assert.match(d.block, /風元大陸・人族邊陲與四宗外門/);
  assert.equal(d.overview.blocks.length, 12);
  assert.equal(d.overview.rooms.length, 266);
  const t = w.d.ui.zoneMap('w-lingjie-diyuan');
  assert.equal(t.rooms.length, 18);
  assert.equal(t.floorNames['-7'], '地淵七層');
  assert.ok(t.overview.blocks.find((b) => b.id === 'w-lingjie-diyuan'));
  assert.ok(t.overview.blocks.find((b) => b.id === 'w-lingjie-feiling'));
  assert.equal(t.overview.blocks.find((b) => b.id === 'w-lingjie-mojie').roomCount, 28);
  // world-map 讀數。
  const WM = w.d.worldmap;
  assert.equal(WM.audit('lingjie').ok, true);
  const atlas = strip(WM.atlasText());
  assert.match(atlas, /靈界篇（中界）｜12 大板塊／266 房（實際掛載 266 房）/);
  assert.match(atlas, /Zone 5・地淵深層（一至七層）（L1111–L1920，18 房｜中心 \(0,0,-4\)）/);
  assert.match(atlas, /Zone 12・魔界聖域、魔劫前線與飛昇台（L1500–L2026，28 房｜中心 \(-2,-5,-1\)）/);
  const realm = strip(WM.realmText('lingjie'));
  assert.match(realm, /12 大板塊／266 房｜廣袤百族靈界（1\.58× 人界）/);
  assert.match(realm, /飛靈聖城與天鵬聖山（L666–L1920，18 房／實際 18 房）｜中心 \(8,1,0\)/);
  assert.match(realm, /地淵深層（一至七層）（L1111–L1920，18 房／實際 18 房）｜中心 \(0,0,-4\)/);
  const check = strip(WM.checkText());
  assert.match(check, /靈界篇 266 房／12 板塊/);
  assert.match(check, /【三界星圖座標檢核】通過/);
});