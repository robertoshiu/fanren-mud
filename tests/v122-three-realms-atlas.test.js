import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { makeWorld, newChar, makeClient, goto } from './helpers.js';
import { strip } from '../core/text.js';
import { RENJIE_ZONE_META } from '../core/content/renjie-sects.js';
import { RENJIE_ZONE_IDS, RENJIE_ROOM_COUNT, RENJIE_ZONE_DEFS, installRenjieWorld } from '../core/content/renjie-world.js';
import { XIANJIE_REGIONS } from '../core/content/xianjie-sects.js';
import { XIANJIE_ZONE_IDS, XIANJIE_ROOM_COUNT, XIANJIE_ZONE_DEFS, installXianjieWorld } from '../core/content/xianjie-world.js';
import { STORY_ROOM_DEFS, STORY_NPCS } from '../core/content/xianjie-stories.js';
import { LINGJIE_ROOM_COUNT } from '../core/content/lingjie-world.js';

const pureWorld = (seed = 42) => makeWorld({ pureLingjie: true, seed });
const mk = async (w, id, name, origin = '4') => {
  const c = await newChar(w, id, name, '20 20 20 20', origin);
  c.s.rateLimited = () => false;
  return c;
};

test('v122/v130 人界 13 板塊 2D 羅盤：原著名稱／中心座標／246 房配額、板塊內 x/y 雙向展開（非單軸）、validate 乾淨', () => {
  assert.equal(RENJIE_ROOM_COUNT, 246);
  assert.equal(RENJIE_ZONE_IDS.length, 13);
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
  assert.deepEqual([...RENJIE_ZONE_IDS].sort(), RENJIE_ZONE_META.map((r) => r.zone).sort());
  assert.equal(RENJIE_ZONE_DEFS.length, 13);

  const w = pureWorld();
  const res = installRenjieWorld(w);
  assert.equal(res.rooms, 246);
  assert.equal(w.renjieRoomCount, 246);
  assert.equal(w.rooms.size, w.lingjieRoomCount + 246 + w.xianjieRoomCount, 'v124 開機即掛載三界：靈界＋人界 246＋仙界');
  assert.deepEqual(w.validate(), []);

  for (const meta of RENJIE_ZONE_META) {
    const z = w.zones.get(meta.zone);
    assert.ok(z, `zone ${meta.zone} 已掛載`);
    assert.equal(z.rooms.length, meta.rooms, `${meta.name} 房數`);
    const xs = new Set(z.rooms.map((r) => r.x));
    const ys = new Set(z.rooms.map((r) => r.y));
    assert.ok(xs.size >= 4, `${meta.name} x 軸至少展開 4 格（非單軸）`);
    assert.ok(ys.size >= 4, `${meta.name} y 軸至少展開 4 格（非單軸）`);
    const coords = new Set(z.rooms.map((r) => `${r.x},${r.y}`));
    assert.equal(coords.size, z.rooms.length, `${meta.name} 座標不重複`);
    for (const r of z.rooms) {
      assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.z), `${r.id} 顯式座標`);
      // 每個板塊內部具十字路口：至少 1 間房同時擁有水平與垂直出口（2D 網格而非走廊）
      assert.ok(Object.keys(r.exits).length >= 1, `${r.id} 有出口`);
    }
    const crossing = z.rooms.filter((r) => (r.exits.east || r.exits.west) && (r.exits.north || r.exits.south));
    assert.ok(crossing.length >= 1, `${meta.name} 具十字／環狀街區路口`);
  }
  // 板塊間僅由傳送陣相連；11 板塊 15 對古傳送陣（越國↔血色、天南↔墜魔谷／無邊海、無邊海↔大晉／昆吾／內星海等）
  const portalPair = (a, b) => {
    const ra = w.room(a); const rb = w.room(b);
    return !!ra && !!rb && ra.portals.some((p) => p.to === b) && rb.portals.some((p) => p.to === a);
  };
  assert.ok(portalPair('w-renjie-jingzhou/tainan-gate', 'w-renjie-yueguo/huangfeng-gate'), '越國↔雲夢傳送陣');
  assert.ok(portalPair('w-renjie-dajin/dajin-capital', 'w-renjie-beiji/xiaoji-palace-gate'), '大晉↔極北冰原');
  assert.ok(portalPair('w-renjie-neixinghai/tianxing-city-gate', 'w-renjie-dajin/dajin-capital'), '內星海↔大晉'); assert.ok(portalPair('w-renjie-tiannan/jiu-guo-post', 'w-renjie-zhuimo/zhuimo-valley-gate'), '天南↔墜魔谷直連'); assert.ok(portalPair('w-renjie-tiannan/yunmeng-isle', 'w-renjie-wubianhai/wubian-mist-channel'), '天南↔無邊海'); assert.ok(portalPair('w-renjie-wubianhai/wubian-mist-channel', 'w-renjie-dajin/dajin-sea-dock'), '無邊海↔大晉東海渡口'); assert.ok(portalPair('w-renjie-tiannan/jiu-guo-post', 'w-renjie-modao/modao-alliance-altar'), '天南↔魔道'); assert.ok(portalPair('w-renjie-tiannan/yunmeng-market', 'w-renjie-zhengdao/tiannan-market'), '天南↔正道'); assert.ok(portalPair('w-renjie-zhengdao/mulan-frontline-camp', 'w-renjie-mulan/mulan-border-fort'), '正道↔慕蘭');
  // 新村存在（溪國邊城／越國古道）與垂直層（鎮魔塔 down）
  for (const id of ['w-renjie-jingzhou/xi-country-gate', 'w-renjie-jingzhou/yue-country-old-road', 'w-renjie-jingzhou/yue-country-herb-field', 'w-renjie-mulan/tutu-prairie-camp', 'w-renjie-dajin/dajin-imperial-palace']) {
    assert.ok(w.room(id), `人界房 ${id}`);
  }
  assert.ok(w.room('w-renjie-kunwu/kunwu-zhenmo-tower-1').exits.down, '鎮魔塔垂直 down');
});

test('v122/v130 仙界十六大板塊 373 房：中土為心・黑風海域獨立・五異界秘境掛載，規模大於靈界 315 與人界 246', () => {
  assert.equal(XIANJIE_ZONE_IDS.length, 16);
  assert.equal(XIANJIE_ROOM_COUNT, 373);
  assert.equal(XIANJIE_ZONE_DEFS.length, 16);
  assert.deepEqual(XIANJIE_REGIONS.map((r) => r.zone), [
    'w-xianjie-zhongtu', 'w-xianjie-beihan', 'w-xianjie-heifeng', 'w-xianjie-minghan', 'w-xianjie-heishan', 'w-xianjie-jinyuan',
    'w-xianjie-taisui', 'w-xianjie-manhuang', 'w-xianjie-heitu', 'w-xianjie-linghuan', 'w-xianjie-moyu', 'w-xianjie-jilin',
    'w-xianjie-huijie', 'w-xianjie-lunhui', 'w-xianjie-beiming', 'w-xianjie-tianting',
  ]);
  assert.deepEqual(XIANJIE_REGIONS.map((r) => r.rooms), [34, 36, 22, 24, 24, 26, 20, 28, 22, 18, 23, 20, 26, 16, 16, 18]);
  assert.deepEqual(XIANJIE_REGIONS.map((r) => r.coords), [
    [0, 0, 0], [0, 3, 0], [-1, 2, 0], [0, 3, -2], [-2, 2, 0], [2, 2, 0],
    [3, 2, -1], [-2, -2, 0], [3, 0, 0], [-3, 0, 0], [-4, -3, -1], [-4, -4, -2],
    [-4, 3, -1], [0, -3, -1], [4, -1, 0], [0, 0, 3],
  ]);
  assert.equal(XIANJIE_ROOM_COUNT, 373);
  assert.ok(373 > 315 && 373 > 246, '仙界疆域大於靈界與人界');
  assert.equal(LINGJIE_ROOM_COUNT, 315);

  const w = pureWorld();
  const res = installXianjieWorld(w);
  assert.equal(res.zones, 16);
  assert.equal(res.rooms, 373);
  assert.equal(w.xianjieRoomCount, 373);
  assert.equal(w.rooms.size, w.lingjieRoomCount + 246 + w.xianjieRoomCount, 'v124 開機即掛載三界');
  assert.deepEqual(w.validate(), []);
  for (const r of XIANJIE_REGIONS) {
    const z = w.zones.get(r.zone);
    assert.ok(z, `zone ${r.zone}`);
    assert.equal(z.rooms.length, r.rooms, `${r.name} 房數`);
    for (const room of z.rooms) assert.ok(Number.isFinite(room.x) && Number.isFinite(room.y) && Number.isFinite(room.z), `${room.id} 座標`);
  }
  // 十五大板塊經傳送陣全通
  const start = 'w-xianjie-zhongtu/zhongtu-teleport-city';
  const q = [start]; const seen = new Set(q);
  while (q.length) {
    const cur = w.room(q.shift());
    for (const to of [...Object.values(cur.exits), ...cur.portals.map((p) => p.to)]) if (!seen.has(to)) { seen.add(to); q.push(to); }
  }
  assert.equal(seen.size, 373, '仙界十六大板塊全圖連通');
  // 新板塊與遷移房
  for (const id of [
    'w-xianjie-minghan/minghan-xianfu-gate', 'w-xianjie-heishan/jukun-city', 'w-xianjie-heishan/shuiyan-palace-spring-pool',
    'w-xianjie-taisui/taisui-outer-square', 'w-xianjie-jilin/jilin-gate', 'w-xianjie-beiming/beiming-backflow-altar',
    'w-xianjie-beiming/beiming-lingjie-node', 'w-xianjie-beiming/beiming-renjie-node',
  ]) assert.ok(w.room(id), `仙界新房 ${id}`);
  assert.equal(w.room('w-xianjie-beihan/taisui-stele-forest'), null, '太歲舊碑林房已遷出北寒');
  // 太歲仙府六房與 7 位 NPC 已入新板塊
  assert.equal(STORY_ROOM_DEFS['w-xianjie-taisui'].length, 6);
  assert.equal(STORY_ROOM_DEFS['w-xianjie-beihan'], undefined);
  for (const key of ['zhaogu-zhenren', 'yingu', 'guimu', 'yinxu', 'qulin', 'leiyuce', 'liqima']) {
    assert.ok(STORY_NPCS['w-xianjie-taisui'].some(([id]) => id === `w-xianjie-taisui/${key}`), `太歲 NPC ${key}`);
    assert.ok(w.protos.has(`w-xianjie-taisui/${key}`), `太歲 NPC 原型 ${key}`);
  }
  assert.equal(w.protos.get('w-xianjie-taisui/liqima').name, '利奇馬');
  assert.equal(w.room('w-xianjie-taisui/taisui-core-vault').z, -5, '太歲寶庫位於地下第 5 層');
  assert.equal(w.room('w-xianjie-beiming/beiming-void-port').portals.some((p) => p.to.startsWith('w-xianjie-heitu/')), true, '北冥虛空可回溯靈寰黑土');
});

test('v122 world-map：三界座標拓撲檢核通過（無孤立房、出口／傳送陣對稱、最長單軸走廊 ≤5、座標不重複）', () => {
  const w = pureWorld();
  installXianjieWorld(w);
  installRenjieWorld(w);
  const WM = w.d.worldmap;
  assert.ok(WM, 'worldmap daemon 已註冊');
  const audit = WM.audit('all');
  const unreachable = audit.errors.filter((e) => e.startsWith('不可達：'));
  const otherErrors = audit.errors.filter((e) => !e.startsWith('不可達：'));
  assert.deepEqual(otherErrors, [], `不可達以外的星圖檢核錯誤：${otherErrors.slice(0, 5).join('；')}`);
  assert.equal(audit.ok, unreachable.length === 0, 'audit.ok 只在無不可達房時為 true');
  assert.equal(audit.realms.lingjie.reachable, 315, '靈界 315 房自 border-town 全員可達');
  assert.equal(audit.realms.xianjie.reachable, 373, '仙界 373 房自 luopo-valley 全員可達');
  assert.equal(audit.realms.lingjie.overlaps, 0, '靈界 14 板塊跨區座標 0 重疊');
  assert.equal(audit.realms.xianjie.overlaps, 0, '仙界 16 板塊跨區座標 0 重疊');
  assert.equal(audit.realms.renjie.reachable, 246, `人界可達 ${audit.realms.renjie.reachable}/246`);
  assert.equal(audit.realms.renjie.start, 'w-renjie-jingzhou/qixuan-outer-court');
  assert.equal(audit.realms.renjie.rooms, 246);
  assert.equal(audit.realms.renjie.zones, 13);
  assert.equal(audit.realms.lingjie.rooms, 315);
  assert.equal(audit.realms.lingjie.zones, 14);
  assert.equal(audit.realms.xianjie.rooms, 373);
  assert.equal(audit.realms.xianjie.zones, 16);
  assert.equal(audit.rooms, w.rooms.size);
  assert.equal(audit.zones, w.zones.size);
  assert.ok(audit.portals >= 56, `三界傳送陣 ${audit.portals} 座`);
  assert.ok(audit.maxCorridor <= 5, `最長單軸走廊 ${audit.maxCorridor} ≤ 5`);
  const renAudit = WM.audit('renjie');
  assert.deepEqual(renAudit.errors.filter((e) => !e.startsWith('不可達：')), [], '人界除跨區可達性外無其他座標錯誤');
  assert.equal(renAudit.realms.renjie.reachable, audit.realms.renjie.reachable);
  assert.equal(WM.audit('xianjie').ok, true);
  assert.equal(WM.audit('靈界').ok, false, '未知位面回報錯誤');
  assert.equal(WM.realmOfZone('w-renjie-jingzhou'), 'renjie');
  assert.equal(WM.realmOfZone('w-lingjie-mortal'), 'lingjie');
  assert.equal(WM.realmOfZone('w-xianjie-taisui'), 'xianjie');
  // 人工破壞：孤立房／不對稱出口／單軸走廊 6 房 都會被檢核抓到
  const w2 = pureWorld();
  installXianjieWorld(w2);
  const a = w2.room('w-xianjie-taisui/taisui-outer-square');
  const b = w2.room('w-xianjie-taisui/taisui-bronze-street');
  b.exits.west = 'w-xianjie-taisui/nowhere';
  assert.ok(w2.d.worldmap.audit('xianjie').errors.some((e) => /不存在房間/.test(e)), '抓到出口指向不存在房');
  b.exits.west = a.id;
  a.exits.east = undefined;
  assert.ok(w2.d.worldmap.audit('xianjie').errors.some((e) => /不對稱/.test(e)), '抓到出口不對稱');
  a.exits.east = b.id;
  // 單軸走廊 6 房：把 6 間房改成只留東西向直鏈
  const chain = ['taisui-ancient-temple-1', 'taisui-ancient-temple-6', 'taisui-ancient-temple-12', 'taisui-ancient-temple-18', 'taisui-amaranth-spring', 'taisui-outer-market'];
  for (let i = 0; i < chain.length; i++) {
    const r = w2.room(`w-xianjie-taisui/${chain[i]}`);
    r.x = 100 + i; r.y = 100;
    r.exits = {};
    if (i > 0) r.exits.west = `w-xianjie-taisui/${chain[i - 1]}`;
    if (i < chain.length - 1) r.exits.east = `w-xianjie-taisui/${chain[i + 1]}`;
  }
  const audit2 = w2.d.worldmap.audit('xianjie');
  assert.ok(audit2.errors.some((e) => /單軸連續 (6|7) 房/.test(e)), '抓到單軸走廊超過 5 房');
  assert.ok(audit2.maxCorridor >= 6);
});

test('v122 指令：map atlas／renjie／lingjie／xianjie／zone／world／check、atlas、map 無參數仍為小地圖', async () => {
  const w = pureWorld();
  installXianjieWorld(w);
  installRenjieWorld(w);
  const c = await mk(w, 'vatlas', '星圖旅人');
  const p = c.player;
  // v127：界域規模倍數改由實際房數動態算出，測試同步實算（不硬寫 1.44／1.85／1.29）。
  const countRealm = (pre) => [...w.rooms.values()].filter((r) => String(r.zone || '').startsWith(pre)).length;
  const renN = countRealm('w-renjie-');
  const lingN = countRealm('w-lingjie-');
  const xianN = countRealm('w-xianjie-');
  const r2 = (a, b) => (Math.round((a / b) * 100) / 100).toFixed(2);

  let out = strip(await c.cmd('map atlas'));
  assert.match(out, /凡人修仙・三界星圖/);
  assert.match(out, /人界篇（下界）｜13 大板塊／246 房/);
  assert.match(out, /靈界篇（中界）｜14 大板塊／315 房/);
  assert.match(out, /仙界篇（至高大界）｜16 大板塊／373 房/);
  assert.match(out, /天南・越國與溪國（L1–L120，26 房｜中心 \(-9,-17,0\)）/);
  assert.match(out, /太歲府與十八層古廟（L2950–L3450，20 房｜中心 \(3,2,-1\)）/);
  assert.match(out, /天庭三十六重天（L4130–L4599，18 房｜中心 \(0,0,3\)）/);
  assert.match(out, /黑風海域・群島暗市（L2100–L2700，22 房｜中心 \(-1,2,0\)）/);

  out = strip(await c.cmd('map renjie'));
  assert.match(out, /三界星圖・人界篇（下界）/);
  assert.match(out, /13 大板塊／246 房｜基礎凡人界（1\.0×）/);
  assert.match(out, /亂星海・外星海（L459–L920，16 房／實際 16 房）｜中心 \(25,-14,0\)/);

  out = strip(await c.cmd('map xianjie'));
  assert.match(out, /三界星圖・仙界篇（至高大界）/);
  assert.ok(out.includes(`16 大板塊／373 房｜真仙至高大界（${r2(xianN, renN)}× 人界・${r2(xianN, lingN)}× 靈界）`), `仙界比例字串動態算出：${out.split('\n').find((l) => l.includes('真仙至高大界')) || ''}`);
  assert.match(out, /黑山仙域（L2345–L3000，24 房／實際 24 房）｜中心 \(-2,2,0\)/);
  assert.match(out, /北冥與無盡虛空星海（L2027–L4599，16 房／實際 16 房）｜中心 \(4,-1,0\)/);

  out = strip(await c.cmd('map lingjie'));
  assert.match(out, /三界星圖・靈界篇（中界）/);
  assert.match(out, /14 大板塊／315 房｜廣袤百族靈界/);
  assert.ok(out.includes(`廣袤百族靈界（${r2(lingN, renN)}× 人界）`), `靈界比例字串動態算出：${out.split('\n').find((l) => l.includes('廣袤百族靈界')) || ''}`);

  // 仙界開局（L2027 落魄山谷）→ map zone 板塊座標圖
  LwSet(w, p, 2027);
  goto(w, p, 'w-xianjie-linghuan/luopo-valley');
  out = strip(await c.cmd('map zone'));
  assert.match(out, /靈寰界與飛昇殘域・板塊座標圖/);
  assert.match(out, /Z=0（當前層）/);
  assert.match(out, /★落魄/);
  assert.match(out, /當前：落魄山谷（x=-8, y=4, z=0）/);
  assert.match(out, /北→浮山城・西街/);

  // 太歲府垂直層：▲／▼ 指標與 z 標記
  goto(w, p, 'w-xianjie-taisui/wankui-corridor');
  out = strip(await c.cmd('map zone'));
  assert.match(out, /Z=-1（當前層） ▼地下/);
  assert.match(out, /當前：太歲仙府・萬傀長廊（x=46, y=16, z=-1）/);
  assert.match(out, /上→太歲仙府・太歲青銅巨門/);

  out = strip(await c.cmd('map world'));
  assert.match(out, /三界星圖・仙界篇（至高大界）/);

  out = strip(await c.cmd('map check'));
  assert.match(out, /【三界星圖座標檢核】(?:通過|未通過)/);
  assert.match(out, /人界篇 246 房／13 板塊（可達 \d+）/);
  assert.match(out, /靈界篇 315 房／14 板塊/);
  assert.match(out, /仙界篇 373 房／16 板塊/);
  assert.match(out, /共 \d+ 房/);
  assert.match(out, /最長單軸走廊 5 房/);

  out = strip(await c.cmd('atlas'));
  assert.match(out, /凡人修仙・三界星圖/);
  out = strip(await c.cmd('atlas check'));
  assert.match(out, /【三界星圖座標檢核】(?:通過|未通過)/);
  out = strip(await c.cmd('map nope'));
  assert.match(out, /三界星圖指令：map atlas/);

  // 無參數 map 仍為附近小地圖（BFS 半徑 2）
  goto(w, p, 'w-xianjie-linghuan/luopo-valley');
  out = strip(await c.cmd('map'));
  assert.match(out, /靈寰界與飛昇殘域・附近地圖/);
  assert.match(out, /落魄山谷/);
  assert.doesNotMatch(out, /三界星圖/);

  // 人界新手 origin=1：map zone 顯示 2D 羅盤座標
  const c2 = await mk(w, 'vatlasren', '人界旅人', '1');
  const p2 = c2.player;
  assert.match(strip(await c2.cmd('map zone')), /天南・越國與溪國・板塊座標圖/);
  assert.match(strip(await c2.cmd('map atlas')), /凡人修仙・三界星圖/);
  assert.ok(p2.room().zone.startsWith('w-renjie-'));
});

test('v122 登入畫面與 session：三界星圖文案、三界卡片（人界／靈界／仙界）、續行仙途橫幅、reset 保留帳號重選三界', async () => {
  const html = await fs.readFile(new URL('../web/fanren.html', import.meta.url), 'utf8');
  assert.match(html, /凡人修仙・三界星圖/);
  assert.match(html, /上〈仙界〉16 板塊 373 房/);
  assert.match(html, /中〈靈界〉14 板塊 315 房/);
  assert.match(html, /下〈人界〉13 板塊 246 房 2D 羅盤/);
  assert.match(html, /id="save-continue-banner"/);
  assert.match(html, /續行仙途/);
  assert.match(html, /id="reset-dialog"/);
  for (const origin of ['renjie', 'ascended', 'xian']) assert.match(html, new RegExp(`data-reset-origin="${origin}"`));
  for (const val of ['renjie', 'local', 'ascended', 'xian', 'import']) assert.match(html, new RegExp(`<option value="${val}"`));

  // 開局流程可選三界（1 人界 L1／2 靈界飛昇 L987／3 靈界本土 L1／4 仙界 L2027）
  const w = pureWorld();
  const c = makeClient(w);
  for (const line of ['pureone', 'y', 'abcde', 'abcde', '星圖修士', '1', '20 20 20 20']) await c.cmd(line);
  const menu = await c.cmd('y');
  assert.match(menu, /凡人修仙・三界星圖/);
  assert.match(menu, /三界開局（人界／靈界／仙界）/);
  assert.match(menu, /仙界 16 板塊 373 房/);
  assert.match(menu, /人界 13 板塊 246 房 2D 羅盤/);
  assert.match(menu, /靈界 14 板塊 315 房/);
  assert.match(menu, /請輸入 1–4/);
  assert.match(await c.cmd('4 wind'), /仙界篇開局完成|L2027/);
  assert.equal(c.player.origin, 'fanren-xianjie');
  assert.equal(c.player.level, 2027);
  assert.equal(c.player.room().id, 'w-xianjie-linghuan/luopo-valley');

  // 仙界狀態文案：十五大板塊 336 房
  installXianjieWorld(w);
  const out = strip(await c.cmd('lingjie xianjie'));
  assert.match(out, /仙界十六大板塊 373 房/);
  assert.match(out, /十六大仙界板塊（373 房/);
  assert.match(out, /Zone 7・太歲府與十八層古廟（L2950–L3450，20 房）/);
  assert.match(out, /Zone 15・北冥與無盡虛空星海（L2027–L4599，16 房）/);
  assert.match(out, /Zone 3・黑風海域・群島暗市（L2100–L2700，22 房）/);
});

function LwSet(w, p, lv) {
  w.d.leveling.setLevel(p, lv);
  w.d.lingjie.syncXianjie?.(p);
}

