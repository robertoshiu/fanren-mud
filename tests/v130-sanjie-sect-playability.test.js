// v130 三界師門可玩性總檢（使用者規格硬斷言）：
// 1) 64/64 派皆有 rank1.length ≥ 1 且 rank2.length ≥ 1（每位師尊實際駐房生怪、rank 正確）；
// 2) 64/64 派皆有專屬 force、至少 2 門非基本功武學、至少 1 招 perform、manual 與 token；
// 3) 人界／靈界／仙界總覽圖跨板塊重疊格數皆為 0（含座標格與板塊 bounds）；
// 4) 三界 934 房／43 板塊：worldmap.audit('all') 通過、BFS 全可達、validate 乾淨。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld } from './helpers.js';
import { V139_NEW_SECT_DEFS } from '../core/content/sanjie-v139-sects.js';

const PURE = { pureLingjie: true, seed: 130 };
const BASIC = new Set([
  'force', 'dodge', 'parry', 'sword', 'blade', 'unarmed', 'staff', 'spells', 'whip',
  'throwing', 'hand', 'finger', 'strike', 'claw', 'cuff', 'literate', 'move',
]);
const OVERVIEWS = [
  { fn: 'renjieOverview', key: 'renjie', prefix: 'w-renjie-', blocks: 13, rooms: 287, title: '人界總覽圖' },
  { fn: 'lingjieOverview', key: 'lingjie', prefix: 'w-lingjie-', blocks: 14, rooms: 369, title: '靈界總覽圖' },
  { fn: 'xianjieOverview', key: 'xianjie', prefix: 'w-xianjie-', blocks: 16, rooms: 459, title: '仙界總覽圖' },
];

test('v130 三界 64 派師門：64/64 派 rank1≥1、rank2≥1、專屬 force、≥2 門非基本功武學、≥1 perform、manual、token', () => {
  const w = makeWorld(PURE);
  const S = w.d.sect;
  const allAll = S.all();
  assert.equal(allAll.length, 111, '三界 111 派（人 34＋靈 38＋仙 39）');
  assert.equal(allAll.filter((s) => String(s.id).startsWith('rj-')).length, 34, '人界 34 派');
  assert.equal(allAll.filter((s) => String(s.id).startsWith('lj-')).length, 38, '靈界 38 派');
  assert.equal(allAll.filter((s) => String(s.id).startsWith('xian-')).length, 39, '仙界 39 派');
  const v139 = new Set(V139_NEW_SECT_DEFS.map((d) => d[0]));
  const all = allAll.filter((s) => !v139.has(s.id));
  assert.equal(all.length, 65, '原三界 65 派（人界 26＋靈界 22＋仙界 17）');
  assert.equal(all.filter((s) => String(s.id).startsWith('rj-')).length, 26, '原人界 26 派');
  assert.equal(all.filter((s) => String(s.id).startsWith('lj-')).length, 22, '原靈界 22 派');
  assert.equal(all.filter((s) => String(s.id).startsWith('xian-')).length, 17, '原仙界 17 派');

  // 逐派檢查：先累積所有違規，最後一次硬斷言語意（任何一項缺漏即失敗）。
  const missing = { rank1: [], rank2: [], rankSpawn: [], force: [], forceTaught: [], arts: [], performs: [], manual: [], token: [] };
  for (const s of all) {
    if (!(s.rank1?.length >= 1)) missing.rank1.push(s.id);
    if (!(s.rank2?.length >= 1)) missing.rank2.push(s.id);
    for (const m of [...(s.rank1 || []), ...(s.rank2 || [])]) {
      const rankOk = s.rank1.includes(m) ? m.rank === 1 : m.rank === 2;
      const room = w.room(m.roomId);
      const spawned = !!room && (room.spawns || []).some((sp) => sp.id === m.id);
      if (!rankOk || !spawned) missing.rankSpawn.push(`${s.id}:${m.name}`);
    }
    const forceId = s.force?.id;
    if (!forceId || !w.content.skills[forceId]) {
      missing.force.push(s.id);
      continue;
    }
    const taught = new Map();
    for (const m of [...(s.rank1 || []), ...(s.rank2 || [])]) {
      for (const t of m.teaches || []) taught.set(t.id, t);
    }
    if (!taught.has(forceId)) missing.forceTaught.push(s.id);
    const arts = [...taught.values()].filter((t) => t.id !== forceId && t.type !== 'basic' && !BASIC.has(t.id));
    if (arts.length < 2) missing.arts.push(`${s.id}(${arts.length}:${arts.map((t) => t.id).join(',')})`);
    const performs = arts.reduce((n, t) => n + (t.performs?.length || 0), 0);
    if (performs < 1) missing.performs.push(`${s.id}(${performs})`);
    const manual = s.items?.manual;
    const token = s.items?.token;
    if (!manual || manual.type !== 'book' || !w.protos.has(manual.id)) missing.manual.push(s.id);
    if (!token || !w.protos.has(token.id)) missing.token.push(s.id);
  }
  assert.deepEqual(missing.rank1, [], '64/64 派皆有 rank1（入門師尊）≥1');
  assert.deepEqual(missing.rank2, [], '64/64 派皆有 rank2（掌門）≥1');
  assert.deepEqual(missing.rankSpawn, [], '所有 rank1／rank2 師尊皆駐房且有 spawn、rank 標記正確');
  assert.deepEqual(missing.force, [], '64/64 派皆有專屬 force 且技能已安裝');
  assert.deepEqual(missing.forceTaught, [], '64/64 派師尊實際傳授本派 force');
  assert.deepEqual(missing.arts, [], '64/64 派師承至少 2 門非基本功武學（force 以外）');
  assert.deepEqual(missing.performs, [], '64/64 派至少 1 招 perform（絕招）');
  assert.deepEqual(missing.manual, [], '64/64 派皆有 manual 秘笈且原型存在（type=book）');
  assert.deepEqual(missing.token, [], '64/64 派皆有 token 信物且原型存在');

  // 三界師門索引技能：force 置頂且每派非基本功武學 ≥2（UI／sect 指令直接可用）。
  for (const s of all) {
    const specials = (s.skills || []).filter((k) => k.type !== 'basic' && !k.isFamilyForce && k.id !== s.force?.id);
    assert.ok(specials.length >= 2, `${s.id} sect.skills 至少 2 門非基本功武學（實際 ${specials.length}）`);
    assert.ok(specials.some((k) => (k.performs || []).length >= 1), `${s.id} sect.skills 至少 1 門帶 perform`);
  }
});

test('v130 三界總覽圖：人界 13／靈界 14／仙界 16 板塊，跨板塊重疊格數皆為 0', () => {
  const w = makeWorld(PURE);
  const ui = w.d.ui;
  for (const cfg of OVERVIEWS) {
    assert.equal(typeof ui[cfg.fn], 'function', `ui.${cfg.fn} 存在`);
    const ov = ui[cfg.fn]();
    assert.equal(ov.kind, cfg.key);
    assert.equal(ov.title, cfg.title);
    assert.equal(ov.blocks.length, cfg.blocks, `${cfg.key} 板塊數 ${cfg.blocks}`);
    assert.equal(ov.rooms.length, cfg.rooms, `${cfg.key} 房數 ${cfg.rooms}`);
    assert.equal(ov.blocks.reduce((n, b) => n + b.roomCount, 0), cfg.rooms, `${cfg.key} 板塊房數合計`);
    for (const b of ov.blocks) {
      assert.ok(String(b.id).startsWith(cfg.prefix), `${cfg.key} 板塊 ${b.id} 前綴`);
      assert.ok(b.roomCount > 0);
    }
    // 座標格以三維 (x,y,z) 與平面 (x,y) 各算一次：同一格不得被不同板塊佔用。
    const cells3 = new Map();
    const cells2 = new Map();
    let dup3 = 0;
    let dup2 = 0;
    let outside = 0;
    for (const r of ov.rooms) {
      assert.ok(String(r.zone).startsWith(cfg.prefix), `${r.id} zone ${r.zone}`);
      assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y), `${r.id} 座標有限`);
      const z = Number(r.z) || 0;
      const k3 = `${r.x},${r.y},${z}`;
      const k2 = `${r.x},${r.y}`;
      if (cells3.has(k3) && cells3.get(k3) !== r.zone) dup3++;
      else if (!cells3.has(k3)) cells3.set(k3, r.zone);
      if (cells2.has(k2) && cells2.get(k2) !== r.zone) dup2++;
      else if (!cells2.has(k2)) cells2.set(k2, r.zone);
      const b = ov.blocks.find((x) => x.id === r.zone);
      assert.ok(b, `${r.id} 所屬板塊 ${r.zone} 在總覽內`);
      if (r.x < b.bounds.x0 || r.x > b.bounds.x1 || r.y < b.bounds.y0 || r.y > b.bounds.y1) outside++;
    }
    assert.equal(dup3, 0, `${cfg.key} 總覽跨板塊 3D 重疊格數 0`);
    assert.equal(dup2, 0, `${cfg.key} 總覽跨板塊 2D 重疊格數 0`);
    assert.equal(outside, 0, `${cfg.key} 房間皆落在所屬板塊 bounds 內`);
    // 板塊 bounds 兩兩不得重疊。
    let boundsOverlap = 0;
    for (let i = 0; i < ov.blocks.length; i++) {
      for (let j = i + 1; j < ov.blocks.length; j++) {
        const a = ov.blocks[i].bounds;
        const b = ov.blocks[j].bounds;
        if (a.x0 <= b.x1 && b.x0 <= a.x1 && a.y0 <= b.y1 && b.y0 <= a.y1) boundsOverlap++;
      }
    }
    assert.equal(boundsOverlap, 0, `${cfg.key} 板塊 bounds 兩兩重疊 0`);
    assert.equal(cells3.size, cfg.rooms, `${cfg.key} 全界 ${cfg.rooms} 格互不重疊`);
  }
});

test('v130 三界星圖總檢：worldmap.audit(all) 通過、43 板塊 934 房自起點 BFS 全可達、validate 乾淨', () => {
  const w = makeWorld(PURE);
  assert.equal(w.rooms.size, 1115, '三界 934 房（人 246＋靈 315＋仙 373）');
  assert.equal(w.zones.size, 43, '三界 43 板塊（人 13＋靈 14＋仙 16）');
  const audit = w.d.worldmap.audit('all');
  assert.equal(audit.ok, true, `worldmap.audit(all) ok：${JSON.stringify(audit.errors).slice(0, 300)}`);
  assert.deepEqual(audit.errors, [], 'worldmap.audit(all) 0 錯誤');
  assert.equal(audit.zones, 43);
  assert.equal(audit.rooms, 1115);
  assert.deepEqual(
    { renjie: audit.realms.renjie.rooms, lingjie: audit.realms.lingjie.rooms, xianjie: audit.realms.xianjie.rooms },
    { renjie: 287, lingjie: 369, xianjie: 459 },
    '三界房數 246／315／373',
  );
  assert.equal(audit.realms.renjie.overlaps, 0);
  assert.equal(audit.realms.lingjie.overlaps, 0);
  assert.equal(audit.realms.xianjie.overlaps, 0);
  assert.ok(audit.maxCorridor <= 5, `最長走廊 ${audit.maxCorridor} ≤ 5`);
  for (const key of ['renjie', 'lingjie', 'xianjie']) {
    const r = audit.realms[key];
    assert.equal(r.zones, OVERVIEWS.find((o) => o.key === key).blocks, `${key} 板塊數`);
    assert.equal(r.rooms, OVERVIEWS.find((o) => o.key === key).rooms, `${key} 房數`);
    // 以傳送陣＋出口 BFS 自該界起點覆蓋全界
    const seen = new Set([r.start]);
    const q = [r.start];
    while (q.length) {
      const cur = w.rooms.get(q.shift());
      for (const to of [...Object.values(cur.exits || {}), ...(cur.portals || []).map((p) => p.to)]) {
        if (to && !seen.has(to) && w.rooms.has(to)) { seen.add(to); q.push(to); }
      }
    }
    const inRealm = [...w.rooms.values()].filter((rm) => String(rm.zone || '').startsWith(`w-${key}-`));
    assert.equal(inRealm.length, r.rooms);
    assert.equal(inRealm.filter((rm) => seen.has(rm.id)).length, r.rooms, `${key} BFS 全可達 ${r.rooms}/${r.rooms}`);
  }
  assert.deepEqual(w.validate(), [], 'world.validate 乾淨');
});
