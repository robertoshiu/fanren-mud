import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';

const strip = (t) => t.replace(/\{[A-Z]+\}/g, '');

test('需要 MH 的懸賞：說明目標在哪、等級，以及 MH 去哪裡買或借', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  p.quests.bounty = { target: 'wilds/bandit-mh', name: '盜賊 MH', count: 1, n: 0, text: '舊戰場上有盜賊 MH 出沒，擊毀一台（需搭乘 MH）。', gold: 1200 };
  goto(w, p, 'capital/plaza');
  const log = strip(await c.cmd('quest'));
  assert.match(log, /盜賊 MH在「舊戰場」/);
  assert.match(log, /取得 MH：到「[^」]+」（travel 機庫）向[^買]+買機（mhbuy/);
  assert.match(log, /免費借練習機/);
  assert.equal(w.d.nav.resolve(p, '機庫'), 'capital/hangar');
  goto(w, p, 'capital/hangar');
  assert.match(strip(await c.cmd('board')), /取得 MH/);
  assert.ok(w.d.ui.quest(p).entries.find((e) => e.kind === 'bounty').desc.includes('取得 MH'));
});

test('主線的條件：拜師、法提瑪、搭 MH、進異界都說明怎麼做', () => {
  const w = makeWorld();
  const R = w.d.require;
  const p = { family: null, fatima: null, mhOwned: [], mhLoan: null, inv: [], quests: { main: { step: 3 }, linesDone: [] }, room: () => w.room('capital/plaza'), skills: {}, enabled: {}, attrs: {} };
  p.isPlayer = true;
  assert.match(R.goalHints(p, { type: 'join' })[0], /bai 〈師父〉/);
  assert.match(R.goalHints(p, { type: 'fatima' })[0], /attend/);
  assert.ok(R.goalHints(p, { type: 'give', npc: 'capital/meister', item: 'ruins/star-core' }).some((l) => /遺跡守衛機兵/.test(l)), '星核從哪裡來');
});

test('鎖住的劇情說明要先完成哪一條、從誰開始；突破、強化、錢莊也說明怎麼補', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  goto(w, p, 'w-pili/liangxin-house');
  const t = strip(await c.cmd('ask 白無垢 about 天魔'));
  assert.match(t, /要先完成劇情「英雄榜・魔域風雲」：向秦假仙/);
  assert.match(strip(await c.cmd('breakthrough')), /dazuo/);
  goto(w, p, 'village/square');
  assert.match(strip(await c.cmd('store 麵包')), /travel 錢莊/);
  assert.match(strip(await c.cmd('intel 材料')), /突破材料與彗星碎晶/);
});

test('叛師後經驗再高也能重新拜師，原門派武功與絕招照樣能用', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  goto(w, p, 'capital/training-yard');
  await c.cmd('bai 懷園');
  assert.equal(p.family, 'knight');
  p.skills['starlight-sword'] = 60;
  p.skills.sword = 60;
  await c.cmd('enable sword starlight-sword');
  p.exp = 200000;
  const out = strip(await c.cmd('betray yes'));
  assert.match(out, /照樣能激發與施展絕招/);
  assert.equal(p.family, null);
  assert.equal(p.enabled.sword, 'starlight-sword');
  assert.ok(w.d.skills.performsOf(p).some((x) => x.name === '斷星斬'));
  goto(w, p, 'mountains/practice-ground');
  const again = strip(await c.cmd('bai 韓風遙'));
  assert.equal(p.family, 'liuyun', again);
  assert.doesNotMatch(again, /保留/);
});

test('同一類可以同時激發多門武功：有效等級取最高，防守隨機由其中一門應對，會的絕招都能用', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  const S = w.d.skills;
  Object.assign(p.skills, { dodge: 100, parry: 100, sword: 100, 'knight-step': 80, 'lingbo-weibu': 120, 'douzhuan-xingyi': 60, 'starlight-sword': 90, 'qiankun-danuoyi': 70 });
  await c.cmd('enable dodge knight-step');
  const t = strip(await c.cmd('enable dodge lingbo-weibu'));
  assert.match(t, /成功率加總/);
  await c.cmd('enable dodge douzhuan-xingyi');
  assert.deepEqual(S.list(p, 'dodge'), ['knight-step', 'lingbo-weibu', 'douzhuan-xingyi']);
  assert.equal(p.enabled.dodge, 'lingbo-weibu', '主技能是等級最高的');
  assert.equal(S.eff(p, 'dodge'), 50 + 120);
  const seen = new Set();
  for (let i = 0; i < 200; i++) seen.add(S.pick(p, 'dodge'));
  assert.equal(seen.size, 3);
  await c.cmd('enable dodge lingbo-weibu off');
  assert.deepEqual(S.list(p, 'dodge'), ['knight-step', 'douzhuan-xingyi']);
  assert.equal(p.enabled.dodge, 'knight-step');
  // 內功也能同時激發多門
  p.skills['beiming-shengong'] = 50; p.skills['knight-force'] = 40;
  await c.cmd('enable force knight-force');
  await c.cmd('enable force beiming-shengong');
  assert.deepEqual(S.list(p, 'force'), ['knight-force', 'beiming-shengong']);
  assert.equal(p.enabled.force, 'beiming-shengong', '主內功是等級最高的');
  // 沒激發的劍法，絕招也列在可施展
  assert.ok(S.performsOf(p).some((x) => x.name === '斷星斬'));
  // 存檔後還在
  const back = w.d.login?.constructor ? JSON.parse(JSON.stringify(p.toJSON())) : null;
  assert.deepEqual(back.enabledSet.dodge, ['knight-step', 'douzhuan-xingyi']);
  assert.ok(w.d.ui.skills(p).skills.find((x) => x.id === 'douzhuan-xingyi').enabledAs.includes('dodge'));
});
