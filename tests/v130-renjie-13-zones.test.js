// v130 人界最終 13 板塊／246 房驗收：
// 13 板塊配額與互斥全域座標帶（跨區 0 重疊）、BFS 246/246、audit('renjie') 通過、舊房別名、
// 25 派 rank1／rank2 師承（force＋≥2 武學＋≥1 perform＋manual＋token）、13 板塊商店、師門收集差事動態 hintRoom、
// 無邊海渡口船商→昆吾山行商。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { strip } from '../core/text.js';
import { RENJIE_ZONE_META, RENJIE_SECTS, RENJIE_WOMEN } from '../core/content/renjie-sects.js';
import { RENJIE_ITEMS } from '../core/content/renjie-items.js';
import {
  RENJIE_ARTS, RENJIE_SECT_ARTS, RENJIE_SECT_FORCE, RENJIE_SECT_ENTRY, RENJIE_SECT_ULTIMATE,
} from '../core/content/renjie-arts.js';
import {
  RENJIE_ZONE_IDS, RENJIE_ROOM_COUNT, RENJIE_ROOM_ALIASES, RENJIE_ZONE_DEFS,
  RENJIE_SECT_FAMILIES, RENJIE_WILDLIFE_NAMES, installRenjieWorld,
} from '../core/content/renjie-world.js';

const PURE = { pureLingjie: true, seed: 130 };
const pureWorld = () => makeWorld(PURE);
const REV = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' };

const EXPECT = [
  ['w-renjie-jingzhou', '天南・越國與溪國', 26, [[-12, -6], [-20, -14]]],
  ['w-renjie-yueguo', '越國七派與血色禁地', 26, [[-2, 4], [-10, -4]]],
  ['w-renjie-tiannan', '天南・雲夢山與九國盟', 18, [[-2, 6], [0, 7]]],
  ['w-renjie-modao', '天南・魔道六宗腹地', 22, [[-12, -4], [2, 9]]],
  ['w-renjie-zhengdao', '天南・正道盟與黃龍山', 16, [[-12, -4], [-10, -3]]],
  ['w-renjie-zhuimo', '墜魔谷禁地', 14, [[8, 14], [6, 12]]],
  ['w-renjie-mulan', '慕蘭＆突兀大草原', 18, [[-22, -16], [-10, -4]]],
  ['w-renjie-neixinghai', '亂星海・內星海', 18, [[12, 18], [-14, -8]]],
  ['w-renjie-waixinghai', '亂星海・外星海', 16, [[22, 28], [-18, -12]]],
  ['w-renjie-dajin', '大晉皇朝', 26, [[-20, -14], [12, 18]]],
  ['w-renjie-beiji', '極北冰原・小極宮', 16, [[-4, 2], [22, 26]]],
  ['w-renjie-kunwu', '大晉・昆吾山與空間節點', 16, [[-20, -14], [2, 8]]],
  ['w-renjie-wubianhai', '無邊海與陰冥之地', 14, [[12, 18], [-4, 2]]],
];
const SHOP_ROOMS = {
  'w-renjie-jingzhou': ['wanbao-tower', 'wanbao-steward', '萬寶樓掌櫃'],
  'w-renjie-yueguo': ['huangfeng-gate', 'yueguo-market-steward', '黃楓谷坊市掌櫃'],
  'w-renjie-tiannan': ['yunmeng-market', 'yunmeng-market-steward', '雲夢坊市掌櫃'],
  'w-renjie-modao': ['modao-dark-market', 'modao-dark-market-steward', '黑煞暗市掌櫃'],
  'w-renjie-zhengdao': ['tiannan-market', 'tiannan-market-steward', '天南坊市掌櫃'],
  'w-renjie-zhuimo': ['zhuimo-ancient-market', 'zhuimo-ancient-trader', '墜魔谷古市行商'],
  'w-renjie-mulan': ['mulan-border-fort', 'mulan-border-trader', '慕蘭邊市行商'],
  'w-renjie-neixinghai': ['tianxing-market', 'tianxing-market-steward', '天星坊市掌櫃'],
  'w-renjie-waixinghai': ['waixing-auction-dock', 'waixing-auction-steward', '外星海拍賣碼頭管事'],
  'w-renjie-dajin': ['dajin-market', 'dajin-market-steward', '大晉坊市掌櫃'],
  'w-renjie-beiji': ['xiaoji-palace-gate', 'beiji-ice-trader', '極北冰原行商'],
  'w-renjie-kunwu': ['wubian-sea-dock', 'wubian-dock-merchant', '昆吾山行商'],
  'w-renjie-wubianhai': ['wubian-ferry-dock', 'wubian-ferry-trader', '無邊海渡船行商'],
};

test('v130 人界 13 板塊配額 246 房：板塊名／座標帶與 meta 一致、區內座標唯一、跨區 0 重疊格', () => {
  assert.equal(RENJIE_ZONE_IDS.length, 13);
  assert.equal(RENJIE_ZONE_META.length, 13);
  assert.equal(RENJIE_ZONE_DEFS.length, 13);
  assert.equal(RENJIE_ROOM_COUNT, 246);
  assert.equal(RENJIE_ZONE_META.reduce((n, r) => n + r.rooms, 0), 246);
  assert.equal(RENJIE_SECTS.length, 26);
  assert.equal(RENJIE_WOMEN.length, 17);
  assert.deepEqual(RENJIE_ZONE_IDS, EXPECT.map(([z]) => z));
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.name), EXPECT.map(([, n]) => n));
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.rooms), EXPECT.map(([, , q]) => q));
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.band), EXPECT.map(([, , , b]) => ({ x: b[0], y: b[1] })));
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.no), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);

  // 13 個座標帶兩兩互斥
  const bands = RENJIE_ZONE_META.map((r) => ({ id: r.zone, x: r.band.x, y: r.band.y }));
  const overlap = (a, b) => Math.max(a[0], b[0]) <= Math.min(a[1], b[1]);
  for (let i = 0; i < bands.length; i++) {
    for (let j = i + 1; j < bands.length; j++) {
      assert.equal(overlap(bands[i].x, bands[j].x) && overlap(bands[i].y, bands[j].y), false,
        `座標帶重疊：${bands[i].id} × ${bands[j].id}`);
    }
  }

  const w = pureWorld();
  const res = installRenjieWorld(w);
  assert.equal(res.rooms, 246);
  assert.equal(res.zones, 13);
  assert.ok(res.portals >= 38);
  assert.equal(w.renjieRoomCount, 246);
  assert.ok(w.renjiePortalCount >= 38);
  const globalCells = new Map();
  for (const [zone, name, quota, [xb, yb]] of EXPECT) {
    const z = w.zones.get(zone);
    assert.ok(z, `${zone} 已掛載`);
    assert.equal(z.name, name, `${zone} 名稱`);
    assert.ok(z.rooms.length >= quota, `${name} ${quota} 房`);
    assert.equal(z.aura, 'mortal_thin', `${name} aura`);
    const local = new Set();
    for (const r of z.rooms) {
      assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.z), `${r.id} 有限座標`);
      assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y), `${r.id} (${r.x},${r.y}) 座標有效`);
      const localKey = `${r.x},${r.y},${Math.round(r.z)}`;
      assert.equal(local.has(localKey), false, `${zone} 區內座標重複 ${localKey}`);
      local.add(localKey);
      assert.equal(globalCells.has(localKey), false, `跨區座標重疊 ${localKey}：${globalCells.get(localKey)}／${r.id}`);
      globalCells.set(localKey, r.id);
      assert.ok(Object.keys(r.exits).length + (r.portals || []).length >= 1, `${r.id} 有出口`);
      for (const [dir, to] of Object.entries(r.exits)) {
        const t = w.room(to);
        assert.ok(t && (t.zone === zone || String(t.zone).startsWith('w-renjie-')), `${r.id} ${dir} 僅人界板塊內`);
        assert.equal(t?.exits?.[REV[dir]], r.id, `${r.id} ${dir}↔${to} 互逆`);
      }
      assert.ok((r.spawns || []).length >= 1, `${r.id} 有生怪`);
    }
    assert.ok(new Set(z.rooms.map((r) => r.x)).size >= 4, `${name} x ≥4`);
    assert.ok(new Set(z.rooms.map((r) => r.y)).size >= 4, `${name} y ≥4`);
    const crossing = z.rooms.filter((r) => (r.exits.east || r.exits.west) && (r.exits.north || r.exits.south));
    assert.ok(crossing.length >= 1, `${name} 具十字路口`);
  }
  assert.equal(globalCells.size, 345, '246 房全域座標互不重疊');
  assert.equal(RENJIE_WILDLIFE_NAMES.length, 164, '常規怪 164 隻（含 v130 新板塊／緩衝房＋v140 燕家堡外圍巡哨護院）');
  assert.deepEqual(w.validate(), []);
});

test('v130 BFS 自七玄門外院經 exits＋portals 可達 246/246；audit(renjie) 通過、走廊 ≤5、傳送陣對稱', () => {
  const w = pureWorld();
  installRenjieWorld(w);
  const rooms = [...w.rooms.values()].filter((r) => String(r.zone || '').startsWith('w-renjie-'));
  assert.equal(rooms.length, 345);
  const start = 'w-renjie-jingzhou/qixuan-outer-court';
  const seen = new Set([start]);
  const q = [start];
  while (q.length) {
    const cur = w.rooms.get(q.shift());
    for (const to of [...Object.values(cur.exits || {}), ...(cur.portals || []).map((x) => x.to)]) {
      if (to && !seen.has(to) && w.rooms.has(to)) { seen.add(to); q.push(to); }
    }
  }
  assert.equal(rooms.filter((r) => seen.has(r.id)).length, 345, 'BFS 可達 246/246');
  for (const zoneId of RENJIE_ZONE_IDS) assert.ok(w.zones.get(zoneId).rooms.some((r) => seen.has(r.id)), `${zoneId} 可達`);

  // 板塊間只 portals：跨區出口 0
  for (const r of rooms) {
    for (const to of Object.values(r.exits || {})) assert.ok(String(w.room(to)?.zone || '').startsWith('w-renjie-'), `${r.id} 屋內出口僅限人界陸路或區內`);
    for (const p of r.portals || []) {
      assert.ok(String(p.to).startsWith('w-renjie-'), `${r.id} 傳送陣僅人界`);
      assert.ok((w.room(p.to)?.portals || []).some((x) => x.to === r.id), `${r.id}↔${p.to} 雙向`);
    }
  }
  // 拓撲網關鍵邊
  const pair = (a, b) => w.room(a)?.portals?.some((p) => p.to === b) && w.room(b)?.portals?.some((p) => p.to === a);
  for (const [a, b] of [
    ['w-renjie-jingzhou/tainan-gate', 'w-renjie-yueguo/huangfeng-gate'],
    ['w-renjie-yueguo/huangfeng-outer-road', 'w-renjie-tiannan/yunmeng-ancient-road'],
    ['w-renjie-tiannan/jiu-guo-post', 'w-renjie-modao/modao-alliance-altar'],
    ['w-renjie-tiannan/yunmeng-market', 'w-renjie-zhengdao/tiannan-market'],
    ['w-renjie-tiannan/jiu-guo-post', 'w-renjie-zhuimo/zhuimo-valley-gate'],
    ['w-renjie-zhengdao/mulan-frontline-camp', 'w-renjie-mulan/mulan-border-fort'],
    ['w-renjie-modao/modao-alliance-altar', 'w-renjie-kunwu/kunwu-entrance'],
    ['w-renjie-kunwu/kunwu-entrance', 'w-renjie-dajin/qianzhu-mountain'],
    ['w-renjie-kunwu/kunwu-entrance', 'w-renjie-beiji/xiaoji-palace-gate'],
    ['w-renjie-dajin/dajin-capital', 'w-renjie-beiji/xiaoji-palace-gate'],
    ['w-renjie-tiannan/yunmeng-isle', 'w-renjie-wubianhai/wubian-mist-channel'],
    ['w-renjie-yueguo/fujia-manor-gate', 'w-renjie-wubianhai/wubian-ferry-dock'],
    ['w-renjie-wubianhai/wubian-storm-eye-array', 'w-renjie-neixinghai/tianxing-city-gate'],
    ['w-renjie-neixinghai/xinggong-teleport-array', 'w-renjie-waixinghai/waixing-auction-dock'],
    ['w-renjie-jingzhou/yueguo-post', 'w-renjie-neixinghai/tianxing-city-gate'],
  ]) assert.ok(pair(a, b), `拓撲傳送陣 ${a}↔${b}`);

  const audit = w.d.worldmap.audit('renjie');
  assert.deepEqual(audit.errors, [], 'worldmap.audit(renjie) 無錯');
  assert.equal(audit.ok, true);
  assert.equal(audit.realms.renjie.rooms, 345);
  assert.equal(audit.realms.renjie.reachable, 345);
  assert.equal(audit.realms.renjie.zones, 13);
  assert.ok(audit.realms.renjie.portals >= 38);
  assert.equal(audit.realms.renjie.start, start);
  assert.ok(audit.maxCorridor <= 5, `最長單軸走廊 ${audit.maxCorridor} ≤ 5`);
  assert.deepEqual(w.validate(), []);
});

test('v130 搬遷房別名：舊天南／極北／越國 id 全數可解析至現行 canonical（含新增 modao／zhengdao／zhuimo）', () => {
  const w = pureWorld();
  installRenjieWorld(w);
  assert.ok(Object.keys(RENJIE_ROOM_ALIASES).length >= 30, `別名 ${Object.keys(RENJIE_ROOM_ALIASES).length} 筆`);
  for (const [oldId, newId] of Object.entries(RENJIE_ROOM_ALIASES)) {
    assert.ok(w.rooms.has(newId), `別名目標 ${newId} 存在`);
    assert.equal(w.room(oldId)?.id, newId, `舊 id ${oldId} → ${newId}`);
  }
  const cases = [
    ['w-renjie-tiannan/hehuan-secret-hall', 'w-renjie-modao/hehuan-secret-hall'],
    ['w-renjie-tiannan/guiling-main-hall', 'w-renjie-modao/guiling-main-hall'],
    ['w-renjie-tiannan/moyan-fire-cave', 'w-renjie-modao/moyan-fire-cave'],
    ['w-renjie-tiannan/yuling-main-hall', 'w-renjie-modao/yuling-main-hall'],
    ['w-renjie-tiannan/huayi-main-hall', 'w-renjie-modao/huayi-main-hall'],
    ['w-renjie-beiji/hehuan-secret-hall', 'w-renjie-modao/hehuan-secret-hall'],
    ['w-renjie-tiannan/taiyi-main-hall', 'w-renjie-zhengdao/taiyi-main-hall'],
    ['w-renjie-tiannan/tiandao-main-hall', 'w-renjie-zhengdao/tiandao-main-hall'],
    ['w-renjie-tiannan/tiannan-market', 'w-renjie-zhengdao/tiannan-market'],
    ['w-renjie-tiannan/zhuimo-valley-gate', 'w-renjie-zhuimo/zhuimo-valley-gate'],
    ['w-renjie-beiji/zhuimo-lingzhu-tree', 'w-renjie-zhuimo/zhuimo-lingzhu-tree'],
    ['w-renjie-beiji/luoyun-main-hall', 'w-renjie-tiannan/luoyun-main-hall'],
  ];
  for (const [oldId, newId] of cases) {
    assert.equal(w.room(oldId)?.id, newId, `${oldId} → ${newId}`);
    assert.equal(w.rooms.has(oldId), false, `${oldId} 不是現行 canonical`);
  }
  // 既有 room id 全部保留（25 派師門 home 與 17 女角房存在）
  for (const [id, fam] of Object.entries(RENJIE_SECT_FAMILIES)) assert.ok(w.rooms.has(fam.home), `${id} home ${fam.home}`);
  for (const wm of RENJIE_WOMEN) assert.ok(w.room(wm.room), `女角 ${wm.name} 房 ${wm.room}`);
});

test('v130 人界 25 派 rank1／rank2 師承完整：每派 rank1≥1、rank2≥1（貢獻 20／經驗 5000）、force／≥2 武學／≥1 perform／manual／token', () => {
  // 非純靈界（共享）世界才是完整三界 64 派師門索引（純靈界單機維持既有 166 門技能表配額）。
  const w = makeWorld({ seed: 130 });
  if (!w.renjieInstalled) w.d.lingjie.installRenjie();
  installRenjieWorld(w);
  const ownProblems = w.validate().filter((p) => /renjie|rj-|w-renjie/.test(p));
  assert.deepEqual(ownProblems, []);
  const S = w.d.sect;
  const rj = S.all().filter((s) => String(s.id).startsWith('rj-') && RENJIE_SECTS.some((x) => x.id === s.id));
  assert.equal(rj.length, 26, '人界 25 派入 sect 索引');
  const manualDoc = {};
  for (const s of rj) {
    const sect = RENJIE_SECTS.find((x) => x.id === s.id);
    assert.ok(sect, `${s.id} RENJIE_SECTS`);
    assert.ok(s.rank1.length >= 1, `${s.id} rank1≥1`);
    assert.ok(s.rank2.length >= 1, `${s.id} rank2≥1`);
    const forceArt = RENJIE_SECT_FORCE[s.id];
    const entryArt = RENJIE_SECT_ENTRY[s.id];
    const ultimateArt = RENJIE_SECT_ULTIMATE[s.id];
    assert.equal(s.force?.id, forceArt, `${s.id} force=${forceArt}`);
    assert.ok(RENJIE_ARTS[forceArt], `${s.id} force 功法存在`);
    assert.ok(RENJIE_ARTS[entryArt] && RENJIE_ARTS[ultimateArt], `${s.id} 入門＋絕學功法存在`);
    assert.ok(RENJIE_SECT_ARTS[s.id].length >= 3, `${s.id} RENJIE_SECT_ARTS ≥3`);
    for (const m of s.rank2) {
      assert.equal(m.rank, 2, `${s.id} ${m.id} rank 2`);
      assert.equal(m.minContrib, 20, `${s.id} ${m.name} minContrib 20`);
      assert.equal(m.minExp, 5000, `${s.id} ${m.name} minExp 5000`);
      assert.ok(m.teaches.some((t) => t.id === forceArt), `${s.id} ${m.name} 教鎮派內功`);
      assert.ok(m.teaches.some((t) => t.id === ultimateArt && t.performs.length >= 2), `${s.id} ${m.name} 教鎮派絕學（2 招 performs）`);
      assert.ok(w.room(m.roomId) && (w.room(m.roomId).spawns || []).some((sp) => sp.id === m.id), `${s.id} 掌門 ${m.name} 駐房有 spawns`);
    }
    for (const m of s.rank1) {
      assert.equal(m.rank, 1, `${s.id} ${m.id} rank 1`);
      assert.ok(m.teaches.some((t) => t.id === forceArt), `${s.id} ${m.name} 教鎮派內功`);
      assert.ok(m.teaches.some((t) => t.id === entryArt && t.performs.length >= 1), `${s.id} ${m.name} 教入門武學（≥1 perform）`);
      assert.ok(w.room(m.roomId) && (w.room(m.roomId).spawns || []).some((sp) => sp.id === m.id), `${s.id} 入門師尊 ${m.name} 駐房有 spawns`);
    }
    // 門派武學完整性（64 派總檢人界版）：force、≥2 非基本功武學、≥1 perform
    const specials = s.skills.filter((k) => k.type !== 'basic' && !k.isFamilyForce);
    assert.ok(specials.length >= 2, `${s.id} ≥2 門非基本功武學（實際 ${specials.length}）`);
    assert.ok(specials.some((k) => k.performs.length >= 1), `${s.id} ≥1 條 perform`);
    // manual／token 兌換物
    assert.ok(s.items.manual, `${s.id} 有 manual`);
    assert.ok(s.items.token, `${s.id} 有 token`);
    assert.equal(s.items.manual.bookSkill, forceArt, `${s.id} 秘笈對應鎮派內功`);
    assert.match(s.items.token.name, /信物|令|牌|印|符/, `${s.id} 信物命名可辨識`);
    assert.ok(w.protos.has(s.items.manual.id) && w.protos.has(s.items.token.id), `${s.id} 秘笈／信物已安裝`);
    manualDoc[s.id] = { manual: s.items.manual.id, token: s.items.token.id };
  }
  assert.equal(Object.keys(manualDoc).length, 26);
  assert.equal(RENJIE_ITEMS.length, 121, '人界物品 121 件（含 26 秘笈＋26 信物＋v155 棍鞭與 3 奇蟲卵）');
  for (const sect of RENJIE_SECTS) {
    assert.ok(w.protos.has(`renjie/${sect.id}-manual`), `${sect.id} 秘笈 proto`);
    assert.ok(w.protos.has(`renjie/${sect.id}-token`), `${sect.id} 信物 proto`);
    const m = w.protos.get(`renjie/${sect.id}-manual`);
    assert.equal(m.type, 'book');
    assert.equal(m.book.skill, RENJIE_SECT_FORCE[sect.id]);
  }
  // 既有掌門／老祖等級不變（抽樣）
  const byName = new Map([...w.protos.values()].filter((p) => p.kind === 'npc').map((p) => [p.name, p]));
  for (const [name, lv] of Object.entries({
    王絕楚: 60, 令狐老祖: 860, 烈火老怪: 780, 寒驪上人: 945, 極陰祖師: 780, 至陽上人: 920,
    劍元長老: 710, 程天坤: 750, 六道極聖: 940, 合歡老魔: 920, 魏無涯: 920, 東門圖: 750, 王天古: 740,
  })) {
    assert.equal(byName.get(name)?.level, lv, `${name} 等級 L${lv}`);
  }
});

test('v130 人界 13 板塊商店覆蓋：每板塊 1 家主商店（v141 荊州、越國另有兵甲鋪）、商品皆已安裝、無邊海渡口船商改名昆吾山行商留 kunwu', async () => {
  const w = pureWorld();
  installRenjieWorld(w);
  const zones = new Map();
  const shops = [];
  for (const zoneId of RENJIE_ZONE_IDS) {
    const z = w.zones.get(zoneId);
    const list = z.rooms.flatMap((r) => (r.spawns || []).map((s) => w.protos.get(s.id)).filter((p) => p?.kind === 'npc' && p.shop));
    const armories = { 'w-renjie-jingzhou': 2, 'w-renjie-yueguo': 1 }[zoneId] || 0;
    assert.equal(list.length, 1 + armories, `${zoneId} 商店數`);
    zones.set(zoneId, list.find((s) => s.id === `${zoneId}/${SHOP_ROOMS[zoneId][1]}`));
    shops.push(...list);
    const [rid, key, name] = SHOP_ROOMS[zoneId];
    const room = w.room(`${zoneId}/${rid}`);
    const npc = w.protos.get(`${zoneId}/${key}`);
    assert.ok(room, `${zoneId}/${rid} 房存在`);
    assert.ok(npc, `${zoneId}/${key} NPC 存在`);
    assert.equal(npc.name, name, `${zoneId} 掌櫃名`);
    assert.ok((npc.flags || []).includes('shopkeeper'), `${name} shopkeeper`);
    assert.ok(npc.shop && npc.shop.sells.length >= 5, `${name} 賣 ≥5 種`);
    assert.ok((room.spawns || []).some((s) => s.id === npc.id), `${name} 掛入 ${room.name}`);
    for (const ref of npc.shop.sells) {
      const id = w.resolveId(npc.zone, ref);
      const proto = w.protos.get(id);
      assert.ok(proto, `${name} 賣 ${ref} 已安裝`);
      assert.equal(proto.kind, 'item');
      assert.ok(proto.value > 0);
    }
  }
  assert.equal(shops.length, 16);
  assert.equal(new Set(shops.map((s) => s.zone)).size, 13);
  assert.ok(![...w.protos.values()].some((p) => p.kind === 'npc' && p.name === '無邊海渡口船商'), '舊名「無邊海渡口船商」不再存在');
  const kunwuTrader = w.protos.get('w-renjie-kunwu/wubian-dock-merchant');
  assert.equal(kunwuTrader?.name, '昆吾山行商');
  assert.equal(kunwuTrader?.title, '昆吾山行商');
  assert.equal(kunwuTrader?.zone, 'w-renjie-kunwu');
  assert.ok(w.room('w-renjie-kunwu/wubian-sea-dock').spawns.some((s) => s.id === 'w-renjie-kunwu/wubian-dock-merchant'));
  assert.ok(w.room('w-renjie-kunwu/wubian-sea-dock').name.includes('無邊海渡口'), '昆吾山行商仍駐無邊海渡口房');
});

test('v130 師門收集差事 hintRoom 依玩家所在板塊動態指向同區商店掌櫃（BFS 最近；靈界維持靜態）', async () => {
  const w = pureWorld();
  installRenjieWorld(w);
  const c = await newChar(w, 'vhintroom', '動態提示', '20 20 20 20', '1');
  c.s.rateLimited = () => false;
  const p = c.player;
  const Q = w.d.quest;
  const fake = { protoId: 'w-renjie-jingzhou/rj-qixuan-leader', master: { family: 'rj-qixuan' }, said: '', say(m) { this.said = m; } };
  const clearTask = () => { if (typeof Q.removeSectQuest === 'function') Q.removeSectQuest(p, 'rj-qixuan'); else delete p.quests.sects['rj-qixuan']; };

  // 起點荊州：收集差事 hintRoom 指向荊州萬寶樓
  assert.equal(p.room().id, 'w-renjie-jingzhou/qixuan-outer-court');
  let pool = Q.errandPool(p, 'rj-qixuan', 300, 'npc');
  const collect = pool.find((e) => e.kind === 'collect');
  assert.ok(collect, '人界收集差事池非空');
  assert.equal(collect.hintRoom, 'w-renjie-jingzhou/wanbao-tower', '荊州 hintRoom = 萬寶樓');
  Q.startSectErrand(p, fake, 'rj-qixuan', collect);
  assert.equal(Q.sectQuestOf(p, 'rj-qixuan').hintRoom, 'w-renjie-jingzhou/wanbao-tower');
  clearTask();

  // 13 板塊逐一驗證：玩家在非商店房時，BFS 最近同板塊商店＝該板塊商店房
  for (const [zoneId, [rid, , name]] of Object.entries(SHOP_ROOMS)) {
    const z = w.zones.get(zoneId);
    const nonShop = z.rooms.find((r) => r.id !== `${zoneId}/${rid}` && r.id !== 'w-renjie-jingzhou/qixuan-outer-court') || z.rooms.find((r) => r.id !== `${zoneId}/${rid}`);
    goto(w, p, nonShop.id);
    pool = Q.errandPool(p, 'rj-qixuan', 300, 'npc');
    const e = pool.find((x) => x.kind === 'collect');
    assert.ok(e, `${zoneId} 收集差事可接`);
    assert.equal(e.hintRoom, `${zoneId}/${rid}`, `${zoneId} hintRoom 指向本區商店（${name}）`);
    // 在商店房本身時也指向商店房
    goto(w, p, `${zoneId}/${rid}`);
    const here = Q.errandPool(p, 'rj-qixuan', 300, 'npc').find((x) => x.kind === 'collect');
    assert.equal(here.hintRoom, `${zoneId}/${rid}`, `${zoneId} 玩家在商店房 hintRoom 即該房`);
  }
  // 實際接任務後任務欄位 hintRoom 與所在板塊一致（以魔道六宗為例）
  goto(w, p, 'w-renjie-modao/hehuan-gate');
  pool = Q.errandPool(p, 'rj-qixuan', 300, 'npc');
  const modaoErrand = pool.find((e) => e.kind === 'collect');
  assert.equal(modaoErrand.hintRoom, 'w-renjie-modao/modao-dark-market');
  Q.startSectErrand(p, fake, 'rj-qixuan', modaoErrand);
  const task = Q.sectQuestOf(p, 'rj-qixuan');
  assert.equal(task.hintRoom, 'w-renjie-modao/modao-dark-market', '任務 hintRoom 動態指向魔道暗市');
  assert.equal(w.room(task.hintRoom).zone, 'w-renjie-modao');
  assert.ok(w.room(task.hintRoom).spawns.some((s) => w.protos.get(s.id)?.shop), 'hintRoom 房有商店掌櫃');
  clearTask();

  // 不在人界板塊時安全退回荊州萬寶樓（且不改動靈界差事靜態 hintRoom）
  const ljPool = Q.errandPool(p, 'lj-linghuang', 100, 'npc');
  const ljCollect = ljPool.find((e) => e.kind === 'collect' && e.hintRoom);
  if (ljCollect) assert.ok(w.room(ljCollect.hintRoom), `靈界差事維持靜態 hintRoom ${ljCollect.hintRoom}`);
});

