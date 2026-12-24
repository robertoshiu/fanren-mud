// 新手氣血保底：20 級以內升級，氣血上限不會比升級前少；追上後失效，不影響後期。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar } from './helpers.js';
import { Player } from '../core/entity.js';

const start = async (id) => {
  const w = makeWorld({ pureLingjie: true, seed: 3 });
  const c = await newChar(w, id, '氣血測試', '20 20 20 20', '1');
  return { w, p: c.player, L: w.d.leveling };
};

test('一路升到 20 級，氣血上限只增不減；正常成長追上後保底消失', async () => {
  const { p, L } = await start('hpup');
  const seen = [p.maxHp];
  for (let l = 2; l <= 20; l++) { L.setLevel(p, l); seen.push(p.maxHp); }
  assert.equal(seen[0], 200);
  assert.equal(seen[1], 200);
  for (let i = 1; i < seen.length; i++) assert.ok(seen[i] >= seen[i - 1], `L${i + 1}：${seen[i - 1]} → ${seen[i]}`);
  assert.equal(p.hpFloor, 0);
  assert.equal(p.maxHp, Math.round(p.hpBody()));
});

test('體修一度跟上又落後，也不會倒退', async () => {
  const { p, L } = await start('hpbody');
  let last = p.maxHp;
  for (let l = 2; l <= 12; l++) {
    if (l === 5) { p.fanren.body.tiLevel = 4; assert.ok(p.maxHp > last, '練體本身會提高上限'); last = p.maxHp; }
    L.setLevel(p, l);
    assert.ok(p.maxHp >= last, `L${l}：${last} → ${p.maxHp}`);
    last = p.maxHp;
  }
});

test('修為累積升級也適用，畫面上的氣血不超過上限；存檔載入後不變', async () => {
  const { w, p, L } = await start('hpgain');
  p.fullHeal();
  L.gainCultivation(p, 100, { quiet: true });
  assert.equal(p.level, 2);
  assert.equal(p.maxHp, 200);
  assert.ok(p.hp <= p.maxHp);
  const q = Player.fromJSON(w, JSON.parse(JSON.stringify(p.toJSON())));
  assert.equal(q.maxHp, 200);
});

test('裝備加成不列入保底；降級與後期升級不受影響', async () => {
  const { w, p, L } = await start('hpgear');
  const bonus = w.d.items.bonus;
  w.d.items.bonus = (who, k) => (who === p && k === 'hp' ? 500 : bonus.call(w.d.items, who, k));
  L.setLevel(p, 2);
  assert.ok(p.maxHp >= 700);
  w.d.items.bonus = bonus;
  assert.equal(p.maxHp, 200, '脫下裝備就沒有那 500');
  L.setLevel(p, 1);
  assert.equal(p.hpFloor, 0);
  L.setLevel(p, 300);
  p.fanren.body.tiLevel = 300;
  assert.ok(p.maxHp > 0);
  p.fanren.body.tiLevel = 1;
  L.setLevel(p, 301);
  assert.equal(p.hpFloor, 0);
  assert.equal(p.maxHp, Math.round(p.hpBody()));
});
