// 存檔格式：打包不得改動會寫進存檔的代號；v141 以前單檔版的存檔要能完整還原。
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeWorld, newChar } from './helpers.js';
import { sanitizePureArtifact } from '../tools/bundle.mjs';
import { SAVE_SCHEMA, migrateSave } from '../core/save-schema.js';
import { Player } from '../core/entity.js';

const PURE = { pureLingjie: true, seed: 5 };
const keysOf = (o, out = new Set()) => {
  if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (!Array.isArray(o)) out.add(k); keysOf(v, out); }
  return out;
};

test('打包用字整理不改動任何房間、物品、NPC、功法、存檔欄位代號', async () => {
  const w = makeWorld(PURE);
  const ids = [...w.rooms.keys(), ...w.protos.keys(), ...Object.keys(w.d.skills.defs)];
  for (const [i, origin] of ['1', '2', '3', '4'].entries()) {
    const c = await newChar(w, `schema${'abcd'[i]}`, '存檔測試', '20 20 20 20', origin);
    ids.push(...keysOf(c.player.toJSON()));
  }
  ids.push(...keysOf(w.state));
  assert.deepEqual(ids.filter((id) => sanitizePureArtifact(id) !== id), []);
});

test('v141 以前單檔版存檔：欄位、功法、物品代號全部還原，再次存檔維持正式名稱', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'oldsave', '舊檔測試', '20 20 20 20', '1');
  const now = c.player.toJSON();
  assert.equal(now.v, SAVE_SCHEMA);
  const old = JSON.parse(JSON.stringify(now)
    .replaceAll('"fatima"', '"legacyCompanion"').replaceAll('"mhOwned"', '"舊靈械Owned"').replaceAll('"mhLoan"', '"舊靈械Loan"')
    .replaceAll('"mhTune"', '"舊靈械Tune"').replaceAll('"nation"', '"legacyClan"').replaceAll('"shikigami', '"legacySpirit').replaceAll('"wuxia"', '"legacyMartial"'));
  assert.ok(old.quests.legacyMartial, '樣本需含押鏢進度');
  old.quests.legacyMartial.escortDone = 3;
  old.v = 1;
  old.skills['rj-legacySixArt-gong'] = 88;
  old.skills['xj-舊靈械royal-quan'] = 7;
  old.enabled = { force: 'rj-legacySixArt-gong' };
  old.inventory.push({ p: 'renjie/legacyMoonArt-gong-yujian' });
  const frozen = JSON.stringify(old);
  const p = Player.fromJSON(w, old);
  assert.equal(JSON.stringify(old), frozen, '遷移不修改原始資料');
  assert.equal(p.skills['rj-liuji-zhenmo-gong'], 88);
  assert.equal(p.skills['xj-mhroyal-quan'], 7);
  assert.equal(p.enabled.force, 'rj-liuji-zhenmo-gong');
  assert.ok(p.inv.some((it) => it.protoId === 'renjie/sunv-lunhui-gong-yujian'), '物品不可遺失');
  const again = p.toJSON();
  assert.doesNotMatch(JSON.stringify(again), /legacy(?!Passive|Marks)|舊靈械/);
  assert.equal(p.quests.wuxia.escortDone, 3, '押鏢進度不可遺失');
  assert.deepEqual(Object.keys(again).sort(), Object.keys(now).sort());
});

test('存檔版本比程式新時拒絕載入，不會被舊程式覆寫', () => {
  assert.throws(() => migrateSave({ v: SAVE_SCHEMA + 1, name: '韓立' }), (e) => e.code === 'SAVE_NEWER');
  const cur = { v: SAVE_SCHEMA, name: '韓立' };
  assert.equal(migrateSave(cur), cur);
});

test('world.saveFields：擴充模組欄位隨角色存讀，未宣告的世界不受影響', async () => {
  const w = makeWorld(PURE);
  w.saveFields = ['cave'];
  const c = await newChar(w, 'extfield', '洞府測試', '20 20 20 20', '1');
  assert.equal('cave' in c.player.toJSON(), false, '沒有值就不寫');
  c.player.cave = { tier: 2 };
  assert.deepEqual(Player.fromJSON(w, JSON.parse(JSON.stringify(c.player.toJSON()))).cave, { tier: 2 });
});

test('真實的 v141 單檔版存檔可載入，且不留下被改名的欄位', () => {
  const raw = JSON.parse(readFileSync(new URL('./fixtures/v141-dist-save.json', import.meta.url), 'utf8'));
  assert.ok(Object.keys(raw).some((k) => k.startsWith('舊靈械')), '樣本需為改名過的存檔');
  const p = Player.fromJSON(makeWorld(PURE), raw);
  assert.equal(p.name, raw.name);
  assert.equal(p.inv.length, raw.inventory.length);
  assert.doesNotMatch(JSON.stringify(p.toJSON()), /"legacy(?!Passive|Marks)|舊靈械/);
});
