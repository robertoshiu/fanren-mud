// v103：師門索引 daemon（sect）、sect 指令、help family／UI 共用資料 API，以及 nav 尋路支援。
// 覆蓋 shared（人界／人界＋靈界）與純靈界（只 22 派、名額 4、世界名「凡人修仙傳・靈界篇」）。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar } from './helpers.js';
import { LINGJIE_WORLD_REGION, RENJIE_WORLD_REGION, XIANJIE_WORLD_REGION, SANJIE_TOTAL_SECT_SLOTS } from '../core/realms.js';
import { LINGJIE_SECTS } from '../core/content/lingjie-sects.js';

const strip = (t) => String(t || '').replace(/\{[A-Z]+\}/g, '');
const LINGJIE_IDS = new Set(LINGJIE_SECTS.map((s) => s.id));

test('shared 世界（人界）：sect 指令與索引 97 派／11 世界／13 名額，總覽、世界、門派、師父、id 查詢', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  const S = w.d.sect;

  assert.ok(w.cmds.get('sect'), 'sect 指令已註冊');
  assert.equal(w.cmds.get('門派'), w.cmds.get('sect'), 'aliases 門派可用');
  assert.equal(w.cmds.get('師門'), w.cmds.get('sect'), 'aliases 師門可用');
  assert.ok(S && S.all, 'sect daemon 已註冊');
  assert.equal(S.all().length, 97);
  assert.equal(S.worlds().length, 11);
  assert.equal(S.totalSlots(), 13, '未載入靈界的人界總名額維持 13');
  assert.ok(S.all().every((s) => !s.isLingjie && !LINGJIE_IDS.has(s.id)), '人界世界不可列出靈界 22 派');

  const overview = strip(await c.cmd('sect'));
  assert.match(overview, /星團與九大異界師門總覽/);
  assert.match(overview, /共 97 派，已拜 0\/13 門/);
  assert.match(overview, /華山派/);
  assert.match(overview, /黃楓谷/);
  assert.doesNotMatch(overview, /靈界・太一門/);

  const byWorld = strip(await c.cmd('sect 苦境武林'));
  assert.match(byWorld, /苦境武林・師門一覽（共 9 派｜已拜 0\/2 門）/);
  assert.match(byWorld, /儒門/);
  assert.match(byWorld, /portal pili/);

  const bySect = strip(await c.cmd('sect 華山派'));
  assert.match(bySect, /華山派（huashan）/);
  assert.match(bySect, /寧中則/);
  assert.match(bySect, /傳授武功與絕招/);
  assert.match(bySect, /紫霞神功/);
  assert.match(bySect, /前往/);
  assert.match(bySect, /看路線/);

  const byMaster = strip(await c.cmd('sect 李化元'));
  assert.match(byMaster, /黃楓谷（fr-huangfeng）/);
  assert.match(byMaster, /李化元/);
  assert.match(byMaster, /青元劍訣/);
  assert.match(byMaster, /靈根需求/);

  const byId = strip(await c.cmd('sect huashan'));
  assert.match(byId, /華山派（huashan）/);
  assert.match(byId, /寧中則/);

  const byAll = strip(await c.cmd('sect all'));
  assert.match(byAll, /星團・師門一覽/);
  assert.match(byAll, /凡人修仙傳・人界篇・師門一覽/);

  // 查無此派／多個部分符合時有明確提示，不拋錯。
  assert.match(strip(await c.cmd('sect 不存在的門派xyz')), /找不到/);
  const multi = strip(await c.cmd('sect 金'));
  assert.ok(multi.length > 0);

  // UI／help family 共用欄位（ui.sects 與 help 轉交會讀）。
  const huashan = S.get('huashan');
  assert.equal(huashan.name, '華山派');
  assert.equal(huashan.world, '再戰江湖');
  assert.equal(huashan.limit, 1);
  assert.equal(huashan.primaryRoomId, 'w-jianghu/zhengqi-hall');
  assert.equal(huashan.rank1[0].name, '寧中則');
  assert.equal(huashan.rank1[0].roomId, 'w-jianghu/zhengqi-hall');
  assert.ok(huashan.rank2.length >= 1 && huashan.rank2.every((m) => m.rank === 2));
  assert.ok(huashan.skills.some((s) => s.id === 'zixia-shengong'));
  assert.ok(huashan.force?.name);
  assert.ok(huashan.lodge?.place);
  assert.ok(huashan.items.manual?.name);
  assert.ok(huashan.transport?.label);
  for (const fn of ['all', 'get', 'worlds', 'totalSlots', 'findWorld', 'find', 'resolveRoom', 'rulesSummary', 'formatOverview', 'formatWorld', 'formatDetail']) {
    assert.equal(typeof S[fn], 'function', `sect daemon 需提供 ${fn}`);
  }
  assert.equal(S.find('李化元').sect?.id, 'fr-huangfeng');
  assert.equal(S.find('huashan').sect?.id, 'huashan');
  assert.equal(S.findWorld('w-xiake')?.world, '俠客古道');
});

test('shared 世界（人界＋靈界）：119 派／12 世界／17 名額，人界與靈界查詢並存', async () => {
  const w = makeWorld({ lingjie: true });
  const c = await newChar(w);
  const p = c.player;
  const S = w.d.sect;

  assert.equal(S.all().length, 119, '97 人界＋22 靈界');
  assert.equal(S.worlds().length, 12);
  assert.equal(S.totalSlots(), 17, '人界 13＋靈界 4＝TOTAL_SECT_SLOTS');
  const ljWorld = S.worlds().find((wg) => wg.world === LINGJIE_WORLD_REGION);
  assert.ok(ljWorld, '世界一覽含凡人修仙傳・靈界篇');
  assert.equal(ljWorld.limit, 4);
  assert.equal(ljWorld.sects.length, 22);
  assert.ok(ljWorld.sects.every((s) => s.limit === 4 && s.isLingjie));

  const overview = strip(await c.cmd('sect'));
  assert.match(overview, /共 119 派，已拜 0\/17 門/);
  assert.match(overview, /凡人修仙傳・靈界篇（22 派｜可拜 4 門）/);
  assert.match(overview, /華山派/);
  assert.match(overview, /靈界・太一門/);

  assert.match(strip(await c.cmd('sect 苦境武林')), /苦境武林・師門一覽（共 9 派｜已拜 0\/2 門）/);
  assert.match(strip(await c.cmd('sect 華山派')), /華山派（huashan）/);
  assert.match(strip(await c.cmd('sect 苦境武林')), /portal pili/);

  const lj = strip(await c.cmd('sect lj-taiyi'));
  assert.match(lj, /靈界・太一門（大晉正脈）（lj-taiyi）/);
  assert.match(lj, /太一純陽長老/);
  assert.match(lj, /門派道具與貢獻兌換/);
  assert.match(lj, /本區名額：已拜 0\/4 門/);

  const ljMaster = strip(await c.cmd('sect 韓立'));
  assert.match(ljMaster, /青元宮（lj-qingyuan）/);
  assert.match(ljMaster, /青元劍訣/);
  assert.match(ljMaster, /辟邪神雷/);

  // 靈界 22 派順序依規格表（天淵外門第一、涅槃聖祖宮最後）。
  assert.equal(S.find('靈界・太一門').sect?.id, 'lj-taiyi');
  assert.equal(S.find('lj-qingyuan').sect?.id, 'lj-qingyuan');
  assert.equal(ljWorld.sects[0].id, 'lj-tianyuan-outer');
  assert.equal(ljWorld.sects.at(-1).id, 'lj-niepan');

  // help family 的規則摘要以實際世界動態計數。
  const rules = strip(S.rulesSummary(p));
  assert.match(rules, /最多同時保有.*17 門/);
  assert.match(rules, /凡人修仙傳・靈界篇可拜 4 門/);
});

test('純靈界：只列 22 派、名額 4、世界名「凡人修仙傳・靈界篇」；查詢與 nav 尋路支援門派／師父／id', async () => {
  const w = makeWorld({ pureLingjie: true });
  const c = await newChar(w, 'tester', '靈界測試', '20 20 20 20', '3');
  const p = c.player;
  const S = w.d.sect;

  assert.ok(w.cmds.get('sect'), '純靈界也註冊 sect 指令');
  assert.ok(S, '純靈界也註冊 sect daemon');
  assert.equal(S.all().length, 65, '三界預載：靈界 22 派＋人界 26 派＋仙界 17 派');
  assert.equal(S.all().filter((s) => s.isLingjie).length, 22);
  assert.ok(S.all().filter((s) => s.isLingjie).every((s) => LINGJIE_IDS.has(s.id) && s.isLingjie));
  assert.equal(S.worlds().length, 3);
  // v129 三界固定順序：人界（4 門）→靈界（4 門）→仙界（3 門），合計 11 門。
  assert.deepEqual(S.worlds().map((wg) => wg.world), [RENJIE_WORLD_REGION, LINGJIE_WORLD_REGION, XIANJIE_WORLD_REGION]);
  const [rjW, ljW, xjW] = S.worlds();
  assert.equal(rjW.world, '凡人修仙傳・人界篇');
  assert.equal(rjW.limit, 4);
  assert.equal(rjW.sects.length, 26);
  assert.equal(ljW.world, LINGJIE_WORLD_REGION);
  assert.equal(ljW.world, '凡人修仙傳・靈界篇');
  assert.equal(ljW.limit, 4);
  assert.equal(ljW.sects.length, 22);
  assert.equal(xjW.world, XIANJIE_WORLD_REGION);
  assert.equal(xjW.limit, 3);
  assert.equal(xjW.sects.length, 17);
  assert.equal(S.totalSlots(), SANJIE_TOTAL_SECT_SLOTS);
  assert.equal(S.totalSlots(), 11);
  assert.equal(rjW.sects.find((s) => s.id === 'rj-huangfeng')?.limit, 4);
  assert.equal(ljW.sects[0].id, 'lj-tianyuan-outer');

  const overview = strip(await c.cmd('sect'));
  assert.match(overview, /凡人修仙傳・三界師門總覽（人界／靈界／仙界）（共 65 派，已拜 0\/11 門）/);
  assert.match(overview, /天淵外門/);
  assert.match(overview, /涅槃聖祖宮/);
  assert.doesNotMatch(overview, /華山派|苦境武林/);

  const byWorld = strip(await c.cmd('sect 凡人修仙傳・靈界篇'));
  assert.match(byWorld, /凡人修仙傳・靈界篇・師門一覽（共 22 派｜已拜 0\/4 門）/);
  const byShortWorld = strip(await c.cmd('sect 靈界'));
  assert.match(byShortWorld, /凡人修仙傳・靈界篇・師門一覽/);
  assert.match(byShortWorld, /靈界・太一門/);

  const byId = strip(await c.cmd('sect lj-taiyi'));
  assert.match(byId, /靈界・太一門（大晉正脈）（lj-taiyi）/);
  assert.match(byId, /太一純陽長老/);
  assert.match(byId, /本區名額：已拜 0\/4 門/);
  assert.match(byId, /傳授武功與絕招/);
  assert.match(byId, /純陽破魔劍/);
  assert.match(byId, /前往/);
  assert.doesNotMatch(byId, /華山|黃楓谷/);

  assert.match(strip(await c.cmd('sect 太一門')), /太一門/); // 三界預載後同名門派（人界太一門／靈界太一門）可並存，精確查詢走 lj-taiyi
  assert.match(strip(await c.cmd('sect 太一純陽長老')), /靈界・太一門（大晉正脈）/);
  const hanli = strip(await c.cmd('sect 韓立'));
  assert.match(hanli, /青元宮（lj-qingyuan）/);
  assert.match(hanli, /青元劍訣/);
  assert.match(hanli, /大庚劍陣/);
  assert.match(hanli, /春黎劍陣/);
  assert.match(hanli, /青蟠劍陣/);
  assert.match(strip(await c.cmd('sect 青元宮')), /青元宮（lj-qingyuan）/);

  // 純靈界不應因人界 FAMILIES 定義而查得到人界門派／世界。
  assert.equal(S.find('huashan').sect, null);
  assert.equal(S.find('華山派').sect, null);
  assert.equal(S.findWorld('苦境武林'), null);
  assert.equal(S.get('huashan'), null);
  assert.match(strip(await c.cmd('sect 華山派')), /找不到/);

  // nav.resolve：門派名／familyId／師父名／英文 alias／proto id／世界代號與世界名。
  assert.equal(w.d.nav.resolve(p, 'lj-taiyi'), 'w-lingjie-dajin-sects/taiyi-outer-gate');
  assert.equal(w.d.nav.resolve(p, '靈界・太一門（大晉正脈）'), 'w-lingjie-dajin-sects/taiyi-outer-gate');
  assert.equal(w.d.nav.resolve(p, '太一純陽長老'), 'w-lingjie-dajin-sects/taiyi-sun-hall');
  assert.equal(w.d.nav.resolve(p, 'taiyi-elder'), 'w-lingjie-dajin-sects/taiyi-sun-hall');
  assert.equal(w.d.nav.resolve(p, 'w-lingjie-mortal/taiyi-elder'), 'w-lingjie-dajin-sects/taiyi-sun-hall');
  assert.equal(w.d.nav.resolve(p, '韓立'), 'w-lingjie-tianyuan/qingyuan-palace');
  assert.equal(w.d.nav.resolve(p, '青元宮'), 'w-lingjie-tianyuan/qingyuan-palace');
  assert.equal(w.d.nav.resolve(p, '白澤'), 'w-lingjie-wilds/bahuang-zhenling-palace');
  assert.equal(w.d.nav.resolve(p, 'w-lingjie-mojie/han-li-dacheng'), 'w-lingjie-tianyuan/qingyuan-palace');
  assert.equal(w.d.nav.resolve(p, '華山派'), null);
  assert.equal(w.d.nav.resolve(p, 'lj-not-found'), null);
  // 原有房間 id 與房名解析不受影響（v2.2 portal 等尋路仍經原流程）。
  assert.equal(w.d.nav.resolve(p, 'w-lingjie-mortal/taiyi-sun-hall'), 'w-lingjie-dajin-sects/taiyi-sun-hall');
  assert.equal(w.d.nav.resolve(p, '太一純陽劍殿'), 'w-lingjie-dajin-sects/taiyi-sun-hall');

  // 純靈界規則摘要與 UI 共用資料。
  const rules = strip(S.rulesSummary(p));
  assert.match(rules, /人界 4 門、靈界 4 門、仙界 3 門，三界合計最多 11 門/);
  assert.match(rules, /全服最多同時保有.*11 門/);
  assert.match(rules, /sect 〈門派或師父名〉/);
  const taiyi = S.get('lj-taiyi');
  assert.equal(taiyi.world, LINGJIE_WORLD_REGION);
  assert.equal(taiyi.limit, 4);
  assert.equal(taiyi.primaryRoomId, 'w-lingjie-dajin-sects/taiyi-outer-gate');
  assert.equal(taiyi.rank1[0].name, '太一純陽接引執事');
  assert.equal(taiyi.rank1[0].roomId, 'w-lingjie-dajin-sects/taiyi-outer-gate');
  assert.ok(taiyi.skills.some((s) => s.id === 'chunyang-pomo-jian'), '靈界太一門正統劍訣');
  assert.ok(taiyi.skills.some((s) => s.id === 'taiyi-jinguang-yin'), '靈界太一門正統印法');
  assert.equal(taiyi.skills.some((s) => s.id === 'wuxing-wanfa'), false, '不再共用人界天道盟五行萬法決');
  assert.ok(taiyi.force?.name);
});

test('跨世界隔離：FAMILIES 被靈界 install 汙染後，shared 不列靈界、純靈界不列人界、shared＋靈界兩者皆列', async () => {
  const shared = makeWorld();
  const pure = makeWorld({ pureLingjie: true });
  const full = makeWorld({ lingjie: true });

  // shared 的索引在純靈界 install 之後才首次建立：仍不可把 FAMILIES 的靈界條目列進來。
  assert.equal(shared.d.sect.all().length, 97);
  assert.equal(shared.d.sect.worlds().length, 11);
  assert.equal(shared.d.sect.totalSlots(), 13);
  assert.ok(shared.d.sect.all().every((s) => !s.isLingjie));
  assert.equal(shared.d.sect.find('lj-taiyi').sect, null);
  assert.equal(shared.d.nav.resolve({ room: () => shared.room('village/square') }, 'lj-taiyi'), null);

  assert.equal(pure.d.sect.all().length, 65);
  assert.equal(pure.d.sect.worlds().length, 3);
  assert.equal(pure.d.sect.totalSlots(), 11);
  assert.equal(pure.d.sect.all().filter((s) => s.isLingjie).length, 22);
  assert.equal(pure.d.sect.find('huashan').sect, null);

  assert.equal(full.d.sect.all().length, 119);
  assert.equal(full.d.sect.worlds().length, 12);
  assert.equal(full.d.sect.totalSlots(), 17);
  assert.equal(full.d.sect.all().filter((s) => s.isLingjie).length, 22);
  assert.equal(full.d.sect.all().filter((s) => !s.isLingjie).length, 97);
});
