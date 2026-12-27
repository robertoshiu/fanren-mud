// v125 零風險快修：renjie petCommand 放行、仙界 xian_qi 靈氣、三界 travel quest、
// 重複房名去歧義、靈界 4 位缺生怪 NPC、10 位大能換靈界兵器、lingjie.js 舊搬遷房 canonical id。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { strip } from '../core/text.js';
import { AURAS, AURA_RULES, auraForZone } from '../core/content/aura.js';
import { XIANJIE_REGIONS } from '../core/content/xianjie-sects.js';
import { PET_SPECIES } from '../core/daemons/pet.js';
import { LINGJIE_LANDMARK_SPECS } from '../core/daemons/lingjie.js';
import { LINGJIE_ROOM_MOVES } from '../core/content/lingjie-v21-world.js';

const PURE = { pureLingjie: true, seed: 125 };
const mk = async (w, id, origin) => {
  const c = await newChar(w, id, '三界測試', '20 20 20 20', origin);
  c.s.rateLimited = () => false;
  return c;
};

test('v125 1：人界 renjie petCommand 只攔人界靈寵子指令，pet equip／feed／evolve 交回 pet.js（含 renjie 的 pure 世界）', async () => {
  const w = makeWorld(PURE);
  const c = await mk(w, 'rjpetfix', '3');
  const p = c.player;
  const F = w.d.fanren;
  const RJ = w.d.renjie;
  w.d.leveling.setLevel(p, 1369);
  w.d.pet.ensure(p);
  const shijin = p.pets[PET_SPECIES.shijin.id];
  assert.ok(shijin, '噬金蟲王已收服');
  F.grantItem(p, 'xian/jushu-weigu', 1);

  // petCommand 只接人界靈寵子指令／單獨靈寵名
  assert.equal(RJ.petCommand(p, 'equip 噬金蟲王 巨鼠尾骨'), null, 'equip 不攔截');
  assert.equal(RJ.petCommand(p, 'feed 精炎火鳥 太陽精火核'), null, 'feed 不攔截');
  assert.equal(RJ.petCommand(p, 'evolve 精炎火鳥'), null, 'evolve 不攔截');
  assert.equal(RJ.petCommand(p, 'rename 噬金蟲王 小蟲'), null, 'rename 不攔截');
  assert.equal(RJ.petCommand(p, 'status 噬金蟲王'), null, '靈界噬金蟲王 status 交回 pet.js');
  assert.match(RJ.petCommand(p, '人界靈寵') || '', /5 大原著靈寵/);
  assert.match(RJ.petCommand(p, 'status 噬金蟲') || '', /噬金蟲/);
  assert.match(RJ.petCommand(p, 'tame 啼魂獸') || '', /啼魂獸/);
  assert.notEqual(RJ.petCommand(p, '噬金蟲'), null, '單獨輸入靈寵名仍攔截');

  // 未化形：pet.js 正常回「須先化形」，不是人界靈寵清單
  let out = strip(await c.cmd('pet equip 噬金蟲王 巨鼠尾骨'));
  assert.doesNotMatch(out, /人界靈寵/);
  assert.match(out, /須先將噬金蟲王化形為金童/);
  // 化形後可正常裝備
  shijin.stage = 'xianjie';
  shijin.name = PET_SPECIES.shijin.evolvedName;
  out = strip(await c.cmd('pet equip 噬金蟲王 巨鼠尾骨'));
  assert.match(out, /已為【金童】穿戴「巨鼠尾骨」/);
  assert.equal(shijin.slots.pet_weapon.protoId, 'xian/jushu-weigu');
  // pet 人界靈寵 仍列 5 大靈寵
  out = strip(await c.cmd('pet 人界靈寵'));
  assert.match(out, /5 大原著靈寵/);
});

test('v125 2：aura xian_qi 新增、auraForZone 依三界前綴、仙界 16 板塊 zone.aura=xian_qi 且修仙系統仍啟用', async () => {
  for (const a of [AURAS.xian_qi, AURA_RULES.xian_qi]) {
    assert.ok(a, 'xian_qi 已定義');
    assert.equal(a.systems, true);
    assert.equal(a.cultivation, true);
    assert.equal(a.jingzhe, true);
    assert.equal(a.battle, 'xian');
    assert.equal(a.xian, true);
    assert.equal(a.hybrid, true);
    assert.equal(a.bixie, true);
  }
  assert.equal(AURAS.xian_qi.id, 'xian_qi');
  assert.equal(auraForZone('w-xianjie-linghuan'), 'xian_qi');
  assert.equal(auraForZone('w-renjie-jingzhou'), 'mortal_thin');
  assert.equal(auraForZone('w-lingjie-tianyuan'), 'spirit_rich');
  assert.equal(auraForZone('capital'), 'xiuzhen_hybrid', '非三界 fallback 不變');

  const w = makeWorld(PURE);
  const c = await mk(w, 'xjaurafix', '4');
  const p = c.player;
  const F = w.d.fanren;
  assert.equal(p.room().zone.startsWith('w-xianjie-'), true);
  for (const r of XIANJIE_REGIONS) {
    const z = w.zones.get(r.zone);
    assert.equal(z.aura, 'xian_qi', `${r.zone} zone.aura`);
    for (const room of z.rooms) assert.equal(room.aura, 'xian_qi', `${room.id} aura`);
  }
  assert.equal(F.auraOf(p), 'xian_qi', '仙界玩家所處靈氣');
  assert.equal(F.canUseSystems(p), true, '仙界修仙系統仍開啟');
  assert.equal(F.auraRules(p).systems, true);
  assert.equal(F.auraRules(p).battle, 'xian');
  const cast = strip(await c.cmd('linggen test wind'));
  assert.doesNotMatch(cast, /此界靈氣稀薄|純武俠/);
});

test('v125 3：travel quest 依位面導向人界／仙界／靈界主線，不再回找不到 quest', async () => {
  {
    const w = makeWorld(PURE);
    const c = await mk(w, 'rjtravel', '1');
    const out = strip(await c.cmd('travel quest'));
    assert.doesNotMatch(out, /找不到「?quest/);
    assert.match(out, /人界主線/);
    assert.match(out, /第一章】越國七玄門/);
    assert.match(out, /墨彩環|七玄門外院|神手谷/);
  }
  {
    const w = makeWorld(PURE);
    const c = await mk(w, 'xjtravel', '4');
    const out = strip(await c.cmd('travel quest'));
    assert.doesNotMatch(out, /找不到「?quest/);
    // v126：L2027 仙界新角先導向前期六章第一章目標（落魄山谷），不再直接跳修羅城外城門。
    assert.match(out, /仙界前期引導/);
    assert.match(out, /前期 1/);
    assert.match(out, /落魄山谷/);
    assert.doesNotMatch(out, /修羅城外城門/);
  }
  {
    const w = makeWorld(PURE);
    const c = await mk(w, 'ljtravel', '3');
    const out = strip(await c.cmd('travel quest'));
    assert.doesNotMatch(out, /找不到「?quest/);
    assert.match(out, /靈界/);
    // 靈界掛載真實 story：questRoom 不再 null，且可帶往目標房
    assert.ok(w.d.nav.questRoom(c.player), '靈界 questRoom 有目標');
  }
});

test('v125 4：青元宮／洗煞池外圍重名去歧義，保留 roomAliases 舊 id 與導航不歧義', () => {
  const w = makeWorld(PURE);
  const p = { room: () => w.room('w-lingjie-mortal/border-town') };
  const byName = (n) => [...w.rooms.values()].filter((r) => r.name === n).map((r) => r.id);
  // v126：重複人族青元宮已併入天淵城青元行宮（舊 mojie id 走 roomAliases）
  assert.equal(w.room('w-lingjie-tianyuan/qingyuan-palace')?.name, '天淵城・青元行宮');
  assert.deepEqual(byName('人族青元宮'), []);
  assert.equal(w.room('w-lingjie-mojie/qingyuan-palace')?.id, 'w-lingjie-tianyuan/qingyuan-palace');
  assert.equal(w.d.nav.resolve(p, '人族青元宮'), 'w-lingjie-tianyuan/qingyuan-palace');
  assert.equal(w.d.nav.resolve(p, '青元宮'), 'w-lingjie-tianyuan/qingyuan-palace');
  assert.equal(w.d.nav.resolve(p, '天淵城・青元行宮'), 'w-lingjie-tianyuan/qingyuan-palace');
  // 洗煞池外圍：魔界邊境房改名，仙界洗煞池外圍維持
  assert.equal(w.room('w-lingjie-mojie-border/sha-temper-outer')?.name, '魔界邊境・洗煞古池外圍');
  assert.deepEqual(byName('洗煞池外圍'), ['w-xianjie-huijie/xisha-outer-ring']);
  // 仙界／魔界邊境的洗煞池地標導航不歧義
  assert.equal(w.d.nav.resolve(p, '洗煞池'), 'w-lingjie-mojie/sha-temper-pool');
  assert.equal(w.d.nav.resolve(p, '洗煞池外圍'), 'w-xianjie-huijie/xisha-outer-ring');
  // 魔界邊境深層房（floor -1）不參與 nav 名稱檢索（既有規則），但房名與 id 仍存在
  assert.ok(w.room('w-lingjie-mojie-border/sha-temper-outer'));
  // 靈界內房名不得重複
  const lingNames = new Map();
  for (const r of w.rooms.values()) {
    if (!String(r.id).startsWith('w-lingjie-')) continue;
    assert.equal(lingNames.has(r.name), false, `靈界房名重複 ${r.name}：${lingNames.get(r.name)} / ${r.id}`);
    lingNames.set(r.name, r.id);
  }
});

test('v125 5：試煉三傀與冰魄仙子補上 spawns，HUNT_POOL 目標可生成', () => {
  const w = makeWorld(PURE);
  const nav = w.d.nav;
  const expect = {
    'w-lingjie-tianyuan/trial-copper-puppet': 'w-lingjie-tianyuan/baizao-forge',
    'w-lingjie-tianyuan/trial-silver-puppet': 'w-lingjie-tianyuan/baizao-forge',
    'w-lingjie-tianyuan/trial-gold-puppet': 'w-lingjie-tianyuan/baizao-forge',
    'w-lingjie-tianyuan/bingpo-xianzi': 'w-lingjie-tianling/ice-phoenix-peak',
  };
  for (const [protoId, roomId] of Object.entries(expect)) {
    assert.ok(w.protos.get(protoId), `${protoId} 原型存在`);
    assert.equal(nav.spawnRoomOf(protoId), roomId, `${protoId} 生於 ${roomId}`);
    const room = w.room(roomId);
    assert.ok(room.spawns.some((s) => s.id === protoId), `${roomId} spawn 清單含 ${protoId}`);
    assert.ok(room.livings().some((l) => l.protoId === protoId), `${roomId} 已生成 ${protoId}`);
  }
  // quest.js HUNT_POOL 兩派抽取的 trial-*-puppet 目標房存在且可擊殺（非 nokill）
  for (const key of ['trial-copper-puppet', 'trial-silver-puppet', 'trial-gold-puppet']) {
    const proto = w.protos.get(`w-lingjie-tianyuan/${key}`);
    assert.equal(proto.flags.includes('nokill'), false, `${key} 可擊殺`);
    assert.ok(proto.level > 0);
  }
});

test('v125 6：10 位靈界大能不再持凡間 common/wand，改用靈界靈寶兵器且 validate 乾淨', () => {
  const w = makeWorld(PURE);
  const ids = [
    'w-lingjie-fengyuan-clans/yuelong-laozu', 'w-lingjie-mojie/liuji-shizu', 'w-lingjie-xuetian/liuji-fenshen',
    'w-lingjie-xuetian/heifeng-yaowang', 'w-lingjie-wilds/zhenling-blood-guard', 'w-lingjie-leiming/guanghan-canling',
    'w-lingjie-tianyuan/minghe-qinglong', 'w-lingjie-leiming/yu-dianzhu', 'w-lingjie-leiming/gujia-canhun',
    'w-lingjie-mortal/tower-guardian',
  ];
  for (const id of ids) {
    const npc = w.protos.get(id);
    assert.ok(npc, `${id} 存在`);
    assert.notEqual(npc.weapon, 'common/wand', `${id} 不再持凡間魔杖`);
    assert.match(String(npc.weapon), /^w-lingjie-treasure\//, `${id} 改用靈界靈寶兵器`);
    assert.ok(w.protos.get(npc.weapon)?.weapon, `${id} 兵器 ${npc.weapon} 可解析`);
  }
  assert.deepEqual(w.validate(), [], '世界參照驗證乾淨');
});

test('v125 7：lingjie.js 地標與 roomAliases 改用新 canonical full id，舊搬遷 id 仍可解析', () => {
  const w = makeWorld(PURE);
  for (const [name, id] of LINGJIE_LANDMARK_SPECS) {
    const room = w.room(id);
    assert.ok(room, `地標 ${name} → ${id} 可解析`);
    assert.equal(room.id, id, `地標 ${name} 指向 canonical id（非舊搬遷 id）`);
  }
  // 搬遷舊 full id 仍經 roomAliases 解析到新 canonical 房
  for (const [oldId, targetZone] of Object.entries(LINGJIE_ROOM_MOVES)) {
    const local = oldId.split('/')[1];
    const room = w.room(oldId);
    assert.ok(room, `舊搬遷 id ${oldId} 仍可解析`);
    assert.equal(room.id, `${targetZone}/${local}`, `${oldId} → ${targetZone}/${local}`);
  }
  // 代表性地標導航不再落到舊 zone
  const p = { room: () => w.room('w-lingjie-mortal/border-town') };
  assert.equal(w.d.nav.resolve(p, '洗煞池'), 'w-lingjie-mojie/sha-temper-pool');
  assert.equal(w.d.nav.resolve(p, '魔劫前線'), 'w-lingjie-mojie/majie-frontline');
  assert.equal(w.d.nav.resolve(p, '地淵入口'), 'w-lingjie-diyuan/diyuan-gate');
  assert.equal(w.d.nav.resolve(p, '冥河陰潭'), 'w-lingjie-minghe/minghe-bank');
  assert.equal(w.d.nav.resolve(p, '廣寒界殘門'), 'w-lingjie-guanghan/guanghan-ruin');
  assert.equal(w.d.nav.resolve(p, '木族聖樹林'), 'w-lingjie-lingzu/muzu-sacred-grove');
  assert.equal(w.d.nav.resolve(p, '聯軍補給營'), 'w-lingjie-mojie/allied-supply-camp');
  assert.equal(w.d.nav.resolve(p, '涅槃聖祖前殿'), 'w-lingjie-mojie/nirvana-front-hall');
});
