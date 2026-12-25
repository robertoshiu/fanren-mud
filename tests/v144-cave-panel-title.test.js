// v144：洞府分頁所需的資料與指令、洞內靈氣規則、稱號敕封。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeWorld, newChar, goto } from './helpers.js';
import { TITLE_LORE, TITLE_THEMES, titleLore } from '../core/content/title-lore.js';
import { SECT_CONTRIB_TITLES } from '../core/content/sect-titles.js';

const PURE = { pureLingjie: true, seed: 144 };

async function owner(w, level = 700) {
  const c = await newChar(w, 'panelone', '韓立', '20 20 20 20', '1');
  c.conn.panels = true;
  const p = c.player;
  w.d.leveling.setLevel(p, level);
  p.gold = 1e6;
  p.hp = p.maxHp;
  return { c, p };
}
const wild = (w, p) => [...w.rooms.values()].find((r) => r.zone.startsWith('w-renjie-') && !(p.cave?.list || []).some((c) => c.anchorRoomId === r.id) && w.d.cave.canEstablishHere(p, r).ok);

test('v144 洞府面板：開闢前的條件、費用與最近靈地；路過的散修不擋選址', async () => {
  const w = makeWorld(PURE);
  const { c, p } = await owner(w);
  goto(w, p, [...w.rooms.values()].find((r) => r.has('safe') && r.zone.startsWith('w-renjie')).id);
  const s = w.d.cave.snapshot(p);
  assert.equal(s.canOpenHere, false);
  assert.ok(s.siteReason && s.openPlan.cost === 3000 && s.gold === 1e6);
  assert.ok(s.nearSite, '給得出最近靈地');
  const room = w.room(s.nearSite.id);
  assert.equal(w.d.cave.canEstablishHere(p, room).ok, true);
  const sim = [...w.livings].find((l) => l.sim && l.env);
  sim.moveTo(room);
  assert.equal(w.d.cave.canEstablishHere(p, room).ok, true, '路過的模擬修士不是常駐人物');
  goto(w, p, room.id);
  assert.ok(w.d.service.quickContext(p, room).add.some((a) => a.tab === 'cave' && !a.cmd), '快捷鈕只開分頁，不直接花靈石');
  c.data.length = 0;
  await c.cmd('ui cave');
  assert.equal(c.data.find((d) => d.type === 'cave').obj.canOpenHere, true);
});

test('v144 洞府指令：直達房間、出洞、只顯示一次房間；平面座標與出口方向一致', async () => {
  const w = makeWorld(PURE);
  const { c, p } = await owner(w);
  const anchor = wild(w, p);
  goto(w, p, anchor.id);
  await c.cmd('cave open 青元');
  const out = await c.cmd('cave return 閉關');
  assert.equal(p.room().caveKey, 'hall');
  assert.equal(out.split('聚靈閉關室 - ').length - 1, 1, '房間敘述只出現一次');
  assert.doesNotMatch(out, /靈氣微弱/);
  assert.equal(w.d.fanren.canUseSystems(p), true, '洞府內可用法寶與傀儡');
  await c.cmd('cave go vault');
  assert.equal(p.room().caveKey, 'vault');
  assert.match(await c.cmd('cave go 沒有這間'), /洞府內沒有/);
  await c.cmd('cave leave');
  assert.equal(p.room().id, anchor.id);
  assert.match(await c.cmd('cave leave'), /不在自己的洞府/);
  w.d.cave.resolveCave(p).tier = 3;
  w.d.cave.buildPlayerCaveRooms(p);
  const pos = new Map(w.d.cave.snapshot(p).rooms.map((r) => [r.key, r]));
  assert.equal(pos.size, 10);
  const D = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] };
  for (const d of w.d.cave.roomDefs(3)) for (const [dir, to] of Object.entries(d.exits)) {
    assert.deepEqual([pos.get(to).x - pos.get(d.key).x, pos.get(to).y - pos.get(d.key).y], D[dir], `${d.key} ${dir} ${to}`);
  }
  assert.equal(w.d.view.scene(p).biome, 'mountain');
  await c.cmd('cave return');
  assert.deepEqual([w.d.view.scene(p).biome, w.d.view.scene(p).qi], ['cave', 'thin'], '圖形版的洞府場景是洞窟');
  // 專屬洞府裡同樣沿用所在位面的靈氣
  const canon = [...w.caveRooms.values()].find((r) => r.canonInner && r.anchorZone.startsWith('w-xianjie'));
  goto(w, p, canon.id);
  assert.equal(w.d.fanren.auraOf(p), 'xian_qi');
});

test('v144 洞府面板：遷洞條件、護衛歸位時間、情報只在要求時送', async () => {
  const w = makeWorld(PURE);
  const { c, p } = await owner(w);
  goto(w, p, wild(w, p).id);
  await c.cmd('cave open');
  let s = w.d.cave.snapshot(p);
  assert.equal(s.relocate.ok, false);
  goto(w, p, wild(w, p).id);
  s = w.d.cave.snapshot(p);
  assert.equal(s.relocate.ok, true);
  assert.equal(s.relocate.cost, 2000);
  const gold = p.gold;
  await c.cmd('cave relocate');
  assert.equal(gold - p.gold, s.relocate.cost, '面板標示的費用就是實際費用');
  // 上次開機留下的重生時間不會讓護衛一直缺席
  const curCave = w.d.cave.resolveCave(p);
  curCave.guards[0].respawnAt = 999999;
  w.d.cave.onLogin(p);
  assert.ok(curCave.guards[0].respawnAt <= w.pulses + 2400);
  c.data.length = 0;
  await c.cmd('look');
  assert.ok(!c.data.some((d) => d.type === 'caveintel' || d.type === 'titles'));
  await c.cmd('ui caveintel');
  const intel = c.data.find((d) => d.type === 'caveintel').obj;
  assert.equal(intel.caves.length, 49);
  assert.equal(intel.ruins.length, 9);
  assert.ok(intel.caves.every((x) => w.room(x.entranceId) && x.owner));
});

test('v144 稱號：三界師門稱號都有獨一無二的題詞與意象，客戶端都畫得出來', () => {
  const titles = [...new Set(Object.values(SECT_CONTRIB_TITLES))];
  for (const t of titles) assert.ok(TITLE_LORE[t], `缺少題詞：${t}`);
  const lores = Object.values(TITLE_LORE).map(([, l]) => l);
  assert.equal(new Set(lores).size, lores.length, '題詞不重複');
  for (const [t, [theme, lore]] of Object.entries(TITLE_LORE)) {
    assert.ok(TITLE_THEMES.includes(theme), t);
    assert.match(lore, /^[^，。]{7}，[^，。]{7}。$/, t);
  }
  assert.equal(titleLore('無名小派薪火傳人').theme, 'flame');
  assert.ok(titleLore('某某').lore);
  const js = fs.readFileSync(new URL('../web/title-rite.js', import.meta.url), 'utf8');
  for (const theme of TITLE_THEMES) assert.match(js, new RegExp(`^    ${theme}: \\['`, 'm'), `客戶端缺少意象 ${theme}`);
});

test('v144 稱號：兌換師門稱號會佩戴、敕封一次並送出演出資料；重複不再播', async () => {
  const w = makeWorld(PURE);
  const { c, p } = await owner(w);
  c.data.length = 0;
  c.clear();
  assert.equal(w.d.title.grant(p, '七玄墨脈劍客', { source: '七玄門・師門專屬稱號' }), true);
  assert.match(c.text(), /敕\s*封[\s\S]*七 玄 墨 脈 劍 客[\s\S]*少年仗劍出七玄/);
  const sent = c.data.filter((d) => d.type === 'title');
  assert.equal(sent.length, 1);
  assert.deepEqual([sent[0].obj.theme, sent[0].obj.worn], ['sword', true]);
  assert.equal(p.title, '七玄墨脈劍客');
  assert.equal(w.d.title.grant(p, '七玄墨脈劍客'), false);
  assert.equal(c.data.filter((d) => d.type === 'title').length, 1);
  await c.cmd('ui titles');
  assert.equal(c.data.filter((d) => d.type === 'titles').pop().obj.titles[0].worn, true);
});

test('v144 洞府分頁按鈕送出的指令都存在，cave 子指令都認得', async () => {
  const w = makeWorld(PURE);
  const { c } = await owner(w);
  const js = fs.readFileSync(new URL('../web/cave-panel.js', import.meta.url), 'utf8');
  const cmds = [...js.matchAll(/[`'](cave|travel|dazuo|breakthrough|ui)(?: ([a-z]+)|(?=[`']))/g)].map((m) => [m[1], m[2]]);
  for (const [name] of cmds) assert.ok(w.cmds.has(name), name);
  const subs = new Set(cmds.filter(([n, s]) => n === 'cave' && s).map(([, s]) => s));
  assert.ok(subs.size >= 11, [...subs].join());
  for (const sub of subs) assert.doesNotMatch(await c.cmd(`cave ${sub}`), /未知的 cave 子指令/, sub);
});

test('v144 圖形資料：人形角色帶慣用兵器類別，妖獸不帶', async () => {
  const w = makeWorld(PURE);
  const { p } = await owner(w);
  const CATS = ['sword', 'blade', 'whip', 'staff', 'unarmed', 'spells'];
  const seen = new Set();
  for (const l of w.livings) {
    if (!l.env || l === p) continue;
    const a = w.d.view.actor(l, p);
    if (a.shape === 'human') { assert.ok(CATS.includes(a.arm), `${a.name} ${a.arm}`); seen.add(a.arm); } else assert.equal(a.arm, undefined);
  }
  assert.ok(seen.size >= 4, [...seen].join());
});
