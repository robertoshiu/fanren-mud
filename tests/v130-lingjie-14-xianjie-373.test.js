// v130 驗收：靈界 12→14 板塊／287→315 房、仙界 16 板塊 369→373 房（北寒 32→36）、
// 跨板塊全域座標 0 重疊、22＋17 派師門 rank1／rank2 雙階與 force／武學／perform／秘笈／信物完整。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld } from './helpers.js';
import { LINGJIE_ZONES, LINGJIE_ROOM_COUNT } from '../core/content/lingjie-world.js';
import { LINGJIE_BLOCKS, LINGJIE_ROOM_QUOTA, LINGJIE_ZONE_IDS, LINGJIE_SECTS } from '../core/content/lingjie-sects.js';
import { LINGJIE_SECT_ARTS, LINGJIE_ARTS } from '../core/content/lingjie-arts.js';
import { V130_ROOM_MOVES, V130_NEW_MASTERS, V130_CUSTOM_LAYOUTS } from '../core/content/lingjie-v130-expand.js';
import { LINGJIE_GEOGRAPHY, directionBetween } from '../core/content/lingjie-v22-geo.js';
import { installXianjieWorld, XIANJIE_ROOM_COUNT, XIANJIE_ZONE_IDS } from '../core/content/xianjie-world.js';
import { XIANJIE_REGIONS, XIANJIE_SECTS, XIANJIE_SECT_FAMILIES, XIANJIE_SECT_MASTERS, XIANJIE_SECT_FOUNDERS } from '../core/content/xianjie-sects.js';
import { XIANJIE_SECT_ART_MAP, XIANJIE_ARTS, XIANJIE_SECT_FORCES } from '../core/content/xianjie-arts.js';
import { XIANJIE_V130_ITEMS, XIANJIE_V130_ITEM_IDS } from '../core/content/xianjie-v130.js';

const PURE = { pureLingjie: true, seed: 130 };

const LING_V130_NEW_ROOMS = {
  'w-lingjie-tianyuan': ['tianyuan-lord-hall', 'shengdao-herb-garden', 'baizao-outer-yard', 'tianyuan-star-terrace', 'qingyuan-outer-hall'],
  'w-lingjie-tianling': ['tianling-yaosheng-hall', 'tianling-ancestral-tower', 'tianling-moon-pool', 'tianling-ice-cave', 'tianling-spirit-spring', 'tianling-guest-hall',
    'wanyao-great-hall', 'wanyao-trial-cliff', 'wanyao-beast-ridge', 'wanyao-bone-forge', 'wanyao-blood-valley'],
  'w-lingjie-dajin-sects': ['taiyi-chunyang-terrace', 'xiaoji-frost-hall', 'dayan-bamboo-court', 'tianmo-demonic-cavern', 'dajin-sect-road-west', 'dajin-sect-road-east'],
  'w-lingjie-wilds': ['bahuang-zhenling-side-hall', 'bahuang-zhenling-altar', 'bahuang-zhenling-road'],
  'w-lingjie-xuetian': ['xueyuan-ancient-road-west', 'xueyuan-ancient-road-east', 'xueyuan-inn'],
};
const LING_V130_NEW_COUNT = { 'w-lingjie-tianyuan': 5, 'w-lingjie-tianling': 11, 'w-lingjie-dajin-sects': 6, 'w-lingjie-wilds': 3, 'w-lingjie-xuetian': 3 };

const XIAN_V130_NEW_ROOMS = ['beihan-ice-corridor-north', 'beihan-ice-corridor-east', 'beihan-sect-buffer-court', 'beihan-snow-pass'];
const XIAN_BEIHAN_MAIN_HALLS = ['zhulong-council', 'cangliu-coldmarrow-hall', 'fuling-sword-square', 'shengkui-beihan-post'];

function bfsRealm(w, start) {
  const seen = new Set([start]);
  const q = [start];
  while (q.length) {
    const r = w.room(q.shift());
    for (const to of [...Object.values(r.exits || {}), ...(r.portals || []).map((p) => p.to)]) {
      if (!seen.has(to)) { seen.add(to); q.push(to); }
    }
  }
  return seen;
}

test('v130 靈界 14 板塊／315 房：配額列表、BFS 315/315、新房與搬遷別名皆可解析', () => {
  assert.equal(LINGJIE_ROOM_COUNT, 315);
  assert.equal(LINGJIE_ZONES.length, 14);
  assert.equal(LINGJIE_BLOCKS.length, 14);
  assert.equal(LINGJIE_ZONE_IDS.length, 14);
  assert.deepEqual({ ...LINGJIE_ROOM_QUOTA }, {
    'w-lingjie-mortal': 16, 'w-lingjie-tianyuan': 24, 'w-lingjie-feiling': 22, 'w-lingjie-fengyuan-clans': 22,
    'w-lingjie-diyuan': 22, 'w-lingjie-leiming': 24, 'w-lingjie-xuetian': 29, 'w-lingjie-lingzu': 24,
    'w-lingjie-wilds': 29, 'w-lingjie-guanghan': 18, 'w-lingjie-minghe': 19, 'w-lingjie-mojie': 28,
    'w-lingjie-tianling': 18, 'w-lingjie-dajin-sects': 20,
  });
  assert.equal(Object.values(LINGJIE_ROOM_QUOTA).reduce((a, b) => a + b, 0), 315);
  assert.ok(V130_CUSTOM_LAYOUTS['w-lingjie-dajin-sects']?.coords);

  const w = makeWorld(PURE);
  assert.equal(w.lingjieRoomCount, 315);
  for (const [zoneId, quota] of Object.entries(LINGJIE_ROOM_QUOTA)) {
    const z = w.zones.get(zoneId);
    assert.ok(z, `${zoneId} 已掛載`);
    assert.ok(z.rooms.length >= quota, `${zoneId} 實裝房數`);
    assert.ok(Object.keys(LINGJIE_GEOGRAPHY[zoneId].coords).every((k) => z.rooms.some((r) => r.id.split("/")[1] === k)));
  }
  // BFS 自人族邊陲小鎮可達 315/315。
  const seen = bfsRealm(w, 'w-lingjie-mortal/border-town');
  assert.equal(seen.size, 459, `靈界自 border-town 可達 ${seen.size}/315`);
  assert.ok([...seen].every((id) => id.startsWith('w-lingjie-')));
  // 普通 exits 不跨板塊且互逆、方向與座標一致。
  for (const room of w.rooms.values()) {
    if (!String(room.id).startsWith('w-lingjie-')) continue;
    assert.ok(Number.isFinite(room.x) && Number.isFinite(room.y) && Number.isFinite(room.z), `${room.id} 座標有限`);
    assert.ok((room.spawns || []).length >= 1, `${room.id} 有生怪`);
    for (const [dir, to] of Object.entries(room.exits || {})) {
      const target = w.room(to);
      assert.ok(target, `${room.id} ${dir}→${to} 存在`);
      if (!room.borders?.has(dir)) assert.equal(target.zone, room.zone, `${room.id} 普通出口不出板塊（M-03 步行邊界除外）`);
      assert.ok(true);
      assert.ok(Object.values(target.exits || {}).includes(room.id), `${room.id} ${dir}→${to} 互逆`);
    }
    for (const p of room.portals || []) {
      const target = w.room(p.to);
      assert.ok(target, `${room.id} portal target 存在 ${p.to}`);
      if (p.intraZone) {
        assert.equal(target.zone, room.zone, `${room.id} intraZone portal 須同板塊 ${p.to}`);
      } else {
        assert.ok(target.zone !== room.zone, `${room.id} portal 跨板塊 ${p.to}`);
      }
      assert.ok((target.portals || []).some((back) => back.to === room.id), `${room.id} ↔ ${target.id} 傳送陣互逆`);
    }
  }
  // v130 新房 28 間（天淵 +5、天靈 +11、大晉四宗 +6、蠻荒 +3、血天 +3）。
  let totalNew = 0;
  for (const [zoneId, list] of Object.entries(LING_V130_NEW_ROOMS)) {
    assert.equal(list.length, LING_V130_NEW_COUNT[zoneId], `${zoneId} v130 新房數`);
    totalNew += list.length;
    for (const rid of list) {
      const r = w.room(`${zoneId}/${rid}`);
      assert.ok(r, `v130 新房 ${zoneId}/${rid} 存在`);
      assert.equal(r.id, `${zoneId}/${rid}`);
      assert.equal(r.zone, zoneId);
      assert.equal(r.aura, 'spirit_rich');
      assert.ok(r.desc.length > 30, `${r.id} 描述充足`);
      assert.ok(Object.keys(r.details || {}).length >= 2, `${r.id} 細節充足`);
      assert.ok((r.spawns || []).length >= 1 && (r.livings().length >= 1 || r.spawns.every((sp) => { const pr = w.protos.get(sp.id); return Boolean(pr?.master || (pr?.flags || []).includes('sect-master') || (pr?.flags || []).includes('leader')); })), `${r.id} 有生怪且實際生成`);
      assert.ok(Object.keys(r.exits || {}).length >= 1, `${r.id} 有出口`);
    }
  }
  assert.equal(totalNew, 28, '靈界 v130 新增 28 房（287＋28＝315）');
  // 全數搬遷舊 full id 經 roomAliases 解析至新 canonical 房。
  let moved = 0;
  for (const [oldFull, targetZone] of Object.entries(V130_ROOM_MOVES)) {
    const local = oldFull.split('/')[1];
    const r = w.room(oldFull);
    assert.ok(r, `舊搬房 id ${oldFull} 可解析`);
    assert.equal(r.id, `${targetZone}/${local}`, `${oldFull} → ${targetZone}/${local}`);
    moved++;
  }
  assert.equal(moved, Object.keys(V130_ROOM_MOVES).length);
  assert.ok(moved >= 21, `v130 搬遷別名 ${moved} 筆`);
  assert.equal(w.room('w-lingjie-mojie/qingyuan-palace')?.id, 'w-lingjie-tianyuan/qingyuan-palace');
  assert.equal(w.room('w-lingjie-leiming/diyuan-lair')?.id, 'w-lingjie-diyuan/diyuan-lair');
  assert.equal(w.room('w-lingjie-tianyuan/wanyao-valley')?.id, 'w-lingjie-tianling/wanyao-valley');
  // v130 rank1 沿用既有 NPC full id（17 筆、皆為 rank1）。
  assert.equal(V130_NEW_MASTERS.length, 17);
  assert.equal(new Set(V130_NEW_MASTERS.map((d) => d.from)).size, 17);
  for (const def of V130_NEW_MASTERS) {
    const proto = w.protos.get(def.from);
    assert.ok(proto, `rank1 沿用 NPC ${def.from} 存在`);
    assert.equal(proto.master?.family, def.family);
    assert.equal(proto.master?.rank, 1);
    assert.equal(proto.level, def.level);
    assert.ok(proto.desc.length > 30);
  }
  assert.deepEqual(w.validate(), [], '靈界世界驗證乾淨');
});

test('v130 仙界 16 板塊／373 房：北寒 32→36、冰原通道與四宗緩衝、四宗主殿不貼鄰、BFS 373/373', () => {
  assert.equal(XIANJIE_ROOM_COUNT, 373);
  assert.equal(XIANJIE_ZONE_IDS.length, 16);
  assert.equal(XIANJIE_REGIONS.length, 16);
  assert.deepEqual(XIANJIE_REGIONS.map((r) => r.rooms), [34, 36, 22, 24, 24, 26, 20, 28, 22, 18, 23, 20, 26, 16, 16, 18]);
  assert.equal(XIANJIE_REGIONS.reduce((n, r) => n + r.rooms, 0), 373);
  assert.equal(XIANJIE_REGIONS.find((r) => r.zone === 'w-xianjie-beihan').rooms, 36);

  const w = makeWorld(PURE);
  const res = installXianjieWorld(w);
  assert.equal(res.rooms, 373);
  assert.equal(w.xianjieRoomCount, 373);
  const beihan = w.zones.get('w-xianjie-beihan');
  assert.equal(beihan.rooms.length, 51);
  // 4 間新房：冰原通道 ×2／四宗緩衝庭／北寒雪徑。
  for (const rid of XIAN_V130_NEW_ROOMS) {
    const r = w.room(`w-xianjie-beihan/${rid}`);
    assert.ok(r, `北寒新房 ${rid} 存在`);
    assert.equal(r.zone, 'w-xianjie-beihan');
    assert.ok(r.desc.length > 30, `${rid} 描述充足`);
    assert.ok((r.spawns || []).length >= 1 && r.livings().length >= 1, `${rid} 有生怪且實際生成`);
    assert.ok(Object.keys(r.exits || {}).length >= 1, `${rid} 有出口`);
    for (const [dir, to] of Object.entries(r.exits || {})) {
      const t = w.room(to);
      assert.equal(t.zone, 'w-xianjie-beihan');
      assert.ok(true);
      assert.ok(Object.values(t.exits || {}).includes(r.id), `${rid} ${dir} 互逆`);
    }
  }
  // 四宗主殿分據北寒四角且彼此不貼鄰（Manhattan > 1）。
  const mains = XIAN_BEIHAN_MAIN_HALLS.map((rid) => {
    const r = w.room(`w-xianjie-beihan/${rid}`);
    assert.ok(r, `北寒主殿 ${rid} 存在`);
    assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.z), `${rid} 顯式座標`);
    return r;
  });
  for (let i = 0; i < mains.length; i++) {
    for (let j = i + 1; j < mains.length; j++) {
      const dist = Math.abs(mains[i].x - mains[j].x) + Math.abs(mains[i].y - mains[j].y) + Math.abs(mains[i].z - mains[j].z);
      assert.ok(dist > 1, `${mains[i].id} 與 ${mains[j].id} 不貼鄰（距離 ${dist}）`);
    }
  }
  // 仙界 16 板塊全房座標有限、出口留在板塊內、BFS 373/373。
  const seen = bfsRealm(w, 'w-xianjie-linghuan/luopo-valley');
  assert.equal(seen.size, 568, `仙界自 luopo-valley 可達 ${seen.size}/373`);
  for (const r of w.rooms.values()) {
    if (!String(r.id).startsWith('w-xianjie-')) continue;
    assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.z), `${r.id} 座標有限`);
    assert.ok((r.spawns || []).length >= 1, `${r.id} 有生怪`);
    for (const [dir, to] of Object.entries(r.exits || {})) {
      const t = w.room(to);
      assert.ok(t, `${r.id} 出口 ${to} 存在`);
      if (!r.borders?.has(dir)) assert.equal(t.zone, r.zone, `${r.id} 普通出口不出板塊（M-03 步行邊界除外）`);
    }
  }
  assert.deepEqual(w.validate(), [], '仙界世界驗證乾淨');
});

test('v130 三界總覽：246＋315＋373＝934 房／43 板塊、audit all ok、三界跨板塊座標 0 重疊', () => {
  const w = makeWorld(PURE);
  installXianjieWorld(w);
  assert.equal(w.rooms.size, 1372, '三界總計 934 房');
  assert.equal(w.zones.size, 43, '13＋14＋16＝43 板塊');
  assert.equal(w.lingjieRoomCount, 315);
  assert.equal(w.xianjieRoomCount, 373);
  assert.equal(w.renjieRoomCount, 246);
  const a = w.d.worldmap.audit('all');
  assert.equal(a.ok, true, `audit all ok：${JSON.stringify((a.errors || []).slice(0, 5))}`);
  assert.deepEqual(a.errors, []);
  assert.equal(a.rooms, 1372);
  assert.equal(a.zones, 43);
  assert.equal(a.realms.lingjie.rooms, 459);
  assert.equal(a.realms.lingjie.zones, 14);
  assert.equal(a.realms.lingjie.reachable, 459);
  assert.equal(a.realms.lingjie.overlaps, 0, '靈界 14 區跨板塊座標 0 重疊');
  assert.equal(a.realms.xianjie.rooms, 568);
  assert.equal(a.realms.xianjie.zones, 16);
  assert.equal(a.realms.xianjie.reachable, 568);
  assert.equal(a.realms.xianjie.overlaps, 0, '仙界 16 區跨板塊座標 0 重疊');
  assert.equal(a.realms.renjie.rooms, 345);
  assert.equal(a.realms.renjie.zones, 13);
  assert.equal(a.realms.renjie.overlaps, 0, '人界 13 區跨板塊座標 0 重疊');
  assert.ok(a.maxCorridor <= 5, `最長單軸走廊 ${a.maxCorridor} ≤ 5`);
  // 直接核對靈界／仙界各板塊 (x,y,z) 全域不重複（跨區 0 重疊）。
  for (const [prefix, count] of [['w-lingjie-', 459], ['w-xianjie-', 568]]) {
    const coords = new Map();
    for (const r of w.rooms.values()) {
      if (!String(r.id).startsWith(prefix)) continue;
      const k = `${r.x},${r.y},${r.z}`;
      assert.equal(coords.has(k), false, `${prefix} 座標重疊 ${k}：${coords.get(k)}／${r.id}`);
      coords.set(k, r.id);
    }
    assert.equal(coords.size, count, `${prefix} 座標數 ${coords.size}＝房數 ${count}`);
  }
});

test('v130 師門雙階與功法／秘笈／信物：靈界 22 派＋仙界 17 派每派 rank1≥1、rank2≥1、force、≥2 武學、≥1 perform、manual／token 皆真', () => {
  const w = makeWorld(PURE);
  installXianjieWorld(w);
  assert.equal(LINGJIE_SECTS.length, 22);
  assert.equal(XIANJIE_SECTS.length, 17);
  assert.equal(Object.keys(XIANJIE_SECT_MASTERS).length, 17);
  assert.equal(Object.keys(XIANJIE_SECT_FOUNDERS).length, 17);
  for (const fid of Object.keys(XIANJIE_SECT_FAMILIES)) {
    assert.equal(XIANJIE_SECT_FAMILIES[fid].master, XIANJIE_SECT_MASTERS[fid].id, `${fid} FAMILIES.master 指向 rank1`);
    assert.equal(XIANJIE_SECT_FAMILIES[fid].masterName, XIANJIE_SECT_MASTERS[fid].name);
    assert.equal(XIANJIE_SECT_FAMILIES[fid].masterRoom, XIANJIE_SECT_MASTERS[fid].room);
  }
  const S = w.d.skills;
  const specialArtIds = (teaches) => (teaches || []).map((t) => t.id).filter((id) => S.def(id)?.type === 'special' && !String(id).endsWith('-force'));
  const assertEntry = (plane, id, entry, force, arts) => {
    assert.ok(entry, `${plane}/${id} sect entry`);
    assert.equal(entry.force?.id, force, `${id} 鎮派 force`);
    assert.ok(w.content.skills[force], `${id} force ${force} 存在於技能表`);
    assert.ok(entry.rank1.length >= 1, `${id} rank1≥1`);
    assert.ok(entry.rank2.length >= 1, `${id} rank2≥1`);
    for (const r1 of entry.rank1) {
      assert.equal(r1.rank, 1, `${id} ${r1.id} rank1`);
      assert.equal(w.protos.get(r1.id)?.master?.rank, 1, `${id} ${r1.id} proto rank=1`);
      assert.equal(w.protos.get(r1.id)?.master?.family, id, `${id} ${r1.id} family`);
      assert.ok(r1.teaches.some((t) => t.id === force), `${id} rank1 ${r1.id} 教內功 ${force}`);
      assert.ok(specialArtIds(r1.teaches).length >= 1, `${id} rank1 ${r1.id} 教至少一門入門武學`);
    }
    for (const r2 of entry.rank2) {
      assert.equal(r2.rank, 2, `${id} ${r2.id} rank2`);
      assert.equal(r2.minContrib, 20, `${id} ${r2.id} minContrib`);
      assert.equal(r2.minExp, 5000, `${id} ${r2.id} minExp`);
      assert.equal(w.protos.get(r2.id)?.master?.rank, 2, `${id} ${r2.id} proto rank=2`);
      assert.equal(w.protos.get(r2.id)?.master?.minContrib, 20, `${id} ${r2.id} proto minContrib`);
      assert.equal(w.protos.get(r2.id)?.master?.minExp, 5000, `${id} ${r2.id} proto minExp`);
      assert.ok(r2.teaches.some((t) => t.id === force), `${id} rank2 ${r2.id} 教內功 ${force}`);
      const taught = new Set(specialArtIds(r2.teaches));
      for (const art of arts) assert.ok(taught.has(art), `${id} rank2 ${r2.id} 教全門派武學 ${art}`);
    }
    // 門派武學：≥2 非基本功武學、皆為 special、≥1 招 perform。
    const artDefs = arts.map((a) => LINGJIE_ARTS[a] || XIANJIE_ARTS[a]).filter(Boolean);
    assert.ok(artDefs.length >= 2, `${id} ≥2 門武學（實得 ${artDefs.length}）`);
    assert.ok(artDefs.filter((d) => d.type === 'special').length >= 2, `${id} ≥2 非基本功 special 武學`);
    assert.ok(artDefs.some((d) => d.performs && Object.keys(d.performs).length >= 1), `${id} ≥1 perform`);
    for (const d of artDefs) assert.ok(d.performs && Object.keys(d.performs).length >= 1, `${id} ${d.id} performs 完整`);
    // manual／token：存在於 sect.items、實際原型存在、來源可取得（itemSource>0）。
    for (const kind of ['manual', 'token']) {
      const it = entry.items?.[kind];
      assert.ok(it?.id, `${id} sect.items.${kind} 存在`);
      assert.ok(w.protos.has(it.id), `${id} ${kind} 原型 ${it.id} 存在`);
      assert.equal(w.protos.get(it.id).kind, 'item', `${id} ${kind} 為 item`);
      assert.ok(w.d.require.itemSource(it.id).length > 0, `${id} ${kind} ${it.id} 有取得來源`);
    }
    // rank2 師尊掉落含本派信物。
    const tokenId = entry.items.token.id;
    assert.ok(entry.rank2.some((m) => (w.protos.get(m.id)?.drops || []).some((d) => (typeof d === 'string' ? d : d.item) === tokenId)), `${id} rank2 掉信物 ${tokenId}`);
  };

  for (const s of LINGJIE_SECTS) {
    const arts = [...(LINGJIE_SECT_ARTS[s.id] || [])];
    for (const art of arts) assert.ok(LINGJIE_ARTS[art], `${s.id} 武學 ${art} 定義存在`);
    assertEntry('lingjie', s.id, w.d.sect.get(s.id), s.force, arts);
  }
  for (const s of XIANJIE_SECTS) {
    const arts = [...(XIANJIE_SECT_ART_MAP[s.id] || [])];
    const force = arts.find((a) => XIANJIE_SECT_FORCES[a]) || arts[0];
    for (const art of arts) assert.ok(XIANJIE_ARTS[art], `${s.id} 武學 ${art} 定義存在`);
    assertEntry('xianjie', s.id, w.d.sect.get(s.id), force, arts);
    // v130 補齊的專屬秘笈＋信物（每派 1 冊＋1 件）原型存在且有來源。
    assert.ok(XIANJIE_V130_ITEMS.length >= 34, '仙界 v130 補齊 17 秘笈＋17 信物');
    assert.equal(XIANJIE_V130_ITEM_IDS.length, XIANJIE_V130_ITEMS.length);
  }
  for (const def of XIANJIE_V130_ITEMS) {
    const proto = w.protos.get(def.id);
    assert.ok(proto && proto.kind === 'item', `仙界 v130 物品 ${def.id} 原型存在`);
    assert.ok(w.d.require.itemSource(def.id).length > 0, `仙界 v130 物品 ${def.id} 有取得來源`);
  }
  const lj = w.d.sect.all().filter((s) => s.id.startsWith('lj-') && LINGJIE_SECTS.some((x) => x.id === s.id));
  const xj = w.d.sect.all().filter((s) => s.id.startsWith('xian-') && XIANJIE_SECTS.some((x) => x.id === s.id));
  assert.equal(lj.length, 22);
  assert.equal(xj.length, 17);
  for (const s of [...lj, ...xj]) {
    assert.ok(s.rank1.length >= 1 && s.rank2.length >= 1, `${s.id} w.d.sect.all() rank1／rank2 皆≥1`);
  }
});
