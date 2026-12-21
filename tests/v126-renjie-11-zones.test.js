// v126 人界板塊同步：11 板塊／200 房（v127 擴容：天南 20、極北 16、無邊海 14；新增 w-renjie-zhuimo、w-renjie-wubianhai；天南雲夢／越國七派／極北／昆吾正名）。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld } from './helpers.js';
import { RENJIE_ZONE_META, RENJIE_SECTS, RENJIE_WOMEN } from '../core/content/renjie-sects.js';
import { RENJIE_MAINLINE, RENJIE_BOUNTIES } from '../core/content/renjie-stories.js';
import {
  RENJIE_ZONE_IDS, RENJIE_ROOM_COUNT, RENJIE_ROOM_ALIASES, RENJIE_ZONE_DEFS,
  RENJIE_SECT_FAMILIES, RENJIE_WILDLIFE_NAMES, installRenjieWorld,
} from '../core/content/renjie-world.js';

const EXPECT = [
  ['w-renjie-jingzhou', '天南・越國與溪國', 26, [1, 0, 0]],
  ['w-renjie-yueguo', '越國七派與血色禁地', 18, [1, -1, 0]],
  ['w-renjie-tiannan', '天南・雲夢三派與魔道六宗', 20, [-1, 0, 0]],
  ['w-renjie-zhuimo', '墜魔谷禁地', 14, [-2, -2, 0]],
  ['w-renjie-beiji', '極北冰原・小極宮', 16, [0, 4, 0]],
  ['w-renjie-kunwu', '大晉・昆吾山與空間節點', 16, [2, -2, 0]],
  ['w-renjie-wubianhai', '無邊海與陰冥之地', 14, [3, 1, 0]],
  ['w-renjie-mulan', '慕蘭＆突兀大草原', 18, [-2, 1, 0]],
  ['w-renjie-dajin', '大晉皇朝', 26, [0, 2, 0]],
  ['w-renjie-neixinghai', '亂星海・內星海', 18, [3, -3, 0]],
  ['w-renjie-waixinghai', '亂星海・外星海', 14, [4, -4, 0]],
];
const pureWorld = (seed = 126) => makeWorld({ pureLingjie: true, seed });

test('v126 人界 11 板塊配額表：26-18-20-14-16-16-14-18-26-18-14＝200，名稱／中心／zone id 對齊', () => {
  assert.deepEqual(EXPECT.map(([z]) => z), [...RENJIE_ZONE_IDS]);
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.zone), EXPECT.map(([z]) => z));
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.name), EXPECT.map(([, n]) => n));
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.rooms), EXPECT.map(([, , q]) => q));
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.center), EXPECT.map(([, , , c]) => c));
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.no), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  assert.equal(RENJIE_ROOM_COUNT, 200);
  assert.equal(RENJIE_ZONE_META.reduce((n, r) => n + r.rooms, 0), 200);
  assert.equal(RENJIE_ZONE_DEFS.length, 11);
  assert.equal(RENJIE_ZONE_DEFS.reduce((n, z) => n + Object.keys(z.rooms).length, 0), 200);
  assert.equal(RENJIE_SECTS.length, 25);
  assert.equal(RENJIE_WOMEN.length, 17);
  const w = pureWorld();
  const res = installRenjieWorld(w);
  assert.equal(res.rooms, 200);
  assert.equal(res.zones, 11);
  assert.equal(w.renjieRoomCount, 200);
  assert.equal(w.renjiePortalCount, 30, '15 對古傳送陣＝30 座');
  assert.deepEqual(w.validate(), []);
});

test('v126 板塊歸位與擴充：zhuimo 14（7 搬入＋7 新）、tiannan 20（7 回歸＋雲夢 2 新＋v127 2）、beiji 16（v127 4 新）、wubianhai 14（v127 4 新）、kunwu 16', () => {
  const w = pureWorld();
  installRenjieWorld(w);
  const z = (id) => w.zones.get(id);
  for (const [zone, name, quota] of EXPECT) {
    const zz = z(zone);
    assert.ok(zz, `${zone} 已掛載`);
    assert.equal(zz.name, name, `${zone} 名稱`);
    assert.equal(zz.rooms.length, quota, `${name} ${quota} 房`);
    assert.equal(zz.aura, 'mortal_thin');
    const coords = new Set(zz.rooms.map((r) => `${r.x},${r.y}`));
    assert.equal(coords.size, quota, `${name} 座標不重複`);
    assert.ok(new Set(zz.rooms.map((r) => r.x)).size >= 4, `${name} x ≥4`);
    assert.ok(new Set(zz.rooms.map((r) => r.y)).size >= 4, `${name} y ≥4`);
    assert.ok(zz.rooms.some((r) => (r.exits.east || r.exits.west) && (r.exits.north || r.exits.south)), `${name} 十字路口`);
  }

  // 墜魔谷 7 房自 w-renjie-tiannan 遷入 w-renjie-zhuimo（最早在 w-renjie-beiji）
  const zhuimoIds = ['zhuimo-valley-gate', 'zhuimo-lingzhu-tree', 'liumei-demon-pond', 'zhuimo-ice-vein', 'zhuimo-magnetic-vein', 'zhuimo-hao-yin-glacier', 'zhuimo-abyss-mine'];
  for (const rid of zhuimoIds) {
    assert.equal(w.room(`w-renjie-zhuimo/${rid}`)?.zone, 'w-renjie-zhuimo', `${rid} 在墜魔谷禁地`);
    assert.equal(w.room(`w-renjie-tiannan/${rid}`)?.id, `w-renjie-zhuimo/${rid}`, `v124 天南路徑別名 ${rid}`);
    assert.equal(w.room(`w-renjie-beiji/${rid}`)?.id, `w-renjie-zhuimo/${rid}`, `原始極北路徑別名 ${rid}`);
  }
  for (const rid of ['zhuimo-spirit-eye-spring', 'zhuimo-space-rift', 'zhuimo-ancient-demon-altar', 'zhuimo-ancient-market', 'zhuimo-bone-forest', 'zhuimo-blood-marsh', 'zhuimo-seal-stele']) {
    assert.equal(w.room(`w-renjie-zhuimo/${rid}`)?.zone, 'w-renjie-zhuimo', `墜魔谷新房 ${rid}`);
  }
  assert.equal(w.room('w-renjie-zhuimo/zhuimo-lingzhu-tree').exits.down, 'w-renjie-zhuimo/zhuimo-abyss-mine', '深礦垂直 down');

  // 落雲宗與魔道六宗 7 房自 w-renjie-beiji 回歸 w-renjie-tiannan
  const returned = ['luoyun-main-hall', 'luoyun-mupeiling-spring', 'luoyun-bailing-peak', 'hehuan-secret-hall', 'guiling-main-hall', 'moyan-fire-cave', 'yuling-main-hall'];
  for (const rid of returned) {
    assert.equal(w.room(`w-renjie-tiannan/${rid}`)?.zone, 'w-renjie-tiannan', `${rid} 回歸天南雲夢`);
    assert.equal(w.room(`w-renjie-beiji/${rid}`)?.id, `w-renjie-tiannan/${rid}`, `v124 極北路徑別名 ${rid}`);
    assert.equal(w.room(`w-renjie-beiji/${rid}`)?.zone, 'w-renjie-tiannan');
  }
  assert.ok(!z('w-renjie-beiji').rooms.some((r) => /^(zhuimo-|liumei-|luoyun-|hehuan-|guiling-|moyan-|yuling-)/.test(String(r.id).split('/').pop())), '極北冰原只餘小極宮與妖獸原');
  for (const rid of ['yunmeng-market', 'yunmeng-marsh']) assert.equal(w.room(`w-renjie-tiannan/${rid}`)?.zone, 'w-renjie-tiannan', `雲夢新房 ${rid}`);

  // 極北冰原新 3 房、無邊海與陰冥之地新板塊 10 房、昆吾山 16 房保留空間節點
  for (const rid of ['beiji-beast-plain', 'beiji-ice-sea-altar', 'xutian-outpost']) assert.equal(w.room(`w-renjie-beiji/${rid}`)?.zone, 'w-renjie-beiji', `極北新房 ${rid}`);
  for (const rid of ['wubian-mist-channel', 'wubian-ferry-dock', 'wubian-island', 'wubian-storm-eye-array', 'wubian-tide-cave', 'yinming-beast-valley', 'yinming-ghost-mist-rift', 'yinming-ferry', 'yinming-altar', 'yinming-bone-waste']) {
    assert.equal(w.room(`w-renjie-wubianhai/${rid}`)?.zone, 'w-renjie-wubianhai', `無邊海房 ${rid}`);
  }
  for (const rid of ['kunwu-entrance', 'kunwu-zhenmo-tower-1', 'kunwu-zhenmo-altar', 'space-node-storm-eye', 'ascension-rift', 'wubian-sea-dock', 'yinming-soul-gate', 'yinming-ghost-river']) {
    assert.equal(w.room(`w-renjie-kunwu/${rid}`)?.zone, 'w-renjie-kunwu', `昆吾山房 ${rid}`);
  }

  // 別名表全數可解析（26 筆＝搬遷 21＋更名 5）
  assert.equal(Object.keys(RENJIE_ROOM_ALIASES).length, 26);
  for (const [oldId, newId] of Object.entries(RENJIE_ROOM_ALIASES)) {
    assert.ok(w.rooms.has(newId), `別名目標存在 ${newId}`);
    assert.equal(w.room(oldId)?.id, newId, `舊 id ${oldId} → ${newId}`);
  }
});

test('v126 可達性與拓撲：自七玄門外院經 exits＋portals 覆蓋 200/200、板塊內互逆、板塊間僅傳送陣、audit 無錯', () => {
  const w = pureWorld();
  installRenjieWorld(w);
  const rooms = [...w.rooms.values()].filter((r) => String(r.zone || '').startsWith('w-renjie-'));
  assert.equal(rooms.length, 200);
  assert.ok(rooms.every((r) => r.aura === 'mortal_thin' && r.has('mortal_thin') && !r.has('spirit_rich')), '人界 200 房 mortal_thin');
  for (const r of rooms) {
    assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.z), `${r.id} 有限座標`);
    for (const [dir, to] of Object.entries(r.exits)) {
      assert.ok(String(to).startsWith(`${r.zone}/`), `${r.id} ${dir} 僅連本板塊`);
      const back = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' }[dir];
      assert.equal(w.room(to).exits[back], r.id, `${r.id} ${dir}↔${to} 互逆`);
    }
    for (const p of r.portals || []) {
      assert.ok(String(p.to).startsWith('w-renjie-'), `${r.id} 傳送陣不跨位面`);
      assert.ok((w.room(p.to).portals || []).some((q) => q.to === r.id), `${r.id}↔${p.to} 傳送陣雙向`);
    }
  }
  const start = 'w-renjie-jingzhou/qixuan-outer-court';
  const seen = new Set([start]);
  const q = [start];
  while (q.length) {
    const cur = w.rooms.get(q.shift());
    for (const to of [...Object.values(cur.exits || {}), ...(cur.portals || []).map((x) => x.to)]) {
      if (to && !seen.has(to) && w.rooms.has(to)) { seen.add(to); q.push(to); }
    }
  }
  assert.equal(rooms.filter((r) => seen.has(r.id)).length, 200, 'exits＋portals 可達 200/200');
  for (const zoneId of RENJIE_ZONE_IDS) assert.ok(w.zones.get(zoneId).rooms.some((r) => seen.has(r.id)), `${zoneId} 可達`);

  // 每板塊內 exits 單一連通
  for (const zoneId of RENJIE_ZONE_IDS) {
    const z = w.zones.get(zoneId);
    const inner = new Set([z.rooms[0].id]);
    const iq = [z.rooms[0].id];
    while (iq.length) {
      const cur = w.room(iq.shift());
      for (const to of Object.values(cur.exits || {})) if (!inner.has(to)) { inner.add(to); iq.push(to); }
    }
    assert.equal(inner.size, z.rooms.length, `${zoneId} 板塊內 exits 全連通`);
  }

  // 新板塊跨區動線：天南↔墜魔谷直連、天南↔無邊海、無邊海↔大晉／昆吾／內星海
  const pair = (a, b) => w.room(a)?.portals?.some((p) => p.to === b) && w.room(b)?.portals?.some((p) => p.to === a);
  for (const [a, b] of [
    ['w-renjie-tiannan/tiannan-market', 'w-renjie-zhuimo/zhuimo-valley-gate'],
    ['w-renjie-tiannan/tiannan-market', 'w-renjie-wubianhai/wubian-mist-channel'],
    ['w-renjie-wubianhai/wubian-mist-channel', 'w-renjie-dajin/dajin-sea-dock'],
    ['w-renjie-wubianhai/wubian-mist-channel', 'w-renjie-kunwu/wubian-sea-dock'],
    ['w-renjie-wubianhai/wubian-storm-eye-array', 'w-renjie-neixinghai/tianxing-city-gate'],
  ]) assert.ok(pair(a, b), `傳送陣 ${a}↔${b}`);

  const audit = w.d.worldmap.audit('renjie');
  assert.deepEqual(audit.errors, [], 'worldmap.audit(renjie) 無錯');
  assert.equal(audit.realms.renjie.reachable, 200);
  assert.equal(audit.realms.renjie.rooms, 200);
  assert.equal(audit.realms.renjie.zones, 11);
  assert.equal(audit.realms.renjie.portals, 30);
  assert.ok(audit.maxCorridor <= 5, `最長單軸走廊 ${audit.maxCorridor} ≤ 5`);
  assert.ok(RENJIE_WILDLIFE_NAMES.length >= 134, `常規怪清單 ${RENJIE_WILDLIFE_NAMES.length} 隻`);
});

test('v126 商店／主線／師門跟隨搬遷：11 板塊各 1 家商店、六章 canonical id、25 派 home 與 17 女角房存在', () => {
  const w = pureWorld();
  installRenjieWorld(w);
  // 每板塊恰 1 家商店；新板塊商店駐古市／渡船碼頭
  const shops = [];
  for (const zoneId of RENJIE_ZONE_IDS) {
    const z = w.zones.get(zoneId);
    const list = z.rooms.flatMap((r) => (r.spawns || []).map((s) => w.protos.get(s.id)).filter((p) => p?.kind === 'npc' && p.shop));
    assert.ok(list.length >= 1, `${zoneId} 至少 1 家商店`);
    shops.push(...list);
  }
  assert.equal(new Set(shops.map((s) => s.zone)).size, 11, '11 板塊全覆蓋商店');
  assert.equal(shops.length, 11, '每板塊恰 1 家商店');
  assert.ok(w.room('w-renjie-zhuimo/zhuimo-ancient-market')?.spawns?.some((s) => s.id === 'w-renjie-zhuimo/zhuimo-ancient-trader'));
  assert.ok(w.room('w-renjie-wubianhai/wubian-ferry-dock')?.spawns?.some((s) => s.id === 'w-renjie-wubianhai/wubian-ferry-trader'));

  // 人界六章主線 rooms／kills／giver 全指向存在且為新 canonical 位置
  assert.equal(RENJIE_MAINLINE.length, 6);
  for (const ch of RENJIE_MAINLINE) {
    for (const rid of ch.rooms) {
      assert.ok(w.room(rid), `${ch.id} 房 ${rid} 存在`);
      assert.ok(w.rooms.has(rid), `${ch.id} 房 ${rid} 為現行 canonical id（非舊別名）`);
    }
    for (const kid of ch.kills) assert.ok(w.protos.has(kid), `${ch.id} 擊殺 ${kid} 存在`);
    assert.ok(w.protos.has(ch.giver), `${ch.id} giver ${ch.giver} 存在`);
  }
  const ch4 = RENJIE_MAINLINE.find((x) => x.id === 'rj-tiannan-modao');
  assert.ok(ch4.rooms.includes('w-renjie-zhuimo/zhuimo-valley-gate') && ch4.rooms.includes('w-renjie-zhuimo/zhuimo-lingzhu-tree'), '第四章走墜魔谷板塊');
  assert.ok(ch4.rooms.includes('w-renjie-tiannan/hehuan-secret-hall') && ch4.rooms.includes('w-renjie-tiannan/guiling-main-hall'), '第四章回歸天南雲夢魔道諸殿');
  assert.equal(ch4.giver, 'w-renjie-tiannan/rj-hehuan-leader');
  assert.deepEqual([...ch4.kills], ['w-renjie-tiannan/rj-guiling-leader']);
  for (const b of RENJIE_BOUNTIES) assert.ok(w.protos.has(b.target), `懸賞 ${b.id} 目標 ${b.target} 存在`);

  // 25 派師門 home 與 17 女角房皆存在
  for (const [id, fam] of Object.entries(RENJIE_SECT_FAMILIES)) {
    assert.ok(w.rooms.has(fam.home), `${id} 師門 home ${fam.home} 存在`);
  }
  for (const wm of RENJIE_WOMEN) assert.ok(w.room(wm.room), `女角 ${wm.name} 房 ${wm.room} 存在`);
  // 搬遷者 canonical：落雲宗／合歡宗／鬼靈門／魔焰門／御靈宗駐 w-renjie-tiannan；柳眉駐 w-renjie-zhuimo
  for (const rid of ['luoyun-main-hall', 'hehuan-secret-hall', 'guiling-main-hall', 'moyan-fire-cave', 'yuling-main-hall']) {
    assert.ok(w.room(`w-renjie-tiannan/${rid}`), `${rid} 在 w-renjie-tiannan`);
  }
  assert.equal(RENJIE_WOMEN.find((x) => x.id === 'liumei').room, 'w-renjie-zhuimo/liumei-demon-pond');
  assert.equal(RENJIE_WOMEN.find((x) => x.id === 'mupeiling').room, 'w-renjie-tiannan/luoyun-mupeiling-spring');
  assert.ok(w.room('w-renjie-zhuimo/liumei-demon-pond')?.spawns?.some((s) => s.id === 'w-renjie-zhuimo/woman-liumei'));
  assert.ok(w.room('w-renjie-tiannan/luoyun-mupeiling-spring')?.spawns?.some((s) => s.id === 'w-renjie-tiannan/woman-mupeiling'));
  assert.deepEqual(w.validate(), []);
});
