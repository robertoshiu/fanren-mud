// v148：洞府護衛與隨行互斥、模擬玩家與劇情角色闖洞、闖關失敗留下所有掉落物。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar } from './helpers.js';
import { strip } from '../core/text.js';

const PURE = { pureLingjie: true, seed: 148 };

// 建一座人界洞府的洞主；洞府只開在人界野外。
async function owner(w, id, level = 1500) {
  const c = await newChar(w, id, '洞主');
  const p = c.player;
  p.level = level;
  p.gold = 1e6;
  const D = w.d.cave;
  w.d.move.teleport(p, [...w.rooms.values()].find((r) => r.zone.startsWith('w-renjie-') && D.canEstablishHere(p, r).ok));
  await c.cmd('cave open 甲洞');
  const cave = D.ensureData(p).list[0];
  const anchor = w.room(cave.anchorRoomId);
  const gate = w.room(anchor.caveExits[cave.attachDir]);
  return { c, p, D, cave, anchor, gate };
}

test('v148 傀儡與化身：守洞和隨行互斥，跨洞不可重複', async () => {
  const w = makeWorld(PURE);
  const { c, p, D, cave } = await owner(w, 'exclusive');
  await c.cmd('deploy recall all'); // 開局自帶的部署清空
  assert.match(strip(await c.cmd('cave guard puppet 銀罡傀儡')), /派駐/);
  assert.match(strip(await c.cmd('deploy 1 銀罡傀儡')), /擔任護衛/);
  assert.equal(p.fanren.slots[0], null);

  w.d.move.teleport(p, [...w.rooms.values()].find((r) => r.zone.startsWith('w-renjie-') && D.canEstablishHere(p, r).ok));
  await c.cmd('cave open 乙洞');
  assert.match(strip(await c.cmd('cave guard puppet 銀罡傀儡')), /不可重複派駐/);

  // 化身：派駐後原駐地不重生、本尊撤場，也不能部署或釋放
  const master = 'w-renjie-yueguo/rj-qingxu-master';
  p.fanren.avatars ||= {};
  p.fanren.avatars[master] = { protoId: master, name: w.protos.get(master).name, hp: 5000, maxHp: 5000, equip: {} };
  const name = w.protos.get(master).name;
  const alive = () => [...w.livings].filter((l) => l.protoId === master && l.env).length;
  assert.match(strip(await c.cmd(`cave guard avatar ${name}`)), /派駐/);
  for (const z of w.zones.values()) w.resetZone(z);
  assert.equal(alive(), 0);
  assert.match(strip(await c.cmd(`avatar deploy 2 ${name}`)), /擔任護衛/);
  assert.match(strip(await c.cmd(`avatar release ${name}`)), /正在洞府/);
  assert.ok(p.fanren.avatars[master]);
  assert.match(strip(await c.cmd(`cave unguard ${name}`)), /化身名冊/);
  assert.equal(alive(), 1, '撤回後本尊歸位');

  // 舊存檔同時隨行又守洞：登入時撤掉守衛
  p.fanren.slots[0] = { unit: 'yinguang-kuilei', id: 'yinguang-kuilei', name: '銀罡傀儡', hp: 1, maxHp: 1, equip: {} };
  D.onLogin(p);
  assert.equal(cave.guards.some((g) => g.kind === 'puppet'), false);
});

test('v148 道侶守洞：不可同時隨行、待命或放飛', async () => {
  const w = makeWorld(PURE);
  const { p } = await owner(w, 'partnerguard');
  const ps = w.d.partner.ensure(p);
  ps.learned = true;
  ps.roster['rj-nangong-wan'] = { id: 'rj-nangong-wan', name: '南宮婉', level: 860 };
  ps.bench = ['rj-nangong-wan'];
  assert.equal(w.d.cave.assignGuard(p, 'partner', '南宮婉').ok, true);
  assert.match(w.d.partner.setActive(p, '南宮婉'), /擔任護衛/);
  assert.match(w.d.partner.setBench(p, '南宮婉'), /擔任護衛/);
  assert.match(w.d.partner.releasePartner(p, '南宮婉').error, /擔任護衛/);
  assert.deepEqual([ps.active, ps.bench, Object.keys(ps.released)], [[], [], []]);
});

test('v148 模擬玩家闖洞：擋下時留下掉落物且只交一次；闖入時護衛迎戰', async () => {
  const w = makeWorld(PURE);
  const { p, D, cave, anchor, gate } = await owner(w, 'simraid');
  w.d.move.teleport(p, w.room('w-lingjie-tianyuan/feisheng-platform'));
  const sim = [...w.livings].find((l) => l.sim && l.env);
  assert.ok(sim);
  sim.level = 1400;
  sim.drops = [{ item: 'common/neili-pill', chance: 0.01 }];
  gate.detectLevel = 100;
  gate.wardPower = 1e9;
  w.d.move.moveLiving(sim, anchor, 'out', { silent: true });
  assert.equal(D.tryEnterCave(sim, anchor, gate), false);
  const taken = cave.storehouse.items.length;
  assert.ok(cave.storehouse.items.some((it) => it.id === 'common/neili-pill'), '掉落表的物品不論機率都留下');
  assert.equal(cave.stats.raidsRepelled, 1);
  assert.equal(Object.values(sim.equip).filter((it) => it && !sim.inv.includes(it)).length, 0, '交出的裝備不再穿在身上');
  D.tryEnterCave(sim, anchor, gate);
  assert.equal(cave.storehouse.items.length, taken, '同一人不會重複交');

  gate.wardPower = 0;
  gate.arrayPower = 0;
  const s = w.d.sim;
  s.rng.chance = () => true;
  assert.equal(s.tryCaveRaid(sim, anchor), true);
  assert.equal(sim.room(), gate);
  assert.ok(sim.isFighting(), '護衛主動迎戰');
  w.d.combat.stopAll(sim);
  s.act(sim);
  assert.equal(sim.room(), anchor, '脫戰後退回洞外');
});

test('v148 劇情角色闖洞：擋下留寶回常駐點；闖入後常駐點不重生，伏誅遺物入庫且不累及洞主師門', async () => {
  const w = makeWorld(PURE);
  const { p, D, cave, anchor, gate } = await owner(w, 'canonraid');
  w.d.move.teleport(p, w.room('w-lingjie-tianyuan/feisheng-platform'));
  const st = D.canonStates.get('renjie-hulaoguai');
  const target = { anchor, gate, dir: cave.attachDir };
  const live = () => [...w.livings].filter((l) => l.protoId === st.def.ownerProto && l.env && !l.isCompanion);
  gate.detectLevel = 1;
  gate.wardPower = 1e9;
  assert.deepEqual(D.attemptCanonRaid(st, live()[0], target), { attempted: true, breached: false });
  assert.ok(cave.storehouse.items.length >= 1 && cave.storehouse.gold > 0);

  gate.wardPower = 0;
  gate.arrayPower = 0;
  const raider = live()[0];
  raider.forfeited = false;
  raider._caveBreached = {};
  assert.equal(D.attemptCanonRaid(st, raider, target).breached, true);
  assert.equal(raider.room(), gate);
  assert.ok(raider.isFighting());
  assert.equal(D.isCanonInCave(st.def.ownerProto), true);
  const before = cave.storehouse.items.length;
  w.d.combat.die(raider, gate.livings().find((l) => l.caveGuardOwner === p.id));
  assert.ok(cave.storehouse.items.length > before);
  for (const z of w.zones.values()) w.resetZone(z);
  assert.equal(live().length, 0, '闖洞期間不重生');
  D.rotateCanonPresence({ forceInCave: false });
  for (const z of w.zones.values()) w.resetZone(z);
  assert.equal(live().length, 1);

  // 整輪排程：唯一本尊永遠最多一位
  for (let i = 0; i < 30; i++) {
    D.rotateCanonPresence({ forceRaid: i % 2 === 0 });
    for (const s of D.canonStates.values()) {
      if (s.unique) assert.ok([...w.livings].filter((l) => l.protoId === s.def.ownerProto && l.env && !l.isCompanion).length <= 1, s.def.ownerName);
    }
  }
});

test('v148 闖專屬洞府失敗的遺寶併入藏寶陣，開寶時一起拿走', async () => {
  const w = makeWorld(PURE);
  const D = w.d.cave;
  const { c, p } = await owner(w, 'raiderloot', 4000);
  const st = D.canonStates.get('renjie-hulaoguai');
  st.raiderLoot = { items: [{ id: 'common/neili-pill', name: '回氣丹' }], gold: 77 };
  w.d.move.teleport(p, w.room(st.innerId));
  for (const l of [...w.room(st.innerId).livings()]) if (l !== p && !l.isCompanion) w.removeLiving(l);
  w.removeLiving(st.guardNpc);
  const loot = D.lootCanonCave(p);
  assert.equal(loot.ok, true, loot.msg);
  assert.ok(loot.items.some((n) => n.includes('闖洞遺寶')));
  assert.equal(loot.gold, st.def.rewards.gold + 77);
  assert.equal(st.raiderLoot, null);
  assert.ok(c);
});
