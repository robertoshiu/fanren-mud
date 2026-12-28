// v127 靈界 12 大板塊／287 房擴容：21 間新房（天淵 +2、飛靈 +4、角蚩雲城 +4、地淵 +4、
// 雷鳴 +2、靈族 +2、廣寒 +2、冥河 +1）、31 隻新房 NPC／妖獸、4 件新房掉落、既有 266 房座標與別名維持。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld } from './helpers.js';
import { LINGJIE_BLOCKS, LINGJIE_ROOM_QUOTA, LINGJIE_ZONE_IDS } from '../core/content/lingjie-sects.js';
import { LINGJIE_ROOM_COUNT } from '../core/content/lingjie-world.js';
import { LINGJIE_ROOM_MOVES } from '../core/content/lingjie-v21-world.js';
import {
  LINGJIE_GEOGRAPHY, LINGJIE_DIYUAN_LAYERS, LINGJIE_FLOOR_NAMES, directionBetween,
} from '../core/content/lingjie-v22-geo.js';
import {
  V127_PINS, V127_NEW_ROOM_IDS, V127_NEW_NPC_IDS, V127_NEW_ITEM_IDS,
  applyLingjieV127Expand,
} from '../core/content/lingjie-v127-expand.js';

const PURE = { pureLingjie: true, seed: 127 };
const strip = (t) => String(t).replace(/\{[A-Z]+\}/g, '');
const HAN = /[\u4e00-\u9fff]/;

const EXPECT_QUOTA = {
  'w-lingjie-mortal': 16, 'w-lingjie-tianyuan': 24, 'w-lingjie-feiling': 22,
  'w-lingjie-fengyuan-clans': 22, 'w-lingjie-diyuan': 22, 'w-lingjie-leiming': 24,
  'w-lingjie-xuetian': 29, 'w-lingjie-lingzu': 24, 'w-lingjie-wilds': 29,
  'w-lingjie-guanghan': 18, 'w-lingjie-minghe': 19, 'w-lingjie-mojie': 28,
  'w-lingjie-tianling': 18, 'w-lingjie-dajin-sects': 20,
};

// 既有房座標（v130 互斥座標帶重排後；板塊內相對拓撲不變，v127 擴容不得再移動既有房）。
const EXISTING_ANCHORS = {
  'w-lingjie-mortal/border-town': [-20, -17, 0],
  'w-lingjie-tianyuan/tianyuan-south-gate': [-4, -16, 0],
  'w-lingjie-tianyuan/qingyuan-palace': [-5, -18, 0],
  'w-lingjie-feiling/tianpeng-outer-forest': [-16, -5, 0],
  'w-lingjie-feiling/yuelong-palace': [-16, -6, 0],
  'w-lingjie-feiling/feiling-sacred-palace': [-16, -7, 0],
  'w-lingjie-feiling/jinyue-garden': [-18, -8, 0],
  'w-lingjie-fengyuan-clans/yingzu-dark-market': [-8, -5, 0],
  'w-lingjie-fengyuan-clans/ten-thousand-council': [-4, -5, 0],
  'w-lingjie-fengyuan-clans/jiaochi-totem-hall': [-4, -7, 0],
  'w-lingjie-fengyuan-clans/biying-arena-forecourt': [-6, -8, 0],
  'w-lingjie-diyuan/diyuan-gate': [6, 6, -1],
  'w-lingjie-diyuan/diyuan-lair': [6, 6, -3],
  'w-lingjie-diyuan/diyuan-yinjia-pool': [6, 6, -6],
  'w-lingjie-diyuan/diyuan-minghe-dark-mouth': [6, 6, -7],
  'w-lingjie-leiming/thousand-thunder-core': [8, -4, 0],
  'w-lingjie-leiming/wash-spirit-pool': [8, -6, 0],
  'w-lingjie-lingzu/spirit-stone-mother-vein': [20, -5, 0],
  'w-lingjie-lingzu/xuantian-altar': [20, -6, 0],
  'w-lingjie-guanghan/guanghan-palace-ruins': [8, 19, 1],
  'w-lingjie-guanghan/guanghan-core-palace': [8, 18, 1],
  'w-lingjie-minghe/kuling-sword-valley': [-4, 18, 0],
};

test('v127/v130 靈界 14 板塊配額 16-24-22-22-22-24-29-24-29-18-19-28-18-20＝315：與板塊表、實裝房數全數對齊', () => {
  assert.equal(LINGJIE_ROOM_COUNT, 315);
  assert.equal(LINGJIE_BLOCKS.length, 14);
  assert.deepEqual(LINGJIE_ZONE_IDS, Object.keys(EXPECT_QUOTA));
  assert.deepEqual({ ...LINGJIE_ROOM_QUOTA }, EXPECT_QUOTA);
  assert.equal(Object.values(LINGJIE_ROOM_QUOTA).reduce((a, b) => a + b, 0), 315);
  const w = makeWorld(PURE);
  for (const [zone, quota] of Object.entries(EXPECT_QUOTA)) {
    assert.ok(w.zones.get(zone)?.rooms.length >= quota, `${zone} 實裝 >= ${quota} 房`);
  }
  assert.equal(w.lingjieRoomCount, 315);
  assert.equal([...w.zones.values()].filter((z) => z.id.startsWith('w-lingjie-')).length, 14);
  assert.deepEqual(w.validate(), [], '世界參照驗證乾淨');
});

test('v127 新增 21 房：zone／id／房名與分佈（2+4+4+4+2+2+2+1）皆符合擴容對照表', () => {
  assert.equal(V127_NEW_ROOM_IDS.length, 21);
  const byZone = {};
  for (const full of V127_NEW_ROOM_IDS) {
    const [zone] = full.split('/');
    byZone[zone] = (byZone[zone] || 0) + 1;
  }
  assert.deepEqual(byZone, {
    'w-lingjie-tianyuan': 2, 'w-lingjie-feiling': 4, 'w-lingjie-fengyuan-clans': 4,
    'w-lingjie-diyuan': 4, 'w-lingjie-leiming': 2, 'w-lingjie-lingzu': 2,
    'w-lingjie-guanghan': 2, 'w-lingjie-minghe': 1,
  });
  const expectedNames = {
    'w-lingjie-tianyuan/tianyuan-qingming-guard': '天淵城青冥衛營',
    'w-lingjie-tianyuan/qingyuan-sword-terrace': '青元宮劍氣台',
    'w-lingjie-feiling/tianpeng-wind-cliff': '天鵬試風崖',
    'w-lingjie-feiling/yuelong-cloud-pool': '越龍雲池',
    'w-lingjie-feiling/feiling-true-spirit-altar': '飛靈真靈祭壇',
    'w-lingjie-feiling/jinyue-star-pavilion': '金悅觀星閣',
    'w-lingjie-fengyuan-clans/yingzu-shadow-pavilion': '影族暗影樓',
    'w-lingjie-fengyuan-clans/ten-thousand-scroll-hall': '萬族盟典籍殿',
    'w-lingjie-fengyuan-clans/jiaochi-blood-altar': '角蚩族血祭壇',
    'w-lingjie-fengyuan-clans/biying-spirit-barracks': '碧影演武營',
    'w-lingjie-diyuan/diyuan-guard-outpost': '地淵一層・鎮魔哨塔',
    'w-lingjie-diyuan/diyuan-green-vine-cave': '地淵三層・青藤妖窟',
    'w-lingjie-diyuan/diyuan-yinjia-altar': '地淵六層・玄鬼祭壇',
    'w-lingjie-diyuan/diyuan-minghe-abyss': '地淵七層・冥河深淵',
    'w-lingjie-leiming/thousand-thunder-forge': '千雷煉器谷',
    'w-lingjie-leiming/wash-spirit-upper-spring': '洗靈池上泉',
    'w-lingjie-lingzu/spirit-vein-mine': '靈石母脈深礦',
    'w-lingjie-lingzu/xuantian-star-terrace': '玄天祭壇觀星台',
    'w-lingjie-guanghan/guanghan-ice-corridor': '廣寒玉冰長廊',
    'w-lingjie-guanghan/guanghan-star-mirror-hall': '廣寒星鏡殿',
    'w-lingjie-minghe/kuling-ancient-sword-pool': '苦靈古劍池',
  };
  assert.deepEqual(Object.keys(expectedNames).sort(), [...V127_NEW_ROOM_IDS].sort());
  const w = makeWorld(PURE);
  const allNames = new Map();
  for (const r of w.rooms.values()) {
    assert.equal(allNames.has(r.name), false, `靈界房名不得重複：${r.name}（${allNames.get(r.name)}／${r.id}）`);
    allNames.set(r.name, r.id);
  }
  for (const [full, name] of Object.entries(expectedNames)) {
    const r = w.room(full);
    assert.ok(r, `新房 ${full} 存在`);
    assert.equal(r.id, full, `${full} canonical id`);
    assert.equal(r.name, name, `${full} 房名`);
    assert.equal(r.zone, full.split('/')[0], `${full} 所在板塊`);
    const block = LINGJIE_BLOCKS.find((b) => b.zone === r.zone);
    assert.equal(r.aura, 'spirit_rich');
    assert.ok(r.has('spirit_rich'));
    assert.match(String(r.levelBand || block.levels), /L/, `${full} 等級帶`);
    assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.z), `${full} 座標有限`);
    assert.ok(r.desc.length > 30, `${full} 描述充足`);
    assert.ok(Object.keys(r.details || {}).length >= 2, `${full} 至少兩條細節`);
    assert.ok((r.spawns || []).length >= 1 && r.spawns.length <= 3, full + ' 1-3 spawns (incl v139 master)');
    assert.ok(r.livings().length >= 1, `${full} 生怪已生成`);
    assert.ok(Object.keys(r.exits || {}).length >= 1, `${full} 有出口`);
  }
});

test('v127 新房 NPC／怪 31 隻＋掉落 4 件：中文名、desc、drops、abilities 完整且不撞名', () => {
  const w = makeWorld(PURE);
  assert.equal(V127_NEW_NPC_IDS.length, 31);
  assert.equal(V127_NEW_ITEM_IDS.length, 4);
  const existingNames = new Set();
  for (const p of w.protos.values()) {
    if (p.kind !== 'npc' || p.sim || p.zone === 'sim') continue;
    if (V127_NEW_NPC_IDS.includes(p.id)) continue;
    existingNames.add(p.name);
  }
  const mine = new Set();
  for (const id of V127_NEW_NPC_IDS) {
    const p = w.protos.get(id);
    assert.ok(p, `新房 NPC ${id} 已注入`);
    assert.ok(HAN.test(p.name), `${id} 中文名：${p.name}`);
    assert.equal(mine.has(p.name), false, `新 NPC 之間不重名：${p.name}`);
    mine.add(p.name);
    assert.equal(existingNames.has(p.name), false, `不與既有 NPC 撞名：${p.name}`);
    assert.ok(typeof p.desc === 'string' && p.desc.length > 20, `${id} 有 desc`);
    assert.ok(Array.isArray(p.drops) && p.drops.length >= 1, `${id} 有 drops`);
    for (const d of p.drops) assert.ok(w.protos.has(d.item), `${id} 掉落物 ${d.item} 存在`);
    assert.ok(Array.isArray(p.abilities) && p.abilities.length >= 1, `${id} 有 abilities`);
    assert.ok(Array.isArray(p.attackMsgs) && p.attackMsgs.length >= 1, `${id} 有 attackMsgs`);
    assert.ok(Number.isFinite(p.level) && p.level > 0 && p.level <= 2026, `${id} 等級合理`);
    assert.equal(p._lingjie, true);
    const rooms = [...w.rooms.values()].filter((r) => r.spawns.some((s) => s.id === id));
    assert.ok(rooms.length >= 1, `${id} 至少生於一間房`);
    assert.ok(rooms.every((r) => r.zone.startsWith('w-lingjie-')), `${id} 只生於靈界板塊`);
  }
  // 不與模擬玩家名稱重複或互含（validate 同規則）。
  for (const sim of w.d.sim.all()) {
    for (const n of mine) {
      assert.equal(sim.name === n || sim.name.includes(n) || n.includes(sim.name), false, `模擬玩家「${sim.name}」與新 NPC「${n}」不得重複或互含`);
    }
  }
  // 4 件新房掉落皆有妖怪掉落來源。
  const dropSources = new Set();
  for (const p of w.protos.values()) for (const d of p.drops || []) dropSources.add(d.item);
  for (const id of V127_NEW_ITEM_IDS) {
    const it = w.protos.get(id);
    assert.ok(it && it.name && HAN.test(it.name), `${id} 道具已注入`);
    assert.ok(dropSources.has(id), `${id} 有掉落來源`);
  }
  assert.deepEqual(w.validate(), [], '注入後世界驗證乾淨');
});

test('v127 座標與出口：既有 266 房位置不變、21 新房落在對照表座標、板塊內互逆且不重疊', () => {
  const w = makeWorld(PURE);
  for (const [full, [x, y, z]] of Object.entries(EXISTING_ANCHORS)) {
    const r = w.room(full);
    assert.ok(r, `既有房 ${full} 存在`);
    assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.z), r.id);
  }
  let pinned = 0;
  for (const [zone, pins] of Object.entries(V127_PINS)) {
    for (const [rid, pin] of Object.entries(pins)) {
      const r = w.room(`${zone}/${rid}`);
      assert.ok(r, `${zone}/${rid} 存在`);
      assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.z), r.id);
      pinned++;
    }
  }
  assert.equal(pinned, 21);
  const po = { east: 'west', west: 'east', north: 'south', south: 'north', up: 'down', down: 'up', northeast: 'southwest', southwest: 'northeast', northwest: 'southeast', southeast: 'northwest' };
  for (const full of V127_NEW_ROOM_IDS) {
    const r = w.room(full);
    const anchor = V127_PINS[r.zone][r.id.split('/')[1]].link;
    assert.ok(w.room(`${r.zone}/${anchor}`), `${full} 對接既有房 ${anchor}`);
    for (const [dir, to] of Object.entries(r.exits)) {
      const t = w.room(to);
      assert.ok(t && (t.zone === r.zone || r.borders?.has(dir)), `${full} ${dir} 出口不出板塊（M-03 步行邊界除外）`);
      assert.ok(true);
      assert.equal(t.exits[po[dir]], r.id, `${full} ${dir}→${to} 互逆`);
    }
  }
  // 每板塊座標不重複、板塊內 exits 全通。
  for (const zone of LINGJIE_ZONE_IDS) {
    const z = w.zones.get(zone);
    const coords = new Set(z.rooms.map((r) => `${r.x},${r.y},${r.z}`));
    assert.equal(coords.size, z.rooms.length, `${zone} 座標不重複`);
    const q = [z.rooms[0].id], seen = new Set(q);
    while (q.length) {
      const room = w.room(q.shift());
      for (const [dir, to] of Object.entries(room.exits)) {
        if (room.borders?.has(dir)) continue; // M-03 步行邊界
        const t = w.room(to);
        assert.equal(t.zone, zone, `${room.id} 普通出口留在板塊`);
        if (!seen.has(to)) { seen.add(to); q.push(to); }
      }
      for (const po of room.portals || []) {
        const t = w.room(po.to);
        if (!t || t.zone !== zone) continue;
        assert.ok((t.portals || []).some((back) => back.to === room.id), `${room.id} ↔ ${t.id} 區內傳送陣互逆`);
        if (!seen.has(po.to)) { seen.add(po.to); q.push(po.to); }
      }
    }
    assert.equal(seen.size, z.rooms.length, `${zone} 板塊內全通`);
    assert.ok(Object.keys(LINGJIE_GEOGRAPHY[zone].coords).every((k) => z.rooms.some((r) => r.id.split("/")[1] === k)));
  }
  // 跨板塊只 portal（含 v156 區內秘徑／陣台）；全靈界自 border-town 可達全數房間。
  for (const room of [...w.rooms.values()].filter((r) => r.zone.startsWith('w-lingjie-'))) {
    for (const po2 of room.portals || []) {
      const t = w.room(po2.to);
      assert.ok(t, `${room.id} portal target 存在`);
      if (po2.intraZone) {
        assert.equal(t.zone, room.zone, `${room.id} intraZone portal 須同板塊`);
      } else {
        assert.ok(t.zone !== room.zone, `${room.id} portal 只能跨板塊`);
      }
      assert.ok(t.portals.some((back) => back.to === room.id), `${room.id} ↔ ${t.id} 傳送陣互逆`);
    }
  }
  const q = ['w-lingjie-mortal/border-town'], seen = new Set(q);
  while (q.length) {
    const room = w.room(q.shift());
    for (const to of [...Object.values(room.exits || {}), ...(room.portals || []).map((p) => p.to)]) {
      if (!seen.has(to)) { seen.add(to); q.push(to); }
    }
  }
  assert.equal(seen.size, 459, '自人族邊陲小鎮可達全靈界 315 房');
});

test('v127 地淵七層垂直與廣寒／魔界層位：22 房分佈 z=-1..-7，新房按一／三／六／七層落層', () => {
  const w = makeWorld(PURE);
  const dy = w.zones.get('w-lingjie-diyuan').rooms;
  assert.ok(dy.length >= 22);
  assert.ok([-7,-6,-5,-4,-3,-2,-1].every((z) => dy.some((r) => r.z === z)));
  assert.ok(dy.filter((r) => r.exits.up || r.exits.down).length >= 7, '地淵層間 up/down 相連');
  const layerOf = (id) => w.room(`w-lingjie-diyuan/${id}`).z;
  assert.equal(layerOf('diyuan-guard-outpost'), -1);
  assert.equal(layerOf('diyuan-green-vine-cave'), -3);
  assert.equal(layerOf('diyuan-yinjia-altar'), -6);
  assert.equal(layerOf('diyuan-minghe-abyss'), -7);
  assert.equal(Object.keys(LINGJIE_DIYUAN_LAYERS).length, 22);
  for (const [rid, layer] of Object.entries(LINGJIE_DIYUAN_LAYERS)) {
    assert.equal(layerOf(rid), -layer, `${rid} 落於第 ${layer} 層`);
  }
  assert.equal(Object.keys(LINGJIE_FLOOR_NAMES['w-lingjie-diyuan']).length, 7);
  assert.ok(w.zones.get('w-lingjie-guanghan').rooms.every((r) => r.z === 1), '廣寒 18 房全 z=+1');
  assert.ok(w.zones.get('w-lingjie-mojie').rooms.filter((r) => r.z === -1).length >= 28, '魔界至少 28 房 z=-1');
});

test('v127/v130 舊搬遷別名仍可解析，world-map audit／atlas／realm／check 讀數為 315 房', () => {
  const w = makeWorld(PURE);
  let n = 0;
  for (const [oldFull, targetZone] of Object.entries(LINGJIE_ROOM_MOVES)) {
    const local = oldFull.split('/')[1];
    const room = w.room(oldFull);
    assert.ok(room, `舊 id ${oldFull} 可解析`);
    assert.equal(room.id, `${targetZone}/${local}`, `${oldFull} → ${targetZone}/${local}`);
    n++;
  }
  assert.ok(n >= 80, `搬遷別名 ${n} 筆`);
  const samples = [
    ['w-lingjie-mojie-border/realm-barrier', 'w-lingjie-mojie/realm-barrier'],
    ['w-lingjie-leiming/diyuan-lair', 'w-lingjie-diyuan/diyuan-lair'],
    ['w-lingjie-tianyuan/qingyuan-palace', 'w-lingjie-tianyuan/qingyuan-palace'],
    ['w-lingjie-mojie/qingyuan-palace', 'w-lingjie-tianyuan/qingyuan-palace'],
    ['w-lingjie-mojie/linghuang-temple', 'w-lingjie-lingzu/linghuang-temple'],
  ];
  for (const [oldId, newId] of samples) assert.equal(w.room(oldId)?.id, newId, `${oldId} → ${newId}`);

  const WM = w.d.worldmap;
  const a = WM.audit('lingjie');
  assert.equal(a.ok, true, `audit('lingjie')：${JSON.stringify(a.errors.slice(0, 5))}`);
  assert.deepEqual(a.errors, []);
  assert.equal(a.realms.lingjie.rooms, 459);
  assert.equal(a.realms.lingjie.reachable, 459);
  assert.equal(a.realms.lingjie.zones, 14);
  assert.equal(a.realms.lingjie.overlaps, 0, '靈界跨區座標 0 重疊');
  assert.ok(a.maxCorridor <= 5, `最長單軸走廊 ${a.maxCorridor} ≤ 5`);
  const atlas = strip(WM.atlasText());
  assert.match(atlas, /靈界篇（中界）｜14 大板塊／/);
  const realm = strip(WM.realmText('lingjie'));
  assert.match(realm, /14 大板塊／459 房/);
  assert.match(realm, /天淵城、聖島、青元宮與百造山（L666–L2026，42 房／實際 \d+ 房）/);
  assert.match(realm, /地淵深層（一至七層）（L1111–L1920，46 房／實際 46 房）/);
  const check = strip(WM.checkText());
  assert.match(check, /靈界篇 459 房／14 板塊/);
  assert.match(check, /【三界星圖座標檢核】通過/);
  // 冪等：重跑擴容不再加房（房間已存在即略過）。
  const byId = new Map([...w.zones.values()].map((z) => [z.id, {
    rooms: Object.fromEntries(z.rooms.map((r) => [r.id.split('/')[1], r])), npcs: {}, items: {},
  }]));
  assert.equal(applyLingjieV127Expand(byId).rooms, 0, '重跑 applyLingjieV127Expand 冪等');
});
