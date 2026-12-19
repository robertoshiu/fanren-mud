import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { LINGJIE_GEAR_CHANCE, LINGJIE_BOSS_GEAR_CHANCE } from '../core/content/lingjie-gear.js';

const pureWorld = (seed = 42) => makeWorld({ pureLingjie: true, seed });

const countCorpses = (room) => room.inv.filter((o) => o.type === 'corpse');

// 1) 擊殺不會因缺少 common/beast-meat 原型而中斷：機關傀儡與野獸都能正常留下屍體、獎勵並移除實體。
test('v108 擊殺千竹機關傀與野獸不會因缺獸肉原型中斷，實體確實移除', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vkillpuppet', '殺傀測試', '20 20 20 20', '3');
  const p = c.player;
  goto(w, p, 'w-lingjie-mortal/dayan-bamboo-ridge');
  assert.equal(w.protos.has('common/beast-meat'), false, '純靈界沒有 common/beast-meat 原型（舊崩潰根因）');
  const oldChance = w.rng.chance;
  w.rng.chance = () => true; // 最壞情況：所有機率分支都中
  const puppet = w.clone('w-lingjie-mortal/bamboo-construct-puppet');
  assert.ok(puppet.has('machine'), '千竹機關傀標記為機關');
  puppet.moveTo(p.room());
  w.d.combat.die(puppet, p);
  assert.equal(puppet.dead, true);
  assert.equal(p.room().livings().includes(puppet), false, '被殺的機關傀已從房間移除');
  const corpses = countCorpses(p.room());
  assert.equal(corpses.length, 1, '屍體正常留在房間');
  const corpse = corpses[0];
  assert.ok(corpse.gold > 0, '機關傀掉靈石（核心折價）');
  assert.ok(corpse.inv.length > 0, '屍體不是空的');
  // 機關傀儡不算野獸：不吃 makeCorpse 的剝皮／割肉分支（自身掉落表另有獸皮材料不在此限）。
  assert.equal(corpse.inv.some((o) => o.protoId === 'common/beast-meat'), false, '不會硬掉不存在的獸肉');
  assert.ok(corpse.inv.some((o) => String(o.protoId || '').includes('w-lingjie-gear/')), '45% + ×1.5 的靈界裝備掉落池有骰中');

  // 一般野獸（獸肉原型不存在）：不會拋錯、屍體成形、靈石照掉。
  const wolf = w.clone('w-lingjie-mortal/spirit-wolf');
  wolf.moveTo(p.room());
  w.d.combat.die(wolf, p);
  assert.equal(wolf.dead, true);
  assert.equal(p.room().livings().includes(wolf), false);
  const wolfCorpse = countCorpses(p.room()).find((o) => o.name.startsWith(wolf.name));
  assert.ok(wolfCorpse, '野獸屍體留在房間');
  assert.ok(wolfCorpse.gold > 0, '野獸妖丹碎塊也能折成靈石');
  w.rng.chance = oldChance;
});

// 2) 已死亡對手不可再開戰（canAttack 防呆），避免卡在〈戰鬥中〉。
test('v108 canAttack 擋下已死亡對手', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vdeadguard', '屍體防呆', '20 20 20 20', '3');
  const p = c.player;
  goto(w, p, 'w-lingjie-mortal/spirit-spring-creek');
  const boar = w.clone('w-lingjie-mortal/wild-boar');
  boar.moveTo(p.room());
  boar.dead = true;
  assert.equal(w.d.combat.canAttack(p, boar, 'kill'), `${boar.name}已經倒下了。`);
  assert.equal(w.d.combat.canAttack(p, boar, 'fight'), `${boar.name}已經倒下了。`);
});

// 3) die() 內若有鉤子拋錯，finally 仍移除屍體怪（不留 t.dead === true 的殭屍）。
test('v108 die 結算拋錯仍以 finally 移除屍體怪', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vdieerr', '除錯測試', '20 20 20 20', '3');
  const p = c.player;
  goto(w, p, 'w-lingjie-mortal/spirit-spring-creek');
  const mob = w.clone('w-lingjie-mortal/lingtian-shushu');
  mob.moveTo(p.room());
  const origOnKill = w.d.quest.onKill;
  w.d.quest.onKill = () => { throw new Error('quest hook boom'); };
  try {
    assert.throws(() => w.d.combat.die(mob, p), /quest hook boom/);
  } finally {
    w.d.quest.onKill = origOnKill;
  }
  assert.equal(mob.dead, true);
  assert.equal(p.room().livings().includes(mob), false, '拋錯後仍移除屍體怪');
});

// 4) 掉裝率提高＋首領保底：全骰失敗時首領仍掉裝備、靈石加倍、至少一件物品。
test('v108 掉裝率提高、首領／精英保底與靈石', async () => {
  assert.equal(LINGJIE_GEAR_CHANCE, 0.45);
  assert.equal(LINGJIE_BOSS_GEAR_CHANCE, 0.95);
  const w = pureWorld();
  const c = await newChar(w, 'vguarantee', '保底測試', '20 20 20 20', '3');
  const p = c.player;
  goto(w, p, 'w-lingjie-mortal/low-spirit-mine');
  const boss = w.clone('w-lingjie-mortal/lingkuang-shikui');
  assert.equal(boss.rank, 'boss');
  assert.ok((boss.drops || []).some((d) => String(d.item).includes('w-lingjie-gear/')), '首領身上有靈界裝備池');
  boss.moveTo(p.room());
  const oldChance = w.rng.chance;
  w.rng.chance = () => false; // 所有掉落機率都不中
  w.d.combat.die(boss, p);
  w.rng.chance = oldChance;
  assert.equal(p.room().livings().includes(boss), false);
  const corpse = countCorpses(p.room()).find((o) => o.name.startsWith(boss.name));
  assert.ok(corpse, '首領屍體存在');
  assert.ok(corpse.gold >= Math.round(boss.level * 2), `首領靈石加權（${corpse.gold} ≥ ${boss.level * 2}）`);
  const gear = corpse.inv.filter((o) => w.d.items.isGear(o));
  assert.ok(gear.length >= 1, '首領全骰失敗仍保底掉一件裝備');
  assert.ok(corpse.inv.length >= 1, '屍體至少有 1 件物品');
});
