// v129：三界師門名額（人界 4／靈界 4／仙界 3＝合計 11）、sect 規則摘要／交通／世界查詢、
// bai 依位面文案，以及 guide.next 與 guide renjie／xianjie／sects 的位面導向。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { strip } from '../core/text.js';
import {
  sectLimit, RENJIE_WORLD_REGION, LINGJIE_WORLD_REGION, XIANJIE_WORLD_REGION,
  RENJIE_SECT_SLOTS, LINGJIE_SECT_SLOTS, XIANJIE_SECT_SLOTS, SANJIE_TOTAL_SECT_SLOTS,
  SECT_TOTAL_SLOTS, TOTAL_SECT_SLOTS, normalizeRenjieFamilyWorlds, FAMILIES,
} from '../core/realms.js';

const PURE = { pureLingjie: true, seed: 129 };
const mk = async (w, id, name, origin) => {
  const c = await newChar(w, id, name, '20 20 20 20', origin);
  c.s.rateLimited = () => false;
  return c;
};

test('v129 realms：三界大界名、名額 4／4／3、合計 11，舊人界字串雙向相容', () => {
  assert.equal(RENJIE_WORLD_REGION, '凡人修仙傳・人界篇');
  assert.equal(LINGJIE_WORLD_REGION, '凡人修仙傳・靈界篇');
  assert.equal(XIANJIE_WORLD_REGION, '凡人修仙傳・仙界篇');
  assert.equal(RENJIE_SECT_SLOTS, 4);
  assert.equal(LINGJIE_SECT_SLOTS, 4);
  assert.equal(XIANJIE_SECT_SLOTS, 3);
  assert.equal(SANJIE_TOTAL_SECT_SLOTS, 11);
  assert.equal(SANJIE_TOTAL_SECT_SLOTS, 4 + 4 + 3);
  // 新舊人界大界名皆回 4 門；舊常數相容保留。
  assert.equal(sectLimit(RENJIE_WORLD_REGION), 4);
  assert.equal(sectLimit('凡人修仙・人界篇'), 4);
  assert.equal(sectLimit(LINGJIE_WORLD_REGION), 4);
  assert.equal(sectLimit(XIANJIE_WORLD_REGION), 3);
  assert.equal(sectLimit('苦境武林'), 2);
  assert.equal(sectLimit('俠客古道'), 2);
  assert.equal(sectLimit('風雲城'), 2);
  for (const r of ['星團', '東方故事', '異想世界', '再戰江湖', '坦格拉美亞', '失落的國度', '金庸修真錄']) {
    assert.equal(sectLimit(r), 1, `${r} 仍只一位`);
  }
  assert.equal(SECT_TOTAL_SLOTS, 13);
  assert.equal(TOTAL_SECT_SLOTS, 17);
});

test('v129 純三界：totalSlots()＝11（人界 4＋靈界 4＋仙界 3）；舊共享世界維持 13／17', () => {
  const pure = makeWorld(PURE);
  const S = pure.d.sect;
  assert.deepEqual(S.worlds().map((wg) => wg.world), [RENJIE_WORLD_REGION, LINGJIE_WORLD_REGION, XIANJIE_WORLD_REGION]);
  assert.deepEqual(S.worlds().map((wg) => wg.limit), [4, 4, 3]);
  assert.deepEqual(S.worlds().map((wg) => wg.sects.length), [25, 22, 17]);
  assert.equal(S.totalSlots(), 11);
  const shared = makeWorld();
  assert.equal(shared.d.sect.totalSlots(), 13, '舊共享世界（未載靈界）維持 13');
  const full = makeWorld({ lingjie: true });
  assert.equal(full.d.sect.totalSlots(), 17, '舊共享世界（人界＋靈界）維持 17');
  // rj-* 人界 25 派正規化為新大界名（fr-* 舊凡人人界仍相容）。
  normalizeRenjieFamilyWorlds();
  assert.ok(Object.entries(FAMILIES).filter(([id]) => id.startsWith('rj-')).every(([, f]) => f.world === RENJIE_WORLD_REGION));
});

test('v129 sect 規則摘要、交通與世界查詢：三界 4／4／3／11、transportInfo 世界名、前綴與短名', () => {
  const w = makeWorld(PURE);
  const S = w.d.sect;
  const rules = strip(S.rulesSummary(null));
  assert.match(rules, /人界 4 門、靈界 4 門、仙界 3 門，三界合計最多 11 門/);
  assert.match(rules, /全服最多同時保有 11 門/);
  assert.doesNotMatch(rules, /凡人修仙傳・靈界篇可拜 4 門/);
  // 舊共享世界規則摘要維持舊文案與 13／17 門。
  const oldRules = strip(makeWorld().d.sect.rulesSummary(null));
  assert.match(oldRules, /星團與多數異界每區可拜 1 門/);
  assert.match(oldRules, /全服最多同時保有 13 門/);
  // transportInfo：三界各自回傳對應大界名與名額，不再一律「星團本土／planetName 靈界」。
  const tRen = S.transportInfo('w-renjie-jingzhou/qixuan-outer-court');
  const tLing = S.transportInfo('w-lingjie-mortal/border-town');
  const tXian = S.transportInfo('w-xianjie-linghuan/luopo-valley');
  assert.equal(tRen.planetName, RENJIE_WORLD_REGION);
  assert.equal(tLing.planetName, LINGJIE_WORLD_REGION);
  assert.equal(tXian.planetName, XIANJIE_WORLD_REGION);
  assert.match(tRen.label, /人界「凡人修仙傳・人界篇」.*4 門/);
  assert.match(tLing.label, /靈界「凡人修仙傳・靈界篇」.*4 門/);
  assert.match(tXian.label, /仙界「凡人修仙傳・仙界篇」.*3 門/);
  for (const t of [tRen, tLing, tXian]) assert.doesNotMatch(t.label, /星團本土/);
  // findWorld：三界板塊前綴、短名與舊人界名皆通。
  assert.equal(S.findWorld('w-renjie-jingzhou')?.world, RENJIE_WORLD_REGION);
  assert.equal(S.findWorld('w-lingjie-tianyuan')?.world, LINGJIE_WORLD_REGION);
  assert.equal(S.findWorld('w-xianjie-linghuan')?.world, XIANJIE_WORLD_REGION);
  assert.equal(S.findWorld('人界')?.world, RENJIE_WORLD_REGION);
  assert.equal(S.findWorld('靈界')?.world, LINGJIE_WORLD_REGION);
  assert.equal(S.findWorld('仙界')?.world, XIANJIE_WORLD_REGION);
  assert.equal(S.findWorld('凡人修仙・人界篇')?.world, RENJIE_WORLD_REGION);
  assert.equal(S.findWorld('凡人修仙傳・人界篇')?.world, RENJIE_WORLD_REGION);
  assert.equal(S.findWorld('不存在世界'), null);
});

test('v129 bai 文案依位面：人界／仙界不再印靈界七派或「最多同時保有 1 門」', async () => {
  // 人界：七玄門入門師尊馬榮可直接拜入（rank2 掌門王絕楚需貢獻 20／經驗 5000）。
  const wRen = makeWorld(PURE);
  const cRen = await mk(wRen, 'bren', '人界拜師', '1');
  const pRen = cRen.player;
  let out = strip(await cRen.cmd('bai 馬榮'));
  assert.match(out, /七玄門/);
  assert.match(out, /人界同一世界可拜 4 門師門/);
  assert.match(out, /人界 4 門／靈界 4 門／仙界 3 門/);
  assert.match(out, /最多同時保有 11 門師門/);
  assert.doesNotMatch(out, /靈界七派|天淵外門|最多同時保有 1 門|純靈界單機版/);
  assert.equal(pRen.sectList().length, 1);
  assert.equal(pRen.sectList()[0].region, RENJIE_WORLD_REGION);
  // 新大界名 betrays 可精準叛出人界單門（不再因少「傳」字失敗）。
  out = strip(await cRen.cmd('betray 凡人修仙傳・人界篇 yes'));
  assert.match(out, /叛出了七玄門/);
  assert.equal(pRen.sectList().length, 0);

  // 仙界：L2027 可拜冷焰宗；額滿名額為 3 門。
  const wXian = makeWorld(PURE);
  const cXian = await mk(wXian, 'bxian', '仙界拜師', '4');
  const pXian = cXian.player;
  const SX = wXian.d.sect;
  const lengyan = SX.get('xian-lengyan');
  assert.ok(lengyan?.rank1?.length, '冷焰宗有入門師父');
  goto(wXian, pXian, lengyan.rank1[0].roomId);
  out = strip(await cXian.cmd(`bai ${lengyan.rank1[0].name}`));
  assert.match(out, /冷焰宗/);
  assert.match(out, /仙界同一世界可拜 3 門師門/);
  assert.match(out, /人界 4 門／靈界 4 門／仙界 3 門/);
  assert.match(out, /最多同時保有 11 門師門/);
  assert.doesNotMatch(out, /靈界七派|天淵外門|最多同時保有 1 門|純靈界單機版/);
  assert.equal(pXian.sectList()[0].region, XIANJIE_WORLD_REGION);
  // 等級不足提示依仙界位面推薦仙界前期勢力，不寫死靈界七派。
  const zhulong = SX.get('xian-zhulong');
  goto(wXian, pXian, zhulong.rank1[0].roomId);
  out = strip(await cXian.cmd(`bai ${zhulong.rank1[0].name}`));
  assert.match(out, /入門需 L2100 以上/);
  assert.match(out, /冷焰宗、無常盟、天狐族/);
  assert.doesNotMatch(out, /天淵外門|靈界七派/);

  // 靈界：維持 L1 可選天淵外門等七派提示與 4 門。
  const wLing = makeWorld(PURE);
  const cLing = await mk(wLing, 'bling', '靈界拜師', '3');
  const pLing = cLing.player;
  const qingming = wLing.d.sect.get('lj-qingmingwei');
  goto(wLing, pLing, qingming.rank1[0].roomId);
  out = strip(await cLing.cmd(`bai ${qingming.rank1[0].name}`));
  assert.match(out, /入門需 L459 以上/);
  assert.match(out, /天淵外門、太一門、小極宮/);
  assert.equal(wLing.d.sect.totalSlots(), 11);
});

test('v129 guide.next 依玩家位面分流：人界→人界六章、靈界→靈界主線、仙界→前期引導', async () => {
  // 人界 L1：第一條推人界六章（七玄門），不推靈界「邊陲凡途」。
  const wRen = makeWorld(PURE);
  const pRen = (await mk(wRen, 'gren', '人界導引', '1')).player;
  const tipsRen = wRen.d.guide.next(pRen);
  assert.equal(tipsRen.length, 3);
  assert.match(tipsRen[0], /人界主線/);
  assert.match(tipsRen[0], /七玄門|越國七玄門/);
  assert.doesNotMatch(tipsRen.join('\n'), /靈界主線|邊陲凡途/);
  // features 清單依人界切換（不出現靈界 9 系統／八大板塊／靈界 22 大勢力）。
  const featRen = strip(wRen.d.guide.features(pRen));
  assert.match(featRen, /人界修練系統總覽/);
  assert.doesNotMatch(featRen, /靈界修練系統總覽|八大板塊|靈界 22 大勢力/);

  // 靈界：維持六章主線推播。
  const wLing = makeWorld(PURE);
  const pLing = (await mk(wLing, 'gling', '靈界導引', '2')).player;
  const tipsLing = wLing.d.guide.next(pLing);
  assert.match(tipsLing[0], /靈界主線/);
  assert.doesNotMatch(tipsLing[0], /人界主線|仙界前期/);
  assert.match(strip(wLing.d.guide.features(pLing)), /靈界修練系統總覽/);

  // 仙界 L2027：推仙界前期引導第一章（靈寰界復甦），不推靈界主線。
  const wXian = makeWorld(PURE);
  const pXian = (await mk(wXian, 'gxian', '仙界導引', '4')).player;
  const tipsXian = wXian.d.guide.next(pXian);
  assert.equal(tipsXian.length, 3);
  assert.match(tipsXian[0], /仙界前期引導主線/);
  assert.match(tipsXian[0], /第1章/);
  assert.match(tipsXian[0], /靈寰界復甦/);
  assert.doesNotMatch(tipsXian.join('\n'), /靈界主線|邊陲凡途|人界主線/);
  const featXian = strip(wXian.d.guide.features(pXian));
  assert.match(featXian, /仙界修練系統總覽/);
  assert.doesNotMatch(featXian, /靈界修練系統總覽|八大板塊|靈界 22 大勢力/);
  // 前期六章完成後改推三大劇情（此處直接標記六章完成）。
  pXian.quests.xianEarlyDone = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'];
  try { wXian.d.xianstory?.ensure?.(pXian); } catch { /* 選配 */ }
  for (const q of ['q1', 'q2', 'q3', 'q4', 'q5', 'q6']) {
    try {
      const st = wXian.d.xianstory?.ensure?.(pXian);
      if (st?.early?.events) st.early.events[q] = true;
    } catch { /* 選配 */ }
  }
  const tipsXian2 = wXian.d.guide.next(pXian);
  assert.match(tipsXian2[0], /仙界三大劇情|仙界冥寒仙府|仙界主線已全數走完/);
  assert.doesNotMatch(tipsXian2[0], /靈界主線|邊陲凡途/);
});

test('v129 guide renjie／xianjie／sects：人界 11 區 25 派六章、仙界 16 區 17 勢力無常盟前期六章三大劇情、sects 依位面', async () => {
  const w = makeWorld(PURE);
  const cRen = await mk(w, 'tren', '人界主題', '1');
  const cLing = await mk(w, 'tling', '靈界主題', '2');
  const cXian = await mk(w, 'txian', '仙界主題', '4');
  const G = w.d.guide;

  // guide renjie：11 區／25 派／六章主線。
  const ren = strip(await cRen.cmd('guide renjie'));
  assert.match(ren, /凡人修仙傳・人界篇/);
  assert.match(ren, /人界 \d+ 區 25 派/);
  assert.match(ren, /大板塊 246 房/);
  assert.match(ren, /25 派/);
  assert.match(ren, /黃楓谷|七玄門/);
  assert.match(ren, /六章主線/);
  assert.match(ren, /越國七玄門/);
  assert.match(ren, /天南・越國與溪國/);
  assert.match(strip(G.topic(cRen.player, '人界')), /人界 \d+ 區 25 派/);

  // guide xianjie：16 區／17 勢力／無常盟／前期六章與三大劇情。
  const xian = strip(await cXian.cmd('guide xianjie'));
  assert.match(xian, /凡人修仙傳・仙界篇/);
  assert.match(xian, /仙界 16 區 17 勢力/);
  assert.match(xian, /16 大仙界板塊 373 房/);
  assert.match(xian, /無常盟/);
  assert.match(xian, /xian-wuchang/);
  assert.match(xian, /前期六章/);
  assert.match(xian, /三大劇情高潮/);
  assert.match(xian, /修羅城/);
  assert.match(xian, /冥寒仙府現世/);
  assert.match(strip(G.topic(cXian.player, '仙界')), /仙界 16 區 17 勢力/);

  // guide sects：依當前位面顯示該界師門；sects all 看三界 64 派總覽。
  const sectsRen = strip(await cRen.cmd('guide sects'));
  assert.match(sectsRen, /人界篇 \d+ 區 25 派師門一覽（同一世界最多拜 4 門）/);
  assert.match(sectsRen, /黃楓谷（rj-huangfeng）/);
  assert.doesNotMatch(sectsRen, /天淵外門|冷焰宗/);
  const sectsLing = strip(await cLing.cmd('guide sects'));
  assert.match(sectsLing, /22 大拜師勢力/);
  assert.match(sectsLing, /天淵外門/);
  const sectsXian = strip(await cXian.cmd('guide sects'));
  assert.match(sectsXian, /仙界篇 16 區 17 勢力師門一覽（同一世界最多拜 3 門）/);
  assert.match(sectsXian, /冷焰宗（xian-lengyan）/);
  assert.match(sectsXian, /無常盟（xian-wuchang）/);
  assert.doesNotMatch(sectsXian, /天淵外門|黃楓谷/);
  const all = strip(await cRen.cmd('guide sects all'));
  assert.match(all, /三界 64 派師門總覽（人界 25／靈界 22／仙界 17，合計 64 派）/);
  assert.match(all, /黃楓谷（rj-huangfeng）/);
  assert.match(all, /天淵外門（lj-tianyuan-outer）/);
  assert.match(all, /冷焰宗（xian-lengyan）/);
});




