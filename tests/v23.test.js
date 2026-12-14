import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';

const strip = (t) => t.replace(/\{[A-Z]+\}/g, '');

test('各世界都有武器、防具、秘笈三條裝備支線，每一步都提示去哪裡找誰，走完保證拿到裝備', async () => {
  const w = makeWorld();
  const S = w.d.story;
  const side = [...S.lines.values()].filter((l) => /-side-/.test(l.id));
  const byZone = new Map();
  for (const l of side) byZone.set(l.zone, (byZone.get(l.zone) || 0) + 1);
  for (const z of ['w-eastern', 'w-dream', 'w-jianghu', 'w-fengyun', 'w-lost', 'w-kok', 'w-xiuzhen', 'w-pili', 'capital']) {
    assert.equal(byZone.get(z), 3, `${z} 有三條裝備支線`);
  }
  for (const line of side) {
    const c = await newChar(w, `t${Math.random().toString(36).slice(2, 9)}`.replace(/[0-9]/g, 'x'));
    const p = c.player;
    S.ensure(p);
    const cmd = async (room, text) => { if (p.session) p.session.cmdTimes = []; goto(w, p, room); return strip(await c.cmd(text)); };
    const first = (topic) => topic.split('|')[0];
    await cmd(w.d.nav.spawnRoomOf(line.giver), `ask @${p.room() && w.room(w.d.nav.spawnRoomOf(line.giver)).livings().find((l) => l.protoId === line.giver).uid} about ${first(line.topic)}`);
    assert.ok(p.quests.lines[line.id], `${line.id} 開始`);
    for (const step of line.steps) {
      assert.ok(S.stepHint(step), `${line.id}「${step.title}」有位置提示`);
      const g = step.goal;
      if (g.type === 'ask') {
        const room = w.d.nav.spawnRoomOf(g.npc);
        const npc = w.room(room).livings().find((l) => l.protoId === g.npc);
        await cmd(room, `ask @${npc.uid} about ${first(g.topic)}`);
      } else if (g.type === 'kill') {
        const npc = w.clone(g.target);
        npc.moveTo(p.room());
        w.d.combat.die(npc, p);
      }
    }
    assert.ok(p.quests.linesDone.includes(line.id), `${line.id} 走完`);
    const reward = line.steps.flatMap((s) => s.reward.items || []).find((id) => w.d.service.gearKind(w.protos.get(id)));
    assert.ok(reward && p.inv.some((o) => o.protoId === reward), `${line.id} 拿到 ${reward}`);
    w.removeLiving?.(p);
  }
});

test('情報看得到支線獎勵', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  goto(w, p, 'w-jianghu/town-gate');
  assert.match(strip(await c.cmd('intel')), /完成劇情「[^」]+」第 2 步/);
});
