// v104：純靈界徹底剝離星團／星墜村／FSS 舊模組與文案的回歸。
// 覆蓋七項根因：入口 daemon／指令白名單、任務面板八板塊與六章主線、攻略階段與靈石、
// 靈界懸賞／通緝／劇情文案、靈潮天象、體修共鳴 HUD，以及最終 dist 成品純淨掃描。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeWorld, newChar, goto } from './helpers.js';
import { strip } from '../core/text.js';
import { LINGJIE_STAGES } from '../core/daemons/service.js';
import { LINGJIE_QUEST_WORLDS } from '../core/daemons/ui.js';

const ROOT = new URL('../', import.meta.url);
const read = (rel) => fs.readFileSync(new URL(rel, ROOT), 'utf8');
const BANNED = /星團|星墜|星門|王都|法提瑪|Fatima|fatima|式神|shikigami|機甲|mecha|\bMH\b|mecha|彗星|comet|武俠|wuxia|weilu|韋小寶|KOK|國戰|nation|FSS|fss-mud|異界|究加|史坦德|伊斯塔|格利斯|德爾塔/;
const assertClean = (text, label) => {
  const m = String(text).match(BANNED);
  assert.equal(m, null, `${label} 不得殘留舊詞 ${m?.[0]}：${String(text).slice(Math.max(0, (m?.index || 0) - 60), (m?.index || 0) + 100)}`);
};

test('v104 入口徹底排除 fatima／mecha／nation／shikigami／wuxia／weilu 等舊模組與指令', async () => {
  const src = read('core/fanren-index.js');
  for (const name of ['fatima', 'mecha', 'nation', 'shikigami', 'wuxia', 'weilu', 'escort', 'jobtree', 'enchant', 'formation', 'treasure', 'track']) {
    assert.doesNotMatch(src, new RegExp(`from '\\./(?:daemons|commands)/${name}\\.js'`), `純靈界入口不得 import ${name}`);
  }
  const w = makeWorld({ pureLingjie: true });
  for (const name of ['fatima', 'mecha', 'nation', 'shikigami', 'wuxia', 'weilu', 'jobtree', 'enchant', 'formation', 'treasure', 'tower']) {
    assert.equal(w.d[name], undefined, `純靈界不得註冊 ${name} daemon`);
  }
  assert.ok(w.d.lingjie && w.d.fanren && w.d.body && w.d.sect && w.d.quest && w.d.story && w.d.service && w.d.nature);
  for (const name of ['fatima', 'attend', 'board', 'disembark', 'fire', 'mhbuy', 'refit', 'resonance', 'nation', 'claim', 'ranking', 'fly', 'recall', 'shikigami', 'seal', 'jobtree', 'enchant', 'formation', 'treasure', 'kok', 'wuxia', 'weilu']) {
    assert.equal(w.cmds.get(name), undefined, `純靈界不得註冊 ${name} 指令`);
  }
  assert.equal(w.cmds.get('星門'), undefined, 'portal 舊別名「星門」不得保留');
  assert.equal(w.cmds.get('法提瑪'), undefined);
  // 仍需保留的靈界核心指令
  for (const name of ['lingjie', 'realm', 'breakthrough', 'sect', 'contribute', 'body', 'temper', 'portal', 'travel', 'quest', 'stories', 'guide', 'features']) {
    assert.ok(w.cmds.get(name), `純靈界仍應有 ${name} 指令`);
  }
  const c = await newChar(w, 'entrypure', '純淨入口', '20 20 20 20', '3');
  const out = strip(await c.cmd('fatima'));
  assert.match(out, /沒有這個指令|未知|不懂|什麼/);
  assert.equal(w.d.fatima, undefined);
});

test('v104 任務面板：純靈界十四板塊頁籤、六章主線，完全跳過舊「星團」與星墜之子 MAIN', async () => {
  const w = makeWorld({ pureLingjie: true });
  const c = await newChar(w, 'questpure', '面板測試', '20 20 20 20', '3');
  const p = c.player;
  const ui = w.d.ui;
  const names = LINGJIE_QUEST_WORLDS.map((x) => x.name);
  assert.equal(names.length, 14);
  for (const key of ['風元大陸・人族邊陲與天淵外門', '風元大陸・天淵城、聖島、青元宮與百造山', '飛靈聖城與天鵬聖山', '角蚩族・雲城與海王外海', '地淵深層（一至七層）', '雷鳴大陸與洗靈池', '血天大陸、天雲十三族與黃泉地火', '靈族聖境・木族聖地與空魚海域', '蠻荒世界（八大真靈古族）', '廣寒界秘境', '冥河之地與苦靈島海域', '魔界聖域、魔劫前線與飛昇台', '風元大陸・天靈城與萬妖谷', '靈界大晉四宗駐地']) assert.ok(names.some((n) => n.includes(key)), `十四板塊含 ${key}`);
  assert.equal(names.includes('星團'), false);
  assert.deepEqual(ui.questWorlds(p), names);
  assert.doesNotMatch(ui.worldOf('w-lingjie-mortal'), /星團/);
  assert.equal(ui.worldOf('w-lingjie-tianyuan'), '風元大陸・天淵城、聖島、青元宮與百造山');

  let q = ui.quest(p);
  assert.deepEqual(q.worlds, names);
  const mains = q.entries.filter((e) => e.kind === 'main');
  assert.equal(mains.length, 6);
  assert.equal(q.entries.every((e) => e.kind === 'main' || e.kind === 'side'), true);
  assert.equal(q.done.length, 0);
  const chapters = ['第零章', '第一章', '第二章', '第三章', '第四章', '第五章'];
  for (let i = 0; i < 6; i++) {
    assert.ok(mains[i].title.startsWith(chapters[i]), `第 ${i} 條主線為 ${chapters[i]}`);
    assert.ok(mains[i].world && names.includes(mains[i].world));
  }
  for (const e of q.entries) {
    assert.ok(e.world && names.includes(e.world), `條目 ${e.title} 須隸屬靈界十四板塊`);
  }
  assert.match(mains[0].title, /邊陲凡途/);
  assert.match(mains[1].title, /天淵初立/);
  assert.doesNotMatch(JSON.stringify(q), /星團|星墜之子|醒來|格利斯|王都/);
  const cmdQuest = strip(await c.cmd('quest'));
  assert.match(cmdQuest, /第零章/);
  assert.match(cmdQuest, /第五章/);
  assertClean(cmdQuest, 'quest 指令');

  // 進行中：章節進度、步驟提示與 require 導引均走靈界資料
  const first = 'w-lingjie-mortal-path';
  p.quests.lines[first] = { step: 0, n: 0 };
  q = ui.quest(p);
  const activeMains = q.entries.filter((e) => e.kind === 'main');
  assert.equal(activeMains[0].step, 1);
  assert.equal(activeMains[0].total, 7);
  assert.ok(activeMains[0].guide?.location.includes('人族邊陲小鎮'));
  assertClean(JSON.stringify(q), '進行中任務面板');
  assertClean(strip(await c.cmd('quest')), '進行中 quest 日誌');

  // 已完成：列入 done，不再留在 entries；第八章主線各章標題仍可辨識
  delete p.quests.lines[first];
  p.quests.linesDone = [first];
  q = ui.quest(p);
  assert.equal(q.entries.some((e) => e.title.includes('邊陲凡途')), false);
  const done = q.done.find((e) => e.title.includes('邊陲凡途'));
  assert.ok(done && done.title.startsWith('第零章'));
  assert.equal(q.entries.filter((e) => e.kind === 'main').length, 5);
  assertClean(JSON.stringify(q), '完成後任務面板');
});

test('v104 攻略：純靈界使用 LINGJIE_STAGES 六階段，休息／打工／指引全面靈石且無舊地名', async () => {
  const w = makeWorld({ pureLingjie: true });
  assert.equal(w.d.service.STAGES, LINGJIE_STAGES);
  assert.equal(LINGJIE_STAGES.length, 6);
  assert.deepEqual(LINGJIE_STAGES.map((s) => s.title), [
    '邊陲小鎮：風元凡人起步', '四宗外城：風元大陸', '天淵青冥：天淵城與青冥衛',
    '雷鳴血天：雷鳴大陸與血天大陸', '蠻荒：靈族聖域與八荒山', '魔劫終局：魔界聖域與風元血祭',
  ]);
  for (const s of LINGJIE_STAGES) assertClean([s.title, ...s.lines].join('\n'), `攻略階段 ${s.title}`);
  const c = await newChar(w, 'servpure', '攻略測試', '20 20 20 20', '3');
  const p = c.player;
  for (const cmd of ['guide', 'supply', 'hunt', 'next']) {
    c.clear();
    if (cmd === 'guide') w.d.service.guide(p);
    else if (cmd === 'supply') w.d.service.supply(p);
    else if (cmd === 'hunt') w.d.service.hunt(p);
    else p.tell(w.d.guide.next(p).join('\n'));
    const out = strip(c.text());
    assertClean(out, `service.${cmd}`);
    if (cmd === 'guide') assert.match(out, /靈界攻略/);
  }
  assertClean(w.d.service.worldHint(p), 'service.worldHint');

  goto(w, p, 'w-lingjie-tianyuan/tianyuan-zuixian-inn');
  p.gold = 500;
  c.clear(); w.d.service.work(p);
  const workOut = strip(c.text());
  assert.match(workOut, /賺到 \d+ 靈石/);
  assertClean(workOut, 'work');
  p.busy = 0; p.hp = 1; p.gold = 500; p.level = 50;
  c.clear(); w.d.service.rest(p);
  const restOut = strip(c.text());
  assert.match(restOut, /靈石/);
  assertClean(restOut, 'rest');
  assert.equal(w.d.service.materialKind(w.protos.get('common/lingxi-crystal')), 'material');
  assert.equal(w.protos.has('common/comet-crystal'), false, '純靈界不得有舊彗星晶');
  assert.ok(w.protos.has('common/lingxi-crystal'));
  c.clear(); w.d.service.intel(p, '材料');
  assertClean(strip(c.text()), 'intel 材料');
  c.clear(); w.d.nav.areas(p);
  const areasOut = strip(c.text());
  assert.match(areasOut, /靈界區域一覽/);
  assertClean(areasOut, 'areas');
});

test('v104 天象：純靈界無彗星 config；靈潮每 60 分湧動 10 分、+30%，時間文案乾淨', async () => {
  const w = makeWorld({ pureLingjie: true });
  const c = await newChar(w, 'skypure', '天象測試', '20 20 20 20', '3');
  const p = c.player;
  assert.equal('cometEveryMin' in w.config, false);
  assert.equal('cometLastMin' in w.config, false);
  assert.equal(w.config.lingchaoEveryMin, 60);
  assert.equal(w.config.lingchaoLastMin, 10);
  assert.equal(w.state.comet, undefined);
  assert.equal(w.state.lingchao, null);
  w.d.nature.startComet(10);
  assert.equal(w.state.comet, undefined, '呼叫舊 startComet 也不得在純靈界生成彗星');
  assert.equal(w.state.lingchao, null);
  assert.match(w.d.nature.timeText(), /^靈界曆 /);
  assertClean(w.d.nature.timeText(), 'timeText');
  const normal = strip(w.d.nature.describe(p.room()));
  assertClean(normal, 'describe');
  assert.doesNotMatch(normal, /靈潮/);

  const local = read('web/local-fanren.js');
  assert.doesNotMatch(local, /cometEveryMin|cometLastMin|cometTick/);
  assert.match(local, /lingchaoEveryMin: 60/);
  assert.match(local, /lingchaoLastMin: 10/);

  w.d.nature.startLingchao(10);
  assert.equal(w.state.lingchao.active, true);
  assert.equal(w.state.lingchao.left, 10);
  assert.equal(w.d.nature.lingchaoActive(), true);
  assert.equal(w.d.nature.lingchaoBonus(), 1.3);
  const desc = strip(w.d.nature.describe(p.room()));
  assert.match(desc, /靈潮湧動中/);
  assert.match(desc, /打坐與淬體效率 \+30%/);
  assertClean(desc, '靈潮 describe');
  const startMsg = strip(c.out.join(''));
  assert.match(startMsg, /【靈潮】/);
  assertClean(startMsg, '靈潮廣播');

  for (let i = 0; i < 9; i++) w.d.nature.minute();
  assert.equal(w.state.lingchao.active, true);
  assert.equal(w.state.lingchao.left, 1);
  w.d.nature.minute();
  assert.equal(w.state.lingchao.active, false);
  const endMsg = strip(c.out.join(''));
  assert.match(endMsg, /靈潮漸息/);
  assertClean(endMsg, '靈潮結束廣播');

  // 60 分週期：自然走到第 60 分鐘應啟動靈潮
  const w2 = makeWorld({ pureLingjie: true });
  for (let i = 0; i < 60; i++) w2.d.nature.minute();
  assert.equal(w2.state.lingchao?.active, true);
  assert.equal(w2.state.lingchao.left, 10);
});

test('v104 靈潮效率：打坐與淬體在靈潮時實測約 +30%', async () => {
  async function dazuo(active) {
    const w = makeWorld({ pureLingjie: true });
    const c = await newChar(w, 'dazuotest', '打坐比較', '20 20 20 20', '3');
    const p = c.player;
    p.skills.force = 50; p.maxNeili = 500; p.neili = 0;
    if (active) w.d.nature.startLingchao(10);
    w.d.cultivate.dazuo(p, 100);
    for (let i = 0; i < 30; i++) w.pulse();
    await new Promise((r) => setTimeout(r, 20));
    return { w, p, gain: p.neili };
  }
  const a = await dazuo(false);
  const b = await dazuo(true);
  assert.ok(a.gain > 50, `基準打坐應有明顯內力成長，實得 ${a.gain}`);
  assert.ok(b.gain > a.gain, `靈潮打坐應高於基準（${b.gain} vs ${a.gain}）`);
  assert.ok(Math.abs(b.gain / a.gain - 1.3) < 0.03, `打坐靈潮倍率約 1.3（${b.gain}/${a.gain}）`);

  async function temper(active) {
    const w = makeWorld({ pureLingjie: true });
    const c = await newChar(w, 'tempertest', '淬體比較', '20 20 20 20', '3');
    const p = c.player;
    goto(w, p, 'w-lingjie-mortal/body-tempering-spring');
    if (active) w.d.nature.startLingchao(10);
    const r = w.d.body.temper(p);
    return { w, p, r };
  }
  const t1 = await temper(false);
  const t2 = await temper(true);
  assert.equal(t1.r.ok, true); assert.equal(t2.r.ok, true);
  assert.equal(t1.r.gain, 16);
  assert.equal(t2.r.gain, 20);
  assert.match(t2.r.msg, /靈潮加成 \+30%/);
});

test('v104 任務／懸賞／通緝／劇情：純靈界靈界懸賞池與靈石文案，無舊星團法或王都酒館', async () => {
  const w = makeWorld({ pureLingjie: true });
  const c = await newChar(w, 'bountypure', '懸賞測試', '20 20 20 20', '3');
  const p = c.player;
  assert.equal(w.d.quest.current(p), null);
  const fake = { said: '', say(m) { this.said = m; } };

  // 低階：抽到靈界新手懸賞；高階：抽到魔界高階懸賞，不會出現 MH 或舊區目標
  w.d.quest.bounty(p, fake);
  assert.equal(p.quests.bounty.target, 'w-lingjie-mortal/grain-sparrow');
  assert.equal('mh' in p.quests.bounty, false);
  assert.match(fake.said, /靈石/);
  assertClean(fake.said, '低階懸賞');
  p.quests.bounty = null;
  p.level = 1900;
  w.d.quest.bounty(p, fake);
  assert.equal(p.quests.bounty.target, 'w-lingjie-mojie/demon-gold-general');
  assertClean(fake.said, '高階懸賞');
  p.level = 1;
  const b = p.quests.bounty;
  b.n = b.count - 1;
  c.clear();
  w.d.quest.onKill(p, { protoId: b.target, name: b.name });
  const kill = strip(c.text());
  assert.match(kill, /【靈界懸賞】/);
  assert.match(kill, /靈石/);
  assertClean(kill, '懸賞完成');

  // 通緝與罰金：青冥衛、靈石、天淵城醉仙茶樓
  c.clear();
  p.wanted = 3; p.gold = 1000;
  w.d.quest.payFine(p, fake);
  assert.equal(p.wanted, 0);
  assert.equal(p.gold, 994);
  assertClean(fake.said, 'payFine NPC');
  assertClean(strip(c.text()), '罰金廣播');
  assert.match(strip(c.text()), /青冥衛/);
  p.wanted = 2;
  p.gold = 1000;
  c.clear();
  w.d.quest.log(p);
  const qlog = strip(c.text());
  assert.match(qlog, /青冥衛通緝中/);
  assert.match(qlog, /靈石/);
  assertClean(qlog, '通緝任務日誌');

  // 劇情列表、可接提示與獎勵文案
  c.clear(); w.d.story.list(p);
  const list = strip(c.text());
  assert.match(list, /靈界六大主線/);
  assert.match(list, /travel 可前往各大陸傳送陣/);
  assertClean(list, 'stories 列表');
  c.clear(); w.d.story.availableText(p);
  assertClean(strip(c.text()), 'availableText');
  c.clear();
  p.quests.lines['w-lingjie-mortal-path'] = { step: 0, n: 0 };
  w.d.story.logText(p);
  assertClean(strip(c.text()), 'story.logText');
});

test('v104 指南／require：純靈界提示全部乾淨，features 只列靈界修練系統', async () => {
  const w = makeWorld({ pureLingjie: true });
  const c = await newChar(w, 'guidepure', '指南測試', '20 20 20 20', '3');
  const p = c.player;
  const G = w.d.guide;
  c.clear(); p.tell(G.features(p));
  const feats = strip(c.text());
  assert.match(feats, /靈界修練系統總覽/);
  assert.match(feats, /打坐・淬體・破境/);
  assert.match(feats, /靈潮湧動天象/);
  assertClean(feats, 'guide features');
  assertClean(strip(G.features(p, 'lingjie-sect')), 'features 詳情');
  assertClean(G.next(p).join('\n'), 'guide.next');
  for (const topic of ['lingjie', 'sects', 'lingjie_origins', 'lingjie_factions', 'jingzhe', 'wash', 'maliang']) {
    assertClean(strip(G.topic(p, topic)), `guide topic ${topic}`);
  }
  c.clear(); G.tick(p); G.checkHints(p);
  assertClean(strip(c.text()), 'guide tick/checkHints');
  for (const [cmd, re] of [['guide', /靈界攻略/], ['guide features', /靈界修練系統總覽/], ['guide next', /練功/], ['guide realm', /靈界境界/], ['guide aura', /靈界靈氣/]]) {
    c.clear(); const out = strip(await c.cmd(cmd));
    assert.match(out, re, `${cmd} 走純靈界內容`);
    assertClean(out, cmd);
  }

  const R = w.d.require;
  const probes = [
    R.familyHowTo(p), R.fatimaHowTo(p), R.mhHowTo(p), R.worldHint?.(p) || '',
    ...R.goalHints(p, { type: 'kill', target: 'w-lingjie-mortal/lingtian-shushu' }),
    ...R.goalHints(p, { type: 'world' }),
    ...R.goalHints(p, { type: 'lines' }),
    ...R.goalHints(p, { type: 'fatima' }),
    ...R.goalHints(p, { type: 'mhkill', target: 'w-lingjie-mortal/lingtian-shushu' }),
    ...R.goalHints(p, { type: 'join' }),
    ...R.goalHints(p, { type: 'collect', item: 'w-lingjie-tianyuan/lingjie-lingcao', count: 2 }),
    R.goalCommand(p, { type: 'mhkill', target: 'w-lingjie-mortal/lingtian-shushu' }),
    R.goalCommand(p, { type: 'fatima' }),
    R.goalCommand(p, { type: 'world' }),
    R.goalCommand(p, { type: 'lines' }),
    R.goalCommand(p, { type: 'join' }),
    R.goalPrereq(p, { type: 'mhkill', target: 'w-lingjie-mortal/lingtian-shushu' }),
    R.goalPrereq(p, { type: 'fatima' }),
    R.goalPrereq(p, { type: 'join' }),
    R.goalPrereq(p, { type: 'chapter', chapter: 'fillmore-restart' }),
    R.goalRoomId(p, { type: 'fatima' }),
    R.goalRoomId(p, { type: 'world' }),
    R.roomLocation(p, p.room()),
  ].flat();
  for (const t of probes) assertClean(t, 'require 提示');
  assert.equal(R.needsMH(w.protos.get('w-lingjie-mortal/lingtian-shushu')), false);
});

test('v104 HUD／vitals：體修境界與法體共鳴％隨淬體更新，fanren.html 移除 MH 條、保留靈界核心 UI', async () => {
  const w = makeWorld({ pureLingjie: true });
  const c = await newChar(w, 'hudpure', '體修介面', '20 20 20 20', '3');
  const p = c.player;
  const vitalsNow = () => c.data.filter((x) => x.type === 'vitals').at(-1).obj;
  w.d.login.sendVitals(p);
  let v = vitalsNow();
  assert.ok(v.body, 'vitals 應帶體修 body');
  assert.equal(v.mech, null);
  assert.equal(v.body.tiLevel, 1);
  assert.equal(v.body.schoolName, '法體雙修');
  assert.equal(v.body.ratio, 1);
  assert.equal(v.body.resonance, true);
  assert.ok(v.lingchao && v.lingchao.active === false && v.lingchao.bonus === 1);
  goto(w, p, 'w-lingjie-mortal/body-tempering-spring');
  const r = w.d.body.temper(p);
  assert.equal(r.ok, true);
  w.d.login.sendVitals(p);
  v = vitalsNow();
  assert.equal(v.body.tiLevel, p.fanren.body.tiLevel);
  assert.ok(v.body.tiLevel > 1);
  assert.equal(v.body.schoolName, '純體修');

  const html = read('web/fanren.html');
  assert.doesNotMatch(html, /mini-bar\s+mh|stat\s+mech|>\s*MH\s*<|機甲|法提瑪|星團|星團幣|FSS/);
  assert.match(html, /id="mini-body"/);
  assert.match(html, /id="body-tier"/);
  assert.match(html, /id="body-resonance"/);
  assert.match(html, /法體共鳴/);
  assert.match(html, /體修/);
  assert.match(html, /id="tab-sects"/);
  assert.match(html, /id="reset-dialog"/);
  assert.match(html, /id="map-overview"/);
  const client = read('web/client.js');
  assert.match(client, /body-tier/);
  assert.match(client, /body-resonance/);
  assert.match(client, /LEGACY_CURRENCY/); // legacy 貨幣以分段組字，不進純靈界成品
});

test('v104 最終成品 dist/fanren-mud.html：零星團／星墜村／MH／FSS 字樣，不嵌舊模組', () => {
  const page = read('dist/fanren-mud.html');
  assert.ok(page.length > 1_500_000);
  // 體檢規格 A-02：打包不再改識別字（否則存檔欄位外流），這裡只查玩家看得到的中文舊詞。
  for (const term of ['星團', '星墜', '星門', '星團幣', '星團法', '萬界星門', '星墜村', '王都', '法提瑪', '式神', '機甲', '彗星', '武俠', '韋小寶', '國戰', 'KOK', '異界', '究加', '伊斯塔', '史坦德', '格利斯', '德爾塔', 'FSS', 'fss-mud']) {
    assert.equal(page.includes(term), false, `dist 不應含舊詞「${term}」`);
  }
  assert.doesNotMatch(page, /<div[^>]*class="[^"]*mini-bar(?:\s+mh)?[^"]*"[^>]*>\s*<i[^>]*mh/i, '不得有 MH 條');
  assert.doesNotMatch(page, /stat\s+mech|mini-bar\s+mh/);
  for (const id of [
    'core/daemons/fatima.js', 'core/daemons/mecha.js', 'core/daemons/nation.js', 'core/daemons/shikigami.js',
    'core/daemons/wuxia.js', 'core/daemons/weilu.js', 'core/content/mecha.js',
    'core/content/quests.js', 'core/content/main-expansion.js', 'core/content/zones/w-xiake.js',
  ]) assert.equal(page.includes(id), false, `dist 不應嵌 ${id}`);
  assert.match(page, /id="tab-sects"/);
  assert.match(page, /id="body-tier"/);
  assert.match(page, /lingchaoEveryMin: 60/);
  assert.match(page, /lingchaoLastMin: 10/);
  assert.match(page, /靈潮湧動/);
  assert.match(page, /靈界六大主線/);
  assert.match(page, /LINGJIE_STAGES/);
});
