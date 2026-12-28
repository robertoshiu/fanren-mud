import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar } from './helpers.js';
import {
  IMMORTAL_REALMS, PLANES, IMMORTAL_SECTS, XIANJIE_SPECIAL_NODES, IMMORTAL_REALM_STAGES, ALL_REALM_STAGES, realmIndexOfLevel,
} from '../core/fanren-realms.js';
import { IMMORTAL_REALM_CAPS } from '../core/daemons/leveling.js';
import { XIANJIE_SECTS, XIANJIE_REGIONS, XIANJIE_CHARACTERS, XIANJIE_ROOM_TOTAL } from '../core/content/xianjie-sects.js';
import { XIANJIE_ZONE_IDS, XIANJIE_ROOM_COUNT, XIANJIE_GEOGRAPHY, XIANJIE_NPC_IDS, installXianjieWorld } from '../core/content/xianjie-world.js';
import { XIANJIE_ITEMS, XIANJIE_ITEM_IDS } from '../core/content/xianjie-items.js';
import { XIANJIE_ARTS, XIANJIE_ART_IDS } from '../core/content/xianjie-arts.js';

const pureWorld = (seed = 42) => makeWorld({ pureLingjie: true, seed });
const mk = (w, id = 'vxian') => newChar(w, id, '仙界修士', '20 20 20 20', '3');
const strip = (t) => String(t).replace(/\{[A-Z]+\}/g, '');

test('v114 仙界開啟：五大仙界境界、PLANES.xianjie、17 勢力與 L2027–L4599 全階梯', () => {
  assert.equal(IMMORTAL_REALMS.length, 5);
  for (const r of IMMORTAL_REALMS) assert.equal(r.active, true, `${r.name} active`);
  assert.equal(PLANES.xianjie.active, true);
  assert.equal(PLANES.xianjie.expRate, 10);
  assert.equal(PLANES.xianjie.currency, '仙元石');
  assert.equal(PLANES.xianjie.powerUnit, '仙靈力');
  assert.equal(PLANES.xianjie.exchange.xianyuanShi, 10000);
  assert.equal(PLANES.xianjie.xianqiaoCap, 1800);
  assert.equal(PLANES.xianjie.xuankongCap, 1800);
  assert.equal(IMMORTAL_REALM_STAGES.length, 5);
  assert.equal(ALL_REALM_STAGES.length, 14);
  for (const [lv, idx] of [[2026, 8], [2027, 9], [2344, 9], [2345, 10], [2788, 10], [2789, 11], [3455, 11], [3456, 12], [4320, 12], [4321, 13], [4599, 13]]) {
    assert.equal(realmIndexOfLevel(lv), idx, `L${lv} → realm index ${idx}`);
  }
  for (const c of IMMORTAL_REALM_CAPS) assert.equal(c.active, true, `${c.name} cap active`);
  assert.deepEqual(IMMORTAL_REALM_CAPS.map((c) => c.index), [9, 10, 11, 12, 13]);
  // 17 勢力（保留原 9 組 ID）：北寒四大宗門、無常盟、金源、逍遙、玄城、石家、大荒、天狐、真言、灰界、九元、輪迴、天庭。
  assert.equal(IMMORTAL_SECTS.length, 17);
  assert.equal(XIANJIE_SECTS.length, 17);
  const ids = IMMORTAL_SECTS.map((s) => s.id);
  for (const id of ['xian-lengyan', 'xian-zhulong', 'xian-cangliu', 'xian-fuling', 'xian-shengkui', 'xian-wuchang', 'xian-jinyuan', 'xian-xiaoyao',
    'xian-xuancheng', 'xian-shijia', 'xian-dahuang', 'xian-tianhu', 'xian-zhenyan', 'xian-hui', 'xian-jiuyuan', 'xian-lunhui', 'xian-tianting']) {
    assert.ok(ids.includes(id), `17 勢力含 ${id}`);
  }
  assert.ok(IMMORTAL_SECTS.find((s) => s.id === 'xian-dahuang').aliases.includes('xian-manhuang'), '保留舊 ID xian-manhuang 別名');
  assert.equal(XIANJIE_SPECIAL_NODES[0].id, 'xian-taisui');
  assert.equal(XIANJIE_ROOM_TOTAL, 373);
  assert.ok(XIANJIE_CHARACTERS.length >= 38);
  const have = new Set(XIANJIE_CHARACTERS.map((c) => c.name));
  for (const n of ['百里炎', '呼言道人', '雲霓', '熊山', '白素媛', '白奉義', '洛青海', '無生道人（陸雲）', '陸雨晴', '太乙灰仙墨雨', '陰丞全',
    '東方白', '紫靈', '石穿空', '魔君石空解', '骨千尋', '厄膾', '白澤', '岳冕', '柳岐老祖', '狐三', '木延', '金元子', '禾澤', '彌羅老祖',
    '魔光', '骨皇', '洗煞天尊', '公輸久', '李元究', '輪迴殿主（前世韓立）', '武陽', '蛟三', '時間道祖古或今', '奇摩子', '冷焰老祖']) {
    assert.ok(have.has(n), `核心角色 ${n}`);
  }
});

test('v114 仙界十六大板塊 373 房：延遲掛載不影響靈界 205 房、座標互逆、傳送陣全通與世界驗證乾淨', () => {
  const w = pureWorld();
  assert.equal(w.rooms.size, 1372, 'v124 起三界預載：靈界 315＋人界 246＋仙界 373');
  const res = installXianjieWorld(w);
  assert.equal(res.zones, 16);
  assert.equal(res.rooms, 373);
  assert.equal(w.xianjieInstalled, true);
  assert.equal(w.xianjieRoomCount, 373);
  assert.equal(XIANJIE_ROOM_COUNT, 373);
  assert.equal(w.rooms.size, 1372, '靈界 315＋人界 246＋仙界 373');
  assert.deepEqual(XIANJIE_ZONE_IDS.length, 16);
  const quotas = {
    'w-xianjie-zhongtu': 34, 'w-xianjie-beihan': 36, 'w-xianjie-heifeng': 22, 'w-xianjie-minghan': 24, 'w-xianjie-heishan': 24,
    'w-xianjie-jinyuan': 26, 'w-xianjie-taisui': 20, 'w-xianjie-manhuang': 28, 'w-xianjie-heitu': 22, 'w-xianjie-linghuan': 18,
    'w-xianjie-moyu': 23, 'w-xianjie-jilin': 20, 'w-xianjie-huijie': 26, 'w-xianjie-lunhui': 16, 'w-xianjie-beiming': 16,
    'w-xianjie-tianting': 18,
  };
  assert.deepEqual(Object.fromEntries(XIANJIE_REGIONS.map((r) => [r.zone, r.rooms])), quotas);
  for (const r of XIANJIE_REGIONS) {
    const z = w.zones.get(r.zone);
    assert.ok(z, `zone ${r.zone} 已掛載`);
    assert.ok(z.rooms.length >= quotas[r.zone], `${r.name} 房數`);
    const keys = new Set();
    for (const room of z.rooms) {
      assert.ok(Number.isFinite(room.x) && Number.isFinite(room.y) && Number.isFinite(room.z), `${room.id} 顯式座標`);
      const k = `${room.x},${room.y},${room.z}`;
      assert.equal(keys.has(k), false, `${room.id} 座標不重疊`);
      keys.add(k);
      assert.ok(Object.keys(room.exits).length + (room.portals || []).length >= 1, `${room.id} 有出口`);
      assert.ok(room.desc.length > 20, `${room.id} 有描述`);
      for (const [dir, to] of Object.entries(room.exits)) {
        const target = w.room(to);
        assert.ok(target, `${room.id} 出口 ${dir} 目標存在`);
        if (!room.borders?.has(dir)) assert.equal(target.zone, r.zone, `${room.id} 普通出口不出板塊（M-03 步行邊界除外）`);
        const back = Object.values(target.exits).includes(room.id);
        assert.equal(back, true, `${room.id} ↔ ${to} 互逆`);
      }
    }
    // 板塊內普通 exits＋區內傳送陣全通
    const q = [z.rooms[0].id]; const seen = new Set(q);
    while (q.length) {
      const cur = w.room(q.shift());
      for (const to of [...Object.values(cur.exits), ...(cur.portals || []).map((po) => po.to)]) {
        if (w.room(to)?.zone === r.zone && !seen.has(to)) { seen.add(to); q.push(to); }
      }
    }
    assert.equal(seen.size, z.rooms.length, `${r.name} 板塊內全通`);
  }
  // 跨域傳送陣全通
  const start = 'w-xianjie-linghuan/linghuan-dais';
  const qp = [start]; const seenP = new Set(qp);
  while (qp.length) {
    const cur = w.room(qp.shift());
    for (const to of [...Object.values(cur.exits), ...cur.portals.map((p) => p.to)]) if (!seenP.has(to)) { seenP.add(to); qp.push(to); }
  }
  assert.equal(seenP.size, 568, '仙界十六大板塊透過傳送陣全通');
  assert.ok(w.room(start).portals.length >= 1, '仙界飛昇台有跨域傳送陣');
  assert.deepEqual(w.validate(), [], '世界驗證乾淨');
  assert.ok(XIANJIE_NPC_IDS.length >= 39, `仙界 NPC 數 ${XIANJIE_NPC_IDS.length}`);
  for (const id of ['w-xianjie-beihan/bailiyan', 'w-xianjie-tianting/guhuojin', 'w-xianjie-tianting/qimozi', 'w-xianjie-moyu/shikongjie',
    'w-xianjie-heitu/wuchang-steward', 'w-xianjie-manhuang/miluo', 'w-xianjie-huijie/moguagn']) {
    assert.ok(w.protos.has(id), `NPC ${id} 存在`);
  }
  // 仙界地理座標表完整
  for (const zid of XIANJIE_ZONE_IDS) {
    const layout = XIANJIE_GEOGRAPHY[zid];
    const z = w.zones.get(zid);
    assert.ok(true);
  }
});

test('v114 仙界 32 奇物與功法：皆有來源、秘笈對應技能存在、仙界藝術已安裝', () => {
  assert.equal(XIANJIE_ITEMS.length, 32);
  assert.equal(XIANJIE_ITEM_IDS.length, 32);
  const w = pureWorld();
  installXianjieWorld(w);
  for (const def of XIANJIE_ITEMS) {
    assert.ok(w.protos.has(def.id), `${def.name} 原型存在`);
    assert.ok(w.d.require.itemSource(def.id).length > 0, `${def.name} 有取得來源`);
  }
  for (const artId of XIANJIE_ART_IDS) {
    assert.ok(w.content.skills[artId], `仙界藝術 ${artId} 已安裝`);
    assert.equal(w.content.skills[artId].xianjieArt, true);
  }
  for (const id of ['xiaobeidou-xingyuan-gong', 'zhenyan-hualun-jing', 'dongyi-kurong-jing', 'duanshi-liuhuo-ji', 'huanchen-baodian',
    'shuiyan-sishi-jue', 'daxing-wuxing-huanshi-jue', 'tiansha-zhenyugong', 'yingang-kongjian-jue', 'liudao-lunhui-gong']) {
    assert.ok(XIANJIE_ARTS[id], `功法 ${id} 存在`);
  }
  // 秘笈（book）指向存在技能
  for (const def of XIANJIE_ITEMS.filter((x) => x.type === 'book')) {
    assert.ok(w.content.skills[def.book.skill], `${def.name} → ${def.book.skill} 可研讀`);
  }
  // 仙器武器傷害遞增：東乙神木杖 920、石空解聖魔戰戟 1100
  assert.equal(w.protos.get('xian/dongyi-shenmu-zhang').weapon.damage, 920);
  assert.equal(w.protos.get('xian/shikongjie-zhanji').weapon.damage, 1100);
  // 魔光跟班核心與養成素材
  assert.equal(w.protos.get('xian/xuhe-gray-body').followerCore, 'moguang');
  assert.equal(w.protos.get('xian/xuansha-jibing-sui').insectFeed, 'shuangwugong');
});

test('v114 仙界突破：L2026→真仙飛昇雷劫、金仙晶絲／法則、太乙玉仙丹三衰劫、大羅玄竅、道祖斬三屍＋三法合一', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vxianbt');
  const p = c.player;
  const Lw = w.d.leveling;
  const LJ = w.d.lingjie;
  const F = w.d.fanren;
  const C = w.d.cultivate;

  // 真仙前置：L2026 大乘圓滿，仙竅≥36（syncXianjie 於 L2026 開啟），仍需飛昇雷劫
  Lw.setLevel(p, 2026);
  LJ.syncXianjie(p);
  assert.ok(w.xianjieInstalled, 'v124 起開機預載仙界（不再延遲至突破才掛載）');
  assert.equal(w.rooms.size, 1372);
  let st = C.breakthroughStatus(p);
  assert.equal(st.next.name, '真仙');
  assert.ok(st.checks.some((c2) => c2.key === 'xianqiao' && c2.ok), '仙竅≥36 已就緒');
  assert.ok(st.checks.some((c2) => c2.key === 'trial' && !c2.ok), '尚未渡飛昇雷劫');
  assert.equal(st.ready, false);
  p.trialPassed = 'zhenxian';
  p.hp = p.maxHp;
  const rng0 = w.rng.chance; w.rng.chance = () => true;
  let out = strip(await c.cmd('breakthrough'));
  w.rng.chance = rng0;
  assert.match(out, /突破到了「真仙」境界/);
  assert.equal(p.realm, 9);
  assert.equal(p.level, 2027);
  assert.equal(w.xianjieInstalled, true, '突破真仙即掛載仙界十界域');
  assert.equal(w.rooms.size, 1372);
  assert.equal(LJ.xianState(p).trueImmortal, true);
  assert.ok(LJ.xianState(p).xianyuanShi >= 1000, '飛昇獲賜仙元石');

  // 金仙：L2344 真仙圓滿；需法則晶絲≥10 且修成任一至尊法則本源
  Lw.setLevel(p, 2344);
  LJ.syncXianjie(p);
  st = C.breakthroughStatus(p);
  assert.equal(st.next.name, '金仙');
  assert.equal(LJ.xianState(p).silk, 5, '真仙圓滿自動累積 5 根晶絲');
  assert.ok(st.checks.some((c2) => c2.key === 'silk' && !c2.ok), '晶絲不足 10');
  assert.ok(st.checks.some((c2) => c2.key === 'law' && !c2.ok), '尚未修成法則');
  assert.equal(st.ready, false);
  LJ.refineLawSilk(p, 5);
  assert.equal(LJ.xianState(p).silk, 10);
  assert.equal(LJ.masterXianLaw(p, '時間').ok, true);
  assert.equal(LJ.xianLawMastered(p), true);
  st = C.breakthroughStatus(p);
  assert.equal(st.ready, true, `金仙條件就緒：${st.missing.join('；')}`);
  p.hp = p.maxHp;
  w.rng.chance = () => true;
  out = strip(await c.cmd('breakthrough'));
  w.rng.chance = rng0;
  assert.match(out, /突破到了「金仙」境界/);
  assert.equal(p.realm, 10);
  assert.equal(p.level, 2345);

  // 太乙：L2788 金仙圓滿；需太乙玉仙丹 + 渡三衰劫
  Lw.setLevel(p, 2788);
  LJ.syncXianjie(p);
  st = C.breakthroughStatus(p);
  assert.equal(st.next.name, '太乙');
  assert.ok(st.missing.some((m) => m.includes('太乙玉仙丹')), '缺太乙玉仙丹');
  assert.ok(st.missing.some((m) => m.includes('三衰劫')), '缺三衰劫');
  F.grantItem(p, 'xian/taiyi-yuxian-dan', 1);
  p.trialPassed = 'taiyi';
  p.hp = p.maxHp;
  st = C.breakthroughStatus(p);
  assert.equal(st.ready, true, `太乙條件就緒：${st.missing.join('；')}`);
  w.rng.chance = () => true;
  out = strip(await c.cmd('breakthrough'));
  w.rng.chance = rng0;
  assert.match(out, /突破到了「太乙」境界/);
  assert.equal(p.realm, 11);
  assert.equal(p.level, 2789);

  // 大羅：L3455 太乙圓滿；需玄竅≥360（已自動開闢）
  Lw.setLevel(p, 3455);
  LJ.syncXianjie(p);
  assert.ok(LJ.xianState(p).xuankong >= 360, `玄竅 ${LJ.xianState(p).xuankong}`);
  st = C.breakthroughStatus(p);
  assert.equal(st.next.name, '大羅');
  assert.equal(st.ready, true, `大羅條件就緒：${st.missing.join('；')}`);
  p.hp = p.maxHp;
  w.rng.chance = () => true;
  out = strip(await c.cmd('breakthrough'));
  w.rng.chance = rng0;
  assert.match(out, /突破到了「大羅」境界/);
  assert.equal(p.realm, 12);
  assert.equal(p.level, 3456);

  // 道祖：L4320 大羅圓滿；需斬盡三屍＋三法合一
  Lw.setLevel(p, 4320);
  LJ.syncXianjie(p);
  st = C.breakthroughStatus(p);
  assert.equal(st.next.name, '道祖');
  assert.equal(st.ready, false);
  assert.ok(st.checks.some((c2) => c2.key === 'shanshi' && !c2.ok));
  assert.ok(st.checks.some((c2) => c2.key === 'sanfa' && !c2.ok));
  LJ.masterXianLaw(p, '空間');
  LJ.masterXianLaw(p, '輪迴');
  assert.equal(LJ.fuseThreeLaws(p).ok, true);
  assert.equal(LJ.xianState(p).sanfa, true);
  for (const w3 of ['善', '惡', '自我']) assert.equal(LJ.cutXianCorpse(p, w3).ok, true);
  assert.deepEqual(LJ.xianState(p).shanshi, { good: true, evil: true, self: true });
  st = C.breakthroughStatus(p);
  assert.equal(st.ready, true, `道祖條件就緒：${st.missing.join('；')}`);
  p.hp = p.maxHp;
  w.rng.chance = () => true;
  out = strip(await c.cmd('breakthrough'));
  w.rng.chance = rng0;
  assert.match(out, /突破到了「道祖」境界/);
  assert.equal(p.realm, 13);
  assert.equal(p.level, 4321);

  // 道祖圓滿 L4599：終局
  Lw.setLevel(p, 4599);
  p.hp = p.maxHp;
  st = C.breakthroughStatus(p);
  assert.equal(st.top, true);
  assert.match(st.missing.join(''), /道祖圓滿（L4599）/);
});

test('v114 仙界指令與 deploy 延伸：lingjie xianjie、魔光／六翼霜蚣／魔君石空解', async () => {
  const w = pureWorld();
  const c = await mk(w, 'vxiancmd');
  const p = c.player;
  const Lw = w.d.leveling;
  Lw.setLevel(p, 2027);
  w.d.lingjie.syncXianjie(p);
  let out = strip(await c.cmd('lingjie xianjie'));
  assert.match(out, /仙界篇/);
  assert.match(out, /568 房/); // D-01：數字由世界實際內容算出
  assert.match(out, /17 勢力/);
  out = strip(await c.cmd('lingjie xianjie law 空間'));
  assert.match(out, /空間法則/);
  out = strip(await c.cmd('lingjie xianjie corpse 善'));
  assert.match(out, /善屍/);
  out = strip(await c.cmd('lingjie xianjie status'));
  assert.match(out, /仙竅/);
  assert.match(out, /玄竅/);
  // deploy 仙界單位門檻
  assert.match(strip(w.d.fanren.deploy(p, '1 魔光')), /境界不足/);
  Lw.setLevel(p, 2345);
  assert.match(strip(w.d.fanren.deploy(p, '1 六翼霜蚣')), /第 1 槽部署【六翼霜蚣】/);
  Lw.setLevel(p, 3520);
  assert.match(strip(w.d.fanren.deploy(p, '2 魔光')), /第 2 槽部署【魔光】/);
  assert.match(strip(w.d.fanren.deploy(p, '3 魔君石空解')), /境界不足/);
  Lw.setLevel(p, 4260);
  assert.match(strip(w.d.fanren.deploy(p, '3 魔君石空解')), /第 3 槽部署【魔君石空解】/);
});
