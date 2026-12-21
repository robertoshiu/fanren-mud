// v127 人界擴容：11 板塊／200 房（tiannan 20、beiji 16、wubianhai 14，其餘 8 板塊不變）＋10 間新房
// ＋14 間原空房補駐點 NPC；純世界 200/200 房皆有生怪、worldmap.audit('renjie') 無錯、validate 乾淨。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld } from './helpers.js';
import {
  RENJIE_ZONE_META, RENJIE_SECTS, RENJIE_WOMEN, RENJIE_REGION_ROOM_TOTAL,
} from '../core/content/renjie-sects.js';
import {
  RENJIE_ZONE_IDS, RENJIE_ROOM_COUNT, RENJIE_ZONE_DEFS, RENJIE_WILDLIFE_NAMES, installRenjieWorld,
} from '../core/content/renjie-world.js';

const pureWorld = (seed = 127) => makeWorld({ pureLingjie: true, seed });
const REV = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' };
const renjieRooms = (w) => [...w.rooms.values()].filter((r) => String(r.zone || '').startsWith('w-renjie-'));
const renjieNpcs = (w) => [...w.protos.values()].filter((p) => p.kind === 'npc' && String(p.zone || '').startsWith('w-renjie-'));
// v127 本批新增 NPC 名（10 新房常規怪＋14 空房駐點）
const V127_NEW_NAMES = new Set([
  '千年靈草守護傀儡', '古劍門劍修弟子', '寒冰傀儡', '冰霜靈蝶', '極北雪猿', '虛天封禁殘靈', '海霧妖蟹', '深海雷電鰻', '陰冥渡口鬼卒', '陰冥煞屍',
  '神手谷藥童', '越國驛卒', '紅拂門下侍女', '令狐護法劍侍', '掩月宗巡樓女修', '九國盟傳訊執事', '百獸山馴獸弟子',
  '祝姓神師親衛', '畢姓神師法士', '天仲密室護法傀儡', '突兀族斥候法士', '千竹教背劍傀儡使', '星宮傳送陣執事', '裂風獸幼妖',
]);
// validate：只排除「外部模擬玩家名單改動」造成的非本批 NPC 撞名（如他人 sim 234 新增模擬玩家撞既有掌門），本批 24 位新名撞名仍計入錯誤。
const ownValidate = (w) => w.validate().filter((p) => {
  const m = /^模擬玩家「.+」與 NPC「(.+)」名稱重複或互含$/.exec(p);
  return !(m && !V127_NEW_NAMES.has(m[1]));
});

const EXPECT = [
  ['w-renjie-jingzhou', '天南・越國與溪國', 26, [1, 0, 0]],
  ['w-renjie-yueguo', '越國七派與血色禁地', 18, [1, -1, 0]],
  ['w-renjie-tiannan', '天南・雲夢三派與魔道六宗', 20, [-1, 0, 0]],
  ['w-renjie-zhuimo', '墜魔谷禁地', 14, [-2, -2, 0]],
  ['w-renjie-beiji', '極北冰原・小極宮', 16, [0, 4, 0]],
  ['w-renjie-kunwu', '大晉・昆吾山與空間節點', 16, [2, -2, 0]],
  ['w-renjie-wubianhai', '無邊海與陰冥之地', 14, [3, 1, 0]],
  ['w-renjie-mulan', '慕蘭＆突兀大草原', 18, [-2, 1, 0]],
  ['w-renjie-dajin', '大晉皇朝', 26, [0, 2, 0]],
  ['w-renjie-neixinghai', '亂星海・內星海', 18, [3, -3, 0]],
  ['w-renjie-waixinghai', '亂星海・外星海', 14, [4, -4, 0]],
];

// 規格對照表 10 間新房：zone／id／房名／座標 (x,y,z)／新房出口方向 ↔ 既有房 full id
const NEW_ROOMS = [
  ['w-renjie-tiannan', 'luoyun-pill-pavilion', '落雲宗百草丹閣', -4, 2, 0, 'east', 'w-renjie-tiannan/luoyun-main-hall'],
  ['w-renjie-tiannan', 'gujian-sword-ridge', '古劍門試劍崖', 1, 1, 0, 'west', 'w-renjie-tiannan/gujian-main-hall'],
  ['w-renjie-beiji', 'xiaoji-hanli-spire', '小極宮玄冰塔', -3, 6, 0, 'east', 'w-renjie-beiji/xiaoji-palace-gate'],
  ['w-renjie-beiji', 'xiaoji-jade-spring', '冰閣靈乳泉', 2, 6, 0, 'west', 'w-renjie-beiji/xiaoji-ice-pavilion'],
  ['w-renjie-beiji', 'beiji-aurora-glacier', '極光寒冰川', 2, 5, 0, 'west', 'w-renjie-beiji/xiaoji-beiji-icefield'],
  ['w-renjie-beiji', 'xutian-seal-altar', '虛天封禁台', -1, 3, 0, 'west', 'w-renjie-beiji/xutian-outpost'],
  ['w-renjie-wubianhai', 'wubian-reef-beacon', '迷霧礁石燈塔', 0, 3, 0, 'east', 'w-renjie-wubianhai/wubian-mist-channel'],
  ['w-renjie-wubianhai', 'wubian-whirlpool-abyss', '暴風眼旋渦深淵', 5, 3, 0, 'west', 'w-renjie-wubianhai/wubian-storm-eye-array'],
  ['w-renjie-wubianhai', 'yinming-ghost-dock', '陰冥鬼渡口', 5, 2, 0, 'west', 'w-renjie-wubianhai/yinming-ferry'],
  ['w-renjie-wubianhai', 'yinming-soul-tomb', '陰冥聚魂塚', 2, 1, 0, 'west', 'w-renjie-wubianhai/yinming-altar'],
];

// 14 間原空房駐點 NPC 名冊（full room id 取現行 11 板塊實際房）
const ROSTER = [
  ['w-renjie-jingzhou/shenshou-chamber', '神手谷藥童'],
  ['w-renjie-jingzhou/yueguo-post', '越國驛卒'],
  ['w-renjie-yueguo/hongfu-cave', '紅拂門下侍女'],
  ['w-renjie-yueguo/linghu-cliff', '令狐護法劍侍'],
  ['w-renjie-yueguo/yanyue-qiongguai-tower', '掩月宗巡樓女修'],
  ['w-renjie-tiannan/jiu-guo-post', '九國盟傳訊執事'],
  ['w-renjie-tiannan/baishou-gate', '百獸山馴獸弟子'],
  ['w-renjie-mulan/zhu-shenshi-camp', '祝姓神師親衛'],
  ['w-renjie-mulan/bi-shenshi-camp', '畢姓神師法士'],
  ['w-renjie-mulan/tianzhong-secret-chamber', '天仲密室護法傀儡'],
  ['w-renjie-mulan/tutu-prairie-camp', '突兀族斥候法士'],
  ['w-renjie-dajin/qianzhu-mountain', '千竹教背劍傀儡使'],
  ['w-renjie-neixinghai/xinggong-teleport-array', '星宮傳送陣執事'],
  ['w-renjie-waixinghai/fengxi-den', '裂風獸幼妖'],
];

test('v127 人界 11 板塊配額：26-18-20-14-16-16-14-18-26-18-14＝200，zone id／名稱／中心不變', () => {
  assert.deepEqual(EXPECT.map(([z]) => z), [...RENJIE_ZONE_IDS]);
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.zone), EXPECT.map(([z]) => z));
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.name), EXPECT.map(([, n]) => n));
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.rooms), EXPECT.map(([, , q]) => q));
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.center), EXPECT.map(([, , , c]) => c));
  assert.deepEqual(RENJIE_ZONE_META.map((r) => r.no), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  assert.equal(RENJIE_ROOM_COUNT, 200);
  assert.equal(RENJIE_REGION_ROOM_TOTAL, 200);
  assert.equal(RENJIE_ZONE_META.reduce((n, r) => n + r.rooms, 0), 200);
  assert.equal(RENJIE_ZONE_DEFS.length, 11);
  assert.equal(RENJIE_ZONE_DEFS.reduce((n, z) => n + Object.keys(z.rooms).length, 0), 200);
  assert.equal(RENJIE_SECTS.length, 25);
  assert.equal(RENJIE_WOMEN.length, 17);

  const w = pureWorld();
  const res = installRenjieWorld(w);
  assert.equal(res.rooms, 200);
  assert.equal(res.zones, 11);
  assert.equal(res.portals, 30);
  assert.equal(w.renjieRoomCount, 200);
  assert.equal(w.renjiePortalCount, 30);
  assert.deepEqual(ownValidate(w), []);

  for (const [zone, name, quota] of EXPECT) {
    const z = w.zones.get(zone);
    assert.ok(z, `${zone} 已掛載`);
    assert.equal(z.name, name, `${zone} 顯示名稱`);
    assert.equal(z.rooms.length, quota, `${name} ${quota} 房`);
    const coords = new Set(z.rooms.map((r) => `${r.x},${r.y},${r.z}`));
    assert.equal(coords.size, quota, `${name} 座標不重複`);
    assert.ok(new Set(z.rooms.map((r) => r.x)).size >= 4, `${name} x ≥4`);
    assert.ok(new Set(z.rooms.map((r) => r.y)).size >= 4, `${name} y ≥4`);
  }
});

test('v127 10 間新房：zone／座標／房名對照表一致、接鄰既有房出口互逆、板塊內外拓撲不破', () => {
  const w = pureWorld();
  installRenjieWorld(w);
  assert.equal(NEW_ROOMS.length, 10);
  for (const [zone, rid, name, x, y, z, dir, link] of NEW_ROOMS) {
    const r = w.room(`${zone}/${rid}`);
    assert.ok(r, `新房 ${zone}/${rid} 存在`);
    assert.equal(r.zone, zone);
    assert.equal(r.name, name, `${rid} 房名`);
    assert.deepEqual([r.x, r.y, r.z], [x, y, z], `${rid} 座標`);
    assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.z), `${rid} 有限座標`);
    assert.deepEqual(Object.keys(r.exits), [dir], `${rid} 僅一個接鄰出口 ${dir}`);
    assert.equal(r.exits[dir], link, `${rid}.${dir} → ${link}`);
    const back = w.room(link);
    assert.ok(back, `接鄰房 ${link} 存在`);
    assert.equal(back.zone, zone);
    assert.equal(back.exits[REV[dir]], `${zone}/${rid}`, `${link}.${REV[dir]} 互逆回 ${rid}`);
    assert.ok((r.spawns || []).length >= 1, `${rid} 有生怪`);
  }
  // 新增 10 房後全板塊座標不重複、板塊內連通、板塊間只 portal、起點 BFS 200/200
  for (const [zone, name, quota] of EXPECT) {
    const z = w.zones.get(zone);
    const coords = new Set(z.rooms.map((r) => `${r.x},${r.y},${r.z}`));
    assert.equal(coords.size, quota, `${name} 座標不重複`);
    const seen = new Set([z.rooms[0].id]);
    const q = [z.rooms[0].id];
    while (q.length) {
      const cur = w.room(q.shift());
      for (const to of Object.values(cur.exits || {})) if (!seen.has(to)) { seen.add(to); q.push(to); }
    }
    assert.equal(seen.size, quota, `${name} 板塊內 exits 全連通`);
  }
  const start = 'w-renjie-jingzhou/qixuan-outer-court';
  const seen = new Set([start]);
  const q = [start];
  while (q.length) {
    const cur = w.rooms.get(q.shift());
    for (const to of [...Object.values(cur.exits || {}), ...(cur.portals || []).map((x) => x.to)]) {
      if (to && !seen.has(to) && w.rooms.has(to)) { seen.add(to); q.push(to); }
    }
  }
  const rooms = renjieRooms(w);
  assert.equal(rooms.length, 200);
  assert.equal(rooms.filter((r) => seen.has(r.id)).length, 200, 'exits＋portals 自起點可達 200/200');
  for (const r of rooms) {
    for (const to of Object.values(r.exits || {})) assert.equal(w.room(to)?.zone, r.zone, `${r.id} 出口僅連本板塊`);
    for (const p of r.portals || []) assert.ok(String(p.to).startsWith('w-renjie-'), `${r.id} 傳送陣僅跨人界板塊`);
  }
});

test('v127 14 間原空房駐點 NPC：名冊存在、掛房 spawns、等級／desc／drops／技能／abilities 齊備且不撞模擬玩家', () => {
  const w = pureWorld();
  installRenjieWorld(w);
  assert.equal(ROSTER.length, 14);
  const npcs = renjieNpcs(w);
  const byName = new Map(npcs.map((p) => [p.name, p]));
  const sims = w.d.sim?.all?.() || [];
  const skills = w.content.skills || {};

  for (const [roomId, npcName] of ROSTER) {
    const room = w.room(roomId);
    assert.ok(room, `空房 ${roomId} 存在`);
    const proto = byName.get(npcName);
    assert.ok(proto, `NPC「${npcName}」存在`);
    assert.ok((room.spawns || []).some((s) => s.id === proto.id), `NPC「${npcName}」已掛入 ${roomId} spawns`);
    assert.equal(proto.zone, room.zone, `${npcName} zone 對齊`);
    assert.ok(/[\u4e00-\u9fa5]{3,}/.test(npcName), `${npcName} 中文名`);
    assert.ok(Number.isFinite(proto.level) && proto.level >= 20 && proto.level <= 1110, `${npcName} 合理等級 L${proto.level}`);
    assert.ok(typeof proto.desc === 'string' && proto.desc.length >= 20, `${npcName} 中文 desc`);
    assert.ok(Array.isArray(proto.drops) && proto.drops.length >= 1, `${npcName} drops`);
    for (const d of proto.drops) assert.ok(w.protos.has(d.item), `${npcName} drop ${d.item} 存在`);
    const skillKeys = Object.keys(proto.skills || {});
    assert.ok(skillKeys.length >= 3, `${npcName} 技能數 ${skillKeys.length}`);
    for (const k of skillKeys) assert.ok(skills[k], `${npcName} 技能 ${k} 存在`);
    assert.ok(Array.isArray(proto.abilities) && proto.abilities.length >= 1, `${npcName} abilities`);
    assert.ok(Array.isArray(proto.attackMsgs) && proto.attackMsgs.length >= 2, `${npcName} attackMsgs`);
    for (const s of sims) {
      assert.ok(s.name !== npcName && !s.name.includes(npcName) && !npcName.includes(s.name), `${npcName} 不與模擬玩家「${s.name}」撞名`);
    }
    assert.equal(npcs.filter((p) => p.name === npcName).length, 1, `${npcName} 名冊唯一`);
  }
  // 14 位名冊 NPC 皆為新名（與既有 NPC 不重名）
  const names = npcs.map((p) => p.name);
  for (const [, npcName] of ROSTER) assert.equal(names.filter((n) => n === npcName).length, 1, `${npcName} 全人界唯一`);
  assert.deepEqual(ownValidate(w), []);
});

test('v127 純世界 200/200 房皆有生怪（空房 0）＋worldmap.audit(renjie) 無錯＋validate 乾淨', () => {
  const w = pureWorld(1270);
  installRenjieWorld(w);
  const rooms = renjieRooms(w);
  assert.equal(rooms.length, 200);
  const empty = rooms.filter((r) => !(r.spawns || []).length);
  assert.equal(empty.length, 0, `renjie 空房 ${empty.length}（應為 0）：${empty.map((r) => r.id).join('、')}`);
  for (const r of rooms) {
    for (const s of r.spawns || []) assert.ok(w.protos.has(s.id), `${r.id} spawn ${s.id} 存在`);
  }
  for (const [zone, name, quota] of EXPECT) {
    const z = w.zones.get(zone);
    assert.equal(z.rooms.filter((r) => (r.spawns || []).length > 0).length, quota, `${name} ${quota}/${quota} 房有生怪`);
    assert.equal(z.aura, 'mortal_thin');
  }
  // v127：新房常規怪 10 隻已入清單（v126 124＋10）
  assert.equal(RENJIE_WILDLIFE_NAMES.length, 134);
  for (const nm of ['千年靈草守護傀儡', '古劍門劍修弟子', '寒冰傀儡', '冰霜靈蝶', '極北雪猿', '虛天封禁殘靈', '海霧妖蟹', '深海雷電鰻', '陰冥渡口鬼卒', '陰冥煞屍']) {
    assert.ok(RENJIE_WILDLIFE_NAMES.includes(nm), `新房常規怪 ${nm}`);
  }

  const audit = w.d.worldmap.audit('renjie');
  assert.deepEqual(audit.errors, [], 'worldmap.audit(renjie) 無錯');
  assert.equal(audit.ok, true);
  assert.equal(audit.realms.renjie.rooms, 200);
  assert.equal(audit.realms.renjie.zones, 11);
  assert.equal(audit.realms.renjie.portals, 30);
  assert.equal(audit.realms.renjie.reachable, 200, 'audit 可達 200/200');
  assert.equal(audit.realms.renjie.start, 'w-renjie-jingzhou/qixuan-outer-court');
  assert.ok(audit.maxCorridor <= 5, `最長單軸走廊 ${audit.maxCorridor} ≤ 5`);
  assert.deepEqual(ownValidate(w), []);
});
