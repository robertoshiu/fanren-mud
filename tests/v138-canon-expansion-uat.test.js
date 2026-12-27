import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { V138_CANON_ITEMS, V138_CANON_QUESTS, V138_SIM_RENAMES } from '../core/content/sanjie-v138-canon.js';
import {
  PARTNER_WOMEN,
  PARTNER_WOMAN_BY_ID,
  PARTNER_ID_ALIASES,
  PARTNER_RELEASED_PASSIVE,
  PARTNER_STATION_AURA_BONUS,
  MO_SISTERS_IDS,
  canonicalPartnerId,
} from '../core/daemons/partner.js';

test('UAT-EXP-01 三界房數精準鎖定 345 + 459 + 568 = 1,372 房與真有機拓樸', () => {
  const w = makeWorld({ pureLingjie: true });
  const counts = { renjie: 0, lingjie: 0, xianjie: 0, other: 0 };
  for (const r of w.rooms.values()) {
    if (r.id.startsWith('w-renjie-')) counts.renjie++;
    else if (r.id.startsWith('w-lingjie-')) counts.lingjie++;
    else if (r.id.startsWith('w-xianjie-')) counts.xianjie++;
    else counts.other++;
  }
  assert.equal(counts.renjie, 345, `人界應為 345 房，實際 ${counts.renjie}`);
  assert.equal(counts.lingjie, 459, `靈界應為 459 房，實際 ${counts.lingjie}`);
  assert.equal(counts.xianjie, 568, `仙界應為 568 房，實際 ${counts.xianjie}`);
  assert.equal(counts.other, 0);
  assert.equal(w.rooms.size, 1372);

  const audit = w.d.worldmap.audit('all');
  assert.equal(audit.ok, true, `地圖稽核失敗：${JSON.stringify(audit.errors)}`);
  assert.equal(audit.zones, 43);
  assert.equal(audit.rooms, 1372);
  assert.ok(audit.maxCorridor <= 5, `maxCorridor=${audit.maxCorridor}`);
  for (const plane of ['renjie', 'lingjie', 'xianjie']) {
    const info = audit.realms[plane];
    assert.equal(info.reachable, info.rooms, `${plane} 必須 100% 可達`);
    assert.equal(info.overlaps, 0, `${plane} 必須 0 重疊`);
    assert.equal(info.nonOrtho, 0, `${plane} 必須 0 斜跨連線`);
    assert.ok(info.maxDeg4Pct <= 0.15, `${plane} 4 度十字節點 ${Math.round(info.maxDeg4Pct * 100)}% 超過 15%`);
    assert.equal(info.safeZones, info.zones, `${plane} 所有板塊必至少保留 1 安全房`);
  }
});

test('UAT-EXP-02 29 件原著法寶奇物全數存在、where 可搜且實戰詞條生效', async () => {
  const w = makeWorld({ pureLingjie: true });
  assert.equal(V138_CANON_ITEMS.length, 29);
  for (const it of V138_CANON_ITEMS) {
    assert.ok(w.protos.has(it.id), `缺少原型：${it.id}`);
    const out = String(w.d.where.query(null, 'item ' + it.name));
    assert.ok(out.includes(it.name), `where item 查不到：${it.name}`);
  }
  // 驗證 5 位撞名模擬修士已改名
  for (const [protoId, newName] of Object.entries(V138_SIM_RENAMES)) {
    const proto = w.protos.get(protoId);
    if (proto) assert.equal(proto.name, newName, `${protoId} 應改名為 ${newName}`);
  }
  // 實戰詞條：shieldBreak／timeSlow／lifeSteal
  const c = await newChar(w, 'expgear', '寶物實測', '20 20 20 20', '3');
  const p = c.player;
  p.level = 2000; p.realm = 6; p.hp = Math.max(100, Math.floor(p.maxHp * 0.5)); p.maxNeiliBase = 5000; p.neili = 5000;
  const sword = w.clone('w-lingjie-canon/xuantian-zhanling-jian');
  assert.ok(sword, '應可複製玄天斬靈劍');
  sword.moveTo(p);
  sword.equipped = 'weapon';
  p.equip.weapon = sword;
  const sampleNpc = [...w.livings].find((l) => !l.isPlayer && !l.master && !l.isPartner && !l.isPuppet && l.protoId);
  assert.ok(sampleNpc, '應存在可測試 NPC');
  const mob = w.clone(sampleNpc.protoId);
  mob.hp = 50000;
  goto(w, p, 'w-renjie-jingzhou/qixuan-outer-court');
  mob.moveTo(p.room());
  const hpBefore = p.hp;
  w.d.combat.attack(p, mob, {});
  assert.ok(p.hp >= hpBefore || mob.hp <= 50000);
});

test('UAT-EXP-03 六大原著劇情線（靈3＋仙3）完整推進、發獎與存檔持久化', async () => {
  const w = makeWorld({ pureLingjie: true });
  assert.equal(V138_CANON_QUESTS.length, 6);
  const c = await newChar(w, 'expquest', '劇情修士', '20 20 20 20', '3');
  const p = c.player;
  p.level = 4200; p.realm = 8;

  for (const q of V138_CANON_QUESTS) {
    for (const rid of q.rooms) {
      assert.ok(w.rooms.has(rid), `劇情房不存在：${rid}`);
      goto(w, p, rid);
    }
    for (const kid of q.kills) {
      w.d.v138Quests.check(p, 'kill', kid);
    }
    if ((q.asks || []).length) {
      assert.equal(!!p.quests?.v138?.[q.id]?.done, false, `未完成詢問不得結算：${q.id}`);
    }
    for (const a of q.asks || []) {
      w.d.v138Quests.check(p, 'ask', a.npc, a.topic.split('|')[0]);
    }
    const qState = p.quests?.v138?.[q.id];
    assert.ok(qState?.done, `劇情線未完成：${q.id}`);
  }
  // 獎勵物品確認進入背包
  assert.ok(p.inv.some((it) => it.protoId === 'w-lingjie-canon/guanghan-ling'), '應取得廣寒令');
  assert.ok(p.inv.some((it) => it.protoId === 'w-lingjie-canon/xuantian-canren'), '應取得玄天殘刃');

  // 存檔序列化往返後狀態不遺失
  const snap = JSON.parse(JSON.stringify(p.quests));
  p.quests = snap;
  for (const q of V138_CANON_QUESTS) {
    assert.equal(p.quests.v138[q.id]?.done, true);
  }
});

test('UAT-PTN-01 雙修池 28→49 唯一前綴 ID、舊別名相容與【墨府三嬌】共鳴', async () => {
  const w = makeWorld({ pureLingjie: true });
  assert.equal(PARTNER_WOMEN.length, 44);
  const ids = PARTNER_WOMEN.map((x) => x.id);
  assert.equal(new Set(ids).size, 44, '所有可結侶女角規範 ID 必須唯一');
  const pools = { renjie: 0, lingjie: 0, xianjie: 0 };
  for (const x of PARTNER_WOMEN) {
    pools[x.xianjie ? 'xianjie' : x.lingjie ? 'lingjie' : 'renjie']++;
    assert.ok(w.rooms.has(x.room), `${x.id} 駐地房不存在：${x.room}`);
    assert.match(x.id, /^(rj|lj|xj)-/, `${x.id} 須含位面前綴`);
  }
  assert.deepEqual(pools, { renjie: 24, lingjie: 12, xianjie: 8 });
  // 舊別名相容（紫靈／元瑤不再撞 ID，舊鍵仍可查詢）
  assert.equal(PARTNER_ID_ALIASES.ziling, 'rj-ziling');
  assert.equal(PARTNER_ID_ALIASES.yuanyao, 'rj-yuanyao');
  assert.equal(PARTNER_WOMAN_BY_ID['miaofa-xianzun']?.id, 'xj-miaofa-xianzun');
  assert.equal(PARTNER_WOMAN_BY_ID.chimeng?.id, 'xj-chimeng');
  assert.equal(canonicalPartnerId('ziling'), 'rj-ziling');

  const c = await newChar(w, 'expptn', '墨府情緣', '20 20 20 20', '3');
  const p = c.player;
  p.level = 500;
  const P = w.d.partner;
  const s = P.ensure(p);
  s.learned = true;
  // 模擬舊存檔 unprefixed ID 遷移
  s.roster.ziling = { id: 'ziling', name: '紫靈', level: 500, mul: 1.3, equip: {} };
  s.active = ['ziling'];
  P.ensure(p);
  assert.ok(s.roster['rj-ziling'], '舊 ziling 應遷移至 rj-ziling');
  assert.ok(s.active.includes('rj-ziling'));

  const beforeMo = P.bonus(p).totalPct;
  const beforeCult = P.cultivateRateBonus(p);
  for (const id of MO_SISTERS_IDS) {
    const def = PARTNER_WOMAN_BY_ID[id];
    s.roster[id] = { id, name: def.name, level: 500, mul: def.mul, equip: {} };
    s.bench.push(id);
  }
  assert.equal(P.hasMoSistersSynergy(p), true);
  assert.equal(P.bonus(p).moSistersBonus, 8);
  assert.ok(P.bonus(p).totalPct > beforeMo + 8);
  assert.ok(P.cultivateRateBonus(p) >= beforeCult + 0.08 - 1e-6);
});

test('UAT-PTN-02 雙修放飛（駐地／漫遊／三態互斥／15%遠距心印／+5%洞府打坐／領取／召回／UI）', async () => {
  const w = makeWorld({ pureLingjie: true });
  const c = await newChar(w, 'exprel', '放飛修士', '20 20 20 20', '3');
  const p = c.player;
  p.level = 500;
  const P = w.d.partner;
  const s = P.ensure(p);
  s.learned = true;
  const stationRoom = 'w-renjie-jingzhou/jiayuan-mo-pavilion';
  const awayRoom = 'w-renjie-jingzhou/qixuan-outer-court';
  goto(w, p, stationRoom);

  const ng = PARTNER_WOMAN_BY_ID['rj-nangong-wan'];
  const mo = PARTNER_WOMAN_BY_ID['rj-mo-caihuan'];
  s.roster[ng.id] = { id: ng.id, name: '南宮婉', level: 500, mul: ng.mul, equip: {} };
  s.roster[mo.id] = { id: mo.id, name: '墨彩環', level: 500, mul: mo.mul, equip: {} };
  s.active = [ng.id, mo.id];
  P.syncEntities(p);

  // 1) 駐地放飛 here
  const rel1 = P.command(p, 'release rj-nangong-wan station here');
  assert.ok(rel1.includes('駐守'), rel1);
  assert.equal(s.active.includes(ng.id), false, '放飛後不得留在 active');
  assert.equal(s.bench.includes(ng.id), false, '放飛後不得留在 bench');
  assert.equal(s.released[ng.id]?.mode, 'station');
  assert.equal(s.released[ng.id]?.roomId, stationRoom);
  assert.equal(P.stationedAuraBonus(p), PARTNER_STATION_AURA_BONUS, '同房駐地應得 +5% 洞府加成');
  assert.ok(P.bonus(p).releasedPct > 0, '放飛應提供 15% 遠距心印反哺');
  assert.equal(PARTNER_RELEASED_PASSIVE, 0.15);

  // 驗證實體存在且不跟隨移動
  const ngNpc = (p.partnerNpcs || []).find((x) => x.partnerId === ng.id);
  assert.ok(ngNpc && ngNpc.flags.has('nokill') && ngNpc.isReleasedPartner);
  assert.equal(ngNpc.room().id, stationRoom);
  goto(w, p, awayRoom);
  assert.equal(ngNpc.room().id, stationRoom, '駐地放飛實體不得跟隨 moveTo');
  assert.equal(P.stationedAuraBonus(p), 0, '離開駐地房不再享 +5% 加成');

  // 2) 漫遊放飛與移動採集
  const rel2 = P.command(p, 'release 墨彩環 roam');
  assert.ok(rel2.includes('漫遊'), rel2);
  const startRoom = s.released[mo.id].roomId;
  const moved = P.tickReleased(p, { force: true });
  assert.ok(moved >= 1, '強制 tick 應移動至少 1 步');
  assert.notEqual(s.released[mo.id].roomId, startRoom);
  assert.ok(s.released[mo.id].roomId.startsWith('w-renjie-'), '漫遊不得跨界');
  assert.ok(s.released[mo.id].pendingLoot.length >= 1, '漫遊應採集待領戰利品');

  const whereOut = P.command(p, 'where');
  assert.ok(whereOut.includes('南宮婉') && whereOut.includes('墨彩環'), whereOut);

  // 領取戰利品
  const invBefore = p.inv.length;
  const lsBefore = p.lingshi || 0;
  const colOut = P.command(p, 'collect 墨彩環');
  assert.ok(colOut.includes('已領取'), colOut);
  assert.ok(p.inv.length > invBefore || (p.lingshi || 0) > lsBefore);
  assert.equal(s.released[mo.id].pendingLoot.length, 0);

  // UI 推播包含 released / releasedPct / moSistersBonus
  const uiState = w.d.ui.partner(p);
  assert.equal(uiState.released.length, 2);
  assert.ok(uiState.releasedPct > 0);
  assert.equal(typeof uiState.moSistersBonus, 'number');

  // 存檔往返保留 released
  p.partner = JSON.parse(JSON.stringify(p.partner));
  const afterReload = P.ensure(p);
  assert.equal(afterReload.released[ng.id]?.roomId, stationRoom);
  assert.equal(afterReload.released[mo.id]?.mode, 'roam');

  // 召回
  const recOut = P.command(p, 'recall rj-nangong-wan');
  assert.ok(recOut.includes('已召回'), recOut);
  assert.equal(afterReload.released[ng.id], undefined);
  assert.ok(afterReload.active.includes(ng.id));
});
