import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';

const strip = (t) => t.replace(/\{[A-Z]+\}/g, '');

test('特殊功夫的閃避、招架敘述一定看得出是哪一門（沒有招式名的補上功夫名）', () => {
  const w = makeWorld();
  const S = w.d.skills;
  const bare = { weapon: () => null };
  for (const [id, d] of Object.entries(S.defs)) {
    for (const m of d.dodgeMsgs || []) assert.match(S.named(m, id), /「[^」]+」/, `${d.name}：${m}`);
    for (const m of d.parryMsgs || []) assert.match(S.named(m, id), /「[^」]+」/, `${d.name}：${m}`);
  }
  assert.equal(S.named('$n一步跨出，地面彷彿縮短了。', 'shrink-earth'), '$n施展「縮地成寸」，一步跨出，地面彷彿縮短了。');
  assert.equal(S.named('$n的身影一晃。', 'void-step'), '$n施展「虛空步」，$n的身影一晃。');
  assert.equal(S.named('$n踏出「迴旋步」。', 'knight-step'), '$n踏出「迴旋步」。', '已經有招式名的不動');
  assert.match(S.parryMsg(bare, 'knight-lance'), /施展「騎士槍術」/);
});

test('同時激發騎士步法與縮地成寸：兩門的名字都會出現在閃避敘述裡，等級高的較常出現', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  p.exp = 500000;
  Object.assign(p.skills, { dodge: 120, parry: 80, unarmed: 80, force: 80, 'knight-step': 60, 'shrink-earth': 110 });
  await c.cmd('enable dodge knight-step');
  await c.cmd('enable dodge shrink-earth');
  goto(w, p, 'village/woods');
  for (const o of p.room().livings()) if (o !== p) w.removeLiving(o);
  const foe = w.clone('village/wild-boar');
  foe.moveTo(p.room());
  const seen = { knight: 0, shrink: 0 };
  const tell = p.tell.bind(p);
  p.tell = (s) => {
    if (/迴旋步|騎士步法/.test(s)) seen.knight++;
    if (/縮地成寸/.test(s)) seen.shrink++;
    return tell(s);
  };
  for (let i = 0; i < 600; i++) {
    p.hp = p.maxHp;
    w.d.combat.attack(foe, p);
  }
  assert.ok(seen.knight > 0 && seen.shrink > 0, JSON.stringify(seen));
  assert.ok(seen.shrink > seen.knight, `等級高的縮地成寸較常出現 ${JSON.stringify(seen)}`);
});

test('龍青天的《驚蟄拳譜》教的是皇極驚天拳（拳腳、招架、兩招絕招）', async () => {
  const w = makeWorld();
  const S = w.d.skills;
  assert.equal(w.protos.get('w-dream/side-jingzhe-fist-manual').book.skill, 'huangji-fist');
  const d = S.def('huangji-fist');
  assert.deepEqual(d.cats, ['unarmed', 'parry']);
  assert.ok(Object.values(d.performs).every((pf) => pf.minLevel <= 66), '拳譜讀得到的等級內就能練成絕招');
  const c = await newChar(w);
  const p = c.player;
  p.exp = 500000;
  Object.assign(p.skills, { unarmed: 80, literate: 20 });
  w.clone('w-dream/side-jingzhe-fist-manual').moveTo(p);
  p.jing = p.maxJing;
  await c.cmd('study 驚蟄拳譜 5');
  assert.ok((p.skills['huangji-fist'] || 0) > 0, '學會皇極驚天拳');
  p.skills['huangji-fist'] = 55;
  await c.cmd('enable unarmed huangji-fist');
  const out = strip(await c.cmd('perform'));
  assert.match(out, /驚蟄一擊/);
  assert.match(out, /皇極毀十方/);
});

test('同時激發星光劍法與御劍術：出招時兩門都會出現，敘述看得出是哪一門', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  p.exp = 500000;
  Object.assign(p.skills, { sword: 120, dodge: 80, parry: 80, force: 80, 'starlight-sword': 70, 'flying-sword': 110 });
  const sw = w.clone('common/iron-sword');
  sw.moveTo(p);
  await c.cmd('wield sword');
  await c.cmd('enable sword starlight-sword');
  await c.cmd('enable sword flying-sword');
  const S = w.d.skills;
  // 所有玩家學得到的特殊功夫，出招敘述都有招式名或功夫名
  for (const [id, d] of Object.entries(S.defs)) {
    if (!(d.family || d.school)) continue;
    for (const m of d.actions || []) assert.match(S.named(m, id, '$N'), /「[^」]+」/, `${d.name}：${m}`);
  }
  const star = /流星初現|雙星交會|恆星墜落|星河倒懸/;
  const fly = /御劍飛仙|青虹貫日|一劍化三清/;
  const seen = { star: 0, fly: 0 };
  for (let i = 0; i < 200; i++) {
    const t = S.attackAction(p, 'sword');
    if (star.test(t)) seen.star++;
    if (fly.test(t)) seen.fly++;
  }
  assert.ok(seen.star > 50 && seen.fly > 50, JSON.stringify(seen));
  // 野獸的招式不會被硬加功夫名
  const boar = w.clone('village/wild-boar');
  assert.doesNotMatch(S.attackAction(boar, 'unarmed'), /施展「/);
});
