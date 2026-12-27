import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { Player } from '../core/entity.js';
import { strip } from '../core/text.js';
import { RENJIE_MAINLINE } from '../core/content/renjie-stories.js';
import { XIANJIE_EARLY_MAINLINE, STORY_EVENTS } from '../core/content/xianjie-stories.js';
import { V138_CANON_QUESTS } from '../core/content/sanjie-v138-canon.js';
import { V153_CANON_QUESTS } from '../core/content/sanjie-v153-canon.js';
import { FABAO_EFFECTS } from '../core/content/fabao-effects.js';

const PURE = { pureLingjie: true, seed: 153 };

test('v153 三界房數精準鎖定 345 + 459 + 568 = 1,372 房、43 板塊、零空房與全圖稽核通過', () => {
  const w = makeWorld(PURE);
  const counts = { renjie: 0, lingjie: 0, xianjie: 0, other: 0 };
  const emptyRooms = [];
  for (const r of w.rooms.values()) {
    if (r.id.startsWith('w-renjie-')) counts.renjie++;
    else if (r.id.startsWith('w-lingjie-')) counts.lingjie++;
    else if (r.id.startsWith('w-xianjie-')) counts.xianjie++;
    else counts.other++;
    if (!(r.spawns || []).length && !r.livings().length) emptyRooms.push(r.id);
  }
  assert.deepEqual(counts, { renjie: 345, lingjie: 459, xianjie: 568, other: 0 });
  assert.equal(w.rooms.size, 1372);
  assert.equal(w.zones.size, 43);
  assert.deepEqual(emptyRooms, [], `不應出現空房：${emptyRooms.slice(0, 5)}`);
  assert.deepEqual(w.validate(), [], 'w.validate() 應無錯誤');

  const audit = w.d.worldmap.audit('all');
  assert.equal(audit.ok, true, `地圖稽核失敗：${JSON.stringify(audit.errors)}`);
  assert.equal(audit.zones, 43);
  assert.equal(audit.rooms, 1372);
  assert.ok(audit.maxCorridor <= 5);
  for (const plane of ['renjie', 'lingjie', 'xianjie']) {
    const info = audit.realms[plane];
    assert.equal(info.reachable, info.rooms, `${plane} 必須 100% 可達`);
    assert.equal(info.overlaps, 0, `${plane} 必須 0 重疊`);
    assert.equal(info.nonOrtho, 0, `${plane} 必須 0 斜跨連線`);
    assert.equal(info.safeZones, info.zones, `${plane} 每板塊至少 1 安全房`);
  }

  // 所有具名 NPC 來歷不撞句
  const seenLaiLi = new Map();
  const dups = [];
  for (const pr of w.protos.values()) {
    if (pr.kind !== 'npc' || (pr.flags || []).some((f) => ['animal', 'mob', 'trial'].includes(f)) || pr._v124) continue;
    const key = Object.keys(pr.ask || {}).find((k) => k.split('|').includes('來歷'));
    assert.ok(key, `${pr.id} 缺少來歷`);
    const txt = pr.ask[key];
    if (seenLaiLi.has(txt) && seenLaiLi.get(txt) !== pr.name) dups.push(`${pr.id} 與 ${seenLaiLi.get(txt)}`);
    seenLaiLi.set(txt, pr.name);
  }
  assert.deepEqual(dups.slice(0, 5), [], `來歷不應重複：${dups.slice(0, 5)}`);
});

test('v153 三界代表性原著新房與具名角色全部落地可達', () => {
  const w = makeWorld(PURE);
  const requiredRooms = [
    // 人界：越國七派／血色禁地／虛天殿五關／鎮魔塔／墨府／辛如音／天星城／大晉
    'w-renjie-yueguo/jujian-gate', 'w-renjie-yueguo/tianque-wall', 'w-renjie-yueguo/qingxu-alchemy-room',
    'w-renjie-yueguo/huadao-main-hall', 'w-renjie-yueguo/xuese-ring-hill',
    'w-renjie-waixinghai/xutian-ghost-mist-abyss', 'w-renjie-waixinghai/xutian-ice-path-chamber',
    'w-renjie-kunwu/kunwu-zhenmo-tower-4', 'w-renjie-kunwu/kunwu-zhenmo-tower-6',
    'w-renjie-jingzhou/mo-mansion-caihuan-court', 'w-renjie-tiannan/qiyunxiao-forge',
    'w-renjie-neixinghai/tianxing-tier-5-sanctum', 'w-renjie-dajin/dachan-mountain-gate', 'w-renjie-dajin/tianlan-array-hall',
    // 靈界：彩鳳／地龍／影族／夜叉／角蚩／地淵七層／廣寒／苦靈島／蠻荒奇寒淵／三大始祖魔域
    'w-lingjie-feiling/caifeng-gate', 'w-lingjie-feiling/dilong-king-palace',
    'w-lingjie-fengyuan-clans/yingzu-outer-mist', 'w-lingjie-fengyuan-clans/yingzu-elder-crypt', 'w-lingjie-fengyuan-clans/jiaochi-lord-sanctum',
    'w-lingjie-diyuan/diyuan-l7-deep-throne', 'w-lingjie-guanghan/guanghan-herb-gate', 'w-lingjie-guanghan/guanghan-yixing-platform',
    'w-lingjie-minghe/kuling-summit-beacon', 'w-lingjie-tianyuan/tianyuan-shikun-pavilion',
    'w-lingjie-wilds/manhuang-qihan-chasm', 'w-lingjie-mojie/liuji-demon-throne',
    // 仙界：百造山／黑風四島／北寒四宗／冥寒多殿／太歲十八層／小金源／真言五經／魔域四城／灰界／輪迴／鎖天與玄天葫蘆／天庭
    'w-xianjie-linghuan/baizao-puppet-hall', 'w-xianjie-heifeng/bingji-alchemy-cellar',
    'w-xianjie-beihan/cangliu-inner-palace', 'w-xianjie-minghan/minghan-taiyi-alchemy',
    'w-xianjie-taisui/taisui-temple-16', 'w-xianjie-jinyuan/xiaojinyuan-entrance-bridge',
    'w-xianjie-manhuang/zhenyan-dongyi-inner', 'w-xianjie-moyu/moyu-holy-throne-ante',
    'w-xianjie-jilin/jilin-space-bridge', 'w-xianjie-huijie/jiuyou-ghost-gate',
    'w-xianjie-lunhui/liudao-heaven-path', 'w-xianjie-zhongtu/xuantian-hulu-inner',
    'w-xianjie-tianting/time-sea-guhuojin-throne',
  ];
  for (const id of requiredRooms) assert.ok(w.rooms.has(id), `缺少原著新房：${id}`);
  assert.ok(w.protos.has('w-lingjie-canon/manhuang-qihan'), '蠻荒天地奇寒原型應存在');
  assert.ok(w.protos.has('w-lingjie-canon/wuse-bingyan-fabao'), '五色冰焰法寶原型應存在');
  assert.ok(w.protos.has('w-lingjie-wilds/manhuang-qihan-spirit'), '蠻荒玄冰奇靈首領應存在');
  assert.ok(
    (w.protos.get('w-lingjie-wilds/manhuang-qihan-spirit').drops || []).some((d) => d.item === 'w-lingjie-canon/manhuang-qihan'),
    '蠻荒玄冰奇靈須掉落蠻荒天地奇寒',
  );
  assert.ok(w.d.where.query(null, 'item 蠻荒天地奇寒').includes('蠻荒天地奇寒'));
});

test('v153 任務事件充實：裸入房不可完成，須完成 ask／kill，且六條 v153 新劇情線支援存檔往返', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vquest', '劇情測試', '20 20 20 20', '1');
  const p = c.player;
  p.level = 4500;
  p.realm = 13;

  // 人界六章全數配置 asks
  for (const ch of RENJIE_MAINLINE) {
    assert.ok((ch.asks || []).length >= 1, `${ch.id} 應包含 asks`);
  }
  // 仙界前期與高潮皆已充實 asks/kills
  assert.ok(XIANJIE_EARLY_MAINLINE.flatMap((ch) => ch.steps).some((s) => (s.asks || []).length > 0));
  assert.ok(STORY_EVENTS.some((ev) => (ev.asks || []).length > 0));
  assert.ok(V138_CANON_QUESTS.every((q) => (q.asks || []).length > 0));
  assert.equal(V153_CANON_QUESTS.length, 6);

  // quest.onAsk 同時觸發 v153Quests 與讓 NPC 開口回答（不印「這個我不太清楚」）
  const npcRoom = w.room('w-renjie-yueguo/jujian-gate');
  goto(w, p, npcRoom.id);
  const npc = npcRoom.livings().find((l) => !l.isPlayer && l.protoId);
  assert.ok(npc);
  const firstQ = V153_CANON_QUESTS[0];
  for (const q of V153_CANON_QUESTS) {
    for (const rid of q.rooms) goto(w, p, rid);
    assert.equal(!!p.quests?.v153?.[q.id]?.done, false, `裸入房不得完成 ${q.id}`);
    for (const a of q.asks || []) {
      const targetProto = w.protos.get(a.npc);
      assert.ok(targetProto, `ask 目標不存在：${a.npc}`);
      w.d.quest.onAsk(p, { protoId: a.npc, id: a.npc, name: targetProto.name, answer: () => '測試答覆', say: () => {} }, a.topic.split('|')[0]);
    }
    if ((q.kills || []).length) {
      assert.equal(!!p.quests?.v153?.[q.id]?.done, false, `未擊殺目標不得完成 ${q.id}`);
      for (const kid of q.kills) w.d.v153Quests.check(p, 'kill', kid);
    }
    assert.equal(p.quests?.v153?.[q.id]?.done, true, `完成 ask+kill 後應完成 ${q.id}`);
  }
  assert.ok(p.quests.linesDone.includes(firstQ.id));

  // 經由 Player.toJSON / fromJSON 往返持久化
  const saved = JSON.parse(JSON.stringify(p.toJSON()));
  const p2 = Player.fromJSON(w, saved);
  for (const q of V153_CANON_QUESTS) {
    assert.equal(p2.quests?.v153?.[q.id]?.done, true, `讀檔後應保留 ${q.id} 完成狀態`);
  }
});

test('v153 五子同心魔完整進階：五色寒焰改名（含洞府護衛）→ 蠻荒天地奇寒滋養 → 五色冰焰法寶煉化與實戰輪盤', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vwuzi', '五子測試', '20 20 20 20', '3');
  const p = c.player;
  c.s.rateLimited = () => false;
  const F = w.d.fanren;
  const FL = w.d.flame;
  const Lw = w.d.leveling;
  Lw.setLevel(p, 1500);
  p.gold = 1e8;

  // 部署五子同心魔至第 1 槽
  const deployOut = strip(await c.cmd('deploy 1 五子同心魔'));
  assert.match(deployOut, /第 1 槽部署【五子同心魔】/);
  assert.equal(F.wuziName(p), '五子同心魔');

  // 集齊五色寒焰並升級
  for (const it of ['qianlan-bingyan', 'fengli-bingyan', 'heishui-bingyan', 'xuanyu-hanyan', 'yinsha-hanyan']) {
    F.grantItem(p, `renjie/${it}`, 1);
  }
  for (const name of ['乾藍冰焰', '風離冰焰', '黑水冰焰', '玄玉寒焰', '陰煞寒焰']) {
    assert.equal(FL.absorbFire(p, name).ok, true);
  }
  const upOut = strip(await c.cmd('refine puppet wuzi wuse-hanyan'));
  assert.match(upOut, /五色寒焰・五子同心魔.*傷害 \+50%/);
  assert.equal(F.wuziName(p), '五色寒焰・五子同心魔');
  assert.equal(F.ensure(p).slots[0].name, '五色寒焰・五子同心魔');
  assert.equal(w.d.ui.fabao(p).flame.wuziName, '五色寒焰・五子同心魔');
  assert.equal(w.d.ui.fabao(p).flame.active, '五色寒焰・五子同心魔');
  assert.equal(w.d.ui.puppet(p).slots[0].name, '五色寒焰・五子同心魔');
  assert.equal(w.d.ui.puppet(p).choices.find((u) => u.id === 'wuzi-tongxinmo').name, '五色寒焰・五子同心魔');
  assert.ok(p.room().livings().some((l) => l.name === '五色寒焰・五子同心魔'), '房間隨行實體名稱應同步更新');

  // 派駐為洞府護衛，驗證後續奇寒滋養會同步更新洞府護衛名稱
  const wildRoom = [...w.rooms.values()].find((r) => r.zone.startsWith('w-lingjie-') && w.d.cave.canEstablishHere(p, r).ok);
  assert.ok(wildRoom, '應有靈界野外房供開闢洞府');
  goto(w, p, wildRoom.id);
  const est = w.d.cave.establish(p);
  assert.equal(est.ok, true, est.msg);
  const assign = w.d.cave.assignGuard(p, 'puppet', '五色寒焰・五子同心魔');
  assert.equal(assign.ok, true, assign.msg);
  assert.match(assign.msg, /五色寒焰・五子同心魔/);

  // 未融入奇寒前不得煉化五色冰焰法寶
  const earlyRef = strip(await c.cmd('refine puppet wuzi fabao'));
  assert.match(earlyRef, /蠻荒天地奇寒/);

  // 取得蠻荒天地奇寒並融入滋養
  const outBefore = FL.outgoingMultiplier(p);
  F.grantItem(p, 'w-lingjie-canon/manhuang-qihan', 1);
  const absOut = strip(await c.cmd('flame absorb 蠻荒天地奇寒'));
  assert.match(absOut, /五色冰焰・五子同心魔/);
  assert.equal(p.wuziColdNourished, true);
  assert.equal(FL.wuziMult(p), 1.9);
  assert.ok(Math.abs(FL.outgoingMultiplier(p) - (outBefore + 0.08)) < 1e-9);
  assert.equal(F.wuziName(p), '五色冰焰・五子同心魔');
  assert.equal(w.d.ui.fabao(p).flame.wuziName, '五色冰焰・五子同心魔');
  assert.ok([...w.livings].some((l) => l.caveGuardOwner === p.id && l.name === '五色冰焰・五子同心魔'), '洞府護衛實體名稱應即時同步為五色冰焰・五子同心魔');

  // 煉化為五色冰焰法寶 + 冪等檢核 + 祭入輪盤 + 實戰施放
  const fabaoOut = strip(await c.cmd('refine fabao 五色冰焰'));
  assert.match(fabaoOut, /成功煉化出魔焰法寶【五色冰焰】/);
  assert.equal(p.wuziFabaoRefined, true);
  assert.ok(p.inv.some((it) => it.protoId === 'w-lingjie-canon/wuse-bingyan-fabao'));
  const again = FL.refineWuziFabao(p);
  assert.equal(again.already, true);
  const eqOut = strip(await c.cmd('fabao equip 五色冰焰'));
  assert.match(eqOut, /五色冰焰/);
  assert.ok(F.ensure(p).fabao.wheel.includes('五色冰焰'));

  // 實戰施放五色冰焰法寶
  const foe = w.clone('w-lingjie-wilds/manhuang-qihan-spirit');
  foe.moveTo(p.room());
  foe.fixedHp = foe.hp = 500000;
  c.clear();
  F.fireTreasure(p, foe, { id: 'wuse-bingyan', name: '五色冰焰', effect: FABAO_EFFECTS['wuse-bingyan'] }, w.d.combat);
  assert.match(strip(c.text()), /五色冰焰/);

  // 存檔往返保留全部旗標與法寶輪盤
  const saved = JSON.parse(JSON.stringify(p.toJSON()));
  const p2 = Player.fromJSON(w, saved);
  assert.equal(p2.wuziUpgraded, true);
  assert.equal(p2.wuziColdNourished, true);
  assert.equal(p2.wuziFabaoRefined, true);
  assert.equal(FL.wuziDisplayName(p2), '五色冰焰・五子同心魔');
  assert.ok(F.ensure(p2).fabao.wheel.includes('五色冰焰'));
});
