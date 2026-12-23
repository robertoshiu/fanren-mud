import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto, befriend } from './helpers.js';
import { RENJIE_ZONE_DEFS } from '../core/content/renjie-world.js';
import { DIANFENG_TIERS } from '../core/daemons/partner.js';
const strip = (t) => String(t).replace(/\{[A-Z]+\}/g, '');

test('v140 顛鳳培元功五重階梯與練氣期修煉／芥子空間 L20+', async () => {
  assert.deepEqual(DIANFENG_TIERS.map((t) => [t.level, t.pct]), [[20, 0.06], [230, 0.12], [459, 0.18], [666, 0.25], [987, 0.35]]);
  const w = makeWorld({ pureLingjie: true, seed: 140 });
  const c = await newChar(w, 'vdfaa', '練氣雙修', '20 20 20 20', '3');
  const p = c.player;
  c.s.rateLimited = () => false;
  w.d.lingjie.installRenjie();
  const { leveling: Lw, fanren: F, partner: PF, pocket: PK } = w.d;
  Lw.setLevel(p, 20);
  F.grantItem(p, 'renjie/dianfeng-peiyuan-gong-yujian', 1);
  assert.match(strip(await c.cmd('partner learn')), /已修成《顛鳳培元功》.*第 1 重.*6%/);
  assert.equal(PK.stageOf(p), 1, '練氣 L20 修成顛鳳即解鎖一階芥子空間');
  goto(w, p, 'w-renjie-jingzhou/mo-mansion');
  assert.match((await befriend(w, c, '墨玉珠')), /雙修結侶/);
  assert.match(strip(await c.cmd('partner release 墨玉珠 pocket')), /./);
  assert.equal(PF.bonus(p).tier, 1);
  const enter = strip(await c.cmd('pocket enter'));
  assert.doesNotMatch(enter, /尚未解鎖/);
});

test('v140 玉簡人界前期來源：墨府／太南谷口／燕家堡外圍', async () => {
  const zone = RENJIE_ZONE_DEFS.find((z) => z.id === 'w-renjie-jingzhou');
  for (const [room, key] of [['mo-mansion', 'mo-mansion-guard'], ['tainan-gate', 'tainan-road-blocker'], ['yanjia-outer-post', 'yanjia-outer-patrol']]) {
    const npc = zone.npcs[key];
    assert.ok(npc, key);
    assert.ok(npc.drops.some((d) => d.item === 'renjie/dianfeng-peiyuan-gong-yujian'), `${key} 掉落玉簡`);
    assert.ok(npc.level <= 30, '練氣期可打');
    assert.ok(zone.rooms[room].spawns.some((s) => s.npc === key));
  }
});

test('v140 太南小會坊市 NPC 事件：玉簡掮客・老七 → 備料交付 → 取得玉簡並可 L20 修煉', async () => {
  const w = makeWorld({ pureLingjie: true, seed: 142 });
  const c = await newChar(w, 'vdfcc', '坊市奇緣', '20 20 20 20', '3');
  const p = c.player;
  c.s.rateLimited = () => false;
  w.d.lingjie.installRenjie();
  const { leveling: Lw, fanren: F } = w.d;
  Lw.setLevel(p, 20);
  goto(w, p, 'w-renjie-jingzhou/tainan-market');
  let out = strip(await c.cmd('ask 老七 about 玉簡'));
  assert.match(out, /舊簡奇緣|金創藥/);
  assert.equal(p.partner.jadeEvent, 'offered');
  out = strip(await c.cmd('ask 老七 about 玉簡'));
  assert.match(out, /沒備齊/);
  assert.equal(F.countItem(p, 'renjie/dianfeng-peiyuan-gong-yujian'), 0);
  F.grantItem(p, 'common/salve', 3);
  F.grantItem(p, 'common/neili-pill', 2);
  out = strip(await c.cmd('ask 老七 about 玉簡'));
  assert.match(out, /舊簡奇緣.*完成/);
  assert.equal(p.partner.jadeEvent, 'done');
  assert.equal(F.countItem(p, 'renjie/dianfeng-peiyuan-gong-yujian'), 1);
  assert.equal(F.countItem(p, 'common/salve'), 0);
  assert.match(strip(await c.cmd('partner learn')), /已修成《顛鳳培元功》/);
  assert.equal(F.countItem(p, 'renjie/dianfeng-peiyuan-gong-yujian'), 0);
  // 每角限一次
  await c.cmd('ask 老七 about 玉簡');
  assert.equal(F.countItem(p, 'renjie/dianfeng-peiyuan-gong-yujian'), 0);
});
