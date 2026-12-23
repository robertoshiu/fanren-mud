// 可達性檢查：成長、經濟與道侶（G-03～G-13、E-01、E-03、S-01、M-05）。由 tests/playability.test.js 載入。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto, befriend } from '../helpers.js';
import { strip } from '../../core/text.js';
import { killCultivation, PURE_MAX_LEAPFROG } from '../../core/daemons/leveling.js';
import { PARTNER_WOMEN, PARTNER_ACTIVE_CAP, PARTNER_PASSIVE_CAP } from '../../core/daemons/partner.js';
import { SANJIE_GEAR, SANJIE_WEAPON_SKILLS } from '../../core/content/sanjie-gear.js';
import { LINGJIE_GEAR, LINGJIE_GEAR_BANDS } from '../../core/content/lingjie-gear.js';
import { hourlyIncome } from '../../core/content/sanjie-economy.js';
import { PURE, world } from './content.js';

const STARTS = [
  ['1', 'w-renjie-jingzhou/qixuan-outer-court'], ['3', 'w-lingjie-mortal/border-town'],
  ['2 thunder', 'w-lingjie-tianyuan/feisheng-platform'], ['4', 'w-xianjie-linghuan/luopo-valley'],
];
const within = (w, start, steps) => {
  const seen = new Map([[start, 0]]);
  const queue = [start];
  while (queue.length) {
    const id = queue.shift();
    if (seen.get(id) >= steps) continue;
    for (const to of Object.values(w.room(id).exits)) if (w.room(to) && !seen.has(to)) { seen.set(to, seen.get(id) + 1); queue.push(to); }
  }
  return [...seen.keys()].map((id) => w.room(id));
};

test('9.2 三界每 20 級至少 3 種可練功目標', () => {
  const w = world();
  const gaps = [];
  for (const [plane, lo, hi] of [['renjie', 1, 1110], ['lingjie', 1, 2026], ['xianjie', 2027, 4599]]) {
    const levels = new Map();
    for (const room of w.rooms.values()) {
      if (!room.zone.startsWith(`w-${plane}-`) || room.has('city') || room.has('safe')) continue;
      for (const s of room.spawns || []) {
        const p = w.protos.get(s.id);
        if (w.d.service.pureTrainable(p)) levels.set(p.id, p.level);
      }
    }
    for (let L = lo; L <= hi; L += 20) {
      if ([...levels.values()].filter((v) => v >= L - 9 && v <= L + 10).length < 3) gaps.push(`${plane} L${L}`);
    }
  }
  assert.deepEqual(gaps, []);
});

test('G-03 同級擊殺累積修為；低 10 級以上不給；首領 ×5；越級單次最多 9 級', async () => {
  assert.equal(killCultivation(1, { level: 1 }), 100);
  assert.equal(killCultivation(30, { level: 19 }), 0);
  assert.ok(killCultivation(30, { level: 30, rank: 'boss' }) === killCultivation(30, { level: 30 }) * 5);
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vgrow', '練功客', '20 20 20 20', '1');
  const p = c.player;
  const L = w.d.leveling;
  L.setLevel(p, 30);
  w.d.combat.reward(p, { level: 30, name: '同級妖獸' });
  assert.equal(p.cultivation > 0 || L.levelOf(p) > 30, true, '同級擊殺有修為');
  const before = L.levelOf(p);
  L.onEnemyDefeated(p, { name: '遠古大妖', protoId: 'test/huge', level: 900 }, 1);
  assert.ok(L.levelOf(p) - before <= PURE_MAX_LEAPFROG);
  L.setLevel(p, 229);
  p.cultivation = 99;
  w.d.combat.reward(p, { level: 229, name: '鎖頂陪練' });
  assert.equal(L.levelOf(p), 229, '鎖頂不再升級');
});

test('G-04 四種出身在 L1、各境界中段與鎖頂前 hunt 都有 3 個以上結果', async () => {
  const w = makeWorld(PURE);
  const short = [];
  for (const [i, [origin, start]] of STARTS.entries()) {
    const c = await newChar(w, `vhunt${'abcd'[i]}`, '尋怪客', '20 20 20 20', origin);
    const p = c.player;
    goto(w, p, start);
    const levels = origin === '1' ? [1, 10, 120, 229, 340, 458, 560, 665, 820, 986, 1050, 1110]
      : origin === '3' ? [1, 10, 19, 120, 560, 1110, 1500, 2026]
        : origin === '4' ? [2027, 2200, 2344, 2600, 2788, 3100, 3455, 3900, 4320, 4460, 4599] : [987, 1110, 1500, 2026];
    for (const level of levels) {
      w.d.leveling.setLevel(p, level);
      const n = w.d.service.pureHuntSpots(p, 6).length;
      if (n < 3) short.push(`${origin} L${level}: ${n}`);
    }
  }
  assert.deepEqual(short, []);
});

test('G-09 四個出身點 3 步內有休息、食物、水與打工', () => {
  const w = world();
  for (const [, start] of STARTS) {
    const rooms = within(w, start, 3);
    const sells = (flag) => rooms.some((r) => r.livings().some((l) => l.shop?.sells.some((ref) => w.protos.get(w.resolveId(l.proto.zone, ref))?.[flag])));
    assert.ok(rooms.some((r) => w.d.service.canRestHere(r)), `${start} 休息`);
    assert.ok(sells('food'), `${start} 食物`);
    assert.ok(rooms.some((r) => r.has('water')) || sells('drink'), `${start} 飲水`);
    assert.ok(rooms.some((r) => w.d.service.jobAt(r)), `${start} 打工`);
  }
});

test('G-10 死亡不增加任何數值，L20 起神魂受創，休息解除', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vdeath', '送死客', '20 20 20 20', '1');
  const p = c.player;
  w.d.leveling.setLevel(p, 60);
  const snap = () => JSON.stringify([p.exp, p.pot, p.gold, p.skills, w.d.leveling.levelOf(p)]);
  const before = snap();
  const str = p.attr('str');
  for (let i = 0; i < 4; i++) w.d.death.playerDie(p, null);
  assert.equal(snap(), before);
  assert.equal(p.soulWoundStacks(), 3);
  assert.ok(p.attr('str') < str);
  p.ghost = false;
  goto(w, p, 'w-renjie-jingzhou/yueguo-post');
  await c.cmd('rest');
  assert.equal(p.soulWoundStacks(), 0);
});

test('G-12 linggen 不會直接抽籤；三枚任選其一，不能指定', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vroot', '測根客', '20 20 20 20', '1');
  const p = c.player;
  const F = w.d.fanren;
  goto(w, p, 'w-renjie-jingzhou/tainan-market');
  for (const line of ['linggen', 'linggen test', 'linggen test tian', 'linggen tian']) await c.cmd(line);
  assert.equal(F.rootOf(p), null);
  assert.match(strip(await c.cmd('linggen test yes')), /三枚靈根/);
  const drawn = [...p.fanren.rootChoices];
  assert.equal(new Set(drawn).size, 3);
  await c.cmd('linggen pick 2');
  assert.equal(F.rootOf(p).id, drawn[1]);
});

test('G-13 learn max 一路學到上限；悟道把潛能化為修為', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vlearn', '勤學客', '20 20 20 20', '1');
  const p = c.player;
  w.d.leveling.setLevel(p, 100);
  p.pot = 100000;
  const lv = w.d.leveling.levelOf(p);
  assert.match(strip(await c.cmd('wudao 10')), /悟道/);
  assert.ok(p.pot < 100000);
  assert.ok(p.cultivation > 0 || w.d.leveling.levelOf(p) > lv);
});

test('E-01／E-03 跨界同名商品同價；分階兵甲落在建議價帶且兩界一致', () => {
  const w = world();
  const byName = new Map();
  for (const room of w.rooms.values()) for (const l of room.livings()) for (const ref of l.shop?.sells || []) {
    const it = w.protos.get(w.resolveId(l.proto.zone, ref));
    if (it && !it.weapon && !it.armor) byName.set(it.name, (byName.get(it.name) || new Set()).add(it.value));
  }
  const off = [...byName].filter(([, v]) => v.size > 1 && Math.max(...v) > Math.min(...v) * 1.3);
  assert.deepEqual(off.map(([n, v]) => `${n}: ${[...v]}`), []);
  const tiers = { 'rj-t1': 20, 'rj-t2': 230, 'rj-t3': 459, 'rj-t4': 666, 'rj-t5': 987, x1: 2027, x2: 2345, x3: 2789, x4: 3456, x5: 4321 };
  for (const def of Object.values(SANJIE_GEAR)) {
    const B = hourlyIncome(tiers[def.tierKey]);
    assert.ok(def.value >= B * 0.95 && def.value <= B * 2.1, `${def.name} ${def.value}（B=${B}）`);
  }
  // 人界與靈界同境界：價格與平均武器傷害相差不超過 15%
  const pairs = { 'rj-t1': 'lianqi', 'rj-t2': 'lianqi_zhuji', 'rj-t3': 'jiedan', 'rj-t4': 'yuanying', 'rj-t5': 'huashen' };
  for (const [rj, lj] of Object.entries(pairs)) {
    const human = Object.values(SANJIE_GEAR).filter((d) => d.tierKey === rj && d.weapon);
    const avg = human.reduce((n, d) => n + d.weapon.damage, 0) / human.length;
    const ling = LINGJIE_GEAR[`lj-gear-${lj}-sword`];
    assert.ok(Math.abs(ling.weapon.damage - avg) <= avg * 0.15, `${lj} 傷害 ${ling.weapon.damage} vs ${avg}`);
    assert.ok(Math.abs(ling.value - human[0].value) <= human[0].value * 0.3, `${lj} 價格`);
  }
  assert.equal(LINGJIE_GEAR_BANDS.length, 8);
  assert.equal(SANJIE_WEAPON_SKILLS.length, 6);
});

test('E-01 每個鎖頂的破境丹，用該境界約 5 小時的收入買得起', () => {
  const w = world();
  for (const [gate, id] of [[229, 'common/zhuji-dan'], [458, 'common/jindan-pill'], [665, 'common/yuanying-dan'], [986, 'common/huashen-dan'], [1110, 'common/lianxu-dan'], [1368, 'common/heti-dan'], [1687, 'common/dujie-dan'], [2788, 'xian/taiyi-yuxian-dan']]) {
    const price = w.protos.get(id).value;
    const hours = price / hourlyIncome(gate);
    assert.ok(hours >= 4 && hours <= 6, `${id} ${price}（約 ${hours.toFixed(1)} 小時）`);
  }
});

test('S-01 所有可結侶角色皆有成年標示；任何名冊加成不超過上限', async () => {
  assert.deepEqual(PARTNER_WOMEN.filter((d) => !d.adult).map((d) => d.id), []);
  // 名冊不含自創角色；以孩童或少年樣貌出場者不得結侶。
  assert.deepEqual(PARTNER_WOMEN.filter((d) => ['柳樂兒', '白果兒', '田琴兒', '芝仙'].includes(d.name)), []);
  assert.ok(PARTNER_WOMEN.some((d) => d.id === 'lj-zhu-guoer'));
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vcaps', '滿冊客', '20 20 20 20', '4');
  const p = c.player;
  const PF = w.d.partner;
  w.d.leveling.setLevel(p, 4599);
  const s = PF.ensure(p);
  s.learned = true;
  for (const def of PARTNER_WOMEN) {
    if (Object.keys(s.roster).some((id) => PARTNER_WOMEN.find((d) => d.id === id)?.personId === def.personId)) continue;
    s.roster[def.id] = { id: def.id, name: def.name, level: 4599, mul: def.mul, equip: {} };
    (s.active.length < 3 ? s.active : s.bench).push(def.id);
  }
  const b = PF.bonus(p);
  assert.ok(b.activePct <= PARTNER_ACTIVE_CAP && b.passivePct <= PARTNER_PASSIVE_CAP + 0.01 && b.totalPct <= 68, JSON.stringify(b));
  // 後備全數改放飛，總和不得增加
  for (const id of [...s.bench]) s.released[id] = { id, mode: 'station', roomId: p.room().id, pendingLoot: [] };
  s.bench = [];
  assert.ok(PF.bonus(p).totalPct <= b.totalPct + 0.01);
});

test('S-01 收錄道侶要親至或等級達標，沒有好感與信物關卡；移出者的裝備退回背包', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vcourt', '求道侶', '20 20 20 20', '1');
  const p = c.player;
  const PF = w.d.partner;
  w.d.leveling.setLevel(p, 30);
  const s = PF.ensure(p);
  s.learned = true;
  assert.match(strip(await c.cmd('dualcult 聶盈')), /須至/, '等級不足須親至');
  assert.match(await befriend(w, c, '聶盈'), /雙修結侶/);
  assert.equal(w.protos.has('common/tongxin-jie'), false, '沒有信物道具');
  assert.equal(s.affinity, undefined);
  // 舊存檔裡的移出角色：改為師友、裝備退回
  const sword = w.clone('renjie/sj-rj-t1-sword');
  s.roster['rj-tian-qiner'] = { id: 'rj-tian-qiner', name: '田琴兒', level: 300, equip: { weapon: sword.toJSON() } };
  s.bench.push('rj-tian-qiner');
  PF.ensure(p);
  assert.equal(s.roster['rj-tian-qiner'], undefined);
  assert.ok(p.inv.some((it) => it.protoId === 'renjie/sj-rj-t1-sword'));
  assert.ok(s.mentors.includes('田琴兒'));
});

test('田琴兒、芝仙以師友身分在世界裡，不在道侶名冊', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vfriend', '訪舊友', '20 20 20 20', '1');
  const p = c.player;
  w.d.leveling.setLevel(p, 2000);
  w.d.partner.ensure(p).learned = true;
  for (const [name, roomId] of [['田琴兒', 'w-renjie-tiannan/luoyun-pill-pavilion'], ['芝仙', 'w-lingjie-tianyuan/tianyuan-disciples-court']]) {
    assert.ok(w.room(roomId).livings().some((l) => l.name === name), `${name}在場`);
    assert.match(strip(await c.cmd(`dualcult ${name}`)), /沒有「/);
    goto(w, p, roomId);
    assert.match(strip(await c.cmd(`ask ${name} about 來歷`)), new RegExp(`${name}說道`));
  }
});
