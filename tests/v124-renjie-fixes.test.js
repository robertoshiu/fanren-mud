// v124 人界板塊修復驗收：跨區傳送陣可達性、板塊歸位（墜魔谷→w-renjie-tiannan）、靈氣 mortal_thin、
// L1–L39 新手怪與空房填充、25 門派接入 sect 系統、world.validate 乾淨。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { strip } from '../core/text.js';
import { RENJIE_ZONE_META } from '../core/content/renjie-sects.js';
import {
  RENJIE_ZONE_IDS, RENJIE_ROOM_COUNT, RENJIE_ROOM_ALIASES, RENJIE_SECT_FAMILIES,
  installRenjieWorld, RENJIE_WILDLIFE_NAMES,
} from '../core/content/renjie-world.js';
import { FAMILIES } from '../core/realms.js';

const pureWorld = (seed = 124) => makeWorld({ pureLingjie: true, seed });
const mk = async (w, id, name, origin = '1') => {
  const c = await newChar(w, id, name, '20 20 20 20', origin);
  c.s.rateLimited = () => false;
  return c;
};
const renjieRooms = (w) => [...w.rooms.values()].filter((r) => String(r.zone || '').startsWith('w-renjie-'));

test('v124 P0 人界跨區傳送陣：自七玄門外院經 exits＋portals 可達 246/246（屋內 exits 僅連本 zone、傳送陣雙向對稱）', () => {
  const w = pureWorld();
  const res = installRenjieWorld(w);
  assert.equal(res.rooms, 246);
  assert.equal(RENJIE_ROOM_COUNT, 246);
  assert.equal(w.renjiePortalCount, 38, 'v130 19 對傳送陣＝38 座');
  const rooms = renjieRooms(w);
  assert.equal(rooms.length, 345, 'v134 擴編後人界總房數 287（原 246＋21）');

  // 屋內 exits：區內相接，或跨區陸路（雙向互逆且仍在人界板塊）；跨海仍走雙向傳送陣
  for (const r of rooms) {
    for (const [dir, to] of Object.entries(r.exits)) {
      assert.ok(w.rooms.has(to), `${r.id} ${dir}→${to} 目標存在`);
      const t = w.room(to);
      assert.ok(t.zone === r.zone || String(t.zone).startsWith('w-renjie-'), `${r.id} ${dir}→${to} 僅人界板塊內`);
      const back = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' }[dir];
      assert.equal(w.room(to).exits[back], r.id, `${r.id} ↔ ${to} 出口互逆`);
    }
    for (const p of r.portals || []) {
      assert.ok(w.rooms.has(p.to), `${r.id} 傳送陣目標 ${p.to} 存在`);
      assert.ok(w.room(p.to).portals.some((q) => q.to === r.id), `${r.id} ↔ ${p.to} 傳送陣雙向`);
    }
  }

  // 起點 BFS（exits＋portals）覆蓋全 200 房
  const start = 'w-renjie-jingzhou/qixuan-outer-court';
  const seen = new Set([start]);
  const queue = [start];
  while (queue.length) {
    const cur = w.rooms.get(queue.shift());
    for (const to of [...Object.values(cur.exits || {}), ...(cur.portals || []).map((x) => x.to)]) {
      if (to && !seen.has(to) && w.rooms.has(to)) { seen.add(to); queue.push(to); }
    }
  }
  const reachable = rooms.filter((r) => seen.has(r.id));
  assert.equal(reachable.length, 345, `人界可達 ${reachable.length}/287`);
  for (const zoneId of RENJIE_ZONE_IDS) {
    assert.ok(w.zones.get(zoneId).rooms.some((r) => seen.has(r.id)), `${zoneId} 可自起點抵達`);
  }

  // 跨區關鍵傳送陣（天南越國 ↔ 內星海、內星海 ↔ 大晉、慕蘭 ↔ 大晉、大晉／極北 ↔ 昆吾、內星海 ↔ 外星海）
  for (const [a, b] of [
    ['w-renjie-jingzhou/tainan-gate', 'w-renjie-yueguo/huangfeng-gate'],
    ['w-renjie-jingzhou/yueguo-post', 'w-renjie-neixinghai/tianxing-city-gate'],
    ['w-renjie-neixinghai/tianxing-city-gate', 'w-renjie-dajin/dajin-capital'],
    ['w-renjie-mulan/tutu-prairie-camp', 'w-renjie-dajin/dajin-south-border'],
    ['w-renjie-dajin/qianzhu-mountain', 'w-renjie-kunwu/kunwu-entrance'],
    ['w-renjie-beiji/xiaoji-palace-gate', 'w-renjie-kunwu/kunwu-entrance'],
    ['w-renjie-neixinghai/xinggong-teleport-array', 'w-renjie-waixinghai/waixing-auction-dock'],
  ]) {
    const ra = w.room(a), rb = w.room(b);
    assert.ok(ra && rb, `傳送陣端點存在 ${a}／${b}`);
    assert.ok(ra.portals.some((p) => p.to === b) && rb.portals.some((p) => p.to === a), `${a} ↔ ${b} 雙向傳送`);
  }

  // worldmap daemon 的可達性檢核（v124 新增）同步通過
  const audit = w.d.worldmap?.audit?.('renjie');
  if (audit) {
    assert.deepEqual(audit.errors, [], 'worldmap.audit(renjie) 無錯');
    assert.equal(audit.realms.renjie.reachable, 345, 'worldmap 可達 287/287');
    assert.equal(audit.realms.renjie.start, start);
  }
  assert.deepEqual(w.validate(), []);
});

test('v126/v130 板塊歸位：墜魔谷 7 房歸 w-renjie-zhuimo、天南一拆三 13 板塊名稱／配額／中心、無邊海陰冥房、金蛟王重複房去重、舊 id 別名', () => {
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.name), [
    '天南・越國與溪國', '越國七派與血色禁地', '天南・雲夢山與九國盟', '天南・魔道六宗腹地', '天南・正道盟與黃龍山',
    '墜魔谷禁地', '慕蘭＆突兀大草原', '亂星海・內星海', '亂星海・外星海', '大晉皇朝', '極北冰原・小極宮',
    '大晉・昆吾山與空間節點', '無邊海與陰冥之地',
  ]);
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.rooms), [26, 26, 18, 22, 16, 14, 18, 18, 16, 26, 16, 16, 14]);
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.center), [
    [-9, -17, 0], [1, -7, 0], [0, 4, 0], [-8, 6, 0], [-8, -4, 0],
    [11, 9, 0], [-19, -7, 0], [15, -11, 0], [25, -14, 0], [-17, 14, 0], [-1, 24, 0],
    [-17, 5, 0], [15, -1, 0],
  ]);
  const w = pureWorld();
  installRenjieWorld(w);

  // 九板塊：名稱、配額、2D 座標不重複、x/y 各展開 ≥4、十字路口、僅本 zone exits、板塊內 exits 全連通
  for (const meta of RENJIE_ZONE_META) {
    const z = w.zones.get(meta.zone);
    assert.ok(z, `zone ${meta.zone}`);
    assert.equal(z.name, meta.name, `${meta.zone} 顯示名稱`);
    assert.equal(z.aura, 'mortal_thin', `${meta.zone} 板塊 aura`);
    assert.ok(z.rooms.length >= meta.rooms, `${meta.name} 房數 ${z.rooms.length} >= ${meta.rooms}`);
    const coords = new Set(z.rooms.map((r) => `${r.x},${r.y},${r.z}`));
    assert.equal(coords.size, z.rooms.length, `${meta.name} 座標不重複`);
    assert.ok(new Set(z.rooms.map((r) => r.x)).size >= 4, `${meta.name} x 軸展開 ≥4`);
    assert.ok(new Set(z.rooms.map((r) => r.y)).size >= 4, `${meta.name} y 軸展開 ≥4`);
    for (const r of z.rooms) {
      assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.z), `${r.id} 顯式座標`);
      for (const to of Object.values(r.exits)) { const t = w.room(to); assert.ok(t && (t.zone === meta.zone || String(t.zone).startsWith('w-renjie-')), `${r.id} exit 僅人界板塊內`); }
    }
    assert.ok(z.rooms.some((r) => (r.exits.east || r.exits.west) && (r.exits.north || r.exits.south)), `${meta.name} 具十字路口`);
    // 板塊內 exits＋區內傳送陣連通（單一連通分量）
    const seen = new Set([z.rooms[0].id]);
    const q = [z.rooms[0].id];
    while (q.length) {
      const cur = w.room(q.shift());
      for (const to of [...Object.values(cur.exits || {}), ...(cur.portals || []).map((po) => po.to)]) {
        if (w.room(to)?.zone === meta.zone && !seen.has(to)) { seen.add(to); q.push(to); }
      }
    }
    assert.equal(seen.size, z.rooms.length, `${meta.name} 板塊內連通`);
  }

  // 墜魔谷 7 房全歸新板塊 w-renjie-zhuimo（v124 曾暫駐 w-renjie-tiannan，最早在 w-renjie-beiji）
  const zhuimoZone = w.zones.get('w-renjie-zhuimo');
  const zhuimo = zhuimoZone.rooms.filter((r) => ['zhuimo-valley-gate', 'zhuimo-lingzhu-tree', 'liumei-demon-pond', 'zhuimo-ice-vein', 'zhuimo-magnetic-vein', 'zhuimo-hao-yin-glacier', 'zhuimo-abyss-mine'].includes(String(r.id).split('/').pop()));
  assert.equal(zhuimo.length, 7, '墜魔谷 7 房在 墜魔谷禁地 板塊');
  assert.equal(zhuimoZone.rooms.length, 16, '墜魔谷禁地 16 房（7 遷入＋7 擴充）');
  assert.ok(!w.zones.get('w-renjie-beiji').rooms.some((r) => /^(zhuimo-|liumei-)/.test(String(r.id).split('/').pop())), '極北冰原不再混入墜魔谷房');
  assert.ok(!w.zones.get('w-renjie-tiannan').rooms.some((r) => /^(zhuimo-|liumei-)/.test(String(r.id).split('/').pop())), '天南板塊不再混入墜魔谷房');
  assert.equal(w.room('w-renjie-zhuimo/zhuimo-lingzhu-tree').exits.down, 'w-renjie-zhuimo/zhuimo-abyss-mine', '墜魔谷深礦垂直 down');

  // 落雲宗 3 房自 beiji 回歸 w-renjie-tiannan；魔道六宗 5 房遷入 w-renjie-modao；正道盟 2 派主殿與天南坊市遷入 w-renjie-zhengdao。
  for (const rid of ['luoyun-main-hall', 'luoyun-mupeiling-spring', 'luoyun-bailing-peak', 'luoyun-gate', 'luoyun-pill-pavilion', 'gujian-gate', 'gujian-main-hall', 'gujian-sword-ridge', 'gujian-elder-peak', 'baishou-gate', 'baishou-forge-pavilion', 'liehuo-danqi-hall', 'baishou-puppet-yard', 'jiu-guo-post', 'yunmeng-ancient-road', 'yunmeng-market', 'yunmeng-marsh', 'yunmeng-isle']) {
    assert.equal(w.room(`w-renjie-tiannan/${rid}`)?.zone, 'w-renjie-tiannan', `${rid} 在天南雲夢板塊`);
  }
  for (const rid of ['hehuan-secret-hall', 'guiling-main-hall', 'moyan-fire-cave', 'yuling-main-hall', 'huayi-main-hall', 'hehuan-gate', 'guiling-gate', 'moyan-pass', 'yuling-gate', 'huayi-gate', 'modao-alliance-altar', 'modao-dark-market']) {
    assert.equal(w.room(`w-renjie-modao/${rid}`)?.zone, 'w-renjie-modao', `${rid} 在魔道六宗腹地板塊`);
  }
  for (const rid of ['hehuan-secret-hall', 'guiling-main-hall', 'moyan-fire-cave', 'yuling-main-hall', 'huayi-main-hall']) {
    assert.equal(w.room(`w-renjie-tiannan/${rid}`)?.id, `w-renjie-modao/${rid}`, `${rid} 舊天南路徑別名指向 modao`);
  }
  for (const rid of ['hehuan-secret-hall', 'guiling-main-hall', 'moyan-fire-cave', 'yuling-main-hall']) {
    assert.equal(w.room(`w-renjie-beiji/${rid}`)?.id, `w-renjie-modao/${rid}`, `${rid} 原始極北路徑別名指向 modao`);
  }
  for (const rid of ['taiyi-gate', 'taiyi-main-hall', 'taiyi-zhiyang-chamber', 'tiandao-gate', 'tiandao-main-hall', 'tiandao-elder-hall', 'tiannan-market', 'huanglong-trade-plaza', 'mulan-frontline-camp']) {
    assert.equal(w.room(`w-renjie-zhengdao/${rid}`)?.zone, 'w-renjie-zhengdao', `${rid} 在正道盟板塊`);
  }
  for (const rid of ['taiyi-main-hall', 'tiandao-main-hall', 'tiannan-market']) {
    assert.equal(w.room(`w-renjie-tiannan/${rid}`)?.id, `w-renjie-zhengdao/${rid}`, `${rid} 舊天南路徑別名指向 zhengdao`);
  }

  // 昆吾山保留無邊海渡口／陰冥之地入口／陰冥魂河；新板塊 w-renjie-wubianhai 專轄無邊海與陰冥之地 10 房
  for (const [rid, name] of [['wubian-sea-dock', '無邊海渡口'], ['yinming-soul-gate', '陰冥之地入口'], ['yinming-ghost-river', '陰冥魂河']]) {
    const r = w.room(`w-renjie-kunwu/${rid}`);
    assert.equal(r?.zone, 'w-renjie-kunwu', `${rid} 在昆吾山板塊`);
    assert.equal(r.name, name);
  }
  const wubian = w.zones.get('w-renjie-wubianhai');
  assert.equal(wubian.rooms.length, 14, '無邊海與陰冥之地 14 房（v127 擴 4 房）');
  for (const rid of ['wubian-mist-channel', 'wubian-ferry-dock', 'wubian-storm-eye-array', 'yinming-beast-valley', 'yinming-ghost-mist-rift']) {
    assert.equal(w.room(`w-renjie-wubianhai/${rid}`)?.zone, 'w-renjie-wubianhai', `${rid} 在無邊海板塊`);
  }

  // 金蛟王重複房去重：大晉改為東海渡口，金蛟王秘窟只在外星海
  const dock = w.room('w-renjie-dajin/dajin-sea-dock');
  assert.equal(dock?.zone, 'w-renjie-dajin');
  assert.ok(!/金蛟王/.test(dock.name), '大晉不再重複金蛟王行宮');
  assert.equal(w.room('w-renjie-waixinghai/jinjiao-cave')?.name, '金蛟王秘窟');
  assert.equal(w.room('w-renjie-dajin/jinjiao-king-palace')?.id, 'w-renjie-dajin/dajin-sea-dock', '舊金蛟王行宮 id 別名可解析');

  // 太南小會坊市更名 tainan-market（測靈根壇）＋別名
  assert.equal(w.room('w-renjie-jingzhou/tainan-market')?.name, '太南小會坊市');
  assert.equal(w.room('w-renjie-jingzhou/tainan-council-market')?.id, 'w-renjie-jingzhou/tainan-market');

  // 所有舊 full id 皆可由 w.room() 解析至新 id
  for (const [oldId, newId] of Object.entries(RENJIE_ROOM_ALIASES)) {
    assert.ok(w.rooms.has(newId), `別名目標存在 ${newId}`);
    assert.equal(w.room(oldId)?.id, newId, `舊 id 別名 ${oldId} → ${newId}`);
  }
  assert.equal(w.room('w-renjie-tiannan/no-such-room'), null);
  assert.equal(w.room('w-renjie-beiji/luoyun-main-hall')?.id, 'w-renjie-tiannan/luoyun-main-hall');
  assert.equal(w.room('w-renjie-beiji/zhuimo-valley-gate')?.id, 'w-renjie-zhuimo/zhuimo-valley-gate');
  assert.equal(w.room('w-renjie-beiji/liumei-demon-pond')?.id, 'w-renjie-zhuimo/liumei-demon-pond');
  assert.equal(w.room('w-renjie-tiannan/zhuimo-valley-gate')?.id, 'w-renjie-zhuimo/zhuimo-valley-gate'); assert.equal(w.room('w-renjie-tiannan/duoyun-main-hall'), null);
  assert.equal(w.room('w-renjie-tiannan/tiannan-market')?.id, 'w-renjie-zhengdao/tiannan-market');

  assert.deepEqual(w.validate(), []);
});

test('v124 P1 靈氣屬性：人界 200 房 aura／flags 全為 mortal_thin（靈界仍 spirit_rich）、驚蟄完整變身關閉、太南小會坊市可測靈根', async () => {
  const w = pureWorld();
  installRenjieWorld(w);
  const rooms = renjieRooms(w);
  assert.equal(rooms.length, 345);
  for (const r of rooms) {
    assert.equal(r.aura, 'mortal_thin', `${r.id} aura`);
    assert.ok(r.has('mortal_thin'), `${r.id} flag mortal_thin`);
    assert.ok(!r.has('spirit_rich'), `${r.id} 不得標 spirit_rich`);
  }
  for (const zid of RENJIE_ZONE_IDS) {
    assert.equal(w.zones.get(zid).aura, 'mortal_thin', `${zid} zone aura`);
    for (const r of w.zones.get(zid).rooms) assert.equal(r.aura, 'mortal_thin');
  }
  // 靈界板塊不受影響
  assert.equal(w.zones.get('w-lingjie-tianyuan').aura, 'spirit_rich');
  for (const r of w.zones.get('w-lingjie-tianyuan').rooms) assert.equal(r.aura, 'spirit_rich');

  const c = await mk(w, 'vrenjiaura', '靈氣測試', '1');
  const p = c.player;
  const F = w.d.fanren;
  assert.equal(p.room().id, 'w-renjie-jingzhou/qixuan-outer-court');
  assert.equal(F.auraOf(p), 'mortal_thin', '人界玩家所處靈氣');
  assert.equal(F.canJingzheTransform(p), false, '人界不可啟動《驚蟄十二變》完整法相');
  const cast = strip(await c.cmd('transform 雷鵬'));
  assert.match(cast, /靈氣不足|spirit_rich|尚未|真靈古羽/, '人界變身被拒');

  // 太南小會坊市・測靈根壇（tainan-market）在人界仍可測靈根
  goto(w, p, 'w-renjie-jingzhou/tainan-market');
  // G-12：確認後映出三枚任選其一，不能指定結果。
  const out = strip(await c.cmd('linggen test yes'));
  assert.match(out, /三枚靈根/, `人界測靈根：${out.slice(0, 80)}`);
  await c.cmd('linggen pick 1');
  assert.ok(F.rootOf(p)?.id);

  // 靈界本土/飛昇玩家靈氣仍為 spirit_rich
  const c2 = await mk(w, 'vrenjiling', '靈界測試', '3');
  assert.equal(F.auraOf(c2.player), 'spirit_rich', '靈界玩家維持 spirit_rich');

  assert.deepEqual(w.validate(), []);
});

test('v124 P2 人界生態：L1–L39 常規怪 33 隻（L2 起）、空房由 115 降至 0（200/200 全有生怪）、既有 NPC 補齊 desc／drops／abilities 且等級不變', () => {
  const w = pureWorld();
  installRenjieWorld(w);
  const npcs = [...w.protos.values()].filter((n) => n.kind === 'npc' && String(n.zone || '').startsWith('w-renjie-'));
  assert.ok(npcs.length >= 180, `人界 NPC ${npcs.length} 位（原 ~100）`);
  assert.equal(RENJIE_WILDLIFE_NAMES.length, 164, 'v140 常規怪清單 164 隻（v130 163＋燕家堡外圍巡哨護院）');

  // L1–L39 新手怪：數量、等級帶覆蓋、中文 desc／drops／attackMsgs／abilities
  const low = npcs.filter((n) => (n.level || 0) < 40);
  assert.ok(low.length >= 20, `L1–L39 怪 ${low.length} 隻`);
  assert.ok(low.some((n) => n.level <= 5), '最低等 ≤ L5');
  assert.ok(low.some((n) => n.level >= 30 && n.level <= 39), 'L30–39 帶存在');
  for (const n of low) {
    assert.ok(n.desc && n.desc.length >= 15, `${n.name} 有中文 desc`);
    assert.ok(Array.isArray(n.drops) && n.drops.length >= 1, `${n.name} 有 drops`);
    assert.ok(Array.isArray(n.attackMsgs) && n.attackMsgs.length >= 2, `${n.name} 有 attackMsgs`);
    assert.ok(Array.isArray(n.abilities) && n.abilities.length >= 1, `${n.name} 有專屬 abilities`);
    // S-03 起具名人物都能問話；只有常規怪清單維持不掛問答。
    if (RENJIE_WILDLIFE_NAMES.includes(n.name)) assert.ok(!n.ask, `${n.name} 常規怪不掛問答，可自動重生`);
  }

  // 既有 NPC（含 25 派掌門／副手／女角／首領）全員補齊 desc、drops、abilities、attackMsgs
  for (const n of npcs) {
    assert.ok(n.desc && n.desc.length >= 12, `${n.name} desc 缺漏`);
    assert.ok(Array.isArray(n.drops) && n.drops.length >= 1, `${n.name} drops 缺漏`);
    assert.ok(Array.isArray(n.abilities) && n.abilities.length >= 1, `${n.name} abilities 缺漏`);
    assert.ok(Array.isArray(n.attackMsgs) && n.attackMsgs.length >= 2, `${n.name} attackMsgs 缺漏`);
    assert.ok(!/運起靈力/.test((n.attackMsgs || []).join('')) || n.level >= 459, `${n.name} 低階不寫靈界靈力文案`);
  }
  const byName = new Map(npcs.map((n) => [n.name, n]));
  for (const [name, lv] of Object.entries({
    墨居仁: 40, 王絕楚: 60, 烈火老怪: 780, 李化元: 520, 寒驪上人: 945, 南宮婉: 860,
    冰鳳: 960, 金蛟王: 910, 元剎聖祖分魂: 1080, 玄骨上人: 790, 銀翅夜叉: 915,
  })) {
    assert.equal(byName.get(name)?.level, lv, `既有 NPC 等級不變：${name} L${lv}`);
  }

  // 空房歸零（v127：14 間原空房補駐點 NPC＋10 間新房常規怪；原 115/168 全空）
  const rooms = renjieRooms(w);
  const empty = rooms.filter((r) => !(r.spawns || []).length);
  assert.equal(empty.length, 0, `全空房 ${empty.length}/345（原 115）`);
  assert.equal(rooms.length - empty.length, 345, `有生怪房 ${rooms.length - empty.length}/345`);
  for (const zid of RENJIE_ZONE_IDS) {
    const z = w.zones.get(zid);
    assert.ok(z.rooms.filter((r) => (r.spawns || []).length > 0).length >= Math.ceil(z.rooms.length * 0.7), `${zid} 至少 70% 房有生怪`);
  }
  // 新手區（七玄門外院／溪國／越國古道・竹林・藥田）皆有 L1–39 怪
  for (const rid of ['shenshou-garden', 'xi-country-bamboo-forest', 'yue-country-old-road', 'yue-country-herb-field', 'xi-country-gate', 'tainan-gate', 'luori-cliff', 'caixia-path']) {
    const r = w.room(`w-renjie-jingzhou/${rid}`);
    assert.ok(r?.spawns?.length >= 1, `新手房 ${rid} 有生怪`);
    const hasLow = r.spawns.some((s) => { const p = w.protos.get(s.id); return p && p.level < 40; });
    assert.ok(hasLow, `新手房 ${rid} 有 L1–39 怪`);
  }
  assert.deepEqual(w.validate(), []);
});

test('v124 P2 門派接線：人界 25 派註冊進 FAMILIES／sect 索引，掌門可 bai 拜師、learn 基本功、sect 指令可查', async () => {
  const w = pureWorld();
  installRenjieWorld(w);
  const ids = Object.keys(RENJIE_SECT_FAMILIES);
  assert.equal(ids.length, 26);
  assert.ok(Object.keys(FAMILIES).filter((k) => k.startsWith('rj-')).length >= 26, 'FAMILIES 已併入原 26+ 派');
  for (const id of ids) {
    const fam = FAMILIES[id];
    assert.ok(fam?.name, `${id} name`);
    assert.match(fam.world, /^凡人修仙(?:傳)?・人界篇$/, `${id} 人界大界名（新舊字串相容）`);
    assert.ok(w.rooms.has(fam.home), `${id} home ${fam.home} 存在`);
    assert.equal(fam.ranks.length, 6, `${id} 六階稱號`);
  }
  const S = w.d.sect;
  const indexed = S.all().filter((s) => String(s.id).startsWith('rj-'));
  assert.ok(indexed.length >= 26, `sect 索引收錄至少 26 門派（實際 ${indexed.length}）`);
  for (const s of indexed) {
    assert.ok(s.masters.length >= 1, `${s.id} 至少一位師尊`);
    assert.ok(s.homeName, `${s.id} 師門駐地房名`);
  }

  // 拜師：七玄門外院 → bai 王絕楚 → learn force
  const c = await mk(w, 'vrenjisect', '拜師測試', '1');
  const p = c.player;
  assert.equal(p.room().id, 'w-renjie-jingzhou/qixuan-outer-court');
  let out = strip(await c.cmd('bai 馬榮'));
  assert.ok(p.sectList().some((s) => s.family === 'rj-qixuan'), `拜入七玄門：${out.slice(0, 120)}`);
  assert.equal(w.d.sect.get('rj-qixuan').masters.some((m) => m.name === '王絕楚'), true, '王絕楚為七玄門師尊');
  p.pot = 60; p.jing = p.maxJing;
  out = strip(await c.cmd('learn 馬榮 force'));
  assert.match(out, /請教|基本內功|已經學到頭|最多只能|火候|潛能/, `向掌門學基本功：${out.slice(0, 120)}`);
  assert.ok((p.skills.force || 0) >= 1);
  out = strip(await c.cmd('sect'));
  assert.match(out, /師門|七玄門|共 26 派/, `sect 指令可查：${out.slice(0, 120)}`);

  assert.deepEqual(w.validate(), []);
});

