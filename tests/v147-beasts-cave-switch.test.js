// v147：三界妖獸每個生成點固定複數隻（重生後亦同）；身在洞府內也能切換管理其他洞府。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar } from './helpers.js';
import { strip } from '../core/text.js';

const PURE = { pureLingjie: true, seed: 147 };

test('v147 妖獸保底：開機與重生後每個生成點都是複數隻', () => {
  const w = makeWorld(PURE);
  const short = () => {
    const count = new Map();
    for (const l of w.livings) if (l.env && l.home) count.set(`${l.protoId}|${l.home}`, (count.get(`${l.protoId}|${l.home}`) || 0) + 1);
    const out = [];
    for (const room of w.rooms.values()) {
      for (const s of room.spawns || []) {
        const need = w.beastFloor(s.id);
        const n = count.get(`${s.id}|${room.id}`) || 0;
        if (need && n < need) out.push(`${s.id}@${room.id} ${n}/${need}`);
      }
    }
    return out;
  };
  // 任務／事件常打的幾種：小怪 3、主動攻擊或首領 2
  assert.equal(w.beastFloor('w-lingjie-mortal/young-spirit-rat'), 3);
  assert.equal(w.beastFloor('w-lingjie-mortal/medicine-valley-python'), 2);
  assert.equal(w.beastFloor('w-lingjie-mortal/spirit-boar'), 2);
  assert.equal(w.beastFloor('w-lingjie-tianyuan/han-zhixian'), 0, '嚮導不是妖獸目標');
  assert.deepEqual(short(), [], '開機');

  for (const l of [...w.livings]) if (l.home && w.beastFloor(l.protoId)) w.removeLiving(l);
  for (const z of w.zones.values()) w.resetZone(z);
  assert.deepEqual(short(), [], '全部擊殺後重生');
});

test('v147 洞府切換：身在甲洞也能切到乙洞管理、歸洞與出洞', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'caveswitch', '洞測');
  const p = c.player;
  p.level = 1500;
  p.gold = 1e6;
  const D = w.d.cave;
  const sites = [...w.rooms.values()].filter((r) => r.zone.startsWith('w-renjie-') && D.canEstablishHere(p, r).ok);
  for (const [i, name] of ['青洞二號', '青洞'].entries()) {
    w.d.move.teleport(p, sites[i]);
    await c.cmd(`cave open ${name}`);
  }
  const [a, b] = D.ensureData(p).list;

  // 名稱完全相符優先於部分相符
  await c.cmd('cave select 青洞');
  assert.equal(D.resolveCave(p).id, b.id);

  await c.cmd(`cave return ${a.id} gate`);
  assert.equal(p.room().caveId, a.id);
  await c.cmd(`cave select ${b.id}`);
  let s = D.snapshot(p);
  assert.equal(s.name, '青洞');
  assert.deepEqual([s.inCave, s.inAnyCave, s.standingName, s.hereKey], [false, true, '青洞二號', null]);
  assert.deepEqual(s.caves.map((x) => [x.active, x.here]), [[false, true], [true, false]]);
  assert.match(strip(await c.cmd('cave list')), /當前選中：青洞（/);
  // 管理指令作用在選中的那一座
  await c.cmd('cave fortify ward');
  assert.deepEqual([a.wardLevel, b.wardLevel], [1, 2]);
  // 出洞仍回到腳下這座的入口
  await c.cmd('cave leave');
  assert.equal(p.room().id, a.anchorRoomId);

  // 走進甲洞會自動選中甲洞
  await c.cmd(a.attachDir);
  assert.equal(p.room().caveId, a.id);
  assert.equal(D.resolveCave(p).id, a.id);

  // 在甲洞內切到乙洞後歸洞：直接換到乙洞
  await c.cmd(`cave select ${b.id}`);
  await c.cmd('cave return');
  assert.equal(p.room().caveId, b.id);
});
