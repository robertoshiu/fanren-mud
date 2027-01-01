// v2.5 靈界武功原味化回歸：
// 1) 獨立 lingjie-arts.js、禁止跨族共用（元磁神光／青元劍訣／大庚劍陣／辟邪神雷／太一純陽訣）；
// 2) 五子同心魔是 deploy 操縱類實體，不是技能表／門派 arts 的法術；
// 3) 元磁神光只由五行靈根／元磁神山／天星宮飛昇繼承的機緣開啟。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { makeWorld, newChar, goto } from './helpers.js';
import { strip } from '../core/text.js';
import { FANREN_ARTS, FANREN_BOOKS } from '../core/content/fanren-arts.js';
import { FANREN_SECT_MASTERS, FANREN_SIM_SECTS } from '../core/content/fanren-sects.js';
import {
  LINGJIE_ARTS, LINGJIE_NEW_ARTS, LINGJIE_SECT_ARTS, LINGJIE_NPC_ARTS, LINGJIE_ART_OWNERS,
  LINGJIE_INHERITED_ARTS, LINGJIE_OPPORTUNITY_ARTS, lingjieManualItems,
} from '../core/content/lingjie-arts.js';
import { LINGJIE_SECTS } from '../core/content/lingjie-sects.js';

const namesOf = (ids) => ids.map((id) => LINGJIE_ARTS[id]?.name || id);
const allSectArtIds = () => [...new Set(Object.values(LINGJIE_SECT_ARTS).flat())];
const allNpcArtIds = () => [...new Set(Object.values(LINGJIE_NPC_ARTS).flat())];
const forbiddenOnLingjie = [
  'wuzi-tongxinmo', 'yuanci-shenguang', 'wuxing-wanfa', 'yuling-qushou', 'lingchong-peiyu',
  'xueling-dafa', 'yinlv-shenshi', 'moyan-zhenhuo', 'huayi-shengong', 'liuji-zhenmo', 'baimai-lianbao',
];

test('v105 獨立武功表：每個門派／分支有原作專屬藝術，跨族禁止共用', () => {
  assert.ok(Object.keys(LINGJIE_NEW_ARTS).length >= 55, '靈界自有新武功表');
  assert.equal(Object.keys(LINGJIE_ARTS).length, 119, '靈界可用藝術（含七門本脈繼承、元磁機緣、v110 新增刀鞭棍遁與御寶武學、v155 新增 12 門刀棍鞭劍、v158 新增寶花始祖 5 門原著神通，羅煙步已歸併人界 rj-luoyan-bu）');
  assert.ok(Object.isFrozen(LINGJIE_SECT_ARTS));
  assert.equal(Object.keys(LINGJIE_SECT_ARTS).length, LINGJIE_SECTS.length, '22 派每派都有 arts 指派');
  // 指定門派的原作專屬招式名（使用者對照表）。
  const expected = {
    'lj-qingmingwei': ['青冥斬魔劍', '青冥戰陣', '青冥破禁訣'],
    'lj-tianlei': ['九天紫霄雷法', '天雷淬體訣', '雷霆萬鈞'],
    'lj-tianpeng': ['鯤鵬極速訣', '天鵬裂空爪', '風雷羽刃'],
    'lj-juyuan': ['山嶽巨猿拳', '崩山碎岳擊', '金剛不滅體'],
    'lj-wuguang': ['五色孔雀神光', '五光破法印'],
    'lj-linghuang': ['五行本源靈訣', '化靈天幕', '玄天靈光'],
    'lj-zhenling': ['真靈血脈秘術', '白澤天機印', '羅睺吞魔訣'],
    'lj-shenshi': ['幻月迷神術', '太虛神識斬', '滅魂神針'],
    'lj-xuegumen': ['血骨噬魂爪', '血煞煉體'],
    'lj-tianyun': ['玄晶神光陣', '晶源盾'],
    'lj-qingyuan': ['青元劍訣', '大庚劍陣', '春黎劍陣', '青蟠劍陣'],
  };
  for (const [sect, want] of Object.entries(expected)) {
    const got = namesOf(LINGJIE_SECT_ARTS[sect]);
    for (const n of want) assert.ok(got.includes(n), `${sect} 應有專屬「${n}」，現有 ${got.join('、')}`);
  }
  const npcExpected = {
    'w-lingjie-mojie/niepan-shizu': ['梵聖涅槃三變'],
    'w-lingjie-mojie/baohua-shizu': ['幻花纏絲鞭', '百花魔界'],
    'w-lingjie-mojie/yuanyan-shizu': ['永夜幻界', '魔蛟噬天術'],
    'w-lingjie-wilds/luohou': ['羅睺吞魔訣'],
    'w-lingjie-mojie/han-li-dacheng': ['青元劍訣', '大庚劍陣', '春黎劍陣', '青蟠劍陣'],
    'w-lingjie-mojie/mo-jianli': ['青元劍訣', '大庚劍陣', '春黎劍陣', '青蟠劍陣'],
  };
  for (const [npc, want] of Object.entries(npcExpected)) {
    const got = namesOf(LINGJIE_NPC_ARTS[npc]);
    for (const n of want) assert.ok(got.includes(n), `${npc} 應有專屬「${n}」，現有 ${got.join('、')}`);
  }
  // 五子同心魔不得再是任何門派／NPC 的藝術；元磁神光不得是常規 arts。
  for (const sect of Object.keys(LINGJIE_SECT_ARTS)) {
    assert.equal(LINGJIE_SECT_ARTS[sect].includes('wuzi-tongxinmo'), false, `${sect} 不得有五子同心魔法術`);
    assert.equal(LINGJIE_SECT_ARTS[sect].includes('yuanci-shenguang'), false, `${sect} 不得有五子同心魔法術或元磁神光`);
    for (const art of LINGJIE_SECT_ARTS[sect]) assert.ok(LINGJIE_ARTS[art], `${sect} art ${art} 定義存在`);
  }
  for (const [npc, arts] of Object.entries(LINGJIE_NPC_ARTS)) {
    assert.equal(arts.includes('wuzi-tongxinmo'), false, `${npc} 不得有五子同心魔法術`);
    assert.equal(arts.includes('yuanci-shenguang'), false, `${npc} 元磁神光只屬機緣`);
    for (const art of arts) assert.ok(LINGJIE_ARTS[art], `${npc} art ${art} 定義存在`);
  }
  assert.equal(LINGJIE_ARTS['wuzi-tongxinmo'], undefined, 'wuzi-tongxinmo 不在靈界藝術表');
  assert.ok(LINGJIE_OPPORTUNITY_ARTS['yuanci-shenguang']?.lingjieOpportunity);
  assert.equal(LINGJIE_ARTS['yuanci-shenguang'].owner, 'special:yuanci');
  // 嚴格擁有者：沒有未登記歸屬的藝術；每門藝術至少一個合法擁有者。
  for (const [art, owners] of Object.entries(LINGJIE_ART_OWNERS)) {
    assert.ok(owners.length >= 1, `${art} 有 owner`);
    assert.ok(LINGJIE_ARTS[art], `${art} 在 LINGJIE_ARTS`);
  }
  const used = new Set([...allSectArtIds(), ...allNpcArtIds()]);
  assert.equal(used.has('wuzi-tongxinmo'), false);
  assert.equal(used.has('yuanci-shenguang'), false);
  // 七門本脈繼承藝術只屬於指定靈界門派，不再共用。
  for (const [art, meta] of Object.entries(LINGJIE_INHERITED_ARTS)) {
    const owners = LINGJIE_ART_OWNERS[art];
    assert.ok(owners.includes(meta.owner), `${art} 回到 ${meta.owner}`);
    const wrongSects = Object.keys(LINGJIE_SECT_ARTS).filter((sid) => sid !== meta.owner && LINGJIE_SECT_ARTS[sid].includes(art));
    assert.deepEqual(wrongSects, [], `${art} 不得配給其他門派`);
  }
  // 點名禁止錯配：青元三術不得在天淵外門／青冥衛／天鵬／天雷宗／聖島；太一純陽訣不得在巨猿／朱厭。
  for (const sect of ['lj-tianyuan-outer', 'lj-qingmingwei', 'lj-tianpeng', 'lj-tianlei', 'lj-shengdao', 'lj-baizao', 'lj-xuegumen']) {
    for (const art of ['qingyuan-jianjue', 'dageng-jianzhen', 'bixie-shenlei']) assert.equal(LINGJIE_SECT_ARTS[sect].includes(art), false, `${sect} 不得有 ${art}`);
  }
  for (const sect of ['lj-juyuan', 'lj-xuegumen', 'lj-zhenling']) assert.equal(LINGJIE_SECT_ARTS[sect].includes('taiyi-chunyang'), false, `${sect} 不得有太一純陽訣`);
  assert.equal(LINGJIE_NPC_ARTS['w-lingjie-wilds/shanyue-juyuan'].includes('taiyi-chunyang'), false);
  assert.equal(LINGJIE_NPC_ARTS['w-lingjie-wilds/zhuya'].includes('taiyi-chunyang'), false);
});

test('v105 純靈界執行期：師尊、NPC、84 位靈界模擬玩家皆不混用他家藝術，無五子技能', async () => {
  const w = makeWorld({ pureLingjie: true });
  assert.deepEqual(w.validate(), []);
  const S = w.d.skills;
  assert.equal(S.def('wuzi-tongxinmo'), null, '純靈界技能表沒有五子同心魔');
  assert.equal(S.def('wuxing-wanfa'), null, '人界天道盟五行萬法決不在純靈界技能表');
  assert.equal(S.def('yinluo-shehun'), null, '人界陰羅攝魂功不在純靈界技能表');
  assert.equal(S.def('yuanci-shenguang')?.lingjieOpportunity, true, '元磁神光保留為機緣藝術');
  assert.equal(S.def('qingyuan-jianjue')?.family, 'lj-qingyuan', '青元劍訣只在青元宮名下');
  assert.equal(S.def('bixie-shenlei')?.family, 'lj-qingyuan');
  assert.equal(S.def('dageng-jianzhen')?.family, 'lj-qingyuan');
  assert.equal(S.def('taiyi-chunyang')?.family, 'lj-taiyi');
  let npcCount = 0; let masterCount = 0; let simCount = 0;
  const qingyuanTrio = new Set(['qingyuan-jianjue', 'dageng-jianzhen', 'bixie-shenlei']);
  const qingyuanNpcs = new Set(['w-lingjie-mojie/han-li-dacheng', 'w-lingjie-mojie/mo-jianli']);
  for (const p of w.protos.values()) {
    if (p.kind === 'npc' && String(p.zone || '').startsWith('w-lingjie') && !String(p.id).endsWith('-master')) {
      npcCount++;
      // 各派補齊的身法／護體功夫另計，但只能是本派的。
      const added = (k) => /-(shenfa|huti)$/.test(k) || (k === 'bahuang-zhenling-shou' && p.master?.family === 'lj-zhenling');
      for (const k of Object.keys(p.master?.teaches || {}).filter(added)) assert.equal(S.def(k).family, p.master.family, `${p.id} 只教本派身法護體 (${k})`);
      const arts = Object.keys(p.skills || {}).filter((k) => S.def(k)?.type === 'special' && !k.endsWith('-force') && !added(k));
      const teaches = Object.keys(p.master?.teaches || {}).filter((k) => S.def(k)?.type === 'special' && !k.endsWith('-force') && !added(k));
      const expected = [...(LINGJIE_NPC_ARTS[p.id] || (p.master && LINGJIE_SECT_ARTS[p.master.family]) || [])].sort();
      assert.deepEqual([...new Set(arts)].sort(), expected, `${p.id} 的 arts 必須完全等於獨立武功表`);
      for (const art of arts) {
        assert.ok(LINGJIE_ARTS[art], `${p.id} 只使用靈界藝術 (${art})`);
        assert.equal(forbiddenOnLingjie.includes(art), false, `${p.id} 不得有 ${art}`);
        assert.equal(LINGJIE_INHERITED_ARTS[art] ? LINGJIE_ART_OWNERS[art].includes(p.id) || LINGJIE_ART_OWNERS[art].includes(p.master?.family) : true, true, `${p.id} 本脈藝術歸屬`);
        if (qingyuanTrio.has(art)) assert.ok(qingyuanNpcs.has(p.id) || p.master?.family === 'lj-qingyuan', `${p.id} 不得跨族使用青元三術 ${art}`);
      }
      if (p.master) {
        masterCount++;
        assert.ok(p.master.teaches, `${p.id} master.teaches`);
        const teachArts = [...new Set(teaches)].sort();
        const allowed = [...new Set(LINGJIE_NPC_ARTS[p.id] || LINGJIE_SECT_ARTS[p.master.family] || [])].sort();
        assert.deepEqual(teachArts, allowed, `${p.id} 師尊只教本派藝術`);
        for (const art of teachArts) {
          assert.equal(forbiddenOnLingjie.includes(art), false, `${p.id} 師尊不得教 ${art}`);
          if (qingyuanTrio.has(art)) assert.ok(qingyuanNpcs.has(p.id) || p.master.family === 'lj-qingyuan');
        }
        // 太一門本脈只給太一門；巨猿／朱厭絕無太一純陽訣。
        if (p.id === 'w-lingjie-wilds/shanyue-juyuan' || p.id === 'w-lingjie-wilds/zhuya') {
          assert.equal(teachArts.includes('taiyi-chunyang'), false, `${p.id} 不得傳太一純陽訣`);
        }
      }
      for (const art of forbiddenOnLingjie) assert.equal(arts.includes(art), false, `${p.id} runtime arts 無 ${art}`);
    }
    if (p.sim) {
      if (p.sim.realm !== 'lingjie' && !p.sim.lingjie) continue; // v126/v139：只驗原靈界 22 派（v139 新 16 派另由 v139-uat 驗）
      if (!LINGJIE_SECT_ARTS[p.sim.sect]) continue;
      simCount++;
      const arts = Object.keys(p.skills || {}).filter((k) => S.def(k)?.type === 'special' && !k.endsWith('-force'));
      const allowed = new Set(LINGJIE_SECT_ARTS[p.sim.sect] || []);
      for (const art of arts) {
        assert.ok(allowed.has(art), `模擬玩家 ${p.id} 不得跨派使用 ${art}`);
        assert.equal(forbiddenOnLingjie.includes(art), false, `模擬玩家 ${p.id} 不得有 ${art}`);
        if (qingyuanTrio.has(art)) assert.equal(p.sim.sect, 'lj-qingyuan');
      }
    }
  }
  assert.ok(npcCount >= 303, `靈界 NPC 至少 303 名，實際 ${npcCount}`);
  assert.ok(simCount >= 84, `靈界模擬玩家 ≥ 84（實際 ${simCount}）`);
  assert.ok(masterCount >= 22, `至少有 22 位師尊；實得 ${masterCount}`);
  // 白澤／羅睺改用真靈血脈、白澤天機印與羅睺吞魔訣；涅槃／寶花／元魘各自專屬。
  // 白名單比對不含各派補齊的身法／護體功夫（上面已驗歸屬）。
  const artsOf = (id) => Object.keys(w.protos.get(id).skills || {}).filter((k) => S.def(k)?.type === 'special' && !k.endsWith('-force') && !/-(shenfa|huti)$/.test(k)).map((k) => S.def(k).name).sort();
  assert.ok(artsOf('w-lingjie-wilds/baize').includes('白澤天機印'));
  assert.ok(artsOf('w-lingjie-wilds/baize').includes('真靈血脈秘術'));
  assert.ok(artsOf('w-lingjie-wilds/baize').includes('羅睺吞魔訣'));
  assert.deepEqual(artsOf('w-lingjie-wilds/luohou'), ['羅睺吞魔訣']);
  assert.deepEqual(artsOf('w-lingjie-mojie/niepan-shizu'), ['梵聖涅槃三變', '涅槃金剛杖']);
  assert.ok(artsOf('w-lingjie-mojie/baohua-shizu').includes('幻花纏絲鞭'));
  assert.ok(artsOf('w-lingjie-mojie/baohua-shizu').includes('百花魔界'));
  assert.ok(artsOf('w-lingjie-mojie/yuanyan-shizu').includes('永夜幻界'));
  assert.ok(artsOf('w-lingjie-mojie/yuanyan-shizu').includes('魔蛟噬天術'));
  assert.deepEqual(artsOf('w-lingjie-mojie/maliang'), ['馬良血祭魔刀']);
  assert.deepEqual(artsOf('w-lingjie-wilds/bahuang-trial-guard'), ['八荒真靈守印']);
  // 金青、天雷宗、天鵬、巨猿、五光、靈皇、神識、血骨、晶族、羅睺皆按表。
  const nameSet = (id) => new Set(artsOf(id));
  for (const n of ['青冥斬魔劍', '青冥戰陣', '青冥破禁訣']) assert.ok(nameSet('w-lingjie-tianyuan/jin-qing').has(n), `金青 ${n}`);
  for (const n of ['九天紫霄雷法', '天雷淬體訣', '雷霆萬鈞']) assert.ok(nameSet('w-lingjie-leiming/leigang-zunzhe').has(n), `雷罡尊者 ${n}`);
  for (const n of ['鯤鵬極速訣', '天鵬裂空爪', '風雷羽刃']) assert.ok(nameSet('w-lingjie-wilds/yuemiao').has(n), `岳冕 ${n}`);
  for (const n of ['山嶽巨猿拳', '崩山碎岳擊', '金剛不滅體']) assert.ok(nameSet('w-lingjie-wilds/shanyue-juyuan').has(n), `山嶽巨猿 ${n}`);
  for (const n of ['五色孔雀神光', '五光破法印']) assert.ok(nameSet('w-lingjie-fengyuan-clans/wuguang-master').has(n), `五光 ${n}`);
  for (const n of ['五行本源靈訣', '化靈天幕', '玄天靈光']) assert.ok(nameSet('w-lingjie-lingzu/linghuang').has(n), `靈皇 ${n}`);
  for (const n of ['幻月迷神術', '太虛神識斬', '滅魂神針']) assert.ok(nameSet('w-lingjie-wilds/huanyue-laozu').has(n), `幻月 ${n}`);
  for (const n of ['血骨噬魂爪', '血煞煉體']) assert.ok(nameSet('w-lingjie-xuetian/xuegu-master').has(n), `血骨 ${n}`);
  for (const n of ['玄晶神光陣', '晶源盾']) assert.ok(nameSet('w-lingjie-xuetian/tianyun-priest').has(n), `晶族 ${n}`);
  assert.deepEqual(artsOf('w-lingjie-mojie/han-li-dacheng'), ['大庚劍陣', '春黎劍陣', '青元劍訣', '青蟠劍陣', '空間瞬移術'].sort());
  assert.equal(artsOf('w-lingjie-mojie/han-li-dacheng').includes('元磁神光'), false);
  assert.equal(artsOf('w-lingjie-lingzu/linghuang').includes('元磁神光'), false);
  // 師門查詢卡（sect 指令）同樣只列本派新藝術，不洩漏他家或元磁。
  const c = await newChar(w, 'sectcard', '師門卡測試', '20 20 20 20', '3');
  const cards = [
    ['lj-qingmingwei', '青冥斬魔劍'], ['lj-tianlei', '九天紫霄雷法'], ['lj-tianpeng', '天鵬裂空爪'],
    ['lj-juyuan', '山嶽巨猿拳'], ['lj-wuguang', '五色孔雀神光'], ['lj-linghuang', '化靈天幕'],
    ['lj-zhenling', '羅睺吞魔訣'], ['lj-shenshi', '太虛神識斬'], ['lj-xuegumen', '血骨噬魂爪'],
    ['lj-tianyun', '玄晶神光陣'], ['lj-qingyuan', '青元劍訣'],
  ];
  for (const [sid, name] of cards) {
    const t = strip(await c.cmd(`sect ${sid}`));
    assert.ok(t.includes(name), `sect ${sid} 應顯示新藝術 ${name}`);
    for (const old of ['元磁神光', '五行萬法', '音律神識', '御靈驅獸', '血靈大法']) {
      assert.equal(t.includes(old), false, `sect ${sid} 不應列出他家舊藝術 ${old}`);
    }
  }
});

test('v105 元磁神光：只由五行靈根／元磁神山或玉簡／本傳天星宮飛昇繼承開啟，不屬常規 arts', async () => {
  const w = makeWorld({ pureLingjie: true });
  const c = await newChar(w, 'yuanci', '元磁測試', '20 20 20 20', '3');
  const p = c.player; const F = w.d.fanren; const L = w.d.lingjie; const S = w.d.skills;
  assert.ok(p, '角色建立');
  assert.equal(S.def('yuanci-shenguang').lingjieOpportunity, true);
  assert.equal(L.canLearnYuanci(p).ok, false, '無靈根無寶物不得參悟');
  let out = strip(await c.cmd('lingjie yuanci'));
  assert.match(out, /元磁神光|機緣/);
  assert.match(out, /五行靈根|元磁神山/);
  assert.equal(p.skills['yuanci-shenguang'], undefined);
  out = strip(await c.cmd('lingjie yuanci learn'));
  assert.match(out, /須具五行靈根|不外傳|機緣/);
  assert.equal(p.skills['yuanci-shenguang'], undefined);
  assert.match(strip(await c.cmd('guide yuanci')), /元磁神光|機緣/);
  // 五行真靈根：可開啟機緣，但仍不屬於任何門派 arts。
  p.fanren.root = { id: 'zhen', name: '真靈根', rate: 1.1, type: '五行', purity: 100 };
  assert.equal(L.canLearnYuanci(p).ok, true);
  out = strip(await c.cmd('lingjie yuanci'));
  assert.match(out, /可開啟機緣|五行靈根/);
  const learned = strip(await c.cmd('lingjie yuanci learn'));
  assert.match(learned, /已習得專屬法術「元磁神光」/);
  assert.equal(p.skills['yuanci-shenguang'], 10);
  assert.equal(S.def('yuanci-shenguang').family, 'special:yuanci');
  // 其他靈根：不憑靈根可學；持元磁玉簡或五行至寶才可。
  const c2 = await newChar(w, 'yuanciwind', '風根測試', '20 20 20 20', '3');
  const p2 = c2.player;
  p2.fanren.root = { id: 'wind', name: '風靈根', rate: 1.6, type: '風', purity: 100 };
  assert.equal(L.canLearnYuanci(p2).ok, false, '風靈根不是五行靈根');
  F.grantItem(p2, 'yuanci-shenguang-jade', 1);
  assert.equal(L.canLearnYuanci(p2).ok, true, '元磁神光玉簡帶來機緣');
  assert.match(L.learnYuanci(p2), /已習得專屬法術「元磁神光」/);
  assert.equal(p2.skills['yuanci-shenguang'], 10);
  // 本傳天星宮飛昇繼承旗標。
  const c3 = await newChar(w, 'yuanciimp', '繼承測試', '20 20 20 20', '3');
  const p3 = c3.player;
  p3.fanren.lingjie.origin = 'import';
  p3.fanren.lingjie.yuanciInherited = true;
  assert.equal(L.canLearnYuanci(p3).ok, true, '本傳天星宮飛昇繼承');
  assert.match(L.learnYuanci(p3), /天星宮飛昇繼承/);
  assert.equal(p3.skills['yuanci-shenguang'], 10);
  // 任何常規門派師尊都不教元磁神光；純靈界無常規元磁玉簡秘笈可繞過機緣。
  for (const npc of w.protos.values()) {
    if (npc.kind !== 'npc' || !String(npc.zone || '').startsWith('w-lingjie')) continue;
    assert.equal(Object.keys(npc.master?.teaches || {}).includes('yuanci-shenguang'), false, `${npc.id} 不教元磁`);
    assert.equal(Object.keys(npc.skills || {}).includes('yuanci-shenguang'), false, `${npc.id} 不會元磁`);
  }
  assert.equal(w.protos.has('w-fanren-human/yuanci-shenguang-manual'), false, '元磁神光不再靠通用秘笈繞過靈根／機緣');
});

test('v105 五子同心魔：技能表／門派 arts 全面移除，改為 deploy 操縱實體、圖譜與魔匣魔幡、自動五魔合擊', async () => {
  // 人界原有技能表亦不再有 wuzi-tongxinmo，陰羅宗改回陰羅攝魂功。
  assert.equal(FANREN_ARTS['wuzi-tongxinmo'], undefined, '人界 fanren-arts 不再定義五子同心魔法術');
  assert.equal(FANREN_BOOKS['wuzi-tongxinmo-manual'], undefined, '五子同心魔不再是技能秘笈');
  assert.ok(FANREN_ARTS['yinluo-shehun'], '陰羅宗鎮派魔功改回陰羅攝魂功');
  assert.ok(FANREN_BOOKS['yinluo-shehun-manual']);
  assert.equal(FANREN_SECT_MASTERS.find((m) => m.npc === 'w-fanren-human/qian-laomo').extraTeaches['wuzi-tongxinmo'], undefined);
  assert.equal(FANREN_SECT_MASTERS.find((m) => m.npc === 'w-fanren-human/qian-laomo').extraTeaches['yinluo-shehun'], 925);
  for (const s of FANREN_SIM_SECTS) assert.equal(JSON.stringify(s).includes('wuzi-tongxinmo'), false, `人界模擬玩家 ${s.id} 不再有五子技能`);
  const human = makeWorld();
  const HS = human.d.skills;
  assert.equal(HS.def('wuzi-tongxinmo'), null, '共享人界技能表無五子技能');
  assert.equal(HS.def('yinluo-shehun')?.type, 'special');
  const hqian = human.protos.get('w-fanren-human/qian-laomo');
  assert.equal(Object.keys(hqian.skills || {}).includes('wuzi-tongxinmo'), false);
  assert.equal(Object.keys(hqian.master?.teaches || {}).includes('wuzi-tongxinmo'), false);
  const hman = human.protos.get('w-fanren-human/wuzi-tongxinmo-manual');
  assert.equal(hman?.book, undefined, '五子同心魔舊秘笈不再有 book.skill');
  assert.equal(hman?.type, 'misc');
  assert.equal(hman?.puppetTome?.unit, 'wuzi-tongxinmo');
  assert.equal(hman?.tome?.kind, 'deploy');

  const w = makeWorld({ pureLingjie: true });
  const c = await newChar(w, 'wuzient', '五子測試', '20 20 20 20', '3');
  const p = c.player; const F = w.d.fanren; const S = w.d.skills;
  assert.equal(S.def('wuzi-tongxinmo'), null);
  const man = w.protos.get('w-fanren-human/wuzi-tongxinmo-manual');
  assert.equal(man?.book, undefined, '純靈界煉魔圖譜不是技能書');
  assert.equal(man?.type, 'misc');
  assert.equal(man?.puppetTome?.unit, 'wuzi-tongxinmo');
  assert.equal(man?.tome?.kind, 'deploy');
  assert.match(man.desc, /圖譜/);
  assert.match(man.desc, /魔匣/);
  assert.match(man.desc, /魔幡/);
  assert.match(man.desc, /deploy/);
  assert.ok(w.protos.has('w-lingjie-mojie/wuzi-mohe'), '五子魔匣存在');
  assert.ok(w.protos.has('w-lingjie-mojie/wuzi-mofan'), '五子魔幡存在');
  assert.equal(w.protos.get('w-lingjie-mojie/wuzi-mohe').puppetControl.unit, 'wuzi-tongxinmo');
  assert.equal(F.wuziControl(p).any, false);
  // 持有煉魔圖譜→祭煉解鎖；deploy 只佔 1 槽，不可重複。
  F.grantItem(p, 'wuzi-tongxinmo-manual', 1);
  assert.equal(F.wuziControl(p).tome, true);
  const guideDeploy = strip(await c.cmd('guide deploy'));
  assert.match(guideDeploy, /五魔合擊/);
  assert.match(guideDeploy, /操縱類實體/);
  assert.match(guideDeploy, /魔匣/);
  assert.match(guideDeploy, /魔幡/);
  assert.match(guideDeploy, /不是技能書/);
  let out = F.deploy(p, '2 五子同心魔');
  assert.match(out, /操縱類實體/);
  assert.match(out, /只佔一槽/);
  assert.match(out, /五魔合擊/);
  assert.match(out, /五子煉魔圖譜/);
  assert.equal(p.fanren.slots[1]?.unit, 'wuzi-tongxinmo');
  assert.equal(p.fanren.slots[1]?.kind, 'deployed-entity');
  assert.equal(p.fanren.slots.filter((s) => s?.unit === 'wuzi-tongxinmo').length, 1);
  out = F.deploy(p, '3 五子同心魔');
  assert.match(out, /槽位衝突/);
  assert.equal(p.fanren.slots.filter((s) => s?.unit === 'wuzi-tongxinmo').length, 1);
  assert.match(strip(await c.cmd('slots')), /第 2 槽.*五子同心魔/);
  // 讀圖譜不會習得技能（不是書 / 不進技能表）。
  const studyOut = strip(await c.cmd('study 五子同心魔圖譜'));
  assert.doesNotMatch(studyOut, /研讀了|習得/);
  assert.equal(p.skills['wuzi-tongxinmo'], undefined, '玩家自身不學五子同心魔法術');
  // 魔匣／魔幡亦為操縱媒介。
  F.grantItem(p, 'wuzi-mohe', 1);
  F.grantItem(p, 'wuzi-mofan', 1);
  assert.equal(F.wuziControl(p).mohe, true);
  assert.equal(F.wuziControl(p).mofan, true);
  // 戰鬥中由實體自行施展五魔合擊（不需技能，不依賴角色武器）。
  const room = w.room('w-lingjie-mortal/border-town');
  goto(w, p, 'w-lingjie-mortal/border-town');
  const m = w.clone('w-lingjie-wilds/yuemiao');
  m.moveTo(room);
  m.level = 1; m.hp = 500000; m.busy = 999; m.skills = { force: 1, unarmed: 1, dodge: 1, parry: 1, spells: 1 };
  m.attrs = { str: 1, int: 1, con: 1, dex: 1 };
  w.d.combat.startFight(p, m, 'fight');
  let combatOut = '';
  const origTell = p.tell.bind(p);
  p.tell = (...args) => { combatOut += args.join(''); return origTell(...args); };
  try {
    const beforeHp = m.hp;
    w.d.combat.round(p);
    const afterHp = m.hp;
    assert.match(strip(combatOut), /【化身】五子同心魔（第 2 槽・L\d+.*）.*施展「(?:五魔合體|陰寒魔爪|五童魔嘯|魔幡困敵|乾藍冰焰|風離冰焰|黑水冰焰|玄玉寒焰|陰煞寒焰|五色寒焰魔陣)」/);
    assert.match(strip(combatOut), /五子同心魔.*自行|五魔同心/);
    assert.ok(afterHp < beforeHp, '五魔合擊對目標造成傷害');
    assert.equal(p.skills['wuzi-tongxinmo'], undefined, '仍然沒有五子技能');
  } finally { p.tell = origTell; w.d.combat.stopAll(p); w.removeLiving(m); }
  // 替劫模式：實體扣自己的 HP 代主人承受部分傷害，並持續以七成威力反擊。
  assert.match(F.avatar(p, 'mode 替劫'), /替劫/);
  assert.equal(p.fanren.avatarMode, '替劫');
  const slotHp0 = p.fanren.slots[1].hp;
  const pHp0 = p.hp;
  const m2 = w.clone('w-lingjie-wilds/yuemiao');
  m2.moveTo(room); m2.level = 1; m2.hp = 500000; m2.busy = 999; m2.skills = { force: 1 };
  combatOut = '';
  p.tell = (...args) => { combatOut += args.join(''); return origTell(...args); };
  try {
    w.d.combat.startFight(p, m2, 'fight');
    w.d.combat.receiveDamage(p, 200, m2, {});
    assert.ok(p.fanren.slots[1].hp < slotHp0, '替劫扣減實體獨立 HP');
    assert.ok(p.hp > pHp0 - 200, '替劫替主人分擔部分傷害');
    assert.match(strip(combatOut), /五子同心魔・替劫/);
    assert.match(strip(combatOut), /替劫/);
    // 實體 HP 耗盡後不再代承（不是玩家技能，也不影響技能表）。
    p.fanren.slots[1].hp = 0;
    const hpBefore = p.hp;
    w.d.combat.receiveDamage(p, 30, m2, {});
    assert.equal(p.fanren.slots[1].hp, 0);
    assert.ok(p.hp < hpBefore, '實體耗盡後玩家自行承受傷害');
  } finally { p.tell = origTell; w.d.combat.stopAll(p); w.removeLiving(m2); }
  assert.equal(S.def('wuzi-tongxinmo'), null);
});

test('v105 shared＋靈界：人界舊存檔相容、靈界藝術不再用五子技能；Wuzi 為 deploy 實體', async () => {
  // 重建共享世界（含靈界）：技能表仍有七門本脈繼承人界武學，但無五子技能；靈界 NPC 不再共用錯配藝術。
  const w = makeWorld({ lingjie: true });
  const S = w.d.skills;
  assert.equal(S.def('wuzi-tongxinmo'), null);
  assert.ok(S.def('qingyuan-jianjue'));
  assert.ok(S.def('fansheng-zhenmo'));
  assert.ok(S.def('yuanci-shenguang')?.lingjieOpportunity);
  const lingjieMasters = [...w.protos.values()].filter((p) => p.kind === 'npc' && String(p.zone || '').startsWith('w-lingjie') && p.master);
  assert.ok(lingjieMasters.length >= 22);
  for (const m of lingjieMasters) {
    assert.equal(Object.keys(m.master.teaches || {}).includes('wuzi-tongxinmo'), false, `${m.id} 不教五子`);
    assert.equal(Object.keys(m.master.teaches || {}).includes('yuanci-shenguang'), false, `${m.id} 不教元磁`);
    const own = new Set(LINGJIE_NPC_ARTS[m.id] || LINGJIE_SECT_ARTS[m.master.family] || []);
    for (const art of Object.keys(m.master.teaches || {})) {
      if (S.def(art)?.type === 'special' && !art.endsWith('-force')) assert.ok(own.has(art), `${m.id} 不教 ${art}`);
    }
  }
  for (const n of [...w.protos.values()].filter((p) => p.kind === 'npc' && !String(p.zone || '').startsWith('w-lingjie') && p.skills)) {
    assert.equal(Object.keys(n.skills).includes('wuzi-tongxinmo'), false, `人界 ${n.id} 也不再有五子技能`);
  }
  // 靈界術仍可被同派學會（family ownership），不再被青元／太一的人界家族錯擋。
  for (const [art, meta] of Object.entries(LINGJIE_INHERITED_ARTS)) {
    const def = S.def(art);
    assert.ok(def, `${art} 技能存在`);
    assert.ok(def.lingjieFamily === meta.owner || def.family === meta.owner, `${art} 學習歸屬 ${meta.owner}`);
  }
  // 人界舊飛昇／舊技能路徑不受影響：qian-laomo 改教陰羅攝魂功。
  const qian = w.protos.get('w-fanren-human/qian-laomo');
  assert.equal(Object.keys(qian.master.teaches).includes('wuzi-tongxinmo'), false);
  assert.equal(qian.master.teaches['yinluo-shehun'], 925);
  assert.equal(qian.skills['wuzi-tongxinmo'], undefined);
});

test('v105 成品 dist：獨立靈界藝術入包、人界整份武功表不嵌入、無舊五子技能與跨族清單', async () => {
  const dist = await fs.readFile(new URL('../dist/fanren-mud.html', import.meta.url), 'utf8');
  for (const marker of ['core/content/lingjie-arts.js', 'core/content/wuzi-tome.js']) assert.ok(dist.includes(marker), `dist 包含 ${marker}`);
  assert.equal(dist.includes('core/content/fanren-arts.js'), false, '純靈界不再打包整份人界 fanren-arts.js');
  for (const label of ['青冥斬魔劍', '青冥戰陣', '玄天破禁矢', '九天紫霄雷法', '天雷淬體訣', '雷霆萬鈞', '鯤鵬風雷遁', '天鵬裂空爪', '風雷羽刃', '山嶽巨猿拳', '崩山碎岳擊', '金剛不滅體', '五色孔雀神光', '五光破法印', '五行本源靈訣', '化靈天幕', '玄天靈光', '真靈血脈秘術', '白澤天機印', '羅睺吞魔訣', '幻月迷神術', '太虛神識斬', '滅魂神針', '血骨噬魂爪', '血煞煉體', '玄晶神光陣', '晶源盾', '梵聖涅槃三變', '玄天仙藤', '百花魔界', '永夜幻界', '三首魔蛟', '五魔合擊', '五子魔匣', '五子魔幡', '《五子同心魔》煉魔圖譜']) assert.ok(dist.includes(label), `dist 應包含 ${label}`);
  // 體檢規格 A-02：打包不再改功法 id（否則存檔不相容）。他派舊藝術的 id 可能隨共用表入包，
  // 但純靈界世界裡沒有任何師父傳授、任何秘笈教得到。
  for (const old of ['五魔爪', '五魔噬天']) assert.equal(dist.includes(old), false, `dist 不應再含他派舊藝術 ${old}`);
  const OLD_ARTS = ['wuxing-wanfa', 'yuling-qushou', 'lingchong-peiyu', 'xueling-dafa', 'yinlv-shenshi', 'moyan-zhenhuo', 'huayi-shengong', 'liuji-zhenmo', 'hongfen-kulou', 'wanjian-guiyi', 'baimai-lianbao', 'sunv-lunhui'];
  const w = makeWorld({ pureLingjie: true });
  const taught = [...w.protos.values()].flatMap((p) => [...Object.keys(p.master?.teaches || {}), p.book?.skill].filter(Boolean));
  assert.deepEqual(taught.filter((id) => OLD_ARTS.includes(id)), [], '純靈界學不到他派舊藝術');
  for (const fresh of ['qixing-yueren-dao', 'qinglong-liekong-dao', 'xuesha-duanhun-dao', 'tianmo-zhanpo-dao', 'xuantian-xianteng-bian', 'huanyin-tianmo-bian', 'bingpo-hansu-bian', 'jiaochi-leilong-bian', 'leiluo-zhenyue-gun', 'zhenhai-xuantie-gun', 'juyuan-qingtian-gun', 'niepan-xiangmo-chu', 'leidun-fenglei-chi', 'luoyan-bu', 'tianlang-yueying-dun', 'tianmo-xueying-dun', 'wuxing-lingdun', 'kongjian-shunyi-shu', 'baimai-lianbao-jue', 'sunv-lunhui-jue']) assert.ok(dist.includes(fresh), `dist 應包含 v110 新藝術 ${fresh}`);
  assert.equal(dist.includes('五子同心魔法術'), false);
  // 成品仍需保留五子實體與圖譜，但不得有把五子當技能的 book.skill 定義。
  assert.equal(dist.includes('"book":{"skill":"wuzi-tongxinmo"'), false);
  assert.equal(dist.includes("skill: 'wuzi-tongxinmo'"), false);
  assert.ok(dist.includes('wuzi-tongxinmo'), '五子同心魔實體仍可 deploy');
  // 檔案內的 Wuzi tome item 仍是 misc／puppetTome，不含 skill book。
  const itemDefs = lingjieManualItems();
  assert.equal(itemDefs['w-fanren-human/wuzi-tongxinmo-manual'].book, undefined);
  assert.equal(itemDefs['w-fanren-human/wuzi-tongxinmo-manual'].type, 'misc');
});
