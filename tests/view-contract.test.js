// 圖形版資料契約：地貌、體型、戰鬥事件；產生畫面資料不得影響遊戲結果。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar } from './helpers.js';
import { biomeOf, EVENTS_PER_MESSAGE } from '../core/daemons/view.js';
import { BIOMES, FEATURES } from '../core/content/biome-types.js';
import { SHAPES, shapeOf } from '../core/content/shapes.js';

const PURE = { pureLingjie: true, seed: 77 };
const gfx = (c) => { c.conn.gfx = true; return c; };

test('每間房都有合法地貌；沒有多餘或打錯的房號', () => {
  const w = makeWorld(PURE);
  for (const r of w.rooms.values()) {
    if (r.zone === 'w-pocket-space') continue;
    const b = biomeOf(r.id);
    assert.ok(b, `${r.id} ${r.name} 缺少地貌，請重跑 tools/gen-biomes.mjs`);
    assert.ok(BIOMES.includes(b[0]) && (b[1] === null || FEATURES.includes(b[1])), r.id);
  }
});

test('每個 NPC 都能得出體型；常見妖獸判斷正確', () => {
  const w = makeWorld(PURE);
  for (const p of w.protos.values()) if (p.kind === 'npc') assert.ok(SHAPES.includes(shapeOf(p)), p.id);
  const of = (name) => shapeOf([...w.protos.values()].find((p) => p.name === name));
  assert.deepEqual(['落日峰青毛狼', '竹林青竹蛇', '藥園青紋靈蜂', '隱窟妖蝠', '祖塔石傀', '虛空鯨島鯨靈', '王絕楚'].map(of), ['beast', 'serpent', 'insect', 'bird', 'golem', 'spirit', 'human']);
});

const WOLF = 'w-renjie-jingzhou/luori-blue-wolf';
async function brawl(watch, fights) {
  const realNow = Date.now;
  Date.now = () => 1_800_000_000_000; // 時辰與時間戳固定，才能逐項比較
  try {
    const w = makeWorld(PURE);
    const c = await newChar(w, 'viewduel', '對照測試', '20 20 20 20', '1');
    if (watch) gfx(c);
    const p = c.player;
    const room = w.room('w-renjie-jingzhou/luori-cliff');
    p.moveTo(room);
    const log = [];
    for (let i = 0; i < fights; i++) {
      p.fullHeal(); p.dead = false; p.ghost = false; p.unconscious = 0; p.moveTo(room);
      const m = w.clone(WOLF);
      m.moveTo(room);
      w.d.combat.startFight(m, p, 'kill');
      w.advance(12);
      log.push([p.hp, p.exp, p.pot, p.deaths, p.kills, m.hp, w.rng.random()]);
      if (!m.dead) w.removeLiving(m);
    }
    return { log, save: JSON.stringify(p.toJSON()), data: c.data };
  } finally { Date.now = realNow; }
}

test('開啟與關閉畫面資料，100 場戰鬥的結果、存檔與亂數序列完全相同', async () => {
  const off = await brawl(false, 100);
  const on = await brawl(true, 100);
  assert.deepEqual(on.log, off.log);
  assert.equal(on.save, off.save);
  assert.equal(off.data.some((d) => ['combat', 'sky', 'actors'].includes(d.type)), false, '文字版連線不應收到圖形資料');
  assert.ok(on.data.some((d) => d.type === 'combat'));
});

test('戰鬥事件：序號連續、傷害等於實際扣血、有開始與結束、單則不超過上限', async () => {
  const w = makeWorld(PURE);
  const c = gfx(await newChar(w, 'viewseq', '事件測試', '20 20 20 20', '1'));
  const p = c.player;
  const room = w.room('w-renjie-jingzhou/luori-cliff');
  p.moveTo(room);
  c.data.length = 0;
  const m = w.clone(WOLF);
  m.moveTo(room);
  const hp0 = m.hp;
  w.d.combat.startFight(p, m, 'kill');
  let hpNow = hp0;
  for (let i = 0; i < 400 && !m.dead && !p.unconscious && !p.ghost; i++) { w.pulse(); hpNow = Math.max(0, m.hp); }
  w.advance(3);
  const msgs = c.data.filter((d) => d.type === 'combat').map((d) => d.obj).filter((d) => d.foes.some((f) => f.ref === `@${m.uid}`));
  assert.ok(msgs.length > 2);
  const mine = msgs.filter((x) => x.fightId === msgs[0].fightId);
  assert.deepEqual(mine.map((x) => x.seq), mine.map((_, i) => i));
  const evs = mine.flatMap((x) => x.events);
  assert.equal(evs[0].t, 'start');
  const dealt = evs.filter((e) => e.t === 'attack' && e.to === `@${m.uid}` && e.result === 'hit').reduce((n, e) => n + e.dmg, 0);
  if (m.dead) assert.ok(dealt >= hp0, '擊殺時累計傷害不小於總氣血');
  else assert.equal(dealt, hp0 - hpNow);
  for (const e of evs.filter((x) => x.t === 'attack')) assert.ok(['hit', 'dodge', 'parry'].includes(e.result) && (e.result === 'hit') === (e.dmg > 0));
  assert.ok(mine.every((x) => x.events.length <= EVENTS_PER_MESSAGE + 2));
});

test('事件過多時合併普通攻擊，保留大招、受創與擊倒，傷害總和不變', () => {
  const V = makeWorld(PURE).d.view;
  const hit = (x) => ({ t: 'attack', from: 'me', to: '@1', result: 'hit', dmg: 10, big: false, left: 50, ...x });
  const list = [...Array.from({ length: 40 }, () => hit()), hit({ big: true, dmg: 99 }), hit({ from: '@1', to: 'me', dmg: 7 }), { t: 'down', to: '@1' }];
  const out = V.compact(list);
  assert.equal(out.length, 4);
  const sum = (l) => l.reduce((n, e) => n + (e.dmg || 0), 0);
  assert.equal(sum(out), sum(list));
});

test('場景與天候：房間資料帶地貌，天候只在改變時送出，人物進出會更新', async () => {
  const w = makeWorld(PURE);
  const c = gfx(await newChar(w, 'viewroom', '場景測試', '20 20 20 20', '1'));
  const p = c.player;
  c.data.length = 0;
  await c.cmd('east');
  const room = c.data.filter((d) => d.type === 'room').at(-1).obj;
  assert.equal(room.scene.biome, 'mountain');
  assert.equal(room.scene.feature, 'peak');
  assert.equal(room.scene.qi, 'thin');
  assert.equal(room.scene.seed, room.num);
  w.d.view.pushSky(); w.d.view.pushSky();
  assert.ok(c.data.filter((d) => d.type === 'sky').length <= 2);
  c.data.length = 0;
  const m = w.clone(WOLF);
  m.moveTo(p.room());
  w.advance(1);
  assert.ok(c.data.filter((d) => d.type === 'actors').at(-1).obj.actors.some((a) => a.ref === `@${m.uid}` && a.shape === 'beast'));
});

test('戰鬥敘述：圖形版帶重要程度，內容與文字版逐字相同', async () => {
  const run = async (watch) => {
    const w = makeWorld(PURE);
    const c = await newChar(w, 'viewtext', '敘述測試', '20 20 20 20', '1');
    if (watch) gfx(c);
    const p = c.player;
    p.moveTo(w.room('w-renjie-jingzhou/luori-cliff'));
    c.clear(); c.data.length = 0;
    const m = w.clone(WOLF);
    m.moveTo(p.room());
    w.d.combat.startFight(m, p, 'kill');
    w.advance(20);
    return { text: c.out.join(''), fight: c.data.filter((d) => d.type === 'fightText').map((d) => d.obj) };
  };
  const plain = await run(false), rich = await run(true);
  assert.equal(plain.fight.length, 0);
  assert.ok(rich.fight.length > 5);
  for (const f of rich.fight) assert.ok(plain.text.includes(f.text), f.text);
  assert.ok(rich.fight.some((f) => f.level === 'normal'));
  assert.ok(rich.fight.every((f) => ['major', 'normal', 'minor'].includes(f.level)));
});

test('要角識別：代號都存在、18 位都對得到人，一般人物沒有', async () => {
  const w = makeWorld(PURE);
  const { LOOKS, LOOK_PROTOS, LOOK_PARTNERS, lookOf } = await import('../core/content/looks.js');
  const { shapeOf } = await import('../core/content/shapes.js');
  const { PARTNER_WOMAN_BY_ID } = await import('../core/daemons/partner.js');
  for (const id of LOOK_PROTOS) assert.ok(w.protos.has(id), `原型 ${id} 不存在`);
  for (const id of LOOK_PARTNERS) assert.ok(PARTNER_WOMAN_BY_ID[id], `道侶 ${id} 不存在`);
  const seen = new Set(LOOK_PROTOS.map((id) => lookOf(w.clone(id))));
  assert.deepEqual([...seen].sort(), [...LOOKS].sort());
  assert.equal(lookOf(w.clone(WOLF)), null);
  assert.equal(lookOf(w.clone('w-lingjie-minghe/yu-dianzhu-thunder-peacock')), 'yudianzhu');
  assert.equal(lookOf(w.clone('w-xianjie-tianting/gu-huojin')), 'guhuojin');
  assert.equal(lookOf(w.clone('w-lingjie-mojie/baohua-huashen')), 'baohua');
  assert.equal(lookOf(w.clone('w-lingjie-mojie/yuansha-shengzu')), 'yuancha');
  assert.equal(lookOf({ isPartner: true, partnerId: 'lj-baohua-shizu' }), 'baohua');
  assert.equal(shapeOf(w.protos.get('w-lingjie-tianyuan/han-zhixian')), 'human');
  const c = gfx(await newChar(w, 'viewlook', '外觀測試', '20 20 20 20', '1'));
  const actors = w.d.view.scene(c.player).actors;
  assert.equal(actors.find((a) => a.kind === 'puppet')?.look, 'quhun', '開局的曲魂跟班');
});

test('飛劍數量：只有解鎖本命飛劍的人出劍招大招時才帶，最多 12', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'viewsword', '飛劍測試', '20 20 20 20', '1');
  const V = w.d.view, p = c.player;
  const n = p.fanren.fabao.natal;
  n.unlocked = false;
  assert.equal(V.swordsOf(p, { cat: 'sword', special: '大庚劍陣' }), 0);
  n.unlocked = true; n.count = 72;
  assert.equal(V.swordsOf(p, { cat: 'sword', special: '大庚劍陣' }), 12);
  assert.equal(V.swordsOf(p, { cat: 'sword' }), 0);
  assert.equal(V.swordsOf(p, { cat: 'spells', special: '烈陽訣' }), 0);
  assert.equal(V.swordsOf(w.clone(WOLF), { cat: 'sword', special: 'x' }), 0);
});

test('儀式：天劫、破境成敗、飛昇各送一次；結果先定、飛昇後房間資料立即更新', async () => {
  const w = makeWorld(PURE);
  const c = gfx(await newChar(w, 'viewrite', '儀式測試', '20 20 20 20', '2'));
  const p = c.player;
  w.d.fanren.setLevel(p, 2026);
  p.fanren.lingjie.maliangSlain = true;
  p.moveTo(w.room('w-lingjie-mojie/feisheng-immortal-dais'));
  p.fullHeal();
  const got = (t) => c.data.filter((d) => d.type === t).map((d) => d.obj);
  c.data.length = 0;
  await c.cmd('breakthrough');
  assert.deepEqual(got('ceremony').map((x) => [x.kind, x.from, x.to]), [['trial', '大乘', '真仙']]);
  w.d.combat.die([...p.targets][0], p);
  w.advance(4);
  p.fullHeal();
  // 失敗
  const chance = w.rng.chance;
  w.rng.chance = () => false;
  c.data.length = 0;
  await c.cmd('breakthrough');
  w.rng.chance = chance;
  assert.deepEqual(got('ceremony').map((x) => [x.kind, x.result]), [['breakthrough', 'fail']]);
  assert.equal(w.d.leveling.levelOf(p), 2026);
  // 成功：飛昇
  p.breakthroughRest = 0; p.breakthroughFails = 3; p.fullHeal();
  c.data.length = 0;
  await c.cmd('breakthrough');
  const asc = got('ceremony');
  assert.deepEqual(asc.map((x) => [x.kind, x.plane, x.level]), [['ascend', 'xianjie', 2027]]);
  assert.equal(p.room().id, 'w-xianjie-linghuan/luopo-valley');
  assert.equal(got('room').at(-1)?.id, p.room().id, '飛昇後必須重送房間資料');
});

test('往上跨界送飛昇儀式，往下不送', async () => {
  const w = makeWorld(PURE);
  const c = gfx(await newChar(w, 'viewplane', '跨界測試', '20 20 20 20', '1'));
  w.d.fanren.setLevel(c.player, 1000);
  const run = async (to) => { c.data.length = 0; await c.cmd(`travel plane ${to}`); return c.data.filter((d) => d.type === 'ceremony').map((d) => [d.obj.kind, d.obj.plane, d.obj.to]); };
  assert.deepEqual(await run('lingjie'), [['ascend', 'lingjie', '靈界']]);
  assert.deepEqual(await run('renjie'), []);
});

test('已渡過的天劫寫入存檔：重新載入後不必再打一次', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'viewtrial', '天劫存檔', '20 20 20 20', '2');
  const p = c.player;
  w.d.fanren.setLevel(p, 2026);
  p.moveTo(w.room('w-lingjie-mojie/feisheng-immortal-dais'));
  p.fullHeal();
  await c.cmd('breakthrough');
  w.d.combat.die([...p.targets][0], p);
  w.advance(4);
  const { Player } = await import('../core/entity.js');
  const q = Player.fromJSON(w, JSON.parse(JSON.stringify(p.toJSON())));
  assert.ok(q.trialPassed && q.trialPassed === p.trialPassed);
  assert.equal(w.d.cultivate.breakthroughStatus(q).checks.find((x) => x.key === 'trial').ok, true);
});

test('協戰：曲魂、傀儡、道侶的傷害由他們自己出招，不算主角的招式；人不在場時退回主角', async () => {
  const w = makeWorld(PURE);
  const c = gfx(await newChar(w, 'viewally', '協戰測試', '20 20 20 20', '3'));
  const p = c.player;
  w.d.leveling.setLevel(p, 1950);
  p.moveTo(w.room('w-renjie-jingzhou/luori-cliff'));
  await c.cmd('deploy 1 曲魂');
  await c.cmd('deploy 2 天都屍');
  w.d.fanren.grantItem(p, 'wuzi-tongxinmo-manual', 1);
  await c.cmd('deploy 3 五子同心魔');
  const foe = w.clone(WOLF);
  foe.bonusHp = 9e6; foe.hp = 9e6;
  foe.moveTo(p.room());
  w.d.combat.startFight(p, foe, 'kill');
  const by = (unit) => `@${p.puppetNpcs.find((l) => l.puppetUnit === unit).uid}`;
  const events = (run) => { c.data.length = 0; run(); w.d.view.flush(); return c.data.filter((d) => d.type === 'combat').flatMap((d) => d.obj.events).filter((e) => e.ally); };
  const evs = events(() => w.d.combat.deployedEntityRound(p));
  const units = p.puppetNpcs.map((l) => l.puppetUnit);
  assert.deepEqual([...new Set(evs.map((e) => e.from))].sort(), units.map(by).sort());
  for (const e of evs) assert.ok(e.skill && !e.big && !e.swords && e.dmg > 0 && e.to === `@${foe.uid}`, JSON.stringify(e));
  // 場景裡找得到每一位出招的同伴
  const refs = w.d.view.scene(p).actors.map((a) => a.ref);
  assert.ok(evs.every((e) => refs.includes(e.from)));
  // 道侶
  const npc = { env: p.room(), room: () => p.room(), partnerId: 'x-test', uid: 987654, owner: p };
  p.partnerNpcs = [npc];
  const hit = (entity) => events(() => w.d.combat.receiveDamage(foe, 5, p, { cat: 'sword', source: 'partner-entity', entity, fx: { cat: 'sword', special: '冰鳳寒息' } }));
  assert.equal(hit('x-test')[0].from, '@987654');
  assert.equal(hit('不在場').length, 0);
  p.partnerNpcs = [];
});
