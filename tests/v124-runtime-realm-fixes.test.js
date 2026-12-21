import test from 'node:test';
import assert from 'node:assert/strict';
import { Player } from '../core/entity.js';
import { makeWorld, newChar, goto, makeClient } from './helpers.js';

const pureWorld = (seed = 42) => makeWorld({ pureLingjie: true, seed });
const mk = async (w, id, origin, name = `測${id}`) => {
  const c = await newChar(w, id, name, '20 20 20 20', origin);
  c.s.rateLimited = () => false;
  return c;
};
// 模擬「重登」：以同一份存檔 JSON 在新世界建立角色並走 login.enter。
async function relogin(json, opts = {}) {
  const w = opts.world || pureWorld(opts.seed ?? 42);
  const p = Player.fromJSON(w, json);
  const c = makeClient(w);
  await w.d.login.enter(p, c.s, false);
  return { w, p, c };
}

test('v124 開機即掛載三界：靈界 234＋人界 168＋仙界 369＝771 房、36 板塊，audit 回傳各界 reachable', () => {
  const w = pureWorld();
  assert.equal(w.rooms.size, 771);
  assert.equal(w.zones.size, 36);
  assert.equal(w.lingjieRoomCount, 234);
  assert.equal(w.renjieRoomCount, 168);
  assert.equal(w.xianjieRoomCount, 369);
  for (const id of [
    'w-lingjie-tianyuan/feisheng-platform', 'w-lingjie-mortal/border-town',
    'w-renjie-jingzhou/qixuan-outer-court', 'w-xianjie-linghuan/luopo-valley',
  ]) assert.ok(w.room(id), `開機即可查房間 ${id}`);
  const a = w.d.worldmap.audit('all');
  assert.equal(a.realms.lingjie.reachable, 234, '靈界自 border-town 可達 234 房');
  assert.equal(a.realms.xianjie.reachable, 369, '仙界自 luopo-valley 可達 369 房');
  assert.ok(a.realms.renjie.reachable >= 78 && a.realms.renjie.reachable <= 168, `人界可達 ${a.realms.renjie.reachable}/168`);
  assert.equal(a.realms.renjie.start, 'w-renjie-jingzhou/qixuan-outer-court');
  assert.equal(a.realms.lingjie.start, 'w-lingjie-mortal/border-town');
  assert.equal(a.realms.xianjie.start, 'w-xianjie-linghuan/luopo-valley');
});

test('v124 重登人界角色不會回靈界飛昇台；仙界角色重登仍在仙界；fallback 依出身位面', async () => {
  const w = pureWorld();
  const cr = await mk(w, 'vrenlog', '1', '人界重登');
  assert.equal(cr.player.origin, 'fanren-renjie');
  assert.equal(cr.player.room().id, 'w-renjie-jingzhou/qixuan-outer-court');
  assert.match(w.d.lingjie.startSummary(cr.player), /【人界篇開局完成】/);
  assert.doesNotMatch(w.d.lingjie.startSummary(cr.player), /靈界篇開局完成/);
  const { p: pr, c: cr2 } = await relogin(cr.player.toJSON());
  assert.equal(pr.room().id, 'w-renjie-jingzhou/qixuan-outer-court', '人界重登仍在人界起點');
  assert.match(cr2.text(), /歡迎回到人界/);
  assert.doesNotMatch(cr2.text(), /靈界飛昇台|歡迎回到靈界/);

  // 人界存檔位置失效（且無 recall）→ 依出身 fallback 回人界起點，而非靈界飛昇台
  const badRen = cr.player.toJSON();
  delete badRen.recall;
  delete badRen.location;
  const { p: pr3 } = await relogin(badRen);
  assert.equal(pr3.room().id, 'w-renjie-jingzhou/qixuan-outer-court');
  assert.equal(pr3.room().zone, 'w-renjie-jingzhou');

  // 仙界角色重登仍在仙界
  const cx = await mk(w, 'vxianlog', '4', '仙界重登');
  assert.equal(cx.player.origin, 'fanren-xianjie');
  assert.equal(cx.player.room().id, 'w-xianjie-linghuan/luopo-valley');
  assert.match(w.d.lingjie.startSummary(cx.player), /【仙界篇開局完成】/);
  const { p: px, c: cx2 } = await relogin(cx.player.toJSON());
  assert.equal(px.room().id, 'w-xianjie-linghuan/luopo-valley', '仙界重登仍在仙界起點');
  assert.match(cx2.text(), /歡迎回到仙界/);
  assert.doesNotMatch(cx2.text(), /歡迎回到靈界|靈界飛昇台/);
  const badX = cx.player.toJSON();
  delete badX.recall;
  delete badX.location;
  const { p: px2 } = await relogin(badX);
  assert.equal(px2.room().id, 'w-xianjie-linghuan/luopo-valley', '仙界壞位置 fallback 回仙界起點');

  // 靈界本土凡人與飛昇檔 fallback 仍各自回原起點
  const cl = await mk(w, 'vloclog', '3', '靈界本土');
  assert.equal(cl.player.room().id, 'w-lingjie-mortal/border-town');
  const badL = cl.player.toJSON();
  delete badL.recall;
  delete badL.location;
  const { p: pl } = await relogin(badL);
  assert.equal(pl.room().id, 'w-lingjie-mortal/border-town');
  const ca = await mk(w, 'vasclog', '2', '飛昇重登');
  assert.equal(ca.player.room().id, 'w-lingjie-tianyuan/feisheng-platform');
  const badA = ca.player.toJSON();
  delete badA.recall;
  delete badA.location;
  const { p: pa, c: ca2 } = await relogin(badA);
  assert.equal(pa.room().id, 'w-lingjie-tianyuan/feisheng-platform');
  assert.match(ca2.text(), /歡迎回到靈界/);
});

test('v124 login 自動補掛：未預載人界／仙界的共用世界，依角色存檔位置掛載再落地', async () => {
  const w = makeWorld({ lingjie: true });
  w.renjieInstalled = false; w.renjieRoomCount = 0;
  w.lingjieInstalled = true;
  // 仙界角色存檔：世界尚未掛載仙界，enter 前補掛
  assert.equal(w.xianjieInstalled, undefined);
  const json = {
    id: 'vlazylog', name: '補掛仙修', gender: 'male', pwHash: 'x', origin: 'fanren-xianjie',
    level: 2027, attrs: { str: 20, int: 20, con: 20, dex: 20, luck: 20 }, location: 'w-xianjie-linghuan/luopo-valley',
  };
  const p = Player.fromJSON(w, json);
  const c = makeClient(w);
  await w.d.login.enter(p, c.s, false);
  assert.equal(p.room().id, 'w-xianjie-linghuan/luopo-valley');
  assert.equal(w.xianjieInstalled, true, 'enter 前已自動 installXianjie');
  // 已遭掛載的世界再次 enter（重登）仍留在仙界
  const { p: p2 } = await relogin(p.toJSON(), { world: w });
  assert.equal(p2.room().id, 'w-xianjie-linghuan/luopo-valley');
});

test('v124 死亡安全復活：fanren 無 ghost 區不再送 ghost/entry、無「虛數迴廊」文案，幽魂重登不掉回靈界飛昇台', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vdielog', '1', '人界死者');
  const p = c.player;
  assert.equal(w.room('ghost/entry'), null, '純三界世界沒有 ghost 區');
  goto(w, p, 'w-renjie-jingzhou/luori-cliff');
  c.clear();
  w.d.death.playerDie(p, null);
  const out = c.text();
  assert.doesNotMatch(out, /虛數迴廊|資料之海/);
  assert.match(out, /還陽/);
  assert.equal(p.ghost, true);
  assert.equal(p.room().zone, 'w-renjie-jingzhou', '死亡後神魂留在同區安全地帶');
  assert.ok(p.room().has('safe'), '安全房');
  w.d.death.revive(p);
  assert.equal(p.ghost, false);
  assert.equal(p.room().zone, 'w-renjie-jingzhou');

  // 死後直接重登（存檔 ghost=true）：仍在人界安全區，且不再幽魂
  goto(w, p, 'w-renjie-jingzhou/luori-cliff');
  w.d.death.playerDie(p, null);
  const json = p.toJSON();
  json.ghost = true;
  const { p: p2, c: c2 } = await relogin(json);
  assert.equal(p2.ghost, false, 'fanren 無 ghost 區，重登即還陽');
  assert.equal(p2.room().zone, 'w-renjie-jingzhou');
  assert.notEqual(p2.room().id, 'w-lingjie-tianyuan/feisheng-platform');
  assert.doesNotMatch(c2.text(), /歡迎回到靈界|靈界飛昇台/);

  // 仙界角色死亡：安全復活於仙界，不掉回靈界
  const cx = await mk(w, 'vdiexlog', '4', '仙界死者');
  const px = cx.player;
  goto(w, px, 'w-xianjie-heifeng/heifeng-cliff');
  cx.clear();
  w.d.death.playerDie(px, null);
  assert.doesNotMatch(cx.text(), /虛數迴廊/);
  assert.equal(px.ghost, true);
  assert.equal(px.room().zone, 'w-xianjie-heifeng');
  assert.ok(px.room().has('safe'));
});

test('v124 travel plane 門檻：L1 不可偷渡靈界／仙界，原出身位面可返，L987+／L2027+ 放行', async () => {
  const w = pureWorld();
  const cr = await mk(w, 'vtrlog', '1', '人界初修');
  const pr = cr.player;
  assert.equal(pr.level, 1);
  let out = await cr.cmd('travel plane lingjie');
  assert.match(out, /尚未飛昇靈界/);
  assert.equal(pr.room().zone, 'w-renjie-jingzhou');
  out = await cr.cmd('travel plane xianjie');
  assert.match(out, /尚未飛昇仙界/);
  assert.equal(pr.room().zone, 'w-renjie-jingzhou');
  out = await cr.cmd('travel plane renjie');
  assert.match(out, /跨界抵達.*（人界）/);
  assert.equal(pr.room().zone, 'w-renjie-kunwu');
  assert.equal(pr.fanren.lingjie.active, true, '開局 active=true 不再是偷渡依據');

  // 靈界本土 L1：可返靈界，但不可下探人界或上仙界
  const cl = await mk(w, 'vtllog', '3', '靈界初修');
  const pl = cl.player;
  assert.equal(pl.level, 1);
  assert.match(await cl.cmd('travel plane renjie'), /無法回溯人界/);
  assert.equal(pl.room().zone, 'w-lingjie-mortal');
  assert.match(await cl.cmd('travel plane xianjie'), /尚未飛昇仙界/);
  assert.match(await cl.cmd('travel plane lingjie'), /跨界抵達.*（靈界）/);

  // 仙界 L2027：可降靈界／人界
  const cx = await mk(w, 'vtxlog', '4', '仙界真修');
  const px = cx.player;
  assert.equal(px.level, 2027);
  let o2 = await cx.cmd('travel plane lingjie');
  assert.match(o2, /跨界抵達.*（靈界）/);
  assert.equal(px.room().id, 'w-lingjie-tianyuan/feisheng-platform');
  o2 = await cx.cmd('travel plane renjie');
  assert.match(o2, /跨界抵達.*（人界）/);
  assert.equal(px.room().zone, 'w-renjie-kunwu');

  // 人界 L987+ 化神可飛昇靈界
  const cr2 = await mk(w, 'vtrtwolog', '1', '人界化神');
  w.d.leveling.setLevel(cr2.player, 987);
  const o3 = await cr2.cmd('travel plane lingjie');
  assert.match(o3, /跨界抵達.*（靈界）/);
  assert.equal(cr2.player.room().id, 'w-lingjie-tianyuan/feisheng-platform');
});

test('v124 worldmap.audit 抓到不可達房間並回傳每界 reachable', () => {
  const w = pureWorld();
  const ok = w.d.worldmap.audit('all');
  assert.equal(ok.realms.xianjie.reachable, 369);
  assert.equal(ok.realms.lingjie.reachable, 234);
  // 人工孤立一間仙界房：移除所有指向它的 exits／portals（模擬跨板塊斷鏈）
  const target = 'w-xianjie-taisui/taisui-core-vault';
  const r = w.room(target);
  assert.ok(r, '目標房存在');
  const start = ok.realms.xianjie.start;
  r.exits = {};
  r.portals = [];
  for (const o of w.rooms.values()) {
    for (const [d, to] of Object.entries(o.exits || {})) if (to === target) delete o.exits[d];
    if (o.portals?.length) o.portals = o.portals.filter((q) => q?.to !== target);
  }
  const bad = w.d.worldmap.audit('xianjie');
  assert.equal(bad.ok, false);
  const msg = `不可達：${target}（自 ${start} 經 exits+portals 無法抵達）`;
  assert.ok(bad.errors.includes(msg), `應報出不可達：${bad.errors.filter((e) => e.startsWith('不可達：')).slice(0, 3).join('；')}`);
  assert.equal(bad.realms.xianjie.reachable, 368);
  assert.equal(bad.realms.xianjie.rooms, 369);
  assert.equal(w.d.worldmap.audit('lingjie').ok, true, '其他位面不受影響');
});
