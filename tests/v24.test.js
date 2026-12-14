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
