// v158 回歸測試：
// 1) 嚴格鎖死 1,372 房、validate() 空、worldmap.audit('all') 通過、30 位新 NPC 零撞名與唯一來歷、Boss 不進 safe 房；
// 2) 《涅磐聖靈大法》雙修系統：葉穎贈簡、partner learn niepan、火脈+1／三心法 1.35 共鳴／修煉加成／攻防法力／不死火鳳重生／S-01 封頂；
// 3) 寶花始祖加入雙修系統：adult 合規、與寶花分身共用 personId 原地升級、保留師尊身分與不重複生成 bond- NPC；
// 4) 寶花始祖五大原著特殊功夫：幻日大法／落日真焰／憐花指／移星換月／玄天靈域；
// 5) 魚店主（五光雷獸偽大乘）、四大小 Boss、魔界 25 位具名聖祖本尊與核心聖祖化身全數就緒。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { strip } from '../core/text.js';
import { LINGJIE_ARTS, LINGJIE_NPC_ARTS, lingjieManualId } from '../core/content/lingjie-arts.js';
import { ADULT_PARTNER_IDS, PARTNER_PERSON_IDS } from '../core/content/partner-roster.js';
import {
  PARTNER_WOMEN, PARTNER_WOMAN_BY_ID, PARTNER_ACTIVE_CAP, PARTNER_PASSIVE_CAP,
  DIANFENG_MANUAL, YINLONG_MANUAL, NIEPAN_MANUAL, NIEPAN_REBIRTH_CD_MS,
} from '../core/daemons/partner.js';
import { V158_ITEMS, V158_NPCS } from '../core/content/sanjie-v158-mojie-baohua.js';

const PURE = { pureLingjie: true };
const isSafe = (r) => (r.flags instanceof Set ? r.flags.has('safe') : Array.isArray(r.flags) && r.flags.includes('safe'));

test('v158 世界完整度：1372 房鎖死、30 位新 NPC 零撞名唯一來歷且 Boss 不入 safe 房', () => {
  const w = makeWorld(PURE);
  assert.equal(w.rooms.size, 1372, '總房數嚴格鎖死 1372');
  const rooms = [...w.rooms.values()];
  assert.equal(rooms.filter((r) => r.zone.startsWith('w-renjie-')).length, 345, '人界 345 房');
  assert.equal(rooms.filter((r) => r.zone.startsWith('w-lingjie-')).length, 459, '靈界 459 房');
  assert.equal(rooms.filter((r) => r.zone.startsWith('w-xianjie-')).length, 568, '仙界 568 房');
  assert.deepEqual(w.validate(), [], 'w.validate() 應無任何錯誤');
  assert.equal(w.d.worldmap.audit('all').ok, true, 'worldmap.audit(all).ok 應為 true');

  // 模擬玩家已改名為車騎松，不與魔界聖祖車騎恭撞名
  assert.equal(w.protos.get('sim/lj-zhenling-m4')?.name, '車騎松');

  // 物品原型全數掛載
  for (const it of V158_ITEMS) {
    assert.ok(w.protos.has(it.id), `物品原型存在：${it.id}`);
  }

  // 全庫 NPC 名稱與來歷唯一性檢查
  const nameOwners = new Map();
  const originOwners = new Map();
  for (const [id, p] of w.protos) {
    if (p.kind !== 'npc') continue;
    const prev = nameOwners.get(p.name);
    if (prev) {
      if (p._v158 || prev.proto._v158) {
        assert.fail(`NPC 撞名「${p.name}」：${prev.id} vs ${id}`);
      }
    } else {
      nameOwners.set(p.name, { id, proto: p });
    }
    const origin = p.ask?.['來歷|身分|身份|是誰'];
    if (p._v158 && origin) {
      const prevOrg = originOwners.get(origin);
      assert.equal(prevOrg, undefined, `v158 NPC 來歷重複：${id} 與 ${prevOrg}`);
      originOwners.set(origin, id);
    }
  }

  // 30 位新 NPC 實例化、非 safe 房、基礎技能純度檢查
  assert.equal(V158_NPCS.length, 30, 'v158 新增 30 位 NPC');
  for (const spec of V158_NPCS) {
    const p = w.protos.get(spec.id);
    assert.ok(p, `NPC 原型存在：${spec.id}`);
    assert.equal(p.name, spec.name);
    assert.ok(Array.isArray(p.abilities) && p.abilities.length >= 2, `${spec.id} 應具原著專屬 abilities`);
    assert.ok(p.ask?.['來歷|身分|身份|是誰'], `${spec.id} 應有來歷`);
    const room = w.rooms.get(spec.room);
    assert.ok(room, `房間存在：${spec.room}`);
    if (spec.flags.includes('boss')) {
      assert.equal(isSafe(room), false, `Boss ${spec.id} 不得位於 safe 房 ${spec.room}`);
    }
    const specialSkills = Object.keys(p.skills || {}).filter((k) => w.d.skills.def(k)?.type === 'special');
    assert.deepEqual(specialSkills, [], `${spec.id} 不可含 special 技能（符合 v105 純度鎖）`);
    assert.ok(room.livings().some((obj) => obj.protoId === spec.id), `${spec.id} 已實際生成於 ${spec.room}`);
  }
});

test('v158 寶花始祖五大原著特殊功夫：幻日大法／落日真焰／憐花指／移星換月／玄天靈域', async () => {
  const w = makeWorld(PURE);
  const expectedArts = [
    ['baohua-huanri-dafa', '幻日大法', 'spells'],
    ['baohua-luori-zhenyan', '落日真焰', 'spells'],
    ['baohua-lianhua-zhi', '憐花指', 'unarmed'],
    ['baohua-yixing-huanyue', '移星換月', 'dodge'],
    ['baohua-xuantian-lingyu', '玄天靈域', 'force'],
  ];
  const baohua = w.protos.get('w-lingjie-mojie/baohua-shizu');
  assert.ok(baohua, '寶花始祖原型存在');
  for (const [id, name, cat] of expectedArts) {
    assert.ok(LINGJIE_ARTS[id], `LINGJIE_ARTS 含 ${id}`);
    assert.equal(LINGJIE_ARTS[id].name, name);
    assert.ok(LINGJIE_ARTS[id].cats.includes(cat), `${id} 類別含 ${cat}`);
    assert.ok(w.d.skills.def(id), `w.d.skills 含 ${id}`);
    assert.ok(LINGJIE_NPC_ARTS['w-lingjie-mojie/baohua-shizu'].includes(id), `LINGJIE_NPC_ARTS 指派 ${id}`);
    assert.ok(baohua.master?.teaches?.[id] >= 1930, `寶花始祖可傳授 ${id}`);
    const manualId = lingjieManualId(id);
    assert.ok(manualId && w.protos.has(manualId), `${id} 對應秘笈原型存在`);
    assert.ok(baohua.drops.some((d) => d.item === manualId), `寶花始祖掉落 ${manualId}`);
  }
  const c = await newChar(w, 'bhart', '花道測試', '20 20 20 20', '3');
  w.d.leveling.setLevel(c.player, 1950);
  c.player.skills['baohua-huanri-dafa'] = 120;
  c.player.enabled.spells = 'baohua-huanri-dafa';
  assert.equal(w.d.skills.def('baohua-huanri-dafa').name, '幻日大法');
  assert.ok(strip(await c.cmd('skills')).includes('幻日大法'));
});

test('v158 《涅磐聖靈大法》雙修系統：葉穎贈簡、修習、共鳴、增益、火鳳重生與舊存檔相容', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'niepanp', '涅磐修士', '20 20 20 20', '1');
  const p = c.player;
  const P = w.d.partner;
  const F = w.d.fanren;

  // 舊存檔相容：無 niepanLearned 欄位時自動補齊 false
  p.partner = { learned: false, yinlongLearned: false, roster: {}, active: [], bench: [], released: {} };
  const s0 = P.ensure(p);
  assert.equal(s0.niepanLearned, false);
  assert.equal(s0.niepanRebirthAt, 0);

  // 低等問葉穎被拒
  w.d.leveling.setLevel(p, 500);
  goto(w, p, 'w-lingjie-tianyuan/tianyuan-yeying-garden');
  const yeyingNpc = p.room().livings().find((o) => o.protoId === 'w-lingjie-tianyuan/yeying');
  assert.ok(yeyingNpc, '葉穎在葉家別苑');
  assert.equal(P.onAsk(p, yeyingNpc, '涅磐聖靈大法'), true);
  assert.equal(F.countItem(p, NIEPAN_MANUAL), 0, '未達 L987 且未結侶不可領取');

  // 達 L987+ 再次詢問葉穎獲贈玉簡（不重複發放）
  w.d.leveling.setLevel(p, 1000);
  P.onAsk(p, yeyingNpc, '涅磐聖靈大法');
  assert.equal(F.countItem(p, NIEPAN_MANUAL), 1, 'L987+ 獲贈《涅磐聖靈大法》玉簡');
  P.onAsk(p, yeyingNpc, '涅磐聖靈大法');
  assert.equal(F.countItem(p, NIEPAN_MANUAL), 1, '不可重複領取');

  // 未修顛鳳不可修涅磐
  const preMsg = strip(await c.cmd('partner learn niepan'));
  assert.match(preMsg, /顛鳳培元功/);

  // 修齊三心法：顛鳳 + 引龍 + 涅磐
  F.grantItem(p, DIANFENG_MANUAL, 1);
  F.grantItem(p, YINLONG_MANUAL, 1);
  assert.match(strip(await c.cmd('partner learn')), /已修成《顛鳳培元功》/);
  const baseOut = P.outgoingMultiplier(p, null, 'spells');
  const baseIn = P.incomingMultiplier(p, null, {});
  const baseNeili = P.maxNeiliMult(p);
  const baseCult = P.cultivateRateBonus(p);
  assert.match(strip(await c.cmd('partner learn yinlong')), /已修成《引龍訣》/);
  const twoCult = P.cultivateRateBonus(p);
  const learnOut = strip(await c.cmd('partner learn niepan'));
  assert.match(learnOut, /已修成《涅磐聖靈大法》/);
  assert.match(learnOut, /三法涅槃・鳳鳴九天/);
  assert.equal(p.partner.niepanLearned, true);

  // 效果檢查：火脈 +1、三心法旗標、修煉與攻防法力提升、UI 快照
  const eff = P.effectiveRoots(p);
  assert.equal(eff.triArts, true);
  assert.ok((eff.counts.get('fire') || 0) >= 1, '火脈計數至少 +1');
  assert.ok(P.cultivateRateBonus(p) >= twoCult + 0.25 - 1e-6, '修煉速度 +25%');
  assert.ok(P.cultivateRateBonus(p) > baseCult);
  assert.ok(P.outgoingMultiplier(p, null, 'spells') >= baseOut + 0.14);
  assert.ok(P.incomingMultiplier(p, null, {}) <= baseIn - 0.07);
  assert.ok(P.maxNeiliMult(p) >= baseNeili + 0.11);

  const uiSnap = w.d.ui.partner(p);
  assert.equal(uiSnap.niepanLearned, true);
  assert.equal(uiSnap.triArts, true);
  assert.equal(uiSnap.niepanRebirthReady, true);

  // 收錄葉穎後再 +10% 天鳳真血共鳴修煉速度
  const beforeYe = P.cultivateRateBonus(p);
  await c.cmd('dualcult 葉穎');
  assert.ok(P.cultivateRateBonus(p) >= beforeYe + 0.09, '收錄葉穎再 +10%');

  // S-01 反哺封頂不破上限
  const b = P.bonus(p);
  assert.ok(b.activePct <= PARTNER_ACTIVE_CAP && b.passivePct <= PARTNER_PASSIVE_CAP + 0.01 && b.totalPct <= 68);

  // where 查詢支援《涅磐聖靈大法》
  const whereTxt = strip(await c.cmd('where 涅磐聖靈大法'));
  assert.match(whereTxt, /葉穎/);

  // 瀕死觸發不死火鳳重生＋冷卻保護＋反震攻擊者
  const mxHp = p.maxHp;
  const mxNeili = p.maxNeili;
  p.hp = 10;
  p.neili = 10;
  const foe = { name: '測試魔將', dead: false, hp: 50000, room: () => p.room() };
  assert.equal(P.tryNiepanRebirth(p, mxHp + 500, foe), true, '致命傷觸發火鳳重生');
  assert.equal(p.hp, Math.max(1, Math.round(mxHp * 0.6)), '回血至 60%');
  assert.equal(p.neili, Math.min(mxNeili, 10 + Math.round(mxNeili * 0.4)), '回內 +40%');
  assert.ok(foe.hp < 50000, '火浪反震敵手');
  assert.equal(P.tryNiepanRebirth(p, 99999, foe), false, '冷卻期間不可重複觸發');
  p.partner.niepanRebirthAt = Date.now() - NIEPAN_REBIRTH_CD_MS - 1000;
  assert.equal(P.tryNiepanRebirth(p, 99999, foe), true, '冷卻完畢可再次觸發');
});

test('v158 寶花始祖加入雙修系統：adult 合規、分身原地升級、保留師尊身分與不重複生成', async () => {
  const w = makeWorld(PURE);
  assert.ok(ADULT_PARTNER_IDS.includes('lj-baohua-shizu'), '列入 ADULT_PARTNER_IDS');
  assert.equal(PARTNER_PERSON_IDS['lj-baohua-avatar'], 'baohua');
  assert.equal(PARTNER_PERSON_IDS['lj-baohua-shizu'], 'baohua');
  assert.equal(PARTNER_WOMAN_BY_ID['lj-baohua-shizu'].adult, true);
  assert.equal(PARTNER_WOMEN.filter((x) => !x.adult).length, 0);

  // 寶花行宮不可多生 bond-lj-baohua-shizu
  const palace = w.rooms.get('w-lingjie-mojie/baohua-palace');
  assert.equal(palace.spawns.some((s) => s.id === 'w-lingjie-mojie/bond-lj-baohua-shizu'), false);
  assert.ok(w.protos.get('w-lingjie-mojie/baohua-shizu').master, '保留 lj-niepan 寶花支線師尊身分');

  // 先收寶花分身再收本尊 → 原地升級不重複佔位
  const c = await newChar(w, 'bhdual', '寶花道侶', '20 20 20 20', '3');
  const p = c.player;
  w.d.leveling.setLevel(p, 1960);
  w.d.fanren.grantItem(p, DIANFENG_MANUAL, 1);
  await c.cmd('partner learn');
  await c.cmd('dualcult 寶花分身');
  assert.ok(p.partner.roster['lj-baohua-avatar']);
  const upg = strip(await c.cmd('dualcult 寶花始祖'));
  assert.match(upg, /再續前緣/);
  assert.equal(p.partner.roster['lj-baohua-avatar'], undefined);
  assert.ok(p.partner.roster['lj-baohua-shizu']);
  assert.ok(p.partner.active.includes('lj-baohua-shizu'));
  assert.equal(p.partner.active.length, 1);
});

test('v158 魚店主偽大乘 Boss、四大小 Boss、魔界具名聖祖與聖祖化身總盤點', () => {
  const w = makeWorld(PURE);
  // 魚店主原尊仍安在雷鳴坊市，最強型態位於冥河陰島
  assert.ok(w.protos.get('w-lingjie-leiming/yu-dianzhu'));
  const yuBoss = w.protos.get('w-lingjie-minghe/yu-dianzhu-thunder-peacock');
  assert.ok(yuBoss && yuBoss.level === 1870 && yuBoss.flags.includes('boss'));
  assert.ok(yuBoss.abilities.some((a) => /五色神光/.test(a.name)));
  assert.ok(yuBoss.abilities.some((a) => /雷獸/.test(a.name)));
  assert.ok(yuBoss.drops.some((d) => d.item === 'w-lingjie-wilds/wuse-kongque-xue'));

  // 四大小 Boss 必備
  const byName = new Map();
  for (const p of w.protos.values()) if (p.kind === 'npc') byName.set(p.name, p);
  for (const nm of ['血光聖祖化身', '元剎聖祖化身', '六極聖祖化身', '第一魔尊（匈魔尊）']) {
    const npc = byName.get(nm);
    assert.ok(npc, `小 Boss 存在：${nm}`);
    assert.ok(npc.flags.includes('boss'), `${nm} 標記為 boss`);
  }

  // 全 25 位具名魔界聖祖本尊齊全
  const allAncestors = [
    '涅槃始祖', '寶花始祖', '元魘始祖', '六極聖祖', '血光聖祖', '吞天聖祖',
    '元剎聖祖', '天泣聖祖', '鶴顏聖祖', '藍瀑聖祖', '邪蓮聖祖', '黃沙聖祖',
    '泣靈聖祖', '凌源聖祖', '萬獸聖祖', '雪天聖祖', '滅情聖祖', '無常聖祖',
    '枯寂聖祖', '冥羅聖祖', '眩光聖祖', '毒龍聖祖', '沙翁聖祖', '車騎恭', '風邪聖祖',
  ];
  for (const nm of allAncestors) {
    assert.ok(byName.has(nm), `魔界聖祖本尊存在：${nm}`);
  }

  // 核心聖祖化身齊全
  for (const nm of ['涅槃始祖化身', '元魘始祖化身', '寶花始祖化身', '凌源聖祖化身', '藍瀑聖祖化身', '天泣聖祖化身', '吞天聖祖化身']) {
    assert.ok(byName.has(nm), `聖祖化身存在：${nm}`);
  }
});
