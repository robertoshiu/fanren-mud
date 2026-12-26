// v149：洞主升級後，駐守護衛的等級與實戰能力跟著提升。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar } from './helpers.js';

test('v149 護衛隨洞主等級提升：武功、傷害、內力、氣血與洞口防禦一起長', async () => {
  const w = makeWorld({ pureLingjie: true, seed: 149 });
  const c = await newChar(w, 'guardlevel', '洞主');
  const p = c.player;
  p.level = 500;
  p.gold = 1e6;
  const D = w.d.cave;
  w.d.move.teleport(p, [...w.rooms.values()].find((r) => r.zone.startsWith('w-renjie-') && D.canEstablishHere(p, r).ok));
  await c.cmd('cave open 甲洞');
  const cave = D.ensureData(p).list[0];
  const gate = w.room(w.room(cave.anchorRoomId).caveExits[cave.attachDir]);
  const guard = () => gate.livings().find((l) => l.caveGuardOwner === p.id);
  const stats = (l) => [l.level, l.skills.unarmed, l.dmgBonus, l.maxNeili, l.maxHp];
  const want = (lv) => [lv, lv, Math.round(lv * 0.4), lv * 10, Math.max(2000, lv * 45)];
  assert.deepEqual(stats(guard()), want(450));
  const ward = gate.wardPower;

  p.level = 1500;
  w.advance(4); // 不下任何指令，一次心跳後就跟上
  assert.deepEqual(stats(guard()), want(1350));
  assert.equal(cave.guards[0].level, 1350);
  assert.ok(gate.wardPower > ward, '洞口禁制也跟著洞主等級');

  // 交戰中不抽換，打完再升
  const foe = [...w.livings].find((l) => l.sim && l.env);
  foe.moveTo(gate);
  const fighting = guard();
  w.d.combat.startFight(fighting, foe, 'kill');
  fighting.hp = fighting.maxHp;
  p.level = 2000;
  D.followOwnerLevel(p);
  assert.equal(guard(), fighting);
  w.d.combat.stopAll(fighting);
  foe.moveTo(w.room(cave.anchorRoomId));
  D.followOwnerLevel(p);
  assert.deepEqual(stats(guard()), want(1800));
  assert.equal(gate.livings().filter((l) => l.caveGuardOwner === p.id).length, 1, '沒有多出一尊');
});
