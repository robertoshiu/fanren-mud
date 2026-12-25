import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto, befriend } from './helpers.js';
import { strip } from '../core/text.js';

function spawnDummy(w, room, p, hp = 5000000) {
  const foe = w.clone('w-lingjie-mortal/grain-sparrow');
  foe.name = '試煉木樁妖';
  foe.level = 1500;
  foe.bonusHp = hp;
  foe.hp = hp;
  foe.moveTo(room);
  p.targets = [foe];
  foe.targets = [p];
  p.killers?.add?.(foe);
  foe.killers?.add?.(p);
  return foe;
}

test('UAT-1：曲魂（1槽）＋天都屍／蟹道人（2槽）＋五子同心魔（3槽）單回合各自出招且曲魂擋 30% 傷害', async () => {
  const w = makeWorld({ pureLingjie: true });
  const c = await newChar(w, 'uatone', '協戰一號', '20 20 20 20', '3');
  const p = c.player;
  w.d.leveling.setLevel(p, 1950);
  goto(w, p, 'w-lingjie-tianyuan/tianyuan-elder-hall');
  p.bonusHp = 50000;
  p.hp = 50000;
  w.d.fanren.grantItem(p, 'wuzi-tongxinmo-manual', 1);

  const d1 = await c.cmd('deploy 1 曲魂');
  const d2 = await c.cmd('deploy 2 天都屍');
  const d3 = await c.cmd('deploy 3 五子同心魔');
  assert.match(d1, /第 1 槽部署【曲魂】/);
  assert.match(d2, /第 2 槽部署【天都屍】/);
  assert.match(d3, /第 3 槽部署【五子同心魔】/);

  const foe = spawnDummy(w, p.room(), p);
  c.clear();

  const beforeHp = foe.hp;
  const acted = w.d.combat.deployedEntityRound(p);
  assert.equal(acted, true);
  const out = c.text();
  assert.match(out, /【曲魂・凡軀鐵屍】/);
  assert.match(out, /【傀儡】天都屍/);
  assert.match(out, /【化身】五子同心魔（第 3 槽・L\d+.*）.*施展「(?:五魔合體|陰寒魔爪|五童魔嘯|魔幡困敵|乾藍冰焰|風離冰焰|黑水冰焰|玄玉寒焰|陰煞寒焰|五色寒焰魔陣)」/);
  assert.ok(foe.hp < beforeHp, '三槽皆出招應扣減目標氣血');

  // 第 2 槽換成蟹道人，確認偽仙傀儡輪替原著招式「金色電弧／金蟹巨鉗」
  const d2x = await c.cmd('deploy 2 蟹道人');
  assert.match(d2x, /第 2 槽部署【蟹道人】/);
  const foe2 = spawnDummy(w, p.room(), p);
  c.clear();
  w.d.combat.deployedEntityRound(p);
  const outX = c.text();
  assert.match(outX, /【傀儡】蟹道人.*(?:金色電弧|金蟹巨鉗)/);

  // 驗證曲魂受擊護主：扣除曲魂 HP 並替主角擋下 30% 傷害
  const qHpBefore = w.d.renjie._quhunSlot(p).slot.hp;
  const pHpBefore = p.hp;
  c.clear();
  w.d.combat.receiveDamage(p, 1000, foe2);
  const guardOut = c.text();
  assert.match(guardOut, /【曲魂護主】/);
  const dmgTaken = pHpBefore - p.hp;
  const qHpAfter = w.d.renjie._quhunSlot(p).slot.hp;
  const qAbsorbed = qHpBefore - qHpAfter;
  assert.ok(qAbsorbed > 0 && qAbsorbed <= 300, `曲魂應扣除承傷 HP，實扣 ${qAbsorbed}`);
  assert.ok(dmgTaken <= 700, `主角承傷應因曲魂擋傷降低（實傷 ${dmgTaken}）`);
});

test('UAT-2：隨行 5 位道侶每回合隨機出手最多 2 次，後備與放飛道侶不出手', async () => {
  const w = makeWorld({ pureLingjie: true });
  const c = await newChar(w, 'uattwo', '協戰二號', '20 20 20 20', '3');
  const p = c.player;
  w.d.leveling.setLevel(p, 1050);
  w.d.partner.ensure(p).learned = true; // 第五重（L987+）75% 觸發，無引龍訣

  await befriend(w, c, '南宮婉');
  await befriend(w, c, '紫靈');
  await befriend(w, c, '銀月');
  await befriend(w, c, '冰鳳');
  await befriend(w, c, '凌玉靈'); // 5 位隨行
  await befriend(w, c, '梅凝');   // 第 6 位進後備欄
  await befriend(w, c, '陳巧倩'); // 第 7 位進後備欄
  const relRes = await c.cmd('partner release 陳巧倩 station here');
  assert.match(relRes, /放飛駐守/);

  goto(w, p, 'w-lingjie-tianyuan/tianyuan-elder-hall');
  const foe = spawnDummy(w, p.room(), p);

  const hitters = [];
  for (let i = 0; i < 12; i++) {
    c.clear();
    w.d.combat.deployedEntityRound(p);
    const out = c.text();
    const lines = out.split('\n').filter((l) => l.includes('【道侶協戰】'));
    assert.ok(lines.length <= 2, `第 ${i + 1} 回合最多 2 位出手（實際出手 ${lines.length} 次）`);
    assert.equal(out.includes('梅凝'), false, '後備道侶梅凝不得出手');
    assert.equal(out.includes('陳巧倩'), false, '放飛道侶陳巧倩不得出手');
    hitters.push(...lines);
  }
  assert.ok(hitters.length >= 3, `12 回合內應多次觸發道侶協戰（實際 ${hitters.length} 次）`);
  const seenNames = new Set(['南宮婉', '紫靈', '銀月', '冰鳳', '凌玉靈'].filter((n) => hitters.some((h) => h.includes(n))));
  assert.ok(seenNames.size >= 3, `5 位隨行道侶應隨機輪番出手（實際登場：${[...seenNames].join('、')}）`);

  // 修成《引龍訣》後每回合 100% 必有道侶出手
  p.partner.yinlongLearned = true;
  for (let i = 0; i < 5; i++) {
    c.clear();
    w.d.combat.deployedEntityRound(p);
    const out = c.text();
    assert.ok(/【(?:道侶協戰|龍鳳和鳴・雙修合擊)】/.test(out), `龍鳳和鳴後第 ${i + 1} 回合必有道侶出手`);
  }
});

test('UAT-3：avatar mode 替劫令傀儡／曲魂／五子傷害降為 7 成；HP 歸零時停止出手', async () => {
  const w = makeWorld({ pureLingjie: true });
  const c = await newChar(w, 'uatthree', '協戰三號', '20 20 20 20', '3');
  const p = c.player;
  w.d.leveling.setLevel(p, 1950);
  goto(w, p, 'w-lingjie-tianyuan/tianyuan-elder-hall');
  w.d.fanren.grantItem(p, 'wuzi-tongxinmo-manual', 1);

  await c.cmd('deploy 1 曲魂');
  await c.cmd('deploy 2 蟹道人');
  await c.cmd('deploy 3 五子同心魔');
  const foe = spawnDummy(w, p.room(), p);

  // 攻伐基準
  await c.cmd('avatar mode 攻伐');
  const atkQ = w.d.renjie.quhunAuto(p, foe, w.d.combat).dmg;
  const atkP = w.d.fanren.puppetAuto(p, foe, w.d.combat)[0].dmg;
  const atkW = w.d.fanren.wuziAuto(p, foe, w.d.combat).dmg;

  // 切換替劫後皆為 0.7 倍
  const modeOut = await c.cmd('avatar mode 替劫');
  assert.match(modeOut, /avatarMode=替劫/);
  const defQ = w.d.renjie.quhunAuto(p, foe, w.d.combat).dmg;
  const defP = w.d.fanren.puppetAuto(p, foe, w.d.combat)[0].dmg;
  const defW = w.d.fanren.wuziAuto(p, foe, w.d.combat).dmg;

  assert.ok(Math.abs(defQ / atkQ - 0.7) < 0.02, `曲魂替劫應為 7 成（${defQ}/${atkQ}）`);
  assert.ok(Math.abs(defP / atkP - 0.7) < 0.02, `傀儡替劫應為 7 成（${defP}/${atkP}）`);
  assert.ok(Math.abs(defW / atkW - 0.7) < 0.02, `五子替劫應為 7 成（${defW}/${atkW}）`);

  // 三槽 HP 歸零後應停止造成傷害，只輸出暫退溫養／休整提示
  for (const s of p.fanren.slots) if (s) s.hp = 0;
  p.targets = [foe];
  foe.targets = [p];
  c.clear();
  const hpBefore = foe.hp;
  const acted = w.d.combat.deployedEntityRound(p);
  const zeroOut = c.text();
  assert.equal(acted, false, '三槽皆空血時不應判定造成傷害出手');
  assert.equal(foe.hp, hpBefore, '空血傀儡與曲魂不得扣敵人血量');
  assert.match(zeroOut, /曲魂煞氣耗盡，暫退一旁溫養/);
  assert.match(zeroOut, /靈力耗盡，暫伏一旁休整/);
  assert.match(zeroOut, /魔元耗盡，暫伏於魔匣中溫養/);
});
