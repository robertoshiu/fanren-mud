// 背包分類、批量賣出、全部丟棄與復原。
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEM_CATS, itemCat } from '../core/content/item-cats.js';
import { makeWorld, newChar, goto } from './helpers.js';

const PURE = { pureLingjie: true, seed: 7 };
const proto = (w, name) => [...w.protos.values()].find((p) => p.kind === 'item' && p.name === name).id;
const give = (w, p, name, n = 1) => { for (let i = 0; i < n; i++) w.clone(proto(w, name)).moveTo(p); };
const count = (p, name) => p.inv.filter((o) => o.name === name).length;

test('每種物品都有分類，常見物品分得對', () => {
  const w = makeWorld(PURE);
  const keys = new Set(ITEM_CATS.map(([k]) => k));
  for (const p of w.protos.values()) if (p.kind === 'item') assert.ok(keys.has(itemCat(w, { protoId: p.id })), p.name);
  const want = { 鐵刀: 'weapon', 道袍: 'armor', 掌天瓶: 'treasure', 風雷翅: 'treasure', 築基丹: 'pill', 靈米餅: 'pill', 獸皮: 'mat', 低階妖血: 'mat', 青元劍訣殘頁: 'book', '七玄門信物・玄鐵令牌': 'token', 廣寒令: 'token', 機關木傀核心: 'pet' };
  for (const [name, cat] of Object.entries(want)) assert.equal(itemCat(w, { protoId: proto(w, name) }), cat, name);
});

async function trader(id) {
  const w = makeWorld(PURE);
  const c = await newChar(w, id, '背包測試', '20 20 20 20', '1');
  const p = c.player;
  // 坊市收購掌櫃什麼都收
  const room = [...w.rooms.values()].find((r) => r.livings().some((l) => l.has?.('pawn')));
  goto(w, p, room.id);
  return { w, c, p };
}

test('批量賣出：依數量賣、價格與單件相同、不碰鎖定與裝備中的東西，復原後完全還原', async () => {
  const { w, c, p } = await trader('bagsell');
  give(w, p, '獸皮', 5); give(w, p, '鐵刀', 2); give(w, p, '上等獸皮', 2);
  p.inv.find((o) => o.name === '上等獸皮').locked = true;
  const inv = w.d.ui.inv(p).items;
  const row = (name, locked = false) => inv.find((i) => i.name === name && i.locked === locked);
  assert.equal(row('獸皮').price, 16);
  assert.equal(row('上等獸皮', true).count, 1, '鎖定的與沒鎖定的分開列');
  const [gold, size] = [p.gold, p.inv.length];
  const out = await c.cmd(`sellmany ${row('獸皮').key} 3, ${row('鐵刀').key} 2, ${row('上等獸皮').key} 9`);
  assert.match(out, /共 6 件，得到 200 靈石/); // 16×3 + 36×2 + 80
  assert.deepEqual([count(p, '獸皮'), count(p, '鐵刀'), count(p, '上等獸皮')], [2, 0, 1]);
  assert.equal(p.gold, gold + 200);
  await c.cmd('undo');
  assert.equal(p.gold, gold);
  assert.equal(p.inv.length, size);
  assert.match(await c.cmd('undo'), /沒有可以復原/);
});

test('批量賣出：重複列同一件、亂填數量都不會多賣或多得', async () => {
  const { w, c, p } = await trader('bagdup');
  give(w, p, '獸皮', 2);
  const gold = p.gold;
  const key = w.d.ui.inv(p).items.find((i) => i.name === '獸皮').key;
  await c.cmd(`sellmany ${key} 99, ${key} 99, ${key} -5, 不存在的東西 3`);
  assert.equal(count(p, '獸皮'), 0);
  assert.equal(p.gold, gold + 32);
  p.gold = 0;
  assert.match(await c.cmd('undo'), /身上不夠/);
  assert.equal(count(p, '獸皮'), 0);
});

test('全部丟棄：保留裝備、鎖定、法寶、信物；可只丟一類；離開後不能復原', async () => {
  const { w, c, p } = await trader('bagdrop');
  give(w, p, '獸皮', 3); give(w, p, '掌天瓶'); give(w, p, '廣寒令'); give(w, p, '鐵刀', 2); give(w, p, '回氣丹');
  p.inv.find((o) => o.name === '鐵刀').locked = true;
  const worn = p.inv.filter((o) => o.equipped).length;
  const bottles = count(p, '掌天瓶');
  await c.cmd('drop all 材料');
  assert.deepEqual([count(p, '獸皮'), count(p, '鐵刀'), count(p, '回氣丹')], [0, 2, 1]);
  await c.cmd('undo');
  assert.equal(count(p, '獸皮'), 3);
  await c.cmd('drop all');
  assert.deepEqual([count(p, '獸皮'), count(p, '回氣丹'), count(p, '鐵刀'), count(p, '廣寒令'), count(p, '掌天瓶')], [0, 0, 1, 1, bottles]);
  assert.equal(p.inv.filter((o) => o.equipped).length, worn);
  const here = p.room();
  goto(w, p, [...w.rooms.values()].find((r) => r !== here).id);
  assert.match(await c.cmd('undo'), /回到原本的地方/);
  goto(w, p, here.id);
  // 地上被人撿走一件，只收回還在的，不會憑空變出來
  here.inv.find((o) => o.name === '獸皮').moveTo(null);
  assert.match(await c.cmd('undo'), /撿回了 \d+ 件東西，其餘已經不在了/);
  assert.equal(count(p, '獸皮'), 2);
  assert.match(await c.cmd('drop all 亂填'), /沒有「亂填」這個分類/);
  // 明確指定法寶這一類才會丟
  await c.cmd('drop all 法寶');
  assert.equal(count(p, '掌天瓶'), 0);
});
