// 江湖動態分流：主畫面只留與玩家有關的，其餘進面板。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar } from './helpers.js';
import { NEWS_PER_MINUTE } from '../core/daemons/channel.js';

const PURE = { pureLingjie: true, seed: 9 };
const lines = (c) => c.text().split('\n').filter((l) => l.includes('【江湖】'));
const panel = (c) => c.data.filter((x) => x.type === 'news').length;

test('閒置 10 分鐘：主畫面江湖動態不超過 10 行，面板收到全部', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'newsidle', '閒置測試', '20 20 20 20', '1');
  c.clear();
  w.advance(600);
  assert.ok(lines(c).length <= 10, `主畫面 ${lines(c).length} 行`);
  assert.ok(panel(c) >= lines(c).length);
  assert.ok(panel(c) > 0, '面板應收到模擬玩家動態');
});

test('自己的事一定顯示；同房限量；無關的不顯示；戰鬥中合併', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'newsself', '分流測試', '20 20 20 20', '1');
  const p = c.player, ch = w.d.channel;
  c.clear();
  ch.news('某人在遠方倒下了。');
  assert.equal(lines(c).length, 0);
  ch.news(`${p.name}完成了任務。`);
  assert.equal(lines(c).length, 1);
  for (let i = 0; i < 6; i++) ch.news(`旁人甲${i}倒下了。`, '{HIR}', { room: p.room() });
  assert.equal(lines(c).length, 1 + NEWS_PER_MINUTE);
  c.clear();
  p.isFighting = () => true;
  p.newsCount = 0;
  ch.news('旁人乙倒下了。', '{HIR}', { room: p.room() });
  ch.flushHeldNews();
  assert.equal(lines(c).length, 0, '戰鬥中不插入');
  delete p.isFighting;
  ch.flushHeldNews(); ch.flushHeldNews();
  assert.equal(lines(c).length, 1);
  assert.match(lines(c)[0], /1 則/);
});

test('tune：可關閉江湖、可切換全部顯示、不存在的頻道會說明', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'newstune', '頻道測試', '20 20 20 20', '1');
  await c.cmd('tune all');
  c.clear(); w.d.channel.news('某人在遠方倒下了。');
  assert.equal(lines(c).length, 1);
  await c.cmd('tune news');
  c.clear(); w.d.channel.news('某人在遠方倒下了。');
  assert.equal(lines(c).length, 0);
  assert.match(await c.cmd('tune'), /江湖（tune news）：關閉/);
  assert.match(await c.cmd('tune nosuch'), /沒有這個頻道/);
});
