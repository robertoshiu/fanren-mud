// 可達性檢查 9.2／9.3：解除卡關（G-01、G-02、G-07、S-04、S-06）。由 tests/playability.test.js 載入。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from '../helpers.js';
import { strip } from '../../core/text.js';
import { REALMS } from '../../core/realms.js';
import { RENJIE_MAINLINE } from '../../core/content/renjie-stories.js';
import { RENJIE_PILL_BOSS_DROPS } from '../../core/content/sanjie-gates.js';
import { PURE, world } from './content.js';

// 破境：備妥丹藥、內力與氣血、視為已渡劫，重試到成功（成功率由亂數決定）。
function breakThrough(w, p, pillId) {
  const C = w.d.cultivate;
  const before = w.d.leveling.levelOf(p);
  for (let i = 0; i < 30; i++) {
    const st = C.breakthroughStatus(p);
    if (pillId && !p.inv.some((it) => it.protoId === pillId)) w.clone(pillId).moveTo(p);
    p.maxNeiliBase = Math.max(p.maxNeiliBase, REALMS[st.nextIndex]?.neili || 0);
    p.fanren.root ||= { id: 'zhen', name: '五行真靈根', rate: 1.2 };
    p.trialPassed = st.next?.id;
    p.hp = p.maxHp;
    p.breakthroughRest = 0; // 視為已調息完畢
    C.breakthrough(p);
    if (w.d.leveling.levelOf(p) > before) return;
  }
  assert.fail(`L${before} 無法破境：${C.breakthroughStatus(p).missing.join('；')}`);
}

test('9.2 人界四道破境關的丹藥，人界就有坊市與首領來源', () => {
  const w = world();
  const gates = [['common/zhuji-dan', 2], ['common/jindan-pill', 3], ['common/yuanying-dan', 4], ['common/huashen-dan', 5]];
  for (const [pill] of gates) {
    const shops = [...w.rooms.values()].filter((r) => r.zone.startsWith('w-renjie-') && r.livings().some((l) => l.shop?.sells.some((ref) => w.resolveId(l.proto?.zone || r.zone, ref) === pill)));
    assert.ok(shops.length >= 1, `${pill} 人界坊市`);
    const [lo, hi] = RENJIE_PILL_BOSS_DROPS.find((d) => d[2] === pill);
    const bosses = [...w.protos.values()].filter((n) => n.kind === 'npc' && String(n.id).startsWith('w-renjie-') && n.level >= lo && n.level <= hi && (n.drops || []).some((d) => (d.item || d) === pill));
    assert.ok(bosses.length >= 1, `${pill} 人界首領掉落`);
  }
});

test('G-01 人界角色不離開人界依序破 L229、L458、L665、L986', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vgates', '人界客', '20 20 20 20', '1');
  const p = c.player;
  const L = w.d.leveling;
  for (const [cap, pill, next] of [[229, 'common/zhuji-dan', 230], [458, 'common/jindan-pill', 459], [665, 'common/yuanying-dan', 666], [986, 'common/huashen-dan', 987]]) {
    L.setLevel(p, cap);
    goto(w, p, 'w-renjie-jingzhou/shenshou-garden');
    assert.doesNotMatch(w.d.cultivate.breakthroughStatus(p).missing.join(), /本位面沒有來源/);
    breakThrough(w, p, pill);
    assert.ok(L.levelOf(p) >= next, `L${cap} → L${L.levelOf(p)}`);
  }
});

test('G-07 人界六章逐章完成都有獎勵，中途丹藥在指定房間發放', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vchapters', '主線客', '20 20 20 20', '1');
  const p = c.player;
  const Q = w.d.quest;
  w.d.leveling.setLevel(p, 20);
  for (const chapter of RENJIE_MAINLINE) {
    w.d.leveling.setLevel(p, Math.max(w.d.leveling.levelOf(p), Number(chapter.levels.match(/\d+/)[0])));
    const gold = p.gold;
    const pot = p.pot;
    for (const kid of chapter.kills) Q.renjieRecordKill(p, { protoId: kid });
    for (const rid of chapter.rooms) Q.renjieRecordRoom(p, rid);
    if ((chapter.asks || []).length) {
      assert.equal(p.quests.renjieDone.includes(chapter.id), false, `${chapter.chapter} 未詢問不得完成`);
      for (const a of chapter.asks) Q.renjieRecordAsk(p, { protoId: a.npc, name: a.npcName }, a.topic.split('|')[0]);
    }
    assert.ok(p.quests.renjieDone.includes(chapter.id), `${chapter.chapter} 完成`);
    assert.equal(p.gold - gold, chapter.reward.gold, `${chapter.chapter} 靈石`);
    assert.ok(p.pot - pot >= chapter.reward.pot, `${chapter.chapter} 潛能`);
    for (const [ref] of chapter.reward.items) assert.ok(p.inv.some((it) => it.protoId === ref), `${chapter.chapter} ${ref}`);
    if (chapter.midGift) assert.ok(p.inv.some((it) => it.protoId === chapter.midGift.item), `${chapter.chapter} 中途贈丹`);
  }
  assert.ok(p.titles.includes('飛昇修士'));
  goto(w, p, 'w-renjie-kunwu/ascension-rift');
  await c.cmd('portal lingjie');
  assert.equal(p.room().zone.startsWith('w-lingjie-'), true, `飛昇裂隙送到靈界（${p.room().id}）`);
});

test('G-01 相容：走過顛鳳秘殿、停在元嬰關前的舊角色登入補一顆降塵丹（只一次）', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'voldchar', '舊角色', '20 20 20 20', '1');
  const p = c.player;
  w.d.leveling.setLevel(p, 665);
  p.quests.renjieDone = RENJIE_MAINLINE.slice(0, 3).map((x) => x.id);
  p.quests.renjieLines = { 'rj-tiannan-modao': { rooms: { 'w-renjie-modao/hehuan-secret-hall': true }, kills: {} } };
  assert.deepEqual(w.d.quest.grantMissedGateGifts(p), ['降塵丹']);
  assert.deepEqual(w.d.quest.grantMissedGateGifts(p), []);
});

test('G-02 L2344 只靠前期主線第 1–4 章就湊滿晶絲並破境金仙', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vsilk', '晶絲客', '20 20 20 20', '4');
  const p = c.player;
  w.d.leveling.setLevel(p, 2344);
  const st = w.d.xianstory.ensure(p);
  for (const q of ['q1', 'q2', 'q3', 'q4']) st.early.events[q] = true;
  const xs = w.d.lingjie.syncXianjie(p);
  assert.ok(xs.silk >= 10, `晶絲 ${xs.silk}`);
  assert.match(strip(await c.cmd('lingjie xianjie law 時間')), /修成了時間法則/);
  assert.match(strip(await c.cmd('lingjie xianjie status')), /晶絲來源/);
  breakThrough(w, p, null);
  assert.ok(w.d.leveling.levelOf(p) >= 2345);
});

for (const [origin, label, id, room] of [['1', '人界', 'vherbren', 'w-renjie-jingzhou/shenshou-garden'], ['3', '靈界', 'vherbling', 'w-lingjie-mortal/spirit-herb-fields'], ['4', '仙界', 'vherbxian', 'w-xianjie-linghuan/qinghu-moon-forest']]) {
  test(`S-04 ${label}出身能採藥、催熟、煉出築基丹`, async () => {
    const w = makeWorld(PURE);
    const c = await newChar(w, id, '採藥客', '20 20 20 20', origin);
    const p = c.player;
    goto(w, p, room);
    assert.match(strip(await c.cmd('gather')), /採得/);
    assert.match(strip(await c.cmd('gather')), /剛採過/);
    w.d.fanren.ensure(p).bottle.liquid = 5;
    assert.match(strip(await c.cmd('bottle drip 100')), /百年靈草/);
    assert.match(strip(await c.cmd('alchemy zhuji-dan')), /煉成築基丹/);
    assert.ok(p.inv.some((it) => String(it.protoId).endsWith('/zhuji-dan')));
  });
}

test('S-06 房名含傳送／飛昇／節點的房間都有可用出口；一般房間指出最近傳送陣', async () => {
  const w = world();
  const bad = [...w.rooms.values()].filter((r) => /傳送|飛昇|節點/.test(r.name) && !(r.portals || []).length && !(r.gates || []).length);
  assert.deepEqual(bad.map((r) => `${r.id} ${r.name}`), []);
  const w2 = makeWorld(PURE);
  const c = await newChar(w2, 'vportal', '趕路客', '20 20 20 20', '1');
  goto(w2, c.player, 'w-renjie-jingzhou/shenshou-garden');
  const out = strip(await c.cmd('portal'));
  assert.match(out, /此地沒有傳送陣/);
  assert.doesNotMatch(out, /星門|王都/);
});
