// v152：每個師門都有進階輕功與招架；護體／身法功夫改列招架、輕功。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar } from './helpers.js';
import { strip } from '../core/text.js';

const PURE = { pureLingjie: true, seed: 152 };

function sectArts(w) {
  const out = new Map();
  for (const n of w.protos.values()) {
    if (n.kind !== 'npc' || !n.master?.teaches || !n.master.family) continue;
    const set = out.get(n.master.family) || out.set(n.master.family, new Set()).get(n.master.family);
    for (const k of Object.keys(n.master.teaches)) if (w.d.skills.def(k)?.type === 'special') set.add(k);
  }
  return out;
}

test('v152 每個師門都教得到進階輕功與進階招架，師父基本功足夠', () => {
  const w = makeWorld(PURE);
  const arts = sectArts(w);
  assert.equal(arts.size, 111);
  const lack = [];
  for (const [family, set] of arts) {
    for (const cat of ['dodge', 'parry']) if (![...set].some((k) => w.d.skills.def(k).cats[0] === cat)) lack.push(`${family}:${cat}`);
  }
  assert.deepEqual(lack, []);
  for (const n of w.protos.values()) {
    for (const [k, lv] of Object.entries(n.master?.teaches || {})) {
      const d = w.d.skills.def(k);
      if (d?.type === 'special') assert.ok((n.master.teaches[d.cats[0]] || 0) >= lv, `${n.id} ${k} 基本${d.cats[0]}不足`);
    }
  }
});

test('v152 護體功夫改列招架，原類別與攻擊絕招照舊可用', () => {
  const w = makeWorld(PURE);
  const S = w.d.skills;
  for (const [id, old] of [['rj-xiangjia-gong', 'unarmed'], ['rj-jingbing-dun', 'spells'], ['jingang-bumie-ti', 'unarmed'], ['jingyuan-dun', 'spells']]) {
    const d = S.def(id);
    assert.equal(d.cats[0], 'parry', id);
    assert.ok(d.cats.includes(old), `${id} 仍可當 ${old} 使用`);
    const pf = S.performsOf({ isPlayer: true, skills: { [id]: 100 }, enabled: {} });
    assert.ok(pf.every((x) => x.cat === old), `${id} 絕招類別不變`);
  }
  assert.equal(S.def('tianhu-huanyue-wu').cats[0], 'dodge');
});

test('v152 拜師後可學本派身法護體，激發、施展增益、到期消退', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'shenfatest', '身法');
  const p = c.player;
  const S = w.d.skills;
  const master = [...w.livings].find((l) => l.master?.family === 'rj-huangfeng' && l.env && l.master.teaches['rj-huangfeng-huti']);
  w.d.move.teleport(p, master.env);
  p.level = 800;
  w.d.leveling.syncExpToLevel(p, 800);
  p.pot = 1e6;
  p.families = { 'rj-huangfeng': { contrib: 100000, rank: 5 } };
  p.family = 'rj-huangfeng';
  for (const cat of ['dodge', 'parry']) p.skills[cat] = 300;
  for (const id of ['rj-huangfeng-shenfa', 'rj-huangfeng-huti']) assert.match(strip(await c.cmd(`learn ${master.name} ${id} 30`)), /你/, id);
  assert.ok(p.skills['rj-huangfeng-shenfa'] > 0 && p.skills['rj-huangfeng-huti'] > 0, '學得會');
  await c.cmd('enable dodge rj-huangfeng-shenfa');
  await c.cmd('enable parry rj-huangfeng-huti');
  assert.equal(p.enabled.dodge, 'rj-huangfeng-shenfa');
  assert.equal(p.enabled.parry, 'rj-huangfeng-huti');

  p.skills['rj-huangfeng-huti'] = 200;
  p.neili = p.maxNeili = 5000;
  const before = S.eff(p, 'parry');
  const out = strip(await c.cmd('perform parry.rj-huangfeng-huti-pf'));
  assert.match(out, /招架有效等級提升 40/);
  assert.equal(S.eff(p, 'parry'), before + 40);
  for (let i = 0; i < 9; i++) w.d.life.heartBeat(p);
  assert.equal(S.eff(p, 'parry'), before, '八回合後消退');
});
