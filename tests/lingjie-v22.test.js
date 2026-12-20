import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { makeWorld, newChar, goto } from './helpers.js';
import {
  LINGJIE_GEOGRAPHY, LINGJIE_PORTAL_HUBS, LINGJIE_PORTAL_LINKS, LINGJIE_FLOOR_NAMES, directionBetween,
} from '../core/content/lingjie-v22-geo.js';
import { LINGJIE_ROOM_COUNT } from '../core/content/lingjie-world.js';

const strip = (t) => String(t).replace(/\{[A-Z]+\}/g, '');
const pure = (seed = 42) => makeWorld({ pureLingjie: true, seed });
const localChar = (w, id, name = '測試修士') => newChar(w, id, name, '20 20 20 20', '3');

test('v2.2 地理：8 板塊 168 房顯式 (x,y,z)、原作方位框、四宗放射、地淵垂直與全數互逆方向', () => {
  assert.equal(LINGJIE_ROOM_COUNT, 193);
  const w = pure();
  assert.equal(w.rooms.size, 193);
  const quotas = { 'w-lingjie-mortal': 28, 'w-lingjie-tianyuan': 32, 'w-lingjie-fengyuan-clans': 23, 'w-lingjie-leiming': 24, 'w-lingjie-xuetian': 25, 'w-lingjie-lingzu': 16, 'w-lingjie-wilds': 24, 'w-lingjie-mojie': 21 };
  const boxes = {
    'w-lingjie-mortal': [-4, 4, 2, 9], 'w-lingjie-tianyuan': [-6, 6, -4, 1], 'w-lingjie-fengyuan-clans': [3, 9, -7, -1], 'w-lingjie-leiming': [14, 20, -4, 3],
    'w-lingjie-xuetian': [-16, -9, 6, 13], 'w-lingjie-lingzu': [10, 15, -11, -6], 'w-lingjie-wilds': [6, 13, -18, -12], 'w-lingjie-mojie': [-4, 4, -24, -17],
  };
  for (const [zoneId, layout] of Object.entries(LINGJIE_GEOGRAPHY)) {
    const z = w.zones.get(zoneId);
    assert.equal(z.rooms.length, quotas[zoneId], `${zoneId} 房數`);
    assert.deepEqual(Object.keys(layout.coords).sort(), z.rooms.map((r) => r.id.split('/')[1]).sort(), `${zoneId} 每房都有顯式座標`);
    const [xlo, xhi, ylo, yhi] = boxes[zoneId];
    const keys = new Set();
    for (const r of z.rooms) {
      assert.ok(r.x >= xlo && r.x <= xhi, `${r.id} x=${r.x} 在板塊框 ${xlo}..${xhi}`);
      assert.ok(r.y >= ylo && r.y <= yhi, `${r.id} y=${r.y} 在板塊框 ${ylo}..${yhi}`);
      const k = `${r.x},${r.y},${r.z}`; assert.equal(keys.has(k), false, `${zoneId} 座標不重疊 ${k}`); keys.add(k);
      assert.equal(z.rooms.every((other) => r === other || other.zone === zoneId), true);
      for (const [dir, to] of Object.entries(r.exits)) {
        const t = w.room(to);
        assert.equal(t.zone, zoneId, `${r.id} 的普通出口 ${dir} 不出板塊`);
        assert.equal(directionBetween([r.x, r.y, r.z], [t.x, t.y, t.z]), dir, `${r.id} ${dir}→${t.id} 方向與座標一致`);
        assert.ok(Object.values(t.exits).includes(r.id), `${r.id} ${dir}→${t.id} 互逆`);
      }
    }
  }

  // A. 凡人區域：精確還原規格的中心十字、四宗山嶺與外城縱深。
  const M = 'w-lingjie-mortal/';
  const mp = (id) => { const r = w.room(M + id); return [r.x, r.y, r.z]; };
  for (const [id, x, y] of [
    ['border-town', 0, 6], ['border-inn', -1, 6], ['spirit-spring-creek', 0, 7], ['spirit-herb-fields', 1, 6], ['clan-root-hall', 0, 5],
    ['village-bamboo-grove', -1, 7], ['mortal-militia-yard', 1, 7], ['taiyi-outer-gate', 2, 5], ['taiyi-sun-hall', 3, 5],
    ['xiaoji-frost-path', -2, 4], ['xiaoji-ice-palace', -3, 4], ['dayan-bamboo-ridge', -2, 6], ['dayan-puppet-hall', -3, 6],
    ['tianmo-ash-valley', -2, 7], ['tianmo-altar', -3, 8], ['outer-rogue-market', 0, 4], ['rogue-teahouse', 1, 4],
    ['tianyuan-outer-yard', 0, 3], ['outer-dormitory', -1, 3], ['body-tempering-spring', 1, 3], ['outer-teleport-square', 0, 2],
    ['qingxi-herb-valley', 2, 4], ['qingxi-deep-gorge', 3, 4], ['spirit-beast-woods', 2, 3], ['spirit-beast-deep', 3, 3],
    ['low-spirit-mine', -2, 3], ['low-spirit-mine-deep', -3, 3], ['spirit-gathering-tower', -1, 2],
  ]) assert.deepEqual(mp(id), [x, y, 0], `mortal ${id}`);
  const town = w.room(M + 'clan-root-hall');
  assert.ok(town.exits.south.includes('border-town'));
  assert.ok(w.room(M + 'spirit-spring-creek').exits.north.includes('border-town'));
  assert.ok(w.room(M + 'border-town').exits.west.includes('border-inn'));
  assert.ok(w.room(M + 'border-town').exits.east.includes('spirit-herb-fields'));
  assert.equal(w.room(M + 'spirit-gathering-tower').towerFloors, 9);
  assert.equal(w.room(M + 'spirit-gathering-tower').levels, 9);

  // B. 天淵：實際座標非單線；東海聖島、西境天靈、人族核心與地下負 z。
  const T = 'w-lingjie-tianyuan/';
  const tp = (id) => { const r = w.room(T + id); return [r.x, r.y, r.z]; };
  for (const [id, x, y] of [
    ['tianyuan-south-gate', 0, 1], ['tianyuan-outer-market', 0, 0], ['tianyuan-elder-hall', 0, -1], ['qingming-hall', 1, 0], ['qingming-barracks', 1, -1],
    ['baizao-pavilion', -1, 0], ['baizao-forge', -1, -1], ['tianyuan-zuixian-inn', 1, 1], ['tianyuan-teleport-hall', 2, -1], ['feisheng-platform', 0, -2],
    ['shengdao-pier', 3, 0], ['shengdao-square', 4, 0], ['shengdao-hall', 5, 0], ['qingyuan-mountain-gate', 4, -1], ['qingyuan-palace', 4, -2],
    ['tianling-border', -2, 0], ['tianling-market', -3, 0], ['tianling-palace', -4, 0], ['wanyao-valley-outer', -3, 1], ['wanyao-valley', -4, 1],
    ['yaoxue-pool', -4, -1], ['ice-phoenix-peak', -4, -2], ['diyuan-gate', -1, 1],
  ]) assert.deepEqual(tp(id), [x, y, 0], `tianyuan ${id}`);
  for (const [id, z] of [['diyuan-gate', 0], ['diyuan-layer-1', -1], ['diyuan-layer-4', -2], ['diyuan-lair', -3], ['minghe-bank', -3], ['minghe-island', -3]]) assert.equal(w.room(T + id).z, z, `${id} z=${z}`);
  assert.equal(w.room(T + 'diyuan-gate').exits.down, T + 'diyuan-layer-1');
  assert.equal(w.room(T + 'diyuan-layer-1').exits.down, T + 'diyuan-layer-4');
  assert.equal(w.room(T + 'diyuan-layer-4').exits.down, T + 'diyuan-lair');
  assert.equal(w.room(T + 'diyuan-lair').exits.up, T + 'diyuan-layer-4');
  assert.ok(w.zones.get('w-lingjie-tianyuan').rooms.some((r) => r.id.endsWith('/ice-phoenix-peak') && r.x === -4));
  assert.ok(w.zones.get('w-lingjie-tianyuan').rooms.some((r) => r.id.endsWith('/shengdao-hall') && r.x === 5));
  assert.equal(LINGJIE_FLOOR_NAMES['w-lingjie-tianyuan']['-1'], '地淵・一至三層');

  // 原作宏觀方位：雷鳴在東、血天西南、靈族東北、蠻荒極北、魔界另域最北負 y。
  const center = (zone) => { const rs = w.zones.get(zone).rooms; return [rs.reduce((a, r) => a + r.x, 0) / rs.length, rs.reduce((a, r) => a + r.y, 0) / rs.length]; };
  const tCenter = center('w-lingjie-tianyuan');
  assert.ok(center('w-lingjie-leiming')[0] > tCenter[0] + 8, '雷鳴在風元以東');
  assert.ok(center('w-lingjie-xuetian')[0] < tCenter[0] && center('w-lingjie-xuetian')[1] > tCenter[1], '血天在西南');
  assert.ok(center('w-lingjie-lingzu')[0] > tCenter[0] && center('w-lingjie-lingzu')[1] < tCenter[1], '靈族在東北');
  assert.ok(center('w-lingjie-wilds')[1] < tCenter[1] - 8, '蠻荒在極北');
  assert.ok(center('w-lingjie-mojie')[1] < -20, '魔界獨立成域');

  // 每板塊普通 exits 各自連通；跨大陸僅 portals，portal 關係互逆且網路涵蓋 168 房。
  for (const z of w.zones.values()) {
    const q = [z.rooms[0].id], seen = new Set(q);
    while (q.length) for (const to of Object.values(w.room(q.shift()).exits)) if (!seen.has(to)) { seen.add(to); q.push(to); }
    assert.equal(seen.size, z.rooms.length, `${z.id} 板塊內全通`);
  }
  let portalCount = 0;
  for (const r of w.rooms.values()) for (const po of r.portals) {
    portalCount++;
    const target = w.room(po.to);
    assert.ok(target && target.zone !== r.zone, `${r.id} portal 跨域 target`);
    assert.ok(target.portals.some((back) => back.to === r.id), `${r.id} ↔ ${target.id} 傳送陣互逆`);
  }
  assert.equal(portalCount, LINGJIE_PORTAL_LINKS.length);
  for (const [zoneId, rid] of Object.entries(LINGJIE_PORTAL_HUBS)) assert.ok(w.room(`${zoneId}/${rid}`)?.portals.length > 0, `傳送樞紐 ${zoneId}/${rid}`);
  assert.ok(w.room('w-lingjie-tianyuan/tianyuan-teleport-hall').portals.length >= 7);
  // 以明確的目前房間同時遍歷 exits 與 portals。
  const q2 = ['w-lingjie-mortal/border-town'], seen2 = new Set(q2);
  while (q2.length) {
    const cur = w.room(q2.shift());
    for (const to of [...Object.values(cur.exits), ...cur.portals.map((p) => p.to)]) if (!seen2.has(to)) { seen2.add(to); q2.push(to); }
  }
  assert.equal(seen2.size, 193, '透過傳送陣全靈界可達');
});

test('v2.2 小地圖資料：依當前板塊 explicit 座標、地淵層名、傳送陣清單與八板塊總覽', () => {
  const w = pure();
  const d = w.d.ui.zoneMap('w-lingjie-mortal');
  assert.equal(d.layout, 'explicit-2d'); assert.equal(d.zone, 'w-lingjie-mortal'); assert.equal(d.rooms.length, 28);
  assert.match(d.block, /凡人|四宗/); assert.equal(d.levels, 'L1–L458');
  const town = d.rooms.find((r) => r.id.endsWith('/border-town')); assert.deepEqual([town.x, town.y, town.z], [0, 6, 0]);
  const sect = d.rooms.find((r) => r.id.endsWith('/tianmo-altar')); assert.deepEqual([sect.x, sect.y, sect.z], [-3, 8, 0]);
  const square = d.rooms.find((r) => r.id.endsWith('/outer-teleport-square')); assert.ok(square.portals.some((po) => po.to === 'w-lingjie-tianyuan/tianyuan-south-gate'));
  const t = w.d.ui.zoneMap('w-lingjie-tianyuan');
  assert.equal(t.rooms.length, 32); assert.ok(t.rooms.some((r) => r.z === -3)); assert.equal(t.floorNames['-1'], '地淵・一至三層'); assert.equal(t.floorNames['-3'], '地淵・六至七層與冥河');
  const hall = t.rooms.find((r) => r.id.endsWith('/tianyuan-teleport-hall')); assert.equal(hall.portals.length, 7); assert.ok(hall.portals.some((po) => po.name.includes('血天古傳送壇')));
  assert.ok(d.overview && d.overview.blocks.length === 8);
  assert.equal(d.overview.rooms.length, 193);
  assert.equal(d.overview.blocks.reduce((n, b) => n + b.roomCount, 0), 193);
  assert.equal(d.overview.blocks[0].bounds.x0, -3); assert.equal(d.overview.blocks.find((b) => b.id === 'w-lingjie-xuetian').bounds.x1, -9);
  for (const zone of Object.keys(LINGJIE_GEOGRAPHY)) {
    const z = w.d.ui.zoneMap(zone);
    assert.equal(z.rooms.length, w.zones.get(zone).rooms.length);
    assert.equal(z.layout, 'explicit-2d'); assert.equal(z.overview.rooms.length, 193);
  }
  // 舊世界 UI 仍走原 BFS，不因新 payload 改動。
  const legacy = makeWorld();
  const old = legacy.d.ui.zoneMap('village');
  assert.equal(old.layout, undefined); assert.ok(old.rooms.length > 0);
});

test('v2.2 reset：reset 清單不落地、超時取消、reset confirm 保留帳號憑證天賦並清乾淨全部進度', async () => {
  const w = pure(101);
  const c = await localChar(w, 'resettw', '輪迴真君');
  let p = c.player; const same = p;
  const p2c = await newChar(w, 'other', '旁觀道友', '25 15 15 25', '3');
  const before = { id: p.id, name: p.name, pw: p.pwHash, attrs: JSON.stringify(p.attrs), created: p.created, gender: p.gender, settings: p.settings };
  p.settings.screenreader = true; p.aliases = { zz: 'look' };
  // 累積各種進度／財物／班底／關係／統計／冷卻。
  w.d.fanren.setLevel(p, 400); p.realm = 3; p.exp = 123456; p.pot = 2345; p.gold = 98765; p.bank = 4321;
  p.kills = 77; p.deaths = 8; p.fame = 33; p.wanted = 2; p.tower = 4; p.contrib = 9; p.betrayals = 1; p.titles.push('舊日稱號');
  p.storage.push({ id: 'w-lingjie-mortal/lingmi-cake', n: 3 }); p.friends.push({ id: 'other', name: '旁觀道友' });
  p.quests.linesDone.push('w-lingjie-mortal-path'); p.quests.lines['x'] = { step: 2 }; p.quests.lines['w-lingjie-mortal-path'] = { step: 1 };
  p.fanren.lingjie.bloods.zhen = 1; p.fanren.bottle.liquid = 9; p.fanren.root = { id: 'wind' }; p.fanren.fabao.natal.temper = 5; p.fanren.body.tiLevel = 180;
  p.sparCd = 999; p.lastRecall = 99; p.cooldowns.hit = 10;
  w.d.fanren.grantItem(p, 'w-lingjie-mortal/low-demon-blood', 5);
  const initialInv = p.inv.length;
  // 不存在的確認／錯誤選項／取消／超時都不落地。
  c.clear(); let out = strip(await c.cmd('reset confirm local'));
  assert.match(out, /請先單獨輸入 reset/); assert.equal(p.level, 400);
  c.clear(); out = strip(await c.cmd('reset')); assert.match(out, /尚未執行/); assert.ok(out.includes('resettw') && out.includes('輪迴真君')); assert.match(out, /備份/); assert.match(out, /reset confirm local/);
  assert.equal(p.level, 400); assert.equal(p.inv.length, initialInv); assert.equal(p.room().id, 'w-lingjie-mortal/border-town');
  c.clear(); out = strip(await c.cmd('reset confirm nonsense')); assert.match(out, /不認識的重置選項/); assert.equal(p.level, 400);
  c.clear(); out = strip(await c.cmd('reset cancel')); assert.match(out, /已取消/); assert.equal(p.level, 400);
  await c.cmd('reset'); w.pulses += 241; c.clear(); out = strip(await c.cmd('reset confirm local')); assert.match(out, /60 秒|請先單獨/); assert.equal(p.level, 400);
  // 正式：沿用原出身 local。
  await c.cmd('reset'); w.pulses += 10; c.clear(); out = strip(await c.cmd('reset confirm'));
  assert.match(out, /角色已重置回初始起點/); assert.match(out, /靈界本土凡人/); assert.equal(c.player, same, '同一個 Player 物件原地還原，不重新註冊帳號');
  p = c.player;
  assert.equal(p.id, before.id); assert.equal(p.name, before.name); assert.equal(p.pwHash, before.pw); assert.equal(JSON.stringify(p.attrs), before.attrs); assert.equal(p.created, before.created); assert.equal(p.gender, before.gender); assert.equal(p.settings.screenreader, true); assert.deepEqual(p.aliases, { zz: 'look' });
  assert.equal(p.level, 1); assert.equal(p.realm, 0); assert.equal(p.exp, 0); assert.equal(p.pot, 0); assert.equal(p.gold, 300); assert.equal(p.bank, 0);
  assert.deepEqual(p.skills, { force: 1, sword: 1, dodge: 1, parry: 1, literate: 1 }); assert.deepEqual(p.titles, []); assert.deepEqual(p.sectList(), []); assert.equal(p.family, null);
  assert.deepEqual(p.fanren.body, { tiLevel: 1, faLevel: 1, temperCount: 0, temperPoints: 0, temperedFabao: 0, bigu: false, stance: 'dual' });
  assert.equal(p.fanren.root, null); assert.equal(p.fanren.bottle.liquid, 0); assert.equal(p.fanren.lingjie.origin, 'local'); assert.equal(p.fanren.lingjie.active, true); assert.deepEqual(p.fanren.lingjie.bloods, {}); assert.equal(p.fanren.fabao.natal.name, '青竹蜂雲劍'); assert.equal(p.fanren.fabao.natal.unlocked, false);
  assert.equal(p.kills, 0); assert.equal(p.deaths, 0); assert.equal(p.fame, 0); assert.equal(p.wanted, 0); assert.equal(p.tower, 0); assert.equal(p.contrib, 0); assert.equal(p.betrayals, 0);
  assert.equal(p.sparCd, undefined); assert.equal(p.lastRecall, undefined); assert.deepEqual(p.cooldowns, {}); assert.equal(p.storage.length, 0); assert.equal(p.friends.length, 0);
  assert.deepEqual(p.quests.linesDone, []); assert.deepEqual(p.quests.lines, {}); assert.deepEqual(p.sectList(), []);
  assert.equal(p.room().id, 'w-lingjie-mortal/border-town'); assert.equal(p.food, p.maxFood); assert.equal(p.water, p.maxWater); assert.equal(p.hp, p.maxHp); assert.equal(p.jing, p.maxJing); assert.equal(p.neili, p.maxNeili);
  assert.deepEqual(p.inv.map((it) => it.name), ['靈米餅', '靈米餅', '靈泉葫蘆', '粗布麻衣', '桃木劍', '辟穀丹', '凡階淬體藥散', '凡階淬體藥散', '低階妖血']);
  assert.equal(p.equip.weapon?.name, '桃木劍'); assert.equal(p.equip.body?.name, '粗布麻衣');
  // 同槽覆寫，第二個角色不受影響。
  const saved = await w.storage.loadPlayer('resettw');
  assert.equal(saved.id, 'resettw'); assert.equal(saved.name, before.name); assert.equal(saved.level, 1); assert.equal(saved.gold, 300); assert.equal(saved.location, 'w-lingjie-mortal/border-town'); assert.equal(saved.inventory.length, 9); assert.equal(saved.pwHash, before.pw);
  const saved2 = await w.storage.loadPlayer('other'); assert.equal(saved2.name, '旁觀道友'); assert.equal(p2c.player.name, '旁觀道友');
  assert.equal(w.players.get('resettw'), p, '世界玩家索引仍指向同一個 p'); assert.equal(p.session, c.session || p.session); assert.ok(p.session);
});

test('v2.2 reset：ascended 靈根重建、import 待匯入可用有效 HMAC 玉簡完成、戰鬥與昏迷禁止', async () => {
  const w = pure(202);
  const c = await localChar(w, 'resetup', '飛昇候選');
  let p = c.player; const original = { id: p.id, name: p.name, pw: p.pwHash, attrs: JSON.stringify(p.attrs) };
  // 先取得化神與劇情完成，再匯出一枚合法玉簡供稍後重新匯入。
  w.d.fanren.setLevel(p, 1000); p.quests.linesDone.push('w-fanren-jixiao'); p.fanren.root = { id: 'ice', name: '冰靈根', rate: 1.2, type: 'ice' };
  const jade = w.d.fanren.exportJade(p); assert.ok(jade && JSON.parse(jade).hmac.length === 64);
  // 戰鬥中與昏迷不可 reset；也不可 confirm。
  p.targets.push({ name: '假想敵' });
  c.clear(); let out = strip(await c.cmd('reset')); assert.match(out, /戰鬥中無法重置/); assert.equal(p.level, 1000); p.targets.length = 0;
  await c.cmd('reset'); p.unconscious = 1; c.clear(); out = strip(await c.cmd('reset confirm local')); assert.match(out, /昏迷/); assert.equal(p.level, 1000); p.unconscious = 0;
  // reset confirm ascended thunder
  await c.cmd('reset'); w.pulses += 12; c.clear(); out = strip(await c.cmd('reset confirm ascended thunder'));
  assert.match(out, /預設飛昇/); p = c.player;
  assert.equal(p.id, original.id); assert.equal(p.name, original.name); assert.equal(p.pwHash, original.pw); assert.equal(JSON.stringify(p.attrs), original.attrs);
  assert.equal(p.level, 987); assert.equal(p.realm, 5); assert.equal(p.fanren.root.id, 'thunder'); assert.equal(p.fanren.lingjie.origin, 'ascended'); assert.equal(p.fanren.lingjie.active, true);
  assert.deepEqual(p.fanren.body, { tiLevel: 1, faLevel: 987, temperCount: 0, temperPoints: 0, temperedFabao: 0, bigu: false, stance: 'dual' });
  assert.equal(p.gold, 8000); assert.equal(p.room().id, 'w-lingjie-tianyuan/feisheng-platform'); assert.equal(p.food, p.maxFood); assert.equal(p.water, p.maxWater); assert.equal(p.hp, p.maxHp);
  for (const n of ['化神過渡法袍', '化神過渡玉冠', '化神過渡雲靴', '化神過渡靈帶', '基礎本命飛劍', '銀罡傀儡靈心', '靈米餅', '靈泉葫蘆']) assert.ok(p.inv.some((it) => it.name === n), `ascended 補發 ${n}`);
  assert.equal(p.equip.weapon?.name, '基礎本命飛劍'); assert.equal(p.fanren.slots[0].name, '銀罡傀儡'); assert.equal(p.fanren.fabao.natal.name, '基礎本命飛劍'); assert.deepEqual(p.fanren.lingjie.bloods, {});
  // reset confirm import：保留帳號，清空為待匯入，重新貼有效玉簡成功。
  await c.cmd('reset'); c.clear(); out = strip(await c.cmd('reset confirm import')); assert.match(out, /待匯入/);
  p = c.player; assert.equal(p.id, original.id); assert.equal(p.name, original.name); assert.equal(p.pwHash, original.pw); assert.equal(JSON.stringify(p.attrs), original.attrs);
  assert.equal(p.level, 1); assert.equal(p.fanren.lingjie.active, false); assert.equal(p.fanren.lingjie.origin, 'import'); assert.equal(p.awaitingJadeReset, true); assert.equal(p.room().id, 'w-lingjie-tianyuan/feisheng-platform'); assert.equal(p.gold, 1000); assert.equal(p.inv.length, 0);
  c.clear(); out = strip(await c.cmd(`ascend import ${jade}`)); assert.match(out, /匯入成功|HMAC 簽章驗證通過/);
  p = c.player; assert.equal(p.id, original.id); assert.equal(p.name, original.name); assert.equal(p.fanren.lingjie.active, true); assert.equal(p.fanren.lingjie.origin, 'import'); assert.equal(p.level, 1000); assert.equal(p.fanren.root.id, 'ice'); assert.ok(p.gold >= 3000); assert.equal(p.awaitingJadeReset, false);
  const saved = await w.storage.loadPlayer('resetup'); assert.equal(saved.id, 'resetup'); assert.equal(saved.name, original.name); assert.equal(saved.level, 1000); assert.equal(saved.fanren.lingjie.origin, 'import'); assert.equal(saved.pwHash, original.pw);
});

test('v2.2 單機交付：dist/fanren-mud.html 含 2D 地圖、總覽切換、重置對話框與備份按鈕，仍為純靈界 LF 單檔', async () => {
  const page = (await fs.readFile(new URL('../dist/fanren-mud.html', import.meta.url), 'utf8')).replace(/\r\n/g, '\n');
  for (const marker of [
    'id="reset-account"', 'id="reset-dialog"', 'id="reset-origin"', 'id="reset-backup"', 'id="reset-confirm-check"', 'id="reset-confirm"',
    'id="map-overview"', '靈界總覽圖', 'explicit-2d', 'resetAccount', 'resetInfo', 'resetAccountInfo', 'LINGJIE_GEOGRAPHY', 'diyuan-layer-1',
  ]) assert.ok(page.includes(marker), `dist 含 v2.2 標記 ${marker}`);
  assert.ok(page.includes('LINGJIE_PORTAL_HUBS'));
  assert.match(page, /重置角色回起點/);
  assert.match(page, /將保留你的帳號與角色名稱，僅將等級、靈根、門派、裝備與任務回復初始起點/);
  assert.match(page, /先下載備份 JSON/);
  assert.equal(page.includes('FSS_LOCAL'), false); assert.equal(page.includes('fss-mud'), false);
  assert.equal(page.includes('\r\n'), false);
  // 客戶端重置只操作 FANREN_LOCAL（bundle 會把源碼的 FSS_LOCAL 替換成純靈界 API），沒有沿用舊命名空間。
  assert.ok(page.includes('#reset-account') && page.includes('#map-overview'));
});
