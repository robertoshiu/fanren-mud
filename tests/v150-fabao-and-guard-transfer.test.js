// v150：拿得到的法寶都能祭入輪盤；隨行中的傀儡與化身可直接派去守洞。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar } from './helpers.js';
import { strip } from '../core/text.js';

const PURE = { pureLingjie: true, seed: 150 };

test('v150 法寶輪盤：八靈尺等拿得到的法寶都能祭入', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'fabaotest', '法寶');
  const p = c.player;
  p.level = 2000;
  for (const id of ['renjie/baling-chi', 'renjie/yuanci-shenshan', 'renjie/qianlan-bingyan', 'w-lingjie-canon/shanhe-zhu']) w.clone(id).moveTo(p);
  for (const name of ['八靈尺', '元磁神山', '乾藍冰焰', '山河珠']) assert.match(strip(await c.cmd(`fabao equip ${name}`)), /祭入法寶輪盤/, name);
  assert.deepEqual(w.d.fanren.ensure(p).fabao.wheel, ['八靈尺', '元磁神山', '乾藍冰焰', '山河珠']);
  assert.match(strip(await c.cmd('fabao equip 滅仙珠')), /尚未持有.*where 滅仙珠/s);
  assert.match(strip(await c.cmd('fabao equip 不存在')), /你目前可祭出：.*八靈尺/);
  assert.ok(w.d.ui.fabao(p).choices.slice(0, 4).every((x) => x.owned));
});

test('v150 輪盤清單涵蓋每一件靈寶原型', async () => {
  const w = makeWorld(PURE);
  const F = w.d.fanren;
  const c = await newChar(w, 'fabaoaudit', '清點');
  const p = c.player;
  const skip = new Set(['qingzhu-fengyun-sword']); // 本命劍走本命槽
  const missing = [];
  for (const [id, proto] of w.protos) {
    if (!id.startsWith('w-lingjie-treasure/') || skip.has(id.split('/')[1])) continue;
    p.inv.length = 0;
    w.clone(id).moveTo(p);
    if (!F.wheelChoices(p).some((e) => F.hasTreasureItem(p, e))) missing.push(proto.name);
  }
  assert.deepEqual(missing, []);
});

test('v150 守洞：隨行中的傀儡與掌門化身直接派駐，可派超過三個且不重複', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'guardmove', '洞主');
  const p = c.player;
  p.level = 500;
  p.gold = 1e6;
  const D = w.d.cave;
  w.d.move.teleport(p, [...w.rooms.values()].find((r) => r.zone.startsWith('w-renjie-') && D.canEstablishHere(p, r).ok));
  await c.cmd('cave open 甲洞');
  const master = 'w-renjie-yueguo/rj-qingxu-master';
  const name = w.protos.get(master).name;
  w.d.fanren.ensure(p).avatars = { [master]: { protoId: master, name, hp: 5000, maxHp: 5000, equip: {} } };
  await c.cmd('deploy 2 天煞魔屍');
  await c.cmd(`avatar deploy 3 ${name}`);

  const choices = D.guardChoices(p);
  assert.equal(choices.avatars[0]?.slot, 3, '隨行中的化身仍列出');
  assert.equal(choices.units.length, 5);

  for (const unit of ['天煞魔屍', '天都屍', '五子同心魔', '大衍古傀', '銀罡傀儡']) assert.match(strip(await c.cmd(`cave guard puppet ${unit}`)), /派駐/, unit);
  assert.match(strip(await c.cmd(`cave guard avatar ${name}`)), /第 3 槽收回.*派駐/);
  assert.deepEqual(p.fanren.slots.filter(Boolean), [], '派駐後不再隨行');
  assert.equal(D.ensureData(p).list[0].guards.length, 7);
  assert.equal([...w.livings].filter((l) => l.protoId === master && l.env).length, 0, '本尊不在原駐地重生');
  assert.match(strip(await c.cmd(`cave guard avatar ${name}`)), /不可重複派駐/);
});
