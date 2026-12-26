// v151：輪盤法寶實戰出手、火焰／元磁進度存檔、五子同心魔與元磁神光指引。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar } from './helpers.js';
import { strip } from '../core/text.js';
import { Player } from '../core/entity.js';
import { FABAO_EFFECTS } from '../core/content/fabao-effects.js';

const PURE = { pureLingjie: true, seed: 151 };

async function duel(w, c, level = 1000) {
  const p = c.player;
  p.level = level;
  const sim = [...w.livings].find((l) => l.sim && l.env);
  const room = [...w.rooms.values()].find((r) => r.zone.startsWith('w-renjie-') && !r.has('safe'));
  w.d.move.teleport(p, room);
  sim.moveTo(room);
  sim.fixedHp = sim.hp = 1e9;
  w.d.combat.startFight(p, sim, 'kill');
  p.hp = p.maxHp;
  return { p, foe: sim };
}

test('v151 每件輪盤法寶都有出手效果', () => {
  const w = makeWorld(PURE);
  const p = { fanren: {}, isPlayer: true };
  const missing = w.d.fanren.wheelChoices(p).filter((e) => !FABAO_EFFECTS[e.id]).map((e) => e.name);
  assert.deepEqual(missing, []);
});

test('v151 法寶實戰：每回合一件、依境界輪流、冷卻、護體減傷、可關閉', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'fabaofight', '鬥寶');
  const { p, foe } = await duel(w, c, 1000);
  const F = w.d.fanren;
  for (const name of ['虛天鼎', '平天尺', '八靈尺', '滅仙珠']) F.unlockTreasure(p, name), await c.cmd(`fabao equip ${name}`);
  assert.equal(F.fabaoAuto(p), true, '預設自動御使');
  assert.deepEqual(F.combatTreasures(p).map((a) => a.name), ['虛天鼎', '平天尺', '八靈尺'], '化神同御三件');

  assert.equal(F.treasureRound(p, w.d.combat), true);
  assert.ok(F.fabaoIncomingMultiplier(p) < 1, '虛天鼎護體');
  assert.equal(F.treasureRound(p, w.d.combat), false, '一回合只出手一次');
  w.pulses += 8;
  const hp = foe.hp;
  assert.equal(F.treasureRound(p, w.d.combat), true);
  assert.ok(foe.hp < hp, '平天尺造成傷害');
  assert.ok(F.treasureCooldown(p, 'pingtian-chi') > 0);
  w.pulses += 8;
  assert.equal(F.treasureRound(p, w.d.combat), true);
  assert.ok(foe.busy >= 1 || foe.rank === 'boss', '八靈尺鎮封');

  await c.cmd('fabao auto off');
  w.pulses += 200;
  assert.equal(F.treasureRound(p, w.d.combat), false);
  const before = foe.hp;
  await c.cmd('fabao use 平天尺');
  assert.ok(foe.hp < before, '手動出手');

  // 戰鬥回合本身會帶出法寶
  await c.cmd('fabao auto on');
  w.pulses += 200;
  p._fabaoCd = {};
  w.d.combat.round?.(p);
  w.advance(6);
  assert.ok(Object.keys(p._fabaoCd).length >= 1, '戰鬥心跳自動出手');
});

test('v151 火焰、靈根、極山進度存檔後還在', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'flamesave', '存焰');
  const p = c.player;
  for (const id of ['renjie/qianlan-bingyan', 'renjie/fengli-bingyan']) w.clone(id).moveTo(p);
  await c.cmd('flame absorb 乾藍冰焰');
  await c.cmd('flame absorb 風離冰焰');
  w.d.flame.ensure(p).fiveRoots.jin = true;
  p.wuziUpgraded = true;
  const p2 = Player.fromJSON(makeWorld(PURE), JSON.parse(JSON.stringify(p.toJSON())));
  assert.deepEqual(p2.coldFlames, ['qianlan', 'fengli']);
  assert.equal(p2.wuziUpgraded, true);
  assert.equal(p2.fiveRoots.jin, true);
  assert.equal(p2.flames.has.qianlan, true);
  assert.ok(w.d.fanren.ensure(p).fabao.owned.includes('ganlan-bingyan'), '煉掉火種仍可祭乾藍冰焰');
});

test('v151 五子同心魔指引：依指引一路做完可升級', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'wuziguide', '魔修');
  const p = c.player;
  p.level = 1200;
  let text = strip(await c.cmd('guide wuzi'));
  assert.match(text, /收集五色寒焰（0\/5）/);
  assert.doesNotMatch(text, /目前沒有固定來源/, '每一步都有取得途徑');
  await c.cmd('deploy recall all');
  await c.cmd('deploy 1 五子同心魔');
  for (const id of ['renjie/qianlan-bingyan', 'renjie/fengli-bingyan', 'renjie/heishui-bingyan', 'renjie/xuanyu-hanyan', 'renjie/yinsha-hanyan']) {
    w.clone(id).moveTo(p);
  }
  for (const name of ['乾藍冰焰', '風離冰焰', '黑水冰焰', '玄玉寒焰', '陰煞寒焰']) await c.cmd(`flame absorb ${name}`);
  assert.match(strip(await c.cmd('guide 五色冰焰')), /下一步：refine puppet wuzi wuse-hanyan/);
  await c.cmd('refine puppet wuzi wuse-hanyan');
  assert.equal(p.wuziUpgraded, true);
  assert.match(strip(await c.cmd('guide wuzi')), /已完成進階/);
});

test('v151 元磁神光指引：服丹開機緣、參悟、修煉、絕招代號可用', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'yuanciguide', '元磁');
  const p = c.player;
  await w.d.lingjie.performAccountReset(p, { origin: 'renjie', quiet: true });
  await c.cmd('deploy recall all');
  p.level = 900;
  let text = strip(await c.cmd('guide yuanci'));
  assert.match(text, /尚未符合/);
  assert.match(text, /金蛟王妖丹——.*金蛟王/);
  assert.doesNotMatch(text, /目前沒有固定來源/);
  for (const id of ['renjie/jinjiaowang-dan', 'renjie/qingmu-heart', 'renjie/xuanbing-bead', 'renjie/huojiao-dan', 'renjie/xuanhuang-milk']) {
    w.clone(id).moveTo(p);
    await c.cmd(`consume ${id.split('/')[1]}`);
  }
  assert.match(strip(await c.cmd('guide yuanci')), /已符合——.*五行奇物/);
  await c.cmd('lingjie yuanci learn');
  assert.ok(p.skills['yuanci-shenguang'] >= 10);
  await c.cmd('enable spells yuanci-shenguang');
  p.skills.spells = 500;
  p.skills['yuanci-shenguang'] = 90;
  text = strip(await c.cmd('guide yuanci'));
  const keys = [...text.matchAll(/級）：perform (\S+)/g)].map((m) => m[1]);
  assert.equal(keys.length, 2);
  const { foe } = await duel(w, c, 900);
  p.neili = p.maxNeili = 9999;
  for (const key of keys) {
    p.cooldowns = {};
    assert.doesNotMatch(strip(await c.cmd(`perform ${key}`)), /不會這個絕招|施展不出/, key);
  }
  assert.ok(foe);
});

test('v151 五子祭煉道具拿得到', () => {
  const w = makeWorld(PURE);
  for (const id of ['w-lingjie-mojie/wuzi-mohe', 'w-lingjie-mojie/wuzi-mofan', 'w-fanren-human/wuzi-tongxinmo-manual']) {
    assert.doesNotMatch(w.d.flame.sourcesOf(id), /沒有固定來源/, id);
  }
});
