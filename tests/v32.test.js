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

test('雙手兵器：雙劍、雙刀、一劍一刀都可以；鞭、槍只能一手拿（可以配劍或刀，不能雙鞭、雙槍、鞭配槍）', async () => {
  const w = makeWorld();
  const { c, p } = await hero(w);
  const give = (id) => { const it = w.clone(id); it.moveTo(p); return it; };
  const reset = async () => { await c.cmd('remove all'); };
  // 雙劍
  give('common/steel-sword'); give('common/iron-sword');
  await c.cmd('wield 精鋼劍'); await c.cmd('wield 鐵劍');
  assert.equal(p.weapons().length, 2, '雙劍');
  await reset();
  // 雙刀
  give('common/steel-saber'); give('common/iron-blade');
  await c.cmd('wield 精鋼刀'); await c.cmd('wield 鐵刀');
  assert.equal(p.weapons().length, 2, '雙刀');
  await reset();
  // 一劍一刀
  await c.cmd('wield 精鋼劍'); await c.cmd('wield 精鋼刀');
  assert.equal(p.weapons().length, 2, '一劍一刀');
  await reset();
  // 鞭配劍可以
  give('common/leather-whip');
  await c.cmd('wield 牛皮鞭'); await c.cmd('wield 精鋼劍');
  assert.equal(p.weapons().length, 2, '鞭配劍');
  await reset();
  // 雙鞭不行
  give('common/leather-whip');
  await c.cmd('wield 牛皮鞭');
  const two = strip(await c.cmd('wield 牛皮鞭'));
  assert.match(two, /不能雙手各拿一把/);
  assert.equal(p.weapons().length, 1);
  // 鞭配槍不行（指定左手也一樣）
  give('common/steel-spear');
  assert.match(strip(await c.cmd('wield 鋼槍 左手')), /鞭、槍這類兵器只能一手拿/);
  assert.equal(p.weapons().length, 1);
  // 換掉同一隻手不受限制：右手的鞭換成槍
  await c.cmd('wield 鋼槍 右手');
  assert.equal(p.equip.weapon?.name, '鋼槍');
  assert.equal(p.weapons().length, 1);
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
