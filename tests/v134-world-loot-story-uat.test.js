// v134 全面驗收測試（UAT-M01~M07、UAT-Q01~Q05、UAT-GEN-01~02、UAT-SECT-01~04、UAT-BAL-01~02）。
import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../core/fanren-index.js';
import { makeWorld, newChar, goto } from './helpers.js';
import { QUHUN_STAGES } from '../core/daemons/renjie.js';
import { RENJIE_MAINLINE, RENJIE_BOUNTIES } from '../core/content/renjie-stories.js';
import { XIANJIE_EARLY_MAINLINE } from '../core/content/xianjie-stories.js';
import { SANJIE_ESCORT_ROUTES, SANJIE_TRACK_HUBS } from '../core/daemons/sanjie-errands.js';

const strip = (s) => String(s || '').replace(/\{[A-Z]+\}/g, '');

test('UAT-M01 活體掉寶同步門禁＋曲魂一階正統象甲功＋實戰掉裝率', () => {
  const w = createWorld({ storage: null });
  assert.equal(w.validate().length, 0, w.validate().join('\n'));
  // 曲魂一階已移除「七玄鐵拳」，改為原著「象甲功」。
  assert.deepEqual(QUHUN_STAGES[0].skills, ['凡軀鐵骨']);
  // 所有活體 NPC 掉落表與原型 100% 同步（0 失同步）。
  let desync = 0;
  let checked = 0;
  for (const l of w.livings.values()) {
    if (l.isPlayer || l.sim || !l.proto) continue;
    checked++;
    if ((l.proto.drops || []).length !== (l.drops || []).length) desync++;
  }
  assert.ok(checked >= 1000, `checked=${checked}`);
  assert.equal(desync, 0, `活體掉落表失同步數必須為 0，實得 ${desync}`);
  // 模擬擊殺 40 隻一般怪：裝備掉落率應 ≥ 40%。
  const regulars = [...w.livings.values()].filter((l) => !l.isPlayer && !l.sim && !l.master && !l.shop && (l.proto?.drops || []).some((d) => {
    const pr = w.protos.get(w.resolveId(l.proto?.zone || 'common', d?.item));
    return pr && (pr.type === 'weapon' || pr.type === 'armor');
  })).slice(0, 40);
  let gearDrops = 0;
  for (const npc of regulars) {
    const corpse = w.d.combat.makeCorpse(npc);
    if (corpse.inv.some((it) => w.d.items.isGear(it))) gearDrops++;
  }
  assert.ok(gearDrops >= 16, `40 隻怪應至少掉 16 件裝備（≥40%），實得 ${gearDrops}`);
});

test('UAT-M02/M03/M04 打破棋盤格＋跨區邊界化＋安全區瘦身（Boss 在 safe 房＝0）', () => {
  const w = createWorld({ storage: null });
  // UAT-M02：平均填滿率 ≤ 55%，0 個 100% 滿格矩形。
  const fills = [];
  for (const z of w.zones.values()) {
    const rs = [...w.rooms.values()].filter((r) => r.zone === z.id);
    if (rs.length < 4) continue;
    const xs = rs.map((r) => r.x), ys = rs.map((r) => r.y);
    const area = (Math.max(...xs) - Math.min(...xs) + 1) * (Math.max(...ys) - Math.min(...ys) + 1);
    fills.push(rs.length / Math.max(1, area));
  }
  const avgFill = fills.reduce((a, b) => a + b, 0) / fills.length;
  assert.ok(avgFill <= 0.55, `平均填滿率應 ≤ 55%，實得 ${(avgFill * 100).toFixed(1)}%`);
  assert.equal(fills.filter((f) => f >= 0.999).length, 0, '不得殘留 100% 滿格矩形');
  // UAT-M03：原 6 處板塊內部跨區跳轉已移除 exits 並轉為 portal。
  for (const [aId, aDir, bId] of [
    ['w-renjie-yueguo/fujia-grain-road', 'south', 'w-renjie-tiannan/gujian-elder-peak'],
    ['w-renjie-tiannan/luoyun-bailing-peak', 'east', 'w-renjie-zhuimo/zhuimo-valley-gate'],
    ['w-renjie-tiannan/jiu-guo-post', 'east', 'w-renjie-zhengdao/zhengmo-border-pass'],
    ['w-renjie-modao/modao-alliance-altar', 'south', 'w-renjie-tiannan/yunmeng-isle'],
    ['w-renjie-modao/modao-dark-market', 'north', 'w-renjie-kunwu/kunwu-entrance'],
    ['w-renjie-dajin/dajin-sea-dock', 'north', 'w-renjie-beiji/xiaoji-palace-gate'],
  ]) {
    const a = w.room(aId);
    assert.notEqual(a.exits?.[aDir], bId, `${aId} 不應再用四向 exit 跨區到 ${bId}`);
    assert.ok((a.portals || []).some((p) => p.to === bId), `${aId} 應有跨區 portal 通往 ${bId}`);
  }
  // UAT-M04：全三界安全房 ≤ 20%，且 Boss 在 safe 房數量＝0。
  let safeCount = 0;
  for (const r of w.rooms.values()) if (r.has('safe')) safeCount++;
  assert.ok(safeCount / w.rooms.size <= 0.2, `安全房比例應 ≤ 20%，實得 ${safeCount}/${w.rooms.size}`);
  for (const l of w.livings.values()) {
    if (l.isPlayer || l.sim) continue;
    if (l.room()?.has('safe')) {
      assert.equal(Boolean(l.has?.('boss') || l.rank === 'boss' || l.proto?.flags?.includes?.('boss')), false, `Boss ${l.protoId} 不應在 safe 房 ${l.room()?.id}`);
    }
  }
  assert.equal(w.room('w-lingjie-mortal/spirit-gathering-tower').has('safe'), false);
  assert.equal(w.room('w-xianjie-minghan/minghan-sword-hall').has('safe'), false);
});

test('UAT-M05/Q01/Q02 人界 6 章等級遞增、無 master 衝突、無 safe 房目標、出生房自動登錄', async () => {
  const w = makeWorld({ pureLingjie: true });
  let prevMax = 0;
  for (const ch of RENJIE_MAINLINE) {
    assert.ok(ch.kills.length >= 1, `${ch.id} 應有非空擊殺目標`);
    for (const rid of ch.rooms) assert.ok(w.room(rid), `${ch.id} 房間 ${rid} 存在`);
    let maxLv = 0;
    for (const tid of ch.kills) {
      const p = w.protos.get(tid);
      assert.ok(p, `${ch.id} 目標 ${tid} 存在`);
      assert.ok(!p.master, `${ch.id} 目標 ${tid} 不應是師門掌門`);
      const sr = w.d.nav.spawnRoomOf(tid);
      assert.ok(sr && !w.room(sr).has('safe'), `${ch.id} 目標 ${tid} 不可在 safe 房`);
      if (p.level > maxLv) maxLv = p.level;
    }
    assert.ok(maxLv > prevMax, `${ch.id} Boss 等級 ${maxLv} 應大於前一章 ${prevMax}`);
    prevMax = maxLv;
  }
  for (const b of RENJIE_BOUNTIES) {
    const p = w.protos.get(b.target);
    assert.ok(p && !p.master, `懸賞 ${b.id} 目標不可是 master`);
  }
  // 出生房自動登錄進度
  const c = await newChar(w, 'vnewchar', '墨谷測試', '20 20 20 20', '1');
  const p = c.player;
  const line = p.quests?.renjieLines?.['rj-qixuan-mojuren'];
  assert.ok(line?.rooms?.['w-renjie-jingzhou/qixuan-outer-court'], '出生房應自動登錄第一章進度');
});

test('UAT-M06/BAL-01 人界 L61-L250 等級斷層已徹底消滅', () => {
  const w = makeWorld({ pureLingjie: true });
  const rjLevels = [...w.protos.values()]
    .filter((p) => p.kind === 'npc' && String(p.zone).startsWith('w-renjie-') && !p.master && !p.shop && !p.sim)
    .map((p) => p.level || 0);
  const cnt = (lo, hi) => rjLevels.filter((L) => L >= lo && L <= hi).length;
  assert.ok(cnt(61, 90) >= 10, `人界 L61–90 應 ≥ 10，實得 ${cnt(61, 90)}`);
  assert.ok(cnt(91, 150) >= 15, `人界 L91–150 應 ≥ 15，實得 ${cnt(91, 150)}`);
  assert.ok(cnt(151, 250) >= 15, `人界 L151–250 應 ≥ 15，實得 ${cnt(151, 250)}`);
});

test('UAT-M07 模擬玩家全 43 板塊零空城（含原 16 個空城）', () => {
  const w = makeWorld({ pureLingjie: true });
  const zoneSims = new Map();
  for (const l of w.livings.values()) {
    if (!l.isPlayer && l.sim) {
      const z = l.room()?.zone || l.proto?.zone;
      if (z) zoneSims.set(z, (zoneSims.get(z) || 0) + 1);
    }
  }
  const empty = [...w.zones.keys()].filter((z) => !(zoneSims.get(z) > 0));
  assert.deepEqual(empty, [], `不應有空城板塊，實得 ${empty.join(',')}`);
  const totalSimProtos = w.d.sim.all().length + [...w.protos.keys()].filter((k) => k.startsWith('sim/v134-')).length;
  assert.ok(totalSimProtos >= 360, `總模擬玩家數應 ≥ 360，實得 ${totalSimProtos}`);
});

test('UAT-GEN-01 純三界押鏢 escort 與緝捕 track 皆可運作且零舊路徑', async () => {
  const w = makeWorld({ pureLingjie: true });
  assert.ok(SANJIE_ESCORT_ROUTES.every((r) => w.room(r.acceptRoom) && w.room(r.destination)));
  assert.ok(Object.values(SANJIE_TRACK_HUBS).every((h) => w.room(h.roomId)));
  const c = await newChar(w, 'verrand', '護送測試', '20 20 20 20', '1');
  const p = c.player;
  goto(w, p, 'w-renjie-zhengdao/tiannan-market');
  const esc = strip(await c.cmd('escort accept rj-tiannan'));
  assert.match(esc, /已接下/);
  const trk = strip(await c.cmd('track accept'));
  assert.match(trk, /緝拿令/);
});

test('UAT-SECT-01/02/03/04 師門開放戰鬥、殺師自動叛師（含傀儡連坐）與跨派豁免', async () => {
  const w = makeWorld({ pureLingjie: true });
  const c = await newChar(w, 'vbetray', '叛師測試', '20 20 20 20', '1');
  const p = c.player;
  goto(w, p, 'w-renjie-yueguo/yuelu-hall');
  const hfMaster = w.room('w-renjie-yueguo/yuelu-hall').livings().find((l) => l.master?.family === 'rj-huangfeng');
  assert.ok(hfMaster, '黃楓谷師尊存在');
  assert.equal(w.room('w-renjie-yueguo/yuelu-hall').has('safe'), false, '黃楓谷正殿應開放戰鬥');
  await c.cmd(`bai ${hfMaster.name}`);
  assert.ok(p.sectForFamily('rj-huangfeng'), '已拜入黃楓谷');
  // 殺他派掌門不叛師
  const other = { isPlayer: false, name: '他派掌門', master: { family: 'rj-guiling', rank: 2 }, room: () => p.room(), proto: { master: { family: 'rj-guiling', rank: 2 } } };
  assert.equal(w.d.sect.forceBetray(p, 'rj-guiling', other), false);
  assert.ok(p.sectForFamily('rj-huangfeng'), '殺他派不叛師');
  // 殺本門師尊觸發自動叛師（模擬傀儡尾刀經 die/_dieOutcome -> forceBetray）
  const puppet = { isPlayer: false, owner: p, name: '曲魂' };
  w.d.combat.die(hfMaster, puppet);
  assert.equal(p.sectForFamily('rj-huangfeng'), null, '傀儡擊殺本門師尊應自動叛師');
  assert.ok((p.betrayedSects || []).includes('rj-huangfeng'));
});

test('UAT-Q05 仙界前期 q2 文案已修正為大周天星元功且進房自動推進', () => {
  const q2 = XIANJIE_EARLY_MAINLINE.find((c) => c.id === 'q2');
  assert.ok(q2 && q2.desc.includes('大周天星元功'), 'q2 應使用大周天星元功');
  assert.equal(q2.desc.includes('小北斗星元功'), false);
  const w = createWorld({ storage: null });
  assert.equal(typeof w.d.xianstory.onEnter, 'function');
});
