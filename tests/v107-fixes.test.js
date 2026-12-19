import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar } from './helpers.js';
import { Player } from '../core/entity.js';
import { REALMS } from '../core/realms.js';

const pureWorld = (seed = 42) => makeWorld({ pureLingjie: true, seed });

// 1) 敗戰鎖定（lostTo／rematch）不寫進存檔；重登 enter() 與重連 reconnect() 都清空。
test('v107 敗戰鎖定不跨登入：toJSON 不寫 lostTo，enter／reconnect 清空', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  p.lostTo = { 'w-pili/blood-assassin': 1 };
  p.rematch = { 'w-pili/blood-assassin': 999999 };
  const json = p.toJSON();
  assert.equal('lostTo' in json, false, '存檔不再寫入 lostTo');
  const back = Player.fromJSON(w, json);
  assert.equal(back.lostTo, undefined, '舊欄位讀檔也不再還原');
  await w.d.login.enter(p, p.session, false);
  assert.deepEqual(p.lostTo, {}, 'enter 清空敗戰鎖定');
  assert.deepEqual(p.rematch, {}, 'enter 清空再戰冷卻');
  p.lostTo = { 'w-pili/blood-assassin': 1 };
  p.rematch = { 'w-pili/blood-assassin': 999999 };
  w.d.login.reconnect(p, p.session);
  assert.deepEqual(p.lostTo, {}, 'reconnect 清空敗戰鎖定');
  assert.deepEqual(p.rematch, {}, 'reconnect 清空再戰冷卻');
});

// 2) 任務／事件對手不吃「不可挑戰」與再戰鎖定；一般對手仍照舊鎖 30 回合。
test('v107 任務與事件對手豁免不可挑戰與再戰鎖定，打輸不寫 lostTo', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vquestlock', '任務測試', '20 20 20 20', '3');
  const p = c.player;
  const C = w.d.combat;
  const foe = w.clone('w-lingjie-mojie/yuanyan-shizu');
  assert.ok(foe.protoId && foe instanceof (await import('../core/entity.js')).Npc);
  p.lostTo = { [foe.protoId]: 1 };
  assert.equal(C.challengeBlock(p, foe)?.kind, 'strong', '一般強敵仍標示不可挑戰');
  // 事件／試煉臨時怪
  foe.isTrial = true;
  assert.equal(C.isQuestOrEventTarget(p, foe), true);
  assert.equal(C.challengeBlock(p, foe), null, '試煉怪不吃不可挑戰');
  delete foe.isTrial;
  // 師門任務
  p.quests.sects = { 'lj-taiyi': { family: 'lj-taiyi', target: foe.protoId } };
  assert.equal(C.challengeBlock(p, foe), null, '師門任務對手不吃不可挑戰');
  p.quests.sects = {};
  // 懸賞
  p.quests.bounty = { target: foe.protoId };
  assert.equal(C.challengeBlock(p, foe), null, '懸賞對手不吃不可挑戰');
  p.quests.bounty = null;
  let lineId = null;
  let stepIdx = -1;
  for (const [id, line] of w.d.story.lines) {
    const i = (line.steps || []).findIndex((s) => s.goal?.type === 'kill' && s.goal?.target && w.protos.has(s.goal.target));
    if (i >= 0) { lineId = id; stepIdx = i; break; }
  }
  assert.ok(lineId, '找到有擊殺目標的劇情線');
  const targetNpc = w.clone(w.d.story.lines.get(lineId).steps[stepIdx].goal.target);
  p.quests.lines = { [lineId]: { step: stepIdx } };
  assert.equal(C.isQuestOrEventTarget(p, targetNpc), true, '劇情目標算任務對手');
  assert.equal(C.challengeBlock(p, targetNpc), null, '劇情對手不吃不可挑戰');
  // 打輸任務對手：不寫 rematch／lostTo
  p.lostTo = {};
  p.rematch = {};
  p.deaths = 0;
  w.d.death.playerDie(p, targetNpc);
  assert.equal(p.lostTo[targetNpc.protoId], undefined, '任務對手不寫 lostTo');
  assert.equal(p.rematch[targetNpc.protoId], undefined, '任務對手不寫 rematch');
  // 一般對手仍會鎖 30 回合
  p.quests.lines = {};
  p.ghost = false;
  w.d.death.playerDie(p, foe);
  assert.equal(p.lostTo[foe.protoId], 1, '一般對手仍寫 lostTo');
  assert.ok(p.rematch[foe.protoId] > w.pulses, '一般對手仍寫 rematch 冷卻');
});

// 3) 主等級提升：氣血（每級 +8）、精神（每級 +3）、丹田基礎上限（保底 L×10），並補上提升差額。
test('v107 主等級成長：氣血／精神／內力與丹田保底，屬性酌量提升但不改基礎值', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vlevelvitals', '等級測試', '20 20 20 20', '3');
  const p = c.player;
  w.d.body.ensure(p);
  p.deviation = 0;
  assert.equal(p.attr('str'), 20, 'L1 凡人無等級加成');
  const baseAttrs = { ...p.attrs };
  // L251：四維 +floor(250/25)=+10、福緣 +floor(250/50)=+5（基礎值不變）。
  p.level = 251;
  const L = 251;
  assert.equal(p.attr('str'), 20 + 10);
  assert.equal(p.attr('int'), 20 + 10);
  assert.equal(p.attr('con'), 20 + 10);
  assert.equal(p.attr('dex'), 20 + 10);
  assert.equal(p.attr('luck'), p.attrs.luck + Math.floor(250 / 50), '福緣每 50 級 +1');
  assert.deepEqual(p.attrs, baseAttrs, 'attrs 仍存基礎值，不重複加點');
  const factor = 1 + (REALMS[p.realm || 0]?.attrBonus || 0);
  const job = w.d.jobtree?.maxHpMult?.(p) ?? 1;
  const body = w.d.body?.maxHpMult?.(p) ?? 1;
  const baseForce = w.d.skills.baseEff(p, 'force');
  const expectedHp = Math.max(1, Math.round((60 + p.attrs.con * 5 + baseForce * 3 + (L - 1) * 8 + p.bonusHp + (w.d.items.bonus(p, 'hp') || 0)) * factor * job * body));
  assert.equal(p.maxHp, expectedHp, '主等級每級氣血 +8');
  assert.equal(p.maxJing, Math.round((50 + p.attrs.int * 3 + (L - 1) * 3 + p.bonusJing) * factor), '主等級每級精神 +3');
  // p.level === null 的舊角色沒有等級成長。
  p.level = null;
  assert.equal(p.attr('str'), 20);
  assert.equal(p.attr('luck'), p.attrs.luck);
  // 丹田基礎上限保底 level×10。
  p.level = 500;
  w.d.leveling.syncVitalsToLevel(p, 500);
  assert.ok(p.maxNeiliBase >= 5000, `丹田基礎上限保底 5000（實得 ${p.maxNeiliBase}）`);
  // 有 prevMax 時補上提升差額。
  const prevMax = { hp: p.maxHp - 100, jing: p.maxJing - 100, neili: p.maxNeili - 100 };
  p.hp = 10; p.jing = 10; p.neili = 0;
  w.d.leveling.syncVitalsToLevel(p, 500, prevMax);
  assert.equal(p.hp, 110, '補上氣血上限差額');
  assert.equal(p.jing, 110, '補上精神上限差額');
  assert.equal(p.neili, 100, '補上內力上限差額');
  // 沒有 prevMax（登入補齊）時，把當前值拉到新上限。
  p.hp = 10; p.jing = 10; p.neili = 0;
  w.d.leveling.syncVitalsToLevel(p, 500);
  assert.equal(p.hp, p.maxHp);
  assert.equal(p.jing, p.maxJing);
  assert.equal(p.neili, p.maxNeili);
  // _setLevel 也會同步。
  p.maxNeili = 0;
  w.d.leveling.setLevel(p, 300);
  assert.equal(p.level, 300);
  assert.ok(p.maxNeiliBase >= 3000, `_setLevel 後丹田保底 3000（實得 ${p.maxNeiliBase}）`);
});

// 4) score 顯示福緣（GIFTS 補齊五維）。
test('v107 score 顯示福緣', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vscoreluck', '福緣測試', '20 20 20 20', '3');
  const out = await c.cmd('score');
  assert.match(out, /福緣/);
});
