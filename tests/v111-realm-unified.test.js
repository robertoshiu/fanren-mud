// v111 統一 9 階破境機制：p.realm(0–8) ↔ p.level ↔ 鎖頂 cap 單一真相，
// 舊存檔登入自動校準、裝備門檻與顯示一致，realm／breakthrough／leveling 三指令分工。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, makeClient, newChar, goto } from './helpers.js';
import { UNIFIED_REALM_STAGES, realmIndexOfLevel, fanrenStageOf } from '../core/fanren-realms.js';
import { LINGJIE_REALM_CAPS } from '../core/daemons/leveling.js';

const pureWorld = (seed = 42) => makeWorld({ pureLingjie: true, seed });
const strip = (t) => String(t).replace(/\{[A-Z]+\}/g, '');

test('v111 統一 9 階表：p.realm 0–8 與等級區間、鎖頂 cap 嚴格 1 對 1', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'ninelevels', '九階測試', '20 20 20 20', '3');
  const p = c.player;
  const Lw = w.d.leveling;
  const expected = [
    [1, 'mortal', 0, '凡人初期', 19], [19, 'mortal', 0, '凡人圓滿', 19],
    [20, 'lianqi', 1, '練氣初期', 229], [216, 'lianqi', 1, '練氣圓滿', 229],
    [230, 'zhuji', 2, '築基初期', 458], [458, 'zhuji', 2, '築基圓滿', 458],
    [459, 'jiedan', 3, '結丹初期', 665], [666, 'yuanying', 4, '元嬰初期', 986],
    [987, 'huashen', 5, '化神初期', 1110], [1111, 'lianxu', 6, '煉虛初期', 1368],
    [1369, 'heti', 7, '合體初期', 1687], [1688, 'daxing', 8, '大乘初期', 2026], [2026, 'daxing', 8, '大乘圓滿', 2026],
  ];
  assert.equal(UNIFIED_REALM_STAGES.length, 9);
  assert.deepEqual(LINGJIE_REALM_CAPS.map((r) => r.cap), [19, 229, 458, 665, 986, 1110, 1368, 1687, 2026]);
  for (const [lv, key, idx, stage, cap] of expected) {
    assert.equal(realmIndexOfLevel(lv), idx, `L${lv} realm index`);
    assert.equal(fanrenStageOf(lv), stage, `L${lv} stage`);
    Lw.setLevel(p, lv);
    assert.equal(p.level, lv);
    assert.equal(p.realm, idx, `L${lv} → p.realm=${idx}`);
    assert.equal(Lw.realmInfoFor(p, lv).key, key, `L${lv} key=${key}`);
    assert.equal(Lw.realmInfoFor(p, lv).cap, cap, `L${lv} cap=${cap}`);
    assert.equal(w.d.fanren.stageOf(p), stage);
  }
});

test('v111 舊存檔登入校準與裝備門檻一致：L216／realm 0 → 練氣（realm 1），可穿需求練氣裝備', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'calibsave', '舊檔校準', '20 20 20 20', '3');
  const p = c.player;
  const crownId = 'w-lingjie-gear/lj-gear-lianqi_zhuji-crown';
  const crown = w.protos.get(crownId);
  assert.equal(w.d.items.reqRealm(crown), 1, '玉冠需求練氣（realm>=1）');
  // 模擬舊存檔脫鉤：L216 卻是 p.realm=0（凡人）。
  p.level = 216; p.realm = 0;
  const outfit = w.clone(crownId);
  outfit.moveTo(p);
  assert.equal(w.d.items.canEquip(p, outfit), null, 'canEquip 走統一判定：L216 推得練氣，可穿練氣裝');
  await w.d.login.save(p);
  await c.cmd('quit');
  const c2 = makeClient(w);
  await c2.cmd('calibsave');
  await c2.cmd('abcde');
  const p2 = c2.player;
  assert.equal(p2.level, 216);
  assert.equal(p2.realm, 1, '登入自動校準舊存檔 realm 0 → 1');
  assert.equal(w.d.fanren.stageOf(p2), '練氣圓滿');
  assert.equal(w.d.leveling.realmInfoFor(p2).cap, 229);
  const wornItem = p2.inv.find((o) => o.protoId === crownId);
  assert.ok(wornItem, '玉冠仍在背包');
  const worn = strip(await c2.cmd(`wear ${wornItem.name}`));
  assert.match(worn, /穿上了/);
  assert.equal(wornItem.equipped, 'head');
  // 降回凡人 L15：顯示、p.realm 與裝備門檻同步回凡人。
  w.d.leveling.setLevel(p2, 15);
  assert.equal(p2.realm, 0);
  assert.equal(w.d.fanren.stageOf(p2), '凡人後期');
  const crown2 = w.clone(crownId); crown2.moveTo(p2); crown2.equipped = null;
  assert.match(w.d.items.canEquip(p2, crown2), /需要練氣境界；目前凡人後期・L15/);
});

test('v111 破境條件與原子同步：凡人→練氣需靈根、練氣→築基需丹藥，失敗累積破境底蘊', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'btflow', '破境流程', '20 20 20 20', '3');
  const p = c.player;
  let out = strip(await c.cmd('breakthrough'));
  assert.match(out, /距離【練氣】破境還差 18 級（需達 L19，目前 L1）/);
  w.d.leveling.setLevel(p, 19);
  p.hp = p.maxHp;
  out = strip(await c.cmd('breakthrough'));
  assert.match(out, /你想要突破到「練氣」境界/);
  assert.match(out, /須覺醒靈根/);
  assert.equal(p.realm, 0);
  p.fanren.root = { id: 'wind', name: '風靈根' };
  const oc = w.rng.chance;
  w.rng.chance = () => true;
  try {
    out = strip(await c.cmd('breakthrough'));
    assert.match(out, /突破到了「練氣」境界/);
    assert.match(out, /練氣初期・L20 \/ 鎖頂 L229/);
  } finally { w.rng.chance = oc; }
  assert.equal(p.realm, 1);
  assert.equal(p.level, 20);
  assert.ok(p.exp >= w.d.leveling.expForCap(20, p), '破境原子補足 p.exp 下限');
  // 練氣 L229 → 築基：先缺丹藥；失敗累積底蘊；成功消耗丹藥並跨階。
  w.d.leveling.setLevel(p, 229);
  p.hp = p.maxHp;
  out = strip(await c.cmd('breakthrough'));
  assert.match(out, /需築基丹/);
  assert.equal(p.realm, 1);
  w.clone('common/zhuji-dan').moveTo(p);
  w.rng.chance = () => false;
  try { out = strip(await c.cmd('breakthrough')); } finally { w.rng.chance = oc; }
  assert.match(out, /破境底蘊 \+10%/);
  assert.equal(p.realm, 1);
  assert.equal(p.level, 229);
  assert.equal(p.breakthroughBonus, 10, '失敗累積破境底蘊');
  // G-11：失敗耗去丹藥並調息，期間不能再衝關。
  assert.equal(p.inv.some((o) => o.protoId === 'common/zhuji-dan'), false, '失敗耗丹');
  assert.match(strip(await c.cmd('breakthrough')), /調息/);
  p.breakthroughRest = 0;
  p.hp = p.maxHp;
  w.clone('common/zhuji-dan').moveTo(p);
  w.rng.chance = () => true;
  try { out = strip(await c.cmd('breakthrough')); } finally { w.rng.chance = oc; }
  assert.match(out, /突破到了「築基」境界/);
  assert.equal(p.realm, 2);
  assert.equal(p.level, 230);
  assert.equal(p.breakthroughBonus, 0, '成功清空破境底蘊');
  assert.ok(p.exp >= w.d.leveling.expForCap(230, p), 'p.exp 補足等級經驗下限');
  assert.equal(p.inv.filter((o) => o.protoId === 'common/zhuji-dan').length, 0, '成功消耗築基丹');
});

test('v111 高階破境：煉虛需靈氣與煉虛丹、合體需真靈精血或合體丹、大乘需大乘天劫', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'highend', '高階破境', '20 20 20 20', '3');
  const p = c.player;
  goto(w, p, 'w-lingjie-mortal/dayan-bamboo-ridge');
  const oc = w.rng.chance;
  // 化神→煉虛：L1110＋煉虛丹＋spirit_rich，無天劫。
  w.d.leveling.setLevel(p, 1110);
  p.hp = p.maxHp;
  let out = strip(await c.cmd('breakthrough'));
  assert.match(out, /需煉虛丹/);
  w.clone('common/lianxu-dan').moveTo(p);
  const stHu = w.d.cultivate.breakthroughStatus(p);
  assert.equal(stHu.next.name, '煉虛');
  assert.ok(stHu.checks.some((x) => x.key === 'spirit' && x.ok), '靈界 spirit_rich 滿足悟道條件');
  assert.equal(stHu.ready, true);
  w.rng.chance = () => true;
  try { out = strip(await c.cmd('breakthrough')); } finally { w.rng.chance = oc; }
  assert.match(out, /突破到了「煉虛」境界/);
  assert.equal(p.realm, 6);
  assert.equal(p.level, 1111);
  // 煉虛→合體（L1368）：需合體丹或真靈精血，無天劫。
  w.d.leveling.setLevel(p, 1368);
  p.hp = p.maxHp;
  out = strip(await c.cmd('breakthrough'));
  assert.match(out, /合體丹或真靈精血/);
  w.clone('w-lingjie-wilds/zhenling-jingxue').moveTo(p);
  w.rng.chance = () => true;
  try { out = strip(await c.cmd('breakthrough')); } finally { w.rng.chance = oc; }
  assert.match(out, /突破到了「合體」境界/);
  assert.equal(p.realm, 7);
  assert.equal(p.level, 1369);
  // 合體→大乘（L1687）：需大乘天劫；野外觸發星劫化身 L1688。
  w.d.leveling.setLevel(p, 1687);
  p.hp = p.maxHp; p.trialPassed = null; p.targets = [];
  out = strip(await c.cmd('breakthrough'));
  assert.match(out, /大乘關隘|星劫化身降臨|擊敗它才能突破/);
  const star = p.room().livings().find((l) => l.protoId === 'common/star-tribulation');
  assert.ok(star, '大乘天劫化身降臨');
  assert.equal(star.level, 1688);
  w.d.combat.die(star, p);
  w.d.combat.stopAll(p); p.targets = [];
  assert.equal(p.trialPassed, 'daxing');
  p.hp = p.maxHp;
  w.rng.chance = () => true;
  try { out = strip(await c.cmd('breakthrough')); } finally { w.rng.chance = oc; }
  assert.match(out, /突破到了「大乘」境界/);
  assert.equal(p.realm, 8);
  assert.equal(p.level, 1688);
  // 大乘 L2026 巔峰：仙界篇已開啟，突破真仙需渡飛昇雷劫並開啟仙竅 ≥36。
  w.d.leveling.setLevel(p, 2026);
  p.hp = p.maxHp;
  out = strip(await c.cmd('breakthrough'));
  assert.match(out, /真仙/);
  assert.match(out, /飛昇雷劫/);
  assert.match(out, /擊敗它才能突破/);
  assert.equal(p.realm, 8);
});

test('v111 三指令分工：realm 境界總覽（無破境第）、breakthrough 唯一入口、leveling 只管進度與越級', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'cmdsep', '指令分工', '20 20 20 20', '3');
  const p = c.player;
  w.d.leveling.setLevel(p, 216);
  p.breakthroughBonus = 12;
  const realmOut = strip(await c.cmd('realm'));
  assert.match(realmOut, /目前境界與等級：練氣圓滿・L216 \/ 鎖頂 L229/);
  assert.match(realmOut, /大境界：練氣（L20–L229）｜下一境界：L230 築基初期/);
  assert.match(realmOut, /下階破境：築基（一律於 L229 衝擊，目前還差 13 級）/);
  assert.match(realmOut, /等級需達 L229（目前 L216，還差 13 級）/);
  assert.match(realmOut, /需築基丹/);
  assert.match(realmOut, /\+12%/);
  assert.doesNotMatch(realmOut, /破境第/);
  const scoreOut = strip(await c.cmd('score'));
  assert.match(scoreOut, /境界：練氣圓滿・L216（鎖頂 L229）/);
  assert.doesNotMatch(scoreOut, /破境第/);
  const lvOut = strip(await c.cmd('leveling'));
  assert.match(lvOut, /境界進度/);
  assert.match(lvOut, /等級：216｜境界：練氣（L20–L229）/);
  assert.match(lvOut, /越級規則/);
  assert.match(lvOut, /已認領越級跳級/);
  assert.match(lvOut, /破境契機/);
  assert.doesNotMatch(lvOut, /下一境界|破境提示/);
  // 越級頓悟：練氣鎖頂 L229（不再合併卡 L458），溢出轉破境底蘊。單次最多 9 級（G-03），故從 L222 起跳。
  p.breakthroughBonus = 0;
  w.d.leveling.setLevel(p, 222);
  const r = w.d.leveling.onEnemyDefeated(p, { name: '測試強者', protoId: 'test/x', level: 400 }, 1);
  assert.equal(r.capped, true);
  assert.equal(p.level, 229, '練氣鎖頂 L229');
  assert.equal(p.realm, 1);
  assert.equal(r.realmKey, 'lianqi');
  assert.ok(p.breakthroughBonus > 0);
  assert.match(strip(await c.cmd('breakthrough')), /距離【築基】破境還差 0 級|需築基丹/);
});
