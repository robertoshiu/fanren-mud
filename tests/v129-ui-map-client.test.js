// v129：三界 UI 地圖與師門／快捷列修正 —— ui.sects() 大界名、ui.map() 三界 explicit-2d＋總覽、client.js 殘留清除與動態總覽、fanren.html 三位面快捷按鈕組。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { makeWorld, newChar } from './helpers.js';
import { SANJIE_WORLD_REGION } from '../core/daemons/ui.js';

const PURE = { pureLingjie: true, seed: 129 };
const normWorld = (s) => String(s || '').replace(/^凡人修仙・/, '凡人修仙傳・');
const REALMS = [
  { key: 'renjie', origin: '1', prefix: 'w-renjie-', blocks: 13, rooms: 287, title: '人界總覽圖' },
  { key: 'lingjie', origin: '3', prefix: 'w-lingjie-', blocks: 14, rooms: 369, title: '靈界總覽圖' },
  { key: 'xianjie', origin: '4', prefix: 'w-xianjie-', blocks: 16, rooms: 459, title: '仙界總覽圖' },
];

test('v129 ui.sects：人界／靈界／仙界玩家 here 皆為完整大界名，且在師門世界分頁清單內', async () => {
  for (const r of REALMS) {
    const w = makeWorld(PURE);
    const c = await newChar(w, `sects${r.key}`, '師門界面', '20 20 20 20', r.origin);
    const p = c.player;
    const ui = w.d.ui;
    const s = ui.sects(p);
    assert.ok(p.room().zone.startsWith(r.prefix), `${r.key} 玩家應位於 ${r.prefix}*`);
    assert.equal(s.here, SANJIE_WORLD_REGION[r.key], `${r.key} here 應為完整大界名`);
    assert.equal(s.here, [null, '凡人修仙傳・人界篇', '凡人修仙傳・靈界篇', '凡人修仙傳・仙界篇'][{ renjie: 1, lingjie: 2, xianjie: 3 }[r.key]]);
    assert.notEqual(s.here, ui.worldOf(p.room().zone), `${r.key} here 不再落板塊名`);
    const worldNames = s.worlds.map((x) => x.name);
    assert.deepEqual(worldNames.map(normWorld).sort(), [
      '凡人修仙傳・人界篇', '凡人修仙傳・靈界篇', '凡人修仙傳・仙界篇',
    ].sort(), `${r.key} worlds 應含三界大界名`);
    // 初始師門分頁 `w:${here}` 必須對應其中一個世界分頁（client.js renderSects tabs 比對成功）
    assert.ok(worldNames.some((n) => `w:${n}` === `w:${s.here}` || `w:${normWorld(n)}` === `w:${normWorld(s.here)}`),
      `${r.key} here 應對應 worlds 世界分頁：${JSON.stringify(worldNames)}`);
    assert.equal(s.worlds.length, 3);
  }
});

test('v129 ui.map：三界 explicit-2d＋房間顯式座標＋對應板塊總覽（人 13／靈 14／仙 16）', async () => {
  const w = makeWorld(PURE);
  for (const r of REALMS) {
    const c = await newChar(w, `map${r.key}`, '地圖界面', '20 20 20 20', r.origin);
    const p = c.player;
    const ui = w.d.ui;
    const d = ui.map(p);
    assert.ok(d, `${r.key} map(p) 應有資料`);
    assert.equal(d.layout, 'explicit-2d', `${r.key} 地圖改為 explicit-2d`);
    assert.ok(d.block, `${r.key} 地圖應帶所屬板塊名`);
    assert.ok(d.rooms.length > 0);
    // 座標直接取自房間顯式 (x,y)，不再被 BFS 攤平
    const liveRooms = w.zones.get(p.room().zone).rooms;
    assert.equal(d.rooms.length, liveRooms.length);
    for (const room of d.rooms) {
      const live = w.room(room.id);
      assert.ok(live, `${room.id} 存在`);
      assert.equal(room.x, live.x, `${room.id} x 為顯式座標`);
      assert.equal(room.y, live.y, `${room.id} y 為顯式座標`);
      assert.equal(room.z, Number(live.z) || 0);
      assert.ok(Number.isFinite(room.x) && Number.isFinite(room.y), `${room.id} 座標有限`);
    }
    // 對應總覽：blocks／rooms／bounds／roomCount 與實際掛載一致
    assert.ok(d.overview, `${r.key} 應附 overview`);
    assert.equal(d.overview.title, r.title);
    assert.equal(d.overview.kind, r.key);
    assert.equal(d.overview.blocks.length, r.blocks, `${r.key} 總覽板塊數 ${r.blocks}`);
    assert.equal(d.overview.rooms.length, r.rooms, `${r.key} 總覽房間數 ${r.rooms}`);
    assert.equal(d.overview.blocks.reduce((n, b) => n + b.roomCount, 0), r.rooms);
    for (const b of d.overview.blocks) {
      assert.ok(String(b.id).startsWith(r.prefix), `${r.key} block ${b.id}`);
      assert.ok(b.name && b.short && b.levels, `${r.key} block ${b.id} 名稱／等級文案`);
      assert.ok(b.roomCount > 0, `${r.key} block ${b.id} roomCount`);
      assert.ok(b.bounds && ['x0', 'x1', 'y0', 'y1'].every((k) => Number.isFinite(b.bounds[k])), `${r.key} block ${b.id} bounds`);
      assert.ok(b.bounds.x1 >= b.bounds.x0 && b.bounds.y1 >= b.bounds.y0);
    }
    for (const room of d.overview.rooms) {
      assert.ok(room.zone.startsWith(r.prefix));
      assert.ok(room.name && Number.isFinite(room.x) && Number.isFinite(room.y));
    }
    // 板塊歸屬：目前房間所在 zone 在對應總覽 blocks 內（client 總覽高亮 current block）
    assert.ok(d.overview.blocks.some((b) => b.id === p.room().zone), `${r.key} 總覽應含目前板塊 ${p.room().zone}`);
  }
});

test('v129 ui 三界總覽函式：renjieOverview／xianjieOverview／lingjieOverview 存在且板塊數正確', () => {
  const w = makeWorld(PURE);
  const ui = w.d.ui;
  for (const fn of ['renjieOverview', 'xianjieOverview', 'lingjieOverview']) {
    assert.equal(typeof ui[fn], 'function', `ui.${fn} 應存在`);
  }
  assert.equal(ui.renjieOverview().blocks.length, 13);
  assert.equal(ui.renjieOverview().rooms.length, 287);
  assert.equal(ui.xianjieOverview().blocks.length, 16);
  assert.equal(ui.xianjieOverview().rooms.length, 459);
  assert.equal(ui.lingjieOverview().blocks.length, 14);
  assert.equal(ui.lingjieOverview().rooms.length, 369);
});

test('v129 web/client.js 靜態：總覽不殘留靈界、總覽 title 動態、師門大界分頁比對、三界 explicit 地圖與快捷列切換', async () => {
  const client = await fs.readFile(new URL('../web/client.js', import.meta.url), 'utf8');
  // 1) 切回人界／仙界（或舊世界無總覽）清掉靈界總覽殘留
  assert.ok(client.includes('M.overviewData = d?.overview || null'), 'overviewData 應為 d?.overview || null');
  assert.ok(client.includes('if (!M.overviewData) M.overview = false;'), '無總覽時收合總覽狀態');
  // 2) 三界 explicit-2d 座標（房間 x,y）與 client 端 layout 記錄
  assert.ok(client.includes('M.layout = d?.layout'));
  assert.ok(client.includes('explicit-2d'), 'client 註記支援 explicit-2d 三界地圖');
  // 3) 總覽 button title 依當前位面總覽圖動態產生，不再寫死靈界／八板塊
  assert.ok(client.includes("ovBtn.title = overviewOn ? '回到目前板塊的 2D／垂直地圖' : (M.overviewData ? `切換${ovTitle}（${ovBlocks} 大板塊）` : '切換板塊總覽圖')"));
  assert.ok(client.includes("const ovTitle = M.overviewData?.title || '板塊總覽圖'"));
  assert.equal(client.includes('切換靈界八板塊總覽圖'), false, '不得殘留舊八板塊 title');
  assert.equal(client.includes('切換靈界十二板塊總覽圖'), false, '不得寫死靈界十二板塊 title');
  assert.equal(client.includes('靈界總覽圖'), false, '不得以靈界總覽圖作三界 fallback');
  // 4) renderSects 以完整大界名比對世界分頁（兼容舊字串缺「傳」字）
  assert.ok(client.includes("const normWorld = (s) => String(s || '').replace(/^凡人修仙(?:傳)?・/, '凡人修仙傳・')"));
  assert.ok(client.includes('const worldTab = (name) =>'));
  assert.ok(client.includes('sectTab = d.here ? worldTab(d.here) : \'joined\''));
  // 5) 底部快捷列依 room.zone 前綴切換三界按鈕組
  assert.ok(client.includes('function setQuickPlane(zone)'));
  // U-09：d.zone 是顯示名稱，位面判斷要用區域代號 d.area
  assert.ok(client.includes('setQuickPlane(d.area || d.zone)'));
  for (const prefix of ["z.startsWith('w-renjie-')", "z.startsWith('w-xianjie-')", "z.startsWith('w-lingjie-')"]) {
    assert.ok(client.includes(prefix), `快捷列應辨識 ${prefix}`);
  }
  assert.ok(client.includes("chips.querySelectorAll('[data-plane]')"));
});

test('v129 web/fanren.html 靜態：三界快捷按鈕組（data-plane＋data-cmd）、總覽 title 通用、登入舞台文案保留', async () => {
  const html = await fs.readFile(new URL('../web/fanren.html', import.meta.url), 'utf8');
  assert.match(html, /id="chips"[^>]*data-plane="lingjie"/);
  const GROUPS = {
    renjie: ['guide renjie', 'quest', 'fabao', 'flame', 'quhun', 'lingjie renjie'],
    lingjie: ['guide lingjie', 'guide sects', 'guide jingzhe', 'guide wash', 'guide maliang', 'blood list', 'lingjie'],
    xianjie: ['guide xianjie', 'mask', 'lingjie xianjie story', 'lingjie xianjie status'],
  };
  for (const [plane, cmds] of Object.entries(GROUPS)) {
    for (const cmd of cmds) {
      assert.ok(html.includes(`data-plane="${plane}" data-cmd="${cmd}"`), `fanren.html 缺 ${plane} 組按鈕 data-cmd="${cmd}"`);
    }
  }
  // 登入舞台／未入界預設顯示靈界組；人界／仙界組初始隱藏，入界後由 client.js 切換
  for (const [plane, cmd] of [['renjie', 'guide renjie'], ['xianjie', 'guide xianjie']]) {
    assert.match(html, new RegExp(`data-plane="${plane}" data-cmd="${cmd}" hidden`), `${plane} 組初始應隱藏`);
  }
  assert.doesNotMatch(html, /data-plane="lingjie" data-cmd="guide lingjie" hidden/, '靈界組初始應顯示');
  // 人界文案含南宮婉・虛天／本命法寶／靈火（五色寒焰）；仙界含無常盟／仙界劇情／道祖境界
  for (const text of ['人界總覽', '南宮婉・虛天', '本命法寶', '五色寒焰', '靈界總覽', '二十二勢力', '驚蟄十二變', '洗靈池', '馬良戰前', '真血血譜', '靈界狀態', '仙界總覽', '無常盟', '仙界劇情', '道祖境界']) {
    assert.ok(html.includes(`>${text}</button>`), `fanren.html 應含快捷按鈕文案「${text}」`);
  }
  // 總覽按鈕靜態 title 改通用（動態由 client.js 依位面覆寫）
  assert.match(html, /id="map-overview"[^>]*title="切換板塊總覽圖"/);
  assert.equal(html.includes('切換靈界八板塊總覽圖'), false);
  assert.equal(html.includes('切換靈界十二板塊總覽圖'), false);
  // 登入舞台三界星圖文案仍保留（13 區 287 房／14 區 369 房／16 區 459 房）
  for (const text of ['凡人修仙・三界星圖', '13 區 287 房', '14 區 369 房', '16 區 459 房']) {
    assert.ok(html.includes(text), `fanren.html 應保留舞台文案「${text}」`);
  }
  // fanren-login.js 舞台腳本仍在，且不另寫硬編板塊數與現行疆域衝突
  const login = await fs.readFile(new URL('../web/fanren-login.js', import.meta.url), 'utf8');
  assert.ok(login.includes('三界星圖'));
  for (const stale of ['8 板塊', '八板塊', '9 板塊', '11 板塊 168', '234 房']) {
    assert.equal(login.includes(stale), false, `fanren-login.js 不應殘留舊疆域「${stale}」`);
  }
});
