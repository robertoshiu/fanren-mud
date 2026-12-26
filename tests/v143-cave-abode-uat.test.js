// v143：定點野外大洞府（選址／上下掛接／隱匿出口／禁制大陣／護衛主動攻擊／倉庫收繳／存檔重建）、
// 三界 12 座原著人物／妖獸專屬洞府（10% 坐鎮、與常駐點互斥）、化身傀儡 5 槽隨機 3 出擊。

import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { strip } from '../core/text.js';
import { Npc, Player } from '../core/entity.js';
import { CANON_CAVES, CANON_CAVE_CHANCE, CANON_RAID_CHANCE, CAVE_TIERS, ANCIENT_RUIN_CAVES, isNonCharacterNpc } from '../core/daemons/cave-abode.js';
import { DEPLOY_ACTIVE_PER_ROUND } from '../core/daemons/combat.js';

const PURE = { pureLingjie: true, seed: 143 };

function wildRoom(w, p, prefix) {
  return [...w.rooms.values()].find((r) => r.zone.startsWith(prefix) && w.d.cave.canEstablishHere(p, r).ok
    && r.livings().every((l) => isNonCharacterNpc(l)));
}

async function player(w, id, name, level, gold = 1e6) {
  const c = await newChar(w, id, name, '20 20 20 20', '1');
  w.d.leveling.setLevel(c.player, level);
  c.player.gold = gold;
  c.player.hp = c.player.maxHp;
  return c;
}

test('v143 定點野外洞府：選址、上下掛接、等級隱匿出口、禁制大陣、護衛主動攻擊、倉庫收繳', async () => {
  const w = makeWorld(PURE);
  const oc = await player(w, 'caveowner', '韓立', 300);
  const owner = oc.player;

  // 選址：安全區不行、等級不足不行。
  goto(w, owner, [...w.rooms.values()].find((r) => r.has('safe') && r.zone.startsWith('w-renjie')).id);
  assert.equal(w.d.cave.establish(owner).ok, false);
  const wild = wildRoom(w, owner, 'w-renjie-');
  assert.ok(wild, '找得到人界野外洞府選址');
  const low = await player(w, 'cavelow', '練氣散修', 50);
  goto(w, low.player, wild.id);
  assert.match(w.d.cave.establish(low.player).msg, /L230/);
  // 人物常駐地不行（師父）。
  const masterRoom = [...w.rooms.values()].find((r) => r.zone.startsWith('w-renjie') && !r.has('safe') && (r.spawns || []).some((s) => w.protos.get(s.id)?.master));
  if (masterRoom) {
    goto(w, owner, masterRoom.id);
    assert.match(w.d.cave.canEstablishHere(owner, masterRoom).reason || '', /人物角色|安全區|上」「下/);
  }

  goto(w, owner, wild.id);
  const gold0 = owner.gold;
  const res = w.d.cave.establish(owner, '青元秘窟');
  assert.equal(res.ok, true, res.msg);
  assert.equal(owner.gold, gold0 - CAVE_TIERS[1].cost);
  assert.ok(res.dir === 'up' || res.dir === 'down');
  const back = res.dir === 'up' ? 'down' : 'up';
  const gate = w.room(res.gateId);
  assert.equal(wild.caveExits[res.dir], gate.id);
  assert.equal(wild.exits[res.dir], undefined, '秘徑不進世界地圖出口');
  assert.equal(gate.exits[back], wild.id);
  assert.equal(w.d.cave.resolveCave(owner).tier, 1);
  assert.equal(w.d.cave.playerCaves.get(`${owner.id}:c1`).roomIds.length, 4, '人界一階 4 房');
  assert.equal(w.validate().length, 0, '動態掛接後世界驗證仍無錯誤');

  // 低等外人：look／exits／房間封包都看不到入口，也走不進去。
  low.clear?.();
  const lookLow = strip(await low.cmd('look'));
  assert.equal(w.d.cave.canSeeExit(low.player, wild, res.dir), false);
  assert.equal(w.d.cave.visibleExits(low.player, wild).includes(res.dir), false);
  const exitsLow = strip(await low.cmd('exits'));
  assert.doesNotMatch(exitsLow, new RegExp(`${res.dir === 'up' ? '上' : '下'}.*${gate.name}`));
  low.data.length = 0;
  w.d.login.sendRoom(low.player);
  assert.equal(low.data.filter((d) => d.type === 'room').pop().obj.exits.includes(res.dir), false);
  await low.cmd(res.dir);
  assert.equal(low.player.room()?.id, wild.id, '看不見的出口走不進去');
  assert.ok(lookLow.length > 0);
  // 洞主看得見。
  assert.equal(w.d.cave.canSeeExit(owner, wild, res.dir), true);

  // 看得見但神識不足：被護洞禁制震退、扣氣血、洞主收到神識警報。
  const mid = await player(w, 'cavemid', '築基闖客', gate.detectLevel);
  goto(w, mid.player, wild.id);
  mid.player.maxNeili = 0;
  gate.wardPower = 99999;
  const hp0 = mid.player.hp;
  oc.clear?.();
  await mid.cmd(res.dir);
  assert.equal(mid.player.room()?.id, wild.id);
  assert.ok(mid.player.hp < hp0, '禁制反噬扣氣血');
  assert.match(oc.text(), /神識警報/);
  // 破禁但破陣不足：被大陣逼退。
  gate.wardPower = 1;
  gate.arrayPower = 99999;
  const hp1 = mid.player.hp;
  await mid.cmd(res.dir);
  assert.equal(mid.player.room()?.id, wild.id);
  assert.ok(mid.player.hp < hp1, '大陣反擊扣氣血');
  assert.ok(mid.player.busy > 0, '大陣反擊附加短暫僵直');
  // 兩關皆破：踏入玄關，護衛主動開戰。
  mid.player.busy = 0;
  gate.arrayPower = 1;
  await mid.cmd(res.dir);
  assert.equal(mid.player.room()?.id, gate.id);
  assert.ok(mid.player.isFighting(), '護衛見侵入者主動開戰');
  w.d.combat.stopAll(mid.player);
  goto(w, mid.player, wild.id);

  // 賓客：免禁制大陣直入，不被攻擊。
  w.d.cave.buildPlayerCaveRooms(owner);
  assert.equal(w.d.cave.invite(owner, '練氣散修').ok, true);
  assert.equal(w.d.cave.canSeeExit(low.player, wild, res.dir), true);
  await low.cmd(res.dir);
  assert.equal(low.player.room()?.id, res.gateId);
  assert.equal(low.player.isFighting(), false);
  goto(w, low.player, wild.id);

  // 散修闖洞演練：護衛迎敵；劫修伏誅後戰利品入倉庫，cave claim 領取。
  const raid = w.d.cave.simulateRaid(owner);
  assert.equal(raid.ok, true);
  assert.ok(raid.raider.isFighting(), '護衛已與闖洞劫修交手');
  raid.raider.hp = 1;
  w.d.combat.die(raid.raider, raid.raider.targets[0]);
  const ownerCave = w.d.cave.resolveCave(owner);
  assert.ok(ownerCave.storehouse.items.length >= 1, '劫修遺物入倉庫');
  assert.ok(ownerCave.storehouse.gold > 0);
  assert.equal(ownerCave.stats.raidsRepelled, 1);
  const goldBefore = owner.gold;
  const claim = w.d.cave.claimVault(owner);
  assert.equal(claim.ok, true);
  assert.ok(owner.gold > goldBefore);
  assert.equal(ownerCave.storehouse.items.length, 0);

  // 玉簡歸洞、洞內打坐加成、渡劫減傷。
  goto(w, owner, [...w.rooms.values()].find((r) => r.has('safe')).id);
  w.d.cave.returnToCave(owner);
  assert.equal(owner.room()?.caveOwner, owner.id);
  assert.equal(w.d.cave.auraBonus(owner), CAVE_TIERS[1].auraBonus);
  const trial = new Npc(w, { id: null, name: '試煉雷靈', level: 300 });
  const before = trial.maxHp;
  assert.equal(w.d.cave.weakenTribulation(owner, trial), CAVE_TIERS[1].tribulationReduce);
  assert.ok(trial.maxHp < before);
  assert.match(strip(await oc.cmd('cave')), /青元秘窟/);

  // 角色重置：洞府秘徑、房間與護衛一併拆除。
  const gateId = res.gateId;
  assert.equal(w.d.cave.dismantle(owner), true);
  assert.equal(w.room(gateId), null);
  assert.equal(wild.caveExits[res.dir], undefined);
  assert.equal([...w.livings].some((l) => l.caveGuardOwner === owner.id), false);
  assert.ok(owner.room() && !owner.room().caveOwner, '洞內的人送回野外格');
  assert.equal(owner.cave.list.length, 0);
});

test('v143 洞府護衛調派（後備道侶／已部署傀儡）、升階、強化、遷洞、存檔重建與舊格網洞府退費', async () => {
  const w = makeWorld(PURE);
  const oc = await player(w, 'caveguard', '厲飛雨', 700);
  const p = oc.player;
  goto(w, p, wildRoom(w, p, 'w-renjie-').id);
  assert.equal(w.d.cave.establish(p).ok, true);

  // 後備道侶守洞（同步玩家八成）：從後備欄移出，不會被 partner ensure 放回。
  const ps = w.d.partner.ensure(p);
  ps.learned = true;
  ps.roster['rj-nangong-wan'] = { id: 'rj-nangong-wan', name: '南宮婉', level: 860 };
  ps.bench = ['rj-nangong-wan'];
  assert.match(w.d.cave.assignGuard(p, 'partner', '南宮婉', 'yard').msg, /派駐/);
  w.d.partner.ensure(p);
  assert.equal(ps.bench.includes('rj-nangong-wan'), false);
  const ngGuard = w.room(w.d.cave.roomId(p.id, 'yard')).livings().find((l) => l.caveGuardOwner === p.id && l.name === '南宮婉');
  assert.ok(ngGuard);
  assert.equal(ngGuard.level, Math.floor(700 * 0.8), '道侶護衛同步為玩家八成');

  // 傀儡守洞（同步玩家九成）：隨行中的要先收回；撤回後回到傀儡庫，可再部署。
  goto(w, p, 'w-lingjie-tianyuan/tianyuan-elder-hall');
  assert.match(strip(await oc.cmd('deploy 2 銀罡傀儡')), /銀罡傀儡/);
  goto(w, p, w.d.cave.roomId(p.id, 'gate'));
  assert.match(w.d.cave.assignGuard(p, 'puppet', '2', 'gate').msg, /隨行出戰/);
  assert.match(w.d.cave.assignGuard(p, 'puppet', '銀罡傀儡', 'gate').msg, /隨行出戰/);
  await oc.cmd('deploy recall 2');
  assert.match(w.d.cave.assignGuard(p, 'puppet', '銀罡傀儡', 'gate').msg, /派駐/);
  const pupGuard = w.room(w.d.cave.roomId(p.id, 'gate')).livings().find((l) => l.caveGuardOwner === p.id && l.caveGuardKind === 'puppet');
  assert.equal(pupGuard.level, Math.floor(700 * 0.9), '傀儡護衛同步為玩家九成');
  assert.match(w.d.cave.removeGuard(p, '銀罡傀儡').msg, /撤回傀儡庫/);
  assert.match(strip(await oc.cmd('deploy 2 銀罡傀儡')), /部署【銀罡傀儡】/);
  assert.match(w.d.cave.assignGuard(p, 'puppet', '曲魂').msg, /找不到|不能離身/);

  // 升階 7 房、強化禁制。
  assert.equal(w.d.cave.upgrade(p).ok, true);
  assert.equal(w.d.cave.playerCaves.get(`${p.id}:c1`).roomIds.length, 7);
  const det0 = w.d.cave.calcDefense(p).detectLevel;
  assert.equal(w.d.cave.fortify(p, 'ward').ok, true);
  assert.ok(w.d.cave.calcDefense(p).detectLevel > det0);

  // 存檔與重建：存檔帶洞府資料；新世界登入時重新掛接，洞內存檔位置仍可回到洞府。
  w.d.cave.returnToCave(p);
  const saved = JSON.parse(JSON.stringify(p.toJSON()));
  assert.equal(saved.cave.list.length, 1);
  assert.equal(saved.location, w.d.cave.roomId(p.id, 'gate'));
  const w2 = makeWorld(PURE);
  const p2 = Player.fromJSON(w2, saved);
  w2.d.cave.onLogin(p2);
  assert.ok(w2.room(saved.location), '洞府房間已在新世界重建');
  const c2 = w2.d.cave.resolveCave(p2);
  assert.equal(w2.room(c2.anchorRoomId).caveExits[c2.attachDir], w2.d.cave.roomId(p.id, 'gate'));

  // 遷洞：原處通道抹除、新處掛接。
  const curCave = w.d.cave.resolveCave(p);
  const oldAnchor = w.room(curCave.anchorRoomId);
  const oldDir = curCave.attachDir;
  const next = [...w.rooms.values()].find((r) => r !== oldAnchor && r.zone.startsWith('w-renjie-') && w.d.cave.canEstablishHere(p, r).ok);
  goto(w, p, next.id);
  assert.equal(w.d.cave.relocate(p).ok, true);
  assert.equal(oldAnchor.caveExits[oldDir], undefined);
  assert.equal(next.caveExits[curCave.attachDir], w.d.cave.roomId(p.id, 'gate'));

  // 舊圖形版 16×16 格網洞府：退回一半設施造價與儲備。
  const legacy = await player(w, 'cavelegacy', '舊洞主', 300, 0);
  legacy.player.cave = { unlocked: true, tier: 1, reserve: 200, grid: [['array', 'ward', null], ['path']] };
  w.d.cave.ensureData(legacy.player);
  assert.equal(legacy.player.gold, 200 + 250 + 300 + 40);
  assert.equal(legacy.player.cave.list.length, 0);
});

test('v143 靈界開闢二階 7 房、仙界開闢三階 10 房', async () => {
  const w = makeWorld(PURE);
  const lc = await player(w, 'caveling', '靈界修士', 1200);
  goto(w, lc.player, wildRoom(w, lc.player, 'w-lingjie-').id);
  assert.equal(w.d.cave.establish(lc.player).ok, true);
  assert.equal(w.d.cave.resolveCave(lc.player).tier, 2);
  assert.equal(w.d.cave.playerCaves.get(`${lc.player.id}:c1`).roomIds.length, 7);
  const xc = await player(w, 'cavexian', '仙界真仙', 2100);
  goto(w, xc.player, wildRoom(w, xc.player, 'w-xianjie-').id);
  assert.equal(w.d.cave.establish(xc.player).ok, true);
  assert.equal(w.d.cave.resolveCave(xc.player).tier, 3);
  assert.equal(w.d.cave.playerCaves.get(`${xc.player.id}:c1`).roomIds.length, 10);
});

test('v143 三界 49 座專屬洞府（37 原著＋12 奇人異獸）：10% 坐鎮、與常駐點嚴格互斥、守衛與本尊、藏寶陣', async () => {
  const w = makeWorld(PURE);
  assert.equal(CANON_CAVES.length, 49);
  assert.equal(w.d.cave.canonStates.size, 49, '49 座全數掛載');
  assert.equal(CANON_CAVES.filter((c) => c.category === 'canon').length, 37);
  assert.equal(CANON_CAVES.filter((c) => c.category === 'original').length, 12);
  const byRealm = (r) => CANON_CAVES.filter((c) => c.realm === r).length;
  assert.deepEqual([byRealm('人界'), byRealm('靈界'), byRealm('仙界')], [17, 18, 14]);
  assert.equal(new Set(CANON_CAVES.map((c) => c.id)).size, 49);
  assert.equal(new Set(CANON_CAVES.map((c) => c.ownerProto)).size, 49, '每座洞府綁定不同本尊');
  for (const c of CANON_CAVES) {
    assert.ok(w.protos.has(c.ownerProto), `${c.id} 本尊原型存在`);
    for (const id of [c.rewards.treasure, c.rewards.pill, c.rewards.manual]) assert.ok(w.protos.has(id), `${c.id} 獎勵 ${id} 存在`);
  }
  // 常駐房上下都被佔用：秘徑掛在相鄰的鎮魔塔九層，本尊的家不變。
  const yc = w.d.cave.canonStates.get('renjie-yuancha');
  assert.equal(yc.entranceAnchorId, 'w-renjie-kunwu/kunwu-zhenmo-floor9');
  assert.equal(yc.anchorRoomId, 'w-renjie-kunwu/kunwu-zhenmo-altar');
  assert.equal(w.room(yc.entranceAnchorId).caveExits[yc.dir], yc.entranceId);
  assert.equal(CANON_CAVE_CHANCE, 0.1);
  assert.equal(CANON_RAID_CHANCE, 0.1);
  const count = (room, proto) => room.livings().filter((l) => l.protoId === proto).length;

  // 非唯一的妖獸怪物（多隻生成）：洞府常駐一隻，常駐點照常生成，不互斥。
  const shared = [...w.d.cave.canonStates.values()].filter((st) => !st.unique);
  assert.deepEqual(shared.map((st) => st.def.ownerName).sort(), ['九天罡風獸', '晶煞巨獸', '暴風眼空間獸', '潮穴巨蟹妖'].sort());
  // 有名有姓的掌門即使資料上出現在多處，仍是唯一角色、與常駐點互斥。
  assert.equal(w.d.cave.canonStates.get('lingjie-yuanyan').unique, true);
  assert.equal(w.d.cave.canonStates.get('lingjie-shanyue').unique, true);
  const uniques = [...w.d.cave.canonStates.values()].filter((st) => st.unique);
  for (const rot of [true, false]) {
    w.d.cave.rotateCanonPresence({ forceInCave: rot });
    for (const st of shared) {
      const home = w.room(st.anchorRoomId);
      w.resetZone(w.zones.get(home.zone));
      assert.equal(count(w.room(st.innerId), st.def.ownerProto), 1, `${st.def.ownerName} 洞府常駐一隻`);
      assert.ok(count(home, st.def.ownerProto) >= 1, `${st.def.ownerName} 常駐點照常生成`);
      assert.equal(w.d.cave.isCanonInCave(st.def.ownerProto), false, '不鎖常駐點重生');
    }
  }
  // 非唯一妖獸的洞府本尊被擊殺後，下次輪換重新凝聚。
  const sh = shared[0];
  w.removeLiving(w.room(sh.innerId).livings().find((l) => l.protoId === sh.def.ownerProto));
  w.d.cave.rotateCanonPresence();
  assert.equal(count(w.room(sh.innerId), sh.def.ownerProto), 1);

  w.d.cave.rotateCanonPresence({ forceInCave: true });
  for (const st of uniques) {
    const home = w.room(st.anchorRoomId);
    assert.equal(count(home, st.def.ownerProto), 0, `${st.def.ownerName} 坐鎮洞府時常駐點沒有本尊`);
    assert.equal(count(w.room(st.innerId), st.def.ownerProto), 1);
    w.resetZone(w.zones.get(home.zone));
    assert.equal(count(home, st.def.ownerProto), 0, 'resetZone 不在常駐點多生一隻');
  }
  w.d.cave.rotateCanonPresence({ forceInCave: false });
  for (const st of uniques) {
    assert.ok(count(w.room(st.anchorRoomId), st.def.ownerProto) >= 1, `${st.def.ownerName} 回到常駐點`);
    assert.equal(count(w.room(st.innerId), st.def.ownerProto), 0);
    w.resetZone(w.zones.get(w.room(st.anchorRoomId).zone));
    assert.equal(count(w.room(st.innerId), st.def.ownerProto), 0, '回到常駐點後洞府內沒有本尊');
  }
  let hits = 0;
  for (let i = 0; i < 400; i++) {
    w.d.cave.rotateCanonPresence();
    for (const st of uniques) if (st.inCave) hits++;
  }
  const rate = hits / (400 * uniques.length);
  assert.ok(rate > 0.08 && rate < 0.12, `坐鎮洞府機率約 10%（實得 ${rate}）`);

  // 闖原著洞府：等級隱匿、守衛主動攻擊、守衛與本尊在時不能開寶陣。
  w.d.cave.rotateCanonPresence({ forceInCave: false });
  const st = w.d.cave.canonStates.get('renjie-hulaoguai');
  const anchor = w.room(st.anchorRoomId);
  const weak = await player(w, 'canonweak', '弱者', 300);
  assert.equal(w.d.cave.canSeeExit(weak.player, anchor, st.dir), false);
  const hero = await player(w, 'canonhero', '闖窟修士', 1200);
  goto(w, hero.player, st.entranceId);
  w.d.cave.onEnterRoom(hero.player, w.room(st.entranceId));
  assert.ok(hero.player.isFighting(), '外殿守衛主動攻擊');
  w.d.combat.stopAll(hero.player);
  goto(w, hero.player, st.innerId);
  assert.match(w.d.cave.lootCanonCave(hero.player).msg, /守衛/);
  w.removeLiving(st.guardNpc);
  const loot = w.d.cave.lootCanonCave(hero.player);
  assert.equal(loot.ok, true, loot.msg);
  assert.equal(loot.items.length, 3, '法寶、丹藥、秘笈各一');
  assert.equal(w.d.cave.lootCanonCave(hero.player).ok, false, '冷卻中不能重複搜刮');
  assert.match(strip(await hero.cmd('cave npcs')), /呼老怪/);
  const ren = strip(await hero.cmd('cave npcs 人界'));
  assert.match(ren, /（17 座/);
  assert.doesNotMatch(ren, /馬良/);
  assert.match(strip(await hero.cmd('cave npcs 非原著')), /（12 座/);
});

test('v143 三界 9 座無主古修遺跡：野外隨機掛接、隱匿與殘傀、每輪限領一次、20 分鐘輪換與傳聞', async () => {
  const w = makeWorld(PURE);
  const D = w.d.cave;
  assert.equal(ANCIENT_RUIN_CAVES.length, 9);
  assert.equal(D.ruinStates.size, 9);
  for (const r of ['人界', '靈界', '仙界']) assert.equal(ANCIENT_RUIN_CAVES.filter((x) => x.realm === r).length, 3);
  const anchors = new Set();
  for (const st of D.ruinStates.values()) {
    const anchor = w.room(st.anchorRoomId);
    assert.ok(anchor.zone.startsWith(st.def.zonePrefix), `${st.def.id} 掛在對應位面`);
    assert.ok(!anchor.has('safe'));
    assert.equal(anchor.caveExits[st.dir], st.entranceId);
    assert.equal(anchor.exits[st.dir], undefined, '秘徑不進世界地圖出口');
    assert.equal(w.room(st.entranceId).exits[st.dir === 'up' ? 'down' : 'up'], anchor.id);
    anchors.add(anchor.id);
    for (const id of Object.values(st.def.rewards).filter((v) => typeof v === 'string')) assert.ok(w.protos.has(id), `${st.def.id} 獎勵 ${id} 存在`);
  }
  assert.equal(anchors.size, 9, '9 座遺跡各在不同野外格');
  assert.equal(w.validate().length, 0);

  const st = D.ruinStates.get('ruin-renjie-cangkun');
  const anchor = w.room(st.anchorRoomId);
  const low = await player(w, 'ruinlow', '練氣探子', 100);
  assert.equal(D.canSeeExit(low.player, anchor, st.dir), false, '等級不足看不見遺跡洞口');
  const hero = await player(w, 'ruinhero', '探寶修士', 900);
  assert.equal(D.canSeeExit(hero.player, anchor, st.dir), true);
  goto(w, hero.player, st.entranceId);
  D.onEnterRoom(hero.player, w.room(st.entranceId));
  assert.ok(hero.player.isFighting(), '上古殘傀主動撲殺');
  w.d.combat.stopAll(hero.player);
  goto(w, hero.player, st.innerId);
  assert.match(D.lootCanonCave(hero.player).msg, /尚未清除/);
  w.removeLiving(st.guardNpc);
  const loot = D.lootCanonCave(hero.player);
  assert.equal(loot.ok, true, loot.msg);
  assert.equal(loot.items.length, 3);
  assert.match(D.lootCanonCave(hero.player).msg, /搜刮一空/, '每輪只能領一次');
  assert.match(strip(await hero.cmd('cave ruins 人界')), /已搜刮/);

  // 洞內有玩家：這一座本輪不搬；其他座照常移轉，並重置遺寶與殘傀。
  const others = [...D.ruinStates.values()].filter((x) => x !== st);
  const before = new Map(others.map((x) => [x.def.id, x.anchorRoomId]));
  const stayed = st.anchorRoomId;
  D.rotateRuinCaves();
  assert.equal(st.anchorRoomId, stayed, '洞內有玩家的遺跡不搬');
  assert.ok(others.some((x) => x.anchorRoomId !== before.get(x.def.id)), '其他遺跡已移轉');
  for (const x of others) {
    assert.equal(x.looted, false);
    assert.ok(x.guardNpc?.env, '輪換後殘傀重新鎮守');
    const old = w.room(before.get(x.def.id));
    if (x.anchorRoomId !== before.get(x.def.id)) assert.equal(old.caveExits?.[Object.keys(old.caveExits || {})[0]] === x.entranceId, false, '舊野外格的秘徑已抹除');
  }
  goto(w, hero.player, anchor.id);
  D.rotateRuinCaves();
  assert.notEqual(st.anchorRoomId, stayed, '玩家離開後遺跡也會移轉');
  assert.equal(st.looted, false, '移轉後遺寶重置');
  assert.equal(w.validate().length, 0);
});

test('v143 化身傀儡 5 槽：每回合最多隨機 3 槽出擊', async () => {
  const w = makeWorld(PURE);
  const c = await player(w, 'fiveslot', '五槽客', 1950);
  const p = c.player;
  goto(w, p, 'w-lingjie-tianyuan/tianyuan-elder-hall');
  const f = w.d.fanren.ensure(p);
  assert.equal(f.slots.length, 5);
  w.d.fanren.grantItem(p, 'wuzi-tongxinmo-manual', 1);
  for (const [i, unit] of ['曲魂', '蟹道人', '五子同心魔', '天煞魔屍', '銀罡傀儡'].entries()) await c.cmd(`deploy ${i + 1} ${unit}`);
  const filled = w.d.fanren.ensure(p).slots.filter(Boolean).length;
  assert.equal(filled, 5, `五槽全數部署（實得 ${filled}：${strip(await c.cmd('deploy slots'))}）`);
  const foe = new Npc(w, { id: null, name: '木樁', level: 1950, hp: 10_000_000 });
  w.livings.add(foe);
  foe.moveTo(p.room());
  w.d.combat.startFight(p, foe, 'kill');
  const orig = w.d.combat.receiveDamage.bind(w.d.combat);
  let strikes = 0;
  w.d.combat.receiveDamage = (t, dmg, src, opts = {}) => {
    if (['puppet-entity', 'avatar-entity', 'quhun-entity', 'deployed-entity'].includes(opts.source)) strikes++;
    return orig(t, dmg, src, opts);
  };
  for (let i = 0; i < 10; i++) {
    strikes = 0;
    w.d.combat.deployedEntityRound(p);
    assert.ok(strikes <= DEPLOY_ACTIVE_PER_ROUND, `第 ${i + 1} 回合出擊 ${strikes} 槽（上限 3）`);
  }
  assert.equal(DEPLOY_ACTIVE_PER_ROUND, 3);
});

test('v145 回歸：三界每界 3 洞府與改名切換／區域顯示／舊存檔遷移／護衛動態同步、掌門單例、化身絕學、法寶詳查與面板數值', async () => {
  const w = makeWorld(PURE);

  // 1. 掌門／宗主全圖嚴格單例（即使有多個 spawn，resetZone 也不會生成複數；guide 與 animal 不列入單例）
  const isUniqueProto = (pr) => Boolean((pr?.master || (pr?.flags || []).includes('sect-master') || (pr?.flags || []).includes('leader')) && !(pr?.flags || []).includes('guide') && !(pr?.flags || []).includes('animal'));
  const masters = [...w.livings].filter((l) => l.env && !l.puppetOwner && isUniqueProto(w.protos.get(l.protoId)));
  const byProto = new Map();
  for (const m of masters) byProto.set(m.protoId, (byProto.get(m.protoId) || 0) + 1);
  for (const z of w.zones.values()) w.resetZone(z);
  const mastersAfter = [...w.livings].filter((l) => l.env && !l.puppetOwner && isUniqueProto(w.protos.get(l.protoId)));
  const byProtoAfter = new Map();
  for (const m of mastersAfter) byProtoAfter.set(m.protoId, (byProtoAfter.get(m.protoId) || 0) + 1);
  for (const [pid, cnt] of byProtoAfter) assert.equal(cnt, 1, `掌門／宗主 ${pid} 全圖唯一（實得 ${cnt}）`);
  assert.ok(byProto.size >= 5);

  // 2. 傀儡九成等級與煉化掌門絕學出招 + performs 招名
  const c = await player(w, 'regmulti', '極限韓立', 1500);
  const p = c.player;
  assert.equal(w.d.fanren.puppetLevelFor(p), Math.floor(1500 * 0.9));
  const f = w.d.fanren.ensure(p);
  const liProto = [...w.protos.values()].find((pr) => pr.kind === 'npc' && (pr.master || (pr.flags || []).includes('sect-master')) && Object.keys(pr.skills || {}).some((k) => !['force', 'dodge', 'parry', 'unarmed', 'sword', 'blade', 'staff', 'whip', 'spells', 'literate'].includes(k)));
  assert.ok(liProto, '找得到帶專屬絕學的掌門原型');
  f.slots[0] = { kind: 'avatar', unit: 'avatar-test', protoId: liProto.id, name: liProto.name, baseLevel: liProto.level || 500, level: 1350, hp: 50000, maxHp: 50000, skills: { ...(liProto.skills || {}), sword: 1500 }, equip: {} };
  const foe = new Npc(w, { id: null, name: '試招木偶', level: 1000, hp: 1_000_000 });
  w.livings.add(foe);
  foe.moveTo(p.room());
  const avRes = w.d.fanren.avatarAuto(p, foe, w.d.combat);
  assert.ok(Array.isArray(avRes) && avRes[0] && avRes[0].dmg > 0);
  assert.doesNotMatch(avRes[0].skill, /^基本|^護身法術$/, `化身改用專屬絕學：${avRes[0].skill}`);

  // 3. UI 面板數值：傀儡九成 + 攻防 + 絕學、道侶八成 + HP/攻/防
  const ps = w.d.partner.ensure(p);
  ps.learned = true;
  ps.roster['rj-nangong-wan'] = { id: 'rj-nangong-wan', name: '南宮婉', level: 100 };
  ps.active = ['rj-nangong-wan'];
  w.d.partner.sync(p);
  assert.equal(ps.roster['rj-nangong-wan'].level, Math.floor(1500 * 0.8));
  const partnerSnap = w.d.ui.partner(p);
  const ngCard = partnerSnap.active.find((x) => x.id === 'rj-nangong-wan');
  assert.equal(ngCard.level, Math.floor(1500 * 0.8));
  assert.ok(ngCard.maxHp > 0 && ngCard.atk > 0 && ngCard.def > 0);
  const puppetSnap = w.d.ui.puppet(p);
  assert.equal(puppetSnap.slots[0].level, Math.floor(1500 * 0.9));
  assert.ok(puppetSnap.slots[0].atk > 0 && puppetSnap.slots[0].def > 0 && puppetSnap.slots[0].skills.length > 0);

  // 4. where 詳查：包含洞府奪寶／古修遺跡／區域【...】
  await c.cmd('where 斬靈');
  const whereOut = strip(await c.cmd('where 破天錘'));
  assert.match(whereOut, /洞府奪寶.*苦靈斬靈黑鳳妖府|坊市購得|擊殺掉落/);

  // 5. 多洞府：人界可開闢 3 座、第 4 座受限；改名、切換、顯示區域與升級後踏入即時同步護衛等級
  const wilds = [...w.rooms.values()].filter((r) => r.zone.startsWith('w-renjie-') && w.d.cave.canEstablishHere(p, r).ok && r.livings().every((l) => isNonCharacterNpc(l)));
  assert.ok(wilds.length >= 4);
  for (let i = 0; i < 3; i++) {
    goto(w, p, wilds[i].id);
    const r = w.d.cave.establish(p, `人界洞府${i + 1}`);
    assert.equal(r.ok, true, r.msg);
  }
  goto(w, p, wilds[3].id);
  assert.equal(w.d.cave.establish(p, '人界第四座').ok, false, '人界上限 3 座');
  assert.match(strip(await c.cmd('cave rename 2 落雲靈居')), /落雲靈居/);
  assert.match(strip(await c.cmd('cave select 2')), /落雲靈居/);
  const listText = strip(await c.cmd('cave list'));
  assert.match(listText, /人界 3\/3/);
  assert.match(listText, /落雲靈居/);

  // 舊單洞府存檔自動遷移 + 玩家升級後踏入洞府即時同步護衛九成等級
  w.d.leveling.setLevel(p, 1600);
  const intr = await player(w, 'intrsync', '探測闖客', 1700);
  const c2 = w.d.cave.resolveCave(p, 'c2');
  const gate2 = w.room(w.d.cave.roomId(p.id, 'gate', c2.id));
  gate2.wardPower = 1;
  gate2.arrayPower = 1;
  goto(w, intr.player, c2.anchorRoomId);
  await intr.cmd(c2.attachDir);
  const guard2 = gate2.livings().find((l) => l.caveGuardOwner === p.id);
  assert.equal(guard2.level, Math.floor(1600 * 0.9), '有人踏入時護衛等級即時同步為九成');
  w.d.combat.stopAll(intr.player);

  const legPlayer = (await player(w, 'legsingle', '單洞舊客', 500)).player;
  legPlayer.cave = { established: true, tier: 1, name: '舊單洞', anchorRoomId: wilds[3].id, attachDir: 'up', wardLevel: 1, arrayLevel: 1, detectLevel: 230, whitelist: [], guards: [], storehouse: { items: [], gold: 100 }, stats: { raidsRepelled: 0, intrudersSlain: 0 } };
  const mig = w.d.cave.ensureData(legPlayer);
  assert.equal(mig.list.length, 1);
  assert.equal(mig.list[0].name, '舊單洞');
  assert.equal(mig.list[0].storehouse.gold, 100);
});

test('v146 回歸：人界 14 坊市秘笈、引龍訣掉落與指引、任務妖獸複數、曲魂煉化與 1-5 槽、掌門全掉自身秘笈與二把手必掉二選一', async () => {
  const w = makeWorld(PURE);

  // 1. 人界 14 處坊市／行商皆售有秘笈／玉簡
  const keeperExpect = [
    ['w-renjie-yueguo/yueguo-market-steward', 'w-fanren-human/qingyuan-jianjue-manual'],
    ['w-renjie-jingzhou/tainan-armorer', 'w-fanren-human/taiyi-chunyang-manual'],
    ['w-renjie-modao/modao-dark-market-steward', 'renjie/yinlong-jue-yujian'],
    ['w-renjie-dajin/dajin-market-steward', 'renjie/yinlong-jue-yujian'],
    ['w-renjie-wubianhai/wubian-ferry-trader', 'renjie/dayan-jue-yujian'],
  ];
  for (const [kId, mId] of keeperExpect) {
    const kp = w.protos.get(kId);
    assert.ok(kp?.shop?.sells?.some((ref) => w.resolveId(kp.zone, ref) === mId), `${kId} 上架 ${mId}`);
  }

  // 2. 《引龍訣》玉簡掉落、ask 引龍訣、where 引龍訣、partner learn yinlong 錯誤指引
  for (const bossId of ['w-renjie-modao/rj-hehuan-rank1-1', 'w-renjie-modao/rj-hehuan-master']) {
    const bp = w.protos.get(bossId);
    assert.ok(bp.drops.some((d) => (typeof d === 'string' ? d : d.item) === 'renjie/yinlong-jue-yujian' && d.chance === 0.45), `${bossId} 45% 掉引龍訣`);
    assert.match(bp.ask?.['引龍訣'] || '', /黑煞暗市掌櫃.*18,000/);
  }
  const c = await player(w, 'yinlongchk', '測試修士', 400);
  const p = c.player;
  assert.match(strip(await c.cmd('where 引龍訣')), /黑煞暗市掌櫃.*大晉坊市掌櫃/);
  const errYin = w.d.partner.learnYinlong(p);
  assert.equal(errYin.ok, false);
  assert.match(errYin.error, /雲露老魔.*合歡老魔.*18,000/);

  // 3. 低階含 spar 任務野獸複數生成（如「落日峰青毛狼」）
  const wolfProto = w.protos.get('w-renjie-jingzhou/luori-blue-wolf');
  assert.ok(wolfProto, '落日峰青毛狼存在');
  const wolfZone = w.zones.get('w-renjie-jingzhou');
  assert.equal(w.extraSpawn(wolfProto.id, wolfZone), 1);
  const wolfRooms = [...w.rooms.values()].filter((r) => (r.spawns || []).some((s) => s.id === wolfProto.id));
  assert.ok(wolfRooms.length >= 1);
  assert.equal(wolfRooms[0].livings().filter((l) => l.protoId === wolfProto.id).length, 3, '落日峰青毛狼每房 3 隻');

  // 4. 血煉曲魂煉化與收回／部署 1-5 槽、舊存檔修復、ui.puppet 綁定
  w.d.fanren.deploy(p, '1 quhun');
  p.quhun = { stage: 2 }; // 進階血煞曲魂
  w.d.fanren.ensure(p);
  p.skills['rj-dayan-jue'] = 100;
  const refMsg = strip(await c.cmd('avatar refine 曲魂'));
  assert.match(refMsg, /曲魂分魂煉化成功/);
  assert.equal(p.fanren.avatars.quhun.stage, 2);
  assert.equal(p.fanren.avatars.quhun.name, w.d.renjie.quhunInfo(p).name);
  // avatar recall 4 與 avatar deploy 4 曲魂 走進階傀儡部署
  await c.cmd('deploy recall 1');
  const avDepOut = strip(await c.cmd('avatar deploy 4 曲魂'));
  assert.match(avDepOut, /第 4 槽部署/);
  assert.equal(p.fanren.slots[3].unit, 'quhun');
  assert.notEqual(p.fanren.slots[3].kind, 'avatar');
  assert.match(strip(await c.cmd('avatar recall 4')), /已收回第 4 槽/);
  assert.equal(p.fanren.slots[3], null);
  // ui.puppet 綁定進階名稱與已部署槽位；舊存檔 kind === 'avatar' && protoId === 'quhun' 自動轉回傀儡
  p.fanren.slots[4] = { kind: 'avatar', unit: 'quhun', id: 'quhun', protoId: 'quhun', name: '曲魂', level: 300, hp: 500, maxHp: 500, equip: {} };
  w.d.fanren.ensure(p);
  assert.equal(p.fanren.slots[4].kind, 'puppet');
  assert.equal(p.fanren.slots[4].unit, 'quhun');
  const pupUi = w.d.ui.puppet(p);
  const qhAv = pupUi.avatars.find((a) => a.protoId === 'quhun');
  assert.equal(qhAv.name, w.d.renjie.quhunInfo(p).name);
  assert.equal(qhAv.deployedSlot, 5);

  // 5. 掌門被擊殺必掉所有自身功法秘笈；二把手被擊殺必掉門派兩種功法其中一本
  const masterSamples = [
    'w-renjie-yueguo/rj-yanyue-master',
    'w-renjie-yueguo/rj-qingxu-master',
    'w-lingjie-mortal/taiyi-elder',
    'w-xianjie-zhongtu/gongshujiu',
  ];
  for (const mId of masterSamples) {
    const mp = w.protos.get(mId);
    assert.ok(mp?._masterManualDrops?.length >= 2, `${mId} 具備全部自身功法秘笈 (${mp?._masterManualDrops?.length})`);
    const npc = w.clone(mId);
    const corpse = w.d.combat.makeCorpse(npc);
    const droppedBookIds = new Set(corpse.inv.filter((it) => it.type === 'book').map((it) => it.protoId));
    for (const reqId of mp._masterManualDrops) {
      assert.ok(droppedBookIds.has(reqId), `掌門 ${mId} 擊殺必掉自身功法秘笈 ${reqId}`);
    }
  }
  const viceSamples = [
    'w-renjie-yueguo/rj-huangfeng-leader',
    'w-renjie-yueguo/rj-yanyue-leader',
    'w-renjie-modao/rj-hehuan-rank1-1',
    'w-lingjie-mortal/taiyi-gate-disciple',
    'w-xianjie-beihan/zhulong-jieyin-zhishi',
  ];
  for (const vId of viceSamples) {
    const vp = w.protos.get(vId);
    assert.equal(vp?._viceMasterManualPool?.length, 2, `${vId} 門派二把手具 2 本核心功法池`);
    const seen = new Set();
    for (let k = 0; k < 20; k++) {
      const npc = w.clone(vId);
      const corpse = w.d.combat.makeCorpse(npc);
      const hits = corpse.inv.filter((it) => vp._viceMasterManualPool.includes(it.protoId));
      assert.equal(hits.length, 1, `二把手 ${vId} 每次擊殺嚴格必掉門派兩種功法其中一本（實得 ${hits.length}）`);
      seen.add(hits[0].protoId);
    }
    assert.equal(seen.size, 2, `二把手 ${vId} 多次擊殺可分別掉出兩本門派功法`);
  }
});
