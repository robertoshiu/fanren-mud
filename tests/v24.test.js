import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';

const strip = (t) => t.replace(/\{[A-Z]+\}/g, '');

test('逍遙派祖師：逍遙子 300、童姥與無崖子 260，可以切磋；珍瓏棋局、琅嬛福地、逍遙谷走得到', async () => {
  const w = makeWorld();
  const seen = new Set(['w-xiake/entry']);
  const queue = ['w-xiake/entry'];
  while (queue.length) {
    const r = w.room(queue.shift());
    for (const to of Object.values(r.exits)) if (to.startsWith('w-xiake/') && !seen.has(to)) seen.add(to), queue.push(to);
  }
  for (const id of ['zhenlong-valley', 'zhenlong-hut', 'wuliang-mountain', 'langhuan', 'xiaoyao-valley']) assert.ok(seen.has(`w-xiake/${id}`), `${id} 走得到`);
  const lv = (id) => w.protos.get(id).level;
  assert.equal(lv('w-xiake/xiaoyaozi'), 300);
  assert.equal(lv('w-xiake/tianshan-tonglao'), 260);
  assert.equal(lv('w-xiake/wuyazi'), 260);
  assert.equal(lv('w-xiuzhen/sweeping-monk'), 260);
  for (const id of ['xiaoyaozi', 'wuyazi', 'tianshan-tonglao', 'su-xinghe']) assert.ok(w.protos.get(`w-xiake/${id}`).flags.includes('spar'), `${id} 可以切磋`);
  // 琅嬛福地的帛卷：地上撿得到，情報查得到
  const ground = w.room('w-xiake/langhuan').items().map((o) => o.protoId);
  assert.ok(ground.includes('w-xiake/beiming-scroll') && ground.includes('w-xiake/lingbo-scroll'));
  const c = await newChar(w);
  goto(w, c.player, 'w-xiake/entry');
  assert.match(strip(await c.cmd('intel 北冥')), /琅嬛福地/);
  goto(w, c.player, 'w-xiake/xiaoyao-valley');
  assert.match(strip(await c.cmd('look 逍遙子')), /等級 300/);
});

test('北冥神功：琅嬛福地的帛卷學得會，打中敵人吸取內力、提升內力上限；凌波微步加閃避', async () => {
  const w = makeWorld({ seed: 3 });
  const c = await newChar(w);
  const p = c.player;
  p.exp = 2000000;
  for (const k of ['force', 'unarmed', 'dodge', 'parry']) p.skills[k] = 120;
  p.skills.literate = 20;
  goto(w, p, 'w-xiake/langhuan');
  await c.cmd('get all');
  p.jing = 9999;
  await c.cmd('study 北冥神功 10');
  assert.ok(p.skills['beiming-shengong'] > 0, '學會北冥神功');
  await c.cmd('enable force beiming-shengong');
  assert.equal(p.enabled.force, 'beiming-shengong');
  assert.ok(w.d.cultivate.forceCap(p) > w.d.skills.eff(p, 'force') * 10, '北冥神功的內力上限比一般內功高');
  p.maxNeili = 100;
  p.neili = 100;
  goto(w, p, 'village/woods');
  for (const o of p.room().livings()) if (o !== p) w.removeLiving(o);
  const foe = w.clone('w-xiake/shenlong-follower');
  foe.moveTo(p.room());
  const n0 = foe.neili;
  w.d.combat.startFight(p, foe, 'kill');
  for (let i = 0; i < 10; i++) { foe.hp = 99999; p.hp = Math.max(p.hp, 200); w.advance(2); }
  assert.ok(foe.neili < n0, '敵人的內力被吸走');
  assert.ok(p.maxNeili > 100, '內力上限提升');
  assert.equal(w.content.skills['lingbo-weibu'].dodgeBonus > 1, true);
});

test('李秋水 220、段譽 200；賞善罰惡第 9 步改打烏老大', () => {
  const w = makeWorld();
  assert.equal(w.protos.get('w-xiake/li-qiushui').level, 220);
  assert.ok(!w.protos.get('w-xiake/li-qiushui').flags.includes('aggressive'), '李秋水不主動攻擊');
  assert.equal(w.protos.get('w-xiake/duan-yu').level, 200);
  const step = w.d.story.lines.get('w-xiake-shanfa').steps[8];
  assert.equal(step.goal.target, 'w-xiake/wu-laoda');
});

test('北冥神功：同等級每回合吸一成、高出 5 級以上吸三成，最多吸到對方剩一成，一回合只吸一次', () => {
  const w = makeWorld();
  const C = w.d.cultivate;
  const mk = (lv) => {
    const n = w.clone('w-xiake/shenlong-follower');
    n.level = lv;
    n.maxNeili = lv * 10;
    n.neili = n.maxNeili;
    return n;
  };
  const me = mk(100);
  me.skills['beiming-shengong'] = 100;
  me.enabled.force = 'beiming-shengong';
  // 同等級：一成
  const same = mk(100);
  C.absorb(me, same);
  assert.equal(same.neili, 900);
  C.absorb(me, same);
  assert.equal(same.neili, 900, '同一回合不會吸第二次');
  for (let i = 0; i < 12; i++) { w.advance(2); C.absorb(me, same); }
  assert.equal(same.neili, 100, '最多吸到剩一成');
  // 高出 5 級以上：三成
  const weak = mk(80);
  w.advance(2);
  C.absorb(me, weak);
  assert.equal(weak.neili, 800 - 240);
});
