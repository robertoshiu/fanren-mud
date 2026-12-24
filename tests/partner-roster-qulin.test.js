// 曲鱗是太歲府的男性首領，不在道侶名冊；既有存檔載入時移除並退回裝備。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar } from './helpers.js';
import { Player } from '../core/entity.js';
import { PARTNER_WOMEN, PARTNER_WOMAN_BY_ID } from '../core/daemons/partner.js';

test('曲鱗：世界裡只有太歲府一位、男性，名冊沒有這個人', () => {
  const w = makeWorld({ pureLingjie: true, seed: 5 });
  const all = [...w.protos.values()].filter((p) => p.kind === 'npc' && p.name === '曲鱗');
  assert.deepEqual(all.map((p) => [p.id, p.gender]), [['w-xianjie-taisui/qulin', 'male']]);
  assert.equal(PARTNER_WOMAN_BY_ID['xj-qulin'], undefined);
  assert.equal(PARTNER_WOMEN.some((x) => x.name.includes('曲鱗')), false);
});

test('已收錄曲鱗的存檔：載入後移除、裝備退回背包、其他道侶不受影響，重複載入不重複退回', async () => {
  const w = makeWorld({ pureLingjie: true, seed: 6 });
  const c = await newChar(w, 'qulinsave', '名冊測試', '20 20 20 20', '4');
  const p = c.player;
  const s = w.d.partner.ensure(p);
  const item = w.clone([...w.protos.values()].find((x) => x.kind === 'item' && x.armor?.slot).id);
  s.roster['xj-yunni'] = { name: '雲霓', level: 2860, equip: {} };
  s.roster['xj-qulin'] = { name: '曲鱗', level: 3120, equip: { [item.armor.slot]: item.toJSON() } };
  s.active = ['xj-qulin', 'xj-yunni'];
  const count = (x) => x.inv.filter((i) => i.protoId === item.protoId).length;
  const q = Player.fromJSON(w, JSON.parse(JSON.stringify(p.toJSON())));
  const before = count(q);
  const t = w.d.partner.ensure(q);
  assert.deepEqual(Object.keys(t.roster).filter((k) => /qulin|yunni/.test(k)), ['xj-yunni']);
  assert.equal(t.active.includes('xj-qulin'), false);
  assert.ok(t.active.includes('xj-yunni'));
  assert.equal(count(q), before + 1);
  w.d.partner.ensure(q);
  assert.equal(count(q), before + 1);
});
