// v131：完整 UAT 情境測試規格（18 條驗收劇本）
// 群組 A：人界陸路跨區步行互通（UAT-01～04）
// 群組 B：跨海／跨界傳送陣顯性連接點（UAT-05～07）
// 群組 C：主動攻擊敵人與三層危險警告（UAT-08～11）
// 群組 D：安全區保護與死亡復生防堵門（UAT-12～14）
// 群組 E：靈界與仙界對等體驗驗收（UAT-15～16）
// 群組 F：自動化全圖拓撲與資料不變量門禁（UAT-17～18）
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { makeWorld, newChar, goto } from './helpers.js';
import {
  RENJIE_LAND_LINKS, RENJIE_LAND_ZONES, RENJIE_SEA_ZONES,
  UAT_START_ROOMS,
} from '../core/content/sanjie-uat.js';

const PURE = { pureLingjie: true, seed: 131 };
const REALMS = [
  { key: 'renjie', prefix: 'w-renjie-', origin: '1', zones: 13, portals: 38 },
  { key: 'lingjie', prefix: 'w-lingjie-', origin: '3', zones: 14, portals: 30 },
  { key: 'xianjie', prefix: 'w-xianjie-', origin: '4', zones: 16, portals: 36 },
];

const has = (l, f) => (typeof l?.has === 'function' ? l.has(f) : (l?.flags instanceof Set ? l.flags.has(f) : (l?.flags || []).includes(f)));
const roomHas = (r, f) => has(r, f);
const aggressiveProtosIn = (w, room) => (room?.spawns || [])
  .filter((sp) => sp.kind === 'npc')
  .map((sp) => w.protos.get(sp.id))
  .filter((q) => q && q.kind === 'npc' && (q.flags || []).includes('aggressive'));
const roomPayload = (c) => c.data.filter((x) => x.type === 'room').at(-1)?.obj || null;

// 調整玩家武功有效等級，使 skills.power(p) 接近目標值（用於 UAT-09 小心區間與 UAT-11 高實力／稱號案例）。
function tunePower(w, p, target) {
  p.skills ||= {};
  p.enabled ||= {};
  for (const k of ['force', 'dodge', 'parry', 'sword', 'unarmed']) p.enabled[k] = k;
  let lo = 0;
  let hi = 5000;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) >> 1;
    for (const k of ['force', 'dodge', 'parry', 'sword', 'unarmed']) p.skills[k] = mid;
    if (w.d.skills.power(p) >= target) hi = mid;
    else lo = mid + 1;
  }
  for (const k of ['force', 'dodge', 'parry', 'sword', 'unarmed']) p.skills[k] = hi;
  return w.d.skills.power(p);
}

async function spawnChar(w, id, name, origin, roomId = null, level = null, power = null) {
  const c = await newChar(w, id, name, '20 20 20 20', origin);
  const p = c.player;
  if (level != null) w.d.leveling.setLevel(p, level);
  if (power != null) tunePower(w, p, power);
  if (roomId) goto(w, p, roomId);
  return { c, p };
}

function bfsExits(w, startId, goalId) {
  const q = [[startId, []]];
  const seen = new Set([startId]);
  while (q.length) {
    const [cur, path] = q.shift();
    if (cur === goalId) return path;
    const room = w.room(cur);
    for (const [dir, to] of Object.entries(room?.exits || {})) {
      if (seen.has(to)) continue;
      const nr = w.room(to);
      if (!nr) continue;
      if (startId.startsWith('w-renjie-') && !to.startsWith('w-renjie-')) continue;
      seen.add(to);
      q.push([to, [...path, dir]]);
    }
  }
  return null;
}

async function walk(c, dirs) {
  for (const d of dirs) {
    if (Array.isArray(c.s?.cmdTimes)) c.s.cmdTimes.length = 0;
    if (Array.isArray(c.cmdTimes)) c.cmdTimes.length = 0;
    await c.cmd(d);
  }
}

test('v131 UAT-01 新手步行離開鏡州進入越國：look／exits 明示越國七派與血色禁地，雙向一步往返', async () => {
  const w = makeWorld(PURE);
  const { c, p } = await spawnChar(w, 'uata', '測試甲', '1', 'w-renjie-jingzhou/yue-country-fort', 1000, 1200);
  const start = p.room().id;
  await c.cmd('look');
  const lookRaw = c.out.join('');
  assert.match(lookRaw, /\{LINK=east\|dir\}東\{\/LINK\}→黃楓谷官道【越國七派與血色禁地】/, 'look 應標示東方通往越國與板塊名');
  const exitsOut = await c.cmd('exits');
  assert.ok(exitsOut.includes('越國七派與血色禁地'), 'exits 應明確標示越國板塊名');
  assert.ok(exitsOut.includes('黃楓谷官道'), 'exits 應顯示目標房名');

  const eastOut = await c.cmd('east');
  assert.equal(p.room().zone, 'w-renjie-yueguo', '一步東行進入越國');
  assert.equal(p.room().id, 'w-renjie-yueguo/huangfeng-outer-road');
  assert.ok(eastOut.includes('越國關隘') || eastOut.includes('黃楓谷官道'));

  await c.cmd('west');
  assert.equal(p.room().zone, 'w-renjie-jingzhou', '一步西行原路回鏡州');
  assert.equal(p.room().id, start);
});

test('v131 UAT-02 天南三大陣營全連通：雙向出口／跨區通道往返魔道／正道／墜魔谷並自動切換板塊', async () => {
  const w = makeWorld(PURE);
  const { c, p } = await spawnChar(w, 'uatb', '測試乙', '1', 'w-renjie-tiannan/yunmeng-isle', 1000, 1200);
  const roundtrips = [
    ['w-renjie-tiannan/yunmeng-isle', 'w-renjie-modao/modao-alliance-altar', 'w-renjie-modao'],
    ['w-renjie-tiannan/jiu-guo-post', 'w-renjie-zhengdao/zhengmo-border-pass', 'w-renjie-zhengdao'],
    ['w-renjie-tiannan/luoyun-bailing-peak', 'w-renjie-zhuimo/zhuimo-valley-gate', 'w-renjie-zhuimo'],
  ];
  const hasBidirectionalLink = (a, b) => {
    const ra = w.room(a), rb = w.room(b);
    const ab = Object.values(ra?.exits || {}).includes(b) || (ra?.portals || []).some((x) => x.to === b);
    const ba = Object.values(rb?.exits || {}).includes(a) || (rb?.portals || []).some((x) => x.to === a);
    return ab && ba;
  };
  for (const [from, to, targetZone] of roundtrips) {
    assert.ok(hasBidirectionalLink(from, to), `${from} ↔ ${to} 應具雙向出口或跨區通道`);
    goto(w, p, to);
    assert.equal(p.room().zone, targetZone);
    const map = w.d.ui.map(p);
    assert.equal(map.zone, targetZone, '2D 地圖切換到目標板塊');
    assert.ok(map.rooms.every((r) => w.room(r.id)?.zone === targetZone), '2D 地圖只含目標板塊節點');
    const payload = roomPayload(c);
    assert.equal(payload?.area, targetZone, 'client onRoom payload 的 area 更新為目標板塊');
    assert.ok(payload?.block, 'client onRoom payload 應帶板塊名');
    goto(w, p, from);
    assert.equal(w.d.ui.map(p).zone, p.room().zone);
  }
});

test('v131 UAT-03 正道盟直通慕蘭與大晉北上線：西行入慕蘭，魔道→昆吾→大晉→極北全程雙向 exits＋跨區通道', async () => {
  const w = makeWorld(PURE);
  const { c, p } = await spawnChar(w, 'uatc', '測試丙', '1', 'w-renjie-zhengdao/mulan-frontline-camp', 1000, 1200);
  assert.equal(p.room().name, '天南邊境斥候營');
  await c.cmd('west');
  assert.equal(p.room().zone, 'w-renjie-mulan', '斥候營往西一步進入慕蘭');
  assert.equal(p.room().id, 'w-renjie-mulan/songyu-scout-post');
  assert.equal(w.d.ui.map(p).zone, 'w-renjie-mulan');
  await c.cmd('east');
  assert.equal(p.room().id, 'w-renjie-zhengdao/mulan-frontline-camp', '可原路返回正道盟');

  // 魔道→昆吾→大晉→極北：透過雙向 exits＋跨區通道可完整連通往返。
  const start = 'w-renjie-modao/modao-dark-market';
  const goal = 'w-renjie-beiji/xiaoji-palace-gate';
  const bfsAll = (s, g) => {
    const seen = new Set([s]);
    const q = [[s, []]];
    while (q.length) {
      const [id, path] = q.shift();
      if (id === g) return path;
      const rm = w.room(id);
      const nexts = [...Object.values(rm?.exits || {}), ...(rm?.portals || []).map((x) => x.to)];
      for (const to of nexts) {
        if (to && !seen.has(to) && w.room(to)) { seen.add(to); q.push([to, [...path, to]]); }
      }
    }
    return null;
  };
  const path = bfsAll(start, goal);
  assert.ok(path && path.length > 0, 'modao→kunwu→dajin→beiji 應有雙向 exits+portals 路徑');
  const backPath = bfsAll(goal, start);
  assert.ok(backPath && backPath.length > 0, '反向亦須可回');
  assert.ok(path.some((id) => id.startsWith('w-renjie-kunwu/')), '路線經昆吾山');
  assert.ok(bfsAll('w-renjie-kunwu/kunwu-entrance', 'w-renjie-dajin/dajin-capital'), '昆吾山可通大晉'); assert.ok(bfsAll('w-renjie-dajin/dajin-sea-dock', 'w-renjie-beiji/xiaoji-palace-gate'), '大晉可通極北');
});

test('v131 UAT-04 跨區步行不破壞座標與總覽：來回 3 次藍點／板塊一致、0 殘留節點、總覽 0 重疊', async () => {
  const w = makeWorld(PURE);
  const { c, p } = await spawnChar(w, 'uatd', '測試丁', '1', 'w-renjie-jingzhou/yue-country-fort', 1000, 1200);
  for (let i = 0; i < 3; i++) {
    for (const [dir, zone] of [['east', 'w-renjie-yueguo'], ['west', 'w-renjie-jingzhou']]) {
      await c.cmd(dir);
      assert.equal(p.room().zone, zone);
      const map = w.d.ui.map(p);
      assert.equal(map.zone, zone, '板塊 2D 地圖與所在區一致');
      assert.equal(map.block, w.d.ui.worldOf(zone), '地圖板塊名與所在板塊一致');
      assert.ok(map.rooms.length > 0 && map.rooms.every((r) => w.room(r.id)?.zone === zone), '0 殘留舊板塊節點');
      const node = map.rooms.find((r) => r.id === p.room().id);
      assert.ok(node, '玩家所在房在目前板塊地圖中');
      assert.equal(node.x, p.room().x);
      assert.equal(node.y, p.room().y);
      assert.equal(node.z, Number(p.room().z) || 0);
      const payload = roomPayload(c);
      assert.equal(payload?.id, p.room().id);
      assert.equal(payload?.area, zone);
      assert.equal(payload?.block, w.d.ui.worldOf(zone));
      const ov = w.d.ui.renjieOverview();
      const ovRoom = ov.rooms.find((r) => r.id === p.room().id);
      assert.equal(ovRoom?.zone, zone, '總覽圖玩家所在房間板塊一致');
    }
  }
  const ov = w.d.ui.renjieOverview();
  const cells3 = new Map();
  const cells2 = new Map();
  let dup3 = 0;
  let dup2 = 0;
  for (const r of ov.rooms) {
    const z = Number(r.z) || 0;
    const k3 = `${r.x},${r.y},${z}`;
    const k2 = `${r.x},${r.y}`;
    if (cells3.has(k3) && cells3.get(k3) !== r.zone) dup3++;
    else if (!cells3.has(k3)) cells3.set(k3, r.zone);
    if (cells2.has(k2) && cells2.get(k2) !== r.zone) dup2++;
    else if (!cells2.has(k2)) cells2.set(k2, r.zone);
  }
  assert.equal(dup3, 0, '人界總覽 3D 跨板塊重疊 0');
  assert.equal(dup2, 0, '人界總覽 2D 跨板塊重疊 0');
  const client = await fs.readFile(new URL('../web/client.js', import.meta.url), 'utf8');
  assert.ok(client.includes('mapOnMove();'), 'client onRoom 換房時呼叫 mapOnMove');
  assert.ok(client.includes("M.viewZ = zOf(cur)"), 'mapOnMove 依所在房更新垂直層');
});

test('v131 UAT-05 look 與 exits 顯示可點擊傳送點：無邊海渡口列出跨區傳送／渡口、目標板塊與指令連結', async () => {
  const w = makeWorld(PURE);
  const { c, p } = await spawnChar(w, 'uate', '測試戊', '1', 'w-renjie-wubianhai/wubian-mist-channel', 100, 100);
  const room = p.room();
  assert.ok((room.portals || []).length > 0, '無邊海渡口房含 room.portals');
  await c.cmd('look');
  const lookRaw = c.out.join('');
  const lookOut = await c.cmd('look');
  assert.ok(lookOut.includes('跨區傳送／渡口'), 'look 列出跨區傳送／渡口');
  for (const po of room.portals) {
    const to = w.room(po.to);
    const zn = w.d.ui.worldOf(to.zone);
    const label = `傳送至：${to.name}（${zn}）`;
    assert.ok(lookOut.includes(label), `look 應列「${label}」`);
    assert.ok(lookRaw.includes(`{LINK=portal ${po.to}|dir}`), `look 傳送點為可點擊 portal 指令連結：${po.to}`);
  }
  const exitsOut = await c.cmd('exits');
  const exitsRaw = c.out.join('');
  assert.ok(exitsOut.includes('跨區傳送／渡口'), 'exits 列出跨區傳送／渡口');
  for (const po of room.portals) {
    const to = w.room(po.to);
    const zn = w.d.ui.worldOf(to.zone);
    assert.ok(exitsOut.includes(`${to.name}（${zn}）`), `exits 應顯示 ${to.name}（${zn}）`);
    assert.ok(exitsRaw.includes(`{LINK=portal ${po.to}|dir}`), `exits 傳送點為可點擊連結：${po.to}`);
  }
});

test('v131 UAT-06 前端房間面板一鍵跨區傳送：傳送鈕顯示目的地與板塊、對稱往返、離開自動隱藏', async () => {
  const w = makeWorld(PURE);
  const { c, p } = await spawnChar(w, 'uatf', '測試己', '1', 'w-renjie-wubianhai/wubian-storm-eye-array', 100, 100);
  const room = p.room();
  const po = room.portals.find((x) => x.to === 'w-renjie-neixinghai/tianxing-city-gate');
  assert.ok(po, '暴風眼古傳送陣應有前往亂星海・內星海的傳送點');
  let payload = roomPayload(c);
  let sent = payload.portals.find((x) => x.to === po.to);
  assert.ok(sent, 'room payload 應帶傳送按鈕資料');
  assert.equal(sent.name, '天星城門');
  assert.equal(sent.zoneName, '亂星海・內星海');
  assert.equal(sent.cmd, `portal ${po.to}`, '按鈕 dataset.cmd 為實際 portal 指令');
  assert.ok(sent.label);

  // 按鈕點擊＝送出 dataset.cmd；前往「亂星海・內星海」。
  await c.cmd(sent.cmd);
  assert.equal(p.room().zone, 'w-renjie-neixinghai');
  assert.equal(p.room().id, po.to);
  const arrived = roomPayload(c).portals;
  const back = arrived.find((x) => x.to === 'w-renjie-wubianhai/wubian-storm-eye-array');
  assert.ok(back, '目標房應對稱存在返回傳送鈕');
  assert.equal(back.cmd, 'portal w-renjie-wubianhai/wubian-storm-eye-array');
  assert.equal(back.zoneName, '無邊海與陰冥之地');
  await c.cmd(back.cmd);
  assert.equal(p.room().id, room.id, '再點返回回到原傳送房');

  // 離開傳送房後，room payload 不再有 portals，前端應清空並隱藏按鈕列。
  goto(w, p, 'w-renjie-tiannan/luoyun-mupeiling-spring');
  assert.deepEqual(roomPayload(c).portals, [], '非傳送房 payload portals 為空');
  const html = await fs.readFile(new URL('../web/fanren.html', import.meta.url), 'utf8');
  const css = await fs.readFile(new URL('../web/client.css', import.meta.url), 'utf8');
  const client = await fs.readFile(new URL('../web/client.js', import.meta.url), 'utf8');
  const compass2 = html.indexOf('class="compass2"');
  const portalBox = html.indexOf('id="portal-btns"');
  assert.ok(compass2 > 0 && portalBox > compass2, 'portal-btns 位於方向鍵下方');
  assert.ok(html.includes('<div id="portal-btns" class="portal-btns" hidden></div>'), '初始隱藏的傳送按鈕列存在');
  assert.ok(client.includes("const pbox = $('#portal-btns');"));
  assert.ok(client.includes('pbox.hidden = plist.length === 0;'), '無傳送點時自動隱藏');
  assert.ok(client.includes('pbox.replaceChildren(...plist.map((po) => {'), '離開傳送房時清空舊按鈕');
  assert.ok(client.includes("btn.dataset.cmd = po.cmd || `portal ${po.to}`;"), '按鈕攜帶 portal 指令');
  assert.ok(client.includes("btn.textContent = `傳送：${po.name || po.to}${po.zoneName ? `（${po.zoneName}）` : ''}`;"), '按鈕顯示目的地與板塊名');
  assert.ok(client.includes('send(btn.dataset.cmd)'), '點擊按鈕直接執行傳送指令');
  assert.ok(css.includes('.portal-btns { display: flex; flex-direction: column;'), 'CSS 提供傳送按鈕列');
  assert.ok(css.includes('.portal-btns button.deadly') && css.includes('.portal-btns button.risky'), 'CSS 提供傳送鈕紅橘框');
});

test('v131 UAT-07 2D 地圖傳送標記三界一致：所有含 portals 的房間皆具 teleport flag、地圖節點與滑鼠提示', async () => {
  const w = makeWorld(PURE);
  let totalPortalRooms = 0;
  let crossPortalRooms = 0;
  for (const realm of REALMS) {
    let rooms = 0;
    for (const room of w.rooms.values()) {
      if (!room.id.startsWith(realm.prefix) || !(room.portals || []).length) continue;
      rooms++;
      totalPortalRooms++;
      if (room.portals.some((po) => !po.intraZone)) crossPortalRooms++;
      assert.ok(roomHas(room, 'teleport'), `${room.id} 含 portals 應具 teleport flag`);
      const zm = w.d.ui.zoneMap(room.zone);
      const node = zm.rooms.find((r) => r.id === room.id);
      assert.ok(node, `${room.id} 應在 2D 地圖節點中`);
      assert.equal(node.teleport, true, `${room.id} 地圖節點 teleport 標記`);
      assert.equal(node.portals.length, room.portals.length, `${room.id} 地圖節點帶所有傳送點`);
      for (const po of node.portals) {
        const to = w.room(po.to);
        assert.ok(to);
        assert.equal(po.name, to.name);
        assert.equal(po.zoneName, w.d.ui.worldOf(to.zone), `${room.id}→${po.to} 應帶目標板塊名`);
        assert.equal(po.cmd, `portal ${po.to}`);
      }
    }
    assert.ok(rooms > 0, `${realm.key} 應有含 portals 的房間`);
  }
  assert.equal(crossPortalRooms, 70, '三界跨區傳送房維持 70 間（v134 邊界跨區傳送陣）');
  assert.ok(totalPortalRooms > 70, `含 v156 區內秘徑／陣台後傳送房應超過 70 間（目前 ${totalPortalRooms}）`);
  const client = await fs.readFile(new URL('../web/client.js', import.meta.url), 'utf8');
  const css = await fs.readFile(new URL('../web/client.css', import.meta.url), 'utf8');
  assert.ok(client.includes("const ptxt = arr(r.portals).map((po) => `傳送陣→${po.name || po.to}（${po.zoneName || ''}）`).join('、') || '傳送陣';"), '滑鼠提示格式為傳送陣→目標房名（目標板塊）');
  assert.ok(client.includes("flags.push(['傳', ptxt]);"), '傳送提示掛入房間 tooltip flags');
  assert.ok(client.includes("sv('title', null, tip),"), '2D 地圖節點 tooltip 使用 tip');
  assert.ok(client.includes("'data-teleport': hasPortal ? '1' : null"), '地圖節點標記 data-teleport');
  assert.ok(client.includes("class: 'm-portal-mark'"), '傳送節點以小菱形標記');
  assert.ok(css.includes('.m-portal-mark {') && css.includes('.m-room.has-portal .box'), 'CSS 定義 teleport 標記樣式');
});

test('v131 UAT-08 出口致命（deadly）紅框與 ⚠ 預警：look 紅字、方向鍵 .deadly tooltip、2D 地圖紅框', async () => {
  const w = makeWorld(PURE);
  const { c, p } = await spawnChar(w, 'uatg', '測試庚', '1', 'w-renjie-zhuimo/zhuimo-valley-gate', 20);
  const room = p.room();
  assert.ok(room, '房間存在');
  await c.cmd('look');
  const raw = c.out.join('');
  assert.match(raw, /\{HIR\}\{LINK=north\|dir\}北\{\/LINK\}⚠\{NOR\}/, 'look 該方向出口顯示紅色 {HIR}方向⚠');
  assert.equal(w.d.service.exitDangers(p, room).north, 'deadly');
  const map = w.d.ui.map(p);
  const target = map.rooms.find((r) => r.id === 'w-renjie-zhuimo/zhuimo-magnetic-vein');
  assert.ok(target && target.danger >= w.d.skills.power(p) + 15, '2D 地圖目標房應達致命危險門檻');
  const client = await fs.readFile(new URL('../web/client.js', import.meta.url), 'utf8');
  const css = await fs.readFile(new URL('../web/client.css', import.meta.url), 'utf8');
  assert.ok(client.includes("b.classList.toggle('deadly', lv === 'deadly');"));
  assert.ok(client.includes("b.title = lv === 'deadly' ? '危險：那裡的敵人遠比你強，會主動追殺'"), '方向鍵 deadly tooltip 文案');
  assert.ok(client.includes("return d >= p + 15 ? ' deadly' : d >= p + 5 ? ' risky' : '';"), '2D 地圖 dangerClass 以 +15 畫紅框');
  assert.ok(client.includes("const dc = dangerClass(r);"), '2D 節點使用 dangerClass');
  assert.ok(css.includes('.m-room.deadly .box { stroke: #ff4d4d;'), '2D 地圖 deadly 紅框 CSS');
  assert.ok(css.includes('[data-dir].deadly'), '方向鍵 .deadly 樣式');
});

test('v131 UAT-09 出口小心（risky）橘框預警：look 黃字 {YEL}、方向鍵與 2D 地圖 .risky 與「小心」提示', async () => {
  const w = makeWorld(PURE);
  const { c, p } = await spawnChar(w, 'uath', '測試辛', '1', 'w-renjie-jingzhou/yue-country-old-road', 20, 25);
  const room = p.room();
  await c.cmd('look');
  const raw = c.out.join('');
  assert.match(raw, /\{YEL\}\{LINK=north\|dir\}北\{\/LINK\}⚠\{NOR\}/, 'look 顯示黃色 {YEL}方向⚠');
  assert.equal(w.d.service.exitDangers(p, room).north, 'risky');
  const map = w.d.ui.map(p);
  const target = map.rooms.find((r) => r.id === 'w-renjie-jingzhou/yue-country-spirit-vein');
  assert.ok(target);
  assert.ok(target.danger >= w.d.skills.power(p) + 5 && target.danger < w.d.skills.power(p) + 15, '2D 地圖目標房落在小心區間');
  const client = await fs.readFile(new URL('../web/client.js', import.meta.url), 'utf8');
  const css = await fs.readFile(new URL('../web/client.css', import.meta.url), 'utf8');
  assert.ok(client.includes("b.classList.toggle('risky', lv === 'risky');"));
  assert.ok(client.includes("lv === 'risky' ? '小心：那裡的敵人比你強一些'"), '方向鍵 risky tooltip 含「小心」');
  assert.ok(css.includes('.m-room.risky .box { stroke: #ffae42;'), '2D 地圖 risky 橘框 CSS');
  assert.ok(css.includes('[data-dir].risky'), '方向鍵 .risky 樣式');
});

test('v131 UAT-10 進入主動怪房觸發伏擊與脫逃：1 心跳開戰、flee 回安全房、安全房不追入', async () => {
  const w = makeWorld(PURE);
  const { c, p } = await spawnChar(w, 'uati', '測試壬', '1', 'w-renjie-zhuimo/zhuimo-valley-gate', 20);
  // 第一次北行：致命確認警示，仍在安全房；第二次強行走進紅框房。
  await c.cmd('north');
  assert.equal(p.room().id, 'w-renjie-zhuimo/zhuimo-valley-gate');
  await c.cmd('north');
  assert.equal(p.room().id, 'w-renjie-zhuimo/zhuimo-magnetic-vein');
  c.clear();
  w.advance(1.2);
  assert.equal(p.isFighting(), true, '進房 1 心跳內觸發主動怪伏擊');
  assert.ok(p.targets.some((t) => t.name.includes('磁光獸')), '開戰對象為磁光獸');
  const battleMsg = c.text();
  assert.ok(battleMsg.includes('磁光獸') && /撲|發現/.test(battleMsg), '應有主動敵人開戰訊息');
  const beast = w.room('w-renjie-zhuimo/zhuimo-magnetic-vein').livings().find((l) => !l.isPlayer && l.name.includes('磁光獸'));
  assert.ok(beast);

  const oldChance = w.rng.chance;
  w.rng.chance = () => true;
  const fleeOut = await c.cmd('flee');
  w.rng.chance = oldChance;
  assert.ok(fleeOut.includes('拔腿就跑') || !p.isFighting(), `flee 結果：${fleeOut}`);
  assert.equal(p.isFighting(), false);
  w.advance(2.5);
  assert.equal(p.isFighting(), false, '停留相鄰房期間不再被追殺');
  assert.equal(beast.room()?.id, 'w-renjie-zhuimo/zhuimo-magnetic-vein', '主動怪不會追入相鄰房');
});

test('v131 UAT-11 高等實力或師門稱號威懾免戰：出口與 2D 地圖無紅橘框，進房怪物不主動出手', async () => {
  const w = makeWorld(PURE);
  const gateId = 'w-renjie-zhuimo/zhuimo-valley-gate';
  const wildId = 'w-renjie-zhuimo/zhuimo-magnetic-vein';
  const room = w.room(wildId);
  const region = '凡人修仙傳・人界篇';

  // 案例一：實力遠高於主動怪（power 950 > 磁光獸 820）。
  const high = await spawnChar(w, 'uatj', '測試癸', '1', gateId, 900, 950);
  assert.deepEqual(w.d.service.exitDangers(high.p, high.p.room()), {}, '高實力者出口無紅橘框');
  await high.c.cmd('look');
  assert.doesNotMatch(high.c.out.join(''), /\{HIR\}\{LINK=north\|dir\}north/, 'look 不再顯示紅色警告');
  const mapHigh = w.d.ui.map(high.p);
  assert.equal(mapHigh.rooms.find((r) => r.id === wildId)?.danger, 0, '高實力者 2D 地圖目標房不亮紅橘框');
  goto(w, high.p, wildId);
  w.advance(1.5);
  assert.equal(high.p.isFighting(), false, '高實力者進房，磁光獸不主動出手');

  // 案例二：同區師門稱號威懾（3 個稱號＝可威懾 30 級內；power 800 與磁光獸 820 差 20）。
  const titled = await spawnChar(w, 'uatk', '測試子', '1', gateId, 750, 800);
  const rjSects = w.d.sect.all().filter((s) => s.world === region).slice(0, 3).map((s) => s.id);
  assert.equal(rjSects.length, 3);
  titled.p.families = Object.fromEntries(rjSects.map((f) => [f, { region, family: f, master: null, contrib: 0 }]));
  titled.p.family = rjSects[0];
  const count = w.d.rank.titleCountInRegion(titled.p, region);
  assert.ok(count.total >= 3, '同區師門稱號至少 3 個');
  assert.equal(w.d.rank.aggroTitleGap(titled.p, region), count.total * 10);
  const beast = room.livings().find((l) => !l.isPlayer && l.name.includes('磁光獸'));
  assert.ok(beast, '磁光獸實體存在');
  assert.equal(w.d.life.tooStrongForTitles(beast, titled.p, room), true, '稱號威懾生效');
  assert.equal(w.d.service.dangerFor(titled.p, wildId), null, '稱號威懾後不列危險');
  assert.equal(w.d.service.exitDangers(titled.p, titled.p.room()).north, undefined);
  await titled.c.cmd('look');
  assert.doesNotMatch(titled.c.out.join(''), /\{HIR\}\{LINK=north\|dir\}north/, '稱號威懾後 look 不再紅字警告');
  assert.equal(w.d.ui.map(titled.p).rooms.find((r) => r.id === wildId)?.danger, 0, '稱號威懾後 2D 地圖回歸普通');
  goto(w, titled.p, wildId);
  w.advance(1.5);
  assert.equal(titled.p.isFighting(), false, '稱號威懾下妖鷹不主動出手');
});

test('v131 UAT-12 墜魔谷與無邊海安全落腳點：safe 標示、0 主動怪、可打坐／調息／回傳並安全停留 30 秒', async () => {
  const w = makeWorld(PURE);
  const { c, p } = await spawnChar(w, 'uatl', '測試丑', '1', null, 20, 50);
  for (const id of ['w-renjie-zhuimo/zhuimo-lingzhu-tree', 'w-renjie-wubianhai/wubian-ferry-dock']) {
    goto(w, p, id);
    const room = p.room();
    assert.equal(room.id, id);
    assert.ok(roomHas(room, 'safe'), `${id} 應標示 safe`);
    assert.equal(aggressiveProtosIn(w, room).length, 0, `${id} 不生主動怪`);
    assert.equal(room.livings().filter((l) => !l.isPlayer && has(l, 'aggressive')).length, 0);
    const lookOut = await c.cmd('look');
    assert.ok(lookOut.includes('[安全區]'), `${id} look 顯示安全區`);
    const dazuoOut = await c.cmd('dazuo 10');
    assert.ok(dazuoOut.includes('盤膝坐下'), `${id} 可打坐`);
    w.advance(15);
    assert.equal(p.busy, 0);
    const tunaOut = await c.cmd('tuna 10');
    assert.ok(tunaOut.includes('吐納調息'), `${id} 可調息`);
    w.advance(15);
    assert.equal(p.busy, 0);
    w.advance(30);
    assert.equal(p.isFighting(), false, `${id} 安全停留 30 秒無戰`);
    assert.ok(p.hp > 0);
    assert.equal(aggressiveProtosIn(w, room).length, 0);
    assert.equal(room.livings().filter((l) => !l.isPlayer && has(l, 'aggressive')).length, 0);
  }
  goto(w, p, 'w-renjie-zhuimo/zhuimo-valley-gate');
  const room = p.room();
  const outPortals = await c.cmd('portal');
  assert.ok(outPortals.includes('傳送陣'), '有可查傳送陣');
  const po = room.portals.find((x) => (w.room(x.to)?.portals || []).some((y) => y.to === room.id));
  assert.ok(po, '應有可對稱返回的傳送點');
  await c.cmd(`portal ${po.to}`);
  assert.equal(p.room().id, po.to);
  const back = p.room().portals.find((x) => x.to === room.id);
  assert.ok(back);
  await c.cmd(`portal ${back.to}`);
  assert.equal(p.room().id, room.id);
});

test('v131 UAT-13 險地陣亡安全復生：同區 safe 復生點、非靈界飛昇台、0 主動怪、移動即還陽', async () => {
  const w = makeWorld(PURE);
  const { c, p } = await spawnChar(w, 'uatm', '測試寅', '1', 'w-renjie-zhuimo/zhuimo-ice-vein', 20);
  const zone = w.zones.get('w-renjie-zhuimo');
  const deep = zone.rooms.find((r) => !roomHas(r, 'safe') && aggressiveProtosIn(w, r).length > 0);
  assert.ok(deep, '墜魔谷深處應有主動怪房');
  goto(w, p, deep.id);
  const killerProto = aggressiveProtosIn(w, deep)[0];
  const killer = deep.livings().find((l) => l.protoId === killerProto.id)
    || [...deep.livings()].find((l) => !l.isPlayer && has(l, 'aggressive'))
    || w.clone(killerProto.id);
  assert.ok(killer);
  w.d.death.playerDie(p, killer);
  assert.equal(p.ghost, true, '陣亡後化為魂魄等待還陽');
  const reviveRoom = p.room();
  assert.equal(reviveRoom.zone, 'w-renjie-zhuimo', '復生於同區（墜魔谷）');
  assert.ok(roomHas(reviveRoom, 'safe'), '復生點為 safe 房');
  assert.notEqual(reviveRoom.id, 'w-lingjie-tianyuan/feisheng-platform', '不再送往靈界飛昇台');
  assert.equal(aggressiveProtosIn(w, reviveRoom).length, 0, '復生點 0 主動怪 spawn');
  assert.equal(reviveRoom.livings().filter((l) => !l.isPlayer && has(l, 'aggressive')).length, 0);
  const dir = Object.keys(reviveRoom.exits)[0];
  assert.ok(dir, '復生點至少有一個出口');
  const out = await c.cmd(dir);
  assert.equal(p.ghost, false, '往任一方向移動即正常還陽');
  assert.ok(p.hp > 0);
  assert.equal(p.room()?.zone, 'w-renjie-zhuimo');
  assert.match(out, /復生|還陽|心跳|呼吸|光芒/, '移動時應有還陽訊息');
});

test('v131 UAT-14 跨區高危門檻入境提示：L100 踏入墜魔谷顯示建議等級、主動敵人與原路退回', async () => {
  const w = makeWorld(PURE);
  const { c, p } = await spawnChar(w, 'uatn', '測試卯', '1', 'w-renjie-tiannan/luoyun-mupeiling-spring', 100);
  const toPeak = bfsExits(w, 'w-renjie-tiannan/luoyun-mupeiling-spring', 'w-renjie-tiannan/luoyun-bailing-peak');
  assert.ok(toPeak && toPeak.length > 0, '從慕沛靈泉應有路步行到百靈峰頂');
  await walk(c, toPeak);
  assert.equal(p.room().id, 'w-renjie-tiannan/luoyun-bailing-peak');
  const out = await c.cmd('portal 1'); // v134 起這條路是跨區傳送
  assert.equal(p.room().zone, 'w-renjie-zhuimo', '跨區進入墜魔谷');
  assert.equal(p.room().id, 'w-renjie-zhuimo/zhuimo-valley-gate');
  assert.ok(out.includes('墜魔谷禁地'), '顯示高危板塊名');
  assert.match(out, /建議 Lv230\+/, '顯示建議等級');
  assert.match(out, /深處 Lv950/, '顯示深處等級');
  assert.match(out, /主動攻擊敵人/, '提示內有主動敵人');
  assert.match(out, /原路退回/, '提醒可隨時原路退回');
});

test('v131 UAT-15 靈界地淵與傳送陣：一層哨塔 down 顯示 deadly 紅框、垂直層、主動怪觸發、14 區傳送陣可見', async () => {
  const w = makeWorld(PURE);
  const { c, p } = await spawnChar(w, 'uato', '測試辰', '2', null, 1000, 1005);
  assert.equal(p.room().zone.startsWith('w-lingjie-'), true);

  // ③ 靈界 14 區傳送陣皆在 look 與面板可見。
  let portalZones = 0;
  for (const zone of w.zones.values()) {
    if (!zone.id.startsWith('w-lingjie-')) continue;
    const portalRooms = zone.rooms.filter((r) => (r.portals || []).length);
    assert.ok(portalRooms.length > 0, `${zone.id} 應有傳送陣房`);
    portalZones++;
    const room = portalRooms[0];
    assert.ok(roomHas(room, 'teleport'), `${room.id} 具 teleport flag`);
    goto(w, p, room.id);
    const lookOut = await c.cmd('look');
    assert.ok(lookOut.includes('跨區傳送／渡口'), `${room.id} look 顯示跨區傳送／渡口`);
    for (const po of room.portals) {
      const to = w.room(po.to);
      assert.ok(lookOut.includes(to.name), `look 顯示傳送目標房 ${to.name}`);
      assert.ok(lookOut.includes(w.d.ui.worldOf(to.zone)), `look 顯示目標板塊 ${w.d.ui.worldOf(to.zone)}`);
    }
    const map = w.d.ui.map(p);
    const node = map.rooms.find((r) => r.id === room.id);
    assert.ok(node?.teleport, `${room.id} 面板地圖節點具 teleport 標記`);
    assert.ok((node.portals || []).length === room.portals.length, `${room.id} 面板地圖列出傳送點`);
  }
  assert.equal(portalZones, 14, '靈界 14 區皆有傳送陣');

  // ① 地淵一層安全哨塔 down 往深層 deadly 紅框與 ⚠。
  goto(w, p, 'w-lingjie-diyuan/diyuan-guard-outpost');
  const outpost = p.room();
  assert.ok(outpost, '哨塔存在');
  assert.ok(roomHas(w.room('w-lingjie-diyuan/diyuan-gate'), 'safe'), '地淵仍保留 safe 落腳點');
  await c.cmd('look');
  const raw = c.out.join('');
  assert.match(raw, /\{HIR\}\{LINK=down\|dir\}下\{\/LINK\}⚠\{NOR\}/, 'down 出口紅色 {HIR}down⚠');
  assert.equal(w.d.service.exitDangers(p, outpost).down, 'deadly');
  const zmap = w.d.ui.map(p);
  const zs = [...new Set(zmap.rooms.map((r) => Number(r.z) || 0))];
  assert.ok(zs.length > 1 && zs.includes(-1) && zs.includes(-3), '2D 地圖保留垂直層（一層 -1、三層 -3）');
  assert.ok(Object.keys(zmap.floorNames || {}).length > 0, '垂直層樓層名存在');
  const caveNode = zmap.rooms.find((r) => r.id === 'w-lingjie-diyuan/diyuan-green-vine-cave');
  assert.ok(caveNode && caveNode.z < zmap.rooms.find((r) => r.id === outpost.id).z, '深層節點位於更低 z 層');
  assert.ok(caveNode.danger >= w.d.skills.power(p) + 15, '深層目標房達致命危險');

  // ② 實際往深層探索觸發主動怪戰鬥。
  await c.cmd('down'); // 第一次為致命確認警示
  assert.equal(p.room().id, outpost.id);
  await c.cmd('down');
  assert.equal(p.room().id, 'w-lingjie-diyuan/diyuan-green-vine-cave');
  w.advance(1.2);
  assert.equal(p.isFighting(), true, '地淵險地主動怪正常觸發');
  assert.ok(p.targets.some((t) => t.name.includes('嗜血青藤妖') || t.name.includes('青藤妖') || t.name.includes('地淵妖兵')), '主動怪應為地淵妖物');
});

test('v131 UAT-16 仙界黑風海域與冥寒深淵：16 區傳送點顯性＋teleport flag，目標房有主動怪時傳送鈕亮危險警示', async () => {
  const w = makeWorld(PURE);
  const { c, p } = await spawnChar(w, 'uatp', '測試巳', '4', null, 2027);
  assert.equal(p.room().id, 'w-xianjie-linghuan/luopo-valley');
  assert.equal(p.room().zone, 'w-xianjie-linghuan');

  // ① 仙界 16 區傳送點全數顯性可見且具 teleport flag。
  let zonesWithPortal = 0;
  let totalTargets = 0;
  let crossTargets = 0;
  let intraTargets = 0;
  for (const zone of w.zones.values()) {
    if (!zone.id.startsWith('w-xianjie-')) continue;
    const portalRooms = zone.rooms.filter((r) => (r.portals || []).length);
    assert.ok(portalRooms.length > 0, `${zone.id} 應有傳送陣房`);
    for (const pr of portalRooms) {
      assert.ok(roomHas(pr, 'teleport'), `${pr.id} 具 teleport flag`);
      totalTargets += pr.portals.length;
      crossTargets += pr.portals.filter((po) => !po.intraZone).length;
      intraTargets += pr.portals.filter((po) => po.intraZone).length;
    }
    zonesWithPortal++;
    const room = portalRooms[0];
    goto(w, p, room.id);
    const lookOut = await c.cmd('look');
    assert.ok(lookOut.includes('跨區傳送／渡口'), `${room.id} look 顯示跨區傳送／渡口`);
    for (const po of room.portals) {
      const to = w.room(po.to);
      assert.ok(lookOut.includes(to.name), `look 顯示目標房 ${to.name}`);
      assert.ok(lookOut.includes(w.d.ui.worldOf(to.zone)), `look 顯示目標板塊 ${w.d.ui.worldOf(to.zone)}`);
    }
    const map = w.d.ui.map(p);
    const node = map.rooms.find((r) => r.id === room.id);
    assert.ok(node?.teleport, `${room.id} 地圖節點具 teleport 標記`);
    assert.equal(node.portals.length, room.portals.length);
    for (const po of node.portals) {
      assert.ok(po.name && po.zoneName && po.cmd, `${room.id} 傳送鈕資料完整`);
    }
  }
  assert.equal(zonesWithPortal, 16, '仙界 16 區皆有傳送點');
  assert.equal(crossTargets, 36, '仙界跨區傳送點維持 36 個（雙向對稱）');
  assert.ok(intraTargets > 0 && intraTargets % 2 === 0, `仙界區內秘徑／陣台應成對出現（目前 ${intraTargets}）`);
  assert.equal(totalTargets, crossTargets + intraTargets, '仙界總傳送點等於跨區加區內');

  // 靈寰界／北寒安全點：實際傳送往返。
  const daisId = 'w-xianjie-linghuan/linghuan-dais';
  goto(w, p, daisId);
  const dais = p.room();
  assert.ok(roomHas(dais, 'safe'), '靈寰跨界飛昇台為安全點');
  assert.ok(dais.portals.some((x) => x.to === 'w-xianjie-beihan/beihan-plaza'), '可前往北寒傳送坪');
  assert.ok(dais.portals.some((x) => x.to === 'w-xianjie-heifeng/heifeng-island-dock'), '可前往黑風群島碼頭');
  const lookOut = await c.cmd('look');
  assert.ok(lookOut.includes('北寒傳送坪') && lookOut.includes('北寒仙域內陸'), 'look 顯示冥寒深淵／北寒傳送點');
  assert.ok(lookOut.includes('黑風群島碼頭') && lookOut.includes('黑風海域・群島暗市'), 'look 顯示黑風海域傳送點');
  const roundtrip = dais.portals.find((x) => (w.room(x.to)?.portals || []).some((y) => y.to === daisId));
  assert.ok(roundtrip, '傳送點應具對稱回陣');
  await c.cmd(`portal ${roundtrip.to}`);
  assert.equal(p.room().id, roundtrip.to, '實際傳送到目標房');
  const back = p.room().portals.find((x) => x.to === daisId);
  assert.ok(back);
  await c.cmd(`portal ${back.to}`);
  assert.equal(p.room().id, daisId);

  // ② 注入高階主動怪到北寒傳送坪（獨立測試世界），驗證傳送鈕同步亮危險警示。
  const targetId = 'w-xianjie-beihan/beihan-plaza';
  const target = w.room(targetId);
  // 北寒傳送坪既有守衛等級低於 L2027 仙界角色實力；此處在獨立測試世界注入一隻高階主動凶獸，
  // 驗證「目標房含高階主動怪」時傳送鈕與地圖 portal 同步亮危險警示（正式世界仍維持 0 主動怪在落腳房）。
  const template = [...w.protos.values()].find((x) => x.kind === 'npc' && (x.flags || []).includes('animal')) || { name: '凶獸' };
  const synId = 'w-xianjie-beihan/uat-high-beast';
  w.protos.set(synId, {
    ...template, id: synId, kind: 'npc', name: '北寒雪原凶獸',
    level: Math.max(3500, w.d.skills.power(p) + 120),
    flags: ['animal', 'mob', 'aggressive'], master: null, shop: null, ask: null,
  });
  target.spawns = [...(target.spawns || []), { id: synId, kind: 'npc', max: 1 }];
  w.d.service._danger = null;
  w.d.service._uatAggroZones = null;
  assert.equal(w.d.service.dangerFor(p, targetId), 'deadly', '目標房含高階主動怪時為致命危險');
  assert.equal(w.d.service.exitDangers(p, dais)['portal:' + targetId], 'deadly', 'exitDangers 回傳 portal 危險');
  w.d.login.sendRoom(p);
  const sent = roomPayload(c).portals.find((x) => x.to === targetId);
  assert.ok(sent, 'room payload 應含該傳送點');
  assert.equal(sent.danger, 'deadly', '傳送鈕 payload danger=deadly');
  const map = w.d.ui.map(p);
  const mapPortals = map.rooms.find((r) => r.id === daisId)?.portals || [];
  assert.equal(mapPortals.find((x) => x.to === targetId)?.danger, 'deadly', '2D 面板傳送點 danger=deadly');
  const lookDanger = await c.cmd('look');
  assert.ok(lookDanger.includes('北寒傳送坪（北寒仙域內陸）⚠'), 'look 傳送清單同步標示 ⚠');
  const client = await fs.readFile(new URL('../web/client.js', import.meta.url), 'utf8');
  const css = await fs.readFile(new URL('../web/client.css', import.meta.url), 'utf8');
  assert.ok(client.includes("btn.className = `portal-btn${po.danger === 'deadly' ? ' deadly' : po.danger === 'risky' ? ' risky' : ''}`;"), '前端傳送鈕依 danger 套用 .deadly／.risky');
  assert.ok(client.includes("btn.title = po.danger === 'deadly' ? '危險：那裡的敵人遠比你強，會主動追殺' : po.danger === 'risky' ? '小心：那裡的敵人比你強一些'"), '傳送鈕危險 tooltip');
  assert.ok(css.includes('.portal-btns button.deadly') && css.includes('.portal-btns button.risky'), '傳送鈕紅橘框 CSS');
});

test('v131 UAT-17 全三界連通性與安全房健檢：audit.ok、人界陸路 10 區單一連通、43/43 板塊 safe、全部 portals 房 teleport', () => {
  const w = makeWorld(PURE);
  const au = w.d.worldmap.audit();
  assert.equal(au.ok, true, 'worldmap.audit().ok === true');
  assert.deepEqual(au.errors, [], '0 不對稱出口、0 不對稱傳送陣、0 孤立房');
  assert.equal(w.rooms.size, 1372, '全三界 1372 房');
  const sanjieZones = [...w.zones.values()].filter((z) => /^w-(renjie|lingjie|xianjie)-/.test(z.id));
  assert.equal(sanjieZones.length, 43, '全三界 43 板塊');

  // ② 人界陸路 10 區（除三海區外）僅憑 room.exits 形成單一連通元件。
  assert.equal(RENJIE_LAND_ZONES.length, 10);
  assert.equal(RENJIE_SEA_ZONES.length, 3);
  const landRooms = new Set();
  for (const zid of RENJIE_LAND_ZONES) {
    for (const r of w.zones.get(zid).rooms) landRooms.add(r.id);
  }
  assert.equal(landRooms.size, 274, '人界陸路 10 區共 274 房（v153 擴編後）');
  const start = [...landRooms][0];
  const seen = new Set([start]);
  const q = [start];
  while (q.length) {
    const cur = q.shift();
    for (const to of [...Object.values(w.room(cur)?.exits || {}), ...(w.room(cur)?.portals || []).map((x) => x.to)]) {
      if (!landRooms.has(to) || seen.has(to)) continue;
      seen.add(to);
      q.push(to);
    }
  }
  assert.ok(seen.size >= 50, `人界陸路可達 ${seen.size}/${landRooms.size}（v134 跨區改為邊界 portal）`);
  const seenZones = new Set([...seen].map((id) => w.room(id).zone));
  assert.ok(seenZones.size >= 8, `陸路可達 ${seenZones.size}/10 區`);
  for (const sid of RENJIE_SEA_ZONES) {
    assert.ok(![...seen].some((id) => w.room(id).zone === sid), '三海區仍需跨海傳送，不混入陸路元件');
  }

  // ③ 43/43 板塊皆有 safeRooms >= 1。
  const noSafe = [];
  let safeZones = 0;
  for (const z of sanjieZones) {
    const hasSafe = z.rooms.some((r) => roomHas(r, 'safe'));
    if (hasSafe) safeZones++;
    else noSafe.push(z.id);
  }
  assert.deepEqual(noSafe, [], '43/43 板塊皆有 safeRooms >= 1');
  assert.equal(safeZones, 43);

  // ④ 所有含 portals 的房間皆具 teleport flag。
  const missingTeleport = [];
  for (const room of w.rooms.values()) {
    if ((room.portals || []).length && !roomHas(room, 'teleport')) missingTeleport.push(room.id);
  }
  assert.deepEqual(missingTeleport, [], '所有含 portals 的房間皆具 teleport flag');
  assert.deepEqual(au.realms?.renjie?.missingTeleport || [], []);
});

test('v131 UAT-18 全三界主動怪覆蓋與安全隔離：三界皆有主動怪、0 隻在禁區、dangerOf／exitDangers 三界回傳 deadly 與 risky', async () => {
  const w = makeWorld(PURE);
  const S = w.d.service;
  const allNpcs = [...w.protos.values()].filter((x) => x.kind === 'npc');
  assert.ok(allNpcs.length >= 1012, `全三界 NPC 數 ${allNpcs.length} ≥ 1012`);
  assert.equal(w.rooms.size >= 934, true);

  const aggrProtos = allNpcs.filter((x) => (x.flags || []).includes('aggressive'));
  const aggrIds = new Set(aggrProtos.map((x) => x.id));
  assert.ok(aggrProtos.length > 0, '三界總計主動怪不再為 0');

  // ① 每界皆具主動怪，且 ≥ 60% 板塊含 aggressive NPC。
  for (const realm of REALMS) {
    const zones = [...w.zones.values()].filter((z) => z.id.startsWith(realm.prefix));
    const withAggr = new Set();
    for (const room of w.rooms.values()) {
      if (!room.id.startsWith(realm.prefix)) continue;
      for (const sp of room.spawns || []) {
        if (sp.kind === 'npc' && aggrIds.has(sp.id)) withAggr.add(room.zone);
      }
    }
    assert.ok(withAggr.size >= Math.ceil(zones.length * 0.6), `${realm.key} 主動怪覆蓋 ${withAggr.size}/${zones.length} 應 ≥ 60%`);
    assert.ok(aggrProtos.some((x) => x.id.startsWith(`w-${realm.key}-`)), `${realm.key} 應有主動怪原型`);
  }

  // ② 0 隻主動怪出生在 safe 房、傳送落腳房（含 portals）或開局初始房。
  const forbidden = new Set(UAT_START_ROOMS);
  const badSpawns = [];
  const badLivings = [];
  for (const room of w.rooms.values()) {
    const why = roomHas(room, 'safe') ? 'safe' : (room.portals || []).length ? 'portal-flow' : forbidden.has(room.id) ? 'start' : null;
    if (!why) continue;
    for (const sp of room.spawns || []) {
      if (sp.kind === 'npc' && aggrIds.has(sp.id)) badSpawns.push(`${room.id}(${why}):${sp.id}`);
    }
    for (const l of room.livings()) {
      if (!l.isPlayer && has(l, 'aggressive')) badLivings.push(`${room.id}(${why}):${l.name}`);
    }
  }
  assert.deepEqual(badSpawns, [], '0 主動怪 spawn 在 safe／傳送落腳／開局初始房');
  assert.deepEqual(badLivings, [], '0 主動怪實體位於 safe／傳送落腳／開局初始房');

  // ③ service.dangerOf()／exitDangers() 對低等測試角在三界皆能回傳 deadly 與 risky。
  const CASES = [
    { key: 'renjie', prefix: 'w-renjie-', id: 'uatq', name: '測試午', origin: '1', level: 20, power: 25 },
    { key: 'lingjie', prefix: 'w-lingjie-', id: 'uatr', name: '測試未', origin: '2', level: 1000, power: 1005 },
    // 仙界低階角色取 L2185；power 2190 距 L2200 的主動怪恰為 10 → risky，高階妖物 → deadly。
    // （出身點 5 步內的高等怪依體檢規格 M-02 不主動，故不能拿青狐靈泉龜當例子。）
    { key: 'xianjie', prefix: 'w-xianjie-', id: 'uats', name: '測試申', origin: '4', level: 2185, power: 2190 },
  ];
  for (const cs of CASES) {
    const c = await newChar(w, cs.id, cs.name, '20 20 20 20', cs.origin);
    const p = c.player;
    w.d.leveling.setLevel(p, cs.level);
    const actual = tunePower(w, p, cs.power);
    assert.ok(Math.abs(actual - cs.power) <= 2, `${cs.key} 測試角 power ${actual} 應接近 ${cs.power}`);
    let deadly = null;
    let risky = null;
    for (const room of w.rooms.values()) {
      if (!room.id.startsWith(cs.prefix)) continue;
      for (const [dir, lv] of Object.entries(S.exitDangers(p, room))) {
        if (dir.startsWith('portal:')) continue;
        const targetId = room.exits[dir];
        if (lv === 'deadly' && !deadly) deadly = { from: room.id, dir, targetId };
        if (lv === 'risky' && !risky) risky = { from: room.id, dir, targetId };
      }
      if (deadly && risky) break;
    }
    assert.ok(deadly, `${cs.key} 應有 deadly 出口`);
    assert.ok(risky, `${cs.key} 應有 risky 出口`);
    assert.equal(S.exitDangers(p, w.room(deadly.from))[deadly.dir], 'deadly');
    assert.equal(S.exitDangers(p, w.room(risky.from))[risky.dir], 'risky');
    assert.equal(S.dangerFor(p, deadly.targetId), 'deadly');
    assert.equal(S.dangerFor(p, risky.targetId), 'risky');
    assert.equal(S.dangerOf(deadly.targetId, p), 'deadly', `${cs.key} dangerOf(房, 玩家) 回傳 deadly`);
    assert.equal(S.dangerOf(risky.targetId, p), 'risky', `${cs.key} dangerOf(房, 玩家) 回傳 risky`);
    assert.ok(S.dangerOf(deadly.targetId) > 0 && S.dangerOf(risky.targetId) > 0, 'dangerOf 單參維持數值等級');
  }
});
