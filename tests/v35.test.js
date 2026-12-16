import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { makeWorld, newChar, goto } from './helpers.js';
import { Player } from '../core/entity.js';

const strip = (t) => t.replace(/\{[A-Z]+\}/g, '');
const ask = async (w, c, room, protoId, topic) => {
  goto(w, c.player, room);
  const npc = c.player.room().livings().find((l) => l.protoId === protoId);
  assert.ok(npc, `${room} 要有 ${protoId}`);
  c.player.session.cmdTimes = [];
  return c.cmd(`ask ${npc.name} about ${topic}`);
};

test('在東方故事接了亂葬崗兩件劇情後，接再戰江湖任務與推進星團主線，回東方故事仍在任務列表', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  p.quests.main.step = 9; // 異界的回聲
  p.quests.linesDone = ['w-eastern-side-weapon', 'w-eastern-side-armor'];

  // 在東方故事接「寒於封魔・四印重聚」與「地氣塔奪錄」，並走到地氣塔那一步
  await ask(w, c, 'w-eastern/ferry', 'w-eastern/sage', '四印');
  await ask(w, c, 'w-eastern/castle-yard', 'w-eastern/healer', '秘笈情報');
  assert.ok(p.quests.lines['w-eastern'] && p.quests.lines['w-eastern-side-book']);
  p.quests.lines['w-eastern'].step = 3; // 地氣混沌之印
  p.quests.lines['w-eastern-side-book'].step = 1; // 塔心奪錄

  // 接再戰江湖任務，完成它推進星團主線（異界的回聲）
  await ask(w, c, 'w-jianghu/inn', 'w-jianghu/linghu', '東方不敗');
  const jianghu = w.d.story.lines.get('w-jianghu');
  for (let i = 0; i < jianghu.steps.length; i++) w.d.story.advance(p, jianghu);
  assert.ok(p.quests.linesDone.includes('w-jianghu'));
  assert.ok(p.quests.main.step > 9, '星團主線有推進');

  // 回到東方故事：兩件地氣塔任務都還在 p.quests.lines，也仍在伺服器回傳的任務資料裡
  goto(w, p, 'w-eastern/ferry');
  assert.equal(p.quests.lines['w-eastern'].step, 3);
  assert.equal(p.quests.lines['w-eastern-side-book'].step, 1);
  const q = w.d.ui.quest(p);
  assert.equal(q.here, '東方故事');
  const story = q.entries.filter((e) => e.kind === 'story' && e.world === '東方故事');
  assert.equal(story.length, 2);
  assert.ok(story.some((e) => e.title.includes('地氣混沌之印') && e.step === 4 && e.total === 5));
  assert.ok(story.some((e) => e.title.includes('塔心奪錄') && e.step === 2 && e.total === 3));
  // 用戶端「進行中」頁籤的規則（已接的 story 不分世界都會列出）：在別的世界也看得到
  const active = q.entries.filter((e) => e.kind !== 'side' || e.world === q.here);
  assert.equal(active.filter((e) => e.world === '東方故事' && e.kind === 'story').length, 2);
  for (const room of ['w-jianghu/entry', 'capital/plaza']) {
    goto(w, p, room);
    const other = w.d.ui.quest(p).entries.filter((e) => e.kind === 'story' && e.world === '東方故事');
    assert.equal(other.length, 2, `${room} 也看得到東方故事已接的兩件`);
  }
  goto(w, p, 'w-eastern/ferry');
  const log = strip(await c.cmd('quest'));
  assert.match(log, /寒於封魔・四印重聚 4\/5/);
  assert.match(log, /地氣塔奪錄 2\/3/);

  // 存檔再讀回來，兩件任務還在
  const reloaded = Player.fromJSON(w, JSON.parse(JSON.stringify(p.toJSON())));
  w.d.story.ensure(reloaded);
  reloaded.moveTo(w.room('w-eastern/ferry'));
  assert.equal(reloaded.quests.lines['w-eastern'].step, 3);
  assert.equal(reloaded.quests.lines['w-eastern-side-book'].step, 1);
  assert.equal(w.d.ui.quest(reloaded).entries.filter((e) => e.kind === 'story' && e.world === '東方故事').length, 2);
});

test('任務分頁換世界時回到「進行中」，打包檔也已同步', async () => {
  // 任務分頁是瀏覽器端狀態（web/client.js），這裡分別檢查原始碼與單機打包檔有回歸修正
  const client = await fs.readFile(new URL('../web/client.js', import.meta.url), 'utf8');
  const dist = await fs.readFile(new URL('../dist/fss-mud.html', import.meta.url), 'utf8');
  for (const src of [client, dist]) {
    assert.match(src, /let questHere = null;/);
    assert.match(src, /if \(d\.here !== questHere\) \{\s*questHere = d\.here;\s*questTab = 'active';\s*\}/);
  }
});
