import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { LINGJIE_GEAR, LINGJIE_GEAR_BANDS, lingjieGearBand } from '../core/content/lingjie-gear.js';

const pureWorld = (seed = 42) => makeWorld({ pureLingjie: true, seed });

// 1) 師門基本功：師尊除了內功與本派特殊武學，也要教通用基本功與每門藝術的 cats（含基本法術 spells）。
test('v106 靈界師尊 teaches 補齊基本功夫與基本法術', () => {
  const w = pureWorld();
  const S = w.d.skills;
  const masters = [...w.protos.values()].filter((p) => p.kind === 'npc' && p.master && String(p.zone || '').startsWith('w-lingjie'));
  assert.ok(masters.length >= 22, `靈界師尊至少 22 位（實得 ${masters.length}）`);
  for (const m of masters) {
    for (const basic of ['force', 'dodge', 'parry']) assert.ok(m.master.teaches[basic] > 0, `${m.id} 教基本功 ${basic}`);
    const arts = Object.keys(m.master.teaches).filter((k) => S.def(k)?.type === 'special');
    assert.ok(arts.length > 0, `${m.id} 至少教一門本派藝術`);
    for (const art of arts) {
      for (const cat of S.def(art)?.cats || []) {
        if (S.def(cat)?.type === 'basic') assert.ok(m.master.teaches[cat] > 0, `${m.id} 教 ${art} 也教基本功 ${cat}`);
      }
    }
  }
  const spellMasters = masters.filter((m) => (m.master.teaches.spells || 0) > 0);
  assert.ok(spellMasters.length >= 10, `多數師尊教基本法術 spells（實得 ${spellMasters.length}）`);
  assert.equal(S.def('spells')?.type, 'basic');
  assert.deepEqual(w.validate(), [], 'teaches 內每個技能 id 都存在');
});

// 2) 靈界分級裝備掉落：88 件法器／防具（含護手）／飾品原型注入，依靈界境界帶分配給可擊殺怪與首領。
test('v106 靈界分級裝備掉落注入：七帶法器／防具／飾品皆有來源', () => {
  const w = pureWorld();
  const gear = Object.values(LINGJIE_GEAR);
  assert.equal(LINGJIE_GEAR_BANDS.length, 8, 'E-03 起「練氣～築基」拆成兩帶');
  assert.equal(gear.length, 8 * 11, '每帶 6 法器 + 5 防具飾品（含護手）');
  for (const g of gear) {
    assert.ok(w.protos.has(g.id), `裝備原型 ${g.id} 已注入 world.protos`);
    assert.equal(typeof (g.weapon?.damage ?? g.armor?.ac), 'number', `${g.id} 有實際數值`);
    if (g.weapon) assert.ok(w.d.skills.def(g.weapon.skill)?.type === 'basic', `${g.id} 使用存在的基本武功`);
  }
  const dropped = new Map();
  let counted = 0;
  for (const p of w.protos.values()) {
    if (p.kind !== 'npc' || !String(p.zone || '').startsWith('w-lingjie')) continue;
    for (const d of p.drops || []) {
      const id = w.resolveId(p.zone, d.item);
      if (!String(id).startsWith('w-lingjie-gear/')) continue;
      dropped.set(id, (dropped.get(id) || 0) + 1);
      counted++;
      assert.equal(lingjieGearBand(LINGJIE_GEAR[String(id).replace('w-lingjie-gear/', '')].dropLevel).key, lingjieGearBand(p.level || 1).key, `${id} 落在同境界帶`);
    }
  }
  assert.equal(dropped.size, gear.length, '每件靈界裝備至少有一個掉落來源');
  assert.ok(counted >= 70, `裝備掉落來源至少 70 筆（實得 ${counted}）`);
  // 首領（boss／leader／elite）也要掉同帶裝備。
  const boss = [...w.protos.values()].find((p) => p.kind === 'npc' && String(p.zone || '').startsWith('w-lingjie') && (p.flags || []).includes('boss') && !p.master);
  assert.ok(boss, '存在可擊殺首領');
  assert.ok((boss.drops || []).some((d) => String(w.resolveId(boss.zone, d.item)).startsWith('w-lingjie-gear/')), `${boss.id} 掉靈界裝備`);
  assert.deepEqual(w.validate(), [], '注入後世界參照仍乾淨');
});

// 3) 死亡同區安全地帶復生，不再一律送回飛昇台；同區沒有安全點才退回 p.recall。
test('v106 死亡後在同區安全地帶復生，不一律回飛昇台', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vrevive', '試死者', '20 20 20 20', '3');
  const p = c.player;
  goto(w, p, 'w-lingjie-mortal/spirit-spring-creek');
  p.deaths = 0;
  w.d.death.playerDie(p, null);
  assert.equal(p.lastDeathRoom, 'w-lingjie-mortal/spirit-spring-creek');
  assert.equal(p.lastDeathZone, 'w-lingjie-mortal');
  assert.equal(p.ghost, true);
  w.d.death.revive(p);
  assert.equal(p.ghost, false);
  assert.equal(p.room().zone, 'w-lingjie-mortal', '同區復生');
  assert.ok(p.room().has('safe'), '復生點必須是安全地帶');
  assert.equal(p.room().id, 'w-lingjie-mortal/border-inn', '同區最近 city／teleport 安全點');

  // 飛昇檔（p.recall＝飛昇台）：在天淵非安全歷練房陣亡，不再回飛昇台，改在同區安全地帶。
  p.recall = 'w-lingjie-tianyuan/feisheng-platform';
  const field = [...w.rooms.values()].find((r) => r.zone === 'w-lingjie-tianyuan' && !r.has('safe'));
  assert.ok(field, '天淵有非安全歷練房');
  goto(w, p, field.id);
  p.ghost = false;
  w.d.death.playerDie(p, null);
  w.d.death.revive(p);
  assert.notEqual(p.room().id, 'w-lingjie-tianyuan/feisheng-platform', '不再一律回飛昇台');
  assert.equal(p.room().zone, 'w-lingjie-tianyuan', '留在死亡同區');
  assert.ok(p.room().has('safe'), '同區安全地帶');

  // 同區查無安全點 → 退回 p.recall。
  p.lastDeathZone = 'w-lingjie-nowhere';
  p.ghost = true;
  w.d.death.revive(p);
  assert.equal(p.room().id, p.recall, '同區沒有安全點才退回 p.recall');
});

// 4) 法體共鳴：鞭、棍也吃近戰共鳴增傷；體修不再覆寫主等級。
test('v106 法體共鳴納入鞭棍，體修不覆寫主等級', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vresonance', '體修介面', '20 20 20 20', '3');
  const p = c.player;
  const B = w.d.body;
  const b = B.ensure(p);
  b.tiLevel = 100;
  assert.equal(B.syncMain(p), 1);
  assert.equal(p.level, 1, '體修 L100 也不覆寫主等級');
  assert.equal(B.school(p).id, 'pure_ti');
  // 主等級 L1000、體修 L1000 → 比例 1、共鳴 ×1.25。
  p.level = 1000; b.tiLevel = 1000;
  const m = B.modifiers(p);
  assert.equal(m.school, 'dual');
  assert.equal(m.resonance, true);
  assert.ok(Math.abs(m.resonanceBonus - 1.25) < 1e-12);
  for (const cat of ['spells', 'unarmed', 'sword', 'blade', 'whip', 'staff']) {
    assert.ok(Math.abs(B.outgoingMultiplier(p, {}, cat) - m.resonanceBonus) < 1e-12, `${cat} 乘共鳴增傷`);
  }
  // 純法修同樣吃法器增傷（whip／staff 不再漏乘）。
  b.tiLevel = 100;
  for (const cat of ['sword', 'blade', 'unarmed', 'whip', 'staff']) {
    assert.ok(Math.abs(B.outgoingMultiplier(p, {}, cat) - 1.2) < 1e-12, `純法修 ${cat} ×1.2`);
  }
  assert.ok(Math.abs(B.outgoingMultiplier(p, {}, 'spells') - 1.2) < 1e-12);
});
