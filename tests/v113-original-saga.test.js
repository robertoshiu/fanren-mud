import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { LINGJIE_ROOM_COUNT } from '../core/content/lingjie-world.js';
import { SAGA_ROOM_IDS, SAGA_NPC_IDS, SAGA_ITEM_IDS } from '../core/content/lingjie-original-saga.js';
import { JINGZHE_FORMS } from '../core/content/lingjie-forms.js';

const pureWorld = (seed = 42) => makeWorld({ pureLingjie: true, seed });
const mk = (w, id = 'vsaga') => newChar(w, id, '劇情修士', '20 20 20 20', '3');

test('v113 原著經典劇情：25 房（共 315 房）、10 新角色、15 件新道具皆有來源且世界驗證乾淨', () => {
assert.equal(LINGJIE_ROOM_COUNT, 315);
  assert.equal(SAGA_ROOM_IDS.length, 25);
  assert.equal(SAGA_NPC_IDS.length, 10);
  assert.equal(SAGA_ITEM_IDS.length, 15);
  const w = pureWorld();
assert.equal(w.rooms.size, 315 + w.renjieRoomCount + w.xianjieRoomCount, '三界預載');
assert.equal(w.lingjieRoomCount, 315);
const quotas = { 'w-lingjie-mortal': 16, 'w-lingjie-tianyuan': 24, 'w-lingjie-feiling': 22, 'w-lingjie-fengyuan-clans': 22, 'w-lingjie-diyuan': 22, 'w-lingjie-leiming': 24, 'w-lingjie-xuetian': 29, 'w-lingjie-lingzu': 24, 'w-lingjie-wilds': 29, 'w-lingjie-guanghan': 18, 'w-lingjie-minghe': 19, 'w-lingjie-mojie': 28, 'w-lingjie-tianling': 18, 'w-lingjie-dajin-sects': 20 };
  assert.deepEqual(Object.fromEntries([...w.zones].filter(([id]) => id.startsWith('w-lingjie-')).map(([id, z]) => [id, z.rooms.length])), quotas);
  for (const id of SAGA_ROOM_IDS) {
    const r = w.room(id);
    assert.ok(r, `新房 ${id} 存在`);
    assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y), `${id} 有顯式座標`);
    assert.ok(Object.keys(r.exits).length >= 1, `${id} 有出口`);
  }
  for (const id of SAGA_NPC_IDS) {
    const p = w.protos.get(id);
    assert.ok(p, `新角色 ${id} 已注入`);
    assert.ok(p.name && p.desc.length > 20, `${id} 有名稱與描述`);
    assert.ok(p.ask && Object.keys(p.ask).length >= 2, `${id} 可 ask 互動`);
  }
  for (const id of SAGA_ITEM_IDS) {
    assert.ok(w.protos.has(id), `新道具 ${id} 已注入`);
    assert.ok(w.d.require.itemSource(id).length > 0, `${id} 有取得來源`);
  }
  assert.deepEqual(w.validate(), [], '注入後世界驗證乾淨');
});

test('v113 佛門舍利×明王訣×梵聖真魔功四階：L459 明王訣、L987 金剛舍利、L1369 洗煞池、L1688 涅槃三變', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vsagabuddha');
  const p = c.player;
  const L = w.d.leveling;
  const F = w.d.fanren;
  const LJ = w.d.lingjie;
  let out = await c.cmd('lingjie saga');
  assert.match(out, /原著經典劇情脈絡/);
  assert.match(out, /佛門舍利 × 明王訣 × 梵聖真魔功：第 0\/4 階/);

  // 第 1 階：L459 結丹 + 明王訣殘頁 → 佛門築體・明王初成（氣血 +12%）
  L.setLevel(p, 459);
  const hpBefore = p.maxHp;
  F.grantItem(p, 'w-lingjie-leiming/mingwang-page', 1);
  LJ.syncSaga(p);
  assert.equal(LJ.sagaBuddhaStage(p), 1);
  assert.equal(LJ._sagaInvHas(p, 'mingwang-page'), false, '明王訣殘頁已化入經脈');
  assert.ok(p.maxHp > hpBefore * 1.1, `氣血上限受 +12% 增幅（${hpBefore} → ${p.maxHp}）`);
  assert.equal(LJ.sagaHpMult(p), 1.12);

  // 第 2 階：L987 化神 + 金剛舍利 → 佛道印記（不佔靈獸位、免走火入魔）
  F.grantItem(p, 'w-lingjie-tianyuan/vajra-relic', 1);
  L.setLevel(p, 987);
  LJ.syncSaga(p);
  assert.equal(LJ.sagaBuddhaStage(p), 2);
  assert.equal(LJ.sagaDeviationBlock(p), true);
  assert.equal(p.fanren.pets.sea.includes('金剛舍利'), false, '舍利為佛道印記，不佔神識海位');

  // 第 3 階：L1369 合體 + 洗煞池淬體 → 金銀雙相
  L.setLevel(p, 1369);
  LJ.syncSaga(p);
  assert.equal(LJ.sagaBuddhaStage(p), 2, '未洗煞池淬體不得進第 3 階');
  goto(w, p, 'w-lingjie-mojie/sha-temper-pool');
  p.fanren.body.tiLevel = 1688;
  F.grantItem(p, 'w-lingjie-leiming/thunder-crystal', 1);
  const tr = w.d.body.temper(p);
  assert.equal(tr.ok, true, `洗煞池可淬體：${tr.error || ''}`);
  assert.equal(LJ.sagaState(p).shaTempered, true);
  LJ.syncSaga(p);
  assert.equal(LJ.sagaBuddhaStage(p), 3);
  assert.equal(LJ.sagaOutgoingMultiplier(p, { protoId: 'w-lingjie-mojie/liuji-shizu', name: '六極始祖' }, 'sword'), 1.35);

  // 第 4 階：L1688 大乘 + 涅槃三變 → 三頭六臂・舍利共鳴
  L.setLevel(p, 1688);
  LJ.learnNirvana(p, { silent: true });
  assert.equal(p.fanren.lingjie.nirvanaThree, true);
  LJ.syncSaga(p);
  assert.equal(LJ.sagaBuddhaStage(p), 4);
  assert.equal(LJ.sagaOutgoingMultiplier(p, { protoId: 'w-lingjie-mojie/liuji-shizu', name: '六極始祖' }, 'sword'), 1.35 * 1.25);
  assert.ok(Math.abs(LJ.sagaIncomingMultiplier(p, { protoId: 'w-lingjie-mojie/maliang', name: '馬良' }) - 0.9 * 0.95) < 1e-9, '佛門舍利對魔氣煞氣減傷');
  out = await c.cmd('lingjie saga');
  assert.match(out, /第 4\/4 階/);
});

test('v113 驚蟄十二訣高階獎勵：4 變雙相切換、8 變真靈威壓、12 變十二真靈合一（共鳴上限 +15%）', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vsagaforms');
  const p = c.player;
  const L = w.d.leveling;
  L.setLevel(p, 1688);
  const LJ = w.d.lingjie;
  const grant = (a, b) => { for (let i = a; i < b; i++) LJ.grantBlood(p, JINGZHE_FORMS[i].name); LJ.syncSaga(p); };
  grant(0, 4);
  let sg = LJ.sagaState(p);
  assert.equal(sg.formDualSwitch, true);
  assert.equal(sg.formAura, false);
  assert.equal(sg.formUnity, false);
  grant(4, 8);
  sg = LJ.sagaState(p);
  assert.equal(sg.formAura, true);
  assert.equal(sg.formUnity, false);
  assert.equal(LJ.sagaResonanceCapBonus(p), 0);
  assert.ok(Math.abs(LJ.sagaOutgoingMultiplier(p, {}, 'sword') - 1.08) < 1e-9, '8 變全隊真靈光環增傷 +8%');
  grant(8, 12);
  sg = LJ.sagaState(p);
  assert.equal(sg.formUnity, true);
  assert.equal(LJ.sagaResonanceCapBonus(p), 0.15);
  // 法體共鳴上限 +15%：法體等級相等時 ratio=1，共鳴由 1.25 → 1.40。
  p.fanren.body.tiLevel = 1688;
  const B = w.d.body;
  assert.equal(B.resonanceActive(p), true);
  assert.ok(Math.abs(B.resonanceBonus(p) - 1.4) < 1e-9, `共鳴倍率 ${B.resonanceBonus(p)}`);
  const out = await c.cmd('lingjie saga');
  assert.match(out, /已修 12\/12 變/);
  assert.match(out, /十二真靈合一✔/);
});

test('v113 冥河神乳與戰役記錄：飲用永久 +15% 神識／內力，擊殺原著首領推進章節', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vsagaminghe');
  const p = c.player;
  const L = w.d.leveling;
  const F = w.d.fanren;
  const LJ = w.d.lingjie;
  L.setLevel(p, 1688);
  F.grantItem(p, 'w-lingjie-tianyuan/minghe-shenru', 1);
  const n0 = p.maxNeili; const j0 = p.maxJing;
  let out = await c.cmd('lingjie saga minghe');
  assert.match(out, /冥河神乳/);
  assert.equal(LJ.sagaState(p).mingheDrunk, true);
  assert.equal(LJ._sagaInvHas(p, 'minghe-shenru'), false, '神乳已飲用');
  assert.ok(Math.abs(p.maxNeili - Math.round(n0 * 1.15)) <= 1, `內力上限 +15%（${n0} → ${p.maxNeili}）`);
  assert.ok(Math.abs(p.maxJing - Math.round(j0 * 1.15)) <= 1, `精神上限 +15%（${j0} → ${p.maxJing}）`);
  out = await c.cmd('lingjie saga minghe');
  assert.match(out, /已飲過/);
  // 擊殺記錄：黑鳳妖王、六極分身 → 苦靈島章節進行中；再加六極始祖與血光聖祖 → 已連戰魔界二祖
  const kill = (id, name) => { const v = w.clone(id); v.name = name; LJ.onKill(p, v); };
  kill('w-lingjie-xuetian/heifeng-yaowang', '黑鳳妖王');
  kill('w-lingjie-xuetian/liuji-fenshen', '六極分身');
  assert.ok(LJ.sagaState(p).kills.heifeng >= 1);
  assert.ok(LJ.sagaState(p).kills.liujiFenshen >= 1);
  out = await c.cmd('lingjie saga');
  assert.match(out, /已飲用/);
  assert.match(out, /已破關/);
  kill('w-lingjie-mojie/liuji-shizu', '六極始祖');
  kill('w-lingjie-mojie/blood-light-sage', '血光聖祖');
  out = await c.cmd('lingjie saga');
  assert.match(out, /已連戰魔界二祖/);
});

test('v113 蟹道人五階覺醒：廣寒拾骸→雷鳴蓄電→金雷引脈→魔劫喚醒（可提前 deploy）→終局並肩', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vsagaxiedao');
  const p = c.player;
  const L = w.d.leveling;
  const F = w.d.fanren;
  const LJ = w.d.lingjie;

  // 一・廣寒拾骸
  L.setLevel(p, 1111);
  F.grantItem(p, 'w-lingjie-leiming/xiedao-dormant', 1);
  LJ.syncSaga(p);
  assert.equal(LJ.sagaXiedaoStage(p), 1);
  assert.equal(LJ._sagaInvHas(p, 'xiedao-dormant'), true, '取得沉睡的黃金蟹傀儡');

  // 二・雷鳴蓄電（L1250 千雷谷核心 + 10 天雷晶）
  L.setLevel(p, 1250);
  goto(w, p, 'w-lingjie-leiming/thousand-thunder-core');
  F.grantItem(p, 'w-lingjie-leiming/thunder-crystal', 10);
  LJ.syncSaga(p);
  assert.equal(LJ.sagaXiedaoStage(p), 2);
  assert.equal(LJ._sagaInvHas(p, 'thunder-crystal'), false, '10 天雷晶已消耗');

  // 三・金雷引脈（L1450 青竹蜂雲劍溫養 ≥5 + 冥河神乳）
  L.setLevel(p, 1450);
  p.fanren.fabao.natal.temper = 4;
  F.grantItem(p, 'w-lingjie-tianyuan/minghe-shenru', 1);
  LJ.syncSaga(p);
  assert.equal(LJ.sagaXiedaoStage(p), 2, '溫養未達 5 不得引脈');
  p.fanren.fabao.natal.temper = 5;
  LJ.syncSaga(p);
  assert.equal(LJ.sagaXiedaoStage(p), 3);
  assert.equal(LJ._sagaInvHas(p, 'minghe-shenru'), false);

  // 四・魔劫喚醒（L1688 大乘渡劫）→ 取得蟹道人核心，可在 L1940 前提前部署
  L.setLevel(p, 1688);
  p.trialPassed = 'daxing';
  LJ.syncSaga(p);
  assert.equal(LJ.sagaXiedaoStage(p), 4);
  assert.ok(LJ._sagaInvHas(p, 'xiedaoren-core'), '蟹道人核心已取得');
  const dep = w.d.fanren.deploy(p, '1 蟹道人');
  assert.match(dep, /第 1 槽部署【蟹道人】/, `第 4 階可提前部署：${dep.slice(0, 80)}`);

  // 五・終局並肩（L1951+ 且馬良已誅）
  L.setLevel(p, 1951);
  p.fanren.lingjie.maliangSlain = true;
  LJ.syncSaga(p);
  assert.equal(LJ.sagaXiedaoStage(p), 5);
  const out = await c.cmd('lingjie saga');
  assert.match(out, /第 5\/5 階段/);
});
