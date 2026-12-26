// v147：三界一般妖獸每個生成點固定複數隻、首領妖獸全世界一隻（重生後亦同）；身在洞府內也能切換管理其他洞府。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar } from './helpers.js';
import { strip } from '../core/text.js';

const PURE = { pureLingjie: true, seed: 147 };

test('v147 妖獸數量：一般妖獸複數、頂級妖獸單獨一隻（開機與重生後皆同）', () => {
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
  // 一般妖獸：不主動攻擊 3、主動攻擊 2
  assert.equal(w.beastFloor('w-lingjie-mortal/young-spirit-rat'), 3);
  assert.equal(w.beastFloor('w-lingjie-mortal/spirit-boar'), 2);
  const apex = [
    'w-renjie-waixinghai/jinjiaowang', 'w-renjie-waixinghai/huojiaowang', 'w-lingjie-wilds/leipeng',
    'w-lingjie-mortal/medicine-valley-python', 'w-lingjie-tianyuan/ice-phoenix-echo', 'w-lingjie-leiming/guanghan-gold-puppet',
  ];
  const apexCounts = () => apex.map((id) => [...w.livings].filter((l) => l.protoId === id && l.env).length);
  for (const id of apex) assert.ok(w.isApexBeast(id), id);
  assert.deepEqual(apexCounts(), apex.map(() => 1), '開機：頂級妖獸各一隻');
  const extraApex = () => [...w.protos.keys()].filter((id) => w.isApexBeast(id) && [...w.livings].filter((l) => l.protoId === id && l.env).length > 1);
  assert.deepEqual(extraApex(), [], '全世界沒有任何首領妖獸出現第二隻');
  // 撤走分身的房間改放一般妖獸，不留空房
  for (const key of ['w-lingjie-guanghan/guanghan-puppet-hall', 'w-lingjie-guanghan/guanghan-moon-pool', 'w-lingjie-mojie/mojie-xueguang-sea', 'w-lingjie-tianling/tianling-ancestral-tower']) {
    assert.ok(w.room(key).livings().some((l) => w.beastFloor(l.protoId)), key);
  }
  assert.equal(w.beastFloor('w-lingjie-tianyuan/han-zhixian'), 0, '嚮導不是妖獸目標');
  // 懸賞要打兩隻的靈礦石傀、五行試煉靈是一般妖獸
  for (const id of ['w-lingjie-mortal/lingkuang-shikui', 'w-lingjie-lingzu/five-elements-trial-spirit']) {
    assert.equal(w.isApexBeast(id), false, id);
    assert.equal(w.beastFloor(id), 3, id);
  }
  assert.deepEqual(short(), [], '開機');

  for (const l of [...w.livings]) if (l.home && (w.beastFloor(l.protoId) || w.isApexBeast(l.protoId))) w.removeLiving(l);
  for (const z of w.zones.values()) w.resetZone(z);
  assert.deepEqual(short(), [], '全部擊殺後重生');
  for (const z of w.zones.values()) w.resetZone(z);
  assert.deepEqual(apexCounts(), apex.map(() => 1), '重生：頂級妖獸仍各一隻');
  assert.deepEqual(extraApex(), []);
  for (const id of apex) assert.equal([...w.livings].find((l) => l.protoId === id && l.env).env.id, w.d.nav.spawnRoomOf(id), `${id} 在任務導航指向的巢穴`);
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

test('v147 劇情人物獨一無二：世界上只有一位，師門任務只要求討伐一次（含舊存檔）', async () => {
  const w = makeWorld(PURE);
  const wan = 'w-renjie-waixinghai/wan-tianming';
  assert.ok(w.isSingular(wan));
  const many = [...w.protos.keys()].filter((id) => w.isSingular(id) && [...w.livings].filter((l) => l.protoId === id && l.env).length > 1);
  assert.deepEqual(many, []);
  for (const [id, room] of [['w-lingjie-wilds/yinyue', 'w-lingjie-wilds/bahuang-tianlang-steppe'], ['w-lingjie-fengyuan-clans/jinyue', 'w-lingjie-feiling/jinyue-pavilion']]) {
    assert.deepEqual([...w.livings].filter((l) => l.protoId === id && l.env).map((l) => l.env.id), [room]);
    assert.equal(w.d.nav.spawnRoomOf(id), room);
  }
  const c = await newChar(w, 'singular', '獨一');
  const p = c.player;
  w.d.quest.setSectQuest(p, { target: wan, name: '萬天明', count: 3, n: 2, family: 'rj-test' });
  const s = w.d.quest.sectQuestOf(p, 'rj-test');
  assert.deepEqual([s.count, s.n], [1, 1]);
});
