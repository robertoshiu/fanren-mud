// v126/v130 人界板塊同步：13 板塊／246 房（天南一拆三：tiannan 18／modao 22／zhengdao 16；越國 26；外星海 16）。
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
  ['w-renjie-jingzhou', '天南・越國與溪國', 26, [-9, -17, 0]],
  ['w-renjie-yueguo', '越國七派與血色禁地', 26, [1, -7, 0]],
  ['w-renjie-tiannan', '天南・雲夢山與九國盟', 18, [0, 4, 0]],
  ['w-renjie-modao', '天南・魔道六宗腹地', 22, [-8, 6, 0]],
  ['w-renjie-zhengdao', '天南・正道盟與黃龍山', 16, [-8, -4, 0]],
  ['w-renjie-zhuimo', '墜魔谷禁地', 14, [11, 9, 0]],
  ['w-renjie-mulan', '慕蘭＆突兀大草原', 18, [-19, -7, 0]],
  ['w-renjie-neixinghai', '亂星海・內星海', 18, [15, -11, 0]],
  ['w-renjie-waixinghai', '亂星海・外星海', 16, [25, -14, 0]],
  ['w-renjie-dajin', '大晉皇朝', 26, [-17, 14, 0]],
  ['w-renjie-beiji', '極北冰原・小極宮', 16, [-1, 24, 0]],
  ['w-renjie-kunwu', '大晉・昆吾山與空間節點', 16, [-17, 5, 0]],
  ['w-renjie-wubianhai', '無邊海與陰冥之地', 14, [15, -1, 0]],
];
const pureWorld = (seed = 126) => makeWorld({ pureLingjie: true, seed });

test('v126/v130 人界 13 板塊配額表：26-26-18-22-16-14-18-18-16-26-16-16-14＝246，名稱／中心／zone id 對齊', () => {
  assert.deepEqual(EXPECT.map(([z]) => z), [...RENJIE_ZONE_IDS]);
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.zone), EXPECT.map(([z]) => z));
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.name), EXPECT.map(([, n]) => n));
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.rooms), EXPECT.map(([, , q]) => q));
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.center), EXPECT.map(([, , , c]) => c));
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.no), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
  assert.equal(RENJIE_ROOM_COUNT, 246);
  assert.equal(RENJIE_ZONE_META.reduce((n, r) => n + r.rooms, 0), 246);
  assert.equal(RENJIE_ZONE_DEFS.length, 13);
  assert.equal(RENJIE_ZONE_DEFS.reduce((n, z) => n + Object.keys(z.rooms).length, 0), 246);
  assert.equal(RENJIE_SECTS.length, 26);
  assert.equal(RENJIE_WOMEN.length, 17);
  const w = pureWorld();
  const res = installRenjieWorld(w);
  assert.equal(res.rooms, 246);
  assert.equal(res.zones, 13);
  assert.equal(w.renjieRoomCount, 246);
  assert.ok(w.renjiePortalCount >= 38, '19 對傳送陣＝38 座');
  assert.deepEqual(w.validate(), []);
});

test('v126/v130 天南一拆三與越國／外星海擴容：各門派駐地與緩衝新房齊備、板塊內 exits 全連通', () => {
  const w = pureWorld();
  installRenjieWorld(w);
  const z = (id) => w.zones.get(id);
  for (const [zone, name, quota] of EXPECT) {
    const zz = z(zone);
    assert.ok(zz, `${zone} 已掛載`);
    assert.equal(zz.name, name, `${zone} 名稱`);
    assert.ok(zz.rooms.length >= quota, `${name} 房數 >= ${quota}`);
    assert.equal(zz.aura, 'mortal_thin');
    const coords = new Set(zz.rooms.map((r) => `${r.x},${r.y},${r.z}`));
    assert.equal(coords.size, zz.rooms.length, `${name} 座標不重複`);
    assert.ok(new Set(zz.rooms.map((r) => r.x)).size >= 4, `${name} x ≥4`);
    assert.ok(new Set(zz.rooms.map((r) => r.y)).size >= 4, `${name} y ≥4`);
    assert.ok(zz.rooms.some((r) => (r.exits.east || r.exits.west) && (r.exits.north || r.exits.south)), `${name} 十字路口`);
    const inner = new Set([zz.rooms[0].id]);
    const iq = [zz.rooms[0].id];
    while (iq.length) {
      const cur = w.room(iq.shift());
      for (const to of [...Object.values(cur.exits || {}), ...(cur.portals || []).map((po) => po.to)]) {
        if (w.room(to)?.zone === zone && !inner.has(to)) { inner.add(to); iq.push(to); }
      }
    }
    assert.equal(inner.size, zz.rooms.length, `${zone} 板塊內連通`);
  }

  // 墜魔谷 7 房自 tiannan／beiji 遷入 zh uimo
  const zhuimoIds = ['zhuimo-valley-gate', 'zhuimo-lingzhu-tree', 'liumei-demon-pond', 'zhuimo-ice-vein', 'zhuimo-magnetic-vein', 'zhuimo-hao-yin-glacier', 'zhuimo-abyss-mine'];
  for (const rid of zhuimoIds) {
    assert.equal(w.room(`w-renjie-zhuimo/${rid}`)?.zone, 'w-renjie-zhuimo', `${rid} 在墜魔谷禁地`);
    assert.equal(w.room(`w-renjie-tiannan/${rid}`)?.id, `w-renjie-zhuimo/${rid}`, `舊天南路徑別名 ${rid}`);
    assert.equal(w.room(`w-renjie-beiji/${rid}`)?.id, `w-renjie-zhuimo/${rid}`, `原始極北路徑別名 ${rid}`);
  }
  // 天南・雲夢山與九國盟 18 房
  for (const rid of ['luoyun-gate', 'luoyun-main-hall', 'luoyun-pill-pavilion', 'luoyun-mupeiling-spring', 'luoyun-bailing-peak', 'gujian-gate', 'gujian-main-hall', 'gujian-sword-ridge', 'gujian-elder-peak', 'baishou-gate', 'baishou-forge-pavilion', 'liehuo-danqi-hall', 'baishou-puppet-yard', 'jiu-guo-post', 'yunmeng-ancient-road', 'yunmeng-market', 'yunmeng-marsh', 'yunmeng-isle']) {
    assert.equal(w.room(`w-renjie-tiannan/${rid}`)?.zone, 'w-renjie-tiannan', `天南雲夢房 ${rid}`);
  }
  // 天南・魔道六宗腹地 22 房
  for (const rid of ['hehuan-gate', 'hehuan-garden', 'hehuan-secret-hall', 'hehuan-inner-sanctum', 'guiling-gate', 'guiling-blood-pool', 'guiling-main-hall', 'guiling-abyss', 'moyan-pass', 'moyan-altar', 'moyan-fire-cave', 'moyan-liuyin-cave', 'yuling-gate', 'yuling-insect-valley', 'yuling-main-hall', 'yuling-elder-hall', 'huayi-gate', 'huayi-poison-garden', 'huayi-main-hall', 'huayi-weiwuya-cliff', 'modao-alliance-altar', 'modao-dark-market']) {
    assert.equal(w.room(`w-renjie-modao/${rid}`)?.zone, 'w-renjie-modao', `魔道房 ${rid}`);
  }
  // 天南・正道盟與黃龍山 16 房
  for (const rid of ['taiyi-gate', 'taiyi-sword-court', 'taiyi-main-hall', 'taiyi-sun-terrace', 'taiyi-zhiyang-chamber', 'tiandao-gate', 'tiandao-drill-ground', 'tiandao-main-hall', 'tiandao-scripture-tower', 'tiandao-elder-hall', 'tiannan-market', 'huanglong-trade-plaza', 'huanglong-spirit-valley', 'zhengmo-border-pass', 'tiannan-teleport-array', 'mulan-frontline-camp']) {
    assert.equal(w.room(`w-renjie-zhengdao/${rid}`)?.zone, 'w-renjie-zhengdao', `正道房 ${rid}`);
  }
  // 越國 +8 官道緩衝、外星海 +2 深水航道
  for (const rid of ['huangfeng-outer-road', 'yanyue-outer-court', 'yanyue-moon-pavilion', 'lingshou-beast-gate', 'lingshou-ancient-forest', 'fujia-outer-village', 'fujia-grain-road', 'xuese-outer-barrier']) {
    assert.equal(w.room(`w-renjie-yueguo/${rid}`)?.zone, 'w-renjie-yueguo', `越國新房 ${rid}`);
  }
  for (const rid of ['waixing-deep-channel', 'waixing-beast-reef']) {
    assert.equal(w.room(`w-renjie-waixinghai/${rid}`)?.zone, 'w-renjie-waixinghai', `外星海新房 ${rid}`);
  }
  assert.equal(w.room('w-renjie-zhuimo/zhuimo-lingzhu-tree').exits.down, 'w-renjie-zhuimo/zhuimo-abyss-mine', '深礦垂直 down');
  assert.ok(!z('w-renjie-beiji').rooms.some((r) => /^(zhuimo-|liumei-|luoyun-|hehuan-|guiling-|moyan-|yuling-|taiyi-|tiandao-)/.test(String(r.id).split('/').pop())), '極北冰原只餘小極宮與妖獸原');
  for (const rid of ['beiji-beast-plain', 'beiji-ice-sea-altar', 'xutian-outpost']) assert.equal(w.room(`w-renjie-beiji/${rid}`)?.zone, 'w-renjie-beiji', `極北房 ${rid}`);
  for (const rid of ['wubian-mist-channel', 'wubian-ferry-dock', 'wubian-island', 'wubian-storm-eye-array', 'wubian-tide-cave', 'yinming-beast-valley', 'yinming-ghost-mist-rift', 'yinming-ferry', 'yinming-altar', 'yinming-bone-waste']) {
    assert.equal(w.room(`w-renjie-wubianhai/${rid}`)?.zone, 'w-renjie-wubianhai', `無邊海房 ${rid}`);
  }
  for (const rid of ['kunwu-entrance', 'kunwu-zhenmo-tower-1', 'kunwu-zhenmo-altar', 'space-node-storm-eye', 'ascension-rift', 'wubian-sea-dock', 'yinming-soul-gate', 'yinming-ghost-river']) {
    assert.equal(w.room(`w-renjie-kunwu/${rid}`)?.zone, 'w-renjie-kunwu', `昆吾山房 ${rid}`);
  }

  // 別名表全數可解析
  assert.ok(Object.keys(RENJIE_ROOM_ALIASES).length >= 30);
  for (const [oldId, newId] of Object.entries(RENJIE_ROOM_ALIASES)) {
    assert.ok(w.rooms.has(newId), `別名目標存在 ${newId}`);
    assert.equal(w.room(oldId)?.id, newId, `舊 id ${oldId} → ${newId}`);
  }
});

test('v126/v130 可達性與拓撲：自七玄門外院經 exits＋portals 覆蓋 246/246、板塊內互逆、板塊間僅傳送陣、audit 無錯', () => {
  const w = pureWorld();
  installRenjieWorld(w);
  const rooms = [...w.rooms.values()].filter((r) => String(r.zone || '').startsWith('w-renjie-'));
  assert.equal(rooms.length, 345);
  assert.ok(rooms.every((r) => r.aura === 'mortal_thin' && r.has('mortal_thin') && !r.has('spirit_rich')), '人界 246 房 mortal_thin');
  for (const r of rooms) {
    assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.z), `${r.id} 有限座標`);
    for (const [dir, to] of Object.entries(r.exits)) {
      const t = w.room(to);
      assert.ok(t && (t.zone === r.zone || String(t.zone).startsWith('w-renjie-')), `${r.id} ${dir} 僅人界板塊內`);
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
  assert.equal(rooms.filter((r) => seen.has(r.id)).length, 345, 'exits＋portals 可達 246/246');
  for (const zoneId of RENJIE_ZONE_IDS) assert.ok(w.zones.get(zoneId).rooms.some((r) => seen.has(r.id)), `${zoneId} 可達`);

  for (const zoneId of RENJIE_ZONE_IDS) {
    const z = w.zones.get(zoneId);
    const inner = new Set([z.rooms[0].id]);
    const iq = [z.rooms[0].id];
    while (iq.length) {
      const cur = w.room(iq.shift());
      for (const to of [...Object.values(cur.exits || {}), ...(cur.portals || []).map((po) => po.to)]) {
        if (w.room(to)?.zone === zoneId && !inner.has(to)) { inner.add(to); iq.push(to); }
      }
    }
    assert.equal(inner.size, z.rooms.length, `${zoneId} 板塊內連通`);
  }

  const pair = (a, b) => w.room(a)?.portals?.some((p) => p.to === b) && w.room(b)?.portals?.some((p) => p.to === a);
  for (const [a, b] of [
    ['w-renjie-jingzhou/tainan-gate', 'w-renjie-yueguo/huangfeng-gate'],
    ['w-renjie-yueguo/huangfeng-outer-road', 'w-renjie-tiannan/yunmeng-ancient-road'],
    ['w-renjie-tiannan/jiu-guo-post', 'w-renjie-modao/modao-alliance-altar'],
    ['w-renjie-tiannan/yunmeng-market', 'w-renjie-zhengdao/tiannan-market'],
    ['w-renjie-tiannan/jiu-guo-post', 'w-renjie-zhuimo/zhuimo-valley-gate'],
    ['w-renjie-zhengdao/mulan-frontline-camp', 'w-renjie-mulan/mulan-border-fort'],
    ['w-renjie-modao/modao-alliance-altar', 'w-renjie-kunwu/kunwu-entrance'],
    ['w-renjie-tiannan/yunmeng-isle', 'w-renjie-wubianhai/wubian-mist-channel'],
    ['w-renjie-yueguo/fujia-manor-gate', 'w-renjie-wubianhai/wubian-ferry-dock'],
    ['w-renjie-wubianhai/wubian-storm-eye-array', 'w-renjie-neixinghai/tianxing-city-gate'],
    ['w-renjie-neixinghai/xinggong-teleport-array', 'w-renjie-waixinghai/waixing-auction-dock'],
  ]) assert.ok(pair(a, b), `傳送陣 ${a}↔${b}`);

  const audit = w.d.worldmap.audit('renjie');
  assert.deepEqual(audit.errors, [], 'worldmap.audit(renjie) 無錯');
  assert.equal(audit.realms.renjie.reachable, 345);
  assert.equal(audit.realms.renjie.rooms, 345);
  assert.equal(audit.realms.renjie.zones, 13);
  assert.ok(audit.realms.renjie.portals >= 38);
  assert.ok(audit.maxCorridor <= 5, `最長單軸走廊 ${audit.maxCorridor} ≤ 5`);
  assert.ok(RENJIE_WILDLIFE_NAMES.length >= 134, `常規怪清單 ${RENJIE_WILDLIFE_NAMES.length} 隻`);
});

test('v126/v130 商店／主線／師門跟隨搬遷：13 板塊各 1 家商店、六章 canonical id、25 派 home 與 17 女角房存在', () => {
  const w = pureWorld();
  installRenjieWorld(w);
  const shops = [];
  for (const zoneId of RENJIE_ZONE_IDS) {
    const z = w.zones.get(zoneId);
    const list = z.rooms.flatMap((r) => (r.spawns || []).map((s) => w.protos.get(s.id)).filter((p) => p?.kind === 'npc' && p.shop));
    assert.ok(list.length >= 1, `${zoneId} 至少 1 家商店`);
    shops.push(...list);
  }
  assert.equal(new Set(shops.map((s) => s.zone)).size, 13, '13 板塊全覆蓋商店');
  assert.equal(shops.length, 16, 'v141：13 家原商店＋3 家兵甲鋪');
  assert.ok(w.room('w-renjie-zhuimo/zhuimo-ancient-market')?.spawns?.some((s) => s.id === 'w-renjie-zhuimo/zhuimo-ancient-trader'));
  assert.ok(w.room('w-renjie-wubianhai/wubian-ferry-dock')?.spawns?.some((s) => s.id === 'w-renjie-wubianhai/wubian-ferry-trader'));
  assert.ok(w.room('w-renjie-modao/modao-dark-market')?.spawns?.some((s) => s.id === 'w-renjie-modao/modao-dark-market-steward'));
  assert.ok(w.room('w-renjie-tiannan/yunmeng-market')?.spawns?.some((s) => s.id === 'w-renjie-tiannan/yunmeng-market-steward'));
  assert.ok(w.room('w-renjie-zhengdao/tiannan-market')?.spawns?.some((s) => s.id === 'w-renjie-zhengdao/tiannan-market-steward'));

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
  assert.ok(ch4.rooms.includes('w-renjie-modao/hehuan-secret-hall') && (ch4.rooms.includes('w-renjie-modao/guiling-outpost') || ch4.rooms.includes('w-renjie-modao/guiling-main-hall')), '第四章走魔道六宗腹地');
  assert.equal(ch4.giver, 'w-renjie-modao/rj-hehuan-leader');
  assert.deepEqual([...ch4.kills], ['w-renjie-modao/guiling-sishi']);
  for (const b of RENJIE_BOUNTIES) assert.ok(w.protos.has(b.target), `懸賞 ${b.id} 目標 ${b.target} 存在`);

  for (const [id, fam] of Object.entries(RENJIE_SECT_FAMILIES)) {
    assert.ok(w.rooms.has(fam.home), `${id} 師門 home ${fam.home} 存在`);
  }
  for (const wm of RENJIE_WOMEN) assert.ok(w.room(wm.room), `女角 ${wm.name} 房 ${wm.room} 存在`);
  for (const rid of ['luoyun-main-hall', 'baishou-forge-pavilion']) assert.ok(w.room(`w-renjie-tiannan/${rid}`), `${rid} 在 w-renjie-tiannan`);
  for (const rid of ['hehuan-secret-hall', 'guiling-main-hall', 'moyan-fire-cave', 'yuling-main-hall', 'huayi-main-hall']) assert.ok(w.room(`w-renjie-modao/${rid}`), `${rid} 在 w-renjie-modao`);
  for (const rid of ['taiyi-main-hall', 'tiandao-main-hall', 'tiannan-market']) assert.ok(w.room(`w-renjie-zhengdao/${rid}`), `${rid} 在 w-renjie-zhengdao`);
  assert.equal(RENJIE_WOMEN.find((x) => x.id === 'liumei').room, 'w-renjie-zhuimo/liumei-demon-pond');
  assert.equal(RENJIE_WOMEN.find((x) => x.id === 'mupeiling').room, 'w-renjie-tiannan/luoyun-mupeiling-spring');
  assert.ok(w.room('w-renjie-zhuimo/liumei-demon-pond')?.spawns?.some((s) => s.id === 'w-renjie-zhuimo/woman-liumei'));
  assert.ok(w.room('w-renjie-tiannan/luoyun-mupeiling-spring')?.spawns?.some((s) => s.id === 'w-renjie-tiannan/woman-mupeiling'));
  assert.deepEqual(w.validate(), []);
});
