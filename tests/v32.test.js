import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';

const strip = (t) => t.replace(/\{[A-Z]+\}/g, '');

async function hero(w) {
  const c = await newChar(w);
  const p = c.player;
  p.exp = 500000;
  for (const k of ['sword', 'blade', 'whip', 'staff', 'dodge', 'parry', 'force', 'unarmed']) p.skills[k] = 80;
  return { c, p };
}

test('打坐：內力上限的上限是有效內功×10×2，每次打坐提升的內力上限也是兩倍', async () => {
  const w = makeWorld();
  const { p } = await hero(w);
  const Cu = w.d.cultivate;
  const S = w.d.skills;
  assert.equal(Cu.DAZUO_MULT, 2);
  assert.equal(Cu.forceCap(p), Math.floor(S.eff(p, 'force') * 10 * 2));
  goto(w, p, 'village/woods');
  for (const o of p.room().livings()) if (o !== p) w.removeLiving(o);
  p.maxNeili = 100;
  p.neili = 100;
  p.hp = p.maxHp;
  Cu.dazuo(p, 60);
  w.advance(6);
  assert.equal(p.maxNeili, 100 + Math.floor(60 / 30) * 2, '60 點氣血：上限 +4（原本 +2）');
});

test('學功夫的技能點是原本的三倍：learn、practice、study', async () => {
  const w = makeWorld();
  const S = w.d.skills;
  assert.equal(S.LEARN_MULT, 3);
  // 讀書：同一個亂數種子下，技能點正好是不加倍時的三倍
  const run = async (mult) => {
    const ww = makeWorld();
    ww.d.skills.LEARN_MULT = mult;
    const { c, p } = await hero(ww);
    p.skills.literate = 50;
    ww.clone('common/sword-manual').moveTo(p);
    p.skills.sword = 0;
    p.pts.sword = 0;
    p.jing = p.maxJing;
    await c.cmd('study 劍譜 1');
    let total = p.pts.sword || 0;
    for (let lv = 0; lv < p.skills.sword; lv++) total += ww.d.skills.need(lv);
    return total;
  };
  const one = await run(1);
  const three = await run(3);
  assert.equal(three, one * 3, `study ${one} → ${three}`);
});

test('六類兵器可同時御使：劍刀鞭槍各佔一槽，同類再換只替換該槽；指定左右手仍走舊槽', async () => {
  const w = makeWorld();
  const { c, p } = await hero(w);
  const give = (id) => { const it = w.clone(id); it.moveTo(p); return it; };
  const reset = async () => { await c.cmd('remove all'); };
  give('common/steel-sword'); give('common/steel-saber'); give('common/leather-whip'); give('common/steel-spear');
  await c.cmd('wield 精鋼劍');
  await c.cmd('wield 精鋼刀');
  await c.cmd('wield 牛皮鞭');
  await c.cmd('wield 鋼槍');
  assert.equal(p.weapons().length, 4, '劍、刀、鞭、槍四類並存');
  assert.ok(p.equip.weapon_sword && p.equip.weapon_blade && p.equip.weapon_whip && p.equip.weapon_staff);
  const cats = [...w.d.skills.attackCats(p)].sort();
  for (const cat of ['blade', 'staff', 'sword', 'whip', 'unarmed']) assert.ok(cats.includes(cat), `已解鎖 ${cat}`);
  // 同類再裝 → 只替換該類舊兵器
  const s2 = w.clone('common/iron-sword'); s2.moveTo(p);
  await c.cmd('wield 鐵劍');
  assert.equal(p.equip.weapon_sword, s2);
  assert.equal(p.weapons().length, 4, '同類替換不影響其他類');
  await reset();
  assert.equal(p.weapons().length, 0);
  // 指定左右手仍走舊 weapon／offhand 槽
  await c.cmd('wield 精鋼劍');
  await c.cmd('wield 精鋼刀 左手');
  assert.equal(p.equip.weapon_sword?.name, '精鋼劍');
  assert.equal(p.equip.offhand?.name, '精鋼刀');
  assert.equal(p.weapons().length, 2);
});

test('戰鬥中自然提升的技能點是原本的五倍（打中、閃開、架開）', async () => {
  const run = async (mult) => {
    const w = makeWorld({ seed: 11 });
    w.d.skills.COMBAT_MULT = mult;
    const { p } = await hero(w);
    goto(w, p, 'village/woods');
    for (const o of p.room().livings()) if (o !== p) w.removeLiving(o);
    const foe = w.clone('village/wild-boar');
    foe.moveTo(p.room());
    const pts = () => ['unarmed', 'dodge', 'parry'].reduce((s, k) => {
      let t = p.pts[k] || 0;
      for (let lv = 0; lv < (p.skills[k] || 0); lv++) t += w.d.skills.need(lv);
      return s + t;
    }, 0);
    const before = pts();
    for (let i = 0; i < 200; i++) {
      p.hp = p.maxHp;
      foe.hp = foe.maxHp;
      foe.unconscious = 0;
      w.d.combat.attack(p, foe);
      w.d.combat.attack(foe, p);
    }
    return pts() - before;
  };
  assert.equal(makeWorld().d.skills.COMBAT_MULT, 5);
  const one = await run(1);
  const five = await run(5);
  assert.ok(one > 0);
  assert.equal(five, one * 5, `${one} → ${five}`);
});

// 某門功夫目前累積的總技能點（含已升的等級）
function totalPts(w, p, k) {
  let t = p.pts[k] || 0;
  for (let lv = 0; lv < (p.skills[k] || 0); lv++) t += w.d.skills.need(lv);
  return t;
}

test('特殊功夫在戰鬥中也會提升（出招用的、閃開與架開時應對的那一門），一樣五倍；不會超過基本功', async () => {
  const run = async (mult) => {
    const w = makeWorld({ seed: 13 });
    w.d.skills.COMBAT_MULT = mult;
    const { c, p } = await hero(w);
    Object.assign(p.skills, { sword: 120, dodge: 120, parry: 120, 'starlight-sword': 40, 'knight-step': 40 });
    w.clone('common/steel-sword').moveTo(p);
    await c.cmd('wield 精鋼劍');
    await c.cmd('enable sword starlight-sword');
    await c.cmd('enable parry starlight-sword');
    await c.cmd('enable dodge knight-step');
    goto(w, p, 'village/woods');
    for (const o of p.room().livings()) if (o !== p) w.removeLiving(o);
    const foe = w.clone('village/wild-boar');
    foe.moveTo(p.room());
    const keys = ['starlight-sword', 'knight-step'];
    const before = keys.map((k) => totalPts(w, p, k));
    // 100 回合：累積點數不會讓基本功或特殊功升級（升級會改變閃避率與 RNG 流程），才能精確比較五倍。
    for (let i = 0; i < 100; i++) {
      p.hp = p.maxHp;
      // 不讓野豬被打死：避免五倍組因基本劍法升級、傷害不同而改變後續 RNG 流程（只比較技能點數倍率）
      foe.hp = 1e9;
      foe.unconscious = 0;
      w.d.combat.attack(p, foe);
      w.d.combat.attack(foe, p);
    }
    return keys.map((k, i) => totalPts(w, p, k) - before[i]);
  };
  const one = await run(1);
  const five = await run(5);
  assert.ok(one.every((x) => x > 0), `出招與閃避的特殊功都有長進 ${one}`);
  assert.deepEqual(five, one.map((x) => x * 5), `五倍 ${one} → ${five}`);
  // 特殊功夫不會練到超過基本功
  const w = makeWorld();
  const { p } = await hero(w);
  Object.assign(p.skills, { sword: 50, 'starlight-sword': 50 });
  const pts0 = totalPts(w, p, 'starlight-sword');
  w.d.combat.combatGain(p, 'sword', 'starlight-sword', 100);
  assert.equal(totalPts(w, p, 'starlight-sword'), pts0, '基本功不比它高就練不上去');
  assert.ok(totalPts(w, p, 'sword') > 0);
});

test('切磋後的指點：基本功與特殊功都是五倍', async () => {
  const run = async (mult) => {
    const w = makeWorld({ seed: 17 });
    w.d.skills.COMBAT_MULT = mult;
    const { p } = await hero(w);
    Object.assign(p.skills, { sword: 120, dodge: 120, 'starlight-sword': 40, 'knight-step': 40 });
    p.enabled = { sword: 'starlight-sword', dodge: 'knight-step' };
    p.equip.weapon = w.clone('common/steel-sword');
    p.equip.weapon.moveTo(p);
    p.equip.weapon.equipped = 'weapon';
    const npc = w.clone('village/wild-boar');
    const keys = ['sword', 'starlight-sword', 'dodge', 'knight-step'];
    const before = keys.map((k) => totalPts(w, p, k));
    w.d.combat.sparReward(p, npc, 30, true);
    return keys.map((k, i) => totalPts(w, p, k) - before[i]);
  };
  const one = await run(1);
  const five = await run(5);
  assert.ok(one.every((x) => x > 0), `${one}`);
  assert.deepEqual(five, one.map((x) => x * 5), `${one} → ${five}`);
});
