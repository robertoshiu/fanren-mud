// v156 回歸測試：
// 1) 嚴格鎖死 1,372 房（人 345 / 靈 459 / 仙 568），改用雙向區內 portals（秘徑／陣台）修正 18 處平面變上下樓與 10 處跨區跳掛
// 2) 人界靈寵飛昇後（或已啟用靈仙靈寵）轉為「常駐被動／洞府護法」，不再雙重出擊
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { Player } from '../core/entity.js';
import { strip } from '../core/text.js';
import { V153_RENJIE_ROOMS, V153_LINGJIE_ROOMS, V153_XIANJIE_ROOMS } from '../core/content/sanjie-v153-canon.js';

const PURE = { pureLingjie: true, seed: 156 };

test('v156 拓撲修正：鎖死 1,372 房，257 間 v153 新房零錯房跳掛、零平面變上下樓，雙向秘徑／陣台可往返與尋路', async () => {
  const w = makeWorld(PURE);

  // 1) 嚴格鎖死 1,372 房與 43 板塊
  const counts = { renjie: 0, lingjie: 0, xianjie: 0, other: 0 };
  for (const r of w.rooms.values()) {
    if (r.id.startsWith('w-renjie-')) counts.renjie++;
    else if (r.id.startsWith('w-lingjie-')) counts.lingjie++;
    else if (r.id.startsWith('w-xianjie-')) counts.xianjie++;
    else counts.other++;
  }
  assert.deepEqual(counts, { renjie: 345, lingjie: 459, xianjie: 568, other: 0 });
  assert.equal(w.rooms.size, 1372);
  assert.equal(w.zones.size, 43);
  assert.deepEqual(w.validate(), []);

  // 2) 地圖總稽核通過
  const audit = w.d.worldmap.audit('all');
  assert.equal(audit.ok, true, `worldmap audit failed: ${JSON.stringify(audit.errors)}`);
  assert.ok(audit.maxCorridor <= 5);
  for (const plane of ['renjie', 'lingjie', 'xianjie']) {
    const info = audit.realms[plane];
    assert.equal(info.reachable, info.rooms, `${plane} reachable`);
    assert.equal(info.overlaps, 0, `${plane} overlaps`);
    assert.equal(info.nonOrtho, 0, `${plane} nonOrtho`);
  }

  // 3) 全部 257 筆 v153 房間：必須直接以 exits 或雙向 portals 連到原定錨點，且平面欲求不得降級成 up/down 或改變 z
  const all = [...V153_RENJIE_ROOMS, ...V153_LINGJIE_ROOMS, ...V153_XIANJIE_ROOMS];
  assert.equal(all.length, 257);
  for (const [z, lid, , anc, dir] of all) {
    const r = w.room(`${z}/${lid}`);
    const a = w.room(`${z}/${anc}`);
    assert.ok(r && a, `${z}/${lid} 與錨點 ${z}/${anc} 應存在`);
    const exitEntry = Object.entries(r.exits || {}).find(([, to]) => to === a.id);
    const portalOk = (r.portals || []).some((p) => p.to === a.id) && (a.portals || []).some((p) => p.to === r.id);
    assert.ok(exitEntry || portalOk, `${r.id} 必須直接連回原定錨點 ${a.id}`);
    const isVertWant = dir === 'up' || dir === 'down';
    if (!isVertWant) {
      if (exitEntry) {
        assert.ok(exitEntry[0] !== 'up' && exitEntry[0] !== 'down', `${r.id} 平面道路不得降級為 ${exitEntry[0]}`);
      }
      assert.equal(r.z, a.z, `${r.id} 平面房間 z 必須與錨點 ${a.id} 相同`);
    }
    if (portalOk) {
      assert.ok(r.has('teleport') && a.has('teleport'), `${r.id} 與 ${a.id} 應具 teleport flag`);
    }
  }
  assert.equal(w._v153Topology.anchorFallbacks, 0);
  assert.equal(w._v153Topology.verticalDrifts, 0);
  assert.ok(w._v153Topology.portalLinked >= 26, `portalLinked 預期 >= 26，實際 ${w._v153Topology.portalLinked}`);

  // 4) 代表性修正房（含原 10 跳掛與 18 漂移）皆可雙向 portal 往返與尋路，且含 portals 房 0 主動怪
  const samplePairs = [
    ['w-renjie-kunwu/kunwu-zhenmo-tower-3', 'w-renjie-kunwu/kunwu-zhenmo-tower-4'],
    ['w-renjie-kunwu/kunwu-silverwing-stone-forest', 'w-renjie-kunwu/kunwu-silverwing-lair'],
    ['w-renjie-neixinghai/tianxing-city-gate', 'w-renjie-neixinghai/tianxing-tier-1-street'],
    ['w-lingjie-diyuan/diyuan-zixue-cavern', 'w-lingjie-diyuan/diyuan-l5-lava-rift'],
    ['w-lingjie-guanghan/guanghan-immortal-herb-park', 'w-lingjie-guanghan/guanghan-herb-gate'],
    ['w-lingjie-mojie/majie-frontline', 'w-lingjie-mojie/majie-allied-wall'],
    ['w-lingjie-mojie/yuanyan-domain', 'w-lingjie-mojie/yuanyan-three-headed-lair'],
    ['w-xianjie-heifeng/bingji-isle', 'w-xianjie-heifeng/bingji-frost-peak'],
    ['w-renjie-jingzhou/mo-mansion', 'w-renjie-jingzhou/mo-mansion-caihuan-court'],
    ['w-renjie-yueguo/xuese-entrance', 'w-renjie-yueguo/xuese-huangfeng-trail'],
    ['w-lingjie-minghe/kuling-pier', 'w-lingjie-minghe/kuling-outer-reef'],
    ['w-xianjie-tianting/time-source-sea', 'w-xianjie-tianting/time-sea-shore'],
  ];
  const c = await newChar(w, 'vtopoa', '拓撲測試', '20 20 20 20', '1');
  const p = c.player;
  c.s.rateLimited = () => false;
  for (const [ancId, roomId] of samplePairs) {
    const anc = w.room(ancId);
    const rm = w.room(roomId);
    assert.ok(anc.portals.some((po) => po.to === roomId), `${ancId} 應有 portal→${roomId}`);
    assert.ok(rm.portals.some((po) => po.to === ancId), `${roomId} 應有 portal→${ancId}`);
    assert.ok(anc.has('teleport') && rm.has('teleport'));
    assert.equal(anc.livings().some((l) => !l.isPlayer && l.has?.('aggressive')), false, `${ancId} 不得有主動怪`);
    assert.equal(rm.livings().some((l) => !l.isPlayer && l.has?.('aggressive')), false, `${roomId} 不得有主動怪`);
    goto(w, p, ancId);
    await c.cmd(`portal ${roomId}`);
    assert.equal(p.room().id, roomId, `${ancId} 可傳送至 ${roomId}`);
    await c.cmd(`portal ${ancId}`);
    assert.equal(p.room().id, ancId, `${roomId} 可傳送回 ${ancId}`);
    const route = w.d.nav.findPath(p, ancId, roomId);
    assert.deepEqual(route, [`portal:${roomId}`], `nav.findPath 應能自 ${ancId} 經陣台／秘徑直達 ${roomId}`);
  }
});

test('v156 人界靈寵飛昇後轉為「常駐被動／洞府護法」，不再雙重出擊且支援洞府增幅與存讀檔', async () => {
  const w = makeWorld(PURE);
  const RJ = w.d.renjie;
  const PD = w.d.pet;
  const CV = w.d.cave;
  const Lw = w.d.leveling;

  // 1) 人界未飛昇前：可出戰、humanPetAttack 觸發、享 ×1.08 協同增傷
  const c = await newChar(w, 'vpetb', '護法測試', '20 20 20 20', '1');
  const p = c.player;
  c.s.rateLimited = () => false;
  Lw.setLevel(p, 860);
  RJ.ensurePets(p, { silent: true });
  assert.equal(RJ.isHumanPetAscended(p), false);
  assert.match(strip(await c.cmd('pet active 啼魂獸')), /已啟用【啼魂獸】出戰/);
  assert.equal(p.renjiePetActive, 'tihun');
  const baseMult = 1 + 0.03 * 8;
  const normalPre = RJ.outgoingMultiplier(p, { name: '普通修士' });
  assert.ok(Math.abs(normalPre - baseMult * 1.08 * 1.15) < 1e-9, `人界出戰應含 ×1.08：${normalPre}`);

  const origChance = w.rng.chance.bind(w.rng);
  w.rng.chance = () => true;
  try {
    const dummy = { name: '陰魂怪', title: '陰魂', protoId: 'test/ghost', hp: 5000, maxHp: 5000, dead: false, unconscious: 0 };
    assert.equal(RJ.humanPetAttack(p, dummy, { mitigate: (d) => d, msg: () => {} }), true, '人界未飛昇應可觸發 humanPetAttack');

    // 2) 啟用靈／仙界靈寵後：自動撤下 renjiePetActive，停止雙重出擊與 ×1.08 疊加，保留圖鑑被動
    PD.tame(p, '啼魂獸');
    const setActOut = strip(PD.setActive(p, '啼魂獸'));
    assert.match(setActOut, /常駐被動/);
    assert.equal(p.renjiePetActive, null);
    assert.equal(RJ.isHumanPetAscended(p), true);
    p.renjiePetActive = 'tihun'; // 模擬舊存檔殘留
    assert.equal(RJ.humanPetAttack(p, dummy, { mitigate: (d) => d, msg: () => {} }), false, '靈仙靈寵出戰時嚴禁人界靈寵雙重出擊');
    const normalWithPet = RJ.outgoingMultiplier(p, { name: '普通修士' });
    assert.ok(Math.abs(normalWithPet - baseMult * 1.15) < 1e-9, `不應再疊 ×1.08：${normalWithPet}`);
    // 同名啼魂獸已出戰時不再雙重疊乘對鬼 1.5x
    const ghostWithSame = RJ.outgoingMultiplier(p, dummy);
    assert.ok(Math.abs(ghostWithSame - normalWithPet) < 1e-9, `同名啼魂獸不應雙重疊乘：${ghostWithSame}`);

    // 3) 飛昇至靈界（即使未啟用靈仙靈寵）：仍為常駐被動／洞府護法，拒絕 pet active 雙重出擊
    PD.rest(p);
    Lw.setLevel(p, 1200);
    p.gold = 1e7;
    const travelOut = strip(await c.cmd('travel plane lingjie'));
    assert.match(travelOut, /常駐被動／洞府護法/);
    assert.equal(p.renjiePetActive, null);
    assert.equal(RJ.isHumanPetAscended(p), true);
    p.renjiePetActive = 'xueyu-zhizhu'; // 模擬舊存檔殘留
    assert.equal(RJ.humanPetAttack(p, dummy, { mitigate: (d) => d, msg: () => {} }), false, '靈界位面嚴禁 humanPetAttack');
    const refuseOut = strip(await c.cmd('pet active 血玉蜘蛛'));
    assert.match(refuseOut, /常駐被動／洞府護法/);
    assert.match(refuseOut, /cave guard pet 血玉蜘蛛/);
    assert.equal(p.renjiePetActive, null);

    // 靈界無同名靈仙啼魂獸時仍保留圖鑑 1.5x 常駐被動
    const ghostNoSame = RJ.outgoingMultiplier(p, dummy);
    assert.ok(Math.abs(ghostNoSame - baseMult * 1.15 * 1.5) < 1e-9);
  } finally {
    w.rng.chance = origChance;
  }

  // 4) ui.pet(p) 維持嚴格只讀（A-02）
  const beforeSnap = JSON.stringify({ rp: p.renjiePets, ra: p.renjiePetActive, cv: p.cave });
  const petSnap = w.d.ui.pet(p);
  assert.equal(petSnap.renjie.ascended, true);
  assert.equal(petSnap.renjie.mode, 'passive_cave');
  assert.equal(JSON.stringify({ rp: p.renjiePets, ra: p.renjiePetActive, cv: p.cave }), beforeSnap);

  // 5) 派駐人界靈寵為洞府護法：等級八成、animal flag、防務與靈脈打坐加成、防重複派駐、演練迎敵
  const wild = [...w.rooms.values()].find((r) => r.zone.startsWith('w-lingjie-') && CV.canEstablishHere(p, r).ok);
  assert.ok(wild);
  goto(w, p, wild.id);
  assert.equal(CV.establish(p, '護法洞府').ok, true);
  const defBefore = CV.calcDefense(p);
  const auraBefore = CV.snapshot(p).auraBonus;
  const gOut = strip(await c.cmd('cave guard pet 血玉蜘蛛 gate'));
  assert.match(gOut, /洞府護法/);
  assert.match(gOut, /靈脈打坐 \+2%/);
  const defAfter = CV.calcDefense(p);
  const auraAfter = CV.snapshot(p).auraBonus;
  assert.equal(defAfter.wardPower, defBefore.wardPower + 20);
  assert.equal(defAfter.arrayPower, defBefore.arrayPower + 25);
  assert.ok(Math.abs(auraAfter - (auraBefore + 0.02)) < 1e-9);
  assert.equal(CV.snapshot(p).petGuardCount, 1);

  const guardNpc = [...w.livings].find((l) => l.caveGuardOwner === p.id && l.caveGuardKind === 'pet');
  assert.ok(guardNpc, '應生成護府靈寵 NPC');
  assert.equal(guardNpc.level, Math.floor(Lw.levelOf(p) * 0.8));
  assert.ok(guardNpc.has('cave_guard') && guardNpc.has('animal'), '應具 cave_guard 與 animal flag');

  // 重複派駐應拒絕
  assert.equal(CV.assignGuard(p, 'pet', '血玉蜘蛛', 'gate').ok, false);
  // 靈脈打坐上限 +6%（派 4 隻測試）
  await c.cmd('cave guard pet 噬金蟲 gate');
  await c.cmd('cave guard pet 啼魂獸 gate');
  await c.cmd('cave guard pet 銀月 gate');
  assert.ok(Math.abs(CV.snapshot(p).auraBonus - (auraBefore + 0.06)) < 1e-9, '靈寵護法打坐加成上限 +6%');

  // 模擬闖洞觸發護衛迎敵
  const raid = CV.simulateRaid(p);
  assert.equal(raid.ok, true);
  assert.ok(guardNpc.isFighting?.() || raid.raider.isFighting?.(), '洞府護法應主動迎敵');

  // 存讀檔往返保留 cave pet guards
  const saved = JSON.parse(JSON.stringify(p.toJSON()));
  const p2 = Player.fromJSON(w, saved);
  p2.renjiePetActive = 'xueyu-zhizhu'; // 模擬舊存檔衝突
  CV.onLogin(p2);
  assert.equal(p2.renjiePetActive, null, '登入應清理與洞府護法衝突的 renjiePetActive');
  assert.equal(CV.resolveCave(p2).guards.filter((g) => g.kind === 'pet').length, 4);

  // 撤回後防務與打坐加成即時回落
  const unOut = strip(await c.cmd('cave unguard 血玉蜘蛛'));
  assert.match(unOut, /撤回人界靈寵名冊/);
  assert.equal(CV.snapshot(p).petGuardCount, 3);
  assert.equal(CV.calcDefense(p).wardPower, defBefore.wardPower + 60);
});
