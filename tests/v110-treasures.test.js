import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { LINGJIE_TREASURES } from '../core/content/lingjie-treasures.js';

const pureWorld = (seed = 42) => makeWorld({ pureLingjie: true, seed });

test('v110 原著通天靈寶／玄天之寶：22 件可裝備、皆有取得來源，玄天斬靈劍升格神兵', () => {
  const w = pureWorld();
  const list = Object.values(LINGJIE_TREASURES);
  assert.equal(list.length, 22);
  for (const def of list) {
    assert.ok(w.protos.has(def.id), `${def.name} 已注入`);
    const proto = w.protos.get(def.id);
    assert.ok(proto.weapon || proto.armor, `${def.name} 可裝備`);
    assert.equal(w.protos.has(proto.weapon ? proto.weapon.skill : '__none'), false, '兵器武功類別不查原型');
    assert.ok(w.d.skills.def(proto.weapon ? proto.weapon.skill : 'force'), `${def.name} 使用存在武功`);
    assert.ok(w.d.require.itemSource(def.id).length > 0, `${def.name} 有掉落來源`);
  }
  const xt = w.protos.get('w-lingjie-tianyuan/xuantian-zhanling-jian');
  assert.equal(xt.type, 'weapon');
  assert.deepEqual(xt.weapon, { skill: 'sword', damage: 700 });
  assert.deepEqual(w.validate(), [], '注入後世界驗證乾淨');
});

test('v110 六類兵器同時裝備：劍／刀／鞭／棍／法器／拳套並存，傷害主兵器 100%＋副兵器 25%', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vtreasure', '通天測試', '20 20 20 20', '3');
  const p = c.player;
  w.d.leveling.setLevel(p, 1688); // 統一 9 階：L1688 大乘（p.realm=8），玄天之寶級兵器需求元嬰以上
  const C = w.d.combat;
  const give = (protoId) => { const it = w.clone(protoId); it.moveTo(p); return it; };
  for (const [k, v] of Object.entries(p.equip)) if (v?.weapon) { v.equipped = null; delete p.equip[k]; }
  const items = [
    give('w-lingjie-treasure/qingzhu-fengyun-sword'),
    give('w-lingjie-treasure/qixing-yueren'),
    give('w-lingjie-treasure/xuantian-xianteng-bian'),
    give('w-lingjie-treasure/pingtian-chi'),
    give('w-lingjie-treasure/qiyan-shan'),
    give('w-lingjie-treasure/zhuque-huan'),
  ];
  for (const it of items) {
    const out = await c.cmd(`wield ${it.name}`);
    assert.match(out, /御起了/, `${it.name} 可裝備：${out.slice(0, 60)}`);
  }
  assert.equal(p.weapons().length, 6, '六類兵器並存');
  for (const slot of ['weapon_sword', 'weapon_blade', 'weapon_whip', 'weapon_staff', 'weapon_spells', 'weapon_unarmed']) {
    assert.ok(p.equip[slot], `${slot} 已裝備`);
  }
  const cats = [...w.d.skills.attackCats(p)].sort();
  for (const cat of ['blade', 'spells', 'staff', 'sword', 'unarmed', 'whip']) assert.ok(cats.includes(cat), `解鎖 ${cat}`);
  // 主兵器青竹蜂雲劍 420；其餘五把折算 25%，總倍率上限 2 倍。
  const I = w.d.items;
  const main = I.weaponDamage(items[0]);
  const extras = items.slice(1).reduce((s, it) => s + I.weaponDamage(it), 0);
  const expected = Math.min(main * 2, main + extras * 0.25);
  const one = C.baseDamage(p, 'spells', true); // 空手基準
  const all = C.baseDamage(p, 'spells');
  assert.ok(all > one, '多兵器提高傷害');
  assert.ok(Math.abs((all - one) - expected) < 1e-6, `多兵器加權傷害（期望 ${expected}，實得 ${all - one}）`);
  // 法體共鳴：鞭／棍同樣吃共鳴增傷（v106 已納入）。
  p.fanren.body.tiLevel = Math.round(w.d.leveling.levelOf(p));
  const mult = w.d.body.outgoingMultiplier(p, {}, 'whip');
  assert.ok(mult >= 1, '鞭吃法體倍率');
});

test('v110 通天靈寶可實際擊殺取得：首領屍體抽到寶物', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vlootloot', '奪寶測試', '20 20 20 20', '3');
  const p = c.player;
  goto(w, p, 'w-lingjie-tianyuan/ice-phoenix-peak');
  const boss = w.clone('w-lingjie-tianyuan/ice-phoenix-echo');
  boss.moveTo(p.room());
  const old = w.rng.chance;
  w.rng.chance = () => true;
  w.d.combat.die(boss, p);
  w.rng.chance = old;
  const roomCorpse = p.room().inv.find((o) => o.type === 'corpse' && o.name.startsWith(boss.name));
  assert.ok(roomCorpse, '首領屍體存在');
  const ids = new Set(Object.values(LINGJIE_TREASURES).map((d) => d.id));
  assert.ok(roomCorpse.inv.some((o) => ids.has(o.protoId)), '全骰中時屍體含通天靈寶');
});
