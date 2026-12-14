import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';

const strip = (t) => t.replace(/\{[A-Z]+\}/g, '');

test('絕招：perform 列出還沒練成的與差在哪裡，練到等級當場提示怎麼施展', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  assert.match(strip(await c.cmd('perform')), /先拜師/);
  p.family = 'knight';
  p.exp = 500000;
  p.skills['starlight-sword'] = 29;
  p.skills.sword = 60;
  assert.match(strip(await c.cmd('perform')), /斷星斬.*先 enable sword starlight-sword/);
  await c.cmd('enable sword starlight-sword');
  assert.match(strip(await c.cmd('perform')), /斷星斬.*要 30 級（目前 29）/);
  assert.match(strip(await c.cmd('perform sword.duanxing')), /不到 30 級/);
  c.text();
  w.d.skills.improve(p, 'starlight-sword', w.d.skills.need(29));
  assert.equal(p.skills['starlight-sword'], 30);
  assert.match(strip(c.text()), /領悟了絕招「斷星斬」！戰鬥中輸入 perform sword\.duanxing/);
  assert.match(strip(await c.cmd('perform')), /可以施展的絕招：[\s\S]*斷星斬/);
  const ui = w.d.ui.skills(p);
  assert.ok(ui.performs.some((x) => x.name === '斷星斬'));
  assert.ok(ui.lockedPerforms.some((x) => x.name === '流光連擊' && /50 級/.test(x.need)));
});

test('強化：成功時顯示前後數值與下一級預覽，look 看得到強化加成', async () => {
  const w = makeWorld({ seed: 2 });
  const c = await newChar(w);
  const p = c.player;
  const at = (id) => [...w.rooms.values()].find((r) => r.livings().some((l) => l.protoId === id)).id;
  goto(w, p, at('capital/smith'));
  p.gold = 99999;
  const sw = w.clone('common/iron-sword');
  sw.moveTo(p);
  assert.match(strip(await c.cmd(`look @${sw.uid}`)), /強化到 \+1：傷害 \d+ → \d+（強化加成 \+0% → \+6%）/);
  const t = strip(await c.cmd(`enhance @${sw.uid}`));
  assert.match(t, /強化成功：\+1 鐵劍　傷害 \d+ → \d+/);
  assert.match(t, /下一級 \+2/);
  assert.match(strip(await c.cmd(`look @${sw.uid}`)), /強化 \+1：傷害 \+6%/);
  goto(w, p, at('capital/armorer'));
  const ar = w.clone('common/leather-armor');
  ar.moveTo(p);
  assert.match(strip(await c.cmd(`enhance @${ar.uid}`)), /護甲 \d+ → \d+（強化 \+1 合計護甲 \+1）/);
});
