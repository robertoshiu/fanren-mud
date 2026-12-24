// 可達性檢查：存檔相容與架構（A-02／A-03／D-05）。由 tests/playability.test.js 載入。
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { makeWorld, newChar } from '../helpers.js';
import { Player } from '../../core/entity.js';
import { bundle, sanitizePureArtifact } from '../../tools/bundle.mjs';
import { migrateLeakedNames, oldName } from '../../core/save-migrate.js';
import { PURE } from './content.js';

test('A-02 打包不改識別字、屬性名與 id，只改中文舊詞', () => {
  const src = "const a = { fatima: 1, mhOwned: [], nation: null }; roomHas('xiaowuxiang-gong'); const t = '星團幣';";
  assert.equal(sanitizePureArtifact(src), src.replace('星團幣', '靈石'));
});

test('A-02 舊單檔版外流的名稱在載入時改回；玩家自取的字串不動', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'olddist', '舊檔', '20 20 20 20', '1');
  const p = c.player;
  p.skills['xiaowuxiang-gong'] = 5;
  p.aliases = { zz: 'say legacy of mine' };
  const clean = JSON.parse(JSON.stringify(p.toJSON()));
  const leaked = {};
  for (const [k, v] of Object.entries(clean)) leaked[oldName(k)] = v;
  leaked.skills = Object.fromEntries(Object.entries(clean.skills).map(([k, v]) => [oldName(k), v]));
  assert.ok('legacyCompanion' in leaked && '舊靈械Owned' in leaked && 'legacyClan' in leaked, '模擬舊版存檔欄位');
  assert.ok('xiaolegacyMartialng-gong' in leaked.skills, '模擬舊版功法 id');
  assert.deepEqual(migrateLeakedNames(leaked), clean);
  assert.equal(migrateLeakedNames(clean), clean, '沒有外流名稱時原樣回傳');
  const back = JSON.parse(JSON.stringify(Player.fromJSON(w, leaked).toJSON()));
  assert.deepEqual(Object.keys(back).sort(), Object.keys(clean).sort());
  assert.equal(back.skills['xiaowuxiang-gong'], 5);
});

// 單檔引擎（打包後）與原始碼版互匯同一份存檔。
async function bundledEngine(store) {
  const js = await bundle('web/local-fanren.js');
  const local = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    key: (i) => [...store.keys()][i] ?? null,
    get length() { return store.size; },
  };
  const sandbox = {
    console, setInterval: () => 0, clearInterval() {}, localStorage: local,
    document: { addEventListener() {}, visibilityState: 'visible' }, addEventListener() {},
    Date, Math, JSON, Promise, Object, Array, Map, Set, Number, String, Buffer: undefined,
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(js, sandbox);
  return sandbox.FANREN_LOCAL;
}

test('A-02 同一存檔在原始碼版與單檔版之間來回，欄位與內容一致', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'roundtrip', '來回', '20 20 20 20', '2 wind');
  await w.d.login.save(c.player);
  const fromSource = await w.storage.loadPlayer('roundtrip');
  const store = new Map([['fanren-mud:p:roundtrip', JSON.stringify(fromSource)], ['fanren-mud:last', 'roundtrip']]);
  const api = await bundledEngine(store);
  const out = [];
  const t = api.connect((m) => m.t === 'out' && out.push(m.text));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  for (const line of ['roundtrip', 'abcde']) { t.send(line); await sleep(150); }
  t.send('save');
  await sleep(300);
  const fromDist = JSON.parse(store.get('fanren-mud:p:roundtrip'));
  // 同一測試行程若載過舊世界模組，Player 原型會多出這三個舊世界欄位（單機版沒有）。
  const keys = (o) => Object.keys(o).filter((k) => !['hubo', 'huboLearned', 'meridians'].includes(k)).sort();
  assert.deepEqual(keys(fromDist), keys(fromSource));
  assert.deepEqual(Object.keys(fromDist.skills).sort(), Object.keys(fromSource.skills).sort());
  assert.deepEqual(fromDist.inventory.map((i) => i.p).sort(), fromSource.inventory.map((i) => i.p).sort());
  assert.doesNotMatch(JSON.stringify(fromDist), /legacy(Companion|Clan|Spirit|Martial|Tide|Armor)|舊靈械/);
  const back = JSON.parse(JSON.stringify(Player.fromJSON(w, fromDist).toJSON()));
  assert.deepEqual(keys(back), keys(fromSource));
  for (const k of ['fatima', 'mhOwned', 'nation', 'shikigami', 'level', 'skills', 'family']) assert.deepEqual(back[k], fromSource[k], k);
});

test('A-02 押鏢進度進存檔；重載後伏兵會再出現', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'escortsave', '鏢客', '20 20 20 20', '1');
  const errands = w.d.escort;
  const route = errands.ROUTES[0];
  w.d.move.teleport(c.player, w.room(route.acceptRoom));
  errands.accept(c.player);
  w.d.move.teleport(c.player, w.room(route.ambushRooms[0]));
  errands.onEnter(c.player, c.player.room());
  assert.equal(c.player.escort.stage, 'ambush');
  const saved = JSON.parse(JSON.stringify(c.player.toJSON()));
  assert.equal(saved.escort.route, route.id);
  const fresh = makeWorld(PURE);
  const again = Player.fromJSON(fresh, saved);
  assert.equal(again.escort.stage, 'ambush');
  const room = fresh.room(route.ambushRooms[0]);
  again.moveTo(room);
  fresh.d.escort.onEnter(again, room);
  assert.ok(room.livings().some((l) => l.id === again.escort.mobId), '伏兵重新出現');
});

test('A-03 被吞掉的錯誤：正式版記錄並計數，測試環境直接丟出；內容載入沒有後備', async () => {
  const O = await import('../../core/optional.js');
  const boom = () => { throw new Error('boom'); };
  O.setStrict(false);
  const warn = console.warn;
  console.warn = () => {};
  try {
    assert.equal(O.optional('test.case', boom, 7), 7);
    assert.equal(O.optional('test.case', boom, 8), 8);
    assert.equal(O.swallowed.get('test.case').count, 2);
  } finally {
    console.warn = warn;
    O.swallowed.delete('test.case');
    O.setStrict(true);
  }
  assert.throws(() => O.optional('test.case', boom, 7), /boom/);
  const fs = await import('node:fs/promises');
  for (const file of ['core/fanren-index.js', 'core/index.js']) {
    const src = await fs.readFile(new URL(`../../${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(src.slice(src.indexOf('function createWorld') >= 0 ? src.indexOf('function createWorld') : 0, src.indexOf('restoreState')), /\btry\s*\{/, `${file} 內容載入不得有後備`);
  }
});

test('A-03 嚴格模式下走一遍各出身的常用指令與面板，沒有任何被吞掉的錯誤', async () => {
  const O = await import('../../core/optional.js');
  O.swallowed.clear();
  const w = makeWorld(PURE);
  const names = [['swa', '查一', '1'], ['swb', '查二', '2 wind'], ['swc', '查三', '3'], ['swd', '查四', '4']];
  for (const [id, name, origin] of names) {
    const c = await newChar(w, id, name, '20 20 20 20', origin);
    for (const cmd of ['look', 'score', 'hp', 'skills', 'quest', 'inv', 'sects', 'guide', 'hint', 'map', 'travel 練功', 'escort', 'track', 'pet', 'partner', 'dazuo', 'who', 'title', 'rank', 'save']) {
      c.player.session.cmdTimes = [];
      await c.cmd(cmd);
    }
    for (let i = 0; i < 240; i++) w.pulse();
    w.d.ui.buildState(c.player);
  }
  assert.deepEqual([...O.swallowed.keys()], []);
  assert.deepEqual(w.logs.filter((l) => /錯誤|失敗/.test(l)).slice(0, 5), []);
});

test('招式名稱貼近功法：沒有「初式／絕式」與套版的一擊類名稱', () => {
  const w = makeWorld(PURE);
  const bad = [];
  const TEMPLATE = /初式|絕式|仙靈一擊|本命一擊|催勁一擊|本命神通|狠手|護身靈光|撲擊|撲噬|仙域橫掃|靈域橫掃|靈域鎮壓|領域鎮壓|凶煞威壓|回元秘術/;
  for (const [id, def] of Object.entries(w.content.skills)) {
    for (const p of Object.values(def.performs || {})) if (TEMPLATE.test(p.name)) bad.push(`${id} ${p.name}`);
  }
  for (const proto of w.protos.values()) {
    const names = [];
    for (const a of proto.kind === 'npc' ? proto.abilities || [] : []) {
      if (typeof a !== 'object') continue;
      names.push(a.name);
      if (TEMPLATE.test(`${a.name}${a.msg || ''}${a.warn || ''}`)) bad.push(`${proto.id} ${a.name}`);
    }
    if (new Set(names).size !== names.length) bad.push(`${proto.id} 招名重複 ${names.join('、')}`);
  }
  assert.deepEqual(bad.slice(0, 8), []);
});
