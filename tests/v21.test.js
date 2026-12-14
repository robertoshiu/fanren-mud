import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';

const strip = (t) => t.replace(/\{[A-Z]+\}/g, '');

test('每個世界在自己的等級範圍內，每 5 級都有不主動攻擊的一般怪物可以練功', () => {
  const w = makeWorld();
  const S = w.d.service;
  const groups = new Map();
  for (const r of w.rooms.values()) {
    const z = w.zones.get(r.zone);
    const key = z.world ? z.id : 'home';
    const g = groups.get(key) || { range: z.world?.levels || '1–115', bands: new Set() };
    for (const s of r.spawns || []) {
      const p = w.protos.get(s.id);
      if (!S.trainable(p) || r.has('city')) continue;
      const f = p.flags || [];
      if (f.includes('aggressive') || f.includes('elite')) continue;
      g.bands.add(Math.floor((p.level - 1) / 5));
    }
    groups.set(key, g);
  }
  for (const [key, g] of groups) {
    const [lo, hi] = g.range.split('–').map(Number);
    for (let b = Math.floor((lo - 1) / 5); b <= Math.floor((hi - 1) / 5); b++) {
      assert.ok(g.bands.has(b), `${key} 缺 ${b * 5 + 1}–${b * 5 + 5} 級的練功怪`);
    }
  }
});

test('hunt：列出附近適合等級的對手、標出主動攻擊與數量，最後告訴你適合的異界與怎麼去', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  for (const k of ['unarmed', 'dodge', 'parry', 'force']) p.skills[k] = 75;
  goto(w, p, 'capital/plaza');
  const power = w.d.skills.power(p);
  const t = strip(await c.cmd('hunt'));
  assert.match(t, new RegExp(`你的等級 ${power}`));
  assert.match(t, /Lv\d+/);
  assert.doesNotMatch(t, /老農夫/, '平民不算練功對象');
  assert.match(t, /portal/);
  assert.match(t, /travel 萬界星門/);
  const best = w.d.service.nearestHunt(p);
  assert.ok(best, 'travel 練功 有目的地');
  assert.equal(w.d.nav.resolve(p, '練功'), best);
  assert.match(strip(await c.cmd('guide')), /練功：/);
});

test('新手區多生一隻只加不主動攻擊的怪，成群的主動怪不再變多', () => {
  const w = makeWorld();
  assert.equal(w.extraSpawn('wilds/bandit-scout', w.zones.get('wilds')) || 0, 0);
  const scouts = w.room('wilds/outpost').livings().filter((l) => l.protoId === 'wilds/bandit-scout').length;
  const max = w.room('wilds/outpost').spawns.find((s) => s.id === 'wilds/bandit-scout')?.max ?? scouts;
  assert.ok(scouts <= max, '盜賊斥候不超過原本數量');
});

test('持兵器時拳腳也能趁隙出手', async () => {
  const w = makeWorld({ seed: 7 });
  const c = await newChar(w);
  const p = c.player;
  p.exp = 500000;
  for (const k of ['sword', 'dodge', 'parry', 'force', 'unarmed']) p.skills[k] = 80;
  const sw = w.clone('common/iron-sword');
  sw.moveTo(p);
  await c.cmd(`wield @${sw.uid}`);
  goto(w, p, 'village/woods');
  for (const o of p.room().livings()) if (o !== p) w.removeLiving(o);
  const dummy = w.clone('mountains/grey-wolf');
  dummy.moveTo(p.room());
  c.text();
  w.d.combat.startFight(p, dummy, 'kill');
  for (let i = 0; i < 40; i++) {
    dummy.hp = 99999;
    p.hp = Math.max(p.hp, 100);
    w.advance(2);
  }
  assert.match(strip(c.text()), /掃腿踢向|虛晃一招|一肘撞向/);
});
