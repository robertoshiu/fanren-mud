import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { PET_ITEMS, PET_ITEM_IDS } from '../core/content/pet-items.js';
import { PET_SPECIES } from '../core/daemons/pet.js';

const pureWorld = (seed = 42) => makeWorld({ pureLingjie: true, seed });
const mk = (w, id = 'v115') => newChar(w, id, '仙界修士', '20 20 20 20', '3');
const strip = (t) => String(t).replace(/\{[A-Z]+\}/g, '');

test('v115 驚蟄十二變引導任務鏈：金悅→天鵬試煉白璧／雷蘭→越隆授總綱→refine blood 四階段', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vjzguide');
  const p = c.player;
  const Lw = w.d.leveling;
  const LJ = w.d.lingjie;
  const F = w.d.fanren;
  Lw.setLevel(p, 1688);
  goto(w, p, 'w-lingjie-tianyuan/tianyuan-south-gate');

  // 尚未取得總綱：refine blood 被拒
  let out = strip(await c.cmd('refine blood 山嶽巨猿'));
  assert.match(out, /未得總綱/);
  assert.match(out, /越隆老祖/);

  // Step 01 金悅仙子
  LJ.onAsk(p, 'w-lingjie-fengyuan-clans/jinyue-xianzi', '驚蟄十二變');
  let g = LJ.jingzheGuide(p);
  assert.ok(g.step >= 1);
  // Step 02 擊敗白璧 / 請益雷蘭
  LJ.onAsk(p, 'w-lingjie-fengyuan-clans/leilan', '天鵬試煉');
  g = LJ.jingzheGuide(p);
  assert.ok(g.step >= 2);
  // Step 03 越隆老祖授總綱
  LJ.onAsk(p, 'w-lingjie-fengyuan-clans/yuelong-laozu', '驚蟄十二變總綱');
  g = LJ.jingzheGuide(p);
  assert.equal(g.charter, true);

  // refine blood 需持有真血且於 spirit_rich
  out = strip(await c.cmd('refine blood 山嶽巨猿'));
  assert.match(out, /沒有|你身上沒有/);
  F.grantItem(p, 'w-lingjie-wilds/shanyue-jingxue', 1);
  out = strip(await c.cmd('refine blood 山嶽巨猿'));
  assert.match(out, /煉化山嶽巨猿/);
  assert.equal(Object.keys(p.fanren.lingjie.bloods).length, 1);
  assert.equal(LJ.formCount(p), 1);
  assert.equal(LJ.jingzheGuide(p).stage, 0);

  // 4 變達成：雙相切換解鎖（3→4）
  for (const [item, name] of [['w-lingjie-wilds/zhenfeng-jingxue', '真鳳'], ['w-lingjie-wilds/leipeng-zhenxue', '雷鵬'], ['w-lingjie-wilds/qingluan-jingxue', '青鸞']]) {
    F.grantItem(p, item, 1);
    out = strip(await c.cmd(`refine blood ${name}`));
    assert.match(out, /驚蟄十二變・煉化/, `${name} 可煉化：${out.slice(0, 60)}`);
  }
  assert.equal(LJ.formCount(p), 4);
  g = LJ.jingzheGuide(p);
  assert.equal(g.stage, 1, '4 變 → 第一階（3 變門檻已達）');
  assert.equal(LJ.sagaState(p).formDualSwitch, true, '4 變解鎖雙相切換');
  // 仙界延續提示：L2789+ 已達 12 變可昇華（此處僅檢查 guide 文字）
  out = strip(await c.cmd('lingjie jingzhe'));
  assert.match(out, /完整引導任務鏈/);
  assert.match(out, /Step 03 越隆授總綱.*✔/);
  assert.match(out, /目前進度：已修 4\/12 變/);
});

test('v115 飛昇仙界五階段導引：ascend check／start 飛昇雷劫、靈寰界甦醒、玄竅重塑、記憶解封、踏入北寒', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vascflow');
  const p = c.player;
  const Lw = w.d.leveling;
  const LJ = w.d.lingjie;
  Lw.setLevel(p, 2026);
  p.gold = 35000;
  const F = w.d.fanren;
  // 前置未完成
  p.quests = p.quests || {};
  p.quests.linesDone = (p.quests.linesDone || []).filter((x) => x !== 'w-lingjie-fengyuan');
  let out = strip(await c.cmd('ascend check'));
  assert.match(out, /前置檢核/);
  assert.match(out, /① 修為境界：✔ 達靈界大乘圓滿 L2026/);
  assert.match(out, /② 主線進度：○ 完成靈界終章「風元血祭・斬真仙馬良」/);
  goto(w, p, 'w-lingjie-mojie/feisheng-immortal-dais');
  out = strip(await c.cmd('ascend start'));
  assert.match(out, /飛昇未備/);

  // 完成主線終章
  p.quests.linesDone.push('w-lingjie-fengyuan');
  out = strip(await c.cmd('ascend check'));
  assert.match(out, /完成靈界終章「風元血祭・斬真仙馬良」✔|主線進度：✔/);
  // ascend start → 觸發飛昇雷劫（渡劫原型）
  out = strip(await c.cmd('ascend start'));
  assert.match(out, /飛昇雷劫/);
  assert.equal(p.level, 2026, '尚未破境');
  w.d.combat.stopAll(p); p.targets = [];
  // 擊敗天劫後突破
  p.trialPassed = 'zhenxian';
  p.hp = p.maxHp;
  const rng0 = w.rng.chance; w.rng.chance = () => true;
  out = strip(await c.cmd('breakthrough'));
  w.rng.chance = rng0;
  assert.match(out, /突破到了「真仙」境界/);
  assert.equal(p.realm, 9);
  assert.equal(p.level, 2027);
  assert.equal(w.xianjieInstalled, true);
  assert.equal(p.room().id, 'w-xianjie-linghuan/luopo-valley', '捲入靈寰界落魄山谷');
  let ad = LJ.ascensionState(p);
  assert.equal(ad.stage, 3);
  assert.equal(ad.memorySealed, true);
  assert.equal(ad.meridianDamaged, true);
  assert.equal(p.gold, 35000, '靈石完整保留不歸零');
  // Stage 4：L2050+（或修習小北斗星元功）玄竅重塑
  Lw.setLevel(p, 2050);
  LJ.syncXianjie(p);
  ad = LJ.ascensionState(p);
  assert.equal(ad.stage, 4);
  assert.equal(ad.meridianDamaged, false);
  // 高升客棧解記憶封塵
  goto(w, p, 'w-xianjie-linghuan/fushan-inn');
  LJ.syncAscension(p);
  assert.equal(LJ.ascensionState(p).memorySealed, false);
  // L2150+ 靈寰跨界飛昇台 → Stage 5 北寒仙域
  Lw.setLevel(p, 2150);
  goto(w, p, 'w-xianjie-linghuan/linghuan-dais');
  LJ.syncXianjie(p);
  assert.equal(LJ.ascensionState(p).stage, 5);
  // 仙元石兌換：10,000 靈石 → 1 仙元石
  const xy0 = LJ.xianState(p).xianyuanShi || 0;
  out = strip(await c.cmd('ascend exchange 1'));
  assert.match(out, /兌換 1 仙元石/);
  assert.equal(p.gold, 25000);
  assert.equal(LJ.xianState(p).xianyuanShi, xy0 + 1);
  out = strip(await c.cmd('ascend check'));
  assert.match(out, /第 5\/5 階段/);
});

test('v115 靈寵系統：4 大靈寵收服、4 格專屬裝備、餵養與仙界化形（精炎火鳥→精炎童子）', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vpetflow');
  const p = c.player;
  const Lw = w.d.leveling;
  const F = w.d.fanren;
  const PD = w.d.pet;
  assert.equal(PET_ITEMS.length, 39);
  assert.equal(PET_ITEM_IDS.length, 39);
  // L666 收服精炎火鳥
  Lw.setLevel(p, 666);
  let out = strip(await c.cmd('pet'));
  assert.match(out, /靈寵名冊/);
  assert.match(out, /精炎火鳥/);
  assert.ok(p.pets[PET_SPECIES.jingyan.id], 'p.pets 有 pet_jingyan');
  const pet = p.pets[PET_SPECIES.jingyan.id];
  assert.equal(pet.stage, 'lingjie');
  assert.deepEqual(Object.keys(pet.slots).sort(), ['pet_armor', 'pet_charm', 'pet_core', 'pet_weapon']);
  // 4 格裝備：靈界 4 件
  F.grantItem(p, 'pet/qiyan-huoyu-shan', 1);
  F.grantItem(p, 'pet/xuantian-huoyuyi', 1);
  F.grantItem(p, 'pet/shiji-huo-jiao-neidan', 1);
  F.grantItem(p, 'pet/baishou-qiyue-huan', 1);
  for (const [item, slot] of [['七焰火羽扇', 'pet_weapon'], ['玄天火羽衣', 'pet_armor'], ['十級火蛟內丹', 'pet_core'], ['百獸契約環', 'pet_charm']]) {
    out = strip(await c.cmd(`pet equip 精炎火鳥 ${item}`));
    assert.match(out, /已為【精炎火鳥】穿戴/, `${item}: ${out}`);
    assert.equal(pet.slots[slot].name, item);
  }
  assert.equal(p.slots?.length || 0, 0, '主角裝備欄不受影響');
  // 裝備不符：他寵裝備被拒
  F.grantItem(p, 'pet/bingpo-chiyi-ren', 1);
  out = strip(await c.cmd('pet equip 精炎火鳥 冰魄翅刃'));
  assert.match(out, /裝備不符/);
  // 仙界化形裝備未化形前被拒
  F.grantItem(p, 'pet/chiyang-huojian-qiang', 1);
  out = strip(await c.cmd('pet equip 精炎火鳥 赤陽火尖槍'));
  assert.match(out, /尚未化形/);
  // 主戰靈寵與戰鬥加成
  out = strip(await c.cmd('pet active 精炎火鳥'));
  assert.match(out, /主戰靈寵已設為【精炎火鳥】/);
  const b = PD.bonus(p);
  assert.ok(b.atkPct >= 0.15 + 0.25 && b.hpPct >= 0.3 && b.resistPct >= 0.1, `靈寵裝備加成 ${JSON.stringify(b)}`);
  assert.ok(PD.outgoingMultiplier(p, {}, 'sword') > 1.3);
  assert.ok(PD.incomingMultiplier(p, {}) < 1);
  // 卸下裝備回背包
  out = strip(await c.cmd('pet unequip 精炎火鳥 pet_weapon'));
  assert.match(out, /已卸下「七焰火羽扇」回背包/);
  assert.equal(pet.slots.pet_weapon, null);
  assert.ok(F.findItemInInv(p, 'qiyan-huoyu-shan'), '裝備退還背包');
  // 化形前餵養與素材：太陽精火核 + 萬年赤焰果（各 50%，合計 100%）
  Lw.setLevel(p, 2345);
  F.grantItem(p, 'pet/taiyang-jinghuo-he', 1);
  F.grantItem(p, 'pet/wannian-chiyan-guo', 1);
  out = strip(await c.cmd('pet feed 精炎火鳥 太陽精火核'));
  assert.match(out, /餵養進度 50%/);
  assert.match(out, /化形素材已記錄/);
  out = strip(await c.cmd('pet feed 精炎火鳥 萬年赤焰果'));
  assert.match(out, /餵養進度 100%/);
  out = strip(await c.cmd('pet status 精炎火鳥'));
  assert.match(out, /化形條件已達成/);
  out = strip(await c.cmd('pet evolve 精炎火鳥'));
  assert.match(out, /精炎火鳥 → 精炎童子/);
  assert.match(out, /化形完成/);
  assert.equal(pet.stage, 'xianjie');
  assert.equal(pet.name, '精炎童子');
  assert.ok(pet.skills.includes('七焰焚天陣') && pet.skills.includes('太陽真火護體'));
  // 化形後可穿仙界專屬裝備
  out = strip(await c.cmd('pet equip 精炎童子 赤陽火尖槍'));
  assert.match(out, /已為【精炎童子】穿戴「赤陽火尖槍」/);
  assert.equal(pet.slots.pet_weapon.name, '赤陽火尖槍');
  // L1369 收服噬金蟲王／啼魂獸；L2345 收服六翼霜蚣
  Lw.setLevel(p, 1369);
  PD.ensure(p);
  assert.ok(p.pets[PET_SPECIES.shijin.id] && p.pets[PET_SPECIES.tihun.id]);
  Lw.setLevel(p, 2345);
  PD.ensure(p);
  assert.ok(p.pets[PET_SPECIES.shuangwugong.id]);
  // 收工收回主戰靈寵
  out = strip(await c.cmd('pet rest'));
  assert.match(out, /已收回主戰靈寵/);
  assert.equal(p.petActive, null);
});
