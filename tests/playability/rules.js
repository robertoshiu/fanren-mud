// 可達性檢查 9.3（濫用與門檻）與 A-01 存檔情境。由 tests/playability.test.js 載入。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from '../helpers.js';
import { strip } from '../../core/text.js';
import { MemoryStorage } from '../../core/storage-memory.js';
import { SAVE_SCHEMA, SaveError, migrateSave } from '../../core/save-schema.js';
import { createSaveStore } from '../../web/save-store-fanren.js';
import { createTabLock, OWNER_KEY } from '../../web/tab-lock-fanren.js';
import { SANJIE_GEAR_TIER_BY_KEY, TIER_REQ_LEVEL } from '../../core/content/sanjie-gear.js';
import { PURE } from './content.js';

// ---------- 可測試的 Storage-like（可模擬配額） ----------
function fakeStorage({ limit = Infinity } = {}) {
  const map = new Map();
  const size = () => [...map.entries()].reduce((n, [k, v]) => n + k.length + v.length, 0);
  return {
    map,
    get length() { return map.size; },
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem(k, v) {
      const prev = map.get(k);
      map.set(k, String(v));
      if (size() > limit) {
        if (prev === undefined) map.delete(k); else map.set(k, prev);
        throw new Error('QuotaExceededError');
      }
    },
    removeItem: (k) => map.delete(k),
  };
}
const save = (level, extra = {}) => ({ id: 'hanli', name: '韓立', schemaVersion: SAVE_SCHEMA, level, ...extra });

test('A-01 讀取分不存在／毀損／版本過新', () => {
  const st = fakeStorage();
  const store = createSaveStore({ storage: st });
  assert.equal(store.inspect('hanli').status, 'missing');
  st.setItem('fanren-mud:p:hanli', '{"id":"hanli",');
  assert.equal(store.inspect('hanli').status, 'corrupt');
  st.setItem('fanren-mud:p:hanli', JSON.stringify({ level: 3 }));
  assert.equal(store.inspect('hanli').status, 'corrupt', '缺 id／name 視為毀損');
  st.setItem('fanren-mud:p:hanli', JSON.stringify(save(3, { schemaVersion: SAVE_SCHEMA + 1 })));
  assert.equal(store.inspect('hanli').status, 'future');
  assert.throws(() => migrateSave(save(3, { schemaVersion: SAVE_SCHEMA + 1 })), (e) => e instanceof SaveError && e.status === 'future');
});

test('A-01 每次覆寫前保留最近 3 份＋每日 1 份，可還原且還原前先備份', () => {
  let t = Date.parse('2026-12-23T01:00:00Z');
  const st = fakeStorage();
  const store = createSaveStore({ storage: st, now: () => (t += 60000) });
  for (const L of [1, 2, 3, 4, 5]) store.write('hanli', save(L));
  const backups = store.backups('hanli');
  assert.deepEqual(backups.filter((b) => b.kind === 'rolling').map((b) => b.level), [4, 3, 2]);
  assert.deepEqual(backups.filter((b) => b.kind === 'daily').map((b) => b.level), [1]);
  st.setItem('fanren-mud:p:hanli', 'garbage');
  store.restore('hanli', backups[0].key);
  assert.equal(store.inspect('hanli').data.level, 4);
  assert.ok([...st.map.keys()].some((k) => k.startsWith('fanren-mud:bak:hanli')), '毀損原始資料也留底');
});

test('A-01 容量不足先刪最舊備份；備份刪光仍不足才回報失敗且不覆蓋原檔', () => {
  const big = 'x'.repeat(400);
  const st = fakeStorage({ limit: 2600 });
  let t = 0;
  const store = createSaveStore({ storage: st, now: () => (t += 1000) });
  for (const L of [1, 2, 3, 4, 5, 6]) store.write('hanli', save(L, { pad: big }));
  assert.equal(store.inspect('hanli').data.level, 6);
  const before = st.getItem('fanren-mud:p:hanli');
  assert.throws(() => store.write('hanli', save(7, { pad: 'y'.repeat(4000) })), (e) => e.status === 'quota');
  assert.equal(st.getItem('fanren-mud:p:hanli'), before);
});

test('A-01 單一分頁鎖：第二分頁偵測到忙碌；接手後舊分頁先存檔再失去寫入權', async () => {
  const st = fakeStorage();
  const peers = [];
  const channel = () => {
    const me = { onmessage: null, postMessage: (data) => { for (const p of peers) if (p !== me) queueMicrotask(() => p.onmessage?.({ data })); } };
    peers.push(me);
    return me;
  };
  const a = createTabLock({ storage: st, channel: channel(), tabId: 'a', askMs: 30, handoverMs: 100 });
  const b = createTabLock({ storage: st, channel: channel(), tabId: 'b', askMs: 30, handoverMs: 100 });
  const events = [];
  a.onRelinquish = async () => { events.push(`flush:${a.isOwner()}`); };
  a.onLost = () => events.push('lost');
  assert.equal(await a.acquire(), 'owner');
  assert.equal(await b.acquire(), 'busy');
  assert.equal(await b.takeover(), 'owner');
  assert.deepEqual(events, ['flush:true', 'lost'], '舊分頁在失去寫入權前完成存檔');
  assert.equal(a.isOwner(), false);
  assert.equal(b.isOwner(), true);
  // 沒收到訊息的舊分頁：擁有者標記換人即視為唯讀
  st.setItem(OWNER_KEY, 'c');
  assert.equal(b.isOwner(), false);
});

test('A-01 存檔失敗只印一種結果並通知畫面；恢復後解除', async () => {
  class Flaky extends MemoryStorage {
    fail = false;
    async savePlayer(id, data) { if (this.fail) throw new SaveError('quota', '空間不足'); return super.savePlayer(id, data); }
  }
  const storage = new Flaky();
  const w = makeWorld({ ...PURE, storage });
  const c = await newChar(w, 'vsavefail', '存檔客', '20 20 20 20', '1');
  storage.fail = true;
  c.data.length = 0;
  const out = strip(await c.cmd('save'));
  assert.match(out, /存檔失敗/);
  assert.doesNotMatch(out, /存檔完畢/);
  assert.equal(c.data.find((d) => d.type === 'save')?.obj.ok, false);
  storage.fail = false;
  assert.match(strip(await c.cmd('save')), /存檔完畢/);
  assert.equal(c.data.filter((d) => d.type === 'save').at(-1).obj.ok, true);
});

test('A-01 舊存檔（無版本、舊掌門 id）遷移後正常登入', async () => {
  const storage = new MemoryStorage({ passwordless: true });
  const w = makeWorld({ ...PURE, storage });
  const c = await newChar(w, 'vmigrate', '舊檔客', '20 20 20 20', '1');
  const data = c.player.toJSON();
  delete data.schemaVersion;
  data.families = { '凡人修仙傳・人界篇': { family: 'rj-jujian', master: 'rj-jujian-master', contrib: 3, region: '凡人修仙傳・人界篇' } };
  const migrated = migrateSave(data);
  assert.equal(migrated.families['凡人修仙傳・人界篇'].master, 'w-renjie-yueguo/rj-jujian-master');
  assert.ok(w.protos.has(migrated.families['凡人修仙傳・人界篇'].master));
  assert.equal(migrated.schemaVersion, SAVE_SCHEMA);
});

test('9.3 每件分階兵甲在下限前一級必定被拒，達下限可用', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vgear', '兵甲客', '20 20 20 20', '1');
  const p = c.player;
  const I = w.d.items;
  for (const [tier, level] of Object.entries(TIER_REQ_LEVEL)) {
    for (const id of SANJIE_GEAR_TIER_BY_KEY[tier].itemIds) {
      const it = w.clone(id);
      if (level > 1) {
        assert.equal(I.meetsReq(it, level - 1), false, `${it.name} 在 L${level - 1} 不可用`);
        w.d.leveling.setLevel(p, level - 1);
        assert.ok(I.canEquip(p, it), `${it.name} 玩家 L${level - 1} 被拒`);
      }
      assert.equal(I.meetsReq(it, level), true, `${it.name} 在 L${level} 可用`);
    }
  }
  w.d.leveling.setLevel(p, 2027);
  const top = w.clone('xian/sj-x5-sword');
  top.moveTo(p);
  assert.match(strip(await c.cmd(`wield ${top.name}`)), /需道祖・L4321/);
});

test('9.3 濫用測試：新角色打指令拿不到終局能力與越階推進', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vabuse', '捷徑客', '20 20 20 20', '4');
  const p = c.player;
  const xs = () => w.d.lingjie.xianState(p);
  for (const line of ['lingjie xianjie law 時間', 'lingjie xianjie law 空間', 'lingjie xianjie law 輪迴', 'lingjie xianjie corpse 善', 'lingjie xianjie corpse 惡', 'lingjie xianjie corpse 自我', 'lingjie xianjie merge', 'lingjie xianjie law']) {
    await c.cmd(line);
  }
  assert.deepEqual(Object.values(xs().laws || {}).filter((v) => v > 0), []);
  assert.deepEqual(Object.values(xs().shanshi || {}).filter(Boolean), []);
  assert.ok(!xs().sanfa);
  // 築基丹：高於練氣期不生效、不扣物品
  w.d.leveling.setLevel(p, 1688);
  const pill = w.clone('common/zhuji-dan');
  pill.moveTo(p);
  const before = w.d.leveling.levelOf(p);
  assert.match(strip(await c.cmd('eat 築基丹')), /藥力已不足以助你/);
  assert.equal(w.d.leveling.levelOf(p), before);
  assert.ok(p.inv.includes(pill));
});

test('G-06 達成條件後可修成法則；斬屍要打贏化身', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vlaws', '問道客', '20 20 20 20', '4');
  const p = c.player;
  const LJ = w.d.lingjie;
  w.d.leveling.setLevel(p, 4100);
  w.d.xianstory.ensure(p).early.events.q4 = true;
  assert.match(strip(await c.cmd('lingjie xianjie law 時間')), /修成了時間法則/);
  assert.match(strip(await c.cmd('lingjie xianjie law 空間')), /銀罡空間訣/);
  goto(w, p, 'w-xianjie-tianting/good-corpse-terrace');
  assert.match(strip(await c.cmd('lingjie xianjie corpse 善')), /善屍化身降臨/);
  const foe = [...w.livings].find((l) => l.xianTrial === 'good' && l.trialFor === p);
  assert.ok(foe, '生成化身');
  assert.equal(LJ.xianState(p).shanshi.good, false);
  LJ.onXianTrialKill(p, foe);
  assert.equal(LJ.xianState(p).shanshi.good, true);
});

test('G-05 破境必需的最後一顆丹，服下前先確認', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vlastpill', '惜丹客', '20 20 20 20', '1');
  const p = c.player;
  w.d.leveling.setLevel(p, 100);
  w.clone('common/zhuji-dan').moveTo(p);
  const before = w.d.leveling.levelOf(p);
  assert.match(strip(await c.cmd('eat 築基丹')), /eat 築基丹 yes/);
  assert.equal(w.d.leveling.levelOf(p), before);
  await c.cmd('eat 築基丹 yes');
  assert.ok(w.d.leveling.levelOf(p) > before);
});
