// v125 人界 25 派獨立功法表、三界師門差事（rj-／lj-／xian-）與仙界懸賞池驗收。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { strip } from '../core/text.js';
import {
  RENJIE_ARTS, RENJIE_ART_IDS, RENJIE_SECT_ARTS, RENJIE_ART_OWNERS, installRenjieArts,
  RENJIE_SECT_FORCE, RENJIE_SECT_ENTRY, RENJIE_SECT_ULTIMATE,
} from '../core/content/renjie-arts.js';
import { RENJIE_SECTS } from '../core/content/renjie-sects.js';
import { RENJIE_SECT_FAMILIES } from '../core/content/renjie-world.js';
import { XIANJIE_BOUNTIES, xianjieEarlyMainline } from '../core/daemons/quest.js';
import * as XIAN_STORIES from '../core/content/xianjie-stories.js';

const PURE = { pureLingjie: true, seed: 125 };
const mk = async (w, id, name, origin = '1') => {
  const c = await newChar(w, id, name, '20 20 20 20', origin);
  c.s.rateLimited = () => false;
  return c;
};
const withChance = (w, val, fn) => {
  const orig = w.rng.chance;
  w.rng.chance = () => val;
  try { return fn(); } finally { w.rng.chance = orig; }
};

test('v125/v130 人界功法表：25 派×（1 內功＋2 武學）76 門獨立藝術、必要名目齊備、與靈界／仙界不混用', () => {
  assert.ok(RENJIE_ART_IDS.length >= 75 && RENJIE_ART_IDS.length <= 100, `人界功法 ${RENJIE_ART_IDS.length} 門（≥75）`);
  assert.equal(Object.keys(RENJIE_ARTS).length, RENJIE_ART_IDS.length);
  const names = Object.values(RENJIE_ARTS).map((a) => a.name);
  for (const need of ['長春功', '青元劍訣', '大衍訣', '梵聖真魔功・人界殘卷', '極陰玄骨功', '明王訣', '小極寒冰訣']) {
    assert.ok(names.includes(need), `人界功法表含《${need}》`);
  }
  assert.equal(new Set(RENJIE_ART_IDS).size, RENJIE_ART_IDS.length, '功法 id 唯一');
  assert.equal(new Set(names).size, names.length, '功法名稱唯一');
  for (const [id, def] of Object.entries(RENJIE_ARTS)) {
    assert.equal(def.type, 'special', `${id} type special`);
    assert.equal(def.renjieArt, true, `${id} renjieArt 旗標`);
    assert.ok(def.owner && def.family === def.owner && def.owner.startsWith('rj-'), `${id} 單一門派歸屬`);
    assert.ok(RENJIE_SECT_FAMILIES[def.owner], `${id} 歸屬門派 ${def.owner} 存在`);
    assert.ok(def.performs && Object.keys(def.performs).length >= 1, `${id} ≥1 絕招`);
    for (const [k, pf] of Object.entries(def.performs)) assert.notEqual(pf.name, def.name, `${id}/${k} 招式不與功法同名`);
    assert.ok(RENJIE_ART_OWNERS[id]?.includes(def.owner));
  }
  // 25 派全員有本派 1 內功＋≥2 非內功武學，且藝術不存在跨派共用。
  const allPerforms = new Set();
  for (const sect of RENJIE_SECTS) {
    const arts = RENJIE_SECT_ARTS[sect.id];
    assert.ok(Array.isArray(arts) && arts.length >= 3, `${sect.id} 有本派功法（1 內功＋2 武學）`);
    assert.equal(RENJIE_ARTS[RENJIE_SECT_FORCE[sect.id]]?.cats?.[0], 'force', `${sect.id} 鎮派內功 force`);
    const nonForce = arts.filter((a) => a !== RENJIE_SECT_FORCE[sect.id] && RENJIE_ARTS[a]?.cats?.[0] !== 'force');
    assert.ok(nonForce.length >= 2, `${sect.id} ≥2 門非內功武學`);
    for (const a of arts) {
      assert.equal(RENJIE_ARTS[a]?.owner, sect.id, `${a} 專屬 ${sect.id}`);
      // 不含靈界藝術 id（lj-* 或靈界專用 id）。
      assert.equal(/^(lj-|xian-)/.test(a), false, `${a} 非靈界／仙界藝術 id`);
      for (const pf of Object.values(RENJIE_ARTS[a]?.performs || {})) {
        assert.equal(allPerforms.has(pf.name), false, `招式名 ${pf.name} 不得與他招重名`);
        allPerforms.add(pf.name);
      }
    }
  }
  assert.ok(allPerforms.size >= RENJIE_ART_IDS.length * 2, `絕招名全域唯一（${allPerforms.size} 招）`);
  // 全表覆蓋 25 派：每門藝術至少被一派使用。
  const used = new Set(Object.values(RENJIE_SECT_ARTS).flat());
  for (const id of RENJIE_ART_IDS) assert.ok(used.has(id), `${id} 有門派傳授`);
  // 注入冪等：重複 install 不覆寫既有定義。
  const skills = {};
  installRenjieArts(skills);
  assert.equal(Object.keys(skills).length, RENJIE_ART_IDS.length);
  const marker = skills['rj-changchun-gong'];
  installRenjieArts(skills);
  assert.equal(skills['rj-changchun-gong'], marker);
});

test('v125/v130 人界 25 派師承兩階接上本派功法：rank1 教基本功＋內功＋入門武學、rank2 教內功滿階＋鎮派絕學', async () => {
  // 非純靈界世界（師尊實際掛本派功法；純靈界單機歷史配額見 fanren-standalone 166 門技能表）。
  const w = makeWorld({ seed: 125 });
  if (!w.renjieInstalled) w.d.lingjie.installRenjie();
  const S = w.d.skills;
  for (const id of ['rj-changchun-gong', 'rj-qingyuan-jianjue', 'rj-dayan-jue', 'rj-fansheng-zhenmo-gong', 'rj-jiyin-xuangu-gong', 'rj-mingwang-jue', 'rj-xiaoji-hanbing-jue']) {
    assert.ok(w.content.skills[id], `${id} 注入 content.skills`);
    assert.equal(S.get(id)?.name, RENJIE_ARTS[id].name, `skills.get('${id}') 可查`);
  }
  let masters = 0;
  let rank1Count = 0;
  let rank2Count = 0;
  for (const sect of RENJIE_SECTS) {
    const npcs = [...w.protos.values()].filter((p) => p.kind === 'npc' && p.master?.family === sect.id);
    assert.ok(npcs.length >= 2, `${sect.name} 至少兩位師尊（rank1＋rank2）`);
    const arts = RENJIE_SECT_ARTS[sect.id];
    const forceArt = RENJIE_SECT_FORCE[sect.id];
    const entryArt = RENJIE_SECT_ENTRY[sect.id];
    const ultimateArt = RENJIE_SECT_ULTIMATE[sect.id];
    const r1 = npcs.filter((n) => n.master?.rank === 1);
    const r2 = npcs.filter((n) => n.master?.rank === 2);
    assert.ok(r1.length >= 1, `${sect.id} rank1≥1`);
    assert.ok(r2.length >= 1, `${sect.id} rank2≥1`);
    for (const npc of npcs) {
      masters++;
      for (const a of arts) {
        assert.ok((npc.skills?.[a] || 0) > 0, `${npc.id} 習得本派 ${a}`);
      }
      if (npc.master?.rank === 2) {
        rank2Count++;
        assert.equal(npc.master.minContrib, 20, `${npc.id} 掌門 minContrib 20`);
        assert.equal(npc.master.minExp, 5000, `${npc.id} 掌門 minExp 5000`);
        assert.equal(npc.master.teaches?.[forceArt], 1110, `${npc.id} 掌門教鎮派內功滿階`);
        assert.equal(npc.master.teaches?.[ultimateArt], 1110, `${npc.id} 掌門教鎮派絕學`);
      } else {
        rank1Count++;
        assert.ok(npc.master.teaches?.force > 0, `${npc.id} rank1 教基本功`);
        assert.ok(npc.master.teaches?.[forceArt] > 0, `${npc.id} rank1 教鎮派內功`);
        assert.ok(npc.master.teaches?.[entryArt] > 0, `${npc.id} rank1 教入門武學`);
      }
      const enabled = Object.values(npc.enable || {}).filter((v) => typeof v === 'string');
      assert.ok(arts.some((a) => enabled.includes(a)), `${npc.id} enable 指向本派功法（${enabled.join(',')}）`);
      // 不得混入他家門派功法。
      for (const [k, def] of Object.entries(RENJIE_ARTS)) {
        if (arts.includes(k)) continue;
        assert.equal(npc.skills?.[k], undefined, `${npc.id} 不學他家 ${k}`);
      }
    }
  }
  assert.ok(masters >= 50, `25 派師尊皆已接線（實得 ${masters} 位 NPC）`);
  assert.equal(rank2Count, 25, '25 派各一位 rank2 掌門');
  assert.ok(rank1Count >= 25, `rank1 入門師尊 ${rank1Count} 位`);
  assert.deepEqual(w.validate(), [], '世界驗證乾淨（師尊 teachings／NPC skills 皆存在）');
  // v105 純靈界技能表不被汙染：靈界 88 門藝術計數與仙界藝術不受影響。
  const lj = await import('../core/content/lingjie-arts.js');
  assert.equal(Object.keys(lj.LINGJIE_ARTS).length, 88, '靈界 88 門不變');
});

test('v125 人界師門差事：真拜師後向掌門 ask 任務可接、可結算；收集差事可繳交完成', async () => {
  const w = makeWorld(PURE);
  const c = await mk(w, 'vrjsect', '人界師門', '1');
  const p = c.player;
  const Q = w.d.quest;
  assert.equal(p.room()?.id, 'w-renjie-jingzhou/qixuan-outer-court');
  let out = strip(await c.cmd('bai 馬榮'));
  assert.ok(p.sectForFamily('rj-qixuan'), `已拜入七玄門：${out.slice(0, 80)}`);
  const master = p.room().livings().find((l) => l.protoId === 'w-renjie-jingzhou/rj-qixuan-leader');
  assert.ok(master, '七玄門入門師尊馬榮在場');

  // 1) 收集差事：直接由 errandPool 取人界收集項目派發，備齊物品後覆命結算。
  const errands = Q.errandPool(p, 'rj-qixuan', 40, master.protoId);
  assert.ok(errands.length >= 1, '人界師門收集差事池非空');
  assert.ok(errands.every((e) => e.kind === 'collect' && w.protos.has(e.item)), '人界收集差事物品存在');
  const e0 = errands[0];
  Q.startSectErrand(p, master, 'rj-qixuan', e0);
  const collectTask = Q.sectQuestOf(p, 'rj-qixuan');
  assert.ok(collectTask && collectTask.kind === 'collect', '已派發收集差事');
  w.d.fanren.grantItem(p, e0.item, e0.count);
  const expBefore = p.exp || 0;
  Q.sectQuest(p, master);
  assert.equal(Q.sectQuestOf(p, 'rj-qixuan'), null, '收集差事覆命後移除');
  assert.ok((p.exp || 0) > expBefore, '完成師門差事獲得經驗');
  // 2) 擊殺差事：關閉機率型收集，向掌門再問可得人界擊殺目標（依板塊分組）。
  withChance(w, false, () => Q.sectQuest(p, master));
  const killTask = Q.sectQuestOf(p, 'rj-qixuan');
  assert.ok(killTask && (killTask.kind || 'kill') === 'kill', '人界掌門可派發擊殺差事');
  assert.ok(String(killTask.target).startsWith('w-renjie-'), `擊殺目標在人界：${killTask.target}`);
  assert.ok(w.protos.has(killTask.target), '擊殺目標原型存在');
  killTask.n = killTask.count;
  Q.sectQuest(p, master);
  assert.equal(Q.sectQuestOf(p, 'rj-qixuan'), null, '擊殺差事覆命後移除');
  // quest 日誌與面板不再顯示「尚未接線」，且師門任務列入面板。
  const log = strip(await c.cmd('quest'));
  assert.doesNotMatch(log, /師門任務尚未接線/);
  assert.match(log, /師門任務/);
});

test('v125 仙界師門差事與懸賞池：xian- 宗門可派差事／結算，仙界懸賞目標全為仙界真實 NPC', async () => {
  const w = makeWorld(PURE);
  const c = await mk(w, 'vxjsect', '仙界師門', '4');
  const p = c.player;
  const Q = w.d.quest;
  p.level = 2200; p.realm = 9;
  assert.ok(XIANJIE_BOUNTIES.length >= 5, '仙界懸賞池 ≥5 張');
  for (const b of XIANJIE_BOUNTIES) {
    assert.ok(String(b.target).startsWith('w-xianjie-'), `${b.id} 仙界目標`);
    assert.ok(w.protos.has(b.target), `${b.id} 目標 ${b.target} 存在`);
    assert.ok(w.protos.get(b.target).name === b.name || String(b.name).length > 0);
    assert.ok(b.text && b.text.length > 10 && b.gold > 0 && b.exp > 0);
  }
  // 仙界收集差事池
  const errands = Q.errandPool(p, 'xian-zhulong', 2200, 'npc');
  assert.ok(errands.length >= 1, '仙界師門收集差事池非空');
  assert.ok(errands.every((e) => w.protos.has(e.item)), '仙界差事物品存在');
  // 以燭龍道 family 派發：收集（備齊可完成）＋擊殺（仙界目標）。
  const fake = { protoId: 'w-xianjie-beihan/huyan', master: { family: 'xian-zhulong' }, said: '', say(m) { this.said = m; } };
  const hadOwn = Object.prototype.hasOwnProperty.call(p, 'sectForFamily');
  const origSect = p.sectForFamily;
  const origAdd = p.addSectContrib;
  p.sectForFamily = (fam) => (fam === 'xian-zhulong' ? { family: fam } : (origSect ? origSect.call(p, fam) : null));
  p.addSectContrib = () => false;
  try {
    const e0 = errands[0];
    Q.startSectErrand(p, fake, 'xian-zhulong', e0);
    assert.ok(Q.sectQuestOf(p, 'xian-zhulong'), '仙界收集差事已派發');
    w.d.fanren.grantItem(p, e0.item, e0.count);
    Q.sectQuest(p, fake);
    assert.equal(Q.sectQuestOf(p, 'xian-zhulong'), null, '仙界收集差事可覆命完成');
    withChance(w, false, () => Q.sectQuest(p, fake));
    const killTask = Q.sectQuestOf(p, 'xian-zhulong');
    assert.ok(killTask && (killTask.kind || 'kill') === 'kill', `仙界宗門派發擊殺差事：${JSON.stringify(killTask)}`);
    assert.ok(String(killTask.target).startsWith('w-xianjie-'), killTask.target);
    killTask.n = killTask.count;
    Q.sectQuest(p, fake);
    assert.equal(Q.sectQuestOf(p, 'xian-zhulong'), null, '仙界擊殺差事可覆命完成');
  } finally {
    if (hadOwn) p.sectForFamily = origSect; else delete p.sectForFamily;
    if (origAdd) p.addSectContrib = origAdd;
  }
  // 仙界懸賞：抽到仙界目標，擊殺後結算靈石與經驗。
  const fake2 = { said: '', say(m) { this.said = m; } };
  Q.bounty(p, fake2);
  const b = p.quests.bounty;
  assert.ok(b && String(b.target).startsWith('w-xianjie-'), `仙界懸賞：${JSON.stringify(b)}`);
  assert.match(fake2.said, /賞金 \d+ 靈石/);
  const goldBefore = p.gold;
  const expBefore = p.exp;
  const lvlBefore = p.level;
  for (let i = 0; i < b.count; i++) {
    Q.onKill(p, { protoId: b.target, name: b.name, level: lvlBefore, flags: [], drops: [] });
  }
  assert.equal(p.quests.bounty, null, '仙界懸賞擊殺完成後清除');
  assert.ok(p.gold >= goldBefore + b.gold, '賞金入帳');
  assert.ok(p.exp >= expBefore + b.exp, '懸賞經驗入帳');
  assert.deepEqual(w.validate(), []);
});

test('v125 仙界前期主線掛勾：XIANJIE_EARLY_MAINLINE 存在時 quest 日誌與面板自動列出 L2027–L2779 六章', async () => {
  const w = makeWorld(PURE);
  const c = await mk(w, 'vearly', '前期掛勾', '4');
  const p = c.player;
  const early = xianjieEarlyMainline();
  const log = strip(await c.cmd('quest'));
  const uiQ = w.d.ui.quest(p);
  const mains = uiQ.entries.filter((e) => e.kind === 'main');
  if (Array.isArray(XIAN_STORIES.XIANJIE_EARLY_MAINLINE) && XIAN_STORIES.XIANJIE_EARLY_MAINLINE.length) {
    assert.equal(early.length, 6, '前期主線六章');
    assert.match(log, /【仙界前期主線・真仙初期（L2027–L2779）】0\/6/);
    assert.match(log, /第1章：靈寰界復甦/);
    assert.match(log, /第6章：/);
    const earlyMains = mains.filter((e) => /仙界前期主線/.test(e.title));
    assert.equal(earlyMains.length, 6, 'ui 面板列前期六章');
    assert.equal(earlyMains[0].world, '靈寰界與飛昇殘域');
    // 既有三大劇情高潮＋v126 冥寒仙府現世仍完整列出（共 6＋3＋1 章）。
    assert.equal(mains.length, 10);
    assert.ok(mains.some((e) => /^仙界主線・修羅城/.test(e.title)));
  } else {
    assert.equal(early.length, 0, '尚未 export 時安全回空');
  }
});

