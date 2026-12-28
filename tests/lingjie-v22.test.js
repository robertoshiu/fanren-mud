import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { makeWorld, newChar, goto } from './helpers.js';
import {
  LINGJIE_GEOGRAPHY, LINGJIE_PORTAL_HUBS, LINGJIE_PORTAL_LINKS, LINGJIE_FLOOR_NAMES, directionBetween,
} from '../core/content/lingjie-v22-geo.js';
import { LINGJIE_BLOCKS } from '../core/content/lingjie-sects.js';
import { LINGJIE_ROOM_COUNT } from '../core/content/lingjie-world.js';

const strip = (t) => String(t).replace(/\{[A-Z]+\}/g, '');
const pure = (seed = 42) => makeWorld({ pureLingjie: true, seed });
const localChar = (w, id, name = '測試修士') => newChar(w, id, name, '20 20 20 20', '3');

test('v1.27/v130 地理：14 板塊 315 房顯式 (x,y,z)、板塊中心座標、地淵七層垂直與全數互逆方向', () => {
assert.ok(LINGJIE_ROOM_COUNT >= 315);
  const w = pure();
assert.equal(w.rooms.size, 1372, '三界預載');
const quotas = { 'w-lingjie-mortal': 16, 'w-lingjie-tianyuan': 24, 'w-lingjie-feiling': 22, 'w-lingjie-fengyuan-clans': 22, 'w-lingjie-diyuan': 22, 'w-lingjie-leiming': 24, 'w-lingjie-xuetian': 29, 'w-lingjie-lingzu': 24, 'w-lingjie-wilds': 29, 'w-lingjie-guanghan': 18, 'w-lingjie-minghe': 19, 'w-lingjie-mojie': 28, 'w-lingjie-tianling': 18, 'w-lingjie-dajin-sects': 20 };
  for (const [zoneId, layout] of Object.entries(LINGJIE_GEOGRAPHY)) {
    const z = w.zones.get(zoneId);
    assert.ok(z.rooms.length >= quotas[zoneId], `${zoneId} 房數`);
    assert.ok(Object.keys(layout.coords).every((k) => z.rooms.some((r) => r.id.split("/")[1] === k)), `${zoneId} 基礎座標齊全`);
    const keys = new Set();
    for (const r of z.rooms) {
      assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.z), `${r.id} 座標有限`);
      const k = `${r.x},${r.y},${r.z}`; assert.equal(keys.has(k), false, `${zoneId} 座標不重疊 ${k}`); keys.add(k);
      assert.equal(r.zone, zoneId);
      for (const [dir, to] of Object.entries(r.exits)) {
        const t = w.room(to);
        if (r.borders?.has(dir)) { assert.ok(Object.values(t.exits).includes(r.id), `${r.id} ${dir} 步行邊界互逆`); continue; }
        assert.equal(t.zone, zoneId, `${r.id} 的普通出口 ${dir} 不出板塊（M-03 步行邊界除外）`);
        assert.ok(directionBetween([r.x, r.y, r.z], [t.x, t.y, t.z]), `${r.id} ${dir}→${t.id}`);
        assert.ok(Object.values(t.exits).includes(r.id), `${r.id} ${dir}→${t.id} 互逆`);
      }
    }
  }
  // A. 風元大陸：凡人外城與四宗分脈（30 房，含淵天閣與天淵城門）；聚靈塔維持九層互動建築。
  const M = 'w-lingjie-mortal/';
  for (const id of ['border-town', 'spirit-herb-fields', 'clan-root-hall', 'taiyi-sun-hall', 'xiaoji-ice-palace', 'dayan-puppet-hall', 'tianmo-altar', 'outer-teleport-square', 'yuantian-pavilion', 'tianyuan-city-gate']) assert.ok(w.room(M + id), `風元 ${id}`);
  assert.equal(w.room(M + 'spirit-gathering-tower').towerFloors, 9);
  assert.equal(w.room(M + 'spirit-gathering-tower').levels, 9);
  // B. 地淵深層：六層垂直分層（z=-1..-6）、層間 up/down 互逆。
  const L = 'w-lingjie-leiming/';
  const DY = 'w-lingjie-diyuan/';
  const diyuan = w.zones.get('w-lingjie-diyuan').rooms;
  assert.ok(diyuan.length >= 22);
  assert.ok([-7,-6,-5,-4,-3,-2,-1].every((z) => diyuan.some((r) => r.z === z)));
  const vertical = diyuan.filter((r) => r.exits.up || r.exits.down);
  assert.ok(vertical.length >= 7, '地淵七層以 up/down 相連');
  assert.equal(w.room(DY + 'diyuan-qingmu-hall').z, -3);
  assert.equal(w.room(DY + 'diyuan-yinjia-pool').z, -6);
  assert.equal(w.room(DY + 'diyuan-minghe-dark-mouth').z, -7);
  assert.equal(w.room(L + 'leiming-continent').z, 0);
  // C. 十四板塊中心座標符合 v1.30 表；廣寒 z=+1、魔界聖域 z=-1。
  const centers = Object.fromEntries(LINGJIE_BLOCKS.map((b) => [b.zone, b.center]));
  assert.deepEqual(centers['w-lingjie-mortal'], [-18, -18, 0]);
  assert.deepEqual(centers['w-lingjie-tianyuan'], [-6, -18, 0]);
  assert.deepEqual(centers['w-lingjie-guanghan'], [6, 18, 1]);
  assert.deepEqual(centers['w-lingjie-minghe'], [-6, 18, 0]);
  assert.deepEqual(centers['w-lingjie-feiling'], [-18, -6, 0]);
  assert.deepEqual(centers['w-lingjie-diyuan'], [6, 6, -4]);
  assert.deepEqual(centers['w-lingjie-mojie'], [18, 6, -1]);
  assert.deepEqual(centers['w-lingjie-tianling'], [6, -18, 0]);
  assert.deepEqual(centers['w-lingjie-dajin-sects'], [18, -18, 0]);
  assert.ok(w.zones.get('w-lingjie-guanghan').rooms.every((r) => r.z === 1));
  assert.ok(w.zones.get('w-lingjie-mojie').rooms.filter((r) => r.z === -1).length >= 28);
  // 每板塊普通 exits 各自連通；跨板塊僅 portals，portal 關係互逆且網路涵蓋 266 房。
  for (const z of w.zones.values()) {
    const q = [z.rooms[0].id], seen = new Set(q);
    while (q.length) {
      const cur = w.room(q.shift());
      for (const to of [...Object.values(cur.exits), ...(cur.portals || []).map((po) => po.to)]) {
        if (w.room(to)?.zone === z.id && !seen.has(to)) { seen.add(to); q.push(to); }
      }
    }
    assert.equal(seen.size, z.rooms.length, `${z.id} 板塊內全通`);
  }
  let portalCount = 0;
  for (const r of w.rooms.values()) { if (!r.zone.startsWith('w-lingjie-')) continue; for (const po of r.portals) {
    const target = w.room(po.to);
    assert.ok(target, `${r.id} portal target 存在`);
    assert.ok(target.portals.some((back) => back.to === r.id), `${r.id} ↔ ${target.id} 傳送陣互逆`);
    if (po.intraZone) {
      assert.equal(target.zone, r.zone, `${r.id} intraZone portal 須同板塊`);
    } else {
      portalCount++;
      assert.ok(target.zone !== r.zone, `${r.id} portal 跨域 target`);
    }
  } }
  assert.equal(portalCount, LINGJIE_PORTAL_LINKS.length);
  for (const [zoneId, rid] of Object.entries(LINGJIE_PORTAL_HUBS)) assert.ok(w.room(`${zoneId}/${rid}`)?.portals.length > 0, `傳送樞紐 ${zoneId}/${rid}`);
  assert.ok(w.room('w-lingjie-tianyuan/tianyuan-teleport-hall').portals.length >= 12);
  // 以明確的目前房間同時遍歷 exits 與 portals。
  const q2 = ['w-lingjie-mortal/border-town'], seen2 = new Set(q2);
  while (q2.length) {
    const cur = w.room(q2.shift());
    for (const to of [...Object.values(cur.exits), ...cur.portals.map((p) => p.to)]) if (!seen2.has(to)) { seen2.add(to); q2.push(to); }
  }
assert.equal(seen2.size, 459, '透過傳送陣全靈界可達');
});

test('v2.3 小地圖資料：依當前板塊 explicit 座標、地淵層名、傳送陣清單與十四板塊總覽', () => {
  const w = pure();
  const d = w.d.ui.zoneMap('w-lingjie-mortal');
  assert.equal(d.layout, 'explicit-2d'); assert.equal(d.zone, 'w-lingjie-mortal'); assert.equal(d.rooms.length, 16);
  assert.match(d.block, /風元大陸/);
  const town = d.rooms.find((r) => r.id.endsWith('/border-town')); assert.ok(Number.isFinite(town.x) && Number.isFinite(town.y));
  const sect = d.rooms.find((r) => r.id.endsWith('/clan-root-hall')); assert.ok(Number.isFinite(sect.x) && Number.isFinite(sect.y));
  const square = d.rooms.find((r) => r.id.endsWith('/outer-teleport-square')); assert.ok(square.portals.some((po) => po.to === 'w-lingjie-tianyuan/tianyuan-south-gate'));
  const t = w.d.ui.zoneMap('w-lingjie-diyuan');
  assert.ok(t.rooms.length >= 22); assert.ok([-7,-6,-5,-4,-3,-2,-1].every((z) => t.rooms.some((r) => r.z === z))); assert.equal(t.floorNames['-1'], '地淵一層'); assert.equal(t.floorNames['-7'], '地淵七層');
  const hall = w.d.ui.zoneMap('w-lingjie-tianyuan').rooms.find((r) => r.id.endsWith('/tianyuan-teleport-hall')); assert.equal(hall.portals.length, 13);
  assert.ok(d.overview && d.overview.blocks.length === 14);
assert.ok(d.overview.rooms.length >= 315);
assert.ok(d.overview.blocks.reduce((n, b) => n + b.roomCount, 0) >= 315);
  for (const zone of Object.keys(LINGJIE_GEOGRAPHY)) {
    const z = w.d.ui.zoneMap(zone);
    assert.equal(z.rooms.length, w.zones.get(zone).rooms.length);
assert.equal(z.layout, 'explicit-2d'); assert.ok(z.overview.rooms.length >= 315);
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
