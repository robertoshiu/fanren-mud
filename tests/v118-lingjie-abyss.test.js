import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { strip } from '../core/text.js';
import { LINGJIE_ROOM_COUNT } from '../core/content/lingjie-world.js';
import { LINGJIE_GEOGRAPHY, directionBetween } from '../core/content/lingjie-v22-geo.js';
import {
  ABYSS_ROOMS, ABYSS_ROOM_IDS, ABYSS_EDGES, ABYSS_NPCS, ABYSS_NPC_IDS, ABYSS_ITEM_IDS,
  ABYSS_FOUR_KINGS, ABYSS_STORIES, LINGJIE_WOMEN, LINGJIE_WOMAN_BY_ID,
} from '../core/content/lingjie-abyss.js';
import { LINGJIE_UNITS } from '../core/content/lingjie-forms.js';
import { RENJIE_WOMEN } from '../core/content/renjie-sects.js';
import { PARTNER_WOMEN, PARTNER_WOMAN_BY_ID, resolvePartnerWoman } from '../core/daemons/partner.js';
import { PET_SPECIES } from '../core/daemons/pet.js';
import { PET_ITEMS } from '../core/content/pet-items.js';

const pureWorld = (seed = 42) => makeWorld({ pureLingjie: true, seed });
const mkChar = async (w, id = 'vabyss', name = '地淵修士') => {
  const c = await newChar(w, id, name, '20 20 20 20', '3');
  c.s.rateLimited = () => false;
  return c;
};

test('v118 地淵與魔界邊境 12 房：座標／垂直分層／互逆出口／世界驗證乾淨', () => {
  const w = pureWorld();
  assert.equal(LINGJIE_ROOM_COUNT, 205);
  assert.equal(w.rooms.size, 205);
  assert.deepEqual(w.validate(), []);
  assert.equal(ABYSS_ROOM_IDS.length, 12);
  assert.equal(Object.keys(ABYSS_ROOMS).length, 3);
  const quotas = { 'w-lingjie-tianyuan': 37, 'w-lingjie-fengyuan-clans': 25, 'w-lingjie-mojie': 26 };
  for (const [zone, n] of Object.entries(quotas)) {
    assert.equal(w.zones.get(zone).rooms.length, n, `${zone} 房數`);
    const layout = LINGJIE_GEOGRAPHY[zone];
    for (const rid of Object.keys(layout.coords)) {
      if (!ABYSS_ROOM_IDS.includes(`${zone}/${rid}`)) continue;
      assert.ok(w.rooms.has(`${zone}/${rid}`), `新房 ${zone}/${rid}`);
    }
  }
  // 地淵三～六層垂直分層
  const T = 'w-lingjie-tianyuan/';
  const chain = ['diyuan-lair', 'diyuan-qingmu-hall', 'diyuan-yinling-hall', 'diyuan-zixue-cavern', 'diyuan-yinjia-pool'];
  for (let i = 0; i < chain.length - 1; i++) {
    assert.equal(w.room(T + chain[i]).exits.down, T + chain[i + 1], `${chain[i]} down 出口`);
    assert.equal(w.room(T + chain[i + 1]).exits.up, T + chain[i], `${chain[i + 1]} up 出口`);
  }
  assert.equal(w.room(T + 'diyuan-qingmu-hall').z, -4);
  assert.equal(w.room(T + 'diyuan-yinjia-pool').z, -7);
  assert.equal(w.room(T + 'minghe-qingyuan-dais').exits.west, T + 'minghe-island');
  // 木族聖地與魔界邊境
  assert.equal(w.room('w-lingjie-fengyuan-clans/muzu-tree-hall').exits.north, 'w-lingjie-fengyuan-clans/mumian-forest');
  assert.equal(w.room('w-lingjie-fengyuan-clans/mumian-forest').exits.north, 'w-lingjie-fengyuan-clans/mumian-tree-core');
  assert.equal(w.room('w-lingjie-mojie/allied-supply-camp').exits.south, 'w-lingjie-mojie/yitian-caiguang-tower');
  assert.equal(w.room('w-lingjie-mojie/yitian-caiguang-tower').exits.south, 'w-lingjie-mojie/huangquan-earthfire');
  assert.equal(w.room('w-lingjie-mojie/yitian-caiguang-tower').exits.west, 'w-lingjie-mojie/xiuluo-spider-nest');
  assert.equal(w.room('w-lingjie-mojie/xiuluo-spider-nest').exits.north, 'w-lingjie-mojie/kongyu-abyss');
  assert.equal(w.room('w-lingjie-mojie/xiuluo-spider-nest').exits.west, 'w-lingjie-mojie/biying-arena');
  // 全部新房出口互逆且方向與座標一致
  for (const full of ABYSS_ROOM_IDS) {
    const r = w.room(full);
    assert.ok(r && r.name && r.desc, `${full} 房定義`);
    for (const [dir, to] of Object.entries(r.exits)) {
      const t = w.room(to);
      assert.equal(t.zone, r.zone, `${full} 普通出口不出板塊`);
      assert.equal(directionBetween([r.x, r.y, r.z], [t.x, t.y, t.z]), dir, `${full} ${dir}→${to} 方向一致`);
      assert.ok(Object.values(t.exits).includes(full), `${full} ${dir}→${to} 互逆`);
    }
  }
  for (const ed of Object.values(ABYSS_EDGES)) for (const [a, b] of ed) assert.ok(a && b);
});

test('v118 地淵四大妖王、四大史詩與奇寶道具來源皆完整', () => {
  const w = pureWorld();
  assert.equal(ABYSS_NPC_IDS.length, 31);
  assert.equal(ABYSS_FOUR_KINGS.length, 4);
  const wantKings = [
    ['qingmu-yaowang', 'w-lingjie-tianyuan/diyuan-qingmu-hall', 1520, '木青'],
    ['liuzu-yaowang', 'w-lingjie-tianyuan/diyuan-yinling-hall', 1660, '六足'],
    ['dixue-laoguai', 'w-lingjie-tianyuan/diyuan-zixue-cavern', 1590, '地血老怪'],
    ['lan-guipo', 'w-lingjie-tianyuan/diyuan-yinjia-pool', 1610, '藍鬼婆'],
  ];
  for (const [id, room, level, alias] of wantKings) {
    const k = ABYSS_FOUR_KINGS.find((x) => x.id === id);
    assert.equal(k.room, room, `${id} 駐地`);
    assert.equal(k.level, level, `${id} 等級`);
    const proto = w.protos.get(`w-lingjie-tianyuan/${id}`);
    assert.ok(proto, `${id} NPC 已注入`);
    assert.equal(proto.level, level);
    assert.ok((proto.ids || []).includes(alias), `${id} 別名 ${alias}`);
    assert.ok(w.room(room).spawns.some((s) => [id, `w-lingjie-tianyuan/${id}`].includes(s.id) || s.npc === id), `${id} 駐地 spawn`);
  }
  // 四大史詩 metadata
  assert.equal(ABYSS_STORIES.length, 4);
  assert.deepEqual(ABYSS_STORIES.map((s) => s.id), ['zhenmo', 'tianyuan', 'minghe', 'biying']);
  for (const s of ABYSS_STORIES) assert.ok(s.name && s.steps.length >= 3, `${s.id} 步驟`);
  // 新增 8 件奇寶／秘術，且每件皆有掉落來源
  assert.equal(ABYSS_ITEM_IDS.length, 8);
  const dropSources = new Set();
  for (const p of w.protos.values()) for (const d of p.drops || []) dropSources.add(d.item);
  for (const id of ABYSS_ITEM_IDS) {
    assert.ok(w.protos.has(id), `道具 ${id} 已注入`);
    assert.ok(dropSources.has(id), `${id} 有掉落來源`);
  }
  // 關鍵 NPC 的劇情問答
  const proto = (id) => w.protos.get(id);
  assert.ok(Object.keys(proto('w-lingjie-tianyuan/qingmu-yaowang').ask).some((k) => /祭雷術/.test(k)));
  assert.ok(Object.keys(proto('w-lingjie-tianyuan/liuzu-yaowang').ask).some((k) => /冥河神乳/.test(k)));
  assert.ok(Object.keys(proto('w-lingjie-tianyuan/dixue-laoguai').ask).some((k) => /紫血傀儡/.test(k)));
  assert.ok(Object.keys(proto('w-lingjie-mojie/biying').ask).some((k) => /元罡罩/.test(k)));
  assert.ok(Object.keys(proto('w-lingjie-tianyuan/qingyuan-zi').ask).some((k) => /黃元子/.test(k)));
  const hasSpawn = (roomId, key) => w.room(roomId).spawns.some((s) => s.npc === key || String(s.id || '').endsWith(`/${key}`));
  assert.ok(hasSpawn('w-lingjie-tianyuan/ice-phoenix-peak', 'lingyuan-huashen'));
  assert.ok(hasSpawn('w-lingjie-wilds/bahuang-tianlang-steppe', 'yinyue'));
});

test('v118 四大史詩獎勵與奇寶實效：祭雷術、混沌二氣、豹麟獸化形、紫言鼎、元罡罩、木生珠', async () => {
  const w = pureWorld();
  const c = await mkChar(w);
  const p = c.player;
  const F = w.d.fanren, LJ = w.d.lingjie, Lw = w.d.leveling, C = w.d.combat;
  Lw.setLevel(p, 1700);
  assert.ok(p.fanren.lingjie.abyss, 'abyss 狀態已建立');
  assert.equal(p.fanren.lingjie.abyss.yuangangRounds, 0);

  // 1) 鎮魔鎖＋青木妖王（木青）：《祭雷術》上半部＋五色孔雀真血
  F.grantItem(p, 'w-lingjie-tianyuan/zhenmo-suo', 1);
  LJ.onKill(p, { protoId: 'w-lingjie-tianyuan/qingmu-yaowang', name: '青木妖王', level: 1520 });
  assert.equal(LJ._abyssInvHas(p, 'jilei-shu-shang'), true);
  assert.equal(LJ._abyssInvHas(p, 'wuse-kongque-xue'), true);
  let out = strip(await c.cmd('lingjie abyss jilei'));
  assert.match(out, /辟邪神雷威力 \+30%/);
  assert.equal(p.fanren.lingjie.abyss.jilei, true);
  assert.equal(LJ._abyssInvHas(p, 'jilei-shu-shang'), false, '習得後消耗《祭雷術》上半部');
  const demon = { name: '魔修', title: '魔道', has: (f) => f === 'demon' };
  assert.ok(Math.abs(LJ.damageMultiplier(p, demon) - 1.3) < 1e-6, '祭雷術令對魔物傷害 ×1.3');

  // 2) 黃泉地火・黃粱石靈 → 抽混沌二氣 → 豹麟獸化形
  LJ.onKill(p, { protoId: 'w-lingjie-mojie/huangliang-shiling', name: '黃粱石靈', level: 1600 });
  assert.equal(p.fanren.lingjie.abyss.huangliang, true);
  out = strip(await c.cmd('lingjie abyss huntun'));
  assert.match(out, /混沌二氣/);
  assert.match(out, /豹麟獸化形/);
  assert.equal(p.fanren.lingjie.abyss.huntun, true);
  assert.equal(LJ._abyssInvHas(p, 'huntun-erqi'), true);
  const baolin = p.pets?.pet_baolin;
  assert.ok(baolin, '豹麟獸已納入 pet 系統');
  assert.equal(baolin.name, '豹麟獸（化形）');
  assert.equal(baolin.stage, 'xianjie');
  assert.deepEqual(Object.keys(baolin.slots), ['pet_weapon', 'pet_armor', 'pet_core', 'pet_charm'], '支援 4 格靈寵裝備');
  assert.ok(baolin.skills.includes('火雷協戰'));
  assert.equal(PET_ITEMS.length, 39, '靈寵裝備維持 39 件');
  assert.equal(Object.keys(PET_SPECIES).length, 5);
  assert.equal(PET_SPECIES.baolin.eventOnly, true);
  assert.match(strip(await c.cmd('pet status')), /豹麟獸（化形）/);

  // 3) 倚天之戰：斬陰剎＋退血光分神 → 紫言鼎
  LJ.onKill(p, { protoId: 'w-lingjie-mojie/yinsha', name: '陰剎', level: 1620 });
  LJ.onKill(p, { protoId: 'w-lingjie-mojie/xueguang-fenshen', name: '血光聖祖分神', level: 1700 });
  assert.equal(p.fanren.lingjie.abyss.yitian, true);
  assert.equal(p.fanren.lingjie.abyss.ziyan, true);
  assert.equal(LJ._abyssInvHas(p, 'ziyan-ding'), true);

  // 4) 碧影之約：凶司王＋佛骨王 → 元罡罩（全傷減免 45%＋免控 3 回合）
  LJ.onKill(p, { protoId: 'w-lingjie-mojie/xiongsi-wang', name: '凶司王', level: 1800 });
  assert.equal(p.fanren.lingjie.abyss.yuangang, false, '僅斬凶司王尚未奪頭名');
  LJ.onKill(p, { protoId: 'w-lingjie-mojie/fogu-wang', name: '佛骨王', level: 1820 });
  assert.equal(p.fanren.lingjie.abyss.yuangang, true);
  assert.equal(LJ._abyssInvHas(p, 'yuangang-zhao'), true);
  out = strip(await c.cmd('lingjie abyss yuangang'));
  assert.match(out, /全傷害減免 45%/);
  assert.match(out, /3 回合/);
  assert.equal(p.fanren.lingjie.abyss.yuangangRounds, 3);
  assert.ok(Math.abs(LJ.combatModifiers(p).damageTakenMult - 0.55) < 1e-9, '元罡罩全傷害減免 45%');
  const dummy = w.clone('w-lingjie-tianyuan/liuzu-yaowang');
  dummy.moveTo(p.room());
  assert.equal(C.applyAweShock(p, dummy, 'yuanci', { rounds: 3, label: '元磁神光' }), false, '護罡期間免疫控場');
  assert.equal(p.fanren.lingjie.abyss.yuangangRounds, 3);
  LJ.tickAbyssTurn(p); LJ.tickAbyssTurn(p); LJ.tickAbyssTurn(p);
  assert.equal(p.fanren.lingjie.abyss.yuangangRounds, 0, '3 回合後護罡散去');
  assert.equal(LJ.immuneControl(p), false);

  // 5) 冥河青元子渡劫＋木族覆滅事件
  LJ.onKill(p, { protoId: 'w-lingjie-tianyuan/huangyuan-zi', name: '黃元子', level: 1790 });
  LJ.onKill(p, { protoId: 'w-lingjie-tianyuan/bumie-tianzun', name: '不滅天尊', level: 1800 });
  assert.equal(p.fanren.lingjie.abyss.qingyuan, true);
  LJ.onKill(p, { protoId: 'w-lingjie-fengyuan-clans/tuntian-shizu', name: '吞天聖祖', level: 1920 });
  assert.equal(p.fanren.lingjie.abyss.mumian, true);

  // 6) 木生珠：木棉聖樹核心煉化，致命傷免死一次滿血再生
  out = strip(await c.cmd('lingjie abyss musheng'));
  assert.match(out, /木棉聖樹核心/);
  goto(w, p, 'w-lingjie-fengyuan-clans/mumian-tree-core');
  out = strip(await c.cmd('lingjie abyss musheng'));
  assert.match(out, /不滅之體/);
  assert.equal(p.fanren.lingjie.abyss.musheng, true);
  assert.equal(LJ._abyssInvHas(p, 'musheng-zhu'), true);
  p.hp = 10;
  C.receiveDamage(p, 999999, null);
  assert.equal(p.hp, p.maxHp, '木生珠觸發滿血再生');
  assert.equal(p.fanren.lingjie.abyss.mushengUsed, true);
  p.hp = 10;
  C.receiveDamage(p, 5, null);
  assert.equal(p.hp, 5, '木生珠僅觸發一次');

  // 7) 重返天淵：冰鳳元陰＋青鸞真血
  goto(w, p, 'w-lingjie-tianyuan/ice-phoenix-peak');
  out = strip(await c.cmd('lingjie abyss qingluan'));
  assert.match(out, /青鸞真血/);
  assert.equal(p.fanren.lingjie.abyss.qingluanBlood, true);
  assert.equal(LJ._abyssInvHas(p, 'qingluan-jingxue'), true);

  // 8) 斬藍鬼婆救雙嬌
  LJ.onKill(p, { protoId: 'w-lingjie-tianyuan/lan-guipo', name: '藍鬼婆', level: 1610 });
  assert.equal(p.fanren.lingjie.abyss.yuanyaoRescued, true);
  assert.equal(p.fanren.lingjie.abyss.yanliRescued, true);
  out = strip(await c.cmd('lingjie abyss'));
  assert.match(out, /地淵四大妖王與四大史詩/);
  assert.match(out, /四大史詩主線/);
  assert.match(out, /鎮魔鎖/);
  assert.match(out, /元罡罩/);
});

test('v118 靈界雙修深化：銀月／冰魄仙子／藍藥／櫻仙子＋紫靈魔道／元瑤鬼道流派技能樹', async () => {
  assert.equal(RENJIE_WOMEN.length, 17);
  assert.equal(LINGJIE_WOMEN.length, 6);
  assert.equal(PARTNER_WOMEN.length, 23);
  assert.ok(RENJIE_WOMEN.every((w) => !/掌門$/.test(w.title || '')), '雙修女角全非掌門');
  const expect = {
    yinyue: ['銀月', 1640, 1.35, '忘情訣', '忘情天狼斬'],
    'bingpo-xianzi': ['冰魄仙子', 1820, 1.40, '大乘冰魄', '天鼎冰魄域'],
    ziling: ['紫靈（汪凝）', 1670, 1.30, '魔道', '天魔極魅印'],
    yuanyao: ['元瑤', 1540, 1.25, '鬼道', '幽冥玄鬼陣'],
    'ying-xianzi': ['櫻仙子', 1460, 1.20, '修羅蛛', '修羅蛛絲網'],
    'lan-yao': ['藍藥', 1350, 1.15, '空魚族', '空魚水遁癒'],
  };
  for (const [id, [name, level, mul, style, skill]] of Object.entries(expect)) {
    const wm = LINGJIE_WOMAN_BY_ID[id];
    assert.ok(wm, `${id} 在靈界雙修池`);
    assert.equal(wm.name, name);
    assert.equal(wm.level, level);
    assert.equal(wm.mul, mul);
    assert.equal(wm.style, style);
    assert.equal(wm.skill, skill);
    assert.ok(wm.room && wm.skillTree.includes(skill), `${id} 流派技能樹`);
    assert.ok(PARTNER_WOMAN_BY_ID[id], `${id} 可由 partner 解析`);
    assert.ok(!/掌門/.test(wm.title), `${id} 非掌門`);
  }
  // 紫靈／元瑤同名 id：低階走人界版、靈界高階走魔道／鬼道版
  const lowP = { level: 987, room: () => ({ id: 'w-x' }) };
  const highP = { level: 1700, room: () => ({ id: 'w-x' }) };
  assert.equal(resolvePartnerWoman('ziling', lowP).level, 840);
  assert.equal(resolvePartnerWoman('ziling', highP).level, 1670);
  assert.equal(resolvePartnerWoman('ziling', highP).style, '魔道');
  assert.equal(resolvePartnerWoman('yuanyao', highP).style, '鬼道');

  const w = pureWorld();
  const c = await mkChar(w, 'vpartner', '雙修流派');
  const p = c.player;
  const F = w.d.fanren, PF = w.d.partner, Lw = w.d.leveling;
  goto(w, p, 'w-lingjie-tianyuan/ice-phoenix-peak');
  Lw.setLevel(p, 987);
  F.grantItem(p, 'renjie/dianfeng-peiyuan-gong-yujian', 1);
  let out = strip(await c.cmd('partner learn'));
  assert.match(out, /已修成《顛鳳培元功》/);
  Lw.setLevel(p, 1820);
  out = strip(await c.cmd('dualcult 冰魄仙子'));
  assert.match(out, /已與【冰魄仙子】.*非掌門.*流派【大乘冰魄】.*雙修結侶/);
  assert.equal(p.partner.roster['bingpo-xianzi'].mul, 1.4);
  const b = PF.bonus(p);
  assert.equal(b.tier, 4);
  assert.equal(b.activePct, 49, '35% × 1.40（大乘冰魄共鳴）');
  out = strip(await c.cmd('partner style 紫靈'));
  assert.match(out, /流派：魔道/);
  assert.match(out, /天魔極魅印/);
  out = strip(await c.cmd('partner style 元瑤'));
  assert.match(out, /流派：鬼道/);
  assert.match(out, /幽冥玄鬼陣/);
  out = strip(await c.cmd('partner styles'));
  for (const kw of ['忘情訣', '大乘冰魄', '魔道', '鬼道', '修羅蛛', '空魚族', '銀月', '冰魄仙子', '藍藥', '櫻仙子']) assert.ok(out.includes(kw), `partner styles 含 ${kw}`);
  out = strip(await c.cmd('partner status'));
  assert.match(out, /可收錄女角（17 位全非掌門）/);
  assert.match(out, /靈界雙修池（6 位/);
  // 實戰反哺：靈界道侶確實乘進 partner.outgoingMultiplier
  assert.ok(PF.outgoingMultiplier(p, { name: '試煉傀儡' }) > 1.2);
});

test('v118 全階段傀儡：元後／魔晶（攻防陣型）／紫血（反彈 20% 煞氣）與蟹道人', async () => {
  const ids = Object.fromEntries(LINGJIE_UNITS.map((u) => [u.id, u]));
  assert.equal(ids.yuanhou.minLevel, 666);
  assert.equal(ids.mojing.minLevel, 987);
  assert.equal(ids.zixue.minLevel, 1300);
  assert.equal(ids.xiedaoren.minLevel, 1940);
  assert.equal(ids.quhun.minLevel, 1);

  const w = pureWorld();
  const c = await mkChar(w, 'vpuppet', '傀儡測試');
  const p = c.player;
  const F = w.d.fanren, Lw = w.d.leveling, C = w.d.combat;
  Lw.setLevel(p, 700);
  let out = strip(await c.cmd('deploy 1 元後傀儡'));
  assert.match(out, /第 1 槽部署【元後傀儡】：獨立 HP 9000\/9000/);
  out = strip(await c.cmd('deploy 2 魔晶傀儡'));
  assert.match(out, /境界不足.*L987/);
  assert.equal(F.ensure(p).slots[1], null);

  Lw.setLevel(p, 1400);
  out = strip(await c.cmd('deploy 2 魔晶傀儡'));
  assert.match(out, /第 2 槽部署【魔晶傀儡】：獨立 HP 12000\/12000/);
  out = strip(await c.cmd('deploy 3 紫血傀儡'));
  assert.match(out, /第 3 槽部署【紫血傀儡】：獨立 HP 16000\/16000/);
  assert.deepEqual(F.deployedUnitIds(p), ['yuanhou', 'mojing', 'zixue']);

  // 魔晶傀儡攻防陣型
  assert.equal(F.puppetFormation(p), '重斬');
  out = strip(await c.cmd('lingjie abyss formation 重斬'));
  assert.match(out, /魔晶重斬/);
  const outAtk = F.puppetOutgoingMultiplier(p, {}, 'spells');
  assert.ok(outAtk > 1.1, `重斬＋元後＋紫血增幅 ${outAtk}`);
  out = strip(await c.cmd('lingjie abyss formation 盾牆'));
  assert.match(out, /魔晶盾牆/);
  const inDef = F.puppetIncomingMultiplier(p, {}, {});
  assert.ok(inDef < 0.85, `盾牆＋紫血護甲減傷 ${inDef}`);
  assert.equal(F.puppetReflect(p, {}, 1000), 200, '紫血傀儡反彈 20% 煞氣');

  // 反傷實戰：以 NPC 攻擊玩家，紫血傀儡反彈 20% 給攻擊者
  const foe = w.clone('w-lingjie-tianyuan/liuzu-yaowang');
  foe.moveTo(p.room());
  const foeMax = foe.maxHp;
  p.hp = p.maxHp;
  const hpBefore = p.hp;
  C.receiveDamage(p, 1000, foe);
  const hpLoss = hpBefore - p.hp;
  assert.ok(hpLoss > 0, '玩家受到傷害');
  assert.equal(foeMax - foe.hp, Math.round(hpLoss * 0.2), '紫血符爆反彈 20% 煞氣傷害給攻擊者');

  // 元後傀儡單獨部署亦有效
  F.recall(p, 'all');
  Lw.setLevel(p, 987);
  out = strip(await c.cmd('deploy 1 元後傀儡'));
  assert.match(out, /元後傀儡/);
  assert.ok(F.puppetOutgoingMultiplier(p, {}, 'unarmed') > 1.05, '元後傀儡媲美元嬰後期');
});
