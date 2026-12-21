import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { strip } from '../core/text.js';
import { installXianjieWorld, XIANJIE_ROOM_COUNT } from '../core/content/xianjie-world.js';
import { XIANJIE_ITEMS } from '../core/content/xianjie-items.js';
import { MINGHAN_ITEMS } from '../core/content/xianjie-minghan.js';
import { STORY_ITEMS } from '../core/content/xianjie-stories.js';
import { PET_ITEMS } from '../core/content/pet-items.js';
import {
  WUCHANG_HALLS, WUCHANG_HALL_BY_ID, WUCHANG_CATALOG, WUCHANG_CATALOG_BY_ID, CATEGORY_NAMES,
  TIER_NAMES, TIER_STONES, WUCHANG_NPCS, WUCHANG_EXTRA_SPAWNS, WUCHANG_FOE_KEYS,
  findCatalogItem, catalogProtoId, catalogForHall,
} from '../core/content/wuchang-catalog.js';

const pureWorld = (seed = 42) => makeWorld({ pureLingjie: true, seed });
const mk = async (w, id, name, origin = '4') => {
  const c = await newChar(w, id, name, '20 20 20 20', origin);
  c.s.rateLimited = () => false;
  return c;
};
const kill = (w, p, zone, key, name, level) => w.d.lingjie.onKill(p, { protoId: `${zone}/${key}`, name, level });
const invCount = (p, protoId) => (p.inv || []).filter((it) => it.protoId === protoId).length;

test('v121 無常盟六大拍賣會與 T1–T6 全品項清冊：81 品、四大品類、六階皆在估值區間、6 階截胡劫修已掛載且世界驗證乾淨', () => {
  assert.equal(WUCHANG_HALLS.length, 6);
  assert.deepEqual(WUCHANG_HALLS.map((h) => h.id), ['heifeng-island', 'shutian-shengjiang', 'jukun-yukun', 'heiyou-moyu', 'liujin-wanbao', 'jiuyuan-secret']);
  assert.deepEqual(WUCHANG_HALLS.map((h) => h.minLevel), [2027, 2250, 2345, 2500, 2789, 3150]);
  assert.deepEqual(WUCHANG_HALLS.map((h) => h.minRank), [1, 1, 1, 1, 2, 2]);
  for (const h of WUCHANG_HALLS) {
    assert.ok(h.name && h.zone && h.desc && h.rivals.length >= 3, `會場 ${h.id}`);
    assert.ok(catalogForHall(h.id).length >= 12, `${h.name} 至少 12 件常駐品項`);
  }
  assert.equal(WUCHANG_CATALOG.length, 81);
  assert.equal(WUCHANG_CATALOG_BY_ID['pill-taiyi-dan'].name, '太乙丹');
  assert.deepEqual([...new Set(WUCHANG_CATALOG.map((x) => x.category))].sort(), ['manual', 'pet', 'pill', 'weapon']);
  assert.deepEqual([...new Set(WUCHANG_CATALOG.map((x) => x.tier))].sort(), [1, 2, 3, 4, 5, 6]);
  for (const item of WUCHANG_CATALOG) {
    assert.ok(CATEGORY_NAMES[item.category], `${item.id} 品類`);
    assert.ok(TIER_NAMES[item.tier], `${item.id} 品階`);
    const [lo, hi] = TIER_STONES[item.tier];
    assert.ok(item.baseValue >= lo && item.baseValue <= hi, `${item.name} T${item.tier} 估值 ${item.baseValue} 於 ${lo}–${hi}`);
    assert.ok(item.halls.length >= 1 && item.halls.every((h) => WUCHANG_HALL_BY_ID[h]), `${item.name} 會場`);
    assert.equal(item.barterAllowed, true);
  }
  // 原著代表品項
  const reps = {
    太乙丹: ['pill-taiyi-dan', 4, 9500], 重水雷珠: ['mat-zhongshui-leizhu', 2, 1100], 琅銑雲石: ['mat-langxian-yunshi', 2, 900],
    玄芷晶石: ['mat-xuanzhi-jingshi', 3, 3200], 紫陽暖玉: ['mat-ziyang-nuanyu', 3, 3000], 火丹砂: ['pet-huodansha', 3, 2600],
    萬輪果: ['pill-wanlun-guo', 1, 300], 大羅道丹: ['pill-daluo-daodan', 5, 55000], 大五行幻世訣殘卷: ['manual-daxing-wuxing-can', 5, 70000],
    跨界星辰石: ['pet-kuajie-xingchen', 6, 240000], 白骨京觀: ['mat-baigu-jingguan', 5, 68000],
  };
  for (const [name, [id, tier, val]] of Object.entries(reps)) {
    const it = findCatalogItem(name);
    assert.ok(it, `${name} 可查`);
    assert.equal(it.id, id); assert.equal(it.tier, tier); assert.equal(it.baseValue, val);
  }
  assert.equal(findCatalogItem('xian/langxian-yunshi').id, 'mat-langxian-yunshi');
  assert.equal(catalogProtoId(WUCHANG_CATALOG_BY_ID['pill-taiyi-dan']), 'xian/taiyi-yuxian-dan');
  assert.equal(catalogProtoId(WUCHANG_CATALOG_BY_ID['mat-xuanzhi-jingshi']), 'xian/wc-mat-xuanzhi-jingshi');
  // 世界掛載：81 品中有 75 品新增原型（6 品沿用既有仙界奇物）、6 階截胡劫修入場、世界驗證乾淨
  const w = pureWorld();
  const res = installXianjieWorld(w);
  assert.equal(res.rooms, 336);
  assert.equal(XIANJIE_ROOM_COUNT, 336);
  assert.deepEqual(w.validate(), []);
  assert.equal(WUCHANG_FOE_KEYS.length, 6);
  const foeLevels = { 'w-xianjie-linghuan/wc-jiexiu-t1': 2200, 'w-xianjie-beihan/wc-jiexiu-t2': 2340, 'w-xianjie-jinyuan/wc-jiexiu-t3': 2780, 'w-xianjie-zhongtu/wc-jiexiu-t4': 3450, 'w-xianjie-huijie/wc-jiexiu-t5': 4300, 'w-xianjie-tianting/wc-jiexiu-t6': 4590 };
  for (const [id, lv] of Object.entries(foeLevels)) {
    assert.ok(w.protos.has(id), `截胡劫修 ${id}`);
    assert.equal(w.protos.get(id)._v121, true);
    assert.equal(w.protos.get(id).level, lv);
  }
  for (const [zone, room, key] of WUCHANG_EXTRA_SPAWNS) {
    assert.ok(w.room(`${zone}/${room}`).spawns.some((s) => String(s.id || s.npc || '').includes(key)), `${zone}/${room} 生怪 ${key}`);
  }
  assert.ok(w.protos.has('xian/wc-mat-xuanzhi-jingshi'));
  assert.equal(w.protos.get('xian/wc-mat-xuanzhi-jingshi').name, '玄芷晶石');
  assert.equal(w.protos.get('xian/wc-mat-xuanzhi-jingshi').value, 3200 * 10000);
  assert.ok(w.protos.has('xian/langxian-yunshi'));
  assert.equal(XIANJIE_ITEMS.length, 32);
  assert.equal(MINGHAN_ITEMS.length, 10);
  assert.equal(STORY_ITEMS.length, 5);
  assert.equal(PET_ITEMS.length, 39);
  // 原著 NPC 利奇馬回歸，模擬玩家已改名避開
  assert.equal(w.protos.get('w-xianjie-taisui/liqima').name, '利奇馬');
  assert.equal(w.protos.get('w-xianjie-taisui/liqima').aliases.includes('厲奇馬'), true);
  const simNames = (w.d.sim?.all?.() || []).map((s) => s.name);
  assert.equal(simNames.includes('利奇馬'), false, '模擬玩家不得再叫利奇馬');
  assert.ok(Object.keys(WUCHANG_NPCS).length >= 5);
});

test('v121 拍賣會指令：六大會場狀態、等級與紅級／貉十一權限、全品項檢索（名稱／品類／品階／用途）', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vauctiona', '拍賣檢索');
  const p = c.player;
  const W = w.d.wuchang, A = w.d.wuchangauction, Lw = w.d.leveling;
  let out = strip(await c.cmd('mask auction'));
  assert.match(out, /無常盟神念拍賣大會・全仙域六會場/);
  for (const nm of ['黑風島大拍賣會', '蜀天聖將地下拍賣與交換會', '聚琨城・玉昆樓慶典拍賣會', '黑鼬城・魔域秘市拍賣會', '鎏金城・萬寶節頂級拍賣大會', '九元城百域天材＆無常盟天字號秘拍']) assert.ok(out.includes(nm), `會場 ${nm}`);
  assert.match(out, /壓軸競拍（3 件）/);
  // 黑風島可入場，蜀天聖將需 L2250
  out = strip(await c.cmd('mask auction list heifeng-island'));
  assert.match(out, /黑風島大拍賣會/);
  assert.match(out, /重水雷珠｜法寶與道具・T2/);
  assert.match(out, /琅銑雲石/);
  out = strip(await c.cmd('mask auction list shutian-shengjiang'));
  assert.match(out, /拍賣會未解鎖.*需 L2250\+/);
  // 鎏金城需 L2789 + 紅級權限（貉十一／紅級／積分 200）
  out = strip(await c.cmd('mask auction list liujin-wanbao'));
  assert.match(out, /未解鎖.*需 L2789\+/);
  Lw.setLevel(p, 2789);
  out = strip(await c.cmd('mask auction list liujin-wanbao'));
  assert.match(out, /未解鎖.*紅級/);
  W.grantMask(p, '貉十一', '青');
  out = strip(await c.cmd('mask auction list liujin-wanbao T4'));
  assert.match(out, /鎏金城・萬寶節頂級拍賣大會/);
  assert.match(out, /太乙丹/);
  assert.match(out, /《煉神術》第四～五層/);
  // 積分 200 亦視為紅級權限
  const c2 = await mk(w, 'vauctionb', '積分紅級');
  const p2 = c2.player;
  Lw.setLevel(p2, 3150);
  W.ensure(p2);
  p2.wuchang.points = 200;
  assert.equal(A.hasRedAccess(p2), true);
  out = strip(await c2.cmd('mask auction list jiuyuan-secret pet'));
  assert.match(out, /九元城百域天材/);
  assert.match(out, /跨界星辰石/);
  // 全品項檢索：名稱／品類／品階／用途
  out = strip(await c.cmd('mask auction search 太乙丹'));
  assert.match(out, /pill-taiyi-dan｜太乙丹｜丹藥與丹方・T4/);
  assert.match(out, /估值 9500 仙元石/);
  out = strip(await c.cmd('mask auction search 靈寵 T4'));
  assert.match(out, /pet-wucai-benyuan｜五彩火池本源精火/);
  assert.match(out, /pet-taiyi-huixian｜太乙灰仙殘魂粹/);
  out = strip(await c.cmd('mask auction search 祛煞'));
  assert.match(out, /玄芷晶石/);
  assert.match(out, /肅煞丹/);
  out = strip(await c.cmd('mask auction search 精炎童子'));
  assert.match(out, /pet-wucai-benyuan/);
  out = strip(await c.cmd('mask search 大周天'));
  assert.match(out, /manual-dazhoutian-upper/);
  out = strip(await c.cmd('mask auction search 不存在的仙物'));
  assert.match(out, /命中 0 件/);
});

test('v121 拍賣競拍與直購：NPC 動態加價、壓軸得標、甘九真免手續費、Tier4+ 黑吃黑截殺與反殺', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vauctionc', '競拍直購');
  const p = c.player;
  const W = w.d.wuchang, A = w.d.wuchangauction, Lw = w.d.leveling, F = w.d.fanren, xs = p.fanren.xianjie;
  Lw.setLevel(p, 2789);
  W.ensure(p);
  p.wuchang.points = 200; // 紅級權限但未持貉十一 → 可觸發黑吃黑
  assert.equal(A.hasRedAccess(p), true);
  assert.equal(A.hasExtraMask(p), false);
  xs.xianyuanShi = 5000;
  const lot = A.featuredLots('heifeng-island')[0];
  assert.equal(lot.item.name, '重水雷珠');
  assert.equal(lot.startBid, 880);
  assert.ok(lot.npcCeiling > lot.startBid);
  // 低價出價 → NPC 大能加價壓過
  let out = strip(await c.cmd(`mask auction bid ${lot.lotId} 900`));
  assert.match(out, /【競拍】/);
  assert.match(out, /壓過你的 900/);
  let st = p.wuchang.auction.bids[lot.lotId];
  assert.equal(st.won, false);
  assert.ok(st.currentBid > 900);
  out = strip(await c.cmd(`mask auction bid ${lot.lotId} 950`));
  assert.match(out, /出價須高於目前最高價/);
  // 出價達 NPC 上限 → 得標
  out = strip(await c.cmd(`mask auction bid ${lot.lotId} ${lot.npcCeiling}`));
  assert.match(out, /【壓軸競拍得標】重水雷珠/);
  assert.equal(p.fanren.xianjie.xianyuanShi, 5000 - lot.npcCeiling);
  assert.ok(invCount(p, 'xian/wc-mat-zhongshui-leizhu') >= 1);
  assert.equal(p.wuchang.auction.bids[lot.lotId].won, true);
  // 直購：含 10% 匿名手續費（未與甘九真同行）
  xs.xianyuanShi = 5000;
  out = strip(await c.cmd('mask auction buy 琅銑雲石'));
  assert.match(out, /【拍賣直購成交】以 990 仙元石購得【琅銑雲石】/);
  assert.equal(p.fanren.xianjie.xianyuanShi, 5000 - 990);
  assert.ok(invCount(p, 'xian/langxian-yunshi') >= 1);
  // 甘九真納入雙修（後備／靈寵欄）→ 免手續費
  p.partner = { learned: true, roster: { ganjiuzhen: { id: 'ganjiuzhen', name: '甘九真', baseLevel: 3920, level: 3920 } }, active: ['ganjiuzhen'], bench: [] };
  assert.equal(W.partnerDiscount(p), 0.4);
  xs.xianyuanShi = 5000;
  out = strip(await c.cmd('mask auction buy 玄芷晶石'));
  assert.match(out, /以 3200 仙元石購得【玄芷晶石】/);
  assert.match(out, /甘九真庇護免手續費/);
  assert.equal(p.fanren.xianjie.xianyuanShi, 5000 - 3200);
  // Tier 4+ 直購未戴備用面具（貉十一）＋ rng 命中 → 黑吃黑截殺事件；反殺得戰利品
  const rng0 = w.rng.chance;
  w.rng.chance = () => true;
  xs.xianyuanShi = 50000;
  const beforeAlert = p.wuchang.alert;
  out = strip(await c.cmd('mask auction buy pill-taiyi-dan'));
  w.rng.chance = rng0;
  assert.match(out, /【拍賣直購成交】以 9500 仙元石購得【太乙丹】/);
  assert.match(out, /【暗網異動】.*黑吃黑截殺/);
  assert.ok(p.wuchang.auction.ambush, '埋伏已標記');
  assert.equal(p.wuchang.auction.ambush.tier, 4);
  const stonesBeforeAmbush = p.fanren.xianjie.xianyuanShi;
  out = strip(await c.cmd('mask auction ambush'));
  assert.match(out, /【反殺黑吃黑截殺者】/);
  assert.match(out, /仙元石 \+360/);
  assert.equal(p.fanren.xianjie.xianyuanShi, stonesBeforeAmbush + 120 + 4 * 60);
  assert.equal(p.wuchang.auction.ambush, null);
  assert.equal(p.wuchang.alert, beforeAlert + 3); // 直購 Tier4 警戒 +5 ×0.6（甘九真庇護 -40%）＝+3
  // 佩戴貉十一後 Tier4+ 不再觸發黑吃黑
  W.grantMask(p, '貉十一', '青');
  w.rng.chance = () => true;
  xs.xianyuanShi = 50000;
  out = strip(await c.cmd('mask auction buy pill-tianqing-dan'));
  w.rng.chance = rng0;
  assert.match(out, /【拍賣直購成交】/);
  assert.equal(p.wuchang.auction.ambush, null, '戴貉十一免黑吃黑');
});

test('v121 主動以物易物預覽：ΔT 四模式自動配對（同階退溢價／跨一階／跨二階雙階段／大跨度階梯換寶鍊）＋對口加成與多件 A＋仙元石補貼', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vbartera', '換寶預覽');
  const p = c.player;
  const A = w.d.wuchangauction;
  // 模式二：琅銑雲石 T2 換 玄芷晶石 T3（ΔT=+1）
  let pv = A.preview(p, '琅銑雲石 for 玄芷晶石');
  assert.equal(pv.ok, true);
  assert.equal(pv.tierDelta, 1);
  assert.equal(pv.mode, 'standard_barter_quest');
  assert.equal(pv.quest.requiredTier, 3);
  assert.match(pv.quest.title, /T3 標準交換懸賞・玄芷晶石/);
  assert.equal(pv.quest.objectives[0].target, 'wc-jiexiu-t3');
  let out = strip(await c.cmd('mask barter preview 琅銑雲石 for 玄芷晶石'));
  assert.match(out, /模式二：跨一階以物易物（單階段懸賞）/);
  assert.match(out, /自動配對|配對任務：《T3 標準交換懸賞/);
  // 模式三：重水雷珠 T2 換《煉神術》第四～五層 T4（ΔT=+2），雷系對口
  pv = A.preview(p, '重水雷珠 for manual-lianshen-4');
  assert.equal(pv.tierDelta, 2);
  assert.equal(pv.mode, 'high_risk_contract');
  assert.equal(pv.quest.requiredTier, 4);
  assert.equal(pv.quest.objectives[0].count, 2, '跨二階雙階段＝需 2 次 T4 委託進度');
  assert.equal(pv.quest.stages.length, 2);
  assert.equal(pv.affinity.key, 'thunder-body-soul');
  assert.equal(pv.effectiveMatchValue, Math.round(1100 * 1.2), '雷／體／神識對口免 20% 估值折損');
  // 模式四：琅銑雲石 T2 換大羅道丹 T5（ΔT=+3）→ 自動階梯換寶鍊 T3→T4→T5（3 階）
  pv = A.preview(p, '琅銑雲石 for pill-daluo-daodan');
  assert.equal(pv.tierDelta, 3);
  assert.equal(pv.mode, 'barter_chain');
  assert.equal(pv.chain.length, 3);
  assert.deepEqual(pv.chain.map((x) => x.item.tier), [3, 4, 5]);
  assert.equal(pv.chain[2].item.id, 'pill-daluo-daodan');
  assert.equal(pv.quest.requiredTier, 3, '第一階任務錨定中繼 T3');
  // 丹道對口：萬輪果（丹道主材）換太乙丹 → 階梯換寶鍊＋丹道對口（目標數量 -30%）
  pv = A.preview(p, '萬輪果 for 太乙丹');
  assert.equal(pv.mode, 'barter_chain');
  assert.equal(pv.affinity.key, 'alchemy');
  assert.equal(pv.affinity.name, '丹道對口');
  assert.equal(pv.quest.objectives[0].count, 1, '基數 1 × 0.7 取整下限 1');
  pv = A.preview(p, '重水雷珠 for manual-lianshen-6');
  assert.equal(pv.mode, 'barter_chain');
  assert.equal(pv.affinity.key, 'thunder-body-soul');
  // 多件 A ＋ 仙元石補貼：火丹砂＋低階火髓晶 for 太乙丹 ＋1000 → 合併估值 3750，ΔT=+1
  pv = A.preview(p, '火丹砂,低階火髓晶 for 太乙丹 +1000');
  assert.equal(pv.ok, true);
  assert.equal(pv.offerItems.length, 2);
  assert.equal(pv.extraStones, 1000);
  assert.equal(pv.effectiveValue, 2600 + 150 + 1000);
  assert.equal(pv.tierDelta, 1);
  assert.equal(pv.mode, 'standard_barter_quest');
  assert.equal(pv.affinity.key, 'alchemy');
  out = strip(await c.cmd('mask barter preview 火丹砂,低階火髓晶 for 太乙丹 +1000'));
  assert.match(out, /模式二：跨一階以物易物/);
  assert.match(out, /丹道對口/);
  // 模式一：玄芷晶石 T3 換紫陽暖玉 T3（同階平換，溢價 85% 退還）
  pv = A.preview(p, '玄芷晶石 for 紫陽暖玉');
  assert.equal(pv.tierDelta, 0);
  assert.equal(pv.mode, 'escrow_delivery');
  assert.equal(pv.refund, Math.floor((3200 - 3000) * 0.85));
  out = strip(await c.cmd('mask barter preview 玄芷晶石 for 紫陽暖玉'));
  assert.match(out, /模式一：同階平換／高換低（神念託管交割）/);
  assert.match(out, /溢價退還：交割後退還 170 仙元石/);
  // 查無品項
  pv = A.preview(p, '不存在物 for 太乙丹');
  assert.equal(pv.ok, false);
});

test('v121 換寶託管流程：new 鎖入託管→擊殺截胡劫修推進→claim 交割目標；同階溢價退還 85%', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vbarterb', '換寶託管');
  const p = c.player;
  const F = w.d.fanren, LJ = w.d.lingjie, A = w.d.wuchangauction;
  const xs = p.fanren.xianjie;
  xs.xianyuanShi = 300;
  // grant 2 琅銑雲石（protoId xian/langxian-yunshi）
  F.grantItem(p, 'xian/langxian-yunshi', 2);
  assert.equal(invCount(p, 'xian/langxian-yunshi'), 2);
  let out = strip(await c.cmd('mask barter new 琅銑雲石 for 玄芷晶石'));
  assert.match(out, /【無常盟換寶委託成立】wc-barter-0001/);
  assert.match(out, /模式二：跨一階以物易物/);
  const order = p.wuchang.barter.orders['wc-barter-0001'];
  assert.ok(order);
  assert.equal(order.status, 'in_progress');
  assert.equal(order.escrowLocked, true);
  assert.equal(order.offerItems[0].name, '琅銑雲石');
  assert.equal(order.target.name, '玄芷晶石');
  assert.equal(order.mode, 'standard_barter_quest');
  assert.equal(order.tierDelta, 1);
  assert.equal(order.matchedQuest.requiredTier, 3);
  assert.equal(order.matchedQuest.objectives[0].progress, 0);
  assert.equal(invCount(p, 'xian/langxian-yunshi'), 1, '一件琅銑雲石已鎖入神念託管');
  assert.equal(p.fanren.xianjie.xianyuanShi, 300);
  // 未完成不得交割
  out = strip(await c.cmd('mask barter claim wc-barter-0001'));
  assert.match(out, /【換寶未完成】wc-barter-0001 仍缺：T3 截胡劫修 0\/1/);
  out = strip(await c.cmd('mask barter list'));
  assert.match(out, /wc-barter-0001【進行中】模式二/);
  assert.match(out, /進度：T3 截胡劫修 0\/1/);
  // 擊殺 T3 截胡劫修 → 推進任務並提示可 claim
  c.out.length = 0;
  kill(w, p, 'w-xianjie-jinyuan', 'wc-jiexiu-t3', 'T3 金仙截胡劫修', 2780);
  assert.match(strip(c.out.join('')), /【無常盟換寶任務完成】T3 標準交換懸賞・玄芷晶石（wc-barter-0001）/);
  assert.equal(order.matchedQuest.objectives[0].progress, 1);
  // claim：交割 A、取得玄芷晶石，無溢價退還
  out = strip(await c.cmd('mask barter claim wc-barter-0001'));
  assert.match(out, /【換寶交割完成】wc-barter-0001：正式交割託管籌碼，取得【玄芷晶石】/);
  assert.equal(order.status, 'completed');
  assert.equal(order.escrowLocked, false);
  assert.ok(invCount(p, 'xian/wc-mat-xuanzhi-jingshi') >= 1);
  assert.equal(invCount(p, 'xian/langxian-yunshi'), 1);
  assert.equal(p.fanren.xianjie.xianyuanShi, 300);
  out = strip(await c.cmd('mask barter claim wc-barter-0001'));
  assert.match(out, /已完成交割/);
  // 模式一：玄芷晶石（T3 3200）換重水雷珠（T2 1100）→ 高換低託管交割，溢價退還 85%
  out = strip(await c.cmd('mask barter new 玄芷晶石 for 重水雷珠'));
  assert.match(out, /wc-barter-0002/);
  assert.match(out, /模式一：同階平換／高換低/);
  const o2 = p.wuchang.barter.orders['wc-barter-0002'];
  assert.equal(o2.mode, 'escrow_delivery');
  assert.equal(o2.matchedQuest.requiredTier, 2);
  kill(w, p, 'w-xianjie-beihan', 'wc-jiexiu-t2', 'T2 真仙圓滿截胡劫修', 2340);
  out = strip(await c.cmd('mask barter claim wc-barter-0002'));
  assert.match(out, /取得【重水雷珠】/);
  assert.match(out, /溢價差額 85% 退還 1785 仙元石/);
  assert.equal(o2.status, 'completed');
  assert.ok(invCount(p, 'xian/wc-mat-zhongshui-leizhu') >= 1);
  assert.equal(p.fanren.xianjie.xianyuanShi, 300 + Math.floor((3200 - 1100) * 0.85));
  assert.equal(w.d.wuchang.partnerDiscount(p), 1);
  assert.ok(A);
});

test('v121 換寶取消與冷卻、高危雙階段、階梯換寶鍊中繼、託管上限 3→5（貉十一）、仙元石補貼退還', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vbarterc', '換寶進階');
  const p = c.player;
  const F = w.d.fanren, W = w.d.wuchang, Lw = w.d.leveling, LJ = w.d.lingjie;
  const xs = p.fanren.xianjie;
  Lw.setLevel(p, 3000);
  xs.xianyuanShi = 2000;
  // ── 取消與冷卻：補貼 300 仙元石＋火丹砂，取消 100% 退還、目標冷卻 600 脈搏
  F.grantItem(p, 'xian/wc-pet-huodansha', 1);
  let out = strip(await c.cmd('mask barter new 火丹砂 for pill-tianqing-dan +300'));
  assert.match(out, /wc-barter-0001/);
  assert.equal(p.fanren.xianjie.xianyuanShi, 1700, '補貼仙元石已扣');
  assert.equal(invCount(p, 'xian/wc-pet-huodansha'), 0, '火丹砂已鎖入託管');
  out = strip(await c.cmd('mask barter cancel wc-barter-0001'));
  assert.match(out, /【已取消換寶委託】wc-barter-0001：100% 退還託管物\s*【火丹砂】與 300 仙元石/);
  assert.equal(p.wuchang.barter.orders['wc-barter-0001'].status, 'cancelled');
  assert.equal(p.fanren.xianjie.xianyuanShi, 2000);
  assert.equal(invCount(p, 'xian/wc-pet-huodansha'), 1, '火丹砂已退還');
  assert.ok(p.wuchang.auction.cooldowns['pill-tianqing-dan'] > (w.pulses || 0));
  out = strip(await c.cmd('mask barter new 火丹砂 for pill-tianqing-dan +300'));
  assert.match(out, /【撮合冷卻中】目標【天青丹】/);
  // ── 高危雙階段（ΔT=+2）：重水雷珠 T2 換《煉神術》第四～五層 T4，需 2 次 T4 擊殺進度
  F.grantItem(p, 'xian/wc-mat-zhongshui-leizhu', 1);
  out = strip(await c.cmd('mask barter new 重水雷珠 for manual-lianshen-4'));
  assert.match(out, /wc-barter-0002/);
  assert.match(out, /模式三：跨二階越級換寶（雙階段高危懸賞）/);
  const hr = p.wuchang.barter.orders['wc-barter-0002'];
  assert.equal(hr.matchedQuest.objectives[0].count, 2);
  assert.equal(hr.matchedQuest.stages.length, 2);
  kill(w, p, 'w-xianjie-zhongtu', 'wc-jiexiu-t4', 'T4 太乙截胡劫修', 3450);
  assert.equal(hr.matchedQuest.objectives[0].progress, 1);
  out = strip(await c.cmd('mask barter claim wc-barter-0002'));
  assert.match(out, /【換寶未完成】.*1\/2/);
  kill(w, p, 'w-xianjie-zhongtu', 'wc-jiexiu-t4', 'T4 太乙截胡劫修', 3450);
  assert.equal(hr.matchedQuest.objectives[0].progress, 2);
  const rng0 = w.rng.chance;
  w.rng.chance = () => true; // 雷體神識對口：25% 附贈功法修煉心得
  out = strip(await c.cmd('mask barter claim wc-barter-0002'));
  w.rng.chance = rng0;
  assert.match(out, /取得【《煉神術》第四～五層】/);
  assert.match(out, /賣家附贈功法修煉心得/);
  assert.equal(hr.status, 'completed');
  assert.ok(invCount(p, 'xian/wc-manual-lianshen-4') >= 1);
  // ── 大跨度階梯換寶鍊（ΔT=+3）：琅銑雲石 T2 → 大羅道丹 T5，3 階中繼 T3→T4→T5
  F.grantItem(p, 'xian/langxian-yunshi', 1);
  out = strip(await c.cmd('mask barter new 琅銑雲石 for pill-daluo-daodan'));
  assert.match(out, /wc-barter-0003/);
  assert.match(out, /模式四：大跨度階梯換寶鍊/);
  const ch = p.wuchang.barter.orders['wc-barter-0003'];
  assert.equal(ch.chain.length, 3);
  const mid1 = ch.chain[0].item, mid2 = ch.chain[1].item, fin = ch.chain[2].item;
  assert.equal(mid1.tier, 3); assert.equal(mid2.tier, 4); assert.equal(fin.id, 'pill-daluo-daodan');
  kill(w, p, 'w-xianjie-jinyuan', 'wc-jiexiu-t3', 'T3 金仙截胡劫修', 2780);
  out = strip(await c.cmd('mask barter claim wc-barter-0003'));
  assert.match(out, /【階梯換寶鍊・第 1\/3 階交割】取得中繼寶物/);
  assert.equal(ch.stageIndex, 1);
  assert.equal(ch.status, 'in_progress');
  assert.equal(ch.matchedQuest.requiredTier, 4, '自動銜接第二階 T4 任務');
  assert.ok(invCount(p, catalogProtoId(mid1)) >= 1);
  kill(w, p, 'w-xianjie-zhongtu', 'wc-jiexiu-t4', 'T4 太乙截胡劫修', 3450);
  out = strip(await c.cmd('mask barter claim wc-barter-0003'));
  assert.match(out, /第 2\/3 階交割/);
  assert.equal(ch.stageIndex, 2);
  assert.equal(ch.matchedQuest.requiredTier, 5);
  kill(w, p, 'w-xianjie-huijie', 'wc-jiexiu-t5', 'T5 大羅截胡劫修', 4300);
  out = strip(await c.cmd('mask barter claim wc-barter-0003'));
  assert.match(out, /取得【大羅道丹】/);
  assert.equal(ch.status, 'completed');
  assert.ok(invCount(p, 'xian/wc-pill-daluo-daodan') >= 1);
  // ── 託管上限：青級 3 筆；持貉十一（青級備用面具）5 筆
  F.grantItem(p, 'xian/wc-pill-xuejing-ou', 7);
  let seq = p.wuchang.barter.seq;
  for (let i = 0; i < 3; i++) {
    out = strip(await c.cmd('mask barter new 血晶藕 for pill-linghai-dan'));
    assert.match(out, new RegExp(`wc-barter-${String(seq + i + 1).padStart(4, '0')}`));
  }
  seq = p.wuchang.barter.seq;
  assert.equal(seq, 6);
  out = strip(await c.cmd('mask barter new 血晶藕 for pill-linghai-dan'));
  assert.match(out, /【換寶委託已滿】同時最多掛起 3 筆/);
  W.grantMask(p, '貉十一', '青');
  out = strip(await c.cmd('mask switch 貉十一'));
  assert.match(out, /已切換佩戴青級面具【貉十一】/);
  assert.equal(W.activeMask(p).codename, '貉十一');
  out = strip(await c.cmd('mask barter new 血晶藕 for pill-linghai-dan'));
  assert.match(out, /wc-barter-0007/);
  out = strip(await c.cmd('mask barter new 血晶藕 for pill-linghai-dan'));
  assert.match(out, /wc-barter-0008/);
  const activeCount = Object.values(p.wuchang.barter.orders).filter((o) => o.status === 'in_progress').length;
  assert.equal(activeCount, 5, '持貉十一上限 5 筆');
  out = strip(await c.cmd('mask barter new 血晶藕 for pill-linghai-dan'));
  assert.match(out, /【換寶委託已滿】同時最多掛起 5 筆/);
  // ── 甘九真納入雙修 → 拍賣與換寶免手續費、天庭警戒累積 -40%
  p.partner = { learned: true, roster: { ganjiuzhen: { id: 'ganjiuzhen', name: '甘九真', baseLevel: 3920, level: 3920 } }, active: ['ganjiuzhen'], bench: [] };
  assert.equal(W.partnerDiscount(p), 0.4);
  out = strip(await c.cmd('mask barter preview 琅銑雲石 for 玄芷晶石'));
  assert.match(out, /免手續費（甘九真後備被動）；天庭警戒值累積 -40%/);
});
