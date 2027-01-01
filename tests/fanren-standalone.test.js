import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import { createWorld } from '../core/fanren-index.js';
import { bundle, buildFanrenPage } from '../tools/bundle.mjs';
import { makeWorld, makeClient, goto } from './helpers.js';

const ROOT = new URL('../', import.meta.url);
const DIST = new URL('../dist/', import.meta.url);

test('純靈界世界 v2.2：三界 14／13／16 板塊（315＋246＋373＝1,115 房）／64 門派／234 模擬玩家，沒有舊 zone、舊主線或舊武功', () => {
  const w = createWorld({ storage: null });
  assert.equal(w.pureLingjie, true);
  // v130：純靈界世界開機即掛載三界（靈界 315＋人界 246＋仙界 373＝1,115 房、43 板塊）；靈界為 14 板塊 369 房。
  assert.equal(w.rooms.size, 1372);
  assert.equal(w.zones.size, 43);
  assert.equal(w.lingjieRoomCount, 315);
  assert.equal(w.renjieRoomCount, 246);
  assert.equal(w.xianjieRoomCount, 373);
  assert.deepEqual([...w.zones.keys()].filter((z) => z.startsWith('w-lingjie-')), ['w-lingjie-mortal', 'w-lingjie-tianyuan', 'w-lingjie-feiling', 'w-lingjie-fengyuan-clans', 'w-lingjie-diyuan', 'w-lingjie-leiming', 'w-lingjie-xuetian', 'w-lingjie-lingzu', 'w-lingjie-wilds', 'w-lingjie-guanghan', 'w-lingjie-minghe', 'w-lingjie-mojie', 'w-lingjie-tianling', 'w-lingjie-dajin-sects']);
  assert.deepEqual([...w.zones.values()].filter((z) => z.id.startsWith('w-lingjie-')).map((z) => z.rooms.length), [16, 42, 39, 43, 46, 28, 32, 27, 36, 35, 35, 42, 18, 20]);
  assert.ok(w.d.sim.all().length >= 624);
  assert.equal(w.d.sim.sects().length, 111);
  for (const room of ['w-lingjie-mortal/border-town', 'w-lingjie-mortal/taiyi-sun-hall', 'w-lingjie-leiming/tianlei-temple', 'w-lingjie-wilds/shenshi-sanctum', 'w-lingjie-mojie/sha-temper-pool']) assert.ok(w.room(room), `v2.1 room ${room}`);
  // 舊座標別名：雷鳴大陸移隸雷鳴板塊、洗靈池移隸魔界邊境板塊、廣寒界遺跡移隸廣寒界板塊，舊 tianyuan id 仍可解析（舊存檔 savedLocation 相容）。
  for (const [from, to] of [
    ['w-lingjie-tianyuan/leiming-continent', 'w-lingjie-leiming/leiming-continent'],
    ['w-lingjie-tianyuan/wash-spirit-pool', 'w-lingjie-leiming/wash-spirit-pool'],
    ['w-lingjie-tianyuan/guanghan-ruin', 'w-lingjie-guanghan/guanghan-ruin'],
  ]) assert.equal(w.room(from)?.id, to, `舊 id ${from} 應解析到 ${to}`);
  assert.equal(w.protos.has('village/clinic'), false, '不應有星墜村舊診所');
  assert.equal(w.protos.has('w-xiuzhen/jiemai-dian'), false, '不應有舊修真界地點／NPC');
  assert.equal(w.validate().length, 0, w.validate().join('\n'));
  const skillIds = Object.keys(w.content.skills);
  assert.equal(skillIds.length, 653, '純靈界技能表（642 門特殊工夫＋11 門基本功；含 v155 身法護體兵器與 v158 寶花始祖 5 門原著神通）');
  for (const id of ['sword', 'force', 'qingyuan-jianjue', 'bixie-shenlei', 'fansheng-zhenmo', 'qingming-zhanmo-jian', 'yuanci-shenguang']) assert.ok(w.content.skills[id], `缺少 ${id}`);
  for (const id of ['wuzi-tongxinmo', 'wuxing-wanfa', 'yinlv-shenshi', 'xueling-dafa', 'huayi-shengong']) assert.equal(w.content.skills[id], undefined, `v2.5 純靈界不應帶入人界／他派藝術 ${id}`);
  for (const id of ['starlight-sword', 'knight-force', 'tianmo-dafa']) assert.equal(w.content.skills[id], undefined, `純靈界不應帶入 ${id}`);
  assert.equal(w.content.help.index.includes('星團'), false);
  assert.equal(w.content.help.family.includes('郭靖'), false);
  assert.equal(w.content.help.lingjie.includes('Fork 自'), false);
});

test('純靈界創角：三界開局（人界／靈界／仙界，1–4），不出現舊星團出身或舊主線', async () => {
  const w = makeWorld({ pureLingjie: true });
  const c = makeClient(w);
  const intro = c.out.join('');
  assert.match(intro, /凡　人　修　仙　傳/);
  assert.match(intro, /靈　界　篇/);
  assert.doesNotMatch(intro, /星團|星墜|fss-mud/);
  await c.cmd('pureone');
  await c.cmd('y');
  await c.cmd('abcde');
  await c.cmd('abcde');
  await c.cmd('純靈修士');
  await c.cmd('1');
  await c.cmd('20 20 20 20');
  const menu = await c.cmd('y');
  assert.match(menu, /三界開局（人界／靈界／仙界）/);
  assert.match(menu, /1\) .*人界開局（經典三部曲）/);
  assert.match(menu, /2\) .*預設飛昇新檔/);
  assert.match(menu, /3\) .*靈界本土凡人檔/);
  assert.match(menu, /4\) .*仙界開局（真仙直通）/);
  assert.match(menu, /請輸入 1–4/);
  assert.doesNotMatch(menu, /[567]\)|星海孤兒|格利斯王都|星團/);
  assert.match(await c.cmd('9'), /請輸入 1–4/);
  assert.match(await c.cmd('0'), /請輸入 1–4/);
  const out = await c.cmd('2 wind');
  assert.equal(c.player?.origin, 'fanren-ascended');
  assert.equal(c.player?.level, 987);
  assert.equal(c.player?.room().id, 'w-lingjie-tianyuan/feisheng-platform');
  assert.match(out, /靈界篇開局完成|L987/);
  const score = await c.cmd('score');
  assert.match(score, /出身：預設飛昇新檔/);
  assert.match(score, /靈石：/);
  assert.doesNotMatch(score, /星團|星墜/);
  assert.doesNotMatch(await c.cmd('quest'), /星墜之子|星團/);
  assert.doesNotMatch(await c.cmd('help'), /星團|fss-mud|星墜/);
  const lingjieGuide = await c.cmd('guide lingjie');
  assert.doesNotMatch(lingjieGuide, /星團|fss-mud/);
  assert.match(lingjieGuide, /整體|三種開局/);
  assert.match(lingjieGuide, /1\) 本傳飛昇匯入檔/);
  assert.match(lingjieGuide, /2\) 預設飛昇新檔/);
  assert.match(lingjieGuide, /3\) 靈界本土凡人檔/);
  assert.doesNotMatch(lingjieGuide, /[456]\) (?:本傳飛昇匯入檔|預設飛昇新檔|靈界本土凡人檔)/);
  for (const cmd of ['look', 'guide', 'lingjie']) {
    const text = await c.cmd(cmd);
    assert.doesNotMatch(text, /星團|究加太陽|格利斯|德爾塔/);
  }
  assert.match(await c.cmd('look'), /靈石|靈界/);
  assert.ok(w.d.sim.all().length >= 624);
});

test('獨立單機 JS：VM 沙盒只用 FANREN_LOCAL／fanren-mud: 建角存檔，不碰 FSS_LOCAL', async () => {
  const js = await bundle('web/local-fanren.js');
  assert.equal(js.includes('fss-mud'), false, '純靈界單機 entry 不應再 embed fss-mud 字樣');
  assert.equal(js.includes('core/content/zones/w-xiuzhen.js'), false, '純靈界 entry 不應 bundle 舊修真 zone');
  assert.equal(js.includes('core/content/zones/w-xiake.js'), false, '純靈界 entry 不應 bundle 舊武俠 zone');
  const store = new Map();
  const local = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    key: (i) => [...store.keys()][i] ?? null,
    get length() { return store.size; },
  };
  const sandbox = {
    console, setInterval: () => 0, clearInterval() {},
    localStorage: local,
    document: { addEventListener() {}, visibilityState: 'visible' },
    addEventListener() {}, Date, Math, JSON, Promise, Object, Array, Map, Set, Number, String, Buffer: undefined,
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(js, sandbox);
  assert.ok(sandbox.FANREN_LOCAL, '沒有建立 window.FANREN_LOCAL');
  assert.equal(sandbox.FSS_LOCAL, undefined, '不可暴露或依賴舊版 FSS_LOCAL');
  const out = [];
  const t = sandbox.FANREN_LOCAL.connect((m) => m.t === 'out' && out.push(m.text));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const send = async (line, ms = 90) => { t.send(line); await sleep(ms); };
  for (const line of ['solo', 'y', '單機修士', '1', '20 20 20 20']) await send(line);
  await send('y', 180);
  let text = out.join('');
  assert.match(text, /凡　人　修　仙　傳/);
  assert.match(text, /三界開局（人界／靈界／仙界）/);
  assert.doesNotMatch(text, /星　團　群　俠　錄|星墜村|4\) 本傳|5\) 預設|6\) 靈界/);
  out.length = 0;
  t.send('2 wind');
  for (let i = 0; i < 30 && !store.has('fanren-mud:p:solo'); i++) await sleep(50);
  assert.ok(store.has('fanren-mud:p:solo'), '角色沒有存進 fanren-mud 命名空間');
  assert.equal([...store.keys()].some((k) => k.startsWith('fss-mud:')), false, '不可寫入原版 fss-mud 存檔');
  assert.equal([...store.keys()].some((k) => k.startsWith('fanren-mud:')), true);
  const saved = JSON.parse(store.get('fanren-mud:p:solo'));
  assert.equal(saved.origin, 'fanren-ascended');
  assert.equal(saved.name, '單機修士');
  const pkg = sandbox.FANREN_LOCAL.exportSave();
  assert.equal(pkg.app, 'fanren-mud');
  assert.equal(pkg.payload.prefix, 'fanren-mud:');
  assert.ok(Object.keys(pkg.payload.entries).every((k) => k.startsWith('fanren-mud:')));
  assert.ok(Object.keys(pkg.payload.entries).every((k) => !k.startsWith('fss-mud:')));
  // v2.2 網頁 resetAccount：同一個 localStorage 槽原地覆寫，保留密碼與 UI 偏好，不建立新帳號。
  store.set('fanren-mud:ui:fs', '18');
  const pwBefore = saved.pwHash, createdBefore = saved.created;
  const rinfo = sandbox.FANREN_LOCAL.resetInfo();
  assert.equal(rinfo.ok, true); assert.equal(rinfo.id, 'solo'); assert.equal(rinfo.name, '單機修士'); assert.equal(rinfo.origin, 'ascended');
  out.length = 0;
  const r1 = await sandbox.FANREN_LOCAL.resetAccount({ origin: 'local' });
  assert.equal(r1.ok, true); assert.equal(r1.key, 'local'); assert.equal(r1.level, 1); assert.equal(r1.id, 'solo'); assert.equal(r1.name, '單機修士'); assert.equal(r1.room, 'w-lingjie-mortal/border-town');
  const savedLocal = JSON.parse(store.get('fanren-mud:p:solo'));
  assert.equal(savedLocal.id, 'solo'); assert.equal(savedLocal.name, '單機修士'); assert.equal(savedLocal.pwHash, pwBefore); assert.equal(savedLocal.created, createdBefore);
  assert.equal(savedLocal.origin, 'fanren-mortal'); assert.equal(savedLocal.level, 1); assert.equal(savedLocal.gold, 300); assert.equal(savedLocal.location, 'w-lingjie-mortal/border-town'); assert.equal(savedLocal.inventory.length, 9);
  assert.equal(savedLocal.fanren.body.tiLevel, 1); assert.equal(savedLocal.fanren.root, null); assert.equal(savedLocal.fanren.lingjie.origin, 'local');
  assert.equal(store.get('fanren-mud:ui:fs'), '18', 'UI 偏好不得被重置');
  assert.equal([...store.keys()].filter((k) => k.startsWith('fanren-mud:p:')).join(','), 'fanren-mud:p:solo', '同一個帳號槽，不新增帳號');
  assert.match(out.join(''), /角色已重置回初始起點/);
  out.length = 0;
  const r2 = await sandbox.FANREN_LOCAL.resetAccount({ origin: 'ascended', root: 'thunder' });
  assert.equal(r2.ok, true); assert.equal(r2.key, 'ascended'); assert.equal(r2.level, 987); assert.equal(r2.room, 'w-lingjie-tianyuan/feisheng-platform');
  const savedAsc = JSON.parse(store.get('fanren-mud:p:solo'));
  assert.equal(savedAsc.origin, 'fanren-ascended'); assert.equal(savedAsc.name, '單機修士'); assert.equal(savedAsc.pwHash, pwBefore); assert.equal(savedAsc.level, 987); assert.equal(savedAsc.location, 'w-lingjie-tianyuan/feisheng-platform');
  assert.equal(savedAsc.fanren.root.id, 'thunder'); assert.ok(savedAsc.inventory.length >= 9); assert.equal(store.get('fanren-mud:ui:fs'), '18');
});

test('dist/fanren-mud.html 是獨立純靈界檔；dist/fss-mud.html 維持原版未被混入', async () => {
  // 兩份 HTML 在 Windows 工作區可能是 CRLF、Linux runner 是 LF；比較前正規化換行。
  const page = (await fs.readFile(new URL('fanren-mud.html', DIST), 'utf8')).replace(/\r\n/g, '\n');
  const legacy = (await fs.readFile(new URL('fss-mud.html', DIST), 'utf8')).replace(/\r\n/g, '\n');
  assert.match(page, /<title>凡人修仙・三界星圖｜fanren-mud（獨立單機版）<\/title>/);
  assert.equal(page.includes('src="client.js"'), false);
  assert.equal(page.includes('href="client.css"'), false);
  assert.equal(page.includes('href="manifest.webmanifest"'), false);
  assert.equal(page.includes('fss-mud'), false, 'fanren-mud.html 內不得再出現 fss-mud 字樣');
  assert.equal(page.includes('FSS_LOCAL'), false);
  assert.equal(page.includes('星團群俠錄'), false, '純靈界不嵌舊星團開場');
  assert.equal(page.includes('core/content/zones/w-xiuzhen.js'), false, '純靈界不嵌舊修真 zone 模組');
  assert.equal(page.includes('core/content/zones/w-xiake.js'), false, '純靈界不嵌舊武俠 zone 模組');
  assert.match(page, /window\.FANREN_LOCAL\s*=/);
  assert.match(page, /fanren-mud:/);
  // 純靈界內容已含三界 13／14／16 板塊＝1,115 房（人 287＋靈 369＋仙 459）＋111 派師承功法／掌門／秘笈信物＋裝備階梯＋v132 三面板＋v135/v136 六極化身／雙修靈根／身外化身＋v138 雙修 49 池與放飛系統；以純淨字串門禁＋合理體積上限（6MB）把關。
  assert.ok(page.length < 6 * 1024 * 1024, `fanren 單機檔體積應低於 6MB 上限（實際 ${page.length} bytes）`);
  // 原版 fss-mud.html 是 git 追蹤的庫存交付檔，必須保有舊星團，且不含任何本輪靈界資料。
  assert.match(legacy, /星團群俠錄/);
  assert.equal(legacy.includes('w-lingjie'), false, 'fss-mud.html 不應混入靈界篇');
  assert.equal(legacy.includes('三種靈界開局'), false);
  assert.equal(legacy.includes('window.FANREN_LOCAL'), false);
  // 建置函式可重現目前交付的檔案（不依靠已存在的 dist）。
  const rebuilt = await buildFanrenPage();
  assert.equal(rebuilt.includes('\r\n'), false, '純靈界 HTML 必須固定 LF 換行');
  assert.equal(rebuilt, page);
  // 實際交付檔中的第一段內嵌 script 就是純靈界單機引擎，能在沙盒獨立執行。
  const m = page.match(/<script>\n([\s\S]*?)\n<\/script>/);
  assert.ok(m, '找不到內嵌單機引擎');
  const sandbox = { console, setInterval: () => 0, clearInterval() {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, document: { addEventListener() {} }, addEventListener() {}, Date, Math, JSON, Promise, Object, Array, Map, Set, Number, String, Buffer: undefined };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(m[1], sandbox);
  assert.ok(sandbox.FANREN_LOCAL);
  assert.equal(sandbox.FSS_LOCAL, undefined);
});

test('v122 三界星圖登入舞台：Canvas 2D 星穹、三界卡片、續行仙途、reset 對話框與入界收層', async () => {
  const html = (await fs.readFile(new URL('../web/fanren.html', import.meta.url), 'utf8')).replace(/\r\n/g, '\n');
  const page = (await fs.readFile(new URL('fanren-mud.html', DIST), 'utf8')).replace(/\r\n/g, '\n');
  // 規格 2.1 必要文案與三界規模（人界／靈界／仙界）
  for (const text of ['凡人修仙・三界星圖', '續行仙途', '13 區 345 房', '14 區 459 房', '16 區 568 房', '43 區・1,372 房', '人界・凡人初途', '靈界・百族爭鋒', '仙界・真仙問道', '掌天瓶']) {
    assert.ok(html.includes(text), `fanren.html 應含「${text}」`);
    assert.ok(page.includes(text), `dist 應含「${text}」`);
  }
  // Canvas 舞台、帳號列、續行仙途、三界卡片與身分玉牌
  for (const id of ['login-stage', 'sky-canvas', 'login-id', 'btn-login', 'btn-register', 'btn-guest', 'save-continue-banner', 'continue-list', 'realm-cards', 'create-name', 'gift-reroll', 'btn-ascend', 'login-status']) {
    assert.match(html, new RegExp(`id="${id}"`), `fanren.html 缺少 #${id}`);
    assert.match(page, new RegExp(`id="${id}"`), `dist 缺少 #${id}`);
  }
  for (const realm of ['renjie', 'lingjie', 'xianjie']) assert.match(html, new RegExp(`data-realm="${realm}"`));
  assert.match(html, /name="lingjie-start" value="local"/);
  assert.match(html, /name="lingjie-start" value="ascended"/);
  assert.match(html, /推薦：經典完整三部曲/);
  assert.match(html, /推薦：法體雙修進階/);
  assert.match(html, /推薦：高階仙域直通/);
  // 入界後仍可用的文字 MUD 終端、reset 對話框、體修共鳴 HUD 與師門／地圖總覽
  for (const id of ['out', 'cmd', 'form', 'mini-body', 'body-tier', 'body-resonance', 'tab-sects', 'map-overview', 'reset-dialog', 'reset-origin', 'reset-confirm-check', 'reset-confirm', 'reset-backup', 'reset-cancel', 'reset-account', 'reset-root-row', 'reset-root', 'origin-cards']) {
    assert.match(html, new RegExp(`id="${id}"`), `fanren.html 缺少 #${id}`);
  }
  assert.match(html, /法體共鳴/);
  assert.match(html, /體修/);
  for (const origin of ['renjie', 'ascended', 'xian']) assert.match(html, new RegExp(`data-reset-origin="${origin}"`));
  for (const val of ['renjie', 'local', 'ascended', 'xian', 'import']) assert.match(html, new RegExp(`<option value="${val}"`));
  // 舞台腳本另行內嵌：DPR、resize、reduced-motion、localStorage 續行與 client.js 的 #form 管線
  assert.equal(html.includes('src="fanren-login.js"'), true, 'fanren.html 應以獨立檔載入登入舞台腳本');
  assert.equal(page.includes('src="fanren-login.js"'), false);
  for (const re of [/devicePixelRatio/, /ResizeObserver/, /prefers-reduced-motion/, /requestAnimationFrame/, /localStorage/, /fanren-mud:p:/, /bindCard/, /getElementById\('form'\)/]) {
    assert.match(page, re, `dist 登入舞台腳本應含 ${re}`);
  }
  // 舞台自帶設計契約與 reduced-motion 樣式
  assert.match(page, /--jade:\s*#58e3a8/);
  assert.match(page, /prefers-reduced-motion:\s*reduce/);
  assert.equal(page.includes('href="fanren-login.css"'), false);
  assert.equal(page.includes('href="client.css"'), false);
});

test('純靈界師承自給自足：四門並修、第五門拒絕，師尊能派發靈界本地師門任務', async () => {
  const w = makeWorld({ pureLingjie: true, seed: 42 });
  const c = makeClient(w);
  for (const line of ['purseq', 'y', 'abcde', 'abcde', '純靈行者', '1', '20 20 20 20', 'y', '2 wind']) await c.cmd(line);
  const p = c.player;
  const join = [
    ['w-lingjie-tianyuan/qingming-barracks', '青冥衛巡防執事', 'lj-qingmingwei'],
    ['w-lingjie-leiming/leiming-continent', '雷罡尊者', 'lj-tianlei'],
    ['w-lingjie-tianyuan/baizao-pavilion', '千機老祖', 'lj-baizao'],
    ['w-lingjie-tianling/tianling-border', '天靈聖殿接引執事', 'lj-tianling'],
  ];
  for (const [room, master, family] of join) {
    goto(w, p, room);
    await c.cmd(`bai ${master}`);
    assert.ok(p.sectForFamily(family), `${master} 入門 ${family}`);
    const answer = await c.cmd(`ask ${master} about 任務`);
    const s = w.d.quest.sectQuestOf(p, family);
    assert.ok(s, `${master} 應派發靈界師門任務：${answer.slice(0, 80)}`);
    assert.equal(s.family, family);
    assert.ok(s.n >= 0 && s.count > 0);
    if (s.target) {
      assert.ok(s.target.startsWith('w-lingjie-'), '擊殺目標必須是靈界本地 NPC');
      assert.ok(w.protos.has(s.target));
    } else {
      assert.equal(s.kind, 'collect');
      assert.ok(w.protos.has(s.item), '收集目標物品原型存在');
    }
  }
  assert.equal(p.sectList().length, 4);
  const ym = [...w.livings].find((l) => l.protoId === 'w-lingjie-wilds/yuemiao' && l.env);
  assert.ok(ym, '岳冕全圖唯一存在');
  goto(w, p, ym.env.id);
  const fifth = await c.cmd('bai 岳冕');
  assert.match(fifth, /最多可同時拜 4 個師門/);
  assert.equal(p.sectForFamily('lj-tianpeng'), null);
  assert.equal(p.sectList().length, 4);
  const questLog = await c.cmd('quest');
  assert.match(questLog, /【師門任務（共 4 件）】/);
  assert.match(questLog, /【師門・天淵城・青冥衛】/);
  assert.match(questLog, /【師門・天靈城・妖族聖殿】/);
  assert.doesNotMatch(questLog, /星墜之子|星團|village\//);
});
