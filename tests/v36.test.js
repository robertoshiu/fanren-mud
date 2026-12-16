import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { makeWorld, newChar, goto } from './helpers.js';
import { FAMILIES } from '../core/realms.js';

const strip = (t) => t.replace(/\{[A-Z]+\}/g, '');

// 九個異界各一個可拜師的當地門派：master protoId、family、要學的內功
const WORLDS = [
  ['w-eastern', 'w-eastern/liuh', 'fengshan', 'fengshan-force'],
  ['w-dream', 'w-dream/craftsman', 'yufa', 'yufa-force'],
  ['w-jianghu', 'w-jianghu/ning-zhongze', 'huashan', 'zixia-shengong'],
  ['w-xiake', 'w-xiake/xiao-longnv', 'gumu', 'yunv-xinjing'],
  ['w-fengyun', 'w-fengyun/tianxia-senior', 'tianxia', 'sanfen-guiyuan'],
  ['w-kok', 'w-kok/guts', 'warrior', 'battle-aura'],
  ['w-lost', 'w-lost/bell-ringer', 'temple', 'holy-prayer'],
  ['w-xiuzhen', 'w-xiuzhen/zhang-sanfeng', 'wudang', 'taiji-xinfa'],
  ['w-pili', 'w-pili/yu-lijing', 'rumen', 'haotian-shengong'],
];

test('每個異界都有一個可拜師的當地門派：bai 入門、學當地內功、師門任務可用', async () => {
  const w = makeWorld();
  assert.deepEqual(w.validate(), [], '內容參照全部有效');
  // 所有門派：六個稱號、home 房間存在
  for (const [id, f] of Object.entries(FAMILIES)) {
    assert.ok(w.room(f.home), `${id} 的 home ${f.home} 存在`);
    assert.equal(f.ranks?.length, 6, `${id} 要有六個稱號`);
    assert.ok(f.name, `${id} 要有名稱`);
  }
  for (const [zone, protoId, family, forceSkill] of WORLDS) {
    const master = w.protos.get(protoId);
    assert.ok(master, `${zone} 的師父 ${protoId} 存在`);
    assert.equal(master.master?.family, family, `${protoId} 屬於 ${family}`);
    assert.equal(master.master.rank, 1, '入門師父要是 rank 1，新人才拜得進去');
    assert.ok(!master.master.public, '入門師父不能是 public（bai 不接受 public 師父）');
    assert.ok(w.d.nav.spawnRoomOf(protoId), `${protoId} 有生成房間`);
    assert.ok(w.d.skills.def(forceSkill), `${forceSkill} 技能存在`);
    const c = await newChar(w, `s${family}`.slice(0, 12), '門派測試');
    const p = c.player;
    p.exp = 5000;
    p.pot = 500;
    p.skills.force = 30;
    p.jing = p.maxJing;
    goto(w, p, w.d.nav.spawnRoomOf(protoId));
    const npc = p.room().livings().find((l) => l.protoId === protoId);
    assert.ok(npc, `${zone} 生成 ${master.name}`);
    const out = strip(await c.cmd(`bai ${npc.name}`));
    assert.equal(p.family, family, out);
    assert.equal(p.master, protoId, out);
    // 學當地內功（以及基本功）
    const learned = strip(await c.cmd(`learn ${npc.name} ${forceSkill} 1`));
    assert.ok((p.skills[forceSkill] || 0) > 0 || (p.pts?.[forceSkill] || 0) > 0, learned);
    // 師門任務：ask 師父 about 任務 可以接（不是被劇情或一般問答吃掉）
    const quest = strip(await c.cmd(`ask ${npc.name} about 任務`));
    assert.match(quest, /師門任務|委託|除掉|擊殺|目標|任務/, `${zone} 的 ${master.name} 可以接師門任務：${quest}`);
    w.removeLiving?.(p);
  }
});

test('主線「拜師學藝」可以用異界門派完成；提示列出各地門派', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  p.quests.main.step = 3;
  goto(w, p, 'w-pili/haofa-hall');
  const master = p.room().livings().find((l) => l.protoId === 'w-pili/yu-lijing');
  assert.ok(master);
  await c.cmd(`bai ${master.name}`);
  assert.equal(p.family, 'rumen');
  assert.equal(p.quests.main.step, 4, '拜入異界門派也完成「拜師學藝」');
  const hint = w.d.require.familyHowTo(p);
  for (const name of ['封山劍派', '御法宗', '華山派', '古墓派', '天下會', '戰士公會', '光明神殿', '武當派', '儒門']) assert.ok(hint.includes(name), `提示要有 ${name}`);
  assert.match(hint, /bai 〈師父〉/);
  const help = strip(await c.cmd('help family'));
  assert.match(help, /各地門派/);
  assert.match(help, /御法宗/);
  assert.match(help, /玉離經/);
});

test('師父同時是劇情線開始者時，本門弟子 ask 師父 about 任務 仍接師門任務', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  goto(w, p, 'w-dream/clock-tower');
  const master = p.room().livings().find((l) => l.protoId === 'w-dream/craftsman');
  assert.ok(master);
  await c.cmd(`bai ${master.name}`);
  assert.equal(p.family, 'yufa');
  // 張天師同時是「深淵取袍」的劇情開始者；接了那條劇情後仍要能接師門任務
  p.quests.lines['w-dream-side-armor'] = { step: 0, n: 0 };
  const out = strip(await c.cmd(`ask ${master.name} about 任務`));
  assert.ok(p.quests.sect, out);
  assert.match(out, /委託|任務/);
});

test('單機打包檔同步：異界門派、完整任務世界清單與四名盟友', async () => {
  const dist = await fs.readFile(new URL('../dist/fss-mud.html', import.meta.url), 'utf8');
  for (const text of ["family: 'fengshan'", "family: 'yufa'", 'tianxia-senior', 'questWorlds', 'MAX_ALLIES: 4', 'byTarget']) {
    assert.ok(dist.includes(text), `打包檔要有 ${text}`);
  }
});
