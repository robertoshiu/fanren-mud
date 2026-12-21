// v124 任務／任務面板跨三界：人界六章主線、仙界三大劇情、靈界六章回歸，以及 ui 板塊標籤。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { strip } from '../core/text.js';
import { RENJIE_ZONE_META } from '../core/content/renjie-sects.js';
import { XIANJIE_REGIONS } from '../core/content/xianjie-sects.js';
import { RENJIE_MAINLINE } from '../core/content/renjie-stories.js';
import { LINGJIE_QUEST_WORLDS, RENJIE_QUEST_WORLDS, XIANJIE_QUEST_WORLDS } from '../core/daemons/ui.js';
import { sectFamilyPlane } from '../core/daemons/quest.js';

const PURE = { pureLingjie: true, seed: 124 };
const mk = (w, id, origin) => newChar(w, id, '三界測試', '20 20 20 20', origin);

test('v124 ui.worldOf／questWorlds：三界 zone 前綴對應 9／11／16 板塊名稱，fallback 不再一律風元大陸', async () => {
  const w = makeWorld(PURE);
  const c = await mk(w, 'rjzone', '1');
  const p = c.player;
  const ui = w.d.ui;
  assert.equal(w.d.quest.planeOf(p), 'renjie');
  assert.equal(ui.planeOfPlayer(p), 'renjie');
  assert.equal(ui.worldOf('w-renjie-jingzhou'), '天南・越國與溪國');
  assert.equal(ui.worldOf('w-renjie-kunwu'), '無邊海與陰冥之地');
  for (const r of RENJIE_ZONE_META) assert.equal(ui.worldOf(r.zone), r.name, `人界 ${r.zone}`);
  for (const r of XIANJIE_REGIONS) assert.equal(ui.worldOf(r.zone), r.name, `仙界 ${r.zone}`);
  assert.equal(ui.worldOf('w-xianjie-tianting'), '天庭三十六重天');
  assert.equal(ui.worldOf('w-lingjie-tianyuan'), '飛靈族與天鵬聖山');
  assert.doesNotMatch(String(ui.worldOf('w-unknown-zone')), /風元大陸/);
  assert.equal(RENJIE_QUEST_WORLDS.length, 9);
  assert.equal(XIANJIE_QUEST_WORLDS.length, 16);
  assert.equal(LINGJIE_QUEST_WORLDS.length, 11);
  assert.deepEqual(ui.questWorlds(p), RENJIE_QUEST_WORLDS.map((x) => x.name));
  assert.deepEqual(RENJIE_QUEST_WORLDS.map((x) => x.name), RENJIE_ZONE_META.map((r) => r.name));

  const w2 = makeWorld(PURE);
  const c2 = await mk(w2, 'xjzone', '4');
  assert.equal(w2.d.quest.planeOf(c2.player), 'xianjie');
  assert.equal(w2.d.ui.planeOfPlayer(c2.player), 'xianjie');
  assert.deepEqual(w2.d.ui.questWorlds(c2.player), XIANJIE_QUEST_WORLDS.map((x) => x.name));
  assert.deepEqual(XIANJIE_QUEST_WORLDS.map((x) => x.name), XIANJIE_REGIONS.map((r) => r.name));

  const w3 = makeWorld(PURE);
  const c3 = await mk(w3, 'ljzone', '3');
  assert.equal(w3.d.quest.planeOf(c3.player), 'lingjie');
  assert.deepEqual(w3.d.ui.questWorlds(c3.player), LINGJIE_QUEST_WORLDS.map((x) => x.name));
});

test('v124 人界玩家：quest 日誌與面板顯示人界六章、師門尚未接線，不出現靈界六章', async () => {
  const w = makeWorld(PURE);
  const c = await mk(w, 'rjlog', '1');
  const p = c.player;
  assert.equal(p.room()?.id, 'w-renjie-jingzhou/qixuan-outer-court');
  const qlog = strip(await c.cmd('quest'));
  assert.match(qlog, /【人界主線・六章】/);
  assert.doesNotMatch(qlog, /靈界主線|靈界六章/);
  assert.match(qlog, /第一章：越國七玄門/);
  assert.match(qlog, /第六章：大晉/);
  assert.match(qlog, /所屬勢力：/);
  assert.match(qlog, /人界師門任務尚未接線/);
  assert.match(qlog, /指引：/);

  const uiQ = w.d.ui.quest(p);
  assert.deepEqual(uiQ.worlds, RENJIE_QUEST_WORLDS.map((x) => x.name));
  assert.equal(uiQ.here, '天南・越國與溪國');
  const mains = uiQ.entries.filter((e) => e.kind === 'main');
  assert.equal(mains.length, 6);
  assert.match(mains[0].title, /^第一章：/);
  assert.match(mains[0].world, /天南・越國與溪國/);
  assert.ok(mains.every((e) => e.world && !/靈界|風元大陸/.test(e.world)));
  assert.doesNotMatch(JSON.stringify(mains), /靈界主線|靈界六章/);
  const note = uiQ.entries.find((e) => e.kind === 'sect');
  assert.ok(note && /師門任務・人界尚未接線/.test(note.title), JSON.stringify(note));
  assert.match(strip(note.desc), /所屬勢力：.+(?:人界師門任務尚未接線)/);
});

test('v124 人界主線可保存推進：入房與擊殺寫入 p.quests.renjieLines／renjieDone，完成後自動接下一章', async () => {
  const w = makeWorld(PURE);
  const c = await mk(w, 'rjprog', '1');
  const p = c.player;
  const Q = w.d.quest;
  Q.renjieEnsure(p);
  assert.ok(p.quests.renjieLines['rj-qixuan-mojuren']);
  assert.equal(p.quests.renjieLines['rj-qixuan-mojuren'].rooms['w-renjie-jingzhou/qixuan-outer-court'], true);
  goto(w, p, 'w-renjie-jingzhou/shenshou-garden');
  goto(w, p, 'w-renjie-jingzhou/shenshou-chamber');
  assert.ok(p.quests.renjieDone.includes('rj-qixuan-mojuren'));
  assert.equal(p.quests.renjieLines['rj-qixuan-mojuren'], undefined);
  assert.ok(p.quests.renjieLines['rj-yueguo-xuese']);
  const log = strip(await c.cmd('quest'));
  assert.match(log, /✔ 第一章：越國七玄門/);
  assert.match(log, /▶ 第二章：黃楓谷與血色禁地/);
  // 存檔序列化保留
  const saved = JSON.parse(JSON.stringify(p.quests));
  assert.ok(saved.renjieDone.includes('rj-qixuan-mojuren'));
  assert.ok(saved.renjieLines['rj-yueguo-xuese']);
  // 第二章：走齊房間 + 擊殺付家老祖
  const ch2 = RENJIE_MAINLINE.find((x) => x.id === 'rj-yueguo-xuese');
  for (const rid of ch2.rooms) Q.renjieRecordRoom(p, rid);
  Q.renjieRecordKill(p, { protoId: 'w-renjie-yueguo/rj-fujia-leader' });
  assert.ok(p.quests.renjieDone.includes('rj-yueguo-xuese'));
  assert.ok(p.quests.renjieLines['rj-tiannan-modao']);
  const uiQ = w.d.ui.quest(p);
  assert.ok(uiQ.done.some((e) => /第一章：/.test(e.title)), '完成的第一章列入 done');
  const mains = uiQ.entries.filter((e) => e.kind === 'main');
  assert.ok(mains[0].title.startsWith('第三章：'), mains[0]?.title);
});

test('v124 仙界玩家：quest 日誌與面板顯示修羅城／金源仙宮／太歲仙府進度，不出現靈界六章', async () => {
  const w = makeWorld(PURE);
  const c = await mk(w, 'xjlog', '4');
  const p = c.player;
  assert.equal(p.room()?.id, 'w-xianjie-linghuan/luopo-valley');
  let qlog = strip(await c.cmd('quest'));
  assert.match(qlog, /【仙界主線・三大劇情高潮（修羅城／金源仙宮／太歲仙府）】/);
  assert.doesNotMatch(qlog, /靈界主線|靈界六章/);
  assert.match(qlog, /修羅城（L3150–L3550）：事件 0\/4/);
  assert.match(qlog, /金源仙宮滅門（L2780–L3300）：事件 0\/5/);
  assert.match(qlog, /太歲仙府（L2950–L3450）：事件 0\/4/);
  assert.match(qlog, /仙界師門任務尚未接線/);
  assert.match(qlog, /【仙界劇情・當前可推進】/);

  const st = w.d.xianstory.ensure(p);
  st.events.x1 = true;
  st.events.x2 = true;
  st.events.j1 = true;
  st.xiuluo.rounds = 3;
  st.jinyuan.chimeng = true;
  c.clear();
  qlog = strip(await c.cmd('quest'));
  assert.match(qlog, /修羅城（L3150–L3550）：事件 2\/4/);
  assert.match(qlog, /金源仙宮滅門（L2780–L3300）：事件 1\/5/);
  assert.match(qlog, /太歲仙府（L2950–L3450）：事件 0\/4/);
  assert.match(qlog, /絕境生存 3\/5 回合/);
  assert.match(qlog, /✔ 修羅城 1・潛入修羅城/);
  assert.match(qlog, /✔ 修羅城 2・智破花鏡與血滴侯/);
  assert.match(qlog, /○ 修羅城 3・雙道祖殺到/);
  assert.match(qlog, /條件：等級 L3240\+/);
  assert.match(qlog, /先完成 x1/);

  const uiQ = w.d.ui.quest(p);
  assert.equal(uiQ.worlds.length, 16);
  assert.equal(uiQ.here, '靈寰界與飛昇殘域');
  const mains = uiQ.entries.filter((e) => e.kind === 'main');
  assert.equal(mains.length, 3);
  const xiuluo = mains.find((e) => /修羅城/.test(e.title));
  assert.ok(xiuluo, '面板列出修羅城主線');
  assert.equal(xiuluo.title, '仙界主線・修羅城（2/4）');
  assert.equal(xiuluo.progress, '2/4');
  assert.equal(xiuluo.world, '灰界與修羅城');
  assert.equal(xiuluo.events.find((e) => e.id === 'x1').done, true);
  assert.equal(xiuluo.events.find((e) => e.id === 'x3').done, false);
  const jinyuan = mains.find((e) => /金源仙宮/.test(e.title));
  assert.equal(jinyuan.title, '仙界主線・金源仙宮滅門（1/5）');
  assert.equal(jinyuan.events.find((e) => e.id === 'j1').done, true);
  const taisui = mains.find((e) => /太歲仙府/.test(e.title));
  assert.equal(taisui.title, '仙界主線・太歲仙府（0/4）');
  assert.doesNotMatch(JSON.stringify(mains), /靈界主線|靈界六章/);
  assert.ok(uiQ.entries.some((e) => e.kind === 'sect' && /師門任務・仙界尚未接線/.test(e.title)));
});

test('v124 靈界玩家回歸：quest 維持靈界主線六章與 11 板塊面板', async () => {
  const w = makeWorld(PURE);
  const c = await mk(w, 'ljlog', '3');
  const p = c.player;
  const qlog = strip(await c.cmd('quest'));
  assert.match(qlog, /【靈界主線・六章】/);
  assert.match(qlog, /第零章/);
  assert.match(qlog, /第五章/);
  assert.doesNotMatch(qlog, /人界主線|仙界主線|人界師門任務尚未接線|仙界師門任務尚未接線/);
  const uiQ = w.d.ui.quest(p);
  assert.deepEqual(uiQ.worlds, LINGJIE_QUEST_WORLDS.map((x) => x.name));
  assert.equal(uiQ.entries.length, 6);
  assert.ok(uiQ.entries.every((e) => e.kind === 'main'));
  assert.match(uiQ.entries[0].title, /^第零章/);
  assert.match(uiQ.entries[5].title, /^第五章/);
});

test('v124 quest API 分流：師門池依 rj-／lj-／xian- 前綴、懸賞池與 availableText 不因三界 zone 誤判', async () => {
  const w = makeWorld(PURE);
  const c = await mk(w, 'rjapi', '1');
  const p = c.player;
  const Q = w.d.quest;
  assert.equal(Q.planeOf(p), 'renjie');
  assert.equal(sectFamilyPlane('rj-qixuan'), 'renjie');
  assert.equal(sectFamilyPlane('lj-tianyuan-outer'), 'lingjie');
  assert.equal(sectFamilyPlane('xian-zhulong'), 'xianjie');
  assert.equal(sectFamilyPlane('huashan'), null);
  assert.deepEqual(Q.errandPool(p, 'rj-qixuan', 40, 'npc'), []);
  assert.deepEqual(Q.errandPool(p, 'xian-zhulong', 2200, 'npc'), []);
  // 人界門派師父問任務：明確回尚未接線，不誤用靈界 22 派池
  const fakeNpc = { protoId: 'w-renjie-jingzhou/rj-qixuan-leader', master: { family: 'rj-qixuan' }, said: '', say(m) { this.said = m; } };
  const hadOwnSect = Object.prototype.hasOwnProperty.call(p, 'sectForFamily');
  const origSect = p.sectForFamily;
  p.sectForFamily = (fam) => (fam === 'rj-qixuan' ? { family: fam } : (origSect ? origSect.call(p, fam) : null));
  try {
    Q.sectQuest(p, fakeNpc);
  } finally {
    if (hadOwnSect) p.sectForFamily = origSect;
    else delete p.sectForFamily;
  }
  assert.match(fakeNpc.said, /人界.*師門任務尚未接線/);
  assert.equal(Q.sectQuestOf(p, 'rj-qixuan'), null);

  // 人界懸賞：只抽 renjie 目標，不用靈界／舊星團池
  p.level = 200;
  const fake = { said: '', say(m) { this.said = m; } };
  Q.bounty(p, fake);
  assert.ok(p.quests.bounty, 'renjie 玩家應抽到人界懸賞');
  assert.ok(String(p.quests.bounty.target).startsWith('w-renjie-'), p.quests.bounty.target);
  assert.match(fake.said, /靈石/);
  assert.doesNotMatch(fake.said, /靈界|星團/);

  // availableText：人界不出現靈界六章／可接清單
  assert.equal(String(strip(Q.availableText(p))).includes('靈界'), false);

  // 仙界：懸賞榜未接線、availableText 走仙界進度
  const w2 = makeWorld(PURE);
  const c2 = await mk(w2, 'xjapi', '4');
  const p2 = c2.player;
  p2.level = 2200;
  const fake2 = { said: '', say(m) { this.said = m; } };
  w2.d.quest.bounty(p2, fake2);
  assert.equal(p2.quests.bounty, null);
  assert.match(fake2.said, /仙界懸賞榜尚未接線/);
  assert.doesNotMatch(fake2.said, /靈界/);
  const av2 = strip(w2.d.quest.availableText(p2));
  assert.match(av2, /【仙界劇情・當前可推進】/);
  assert.match(av2, /修羅城/);
  assert.match(av2, /金源仙宮/);
  assert.match(av2, /太歲仙府/);
  assert.doesNotMatch(av2, /靈界/);
});
