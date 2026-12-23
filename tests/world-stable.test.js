// 世界地圖在開機後固定：建立角色不得改變出口、傳送陣與生成表，所有步行出口都要有回程。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar } from './helpers.js';

const OPP = { east: 'west', west: 'east', north: 'south', south: 'north', up: 'down', down: 'up', enter: 'out', out: 'enter', northeast: 'southwest', southwest: 'northeast', northwest: 'southeast', southeast: 'northwest' };
const snap = (w) => [...w.rooms.values()].map((r) => JSON.stringify([r.id, r.exits, (r.portals || []).map((p) => p.to), (r.spawns || []).map((s) => [s.id, s.max])]));
const oneWay = (w) => [...w.rooms.values()].flatMap((r) => Object.entries(r.exits).filter(([d, to]) => w.room(to)?.exits[OPP[d]] !== r.id).map(([d, to]) => `${r.id} ${d} ${to}`));

test('四種出身建立角色後，地圖與開機時完全相同，且沒有單向出口', async () => {
  const w = makeWorld({ pureLingjie: true, seed: 3 });
  const before = snap(w);
  assert.deepEqual(oneWay(w), []);
  for (const o of ['1', '2', '3', '4']) await newChar(w, `stable${'abcd'[o - 1]}`, '地圖測試', '20 20 20 20', o);
  assert.deepEqual(snap(w).filter((x, i) => x !== before[i]), []);
  assert.deepEqual(oneWay(w), []);
});
