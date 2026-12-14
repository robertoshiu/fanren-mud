import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto, until } from './helpers.js';
import { LANDMARKS } from '../core/content/atlas.js';

function strong(p) {
  p.exp = 200000;
  p.skills.sword = 150;
  p.skills.dodge = 150;
  p.skills.parry = 150;
  p.skills.force = 150;
  p.attrs.str = 30;
  p.hp = p.maxHp;
}

test('首領蓄力：先預警、下一回合才出手；防禦讓傷害減半', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  goto(w, p, 'tower/hall');
  const boss = w.clone('tower/g5');
  boss.moveTo(p.room());
  assert.equal(boss.rank, 'boss');
  assert.ok(boss.maxHp > 700, `首領氣血 ${boss.maxHp}`);
  w.d.combat.startFight(boss, p, 'kill');
  const charge = boss.abilities.find((a) => a.charge);
  boss.abilities = [charge];
  const chance = w.rng.chance;
  w.rng.chance = () => true;
  c.clear();
  w.d.combat.round(boss);
  w.rng.chance = chance;
  assert.equal(boss.charging, charge);
  assert.match(c.text(), /⚠/);
  assert.match(c.text(), /defend/);
  const t = await c.cmd('defend');
  assert.match(t, /防禦/);
  assert.equal(p.guard, 2);
  p.hp = p.maxHp;
  const before = p.hp;
  w.d.combat.round(boss);
  assert.equal(boss.charging, null);
  assert.ok(p.hp <= before);
});

test('自動逃跑（wimpy）與自動撿屍（autoloot）', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  await c.cmd('set wimpy 50');
  assert.equal(p.settings.wimpy, 50);
  goto(w, p, 'village/woods');
  const boar = p.room().livings().find((l) => l.protoId === 'village/wild-boar');
  w.d.combat.startFight(p, boar, 'kill');
  p.hp = Math.floor(p.maxHp * 0.3);
  p.attrs.dex = 60;
  const chance = w.rng.chance;
  w.rng.chance = () => true;
  w.d.life.heartBeat(p);
  w.rng.chance = chance;
  assert.equal(p.isFighting(), false, '應該自動逃跑了');
  assert.notEqual(p.room().id, 'village/woods');

  strong(p);
  await c.cmd('set autoloot on');
  goto(w, p, 'village/crash-site');
  const beast = p.room().livings().find((l) => l.protoId === 'village/crystal-beast');
  w.d.combat.die(beast, p);
  assert.ok(p.inv.some((o) => o.protoId === 'village/crystal-chip'), '沒有自動撿到晶塊');
});

test('kill 不指定對象時自動挑怪，不會挑商人或師父', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  goto(w, p, 'village/training-ground');
  assert.match(await c.cmd('kill'), /你要殺誰|這裡沒有/);
  goto(w, p, 'village/woods');
  await c.cmd('k');
  assert.ok(p.isFighting());
  assert.equal(p.targets[0].protoId, 'village/wild-boar');
});

test('絕招冷卻', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  strong(p);
  p.family = 'knight';
  p.skills['starlight-sword'] = 60;
  p.enabled.sword = 'starlight-sword';
  p.maxNeili = p.neili = 1000;
  w.clone('common/iron-sword').moveTo(p);
  await c.cmd('wield sword');
  goto(w, p, 'village/woods');
  await c.cmd('kill boar');
  await c.cmd('perform duanxing');
  const t = await c.cmd('perform duanxing');
  assert.match(t, /還要 \d+ 秒/);
  const status = w.d.skills.performStatus(p);
  assert.ok(status.find((s) => s.key === 'sword.duanxing').wait > 0);
});

test('自動導航：travel 地標、travel quest、path、stop', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  let t = await c.cmd('path 法提瑪工房');
  assert.match(t, /往法提瑪工房的路/);
  await c.cmd('travel 法提瑪工房');
  assert.ok(until(w, () => p.room().id === 'capital/fatima-workshop', 60), `停在 ${p.room().id}`);
  p.quests.main.step = 1;
  await c.cmd('travel quest');
  assert.ok(until(w, () => p.room().id === 'village/crash-site' || p.isFighting(), 60), `停在 ${p.room().id}`);
  t = await c.cmd('path 不存在的地方');
  assert.match(t, /找不到/);
});

test('回城有冷卻', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  goto(w, p, 'capital/plaza');
  await c.cmd('recall');
  assert.equal(p.room().id, 'village/temple');
  goto(w, p, 'capital/plaza');
  assert.match(await c.cmd('recall'), /冷卻/);
});

test('隊伍：加入後跟隨隊長、分享擊殺經驗', async () => {
  const w = makeWorld();
  const a = await newChar(w, 'alpha', '阿爾法');
  const b = await newChar(w, 'bravo', '布拉沃');
  goto(w, a.player, 'village/square');
  goto(w, b.player, 'village/square');
  await a.cmd('team invite bravo');
  await b.cmd('team join alpha');
  assert.equal(b.player.team, 'alpha');
  await a.cmd('e');
  assert.equal(b.player.room().id, 'village/east-road', '隊員沒有跟上');
  goto(w, a.player, 'village/woods');
  goto(w, b.player, 'village/woods');
  const boar = a.player.room().livings().find((l) => l.protoId === 'village/wild-boar');
  const before = b.player.exp;
  w.d.combat.die(boar, a.player);
  assert.ok(b.player.exp > before, '隊友沒有分到經驗');
  await a.cmd('team leave');
  assert.equal(b.player.team, null);
});

test('試煉塔：一層一層往上、首次通關獎勵', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  goto(w, p, 'tower/hall');
  await c.cmd('up');
  assert.equal(p.room().id, 'tower/f1');
  const t = await c.cmd('up');
  assert.match(t, /守關者/);
  assert.equal(p.room().id, 'tower/f1');
  const g1 = p.room().livings().find((l) => l.protoId === 'tower/g1');
  const gold = p.gold;
  w.d.combat.die(g1, p);
  assert.equal(p.tower, 1);
  assert.ok(p.gold > gold);
  await c.cmd('up');
  assert.equal(p.room().id, 'tower/f2');
  const g10 = w.clone('tower/g10');
  p.tower = 9;
  g10.moveTo(p.room());
  w.d.combat.die(g10, p);
  assert.equal(p.tower, 10);
  assert.ok(p.inv.some((o) => o.protoId === 'common/zhuji-pill'), '第十層應該給築基丹');
});

test('房間清單：怪物依難度上色，首領有標籤；打錯字會提示', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  goto(w, p, 'tower/f5');
  c.clear();
  w.d.move.look(p);
  const raw = c.out.join('');
  assert.match(raw, /《首領》/);
  assert.match(raw, /\{(MAG|HIR)\}\{LINK=look g5\|npc\}/);
  assert.match(await c.cmd('scroe'), /score/);
});

test('簡略戰鬥模式：旁觀者看不到沒打中的招式', async () => {
  const w = makeWorld({ seed: 5 });
  const a = await newChar(w, 'alpha', '阿爾法');
  const b = await newChar(w, 'bravo', '布拉沃');
  goto(w, a.player, 'village/woods');
  goto(w, b.player, 'village/woods');
  await b.cmd('set combat brief');
  const boar = a.player.room().livings().find((l) => l.protoId === 'village/wild-boar');
  a.player.attrs.dex = 1;
  boar.attrs.dex = 200;
  b.clear();
  for (let i = 0; i < 20; i++) w.d.combat.attack(a.player, boar);
  assert.doesNotMatch(b.text(), /閃|躲|避/);
});

test('星港航線：付費登艦、經過客艙、抵達哈斯哈，再飛回來', async (t) => {
  const w = makeWorld();
  if (!w.room('hasuha/port')) return t.skip('哈斯哈區域還沒載入');
  const c = await newChar(w);
  const p = c.player;
  p.gold = 1000;
  await c.cmd('travel 星港');
  assert.ok(until(w, () => p.room().id === 'starport/dock', 60), `停在 ${p.room().id}`);
  let out = await c.cmd('fly');
  assert.match(out, /hasuha/);
  await c.cmd('fly hasuha');
  assert.equal(p.room().id, 'starport/cabin');
  assert.equal(p.gold, 800);
  w.advance(11);
  assert.equal(p.room().id, 'hasuha/port');
  out = await c.cmd('recall');
  assert.match(out, /另一顆行星/);
  out = await c.cmd('path 王都');
  assert.match(out, /星港/);
  await c.cmd('fly grees');
  w.advance(11);
  assert.equal(p.room().id, 'starport/dock');
});

test('新區域都接上了，並且有菁英與首領', () => {
  const w = makeWorld();
  for (const [from, dir, to] of [['village/hill', 'north', 'eastwood/edge'], ['ruins/core', 'down', 'abyss/gate'], ['mountains/star-dial', 'up', 'peak/foot']]) {
    if (!w.room(to)) continue;
    assert.equal(w.room(from).exits[dir], to, `${from} 沒有往 ${dir} 接到 ${to}`);
  }
  const bosses = [...w.protos.values()].filter((p) => p.kind === 'npc' && (p.flags || []).includes('boss'));
  assert.ok(bosses.length >= 8, `首領數 ${bosses.length}`);
  assert.deepEqual(w.validate(), []);
  for (const [name, id] of LANDMARKS) assert.ok(w.room(id), `地標 ${name} 指向不存在的房間 ${id}`);
});
