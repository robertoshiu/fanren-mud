import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto, befriend } from './helpers.js';
import { RENJIE_SECTS, RENJIE_WOMEN } from '../core/content/renjie-sects.js';
import { AWE_SHOCK_ROUNDS, WUXING_FLAME_AWE, YUANCI_AWE_TEXT, SHILING_AWE_TEXT } from '../core/content/awe-shock.js';
import { effectiveLevelForPlane, planeSuppressionFor, planeSuppressionTag } from '../core/fanren-realms.js';

const pureWorld = (seed = 117) => makeWorld({ pureLingjie: true, seed });
const strip = (t) => String(t).replace(/\{[A-Z]+\}/g, '');

test('v117 百巧院（3 房・烈火老怪・明馨仙子）與 17 位雙修女角（冰鳳／明馨仙子）', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vbaishou', '百巧測試', '20 20 20 20', '3');
  const p = c.player;
  c.s.rateLimited = () => false;
  const LJ = w.d.lingjie, Lw = w.d.leveling, F = w.d.fanren, PF = w.d.partner;
  LJ.installRenjie();
  assert.equal(RENJIE_SECTS.length, 26);
  assert.equal(RENJIE_WOMEN.length, 17);
  const sect = RENJIE_SECTS.find((s) => s.id === 'rj-baishou');
  assert.ok(sect, '百巧院門派資料');
  assert.equal(sect.name, '百巧院');
  assert.equal(sect.leader, '烈火老怪 L780');
  assert.ok(!sect.leader.includes('明馨仙子'), '明馨仙子非掌門（防空巢）');
  for (const rid of ['baishou-gate', 'baishou-forge-pavilion', 'liehuo-danqi-hall']) {
    assert.ok(w.room(`w-renjie-tiannan/${rid}`), `百巧院房間 ${rid}`);
  }
  const liehuo = [...w.protos.values()].find((n) => n.kind === 'npc' && n.name === '烈火老怪');
  assert.ok(liehuo, '烈火老怪 NPC');
  assert.equal(liehuo.level, 780);
  assert.equal(liehuo.zone, 'w-renjie-tiannan');
  const mingxinNpc = [...w.protos.values()].find((n) => n.kind === 'npc' && n.name === '明馨仙子');
  assert.ok(mingxinNpc, '明馨仙子 NPC');
  assert.equal(mingxinNpc.level, 620);
  assert.ok(!/掌門$/.test(mingxinNpc.title || ''));
  const bingfeng = RENJIE_WOMEN.find((x) => x.id === 'bingfeng');
  const mingxin = RENJIE_WOMEN.find((x) => x.id === 'mingxin');
  assert.ok(bingfeng && mingxin);
  assert.equal(bingfeng.level, 960);
  assert.equal(bingfeng.mul, 1.35);
  assert.equal(bingfeng.skill, '萬載玄冰鳳域');
  assert.equal(mingxin.level, 620);
  assert.equal(mingxin.room, 'w-renjie-tiannan/baishou-forge-pavilion');
  assert.ok(w.room(bingfeng.room));
  assert.ok(w.room(mingxin.room));

  // 雙修：冰鳳與明馨仙子皆可收錄（L987）
  Lw.setLevel(p, 987);
  F.grantItem(p, 'renjie/dianfeng-peiyuan-gong-yujian', 1);
  assert.match(strip(await c.cmd('partner learn')), /已修成《顛鳳培元功》/);
  let out = (await befriend(w, c, '冰鳳'));
  assert.match(out, /已與【冰鳳】.*極北冰海十級化形真靈.*雙修結侶/);
  assert.equal(p.partner.roster['rj-bingfeng'].mul, 1.35);
  out = (await befriend(w, c, '明馨仙子'));
  assert.match(out, /已與【明馨仙子】.*百巧院女修長老.*雙修結侶/);
  assert.ok(p.partner.roster['rj-mingxin']);
  out = strip(await c.cmd('partner status'));
  assert.match(out, /人界雙修池（24 位）/);
  assert.match(out, /冰鳳\(L960×1\.35\)/);
  assert.match(out, /明馨仙子\(L620×1\.2\)/);
  // 百巧院掌門 NPC 與副手／煉器長老存在；validate 乾淨
  assert.ok([...w.protos.values()].some((n) => n.kind === 'npc' && n.name === '百巧匠師' && n.level === 560));
  assert.deepEqual(w.validate(), []);
});

test('v117 三界逆向回溯：travel plane、位面功力壓制（人界 L1110／靈界 L2026）與下界經驗收斂', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vplanex', '位面測試', '20 20 20 20', '3');
  const p = c.player;
  c.s.rateLimited = () => false;
  const Lw = w.d.leveling, LJ = w.d.lingjie, C = w.d.combat;
  assert.equal(effectiveLevelForPlane({ level: 2021 }, 'renjie'), 1110);
  assert.equal(effectiveLevelForPlane({ level: 2021 }, 'lingjie'), 2021);
  assert.equal(effectiveLevelForPlane({ level: 2800 }, 'lingjie'), 2026);
  assert.equal(effectiveLevelForPlane({ level: 2800 }, 'renjie'), 1110);

  // 尚未飛昇仙界不可前往仙界
  let out = strip(await c.cmd('travel plane xianjie'));
  assert.match(out, /尚未飛昇仙界/);

  // 靈界 L2021 → 人界：經昆吾山空間節點，封頂化神巔峰 L1110
  Lw.setLevel(p, 2021);
  out = strip(await c.cmd('travel plane renjie'));
  assert.match(out, /已循昆吾山空間節點跨界抵達【空間節點暴風眼】（人界）/);
  assert.match(out, /【位面壓制：化神巔峰 L1110】/);
  assert.equal(p.room().id, 'w-renjie-kunwu/space-node-storm-eye');
  let ps = planeSuppressionFor(p);
  assert.equal(ps.suppressed, true);
  assert.equal(ps.plane, 'renjie');
  assert.equal(ps.realLevel, 2021);
  assert.equal(ps.effectiveLevel, 1110);
  assert.equal(ps.tag, '【位面壓制：化神巔峰 L1110】');
  assert.equal(planeSuppressionTag(p), '【位面壓制：化神巔峰 L1110】');
  assert.match(strip(await c.cmd('lingjie')), /位面壓制：化神巔峰 L1110/);
  assert.match(strip(await c.cmd('fanren')), /位面壓制：化神巔峰 L1110/);

  // 戰鬥等級差以有效等級計算
  assert.equal(C.levelFactor(p, { level: 900 }), C.levelFactor(1110, 900));

  // 壓制期間下界擊殺不發放跨階經驗、不觸發跳級
  p.exp = 123456;
  const expBefore = p.exp;
  const r = Lw.onEnemyDefeated(p, { name: '下界妖獸', protoId: 'v117-low', level: 500 }, 1, { fromCombat: true });
  assert.equal(r.leaped, false);
  assert.equal(r.reason, 'plane_suppressed');
  assert.equal(r.planeSuppressed, true);
  assert.equal(p.exp, expBefore);
  c.clear();
  C.reward(p, { level: 500, rank: 'normal', summoned: false }, null, 1);
  assert.equal(p.exp, expBefore, '壓制期間 reward 不給跨階經驗');
  assert.match(strip(c.text()), /位面壓制：不發放跨階下界經驗/);

  // 返回靈界：解除壓制
  out = strip(await c.cmd('travel plane lingjie'));
  assert.match(out, /已循靈界飛昇台跨界抵達【靈界飛昇台】（靈界）/);
  assert.equal(p.room().id, 'w-lingjie-tianyuan/feisheng-platform');
  assert.equal(planeSuppressionFor(p).suppressed, false);

  // 仙界 L2800 → 靈界 L2026；仙界連續下界至人界 L1110
  Lw.setLevel(p, 2800);
  LJ.installXianjie();
  goto(w, p, 'w-xianjie-linghuan/linghuan-dais');
  out = strip(await c.cmd('travel plane lingjie'));
  assert.match(out, /【位面壓制：大乘巔峰 L2026】/);
  assert.equal(p.room().id, 'w-lingjie-tianyuan/feisheng-platform');
  assert.equal(effectiveLevelForPlane(p, 'lingjie'), 2026);
  ps = planeSuppressionFor(p);
  assert.equal(ps.tag, '【位面壓制：大乘巔峰 L2026】');
  out = strip(await c.cmd('travel plane renjie'));
  assert.match(out, /【位面壓制：化神巔峰 L1110】/);
  assert.equal(effectiveLevelForPlane(p, 'renjie'), 1110);
  assert.match(strip(await c.cmd('lingjie')), /位面壓制：化神巔峰 L1110/);
});

test('v117 震撼失神 awe_shock：五色寒焰 2 回合（隨機焰名）／元磁神光 3 回合／噬靈天火 3 回合', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vawex', '失神測試', '20 20 20 20', '3');
  const p = c.player;
  c.s.rateLimited = () => false;
  const LJ = w.d.lingjie, Lw = w.d.leveling, C = w.d.combat, F = w.d.fanren;
  LJ.installRenjie();
  Lw.setLevel(p, 987);
  goto(w, p, 'w-renjie-kunwu/kunwu-zhenmo-altar');
  assert.equal(AWE_SHOCK_ROUNDS.wuxing, 2);
  assert.equal(AWE_SHOCK_ROUNDS.yuanci, 3);
  assert.equal(AWE_SHOCK_ROUNDS.shiling, 3);
  assert.equal(WUXING_FLAME_AWE.length, 5);
  assert.deepEqual(WUXING_FLAME_AWE.map((x) => x.name), ['乾藍冰焰', '風離冰焰', '黑水冰焰', '玄玉寒焰', '陰煞寒焰']);
  for (const f of WUXING_FLAME_AWE) {
    assert.equal(f.text.includes('{target}'), true);
    assert.match(f.text, /2 回合/);
  }
  assert.ok(YUANCI_AWE_TEXT.includes('整整 3 回合'));
  assert.ok(SHILING_AWE_TEXT.includes('足足 3 回合'));

  // 五色寒焰：對元嬰級以下（含元嬰）/魔修必中；高於元嬰且非魔修不中
  p.wuziUpgraded = true;
  const t = w.clone('w-renjie-kunwu/yinchi-yecha');
  t.level = 915;
  t.moveTo(p.room());
  t.hp = t.maxHp;
  assert.equal(C._qualifiesWuxingAwe(t), true);
  const high = { name: '尋常高人', level: 987, flags: [] };
  assert.equal(C._qualifiesWuxingAwe(high), false, 'L987 非魔修不觸發必中');
  c.clear();
  assert.equal(C.triggerWuxingAwe(p, t), true);
  assert.equal(t.aweShock.type, 'awe_shock');
  assert.equal(t.aweShock.stunType, 'awe_shock');
  assert.equal(t.stunType, 'awe_shock');
  assert.equal(t.aweShock.rounds, 2);
  assert.ok(WUXING_FLAME_AWE.some((f) => f.name === t.aweShock.label));
  const wuxiOut = strip(c.text());
  assert.match(wuxiOut, /五色寒焰/);
  assert.ok(wuxiOut.includes(t.name) && wuxiOut.includes(t.aweShock.label));

  // 實際 deployedEntityRound：五子同心魔・五色寒焰觸發 awe_shock 2 回合
  const t2 = w.clone('w-renjie-kunwu/yinchi-yecha');
  t2.level = 916;
  t2.moveTo(p.room());
  t2.hp = t2.maxHp;
  F.deploy(p, '1 五子同心魔');
  p.targets = [t2];
  c.clear();
  assert.equal(C.deployedEntityRound(p), true);
  assert.equal(t2.aweShock?.type, 'awe_shock');
  assert.equal(t2.aweShock.rounds, 2);
  assert.match(strip(c.text()), /五色寒焰/);

  // 震撼失神期間無法行動，兩回合後回神
  p.hp = p.maxHp;
  const hpBefore = p.hp;
  t.targets = [p];
  t.aweShock = { type: 'awe_shock', stunType: 'awe_shock', kind: 'wuxing', rounds: 2, label: '乾藍冰焰', source: p.id, at: 0 };
  t.stunType = 'awe_shock';
  C.round(t);
  assert.equal(C.aweShockRemaining(t), 1);
  assert.equal(p.hp, hpBefore, '第一回合失神不攻擊');
  C.round(t);
  assert.equal(C.aweShockRemaining(t), 0);
  assert.equal(t.aweShock, undefined);
  assert.equal(t.stunType, undefined);
  assert.equal(p.hp, hpBefore, '第二回合失神不攻擊');

  // 元磁神光（3 回合）＋五行法寶靈光暫時失靈
  p.skills['yuanci-shenguang'] = 100;
  const t3 = w.clone('w-renjie-kunwu/yinchi-yecha');
  t3.moveTo(p.room());
  t3.hp = t3.maxHp;
  c.clear();
  const r3 = C.attack(p, t3, { noDefense: true, cat: 'spells', skill: 'yuanci-shenguang', special: '元磁鎮壓', mult: 1 });
  assert.equal(r3.result, 'hit');
  assert.equal(t3.aweShock?.type, 'awe_shock');
  assert.equal(t3.aweShock.rounds, 3);
  assert.equal(t3.aweShock.label, '元磁神光');
  assert.equal(t3.fiveElementSeal?.rounds, 3);
  const ycOut = strip(c.text());
  assert.match(ycOut, /你雙手掐訣催動元磁神山/);
  assert.ok(ycOut.includes(t3.name) && ycOut.includes('整整 3 回合'));

  // 噬靈天火（3 回合）＋吞噬靈力回藍
  p.flames = { stage: 5, has: { qianlan: true, puluo: true, taiyin: true, taiyang: true, shiling: true }, taiyinBoosted: true, infuse: null };
  p.neili = 0;
  const t4 = w.clone('w-renjie-kunwu/yinchi-yecha');
  t4.moveTo(p.room());
  t4.hp = t4.maxHp;
  c.clear();
  const r4 = C.attack(p, t4, { noDefense: true, cat: 'spells', mult: 1 });
  assert.equal(r4.result, 'hit');
  assert.equal(t4.aweShock?.type, 'awe_shock');
  assert.equal(t4.aweShock.rounds, 3);
  assert.equal(t4.aweShock.label, '噬靈天火');
  assert.ok(p.neili > 0, '噬靈天火吞噬靈力回藍');
  const shOut = strip(c.text());
  assert.match(shOut, /混沌級萬火之王『噬靈天火』/);
  assert.ok(shOut.includes(t4.name) && shOut.includes('足足 3 回合'));
});
