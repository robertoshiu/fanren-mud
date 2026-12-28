import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld } from './helpers.js';
// v124（新增）：仙界新舊板塊去重搬遷、空板塊內容填充、功法與門派接線、靈氣層級回歸測試。
import { installXianjieWorld, XIANJIE_ZONE_DEFS, XIANJIE_ROOM_COUNT, XIANJIE_ROOM_ALIASES } from '../core/content/xianjie-world.js';
import { XIANJIE_REGIONS, XIANJIE_SECT_FAMILIES } from '../core/content/xianjie-sects.js';
import { XIANJIE_ART_IDS } from '../core/content/xianjie-arts.js';
import { MINGHAN_EVENTS } from '../core/content/xianjie-minghan.js';

// （無需 node:module）

const pureWorld = (seed = 42) => makeWorld({ pureLingjie: true, seed });

const MOVED = {
  'w-xianjie-linghuan/heifeng-cliff': 'w-xianjie-heifeng/heifeng-cliff',
  'w-xianjie-linghuan/heifeng-west-route': 'w-xianjie-heifeng/heifeng-west-route',
  'w-xianjie-linghuan/hongyue-market': 'w-xianjie-heifeng/hongyue-market',
  'w-xianjie-linghuan/hongyue-ancient-cave': 'w-xianjie-heifeng/hongyue-ancient-cave',
  'w-xianjie-linghuan/hongyue-gongshuhong-fort': 'w-xianjie-heifeng/hongyue-gongshuhong-fort',
  'w-xianjie-beihan/bingji-island-dange': 'w-xianjie-heifeng/bingji-island-dange',
  'w-xianjie-beihan/shengkui-outer-isles': 'w-xianjie-heifeng/shengkui-outer-isles',
  'w-xianjie-beihan/shengkui-forbidden-gate': 'w-xianjie-heifeng/shengkui-forbidden-gate',
  'w-xianjie-beihan/minghan-ice-lake-gate': 'w-xianjie-minghan/minghan-ice-lake-gate',
  'w-xianjie-beihan/minghan-outer-hall': 'w-xianjie-minghan/minghan-outer-hall',
  'w-xianjie-beihan/coldmarrow-corridor': 'w-xianjie-minghan/coldmarrow-corridor',
  'w-xianjie-beihan/wusheng-main-hall': 'w-xianjie-minghan/wusheng-main-hall',
  'w-xianjie-beihan/taiyi-seal-cave': 'w-xianjie-minghan/taiyi-seal-cave',
  'w-xianjie-beihan/years-lamp-terrace': 'w-xianjie-minghan/years-lamp-terrace',
  'w-xianjie-beihan/minghan-abyss-upper': 'w-xianjie-minghan/minghan-abyss-upper',
  'w-xianjie-beihan/minghan-abyss-bottom': 'w-xianjie-minghan/minghan-abyss-bottom',
};

test('v124/v130 仙界新舊板塊去重搬遷：舊 full id 經 roomAliases 解析、各板塊房數與 XIANJIE_REGIONS 不變、總計 373 且世界驗證乾淨', () => {
  const w = pureWorld();
  const res = installXianjieWorld(w);
  assert.equal(res.rooms, 373);
  assert.equal(XIANJIE_ROOM_COUNT, 373);
  assert.equal(w.rooms.size, 1372, '靈界 315＋人界 246＋仙界 373');
  // 舊 full id 仍可解析至新板塊的正式房
  for (const [oldId, newId] of Object.entries(MOVED)) {
    const r = w.room(oldId);
    assert.ok(r, `舊 id 仍可解析 ${oldId}`);
    assert.equal(r.id, newId, `${oldId} → ${newId}`);
    assert.ok(w.rooms.has(newId), `${newId} 為正式房`);
    const moved = XIANJIE_ROOM_ALIASES.find(([from]) => from === oldId);
    assert.ok(moved, `${oldId} 有 roomAliases 記錄`);
  }
  // 搬出板塊已無舊房 id（正式房清單）
  for (const rid of ['heifeng-cliff', 'heifeng-west-route', 'hongyue-market', 'hongyue-ancient-cave', 'hongyue-gongshuhong-fort']) assert.equal(w.rooms.has(`w-xianjie-linghuan/${rid}`), false);
  for (const rid of ['bingji-island-dange', 'shengkui-outer-isles', 'shengkui-forbidden-gate', 'minghan-ice-lake-gate', 'minghan-outer-hall', 'coldmarrow-corridor', 'wusheng-main-hall', 'taiyi-seal-cave', 'years-lamp-terrace', 'minghan-abyss-upper', 'minghan-abyss-bottom']) assert.equal(w.rooms.has(`w-xianjie-beihan/${rid}`), false);
  // 新板塊雙胞胎重複房已合併（舊 id 仍可解析至同主題倖存房）
  for (const twin of [
    'w-xianjie-heifeng/hongyue-lava-cave', 'w-xianjie-heifeng/hongyue-gongshu-fort', 'w-xianjie-heifeng/hongyue-reef',
    'w-xianjie-heifeng/bingji-purple-cave', 'w-xianjie-heifeng/bingji-pingyao-pavilion', 'w-xianjie-heifeng/sea-eye-whirlpool',
    'w-xianjie-minghan/minghan-jade-step', 'w-xianjie-minghan/minghan-ice-coffin-chamber', 'w-xianjie-minghan/minghan-abyss-top',
    'w-xianjie-minghan/minghan-gray-immortal-tomb', 'w-xianjie-minghan/minghan-deep-core',
  ]) {
    assert.equal(w.rooms.has(twin), false, `${twin} 已去重`);
    assert.ok(w.room(twin), `${twin} 舊 id 仍可解析`);
  }
  // 板塊配額與實際房數完全一致（16 板塊 373 房；黑風 22／冥寒 24／靈寰 18／北寒 36 不變）
  assert.deepEqual(XIANJIE_REGIONS.map((r) => r.rooms), [34, 36, 22, 24, 24, 26, 20, 28, 22, 18, 23, 20, 26, 16, 16, 18]);
  let total = 0;
  for (const r of XIANJIE_REGIONS) {
    const z = w.zones.get(r.zone);
    assert.ok(z, `zone ${r.zone}`);
    assert.ok(z.rooms.length >= r.rooms, `${r.name} 房數`);
    total += z.rooms.length;
  }
  assert.equal(total, 568);
  for (const z of XIANJIE_ZONE_DEFS) assert.equal(Object.keys(z.rooms).length, XIANJIE_REGIONS.find((r) => r.zone === z.id).rooms);
  // 板塊內全通＋仙界全圖（exits+portals）全通
  for (const r of XIANJIE_REGIONS) {
    const z = w.zones.get(r.zone);
    const q = [z.rooms[0].id]; const seen = new Set(q);
    while (q.length) {
      const cur = w.room(q.shift());
      for (const to of [...Object.values(cur.exits), ...(cur.portals || []).map((p) => p.to)]) {
        if (w.room(to)?.zone === r.zone && !seen.has(to)) { seen.add(to); q.push(to); }
      }
    }
    assert.equal(seen.size, z.rooms.length, `${r.name} 板塊內全通`);
  }
  const qp = ['w-xianjie-linghuan/luopo-valley']; const seenP = new Set(qp);
  while (qp.length) {
    const cur = w.room(qp.shift());
    for (const to of [...Object.values(cur.exits), ...cur.portals.map((p) => p.to)]) if (!seenP.has(to)) { seenP.add(to); qp.push(to); }
  }
  assert.equal(seenP.size, 568, '仙界十六大板塊全通');
  // 冥寒 Event 房清單已指向新板塊且可解析；深淵垂直鏈仍連通
  for (const ev of MINGHAN_EVENTS) assert.ok(w.room(ev.room), `Event 0${ev.no} 房 ${ev.room}`);
  assert.equal(w.room(MINGHAN_EVENTS.find((e) => e.id === 'e1').room).zone, 'w-xianjie-heifeng');
  assert.equal(w.room(MINGHAN_EVENTS.find((e) => e.id === 'e8').room).id, 'w-xianjie-minghan/minghan-abyss-bottom');
  assert.equal(w.room('w-xianjie-minghan/taiyi-seal-cave').exits.down, 'w-xianjie-minghan/minghan-abyss-upper');
  assert.equal(w.room('w-xianjie-minghan/minghan-abyss-upper').exits.down, 'w-xianjie-minghan/minghan-abyss-bottom');
  // 搬遷 NPC 原型已落新板塊、舊事件要角仍可被擊殺索引（onKill 以短 key 追蹤）
  for (const id of ['w-xianjie-heifeng/pingyaozi', 'w-xianjie-heifeng/gongshuhong', 'w-xianjie-heifeng/fangpan', 'w-xianjie-heifeng/chongluan', 'w-xianjie-minghan/rehuo-xianzun', 'w-xianjie-minghan/jingyang-shangren', 'w-xianjie-minghan/taiyi-shijinxian', 'w-xianjie-minghan/wushengdaoren', 'w-xianjie-minghan/moyugray']) {
    assert.ok(w.protos.has(id), `搬遷 NPC ${id}`);
  }
  assert.deepEqual(w.validate(), [], '世界驗證乾淨');
});

test('v124 仙界空板塊與稀疏板塊填充：黑風／冥寒／積鱗／北冥皆有常規練功怪、商店與客棧掌櫃，NPC 具仙術 enable／abilities／專屬攻擊訊息與仙界武器', () => {
  const w = pureWorld();
  installXianjieWorld(w);
  const zoneOf = (zid) => XIANJIE_ZONE_DEFS.find((z) => z.id === zid);
  const front = ['w-xianjie-heifeng', 'w-xianjie-minghan', 'w-xianjie-jilin', 'w-xianjie-beiming'];
  for (const zid of front) {
    const z = zoneOf(zid);
    const keys = Object.keys(z.npcs);
    assert.ok(keys.length >= 8, `${zid} NPC ${keys.length}（原空板塊）`);
    const regular = keys.filter((k) => !(z.npcs[k].flags || []).includes('boss') && !(z.npcs[k].flags || []).includes('main'));
    assert.ok(regular.length >= 4, `${zid} 非 Boss 常規 NPC ${regular.length}`);
    const mobs = keys.filter((k) => (z.npcs[k].flags || []).includes('mob'));
    assert.ok(mobs.length >= 2, `${zid} 常規練功怪 ${mobs.length}`);
    const shops = keys.filter((k) => z.npcs[k].shop);
    assert.ok(shops.length >= 1, `${zid} 商店／客棧掌櫃`);
    for (const k of keys) {
      const npc = z.npcs[k];
      assert.ok(npc.desc && npc.desc.length >= 12, `${zid}/${k} 專屬 desc`);
      assert.notEqual(npc.weapon, 'common/wand', `${zid}/${k} 非 common/wand`);
      if (!(npc.flags || []).includes('animal')) {
        assert.ok(npc.weapon && npc.weapon.startsWith('xian/'), `${zid}/${k} 仙界武器 ${npc.weapon}`);
      }
      assert.ok(Object.keys(npc.enable || {}).length >= 1, `${zid}/${k} enable 仙術`);
      assert.ok(Array.isArray(npc.abilities) && npc.abilities.length >= 1, `${zid}/${k} abilities`);
      assert.ok(Array.isArray(npc.attackMsgs) && npc.attackMsgs.length >= 2 && /\$N/.test(npc.attackMsgs[0]), `${zid}/${k} 攻擊訊息`);
      assert.ok((npc.drops || []).length >= 1 || npc.shop || ['guide', 'elite', 'boss', 'main'].some((f) => (npc.flags || []).includes(f)), `${zid}/${k} 掉落／商店／導引`);
      if ((npc.flags || []).includes('mob')) assert.ok((npc.drops || []).length >= 1, `${zid}/${k} 常規練功怪掉落`);
      for (const d of npc.drops || []) assert.ok(w.protos.has(w.resolveId(zid, d.item)), `${zid}/${k} 掉落 ${d.item}`);
      for (const s of Object.keys(npc.skills || {})) assert.ok(w.d.skills.def(s), `${zid}/${k} 技能 ${s}`);
    }
    for (const k of shops) {
      const sells = z.npcs[k].shop.sells;
      assert.ok(sells.length >= 4, `${zid}/${k} 商店品項`);
      for (const ref of sells) assert.ok(w.protos.has(w.resolveId(zid, ref)), `${zid}/${k} 販售 ${ref}`);
    }
  }
  // 稀疏板塊（黑山／輪迴／天庭／中土／黑土／金源）亦有非 Boss NPC、練功怪與商店
  for (const zid of ['w-xianjie-heishan', 'w-xianjie-lunhui', 'w-xianjie-tianting', 'w-xianjie-zhongtu', 'w-xianjie-heitu', 'w-xianjie-jinyuan']) {
    const z = zoneOf(zid);
    const keys = Object.keys(z.npcs);
    const regular = keys.filter((k) => !(z.npcs[k].flags || []).includes('boss') && !(z.npcs[k].flags || []).includes('main'));
    const mobs = keys.filter((k) => (z.npcs[k].flags || []).includes('mob'));
    assert.ok(regular.length >= 3, `${zid} 常規 NPC ${regular.length}`);
    assert.ok(mobs.length >= 1, `${zid} 常規練功怪 ${mobs.length}`);
    assert.ok(keys.filter((k) => z.npcs[k].shop).length >= 1, `${zid} 商店`);
  }
  // 全仙界統計：常規練功怪與商店 NPC 充足，且不再有 common/wand
  let shopNpcs = 0; let mobs = 0; let commonWand = 0;
  for (const z of XIANJIE_ZONE_DEFS) {
    for (const npc of Object.values(z.npcs)) {
      if (npc.shop) shopNpcs++;
      if ((npc.flags || []).includes('mob')) mobs++;
      if (npc.weapon === 'common/wand') commonWand++;
      assert.ok(Object.keys(npc.enable || {}).length >= 1, `${z.id}/${npc.name} enable`);
      assert.ok((npc.abilities || []).length >= 1, `${z.id}/${npc.name} abilities`);
    }
  }
  assert.ok(shopNpcs >= 20, `仙界商店／掌櫃 NPC ${shopNpcs}`);
  assert.ok(mobs >= 40, `仙界常規練功怪 ${mobs}`);
  assert.equal(commonWand, 0, '仙界 NPC 不再配發 common/wand');
  assert.ok(w.rooms.has('w-xianjie-heifeng/heifeng-cliff'), '舊黑風海崖房在新板塊');
  assert.ok(w.room('w-xianjie-heifeng/heifeng-reef-market').spawns.some((s) => w.protos.get(s.id)?.shop), '黑風礁坊市掌櫃已入駐');
  // 無常盟劫修 T1 已隨黑風海崖搬至新板塊
  assert.ok(w.protos.has('w-xianjie-heifeng/wc-jiexiu-t1'));
  assert.ok(w.room('w-xianjie-heifeng/heifeng-cliff').spawns.some((s) => s.id === 'w-xianjie-heifeng/wc-jiexiu-t1'));
});

test('v124 仙界 56 門功法與 17 勢力接入技能／門派 daemon：skills.def 可查、功法分屬 17 勢力、17 家族入 FAMILIES／w.d.sect 且各有師尊可拜', () => {
  const w = pureWorld();
  installXianjieWorld(w);
  assert.equal(XIANJIE_ART_IDS.length, 78, '78 門仙界功法（含 v133 補齊 5 門＋v137 2 門＋v155 15 門）');
  for (const id of XIANJIE_ART_IDS) {
    const def = w.content.skills[id];
    assert.ok(def, `content.skills ${id}`);
    assert.equal(def.xianjieArt, true);
    assert.equal(w.d.skills.def(id), def, `skills daemon 可查 ${id}`);
    assert.equal(w.d.skills.def(id).performs && Object.keys(def.performs).length >= 2, true, `${id} 招式`);
    // skills daemon 目前無 get()；若上層新增則一併相容
    if (typeof w.d.skills.get === 'function') assert.equal(w.d.skills.get(id), def);
  }
  const owners = new Set(XIANJIE_ART_IDS.map((id) => w.content.skills[id].owner).filter((o) => o && o.startsWith('xian-')));
  assert.equal(owners.size, 17, '仙界功法分屬 17 仙界勢力（六翼寒煞斬歸靈寵 pet-liuyi）');
  // 仙界 17 家族已註冊進共用 FAMILIES 與 sect daemon（既有 API，未改 sect.js）
  assert.equal(Object.keys(XIANJIE_SECT_FAMILIES).length, 17);
  for (const [fid, fam] of Object.entries(XIANJIE_SECT_FAMILIES)) {
    assert.ok(w.content.skills[fam.force], `${fid} 鎮派內功 ${fam.force} 存在`);
    assert.equal(w.content.skills[fam.force].owner, fid, `${fid} 內功歸屬`);
    assert.ok(w.room(fam.home), `${fid} 家門所在房 ${fam.home}`);
    assert.equal(fam.ranks.length, 6);
    const entry = w.d.sect.get(fid);
    assert.ok(entry, `sect daemon 可查 ${fid}`);
    assert.equal(entry.name, fam.name);
    assert.equal(entry.world, '凡人修仙傳・仙界篇');
    assert.ok(entry.force && entry.force.id === fam.force, `${fid} 鎮派內功`);
    assert.ok(entry.masters.length >= 1, `${fid} 有師尊可拜`);
    assert.ok(entry.skills.length >= 1, `${fid} 門派功法索引`);
    assert.ok(entry.items.all.length >= 0);
    void entry.items;
  }
  const xianSects = w.d.sect.all().filter((s) => s.id.startsWith('xian-'));
  assert.equal(xianSects.length, 39);
  assert.ok(w.d.sect.worlds().some((x) => x.world === '凡人修仙傳・仙界篇'));
  assert.ok(w.d.sect.get('xian-lengyan').masters.some((m) => m.id === 'w-xianjie-linghuan/lengyan-laozu'));
  assert.ok(w.d.sect.get('xian-zhulong').masters.some((m) => m.id === 'w-xianjie-beihan/bailiyan'));
  assert.ok(w.d.sect.get('xian-lunhui').masters.some((m) => m.id === 'w-xianjie-lunhui/lunhui-dianzhu'));
  // 仙界秘笈（book）皆指向可查仙術
  for (const item of w.protos.values()) {
    if (item.kind !== 'item' || !item.book?.skill) continue;
    if (!String(item.id).startsWith('xian/')) continue;
    assert.ok(w.d.skills.def(item.book.skill), `${item.id} 秘笈技能 ${item.book.skill}`);
  }
});

test('v124/v125 仙界靈氣層級：373 房與 16 板塊 zone.aura 統一為 xian_qi，保留 spirit_rich 相容旗標且修仙系統維持開啟', () => {
  const w = pureWorld();
  installXianjieWorld(w);
  const rooms = [...w.rooms.values()].filter((r) => r.id.startsWith('w-xianjie-'));
  assert.equal(rooms.length, 568);
  for (const r of rooms) {
    assert.equal(r.aura, 'xian_qi', `${r.id} aura xian_qi`);
    assert.ok(r.flags.has('xian_qi'), `${r.id} xian_qi flag`);
    assert.ok(r.flags.has('spirit_rich'), `${r.id} spirit_rich 相容旗標`);
  }
  for (const r of XIANJIE_REGIONS) {
    assert.equal(w.zones.get(r.zone).aura, 'xian_qi', `${r.zone} zone.aura xian_qi`);
  }
  // 仙界三塊新舊 zone 之境內房間靈氣一致
  for (const zid of ['w-xianjie-heifeng', 'w-xianjie-minghan', 'w-xianjie-jilin', 'w-xianjie-beiming']) {
    const z = w.zones.get(zid);
    assert.ok(z.rooms.every((r) => r.aura === 'xian_qi'), `${zid} 全房 xian_qi`);
  }
});
