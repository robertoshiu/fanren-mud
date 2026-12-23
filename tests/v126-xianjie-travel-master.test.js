import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { strip } from '../core/text.js';
import { installXianjieWorld } from '../core/content/xianjie-world.js';
import { STORY_EVENTS } from '../core/content/xianjie-stories.js';
import { MINGHAN_EVENTS } from '../core/content/xianjie-minghan.js';

const PURE = { pureLingjie: true, seed: 42 };
const pureWorld = () => makeWorld(PURE);
const mkX = async (w, id, name = '仙界出征') => {
  const c = await newChar(w, id, name, '20 20 20 20', '4');
  c.s.rateLimited = () => false;
  return c;
};

test('v126 三界 64 門派 master 回填：人界 25＋靈界 22＋仙界 17 每筆非空且指向該派 rank1 師尊 full id', () => {
  const w = pureWorld();
  installXianjieWorld(w);
  const S = w.d.sect;
  const all = S.all();
  const renjie = all.filter((s) => s.id.startsWith('rj-'));
  const lingjie = all.filter((s) => s.id.startsWith('lj-'));
  const xianjie = all.filter((s) => s.id.startsWith('xian-'));
  assert.equal(renjie.length, 34, '人界 25 派');
  assert.equal(lingjie.length, 38, '靈界 22 派');
  assert.equal(xianjie.length, 39, '仙界 17 派');
  assert.equal(renjie.length + lingjie.length + xianjie.length, 111, '三界 64 門派');
  for (const s of [...renjie, ...lingjie, ...xianjie]) {
    assert.ok(typeof s.master === 'string' && s.master.length > 0, `${s.id} master 非空`);
    const proto = w.protos.get(s.master);
    assert.ok(proto && proto.kind === 'npc', `${s.id} master ${s.master} 指向存在 NPC`);
    assert.equal(proto.master?.family, s.id, `${s.id} master.family 反向一致`);
    assert.notEqual(proto.master?.rank, 2, `${s.id} master 為 rank1`);
    assert.ok(s.rank1.some((m) => m.id === s.master), `${s.id} master 指向 rank1 師尊`);
    assert.equal(s.masterName, proto.name, `${s.id} masterName 同步師尊名`);
    assert.equal(s.masterRoomId, s.rank1.find((m) => m.id === s.master)?.roomId || null, `${s.id} masterRoomId`);
  }
  // 代表性師尊：人界 -leader、靈界師尊表（v130 新增 rank1 執事／原師尊升 rank2）、仙界 FAMILIES.master
  assert.equal(S.get('rj-huangfeng').master, 'w-renjie-yueguo/rj-huangfeng-leader');
  assert.equal(S.get('rj-qixuan').master, 'w-renjie-jingzhou/rj-qixuan-leader');
  assert.equal(S.get('rj-fujia').master, 'w-renjie-yueguo/rj-fujia-leader');
  assert.equal(S.get('lj-taiyi').master, 'w-lingjie-mortal/taiyi-gate-disciple');
  assert.equal(S.get('lj-qingyuan').master, 'w-lingjie-mojie/nangong-wan');
  assert.ok(S.get('lj-qingyuan').rank2.some((m) => m.id === 'w-lingjie-mojie/han-li-dacheng'), '青元宮 rank2 含韓立');
  assert.equal(S.get('lj-niepan').master, 'w-lingjie-mojie/nirvana-front-attendant');
  assert.equal(S.get('xian-lengyan').master, 'w-xianjie-linghuan/lengyan-jieyin-zhishi');
  assert.equal(S.get('xian-zhulong').master, 'w-xianjie-beihan/zhulong-jieyin-zhishi');
  assert.equal(S.get('xian-lunhui').master, 'w-xianjie-lunhui/lunhui-jieyin-zhishi');
  assert.equal(S.get('xian-tianting').master, 'w-xianjie-tianting/tianting-jieyin-xianguan');
  // 既有 rank1 排序與查詢不受影響（v130 rank1 改為新接引執事；原正主百里炎為 rank2）
  assert.equal(S.get('xian-zhulong').rank1[0].id, 'w-xianjie-beihan/zhulong-jieyin-zhishi');
  assert.ok(S.get('xian-zhulong').rank2.some((m) => m.id === 'w-xianjie-beihan/bailiyan'));
});

test('v126 仙界 travel quest 兩階段：L2027 新角先指前期第一章目標，完成前期後再指三大劇情與冥寒事件', async () => {
  const w = pureWorld();
  installXianjieWorld(w);
  const c = await mkX(w, 'vxintravel');
  const p = c.player;
  assert.equal(p.room().id, 'w-xianjie-linghuan/luopo-valley');

  // 第一階段：前期六章未完成 → 第一章下一步（S-09：落魄山谷那步登入即記錄，指向落魄古道），不再直接指修羅城外城門
  assert.equal(w.d.nav.questRoom(p), 'w-xianjie-linghuan/luopo-old-road');
  let brief = strip(w.d.nav.questBrief(p));
  assert.match(brief, /仙界前期引導/);
  assert.match(brief, /前期 1/);
  assert.match(brief, /靈寰界復甦/);
  assert.doesNotMatch(brief, /修羅城/);
  let out = strip(await c.cmd('travel quest'));
  assert.match(out, /仙界前期引導/);
  assert.match(out, /前期 1/);
  assert.match(out, /落魄山谷/);
  assert.doesNotMatch(out, /修羅城外城門/);

  // 移動到其他板塊仍導向前期第一章目標
  goto(w, p, 'w-xianjie-beihan/zhulong-gate');
  assert.equal(w.d.nav.questRoom(p), 'w-xianjie-linghuan/luopo-old-road');

  // q1-1 已到達、q1-2 未擊殺落魄古道散修 → 指向擊殺目標所在房（落魄古道）
  const st = w.d.xianstory.ensure(p);
  st.early.steps['q1:1'] = true;
  assert.equal(w.d.nav.questRoom(p), 'w-xianjie-linghuan/luopo-old-road');

  // 前期六章完成 → 第二階段先接 STORY_EVENTS（修羅城外城門）
  for (const ch of ['q1', 'q2', 'q3', 'q4', 'q5', 'q6']) st.early.events[ch] = true;
  assert.equal(w.d.nav.questRoom(p), 'w-xianjie-huijie/xiuluo-outer-gate');
  brief = strip(w.d.nav.questBrief(p));
  assert.match(brief, /仙界主線・修羅城/);
  assert.match(brief, /潛入修羅城/);
  assert.doesNotMatch(brief, /仙界前期引導・前期 1/);

  // x1 完成 → 下一個事件 x2 目標房
  st.events.x1 = true;
  assert.equal(w.d.nav.questRoom(p), STORY_EVENTS.find((e) => e.id === 'x2').room);

  // 13 件三大劇情事件完成 → 第二階段續接 MINGHAN_EVENTS（event 01 紅月島圍殺公輸鴻）
  for (const ev of STORY_EVENTS) st.events[ev.id] = true;
  assert.equal(w.d.nav.questRoom(p), MINGHAN_EVENTS[0].room);
  brief = strip(w.d.nav.questBrief(p));
  assert.match(brief, /冥寒仙府現世/);
  assert.match(brief, /Event 01/);

  // 冥寒九大事件全部完成 → 無可導向任務房
  const mh = w.d.lingjie.minghanState(p);
  assert.ok(mh && mh.events, '冥寒事件狀態存在');
  for (const ev of MINGHAN_EVENTS) mh.events[ev.id] = true;
  assert.equal(w.d.nav.questRoom(p), null);
  brief = strip(w.d.nav.questBrief(p));
  assert.match(brief, /已全部完成/);

  // 舊存檔相容：quests.xianjieDone 記錄六章完成亦視為前期完成並同步 xianEarlyDone
  const c2 = await mkX(w, 'vxinlegacy');
  const p2 = c2.player;
  p2.quests.xianjieDone = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'];
  const early2 = w.d.quest.xianjieEarlyEnsure(p2);
  assert.equal(early2.complete, true, 'xianjieDone 六章完成');
  assert.ok(p2.quests.xianEarlyDone.includes('q1'), 'xianEarlyDone 同步');
  assert.equal(w.d.nav.questRoom(p2), 'w-xianjie-huijie/xiuluo-outer-gate');
});

test('v126 仙界 travel quest 文字與右側 UI 任務指引兩階段順序一致', async () => {
  const w = pureWorld();
  installXianjieWorld(w);
  const c = await mkX(w, 'vxinui');
  const p = c.player;

  // 第一階段：UI 第一條主線為前期第一章，文字 questBrief 同步前期引導
  let brief = strip(w.d.nav.questBrief(p));
  let mains = w.d.ui.quest(p).entries.filter((e) => e.kind === 'main');
  assert.match(brief, /仙界前期引導/);
  assert.match(mains[0].title, /^仙界前期主線・第1章：靈寰界復甦・落魄山谷/);
  assert.match(mains[0].desc, /下一步/);
  assert.ok(w.d.ui.quest(p).canTravel, 'UI 可前往任務地點');

  // 前期完成：UI 進行中主線首條為修羅城，文字 questBrief 同步仙界主線・修羅城
  const st = w.d.xianstory.ensure(p);
  for (const ch of ['q1', 'q2', 'q3', 'q4', 'q5', 'q6']) st.early.events[ch] = true;
  brief = strip(w.d.nav.questBrief(p));
  mains = w.d.ui.quest(p).entries.filter((e) => e.kind === 'main');
  assert.match(brief, /仙界主線・修羅城/);
  assert.match(mains[0].title, /^仙界主線・修羅城（0\/4）/);
  assert.match(mains[0].desc, /下一步：修羅城 1・潛入修羅城/);
  assert.equal(w.d.nav.questRoom(p), 'w-xianjie-huijie/xiuluo-outer-gate');

  // 三大劇情全部完成：UI 與文字同步轉入冥寒仙府現世九大事件
  for (const ev of STORY_EVENTS) st.events[ev.id] = true;
  brief = strip(w.d.nav.questBrief(p));
  mains = w.d.ui.quest(p).entries.filter((e) => e.kind === 'main');
  assert.match(brief, /冥寒仙府現世/);
  assert.match(brief, /Event 01/);
  const mhMain = mains.find((e) => /冥寒仙府現世/.test(e.title));
  assert.ok(mhMain, 'UI 列出冥寒仙府現世');
  assert.equal(mhMain.title, '仙界主線・冥寒仙府現世（0/9）');
  assert.match(mhMain.desc, /下一步：Event 01/);
  assert.equal(w.d.nav.questRoom(p), MINGHAN_EVENTS[0].room);

  // e1 完成：文字與 UI 同步下一件 Event 02
  const mh = w.d.lingjie.minghanState(p);
  mh.events.e1 = true;
  brief = strip(w.d.nav.questBrief(p));
  mains = w.d.ui.quest(p).entries.filter((e) => e.kind === 'main');
  const mhMain2 = mains.find((e) => /冥寒仙府現世/.test(e.title));
  assert.match(brief, /Event 02/);
  assert.equal(mhMain2.title, '仙界主線・冥寒仙府現世（1/9）');
  assert.match(mhMain2.desc, /下一步：Event 02/);
  assert.equal(w.d.nav.questRoom(p), MINGHAN_EVENTS[1].room);
});
