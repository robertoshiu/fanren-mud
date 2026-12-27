// 可達性檢查：操作體驗與新手流程（U-02／U-03／U-07／U-13／S-08／S-09／§7）。由 tests/playability.test.js 載入。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from '../helpers.js';
import { strip } from '../../core/text.js';
import { FAMILIES } from '../../core/realms.js';
import { XIANJIE_EARLY_MAINLINE } from '../../core/content/xianjie-stories.js';
import { PURE } from './content.js';

const ORIGINS = [['1', '人界'], ['3', '靈界'], ['2 wind', '靈界'], ['4', '仙界']];
const planeOfId = (id) => String(id || '').match(/^w-(renjie|lingjie|xianjie)-/)?.[1] || null;

test('U-13／U-03 四種出身：開局不超過 15 行、只給一件要做的事；guide 首行屬於當下位面', async () => {
  for (const [i, [origin, plane]] of ORIGINS.entries()) {
    const w = makeWorld({ ...PURE, seed: 40 + i });
    const c = await newChar(w, `vopen${'abcd'[i]}`, '開局客', '20 20 20 20', origin);
    const text = strip(c.out.join(''));
    const from = text.indexOf('◆');
    const lines = text.slice(from, text.indexOf('現在就做：') + 1).split('\n').filter((l) => l.trim());
    assert.ok(lines.length <= 15, `${origin} 開局 ${lines.length} 行`);
    assert.equal(text.split('現在就做：').length - 1, 1, `${origin} 只給一件事`);
    c.clear();
    const guide = strip(await c.cmd('guide'));
    assert.match(guide.split('\n')[0], new RegExp(`^◎ ${plane}攻略｜現在就做：`), `${origin} guide 首行`);
  }
});

test('U-07 score／skills 只出現主等級：技能上限不超過等級，高境界有境界加成', async () => {
  const w = makeWorld(PURE);
  for (const [i, [origin]] of ORIGINS.entries()) {
    const c = await newChar(w, `vlv${'abcd'[i]}`, '查分客', '20 20 20 20', origin);
    const p = c.player;
    const level = w.d.leveling.levelOf(p);
    c.clear();
    const score = strip(await c.cmd('score'));
    assert.equal(Number(score.match(/技能上限：(\d+)/)[1]), Math.max(10, level), `${origin} 技能上限`);
    if (level >= 230) assert.doesNotMatch(score, /無（凡人）/);
    assert.doesNotMatch(score, /宗師|傳說強者/, '稱號改讀統一境界表');
  }
});

test('U-02 閒置 10 分鐘主畫面廣播不超過 10 行；全部廣播進頻道；tune all 可全開', async () => {
  const w = makeWorld({ ...PURE, seed: 5 });
  const c = await newChar(w, 'vfeed', '聽風客', '20 20 20 20', '1');
  const feed = [];
  c.player.session.conn.data = (type, d) => { if (type === 'feed') feed.push(d.text); };
  c.clear();
  w.advance(600);
  const shown = strip(c.text()).split('\n').filter((l) => /【/.test(l));
  assert.ok(shown.length <= 10, `主畫面 ${shown.length} 行廣播`);
  assert.ok(feed.length > 10, `頻道面板收到 ${feed.length} 則`);
  assert.match(strip(await c.cmd('tune all')), /全部廣播/);
  c.clear();
  w.advance(600);
  assert.ok(strip(c.text()).split('\n').filter((l) => /【/.test(l)).length > 10);
});

test('S-08 單機版不列多人指令；各派差事的目標與提示都在該派位面', async () => {
  const w = makeWorld(PURE);
  for (const name of ['team', 'tsay', 'tell', 'reply', 'friend', 'swear', 'propose', 'accept', 'divorce', 'who', 'finger']) {
    assert.equal(w.cmds.has(name), false, `${name} 不應註冊`);
  }
  const c = await newChar(w, 'vsect', '差事客', '20 20 20 20', '1');
  const p = c.player;
  const names = new Map();
  for (const r of w.rooms.values()) if (planeOfId(r.id)) names.set(r.name, (names.get(r.name) || new Set()).add(planeOfId(r.id)));
  const unique = [...names].filter(([n, s]) => s.size === 1 && n.length >= 4).map(([n, s]) => [n, [...s][0]]);
  const bad = new Set();
  for (const [id, fam] of Object.entries(FAMILIES)) {
    const plane = id.startsWith('rj-') ? 'renjie' : id.startsWith('lj-') ? 'lingjie' : id.startsWith('xian-') ? 'xianjie' : null;
    if (!plane || !fam.master || !w.protos.has(fam.master)) continue;
    w.d.leveling.setLevel(p, plane === 'xianjie' ? 2200 : 300);
    p.families = {};
    p.setSect(fam.world, id, fam.master, 0);
    if (fam.home && w.room(fam.home)) goto(w, p, fam.home);
    const npc = w.clone(fam.master);
    npc.moveTo(p.room());
    for (let i = 0; i < 4; i++) {
      p.quests.sects = {};
      p.quests.sect = null;
      c.clear();
      w.d.quest.sectQuest(p, npc);
      const s = w.d.quest.sectQuestOf(p, id);
      if (!s) continue;
      for (const ref of [s.target, s.contact, s.hintRoom]) if (planeOfId(ref) && planeOfId(ref) !== plane) bad.add(`${id} ${ref}`);
      const out = c.text();
      for (const [n, pl] of unique) if (pl !== plane && out.includes(n)) bad.add(`${id} 提示提到 ${n}`);
    }
    w.removeLiving(npc);
  }
  assert.deepEqual([...bad].slice(0, 5), []);
});

test('S-09 仙界前期六章需移動、詢問與擊殺完成，任務分頁可前往下一步', async () => {
  const w = makeWorld({ ...PURE, seed: 9 });
  const c = await newChar(w, 'vearly', '前期客', '20 20 20 20', '4');
  const p = c.player;
  const next = w.d.ui.xianjieMainEntries(p)[0];
  assert.equal(next.travel, 'w-xianjie-linghuan/luopo-valley');
  for (const ch of XIANJIE_EARLY_MAINLINE) {
    if (p.level < ch.minLevel) w.d.leveling.setLevel(p, ch.minLevel);
    for (const step of ch.steps) {
      goto(w, p, step.room);
      for (const a of step.asks || []) {
        w.d.xianstory.onAsk(p, { protoId: a.npc, id: a.npc }, a.topic.split('|')[0]);
      }
      for (const key of step.kills) {
        const foe = w.clone([...w.protos.keys()].find((id) => id.endsWith(`/${key}`)));
        foe.moveTo(p.room());
        foe.hp = 1;
        w.d.combat.die(foe, p);
        goto(w, p, step.room);
      }
    }
  }
  assert.equal(w.d.xianstory.earlyMainlineProgress(p).done, 6);
  assert.match(strip(await c.cmd('story')), /6\/6 章/);
});

test('travel 認得房間全名；魂魄狀態下 travel 直接還陽出發', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vwalk', '趕路客', '20 20 20 20', '1');
  const p = c.player;
  assert.equal(w.d.nav.resolve(p, '太南小會坊市'), 'w-renjie-jingzhou/tainan-market');
  w.d.death.playerDie(p, null);
  assert.equal(p.ghost, true);
  assert.match(strip(w.d.service.nextAction(p)), /還陽/);
  await c.cmd('travel 太南小會坊市');
  assert.equal(p.ghost, false);
  assert.ok(p.travelling || p.room().id === 'w-renjie-jingzhou/tainan-market');
});

test('§7 新手只照「現在就做」行動：30 分鐘內拜師、學到招式並破境練氣', async () => {
  const realNow = Date.now;
  let seconds = 0;
  const epoch = realNow();
  Date.now = () => epoch + seconds * 1000; // 調息與神魂受創以實際時間計
  try {
    const w = makeWorld({ ...PURE, seed: 5 });
    const c = await newChar(w, 'vnewbie', '新手甲', '20 20 20 20', '1');
    const p = c.player;
    const tick = (s) => { w.advance(s); seconds += s; };
    let last = '';
    let repeat = 0;
    while (seconds < 1800 && w.d.leveling.levelOf(p) < 20) {
      if (p.isFighting()) { tick(2); continue; }
      if (!p.ghost && p.hp < p.maxHp * 0.6) { tick(10); continue; }
      const action = w.d.service.nextAction(p);
      const cmds = [...action.matchAll(/\{LINK=([^|}]+)\|cmd\}/g)].map((m) => m[1]);
      assert.ok(cmds.length, `指引沒有可點的指令：${strip(action)}`);
      repeat = action === last ? repeat + 1 : 0;
      last = action;
      for (const line of cmds) {
        p.session.cmdTimes = []; // 限流以實際時間計，模擬遊玩時歸零
        await c.cmd(line);
        tick(1);
        for (let i = 0; i < 60 && p.travelling; i++) tick(1);
        if (p.isFighting()) break;
      }
      tick(repeat > 3 ? 15 : 2);
    }
    assert.ok(w.d.leveling.levelOf(p) >= 20, `30 分鐘後仍是 L${w.d.leveling.levelOf(p)}：${strip(last)}`);
    assert.ok(p.sectList().length >= 1, '已拜師');
    assert.ok(Object.keys(p.skills).some((id) => id !== 'literate' && !w.d.skills.name(id).startsWith('基本')), '學到功夫');
  } finally {
    Date.now = realNow;
  }
});

test('D-01 README、package.json、登入頁的數字與世界內容一致', async () => {
  const { staleFiles } = await import('../../tools/stats.mjs');
  assert.deepEqual(await staleFiles(), [], '請執行 node tools/stats.mjs');
});

test('D-01／D-03 說明文字不寫死數字：help 與 realm 由內容產生', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vstat', '查數客', '20 20 20 20', '3');
  const help = strip(await c.cmd('help'));
  assert.match(help, /\d{3} 房 14 板塊/);
  assert.doesNotMatch(help, /168 房|STAT/);
  assert.match(strip(await c.cmd('help lingjie')), /459 房/);
  assert.match(strip(await c.cmd('realm')), /等級差 × 0\.3/);
});

test('S-05 靈寵用品都有來源；四隻靈寵能用產地素材化形並穿滿四格', async () => {
  const { PET_ITEMS } = await import('../../core/content/pet-items.js');
  const { PET_SPECIES } = await import('../../core/daemons/pet.js');
  const w = makeWorld(PURE);
  const sourced = new Set();
  for (const room of w.rooms.values()) {
    if (room.gatherItem) sourced.add(room.gatherItem);
    for (const s of room.spawns || []) for (const d of w.protos.get(s.id)?.drops || []) sourced.add(d.item);
  }
  assert.deepEqual(PET_ITEMS.filter((i) => !sourced.has(i.id)).map((i) => i.id), []);
  const c = await newChar(w, 'vbeast', '馭獸客', '20 20 20 20', '4');
  const p = c.player;
  w.d.leveling.setLevel(p, 3000);
  const gatherRoom = (item) => [...w.rooms.values()].find((r) => r.gatherItem === item);
  for (const key of ['jingyan', 'shijin', 'tihun', 'shuangwugong']) {
    const species = PET_SPECIES[key];
    assert.match(w.d.pet.tame(p, key), /已收服|已在你的靈寵名冊/);
    const gear = (stage) => PET_ITEMS.filter((i) => i.petGearFor === key && i.petStage === stage);
    const wear = (stage) => {
      for (const item of gear(stage)) {
        w.d.fanren.grantItem(p, item.id, 1);
        assert.match(w.d.pet.equip(p, key, item.name), /穿戴/, item.name);
      }
    };
    assert.equal(gear('lingjie').length, 4);
    wear('lingjie');
    for (let i = 0; i < 4; i++) {
      for (const material of species.evolveMaterials) {
        goto(w, p, gatherRoom(material).id);
        p.gatherAt = {};
        p.session.cmdTimes = [];
        await c.cmd('gather');
        w.d.pet.feed(p, key, material);
      }
    }
    assert.match(strip(w.d.pet.evolve(p, key)), /化形完成/, key);
    assert.equal(gear('xianjie').length, 4);
    wear('xianjie');
  }
});

test('D-04 名字不同的人物沒有共用描述或空白描述', () => {
  const w = makeWorld(PURE);
  const groups = new Map();
  for (const p of w.protos.values()) if (p.kind === 'npc') groups.set(strip(p.desc || ''), [...(groups.get(strip(p.desc || '')) || []), p.name]);
  assert.equal(groups.has(''), false);
  assert.deepEqual([...groups].filter(([, names]) => new Set(names).size > 1).map(([d]) => d).slice(0, 3), []);
});

test('M-02 出身點 5 步內與第一章路上沒有高出太多的主動怪；新手區沒有高等模擬修士；通用怪合乎區帶', async () => {
  const L = await import('../../core/content/sanjie-levels.js');
  const { RENJIE_MAINLINE } = await import('../../core/content/renjie-stories.js');
  const w = makeWorld(PURE);
  const aggressive = (roomId, limit) => w.room(roomId).livings()
    .filter((l) => !l.isPlayer && !l.has('boss') && l.level > limit && w.d.life.canAggro(l, null)).map((l) => `${l.name}L${l.level}@${roomId}`);
  for (const [start, level] of L.ORIGINS) assert.deepEqual([...L.within(w, start, L.NOVICE_STEPS)].flatMap((id) => aggressive(id, level + 5)), [], start);
  for (const to of RENJIE_MAINLINE[0].rooms) assert.deepEqual(aggressive(to, 11), []);
  w.d.sim.all();
  for (const id of w.noviceRooms) for (const l of w.room(id).livings()) assert.ok(!l.sim || l.level <= L.NOVICE_SIM_CAP, `${l.name} L${l.level} 在 ${id}`);
  for (const id of ['w-renjie-yueguo/xuese-mist-beast', 'w-lingjie-lingzu/wood-spirit-butterfly']) {
    const p = w.protos.get(id);
    const [lo, hi] = L.zoneBand(id.split('/')[0]);
    assert.ok(p.level >= lo * 0.8 && p.level <= hi * 1.2, `${id} L${p.level}`);
  }
});

test('M-03 死路 ≤20%、每界步行邊界 ≥8 對、上下出口只改高度、寬高比 ≤4:1、死路房有用途', async () => {
  const G = await import('../../core/content/sanjie-geometry.js');
  const w = makeWorld(PURE);
  const zones = new Map();
  for (const r of w.rooms.values()) if (planeOfId(r.zone)) zones.set(r.zone, [...(zones.get(r.zone) || []), r]);
  const borders = { renjie: new Set(), lingjie: new Set(), xianjie: new Set() };
  const bad = [];
  for (const [zone, rooms] of zones) {
    const dead = rooms.filter((r) => G.degree(r) <= 1);
    if (dead.length / rooms.length > G.DEAD_END_MAX + 0.005) bad.push(`${zone} 死路 ${dead.length}/${rooms.length}`);
    for (const r of dead) if (!G.hasPurpose(w, r)) bad.push(`${r.id} 死路無用途`);
    const span = (k) => Math.max(...rooms.map((r) => r[k])) - Math.min(...rooms.map((r) => r[k])) + 1;
    if (Math.max(span('x'), span('y')) / Math.min(span('x'), span('y')) > 4) bad.push(`${zone} 寬高比 ${span('x')}x${span('y')}`);
    for (const r of rooms) {
      for (const [dir, to] of Object.entries(r.exits)) {
        const t = w.room(to);
        if (t.zone !== zone && planeOfId(t.zone) === planeOfId(zone)) borders[planeOfId(zone)].add([zone, t.zone].sort().join('|'));
        if (dir !== 'up' && dir !== 'down') continue;
        if (Math.abs(t.x - r.x) > 4 || Math.abs(t.y - r.y) > 4) bad.push(`${r.id} ${dir} 平面位移過大`);
        if (dir === 'up' ? t.z <= r.z : t.z >= r.z) bad.push(`${r.id} ${dir} 高度沒變`);
      }
    }
  }
  for (const [plane, pairs] of Object.entries(borders)) if (pairs.size < G.BORDER_PAIRS_MIN) bad.push(`${plane} 步行邊界 ${pairs.size} 對`);
  assert.deepEqual(bad.slice(0, 8), []);
  assert.deepEqual(w.d.worldmap.audit().errors.slice(0, 5), []);
});

test('M-06 總覽圖資料：原作方位、入口房、步行與傳送連線；ui map 〈區〉可預覽別區', async () => {
  const w = makeWorld(PURE);
  for (const kind of ['renjie', 'lingjie', 'xianjie']) {
    const ov = w.d.ui.overviewBlocks(kind);
    const ids = new Set(ov.blocks.map((b) => b.id));
    for (const b of ov.blocks) {
      assert.equal(b.center.length, 2, `${b.id} center`);
      assert.ok(w.zones.get(b.id).rooms.some((r) => r.name === b.entry), `${b.id} entry ${b.entry}`);
    }
    assert.ok(ov.links.filter((l) => l.walk).length >= 8, `${kind} 步行連線`);
    assert.ok(ov.links.some((l) => l.portal), `${kind} 傳送連線`);
    assert.ok(ov.links.every((l) => ids.has(l.a) && ids.has(l.b)));
  }
  const c = await newChar(w, 'mapview', '觀圖', '20 20 20 20', '1');
  const got = [];
  c.player.session.data = (t, d) => got.push([t, d]);
  const other = w.d.ui.overviewBlocks('renjie').blocks.find((b) => b.id !== c.player.room().zone);
  await c.cmd(`ui map ${other.id}`);
  const [type, data] = got.find(([t]) => t === 'map') || [];
  assert.equal(type, 'map');
  assert.equal(data.zone, other.id);
  assert.equal(data.preview, true);
});
